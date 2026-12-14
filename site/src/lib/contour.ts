// Survey-map contour lines. Shared by the static section line art (Contour.astro, build time)
// and the Sculpt-your-plot game (in the browser).

/** Marching squares over a height grid (row-major, cols × rows, cell size cs) at one level.
 *  Returns a flat list of segments: x1, y1, x2, y2, x1, y1, ... */
export function marchingSquares(H: ArrayLike<number>, cols: number, rows: number, cs: number, level: number): number[] {
  const out: number[] = [];
  const t = (p: number, q: number) => (level - p) / (q - p);
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const a = H[j * cols + i], b = H[j * cols + i + 1], c = H[(j + 1) * cols + i + 1], d = H[(j + 1) * cols + i];
      const k = (+(a > level)) | (+(b > level) << 1) | (+(c > level) << 2) | (+(d > level) << 3);
      if (k === 0 || k === 15) continue;
      const x = i * cs, y = j * cs;
      const T = () => [x + cs * t(a, b), y], R = () => [x + cs, y + cs * t(b, c)];
      const B = () => [x + cs * t(d, c), y + cs], L = () => [x, y + cs * t(a, d)];
      const seg = (p: number[], q: number[]) => out.push(p[0], p[1], q[0], q[1]);
      switch (k) {
        case 1: case 14: seg(L(), T()); break;
        case 2: case 13: seg(T(), R()); break;
        case 3: case 12: seg(L(), R()); break;
        case 4: case 11: seg(R(), B()); break;
        case 6: case 9: seg(T(), B()); break;
        case 7: case 8: seg(L(), B()); break;
        case 5: seg(L(), T()); seg(R(), B()); break;
        case 10: seg(T(), R()); seg(L(), B()); break;
      }
    }
  }
  return out;
}

/** Small deterministic PRNG so the same seed always draws the same map. */
function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Chains loose segments into polylines (endpoints matched after rounding). */
function chain(segs: number[]): number[][] {
  const key = (x: number, y: number) => `${Math.round(x * 10)},${Math.round(y * 10)}`;
  const n = segs.length / 4;
  const used = new Uint8Array(n);
  const ends = new Map<string, number[]>();
  for (let s = 0; s < n; s++) {
    for (const e of [0, 2]) {
      const k = key(segs[s * 4 + e], segs[s * 4 + e + 1]);
      (ends.get(k) ?? ends.set(k, []).get(k)!).push(s);
    }
  }
  const lines: number[][] = [];
  for (let s = 0; s < n; s++) {
    if (used[s]) continue;
    used[s] = 1;
    const line = [segs[s * 4], segs[s * 4 + 1], segs[s * 4 + 2], segs[s * 4 + 3]];
    // grow forward from the tail, then backward from the head
    for (const forward of [true, false]) {
      for (;;) {
        const px = forward ? line[line.length - 2] : line[0], py = forward ? line[line.length - 1] : line[1];
        const next = (ends.get(key(px, py)) ?? []).find((c) => !used[c]);
        if (next === undefined) break;
        used[next] = 1;
        const [x1, y1, x2, y2] = segs.slice(next * 4, next * 4 + 4);
        const startsHere = key(x1, y1) === key(px, py);
        const [ox, oy] = startsHere ? [x2, y2] : [x1, y1];
        if (forward) line.push(ox, oy); else line.unshift(ox, oy);
      }
    }
    lines.push(line);
  }
  return lines;
}

export type ContourPath = { d: string; major: boolean };

/** A seeded rolling landscape over a w × h area: a few soft hills and hollows on a long swell.
 *  Returns height at (x, y); t shifts the swell slowly for a living map. */
export function terrain(w: number, h: number, seed: number) {
  const rnd = mulberry32(seed);
  const hills = Array.from({ length: 5 }, () => ({
    x: rnd() * w, y: rnd() * h, r: (0.18 + rnd() * 0.3) * Math.max(w, h), a: (rnd() - 0.35) * 2,
  }));
  const fx = 2 + rnd() * 3, fy = 2 + rnd() * 3, ph = rnd() * 6.28;
  return (x: number, y: number, t = 0) => {
    let v = Math.sin((x / w) * fx + ph + t) * 0.35 + Math.cos((y / h) * fy - ph - t * 0.8) * 0.3;
    for (const k of hills) v += k.a * Math.exp(-((x - k.x) ** 2 + (y - k.y) ** 2) / (k.r * k.r));
    return v;
  };
}

/** A seeded rolling landscape (a few soft hills and hollows) traced into SVG path data. */
export function contourPaths(opts: { w: number; h: number; seed: number; levels: number; step?: number }): ContourPath[] {
  const { w, h, seed, levels, step = 16 } = opts;
  const field = terrain(w, h, seed);
  const cols = Math.ceil(w / step) + 2, rows = Math.ceil(h / step) + 2;
  const H = new Float32Array(cols * rows);
  let lo = Infinity, hi = -Infinity;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const v = field(i * step, j * step);
      H[j * cols + i] = v;
      lo = Math.min(lo, v); hi = Math.max(hi, v);
    }
  }
  const out: ContourPath[] = [];
  const r1 = (n: number) => Math.round(n * 10) / 10;
  for (let li = 1; li <= levels; li++) {
    const level = lo + ((hi - lo) * li) / (levels + 1);
    for (const line of chain(marchingSquares(H, cols, rows, step, level))) {
      if (line.length < 8) continue; // drop specks
      let d = `M${r1(line[0])} ${r1(line[1])}`;
      for (let k = 2; k < line.length; k += 2) d += ` L${r1(line[k])} ${r1(line[k + 1])}`;
      out.push({ d, major: li % 5 === 0 });
    }
  }
  return out;
}
