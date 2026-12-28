import test from 'node:test';
import assert from 'node:assert/strict';
import { TALENTS } from '../js/stars.js';
import { fresh } from '../js/saves.js';
import { matchingStars, starReading } from '../js/star_preview.js';
import { TRIAL_BUILDS, trialChoices, trialGear, trialOf } from '../js/trials.js';

test('the star index searches skill names, stats, common spelling and chart state', () => {
  const talents = { root: 1, c1: 1, c3: 1, c5: 1, cK: 1 };
  const search = (search, scope = 'all', arm = '') => matchingStars(talents, { search, scope, arm });
  assert.equal(search('').length, 78);
  assert.equal(search('', 'keys').length, 12);
  assert.equal(search('', 'bright').length, 12);
  assert.deepEqual(search('', 'owned'), ['c1', 'c3', 'c5', 'cK']);
  assert.deepEqual(search('armor'), search('armour'));
  assert.ok(search('double dodge').includes('tK'));
  assert.deepEqual(search('bleed black chain', 'keys'), ['bK2']);
  assert.deepEqual(search('perfect roll', 'keys', 'd'), ['dK2']);
  assert.ok(search("crowd’s roar").includes('wK'));
  assert.deepEqual(search("crowd’s roar"), search("crowd's roar"));
  assert.ok(search('whirlwind', 'bright').includes('t3'));
  assert.equal(search('leap', 'all', 'b').length, 0);
});

test('every keystone quotes the route with the equipped kit and leaves the hero untouched', () => {
  for (const id of ['plain', ...Object.keys(TRIAL_BUILDS)]) {
    const hero = fresh();
    Object.assign(hero, { ...trialChoices(hero, 18, trialOf(id), true), gear: trialGear(id, 24), lvl: 18 });
    const before = structuredClone(hero);
    for (const key of Object.keys(TALENTS)) {
      const text = starReading(hero, key);
      assert.equal(Boolean(text), !!TALENTS[key].key, key);
      assert.doesNotMatch(text, /NaN|undefined|Infinity/);
    }
    assert.deepEqual(hero, before);
  }
});

test('reviews reflect equipment effects on the final skill price and healing', () => {
  const hero = fresh();
  assert.match(starReading(hero, 'bK2'), /20 Umbra/);
  assert.match(starReading(hero, 'bK'), /5% life.*12% life/);
  assert.match(starReading(hero, 'wK2'), /40% life.*20% right away/);
  Object.assign(hero.talents, { bK: 1, d3: 1 });
  hero.gear.gloves = { slot: 'gloves', myth: 'catcher', st: {} };
  assert.match(starReading(hero, 'bK2'), /8% life/);
  assert.match(starReading(hero, 'wK2'), /52% life.*26% right away/);
  hero.gear.gloves.myth = 'oath';
  assert.match(starReading(hero, 'wK2'), /Broken Oath/);
});
