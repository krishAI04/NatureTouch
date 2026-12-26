"""Prepares the homepage hero photos for site/src/lib/depth.js.
layers: a depth map with clean edges, and a second photo with the near things taken out, so there is something real to
show when a near tree moves aside (without it the edge of the tree gets stretched).
usage: python tools/hero_layers.py <out folder> [names]"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/site/public/home/'
W = 1000  # the hidden layer is only seen in narrow strips, so it can be small

def steady(d, r=9, t=.045):
    """evens out the distance within one thing, without touching its edges, so a pole stays straight when the view moves"""
    H, Wd = d.shape
    for _ in range(3):
        acc = d.copy(); n = np.ones_like(d)
        for dy in range(-r, r + 1, 3):
            for dx in range(-r, r + 1, 3):
                q = d[np.clip(np.arange(H) + dy, 0, H - 1)][:, np.clip(np.arange(Wd) + dx, 0, Wd - 1)]; k = np.exp(-((q - d) / t) ** 2); acc += q * k; n += k
        d = acc / n
    return d

def snap(d, px=9, t=.05):
    """soft depth edges become hard ones: every pixel joins the near or the far side"""
    lo, hi = nd.minimum_filter(d, px), nd.maximum_filter(d, px)
    s = np.where(d - lo > (hi - lo) * .42, hi, lo); s = nd.median_filter(s, 5)
    return np.where(hi - lo > t, s, d)

def hidden(d, t=.075, far=135):
    """the near side of every depth edge, as far in as the picture behind it can come into view: a bigger jump shows more"""
    jump = d - nd.minimum_filter(d, 5); v = np.where(jump > t, jump * far + 5, 0).astype(np.float32)
    # stay on the near thing: only step to a neighbour at the same distance
    H, Wd = d.shape; steps = [(0, 1, 1), (1, 0, 1), (0, -1, 1), (-1, 0, 1), (1, 1, 1.41), (1, -1, 1.41), (-1, 1, 1.41), (-1, -1, 1.41)]
    def at(x, dy, dx): return x[np.clip(np.arange(H) + dy, 0, H - 1)][:, np.clip(np.arange(Wd) + dx, 0, Wd - 1)]
    same = [np.abs(d - at(d, dy, dx)) < .02 for dy, dx, _ in steps]
    for i in range(int(v.max())):
        n = np.max([np.where(k, at(v, dy, dx) - c, 0) for k, (dy, dx, c) in zip(same, steps)], 0); n = np.maximum(v, n)
        if i % 8 == 7 and np.array_equal(n, v): break
        v = n
    m = v > 0
    # copy from nowhere near the thing itself: the rest of it, a little further in, is no background either
    band = m.copy()
    for i in range(16): band |= np.any([k & at(band, dy, dx) for k, (dy, dx, _) in zip(same, steps)], 0)
    return m, band

def pushpull(a, ok):
    """smooth fill from the known pixels"""
    if min(a.shape[:2]) < 3 or ok.all(): return np.where(ok[..., None], a, (a * ok[..., None]).sum((0, 1)) / max(ok.sum(), 1))
    H, Wd = a.shape[:2]; h, w = (H + 1) // 2, (Wd + 1) // 2
    p = np.zeros((h * 2, w * 2, a.shape[2] + 1), np.float32); p[:H, :Wd, :-1] = a * ok[..., None]; p[:H, :Wd, -1] = ok
    s = p.reshape(h, 2, w, 2, -1).sum((1, 3)); k = s[..., -1] > 0
    low = pushpull(s[..., :-1] / np.maximum(s[..., -1:], 1), k)
    up = np.stack([nd.zoom(low[..., c], 2, order=1)[:H, :Wd] for c in range(a.shape[2])], -1)
    return np.where(ok[..., None], a, up)

def patchmatch(a, hole, src, guide, iters=4, r=4, seed=0, start=None, sky=None, floor=1.):
    """fills `hole` with pieces of the photo from `src`; guide (depth) keeps the pieces from the right distance"""
    rng = np.random.default_rng(seed); H, Wd = hole.shape
    good = src & (nd.minimum_filter(src.astype(np.uint8), 2 * r + 1) > 0); good[:r] = good[-r:] = False; good[:, :r] = good[:, -r:] = False
    sy, sx = np.nonzero(good)
    if len(sy) == 0: return a, np.zeros((2, H, Wd), int)
    out = a.copy(); hy, hx = np.nonzero(hole); near = nd.distance_transform_edt(~good, return_indices=True)[1]
    ny, nx = near[0][hy, hx], near[1][hy, hx]
    if start is not None:
        ny = np.clip(hy + start[0][hy, hx], 0, H - 1); nx = np.clip(hx + start[1][hy, hx], 0, Wd - 1)
    below = hy > floor * H                                     # below the horizon nothing is filled with sky
    may = (lambda y, x: good[y, x]) if sky is None else (lambda y, x: good[y, x] & ~(below & (sky[y, x] > .2)))
    if sky is not None and start is None:
        g2 = nd.distance_transform_edt(~(good & (sky < .2)), return_indices=True)[1]; ny = np.where(below, g2[0][hy, hx], ny); nx = np.where(below, g2[1][hy, hx], nx)
    off = [(dy, dx) for dy in range(-r, r + 1, 2) for dx in range(-r, r + 1, 2)]
    f = np.dstack([out, guide[..., None] * 3]); idx = -np.ones((H, Wd), int); idx[hy, hx] = np.arange(len(hy))
    def cost(y, x):
        c = np.zeros(len(hy), np.float32)
        for dy, dx in off:
            p = f[np.clip(hy + dy, 0, H - 1), np.clip(hx + dx, 0, Wd - 1)]; q = f[np.clip(y + dy, 0, H - 1), np.clip(x + dx, 0, Wd - 1)]
            c += ((p - q) ** 2).sum(-1)
        return c + 1.2e-5 * (y - hy) ** 2 + 5e-6 * (x - hx) ** 2
    for it in range(iters):
        best = np.where(may(ny, nx), cost(ny, nx), 1e8)
        def tryit(y, x):
            nonlocal best, ny, nx
            y = np.clip(y, 0, H - 1); x = np.clip(x, 0, Wd - 1); c = np.where(may(y, x), cost(y, x), 1e9); b = c < best
            ny = np.where(b, y, ny); nx = np.where(b, x, nx); best = np.where(b, c, best)
        for _ in range(2):
            for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0), (0, 5), (5, 0), (0, -5), (-5, 0)):
                j = idx[np.clip(hy + dy, 0, H - 1), np.clip(hx + dx, 0, Wd - 1)]; k = j >= 0
                tryit(np.where(k, ny[j] - dy, ny), np.where(k, nx[j] - dx, nx))
            rad = 100 if start is None else 6
            while rad > 2: tryit(ny + rng.integers(-rad // 3, rad // 3 + 1, len(hy)), nx + rng.integers(-rad, rad + 1, len(hy))); rad //= 2
        # vote
        acc = np.zeros((H, Wd, a.shape[2]), np.float32); wt = np.zeros((H, Wd, 1), np.float32); w0 = 1 / (best + .02)
        for dy, dx in [(y, x) for y in range(-2, 3) for x in range(-2, 3)]:
            ty, tx = np.clip(hy + dy, 0, H - 1), np.clip(hx + dx, 0, Wd - 1); v = out[np.clip(ny + dy, 0, H - 1), np.clip(nx + dx, 0, Wd - 1)]
            np.add.at(acc, (ty, tx), v * w0[:, None]); np.add.at(wt, (ty, tx), w0[:, None])
        out = np.where(hole[..., None], acc / np.maximum(wt, 1e-6), out); f[..., :-1] = out
    if start is not None:                                      # the finished picture is made of real pixels, not of averages
        c = a.copy(); c[hy, hx] = a[ny, nx]; soft = nd.gaussian_filter(out - c, (3, 3, 0)); out = np.where(hole[..., None], c + soft, a)
    o = np.zeros((2, H, Wd), int); o[0][hy, hx] = ny - hy; o[1][hy, hx] = nx - hx
    return out, o

def plate(col, d, even=1, sky=None, floor=1.):
    """col: photo (and anything that goes with it) at W wide, d: snapped depth"""
    m, band = hidden(d); m = nd.binary_dilation(m, iterations=6); band = nd.binary_dilation(band, iterations=7) | m
    dd = pushpull(np.where(band, 0, d)[..., None], ~band)[..., 0]
    dd = np.where(m, np.minimum(dd, d), d)
    fill = pushpull(col, ~band); base = np.where(band[..., None], fill, col)
    # find the pieces on a small copy first, then place them on the full one
    z = lambda x: x[::3, ::3]; small = nd.uniform_filter(base, (3, 3, 0)); sm, off = patchmatch(z(small), z(m), z(~band), z(dd), iters=6, sky=None if sky is None else z(sky), floor=floor)
    ix = np.minimum(np.arange(m.shape[0]) // 3, off.shape[1] - 1)[:, None], np.minimum(np.arange(m.shape[1]) // 3, off.shape[2] - 1)[None]
    full, _ = patchmatch(np.where(m[..., None], np.dstack([nd.zoom(sm[..., c], (m.shape[0] / sm.shape[0], m.shape[1] / sm.shape[1]), order=1) for c in range(col.shape[2])]), base), m, ~band, dd, iters=1, start=off[:, ix[0], ix[1]] * 3, sky=sky, floor=floor)
    r = round(even * len(d)); full[r:] += nd.gaussian_filter(fill - full, (7, 7, 0))[r:]   # narrow gaps: the texture of the piece, the brightness of the place
    return np.where(m[..., None], full, col), dd, m

if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2:] or ['apnight', 'stonewall', 'chowk', 'ville']
    for k in names:
        im = Image.open(R + k + '.webp').convert('RGB'); H = round(W * im.height / im.width)
        a = np.asarray(im.resize((W, H), Image.LANCZOS), np.float32) / 255
        d = np.asarray(Image.open(R + k + '-depth.webp').convert('RGB').resize((W, H), Image.BICUBIC), np.float32)[..., 0] / 255
        s = snap(d); print(k, 'hole', hidden(s)[0].mean().round(3), flush=True); p, dd, m = plate(a, s)
        o = Image.new('RGB', (W * 2, H * 2)); g = lambda x: Image.fromarray((np.repeat(x[..., None], 3, 2) * 255).clip(0, 255).astype('uint8'))
        o.paste(Image.fromarray((p * 255).clip(0, 255).astype('uint8')), (0, 0)); o.paste(g(s), (W, 0)); o.paste(Image.fromarray((a * (1 - m[..., None] * .7) * 255).astype('uint8')), (0, H)); o.paste(g(dd), (W, H)); o.save(f'{out}/plate-{k}.jpg', quality=88); print(k, round(m.mean(), 3))
