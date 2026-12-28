import test from 'node:test';
import assert from 'node:assert/strict';
import { thirdBlow, canSever, TimeCue } from '../js/star_cues.js';

test('the third blow cue survives a held charge and clears on contact or interruption', () => {
  const g = { st: { perfect: true }, p: { combo: 2, comboT: 1 } };
  assert.equal(thirdBlow(g), true);
  g.p.comboT = 0;
  assert.equal(thirdBlow(g), false);
  g.p.act = { id: 'attack', n: 2, hold: 0.6 };
  assert.equal(thirdBlow(g), true);
  g.p.act.fired = true;
  assert.equal(thirdBlow(g), false);
  g.p.act = { id: 'whirl', n: 2 };
  assert.equal(thirdBlow(g), false);
  g.p.comboT = 1;
  g.st.perfect = false;
  assert.equal(thirdBlow(g), false);
});

test('Severance uses current aim and only the actual hook list, with time to cash in a tick', () => {
  const e = { hp: 20, bleed: 4 }, f = { hp: 20, bleed: 0.65 };
  const g = {
    s: { mods: {} }, st: { sever: true }, p: {}, foes: [e, f],
    can: id => id === 'chain' ? '' : 'cd',
    aim(candidates, remember) {
      assert.equal(remember, false);
      return 0.5;
    },
    chainTargets(angle, md) {
      if (md === 'round') return { got: [e, f] };
      assert.equal(angle, 0.5);
      return { got: [f] };
    },
  };
  assert.equal(canSever(g), false);
  f.bleed = 1;
  assert.equal(canSever(g), true);
  f.immune = true;
  assert.equal(canSever(g), false);
  g.s.mods.chain = 'round';
  g.aim = () => assert.fail('no need to acquire a target for a round sweep');
  assert.equal(canSever(g), true);
  for (const key of ['dead', 'immune', 'born']) {
    e[key] = 1;
    assert.equal(canSever(g), false);
    delete e[key];
  }
  g.p.act = { id: 'chain' };
  assert.equal(canSever(g), false);
  g.p.act = null;
  g.can = () => 'hp';
  assert.equal(canSever(g), false);
  assert.deepEqual(e, { hp: 20, bleed: 4 });
});

test('timer cues sum Whirlwind payments, show capped gains and expire once', () => {
  const timer = new TimeCue(), log = {};
  assert.equal(timer.read(log, 0, 0), 0);
  for (let i = 1; i <= 60; i++) timer.read(log, i / 30, i / 60);
  assert.equal(timer.read(log, 2, 1.1), 2);
  assert.equal(timer.read(log, 2.72, 1.5), 0.7);
  assert.equal(timer.read(log, 2.72, 2.49), 0.7);
  assert.equal(timer.read(log, 2.72, 2.5), 0);
});

test('no residual seconds on a new attempt, talent change, death or clock reset', () => {
  const timer = new TimeCue(), a = {}, b = {};
  assert.equal(timer.read(a, 5, 10), 0);
  assert.equal(timer.read(a, 10, 12), 5);
  assert.equal(timer.read(b, 15, 12.1), 0);
  assert.equal(timer.read(b, 20, 13), 5);
  assert.equal(timer.read(b, 30, 0), 0);
  assert.equal(timer.read(null, 0, 1), 0);
  assert.equal(timer.read(b, 30, 1.1), 0);
  assert.equal(timer.read(b, 0, 1.2), 0);
});
