// One opt-in roll preference per hero. A base stat, set bonus or mythic
// power never counts as a random affix. Reading a preference is pure.
import { AFF, SLOTS, STAT, affixRange } from './items.js';

export const MAX_WANTED = 4;
export const LIMITS = [0, 50, 75, 100];
export const affixName = k => STAT[k][0].replace(/^./, c => c.toUpperCase());
export const affixNumber = (k, v) => STAT[k][1] ? Math.round(v * 100) + '%' : v.toLocaleString('en-GB');

const pools = new Map(Object.entries(AFF).map(([k, [,, slots]]) => [k, new Set(slots.split(' '))]));
export const rollsOn = (slot, k) => pools.get(k)?.has(slot) ?? false;

// The top quarter is measured along the actual displayed interval for
// this item level. Discrete values can tie. Every maximum roll qualifies.
export function quality(it, k) {
  if (!it.st || !Object.hasOwn(it.st, k) || !rollsOn(it.slot, k) || !Number.isFinite(it.st[k])) return;
  const [low, high] = affixRange(k, it.il);
  const v = it.st[k];
  const position = high === low ? (v >= high ? 1 : 0) : (v - low) / (high - low);
  return { low, high, percent: Math.max(0, Math.min(100, Math.floor(100 * position + 1e-7))) };
}

export function possibleSlots(stats, needed) {
  return Object.keys(SLOTS).filter(slot => stats.filter(k => rollsOn(slot, k)).length >= needed);
}

export function readWanted(rule) {
  if (!rule || typeof rule !== 'object' || Array.isArray(rule)) return;
  const { stats, needed, slot, minimum, rarity } = rule;
  if (!Array.isArray(stats) || !stats.length || stats.length > MAX_WANTED || new Set(stats).size !== stats.length ||
      !stats.every(k => typeof k === 'string' && pools.has(k)) ||
      !Number.isInteger(needed) || needed < 1 || needed > stats.length ||
      !LIMITS.includes(minimum) || ![1, 2, 3].includes(rarity)) return;
  const slots = possibleSlots(stats, needed);
  if (!slots.length || slot !== '' && !slots.includes(slot)) return;
  return { stats: [...stats], needed, slot, minimum, rarity };
}

export function wantedLine(rule, it, k) {
  if (!rule || it.rarity < rule.rarity || (rule.slot && rule.slot !== it.slot) || !rule.stats.includes(k)) return false;
  return quality(it, k)?.percent >= rule.minimum;
}
export function matchesRoll(rule, it) {
  if (!rule || !it?.st || it.rarity < rule.rarity || (rule.slot && rule.slot !== it.slot)) return false;
  let n = 0;
  for (const k of rule.stats) {
    if (quality(it, k)?.percent >= rule.minimum && ++n >= rule.needed) return true;
  }
  return false;
}
export const wanted = (hero, it) => matchesRoll(hero?.wanted, it);
