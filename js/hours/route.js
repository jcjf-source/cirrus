// The way through Clock Street: four hundred metres from the ship to the far rail of the clock floor, in eight courts with streets
// between them, and five rooms off to the side that nobody has to visit. Metres; the ship lies at the origin and noon is -z.
// This is only where people can walk. What stands along it is in js/hours/long_street.js.
import { lip, rim } from '../footprint.js';

// [key, name, x, z, how far it is from the middle to a door, the shape of its walls: [left, right, front and back, corners]]
export const COURTS = [
  ['landing', 'The landing', 0, 0, 8.85],
  ['gate', 'The morning gate', 0, -30, 13, 'round'],
  ['winders', 'Winders’ yard', 0, -84, 14, [1.36, 1.2, 1.04, 1.3]],
  ['pendulums', 'Pendulum court', 31, -124, 14.5, [1.22, 1.22, 1.02, 1.16]],
  ['astrolabe', 'The round of rings', 31, -176, 16, 'round'],
  ['market', 'Hourglass market', -10, -210, 14, [1.2, 1.42, 1.08, 1.36]],
  ['strikers', 'Strikers’ court', -10, -262, 13.5, [1.16, 1.16, 1.16, 1.12]],
  ['broken', 'The broken hour', 10, -306, 13.5, [1.3, 1.12, 1.02, 1.2]],
  ['floor', 'Clock Street', 10, -361],
  ['winding', 'The winding room', -38, -90, 9.4, [1.2, 1.1, 1.1, 1.24]],
  ['escapement', 'The escapement', 73, -151, 11, 'round'],
  ['cellar', 'The sand cellar', -49, -222, 9.6, [1.1, 1.1, 1.2, 1.2]],
  ['foundry', 'The bell foundry', 28, -258, 9.6, [1.06, 1.24, 1.12, 1.24]],
  ['lost', 'The lost hour', -29, -318, 8.8, 'round'],
];
// [from, to, half its width]. The first eight follow one another; the rest are ways round and ways aside
export const STREETS = [[0, 1, 5.2], [1, 2, 5.6], [2, 3, 5.2], [3, 4, 5.6], [4, 5, 5.4], [5, 6, 5.6], [6, 7, 5.2], [7, 8, 6.4],
  [2, 9, 3.2], [3, 10, 3.4], [10, 4, 3.4], [5, 11, 3.2], [6, 12, 3.2], [7, 13, 2.9]];

const { atan2, hypot, PI } = Math;
export function clockStreet() {
  const goal = COURTS.findIndex(([k]) => k === 'floor');
  const P = COURTS.map(([key, called, x, z, reach, plan], i) => ({
    key, called, plan, x, z, r: i === goal ? 16.5 : reach - lip, a: 0, axis: 0,
    kind: !i ? 'dock' : i === goal ? 'sanctum' : i > goal ? 'vault' : ['meadow', 'ruins', 'grove'][i % 3], ...(i === goal && { boss: true }),
  }));
  const B = STREETS.map(([a, b, w]) => ({ a, b, w, flat: true, joined: false }));
  for (const { a, b } of B) if (b > a) P[b].a = atan2(P[b].x - P[a].x, P[a].z - P[b].z);
  return { P, B };
}
// The walls of one of its courts, for footprint.js: which way each looks, and how far from the middle it stands
export function courtWalls(p) {
  const r = rim(p);
  if (!Array.isArray(p.plan)) return Array.from({ length: 48 }, (_, i) => ({ a: (i * PI) / 24, distance: r * 1.015 }));
  const [left, right, deep, corner] = p.plan;
  return [[-PI / 2, left], [PI / 2, right], [0, deep], [PI, deep], ...[-3, -1, 1, 3].map((k) => [(k * PI) / 4, corner])].map(([a, k]) => ({ a, distance: r * k }));
}
// How far somebody walks from the ship to the far side of the last floor, keeping to the middle of the way
export const length = ({ P, B }) => B.slice(0, P.findIndex((p) => p.boss)).reduce((l, b) => l + hypot(P[b.a].x - P[b.b].x, P[b.a].z - P[b.b].z), P[0].r + P.find((p) => p.boss).r);
