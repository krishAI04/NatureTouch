"""Cut the sky out of a garden photo, so the garden stands straight on the page.

Usage: python tools/make_skyline.py [name ...]   -> site/src/assets/skyline/<name>.webp (with transparency)
The sky's colour is estimated everywhere from the part joined to the top edge; every pixel then becomes as
see-through as it is close to that colour, which keeps palm fronds and thin branches. Sky colour left in the
edge pixels is taken out, so no pale outline shows on the page.
"""
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "site", "src", "assets")
# name: photo, where the sky surely ends (share of the height), tolerance low/high, crop box (shares: l, t, r, b)
SET = {
    "khanuj-khanna": ("projects/khanuj-khanna/04", 0.37, 12, 38, (0, 0, 1, 0.97)),
    "sun-city": ("projects/sun-city/03", 0.52, 12, 50, (0, 0, 1, 1)),
    "kalpvriksh": ("projects/kalpvriksh/01", 0.52, 22, 66, (0, 0, 1, 1)),
    "iskcon-temple": ("projects/iskcon-temple/01", 0.29, 12, 34, (0, 0, 1, 1)),
    "raipur-airport": ("projects/raipur-airport/04", 0.31, 16, 44, (0, 0, 1, 1)),
    "serikhedi": ("projects/serikhedi/01", 0.26, 26, 60, (0, 0, 1, 1)),
    "modern-house": ("projects/modern-house/04", 0.62, 26, 70, (0, 0, 1, 1)),
    "riverside-woods": ("projects/riverside-woods/08", 0.7, 30, 80, (0, 0, 1, 1)),
    "avinash-maruti-home": ("projects/avinash-maruti-home/01", 0.33, 16, 46, (0, 0, 1, 1)),
    "jspl-naya-raipur": ("projects/jspl-naya-raipur/01", 0.28, 12, 38, (0, 0, 1, 1)),
    "avenue-gardens": ("projects/avenue-gardens/04", 0.45, 26, 70, (0, 0, 1, 1)),
    "godrej-greenvale-estate": ("projects/godrej-greenvale-estate/02", 0.5, 26, 66, (0, 0, 1, 1)),
    "twin-city": ("projects/twin-city/01", 0.62, 14, 44, (0, 0, 1, 1)),
    "jindal-power-tamnar": ("projects/jindal-power-tamnar/01", 0.5, 26, 66, (0, 0, 1, 1)),
    "circuit-house": ("projects/circuit-house/01", 0.42, 26, 66, (0, 0, 1, 1)),
    "lm-farm": ("projects/lm-farm/01", 0.45, 26, 66, (0, 0, 1, 1)),
    "menu": ("projects/godrej-greenvale-estate/08", 0.47, 26, 66, (0, 0, 0.8, 1)),                 # the phone menu; shown nowhere else
}

CLEAR = {"serikhedi": 0.262}                                              # flat horizon: nothing above this line
BESIDE = {"iskcon-temple": (0.872, 0.55)}                                # right of x the sky runs lower, to y
OPEN = {"khanuj-khanna": 0.09, "modern-house": 0.07}               # look further into the trees for sky

HAZE = {"khanuj-khanna": 26, "jspl-naya-raipur": 45}                                              # a yellowish, hazy sky

# left-over wires and clouds to wipe: x from, x to, down to y; and the smallest leaf cluster to keep (share of the photo)
WIPE = {"avenue-gardens": [(0.735, 0.9, 0.05), (0.98, 1, 0.16)], "godrej-greenvale-estate": [(0, 1, 0.12), (0, 0.72, 0.17)], "menu": [(0.79, 1, 0.243), (0.6, 0.73, 0.16)]}
SPECK = {"godrej-greenvale-estate": 0.0006}


def cut(name):
    src, end, lo, hi, box = SET[name]
    im = Image.open(os.path.join(A, src + ".jpg")).convert("RGB")
    W, H = im.size
    im = im.crop((int(box[0] * W), int(box[1] * H), int(box[2] * W), int(box[3] * H)))
    if im.width > 2400:
        im = im.resize((2400, round(im.height * 2400 / im.width)), Image.LANCZOS)
    I = np.asarray(im, np.float32)
    h, w, _ = I.shape
    # 1. sky for certain: smooth, not green, bright or blue, joined to the top edge
    g = nd.gaussian_gradient_magnitude(I.mean(2), 1.2)
    r, gr, b = I[..., 0], I[..., 1], I[..., 2]
    ok = (g < 9) & (b > gr - HAZE.get(name, 10)) & (I.mean(2) > 105)
    ok[int(end * h):, : int(BESIDE.get(name, (1, 0))[0] * w)] = False
    ok[int(max(end, BESIDE.get(name, (1, 0))[1]) * h):] = False
    lab, _ = nd.label(ok)
    top = np.unique(lab[: max(3, h // 60)])
    sure = np.isin(lab, top[top > 0])
    sizes = np.bincount(lab.ravel())
    big = np.isin(lab, np.where(sizes > w * h * 0.0004)[0]) & ok & (lab > 0)  # sky seen between trees
    big &= nd.distance_transform_edt(~sure) <= w * 0.03
    sure = nd.binary_erosion(sure | big, iterations=2)
    # 2. the sky's colour everywhere
    # (worked out on a sixth-size copy: the sky changes slowly, and wide blurs at full size take minutes)
    q = 6
    hh, ww = h // q, w // q
    I6, m6 = I[: hh * q, : ww * q].reshape(hh, q, ww, q, 3), sure[: hh * q, : ww * q].reshape(hh, q, ww, q, 1).astype(np.float32)
    v6, m6 = (I6 * m6).mean((1, 3)), m6.mean((1, 3))
    s6, seen = np.zeros_like(v6), np.zeros((hh, ww), bool)
    for s in (ww / 120, ww / 30, ww / 8):
        m = nd.gaussian_filter(m6[..., 0], s)
        new = (m > 0.02) & ~seen
        for c in range(3):
            s6[..., c][new] = (nd.gaussian_filter(v6[..., c], s) / np.maximum(m, 1e-5))[new]
        seen |= new
    s6[~seen] = I[sure].mean(0)
    S = np.dstack([np.asarray(Image.fromarray(s6[..., c]).resize((w, h), Image.BICUBIC)) for c in range(3)])
    # 3. how unlike the sky each pixel is
    D = np.sqrt((((I - S) * (1.0, 1.1, 1.0)) ** 2).sum(2))
    t = np.clip((D - lo) / (hi - lo), 0, 1)
    a = t * t * (3 - 2 * t)
    near = nd.distance_transform_edt(~sure) <= w * OPEN.get(name, 0.018)
    a[~near] = 1
    a[int(end * h):, : int(BESIDE.get(name, (1, 0))[0] * w)] = 1
    a[int(max(end, BESIDE.get(name, (1, 0))[1]) * h):] = 1
    # large see-through patches not joined to the sky are walls or roofs: keep them
    lab, n = nd.label(a < 0.5)
    joined = np.unique(lab[sure])
    sz = np.bincount(lab.ravel())
    a[np.isin(lab, np.setdiff1d(np.where(sz > w * h * 0.0006)[0], np.append(joined, 0)))] = 1
    # specks floating in the sky go
    lab, n = nd.label(a > 0.15)
    sz = np.bincount(lab.ravel())
    a[np.isin(lab, np.where(sz < w * h * SPECK.get(name, 0.00004))[0]) & (lab > 0)] = 0
    if name in CLEAR:
        a[: int(CLEAR[name] * h)] = 0
        a[int(CLEAR[name] * h):] = 1
    for x0, x1, y in WIPE.get(name, []):
        a[: int(y * h), int(x0 * w): int(x1 * w)] = 0
    # 4. take the sky's colour out of the edges
    F = np.clip((I - (1 - a[..., None]) * S) / np.maximum(a[..., None], 0.12), 0, 255)
    out = np.dstack([F, a * 255]).astype(np.uint8)
    y = int(np.argmax((a > 0.5).sum(1) > 2))
    out = out[max(0, y - 6):]
    os.makedirs(os.path.join(A, "skyline"), exist_ok=True)
    p = os.path.join(A, "skyline", name + ".webp")
    Image.fromarray(out, "RGBA").save(p, quality=90, alpha_quality=95, method=4)
    print(name, out.shape[1], out.shape[0], os.path.getsize(p) // 1024, "KB")


for n in sys.argv[1:] or SET:
    cut(n)
