import test from 'node:test';
import assert from 'node:assert/strict';
import { combatTime, releaseBlow, swordPass, AUTO_SLAM, FULL_CHARGE, GLEAM, recoverLeap, recoverSkills, pulses, bleedTick, DRINK_TIME, dodgeTravel, drinkPortion, WHIRL_TAP, whirlStrike, whirlTime } from '../js/combat_timing.js';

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

test('each cut sounds once on the downswing, including fast attacks and skipped frames', () => {
  for (const hz of [20, 30, 60, 144]) for (const speed of [1, 1.65]) {
    for (const [id, n, dur, at] of [
      ['attack', 0, 0.5 / speed, 0.4], ['attack', 1, 0.5 / speed, 0.4],
      ['execute', 2, 0.72, 0.53], ['fissure', 2, 0.56 / speed, 0.52],
    ]) {
      const a = { id, dur, at, t: 0, n: id === 'attack' ? n : undefined };
      const passes = [];
      for (; a.t < dur; a.t += 1 / hz) {
        const pass = swordPass(a);
        if (pass < 0) continue;
        assert.ok(a.t < at * dur && at * dur - a.t <= 0.11);
        if (id === 'attack') assert.ok(a.t >= 0.2 * dur);
        passes.push(pass);
      }
      assert.deepEqual(passes, [n]);
    }
  }
  const skipped = { id: 'attack', n: 2, t: 0.38, dur: 0.66, at: 0.53 };
  assert.equal(swordPass(skipped), 2);
  assert.equal(swordPass(skipped), -1);
  for (const id of ['whirl', 'chain', 'dodge', 'roar', 'night', 'leap']) {
    assert.equal(swordPass({ id, t: 0.3, dur: 0.6, at: 0.5 }), -1);
  }
});

test('holding the third blow delays the pass until release or the automatic slam', () => {
  for (const held of [true, false]) {
    const a = { id: 'attack', n: 2, t: 0.15, dur: 0.4, at: 0.53, hold: GLEAM };
    assert.equal(swordPass(a), -1);
    assert.equal(releaseBlow(a, true), false);
    assert.equal(swordPass(a), -1);
    if (held) a.hold = AUTO_SLAM + 0.01;
    assert.equal(releaseBlow(a, held), true);
    assert.equal(swordPass(a), 2);
    a.t = 0.22;
    assert.equal(swordPass(a), -1);
  }
});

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

test('charge recovery keeps only time that can fill the next charge', () => {
  const p = { dodges: 0, dodgeT: 1.08, leaps: 0, leapT: 3.99, cds: { roar: 0.03 } };
  recoverSkills(p, 0.03, 4, 2, 1);
  assert.equal(p.dodges, 1);
  assert.equal(p.leaps, 1);
  near(p.dodgeT, 0.01);
  near(p.leapT, 0.02);
  assert.equal(p.cds.roar, 0);
  for (let i = 0; i < 120; i++) recoverSkills(p, 1 / 30, 4, 2, 1);
  assert.equal(p.dodges, 2);
  assert.equal(p.leaps, 2);
  assert.equal(p.dodgeT, 0);
  assert.equal(p.leapT, 0);
});

test('Hourglass finishes a double Leap charge and starts the other one', () => {
  const p = { leaps: 0, leapT: 4.6 };
  recoverLeap(p, 1, 5);
  assert.equal(p.leaps, 1);
  near(p.leapT, 0.6);
  p.leapT = 4.9;
  recoverLeap(p, 1, 5);
  assert.equal(p.leaps, 2);
  assert.equal(p.leapT, 0);
});

test('Barbed, Crater and Stand deliver their full pulse count at every frame rate', () => {
  for (const hz of [15, 20, 24, 30, 45, 60, 90, 120, 144]) {
    const dt = Math.min(0.034, 1 / hz), foe = { bleed: 4 };
    let bleed = 0, crater = 0, stand = 0;
    let tasks = [pulses(8, 0.5, () => crater++, 0), pulses(6, 1, () => stand++)];
    for (let t = 0; t < 6.1; t += dt) {
      tasks = tasks.filter(tick => tick(dt));
      if (bleedTick(foe, dt)) bleed++;
    }
    assert.deepEqual([bleed, crater, stand], [8, 8, 6]);
    assert.equal(foe.bleed, 0);
    assert.equal(tasks.length, 0);
  }
});

test('a roll, a flask and a channel deliver the same amount across frame rates', () => {
  for (const hz of [15, 20, 24, 30, 45, 60, 90, 120, 144]) {
    const p = { drink: DRINK_TIME }, channel = { tick: 0 }, roll = { t: 0, dur: 0.44 };
    const frame = Math.min(0.034, 1 / hz);
    let total = 0, hits = 0, distance = 0;
    for (let left = 3; left > 1e-9; left -= frame) {
      const dt = Math.min(left, frame);
      if (p.drink > 0) total += drinkPortion(p, dt);
      if (whirlStrike(channel, dt, 0.23)) hits++;
      if (roll.t < roll.dur) {
        roll.t += dt;
        distance += dodgeTravel(roll, dt);
      }
    }
    near(distance, 4.3065);
    assert.equal(p.drink, 0);
    near(total, 1);
    assert.equal(hits, 14); // first hit, then every 230 ms through 2.99 s
  }
});

test('a Whirlwind tap pays for just three tenths, and release ends a longer spin', () => {
  for (const hz of [15, 20, 24, 30, 45, 60, 90, 120, 144]) {
    const dt = Math.min(0.034, 1 / hz), a = { t: 0, tick: 0 };
    let paid = 0, hits = 0;
    // A fast kit would land a third strike if the tap ran to 0.32s.
    while (a.t < WHIRL_TAP - 1e-9) {
      a.t += dt;
      const spin = whirlTime(a, dt, false);
      paid += spin * 15;
      if (whirlStrike(a, spin, 0.16)) hits++;
    }
    near(paid, 4.5);
    assert.equal(hits, 2);
    near(whirlTime({ t: 1 }, dt, true), dt);
    near(whirlTime({ t: 1 }, dt, false), 0);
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
