// Base stats stay on the item when the hero changes path. Special effects
// and their report counters belong only to the intended discipline.
import { pathRank } from './paths.js';
import { logSet } from './lab_events.js';
import { pathSet, pathSetsFor, setMatches, wornCount } from './set_catalogue.js';

export function setRank(g, id) {
  const n = g.st?.sets?.[id] || 0;
  if (!n) return 0;
  const set = pathSet(id);
  return set && setMatches(set, g.s) ? n : 0;
}

// One proc can strike a crowd. Call at the decision that spent the charge,
// separate from the ordinary hit log so misses and area hits remain legible.
export function recordSet(g, id, n = 1) {
  const report = g.report;
  if (report?.result !== 'live' || !(n > 0) || setRank(g, id) < 2) return;
  const worn = report.pathGear ??= {};
  worn[id] = Math.max(worn[id] || 0, setRank(g,id));
  const tally = report.pathSets ??= {};
  tally[id] = (tally[id] || 0) + n;
  if (report.sandbox) logSet(report,'trigger',id,n);
}

// A four-piece effect can need several earlier triggers in the same
// window. Count at the actual release, once per effect, never per victim.
// Two unpaired moons, for example, do not make an eclipse.
export function recordFourPiece(g, id, n = 1) {
  const r = g.report;
  if (r?.result !== 'live' || !(n > 0) || setRank(g, id) !== 4) return;
  const counts = r.fourPiece ??= {};
  counts[id] = (counts[id] || 0) + n;
  if (r.sandbox) logSet(r,'four',id,n);
}

// Track the highest active tier in this fight, including an unused suit.
// The opening profile remains authoritative until the first engagement.
export function recordOutfit(g) {
  const r = g.report;
  if (!r?.engaged || r.result !== 'live') return;
  for (const set of pathSetsFor(g.s)) {
    const n = setRank(g,set.id);
    if (n < 2) continue;
    const paths = r.paths ??= {};
    const row = paths[set.path] ??= { setup:0, payoff:0, final:0, rank:1 };
    if (g.s.talents) row.rank = Math.max(row.rank, pathRank(g.s));
    const ranks = r.pathGear ??= {};
    ranks[set.id] = Math.max(n,ranks[set.id] || 0);
  }
}
export function setResults(r) {
  const worn = Object.fromEntries((r.profile.equipment || []).map(it => [it.slot, it]));
  return pathSetsFor(r.profile).flatMap(set => {
    const start = setMatches(set, r.profile) ? wornCount(worn, set) : 0;
    const tier = Math.max(start, r.pathGear?.[set.id] || 0);
    return tier < 2 ? [] : [{ set, tier, count:r.pathSets?.[set.id] || 0, four:r.fourPiece?.[set.id] || 0 }];
  });
}

// Equipping a different copy also ends any stored charges. Merely
// recalculating the sheet or investing stars leaves them untouched.
export function setOutfit(g, list, last) {
  const ranks = {};
  for (const { id } of list) {
    const n = setRank(g, id);
    if (n >= 2) ranks[id] = n;
  }
  // Legacy saves may contain two distinct items with the same numeric ID.
  // Compare the equipped objects themselves. Suit progress is session-only.
  if (Object.keys(ranks).length) ranks.gear = { ...g.s.gear };
  if (last && list.every(({ id }) => last[id] === ranks[id]) &&
      (!ranks.gear || ['helm','chest','boots','gloves','sword','amulet','ring'].every(k => last.gear[k] === ranks.gear[k]))) return last;
  return ranks;
}
