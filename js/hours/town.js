// The large pieces Clock Street is put together from, after its painting: arches three times as high as they need to be, on rock that stands on
// nothing. Every piece stands on y = 0 and faces +z. They are plain shapes with good edges, for the whole of it has to fit on a phone.
import { T } from '../gfx.js';
import { Kit, place, M, tint, block, slab, plate, turned, ball, hoop, rod, tube, bar, leaf, cog, disc, times, both, rich, PI, TAU, sin, cos, hypot } from './carve.js';
import { arched, collar, face, niche, panel } from './parts.js';

const cloth = (lo, hi) => ({ c: [new T.Color(lo), new T.Color(hi)], band: 'plain', across: 5 });
// What the rest of the realm has not got: what a hundred years of rain do to copper, bare rock, and the little that grows on it
export const DYE = { copper: { ...cloth(0x3f6660, 0x8fb3a6), band: 'worn' }, leaf: cloth(0x2f3d1b, 0x81924a), rock: { ...cloth(0x3f3833, 0x8d8072), band: 'worn', across: 12 }, moss: { ...cloth(0x2c3420, 0x5d6b3c), band: 'worn', across: 9 },
  ashlar: { ...M.wall, c: [new T.Color(0xd3c3a5), new T.Color(0xfff4df)], across: 7.4 } };
const both4 = (f) => { for (let i = 0; i < 4; i++) f(i); };
const thin = (K, x, y, z, w, h, d, m) => block(K, [x, y + h / 2, z], [w, h, d], m, { b: 0 });
const moved = (P, x, y) => P.map(([a, b]) => [a + x, b + y]);

export function dome(K, x, y, z, r) { turned(K, [[r * 1.1, 0], [r * 1.1, r * 0.14], [r, r * 0.18], [r, r * 0.4], [r * 0.84, r * 0.82], [r * 0.5, r * 1.12], [r * 0.14, r * 1.26]], DYE.copper, { n: 14, p: [x, y, z] }); both4((i) => { const a = (i * PI) / 4 + 0.2; both((s) => tube(K, [[1.01, 0.2], [1.01, 0.42], [0.85, 0.83], [0.5, 1.13]].map(([q, v]) => [x + s * sin(a) * q * r, y + v * r, z + s * cos(a) * q * r]), bar(0.1, 0.07, 0), M.brass, { ends: false })); }); turned(K, [[r * 0.16, 0], [r * 0.2, r * 0.1], [r * 0.07, r * 0.2], [r * 0.12, r * 0.32], [0.01, r * 0.95]], M.gold, { n: 6, p: [x, y + r * 1.24, z] }); }

// posts with a stone lath between them and square balusters; from thirty metres nobody can tell
export function parapet(K, P, y, h = 0.95) {
  for (let i = 0; i < P.length; i++) { const [x, z] = P[i]; slab(K, x, y, z, 0.36, h * 1.08, 0.36, M.pale, { b: 0.03 }); if (!i) continue; const [u, v] = P[i - 1], l = hypot(x - u, z - v), S = new Kit(), n = Math.max(1, Math.round(l / 0.74)); thin(S, 0, 0, 0, l, h * 0.16, 0.28, M.pale); thin(S, 0, h * 0.82, 0, l, h * 0.18, 0.34, M.pale); for (let j = 0; j < n; j++) turned(S, [[0.09, h * 0.14], [0.13, h * 0.4], [0.06, h * 0.84]], M.pale, { n: 4, p: [((j + 0.5) / n - 0.5) * l, 0, 0] }); K.put(S, place((x + u) / 2, y, (z + v) / 2, Math.atan2(-(z - v), x - u))); }
}
// n steps down from y0 at the origin to y1, w wide, going towards +z; with solid cheeks and rails
export function flight(w, y0, y1, long, { down = 6 } = {}) {
  const K = new Kit(), n = Math.max(3, Math.round(Math.abs(y0 - y1) / 0.24)), t = long / n; for (let i = 0; i < n; i++) { const y = y0 + ((y1 - y0) * (i + 1)) / n; slab(K, 0, y - 0.5, (i + 0.5) * t, w, 0.5, t + 0.04, i % 2 ? M.ivory : M.pale, { b: 0.025 }); }
  both((s) => { const S = new Kit(); plate(S, [[0, Math.min(y0, y1) - down], [long, Math.min(y0, y1) - down], [long, y1 + 0.24], [0, y0 + 0.24]], -0.22, 0.22, M.wall, { b: 0.03 }); K.put(S, place(s * (w / 2 + 0.2), 0, 0, -PI / 2)); rod(K, [s * (w / 2 + 0.2), y0 + 1.05, 0], [s * (w / 2 + 0.2), y1 + 1.05, long], bar(0.36, 0.2, 0.03), M.pale); const m = Math.round(long / 0.6); for (let i = 0; i < m; i++) { const q = (i + 0.5) / m; turned(K, [[0.09, 0], [0.13, 0.3], [0.06, 0.84]], M.pale, { n: 4, p: [s * (w / 2 + 0.2), y0 + (y1 - y0) * q + 0.2, q * long] }); } for (const [z, y] of [[0, y0], [long, y1]]) { slab(K, s * (w / 2 + 0.2), y - 0.3, z, 0.5, 1.6, 0.5, M.pale); ball(K, [s * (w / 2 + 0.2), y + 1.5, z], 0.24, M.pale, 7); } });
  return K;
}
// a footbridge along x, its road at 0
export function span(l, w = 3) { const K = new Kit(), r = l / 2 - 0.6, n = 14, o = times(n + 1, (i) => { const a = PI - (PI * i) / n; return [cos(a) * r, -r * 0.55 - 0.55 + sin(a) * r * 0.55]; }); plate(K, [[-l / 2, 0], [-l / 2, -r * 0.55 - 0.6], ...o, [l / 2, -r * 0.55 - 0.6], [l / 2, 0]], -w / 2 + 0.1, w / 2 - 0.1, M.ivory, { b: 0.04 }); slab(K, 0, 0, 0, l, 0.2, w, M.pale); both((s) => parapet(K, [[-l / 2, s * (w / 2 - 0.15)], [0, s * (w / 2 - 0.15)], [l / 2, s * (w / 2 - 0.15)]], 0.2, 0.85)); return K; }
// what it all stands on: rock torn off with its foot still on it, split down its sides, and moss only where rain would lie
export function crag(K, x, y, z, r, h, seed = 1) {
  const S = new Kit(), n = rich() ? 22 : 14, rough = (a, v) => { const i = Math.round((a / TAU) * n + n) % n, q = Math.abs(sin(i * 12.9898 + seed * 4.1) * 43758.5453) % 1, e = Math.abs(sin(i * 7.13 + seed + Math.round(v * 5) * 3.7) * 9631.7) % 1; return 0.8 + 0.3 * q * (0.4 + v) + 0.14 * e + 0.12 * sin(a * 2 + seed * 2.1); };
  turned(S, [[0.02, -h], [r * 0.2, -h * 0.8], [r * 0.32, -h * 0.74], [r * 0.42, -h * 0.5], [r * 0.66, -h * 0.43], [r * 0.72, -h * 0.24], [r * 0.92, -h * 0.18], [r * 0.98, -h * 0.03], [r * 0.9, 0], [0, 0.03]], DYE.rock, { n: n / (rich() ? 1 : 0.62) });
  for (let i = 0; i < S.pos.length; i += 3) { const a = Math.atan2(S.pos[i], S.pos[i + 2]), v = Math.min(1, -S.pos[i + 1] / h), q = rough(a, v); S.pos[i] *= q; S.pos[i + 2] *= q; if (v > 0.1) S.pos[i + 1] -= h * 0.1 * (q - 1); const f = 0.62 + 0.7 * (q - 0.8); for (let c = 0; c < 3; c++) S.col[i + c] *= f; }
  for (let i = 0; i < 6; i++) { const a = i * 1.13 + seed, k = r * (0.14 + 0.07 * sin(i * 5 + seed)); turned(S, [[k * 1.15, -0.5], [k, 0.05], [k * 0.5, 0.2], [0, 0.24]], DYE.moss, { n: 7, p: [sin(a) * r * 0.86, 0, cos(a) * r * 0.86], ripple: 0.1 }); }
  K.put(S, place(x, y, z));
}
// a piece of it that never came down, about a metre across
export function boulder() {
  const K = new Kit(); ball(K, [0, 0, 0], 1, DYE.rock, rich() ? 11 : 10); for (let i = 0; i < K.pos.length; i += 3) { const [x, y, z] = [K.pos[i], K.pos[i + 1], K.pos[i + 2]], q = 0.8 + 0.2 * sin(x * 4.1 + y * 2.3 + 1) + 0.18 * sin(z * 5.3 - y * 3.1); K.pos[i] *= q; K.pos[i + 1] = y * q * (y < 0 ? 1.35 : 0.62); K.pos[i + 2] *= q * 0.85; const f = 0.8 + 0.5 * (q - 0.8); for (let c = 0; c < 3; c++) K.col[i + c] *= f; } return K;
}
// a lattice girder across the street, l long, its underside at 0
export function truss(l) { const K = new Kit(), n = Math.round(l / 1.15); for (const z of [-0.4, 0.4]) { for (const y of [0.1, 1.15]) block(K, [0, y, z], [l, 0.2, 0.2], M.bronze, { b: 0.02 }); for (let i = 0; i < n; i++) { const a = -l / 2 + (i * l) / n, b = a + l / n; rod(K, [a, i % 2 ? 0.15 : 1.1, z], [b, i % 2 ? 1.1 : 0.15, z], bar(0.12, 0.08, 0), M.brass); } } thin(K, 0, 1.2, 0, l, 0.08, 1.1, M.iron); both((s) => { for (const z of [-0.4, 0.4]) tube(K, times(6, (i) => { const a = (i / 5) * PI / 2; return [s * (l / 2 - 2.6 + sin(a) * 2.5), -2.5 + cos(a) * 2.5, z]; }), bar(0.22, 0.18, 0), M.bronze); }); return K; }

/* ---------- small things ---------- */
export function lantern(K, x, y, z, k = 1) { const S = new Kit(); turned(S, [[0.3, 0], [0.3, 0.12], [0.16, 0.24], [0.08, 0.5], [0.06, 2.5], [0.12, 2.56], [0.2, 2.66]], M.iron, { n: 6 }); turned(S, [[0.13, 2.66], [0.2, 3.15]], M.glow, { n: 6 }); both4((i) => { const a = (i * PI) / 2 + PI / 4; rod(S, [sin(a) * 0.15, 2.64, cos(a) * 0.15], [sin(a) * 0.23, 3.18, cos(a) * 0.23], 0.02, M.brass, 4); }); turned(S, [[0.32, 3.16], [0.12, 3.38], [0.05, 3.42], [0, 3.62]], M.brass, { n: 6 }); K.put(S, place(x, y, z, 0, k)); }
export function gearsLeaning(K, x, z, yaw) { const S = new Kit(); for (const [u, r, n, lean, m] of [[0, 0.95, 24, -0.3, M.bronze], [0.95, 0.62, 16, -0.42, M.brass], [-0.75, 0.45, 13, -0.5, M.brass]]) { const Q = new Kit(); cog(Q, r, n, 0.14, m, { spokes: r > 0.6 ? 6 : 4, back: true }); S.put(Q, place(u, r * cos(lean), 0.25 * r, 0, 1, lean)); } K.put(S, place(x, 0, z, yaw)); }
// A crack across the flags, and the weeds that found it
export function crack(K, x, z, l, yaw, weeds = true) { const S = new Kit(), P = times(8, (i) => [sin(i * 2.3 + l) * 0.16 * (i % 7 ? 1 : 0), 0.04, (i / 7 - 0.5) * l]); tube(S, P, [[-0.035, 0], [0.035, 0], [0, 0.006]], M.night, { up: [0, 1, 0], ends: false, size: (t) => 1.1 - Math.abs(t * 2 - 1) }); tube(S, [P[4], [P[4][0] + 0.3, 0.04, P[4][2] + 0.26], [P[4][0] + 0.44, 0.04, P[4][2] + 0.62]], [[-0.03, 0], [0.03, 0], [0, 0.006]], M.night, { up: [0, 1, 0], ends: false, size: (t) => 1 - t * 0.8 }); if (weeds) for (let i = 0; i < 6; i++) { const p = P[1 + (i % 6)], a = i * 2.1; leaf(S, [[p[0] - 0.03, 0.03, p[2]], [p[0] + 0.05, 0.03, p[2] + 0.02], [p[0] + sin(a) * 0.12, 0.18 + (i % 3) * 0.05, p[2] + cos(a) * 0.1], [p[0] + sin(a) * 0.11, 0.18 + (i % 3) * 0.05, p[2] + cos(a) * 0.1]], DYE.leaf); } K.put(S, place(x, 0, z, yaw)); }

/* ---------- Jack of the clock ---------- */
// a man of brass on a pedestal; his right arm has the hammer in it
function jack() {
  const K = new Kit(), g = M.brass, d = M.bronze; both((s) => { tube(K, [[s * 0.17, 1.2, 0], [s * 0.2, 0.66, 0.05], [s * 0.21, 0.12, 0]], 0.13, g, { n: 7, size: (t) => 1.15 - 0.4 * t }); ball(K, [s * 0.2, 0.66, 0.06], 0.13, M.gold, 7); block(K, [s * 0.21, 0.08, 0.08], [0.2, 0.16, 0.42], d, { b: 0.04 }); ball(K, [s * 0.42, 2.02, 0.02], 0.19, M.gold, 8); });
  turned(K, [[0.24, 1.12], [0.28, 1.2], [0.2, 1.42], [0.24, 1.62], [0.35, 1.92], [0.33, 2.1], [0.12, 2.18], [0.1, 2.26]], g, { n: 12 }); turned(K, [[0.29, 1.18], [0.33, 1.2], [0.29, 1.28]], M.gold, { n: 12 }); turned(K, [[0.12, 2.22], [0.18, 2.34], [0.185, 2.5], [0.1, 2.64], [0, 2.66]], g, { n: 10 }); block(K, [0, 2.42, 0.17], [0.24, 0.05, 0.05], M.night, { b: 0 }); turned(K, [[0.05, 2.62], [0.09, 2.68], [0, 2.86]], M.gold, { n: 6 });
  cog(K, 0.17, 10, 0.05, M.gold, { p: [0, 1.82, 0.33], spokes: 4 }); tube(K, [[-0.42, 2.0, 0.02], [-0.56, 1.66, 0.04], [-0.5, 1.36, 0.22], [-0.36, 1.3, 0.34]], 0.085, g, { n: 6 }); ball(K, [-0.55, 1.64, 0.05], 0.1, M.gold, 6); return K;
}
function jackArm() { const K = new Kit(); tube(K, [[0, 0, 0], [0.08, -0.12, 0.32], [0.08, 0.06, 0.62]], 0.085, M.brass, { n: 6 }); ball(K, [0.08, -0.12, 0.32], 0.1, M.gold, 6); ball(K, [0.08, 0.08, 0.64], 0.1, M.brass, 6); rod(K, [0.08, -0.22, 0.56], [0.08, 0.86, 0.82], 0.035, M.oak, 6); const H = new Kit(); turned(H, [[0.15, -0.24], [0.17, -0.18], [0.13, -0.12], [0.13, 0.12], [0.17, 0.18], [0.15, 0.24]], M.steel, { axis: 'z', n: 10 }); K.put(H, place(0.08, 0.86, 0.82, 0, 1, 0.24)); return K; }

// He stands on a plinth 1.9 high, k times the size of a man, his hammer up. Nobody has seen him strike
export function automaton(k = 1.5) {
  const K = new Kit(), S = new Kit(); slab(K, 0, 0, 0, 1.7, 0.4, 1.7, M.pale); slab(K, 0, 0.4, 0, 1.35, 1.3, 1.35, M.bronze); for (let i = 0; i < 4; i++) { const F = new Kit(); panel(F, 0, 0.55, 0.69, 1.05, 1.0, { m: M.brass, ground: M.oak, t: 0.1 }); K.put(F, place(0, 0, 0, (i * PI) / 2)); } slab(K, 0, 1.7, 0, 1.7, 0.2, 1.7, M.brass);
  S.put(jack(), place(0, 0, 0)); S.put(jackArm(), place(0.42, 2.02, 0.05, -0.5)); K.put(S, place(0, 1.9, 0, 0, k)); return K;
}

/* ---------- the great arcade ---------- */
export const BAY = { w: 11, r: 3.7, spring: 8.4, top: 14.6 };
const cap2 = (K, x, y, w, d, h, o, m = M.pale) => collar(K, x, y, 0, w, d, [[0, 0], [o * 0.45, h * 0.3], [o, h * 0.66], [o, h], [0, h]], m);
// one pier, from its foundation to the springing: two columns stand against it
export function greatPier(K, x, { high = BAY.spring } = {}) {
  slab(K, x, -5, 0, 4.1, 5, 4.1, M.wall, { b: 0.06 }); slab(K, x, 0, 0, 3.7, 1.5, 3.7, DYE.ashlar, { b: 0.04 }); cap2(K, x, 0, 3.7, 3.7, 0.4, 0.22); cap2(K, x, 1.35, 3.7, 3.7, 0.3, 0.2); slab(K, x, 0.62, 0, 3.78, 0.5, 3.78, M.bronze, { b: 0.02 });
  slab(K, x, 1.6, 0, 2.9, high - 1.6, 2.3, DYE.ashlar, { b: 0.05 });
  both((s) => { const h = high - 1.7, p = [x + s * 1.08, 1.6, 1.42]; turned(K, [[0.46, 0], [0.46, 0.2], [0.38, 0.32], [0.36, 0.5], [0.33, h - 0.9]], M.pale, { n: 10, p }); turned(K, [[0.41, 0.42], [0.43, 0.5], [0.38, 0.58]], M.gold, { n: 10, p }); turned(K, [[0.33, h - 0.95], [0.4, h - 0.88], [0.34, h - 0.78], [0.5, h - 0.12], [0.5, h]], M.brass, { n: 10, p }); });
  cap2(K, x, high - 0.1, 3.1, 3.5, 0.35, 0.18); slab(K, x, high + 0.25, 0, 3.0, 0.65, 3.3, M.bronze, { b: 0.02 }); for (let i = 0; i < 5; i++) both((q) => block(K, [x - 1.2 + i * 0.6, high + 0.57, q * 1.67], [0.34, 0.34, 0.06], M.gold, { b: 0.02 })); cap2(K, x, high + 0.9, 3.0, 3.3, 0.4, 0.25);
}
// The arch between two piers, and all that is over it. fill: what hangs in it, 'clock' or nothing. to: how much of it is still there, from -x (1: all)
export function greatArch({ fill = '', to = 1 } = {}) {
  const K = new Kit(), { w, r, spring: Y, top: H } = BAY, n = 18, half = w / 2, keep = Math.round(n * to), A = times(n + 1, (i) => { const a = PI - (PI * i) / n; return [cos(a) * (r + 0.05), Y + 0.9 + sin(a) * (r + 0.05)]; }).slice(0, keep + 1), e = A.at(-1);
  const edge = to < 1 ? [[e[0] + 0.3, e[1] + 0.5], [e[0] - 0.2, e[1] + 1.0], [e[0] + 0.5, H - 0.7], [e[0] - 0.1, H]] : [[half, Y + 0.9], [half, H]];
  plate(K, [[-half, Y + 0.9], ...A, ...edge, [-half, H]], -1.05, 1.05, DYE.ashlar, { b: 0.03 });
  const end = PI - PI * to; both((q) => { hoop(K, r - 0.12, r + 0.62, 0.14, M.pale, { p: [0, Y + 0.9, q * 1.08], a0: end, a1: PI, n: 26, b: 0.05 }); hoop(K, r + 0.62, r + 0.78, 0.18, M.gold, { p: [0, Y + 0.9, q * 1.08], a0: end, a1: PI, n: 26, b: 0.02 }); });
  hoop(K, r - 0.14, r + 0.1, 1.05, M.ivory, { p: [0, Y + 0.9, 0], a0: end, a1: PI, n: 20, b: 0.04 });
  // the spandrels: a sunk panel with wheels in it; and over each pier somebody in a niche
  for (const s of to < 1 ? [-1] : [-1, 1]) { disc(K, 1.02, 1.08, 0.08, M.enamel, { n: 20, p: [s * 3.75, H - 1.75, 1.08] }); hoop(K, 0.98, 1.16, 0.12, M.gold, { p: [s * 3.75, H - 1.75, 1.1], n: 20, b: 0.03 }); cog(K, 0.62, 14, 0.1, M.brass, { p: [s * 3.75, H - 1.75, 1.17], spokes: 5 }); }
  const L = to < 1 ? e[0] + half : w, c = -half + L / 2; for (const [y, h, o] of [[H, 0.45, 0.35], [H + 0.45, 0.3, 0.6]]) { slab(K, c, y, 0, L, h, 2.1 + o, M.pale, { b: 0.06 }); } slab(K, c, H - 0.32, 0, L, 0.26, 2.2, M.bronze, { b: 0.02 });
  for (let i = 0; i < Math.floor(L / 0.85); i++) both((q) => block(K, [-half + 0.42 + i * 0.85, H + 0.34, q * 1.3], [0.36, 0.3, 0.3], M.pale, { b: 0.02 }));
  const m = Math.floor(L / 2.75); parapet(K, times(m + 1, (i) => [-half + i * 2.75, 0.95]), H + 0.75, 1.1);
  if (to === 1) plate(K, [[-0.4, Y + 0.7 + r], [0.4, Y + 0.7 + r], [0.62, H - 0.1], [-0.62, H - 0.1]], -1.35, 1.35, M.pale, { b: 0.05 });
  if (fill === 'clock') { const y = Y + 0.7; cog(K, 3.05, 40, 0.22, M.bronze, { p: [0, y, -0.35], spokes: 8 }); disc(K, 2.5, 0, 0.3, M.brass, { n: 32, p: [0, y, 0.05] }); face(K, 2.4, [0, y, 0.25], { hands: [1.1, 4.4] }); both((s) => { cog(K, 1.05, 20, 0.18, M.brass, { p: [s * 2.75, y - 3.0, -0.1], spokes: 6 }); }); rod(K, [0, y + 2.4, -0.1], [0, Y + 0.9 + r, -0.1], bar(0.5, 0.3), M.bronze); }
  return K;
}
export function overPier(K, x, seed = 0) { const S = new Kit(), Y = BAY.spring + 1.3; niche(S, 0, Y + 0.35, 1.1, 1.15, 2.9, seed % 2); K.put(S, place(x, 0, 0)); }

/* ---------- what stands by itself ---------- */
// a gate with four mouths, a dial over each and a dome on top. Sixteen metres to the point
export function pavilion() {
  const K = new Kit(); slab(K, 0, -4, 0, 9.4, 4, 9.4, M.wall, { b: 0.08 }); slab(K, 0, -0.3, 0, 9.8, 0.35, 9.8, M.pale, { b: 0.05 }); const O = arched(3.8, 6.2, 12);
  for (let i = 0; i < 4; i++) { const S = new Kit(); plate(S, [[-3.9, 0], [-1.9, 0], ...O.slice(2).reverse().filter(([x, y]) => y > 4.2), [1.9, 0], [3.9, 0], [3.9, 8.6], [-3.9, 8.6]], 2.9, 3.9, DYE.ashlar, { b: 0.04 }); hoop(S, 1.85, 2.3, 0.1, M.pale, { p: [0, 4.3, 3.92], a0: 0, a1: PI, n: 14, b: 0.04 }); disc(S, 0.78, 0, 0.16, M.brass, { n: 18, p: [0, 7.4, 3.95] }); disc(S, 0.62, 0, 0.1, M.pale, { n: 18, p: [0, 7.4, 4.03] }); both((s) => { slab(S, s * 3.35, 0, 3.6, 1.5, 8.2, 1.2, DYE.ashlar, { b: 0.04 }); }); K.put(S, place(0, 0, 0, (i * PI) / 2)); }
  for (const [y, h, o, m] of [[8.3, 0.7, 0.55, M.pale]]) cap2(K, 0, y, 8.3, 8.3, h, o, m); slab(K, 0, 8.5, 0, 8.4, 0.5, 8.4, M.pale); parapet(K, [[-4, -4], [0, -4], [4, -4], [4, 0], [4, 4], [0, 4], [-4, 4], [-4, 0], [-4, -4]], 9, 0.9); turned(K, [[3, 9], [3, 10.2], [3.2, 10.3], [3.2, 10.5]], M.ivory, { n: 14 }); dome(K, 0, 10.4, 0, 2.75);
  both((s) => both((q) => turned(K, [[0.5, 9], [0.55, 10], [0.7, 10.1], [0.5, 10.3], [0.02, 13.2]], M.gold, { n: 5, p: [s * 3.7, 0, q * 3.7] }))); return K;
}
// half of an arch of iron that was to have met another. It leans out along +x, over nothing
export function crane() {
  const K = new Kit(); slab(K, 0, -8, 0, 3.4, 8, 3.4, M.wall, { b: 0.06 }); slab(K, 0, 0, 0, 2.5, 11, 2.5, DYE.ashlar, { b: 0.05 }); for (const [y, h, o, m] of [[0, 0.5, 0.35, M.pale], [6.6, 0.5, 0.2, M.bronze], [10.7, 0.6, 0.45, M.pale]]) cap2(K, 0, y, 2.5, 2.5, h, o, m); disc(K, 0.85, 0, 0.14, M.brass, { n: 18, p: [0, 8.7, 1.28] }); disc(K, 0.7, 0, 0.1, M.pale, { n: 18, p: [0, 8.7, 1.36] });
  turned(K, [[1.1, 11.2], [1.1, 12.1]], M.ivory, { n: 10 }); dome(K, 0, 12, 0, 1.05);
  const P = times(9, (i) => { const a = (i / 8) * 1.25; return [1.1 + sin(a) * 5.2, 8.2 + (1 - cos(a)) * 0 + sin(a * 1.1) * 2.6, 0]; }); for (const z of [-0.45, 0.45]) { tube(K, P.map(([x, y]) => [x, y, z]), bar(0.3, 0.26, 0.02), M.bronze); tube(K, P.map(([x, y], i) => [x, y - 1.7 + i * 0.13, z]), bar(0.24, 0.2, 0.02), M.brass); for (let i = 0; i < 8; i++) { const [a, b] = [P[i], P[i + 1]]; rod(K, [a[0], a[1], z], [b[0], b[1] - 1.7 + (i + 1) * 0.13, z], bar(0.12, 0.1, 0), M.brass); } }
  return K;
}
// a ball with one unbroken light on it
function orb(K, p, r, m, n) { const from = K.pos.length; ball(K, p, r, m, n); for (let i = from; i < K.pos.length; i += 3) { const up = (K.pos[i + 1] - p[1]) / r / 2 + 0.5, [a, b] = m.c; for (let c = 0; c < 3; c++) K.nor[i + c] = (K.pos[i + c] - p[c]) / r; K.col[i] = a.r + (b.r - a.r) * up; K.col[i + 1] = a.g + (b.g - a.g) * up; K.col[i + 2] = a.b + (b.b - a.b) * up; } }
// a weight on three rods, ten metres from the pin at the origin to the point under the ball
export function plumb() {
  const K = new Kit(); turned(K, [[0.55, -0.45], [0.6, -0.3], [0.6, 0.3], [0.55, 0.45], [0, 0.46]], M.brass, { axis: 'z', n: 16 }); turned(K, [[0, -0.46], [0.55, -0.45]], M.brass, { axis: 'z', n: 16 }); plate(K, [[-0.34, -0.3], [-0.5, -1.7], [0.5, -1.7], [0.34, -0.3]], -0.18, 0.18, M.bronze, { b: 0.04 });
  for (const x of [-0.32, 0, 0.32]) rod(K, [x * 0.8, -1.6, 0], [x * 1.25, -7.7, 0], 0.085, x ? M.brass : M.gold, 7); for (const [y, w] of [[-1.7, 1.15], [-4.3, 0.95], [-7.5, 1.25]]) block(K, [0, y, 0], [w, 0.28, 0.46], M.bronze, { b: 0.05 });
  orb(K, [0, -8.7, 0], 1.25, M.gold, 20); const S = new Kit(); hoop(S, 1.2, 1.42, 0.16, M.bronze, { n: 30, b: 0.05 }); for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; ball(S, [cos(a) * 1.31, sin(a) * 1.31, 0.18], 0.06, M.gold, 5); } K.put(S, place(0, -8.7, 0)); turned(K, [[0, -10.7], [0.1, -10.35], [0.26, -10.1], [0.3, -9.9]], M.brass, { n: 8 }); return K;
}
