import test from 'node:test';
import assert from 'node:assert/strict';
import { windup, actorFocus, entranceDistance } from '../js/telegraph.js';

test('the arrival shot accommodates tall actors and returns to normal by the first windup', () => {
  const m = { h: 5.25, court: { move: 'enter' }, root: { position: { y: 0 } } };
  const e = { m, fight: {}, size: 1, phase: 1, cycle: 0, next: 1.1, poseElapsed: 0, z: -6 };
  const view = (base = 23) => entranceDistance(e, base, 2.5, 0.78, 49, 568);
  assert.equal(view(), 23);
  e.poseElapsed = 0.6;
  const full = view();
  assert.ok(full > 23 && full < 42);
  assert.equal(view(55), 55);
  m.root.position.y = -4;
  assert.ok(view() < full);
  m.root.position.y = 0;
  e.next = 0.43;
  assert.ok(Math.abs(view() - (23 + full) / 2) < 1e-6);
  e.cycle = 1;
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
  const target = { x: 5, z: 2 };
  e.fight.focus = () => target;
  assert.equal(actorFocus(e, p), target);
});
