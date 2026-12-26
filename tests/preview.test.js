import test from 'node:test';
import assert from 'node:assert/strict';
import { localArt } from '../tools/shelf-preview.mjs';

test('the five painted locals can be previewed without future Orchard rigs', () => {
  const files = localArt("import { rigOf } from './localrig.js';", () => true);
  assert.equal(files.length, 12);
  assert.ok(files.includes('js/mesh/foe_gardener.js'));
  assert.ok(files.includes('art/foe/runner.webp'));
  assert.deepEqual(localArt('', name => name !== 'art/foe/gardener.webp'), []);
});

test('an unfinished creature cannot replace the working enemy loader', () => {
  const source = `import { Creature } from './creature.js';
    const load = () => Promise.all([import('./mesh/foe_maw.js'), import('./local_maw.js')]);`;
  const files = localArt(source, () => true);
  for (const file of ['js/creature.js', 'js/mesh/foe_maw.js', 'js/local_maw.js', 'art/foe/maw.webp']) {
    assert.ok(files.includes(file));
    assert.deepEqual(localArt(source, name => name !== file), []);
  }
  assert.ok(!files.includes('js/local_cherub.js'));
});
