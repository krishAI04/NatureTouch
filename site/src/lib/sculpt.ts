// Sculpt your plot: the pure model behind the homepage game (no DOM, no canvas).
// A height grid the visitor raises and digs, plus the trees they plant.

export type TreeKind = 'canopy' | 'palm' | 'flower' | 'shrub';
export type Tree = { x: number; y: number; kind: TreeKind; s: number; rot: number };
export type Tool = 'raise' | 'dig' | 'plant';
export type Plot = { cols: number; rows: number; cs: number; H: Float32Array; trees: Tree[]; mounds: number; ponds: number };

export const H_MIN = -1.4;
export const H_MAX = 2.2;
export const WATER_BELOW = -0.35; // ground dug below this holds water
export const GRASS_ABOVE = 0.45;  // ground raised above this reads as a planted mound

const slope = (i: number, j: number) => Math.sin(i * 0.05) * 0.12 + Math.cos(j * 0.07) * 0.1;

/** A gently sloping empty plot, w × h pixels, one height per cs pixels. */
export function createPlot(w: number, h: number, cs = 10): Plot {
  const cols = Math.ceil(w / cs) + 2, rows = Math.ceil(h / cs) + 2;
  const H = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) H[j * cols + i] = slope(i, j);
  return { cols, rows, cs, H, trees: [], mounds: 0, ponds: 0 };
}

/** Adds amt × a soft Gaussian of radius R around (x, y); heights stay within [H_MIN, H_MAX]. */
export function brush(p: Plot, x: number, y: number, amt: number, R = 70): void {
  const { cols, rows, cs, H } = p;
  const j0 = Math.max(0, Math.floor((y - R * 2) / cs)), j1 = Math.min(rows, Math.ceil((y + R * 2) / cs));
  const i0 = Math.max(0, Math.floor((x - R * 2) / cs)), i1 = Math.min(cols, Math.ceil((x + R * 2) / cs));
  const k = R * R * 0.35;
  for (let j = j0; j < j1; j++) {
    for (let i = i0; i < i1; i++) {
      const d2 = (i * cs - x) ** 2 + (j * cs - y) ** 2;
      const n = j * cols + i;
      H[n] = Math.max(H_MIN, Math.min(H_MAX, H[n] + amt * Math.exp(-d2 / k)));
    }
  }
}

/** A new plot of the new size that keeps every height and tree that still fits. */
export function resizeGrid(p: Plot, w: number, h: number): Plot {
  const q = createPlot(w, h, p.cs);
  const cols = Math.min(p.cols, q.cols), rows = Math.min(p.rows, q.rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) q.H[j * q.cols + i] = p.H[j * p.cols + i];
  // a tree that would fall off a smaller board (a phone rotated mid-game) is moved just inside the edge, never lost
  const m = 12;
  q.trees = p.trees.map((t) => ({ ...t, x: Math.min(t.x, Math.max(m, w - m)), y: Math.min(t.y, Math.max(m, h - m)) }));
  q.mounds = p.mounds;
  q.ponds = p.ponds;
  return q;
}

const KINDS: TreeKind[] = ['canopy', 'canopy', 'palm', 'flower', 'shrub', 'canopy', 'palm'];
export const nextKind = (n: number): TreeKind => KINDS[n % KINDS.length];

/** One deliberate action (a tap, a click, Enter on the board): starts a mound, a pond, or plants a tree. */
export function act(p: Plot, tool: Tool, x: number, y: number, R = 70): void {
  if (tool === 'plant') {
    p.trees.push({ x, y, kind: nextKind(p.trees.length), s: 0, rot: ((p.trees.length * 137.5) % 360) * (Math.PI / 180) });
  } else if (tool === 'raise') {
    p.mounds++;
    brush(p, x, y, 0.5, R);
  } else {
    p.ponds++;
    brush(p, x, y, -0.9, R);
  }
}

const n = (k: number, one: string) => `${k} ${one}${k === 1 ? '' : 's'}`;
export const tally = (p: Plot) => `${n(p.mounds, 'mound')} · ${n(p.ponds, 'pond')} · ${n(p.trees.length, 'tree')}`;

/** The moment to offer "Discuss your site": some earthwork and at least three trees. */
export const isFinished = (p: Plot) => p.mounds + p.ponds > 0 && p.trees.length >= 3;

/** The contact link from the game's done bar: carries the visitor's plot so their message can mention it. */
export const contactHref = (p: Plot) => `/contact/?${new URLSearchParams({ plot: tally(p) })}`;

/** The sentence the contact form prefills from ?plot=. Only a real tally passes, so the URL can't inject other text. */
export function plotNote(plot: string | null): string {
  if (!plot || !/^\d{1,3} mounds? · \d{1,3} ponds? · \d{1,4} trees?$/.test(plot)) return '';
  return `I sketched my plot on your site: ${plot}.`;
}

export type Quest = { id: 'mound' | 'pond' | 'trees'; tool: Tool; label: string; done: boolean };

/** The three steps the game asks for, in order: a little brief that guides first-time players. */
export function quests(p: Plot): Quest[] {
  const t = Math.min(3, p.trees.length);
  return [
    { id: 'mound', tool: 'raise', label: 'Raise a mound', done: p.mounds > 0 },
    { id: 'pond', tool: 'dig', label: 'Dig a pond', done: p.ponds > 0 },
    { id: 'trees', tool: 'plant', label: t > 0 && t < 3 ? `Plant 3 trees · ${t}/3` : 'Plant 3 trees', done: t >= 3 },
  ];
}

/** The tool for the first step not yet done, or null when the brief is complete. */
export const nextTool = (p: Plot): Tool | null => quests(p).find((q) => !q.done)?.tool ?? null;
