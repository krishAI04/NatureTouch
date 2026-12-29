"""The layers that join the tall opening of the home page into one garden. Run from the repo root.
leaves-left/right.webp  the front trees of the pergola garden (home/court.jpg), cut out so they can part over the same photo
hedge.webp              the red ixora and the golden hedge of Sun City, with leafy edges above and below"""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ni
A = 'site/src/assets/'; OUT = A + 'opening/'; rng = np.random.default_rng(5)
G = lambda x, s: ni.gaussian_filter(x.astype(float), s); cl = lambda x: np.clip(x, 0, 1)
def noise(shape, s): n = G(rng.random(shape), s); return (n - n.mean()) / n.std()
def poly(size, pts): m = Image.new('L', size); ImageDraw.Draw(m).polygon(pts, fill=255); return np.asarray(m) > 0
im = Image.open(A + 'home/court.jpg').convert('RGB'); a = np.asarray(im) / 255.; H, W = a.shape[:2]; r, g, b = a[..., 0], a[..., 1], a[..., 2]; L = a.mean(2)
leaf = cl((g - np.maximum(r, b) + .035) / .05) * (1 - cl((b - g + .0) / .03) * cl((L - .4) / .1)); dark = cl((.3 - L) / .08)
keep = np.maximum(leaf, dark); yy, xx = np.mgrid[0:H, 0:W]
def tree(pts, outer, name):
    m = poly((W, H), pts); d = ni.distance_transform_edt(np.pad(m, ((400, 400), (400, 400)), 'edge'))[400:-400, 400:-400]  # the frame itself is no edge here
    body = cl((d + noise((H, W), 9) * 13 + noise((H, W), 3) * 8 + (leaf - .5) * 16 - 16) / 7)
    solid = ni.binary_closing(keep > .5, iterations=2); fade = cl((outer + noise((H, W), 22) * 60 + noise((H, W), 6) * 30 + leaf * 60 - 250) / 60)
    al = body * np.maximum(keep, solid * .9 * (keep > .15) * (outer > 420)) * (1 - cl((L - .5) / .15) * (outer < 420) * (leaf < .5)) * fade * m; al = np.where(al < .06, 0, al)
    rgb = a.copy(); edge = al < .98; rgb[..., 2] = np.where(edge & (b > g), g * .8, b)  # no blue sky left on the leaf edges
    o = Image.fromarray((np.dstack([rgb, al]) * 255).astype('uint8')); box = o.getchannel('A').getbbox(); print(name, box); o.crop(box).save(OUT + name, quality=84, alpha_quality=85, method=5)
tree([(0, 0), (640, 0), (640, 140), (740, 150), (730, 260), (600, 330), (640, 470), (760, 540), (700, 610), (620, 640), (640, 790), (600, 830), (590, 950), (430, 930), (340, 1000), (240, 1080), (0, 1080)], xx, 'leaves-left.webp')
tree([(2560, 0), (1580, 0), (1470, 200), (1500, 390), (1620, 380), (1590, 600), (1700, 680), (1820, 800), (1960, 820), (2080, 900), (2140, 1080), (2560, 1090)], W - xx, 'leaves-right.webp')
im = Image.open(A + 'skyline/sun-city.webp').convert('RGBA'); a = np.asarray(im) / 255.; H, W = a.shape[:2]; r, g, b, al0 = [a[..., i] for i in range(4)]; L = a[..., :3].mean(2); yy, xx = np.mgrid[0:H, 0:W]
sat = a[..., :3].max(2) - a[..., :3].min(2); lf = cl((sat - .16) / .1) * cl((np.maximum(g, r) - b - .08) / .08)
top = np.interp(np.arange(W), *zip((0, 292), (60, 232), (120, 322), (170, 378), (240, 366), (330, 306), (430, 318), (560, 312), (620, 285), (700, 318), (745, 292), (830, 322), (900, 372), (960, 385), (1010, 338), (1100, 342), (1180, 340), (1250, 350), (1320, 328), (1400, 342), (1470, 330), (1560, 385), (1650, 425), (1740, 470), (1830, 524), (1900, 516), (2000, 476)))
up = yy - top; al = np.where(up > 34, 1, cl((up + 34) / 40 + .2) * (lf > .45)) * (up > -40); al = np.maximum(G(al, .7) * (al > 0), al * (up > 34)) * al0; al = np.where((up < 34) & (al < .4), 0, al)
low = H - 46 - yy + noise((H, W), 26) * 12 + noise((H, W), 5) * 9 + (G(L, 2) - .42) * 70; al = al * cl(low / 5)
lab, n = ni.label(al > .3); sz = np.bincount(lab.ravel()); al = al * ((sz[lab] > 900) | (al == 0))
o = Image.fromarray((np.dstack([a[..., :3], al]) * 255).astype('uint8')); box = o.getchannel('A').getbbox(); print('hedge', box); o.crop((0, box[1], W, box[3])).save(OUT + 'hedge.webp', quality=88, alpha_quality=85, method=5)
