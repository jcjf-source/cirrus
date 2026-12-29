// The count describes physical pieces. A dormant suit still contributes
// item stats, but none of its powers or their estimated gear score.
import { setOf, setsFor } from './items.js';
import { setMatches, setStyle, wornCount } from './set_catalogue.js';
import { PATHS } from './paths.js';

export const setFocus = set => PATHS[set.job][set.path].name + ' · ' + setStyle(set);

function describe(hero, set, n, preview = false) {
  const dormant = !setMatches(set, hero), active = !dormant && n >= set.rows[0].n;
  const count = n + '/' + set.pieces.length + (preview ? ' if worn' : '');
  const state = dormant ? 'Dormant' : active ? 'Active' : 'Needs one more';
  const label = set.path ? [count, state, setFocus(set)].join(' · ') : count;
  return { set, n, active, dormant, label };
}

// A replacement occupies its slot. Another copy of a worn piece does not
// increase the count. In a build editor the comparison uses the draft.
export function inspectPiece(hero, it) {
  const set = setOf(it);
  if (!set) return { n: 0, label: '' };
  const gear = hero.gear || {};
  const count = wornCount({ ...gear, [it.slot]: it }, set);
  return describe(hero, set, count, gear[it.slot] !== it);
}

export function wornSets(hero) {
  const rows = [];
  for (const set of setsFor(hero)) {
    const n = wornCount(hero.gear, set);
    if (n) rows.push(describe(hero, set, n));
  }
  return rows;
}
