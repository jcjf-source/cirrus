// Opt-in roll preferences per hero. Each rule stands alone. A base stat,
// set bonus or mythic power never counts as a random affix.
import { AFF, SLOTS, STAT, affixRange } from './items.js';

export const MAX_WANTED = 4;
export const MAX_RULES = 6;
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

function readRule(rule) {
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

// Retain the single-rule shape for existing heroes. Additional preferences
// are flat, never nested. Invalid extras cannot erase a valid first rule.
export function wantedRules(rule) {
  if (!rule) return [];
  const { also, ...first } = rule;
  return [first, ...(also || [])];
}

const identity = r => [r.slot, r.rarity, r.minimum, r.needed, ...[...r.stats].sort()].join('/');
const pack = ([first, ...also]) => also.length ? { ...first, also } : first;

export function readWanted(input) {
  const first = readRule(input);
  if (!Array.isArray(input?.also)) return first;
  const keep = new Map();
  if (first) keep.set(identity(first), first);
  for (const raw of input.also.slice(0, MAX_RULES - 1)) {
    const extra = readRule(raw);
    if (extra && !keep.has(identity(extra))) keep.set(identity(extra), extra);
  }
  return pack([...keep.values()]);
}

export function wantedDraft(drafts) {
  if (!drafts.length || drafts.length > MAX_RULES) return { error: 'Choose up to ' + MAX_RULES + ' rules' };
  const seen = new Map(), rules = [];
  for (let i = 0; i < drafts.length; i++) {
    const rule = readRule(drafts[i]);
    if (!rule) return { error: 'Finish rule ' + (i + 1), index: i };
    const key = identity(rule);
    if (seen.has(key)) return { error: 'Rules ' + seen.get(key) + ' and ' + (i + 1) + ' are the same', index: i };
    seen.set(key, i + 1);
    rules.push(rule);
  }
  return { rule: pack(rules) };
}

function line(rule, it, k) {
  if (!rule || it.rarity < rule.rarity || (rule.slot && rule.slot !== it.slot) || !rule.stats.includes(k)) return false;
  return quality(it, k)?.percent >= rule.minimum;
}
export function wantedLine(rule, it, k) {
  return line(rule, it, k) || !!rule?.also?.some(r => line(r, it, k));
}

function matches(rule, it) {
  if (!rule || !it?.st || it.rarity < rule.rarity || (rule.slot && rule.slot !== it.slot)) return false;
  let n = 0;
  for (const k of rule.stats) {
    if (quality(it, k)?.percent >= rule.minimum && ++n >= rule.needed) return true;
  }
  return false;
}
export function matchesRoll(rule, it) {
  return matches(rule, it) || !!rule?.also?.some(r => matches(r, it));
}

export const wanted = (hero, it) => matchesRoll(hero?.wanted, it);

// Each real item is one find, even if two rules would both protect it.
// Report the selected rule's overlap separately in the editor.
export function wantedCounts(hero, rules, selected) {
  let current = 0, overlap = 0;
  function count(items) {
    let n = 0;
    for (const it of items) {
      let hits = 0, chosen = false;
      for (let i = 0; i < rules.length; i++) {
        if (!matches(rules[i], it)) continue;
        hits++;
        if (selected === i) chosen = true;
      }
      if (hits) n++;
      if (chosen) {
        current++;
        if (hits > 1) overlap++;
      }
    }
    return n;
  }
  return { bag: count(hero.bag), hold: count(hero.parcel), worn: count(Object.values(hero.gear)), current, overlap };
}
