import test from 'node:test';
import assert from 'node:assert/strict';
import { ORCHARD_FOES, ORCHARD_DRILLS, orchardApproach, hedgePlan, segmentGap, meal, graftHit, HOOK, REACH } from '../js/orchard.js';
import { PACKS, practiceCrew, packName } from '../js/practice.js';
import { NODES } from '../js/atlas.js';

test('each Orchard pack has a local drill and appears on a campaign route', () => {
  const terrain = Object.values(NODES).filter(n => n.realm === 'orchards');
  assert.equal(terrain.length, 12);
  for (const id of Object.keys(ORCHARD_DRILLS)) {
    const { drill, preview, account } = practiceCrew(id);
    assert.equal(drill, id);
    assert.equal(preview.id, 'orchards.arrival');
    assert.equal(account.heroes[0].length, 0);
    assert.ok(!('drill' in account.heroes[0]));
    assert.ok(PACKS[id]);
  }
  for (const [id, data] of Object.entries(ORCHARD_FOES)) {
    assert.equal(packName(id), data.name);
    assert.ok(terrain.some(n => orchardApproach(n)?.[id] > 0));
  }
  assert.equal(practiceCrew('constructor').drill, null);
});

const origin = { x: 0, z: 0 };
test('stakes stay on one terrace and the thorn lane has two real ends', () => {
  const e = { x: 0, z: -7 }, B = { ...origin, r: 10 };
  const h = hedgePlan(e, origin, B, []);
  assert.ok(h.ends.every(p => Math.hypot(p.x, p.z) + p.r < B.r));
  assert.ok(segmentGap(h.lane, h) < 0.01);
  assert.ok(segmentGap(h.lane, origin) > h.lane.w / 2);
  assert.ok(segmentGap(h.lane, { x: 7, z: h.z }) > 2);
  assert.equal(hedgePlan(e, origin, B, [{ ...origin, r: 3 }]), undefined);
  assert.equal(hedgePlan(e, origin, null, []), undefined);
});

test('a Maw takes one meal, favouring pears over foes, sparing elites and objectives', () => {
  const maw = { ...origin, kind: 'maw' }, pear = { x: 2, z: 0 }, e = { ...origin, kind: 'gardener' };
  const others = [{ elite: true }, { kind: 'boss' }, { pack: 'parade' }, { dead: true }, { born: 1 }, { horde: true }, maw].map(x => ({ ...origin, ...x }));
  assert.equal(meal(maw, origin, [pear], [e]), pear);
  assert.equal(meal(maw, origin, [{ ...pear, gone: true }], [...others, e]), e);
  assert.equal(meal(maw, origin, [{ x: 4, z: 0 }], others), null);
});

test('the graft has a safe pocket and an exact outer edge', () => {
  assert.equal(graftHit(HOOK - 0.01), false);
  assert.equal(graftHit(HOOK), true);
  assert.equal(graftHit(REACH), true);
  assert.equal(graftHit(REACH + 0.01), false);
});
