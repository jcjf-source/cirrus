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
// style: which builder raises the islands (none is the old silk-and-lacquer one). ramp: its own light-to-shade steps.
export const PALETTES = {
  halcyon: {
    style: 'halcyon',
    turn: -0.7,
    view: { pitch: 0.76, dist: 22, fov: 40 },
    sky: [0x1c252e, 0xd8bd84, 0x55606b],
    fog: 0x7f8080,
    sea: 0x36424d,
    cloud: [0xc9b78e, 0x5a656f, 0x1c262f],
    grass: [0x46572c, 0x8b9850],
    path: 0xcdb890,
    leaf: [0xd9648c, 0xffc9d8],
    rock: [0x3f2f25, 0x927a60],
    crystal: 0xe0b050,
    sun: 0xfff0dc,
    hemi: [0xb6c2d2, 0x7d766c],
    light: { dir: [-21, 25, 5], sun: 1.95, sky: 0.8 },
    orb: { dir: [0.36, 0.2, -0.91], size: 0.05 },
    grade: { low: [0.13, 0.14, 0.17], high: [1.02, 0.995, 0.955], vig: [0.42, 0.42, 0.46], sat: 1.0, ao: 1 },
    ramp: [
      [0, 0.26, 0.28, 0.33],
      [0.38, 0.3, 0.32, 0.37],
      [0.48, 0.5, 0.48, 0.48],
      [0.62, 0.7, 0.67, 0.63],
      [0.76, 0.88, 0.86, 0.82],
      [0.9, 1, 0.99, 0.97],
      [1.01, 1, 1, 1],
    ],
    shade: [0.07, 0.05, 0.05],
  },
  dawn: {
    sky: [0x2f78dc, 0xffcfc6, 0x8fb4f4],
    fog: 0xe0d2f4,
    sea: 0x8fc3f2,
    cloud: [0xfff2e8, 0xb9a6e6, 0x3f8fe4],
    grass: [0x2f9c86, 0x8edb94],
    path: 0xd9c4c4,
    leaf: [0xf07fae, 0xffc6dc],
    rock: [0x6f64ae, 0xdcc0cf],
    crystal: 0xff9ad0,
    sun: 0xffe9c4,
    hemi: [0xb9d2ff, 0xc08fd8],
    light: { dir: [-19, 30, 10], sun: 2.75, sky: 1.2 },
    orb: { dir: [0.3, 0.14, -0.94], size: 0.045 },
    grade: { low: [0.32, 0.16, 0.62], high: [1.03, 1.0, 0.965] },
  },
  noon: {
    sky: [0x1668d2, 0xc4f3ff, 0x5fb8f4],
    fog: 0xc6ebfb,
    sea: 0x59b7ee,
    cloud: [0xffffff, 0x9cc3ee, 0x2f8ede],
    grass: [0x149284, 0x84e07e],
    path: 0xd6d3cc,
    leaf: [0x3fb0e6, 0xd2f6ff],
    rock: [0x4f74b4, 0xd2dde8],
    crystal: 0x6ff2ff,
    sun: 0xfffbea,
    hemi: [0xaad8ff, 0x7fb0dc],
    light: { dir: [-14, 34, 9], sun: 2.95, sky: 1.2 },
    orb: { dir: [0.36, 0.3, -0.88], size: 0.04 },
    grade: { low: [0.05, 0.22, 0.6], high: [1.01, 1.01, 0.985] },
  },
  amber: {
    sky: [0x8a5cb4, 0xffd08a, 0xf2907c],
    fog: 0xffcfa8,
    sea: 0xf0a08c,
    cloud: [0xffe0a8, 0xc47a9a, 0x8a58a4],
    grass: [0x8a9048, 0xf4dc78],
    path: 0xd8c4b8,
    leaf: [0xe0503c, 0xffb450],
    rock: [0x7c4a7c, 0xe8b496],
    crystal: 0xffb03c,
    sun: 0xffdca0,
    hemi: [0xc8b8f4, 0xc07a86],
    light: { dir: [-25, 24, 10], sun: 3.0, sky: 1.15 },
    orb: { dir: [0.3, 0.09, -0.95], size: 0.075 },
    grade: { low: [0.42, 0.1, 0.42], high: [1.04, 1.0, 0.94] },
  },
  lilac: {
    sky: [0x6a6ad6, 0xffe2f2, 0xc4a4f0],
    fog: 0xe2d2f6,
    sea: 0xb4a4ee,
    cloud: [0xfff4fb, 0xb8a0e6, 0x8878d8],
    grass: [0x3c9488, 0xc4ec9c],
    path: 0xd8cae0,
    leaf: [0xa679ea, 0xe6c8ff],
    rock: [0x5f56a4, 0xcdb8e2],
    crystal: 0xc79aff,
    sun: 0xffeef6,
    hemi: [0xdcccff, 0xa088e6],
    light: { dir: [-15, 32, 12], sun: 2.45, sky: 1.4 },
    orb: { dir: [0.32, 0.22, -0.92], size: 0.05 },
    grade: { low: [0.36, 0.2, 0.68], high: [1.02, 0.99, 1.01] },
  },
  dusk: {
    sky: [0x231a66, 0xf09ac8, 0x7a4cc0],
    fog: 0x9a78cc,
    sea: 0x6a54b8,
    cloud: [0xe6ccff, 0x7a5cc0, 0x33287e],
    grass: [0x32649a, 0x70c4bc],
    path: 0xa89cc8,
    leaf: [0x7c6cf0, 0xf0b4ff],
    rock: [0x3f3482, 0x9c86c8],
    crystal: 0x7ce8ff,
    sun: 0xd4d0ff,
    hemi: [0x9a94f4, 0xb060b8],
    light: { dir: [-18, 28, 6], sun: 2.6, sky: 1.35 },
    orb: { dir: [0.4, 0.125, -0.9], size: 0.145, moon: true },
    grade: { low: [0.2, 0.12, 0.62], high: [1.0, 0.985, 1.04] },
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
