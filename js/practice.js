// A throwaway crew. The selected boss can be previewed even if the real crew has never met it.
import { BAG_SIZE, SLOTS, SETS, REALM_SETS, MYTHICS, makeItem, itemLevel, referenceMythic, referenceRare, affixRange } from './items.js';
import { NODES, voyage, threatLevel } from './atlas.js';
import { FRAGMENTS } from './fragments.js';
import { FOES, LEVEL_CAP, selectClass } from './data.js';
import { pathSet } from './set_catalogue.js';
import { initialLab, labSheet } from './lab_model.js';
import { labVoyage } from './lab_targets.js';
import { jobForPath } from './paths.js';
import { DRILLS } from './shelf.js';
import { ORCHARD_DRILLS } from './orchard.js';
import { LAMP_DRILLS } from './lamplit.js';
import { STAIR_DRILLS } from './stairway.js';
import { CHAMPION_KINDS } from './champions.js';
import { newAccount } from './saves.js';
import { crafted, inBuild } from './inventory.js';
import { snapshot } from './loadouts.js';
import { trialOf, trialChoices, trialGear, trialTemper, chooseTrial, dressTrials, SOLO_LEVEL } from './trials.js';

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
// This practice pack survives several volleys. Start with three movable
// targets across one wire, an armoured Keeper and a full-size champion.
export const CHAIN_YARD = [
  ['votary', -2.35, -.55], ['votary', 0, -.55], ['votary', 2.35, -.55],
  ['keeper', -2.55, -3.55], ['usher', 2.55, -3.55, 'quick'],
];
// A practice opponent for learning a path after a one-wave Yard has
// become too short. Keep the packs in the same encounter so cooldowns,
// marks, resources and the combat report carry across the three rounds.
export const TRAINING_ROUNDS = [
  { name: 'Hold the line', foes: [
    ['votary', -2.4, -.5], ['votary', 0, -.5], ['votary', 2.4, -.5], ['keeper', 0, -4],
  ] },
  { name: 'Watch the flanks', foes: [
    ['keeper', -5, -1], ['keeper', 5, -1], ['votary', -3, 2], ['votary', 3, 2],
  ] },
  { name: 'Break the guard', foes: [
    ['usher', 0, -3.5, 'quick'], ['keeper', -3.4, -1], ['keeper', 3.4, -1],
  ] },
];
export const PACKS = {
  ...DRILLS, ...ORCHARD_DRILLS, ...LAMP_DRILLS, ...STAIR_DRILLS,
  rounds: { votary: 5, keeper: 5, usher: 1 }, yard: { votary: 3, keeper: 1, usher: 1 },
  ...Object.fromEntries([...pairs].map(([id, kind]) => [id, { [kind]: 2 }])),
};
const CROWDS = { rounds: 'The Proving Ring', yard: 'The Chain Yard', trellis: 'The Trellis', fountain: 'Fountain Court', waxworks: 'Waxworks', rehearsal: 'The Rehearsal' };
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

export const PRACTICE_MAX = LEVEL_CAP;
export const practiceLevel = level => Number.isInteger(level) && level > 0 && level <= PRACTICE_MAX ? level : 0;
export function practiceCrew(target, params = new URLSearchParams()) {
  const lab = target === 'lab';
  const outfit = pathSet(target);
  const school = outfit?.path || (target === 'chains' ? 'gaoler' : jobForPath(target) ? target : '');
  const demo = target === 'huntsman' || target === 'penitent' || !!school;
  const requested = lab ? pathSet(params.get('set'))?.job || jobForPath(params.get('path')) || params.get('class') :
    school ? jobForPath(school) : demo ? target : params.get('class');
  const job = ['huntsman', 'penitent'].includes(requested) ? requested : 'gladiator';
  if (demo) target = school && !['marksman', 'castellan', 'inquisitor'].includes(school) ? 'yard' : 'pascal';
  if (school && ['rounds','yard','pascal'].includes(params.get('target'))) target = params.get('target');
  const account = newAccount({ practice: true, job }), { chart, heroes: [hero] } = account;
  // A practice visit can fill its equipment and saved outfits before the
  // first scene exists. Resolve the character book before rolling either.
  selectClass(hero);
  dressTrials(job);
  chart.records = Object.fromEntries(Object.keys(NODES).map((id) => [id, 1]));
  chart.fragments = Object.keys(FRAGMENTS);
  chart.eclipses = [...chart.fragments];
  Object.assign(hero, { lvl: 8, pts: 8, best: 12, shards: 5000 });
  if (lab) {
    const setup=initialLab(params,hero);
    const v=labVoyage({conquest:chart,s:hero},setup.target);
    Object.assign(hero,v,labSheet(setup.build,hero).hero);
    return { account, preview:NODES[v.node], drill:null, level:hero.lvl, kit:'', safe:true, lab:setup };
  }
  if (target === 'gear') {
    fillCollection(hero, chart);
    return { account, gearDemo: true, drill: null, level: 0, kit: '', temper: 0, safe: false, eclipse: false };
  }
  const kit = params.get('kit') || outfit?.id || school || (demo ? job === 'penitent' ? 'choir' : 'quake' : '');
  const level = practiceLevel(Number(params.get('level')));
  const pack = Object.hasOwn(PACKS, target);
  const site = Object.hasOwn(NODES, target) && !NODES[target].boss && NODES[target];
  const preview = pack ? drillSite(target) : site || Object.values(NODES).find((n) => n.boss === target);
  // The pack selection belongs to Practice and never travels with the hero.
  const { drill = null, ...route } = pack ? drillVoyage(chart, hero, 0, target) :
    preview ? voyage(chart, hero, preview, 0, false) : {};
  if (site) route.length = 0;
  if (preview) Object.assign(hero, route, { first: false });
  const state = { account, preview, drill, level, eclipse: params.get('face') === 'eclipse',
    temper: trialTemper(Number(params.get('temper'))), safe: !!drill || demo };
  chooseTrial(state, trialOf(kit) || SETS.some(s => s.id === kit) ? kit : 'rare', hero.lvl);
  return state;
}

// Build the collection only when creating this temporary crew. Sailing
// with Keep gear preserves edits, scrap decisions and the player's finds.
function fillCollection(hero, chart) {
  const node = NODES['shelf.arrival'];
  Object.assign(hero, voyage(chart, hero, node, hero.best, false), {
    lvl: PRACTICE_MAX, first: false, finished: true, isle: node.name, builds: [], stowCopies: true,
    codex: Object.fromEntries(MYTHICS.map(m => [m.id, 1])),
    wanted: {
      piece: 'myth.horizon', slot: 'sword', rarity: 3, stats: ['crit', 'critd', 'aspd', 'bossd'], needed: 2, minimum: 75,
      also: [{ slot: '', rarity: 3, stats: ['life', 'armour'], needed: 2, minimum: 50 }],
    },
  });
  const level = tier => itemLevel(threatLevel(node, tier), hero.lvl);
  const saved = [], sword = MYTHICS.find(m => m.id === 'horizon');
  for (const id of ['solo-tK', 'sever', 'toll', 'thunder']) {
    const trial = trialOf(id), gear = trialGear(id, level(hero.builds.length ? 9 : 11), 2);
    const outfit = { job: hero.job, gear, ...trialChoices(hero, hero.lvl, trial, false) };
    if (!hero.builds.length) {
      gear.sword = referenceMythic(level(11), sword, trial.lines.split(' '));
      Object.assign(hero, outfit);
    } else saved.push(...Object.values(gear));
    hero.builds.push(snapshot(outfit, hero.builds.length, trial.name));
  }
  // Different priorities give each family a real choice between rolls.
  // The bag holds older drops. The best sword and armour start in the hold.
  const stock = [];
  const batches = [[4, 'luck shards regen'], [6, 'ms loh gain'], [7, 'life armour cdr'],
    [8, 's_chain s_night area s_leap cdr aspd bossd crit']];
  for (const [tier, lines] of batches) {
    const priority = lines.split(' ');
    for (const myth of MYTHICS) stock.push(referenceMythic(level(tier), myth, priority));
  }
  stock.push(...saved);
  for (const set of REALM_SETS) for (const piece of set.pieces) {
    const it = referenceRare(level(8), piece.slot, piece, ['inc', 'aspd', 'life']);
    it.set = set.id;
    stock.push(it);
  }
  const finds = trialGear('thread', level(11));
  finds.sword = referenceMythic(level(11), sword, hero.wanted.stats);
  for (const k of ['critd', 'bossd']) finds.sword.st[k] = affixRange(k, finds.sword.il)[1];
  stock.push(...Object.values(finds));
  hero.bag = stock.slice(0, BAG_SIZE);
  hero.parcel = stock.slice(BAG_SIZE);
}

// Fixed outfits are loans. An unchanged reissued item should never bury
// actual drops under stacks of identical mythics. Keep the receipt outside
// the item, so it cannot be copied to a drop, a save or another crew.
const loans = new WeakMap();
function keepItem(hero, old) {
  if (old.locked || inBuild(hero, old)) return true;
  if (loans.has(old)) return loans.get(old) !== JSON.stringify(old);
  return crafted(old) || pathSet(old.set) || old.trophy || old.signature || old.rarity === 3;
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
