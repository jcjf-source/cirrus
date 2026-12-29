// Review both bag actions on a copy. Resolve against the current objects
// again when applying, so a stale preview cannot replace or destroy gear.
import { SLOTS, statsOf, scrapValue } from './items.js';
import { manualOnly, protectedItem } from './inventory.js';

const score = (s, gear) => statsOf(gear, s.talents, s.lvl, s).worth;
const automatic = (s, it) => it && !manualOnly(it) && !manualOnly(s.gear[it.slot]) && s.bag.includes(it);

// A pair can be an upgrade even if neither piece wins alone. Consider
// groups from one set as well as individual upgrades. At most four slots
// per set, using the strongest available copy of each in this outfit.
function bestMove(s, gear, candidates, current) {
  const sets = new Map();
  let best, high = current * 1.01;
  function consider(move) {
    const value = score(s, { ...gear, ...move });
    if (value > high || (!best && value >= current && Object.keys(move).some(slot => !gear[slot]))) {
      high = value;
      best = move;
    }
    return value;
  }
  for (const it of candidates) {
    const value = consider({ [it.slot]: it });
    if (!it.set) continue;
    if (!sets.has(it.set)) sets.set(it.set, {});
    const slots = sets.get(it.set);
    if (!slots[it.slot] || slots[it.slot].value < value) slots[it.slot] = { it, value };
  }
  for (const group of sets.values()) {
    const items = Object.values(group).map(row => row.it);
    for (let mask = 3; mask < (1 << items.length); mask++) {
      if (!(mask & (mask - 1))) continue;
      const move = {};
      for (const [i, it] of items.entries()) if (mask & (1 << i)) move[it.slot] = it;
      consider(move);
    }
  }
  return best;
}

export function suggestWear(s, visible) {
  const gear = { ...s.gear };
  const moves = [];
  let candidates = visible.filter(it => automatic(s, it));
  while (candidates.length) {
    const move = bestMove(s, gear, candidates, score(s, gear));
    if (!move) break;
    Object.assign(gear, move);
    for (const it of Object.values(move)) moves.push({ it, from: s.gear[it.slot] });
    candidates = candidates.filter(it => !move[it.slot]);
  }
  return moves;
}

export function gearPreview(s, moves) {
  const gear = { ...s.gear };
  for (const { it, from } of moves) {
    if (!automatic(s, it) || !Object.hasOwn(SLOTS, it.slot) || gear[it.slot] !== from || s.gear[it.slot] !== from) return null;
    gear[it.slot] = it;
  }
  return gear;
}

// Preserve bag order, locks, item identity and all saved-build references.
// Clearing a previously empty slot from the bag simply frees one space.
export function wearSuggested(s, moves) {
  if (!moves.length) return false;
  const gear = gearPreview(s, moves);
  if (!gear) return false;
  const swaps = new Map(moves.map(({ it, from }) => [it, from]));
  s.bag = s.bag.map(it => swaps.has(it) ? swaps.get(it) : it).filter(Boolean);
  s.gear = gear;
  for (const it of swaps.keys()) delete it.fresh;
  return true;
}

export function scrapQuote(s, list, below) {
  if (![2, 3].includes(below) || new Set(list).size !== list.length) return null;
  const ceiling = score(s, s.gear) * 1.01;
  let total = 0;
  for (const it of list) {
    if (!s.bag.includes(it) || it.rarity >= below || protectedItem(s, it) || !s.gear[it.slot] ||
        score(s, { ...s.gear, [it.slot]: it }) > ceiling) return null;
    total += scrapValue(it);
  }
  return total;
}
