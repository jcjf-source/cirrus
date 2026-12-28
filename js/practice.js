// A throwaway crew. The selected boss can be previewed even if the real crew has never met it.
import { BAG_SIZE, SLOTS, SETS, makeItem, itemLevel } from './items.js';
import { NODES, voyage, threatLevel } from './atlas.js';
import { FRAGMENTS } from './fragments.js';
import { FOES } from './data.js';
import { DRILLS } from './shelf.js';
import { ORCHARD_DRILLS } from './orchard.js';
import { LAMP_DRILLS } from './lamplit.js';
import { STAIR_DRILLS } from './stairway.js';
import { CHAMPION_KINDS } from './champions.js';
import { newAccount } from './saves.js';
import { crafted, inBuild } from './inventory.js';
import { trialOf, trialChoices, trialGear, trialTemper, chooseTrial, SOLO_LEVEL } from './trials.js';

// A direct comparison uses the same trait every visit. The roster also
// limits which ?dev links can request a champion instead of an ordinary pack.
const traits = {
  votary: 'aegis', choir: 'blaze', hart: 'quick', candle: 'blaze', weaver: 'quick',
  sentinel: 'aegis', solarius: 'blaze', seraph: 'quick', bellbearer: 'aegis',
  usher: 'quick', keeper: 'aegis', mason: 'blaze',
  cherub: 'blaze', gardener: 'aegis', graft: 'quick',
  porter: 'aegis', wickrunner: 'quick', waxknight: 'blaze', lampthief: 'quick',
  prefect: 'blaze', page: 'aegis', imp: 'quick', stall: 'aegis',
};
const pairs = new Map(CHAMPION_KINDS.map(kind => ['champion-' + kind, kind]));
export const championKind = id => pairs.get(id);
export const championTrait = id => traits[championKind(id)];
export const PACKS = {
  ...DRILLS, ...ORCHARD_DRILLS, ...LAMP_DRILLS, ...STAIR_DRILLS,
  ...Object.fromEntries([...pairs].map(([id, kind]) => [id, { [kind]: 2 }])),
};
const CROWDS = { trellis: 'The Trellis', fountain: 'Fountain Court', waxworks: 'Waxworks', rehearsal: 'The Rehearsal' };
export function packName(id) {
  if (!Object.hasOwn(PACKS, id)) return;
  const kind = championKind(id);
  return kind ? FOES[kind].name + ' pair' : FOES[id]?.name ?? CROWDS[id];
}
export function drillSite(id) {
  if (!Object.hasOwn(PACKS, id)) return;
  const kind = championKind(id) || id;
  const region = Object.entries({ orchards: ORCHARD_DRILLS, lamps: LAMP_DRILLS, stair: STAIR_DRILLS })
    .find(([, drills]) => Object.hasOwn(drills, kind))?.[0] ?? 'shelf';
  return NODES[region + '.arrival'];
}

// A zero-length landing puts a chosen pack in the citadel. Omit omens so
// the encounter can be repeated with the same enemy count and timing.
export function drillVoyage(chart, hero, tier, drill) {
  const site = drillSite(drill);
  if (!site) return null;
  return { ...voyage(chart, hero, site, tier, false), length: 0, omens: [], drill };
}

export const PRACTICE_MAX = 40;
export const practiceLevel = level => Number.isInteger(level) && level > 0 && level <= PRACTICE_MAX ? level : 0;
export function practiceCrew(target, params = new URLSearchParams()) {
  const account = newAccount({ practice: true }), { chart, heroes: [hero] } = account;
  chart.records = Object.fromEntries(Object.keys(NODES).map((id) => [id, 1]));
  chart.fragments = Object.keys(FRAGMENTS);
  chart.eclipses = [...chart.fragments];
  Object.assign(hero, { lvl: 8, pts: 8, best: 12, shards: 5000 });
  const kit = params.get('kit'), level = practiceLevel(Number(params.get('level')));
  const pack = Object.hasOwn(PACKS, target);
  const site = Object.hasOwn(NODES, target) && !NODES[target].boss && NODES[target];
  const preview = pack ? drillSite(target) : site || Object.values(NODES).find((n) => n.boss === target);
  // The pack selection belongs to Practice and never travels with the hero.
  const { drill = null, ...route } = pack ? drillVoyage(chart, hero, 0, target) :
    preview ? voyage(chart, hero, preview, 0, false) : {};
  if (site) route.length = 0;
  if (preview) Object.assign(hero, route, { first: false });
  const state = { account, preview, drill, level, eclipse: params.get('face') === 'eclipse',
    temper: trialTemper(Number(params.get('temper'))), safe: !!drill };
  chooseTrial(state, trialOf(kit) || SETS.some(s => s.id === kit) ? kit : 'rare', hero.lvl);
  return state;
}

// Fixed outfits are loans. An unchanged reissued item should never bury
// actual drops under stacks of identical mythics. Keep the receipt outside
// the item, so it cannot be copied to a drop, a save or another crew.
const loans = new WeakMap();
function keepItem(hero, old) {
  if (old.locked || inBuild(hero, old)) return true;
  if (loans.has(old)) return loans.get(old) !== JSON.stringify(old);
  return crafted(old) || old.trophy || old.signature || old.rarity === 3;
}

// Only run on departure. Picking "Keep gear" lets a tester use their own drops and upgrades.
export function practiceKit(hero, kit, options = {}) {
  const trial = trialOf(kit);
  const requested = practiceLevel(options.level);
  const lvl = trial?.solo ? Math.max(SOLO_LEVEL, requested || hero.lvl) : requested;
  if (lvl) { hero.lvl = lvl; hero.xp = 0; }
  if (lvl || trial) Object.assign(hero, trialChoices(hero, hero.lvl, trial, options.eclipse));
  if (!kit) return;
  const set = SETS.find((s) => s.id === kit);
  const level = itemLevel(threatLevel(NODES[hero.node], hero.tier), hero.lvl);
  const fixed = trial && trialGear(kit, level, options.temper);
  for (const slot of Object.keys(SLOTS)) {
    const piece = set?.pieces.find((p) => p.slot === slot);
    const old = hero.gear[slot];
    if (old && keepItem(hero, old)) {
      (hero.bag.length < BAG_SIZE ? hero.bag : hero.parcel).push(old);
    }
    hero.gear[slot] = fixed ? fixed[slot] : makeItem(level, 2, slot, null, piece);
    if (fixed) loans.set(fixed[slot], JSON.stringify(fixed[slot]));
  }
}
