import test from 'node:test';
import assert from 'node:assert/strict';
import { LAMP_FOES, LAMP_DRILLS, SPILL, SPREAD, lampApproach, spill, wading, along, passing, champion, cracks } from '../js/lamplit.js';
import { STAIR_FOES, STAIR_DRILLS, RING0, RING1, stairApproach, fingers, under, noted, swing, fronted, sheltered } from '../js/stairway.js';
import { PACKS, practiceCrew, packName } from '../js/practice.js';
import { NODES } from '../js/atlas.js';
import { dashHit, dashMark } from '../js/attack_shapes.js';

test('the Page remembers the entire Stall step, including the back edge of its champion', () => {
  for (const r of [1.15, 1.5]) for (const face of [0, 0.42, Math.PI, 5.2]) {
    const e = { x: 2, z: 4, kind: 'stall', face, r, dmg: 30 };
    const lane = e.rushLane = dashMark(e, 2.6, 6.5);
    const copy = noted(e, 'line', lane);
    const at = (along, side) => [2 + Math.sin(face) * along + Math.cos(face) * side,
      4 + Math.cos(face) * along - Math.sin(face) * side];
    assert.ok(under('line', copy.o, ...at(-r - 0.69, 0)));
    assert.ok(under('line', copy.o, ...at(2.6 + r + 0.7, 0)));
    assert.ok(dashHit(e, ...at(0, r + 0.69)));
    [e.x, e.z] = at(1, 0.5);
    assert.ok(!dashHit(e, ...at(1, r + 0.71)));
    assert.ok(!under('line', copy.o, ...at(1, r + 0.71)));
  }
});

test('each pack of the Lamps and the Stair has a drill, a name and a place on the chart', () => {
  for (const [realm, foes, drills, approach] of [['lamps', LAMP_FOES, LAMP_DRILLS, lampApproach], ['stair', STAIR_FOES, STAIR_DRILLS, stairApproach]]) {
    for (const id of Object.keys(drills)) {
      const { drill, preview, account } = practiceCrew(id);
      assert.equal(drill, id);
      assert.equal(preview.id, realm + '.arrival');
      assert.equal(account.heroes[0].length, 0);
      assert.ok(PACKS[id] && packName(id));
    }
    const sites = Object.values(NODES);
    for (const [id, d] of Object.entries(foes)) {
      assert.equal(packName(id), d.name);
      assert.ok(sites.some((n) => approach(n)?.[id] > 0), id);
      assert.ok(sites.every((n) => n.realm === realm || !approach(n)));
    }
  }
  assert.equal(packName('fountain'), 'Fountain Court');
  assert.equal(packName('trellis'), 'The Trellis');
});

test('the wax that is spilled stays within the mark that warned of it, and widens', () => {
  const pools = spill(3, -2, 0.7);
  for (const q of pools) {
    const dx = q.x - 3, dz = q.z + 2;
    assert.ok(Math.hypot(dx, dz) + q.r <= SPILL + 0.1);
    assert.ok(Math.abs(Math.atan2(dx, dz) - 0.7) < SPREAD);
  }
  assert.ok(pools.at(-1).r > pools[0].r);
  assert.ok(wading(pools, pools[1]) && !wading(pools, { x: 3, z: -5 }));
});

test('a wick is run past somebody, and measured from where it began', () => {
  const e = { x: 0, z: 0, ph: 5 }, p = { x: 0, z: 7 }, run = passing(e, p);
  const wick = { x0: 0, z0: 0, x1: Math.sin(run.yaw) * run.len, z1: Math.cos(run.yaw) * run.len }, a = along(wick, p);
  assert.ok(a.d > 1.2 && a.d < 1.7 && a.u < a.l - 3);
  assert.equal(along(wick, { x: 0, z: -4 }).u, 0);
  assert.notEqual(Math.sign(passing({ ...e, ph: 1 }, p).yaw), Math.sign(run.yaw));
});

test('a Thief looks for the strongest champion who is not lit yet', () => {
  const thief = { x: 0, z: 0, pack: 'a', kind: 'lampthief', max: 80 }, at = { x: 2, z: 0, pack: 'a' };
  const knight = { ...at, kind: 'waxknight', max: 158 }, votary = { ...at, kind: 'votary', max: 60 };
  assert.equal(champion(thief, [thief, votary, knight]), knight);
  assert.equal(champion(thief, [votary, { ...knight, emp: 3 }]), votary);
  assert.equal(champion(thief, [thief, { ...knight, x: 40 }, { ...at, kind: 'wisp', max: 900 }, { ...knight, dead: true }]), null);
});

test('only a heavy blow on softened wax breaks the shield', () => {
  assert.equal(cracks(0, 3), false);
  assert.equal(cracks(2, 1), false);
  assert.equal(cracks(2, 1.75), true);
});

test('three fingers go up one after another, well before the choir comes in', () => {
  assert.deepEqual([0, 0.2, 0.3, 0.55, 0.81, 1].map(fingers), [0, 0, 1, 2, 3, 3]);
});

test('a Page copies the shape and place of a mark, and not its own', () => {
  const votary = { kind: 'votary', x: 1, z: 2, dmg: 20, pack: 'a' }, n = noted(votary, 'cone', { r: 3, half: 0.6, yaw: 0, track() {} });
  assert.deepEqual(n.o, { x: 1, z: 2, yaw: 0, r: 3, half: 0.6 });
  assert.ok(under(n.kind, n.o, 1, 4.5) && !under(n.kind, n.o, 1, 0) && !under(n.kind, n.o, 1, 5.5));
  const line = noted(votary, 'line', { len: 6, w: 2, yaw: Math.PI / 2 });
  assert.ok(under('line', line.o, 5, 2.8) && !under('line', line.o, 5, 3.2) && !under('line', line.o, 0, 2));
  assert.equal(noted({ ...votary, kind: 'page' }, 'cone', { r: 3 }), null);
  assert.equal(noted(votary, undefined, undefined), null);
});

test('the bell only ever goes further out', () => {
  assert.equal(swing(0), RING0);
  assert.ok(Math.abs(swing(1) - RING1) < 1e-9);
  for (let i = 1; i <= 20; i++) assert.ok(swing(i / 20) > swing((i - 1) / 20));
});

test('a Stall guards its front, and shelters whoever is behind it', () => {
  const stall = { x: 0, z: 0, face: 0, r: 1.15 }, singer = { x: 0.5, z: -3 };
  assert.ok(fronted(stall, 0, 5) && !fronted(stall, 5, 0) && !fronted(stall, 0, -5));
  assert.ok(sheltered(stall, singer, { x: 0, z: 5 }));
  assert.ok(!sheltered(stall, singer, { x: 6, z: -3 }) && !sheltered(stall, singer, { x: 0, z: -7 }));
  assert.ok(!sheltered(stall, { x: 0, z: 3 }, { x: 0, z: 5 }));
});
