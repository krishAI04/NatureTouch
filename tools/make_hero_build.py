"""The pieces for the opening of the home page, where the garden is laid out and planted in front of the visitor. Run after make_hero_plan.py, from the repo root.
pieces-*.png  which piece every pixel of the photo belongs to, at half size: 0 ground, 1-89 stones of the path in walking order, 90-250 trees, 253-255 pools
site/src/lib/garden-plan.json  the plan of the same garden, traced over the photo by hand: [path, distance from the start of the path]"""
import json
import numpy as np
from PIL import Image
from scipy import ndimage as ni
from skimage.measure import label
from skimage.morphology import disk
SRC, OUT = 'site/src/assets/projects/signature-home/01.jpg', 'site/src/assets/opening/'
# every tree by eye: centre and size, in pixels of the photo
TREES = [(275,455,62),(355,560,90),(430,690,92),(485,810,72),(600,920,80),(690,800,88),(780,700,85),(890,690,75),(965,750,85),(1060,840,85),(1010,700,60),(1085,590,46),(1170,910,82),(1280,1047,92),(1307,847,95),(1200,1200,82),(1053,1307,112),(900,1440,112),(720,1450,90),(413,1440,58),(540,1433,62),(260,1240,66),(213,1173,45),(207,813,62),(207,727,55),
 (527,520,42),(600,480,48),(620,633,42),(740,640,40),(847,533,45),(760,507,34),(1433,633,78),(1430,745,82),(1533,707,72),(1653,760,96),(1827,760,76),(1487,880,86),(1640,873,100),(1773,933,92),(1947,847,104),(1947,960,92),(1400,980,78),(1480,1047,72),(1567,1153,86),(1460,1200,80),(1527,1253,92),(1687,1240,102),(1853,1260,62),(1473,1360,78),(1513,1453,68),(1827,1333,92),(1987,1307,92),(2033,1427,102),(1913,1420,72),(2090,1333,66),
 (2167,1407,72),(2187,1253,62),(2307,1260,70),(2307,1167,56),(2267,1400,82),(2120,813,38),(2113,907,42),(2200,940,40),(2227,840,38),(2180,1033,42),(2020,773,34),(2067,733,40),(2260,1000,60),(2427,1047,52),(2273,927,45),(2487,1140,36),(2340,1073,28),(2260,660,74),(2453,660,84),(2107,620,58),(1880,593,78),(1700,520,64),(1520,513,78),(1413,493,72),(1275,480,60),(870,430,50),(650,420,50),(760,420,50)]
rng = np.random.default_rng(3)
for j, y in enumerate(range(20, 440, 105)):  # the thick trees along the top
    for x in range(200 + j % 2 * 65, 2580, 130):
        x2, y2 = x + rng.integers(-22, 22), y + rng.integers(-18, 18)
        if (y2 > 330 and 330 < x2 < 1020) or (y2 > 400 and 900 < x2 < 1130) or min((x2-a)**2 + (y2-b)**2 for a, b, _ in TREES) < 70**2: continue
        TREES.append((x2, y2, 92))
im = Image.open(SRC).convert('RGB'); W, H = im.width // 2, im.height // 2; a = np.asarray(im.resize((W, H), Image.LANCZOS)) / 255.
G = lambda x, s: ni.gaussian_filter(x.astype(float), s); r, g, b = a[..., 0], a[..., 1], a[..., 2]; L = a @ [.3, .59, .11]
hi = L - G(L, 2.5); tex = np.sqrt(G(hi * hi, 4)) / (G(L, 6) + .05)
leaf = G((g > r * 1.04) & (g > b * 1.12), 2) * np.clip((tex - .07) / .08, 0, 1)
yy, xx = np.mgrid[0:H, 0:W]; best, who = np.full((H, W), 9.), np.zeros((H, W), int); wob = (G(rng.random((H, W)), 5) - .5) * 5 + (G(rng.random((H, W)), 13) - .5) * 14 - G(hi, 3) * 3
for i, (x, y, q) in enumerate(TREES):
    d = np.hypot(xx - x / 2, yy - y / 2) / (q / 2) + wob; m = d < best; best[m] = d[m]; who[m] = 90 + i
who[best > .62 + .62 * leaf] = 0
clean = np.zeros_like(who)
for i in range(90, 90 + len(TREES)):  # one whole crown each, without crumbs or holes
    m = ni.binary_opening(who == i, disk(3)); l, n = ni.label(m)
    if n: m = ni.binary_fill_holes(l == 1 + np.argmax(np.bincount(l.ravel())[1:])); clean[m & (clean == 0)] = i
print('trees', len(TREES)); assert len(TREES) < 161
PATH = np.array([(712, 830), (528, 968), (705, 1182), (530, 1342), (470, 1396)]) + [190, 0]
def views(n):  # the two crops of make_hero_plan.py, at half size
    return (lambda z: z[0:667, 95:1280]) if n == 'wide' else (lambda z: np.rot90(z[231:750, 281:1052]))
stone = np.zeros((H, W)); sw = np.asarray(Image.open(OUT + 'stones-wide.webp').convert('RGBA').resize((1185, 667)))[..., 3] / 255.; stone[0:667, 95:1280] = sw
tl = np.asarray(Image.open(OUT + 'stones-tall.webp').convert('RGBA').resize((519, 771)))[..., 3] / 255.; back = np.rot90(tl, -1); stone[231:750, 281:1052] = np.maximum(stone[231:750, 281:1052], back[:519, :771])
sl = label(ni.binary_opening(stone > .45, disk(1)) & (clean == 0), connectivity=1); at = []
for i in range(1, sl.max() + 1):
    m = sl == i
    if not 20 < m.sum() < 190: continue  # smaller is dust, bigger is the wall
    y, x = [2 * v.mean() for v in np.nonzero(m)]; s, run = (9e9, 0), 0
    for p, q in zip(PATH, PATH[1:]):
        n = np.hypot(*(q - p)); t = np.clip(((x, y) - p) @ (q - p) / n / n, 0, 1); s = min(s, (np.hypot(*(p + t * (q - p) - (x, y))), run + t * n)); run += n
    at.append((s[1], i))
at.sort(); print('stones', len(at)); lab = clean.copy()
for k, (_, i) in enumerate(at): lab[ni.binary_dilation(sl == i, disk(1)) & (clean == 0)] = 1 + min(88, k * 89 // len(at))
pw = np.zeros((H, W)); pw[0:667, 95:1280] = np.asarray(Image.open(OUT + 'pools-wide.webp').convert('RGBA').resize((1185, 667)))[..., 3]
pl = label(ni.binary_closing(pw > 90, disk(4)) & (lab == 0)); big = np.argsort(np.bincount(pl.ravel())[1:])[::-1][:3] + 1
for k, i in enumerate(big): lab[pl == i] = 253 + k
for n in ('wide', 'tall'): Image.fromarray(np.ascontiguousarray(views(n)(lab)).astype('uint8')).save(OUT + f'pieces-{n}.png', optimize=True)
# the plan, in pixels of the photo
S = PATH[0]; plan = []
def add(pts, close=False):
    pts = np.round(np.array(pts, float)).astype(int); plan.append(['M' + 'L'.join(f'{x} {y}' for x, y in pts) + ('Z' if close else ''), int(min(np.hypot(*(pts - S).T)))])
def two(pts, w):  # a wall or a kerb: two lines
    p = np.array(pts, float); t = np.gradient(p, axis=0); t /= np.hypot(*t.T)[:, None]; nrm = np.c_[-t[:, 1], t[:, 0]]; c = [1 / max(.5, abs(nrm[i] @ (lambda v: np.array([-v[1], v[0]]) / np.hypot(*v))(p[min(i + 1, len(p) - 1)] - p[min(i, len(p) - 2)]))) for i in range(len(p))]
    for k in (-1, 1): add(p + nrm * np.array(c)[:, None] * k * w / 2)
two([(520, 852), (604, 1012), (902, 772), (1127, 945), (1240, 1040)], 22)
two([(513, 420), (700, 583), (840, 467)], 10); two([(440, 400), (700, 640), (887, 507)], 10); two([(473, 467), (693, 700), (933, 493)], 10)
add([(327, 440), (527, 727), (680, 900)]); add([(373, 397), (680, 740)]); add([(800, 647), (960, 517), (1233, 840)]); add([(890, 710), (933, 647), (1167, 877)])
add([(1053, 493), (1165, 497), (1200, 525), (1127, 580)], 1); add([(1090, 537), (1182, 510)]); add([(1108, 495), (1163, 552)])
C = np.array([(1273, 567), (1373, 680), (1260, 780), (1160, 667)]); add(C, 1); add((C - C.mean(0)) * 1.42 + C.mean(0), 1)
two([(593, 410), (1000, 470), (1380, 520), (1573, 537), (2000, 593), (2400, 672), (2570, 700)], 12)
for f in (1, .93): 
    for P in ([(1500, 585), (1560, 570), (1993, 693), (1970, 800), (1480, 700)], [(1593, 947), (1647, 930), (2080, 1070), (2020, 1280), (1553, 1097)]): P = np.array(P); add((P - P.mean(0)) * f + P.mean(0), 1)
add([(2000, 1007), (2090, 1000), (2077, 1070), (1990, 1040)], 1)
def grid(q, nu, nv):
    a, b, c, d = map(np.array, q); add(q, 1)
    for i in range(1, nu): add([a + (b - a) * i / nu, d + (c - d) * i / nu])
    for i in range(1, nv): add([a + (d - a) * i / nv, b + (c - b) * i / nv])
TER = np.array([(1993, 697), (2380, 793), (2220, 1107), (2085, 1085), (2100, 955), (1972, 800)]); add(TER, 1)
def inside(p): u, v = TER, np.roll(TER, -1, 0); return (((u[:, 1] > p[1]) != (v[:, 1] > p[1])) & (p[0] < (v[:, 0] - u[:, 0]) * (p[1] - u[:, 1]) / (v[:, 1] - u[:, 1] + 1e-9) + u[:, 0])).sum() % 2
for o, d, step in ((np.array([1880, 1080]), np.array([.972, .236]), np.array([11, -40])), (np.array([1700, 1060]), np.array([.265, -.964]), np.array([40, 10]))):
    for i in range(24):
        q = [o + step * i + d * t for t in range(0, 900, 6)]; q = [p for p in q if inside(p)]
        if len(q) > 3: add([q[0], q[-1]])
grid([(2093, 1090), (2200, 1113), (2113, 1307), (2033, 1280)], 1, 9)
grid([(2230, 1070), (2570, 1172), (2560, 1235), (2215, 1120)], 7, 2); add([(2380, 1190), (2300, 1400), (2570, 1395)])
add([(260, 1300), (500, 1513), (680, 1367), (720, 1400)]); add([(190, 1350), (330, 1500)]); add([(1065, 1500), (1380, 1240), (1400, 1200)]); add([(960, 1500), (1300, 1190)])
def stones(pts, rows, step=24, size=8):
    p = np.array(pts, float); d = ''; near = 9e9; n = 0
    def flush():
        nonlocal d, near, n
        if d: plan.append([d, int(near)])
        d, near, n = '', 9e9, 0
    for u, v in zip(p, p[1:]):
        l = np.hypot(*(v - u)); t = (v - u) / l; m = np.array([-t[1], t[0]])
        for s_ in np.arange(step / 2, l, step):
            for r_ in rows:
                c = u + t * s_ + m * r_; q = np.round([c + t * i * size + m * j * size for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]).astype(int)
                d += 'M' + 'L'.join(f'{x} {y}' for x, y in q) + 'Z'; near = min(near, np.hypot(*(c - S))); n += 1
            if n >= 10: flush()
    flush()
stones(PATH[:4], (-12, 12)); stones([(895, 1182), (985, 1268), (800, 1400)], (-12, 12)); stones([(371, 740), (342, 1360)], (-22, 0, 22)); stones([(345, 664), (180, 664)], (-20, 0, 20)); stones([(1215, 1345), (1400, 1195)], (0,))
for x, y, q in TREES:  # a crown on a plan: a scalloped ring and its centre
    if y > 1520: continue
    q *= .86; k = max(7, round(q / 8)); t = np.arange(k + 1) * 2 * np.pi / k + x; P = np.round(np.c_[x + q * np.cos(t), y + q * np.sin(t)]).astype(int); R = round(q * 2.1 / k * 1.7)
    plan.append([f'M{P[0][0]} {P[0][1]}' + ''.join(f'a{R} {R} 0 0 1 {u} {v}' for u, v in np.diff(P, axis=0)) + f'M{x-6} {y}h12M{x} {y-6}v12', int(np.hypot(x - S[0], y - S[1]))])
json.dump(plan, open('site/src/lib/garden-plan.json', 'w'), separators=(',', ':')); print('plan lines', len(plan))
