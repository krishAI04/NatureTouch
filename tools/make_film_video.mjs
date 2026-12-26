// Records the homepage film (bare land becomes a garden) as normal videos, one for wide screens and one for phones.
// Run from the repo root:  node tools/make_film_video.mjs "<mockup folder with film/d, film/w and img/court.jpg>" "<work folder>" "<path to @playwright/test>"
// The phone film is the same picture in a smaller size, never cropped. Pictures already in the work folder are not recorded again.
// Writes site/public/home/film/garden-<d|s>.mp4 (H.264), garden-<d|s>-av1.mp4 (smaller, newer browsers) and the bare-land cover as .webp.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
const [SRC, WORK, PW] = process.argv.slice(2), OUT = 'site/public/home/film', FPS = 24;
const { chromium } = createRequire(import.meta.url)(PW);
const w = 1920, h = 1080, dir = join(WORK, 'rec-d'); // the cover is the bare land of the first picture, trimmed so the plan in the man's hand stays out
const run = (a) => new Promise((ok, no) => spawn('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error('ffmpeg ' + c)) : ok())));
mkdirSync(OUT, { recursive: true });
mkdirSync(dir, { recursive: true });
if (!readdirSync(dir).length) {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage();
  await page.route('http://film/**', (r) => { const u = new URL(r.request().url()).pathname; return u === '/' ? r.fulfill({ contentType: 'text/html', body: '<canvas></canvas>' }) : r.fulfill({ body: readFileSync(join(SRC, u)), contentType: u.endsWith('jpg') ? 'image/jpeg' : 'image/webp' }); });
  await page.goto('http://film/');
  const total = await page.evaluate(async ({ w, h }) => {
    const pic = async (u) => createImageBitmap(await (await fetch(u)).blob()), pad = (n) => String(n).padStart(3, '0');
    const cv = document.querySelector('canvas'), g = cv.getContext('2d', { alpha: false }); cv.width = w; cv.height = h; g.imageSmoothingQuality = 'high';
    const photo = await pic('/img/court.jpg'), W = 2560, H = 1707, R = [84.94, 291.1, 2380.8, 1339.2];
    const cl = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t)), st = (a, b, t) => { t = cl((t - a) / (b - a)); return t * t * (3 - 2 * t); };
    // every video picture: [film picture, place in the story, picture of the family walking in]
    const T = [], KEY = [[1.85, 132], [2.6, 163], [3.42, 272], [4.05, 359], [4.75, 407]];
    for (let i = 0; i < 132; i++) T.push([i, 1.02 + (i / 131) * 0.04]);
    for (let n = 1; n <= 30; n++) T.push([131, 1.06 + (n / 30) * 0.79]);
    for (let i = 132; i < 408; i++) { const k = Math.max(1, KEY.findIndex((q) => i <= q[1])); T.push([i, KEY[k - 1][0] + ((KEY[k][0] - KEY[k - 1][0]) * (i - KEY[k - 1][1])) / (KEY[k][1] - KEY[k - 1][1])]); }
    for (let n = 0; n < 84; n++) T.push([407, 4.75 + (n / 83) * 0.05, n]);
    for (let n = 1; n <= 60; n++) T.push([407, 4.8 + (n / 60) * 0.33, 83]);
    for (let n = 0; n < 24; n++) T.push([407, 5.2, 83]);
    const ar = W / H, me = w / h, s = me > ar ? [1, ar / me] : [me / ar, 1]; let last, lastN = -1, wk, wkN = -1;
    window.shot = async (n) => {
      const [i, p, walk] = T[n];
      if (i !== lastN) { last?.close(); last = await pic(`/film/d/${i < 132 ? 'e' + pad(i) : pad(i - 132)}.webp`); lastN = i; }
      if (walk !== undefined && walk !== wkN) { wk?.close(); wk = await pic(`/film/w/${pad(walk)}.webp`); wkN = walk; }
      // the view starts a little closer and draws back, then opens onto the real photo
      const out = st(4.82, 4.98, p), open = st(4.88, 5.11, p), z = 1 + 0.12 * (1 - st(1, 3.2, p));
      let vw = (s[0] * 0.93 * W) / z, vh = (s[1] * 0.93 * H) / z; const q = Math.min(1, (R[2] * 0.985) / vw, (R[3] * 0.985) / vh), k = q + (1 - q) * open; vw *= k; vh *= k;
      let x = W * 0.498 - vw / 2, y = H * (0.6 + (Math.min(1 - s[1] / 2, Math.max(s[1] / 2, 0.56 + 0.14 * (1 - st(1.9, 2.8, p)))) - 0.6) * 0.93) - vh / 2;
      const lx = cl(x, R[0], R[0] + R[2] - vw), ly = cl(y, R[1], R[1] + R[3] - vh); x = lx + (cl(x, 0, W - vw) - lx) * open; y = ly + (cl(y, 0, H - vh) - ly) * open;
      const sx = w / vw, sy = h / vh, put = (b, X, Y, BW, BH, a) => { g.globalAlpha = a; g.drawImage(b, (X - x) * sx, (Y - y) * sy, BW * sx, BH * sy); };
      put(photo, 0, 0, W, H, 1);
      if (out < 1) { put(last, ...R, 1); if (walk !== undefined) put(wk, 84.94 + 640 * 1.488, 291.1 + 430 * 1.488, 240 * 1.488, 300 * 1.488, 1); if (out > 0) put(photo, 0, 0, W, H, out); }
      return cv.toDataURL('image/jpeg', 1).slice(23);
    };
    return T.length;
  }, { w, h });
  for (let n = 0; n < total; n++) writeFileSync(join(dir, `${String(n).padStart(4, '0')}.jpg`), Buffer.from(await page.evaluate((k) => window.shot(k), n), 'base64'));
  console.log(total, 'pictures', (total / FPS).toFixed(1), 's');
  await browser.close();
}
const input = ['-framerate', String(FPS), '-i', join(dir, '%04d.jpg')];
await Promise.all([['d', '', '7M'], ['s', 'scale=1280:720,', '4M']].map(async ([set, size, max]) => {
  const tail = ['-vf', `${size}scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-an'];
  await run([...input, '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-maxrate', max, '-bufsize', '8M', ...tail, join(OUT, `garden-${set}.mp4`)]);
  await run([...input, '-c:v', 'libsvtav1', '-preset', '5', '-crf', '28', '-g', '96', ...tail, join(OUT, `garden-${set}-av1.mp4`)]);
  await run(['-i', join(dir, '0000.jpg'), '-vf', `crop=1890:1063:0:8,scale=${set === 's' ? '1280:720' : '1920:1080'}`, '-quality', '84', join(OUT, `garden-${set}.webp`)]);
}));
