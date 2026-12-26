import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOOTS, TAKES, bootNames, footing } from '../js/footsteps.js';
import { bake } from '../js/bake.js';

function floor(platform, B = []) {
  const p = { x: 35, z: -11, r: 12, ...platform };
  const world = {
    lay: { P: [p], B },
    platformAt: (x, z) => Math.hypot(x - p.x, z - p.z) < p.r ? 0 : -1,
  };
  return (u, v, pools) => footing(world, { x: p.x + u, z: p.z + v }, pools);
}

test('a planted boot follows the entire court, the marble round and only the forward avenues', () => {
  const court = floor({ paved: true });
  assert.equal(court(11, 0), 'marble');
  const paths = floor({ avenues: { roads: [[0.6, 0.8]], radius: 3.7, width: 1.95 } });
  assert.equal(paths(-3.6, 0), 'marble');
  assert.equal(paths(6, 8), 'marble');
  assert.equal(paths(-6, -8), 'grass');
  assert.equal(paths(8, 6), 'grass');
  assert.equal(court(0, 0, [{ x: 35, z: -11, r: 1.55 }]), 'water');
  assert.equal(court(0, 1.6, [{ x: 35, z: -11, r: 1.55 }]), 'marble');
});

test('broken flagstones, narrow joints and turf outside a circular dock sound different', () => {
  const tile = x => [[x, -1], [x + 1, -1], [x + 1, 1], [x, 1]];
  const land = floor({ floorRadius: 6, flags: [tile(7), tile(8.12)] });
  assert.equal(land(5.95, 0), 'marble');
  assert.equal(land(6.4, 0), 'grass');
  assert.equal(land(7.5, 0), 'stone');
  assert.equal(land(8.06, 0), 'stone');
  assert.equal(land(7.5, 1.3), 'grass');
});

test('only the span and width of actual timber planks override a stone bridge or landing', () => {
  const planks = { dx: 0.8, dz: -0.6, start: 11.6, end: 18.4, width: 2.15 };
  const deck = floor({ paved: true }, [{ a: 0, planks }]);
  assert.equal(deck(12, -9), 'wood');
  assert.equal(deck(9.44, -7.08), 'wood');
  assert.equal(deck(15.2, -11.4), 'marble');
  assert.equal(deck(13.8, -6.6), 'marble');
  assert.equal(floor({}, [{ a: 0 }])(12, -9), 'marble');
});

test('the boot bank contains one distinct, unclipped mono hit per take with quiet joins', () => {
  const file = readFileSync(new URL('../sfx/boots.wav', import.meta.url));
  assert.equal(file.toString('ascii', 0, 4), 'RIFF');
  assert.equal(file.toString('ascii', 8, 12), 'WAVE');
  assert.equal(file.readUInt16LE(20), 1);
  assert.equal(file.readUInt16LE(22), 1);
  assert.equal(file.readUInt16LE(34), 16);
  const samples = file.readUInt32LE(24) / 4;
  assert.equal(bootNames.length, Object.keys(BOOTS).length * TAKES);
  assert.equal(file.length, 44 + bootNames.length * samples * 2);
  const unique = new Set();
  for (const [i, name] of bootNames.entries()) {
    const offset = 44 + i * samples * 2;
    const pcm = file.subarray(offset, offset + samples * 2);
    let peak = 0;
    for (let j = 0; j < pcm.length; j += 2) peak = Math.max(peak, Math.abs(pcm.readInt16LE(j)));
    assert.ok(peak > 10000 && peak < 32767, name);
    assert.equal(pcm.readInt16LE(0), 0, name);
    assert.equal(pcm.readInt16LE(pcm.length - 2), 0, name);
    unique.add(pcm.toString('base64'));
  }
  assert.equal(unique.size, bootNames.length);
  for (const kind of ['grass', 'wood', 'stone']) {
    for (const i of [0, 1]) assert.ok(bake('step_' + kind + i).ch[0].some(Boolean));
  }
});
