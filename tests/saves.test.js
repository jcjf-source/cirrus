import test from 'node:test';
import assert from 'node:assert/strict';
import { SAVE, LEGACY, loadAccount, mergeAccount, newAccount, fresh, decode } from '../js/saves.js';
import { SETS, MYTHICS, makeItem, raiseItem, rerollAffix, statsOf } from '../js/data.js';
import { NODES, record } from '../js/atlas.js';

// Shape captured from the original game on its first departure.
const original = {
  v: 1, lvl: 1, xp: 0, pts: 1, shards: 0,
  gear: { sword: { id: 287857021, slot: 'sword', base: 0, rarity: 0, il: 1, st: {}, temper: 0,
    name: 'Condemned Man’s Slab', dmg: [9, 13] } },
  bag: [], talents: { root: 1 }, mods: {}, tier: 0, seed: 11, pal: 'halcyon', omens: [],
  isle: 'Halcyon Steps', kills: 0, first: true, clears: 0, tips: {}, boss: 'aurelienne',
  faced: [], dry: { r: 0, m: 0 }, codex: {}, sift: 0, realm: 0, route: 4, goal: 0, done: [], best: 0,
};
const roundtrip = (a) => decode(JSON.stringify(a));

test('the original browser save migrates without writing back to the old key', () => {
  const store = new Map([[LEGACY, JSON.stringify(original)]]);
  const storage = { getItem: (key) => store.get(key) ?? null };
  const a = loadAccount(storage);
  assert.equal(a.v, 2);
  assert.equal(a.heroes[0].node, 'shelf.arrival');
  assert.deepEqual(a.heroes[0].gear, original.gear);
  assert.deepEqual(a.chart.records, {});
  record(a.chart, a.heroes[0]);
  assert.equal(store.get(LEGACY), JSON.stringify(original));
  store.set(SAVE, JSON.stringify(a));
  assert.deepEqual(loadAccount(storage), a);
  store.set(SAVE, '{broken');
  assert.throws(() => loadAccount(storage));
  assert.equal(store.get(SAVE), '{broken');
});

test('four and five realm saves keep the correct realm, boss, inventory, stars and modifiers', () => {
  for (const [route, realm, expected] of [[4, 1, 'lamps'], [undefined, 1, 'orchards'], [5, 3, 'stair'], [4, 3, 'unsetting']]) {
    const old = { ...original, first: false, realm, route, tier: 8, best: 10, lvl: 22, xp: 4.5,
      boss: 'duel', faced: ['lamp', 'duel'], shards: 225, clears: 6, goal: 2, done: ['shelf'],
      talents: { root: 1, c1: 1 }, bag: [makeItem(12, 2), makeItem(12, 3)], mods: { fissure: 'fork' } };
    const a = roundtrip(old), hero = a.heroes[0];
    assert.equal(hero.realm, expected);
    assert.equal(a.chart.records[expected + '.arrival'], 1);
    assert.equal(a.chart.records['shelf.ruler'], 1);
    assert.deepEqual(a.chart.fragments, ['verse']);
    for (const k of ['lvl','tier','best','shards','xp','gear','talents','bag','mods','boss','faced']) assert.deepEqual(hero[k], old[k]);
    assert.deepEqual(roundtrip(a), a);
  }
});

test('every generated mythic, set piece and reforged item can be read again', () => {
  const a = newAccount(), hero = a.heroes[0];
  for (const m of MYTHICS) hero.bag.push(makeItem(8, 3, null, m));
  for (const set of SETS) {
    for (const piece of set.pieces) {
      const it = makeItem(1, 2, null, null, piece);
      rerollAffix(it, Object.keys(it.st)[0]);
      raiseItem(it, 19);
      hero.parcel.push(it);
    }
  }
  for (let rarity = 0; rarity < 4; rarity++) hero.bag.push(makeItem(20, rarity));
  assert.deepEqual(roundtrip(a), a);
  assert.ok(Number.isFinite(statsOf(hero.gear, hero.talents, hero.lvl).life));
});

test('creating and importing heroes preserves existing progress and merges the best discoveries', () => {
  const a = newAccount(), b = newAccount();
  a.heroes.push(fresh());
  a.heroes[0].gear.sword.temper = 3;
  assert.equal(a.heroes[1].gear.sword.temper, 0);
  a.chart.records['shelf.a'] = 6;
  a.chart.fragments.push('ash');
  b.chart.records['shelf.a'] = 2;
  b.chart.records['shelf.b'] = 3;
  b.chart.fragments.push('verse', 'ash');
  b.chart.eclipses.push('verse');
  b.heroes[0].socket = { skill: 'fissure', id: 'verse', eclipse: true };
  b.chart.bound = true;
  const c = mergeAccount(a, roundtrip(b));
  assert.equal(c.active, 2);
  assert.deepEqual(c.heroes.slice(0,2), a.heroes);
  assert.deepEqual(c.chart.records, { 'shelf.a': 6, 'shelf.b': 3 });
  assert.equal(c.chart.bound, true);
  assert.deepEqual(c.chart.fragments, ['ash','verse']);
  assert.deepEqual(a.chart.fragments, ['ash']);
  assert.deepEqual(roundtrip(c), c);
});

test('reject malformed imports before touching an existing crew', () => {
  for (const mutate of [
    (a) => a.v = 3,
    (a) => a.active = 5,
    (a) => a.chart.records.unknown = 2,
    (a) => a.chart.hunts.push('shelf.watch'),
    (a, s) => s.pal = 'unknown',
    (a, s) => s.gear.sword.base = 9999,
    (a, s) => s.gear.sword.name = '<svg>',
    (a, s) => s.faced.push('unknown'),
    (a, s) => s.socket = { skill: 'roar', id: 'verse', eclipse: false },
    (a, s) => s.mods.fissure = 'unknown',
    (a, s) => s.node = 'shelf.hunt',
    (a, s) => Object.assign(s, { first: false, realm: 'lamps', node: 'lamps.descent', boss: 'lamp', length: 0 }),
  ]) {
    const a = newAccount();
    mutate(a, a.heroes[0]);
    assert.throws(() => roundtrip(a));
  }
});

test('voyages in the Orchards take on its daylight and the rest keep their sky', () => {
  for (const [node, pal, now] of [['orchards.arrival', 'amber', 'porcelain'], ['shelf.arrival', 'dusk', 'dusk']]) {
    const a = newAccount(), s = a.heroes[0], realm = node.split('.')[0];
    Object.assign(s, { first: false, realm, node, boss: NODES[node].boss || null, length: 0, pal });
    assert.equal(roundtrip(a).heroes[0].pal, now);
  }
  assert.ok(Object.values(NODES).filter((n) => n.realm === 'orchards').every((n) => n.pal === 'porcelain'));
});
