import test from 'node:test';
import assert from 'node:assert/strict';
import { dashMark, dashRadius, follow, laneMark, HOUND, houndHit, votaryHalf, votaryReach, wispRadius } from '../js/attack_shapes.js';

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
  for (const [kind, r, speed, length] of [['hart', 0.8, 24, 13], ['seraph', 0.7, 23, 11], ['solarius', 0.9, 19, 9]]) {
    const e = { x: 1, z: 0, kind, face: 0, r };
    const mark = dashMark(e, length, speed), m = { position: {} };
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

test('the fixed thrust and elite sweep respect the reach of their own weapon', () => {
  assert.equal(wispRadius({}), 2.1);
  assert.equal(wispRadius({ weak: true }), 1.75);
  assert.equal(votaryReach(true, 1.25), 5.2);
  assert.equal(votaryHalf(true), 0.38);
  assert.equal(votaryReach(false, 1.25), 3.7 * 1.25 + 0.3);
  assert.equal(votaryHalf(false), 0.7);
});
