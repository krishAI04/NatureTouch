// Packs the homepage film for the web. Run from site/:  node ../tools/make_film_packs.mjs "<folder with d/ m/ w/ webp frames>"
// The arrival (frames 0-131) keeps every frame; the building part keeps every second one, and the player blends between them.
// Writes public/home/film/<set>-<n>.bin (AVIF frames back to back) and src/lib/film-packs.json (their byte lengths).
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
const sharp = createRequire(resolve('package.json'))('sharp');
const src = process.argv[2], out = 'public/home/film', PER = 30;
mkdirSync(out, { recursive: true });
const keep = [...Array(408).keys()].filter((i) => i < 132 || (i - 132) % 2 === 0 || i === 407);
// a phone shows only the middle, where nobody has arrived before frame 42, so those frames are left out
// 36 washed out soil, leaves and cloth; from about 55 it looks the same as the source frames
const sets = { d: { quality: 56, from: 0 }, m: { quality: 54, from: 42 }, w: { quality: 62, from: 0 } };
const index = {};
for (const [set, opt] of Object.entries(sets)) {
  const all = readdirSync(join(src, set)).filter((f) => f.endsWith('.webp')).sort((a, b) => (b[0] === 'e') - (a[0] === 'e') || a.localeCompare(b)); // the arrival (e000…) comes first
  const files = set === 'w' ? all : keep.filter((i) => i >= opt.from).map((i) => all[i]);
  const frames = new Array(files.length); let next = 0;
  await Promise.all([...Array(4)].map(async () => { while (next < files.length) { const n = next++; frames[n] = await sharp(join(src, set, files[n])).avif({ effort: 5, quality: opt.quality }).toBuffer(); } }));
  index[set] = { from: opt.from, packs: [] };
  for (let i = 0; i < frames.length; i += PER) { const p = frames.slice(i, i + PER); index[set].packs.push(p.map((b) => b.length)); writeFileSync(join(out, `${set}-${i / PER}.bin`), Buffer.concat(p)); }
  console.log(set, frames.length, 'frames', (frames.reduce((n, b) => n + b.length, 0) / 1e6).toFixed(2), 'MB');
}
writeFileSync('src/lib/film-packs.json', JSON.stringify(index));
