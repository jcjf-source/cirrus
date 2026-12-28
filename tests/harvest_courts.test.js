import test from 'node:test';
import assert from 'node:assert/strict';
import { bossArt } from '../js/icons.js';
import { windfalls, servingRow, swallowed } from '../js/harvest_rules.js';

const B = { x: -13, z: 22, r: 17 };
const gap = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
const onRing = (yaw, radius) => ({ x: B.x + Math.sin(yaw) * radius, z: B.z + Math.cos(yaw) * radius });

test('the hunt has distinct fruit, reachable and clear of the Gleaner', () => {
  for (let n = 0; n < 32; n++) for (const phase of [1, 2]) {
    const start = onRing(n, [0, 7, 15][n % 3]);
    const route = windfalls(B, start, onRing(1.65, 12), phase, n);
    assert.equal(route.length, phase + 1);
    assert.equal(new Set(route.map(f => f.skin)).size, route.length);
    for (const f of route) {
      assert.ok(gap(f, B) < B.r - 2);
      assert.ok(gap(f, start) >= 5);
    }
  }
});

test('every swallowed position is marked, including at the edge and after a lid breaks', () => {
  for (const vertical of [true, false]) for (let i = 0; i < 18; i++) {
    const target = onRing(i, i % 2 ? 16.8 : 8);
    const row = servingRow(B, target, vertical);
    assert.ok(swallowed(row, target.x, target.z));
    assert.ok(gap(B, row.bell) <= B.r - 1.59);
    assert.ok(row.parts.every(p => p.len > 0));
    for (const open of [false, true]) {
      row.open = open;
      assert.equal(swallowed(row, row.bell.x, row.bell.z), !open);
      for (let d = 0; d < B.r; d += 0.41) for (let a = 0; a < 6.28; a += 0.14) {
        const p = onRing(a, d);
        const marked = row.parts.some((s, j) => !(j === 1 && open) && Math.abs((vertical ? p.x - s.x : p.z - s.z)) <= s.w / 2 &&
          (vertical ? p.z : p.x) >= (vertical ? s.z : s.x) && (vertical ? p.z - s.z : p.x - s.x) <= s.len);
        assert.equal(swallowed(row, p.x, p.z), marked);
      }
    }
  }
});

test('even a broken lid requires moving, and its centre stays within a short run', () => {
  for (const vertical of [true, false]) for (let d = 0; d < B.r; d += 0.2) for (let i = 0; i < 90; i++) {
    const p = onRing(i * Math.PI / 45, d);
    const row = servingRow(B, p, vertical);
    assert.ok(swallowed(row, p.x, p.z, true));
    assert.ok(!swallowed(row, row.bell.x, row.bell.z, true));
    assert.ok(gap(p, row.bell) < 4.5);
    assert.ok(gap(B, row.bell) <= B.r - 1.59);
  }
});

test('both delivered portraits show only after the boss has been met', () => {
  assert.match(bossArt('gleaner'), /boss-gleaner.webp/);
  assert.match(bossArt('banquet'), /boss-(table|banquet).webp/);
  assert.match(bossArt('banquet', false), /boss-other.webp/);
});
