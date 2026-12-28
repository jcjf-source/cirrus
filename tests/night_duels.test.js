import test from 'node:test';
import assert from 'node:assert/strict';
import { bellSetup, duelFocus, hear, lightPool, panes, sidestep, waxPool } from '../js/night_duel_rules.js';
import { toRim } from '../js/court_rules.js';
import { lethalMove } from '../js/realms.js';
import { windup } from '../js/telegraph.js';
import { attackNote, courtNotes } from '../js/attack_notes.js';

const pos = (B, i, r) => ({ x: B.x + Math.sin(i) * r, z: B.z + Math.cos(i) * r });
const d = (p, q) => Math.hypot(q.x - p.x, q.z - p.z);
const eps = 1e-6;
function ringPositions(run) {
  for (const r of [13, 15, 18]) {
    const B = { x: -418, z: 172, r };
    for (const player of [0, 6, r - 0.5]) for (const boss of [0, 6, r - 1.65]) {
      for (const side of [1, -1]) for (let i = 0; i < 48; i++) {
        const p = pos(B, i * 0.37, player);
        const e = pos(B, i * 0.37 + i * Math.PI / 24, boss);
        run(B, p, e, side);
      }
    }
  }
}
test('Snuffer flames stay clear of the boss and within walking distance on either side', () => {
  ringPositions((B, p, e, side) => {
    const q = sidestep(B, p, e, 6.3, 2.3, side);
    assert.ok(d(B, q) <= B.r - 2.3 + eps);
    assert.ok(d(e, q) >= 4.8);
    assert.ok(d(p, q) > 4.2 && d(p, q) < 6.6);
  });
});
test('Bailiff can charge through the entire wax trap after a short sidestep', () => {
  ringPositions((B, p, e, side) => {
    const wax = waxPool(B, p, e, side);
    const a = wax.aim;
    const stop = toRim(B, e, Math.atan2(a.x - e.x, a.z - e.z), 2.05);
    assert.ok(d(wax, B) <= B.r - 2.24 + eps);
    assert.ok(d(wax, e) > 3);
    assert.ok(d(p, a) <= 6.86);
    assert.ok(d(e, wax) < d(e, stop));
    assert.ok(d(e, wax) + d(wax, stop) - d(e, stop) < 0.04);
  });
});
test('Light reaches sword range and the Soloist always leaves a distinct, reachable refuge', () => {
  ringPositions((B, p, e, side) => {
    const lamp = lightPool(B, p, e, side);
    assert.ok(d(B, lamp) <= B.r - 3.2 + eps && d(e, lamp) <= 4.3 + eps);
    const [q, f, g] = panes(B, p, e, side);
    assert.ok(d(p, q) < 6.6 && d(B, q) <= B.r - 3 + eps);
    assert.ok(Math.min(d(q, f), d(q, g), d(f, g)) > 2 * 2.84);
  });
});
test('Even along a wall the bell can intercept a clapper coming from inside the arena', () => {
  ringPositions((B, p, e, side) => {
    const { source, behind } = bellSetup(B, p, e, side);
    assert.ok(d(source, B) <= B.r - 0.62 + eps && d(behind, B) <= B.r - 0.92 + eps);
    assert.ok(d(source, e) > 3 && d(behind, e) > 3);
    assert.ok(Math.abs(d(source, e) + d(behind, e) - d(source, behind)) < eps);
  });
});
test('The Rest hears each new swing once, ignores rolls and limits sustained whirls', () => {
  const attack = { id: 'attack' }, whirl = { id: 'whirl' };
  const state = { action: attack, count: 0, nextWhirl: 0.65 };
  assert.equal(hear(state, attack, 0), 0);
  assert.equal(hear(state, { id: 'dodge' }, 0.35), 0);
  assert.equal(hear(state, null, 0.6), 0);
  assert.equal(hear(state, { id: 'attack' }, 0.7), 1);
  assert.equal(hear(state, whirl, 0.95), 2);
  assert.equal(hear(state, whirl, 1.3), 2);
  assert.equal(hear(state, whirl, 1.61), 3);
  for (let i = 0; i < 12; i++) hear(state, { id: 'attack' }, 2);
  assert.equal(state.count, 6);
});
test('Focus is scoped to a live player and a present target', () => {
  const p = { x: 4, z: 1 }, e = { duel: { focus: { x: -8, z: 0 } } };
  assert.deepEqual(duelFocus(e, p), { x: -8, z: 0, span: 20 });
  assert.equal(duelFocus(e, { ...p, dead: true }), undefined);
  assert.equal(duelFocus({}, p), undefined);
});

test('a lethal ruler mark takes priority over a faster echo and relinquishes the HUD on cancellation', () => {
  const slower = { attack: 'lampStamp', t: 0.4, dur: 1.6 };
  const faster = { attack: 'double', t: 0.9, dur: 1 };
  const e = { who: 'lamp', marks: [faster, slower] };
  assert.deepEqual(windup(e), { move: 'lampStamp', label: 'Lantern stamp', progress: 0.25 });
  slower.dead = true;
  assert.equal(windup(e).move, 'double');
  assert.ok(!lethalMove('lamp', 'double'));
  assert.ok(!lethalMove('choir', 'exhale'));
  assert.ok(!lethalMove('choir', 'bite'));
  assert.ok(lethalMove('choir', 'lastBite'));
  faster.t = 1;
  assert.equal(windup(e), null);
});
test('Each new boss labels exactly one lethal move, every hit has a timed cue and advice', () => {
  const fatal = { wick: 'pyre', bailiff: 'waxPress', snuffer: 'lastLight', uncounted: 'blackout',
    precentor: 'downbeat', clapper: 'toll', soloist: 'shatter', rest: 'shutters' };
  for (const [id, lethal] of Object.entries(fatal)) {
    const list = courtNotes(id);
    assert.ok(list.length >= 3);
    assert.deepEqual(list.filter(n => lethalMove(id, n.move)).map(n => n.move), [lethal]);
    for (const n of list) {
      const { move } = n;
      const e = { cast: { move, duration: 2 }, poseElapsed: 1, m: { court: { move } } };
      assert.ok(windup(e)?.label?.length, move);
      assert.equal(windup(e).progress, 0.5);
      assert.equal(attackNote(id, { id: 'boss', move }).hint, n.hint);
    }
  }
});
