"""The airport on a clear morning, made from the night photo: the lamps go out, the glass turns dark, the steel white, the lawn green.
The colours follow a day photo of the same building. Writes site/public/home/apday.webp. usage: python tools/hero_airport_day.py"""
import os, numpy as np
from PIL import Image
from scipy import ndimage as nd
T = os.path.dirname(os.path.abspath(__file__)); R = T + '/../site/public/home/'
im = Image.open(R + 'apnight.webp').convert('RGB'); W, H = im.size; a = np.asarray(im, np.float32) / 255
m = np.asarray(Image.open(T + '/light/apnight-depth.webp').convert('RGB').resize((W, H), Image.BICUBIC), np.float32) / 255
d, sky = m[..., 0], m[..., 1]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); yy /= H; xx /= W
lum = a @ np.array([.3, .59, .11], np.float32); rgb = a.copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]
s = lambda x, lo, hi: (lambda t: t * t * (3 - 2 * t))(np.clip((x - lo) / (hi - lo), 0, 1))
# building: amber light is glass and ceiling (goes dark and cool), white light is painted steel (stays white)
edge = np.interp(xx, [0, .04, .30, .42, .55, .66, .70, .78, 1], [.735, .735, .735, .735, .735, .735, .725, .725, .725]).astype(np.float32)
above = (1 - s(yy - edge, -.004, .006)) * (1 - sky); build = above * (1 - s(d, .20, .34))
# trees in front of the lit building: the bright spots between their leaves are the building, the dark ones are leaves
front = above * s(d, .16, .26) * (xx > .02); shine = s(lum, .30, .46); build = np.maximum(build, front * shine)
leafy = np.maximum(front, above * s(yy, .665, .675) * (1 - s(xx, .665, .68)) * (1 - s(xx, .60, .605) * (1 - s(yy, .69, .7)))) * (1 - s(lum, .22, .34)); build = build * (1 - leafy)
amber = nd.gaussian_filter(s((r - b) / (r + .05), .22, .62), 1.0); fine = lum - nd.gaussian_filter(lum, 14)
steel = np.clip(.625 + .10 * (.6 - yy) + fine * 1.25 + (lum - .55) * .28, .10, .93)
glass = np.clip(.235 + fine * .95 + (.75 - yy) * .10, .05, .8)
L = steel * (1 - amber * .86) + glass * amber * .86
B = L[..., None] * np.array([1.0, 1., .985], np.float32) + (amber * .085)[..., None] * np.array([-.6, .2, 1.4], np.float32)
wall = s(xx, .612, .622) * (1 - s(xx, .80, .82)) * s(yy, .575 , .60) * (1 - amber)          # the stone-clad block
B = B * (1 - wall[..., None] * .10) + wall[..., None] * .10 * np.array([.62, .58, .52], np.float32)
# gardens: same pixels, in daylight; blue dusk light taken out
lin = a ** 2.2; green = s(g - np.maximum(r * .97, b), .0, .09); lawn = s(yy, .745, .76) * (1 - s(xx + (yy - .75) * 1.45, .70, .74)) * s(g - b, .02, .08) * (1 - s(d, .34 + yy * .5, .44 + yy * .5))
green = np.maximum(green, np.maximum(nd.gaussian_filter(lawn, 2) * .75, leafy))[..., None]; red = s(r - g, .06, .2)[..., None]
G = 1 - np.exp(-lin * 6.2 * (np.array([1.02, 1.0, 1.0]) * (1 - green) + np.array([.62, 1.0, .80]) * green)); G = np.clip(G, 0, 1) ** (1 / 2.2)
gl = G @ np.array([.3, .59, .11], np.float32); grey = 1 - np.maximum(green, red)
G = G * (1 - grey * .55) + (gl[..., None] * np.array([1.03, 1., .95], np.float32)) * grey * .55; G = np.clip(G, 0, 1).astype(np.float32); q = leafy[..., None]; G = G * (1 - q) + q * (np.array([.17, .27, .11], np.float32) + lum[..., None] * np.array([.55, .75, .35], np.float32))
O = B * build[..., None] + G * (1 - build[..., None])
# sky: pale at the horizon, blue overhead
t = np.clip(yy / .74, 0, 1)[..., None] ** 1.25; S = (1 - t) * np.array([.37, .62, .86], np.float32) + t * np.array([.83, .915, .955], np.float32)
rng = np.random.default_rng(1); S = S + (rng.random((H, W, 1), np.float32) - .5) * .012
k = np.clip(nd.gaussian_filter(sky, .8), 0, 1)[..., None]; O = O * (1 - k) + S * k
# what the dusk sky left shining on edges and between the bars of the roof
gap = (s(b - r, .10, .26) * s(b - g, .06, .16) * (1 - k[..., 0]) * (1 - s(yy, .70, .73)))[..., None]; O = O * (1 - gap) + S * gap
far = (s(yy, .69, .72) * (1 - s(yy, .735, .75)) * (1 - s(xx, .05, .10)) * .75)[..., None]; O = O * (1 - far) + far * np.array([.60, .70, .70], np.float32)   # the plain beyond, in haze
Image.fromarray((np.clip(O, 0, 1) * 255 + .5).astype('uint8')).save(R + 'apday.webp', quality=88, method=5)
