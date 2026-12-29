// What the city keeps at the ends of its dial: the blade at dawn (hours.arrival), the crown of stolen hands (hours.a), the road that is a hand (hours.tide),
// the post that is always late (hours.hunt), three witnesses (hours.clue) and the back of noon (hours.secret).
import { Kit, place, M, tint, block, slab, courses, plate, turned, ball, sweep, arc, ringOf, plan, hoop, torus, rod, tube, bar, circle, cog, strip, scroll, hand, vine, rivets, sides, both, times, rich, disc, chain, PI, TAU, sin, cos, hypot } from './carve.js';
import { MOULD, collar, front, arched, niche, panel, plaque, column, finial, balustrade, baluster, flag, face, hourglass, drift } from './parts.js';

const { foot, cap, crown } = MOULD;
const moved = (P, x, y) => P.map(([a, b]) => [a + x, b + y]);
const octagon = (r, off = PI / 8) => circle(r / cos(PI / 8), 8, [0, 0], off);

/* ---------- 01: the blade at dawn ---------- */
export function dawnBlade() {
  const K = new Kit();
  // the shoe, split where the brass runs down through it
  const shoe = [[-5.9, 0.55], [-5.9, -0.55], [-5.3, -0.85], [1.0, -1.9], [2.4, -2.9], [5.2, -2.9], [5.9, -2.1], [5.9, 2.1], [5.2, 2.9], [2.4, 2.9], [1.0, 1.9], [-5.3, 0.85]], cut = (a, b) => { const o = []; for (let i = 0; i < shoe.length; i++) { const p = shoe[i], q = shoe[(i + 1) % shoe.length], in_ = (v) => v[0] >= a && v[0] <= b; if (in_(p)) o.push(p); for (const x of p[0] < q[0] ? [a, b] : [b, a]) if ((p[0] - x) * (q[0] - x) < 0) o.push([x, p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0])]); } return o; };
  for (const [a, b] of [[-6, -2.0], [-1.0, 6]]) { const P = cut(a, b), grow = (k) => P.map(([x, z]) => [x + (Math.abs(x - a) > 0.01 && Math.abs(x - b) > 0.01 ? Math.sign(x - 1) * k * 0.5 : 0), z + Math.sign(z) * k]); flag(K, grow(0.0), 0.62, 0.98, M.ivory, { b: 0.05 }); flag(K, grow(0.12), 0.32, 0.64, M.pale, { b: 0.05 }); flag(K, grow(0.02), 0, 0.34, M.ivory, { b: 0.03 }); flag(K, grow(0.18), -7, 0.06, M.wall, { b: 0.05 }); }
  slab(K, -1.5, -6, 0, 1.1, 6.9, 1.5, M.bronze); for (const x of [-4.2, 2.6]) both((s) => turned(K, [[0.13, 0.98], [0.13, 1.08], [0.07, 1.1], [0.07, 1.22], [0, 1.23]], M.steel, { n: 6, p: [x, 0, s * (x < 0 ? 0.48 : 0.9)] }));
  // the blade: a frame of brass, sawn right through, with enamel behind the tracery. Nobody knows what struck it
  const big = [[-5.34, 1.0], [-0.05, 1.0], [-0.25, 1.5], [-0.42, 2.3], [-0.3, 3.1], [0.2, 3.85], [1.05, 4.35], [1.75, 4.42], [2.45, 4.12], [2.8, 3.35], [3.12, 3.75], [2.98, 5.0], [2.95, 6.2], [3.35, 7.1], [4.05, 7.75], [4.5, 9.0], [5.6, 9.95], [6.0, 10.8]];
  const slope = (x) => 1.0 + ((x + 5.34) * 9.8) / 11.34, holes = [[[-4.0, 1.42], [-0.72, 1.42], [-0.92, 2.3], [-0.78, 3.3], [-0.35, 4.05], [-0.62, 4.32]], [[0.35, 5.15], [1.0, 4.95], [2.3, 5.95], [2.55, 6.6], [2.55, 7.0]].map(([x, y]) => [x, Math.min(y, slope(x) - 0.42)]), [[1.55, 5.0], [2.55, 4.6], [2.5, 5.55]], [[3.05, 7.3], [3.75, 8.0], [4.15, 8.75]].map(([x, y]) => [x, Math.min(y, slope(x) - 0.4)])];
  holes[3] = [[3.0, 7.55 - 0.1], [3.7, 8.0], [4.12, 8.72]];
  plate(K, big, -0.3, 0.3, M.brass, { holes, b: 0.06 }); for (const H of holes) plate(K, H, -0.1, 0.1, M.enamel, { b: 0 });
  // its upper face, thick and bright, broken in four places
  const U = [cos(0.7126), sin(0.7126)], V = [-U[1], U[0]], at = (l, h = 0) => [-5.34 + U[0] * l + V[0] * h, 1.0 + U[1] * l + V[1] * h];
  for (const [a, b, e] of [[0.25, 2.55, 0.1], [2.72, 5.95, 0], [6.12, 9.6, 0.1], [9.75, 14.85, 0]]) { const w = b > 14 ? 0.1 : 0.46; plate(K, [at(a, -0.12), at(b - 0.12, -0.12), at(b, 0.1), at(b - 0.2 - e, 0.36), at(a + 0.16, 0.36), at(a - 0.04, 0.14)], -0.46, 0.46, M.gold, { b: 0.07 }); }
  for (const l of [2.63, 6.03, 9.68]) { const [x, y] = at(l, 0.02), S = new Kit(); block(S, [0, 0, 0], [0.16, 0.5, 0.84], M.night, { b: 0.03 }); K.put(S, place(x, y, 0, 0, 1, 0, 0.55)); }
  if (rich()) for (const [x, y, a] of [[-3.2, 2.75, 2.2], [-0.9, 4.75, 1.1], [1.5, 6.85, 2.4]]) tube(K, times(6, (i) => [x + cos(a) * i * 0.13 + 0.06 * (i % 2), y - 0.1 - i * 0.12, 0.31]), bar(0.05, 0.02, 0.004), M.night, { up: [0, 0, 1], ends: false });
  // scrollwork on both faces
  for (const z of [0.12, -0.12]) { const S = new Kit(); scroll(S, [-1.15, 2.3, 0], 0.78, 1.7, 0, M.gold, { w: 0.12, d: 0.1 }); scroll(S, [-2.35, 1.85, 0], 0.4, 1.5, PI, M.gold, { w: 0.09, d: 0.08, s: -1 }); scroll(S, [-0.7, 3.75, 0], 0.32, 1.3, PI / 2, M.gold, { w: 0.08, d: 0.08 }); scroll(S, [-3.1, 1.6, 0], 0.16, 1.2, PI, M.gold, { w: 0.06, d: 0.06, s: -1 }); scroll(S, [2.4, 5.1, 0], 0.24, 1.3, 0, M.gold, { w: 0.07, d: 0.07 }); for (const r of [2.2, 2.7]) sweep(S, arc(r, 0.62, 0.98, 6, [0.1, 3.9, 0]), bar(0.05, 0.07, 0.01), M.gold); K.put(S, place(0, 0, z, 0, [1, 1, z > 0 ? 1 : -1])); }
  // the piece it broke from still stands on the shoe
  plate(K, [[1.55, 1.0], [5.2, 1.0], [4.5, 1.35], [3.85, 1.95], [3.4, 2.75], [3.25, 3.15], [2.98, 2.95], [2.75, 3.12], [2.6, 2.4], [2.2, 1.6]], -0.42, 0.42, M.brass, { holes: [[[2.75, 1.35], [3.95, 1.35], [3.35, 1.85], [3.05, 2.4]]], b: 0.06 }); plate(K, [[2.75, 1.35], [3.95, 1.35], [3.35, 1.85], [3.05, 2.4]], -0.12, 0.12, M.enamel, { b: 0 }); slab(K, 3.4, 0.96, 0, 3.9, 0.12, 1.1, M.bronze); slab(K, -3.1, 0.96, 0, 5.0, 0.1, 0.86, M.bronze);
  // two struts take the weight from the axle to the wide end of the stone, and a cross hand is run through everything
  const c = [0.05, 4.95, 0]; both((s) => { const b = [2.9, 1.15, s * 2.35], a = [c[0] + 0.1, c[1], s * 0.55]; rod(K, a, b, 0.1, M.iron, 8); for (const t of [0.18, 0.62]) { const p = a.map((v, i) => v + (b[i] - v) * t), q = a.map((v, i) => v + (b[i] - v) * (t + 0.09)); rod(K, p, q, 0.16, M.brass, 8); } ball(K, b, 0.24, M.brass, 10); slab(K, b[0], 0.96, b[2], 0.7, 0.14, 0.6, M.bronze); });
  rod(K, [c[0], c[1], -2.5], [c[0], c[1], 2.5], 0.09, M.iron, 8); both((s) => { ball(K, [c[0], c[1], s * 2.45], 0.15, M.gold, 8); turned(K, [[0.36, -0.12], [0.36, 0.12], [0.2, 0.2]], M.brass, { axis: 'z', n: 14, p: [c[0], c[1], s * 0.5] }); });
  const D = [-0.62, 0.785]; rod(K, [c[0] - D[0] * 2.2, c[1] - D[1] * 2.2, 0.52], [c[0] + D[0] * 3.3, c[1] + D[1] * 3.3, 0.52], bar(0.2, 0.14, 0.03), M.bronze); { const S = new Kit(); turned(S, [[0.2, 0], [0.24, 0.1], [0, 0.7]], M.gold, { n: 6 }); K.put(S, place(c[0] + D[0] * 3.3, c[1] + D[1] * 3.3, 0.52, 0, 1, 0, 0.67)); }
  return K;
}
export const DAWN = [0.05, 4.95, 0]; // where its rings turn

/* ---------- 04: the crown of stolen hands ---------- */
// A hand like a spear: a long root, a pierced head, a point. kind 0 plain, 1 with a lattice
function spear(K, l, w, m, kind = 0) {
  const e = l * 0.6, d = 0.2;
  plate(K, [[-w * 0.2, 0], [w * 0.2, 0], [w * 0.32, e - w * 1.5], [w * 0.9, e], [w * 0.36, e + w * 1.3], [w * 0.62, e + w * 1.7], [0, l], [-w * 0.62, e + w * 1.7], [-w * 0.36, e + w * 1.3], [-w * 0.9, e], [-w * 0.32, e - w * 1.5]], -d / 2, d / 2, m, { holes: [[[0, e - w * 0.95], [w * 0.52, e], [0, e + w * 0.8], [-w * 0.52, e]]], b: 0.05 });
  if (kind) for (const [y, k] of [[e - w * 2.9, 0.85], [e - w * 1.4, 0.6]]) plate(K, [[0, y - w * k * 1.5], [w * k, y], [0, y + w * k * 1.5], [-w * k, y]], -d * 0.8, d * 0.8, m, { holes: [[[0, y - w * k * 0.9], [w * k * 0.6, y], [0, y + w * k * 0.9], [-w * k * 0.6, y]]], b: 0.04 });
  turned(K, [[w * 0.5, l * 0.3], [w * 0.62, l * 0.32], [w * 0.5, l * 0.34]], m, { n: 8 });
}
export const CROWN = { hub: [0, 4.4, -2.1], glass: [0, 2.0, 0.2, 0.93] };
export function debtCrown(own = true) {
  const K = new Kit(), G = new Kit(), [, cy, cz] = CROWN.hub;
  // the dais, half a bowl of steps
  const S = new Kit(); for (let i = 0; i < 5; i++) turned(S, [[5.35 - i * 0.42, i * 0.4 - (i ? 0.05 : 7)], [5.35 - i * 0.42, i * 0.4 + 0.31], [5.39 - i * 0.42, i * 0.4 + 0.33], [5.39 - i * 0.42, i * 0.4 + 0.38], [5.36 - i * 0.42, i * 0.4 + 0.4], [4.5 - i * 0.42, i * 0.4 + 0.4]], M.ivory, { n: 44, arc: PI, from: -PI / 2 }); turned(S, [[3.7, 2.0], [0, 2.0]], M.pale, { n: 44, arc: PI, from: -PI / 2 }); turned(S, [[3.45, 2.012], [3.36, 2.012]], M.gold, { n: 44, arc: PI, from: -PI / 2 }); K.put(S, place(0, 0, -1.4, 0, [1.42, 1, 1]));
  slab(K, 0, -7, -2.4, 15.2, 9, 2.4, M.wall); slab(K, 0, 1.86, -2.3, 12, 0.16, 2.3, M.pale);
  both((s) => { const x = s * 7.1; slab(K, x, -7, -2.0, 2.9, 7.1, 2.8, M.wall); slab(K, x, 0, -2.0, 2.4, 3.3, 2.3, M.ivory, { b: 0.04 }); collar(K, x, 0, -2.0, 2.4, 2.3, foot(0.5, 0.2), M.pale); collar(K, x, 3.05, -2.0, 2.4, 2.3, crown(0.4, 0.26), M.pale); slab(K, x, 3.4, -2.0, 2.7, 0.14, 2.6, M.pale); panel(K, x, 0.72, -0.85, 1.7, 2.05, { t: 0.13 }); plaque(K, x, 1.75, -0.81, 1.3); });
  // a throne without a sitter: two arms, a high back
  both((s) => { const x = s * 2.35; slab(K, x, 2.0, -0.35, 0.8, 1.7, 3.1, M.ivory, { b: 0.05 }); slab(K, x, 3.7, -0.35, 1.0, 0.2, 3.3, M.pale, { b: 0.05 }); panel(K, x, 2.25, 1.2, 0.56, 1.25, { t: 0.08 }); slab(K, x, 2.0, -1.55, 0.95, 6.3, 0.8, M.ivory, { b: 0.05 }); collar(K, x, 8.15, -1.55, 0.95, 0.8, cap(0.24, 0.14), M.pale); panel(K, x, 4.2, -1.15, 0.62, 3.6, { t: 0.09 }); ball(K, [x, 8.75, -1.55], 0.32, M.gold, 12); scroll(K, [x + s * 0.46, 3.3, 1.22], 0.34, 1.4, s > 0 ? 0 : PI, M.gold, { s: s, w: 0.08 }); });
  plate(K, [[-1.95, 2], [1.95, 2], [1.95, 8.3], [1.4, 8.45], [0.8, 8.95], [0, 9.2], [-0.8, 8.95], [-1.4, 8.45], [-1.95, 8.3]], -1.85, -1.35, M.marble, { b: 0.06 }); slab(K, 0, 2, -0.6, 3.9, 0.24, 1.4, M.pale);
  if (own) { const H = hourglass(6.4, 0.22, { broken: true }); K.put(H.K, place(0, 2.02, 0.35)); G.put(H.G, place(0, 2.02, 0.35)); drift(K, 0.9, 1.7, 2.6, 1.6, 0, 1); { const D = new Kit(); drift(D, 0, 0, 2.7, 1.8, 0.75, 3); K.put(D, place(0.85, 2.0, 1.35)); } }
  // the crown itself: an iron frame, a hoop of brass, and thirteen hands wrenched off thirteen faces
  hoop(K, 4.75, 5.35, 0.16, M.iron, { p: [0, cy, cz - 0.55], a0: -0.12, a1: PI + 0.12, n: 40, b: 0.05 }); hoop(K, 6.25, 6.62, 0.2, M.brass, { p: [0, cy, cz], a0: -0.16, a1: PI + 0.16, n: 48, b: 0.06 }); hoop(K, 2.9, 3.3, 0.14, M.iron, { p: [0, cy, cz - 0.5], a0: -0.2, a1: PI + 0.2, n: 28, b: 0.04 }); rivets(K, times(20, (i) => { const a = (PI * (i + 0.5)) / 20; return [cos(a) * 5.05, cy + sin(a) * 5.05, cz - 0.39]; }), 0.09, M.steel);
  const L = [11.4, 7.6, 9.8, 7.3, 9.2, 7.5, 9.1]; for (let i = -6; i <= 6; i++) { const k = Math.abs(i), a = (i * PI) / 12.4, H = new Kit(), l = L[k] - 1.6; if (i === 3) continue; spear(H, l, k === 0 ? 0.95 : k % 2 ? 0.42 : 0.62, k % 2 ? M.brass : M.gold, k === 0 ? 1 : 0); K.put(H, place(sin(a) * 1.6, cy + cos(a) * 1.6, cz + 0.12 + (k % 2) * 0.1, 0, 1, 0, -a)); block(K, [sin(a) * 5.05, cy + cos(a) * 5.05, cz - 0.2], [0.42, 0.42, 0.5], M.iron, { b: 0.06 }); }
  { // one has snapped: its stump, its clamp, and the point that did not fall far
    const a = (3 * PI) / 12.4, H = new Kit(); plate(H, [[-0.12, 0], [0.12, 0], [0.24, 4.6], [0.36, 4.9], [0.06, 5.2], [0.02, 4.8], [-0.22, 5.4], [-0.2, 4.4]], -0.1, 0.1, M.brass, { b: 0.04 }); block(H, [0, 3.45, 0], [0.86, 0.5, 0.5], M.iron, { b: 0.07 }); both((s) => turned(H, [[0.12, 0], [0.12, 0.12], [0, 0.14]], M.steel, { n: 6, axis: 'z', p: [s * 0.27, 3.45, 0.25] })); K.put(H, place(sin(a) * 1.6, cy + cos(a) * 1.6, cz + 0.2, 0, 1, 0, -a)); const N = new Kit(); plate(N, [[-0.25, 0], [0.1, 0.25], [0.35, 0.05], [0.4, 0.8], [0, 2.4], [-0.4, 0.8]], -0.1, 0.1, M.brass, { b: 0.05 }); K.put(N, place(6.2, 3.62, -1.2, 0.5, 1, 1.35, 0.4)); }
  // wheels at its feet; behind, the engine that turns nothing now
  both((s) => { cog(K, 1.25, 26, 0.24, M.bronze, { p: [s * 4.35, 3.3, cz + 0.55], spokes: 6 }); cog(K, 0.62, 16, 0.18, M.brass, { p: [s * 3.35, 8.45, cz - 0.05], spokes: 5 }); rod(K, [s * 1.3, 0.2, -3.9], [0, cy + 0.6, -3.2], bar(0.36, 0.36), M.iron); rod(K, [s * 2.1, cy - 0.2, -3.5], [s * 2.1, 2.0, -3.5], 0.05, M.iron, 6); slab(K, s * 2.1, 1.0, -3.5, 0.8, 1.0, 0.6, M.iron); }); cog(K, 1.55, 30, 0.25, M.bronze, { p: [0, cy + 0.4, -3.1], back: true }); rod(K, [-2.4, cy, -3.5], [2.4, cy, -3.5], bar(0.24, 0.24), M.iron); slab(K, 0, -2, -3.7, 5.6, 2.2, 0.6, M.iron);
  return { K, G };
}
// one of the glasses that still run, on its plinth outside the rail
export function paidGlass(level) { const K = new Kit(), G = new Kit(), H = hourglass(4.4, level); slab(K, 0, -7, 0, 2.7, 7.2, 2.7, M.wall); slab(K, 0, 0, 0, 2.3, 1.1, 2.3, M.ivory, { b: 0.04 }); collar(K, 0, 0, 0, 2.3, 2.3, foot(0.36, 0.16), M.pale); collar(K, 0, 0.92, 0, 2.3, 2.3, cap(0.24, 0.16), M.pale); slab(K, 0, 1.08, 0, 2.5, 0.12, 2.5, M.pale); panel(K, 0, 0.4, 1.15, 1.6, 0.5, { t: 0.09 }); K.put(H.K, place(0, 1.2, 0)); G.put(H.G, place(0, 1.2, 0)); return { K, G }; }

/* ---------- 06: the road that is a hand ---------- */
// Runs along z, `long` metres; the way across it is 13.8 wide and lies level with the floor. Everything else is beside the road, or under it
export const ROAD = { half: 6.9, cheek: 2.1, weight: [0, -1.6, 0, 1.25] };
function lattice(K, z0, z1, x, y, h) { // a brass parapet of long hexagons with a lozenge in each
  const w = z1 - z0, n = Math.max(1, Math.round(w / 1.25)), q = w / n, S = new Kit();
  for (const v of [0.05, h - 0.05]) block(S, [w / 2, v, 0], [w, 0.09, 0.14], M.brass, { b: 0.02 });
  for (let i = 0; i < n; i++) { const a = (i + 0.5) * q, r = [[-q / 2, h / 2], [-q * 0.26, h - 0.1], [q * 0.26, h - 0.1], [q / 2, h / 2], [q * 0.26, 0.1], [-q * 0.26, 0.1]]; r.forEach((p, k) => { const o = r[(k + 1) % 6]; rod(S, [a + p[0], p[1], 0], [a + o[0], o[1], 0], bar(0.07, 0.07, 0.012), M.bronze); }); plate(S, [[a - q * 0.2, h / 2], [a, 0.17], [a + q * 0.2, h / 2], [a, h - 0.17]], -0.05, 0.05, M.gold, { b: 0.02 }); }
  K.put(S, place(x, y, z1, PI / 2));
}
export function handBridge(long = 8) {
  const K = new Kit(), h = long / 2, [r, c] = [ROAD.half, ROAD.cheek], n = sides(20, 12), low = -12.45;
  both((s) => {
    const x = s * (r + c / 2);
    // the cheek: a string course with a gilt band, posts, and brass between them
    slab(K, x - s * 0.1, -0.95, 0, c - 0.2, 0.95, long, M.ivory, { b: 0.03 }); slab(K, x, 0.0, 0, c, 0.16, long + 0.02, M.pale, { b: 0.04 }); for (const [y, o, m] of [[-0.3, cap(0.3, 0.2), M.pale], [-0.62, [[0, 0], [0.05, 0], [0.05, 0.3], [0, 0.3]], M.bronze], [-0.95, cap(0.3, 0.14), M.pale]]) { const S = new Kit(); sweep(S, plan([[-h, 0], [h, 0]], y), o, m, { hard: true }); K.put(S, place(s * (r + c - 0.2), 0, 0, (s * PI) / 2)); }
    { const S = new Kit(); vine(S, -h, h, -0.47, 0.06, 0.24, M.gold, Math.round(long / 0.7)); K.put(S, place(s * (r + c - 0.2), 0, 0, (s * PI) / 2)); }
    const bow = 1.9, px = s * (r + 0.62), posts = [-h + 0.3, -bow - 0.2, bow + 0.2, h - 0.3]; for (const z of posts) { slab(K, px, 0.16, z, 0.62, 0.92, 0.62, M.ivory, { b: 0.03 }); collar(K, px, 0.98, z, 0.62, 0.62, cap(0.18, 0.1), M.pale); slab(K, px, 1.14, z, 0.8, 0.1, 0.8, M.pale); }
    for (const [a, b] of [[posts[0] + 0.31, posts[1] - 0.31], [posts[2] + 0.31, posts[3] - 0.31]]) if (b - a > 0.4) { lattice(K, a, b, px, 0.18, 0.72); slab(K, px, 0.9, (a + b) / 2, 0.42, 0.14, b - a, M.pale, { b: 0.04 }); }
    // the bow in the middle, where one can stand and look down
    const R = 2.35, q = baluster(0.6), k = sides(11, 7), A = 0.94; for (let i = 0; i <= k; i++) { const a = s * (PI / 2) + (-A + (2 * A * i) / k); K.put(q, place(s * (r - 0.75) + sin(a) * R, 0.16, cos(a) * R, a)); } turned(K, [[R - 0.18, 0.76], [R + 0.18, 0.76], [R + 0.2, 0.9], [R - 0.2, 0.9], [R - 0.18, 0.76]], M.pale, { n: 18, arc: 2 * A, from: s * (PI / 2) - A, p: [s * (r - 0.75), 0, 0] }); turned(K, [[0.8, -1.6], [1.6, -0.9], [2.2, -0.4], [2.62, -0.2], [2.66, 0.02], [2.6, 0.17], [0.95, 0.17]], M.pale, { n: 18, arc: 2 * A, from: s * (PI / 2) - A, p: [s * (r - 0.75), 0, 0] });
    // legs, and the arch between them that shows from outside
    for (const e of [-1, 1]) { const z = e * (h - 0.95); slab(K, x - s * 0.05, low + 2.6, z, c - 0.3, 10.9, 1.7, M.ivory, { b: 0.04 }); slab(K, x, low, z, c + 0.25, 2.5, 2.1, M.wall, { b: 0.07 }); collar(K, x, low + 2.4, z, c, 1.85, cap(0.3, 0.16), M.pale); collar(K, x - s * 0.05, -4.9, z, c - 0.3, 1.7, cap(0.32, 0.18), M.pale); }
    const span = h - 1.8, S = new Kit(); if (span > 1) { plate(S, [[-h + 0.1, -0.95], [-h + 0.1, -4.6], ...times(n + 1, (i) => { const a = PI - (PI * i) / n; return [cos(a) * span, -4.6 + sin(a) * Math.min(3.1, span)]; }), [h - 0.1, -4.6], [h - 0.1, -0.95]], -0.7, 0.7, M.ivory, { b: 0.03 }); sweep(S, arc(span + 0.12, 0, PI, n, [0, -4.6, 0.72], Math.min(3.1, span) / span), [[-0.14, 0], [0.24, 0], [0.24, 0.1], [-0.14, 0.16]], M.pale); K.put(S, place(x - s * 0.05, 0, 0, (s * PI) / 2)); }
  });
  // ten metres open across the road, at either end, where the weight can be seen
  for (const z of [-h + 0.75, h - 0.75]) { const o = times(n + 1, (i) => { const a = PI - (PI * i) / n; return [cos(a) * 5, -5.4 + sin(a) * 4.3]; }); plate(K, [[-7.2, -0.62], [-7.2, low + 1], [-5, low + 1], ...o, [5, low + 1], [7.2, low + 1], [7.2, -0.62]], z - 0.65, z + 0.65, M.ivory, { b: 0.03 }); for (const e of [-1, 1]) { const S = new Kit(); sweep(S, arc(5.2, 0, PI, n, [0, -5.4, 0.66], 4.5 / 5.2), [[-0.2, 0], [0.3, 0], [0.3, 0.12], [-0.2, 0.18]], M.pale); K.put(S, place(0, 0, z, e > 0 ? 0 : PI)); } plate(K, [[-0.5, -1.3], [0.5, -1.3], [0.66, -0.4], [-0.66, -0.4]], z - 0.85, z + 0.85, M.pale); }
  slab(K, 0, -0.62, 0, 14.2, 0.5, long, M.old); for (const x of [-1.1, 1.1]) block(K, [x, -1.25, 0], [0.4, 0.8, long - 1], M.iron); cog(K, 0.85, 20, 0.2, M.bronze, { p: [0, -1.55, 1.0], back: true });
  // inlaid in the road, flush: the hand itself, its pivot, and the dark borders of the way
  const y = 0.012, top = 0.034, put = (P, m) => flag(K, P, y - 0.02, top, m, { b: 0.006 }), rect = (a, b, u, v) => [[a, u], [b, u], [b, v], [a, v]];
  both((s) => { put(rect(s * 6.1, s * 6.75, -h, h), M.enamel); for (const x of [6.03, 6.8]) put(rect(s * (x - 0.05), s * (x + 0.05), -h, h), M.gold); const m = Math.round(long / 0.65); for (let i = 0; i < m; i++) { const a = -h + ((i + 0.5) * long) / m, q = long / m / 2; for (const d of [1, -1]) flag(K, [[s * 6.1, a - q * d], [s * 6.14, a - q * d - 0.03], [s * 6.75, a + q * d], [s * 6.71, a + q * d + 0.03]], y, top + 0.006, M.brass, { b: 0 }); } });
  { const l = 1.5 + h - 0.15, at = (P) => P.map(([u, v]) => [u, 1.5 - v]), e = l * 0.52, t = l * 0.72; put(at([[-0.34, 0], [0.34, 0], [0.24, e - 0.85], [-0.24, e - 0.85]]), M.brass); turned(K, [[1.0, 0.03], [0.98, top + 0.012], [0.58, top + 0.012], [0.56, 0.03]], M.brass, { n: 32, p: [0, 0, 1.5 - e] }); put(at([[-0.22, e + 0.9], [0.22, e + 0.9], [0.3, t], [1.15, t - 0.12], [0, l], [-1.15, t - 0.12], [-0.3, t]]), M.brass); put(at([[-0.26, 0], [0.26, 0], [0.4, 0.95 - h], [0.78, 1.55 - h], [0, 1.3 - h], [-0.78, 1.55 - h], [-0.4, 0.95 - h]]), M.brass); for (const [r, m, u] of [[0.86, M.brass, 0.012], [0.5, M.gold, 0.02], [0.22, M.night, 0.028]]) turned(K, [[r, 0.03], [r - 0.02, top + u], [0, top + u]], m, { n: 28, p: [0, 0, 1.5] }); }
  for (const [a, b, m] of [[2.0, 2.1, M.gold], [2.1, 2.62, M.enamel], [2.62, 2.74, M.gold]]) turned(K, [[b, 0.03], [a, 0.03]], m, { n: 44, p: [0, 0, 1.5] }); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU, S = new Kit(); block(S, [0, 0.022, 1.45], [0.09, 0.03, 1.1], M.gold, { b: 0 }); K.put(S, place(0, 0, 1.5, a)); }
  return K;
}

/* ---------- 10: the post that is always late ---------- */
export const WING = { at: [1.25, 5.45, -1.55], swing: 0.1 };
export function dispatchPost() {
  const K = new Kit(), P = [[-2.95, -1.9], [2.95, -1.9], [2.95, 0.25], [1.75, 1.35], [-1.75, 1.35], [-2.95, 0.25]], wide = (k) => P.map(([x, z]) => [x * (1 + k / 3), z + Math.sign(z) * k]);
  flag(K, wide(0.95), -6, 0.05, M.wall, { b: 0.06 }); flag(K, wide(0.9), 0, 0.17, M.pale); flag(K, wide(0.55), 0.15, 0.35, M.ivory); const F = 0.35, T = 4.35;
  flag(K, [[-2.6, -1.6], [2.6, -1.6], [2.6, 0], [2.45, 0.18], [-2.45, 0.18], [-2.6, 0]], F, T, M.slate); flag(K, wide(0.1), T - 0.12, T + 0.05, M.pale);
  // each face: a counter below, an opening above
  const side = [[P[4], P[3], 0], [P[3], P[2], 1], [P[5], P[4], 1], [P[2], P[1], 2], [P[0], P[5], 2], [P[1], P[0], 3]];
  for (const [a, b, kind] of side) {
    const w = hypot(b[0] - a[0], b[1] - a[1]), S = new Kit(), yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]), o = arched(kind ? w - 0.62 : w - 0.8, kind ? 2.35 : 2.4, sides(12, 7));
    if (kind === 3) courses(S, [0, F, -0.12], [w, T - F, 0.3], M.wall, { long: 1.1, high: 0.5 });
    else { slab(S, 0, F, -0.05, w, 1.05, 0.34, M.ivory); plate(S, [[-w / 2, F + 1.05], [w / 2, F + 1.05], [w / 2, T], [-w / 2, T]], -0.2, 0.1, M.ivory, { holes: [moved(kind ? o : o.map(([x, y]) => [x, y > 1.2 ? 1.2 + (y - 1.2) * 0.78 : y]), 0, F + 1.12)], back: false }); const m = kind ? 1 : 3; for (let i = 0; i < m; i++) panel(S, -w / 2 + ((i + 0.5) * w) / m, F + 0.22, 0.12, w / m - 0.24, 0.62, { t: 0.08 }); front(S, 0, F, 0.12, w, 0.2, foot(0.2, 0.06), M.pale); }
    if (kind === 1 || kind === 2) for (let i = 0; i < 13; i++) block(S, [0, F + 1.2 + i * 0.175, -0.13], [w - 0.5, 0.15, 0.07], M.slate, { b: 0.03 });
    if (kind === 0) { // the pigeonholes, and the counter
      slab(S, 0, F + 1.1, -0.95, w - 0.4, 2.4, 0.1, M.oak); const nx = 8, ny = 6, W = w - 0.7; for (let i = 0; i <= nx; i++) slab(S, -W / 2 + (i * W) / nx, F + 1.1, -0.72, 0.05, 2.3, 0.4, M.oak, { b: 0 }); for (let j = 0; j <= ny; j++) block(S, [0, F + 1.14 + (j * 2.2) / ny, -0.72], [W, 0.05, 0.4], M.oak, { b: 0 }); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if ((i * 5 + j * 3) % 4) block(S, [-W / 2 + ((i + 0.5) * W) / nx, F + 1.28 + (j * 2.2) / ny, -0.66], [W / nx - 0.12, 0.2, 0.26], (i + j * 2) % 5 ? M.paper : M.wax, { b: 0 });
      slab(S, 0, F + 1.05, 0.28, w + 0.24, 0.1, 0.95, M.oak, { b: 0.03 }); for (const [x, s] of [[-1.1, 0.34], [0.95, 0.28], [1.3, 0.22]]) parcel(S, x, F + 1.15, 0.3, s * 1.3, s, s); for (const s of [-1, 1]) slab(S, s * (w / 2 - 0.35), F + 0.3, 0.45, 0.22, 0.76, 0.5, M.pale); }
    slab(S, 0, T, -0.05, w, 0.1, 0.42, M.pale); slab(S, 0, T + 0.1, -0.08, w, 0.5, 0.24, M.ivory); if (kind < 3) for (let i = 0; i < (kind ? 2 : 4); i++) { const x = kind ? (i - 0.5) * 0.62 : [-1.35, -1.0, 1.0, 1.35][i]; if (Math.abs(x) < w / 2 - 0.2) cog(S, 0.2, 9, 0.06, M.brass, { p: [x, T + 0.35, 0.06], spokes: 4 }); } slab(S, 0, T + 0.6, -0.08, w + 0.06, 0.12, 0.42, M.pale);
    K.put(S, place((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yaw));
  }
  for (const [x, z] of P) { slab(K, x, F, z, 0.5, T - F, 0.5, M.ivory, { b: 0.05 }); collar(K, x, F, z, 0.5, 0.5, foot(0.3, 0.08), M.pale); collar(K, x, F + 1.0, z, 0.5, 0.5, cap(0.14, 0.07), M.pale); collar(K, x, T - 0.28, z, 0.5, 0.5, cap(0.28, 0.13), M.pale); slab(K, x, T, z, 0.52, 0.78, 0.52, M.ivory, { b: 0.04 }); slab(K, x, T + 0.78, z, 0.64, 0.1, 0.64, M.pale); ball(K, [x, T + 1.08, z], 0.21, M.pale, 10); }
  // the clock on its curved gable
  plate(K, [[-1.35, T + 0.1], [1.35, T + 0.1], [1.3, T + 0.75], [0.98, T + 0.95], [0.85, T + 1.25], [0.5, T + 1.55], [0, T + 1.66], [-0.5, T + 1.55], [-0.85, T + 1.25], [-0.98, T + 0.95], [-1.3, T + 0.75]], 1.2, 1.55, M.pale, { b: 0.05 }); face(K, 0.72, [0, T + 0.82, 1.6], { hands: [1.9, 5.0], heart: M.pale });
  both((s) => { tube(K, [[s * 1.6, 3.4, 1.6], [s * 1.6, 3.65, 1.75], [s * 1.6, 3.55, 1.98]], 0.035, M.bronze); turned(K, [[0.05, 3.0], [0.13, 3.04], [0.16, 3.4], [0.2, 3.42], [0.04, 3.56]], M.bronze, { n: 6, p: [s * 1.6, 0, 1.98] }); turned(K, [[0.1, 3.06], [0.125, 3.38]], M.glow, { n: 6, p: [s * 1.6, 0, 1.98] }); });
  // what came yesterday, and the day before
  for (const [x, z, s, y] of [[-1.7, -0.9, 0.95, 0], [-0.6, -0.7, 1.1, 0], [0.75, -0.8, 1.0, 0], [1.9, -0.9, 0.85, 0], [-0.1, 0.35, 0.7, 0], [-2.1, 0.1, 0.6, 0], [2.0, 0.15, 0.62, 0], [-0.75, -0.8, 0.8, 0.86], [0.95, -0.75, 0.75, 0.78], [-1.7, -0.95, 0.5, 0.74], [0.1, -0.85, 0.6, 0.86]]) parcel(K, x, T + 0.06 + y, z, s * 1.12, s * 0.78, s * 0.9, x * 7.7);
  // the engine on its back, the chute that feeds the counter
  slab(K, 0, T - 0.2, -2.15, 2.9, 0.16, 0.5, M.bronze); rod(K, [-1.4, 5.0, -2.2], [1.4, 5.0, -2.2], 0.12, M.iron, 10); turned(K, [[0.32, -0.6], [0.32, 0.6]], M.brass, { axis: 'x', n: 16, p: [0, 5.0, -2.2] }); { const S = new Kit(); cog(S, 0.62, 20, 0.12, M.bronze, { spokes: 6 }); cog(S, 0.32, 11, 0.12, M.brass, { p: [0.86, 0.1, 0], spokes: 4 }); K.put(S, place(0.55, 3.6, -2.16, PI)); }
  both((s) => { rod(K, [s * 1.25, 5.0, -2.2], [s * WING.at[0], WING.at[1], WING.at[2]], bar(0.18, 0.18), M.steel); chain(K, [s * 3.0, 4.6, -1.0], [s * 4.2, 5.4, -1.45], M.bronze, { r: 0.07, t: 0.018, sag: 0.35 }); bell(K, s * 3.32, 4.25, -1.1, 0.22); });
  return K;
}
function parcel(K, x, y, z, w, h, d, yaw = 0) { const S = new Kit(); slab(S, 0, 0, 0, w, h, d, (Math.round(yaw * 3) & 3) === 1 ? M.oak : M.paper, { b: 0.025 }); for (const [a, b] of [[0.05, d + 0.02], [w + 0.02, 0.05]]) slab(S, 0, -0.005, 0, a, h + 0.018, b, M.wax, { b: 0 }); if (w > 0.5) { turned(S, [[0.08, 0], [0.09, 0.03], [0, 0.035]], M.wax, { n: 7, axis: 'z', p: [0, h * 0.55, d / 2 + 0.01] }); } K.put(S, place(x, y, z, sin(yaw) * 0.45)); }
function bell(K, x, y, z, r) { turned(K, [[0, r * 1.7], [r * 0.3, r * 1.65], [r * 0.55, r * 1.3], [r * 0.68, r * 0.5], [r, 0], [r * 0.95, -r * 0.08], [r * 0.6, r * 0.3]], M.gold, { n: 12, p: [x, y, z] }); ball(K, [x, y - r * 0.05, z], r * 0.18, M.bronze, 6); }
// One wing, to the right; the other is its mirror image. Its origin is the shoulder. Sorting vanes, each on a rod of its own
export function wing(s = 1) {
  const K = new Kit(), E = [1.5, 1.35]; // the elbow
  rod(K, [0, 0, 0], [E[0], E[1], 0], bar(0.2, 0.16), M.steel); rod(K, [0.12, -0.16, 0.06], [E[0] - 0.1, E[1] - 0.26, 0.06], 0.045, M.brass, 6); for (const [p, r] of [[[0, 0, 0], 0.24], [[E[0], E[1], 0], 0.27]]) turned(K, [[r, -0.14], [r, 0.14], [r * 0.7, 0.18], [r * 0.4, 0.26], [0, 0.27]], M.brass, { axis: 'z', n: 14, p });
  const n = 11; for (let i = 0; i < n; i++) { const t = i / (n - 1), a = 0.36 - t * 1.95, l = 3.35 - t * 1.75 + (i === 0 ? 0.1 : 0), w = 0.36 - 0.06 * t, S = new Kit(), z = 0.05 - i * 0.03, r0 = 0.62 - t * 0.12;
    rod(S, [0, 0, 0], [r0 + 0.5, 0, 0], 0.032, M.steel, 5); ball(S, [r0, 0, 0.02], 0.075, M.gold, 7);
    const up = [], dn = []; for (let k = 0; k <= 7; k++) { const u = k / 7, q = w * (u < 0.2 ? 0.55 + u * 2.2 : u > 0.72 ? 1 - ((u - 0.72) / 0.28) ** 1.6 * 0.96 : 1); up.push([r0 + u * l, q * 0.42 + u * u * 0.16]); dn.push([r0 + u * l, -q * 0.58 + u * u * 0.16]); if (k === 4 || k === 5) dn.push([r0 + (u + 0.02) * l, -q * 0.3 + u * u * 0.16], [r0 + (u + 0.045) * l, -q * 0.56 + u * u * 0.16]); }
    plate(S, [...dn, ...up.reverse()], -0.025, 0.025, i % 2 ? M.brass : M.gold, { b: 0.012 }); if (rich()) strip(S, times(6, (k) => { const u = k / 5; return [r0 + u * l * 0.93, u * u * 0.15, 0.025]; }), 0.05, 0.03, M.gold, [0, 0, 1], (u) => 1.1 - u); K.put(S, place(E[0], E[1], z, 0, 1, 0, a)); }
  // the bright leading edge
  plate(K, [[E[0] - 0.5, E[1] - 0.42], [E[0] - 0.12, E[1] - 0.05], [E[0] + 0.5, E[1] + 0.12], [E[0] + 1.5, E[1] + 0.62], [E[0] + 0.75, E[1] + 0.52], [E[0] + 0.95, E[1] + 0.78], [E[0] + 0.3, E[1] + 0.5], [E[0] - 0.25, E[1] + 0.32], [E[0] - 0.55, E[1] - 0.02]], 0.08, 0.2, M.gold, { b: 0.03 });
  for (const [x, y, d, r] of [[3.35, 1.0, 1.25, 0.24], [2.45, 0.35, 0.95, 0.16]]) { chain(K, [x, y, 0.1], [x, y - d, 0.1], M.bronze, { r: 0.065, t: 0.017 }); bell(K, x, y - d - r * 1.6, 0.1, r); }
  if (s < 0) { for (let i = 0; i < K.pos.length; i += 3) { K.pos[i] *= -1; K.nor[i] *= -1; } for (let i = 0; i < K.idx.length; i += 3) [K.idx[i + 1], K.idx[i + 2]] = [K.idx[i + 2], K.idx[i + 1]]; }
  return K;
}

/* ---------- 11: a witness ---------- */
export const WITNESS = [0, 3.55, 0];
export function witnessBase() {
  const K = new Kit(), O = (r, y0, y1, m, b = 0.04) => flag(K, octagon(r), y0, y1, m, { b }), [, cy] = WITNESS;
  O(2.42, -7, 0.02, M.wall); O(2.4, 0, 0.18, M.ivory); O(2.18, 0.16, 0.34, M.pale); O(1.96, 0.32, 0.5, M.ivory); O(1.76, 0.48, 0.55, M.pale, 0.02); for (let i = 0; i < 8; i++) { const [a, b] = [octagon(1.6)[i], octagon(1.6)[(i + 1) % 8]]; rod(K, [a[0], 0.56, a[1]], [b[0], 0.56, b[1]], bar(0.06, 0.03, 0.008), M.gold); }
  turned(K, [[1.02, 0.55], [1.02, 0.66], [0.94, 0.7], [0.92, 0.76, M.enamel], [0.74, 0.94, M.enamel], [0.58, 1.05], [0.66, 1.09], [0.66, 1.16], [0.4, 1.2], [0.34, 1.24], [0.34, 1.5], [0.26, 1.55]], M.brass, { n: 28 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; strip(K, [[0.98, 0.68], [0.9, 0.8], [0.73, 0.97], [0.6, 1.08]].map(([r, y]) => [sin(a) * r, y, cos(a) * r]), 0.14, 0.06, M.brass, [sin(a), 0.6, cos(a)]); }
  // the cradle: a half hoop, a pin at each end of it
  hoop(K, 1.98, 2.16, 0.14, M.brass, { p: [0, cy, 0], a0: PI + 0.0, a1: TAU, n: 34, b: 0.04 }); both((s) => { rivets(K, times(7, (i) => { const a = PI * 1.5 + s * (0.25 + i * 0.19); return [cos(a) * 2.07, cy + sin(a) * 2.07, 0.14]; }), 0.04, M.gold); rod(K, [s * 1.72, cy, 0], [s * 2.36, cy, 0], 0.13, M.gold, 12); turned(K, [[0.2, -0.13], [0.22, 0], [0.2, 0.13]], M.brass, { axis: 'x', n: 14, p: [s * 2.1, cy, 0] }); });
  return K;
}
// kind: 0 a sun, 1 a crescent, 2 a bead of dark glass
export function witnessSphere(kind) {
  const K = new Kit();
  const ring = (r, w, m, face = false) => { const S = new Kit(); hoop(S, r - w, r, w * 0.36, m, { n: 52, b: w * 0.14 }); if (face) for (const s of [1, -1]) { hoop(S, r - w * 0.82, r - w * 0.18, 0.008, M.enamel, { p: [0, 0, s * w * 0.36], n: 44, b: 0.003 }); for (let i = 0; i < 24; i++) { const T = new Kit(); block(T, [r - w / 2, 0, s * (w * 0.36 + 0.01)], [w * (i % 2 ? 0.34 : 0.56), i % 6 ? 0.02 : 0.05, 0.016], M.gold, { b: 0 }); S.put(T, place(0, 0, 0, 0, 1, 0, (i / 24) * TAU)); } } return S; };
  K.put(ring(1.72, 0.2, M.brass, true), place(0, 0, 0)); K.put(ring(1.68, 0.16, M.brass, true), place(0, 0, 0, 0, 1, PI / 2)); K.put(ring(1.3, 0.12, M.bronze), place(0, 0, 0, 0.5, 1, 0.5)); K.put(ring(1.02, 0.1, M.gold), place(0, 0, 0, -0.5, 1, 1.0)); K.put(ring(0.8, 0.08, M.brass), place(0, 0, 0, PI / 2, 1, 0.3));
  const S = new Kit(); rod(S, [0, -2.15, 0], [0, -0.46, 0], 0.04, M.brass, 8); rod(S, [0, 0.46, 0], [0, 2.2, 0], 0.04, M.brass, 8); turned(S, [[0.13, 2.2], [0.15, 2.26], [0, 2.62]], M.gold, { n: 8 }); ball(S, [0, -2.2, 0], 0.16, M.gold, 12);
  if (kind === 0) { torus(S, 0.36, 0.035, M.gold, { n: 30 }); torus(S, 0.13, 0.03, M.gold, { n: 20 }); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; tube(S, times(5, (k) => { const t = k / 4, r = 0.14 + t * 0.2, b = a + 0.16 * sin(t * 6); return [cos(b) * r, sin(b) * r, 0]; }), bar(0.045, 0.04, 0.008), M.gold, { up: [0, 0, 1], size: (t) => 1.1 - 0.7 * t, ends: false }); } }
  else if (kind === 1) { const o = []; for (let i = 0; i <= 16; i++) { const a = 0.75 + (i / 16) * (TAU - 1.5) - PI / 2 + PI / 2; o.push([cos(a) * 0.42, sin(a) * 0.42]); } for (let i = 14; i >= 1; i--) { const a = 0.98 + (i / 15) * (TAU - 1.96); o.push([0.13 + cos(a) * 0.345, sin(a) * 0.345]); } plate(S, o, -0.05, 0.05, M.gold, { b: 0.02 }); }
  else { ball(S, [0, 0, 0], 0.33, M.night, 20); torus(S, 0.36, 0.03, M.gold, { n: 28 }); for (const a of [0, 1, 2]) ball(S, [cos((a * TAU) / 3 + PI / 2) * 0.38, sin((a * TAU) / 3 + PI / 2) * 0.38, 0.0], 0.06, M.gold, 7); }
  K.put(S, place(0, 0, 0, 0, 1, 0, 0.5)); return K;
}

/* ---------- 12: the thirteenth hour ---------- */
export const BEHIND = [[-3.85, 12.0, 2.15, 34, 1], [3.85, 12.0, 2.15, 34, -1], [-3.95, 5.6, 2.35, 37, -1], [3.95, 5.6, 2.35, 37, 1], [-5.6, 8.75, 0.95, 15, 1], [5.6, 8.75, 0.95, 15, -1]];
export function thirteenth() {
  const K = new Kit(), T = 17.2, dark = tint(M.slate, 1.35);
  slab(K, 0, -9, -0.6, 17.6, 9.1, 4.4, M.deep, { b: 0.08 }); slab(K, 0, 0, -1.7, 17, T, 1.3, M.slate, { b: 0.05 });
  // the counterplate: two leaves of slate with the mechanism's bays cut out of their edges, and between them an hour that is on no dial
  const E = [[2.35, 0.3], [2.35, 2.6], [1.6, 3.6], [1.6, 7.2], [2.35, 8.1], [2.35, 9.4], [1.6, 10.3], [1.6, 13.4], [2.35, 14.4], [2.35, T - 0.9]], slot = moved(arched(1.0, 11.4, sides(12, 8)), 0, 2.6).map(([x, y]) => [x, y < 3.1 ? y : y]), S0 = [...times(9, (i) => { const a = PI + (PI * i) / 8; return [cos(a) * 0.42, 3.0 + sin(a) * 0.42]; }), ...times(9, (i) => { const a = (PI * i) / 8; return [cos(a) * 0.42, 14.3 + sin(a) * 0.42]; })];
  plate(K, [...E, ...[...E].reverse().map(([x, y]) => [-x, y])], 0.55, 1.5, dark, { holes: [S0], b: 0.05, edge: M.slate }); const grown = (k) => S0.map(([x, y]) => [x * (1 + k / 0.42), y + (y > 8 ? 1 : -1) * k * (Math.abs(x) < 0.41 || true ? Math.sqrt(Math.max(0, 1 - (x / 0.42) ** 2)) : 0)]); plate(K, grown(0.2), 1.42, 1.62, M.gold, { holes: [S0], b: 0.04 }); plate(K, S0, 0.4, 0.44, M.night, { b: 0, back: false });
  both((s) => { tube(K, E.map(([x, y]) => [s * (x - 0.1), y, 1.52]), bar(0.09, 0.07, 0.015), M.brass, { up: [0, 0, 1] }); for (const [x, y] of [[2.0, 1.4], [2.0, 8.75], [2.0, 15.6], [1.2, 5.4], [1.2, 11.9]]) { turned(K, [[0.2, 0], [0.2, 0.08], [0.12, 0.13], [0, 0.14]], M.brass, { axis: 'z', n: 12, p: [s * x, y, 1.5] }); } if (rich()) for (const y of [4.6, 9.9, 13.0]) block(K, [s * 1.0, y, 1.5], [1.1, 0.03, 0.02], M.night, { b: 0 }); });
  for (const y of [1.55, 15.6]) block(K, [0, y, 1.54], [0.07, 1.6, 0.08], M.gold, { b: 0.02 });
  // behind the leaves: a pierced frame for the wheels
  both((s) => { slab(K, s * 4.2, 0.2, -0.8, 5.0, T - 1, 0.6, M.night); for (const [x, y, r] of BEHIND.filter((q) => q[0] * s > 0)) { hoop(K, r * 1.02, r * 1.16, 0.08, M.bronze, { p: [x, y, -0.45], n: 34 }); rod(K, [x, y, -0.8], [x, y, 0.9], 0.17, M.brass, 10); } sweep(K, arc(3.9, s > 0 ? 0 : PI / 2, s > 0 ? PI / 2 : PI, 18, [s * 2.3, 12.2, 0.2]), bar(0.4, 0.3, 0.06), M.bronze); hoop(K, 0.42, 0.56, 0.08, M.brass, { p: [s * 5.7, 15.2, 0.0], n: 18 });
    // an empty place for somebody in armour: pale stone, pointed, waiting
    const x = s * 8.1, w = 2.9; slab(K, x, 0, 0.1, w + 0.5, 4.2, 3.2, dark, { b: 0.05 }); for (const q of [-0.8, 0.8]) panel(K, x + q, 0.9, 1.7, 1.25, 2.6, { head: true, m: dark, ground: M.night, t: 0.14 }); collar(K, x, 0, 0.1, w + 0.5, 3.2, foot(0.7, 0.2), dark); collar(K, x, 4.0, 0.1, w + 0.5, 3.2, cap(0.4, 0.2), M.steel);
    const O = [[-0.85, 0], [0.85, 0], [0.95, 2.4], [1.02, 4.5], [0.8, 5.6], [0.42, 6.5], [0, 7.1], [-0.42, 6.5], [-0.8, 5.6], [-1.02, 4.5], [-0.95, 2.4]], body = [[-0.55, 0], [0.55, 0], [0.62, 1.7], [0.92, 3.2], [0.98, 4.2], [0.66, 4.6], [0.32, 4.7], [0.36, 5.4], [0, 5.75], [-0.36, 5.4], [-0.32, 4.7], [-0.66, 4.6], [-0.98, 4.2], [-0.92, 3.2], [-0.62, 1.7]];
    slab(K, x, 4.4, -0.5, w, T - 5.2, 1.7, M.slate); plate(K, [[x - w / 2, 4.4], [x + w / 2, 4.4], [x + w / 2, T - 0.9], [x - w / 2, T - 0.9]], 0.75, 1.25, M.ivory, { holes: [moved(O, x, 5.0)], b: 0.05, back: false }); plate(K, moved(O, x, 5.0), 0.35, 0.5, M.pale, { b: 0.05, back: false }); plate(K, moved(body, x, 5.05), 0.48, 0.56, M.night, { b: 0.03, back: false }); tube(K, moved([...body, body[0]], x, 5.05).map(([a, b]) => [a, b, 0.55]), bar(0.05, 0.05, 0.01), M.bronze, { up: [0, 0, 1] });
    tube(K, moved([...O, O[0]], x, 5.0).map(([a, b]) => [a, b, 1.27]), bar(0.1, 0.08, 0.02), M.brass, { up: [0, 0, 1] }); both((q) => { panel(K, x + q * 0.72, 13.4, 1.25, 1.0, 2.3, { head: true, t: 0.12, m: M.pale }); }); tube(K, [[x - 1.4, 11.7, 1.3], [x, 13.2, 1.36], [x + 1.4, 11.7, 1.3]], bar(0.24, 0.2, 0.04), M.pale, { up: [0, 0, 1] }); both((q) => column(K, x + q * (w / 2 + 0.05), 4.4, 1.25, T - 5.4, 0.2, { m: dark })); slab(K, x, 4.4, 1.0, 2.2, 0.3, 0.9, M.pale);
    // stairs of pale stone go up at the side
    const X = s * 10.75; for (let i = 0; i < 11; i++) slab(K, X, -0.4, 3.2 - i * 0.42, 2.1, 0.8 + i * 0.4, 0.46, i % 2 ? M.ivory : M.pale, { b: 0.03 }); slab(K, X, -8, 0.6, 2.4, 7.8, 5.8, M.wall); slab(K, X, -0.3, -2.4, 2.1, 5.1, 2.2, M.ivory); for (const q of [-1.08, 1.08]) { const R0 = new Kit(); const len = 4.6, up = 4.4; tube(R0, [[X + q, 1.35, 3.3], [X + q, 1.35 + up, 3.3 - len]], bar(0.3, 0.16, 0.03), M.pale, { up: [0, 1, 0] }); tube(R0, [[X + q, 0.6, 3.3], [X + q, 0.6 + up, 3.3 - len]], bar(0.34, 0.2, 0.03), M.pale, { up: [0, 1, 0] }); const b = baluster(0.66); for (let i = 0; i < 9; i++) R0.put(b, place(X + q, 0.68 + (up * (i + 0.5)) / 9, 3.3 - (len * (i + 0.5)) / 9)); K.put(R0, place(0, 0, 0)); slab(K, X + q, 0, 3.45, 0.4, 1.6, 0.4, M.ivory); slab(K, X + q, 1.6, 3.45, 0.52, 0.12, 0.52, M.pale); slab(K, X + q, 4.6, -1.5, 0.4, 1.4, 0.4, M.ivory); } });
  // its cornice, studded; the truss behind that keeps noon from falling through
  const run = [[-9.75, -2.2], [-9.75, 1.75], [-6.45, 1.75], [-6.45, 1.2], [6.45, 1.2], [6.45, 1.75], [9.75, 1.75], [9.75, -2.2]]; slab(K, 0, T - 0.95, -0.4, 19.2, 0.95, 3.2, M.slate); for (const s of [-1, 1]) slab(K, s * 8.1, T - 0.95, 0.4, 3.3, 0.95, 2.7, M.slate); sweep(K, plan(run, T - 0.95), cap(0.3, 0.14), M.steel, { hard: true }); sweep(K, plan(run, T - 0.1), crown(0.75, 0.6), dark, { hard: true }); slab(K, 0, T + 0.4, -0.4, 19.4, 0.24, 3.4, M.slate); for (let i = 0; i < 17; i++) turned(K, [[0.1, 0], [0.1, 0.07], [0, 0.1]], M.brass, { axis: 'z', n: 8, p: [-6 + i * 0.75, T - 0.42, 1.2] });
  for (const x of [-7, -3.5, 0, 3.5, 7]) slab(K, x, -4, -3.4, 0.4, T + 3.6, 0.4, M.iron); for (const y of [3, 8, 13, 17]) block(K, [0, y, -3.4], [15, 0.36, 0.36], M.iron);
  return K;
}
