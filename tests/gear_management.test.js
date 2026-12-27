import assert from 'node:assert/strict';
import test from 'node:test';
import { fresh, newAccount, decode } from '../js/saves.js';
import { BAG_SIZE, SETS, makeItem, referenceRare, scrapValue, starter, statsOf } from '../js/items.js';
import { donors, inBuild, itemKey, protectedItem, scrapBag, unequip } from '../js/inventory.js';
import { applyBuild, buildConflict, planBuild, rememberBuild, wearingBuild } from '../js/loadouts.js';
import { bagSelection, matchingItems } from '../js/bag_query.js';

const rare = (il, slot = 'sword') => referenceRare(il, slot, null, ['dmg', 'inc', 'critd']);
const values = h => {
  const worth = gear => statsOf(gear, h.talents, h.lvl).worth;
  const base = worth(h.gear);
  return new Map(h.bag.map(it => [it, worth({ ...h.gear, [it.slot]: it }) / base]));
};

test('duplicate item numbers in a legacy save keep distinct, stable controls without changing the save', () => {
  const account = newAccount(), a = rare(3), b = rare(5);
  b.id = a.id;
  account.heroes[0].bag.push(a, b);
  const hero = decode(JSON.stringify(account)).heroes[0];
  const before = JSON.stringify(hero);
  const [low, high] = hero.bag;
  const key = itemKey(high);
  assert.equal(low.id, high.id);
  assert.match(key, /^\d+$/);
  assert.notEqual(itemKey(low), key);
  assert.equal(itemKey(high), key);
  assert.equal(JSON.stringify(hero), before);
  assert.equal(scrapBag(hero, [high], scrapValue).value, scrapValue(high));
  assert.deepEqual(hero.bag, [low]);
});

test('an ambiguous saved piece is protected in both locations and cannot be silently replaced', () => {
  for (const location of ['bag', 'parcel']) {
    const account = newAccount(), h = account.heroes[0];
    const worn = h.gear.sword = rare(8);
    const saved = rememberBuild(h, 0, 'First');
    const twin = rare(3);
    twin.id = worn.id;
    h[location].push(twin);
    const before = structuredClone(h);
    assert.match(buildConflict(h), /Equip a different greatsword/);
    assert.equal(rememberBuild(h, 0, 'Replacement'), false);
    assert.equal(rememberBuild(h, 1, 'Another'), false);
    assert.equal(wearingBuild(h, saved), false);
    assert.match(planBuild(h, account.chart, saved).reason, /share the saved item number/);
    assert.equal(applyBuild(h, account.chart, 0).change, undefined);
    assert.ok(inBuild(h, worn) && inBuild(h, twin));
    assert.deepEqual(donors(h, worn), []);
    assert.equal(scrapBag(h, [twin], scrapValue).value, 0);
    assert.deepEqual(h, before);
    h.gear.sword = starter();
    h.bag.push(worn);
    assert.equal(buildConflict(h), '');
    assert.ok(rememberBuild(h, 0, 'Starter'));
    assert.equal(inBuild(h, twin), false);
    assert.ok(h[location].includes(twin) && h.bag.includes(worn));
  }
});

test('different slots can share a number and a locked saved piece can be unequipped and restored', () => {
  const account = newAccount(), h = account.heroes[0], sword = h.gear.sword;
  const hat = h.gear.helm = rare(6, 'helm');
  hat.id = sword.id;
  hat.locked = true;
  const spare = rare(6, 'boots');
  spare.id = sword.id;
  h.bag.push(spare);
  const saved = rememberBuild(h, 0, 'Watch');
  assert.ok(wearingBuild(h, saved));
  assert.equal(inBuild(h, spare), false);
  assert.equal(unequip(h, sword), false);
  assert.equal(unequip(h, { ...hat }), false);
  assert.equal(unequip(h, hat), true);
  assert.equal(unequip(h, hat), false);
  assert.equal(h.gear.helm, undefined);
  assert.equal(h.bag[1], hat);
  assert.ok(inBuild(h, hat) && protectedItem(h, hat));
  assert.equal(wearingBuild(h, saved), false);
  assert.ok(applyBuild(h, account.chart, 0).change);
  assert.equal(h.gear.helm, hat);
  assert.ok(hat.locked && wearingBuild(h, saved));
  assert.deepEqual(h.bag, [spare]);
  while (h.bag.length < BAG_SIZE) h.bag.push(starter());
  const before = structuredClone(h);
  assert.equal(unequip(h, hat), false);
  assert.deepEqual(h, before);
});

test('Best gain uses actual gear score while even a neutral empty-slot fill stays safe from scrap', () => {
  const h = fresh(), blade = rare(12), hat = makeItem(1, 0, 'helm');
  hat.arm = 0;
  hat.imp = {};
  h.bag.push(hat, blade);
  const gain = values(h);
  assert.equal(gain.get(hat), 1);
  assert.ok(gain.get(blade) > 1.01);
  const before = structuredClone(h);
  const selected = bagSelection(h, { order: 'gain', view: 'upgrade' }, gain);
  assert.deepEqual(selected.bag, [blade, hat]);
  assert.deepEqual(selected.junk, []);
  assert.deepEqual(bagSelection(h, { view: 'scrap' }, gain).bag, []);
  assert.deepEqual(bagSelection(h, { view: 'all' }, gain).junk, []);
  assert.deepEqual(h, before);
});

test('Upgrades shows both recommended set pieces and never suggests an ally hidden by another filter', () => {
  const h = fresh();
  const set = SETS.find(q => q.id === 'condemned');
  for (const piece of set.pieces.slice(1, 3)) {
    const it = makeItem(3, 2, null, null, piece);
    const old = { ...it, id: starter().id };
    delete old.set;
    h.gear[it.slot] = old;
    h.bag.push(it);
  }
  const gain = values(h);
  const both = bagSelection(h, { view: 'upgrade' }, gain);
  assert.deepEqual(both.bag, h.bag);
  assert.equal(both.upgrades.length, 2);
  assert.ok(both.upgrades.every(move => both.bag.includes(move.it)));
  for (const it of h.bag) {
    assert.equal(gain.get(it), 1);
    const alone = bagSelection(h, { view: 'upgrade', slot: it.slot }, gain);
    assert.deepEqual(alone.bag, []);
    assert.deepEqual(alone.upgrades, []);
  }
});

test('search combines build names and status with item terms and leaves hidden fresh items alone', () => {
  const h = fresh(), hat = h.gear.helm = rare(3, 'helm'), other = rare(3, 'helm');
  rememberBuild(h, 0, 'March of Rain');
  hat.temper = 1;
  hat.fresh = other.fresh = true;
  hat.locked = true;
  h.bag.push(other);
  unequip(h, hat);
  const query = search => matchingItems(h, h.bag, { search, view: 'fresh' });
  assert.deepEqual(query('RAIN Helm saved'), [hat]);
  assert.deepEqual(query('forged new locked'), [hat]);
  assert.deepEqual(query('tempered'), [hat]);
  assert.deepEqual(query('grafted'), []);
  assert.ok(hat.fresh && other.fresh);
});
