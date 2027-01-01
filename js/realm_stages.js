// The stages of every realm, for the list in Explore: one for each site on its chart, in chart order.
// A stage is the level that the site's mission or duel is fought on, without the fight.
// They open from Explore, or with ?explore=hours&stage=noon-gate.
import { NODES, REGIONS, approachLength, voyage } from './atlas.js';
import { BOSSES } from './bosses.js';
import { REALMS } from './realms.js';
import { plannedStage } from './plan_stages.js';

const slugOf = (name) => name.toLowerCase().replace(/[’']/g, '').replace(/^the /, '').replace(/[^a-z]+/g, '-');
const catalogue = Object.fromEntries(REALMS.map(({ id }, i) => [id, REGIONS[id].map((n, j) => ({
  // A duel is named after whoever holds the court: half of the courts are called The Citadel or The Warrant.
  key: n.key, slug: slugOf(n.name), title: n.boss ? BOSSES[n.boss].name : n.name, node: n.id, seed: 1301 + 20 * i + j,
}))]));

export const stagesFor = (realm) => (Object.hasOwn(catalogue, realm) ? catalogue[realm] : []);
// How Explore lists a stage: a level that is still grey says so
export const labelOf = (realm, s) => s.title + (plannedStage(realm, s.slug)?.grey ? ' · ' + (plannedStage(realm, s.slug).state ?? 'Greybox') : '');
export const stageOf = (realm, slug) => stagesFor(realm).find((s) => s.slug === slug);
// Where a realm opens in Explore: the stage of the court asked for, or the first on its chart
export const arrivalStage = (realm, court) => stagesFor(realm).find((s) => court && NODES[s.node].boss === court) ?? stagesFor(realm)[0];
// The stage a hero is visiting, if any
export const stageNow = (s) => stageOf(s.realm, s.stage);

// What a hero takes along on a visit. Null when the realm has no such stage.
export function stageVoyage(account, realm, slug) {
  const s = stageOf(realm, slug);
  const v = s && voyage(account.chart, account.heroes[account.active], NODES[s.node], 0, false, s.seed);
  // The crew in Explore has beaten every court. Keep the approach that a first visit has.
  const plan = plannedStage(realm, slug);
  return v ? { ...v, ...(plan && { pal: plan.pal }), length: approachLength({ records: {} }, NODES[s.node]), hall: null, stage: s.slug, walk: true, first: false, omens: [] } : null;
}

// Names for the rooms of a stage on the map. They are not put in p.stop, which tells the builders that this is the long walk.
export function roomName(stage, P, i) {
  const p = P[i];
  if (p.called) return p.called; // as it is named on the plan
  if (p.boss) return stage.title;
  if (p.kind === 'vault') return 'The vault';
  if (!i) return 'The landing';
  return P.filter((q) => q.kind !== 'vault').length > 3 ? 'Approach ' + i : 'The approach';
}
