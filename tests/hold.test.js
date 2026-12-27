import test from 'node:test';
import assert from 'node:assert/strict';
import { BAG_SIZE, makeItem, makeSignature, makeTrophy, SETS, starter } from '../js/items.js';
import { decode, fresh, newAccount } from '../js/saves.js';
import { inBuild, protectedItem } from '../js/inventory.js';
import { rememberBuild, applyBuild } from '../js/loadouts.js';
import { claimItems, deliverDrops, onIsland, pickedUp, reserveDrop, withHold } from '../js/hold.js';

const setPiece = () => makeItem(8, 2, null, null, SETS[1].pieces[0]);
const itemIds = hero => [...hero.bag, ...hero.parcel, ...Object.values(hero.gear)].map(it => it.id).sort();

test('missed exceptional rolls survive export and reload with no change to the running bag', () => {
  const a = newAccount(), h = a.heroes[0], set = setPiece(), myth = makeItem(8, 3);
  h.parcel.push(makeTrophy(9, 'guest'));
  const before = structuredClone(a);
  assert.equal(reserveDrop(h, makeItem(9, 2)), false);
  assert.equal(reserveDrop(h, { coin: 7 }), false);
  assert.equal(reserveDrop(h, set), true);
  assert.equal(reserveDrop(h, set), false);
  assert.equal(reserveDrop(h, myth), true);
  for (let i = 0; i < 3; i++) {
    const snapshot = withHold(a, h);
    assert.equal(snapshot.heroes[0].parcel.at(-1), myth);
    const restored = decode(JSON.stringify(snapshot));
    assert.deepEqual(restored.heroes[0].parcel, [...h.parcel, set, myth]);
    assert.deepEqual(a, before);
  }
  assert.equal(onIsland(h, set), true);
  const sent = deliverDrops(h);
  assert.deepEqual([...sent], [set, myth]);
  assert.equal(onIsland(h, set), false);
  assert.equal(deliverDrops(h), null);
  assert.equal(withHold(a, h), a);
  assert.equal(h.parcel.length, 3);
});

test('picking up a reserved item cancels recovery before equip or salvage can save it again', () => {
  const a = newAccount(), h = a.heroes[0], it = makeItem(4, 3, 'amulet');
  reserveDrop(h, it);
  pickedUp(h, it);
  h.gear.amulet = it;
  assert.equal(withHold(a, h), a);
  assert.equal(deliverDrops(h), null);
  assert.deepEqual(itemIds(h), [it.id, h.gear.sword.id].sort());
  delete h.gear.amulet;
  assert.equal(withHold(a, h).heroes[0].parcel.length, 0);
});

test('switching keeps uncollected loot with its owner, resetting never leaks it into a new hero', () => {
  const a = newAccount(), h = a.heroes[0], it = setPiece();
  reserveDrop(h, it);
  const b = fresh();
  const changed = withHold({ ...a, active: 1, heroes: [h, b] }, h);
  assert.equal(changed.heroes[0].parcel[0], it);
  assert.equal(changed.heroes[1], b);
  const reset = { ...a, heroes: [b] };
  assert.equal(withHold(reset, h), reset);
  assert.equal(b.parcel.length, 0);
});

test('filtered and repeated claims honour capacity, item identity, locks and saved builds', () => {
  const h = fresh(), blade = h.gear.sword, original = rememberBuild(h, 0, 'Home');
  h.gear.sword = starter();
  h.bag = Array.from({ length: BAG_SIZE - 2 }, () => makeItem(10, 1));
  const locked = makeSignature(6, 'doves'), other = makeTrophy(8, 'pascal'), set = setPiece();
  locked.locked = true;
  h.parcel = [other, blade, set, locked];
  const ids = itemIds(h);
  assert.deepEqual(claimItems(h, [structuredClone(locked)]), []);
  assert.deepEqual(claimItems(h, [locked, locked]), [locked]);
  assert.deepEqual(claimItems(h, [set, blade]), [blade]);
  assert.deepEqual(h.parcel, [other, set]);
  assert.equal(h.bag.length, BAG_SIZE);
  assert.deepEqual(claimItems(h, h.parcel), []);
  assert.equal(h.bag.at(-1), blade);
  assert.equal(locked.fresh, 1);
  assert.ok(protectedItem(h, locked));
  assert.ok(inBuild(h, blade));
  assert.deepEqual(itemIds(h), ids);
  assert.ok(applyBuild(h, newAccount().chart, original.index).change);
  assert.equal(h.gear.sword, blade);
  assert.deepEqual(itemIds(h), ids);
});
