import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOOTS, TAKES, bootNames } from '../js/footsteps.js';
import { bake } from '../js/bake.js';
import { ENDINGS, endingRotation } from '../js/endings.js';

test('each group of four victories uses every ending once, with no repeat across groups', () => {
  const names = Object.keys(ENDINGS).sort();
  assert.equal(names.length, 4);
  for (const n of [0, 0.34, 0.66, 0.9999]) {
    const next = endingRotation(() => n);
    let previous;
    for (let i = 0; i < 6; i++) {
      const group = names.map(() => next());
      assert.notEqual(group[0], previous);
      previous = group.at(-1);
      assert.deepEqual(group.sort(), names);
    }
  }
  for (const { rest, chords } of Object.values(ENDINGS)) {
    const [start, hold] = chords.at(-1);
    assert.ok(start + hold < rest);
  }
});

const blades = ['swing0', 'swing1', 'swing2', 'whirl0', 'whirl1'];

function monoTakes(bank, names, seconds) {
  const file = readFileSync(new URL('../sfx/' + bank + '.wav', import.meta.url));
  assert.equal(file.toString('ascii', 0, 4), 'RIFF');
  assert.equal(file.toString('ascii', 8, 12), 'WAVE');
  assert.equal(file.readUInt16LE(20), 1);
  assert.equal(file.readUInt16LE(22), 1);
  assert.equal(file.readUInt16LE(34), 16);
  const rate = file.readUInt32LE(24), samples = Math.round(rate * seconds);
  assert.equal(file.length, 44 + names.length * samples * 2);
  const unique = new Set();
  for (const [i, name] of names.entries()) {
    const offset = 44 + i * samples * 2;
    const pcm = file.subarray(offset, offset + samples * 2);
    let peak = 0;
    for (let j = 0; j < pcm.length; j += 2) peak = Math.max(peak, Math.abs(pcm.readInt16LE(j)));
    assert.ok(peak > 10000 && peak < 32767, name);
    assert.equal(pcm.readInt16LE(0), 0, name);
    assert.equal(pcm.readInt16LE(pcm.length - 2), 0, name);
    unique.add(pcm.toString('base64'));
  }
  assert.equal(unique.size, names.length);
  return { rate, pcm: file.subarray(44) };
}

test('each boot and sword take is distinct, with headroom and quiet joins', () => {
  assert.equal(bootNames.length, Object.keys(BOOTS).length * TAKES);
  monoTakes('boots', bootNames, 0.25);
  monoTakes('blades', blades, 0.5);
});

test('the overhead crack lands immediately and the rumble outlasts the first echo', () => {
  const { rate, pcm } = monoTakes('thunder', ['thunder'], 1.85);
  function peak(from, until) {
    let max = 0;
    for (let i = Math.round(from * rate); i < Math.round(until * rate); i++) {
      max = Math.max(max, Math.abs(pcm.readInt16LE(i * 2)));
    }
    return max;
  }
  assert.ok(peak(0, 0.02) > 5000, 'attack within 20 ms');
  assert.ok(peak(0.45, 0.85) > 1500, 'roll beyond the two returns');
  assert.ok(peak(1.7, 1.85) < 500, 'quiet release');
});

test('effects and pipe stops are available from the worker without downloading audio', () => {
  const steps = ['grass', 'wood', 'stone'].flatMap(kind => [0, 1].map(i => 'step_' + kind + i));
  for (const name of [...steps, ...blades, 'thunder', 'pipe40', 'pipe64']) {
    const { ch, loop, f } = bake(name);
    assert.ok(ch.every(data => data.every(Number.isFinite) && data.some(Boolean)), name);
    if (name.startsWith('pipe')) assert.ok(loop && f > 0, name);
  }
});
