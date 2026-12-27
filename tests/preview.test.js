import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { localArt, preview } from '../tools/shelf-preview.mjs';
import { RIGS, rigOf } from '../js/localrig.js';

const source = readFileSync(new URL('../js/locals.js', import.meta.url), 'utf8');
test('preview serves the local renderer, fonts and effects while keeping saves private', async t => {
  const server = preview();
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}/`;
  for (const [url, mime] of [
    ['js/vendor/three.module.min.js?v=local', 'text/javascript'],
    ['art/fonts/gowun-batang-latin-700-normal.woff2', 'font/woff2'],
    ['sfx/boots.wav?v=local', 'audio/wav'],
    ['music/cathedral.mp3', 'audio/mpeg'],
  ]) {
    const r = await fetch(base + url, { method: 'HEAD' });
    assert.equal(r.status, 200, url);
    assert.equal(r.headers.get('content-type'), mime);
  }
  assert.equal((await fetch(base + 'tests/playtest-v2.json', { method: 'HEAD' })).status, 404);
});

test('only the sixteen released locals and the nine who go everywhere can be previewed with the gameplay rig', () => {
  const files = localArt(source, () => true);
  assert.equal(files.length, 64);
  assert.deepEqual(Object.keys(RIGS).sort(), ['banquet', 'bellbearer', 'candle', 'cherub', 'choir', 'gardener', 'gleaner', 'graft', 'hart', 'imp', 'keeper', 'lampthief', 'mason', 'maw', 'page', 'porter', 'prefect', 'runner', 'sentinel', 'seraph', 'solarius', 'stall', 'usher', 'votary', 'waxknight', 'weaver', 'wickrunner']);
  assert.ok(rigOf('graft').BONES.cradle >= 0 && rigOf('cherub').BONES.pear >= 0);
  for (const name of files) {
    assert.deepEqual(localArt(source, path => path !== name), []);
  }
});

test('a newer creature loader is ignored even if every file exists', () => {
  assert.deepEqual(localArt(source + "\nimport('./mesh/foe_stranger.js');", () => true), []);
  assert.deepEqual(localArt('', () => true), []);
});
