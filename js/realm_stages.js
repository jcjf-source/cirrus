// The stages of every realm, for the list in Explore: one for each site on its chart, in chart order. The Thousand Lamps and
// the Choir Stair have painted stages of their own (js/painted_stages.js). Everywhere else a stage is the level that the site's mission or duel is fought on, without the fight.
// They open from Explore, or with ?explore=hours&stage=noon-gate.
import { NODES, REGIONS, approachLength, voyage } from './atlas.js';
import { BOSSES } from './bosses.js';
import { REALMS } from './realms.js';
import { hallVoyage, stagesFor as paintedFor } from './painted_stages.js';

const slugOf = (name) => name.toLowerCase().replace(/[’']/g, '').replace(/^the /, '').replace(/[^a-z]+/g, '-');
const catalogue = Object.fromEntries(REALMS.map(({ id }, i) => [id, paintedFor(id).length ? paintedFor(id) : REGIONS[id].map((n, j) => ({
  // A duel is named after whoever holds the court: half of the courts are called The Citadel or The Warrant.
  key: n.key, slug: slugOf(n.name), title: n.boss ? BOSSES[n.boss].name : n.name, node: n.id, seed: 1301 + 20 * i + j,
}))]));

export const stagesFor = (realm) => (Object.hasOwn(catalogue, realm) ? catalogue[realm] : []);
export const stageOf = (realm, slug) => stagesFor(realm).find((s) => s.slug === slug);
// The stage a hero is visiting, if any
export const stageNow = (s) => stageOf(s.realm, s.hall ?? s.stage);

// What a hero takes along on a visit. Null when the realm has no such stage.
export function stageVoyage(account, realm, slug) {
  if (paintedFor(realm).length) {
    const v = hallVoyage(account, realm, slug);
    return v && { ...v, stage: null };
  }
  const s = stageOf(realm, slug);
  const v = s && voyage(account.chart, account.heroes[account.active], NODES[s.node], 0, false, s.seed);
  // The crew in Explore has beaten every court. Keep the approach that a first visit has.
  return v ? { ...v, length: approachLength({ records: {} }, NODES[s.node]), hall: null, stage: s.slug, walk: true, first: false, omens: [] } : null;
}

// Names for the rooms of a stage on the map. They are not put in p.stop, which tells the builders that this is the long walk.
export function roomName(stage, P, i) {
  const p = P[i];
  if (p.boss) return stage.title;
  if (p.called) return p.called;
  if (p.kind === 'vault') return 'The vault';
  if (!i) return 'The landing';
  return P.filter((q) => q.kind !== 'vault').length > 3 ? 'Approach ' + i : 'The approach';
}
