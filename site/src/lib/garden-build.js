// The garden from above in the trial hero: drawn, laid out and planted as the visitor scrolls to it.
// Every piece is cut from the real photo (tools/make_hero_build.py says which pixel belongs to which piece), so the last frame is the photo itself.
import { gsap } from './motion';
import plan from './garden-plan.json';
const START = [902, 830], NS = 'http://www.w3.org/2000/svg', cl = gsap.utils.clamp(0, 1);
// what part of the photo each crop shows, and where a point of the photo lands in it
const crops = {
  wide: { w: 2370, h: 1333, at: ([x, y]) => [x - 190, y], turn: 'translate(-190 0)' },
  tall: { w: 1038, h: 1543, at: ([x, y]) => [y - 462, 2105 - x], turn: 'matrix(0 -1 1 0 -462 2105)' },
};
const sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// the cutting is done in short turns, so the plan keeps drawing smoothly meanwhile
let since = 0; const rest = async (ms = 6) => { if (performance.now() - since > ms) { await new Promise((ok) => requestAnimationFrame(() => setTimeout(ok))); since = performance.now() } };
const load = (src) => { const i = new Image(); i.src = src; return i.decode().then(() => i) };

export async function buildGarden(ht, { tall }) {
  const pic = ht.querySelector('.ht__pic'), img = pic.querySelector('img'), v = crops[tall ? 'tall' : 'wide'], [sx, sy] = v.at(START), far = Math.max(...[[0, 0], [v.w, 0], [0, v.h], [v.w, v.h]].map(([x, y]) => Math.hypot(x - sx, y - sy)));
  // the plan
  const svg = document.createElementNS(NS, 'svg'), g = svg.appendChild(document.createElementNS(NS, 'g')); svg.setAttribute('viewBox', `0 0 ${v.w} ${v.h}`); svg.setAttribute('class', 'ht__plan'); svg.setAttribute('aria-hidden', 'true'); g.setAttribute('transform', v.turn);
  const lines = plan.filter((l) => l[1] < far + 100).map(([d, r]) => { const p = g.appendChild(document.createElementNS(NS, 'path')); p.setAttribute('d', d); p.setAttribute('pathLength', 1); p.style.animationDelay = `${(0.1 + (r / far) * 0.95).toFixed(2)}s`; return p });
  const cv = sheet(1, 1); cv.className = 'ht__build'; pic.prepend(svg, cv); ht.classList.add('planned');

  const [map] = await Promise.all([load(tall ? ht.dataset.piecesTall : ht.dataset.piecesWide), img.decode()]);
  // cut the photo into its pieces, at the size it is shown
  const W = (cv.width = Math.round(Math.min(img.naturalWidth && 2370, pic.offsetWidth * Math.min(devicePixelRatio, tall ? 2 : 1), v.w))), H = (cv.height = Math.round((W * v.h) / v.w)), c = cv.getContext('2d'), k = W / v.w;
  const bmp = await createImageBitmap(img, { resizeWidth: W, resizeHeight: H, resizeQuality: 'high' }).catch(() => img); await rest(0);
  const mw = map.naturalWidth, mh = map.naturalHeight, q = W / mw, mc = sheet(mw, mh).getContext('2d', { willReadFrequently: true }); mc.drawImage(map, 0, 0); const px = mc.getImageData(0, 0, mw, mh).data;
  await rest(0);
  const box = []; for (let y = 0, i = 0; y < mh; y++) for (let x = 0; x < mw; x++, i += 4) { const l = px[i]; if (!l) continue; const b = (box[l] ??= [x, y, x, y]); if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y }
  // one sheet holds every piece in its own box, so the browser cuts them all at once
  const pieces = []; let ax = 0, ay = 0, row = 0; const AW = Math.max(mw, 900);
  for (const id in box) { const b = box[id], w = b[2] - b[0] + 7, h = b[3] - b[1] + 7; if (ax + w > AW) { ax = 0; ay += row; row = 0 } pieces.push({ l: +id, x0: b[0] - 3, y0: b[1] - 3, mw: w, mh: h, ax, ay }); ax += w; row = Math.max(row, h) }
  const AH = ay + row, paint = async (w, h, fill, photo) => { // the photo, only where fill says so, one soft pixel wider so no seams show
    const m = sheet(w, h), t = m.getContext('2d'), d = new ImageData(w, h); fill(new Uint32Array(d.data.buffer)); t.putImageData(d, 0, 0); await rest();
    const o = sheet(Math.ceil(w * q), Math.ceil(h * q)), s = o.getContext('2d'); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) s.drawImage(m, a * q, b * q, w * q, h * q);
    const f = sheet(o.width, o.height), g = f.getContext('2d'); photo(g); g.globalCompositeOperation = 'destination-in'; g.drawImage(o, 0, 0); await rest(); return f };
  const ground = await paint(mw, mh, (o) => { for (let i = 0; i < o.length; i++) if (!px[i * 4]) o[i] = 0xff000000 }, (g) => g.drawImage(bmp, 0, 0, W, H)), bed = sheet(48, 48), done = sheet(W, H), dc = done.getContext('2d'), work = sheet(W, H), wc = work.getContext('2d');
  const all = await paint(AW, AH, (o) => { for (const p of pieces) for (let y = 0; y < p.mh; y++) { const Y = y + p.y0; if (Y >= 0 && Y < mh) for (let x = 0; x < p.mw; x++) { const X = x + p.x0; if (X >= 0 && X < mw && px[(Y * mw + X) * 4] === p.l) o[(p.ay + y) * AW + p.ax + x] = 0xff000000 } } },
    (g) => { for (const p of pieces) { g.save(); g.beginPath(); g.rect(p.ax * q, p.ay * q, p.mw * q, p.mh * q); g.clip(); g.drawImage(bmp, (p.ax - p.x0) * q, (p.ay - p.y0) * q, W, H); g.restore() } });
  // where a tree or the water will come, the ground is first a soft dark bed in the colours of that spot
  { const s = bed.getContext('2d'); s.filter = 'blur(1px)'; s.drawImage(bmp, 0, 0, 48, 48); s.filter = 'none'; s.fillStyle = 'rgba(20,24,12,.52)'; s.fillRect(0, 0, 48, 48); const t = ground.getContext('2d'); t.globalCompositeOperation = 'destination-over'; t.imageSmoothingQuality = 'high'; t.drawImage(bed, 0, 0, W, H) }
  const G0 = 1.5, G1 = 4.3, wave = (d) => G0 + (G1 - G0) * Math.pow(d / far, 0.8);
  for (const p of pieces) { p.w = p.mw * q; p.h = p.mh * q; p.sx = p.ax * q; p.sy = p.ay * q; p.x = p.x0 * q + p.w / 2; p.y = p.y0 * q + p.h / 2; const l = p.l, d = Math.hypot(p.x / k - sx, p.y / k - sy), r = ((l * 7919) % 97) / 97;
    p.kind = l < 90 ? 'stone' : l < 251 ? 'tree' : 'water'; p.turn = (r - 0.5) * 0.7; p.t = p.kind === 'stone' ? 0.75 + (l / 89) * 1.35 : wave(d) + (p.kind === 'tree' ? 0.05 + r * 0.35 : 0.15); p.len = p.kind === 'stone' ? 0.5 : p.kind === 'tree' ? 1.2 : 1.7 }
  pieces.sort((a, b) => a.t - b.t);
  const end = Math.max(...pieces.map((p) => p.t + p.len)), out = gsap.parseEase('expo.out'), grow = gsap.parseEase('back.out(1.25)'), soft = gsap.parseEase('sine.inOut'); let live = pieces.slice(), whole = false;
  const put = (t, p, u) => { let s = 1, a = 1, turn = 0; const { w, h } = p, piece = (z, x, y) => z.drawImage(all, p.sx, p.sy, w, h, x, y, w, h);
    if (p.kind === 'stone') { const e = out(u); s = 1.9 - 0.9 * e; a = cl(u * 4) } else if (p.kind === 'tree') { s = 0.14 + 0.86 * grow(u); a = cl(u * 5); turn = p.turn * (1 - out(u)) }
    t.save(); t.globalAlpha = a; t.translate(p.x, p.y);
    if (p.kind === 'water' && u < 1) { // the pool fills from one end to the other
      const o = (p.o ??= sheet(w, h)), s2 = o.getContext('2d'), e = soft(u) * 1.6, f = w > h ? s2.createLinearGradient(0, 0, w, h * 0.3) : s2.createLinearGradient(0, 0, w * 0.3, h); f.addColorStop(cl(e - 0.6), '#000'); f.addColorStop(cl(e), 'transparent');
      s2.globalCompositeOperation = 'copy'; piece(s2, 0, 0); s2.globalCompositeOperation = 'destination-in'; s2.fillStyle = f; s2.fillRect(0, 0, w, h); t.drawImage(o, -w / 2, -h / 2); t.restore(); return }
    if (p.kind !== 'water') { t.rotate(turn); t.scale(s, s) }
    if (u < 1 && p.kind === 'stone') { t.shadowColor = 'rgba(0,0,0,.5)'; t.shadowBlur = 10 * k; t.shadowOffsetY = 60 * k * (1 - out(u)) }
    piece(t, -w / 2, -h / 2); t.restore() };
  const st = { t: 0 }, draw = () => {
    c.clearRect(0, 0, W, H); const u = cl((st.t - G0) / (G1 - G0));
    if (whole) c.drawImage(ground, 0, 0); else { const r = far * k * Math.pow(u, 1.25) * 1.2 + 1; wc.globalCompositeOperation = 'copy'; wc.drawImage(ground, 0, 0); wc.globalCompositeOperation = 'destination-in'; const f = wc.createRadialGradient(sx * k, sy * k, Math.max(0, r * 0.74 - 40 * k), sx * k, sy * k, r); f.addColorStop(0, '#000'); f.addColorStop(1, 'transparent'); wc.fillStyle = f; wc.fillRect(0, 0, W, H); c.drawImage(work, 0, 0); if (u >= 1) whole = true }
    live = live.filter((p) => { if (st.t < p.t + p.len) return true; put(dc, p, 1); return false }); c.drawImage(done, 0, 0);
    for (const p of live) if (st.t > p.t) put(c, p, (st.t - p.t) / p.len) };
  for (const p of pieces) if (p.kind === 'water') put(c, p, 0); // every effect is used once, unseen, so none of them makes the first real frame late
  const finish = () => { whole = true; ht.classList.add('grown'); setTimeout(() => { cv.width = 1; cv.remove(); svg.remove() }, 900) };
  // how far the garden has come, 0 to 1. What is planted stays planted, also when the page is scrolled back
  return (f) => { const t = 0.7 + (end - 0.7) * f; if (st.t >= end || t <= st.t) return; st.t = t; draw(); if (t >= end) finish() };
}
