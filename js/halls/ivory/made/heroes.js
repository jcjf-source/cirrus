// The things a level is known by: the throne, its canopy, the mended doors.
import { C, signs } from '../stone.js';
import * as grey from '../regalia.js';
import { INK } from './materials.js';
import { arcs, c, quad } from './parts.js';
import { WORKS } from './made.js';
import { add, angle, at, len, lerp, pick } from './bench.js';

const { min, max, round, cos, sin, PI, abs } = Math, TAU = 2 * PI, S = signs;
const BONE = c('figure', 'ivory', 1.35), OLD = c('figure', 'ivory', 1.12), GOLD = c('metal', 'gold'), PALE = c('carved', 'pale'), STONE = c('carved');
// steps with a rounded nose, as wide as the plan has them, and the carpet that comes down over them
WORKS.throne = (k, p, a = 0, s = 1, y = 0) => {
  const Y = (h) => y + h * s, P = (u, h, v = 0) => { const q = at(p, a, u * s, v * s); return [q[0], k.y + Y(h), q[1]]; };
  for (let i = 0; i < 6; i++) { const w = 10.86 - i * 0.88, d = 6.62 - i * 0.64; k.box(p, w * s, d * s, Y(i * 0.25), 0.2 * s, C.stone, a); k.box(p, (w + 0.08) * s, (d + 0.08) * s, Y(i * 0.25 + 0.19), 0.062 * s, C.ash, a); }
  const down = []; for (let i = 5; i >= 0; i--) { const d = (6.62 - i * 0.64) / 2 + 0.05, top = (i + 1) * 0.25; down.push([at(p, a, 0, (d - 0.62) * s), a + PI / 2, k.y + Y(top) + 0.005], [at(p, a, 0, d * s), a + PI / 2, k.y + Y(top) + 0.005]); } down.push([at(p, a, 0, 3.4 * s), a + PI / 2, k.y + y + 0.01]); k.cloth(down, 3 * s, { torn: 0.4, tone: 1.1 });
  // the seat: a block of bone plates, a cushion, and a tall back
  const T = 1.5; k.box(at(p, a, 0, -0.1 * s), 3.5 * s, 2.5 * s, Y(T), 0.3 * s, C.bone, a); k.box(at(p, a, 0, -0.1 * s), 3 * s, 2.1 * s, Y(T + 0.3), 1.2 * s, C.slate, a); for (const u of S) for (let i = 0; i < 5; i++) k.tube([P(u * 1.5, T + 0.25, 1.05 - i * 0.55), P(u * 1.72, T + 0.8, 1.1 - i * 0.55), P(u * 1.48, T + 1.5, 1.0 - i * 0.55)], (t) => s * (0.14 - 0.06 * t), BONE, { n: 7 }); for (let i = -3; i <= 3; i++) k.tube([P(i * 0.46, T + 0.25, 1.1), P(i * 0.5, T + 0.8, 1.26), P(i * 0.42, T + 1.5, 1.08)], (t) => s * (0.13 - 0.05 * t), BONE, { n: 7 });
  k.sheet(Array.from({ length: 7 }, (_, i) => { const v = i / 6; return Array.from({ length: 9 }, (_, j) => { const u = j / 8 - 0.5; return P(u * 3, T + 1.5 + 0.34 * (1 - abs(u * 2) ** 4) * (1 - abs(v * 2 - 1) ** 4), -1.1 + v * 2.2); }); }), c('cloth', 'velvet', 1.2));
  k.box(at(p, a, 0, -1.3 * s), 2.5 * s, 0.5 * s, Y(T + 1.4), 4.6 * s, C.bone, a); k.box(at(p, a, 0, -1.02 * s), 1.9 * s, 0.14 * s, Y(T + 1.9), 3.7 * s, C.velvet, a); for (const u of S) k.tube([P(u * 1.05, T + 1.6, -0.98), P(u * 1.12, T + 3.8, -0.98), P(u * 0.7, T + 5.8, -1), P(0, T + 6.6, -1.05)], 0.07 * s, GOLD, { n: 6 });
  // arms that end in a claw
  for (const u of S) { k.tube([P(u * 1.7, T + 2.9, -1.2), P(u * 1.86, T + 2.72, 0), P(u * 1.8, T + 2.6, 1.1), P(u * 1.72, T + 2.3, 1.5)], (t) => s * (0.24 - 0.05 * t), BONE, { n: 9 }); k.tube([P(u * 1.76, T + 2.6, 0.95), P(u * 1.95, T + 1.9, 1.05), P(u * 1.7, T + 0.9, 1.0), P(u * 1.9, T + 0.1, 1.25)], (t) => s * (0.2 - 0.04 * sin(t * PI)), BONE, { n: 8 }); for (let i = -1; i <= 1; i++) k.tube([P(u * 1.72 + i * 0.12, T + 2.44, 1.4), P(u * 1.72 + i * 0.17, T + 2.42, 1.68), P(u * 1.72 + i * 0.18, T + 2.14, 1.8)], (t) => s * (0.085 * (1 - t) + 0.012), BONE, { n: 6 }); }
  // the fan: antlers of ivory that rise from behind the shoulders, bow outwards and turn their points in
  for (const u of S) for (let i = 0; i < 8; i++) {
    const f = i / 7, t0 = 1.5 - 1.3 * f, root = [1.35 - f * 1.1, T + 2.2 + 3.6 * f], l = 4.4 + 1.9 * sin(f * PI * 0.8) + 0.5 * pick(i, u), n = 9, L = [root]; let e = t0 + 0.35; for (let j = 0; j < n; j++) { const v = j / n; e += (-0.62 + 0.55 * f) * (v < 0.55 ? 1 : -1.1) * 0.32; const q = L.at(-1); L.push([q[0] + sin(e) * (l / n), q[1] + cos(e) * (l / n)]); }
    const z = -1.45 - 0.16 * (i % 2) - 0.1 * f, W = (q, j) => P(u * q[0], q[1], z + 0.5 * sin((j / n) * PI * 0.9)), R = (0.36 - 0.09 * f) * s; k.tube(L.map(W), (t) => R * (1 - t) ** 0.72 + 0.012, i % 3 ? BONE : OLD, { n: 9 });
    for (const [j, d, g] of [[3, 1, 0.95], [5, -1, 0.8], [7, 1, 0.55]]) { const q = L[j], q2 = L[j + 1], h = Math.atan2(q2[0] - q[0], q2[1] - q[1]) + d * 0.72, m = g * (0.8 + 0.5 * pick(i, j)); const B = [q]; let e2 = h; for (let i2 = 0; i2 < 5; i2++) { const v = B.at(-1); B.push([v[0] + sin(e2) * m * 0.25, v[1] + cos(e2) * m * 0.25]); e2 -= d * 0.2; } k.tube(B.map((v) => W(v, j)), (t) => R * 0.62 * (1 - j / n) ** 0.5 * (1 - t) ** 0.8 + 0.006, i % 3 ? BONE : OLD, { n: 7, cap: false }); }
    k.lump(W(L[0], 0), [0.3 * s, 0.3 * s, 0.22 * s], i, GOLD, { detail: 2, base: -2 });
  }
  k.tube([P(0, T + 5.6, -1.4), P(0, T + 8.4, -1.35), P(0, T + 11.3, -1.2)], (t) => s * (0.3 * (1 - t) + 0.015), BONE, { n: 9 }); for (const r of [1.05, 1.32]) k.tube(Array.from({ length: 28 }, (_, i) => { const t = (i / 28) * TAU; return P(cos(t) * r, T + 7 + sin(t) * r, -1.05); }), 0.07 * s, GOLD, { n: 6, closed: true }); for (let i = 0; i < 16; i++) { const t = (i / 16) * TAU; k.tube([P(cos(t) * 1.35, T + 7 + sin(t) * 1.35, -1.05), P(cos(t) * (i % 2 ? 1.75 : 2.15), T + 7 + sin(t) * (i % 2 ? 1.75 : 2.15), -1.0)], (q) => s * (0.075 * (1 - q) + 0.008), GOLD, { n: 5 }); }
};
// a gable over an arch: raking mouldings with leaves up their backs, a pierced trefoil, and a finial
export function gable(k, p, a, half, y, h, d = 0.7) { for (const s of S) { k.trace(p, a, [[s * half, y], [0, y + h]], 0.5, d, STONE); k.trace(p, a, [[s * (half + 0.2), y + 0.1], [0, y + h + 0.36]], 0.22, d + 0.3, PALE); const n = max(3, round((half + h) / 1.5)); for (let i = 1; i < n; i++) { const t = i / n, u = s * half * (1 - t), v = y + h * t + 0.4; k.tube([k.up(p, a, u, v - 0.1), k.up(p, a, u + s * 0.26, v + 0.24), k.up(p, a, u + s * 0.16, v + 0.52)], (e) => 0.17 * (1 - 0.6 * e), PALE, { n: 6 }); } } WORKS.spike(k, p, y + h - 0.1, h * 0.42, 0.62, a); const r = min(half, h) * 0.24, cy = y + h * 0.42; for (let i = 0; i < 3; i++) { const t = (i / 3) * TAU + PI / 2; k.tube(Array.from({ length: 14 }, (_, j) => { const e = (j / 14) * TAU; return k.up(p, a, cos(t) * r * 0.62 + cos(e) * r * 0.55, cy + sin(t) * r * 0.62 + sin(e) * r * 0.55); }), 0.1, STONE, { n: 5, closed: true }); } }
WORKS.canopy = (k, p, a = 0, span = 20, { spring = 10, rise = 8, w = 3.42, flags = true, back = true } = {}) => {
  const l = at(p, a, -span / 2), r = at(p, a, span / 2); for (const u of S) { const q = at(p, a, (u * span) / 2); WORKS.post(k, q, a, spring, w); if (flags) WORKS.banner(k, at(q, a, 0, w * 0.52), a, spring - 0.5, spring * 0.72, w * 0.74); k.box(q, w * 0.92, w * 0.92, spring, rise * 0.5, C.stone, a); k.box(q, w * 1.02, w * 1.02, spring + rise * 0.5, 0.35, C.ash, a); for (const e of [0, 1, 2, 3]) blindPanel(k, at(q, a + (e * PI) / 2, 0, w * 0.47), a + (e * PI) / 2, w * 0.26, spring + 0.5, rise * 0.42); WORKS.spike(k, q, spring + rise * 0.5 + 0.3, rise * 0.95, w * 0.66, a); }
  if (back) { k.box(p, span, w * 0.42, 0, spring, C.stone, a); k.section(p, a, [[-span / 2, spring - 0.05], [span / 2, spring - 0.05], [0, spring + rise]], w * 0.42, C.stone); const n = max(3, round(span / 2.6)); for (let i = 0; i < n; i++) blindPanel(k, at(p, a, ((i + 0.5) / n - 0.5) * (span - w), w * 0.21), a, ((span - w) / n) * 0.4, 1.2, spring - 2); }
  WORKS.lancet(k, l, r, spring, rise, w * 0.42, w * 0.86); gable(k, p, a, span / 2 - w * 0.42, spring + rise * 0.42, rise * 0.95 + 1.6, w * 0.5);
};
// a blind pointed panel let into a wall
export function blindPanel(k, p, a, half, y, h) { const rise = min(h * 0.4, half * 1.7), pt = arcs(half, rise, y + h - rise, 0), L = [[-half, y], ...Array.from({ length: 5 }, (_, j) => pt(-1, j / 4, 0)), ...Array.from({ length: 4 }, (_, j) => pt(1, 1 - (j + 1) / 4, 0)), [half, y]]; k.polygon(L.map(([u, v]) => k.up(p, a, u, v, 0.02)).reverse(), c('slate', 'slate', 0.8)); k.trace(p, a, L, half * 0.22, 0.16, STONE, 0.07); }
void INK; void arcs; void quad; void add; void angle; void len; void lerp;
