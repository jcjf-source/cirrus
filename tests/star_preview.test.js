import test from 'node:test';
import assert from 'node:assert/strict';
import { TALENTS } from '../js/stars.js';
import { fresh } from '../js/saves.js';
import { selectClass } from '../js/data.js';
import { ARTS } from '../js/paths.js';
import { abilityName } from '../js/action_bar.js';
import { matchingStars, starReading } from '../js/star_preview.js';
import { TRIAL_BUILDS, trialChoices, trialGear, trialOf } from '../js/trials.js';

test('the star index searches skill names, stats, common spelling and chart state', () => {
  const talents = { root: 1, c1: 1, c3: 1, c5: 1, cK: 1 };
  const search = (search, scope = 'all', arm = '') => matchingStars(talents, { search, scope, arm });
  assert.equal(search('').length, 312);
  assert.equal(search('', 'keys').length, 12);
  assert.equal(search('', 'bright').length, 48);
  assert.equal(search('', 'crowns').length, 6);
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
      assert.equal(Boolean(text), !!(TALENTS[key].key || TALENTS[key].crown), key);
      assert.doesNotMatch(text, /NaN|undefined|Infinity/);
    }
    assert.deepEqual(hero, before);
  }
});

test('all eighteen crowns quote the active skill, including all twenty-four replacement techniques', t => {
  t.after(() => selectClass());
  for (const [job, arts] of Object.entries(ARTS)) {
    const hero = fresh(job);
    selectClass(hero);
    const crowns = matchingStars(hero.talents, { scope: 'crowns' });
    assert.equal(crowns.length, 6);
    for (const key of crowns) {
      const slot = TALENTS[key].slot;
      const read = name => {
        const before = structuredClone(hero);
        const text = starReading(hero, key);
        assert.equal(text.split(' · ')[0], name);
        assert.match(text, /cooldown/);
        assert.doesNotMatch(text, /NaN|undefined|Infinity|Free \+/);
        assert.deepEqual(hero, before);
        return text;
      };
      const base = read(abilityName(hero, slot));
      if (job === 'huntsman' && key === 'cC') assert.match(base, /One arrow averages \d+\. Two or more average \d+ each/);
      if (job === 'huntsman' && key === 'wC') assert.match(base, /s of Focus/);
      if (job === 'penitent' && key === 'dC') assert.match(base, / · 1 ivory soul · /);
      if (job === 'gladiator' && key === 'tC') assert.match(base, /Umbra per second/);
      for (const [id, art] of Object.entries(arts)) {
        if (art.slot !== slot) continue;
        hero.mods[slot] = id;
        read(art.name);
        delete hero.mods[slot];
      }
    }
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
