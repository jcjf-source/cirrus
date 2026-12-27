import test from 'node:test';
import assert from 'node:assert/strict';
import { COMFORT_KEY, feedback, readComfort, saveComfort, showNumber } from '../js/comfort.js';

test('combat presentation follows the device until a player explicitly overrides it', () => {
  const empty = { getItem() { return null; } };
  const prefs = readComfort(empty);
  assert.deepEqual(feedback(prefs, false), { steady: false, dim: false, numbers: 'all', vibrate: true });
  assert.deepEqual(feedback(prefs, true), { steady: true, dim: true, numbers: 'all', vibrate: true });
  prefs.motion = 'full';
  prefs.flash = 'dim';
  prefs.vibration = 'off';
  for (const reduced of [true, false]) assert.deepEqual(feedback(prefs, reduced),
    { steady: false, dim: true, numbers: 'all', vibrate: false });
});

test('settings normalize old and corrupt values without reading or writing a hero', () => {
  const values = new Map([['cirrus.crew', 'unchanged'], [COMFORT_KEY, '{"motion":"steady","numbers":"bogus"}']]);
  const storage = { getItem: k => values.get(k), setItem: (k, v) => values.set(k, v) };
  const prefs = readComfort(storage);
  assert.deepEqual(prefs, { motion: 'steady', flash: 'system', numbers: 'all', vibration: 'on' });
  assert.ok(saveComfort({ ...prefs, numbers: 'key', extra: true }, storage));
  assert.equal(values.get('cirrus.crew'), 'unchanged');
  assert.equal(values.size, 2);
  assert.deepEqual(JSON.parse(values.get(COMFORT_KEY)), { ...prefs, numbers: 'key' });
  values.set(COMFORT_KEY, '[invalid');
  assert.equal(readComfort(storage).motion, 'system');
  assert.equal(saveComfort(prefs, { setItem() { throw Error('blocked'); } }), false);
});

test('the number filter always preserves the words that teach or resolve a fight', () => {
  for (const mode of ['all', 'key', 'off']) {
    for (const status of ['Perfect', 'Intercepted', 'Broken', 'Free', '+15 Umbra']) {
      assert.equal(showNumber(mode, status, 'crit'), true);
    }
    for (const sample of [[132, ''], [9, 'dot'], [33, 'ward']]) assert.equal(showNumber(mode, ...sample), mode === 'all');
    for (const sample of [[133, 'crit'], ['+25', 'heal'], ['-42', 'hurt']]) assert.equal(showNumber(mode, ...sample), mode !== 'off');
  }
});
