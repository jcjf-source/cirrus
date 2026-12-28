import test from 'node:test';
import assert from 'node:assert/strict';
import { BAG_SIZE, MYTHICS, itemLevel } from '../js/items.js';
import { practiceCrew, practiceKit, PRACTICE_MAX } from '../js/practice.js';
import { titleLabel } from '../js/characters.js';
import { newAccount } from '../js/saves.js';
import { planBuild, validBuilds } from '../js/loadouts.js';
import { gearCopies } from '../js/gear_copies.js';
import { findRolls } from '../js/gear_rolls.js';
import { reviewStoredScrap } from '../js/gear_scrap.js';
import { readWanted, wantedRules } from '../js/wanted.js';

test('full-bag Practice opens a separate endgame collection with four complete outfits', () => {
  const practice = practiceCrew('gear', new URLSearchParams({ level: 1, kit: 'rare' }));
  const { account } = practice, { chart, heroes: [s] } = account;
  assert.deepEqual(titleLabel({ dev: true, practice, account, s }), ['Practice', 'Level 40 · Full bag · 104 in hold']);
  assert.equal(s.lvl, PRACTICE_MAX);
  assert.equal(s.bag.length, BAG_SIZE);
  assert.ok(MYTHICS.every(m => s.codex[m.id]));
  assert.ok(validBuilds(s.builds));
  assert.equal(s.builds.length, 4);
  const pieces = [...Object.values(s.gear), ...s.bag, ...s.parcel];
  assert.equal(new Set(pieces.map(it => it.id)).size, pieces.length);
  for (const b of s.builds) {
    assert.ok(planBuild(s, chart, b).change);
    assert.ok(findRolls(s, b.index).rows.length);
  }
  assert.deepEqual(readWanted(s.wanted), s.wanted);
  assert.equal(wantedRules(s.wanted).length, 2);
  for (const other of [newAccount(), practiceCrew('').account, practiceCrew('doves').account]) {
    assert.equal(other.heroes[0].bag.length, 0);
    assert.deepEqual(other.heroes[0].codex, {});
  }
});

test('the sample Horizon can be equipped from the hold and restored without freeing a bag slot', () => {
  const { account: { heroes: [s] } } = practiceCrew('gear');
  const before = structuredClone(s);
  const [rule] = wantedRules(s.wanted);
  const change = findRolls(s, null, 'worth', rule).preview();
  assert.ok(change.improves);
  assert.deepEqual(change.chosen.map(r => [r.place, r.it.myth]), [['hold', 'horizon']]);
  const old = s.gear.sword, undo = change.apply(s);
  assert.ok(s.parcel.includes(old));
  assert.equal(s.bag.length, BAG_SIZE);
  assert.equal(s.builds[0].gear.sword, old.id);
  assert.ok(undo(s));
  assert.deepEqual(s, before);
});

test('sample cleanup frees bag slots and keeps upgrades across departures until the next fresh session', () => {
  const p = practiceCrew('gear'), { chart, heroes: [s] } = p.account;
  const forge = itemLevel(s.tier, s.lvl);
  const stock = gearCopies(s, forge);
  const spares = stock.stored.filter(r => r.spare).map(r => r.it);
  const plan = reviewStoredScrap(s, spares, forge);
  assert.ok(plan.freed > 0 && plan.freed < plan.rows.length);
  assert.equal(plan.risks, 0);
  const before = structuredClone(s);
  assert.ok(plan.apply(s));
  const edited = structuredClone(s);
  practiceKit(s, p.kit, p);
  assert.deepEqual(s, edited);
  assert.ok(s.shards > before.shards);
  assert.equal(s.bag.length, BAG_SIZE - plan.freed);
  for (const b of s.builds) {
    assert.ok(planBuild(s, chart, b).change);
    assert.ok(findRolls(s, b.index).rows.length);
  }
  assert.equal(practiceCrew('gear').account.heroes[0].bag.length, BAG_SIZE);
});
