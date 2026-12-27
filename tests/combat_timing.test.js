import test from 'node:test';
import assert from 'node:assert/strict';
import { combatTime, releaseBlow, AUTO_SLAM, FULL_CHARGE, GLEAM } from '../js/combat_timing.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
function tick(hz, fx) {
  const g = { freeze: 0, focus: 0, bullet: 0, slow: 1, ...fx };
  let world = 0, player = 0;
  for (let i = 0; i < hz; i++) {
    const t = combatTime(g, 1 / hz);
    world += t.world;
    player += t.player;
  }
  for (const key of ['freeze', 'focus', 'bullet']) near(g[key], 0);
  return { world, player };
}

test('an eight millisecond whirlwind hit never eats the rest of a slow frame', () => {
  for (const hz of [20, 30, 60, 90, 120, 144]) {
    const time = tick(hz, { freeze: 0.008 });
    near(time.world, 1 - 0.008 * 0.96);
    near(time.player, time.world);
  }
});

test('perfect dodge eases out without speeding up at the last frame', () => {
  const t = tick(23, { focus: 0.75 });
  near(t.world, 1 - (0.75 - 0.08) * 0.8);
  near(t.player, 1 - (0.75 - 0.08) * 0.28);
  const overlap = { freeze: 0.117, focus: 0.21, bullet: 0.34, slow: 0.5 };
  const one = tick(1, overlap);
  for (const hz of [20, 30, 60, 90, 120, 144]) {
    const other = tick(hz, overlap);
    near(other.world, one.world);
    near(other.player, one.player);
  }
});

test('only releasing the third blow on the gleam earns a perfect release', () => {
  const tap = { hold: 0.02 };
  assert.ok(releaseBlow(tap, false));
  assert.equal(tap.pw, 0);
  assert.equal(tap.gleam, false);
  for (const hold of [GLEAM - 0.001, GLEAM, FULL_CHARGE, AUTO_SLAM, AUTO_SLAM + 0.001]) {
    const swing = { hold };
    assert.ok(releaseBlow(swing, false));
    assert.equal(swing.gleam, hold >= GLEAM);
    assert.equal(swing.up, true);
    if (hold >= FULL_CHARGE) assert.equal(swing.pw, 1);
  }
  const auto = { hold: AUTO_SLAM };
  assert.equal(releaseBlow(auto, true), false);
  auto.hold += 0.01;
  assert.ok(releaseBlow(auto, true));
  assert.equal(auto.gleam, false);
  assert.equal(auto.pw, 1);
});
