// The bar maps physical positions to skills. The player, cooldowns, fragments
// and gear always refer to the skill itself. The Controls menu edits the
// device's keys for each position, separately from a hero's saved layout.
import { ORDER, skillsFor } from './data.js';
import { equippedArt } from './paths.js';

export const barFor = h => h?.bar ?? ORDER;
export const savedBar = h => ({ bar: [...barFor(h)] });
export const sameBar = (a, b) => barFor(a).every((id, i) => id === barFor(b)[i]);
export const validBar = h => h.bar === undefined || (Array.isArray(h.bar) && h.bar.length === ORDER.length &&
  ORDER.every(slot => h.bar.includes(slot)));
export const actionAt = (h, slot) => barFor(h)[ORDER.indexOf(slot)] ?? slot;
export const positionOf = (h, action) => ORDER[barFor(h).indexOf(action)] ?? action;
export const abilityName = (hero, id) => equippedArt(hero, id)?.name || skillsFor(hero)[id]?.name;
export function swapActions(hero, a, b) {
  const bar = [...barFor(hero)], left = bar.indexOf(a), right = bar.indexOf(b);
  if (left < 0 || right < 0 || left === right) return false;
  [bar[left], bar[right]] = [bar[right], bar[left]];
  hero.bar = bar;
  return true;
}
