import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MENU_BANKS, VICTORY_CUES, CHAMPION_CUES, RITUAL_CUES, NIGHT_CUES, GREATSWORD, HURT, hitSound, landingSound, mix } from '../js/audio.js';
import { ISLAND_CUES } from '../js/ambience.js';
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

function monoTakes(bank, names, seconds, { min = 10000, max = 32767, onset = 0 } = {}) {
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
    assert.ok(peak > min && peak < max, name);
    assert.ok(Math.abs(pcm.readInt16LE(0)) <= onset, name);
    assert.equal(pcm.readInt16LE(pcm.length - 2), 0, name);
    unique.add(pcm.toString('base64'));
  }
  assert.equal(unique.size, names.length);
  return { rate, pcm: file.subarray(44) };
}

test('the first session starts at 25% overall, with music at 50% and effects at 25%', () => {
  assert.deepEqual(mix(), { on: true, all: 25, music: 50, fx: 25 });
});

test('menu recordings have six distinct half-second cues with headroom and silent tails', () => {
  assert.deepEqual(Object.keys(MENU_BANKS.armoury), ['inspect', 'lock', 'unlock', 'hold', 'claim', 'page']);
  assert.deepEqual(Object.keys(MENU_BANKS.charts), ['destination', 'carry', 'relight', 'star', 'socket', 'unsocket']);
  assert.deepEqual(Object.keys(MENU_BANKS.craft), ['focusstar', 'refundstars', 'shape', 'unshape', 'savebuild', 'wearbuild']);
  assert.deepEqual(Object.keys(MENU_BANKS.workshop), ['pickup', 'prize', 'salvage', 'remember', 'graft', 'imprint']);
  for (const [bank, cues] of Object.entries(MENU_BANKS)) {
    const names = Object.keys(cues);
    assert.equal(names.length, 6);
    const { rate, pcm } = monoTakes(bank, names, 0.5, { min: 4000, max: 16500, onset: 128 });
    assert.equal(rate, 24000);
    for (const [i, name] of names.entries()) {
      const end = (i + 1) * rate;
      assert.ok(pcm.subarray(end - 480, end).every(sample => sample === 0), name);
      assert.ok(cues[name] > 0 && cues[name] <= 1.5, name);
    }
  }
});

test('combat, reward and island recordings have distinct takes, headroom and quiet joins', () => {
  const names = Object.keys(VICTORY_CUES), places = Object.keys(ISLAND_CUES), traits = Object.keys(CHAMPION_CUES);
  assert.deepEqual(traits, ['fuse', 'volley', 'crystal', 'seal']);
  assert.deepEqual(names, ['guardbreak', 'execution', 'laurel', 'setdrop', 'mythdrop', 'medal']);
  assert.deepEqual(places, ['fountain', 'leaves', 'wick', 'arch', 'timber', 'gust']);
  const rituals = Object.keys(RITUAL_CUES);
  assert.deepEqual(rituals, ['flint', 'kindle', 'snuff', 'bronze', 'pendulum', 'latch']);
  const night = Object.keys(NIGHT_CUES);
  assert.deepEqual(night, ['fireTrail', 'meltWax', 'ironCap', 'paperGale', 'batonSnap', 'clapperHit', 'paneBreak', 'shutterStop']);
  for (const [file, cues, span] of [['victory', names, 0.5], ['champions', traits, 0.5],
    ['islands', places, 2], ['rituals', rituals, 0.5], ['night-courts', night, 0.75]]) {
    const { rate, pcm } = monoTakes(file, cues, span, { min: 4000, max: 16424 });
    assert.equal(rate, 24000);
    for (const [i, name] of cues.entries()) {
      const end = (i + 1) * rate * 2 * span;
      assert.ok(pcm.subarray(end - 480, end).every(b => !b), name);
      if (span === 2) assert.ok(pcm.subarray(end - rate * 4, end - rate * 4 + 960).every(b => !b), name);
    }
  }
  assert.equal(landingSound({ rarity: 2 }), 'loot');
  assert.equal(landingSound({ rarity: 2, champion: 'votary' }), 'laurel');
  assert.equal(landingSound({ rarity: 2, champion: 'hart', set: 'storm' }), 'setdrop');
  assert.equal(landingSound({ rarity: 3, champion: 'keeper' }), 'mythdrop');
});

test('each boot and sword take is distinct, with headroom and quiet joins', () => {
  assert.equal(bootNames.length, Object.keys(BOOTS).length * TAKES);
  monoTakes('boots', bootNames, 0.25);
  monoTakes('blades', blades, 0.5);
});

test('only direct blade and Whirlwind hits use the new contacts and critical hits keep their signal', () => {
  const cases = [[{ sw: 1 }, 'hit_blade'], [{ sw: 1.75 }, 'hit_blade'], [{ src: 'whirl' }, 'hit_spin'],
    [{ src: 'fissure' }, 'hit'], [{ src: 'execute' }, 'hit'], [{}, 'hit']];
  for (const [options, name] of cases) {
    assert.equal(hitSound(false, options), name);
    assert.equal(hitSound(true, options), 'crit');
  }
});

test('incoming hits have immediate, distinct impacts and the low-life pulse has two beats, even offline', () => {
  assert.equal(HURT.length, 3);
  const cues = [...HURT, 'heart'];
  const { rate, pcm } = monoTakes('wounds', cues, 0.5);
  assert.equal(rate, 24000);
  const backups = new Set();
  for (const [i, name] of cues.entries()) {
    const { sr, ch: [backup] } = bake(name);
    backups.add(Buffer.from(backup.buffer).toString('base64'));
    const slot = pcm.subarray(i * rate, (i + 1) * rate);
    assert.ok(slot.subarray(-480).every(x => !x), name);
    const samples = Float32Array.from({ length: rate / 2 }, (_, j) => slot.readInt16LE(j * 2) / 32768);
    for (const [hz, x] of [[rate, samples], [sr, backup]]) {
      const peak = (from, to) => Math.max(...x.subarray(Math.round(from * hz), Math.round(to * hz)).map(Math.abs));
      assert.ok(x.every(Number.isFinite) && peak(0, 0.5) < 0.95, name);
      if (name === 'heart') {
        assert.ok(peak(0, 0.1) > 0.2 && peak(0.18, 0.28) > 0.1, name);
        assert.ok(peak(0.13, 0.16) < 0.05, 'space between beats');
      } else {
        assert.ok(peak(0, 0.02) > 0.3, name);
        assert.ok(peak(0.28, 0.35) < 0.05, 'fades before the next possible hit');
      }
    }
  }
  assert.equal(backups.size, cues.length);
});

test('the greatsword keeps its low end and each spin clears before the next normal strike', () => {
  assert.deepEqual(GREATSWORD, ['cut0', 'cut1', 'cut2', 'spin0', 'spin1', 'bite0', 'bite1', 'slice']);
  const { rate, pcm } = monoTakes('greatsword', GREATSWORD, 0.5);
  assert.equal(rate, 24000);
  const alpha = 1 - Math.exp(-2 * Math.PI * 145 / rate);
  for (const [i, name] of GREATSWORD.entries()) {
    const slot = pcm.subarray(i * rate, (i + 1) * rate);
    assert.ok(slot.subarray(-480).every(x => !x), name);
    let low = 0, bass = 0, all = 0, tail = 0;
    for (let j = 0; j < slot.length; j += 2) {
      const x = slot.readInt16LE(j);
      low += alpha * (x - low);
      bass += low * low;
      all += x * x;
      if (j >= 0.23 * rate * 2) tail += x * x;
    }
    // A low-pass check catches a treble-only replacement without pinning the pitch.
    if (i < 3) assert.ok(bass > 0.54 * all && bass < 0.85 * all, name);
    else if (name.startsWith('spin') || name === 'slice') assert.ok(tail < all * 0.001, name);
    if (i >= 5) assert.ok(slot.subarray(0, 0.02 * rate * 2).some(x => x), name);
  }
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
