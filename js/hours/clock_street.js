// Clock Street, all of it that is not the fronts themselves, after its painting. Past the railing the road has fallen out of the sky; what is left of
// it goes on by itself, between two arcades that stand on rock and the rock on nothing, to where a sun of brass turns inside its rings.
// From the middle of the last floor, in metres; noon is -z. The floor is left to the fight: it ends at 16.5, the railing stands at 18.4.
import { T } from '../gfx.js';
import { Kit, place, M, ORN, block, slab, turned, hoop, cog, hand, leaf, times, both, rich, PI, TAU, sin, cos } from './carve.js';
import { automaton, BAY, boulder, bush, catenary, clockTower, crack, crag, crane, DYE, flight, floorDial, floorWheel, flyer, greatArch, greatPier, ivy, lantern, overPier, parapet, pierEnd, pavilion, rotunda, roundel, span, truss } from './town.js';
import { viaduct } from './vista.js';

const Q = PI / 2;
export const RAIL = 18.4;
// the road beyond: where it breaks off, the round place in it, and the terraces the arcades stand on
const ROAD = { half: 4.4, from: -24.6, to: -112, round: [-38, 8.6] }, SIDE = 16.4, UP = 2, SPLAY = 0.12; // the arcades draw together as they go, so that their faces are turned to whoever looks up the road
export const HUNG = [[-4.2, 16.4, -31.6, 0], [1.4, 16.4, -52, 2.1]]; // the pins of the great weights, and when each swings
export const SUNKEN = [18, 27, -114], SUN_SIZE = 29; // the middle of the rings

/* ---------- the road ---------- */
export function road() {
  const K = new Kit(), { half: W, from, to, round: [rz, r] } = ROAD;
  slab(K, 0, -1.5, (from + to) / 2, W * 2, 1.5, from - to, M.ivory, { b: 0.06 }); turned(K, [[r - 0.8, -4], [r, -1.4], [r, 0]], M.wall, { n: 24, p: [0, 0, rz] }); turned(K, [[r, 0], [0, 0.03]], M.ivory, { n: 24, p: [0, 0, rz] }); turned(K, [[r + 0.02, -0.7], [r + 0.3, -0.4], [r + 0.3, -0.02], [r, 0]], M.pale, { n: 24, p: [0, 0, rz] });
  // flags, one here and there gone; two inlaid lines, and the end of it broken off stone by stone
  for (let z = from - 0.8, i = 0; z > to; z -= 1.62, i++) for (let j = 0; j < 5; j++) { const x = (j - 2) * 1.66; if ((i * 3 + j * 5) % 13 === 0 || Math.hypot(x, z - rz) < 6.4) continue; block(K, [x, 0.03, z], [1.6, 0.07, 1.55], M.pale, { b: 0, tone: 0.86 + ((i * 5 + j * 7) % 6) * 0.035 }); }
  both((s) => { for (const [a, b] of [[from, rz + 6.6], [rz - 6.6, to]]) { block(K, [s * 3.55, 0.05, (a + b) / 2], [0.42, 0.07, a - b], M.night, { b: 0 }); both((q) => block(K, [s * 3.55 + q * 0.27, 0.06, (a + b) / 2], [0.09, 0.08, a - b], M.gold, { b: 0 })); } });
  for (let j = 0; j < 6; j++) { const l = 0.5 + 1.3 * Math.abs(sin(j * 2.7 + 1)); block(K, [-3.65 + j * 1.46, -0.35 - (j % 2) * 0.2, from + l / 2 - 0.1], [1.42, 0.75, l], j % 2 ? M.ivory : M.pale, { b: 0.06 }); }
  roundel(K, 0, rz, 5.4, 0.04, { dial: true, web: 8 }); for (const [z, r, d] of [[-52, 2.3, 0], [-61.5, 3.1, 1], [-74, 3.1, 0], [-88, 3.1, 1]]) roundel(K, 0, z, r, 0.07, { dial: !!d }); both((s) => roundel(K, s * 6.6, rz, 1.0, 0.05, { web: 0 }));
  // rails, let go where the arch steps up on either hand
  const rail = (P) => parapet(K, P, 0, 1.0); both((s) => { rail([[s * W, from - 0.7], [s * W, from - 3.2], [s * W, rz + 7.4]]); rail(times(s < 0 ? 3 : 4, (i) => { const a = 0.62 + i * 0.2; return [s * sin(a) * (r - 0.25), rz + cos(a) * (r - 0.25)]; })); rail(times(s < 0 ? 3 : 4, (i) => { const a = PI - 0.62 - i * 0.2; return [s * sin(a) * (r - 0.25), rz + cos(a) * (r - 0.25)]; })); rail(times(20, (i) => [s * W, rz - 7.5 - i * 3.4])); });
  for (const z of [from - 0.7, -59.1]) both((s) => lantern(K, s * W, 1.14, z, 0.95));
  // what carries it: arches down to the rock, and the rock down to cloud
  for (const z of [-29.5, -49.5, -60.5, -71.5, -87.5, -105]) K.put(span(11, 8.2), place(0, -0.6, z, Q)); for (const [z, a, h, i] of [[-38, 9.6, 26, 2], [-55, 6, 20, 5], [-66, 6.4, 22, 7], [-79, 8, 24, 4], [-97, 9, 26, 8]]) crag(K, 0, i === 2 ? -3.4 : -5.5, z, a, h, i);
  both((s) => K.put(flight(s < 0 ? 7.2 : 4.6, UP, 0, 5.8, { down: 4 }), place(s * (r + 5.6), 0, rz, -s * Q)));
  return K;
}
/* ---------- the arcades ---------- */
// s: the side. Four bays one behind another with a clock tower after the second, and a fifth that is broken; the whole row is swung about
// a point half way along it
const splayed = (s) => place(s * SIDE, 0, -48, s * SPLAY).multiply(place(-s * SIDE, 0, 48));
const START = -30.4, TOWER = 7.0, BAYS = [0, 1, 2 + TOWER / BAY.w, 3 + TOWER / BAY.w, 4 + TOWER / BAY.w].map((i) => i * BAY.w), PIERS = [-0.5, 0.5, 1.5, 1.5 + TOWER / BAY.w, 2.5 + TOWER / BAY.w, 3.5 + TOWER / BAY.w].map((i) => i * BAY.w);
export function arcade(s, tower) {
  const K = new Kit(), A = new Kit(), Z = new Kit(), fill = s < 0 ? ['', 'clock', '', 'clock', ''] : ['clock', '', '', '', '']; // along x, from the near end
  BAYS.forEach((c, i) => { A.put(greatArch({ fill: fill[i], to: i === 4 ? (s < 0 ? 0.62 : 0.45) : 1 }), place(s < 0 ? c : -c, 0, 0, i === 4 && s > 0 ? PI : 0)); });
  for (const [i, c] of PIERS.entries()) { greatPier(A, s < 0 ? c : -c, { plain: i > 2 }); overPier(A, s < 0 ? c : -c, i, Z); }
  pierEnd(A, s < 0 ? PIERS[0] : -PIERS[0], s, Z, s > 0);
  // turned to face the road: near end first, going away
  const R = new Kit(), Z2 = new Kit(); { const K = R; Z2.put(Z, place(s * SIDE, UP, START, -s * Q)); K.put(A, place(s * SIDE, UP, START, -s * Q)); const tz = START - BAY.w * 1.5 - TOWER / 2; K.put(tower, place(s * (SIDE + 0.2), UP, tz, -s * Q, s < 0 ? [1.04, 1.16, 1.04] : 1)); if (s < 0) { const z = START - BAY.w * 5 - TOWER + 1; K.put(tower, place(s * (SIDE + 1), UP - 1, z - 3, -s * Q, 0.84)); K.put(truss(9), place(s * (SIDE - 6), 13, z - 3)); cog(K, 2, 24, 0.4, M.bronze, { p: [s * (SIDE - 4.4), 9, z - 2.6], spokes: 6 }); }
    const lip = SIDE - 4.0; slab(K, s * (SIDE + 0.1), UP - 1.4, -50, 8.2, 1.4, 54, M.pale, { b: 0.06 }); slab(K, s * (SIDE + 0.1), UP - 0.42, -50, 8.6, 0.42, 54.4, M.pale, { b: 0.1 }); slab(K, s * (SIDE + 0.1), UP - 2.2, -50, 8.3, 0.86, 54.1, ORN.scroll, { b: 0.02 }); slab(K, s * (SIDE + 0.1), UP - 2.5, -50, 8.6, 0.32, 54.4, M.pale, { b: 0.08 }); slab(K, s * (SIDE + 0.1), UP - 5, -50, 7.9, 2.6, 53, M.wall, { b: 0.06 });
    parapet(K, times(4, (i) => [s * lip, -23.4 - i * 3.7]), UP, 1.0); parapet(K, times(11, (i) => [s * lip, -41.6 - i * 3.5]), UP, 1.0); parapet(K, [[s * lip, -23.4], [s * (SIDE - 1.9), -23.0]], UP, 1.0);
    for (const [i, how] of [[0, 0], [1, 0], [3, 1], [4, 0]]) Z2.put(automaton(1.92, { spear: !!how }), place(s * (SIDE - 3.1), UP, START - PIERS[i], -s * Q + s * 0.3)); for (const z of [-28, -44.5]) roundel(K, s * (SIDE - 2.9), z - 2.6, 0.9, UP + 0.01, { web: 0 });
    // arches in the wall under the terrace, dark inside
    for (const z of [-30.4, -56, -66]) { const S = new Kit(); hoop(S, 1.5, 2.0, 0.2, M.pale, { a0: 0, a1: PI, n: 14, b: 0.05 }); turned(S, [[1.5, 0], [0, 0.01]], M.night, { axis: 'z', n: 18, arc: PI, from: -Q }); K.put(S, place(s * (SIDE - 3.9), UP - 4.6, z, -s * Q)); }
  } const people = new Kit(); people.put(Z2, splayed(s)); K.put(R, splayed(s)); for (const [z, a, h, i] of [[-27, 6.6, 25, 1], [-37, 6.0, 17, 6], [-46, 6.8, 29, 3], [-57, 6.0, 20, 8], [-68, 6.6, 26, 4]]) crag(K, s * (SIDE + 0.4 + (z + 48) * SPLAY), -2.7, z, a, h, i + (s > 0 ? 3 : 0));
  // where nobody clips it back, ivy: more of it on the right, which is the older side
  const green = new Kit(); for (const [x, y, z, w, l, yaw, i] of s < 0 ? [[-12.5, 2.2, -24.8, 3.2, 1.9, 0, 3], [-14.6, 17.3, -26.6, 2.6, 2.8, 0, 7]] : [[14.2, 2.2, -22.9, 5.4, 3.4, 0, 2], [15.8, 17.1, -24.1, 3.2, 4.2, 0, 5], [12.2, 2.1, -27.2, 5.0, 2.6, -Q, 9], [13.6, 17.4, -35.3, 3, 4.6, -Q, 4]]) green.put(ivy(w, l, i), place(x, y, z, yaw));
  return [K, people, green];
}
// What is left of one of the clock houses on the right: a pier, the start of an arch, and stones that never landed
export function ruin() {
  const K = new Kit(), A = new Kit(); A.put(greatArch({ to: 0.42 }), place(BAY.w / 2, 0, 0)); greatPier(A, 0); K.put(A, place(23.4, -0.4, -4.6, -Q, 0.78)); for (let i = 0; i < 26; i++) { const D = (q) => { const v = sin(i * 91.7 + q * 37.3) * 9973.1; return v - Math.floor(v); }, f = D(1), k = (0.16 + 1.1 * D(2) ** 2.2) * (1.1 - 0.5 * f), x = 23.3 + (D(3) - 0.5) * 1.8, y = 8.6 + 5.6 * D(4) + f * 0.8, z = -7.6 - f * 5.4, a = D(5) * 6, B = new Kit(); block(B, [0, 0, 0], [k * (1 + 0.5 * D(6)), k * (0.6 + 0.3 * D(7)), k], [M.wall, M.pale, M.old][i % 3], { b: 0.12 * k }); K.put(B, place(x, y, z, a, 1, 0.3 * sin(a * 7), 0.35 * sin(a * 5))); }
  // its neighbour's wall, torn off course by course, with the rubble showing in the middle
  for (let i = 0; i < 10; i++) { const y = 8.0 + i * 0.6, D = (q) => { const v = sin(i * 53.1 + q * 19.7) * 7919.3; return v - Math.floor(v); }, l = 0.2 + 1.7 * D(1) * (0.45 + 0.06 * i); slab(K, 22.55, y, -12 + l * 0.32, 1.1, 0.62, l * 0.64 + 0.3, M.wall, { b: 0.05 }); for (const x of [21.95, 22.6, 23.2]) { const m = l * (0.35 + 0.9 * D(x)); slab(K, x, y + 0.02, -12 + m / 2 - 0.1, 0.6, 0.55, m + 0.2, D(x + 1) > 0.5 ? M.pale : M.ivory, { b: 0.07 }); } }
  crag(K, 23.4, -4.8, -4.6, 3.4, 15, 21); return K;
}
export const ruinGreen = () => { const K = new Kit(); K.put(ivy(3.2, 5.2, 11), place(21.7, 13.4, -4.4, -Q)); K.put(ivy(2.6, 3.0, 12), place(21.6, 7.4, -4.8, -Q)); return K; };
// over the road: a girder for each weight, and at the end of it an arch of iron that never closed
export function overhead() {
  const K = new Kit(); for (const [x, y, z] of HUNG.slice(0, 2)) { K.put(truss(2 * (SIDE - (z + 48) * -SPLAY) - 2.4), place(0, y + 0.5, z)); block(K, [x, y + 0.1, z], [1.7, 0.5, 1.3], M.bronze, { b: 0.06 }); cog(K, 1.35, 28, 0.18, M.bronze, { p: [x + 0.5, y + 0.9, z - 0.75], spokes: 6 }); }
  both((s) => { K.put(crane(), place(s * 7.9, 0, -95, s > 0 ? PI : 0, 1.18)); crag(K, s * 8.4, -7, -95, 5.6, 20, 3 + s); });
  return K;
}
// where the road is going: arches across the whole of the cloud, and towers behind them
export function beyond() {
  const K = new Kit(); K.put(viaduct(86, 9), place(0, 3, -131)); both((s) => K.put(viaduct(17, 3), place(s * 19, 3.4, -99, s * 0.12))); both((s) => { K.put(clockTower(), place(s * 13 - 4, -2, -140, 0, 0.95 + s * 0.12)); K.put(pavilion(), place(s * 34 - 8, 1, -138, 0, 1.1)); }); return K;
}
// iron from rock to rock, each end on a boss; it is not clear what it holds
export function chains(s) {
  const K = new Kit(), iron = { ...M.iron, c: [new T.Color(0x6a5642), new T.Color(0x9a8468)] }, boss = ([x, y, z], yaw) => { const S = new Kit(); cog(S, 0.62, 12, 0.18, M.bronze, { spokes: 0 }); hoop(S, 0.2, 0.36, 0.14, iron, { p: [0, 0, 0.16], n: 14 }); K.put(S, place(x, y, z, yaw)); };
  for (const [p, q, sag, r] of [[[s * 14.2, 0.2, -23.4], [s * 22.2, 0.4, -12.6], 2.6, 0.34], [[s * 21, 3.2, -29], [s * 33, 4.4, -29], 3.0, 0.36], [[s * 20.4, 1, -45], [s * 37, 5, -56], 5, 0.42], [[s * 9.4, -3, -47.5], [s * 4.6, -2.4, -49.5], 2.2, 0.26], [[s * 19, -7, -24], [s * 25.5, -7.5, -21], 2.2, 0.22], [[s * 20, -6, -24.5], [s * 20.4, -14, -24.2], 0, 0.2]]) catenary(K, p, q, iron, { r, sag });
  boss([s * 14.2, 0.2, -23.2], s * 0.6); boss([s * 22.2, 0.5, -12.4], PI + s * 0.6); boss([s * 33, 4.4, -29.1], -s * Q); boss([s * 20.8, 3.3, -29], s * Q); return K;
}
/* ---------- the islands ---------- */
// [x, y, z, turned, how large]: a gate with a dome; and arches that led to it
export function islands(s) {
  const K = new Kit(), gate = pavilion(), P = s < 0 ? [[-60, -6, -52, 0.5, 1.1], [-66, -20, -14, 0.9, 1], [-44, 2, -72, 0.3, 1.15]] : [[70, -16, -34, -0.6, 1.1], [42, 0, -66, -0.3, 1.1], [78, -2, -60, -0.8, 1.1]];
  P.forEach(([x, y, z, a, k], i) => { K.put(gate, place(x, y, z, a, k)); crag(K, x, y - 2.6, z, 6.2 * k, 24, i + 2 + s); });
  for (const z of [-20, -12, -4, 4, 12]) crag(K, s * 22.6, -5.2 + sin(z), z, 2.5, 13, z * z + s); // what the clock houses stand on
  for (const [x, y, z, r, i] of [[34.2, 5.2, -29, 2.3, 4], [38.6, 6, -56.6, 2.9, 6]]) crag(K, s * x, y, z, r, 6.5, i + s); for (const [x, z, r, i] of [[11.4, -26.6, 2.3, 3], [10.6, -31.2, 2.0, 7], [10.9, -45.6, 2.4, 5], [9.7, -51, 2.0, 2]]) crag(K, s * x, -0.9 - 0.4 * (i % 3), z, r, 14, i + s); // rocks that would drift off if they were let
  // arches with nothing at either end
  const R = new Kit(); R.put(greatArch({ to: 0.55 }), place(0, 0, 0)); greatPier(R, -BAY.w / 2); for (const [x, y, z, a, k] of s < 0 ? [[-46, -19, 2, 1.1, 0.7], [-62, 0, -52, 0.4, 0.9]] : [[45, -21, -2, -2.1, 0.7], [66, 3, -74, -2.7, 0.9]]) { K.put(R, place(x, y, z, a, k)); crag(K, x - cos(a) * 5.5 * k, y - 2.4, z + sin(a) * 5.5 * k, 5.4 * k, 15, 5 + s); }
  // a bridge that arrives, and one that stops half way
  K.put(span(13, 3.4), place(s * 23.5, UP - 0.6, -33.5, -s * 0.12, [1.05, 1, 1])); parapet(K, times(4, (i) => [s * (18.4 + i * 3.3), -31.7 - i * 0.35]), UP - 0.5, 0.9);
  for (let i = 0; i < 5; i++) slab(K, s * (30 + i * 2.1), UP - 0.8 - i * 0.6 - (i % 2) * 0.25, -34 + i * 0.6, 1.9 - i * 0.15, 0.6, 3.1 - i * 0.3, i % 2 ? M.ivory : M.pale, { b: 0.06 });
  // half an arch that flies up to nothing, and what is left of a round tower
  if (s > 0) K.put(flyer(15, 12), place(21.5, -1, -44, 0.35));
  if (s > 0) { K.put(rotunda(), place(50, -4, -62, 0.4, 1.15)); crag(K, 50, -20, -62, 8.5, 26, 10); } else { K.put(clockTower(), place(-62, -8, -82, 0.6, 1.15)); crag(K, -62, -10, -82, 7, 26, 8); }
  return K;
}
/* ---------- the floor's own edge ---------- */
const spot = (a, f, r = 17.62) => { const S = new Kit(); f(S); return [S, place(sin(a) * r, 0, -cos(a) * r, -a)]; };
export function leavings(ao = () => {}) {
  const K = new Kit(), at = (a, f, r = 1.3) => { K.put(...spot(a, f)); ao(sin(a) * 17.5, -cos(a) * 17.5, r); };
  // broken stone: [x, z, size, turned]
  const stones = (S, L) => { for (const [x, z, k, a] of L) { const B = new Kit(); block(B, [0, 0.3 * k, 0], [k, 0.6 * k, 0.75 * k], M.pale, { b: 0.07 * k }); S.put(B, place(x, 0, z, a, 1, 0.1 * sin(a * 7), 0.14 * sin(a * 5))); } };
  at(-0.62, (S) => { stones(S, [[1.6, 0, 0.5, 0.4], [2.1, 0.2, 0.3, 1.2]]); }, 1.6);
  at(0.66, (S) => { stones(S, [[-1.2, -0.1, 0.8, 0.3], [-0.4, 0, 0.55, 1.3], [0.1, 0.35, 0.3, 2], [-1.9, 0.25, 0.32, 0.9]]);  }, 1.6);
  at(1.28, (S) => stones(S, [[-1.0, 0, 0.75, 0.7], [-0.2, 0.15, 0.4, 1.9], [0.4, -0.1, 0.55, 0.2]]), 1.5);
  at(-1.32, (S) => { stones(S, [[0.7, 0, 0.7, 0.2], [1.4, 0.15, 0.4, 1.1]]);  }, 1.5);
  at(2.2, (S) => stones(S, [[0, 0, 0.6, 0.4], [0.7, 0.2, 0.35, 1.4]]), 1);
  for (const a of [-0.27, 0.27, -1.0, 1.0]) at(a, (S) => { slab(S, 0, 0, -0.1, 0.62, 0.95, 0.62, M.pale, { b: 0.04 }); slab(S, 0, 0.95, -0.1, 0.8, 0.14, 0.8, M.pale, { b: 0.05 }); lantern(S, 0, 1.09, -0.1, 0.95); }, 0.9);
  for (const [a, r, l, y] of [[-0.8, 15.4, 3.2, 0.5], [0.5, 15.9, 2.4, 1.7], [1.35, 15.7, 2.8, 0.2], [-1.6, 15.8, 2.6, 1.2], [2.0, 15.5, 3.4, 2.6], [-2.45, 15.4, 3, 0.8], [0.0, 16.3, 2, 1.3]]) crack(K, sin(a) * r, -cos(a) * r, l, y);
  for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * TAU; roundel(K, sin(a) * 16.5, -cos(a) * 16.5, 0.52, 0.012, { web: 0 }); }
  for (let i = 0; i < 60; i++) { const a = i * 2.399, k = 0.06 + 0.12 * Math.abs(sin(i * 7.7)), S = new Kit(); block(S, [0, k * 0.3, 0], [k, k * 0.7, k * 0.8], M.wall, { b: 0 }); K.put(S, place(sin(a) * (17.3 + 0.35 * sin(i * 3)), 0, -cos(a) * (17.3 + 0.35 * sin(i * 3)), i, 1, 0.2)); }
  return K;
}

/* ---------- the dial everybody stands on ---------- */
// put(kit, y) lays a still piece in the middle of it; spin(kit, x, y, z, f) one that turns, where f(mesh, t) says how
export function arenaDial(R, put, spin) {
  const well = R * 0.5, K = new Kit(); floorDial(K, R, well); put(K, 0);
  // slate at the bottom of the well, ruled in brass, and a moulded lip
  const D = new Kit(); turned(D, [[well, -0.44], [0, -0.44]], M.slate, { n: 72 }); for (const q of [0.96, 0.62, 0.34]) turned(D, [[well * q + 0.06, -0.44], [well * q + 0.04, -0.42], [well * q - 0.04, -0.42], [well * q - 0.06, -0.44]], M.gold, { n: 72 }); for (let i = 0; i < 24; i++) { const S = new Kit(); block(S, [0, 0, -well * 0.65], [i % 2 ? 0.04 : 0.09, 0.02, well * 0.6], M.gold, { b: 0 }); D.put(S, place(0, -0.43, 0, (i / 24) * TAU)); }
  turned(D, [[well - 0.24, -0.44], [well - 0.22, -0.2], [well - 0.1, -0.14], [well - 0.1, -0.06], [well - 0.02, 0.012], [well + 0.12, 0.014]].reverse(), M.brass, { n: 96 }); put(D, 0);
  const big = floorWheel(36, 8), small = floorWheel(24, 6), rate = 0.16; spin(big, 0, -0.21, 0, (m, t) => { m.scale.set(well * 0.43, well * 0.43, 1.5); m.rotation.set(-Q, 0, t * rate); });
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, q = well * 0.695; spin(small, cos(a) * q, -0.21, -sin(a) * q, (m, t) => { m.scale.set(well * 0.285, well * 0.285, 1.35); m.rotation.set(-Q, 0, -t * rate * 1.5 + PI / 24); }); }
  for (const [l, w, y, v, a0] of [[R * 0.8, 0.3, 0.05, 74, 0.86], [R * 0.56, 0.4, 0.1, 888, 2.64]]) { const H = new Kit(); hand(H, l, w, M.gold, { d: 0.05 }); spin(H, 0, y, 0, (m, t) => m.rotation.set(-Q, 0, -(t * TAU) / v - a0)); }
  const P = new Kit(); turned(P, [[0.62, -0.3], [0.62, 0.02], [0.5, 0.06], [0.42, 0.14], [0.3, 0.17], [0.16, 0.2], [0, 0.21]], M.brass, { n: 28 }); put(P, 0);
}

// The balustrade round it, open where a road comes in. E: the sides of the floor, as footprint.js gives them
export function arenaRail(E) {
  const K = new Kit(), runs = []; let run = null;
  E.forEach(({ A, B, way, n }, i) => { if (way) { run = null; return; } if (!run) runs.push((run = [[A.x, A.z]])); const [x, z] = run.at(-1), next = E[(i + 1) % E.length], corner = n !== undefined && cos(next.n - n) < 0.93; if (Math.hypot(B.x - x, B.z - z) > 2.7 || next.way || corner) run.push([B.x, B.z]); });
  for (const r of runs) { parapet(K, r, 0, 1.02); for (const [x, z] of r) { const S = new Kit(); both((q) => slab(S, 0, 0.26, q * 0.27, 0.3, 0.56, 0.03, M.old, { b: 0.01 })); turned(S, [[0.4, 1.16], [0, 1.3]], M.pale, { n: 4, from: PI / 4 }); K.put(S, place(x, 0, z, Math.atan2(x, z))); } } return K;
}

/* ---------- what moves ---------- */
const dummy = new T.Object3D();
// n of one thing in one draw; each says every frame where it is
export function swarm(w, p, K, n, mat, move, shadow = false) {
  const m = new T.InstancedMesh(K.build(), mat, n); m.castShadow = shadow; m.receiveShadow = false; m.frustumCulled = false; m.position.set(p.x, 0, p.z); m.userData.hours = 1; w.g.add(m);
  const go = (t) => { for (let i = 0; i < n; i++) { dummy.position.set(0, 0, 0); dummy.rotation.set(0, 0, 0, 'XYZ'); dummy.scale.setScalar(1); move(dummy, i, t); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); } m.instanceMatrix.needsUpdate = true; };
  go(0); w.anim.push((t, steady) => go(steady ? 0 : t)); return m;
}
// The wheels up the inner face of the piers: [side, z, y, radius]. Those that touch turn against one another
const TRAIN = [-1, 1].flatMap((s) => PIERS.slice(0, 5).flatMap((c, k) => [[5.4, 1.05], [7.75, 1.6], [10.65, 1.5]].map(([y, r], i) => { const o = k === (s < 0 ? 2 : 1) || (k === 1 && s < 0) ? null : [s, START - c + (k === 0 ? -1 : k % 2 ? 1 : -1) * (1.75 + (i % 2) * 0.35), y, r, i % 2 ? 1 : -1]; return o; }))).filter(Boolean).concat([-1].flatMap((s) => [[2.6, 1.05], [4.75, 1.3], [6.95, 1.05], [8.55, 0.72]].map(([y, r], i) => [s, START - PIERS[0] + 1.95, y, r, i % 2 ? 1 : -1, 1])));
// The stones of the road that is not there, and rock that never came down: [x, y, z, size]
const STEPS = [[-2.6, -0.9, -21.6, 1.1], [0.4, -0.5, -22.6, 1.25], [2.9, -1.3, -21.9, 0.9], [-0.9, -2.1, -20.9, 0.8], [-3.6, -1.6, -23.2, 0.7], [1.9, -2.6, -20.7, 0.65]];
const ROCKS = [[-24, 5, -40, 1.1], [-27, -4, -22, 1.6], [-44, 9, -36, 2.0], [34, 1, -30, 1.5], [29, -5, -18, 1.5], [44, 11, -48, 2.2], [-9, 21, -78, 1.0], [-20, 15, -88, 1.8], [24, 3, -84, 1.7], [-60, 4, -60, 3], [62, 6, -62, 3.2], [-30, -9, 6, 1.4]];
export function life(w, p, mat) {
  const wheel = new Kit(); cog(wheel, 1, rich() ? 26 : 16, 0.2, M.bronze, { spokes: rich() ? 6 : 4 }); hoop(wheel, 0.4, 0.44, 0.115, M.gold, { n: rich() ? 24 : 12, b: 0.01 }); turned(wheel, [[0.09, -0.9], [0.09, 0.3]], M.iron, { axis: 'z', n: 10 }); swarm(w, p, wheel, TRAIN.length, mat, (o, i, t) => { const [s, z, y, r, d, yaw] = TRAIN[i]; o.position.set(s * (SIDE - (yaw ? 0 : 1.55) + (z + 48) * SPLAY), UP + y, z); o.rotation.set(0, yaw ? s * SPLAY : s * (SPLAY - Q), (d * t * 0.32) / r, 'YXZ'); o.scale.set(r, r, 1.7); });
  const flag = new Kit(); slab(flag, 0, -0.35, 0, 1.7, 0.6, 1.4, M.ivory, { b: 0.09 }); block(flag, [0, 0.27, 0], [1.6, 0.06, 1.3], M.pale, { b: 0 }); swarm(w, p, flag, STEPS.length, mat, (o, i, t) => { const [x, y, z, k] = STEPS[i]; o.position.set(x, y + 0.16 * sin(t * 0.6 + i * 1.7), z); o.rotation.set(0.12 * sin(i * 3 + t * 0.3), i * 0.7, 0.14 * sin(i * 5 + t * 0.24)); o.scale.setScalar(k); });
  swarm(w, p, boulder(), ROCKS.length, mat, (o, i, t) => { const [x, y, z, k] = ROCKS[i]; o.position.set(x, y + 0.5 * sin(t * 0.25 + i * 2), z); o.rotation.set(0.2 * sin(i * 3), i + t * 0.03, 0.25 * sin(i * 7)); o.scale.setScalar(k); });
  // grass in the joints: thick at the feet of things and along the edge of the rock
  const tuft = new Kit(); for (let i = 0; i < 9; i++) { const a = i * 2.4, l = 0.2 + 0.16 * Math.abs(sin(i * 5)), b = 0.05, X = cos(a), Z = sin(a), q = 0.05 + 0.03 * (i % 3); leaf(tuft, [[X * q - Z * b, 0, Z * q + X * b], [X * q + Z * b, 0, Z * q - X * b], [X * (q + l * 0.55) + Z * 0.012, l, Z * (q + l * 0.55) - X * 0.012], [X * (q + l * 0.55) - Z * 0.012, l, Z * (q + l * 0.55) + X * 0.012]], DYE.leaf); }
  const D = (i, k) => { const v = sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const beds = times(rich() ? 26 : 10, (i) => { const s = i % 2 ? 1 : -1, z = -24 - D(i, 1) * 46, k = i % 4; return k < 2 ? [s * (4.7 - ROAD.half * 0.08 + D(i, 2) * 0.1), 0.06, Math.abs(z + 38) < 9 ? -48 - D(i, 3) * 40 : z] : [s * (SIDE - 3.5 + (z + 48) * SPLAY), UP, z]; }), per = rich() ? 7 : 5;
  const around = times(rich() ? 14 : 8, (i) => { const a = (i / (rich() ? 14 : 8)) * TAU + D(i, 5) * 0.3; return [sin(a) * 18.05, 0, -cos(a) * 18.05]; }), all = beds.concat(around);
  { const m = swarm(w, p, tuft, all.length * per, mat, (o, i) => { const [x, y, z] = all[Math.floor(i / per)]; o.position.set(x + (D(i, 6) - 0.5) * 0.5, y, z + (D(i, 7) - 0.5) * 1.5); o.rotation.set(0, i * 1.7, 0); o.scale.setScalar(0.6 + D(i, 8)); }); w.anim.pop(); m.userData.tuft = 1; }
  // bushes at the feet of the walls and along the far road
  const beds2 = [[-11.2, UP, -25, 0.8], [11.4, UP, -24.2, 1.1], [12.6, UP, -24.4, 0.7], [10.6, UP, -33.6, 0.9], [-10.4, UP, -46, 0.8], [9.6, UP, -44, 1.0], [-4.9, 0, -49, 0.7], [5, 0, -57, 0.9], [-5, 0, -66, 1.0], [5.1, 0, -72, 0.8], [-5, 0, -84, 1.1], [5, 0, -88, 1.2]];
  { const m = swarm(w, p, bush(), beds2.length, mat, (o, i) => { const [x, y, z, k] = beds2[i]; o.position.set(x, y - 0.1, z); o.rotation.set(0, i * 2.1, 0); o.scale.set(k, k * 0.85, k); }, true); w.anim.pop(); m.userData.tuft = 1; }
  // white birds going round the sun
  const bird = new Kit(); both((s) => { leaf(bird, [[0, 0, -0.16], [s * 0.7, 0.16, -0.05], [s * 0.7, 0.16, 0.12], [0, 0, 0.2]], M.iron); leaf(bird, [[s * 0.7, 0.16, -0.05], [s * 1.5, -0.02, 0.2], [s * 1.45, -0.02, 0.26], [s * 0.7, 0.16, 0.12]], M.iron); }); block(bird, [0, 0, 0.08], [0.16, 0.14, 0.8], M.iron, { b: 0.05 });
  swarm(w, p, bird, rich() ? 17 : 9, mat, (o, i, t) => { const near = i % 3 === 0, r = (near ? 17 : 30) + 5 * sin(i * 3.1), a = i * 0.34 + (i % 3) * 2.1 + t * (near ? 0.16 : 0.1); o.position.set((near ? 2 : 12) + sin(a) * r, (near ? 12 : 21) + 2.5 * sin(i * 5.3 + t * 0.2), (near ? -58 : -92) + cos(a) * r * 0.55); o.rotation.set(0, a - Q, 0.35, 'YXZ'); o.scale.set(1, 1 * (0.3 + 1.5 * sin(t * 7 + i * 1.9)), 0.8); });
  // warm air between one row and the next
  if (rich()) for (const [x, y, z, r] of [[25, -4, -36, 12], [-25, -4, -36, 12], [0, 5, -80, 14], [-24, -9, -14, 7], [24, -9, -12, 7], [-13, -7, -27, 7], [13, -7, -27, 7], [-24, -10, 0, 8], [24, -10, -2, 8], [-30, -6, -30, 11], [30, -6, -34, 11], [-9, -8, -44, 8], [9, -8, -44, 8]]) w.halos.push([p.x + x, y, p.z + z, r, 0x4c463a]);
}
