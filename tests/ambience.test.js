import test from 'node:test';
import assert from 'node:assert/strict';
import { IslandAmbience } from '../js/ambience.js';

function fixture(realm = 'shelf') {
  const sounds = [], faded = [];
  const g = { s: { realm }, p: { hp: 100 }, st: { life: 100 }, here: 0, ui: {}, world: { shipAt: [8] }, pan: x => x / 10 };
  const scene = new IslandAmbience((name, pan, rate) => {
    sounds.push([name, pan, rate]);
    return () => faded.push(name);
  });
  const step = (s, fight = false) => {
    for (let i = 0; i < Math.round(s * 60); i++) scene.update(g, 1 / 60, fight);
  };
  return { g, scene, step, sounds, faded };
}

test('the four islands, open sky and the ship each have their own quiet sound', () => {
  for (const [place, cue] of Object.entries({ shelf: 'fountain', orchards: 'leaves', lamps: 'wick', stair: 'arch', unsetting: 'gust' })) {
    const { g, scene, step, sounds, faded } = fixture(place);
    step(2);
    assert.equal(sounds.length, 0);
    step(1);
    assert.equal(sounds[0][0], cue);
    g.atShip = true;
    step(4);
    assert.deepEqual(sounds[1].slice(0, 2), ['timber', 0.8]);
    scene.stop();
    scene.stop();
    assert.deepEqual(faded, ['timber']);
  }
});

test('combat fades a recording and low life, instructions, films and travel hold the next one back', () => {
  const { g, step, sounds, faded } = fixture();
  step(2.6);
  step(12, true);
  assert.deepEqual(faded, ['fountain']);
  g.p.hp = 31;
  step(12);
  g.p.hp = 100;
  g.ui.advising = true;
  step(25);
  g.ui.advising = false;
  for (const [obj, key] of [[g, 'cine'], [g.p, 'dead'], [g, 'leaving']]) {
    obj[key] = true;
    step(22);
    obj[key] = false;
  }
  assert.equal(sounds.length, 1);
  step(4);
  assert.equal(sounds.length, 2);
  assert.notDeepEqual(sounds[0], sounds[1]);
});

test('crossing a bridge can bring the next gust forward without repeating it every step', () => {
  const { g, step, sounds } = fixture();
  step(6);
  g.here = -1;
  step(0.6);
  assert.deepEqual(sounds.map(s => s[0]), ['fountain', 'gust']);
  for (let i = 0; i < 40; i++) {
    g.here = i % 2 ? 0 : -1;
    step(0.1);
  }
  assert.equal(sounds.length, 2);
});

test('gusts settle smoothly, steady mode skips the extra motion and quiet combat stays clear', () => {
  const { g, scene, step, sounds } = fixture('orchards');
  step(3.5);
  assert.ok(scene.breeze > 0.7 && scene.drift > 0.4);
  const started = scene.drift;
  step(2, true);
  assert.equal(scene.breeze, 0);
  assert.ok(scene.drift > started && scene.drift < 2.1);
  const rested = scene.drift;
  g.feedback = { steady: true };
  step(25);
  assert.ok(sounds.length > 1);
  assert.equal(scene.drift, rested);
  assert.equal(scene.breeze, 0);
});

test('wind and foliage respond even with no recording and the nearest lamp determines stereo position', () => {
  const { g, sounds, step } = fixture('lamps');
  g.p.x = g.p.z = 0;
  g.world = { lamps: [[9, 1, 4], [-4, 3, 1], [5, 1, 8]] };
  step(3);
  assert.equal(sounds[0][0], 'wick');
  assert.ok(Math.abs(sounds[0][1] + 0.28) < 1e-6);
  const scene = new IslandAmbience(() => {});
  g.here = -1;
  for (let i = 0; i < 6 * 30; i++) scene.update(g, 1 / 30, false);
  assert.ok(scene.drift > 2.1 && scene.drift < 2.3);
  assert.equal(scene.breeze, 0);
});
