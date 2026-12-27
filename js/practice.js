// A throwaway crew. The selected boss can be previewed even if the real crew has never met it.
import { SLOTS, SETS, makeItem, itemLevel } from './items.js';
import { NODES, voyage, threatLevel } from './atlas.js';
import { FRAGMENTS } from './fragments.js';
import { DRILLS, SHELF_FOES } from './shelf.js';
import { ORCHARD_DRILLS, ORCHARD_FOES } from './orchard.js';
import { LAMP_DRILLS, LAMP_FOES } from './lamplit.js';
import { STAIR_DRILLS, STAIR_FOES } from './stairway.js';
import { newAccount } from './saves.js';

export const PACKS = { ...DRILLS, ...ORCHARD_DRILLS, ...LAMP_DRILLS, ...STAIR_DRILLS };
const CROWDS = { trellis: 'The Trellis', fountain: 'Fountain Court', waxworks: 'Waxworks', rehearsal: 'The Rehearsal' };
export const packName = (id) => (SHELF_FOES[id] ?? ORCHARD_FOES[id] ?? LAMP_FOES[id] ?? STAIR_FOES[id])?.name ?? CROWDS[id];
const drillSite = (id) => NODES[(Object.entries({ orchards: ORCHARD_DRILLS, lamps: LAMP_DRILLS, stair: STAIR_DRILLS }).find(([, d]) => Object.hasOwn(d, id))?.[0] ?? 'shelf') + '.arrival'];

// A zero-length landing puts a chosen pack in the citadel. Omit omens so
// the encounter can be repeated with the same enemy count and timing.
export function drillVoyage(chart, hero, tier, drill) {
  if (!Object.hasOwn(PACKS, drill)) return null;
  return { ...voyage(chart, hero, drillSite(drill), tier, false), length: 0, omens: [], drill };
}

export function practiceCrew(target) {
  const account = newAccount({ practice: true }), { chart, heroes: [hero] } = account;
  chart.records = Object.fromEntries(Object.keys(NODES).map((id) => [id, 1]));
  chart.fragments = Object.keys(FRAGMENTS);
  chart.eclipses = [...chart.fragments];
  Object.assign(hero, { lvl: 8, pts: 8, best: 12, shards: 5000 });
  const pack = Object.hasOwn(PACKS, target);
  const site = Object.hasOwn(NODES, target) && !NODES[target].boss && NODES[target];
  const preview = pack ? drillSite(target) : site || Object.values(NODES).find((n) => n.boss === target);
  // The pack selection belongs to Practice and never travels with the hero.
  const { drill = null, ...route } = pack ? drillVoyage(chart, hero, 0, target) :
    preview ? voyage(chart, hero, preview, 0, false) : {};
  if (site) route.length = 0;
  if (preview) Object.assign(hero, route, { first: false });
  return { account, preview, drill, kit: 'rare', safe: !!drill };
}

// Only run on departure. Picking "Keep gear" lets a tester use their own drops and upgrades.
export function practiceKit(hero, kit) {
  if (!kit) return;
  const set = SETS.find((s) => s.id === kit);
  const level = itemLevel(threatLevel(NODES[hero.node], hero.tier), hero.lvl);
  for (const slot of Object.keys(SLOTS)) {
    const piece = set?.pieces.find((p) => p.slot === slot);
    hero.gear[slot] = makeItem(level, 2, slot, null, piece);
  }
}
