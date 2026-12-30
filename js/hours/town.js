// The large pieces Clock Street is put together from, after its painting: arches three times as high as they need to be, on rock that stands on
// nothing. Every piece stands on y = 0 and faces +z. They are plain shapes with good edges, for the whole of it has to fit on a phone.
import { T } from '../gfx.js';
import { Kit, place, M, ORN, tint, block, slab, plate, turned, ball, hoop, torus, rod, tube, bar, leaf, cog, disc, strip, scroll, hand, sweep, arc, sides, times, both, rich, PI, TAU, sin, cos, hypot } from './carve.js';
import { arched, baluster, collar, column, face, figure, finial, MOULD, panel } from './parts.js';

const cloth = (lo, hi) => ({ c: [new T.Color(lo), new T.Color(hi)], band: 'plain', across: 5 });
// What the rest of the realm has not got: what a hundred years of rain do to copper, bare rock, and the little that grows on it
export const DYE = { lead: { ...cloth(0x3d4b56, 0x8093a0), lay: 8 }, leaf: { ...cloth(0x3a4018, 0x9a9a48), lay: 9 }, rock: { ...cloth(0x6c5e4e, 0xb5a48c), lay: 4 }, moss: { ...cloth(0x40451c, 0x8a8c40), lay: 9 },
  ashlar: { ...M.ivory, band: 'aged', across: 7.4 }, figure: { ...M.pale, lay: 16 } };
const both4 = (f) => { for (let i = 0; i < 4; i++) f(i); };
const thin = (K, x, y, z, w, h, d, m) => block(K, [x, y + h / 2, z], [w, h, d], m, { b: 0 });
const moved = (P, x, y) => P.map(([a, b]) => [a + x, b + y]);

// sheets of lead between gilded ribs, a lantern and a spike
export function dome(K, x, y, z, r, ribs = 8) {
  const O = [[1.0, 0.16], [1.0, 0.4], [0.95, 0.62], [0.82, 0.84], [0.6, 1.03], [0.36, 1.14], [0.16, 1.19]].map(([a, b]) => [a * r, b * r]);
  turned(K, [[r * 1.12, 0], [r * 1.12, r * 0.1], [r * 1.02, r * 0.16]], M.pale, { n: 20, p: [x, y, z] }); turned(K, O, DYE.lead, { n: 24, p: [x, y, z] });
  for (let i = 0; i < ribs; i++) { const a = ((i + 0.5) / ribs) * TAU; strip(K, O.map(([q, v]) => [x + sin(a) * q * 1.005, y + v, z + cos(a) * q * 1.005]), r * 0.09, r * 0.05, M.gold, [sin(a), 0, cos(a)]); }
  turned(K, [[r * 1.03, r * 0.16], [r * 1.07, r * 0.2], [r * 1.03, r * 0.25]], M.gold, { n: 24, p: [x, y, z] });
  turned(K, [[r * 0.2, 0], [r * 0.24, r * 0.06], [r * 0.15, r * 0.1], [r * 0.14, r * 0.3], [r * 0.22, r * 0.36], [r * 0.1, r * 0.46], [r * 0.06, r * 0.56], [r * 0.1, r * 0.62], [0.01, r * 1.35]], M.gold, { n: 10, p: [x, y + r * 1.17, z] });
}
// a sharp little pyramid on its own block, as stands at every corner here
export function pinnacle(K, x, y, z, w, h) { slab(K, x, y, z, w, h * 0.22, w, M.pale, { b: 0.03 }); slab(K, x, y + h * 0.22, z, w * 1.25, h * 0.05, w * 1.25, M.gold, { b: 0.02 }); turned(K, [[w * 0.72, h * 0.27], [w * 0.62, h * 0.31], [w * 0.1, h * 0.9], [w * 0.16, h * 0.92], [0, h]], M.gold, { n: 4, from: PI / 4, p: [x, y, z] }); }

// Vase balusters between panelled posts with a coping
export function parapet(K, P, y, h = 0.95, { posts = true } = {}) {
  const B = baluster(h * 0.72);
  for (let i = 0; i < P.length; i++) {
    const [x, z] = P[i]; if (posts) { slab(K, x, y, z, 0.5, h * 1.02, 0.5, M.pale, { b: 0.03 }); slab(K, x, y + h * 1.02, z, 0.66, 0.13, 0.66, M.pale, { b: 0.05 }); slab(K, x, y, z, 0.6, h * 0.2, 0.6, M.pale, { b: 0.03 }); } if (!i) continue;
    const [u, v] = P[i - 1], l = hypot(x - u, z - v), S = new Kit(), n = Math.max(1, Math.round(l / 0.46)); slab(S, 0, 0, 0, l, h * 0.15, 0.36, M.pale, { b: 0.03 }); slab(S, 0, h * 0.84, 0, l, h * 0.16, 0.42, M.pale, { b: 0.05 });
    for (let j = 0; j < n; j++) S.put(B, place(((j + 0.5) / n - 0.5) * l, h * 0.14, 0)); K.put(S, place((x + u) / 2, y, (z + v) / 2, Math.atan2(-(z - v), x - u)));
  }
}
const BAL = () => baluster(0.86);
// n steps down from y0 at the origin to y1, w wide, going towards +z; with solid cheeks and rails
export function flight(w, y0, y1, long, { down = 6 } = {}) {
  const K = new Kit(), n = Math.max(3, Math.round(Math.abs(y0 - y1) / 0.24)), t = long / n; for (let i = 0; i < n; i++) { const y = y0 + ((y1 - y0) * (i + 1)) / n; slab(K, 0, y - 0.5, (i + 0.5) * t, w, 0.5, t + 0.04, i % 2 ? M.ivory : M.pale, { b: 0.025 }); }
  both((s) => { const S = new Kit(); plate(S, [[0, Math.min(y0, y1) - down], [long, Math.min(y0, y1) - down], [long, y1 + 0.24], [0, y0 + 0.24]], -0.22, 0.22, M.wall, { b: 0.03 }); K.put(S, place(s * (w / 2 + 0.2), 0, 0, -PI / 2)); rod(K, [s * (w / 2 + 0.2), y0 + 1.05, 0], [s * (w / 2 + 0.2), y1 + 1.05, long], bar(0.36, 0.2, 0.03), M.pale); const m = Math.round(long / 0.46); for (let i = 0; i < m; i++) { const q = (i + 0.5) / m; K.put(BAL(), place(s * (w / 2 + 0.2), y0 + (y1 - y0) * q + 0.24, q * long)); } for (const [z, y] of [[0, y0], [long, y1]]) { slab(K, s * (w / 2 + 0.2), y - 0.3, z, 0.5, 1.6, 0.5, M.pale); slab(K, s * (w / 2 + 0.2), y + 1.3, z, 0.68, 0.14, 0.68, M.pale, { b: 0.05 }); } });
  return K;
}
// a footbridge along x, its road at 0
export function span(l, w = 3) { const K = new Kit(), r = l / 2 - 0.6, n = 14, o = times(n + 1, (i) => { const a = PI - (PI * i) / n; return [cos(a) * r, -r * 0.55 - 0.55 + sin(a) * r * 0.55]; }); plate(K, [[-l / 2, 0], [-l / 2, -r * 0.55 - 0.6], ...o, [l / 2, -r * 0.55 - 0.6], [l / 2, 0]], -w / 2 + 0.1, w / 2 - 0.1, M.ivory, { b: 0.04 }); slab(K, 0, 0, 0, l, 0.2, w, M.pale); both((s) => parapet(K, [[-l / 2, s * (w / 2 - 0.15)], [0, s * (w / 2 - 0.15)], [l / 2, s * (w / 2 - 0.15)]], 0.2, 0.85)); return K; }
// What it all stands on: a cliff that was torn out of the ground, split into columns, each broken off at its own depth, with grass where there is a ledge
const luck = (i, k) => { const v = sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
function shard(K, x, z, r, top, deep, lean, i) {
  const n = 5 + (i % 2), at = (t, k, y) => times(n, (j) => { const a = (j / n) * TAU + luck(i, 1) * 6, q = r * k * (0.78 + 0.44 * luck(i * 7 + j, 2)); return [x + sin(a) * q + lean[0] * t, y - (t && t < 1 ? 0.12 * r * luck(i + j, 5) : t ? 0 : 0.16 * r * luck(i + j, 6)), z + cos(a) * q + lean[1] * t]; });
  const h = top + deep, R = [at(0, 1, top), at(0.32, 1.04, top - h * 0.3), at(0.7, 0.8, top - h * 0.68), at(1, 0.22, -deep)], c = [x, top + 0.05, z];
  for (let j = 0; j < n; j++) { const q = (j + 1) % n; leaf(K, [c, R[0][j], R[0][q], R[0][q]], DYE.rock, 1.1); for (let k = 1; k < 4; k++) leaf(K, [R[k][j], R[k][q], R[k - 1][q], R[k - 1][j]], DYE.rock, (0.82 + 0.3 * luck(i * 5 + j, 3 + k)) * (1.06 - 0.16 * k)); }
}
export function crag(K, x, y, z, r, h, seed = 1) {
  const S = new Kit(), n = rich() ? 34 : 20;
  for (let i = 0; i < n; i++) { const q = Math.sqrt((i + 0.3) / n), a = i * 2.39996 + seed, u = luck(i, seed), d = r * q * 0.94, k = r * (0.2 + 0.13 * luck(i, seed + 9)); shard(S, sin(a) * d, cos(a) * d, k, -q * q * r * 0.42 * (0.3 + u), h * (1 - 0.72 * q ** 1.7) * (0.62 + 0.5 * u), [-sin(a) * d * 0.4, -cos(a) * d * 0.4], i + seed * 40); }
  for (let i = 0; i < 0; i++) { const a = luck(i, seed + 3) * TAU, d = r * (0.72 + 0.26 * luck(i, seed + 4)), px = sin(a) * d, pz = cos(a) * d, py = -0.05 - (d / r) ** 2 * r * 0.1, l = 0.35 + 0.55 * luck(i, seed + 5), b = luck(i, seed + 6) * TAU, w = 0.07 + 0.1 * luck(i, 8); leaf(S, [[px - cos(b) * w, py, pz + sin(b) * w], [px + cos(b) * w, py, pz - sin(b) * w], [px + sin(b) * l * 0.4 + 0.02, py + l, pz + cos(b) * l * 0.4], [px + sin(b) * l * 0.4 - 0.02, py + l, pz + cos(b) * l * 0.4]], DYE.leaf); }
  // roots that found nothing below
  if (rich()) for (let i = 0; i < 4; i++) { const a = luck(i, seed + 12) * TAU, d = r * 0.86, l = 3 + 3 * luck(i, seed + 13); tube(S, times(6, (k) => [sin(a) * d * (1 - k * 0.03) + 0.4 * sin(k * 1.7 + i), -r * 0.2 - (k * l) / 5, cos(a) * d * (1 - k * 0.03) + 0.35 * cos(k * 2.1 + i)]), 0.07, { ...DYE.rock, c: [new T.Color(0x2c2119), new T.Color(0x4a392b)] }, { n: 4, size: (t) => 1.2 - t }); }
  K.put(S, place(x, y, z));
}
// a piece of it that never came down, about a metre across
// Ivy fallen over an edge: w wide and l long at its longest, against whatever is behind z = 0
export function ivy(w, l, seed = 1) {
  const K = new Kit(), n = Math.round(w * l * (rich() ? 62 : 16)), k = rich() ? 0.68 : 1.3;
  for (let i = 0; i < n; i++) { const u = luck(i, seed), x = (u - 0.5) * w, long = l * (0.3 + 0.7 * Math.abs(sin(u * 9 + seed) * cos(u * 4.1 + seed * 2))), t = luck(i, seed + 1) ** 1.3, y = -t * long + 0.45 * luck(i, seed + 7) * Math.abs(sin(u * 13 + seed)), z = 0.05 + 0.16 * luck(i, seed + 2) * (1 - t * 0.5), a = luck(i, seed + 3) * TAU, q = (0.09 + 0.08 * luck(i, seed + 4)) * k, X = cos(a) * q, Y = sin(a) * q, d = (luck(i, seed + 5) - 0.5) * q; leaf(K, [[x - X, y - Y, z], [x + Y * 0.7, y - X * 0.7, z + 0.05 + d], [x + X, y + Y, z + 0.02], [x - Y * 0.7, y + X * 0.7, z + 0.05 - d]], DYE.leaf, 0.7 + 0.6 * luck(i, seed + 6)); }
  return K;
}
// A low bush: leaves turned every way about a small round
export function bush() {
  const K = new Kit(), n = rich() ? 90 : 30, k = rich() ? 1 : 1.6;
  for (let i = 0; i < n; i++) { const y = luck(i, 31), a = i * 2.39996, r = Math.sqrt(1 - y * y * 0.8) * (0.72 + 0.4 * luck(i, 32)), q = (0.13 + 0.08 * luck(i, 33)) * k, N = [sin(a) * r, 0.1 + y * 0.8, cos(a) * r], b = luck(i, 34) * TAU, U = [cos(a), 0.3 * sin(b), -sin(a)], V = [-sin(a) * y, 0.9, -cos(a) * y], c = cos(b) * q, s = sin(b) * q, P = (f, g) => N.map((v, j) => v + U[j] * f + V[j] * g); leaf(K, [P(-c, -s), P(s * 0.6, -c * 0.6), P(c, s), P(-s * 0.6, c * 0.6)], DYE.leaf, 0.55 + 0.75 * y); }
  return K;
}
export function boulder() { const K = new Kit(); shard(K, 0, 0, 0.75, 0.6, 1.0, [0.1, 0.05], 3); shard(K, 0.42, 0.22, 0.5, 0.42, 0.7, [-0.1, 0], 8); shard(K, -0.4, -0.15, 0.48, 0.35, 0.55, [0.1, 0.05], 5); return K; }
// A girder over the street, l long, its underside at 0: heavy flanges, crossed bars between them, and a bracket at either end that is all wheels
export function truss(l) {
  const K = new Kit(), n = Math.round(l / 1.05);
  for (const y of [0.12, 1.28]) { block(K, [0, y, 0], [l, 0.24, 1.0], M.bronze, { b: 0.04 }); both((s) => block(K, [0, y, s * 0.52], [l, 0.1, 0.08], M.gold, { b: 0.02 })); }
  for (const z of [-0.36, 0.36]) for (let i = 0; i < n; i++) { const a = -l / 2 + (i * l) / n, b = a + l / n; rod(K, [a, 0.22, z], [b, 1.18, z], bar(0.13, 0.1, 0), M.brass); rod(K, [a, 1.18, z + 0.06], [b, 0.22, z + 0.06], bar(0.13, 0.1, 0), M.brass); if (rich()) ball(K, [(a + b) / 2, 0.7, z + 0.09], 0.12, M.gold, 6); }
  both((s) => { const X = s * (l / 2), R = 3.3, P = times(12, (i) => { const a = (i / 11) * PI / 2; return [X - s * (R - sin(a) * (R - 0.25)), -R + cos(a) * (R - 0.05)]; });
    for (const z of [-0.36, 0.36]) { tube(K, P.map(([x, y]) => [x, y, z]), bar(0.36, 0.3, 0.03), M.bronze); tube(K, P.map(([x, y]) => [x, y + 0.02, z + (z > 0 ? 0.17 : -0.17)]), bar(0.1, 0.08, 0), M.gold); }
    slab(K, X - s * 0.2, -R - 0.5, 0, 0.5, R + 0.5, 1.0, M.bronze, { b: 0.05 }); slab(K, X - s * 0.35, -R - 0.7, 0, 0.8, 0.4, 1.1, M.brass, { b: 0.08 }); turned(K, [[0.34, -0.56], [0.34, 0.56]], M.brass, { axis: 'z', n: 14, p: [X - s * (R - 0.05), -0.12, 0] }); disc(K, 0.22, 0, 0.1, M.gold, { n: 12, p: [X - s * (R - 0.05), -0.12, 0.58] });
    for (const [x, y, r] of [[0.95, -0.72, 0.62], [1.95, -0.42, 0.34], [0.72, -1.72, 0.34]]) { hoop(K, r * 0.8, r, 0.2, M.brass, { p: [X - s * x, y, 0], n: 20, b: 0.02 }); cog(K, r * 0.72, 12, 0.12, M.bronze, { p: [X - s * x, y, 0], spokes: 5 }); } });
  return K;
}

/* ---------- small things ---------- */
// A squat gilded lantern, to stand on a post; k: how large
export function lantern(K, x, y, z, k = 1) {
  const S = new Kit(); turned(S, [[0.3, 0], [0.32, 0.07], [0.2, 0.13], [0.12, 0.22], [0.27, 0.32], [0.3, 0.38]], M.bronze, { n: 8 }); turned(S, [[0.17, 0.38], [0.2, 0.95]], M.glow, { n: 6 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; rod(S, [sin(a) * 0.26, 0.36, cos(a) * 0.26], [sin(a) * 0.28, 1.0, cos(a) * 0.28], 0.026, M.brass, 5); } turned(S, [[0.29, 0.64], [0.31, 0.67], [0.29, 0.7]], M.gold, { n: 8 });
  turned(S, [[0.31, 0.96], [0.36, 1.0], [0.34, 1.06], [0.2, 1.24], [0.1, 1.32], [0.13, 1.38], [0.05, 1.44], [0, 1.66]], M.brass, { n: 8 }); K.put(S, place(x, y, z, 0, k));
}
export function gearsLeaning(K, x, z, yaw) { const S = new Kit(); for (const [u, r, n, lean, m] of [[0, 0.95, 24, -0.3, M.bronze], [0.95, 0.62, 16, -0.42, M.brass], [-0.75, 0.45, 13, -0.5, M.brass]]) { const Q = new Kit(); cog(Q, r, n, 0.14, m, { spokes: r > 0.6 ? 6 : 4, back: true }); S.put(Q, place(u, r * cos(lean), 0.25 * r, 0, 1, lean)); } K.put(S, place(x, 0, z, yaw)); }
// A crack across the flags, and the weeds that found it
export function crack(K, x, z, l, yaw, weeds = true) { const S = new Kit(), P = times(8, (i) => [sin(i * 2.3 + l) * 0.16 * (i % 7 ? 1 : 0), 0.04, (i / 7 - 0.5) * l]); tube(S, P, [[-0.035, 0], [0.035, 0], [0, 0.006]], M.night, { up: [0, 1, 0], ends: false, size: (t) => 1.1 - Math.abs(t * 2 - 1) }); tube(S, [P[4], [P[4][0] + 0.3, 0.04, P[4][2] + 0.26], [P[4][0] + 0.44, 0.04, P[4][2] + 0.62]], [[-0.03, 0], [0.03, 0], [0, 0.006]], M.night, { up: [0, 1, 0], ends: false, size: (t) => 1 - t * 0.8 }); if (weeds && 0) for (let i = 0; i < 6; i++) { const p = P[1 + (i % 6)], a = i * 2.1; leaf(S, [[p[0] - 0.03, 0.03, p[2]], [p[0] + 0.05, 0.03, p[2] + 0.02], [p[0] + sin(a) * 0.12, 0.18 + (i % 3) * 0.05, p[2] + cos(a) * 0.1], [p[0] + sin(a) * 0.11, 0.18 + (i % 3) * 0.05, p[2] + cos(a) * 0.1]], DYE.leaf); } K.put(S, place(x, 0, z, yaw)); }

/* ---------- Jack of the clock ---------- */
// A man of brass, slim and jointed, his face without a feature; both his hands are on a long hammer. [x, y, z] of each joint, s: the side
function jack({ spear = false } = {}) {
  const K = new Kit(), g = M.gold, d = M.gold, o = M.gold, limb = (P, r, m, size) => tube(K, P, r, m, { n: 8, size });
  both((s) => {
    limb([[s * 0.13, 1.0, 0], [s * 0.16, 0.82, 0.03], [s * 0.165, 0.56, 0.03]], 0.105, g, (t) => 1.12 - 0.35 * t); ball(K, [s * 0.165, 0.54, 0.035], 0.085, o, 9); turned(K, [[0.03, -0.02], [0.075, 0], [0.03, 0.03]], o, { n: 8, axis: 'z', p: [s * 0.165, 0.54, 0.12] });
    limb([[s * 0.165, 0.52, 0.02], [s * 0.17, 0.36, -0.015], [s * 0.17, 0.1, 0]], 0.085, g, (t) => 0.95 + 0.3 * sin(t * 2.6) - 0.35 * t); block(K, [s * 0.175, 0.05, 0.07], [0.13, 0.1, 0.32], d, { b: 0.04 }); turned(K, [[0.085, 0.09], [0.1, 0.11], [0.075, 0.16]], o, { n: 9, p: [s * 0.17, 0, 0] });
    turned(K, [[0.02, 0.16], [0.1, 0.12], [0.15, 0.02], [0.13, -0.06], [0.08, -0.09]], g, { n: 10, p: [s * 0.29, 1.56, 0] }); plate(K, [[s * 0.06, 0.96], [s * 0.2, 0.98], [s * 0.24, 0.8], [s * 0.15, 0.72], [s * 0.07, 0.8]], 0.1, 0.13, d, { b: 0.01 });
  });
  turned(K, [[0.1, 0.92], [0.17, 0.98], [0.19, 1.05], [0.13, 1.16]], g, { n: 12 }); turned(K, [[0.185, 1.03], [0.2, 1.05], [0.185, 1.08]], o, { n: 12 }); turned(K, [[0.12, 1.12], [0.135, 1.2], [0.125, 1.24]], d, { n: 12 });
  turned(K, [[0.13, 1.22], [0.19, 1.34], [0.235, 1.5], [0.2, 1.6], [0.08, 1.65]], g, { n: 14, p: [0, 0, 0.01] }); cog(K, 0.075, 8, 0.03, o, { p: [0, 1.46, 0.235], spokes: 0 });
  turned(K, [[0.055, 1.62], [0.05, 1.7], [0.06, 1.72]], d, { n: 8 }); turned(K, [[0.03, 1.69], [0.085, 1.74], [0.105, 1.83], [0.105, 1.9], [0.075, 1.98], [0, 2.01]], g, { n: 12, p: [0, 0, 0.01] }); plate(K, [[-0.012, 1.75], [0.012, 1.75], [0.012, 1.93], [-0.012, 1.93]], 0.1, 0.13, o, { b: 0.004 }); both((s) => { block(K, [s * 0.042, 1.86, 0.108], [0.045, 0.014, 0.02], M.night, { b: 0 }); turned(K, [[0.04, 0], [0.04, 0.03], [0.02, 0.05]], o, { axis: 'x', n: 8, p: [s > 0 ? 0.09 : -0.13, 1.84, 0.01] }); });
  // the haft stands beside him, and he holds it high and low
  const X = spear ? 0.3 : 0.62, top = spear ? 2.7 : 2.26, H = [[spear ? 0.3 : 0.08, 0.1, 0.36], [X, top, 0.36]], on = (t) => H[0].map((v, i) => v + (H[1][i] - v) * t), a = on(spear ? 0.42 : 0.5), b = on(spear ? 0.56 : 0.66);
  for (const [s, h] of [[1, b], [-1, a]]) { const e = s > 0 ? [0.4, 1.24, 0.14] : [-0.26, 1.22, 0.24]; limb([[s * 0.3, 1.53, 0], [s * 0.35, 1.4, 0.04], e], 0.066, g); ball(K, e, 0.066, o, 8); limb([e, [(e[0] + h[0]) / 2, (e[1] + h[1]) / 2 - 0.02, (e[2] + h[2]) / 2], h], 0.058, g, (t) => 1.15 - 0.4 * t); ball(K, h, 0.07, d, 8); }
  rod(K, H[0], H[1], 0.024, M.oak, 7); if (spear) turned(K, [[0.03, -0.08], [0.05, 0], [0.09, 0.1], [0, 0.5]], o, { n: 4, p: H[1] }); else { const S = new Kit(); turned(S, [[0, -0.27], [0.1, -0.27], [0.125, -0.23], [0.125, -0.17], [0.095, -0.13], [0.095, 0.13], [0.125, 0.17], [0.125, 0.23], [0.1, 0.27], [0, 0.27]], g, { axis: 'x', n: 14 }); K.put(S, place(...H[1], 0.35)); }
  return K;
}
// He stands on a panelled pedestal of bronze, k times the size of a man. Nobody has seen him strike
export function automaton(k = 1.5, how) {
  const K = new Kit(); slab(K, 0, 0, 0, 1.8, 0.3, 1.8, M.pale, { b: 0.04 }); collar(K, 0, 0.3, 0, 1.36, 1.36, MOULD.foot(0.3, 0.16), M.bronze); slab(K, 0, 0.3, 0, 1.36, 1.5, 1.36, M.bronze, { b: 0.03 });
  for (let i = 0; i < 4; i++) { const F = new Kit(); panel(F, 0, 0.66, 0.68, 1.1, 0.96, { m: M.brass, ground: M.oak, t: 0.09, out: 0.06 }); hoop(F, 0.24, 0.31, 0.04, M.gold, { p: [0, 1.14, 0.72], n: 18, b: 0.01 }); cog(F, 0.17, 9, 0.05, M.brass, { p: [0, 1.14, 0.72], spokes: 0 }); K.put(F, place(0, 0, 0, (i * PI) / 2)); }
  collar(K, 0, 1.7, 0, 1.36, 1.36, MOULD.cap(0.26, 0.2), M.brass); slab(K, 0, 1.7, 0, 1.4, 0.26, 1.4, M.brass, { b: 0.02 }); K.put(jack(how), place(0, 1.95, 0, 0, k)); return K;
}

/* ---------- dials ---------- */
// A numeral cut from bars, h high; its middle at the origin
const FIG = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
export function numeral(i, h, m, { d = 0.03, fat = 1, serif = true } = {}) {
  const K = new Kit(), w = { I: 0.26, V: 0.62, X: 0.62 }, t = 0.13 * h * fat, thin = 0.06 * h * fat; let x = -[...FIG[i]].reduce((a, c) => a + w[c], 0) * h / 2;
  const stroke = (a, b, q) => { const l = hypot(b - a, h), S = new Kit(); block(S, [0, 0, 0], [q, l * 0.98, d], m, { b: 0 }); K.put(S, place((a + b) / 2, 0, 0, 0, 1, 0, -Math.atan2(b - a, h))); };
  for (const c of FIG[i]) { const u = w[c] * h, o = x + u / 2; if (c === 'I') stroke(o, o, t); else if (c === 'V') { stroke(x + 0.08 * h, o, t); stroke(x + u - 0.08 * h, o, thin); } else { stroke(x + u - 0.1 * h, x + 0.1 * h, thin); stroke(x + 0.1 * h, x + u - 0.1 * h, t); } if (serif) { const f = c === 'I' ? [[o, 0.5], [o, -0.5]] : c === 'V' ? [[o, 0.5]] : [[o, 0.5], [o, -0.5]]; for (const [q, s] of f) block(K, [q, s * h * 0.985, 0], [u * 0.96, thin * 0.8, d], m, { b: 0 }); } x += u; }
  return K;
}
// White ring, black figures, and in the middle a blue one full of brass; r to the outside of its frame. teeth: the frame is itself a wheel
export function clockFace(K, r, [x, y, z], { hands = [0.9, 2.3], teeth = 0, heart = true, small = false } = {}) {
  const S = new Kit(), n = 40, at = (a, q) => [sin(a) * q, cos(a) * q];
  if (teeth) cog(S, r * 1.16, teeth, r * 0.16, M.bronze, { p: [0, 0, -r * 0.13], spokes: 0, back: true });
  hoop(S, r * 0.88, r, r * 0.09, M.brass, { n, b: r * 0.03 }); torus(S, r * 0.985, r * 0.024, M.gold, { p: [0, 0, r * 0.08], n, k: 5 }); torus(S, r * 0.89, r * 0.016, M.gold, { p: [0, 0, r * 0.085], n, k: 4 }); disc(S, r * 0.89, 0, r * 0.05, M.pale, { n });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, q = r * (small ? 0.68 : 0.7), [u, v] = at(a, q); S.put(numeral(i, r * (small ? 0.26 : 0.2), M.night, { d: 0.02, fat: 1.05, serif: !small && rich() }), place(u, v, r * 0.032, 0, 1, 0, -a)); }
  if (rich() && !small) for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, b = new Kit(), [u, v] = at(a, r * 0.84); block(b, [0, 0, 0], [r * (i % 5 ? 0.012 : 0.026), r * 0.045, 0.02], M.night, { b: 0 }); S.put(b, place(u, v, r * 0.03, 0, 1, 0, -a)); } hoop(S, r * 0.8, r * 0.812, r * 0.03, M.brass, { n, b: 0 });
  if (heart) { hoop(S, r * 0.52, r * 0.57, r * 0.05, M.gold, { n: 32, b: r * 0.012 }); disc(S, r * 0.53, 0, r * 0.066, M.enamel, { n: 32 }); for (const q of [0.38, 0.22]) hoop(S, r * (q - 0.022), r * q, r * 0.045, M.brass, { n: 26, b: 0.004 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; rod(S, [...at(a, r * 0.05), r * 0.035], [...at(a, r * 0.53), r * 0.035], bar(r * 0.022, r * 0.02, 0), M.brass); } }
  for (const [i, a] of (hands || []).entries()) { const H = new Kit(); hand(H, r * (i ? 0.8 : 0.56), r * (i ? 0.055 : 0.075), M.gold, { d: r * 0.045 }); S.put(H, place(0, 0, r * (0.085 + i * 0.05), 0, 1, 0, -a)); } K.put(S, place(x, y, z));
}

/* ---------- the great arcade ---------- */
export const BAY = { w: 9.4, r: 3.2, spring: 9.6, top: 15.0 };
const cap2 = (K, x, y, w, d, h, o, m = M.pale) => collar(K, x, y, 0, w, d, MOULD.cap(h, o), m);
const moved2 = (P, x, y) => P.map(([a, b]) => [a + x, b + y]);
// Somebody robed, cut in white stone, 1.82 high: weight on one leg, the cloth falling in folds; `who` says what is held
function saint(who = 0) {
  const K = new Kit(), m = DYE.figure, n = rich() ? 26 : 12, s = who % 2 ? -1 : 1, P = [[0.27, 0], [0.285, 0.05], [0.235, 0.35], [0.205, 0.7], [0.2, 0.92], [0.165, 1.08], [0.16, 1.14], [0.185, 1.28], [0.19, 1.38], [0.14, 1.47], [0.065, 1.52], [0.055, 1.6]]; turned(K, P, m, { n, ripple: 0.05 });
  for (let i = 0; i < K.pos.length; i += 3) { const y = K.pos[i + 1], a = Math.atan2(K.pos[i], K.pos[i + 2]), f = 1 + 0.09 * sin(a * 5 + y * 2.2 + who) * (y < 1.1 ? 1 : 0.3) + 0.14 * Math.max(0, cos(a - s * 0.6)) * Math.exp(-((y - 0.55) ** 2) * 9); K.pos[i] = K.pos[i] * f + s * 0.05 * sin(y * 2.4); K.pos[i + 2] *= f * 0.86; }
  const X = s * 0.02; turned(K, [[0.02, 1.57], [0.07, 1.6], [0.094, 1.68], [0.092, 1.76], [0.06, 1.82], [0, 1.835]], m, { n: 12, p: [X, 0, 0.02] }); turned(K, [[0.105, 1.62], [0.118, 1.72], [0.1, 1.82], [0, 1.87]], m, { n: 10, p: [X, 0, -0.025] }); block(K, [X, 1.69, 0.115], [0.022, 0.05, 0.03], m, { b: 0.006 });
  // a cloak from the shoulder to the hip, one arm bent to hold something, the other down
  for (let i = 0; i < 4; i++) tube(K, [[s * 0.15, 1.42 - i * 0.03, 0.1], [s * 0.02, 1.2 - i * 0.06, 0.2], [-s * 0.16, 0.98 - i * 0.06, 0.15], [-s * 0.22, 0.6 - i * 0.05, 0.04 - i * 0.02]], 0.035, m, { n: 5 });
  tube(K, [[-s * 0.18, 1.38, 0], [-s * 0.26, 1.14, 0.03], [-s * 0.15, 1.06, 0.2], [-s * 0.03, 1.14, 0.25]], 0.052, m, { n: 7, size: (t) => 1.25 - 0.5 * t }); tube(K, [[s * 0.18, 1.38, 0], [s * 0.25, 1.12, 0.02], [s * 0.25, 0.86, 0.09]], 0.052, m, { n: 7, size: (t) => 1.25 - 0.5 * t });
  if (who % 3 === 0) block(K, [-s * 0.02, 1.2, 0.27], [0.2, 0.26, 0.05], m, { b: 0.015 }); else if (who % 3 === 1) turned(K, [[0.07, -0.1], [0.07, -0.08], [0.015, 0], [0.07, 0.08], [0.07, 0.1]], M.gold, { n: 9, p: [-s * 0.02, 1.24, 0.27] }); else rod(K, [-s * 0.02, 0.1, 0.3], [-s * 0.05, 1.95, 0.22], 0.018, M.gold, 6);
  return K;
}
// Iron links along the curve a chain really takes, each turned a quarter from the last
export function catenary(K, a, b, m, { r = 0.3, sag = 2 } = {}) {
  const P = (f) => [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * f - (k === 1 ? sag * 4 * f * (1 - f) : 0)), Q = times(61, (i) => P(i / 60)), D = [0]; for (let i = 1; i < 61; i++) D.push(D[i - 1] + hypot(...Q[i].map((v, k) => v - Q[i - 1][k])));
  const L = new Kit(), k = rich() ? 12 : 8; sweep(L, times(k, (i) => { const q = (i / k) * TAU; return { o: [cos(q) * r * 0.56, sin(q) * r, 0], x: [cos(q), sin(q) * 0.6, 0], y: [0, 0, 1] }; }), times(rich() ? 6 : 4, (i) => { const q = (i / (rich() ? 6 : 4)) * TAU; return [cos(q) * r * 0.2, sin(q) * r * 0.2]; }), m, { closed: true, soft: true });
  const n = Math.round(D[60] / (r * 1.42)), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), A = new T.Quaternion(), H = new T.Quaternion(); let j = 1;
  for (let i = 0; i < n; i++) { const d = ((i + 0.5) / n) * D[60]; while (D[j] < d) j++; const f = (j - 1 + (d - D[j - 1]) / (D[j] - D[j - 1])) / 60; v.set(...Q[j].map((c, q) => c - Q[j - 1][q])).normalize(); A.setFromUnitVectors(up, v).multiply(H.setFromAxisAngle(up, (i % 2) * (PI / 2) + 0.4)); K.put(L, new T.Matrix4().compose(new T.Vector3(...P(f)), A, new T.Vector3(1, 1, 1))); }
}
// The end of the row, where the street begins: columns, a slot with wheels in it (they are hung there in clock_street.js), and a niche over it. dir: which way along x it looks
export function pierEnd(K, x, dir, people = K, clock = false) {
  const S = new Kit(), N = new Kit(), h = BAY.spring; if (clock) { clockFace(S, 1.72, [0, h - 2.15, 0.98], { hands: [4.15, 1.75], teeth: 30 }); slab(S, 0, h - 2.6, 0.5, 1.2, 0.8, 0.9, M.bronze, { b: 0.04 }); both((s) => rod(S, [s * 0.2, 2.6, 0.3], [s * 0.2, h - 3.6, 0.3], 0.05, M.gold, 6)); for (const s of [-0.52, 0.52]) turned(S, [[0.04, h - 4.1], [0.04, h - 4.9], [0.17, h - 5], [0.17, h - 6], [0.03, h - 6.15]].reverse(), M.gold, { n: 12, p: [s, 0, 0.32] }); turned(S, [[0.62, -0.06], [0.66, 0], [0.55, 0.1], [0.2, 0.17], [0, 0.19]].map(([a, b]) => [a, b]), M.gold, { axis: 'z', n: 24, p: [0, 2.6, 0.34] }); }
  slab(S, 0, 1.75, 0.02, 1.7, h - 2.3, 0.06, M.night, { b: 0 }); for (const s of [1, -1]) slab(S, s * 0.92, 1.75, 0.04, 0.16, h - 2.3, 0.3, M.bronze, { b: 0.03 }); slab(S, 0, h - 0.62, 0.04, 2.0, 0.2, 0.34, M.bronze, { b: 0.03 }); for (const y of [2.0, 4.3, 6.6]) slab(S, 0, y, 0.08, 1.7, 0.16, 0.16, M.iron, { b: 0.02 });
  both((s) => { slab(S, s * 1.45, 0.1, 0.36, 0.98, 1.55, 0.8, M.pale, { b: 0.03 }); panel(S, s * 1.45, 0.56, 0.76, 0.66, 0.84, { t: 0.08 }); const F = new Kit(); collar(F, 0, 0, 0, 0.98, 0.8, MOULD.foot(0.36, 0.1), M.pale); collar(F, 0, 1.4, 0, 0.98, 0.8, MOULD.cap(0.2, 0.12), M.pale); S.put(F, place(s * 1.45, 0.1, 0.36)); column(S, s * 1.45, 1.7, 0.36, h - 1.7, 0.34); });
  slab(S, 0, h, 0.4, 3.96, 0.26, 1.1, M.pale, { b: 0.04 }); slab(S, 0, h + 0.24, 0.36, 3.9, 0.74, 1.0, ORN.scroll, { b: 0.01 }); slab(S, 0, h + 0.96, 0.42, 4.1, 0.36, 1.3, M.pale, { b: 0.08 });
  recess(S, 0, h + 1.8, -0.36, 1.06, 3.15, 2, N); const at = place(x, 0, 0, (dir * PI) / 2).multiply(place(0, 0, 1.36)); K.put(S, at); people.put(N, at);
}
// Somebody in a niche; or, lower down, tracery where nobody ever stood
function recess(K, x, y, z, w, h, who, people = K) {
  const O = moved2(arched(w, h, sides(12, 7)), x, y); plate(K, moved2(arched(w + 0.34, h + 0.24, sides(12, 7)), x, y - 0.06), z, z + 0.12, M.pale, { holes: [O], back: false, b: 0.03 }); plate(K, O, z - 0.02, z + 0.01, who === undefined ? M.oak : M.old, { back: false, b: 0 });
  slab(K, x, y - 0.22, z + 0.12, w + 0.46, 0.2, 0.36, M.pale, { b: 0.04 }); plate(K, moved2([[-0.13, 0], [0.13, 0], [0.2, 0.42], [-0.2, 0.42]], x, y + h - 0.06), z + 0.08, z + 0.24, M.pale, { back: false });
  if (who !== undefined) { people.put(saint(who), place(x, y + 0.02, z + 0.2, who % 2 ? 0.2 : -0.25, (h * 0.86) / 1.82)); }
  else { for (const [v, q] of [[0.78, 0.3], [0.48, 0.25], [0.2, 0.3]]) { hoop(K, w * q * 0.78, w * q, 0.05, M.gold, { p: [x, y + h * v, z + 0.06], n: 16, b: 0.01 }); cog(K, w * q * 0.6, 9, 0.05, M.brass, { p: [x, y + h * v, z + 0.05], spokes: 4 }); } both((s) => scroll(K, [x + s * w * 0.32, y + h * 0.34, z + 0.05], w * 0.2, 1.1, s > 0 ? 0 : PI, M.gold, { s, w: 0.05, d: 0.04, bead: false })); }
}
// One pier from its foundation to the springing: two columns on pedestals stand against it, and between them a slot where the train of wheels goes up
export function greatPier(K, x, { high = BAY.spring, plain = false } = {}) {
  slab(K, x, -6, 0, 3.9, 5.1, 4.3, M.wall, { b: 0.06 }); cap2(K, x, -1.05, 3.9, 4.3, 0.26, 0.14); slab(K, x, -0.8, 0, 4.0, 0.62, 4.4, ORN.scroll, { b: 0.01 }); cap2(K, x, -0.2, 3.9, 4.3, 0.3, 0.26); slab(K, x, -0.2, 0, 3.9, 0.3, 4.3, M.pale);
  slab(K, x, 0.1, 0, 2.7, high, 2.3, DYE.ashlar, { b: 0.05 }); collar(K, x, 0.1, 0, 2.7, 2.3, MOULD.foot(0.5, 0.16), M.pale);
  for (const q of plain ? [1] : [1, -1]) both((s) => { const X = x + s * 0.98, z = q * 1.5; slab(K, X, 0.1, z, 1.02, 1.55, 0.98, M.pale, { b: 0.03 }); const F = new Kit(); collar(F, 0, 0, 0, 1.02, 0.98, MOULD.foot(0.36, 0.1), M.pale); collar(F, 0, 1.4, 0, 1.02, 0.98, MOULD.cap(0.2, 0.12), M.pale); K.put(F, place(X, 0.1, z)); if (q > 0) panel(K, X, 0.56, z + 0.49, 0.7, 0.84, { t: 0.08 }); column(K, X, 1.7, z, high - 1.7, 0.34); });
  if (!plain) { slab(K, x, 1.75, 1.12, 0.92, high - 2.3, 0.06, M.night, { b: 0 }); recess(K, x, 2.3, 1.16, 0.84, 3.4); }
  cap2(K, x, high, 3.24, 4.0, 0.26, 0.12); slab(K, x, high + 0.24, 0, 3.2, 0.74, 3.96, ORN.scroll, { b: 0.01 }); cap2(K, x, high + 0.96, 3.24, 4.0, 0.36, 0.32); slab(K, x, high + 0.9, 0, 3.24, 0.42, 4.0, M.pale, { b: 0.02 });
}
// what stands on it, up to the cornice: a pilaster with somebody in it
export function overPier(K, x, seed = 0, people = K) {
  const Y = BAY.spring + 1.3, H = BAY.top - Y; slab(K, x, Y, 0, 1.9, H, 3.0, DYE.ashlar, { b: 0.04 }); collar(K, x, Y, 0, 1.9, 3.0, MOULD.foot(0.3, 0.1), M.pale); collar(K, x, BAY.top - 0.3, 0, 1.9, 3.0, MOULD.cap(0.3, 0.14), M.pale); recess(K, x, Y + 0.5, 1.52, 1.06, 3.15, seed, people);
}
// The arch between two piers and all that is over it. fill: what hangs in it. to: how much of it is still there, from -x (1: all)
export function greatArch({ fill = '', to = 1 } = {}) {
  const K = new Kit(), { w, r, spring, top: H } = BAY, Y = spring + 1.3, n = 24, half = w / 2, keep = Math.round(n * to), A = times(n + 1, (i) => { const a = PI - (PI * i) / n; return [cos(a) * (r + 0.05), Y + sin(a) * (r + 0.05)]; }).slice(0, keep + 1), e = A.at(-1), Z = 1.2;
  const edge = to < 1 ? times(10, (i) => [e[0] + 0.5 * sin(i * 2.3 + 1) + 0.45 * sin(i * 5.1) + (i % 3 === 1 ? 0.5 : 0), e[1] + 0.3 + ((H - e[1] - 0.3) * i) / 9]) : [[half, Y], [half, H]]; plate(K, [[-half, Y], ...A, ...edge, [-half, H]], -Z, Z, DYE.ashlar, { b: 0.03 });
  // the ring, stone by stone, with a fillet outside it
  const v = 17, end = PI - PI * to; for (let i = 0; i < v; i++) { const a0 = PI - (PI * (i + 1)) / v, a1 = PI - (PI * i) / v; if (a0 < end || i === 8) continue; sweep(K, arc(r + 0.28, a0, a1, 2, [0, Y, 0]), [[-0.32, -Z - 0.1], [0.32, -Z - 0.1], [0.36, -Z - 0.04], [0.36, Z + 0.1], [0.3, Z + 0.17], [0.04, Z + 0.17], [0.0, Z + 0.12], [-0.27, Z + 0.12], [-0.32, Z + 0.06]], tint(M.pale, 0.9 + 0.1 * ((i * 7) % 5) / 4)); }
  both((q) => { sweep(K, arc(r + 0.74, end, PI, n, [0, Y, q * Z]), [[-0.08, 0], [0.12, 0], [0.12, q * 0.12], [0.04, q * 0.24], [-0.08, q * 0.26]], M.pale); });
  // spandrels: a sharp triangle of slate in a gilded frame, wheels at work in it
  for (const s of to < 1 ? [-1] : [-1, 1]) {
    const R = r + 1.06, xs = half - 1.12, yt = H - 0.62, a0 = Math.acos(Math.min(1, xs / R)), a1 = Math.asin(Math.min(1, (yt - Y) / R)), P = [[s * xs, yt], ...times(8, (i) => { const a = a1 + ((a0 - a1) * i) / 7; return [s * cos(a) * R, Y + sin(a) * R]; }).filter(([, y]) => y < yt - 0.02)], c = [s * (xs - 0.62), yt - 0.66], I = P.map(([x, y]) => [x + (c[0] - x) * 0.13, y + (c[1] - y) * 0.13]);
    plate(K, P, Z, Z + 0.1, M.gold, { holes: [I], back: false, b: 0.03 }); plate(K, I, Z - 0.02, Z + 0.02, M.enamel, { back: false, b: 0 });
    cog(K, 0.52, 18, 0.1, M.brass, { p: [c[0], c[1], Z + 0.08], spokes: 5 }); cog(K, 0.26, 11, 0.08, M.gold, { p: [c[0] - s * 0.72, c[1] + 0.28, Z + 0.07], spokes: 4 }); cog(K, 0.24, 10, 0.08, M.gold, { p: [c[0] + s * 0.3, c[1] - 0.74, Z + 0.07], spokes: 4 }); scroll(K, [c[0] - s * 1.2, c[1] + 0.42, Z + 0.03], 0.16, 1.1, s > 0 ? PI : 0, M.gold, { s: -s, w: 0.05, d: 0.04, bead: false }); scroll(K, [c[0] + s * 0.42, c[1] - 1.2, Z + 0.03], 0.15, 1.1, s > 0 ? PI : 0, M.gold, { s, w: 0.05, d: 0.04, bead: false });
  }
  // architrave, brackets, egg and dart, cornice, and the walk on top
  const L = to < 1 ? e[0] + half : w, c = -half + L / 2; slab(K, c, H - 0.34, 0, L, 0.3, Z * 2 + 0.24, M.pale, { b: 0.03 }); slab(K, c, H - 0.04, 0, L, 0.36, Z * 2 + 0.16, ORN.egg, { b: 0.01 }); slab(K, c, H + 0.32, 0, L, 0.44, Z * 2 + 0.3, M.pale, { b: 0.02 }); slab(K, c, H + 0.74, 0, L, 0.2, Z * 2 + 1.5, M.pale, { b: 0.05 }); slab(K, c, H + 0.94, 0, L, 0.2, Z * 2 + 1.76, M.pale, { b: 0.08 });
  for (let i = 0; i < Math.floor(L / 0.62); i++) both((q) => { block(K, [-half + 0.31 + i * 0.62, H + 0.58, q * (Z + 0.4)], [0.3, 0.32, 0.6], M.pale, { b: 0.03 }); block(K, [-half + 0.31 + i * 0.62, H + 0.4, q * (Z + 0.26)], [0.24, 0.2, 0.3], M.pale, { b: 0.03 }); });
  const m = Math.max(1, Math.floor(L / 3.1)); parapet(K, times(m + 1, (i) => [-half + (i * L) / m, Z + 0.35]), H + 1.14, 1.15);
  if (to === 1) { plate(K, [[-0.42, Y - 0.12 + r], [0.42, Y - 0.12 + r], [0.68, H - 0.3], [-0.68, H - 0.3]], -Z - 0.3, Z + 0.34, M.pale, { b: 0.06 }); const S = new Kit(); slab(S, 0, 0, 0, 0.78, H - Y - r - 0.42, 0.05, { ...ORN.leaves, c: M.pale.c }, { b: 0 }); K.put(S, place(0, Y + r + 0.06, Z + 0.36)); }
  if (fill === 'clock') { const y = Y - 0.35; clockFace(K, 2.55, [0, y, 0.15], { hands: [5.2, 1.05], teeth: 28 }); for (const [x, v, q, t, z] of [[2.45, 1.55, 1.05, 20, -0.4], [-2.3, -1.9, 1.15, 22, -0.45], [2.35, -2.3, 1.3, 24, -0.4], [-2.55, 1.2, 0.8, 16, -0.4], [0.9, -3.1, 0.8, 16, -0.5]]) cog(K, q, t, 0.2, M.bronze, { p: [x, y + v, z], spokes: 6 }); rod(K, [0, y, -0.35], [0, Y + r, -0.35], bar(0.5, 0.3), M.bronze); rod(K, [-r, y, -0.5], [r, y, -0.5], bar(0.3, 0.3), M.bronze); }
  return K;
}
// A clock tower that stands in the row and goes on above it: a door, a hanging clock in its case, a pointed window, four gables and a dome of lead
export function clockTower({ time = [5.2, 1.05] } = {}) {
  const K = new Kit(), w = 5.6, d = 5.0, H = [0, 4.4, 9.6, 14.9, 20.4], P = (y, h, o, m) => collar(K, 0, y, 0, w, d, m, o);
  slab(K, 0, -8, 0, w + 0.7, 8.2, d + 0.7, M.wall, { b: 0.08 }); slab(K, 0, 0, 0, w, H[3], d, DYE.ashlar, { b: 0.06 }); collar(K, 0, 0.2, 0, w, d, MOULD.foot(0.8, 0.34), M.pale);
  for (const y of [H[1], H[2], H[3]]) { slab(K, 0, y - 0.62, 0, w + 0.22, 0.62, d + 0.22, ORN.scroll, { b: 0.01 }); collar(K, 0, y, 0, w + 0.1, d + 0.1, MOULD.cap(0.34, 0.3), M.pale); slab(K, 0, y, 0, w + 0.1, 0.34, d + 0.1, M.pale); collar(K, 0, y - 0.8, 0, w, d, MOULD.cap(0.2, 0.16), M.pale); }
  both((s) => both((q) => { for (const [a, b] of [[0.9, H[1] - 0.8], [H[1] + 0.34, H[2] - 0.8], [H[2] + 0.34, H[3] - 0.8]]) { slab(K, s * (w / 2 - 0.3), a, q * (d / 2 - 0.3), 0.9, b - a, 0.9, M.pale, { b: 0.05 }); slab(K, s * (w / 2 - 0.3), b - 0.5, q * (d / 2 - 0.3), 0.98, 0.5, 0.98, ORN.leaves, { b: 0.01 }); } }));
  const F = (yaw, half, f) => { const S = new Kit(); f(S, half); K.put(S, place(0, 0, 0, yaw)); };
  // towards the street
  F(0, d / 2, (S, z) => {
    const o = arched(1.5, 3.0, 10); plate(S, arched(2.1, 3.5, 10), z - 0.02, z + 0.24, M.pale, { holes: [moved2(o, 0, 0.001)], back: false, b: 0.05 }); plate(S, o, z - 0.05, z + 0.02, M.night, { back: false, b: 0 }); plate(S, [[-1.5, 3.3], [1.5, 3.3], [0, 4.6]], z, z + 0.34, M.pale, { holes: [[[-0.95, 3.5], [0.95, 3.5], [0, 4.32]]], b: 0.04, back: false }); cog(S, 0.3, 10, 0.08, M.gold, { p: [0, 3.76, z + 0.12], spokes: 4 });
    // the hanging clock
    slab(S, 0, H[1] + 0.5, z + 0.12, 1.5, 3.0, 0.5, M.oak, { b: 0.04 }); slab(S, 0, H[1] + 0.7, z + 0.36, 1.1, 2.0, 0.1, M.night, { b: 0 }); for (const x of [-0.3, 0, 0.3]) { rod(S, [x, H[1] + 2.8, z + 0.46], [x, H[1] + 1.1 + 0.3 * x, z + 0.46], 0.03, M.gold, 5); turned(S, [[0.1, 0], [0.1, 0.4]], M.gold, { n: 8, p: [x, H[1] + 0.85 + 0.3 * x, z + 0.46] }); } both((s) => rod(S, [s * 0.68, H[1] + 0.4, z + 0.4], [s * 0.68, H[1] + 3.4, z + 0.4], 0.09, M.gold, 7)); plate(S, [[-0.7, H[1] + 0.5], [0.7, H[1] + 0.5], [0, H[1] - 0.1]], z, z + 0.4, M.brass, { b: 0.04 }); clockFace(S, 1.0, [0, H[2] - 1.55, z + 0.42], { hands: [2.2, 4.0], small: true, heart: false });
    // the window
    const g = [[-0.62, 0], [0.62, 0], [0.62, 2.1], [0.44, 2.7], [0, 3.35], [-0.44, 2.7], [-0.62, 2.1]]; plate(S, moved2(g.map(([x, y]) => [x * 1.45, y * 1.12]), 0, H[2] + 0.62), z, z + 0.2, M.pale, { holes: [moved2(g, 0, H[2] + 0.75)], back: false, b: 0.05 }); plate(S, moved2(g, 0, H[2] + 0.75), z - 0.02, z + 0.02, M.night, { back: false, b: 0 }); for (const x of [0]) slab(S, x, H[2] + 0.75, z + 0.08, 0.1, 2.2, 0.12, M.pale, { b: 0.02 }); both((s) => { hoop(S, 0.2, 0.28, 0.06, M.pale, { p: [s * 0.3, H[2] + 2.75, z + 0.08], n: 14, b: 0.01 }); }); hoop(S, 0.18, 0.26, 0.06, M.pale, { p: [0, H[2] + 3.3, z + 0.08], n: 14, b: 0.01 });
  });
  // where the road comes from: a wheel as large as the wall, and somebody's pet asleep on it
  F(-PI / 2, w / 2, (S, z) => { panel(S, 0, 0.9, z - 0.02, 2.9, 2.7, { m: M.pale, ground: M.slate, t: 0.16, out: 0.12 }); cog(S, 1.0, 22, 0.16, M.bronze, { p: [-0.2, 2.1, z + 0.12], spokes: 6 }); cog(S, 0.5, 14, 0.14, M.brass, { p: [0.92, 2.9, z + 0.12], spokes: 5 }); tube(S, [[-1.1, 2.9, z + 0.22], [-0.5, 3.3, z + 0.3], [0.2, 3.2, z + 0.3], [0.7, 3.45, z + 0.3]], 0.17, M.bronze, { n: 7, size: (t) => 0.5 + 1.1 * t }); const g = moved2(arched(1.0, 3.2, 10), 0, H[2] + 0.7); plate(S, moved2(arched(1.5, 3.6, 10), 0, H[2] + 0.55), z, z + 0.18, M.pale, { holes: [g], back: false, b: 0.04 }); plate(S, g, z - 0.02, z + 0.02, M.night, { back: false, b: 0 }); });
  F(PI / 2, w / 2, (S, z) => { const g = moved2(arched(1.0, 3.2, 10), 0, H[2] + 0.7); plate(S, moved2(arched(1.5, 3.6, 10), 0, H[2] + 0.55), z, z + 0.18, M.pale, { holes: [g], back: false, b: 0.04 }); plate(S, g, z - 0.02, z + 0.02, M.night, { back: false, b: 0 }); cog(S, 1.7, 26, 0.3, M.bronze, { p: [1.6, 6.8, z + 0.3], spokes: 6 }); });
  // the clock's own storey
  slab(K, 0, H[3] + 0.3, 0, w - 0.2, 5.0, d - 0.2, M.ivory, { b: 0.05 }); both((s) => both((q) => { slab(K, s * (w / 2 - 0.3), H[3] + 0.34, q * (d / 2 - 0.3), 0.96, 4.7, 0.96, M.pale, { b: 0.05 }); slab(K, s * (w / 2 - 0.3), H[3] + 4.2, q * (d / 2 - 0.3), 1.04, 0.5, 1.04, ORN.leaves, { b: 0.01 }); pinnacle(K, s * (w / 2 - 0.1), H[4] + 0.2, q * (d / 2 - 0.1), 0.62, 3.0); }));
  slab(K, 0, H[4] - 0.42, 0, w + 0.2, 0.3, d + 0.2, ORN.egg, { b: 0.01 }); collar(K, 0, H[4] - 0.12, 0, w + 0.1, d + 0.1, MOULD.crown(0.5, 0.5), M.pale); slab(K, 0, H[4] - 0.12, 0, w + 0.1, 0.5, d + 0.1, M.pale);
  for (let i = 0; i < 4; i++) F((i * PI) / 2, i % 2 ? w / 2 : d / 2, (S, z) => { clockFace(S, 1.98, [0, H[3] + 2.55, z + 0.02], { hands: time, heart: false, small: i > 0 }); both((s) => both((q) => { scroll(S, [s * 1.72, H[3] + 2.5 + q * 1.8, z + 0.0], 0.24, 1.1, s > 0 ? 0 : PI, M.gold, { s: s * q, w: 0.07, d: 0.06 }); })); const u = (i % 2 ? d : w) / 2 - 0.5; plate(S, [[-u, H[4] + 0.38], [u, H[4] + 0.38], [0, H[4] + 1.95]], z - 0.4, z + 0.2, M.pale, { b: 0.05, holes: [[[-u + 0.75, H[4] + 0.6], [u - 0.75, H[4] + 0.6], [0, H[4] + 1.6]]] }); plate(S, [[-u + 0.7, H[4] + 0.58], [u - 0.7, H[4] + 0.58], [0, H[4] + 1.62]], z - 0.1, z + 0.02, M.old, { back: false, b: 0 }); disc(S, 0.34, z + 0.04, 0.12, M.gold, { n: 18, p: [0, H[4] + 0.98, z + 0.06] }); disc(S, 0.26, z + 0.1, 0.1, M.pale, { n: 18, p: [0, H[4] + 0.98, z + 0.1] }); });
  turned(K, [[2.45, H[4] + 0.3], [2.45, H[4] + 0.9]], M.ivory, { n: 20 }); dome(K, 0, H[4] + 0.9, 0, 2.2); return K;
}

/* ---------- what stands by itself ---------- */
// A gate with four mouths, a dial over each, four gilded spikes, and behind its dome the half of a wheel that crowns it. Sixteen metres to the point
export function pavilion() {
  const K = new Kit(), O = arched(3.6, 6.4, 12); slab(K, 0, -4, 0, 9.4, 4, 9.4, M.wall, { b: 0.08 }); slab(K, 0, -0.3, 0, 9.8, 0.35, 9.8, M.pale, { b: 0.05 });
  for (let i = 0; i < 4; i++) { const S = new Kit(); plate(S, [[-3.9, 0], [-1.8, 0], ...O.slice(2).reverse().filter(([, y]) => y > 4.55), [1.8, 0], [3.9, 0], [3.9, 8.6], [-3.9, 8.6]], 2.9, 3.9, DYE.ashlar, { b: 0.04 }); hoop(S, 1.78, 2.3, 0.16, M.pale, { p: [0, 4.6, 3.92], a0: 0, a1: PI, n: 14, b: 0.04 }); both((s) => { slab(S, s * 3.35, 0, 3.6, 1.5, 8.2, 1.3, DYE.ashlar, { b: 0.04 }); panel(S, s * 3.35, 1.4, 4.25, 0.9, 3.4, { t: 0.12 }); slab(S, s * 3.35, 5.1, 3.6, 1.6, 0.6, 1.4, ORN.scroll, { b: 0.01 }); }); clockFace(S, 0.95, [0, 9.7, 3.9], { heart: false, small: true }); plate(S, [[-2.1, 9.0], [2.1, 9.0], [1.3, 9.9], [1.0, 10.8], [0, 11.3], [-1.0, 10.8], [-1.3, 9.9]], 3.3, 3.86, M.pale, { b: 0.05 }); K.put(S, place(0, 0, 0, (i * PI) / 2)); }
  slab(K, 0, 8.2, 0, 8.6, 0.42, 8.6, ORN.egg, { b: 0.01 }); cap2(K, 0, 8.5, 8.3, 8.3, 0.6, 0.55); slab(K, 0, 8.5, 0, 8.4, 0.5, 8.4, M.pale); turned(K, [[3, 9], [3, 10.6], [3.2, 10.7], [3.2, 10.9]], M.ivory, { n: 18 }); dome(K, 0, 10.8, 0, 2.75); both((s) => both((q) => pinnacle(K, s * 3.6, 9, q * 3.6, 1.1, 4.8)));
  const G = new Kit(), g = (a) => [cos(a) * 3.9, sin(a) * 3.9]; hoop(G, 3.5, 3.9, 0.16, M.gold, { a0: 0.1, a1: PI - 0.1, n: 26, b: 0.03 }); for (let i = 0; i < 15; i++) { const a = 0.16 + (i * (PI - 0.32)) / 14, S = new Kit(); block(S, [0, 0, 0], [0.5, 0.3, 0.3], M.gold, { b: 0.03 }); G.put(S, place(...g(a), 0, 0, 1, 0, a)); if (i % 2) rod(G, [cos(a) * 2.6, sin(a) * 2.6, 0], [cos(a) * 3.6, sin(a) * 3.6, 0], 0.07, M.gold, 5); } K.put(G, place(0, 11.2, -0.6)); return K;
}
// half of an arch of iron that was to have met another. It leans out along +x, over nothing, and has the claws of a wheel at its end
export function crane() {
  const K = new Kit(); slab(K, 0, -8, 0, 3.4, 8, 3.4, M.wall, { b: 0.06 }); slab(K, 0, 0, 0, 2.5, 11, 2.5, DYE.ashlar, { b: 0.05 }); for (const [y, h, o] of [[0, 0.5, 0.35], [10.7, 0.6, 0.45]]) cap2(K, 0, y, 2.5, 2.5, h, o); slab(K, 0, 6.6, 0, 2.7, 0.6, 2.7, ORN.scroll, { b: 0.01 }); both((s) => { const S = new Kit(); panel(S, 0, 1.2, 1.25, 1.5, 4.8, { t: 0.14, m: M.gold, ground: M.pale }); clockFace(S, 0.95, [0, 8.8, 1.3], { heart: false, small: true }); K.put(S, place(0, 0, 0, s > 0 ? 0 : PI)); });
  turned(K, [[1.1, 11.2], [1.1, 12.6]], M.ivory, { n: 12 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.5; slab(K, sin(a) * 1.1, 11.3, cos(a) * 1.1, 0.3, 1.2, 0.3, M.night, { b: 0 }); } dome(K, 0, 12.5, 0, 1.15, 6);
  const P = times(9, (i) => { const a = (i / 8) * 1.25; return [1.1 + sin(a) * 5.2, 8.2 + sin(a * 1.1) * 2.6, 0]; }); for (const z of [-0.45, 0.45]) { tube(K, P.map(([x, y]) => [x, y, z]), bar(0.34, 0.26, 0.02), M.bronze); tube(K, P.map(([x, y], i) => [x, y - 1.7 + i * 0.13, z]), bar(0.24, 0.2, 0.02), M.brass); for (let i = 0; i < 8; i++) { const [a, b] = [P[i], P[i + 1]]; rod(K, [a[0], a[1], z], [b[0], b[1] - 1.7 + (i + 1) * 0.13, z], bar(0.12, 0.1, 0), M.brass); if (i > 2) block(K, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.28, z], [0.34, 0.36, 0.3], M.bronze, { b: 0.03 }); } } hoop(K, 0.45, 0.7, 0.3, M.brass, { p: [6.3, 9.9, 0], n: 16 }); return K;
}
// Half an arch that carries nothing up to nowhere, with merlons along its back; and what is left of a round tower
export function flyer(l = 16, h = 11) { const K = new Kit(), n = 12, I = times(n + 1, (i) => { const a = (i / n) * PI / 2; return [sin(a) * l, cos(a) * h]; }), O = times(n + 1, (i) => { const a = (i / n) * PI / 2; return [sin(a) * (l + 1.6), cos(a) * (h - 0.6) + 2.0]; }); plate(K, [...I, ...O.reverse()], -0.9, 0.9, DYE.ashlar, { b: 0.05 }); for (let i = 1; i < 8; i++) { const a = (i / 9) * PI / 2; slab(K, sin(a) * (l + 1.3), cos(a) * (h - 0.6) + 1.9, 0, 0.8, 0.7, 1.9, M.pale, { b: 0.05 }); } slab(K, l + 0.8, -14, 0, 2.4, 15.4, 2.4, M.wall, { b: 0.06 }); return K; }
export function rotunda() {
  const K = new Kit(); [[6.2, 0, 6.4], [5.3, 6.9, 5.2], [4.2, 12.6, 4.4], [2.9, 17.5, 2.6]].forEach(([r, y, h], k) => { const n = 18 - k * 2, gone = k === 3 ? 4 : k === 2 ? 2 : 0; turned(K, [[r - 0.6, y], [r - 0.6, y + h]], M.old, { n: 18 }); turned(K, [[r + 0.2, y + h], [r + 0.35, y + h + 0.3], [r, y + h + 0.5]], M.pale, { n: 20 }); turned(K, [[r + 0.1, y - 0.3], [r + 0.1, y]], M.pale, { n: 20 }); for (let i = 0; i < n - gone; i++) { const a = (i / n) * TAU, S = new Kit(); slab(S, 0, 0, r - 0.2, 0.7, h, 0.7, DYE.ashlar, { b: 0.04 }); K.put(S, place(0, y, 0, a)); const q = new Kit(); plate(q, arched((TAU * r) / n - 0.85, h * 0.72, 8), r - 0.58, r - 0.5, M.deep, { back: false, b: 0 }); K.put(q, place(0, y, 0, a + PI / n)); } });
  turned(K, [[7, -20], [7, -0.3]], M.wall, { n: 14 }); slab(K, 9.5, -20, 1, 2.8, 30, 2.8, DYE.ashlar, { b: 0.05 }); turned(K, [[2.2, 10], [0.05, 15.5]], M.gold, { n: 6, p: [9.5, 0, 1] }); return K;
}
// a ball with one unbroken light on it
function orb(K, p, r, m, n) { const from = K.pos.length; ball(K, p, r, m, n); for (let i = from; i < K.pos.length; i += 3) { const [a, b] = m.c; for (let c = 0; c < 3; c++) K.nor[i + c] = (K.pos[i + c] - p[c]) / r; K.col[i] = (a.r + b.r) / 2; K.col[i + 1] = (a.g + b.g) / 2; K.col[i + 2] = (a.b + b.b) / 2; } }
// A weight on three rods, from the pin at the origin to the point under its bob, 10.2 below; the bob is a lens with the hours round it
export function plumb() {
  const K = new Kit(), g = M.gold, b = M.bronze; both((s) => { disc(K, 0.42, s * 0.34, 0.16, M.brass, { n: 18, p: [0, 0, s * 0.34] }); plate(K, [[-0.5, 0.34], [-0.34, 0.62], [0.34, 0.62], [0.5, 0.34], [0.36, -1.05], [0.22, -1.5], [-0.22, -1.5], [-0.36, -1.05]], s * 0.3 - 0.07, s * 0.3 + 0.07, b, { b: 0.03 }); const S = new Kit(); slab(S, 0, 0, 0, 0.44, 1.3, 0.03, { ...ORN.leaves, c: M.pale.c }, { b: 0 }); K.put(S, place(0, -1.1, s * 0.38, s > 0 ? 0 : PI)); });
  plate(K, [[-0.22, -1.4], [-0.62, -2.3], [0.62, -2.3], [0.22, -1.4]], -0.2, 0.2, b, { b: 0.05 });
  for (const x of [-0.36, 0, 0.36]) rod(K, [x, -2.3, 0], [x * 1.15, -7.6, 0], 0.095, x ? M.brass : g, 9); for (const [y, w] of [[-2.4, 1.3], [-4.6, 1.05], [-6.6, 1.1], [-7.5, 1.25]]) { block(K, [0, y, 0], [w, 0.28, 0.5], b, { b: 0.05 }); both((s) => block(K, [0, y + s * 0.18, 0], [w * 0.9, 0.06, 0.42], g, { b: 0.01 })); }
  both((s) => tube(K, [[s * 0.42, -7.6, 0], [s * 0.6, -7.85, 0], [s * 0.5, -8.15, 0]], 0.1, b, { n: 6 }));
  const S = new Kit(); hoop(S, 1.2, 1.55, 0.3, b, { n: 44, b: 0.1 }); both((q) => { torus(S, 1.54, 0.05, g, { p: [0, 0, q * 0.2], n: 40, k: 5 }); torus(S, 1.18, 0.055, g, { p: [0, 0, q * 0.3], n: 36, k: 5 }); turned(S, q > 0 ? [[1.16, 0.2], [1.0, 0.34], [0.96, 0.32], [0.8, 0.46], [0.5, 0.62], [0.2, 0.7], [0, 0.72]] : [[0, -0.72], [0.2, -0.7], [0.5, -0.62], [0.8, -0.46], [0.96, -0.32], [1.0, -0.34], [1.16, -0.2]], M.gold, { axis: 'z', n: 36 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, N = numeral(i, 0.22, M.night, { d: 0.02, serif: false }); S.put(N, place(sin(a) * 1.37 * q, cos(a) * 1.37, q * 0.31, q > 0 ? 0 : PI, 1, 0, -a)); } });
  both((s) => turned(S, [[0.16, 0], [0.2, 0.08], [0.1, 0.14], [0, 0.5]], g, { axis: 'x', n: 8, p: [0, 0, 0] }) && 0); K.put(S, place(0, -8.65, 0)); for (const s of [1, -1]) { const N = new Kit(); turned(N, [[0.18, 0], [0.2, 0.1], [0.1, 0.16], [0, 0.55]], g, { n: 8 }); K.put(N, place(s * 1.5, -8.65, 0, 0, 1, 0, -s * PI / 2)); K.put(N, place(0, -10.15, 0, 0, 1, PI)); if (s < 0) break; } return K;
}

/* ---------- the sun and its rings ---------- */
// Every radius is a share of the outermost ring, which is 1. ring 0 stands still, two flat bands a hand apart with the hours cut in them; the others turn
export const HOOPS = 5;
export function sunRing(i) {
  const K = new Kit(), T0 = 0.028, engrave = (r, w, n, z) => { for (let k = 0; k < n; k++) { const a = (k / n) * TAU, S = new Kit(), big = k % 5 === 0; block(S, [0, 0, 0], [w * (big ? 0.8 : 0.4), big ? 0.011 : 0.006, 0.004], M.night, { b: 0 }); both((q) => K.put(S, place(cos(a) * r, sin(a) * r, q * z, 0, 1, 0, a))); } };
  if (i === 0) {
    hoop(K, 0.905, 1, T0, M.brass, { n: 96, b: 0.012 }); both((q) => { for (const r of [0.915, 0.99]) torus(K, r, 0.006, M.gold, { p: [0, 0, q * T0], n: 96, k: 4 }); for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; K.put(numeral(k, 0.062, M.night, { d: 0.006, serif: false }), place(sin(a) * 0.952 * q, cos(a) * 0.952, q * (T0 + 0.002), q > 0 ? 0 : PI, 1, 0, -a)); } }); engrave(0.93, 0.03, rich() ? 120 : 60, T0 + 0.001);
    hoop(K, 0.8, 0.848, T0 * 0.8, M.bronze, { n: 84, b: 0.01 }); engrave(0.824, 0.05, rich() ? 90 : 45, T0 * 0.8 + 0.001); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + 0.2; rod(K, [cos(a) * 0.84, sin(a) * 0.84, 0], [cos(a) * 0.91, sin(a) * 0.91, 0], 0.012, M.gold, 6); }
    // the pointers, and the small body that goes round with them
    for (const [a, l] of [[PI, 0.24], [-2.25, 0.13], [0.7, 0.13]]) { const S = new Kit(); turned(S, [[0.02, -0.12], [0.02, 0.02], [0.034, 0.03], [0.034, 0.05], [0.015, 0.06], [0.015, l * 0.45], [0.042, l * 0.5], [0.0, l]], M.gold, { axis: 'x', n: 8 }); K.put(S, place(cos(a), sin(a), 0, 0, 1, 0, a)); } orb(K, [cos(-2.25) * 1.0, sin(-2.25) * 1.0, 0.06], 0.075, M.gold, 18);
    for (const a of [2.3, -0.7, 0.55]) rod(K, [cos(a) * 0.2, sin(a) * 0.2, 0], [cos(a) * 0.81, sin(a) * 0.81, 0], 0.009, M.brass, 6);
  } else { const [r, w, t] = [[0.74, 0.024, 0.06], [0.64, 0.022, 0.05], [0.53, 0.018, 0.04], [0.42, 0.014, 0.028]][i - 1]; hoop(K, r - w, r, t, i % 2 ? M.brass : M.bronze, { n: 72, b: 0.006 }); both((q) => torus(K, r, 0.007, M.gold, { p: [0, 0, q * (t - 0.008)], n: 72, k: 4 })); const n = rich() ? 48 : 24; for (let k = 0; k < n; k++) { const a = (k / n) * TAU, S = new Kit(); block(S, [0, 0, 0], [0.004, 0.006, t * (k % 4 ? 0.7 : 1.4)], M.night, { b: 0 }); K.put(S, place(cos(a) * (r + 0.001), sin(a) * (r + 0.001), 0, 0, 1, 0, a)); } both((s) => ball(K, [0, s * (r - 0.01), 0], 0.035, M.gold, 10)); }
  return K;
}
export function sunGlobe() { const K = new Kit(), R = 0.27; orb(K, [0, 0, 0], R, M.gold, 40); for (let i = 0; i < 6; i++) { const S = new Kit(); torus(S, R * 1.005, 0.004, M.bronze, { n: 40, k: 4 }); K.put(S, place(0, 0, 0, (i * PI) / 6)); } for (const v of [-0.12, 0, 0.12]) { const S = new Kit(); torus(S, Math.sqrt(R * R - v * v) * 1.005, 0.004, M.bronze, { n: 40, k: 4 }); K.put(S, place(0, v, 0, 0, 1, PI / 2)); } return K; }

/* ---------- the floor ---------- */
// The great dial let into the arena, R across, with a well of radius `well` open in the middle of it. Nothing stands more than two centimetres proud.
// On a plane: x to the right, z towards whoever looks; noon is -z
export function floorDial(K, R, well, { rings = 2 } = {}) {
  const flat = (r0, r1, y, m, n = 96) => turned(K, [[r1, y], [r0, y]], m, { n }), wire = (r, w, y = 0.02) => turned(K, [[r + w, 0], [r + w * 0.7, y], [r - w * 0.7, y], [r - w, 0]], M.gold, { n: 96 }), U = new Kit(), lay = (S, a, r, y) => U.put(S, place(sin(a) * r, cos(a) * r, y, 0, 1, 0, -a));
  const u = R - well, b = [R - u * 0.02, R - u * 0.16, R - u * 0.2, R - u * 0.72, R - u * 0.76, R - u * 0.97];
  flat(b[1], b[0], 0.008, M.slate); wire(b[0], 0.09); wire(b[1], 0.07); flat(b[3], b[2], 0.006, M.pale); wire(b[2], 0.035, 0.014); wire(b[3], 0.05); flat(b[5], b[4], 0.008, M.enamel); wire(b[4], 0.035, 0.014); wire(b[5], 0.1);
  // the scroll in the outer band
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, S = new Kit(), big = i % 5 === 0; block(S, [0, 0, 0], [big ? 0.16 : 0.06, (b[0] - b[1]) * (big ? 0.72 : 0.42), 0.012], M.gold, { b: 0.004 }); lay(S, a, (b[0] + b[1]) / 2, 0.012); }
  for (let i = 0; i < 180; i++) { const a = (i / 180) * TAU, S = new Kit(); if (!rich() && i % 3) continue; block(S, [0, 0, 0], [0.035, (b[4] - b[5]) * (i % 5 ? 0.35 : 0.8), 0.01], M.gold, { b: 0 }); lay(S, a, (b[4] + b[5]) / 2, 0.012); }
  const mid = (b[2] + b[3]) / 2, h = (b[2] - b[3]) * 0.66;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; lay(numeral(i, h * 1.02, M.gold, { d: 0.008, fat: 1.45 }), a, mid, 0.008); lay(numeral(i, h, M.night, { d: 0.01, fat: 1 }), a, mid, 0.011); const q = a + PI / 12, S = new Kit(); plate(S, [[0, h * 0.42], [h * 0.09, h * 0.08], [h * 0.2, 0], [h * 0.09, -h * 0.08], [0, -h * 0.42], [-h * 0.09, -h * 0.08], [-h * 0.2, 0], [-h * 0.09, h * 0.08]], 0, 0.012, M.gold, { b: 0.012, back: false }); lay(S, q, mid, 0.006); }
  K.put(U, place(0, 0, 0, 0, 1, -PI / 2));
}
// The wheels in it. teeth, spokes and all are cut from one plate; a phone gets fewer teeth's worth of bevel, not fewer teeth
export const floorWheel = (teeth, spokes) => { const K = new Kit(); cog(K, 1, teeth, 0.11, M.bronze, { spokes, rim: 0.2 }); hoop(K, 0.7, 0.725, 0.066, M.gold, { n: 48, b: 0.006 }); hoop(K, 0.33, 0.36, 0.07, M.gold, { n: 32, b: 0.006 }); if (rich()) for (let i = 0; i < teeth; i++) { const a = ((i + 0.37) / teeth) * TAU; turned(K, [[0.014, 0], [0.01, 0.012], [0, 0.014]], M.gold, { axis: 'z', n: 6, p: [cos(a) * 0.79, sin(a) * 0.79, 0.055] }); } return K; };
// A round of brass tracery for a pavement: circles, cusps, a wheel seen through
export function roundel(K, x, z, r, y, { dial = false, web = 4 } = {}) {
  const S = new Kit(), wire = (q, w) => turned(S, [[q + w, 0], [q + w * 0.6, 0.02], [q - w * 0.6, 0.02], [q - w, 0]], M.gold, { n: 40 }), U = new Kit(), lay = (N, a, q, y = 0.012) => U.put(N, place(sin(a) * q, cos(a) * q, y, 0, 1, 0, -a));
  wire(r, 0.09); wire(r * 0.86, 0.05); if (dial) { turned(S, [[r * 0.86, 0.008], [r * 0.52, 0.008]], M.slate, { n: 40 }); for (let i = 0; i < 12; i++) lay(numeral(i, r * 0.25, M.ivory, { d: 0.016, fat: 1.55, serif: rich() }), (i / 12) * TAU, r * 0.69); for (let i = 0; i < 60; i++) { const N = new Kit(); block(N, [0, 0, 0], [r * (i % 5 ? 0.012 : 0.03), r * 0.09, 0.012], M.night, { b: 0 }); lay(N, (i / 60) * TAU, r * 0.93); } wire(r * 0.52, 0.05); wire(r * 0.26, 0.04); turned(S, [[r * 0.26, 0.009], [0, 0.009]], M.slate, { n: 24 }); for (let i = 0; i < 8; i++) { const N = new Kit(); plate(N, [[-r * 0.035, 0], [0, r * 0.22], [r * 0.035, 0]], 0, 0.014, i % 2 ? M.night : M.gold, { back: false, b: 0 }); lay(N, (i / 8) * TAU, r * 0.27); } for (const [a, l] of [[-0.7, 0.8], [2.4, 0.55]]) { const H = new Kit(); hand(H, r * l, r * 0.05, M.gold, { d: 0.02 }); lay(H, a, 0, 0.03); } }
  else { if (r < 1.6) { wire(r * 0.62, 0.04); wire(r * 0.4, 0.04); wire(r * 0.16, 0.05); for (let i = 0; i < 8; i++) { const N = new Kit(); block(N, [0, 0, 0], [0.05, r * 0.7, 0.014], M.gold, { b: 0 }); lay(N, (i / 8) * TAU, r * 0.5); } } else { turned(S, [[r * 0.84, 0.006], [0, 0.006]], M.slate, { n: 40 }); const N = new Kit(); cog(N, r * 0.6, 24, 0.05, M.brass, { spokes: 6 }); lay(N, 0.2, 0, 0.02); for (const a of [0.9, 3.0, 5.1]) { const G = new Kit(); cog(G, r * 0.2, 11, 0.05, M.gold, { spokes: 4 }); lay(G, a, r * 0.36, 0.05); } } }
  // cusps that reach out to the next one
  for (let i = 0; i < web; i++) { const a = ((i + 0.5) / web) * TAU, N = new Kit(); both((s) => { strip(N, times(7, (k) => { const t = k / 6; return [s * r * 0.34 * (1 - t) ** 1.8, r * (0.98 + 0.42 * t) - r * 0.06 * (1 - t), 0]; }), 0.08, 0.02, M.gold, [0, 0, 1]); }); plate(N, [[-0.12, r * 1.36], [0, r * 1.26], [0.12, r * 1.36], [0, r * 1.5]], 0, 0.02, M.gold, { back: false, b: 0.01 }); lay(N, a, 0, 0); }
  S.put(U, place(0, 0, 0, 0, 1, -PI / 2)); K.put(S, place(x, y, z));
}
