import test from 'node:test';
import assert from 'node:assert/strict';
import { makeItem, makeSignature, makeTrophy, MYTHICS, SETS, SLOTS, canTemper, raiseCost, raiseItem, temperCost } from '../js/items.js';
import { newAccount, decode } from '../js/saves.js';
import { gearCopies, stowDrop } from '../js/gear_copies.js';
import { reviewStoredScrap } from '../js/gear_scrap.js';
import { rememberBuild, planBuild } from '../js/loadouts.js';
import { canImprove, forgeQuote, fullTarget, planUpgrades, temperLimit } from '../js/forge_plan.js';

function byHand(it, level, raiseFirst = false) {
  const result = structuredClone(it);
  let cost = 0;
  const raise = () => {
    if (result.il < level) {
      cost += raiseCost(result, level);
      raiseItem(result, level);
    }
  };
  if (raiseFirst) raise();
  while (canTemper(result)) {
    cost += temperCost(result);
    result.temper = (result.temper || 0) + 1;
  }
  if (!raiseFirst) raise();
  return { result, cost };
}

test('every named mythic, set, boss rare and trophy reaches the hand-forged rolls at the exact lower price', () => {
  const items = [...MYTHICS.map(m => makeItem(14, 3, null, m)),
    ...SETS.flatMap(set => set.pieces.map(p => makeItem(9, 2, null, null, p))),
    makeSignature(16, 'guest'), makeTrophy(12, 'pippin')];
  for (const it of items) {
    for (const level of [5, it.il, it.il + 12]) {
      for (let temper = 0; temper <= temperLimit(it); temper++) {
        it.temper = temper;
        const original = structuredClone(it), result = forgeQuote(fullTarget(it, level), level);
        const expected = byHand(it, level), reverse = byHand(it, level, true);
        assert.deepEqual(it, original);
        assert.equal(result.cost, expected.cost);
        assert.equal(result.cost, result.raising + result.tempering);
        assert.equal(result.saving, reverse.cost - expected.cost);
        assert.equal(result.cost > 0, canImprove(it, level));
        assert.ok(result.saving >= 0);
        assert.deepEqual(result.result, expected.result);
        assert.deepEqual(result.result, reverse.result);
        assert.notEqual(result.result.st, it.st);
        if (it.imp) assert.notEqual(result.result.imp, it.imp);
        if (it.dmg) assert.notEqual(result.result.dmg, it.dmg);
      }
    }
  }
});

function setup() {
  const crew = newAccount(), h = crew.heroes[0];
  h.gear = Object.fromEntries(Object.keys(SLOTS).map(k => [k, makeItem(9, 2, k)]));
  h.gear.sword.locked = true;
  h.gear.chest.temper = 3;
  h.shards = 1000000;
  h.bag = [makeItem(13, 3, 'helm')];
  h.parcel = [makeItem(11, 3, 'ring')];
  const b = rememberBuild(h, 0, 'First');
  const tiles = { ...h.gear, helm: h.bag[0], ring: h.parcel[0] };
  b.gear.helm = tiles.helm.id;
  b.gear.ring = tiles.ring.id;
  const targets = Object.values(tiles).map(it => fullTarget(it, 23));
  return { h, crew, tiles, targets, b };
}

test('one payment can upgrade seven real pieces across worn, bag, hold and other saved outfits', () => {
  const { h, crew, tiles, targets, b } = setup();
  const before = structuredClone(h);
  const plan = planUpgrades(h, 23, targets);
  assert.equal(plan.rows.length, 7);
  assert.ok(plan.rows.some(r => r.place === 'bag') && plan.rows.some(r => r.place === 'hold'));
  const expected = Object.values(tiles).map(it => byHand(it, 23));
  const total = expected.reduce((n, r) => n + r.cost, 0);
  assert.equal(plan.cost, total);
  assert.ok(plan.saving > 0);
  assert.deepEqual(h, before);
  targets[0].temper = 1;
  plan.rows[0].result.st.inc = 100;
  plan.rows[0].cost = 0;
  plan.cost = 0;
  assert.ok(plan.apply(h, 23));
  assert.equal(h.shards, before.shards - total);
  assert.equal(h.shards, plan.remaining);
  assert.deepEqual(Object.values(tiles), expected.map(e => e.result));
  const restored = planBuild(h, crew.chart, b);
  for (const [k, it] of Object.entries(tiles)) assert.equal(restored.change.gear[k], it);
  assert.equal(h.gear.sword.locked, true);
  assert.deepEqual(h.gear.ring, before.gear.ring);
  assert.equal(plan.apply(h, 23), false);
  assert.deepEqual(decode(JSON.stringify(crew)).heroes[0], h);
});

test('tempering and raising are independent, with a zero-price preview and exact-funds boundary', () => {
  const { h } = setup(), it = h.gear.chest;
  const temper = forgeQuote({ it, temper: 5, raise: false }, 23);
  assert.equal(temper.result.temper, 5);
  assert.equal(temper.result.il, it.il);
  assert.equal(temper.cost, temperCost(it) + temperCost({ ...it, temper: 4 }));
  const raise = forgeQuote({ it, temper: 3, raise: true }, 23);
  assert.equal(raise.result.temper, 3);
  assert.equal(raise.result.il, 23);
  assert.equal(raise.cost, raiseCost(it, 23));
  const none = planUpgrades(h, 23, [{ it, temper: 3, raise: false }]);
  assert.equal(none.cost, 0);
  assert.ok(!none.apply(h, 23));
  h.shards = temper.cost - 1;
  const partial = () => planUpgrades(h, 23, [{ it, temper: 5, raise: false }]);
  const low = partial();
  assert.equal(low.remaining, -1);
  assert.ok(!low.apply(h, 23));
  h.shards++;
  assert.ok(partial().apply(h, 23));
  assert.equal(h.shards, 0);
  assert.equal(it.temper, 5);
});

test('revalidate both the bill and its owner before upgrading anything', () => {
  for (const change of [
    d => { d.h.shards--; }, d => { d.h.builds[0].name = 'Renamed'; },
    d => { d.h.gear.sword.temper++; }, d => { d.h.parcel[0].locked = true; },
    d => { d.h.bag[0] = { ...d.h.bag[0] }; }, d => { d.h.gear.sword = { ...d.h.gear.sword }; },
    d => { d.h.bag.push(d.h.parcel.pop()); }, d => d.h.bag.push(d.h.parcel[0]),
    d => { d.h.gear.helm.st.inc = 2; }, d => { d.h.talents.c1 = 1; },
    d => { d.h = { ...d.h }; }, d => { d.level = 26; },
  ]) {
    const d = { ...setup(), level: 23 };
    const plan = planUpgrades(d.h, d.level, d.targets);
    change(d);
    const before = structuredClone(d.h);
    assert.equal(plan.apply(d.h, d.level), false);
    assert.deepEqual(d.h, before);
  }
});

test('a forged preview cannot lower or overtemper gear, temper jewellery, or raise to the current level', () => {
  const { h } = setup(), it = h.gear.chest;
  for (const temper of [0, 2, 7, 10000, 3.5, -1, '4', NaN, Infinity]) {
    assert.equal(forgeQuote({ it, temper, raise: false }, 23), null);
  }
  const target = fullTarget(it, 23);
  assert.equal(forgeQuote(target, it.il), null);
  assert.equal(forgeQuote(target, Infinity), null);
  assert.equal(forgeQuote({ it: h.gear.ring, temper: 1, raise: true }, 23), null);
  assert.equal(planUpgrades(h, 23, [target, target]), null);
  assert.equal(planUpgrades(h, 23, [{ ...target, it: { ...it } }]), null);
  assert.equal(planUpgrades(h, 23, []), null);
});

test('the best fully tempered copy can differ from the best base roll and stays out of spares', () => {
  const { h } = setup();
  const m = MYTHICS.find(m => m.slot === 'sword');
  const item = (n, dmg) => ({ ...makeItem(21, 3, null, m), dmg: [n, n * 2], st: { dmg }, imp: {} });
  const current = item(80, 75), future = item(120, 0), low = item(65, 0);
  h.gear.sword = { ...makeItem(25, 2, 'sword'), dmg: [500, 700] };
  h.bag = [current, low];
  h.parcel = [future];
  h.stowCopies = true;
  const before = structuredClone(h);
  const { byItem } = gearCopies(h, 21), group = byItem.get(current).group;
  assert.equal(group.best.it, current);
  assert.equal(group.roll.it, current);
  assert.equal(group.peak.it, future);
  assert.equal(group.peak.spare, false);
  assert.equal(byItem.get(low).spare, true);
  assert.match(reviewStoredScrap(h, [future], 21).rows[0].caution, /after forging/);
  assert.equal(stowDrop({ ...h, parcel: [] }, future, 21), false);
  assert.deepEqual(h, before);
});
