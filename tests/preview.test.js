import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { localArt } from '../tools/shelf-preview.mjs';
import { RIGS, rigOf } from '../js/localrig.js';

const source = readFileSync(new URL('../js/locals.js', import.meta.url), 'utf8');
test('only the sixteen released locals can be previewed with the gameplay rig', () => {
  const files = localArt(source, () => true);
  assert.equal(files.length, 38);
  assert.deepEqual(Object.keys(RIGS).sort(), ['banquet', 'cherub', 'gardener', 'gleaner', 'graft', 'imp', 'keeper', 'lampthief', 'mason', 'maw', 'page', 'porter', 'prefect', 'runner', 'stall', 'usher', 'waxknight', 'wickrunner']);
  assert.ok(rigOf('graft').BONES.cradle >= 0 && rigOf('cherub').BONES.pear >= 0);
  for (const name of files) {
    assert.deepEqual(localArt(source, path => path !== name), []);
  }
});

test('a newer creature loader is ignored even if every file exists', () => {
  assert.deepEqual(localArt(source + "\nimport('./mesh/foe_stranger.js');", () => true), []);
  assert.deepEqual(localArt('', () => true), []);
});
