import test from 'node:test';
import assert from 'node:assert/strict';
import { newAccount, decode } from '../js/saves.js';
import { makeItem } from '../js/items.js';
import { buildAt, copyBuild, planBuild, rememberBuild, wearingBuild } from '../js/loadouts.js';
import { draftSection } from '../js/build_sections.js';
import { starPlan } from '../js/stars.js';
import { chooseFragment } from '../js/fragments.js';

function setup() {
  const crew = newAccount(), hero = crew.heroes[0], chart = crew.chart;
  chart.fragments.push('verse');
  chart.eclipses.push('verse');
  Object.assign(hero, {
    lvl: 21, pts: 18, talents: { root: 1, c1: 1, c3: 1, c5: 1 },
    socket: { id: 'verse', skill: 'leap', eclipse: true },
    mods: { leap: 'twice', whirl: 'grind' },
  });
  const sword = hero.gear.sword = makeItem(17, 2, 'sword');
  const build = rememberBuild(hero, 2, 'Night watch');
  const copy = copyBuild(hero, build, 4, 'Old watch');
  hero.parcel.push(sword);
  hero.gear = { sword: makeItem(20, 2, 'sword'), boots: makeItem(20, 2, 'boots') };
  hero.pts = 20;
  hero.talents = { root: 1, t1: 1 };
  hero.mods = { leap: null };
  hero.socket = null;
  return { crew, hero, chart, build, copy, sword };
}

for (const part of ['stars', 'gear', 'skills']) {
  test('replacing only ' + part + ' preserves every other choice, name, item location and copy', () => {
    const { crew, hero, chart, build, copy, sword } = setup();
    const before = structuredClone(hero);
    const plan = draftSection(hero, chart, build, part, true);
    assert.ok(plan.changed());
    assert.deepEqual(hero, before);
    const result = plan.save(hero, chart);
    assert.ok(result.build, result.reason);
    assert.equal(result.build.name, build.name);
    assert.equal(result.build.index, build.index);
    for (const key of ['gear', 'stars', 'skills']) {
      assert.equal(wearingBuild(hero, result.build, key), key === part);
    }
    assert.equal(buildAt(hero, 4), copy);
    assert.equal(hero.parcel[0], sword);
    assert.deepEqual({ ...hero, builds: before.builds }, before);
    assert.ok(plan.save(hero, chart).reason);
    const loaded = decode(JSON.stringify(crew)).heroes[0];
    assert.deepEqual(buildAt(loaded, 2), result.build);
    assert.deepEqual(buildAt(loaded, 4), copy);
    assert.equal(draftSection(hero, chart, result.build, part, true).changed(), false);
  });
}

test('a route, refund and undo can all be tried with a saved outfit, without changing the hero', () => {
  const { hero, chart, build, sword } = setup();
  const before = structuredClone(hero);
  const plan = draftSection(hero, chart, build, 'stars');
  const h = plan.draft;
  assert.equal(h.gear.sword, sword);
  assert.equal(h.pts, 18);
  assert.deepEqual(h.mods, build.mods);
  assert.notEqual(h.mods, build.mods);
  assert.equal(plan.changed(), false);
  const refund = starPlan(h, 'reset');
  assert.ok(refund.apply(h));
  assert.equal(h.pts, 21);
  assert.ok(refund.undo(h));
  assert.equal(plan.changed(), false);
  assert.ok(starPlan(h, 'route', 'wK2').apply(h));
  assert.ok(plan.changed());
  assert.deepEqual(hero, before);
  const next = plan.save(hero, chart).build;
  assert.ok(next.stars.includes('wK2'));
  assert.deepEqual(next.gear, build.gear);
  assert.deepEqual(next.socket, build.socket);
  assert.deepEqual({ ...hero, builds: before.builds }, before);
  assert.equal(planBuild(hero, chart, next).change.pts, h.pts);
});

test('saved forms and a socket move together without writing through to the active choices', () => {
  const { hero, chart, build } = setup();
  const before = structuredClone(hero);
  const plan = draftSection(hero, chart, build, 'skills');
  const h = plan.draft;
  h.mods.leap = null;
  assert.ok(chooseFragment(h, chart, 'verse', 'fissure', false));
  assert.deepEqual(hero, before);
  const next = plan.save(hero, chart).build;
  assert.deepEqual(next.mods, { whirl: 'grind' });
  assert.deepEqual(next.socket, { id: 'verse', skill: 'fissure', eclipse: false });
  assert.deepEqual(next.stars, build.stars);
  h.socket.skill = 'leap';
  assert.equal(next.socket.skill, 'fissure');
  assert.deepEqual(hero, { ...before, builds: [next, before.builds[1]] });
});

test('stale slots, point totals, disconnected stars, locked faces and ambiguous gear are rejected', () => {
  for (const alter of [
    ({ hero }) => { hero.pts++; },
    ({ hero }) => { hero.builds[0] = structuredClone(hero.builds[0]); },
    ({ hero }) => { hero.gear.sword.temper++; },
    ({ build }) => { build.name = 'Different'; },
    ({ plan }) => { plan.draft.talents = { root: 1, wK: 1 }; },
    ({ plan }) => { plan.draft.pts = 22; },
  ]) {
    const args = setup(), { hero, chart, build } = args;
    const plan = draftSection(hero, chart, build, 'stars', true);
    alter({ ...args, plan });
    const before = structuredClone(hero);
    assert.ok(plan.save(hero, chart).reason);
    assert.deepEqual(hero, before);
  }
  const { hero, chart, build } = setup();
  const edit = draftSection(hero, chart, build, 'skills');
  delete edit.draft.mods.leap;
  assert.ok(edit.save(hero, { ...chart, eclipses: [] }).reason);
  hero.bag.push(structuredClone(hero.gear.sword));
  assert.match(draftSection(hero, chart, build, 'gear', true).reason, /Two pieces/);
  assert.ok(draftSection(hero, chart, build, 'stars', true).save(hero, chart).build);
});

test('an unavailable sword cannot block saving a connected chart or changing forms', () => {
  const { hero, chart, build } = setup();
  hero.parcel.length = 0;
  const edit = draftSection(hero, chart, build, 'stars');
  assert.match(edit.note, /current gear/);
  assert.equal(edit.draft.gear.sword, hero.gear.sword);
  assert.ok(starPlan(edit.draft, 'route', 'tK').apply(edit.draft));
  const result = edit.save(hero, chart);
  assert.ok(result.build.stars.includes('tK'));
  assert.deepEqual(result.build.gear, build.gear);
  assert.ok(draftSection(hero, chart, result.build, 'skills', true).save(hero, chart).build);
  assert.ok(draftSection(hero, chart, result.build, 'skills').reason);
  assert.ok(draftSection(hero, chart, buildAt(hero, 2), 'all').reason);
});
