"""Light layers for the home page, cut from the real Signature Homes photo. Run from the repo root: python tools/make_hero_plan.py
wide.jpg / tall.jpg   the two crops (tall is the same photo, seen from above, turned a quarter)
stones-*.webp         only the stones of the zigzag path, in warmer light
pools-*.webp          where the water is (a mask), and light.webp, a seamless tile of the light that moves on it"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
SRC, OUT = 'site/src/assets/projects/signature-home/01.jpg', 'site/src/assets/opening/'
PATH = [(712, 830), (528, 968), (705, 1182), (530, 1342)]
POOLS = [[(1414, 945), (1455, 940), (1640, 1005), (1888, 1072), (1832, 1285), (1690, 1300), (1440, 1190), (1374, 1098)],
         [(1318, 588), (1375, 568), (1806, 692), (1785, 800), (1680, 805), (1310, 665)], [(1770, 975), (1910, 990), (1890, 1062), (1760, 1028)]]
im = Image.open(SRC).convert('RGB'); wide = im.crop((190, 0, 2560, 1333))
turn = lambda i: i.crop((372, 462, 1915, 1333)).rotate(90, expand=True)  # the wide crop ends where the tall one still has 167 rows
def tall_of(layer):  # same turn for a layer that is empty outside the wide crop
    c = Image.new(layer.mode, (1543, 1038)); c.paste(layer.crop((372, 462, 1915, 1333)), (0, 0)); return c.rotate(90, expand=True)
wide.save(OUT + 'wide.jpg', quality=95, subsampling=0); im.crop((562, 462, 2105, 1500)).rotate(90, expand=True).save(OUT + 'tall.jpg', quality=95, subsampling=0)
soft = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
def stones(img, pts, name):
    a = np.asarray(img).astype(float) / 255; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    near = Image.new('L', img.size); ImageDraw.Draw(near).line(pts, fill=255, width=76, joint='curve'); near = np.asarray(near.filter(ImageFilter.GaussianBlur(3))) / 255
    grass = np.minimum(r, b) / np.maximum(g, .01)  # stone is grey, grass is not
    m = soft(grass, .66, .82) * soft(g, .22, .36) * near
    m = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)))
    lit = np.clip(a ** .72 * np.array([1.2, 1.03, .76]) + .03, 0, 1)
    Image.fromarray(np.dstack([(lit * 255).astype('uint8'), m])).save(OUT + name, quality=88, method=6)
def pools(img, name):
    a = np.asarray(img).astype(float) / 255; g, b = a[..., 1], a[..., 2]
    area = Image.new('L', img.size); d = ImageDraw.Draw(area); [d.polygon(p, fill=255) for p in POOLS]
    m = soft(b / np.maximum(g, .02), .55, .68) * (np.asarray(area) / 255)
    m = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.4))
    return m
stones(wide, PATH, 'stones-wide.webp')
tp = [(y - 462, 1915 - x) for x, y in PATH[:-1]] + [(912, 1422)]
stones(Image.open(OUT + 'tall.jpg').convert('RGB'), tp, 'stones-tall.webp')
m = pools(wide, '')
def alpha(m, name): Image.merge('RGBA', [Image.new('L', m.size, 255)] * 3 + [m]).save(OUT + name, quality=80, method=6)
alpha(m, 'pools-wide.webp'); alpha(tall_of(m), 'pools-tall.webp')
n = 640; y, x = np.mgrid[0:n, 0:n] / n * 2 * np.pi * 2; px, py = x - 250, y - 250; ix, iy = px.copy(), py.copy(); c = np.ones_like(x)
for k in range(5):
    t = 7.3 * (1 - 3.5 / (k + 1)); ix, iy = px + np.cos(t - ix) + np.sin(t + iy), py + np.sin(t - iy) + np.cos(t + ix)
    c += 1 / np.hypot(px / (np.sin(ix + t) / .005), py / (np.cos(iy + t) / .005))
c = np.abs(1.17 - (c / 5) ** 1.4) ** 8; c = (np.clip(c, 0, 1) * 255).astype('uint8')
Image.merge('RGBA', [Image.new('L', (n, n), v) for v in (255, 246, 214)] + [Image.fromarray(c)]).save(OUT + 'light.webp', quality=82, method=6)
