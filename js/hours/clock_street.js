// Clock Street, all of it that is not the fronts themselves: the street goes on past the railing at noon to its own gate, two quarters lie
// lower down on either hand, and round the edge of the floor the clockmakers have left the day's work where they were when the bells went.
// From the middle of the last floor, in metres; noon is -z. Nothing here is in anybody's way: the floor ends at 16.5, the railing stands at 18.4.
import { T } from '../gfx.js';
import { Kit, place, M, cog, block, slab, turned, tube, hoop, strip, tint, times, both, rich, PI, TAU, sin, cos } from './carve.js';
import { drift } from './parts.js';
import { DYE, awning, barrel, books, broom, cart, crack, crag, crate, flight, gatehouse, gearsLeaning, house, ivy, jackArm, jackStand, JACK, lantern, line, longcase, papers, parapet, person, sack, sheet, sign, span, table, tree, truss, workbench } from './town.js';

const Q = PI / 2, WINE = tint(DYE.red, 0.62), INK = tint(DYE.blue, 0.6);
export const RAIL = 18.4, EDGE = 16.75; // the railing, and as far in as a prop may come
const UP = 2.6, STAIR = [-43, -49]; // the upper street, and where its steps lie
export const ground = (z) => (z > STAIR[0] ? 0 : z < STAIR[1] ? UP : (UP * (z - STAIR[0])) / (STAIR[1] - STAIR[0]));

/* ---------- the street at noon ---------- */
// [side, z, across the front, depth, storeys, shop, roof, more]
const ROW = [
  [-1, -27.5, 8.6, 8, 1, 0, 'terrace', { grand: -1 }], [-1, -36.6, 8.4, 9, 2, 1, 'mansard', { balcony: true, fine: true }], [-1, -54, 8.6, 9, 2, 2, 'mansard', { dial: true }], [-1, -63.2, 8.8, 9, 3, 0, 'mansard', {}], [-1, -72.4, 8.4, 9, 2, 1, 'dome', {}],
  [1, -27.8, 8.8, 8, 1, 1, 'mansard', { balcony: true, grand: 1 }], [1, -37, 8.4, 9, 2, 0, 'terrace', { dial: true, fine: true }], [1, -54.2, 8.8, 9, 3, 1, 'mansard', { balcony: true }], [1, -63.5, 8.6, 9, 2, 0, 'dome', { dial: true }], [1, -72.6, 8.4, 9, 3, 2, 'mansard', {}],
];
export function street(tower) {
  const K = new Kit(), W = 7;
  // the paving, a kerb either side, and a gilt line down the middle with a small dial let into it here and there
  slab(K, 0, -1.2, -31.2, W * 2 + 0.6, 1.2, 23.6, M.ivory, { b: 0.04 }); slab(K, 0, UP - 1.2, -66.5, W * 2 + 0.6, 1.2, 35, M.ivory, { b: 0.04 });
  for (const [a, b, y] of [[-20.2, -42.6, 0], [-49.4, -80, UP]]) { const l = a - b, n = Math.round(l / 1.6); for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) { const w = 1.52, x = (j - 3) * 1.6 + (i % 2 ? 0.0 : 0.0); if ((i * 3 + j * 5) % 11 === 0) continue; block(K, [x + (i % 2 ? 0.4 : -0.4), y + 0.02, a - (i + 0.5) * (l / n)], [w, 0.05, l / n - 0.07], M.pale, { b: 0, tone: ((i * 7 + j * 3) % 5 ? 0 : -0.12) + 0.92 + ((i * 5 + j * 7) % 6) * 0.02 }); } both((s) => { slab(K, s * (W - 0.55), y, (a + b) / 2, 1.0, 0.16, l, M.pale, { b: 0.03 }); block(K, [s * (W - 1.35), y + 0.05, (a + b) / 2], [0.16, 0.05, l], M.brass, { b: 0 }); }); }
  for (const [z, r] of [[-31, 2.3], [-57, 2.4], [-68, 2.4]]) { const y = ground(z) + 0.075; for (const [a, b, m] of [[0, 0.3, M.gold], [0.62, 0.7, M.gold], [0.7, 0.92, M.enamel], [0.92, 1, M.gold]]) turned(K, [[b * r, y], [Math.max(0.01, a * r), y]], m, { n: 26, p: [0, 0, z] }); for (let i = 0; i < 12; i++) { const S = new Kit(); block(S, [0, y + 0.01, r * 0.8], [0.09, 0.02, r * 0.16], M.gold, { b: 0 }); K.put(S, place(0, 0, z, (i / 12) * TAU)); } }
  K.put(flight(8.4, UP, 0, STAIR[0] - STAIR[1], { down: 2 }), place(0, 0, STAIR[1])); both((s) => { slab(K, s * 5.9, -1, -46, 2.6, 1 + UP, 6.2, M.ivory); parapet(K, [[s * 7.1, -43.2], [s * 4.75, -43.2]], UP, 0.9); tree(K, s * 5.9, UP, -44.6, 1.6, s); });
  for (const [s, z, w, d, floors, trade, top, o] of ROW) K.put(house({ w, d, floors, trade, top, seed: Math.round(-z * 1.7 + s * 3), down: 10 + ground(z), ...o }), place(s * (W + d / 2), ground(z), z, -s * Q));
  both((s) => { K.put(tower, place(s * (W + 3.4), 3.4, -45.6, 0, 0.92)); });
  K.put(gatehouse(), place(0, UP, -83));
  // signs, lamps, trees, and what is for sale out of doors
  for (const [s, z, k] of [[-1, -24.2, 1], [1, -32.0, 3], [-1, -41, 0], [1, -41.2, 2], [-1, -58.4, 2], [1, -50, 0], [1, -58.8, 1]]) { const S = sign(k); K.put(S, place(s * (W - 0.72), ground(z) + 3.7, z)); tube(K, [[s * W, ground(z) + 3.76, z], [s * (W - 1.35), ground(z) + 3.76, z]], 0.035, M.iron, { n: 4 }); }
  for (const [x, z] of [[-6.3, -32], [6.3, -32.4], [-6.3, -58.6], [6.3, -59], [-6.3, -68], [6.3, -68]]) lantern(K, x, ground(z), z, 1.25);
  for (const [x, z, h] of [[-5.9, -22.8, 1.5], [5.9, -22.6, 1.5], [-6.1, -50.6, 1.5], [6.1, -50.6, 1.5]]) tree(K, x, ground(z), z, h, x);
  { const S = new Kit(); table(S, 0, 0, 0.4); table(S, 1.9, -1.3, 1.6, false); K.put(S, place(-4.6, 0, -37)); const C = new Kit(); cart(C, 0, 0, 0.5); K.put(C, place(4.4, 0, -36.2)); longcase(K, 6.0, 0, -29.2, -Q); longcase(K, 6.0, 0, -28.2, -Q + 0.15, WINE); longcase(K, 6.0, 0, -27.2, -Q - 0.1); for (const [x, z, s] of [[-5.7, -29.5, 0.9], [-5.6, -30.6, 0.7], [-4.8, -30.1, 0.6], [5.5, -39.6, 0.8]]) crate(K, x, 0, z, s, x + z); barrel(K, 5.7, 0, -25, 1); barrel(K, 5.0, 0, -24.4, 0.9); }
  // stalls on the upper street
  both((s) => { const S = new Kit(); slab(S, 0, 0, 0, 2.6, 0.9, 1.1, M.oak); both((q) => slab(S, q * 1.25, 0, -0.5, 0.09, 2.6, 0.09, M.oak, { b: 0 })); awning(S, 0, 2.7, -0.6, 2.8, 1.6, s > 0 ? DYE.copper : DYE.red); for (let i = 0; i < 5; i++) turned(S, [[0.16, 0.9], [0.17, 1.05], [0, 1.06]], i % 2 ? M.brass : DYE.red, { n: 6, p: [-1 + i * 0.5, 0, 0.1] }); K.put(S, place(s * 4.6, UP, -61.5, -s * 1.1)); });
  // across it: two girders and three strings of flags
  K.put(truss(14.4), place(0, 10.3, -36.4)); K.put(truss(14.4), place(0, UP + 11.2, -54.2)); line(K, [-7, 7.0, -25.6], [7, 7.6, -26.2], 17, 1, true); line(K, [-7, 9.0, -40], [7, 8.4, -39], 17, 0, true); line(K, [-7, UP + 8, -59], [7, UP + 8.6, -60], 17, 1, true); line(K, [-7, UP + 7.6, -67.6], [7, UP + 7.2, -67], 9, 2);
  // the people of the street who are standing still
  for (const [x, z, yaw, k] of [[-3.7, -35.9, 2.6, 0], [-5.7, -37.4, 1.2, 3], [4.6, -30.2, -1.4, 4], [3.8, -29.8, 1.6, 1], [-5.0, -31.6, 0.7, 2], [4.2, -60.2, 2.6, 0], [-4.2, -60.2, -2.4, 5], [2.2, -52, 0.4, 3], [1.5, -52.4, 1.9, 1], [-4.2, -71, 0, 2], [4.2, -74, 3, 4]]) person(K, x, ground(z), z, k, yaw);
  ivy(K, 0, 0, 0, 0, 0); crag(K, 0, -1.4, -33, 13, 26, 2); crag(K, 0, 0.6, -58, 15, 30, 5); crag(K, 2, 1, -80, 13, 26, 7);
  return K;
}

/* ---------- the lower quarters ---------- */
// [x, y, z, across, depth, storeys, roof, more], for the side of the morning; the other side has the same houses in another order
const LOW = [
  [18.6, -5, -30, 6.6, 6, 0, 'terrace', { fine: true }], [26.5, -6, -28, 8, 7.5, 1, 'mansard', { trade: 0, fine: true }], [35.5, -8, -23.5, 8.4, 8, 1, 'terrace', { trade: 1 }], [25, -5, -39.5, 8, 8, 1, 'mansard', { dial: true }], [34.5, -6.5, -35.5, 9, 8, 2, 'mansard', { balcony: true }], [45, -9, -32, 8, 8, 2, 'dome', {}],
  [23.8, -3, -51, 9, 8, 2, 'mansard', {}], [34, -4.5, -48, 8.4, 8, 2, 'dome', { dial: true }], [44.5, -7, -44, 9, 9, 2, 'mansard', {}], [30, -3, -61, 9, 9, 3, 'mansard', { dial: true }], [42, -5, -57, 8.8, 9, 2, 'terrace', {}],
];
const BEHIND = { [-1]: [[34.5, -7, -11, 9, 8, 1, 'mansard', {}], [35, -9, 0.5, 9, 9, 1, 'terrace', {}], [36, -8, 11.5, 9, 8, 1, 'mansard', { dial: true }], [46.5, -11, -6, 9, 9, 2, 'dome', {}]], 1: [[41, -8, -13, 9, 8, 1, 'mansard', {}], [51, -12, -20, 9, 9, 2, 'dome', {}]] };
export function quarter(s) {
  const K = new Kit(), face = (x, z, f = 0) => Math.atan2(-s * x, -z) * (1 - f) + f * 0;
  LOW.forEach(([x, y, z, w, d, floors, top, o], i) => { const q = s > 0 ? [0, 0, 0] : [((i * 5) % 3) - 1, ((i * 7) % 3) * 0.5 - 0.5, 0]; K.put(house({ w, d, floors, top: s < 0 && i % 4 === 1 ? 'dome' : top, trade: -1, seed: i * 3 + (s > 0 ? 1 : 2), down: 14, ...o }), place(s * (x + q[0]), y + q[1], z, face(x, z, 0.35) + (i % 3 - 1) * 0.12)); });
  BEHIND[s].forEach(([x, y, z, w, d, floors, top, o], i) => K.put(house({ w, d, floors, top, trade: -1, seed: i * 5 + s + 3, down: 16, ...o }), place(s * x, y, z, -s * Q)));
  // a court just under the railing, and the steps that go down to it from the street
  const C = -5; slab(K, s * 21.5, C - 1.6, -29.5, 14, 1.6, 12, M.ivory, { b: 0.05 }); slab(K, s * 21.5, C - 9, -29.5, 13.4, 7.6, 11.4, M.wall, { b: 0.05 }); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j * 2) % 5) block(K, [s * (16 + i * 2.1), C + 0.02, -25 - j * 2.2], [2, 0.05, 2.1], M.pale, { b: 0, tone: (i + j) % 3 ? 0.96 : 0.84 });
  parapet(K, [[s * 14.7, -23.7], [s * 18, -23.7], [s * 21.4, -23.7], [s * 24.8, -23.7], [s * 28.3, -23.7]], C, 0.95);
  K.put(flight(2.6, 0, C, 8.6, { down: 5 }), place(s * 7.6, 0, -21.7, s * Q)); slab(K, s * 7.0, -1.2, -21.7, 1.4, 1.2, 3.2, M.ivory); 
  tree(K, s * 16.4, C, -25.2, 2.1, 3); tree(K, s * 22.6, C, -24.8, 1.8, 5); lantern(K, s * 19.6, C, -25, 1.2); person(K, s * 18, C, -24.6, 1, 0.4); person(K, s * 18.8, C, -24.9, 4, -1.4); person(K, s * 21.5, C, -26.4, 3, 2.2); line(K, [s * 16, C + 5.6, -27.8], [s * 23.5, C + 5.2, -25.6], 9, s + 3); { const S = new Kit(); table(S, 0, 0, 1); K.put(S, place(s * 24.6, C, -25.4)); } for (const [x, z, k] of [[26.8, -24.6, 0.8], [27.4, -25.4, 0.6]]) crate(K, s * x, C, z, k, x);
  // bridges between the crags
  K.put(span(11, 3), place(s * 30.6, -4.6, -31.6, s * 0.35)); K.put(span(12, 3), place(s * 40.4, -3.6, -39, s * 0.5)); K.put(span(9, 3.2), place(s * 15.6, UP - 0.6, -58.5, 0)); person(K, s * 30, -4.4, -31.2, 0, 1.4); person(K, s * 40, -3.4, -38.6, 2, -1.4);
  for (const [x, y, z, r, h, q] of [[22, C - 4, -30, 9.5, 24, 1], [31, -6, -29, 9, 22, 4], [30, -5.5, -40, 11, 26, 3], [43, -9, -37, 11, 24, 6], [33, -4, -55, 14, 28, 8]]) crag(K, s * x, y, z, r, h, q + s); for (const [x, y, z] of BEHIND[s]) crag(K, s * x, y - 1, z, 6.6, 18, x + z);
  return K;
}

/* ---------- round the edge of the floor ---------- */
// a: clockwise from noon. Things are laid out as somebody at the middle sees them: x to the right, z towards them, 0 at the foot of the railing
const spot = (a, f) => { const S = new Kit(); f(S); return [S, place(sin(a) * 17.62, 0, -cos(a) * 17.62, -a)]; };
export function leavings(ao = () => {}) {
  const K = new Kit(), at = (a, f, r = 1.3) => { K.put(...spot(a, f)); ao(sin(a) * 17.5, -cos(a) * 17.5, r); };
  at(-0.3, (S) => { workbench(S, 0, 0.05, 0.04); broom(S, -1.55, -0.15, 0.4, 0.2); person(S, 0.75, 0, -0.02 - 0.42, 5, 0.0, 0.98); crate(S, -1.95, 0, 0.0, 0.55, 0.3); books(S, -1.95, 0.45, 0.0, 3, 2); }, 1.6);
  at(-0.135, (S) => gearsLeaning(S, 0, -0.42, 0), 1.2);
  at(0.31, (S) => { cart(S, 0, 0, Q - 0.1); crate(S, 1.9, 0, 0, 0.62, 0.2); crate(S, 1.85, 0.5, -0.02, 0.44, 0.6); }, 1.7);
  at(0.15, (S) => { barrel(S, 0, 0, -0.1, 0.95); barrel(S, 0.72, 0, -0.22, 0.85); sack(S, 0.4, 0, 0.42, 0.8, 0.5); }, 1.1);
  at(-0.62, (S) => { sack(S, -0.9, 0, -0.1, 1, 0.3); sack(S, -0.2, 0, -0.26, 1.05, 1.4); sack(S, -0.55, 0.55, -0.2, 0.9, 2.4); drift(S, 0.75, 0.1, 1.25, 0.7, 0.2, 2); drift(S, 0.55, 0.0, 0.6, 0.4, 0.3, 5); turned(S, [[0.24, 0], [0.24, 0.05], [0.04, 0.34], [0.03, 0.36]], M.brass, { n: 8, p: [0.95, 0.12, 0] }); broom(S, 1.7, -0.25, 2, 0.24); }, 1.5);
  at(0.64, (S) => { books(S, -0.75, 0, 0.05, 8, 1); books(S, -0.2, 0, -0.12, 11, 2); books(S, 0.32, 0, 0.1, 6, 4); crate(S, 1.05, 0, -0.05, 0.72, 0.1); books(S, 1.05, 0.58, -0.05, 4, 6); lantern(S, 1.75, 0, -0.35, 0.9); }, 1.4);
  at(-0.98, (S) => { longcase(S, -1.2, 0, -0.35, 0.12); longcase(S, -0.35, 0, -0.38, -0.03, WINE); longcase(S, 0.5, 0, -0.35, 0.05); longcase(S, 1.4, 0, -0.3, -0.16, INK); crate(S, 2.3, 0, -0.1, 0.6, 0.5); }, 1.8);
  at(1.0, (S) => { tree(S, -0.9, 0, -0.1, 1.5, 2); hoop(S, 0.75, 0.95, 0.09, M.bronze, { p: [0.55, 0.96, -0.5], n: 20, b: 0.02 }); crate(S, 1.6, 0, -0.1, 0.8, 0.2); sack(S, 1.6, 0.64, -0.1, 0.7, 1); }, 1.5);
  at(-1.36, (S) => { table(S, 0, -0.3, 0.3); person(S, 1.2, 0, -0.1, 3, -1.2, 0.98); tree(S, -1.7, 0, -0.2, 1.4, 4); }, 1.5);
  at(-1.78, (S) => { barrel(S, -0.6, 0, -0.1, 0.9); crate(S, 0.25, 0, -0.1, 0.7, 0.2); gearsLeaning(S, 1.9, -0.42, 0); }, 1.5);
  // towards whoever holds the glass everything is flat, or no higher than a knee
  at(-2.3, (S) => { crate(S, 0, 0, 0, 0.6, 0.4); sack(S, 0.8, 0, 0, 0.62, 1); }, 1); at(2.3, (S) => { crate(S, 0, 0, 0, 0.6, 1.1); books(S, 0.7, 0, 0.1, 3, 2); }, 1);
  both((s) => at(s * 0.055 + (s > 0 ? 0 : 0), (S) => tree(S, 0, 0, -0.1, 1.25, s), 0.7));
  for (const [a, r, n, q] of [[0.72, 15.2, 6, 2], [-0.36, 15.9, 5, 5], [1.9, 14.6, 5, 7], [-2.1, 15.2, 5, 1]]) papers(K, sin(a) * r, -cos(a) * r, n, q, 1.1);
  // what rolled off the bench and the cart; all of it lies flat
  for (let i = 0; i < 14; i++) { const a = -0.52 + i * 0.075 + 0.03 * sin(i * 5), r = 16.2 - (i % 4) * 0.42, S = new Kit(); if (i % 3) cog(S, 0.1 + (i % 4) * 0.035, 8, 0.03, i % 2 ? M.gold : M.bronze, { spokes: 0 }); else hoop(S, 0.09, 0.13, 0.03, M.brass, { n: 9, b: 0 }); K.put(S, place(sin(a) * r, 0.07, -cos(a) * r, i, 1, -Q)); }
  for (const [a, r, l, y] of [[-0.8, 15.4, 3.2, 0.5], [0.5, 15.9, 2.4, 1.7], [1.35, 15.7, 2.8, 0.2], [-1.6, 15.8, 2.6, 1.2], [2.0, 15.5, 3.4, 2.6], [-2.45, 15.4, 3, 0.8], [0.0, 16.3, 2, 1.3]]) crack(K, sin(a) * r, -cos(a) * r, l, y);
  return K;
}
// red cloths from the cornice of the fronts. Stands where a front stands
export function banner(h = 4.2) { const K = new Kit(), w = 0.62, P = times(7, (i) => [0, -(i * h) / 6, 0.03 * sin(i * 1.4)]); tube(K, [[-w * 0.75, 0.05, 0], [w * 0.75, 0.05, 0]], 0.045, M.gold, { n: 6 }); for (let i = 0; i < 6; i++) { const [a, b] = [P[i], P[i + 1]], e = i === 5; sheet(K, [[-w / 2, b[1] + (e ? 0.3 : 0), b[2]], [w / 2, b[1] + (e ? 0.3 : 0), b[2]], [w / 2, a[1], a[2]], [-w / 2, a[1], a[2]]], DYE.red); } hoop(K, 0.14, 0.19, 0.03, M.gold, { p: [0, -1.3, 0.05], n: 12, b: 0 }); block(K, [0, -1.27, 0.06], [0.03, 0.14, 0.02], M.gold, { b: 0 }); block(K, [0, -h * 0.72, 0.05], [w, 0.06, 0.02], M.gold, { b: 0 }); return K; }

/* ---------- what moves ---------- */
export function gull() { const K = new Kit(); turned(K, [[0.01, -0.42], [0.09, -0.15], [0.1, 0.1], [0.05, 0.32], [0.01, 0.42]], DYE.cream, { axis: 'z', n: 5 }); both((s) => { sheet(K, s > 0 ? [[0.05, 0, -0.14], [0.6, 0.2, -0.1], [0.6, 0.2, 0.12], [0.05, 0, 0.2]] : [[-0.05, 0, 0.2], [-0.6, 0.2, 0.12], [-0.6, 0.2, -0.1], [-0.05, 0, -0.14]], DYE.cream); sheet(K, s > 0 ? [[0.6, 0.2, -0.1], [1.15, 0.12, -0.16], [1.15, 0.12, -0.12], [0.6, 0.2, 0.12]] : [[-0.6, 0.2, 0.12], [-1.15, 0.12, -0.12], [-1.15, 0.12, -0.16], [-0.6, 0.2, -0.1]], DYE.grey); }); return K; }
export function leafOfPaper() { const K = new Kit(); sheet(K, [[-0.13, 0, 0.18], [0.13, 0.03, 0.18], [0.13, 0, -0.18], [-0.13, 0.03, -0.18]], M.paper); return K; }
export function hangingLamp() { const K = new Kit(); tube(K, [[0, 0, 0], [0, -0.9, 0]], 0.02, M.iron, { n: 4 }); turned(K, [[0.02, -0.85], [0.26, -1.0], [0.26, -1.05], [0.17, -1.05]].reverse(), M.brass, { n: 7 }); turned(K, [[0.12, -1.5], [0.18, -1.06]], M.glow, { n: 7 }); turned(K, [[0.02, -1.62], [0.17, -1.52], [0.14, -1.48]], M.brass, { n: 7 }); return K; }
export const LAMPS = [[-20.7, 7.6, -12], [-20.7, 7.6, -4], [-20.7, 7.6, 4], [20.7, 7.6, -12], [-3.4, 10.2, -36.4], [3.4, 10.2, -36.4], [-3.4, 13.7, -54.2], [3.4, 13.7, -54.2]];
// where the walkers go: [x, from z, to z, how fast, when, coat]
export const WALKS = [[-0.5, -23, -41.5, 0.9, 0, 0], [1.4, -41, -22.5, 0.8, 7, 2], [2.6, -24, -40, 1.05, 14, 3], [-0.9, -51, -76, 1.0, 3, 4], [2.0, -76, -54, 0.85, 11, 0], [-2.1, -74, -52, 0.95, 21, 1]];
const dummy = new T.Object3D();
// n of one thing in one draw; each says every frame where it is
export function swarm(w, p, K, n, mat, move, shadow = false) {
  const m = new T.InstancedMesh(K.build(), mat, n); m.castShadow = shadow; m.receiveShadow = false; m.frustumCulled = false; m.position.set(p.x, 0, p.z); m.userData.hours = 1; m.userData.swarm = 1; w.g.add(m);
  const go = (t) => { for (let i = 0; i < n; i++) { dummy.position.set(0, 0, 0); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); move(dummy, i, t); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); } m.instanceMatrix.needsUpdate = true; };
  go(0); w.anim.push((t, steady) => go(steady ? 0 : t)); return m;
}
export function life(w, p, mat) {
  const few = !rich();
  // gulls round the towers, in two rings; a wing beat is only the whole bird made flatter and taller
  swarm(w, p, gull(), few ? 9 : 18, mat, (o, i, t) => { const s = i % 2 ? 1 : -1, r = 13 + (i % 5) * 3.4, a = s * t * (0.2 + (i % 3) * 0.035) + i * 1.9, c = i % 3 ? [i % 2 ? 6 : -7, 19, -48] : [s * 30, 11, -36], b = sin(t * (5.4 + (i % 4)) + i * 2) * (sin(t * 0.5 + i) > -0.2 ? 1 : 0.12); o.position.set(c[0] + cos(a) * r, c[1] + sin(t * 0.4 + i) * 1.5 + (i % 4), c[2] + sin(a) * r * 0.7); o.rotation.set(0, Math.atan2(-sin(a) * s, cos(a) * 0.7 * s), s * -0.35, 'YXZ'); o.scale.set(1, 0.4 + b * 1.6, 1); });
  swarm(w, p, leafOfPaper(), few ? 8 : 16, mat, (o, i, t) => { const T = 11 + (i % 4) * 2, k = (t / T + i * 0.37) % 1, z = -21 - ((i * 7.3) % 30); o.position.set(-9 + k * 20, ground(z) + 0.3 + 3.4 * sin(k * PI) * (0.4 + (i % 3) * 0.3) + 0.3 * sin(t * 2 + i), z + sin(t * 0.7 + i) * 1.5); o.rotation.set(t * 1.7 + i, t * 1.1 + i * 2, t * 0.9); o.scale.setScalar(k < 0.04 || k > 0.96 ? 0.01 : 1.3); });
  swarm(w, p, hangingLamp(), LAMPS.length, mat, (o, i, t) => { o.position.set(...LAMPS[i]); o.rotation.set(0.07 * sin(t * 1.3 + i * 1.7), 0, 0.1 * sin(t * 1.1 + i)); });
  for (const [x, y, z] of LAMPS) w.halos.push([p.x + x, y - 1.25, p.z + z, 1.5, 0xffb347]);
  // warm air standing over the lower streets, so that each row of roofs is paler than the one in front of it
  if (!few) for (const [x, y, z, r] of [[25, -4, -33, 12], [-25, -4, -33, 12], [38, -3, -44, 16], [-38, -3, -44, 16], [0, 7, -78, 13]]) w.halos.push([p.x + x, y, p.z + z, r, 0x3a3226]);
  // the people walk to the end of their beat and come back
  const G = [0, 1, 2, 3, 4].map((k) => { const K = new Kit(); person(K, 0, 0, 0, k); return K; });
  for (const k of [0, 1, 2, 3, 4]) { const mine = WALKS.filter((q) => q[5] === k); if (mine.length) swarm(w, p, G[k], mine.length, mat, (o, i, t) => { const [x, a, b, v, t0] = mine[i], l = Math.abs(b - a), q = (((t + t0 * 1.7) * v) / l) % 2, back = q > 1, u = back ? 2 - q : q, z = a + (b - a) * u, d = b < a !== back ? -1 : 1; o.position.set(x + 0.3 * sin(u * 5 + i), ground(z) + 0.05 + 0.035 * Math.abs(sin(t * v * 4)), z); o.rotation.set(0.03, d > 0 ? 0 : PI, 0.035 * sin(t * v * 4), 'YXZ'); }); }
}
// Two brass men, and the bells they strike, by turns, one blow in four seconds
export const JACKS = [[-9.6, 0, -21.6, 0.18], [9.6, 0, -21.6, -0.18]];
export const blow = (t, i) => { const k = ((t + i * 2) / 4) % 1; return k < 0.55 ? -0.35 - 0.6 * (k / 0.55) ** 1.4 : k < 0.62 ? -0.95 + 0.83 * ((k - 0.55) / 0.07) : -0.12 - 0.23 * Math.min(1, (k - 0.62) / 0.3); };
export { jackStand, jackArm, JACK };
