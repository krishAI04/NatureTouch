import { test } from 'node:test';
import assert from 'node:assert/strict';
import { marchingSquares, contourPaths } from './contour.ts';

test('marchingSquares draws a closed diamond around a single peak', () => {
  // 3×3 grid, peak in the middle
  const H = new Float32Array([0, 0, 0, 0, 1, 0, 0, 0, 0]);
  const segs = marchingSquares(H, 3, 3, 10, 0.5);
  assert.equal(segs.length, 4 * 4); // 4 segments × (x1,y1,x2,y2)
  const pts = new Set<string>();
  for (let k = 0; k < segs.length; k += 2) pts.add(`${segs[k]},${segs[k + 1]}`);
  assert.deepEqual([...pts].sort(), ['10,5', '15,10', '5,10', '10,15'].sort());
});

test('marchingSquares returns nothing for a flat grid', () => {
  assert.equal(marchingSquares(new Float32Array(9).fill(0.2), 3, 3, 10, 0.5).length, 0);
});

test('contourPaths is deterministic per seed and differs between seeds', () => {
  const a = contourPaths({ w: 400, h: 240, seed: 3, levels: 10 });
  const b = contourPaths({ w: 400, h: 240, seed: 3, levels: 10 });
  const c = contourPaths({ w: 400, h: 240, seed: 4, levels: 10 });
  assert.ok(a.length > 0);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  for (const p of a) assert.match(p.d, /^M[\d.]+ [\d.]+( L[\d.]+ [\d.]+)+$/);
});
