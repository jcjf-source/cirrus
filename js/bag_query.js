// A view onto the bag or hold. Keep the saved order and item identities intact.
import { baseName, itemLines, MYTHICS, RARITY, SLOTS, setOf } from './items.js';
import { bagMatches, protectedItem } from './inventory.js';
import { suggestWear } from './bag_plan.js';
import { wanted } from './wanted.js';
import { BOSSES } from './bosses.js';
import { FOES } from './data.js';
import { inspectPiece, setFocus } from './set_labels.js';

export const BAG_ORDERS = {
  fresh: 'New first', gain: 'Best gain', level: 'Level', rarity: 'Rarity', slot: 'By slot',
};
const slots = Object.keys(SLOTS);
const rank = it => it.rarity + (it.set ? 0.5 : 0);
const normal = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '');
const terms = text => normal(text).trim().split(/\s+/).filter(Boolean);

function searchText(hero, it) {
  const boss = it.signature || it.trophy?.boss;
  const set = setOf(it);
  const builds = hero.builds?.filter(b => b.gear[it.slot] === it.id).map(b => b.name);
  return normal([
    it.name, it.slot, SLOTS[it.slot], baseName(it), RARITY[it.rarity].name,
    it.locked && 'locked', it.fresh && 'new', builds?.length && 'saved build ' + builds.join(' '),
    wanted(hero, it) && 'wanted roll',
    it.temper && 'forged tempered', it.raised && 'forged raised', it.recut && 'forged swapped',
    it.graft && 'forged grafted', it.myth && it.rarity === 2 && 'forged imprinted mythic',
    it.set && 'set', set?.name, it.myth && MYTHICS.find(m => m.id === it.myth)?.name,
    set?.path && ['path subclass', set.id, set.job, set.path, setFocus(set), set.metric, set.hint].join(' '),
    it.signature && 'boss rare carry', it.trophy && 'trophy deathless', BOSSES[boss]?.name,
    it.champion && 'champion prize ' + it.champion, it.champion && FOES[it.champion]?.name,
    ...itemLines(it, 0, hero).map(l => l.text),
  ].filter(Boolean).join(' '));
}

// A large, stable stock can reuse the description across keystrokes.
// The caller discards the index along with its inventory snapshot.
export function matchingItems(hero, items, { slot, view = 'all', search = '', descriptions }, values) {
  const words = terms(search);
  return items.filter(it => {
    if (!bagMatches(hero, it, slot, view, (hero.gear && !hero.gear[it.slot]) || values?.get(it) > 1.01)) return false;
    if (!words.length) return true;
    let haystack = descriptions?.get(it);
    if (haystack === undefined) {
      haystack = searchText(hero, it);
      descriptions?.set(it, haystack);
    }
    // The chosen path or staged outfit can change between keystrokes.
    // Cache the description, never whether the powers would activate.
    const suit = it.set && setOf(it)?.path && inspectPiece(hero, it);
    if (suit) haystack += ' ' + normal(suit.label);
    // "Active" in a rule (for instance an active feather) says nothing
    // about whether a second piece would bring this suit online.
    return words.every(word => word === 'active' || word === 'dormant' ? suit?.[word] : haystack.includes(word));
  });
}

// Rank empty slots by their actual gain. They still count as useful finds
// and must stay out of the scrap list. Set bonuses can make a pair worth
// wearing even when neither piece would improve this outfit on its own.
export function bagSelection(hero, { slot, view, search, order = 'fresh' }, values) {
  const pool = matchingItems(hero, hero.bag, { slot, search, view: view === 'upgrade' ? 'all' : view }, values);
  const upgrades = suggestWear(hero, pool);
  const recommended = new Set(upgrades.map(m => m.it));
  const shown = view === 'upgrade' ? pool.filter(it =>
    !hero.gear[it.slot] || values.get(it) > 1.01 || recommended.has(it)) : pool;
  const bag = sortedBag(shown, order, values);
  const below = view === 'scrap' ? 3 : Math.max(2, hero.sift);
  const junk = bag.filter(it => hero.gear[it.slot] && it.rarity < below && !protectedItem(hero, it) && values.get(it) <= 1.01);
  return { bag, below, junk, upgrades };
}

// Ties keep the usual rarity / level order. The fresh flag is ignored when
// comparing rolls, so reading a card cannot move it up or down that list.
export function sortedBag(visible, order, values) {
  const compare = {
    fresh: (a, b) => Number(!!b.fresh) - Number(!!a.fresh),
    gain: (a, b) => values.get(b) - values.get(a),
    level: (a, b) => b.il - a.il,
    slot: (a, b) => slots.indexOf(a.slot) - slots.indexOf(b.slot),
  }[order];
  return visible.slice().sort((a, b) => compare?.(a, b) || rank(b) - rank(a) || b.il - a.il);
}
