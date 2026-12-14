import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPlot, brush, resizeGrid, tally, isFinished, nextKind, act, contactHref, plotNote, quests, nextTool } from './sculpt.ts';

const at = (p: ReturnType<typeof createPlot>, x: number, y: number) => p.H[Math.round(y / p.cs) * p.cols + Math.round(x / p.cs)];

test('brush raises the centre and leaves far cells alone', () => {
  const p = createPlot(400, 300);
  const before = at(p, 200, 150), far = at(p, 10, 10);
  brush(p, 200, 150, 0.5);
  assert.ok(at(p, 200, 150) > before + 0.4);
  assert.equal(at(p, 10, 10), far);
});

test('heights clamp at 2.2 and -1.4', () => {
  const p = createPlot(400, 300);
  for (let k = 0; k < 100; k++) brush(p, 200, 150, 0.5);
  assert.ok(Math.abs(at(p, 200, 150) - 2.2) < 1e-6);
  for (let k = 0; k < 200; k++) brush(p, 200, 150, -0.5);
  assert.ok(Math.abs(at(p, 200, 150) + 1.4) < 1e-6);
});

test('tally uses singular and plural', () => {
  const p = createPlot(400, 300);
  assert.equal(tally(p), '0 mounds · 0 ponds · 0 trees');
  act(p, 'raise', 100, 100);
  act(p, 'plant', 50, 50);
  assert.equal(tally(p), '1 mound · 0 ponds · 1 tree');
});

test('isFinished needs earthwork plus three trees', () => {
  const p = createPlot(400, 300);
  act(p, 'raise', 100, 100); act(p, 'plant', 10, 10); act(p, 'plant', 20, 20);
  assert.equal(isFinished(p), false);
  const q = createPlot(400, 300);
  act(q, 'dig', 100, 100); act(q, 'plant', 10, 10); act(q, 'plant', 20, 20); act(q, 'plant', 30, 30);
  assert.equal(isFinished(q), true);
  const r = createPlot(400, 300);
  for (let k = 0; k < 5; k++) act(r, 'plant', k * 10, 10);
  assert.equal(isFinished(r), false);
});

test('resizeGrid keeps heights', () => {
  const p = createPlot(400, 300);
  brush(p, 100, 100, 1);
  const h = at(p, 100, 100);
  act(p, 'plant', 120, 90);
  const q = resizeGrid(p, 600, 500);
  assert.equal(at(q, 100, 100), h);
  assert.equal(q.trees.length, 1);
  assert.ok(q.cols > p.cols && q.rows > p.rows);
});

test('keyboard action counts', () => {
  const p = createPlot(400, 300);
  act(p, 'raise', 200, 150);
  act(p, 'dig', 80, 80);
  act(p, 'plant', 300, 200);
  assert.equal(p.mounds, 1);
  assert.equal(p.ponds, 1);
  assert.equal(p.trees.length, 1);
  assert.ok(at(p, 200, 150) > 0.3, 'a click-raise leaves a visible mound');
  assert.ok(at(p, 80, 80) < -0.35, 'a click-dig leaves standing water');
});

test('nextKind cycles through the sprite set', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(nextKind), ['canopy', 'canopy', 'palm', 'flower', 'shrub', 'canopy', 'palm', 'canopy']);
});

test('contactHref carries the plot into the contact form', () => {
  const p = createPlot(400, 300);
  act(p, 'dig', 100, 100); act(p, 'plant', 10, 10);
  const href = contactHref(p);
  assert.equal(href, '/contact/?plot=0+mounds+%C2%B7+1+pond+%C2%B7+1+tree');
  assert.equal(plotNote(new URLSearchParams(href.split('?')[1]).get('plot')), 'I sketched my plot on your site: 0 mounds · 1 pond · 1 tree.');
  assert.equal(plotNote(null), '');
  assert.equal(plotNote('x'.repeat(200)), '', 'ignores anything that is not a tally');
});

test('quests tick off in order and point at the next tool', () => {
  const p = createPlot(400, 300);
  assert.deepEqual(quests(p).map((q) => q.done), [false, false, false]);
  assert.equal(nextTool(p), 'raise');
  act(p, 'raise', 100, 100);
  assert.deepEqual(quests(p).map((q) => q.done), [true, false, false]);
  assert.equal(nextTool(p), 'dig');
  act(p, 'dig', 300, 200); act(p, 'plant', 10, 10); act(p, 'plant', 20, 20);
  assert.equal(quests(p)[2].label, 'Plant 3 trees · 2/3');
  assert.equal(nextTool(p), 'plant');
  act(p, 'plant', 30, 30);
  assert.deepEqual(quests(p).map((q) => q.done), [true, true, true]);
  assert.equal(nextTool(p), null);
});

test('resizeGrid keeps trees that fall outside a smaller plot, moved inside it', () => {
  const p = createPlot(600, 500);
  act(p, 'raise', 100, 100);
  act(p, 'plant', 550, 450); act(p, 'plant', 20, 20); act(p, 'plant', 590, 30);
  const q = resizeGrid(p, 300, 200);
  assert.equal(q.trees.length, 3);
  for (const t of q.trees) { assert.ok(t.x <= 300 && t.y <= 200, `tree at ${t.x},${t.y} is on the board`); }
  assert.equal(isFinished(q), true);
});
