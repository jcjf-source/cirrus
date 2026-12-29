// Shared inventory rules for the bag, auto-scrap and the forge.
import { AFF, BAG_SIZE, affixPool, affixRange, canReroll, itemLines } from './items.js';
import { wanted } from './wanted.js';

// A legacy save can contain two pieces with the same persistent id.
// Bind cells and keyboard focus to the exact live object without rewriting
// any ids in the save or in a build that refers to them.
const keys = new WeakMap();
let nextKey = 0;
export function itemKey(it) {
  if (!keys.has(it)) keys.set(it, String(++nextKey));
  return keys.get(it);
}

export function unequip(hero, it) {
  if (!it || it.slot === 'sword' || hero.gear[it.slot] !== it ||
      hero.bag.length >= BAG_SIZE || hero.bag.includes(it)) return false;
  delete hero.gear[it.slot];
  hero.bag.push(it);
  return true;
}

// A deliberate swap always returns the old piece to the same place.
// This lets a full bag stay full when dressing directly from the hold.
export function equipStored(hero, it, place = 'bag') {
  const store = place === 'bag' ? hero.bag : place === 'hold' ? hero.parcel : null;
  const slot = it?.slot, worn = hero.gear[slot], i = store?.indexOf(it) ?? -1;
  if (i < 0 || !slot || worn === it || store.lastIndexOf(it) !== i ||
      (store === hero.bag ? hero.parcel : hero.bag)?.includes(it)) return false;
  if (worn) store[i] = worn;
  else store.splice(i, 1);
  hero.gear[slot] = it;
  delete it.fresh;
  return true;
}

export const inBuild = (hero, it) => hero.builds?.some((b) => b.gear[it.slot] === it.id) || false;

// Both identity and values matter. An item may be forged in place. Two
// separate items may also have identical old numbers or identical rolls.
export function gearCheckpoint(hero) {
  const contents = () => [...Object.values(hero.gear), ...hero.bag, ...hero.parcel];
  const items = contents();
  const state = () => JSON.stringify([hero.gear, hero.bag, hero.parcel, hero.shards, hero.codex, hero.builds,
    hero.lvl, hero.job, hero.path, hero.huntPath, hero.talents, hero.mods, hero.socket, hero.wanted]);
  const stamp = state();
  return current => current === hero && stamp === state() && contents().every((it, i) => it === items[i]);
}
export const crafted = (it) => it.temper > 0 || it.recut > 0 || !!it.raised || !!it.graft || (it.rarity === 2 && it.myth);
export const protectedItem = (hero, it) => !!(it.locked || inBuild(hero, it) || it.rarity === 3 ||
  it.set || it.trophy || it.signature || crafted(it) || wanted(hero, it));
export const manualOnly = (it) => !!(it?.trophy || it?.locked || it?.signature);

export const BAG_VIEWS = {
  all: 'All items', fresh: 'New', upgrade: 'Upgrades', wanted: 'Wanted rolls', locked: 'Locked', builds: 'In builds',
  champion: 'Champion prizes', signature: 'Boss rares', trophy: 'Trophies', set: 'Set pieces', myth: 'Mythic powers',
  rare: 'Plain rares', crafted: 'Forged', scrap: 'Scrappable',
};
export const plainRare = (it) => it?.rarity === 2 && !it.trophy && !it.signature && !it.set;

export function bagMatches(hero, it, slot, view, better) {
  if (slot && slot !== it.slot) return false;
  switch (view) {
    case 'all': return true;
    case 'upgrade': return better;
    case 'wanted': return wanted(hero, it);
    case 'scrap': return !protectedItem(hero, it) && !better;
    case 'rare': return plainRare(it) && !it.myth;
    case 'builds': return inBuild(hero, it);
    case 'crafted': return !!crafted(it);
    default: return !!it[view];
  }
}

// A spare rare can pass on one line. Keep its place within the roll range,
// never a high-level flat value on a low-level piece. A graft uses this
// recipient's sole transfer. Ordinary random swaps remain available.
export function canGraft(it) {
  return plainRare(it) && !it.graft && Object.keys(it.st).some((key) => canReroll(it, key));
}
export function donors(hero, it) {
  if (!canGraft(it)) return [];
  return hero.bag.filter((q) => q !== it && q.slot === it.slot && plainRare(q) &&
    !q.myth && !q.locked && !q.graft && !inBuild(hero, q));
}
export function graftQuote(hero, it, donor, out, incoming) {
  if (!it || !(hero.bag.includes(it) || hero.gear[it.slot] === it) ||
      !donors(hero, it).includes(donor) || !Object.hasOwn(it.st, out) || !canReroll(it, out) ||
      !Object.hasOwn(donor.st, incoming) || !canReroll(donor, incoming) ||
      !affixPool(it.slot).includes(incoming) || (out !== incoming && Object.hasOwn(it.st, incoming))) return null;
  const value = donor.st[incoming];
  const [a, b] = affixRange(incoming, donor.il), [lo, hi] = affixRange(incoming, it.il);
  const q = b > a ? Math.max(0, Math.min(1, (value - a) / (b - a))) : 0.5;
  const scale = AFF[incoming][3] ? 1 : 100;
  const v = Math.round((lo + (hi - lo) * q) * scale) / scale;
  if (out === incoming && v <= it.st[out]) return null;
  const st = Object.fromEntries(Object.entries(it.st).map(([key, n]) => key === out ? [incoming, v] : [key, n]));
  const cost = 75 + 12 * it.il;
  return { st, cost, line: itemLines({ st: { [incoming]: v } }, 0, hero)[0] };
}

export function graft(hero, it, donor, out, incoming) {
  const quote = graftQuote(hero, it, donor, out, incoming);
  if (!quote || hero.shards < quote.cost) return false;
  hero.shards -= quote.cost;
  hero.bag.splice(hero.bag.indexOf(donor), 1);
  it.st = quote.st;
  it.graft = true;
  return true;
}

export function scrapBag(hero, list, valueOf) {
  let value = 0, learned;
  for (const it of list) {
    const i = hero.bag.indexOf(it);
    if (i < 0 || it.locked || inBuild(hero, it)) continue;
    hero.bag.splice(i, 1);
    value += valueOf(it);
    if (it.rarity === 3 && it.myth && !hero.codex[it.myth]) {
      hero.codex[it.myth] = 1;
      learned = it.myth;
    }
  }
  hero.shards += value;
  return { value, learned };
}
