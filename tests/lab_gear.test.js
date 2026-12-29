import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SLOTS, BASES, MYTHICS, affixPool, affixRange, drawBase, heroLook, itemsFor, makeItem, makeSignature,
  makeTrophy, raiseItem, referenceMythic, referenceRare, rerollAffix, starter, statsOf, TEMPER_MAX, temperMul,
} from '../js/items.js';
import { selectClass } from '../js/data.js';
import { SIGNATURES, validSignature } from '../js/spoils.js';
import { TROPHIES, TROPHY_MODS, trophyStats, validTrophy } from '../js/trophies.js';
import { PATHS, pickPath } from '../js/paths.js';
import { PATH_SETS, wornCount } from '../js/set_catalogue.js';
import { setRank } from '../js/set_effects.js';
import { LAB_MAX_IL, labOptions, labSlot, labRoll, labGear, labGearDifferences, labRecipes, labSuit } from '../js/lab_gear.js';

const slots = Object.keys(SLOTS);
const jobs = Object.keys(PATHS);
const hero = { job: 'gladiator' };
const json = x => JSON.parse(JSON.stringify(x));
test.afterEach(() => selectClass());

test('every base and named drop is available in its class and slot, with legal min and max rolls', () => {
  for (const job of jobs) {
    const h = { job }, kit = itemsFor(h);
    const setIds = new Set(kit.SETS.map(s => s.id));
    assert.equal(setIds.size, 10);
    for (const slot of slots) {
      const options = labOptions(h, slot);
      const byKind = kind => options.filter(o => o.kind === kind).map(o => o.id);
      assert.equal(new Set(options.map(o => o.key)).size, options.length);
      assert.equal(byKind('empty').length, slot === 'sword' ? 0 : 1);
      assert.equal(byKind('starter').length, slot === 'sword' ? 1 : 0);
      assert.deepEqual(byKind('base'), kit.BASES[slot].map((_, i) => i));
      assert.deepEqual(byKind('myth'), kit.MYTHICS.filter(m => m.slot === slot).map(m => m.id));
      assert.deepEqual(byKind('set'), kit.SETS.filter(s => s.pieces.some(p => p.slot === slot)).map(s => s.id));
      assert.deepEqual(byKind('signature'), Object.keys(SIGNATURES).filter(id => SIGNATURES[id].slot === slot));
      assert.deepEqual(byKind('trophy'), Object.keys(TROPHIES).filter(id => TROPHIES[id].slot === slot));
      for (const option of options) for (const pct of [0, 100]) {
        const input = labRoll({ key: option.key, il: 27, count: 4 }, pct);
        const { item, recipe, rolls, pool } = labSlot(h, slot, input);
        if (option.kind === 'empty') {
          assert.equal(item, null);
          assert.deepEqual(rolls, []);
          continue;
        }
        assert.equal(item.name, option.name);
        assert.equal(item.slot, slot);
        assert.equal(item.base, option.base);
        assert.equal(item.il, 27);
        assert.equal(item.rarity, option.kind === 'starter' ? 0 : option.kind === 'myth' ? 3 : 2);
        assert.equal(recipe.count, option.kind === 'starter' ? 0 : option.kind === 'base' || option.kind === 'myth' ? 4 : 3);
        assert.equal(Object.keys(item.st).length, recipe.count);
        assert.ok(Object.keys(item.st).every(k => pool.includes(k)));
        if (option.kind === 'trophy') assert.ok(validTrophy(item));
        if (option.kind === 'signature') assert.ok(validSignature(item));
        if (option.kind === 'set') assert.equal(item.set, option.id);
        if (option.kind === 'myth') assert.equal(item.myth, option.id);
        for (const r of rolls) {
          assert.equal(r.pct, pct);
          assert.equal(r.value, pct ? r.hi : r.lo);
          assert.equal(typeof r.percent, 'boolean');
          assert.equal(recipe.rolls[r.key], pct);
        }
      }
    }
  }
});

test('ordinary items use the real Common, Enchanted and Rare base ranges and legal affix counts', () => {
  for (const job of jobs) {
    const h = { job }, kit = itemsFor(h);
    for (const slot of slots) for (const [base] of kit.BASES[slot].entries()) {
      const key = 'base:' + base;
      const fallback = labSlot(h, slot, { key, il: 23 });
      assert.equal(fallback.item.rarity, 2);
      assert.equal(fallback.recipe.count, 3);
      for (const [rarity, counts] of [[0, [0]], [1, [1, 2]], [2, [3, 4]]]) {
        const input = { key, il: 23, rarity, count: 9, imprint: 'daybreak' };
        assert.equal(labSlot(h, slot, input).recipe.count, counts[0]);
        for (const count of counts) for (const pct of [0, 100]) {
          const { recipe, item, option, imprints } = labSlot(h, slot, labRoll({ ...input, count }, pct));
          const real = drawBase(23, rarity, slot, base, (a, b) => pct ? b : a, kit.BASES);
          assert.equal(item.rarity, rarity);
          assert.deepEqual(option.lines, counts);
          assert.deepEqual(item.imp, real.imp);
          assert.deepEqual(item.dmg, real.dmg);
          assert.equal(item.arm, real.arm);
          assert.equal(recipe.count, count);
          assert.equal(new Set(recipe.affixes).size, count);
          assert.equal(Object.keys(item.st).length, count);
          if (rarity < 2) {
            assert.deepEqual(imprints, []);
            assert.ok(!item.myth);
          }
        }
      }
    }
  }
});

test('starter weapons have fixed damage, no implicit and preserve their real temper and forge scaling', () => {
  for (const job of jobs) {
    const h = { job }, real = starter(job);
    for (const il of [1, 23]) {
      if (il > 1) { raiseItem(real, il); real.temper = 3; }
      const recipes = labRecipes(h, { sword: real });
      assert.equal(recipes.sword.key, 'starter');
      const model = labSlot(h, 'sword', labRoll({ ...recipes.sword, rarity: 2, count: 4, imprint: 'daybreak' }, 100));
      assert.deepEqual({ ...model.item, id: real.id }, real);
      assert.deepEqual(model.rolls, []);
      assert.deepEqual(labGearDifferences(h, { sword: real }, recipes), []);
      assert.ok(labSlot(h, 'sword', { key: 'base:0', rarity: 0, il }).item.imp);
    }
  }
  assert.equal(labSlot(hero, 'helm', { key: 'starter' }).item, null);
});

test('campaign drops and direct raises round-trip without copying identifying or inventory fields', () => {
  for (const job of jobs) for (const rarity of [0, 1, 2, 3]) {
    const h = { job };
    selectClass(h);
    const gear = Object.fromEntries(slots.map(slot => [slot, makeItem(6, rarity, slot)]));
    Object.assign(gear.sword, { name: 'Private name', locked: true, temper: 2 });
    for (const raised of [false, true]) {
      if (raised) for (const it of Object.values(gear)) raiseItem(it, 23);
      const before = json(gear);
      const recipes = json(labRecipes(h, gear));
      assert.deepEqual(gear, before);
      assert.doesNotMatch(JSON.stringify(recipes), /Private name|"locked"|"id"|"name"/);
      assert.deepEqual(labGearDifferences(h, gear, recipes), []);
      const copy = labGear(h, recipes);
      for (const slot of slots) {
        assert.equal(copy[slot].rarity, rarity);
        assert.equal(copy[slot].raised, gear[slot].raised);
        assert.deepEqual(copy[slot].st, gear[slot].st);
      }
      assert.deepEqual(statsOf(copy, {}, 5, h), statsOf(gear, {}, 5, h));
    }
  }
});

test('seeded campaign copies replay two raises, including legal recuts before and after the second raise', () => {
  const random = Math.random;
  let seed = 882774, paired = 0, intermediate = 0, final = 0;
  try {
    Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32;
    for (const job of jobs) for (const from of [1, 6, 10, 17, 22]) {
      const h = { job };
      selectClass(h);
      const gear = Object.fromEntries(slots.map(slot => [slot, makeItem(from, 2, slot)]));
      gear.sword = makeTrophy(from, 'pascal');
      gear.helm = makeSignature(from, 'doves');
      const check = outfit => {
        const before = json(outfit), recipes = json(labRecipes(h, outfit));
        assert.deepEqual(outfit, before);
        assert.deepEqual(labGearDifferences(h, outfit, recipes), []);
        const copy = labGear(h, recipes);
        assert.deepEqual(statsOf(copy, {}, 18, h), statsOf(outfit, {}, 18, h));
        for (const recipe of Object.values(recipes)) {
          if (recipe.raisedVia) paired++;
          for (const level of Object.values(recipe.rerolled || {})) {
            if (level === recipe.raisedVia) intermediate++;
            else if (level === recipe.il) final++;
            else assert.fail('recut outside a forge stop');
          }
        }
      };
      check(gear);
      for (const it of Object.values(gear)) raiseItem(it, from + 6);
      check(gear);
      const recut = json(gear);
      for (const it of Object.values(recut)) rerollAffix(it, Object.keys(it.st)[0]);
      check(recut);
      for (const outfit of [gear, recut]) {
        for (const it of Object.values(outfit)) raiseItem(it, from + 15);
        check(outfit);
        for (const it of Object.values(outfit)) rerollAffix(it, Object.keys(it.st)[1]);
        check(outfit);
      }
    }
  } finally {
    Math.random = random;
  }
  assert.ok(paired && intermediate && final, 'the sample must exercise every forge stage');
});

test('forged recipes preserve only legal stages, affixes and sliders, including a twice-raised starter', () => {
  const sword = starter();
  raiseItem(sword, 5);
  raiseItem(sword, 21);
  const recipes = labRecipes(hero, { sword });
  assert.ok(recipes.sword.raisedVia);
  assert.deepEqual(labGearDifferences(hero, { sword }, recipes), []);
  assert.deepEqual(labSlot(hero, 'sword', labRoll(recipes.sword, 100)).item.dmg, sword.dmg);

  const raw = { key: 'base:0', il: 21, raisedFrom: 1, raisedVia: 6, affixes: ['dmg', 'crit', 'echo'],
    rerolled: { dmg: 6, crit: 21, echo: 18, life: 21, min: 21, constructor: 6 }, quality: 72.345 };
  const { recipe } = labSlot(hero, 'sword', raw);
  assert.deepEqual(recipe.rerolled, { dmg: 6, crit: 21 });
  const copy = labGear(hero, { sword: recipe });
  assert.deepEqual(labGearDifferences(hero, copy, labRecipes(hero, copy)), []);
  copy.sword.temper = 4;
  assert.deepEqual(labRecipes(hero, copy, { sword: recipe }).sword, { ...recipe, temper: 4 });
  for (const pct of [0, 100]) {
    const model = labSlot(hero, 'sword', labRoll(recipe, pct));
    assert.equal(model.recipe.raisedVia, 6);
    assert.deepEqual(model.recipe.rerolled, recipe.rerolled);
    assert.ok(model.rolls.every(row => row.value === (pct ? row.hi : row.lo)));
  }
  for (const via of [1, 21, 200, 6.1, '6', Infinity]) {
    const invalid = labSlot(hero, 'sword', { ...raw, raisedVia: via }).recipe;
    assert.equal(invalid.raisedVia, undefined);
    assert.deepEqual(invalid.rerolled, { crit: 21 });
  }
  const invalid = labSlot(hero, 'sword', { ...raw, raisedFrom: 0 }).recipe;
  assert.equal(invalid.raisedVia, undefined);
  assert.equal(invalid.rerolled, undefined);
});

test('legacy rolls that cannot be reproduced are flagged by slot and never become stat overrides', () => {
  const gear = labGear(hero, labSuit(hero, '', 19));
  gear.sword.dmg[0] = 1e10;
  gear.helm.imp = { crit: 1e10 };
  gear.helm.raised = true;
  gear.ring.st.legacy = 1e10;
  const recipes = labRecipes(hero, gear);
  assert.deepEqual(labGearDifferences(hero, gear, recipes), ['sword', 'helm', 'ring']);
  const copy = labGear(hero, recipes);
  assert.ok(copy.sword.dmg[0] < 1e10);
  assert.equal(copy.helm.imp.crit, undefined);
  assert.equal(copy.ring.st.legacy, undefined);
  for (const rarity of [3, -1, '1', [], Infinity]) {
    const { item, recipe } = labSlot(hero, 'sword', { key: 'base:4', il: 12, rarity, raisedFrom: 1 });
    assert.equal(item.rarity, 2);
    assert.equal(recipe.raisedFrom, undefined);
  }

  const high = labGear(hero, { sword: { key: 'base:0', il: LAB_MAX_IL, raisedFrom: 173, quality: 19 } });
  assert.deepEqual(labGearDifferences(hero, high, labRecipes(hero, high)), []);
  high.sword.st.dmg = Number.MAX_VALUE;
  high.sword.recut = Number.MAX_SAFE_INTEGER;
  const fallback = labRecipes(hero, high);
  assert.equal(fallback.sword.raisedFrom, undefined);
  assert.deepEqual(labGearDifferences(hero, high, fallback), ['sword']);
});

test('a forge copy retains its source level and exact percentiles when another slot or temper changes', () => {
  const recipes = labSuit(hero, '', 19);
  recipes.sword = labSlot(hero, 'sword', { key: 'base:0', rarity: 1, count: 2,
    il: 19, raisedFrom: 17, quality: 72.345 }).recipe;
  const gear = labGear(hero, recipes);
  gear.sword.temper = 4;
  delete gear.boots;
  const next = labRecipes(hero, gear, json(recipes));
  assert.equal(next.boots.key, 'empty');
  assert.deepEqual(next.sword, { ...recipes.sword, temper: 4 });
  assert.deepEqual(labGearDifferences(hero, gear, next), []);
  const high = labSlot(hero, 'sword', labRoll(next.sword, 100));
  assert.equal(high.recipe.raisedFrom, 17);
  assert.ok(high.rolls.every(r => r.value === r.hi));
});

test('the editor uses practice midpoint rolls and always reads the requested class without touching live equipment or RNG', () => {
  const before = starter('gladiator');
  const random = Math.random;
  try {
    Math.random = () => { throw Error('preview consumed world RNG'); };
    for (const job of jobs) {
      const h = { job }, kit = itemsFor(h);
      const sword = labSlot(h, 'sword', { key: 'base:0' });
      assert.equal(sword.item.name, kit.BASES.sword[0].name);
      assert.equal(sword.rolls.find(r => r.key === 'dmg').label, kit.STAT.dmg[0]);
      assert.equal(labSlot(h, 'sword', { key: 'myth:daybreak' }).item.name, kit.MYTHICS[0].name);
      const gear = labGear(h, labSuit(h, kit.SETS.at(-1).id, 25, true));
      assert.deepEqual(labGear(h, labRecipes(h, gear)), gear);
      assert.deepEqual(labGear(h, labSuit(h, kit.SETS.at(-1).id, 25, true)), gear);
    }
  } finally {
    Math.random = random;
  }
  assert.equal(starter().id, before.id + 1);
  assert.equal(BASES, itemsFor(hero).BASES);
  for (const job of jobs) {
    const h = { job };
    selectClass(h);
    for (const slot of slots) {
      const { item, recipe } = labSlot(h, slot, { key: 'base:0', il: 17 });
      const rare = referenceRare(17, slot, null, recipe.affixes);
      assert.deepEqual({ ...item, id: rare.id }, rare);
    }
    for (const m of MYTHICS) {
      const { item, recipe } = labSlot(h, m.slot, { key: 'myth:' + m.id, il: 15 });
      const myth = referenceMythic(15, m, recipe.affixes);
      assert.deepEqual({ ...item, id: myth.id }, myth);
    }
  }
});

test('set shortcuts outfit all slots at level one, and hybrid pieces respect both teams’ overlap', () => {
  for (const set of PATH_SETS) {
    const h = { job: set.job };
    pickPath(h, set.path);
    const partner = PATH_SETS.find(s => s.path === set.path && s !== set);
    for (const hybrid of [false, true]) {
      const recipes = labSuit(h, set.id, 1, hybrid);
      const gear = labGear(h, recipes);
      assert.deepEqual(Object.keys(gear), slots);
      assert.equal(new Set(Object.values(gear).map(it => it.id)).size, 7);
      assert.ok(Object.values(gear).every(it => it.il === 1));
      assert.ok(Object.values(recipes).every(r => Object.values(r.rolls).every(n => n === 50)));
      const st = statsOf(gear, {}, 1, h);
      assert.equal(heroLook(gear).set, set.id);
      assert.equal(setRank({ s: h, st }, set.id), 4);
      assert.equal(setRank({ s: h, st }, partner.id), wornCount(gear, partner));
      assert.ok(hybrid ? [2, 3].includes(wornCount(gear, partner)) : !wornCount(gear, partner));
      assert.ok(Object.values(gear).every(it => it.set === set.id || it.set === partner.id || it.rarity === 2 && !it.myth));
    }
  }
  for (const set of itemsFor(hero).REALM_SETS) {
    const gear = labGear(hero, labSuit(hero, set.id, 12, true));
    assert.equal(wornCount(gear, set), set.pieces.length);
    assert.equal(Object.values(gear).filter(it => it.set).length, set.pieces.length);
  }
});

test('independent damage, armour, affixes, temper, trophy and imprint rolls all reach the combat sheet', () => {
  const sword = {
    key: 'base:4', il: 18, temper: 4, count: 4, imprint: 'horizon',
    affixes: ['dmg', 'crit', 'inc', 'echo'], rolls: { min: 0, max: 100, dmg: 100, crit: 0, inc: 35, echo: 82 },
  };
  const chest = { key: 'base:0', il: 14, temper: 6, affixes: ['armour', 'life', 'area'], rolls: { arm: 0, armour: 100 } };
  const gear = labGear(hero, { sword, chest, helm: { key: 'empty' } });
  const { rolls } = labSlot(hero, 'sword', sword);
  assert.deepEqual(Object.keys(gear), ['sword', 'chest']);
  assert.deepEqual(gear.sword.dmg, [rolls[0].lo, rolls[1].hi]);
  assert.equal(gear.sword.st.dmg, affixRange('dmg', 18)[1]);
  assert.equal(gear.sword.st.crit, affixRange('crit', 18)[0]);
  assert.equal(gear.chest.arm, labSlot(hero, 'chest', chest).rolls[0].lo);
  const st = statsOf(gear, {}, 12, hero);
  assert.equal(st.myth.horizon, 1);
  assert.equal(st.min, gear.sword.dmg[0] * temperMul(gear.sword) + gear.sword.st.dmg);
  assert.equal(st.armour, Math.round(gear.chest.arm * temperMul(gear.chest)) + gear.chest.st.armour);

  const ticket = { key: 'trophy:pascal', il: 19, imprint: 'horizon', rolls: { trophy: 100 } };
  const prize = labSlot(hero, 'sword', ticket).item;
  const mod = TROPHY_MODS[TROPHIES.pascal.omen];
  assert.equal(prize.trophy.roll, mod.max);
  assert.equal(prize.myth, 'horizon');
  assert.equal(trophyStats(prize)[mod.cost], -mod.loss / 100);
  for (const key of ['signature:aurelienne', 'set:sunkeep', 'myth:daybreak']) {
    const slot = labSlot(hero, 'sword', { ...ticket, key });
    assert.equal(slot.imprints.length, 0);
    assert.equal(slot.recipe.imprint, '');
    assert.notEqual(slot.item.myth, 'horizon');
  }
});

test('copying an outfit into an editor and back preserves real drops and awkward rounding ties', () => {
  const tie = labSlot(hero, 'gloves', { key: 'base:0', il: 6, affixes: ['s_chain'], quality: 75 }).item;
  assert.equal(tie.st.s_chain, 0.33);
  const gear = { sword: makeTrophy(22, 'pascal'), gloves: tie, helm: makeSignature(8, 'doves'),
    chest: makeItem(7, 3, 'chest'), boots: makeItem(21, 2, 'boots'), ring: makeItem(11, 2, 'ring') };
  gear.sword.myth = 'daybreak';
  gear.sword.temper = 5;
  const rebuilt = labGear(hero, json(labRecipes(hero, json(gear))));
  for (const [slot, it] of Object.entries(gear)) assert.deepEqual({ ...rebuilt[slot], id: it.id, name: it.name }, it);
  for (const slot of slots) {
    const pool = affixPool(slot);
    for (let i = 0; i < pool.length; i += 4) {
      for (const il of [1, 6, 14, 31, LAB_MAX_IL]) {
        const recipe = { key: 'base:0', il, affixes: pool.slice(i, i + 4), count: 4, quality: 71.632 };
        const gear = labGear(hero, { [slot]: recipe });
        assert.deepEqual(labGear(hero, json(labRecipes(hero, gear))), gear);
      }
    }
  }
});

test('untrusted keys, illegal combinations, duplicate affixes and non-finite rolls cannot forge powers or stats', () => {
  const h = { job: '__proto__' };
  const raw = JSON.parse('{"key":"base:0","count":4,"il":999,"name":"forged","st":{"dmg":9999},"temper":800,' +
    '"affixes":["crit","crit","__proto__","armour","echo"],"imprint":"grasp","set":"sunkeep",' +
    '"rolls":{"crit":-1,"dmg":109,"constructor":100,"__proto__":42}}');
  const original = json(raw);
  const { item, recipe } = labSlot(h, 'sword', raw);
  assert.deepEqual(raw, original);
  assert.equal(recipe.il, LAB_MAX_IL);
  assert.equal(recipe.temper, TEMPER_MAX);
  assert.equal(recipe.rolls.crit, 0);
  assert.equal(recipe.rolls.dmg, 100);
  assert.equal(new Set(recipe.affixes).size, 4);
  assert.ok(recipe.affixes.every(k => affixPool('sword').includes(k)));
  assert.ok(!item.myth && !item.set && !item.signature && !item.trophy);
  assert.equal(item.name, BASES.sword[0].name);
  assert.equal(Object.hasOwn(recipe.rolls, '__proto__'), false);
  assert.equal(Object.hasOwn(recipe.rolls, 'constructor'), false);
  assert.equal(labSlot(h, '__proto__', raw), null);
  assert.equal(labSlot(h, 'helm', { key: 'set:noonglass' }).item, null);
  assert.equal(labSlot(h, 'helm', { key: 'signature:pascal' }).item, null);
  assert.equal(labSlot(h, 'ring', { ...raw, temper: 6 }).item.temper, 0);
  assert.equal(labSlot(h, 'sword', { key: 'empty' }).item.slot, 'sword');
  assert.equal(labSlot(h, 'sword', { key: 'base:5', il: 1 }).item.il, BASES.sword[5].min);
  assert.deepEqual(Object.keys(labGear(h, Object.create({ helm: raw }))), ['sword']);
  const crazy = labSlot(h, 'sword', { key: 'base:0', il: Infinity, count: 99, rolls: { min: NaN, max: Infinity } });
  assert.equal(crazy.recipe.il, 1);
  assert.equal(crazy.recipe.count, 3);
  assert.ok(crazy.rolls.every(r => Number.isFinite(r.value) && r.pct === 50));
});
