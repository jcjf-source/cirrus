import test from 'node:test';
import assert from 'node:assert/strict';
import { NODES } from '../js/atlas.js';
import { venue, courtLayout, trellisHalf, seedRadius, windfallRadius } from '../js/arena_plans.js';
import { COURTS } from '../js/roster.js';

test('each early boss has a distinct layout even on a direct rematch', () => {
  const ids = [...COURTS.shelf, ...COURTS.orchards];
  const plans = ids.map(boss => {
    const node = Object.values(NODES).find(n => n.boss === boss);
    assert.equal(venue(node), boss);
    return courtLayout(boss, 16.5, [[0, 1]]);
  });
  assert.equal(new Set(plans.map(plan => JSON.stringify(plan.anchors))).size, 10);
  assert.equal(venue({ first: true }), 'aurelienne');
  assert.equal(venue(NODES['orchards.clue']), 'orchards');
  assert.equal(venue(NODES['shelf.east']), 'shelf');
  assert.equal(venue(NODES['sea.ruler']), null);
});

test('the bridge, ring, and ship stay clear at every approach angle', () => {
  const r = 16.5;
  for (const id of ['shelf', 'orchards', ...COURTS.shelf, ...COURTS.orchards]) {
    for (let i = 0; i < 72; i++) {
      const dx = Math.sin(i * Math.PI / 36), dz = Math.cos(i * Math.PI / 36);
      const { anchors } = courtLayout(id, r, [[dx, dz]]);
      assert.ok(anchors.length > 0, id);
      for (const { x, z, scale, yaw } of anchors) {
        assert.ok(Math.hypot(x, z) >= r && Number.isFinite(scale + yaw));
        assert.ok(x < 0 || Math.abs(z - 1.1) >= 4.8);
        assert.ok(dx * x + dz * z <= 0 || Math.abs(dx * z - dz * x) >= 4.5);
      }
    }
  }
  for (const n of [trellisHalf, seedRadius, windfallRadius]) assert.ok(n(r) < r - 5);
});
