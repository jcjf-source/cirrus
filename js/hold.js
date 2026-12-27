// Equipment already rolled on this island stays a single object. Reserve a
// set piece or mythic for the ship until the hero picks it up. The save sees
// the reservation in the ordinary v2 hold, never in a second inventory.
import { BAG_SIZE } from './items.js';

const pending = new WeakMap();
export const onIsland = (hero, it) => !!pending.get(hero)?.has(it);
export function reserveDrop(hero, it) {
  if (!(it.set || it.myth) || onIsland(hero, it)) return false;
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
