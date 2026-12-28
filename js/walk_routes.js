// These long exhibition routes are independent of campaign length and
// clear state. Each stop supplies its name, centre and distance to a door.
// The last two stops are always the circular court and a side chamber.
import { lip, rim } from './footprint.js';
import { promenade } from './promenade.js';

export const routes = {
  ivory: {
    seed: 726,
    stops: [
      ['The petition', 0, 0, 8.85],
      ['The kneeling guard', 0, -22.85, 14],
      ['The vacant throne', 0, -50.85, 14],
      ['Hall of scales', 37, -50.85, 15.5],
      ['The verdict board', 37, -84.35, 15],
      ['The arena', 37, -127.35],
      ['The armoury', -32, -50.85, 9],
    ],
    paths: [[0, 1, 7.1], [1, 2, 9], [2, 3, 6.6], [3, 4, 9.7], [4, 5, 7.2], [2, 6, 3.4]],
  },
  foundry: {
    seed: 806,
    stops: [
      ['The receiving yard', 0, 0, 8.85],
      ['The first pour', 0, -30, 13],
      ['The rivet line', -32, -50, 12],
      ['The quench', 32, -50, 12],
      ['Casting floor', 0, -69, 12.3],
      ['Ash kilns', -32, -87, 13],
      ['The wing moulds', 32, -87, 13],
      ['Launch rails', 0, -108, 13],
      ['The arena', 0, -151],
      ['The scrap heap', -64, -50, 8.5],
    ],
    paths: [[0, 1, 5.6], [1, 2, 4.7], [1, 3, 4.7], [1, 4, 5], [2, 4, 4.2],
      [3, 4, 4.2], [2, 5, 5.3], [3, 6, 5.3], [4, 5, 4.6], [4, 6, 4.6],
      [4, 7, 5.2], [5, 7, 4.6], [6, 7, 4.6], [7, 8, 5.86], [2, 9, 3]],
  },
  archive: {
    seed: 919,
    stops: [
      ['Admissions', 0, 0, 8.85],
      ['The card index', 0, -20.85, 12],
      ['The bindery', -24, -20.85, 12],
      ['Stacks of names', -24, -55.85, 12],
      ['The great press', 0, -55.85, 12],
      ['Proofs and errata', 28, -55.85, 12.5],
      ['The redaction hall', 28, -85.35, 12],
      ['The arena', 28, -127.35],
      ['Restricted stacks', -24, -88.85, 10],
    ],
    paths: [[0, 1, 5.1], [1, 2, 7.7], [2, 3, 4.3], [3, 4, 7.6], [1, 4, 3.7], [4, 5, 7.8],
      [5, 6, 6.6], [6, 7, 5.1], [3, 8, 3.1]],
  },
  winter: {
    seed: 1022,
    stops: [
      ['The snow gate', 0, 0, 8.85],
      ['The frozen nave', 0, -29, 13],
      ['The crossing', 0, -63, 18],
      ['West transept', -34, -63, 12],
      ['The glacier crypt', 34, -63, 12],
      ['The thawing choir', 0, -101, 13],
      ['The arena', 0, -143],
      ['The last ember', -34, -94, 9],
    ],
    paths: [[0, 1, 6.2], [1, 2, 8.95], [2, 3, 7.1], [2, 4, 7.1], [2, 5, 9.65], [5, 6, 7.65], [3, 7, 3.7]],
  },
  garden: {
    seed: 1147,
    stops: [
      ['The potting shed', 0, 0, 8.85],
      ['Twin suns', 0, -29, 12.8],
      ['Wisteria walk', -30, -48, 12],
      ['The grafted bough', -30, -82, 13],
      ['The eclipse dial', 0, -101, 12.76],
      ['Midnight lilies', 30, -82, 13],
      ['The wild trellis', 30, -48, 12],
      ['The glasshouse', 0, -65, 14.88],
      ['The arena', 0, -145],
      ['The seed bank', 68, -49, 9],
    ],
    paths: [[0, 1, 5.2], [1, 2, 5.48, .461], [2, 3, 5.4, .409], [3, 4, 5.48, .461],
      [1, 6, 5.48, -.461], [6, 5, 5.4, -.409], [5, 4, 5.48, -.461],
      [1, 7, 5.1], [7, 4, 5.1], [4, 8, 6.41], [6, 9, 3.3]],
  },
  unsetting: {
    seed: 1209,
    stops: [
      ['The last port', 0, 0, 8.85],
      ['First fire', 0, -37, 16.2],
      ['The western chain', -34, -63, 13],
      ['The sunken sun', 0, -89, 19],
      ['The broken crown', -32, -119, 12],
      ['The golden minute', 32, -119, 12],
      ['The arena', 0, -154],
      ['The eastern chain', 34, -63, 13],
    ],
    paths: [[0, 1, 6.15], [1, 2, 5.25], [2, 3, 6.7], [1, 7, 5.25], [7, 3, 6.7],
      [3, 4, 5.58], [3, 5, 5.58], [4, 6, 5.2], [5, 6, 5.2]],
  },
};

export function walkPlan(realm) {
  const { stops, paths } = routes[realm];
  const P = stops.map(([stop, x, z, span], i) => {
    const boss = i === stops.length - 2;
    const kind = i === 0 ? 'dock' : boss ? 'sanctum' : i === stops.length - 1 ? 'vault' : 'ruins';
    return { stop, x, z, r: boss ? 16.5 : span - lip, boss, kind, a: 0, axis: 0 };
  });
  const B = paths.map(([a, b, w, turn]) => {
    const p = P[a], q = P[b];
    q.a = Math.atan2(q.x - p.x, p.z - q.z);
    const gap = Math.hypot(q.x - p.x, q.z - p.z) - rim(p) - rim(q);
    const link = { a, b, w, flat: true, joined: gap < 1e-5 };
    if (turn) link.bend = promenade(p, q, Math.max(rim(p), rim(q)) + .19, turn);
    return link;
  });
  return { P, B };
}
