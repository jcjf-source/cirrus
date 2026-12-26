import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import shelf from '../js/mesh/props_shelf.js';
import orchards from '../js/mesh/props_orchards.js';
import { BITE } from '../js/orchard.js';
import { tableWidth } from '../js/arena_plans.js';

// The two packs share a name lookup and are loaded in either order.
test('the two scenery packs keep distinct names and all moving pieces', () => {
  for (const name of Object.keys(shelf)) assert.ok(!Object.hasOwn(orchards, name), name);
  for (const name of ['gate', 'landing', 'railBay', 'railPier', 'railFinial', 'blueUrn', 'screen',
    'perch', 'orrery', 'mirrorPool', 'fountain', 'basin', 'masonPanel', 'standard', 'brazier']) assert.ok(shelf[name]?.main, name);
  for (const name of ['tree', 'trellis', 'altar', 'table', 'boughFoot', 'hedge', 'stake',
    'pearGold', 'pearFrost', 'pearThorn', 'offering', 'cloche', 'biteRow', 'biteFloor', 'biteTeeth', 'bitePetals', 'seedPod', 'antlers']) assert.ok(orchards[name]?.main, name);
  assert.ok(shelf.perch.pennant.s && shelf.perch.cage);
  assert.ok(shelf.standard.cloth.s && shelf.standard.main.s && orchards.seedPod.main.s);
  assert.ok(shelf.brazier.coals.hi[1] < 1.98 && shelf.brazier.coals.hi[1] > 1.8);
  assert.ok(orchards.antlers.main.hi[0] <= 3.85 && orchards.antlers.main.lo[0] >= -3.85);
  for (const part of ['hoop1', 'hoop2', 'hoop3']) assert.deepEqual(shelf.orrery[part].at, shelf.orrery.hoop1.at);
  assert.ok(shelf.orrery.hoop1.at[1] > 0);
  assert.ok(shelf.mirrorPool.water.hi[1] < 0.5 && shelf.fountain.water.lo[1] > 0.5);
});

test('the wall and circular bite match their warnings and the basin has a separate spill', () => {
  const wall = shelf.masonPanel.main;
  assert.equal(wall.hi[0] - wall.lo[0], 3);
  assert.ok(shelf.basin.quicksilver.lo[1] < 0.93 && shelf.basin.quicksilver.hi[1] > 1.1);
  for (const axis of [0, 2]) {
    const floor = orchards.biteFloor.main;
    assert.equal(floor.hi[axis], BITE);
    assert.equal(floor.lo[axis], -BITE);
    for (const [mesh, scale] of [[orchards.biteTeeth.main, 1], [orchards.bitePetals.main, 1.35]]) {
      assert.ok(Math.max(-mesh.lo[axis], mesh.hi[axis]) * scale <= BITE);
    }
  }
});

test('a banquet tile fits the damage strip and can turn end for end without a gap', () => {
  const { lo, hi } = orchards.biteRow.main;
  assert.equal(lo[2], 0);
  assert.equal(hi[2], 1);
  assert.ok(Math.abs(lo[0] + tableWidth / 2) < 0.01);
  assert.ok(Math.abs(hi[0] - tableWidth / 2) < 0.01);
});

for (const [realm, models] of Object.entries({ shelf, orchards })) {
  test(realm + ' has a full painting and matching vertex and index buffers', () => {
    const sheet = readFileSync(new URL('../art/prop/' + realm + '.webp', import.meta.url));
    assert.equal(sheet.toString('ascii', 8, 12), 'WEBP');
    assert.equal(sheet.readUInt32LE(4) + 8, sheet.length);
    for (const [name, parts] of Object.entries(models)) for (const [part, mesh] of Object.entries(parts)) {
      const key = name + '.' + part;
      const n = Buffer.from(mesh.p, 'base64').length / 6;
      assert.ok(Number.isInteger(n) && n > 0, key);
      for (const [field, stride] of [['n', 3], ['t', 4], ['c', 3], ['s', 1]]) {
        if (field === 's' && !mesh.s) continue;
        assert.equal(Buffer.from(mesh[field], 'base64').length, n * stride, key + '.' + field);
      }
      const indices = Buffer.from(mesh.i, 'base64');
      assert.ok(indices.length && indices.length % 6 === 0, key);
      for (let i = 0; i < indices.length; i += 2) assert.ok(indices.readUInt16LE(i) < n, key);
    }
  });
}
