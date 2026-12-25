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
export const LINES = {
  dock: ['The Halcyon Steps', 'They lit these lamps to guide the lost. Nobody they guided was seen again.'],
  meadow: ['The Petting Lawn', 'Children were brought here to touch the Dawnharts. The grass grows very well.'],
  ruins: ['Hall of Thank-Yous', 'Ten thousand names carved in gratitude, all in the same hand.'],
  grove: ['The Quiet Orchard', 'The Choirlings sing here so that no one hears the rest.'],
  vault: ['A Forgotten Tithe', 'What the light takes, it keeps.'],
  sanctum: ['The Kindly Light', 'Every prayer you ever made came here. She read them all.'],
};
export const xpFor = (l) => Math.round(30 * Math.pow(l, 1.5));
