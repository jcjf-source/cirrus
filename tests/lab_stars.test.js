import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import '../js/audio.js';
import * as D from '../js/data.js';
import { SIGNATURES } from '../js/spoils.js';
import { fresh } from '../js/saves.js';
import { PATHS, pathId, pathRank } from '../js/paths.js';
import { labBuild, labSheet } from '../js/lab_model.js';
import { suggestedRoute } from '../js/star_guides.js';

// The regular star panel imports the world renderer's noise textures.
const context = new Proxy({}, { get(_, key) {
  return key === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8Array(w * h * 4) }) : () => context;
} });
const prior = globalThis.document;
globalThis.document = { createElement: () => ({ getContext: () => context }) };
const { labStarDraft } = await import('../js/lab_stars.js');
if (prior) globalThis.document = prior;
else delete globalThis.document;
afterEach(() => D.selectClass());

const sheet = (live, path, level, stars = []) => labSheet(labBuild({ path, level, stars }, live), live).hero;
const books = () => [D.SKILLS, D.TALENTS, D.ARMS, D.SLOTS, D.BASES, D.SETS, SIGNATURES];
function connected(order) {
  const seen = new Set(['root']);
  for (const id of order) {
    assert.ok(!seen.has(id) && D.starNear(id).some(k => seen.has(k)), id);
    seen.add(id);
  }
}

test('lab suggestions respect each class, path and exact point budget through level 200', () => {
  const live = fresh('huntsman');
  D.selectClass(live);
  const original = books();
  for (const paths of Object.values(PATHS)) for (const path of Object.keys(paths)) {
    for (const level of [1, 8, 40, 73, 200]) {
      const hero = sheet(live, path, level);
      const { g, read, suggest, order } = labStarDraft(hero, live);
      assert.equal(pathId(g.s), path);
      assert.equal(g.s.pts, level);
      read(() => {
        assert.equal(D.SKILLS, D.skillsFor(hero));
        assert.equal(D.SETS, D.setsFor(hero));
        assert.ok(g.applyStarPlan(suggest()));
        assert.equal(D.SKILLS, D.skillsFor(hero));
      });
      assert.equal(g.s.pts, 0);
      assert.equal(suggest(), null);
      assert.deepEqual(order(), suggestedRoute(path).slice(0, level));
      connected(order());
      assert.equal(pathRank(g.s), pathRank(sheet(live, path, level, order())));
      assert.equal(hero.pts, level);
      books().forEach((book, i) => assert.equal(book, original[i]));
    }
  }
});

test('manual routes, suggestion, refund, reset and undo affect only the inner chart', () => {
  const live = fresh('gladiator');
  D.selectClass(live);
  const hero = sheet(live, 'martyr', 40, ['t1']);
  hero.starPlans = { martyr: { level: 40, stars: ['c1'] } };
  const snapshot = structuredClone([live, hero]), original = books();
  const { g, order, suggest, read } = labStarDraft(hero, live);
  assert.equal(g.s.starPlans, undefined);
  g.s.mods.fissure = '';
  g.s.gear.sword.name = 'Draft';
  assert.ok(g.canChart('d1'));
  assert.ok(!g.canChart('wC'));
  const route = read(() => D.starPlan(g.s, 'route', 'dC', true));
  assert.ok(g.applyStarPlan(route));
  assert.equal(g.applyStarPlan(route), false);
  const manual = order();
  assert.equal(manual.at(-1), 'dC');
  assert.equal(manual[0], 't1');
  const fill = suggest();
  assert.ok(g.applyStarPlan(fill));
  assert.deepEqual(order().slice(0, manual.length), manual);
  assert.equal(order().length, 40);
  connected(order());
  assert.ok(g.applyStarPlan(fill, true));
  assert.equal(g.applyStarPlan(fill, true), false);
  assert.deepEqual(order(), manual);
  const refund = D.starPlan(g.s, 'refund', 'd1');
  assert.ok(g.applyStarPlan(refund));
  assert.deepEqual(order(), ['t1']);
  assert.ok(g.applyStarPlan(refund, true));
  const reset = D.starPlan(g.s, 'reset');
  assert.ok(g.applyStarPlan(reset));
  assert.deepEqual(order(), []);
  assert.equal(g.s.pts, 40);
  assert.ok(g.applyStarPlan(reset, true));
  assert.deepEqual(order(), manual);
  assert.throws(() => read(() => { throw Error('preview failed'); }), /preview failed/);
  books().forEach((book, i) => assert.equal(book, original[i]));
  assert.deepEqual([live, hero], snapshot);
});

test('a full level one chart can trade its only star and cannot spend an extra point', () => {
  const live = fresh('penitent');
  D.selectClass(live);
  const hero = sheet(live, 'gaoler', 1, ['c1']);
  const { g, read, order } = labStarDraft(hero, live);
  assert.equal(g.applyStarPlan(D.starPlan(g.s, 'route', 'd1')), false);
  const swap = read(() => D.tradeStars(g.s, 'd1', ['c1']));
  assert.equal(swap.apply(hero), false);
  assert.ok(g.applyStarPlan(swap));
  assert.deepEqual(order(), ['d1']);
  assert.equal(g.s.pts, 0);
  assert.ok(g.applyStarPlan(swap, true));
  assert.deepEqual(order(), ['c1']);
});

test('a shorter preview uses a connected prefix and rejects invalid levels or disconnected stars', () => {
  const live = fresh('penitent');
  D.selectClass(live);
  const hero = sheet(live, 'bloodletter', 2);
  hero.talents = { root: 1, c5: 1, c3: 1, c1: 1 };
  const { order, g } = labStarDraft(hero, live);
  assert.deepEqual(order(), ['c1', 'c3']);
  assert.equal(g.s.pts, 0);
  for (const lvl of [0, 1.1, 201, NaN]) assert.throws(() => labStarDraft({ ...hero, lvl }, live), RangeError);
  delete hero.talents.c1;
  assert.throws(() => labStarDraft(hero, live), RangeError);
  assert.equal(D.SKILLS, D.skillsFor(live));
});
