// The star chart. x, y sit on a 100 x 100 sky, st = stats granted, key = a keystone that gives something and takes something.
// Six arms leave the middle: the Brute (c), the Storm (t), the Eclipse (e), the Butcher (b), the Crowd (w) and the Road (d).
export const ARMS = { c: 'The Brute', t: 'The Storm', e: 'The Eclipse', b: 'The Butcher', w: 'The Crowd', d: 'The Road' };
export const TALENTS = {
  root: { name: 'Duskborn', x: 50, y: 52, text: 'Where every gladiator begins.', to: ['c1', 't1', 'e1', 'b1', 'w1', 'd1'] },

  c1: { name: 'Broad Back', x: 38, y: 58, text: '+10% damage', st: { inc: 0.1 }, to: ['c2', 'c3'] },
  c2: { name: 'Arena Scars', x: 33, y: 68, text: '+30 life', st: { life: 30 }, to: ['c4'] },
  c3: {
    name: 'Heavy Hands',
    x: 26,
    y: 57,
    big: 1,
    text: 'Earthsplitter and Eclipse Leap deal 30% more damage',
    st: { s_fissure: 0.3, s_leap: 0.3 },
    to: ['c5'],
  },
  c4: { name: 'Plated', x: 23, y: 74, text: '+30 armour', st: { armour: 30 }, to: ['c6', 'c7'] },
  c5: { name: 'Long Reach', x: 15, y: 59, text: '+15% area of effect', st: { area: 0.15 }, to: ['cK', 'c6'] },
  c6: { name: 'Old Grudges', x: 11, y: 69, text: '+20% damage to champions and bosses', st: { bossd: 0.2 }, to: [] },
  c7: { name: 'Thick Skull', x: 16, y: 81, text: '+8% more life', st: { lifep: 0.08 }, to: ['hK'] },
  cK: {
    name: 'Executioner',
    x: 7,
    y: 46,
    key: 1,
    text: 'Enemies below 30% life take 60% more damage from you. All others take 10% less',
    st: { execute: 0.6, headsman: 1 },
    to: [],
  },
  hK: {
    name: 'Immovable',
    x: 8,
    y: 85,
    key: 1,
    text: 'You take 25% less damage and nothing pushes you. Your dodge takes twice as long to return',
    st: { immovable: 1 },
    to: [],
  },

  t1: { name: 'Quick Wrists', x: 62, y: 58, text: '+7% attack speed', st: { aspd: 0.07 }, to: ['t2', 't3'] },
  t2: { name: 'Windrunner', x: 67, y: 68, text: '+7% movement speed', st: { ms: 0.07 }, to: ['t4'] },
  t3: {
    name: 'Eye of the Storm',
    x: 74,
    y: 56,
    big: 1,
    text: 'Whirlwind costs 40% less, and you take 20% less damage while spinning',
    st: { stormeye: 1 },
    to: ['t5'],
  },
  t4: { name: 'Keen Edge', x: 77, y: 74, text: '+7% critical chance', st: { crit: 0.07 }, to: ['t6', 't7'] },
  t5: { name: 'Hungry Blade', x: 85, y: 58, text: '+30% Umbra from attacks', st: { gain: 0.3 }, to: ['tK', 't6'] },
  t6: { name: 'Second Thoughts', x: 89, y: 69, text: '+10% chance for a swing to strike twice', st: { echo: 0.1 }, to: [] },
  t7: { name: 'Sure Feet', x: 84, y: 81, text: '+20% damage for 3 seconds after a dodge', st: { afterd: 0.2 }, to: ['pK'] },
  tK: {
    name: 'Perpetual Motion',
    x: 93,
    y: 45,
    key: 1,
    text: 'Dodge holds two charges. Your next sword swing within 3 seconds of a dodge always crits. You have 10% less life',
    st: { motion: 1, lifep: -0.1 },
    to: [],
  },
  pK: {
    name: 'One Perfect Blow',
    x: 92,
    y: 85,
    key: 1,
    text: 'The third blow of every combo deals 150% more damage. You lose all random critical chance',
    st: { perfect: 1 },
    to: [],
  },

  e1: { name: 'Sip of Dusk', x: 50, y: 41, text: '+3 life on hit', st: { loh: 3 }, to: ['e2', 'e3'] },
  e2: { name: 'Short Days', x: 42, y: 32, text: '10% faster cooldowns', st: { cdr: 0.1 }, to: ['e4'] },
  e3: {
    name: 'Fed by Shadow',
    x: 58,
    y: 31,
    big: 1,
    text: 'Each kill restores 3% of your life. The small ones count for a quarter',
    st: { killheal: 0.03 },
    to: ['e5'],
  },
  e4: { name: 'Cruel Hour', x: 40, y: 20, text: '+30% critical damage', st: { critd: 0.3 }, to: ['eK', 'e6'] },
  e5: { name: 'Starless', x: 60, y: 20, text: 'Nightfall deals 30% more damage', st: { s_night: 0.3 }, to: ['eK', 'e6'] },
  e6: { name: 'Dark Adapted', x: 50, y: 23, text: '+1.5 Umbra a second', st: { umr: 1.5 }, to: [] },
  eK: {
    name: 'Total Eclipse',
    x: 50,
    y: 8,
    key: 1,
    text: 'Below half life you deal 35% more damage and take 20% less. You no longer mend between fights',
    st: { eclipse: 1 },
    to: [],
  },

  b1: { name: 'Loose Ends', x: 38, y: 45, text: '+10% chance to cause bleeding', st: { bleedc: 0.1 }, to: ['b2'] },
  b2: { name: 'Salted Wounds', x: 28, y: 41, text: 'Bleeding hurts 40% more', st: { bleedm: 0.4 }, to: ['b3', 'b4'] },
  b3: {
    name: 'Hook and Haul',
    x: 25,
    y: 28,
    big: 1,
    text: 'Black Chain deals 40% more damage and comes back 30% sooner',
    st: { s_chain: 0.4, cd_chain: 0.3 },
    to: ['b6'],
  },
  b4: { name: 'Bristling', x: 16, y: 38, text: '+60% weapon damage to nearby enemies when you are struck', st: { thorns: 0.6 }, to: ['b5'] },
  b5: { name: 'Finisher', x: 11, y: 28, text: '+15% damage to enemies below 30% life', st: { execute: 0.15 }, to: ['bK'] },
  b6: { name: 'Know Where to Cut', x: 27, y: 17, text: '+25% critical damage', st: { critd: 0.25 }, to: ['bK', 'e4'] },
  bK: {
    name: 'Blood Price',
    x: 16,
    y: 11,
    key: 1,
    text: 'Skills cost life instead of Umbra: 3% of your life for every 10. Skills deal 40% more damage',
    st: { blood: 1 },
    to: [],
  },

  w1: { name: 'Applause', x: 62, y: 45, text: 'Crowd’s Roar lasts 25% longer', st: { roard: 0.25 }, to: ['w2'] },
  w2: { name: 'Good Odds', x: 72, y: 41, text: '+12% better loot', st: { luck: 0.12 }, to: ['w3', 'w4'] },
  w3: { name: 'Bread and Circuses', x: 75, y: 27, big: 1, text: 'Kills refill Duskwater twice as fast', st: { sipx: 1 }, to: ['w6'] },
  w4: { name: 'Deep Pockets', x: 84, y: 38, text: '+30% Dusk shards found', st: { shards: 0.3 }, to: ['w5'] },
  w5: {
    name: 'Showman',
    x: 89,
    y: 28,
    text: '+4% damage for each enemy within 6 metres, up to 24%',
    st: { crowd: 0.04 },
    to: ['wK'],
  },
  w6: { name: 'Encore, Encore', x: 73, y: 17, text: 'Crowd’s Roar comes back 25% sooner', st: { cd_roar: 0.25 }, to: ['wK', 'e5'] },
  wK: {
    name: 'The Crowd’s Darling',
    x: 82,
    y: 11,
    key: 1,
    text: 'Kills extend Crowd’s Roar by 1 second, up to 12 seconds remaining. While it is silent you deal 15% less damage',
    st: { darling: 1 },
    to: [],
  },

  d1: { name: 'The Long Road', x: 50, y: 63, text: '+20 life and +3% movement speed', st: { life: 20, ms: 0.03 }, to: ['d2', 'd3'] },
  d2: { name: 'Light Step', x: 43, y: 70, text: 'Dodge returns 25% faster', st: { dodger: 0.25 }, to: ['d4'] },
  d3: { name: 'Strong Water', x: 57, y: 70, text: 'Duskwater heals 30% more', st: { flaskp: 0.3 }, to: ['d5'] },
  d4: { name: 'Not There', x: 41, y: 79, text: '+5% chance to shrug off a blow', st: { evade: 0.05 }, to: ['dK'] },
  d5: { name: 'Quiet Breath', x: 59, y: 79, text: 'Mend 0.5% of your life every second', st: { regenp: 0.005 }, to: ['dK'] },
  dK: {
    name: 'Naked to the Sky',
    x: 50,
    y: 85,
    key: 1,
    text: 'You deal 40% more damage. Your armour counts for nothing',
    st: { naked: 1 },
    to: [],
  },
};

// each pair of joined stars once, for drawing; walking the chart works both ways
export const STAR_LINKS = Object.entries(TALENTS).flatMap(([a, n]) => n.to.map((b) => [a, b]));
export const starNear = (k) => STAR_LINKS.filter((l) => l.includes(k)).map(([a, b]) => (a === k ? b : a));

export function starArm(k) {
  return k === 'root' ? k : k === 'hK' ? 'c' : k === 'pK' ? 't' : k[0];
}

// Follow links in both directions. Starting at the destination makes ties
// depend on the map itself, never the order stars were bought or loaded.
// A route contains only stars still to buy, in purchase order.
export function starPath(talents, target) {
  if (!Object.hasOwn(TALENTS, target) || talents[target]) return [];
  const queue = [target], toward = new Map([[target, null]]);
  for (const k of queue) {
    for (const next of starNear(k)) {
      if (talents[next]) {
        const path = [];
        for (let step = k; step; step = toward.get(step)) path.push(step);
        return path;
      }
      if (toward.has(next)) continue;
      toward.set(next, k);
      queue.push(next);
    }
  }
  return [];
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
