"""Day photo -> the same garden at night (only the lamps, and only the darkness, as two pictures the page adds together),
and the hidden layer behind near things. Writes into site/public/home for site/src/lib/depth.js.
usage: python tools/hero_light.py chowk|ville|lmpool|stonewall|apnight   (distances, and two finished sets of lights, are in tools/light)"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
from hero_layers import snap, steady, plate, R, W as PW
W = 1500
WARM = np.array([1., .60, .27], np.float32); WHITE = np.array([1., .78, .52], np.float32); AQUA = np.array([.10, .62, .95], np.float32)
load = lambda f, w, h, m=Image.LANCZOS: np.asarray(Image.open(f).convert('RGB').resize((w, h), m), np.float32) / 255
save = lambda x, f, **k: Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype('uint8')).save(R + f, method=5, **k)
enc = lambda x, m: np.sqrt(np.clip(x, 0, None) / m)
tone = lambda x: np.clip(1 - np.exp(-x * 1.55), 0, 1) ** (1 / 2.2)

class Night:
    def __init__(s, a, d, sky, horizon):
        s.a, s.d, s.sky = a, d, sky; s.H, s.W = d.shape; s.yy, s.xx = np.mgrid[0:s.H, 0:s.W].astype(np.float32); s.lin = a ** 2.2
        K = .79 / s.H; g = nd.gaussian_filter(d, 4); z = 1 / (g + .045); P = np.stack([(s.xx - s.W / 2) * K * z, (s.yy - s.H / 2) * K * z, z], -1)
        N = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9; s.N = np.where(N[..., 2:] > 0, -N, N)
        lum = a @ np.array([.3, .59, .11], np.float32); s.lum = lum; rel = nd.gaussian_filter(lum, 1.2) - nd.gaussian_filter(lum, 9)
        M = s.N + np.stack([-np.gradient(rel, axis=1), -np.gradient(rel, axis=0), 0 * rel], -1) * 7; s.M = M / np.linalg.norm(M, axis=2, keepdims=True)
        s.leaf = nd.gaussian_filter(np.clip((a[..., 1] - np.maximum(a[..., 0] * .98, a[..., 2] * 1.12)) * 9, 0, 1), 1.5) * (1 - sky)
        s.O = np.zeros(a.shape, np.float32); s.B = np.zeros(a.shape, np.float32); s.hz = horizon
    def light(s, u, v, rad, power, col=WARM, spot=None, soft=.35, flat=.7):
        """a lamp at u, v (0-1): falls off softly, and does not jump across to things much nearer or further away"""
        x, y = u * s.W, v * s.H; dx, dy = s.xx - x, s.yy - y; r2 = dx * dx + dy * dy; E = power / (1 + r2 / (rad * rad)) ** 1.35
        if spot: E = E * (np.exp(-(np.abs(np.arctan2(dx, -dy + rad * .35)) / (spot * .62)) ** 2) * np.clip((rad * .30 - dy) / (rad * .3), 0, 1) + .10 * np.exp(-r2 / (rad * .5) ** 2))
        z = 1 / (s.d + .045); z0 = z[min(s.H - 1, max(0, int(y))), min(s.W - 1, max(0, int(x)))]; E = E * np.exp(-(np.abs(z - z0) / z0 / (.22 + soft)) ** 2)
        n = np.stack([-dx, -dy, np.full_like(dx, -rad * .6)], -1); n /= np.linalg.norm(n, axis=2, keepdims=True); w = flat + s.leaf * .5
        s.O += (E * np.clip(((n * s.M).sum(-1) + w) / (1 + w), 0, 1))[..., None] * col
    def bulb(s, u, v, r, p, col=WARM):
        x, y = u * s.W, v * s.H; h = int(r * 22) + 2; y0, y1, x0, x1 = max(0, int(y) - h), min(s.H, int(y) + h), max(0, int(x) - h), min(s.W, int(x) + h)
        if y1 <= y0 or x1 <= x0: return
        q = (s.xx[y0:y1, x0:x1] - x) ** 2 + (s.yy[y0:y1, x0:x1] - y) ** 2; e = 3.2 * np.exp(-q / (r * r)) + .10 * np.exp(-q / (r * 6) ** 2) + .012 * np.exp(-q / (r * 10) ** 2)
        s.B[y0:y1, x0:x1] += (p * e)[..., None] * col
    def out(s, extra=0):
        O = nd.gaussian_filter(s.O, (2.2, 2.2, 0)) ** 1.35 * .30; lamps = (s.lin * .95 + .004) * O * (1 - s.sky[..., None]) + s.B + extra
        up = (.58 + .42 * nd.gaussian_filter(np.clip(-s.N[..., 1], 0, 1), 9))[..., None]; amb = s.lin * np.array([.021, .034, .072], np.float32) * up * 1.1
        t = np.clip(s.yy / s.H / s.hz, 0, 1)[..., None]
        c = (1 - t) * np.array([.005, .013, .050], np.float32) + t * np.array([.062, .078, .135], np.float32) + np.clip((t - .5) / .5, 0, 1) ** 2 * np.array([.20, .085, .030], np.float32)
        return amb * (1 - s.sky[..., None]) + c * s.sky[..., None], lamps

def chowk(a, d, yy, xx, lum, sat):
    sky = np.clip((.262 - yy) / .012, 0, 1) * np.clip((.06 - d) / .02, 0, 1) * np.clip((lum - .52) / .1, 0, 1); sky = np.maximum(sky, np.clip((.222 - yy) / .01, 0, 1)); n = Night(a, d, sky, .25)
    for u, v, gx, gy in ((.046, .305, .10, .62), (.870, .304, .80, .62), (.925, .315, .97, .60)): n.light(gx, gy, 250, 5.5, WHITE, soft=2.); n.light(u, v + .02, 40, 2, WHITE, soft=3.); n.bulb(u, v, 5, 1.3, WHITE)
    for i in range(11):                                        # the avenue, smaller and closer together the further it goes
        k = .82 ** i
        for side in (-1, 1): u, v = .5 + side * .105 * k - .004, .245 + .115 * k; n.light(u, v + .01 * k, 60 * k + 6, 3.2, WARM, soft=2.); n.bulb(u, v - .035 * k, 2.4 * k + .9, .9, WHITE)
    for i in range(26):
        t = i / 26 * 2 * np.pi; u, v = .492 + .312 * np.cos(t), .468 + .108 * np.sin(t); n.light(u, v, 62, 4.2, WARM, soft=1.5); n.bulb(u, v, 2.2, .8)
    for u, v in ((.27, .49), (.34, .44), (.38, .535), (.48, .53), (.59, .52), (.69, .49), (.66, .435), (.42, .47), (.56, .465)): n.light(u, v, 70, 3.4, WHITE, soft=1.5)
    n.O *= .40; n.light(.49, .43, 80, 3.4, np.array([.62, .86, 1.], np.float32), soft=3.); n.light(.497, .40, 40, 3.6, np.array([.75, .92, 1.], np.float32), soft=3.)
    for u, v in ((.48, .72), (.44, .85), (.50, .95), (.02, .70), (.03, .90), (.93, .74), (.97, .9)): n.light(u, v, 130, 1.5, WARM, soft=2.)
    g = np.random.default_rng(3)
    for _ in range(80): n.bulb(g.random(), .238 + abs(g.normal()) * .022, .8 + g.random() * .5, .35 + g.random() * .5, WARM if g.random() < .7 else WHITE)
    return n, 0

def ville(a, d, yy, xx, lum, sat):
    sky = np.clip((lum - .80) / .1, 0, 1) * np.clip((.16 - sat) / .06, 0, 1) * np.clip((.60 - yy) / .02, 0, 1); n = Night(a, d, sky, .6)
    for u, v in ((.246, .715), (.735, .705), (.155, .765), (.83, .765)): n.light(u, v, 190, 6.5, WARM, spot=.95, soft=.9); n.bulb(u + (.016 if u < .5 else -.016), v + .004, 2.6, .8)
    for u in (.31, .335, .36, .38, .62, .645, .68, .71): n.light(u, .67, 120, 4.4, WHITE, spot=.9, soft=.8)
    for u, v in ((.41, .60), (.55, .60), (.47, .60)): n.light(u, v, 110, 4.4, WHITE, spot=1.2, soft=1.2)
    for u, v in ((.36, .66), (.5, .65), (.63, .66)): n.light(u, v, 150, 2.8, WARM, soft=2.)
    for u, v in ((.10, .56), (.20, .48), (.80, .50), (.90, .56)): n.light(u, v, 300, 4.0, WHITE, spot=1.0, soft=.7)
    n.light(.49, .41, 260, 3.2, WARM, soft=.5)
    for u, v in ((.30, .76), (.5, .74), (.68, .76), (.38, .87), (.62, .87), (.10, .84), (.90, .84)): n.light(u, v, 170, 3.0, WARM, soft=2.)
    for i in range(27): u = .268 + i * .0166; n.bulb(u, .370, 1.7, .75); n.bulb(u + .008, .4335, 1.9, .8)
    return n, 0

def lmpool(a, d, yy, xx, lum, sat):
    sky = np.clip((.045 - d) / .02, 0, 1) * np.clip((.50 - yy) / .02, 0, 1) * np.clip((a[..., 2] - a[..., 0] * .98 + .02) / .05, 0, 1) * np.clip((lum - .38) / .1, 0, 1); n = Night(a, d, sky, .48)
    for u, v, h, p in ((.226, .595, .27, 330), (.356, .54, .15, 220), (.425, .515, .10, 150), (.262, .52, .10, 150), (.115, .53, .10, 150)):
        n.light(u, v, p, 6.2, WARM, spot=.8, soft=.8); g = np.random.default_rng(int(u * 1000))
        for _ in range(int(h * 190)): n.bulb(u + (g.random() - .5) * .10 * h, v - g.random() * h, 1.3, .55 + g.random() * .4)
    for u, v in ((.165, .905), (.287, .835)): n.light(u, v, 90, 5, WARM, soft=2.); n.bulb(u, v, 5, 1.)
    for i in range(7): k = .72 ** i; u, v = .497 - .07 * k + .003, .51 + .40 * k; n.light(u, v, 120 * k + 14, 3.4, WARM, soft=2.); n.bulb(u, v, 2.8 * k + .8, .7)
    for u, v in ((.05, .60), (.12, .68), (.30, .70), (.08, .85)): n.light(u, v, 170, 2.4, WARM, soft=2.)
    for u, v in ((.68, .50), (.73, .51), (.78, .53), (.62, .47)): n.light(u, v, 90, 4.6, WHITE, spot=1.2, soft=1.)
    for u, v in ((.86, .37), (.93, .345), (.99, .32), (.79, .395), (.73, .415)): n.light(u, v, 80, 4, WARM, soft=1.); n.bulb(u, v + .012, 2.2, .9)
    for u, v in ((.90, .62), (.97, .64)): n.light(u, v, 90, 3, WARM, soft=1.5)
    # the pool is lit from under the water
    wat = nd.gaussian_filter(((a[..., 2] - a[..., 0] > .22) & (yy > .515) & (d < .95) & (xx > .50) & ~((xx > .83) & (yy < .60))).astype(np.float32), 1.5); f = np.full_like(yy, .30)
    for u, v, r in ((.56, .60, .05), (.63, .73, .09), (.74, .95, .16), (.75, .60, .06), (.86, .68, .09), (.97, .80, .13)): f += 1.0 * np.exp(-(((xx - u) / r) ** 2 + ((yy - v) / (r * .8)) ** 2))
    x = (n.lin * np.array([1.6, 1.25, .95], np.float32) + .02) * AQUA * (f * wat)[..., None] * 2.2
    # rooms with the lights on behind the glass
    top, bot = .405 - (xx - .835) * .36, .552 + (xx - .835) * .22; win = np.clip((xx - .838) / .003, 0, 1) * np.clip((yy - top) / .006, 0, 1) * np.clip((bot - yy) / .006, 0, 1) * np.clip((a[..., 2] - a[..., 0] - .02) / .06, 0, 1)
    x += (win * (.35 + .55 * np.clip((yy - top) / .2, 0, 1)))[..., None] * np.array([1., .62, .28], np.float32) * (.45 + n.lum[..., None])
    return n, x

if __name__ == '__main__':
    k = sys.argv[1]; T = os.path.dirname(os.path.abspath(__file__)) + '/light/'
    im = Image.open({'apnight': R + 'apday.webp'}.get(k, R + k + '.webp')).convert('RGB')
    H = round(W * im.height / im.width); a = np.asarray(im.resize((W, H), Image.LANCZOS), np.float32) / 255
    m = load(T + k + '-depth.webp', W, H, Image.BICUBIC); raw = m[..., 0]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); yy /= H; xx /= W
    if k == 'ville':                                           # leaves hang over the pillars: keep them together, or the pillars get holes
        near = .365 + (raw - .40) * .1; b = np.clip((yy - .68) / .14, 0, 1); raw = np.where(raw > np.where(yy < .69, .345, .40), near * (1 - b) + raw * b, raw)
        for x0, x1, y0, y1, v in ((.236, .256, .455, .715, .33), (.711, .7345, .455, .712, .33), (.803, .816, .535, .62, .365)): raw = np.where((xx > x0) & (xx < x1) & (yy > y0) & (yy < y1), np.where(raw > .35, raw, v), raw)
    d = nd.grey_dilation(steady(snap(raw, 11)), size=5)
    if k == 'chowk':                                           # the two big street lamps: the arm and the head go with the pole
        for x0, y0, x1, y1, w0, w1 in ((.913, .333, .862, .301, .895, .93), (.008, .333, .052, .303, 0, .03)):
            box = (np.abs(xx - (x0 + x1) / 2) < .03) & (np.abs(yy - .31) < .045); lo = nd.grey_opening(d, size=75); d = np.where(box & (np.abs(xx - x0) > .006), np.minimum(d, lo), d)
            t = np.clip(((xx - x0) * (x1 - x0) + (yy - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1); arm = np.hypot((xx - x0 - t * (x1 - x0)) * 1.73, yy - y0 - t * (y1 - y0)) < .009
            d = np.where(arm, d[int(.38 * H):int(.42 * H), int(w0 * W):int(w1 * W)].max(), d)
    if k == 'lmpool':                                          # the thin pool ladder stays on the water: nothing to tear
        o = nd.gaussian_filter(nd.grey_opening(d, size=61), 6); d = np.where((xx > .56) & (xx < .73) & (yy > .64), np.minimum(d, o), d)
    if k in ('stonewall', 'apnight'): sky, leaf = m[..., 1], m[..., 2]; n0, n1, n2 = [load(T + f'{k}-n{i}.webp', W, H) for i in range(3)]
    else:
        n, x = globals()[k](a, d, yy, xx, a @ np.array([.3, .59, .11], np.float32), a.max(2) - a.min(2)); amb, lam = n.out(x); sky = n.sky; leaf = n.leaf * ((yy < .75) if k == 'lmpool' else 1)
        n0, n1, n2 = enc(amb, .5), enc(lam, 6), nd.gaussian_filter(n.N, (2, 2, 0)) * .5 + .5
        if 'LOOK' in os.environ: Image.fromarray((tone(amb + lam) * 255).astype('uint8')).save(os.environ['LOOK'] + f'/night-{k}.jpg', quality=90)
    h = round(PW * H / W); z = lambda x, s=(PW, h), f=Image.LANCZOS: np.asarray(Image.fromarray((x * 255).clip(0, 255).astype('uint8')).resize(s, f), np.float32) / 255
    floor = {'apnight': .70, 'lmpool': .42, 'chowk': .22, 'ville': .56, 'stonewall': .44}[k]   # the horizon
    ds = np.asarray(Image.fromarray(d.astype(np.float32)).resize((PW, h), Image.NEAREST)); p, dd, hole = plate(np.dstack([z(a), z(n0), z(n1), z(sky)]), ds, {'chowk': 0, 'apnight': .745}.get(k, 1), z(sky), floor); hs = (p[..., 9] > .5) & (np.mgrid[0:h, 0:PW][0] <= floor * h)
    if k == 'stonewall':                                       # above the wall there is hedge behind the hedge
        v = np.mgrid[0:h, 0:PW][0] / h; low = hole & (v > .44) & (v < .60) & (ds > .02); q = np.dstack([z(a) * .5, z(n0) * .7, z(n1) * .6]); p[..., :9] = np.where(low[..., None], q, p[..., :9])
    dd = np.where(hole, np.where(hs, 0, np.maximum(dd, .06)), dd); print(k, 'hidden', hole.mean().round(3))
    # one sheet: darkness and lamps on top; below, half as wide: which way things face, then the hidden layer by day, its darkness, its lamps
    half = (W // 2, H // 2); sheet = np.zeros((H + H // 2, W * 2, 3), np.float32); sheet[:H, :W] = n0; sheet[:H, W:] = n1
    for i, q in enumerate((n2, *(p[..., j * 3:j * 3 + 3] for j in range(3)))): sheet[H:, i * W // 2:(i + 1) * W // 2] = z(q, half)
    sh = Image.fromarray((np.clip(sheet, 0, 1) * 255 + .5).astype('uint8')); sh.save(R + k + '-light.webp', quality=84, method=5); sh.resize((W * 4 // 3, sh.height * 2 // 3), Image.LANCZOS).save(R + k + '-light-s.webp', quality=80, method=5)
    # red: distance. green: sky above the middle value, leaves below it. blue: distance of the hidden layer
    g = .5 + .5 * sky - .5 * leaf * (1 - sky); b = np.asarray(Image.fromarray(dd.astype(np.float32)).resize((W, H), Image.BICUBIC))
    save(np.dstack([d, np.round(g * 24) / 24, np.round(b * 128) / 128]), k + '-map.webp', lossless=True)
    if k in ('lmpool', 'chowk'): im.resize((1600, round(1600 * H / W)), Image.LANCZOS).save(R + k + '-s.webp', quality=82, method=5)
