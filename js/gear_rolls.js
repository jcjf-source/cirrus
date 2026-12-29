// Compare copies in the actual outfit. The same drop can help a saved
// build while doing nothing for the gear the player currently wears.
import { SLOTS, SKILLS, statsOf, compareCopies, weaponName } from './data.js';
import { copyKey } from './gear_family.js';
export { copyKey };
import { skillPreview } from './skill_rules.js';
import { buildAt } from './loadouts.js';
import { gearIndex, draftGear, canStage, stagePiece, saveDrafts } from './build_draft.js';
import { gearCheckpoint } from './inventory.js';
import { wanted, matchesRoll } from './wanted.js';
import { pathId, savedPath } from './paths.js';

const hits = ['fissure', 'whirl', 'leap', 'chain', 'night'];
export const ROLL_GOALS = {
  worth: 'Gear score', get dps() { return weaponName() + ' DPS'; }, life: 'Life', armour: 'Armour',
};
// This module loads before the active hero is selected.
for (const k of hits) Object.defineProperty(ROLL_GOALS, k, { enumerable: true, get: () => SKILLS[k].name + ' hit' });
const above = (a, b) => a > b + Math.max(0.000001, Math.abs(b) * 0.0005);

export function canFindRolls(hero) {
  const seen = new Set();
  for (const it of [...Object.values(hero.gear), ...hero.bag, ...hero.parcel]) {
    const key = copyKey(it);
    if (key && seen.has(key)) return true;
    if (key) seen.add(key);
  }
  return false;
}

function suggestions(stock, index, goal, wantedOnly, finds) {
  const { hero } = stock;
  if (typeof goal !== 'string' || !Object.hasOwn(ROLL_GOALS, goal)) return null;
  if (stock.rows.size !== Object.keys(hero.gear).length + hero.bag.length + hero.parcel.length) return null;
  const build = index === null ? null : buildAt(hero, index);
  const draft = build && draftGear(stock, build);
  if (index !== null && !draft) return null;
  if (draft && Object.keys(draft.issues).length) return { reason: 'Choose replacements for missing or duplicate items in Edit gear first.' };
  const outfit = Object.freeze({
    job: hero.job, ...savedPath(hero, build || hero),
    gear: Object.freeze({ ...(draft?.original || hero.gear) }), talents: draft?.talents || hero.talents,
    mods: build?.mods || hero.mods, socket: build ? build.socket : hero.socket,
  });
  const stats = gear => statsOf(gear, outfit.talents, hero.lvl, outfit);
  const measure = st => hits.includes(goal) ? skillPreview(st, goal, outfit.mods[goal]).hit : st[goal];
  const before = stats(outfit.gear), start = measure(before);
  if (!Number.isFinite(start)) return null;
  if (goal === 'armour' && before.naked) return { reason: 'Naked to the Sky removes all armour. Choose another stat.' };
  if (hits.includes(goal) && SKILLS[goal].lvl > hero.lvl) return { reason: SKILLS[goal].name + ' unlocks at level ' + SKILLS[goal].lvl + '.' };
  const groups = new Map();
  const keys = Object.fromEntries(Object.entries(outfit.gear).map(([slot, it]) => [slot, copyKey(it)]));
  let locked = 0, ambiguous = 0, excluded = 0, copies = 0;
  for (const { it, slot, place } of stock.rows.values()) {
    if (finds && (place === 'worn' || !finds.has(it))) continue;
    const old = outfit.gear[slot];
    if (!old || old === it || !keys[slot] || copyKey(it) !== keys[slot]) continue;
    copies++;
    if (old.locked || it.locked) { locked++; continue; }
    if (!canStage(stock, old) || !canStage(stock, it)) { ambiguous++; continue; }
    // True covers every active rule. A selected rule narrows the search
    // without changing what the hero protects elsewhere.
    if (wantedOnly && !matchesRoll(wantedOnly === true ? hero.wanted : wantedOnly, it)) { excluded++; continue; }
    if (!groups.has(slot)) groups.set(slot, [old]);
    groups.get(slot).push(it);
  }
  // Optimise one slot at a time. Revisit the earlier ones when a later
  // choice reaches a cap. Equal outcomes favour keeping the old piece.
  const picks = { ...outfit.gear }, slots = Object.keys(SLOTS).filter(k => groups.has(k));
  let lastChange;
  search: for (let pass = 0; pass < slots.length; pass++) {
    for (const slot of slots) {
      // The other slots are identical to the last time we scored this
      // one. Another lap would select exactly the same pieces.
      if (lastChange === slot) break search;
      const variants = groups.get(slot);
      // Small groups cost less to evaluate directly.
      const evaluate = variants.length > 8 && compareCopies(picks, slot, outfit.talents, hero.lvl, outfit);
      let best = outfit.gear[slot], top = -Infinity, worth = -Infinity;
      for (const candidate of variants) {
        const st = evaluate ? evaluate(candidate) : stats({ ...picks, [slot]: candidate });
        const n = measure(st);
        if (!Number.isFinite(n)) continue;
        if (top === -Infinity || above(n, top) || best !== outfit.gear[slot] && n === top && st.worth > worth) {
          best = candidate;
          top = n;
          worth = st.worth;
        }
      }
      if (picks[slot] !== best) lastChange = slot;
      picks[slot] = best;
    }
    if (!lastChange) break;
  }
  const rows = slots.filter(slot => picks[slot] !== outfit.gear[slot]).map(slot => {
    const it = picks[slot], old = outfit.gear[slot], place = stock.rows.get(it).place;
    return Object.freeze({ slot, it, old, place, match: wanted(hero, it) });
  });
  return { outfit, rows: Object.freeze(rows), copies, locked, ambiguous, excluded, goal, before, start, build, draft, stats, measure };
}

// A lower-scoring item in the current outfit can be a winner for a
// different saved allocation. Protect exactly what Better rolls offers
// on its default setting, including the effect of simultaneous swaps.
export function buildUpgrades(hero, pickup, finds) {
  const upgrades = new Map();
  if (!hero.builds?.length) return upgrades;
  const stock = gearIndex(hero), seen = new Map();
  for (const build of hero.builds) {
    // On pickup, ignore outfits that cannot use this particular copy.
    if (pickup) {
      const target = stock.bySlot[pickup.slot].get(build.gear[pickup.slot]);
      if (!target || target.locked || copyKey(target) !== copyKey(pickup)) continue;
    }
    // Builds that differ only in their skill forms or fragment have the
    // same gear score. Rate their slots once and retain every build name.
    const signature = JSON.stringify([build.gear, build.stars, pathId(hero, build)]);
    if (!seen.has(signature)) {
      const best = suggestions(stock, build.index, 'worth', false)?.rows || [];
      // The best of one voyage can still be useful to a saved outfit
      // when the hold contains an even stronger copy from an earlier run.
      const recent = finds ? suggestions(stock, build.index, 'worth', false, finds)?.rows || [] : [];
      seen.set(signature, new Set([...best, ...recent].map(row => row.it)));
    }
    for (const it of seen.get(signature)) {
      if (!upgrades.has(it)) upgrades.set(it, []);
      upgrades.get(it).push(build);
    }
  }
  return upgrades;
}

export function findRolls(hero, index = null, goal = 'worth', wantedOnly = false, finds) {
  const result = suggestions(gearIndex(hero), index, goal, wantedOnly, finds);
  if (!result || result.reason) return result;
  const { outfit, rows, copies, locked, ambiguous, excluded, before, start, build, draft, stats, measure } = result;
  const unchanged = gearCheckpoint(hero);
  let pending = true;
  const sameBuild = () => !build || buildAt(hero, index) === build;
  const current = s => pending && unchanged(s) && sameBuild();
  function preview(selected = rows.map(r => r.slot)) {
    if (!Array.isArray(selected) || !selected.length) return null;
    const chosen = rows.filter(row => selected.includes(row.slot));
    if (chosen.length !== selected.length || !current(hero)) return null;
    const gear = { ...outfit.gear };
    for (const { slot, it } of chosen) gear[slot] = it;
    const after = stats(gear), end = measure(after);
    const improves = Number.isFinite(end) && above(end, start);
    function apply(s) {
      if (!improves || !current(s)) return null;
      let restore;
      if (draft) {
        const old = { ...build.gear };
        const next = { ...draft, edits: {} };
        if (!chosen.every(r => stagePiece(next, r.slot, r.it)) || !saveDrafts(s, [next])) return null;
        restore = () => { build.gear = old; };
      } else {
        // A straight exchange in the original store works with a full
        // bag and retains the ordering of every other piece.
        const original = { gear: { ...s.gear }, bag: s.bag.slice(), parcel: s.parcel.slice() };
        const bag = s.bag.slice(), parcel = s.parcel.slice(), marks = [];
        for (const { old, it, place } of chosen) {
          const store = place === 'bag' ? bag : parcel;
          const i = store.indexOf(it);
          if (i < 0 || s.gear[it.slot] !== old) return null;
          store[i] = old;
          if (Object.hasOwn(it, 'fresh')) marks.push([it, it.fresh]);
        }
        Object.assign(s, { bag, parcel, gear: { ...gear } });
        for (const [it] of marks) delete it.fresh;
        restore = () => {
          Object.assign(s, original);
          for (const [it, value] of marks) it.fresh = value;
        };
      }
      pending = false;
      const intact = gearCheckpoint(s);
      let active = true;
      return live => {
        if (!active || !intact(live) || !sameBuild()) return false;
        active = false;
        restore();
        return true;
      };
    }
    return { chosen, change: { ...outfit, gear: { ...gear } }, after, end, improves, apply };
  }
  return { outfit, rows, copies, locked, ambiguous, excluded, goal, before, start, build, current, preview };
}
