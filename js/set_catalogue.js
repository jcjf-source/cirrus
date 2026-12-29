// The four realm sets have class-specific translations in items.js. These
// suits instead belong to one path each. Resolve saved items by ID without
// consulting the currently displayed book (a crew may contain every class).
import { ARENA_SETS } from './arena_sets.js';
import { HUNT_SETS } from './hunt_sets.js';
import { BELL_SETS } from './bell_sets.js';
import { pathId } from './paths.js';

function collection(job, list) {
  return list.map(({ pieces, bonuses, ...entry }) => ({
    ...entry, job,
    pieces: pieces.map(([slot,base,name]) => ({ slot, base, name, set: entry.id })),
    rows: bonuses.map((text,i) => ({ n: i + 2, text })),
  }));
}
const byJob = {
  gladiator: collection('gladiator', ARENA_SETS),
  huntsman: collection('huntsman', HUNT_SETS),
  penitent: collection('penitent', BELL_SETS),
};
export const PATH_SETS = Object.values(byJob).flat();
const index = new Map(PATH_SETS.map(s => [s.id, s]));
export const pathSet = id => index.get(id);
export const pathSetsFor = hero => byJob[hero.job] || [];
export const setMatches = (set, hero) => !set?.path || !!hero && set.job === hero.job && set.path === pathId(hero);
export const wornCount = (gear, set) => set.pieces.reduce((n, p) => n + (gear[p.slot]?.set === set.id), 0);
export const setStyle = set => set.variant === 'signature' ? 'Signature' : 'Alternate';
