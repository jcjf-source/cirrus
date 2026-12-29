import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, newAccount } from '../js/saves.js';
import { selectClass, compareCopies, statsOf, itemLines, makeItem, setsFor } from '../js/data.js';
import { pathId, pickPath, PATHS, savedPath } from '../js/paths.js';
import { PATH_SETS, pathSet, setStyle } from '../js/set_catalogue.js';
import { inspectPiece, wornSets } from '../js/set_labels.js';
import { heroSheet } from '../js/sheet.js';
import { suggestWear } from '../js/bag_plan.js';
import { matchingItems } from '../js/bag_query.js';
import { tradeoffs } from '../js/gear_actions.js';
import { copyDetails } from '../js/gear_compare.js';
import { gearCopies } from '../js/gear_copies.js';
import { gearCheckpoint } from '../js/inventory.js';
import { suggestUpgrades } from '../js/forge_budget.js';
import { findRolls } from '../js/gear_rolls.js';
import { rememberBuild, planBuild } from '../js/loadouts.js';
import { draftGear, draftChoices, draftStats, draftView, gearIndex, saveDrafts, stagePiece } from '../js/build_draft.js';

test.afterEach(() => selectClass());
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' ≠ ' + b);
const worth = h => statsOf(h.gear, h.talents, h.lvl, h).worth;
const make = piece => makeItem(12, 2, null, null, piece);
const plain = it => ({ ...it, id: 42, set: undefined });
const equip = (h, it) => { h.gear[it.slot] = it; };
function school(set) {
  const hero = { ...fresh(set.job), lvl: 20, pts: 20 };
  selectClass(hero);
  pickPath(hero, set.path);
  const other = Object.keys(PATHS[set.job]).find(id => id !== set.path);
  return { hero, other, pieces: set.pieces.map(make) };
}

test('all path sets count physical pieces on both paths and score only live thresholds', () => {
  assert.equal(PATH_SETS.length, 18);
  for (const set of PATH_SETS) {
    const { hero, other, pieces } = school(set);
    const off = { ...hero };
    pickPath(off, other);
    for (const [i, it] of pieces.entries()) {
      equip(hero, it);
      const neutral = Object.fromEntries(Object.entries(hero.gear).map(([k, it]) => [k, plain(it)]));
      const base = statsOf(neutral, hero.talents, hero.lvl, hero);
      for (const h of [hero, off]) {
        const s = statsOf(h.gear, h.talents, h.lvl, h);
        const fast = compareCopies(h.gear, it.slot, h.talents, h.lvl, h);
        const on = h === hero ? i : 0;
        assert.equal(s.sets[set.id], i + 1);
        assert.equal(s.dps, base.dps);
        assert.equal(s.life, base.life);
        close(s.worth / base.worth, [1, 1.06, 1.06 ** 2, 1.06 ** 2 * 1.09][on]);
        assert.equal(fast(it).worth, s.worth);
        assert.equal(itemLines(it, i + 1, h).filter(l => l.on).length, on);
        const sheet = heroSheet(h, 0);
        assert.equal(sheet.worth, s.worth);
        assert.equal(Object.keys(sheet.powers).filter(k => k.startsWith(set.id + '.')).length, on);
        assert.equal(sheet.suits.length, 1);
        const suit = sheet.suits[0];
        assert.equal(suit.n, i + 1);
        assert.equal(suit.active, !!on);
        assert.equal(suit.dormant, h === off);
        assert.ok(suit.label.includes(PATHS[h.job][set.path].name));
        assert.ok(suit.label.includes(setStyle(set)));
        assert.ok(suit.label.includes(h === off ? 'Dormant' : on ? 'Active' : 'Needs one more'));
        assert.equal(inspectPiece(h, { ...it }).n, i + 1, 'a new copy replaces the old piece');
      }
    }
  }
});

test('swap cards, bag search, suggestions and duplicate scores follow the chosen path immediately', () => {
  const set = pathSet('sunkeep');
  const { hero, other, pieces: [first, second] } = school(set);
  const old = plain(second);
  equip(hero, first);
  equip(hero, old);
  hero.bag = [second];
  hero.parcel = [1, 2, 3].map(id => ({ ...second, id }));
  const descriptions = new Map();
  const find = search => matchingItems(hero, hero.bag, { search, descriptions });
  const ui = { g: { s: hero, il: () => 12 }, icon: () => '', head: () => '', trophy: () => '' };
  assert.deepEqual(find('castellan subclass signature active'), [second]);
  assert.deepEqual(find(set.metric), [second]);
  assert.deepEqual(find('dormant'), []);
  assert.match(tradeoffs(hero, second, old), /Gain .*Castellan · Signature/);
  const row = gearCopies(hero).byItem.get(second);
  close(row.value, 1.06);
  close(row.potential, 1.06);
  assert.deepEqual(suggestWear(hero, hero.bag), [{ it: second, from: old }]);
  assert.match(copyDetails(ui, row), /2\/4 if worn · Active .*class="set on"/s);
  const current = gearCheckpoint(hero);
  pickPath(hero, other);
  assert.equal(current(hero), false);
  assert.deepEqual(find('castellan dormant'), [second]);
  assert.deepEqual(find('active'), []);
  assert.deepEqual(suggestWear(hero, hero.bag), []);
  const dormant = gearCopies(hero).byItem.get(second);
  assert.equal(dormant.value, 1);
  assert.equal(dormant.potential, 1);
  assert.match(copyDetails(ui, dormant), /2\/4 if worn · Dormant/);
  assert.doesNotMatch(copyDetails(ui, dormant), /class="set on"/);
  assert.match(tradeoffs(hero, second, old), /Pieces 1 → 2 .*Dormant/);
  assert.doesNotMatch(tradeoffs(hero, second, old), /Gain|Lose/);
  equip(hero, second);
  assert.match(tradeoffs(hero, old, second), /Pieces 2 → 1 .*Dormant/);
  assert.doesNotMatch(tradeoffs(hero, old, second), /Lose/);
});

test('active and dormant searches use projected thresholds, even when the effect text mentions active', () => {
  const { hero, other, pieces: [helm, amulet] } = school(pathSet('portcullis'));
  const spare = { ...helm, id: 73 };
  hero.bag = [spare, amulet, { ...plain(helm), name: 'Active ring' }];
  const descriptions = new Map();
  const find = search => matchingItems(hero, hero.bag, { search, descriptions });
  assert.deepEqual(find('feather'), [spare, amulet]);
  assert.deepEqual(find('active'), []);
  assert.deepEqual(find('dormant'), []);
  equip(hero, helm);
  assert.deepEqual(find('ACTIVE alternate'), [amulet]);
  pickPath(hero, other);
  assert.deepEqual(find('active'), []);
  assert.deepEqual(find('dormant feather'), [spare, amulet]);
  pickPath(hero, 'gaoler');
  assert.deepEqual(find('active'), [amulet]);
  delete hero.gear.helm;
  assert.deepEqual(find('active'), []);
});

test('saved gear, draft rankings and partial swaps use the path each preview will equip', () => {
  for (const id of ['loom', 'noonglass', 'censure']) {
    const set = pathSet(id);
    const { hero, other, pieces: [first, second] } = school(set);
    equip(hero, first);
    equip(hero, plain(second));
    hero.bag = [second];
    const on = rememberBuild(hero, 0, 'School');
    pickPath(hero, other);
    const off = rememberBuild(hero, 1, 'Other');
    const stock = gearIndex(hero);
    const a = draftGear(stock, on), b = draftGear(stock, off);
    for (const draft of [a, b]) {
      const ratio = draft === a ? 1.06 : 1;
      const copy = draftChoices(draft, second.slot).find(row => row.it === second);
      close(copy.gain, ratio);
      assert.ok(stagePiece(draft, second.slot, second));
      close(draftStats(draft, draftView(draft).gear).worth / worth(hero), ratio);
    }
    assert.ok(saveDrafts(hero, [a, b]));
    for (const part of ['all', 'gear']) {
      const change = planBuild(hero, newAccount().chart, on, part).change;
      const target = { ...hero, ...change };
      assert.equal(wornSets(target)[0].dormant, part === 'gear');
      close(worth(target) / worth(hero), part === 'all' ? 1.06 : 1);
    }
    const stale = draftGear(stock, on);
    assert.ok(stagePiece(stale, second.slot, hero.gear[second.slot]));
    Object.assign(on, savedPath(hero, b.profile));
    assert.equal(saveDrafts(hero, [stale]), false);
  }
});

test('a batch of better copies and forge projections keep the target build’s path', () => {
  const { hero, other, pieces: [first, second] } = school(pathSet('eyrie'));
  equip(hero, first);
  equip(hero, second);
  hero.bag = Array.from({ length: 10 }, (_, id) => ({
    ...second, id, st: { ...second.st, life: 200 + id * 20 },
  }));
  rememberBuild(hero, 0, 'Watch');
  pickPath(hero, other);
  rememberBuild(hero, 1, 'Rest');
  const active = findRolls(hero, 0), dormant = findRolls(hero, 1);
  assert.equal(pathId(active.outfit), 'falconer');
  assert.equal(pathId(active.preview().change), 'falconer');
  assert.equal(pathId(dormant.outfit), other);
  assert.equal(active.rows[0].it, hero.bag.at(-1));
  close(active.before.worth / dormant.before.worth, 1.06);
  close(active.preview().end / dormant.preview().end, 1.06);
  const forge = plan => suggestUpgrades({ ...hero, ...plan.outfit }, [first], 15, 100000);
  close(forge(active).before / forge(dormant).before, 1.06);
  close(forge(active).worth / forge(dormant).worth, 1.06);
  pickPath(hero, 'falconer');
  assert.equal(dormant.preview(), null);
});

test('realm set stats and powers stay available across school changes', () => {
  const { hero, other } = school(pathSet('sunkeep'));
  const set = setsFor(hero).find(set => set.id === 'condemned');
  for (const piece of set.pieces) equip(hero, make(piece));
  const before = worth(hero);
  pickPath(hero, other);
  assert.equal(worth(hero), before);
  assert.equal(wornSets(hero)[0].dormant, false);
  assert.deepEqual(heroSheet(hero, 0).suits, []);
  assert.ok(heroSheet(hero, 0).powers['condemned.4']);
});
