// Gear comparisons and collection rules share the same catalogue.
// Keep the original separate from rares carrying an imprinted power.
import { MYTHICS, REALM_SETS, PATH_SETS } from './items.js';

export const ROLL_TARGETS = new Map();
for (const m of MYTHICS) {
  ROLL_TARGETS.set('myth.' + m.id, { ...m, rarity: 3, group: 'Mythics', lines: 4 });
}
for (const set of [...REALM_SETS, ...PATH_SETS]) for (const p of set.pieces) {
  ROLL_TARGETS.set('set.' + set.id + '.' + p.slot + '.' + p.base, { ...p, set: set.id, rarity: 2, group: set.name, lines: 3 });
}

export function copyKey(it) {
  if (!it || it.trophy || it.signature || (it.myth && it.set)) return null;
  if (typeof (it.myth || it.set) !== 'string' || typeof it.slot !== 'string' || !Number.isInteger(it.base)) return null;
  const key = it.set ? 'set.' + it.set + '.' + it.slot + '.' + it.base : 'myth.' + it.myth;
  const target = ROLL_TARGETS.get(key);
  return target && target.rarity === it.rarity && target.slot === it.slot && target.base === it.base ? key : null;
}
