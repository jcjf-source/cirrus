import test from 'node:test';
import assert from 'node:assert/strict';
import { awaitScenery, sceneryBundle } from '../js/scenery_load.js';

function pending() {
  let resolve, reject;
  const file = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { file, resolve, reject };
}

test('the world observes individual scenery files even if the cast requested them first', async () => {
  const mesh = pending(), colour = pending(), slope = pending();
  let prepared = 0;
  const stand = sceneryBundle([mesh.file, colour.file, slope.file], parts => {
    prepared++;
    return parts.join(' ');
  });
  const cast = awaitScenery([stand]);
  const statues = sceneryBundle([stand, stand], parts => parts[0]);
  const progress = [];
  const world = awaitScenery([false, statues, stand], (done, total) => progress.push([done, total]));
  assert.deepEqual(progress, []);
  colour.resolve('colour');
  await colour.file;
  assert.deepEqual(progress, [[1, 3]]);
  slope.resolve('slope');
  await slope.file;
  assert.deepEqual(progress.at(-1), [2, 3]);
  assert.equal(prepared, 0);
  mesh.resolve('mesh');
  assert.deepEqual(await world, [false, 'mesh colour slope', 'mesh colour slope']);
  assert.deepEqual(await cast, ['mesh colour slope']);
  assert.equal(prepared, 1);
  assert.deepEqual(progress, [[1, 3], [2, 3], [3, 3]]);
});

test('a fallback can build immediately and late artwork cannot rewind progress', async () => {
  const missing = pending(), late = pending();
  const ship = sceneryBundle([missing.file, late.file], () => true, () => false);
  const progress = [];
  const world = awaitScenery([ship], (done, total) => progress.push([done, total]));
  missing.reject(new Error('texture unavailable'));
  assert.deepEqual(await world, [false]);
  assert.deepEqual(progress, [[1, 2]]);
  late.resolve('texture');
  await late.file;
  assert.deepEqual(progress, [[1, 2]]);
});

test('cached files count on a new visit and genuine build errors still propagate', async () => {
  const ship = sceneryBundle([Promise.resolve('paint'), Promise.resolve('slope')], () => true);
  await ship;
  const progress = [];
  assert.deepEqual(await awaitScenery([ship], (done, total) => progress.push([done, total])), [true]);
  assert.deepEqual(progress, [[1, 2], [2, 2]]);
  const bad = sceneryBundle([], () => { throw new Error('invalid geometry'); });
  await assert.rejects(awaitScenery([bad], () => {}), /invalid geometry/);
});
