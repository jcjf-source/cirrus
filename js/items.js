// Everything you can wear: bases, affixes, mythics, sets, how they are rolled and what they add up to.
import { rand, pick } from './random.js';
import { SIGNATURES, prefer } from './spoils.js';
import { regalia } from './regalia.js';
import { pathSet, pathSetsFor, setMatches } from './set_catalogue.js';
export { PATH_SETS, pathSet, pathSetsFor, setMatches, wornCount } from './set_catalogue.js';
import { TALENTS } from './stars.js';
import { BOW_BASES, BOW_STARTER, bowText } from './hunting_skills.js';
import { BELL_BASES, BELL_STARTER, bellText } from './penitent_skills.js';
import { TROPHIES, TROPHY_MODS, trophyStats } from './trophies.js';

export const RARITY = [
  { name: 'Common', color: '#d8d0c0' },
  { name: 'Enchanted', color: '#6f9fd8' },
  { name: 'Rare', color: '#d9ac4c' },
  { name: 'Mythic', color: '#4fd8b0' },
];
export const SET_COLOR = '#d08aa8';
export const colorOf = (it) => it.signature ? '#e9bb79' : it.set ? SET_COLOR : RARITY[it.rarity].color;
export let SLOTS = { sword: 'Greatsword', helm: 'Helm', chest: 'Chest', gloves: 'Gloves', boots: 'Boots', amulet: 'Amulet', ring: 'Ring' };
export const BAG_SIZE = 30;
export const itemLevel = (tier, lvl) => Math.max(1, Math.round(1 + tier * 2.4 + Math.min(3, (lvl - 1) * 0.35)));

// min = item level from which a base can drop, imp = what the base always grants, dm = sword damage factor, look = which blade is drawn
export let BASES = {
  sword: [
    { name: 'Arena Slab', imp: { inc: 0.05 } },
    { name: 'Crescent Reaver', imp: { aspd: 0.05 } },
    { name: 'Thorned Flamberge', imp: { bleedc: 0.08 } },
    { name: 'Bellringer', min: 4, model: 3, look: 0, icon: 'bellringer', imp: { bossd: 0.14 } },
    { name: 'Headsman’s Argument', min: 7, model: 4, look: 1, icon: 'headsman', dm: 1.24, imp: { critd: 0.25, aspd: -0.1 } },
    { name: 'Moonhook', min: 10, model: 5, look: 1, icon: 'moonhook', imp: { area: 0.08, gain: 0.1 } },
  ],
  helm: [
    { name: 'Horned Circlet', look: 0, imp: { thorns: 0.25 } },
    { name: 'Dusk Visor', imp: { crit: 0.02 } },
    { name: 'Laurel of Iron', imp: { regen: 1 } },
    { name: 'Crow Hood', look: 0, min: 5, imp: { luck: 0.06 } },
    { name: 'Weeping Mask', min: 9, imp: { umr: 0.8 } },
  ],
  chest: [
    { name: 'Pit Harness', look: 0, imp: { lifep: 0.04 } },
    { name: 'Raven Cuirass', imp: { evade: 0.02 } },
    { name: 'Nightweave Plate', best: 2, imp: { s_night: 0.1 } },
    { name: 'Coat of Nails', min: 5, imp: { thorns: 0.5 } },
    { name: 'Gilded Cage', min: 9, imp: { shards: 0.2, life: 6 } },
  ],
  gloves: [
    { name: 'Grip Wraps', look: 0, imp: { aspd: 0.03 } },
    { name: 'Iron Fists', imp: { s_fissure: 0.1 } },
    { name: 'Shade Gauntlets', imp: { gain: 0.08 } },
    { name: 'Hook Mitts', look: 0, min: 5, imp: { s_chain: 0.15 } },
    { name: 'Surgeon’s Gloves', min: 9, imp: { bleedc: 0.08 } },
  ],
  boots: [
    { name: 'Sand Treads', look: 0, imp: { ms: 0.03 } },
    { name: 'Cloudstep Boots', imp: { afterd: 0.1 } },
    { name: 'Dusk Greaves', imp: { s_leap: 0.1 } },
    { name: 'Runaway’s Soles', look: 0, min: 5, imp: { rush: 0.12 } },
    { name: 'Gravedigger Boots', min: 9, imp: { evade: 0.03 } },
  ],
  amulet: [
    { name: 'Black Pearl', imp: { life: 8, critd: 0.08 } },
    { name: 'Moon Locket', imp: { life: 8, cdr: 0.03 } },
    { name: 'Broken Halo', imp: { life: 8, s_night: 0.08 } },
    { name: 'Saint’s Tooth', min: 5, imp: { life: 8, flaskp: 0.15 } },
    { name: 'Hourglass Pin', min: 9, imp: { life: 8, roard: 0.15 } },
  ],
  ring: [
    { name: 'Onyx Band', imp: { life: 8, inc: 0.03 } },
    { name: 'Oath Ring', imp: { life: 8, loh: 1 } },
    { name: 'Signet of Dusk', imp: { life: 8, umr: 0.5 } },
    { name: 'Widow’s Band', min: 5, imp: { life: 8, full: 0.12 } },
    { name: 'Juror’s Thumb Ring', min: 9, imp: { life: 8, execute: 0.1 } },
  ],
};

export let STAT = {
  // label, percent?
  dmg: ['to sword damage', 0],
  inc: ['damage', 1],
  aspd: ['attack speed', 1],
  crit: ['critical chance', 1],
  critd: ['critical damage', 1],
  life: ['life', 0],
  lifep: ['maximum life', 1],
  armour: ['armour', 0],
  loh: ['life on hit', 0],
  regen: ['life every second', 0],
  ms: ['movement speed', 1],
  cdr: ['cooldown reduction', 1],
  area: ['area of effect', 1],
  gain: ['Umbra from attacks', 1],
  umr: ['Umbra a second', 0],
  s_fissure: ['Earthsplitter damage', 1],
  s_whirl: ['Whirlwind damage', 1],
  s_leap: ['Eclipse Leap damage', 1],
  s_chain: ['Black Chain damage', 1],
  s_night: ['Nightfall damage', 1],
  roard: ['Crowd’s Roar duration', 1],
  bossd: ['damage to champions and bosses', 1],
  full: ['damage to unhurt enemies', 1],
  execute: ['damage to enemies below 30% life', 1],
  afterd: ['damage for 3 seconds after a dodge', 1],
  bleedc: ['chance to cause bleeding', 1],
  echo: ['chance for a swing to strike twice', 1],
  thorns: ['weapon damage to nearby enemies when you are struck', 1],
  evade: ['chance to shrug off a blow', 1],
  rush: ['movement speed for 3 seconds after a kill', 1],
  flaskp: ['healing from Duskwater', 1],
  luck: ['better loot', 1],
  shards: ['Dusk shards found', 1],
};
// stat: [low, high, slots, grows with item level]
export const AFF = {
  dmg: [2, 5, 'sword ring gloves', 1],
  inc: [0.06, 0.16, 'sword amulet ring', 0],
  aspd: [0.05, 0.11, 'sword gloves ring', 0],
  crit: [0.03, 0.07, 'sword helm gloves ring amulet', 0],
  critd: [0.12, 0.3, 'sword amulet ring', 0],
  life: [10, 24, 'helm chest gloves boots amulet ring', 1],
  armour: [6, 14, 'helm chest gloves boots', 1],
  loh: [1, 3, 'sword ring amulet gloves', 1],
  regen: [1, 2.4, 'chest helm amulet', 1],
  ms: [0.04, 0.1, 'boots', 0],
  cdr: [0.04, 0.09, 'helm amulet boots', 0],
  area: [0.06, 0.14, 'sword helm chest', 0],
  gain: [0.08, 0.2, 'helm gloves amulet', 0],
  s_fissure: [0.12, 0.3, 'sword gloves helm', 0],
  s_whirl: [0.12, 0.3, 'sword gloves chest', 0],
  s_leap: [0.12, 0.3, 'boots chest', 0],
  s_chain: [0.15, 0.35, 'gloves amulet', 0],
  s_night: [0.12, 0.3, 'helm amulet sword', 0],
  roard: [0.1, 0.25, 'helm amulet', 0],
  bossd: [0.1, 0.24, 'sword amulet helm', 0],
  full: [0.12, 0.3, 'sword ring gloves', 0],
  execute: [0.1, 0.25, 'sword ring gloves', 0],
  afterd: [0.1, 0.22, 'boots ring', 0],
  bleedc: [0.06, 0.14, 'sword gloves ring', 0],
  echo: [0.05, 0.1, 'sword gloves', 0],
  thorns: [0.3, 0.8, 'chest helm boots', 0],
  evade: [0.02, 0.04, 'boots chest', 0],
  rush: [0.08, 0.18, 'boots', 0],
  flaskp: [0.1, 0.25, 'chest amulet boots', 0],
  luck: [0.05, 0.12, 'helm amulet ring boots', 0],
  shards: [0.1, 0.3, 'ring gloves', 0],
};

// w = roughly how much stronger the power makes you, so the game can tell a mythic from scrap
export let MYTHICS = [
  {
    id: 'daybreak',
    slot: 'sword',
    base: 0,
    w: 0.25,
    name: 'Daybreaker’s End',
    text: 'Every third swing sends out a free Earthsplitter at half damage.',
  },
  {
    id: 'horizon',
    slot: 'sword',
    base: 1,
    w: 0.35,
    name: 'Horizon',
    text: 'Your first two swings throw a crescent that cuts through everything for 9 metres at half damage.',
  },
  {
    id: 'verdict',
    slot: 'sword',
    base: 4,
    w: 0.35,
    name: 'The Final Word',
    text: 'Critical swings call a falling sword onto the target for 200% damage, at most once a second.',
  },
  {
    id: 'hunger',
    slot: 'sword',
    base: 2,
    w: 0.45,
    name: 'Guest of Honour',
    text: 'Each kill gives you 4% more damage, up to 100%. The small ones give 1%. Being struck loses all of it.',
  },
  {
    id: 'crown',
    slot: 'helm',
    base: 0,
    w: 0.12,
    name: 'Crown of the Unlit',
    text: 'Each kill takes one second off Nightfall’s cooldown. The small ones count for a quarter.',
  },
  {
    id: 'soloist',
    slot: 'helm',
    base: 2,
    w: 0.15,
    name: 'The Last Soloist',
    text: 'Crowd’s Roar sends Earthsplitters out in all six directions.',
  },
  {
    id: 'gifts',
    slot: 'helm',
    base: 3,
    w: 0.2,
    name: 'Candle-Eater',
    text: 'Killing a champion steals its gift for 20 seconds: Radiant burns those around you, Swift makes you 30% faster, any other shields you.',
  },
  {
    id: 'husk',
    slot: 'chest',
    base: 1,
    w: 0.25,
    name: 'The Empty Cuirass',
    text: 'A blow that would kill you leaves you with a third of your life and blasts everything near. Once every 60 seconds.',
  },
  {
    id: 'martyr',
    slot: 'chest',
    base: 3,
    w: 0.2,
    name: 'Martyr’s Invitation',
    text: 'When you are struck, spikes burst from you for 250% damage. At most once a second.',
  },
  {
    id: 'still',
    slot: 'chest',
    base: 2,
    w: 0.2,
    name: 'Stillwater Plate',
    text: 'Plant your feet for a moment and the ground goes dark: until you step away, you deal 35% more damage and take 35% less.',
  },
  { id: 'grasp', slot: 'gloves', base: 2, w: 0.15, name: 'The Saint’s Own Hands', text: 'Whirlwind grows wider the longer you spin.' },
  {
    id: 'applause',
    slot: 'gloves',
    base: 0,
    w: 0.3,
    name: 'The Late Applause',
    text: 'Every swing lands again half a second later for 40% of the damage it did.',
  },
  {
    id: 'catcher',
    slot: 'gloves',
    base: 3,
    w: 0.2,
    name: 'Catcher of Lights',
    text: 'Black Chain has no cooldown. It costs three times the Umbra.',
  },
  { id: 'wing', slot: 'boots', base: 1, w: 0.2, name: 'Wingtaker Greaves', text: 'Dodging leaves a shadow behind that explodes.' },
  {
    id: 'tread',
    slot: 'boots',
    base: 4,
    w: 0.2,
    name: 'Unwelcome Guest',
    text: 'You leave a trail of darkness as you run. It burns for 80% damage a second.',
  },
  {
    id: 'blink',
    slot: 'boots',
    base: 3,
    w: 0.2,
    name: 'The Short Way Round',
    text: 'Dodging through enemies cuts them for 180% damage. If one dies, your dodge returns at once.',
  },
  { id: 'heart', slot: 'amulet', base: 2, w: 0.25, name: 'Heart of the Choir', text: 'Enemies you kill burst, wounding others nearby.' },
  {
    id: 'moon',
    slot: 'amulet',
    base: 1,
    w: 0.25,
    name: 'Moon on a Leash',
    text: 'A small black moon circles you and strikes whatever it touches for 80% damage.',
  },
  {
    id: 'debt',
    slot: 'amulet',
    base: 0,
    w: 0.25,
    name: 'A Debt Remembered',
    text: 'A skill used at full Umbra deals 80% more damage.',
  },
  {
    id: 'hourglass',
    slot: 'amulet',
    base: 4,
    w: 0.2,
    name: 'The Stopped Hourglass',
    text: 'Every skill you use except Whirlwind takes one second off your other cooldowns.',
  },
  {
    id: 'plague',
    slot: 'ring',
    base: 0,
    w: 0.35,
    name: 'Kiss of Ash',
    text: 'Your swings make enemies bleed. When a bleeding enemy dies, the bleeding leaps to two others.',
  },
  {
    id: 'wager',
    slot: 'ring',
    base: 4,
    w: 0.4,
    name: 'The Wager',
    text: 'Every hit you land deals anywhere between none and triple its damage.',
  },
  {
    id: 'oath',
    slot: 'ring',
    base: 1,
    w: 0.2,
    name: 'The Broken Oath',
    text: 'Duskwater no longer heals you. Drinking it doubles your damage for 6 seconds.',
  },
];

// rows: pieces worn, what it says, stats if it is only that
export let SETS = [
  {
    id: 'condemned',
    name: 'The Condemned',
    pieces: [
      { slot: 'sword', base: 0, name: 'Condemned Man’s Answer' },
      { slot: 'helm', base: 0, name: 'Condemned Man’s Horns' },
      { slot: 'chest', base: 0, name: 'Condemned Man’s Chains' },
      { slot: 'boots', base: 0, name: 'Condemned Man’s Last Steps' },
    ],
    rows: [
      { n: 2, text: '+25% Earthsplitter and Eclipse Leap damage', st: { s_fissure: 0.25, s_leap: 0.25 } },
      { n: 3, text: 'Earthsplitter stuns what it strikes for a second' },
      { n: 4, text: 'Eclipse Leap sends Earthsplitters out in four directions where it lands' },
    ],
  },
  {
    id: 'storm',
    name: 'Regalia of the Storm',
    pieces: [
      { slot: 'gloves', base: 0, name: 'Stormwoven Wraps' },
      { slot: 'boots', base: 3, name: 'Stormwoven Soles' },
      { slot: 'ring', base: 2, name: 'Eye in the Storm' },
    ],
    rows: [
      { n: 2, text: 'You run at full speed while spinning. +25% Whirlwind damage', st: { s_whirl: 0.25 } },
      { n: 3, text: 'Whirlwind swats bolts out of the air, and kills while spinning give 10 Umbra, or 1.5 for the small ones' },
    ],
  },
  {
    id: 'vigil',
    name: 'Vigil of the Long Night',
    pieces: [
      { slot: 'helm', base: 1, name: 'Vigil’s Lowered Visor' },
      { slot: 'chest', base: 2, name: 'Vigil’s Dark Weave' },
      { slot: 'amulet', base: 2, name: 'Vigil’s Broken Halo' },
      { slot: 'ring', base: 0, name: 'Vigil’s Onyx' },
    ],
    rows: [
      { n: 2, text: 'Nightfall costs half as much Umbra' },
      { n: 3, text: 'Critical hits take half a second off Nightfall’s cooldown' },
      { n: 4, text: 'Nightfall falls twice, the second time at half damage' },
    ],
  },
  {
    id: 'butcher',
    name: 'The Butcher’s Due',
    pieces: [
      { slot: 'gloves', base: 4, name: 'Butcher’s Clean Gloves' },
      { slot: 'amulet', base: 3, name: 'Butcher’s Favourite Tooth' },
      { slot: 'boots', base: 4, name: 'Butcher’s Wet Boots' },
    ],
    rows: [
      { n: 2, text: 'Bleeding enemies take 25% more damage from you. +10% chance to cause bleeding', st: { bleedc: 0.1 } },
      { n: 3, text: 'Black Chain makes all it catches bleed. Hits on bleeding enemies mend 0.5% of your life' },
    ],
  },
];
// The serialized weapon slot stays 'sword' for every class. Inventory is
// personal, so the same base index has a class-specific name and model.
const blades = { SLOTS, BASES, STAT, MYTHICS, SETS };
const bowPowers = {
  daybreak: { name: 'The Empty Perch', text: 'Hit one foe with three ordinary returns in a single Recall to leave a ghost arrow. It joins the next Recall and cannot copy itself.' },
  horizon: { text: 'The first two shots of your sequence also loose a crescent at half damage.' },
  verdict: { text: 'Critical shots call a falling broadhead onto the target for 200% damage, at most once a second.' },
  soloist: { text: 'Draw Dead sends six spectral arrows out in all directions.' },
  grasp: { text: 'In Flight fires broadheads that strike in a 60% wider path.' },
  hourglass: { text: 'Every skill you use takes one second off your other skill cooldowns.' },
};
const bowSets = {
  condemned: [null, 'Returning arrows stun ordinary foes for a second', 'Phantom Step sends four spectral arrows from the landing'],
  storm: ['Run at full speed during In Flight. +25% In Flight damage', 'In Flight swats nearby bolts away. Kills with the volley restore 10 Umbra, or 1.5 for the small ones'],
  vigil: [null, null, 'The Royal Hunt strikes its landing area again at half damage'],
};
const bellPowers = {
  daybreak: { name: 'The Bell Without a Tongue', text: 'Each departing Pallbearer rings again where it struck, hitting a wider circle for 140% damage.' },
  verdict: { text: 'Critical swings ring a second bell on the target for 200% damage, at most once a second.' },
  soloist: { text: 'Blood Tithe calls a free Pallbearer on a nearby enemy.' },
  grasp: { text: 'Pallbearer swings in a 60% wider circle.' },
  hourglass: bowPowers.hourglass,
};
const bellSets = {
  condemned: [null, 'Last Rites stuns lesser foes for a second', 'Absolution also rings a free Last Rites for 240% damage around you'],
  storm: ['Run at full speed while calling Pallbearer. +25% Pallbearer damage', 'Calling Pallbearer swats nearby bolts away. Shade kills restore 10 Umbra, or 1.5 for the small ones'],
  vigil: [null, null, 'Each Vespers pulse echoes at half strength. Echoes cannot earn souls.'],
  butcher: [null, 'False Witness makes its target bleed. Hits on bleeding enemies mend 0.5% of your life'],
};
function weaponKit(weapon, bases, buff, text, powers, sets) {
  return {
    SLOTS: { ...SLOTS, sword: weapon },
    BASES: { ...BASES, sword: BASES.sword.map((b, i) => ({ ...b, name: bases[i] })) },
    STAT: Object.fromEntries(Object.entries(STAT).map(([id, [name, ...info]]) =>
      [id, [id === 'roard' ? buff + ' duration' : text(name), ...info]])),
    MYTHICS: MYTHICS.map(m => ({ ...m, text: text(m.text), ...powers[m.id] })),
    SETS: SETS.map(s => ({ ...s,
      pieces: s.pieces.map(p => p.slot === 'sword' ? { ...p, name: bases[6] } : p),
      rows: s.rows.map((r, i) => ({ ...r, text: sets[s.id]?.[i] || text(r.text) })),
    })),
  };
}
const bows = weaponKit('War bow', BOW_BASES, 'Focus', bowText, bowPowers, bowSets);
const bells = weaponKit('Funeral bell', BELL_BASES, 'Fervour', bellText, bellPowers, bellSets);
// Realm payouts, the four original paintings and ordinary set rolls
// share a pool. The six path suits have their own hunts and artwork.
export let REALM_SETS;
const kits = { gladiator: blades, huntsman: bows, penitent: bells };
for (const [job, kit] of Object.entries(kits)) {
  kit.REALM_SETS = kit.SETS;
  kit.SETS = kit.SETS.concat(pathSetsFor({ job }));
}
export const itemsFor = hero => typeof hero?.job === 'string' && Object.hasOwn(kits, hero.job) ? kits[hero.job] : blades;
export const setsFor = hero => itemsFor(hero).SETS;
export function dressGear(job) {
  ({ SLOTS, BASES, STAT, MYTHICS, SETS, REALM_SETS } = Object.hasOwn(kits, job) ? kits[job] : blades);
}
dressGear('gladiator');
export const setOf = it => pathSet(it?.set) || REALM_SETS.find(s => s.id === it?.set);

// Use this hero's inventory, including rewards still waiting in the ship's hold.
export function missingSetPieces(hero, set) {
  const owned = [...Object.values(hero.gear), ...hero.bag, ...hero.parcel];
  return set.pieces.filter((piece) => !owned.some((it) => it?.set === set.id && it.slot === piece.slot));
}

const PRE = ['Grim', 'Moonless', 'Raven', 'Hollow', 'Sable', 'Oathless', 'Gloaming', 'Widow’s', 'Starless', 'Velvet', 'Unforgiven', 'Tallow', 'Last'];
const SUF = ['Verdict', 'Lament', 'Hunger', 'Vigil', 'Promise', 'Ruin', 'Echo', 'Defiance', 'Mercy', 'Refrain', 'Errand', 'Alibi', 'Farewell'];
// Build references live across sessions. Leave room for item bursts and
// keep new ids clear of the old eleven-day counter, within safe integers.
let uid = Date.now() * 1024;

/* ---------- rolling ---------- */
// flat numbers keep pace with the enemies at any height; percentages rise slowly and stop
export const grow = (il) => (1 + 0.17 * (il - 1)) * Math.pow(1.085, Math.max(0, il - 11));
const swell = (il) => Math.min(1.6, 1 + 0.02 * (il - 1));
const tidy = (k, v) =>
  STAT[k][1]
    ? Math.sign(v) * Math.max(0.01, Math.round(Math.abs(v) * 100) / 100)
    : k === 'umr'
      ? Math.round(v * 10) / 10
      : Math.max(1, Math.round(v));
const FLAT = { dmg: 1, life: 1, armour: 1, loh: 1, regen: 1 };
const scaled = (k, v, il) => tidy(k, v < 0 ? v : v * (FLAT[k] ? grow(il) : swell(il)));
export const affixPool = (slot) => Object.keys(AFF).filter((k) => AFF[k][2].split(' ').includes(slot));
export const affixRange = (k, il) => [scaled(k, AFF[k][0], il), scaled(k, AFF[k][1], il)];
export const rollAffix = (k, il, draw = rand) => scaled(k, draw(AFF[k][0], AFF[k][1], k), il);

export function makeItem(il, rarity, slot, mythic, piece, region) {
  if (rarity === 3) {
    mythic = mythic || pick(slot ? MYTHICS.filter((m) => m.slot === slot) : MYTHICS);
    slot = mythic.slot;
  } else mythic = null;
  if (piece) {
    rarity = 2;
    slot = piece.slot;
  }
  slot = slot || pick(['sword', 'sword', ...Object.keys(SLOTS)]);
  const base = (mythic || piece)?.base ?? prefer(
      BASES[slot].map((b, i) => i).filter((i) => (BASES[slot][i].min || 1) <= il), region?.bases[slot]),
    n = [0, rand() < 0.5 ? 1 : 2, piece ? 3 : rand() < 0.55 ? 3 : 4, 4][rarity],
    it = rollBase(il, rarity, slot, base, n, region);
  if (rarity === 1) it.name = pick(PRE.filter((p) => !it.name.includes(p))) + ' ' + it.name;
  if (rarity === 2) it.name = piece ? piece.name : pick(PRE) + ' ' + pick(SUF);
  if (mythic) {
    it.name = mythic.name;
    it.myth = mythic.id;
  }
  if (piece) it.set = piece.set || REALM_SETS.find(s => s.pieces.includes(piece)).id;
  return it;
}

// The named power occupies the imprint slot. Its three ordinary lines can
// still be forged. The base reuses the same model and painting as a world drop.
export function makeSignature(il, boss) {
  const { slot, base, name } = SIGNATURES[boss];
  const it = rollBase(il, 2, slot, base, 3);
  return { ...it, name, signature: boss };
}

// Trade the fourth possible affix for an inseparable benefit and drawback.
// Keep the base roll, three normal forgeable lines and the rare imprint slot.
export function makeTrophy(il, boss) {
  const { slot, base, omen } = TROPHIES[boss], mod = TROPHY_MODS[omen],
    it = rollBase(il, 2, slot, base, 3);
  it.trophy = { boss, roll: mod.min + Math.floor(rand(mod.max - mod.min + 1)) };
  it.name = mod.prefix + ' ' + it.name;
  return it;
}

export function baseStats(slot, base, il, bases = BASES) {
  const imp = {};
  for (const [k, v] of Object.entries(bases[slot][base].imp)) imp[k] = scaled(k, v, il);
  return imp;
}

// Practice comparisons use exactly the same bases, scaling and affix pools.
// Midpoint rolls isolate a build change without seeding the combat RNG.
export function referenceRare(il, slot, template, priority) {
  return referenceItem(il, 2, slot, template, priority);
}

export function referenceMythic(il, myth, priority) {
  const it = referenceItem(il, 3, myth.slot, myth, priority);
  it.myth = myth.id;
  return it;
}

function referenceItem(il, rarity, slot, template, priority) {
  const mid = (a, b) => (a + b) / 2;
  const it = rollBase(il, rarity, slot, template?.base ?? 0, 0, null, mid);
  if (template) it.name = template.name;
  const pool = affixPool(slot);
  const lines = [...new Set([...priority, ...pool])].filter(k => pool.includes(k)).slice(0, rarity === 3 ? 4 : 3);
  for (const k of lines) it.st[k] = rollAffix(k, il, mid);
  return it;
}

// Share exact pre-rounding ranges with the sandbox without consuming a
// world item number or touching the combat RNG during a preview.
export function drawBase(il, rarity, slot, base, draw, bases = BASES) {
  const b = bases[slot][base],
    g = grow(il),
    q = 1 + rarity * 0.06;
  const it = { slot, base, rarity, il, st: {}, imp: baseStats(slot, base, il, bases), temper: 0, name: b.name };
  if (slot === 'sword') {
    const f = 9 * g * q * (b.dm || 1);
    it.dmg = [Math.round(f * draw(0.92, 1.08, 'min')), Math.round((f * 14 * draw(0.95, 1.12, 'max')) / 9)];
  } else if (ARM[slot]) it.arm = Math.round(ARM[slot] * g * q * draw(0.9, 1.15, 'arm'));
  return it;
}

function rollBase(il, rarity, slot, base, n, region, draw = rand) {
  const it = { id: ++uid, ...drawBase(il, rarity, slot, base, draw) };
  const pool = affixPool(slot);
  for (let i = 0; i < n && pool.length; i++) {
    const k = i === 0 ? prefer(pool, region?.affixes) : pick(pool);
    pool.splice(pool.indexOf(k), 1);
    it.st[k] = rollAffix(k, il);
  }
  return it;
}
const ARM = { helm: 8, chest: 14, gloves: 6, boots: 7 };
export const rollRarity = (luck) => {
  const r = Math.random();
  // mythics feel luck less, so they stay an event at any height
  return r < 0.009 * Math.sqrt(luck) ? 3 : r < 0.11 * luck ? 2 : r < 0.42 * luck ? 1 : 0;
};
export const starter = job => ({ id: ++uid, ...starterTemplate(job) });
export const starterTemplate = job => ({ slot: 'sword', base: 0, rarity: 0, il: 1, st: {}, temper: 0, name: job === 'penitent' ? BELL_STARTER : job === 'huntsman' ? BOW_STARTER : 'Condemned Man’s Slab', dmg: [9, 13] });
// A painted mesh is a visual override. Old rolls and trophies keep the
// same base, level, stats and fallback icon, including the starter slab.
export const swordLook = (it) => it.set === 'condemned' ? 6 : BASES.sword[it.base]?.model ?? BASES.sword[it.base]?.look ?? it.base;
export const swordStyle = (it) => it.set === 'condemned' ? SETS.find((s) => s.id === it.set).pieces.find((p) => p.slot === 'sword').name : BASES.sword[swordLook(it)].name;
// How the rest of it looks on him: 0 what the pit hands out, 1 the plate of a champion, 2 the black and gold of a sovereign.
// Plain pieces keep their native shape. Set pieces pick one explicitly.
export const armourLook = (it) => {
  if (!it) return 0;
  if (it.rarity === 3) return 2;
  if (it.set) return regalia(it.set).pieces[it.slot];
  const b = BASES[it.slot][it.base] || {};
  if (it.rarity === 2) return b.best ?? 1;
  return b.look ?? 1;
};
export function heroLook(gear) {
  const look = Object.fromEntries(['helm', 'chest', 'gloves', 'boots'].map((k) => [k, armourLook(gear[k])]));
  // If a four-piece path suit and a three-piece realm suit are both
  // complete, use the path dye. Both sets still grant their bonuses.
  const full = s => s && s.pieces.every(p => gear[p.slot]?.set === s.id);
  const set = Object.values(gear).map(it => pathSet(it?.set)).find(full) || REALM_SETS.find(full);
  if (set) look.set = set.id;
  return look;
}
export const baseName = (it) => BASES[it.slot][it.base].name;

/* ---------- the forge ---------- */
export const TEMPER_MAX = 6;
export const temperMul = (it) => 1 + 0.08 * (it.temper || 0);
export const temperCost = (it) => Math.round((12 + it.il * 5) * (1 + it.rarity * 0.5) * Math.pow(1.7, it.temper || 0));
export const scrapValue = (it) => Math.round((3 + it.il) * [1, 2, 5, 14][it.rarity]);
export const canTemper = (it) => !!(it.dmg || it.arm) && (it.temper || 0) < TEMPER_MAX;

// swap one affix for another the slot can carry. Each try on the same item costs more
export const rerollCost = (it) => Math.round((14 + it.il * 5) * (1 + 0.45 * (it.recut || 0)));
export const canReroll = (it, k) => k in it.st && !(k === 'life' && !it.imp && !it.arm);
export function rerollAffix(it, k) {
  const pool = affixPool(it.slot).filter((q) => !(q in it.st) || q === k),
    n = pick(pool),
    v = rollAffix(n, it.il);
  it.st = Object.fromEntries(Object.entries(it.st).map((e) => (e[0] === k ? [n, v] : e)));
  it.recut = (it.recut || 0) + 1;
  return n;
}

// bring an old favourite up to the level of what is falling now
export const raiseCost = (it, il) => Math.round((18 + il * 7) * (1 + it.rarity * 0.5) * (0.6 + Math.min(12, il - it.il) * 0.12));
export function raiseItem(it, il) {
  const g = grow(il) / grow(it.il),
    s = swell(il) / swell(it.il);
  for (const st of [it.st, it.imp || {}]) for (const k in st) if (st[k] > 0) st[k] = tidy(k, st[k] * (FLAT[k] ? g : s));
  if (it.dmg) it.dmg = it.dmg.map((v) => Math.round(v * g));
  if (it.arm) it.arm = Math.round(it.arm * g);
  it.il = il;
  it.raised = true;
}

// a mythic you broke down teaches its power; a plain rare of the same slot can carry it
export const canImprint = (it) => it.rarity === 2 && !it.set && !it.signature;
export const imprintCost = (it) => 120 + it.il * 22;

/* ---------- reading an item ---------- */
const say = (k, v) => `${v < 0 ? '−' : '+'}${STAT[k][1] ? Math.round(Math.abs(v) * 100) + '%' : Math.abs(v)} ${STAT[k][0]}`;
// one line per fact, in the order to show them. kind: base, imp, trophy, affix, power, set
export function itemLines(it, worn = 0, hero) {
  const m = temperMul(it),
    L = [];
  if (it.dmg) L.push({ kind: 'base', text: `${Math.round(it.dmg[0] * m)} to ${Math.round(it.dmg[1] * m)} ${SLOTS === bows.SLOTS ? 'bow' : SLOTS === bells.SLOTS ? 'bell' : 'sword'} damage` });
  if (it.arm) L.push({ kind: 'base', text: `${Math.round(it.arm * m)} armour` });
  for (const k in it.imp || {}) L.push({ kind: 'imp', k, v: it.imp[k], text: say(k, it.imp[k]) });
  if (it.trophy) {
    const mod = TROPHY_MODS[TROPHIES[it.trophy.boss].omen];
    for (const [k, v] of Object.entries(trophyStats(it))) {
      L.push({ kind: 'trophy', k, v, text: say(k, v), range: v > 0 ? [mod.min, mod.max] : null });
    }
  }
  for (const k in it.st) {
    const [lo, hi] = AFF[k] ? affixRange(k, it.il) : [it.st[k], it.st[k]];
    L.push({ kind: 'affix', k, v: it.st[k], lo, hi, q: hi > lo ? Math.max(0, Math.min(1, (it.st[k] - lo) / (hi - lo))) : 1, text: say(k, it.st[k]) });
  }
  if (it.signature) L.push({ kind: 'signature', text: SIGNATURES[it.signature].text });
  if (it.myth) L.push({ kind: 'power', text: MYTHICS.find((q) => q.id === it.myth)?.text || '' });
  const S = setOf(it);
  if (S) for (const r of S.rows) L.push({ kind: 'set', n: r.n, on: worn >= r.n && setMatches(S, hero), text: `${r.n} worn: ${r.text}` });
  return L;
}

/* ---------- what it all adds up to ---------- */
export const levelStats = lvl => ({ life: 120 + 14 * (lvl - 1), inc: 0.03 * (lvl - 1), crit: 0.06, critd: 0.6 });

// Sum gear in equipment order. When comparing many copies of one piece,
// skip its variable stats but keep the power and set membership. Remember
// the contributions on either side so precomputing never changes a tie.
function addGear(gear, talents, lvl, batch) {
  const s = { ...levelStats(lvl), dmg: 0, myth: {}, sets: {}, signature: {} };
  for (const k in STAT) s[k] ??= 0;
  let tail, blade;
  const add = st => {
    for (const k in st) {
      if (tail) (tail[k] ??= []).push(st[k]);
      s[k] = (s[k] || 0) + st[k];
    }
  };
  for (const it of Object.values(gear)) {
    if (!it) continue;
    if (it.myth) s.myth[it.myth] = 1;
    if (it.signature) s.signature[it.signature] = 1;
    if (it.set) s.sets[it.set] = (s.sets[it.set] || 0) + 1;
    if (batch?.piece === it) {
      batch.before = { ...s };
      tail = batch.after;
      continue;
    }
    add(it.st);
    if (it.imp) add(it.imp);
    if (it.trophy) add(trophyStats(it));
    if (it.dmg) blade = it;
    if (it.arm) add({ armour: Math.round(it.arm * temperMul(it)) });
  }
  for (const S of REALM_SETS) for (const r of S.rows) if (r.st && s.sets[S.id] >= r.n) add(r.st);
  for (const k in talents) if (TALENTS[k]?.st) add(TALENTS[k].st);
  return { s, blade };
}

function eachPowerFactor(s, apply, hero) {
  for (const m of MYTHICS) if (s.myth[m.id]) apply(1 + m.w);
  for (const id in s.signature) apply(1 + SIGNATURES[id].weight);
  for (const S of REALM_SETS) for (const r of S.rows) if (s.sets[S.id] >= r.n) apply(1.16);
  // Path effects depend on the player's rotation. Estimate their worth
  // conservatively and only when the outfit's own path can use them.
  for (const id in s.sets) {
    const suit = pathSet(id);
    if (!suit || !setMatches(suit, hero)) continue;
    for (const row of suit.rows) if (s.sets[id] >= row.n) apply(row.n === 4 ? 1.09 : 1.06);
  }
}

export function statsOf(gear, talents, lvl, hero) {
  const { s, blade } = addGear(gear, talents, lvl);
  return finishStats(s, blade, lvl, null, hero);
}

// Only for a single family of original mythics or set pieces. Rebuild
// the evaluator on every change to the other slots or the star chart.
export function compareCopies(gear, slot, talents, lvl, hero) {
  const batch = { piece: gear[slot], after: Object.create(null) }, factors = [];
  const { s: fixed, blade } = addGear(gear, talents, lvl, batch);
  const { before, after } = batch;
  eachPowerFactor(fixed, factor => factors.push(factor), hero);
  function update(it, k) {
    let v = before[k] || 0;
    if (it.st?.[k]) v += it.st[k];
    if (it.imp?.[k]) v += it.imp[k];
    if (k === 'armour' && it.arm) v += Math.round(it.arm * temperMul(it));
    const tail = after[k];
    if (tail) for (const n of tail) v += n;
    return v;
  }
  return it => {
    const s = { ...fixed };
    for (const k in it.st) s[k] = update(it, k);
    for (const k in it.imp) s[k] = update(it, k);
    if (it.arm) s.armour = update(it, 'armour');
    return finishStats(s, it.dmg ? it : blade, lvl, factors);
  };
}

function finishStats(s, blade, lvl, factors, hero) {
  const m = blade ? temperMul(blade) : 1;
  s.min = (blade ? blade.dmg[0] * m : 4) + s.dmg;
  s.max = (blade ? blade.dmg[1] * m : 6) + s.dmg;
  s.cdr = Math.min(0.5, s.cdr);
  s.skillcrit = Math.min(0.8, s.crit);
  s.crit = s.perfect ? 0 : s.skillcrit;
  s.evade = Math.min(0.35, s.evade);
  if (s.naked) s.armour = 0;
  s.life = Math.round(s.life * (1 + s.lifep));
  // Reserve the same fraction after every other bonus, even with Perpetual Motion.
  if (s.fourth) {
    s.reserved = Math.round(s.life / 4);
    s.life -= s.reserved;
  }
  // Naked to the Sky always multiplies sword hits, including outside a combo.
  s.dps = ((s.min + s.max) / 2) * (1 + s.inc) * (1 + s.crit * (0.5 + s.critd)) * (1 + s.aspd) * 2.2 * (s.naked ? 1.4 : 1) * (s.quiver ? .8 : 1);
  // a single figure for comparing sets of gear, counting what the damage number cannot show
  let pw = 1 + 0.35 * s.bossd + 0.2 * s.full + 0.25 * s.execute + 0.4 * s.afterd + s.bleedc * 0.8 + s.echo + 0.12 * s.thorns;
  if (s.perfect) pw += 0.35 * s.skillcrit * (0.5 + s.critd);
  for (const k of ['fissure', 'whirl', 'leap', 'chain', 'night']) pw += 0.15 * s['s_' + k];
  pw += 0.3 * s.area + 0.4 * s.cdr + 0.25 * s.gain + 0.03 * s.umr + 0.1 * (s.roard + s.luck + s.flaskp) + 0.5 * s.ms + 0.15 * s.rush;
  if (factors) for (const factor of factors) pw *= factor;
  else eachPowerFactor(s, factor => { pw *= factor; }, hero);
  s.worth = s.dps * pw * Math.sqrt((s.life * (1 + s.armour / (95 + 6 * lvl))) / (1 - s.evade) + (s.loh * 12 + s.regen * 8));
  return s;
}
