// Staging area for the book and for assigning one find to several builds.
// Items stay exactly where they are until the player actually equips a build.
import { SLOTS, statsOf } from './items.js';
import { buildAt, validBuild } from './loadouts.js';
import { wanted } from './wanted.js';
import { pathId, savedPath } from './paths.js';

const slots = Object.keys(SLOTS);
const owns = (o, slot) => Object.hasOwn(o, slot);

export function gearIndex(hero) {
  const rows = new Map(), bySlot = Object.fromEntries(slots.map(slot => [slot, new Map()]));
  function add(it, place) {
    const { slot, id } = it, ids = bySlot[slot];
    const row = { it, slot, id, place };
    rows.set(it, row);
    ids.set(id, ids.has(id) ? null : it); // A legacy collision cannot identify a unique piece.
  }
  for (const it of Object.values(hero.gear)) add(it, 'worn');
  for (const it of hero.bag) add(it, 'bag');
  for (const it of hero.parcel) add(it, 'hold');
  return { hero, rows, bySlot };
}

export function draftGear(stock, build) {
  if (!validBuild(build, stock.hero) || buildAt(stock.hero, build.index) !== build) return null;
  const original = {}, issues = {};
  for (const [slot, id] of Object.entries(build.gear)) {
    const it = stock.bySlot[slot].get(id);
    if (it) original[slot] = it;
    else issues[slot] = it === null ? 'Duplicate number' : 'Missing';
  }
  const talents = Object.fromEntries(['root', ...build.stars].map(k => [k, 1]));
  const profile = { job: stock.hero.job, ...savedPath(stock.hero, build) };
  return { stock, build, before: { ...build.gear }, profile, talents, original, issues, edits: {} };
}

export function draftView(draft) {
  const { original, issues, edits } = draft;
  const gear = { ...original }, unresolved = { ...issues };
  for (const [slot, it] of Object.entries(edits)) {
    if (it) gear[slot] = it;
    else delete gear[slot];
    delete unresolved[slot];
  }
  return { gear, unresolved, changes: Object.keys(edits).length };
}

export function canStage(stock, it) {
  const row = stock.rows.get(it);
  return !!row && row.slot === it.slot && row.id === it.id && stock.bySlot[row.slot].get(row.id) === it;
}

export function stagePiece(draft, slot, it) {
  if (!owns(SLOTS, slot) || (it === null ? slot === 'sword' : it?.slot !== slot || !canStage(draft.stock, it))) return false;
  if (it === draft.original[slot] || (!it && !owns(draft.before, slot))) delete draft.edits[slot];
  else draft.edits[slot] = it;
  return true;
}

export function draftStats(draft, gear) {
  return statsOf(gear, draft.talents, draft.stock.hero.lvl, draft.profile);
}

// Rank against the outfit in the book, including other staged edits and
// any set bonus they unlock. The hero's live outfit may be very different.
export function draftChoices(draft, slot) {
  const { stock } = draft, { gear } = draftView(draft);
  const baseline = draftStats(draft, gear).worth;
  const choices = [];
  for (const row of stock.rows.values()) {
    const { it, place } = row;
    if (it.slot !== slot || !canStage(stock, it)) continue;
    const gain = draftStats(draft, { ...gear, [slot]: it }).worth / baseline;
    choices.push({ it, place, gain, chosen: gear[slot] === it, match: wanted(stock.hero, it) });
  }
  return choices.sort((a, b) => Number(b.chosen) - Number(a.chosen) || Number(b.match) - Number(a.match) ||
    b.gain - a.gain || b.it.il - a.it.il);
}

function ready(hero, current, draft) {
  const { stock, build, before } = draft;
  if (stock.hero !== hero || buildAt(hero, build.index) !== build || !validBuild(build, hero) ||
      pathId(hero, build) !== pathId(draft.profile) ||
      slots.some(slot => build.gear[slot] !== before[slot])) return null;
  const { gear, unresolved, changes } = draftView(draft);
  if (!changes || Object.keys(unresolved).length) return null;
  const refs = {};
  for (const [slot, it] of Object.entries(gear)) {
    if (slot !== it.slot || !canStage(stock, it) || !canStage(current, it)) return null;
    refs[slot] = it.id;
  }
  return validBuild({ ...build, gear: refs }, hero) ? refs : null;
}

export function saveDrafts(hero, drafts) {
  if (!drafts.length || new Set(drafts.map(d => d.build)).size !== drafts.length) return false;
  // Validate every reference against the live collection again before any
  // writes. Closing a modal, importing a crew or an old ID must never redirect an edit.
  const current = gearIndex(hero), refs = drafts.map(d => ready(hero, current, d));
  if (refs.some(ref => !ref)) return false;
  drafts.forEach((draft, i) => { draft.build.gear = refs[i]; });
  return true;
}
