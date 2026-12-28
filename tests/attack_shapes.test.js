import test from 'node:test';
import assert from 'node:assert/strict';
import { dashHit, dashMark, dashRadius, follow, laneMark, HOUND, houndHit, stagHit, stagLane, syncWarning, syncWindup, votaryHalf, votaryReach, wispRadius } from '../js/attack_shapes.js';

test('warnings stay visible through a local hit pause and release their props on impact', () => {
  const e = { st: 'wind', w: 1, w0: 1 };
  const mark = { dur: 1 }, jaw = { dur: 1.25 };
  syncWindup(e, mark);
  syncWindup(e, jaw);
  assert.equal(mark.elapsed(), 0);
  e.w -= 0.25;
  const late = { dur: e.w };
  syncWindup(e, late);
  assert.equal(late.elapsed(), 0);
  e.w -= 0.125 * 0.12;
  assert.equal(mark.elapsed(), 0.265);
  assert.equal(jaw.elapsed(), mark.elapsed());
  assert.ok(Math.abs(late.elapsed() - 0.015) < 1e-9);
  e.w = 1e-17;
  assert.ok(mark.elapsed() < mark.dur);
  e.st = 'rest';
  assert.equal(jaw.elapsed(), undefined);
  e.dead = true;
  assert.equal(mark.elapsed(), mark.dur);
});

test('a queued boss warning begins and ends on the same frames as its hit timer', () => {
  for (const hz of [15, 20, 24, 30, 45, 60, 90, 120, 144]) {
    for (const speed of [1, 1.2]) {
      const dt = Math.min(0.034, 1 / hz), tasks = [];
      const mark = { dur: 0.95 / speed };
      syncWarning(tasks, mark);
      assert.equal(mark.elapsed(), 0);
      let remaining = mark.dur;
      while (remaining > 0) {
        assert.ok(mark.elapsed() < mark.dur);
        remaining -= dt;
        assert.equal(tasks[0](dt), remaining > 0);
      }
      assert.equal(mark.elapsed(), mark.dur);
      const cancelled = { dur: 1 };
      syncWarning(tasks, cancelled);
      cancelled.dead = true;
      assert.equal(tasks[1](dt), false);
    }
  }
});

test('staggered beams strike on the unspent part of their warning and respect interruption', () => {
  const tasks = [], beam = { dur: 1.16, t: 0.98 }, late = { dur: 1.32, t: 0.98 };
  const hits = [];
  syncWarning(tasks, beam, () => hits.push('second'));
  syncWarning(tasks, late, () => hits.push('third'));
  for (let frame = 0; frame < 5; frame++) {
    assert.ok(tasks[0](0.034));
    assert.ok(tasks[1](0.034));
  }
  assert.ok(Math.abs(beam.elapsed() - 1.15) < 1e-9);
  assert.deepEqual(hits, []);
  assert.equal(tasks[0](0.034), false);
  late.dead = true;
  assert.equal(tasks[1](0.2), false);
  assert.deepEqual(hits, ['second']);
});

test('a pounce stays in its lane after a shove, including the corners of the warning', () => {
  for (const face of [0, 1, Math.PI * 0.5, Math.PI, -2.3]) {
    const e = { x: 4, z: 11, face }, m = { position: {} };
    const mark = laneMark(e, HOUND.near, HOUND.far, HOUND.half);
    assert.equal(mark.w, 1.7);
    assert.equal(mark.len, 4);
    e.z -= 2;
    mark.track(m);
    const s = Math.sin(face), c = Math.cos(face);
    const hit = (u, v) => houndHit(e, m.position.x + u * s + v * c, m.position.z + u * c - v * s);
    for (const u of [0.01, mark.len - 0.01]) {
      assert.ok(hit(u, mark.w / 2 - 0.01));
      assert.ok(hit(u, 0.01 - mark.w / 2));
      assert.ok(!hit(u, mark.w / 2 + 0.01));
    }
    assert.ok(!hit(-0.01, 0));
    assert.ok(!hit(mark.len + 0.01, 0));
  }
});

test('charge paths account for the physical attacker and the last step before recovery', () => {
  for (const [kind, r, speed, length] of [['hart', 0.8, 24, 13], ['seraph', 0.7, 23, 11], ['solarius', 0.9, 19, 9],
    ['stall', 1.15, 6.5, 2.6], ['stall', 1.5, 6.5, 2.6]]) {
    const e = { x: 1, z: 0, kind, face: 0, r };
    const mark = dashMark(e, length, speed), m = { position: {} };
    assert.equal(mark.x, 1);
    assert.equal(mark.z, -dashRadius(e));
    e.x = 5;
    mark.track(m);
    assert.equal(m.position.x, 5);
    assert.equal(m.position.z, -dashRadius(e));
    assert.equal(mark.w, 2 * dashRadius(e));
    assert.ok(m.position.z + mark.len >= length + 0.034 * speed + dashRadius(e) - 1e-10);
    follow(e)(m);
    assert.deepEqual(m.position, { x: 5, z: 0 });
  }
});

test('crowd pressure cannot shift a charge outside its final warning', () => {
  for (const face of [0, Math.PI / 2, -0.72]) {
    const e = { x: 3, z: -4, kind: 'hart', face, r: 1.36 };
    const lane = e.rushLane = dashMark(e, 13, 24);
    const mark = { position: {} };
    lane.track(mark);
    e.x += 1.25;
    lane.track(mark);
    const dx = Math.sin(face), dz = Math.cos(face);
    const spot = (side) => [e.x + 5 * dx + side * dz, e.z + 5 * dz - side * dx];
    const centre = spot(0), inner = spot(lane.w / 2 - 0.1), outer = spot(lane.w / 2 + 0.1);
    assert.equal(dashHit(e, ...centre), false, 'the attacker must arrive at the spot');
    [e.x, e.z] = spot(0.5);
    assert.equal(dashHit(e, ...inner), true);
    assert.equal(dashHit(e, ...outer), false);
  }
});

test('Florimond warns behind his tail and beyond his nose before the first stride', () => {
  for (const yaw of [0, Math.PI / 2, Math.PI, -0.73]) {
    const e = { x: 3, z: -4, face: yaw + 0.8 }, length = 21;
    const mark = stagLane(e, yaw, length), m = { position: {} };
    mark.track(m);
    assert.equal(mark.yaw, yaw);
    const sx = Math.sin(yaw), sz = Math.cos(yaw);
    const start = (m.position.x - e.x) * sx + (m.position.z - e.z) * sz;
    assert.ok(start < -3.94 && start + mark.len > length + 5.04);
    assert.ok(mark.w >= 3.9);
    e.face = yaw;
    for (const d of [-3.94, -2.72, 5.04]) assert.ok(stagHit(e, e.x + sx * d, e.z + sz * d));
    for (const d of [-3.96, 5.06]) assert.ok(!stagHit(e, e.x + sx * d, e.z + sz * d));
  }
});

test('the fixed thrust and elite sweep respect the reach of their own weapon', () => {
  assert.equal(wispRadius({}), 2.1);
  assert.equal(wispRadius({ weak: true }), 1.75);
  assert.equal(votaryReach(true, 1.25), 5.2);
  assert.equal(votaryHalf(true), 0.38);
  assert.equal(votaryReach(false, 1.25), 3.7 * 1.25 + 0.3);
  assert.equal(votaryHalf(false), 0.7);
});
