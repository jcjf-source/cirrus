import test from 'node:test';
import assert from 'node:assert/strict';
import { hitsKnot, seedRoute } from '../js/court_rules.js';

test('a trellis knot responds to a blade in reach or a radial impact', () => {
  const k = { x: 8, z: -10, r: 1 };
  assert.equal(hitsKnot(k, 8, -6, 3, Math.PI), true);
  assert.equal(hitsKnot(k, 8, -6, 3, 0), false);
  assert.equal(hitsKnot(k, 8, -5.99, 3, Math.PI), false);
  assert.equal(hitsKnot(k, 8, -6, 3), true);
  assert.equal(hitsKnot(k, 8, -5.99, 3), false);
});

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const ring = (B, d, a) => ({ x: B.x + Math.sin(a) * d, z: B.z + Math.cos(a) * d });

test('the first clear landing follows the player and alternate routes mirror one another', () => {
  const B = { x: -31, z: 18, r: 17 }, target = ring(B, 13, Math.PI / 2);
  const right = seedRoute(B, B, target, false, 1), left = seedRoute(B, B, target, false, -1);
  assert.deepEqual(right[0], left[0]);
  assert.equal(right[0].x, B.x + 7.3);
  assert.equal(right[0].z, B.z);
  assert.ok(right[1].z < B.z && left[1].z > B.z);
});

test('every seed mark stays in the court and away from the husk, with equal strides', () => {
  for (const r of [13, 16, 21]) {
    const B = { x: -51, z: 24, r };
    for (const two of [false, true]) for (const side of [-1, 1]) {
      for (let i = 0; i < 48; i++) for (const distanceOut of [0, 3, r * 0.45, 8, r - 1.72]) {
        const husk = ring(B, distanceOut, -0.745);
        const path = seedRoute(B, husk, ring(B, 8, i * Math.PI / 24), two, side);
        assert.equal(path.length, two ? 4 : 3);
        const stride = distance(path[0], path[1]);
        assert.ok(stride > 4);
        path.forEach((p, j) => {
          assert.ok(distance(p, B) + 2 < r);
          assert.ok(distance(p, husk) >= 3.65);
          if (j) assert.ok(Math.abs(distance(p, path[j - 1]) - stride) < 1e-6);
        });
      }
    }
  }
});
