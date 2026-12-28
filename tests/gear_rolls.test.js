import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, decode, newAccount } from '../js/saves.js';
import { BAG_SIZE, MYTHICS, SETS, SLOTS, makeItem, makeSignature, makeTrophy, statsOf } from '../js/items.js';
import { snapshot, planBuild } from '../js/loadouts.js';
import { ROLL_GOALS, canFindRolls, findRolls } from '../js/gear_rolls.js';
import { gearCopies, stowDrop, toLearn } from '../js/gear_copies.js';
import { reviewStoredScrap } from '../js/gear_scrap.js';

function myth(key, st = {}, damage = 100) {
  const it = makeItem(25, 3, null, MYTHICS.find(m => m.id === key));
  if (it.dmg) it.dmg = [damage, damage * 2];
  if (it.arm) it.arm = 105;
  delete it.imp;
  it.st = st;
  return it;
}
const hero = () => ({ ...fresh(), lvl: 30, pts: 30, gear: { sword: myth('horizon') } });
const reload = h => decode(JSON.stringify({ ...newAccount(), heroes: [h] })).heroes[0];

test('find new rolls in both stores with a full bag and restore every mark and position on undo', () => {
  const h = hero();
  h.gear.helm = myth('crown');
  const { sword, helm } = h.gear;
  const blade = myth('horizon', {}, 130), hat = myth('crown', { life: 42 });
  blade.fresh = 1;
  h.bag = [hat, ...Array.from({ length: BAG_SIZE - 1 }, () => makeItem(7, 2, 'sword'))];
  h.parcel = [myth('applause'), blade, myth('wing')];
  const before = structuredClone(h);
  const plan = findRolls(h);
  assert.equal(canFindRolls(h), true);
  assert.equal(plan.copies, 2);
  assert.equal(plan.rows.length, 2);
  assert.deepEqual(h, before);
  const both = plan.preview(), one = plan.preview(['sword']);
  assert.ok(both.end > one.end && one.end > plan.start);
  assert.equal(both.change.gear.helm, hat);
  assert.equal(one.change.gear.helm, helm);
  assert.equal(plan.preview([]), null);
  assert.equal(plan.preview(['sword', 'sword']), null);
  assert.equal(plan.preview(['unknown']), null);
  assert.equal(both.apply(structuredClone(h)), null);
  const undo = both.apply(h);
  assert.equal(one.apply(h), null);
  assert.equal(h.gear.sword, blade);
  assert.equal(h.gear.helm, hat);
  assert.equal(h.bag.length, BAG_SIZE);
  assert.equal(h.bag[0], helm);
  assert.equal(h.parcel[1], sword);
  assert.ok(!Object.hasOwn(blade, 'fresh'));
  assert.deepEqual(reload(h).gear, h.gear);
  assert.equal(undo(structuredClone(h)), false);
  assert.ok(undo(h));
  assert.deepEqual(h, before);
  assert.equal(undo(h), false);
  assert.equal(both.apply(h), null);
});

test('same name, other powers, imprints, trophies and locked gear cannot displace an original mythic', () => {
  const h = hero();
  const imp = { ...myth('horizon', {}, 200), rarity: 2 };
  const other = myth('daybreak', {}, 400);
  other.name = imp.name;
  h.bag = [imp, other, makeTrophy(22, 'pippin'), makeSignature(22, 'guest')];
  assert.equal(canFindRolls(h), false);
  assert.deepEqual(findRolls(h).rows, []);
  const best = myth('horizon', {}, 150);
  best.locked = 1;
  h.parcel.push(best);
  const locked = findRolls(h);
  assert.equal(locked.locked, 1);
  assert.equal(locked.preview(), null);
  delete best.locked;
  h.gear.sword.locked = 1;
  assert.equal(findRolls(h).preview(), null);
  delete h.gear.sword.locked;
  assert.equal(findRolls(h).rows[0].it, best);
  h.bag.push({ ...best, dmg: [300, 400] });
  assert.equal(findRolls(h).ambiguous, 2);
  assert.equal(findRolls(h).preview(), null);
});

test('saved rolls follow saved stars, keep every power, and leave the hero and other builds unchanged', () => {
  const h = hero();
  const sword = h.gear.sword, blade = myth('horizon', {}, 120), crit = myth('horizon', { crit: 0.7 });
  h.gear.helm = myth('crown');
  h.builds = [snapshot(h, 0, 'No criticals'), snapshot(h, 1, 'Ordinary')];
  h.builds[0].stars = ['t1', 't2', 't4', 't7', 'pK'];
  h.parcel = [blade, crit];
  const before = structuredClone(h);
  const live = findRolls(h, null, 'dps'), saved = findRolls(h, 0, 'dps');
  assert.equal(live.rows[0].it, crit);
  assert.equal(saved.rows[0].it, blade);
  assert.equal(saved.preview().change.talents.pK, 1);
  const undo = saved.preview().apply(h);
  assert.equal(h.gear.sword, sword);
  assert.deepEqual(h.parcel, before.parcel);
  assert.deepEqual(h.builds[1], before.builds[1]);
  assert.equal(h.builds[0].gear.sword, blade.id);
  assert.equal(planBuild(h, {}, h.builds[0]).change.gear.sword, blade);
  assert.deepEqual(reload(h).builds, h.builds);
  assert.equal(live.current(h), false);
  assert.ok(undo(h));
  assert.deepEqual(h, before);
  h.builds[0].gear.sword = blade.id + 100000000000;
  assert.match(findRolls(h, 0).reason, /Edit gear/);
});

test('a weaker roll that would improve a saved build is never suggested for scrap or automatic stowing', () => {
  const h = hero();
  h.gear.helm = myth('gifts');
  const first = snapshot(h, 0, 'Third swing');
  first.stars = ['t1', 't2', 't4', 't7', 'pK'];
  h.builds = [first, { ...structuredClone(first), name: 'Sister', index: 2 }];
  h.parcel = [h.gear.sword, h.gear.helm];
  h.gear = { sword: myth('horizon', { crit: 0.7 }), helm: myth('crown') };
  const it = myth('horizon', {}, 133);
  h.stowCopies = true;
  assert.equal(stowDrop(h, it, 25), false);
  assert.equal(stowDrop({ ...h, builds: [] }, it, 25), true);
  h.bag.push(it);
  const stock = gearCopies(h, 25), row = stock.byItem.get(it);
  assert.ok(row.value < 1);
  assert.deepEqual(row.betterFor, h.builds);
  assert.equal(row.spare, false);
  assert.deepEqual(toLearn(stock.stored), []);
  const review = reviewStoredScrap(h, [it], 25);
  assert.match(review.rows[0].caution, /Third swing, Sister/);
  assert.equal(review.apply(h), null);
  const restore = review.apply(h, true);
  assert.ok(restore(h));
  h.builds[0].stars = [];
  h.builds[1].stars = [];
  assert.equal(gearCopies(h, 25).byItem.get(it).spare, true);
});

test('the pickup shortcut agrees with full spare evaluation across builds, tied rolls and wanted targets', () => {
  const h = hero();
  h.gear.helm = myth('gifts');
  h.gear.chest = myth('husk');
  const first = snapshot(h, 0, 'Third swing');
  first.stars = ['t1', 't2', 't4', 't7', 'pK'];
  h.parcel = Object.values(h.gear);
  h.gear = { sword: myth('horizon', { crit: 0.7 }), helm: myth('gifts', { life: 100 }), chest: myth('husk') };
  const second = snapshot(h, 1, 'Last light');
  h.builds = [first, second];
  h.bag.push(myth('daybreak', {}, 145), myth('horizon', {}, 88), myth('gifts', { armour: 40 }));
  h.stowCopies = true;
  const watched = { slot: 'sword', rarity: 3, stats: ['crit'], needed: 1, minimum: 0, piece: 'myth.horizon' };
  const original = structuredClone(h);
  let held = 0;
  for (const wanted of [undefined, watched]) for (const forge of [10, 32]) {
    const hero = { ...h, wanted };
    for (const key of ['daybreak', 'horizon', 'gifts', 'husk']) for (const mod of [
      { st: {} }, { st: { crit: 0.15 } }, { st: { life: 10 } }, { locked: true }, { temper: 1 },
      { il: 1 }, { champion: 'cherub' }, { il: 37 }, { recut: 1 },
    ]) {
      const it = Object.assign(myth(key), mod);
      const full = gearCopies({ ...hero, parcel: [...hero.parcel, it] }, forge);
      const actual = stowDrop(hero, it, forge);
      assert.equal(actual, full.byItem.get(it).spare, key + ' ' + JSON.stringify(mod));
      held += Number(actual);
    }
  }
  assert.ok(held > 0 && held < 144);
  assert.deepEqual(h, original);
});

test('a voyage never widens roll swaps, scavenging or review to include older gear', () => {
  const h = hero(), better = myth('horizon', {}, 120), old = myth('horizon', {}, 200);
  const spare = myth('horizon', {}, 60);
  h.bag.push(old, spare);
  h.parcel.push(better);
  const finds = new Set([better, spare]);
  const scoped = gearCopies(h, 25, { finds });
  assert.deepEqual(scoped.stored.map(r => r.it), [spare, better]);
  assert.equal(scoped.byItem.get(spare).group.best.it, old);
  assert.equal(scoped.byItem.get(spare).spare, true);
  assert.equal(reviewStoredScrap(h, [spare, old], 25, finds), null);
  assert.equal(findRolls(h).rows[0].it, old);
  const plan = findRolls(h, null, 'worth', false, finds);
  assert.equal(plan.rows[0].it, better);
  assert.ok(plan.preview().apply(h));
  assert.equal(h.gear.sword, better);
  assert.equal(h.bag[0], old);
  assert.deepEqual(gearCopies(h, 25, { finds }).stored.map(r => r.it), [spare]);
  const restore = reviewStoredScrap(h, [spare], 25, finds).apply(h);
  assert.equal(h.bag.length, 1);
  assert.equal(h.bag[0], old);
  assert.ok(restore(h));
});

test('the best available upgrade from a voyage is protected alongside stronger copies from other attempts', () => {
  const h = hero();
  const saved = snapshot(h, 0, 'First light');
  h.builds = [saved];
  const found = myth('horizon', {}, 110), other = myth('horizon', {}, 130);
  h.bag.push(found, other, h.gear.sword);
  h.gear.sword = myth('verdict', {}, 180);
  const finds = new Set([found]);
  const scoped = gearCopies(h, 25, { finds });
  assert.equal(scoped.byItem.get(found).spare, false);
  assert.deepEqual(scoped.byItem.get(found).betterFor, [saved]);
  assert.deepEqual(scoped.byItem.get(other).betterFor, [saved]);
  assert.match(reviewStoredScrap(h, [found], 25, finds).rows[0].caution, /First light/);
  assert.equal(findRolls(h, 0, 'worth', false, finds).rows[0].it, found);
  assert.equal(findRolls(h, 0).rows[0].it, other);
  assert.equal(findRolls(h, 0, 'worth', false, new Set()).rows.length, 0);
});

test('rank the real skill hit, honour wanted rolls and keep best enchantments distinct', () => {
  const h = hero(), attack = myth('horizon', { aspd: 0.3 }), skill = myth('horizon', { s_fissure: 0.4 });
  const life = myth('horizon', { life: 50 }), both = myth('horizon', { aspd: 0.07, s_fissure: 0.12 });
  h.parcel = [attack, skill, life, both];
  assert.equal(findRolls(h, null, 'dps').rows[0].it, attack);
  assert.equal(findRolls(h, null, 'fissure').rows[0].it, skill);
  assert.equal(findRolls(h, null, 'life').rows[0].it, life);
  assert.equal(findRolls(h, null, 'armour').preview(), null);
  h.wanted = { stats: ['aspd'], needed: 1, minimum: 0, rarity: 3, slot: '' };
  assert.equal(findRolls(h, null, 'fissure', true).rows[0].it, both);
  assert.equal(findRolls(h, null, 'life', true).preview(), null);
  const first = h.wanted, second = { ...first, stats: ['s_fissure'] };
  h.wanted = { ...first, also: [second] };
  assert.equal(findRolls(h, null, 'fissure', true).rows[0].it, skill);
  assert.equal(findRolls(h, null, 'fissure', first).rows[0].it, both);
  assert.equal(findRolls(h, null, 'fissure', second).excluded, 2);
  assert.equal(findRolls(h, null, 'fissure', second, new Set([attack, both])).rows[0].it, both);
  h.talents.dK = 1;
  assert.match(findRolls(h, null, 'armour').reason, /Naked/);
  h.lvl = 1;
  assert.match(findRolls(h, null, 'night').reason, /unlocks/);
});

test('a set piece keeps the exact set and part when upgrading and never spends shards', () => {
  const h = hero();
  const pieces = SETS[0].pieces;
  for (const p of pieces) h.gear[p.slot] = makeItem(10, 2, null, null, p);
  const target = makeItem(40, 2, null, null, pieces[0]);
  target.dmg = [500, 600];
  h.parcel.push(target, myth('daybreak', {}, 1300));
  const stats = () => statsOf(h.gear, h.talents, h.lvl);
  const before = stats(), shards = h.shards;
  const quote = findRolls(h, null, 'dps').preview();
  assert.equal(quote.change.gear.sword, target);
  assert.deepEqual(quote.after.sets, before.sets);
  assert.ok(quote.apply(h));
  assert.equal(h.shards, shards);
  assert.deepEqual(stats().sets, before.sets);
});

test('tampered goals, stale previews, edits during undo and duplicate references never alter equipment', () => {
  for (const mutate of [
    h => h.parcel[0].temper++, h => { h.gear.sword.locked = true; },
    h => { h.parcel[0] = structuredClone(h.parcel[0]); }, h => { h.mods.fissure = 'fork'; },
    h => h.parcel.push(myth('heart')), h => h.bag.push(myth('wing')),
  ]) {
    const h = hero();
    h.parcel = [myth('horizon', {}, 140)];
    const plan = findRolls(h), quote = plan.preview();
    mutate(h);
    const after = structuredClone(h);
    assert.equal(plan.current(h), false);
    assert.equal(quote.apply(h), null);
    assert.deepEqual(h, after);
    const undo = findRolls(h).preview()?.apply(h);
    if (undo) {
      h.shards++;
      assert.equal(undo(h), false);
    }
  }
  const h = hero();
  assert.equal(findRolls(h, null, 'toString'), null);
  assert.equal(findRolls(h, null, ['worth']), null);
  assert.equal(findRolls(h, 6), null);
  h.parcel.push(h.gear.sword);
  assert.equal(findRolls(h), null);
});

test('every offered combination preserves the entire inventory and raises the requested outfit stat', () => {
  const h = hero();
  for (const key of ['horizon', 'crown', 'husk', 'applause', 'blink', 'moon', 'plague']) {
    const item = myth(key);
    h.gear[item.slot] = item;
    for (const st of [{ inc: 0.1, crit: 0.26, life: 55 }, { inc: 0.16, armour: 45 }, { s_leap: 0.4 }]) h.parcel.push(myth(key, st));
  }
  const all = () => new Set([...Object.values(h.gear), ...h.bag, ...h.parcel]);
  const originals = all();
  for (const goal of Object.keys(ROLL_GOALS)) {
    const plan = findRolls(h, null, goal);
    const slots = plan.rows.map(r => r.slot);
    assert.equal(slots.length, Object.keys(SLOTS).length);
    for (const pick of [slots, slots.slice(1, 3), [slots[0]]]) {
      const quote = findRolls(h, null, goal).preview(pick);
      assert.ok(quote.end > plan.start);
      const undo = quote.apply(h);
      assert.deepEqual(all(), originals);
      assert.deepEqual(statsOf(h.gear, h.talents, h.lvl), quote.after);
      assert.ok(undo(h));
    }
  }
});
