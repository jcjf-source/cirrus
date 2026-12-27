import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceChampionTrait, championTell, BOLT_COUNT, boltAngle, volleyGuides } from '../js/champion_tells.js';

const enemy = (id = 'blaze') => ({ elite: { id }, x: -4, z: 3, r: 1.5, st: 'chase', max: 100, shield: 0 });
const clock = (e, fps, seconds) => {
  const cues = [];
  for (let i = 0; i < seconds * fps; i++) {
    const cue = advanceChampionTrait(e, 1 / fps);
    if (cue) cues.push([cue, (i + 1) / fps]);
  }
  return cues;
};

test('each burst and shield gives one warning on its own clock at low and high frame rates', () => {
  for (const fps of [15, 30, 60, 90, 144]) {
    const fire = enemy(), shield = enemy('aegis');
    const shots = clock(fire, fps, 8);
    assert.deepEqual(shots.map(([cue]) => cue), ['fuse', 'volley', 'fuse', 'volley']);
    for (const [i, expected] of [2, 3, 6.5, 7.5].entries()) {
      assert.ok(Math.abs(shots[i][1] - expected) < 2.01 / fps);
    }
    const guard = clock(shield, fps, 3);
    assert.deepEqual(guard.map(([cue]) => cue), ['crystal', 'seal']);
    assert.equal(shield.shield, 22);
    assert.ok(Math.abs(guard[1][1] - guard[0][1] - 1) < 1.01 / fps);
    assert.deepEqual(clock(shield, fps, 8), [], 'never promise a shield that cannot grow');
    shield.shield = 0;
    assert.deepEqual(clock(shield, fps, 8).map(([cue]) => cue), ['crystal', 'seal']);
    assert.deepEqual(clock(enemy('quick'), fps, 8), []);
  }
});

test('breaking an imminent ability hides the tell and leaves a full response window on recovery', () => {
  for (const [trait, key] of [['blaze', 'nova'], ['aegis', 'wardT']]) {
    const e = enemy(trait);
    e[key] = 0.02;
    assert.equal(championTell(e), trait);
    e.broke = 2;
    assert.deepEqual(clock(e, 30, 2), []);
    assert.equal(championTell(e), '');
    e.broke = 0;
    const events = clock(e, 30, 1.2);
    assert.equal(events.length, 2);
    assert.ok(events[1][1] >= 1);
    assert.equal(championTell(e), '');
    const untouched = e[key];
    e.broke = 2;
    clock(e, 30, 2);
    assert.equal(e[key], untouched);
    e.broke = 0;
    e[key] = 0.8;
    for (const flags of [{ dead: true }, { enter: {} }, { st: 'idle' }, { st: 'march' }]) {
      assert.equal(championTell({ ...e, ...flags }), '');
    }
  }
});

test('all ten floor marks follow the actual firing directions and yield the entire batch if it is busy', () => {
  const e = { ...enemy(), nova: 0.35 };
  const marks = [], batch = { n: 48, i: 39, add(...params) { marks.push(params); } };
  volleyGuides(batch, e, 0xf0302e);
  assert.equal(marks.length, 0);
  batch.i--;
  volleyGuides(batch, e, 0xf0302e);
  assert.equal(marks.length, 10);
  assert.equal(marks.length, BOLT_COUNT);
  for (const [i, [line, x, z, yaw, , , length, , fraction]] of marks.entries()) {
    assert.ok(line);
    assert.equal(yaw, boltAngle(i));
    assert.equal(yaw, i / 10 * Math.PI * 2);
    assert.ok(Math.abs((x - e.x) * Math.cos(yaw) - (z - e.z) * Math.sin(yaw)) < 1e-10);
    assert.ok(Math.abs(Math.hypot(x - e.x, z - e.z) + length - 4.6) < 1e-10);
    assert.equal(fraction, 0.65);
  }
  e.broke = 2;
  volleyGuides(batch, e, 0xf0302e);
  assert.equal(marks.length, BOLT_COUNT);
});
