import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { readSetup } from '../js/lab_exchange.js';
import { labOutfit, labSheet } from '../js/lab_model.js';
import { lessonFor } from '../js/lab_lessons.js';
import { PATH_SETS, wornCount } from '../js/set_catalogue.js';

function examples(folder) {
  const dir = new URL('../docs/playtest/' + folder + '/', import.meta.url);
  return readdirSync(dir).filter(name => name.endsWith('.json')).map(name => {
    const trial = readSetup(readFileSync(new URL(name, dir), 'utf8'));
    assert.ok(trial, 'Sandbox rejected ' + name);
    return trial.setup;
  });
}

test('the downloadable drills match the in-game lesson for every path set', () => {
  const drills = examples('01 Learn the sets');
  assert.equal(drills.length, PATH_SETS.length);
  const remaining = new Set(PATH_SETS.map(s => s.id));
  for (const setup of drills) {
    const { id } = labOutfit(setup.build);
    assert.ok(remaining.delete(id), id);
    assert.deepEqual(setup, lessonFor(id).setup);
  }
  assert.equal(remaining.size, 0);
});

test('the Pascal pairs reverse the four-piece bonus under identical conditions', () => {
  const pairs = Object.groupBy(examples('02 Compare against Pascal'), s => s.build.path);
  const paths = new Set(PATH_SETS.map(s => s.path));
  assert.deepEqual(new Set(Object.keys(pairs)), paths);
  for (const path of paths) {
    const pair = pairs[path];
    assert.equal(pair.length, 2);
    const [a, b] = pair.map(({ build: { recipes, ...hero }, target, rules }) => ({ hero, target, rules }));
    assert.deepEqual(a, b);
    assert.equal(a.target.type, 'boss');
    assert.equal(a.target.boss, 'pascal');
    const sets = PATH_SETS.filter(s => s.path === path);
    const counts = pair.map(({ build }) => {
      const { hero } = labSheet(build);
      return sets.map(s => wornCount(hero.gear, s));
    });
    assert.deepEqual(counts.sort(), [[3, 4], [4, 3]]);
  }
});

test('the level 200 example preserves the edited Marksman weapon and full chart', () => {
  const trials = examples('03 Level 200');
  assert.equal(trials.length, 1);
  const { build } = trials[0];
  const { hero } = labSheet(build);
  assert.equal(build.path, 'marksman');
  assert.equal(hero.lvl, 200);
  assert.equal(Object.keys(hero.talents).length - 1, 200);
  const { il, temper, rolls } = build.recipes.sword;
  assert.deepEqual([il, temper, rolls.min, rolls.max], [161, 6, 0, 100]);
});
