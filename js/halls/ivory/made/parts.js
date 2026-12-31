// Piers, arches, tracery, balustrades, fires and hangings: what the grey model draws with blocks, cut as a mason would cut it.
import { arcade as greyArcade, C } from '../stone.js';
import { INK } from './materials.js';
import { WORKS } from './made.js';
import { add, angle, at, cross, len, lerp, pick, polar, sub, unit } from './bench.js';

const { sin, cos, PI, max, min, round, ceil, floor, hypot, acos, atan2, abs } = Math, TAU = 2 * PI, S = [-1, 1];
export const c = (mat, ink = mat, k = 1) => [mat, INK[ink].map((v) => v * k)];
const STONE = c('carved'), PALE = c('carved', 'pale'), WORN = c('carved', 'worn'), WALL = c('wall'), DARK = c('slate'), IRON = c('metal', 'iron'), BRONZE = c('metal', 'bronze'), BRASS = c('metal', 'brass'), GOLD = c('metal', 'gold');
export const quiet = (k) => k.layer === 'surrounds';

/* ---------- piers ---------- */
// Round shafts bound together: at every corner a stout one, in the middle of every side another, with a hollow between them
const ring = (() => { const P = []; for (let q = 0; q < 8; q++) { const t = (q * PI) / 4, corner = q % 2, d = corner ? 0.5 : 0.36, r = corner ? 0.135 : 0.115, n = 5; for (let i = 0; i < n; i++) { const e = t + (i / (n - 1) - 0.5) * (corner ? 3.5 : 2.7), x = cos(t) * d + cos(e) * r, z = sin(t) * d + sin(e) * r; P.push([x, z, cos(e), sin(e)]); } } return P; })();
const cluster = (k, p, a, w, rows, coat, y = 0) => k.sheet(rows.map(([o, h]) => ring.map(([x, z, nx, nz]) => { const q = at(p, a, (x * w * 0.92 + nx * o), (z * w * 0.92 + nz * o)); return [q[0], k.y + y + h, q[1]]; })), coat, { around: true, along: true, flip: false });
// a leaf that stands up from the bell of a capital and curls over
const leaf = (k, o, out, w, h, coat) => { const side = [-out[2], 0, out[0]]; k.sheet([[0, 0, 0.8], [0.5, 0.08, 1], [1, 0.4, 0.6], [0.84, 0.56, 0.2]].map(([u, v, s]) => [-0.5, 0, 0.5].map((e) => [0, 1, 2].map((i) => o[i] + side[i] * e * w * s + out[i] * (v * h * 0.8 - abs(e) * 0.1 * h) + (i === 1 ? u * h : 0)))), coat, { along: true, flip: true }); };
WORKS.post = (k, p, a, h, w = 3, y = 0) => {
  // a pier that stands partly past the floor has a pier of its own below it
  if (!quiet(k) && !y && w > 1.4 && k.c.lay?.shapeOf && [[1, 1], [1, -1], [-1, 1], [-1, -1]].some(([u, v]) => !k.c.lay.shapeOf(...at(p, a, u * w * 0.5, v * w * 0.5)))) k.box(p, w * 0.98, w * 0.98, -24, 23.9, C.stone, a);
  const b = min(0.62 * w, h * 0.16), t = min(0.72 * w, h * 0.18), far = quiet(k), foot = min(0.42, b * 0.34);
  k.box(p, w * 1.04, w * 1.04, y, foot, C.ash, a); k.box(p, w * 0.98, w * 0.98, y + foot, foot * 0.7, C.ash, a);
  const y0 = foot * 1.7, m = w / 3;
  cluster(k, p, a, w * 0.86, [[0.1 * m, y0], [0.13 * m, y0 + 0.05], [0.13 * m, y0 + 0.14 * m], [0.03 * m, y0 + 0.24 * m], [0.03 * m, y0 + 0.3 * m], [0.08 * m, y0 + 0.36 * m], [0, y0 + 0.46 * m]], STONE, y);
  // the shafts in drums of stone, bound in bronze at a third and two thirds
  const s0 = y0 + 0.46 * m, s1 = h - t, bands = h > 6 && !far ? [0.36, 0.72] : [];
  k.sheet([0, 0.25, 0.5, 0.75, 1].map((f) => ring.map(([x, z]) => { const q = at(p, a, x * w * 0.79, z * w * 0.79); return [q[0], k.y + y + s0 + (s1 - s0) * f, q[1]]; })), WALL, { around: true, uv: (i, j, q) => [(j / ring.length) * w * 3.4, q[1]], tone: (u, v) => 0.94 + 0.1 * sin(v * 50) });
  for (const f of bands) { const e = s0 + (s1 - s0) * f; cluster(k, p, a, w * 0.86, [[0, e - 0.02], [0.07 * m, e], [0.1 * m, e + 0.05 * m], [0.07 * m, e + 0.12 * m], [0.1 * m, e + 0.19 * m], [0, e + 0.24 * m]], BRONZE, y); }
  // necking, bell with two rows of leaves, abacus
  const n = h - t; cluster(k, p, a, w * 0.86, [[0, n - 0.02], [0.08 * m, n + 0.04 * m], [0.02 * m, n + 0.12 * m], [0.02 * m, n + 0.2 * t], [0.12 * m, n + 0.52 * t], [0.24 * m, n + 0.68 * t]], PALE, y);
  if (!far && w > 1.2) for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { const e = a + ((i + r / 2) / 12) * TAU, out = [cos(e), 0, sin(e)], d = w * (0.44 + 0.02 * r) * (1 + 0.1 * abs(sin(2 * (e - a)))); leaf(k, [p[0] + out[0] * d, k.y + y + n + (0.16 + 0.26 * r) * t, p[1] + out[2] * d], out, w * 0.2, t * 0.4, PALE); }
  k.box(p, w * 0.98, w * 0.98, y + h - 0.32 * t, 0.12 * t, C.ash, a); k.box(p, w * 1.08, w * 1.08, y + h - 0.2 * t, 0.2 * t, C.chalk, a);
};
// a pinnacle: a panelled shaft, four little gables, and a crocketed spire
WORKS.spike = (k, p, y, h, w, a = 0) => {
  if (w > 4 && !quiet(k)) { const e = w * 0.62; k.box(p, w * 1.5, w * 1.1, y, 0.7, C.ash, a); k.box(p, w * 1.35, w * 0.95, y + 0.7, 2.2, C.stone, a); k.box(p, w * 1.42, w * 1.02, y + 2.9, 0.4, C.ash, a); for (const u of [-1, 1]) for (const v of [-1, 1]) WORKS.spike(k, at(p, a, u * e, v * e * 0.68), y + 0.7, h * 0.95, 1.2, a); for (const u of [-0.5, 0, 0.5]) for (const v of [-1, 1]) k.box(at(p, a, u * w * 0.95, v * w * 0.45), w * 0.2, 0.6, y + 3.3, 1.2, C.stone, a); k.drum(p, w * 0.42, y + 3.3, h * 0.35, C.stone, 8, w * 0.4, a); k.drum(p, w * 0.47, y + 3.3 + h * 0.35, 0.35, C.ash, 8, w * 0.47, a); k.drum(p, w * 0.4, y + 3.6 + h * 0.35, h * 1.15, C.slate, 8, 0.08, a); return; }
  const y1 = 0.2 * h, far = quiet(k); k.box(p, w, w, y, y1, C.stone, a); k.box(p, w * 1.16, w * 1.16, y + y1 * 0.82, y1 * 0.12, C.ash, a);
  for (let i = 0; i < 4; i++) { const e = a + (i * PI) / 2, q = at(p, e, 0, w * 0.5); k.section(q, e, [[-w * 0.52, y + y1 * 0.92], [w * 0.52, y + y1 * 0.92], [0, y + y1 * 0.92 + w * 0.95]], w * 0.16, C.ash); if (!far) k.trace(at(p, e, 0, w * 0.52), e, [[-w * 0.26, y + y1 * 0.12], [-w * 0.26, y + y1 * 0.55], [0, y + y1 * 0.76], [w * 0.26, y + y1 * 0.55], [w * 0.26, y + y1 * 0.12]], w * 0.08, w * 0.08, STONE); }
  const s0 = y + y1 * 0.94, s1 = y + h; k.drum(p, w * 0.6, s0, s1 - s0, C.ash, 4, w * 0.03, a + PI / 4);
  const n = far ? 0 : max(3, min(7, round((s1 - s0) / (w * 0.9)))); for (let i = 1; i <= n; i++) for (let q = 0; q < 4; q++) { const t = i / (n + 1), e = a + PI / 4 + (q * PI) / 2, r = w * (0.6 + (0.03 - 0.6) * t), z = w * 0.24 * (1 - 0.6 * t), o = at(p, e, r, 0); k.beam([[o[0], k.y + s0 + (s1 - s0) * t, o[1]], [p[0] + cos(e) * (r + z * 0.8), k.y + s0 + (s1 - s0) * t + z * 0.35, p[1] + sin(e) * (r + z * 0.8)], [p[0] + cos(e) * (r + z * 0.9), k.y + s0 + (s1 - s0) * t + z, p[1] + sin(e) * (r + z * 0.9)]], z * 0.55, z * 0.45, STONE, { taper: (t2) => 1 - 0.55 * t2, up: [-sin(e), 0, cos(e)] }); }
  k.drum(p, w * 0.13, s1 - w * 0.2, w * 0.2, C.ash, 8, w * 0.06); for (const [d, e] of [[0.17, 0.12], [0.1, 0.24]]) k.drum(p, w * d, s1 + w * (e - 0.12), w * 0.12, C.ash, 8, w * d * 0.6);
};

/* ---------- arches ---------- */
// The two arcs of the grey arch: [u, h] for a step i of n on one side and a distance out from its soffit
export function arcs(half, rise, y, w) { const run = half - w * 0.5, lift = max(rise, run * 1.09), scale = rise / lift, R = (run * run + lift * lift) / (2 * run); return (s, t, pad) => { const r = R + pad, phi = acos(max(-1, min(1, (R - run) / r))) * t; return [s * (run - R + r * cos(phi)), y + scale * r * sin(phi)]; }; }
const ORDERS = [[1, -0.5], [0.62, -0.5], [0.56, -0.42], [0.4, -0.37], [0.36, -0.3], [0.24, -0.34], [0.14, -0.26], [0.1, -0.14], [0, -0.1], [0, 0.1], [0.1, 0.14], [0.14, 0.26], [0.24, 0.34], [0.36, 0.3], [0.4, 0.37], [0.56, 0.42], [0.62, 0.5], [1, 0.5]];
// a wide arch that stands by itself carries a piece of the wall, with its battlements
WORKS.lancet = (k, l, r, y, rise, w = 0.8, d = 1.32, top = 0, tone = C.stone) => { if (!quiet(k) && !k.walled && !top && len(l, r) > 13 && y > 6 && d < 3) crest(k, l, r, { y, rise, w, d: d * 0.86, top: y + rise + w * 1.3 + 1, half: 0, whole: 1 }); WORKS.arc(k, l, r, y, rise, w, d, top, tone); };
WORKS.arc = (k, l, r, y, rise, w = 0.8, d = 1.32, top = 0, tone = C.stone) => {
  const m = lerp(l, r, 0.5), a = angle(l, r), half = len(l, r) / 2, pt = arcs(half, rise, y, w), far = quiet(k), n = far ? 6 : half > 4 ? 11 : 7, orders = far ? [[1, -0.5], [0.4, -0.42], [0, -0.12], [0, 0.12], [0.4, 0.42], [1, 0.5]] : ORDERS;
  const coat = k.coat(tone)[0] === 'wall' ? STONE : k.coat(tone), P = (s, t, pad, v) => k.up(m, a, ...pt(s, t, pad), v);
  for (const s of S) k.sheet(Array.from({ length: n + 1 }, (_, i) => orders.map(([o, v]) => P(s, i / n, o * w, v * d))), coat, { along: true, flip: s > 0, tone: (u) => 1 + 0.1 * (pick(floor(u * n * 0.99), m[0], s) - 0.5) });
  if (!far && len(l, r) < 7 && rise > len(l, r) && d > 2) { const L = len(l, r), H = rise + 1.2; k.box(m, L + d * 0.4, d * 0.92, y + 0.3, H, C.stone, a); k.box(m, L + d * 0.7, d * 1.12, y + H + 0.3, 0.4, C.ash, a); for (const s of S) { blindOn(k, at(m, a, 0, s * d * 0.46), s > 0 ? a : a + PI, L * 0.3, y + 1.2, H - 2); blindOn(k, at(m, a, s * (L / 2 + d * 0.2), 0), a - (s * PI) / 2, d * 0.28, y + 1.2, H - 2); WORKS.spike(k, at(m, a, s * L * 0.42), y + H + 0.7, 7, 1.5, a); } }
  if (top) { // the wall over it, in courses
    for (const s of S) { const L = Array.from({ length: n + 1 }, (_, i) => pt(s, i / n, w * 0.9)), e = [s * half, y]; for (const z of S) for (let i = 0; i < n; i++) { const Q = [L[i], L[i + 1], [L[i + 1][0], top], [L[i][0], top]].map(([u, h]) => k.up(m, a, u, h, z * d * 0.41)); quad(k, s * z > 0 ? Q.reverse() : Q, k.coat(C.grey)); }
      if (abs(e[0]) > abs(L[0][0]) + 0.05) for (const z of S) { const Q = [[L[0][0], y], [L[0][0], top], [e[0], top], [e[0], y]].map(([u, h]) => k.up(m, a, u, h, z * d * 0.41)); quad(k, s * z > 0 ? Q : Q.reverse(), k.coat(C.grey)); } }
    k.box(m, half * 2, d * 0.84, top - 0.12, 0.12, C.ash, a);
  } else if (!far) { // its back has a drip mould
    for (const s of S) k.beam(Array.from({ length: n + 1 }, (_, i) => P(s, i / n, w * 1.04, 0)), d * 1.12, w * 0.16, STONE, { up: [0, 1, 0] }); }
  if (w > 0.35) { const h = pt(1, 1, 0)[1]; k.section(m, a, [[0, h - 0.12 * w], [-0.34 * w, h + 0.5 * w], [-0.4 * w, h + 1.2 * w], [0.4 * w, h + 1.2 * w], [0.34 * w, h + 0.5 * w]], d + 0.22, C.ash); if (!far) for (const z of S) k.lump(k.up(m, a, 0, h + 0.62 * w, z * (d / 2 + 0.12)), [0.3 * w, 0.34 * w, 0.16 * w], floor(m[0]) + z, PALE, { detail: 2, a, base: -2, flat: 1 }); }
};
export function quad(k, Q, coat, tone = 1) { const N = unit(cross(sub(Q[1], Q[0]), sub(Q[2], Q[0]))), g = k.grain(coat[0], N) ?? (abs(N[1]) > 0.7 ? (p) => [p[0], p[2]] : (p) => [p[0] * -N[2] + p[2] * N[0], p[1]]), L = k.lot(coat[0]), id = Q.map((p) => L.v(p, N, coat[1], tone, ...g(p))); for (let i = 2; i < id.length; i++) L.t(id[0], id[i - 1], id[i]); }

// two lights under a wheel of four leaves, with cusps in their heads
WORKS.tracery = (k, l, r, y, rise, w = 0.48, foot) => {
  const m = lerp(l, r, 0.5), a = angle(l, r), half = len(l, r) / 2, d = max(0.24, w * 0.8), sub_ = half * 0.42, pt = arcs(half, rise, y, w * 2), top = pt(1, 1, 0)[1], y0 = y + rise * 0.06, R = min(half * 0.33, rise * 0.24), hub = y + rise * 0.66;
  if (foot !== undefined) { k.drum(m, w * 0.62, foot, y0 - foot, C.ash, 10); k.drum(m, w * 1, foot, 0.5, C.ash, 8, w * 0.8); k.drum(m, w * 0.66, y0 - 0.45, 0.42, C.ash, 8, w * 0.95); }
  // nothing stands in a way through: the wheel hangs in the arch on four short arms
  else for (const s of S) for (const v of [-0.5, 0.28]) { let q = pt(s, 0, w * 1.2); for (let i = 0; i <= 40; i++) { const e = pt(s, i / 40, w * 1.2); if (e[1] <= hub + v * R * 1.5) q = e; } k.trace(m, a, [[s * R * Math.sqrt(1 - v * v) * 0.98, hub + v * R], q], w * 0.6, d, STONE); }
  if (foot !== undefined) for (const s of S) { const q = arcs(half * 0.5, rise * 0.42, y0, w * 0.6), cx = s * half * 0.5; for (const z of S) k.trace(m, a, Array.from({ length: 7 }, (_, i) => { const [u, h] = q(z, i / 6, 0); return [cx + u, h]; }), w * 0.7, d, STONE); }
  const circle = (cx, cy, rr, n, tw) => k.tube(Array.from({ length: n }, (_, i) => k.up(m, a, cx + rr * cos((i / n) * TAU), cy + rr * sin((i / n) * TAU))), tw, STONE, { n: 5, closed: true });
  circle(0, hub, R, 20, w * 0.4); if (!quiet(k)) for (let i = 0; i < 4; i++) { const t = (i / 4) * TAU + PI / 4; circle(cos(t) * R * 0.46, hub + sin(t) * R * 0.46, R * 0.4, 9, w * 0.2); }
  k.trace(m, a, [[0, hub + R], [0, top + 0.3]], w * 0.6, d, STONE); if (foot !== undefined) for (const s of S) k.trace(m, a, [[s * R * 0.9, hub - R * 0.3], [s * half * 0.62, hub - R * 0.75], pt(s, 0.42, w * 0.8)], w * 0.55, d, STONE);
};

/* ---------- walls over arches ---------- */
// Above a run of arches stands their wall, a cornice on brackets, and a parapet that the weather has bitten
WORKS.arcade = (k, pts, o = {}) => {
  const was = k.walled; k.walled = true; greyArcade.grey(k, pts, o); k.walled = was; const { spring = 12, rise = 8, w = 3, y = 0, d = w * 0.72, balcony = false } = o; if (balcony || w < 1.2 || quiet(k)) return;
  // the ends of the row are closed by a pier up to the parapet
  if (len(pts[0], pts.at(-1)) > 1) for (const [p, q] of [[pts[0], pts[1]], [pts.at(-1), pts.at(-2)]]) { const e = angle(p, q); k.box(at(p, e, 0.1), w * 0.86, d * 1.08, y + spring - 0.05, rise + w * 0.62 + 0.5, C.stone, e); k.box(at(p, e, 0.1), w, d * 1.25, y + spring + rise + w * 0.62 + 0.4, 0.3, C.ash, e); }
  const top = y + spring + rise + w * 0.62; for (let i = 1; i < pts.length; i++) crest(k, pts[i - 1], pts[i], { y: y + spring, rise, w: w * 0.37, d: d * 0.86, top, half: w * 0.5, whole: k.gateway });
};
// the wall between two arches and what is left of the parapet over it
export function crest(k, l, r, { y, rise, w, d, top, half, whole = 0 }) {
  const m = lerp(l, r, 0.5), a = angle(l, r), L = len(l, r) / 2, pt = arcs(L, rise, y, w), n = 9, seed = pick(m[0], m[1]), gone = seed > 0.86 && !whole ? (seed > 0.93 ? 1 : -1) : 0, line = (u) => { const t = (u * gone) / L; return top - (gone ? max(0, t + 0.1) * (top - y) * 0.75 + 0.5 * floor(3 * pick(floor(u * 1.4), m[0])) * (t > -0.1) : 0); };
  for (const s of S) { const E = Array.from({ length: 25 }, (_, i) => pt(s, i / 24, w * 0.95)), j0 = E.findIndex(([u]) => abs(u) <= L), y0 = j0 > 0 ? lerp(E[j0 - 1], E[j0], (abs(E[j0 - 1][0]) - L) / (abs(E[j0 - 1][0]) - abs(E[j0][0])))[1] : y, Q = [[s * L, y0], ...Array.from({ length: n + 1 }, (_, i) => E[min(24, j0 + round((i / n) * (24 - j0)))])]; { const h = line(s * L); if (h > y0 + 0.2) quad(k, [[-s, y0], [s, y0], [s, h], [-s, h]].map(([z, v]) => k.up(m, a, s * L, v, (z * d) / 2)), WALL); } for (const z of S) for (let i = 0; i <= n; i++) { const [p, q] = [Q[i], Q[i + 1]], T0 = max(p[1], line(p[0])), T1 = max(q[1], line(q[0])); if (T0 - p[1] + T1 - q[1] < 0.25) continue; const P = [p, q, [q[0], T1 + 0.01], [p[0], T0 + 0.01]].map(([u, h]) => k.up(m, a, u, h, (z * d) / 2)); quad(k, s * z > 0 ? P.reverse() : P, WALL); } }
  const Q0 = (u) => { let b = y; for (let i = 0; i <= 20; i++) { const [e, h] = pt(1, i / 20, w * 0.95); if (e >= u) b = h; } return b; };
  if (gone) { for (let i = 0; i < 9; i++) { const u = (i / 9 - 0.42) * 2 * L, h = line(u); const under = Q0(abs(u)); if (h < under + 0.5) continue; k.box(at(m, a, u), 1.1, d * 0.98, h - 0.45, 0.4 + 0.3 * pick(i, u), C.stone, a); } return; }
  const c0 = lerp(l, r, 0), c1 = lerp(l, r, 1); for (const [q, h, e, t] of [[0, 0.28, 0.2, C.ash], [0.28, 0.2, 0.44, C.chalk]]) k.bar(c0, c1, d + e, top + q, h, t);
  const nb = max(2, round((L * 2) / 0.95)); for (let i = 0; i < nb; i++) for (const z of S) k.box(at(m, a, ((i + 0.5) / nb - 0.5) * 2 * L, z * (d / 2 + 0.13)), 0.26, 0.28, top - 0.34, 0.36, C.ash, a);
  const pn = max(2, round((L * 2) / 1.5)); for (let i = 0; i < pn; i++) { if (pick(i, m[0], m[1]) < 0.2) continue; const q = at(m, a, ((i + 0.5) / pn - 0.5) * 2 * L), h = pick(i, m[1]) < 0.2 ? 0.5 : 1.05; k.box(q, (L * 2) / pn * 0.62, d * 0.6, top + 0.46, h, C.stone, a); if (h > 1) k.box(q, (L * 2) / pn * 0.72, d * 0.78, top + 0.46 + h, 0.16, C.ash, a); }
  void half;
}

/* ---------- plinths, balustrades ---------- */
// A tall pointed panel in a wall, seen only from its front: the dark of the niche, and a frame of paler stone round it
export function blindOn(k, p, a, half, y, h) { const rise = min(h * 0.42, half * 1.9), shape = (e) => { const pt = arcs(half - e, rise - e, y + h - rise, 0), up = Array.from({ length: 7 }, (_, j) => pt(1, j / 6, 0)); return [[half - e, y + e], ...up, ...up.slice(0, 6).reverse().map(([u, v]) => [-u, v]), [-(half - e), y + e]]; }, O = shape(0), I = shape(min(0.24, half * 0.3)), P = ([u, v], z) => k.up(p, a, u, v, z); k.polygon(I.map((q) => P(q, 0.012)), c('slate', 'deep', 2.1)); for (let i = 0; i < O.length; i++) { const j = (i + 1) % O.length; quad(k, [P(O[i], 0.03), P(O[j], 0.03), P(I[j], 0.03), P(I[i], 0.03)], PALE); } }
// a row of little pointed arches in relief along a face from A to B
export function blind(k, A, B, y, h, out = 0.05, wide = 0.62, coat = STONE) { const L = len(A, B), n = floor(L / wide); if (n < 1 || h < 0.3) return; const a = angle(A, B), m = lerp(A, B, 0.5), s = L / n; for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * L, e = s * 0.42; k.trace(m, a, [[u - e, y], [u - e, y + h * 0.58], [u - e * 0.62, y + h * 0.84], [u, y + h], [u + e * 0.62, y + h * 0.84], [u + e, y + h * 0.58], [u + e, y]], 0.075, 0.1, coat, out, true); } }
WORKS.base = (k, p, a, w, d, h = 0.8, y = 0, tone = C.stone) => {
  const P = (e) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => at(p, a, x * (w / 2 - e), z * (d / 2 - e))), t = min(0.2, h * 0.24), f = min(0.24, h * 0.28), pale = k.coat(tone)[0] === 'wood' ? k.coat(tone) : PALE, body = h >= 4 && k.coat(tone)[0] !== 'wood' ? k.coat(C.stone) : k.coat(tone);
  k.mould(P(0.06), y, [[0.06, 0], [0.06, f * 0.55], [0.02, f * 0.7], [0.0, f]], WORN, { closed: true }); const Q = P(0.09); for (let i = 0; i < 4; i++) { const A = Q[i], B = Q[(i + 1) % 4]; if (body[0] === 'wall') k.wall(A, B, y + f * 0.9, y + h - t, body, { flip: true }); else quad(k, [[B[0], k.y + y + f * 0.9, B[1]], [A[0], k.y + y + f * 0.9, A[1]], [A[0], k.y + y + h - t, A[1]], [B[0], k.y + y + h - t, B[1]]].reverse(), body); if (h > 0.62 && h < 4 && body[0] !== 'wood') blind(k, B, A, y + f, h - f - t - 0.05, 0.02, max(0.55, h * 0.6)); if (h >= 4) { const n = max(1, round(len(A, B) / 2.4)); for (let j = 0; j < max(1, floor(h / 5.5)); j++) { const tall = h / max(1, floor(h / 5.5)), g = angle(B, A); for (let e = 0; e < n; e++) if (len(A, B) / n > 1.3) blindOn(k, lerp(B, A, (e + 0.5) / n), g, (len(A, B) / n) * 0.36, y + j * tall + 0.9, tall - 1.6); } } }
  k.mould(P(0.06), y + h - t, [[-0.02, 0], [0.05, t * 0.35], [0.07, t * 0.5], [0.07, t * 0.9], [0.04, t]], pale, { closed: true });
  const top = P(0.02), rim = P(min(0.24, w * 0.1)), Y = k.y + y + h; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(k, [top[i], rim[i], rim[j], top[j]].map((q) => [q[0], Y, q[1]]), pale); } quad(k, rim.map((q) => [q[0], Y - 0.012, q[1]]).reverse(), body[0] === 'wood' ? body : DARK);
};
const BAL = [[0.078, 0.06], [0.044, 0.15], [0.095, 0.36], [0.06, 0.62], [0.04, 0.76], [0.078, 0.92]];
// posts, turned balusters and a moulded rail. Y(p) gives the height of whatever it stands on
export function balustrade(k, l, r, Y, { h = 1.12, post = 5.2, gone = 0, w = 0.4, ends = true } = {}) {
  const L = len(l, r), a = angle(l, r), y0 = Y(l), y1 = Y(r); if (L < 0.12) return; const slope = abs(y1 - y0) > 0.02, n = max(1, round(L / post)), hp = slope ? h + 0.12 : h; void ends;
  const beam = (p, q, yy, ww, hh, coat) => k.beam([[p[0], Y(p) + yy, p[1]], [q[0], Y(q) + yy, q[1]]], ww, hh, coat);
  for (let i = 0; i < n; i++) {
    const p = lerp(l, r, i / n), q = lerp(l, r, (i + 1) / n), s = L / n, lost = s > 2 && pick(p[0], p[1], 7) < gone, stop = lost ? 0.16 + 0.3 * pick(p[1], p[0]) : 1; beam(p, q, 0.09, w, 0.2, WORN);
    const m = max(1, round(s / 0.36)); for (let j = 0; j < m; j++) { const t = (j + 0.5) / m; if (lost && t > stop && t < 0.86) continue; const e = lerp(p, q, t), b = Y(e) - k.y + 0.18; k.lathe(e, b, BAL.map(([u, v]) => [u * 1.18, v * (hp - 0.38)]), PALE, { n: 5, a }); }
    for (const [t0, t1] of lost ? [[0, stop], [0.86, 1]] : [[0, 1]]) { const u = lerp(p, q, t0), v = lerp(p, q, t1); if (len(u, v) < 0.3) continue; beam(u, v, hp - 0.12, w * 0.8, 0.12, STONE); beam(u, v, hp, w * 1.08, 0.14, PALE); }
  }
  for (let i = 0; i <= n; i++) { const p = lerp(l, r, max(0.12 / L, min(1 - 0.12 / L, i / n))), y = Y(p) - k.y; k.box(p, 0.52, 0.52, y, hp + 0.06, C.ash, a); k.box(p, 0.64, 0.64, y, 0.2, C.ash, a); k.box(p, 0.7, 0.7, y + hp + 0.06, 0.15, C.chalk, a); if (n > 1 && i % 2 === 0) k.drum(p, 0.32, y + hp + 0.21, 0.2, C.chalk, 4, 0.05, a + PI / 4); }
}
WORKS.rail = (k, p, q, y, h = 1.42) => { if (quiet(k)) { k.bar(p, q, 0.5, y, 0.25, C.ash); k.bar(p, q, 0.5, y + h - 0.2, 0.25, C.chalk); const n = floor(len(p, q) / 0.9); for (let i = 0; i <= n; i++) k.box(lerp(p, q, i / max(1, n)), 0.24, 0.24, y + 0.2, h - 0.35, C.ash, angle(p, q)); return; } balustrade(k, p, q, () => k.y + y, { h: min(1.3, h), gone: 0.08 }); };

/* ---------- fire ---------- */
const fire = (k, p, y, r) => { const q = [p[0], k.y + y, p[1]]; if (!quiet(k)) (k.c.flames ??= []).push([q[0], q[1] + r * 0.04, q[2], r * 0.95]); k.burn([q[0], q[1] + r * 0.6, q[2]], min(2.1, 0.75 + r * 0.75)); };
WORKS.bowl = (k, p, y, r = 1.6) => {
  k.lathe(p, y - 0.46 * r, [[0.04 * r, 0], [0.12 * r, 0.03 * r], [0.16 * r, 0.09 * r], [0.42 * r, 0.16 * r], [0.74 * r, 0.31 * r], [0.95 * r, 0.52 * r], [1.03 * r, 0.6 * r], [1.03 * r, 0.68 * r], [0.93 * r, 0.68 * r], [0.84 * r, 0.52 * r], [0.5 * r, 0.44 * r], [0, 0.42 * r]], c('metal', 'bronze', 0.62), { n: 20 });
  k.lathe(p, y + 0.02 * r, [[1.035 * r, 0], [1.07 * r, 0.05 * r], [1.07 * r, 0.1 * r], [1.03 * r, 0.14 * r]], BRASS, { n: 20 }); for (let i = 0; i < 10; i++) { const q = polar(p, r * 0.97, i * 36); k.lump([q[0], k.y + y - 0.1 * r, q[1]], [0.07 * r, 0.07 * r, 0.07 * r], i, BRASS, { detail: 1, base: -2 }); }
  for (let i = 0; i < 13; i++) { const q = polar(p, r * 0.62 * Math.sqrt((i + 0.3) / 13), i * 137.5), hot = pick(i, p[0]) > 0.45; k.lump([q[0], k.y + y + 0.07 * r, q[1]], [0.17 * r, 0.12 * r, 0.15 * r], i * 3, hot ? ['ember', [1.5, 0.3, 0.04]] : c('slate', 'soot'), { detail: 1, base: -2 }); }
  fire(k, p, y + 0.12 * r, r);
};
const chain = (k, A, B, l, coat = IRON) => { const D = sub(B, A), L = hypot(...D), d = unit(D), n = max(1, round(L / l)), u = unit(cross(d, abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = cross(d, u); for (let i = 0; i < n; i++) { const m = add(A, D, (i + 0.5) / n), s = i % 2 ? u : v, e = (L / n) * 0.62, w = l * 0.3; k.tube(Array.from({ length: 7 }, (_, j) => { const t = (j / 7) * TAU; return [0, 1, 2].map((q) => m[q] + d[q] * cos(t) * e + s[q] * sin(t) * w); }), l * 0.085, coat, { n: 3, closed: true }); } };
export { chain };
WORKS.lamp = (k, p, top, drop = 6, r = 1.38) => {
  const y = top - drop, joint = y + r * 2.6; r *= 0.86; for (let i = 0; i < 3; i++) { const q = polar(p, r * 1.0, i * 120); chain(k, [q[0], k.y + y + 0.1 * r, q[1]], [p[0], k.y + joint, p[1]], 0.3); k.link([q[0], k.y + y + 0.12 * r, q[1]], [0, 1, 0], unit([q[0] - p[0], 0, q[1] - p[1]]), 0.13 * r, 0.1 * r, 0.03 * r, BRASS, 5); }
  k.tube(Array.from({ length: 14 }, (_, i) => { const t = (i / 14) * TAU; return [p[0] + cos(t) * 0.2, k.y + joint, p[1] + sin(t) * 0.2]; }), 0.045, BRASS, { n: 5, closed: true }); chain(k, [p[0], k.y + joint, p[1]], [p[0], k.y + top, p[1]], 0.42); WORKS.bowl(k, p, y, r);
};
WORKS.brazier = (k, p, r = 1.15, a = 0) => {
  k.drum(p, 1.02 * r, 0, 0.16, C.slate, 8, 1.02 * r, a + PI / 8); k.drum(p, 0.92 * r, 0.16, 0.14, C.ash, 8, 0.86 * r, a + PI / 8); const y = 1.72 * r;
  for (let i = 0; i < 3; i++) { const e = a + 0.5 + (i * TAU) / 3, P = [[0.8, 0.3], [0.62, 0.34], [0.36, 0.75], [0.24, 1.15], [0.42, 1.42], [0.74, 1.72]].map(([d, h]) => [p[0] + cos(e) * d * r, k.y + 0.3 + (h - 0.3) * r * 0.98, p[1] + sin(e) * d * r]); k.beam(P, 0.1 * r, 0.12 * r, IRON); }
  k.lathe(p, 0.3 + 0.62 * r, [[0.3 * r, 0], [0.36 * r, 0.04 * r], [0.3 * r, 0.08 * r]], BRONZE, { n: 12 }); k.lathe(p, 0.3, [[0.11 * r, 0], [0.13 * r, 0.1 * r], [0.07 * r, 0.3 * r], [0.12 * r, 0.62 * r], [0.06 * r, 0.95 * r], [0.14 * r, 1.2 * r]], BRONZE, { n: 10 }); WORKS.bowl(k, p, y, r * 0.98);
};

/* ---------- cloth ---------- */
WORKS.banner = (k, p, a, y, h = 7, w = 2.7, tone = C.velvet) => {
  const pole = (u, e = 0) => k.up(p, a, u, y + e, 0.12); k.spindle(pole(-w / 2 - 0.35), pole(w / 2 + 0.35), [[0, 0], [0.09, 0.005], [0.06, 0.03], [0.05, 0.06], [0.05, 0.94], [0.06, 0.97], [0.09, 0.995], [0, 1]], IRON, { n: 8 }); for (const s of S) k.lump(pole(s * (w / 2 + 0.38)), [0.11, 0.11, 0.11], 3, BRASS, { detail: 2, base: -2 });
  const n = 10, m = 12, seed = pick(p[0], p[1]) * 9, wind = 0.35 + 0.5 * pick(p[1], p[0]); k.sheet(Array.from({ length: m + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => { const v = j / m, u = i / n - 0.5; return Object.assign(k.up(p, a, u * w * (1 - 0.07 * sin(v * PI)) + 0.12 * v * v * sin(seed), y - 0.04 - v * h * 1.06, 0.14 + 0.1 * (0.3 + v) * sin(u * 13 + seed + v * 1.5) + wind * v * v * (0.7 + 0.3 * sin(seed + u * 3))), { uv: [i / n, v * h * 1.06] }); })), ['banner', [tone === C.red ? 1.35 : tone === C.cloth ? 0.85 : 1.1, w / 10, (h * 1.06) / 20]], { uv: (i, j, q) => q.uv, flip: true });
  for (let i = 0; i <= 5; i++) k.tube(Array.from({ length: 7 }, (_, j) => { const t = (j / 7) * TAU; return k.up(p, a, (i / 5 - 0.5) * w * 0.94, y + 0.09 * sin(t), 0.12 + 0.09 * cos(t)); }), 0.018, BRASS, { n: 3, closed: true });
};
// a carpet that stops part of the way down into a court is cut at the top of the steps
const shorten = (k, p, q) => { const L = len(p, q), top = max(k.floor(...p), k.floor(...q), k.floor(...lerp(p, q, 0.5))); if (L < 3) return p; for (let d = 0; d < min(4.2, L * 0.7); d += 0.15) { const e = lerp(p, q, d / L); if (k.floor(...e) > top - 0.01) return d ? lerp(p, q, (d + 0.5) / L) : p; } return p; };
WORKS.runner = (k, p, q, width = 6) => { const was = [k.y, k.sunk]; k.y -= k.sunk ? k.c.sink(...p) : 0; k.sunk = false; [p, q] = [shorten(k, p, q), shorten(k, q, p)]; k.lay(p, q, width); [k.y, k.sunk] = was; };
WORKS.carpetBridge = (k, b) => k.run(b, 0, 6, C.red);

// an iron grate over a drain: a stone kerb, a dark shaft, bars that cast a shadow into it
WORKS.grate = (k, p, a, w = 4, d = 3) => {
  const y = k.y, P = (u, v, h) => { const q = at(p, a, u, v); return [q[0], y + h, q[1]]; }, W = w / 2, D = d / 2; quad(k, [P(-W, -D, 0.014), P(-W, D, 0.014), P(W, D, 0.014), P(W, -D, 0.014)], c('slate', 'soot', 0.5));
  for (const s of S) { k.beam([P(s * W, -D - 0.24, 0.02), P(s * W, D + 0.24, 0.02)], 0.48, 0.07, WORN); k.beam([P(-W - 0.24, s * D, 0.02), P(W + 0.24, s * D, 0.02)], 0.48, 0.07, WORN); }
  const n = max(3, round(w / 0.3)); for (let i = 0; i <= n; i++) k.beam([P((i / n - 0.5) * w, -D, 0.04), P((i / n - 0.5) * w, D, 0.04)], 0.06, 0.06, IRON); const m = max(2, round(d / 0.55)); for (let i = 0; i <= m; i++) k.beam([P(-W, (i / m - 0.5) * d, 0.045), P(W, (i / m - 0.5) * d, 0.045)], 0.07, 0.05, IRON);
};
// bars and rings of metal are round
WORKS.rod = (k, p, q, y0, y1, w = 0.14, color = C.bronze, d = w) => { const m = k.coat(color); if (max(w, d) > 0.6 || m[0] === 'ember') return k.beam([[p[0], k.y + y0, p[1]], [q[0], k.y + y1, q[1]]], len(p, q) < 0.01 ? w : d, w, m, { up: len(p, q) < 0.01 ? [1, 0, 0] : [0, 1, 0] }); k.tube([[p[0], k.y + y0, p[1]], [q[0], k.y + y1, q[1]]], max(w, d) / 2, m, { n: 8 }); };
WORKS.hoop = (k, p, y, r, w, d, color = C.brass, a = 0, start = 0, end = 360, n = 40, lean = 0) => { const N = max(8, min(40, ceil(((end - start) / 360) * (10 + r * 9)))), closed = end - start > 359.9, R = r - w / 2, cl = cos(lean), sl = sin(lean); void n; k.tube(Array.from({ length: closed ? N : N + 1 }, (_, i) => { const t = ((start + ((end - start) * i) / N) * PI) / 180, q = at(p, a, R * sin(t), R * cos(t) * sl); return [q[0], k.y + y + R * cos(t) * cl, q[1]]; }), w / 2, k.coat(color), { n: 7, closed, wide: d > w * 1.6 ? min(3, d / w) : 1, face: lean ? undefined : [-sin(a), 0, cos(a)] }); };
void atan2;
