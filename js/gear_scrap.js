// The manager's scrap review covers the bag and hold in a single
// transaction. The automatic pickup filter and ordinary bag scrap still
// use their more restrictive rules.
import { scrapValue } from './items.js';
import { gearCopies } from './gear_copies.js';
import { crafted } from './inventory.js';

function contents(s) {
  return [...Object.values(s.gear), ...s.bag, ...s.parcel];
}

// Both identity and values matter. A rolled item can be forged in place,
// and two different items can have identical rolls or identical old IDs.
function checkpoint(s) {
  const items = contents(s);
  const state = () => JSON.stringify([s.gear, s.bag, s.parcel, s.shards, s.codex, s.builds, s.lvl, s.talents, s.wanted]);
  const stamp = state();
  return hero => hero === s && stamp === state() && contents(s).every((it, i) => it === items[i]);
}

function caution(row, last) {
  const { it, group, upgrade } = row;
  if (it.signature) return 'Boss rare';
  if (it.trophy) return 'Trophy';
  if (last && (it.set || it.rarity === 3)) return 'Last copy';
  if (crafted(it)) return 'Forged';
  if (it.champion) return 'Champion prize';
  if (upgrade) return 'Upgrade';
  if (group.best === row) return 'Best now';
  if (group.roll === row) return 'Best base roll';
  if (group.peak === row) return 'Best after forging';
  return '';
}

export function reviewStoredScrap(s, items, forgeLevel) {
  const wanted = new Set(items);
  if (!items.length || wanted.size !== items.length) return null;
  const stock = gearCopies(s, forgeLevel);
  if (stock.byItem.size !== contents(s).length) return null;
  // Keep the comparison order from the manager, including adjacent copies.
  const rows = items.map(it => stock.byItem.get(it));
  if (rows.some(r => !r || r.locked)) return null;

  const powers = new Set();
  const all = new Map();
  let value = 0, freed = 0, risks = 0;
  for (const row of rows) {
    const { group, it } = row;
    if (!all.has(group)) all.set(group, group.rows.every(r => wanted.has(r.it)));
    row.caution = [row.match && 'Wanted roll', caution(row, all.get(group))].filter(Boolean).join(' · ');
    if (row.caution) risks++;
    if (row.learn) powers.add(row.learn);
    if (row.place === 'bag') freed++;
    value += scrapValue(it);
  }
  if (!Number.isFinite(value) || value <= 0 || !Number.isFinite(s.shards + value)) return null;

  const unchanged = checkpoint(s);
  let used = false;
  function apply(hero, allowRisk = false) {
    if (used || (risks && !allowRisk) || !unchanged(hero)) return null;
    used = true;
    const bag = s.bag.slice(), hold = s.parcel.slice(), shards = s.shards, codex = { ...s.codex };
    s.bag = bag.filter(it => !wanted.has(it));
    s.parcel = hold.filter(it => !wanted.has(it));
    s.shards += value;
    for (const power of powers) s.codex[power.id] = 1;

    // Only the immediately preceding review can be undone, while the
    // manager is still open. Never restore a spent shard or double a roll.
    const intact = checkpoint(s);
    const lost = JSON.stringify([...wanted]);
    let restored = false;
    return current => {
      if (restored || !intact(current) || lost !== JSON.stringify([...wanted])) return false;
      restored = true;
      Object.assign(s, { bag, parcel: hold, shards, codex });
      return true;
    };
  }
  return { rows, learned: [...powers], value, freed, risks, apply, unchanged };
}
