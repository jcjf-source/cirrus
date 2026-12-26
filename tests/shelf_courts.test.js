import test from 'node:test';
import assert from 'node:assert/strict';
import { aroundBasin, cueProgress, echoShape, groundShadow, inFan, remember, toRim, vaultPath } from '../js/court_rules.js';
import { guarding } from '../js/shelf.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' differs from ' + b);
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

test('a slowed or hastened wind-up still puts the weapon on the mark at impact', () => {
  for (const q of [0.65, 1, 1.4]) {
    const total = 2.44 * q, impact = 1.64 * q;
    near(cueProgress(0, total, impact), 0);
    near(cueProgress(impact / 2, total, impact), 0.3);
    near(cueProgress(impact, total, impact), 0.6);
    near(cueProgress((total + impact) / 2, total, impact), 0.8);
    near(cueProgress(total + 1, total, impact), 1);
  }
  assert.equal(cueProgress(1, 0, 0), 0);
  assert.equal(cueProgress(1, 2, 0), 0.5);
});

test('Pascal reaches the rim without turning away from an off-centre line', () => {
  const court = { x: -20, z: 31, r: 17 }, from = { x: -10, z: 30 };
  for (const yaw of [0, 0.43, 1, Math.PI, -2.3]) {
    const stop = toRim(court, from, yaw, 1.5);
    near(dist(court, stop), 15.5);
    near((stop.x - from.x) / dist(stop, from), Math.sin(yaw));
    near((stop.z - from.z) / dist(stop, from), Math.cos(yaw));
  }
});

test('fans agree with their angular and radial edges across the yaw seam', () => {
  const from = { x: 0, z: 0 };
  assert.equal(inFan(from, Math.PI, 6, Math.PI / 4, 3, -3), true);
  assert.equal(inFan(from, Math.PI, 6, Math.PI / 4, -3.1, -3), false);
  assert.equal(inFan(from, 0, 6, 1.75, 0, 6), true);
  assert.equal(inFan(from, 0, 6, 1.75, 0, 6.01), false);
  assert.equal(inFan(from, 0, 6, 1.75, -4, -0.2), true);
  assert.equal(inFan(from, 0, 6, 1.75, 0, -3), false);
});

test('the moving canopy casts its shade on the ground along the sunlight vector', () => {
  const position = { x: -4, y: 5, z: 12 };
  assert.deepEqual(groundShadow(position, [6, 10, -8]), { x: -7, z: 16 });
  assert.deepEqual(groundShadow(position, [0, 3, 0]), { x: -4, z: 12 });
});

test('a scattered or diving dove cannot guard until it regroups', () => {
  const leader = { x: 0, z: 0, kind: 'boss' };
  const f = { leader, x: 0, z: 3 };
  for (const flight of [{ aim: { x: 1, z: 1 } }, { dive: true }]) {
    f.flight = flight;
    assert.equal(guarding(f, leader), false);
  }
  f.flight = { hold: true };
  assert.equal(guarding(f, leader), true);
  f.stun = 0.3;
  assert.equal(guarding(f, leader), false);
});

test('the Guest keeps three committed moves and freezes the chosen ground targets', () => {
  const e = { actions: [] }, p = { x: 2, z: 3 };
  const take = (a) => remember(e, a, p, 0.7, 0.25);
  take({ id: 'attack', at: 0.3, fired: false });
  assert.equal(e.actions.length, 0);
  take({ id: 'attack', at: 0.3, fired: true, n: 1, a: 0 });
  assert.equal(e.actions[0].clip, 'swing1');
  assert.equal(echoShape(e.actions[0]).yaw, 0);
  const night = { id: 'night', impact: { x: 4, z: -2 } };
  take(night);
  night.impact.x += 50;
  const spin = { id: 'whirl' };
  take(spin);
  p.x = 7;
  take(spin);
  take({ id: 'dodge', x0: 7, z0: 3 });
  p.x = -6;
  assert.deepEqual(e.actions.map((a) => a.clip), ['night', 'spin', 'roll']);
  const [blast, whirl, roll] = e.actions.map(echoShape);
  assert.deepEqual(blast.at, { x: 4, z: -2 });
  near(blast.r, 5.4 * 1.25);
  assert.deepEqual(whirl.at, { x: 7, z: 3 });
  assert.equal(roll, null);
});

test('the vault starts submerged, clears the lip and touches down precisely on the strike', () => {
  const path = (u) => vaultPath(u, -3.3);
  assert.deepEqual(path(0), { travel: 0, y: -3.3 });
  assert.ok(path(0.16).y < path(0).y);
  assert.ok(path(0.41).y > 1.1 && path(0.41).travel < 0.5);
  for (const u of [0.6, 0.75, 1]) {
    near(path(u).y, 0);
    near(path(u).travel, 1);
  }
  for (let i = 0; i < 100; i++) assert.ok(path(i / 100).travel <= path((i + 1) / 100).travel);
});

test('on foot the Guest walks either way around the empty basin without getting stuck', () => {
  const basin = { x: -12, z: 7 }, radius = 4.26;
  for (const x of [-5, 0, 5]) {
    const pos = { x: basin.x, z: basin.z - 7 }, target = { x: basin.x + x, z: basin.z + 8 };
    let steps = 0;
    for (; dist(pos, target) > 3.2 && steps < 250; steps++) {
      const angle = aroundBasin(pos, target, basin, radius);
      pos.x += Math.sin(angle) * 0.1;
      pos.z += Math.cos(angle) * 0.1;
      assert.ok(dist(pos, basin) >= radius - 1e-6);
      if (!steps && x) assert.equal(Math.sign(pos.x - basin.x), Math.sign(x));
    }
    assert.ok(steps < 250);
  }
  near(aroundBasin({ x: -12, z: 14 }, { x: -12, z: 21 }, basin, radius), 0);
});
