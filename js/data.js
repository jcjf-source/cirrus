// Everything a designer would tune: skills, modifiers, talents, items, enemies, islands.
import { rand, pick } from './gfx.js';

export const SKILLS = {
  fissure: {
    name: 'Earthsplitter',
    key: 'Q',
    lvl: 1,
    cost: 25,
    cd: 0.4,
    mult: 2.1,
    text: 'Drive the blade into the ground and send a line of black stone tearing forward.',
    mods: [
      { id: 'fork', name: 'Three Roads', text: 'Splits into three lines, each at 65% damage.' },
      { id: 'after', name: 'Aftershock', text: 'The line erupts a second time at 70% damage.' },
    ],
  },
  whirl: {
    name: 'Whirlwind',
    key: 'E',
    lvl: 1,
    cost: 15,
    cd: 0,
    mult: 0.62,
    hold: true,
    text: 'Hold to spin through the crowd. Drains Umbra every second.',
    mods: [
      { id: 'pull', name: 'Undertow', text: 'Drags nearby enemies into the spin.' },
      { id: 'blades', name: 'Bladestorm', text: 'Flings shadow blades outward as you turn.' },
    ],
  },
  leap: {
    name: 'Eclipse Leap',
    key: 'R',
    lvl: 2,
    cost: 20,
    cd: 5,
    mult: 2.7,
    text: 'Leap up to 9 metres and crash down, stunning everything beneath you. Crosses gaps between islands.',
    mods: [
      { id: 'crater', name: 'Lightless Crater', text: 'Leaves a pool of darkness that burns enemies for 4 seconds.' },
      { id: 'twice', name: 'Second Fall', text: 'Holds two charges.' },
    ],
  },
  chain: {
    name: 'Black Chain',
    key: 'F',
    lvl: 3,
    cost: 10,
    cd: 6,
    mult: 1.2,
    text: 'Hurl a hooked chain in a wide arc and haul every enemy it catches to your feet.',
    mods: [
      { id: 'barbed', name: 'Barbed Hooks', text: 'Caught enemies bleed for 300% damage over 4 seconds.' },
      { id: 'round', name: 'Full Circle', text: 'Sweeps all the way around you.' },
    ],
  },
  roar: {
    name: 'Crowd’s Roar',
    key: 'C',
    lvl: 4,
    cost: 0,
    cd: 16,
    mult: 0,
    text: 'The old arena answers. Gain 40 Umbra, 30% damage and 20% attack speed for 8 seconds.',
    mods: [
      { id: 'blood', name: 'Bloodlust', text: 'Your hits also heal you while it lasts.' },
      { id: 'dread', name: 'Dread', text: 'Enemies who hear it take 35% more damage.' },
    ],
  },
  night: {
    name: 'Nightfall',
    key: 'X',
    lvl: 5,
    cost: 60,
    cd: 26,
    mult: 9,
    text: 'Call down a colossal sword from the dark side of the sky.',
    mods: [
      { id: 'rain', name: 'Rain of Swords', text: 'Seven smaller swords hunt down separate targets.' },
      { id: 'hole', name: 'Event Horizon', text: 'The impact point drags enemies in before the sword lands.' },
    ],
  },
};
export const ORDER = ['fissure', 'whirl', 'leap', 'chain', 'roar', 'night'];

// x,y sit on a 100 x 100 star chart. st = stats granted.
export const TALENTS = {
  root: { name: 'Duskborn', x: 50, y: 58, text: 'Where every gladiator begins.', to: ['c1', 't1', 'e1'] },
  c1: { name: 'Broad Back', x: 37, y: 63, text: '+10% damage', st: { inc: 0.1 }, to: ['c2', 'c3'] },
  c2: { name: 'Arena Scars', x: 31, y: 76, text: '+30 life', st: { life: 30 }, to: ['c4'] },
  c3: {
    name: 'Heavy Hands',
    x: 23,
    y: 60,
    big: 1,
    text: 'Earthsplitter and Eclipse Leap deal 30% more damage',
    st: { s_fissure: 0.3, s_leap: 0.3 },
    to: ['c5'],
  },
  c4: { name: 'Plated', x: 18, y: 87, text: '+30 armour', st: { armour: 30 }, to: ['cK'] },
  c5: { name: 'Long Reach', x: 11, y: 69, text: '+15% area of effect', st: { area: 0.15 }, to: ['cK'] },
  cK: { name: 'Executioner', x: 7, y: 83, key: 1, text: 'Enemies below 30% life take 60% more damage from you', st: { execute: 0.6 }, to: [] },
  t1: { name: 'Quick Wrists', x: 63, y: 63, text: '+7% attack speed', st: { aspd: 0.07 }, to: ['t2', 't3'] },
  t2: { name: 'Windrunner', x: 69, y: 76, text: '+7% movement speed', st: { ms: 0.07 }, to: ['t4'] },
  t3: {
    name: 'Eye of the Storm',
    x: 77,
    y: 60,
    big: 1,
    text: 'Whirlwind costs 40% less, and you take 20% less damage while spinning',
    st: { stormeye: 1 },
    to: ['t5'],
  },
  t4: { name: 'Keen Edge', x: 82, y: 87, text: '+7% critical chance', st: { crit: 0.07 }, to: ['tK'] },
  t5: { name: 'Hungry Blade', x: 89, y: 69, text: '+30% Umbra from attacks', st: { gain: 0.3 }, to: ['tK'] },
  tK: {
    name: 'Perpetual Motion',
    x: 93,
    y: 83,
    key: 1,
    text: 'Dodge holds two charges, and your next attack after a dodge always crits',
    st: { motion: 1 },
    to: [],
  },
  e1: { name: 'Sip of Dusk', x: 50, y: 43, text: '+3 life on hit', st: { loh: 3 }, to: ['e2', 'e3'] },
  e2: { name: 'Short Days', x: 38, y: 33, text: '10% faster cooldowns', st: { cdr: 0.1 }, to: ['e4'] },
  e3: { name: 'Fed by Shadow', x: 62, y: 33, big: 1, text: 'Each kill restores 3% of your life', st: { killheal: 0.03 }, to: ['e5'] },
  e4: { name: 'Cruel Hour', x: 38, y: 18, text: '+30% critical damage', st: { critd: 0.3 }, to: ['eK'] },
  e5: { name: 'Starless', x: 62, y: 18, text: 'Nightfall deals 30% more damage', st: { s_night: 0.3 }, to: ['eK'] },
  eK: { name: 'Total Eclipse', x: 50, y: 8, key: 1, text: 'Below half life you deal 35% more damage and take 20% less', st: { eclipse: 1 }, to: [] },
};

export const RARITY = [
  { name: 'Common', color: '#e9e6f5' },
  { name: 'Enchanted', color: '#5cb8ff' },
  { name: 'Rare', color: '#ffd24a' },
  { name: 'Mythic', color: '#2ff0b8' },
];
export const SLOTS = { sword: 'Greatsword', helm: 'Helm', chest: 'Chest', gloves: 'Gloves', boots: 'Boots', amulet: 'Amulet', ring: 'Ring' };
const BASES = {
  sword: ['Arena Slab', 'Crescent Reaver', 'Thorned Flamberge'],
  helm: ['Horned Circlet', 'Dusk Visor', 'Laurel of Iron'],
  chest: ['Pit Harness', 'Raven Cuirass', 'Nightweave Plate'],
  gloves: ['Grip Wraps', 'Iron Fists', 'Shade Gauntlets'],
  boots: ['Sand Treads', 'Cloudstep Boots', 'Dusk Greaves'],
  amulet: ['Black Pearl', 'Moon Locket', 'Broken Halo'],
  ring: ['Onyx Band', 'Oath Ring', 'Signet of Dusk'],
};
export const STAT = {
  // label, percent?
  dmg: ['to sword damage', 0],
  inc: ['damage', 1],
  aspd: ['attack speed', 1],
  crit: ['critical chance', 1],
  critd: ['critical damage', 1],
  life: ['life', 0],
  armour: ['armour', 0],
  loh: ['life on hit', 0],
  ms: ['movement speed', 1],
  cdr: ['faster cooldowns', 1],
  area: ['area of effect', 1],
  gain: ['Umbra from attacks', 1],
  s_fissure: ['Earthsplitter damage', 1],
  s_whirl: ['Whirlwind damage', 1],
  s_leap: ['Eclipse Leap damage', 1],
  s_chain: ['Black Chain damage', 1],
  s_night: ['Nightfall damage', 1],
};
const AFF = {
  // stat: [low, high, slots, grows with item level]
  dmg: [2, 5, 'sword ring gloves', 1],
  inc: [0.06, 0.16, 'sword amulet ring', 0],
  aspd: [0.05, 0.11, 'sword gloves ring', 0],
  crit: [0.03, 0.07, 'sword helm gloves ring amulet', 0],
  critd: [0.12, 0.3, 'sword amulet ring', 0],
  life: [10, 24, 'helm chest gloves boots amulet ring', 1],
  armour: [6, 14, 'helm chest gloves boots', 1],
  loh: [1, 3, 'sword ring amulet gloves', 1],
  ms: [0.04, 0.1, 'boots', 0],
  cdr: [0.04, 0.09, 'helm amulet boots', 0],
  area: [0.06, 0.14, 'sword helm chest', 0],
  gain: [0.08, 0.2, 'helm gloves amulet', 0],
  s_fissure: [0.12, 0.3, 'sword gloves helm', 0],
  s_whirl: [0.12, 0.3, 'sword gloves chest', 0],
  s_leap: [0.12, 0.3, 'boots chest', 0],
  s_chain: [0.15, 0.35, 'gloves amulet', 0],
  s_night: [0.12, 0.3, 'helm amulet sword', 0],
};
export const MYTHICS = [
  { id: 'daybreak', slot: 'sword', base: 0, name: 'Daybreaker’s End', text: 'Every third swing sends out a free Earthsplitter at half damage.' },
  { id: 'crown', slot: 'helm', base: 0, name: 'Crown of the Unlit', text: 'Each kill takes one second off Nightfall’s cooldown.' },
  { id: 'wing', slot: 'boots', base: 1, name: 'Wingtaker Greaves', text: 'Dodging leaves a shadow behind that explodes.' },
  { id: 'heart', slot: 'amulet', base: 2, name: 'Heart of the Choir', text: 'Enemies you kill burst, wounding others nearby.' },
  { id: 'grasp', slot: 'gloves', base: 2, name: 'The Saint’s Own Hands', text: 'Whirlwind grows wider the longer you spin.' },
];
const PRE = ['Grim', 'Moonless', 'Raven', 'Hollow', 'Sable', 'Oathless', 'Gloaming', 'Widow’s', 'Starless', 'Velvet'];
const SUF = ['Verdict', 'Lament', 'Hunger', 'Vigil', 'Promise', 'Ruin', 'Echo', 'Defiance', 'Mercy', 'Refrain'];
let uid = Date.now() % 1e9;
const grow = (il) => 1 + 0.17 * (il - 1);

export function makeItem(il, rarity, slot, mythic) {
  if (rarity === 3) {
    mythic = mythic || pick(slot ? MYTHICS.filter((m) => m.slot === slot) : MYTHICS);
    if (!mythic) rarity = 2;
    else slot = mythic.slot;
  }
  slot = slot || pick(['sword', 'sword', ...Object.keys(SLOTS)]);
  const base = mythic && rarity === 3 ? mythic.base : Math.floor(rand(3)),
    g = grow(il),
    q = 1 + rarity * 0.06;
  const it = { id: ++uid, slot, base, rarity, il, st: {}, temper: 0, name: BASES[slot][base] };
  if (slot === 'sword') it.dmg = [Math.round(9 * g * q * rand(0.92, 1.08)), Math.round(14 * g * q * rand(0.95, 1.12))];
  else if (slot === 'amulet' || slot === 'ring') it.st.life = Math.round(8 * g);
  else it.arm = Math.round({ helm: 8, chest: 14, gloves: 6, boots: 7 }[slot] * g * q * rand(0.9, 1.15));
  const n = [0, rand() < 0.5 ? 1 : 2, rand() < 0.55 ? 3 : 4, 4][rarity];
  const pool = Object.keys(AFF).filter((k) => AFF[k][2].split(' ').includes(slot));
  for (let i = 0; i < n && pool.length; i++) {
    const k = pool.splice(Math.floor(rand(pool.length)), 1)[0],
      a = AFF[k];
    const v = rand(a[0], a[1]) * (a[3] ? g : 1);
    it.st[k] = (it.st[k] || 0) + (STAT[k][1] ? Math.round(v * 100) / 100 : Math.max(1, Math.round(v)));
  }
  if (rarity === 1) it.name = pick(PRE) + ' ' + it.name;
  if (rarity === 2) it.name = pick(PRE) + ' ' + pick(SUF);
  if (rarity === 3) {
    it.name = mythic.name;
    it.myth = mythic.id;
  }
  return it;
}
export const rollRarity = (luck) => {
  const r = Math.random() / luck;
  return r < 0.012 ? 3 : r < 0.11 ? 2 : r < 0.42 ? 1 : 0;
};
export const starter = () => ({ id: ++uid, slot: 'sword', base: 0, rarity: 0, il: 1, st: {}, temper: 0, name: 'Condemned Man’s Slab', dmg: [9, 13] });
export const temperMul = (it) => 1 + 0.08 * (it.temper || 0);
export const temperCost = (it) => Math.round((12 + it.il * 5) * (1 + it.rarity * 0.5) * Math.pow(1.7, it.temper || 0));
export const scrapValue = (it) => Math.round((3 + it.il) * [1, 2, 5, 14][it.rarity]);

export function statsOf(gear, talents, lvl) {
  const s = {
    life: 120 + 14 * (lvl - 1),
    armour: 0,
    inc: 0.03 * (lvl - 1),
    aspd: 0,
    crit: 0.06,
    critd: 0.6,
    loh: 0,
    ms: 0,
    cdr: 0,
    area: 0,
    gain: 0,
    dmg: 0,
    myth: {},
  };
  const add = (st) => {
    for (const k in st) s[k] = (s[k] || 0) + st[k];
  };
  let d = [4, 6];
  for (const it of Object.values(gear)) {
    if (!it) continue;
    add(it.st);
    const m = temperMul(it);
    if (it.dmg) d = it.dmg.map((v) => v * m);
    if (it.arm) s.armour += Math.round(it.arm * m);
    if (it.myth) s.myth[it.myth] = 1;
  }
  for (const k in talents) if (TALENTS[k]?.st) add(TALENTS[k].st);
  s.min = d[0] + s.dmg;
  s.max = d[1] + s.dmg;
  s.cdr = Math.min(0.5, s.cdr);
  s.crit = Math.min(0.8, s.crit);
  s.dps = ((s.min + s.max) / 2) * (1 + s.inc) * (1 + s.crit * s.critd) * (1 + s.aspd) * 2.2;
  s.life = Math.round(s.life);
  return s;
}

export const FOES = {
  wisp: { name: 'Lumen Wisp', hp: 17, dmg: 15, spd: 5, r: 0.4, xp: 4, light: 1, drop: 0.12 },
  choir: { name: 'Choirling', hp: 38, dmg: 10, spd: 3.2, r: 0.5, xp: 9, light: 1, drop: 0.28 },
  votary: { name: 'Gilded Votary', hp: 82, dmg: 20, spd: 3.1, r: 0.62, xp: 14, drop: 0.36 },
  hart: { name: 'Dawnhart', hp: 125, dmg: 26, spd: 3.8, r: 0.8, xp: 20, drop: 0.5 },
  candle: { name: 'Candlemother', hp: 105, dmg: 0, spd: 2.2, r: 0.6, xp: 22, drop: 0.6 },
  boss: { name: 'Aurelienne, the Kindly Light', hp: 4000, dmg: 24, spd: 3.4, r: 1.5, xp: 260, drop: 1 },
};
export const TRAITS = [
  { id: 'blaze', name: 'Radiant' },
  { id: 'quick', name: 'Swift' },
  { id: 'aegis', name: 'Hallowed' },
];
export const ELITE_NAMES = ['Mercy', 'Grace', 'Patience', 'Comfort', 'Clemency', 'Devotion', 'Benison', 'Gentle Hand'];

export const PALETTES = {
  dawn: {
    sky: [0x4f9fe8, 0xffd9e6],
    fog: 0xd9e6fb,
    sea: 0x8fc3f2,
    grass: [0x3fae93, 0x8fe0a8],
    path: 0xf3dcc0,
    leaf: [0xf07fae, 0xffc6dc],
    rock: [0x8a83c4, 0xe9d8e6],
    sun: 0xfff1d8,
    hemi: [0xcfe4ff, 0xb79be0],
  },
  noon: {
    sky: [0x2f86e0, 0xc8f1ff],
    fog: 0xcdeafb,
    sea: 0x7cc6f0,
    grass: [0x2ea6a0, 0x7fe0c2],
    path: 0xeee6d2,
    leaf: [0x58b9e8, 0xc9f0ff],
    rock: [0x6f8cc8, 0xdfe8f5],
    sun: 0xffffff,
    hemi: [0xd8f0ff, 0x8fa6e6],
  },
  amber: {
    sky: [0xe88a78, 0xffe3b0],
    fog: 0xffdcc0,
    sea: 0xf5b79c,
    grass: [0xb98a4c, 0xeccb78],
    path: 0xfbe6cf,
    leaf: [0xe8664a, 0xffb46e],
    rock: [0xa06a8e, 0xf3cdb8],
    sun: 0xffe2b0,
    hemi: [0xffe2cc, 0xb27fb8],
  },
  lilac: {
    sky: [0x7a78dc, 0xf6d2f6],
    fog: 0xe4d6f8,
    sea: 0xb4a4ee,
    grass: [0x6a7fd0, 0xb3bdf6],
    path: 0xf0e2f0,
    leaf: [0xa679ea, 0xe6c8ff],
    rock: [0x7468b8, 0xd9c8ee],
    sun: 0xfff0ff,
    hemi: [0xeadcff, 0x9a86e0],
  },
};
export const ISLES = {
  a: ['Halcyon', 'Gentle', 'Blessed', 'Evermorning', 'Golden', 'Merciful', 'Shining', 'Weeping'],
  b: ['Terrace', 'Orchard', 'Cloister', 'Reach', 'Steps', 'Garden', 'Causeway', 'Rest'],
};
export const OMENS = [
  { id: 'swift', name: 'Tailwind', text: 'Enemies move and strike 20% faster', loot: 1.35 },
  { id: 'horde', name: 'Full Choir', text: '40% more enemies', loot: 1.25 },
  { id: 'tough', name: 'Thick Gilding', text: 'Enemies have 35% more life', loot: 1.3 },
  { id: 'elite', name: 'Procession', text: 'Every pack is led by a champion', loot: 1.5 },
  { id: 'glare', name: 'Glare', text: 'Enemies hit 25% harder', loot: 1.4 },
];
export const LINES = {
  dock: ['The Halcyon Steps', 'They lit these lamps to guide the lost. Nobody they guided was seen again.'],
  meadow: ['The Petting Lawn', 'Children were brought here to touch the Dawnharts. The grass grows very well.'],
  ruins: ['Hall of Thank-Yous', 'Ten thousand names carved in gratitude, all in the same hand.'],
  grove: ['The Quiet Orchard', 'The Choirlings sing here so that no one hears the rest.'],
  vault: ['A Forgotten Tithe', 'What the light takes, it keeps.'],
  sanctum: ['The Kindly Light', 'Every prayer you ever made came here. She read them all.'],
};
export const xpFor = (l) => Math.round(30 * Math.pow(l, 1.5));
export const scaleHp = (t) => Math.pow(1.8, t),
  scaleDmg = (t) => Math.pow(1.3, t);
