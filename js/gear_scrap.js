// The manager's scrap review covers the bag and hold in a single
// transaction. The automatic pickup filter and ordinary bag scrap still
// use their more restrictive rules.
import { scrapValue } from './items.js';
import { gearCopies } from './gear_copies.js';
import { crafted, gearCheckpoint } from './inventory.js';

function contents(s) {
  return [...Object.values(s.gear), ...s.bag, ...s.parcel];
}

function caution(row, last) {
  const { it, group, upgrade } = row;
  if (it.signature) return 'Boss rare';
  if (it.trophy) return 'Trophy';
  // Keep a whole-stack warning on the strongest piece. Flagging every
  // ordinary spare here would make "Keep highlighted" keep a whole hold.
  if (last && (it.set || it.rarity === 3)) {
    if (group.rows.length === 1) return 'Last copy';
    if (group.best === row) return 'Best now · Would lose all ' + group.rows.length + ' copies';
  }
  if (crafted(it)) return 'Forged';
  if (it.champion) return 'Champion prize';
  if (upgrade) return 'Upgrade';
  if (group.best === row) return 'Best now';
  if (group.roll === row) return 'Best base roll';
  if (group.peak === row) return 'Best after forging';
  if (group.rows.length > 1 && !row.spare) return 'Check rolls';
  return '';
}

export function reviewStoredScrap(s, items, forgeLevel, finds) {
  const allowed = new Set(items);
  if (!items.length || allowed.size !== items.length || finds && items.some(it => !finds.has(it))) return null;
  const stock = gearCopies(s, forgeLevel, { finds });
  if (stock.byItem.size !== contents(s).length) return null;
  if (items.some(it => !stock.byItem.has(it) || stock.byItem.get(it).locked)) return null;
  const intact = gearCheckpoint(s);
  let revision = 0, closed = false;
  const unchanged = hero => !closed && intact(hero);
  // Changing a tick can change which power will be learned or whether the
  // last copy is at risk. Reuse the roll scores only for this exact stock.
  function revise(hero, selected) {
    const ticket = ++revision;
    if (!unchanged(hero) || !selected.length || selected.some(it => !allowed.has(it))) return null;
    const wanted = new Set(selected);
    if (wanted.size !== selected.length) return null;
    const plan = quote(s, stock, wanted, current => {
      if (ticket !== revision || !unchanged(current)) return false;
      closed = true;
      return true;
    });
    return plan && { ...plan, unchanged, revise };
  }
  return revise(s, items);
}

function quote(s, stock, wanted, commit) {
  // Keep the comparison order from the manager, including adjacent copies.
  const rows = [];
  const powers = new Set();
  const all = new Map();
  let value = 0, freed = 0, risks = 0;
  for (const it of wanted) {
    const row = stock.byItem.get(it), { group } = row;
    if (!all.has(group)) all.set(group, group.rows.every(r => wanted.has(r.it)));
    const warning = [row.match && 'Wanted roll', row.betterFor && 'Upgrade for ' + row.betterFor.map(b => b.name).join(', '),
      caution(row, all.get(group))].filter(Boolean).join(' · ');
    rows.push({ ...row, caution: warning });
    if (warning) risks++;
    if (row.learn) powers.add(row.learn);
    if (row.place === 'bag') freed++;
    value += scrapValue(it);
  }
  if (!Number.isFinite(value) || value <= 0 || !Number.isFinite(s.shards + value)) return null;

  function apply(hero, allowRisk = false) {
    if ((risks && !allowRisk) || !commit(hero)) return null;
    const bag = s.bag.slice(), hold = s.parcel.slice(), shards = s.shards, codex = { ...s.codex };
    s.bag = bag.filter(it => !wanted.has(it));
    s.parcel = hold.filter(it => !wanted.has(it));
    s.shards += value;
    for (const power of powers) s.codex[power.id] = 1;

    // Only the immediately preceding review can be undone, while the
    // manager is still open. Never restore a spent shard or double a roll.
    const intact = gearCheckpoint(s);
    const lost = JSON.stringify([...wanted]);
    let restored = false;
    return current => {
      if (restored || !intact(current) || lost !== JSON.stringify([...wanted])) return false;
      restored = true;
      Object.assign(s, { bag, parcel: hold, shards, codex });
      return true;
    };
  }
  return { rows, learned: [...powers], value, freed, risks, apply };
}
