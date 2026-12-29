// A crew can contain all three classes. This module never consults the
// currently displayed book when interpreting a hero, import or saved build.
import { ARENA_PATHS, ARENA_TECHNIQUES } from './arena_paths.js';
import { BELL_PATHS, BELL_TECHNIQUES } from './bell_paths.js';
import { HUNT_PATHS, HUNT_STARS, TECHNIQUES } from './hunting_skills.js';

export const PATHS = { gladiator: ARENA_PATHS, huntsman: HUNT_PATHS, penitent: BELL_PATHS };
export const MILESTONES = HUNT_STARS;
export const ARTS = { gladiator: ARENA_TECHNIQUES, huntsman: TECHNIQUES, penitent: BELL_TECHNIQUES };
const first = Object.fromEntries(Object.entries(PATHS).map(([job, paths]) => [job, Object.keys(paths)[0]]));
export const pathsOf = h => PATHS[h.job] ?? ARENA_PATHS;
export const jobForPath = id => Object.keys(PATHS).find(job => Object.hasOwn(PATHS[job], id));

// Keep the released Huntsman save field. Older crews and builds without
// a choice start in the first school of their class.
const field = h => h.job === 'huntsman' ? 'huntPath' : 'path';
export const pathId = (hero, choice = hero) => choice[field(hero)] ?? first[hero.job] ?? first.gladiator;
export const pathOf = (hero, choice = hero) => pathsOf(hero)[pathId(hero, choice)];
export const savedPath = (hero, choice = hero) => ({ [field(hero)]: pathId(hero, choice) });
export const spentStars = hero => Object.keys(hero.talents).length - 1;
export function pathRank(hero, id) {
  if (id !== undefined && pathId(hero) !== id) return 0;
  const stars = spentStars(hero);
  return MILESTONES.reduce((rank, cost) => rank + (stars >= cost), 0);
}
export function validPath(choice, hero) {
  if ((hero.job === 'huntsman' ? choice.path : choice.huntPath) !== undefined) return false;
  const id = choice[field(hero)];
  return id === undefined || (typeof id === 'string' && Object.hasOwn(pathsOf(hero), id));
}
export function pickPath(hero, id) {
  if (typeof id !== 'string' || !Object.hasOwn(pathsOf(hero), id) || id === pathId(hero)) return false;
  hero[field(hero)] = id;
  return true;
}
export function equippedArt(hero, slot) {
  const id = hero?.mods?.[slot], art = ARTS[hero?.job]?.[id];
  return art?.slot === slot ? art : null;
}
export const techniqueId = (hero, slot) => equippedArt(hero, slot) ? hero.mods[slot] : '';
