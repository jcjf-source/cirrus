import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MYTHICS, SETS, TEMPER_MAX, statsOf, compareCopies, referenceMythic, referenceRare, makeSignature, makeTrophy,
} from '../js/items.js';
import { trialGear, trialChoices, trialOf } from '../js/trials.js';
import { fresh } from '../js/saves.js';
import { baseRoll, gearCopies, stowDrop } from '../js/gear_copies.js';
import { temperLimit } from '../js/forge_plan.js';
import { findRolls, ROLL_GOALS } from '../js/gear_rolls.js';
import { snapshot } from '../js/loadouts.js';

const rolls = [
  ['crit', 'bossd', 'critd', 'aspd'], ['life', 'armour', 'inc', 'dmg'],
  ['s_night', 's_fissure', 'area', 's_chain'], ['cdr', 'ms', 'gain', 'loh'],
];
const stars = id => trialChoices(fresh(), 40, trialOf(id), false).talents;
const reverse = gear => Object.fromEntries(Object.entries(gear).reverse());

function verify(gear, talents, slot, copies) {
  const before = structuredClone(gear);
  const rate = compareCopies(gear, slot, talents, 40);
  for (const it of copies) {
    if (it.arm || it.dmg) it.temper = it.il % (TEMPER_MAX + 1);
    const stats = statsOf({ ...gear, [slot]: it }, talents, 40);
    assert.deepEqual(rate(it), stats, it.name + ' level ' + it.il);
  }
  assert.deepEqual(rate(gear[slot]), statsOf(gear, talents, 40));
  assert.deepEqual(gear, before);
}

test('batch ratings reproduce every stat for all original mythics with varied slot order and stars', () => {
  for (const [i, myth] of MYTHICS.entries()) {
    const gear = trialGear('toll', 30, 4);
    for (const special of [makeSignature(25, 'guest'), makeTrophy(24, 'pippin')]) gear[special.slot] = special;
    gear[myth.slot] = referenceMythic(27, myth, rolls[0]);
    const copies = Array.from({ length: 12 }, (_, j) => referenceMythic(14 + j * 2, myth, rolls[j % rolls.length]));
    delete copies[1].imp;
    verify(i % 2 ? reverse(gear) : gear, stars('solo-dK'), myth.slot, copies);
    verify(i % 2 ? gear : reverse(gear), stars('toll'), myth.slot, copies);
  }
});

test('batch ratings preserve every set threshold, including implicit and rolled stats on the same item', () => {
  for (const set of SETS) {
    const gear = trialGear('solo-tK', 26, 2);
    const piece = (p, n) => ({ ...referenceRare(n, p.slot, p, rolls[n % rolls.length]), set: set.id });
    for (const p of set.pieces) gear[p.slot] = piece(p, 28);
    for (const p of set.pieces) {
      const copies = Array.from({ length: 10 }, (_, j) => piece(p, j + 20));
      verify(gear, stars('solo-pK'), p.slot, copies);
      verify(reverse(gear), stars('thread'), p.slot, copies);
    }
  }
});

test('adding tied copies cannot redirect a swap or block the most useful drop for a saved outfit', () => {
  const h = fresh();
  Object.assign(h, { gear: trialGear('solo-tK', 17), lvl: 40, stowCopies: true, talents: stars('solo-pK') });
  h.builds = [snapshot(h, 0, 'Blade')];
  h.talents = stars('sever');
  h.bag = Object.values(trialGear('solo-tK', 28));
  const wanted = () => [null, 0].flatMap(i => Object.keys(ROLL_GOALS).map(goal => {
    const plan = findRolls(h, i, goal);
    return [plan.reason, plan.rows?.map(r => r.it.id), plan.preview?.()?.end];
  }));
  const small = wanted();
  for (let i = 0; i < 10; i++) h.parcel.push(...Object.values(trialGear('solo-tK', 28)));
  assert.deepEqual(wanted(), small);
  const drop = trialGear('solo-tK', 34).sword;
  assert.equal(stowDrop(h, drop, 32), false);
  h.parcel.push(drop);
  assert.equal(findRolls(h, 0).rows.find(r => r.slot === 'sword').it, drop);
  assert.deepEqual(gearCopies(h, 32).byItem.get(drop).betterFor, h.builds);
});

test('large copy groups compare against the complete outfit before and after forging and after in-place edits', () => {
  const h = fresh();
  Object.assign(h, { lvl: 40, gear: trialGear('sever', 31, 2), talents: stars('sever') });
  h.parcel = Array.from({ length: 14 }, (_, i) => Object.values(trialGear('toll', 13 + i * 2, i % 7))).flat();
  function verifyStock() {
    const score = gear => statsOf(gear, h.talents, h.lvl).worth;
    const worn = score(h.gear), rate = it => score({ ...h.gear, [it.slot]: it }) / worn;
    for (const r of gearCopies(h, 30).stored) {
      assert.equal(r.value, rate(r.it));
      assert.equal(r.potential, rate(baseRoll(r.it, r.group.level)));
      const ready = baseRoll(r.it, 30);
      ready.temper = temperLimit(ready);
      assert.equal(r.forged, rate(ready));
    }
  }
  verifyStock();
  h.gear.helm.st.crit = .6;
  h.gear.chest.temper = TEMPER_MAX;
  h.talents = stars('solo-dK');
  verifyStock();
});
