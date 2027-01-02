// Everything a designer would tune: skills, modifiers, enemies, islands. Items, stars and realms have files of their own.
import { ORCHARD_FOES } from './orchard.js';
import { SHELF_FOES } from './shelf.js';
import { LAMP_FOES } from './lamplit.js';
import { STAIR_FOES } from './stairway.js';
import { skies } from './realm_skies.js';
import { HUNT } from './hunting_skills.js';
import { ARENA_TECHNIQUES } from './arena_paths.js';
import { PENITENT } from './penitent_skills.js';
import { dressSpoils } from './spoils.js';
import { dressStars } from './stars.js';
import { dressGear } from './items.js';
export * from './items.js';
export * from './stars.js';
export * from './realms.js';

const GLADIATOR = {
  fissure: {
    tags: ['Strike', 'Area', 'Line'],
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
      { id: 'stones', name: 'Standing Stones', text: 'The stones stay up for 3 seconds and grind whatever is among them for 90% damage a second.' },
    ],
  },
  whirl: {
    tags: ['Strike', 'Area', 'Channel'],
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
      { id: 'grind', name: 'Grindstone', text: 'Deals more damage the longer you spin, up to 75% more after 3 seconds.' },
    ],
  },
  leap: {
    tags: ['Strike', 'Area', 'Movement'],
    name: 'Eclipse Leap',
    key: 'R',
    lvl: 2,
    cost: 20,
    cd: 5,
    mult: 2.7,
    text: 'Leap up to 9 metres, even across gaps. The landing stuns nearby foes except bosses.',
    mods: [
      { id: 'crater', name: 'Lightless Crater', text: 'Leaves a pool of darkness that burns enemies for 4 seconds.' },
      { id: 'twice', name: 'Second Fall', text: 'Holds two charges.' },
      { id: 'hunt', name: 'Red Landing', text: 'If the landing kills anything, you can leap again at once.' },
    ],
  },
  chain: {
    tags: ['Strike', 'Pull'],
    name: 'Black Chain',
    key: 'F',
    lvl: 3,
    cost: 10,
    cd: 6,
    mult: 1.2,
    text: 'Hurl a hooked chain in a wide arc. It pulls foes into sword range. Bosses take the hit but stand their ground.',
    mods: [
      { id: 'barbed', name: 'Barbed Hooks', text: 'Caught enemies bleed for 300% damage over 4 seconds.' },
      { id: 'round', name: 'Full Circle', text: 'Sweeps all the way around you.' },
      {
        id: 'leash',
        name: 'Shared Suffering',
        text: 'What you catch is bound together for 5 seconds. 40% of any harm to one is felt by all the others.',
      },
    ],
  },
  roar: {
    tags: ['Buff', 'Area'],
    name: 'Crowd’s Roar',
    key: 'C',
    lvl: 4,
    cost: 0,
    cd: 16,
    mult: 0,
    text: 'The old arena answers. Gain 40 Umbra instantly.',
    mods: [
      { id: 'blood', name: 'Bloodlust', text: 'Your direct hits heal you while it lasts. Shares the life per hit limit during boss fights.' },
      { id: 'dread', name: 'Dread', text: 'Enemies who hear it take 20% more damage for 8 seconds.' },
      { id: 'encore', name: 'Encore', text: 'Earthsplitter, Eclipse Leap and Black Chain are ready again at once.' },
    ],
  },
  night: {
    tags: ['Strike', 'Area', 'Delayed'],
    name: 'Nightfall',
    key: 'X',
    lvl: 5,
    cost: 60,
    cd: 26,
    mult: 9,
    text: 'Call down a colossal sword from the dark side of the sky.',
    mods: [
      { id: 'rain', name: 'Rain of Swords', text: 'Seven smaller swords seek nearby foes. Several can strike the same target.' },
      { id: 'hole', name: 'Event Horizon', text: 'The impact point drags enemies in before the sword lands.' },
      {
        id: 'stand',
        name: 'The Sword Remains',
        text: 'The sword stands for 6 seconds and strikes everything around it for 120% damage every second.',
      },
    ],
  },
};
for (const [id, art] of Object.entries(ARENA_TECHNIQUES)) GLADIATOR[art.slot].mods.push({ ...art, id, technique: true });
export const CLASSES = {
  gladiator: { name: 'Gladiator', weapon: 'sword', skills: Object.keys(GLADIATOR), book: GLADIATOR },
  huntsman: { name: 'Huntsman', weapon: 'bow', skills: Object.values(HUNT).map(s => s.action), book: HUNT },
  penitent: { name: 'Penitent', weapon: 'bell', skills: Object.values(PENITENT).map(s => s.action), book: PENITENT },
};
export const ORDER = CLASSES.gladiator.skills;
// The combat bar and the inventory describe the single hero loaded into this
// page. Recruitment, imports and recovery can read many different heroes at
// once, and always resolve their books by job, independently of this view.
export let SKILLS = GLADIATOR;
export const skillsFor = hero => CLASSES[hero?.job]?.book ?? GLADIATOR;
export const className = hero => CLASSES[hero?.job]?.name || CLASSES.gladiator.name;
export function weaponName(hero) {
  const book = hero ? skillsFor(hero) : SKILLS;
  return book === HUNT ? 'Bow' : book === PENITENT ? 'Bell' : 'Sword';
}
export function selectClass(hero) {
  SKILLS = skillsFor(hero);
  dressStars(hero?.job);
  dressGear(hero?.job);
  dressSpoils(hero?.job);
}

export const FOES = {
  ...SHELF_FOES, ...ORCHARD_FOES, ...LAMP_FOES, ...STAIR_FOES,
  wisp: { name: 'Lumen Wisp', hp: 17, dmg: 18, spd: 5, r: 0.4, xp: 4, light: 1, drop: 0.12 },
  choir: { name: 'Choirling', hp: 38, dmg: 13, spd: 3.2, r: 0.5, xp: 9, light: 1, drop: 0.28 },
  votary: { name: 'Gilded Votary', hp: 82, dmg: 25, spd: 3.1, r: 0.62, xp: 14, drop: 0.36 },
  hart: { name: 'Dawnhart', hp: 125, dmg: 31, spd: 3.8, r: 0.8, xp: 20, drop: 0.5 },
  candle: { name: 'Candlemother', hp: 105, dmg: 0, spd: 2.2, r: 0.6, xp: 22, drop: 0.6 },
  weaver: { name: 'Halo Weaver', hp: 74, dmg: 14, spd: 2.7, r: 0.55, xp: 17, light: 1, drop: 0.45 },
  sentinel: { name: 'Weeping Sentinel', hp: 185, dmg: 35, spd: 2.3, r: 0.9, xp: 28, drop: 0.65 },
  solarius: { name: 'Solarius Champion', hp: 330, dmg: 33, spd: 3, r: 0.9, xp: 60, drop: 1 },
  seraph: { name: 'Stained Seraph', hp: 170, dmg: 21, spd: 3.4, r: 0.7, xp: 34, light: 1, drop: 0.7 },
  bellbearer: { name: 'Bellbearer', hp: 390, dmg: 37, spd: 2, r: 1.05, xp: 64, drop: 1 },
  boss: { name: 'Aurelienne, the Kindly Light', hp: 8200, dmg: 44, spd: 3.4, r: 1.5, xp: 260, drop: 1 },
};
// the small ones that come in hundreds (tide.js). wind: seconds of warning, reach: how far a blow carries
export const HORDE = {
  hound: { name: 'Porcelain Hound', hp: 9, dmg: 12, spd: 5.4, r: 0.4, xp: 1.1, wind: 0.62, reach: 3.1, h: 1.2 },
  pilgrim: { name: 'Candle Pilgrim', hp: 13, dmg: 14, spd: 3.3, r: 0.42, xp: 1.3, wind: 0.8, reach: 2.2, h: 1.7 },
  fledge: { name: 'Fledgling', hp: 7, dmg: 10, spd: 5, r: 0.4, xp: 1, wind: 0.74, reach: 3.2, h: 1.7 },
};
export const TRAITS = [
  { id: 'blaze', name: 'Radiant' },
  { id: 'quick', name: 'Swift' },
  { id: 'aegis', name: 'Hallowed' },
];
export const ELITE_NAMES = ['Mercy', 'Grace', 'Patience', 'Comfort', 'Clemency', 'Devotion', 'Benison', 'Gentle Hand'];

// sky: zenith, horizon, and the band between. cloud: lit tops, shaded sides, the deep between them.
// light: where the key light stands relative to the player, its strength, the strength of the sky fill.
// orb: where the sun (or moon) hangs, and its size. grade: shadow tint and highlight tint of the whole picture.
// turn: how far the chain of islands swings round, so that its roads run slantwise. view: how the camera hangs over it.
// style: which builder raises the islands (none is the old silk-and-lacquer one). bright: white ground under a white sky (porcelain.js);
// warnings on it are drawn in stronger ink, and it has petals and heaps of cloud where the other styles have embers and a storm. away: how much sun is left on what faces away from it.
export const PALETTES = {
  ...skies,
  halcyon: {
    style: 'halcyon',
    turn: -0.7,
    view: { pitch: 0.76, dist: 22, fov: 40 },
    sky: [0x262b3a, 0xe2c184, 0x6c6c74],
    fog: 0xdccba6,
    sea: 0x36394a,
    cloud: [0xf6d592, 0x8a7f6e, 0x343742],
    grass: [0x2f3b2c, 0x59603a],
    path: 0xb4aea4,
    leaf: [0x7d4a56, 0xb87c86],
    rock: [0x35343c, 0x8a837a],
    crystal: 0xb98a3c,
    sun: 0xfff6e6,
    hemi: [0xbcc2d0, 0x3b4054],
    light: { dir: [-22, 19, 13], sun: 2.7, sky: 0.48 },
    orb: { dir: [0.36, 0.2, -0.91], size: 0.05 },
    grade: { ao: 1.1 },
    away: [0.165, 0.172, 0.21],
    shade: [0.055, 0.06, 0.082],
  },
  // the Cloister of Candles: soot and umber stone under a charcoal sky. Only wax and flame are bright, and the last warmth lies low in the cloud
  cloister: {
    style: 'cloister',
    plain: true,
    turn: -0.7,
    view: { pitch: 0.63, dist: 24, fov: 43 },
    sky: [0x09111b, 0x47525d, 0x1d2a38],
    stars: true,
    milky: true,
    fog: 0x363e47,
    sea: 0x20272f,
    cloud: [0x8f9da8, 0x485460, 0x1b2530],
    grass: [0x2c2822, 0x575040],
    path: 0xa89c86,
    leaf: [0xc8842c, 0xf0c070],
    tufts: [0x2c2822, 0x6b604c],
    ruins: [[0x4d463c, 0xb0a48e], 0xa89c86, 0xb8ab94],
    rock: [0x2b2724, 0x7d7264],
    crystal: 0xe8b04a,
    sun: 0xf3e6da,
    hemi: [0x8596c0, 0x574e4b],
    light: { dir: [-11, 20, 19], sun: 1.3, sky: 0.9 },
    mist: 40, // how near the night air begins to take the colour out of things
    orb: { dir: [0.86, 0.42, -0.3], size: 0.026 },
    grade: { ao: 1.15, low: [0.97, 0.98, 1.03], high: [1.07, 1.0, 0.88], sat: 1, glow: 0.46 },
    away: [0.17, 0.16, 0.19],
    shade: [0.045, 0.047, 0.07],
  },
  // the Rose Window Reliquary: black stone under a violet sky, and red glass with something burning behind it
  reliquary: {
    style: 'reliquary',
    plain: true,
    violet: true,
    turn: -0.7,
    view: { pitch: 0.63, dist: 24, fov: 43 },
    sky: [0x0f101c, 0x4f4868, 0x262638],
    stars: true,
    fog: 0x5c5874,
    sea: 0x25243a,
    cloud: [0x9288a4, 0x4e4a66, 0x181828],
    grass: [0x24222c, 0x4a4652],
    path: 0x77727c,
    leaf: [0x8468ac, 0xc4aee2],
    tufts: [0x5b4878, 0xb39ccc],
    ruins: [[0x24222a, 0x6a6572], 0x5e5966, 0x777280],
    rock: [0x1e1c26, 0x5e5968],
    crystal: 0xff6a5c,
    sun: 0xf2e8e4,
    hemi: [0xb4b0cc, 0x4c3438],
    light: { dir: [-13, 20, 17], sun: 2.8, sky: 0.95 },
    orb: { dir: [0.36, 0.2, -0.91], size: 0.03 },
    grade: { ao: 1.1, low: [0.98, 0.96, 1.05], high: [1.04, 0.995, 0.965], sat: 0.96 },
    away: [0.19, 0.17, 0.25],
    shade: [0.03, 0.025, 0.05],
  },
  // the Painted Orchards: white porcelain at midday, mist lit from inside, and nothing darker than a grey shadow
  porcelain: {
    style: 'porcelain',
    bright: true,
    turn: -0.7,
    // As on the Shelf. duel: how much further back an upright phone stands in a boss fight, where the Orchards' lanes run wide
    view: { pitch: 0.76, dist: 22, fov: 40, duel: 10.2 },
    sky: [0x9db3c1, 0xfaf0da, 0xc3d1d8],
    fog: 0xeee7da,
    sea: 0xd2dee0,
    cloud: [0xfffcf2, 0x9eacb7, 0x74869b],
    grass: [0xa3ab90, 0xced5b9],
    path: 0xe4dfd3,
    leaf: [0xe9a9b4, 0xfbdadd],
    tufts: [0xd99aa6, 0xf8d6d9],
    ruins: [[0xb3b1ab, 0xf0ece2], 0xf6f2e8, 0xf6f2e8],
    rock: [0x77777a, 0xc4c0b8],
    crystal: 0xf0c060,
    sun: 0xfff4e2,
    hemi: [0xe3f1fb, 0xded2c0],
    light: { dir: [-23, 21, 11], sun: 2.43, sky: 1.12 },
    orb: { dir: [0.3, 0.3, -0.9], size: 0.05 },
    grade: { low: [0.985, 0.995, 1.03], high: [1.01, 1.0, 0.975], vig: [0.9, 0.91, 0.94], sat: 1.07, expo: .96, con: 1.055, ao: 1.18 },
    away: [0.415, 0.44, 0.5],
    shade: [0.25, 0.27, 0.345],
  },
  dawn: {
    sky: [0x232f4c, 0xc79a84, 0x5f6684],
    fog: 0x7d6f7c,
    sea: 0x3b4760,
    cloud: [0xcdb0a0, 0x5d5a74, 0x232c44],
    grass: [0x26483e, 0x6d8a5c],
    path: 0xa39488,
    leaf: [0x8a5264, 0xc08c96],
    rock: [0x3b3548, 0x8f7f80],
    crystal: 0xff9ad0,
    sun: 0xffd29a,
    hemi: [0xa9b4d4, 0x2a2238],
    light: { dir: [-23, 23, 9], sun: 3.3, sky: 0.55 },
    orb: { dir: [0.3, 0.14, -0.94], size: 0.045 },
    grade: { low: [0.95, 0.96, 1.08], high: [1.025, 0.995, 0.96] },
  },
  salt: {
    style: 'salt',
    turn: 0,
    view: { pitch: 0.68, dist: 24, fov: 43 },
    sky: [0x2a3944, 0xa9bebc, 0x637b81],
    fog: 0x9db7ba,
    sea: 0x354e57,
    cloud: [0xd5e1de, 0x738c90, 0x2a3a48],
    grass: [0x817972, 0xc9c0ab],
    path: 0xd5ccba,
    leaf: [0xacc7ce, 0xd2e7dd],
    mote: [0x92c2c9, 0xcfdfdc],
    rock: [0x27363a, 0x807e78],
    crystal: 0xc7a161,
    sun: 0xfff2d8,
    hemi: [0xc1d4df, 0x566665],
    light: { dir: [-26, 25, -9], sun: 2.26, sky: 1.22 },
    orb: { dir: [-0.62, 0.35, -0.69], size: 0.036 },
    grade: { ao: 1.12, low: [0.94, 1, 1.04], high: [1.03, 1, 0.96], sat: 0.94, con: 1.045 },
    away: [0.16, 0.21, 0.24],
    shade: [0.04, 0.052, 0.065],
  },
  meridian: {
    style: 'meridian',
    turn: 0,
    view: { pitch: 0.71, dist: 25, fov: 43 },
    sky: [0x384658, 0xffe3a9, 0xa49e98],
    fog: 0xe7caa3,
    sea: 0x575866,
    cloud: [0xffe6af, 0xb0a08b, 0x424759],
    grass: [0x594835, 0xa88d65],
    path: 0xe3d2ae,
    leaf: [0xe1b475, 0xf9d093],
    mote: [0xdb9141, 0xffe5ad],
    rock: [0x383137, 0x887864],
    crystal: 0xd39436,
    sun: 0xffeed3,
    hemi: [0xc3cbe5, 0xaa8973],
    light: { dir: [25, 23, -14], sun: 2.9, sky: 0.91 },
    orb: { dir: [0.76, 0.27, -0.59], size: 0.066 },
    grade: { ao: 1.13, low: [0.99, 0.985, 1.055], high: [1.03, 1.0, 0.955], con: 1.05, sat: 0.98 },
    away: [0.185, 0.174, 0.19],
    shade: [0.068, 0.052, 0.046],
  },
  noon: {
    sky: [0x173250, 0xa9b4a6, 0x4a6c84],
    fog: 0x6f7f86,
    sea: 0x2f4a5e,
    cloud: [0xd2cdb8, 0x5b6c80, 0x1c3146],
    grass: [0x1f4438, 0x74905a],
    path: 0xa5a090,
    leaf: [0x3c6c80, 0x9fb8b8],
    rock: [0x2e3a4c, 0x8b8f90],
    crystal: 0x6ff2ff,
    sun: 0xffe3b0,
    hemi: [0xa4bcd2, 0x1d2836],
    light: { dir: [-20, 25, 9], sun: 3.4, sky: 0.55 },
    orb: { dir: [0.36, 0.3, -0.88], size: 0.04 },
    grade: { low: [0.93, 0.99, 1.08], high: [1.02, 1.005, 0.96] },
  },
  amber: {
    sky: [0x33233f, 0xc98a4a, 0x7f4a40],
    fog: 0x855a3e,
    sea: 0x5a3a3a,
    cloud: [0xd0a066, 0x6a4650, 0x33222f],
    grass: [0x4a4a28, 0x9a8646],
    path: 0xa39078,
    leaf: [0x8a3a28, 0xc07a38],
    rock: [0x3c2832, 0x8f6c58],
    crystal: 0xffb03c,
    sun: 0xffcb84,
    hemi: [0xb0a4c4, 0x2c1a24],
    light: { dir: [-26, 20, 9], sun: 3.5, sky: 0.5 },
    orb: { dir: [0.3, 0.09, -0.95], size: 0.075 },
    grade: { low: [0.97, 0.95, 1.06], high: [1.035, 0.995, 0.93] },
  },
  lilac: {
    sky: [0x2f2c4e, 0xb09a9c, 0x6a5f80],
    fog: 0x776d84,
    sea: 0x4c4664,
    cloud: [0xcbb8b4, 0x625878, 0x322d4c],
    grass: [0x264640, 0x7c9266],
    path: 0xa0948e,
    leaf: [0x6a4f84, 0xa88cac],
    rock: [0x383348, 0x877c88],
    crystal: 0xc79aff,
    sun: 0xffdcb4,
    hemi: [0xb0a8cc, 0x262038],
    light: { dir: [-20, 24, 10], sun: 3.2, sky: 0.6 },
    orb: { dir: [0.32, 0.22, -0.92], size: 0.05 },
    grade: { low: [0.96, 0.96, 1.09], high: [1.02, 0.995, 0.97] },
  },
  dusk: {
    sky: [0x100e26, 0x86607a, 0x3c2c56],
    fog: 0x4a3f60,
    sea: 0x2a2544,
    cloud: [0x9d8ca4, 0x463c60, 0x181530],
    grass: [0x1f3444, 0x4f7a72],
    path: 0x86808e,
    leaf: [0x4c4678, 0x9a7ea2],
    rock: [0x272338, 0x6f6680],
    crystal: 0x7ce8ff,
    sun: 0xd8cbe6,
    hemi: [0x8c90c0, 0x221a34],
    light: { dir: [-21, 22, 6], sun: 3.1, sky: 0.75 },
    orb: { dir: [0.4, 0.125, -0.9], size: 0.145, moon: true },
    grade: { low: [0.92, 0.94, 1.18], high: [1.03, 0.99, 0.95] },
    mote: [0xffe08a, 0x9af6ff],
  },
};
// The halls of the lamps that are built from a plan: the same night, clearer and colder, built by js/lamp_halls.js
PALETTES.hall = {
  ...PALETTES.cloister,
  style: 'hall',
  sky: [0x0a1220, 0x465163, 0x1c2738],
  fog: 0x333c4a,
  sea: 0x333b48,
  mist: 70,
  clear: true, // hardly a shadow of a cloud on the floor
  cloud: [0x989fa9, 0x565d69, 0x222a36],
  hemi: [0xa3a5b4, 0x7d6650],
  light: { dir: [-11, 20, 19], sun: 1.45, sky: 1.8 },
  grade: { ao: 1.15, low: [0.95, 0.98, 1.04], high: [1.01, 1.01, 0.96], sat: 0.9, expo: 0.9, glow: 0.42, lift: 1.12, clear: 0.5 },
};
// The Choir Stair: violet dusk over the clouds
PALETTES.organ = {
  ...PALETTES.hall,
  billows: true,
  thin: true,
  sky: [0x1f2035, 0x52486a, 0x36344f],
  fog: 0x312f45,
  sea: 0x393650,
  cloud: [0xb3a2c2, 0x716a8c, 0x3a3956],
  hemi: [0xbcbed2, 0x7a736e],
  light: { dir: [-11, 20, 19], sun: 1.6, sky: 2.05 },
};
// The Silent Sea as it is walked in Explore: noon under a lid of storm cloud, cold and even, with the colour left to lamps and shells
PALETTES.brine = {
  ...PALETTES.salt,
  overcast: true,
  thin: true,
  still: true,
  mist: 60,
  sky: [0x344246, 0x87989b, 0x55656a],
  fog: 0x6c7d80,
  cloud: [0xa3aead, 0x4b5b61, 0x1e2a31],
  sun: 0xfffaf0,
  hemi: [0xc9d5da, 0x7d7c70],
  light: { dir: [-19, 24, 11], sun: 2.35, sky: 1.36 },
  orb: { dir: [-0.5, 0.3, -0.81], size: 0.036 },
  water: [{ x: 0.008, y: 0.034, z: 0.035 }, { x: 0.034, y: 0.118, z: 0.104 }, { x: 0.13, y: 0.27, z: 0.215 }, 0.5],
  veil: [38, 235],
  grade: { ao: 1.2, low: [0.95, 1, 1.02], high: [1.01, 1, 0.98], sat: 1, con: 1.08 },
};
// The Ivory Throne as it is walked in Explore: a cold overcast day above the clouds. Only the fire bowls are warm
PALETTES.regalia = {
  ...PALETTES.brine,
  style: 'hall',
  overcast: true,
  lofty: true,
  mist: 60,
  sky: [0x3d4854, 0x93a1ae, 0x667380],
  fog: 0x6f7d8b,
  sea: 0x6f7d8b,
  cloud: [0x98a3ae, 0x66717d, 0x3a4450],
  sun: 0xfff0d8,
  hemi: [0xa3b1c4, 0x6a5e50],
  light: { dir: [-22, 25, 9], sun: 2.75, sky: 1.05 },
  orb: { dir: [-0.62, 0.36, -0.69], size: 0.036 },
  grade: { ao: 1.3, low: [0.96, 0.99, 1.04], high: [1.03, 1, 0.96], sat: 1, con: 1.1 },
};
// The Foundry of Wings as it is walked in Explore: storm cloud over the crags, a low pale sun through its rents, and the light of the furnaces
PALETTES.smelter = {
  ...PALETTES.regalia,
  mist: 60, drowned: true,
  sky: [0x343b41, 0x9a9c96, 0x5b6265],
  fog: 0x61696d,
  sea: 0x61696d,
  cloud: [0xa8a89f, 0x626a6e, 0x353c41],
  sun: 0xffe9cb,
  hemi: [0xa8b0b4, 0x6f5d4b],
  light: { dir: [-20, 25, 11], sun: 2.6, sky: 1.15 },
  grade: { ao: 1.3, low: [0.97, 0.99, 1.02], high: [1.04, 1, 0.95], sat: 1, con: 1.12 },
};
// The Winter Basilica as it is walked in Explore: snow cloud over the peaks, a low pale sun through its rents, and ice under everything
PALETTES.frostbound = {
  ...PALETTES.regalia,
  mist: 60, billows: true,
  sky: [0x344250, 0x9fadb7, 0x5c6d7b],
  fog: 0x6b7d8c,
  sea: 0x6b7d8c,
  cloud: [0xa3b0bb, 0x687784, 0x394653],
  sun: 0xffecd0,
  hemi: [0xabc0d6, 0x6d7076],
  light: { dir: [-21, 25, 11], sun: 2.35, sky: 1.02 },
  grade: { ao: 1.25, low: [0.95, 0.99, 1.05], high: [1.03, 1, 0.97], sat: 1.02, con: 1.12 },
};
// The same country at other hours. The sun low and yellow behind the church; weather coming; the north lit green after dark; a white noon over bare ice; the inside of a glacier
const frost = (o) => ({ ...PALETTES.frostbound, ...o, light: { ...PALETTES.frostbound.light, ...o.light }, grade: { ...PALETTES.frostbound.grade, ...o.grade } });
PALETTES['frostbound-dawn'] = frost({ sky: [0x2f435c, 0xb3b0aa, 0x62717f], fog: 0x6b7b8a, sea: 0x66727f, cloud: [0xc0bdb8, 0x74808a, 0x3e4b5a], sun: 0xffdfb6, light: { sun: 2.6 }, grade: { high: [1.03, 1, 0.97] } });
PALETTES['frostbound-storm'] = frost({ sky: [0x1d2733, 0x62707d, 0x36434f], fog: 0x414f5c, sea: 0x414f5c, cloud: [0x76838f, 0x414d5a, 0x202a35], sun: 0xdfe6f0, light: { sun: 1.7, sky: 0.88 } });
PALETTES['frostbound-night'] = frost({ sky: [0x101d30, 0x3a5a6c, 0x1d3344], fog: 0x294252, sea: 0x294252, cloud: [0x587582, 0x294352, 0x12222f], sun: 0xbcd8ec, hemi: [0x86aacb, 0x4d5964], light: { sun: 1.6, sky: 0.95 }, grade: { low: [0.92, 1, 1.07] } });
PALETTES['frostbound-noon'] = frost({ sky: [0x3d5b74, 0x93b1c2, 0x5f7f92], fog: 0x58758a, sea: 0x3f5b70, cloud: [0x9fb6c4, 0x4f6c80, 0x1f3a4d], sun: 0xfff6e6, light: { sun: 2.5, sky: 1.05 } });
PALETTES['frostbound-cave'] = frost({ sky: [0x0c2431, 0x2b6070, 0x153d4b], fog: 0x1f4a5a, sea: 0x1f4a5a, cloud: [0x467a88, 0x1f4a58, 0x0d2530], sun: 0xc8e8f2, hemi: [0x86bccb, 0x4a5f66], light: { sun: 1.5, sky: 1.0 }, grade: { low: [0.9, 1.01, 1.06] } });
// The Tithe Door: deep night. The stone is nearly dark but for the moon along its edges, and a candle lights no more than what stands beside it
PALETTES.tithe = {
  ...PALETTES.hall,
  sky: [0x060b16, 0x2c3648, 0x121a28],
  fog: 0x1f2735,
  sea: 0x1d2432,
  cloud: [0x7a8594, 0x414a59, 0x192130],
  sun: 0xe6e4e2, // the moon
  hemi: [0x9298b2, 0x4d4845],
  light: { dir: [-11, 20, 19], sun: 1.35, sky: 1.05 },
  candles: [0.72, 0.5],
};
// The Vigil: no moon at all. Its candles are the light, so theirs carries further, and what they give off together fills the dark a little
PALETTES.vigil = {
  ...PALETTES.hall,
  sky: [0x03050a, 0x10141f, 0x080b12],
  fog: 0x0d1018,
  sea: 0x0b0e15,
  cloud: [0x2c323e, 0x181c26, 0x0b0e15],
  hemi: [0xb39a84, 0x8a6038],
  light: { dir: [-11, 20, 19], sun: 0, sky: 2.1 },
  candles: [1.1, 2.4],
  reach: [6, 15],
  edge: 3.2, // the hero's outline, which no moon draws here
};
// The Processional: a blue night with a low moon, and candles whose light carries to the middle of its wide floors
PALETTES.processional = {
  ...PALETTES.hall,
  sky: [0x060b18, 0x2a3850, 0x10192a],
  fog: 0x1a2233,
  sea: 0x1a2130,
  cloud: [0x71809a, 0x3a465c, 0x161e2e],
  sun: 0xc9d4ee, // the moon
  hemi: [0xb9a48e, 0x7d5c40],
  light: { dir: [-11, 20, 19], sun: 0.75, sky: 1.75 },
  candles: [0.95, 1.5],
  reach: [5, 13],
  edge: 2.4,
};
// The Unlit Nave: a violet night full of stars over a warm floor
PALETTES.nave = {
  ...PALETTES.processional,
  sky: [0x080a16, 0x3a3549, 0x191826],
  fog: 0x211f2d,
  sea: 0x25222f,
  cloud: [0x8c86a4, 0x4b4560, 0x1c1a28],
  sun: 0xd2d4f0,
};
// The Citadel: inside the tower everything is amber, and the night in its windows is a deep blue
PALETTES.citadel = {
  ...PALETTES.processional,
  sky: [0x060913, 0x2c3242, 0x14171f],
  fog: 0x22222a,
  sea: 0x1d212b,
  hemi: [0xc2a884, 0x86603c],
};
// The Shadow Play: a cold blue night outside, and lamplight on linen
PALETTES.theatre = {
  ...PALETTES.processional,
  sky: [0x050912, 0x272f3d, 0x10151e],
  sea: 0x1a1f29,
  hemi: [0xb4a894, 0x7c6248],
};
PALETTES.library = {
  ...PALETTES.processional,
  sky: [0x050a14, 0x2a3546, 0x111823],
  sea: 0x1a212c,
  hemi: [0xa4a8b0, 0x6c5c4c],
};
PALETTES.warrant = {
  ...PALETTES.processional,
  sky: [0x050a14, 0x283346, 0x111823],
  sea: 0x1a212c,
  hemi: [0xa8a8ac, 0x745c44],
};
export const ISLES = {
  a: ['Halcyon', 'Gentle', 'Blessed', 'Evermorning', 'Golden', 'Merciful', 'Shining', 'Weeping'],
  b: ['Terrace', 'Orchard', 'Cloister', 'Reach', 'Steps', 'Garden', 'Causeway', 'Rest'],
};
export const LINES = {
  dock: ['The Halcyon Steps', 'They lit these lamps to guide the lost. Nobody they guided was seen again.'],
  meadow: ['The Petting Lawn', 'Children were brought here to touch the Dawnharts. The grass grows very well.'],
  ruins: ['Hall of Thank-Yous', 'Ten thousand names carved in gratitude, all in the same hand.'],
  grove: ['The Quiet Orchard', 'The Choirlings sing here so that no one hears the rest.'],
  vault: ['A Forgotten Tithe', 'What the light takes, it keeps.'],
  sanctum: ['The Kindly Light', 'Every prayer you ever made came here. She read them all.'],
};
export const LEVEL_CAP = 40;
export const LEVEL_HORIZON = 200;
export const xpFor = (l) => Math.round(30 * Math.pow(l, 1.5));
