import test from 'node:test';
import assert from 'node:assert/strict';
import { SLOTS, referenceRare, statsOf } from '../js/items.js';
import { forgeQuote, fullTarget, planUpgrades, temperLimit } from '../js/forge_plan.js';
import { suggestUpgrades } from '../js/forge_budget.js';
import { fresh } from '../js/saves.js';

function outfit(talents = {}) {
  const h = fresh();
  h.lvl = 30;
  Object.assign(h.talents, talents);
  h.gear = Object.fromEntries(Object.keys(SLOTS).map((slot, i) => {
    const it = referenceRare(14 + i % 5, slot, null, ['inc', 'life', 'armour', 'dmg']);
    if (it.arm) it.temper = 3;
    return [slot, it];
  }));
  h.shards = 1000000;
  return h;
}

// Slow independent enumeration for small outfits. No assumptions about the
// value of armour or the order in which upgrade combinations are visited.
function exhaustive(h, pieces, level, limits) {
  const gear = { ...h.gear }, best = limits.map(() => ({ worth: -Infinity, cost: 0 }));
  function visit(i, cost) {
    if (i === pieces.length) {
      const { worth } = statsOf(gear, h.talents, h.lvl);
      limits.forEach((limit, j) => {
        const b = best[j];
        if (cost <= limit && (worth > b.worth || worth === b.worth && cost < b.cost)) best[j] = { cost, worth };
      });
      return;
    }
    const it = pieces[i];
    for (const raise of it.il < level ? [true, false] : [false]) {
      for (let temper = it.temper || 0; temper <= temperLimit(it); temper++) {
        const q = forgeQuote({ it, temper, raise }, level);
        gear[it.slot] = q.result;
        visit(i + 1, cost + q.cost);
      }
    }
  }
  visit(0, 0);
  return best;
}

test('budget matches exhaustive scoring, including ties, irregular prices and a lower forge level', () => {
  for (const talents of [{ c1: 1, c2: 1 }, { dK: 1 }, { tK: 1 }]) {
    const h = outfit(talents);
    const { sword, helm, gloves, ring } = h.gear;
    const pieces = [gloves, sword, helm, ring];
    const limits = [0, 5, 169, 250, 379, 730, 1500, 2500, 4450, 7800, 15000, 1000000];
    const before = structuredClone(h);
    for (const level of [16, 28]) {
      const expected = exhaustive(h, pieces, level, limits);
      for (const [i, limit] of limits.entries()) {
        const { cost, worth, targets } = suggestUpgrades(h, pieces, level, limit);
        assert.deepEqual({ cost, worth }, expected[i]);
        assert.deepEqual(targets.map(q => q.it), pieces);
        assert.equal(planUpgrades(h, level, targets).cost, cost);
      }
    }
    assert.deepEqual(h, before);
  }
});

test('the full outfit never spends more than the cap and extra funds cannot lower the suggested score', () => {
  const h = outfit(), pieces = Object.values(h.gear);
  const level = 35;
  let previous = 0;
  for (const limit of [0, 1000, 3200, 4000, 5500, 6500, 10000, 19000, 50000, 200000]) {
    const { cost, worth, targets } = suggestUpgrades(h, pieces, level, limit);
    assert.ok(cost <= limit && worth >= previous);
    previous = worth;
    assert.ok(planUpgrades(h, level, targets));
  }
  const plan = planUpgrades(h, level, pieces.map(it => fullTarget(it, level)));
  plan.apply(h, level);
  assert.equal(previous, statsOf(h.gear, h.talents, h.lvl).worth);
});

test('a saved Naked to the Sky build still raises useful affixes but never pays to temper armour', () => {
  const h = outfit({ dK: 1 }), pieces = Object.values(h.gear);
  const plan = suggestUpgrades(h, pieces, 35, 1000000);
  for (const q of plan.targets.filter(q => q.it.arm)) {
    assert.equal(q.temper, q.it.temper);
    assert.equal(q.raise, true);
  }
  const max = suggestUpgrades(h, pieces.filter(it => it.arm), 10, 1000000);
  assert.equal(max.cost, 0);
  assert.equal(max.before, max.worth);
});

test('never charge for a rounding tie and never budget for another copy with the same number', () => {
  const h = outfit(), helm = h.gear.helm;
  helm.arm = 1;
  helm.temper = 0;
  assert.equal(suggestUpgrades(h, [helm], 1, 99999).cost, 0);
  for (const pieces of [[], [helm, helm], [{ ...helm }], [null]]) assert.equal(suggestUpgrades(h, pieces, 18, 1000), null);
  for (const limit of [-1, NaN, '100', Infinity, .25]) assert.equal(suggestUpgrades(h, [helm], 18, limit), null);
});
