// The eleven painted stages of the Thousand Lamps (concept-art/realms/03_thousand_lamps/stages): which chart site each one is, and the plan
// of its floor. js/lamp_halls.js builds them. They open from the map in Explore, or with ?explore=lamps&stage=waxworks.
// Every floor is made of straight sided rooms. North (-z) is up the screen; the paintings all look that way.
import { NODES, voyage } from './atlas.js';
import { footprint, lip } from './footprint.js';

const { PI, SQRT2, tan, min } = Math;
export const STAGES = [
  ['arrival', 'tithe-door', 'The Tithe Door'], ['west', 'waxworks', 'The Waxworks'], ['watch', 'last-taper', 'The Last Taper'],
  ['a', 'sister-wick', 'Sister Wick’s Court'], ['east', 'vigil', 'The Vigil'], ['tide', 'spindle', 'The Spindle'],
  ['b', 'wax-bailiff', 'Wax-Bailiff’s Court'], ['gate', 'unlit-nave', 'The Unlit Nave'], ['hunt', 'snuffer', 'The Snuffer’s Court'],
  ['clue', 'shadow-play', 'The Shadow Play'], ['secret', 'uncounted-soul', 'The Uncounted Soul’s Court'],
].map(([key, slug, title], i) => ({ key, slug, title, node: 'lamps.' + key, seed: 301 + i }));
export const stageOf = (slug) => STAGES.find((s) => s.slug === slug);

// What a hero takes along on a visit. Null when there is no such stage.
export function hallVoyage(account, slug) {
  const s = stageOf(slug);
  const v = s && voyage(account.chart, account.heroes[account.active], NODES[s.node], 0, false, s.seed);
  return v ? { ...v, hall: s.slug, pal: 'hall', walk: true, first: false, omens: [] } : null;
}

// One bay of wall takes 6.7 metres. A round room has as many sides as it has bays.
export const BAY = 6.7;
const span = (n, side = BAY) => side / 2 / tan(PI / n);
export const ROUND = span(16);
export const STACK = 5, ROTUNDA = span(22, STACK);

const PLANS = {
  'tithe-door'(o) {
    o.rect('The landing', 0, 0, 11, 9, 1.5);
    o.rect('The offering floor', 0, -22, 34, 27, 6, { boss: true, enter: [0, 9] });
    o.path(0, 1, 2.9);
    o.view = { pitch: 0.3, radius: 25 };
  },
  waxworks(o) {
    o.rect('The tallow door', 0, 0, 12, 9, 1.5);
    o.rect('The waxworks', 0, -30, 33.5, 46.9, 0, { boss: true, enter: [1.2, 5] });
    o.path(0, 1, 2.9);
    o.view = { pitch: 0.36, radius: 20 };
  },
  'last-taper'(o) {
    o.rect('The porch', 0, 0, 11, 9, 1.5);
    o.round('The Last Taper', 0, -(6.5 + ROUND), 16, ROUND, { boss: true, enter: [0, 7.4] });
    o.path(0, 1, 2.9);
    o.view = { pitch: 0.34, radius: 19 };
  },
  'sister-wick'(o) {
    o.rect('The stair foot', 0, 0, 11, 9, 1.5);
    o.round('Sister Wick', 0, -(6.5 + ROUND), 16, ROUND, { boss: true, enter: [0, 7] });
    o.path(0, 1, 2.9);
    o.view = { pitch: 0.32, radius: 21 };
  },
  vigil(o) {
    o.rect('The round of names', 0, 0, 24, 21, 5, { enter: [0, 6] });
    o.rect('The lantern walk', 0, -37, 13.4, 46.9, 0);
    o.rect('The far watch', 0, -73, 20, 18, 4, { boss: true });
    o.path(0, 1, 5.4);
    o.path(1, 2, 5.4);
    o.start = 0;
    o.view = { pitch: 0.27, radius: 20 };
  },
  spindle(o) {
    o.rect('The shuttle walk', 0, 0, 13.4, 13.4, 1.5);
    o.rect('The crossing', 0, -25, 24, 24, 5.5, { boss: true, enter: [0, 8] });
    o.rect('The great arch', -28, -25, 13.4, 16, 2);
    o.rect('The shrine of the thread', 0, -52, 16, 13.4, 2);
    o.rect('The spool walk', 28, -25, 13.4, 16, 2);
    for (const i of [0, 2, 3, 4]) o.path(1, i, 4.2);
    o.view = { pitch: 0.44, radius: 22 };
  },
  'wax-bailiff'(o) {
    o.rect('The weighing step', 0, 0, 11, 9, 1.5);
    o.round('The Wax-Bailiff', 0, -(6.5 + ROUND), 16, ROUND, { boss: true, enter: [0, 4] });
    o.path(0, 1, 2.9);
    o.view = { pitch: 0.36, radius: 19 };
  },
  'unlit-nave'(o) {
    o.rect('The dark porch', 0, 0, 13.4, 9, 1.5);
    o.rect('The unlit nave', 0, -36, 33.5, 60.3, 0, { boss: true, enter: [0, 11] });
    o.path(0, 1, 2.9);
    o.view = { pitch: 0.25, radius: 18, yaw: 0.42 }; // turned to the screen, as it is painted
  },
  snuffer(o) {
    o.rect('The silent step', 0, 0, 11, 9, 1.5);
    o.round('The Snuffer', 0, -(6.5 + ROUND), 16, ROUND, { boss: true, enter: [0, 5] });
    o.path(0, 1, 2.9);
    o.view = { pitch: 0.34, radius: 20 };
  },
  'shadow-play'(o) {
    o.rect('The side stair', 0, 0, 11, 9, 1.5);
    o.rect('The Shadow Play', 0, -18, 31, 22, 5, { boss: true, enter: [0.4, 1.6] });
    o.path(0, 1, 2.9);
    o.view = { pitch: 0.3, radius: 18 };
  },
  'uncounted-soul'(o) {
    o.rect('Behind the shelves', 0, 0, 10, 9, 1.5);
    o.round('The Uncounted Soul', 0, -(6.5 + ROTUNDA), 22, ROTUNDA, { boss: true, enter: [0, 7.6] });
    o.path(0, 1, 2.1);
    o.view = { pitch: 0.27, radius: 19 };
  },
};

export function hallLayout(v) {
  const s = stageOf(v.hall), P = [], B = [];
  const room = (stop, x, z, r, walls, more) => {
    const p = { stop, x, z, axis: 0, a: 0, r, kind: !P.length ? 'dock' : more?.boss ? 'sanctum' : 'ruins', paved: true, ...more };
    footprint(p, walls, []);
    P.push(p);
  };
  const o = {
    P, B,
    rect(stop, x, z, w, d, cut = 0, more) {
      const walls = [d, w, d, w].map((n, j) => ({ a: (j * PI) / 2, distance: n / 2 }));
      if (cut) for (let j = 0; j < 4; j++) walls.push({ a: PI / 4 + (j * PI) / 2, distance: ((w + d) / 2 - cut) / SQRT2 });
      room(stop, x, z, min(w, d) / 2 - (more?.boss ? 1.9 : lip), walls, more);
    },
    round(stop, x, z, n, d, more) {
      room(stop, x, z, d - (more?.boss ? 1.9 : lip), Array.from({ length: n }, (_, j) => ({ a: (j * 2 * PI) / n, distance: d })), more);
    },
    path(a, b, w) { B.push({ a, b, w, flat: true }); },
  };
  PLANS[s.slug](o);
  return { P, B, view: o.view, start: o.start, seed: s.seed, realm: 'lamps', venue: v.boss || 'lamps', court: v.boss, name: s.title, walking: true, hall: s.slug };
}
