// Equipment already rolled on this island stays a single object. Reserve a
// valuable drop for the ship until the hero picks it up. The save sees
// the reservation in the ordinary v2 hold, never in a second inventory.
import { BAG_SIZE } from './items.js';
import { finishHunt } from './set_hunts.js';
import { wanted } from './wanted.js';

const pending = new WeakMap();
export const onIsland = (hero, it) => !!pending.get(hero)?.has(it);
// Changing a preference cannot revoke a reservation already made for
// this physical item. That reservation still travels with the ship.
export const isKept = (it, hero) => !!(it.champion || it.set || it.myth || onIsland(hero, it));
export function reserveDrop(hero, it) {
  if (onIsland(hero, it) || !isKept(it) && !wanted(hero, it)) return false;
  if (!pending.has(hero)) pending.set(hero, new Set());
  pending.get(hero).add(it);
  return true;
}
export function pickedUp(hero, it) {
  pending.get(hero)?.delete(it);
}
export function withHold(crew, hero) {
  const drops = pending.get(hero);
  if (!drops?.size || !crew.heroes.includes(hero)) return crew;
  return { ...crew, heroes: crew.heroes.map(s => s === hero ? { ...s, parcel: [...s.parcel, ...drops] } : s) };
}
export function deliverDrops(hero) {
  const drops = pending.get(hero);
  if (!drops?.size) return null;
  pending.delete(hero);
  for (const it of drops) hero.parcel.push(it);
  finishHunt(hero);
  return drops;
}

// Claim a selection in hold order. A full bag leaves every other piece
// where it is. Locks and build references travel with the original item.
export function claimItems(hero, selected) {
  const requested = new Set(selected);
  const taken = [];
  hero.parcel = hero.parcel.filter(it => {
    if (hero.bag.length >= BAG_SIZE || !requested.delete(it)) return true;
    hero.bag.push(it);
    it.fresh = 1;
    taken.push(it);
    return false;
  });
  return taken;
}

// Unlike "claim first", a hand-picked group moves together or stays
// where it is. Preserve storage order, locks and build references.
export function moveStored(hero, items, to) {
  const source = to === 'hold' ? 'bag' : to === 'bag' ? 'parcel' : null;
  const target = to === 'hold' ? 'parcel' : 'bag';
  const wanted = new Set(items);
  if (!source || !items.length || wanted.size !== items.length ||
      (to === 'bag' && items.length + hero.bag.length > BAG_SIZE)) return false;
  const moving = [], left = [];
  for (const it of hero[source]) (wanted.has(it) ? moving : left).push(it);
  if (moving.length !== items.length || new Set(moving).size !== items.length ||
      hero[target].some(it => wanted.has(it)) || Object.values(hero.gear).some(it => wanted.has(it))) return false;
  hero[source] = left;
  for (const it of moving) {
    if (to === 'bag') it.fresh = 1;
    hero[target].push(it);
  }
  return true;
}

// Only physical drops still on this cleared island can be retrieved.
// Match by identity. Older saves can contain duplicate item IDs.
export function islandItems(g) {
  if (g.mode !== 'play' || g.leaving || !g.paused || !g.s.finished || g.report?.result !== 'clear') return [];
  return g.loot.filter(l => !l.gone && !l.sift && !l.it.coin && !isKept(l.it, g.s))
    .map(l => l.it).sort((a, b) => b.rarity - a.rarity || b.il - a.il);
}

export function collectIslandItems(g, selected) {
  const wanted = new Set(selected), taken = new Set();
  const h = g.s;
  for (const it of islandItems(g)) {
    if (h.bag.length >= BAG_SIZE) break;
    if (!wanted.delete(it) || h.gear[it.slot] === it || h.bag.includes(it) || h.parcel.includes(it)) continue;
    h.bag.push(it);
    it.fresh = 1;
    g.report.spoils.note(it, 'taken');
    taken.add(it);
  }
  if (taken.size) {
    finishHunt(h);
    g.loot = g.loot.filter(l => {
      if (!taken.has(l.it)) return true;
      g.removeDrop(l);
      return false;
    });
    g.clearBagReminder();
  }
  return [...taken];
}
