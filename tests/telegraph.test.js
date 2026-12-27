import test from 'node:test';
import assert from 'node:assert/strict';
import { windup, actorFocus, entranceDistance } from '../js/telegraph.js';
import { playFrame } from '../js/framing.js';

test('arrival framing follows the visible threat instead of snapping at the end of a pose', () => {
  const m = { h: 5.25, court: { move: 'enter' }, root: { position: { y: 0 } } };
  const e = { m, fight: {}, size: 1, phase: 1, cycle: 0, next: 1.1, poseElapsed: 0, z: -6 };
  const frame = playFrame(568, 320, true, false).entrance;
  const view = (base = 23, z = 9) => entranceDistance(e, base, { z }, 0.76, 40, frame);
  const full = view();
  assert.ok(full > 32 && full <= 46);
  e.poseElapsed = 0.6;
  assert.equal(view(), full);
  assert.equal(view(55), 55);
  m.root.position.y = -4;
  assert.ok(view() < full);
  m.root.position.y = 0;
  m.court.move = 'idle';
  e.next = 0.43;
  assert.equal(view(), full);
  e.cycle = 1;
  assert.equal(view(), full);
  assert.equal(view(23, -2), 23);
  assert.equal(view(23, 100), 46);
  e.dead = true;
  assert.equal(view(), 23);
  assert.equal(entranceDistance(null, 21), 21);
});

test('boss warnings share the pose clock and stop at impact or on interruption', () => {
  const e = { cast: { move: 'brace', duration: 1.2 }, poseElapsed: 0.6, m: { court: { move: 'brace' } } };
  assert.deepEqual(windup(e), { label: 'Shield rush', progress: 0.5 });
  e.poseElapsed = 1.2;
  assert.equal(windup(e), null);
  e.poseElapsed = 0.6;
  e.m.court.move = 'down';
  assert.equal(windup(e), null);
  e.m.court.move = 'brace';
  e.dead = true;
  assert.equal(windup(e), null);
});

test('ruler warnings follow the earliest live floor mark through slow motion, overlaps and cancellation', () => {
  const fruit = { t: 0.3, dur: 1.2, tell: 'Falling fruit' };
  const burst = { t: 1.2, dur: 2, tell: 'Cut the fruit' };
  const e = { marks: [{ t: 1, dur: 1.01 }, fruit, burst] };
  assert.deepEqual(windup(e), { label: burst.tell, progress: 0.6 });
  burst.dead = true;
  assert.deepEqual(windup(e), { label: fruit.tell, progress: 0.25 });
  fruit.t = fruit.dur;
  assert.equal(windup(e), null);
  burst.dead = false;
  e.dead = true;
  assert.equal(windup(e), null);
});

test('the player remains in frame, and a landing takes priority over its actor', () => {
  const e = { x: 34, z: -3, fight: {}, m: { court: { move: 'enter' } } };
  const p = { x: 4, z: -3 };
  assert.deepEqual(actorFocus(e, p), { x: 16, z: -3 });
  e.m.court.move = 'idle';
  assert.equal(actorFocus(e, p), undefined);
  const target = { x: 5, z: 2, span: 16 };
  e.fight.focus = (boss, player) => (boss === e && player === p ? target : undefined);
  assert.equal(actorFocus(e, p), target);
  const ruler = { frameTarget: player => player === p ? target : undefined };
  assert.equal(actorFocus(ruler, p), target);
  ruler.frameTarget = null;
  assert.equal(actorFocus(ruler, p), undefined);
});
