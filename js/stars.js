// Six arms of 52 stars around Duskborn. Each link is stored once and
// can be followed in either direction. IDs and existing links are part of
// saved builds. A keystone trades one advantage for another.
import { extendChart } from './outer_stars.js';
export { crownFor } from './outer_stars.js';
import { bowText } from './hunting_skills.js';
import { bellText } from './penitent_skills.js';
export let ARMS = { c: 'The Brute', t: 'The Storm', e: 'The Eclipse', b: 'The Butcher', w: 'The Crowd', d: 'The Road' };
export let TALENTS = {
  root: { name: 'Duskborn', x: 70, y: 70, text: 'Where every gladiator begins.', to: ['c1', 't1', 'e1', 'b1', 'w1', 'd1'] },

  c1: { name: 'Broad Back', x: 59.6, y: 76, text: '+10% damage', st: { inc: 0.1 }, to: ['c2', 'c3'] },
  c2: { name: 'Arena Scars', x: 54, y: 86.2, text: '+30 life', st: { life: 30 }, to: ['c4', 'c8'] },
  c3: {
    name: 'Heavy Hands', x: 48, y: 75.8, big: 1,
    text: 'Earthsplitter and Eclipse Leap deal 30% more damage',
    st: { s_fissure: 0.3, s_leap: 0.3 }, to: ['c5', 'c8'],
  },
  c4: { name: 'Plated', x: 46.6, y: 97.4, text: '+30 armour', st: { armour: 30 }, to: ['c6', 'c7'] },
  c5: { name: 'Long Reach', x: 34.6, y: 76.6, text: '+15% area of effect', st: { area: 0.15 }, to: ['cK', 'c6', 'c9'] },
  c6: { name: 'Old Grudges', x: 31.9, y: 92, text: '+20% damage to champions and bosses', st: { bossd: 0.2 }, to: ['c11'] },
  c7: { name: 'Thick Skull', x: 40.4, y: 106.7, text: '+8% more life', st: { lifep: 0.08 }, to: ['hK', 'c10'] },
  c8: { name: 'Weighted Edge', x: 42.3, y: 86, text: '+25% damage with fully charged third swings', st: { charged: 0.25 }, to: ['c6'] },
  c9: { name: 'Opening Gambit', x: 21.5, y: 76, text: '+30% damage to enemies at 95% life or above', st: { full: 0.3 }, to: ['cK', 'b5'] },
  c10: {
    name: 'Payback', x: 33.4, y: 116.5, big: 1,
    text: 'For 4 seconds after taking damage, Earthsplitter and Eclipse Leap deal 45% more damage',
    st: { payback: 1 }, to: ['hK', 'd10'],
  },
  c11: { name: 'Fault Line', x: 22.4, y: 97.5, text: 'Earthsplitter costs 5 less Umbra', st: { less_fissure: 5 }, to: ['cK', 'hK'] },
  cK: {
    name: 'Executioner', x: 13.4, y: 90, key: 1,
    text: 'Enemies below 40% life take 80% more damage from you. All others take 8% less',
    st: { headsman: 1 }, to: [],
  },
  hK: {
    name: 'Immovable', x: 21.3, y: 109.7, key: 1,
    text: 'You take 25% less damage from ordinary hits and ignore knockback. Dodge charges take 50% longer to return',
    st: { immovable: 1 }, to: [],
  },

  t1: { name: 'Quick Wrists', x: 80.4, y: 76, text: '+7% attack speed', st: { aspd: 0.07 }, to: ['t2', 't3'] },
  t2: { name: 'Windrunner', x: 86, y: 86.2, text: '+7% movement speed', st: { ms: 0.07 }, to: ['t4', 't8'] },
  t3: {
    name: 'Eye of the Storm', x: 92, y: 75.8, big: 1,
    text: 'Whirlwind costs 40% less, and you take 20% less damage while spinning',
    st: { stormeye: 1 }, to: ['t5', 't8'],
  },
  t4: { name: 'Keen Edge', x: 93.4, y: 97.4, text: '+7% critical chance', st: { crit: 0.07 }, to: ['t6', 't7'] },
  t5: { name: 'Hungry Blade', x: 105.4, y: 76.6, text: '+30% Umbra from attacks', st: { gain: 0.3 }, to: ['tK', 't6', 't9'] },
  t6: { name: 'Second Thoughts', x: 108.1, y: 92, text: '+10% chance for a swing to strike twice', st: { echo: 0.1 }, to: ['t11'] },
  t7: { name: 'Sure Feet', x: 99.6, y: 106.7, text: '+20% damage for 3 seconds after a dodge', st: { afterd: 0.2 }, to: ['pK', 't10'] },
  t8: { name: 'Crosswind', x: 97.7, y: 86, text: '+30% Whirlwind damage', st: { s_whirl: 0.3 }, to: ['t6'] },
  t9: { name: 'Tailwind', x: 118.5, y: 76, big: 1, text: 'Dodging restores 12 Umbra', st: { rollgain: 12 }, to: ['tK', 'w5'] },
  t10: {
    name: 'Measured Tempo', x: 106.6, y: 116.5,
    text: 'You have 0.6 seconds longer between swings to continue a combo',
    st: { combo: 0.6 }, to: ['pK', 'd11'],
  },
  t11: { name: 'Thunderhead', x: 117.6, y: 97.5, text: '+25% critical damage', st: { critd: 0.25 }, to: ['tK', 'pK'] },
  tK: {
    name: 'Perpetual Motion', x: 126.6, y: 90, key: 1,
    text: 'Dodge holds two charges. Your next sword swing within 3 seconds of a dodge always crits. You have 10% less life',
    st: { motion: 1, lifep: -0.1 }, to: [],
  },
  pK: {
    name: 'One Perfect Blow', x: 118.7, y: 109.7, key: 1,
    text: 'The third swing of every combo deals 150% more damage. Only skills can score random critical hits',
    st: { perfect: 1.5 }, to: [],
  },

  e1: { name: 'Sip of Dusk', x: 70, y: 58, text: '+3 life on hit', st: { loh: 3 }, to: ['e2', 'e3'] },
  e2: { name: 'Short Days', x: 64, y: 48, text: '10% faster cooldowns', st: { cdr: 0.1 }, to: ['e4', 'e7', 'e8'] },
  e3: {
    name: 'Fed by Shadow', x: 76, y: 48, big: 1,
    text: 'Each kill restores 3% of your life. The small ones count for a quarter',
    st: { killheal: 0.03 }, to: ['e5', 'e8', 'e9'],
  },
  e4: { name: 'Cruel Hour', x: 60, y: 27, text: '+30% critical damage', st: { critd: 0.3 }, to: ['eK', 'e6', 'e10'] },
  e5: { name: 'Starless', x: 80, y: 27, text: 'Nightfall deals 30% more damage', st: { s_night: 0.3 }, to: ['eK', 'e6', 'e11', 'eK2'] },
  e6: { name: 'Dark Adapted', x: 70, y: 27, text: '+1.5 Umbra a second', st: { umr: 1.5 }, to: [] },
  e7: { name: 'Moonstone', x: 56, y: 36, text: '+5% critical chance', st: { crit: 0.05 }, to: ['e4'] },
  e8: { name: 'Dusk Drinker', x: 70, y: 38, text: '+20% Umbra from attacks', st: { gain: 0.2 }, to: ['e6'] },
  e9: { name: 'Black Sun', x: 84, y: 36, text: 'Nightfall costs 10 less Umbra', st: { less_night: 10 }, to: ['e5'] },
  e10: { name: 'Lifeline', x: 51, y: 18, text: 'Gain 5 extra life on hit while below 60% life', st: { lifeline: 5 }, to: ['eK'] },
  e11: {
    name: 'Moonlit Steel', x: 89, y: 18, big: 1,
    text: 'Your sword swings deal 25% more damage for 5 seconds after casting Nightfall',
    st: { moonlit: 1 }, to: ['eK2'],
  },
  eK: {
    name: 'Total Eclipse', x: 58, y: 7, key: 1,
    text: 'Below 60% life you deal 40% more damage and take 20% less from ordinary hits. You lose the extra mending between fights',
    st: { eclipse: 1 }, to: [],
  },
  eK2: {
    name: 'Midnight Toll', x: 82, y: 7, key: 1,
    text: 'Nightfall hits 35% harder. Other skills deal 10% less damage and cut its cooldown by 1 second per 10 Umbra spent, even when paid in life',
    st: { toll: 1 }, to: [],
  },

  b1: { name: 'Loose Ends', x: 59.6, y: 64, text: '+10% chance to cause bleeding', st: { bleedc: 0.1 }, to: ['b2', 'b7'] },
  b2: { name: 'Salted Wounds', x: 54, y: 53.8, text: 'Bleeding hurts 40% more', st: { bleedm: 0.4 }, to: ['b3', 'b4', 'b8'] },
  b3: {
    name: 'Hook and Haul', x: 47.1, y: 41.7, big: 1,
    text: 'Black Chain deals 40% more damage and comes back 30% sooner',
    st: { s_chain: 0.4, cd_chain: 0.3 }, to: ['b6', 'b8'],
  },
  b4: { name: 'Bristling', x: 34.1, y: 64.3, text: '+60% weapon damage to nearby enemies when you are struck', st: { thorns: 0.6 }, to: ['b5'] },
  b5: { name: 'Finisher', x: 23.4, y: 62.7, text: '+15% damage to enemies below 30% life', st: { execute: 0.15 }, to: ['bK', 'b10'] },
  b6: { name: 'Know Where to Cut', x: 40.4, y: 33.3, text: '+25% critical damage', st: { critd: 0.25 }, to: ['bK', 'e4', 'b11', 'bK2'] },
  b7: { name: 'Incision', x: 48, y: 64.2, text: '+14% chance to cause bleeding', st: { bleedc: 0.14 }, to: ['b4'] },
  b8: { name: 'On the Scent', x: 41.4, y: 53.5, text: '+15% movement speed for 3 seconds after a kill', st: { rush: 0.15 }, to: ['b9', 'b4'] },
  b9: {
    name: 'Twist the Knife', x: 31.9, y: 48, big: 1,
    text: 'Your sword swings deal 15% more damage to bleeding enemies',
    st: { twist: 0.15 }, to: ['b5', 'b6'],
  },
  b10: {
    name: 'Barbed Plate', x: 12.7, y: 61.2,
    text: '+2 life on hit and +40% weapon damage to nearby enemies when struck',
    st: { loh: 2, thorns: 0.4 }, to: ['bK'],
  },
  b11: { name: 'Deep Cut', x: 33.7, y: 24.8, big: 1, text: 'The third swing of a combo always causes bleeding', st: { deepcut: 1 }, to: ['bK2'] },
  bK: {
    name: 'Blood Price', x: 9.4, y: 48.9, key: 1,
    text: 'Skills deal 40% more damage and cost life instead of Umbra. Pay 2% of your life for every 10 Umbra',
    st: { blood: 1 }, to: [],
  },
  bK2: {
    name: 'Severance', x: 21.4, y: 28.1, key: 1,
    text: 'Black Chain consumes existing bleeds to deal triple their remaining damage at once. It costs 10 more Umbra',
    st: { sever: 1 }, to: [],
  },

  w1: { name: 'Applause', x: 80.4, y: 64, text: 'Crowd’s Roar lasts 25% longer', st: { roard: 0.25 }, to: ['w2', 'w7'] },
  w2: { name: 'Good Odds', x: 86, y: 53.8, text: '+12% better loot', st: { luck: 0.12 }, to: ['w3', 'w4', 'w8'] },
  w3: { name: 'Bread and Circuses', x: 92.9, y: 41.7, big: 1, text: 'Kills refill Duskwater twice as fast', st: { sipx: 1 }, to: ['w6', 'w8'] },
  w4: { name: 'Deep Pockets', x: 105.9, y: 64.3, text: '+30% Dusk shards found', st: { shards: 0.3 }, to: ['w5'] },
  w5: {
    name: 'Showman', x: 116.6, y: 62.7,
    text: '+4% damage for each enemy within 6 metres, up to 24%',
    st: { crowd: 0.04 }, to: ['wK', 'w10'],
  },
  w6: {
    name: 'Encore, Encore', x: 99.6, y: 33.3,
    text: 'Crowd’s Roar comes back 25% sooner',
    st: { cd_roar: 0.25 }, to: ['wK', 'e5', 'w11', 'wK2'],
  },
  w7: { name: 'Private Duel', x: 92, y: 64.2, text: '+12% damage when exactly one enemy is within 6 metres', st: { duel: 0.12 }, to: ['w4'] },
  w8: { name: 'Full Lungs', x: 98.6, y: 53.5, text: 'Crowd’s Roar restores 20 more Umbra', st: { roargain: 20 }, to: ['w9', 'w4'] },
  w9: {
    name: 'Second Wind', x: 108.1, y: 48, big: 1,
    text: 'Casting Crowd’s Roar restores one dodge charge',
    st: { secondwind: 1 }, to: ['w5', 'w6'],
  },
  w10: {
    name: 'Rich Patrons', x: 127.3, y: 61.2,
    text: '+8% better loot and +15% Dusk shards found',
    st: { luck: 0.08, shards: 0.15 }, to: ['wK'],
  },
  w11: { name: 'A Toast', x: 106.3, y: 24.8, text: 'Drinking a flask restores 30 Umbra', st: { toast: 30 }, to: ['wK2'] },
  wK: {
    name: 'The Crowd’s Darling', x: 130.6, y: 48.9, key: 1,
    text: 'Deal 15% more damage during Crowd’s Roar and 10% less in silence. Kills and perfect dodges extend Roar by 1 second, up to 12 seconds remaining',
    st: { darling: 1 }, to: [],
  },
  wK2: {
    name: 'Bottled Thunder', x: 118.6, y: 28.1, key: 1,
    text: 'Drinking adds 5 seconds of Roar, up to 12 seconds. Duskwater heals 20% less, with half the healing immediate',
    st: { bottled: 1 }, to: [],
  },

  d1: { name: 'The Long Road', x: 70, y: 82, text: '+20 life and +3% movement speed', st: { life: 20, ms: 0.03 }, to: ['d2', 'd3'] },
  d2: { name: 'Light Step', x: 64, y: 92, text: 'Dodge returns 25% faster', st: { dodger: 0.25 }, to: ['d4', 'd7', 'd8'] },
  d3: { name: 'Strong Water', x: 76, y: 92, text: 'Duskwater heals 30% more', st: { flaskp: 0.3 }, to: ['d5', 'd8', 'd9'] },
  d4: { name: 'Not There', x: 60, y: 113, text: '+5% chance to shrug off a blow', st: { evade: 0.05 }, to: ['dK', 'd10', 'dK2', 'd6'] },
  d5: { name: 'Quiet Breath', x: 80, y: 113, text: 'Mend 0.5% of your life every second', st: { regenp: 0.005 }, to: ['dK', 'd11', 'd6'] },
  d6: {
    name: 'First Footfall', x: 70, y: 113, big: 1,
    text: 'Your next sword swing within 3 seconds of landing Eclipse Leap always crits',
    st: { footfall: 1 }, to: [],
  },
  d7: { name: 'Cover Ground', x: 56, y: 104, text: 'Eclipse Leap comes back 20% sooner', st: { cd_leap: 0.2 }, to: ['d4'] },
  d8: { name: 'Quickstep', x: 70, y: 102, text: '+5% movement speed and 8% faster dodge recovery', st: { ms: 0.05, dodger: 0.08 }, to: ['d6'] },
  d9: { name: 'Staying Power', x: 84, y: 104, text: '+25 life and +2 life per second', st: { life: 25, regen: 2 }, to: ['d5'] },
  d10: { name: 'On the Turn', x: 51, y: 122, text: '+15% damage for 3 seconds after a dodge', st: { afterd: 0.15 }, to: ['dK2'] },
  d11: {
    name: 'Last Drop', x: 89, y: 122,
    text: 'Your sword swings deal 15% more damage while you have no flasks left',
    st: { lastdrop: 0.15 }, to: ['dK'],
  },
  dK: {
    name: 'Naked to the Sky', x: 82, y: 133, key: 1,
    text: 'You deal 40% more damage. Your armour counts for nothing',
    st: { naked: 1 }, to: [],
  },
  dK2: {
    name: 'Thread the Needle', x: 58, y: 133, key: 1,
    text: 'A perfect dodge refunds its charge and takes 1 second off skill cooldowns. Dodge charges take 25% longer to return',
    st: { thread: 1 }, to: [],
  },
};

// The constellations keep their links, including paths saved in builds.
// Each class has its own effects at the ends of the same paths.
const arena = { arms: ARMS, stars: TALENTS };
const falconry = {
  root: { name: 'The Huntsman', text: 'Where every Huntsman begins.' },
  c3: { name: 'Straight Flight' }, c8: { name: 'Steel Nocks', text: '+25% damage on fully drawn third shots' },
  c11: { name: 'Whistle' },
  hK: { name: 'Deep Quiver', text: 'Keep five ordinary arrows for Recall instead of three. Your basic shots deal 20% less damage.', st: { quiver: 1 } },
  t3: { name: 'Under Cover', text: 'In Flight costs 40% less. Take 20% less damage while firing it.' },
  t5: { name: 'Hungry Bow' }, pK: {
    name: 'One Perfect Shot', st: { perfect: .4 },
    text: 'The third shot of every combo deals 40% more damage. Only skills can score random critical hits.',
  },
  b3: { name: 'Trapper' }, b9: { name: 'Twist the Barb' },
  w1: { name: 'Far Sight', text: 'Focus lasts 25% longer' }, w6: { name: 'Steady Hand' },
  wK: { name: 'The King’s Favourite', text: 'Deal 15% more damage during Focus and 10% less outside it. Kills and perfect dodges extend Focus by 1 second, up to 12 seconds remaining' },
  dK: { name: 'False Home', text: 'Phantom Step leaves a feather for 2 seconds. Your arrows return to the feather instead of your glove while it lasts.', st: { falseHome: 1 } },
};
const vestments = {
  root: { name: 'Bell Keeper', text: 'Every third connecting bell swing earns one ivory soul. Carry up to three souls.' },
  c3: { name: 'Consecration' }, c8: { name: 'Bronze Tongue' },
  c11: { name: 'Rest in Peace', text: 'Last Rites costs 5 less Umbra. Its second blast deals 25% more damage.', st: { less_fissure: 5, secondKnell: 1 } },
  t3: { name: 'Shoulder the Weight', text: 'Pallbearer costs 40% less Umbra. Take 20% less damage while calling the shade.' },
  pK: {
    name: 'One Perfect Toll', st: { perfect: .9 },
    text: 'The third swing of every combo deals 90% more damage. Only skills can score random critical hits.',
  },
  t5: { name: 'Swinging Chain' }, t8: { name: 'Bearer’s Burden' },
  e11: { name: 'After the Service' },
  b3: { name: 'Oathbreaker' }, b9: { name: 'Twist the Chain' },
  w1: { name: 'Long Prayer', text: 'Fervour lasts 25% longer' }, w6: { name: 'Call to Prayer' },
  w11: { name: 'Libation', text: 'Drinking Duskwater earns one ivory soul if a mask is empty', st: { libation: 1 } },
  wK: { name: 'The Unshriven', text: 'Deal 15% more damage during Fervour and 10% less outside it. Kills and perfect dodges extend Fervour by 1 second, up to 12 seconds remaining' },
  d6: { name: 'Clean Hands', text: 'Your next bell swing within 3 seconds of Absolution always crits' },
  d7: { name: 'Light Penance' },
  dK: { name: 'The Fourth Voice', text: 'Reserve 25% of maximum life for a fourth mask on the bell. Each soul spent echoes your last bell strike once. Echoes cannot earn souls', st: { fourth: 1 } },
};
const chart = (text, changes) => Object.fromEntries(Object.entries(TALENTS).map(([id, node]) =>
  [id, { ...node, text: text(node.text), ...changes[id] }]));
const bowStars = chart(bowText, falconry), bellStars = chart(bellText, vestments);
extendChart(arena.stars, 'gladiator');
extendChart(bowStars, 'huntsman');
extendChart(bellStars, 'penitent');
const bowArms = { ...ARMS, c: 'The Quiver', t: 'The Flight', b: 'The Trapper', w: 'The Court' };
const bellArms = { ...ARMS, c: 'The Bell', t: 'The Bearers', b: 'The Witness', w: 'The Tithe', d: 'The Procession' };
export function dressStars(job) {
  TALENTS = job === 'penitent' ? bellStars : job === 'huntsman' ? bowStars : arena.stars;
  ARMS = job === 'penitent' ? bellArms : job === 'huntsman' ? bowArms : arena.arms;
}

// each pair of joined stars once, for drawing; walking the chart works both ways
export const STAR_LINKS = Object.entries(TALENTS).flatMap(([a, n]) => n.to.map((b) => [a, b]));
const neighbours = new Map(Object.keys(TALENTS).map(k => [k, []]));
for (const [a, b] of STAR_LINKS) {
  neighbours.get(a).push(b);
  neighbours.get(b).push(a);
}
for (const list of neighbours.values()) Object.freeze(list);
export const starNear = k => neighbours.get(k) || [];

export const canChartStar = (hero, key) =>
  !hero.talents[key] && hero.pts > 0 && starNear(key).some(k => hero.talents[k]);

export function starArm(k) {
  return k === 'root' ? k : k === 'hK' ? 'c' : k === 'pK' ? 't' : k[0];
}

// Follow links in both directions. Starting at the destination makes ties
// depend on the map itself, never the order stars were bought or loaded.
// A route contains only stars still to buy, in purchase order.
export function starPath(talents, target, skipKeys = false) {
  if (!Object.hasOwn(TALENTS, target) || talents[target]) return [];
  const queue = [target], toward = new Map([[target, null]]);
  for (const k of queue) {
    for (const next of starNear(k)) {
      if (talents[next]) {
        const path = [];
        for (let step = k; step; step = toward.get(step)) path.push(step);
        return path;
      }
      if (toward.has(next) || TALENTS[next].crown || (skipKeys && TALENTS[next].key)) continue;
      toward.set(next, k);
      queue.push(next);
    }
  }
  return [];
}

// Walk from Duskborn without the chosen star. Loops and paths reaching
// across to another constellation keep all the stars they can still reach.
export function starRefund(talents, target) {
  if (target === 'root' || !Object.hasOwn(TALENTS, target) || !talents[target]) return [];
  const connected = new Set(['root']);
  for (const k of connected) {
    for (const next of starNear(k)) if (next !== target && talents[next]) connected.add(next);
  }
  return [target, ...Object.keys(talents).filter(k => k !== target && talents[k] && !connected.has(k))];
}

// While trading, an existing star can be reconnected from the opposite
// side of a loop. Count only new purchases, then favour the shorter route.
// Do not introduce a second keystone to reach the one the player chose.
function tradeRoute(before, target, cuts, maxPoints) {
  const pending = [{ k: target, path: [target], added: 1 }];
  const seen = new Map();
  while (pending.length) {
    pending.sort((a, b) => a.added - b.added || a.path.length - b.path.length);
    const { k, path, added } = pending.shift();
    if (seen.get(k) <= path.length) continue;
    seen.set(k, path.length);
    for (const next of starNear(k)) {
      if (next === 'root') return path;
      if (path.length >= maxPoints || cuts.has(next) || ((TALENTS[next].key || TALENTS[next].crown) && !before[next])) continue;
      if (seen.get(next) <= path.length + 1) continue;
      pending.push({ k: next, path: [next, ...path], added: added + (before[next] ? 0 : 1) });
    }
  }
  return null;
}

export function tradeStars(hero, target, release = []) {
  const before = hero.talents;
  if (!before.root || typeof target !== 'string' || !Object.hasOwn(TALENTS, target) ||
      before[target] || !Array.isArray(release)) return null;
  const cuts = new Set(release);
  if (cuts.size !== release.length || release.some(k =>
    typeof k !== 'string' || k === 'root' || !Object.hasOwn(TALENTS, k) || !before[k])) return null;
  const owned = Object.keys(before).filter(k => before[k] && k !== 'root');
  const total = hero.pts + owned.length;
  if (!total) return null;
  const path = tradeRoute(before, target, cuts, total);
  if (!path) return null;
  const keep = new Set([...path, ...owned.filter(k => !cuts.has(k))]);
  const reached = new Set(['root']);
  for (const k of reached) for (const next of starNear(k)) if (keep.has(next)) reached.add(next);
  const removed = owned.filter(k => !reached.has(k));
  const gained = path.filter(k => !before[k]);
  const after = { ...before };
  for (const k of removed) delete after[k];
  for (const k of gained) after[k] = 1;
  return changeStars(hero, 'trade', target, gained, removed, after);
}

// Preview the entire change, even if the player has too few points.
// The confirmation and one-shot undo both require the original hero and
// expected allocation. A save, build swap or level up cannot mint points.
export function starPlan(hero, kind, target, skipKeys = false) {
  const before = hero.talents;
  const keys = kind === 'route' ? starPath(before, target, skipKeys) :
    kind === 'refund' ? starRefund(before, target) :
    kind === 'reset' ? Object.keys(before).filter(k => k !== 'root' && before[k]) : [];
  if (!keys.length) return null;
  const after = { ...before };
  for (const k of keys) {
    if (kind === 'route') after[k] = 1;
    else delete after[k];
  }
  return changeStars(hero, kind, target, kind === 'route' ? keys : [], kind === 'route' ? [] : keys, after);
}

// Guides spend only unallocated points, never refund, and use the same
// stale-plan and undo checks as a manually chosen route.
export function guidePlan(hero, list) {
  const after = { ...hero.talents }, gained = [];
  for (const k of list) {
    if (gained.length >= hero.pts) break;
    if (after[k]) continue;
    if (!starNear(k).some(n => after[n])) return null;
    after[k] = 1;
    gained.push(k);
  }
  if (!gained.length) return null;
  return changeStars(hero, 'guide', gained.at(-1), gained, [], after);
}

function changeStars(hero, kind, target, gained, removed, after) {
  const before = { ...hero.talents }, pts = hero.pts;
  const cost = gained.length - removed.length;
  const keys = gained.length ? gained : removed;
  const matches = (s, talents, points) => s === hero && s.pts === points &&
    Object.keys(s.talents).length === Object.keys(talents).length &&
    Object.keys(talents).every(k => s.talents[k] === talents[k]);
  let pending = true, active = false;
  return {
    kind, target, keys, cost, gained: Object.freeze(gained), removed: Object.freeze(removed),
    after: Object.freeze(after), affordable: pts >= cost,
    current: s => pending && matches(s, before, pts),
    apply(s) {
      if (!pending || pts < cost || !matches(s, before, pts)) return false;
      s.talents = { ...after };
      s.pts = pts - cost;
      pending = false;
      active = true;
      return true;
    },
    undo(s) {
      if (!active || !matches(s, after, pts - cost)) return false;
      s.talents = before;
      s.pts = pts;
      active = false;
      return true;
    },
  };
}

// Taking off a star or switching builds never grants a fresh roll. Keep
// progress on an empty pool and discard only charge capacity that was lost.
export function syncStarEffects(p, stats, powers) {
  if (!p) return;
  if (!stats.motion && p.dodges >= 1) {
    p.dodges = 1;
    p.dodgeT = 0;
  }
  if (p.sureFrom && !stats[p.sureFrom]) {
    p.sure = false;
    p.sureT = 0;
    p.sureFrom = '';
  }
  if (!powers) return;
  if (!stats.payback) powers.payback = 0;
  if (!stats.moonlit) powers.moonlit = 0;
}

// Arrow keys move across the drawing. Prefer a nearby star in the requested
// direction to a distant one that happens to be exactly in line.
export function starStep(from, dx, dy) {
  const here = TALENTS[from];
  let pick = from, best = Infinity;
  for (const [k, n] of Object.entries(TALENTS)) {
    const x = n.x - here.x, y = n.y - here.y;
    const ahead = dx * x + dy * y, across = Math.abs(dx * y - dy * x);
    if (ahead <= 0 || across > ahead * 1.5) continue;
    const weight = ahead + 1.65 * across;
    if (weight < best) {
      best = weight;
      pick = k;
    }
  }
  return pick;
}
