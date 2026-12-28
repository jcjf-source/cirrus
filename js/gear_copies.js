// Evaluate all the hero's copies together, before filtering by location,
// slot or search. Matching rolls by persistent item ID would conflate
// distinct pieces in older saves. Use the live objects throughout.
import { MYTHICS, compareCopies, raiseItem, statsOf } from './items.js';
import { crafted, inBuild } from './inventory.js';
import { wanted } from './wanted.js';
import { temperLimit } from './forge_plan.js';
import { buildUpgrades, copyKey } from './gear_rolls.js';
export { copyKey };

const powers = new Map(MYTHICS.map(m => [m.id, m]));

export function baseRoll(it, level) {
  const copy = { ...it, temper: 0, st: { ...it.st }, imp: it.imp && { ...it.imp } };
  if (copy.il < level) raiseItem(copy, level);
  return copy;
}

const best = (rows, key) => rows.reduce((highest, r) =>
  r[key] > highest[key] || r[key] === highest[key] && r.preserving && !highest.preserving ? r : highest);

export function gearCopies(hero, forgeLevel = 0, { finds } = {}) {
  const score = gear => statsOf(gear, hero.talents, hero.lvl).worth;
  const worn = score(hero.gear);
  const batches = new Map();
  function rate(it, group) {
    // Three scores per copy. Reuse the fixed part of the outfit across
    // the current, equal-level and fully forged comparisons.
    if (group.rows.length < 3) return score({ ...hero.gear, [it.slot]: it }) / worn;
    if (!batches.has(group)) {
      const gear = { ...hero.gear, [it.slot]: it };
      batches.set(group, compareCopies(gear, it.slot, hero.talents, hero.lvl));
    }
    return batches.get(group)(it).worth / worn;
  }
  const groups = new Map(), byItem = new Map(), stored = [];
  function add(it, place) {
    if (!it) return;
    const key = copyKey(it) ?? it;
    if (!groups.has(key)) groups.set(key, { key, rows: [], level: it.il });
    const group = groups.get(key);
    const wearing = place === 'worn', build = inBuild(hero, it);
    const locked = !!(wearing || it.locked || build);
    const value = wearing ? 1 : rate(it, group);
    const upgrade = !wearing && (!hero.gear[it.slot] || value > 1.01);
    const match = wanted(hero, it);
    const preserving = !!(locked || crafted(it) || it.champion || it.signature || it.trophy || upgrade || match);
    const learn = it.rarity === 3 && !hero.codex[it.myth] ? powers.get(it.myth) : null;
    const row = { it, place, group, build, locked, value, upgrade, preserving, learn, match };
    group.rows.push(row);
    group.level = Math.max(group.level, it.il);
    byItem.set(it, row);
    if (!wearing) stored.push(row);
  }
  for (const it of Object.values(hero.gear)) add(it, 'worn');
  for (const it of hero.bag) add(it, 'bag');
  for (const it of hero.parcel) add(it, 'hold');
  if (hero.builds?.length && stored.some(r => r.group.rows.length > 1)) {
    for (const [it, builds] of buildUpgrades(hero, null, finds)) {
      const row = byItem.get(it);
      if (!row || row.place === 'worn') continue;
      row.betterFor = builds;
      row.preserving = true;
    }
  }
  for (const group of groups.values()) {
    const rows = group.rows;
    if (rows.length < 2) continue;
    // Don't throw out a fine low-level find just because the player has
    // already paid to raise or temper another. Use the real forge formula.
    for (const row of rows) {
      const base = baseRoll(row.it, group.level);
      row.potential = rate(base, group);
      // The best untempered roll can change at +6. The real forge may
      // also have a different ceiling than the strongest drop on hand.
      const level = forgeLevel || group.level;
      const ready = level === group.level ? base : baseRoll(row.it, level);
      ready.temper = temperLimit(ready);
      row.forged = rate(ready, group);
    }
    group.best = best(rows, 'value');
    group.roll = best(rows, 'potential');
    group.peak = best(rows, 'forged');
    for (const row of rows) {
      row.spare = !row.preserving && row !== group.best && row !== group.roll && row !== group.peak &&
        Number.isFinite(row.value) && Number.isFinite(row.potential) && Number.isFinite(row.forged);
    }
  }
  // Compare against the entire collection. Only list the selected finds.
  return { stored: finds ? stored.filter(r => finds.has(r.it)) : stored, byItem, groups };
}

// Sort the matching rows within each family, keeping the comparisons made
// against the full stock. A held piece can be the winner in a bag-only view.
export function groupedGear(filtered) {
  const groups = new Map();
  for (const row of filtered) {
    const { key } = row.group;
    if (!groups.has(key)) groups.set(key, { key, rows: [], spares: 0, bag: 0, hold: 0 });
    const group = groups.get(key);
    group.rows.push(row);
    if (row.spare) group.spares++;
    if (row.place === 'bag' || row.place === 'hold') group[row.place]++;
  }
  for (const group of groups.values()) {
    group.rows.sort((a, b) => b.value - a.value);
    group.free = group.rows.filter(row => !row.locked);
    group.first = group.rows[0];
    group.rank = group.spares ? 0 : group.first.upgrade ? 1 : group.first.group.rows.length > 1 ? 2 : 3;
  }
  return [...groups.values()].sort((a, b) => a.rank - b.rank ||
    b.first.it.rarity - a.first.it.rarity || a.first.it.name.localeCompare(b.first.it.name));
}

// Learning only takes one copy. Keep a high-potential spare over a
// weaker one, even when the weaker one has been found at a higher level.
export function toLearn(rows) {
  const chosen = new Map();
  for (const row of rows) {
    if (!row.learn || !row.spare) continue;
    const old = chosen.get(row.learn.id);
    if (!old || row.potential < old.potential ||
        (row.potential === old.potential && row.value < old.value)) chosen.set(row.learn.id, row);
  }
  return [...chosen.values()];
}

// A pickup may skip the bag, never the player's ownership. Include only
// matching rolls in this check, in their usual worn → bag → hold order.
// The new piece comes last so it cannot displace a tie.
export function stowDrop(hero, it, forgeLevel) {
  if (hero.stowCopies !== true || it.champion || it.locked || !hero.gear[it.slot]) return false;
  const key = copyKey(it);
  if (!key || crafted(it) || inBuild(hero, it) || wanted(hero, it)) return false;
  const match = item => copyKey(item) === key;
  const bag = hero.bag.filter(match), parcel = hero.parcel.filter(match);
  if (!bag.length && !parcel.length && !match(hero.gear[it.slot])) return false;
  parcel.push(it);
  // The new piece is last and unprotected, so ties always favour an
  // existing copy. Only a spare here needs the full saved-build scan.
  const group = gearCopies({ ...hero, bag, parcel, builds: [] }, forgeLevel);
  if (!group.byItem.get(it).spare) return false;
  if (!hero.builds?.length) return true;
  // The rest of a saved outfit may live outside the comparison group.
  const full = { ...hero, parcel: [...hero.parcel, it] };
  return !buildUpgrades(full, it).has(it);
}
