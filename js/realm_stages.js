// Each realm keeps its chart order and addresses, including the mission
// rooms. Lamps and Ivory Throne have a second, painted treatment.
// They open from Explore, or with ?explore=hours&stage=noon-gate.
import { NODES, REGIONS, approachLength, voyage } from './atlas.js';
import { BOSSES } from './bosses.js';
import { REALMS } from './realms.js';
import { STAGES, hallVoyage, fetchHall as fetchLamps, hallLayout as lampLayout } from './lamp_stages.js';

const slugOf = (name) => name.toLowerCase().replace(/[’']/g, '').replace(/^the /, '').replace(/[^a-z]+/g, '-');
const catalogue = Object.fromEntries(REALMS.map(({ id }, i) => [id, id === 'lamps' ? STAGES : REGIONS[id].map((n, j) => ({
  // A duel is named after whoever holds the court: half of the courts are called The Citadel or The Warrant.
  key: n.key, slug: slugOf(n.name), title: n.boss ? BOSSES[n.boss].name : n.name, node: n.id, seed: 1301 + 20 * i + j,
}))]));

export const stagesFor = (realm) => (Object.hasOwn(catalogue, realm) ? catalogue[realm] : []);
export const stageOf = (realm, slug) => stagesFor(realm).find((s) => s.slug === slug);
// The stage a hero is visiting, if any
export const stageNow = (s) => stageOf(s.realm, s.hall ?? s.stage);

// What a hero takes along on a visit. Null when the realm has no such stage.
export function stageVoyage(account, realm, slug, mission = false) {
  if (realm === 'lamps') {
    const v = hallVoyage(account, slug);
    return v && { ...v, stage: null };
  }
  const s = stageOf(realm, slug);
  const v = s && voyage(account.chart, account.heroes[account.active], NODES[s.node], 0, false, s.seed);
  if (v && realm === 'ivory' && !mission) {
    return { ...v, hall: s.slug, pal: 'palace', stage: null, walk: true, first: false, omens: [] };
  }
  // The crew in Explore has beaten every court. Keep the approach that a first visit has.
  return v ? { ...v, length: approachLength({ records: {} }, NODES[s.node]), hall: null, stage: s.slug, walk: true, first: false, omens: [] } : null;
}

// Keep the walk plan out of the title-screen bundle. Only a known chart
// entry can select a hall, never a filename supplied in the address.
let palace;
export async function fetchHall(v) {
  if (!stageOf(v.realm, v.hall)) throw Error('Unknown stage for ' + v.realm);
  if (v.realm === 'ivory') {
    palace = await import('./palace/route.js');
    return true;
  }
  return fetchLamps(v.hall);
}
export function hallLayout(v) {
  return v.realm === 'ivory' ? palace.plan(stagesFor(v.realm), v.hall) : lampLayout(v);
}

// Names for the rooms of a stage on the map. They are not put in p.stop, which tells the builders that this is the long walk.
export function roomName(stage, P, i) {
  const p = P[i];
  if (p.boss) return stage.title;
  if (p.kind === 'vault') return 'The vault';
  if (!i) return 'The landing';
  return P.filter((q) => q.kind !== 'vault').length > 3 ? 'Approach ' + i : 'The approach';
}
