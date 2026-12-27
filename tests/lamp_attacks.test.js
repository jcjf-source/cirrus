import test from 'node:test';
import assert from 'node:assert/strict';
import { chainCast, snuffRush } from '../js/lamp_attacks.js';
import { inLane } from '../js/shelf.js';

test('Ignace commits to the two chain lanes and the marked landing circle', () => {
  for (const yaw of [0, Math.PI / 2, -2.1]) {
    const e = { x: 3, z: -1 };
    const c = chainCast(e, yaw, 12);
    const at = (along, side) => [
      3 + along * Math.sin(yaw) + side * Math.cos(yaw),
      -1 + along * Math.cos(yaw) - side * Math.sin(yaw),
    ];
    e.x += 1;
    e.face = yaw + 0.1;
    assert.ok(c.strikes(...at(7, c.out.w / 2 - 0.01)));
    assert.ok(!c.strikes(...at(7, c.out.w / 2 + 0.01)));
    assert.ok(!c.strikes(...at(-0.1, 0)));
    assert.ok(c.strikes(...at(12, c.tip.r - 0.01)));
    assert.ok(!c.strikes(...at(12, c.tip.r + 0.01)));
    assert.ok(c.pulls(...at(7, -c.back.w / 2 + 0.01)));
    assert.ok(!c.pulls(...at(7, -c.back.w / 2 - 0.01)));
    assert.ok(!c.pulls(...at(c.back.len + 0.01, 0)));
  }
});

function trial(x, z, lift = 0) {
  const e = { x: 0, z: 0 };
  const rush = snuffRush(e, 0);
  const p = { x, z, vx: 0, vz: 0 };
  const g = {
    p, hero: { lift }, hits: 0, touches: 0,
    blow(src, inside, damage, type) {
      assert.equal(damage, 57.5);
      assert.equal(type, 'boss');
      if (!inside(p.x, p.z)) return false;
      this.touches++;
      if (p.inv > 0) return false;
      this.hits++;
      return true;
    },
  };
  function run(dt) {
    for (let i = 0; i < 100; ++i) if (!rush.advance(g, dt, 57.5)) return g.hits;
    assert.fail('charge did not finish');
  }
  return { e, g, p, rush, run };
}

test('Snuff covers the swept stride exactly once and never hurts outside its warning', () => {
  for (const fps of [15, 30, 60, 144]) for (const speed of [1, 1.2]) {
    const dt = Math.min(0.034, 1 / fps) * speed;
    for (const [x, z] of [[0, -1.7], [1.79, 0.78], [-1.79, 6.5], [0, 15.7], [2.05, 7], [0, -1.9], [0, 15.9]]) {
      const { e, rush, run } = trial(x, z);
      assert.equal(run(dt), Number(inLane(rush.lane, x, z)));
      assert.ok(Math.abs(e.z - 14) < 1e-8);
    }
    const slide = trial(2.05, 7);
    slide.e.x = 0.8;
    assert.equal(slide.run(dt), 0);
    assert.equal(trial(0, 7, 1.3).run(dt), 0);
  }
});

test('rolling through Snuff spends its contact without a second hit during recovery', () => {
  const { g, p, rush, run } = trial(0, 2);
  p.inv = 0.01;
  p.act = { id: 'dodge' };
  rush.advance(g, 1 / 60, 57.5);
  assert.equal(g.touches, 1);
  p.inv = 0;
  assert.equal(run(1 / 60), 0);
  assert.equal(g.touches, 1);
  assert.equal(p.vx, 0);
});
