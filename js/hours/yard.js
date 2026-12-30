// What stands in and round the courts of Clock Street (js/hours/long_street.js says where): the things that give each court its name, and the
// things people left about. As in town.js every piece stands on y = 0 and faces +z.
import { T } from '../gfx.js';
import { Kit, place, M, ORN, block, slab, plate, turned, ball, hoop, torus, rod, tube, bar, cog, disc, strip, scroll, leaf, times, both, rich, PI, TAU, sin, cos } from './carve.js';
import { arched, collar, column, MOULD, panel, hourglass, drift } from './parts.js';
import { BAY, bush, catenary, clockFace, clockTower, crag, dome, DYE, greatArch, greatPier, lantern, numeral, overPier, parapet, pinnacle, truss } from './town.js';

const cloth = (lo, hi) => ({ c: [new T.Color(lo), new T.Color(hi)], band: 'plain', across: 5, lay: 1 });
const CLOTH = [[cloth(0x24304e, 0x4a5f8e), cloth(0xcbb58a, 0xf1e3bd)], [cloth(0x5e221d, 0x9a4334), cloth(0xcbb58a, 0xf1e3bd)], [cloth(0x2f4a3f, 0x5f8470), cloth(0xcbb58a, 0xf1e3bd)]];
const WOOD = { c: [new T.Color(0x6e5a44), new T.Color(0xa58c6c)], band: 'plank', across: 3, lay: 1 };
const OAK = { ...M.oak, c: [new T.Color(0x4c3d2e), new T.Color(0x7d6850)], lay: 1 }, ROPE = { ...M.paper, c: [new T.Color(0x9a8058), new T.Color(0xcbb184)] };
const EMBER = { ...M.glow, c: [new T.Color(0xff5a14), new T.Color(0xff9a3a)] };
const luck = (i, k = 0) => { const v = sin(i * 91.7 + k * 37.3) * 9973.1; return v - Math.floor(v); };

/* ---------- the walls of the street ---------- */
// One bay of the arcade with its near pier, on a ledge of its own
export function bay(fill = '', who = 0, to = 1) {
  const K = new Kit(); K.put(greatArch({ fill, to }), place(0, 0, 0)); greatPier(K, -BAY.w / 2, { plain: who % 3 === 2 }); overPier(K, -BAY.w / 2, who); ledge(K, BAY.w); return K;
}
export function ledge(K, w) { slab(K, 0, -0.62, 2.9, w, 0.5, 2.4, M.pale, { b: 0.06 }); slab(K, 0, -1.4, 2.8, w, 0.8, 2.1, M.wall, { b: 0.04 }); }
// The arch over the whole width of a street: it opens fifteen metres wide, and higher than anybody looks down from
export const GATE = { r: 7.5, x: 9.45 };
export function streetArch({ hands = [5.2, 1.05] } = {}) {
  const K = new Kit(), { r, x: X } = GATE, high = 7.4, Y = high + 1.3, H = 18.2, n = 28, o = X + 1.95, Z = 1.25;
  both((s) => { greatPier(K, s * X, { high }); const S = new Kit(); slab(S, 0, 0, 0, 2.2, H - Y - 3.4, 0.5, M.pale, { b: 0.05 }); panel(S, 0, 0.4, 0.26, 1.5, H - Y - 4.4, { t: 0.1 }); K.put(S, place(s * X, Y + 1.6, Z)); });
  const A = times(n + 1, (i) => { const a = PI - (PI * i) / n; return [cos(a) * r, Y + sin(a) * r]; }); plate(K, [[-o, Y], ...A, [o, Y], [o, H], [-o, H]], -Z, Z, DYE.ashlar, { b: 0.04 });
  for (let i = 0; i < 25; i++) { const a = PI - (PI * (i + 0.5)) / 25, S = new Kit(), key = i === 12; block(S, [0, 0, 0], [r * PI / 25 - 0.04, key ? 1.7 : 1.05, 2 * Z + (i % 2 ? 0.34 : 0.22) + (key ? 0.4 : 0)], i % 2 ? M.pale : M.ivory, { b: 0.05 }); K.put(S, place(cos(a) * (r + 0.5), Y + sin(a) * (r + 0.5), 0, 0, 1, 0, a - PI / 2)); }
  both((q) => { hoop(K, r + 1.12, r + 1.24, 0.12, M.gold, { p: [0, Y, q * (Z + 0.06)], a0: 0.02, a1: PI - 0.02, n: 40, b: 0.02 }); both((s) => { cog(K, 1.15, 20, 0.16, M.bronze, { p: [s * 7.6, Y + 6.9, q * (Z + 0.06)], spokes: 6 }); cog(K, 0.62, 12, 0.14, M.brass, { p: [s * 9.2, Y + 6.1, q * (Z + 0.06)], spokes: 5 }); }); });
  for (const [y, h, m] of [[H, 0.7, ORN.scroll], [H + 0.68, 0.4, M.pale]]) slab(K, 0, y, 0, 2 * o + (m === M.pale ? 0.9 : 0.2), h, 2 * Z + (m === M.pale ? 0.9 : 0.2), m, { b: 0.03 });
  for (let i = 0; i < 34; i++) both((q) => block(K, [-o + 0.35 + (i * (2 * o - 0.7)) / 33, H + 0.6, q * (Z + 0.3)], [0.3, 0.24, 0.5], M.pale, { b: 0.02 }));
  both((q) => parapet(K, times(8, (i) => [-o + 0.4 + (i * (2 * o - 0.8)) / 7, q * (Z + 0.1)]), H + 1.08, 1.05));
  // the house of its clock, with a turret at either end
  slab(K, 0, H + 1.0, 0, 6.4, 5.0, 2.3, DYE.ashlar, { b: 0.06 }); both((s) => both((q) => slab(K, s * 3.0, H + 1.0, q * 1.05, 0.8, 5.0, 0.8, M.pale, { b: 0.05 }))); collar(K, 0, H + 6.0, 0, 6.6, 2.6, MOULD.cap(0.4, 0.4), M.pale); slab(K, 0, H + 6.0, 0, 6.6, 0.4, 2.6, M.pale); both((q) => { const S = new Kit(); clockFace(S, 2.2, [0, H + 3.4, 1.2], { hands, teeth: 26 }); plate(S, [[-3.6, H + 6.35], [3.6, H + 6.35], [0, H + 8.3]], 0.9, 1.35, M.pale, { b: 0.05 }); K.put(S, place(0, 0, 0, q > 0 ? 0 : PI)); }); dome(K, 0, H + 7.4, 0, 1.25, 8);
  both((s) => { slab(K, s * X, H + 1.0, 0, 3.0, 2.6, 2.6, M.ivory, { b: 0.05 }); collar(K, s * X, H + 3.5, 0, 3.0, 2.6, MOULD.cap(0.3, 0.26), M.pale); both((q) => pinnacle(K, s * X + 1.2 * q, H + 3.6, 0, 0.5, 2.6)); dome(K, s * X, H + 3.7, 0, 1.2, 6); });
  return K;
}
// A girder from wall to wall over a court, w between the posts it lies on; its underside is 17 up
export const SPAN = 17;
export function gantry(w = 30) {
  const K = new Kit(); K.put(truss(w - 2), place(0, SPAN, 0)); both((s) => { slab(K, s * w / 2, -7, 0, 3.6, 7, 3.6, M.wall, { b: 0.06 }); slab(K, s * w / 2, 0, 0, 2.5, SPAN + 1.6, 2.5, DYE.ashlar, { b: 0.05 }); for (const [y, h, q] of [[0, 0.6, 0.4], [SPAN - 4.4, 0.5, 0.3], [SPAN + 1.6, 0.7, 0.5]]) { collar(K, s * w / 2, y, 0, 2.5, 2.5, y ? MOULD.cap(h, q) : MOULD.foot(h, q), M.pale); } slab(K, s * w / 2, 7.4, 0, 2.7, 0.7, 2.7, ORN.scroll, { b: 0.01 }); both((q) => { const S = new Kit(); panel(S, 0, 1.4, 1.26, 1.6, 5.4, { t: 0.12 }); cog(S, 0.62, 14, 0.14, M.bronze, { p: [0, 10.4, 1.3], spokes: 5 }); cog(S, 0.42, 10, 0.12, M.brass, { p: [0, 9.4, 1.32], spokes: 4 }); K.put(S, place(s * w / 2, 0, 0, q > 0 ? 0 : PI)); }); dome(K, s * w / 2, SPAN + 2.2, 0, 1.35, 6); }); return K;
}

/* ---------- what each court is known by ---------- */
// The spring that drives the street, taken out of its barrel and stood on edge, with the key that nobody can lift
export function mainspring() {
  const K = new Kit(), Y = 5.7; slab(K, 0, -5, 0, 11.6, 5, 4.4, M.wall, { b: 0.06 }); for (const [w, y, h] of [[11.6, -0.2, 0.45], [10.6, 0.25, 0.4], [9.6, 0.65, 0.4]]) slab(K, 0, y, 0, w, h, 4.6 - y * 0.6, M.pale, { b: 0.05 });
  hoop(K, 4.35, 5.0, 1.3, M.bronze, { p: [0, Y, 0], n: 60, b: 0.08 }); for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU, S = new Kit(); block(S, [0, 5.2, 0], [0.36, 0.5, 1.0], M.bronze, { b: 0.05 }); K.put(S, place(0, Y, 0, 0, 1, 0, a)); } both((q) => { torus(K, 4.98, 0.07, M.gold, { p: [0, Y, q * 0.66], n: 60, k: 5 }); torus(K, 4.37, 0.06, M.gold, { p: [0, Y, q * 0.66], n: 60, k: 5 }); });
  const turns = 5.2, P = times(rich() ? 150 : 90, (i, n = rich() ? 149 : 89) => { const t = i / n, a = t * turns * TAU, r = 0.75 + 3.5 * t ** 1.25; return [cos(a) * r, Y + sin(a) * r, 0]; }); strip(K, P, 0.95, 0.09, M.steel, [0, 0, 1]); tube(K, P.map(([x, y]) => [x, y, 0.48]), 0.045, M.gold, { n: 4 });
  turned(K, [[0.78, -0.9], [0.78, 0.7], [0.62, 0.82], [0.3, 0.86], [0.3, 1.5]], M.brass, { axis: 'z', n: 24, p: [0, Y, 0] });
  const B = new Kit(); both((s) => { hoop(B, 0.55, 1.05, 0.3, M.brass, { p: [s * 1.15, 0, 0], n: 30, b: 0.08 }); torus(B, 1.06, 0.05, M.gold, { p: [s * 1.15, 0, 0.17], n: 30, k: 4 }); }); block(B, [0, 0, 0], [0.8, 0.8, 0.5], M.brass, { b: 0.1 }); K.put(B, place(0, Y, 1.6, 0, 1, 0, 0.5));
  both((s) => { const S = new Kit(); slab(S, 0, 1.0, 0, 1.5, 9.4, 1.9, DYE.ashlar, { b: 0.05 }); collar(S, 0, 1.0, 0, 1.5, 1.9, MOULD.foot(0.5, 0.2), M.pale); collar(S, 0, 10.0, 0, 1.5, 1.9, MOULD.cap(0.45, 0.35), M.pale); panel(S, 0, 2.2, 0.96, 0.9, 6.6, { t: 0.1 }); K.put(S, place(s * 6.3, -0.8, 0)); pinnacle(K, s * 6.3, 9.7, 0, 1.0, 3.6); const b = [s * 5.6, Y, 0]; rod(K, [s * 4.9, Y, 0], b, bar(0.8, 0.8, 0.05), M.bronze); });
  return K;
}
// A bell twice as high as a man, whole or on the ground; r at the lip
export function bell(r = 1.6, crown = true) {
  const K = new Kit(); turned(K, [[r * 0.86, 0.02], [r, 0], [r * 0.99, r * 0.12], [r * 0.86, r * 0.34], [r * 0.7, r * 0.8], [r * 0.62, r * 1.25], [r * 0.56, r * 1.5], [r * 0.36, r * 1.66], [0, r * 1.7]], M.bronze, { n: 32 }); for (const [q, y] of [[0.965, 0.18], [0.72, 0.74], [0.64, 1.16]]) torus2(K, r * q, r * y, r * 0.025);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; block(K, [sin(a) * r * 0.7, r * 0.95, cos(a) * r * 0.7], [r * 0.09, r * 0.2, r * 0.09], M.gold, { b: 0.01 }); }
  if (crown) both((s) => tube(K, [[s * r * 0.24, r * 1.64, 0], [s * r * 0.26, r * 1.9, 0], [0, r * 2.02, 0]], r * 0.07, M.bronze, { n: 6 })); return K;
}
const torus2 = (K, r, y, t) => turned(K, [[r - t, y - t], [r + t, y - t], [r + t * 1.4, y], [r + t, y + t], [r - t, y + t]], M.gold, { n: 32 });
// It hangs in a frame of stone and iron between two who are always about to strike it
export function belfry() {
  const K = new Kit(), w = 7.4, H = 11.4; slab(K, 0, -5, 0, 10.6, 5, 5, M.wall, { b: 0.06 }); slab(K, 0, -0.2, 0, 11.2, 0.5, 5.4, M.pale, { b: 0.06 }); slab(K, 0, 0.3, 0, 10.2, 0.4, 4.4, M.pale, { b: 0.05 });
  both((s) => both((q) => { slab(K, s * w / 2, 0.7, q * 1.3, 1.1, H - 0.7, 1.1, DYE.ashlar, { b: 0.05 }); collar(K, s * w / 2, 0.7, q * 1.3, 1.1, 1.1, MOULD.foot(0.5, 0.2), M.pale); collar(K, s * w / 2, H - 0.5, q * 1.3, 1.1, 1.1, MOULD.cap(0.5, 0.25), M.pale); slab(K, s * w / 2, 5.2, q * 1.3, 1.2, 0.5, 1.2, ORN.scroll, { b: 0.01 }); }));
  slab(K, 0, H, 0, w + 2.2, 0.7, 4.2, ORN.scroll, { b: 0.02 }); collar(K, 0, H + 0.7, 0, w + 2.2, 4.2, MOULD.cap(0.5, 0.5), M.pale); slab(K, 0, H + 0.7, 0, w + 2.4, 0.5, 4.4, M.pale, { b: 0.05 }); block(K, [0, H - 0.5, 0], [w, 0.7, 0.8], M.bronze, { b: 0.06 }); both((s) => { cog(K, 1.1, 20, 0.2, M.bronze, { p: [s * 2.4, H - 1.0, 0.6], spokes: 6 }); });
  K.put(bell(2.2), place(0, H - 5.3, 0)); rod(K, [0, H - 0.8, 0], [0, H - 5.6, 0], 0.09, M.iron, 8); ball(K, [0, H - 5.7, 0], 0.4, M.iron, 12);
  plate(K, [[-w / 2 - 1.0, H + 1.2], [w / 2 + 1.0, H + 1.2], [0, H + 4.0]], -1.6, 1.6, M.pale, { b: 0.06 }); both((q) => { const S = new Kit(); clockFace(S, 0.95, [0, H + 2.3, 1.66], { hands: [0, 0], small: true, heart: false }); K.put(S, place(0, 0, 0, q > 0 ? 0 : PI)); }); both((s) => pinnacle(K, s * (w / 2 + 0.5), H + 1.2, 0, 0.8, 3)); pinnacle(K, 0, H + 3.8, 0, 0.7, 2.6); return K;
}
// A tower that came apart one evening and has not finished falling: its storeys, each let go a little farther than the one below
const FALL = [[-9, 4.4, 0, 0, 0, 0, 0, 0], [4.4, 9.6, 0.35, 0.7, 0.1, 0.1, 0.05, -0.05], [9.6, 14.9, 1.3, 2.0, -0.3, 0.34, 0.16, -0.15], [14.9, 40, 3.6, 4.0, 0.5, 0.75, 0.3, -0.34]];
export function fallingTower() {
  const A = clockTower({ time: [11.9, 5.9] }), K = new Kit(); FALL.forEach(([lo, hi, x, y, z, a, rx, rz], k) => { const S = slice(A, lo, hi), mid = (Math.max(lo, 0) + Math.min(hi, 24)) / 2, D = new Kit(); D.put(S, place(0, -mid, 0)); K.put(D, place(x, y + mid, z, a, 1, rx, rz)); if (k) for (let i = 0; i < 13; i++) { const q = i * 2.4 + k, r = 2.4 + 1.9 * luck(i, k), s = 0.2 + 0.75 * luck(i, k + 5) ** 2, B = new Kit(); block(B, [0, 0, 0], [s * 1.5, s * 0.8, s], [M.wall, M.pale, M.ivory][i % 3], { b: 0.1 * s }); K.put(B, place(x * 0.8 + sin(q) * r, lo + y * 0.55 + 1.2 * (luck(i, k + 9) - 0.4), z + cos(q) * r, q, 1, q * 1.3, q * 0.7)); } }); return K;
}
// What of a kit lies between two heights
export function slice(K, lo, hi) {
  const o = new Kit(), old = new Map(), P = K.pos; for (let i = 0; i < K.idx.length; i += 3) { const q = [K.idx[i], K.idx[i + 1], K.idx[i + 2]], y = (P[q[0] * 3 + 1] + P[q[1] * 3 + 1] + P[q[2] * 3 + 1]) / 3; if (y < lo || y >= hi) continue; for (const v of q) { let k = old.get(v); if (k === undefined) { old.set(v, (k = o.n)); for (const [name, n] of [['pos', 3], ['nor', 3], ['uv', 2], ['col', 3], ['sw', 1]]) for (let j = 0; j < n; j++) o[name].push(K[name][v * n + j]); } o.idx.push(k); } } return o;
}
// The wheel of an escapement and its anchor, as high as a house: the frame stands, the other two go
export const TICK = { wheel: [0, 5.0], r: 3.7, teeth: 30, anchor: [0, 9.9] };
export function escapementFrame() {
  const K = new Kit(); slab(K, 0, -5, 0, 9.6, 5, 3.6, M.wall, { b: 0.06 }); slab(K, 0, -0.2, 0, 10.2, 0.5, 4.2, M.pale, { b: 0.06 }); slab(K, 0, 0.3, 0, 9.0, 0.4, 3.0, M.pale, { b: 0.05 });
  both((q) => { const S = new Kit(); both((s) => { rod(S, [s * 4.2, 0.6, 0], [s * 0.7, 11.4, 0], bar(0.5, 0.3, 0.04), M.bronze); rod(S, [s * 4.2, 0.6, 0.18], [s * 0.7, 11.4, 0.18], bar(0.14, 0.08, 0), M.gold); }); for (const [y, x] of [[2.4, 3.62], [9.0, 1.48]]) block(S, [0, y, 0], [2 * x, 0.3, 0.26], M.bronze, { b: 0.04 }); block(S, [0, 11.4, 0], [2.4, 0.7, 0.4], M.bronze, { b: 0.06 }); K.put(S, place(0, 0, q * 1.15)); }); for (const [x, y] of [TICK.wheel, TICK.anchor]) turned(K, [[0.3, -1.4], [0.3, 1.4]], M.brass, { axis: 'z', n: 14, p: [x, y, 0] }); turned(K, [[0.3, 11.7], [0.5, 11.9], [0.2, 12.4], [0.4, 12.8], [0, 14.6]], M.gold, { n: 8 }); return K;
}
export function escapeWheel() { const K = new Kit(), r = TICK.r; hoop(K, r * 0.8, r * 0.9, 0.34, M.brass, { n: 60, b: 0.03 }); for (let i = 0; i < TICK.teeth; i++) { const S = new Kit(); plate(S, [[-0.2, r * 0.88], [0.16, r * 0.88], [0.34, r * 1.06], [0.22, r * 1.05]], -0.16, 0.16, M.brass, { b: 0.01 }); K.put(S, place(0, 0, 0, 0, 1, 0, (-i / TICK.teeth) * TAU)); } for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; rod(K, [cos(a) * 0.3, sin(a) * 0.3, 0], [cos(a) * r * 0.82, sin(a) * r * 0.82, 0], bar(0.26, 0.2, 0.02), M.bronze); } hoop(K, 0.3, 0.75, 0.42, M.gold, { n: 24, b: 0.04 }); return K; }
export function anchor() { const K = new Kit(); tube(K, times(13, (i) => { const a = PI + 0.42 + (i / 12) * (PI - 0.84); return [cos(a) * 2.6 * 1.0, -sin(a) * -1 * 2.1 + 0.9, 0]; }), bar(0.5, 0.34, 0.04), M.steel); both((s) => { block(K, [s * 2.35, -0.55, 0], [0.34, 0.8, 0.4], M.steel, { b: 0.05 }); }); hoop(K, 0.3, 0.62, 0.5, M.gold, { n: 20, b: 0.04 }); rod(K, [0, 0, 0.5], [0, -8.2, 0.5], 0.08, M.brass, 8); turned(K, [[0, -0.3], [0.7, -0.12], [0.8, 0], [0.7, 0.12], [0, 0.3]], M.gold, { axis: 'z', n: 24, p: [0, -8.4, 0.5] }); return K; }
// The furnace the bells come out of, still warm
export function furnace() {
  const K = new Kit(); turned(K, [[4.2, -6], [4.2, 0], [4.5, 0.1], [4.5, 0.6], [3.9, 0.9], [3.8, 5.0], [3.2, 7.4], [1.7, 9.6], [1.5, 14.5], [1.9, 14.8], [1.9, 15.4], [1.4, 15.5]], M.wall, { n: 24 }); for (const [r, y] of [[3.95, 1.8], [3.9, 4.6], [2.55, 8.4], [1.62, 12]]) turned(K, [[r, y - 0.2], [r + 0.14, y - 0.12], [r + 0.14, y + 0.12], [r, y + 0.2]], M.bronze, { n: 24 });
  const S = new Kit(), O = arched(2.2, 2.7, 10); plate(S, arched(3.4, 3.6, 10), 0, 0.7, M.pale, { holes: [O.map(([x, y]) => [x, y + 0.35]).reverse()], back: false, b: 0.06 }); plate(S, O.map(([x, y]) => [x, y + 0.34]), 0.05, 0.1, EMBER, { back: false, b: 0 }); for (let i = 0; i < 5; i++) rod(S, [-0.88 + i * 0.44, 0.1, 0.34], [-0.88 + i * 0.44, 2.1, 0.34], 0.05, M.iron, 5); K.put(S, place(0, 0.4, 4.1)); both((s) => { tube(K, [[s * 3.6, 3.4, 1.4], [s * 5.0, 3.6, 1.9], [s * 5.3, 2.2, 2.0], [s * 5.3, 0, 2.0]], 0.24, M.brass, { n: 8 }); clockFace(K, 0.5, [s * 1.9, 5.7, 3.35], { hands: [s, 2], small: true, heart: false }); }); return K;
}
export function crucible() { const K = new Kit(); turned(K, [[0.55, 0], [0.62, 0.05], [0.85, 0.7], [0.8, 0.72], [0.74, 0.55]], M.iron, { n: 18 }); turned(K, [[0.78, 0.58], [0, 0.6]], EMBER, { n: 18 }); both((s) => { slab(K, s * 1.0, 0, 0, 0.16, 1.1, 0.5, M.bronze, { b: 0.03 }); turned(K, [[0.09, -0.2], [0.09, 0.2]], M.brass, { axis: 'x', n: 8, p: [s * 0.95, 0.62, 0] }); }); return K; }
// A drum with the rope of the whole street on it, and the crank
export function winch() {
  const K = new Kit(); slab(K, 0, -4, 0, 7.4, 4, 3.6, M.wall, { b: 0.06 }); slab(K, 0, -0.1, 0, 7.8, 0.5, 4.0, M.pale, { b: 0.06 }); both((s) => { plate2(K, s * 2.9, M.bronze); });
  turned(K, [[1.75, -2.6], [1.75, -2.4], [1.35, -2.35], [1.35, 2.35], [1.75, 2.4], [1.75, 2.6]], WOOD, { axis: 'x', n: 26, p: [0, 3.2, 0] }); for (let i = 0; i < 22; i++) turned(K, [[1.36, -0.09], [1.5, 0], [1.36, 0.09]], ROPE, { axis: 'x', n: 22, p: [-2.2 + i * 0.2, 3.2, 0] }); const C = new Kit(); cog(C, 2.6, 36, 0.4, M.bronze, { spokes: 8 }); K.put(C, place(3.35, 3.2, 0, PI / 2)); const D = new Kit(); cog(D, 0.8, 11, 0.44, M.brass, { spokes: 4 }); K.put(D, place(3.35, 3.2, 3.3, PI / 2)); rod(K, [3.0, 3.2, 3.3], [4.6, 3.2, 3.3], 0.13, M.iron, 8); rod(K, [4.5, 3.2, 3.3], [4.5, 1.9, 3.6], 0.12, M.iron, 8); return K;
}
const plate2 = (K, x, m) => { const S = new Kit(); plate(S, [[-1.7, 0], [1.7, 0], [0.75, 3.6], [0.4, 4.1], [-0.4, 4.1], [-0.75, 3.6]], -0.2, 0.2, m, { holes: [[[-0.9, 0.5], [0.9, 0.5], [0.45, 2.1], [-0.45, 2.1]]], b: 0.03 }); disc(S, 0.62, 0.22, 0.12, M.gold, { n: 20, p: [0, 3.2, 0.22] }); K.put(S, place(x, 0.4, 0, x > 0 ? PI / 2 : -PI / 2)); };
// Half an old hourglass as high as a house on its steps; what it held, run out over them
export function glassShrine(level) {
  const { K: H, G: glass } = hourglass(8.6, level), K = new Kit(), G = new Kit(); slab(K, 0, -5, 0, 6.4, 5, 6.4, M.wall, { b: 0.06 }); for (const [w, y] of [[6.8, -0.15], [6.0, 0.2], [5.2, 0.55]]) slab(K, 0, y, 0, w, 0.38, w, M.pale, { b: 0.05 }); K.put(H, place(0, 0.93, 0)); G.put(glass, place(0, 0.93, 0)); both((s) => both((q) => pinnacle(K, s * 2.9, 0.2, q * 2.9, 0.6, 2.4))); return { K, G };
}
export const smallGlass = (level) => { const { K: H, G: glass } = hourglass(2.5, level), K = new Kit(), G = new Kit(); slab(K, 0, 0, 0, 1.5, 0.4, 1.5, M.pale, { b: 0.05 }); slab(K, 0, 0.4, 0, 1.25, 0.12, 1.25, M.gold, { b: 0.03 }); K.put(H, place(0, 0.52, 0)); G.put(glass, place(0, 0.52, 0)); return { K, G }; };
export const heap = (w, h, i) => { const K = new Kit(); drift(K, 0, 0, w, w * 0.8, h, i); return K; };

/* ---------- what people left about ---------- */
export function stall(i = 0) {
  const K = new Kit(), [a, b] = CLOTH[i % 3], n = 8, w = 3.6; both((s) => { for (const [z, h] of [[-1.0, 2.9], [1.1, 2.35]]) { rod(K, [s * 1.7, 0, z], [s * 1.7, h, z], 0.055, WOOD, 7); ball(K, [s * 1.7, h + 0.05, z], 0.09, M.gold, 8); } });
  for (let j = 0; j < n; j++) { const x0 = -w / 2 + (j * w) / n, x1 = x0 + w / n, m = j % 2 ? a : b, at = (x, t) => [x, 2.96 - 0.62 * t - 0.16 * sin(t * PI) , -1.12 + 2.45 * t]; for (let k = 0; k < 4; k++) leaf(K, [at(x0, (k + 1) / 4), at(x1, (k + 1) / 4), at(x1, k / 4), at(x0, k / 4)], m, 0.92 + 0.04 * k); const y = 2.34, z = 1.33; leaf(K, [[x0, y - 0.3, z + 0.02], [x1, y - 0.3, z + 0.02], [x1, y, z], [x0, y, z]], m, 0.8); leaf(K, [[x0, y - 0.3, z + 0.02], [(x0 + x1) / 2, y - 0.46, z + 0.02], [x1, y - 0.3, z + 0.02], [x1, y - 0.3, z + 0.02]], m, 0.75); }
  slab(K, 0, 0, 0.55, 3.2, 0.86, 0.9, WOOD, { b: 0.03 }); slab(K, 0, 0.86, 0.55, 3.4, 0.09, 1.1, OAK, { b: 0.02 }); for (let j = 0; j < 4; j++) { const S = new Kit(); clockFace(S, 0.24 + 0.05 * (j % 2), [0, 0.28, 0], { hands: [j * 2.1, j * 1.3 + 1], small: true, heart: false }); K.put(S, place(-1.15 + j * 0.75, 0.95, 0.6 + 0.12 * (j % 2), (j - 1.5) * 0.18, 1, -0.28)); } for (let j = 0; j < 3; j++) { const s = 0.42 + 0.14 * luck(j, i); slab(K, -1.1 + j * 0.95, 0, -0.55, s, s, s, WOOD, { b: 0.03 }); } const S = new Kit(); clockFace(S, 0.42, [0, 0, 0], { hands: [i * 2 + 1, i], small: true, heart: false }); K.put(S, place(0, 2.2, -0.98)); return K;
}
export function crates(i = 0) {
  const K = new Kit(), one = (x, y, z, s, a) => { const S = new Kit(); slab(S, 0, 0, 0, s, s, s, WOOD, { b: 0.03 }); both((q) => { both((r) => { block(S, [q * s * 0.46, s / 2, r * s * 0.5], [s * 0.12, s * 1.01, 0.05], OAK, { b: 0.01 }); block(S, [r * s * 0.5, s / 2, q * s * 0.46], [0.05, s * 1.01, s * 0.12], OAK, { b: 0.01 }); }); block(S, [0, s * 0.94, q * s * 0.5], [s, s * 0.12, 0.05], OAK, { b: 0.01 }); block(S, [0, s * 0.06, q * s * 0.5], [s, s * 0.12, 0.05], OAK, { b: 0.01 }); cog(S, s * 0.2, 9, 0.03, M.bronze, { p: [0, s / 2, q * (s * 0.5 + 0.02)], spokes: 0 }); }); K.put(S, place(x, y, z, a)); };
  one(-0.45, 0, 0, 1.05, 0.15); one(0.65, 0, 0.15, 0.8, -0.3); if (i % 2 === 0) one(-0.3, 1.05, -0.05, 0.72, 0.6); barrel(K, i % 2 ? 0.1 : 1.05, i % 2 ? 1.0 : 1.1, 0.0); if (i % 2) barrel(K, -0.9, 0.95, 0.4); return K;
}
export function barrel(K, x, z, a) { const p = [x, 0, z]; turned(K, [[0.3, 0], [0.38, 0.28], [0.4, 0.5], [0.38, 0.72], [0.3, 1.0], [0.27, 1.0], [0.26, 0.95], [0, 0.95]], WOOD, { n: 14, p, from: a }); for (const [r, y] of [[0.345, 0.14], [0.395, 0.38], [0.395, 0.62], [0.345, 0.86]]) turned(K, [[r, y - 0.035], [r + 0.02, y - 0.035], [r + 0.02, y + 0.035], [r, y + 0.035]], M.iron, { n: 14, p }); }
export function bench() { const K = new Kit(); both((s) => { slab(K, s * 0.85, 0, 0, 0.26, 0.46, 0.6, M.pale, { b: 0.04 }); scroll(K, [s * 0.85, 0.24, 0.32], 0.14, 1, 0, M.gold, { w: 0.03, d: 0.03, bead: false }); }); slab(K, 0, 0.46, 0, 2.3, 0.14, 0.7, M.pale, { b: 0.04 }); return K; }
// The street's own clock, on a post. All four faces disagree
export function clockPost() {
  const K = new Kit(); turned(K, [[0.55, 0], [0.55, 0.12], [0.42, 0.2], [0.36, 0.5], [0.42, 0.62], [0.2, 0.8], [0.14, 1.1], [0.1, 3.2], [0.18, 3.3], [0.1, 3.42], [0.22, 3.6]], M.iron, { n: 14 }); for (const y of [0.62, 1.1, 3.3]) turned(K, [[0.1, y - 0.03], [y < 1 ? 0.44 : 0.21, y], [0.1, y + 0.03]], M.gold, { n: 14 });
  slab(K, 0, 3.6, 0, 1.0, 1.05, 1.0, M.bronze, { b: 0.06 }); for (let i = 0; i < 4; i++) { const S = new Kit(); clockFace(S, 0.5, [0, 4.12, 0.5], { hands: [i * 1.7 + 0.4, i * 2.6], small: true, heart: false }); both((s) => scroll(S, [s * 0.34, 3.42, 0.2], 0.2, 1, s > 0 ? 0 : PI, M.gold, { s, w: 0.04, d: 0.04, bead: false })); K.put(S, place(0, 0, 0, (i * PI) / 2)); } turned(K, [[0.78, 4.62], [0.7, 4.74], [0.4, 5.0], [0.12, 5.12]], DYE.lead, { n: 4, from: PI / 4 }); lantern(K, 0, 5.05, 0, 0.55); return K;
}
export function urn(i = 0) { const K = new Kit(); slab(K, 0, 0, 0, 0.95, 0.5, 0.95, M.pale, { b: 0.05 }); turned(K, [[0.3, 0.5], [0.34, 0.56], [0.2, 0.66], [0.24, 0.76], [0.56, 1.05], [0.62, 1.22], [0.68, 1.28], [0.62, 1.34], [0.5, 1.3]], M.pale, { n: 18 }); turned(K, [[0.65, 1.17], [0.68, 1.2], [0.65, 1.23]], M.gold, { n: 18 }); K.put(bush(), place(0, 1.18, 0, i, [0.62, 0.8, 0.62])); return K; }
// A post of stone with a lantern on it, as they stand all along the street
export function lampPost() { const K = new Kit(); slab(K, 0, 0, 0, 0.78, 0.16, 0.78, M.pale, { b: 0.04 }); slab(K, 0, 0.16, 0, 0.6, 1.05, 0.6, M.pale, { b: 0.04 }); panel(K, 0, 0.3, 0.3, 0.4, 0.74, { t: 0.05 }); slab(K, 0, 1.21, 0, 0.8, 0.14, 0.8, M.pale, { b: 0.05 }); lantern(K, 0, 1.35, 0, 1.0); return K; }
export function rubble(i = 0) { const K = new Kit(); for (let j = 0; j < 9; j++) { const k = 0.25 + 0.85 * luck(j, i) ** 1.6, q = j * 2.4 + i, r = 0.35 + 0.95 * Math.sqrt(j / 9), B = new Kit(); block(B, [0, 0.28 * k, 0], [k, 0.6 * k, 0.78 * k], [M.pale, M.wall, M.ivory][j % 3], { b: 0.07 * k }); K.put(B, place(sin(q) * r, -0.03, cos(q) * r, q * 1.7, 1, 0.2 * sin(q * 7), 0.24 * sin(q * 5))); } return K; }
// A wheel as large as a cart, leaning on whatever is behind it, and two smaller ones
export function spareWheels() { const K = new Kit(); for (const [u, r, n, lean, m, z] of [[0, 1.35, 30, -0.26, M.bronze, 0], [1.35, 0.8, 18, -0.36, M.brass, 0.25], [-1.25, 0.6, 14, -0.42, M.brass, 0.3]]) { const Q = new Kit(); cog(Q, r, n, 0.16, m, { spokes: r > 0.9 ? 8 : 5, back: true }); K.put(Q, place(u, r * cos(lean), z + 0.25 * r, 0, 1, lean)); } return K; }
// An island that comes after nothing: a rock with an arch that led somewhere
export function strayArch() { const K = new Kit(); K.put(greatArch({ to: 0.55 }), place(0, 0, 0)); greatPier(K, -BAY.w / 2); crag(K, -4.2, -5.4, 0, 5.4, 15, 5); return K; }
export function rock(r = 6, h = 20, i = 1) { const K = new Kit(); crag(K, 0, 0, 0, r, h, i); return K; }
// A chain across the street with watches hung on it like washing: w from wall to wall
export function watches(w = 16) {
  const K = new Kit(), sag = 1.7, n = 6; catenary(K, [-w / 2, 0, 0], [w / 2, 0, 0], M.iron, { r: 0.12, sag }); for (let i = 0; i < n; i++) { const f = (i + 0.8) / (n + 0.6), x = (f - 0.5) * w, y = -sag * 4 * f * (1 - f), l = 0.5 + 0.7 * luck(i, 3), r = 0.42 + 0.24 * luck(i, 4), S = new Kit(); rod(S, [0, 0, 0], [0, -l, 0], 0.02, M.gold, 5); torus(S, 0.1, 0.025, M.gold, { p: [0, -l - 0.06, 0], n: 12, k: 4 }); clockFace(S, r, [0, -l - 0.14 - r, 0.02], { hands: [i * 1.9, i * 0.8 + 2], small: true, heart: false }); K.put(S, place(x, y, 0, (luck(i, 6) - 0.5) * 0.9)); } return K;
}

/* ---------- walls that only one or two courts have ---------- */
// A pier by itself, to finish a row of arches
export function pier(who = 3) { const K = new Kit(); greatPier(K, 0, { plain: true }); overPier(K, 0, who); slab(K, 0, BAY.top, 0, 2.6, 1.2, 3.6, ORN.scroll, { b: 0.02 }); collar(K, 0, BAY.top + 1.2, 0, 2.6, 3.6, MOULD.cap(0.4, 0.4), M.pale); slab(K, 0, BAY.top + 1.2, 0, 2.6, 0.4, 3.6, M.pale); pinnacle(K, 0, BAY.top + 1.6, 0, 1.1, 3.4); ledge(K, 3.9); return K; }
const footing = (K, w, d = 4.2) => { slab(K, 0, -6, 0, w, 5.1, d, M.wall, { b: 0.06 }); slab(K, 0, -0.9, 0, w + 0.3, 0.7, d + 0.2, ORN.scroll, { b: 0.02 }); slab(K, 0, -0.22, 0, w + 0.5, 0.32, d + 0.5, M.pale, { b: 0.05 }); ledge(K, w); };
const crown = (K, y, w, d) => { slab(K, 0, y, 0, w, 0.7, d, ORN.scroll, { b: 0.02 }); collar(K, 0, y + 0.7, 0, w, d, MOULD.cap(0.5, 0.5), M.pale); slab(K, 0, y + 0.7, 0, w + 0.1, 0.5, d + 0.1, M.pale); };
// Its front was taken off so that somebody could get at the wheels, and never put back
export function workshop() {
  const K = new Kit(), w = 9.0, H = 11.2; footing(K, w); slab(K, 0, 0, -1.2, w, H, 0.9, DYE.ashlar, { b: 0.04 }); slab(K, 0, 0.3, -0.7, w - 1.6, H - 0.9, 0.1, M.slate, { b: 0 });
  both((s) => { slab(K, s * (w / 2 - 0.6), 0, 0.2, 1.2, H, 2.6, DYE.ashlar, { b: 0.05 }); collar(K, s * (w / 2 - 0.6), 0, 0.2, 1.2, 2.6, MOULD.foot(0.6, 0.24), M.pale); collar(K, s * (w / 2 - 0.6), H - 0.6, 0.2, 1.2, 2.6, MOULD.cap(0.5, 0.25), M.pale); const S = new Kit(); panel(S, 0, 1.2, 1.52, 0.7, 3.6, { t: 0.08 }); panel(S, 0, 5.6, 1.52, 0.7, 3.6, { t: 0.08 }); K.put(S, place(s * (w / 2 - 0.6), 0, 0)); });
  for (const y of [3.9, 7.7]) block(K, [0, y, 0.6], [w - 2.4, 0.36, 0.5], M.bronze, { b: 0.04 }); for (const [x, y, r, n, z, m] of [[-1.35, 3.7, 1.95, 32, 0, M.bronze], [1.75, 2.0, 1.2, 20, 0.02, M.brass], [1.55, 5.6, 1.7, 28, 0.0, M.brass], [-1.6, 7.6, 1.6, 26, 0.02, M.bronze], [0.9, 8.75, 1.05, 18, 0.3, M.brass], [-2.4, 1.2, 0.8, 14, 0.35, M.brass]]) { cog(K, r, n, 0.3, m, { p: [x, y, z], spokes: r > 1.3 ? 7 : 5, back: true }); turned(K, [[0.16, -0.7], [0.16, 0.9], [0, 0.95]], M.iron, { axis: 'z', n: 10, p: [x, y, z] }); }
  crown(K, H, w, 3.6); plate(K, [[-w / 2, H + 1.2], [w / 2, H + 1.2], [w / 2 - 1.5, H + 4.4], [-w / 2 + 1.5, H + 4.4]], -1.5, 1.2, DYE.lead, { b: 0.06 }); for (const x of [-2.2, 2.2]) { const S = new Kit(); plate(S, arched(1.3, 2.1, 8), 0, 0.5, M.pale, { b: 0.04 }); plate(S, arched(0.8, 1.6, 8).map(([a, b]) => [a, b + 0.16]), 0.5, 0.53, M.glow, { back: false, b: 0 }); K.put(S, place(x, H + 1.5, 1.1)); } slab(K, 2.9, H + 3.6, -0.6, 1.1, 3.2, 1.1, M.wall, { b: 0.04 }); slab(K, 2.9, H + 6.8, -0.6, 1.4, 0.3, 1.4, M.pale, { b: 0.04 }); both((s) => pinnacle(K, s * (w / 2 - 0.5), H + 1.2, 0.6, 0.8, 2.6)); return K;
}
// Three bells one over another in a gable, and one place empty
export function bellWall() {
  const K = new Kit(), w = 9.0, n = 12, o = (x, y, a, h) => arched(a, h, 10).map(([u, v]) => [u + x, v + y]).reverse(); footing(K, w);
  const holes = [o(-2.2, 7.0, 2.3, 3.9), o(2.2, 7.0, 2.3, 3.9), o(0, 12.2, 2.6, 4.2), o(0, 0.35, 3.4, 4.9)]; plate(K, [[-w / 2, 0], [w / 2, 0], [w / 2, 11.4], [2.9, 13.4], [2.3, 16.4], [0, 19], [-2.3, 16.4], [-2.9, 13.4], [-w / 2, 11.4]], -1.1, 1.1, DYE.ashlar, { holes, b: 0.05 });
  slab(K, 0, 5.9, 0, w + 0.3, 0.5, 2.7, ORN.scroll, { b: 0.02 }); slab(K, 0, 6.4, 0, w + 0.7, 0.3, 3.1, M.pale, { b: 0.06 }); for (const [x, y, a, h] of [[-2.2, 7.0, 2.3, 3.9], [2.2, 7.0, 2.3, 3.9], [0, 12.2, 2.6, 4.2], [0, 0.35, 3.4, 4.9]]) hoop(K, a / 2, a / 2 + 0.34, 1.25, M.pale, { p: [x, y + h - a / 2, 0], a0: 0, a1: PI, n: 14, b: 0.05 });
  K.put(bell(0.92), place(-2.2, 7.8, 0)); K.put(bell(1.05), place(0, 13.0, 0)); block(K, [-2.2, 9.8, 0], [2.4, 0.2, 0.3], M.oak, { b: 0.02 }); block(K, [0, 15.25, 0], [2.6, 0.22, 0.3], M.oak, { b: 0.02 }); rod(K, [2.2, 10.8, 0], [2.2, 8.4, 0], 0.03, M.iron, 5);
  both((s) => { pinnacle(K, s * (w / 2 - 0.45), 11.3, 0, 0.85, 3.4); both((q) => { slab(K, s * (w / 2 - 0.6), 0, q * 1.2, 1.0, 11.2, 0.5, M.pale, { b: 0.05 }); }); const S = new Kit(); scroll(S, [s * 3.5, 13.2, 0.9], 0.7, 1.2, s > 0 ? 0 : PI, M.pale, { s, w: 0.2, d: 0.2 }); K.put(S, place(0, 0, 0)); }); pinnacle(K, 0, 18.7, 0, 0.7, 2.8); return K;
}
// Shelves of other people's time
export function glassWall() {
  const K = new Kit(), w = 9.0, H = 10.6; footing(K, w); slab(K, 0, 0, -0.9, w, H, 1.2, DYE.ashlar, { b: 0.04 }); both((s) => { slab(K, s * (w / 2 - 0.45), 0, 0.3, 0.9, H, 1.4, M.pale, { b: 0.05 }); });
  for (let j = 0; j < 3; j++) { const y = 0.6 + j * 3.25; slab(K, 0, y - 0.24, 0.3, w - 1.6, 0.24, 1.5, M.pale, { b: 0.04 }); for (let i = 0; i < 3; i++) { const x = (i - 1) * 2.45, N = new Kit(), O = arched(2.0, 2.8, 10).map(([a, b]) => [a + x, b + y]); plate(N, O, -0.29, -0.26, M.slate, { back: false, b: 0 }); hoop(N, 1.0, 1.16, 0.14, M.gold, { p: [x, y + 1.8, -0.24], a0: 0, a1: PI, n: 14, b: 0.02 }); K.put(N, place(0, 0, 0)); if ((i + j * 2) % 5 === 4) continue; const { K: h, G } = hourglass(2.1, 0.2 + 0.15 * ((i * 2 + j) % 5), { posts: 3 }); K.put(h, place(x, y, 0.35)); } }
  crown(K, H, w, 2.6); dome(K, 0, H + 1.2, -0.2, 1.9, 8); both((s) => pinnacle(K, s * (w / 2 - 0.5), H + 1.2, 0.2, 0.9, 3.2)); clockFace(K, 0.8, [0, H + 1.75, 1.2], { hands: [2, 5], small: true, heart: false }); return K;
}
// Columns and nothing behind them. They were to have held a roof up
export function colonnade() {
  const K = new Kit(), w = 10.4, h = 7.2; footing(K, w, 3.4); for (let i = 0; i < 5; i++) { const x = (i - 2) * 2.35; slab(K, x, 0.1, 0, 1.15, 0.9, 1.15, M.pale, { b: 0.04 }); column(K, x, 1.0, 0, h - 1.0, 0.42); } slab(K, 0, h, 0, w, 0.35, 1.3, M.pale, { b: 0.04 }); slab(K, 0, h + 0.35, 0, w - 0.1, 0.8, 1.2, ORN.scroll, { b: 0.02 }); collar(K, 0, h + 1.15, 0, w, 1.3, MOULD.cap(0.4, 0.4), M.pale); slab(K, 0, h + 1.15, 0, w + 0.1, 0.4, 1.4, M.pale); for (const i of [-2, 0, 2]) K.put(urn(i), place(i * 2.35, h + 1.55, 0)); return K;
}
// A row of wheels hung in the open over people's heads, from one mast to another; wheels: [along, down from the girder, radius, teeth]
export const HANGERS = [[-7.6, 1.1, 1.7, 26], [-3.9, 1.4, 2.4, 36], [0.7, 1.0, 2.0, 30], [4.6, 1.5, 2.3, 34], [8.2, 0.9, 1.5, 22]];
export const hangWheel = () => { const K = new Kit(); cog(K, 1, 30, 0.16, M.bronze, { spokes: 7, rim: 0.18 }); hoop(K, 0.42, 0.47, 0.1, M.gold, { n: 28, b: 0.01 }); turned(K, [[0.1, -0.35], [0.1, 0.35]], M.iron, { axis: 'z', n: 10 }); return K; };

/* ---------- what is running out, or has come apart ---------- */
// Sand as it lies: high in the middle, slipping at its foot; smooth, however near it is looked at
export function dune(w, h, seed = 1) {
  const K = new Kit(), n = rich() ? 36 : 20, m = rich() ? 9 : 6, [a, b] = M.sand.c, base = [], H = (x, z) => { const r = Math.hypot(x, z), t = Math.min(1, r / (1 + 0.14 * sin(Math.atan2(x, z) * 3 + seed) + 0.08 * sin(Math.atan2(x, z) * 5 + seed * 2))); return h * (1 - t) ** 1.25 * (1 + 0.05 * sin(r * 19 + seed + 2 * sin(x * 4))) - 0.02; };
  for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const q = (i / n) * TAU, r = (j / m) * 1.24, x = sin(q) * r, z = cos(q) * r, e = 0.02, y = H(x, z), nx = -(H(x + e, z) - y) / e / (w / 2), nz = -(H(x, z + e) - y) / e / (w / 2), l = Math.hypot(nx, 1, nz), t = 0.4 + 0.6 * Math.max(0, y / h); K.pos.push(x * w / 2, y, z * w / 2); K.nor.push(nx / l, 1 / l, nz / l); K.uv.push(x, z); K.col.push(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t); K.sw.push(1.25 / 255); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = j * n + i, q = j * n + ((i + 1) % n); K.idx.push(p, p + n, q, q, p + n, q + n); } return K;
}
// It comes from a spout high up, and has been coming for a long time
export function sandFall(h = 13) { const K = new Kit(); turned(K, times(9, (i) => { const t = i / 8; return [0.07 + 0.07 * t ** 2 + 0.02 * sin(i * 2), h * (1 - t)]; }), M.sand, { n: 10 }); turned(K, [[0.5, h + 0.7], [0.22, h - 0.05], [0.34, h - 0.05], [0.62, h + 0.8], [0.62, h + 1.1]], M.bronze, { n: 16 }); return K; }
// A piece of the dial that has come out of the floor: r long, as thick as the street
export function dialShard(i = 0) {
  const K = new Kit(), r = 8.2, a = 0.42, S = new Kit(), arc = (q, u, v, n = 8) => times(n + 1, (k) => { const t = u + ((v - u) * k) / n; return [sin(t) * q, cos(t) * q]; }), jag = times(5, (k) => [sin(-a) * (1.2 + k * 1.4) + 0.3 * sin(k * 4 + i), cos(-a) * (1.2 + k * 1.4)]); plate(S, [...jag, ...arc(r, -a, a), ...times(4, (k) => { const q = 6.4 - k * 1.7; return [sin(a) * q + 0.3 * sin(k * 5 + i), cos(a) * q]; })], -0.9, 0, M.ivory, { b: 0.05 });
  const flat = (q0, q1, m, z) => plate(S, [...arc(q1, -a * 0.96, a * 0.96), ...arc(q0, a * 0.96, -a * 0.96)], z - 0.02, z, m, { back: false, b: 0 }); flat(4.2, 6.6, M.slate, 0.02); flat(7.2, 7.4, M.gold, 0.03); flat(3.9, 4.05, M.gold, 0.03); S.put(numeral(i, 1.7, M.ivory, { d: 0.05, fat: 1.4 }), place(0, 5.4, 0.05)); K.put(S, place(0, 0, 0, 0, 1, -PI / 2)); for (let j = 0; j < 8; j++) { const s = 0.25 + 0.7 * luck(j, i), B = new Kit(); block(B, [0, 0, 0], [s * 1.3, s * 0.8, s], [M.wall, M.pale][j % 2], { b: 0.08 * s }); K.put(B, place((luck(j, 2) - 0.5) * 5, -1.4 - 2.4 * luck(j, 3), -3 - 4 * luck(j, 4), j, 1, j * 1.3, j)); } return K;
}
