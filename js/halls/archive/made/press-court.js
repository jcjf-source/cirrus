// The court of The Redactor: his seal, stamped on one sheet of paper of 36 m, the gilded page that lies on it, and the round of arches,
// shelves and ribs that stands about it in the ink. The south side stays open: that is where the camera is.
import { INK } from './materials.js';
import { pick, TAU } from './bench.js';
import { KIT, cluster, moulded } from './kit.js';
import { at, box2 } from '../craft.js';
import { rig, gear, meshing, moving, chain, IRON, STEEL, RUSTY, BRASS, BRONZE } from './press-parts.js';
import { railing, barrel, pipe, bowl } from './press-machine.js';
import { flock, TYPE } from './press-stuff.js';
import { bundle, candles, crate, handpress, strewn } from './press-dress.js';
import { pressLight, rails } from './press-light.js';
import { ruin } from './press-ruin.js';

const { sin, cos, min, max, abs, hypot, round, ceil, PI, sqrt } = Math, RAD = PI / 180, S2 = [-1, 1];
export const STONE = ['stone', [0.215, 0.192, 0.163]], WALL = ['ashlar', [0.19, 0.172, 0.148]], TRIM = ['stone', [0.27, 0.238, 0.198]], DARK = ['ashlar', [0.045, 0.043, 0.042]];

/* ---------- floors with an edge drawn by compasses ---------- */
export const spoke = (o, r, t) => [o[0] + r * cos(t), o[1] + r * sin(t)];
// a piece of a ring laid level
export function sector(k, o, r0, r1, t0, t1, y, c, tone = 1) { const n = max(1, ceil(((t1 - t0) * r1) / 1.1)), A = Array.from({ length: n + 1 }, (_, i) => t0 + ((t1 - t0) * i) / n); k.floor([...A.map((t) => spoke(o, r1, t)), ...(r0 > 0.01 ? A.slice().reverse().map((t) => spoke(o, r0, t)) : [o])], y, c, { tone }); }
// a course of stones round a ring, joint: how wide the gap between them
export function course(k, o, r0, r1, n, y, c, { turn = 0, joint = 0.026, skip = () => false, vary = 0.2, seed = 1 } = {}) { const g = joint / 2; for (let i = 0; i < n; i++) { const a = turn + (i / n) * TAU, b = turn + ((i + 1) / n) * TAU; if (skip((a + b) / 2)) continue; sector(k, o, r0 + g, r1 - g, a + (2 * g) / (r0 + r1), b - (2 * g) / (r0 + r1), y, c, 1 + vary * (pick(i, seed, r0) - 0.5)); } }
// a band of the type picture run round a ring
export function inscribed(k, o, r0, r1, y, [v0, v1], ink, { turn = 0, tone = 1 } = {}) { const l = ((r0 + r1) / 2) * TAU, m = max(1, round(l / (TYPE.long * (r1 - r0) * 2 * (0.125 / (v1 - v0)) * 1))), n = 120; k.sheet([r0, r1].map((r) => Array.from({ length: n + 1 }, (_, i) => { const p = spoke(o, r, turn + (i / n) * TAU); return [p[0], k.y + y, p[1]]; })), ['press-type', ink], { flip: true, uv: (i, j) => [(1 - j / n) * m, i ? v0 + 0.002 : v1 - 0.002], tone: () => tone }); }
// a square plate of cast type let into a floor. a: which way its foot looks
export function plateOf(k, p, a, s, y, id, ink, tone = 1) { const [u0, v0, u1, v1] = TYPE.plate(id), h = s / 2, V = (x, z) => { const q = at(p, a, x, z); return [q[0], k.y + y, q[1]]; }; k.card([V(-h, h), V(h, h), V(h, -h), V(-h, -h)], [u0 + 0.002, v0 + 0.002, u1 - 0.002, v1 - 0.002], ['press-type', ink], tone); }
// a flat ring of metal let into the floor, hardly proud of it
export const inlay = (k, o, r, w, y, c, tone = 1) => { const n = max(24, ceil(r * 7)); k.sheet([r - w / 2, r + w / 2].map((q) => Array.from({ length: n + 1 }, (_, i) => { const p = spoke(o, q, (i / n) * TAU); return [p[0], k.y + y, p[1]]; })), c, { flip: true, along: false, tone: () => tone }); };

const SLAB = ['stone', [0.118, 0.09, 0.063]], WARM = ['stone', [0.102, 0.077, 0.054]], TYPED = [0.29, 0.22, 0.148], DULL = ['brass', [0.24, 0.158, 0.082]];
// Everything here lies under 6 cm: the warnings of the fight are drawn at 7. Paper to .034, the die .037, its stones .044, what is let into them .05
export function sealFloor(k) {
  const o = [-16, -68], R = 16.3, y = 0.044, n = 56, H = 18, B = k.y + 0.024, Y = 0.049;
  // the paper, open under the seal: flat where people walk, drawn up a little along its folds
  const put = (i, j) => { const u = (j / n) * 2 - 1, v = (i / n) * 2 - 1, x = u * H, z = v * H, r = hypot(x, z), e = max(abs(u), abs(v)), f = min(...[-0.5, 0, 0.5].map((q) => min(abs(u - q), abs(v - q)))) * H; return [o[0] + x, B + (r > R ? 0.004 * (1 + sin(x * 0.9 + z * 0.4) * cos(z * 0.7)) + 0.007 * max(0, 1 - f / 0.35) + 0.012 * max(0, e - 0.95) * 20 * pick(round(u * 7), round(v * 7)) : 0), o[1] + z]; };
  for (let i = 0; i < n; i++) { let a = -1; const row = (j0, j1) => k.sheet([i, i + 1].map((q) => Array.from({ length: j1 - j0 + 1 }, (_, j) => put(q, j0 + j))), ['press-page36', INK.paper.map((v) => v * 0.44)], { flip: false, uv: (q, j) => [0.001 + ((j0 + j) / n) * 0.998, 0.001 + ((i + q) / n) * 0.998], tone: () => 0.98 }); for (let j = 0; j <= n; j++) { const z = max(abs(i - n / 2), abs(i + 1 - n / 2)), x = max(abs(j - n / 2), abs(j + 1 - n / 2)), out = j < n && hypot(x, z) * ((2 * H) / n) > R - 0.4; if (out && a < 0) a = j; if (!out && a >= 0) { row(a, j); a = -1; } } }
  // the die that was brought down on it
  k.floor(Array.from({ length: 96 }, (_, i) => spoke(o, R, (i / 96) * TAU)), 0.037, ['iron', [0.092, 0.082, 0.072]]); inlay(k, o, R - 0.12, 0.26, Y, DULL);
  inscribed(k, o, 14.72, 16.0, y, TYPE.scroll, [0.36, 0.265, 0.17]); inlay(k, o, 14.64, 0.1, Y, DULL, 1.2); inscribed(k, o, 13.72, 14.56, y, TYPE.line, [0.29, 0.225, 0.16]); inlay(k, o, 13.62, 0.12, Y, DULL);
  course(k, o, 10.9, 13.54, 40, y, SLAB, { seed: 1 }); course(k, o, 8.45, 10.9, 32, y, WARM, { seed: 2, turn: 0.07 }); course(k, o, 6.3, 8.45, 24, y, SLAB, { seed: 3, turn: 0.02 });
  inlay(k, o, 6.22, 0.12, Y, DULL); inscribed(k, o, 5.3, 6.14, y, TYPE.double, [0.2, 0.155, 0.11]); inlay(k, o, 5.22, 0.1, Y, DULL);
  course(k, o, 3.1, 5.15, 14, y, WARM, { seed: 4, turn: 0.1 }); inlay(k, o, 3.02, 0.09, Y, DULL); course(k, o, 1.25, 2.96, 9, y, SLAB, { seed: 5 }); k.floor(Array.from({ length: 24 }, (_, i) => spoke(o, 1.22, (i / 24) * TAU)), y, WARM);
  for (let i = 0; i < 8; i++) { // between the rings, on the diagonals pairs of type plates, on the axes one letter by itself
    const t = (i + 0.5) * (TAU / 8), a = t + PI / 2 + PI, big = i % 2 === 0; if (big) for (const s of S2) plateOf(k, at(spoke(o, 9.95, t), a, s * 1.42), a, 2.7, Y, (i + (s > 0 ? 3 : 0)) % 8, TYPED); else plateOf(k, spoke(o, 9.95, t), a, 1.7, Y, (i * 3 + 2) % 8, TYPED, 0.92);
  }
  // the points of his halo, struck in ink and bronze beyond the rim: four long ones run out to the corners
  const flat = (P, y1, c) => k.floor(P, y1, c); for (let i = 0; i < 24; i++) { const t = (i + 0.5) * (TAU / 24) + 0, d = abs(((((i + 0.5) / 24) * 4) % 1) - 0.5), long = d < 0.05, l = long ? 5.2 : i % 2 ? 1.35 : 0.8, w = long ? 0.62 : 0.34, A = (r, v) => { const q = spoke(o, r, t); return [q[0] - sin(t) * v, q[1] + cos(t) * v]; }; if (min(abs(cos(t)), 1) * (R + l) > 17.6 || abs(sin(t)) * (R + l) > 17.6) { if (!long) continue; } flat([A(R - 0.02, w), A(R + l, 0), A(R - 0.02, -w)], 0.042, ['iron', [0.075, 0.064, 0.054]]); flat([A(R, w * 0.42), A(R + l * 0.8, 0), A(R, -w * 0.42)], Y, DULL); if (long) { const p = spoke(o, R + 1.75, t); inlay(k, p, 0.95, 0.09, 0.054, DULL); inlay(k, p, 0.72, 0.05, 0.054, ['iron', [0.06, 0.05, 0.044]]); } }
  rails(k); pressLight(k); goldPage(k, [4.3, -64.2], PI / 2 + 0.34);
  // plates of type in the boards beyond, one group to each quarter that no road takes
  for (const t of [72, 152, 200, 262]) { const a = t * RAD - PI / 2, p = spoke(o, 28.6, t * RAD); for (const u of S2) for (const v of S2) plateOf(k, at(p, a, u * 1.42, v * 1.42), a, 2.76, 0.045, floorId(t, u, v), [0.24, 0.175, 0.115], 0.95); for (const s of S2) { k.box(at(p, a, s * 2.9), 0.14, 5.94, 0, 0.05, DULL, a); k.box(at(p, a, 0, s * 2.9), 5.94, 0.14, 0, 0.05, DULL, a); } k.box(p, 0.08, 5.7, 0, 0.051, DULL, a); k.box(p, 5.7, 0.08, 0, 0.051, DULL, a); }
}
const floorId = (t, u, v) => abs(round(t / 10 + u * 1.5 + v * 3 + 6)) % 8;
// The one thing in the realm that is truly gold. It has slid from the press and lies flat beside its foot, off the ground of the fight
export function goldPage(k, t, a) {
  const n = 12, m = 16, w = 3.62, h = 4.72; k.sheet(Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { const s = j / n, q = i / m, [x, z] = at(t, a, (s - 0.5) * w, (q - 0.5) * h); return [x, k.y + 0.05 + 0.006 * sin(s * 7 + q * 3) * sin(q * 6 + 1), z]; })), ['press-gilt', [0.5, 0.31, 0.11]], { flip: false, uv: (i, j) => [j / n, i / m] });
}

/* ---------- arches, shelves, ribs ---------- */
// a wall over an opening: line is the edge of the opening, left to right, [x, y]. It is built up to y1 and is d deep
function over(k, R, line, y1, d, z = 0, c = WALL, band = 0.62) {
  const P = (x, y, e) => R.V(x, y, z + e), out = line.map((p, i) => { const a = line[max(0, i - 1)], b = line[min(line.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - ((b[1] - a[1]) / l) * band, p[1] + ((b[0] - a[0]) / l) * band]; });
  for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]]; if (b[0] - a[0] > 1e-3) k.polygon([P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], y1, 0), P(a[0], y1, 0)], c); const [A, B] = [out[i - 1], out[i]], t = 0.94 + 0.16 * (i % 2); k.polygon([P(...a, 0.16), P(...b, 0.16), P(...B, 0.16), P(...A, 0.16)], TRIM, t); k.polygon([P(...A, 0.16), P(...B, 0.16), P(...B, 0), P(...A, 0)], TRIM, 1.15); k.polygon([P(...b, 0.16), P(...a, 0.16), P(...a, -d), P(...b, -d)], STONE, 0.7); }
}
const round_ = (h, y0, r, n = 12, from = 180, to = 0) => Array.from({ length: n + 1 }, (_, i) => { const t = (from + ((to - from) * i) / n) * RAD; return [h + r * cos(t), y0 + r * sin(t)]; });
// an engaged column with its base and a leafed capital
export function shaft(k, p, a, y0, y1, r, c = STONE, n = 14) { const h = y1 - y0; moulded(k, p, r * 2.5, r * 2.5, a, y0, [[0, 0], [r * 0.5, 0], [r * 0.6, -0.05 * r]], c); k.lathe(p, y0 + r * 0.6, [[1.22, 0], [1.26, 0.14], [1.1, 0.3], [1.02, 0.36], [1.12, 0.46], [1.06, 0.58], [0.94, 0.66]].map(([q, e]) => [q * r, e * r]), TRIM, { n }); k.lathe(p, y0, [[0.94 * r, 1.26 * r], [0.95 * r, h * 0.5], [0.86 * r, h - 1.9 * r]], c, { n }); k.lathe(p, y1 - 1.9 * r, [[0.86, 0], [1.0, 0.05], [1.0, 0.16], [0.88, 0.2], [0.94, 0.7], [1.2, 1.15], [1.34, 1.35]].map(([q, e]) => [q * r, e * r]), TRIM, { n }); if (r > 0.4) for (let i = 0; i < 8; i++) { const t = a + (i / 8) * TAU, q = at(p, t, 0.98 * r), e = at(p, t, 1.42 * r), Y = k.y + y1 - 1.62 * r; k.tube([[q[0], Y, q[1]], [q[0] * 0.8 + e[0] * 0.2, Y + 0.55 * r, q[1] * 0.8 + e[1] * 0.2], [e[0], Y + 1.02 * r, e[1]], [e[0], Y + 0.84 * r, e[1]]], (u) => r * 0.17 * (1 - 0.5 * u), TRIM, { n: 5, wide: 1.7 }); } moulded(k, p, r * 2.7, r * 2.7, a, y1 - 0.55 * r, [[0, 0], [0.24 * r, 0.05 * r], [0.55 * r, 0.05 * r]], TRIM); }
// a pair of candles on an iron bracket
export function sconce(R, x, y, z, w = 0.35) { const { k } = R; R.lathe(x, z, y - 0.5, [[0, 0], [0.1, 0.03], [0.05, 0.12], [0, 0.14]], BRONZE, { n: 8 }); R.box(x, z - 0.06, 0.3, 0.1, y - 0.62, 0.86, IRON); for (const s of S2) { R.tube([[x, y - 0.3, z], [x + s * 0.2, y - 0.42, z + 0.24], [x + s * 0.36, y - 0.2, z + 0.36], [x + s * 0.36, y - 0.04, z + 0.36]], 0.035, IRON, { n: 5 }); KIT.candle(k, R.q(x + s * 0.36, z + 0.36), R.Y(y - 0.04), 0.4 + 0.16 * pick(x, s, y), 0.075); } void w; }
// a proof on a turned rod, hung by two chains from hook: it bellies and rolls at the foot
export function broadsheet(R, x, z, hook, y, w, h, kind = 'struck', roll = 1) { const { k } = R, s0 = pick(x + R.p[0], z + R.p[1], y); R.pin([x - w / 2 - 0.42, y, z], [x + w / 2 + 0.42, y, z], [[0, 0], [0.05, 0.004], [0.15, 0.02], [0.05, 0.05], [0.075, 0.06], [0.075, 0.94], [0.05, 0.95], [0.15, 0.98], [0.05, 0.996], [0, 1]], BRONZE, { n: 10 }); for (const s of S2) chain(R, [x + s * w * 0.4, hook, z], [x + s * w * 0.4, y + 0.08, z], { s: 0.34 }); k.leaf((s, t) => { const q = max(0, t - 0.78 + 0.16 * sin(s * 3 + s0 * 7)), e = t < 0.02 ? 0 : 1; return R.V(x + (s - 0.5) * w * (1 - 0.03 * t), y - t * h + q * q * h * 1.5 * roll, z + e * (0.05 * w * sin(PI * t) * (0.5 + s0) + 0.03 * w * sin(s * 6 + s0 * 9 + t * 2) * t + q * q * w * 5 * roll)); }, kind, { n: 8, m: 14, seed: s0 * 91 }); }

// o: the middle, r: to the face of its piers. Angles in degrees from the north, turning to the east. works: where the shelves give way to machinery
export function rotunda(k, { o, r = 43.4, from = -105, to = 105, step = 15, roads = [], works = null, spring = 21.8, crown = 45, gothic = false, stock = null }) {
  const w = 2 * r * Math.tan((step / 2) * RAD), n = round((to - from) / step), G = 8.7, F1 = 9.55, U = 18.9, frame = (t, d = 0) => rig(k, [o[0] + (r + d) * sin(t * RAD), o[1] - (r + d) * cos(t * RAD)], t * RAD), piers = [];
  const clear = (t) => { const p = frame(t).p; return roads.every((b) => { const d = [b.C[0] - b.A[0], b.C[1] - b.A[1]], l = hypot(...d), u = (p[0] - b.A[0]) * d[0] / l + (p[1] - b.A[1]) * d[1] / l, v = abs((p[0] - b.A[0]) * d[1] / l - (p[1] - b.A[1]) * d[0] / l); return u < -4 || u > l + 4 || v > b.w + 1.75; }); }, inWorks = (t) => works && t > works[0] + 0.1 && t < works[1] - 0.1;
  for (let i = 0; i <= n; i++) { const t = from + i * step, R = frame(t / 1), end = i === 0 || i === n; piers.push({ t, ground: end || (clear(t) && !inWorks(t)), upper: !inWorks(t), R, end }); }
  for (const { t, ground, upper, R, end } of piers) {
    if (!upper) continue; const W = end ? 3.0 : 2.1; if (ground) k.slab(box2(R.q(0, -5.9), W, 2.6, R.a), -5.4, U + 6, WALL, box2(R.q(0, -5.3), W * 0.8, 1.2, R.a)); else k.box(R.q(0, -5.4), W * 0.8, 1.2, F1 - 1.2, U - F1 + 4, WALL, R.a);
    if (ground) { k.slab(box2(R.q(0, -1.4), W + 1.5, 5.4, R.a), -5.4, 4.6, WALL, box2(R.q(0, -1.4), W + 1.1, 4.8, R.a)); moulded(k, R.q(0, -1.4), W + 1.0, 4.7, R.a, -0.85, [[0, 0], [0.3, 0.12], [0.75, 0.12], [0.85, 0]], TRIM); k.box(R.q(0, -1.5), W, 3.0, 0, G, STONE, R.a); shaft(k, R.q(0, 0.25), R.a, 0, G - 0.35, 0.62); if (gothic) for (const s of S2) shaft(k, R.q(s * W * 0.52, 0), R.a, 0, G - 0.35, 0.3, STONE, 9); sconce(R, 0, 4.3, 0.95); if (end) for (const s of S2) k.box(R.q(s * W * 0.36, 0.1), 0.5, 0.34, 0.9, G - 1.6, TRIM, R.a); }
    else { k.lathe(R.q(0, 0.2), F1 - 3.6, [[0, 0], [0.14, 0.06], [0.26, 0.3], [0.2, 0.42], [0.5, 1.0], [0.78, 1.7], [0.95, 2.1], [0.95, 2.4]], TRIM, { n: 12 }); }
    k.box(R.q(0, -1.4), W * 0.92, 2.8, F1, U - F1 + 3, STONE, R.a); shaft(k, R.q(0, 0.1), R.a, F1 + 0.05, spring - 0.2, 0.46); if (t % 30 === 0 || gothic) sconce(R, 0, 13.6, 0.7);
  }
  for (let i = 0; i < n; i++) {
    const a = piers[i], b = piers[i + 1], t = (a.t + b.t) / 2, R = frame(t, -r + r * cos((step / 2) * RAD)), half = w / 2, e = 1.05, kind = (i * 5 + 2) % 4, wide = !a.ground || !b.ground;
    if (!a.upper || !b.upper || (inWorks(t))) { // where the wheels stand: one tall opening, its arch halved between two bays
      const s = a.upper ? -1 : b.upper ? 1 : 0, x0 = s < 0 ? -half + e : -half, x1 = s > 0 ? half - e : half, h = x1 - x0, y0 = 13.2, L = s < 0 ? round_(x1, y0, 1, 10, 180, 90).map(([x, y]) => [x1 + (x - x1) * h, y0 + (y - y0) * 5]) : s > 0 ? round_(x0, y0, 1, 10, 90, 0).map(([x, y]) => [x0 + (x - x0) * h, y0 + (y - y0) * 5]) : [[-half, y0 + 5], [half, y0 + 5]]; over(k, R, L, U + 0.3, 2.8, 0, WALL, 0.8); k.box(R.q(0, -5.6), w + 1.2, 0.5, -5.4, 24.5, DARK, R.a); k.box(R.q(0, -2.8), w + 0.8, 5.0, -5.4, 5.3, WALL, R.a); cornice(k, R, w, U, half); continue; }
    // the ground storey: an arch from pier to pier, or half of a broad one over a road
    if (!wide) { const y0 = G - 1.25 - (half - e), L = gothic ? pointed(half - e, 4.0, G - 1.0) : round_(0, y0, half - e); over(k, R, [[-half + e, 0], ...L, [half - e, 0]], G, 1.6); k.box(R.q(0, -2.6), w, 5.2, -1.0, 0.98, WALL, R.a); k.slab(box2(R.q(0, -2.6), w, 4.6, R.a), -5.4, 4.5, WALL, box2(R.q(0, -2.6), w, 4.2, R.a)); k.box(R.q(0, -0.1), w - 2, 0.5, -0.24, 0.3, TRIM, R.a); (stock ?? below)(k, R, w - 2 * e, G, kind, i); }
    else { const s = a.ground ? -1 : 1, span = half * 2 - e, h = 3.1, y0 = G - 1.0 - h, L = (s < 0 ? round_(0, 0, 1, 12, 180, 90) : round_(0, 0, 1, 12, 90, 0)).map(([x, y]) => [s < 0 ? half + x * span : -half + x * span, y0 + y * h]); over(k, R, s < 0 ? [[-half + e, 0], ...L] : [...L, [half - e, 0]], G, 3.0); }
    k.box(R.q(0, -1.0), w + 0.6, 4.9, G, 0.5, STONE, R.a); k.mould(R.q(-half - 0.2, 1.45), R.q(half + 0.2, 1.45), G - 0.25, [[-0.5, 0], [-0.1, 0.1], [0, 0.3], [0.12, 0.42], [0.12, 0.72], [0.22, 0.76], [0.22, 0.86], [-0.4, 0.86]], TRIM, { caps: false }); for (let j = 0; j < 6; j++) k.box(R.q(-half + ((j + 0.5) * w) / 6, 1.05), 0.34, 0.9, G - 0.42, 0.5, STONE, R.a); railing(R, [-half + 0.3, 1.25], [half - 0.3, 1.25], F1 + 0.04);
    // the storey of books
    const y0 = 14.2, U0 = gothic ? pointed(half - 1, y0 - 0.6, U - 0.75) : round_(0, U - 0.75 - (half - 1), half - 1, 14), open = (i * 7 + 3) % 6 === 0; over(k, R, [[-half + 1, F1], ...U0, [half - 1, F1]], U + 0.3, 1.5, -0.35); if (!open) k.box(R.q(0, -4.6), w, 0.5, F1, U - F1, DARK, R.a); if (!open) { k.box(R.q(0, -5.15), w + 1.2, 0.6, F1 - 1.2, U - F1 + 4.4, WALL, R.a); for (const y of [F1 - 1.2, U + 0.2]) k.box(R.q(0, -5.5), w + 1.5, 0.5, y, 0.5, TRIM, R.a); for (const x of [-0.27, 0.27]) k.box(R.q(x * w, -5.52), 1.1, 0.14, F1 + 1.2, 6.2, DARK, R.a); }
    if (open) { for (const s of S2) k.box(R.q(s * 2.2, -3.4), 0.5, 0.5, F1, 7, DARK, R.a); for (let j = 0; j < 7; j++) k.box(R.q(0, -2.5 - j * 0.24), 4, 0.3, F1, 0.24 * (j + 1), STONE, R.a); }
    else { KIT.contents(k, R.q(0, -2.4), R.a, w - 2.5, F1 + 0.5, 7.4, 'books', i * 3); for (const s of S2) k.box(R.q(s * (w / 2 - 1.2), -2.05), 0.34, 0.8, F1, 8, ['walnut', INK.walnut], R.a); k.box(R.q(0, -2.05), 0.22, 0.7, F1, 8, ['walnut', INK.oak], R.a); k.box(R.q(0, -2.0), w - 2.2, 0.9, F1, 0.5, ['walnut', INK.umber], R.a); k.box(R.q(0, -2.0), w - 2.2, 1.0, F1 + 7.9, 0.4, ['walnut', INK.oak], R.a); if (i % 3 === 0) KIT.ladder(k, R.q(1.6, -1.5), R.a, F1, 7, 1.1); }
    if (i % 4 === 1) { KIT.stack(k, R.q(-half * 0.5, -0.4), R.a, 1.1, 0.8 + pick(i), i % 8 === 1, F1); } else cluster(k, R.q(half * 0.45, -0.2), i, F1, [[0, 0, 0.5, 0.11], [0.3, 0.1, 0.3, 0.09], [-0.24, 0.2, 0.36, 0.09]]);
    cornice(k, R, w, U, half);
  }
  dome(k, o, r, piers, w, spring, crown, frame);
}
const pointed = (h, y0, y1, n = 7) => { const H = y1 - y0, R = (h * h + H * H) / (2 * h), A = Array.from({ length: n + 1 }, (_, i) => { const y = (H * i) / n; return [-h + (R - sqrt(max(0, R * R - y * y))), y0 + y]; }); A[n][0] = 0; return [...A, ...A.slice(0, -1).reverse().map(([x, y]) => [-x, y])]; };
// a row of small blind arches between two mouldings
function cornice(k, R, w, y, half) { const m = 5, s = (w - 1.6) / m; k.box(R.q(0, -1.6), w + 0.5, 2.6, y + 0.3, 3.0, WALL, R.a); for (const [e, g] of [[y, 1], [y + 2.6, 1.3]]) k.mould(R.q(-half - 0.15, -0.3), R.q(half + 0.15, -0.3), e, [[0, 0], [0.12, 0.05], [0.18, 0.2], [0.36, 0.3], [0.36, 0.48], [0, 0.52]].map(([a, b]) => [a * g, b * g]), TRIM, { caps: false }); for (let j = 0; j < m; j++) { const x = (j - (m - 1) / 2) * s, L = pointed(s * 0.34, y + 1.5, y + 2.35, 3); k.polygon([[-s * 0.34, y + 0.62], [s * 0.34, y + 0.62], ...L.slice().reverse()].map(([u, v]) => R.V(x + u, v, -0.28)), DARK, 1); k.box(R.q(x + s / 2, -0.24), s * 0.17, 0.16, y + 0.56, 1.0, STONE, R.a); for (let i = 1; i < L.length; i++) { const o = (q, e) => { const v = L[q], n = [v[0], v[1] - y - 1.3], l = hypot(...n) || 1; return R.V(x + v[0] + (n[0] / l) * e, v[1] + (n[1] / l) * e, -0.16); }; k.polygon([o(i - 1, 0), o(i, 0), o(i, 0.16), o(i - 1, 0.16)], TRIM, 1.1); } } }
// what stands in the arches along the water
function below(k, R, w, G, kind, i) {
  const y = -0.02; if (kind === 0) { for (const s of S2) k.box(R.q(s * 2.2, -4.4), 0.8, 0.7, y, 5.4, STONE, R.a); k.box(R.q(0, -4.4), 5.2, 0.7, y + 5.2, 0.5, TRIM, R.a); for (let j = -3; j <= 3; j++) k.tube([R.V(j * 0.5, 0, -4.35), R.V(j * 0.5, 5.2, -4.35)], 0.05, IRON, { n: 4, cap: false }); for (const h of [1.2, 3.6]) k.box(R.q(0, -4.35), 3.6, 0.12, y + h, 0.12, IRON, R.a); }
  else { k.box(R.q(0, -3.6), w + 1.6, 0.6, y, G, WALL, R.a); if (kind === 1) { for (const s of [-1, 0.1]) pipe(R, [[s * 1.9, 5.6, -3.2], [s * 1.9, 5.6, -1.6], [s * 1.9, 1.1, -1.6], [s * 1.9, 1.1, 1.5], [s * 1.9, -5.6, 1.5]], 0.44, BRONZE); } else if (kind === 2) { KIT.contents(k, R.q(0, -3.1), R.a, w - 1.2, 0.4, 5.2, i % 3 ? 'books' : 'holes', i); k.box(R.q(0, -2.8), w - 0.9, 0.9, y, 0.42, ['walnut', INK.umber], R.a); k.box(R.q(0, -2.8), w - 0.9, 0.95, 5.6, 0.35, ['walnut', INK.oak], R.a); } else pipe(R, [[w * 0.3, G + 0.2, -2.4], [w * 0.3, 2.2, -2.4], [-w * 0.32, 2.2, -2.4], [-w * 0.32, -0.1, -2.4]], 0.36, BRONZE); }
  const b = pick(i, 4); barrel(R, (b < 0.5 ? -1 : 1) * w * 0.34, -1.4, y, 1.1); if (i % 2) barrel(R, (b < 0.5 ? -1 : 1) * w * 0.34 + 1.1, -1.7, y, 0.95); cluster(k, R.q((b < 0.5 ? 1 : -1) * w * 0.32, -0.7), i, y, [[0, 0, 0.72, 0.13], [0.36, 0.1, 0.42, 0.11], [-0.32, 0.16, 0.5, 0.1]]); if (i % 2) KIT.stack(k, R.q(0.4, -1.7), R.a + 0.3, 1.5, 1.3, true, y);
}
function dome(k, o, r, piers, w, y0, y1, frame) {
  const was = k.layer; k.layer = 'surrounds'; const r1 = 6.5, N = 12, A = r - 0.4 - r1, H = y1 - y0, P = (t, e, d = 0) => { const u = (e / N) * (PI / 2), R = r1 + (A + d) * cos(u); return [o[0] + R * sin(t * RAD), k.y + y0 + (H + d) * sin(u), o[1] - R * cos(t * RAD)]; };
  for (const { t, end } of piers) { const L = Array.from({ length: N + 1 }, (_, e) => P(t, e)), side = [cos(t * RAD), 0, sin(t * RAD)], c = k.lots && STONE, wd = end ? 2.2 : 1.15, d = end ? 2.0 : 1.2, rows = L.map((p, e) => { const q = P(t, e, d); return [[-wd / 2, 0], [wd / 2, 0], [wd / 2, 1], [-wd / 2, 1]].map(([s, f]) => [0, 1, 2].map((v) => p[v] + (q[v] - p[v]) * f + side[v] * s)); }); for (let j = 0; j < 4; j++) { if (j === 2 && !end) continue; k.sheet(rows.map((q) => [q[j], q[(j + 1) % 4]]), c, { along: true, tone: () => (j ? 0.8 : 1.15) }); } for (const [e, s] of [[3, 0.14], [6, 0.14], [9, 0.14]]) { const p = P(t, e, -0.12); k.box([p[0], p[2]], wd + 0.3, 0.7, p[1] - k.y, 0.5, IRON, t * RAD); void s; } }
  for (let i = 1; i < piers.length; i++) { const t0 = piers[i - 1].t, t1 = piers[i].t, m = 2; k.sheet(Array.from({ length: N + 1 }, (_, e) => Array.from({ length: m + 1 }, (_, j) => P(t0 + ((t1 - t0) * j) / m, e, 0.7))), WALL, { tone: (v) => 0.82 - 0.3 * v }); k.sheet(Array.from({ length: N + 1 }, (_, e) => Array.from({ length: m + 1 }, (_, j) => P(t0 + ((t1 - t0) * j) / m, e, 0.7))), WALL, { flip: true, tone: (v) => 0.82 - 0.3 * v }); for (const e of [3, 6, 9]) k.beam([P(t0, e, 0.3), P(t1, e, 0.3)], 0.5, 0.6, STONE); }
  // where the vault ends in the air, its shell has broken off course by course and the ties stick out
  { const t0 = piers.at(-1).t, J = Array.from({ length: 2 * N + 1 }, (_, j) => (j > 2 * N - 3 ? 0.4 : 0.8 + 3.6 * pick(j >> 1, t0))), rows = J.map((d, j) => [0, 0.5, 1].map((f) => P(t0 + d * f, j / 2, 0.7))); for (const flip of [false, true]) k.sheet(rows, WALL, { flip, tone: (v) => 0.82 - 0.3 * v }); for (const [e, d] of [[3, 7], [6, 11], [9, 6]]) k.beam([P(t0, e, 0.3), P(t0 + d, e, 0.3)], 0.5, 0.6, STONE); }
  k.layer = was; k.layer = 'surrounds'; const ring = Array.from({ length: 33 }, (_, i) => { const t = (i / 32) * TAU; return [o[0] + r1 * sin(t), k.y + y1, o[1] - r1 * cos(t)]; }); k.beam(ring, 1.5, 1.8, STONE); k.beam(ring.map(([x, y, z]) => [x, y - 0.9, z]), 1.8, 0.4, TRIM); k.layer = was; void w; void frame;
}

/* ---------- the court ---------- */
export function courtWalls(k) {
  const o = [-16, -68], roads = k.c.lay.B.filter((b) => [b.a, b.b].some((i) => k.c.lay.P[i] === k.part)).map((b) => ({ A: b.A, C: b.C, w: b.w }));
  rotunda(k, { o, roads, works: [75, 105 - 15] }); ruin(k, { o, r: 43.4, from: 105, road: true, seed: 5 });
  // the wheels behind the press, which take the power on up into the roof
  const R = rig(k, [o[0] + 46.2, -72], PI / 2), g = [{ x: -3.4, y: 7.6, r: 5.1, n: 60 }, { x: 0, y: 0, r: 3.06, n: 36 }, { x: 0, y: 0, r: 2.04, n: 24 }], sp = 0.12; const link = (A, B, phi) => { B.x = A.x + (A.r + B.r) * cos(phi); B.y = A.y + (A.r + B.r) * sin(phi); B.turn = meshing(phi, A.n, A.turn ?? 0, B.n); B.w = (-(A.w ?? sp) * A.n) / B.n; }; g[0].w = sp; g[0].turn = 0; link(g[0], g[1], 0.52); link(g[1], g[2], -0.9);
  for (const [i, q] of g.entries()) { moving(R, [q.x, q.y, 0], [0, 0, 1], { angle: (t) => q.w * t }, () => { gear(k, R.front(0, q.x, q.y), { r: q.r, n: q.n, w: 0.9, turn: q.turn, c: [IRON, RUSTY, BRONZE][i], spokes: 8 - i, hub: 0.17, rim: 2.2 }); if (i === 1) gear(k, R.front(1.2, q.x, q.y), { r: 1.5, n: 18, w: 0.7, c: STEEL, spokes: 5 }); }); R.pin([q.x, q.y, -3], [q.x, q.y, 1.6], 0.34, STEEL); }
  // brackets from the piers carry the struck proofs out over the water, and bowls of candles
  for (const [t, kind, h, y, len] of [[-90, 'struck', 8.6, 17.4, 3.4], [-60, 'print', 9.4, 18, 3.6], [-30, 'struck', 8.4, 17.2, 3.4], [0, 'struck', 9.6, 18.2, 3.8], [30, 'print', 8, 17, 3.4], [60, 'struck', 9, 17.8, 3.6]]) { const Q = rig(k, [o[0] + 43.4 * sin(t * RAD), o[1] - 43.4 * cos(t * RAD)], t * RAD); Q.bar([0, 19.2, 0], [0, 19.2, len], 0.3, 0.42, IRON); Q.bar([0, 16.6, 0.3], [0, 19.0, len * 0.75], 0.18, 0.22, IRON); Q.box(0, len, 5.2, 0.24, 19.0, 0.26, IRON); broadsheet(Q, 0, len, 19.0, y, 4.8, h, kind); }
  for (const t of [-75, -45, -15, 15, 45]) { const Q = rig(k, [o[0] + 43.4 * sin(t * RAD), o[1] - 43.4 * cos(t * RAD)], t * RAD); Q.bar([0, 17.2, 0], [0, 17.2, 4.2], 0.24, 0.34, IRON); Q.bar([0, 15.2, 0.3], [0, 17, 3.1], 0.14, 0.18, IRON); chain(Q, [0, 17.0, 4.1], [0, 12.3, 4.1], { s: 0.36 }); bowl(Q, 0, 4.1, 10.9, 1.0); }
  flock(k, [o[0], k.y, o[1]], 64, [23, 41], [5, 27], [0.7, 1.5], 3, 0.16, [PI * 1.04, PI * 1.96]); flock(k, [o[0], k.y, o[1]], 14, [4, 20], [17, 33], [0.8, 1.4], 8, 0.12, [PI, TAU]);
}

/* ---------- the court of Saint Errata ---------- */
// Boards with a square border and nothing round on them: the circles that fall here must be the only ones. Stone lies about them
export function errataFloor(k) {
  const o = [122, -62], H = 16.4, sq = (h) => [[-h, -h], [h, -h], [h, h], [-h, h]].map(([x, z]) => [o[0] + x, o[1] + z]), P = k.part.outline.map(([x, z]) => [o[0] + (x - o[0]) * 0.935, o[1] + (z - o[1]) * 0.935]); k.floor(P, 0.02, ['flag', [0.235, 0.205, 0.17]], { holes: [sq(H).reverse()] });
  for (let i = 0; i < 4; i++) k.floor([[-H, -H + (i * H) / 2], [H, -H + (i * H) / 2], [H, -H + ((i + 1) * H) / 2], [-H, -H + ((i + 1) * H) / 2]].map(([x, z]) => [o[0] + x, o[1] + z]), 0.02, ['plank', INK.plank.map((v) => v * 1.12)], { tone: 0.97 + 0.05 * (i % 2) });
  const line = (h, w, y, c) => { for (const s of S2) { k.box([o[0], o[1] + s * h], 2 * h + w, w, 0, y, c); k.box([o[0] + s * h, o[1]], w, 2 * h - w, 0, y, c); } }; line(H, 0.62, 0.032, ['walnut', INK.umber]); line(H + 0.12, 0.17, 0.044, DULL); line(H - 0.2, 0.08, 0.044, DULL); line(H - 0.95, 0.15, 0.032, ['lacquer', [0.27, 0.026, 0.024]]);
  for (const x of S2) for (const z of S2) { const p = [o[0] + x * (H - 1.02), o[1] + z * (H - 1.02)]; k.box(p, 1.9, 1.9, 0, 0.044, DULL); k.box(p, 1.62, 1.62, 0, 0.054, ['iron', [0.06, 0.055, 0.05]]); plateOf(k, p, PI, 1.5, 0.062, x + z + 3, [0.32, 0.22, 0.13]); }
}
const RED = ['wax', INK.seal];
export function errataWalls(k) {
  const o = [122, -62], roads = k.c.lay.B.filter((b) => [b.a, b.b].some((i) => k.c.lay.P[i] === k.part)).map((b) => ({ A: b.A, C: b.C, w: b.w }));
  rotunda(k, { o, r: 42.4, roads, gothic: true, spring: 21.6, crown: 43, from: -105, to: 135, stock(k, R, w, G, kind, i) {
    const y = -0.02; k.box(R.q(0, -4.6), w + 1.6, 0.5, y, G, WALL, R.a); if (kind === 1 || kind === 3) { const q = (x, z) => R.q(x, z); for (let j = 0; j < 4; j++) for (let e = 0; e < 5 - (j >> 1); e++) { const u = pick(i, j, e); if (j === 3 && u < 0.4) continue; crate(k, q((e - (4 - (j >> 1)) / 2) * (w / 5.4), -2.9 + 0.2 * u), R.a + (u - 0.5) * 0.12, w / 5.8, 1.2, 1.12, y + j * 1.2, false, false); } }
    else if (kind === 0) { KIT.contents(k, R.q(0, -4.1), R.a, w - 1, 0.5, 5.4, 'books', i); k.box(R.q(0, -3.9), w - 0.8, 0.9, y, 0.5, ['walnut', INK.umber], R.a); k.box(R.q(0, -3.9), w - 0.8, 0.95, 5.8, 0.35, ['walnut', INK.oak], R.a); KIT.ladder(k, R.q(w * 0.2, -3.2), R.a, 0, 5.6, 1.1); bundle(k, R.q(-w * 0.28, -1.9), R.a + 0.2, 1.4, 1.1, y, 1.9); bundle(k, R.q(-w * 0.05, -1.7), R.a - 0.1, 1.3, 1.0, y, 1.0); }
    else { handpress(k, R.q(-0.4, -2.3), R.a); bundle(k, R.q(w * 0.32, -2.3), R.a + 0.3, 1.3, 1.1, y, 2.3); bundle(k, R.q(-w * 0.36, -2.3), R.a - 0.3, 1.2, 1.0, y, 1.5); }
    candles(k, R.q((i % 2 ? 1 : -1) * w * 0.36, -0.5), 5, 1.1); strewn(k, R.q(0, -0.9), 2.2, 6, { seed: i, squash: 0.3, a: R.a }); } });
  ruin(k, { o, r: 42.4, from: 135, seed: 9 }); k.c.w.lamps?.push([131.5, k.y + 4.6, -76.5, 1.2, k.y, 0xffc08a, 11]); // so that the iron of the proof press shows its edges
  // Far out on the open side, in the ink before the outer wall: a dark screen of pointed arches, for whoever looks that way
  const was = k.layer; k.layer = 'surrounds'; const Q = rig(k, [173.5, 2], PI / 2), W = 9.4; for (let i = 0; i <= 8; i++) { const x = (i - 4) * W; k.box(Q.q(x, 0), 1.7, 2.2, -6, 44, WALL, Q.a); k.lathe(Q.q(x, 1.2), -5, [[0.55, 0], [0.5, 15.4], [0.8, 16], [0.8, 16.4], [0.4, 16.8], [0.36, 32], [0.7, 33]], STONE, { n: 9 }); if (i === 8) continue; const m = x + W / 2; for (const [y0, y1, top] of [[10, 15, 17.4], [27, 32.4, 38]]) { over(k, Q, pointed(W / 2 - 0.8, y0, y1).map(([u, v]) => [m + u, v]), top, 1.4, 0, WALL, 0.5); k.box(Q.q(m, 0.3), W, 1.6, top, 0.6, TRIM, Q.a); } k.box(Q.q(m, -0.7), 0.4, 0.5, -5, 17, STONE, Q.a); k.box(Q.q(m, -0.7), 0.34, 0.4, 18, 14, STONE, Q.a); k.box(Q.q(m, -1.6), W, 0.3, -5, 44, DARK, Q.a); if (i % 2) k.box(Q.q(m, -1.2), W * 0.7, 0.5, 18.4, 7.4, ['walnut', INK.umber], Q.a); } k.layer = was;
  // long struck banners before the piers, and bowls of candles between them
  for (const [t, y, h] of [[-90, 18.6, 11], [-60, 19, 11.6], [-30, 18.6, 11], [0, 19.2, 12], [30, 18.4, 10.6], [60, 18.8, 11.6], [105, 18.6, 11]]) { const Q = rig(k, [o[0] + 42.4 * sin(t * RAD), o[1] - 42.4 * cos(t * RAD)], t * RAD); for (const s of S2) Q.bar([s * 1.1, 19.9, -0.2], [s * 1.1, 19.9, 1.9], 0.2, 0.24, IRON); broadsheet(Q, 0, 1.8, 19.9, y, 3.1, h, t % 60 ? 'print' : 'struck', 0.25); k.lathe(Q.q(0, 1.95), y - 0.62, [[0, 0], [0.3, 0.02], [0.3, 0.1], [0, 0.14]], RED, { n: 9 }); }
  for (const t of [-75, -45, -15, 15, 45, 75]) { const Q = rig(k, [o[0] + 42.4 * sin(t * RAD), o[1] - 42.4 * cos(t * RAD)], t * RAD); Q.bar([0, 17.4, 0], [0, 17.4, 4.4], 0.24, 0.34, IRON); Q.bar([0, 15.2, 0.3], [0, 17.2, 3.2], 0.14, 0.18, IRON); chain(Q, [0, 17.2, 4.3], [0, 11.8, 4.3], { s: 0.36 }); bowl(Q, 0, 4.3, 10.4, 1.05); }
}
