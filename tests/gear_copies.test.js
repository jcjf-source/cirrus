import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, decode, newAccount } from '../js/saves.js';
import { BAG_SIZE, MYTHICS, SETS, makeItem, makeSignature, makeTrophy, raiseItem, scrapValue } from '../js/items.js';
import { snapshot, planBuild } from '../js/loadouts.js';
import { equipStored } from '../js/inventory.js';
import { moveStored } from '../js/hold.js';
import { baseRoll, copyKey, gearCopies, groupedGear, stowDrop, toLearn } from '../js/gear_copies.js';
import { pickupLabel } from '../js/discovery.js';
import { reviewStoredScrap } from '../js/gear_scrap.js';

const sword = (power = 'horizon', damage = 30, level = 10) => {
  const it = makeItem(level, 3, null, MYTHICS.find(m => m.id === power));
  return { ...it, dmg: [damage, damage * 2], st: { inc: 0.1 } };
};
const veteran = () => ({ ...fresh(), lvl: 30, gear: { sword: sword('horizon', 130, 25) }, shards: 100 });
const reload = h => decode(JSON.stringify({ ...newAccount(), heroes: [h] })).heroes[0];

test('groups only actual copies, independently of name, item ID, lock, location or filter', () => {
  const h = veteran();
  const a = sword(), b = sword(), c = sword('daybreak');
  b.id = a.id;
  c.name = a.name;
  const rare = makeItem(10, 2, 'sword');
  rare.myth = 'horizon';
  const [set1, set2] = SETS[0].pieces.map(p => makeItem(10, 2, null, null, p));
  const set3 = makeItem(10, 2, null, null, SETS[0].pieces[0]);
  h.bag.push(a, c, set1, set2, rare);
  h.parcel.push(b, set3);
  const { byItem, stored } = gearCopies(h);
  assert.equal(stored.length, 7);
  assert.deepEqual(byItem.get(a).group.rows.map(r => r.it), [h.gear.sword, a, b]);
  assert.equal(byItem.get(b).place, 'hold');
  assert.equal(byItem.get(set1).group, byItem.get(set3).group);
  assert.notEqual(byItem.get(set1).group, byItem.get(set2).group);
  assert.equal(copyKey(rare), null);
  for (const it of [makeSignature(10, 'guest'), makeTrophy(10, 'pippin')]) assert.equal(copyKey(it), null);
  assert.equal(byItem.get(rare).group.rows.length, 1);
  assert.equal(byItem.get(c).group.rows.length, 1);
});

test('collapse stored copies by power across both stores without redefining spares on filter', () => {
  const h = veteran();
  const held = sword('daybreak', 90), low = sword('daybreak', 5), favourite = sword('daybreak', 9);
  favourite.locked = true;
  const one = sword('horizon', 2);
  h.bag.push(low, one, favourite);
  h.parcel.push(held);
  const { stored } = gearCopies(h);
  const keys = stored.map(row => row.it);
  const all = groupedGear(stored);
  assert.equal(all.length, 2);
  const copies = all.find(g => g.key === copyKey(held));
  assert.deepEqual(copies.rows.map(r => r.it), [held, favourite, low]);
  assert.deepEqual(copies.free.map(r => r.it), [held, low]);
  assert.deepEqual([copies.bag, copies.hold, copies.spares], [2, 1, 1]);
  assert.deepEqual(stored.map(r => r.it), keys);
  const bag = groupedGear(stored.filter(r => r.place === 'bag'));
  const shown = bag.find(g => g.key === copies.key);
  assert.equal(shown.first.it, favourite);
  assert.equal(shown.first.group.best.it, held);
  assert.deepEqual([shown.bag, shown.hold, shown.spares], [2, 0, 1]);
  assert.deepEqual(shown.free.map(r => r.it), [low]);
  const worn = bag.find(g => g.key === copyKey(one));
  assert.equal(worn.first.group.rows.length, 2);
  assert.equal(worn.rows.length, 1);
  assert.equal(worn.spares, 1);
  assert.equal(groupedGear(gearCopies(h).stored).find(g => g.first.it === held).key, shown.key);
});

test('group only real copies and preserve unique items, upgrades and ties', () => {
  const h = veteran();
  const a = sword('daybreak', 600), b = structuredClone(a);
  const rare = makeItem(10, 2, 'sword');
  const set = makeItem(10, 2, null, null, SETS[0].pieces[0]);
  const locked = { ...set, locked: true };
  h.bag.push(rare, structuredClone(rare), a, b, set, locked);
  const { stored } = gearCopies(h);
  const all = groupedGear(stored);
  assert.equal(all.length, 4);
  assert.equal(all.filter(g => g.rows.length === 1).length, 2);
  assert.equal(all[0].key, copyKey(set));
  assert.equal(all[0].spares, 1);
  assert.equal(all[1].first.it, a);
  assert.equal(all[1].spares, 0);
  assert.deepEqual(groupedGear([]), []);
});

test('keep the best roll now and at equal level before tempering without mutating either piece', () => {
  const h = veteran();
  const top = sword('verdict', 90, 24), late = sword('verdict', 40, 5), weak = sword('verdict', 10, 9);
  top.temper = 2;
  h.bag.push(top, weak);
  h.parcel.push(late);
  const before = structuredClone(h);
  const { byItem } = gearCopies(h);
  assert.equal(byItem.get(late).group.best.it, top);
  assert.equal(byItem.get(late).group.roll.it, late);
  assert.deepEqual([top, late, weak].map(it => byItem.get(it).spare), [false, false, true]);
  const raised = structuredClone(late);
  raiseItem(raised, 24);
  assert.deepEqual(baseRoll(late, 24), raised);
  assert.equal(baseRoll(top, 24).temper, 0);
  assert.deepEqual(h, before);
});

test('suggestions keep upgrades, locks, builds, champion prizes, forged items and the last real copy', () => {
  const h = veteran(), build = h.gear.sword;
  h.builds = [snapshot(h, 0, 'First sword')];
  h.gear.sword = sword('horizon', 150, 25);
  h.bag = [build, sword('horizon', 200, 25), sword('horizon', 190, 25), sword('verdict', 1),
    ...[{ locked: true }, { champion: 'usher' }, { temper: 2 }, { recut: 1 }, { raised: true }].map(ex => ({ ...sword('horizon', 1, 22), ...ex }))];
  const spare = sword('horizon', 2, 24);
  h.parcel = [spare];
  assert.deepEqual(gearCopies(h).stored.filter(r => r.spare).map(r => r.it), [spare]);
  assert.equal(reviewStoredScrap(h, [spare, build]), null);
  assert.equal(reviewStoredScrap(h, [spare, h.bag[4]]), null);
  assert.equal(reviewStoredScrap(h, [h.gear.sword]), null);
  assert.equal(reviewStoredScrap(h, [spare, spare]), null);
  assert.equal(reviewStoredScrap(h, [structuredClone(spare)]), null);
  assert.ok(planBuild(reload(h), newAccount().chart, h.builds[0]).change);
});

test('a review across both stores learns each new power once and can be undone once in exact order', () => {
  const h = veteran(), a = sword('horizon', 4, 24), b = sword('daybreak', 4, 24), c = sword('daybreak', 6, 24);
  const d = sword('hunger', 3, 24);
  h.codex.hunger = 1;
  a.fresh = 1;
  h.bag = [a, sword('daybreak', 55, 24), b];
  h.parcel = [d, sword('hunger', 56, 24), c];
  const selected = [a, b, c, d], before = structuredClone(h);
  const plan = reviewStoredScrap(h, selected);
  assert.deepEqual(plan.learned.map(m => m.id), ['horizon', 'daybreak']);
  assert.equal(plan.freed, 2);
  assert.equal(plan.risks, 0);
  assert.deepEqual(h, before);
  const undo = plan.apply(h);
  assert.equal(plan.apply(h), null);
  assert.equal(h.shards, 100 + selected.reduce((v, it) => v + scrapValue(it), 0));
  assert.deepEqual(reload(h).codex, { hunger: 1, horizon: 1, daybreak: 1 });
  assert.equal(h.bag.length, 1);
  assert.equal(h.parcel.length, 1);
  assert.equal(undo(fresh()), false);
  assert.ok(undo(h));
  assert.equal(undo(h), false);
  assert.equal(plan.apply(h), null);
  assert.deepEqual(h, before);
  assert.equal(h.bag[0], a);
  assert.equal(h.parcel[2], c);
});

test('last copies and irreplaceable rewards require an additional explicit confirmation', () => {
  const h = veteran();
  h.parcel.push(sword('verdict', 10), sword('verdict', 20), makeTrophy(4, 'pippin'), makeSignature(7, 'guest'));
  const plan = reviewStoredScrap(h, h.parcel);
  assert.equal(plan.risks, 3);
  assert.match(plan.rows[1].caution, /Would lose all 2 copies/);
  assert.equal(plan.rows[0].caution, '');
  assert.equal(plan.apply(h), null);
  assert.equal(h.parcel.length, 4);
  assert.ok(plan.apply(h, true));
  assert.equal(h.parcel.length, 0);
  assert.deepEqual(h.codex, { verdict: 1 });
});

test('revising scrap rechecks the last copy, shards and powers and invalidates prior totals', () => {
  const h = veteran();
  const a = sword('daybreak', 20), b = sword('daybreak', 10), last = sword('verdict', 12);
  h.bag.push(a, last);
  h.parcel.push(b);
  const first = reviewStoredScrap(h, [a, b, last]);
  assert.equal(first.risks, 2);
  const edit = first.revise(h, [last, b]);
  assert.equal(first.apply(h, true), null);
  assert.deepEqual(edit.rows.map(r => r.caution), ['Last copy', '']);
  assert.equal(edit.risks, 1);
  assert.equal(edit.freed, 1);
  const safe = first.revise(h, edit.rows.filter(r => !r.caution).map(r => r.it));
  assert.equal(edit.apply(h, true), null);
  assert.deepEqual(first.rows.map(r => r.caution), ['Best now · Would lose all 2 copies', '', 'Last copy']);
  assert.equal(safe.risks, 0);
  assert.equal(safe.freed, 0);
  assert.equal(safe.value, scrapValue(b));
  assert.deepEqual(safe.learned.map(m => m.id), ['daybreak']);
  const undo = safe.apply(h);
  assert.deepEqual(h.bag, [a, last]);
  assert.deepEqual(h.parcel, []);
  assert.equal(h.codex.daybreak, 1);
  assert.equal(h.codex.verdict, undefined);
  assert.equal(undo(h), true);
  assert.deepEqual(h.parcel, [b]);
  assert.equal(first.revise(h, [a]), null);
  assert.equal(safe.apply(h), null);
});

test('keeping warnings saves the best rolls and all special pieces when a whole stack was selected', () => {
  const h = veteran();
  const top = sword('daybreak', 90, 24), potential = sword('daybreak', 40, 5);
  const forged = sword('daybreak', 6), prize = sword('daybreak', 7);
  forged.temper = 1;
  prize.champion = 'cherub';
  const extras = Array.from({ length: 75 }, () => sword('daybreak', 3));
  h.parcel.push(potential, ...extras, top, forged, prize);
  const plan = reviewStoredScrap(h, h.parcel);
  assert.equal(plan.risks, 4);
  assert.match(plan.rows.find(r => r.it === top).caution, /Would lose all 79 copies/);
  assert.equal(plan.apply(h), null);
  const toScrap = plan.rows.filter(r => !r.caution).map(r => r.it);
  assert.deepEqual(toScrap, extras);
  assert.ok(plan.revise(h, toScrap).apply(h));
  assert.deepEqual(h.parcel, [potential, top, forged, prize]);
});

test('a revision can only use original pieces from an unchanged review, even after clearing all', () => {
  const h = veteran();
  const a = sword(), b = sword();
  h.bag.push(a, b);
  const first = reviewStoredScrap(h, [a]);
  for (const selected of [[], [a, a], [b], [structuredClone(a)], [h.gear.sword]]) {
    assert.equal(first.revise(h, selected), null);
  }
  assert.equal(first.apply(h, true), null);
  const fresh = first.revise(h, [a]);
  assert.ok(fresh);
  assert.equal(first.revise(structuredClone(h), [a]), null);
  h.bag[1].locked = true;
  assert.equal(first.revise(h, [a]), null);
  assert.equal(fresh.apply(h), null);
  assert.equal(h.bag.length, 2);
});

test('learning uses only the weakest visible spare per unlearned power', () => {
  const h = veteran(), a = sword('horizon', 6, 22), b = sword('horizon', 9, 22);
  h.bag.push(b, sword('verdict', 20), sword('daybreak', 4, 24));
  h.parcel.push(a, sword('daybreak', 1, 24));
  h.codex.daybreak = 1;
  const { stored } = gearCopies(h);
  assert.deepEqual(toLearn(stored).map(r => r.it), [a]);
  assert.deepEqual(toLearn(stored.filter(r => r.place === 'bag')).map(r => r.it), [b]);
  assert.deepEqual(toLearn(stored.slice().reverse()).map(r => r.it), [a]);
});

test('spare pickup is per hero, opt-in, and never routes a first copy, upgrade, better base roll or champion prize', () => {
  const h = veteran(), weak = sword('horizon', 12, 22);
  assert.equal(stowDrop(h, weak), false);
  h.stowCopies = true;
  assert.equal(stowDrop(h, weak), true);
  assert.match(pickupLabel(weak, false, true), /Spare in hold/);
  assert.equal(stowDrop(h, sword('horizon', 70, 4)), false);
  assert.equal(stowDrop(h, sword('horizon', 180, 28)), false);
  assert.equal(stowDrop(h, { ...weak, champion: 'cherub' }), false);
  assert.equal(stowDrop(h, { ...weak, locked: true }), false);
  assert.equal(stowDrop(h, { ...weak, recut: 1 }), false);
  assert.equal(stowDrop(h, sword('daybreak', 1, 23)), false);
  h.parcel.push(sword('daybreak', 90, 24));
  assert.equal(stowDrop(h, sword('daybreak', 1, 23)), true);
  const set = makeItem(22, 2, null, null, SETS[0].pieces[0]);
  set.dmg = [1, 1]; set.st = {};
  assert.equal(stowDrop(h, set), false);
  h.bag.push({ ...set, id: set.id + 888, dmg: [20, 20] });
  assert.equal(stowDrop(h, set), true);
  assert.equal(stowDrop(h, makeItem(11, 2, 'sword')), false);
  assert.equal(reload(h).stowCopies, true);
  assert.equal(reload({ ...h, stowCopies: 'false' }).stowCopies, undefined);
  assert.equal(stowDrop(veteran(), weak), false);
});

test('a stale or ambiguous review cannot scrap a different item, price or replacement roll', () => {
  for (const change of [
    h => h.bag[0].st.inc += 0.01,
    h => h.bag[0].locked = true,
    h => h.bag[0].il++,
    h => h.bag[0] = structuredClone(h.bag[0]),
    h => h.parcel.push(h.bag.pop()),
    h => h.codex.horizon = 1,
    h => h.gear.sword.temper++,
    h => h.builds = [snapshot(h, 1, 'New build')],
  ]) {
    const h = veteran();
    h.bag = [sword()];
    const plan = reviewStoredScrap(h, h.bag);
    change(h);
    const before = structuredClone(h);
    assert.equal(plan.apply(h, true), null);
    assert.deepEqual(h, before);
  }
  const h = veteran();
  h.parcel = [sword()];
  h.bag = h.parcel.slice();
  assert.equal(reviewStoredScrap(h, h.bag), null);
  h.bag = [];
  const undo = reviewStoredScrap(h, h.parcel).apply(h, true);
  h.shards--;
  assert.equal(undo(h), false);
  assert.equal(h.parcel.length, 0);
});

test('transfer in storage order and equip from the hold at capacity without losing a saved build', () => {
  const h = veteran(), old = h.gear.sword;
  h.builds = [snapshot(h, 0, 'Worn')];
  h.bag = Array.from({ length: BAG_SIZE }, () => sword());
  const [a, b] = h.bag, c = sword();
  a.locked = true;
  c.fresh = 1;
  h.parcel = [c];
  assert.equal(moveStored(h, [c], 'bag'), false);
  assert.equal(equipStored(h, c), false);
  assert.ok(equipStored(h, c, 'hold'));
  assert.equal(h.gear.sword, c);
  assert.equal(c.fresh, undefined);
  assert.equal(h.parcel[0], old);
  assert.equal(h.bag.length, BAG_SIZE);
  assert.equal(moveStored(h, [a, a], 'hold'), false);
  assert.equal(moveStored(h, [a, old], 'hold'), false);
  assert.ok(moveStored(h, [b, a], 'hold'));
  assert.deepEqual(h.parcel, [old, a, b]);
  assert.equal(moveStored(h, h.parcel, 'bag'), false);
  assert.ok(moveStored(h, [b, a], 'bag'));
  assert.deepEqual(h.bag.slice(-2), [a, b]);
  assert.ok(a.locked && a.fresh && b.fresh);
  assert.equal(planBuild(h, newAccount().chart, h.builds[0]).change.gear.sword, old);
  assert.equal(reload(h).bag.length, BAG_SIZE);
});
