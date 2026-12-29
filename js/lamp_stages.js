// The eleven painted stages of the Thousand Lamps (concept-art/realms/03_thousand_lamps/stages): which chart site each one is. They open from
// Explore, or with ?explore=lamps&stage=waxworks. Each has a file in js/halls with its plan and what stands on it, fetched when it is visited.
import { NODES, voyage } from './atlas.js';
import { grounds, painted, planner, ways } from './hall_plan.js';

export const STAGES = [
  ['arrival', 'tithe-door', 'The Tithe Door'], ['west', 'waxworks', 'The Waxworks'], ['watch', 'last-taper', 'The Last Taper'],
  ['a', 'sister-wick', 'Sister Wick’s Court'], ['east', 'vigil', 'The Vigil'], ['tide', 'spindle', 'The Spindle'],
  ['b', 'wax-bailiff', 'Wax-Bailiff’s Court'], ['gate', 'unlit-nave', 'The Unlit Nave'], ['hunt', 'snuffer', 'The Snuffer’s Court'],
  ['clue', 'shadow-play', 'The Shadow Play'], ['secret', 'uncounted-soul', 'The Uncounted Soul’s Court'],
].map(([key, slug, title], i) => ({ key, slug, title, node: 'lamps.' + key, seed: 301 + i }));
export const stageOf = (slug) => STAGES.find((s) => s.slug === slug);

// What a hero takes along on a visit. Null when there is no such stage.
export function hallVoyage(account, slug) {
  const s = stageOf(slug);
  const v = s && voyage(account.chart, account.heroes[account.active], NODES[s.node], 0, false, s.seed);
  return v ? { ...v, hall: s.slug, pal: 'hall', walk: true, first: false, omens: [] } : null;
}

const here = {};
export const hallOf = (slug) => here[slug];
export async function fetchHall(slug) {
  const { fetchProps, fetchStage } = await import('./realmprops.js');
  const [ready, own, hall] = await Promise.all([fetchProps('halls'), fetchStage(slug), import(`./halls/${slug}.js`)]);
  here[slug] = hall;
  return ready && own;
}

export function hallLayout(v) {
  const s = stageOf(v.hall), o = planner();
  here[s.slug].plan(o);
  ways(o);
  const view = { ...o.view, shot: o.view.shot && painted(o.view.shot) };
  return { P: o.P, B: o.B, view, ground: grounds(o), start: o.start, seed: s.seed, realm: 'lamps', venue: v.boss || 'lamps', court: v.boss, name: s.title, walking: true, hall: s.slug };
}
