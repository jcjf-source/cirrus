// Everything a designer would tune: skills, modifiers, enemies, islands. Items, stars and realms have files of their own.
export * from './items.js';
export * from './stars.js';
export * from './realms.js';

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
      { id: 'stones', name: 'Standing Stones', text: 'The stones stay up for 3 seconds and grind whatever is among them for 90% damage a second.' },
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
      { id: 'grind', name: 'Grindstone', text: 'Deals more damage the longer you spin, up to 75% more after 3 seconds.' },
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
      { id: 'hunt', name: 'Red Landing', text: 'If the landing kills anything, you can leap again at once.' },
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
      {
        id: 'leash',
        name: 'Shared Suffering',
        text: 'What you catch is bound together for 5 seconds. 40% of any harm to one is felt by all the others.',
      },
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
      { id: 'encore', name: 'Encore', text: 'Earthsplitter, Eclipse Leap and Black Chain are ready again at once.' },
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
      {
        id: 'stand',
        name: 'The Sword Remains',
        text: 'The sword stands for 6 seconds and strikes everything around it for 120% damage every second.',
      },
    ],
  },
};
export const ORDER = ['fissure', 'whirl', 'leap', 'chain', 'roar', 'night'];

export const FOES = {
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
// style: which builder raises the islands (none is the old silk-and-lacquer one). away: how much sun is left on what faces away from it.
export const PALETTES = {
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
export const xpFor = (l) => Math.round(30 * Math.pow(l, 1.5));
