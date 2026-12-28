import test from 'node:test';
import assert from 'node:assert/strict';
import { NODES } from '../js/atlas.js';
import { venue, sceneryRealm, courtLayout, trellisHalf, seedRadius, windfallRadius } from '../js/arena_plans.js';
import { COURTS } from '../js/roster.js';

test('painted scenery follows the venue even for prologues and borrowed arenas', () => {
  assert.equal(sceneryRealm(venue({ first: true })), 'shelf');
  for (const n of Object.values(NODES)) {
    const realm = n.key !== 'beyond' && ['shelf', 'orchards', 'lamps', 'stair'].includes(n.realm) ? n.realm : null;
    assert.equal(sceneryRealm(venue(n)), realm, n.id);
  }
  assert.equal(sceneryRealm('unknown'), null);
});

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

test('the raised walk has a distinct skyline for every early fight', () => {
  const plans = [...COURTS.shelf, ...COURTS.orchards].map(id => courtLayout(id, 16.5));
  assert.equal(new Set(plans.map(p => JSON.stringify(p.gallery))).size, plans.length);
  for (const { id, gallery } of plans) {
    assert.equal(gallery.length === 0, id === 'aurelienne');
    for (const { x, z, kind } of gallery) {
      assert.ok(z < -5 && Math.hypot(x, z) > 20 && Math.hypot(x, z) < 23);
      assert.ok(['cherry', 'fire', 'tower', 'arch', 'bower', 'pavilion'].includes(kind));
    }
  }
});

test('Florimond’s antlers stand clear of the central name bar, trees and approach', () => {
  const r = 16.5;
  for (let i = 0; i < 72; i++) {
    const dx = Math.sin(i * Math.PI / 36), dz = Math.cos(i * Math.PI / 36);
    const { anchors } = courtLayout('stag', r, [[dx, dz]]);
    const antlers = anchors.filter(a => a.kind === 'antlers');
    assert.equal(antlers.length, 1);
    const [{ x, z }] = antlers;
    assert.ok(Math.abs(x) > 8 && z < -14 && Math.hypot(x, z) - 1.34 >= r);
    assert.ok(dx * x + dz * z <= 0 || Math.abs(dx * z - dz * x) >= 4.5 + 3.85);
    for (const a of anchors) if (a.kind === 'tree') {
      assert.ok(Math.hypot(a.x - x, a.z - z) > 3.85 + a.scale * 3.18);
    }
  }
});

test('the bridge, ring, and ship stay clear at every approach angle', () => {
  const r = 16.5;
  for (const id of ['shelf', 'orchards', ...COURTS.shelf, ...COURTS.orchards]) {
    for (let i = 0; i < 72; i++) {
      const dx = Math.sin(i * Math.PI / 36), dz = Math.cos(i * Math.PI / 36);
      const { anchors, gallery } = courtLayout(id, r, [[dx, dz]]);
      assert.ok(anchors.length > 0, id);
      for (const { x, z, scale, yaw } of [...anchors, ...gallery]) {
        assert.ok(Math.hypot(x, z) >= r && Number.isFinite(scale + yaw));
        assert.ok(x < 0 || Math.abs(z - 1.1) >= 4.8);
        assert.ok(dx * x + dz * z <= 0 || Math.abs(dx * z - dz * x) >= 4.5);
      }
    }
  }
  for (const n of [trellisHalf, seedRadius, windfallRadius]) assert.ok(n(r) < r - 5);
});
