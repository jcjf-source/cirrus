// The things a level is known by: the throne, its canopy, the mended doors.
import { C, signs } from '../stone.js';
import * as grey from '../regalia.js';
import { INK } from './materials.js';
import { arcs, c, quad } from './parts.js';
import { WORKS } from './made.js';
import { add, angle, at, len, lerp, pick, polar } from './bench.js';

const { floor, min, max, round, cos, sin, PI, abs, sign } = Math, TAU = 2 * PI, S = signs;
const BONE = c('figure', 'ivory', 1.35), OLD = c('figure', 'ivory', 1.12), GOLD = c('metal', 'gold'), PALE = c('carved', 'pale'), STONE = c('carved'), IRON = c('metal', 'iron');
// steps with a rounded nose, as wide as the plan has them, and the carpet that comes down over them
WORKS.throne = (k, p, a = 0, s = 1, y = 0) => {
  // candles on both sides of the steps, and their light on the ivory
  for (const u of S) for (let i = 0; i < 9; i++) { const q = at(p, a, u * (5.9 + 0.75 * (i % 3) + 0.2 * pick(i, u)) * s, (1.6 - 0.62 * floor(i / 3)) * s), h = 0.5 + 1.1 * pick(i, u, p[0]), r = 0.11 + 0.06 * pick(u, i); if (k.c.lay.shapeOf(...q) !== k.part) continue; k.lathe(q, y, [[r * 1.7, 0], [r, 0.12], [r * 0.95, h], [0.001, h - 0.03]], c('figure', 'wax'), { n: 9 }); if (k.layer !== 'surrounds') k.c.flames.push([q[0], k.y + y + h, q[1], 0.3]); }
  for (const u of S) { const q = at(p, a, u * 4.6 * s, 2.4 * s); k.c.fires.push([q[0], k.y + y + 3.2 * s, q[1], 0.6, 9]); }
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
  for (const u of S) for (let i = 0; i < 6; i++) {
    const f = i / 5, t0 = 1.5 - 1.3 * f, root = [1.35 - f * 1.1, T + 2.2 + 3.6 * f], l = 5.2 + 2.4 * sin(f * PI * 0.8) + 0.5 * pick(i, u), n = 9, L = [root]; let e = t0 + 0.35; for (let j = 0; j < n; j++) { const v = j / n; e += (-0.62 + 0.55 * f) * (v < 0.55 ? 1 : -1.1) * 0.32; const q = L.at(-1); L.push([q[0] + sin(e) * (l / n), q[1] + cos(e) * (l / n)]); }
    const z = -1.45 - 0.16 * (i % 2) - 0.1 * f, W = (q, j) => P(u * q[0], q[1], z + 0.5 * sin((j / n) * PI * 0.9)), R = (0.6 - 0.16 * f) * s; k.tube(L.map(W), (t) => R * (1 - t) ** 0.72 + 0.012, i % 2 ? BONE : OLD, { n: 9 });
    for (const [j, d, g] of [[3, 1, 0.95], [5, -1, 0.8], [7, 1, 0.55]]) { const q = L[j], q2 = L[j + 1], h = Math.atan2(q2[0] - q[0], q2[1] - q[1]) + d * 0.72, m = g * (0.8 + 0.5 * pick(i, j)); const B = [q]; let e2 = h; for (let i2 = 0; i2 < 5; i2++) { const v = B.at(-1); B.push([v[0] + sin(e2) * m * 0.25, v[1] + cos(e2) * m * 0.25]); e2 -= d * 0.2; } k.tube(B.map((v) => W(v, j)), (t) => R * 0.62 * (1 - j / n) ** 0.5 * (1 - t) ** 0.8 + 0.006, i % 2 ? BONE : OLD, { n: 7, cap: false }); }
    k.lump(W(L[0], 0), [0.3 * s, 0.3 * s, 0.22 * s], i, GOLD, { detail: 2, base: -2 });
  }
  k.tube([P(0, T + 5.6, -1.4), P(0, T + 8.4, -1.35), P(0, T + 11.3, -1.2)], (t) => s * (0.3 * (1 - t) + 0.015), BONE, { n: 9 }); for (const r of [1.05, 1.32]) k.tube(Array.from({ length: 28 }, (_, i) => { const t = (i / 28) * TAU; return P(cos(t) * r, T + 7 + sin(t) * r, -1.05); }), 0.07 * s, GOLD, { n: 6, closed: true }); for (let i = 0; i < 16; i++) { const t = (i / 16) * TAU; k.tube([P(cos(t) * 1.35, T + 7 + sin(t) * 1.35, -1.05), P(cos(t) * (i % 2 ? 1.75 : 2.15), T + 7 + sin(t) * (i % 2 ? 1.75 : 2.15), -1.0)], (q) => s * (0.075 * (1 - q) + 0.008), GOLD, { n: 5 }); }
};
// a gable over an arch: raking mouldings with leaves up their backs, a pierced trefoil, and a finial
export function gable(k, p, a, half, y, h, d = 0.7, over) {
  if (over) { const [H, sp, ri] = over, pt = arcs(H, ri, sp, 0.6), under = (u) => { let b = sp; for (let i = 0; i <= 24; i++) { const [e, v] = pt(1, i / 24, 0.6); if (e >= abs(u)) b = v; } return b; }, n = max(3, round(half / 0.95)); for (let i = -n + 1; i < n; i++) { const u = (i / n) * half, lo = under(u), hi = y + h * (1 - abs(u) / half) - 0.2; if (hi - lo < 0.5) continue; k.trace(p, a, [[u, lo - 0.3], [u, hi]], 0.2, d * 0.5, PALE); } for (const s of S) { const L = Array.from({ length: 9 }, (_, i) => { const u = s * half * 0.96 * (1 - i / 8), lo = under(u) - 0.2, hi = y + h * (1 - abs(u) / half); return [k.up(p, a, u, min(lo, hi), 0), k.up(p, a, u, hi, 0)]; }); for (const z of S) { const e = z * 0.1, R = L.map((r) => r.map(([X, Y, Z]) => [X - sin(a) * e, Y, Z + cos(a) * e])); k.sheet(R, c('wall'), { flip: s * z > 0 }); } } }
  for (const s of S) { k.trace(p, a, [[s * half, y], [0, y + h]], 0.5, d, STONE); k.trace(p, a, [[s * (half + 0.2), y + 0.1], [0, y + h + 0.36]], 0.22, d + 0.3, PALE); const n = max(3, round((half + h) / 1.5)); for (let i = 1; i < n; i++) { const t = i / n, u = s * half * (1 - t), v = y + h * t + 0.4; k.tube([k.up(p, a, u, v - 0.1), k.up(p, a, u + s * 0.26, v + 0.24), k.up(p, a, u + s * 0.16, v + 0.52)], (e) => 0.17 * (1 - 0.6 * e), PALE, { n: 6 }); } } WORKS.spike(k, p, y + h - 0.1, h * 0.42, 0.62, a); const r = min(half, h) * 0.24, cy = y + h * 0.42; for (let i = 0; i < 3; i++) { const t = (i / 3) * TAU + PI / 2; k.tube(Array.from({ length: 14 }, (_, j) => { const e = (j / 14) * TAU; return k.up(p, a, cos(t) * r * 0.62 + cos(e) * r * 0.55, cy + sin(t) * r * 0.62 + sin(e) * r * 0.55); }), 0.1, STONE, { n: 5, closed: true }); } }
WORKS.canopy = (k, p, a = 0, span = 20, { spring = 10, rise = 8, w = 3.42, flags = true, back = true } = {}) => {
  const l = at(p, a, -span / 2), r = at(p, a, span / 2); for (const u of S) { const q = at(p, a, (u * span) / 2); WORKS.post(k, q, a, spring, w); if (flags) WORKS.banner(k, at(q, a, 0, w * 0.52), a, spring - 0.5, spring * 0.72, w * 0.74); k.box(q, w * 0.92, w * 0.92, spring, rise * 0.5, C.stone, a); k.box(q, w * 1.02, w * 1.02, spring + rise * 0.5, 0.35, C.ash, a); for (const e of [0, 1, 2, 3]) blindPanel(k, at(q, a + (e * PI) / 2, 0, w * 0.47), a + (e * PI) / 2, w * 0.26, spring + 0.5, rise * 0.42); WORKS.spike(k, q, spring + rise * 0.5 + 0.3, rise * 0.95, w * 0.66, a); }
  if (back) { k.box(p, span, w * 0.42, 0, spring, C.stone, a); k.section(p, a, [[-span / 2, spring - 0.05], [span / 2, spring - 0.05], [0, spring + rise]], w * 0.42, C.stone); const n = max(3, round(span / 2.6)); for (let i = 0; i < n; i++) blindPanel(k, at(p, a, ((i + 0.5) / n - 0.5) * (span - w), w * 0.21), a, ((span - w) / n) * 0.4, 1.2, spring - 2); }
  WORKS.arc(k, l, r, spring, rise, w * 0.42, w * 0.86); gable(k, p, a, span / 2 - w * 0.42, spring + rise * 0.42, rise * 0.95 + 1.6, w * 0.5, [span / 2, spring, rise]);
};
// Behind the veil: a great arch hung with a red curtain, and before it the white marble front of a throne with nobody in it
WORKS.shrine = (k, o, r, deg) => {
  const L = polar(o, r, -deg), R = polar(o, r, deg); let l = L, q = R; { const a = angle(l, q), m = lerp(l, q, 0.5); if (len(at(m, a, 0, 1), o) > len(m, o)) [l, q] = [R, L]; }
  const a = angle(l, q), half = len(l, q) / 2 + 0.7, m = at(lerp(l, q, 0.5), a, 0, -1.6), A = at(m, a, -half), B = at(m, a, half), top = 13.4, rise = 8.4;
  k.box(at(m, a, 0, -3), half * 2, 1, -6, 19, C.stone, a); for (const s of S) { WORKS.post(k, at(m, a, s * half), a, top, 2, 0); WORKS.banner(k, at(m, a, s * half, 1.06), a, 11.6, 8.4, 1.6); WORKS.spike(k, at(m, a, s * half), top + 0.5, 9.5, 1.7, a); }
  WORKS.arc(k, A, B, top, rise, 1.1, 1.8); gable(k, m, a, half - 0.4, top + 3.4, 10.4, 1.2, [half, top, rise]);
  veil(k, m, a, half - 0.35, top, rise - 0.2); tabernacle(k, at(polar(o, r, 0), a, 0, 0), a); for (const s of S) k.c.fires.push([...k.up(m, a, s * half * 0.62, 12.6, 3.6), 0.28, 11]);
};
// The curtain hangs from the arch. Behind, it falls straight; in front, each half is drawn aside and tied to its pier
function veil(k, p, a, H, y, rise) {
  const pt = arcs(H, rise, y, 0), W = H + 0.8, wide = arcs(W, rise + 0.9, y, 0), n = 44, rows = 14, up = (u) => { let b = y; for (let i = 0; i <= 40; i++) { const [e, v] = wide(1, i / 40, 0); if (e >= abs(u)) b = v; } return b; }, red = (t) => c('cloth', 'velvet', t);
  k.sheet(Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: n * 2 + 1 }, (_, i) => { const u = (i / n - 1) * W, t = j / rows, h = up(u); return k.up(p, a, u, h + (7 - h) * t, -2.15 + (0.1 + 0.2 * t) * sin(u * 5.2 + 0.7 * sin(u * 1.7))); })), red(0.8), { both: true });
  for (const s of S) {
    k.sheet(Array.from({ length: 19 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => {
      const f = i / n, t = j / 18, [eu, ev] = pt(1, 1 - f, 0), tie = [H - 1.9 + 1.1 * f, 12.1 + 0.5 * f], end = [H - 2.4 + 1.9 * f, 10.75]; let u, v;
      if (t < 0.75) { const e = t / 0.75, sag = [eu * 0.55 + tie[0] * 0.45, tie[1] + (ev - tie[1]) * 0.22], w = (1 - e) * (1 - e), x = 2 * e * (1 - e); u = w * eu + x * sag[0] + e * e * tie[0]; v = w * ev + x * sag[1] + e * e * tie[1]; } else { const e = (t - 0.75) / 0.25; u = tie[0] + (end[0] - tie[0]) * e; v = tie[1] + (end[1] - tie[1]) * e; }
      return k.up(p, a, s * u, v, -0.75 + 0.24 * sin(f * 46) * (0.35 + 0.65 * abs(t - 0.75) / 0.75));
    })), red(1.25), { both: true });
    k.tube(Array.from({ length: 14 }, (_, i) => { const t = (i / 14) * TAU; return k.up(p, a, s * (H - 1.35 + 0.72 * cos(t)), 12.35 + 0.12 * cos(t), -0.75 + 0.34 * sin(t)); }), 0.1, GOLD, { n: 6, closed: true });
  }
}
const PURE = c('inset', 'marble', 1.12), HONED = c('inset', 'marble', 0.94), SHADE = c('inset', 'marble', 0.5), BACK = c('inset', 'marble', 0.66);
function tabernacle(k, p, a) {
  const P = (u, h, v = 0) => k.up(p, a, u, h, v), T = 1.2, trace = (L, w, d, col, v = 0) => k.trace(p, a, L, w, d, col, v), box = (u, v, w, d, y, h, col = PURE) => k.box(at(p, a, u, v), w, d, y, h, col, a);
  // three steps of one white stone
  for (let i = 0; i < 3; i++) { box(0, -0.18 * i, 11.1 - 0.7 * i, 4.2 - 0.36 * i, i * 0.4, 0.33, HONED); box(0, -0.18 * i, 11.18 - 0.7 * i, 4.28 - 0.36 * i, i * 0.4 + 0.32, 0.08); }
  // the back of the niche, its canted sides, and the seat
  const H = 3.05, spring = 7.9, up = 4.3, pt = arcs(H, up, spring, 0), arch = [...Array.from({ length: 13 }, (_, i) => pt(-1, i / 12, 0)), ...Array.from({ length: 12 }, (_, i) => pt(1, 1 - (i + 1) / 12, 0))], hood = (z, f) => arch.map(([u, h]) => P(u * f, spring + (h - spring) * f, z));
  // no shadow of the gable falls across the niche: it broke the plain marble like a crack
  const layer = k.layer; k.layer = 'niche';
  k.polygon([P(-2.3, T, -1.25), P(2.3, T, -1.25), P(2.3, spring, -1.25), ...arch.slice().reverse().map(([u, h]) => P(u * 0.754, spring + (h - spring) * 0.754, -1.25)), P(-2.3, spring, -1.25)], BACK);
  for (const s of S) k.sheet([[P(s * 2.3, T, -1.25), P(s * H, T, 0.75)], [P(s * 2.3, spring, -1.25), P(s * H, spring, 0.75)]], SHADE, { both: true });
  k.sheet([hood(-1.25, 0.754), hood(0.75, 1)], SHADE, { both: true });
  k.layer = layer;
  box(0, -0.35, 3.9, 1.7, T, 0.95, HONED); box(0, -0.3, 4.1, 1.85, T + 0.95, 0.16); box(0, -0.3, 2.9, 1.4, T + 1.11, 0.16, c('cloth', 'velvet', 1.3)); for (let i = -2; i <= 2; i++) blindPanel(k, at(p, a, i * 0.76, 0.5), a, 0.26, T + 0.1, 0.75);
  for (const s of S) { k.tube([P(s * 1.95, T + 1.1, 0.5), P(s * 1.95, T + 1.95, 0.55), P(s * 1.95, T + 2.15, 0.2), P(s * 1.95, T + 2.3, -0.5), P(s * 1.95, T + 2.9, -1.1)], 0.17, PURE, { n: 9 }); k.lump(P(s * 1.95, T + 1.98, 0.6), [0.24, 0.24, 0.24], 5, GOLD, { detail: 2, base: -2 }); }
  // a gilded sun where a crowned head would be, and the empty hook
  for (const f of [1, 1.22]) k.tube(Array.from({ length: 30 }, (_, i) => { const t = (i / 30) * TAU; return P(cos(t) * 1.05 * f, 7.1 + sin(t) * 1.05 * f, -1.2); }), 0.04, GOLD, { n: 5, closed: true });
  for (let i = 0; i < 18; i++) { const t = (i / 18) * TAU, l = i % 2 ? 1.62 : 1.95; if (sin(t) < -0.5) continue; k.tube([P(cos(t) * 1.28, 7.1 + sin(t) * 1.28, -1.2), P(cos(t) * l, 7.1 + sin(t) * l, -1.18)], (e) => 0.06 * (1 - e) + 0.01, GOLD, { n: 5 }); }
  k.tube([P(0, 8.6, -1.25), P(0, 8.62, -0.5), P(0, 8.2, -0.25), P(0, 8.0, -0.45), P(0, 8.15, -0.62)], 0.07, IRON, { n: 7 });
  // the arch: three mouldings, and cusps like lace along its edge
  const full = [[-H, T], ...arch, [H, T]]; for (const [f, w, z, col] of [[0, 0.2, 0.85, PURE], [0.24, 0.24, 1.0, HONED], [0.52, 0.2, 1.16, PURE]]) trace(full.map(([u, h]) => [u + sign(u) * f * (h > spring ? min(1, abs(u) / 1.2) : 1), h + (h > spring ? f * (1 - abs(u) / H) * 1.4 : 0)]), w, 0.34, col, z);
  const inward = ([u, h], d) => { const e = Math.hypot(u, spring + 0.6 - h); return [u - (u / e) * d, h + ((spring + 0.6 - h) / e) * d]; }; for (let i = 0; i + 3 < arch.length; i += 3) { const C1 = Array.from({ length: 11 }, (_, j) => { const t = j / 10, g = t * 3, n = min(2, floor(g)); return inward(lerp(arch[i + n], arch[i + n + 1], g - n), 0.12 + 0.62 * (1 - sin(t * PI)) ** 1.3); }); k.sheet([C1.map(([u, h]) => P(u, h, 0.85)), Array.from({ length: 11 }, (_, j) => { const g = (j / 10) * 3, n = min(2, floor(g)), q = lerp(arch[i + n], arch[i + n + 1], g - n); return P(q[0], q[1], 0.85); })], HONED, { both: true }); k.tube(C1.map(([u, h]) => P(u, h, 0.88)), 0.085, PURE, { n: 6 }); if (i) k.lump(P(...inward(arch[i], 0.78), 0.88), [0.14, 0.14, 0.14], i, GOLD, { detail: 2, base: -2 }); }
  // the gable, solid down to the arch, with leaves up its back and a gilded rose
  const G = 4.15, y0 = 9.3, y1 = 17.2, under = (u) => { let b = spring; for (const [e, h] of arch) if (abs(e) >= abs(u) - 1e-6) b = max(b, abs(e) < abs(u) + 0.4 ? h : b); return b; }, N = 24, edge = (u) => y0 + (y1 - y0) * (1 - abs(u) / G);
  for (const z of [0.72, -1.45]) k.sheet([Array.from({ length: N + 1 }, (_, i) => { const u = (i / N * 2 - 1) * G; return P(u, abs(u) > H ? spring - 0.2 : under(u), z); }), Array.from({ length: N + 1 }, (_, i) => { const u = (i / N * 2 - 1) * G; return P(u, edge(u), z); })], HONED, { both: true });
  for (const s of S) { trace([[s * (G + 0.1), y0 - 0.1], [0, y1 + 0.1]], 0.36, 1.1, PURE, 0.5); trace([[s * (G + 0.34), y0], [0, y1 + 0.5]], 0.16, 1.4, HONED, 0.5); trace([[s * (G - 0.75), y0 + 0.55], [0, y1 - 1.35]], 0.08, 0.1, GOLD, 0.76); for (let i = 1; i < 9; i++) { const t = i / 9, u = s * G * (1 - t), h = y0 + (y1 - y0) * t + 0.42; k.tube([P(u, h - 0.1, 0.6), P(u + s * 0.34, h + 0.22, 0.75), P(u + s * 0.3, h + 0.56, 0.62), P(u + s * 0.08, h + 0.5, 0.55)], (e) => 0.17 * (1 - 0.6 * e), PURE, { n: 7 }); } }
  for (const [R, w, col] of [[1.0, 0.13, PURE], [0.82, 0.05, GOLD]]) k.tube(Array.from({ length: 32 }, (_, i) => { const t = (i / 32) * TAU; return P(cos(t) * R, 13.6 + sin(t) * R, 0.8); }), w, col, { n: 7, closed: true }); for (let i = 0; i < 4; i++) { const t = (i / 4) * TAU + PI / 4; k.tube(Array.from({ length: 16 }, (_, j) => { const e = (j / 16) * TAU; return P(cos(t) * 0.42 + cos(e) * 0.34, 13.6 + sin(t) * 0.42 + sin(e) * 0.34, 0.8); }), 0.065, PURE, { n: 6, closed: true }); }
  k.tube([P(0, y1 + 0.3, 0.5), P(0, y1 + 2.4, 0.5)], (t) => 0.2 - 0.08 * t, PURE, { n: 8 }); for (const [u, h] of [[0.62, 1.45], [-0.62, 1.45], [0, 2.4]]) k.lump(P(u, y1 + h, 0.5), [0.24, 0.24, 0.2], 7, PURE, { detail: 2, base: -2 }); k.tube([P(-0.6, y1 + 1.45, 0.5), P(0.6, y1 + 1.45, 0.5)], 0.13, PURE, { n: 7 });
  // piers with panels and pinnacles, the outer pair lower
  for (const s of S) for (const [u, z, w, h, e] of [[3.95, 0.55, 1.05, 9.6, 6.6], [5.02, 0, 0.85, 7.1, 5]]) {
    const q = at(p, a, s * u, z); k.box(q, w * 1.3, w * 1.3, T, 0.5, HONED, a); k.box(q, w * 1.16, w * 1.16, T + 0.5, 0.2, PURE, a); k.box(q, w, w, T + 0.7, h - T - 0.7, HONED, a); for (const f of [0.38, 0.72]) k.box(q, w * 1.14, w * 1.14, T + (h - T) * f, 0.16, PURE, a); k.box(q, w * 1.28, w * 1.28, h, 0.26, PURE, a);
    for (const x of S) k.tube([k.up(q, a, x * w * 0.46, T + 0.7, w * 0.5), k.up(q, a, x * w * 0.46, h, w * 0.5)], 0.09, PURE, { n: 7 }); for (const f of [0.1, 0.42, 0.76]) { const y = T + (h - T) * f + 0.25, l = (h - T) * 0.2; trace([[s * u - 0.22 * w, y], [s * u - 0.22 * w, y + l * 0.65], [s * u, y + l], [s * u + 0.22 * w, y + l * 0.65], [s * u + 0.22 * w, y]], 0.07, 0.12, PURE, z + w * 0.5); }
    const Y = h + 0.26; k.box(q, w * 0.78, w * 0.78, Y, e * 0.24, HONED, a); for (let i = 0; i < 4; i++) { const t = a + (i * PI) / 2, f = at(q, t, 0, w * 0.4); k.trace(f, t, [[-w * 0.44, Y + e * 0.2], [0, Y + e * 0.38], [w * 0.44, Y + e * 0.2]], 0.11, 0.16, PURE); }
    k.lathe(q, Y + e * 0.24, [[w * 0.42, 0], [w * 0.05, e * 0.7], [w * 0.05, e * 0.72], [w * 0.16, e * 0.76], [0.001, e * 0.82]], PURE, { n: 4, a: a + PI / 4 }); for (let i = 1; i < 5; i++) for (let g = 0; g < 4; g++) { const t = i / 5.5, R = w * 0.44 * (1 - t), d = g * PI / 2 + PI / 4; k.lump(k.up(q, a, cos(d) * R, Y + e * (0.24 + 0.7 * t), sin(d) * R), [0.11, 0.13, 0.11], i + g, PURE, { detail: 1, base: -2 }); }
  }
  // candles on the steps, and their light on the marble
  for (const s of S) for (let i = 0; i < 8; i++) { const u = s * (2.9 + 0.36 * i), v = i % 2 ? 1.88 : 1.5, y = i % 2 ? 0.4 : 0.8, h = 0.35 + 0.75 * pick(i, s, 3), g = 0.09 + 0.05 * pick(s, i), q = at(p, a, u, v); k.lathe(q, y, [[g * 1.7, 0], [g, 0.1], [g * 0.95, h], [0.001, h - 0.03]], c('figure', 'wax'), { n: 9 }); k.c.flames.push([q[0], k.y + y + h, q[1], 0.28]); }
  k.c.fires.push([...P(0, 3.4, 3.6), 0.24, 7], [...P(-3.6, 2.4, 3.8), 0.18, 6], [...P(3.6, 2.4, 3.8), 0.18, 6], [...P(0, 13, 6), 0.3, 10]);
}
// a blind pointed panel let into a wall
export function blindPanel(k, p, a, half, y, h) { const rise = min(h * 0.4, half * 1.7), pt = arcs(half, rise, y + h - rise, 0), L = [[-half, y], ...Array.from({ length: 5 }, (_, j) => pt(-1, j / 4, 0)), ...Array.from({ length: 4 }, (_, j) => pt(1, 1 - (j + 1) / 4, 0)), [half, y]]; k.polygon(L.map(([u, v]) => k.up(p, a, u, v, 0.02)).reverse(), c('slate', 'slate', 0.8)); k.trace(p, a, L, half * 0.22, 0.16, STONE, 0.07); }
void INK; void arcs; void quad; void add; void angle; void len; void lerp;
