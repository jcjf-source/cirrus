// Where people live by the clock: the arcade of sand (hours.west), the counting house (hours.watch) and Clock Street (hours.east).
import { Kit, place, M as N0, tint, block, slab, courses, plate, turned, ball, sweep, arc, plan, hoop, torus, rod, tube, bar, circle, cog, strip, scroll, vine, rivets, sides, both, times, rich, disc, chain, leaf, hand, PI, TAU, sin, cos } from './carve.js';
import { MOULD, collar, front, arched, figure, panel, plaque, column, finial, balustrade, baluster, bay, face as dialOf, hourglass, drift, ragged, niche, flag } from './parts.js';

import { clockFace, dome } from './town.js';
const M = N0, face = dialOf, { foot, cap, crown } = MOULD;
const moved = (P, x, y) => P.map(([a, b]) => [a + x, b + y]);
export const spike = (K, x, y, z, w, h) => { slab(K, x, y, z, w, h * 0.12, w, M.brass, { b: 0.02 }); turned(K, [[w * 0.62, h * 0.12], [w * 0.5, h * 0.22], [w * 0.3, h * 0.26], [w * 0.42, h * 0.34], [w * 0.1, h * 0.86], [w * 0.16, h * 0.9], [0, h]], M.gold, { n: 8, p: [x, y, z] }); };

/* ---------- 05: a clockmaker's front ---------- */
// stone: the case is of marble under a dome of lead, and its dial has figures
export function clockFront({ stone = false } = {}) {
  const M = stone ? { ...N0, bronze: N0.pale, oak: N0.old, enamel: N0.ivory, brass: N0.brass } : N0, face = stone ? (K, r, p, o) => clockFace(K, r, p, { ...o, heart: r > 1, small: r < 1 }) : dialOf;
  const K = bay({ attic: false, back: false, head: false, straps: false, depth: 13 }), Y = 9.74, H = 3.7, T = Y + H;
  // the upper floor: a wall with a window either side, pilasters at the party walls
  for (const s of [-1, 1]) {
    const w = arched(0.8, 1.75, sides(8, 5));
    plate(K, [[s * 1.6, Y], [s * 3.1, Y], [s * 3.1, T], [s * 1.6, T]], 0.2, 0.62, M.ivory, { holes: [moved(w, s * 2.45, Y + 0.5)], back: false }); plate(K, moved(arched(1.04, 1.99, sides(8, 5)), s * 2.45, Y + 0.38), 0.6, 0.7, M.pale, { holes: [moved(w, s * 2.45, Y + 0.5)], back: false });
    slab(K, s * 2.45, Y + 0.4, 0.05, 1, 2, 0.4, M.slate, { b: 0.01 }); for (const v of [Y + 1.1, Y + 1.65]) block(K, [s * 2.45, v, 0.3], [0.8, 0.05, 0.06], M.brass, { b: 0.01 }); block(K, [s * 2.45, Y + 1.35, 0.3], [0.05, 1.7, 0.06], M.brass, { b: 0.01 }); slab(K, s * 2.45, Y + 0.26, 0.72, 1.2, 0.14, 0.3, M.pale);
    slab(K, s * 3.52, Y, -0.1, 0.96, H, 1.75, M.ivory, { b: 0.02 }); front(K, s * 3.52, Y, 0.78, 0.96, 0.6, foot(0.42, 0.1), M.pale); panel(K, s * 3.52, Y + 0.62, 0.78, 0.64, 2.3, { head: true, t: 0.08 }); front(K, s * 3.52, T - 0.6, 0.78, 0.96, 0.6, cap(0.24, 0.1), M.pale);
    // a wheel that shows past the edge of the case
    cog(K, 0.98, 26, 0.16, M.bronze, { p: [s * 1.78, Y + 2.72, 0.86], spokes: 6 }); cog(K, 0.42, 14, 0.12, M.brass, { p: [s * 2.98, Y + 2.95, 0.84], spokes: 5 });
  }
  slab(K, 0, Y, -0.35, 6.1, H, 1.2, M.wall, { b: 0.02 }); slab(K, 0, 8.15, -1.0, 7.9, 1.6, 0.6, M.wall, { b: 0.02 });
  sweep(K, plan([[-4, 0.8], [4, 0.8]], T - 0.36), crown(0.4, 0.42), M.pale, { hard: true }); slab(K, 0, T - 0.3, -0.15, 8, 0.34, 1.9, M.ivory, { b: 0.02 });
  for (const s of [-1, 1]) { balustrade(K, s < 0 ? -3.45 : 1.75, s < 0 ? -1.75 : 3.45, T + 0.04, 0.86, 0.95, { posts: false }); slab(K, s * 3.68, T + 0.04, 0.86, 0.6, 1.15, 0.6, M.pale); collar(K, s * 3.68, T + 1.0, 0.86, 0.6, 0.6, cap(0.18, 0.1), M.pale); spike(K, s * 3.68, T + 1.19, 0.86, 0.46, 1.5); }
  slab(K, 0, T + 0.04, -1.0, 8, 0.9, 0.24, M.ivory);
  // the case, carried out over the arch on a gilt corbel: winding doors, a glazed belly, the great dial
  const Z = 1.86, W = 3.1, B = Y - 0.62;
  slab(K, 0, B, 1.2, W, T - B + 0.1, 1.2, M.bronze, { b: 0.04 });
  for (const [y, h, d, m] of [[B - 0.12, 0.26, 0.24, M.gold], [B + 0.82, 0.16, 0.16, M.brass], [B + 1.66, 0.14, 0.14, M.gold], [T - 0.32, 0.4, 0.26, M.brass]]) sweep(K, plan([[-W / 2, 0.7], [-W / 2, Z - 0.05], [W / 2, Z - 0.05], [W / 2, 0.7]], y), crown(h, d), m, { hard: true });
  plate(K, [[-1.4, B - 0.12], [1.4, B - 0.12], [0.95, B - 0.52], [0.5, B - 0.82], [-0.5, B - 0.82], [-0.95, B - 0.52]], 0.7, 1.7, M.bronze, { b: 0.05 }); vine(K, -1.3, 1.3, B - 0.3, 1.72, 0.26, M.gold, 7);
  for (let i = 0; i < 6; i++) { const x = -1.22 + i * 0.488; panel(K, x, B + 0.18, Z - 0.06, 0.4, 0.6, { m: M.brass, ground: i === 2 ? M.night : M.oak, t: 0.05, head: true, out: 0.07 }); if (i !== 2) ball(K, [x + 0.08, B + 0.42, Z], 0.03, M.gold, 6); }
  const A = arched(0.6, 0.56, 6); // the glazed belly, with a wheel turning in the middle of it
  for (const x of [-1.05, 1.05]) panel(K, x, B + 1.02, Z - 0.06, 0.78, 0.6, { m: M.brass, ground: M.glow, t: 0.07, head: true, out: 0.06 });
  slab(K, 0, B + 1.0, Z - 0.07, 1.2, 0.64, 0.04, M.night, { b: 0.01 }); cog(K, 0.3, 12, 0.08, M.gold, { p: [0, B + 1.33, Z], spokes: 6 });
  plate(K, [[-1.42, B + 1.8], [1.42, B + 1.8], [1.42, T - 0.34], [-1.42, T - 0.34]], Z - 0.08, Z + 0.02, M.enamel, { back: false }); face(K, 1.24, [0, B + 3.04 + 0.05, Z + 0.06], { hands: [5.05, 1.05] });
  both((s) => { for (const y of [B + 1.98, T - 0.55]) scroll(K, [s * 1.3, y, Z + 0.03], 0.2, 1.1, s > 0 ? 0 : PI, M.gold, { s: s * (y > B + 3 ? -1 : 1), w: 0.05, d: 0.04 }); turned(K, [[0.13, B + 0.16], [0.16, B + 0.24], [0.09, B + 0.34], [0.085, T - 0.6], [0.16, T - 0.45], [0.16, T - 0.36]], M.gold, { n: 10, p: [s * (W / 2 + 0.02), 0, Z] }); spike(K, s * (W / 2 + 0.06), T + 0.08, Z - 0.05, 0.3, 1.25); });
  // the cupola with its lesser dial, under a mansard of slate
  const C = T + 0.08, S = [[-1.05, 1.62], [1.05, 1.62], [1.05, 0.1], [-1.05, 0.1]];
  slab(K, 0, C, 0.86, 2.1, 1.35, 1.52, M.ivory, { b: 0.03 }); plate(K, [[-1.22, C + 1.18], [1.22, C + 1.18], [1.22, C + 1.32], [0, C + 2.05], [-1.22, C + 1.32]], 1.4, 1.8, M.pale, { b: 0.03 }); disc(K, 0.88, 0, 0.3, M.brass, { p: [0, C + 0.88, 1.68], n: 28 }); face(K, 0.8, [0, C + 0.88, 1.86], { hands: [1.9, 5.3], heart: M.pale });
  collar(K, 0, C + 1.22, 0.86, 2.1, 1.52, cap(0.18, 0.14), M.pale);
  if (stone) dome(K, 0, C + 1.36, 0.86, 1.05);
  const roof = stone ? [] : [[1.12, 0.84, 1.4], [0.96, 0.7, 1.75], [0.82, 0.58, 2.15], [0.74, 0.5, 2.5]];
  for (let i = 1; i < roof.length; i++) for (let k = 0; k < 4; k++) { const [a, b] = [roof[i - 1], roof[i]], q = ([w, d, y], j) => [[w, d], [-w, d], [-w, -d], [w, -d]].map(([x, z]) => [x, C + y, 0.86 + z])[(k + j) % 4], P = [q(a, 1), q(a, 0), q(b, 0), q(b, 1)]; leaf(K, P, M.roof); rod(K, q(a, 0), q(b, 0), bar(0.09, 0.09, 0.01), M.brass); }
  if (!stone) slab(K, 0, C + 2.48, 0.86, 1.6, 0.12, 1.12, M.brass); for (const x of [-0.66, 0.66]) for (const z of [0.4, 1.32]) if (stone) spike(K, x * 1.55, C + 1.4, z < 1 ? 0.2 : 1.56, 0.2, 1.3); else spike(K, x, C + 2.6, z, 0.16, 0.84); if (!stone) for (const z of [0.4, 1.32]) block(K, [0, C + 2.86, z], [1.2, 0.05, 0.05], M.brass); if (rich() && !stone) for (let i = 0; i < 7; i++) for (const z of [0.4, 1.32]) block(K, [-0.48 + i * 0.16, C + 2.75, z], [0.035, 0.26, 0.035], M.gold, { b: 0.005 });
  // the service side: pulleys, their weights on long cords, and the hoist doors
  for (const s of [-1, 1]) { const N = new Kit(); cog(N, 0.72, 20, 0.14, M.bronze, { p: [s * 2.2, T - 1.2, 0], spokes: 6 }); K.put(N, place(0, 0, -1.4, PI)); if (!stone) for (const x of [s * 1.6, s * 2.8]) { rod(K, [x, T - 1.2, -1.45], [x, 7.4, -1.45], 0.035, M.iron, 5); slab(K, x, 6.7, -1.45, 0.24, 0.8, 0.24, M.iron); } }
  for (const y of [Y + 0.2, Y + 2.0]) { slab(K, 0, y, -0.98, 1.4, 1.4, 0.12, M.oak); slab(K, 0, y - 0.1, -1.02, 1.7, 0.12, 0.3, M.pale); }
  return K;
}

/* ---------- 02: a bay of the arcade of sand ---------- */
// The gallery on a stepped foundation; a round balcony before it with an hourglass as tall as a house. level: how much time is left in this one
export function sandArcade(level) {
  const K = bay({ depth: 6.1, head: false, back: true, straps: true, holds: 1 }), L = new Kit(), F = 2, Z = -1.7;
  L.put(K, place(0, F, Z));
  // half an arch to either side, broken off in the air
  both((s) => { slab(L, s * 4.55, F, Z, 1.1, 5.24, 1.62, M.ivory, { b: 0.02 }); front(L, s * 4.55, F, Z + 0.81, 1.1, 1.6, foot(0.46, 0.17), M.pale); front(L, s * 4.55, F + 5.02, Z + 0.83, 1.1, 1.6, cap(0.22, 0.2), M.pale); column(L, s * 4.9, F + 1.47, Z + 0.93, 3.05, 0.125);
    slab(L, s * 4.9, F + 1.1, Z + 0.93, 0.36, 0.37, 0.36, M.pale); for (let i = 0; i < 5; i++) { const a0 = i * 0.185, S = new Kit(); sweep(S, arc(3.25, PI - a0 - 0.18, PI - a0, 2, [0, 0, 0]), [[-0.25, -0.76], [0.25, -0.76], [0.25, 0.76], [-0.25, 0.76]], tint(M.ivory, 0.95 + 0.05 * (i % 2))); L.put(S, place(s * 7.95, F + 5, Z, 0, [s, 1, 1])); }
    slab(L, s * 4.4, F + 5.2, Z, 0.8, 6.5, 1.5, M.ivory); ragged(L, s * 4.8, F + 5.24, Z, 6.6, 1.5, s, M.ivory, s + 2); });
  // the terrace, its courses stepping out as they go down
  courses(L, [0, -0.0, -1.55], [12.6, 1.72, 3.5], M.wall, { long: 1.55, high: 0.58 }); slab(L, 0, 1.72, -1.5, 12.9, 0.28, 3.7, M.pale, { b: 0.06 }); front(L, 0, 1.5, 0.2, 12.7, 3.4, cap(0.24, 0.16), M.pale);
  for (const [y, w, d] of [[-1.3, 12.8, 3.9], [-2.6, 13, 4.4], [-8, 12.2, 4.0]]) slab(L, 0, y, -1.6, w, y < -3 ? 5.5 : 1.32, d, M.wall, { b: 0.08 });
  both((s) => { slab(L, s * 5.7, -1, 0.1, 1.2, 2.9, 0.9, M.ivory); front(L, s * 5.7, 1.62, 0.5, 1.2, 0.8, cap(0.26, 0.12), M.pale); balustrade(L, s > 0 ? 3.05 : -6.3, s > 0 ? 6.3 : -3.05, F, 0.16, 0.95); });
  // the balcony: a bowl of stone under a round floor, and a spout that lets the sand out into the foundations
  const c = [0, 0, 0.5], R = 2.85;
  turned(L, [[0.55, -1.1], [0.72, -0.95], [0.62, -0.7], [1.0, -0.2], [1.55, 0.45], [2.25, 1.1], [2.55, 1.36], [2.75, 1.4], [2.75, 1.62], [R + 0.05, 1.72], [R + 0.05, 1.96], [R - 0.03, 2.02], [0, 2.02]], M.ivory, { n: 40, p: c }); turned(L, [[R + 0.02, 1.4], [R + 0.05, 1.5], [R + 0.02, 1.6]], M.brass, { n: 40, p: c });
  const q = baluster(0.63), nb = sides(22, 14); for (let i = 0; i <= nb; i++) { const a = -1.75 + (i / nb) * 3.5; L.put(q, place(c[0] + sin(a) * (R - 0.2), F + 0.16, c[2] + cos(a) * (R - 0.2), a)); }
  for (const [y, w, h, m] of [[F + 0.02, 0.36, 0.15, M.pale], [F + 0.79, 0.4, 0.16, M.pale]]) turned(L, [[R - 0.2 - w / 2, y], [R - 0.2 + w / 2, y], [R - 0.2 + w / 2, y + h - 0.03], [R - 0.23 + w / 2, y + h], [R - 0.17 - w / 2, y + h], [R - 0.2 - w / 2, y + h - 0.03]].concat([[R - 0.2 - w / 2, y]]), m, { n: 30, arc: 3.5, from: -1.75, p: c });
  for (const a of [-1.75, -0.6, 0.6, 1.75]) { const P = new Kit(); slab(P, 0, F, 0, 0.42, 1.0, 0.42, M.pale); slab(P, 0, F + 1, 0, 0.54, 0.1, 0.54, M.pale); L.put(P, place(c[0] + sin(a) * (R - 0.2), 0, c[2] + cos(a) * (R - 0.2), a)); }
  slab(L, 0, -2.2, 0.9, 1.1, 1.2, 0.9, M.ivory); disc(L, 0.32, 0, 0.2, M.pale, { n: 14, p: [0, -1.45, 1.33] }); disc(L, 0.22, 0, 0.22, M.night, { n: 12, p: [0, -1.45, 1.34] }); tube(L, [[0, -1.5, 1.3], [0, -1.58, 1.52], [0, -2.0, 1.62], [0, -3.6, 1.66], [0, -9, 1.68]], 0.11, M.sand, { n: 6 });
  // time itself
  const H = hourglass(7, level); turned(L, [[2.2, 2.0], [2.2, 2.08], [2.1, 2.12], [0, 2.12]], M.old, { n: 28, p: c }); L.put(H.K, place(c[0], F + 0.1, c[2])); const G = new Kit(); G.put(H.G, place(c[0], F + 0.1, c[2]));
  drift(L, 0.9, 1.75, 1.6, 0.9, 0.24, 2); // spilt on the balcony
  // wheels that nobody has stopped, in the shadow behind
  cog(L, 1.25, 26, 0.18, M.bronze, { p: [-2.0, F + 4.1, Z - 1.1] }); cog(L, 0.8, 18, 0.16, M.brass, { p: [2.35, F + 2.7, Z - 1.1], spokes: 5 }); rod(L, [-2.0, F + 4.1, Z - 1.2], [-3.4, F + 4.1, Z - 1.2], 0.09, M.iron); rod(L, [2.35, F + 2.7, Z - 1.2], [3.4, F + 2.7, Z - 1.2], 0.09, M.iron);
  return { K: L, G };
}

/* ---------- 03: the counting house and its scales ---------- */
export const BEAM = { at: [0, 10.5, 1.2], half: 7, swing: 0.08 };
export function countingHouse() {
  const K = new Kit(), F = 2.45, zw = -1.2, n = sides(18, 10);
  slab(K, 0, -7, 0, 17.6, 9.2, 5.7, M.wall, { b: 0.05 }); slab(K, 0, -0.1, 0, 17.9, 0.5, 5.95, M.pale, { b: 0.06 }); slab(K, 0, F - 0.3, 0, 18, 0.3, 6, M.pale, { b: 0.05 });
  sweep(K, plan([[-8.8, -3], [-8.8, 2.86], [8.8, 2.86], [8.8, -3]], F - 0.62), cap(0.34, 0.14), M.pale, { hard: true }); slab(K, 0, F - 0.86, 2.83, 17.7, 0.24, 0.1, M.bronze, { b: 0.01 }); vine(K, -8.7, 8.7, F - 0.74, 2.88, 0.22, M.gold, 26);
  for (const x of [-7.3, -4.4, -1.5, 1.5, 4.4, 7.3]) panel(K, x, 0.52, 2.85, 2.6, 0.98, { t: 0.1 }); for (const x of [-8.75, -5.85, -2.95, 0, 2.95, 5.85, 8.75]) slab(K, x, 0.4, 2.86, 0.3, 1.3, 0.16, M.pale);
  for (const [a, b] of [[-8.75, -4.4], [-4.4, 0], [0, 4.4], [4.4, 8.75]]) balustrade(K, a, b, F, 2.72, 0.95); both((s) => { const S = new Kit(); balustrade(S, 0, 3.4, 0, 0, 0.95, { posts: false }); K.put(S, place(s * 8.75, F, 2.6, PI / 2)); });
  // four piers, a wall of drawers between each pair and a window over it
  for (const x of [-8.35, -2.9, 2.9, 8.35]) {
    slab(K, x, F, -1.9, 1.3, 9.75, 2.2, M.ivory, { b: 0.03 }); const z = zw + 0.4; front(K, x, F, z, 1.3, 2, foot(0.5, 0.18), M.pale); panel(K, x, F + 0.75, z, 0.86, 2.95, { head: true, t: 0.1 }); plaque(K, x, F + 2.4, z + 0.03, 1.0);
    front(K, x, 6.36, z, 1.3, 2, cap(0.16, 0.12), M.pale); front(K, x, 6.52, z, 1.3, 2, [[0, 0], [0.05, 0], [0.05, 0.36], [0, 0.36]], M.bronze); vine(K, x - 0.6, x + 0.6, 6.7, z + 0.07, 0.3, M.gold, 3); front(K, x, 6.88, z, 1.3, 2, cap(0.2, 0.18), M.pale);
    plate(K, [[x - 0.65, 7.08], [x + 0.65, 7.08], [x + 0.65, 9.6], [x - 0.65, 9.6]], z, z + 0.32, M.ivory, { holes: [arched(0.74, 1.95, sides(10, 6)).map(([a, b]) => [a + x, b + 7.3])], back: false }); niche(K, x, 7.3, z + 0.31, 0.72, 1.95, x > 0 ? 1 : 0);
    front(K, x, 9.6, z + 0.2, 1.3, 2, cap(0.3, 0.2), M.pale); front(K, x, 9.46, z + 0.2, 1.3, 2, [[0, 0], [0.05, 0], [0.05, 0.15], [0, 0.15]], M.brass); slab(K, x, 9.9, z - 0.3, 1.2, 2.3, 1, M.ivory); panel(K, x, 10.1, z + 0.2, 0.7, 1.8, { head: true, t: 0.08 });
  }
  const grid = rich() ? [9, 8] : [7, 6];
  for (const [b, x] of [-5.625, 0, 5.625].entries()) {
    slab(K, x, F, -2.2, 4.2, 4.2, 1.0, M.oak, { b: 0.02 }); const [nx, ny] = grid, w = 3.9 / nx, h = 3.75 / ny;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const X = x - 1.95 + (i + 0.5) * w, y = F + 0.2 + (j + 0.5) * h, out = b === 1 && i === nx - 2 && j === 2 ? 0.55 : 0; block(K, [X, y, -1.68 + out / 2], [w - 0.055, h - 0.055, 0.1 + out], tint(M.oak, 0.9 + 0.28 * ((i * 7 + j * 5) % 6) / 5), { b: rich() ? 0.015 : 0 }); turned(K, [[0.045, 0], [0.05, 0.05], [0, 0.08]], M.gold, { n: 5, axis: 'z', p: [X, y, -1.63 + out] }); if (out) for (let k = 0; k < 3; k++) turned(K, [[0.05, 0], [0.05, 0.12], [0.02, 0.17], [0.02, 0.22]], k % 2 ? M.sand : M.pale, { n: 6, p: [X - 0.12 + k * 0.12, y + h * 0.3, -1.3] }); }
    slab(K, x, F, -1.62, 4.15, 0.22, 0.3, M.old); slab(K, x, 6.5, -1.75, 4.2, 0.3, 1.0, M.pale); balustrade(K, x - 2.05, x + 2.05, 6.8, -1.45, 0.9, { posts: false });
    const open = times(n + 1, (i) => { const a = (PI * i) / n; return [x + cos(a) * 2.02, 9.75 + sin(a) * 2.02]; });
    plate(K, [[x - 2.25, 12.2], [x - 2.25, 9.75], ...open.slice().reverse(), [x + 2.25, 9.75], [x + 2.25, 12.2]], -1.9, -0.72, M.ivory, { back: false }); sweep(K, arc(2.14, 0, PI, n, [x, 9.75, -0.72]), [[-0.12, 0], [0.16, 0], [0.16, 0.08], [0.08, 0.16], [-0.12, 0.18]], M.pale); sweep(K, arc(1.99, 0, PI, n, [x, 9.75, -0.7]), [[-0.03, 0], [0.04, 0], [0.04, 0.08], [-0.03, 0.08]], M.brass);
    plate(K, [[x - 0.2, 11.7], [x + 0.2, 11.7], [x + 0.32, 12.3], [x - 0.32, 12.3]], -1.4, -0.42, M.pale); both((s) => cog(K, 0.27, 11, 0.07, M.brass, { p: [x + s * 1.82, 11.8, -0.68], spokes: 4 }));
    if (b !== 1) { slab(K, x, 6.8, -2.4, 4.2, 5.2, 0.14, M.slate); for (const r of [0.95, 1.6]) { sweep(K, arc(r, 0, PI, n, [x, 9.75, -2.3]), bar(0.07, 0.07, 0.01), M.bronze); both((s) => block(K, [x + s * r, 8.3, -2.3], [0.07, 2.9, 0.07], M.bronze, { b: 0 })); } for (const y of [7.9, 9.0]) block(K, [x, y, -2.3], [4, 0.07, 0.07], M.bronze, { b: 0 }); }
    else { rod(K, [0, 10.5, -2.3], [0, 10.5, 1], 0.16, M.iron, 10); both((s) => cog(K, 1.0, 20, 0.18, M.bronze, { p: [s * 1.5, 8.0, -2.35], spokes: 5, back: true })); }
  }
  const run = [[-8.95, -0.72], [8.95, -0.72]]; slab(K, 0, 12.2, -1.85, 17.9, 0.7, 2.25, M.ivory); sweep(K, plan(run, 12.15), [[0, 0], [0.12, 0], [0.12, 0.12], [0.2, 0.2], [0, 0.2]], M.pale, { hard: true }); const nd = rich() ? 56 : 30; for (let i = 0; i < nd; i++) block(K, [-8.9 + ((i + 0.5) * 17.8) / nd, 12.46, -0.6], [0.17, 0.17, 0.22], M.pale, { b: 0 }); sweep(K, plan(run, 12.58), crown(0.3, 0.45), M.pale, { hard: true }); slab(K, 0, 12.86, -1.75, 18, 0.14, 2.45, M.pale, { b: 0.04 });
  for (const x of [-8.35, -2.9, 2.9, 8.35]) slab(K, x, 12.1, -0.62, 1.42, 0.9, 0.5, M.pale, { b: 0.05 });
  // the fulcrum: iron and brass on three steps
  const [, by, bz] = BEAM.at; for (const [y, w] of [[F, 3.2], [F + 0.24, 2.6], [F + 0.48, 2.0]]) slab(K, 0, y, bz, w, 0.25, Math.min(w, 2.9), M.pale, { b: 0.04 });
  turned(K, [[0.95, F + 0.72], [0.95, F + 0.86], [0.8, F + 0.95], [0.68, F + 1.9], [0.8, F + 2.0, M.brass], [0.82, F + 2.14, M.gold], [0.62, F + 2.3, M.brass], [0.5, F + 2.36], [0.36, by - 1.9], [0.52, by - 1.84, M.brass], [0.56, by - 1.66, M.gold], [0.38, by - 1.5, M.brass], [0.5, by - 1.2], [0.6, by - 1.1, M.gold], [0.4, by - 1.0, M.brass]], M.iron, { n: 8, p: [0, 0, bz], from: PI / 8 });
  both((s) => { plate(K, [[-0.32, by - 1.1], [0.32, by - 1.1], [0.46, by - 0.4], [0.36, by], [0.46, by + 0.4], [0.3, by + 0.95], [-0.3, by + 0.95], [-0.46, by + 0.4], [-0.36, by], [-0.46, by - 0.4]], bz + s * 0.42 - 0.08, bz + s * 0.42 + 0.08, M.brass); turned(K, [[0.26, 0], [0.26, 0.1], [0.16, 0.14], [0.1, 0.24], [0, 0.25]], M.gold, { axis: 'z', n: 14, p: [0, by, bz + (s > 0 ? 0.5 : -0.75)] }); });
  slab(K, 0, by + 0.95, bz, 0.8, 0.14, 1.1, M.brass); finial(K, 0, by + 1.09, bz, 1.42);
  return K;
}
export function beam() {
  const K = new Kit(), top = [[0, 0.62], [0.9, 0.52], [2.2, 0.36], [3.8, 0.42], [5.4, 0.3], [6.5, 0.02], [7.1, 0.14], [7.55, 0.42]], low = [[7.6, 0.2], [7.2, -0.14], [6.5, -0.3], [5.2, -0.02], [3.8, 0.02], [2.2, -0.12], [0.9, -0.34], [0, -0.42]];
  const outline = [[0, 0.62], ...top.slice(1), ...low.slice(0, -1), [0, -0.42], ...low.slice(0, -1).reverse().map(([x, y]) => [-x, y]), ...top.slice(1).reverse().map(([x, y]) => [-x, y])];
  plate(K, outline, -0.17, 0.17, M.brass, { back: true, b: 0.05 });
  both((s) => { const I = [[0.75, 0.4], [2.2, 0.24], [3.8, 0.3], [5.2, 0.19], [5.9, 0], [5.2, 0.08], [3.8, 0.13], [2.2, 0], [0.75, -0.2]].map(([x, y]) => [s * x, y]); for (const z of [0.17, -0.19]) plate(K, I, z, z + 0.02, M.iron, { b: 0, back: true }); for (let i = 0; i < 5; i++) scroll(K, [s * (1.1 + i * 0.95), 0.12 + 0.05 * (i % 2), 0.19], 0.13, 1.1, s > 0 ? 0 : PI, M.gold, { w: 0.035, d: 0.03, s: i % 2 ? 1 : -1 }); torus(K, 0.17, 0.05, M.iron, { p: [s * 7, -0.22, 0], n: 14, k: 6 }); });
  turned(K, [[0.5, -0.24], [0.5, 0.24], [0.36, 0.3]], M.gold, { axis: 'z', n: 20 });
  return K;
}
// hangs from the end of the beam
export function pan(load) {
  const K = new Kit(), r = 1.72, y = -5.7;
  torus(K, 0.16, 0.045, M.iron, { p: [0, -0.3, 0], n: 14, k: 5 }); turned(K, [[0.05, -0.42], [0.16, -0.5], [0.2, -0.62], [0.08, -0.74]].reverse(), M.brass, { n: 10 });
  for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; chain(K, [sin(a) * 0.1, -0.66, cos(a) * 0.1], [sin(a) * r * 0.97, y + 0.06, cos(a) * r * 0.97], M.bronze, { r: 0.13, t: 0.03 }); ball(K, [sin(a) * r, y, cos(a) * r], 0.09, M.gold, 8); }
  turned(K, [[0, y - 0.62], [0.5, y - 0.58], [1.1, y - 0.38], [1.55, y - 0.12], [r, y], [r + 0.05, y + 0.05, M.gold], [r - 0.03, y + 0.07, M.gold], [1.5, y - 0.04, M.brass], [1.05, y - 0.28, M.brass], [0.5, y - 0.47, M.brass], [0, y - 0.5, M.brass]], M.bronze, { n: 32 });
  if (load) for (let i = 0; i < 5; i++) { const a = i * 1.3, S = hourglass(0.95 + 0.2 * (i % 2), 0.4, { posts: 3 }); K.put(S.K, place(sin(a) * 0.7 * (i ? 1 : 0), y - 0.44 + (i ? 0.12 : 0), cos(a) * 0.7 * (i ? 1 : 0), a)); }
  return K;
}
