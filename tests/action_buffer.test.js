import test from 'node:test';
import assert from 'node:assert/strict';
import { ageActions, canBufferRoll, clearActions, consumeRoll, coolingSoon, queueAction, ATTACK_BUFFER, ROLL_BUFFER } from '../js/action_buffer.js';
import { recoverSkills } from '../js/combat_timing.js';
import { DODGE_TIME } from '../js/skill_rules.js';

test('a dodge at the recharge boundary still has time for one follow-up', () => {
  for (const hz of [15, 20, 24, 30, 45, 60, 90, 120, 144]) {
    const dt = Math.min(0.034, 1 / hz);
    for (const rate of [0.5, 1, 1.25]) {
      const p = { dodges: 0, dodgeT: DODGE_TIME - ROLL_BUFFER * rate, leaps: 2, cds: {} };
      assert.ok(canBufferRoll(p, rate));
      assert.ok(!canBufferRoll({ ...p, dodgeT: p.dodgeT - 0.001 }, rate));
      queueAction(p, 'dodge');
      queueAction(p, 'fissure');
      for (let i = 0; i < hz && !p.dodges; i++) {
        recoverSkills(p, dt, 4, 1, rate);
        if (p.dodges) {
          assert.ok(p.rollBuffer > 0);
          consumeRoll(p);
        }
        ageActions(p, dt);
      }
      assert.equal(p.dodges, 1);
      assert.equal(p.rollBuffer, 0);
      ageActions(p, 0.3); // reached the cancel window
      assert.equal(p.buf, 'fissure');
      ageActions(p, 0.16);
      assert.equal(p.buf, null);
    }
  }
});

test('presses keep a roll and one follow-up, and an ordinary swing cannot erase a skill', () => {
  const p = {};
  queueAction(p, 'fissure');
  queueAction(p, 'dodge');
  assert.equal(p.buf, null);
  queueAction(p, 'attack');
  queueAction(p, 'leap');
  queueAction(p, 'attack');
  assert.equal(p.buf, 'leap');
  assert.equal(p.rollBuffer, ROLL_BUFFER);
  assert.equal(p.bufT, ATTACK_BUFFER);
  ageActions(p, 0.31);
  assert.equal(p.rollBuffer, 0);
  assert.equal(p.buf, 'leap');
  ageActions(p, 0.15);
  assert.equal(p.buf, null);
});

test('an old command cannot survive a menu, defeat, cinematic or loss of focus', () => {
  const p = {};
  queueAction(p, 'dodge');
  queueAction(p, 'attack');
  ageActions(p, 0);
  assert.equal(p.buf, 'attack');
  assert.ok(p.rollBuffer > 0);
  clearActions(p);
  assert.deepEqual(p, { buf: null, bufT: 0, rollBuffer: 0 });
  clearActions(null);
});

test('a near-ready cast may wait within budget, including a recharging second leap', () => {
  const p = { cds: { fissure: 0.1, roar: 0.9 }, leaps: 0, leapT: 3.92 };
  queueAction(p, 'fissure');
  assert.equal(coolingSoon(p, 'fissure'), true);
  assert.equal(coolingSoon(p, 'roar'), false);
  assert.equal(coolingSoon(p, 'leap', true, 4), true);
  assert.equal(coolingSoon(p, 'leap', false, 4), false);
  p.leaps = 1;
  assert.equal(coolingSoon(p, 'leap', true, 4), false);
  ageActions(p, 0.39);
  assert.equal(coolingSoon(p, 'fissure'), false);
  p.cds.fissure = 0;
  assert.equal(coolingSoon(p, 'fissure'), false);
});
