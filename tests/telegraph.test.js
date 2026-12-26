import test from 'node:test';
import assert from 'node:assert/strict';
import { windup, actorFocus } from '../js/telegraph.js';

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
