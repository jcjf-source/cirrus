import test from 'node:test';
import assert from 'node:assert/strict';
import { NODES, REGIONS, OBJECTIVES, objectiveText } from '../js/atlas.js';
import { practiceCrew } from '../js/practice.js';
import { FOES } from '../js/data.js';
import { siteObjective, freeSpace, secretHint, localWaves, champions, procession, sentries, tideGuards } from '../js/sites.js';

const local = ['shelf', 'orchards', 'lamps', 'stair'];
test('28 local missions keep their IDs and use direct practice without changing the crew', () => {
  const sites = local.flatMap(id => REGIONS[id]).filter(n => !n.boss);
  assert.equal(sites.length, 28);
  assert.equal(new Set(sites.map(objectiveText)).size, 28);
  assert.equal(new Set(sites.map(n => n.name)).size, 28);
  for (const n of sites) {
    assert.ok(siteObjective(n));
    assert.notEqual(objectiveText(n), OBJECTIVES[n.key]);
    const { preview, account, drill } = practiceCrew(n.id);
    assert.equal(preview, n);
    assert.equal(drill, null);
    assert.equal(account.heroes[0].length, 0);
    assert.equal(account.heroes[0].node, n.id);
  }
  assert.equal(objectiveText(NODES['sea.clue']), OBJECTIVES.clue);
  assert.equal(new Set(local.map(secretHint)).size, 4);
  assert.equal(secretHint('sea'), 'Seek the three signs.');
});

test('local landing parties, champions and escorts all use existing combat types', () => {
  for (const realm of local) {
    for (const k of [...champions[realm], ...procession(realm + '.east')]) assert.ok(FOES[k]);
    for (const k of tideGuards[realm + '.tide'] ?? []) assert.ok(FOES[k]);
    for (let i = 0; i < 9; i++) {
      const { how, swarm, ...pack } = sentries(realm + '.watch', i);
      assert.ok(how);
      for (const k of Object.keys(pack)) assert.ok(FOES[k], k);
    }
  }
  for (const [id, waves] of Object.entries(localWaves)) {
    assert.ok(NODES[id]);
    assert.equal(waves.length, NODES[id].key === 'west' ? 2 : 1);
    for (const group of waves) for (const k of Object.keys(group)) assert.ok(FOES[k], k);
  }
});

test('breakable props avoid solids, other props and platform edges', () => {
  const B = { x: 6, z: -70, r: 12 };
  const solids = [{ x: 6, z: -62, r: 2 }];
  const reserved = [];
  for (let i = 0; i < 3; i++) {
    const q = freeSpace(B, 6, -59, solids, reserved);
    assert.ok(Math.hypot(q.x - B.x, q.z - B.z) < B.r - q.r);
    assert.ok([...solids, ...reserved].every(p => Math.hypot(q.x - p.x, q.z - p.z) > p.r + q.r));
    reserved.push(q);
  }
  assert.equal(freeSpace(B, 6, -62, [B]), undefined);
});
