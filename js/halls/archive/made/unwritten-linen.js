// The bleached bay: linen, limewashed joinery, porcelain, dull brass and paper that nobody wrote on. Everything here is drawn over grey
// pieces that already block the way, or stands where nobody walks.
import { at, angle, len, lerp, box2, sides, E } from '../craft.js';
import { INK } from './materials.js';
import { round4, moulded, CORNICE, SKIRT, chamfer } from './kit.js';
import { pick, sub, add, unit, TAU } from './bench.js';
import { W, frame, shade, inkCrack, cool } from './unwritten-stuff.js';
import { WATER } from './ground.js';

const { min, max, abs, round, ceil, floor, sin, cos, sqrt, sign, PI } = Math;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const far = (k) => k.layer === 'surrounds';

/* ---------- linen ---------- */
// A curtain on rings. Its folds are of every width: tight at the rings, wider and deeper on the way down, dark in their valleys.
// pool: metres of cloth that lie on the floor at its foot, towards its front. tie: [how far down, how narrow, to which side]
export function curtain(k, p, a, w, y, h, { sag = 0.3, seed = pick(...p, w) * 9, pool = 0, tie, rings = true, tone = 1, hem = 0.22, fine = 1, still = pool > 0, c = W.lawn, full = 1 } = {}) {
  if (k.muted) return; const F = frame(k, p, a), q = far(k) ? 0.45 : fine, n = round(max(12, min(96, 8 + w * 8.5)) * q), m = round(max(6, min(22, 5 + h * 0.95)) * (far(k) ? 0.6 : 1)), f = max(2.4, w * 0.82 * full), c0 = max(1, round(w / (tie ? 1.5 : 2.2))), H = h + pool;
  // folds of no one width: some run together on their way down, some are only a crease, and the cloth is drawn towards the hooks it hangs by
  const ph = (s) => TAU * (f * s * 0.86 + 0.52 * sin(TAU * s * 1.3 + seed * 5) + 0.27 * sin(TAU * s * 2.9 + seed * 3)), deep = (s) => 0.16 + 0.84 * abs(sin(ph(s) * 0.17 + seed * 7)) ** 1.3;
  const ridge = (s, t) => { const o = ph(s) + 1.15 * sin(t * 2.3 + seed + s * 7) * t + 0.3 * sin(t * 7 + s * 11), r = cos(o), join = 0.5 + 0.5 * sin(o * 0.5 + seed * 2); return (sign(r) * abs(r) ** 0.85) * (1 - 0.62 * join * min(1, t * 1.5)) + 0.22 * cos(o * 2.7 + seed) * (1 - t * 0.5); };
  // A sheet that hangs free: held at a few hooks, no two as far apart. Between them the top sags in loops, one fold under the next, and from every hook folds
  // spread downwards, sharp at first, then broad, until the cloth is almost smooth. A hook has let go here and there, and that loop hangs low
  const hk = Array.from({ length: c0 + 1 }, (_, i) => (i === 0 || i === c0 ? i / c0 : (i + 0.66 * (pick(seed, i, c0) - 0.5)) / c0)), lo = Array.from({ length: c0 }, (_, i) => (pick(i, seed, 4) > 0.74 ? 0.85 : 0.16 + 0.3 * pick(seed, i, 9)));
  const cell = (s) => { let i = 0; while (i < c0 - 1 && s >= hk[i + 1]) i++; const b = (hk[i + 1] - hk[i]) * w, g = min(1, max(0, (s - hk[i]) / (hk[i + 1] - hk[i]))); return [i, b, g, 4 * g * (1 - g)]; };
  const free = (s, L) => {
    const [i, b, g, o] = cell(s), v = L / b, e = pick(i, seed, 2), d = min(g, 1 - g) * b, side = i + (g > 0.5 ? 1 : 0), q = d / (0.1 + 0.3 * L ** 0.8), k1 = 0.6 + 0.8 * pick(side, seed, 6), rays = cos(TAU * q * k1) * Math.exp(-((q * 0.62) ** 2)) * (0.05 + 0.13 * min(1, L / 1.8)) * (0.35 + 0.95 * pick(side, 5, seed)), loops = cos(TAU * (v * (2.3 + e) + 0.18 * sin(g * 5 + seed))) * o ** 0.8 * Math.exp(-v * (1.5 - 0.6 * e)) * 0.11 * min(1.3, b);
    const low = min(1, (L / h) * 1.4), broad = (0.09 * cos(TAU * (s * w * 0.27 + 0.4 * sin(s * 4 + seed)) + 0.9 * sin((L / h) * 2.4 + seed)) + 0.05 * cos(TAU * s * w * 0.55 + seed + 0.5 * sin(L * 0.6))) * low; return [rays + loops + broad, lo[i] * o * b * 0.55 * Math.exp(-v * 0.75)];
  };
  const V = (s, t) => {
    if (!tie) {
      const L = t * H, u = min(1, L / h), [z0, loop] = free(s, min(L, h)); let x = (s - 0.5) * w * (1 - 0.04 * sin(PI * u)) + 0.03 * w * sin(u * 3 + seed) * u * u, z = z0 + 0.14 * u * sin(TAU * s * 1.1 + seed * 4), Y = y - sag * 0.5 * 4 * s * (1 - s) * (1 - 0.6 * u) - loop - L;
      if (L > h) { const e = L - h; Y = y - h + 0.05 + 0.13 * max(0, 0.4 + z0 * 4) * (1 - e / pool) + 0.03 * sin(s * 19 + e * 5); z += e * (0.62 + 0.3 * sin(s * 7 + seed)) + 0.12 * sin(s * 13 + seed); x *= 1 + 0.1 * e; } else if (!pool) Y -= u * u * (min(1.3, w * 0.16) * (pick(seed, 12) - 0.5) * (s - 0.5) * 2 + hem * (sin(5.1 * s + seed * 8) + 0.6 * sin(12 * s + seed * 3)) + 0.03 * sin(31 * s + seed)); else Y = max(Y, y - h + 0.05); return F(x, Y, z);
    }
    const L = t * H, u = min(1, L / h), R = ridge(s, u), A = deep(s), hook = (s * c0) % 1, scallop = 0.2 * 4 * hook * (1 - hook) * max(0, 1 - u * 5), gather = tie ? 1 - tie[1] * max(0, 1 - abs(u - tie[0]) / (u < tie[0] ? tie[0] : 1 - tie[0])) ** 1.7 : 1;
    let x = (s - 0.5) * w * gather * (1 - 0.05 * sin(PI * u)) + (tie ? tie[2] * w * 0.5 * (1 - gather) : 0) + 0.04 * w * sin(u * 4 + s * 6 + seed) * u * u, z = (0.06 + 0.2 * min(1, u * 1.5)) * A * R * (tie ? 0.55 + 0.45 * gather : 1) + 0.16 * u * sin(TAU * s * 1.15 + seed * 4) + 0.05 * u * sin(ph(s) * 2.3 + u * 6) + 0.11 * sin(9 * (u * 3 - 4 * hook * (1 - hook))) * max(0, 1 - u * 2.6) * 4 * hook * (1 - hook) + 0.07 * sin(TAU * (u * 1.6 + s * 0.9) + seed * 3) * min(1, u * 2);
    let Y = y - sag * 4 * s * (1 - s) * (1 - 0.6 * u) - scallop - L; if (L > h) { const e = L - h; Y = y - h + 0.05 + 0.08 * (0.5 + 0.5 * R) * (1 - e / pool) + 0.03 * sin(s * 19 + e * 5); z += e * (0.62 + 0.3 * sin(s * 7 + seed)) + 0.12 * sin(s * 13 + seed); x *= 1 + 0.1 * e; } else if (!pool) Y -= u * u * (hem * sin(6.3 * s + seed * 8) + 0.05 * sin(31 * s + seed)); else Y = max(Y, y - h + 0.05);
    return F(x, Y, z); };
  const rows = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => V(j / n, i / m)));
  const hang = (draw) => (c[0] === 'unwritten-lawn' ? k.hung('unwritten-lawn', draw) : draw()); hang(() => k.sheet(rows, c, { flip: true, uv: (i, j) => [(j / n) * w, (still ? -1 : 1) * (i / m) * H], tint: (t, s) => { if (!tie) { const L = min(h, t * H), [z0] = free(s, L), v = max(0, min(1, 0.62 + z0 * 4.2)); return cool(c[1], tone * (0.34 + 0.66 * v) * (t > 1 - 0.7 / m ? 0.88 : 1)); } const u = min(1, (t * H) / h), R = max(0, min(1, 0.5 + 0.5 * ridge(s, u))), v = 1 - 0.85 * (1 - R ** 0.8) * deep(s); return cool(c[1], tone * v * (0.84 + 0.16 * min(1, u * 6))); } }));
  if (rings && !far(k)) for (let i = 0; i <= c0; i++) { const q = V(i / c0, 0), r = 0.1, u = [cos(a), 0, sin(a)]; k.tube(Array.from({ length: 8 }, (_, j) => { const t = (j / 8) * TAU; return [q[0] + u[0] * cos(t) * r, q[1] + 0.09 + sin(t) * r, q[2] + u[2] * cos(t) * r]; }), 0.018, W.dull, { n: 4, closed: true }); }
}
// Cloth looped between two points of space. Its folds run from one hand to the other and hang one under the next
export function swag(k, A, B, drop, { depth = 1.4, out = 0.5, seed = pick(A[0], B[2]) * 9, folds = 5, front = 1, tone = 1 } = {}) {
  if (k.muted) return; const l = Math.hypot(...sub(B, A)), d = unit([B[0] - A[0], 0, B[2] - A[2]]), N = [-d[2] * front, 0, d[0] * front], n = far(k) ? 12 : round(max(14, min(44, l * 3))), m = folds * (far(k) ? 3 : 5);
  const V = (s, v) => { const o = 4 * s * (1 - s), c = cos(TAU * folds * v + 0.7 * sin(s * 5 + seed)), R = sign(c) * abs(c) ** 0.65, P = mix(A, B, s), y = P[1] - drop * o ** 0.92 * (0.1 + 0.9 * v ** 1.15) - v * depth * 0.42 * (1 - o * 0.6) - 0.05 * sin(s * 11 + seed) * v, z = out * sin(PI * s) ** 0.7 * sin(PI * min(1, 0.15 + v * 0.8)) + (0.05 + 0.11 * o) * R; return [P[0] + N[0] * z, y, P[2] + N[2] * z]; };
  k.sheet(Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => V(j / n, i / m))), W.lawn, { flip: front > 0, uv: (i, j) => [(j / n) * l, -(i / m) * (depth + drop)], tint: (v, s) => { const c = cos(TAU * folds * v + 0.7 * sin(s * 5 + seed)), R = 0.5 + 0.5 * sign(c) * abs(c) ** 0.65; return cool(W.lawn[1], tone * (0.35 + 0.65 * R)); } });
  if (!far(k)) for (const P of [A, B]) k.lump([P[0] + N[0] * 0.08, P[1] - 0.12, P[2] + N[2] * 0.08], [0.2, 0.26, 0.2], seed + P[0], W.lawn, { detail: 2, flat: 1, rough: 0.12, base: -1 });
}
// veil() of the grey model
export function veil(k, p, a, w, y, h, sag = 0.57) { curtain(k, p, a, w, y, h, { sag: min(sag, 0.6) }); }

// A curtain that has come down: it lies from the rim inwards as it fell, a hand high in its folds and no more
export function fallen(k, p, a, w, l, seed = pick(...p) * 9) {
  if (k.muted) return; const F = frame(k, p, a), n = round(w * 9), m = round(l * 6), at2 = (s, t) => { const edge = min(1, 5 * min(s, 1 - s, t, 1 - t)), r = 0.5 + 0.5 * cos(TAU * (s * w * 0.62 + 0.45 * sin(t * 4 + seed) + 0.3 * sin(s * 9 + t * 3))), c = 0.5 + 0.5 * cos(TAU * (t * l * 0.34 + 0.5 * sin(s * 6 + seed * 2))); return [(s - 0.5) * w * (1 - 0.34 * t + 0.1 * sin(t * 6 + seed)) + 0.7 * sin(t * 2.6 + seed) * t, 0.05 + (0.2 * r ** 1.6 + 0.09 * c * c) * edge, t * l + 0.35 * sin(s * 7 + seed) * t, r]; };
  shade(k, at(p, a, 0, l / 2), a, w * 0.62, l * 0.8, 0.8, 0.2); k.firm(() => k.sheet(Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { const [x, Y, z] = at2(j / n, i / m); return F(x, Y, z); })), W.lawn, { flip: true, uv: (i, j) => [(j / n) * w, -(i / m) * l], tint: (t, s) => cool(W.lawn[1], 0.22 + 0.74 * at2(s, t)[3]) }));
}

/* ---------- masonry ---------- */
// A tall panelled pier: a high moulded foot, a sunk panel on every face, a carved cap, a second order above if it is tall
export function pier(k, p, a, h, w = 2.14, d = w, y = 0) {
  if (k.muted) return; const s = min(w, d), F = far(k), base = min(2.1, h * 0.16), cap = min(1.25, h * 0.1), W0 = w * 0.8, D0 = d * 0.8;
  const foot = [[0, 0], [0.24, 0], [0.24, -0.02 * s], [0.32, -0.05 * s], [base * 0.34, -0.06 * s], [base * 0.8, -0.06 * s], [base * 0.84, -0.015 * s], [base * 0.92, -0.015 * s], [base, -0.09 * s]]; moulded(k, p, w, d, a, y, foot, W.lime);
  const panels = (x0, x1, e, n = 0.05) => { for (let i = 0; i < 4; i++) { const f = a + i * E, U = i % 2 ? d : w, O = i % 2 ? w : d, ow = (i % 2 ? D0 / d : W0 / w) * U, od = (i % 2 ? W0 / w : D0 / d) * O, b = min(0.3, ow * 0.17); for (const u of sides) k.box(at(p, f, u * (ow / 2 - b / 2), od / 2 + n / 2 - 0.01), b, n + 0.02, y + x0, x1 - x0, W.lime, f); for (const [v, t] of [[x0, b * 1.1], [x1 - b * 1.1, b * 1.1]]) k.box(at(p, f, 0, od / 2 + n / 2 - 0.01), ow - 2 * b + 0.02, n + 0.02, y + v, t, W.lime, f); if (e && !F) { const Q = [[-1, 0], [1, 0]].map(([u]) => at(p, f, u * (ow / 2 - b), od / 2 + 0.03)); k.bar(Q[0], Q[1], 0.04, y + x0 + b * 1.1, 0.04, W.cap); } } };
  const t0 = base, t1 = h - cap; k.slab(chamfer(p, W0, D0, a, 0.05 * s), y + t0, t1 - t0, W.lime); const two = h > 13 ? h * 0.6 : 0;
  if (two) { panels(t0 + 0.25, two - 0.55, true); panels(two + 0.55, t1 - 0.2, true); moulded(k, p, W0, D0, a, y + two - 0.42, [[0, 0], [0.1, 0.05 * s], [0.2, 0.05 * s], [0.34, 0.1 * s], [0.5, 0.1 * s], [0.62, 0.03 * s], [0.84, 0]], W.cap); } else panels(t0 + 0.2, t1 - 0.16, true);
  moulded(k, p, W0, D0, a, y + t1 - 0.16, [[0, 0], [0.07, 0.035 * s], [0.14, 0.035 * s], [0.2, 0]], W.cap); moulded(k, p, W0, D0, a, y + t1, [[0, 0], [cap * 0.42, 0.03 * s], [cap * 0.62, 0.1 * s], [cap * 0.7, 0.1 * s], [cap * 0.72, 0.135 * s], [cap, 0.135 * s]], W.cap);
  if (F || k.layer.startsWith('clockwork')) return;
  for (let i = 0; i < 4; i++) { const f = a + i * E, ow = i % 2 ? D0 : W0, od = i % 2 ? W0 : D0, n = max(2, round(ow / 0.42)); for (let j = 0; j < n; j++) { const c = frame(k, at(p, f, ((j + 0.5) / n - 0.5) * ow, od / 2), f), e = y + t1 + 0.02, H = cap * 0.56; k.sheet([0, 0.35, 0.7, 1].map((t) => [-1, 0, 1].map((u) => c((u * (1 - t * 0.55) * ow) / n / 2.3, e + H * (t < 1 ? t : 0.86), 0.03 + 0.05 * (1 - u * u) + t * t * 0.13))), W.cap, { flip: false }); } } // leaves round the bell of its cap
  if (y < 1) { shade(k, p, a, w, d, 0.85, 0.5); const g = pick(...p), f = a + floor(g * 4) * E, o = ((floor(g * 4) % 2 ? W0 : D0) / 2) + 0.055, q = frame(k, at(p, f, (g - 0.5) * 0.5, o), f); inkCrack(k, q(0, y + base + h * 0.12 + g * 2, 0), [cos(f), 0, sin(f)], [0, 1, 0], [-sin(f), 0, cos(f)], g * 91 + p[0], { l: 1.8 + 1.4 * g, w: 0.0085, t: g > 0.5 ? 1.2 : -1.3 }); }
}
// A round arch of cut stones between two radii, standing upright. z0, z1: its back and its front
export function voussoirs(k, p, a, y, r0, r1, z0, z1, c, { n = 0, from = -90, to = 90, gap = 0.012, seed = 1 } = {}) {
  const N = n || max(5, round(((to - from) / 180) * PI * r1 / 1.15) | 1), step = (to - from) / N; for (let i = 0; i < N; i++) { const t = ((from + (i + 0.5) * step) * PI) / 180, w = ((step / 2) * PI) / 180, e = 0.02 * (pick(i, seed) - 0.5), P = [[r0, -1], [r1, -1], [r1, 1], [r0, 1]].map(([r, s]) => { const v = t + s * (w - gap / r); return [(r + e) * sin(v), y + (r + e) * cos(v)]; }); if (r1 - r0 > 0) k.section(at(p, a, 0, (z0 + z1) / 2), a, P, z1 - z0 + e, c); }
}

/* ---------- limewashed joinery ---------- */
// A few blank books standing on a shelf, one of them leaning. x0: where they begin, L: how much room there is
function blanks(k, F, a, x0, y, z, L, h, seed) { let x = x0, i = 0; const n = 2 + floor(pick(seed, 2) * 6); while (i < n) { const w = 0.09 + 0.12 * pick(seed, i, 1), H = h * (0.55 + 0.3 * pick(i, seed)), d = 0.34 + 0.14 * pick(i, 3, seed), lean = i === n - 1 && n > 2 ? 0.28 : 0; if (x + w + H * lean > x0 + L) break; const P = [[0, 0], [w, 0], [w + H * lean, H], [H * lean, H]], lo = P.map(([u, v]) => F(x + u + (lean ? 0.03 : 0), y + v, z - d)), hi = P.map(([u, v]) => F(x + u + (lean ? 0.03 : 0), y + v, z)); k.prism(lo, hi, W.book, { b: 0.012, tone: 0.86 + 0.2 * pick(i, seed, 7) }); x += w + 0.008; i++; } }
const scroll = (k, A, B, r) => k.spindle(A, B, [[r, 0], [r, 0.985], [r * 0.8, 1], [r * 0.76, 0.96], [0, 0.96]], W.leaf, { n: 10 });
// Shelves that were cleared: limewashed boards, here one that has dropped at one end, there four books with nothing in them
export function shelves(k, p, a, w, h, d = 1.2, y = 0, { bays = max(1, round(w / 2.6)), seed = round(pick(...p) * 97), books = 0.32, open = false } = {}) {
  if (k.muted) return; const F = frame(k, p, a), rows = max(2, round((h - 0.9) / 0.92)), dy = (h - 0.95) / rows, bw = (w - 0.16) / bays, z1 = d / 2;
  if (!open) k.box(at(p, a, 0, -d / 2 + 0.05), w - 0.1, 0.07, y + 0.1, h - 0.3, W.ash, a); round4(k, at(p, a, 0, 0), w - 0.16, d - 0.16, a, y, SKIRT, W.oak, 0.9); round4(k, p, w - 0.14, d - 0.14, a, y + h - 0.4, CORNICE, W.oak, 0.95); k.box(p, w - 0.12, d - 0.12, y + h - 0.44, 0.1, W.ash, a);
  for (let i = 0; i <= bays; i++) k.box(at(p, a, -w / 2 + 0.08 + i * bw, 0), i === 0 || i === bays ? 0.13 : 0.08, d - 0.1, y + 0.2, h - 0.6, W.oak, a);
  for (let i = 0; i < bays; i++) for (let j = 0; j < rows; j++) { const r = pick(seed + i * 3.1, j, 5), x0 = -w / 2 + 0.12 + i * bw, x1 = x0 + bw - 0.08, Y = y + 0.42 + j * dy, drop = j > 0 && r > 0.93 ? dy * 0.72 : 0, Q = [[x0, Y - drop], [x1, Y], [x1, Y + 0.055], [x0, Y - drop + 0.055]]; k.prism(Q.map(([x, e]) => F(x, e, -z1 + 0.08)), Q.map(([x, e]) => F(x, e, z1 - 0.07)), W.oak, { b: 0.01 }); if (drop || far(k) || Y > k.y + 9) continue; if (r < books) blanks(k, F, a, x0 + 0.03 + (r > 0.16 ? bw * 0.3 : 0), Y + 0.055, z1 - 0.14 - 0.2 * r, bw - 0.2, dy, seed + i * 7 + j); else if (r < books + 0.07) scroll(k, F(x0 + 0.3, Y + 0.13, -z1 + 0.2), F(x0 + 0.42, Y + 0.13, z1 - 0.02), 0.075); else if (r > 0.86 && r < 0.93) { const u0 = x0 + 0.2, u1 = u0 + 0.62; k.leaf((s, t) => F(u0 + (u1 - u0) * s, Y + 0.07 - max(0, t - 0.45) * 1.05, z1 - 0.5 + min(0.45, t) * 1.0 + 0.03 * sin(s * 4 + t * 5)), 'white', { n: 3, m: 6 }); } }
  if (y < 0.3) shade(k, p, a, w, d, 0.6, 0.42);
}
export function tome(k, p, a, y, w, h) { const d = w * 0.75, t = min(0.045, h * 0.2); k.box(p, w, d, y, t, W.book, a); k.box(p, w, d, y + h - t, t, W.book, a); for (let i = 0; i < 3; i++) k.box(at(p, a, 0, -0.02 * w - 0.006 * (i % 2)), w * 0.955, d * 0.94, y + t + ((h - 2 * t) * i) / 3, (h - 2 * t) / 3 - 0.003, ['paper', [0.74, 0.73, 0.69]], a); const F = frame(k, p, a), n = 5; k.sheet(Array.from({ length: n + 1 }, (_, i) => { const u = -PI / 2 + (PI * i) / n; return [-1, 1].map((s) => F((s * w) / 2, y + h / 2 + (sin(u) * h) / 2, d * 0.47 + cos(u) * d * 0.06)); }), W.book, { flip: true }); for (const s of [-0.3, 0, 0.3]) k.box(at(p, a, s * w, d * 0.505), 0.035 * w, d * 0.06, y + 0.01, h - 0.02, ['paper', [0.86, 0.85, 0.82]], a); }
export function books(k, p, a, y, n, seed = pick(...p) * 50) { let Y = y; for (let i = 0; i < n; i++) { const h = 0.13 + 0.16 * pick(seed, i), w = 0.85 + 0.5 * pick(i, seed, 2) - i * 0.03; tome(k, at(p, a, 0.08 * (pick(i, seed) - 0.5), 0.08 * (pick(seed, i, 9) - 0.5)), a + 0.7 * (pick(seed, i, 4) - 0.5) + (pick(i, seed, 7) > 0.5 ? PI : 0), Y, w, h); Y += h + 0.004; } if (y < 0.1) shade(k, p, a, 1, 0.8, 0.4, 0.4); return Y; }
// A blank book left open on its back, its leaves standing in a fan
export function openBook(k, p, a, y, w = 1.1) { const d = w * 0.66, F = frame(k, p, a); for (const s of sides) { k.prism([[0, 0], [s * w * 0.52, 0], [s * w * 0.52, 0.03], [0, 0.03]].map(([x, e]) => F(x, y + e, -d / 2)), [[0, 0], [s * w * 0.52, 0], [s * w * 0.52, 0.03], [0, 0.03]].map(([x, e]) => F(x, y + e, d / 2)), W.book, { b: 0.006 }); k.sheet(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [-1, 1].map((v) => F(s * t * w * 0.49, y + 0.035 + 0.1 * sin(PI * min(1, t * 1.25 + 0.12)) ** 0.8 * (1 - 0.5 * t), v * d * 0.47)); }), W.leaf, { flip: s > 0 }); } shade(k, p, a, w, d, 0.25, 0.3); }

/* ---------- porcelain ---------- */
const POTS = [[[0.24, 0], [0.27, 0.05], [0.2, 0.12], [0.34, 0.4], [0.42, 0.75], [0.38, 1.0], [0.2, 1.22], [0.15, 1.36], [0.24, 1.5], [0.27, 1.53]], [[0.22, 0], [0.24, 0.04], [0.36, 0.26], [0.47, 0.6], [0.44, 0.86], [0.3, 1.0], [0.3, 1.08], [0.35, 1.12]], [[0.16, 0], [0.19, 0.05], [0.15, 0.1], [0.2, 0.34], [0.3, 0.72], [0.33, 1.02], [0.24, 1.3], [0.13, 1.46], [0.12, 1.66], [0.2, 1.8]]];
// lie: how far it has fallen over, broken: how much of it is left, from its foot up
export function pot(k, p, a, { s = 1, kind = 0, seed = pick(...p) * 31, lie = 0, broken = 1, y = 0 } = {}) {
  if (k.muted) return; const prof = POTS[kind % 3].map(([r, h]) => [r * s, h * s]), H = prof.at(-1)[1], R = max(...prof.map((q) => q[0])), b = k.warp({ o: [p[0], k.y + y + (lie ? R * 0.96 * sin(min(PI / 2, lie)) : 0), p[1]], a, pitch: 0, roll: lie }), n = 22; b.y = 0;
  const radius = (h) => { for (let i = 1; i < prof.length; i++) if (h <= prof[i][1]) { const [r0, h0] = prof[i - 1], [r1, h1] = prof[i]; return r0 + ((r1 - r0) * (h - h0)) / (h1 - h0 || 1); } return prof.at(-1)[0]; };
  const top = (t) => (broken >= 1 ? H : H * min(1, broken * (0.72 + 0.5 * abs(sin(t * 1.5 + seed)) + 0.26 * abs(sin(t * 4.3 + seed * 3)) - 0.12 * abs(sin(t * 9 + seed))))), m = 12, ring = (i, o) => Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, h = max(o ? 0.05 * s : 0, (top(t) * i) / m), r = max(0.02, radius(h) - o * 0.035 * s), q = at(p, t, r); return [q[0], h, q[1]]; });
  b.sheet(Array.from({ length: m + 1 }, (_, i) => ring(i, 0)), W.glaze, { around: true, tone: (t) => 0.86 + 0.16 * t }); b.sheet(Array.from({ length: m + 1 }, (_, i) => ring(i, 1)), W.glaze, { around: true, flip: true, tone: (t) => 0.4 + 0.5 * t }); b.sheet([ring(m, 0), ring(m, 1)], W.glaze, { around: true, tone: () => 1.05 });
  shade(k, lie ? at(p, a, 0, H * 0.4 * sin(lie)) : p, a, lie ? R * 1.6 : R, lie ? H * 0.8 : R, 0.45 * s, 0.55);
}
// Pieces of it, thrown from a point. Each is still curved
export function shards(k, p, n, r, seed = pick(...p) * 77, s = 1) {
  if (k.muted) return; for (let i = 0; i < n; i++) { // a broken plate of glaze: five or six corners, thick, a little hollow, its broken edge duller than its face
    const t = pick(seed, i) * TAU, q = at(p, t, r * pick(i, seed, 3) ** 0.7), w = s * (0.1 + 0.27 * pick(seed, i, 5) ** 2), a = pick(i, seed, 8) * 6, F = frame(k, q, a), up = pick(i, seed, 6) > 0.35, m = 5 + (i % 2), T = 0.028 + 0.05 * w, tip = 0.22 * (pick(seed, i, 9) - 0.3);
    const R = Array.from({ length: m }, (_, j) => { const u = ((j + 0.7 * pick(i, j, seed)) / m) * TAU, l = w * (0.62 + 0.5 * pick(j, seed, i)); return [cos(u) * l, sin(u) * l * 0.8]; }), H = ([x, z], o) => F(x, 0.03 + o + tip * (x + w) * 0.5 + (up ? 0.55 * (x * x + z * z) / w : 0.5 * w - 0.55 * (x * x + z * z) / w) * 0.8, z), tone = 0.8 + 0.2 * pick(i, seed, 2), face = (P, c, k1) => { const n0 = (P[1][2] - P[0][2]) * (P[2][0] - P[0][0]) - (P[1][0] - P[0][0]) * (P[2][2] - P[0][2]); k.polygon(n0 > 0 ? P : P.slice().reverse(), c, k1); };
    const mid = R.map(([x, z]) => [x * 0.5, z * 0.5]); for (let j = 0; j < m; j++) { const e = (j + 1) % m; face([H([0, 0], T), H(mid[j], T), H(mid[e], T)], W.glaze, tone * (up ? 0.86 : 1.04)); face([H(mid[j], T), H(R[j], T), H(R[e], T), H(mid[e], T)], W.glaze, tone); const S = [H(R[j], T), H(R[e], T), H(R[e], 0), H(R[j], 0)]; k.polygon(S, ['unwritten-chalk', [0.6, 0.58, 0.54]]); k.polygon(S.slice().reverse(), ['unwritten-chalk', [0.6, 0.58, 0.54]]); }
    if (w > 0.15) shade(k, q, a, w * 0.7, w * 0.6, w * 0.45, 0.3);
  }
}

/* ---------- dull brass ---------- */
// Eight arms, unlit candles. It hangs from y, or lies where it came down: roll is how far it has tipped
export function chandelier(k, p, a, y, o = {}) { (o.chain ? (f) => k.overhead(() => k.whole(f)) : (f) => k.whole(f))(() => branches(k, p, a, y, o)); }
function branches(k, p, a, y, { s = 1, lie = 0, pitch = 0, chain = 0, white = false } = {}) {
  if (k.muted) return; const c = white ? W.glaze : W.dull, b = k.warp({ o: [p[0], k.y + y, p[1]], a, roll: lie, pitch, scale: [s, s, s] }); b.y = 0; const F = (t, r, h) => { const q = at(p, t, r); return [q[0], h, q[1]]; };
  b.lathe(p, 0, [[0, 0], [0.07, 0.02], [0.1, 0.1], [0.05, 0.2], [0.16, 0.34], [0.22, 0.5], [0.16, 0.68], [0.07, 0.78], [0.06, 1.0], [0.12, 1.1], [0.1, 1.24], [0.05, 1.32], [0.045, 1.62], [0.09, 1.7], [0.04, 1.8], [0, 1.82]], c, { n: 14 });
  const n = 8; for (let i = 0; i < n; i++) { const t = (i / n) * TAU + 0.1 * (pick(i, p[0]) - 0.5), up = i % 2 ? 0.16 : 0, bent = lie && pick(i, p[1]) > 0.7 ? -0.3 : 0, R = i % 2 ? 1.12 : 1.42; b.tube([[0.12, 0.56], [0.34, 0.36], [0.62, 0.24], [0.94, 0.3], [1.0, 0.5 + bent * 0.4], [0.98, 0.72 + bent]].map(([r, h]) => F(t, (r * R) / 1.0, h + up)), (v) => 0.036 - 0.012 * v, c, { n: 6 }); b.tube([[0.3, 0.42], [0.42, 0.62], [0.58, 0.6], [0.56, 0.46]].map(([r, h]) => F(t, r * R, h + up)), 0.018, c, { n: 5 }); const q = at(p, t, 0.98 * R), h = 0.72 + bent + up; b.lathe(q, h, [[0, -0.03], [0.05, -0.02], [0.16, 0.03], [0.17, 0.05], [0.06, 0.05], [0.055, 0.13], [0, 0.13]], c, { n: 10 }); if (!(lie && pick(i, 7, p[0]) > 0.62)) b.lathe(q, h + 0.12, [[0.045, 0], [0.043, 0.36], [0.03, 0.39], [0.006, 0.4], [0.006, 0.46], [0, 0.46]], W.leaf, { n: 7 }); }
  if (chain) for (let i = 0; i < 4; i++) { const t = a + i * E; k.tube([F(t, 0.9 * s, 0), F(t, 0.1, 0)].map((q, j) => [q[0], k.y + y + (j ? 1.7 + 1.2 : 0.5) * s, q[2]]), 0.016, c, { n: 4, cap: false }); } if (chain) k.chain(p, y + 2.9 * s, y + 2.9 * s + chain, W.dull, 0.4, 0.028);
  if (lie) { shade(k, p, a, 1.5 * s, 1.3 * s, 0.9 * s, 0.55); const o = at(p, a, 0.3, 0.2 * s), P = Array.from({ length: 13 }, (_, i) => { const q = at(o, a, 0.5 * sin(i * 0.9) + i * 0.17, 1.2 * s + i * 0.17); return [q[0], k.y + 0.05, q[1]]; }); for (let i = 1; i < P.length; i++) { const m = mix(P[i - 1], P[i], 0.5), d = unit(sub(P[i], P[i - 1])), lean = i % 2 ? 0.12 : 0.8; k.tube(Array.from({ length: 11 }, (_, j) => { const t = (j / 10) * TAU, u = cos(t) * 0.15, v = sin(t) * 0.075; return [m[0] + d[0] * u - d[2] * v * cos(lean), m[1] + v * sin(lean) + (i % 2 ? 0 : 0.045), m[2] + d[2] * u + d[0] * v * cos(lean)]; }), 0.021, W.dull, { n: 5, cap: false }); } }
}
// A tower of brass pipe that stands in the pool and carries cloth. arms: brackets at its top
export function scaffold(k, p, a, h, { w = 2.6, d = 2.2, base = WATER - k.y - 0.4, arm = 0, step = 2.9 } = {}) {
  if (k.muted) return; const F = frame(k, p, a), r = far(k) ? 0.085 : 0.075, n = far(k) ? 4 : 7, T = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], tube = (A, B, q = r) => k.tube([A, B], q, W.dull, { n, cap: false }), L = round((h - base) / step), dy = (h - base) / L;
  for (const [x, z] of T) { tube(F(x, base, z), F(x, h + 0.5, z)); if (!far(k)) k.lathe(at(p, a, x, z), h + 0.5, [[0.11, 0], [0.12, 0.06], [0.05, 0.1], [0.11, 0.2], [0.08, 0.29], [0, 0.32]], W.dull, { n: 8 }); }
  for (let j = 1; j <= L; j++) for (let i = 0; i < 4; i++) { const [A, B] = [T[i], T[(i + 1) % 4]], y = base + j * dy; tube(F(A[0], y, A[1]), F(B[0], y, B[1]), r * 0.8); if ((i + j) % 2 && y > WATER - k.y) tube(F(A[0], y, A[1]), F(B[0], y - dy, B[1]), r * 0.62); if (!far(k)) k.lathe(at(p, a, ...A), y - 0.09, [[r, 0], [r * 1.7, 0.03], [r * 1.7, 0.15], [r, 0.18]], W.dull, { n: 8 }); }
  if (arm) { const s = sign(arm), l = abs(arm), y = h - 0.4, z = d / 2, x0 = (s * w) / 2, P = (u, e) => F(x0 + s * u, y + e, z); tube(P(0, 0), P(l, 0)); k.tube(Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * (PI / 2); return P(l * 0.72 * (1 - cos(t)) + 0.05, -l * 0.62 * (1 - sin(t)) - 0.05); }), 0.05, W.dull, { n: 6 }); k.tube(Array.from({ length: 16 }, (_, i) => { const t = i * 0.55, q = 0.32 * (1 - i / 17); return P(l * 0.5 + cos(t) * q, -0.42 + sin(t) * q); }), 0.028, W.dull, { n: 5 }); k.lathe(at(p, a, x0 + s * l, z), y - 0.12, [[0, 0], [0.1, 0.03], [0.13, 0.12], [0.06, 0.24], [0, 0.28]], W.dull, { n: 9 }); }
}

/* ---------- blank paper ---------- */
// Sheets that drifted together against something: they lie over each other, a few stand on edge
export function drift(k, p, a, w, d, n, { seed = pick(...p) * 41, size = 0.62, rise = 0.16, y = 0 } = {}) {
  if (k.muted) return; for (let i = 0; i < n; i++) { const u = (pick(seed, i) + pick(i, seed, 2)) / 2 - 0.5, v = pick(seed, i, 4) ** 1.5, q = at(p, a, u * w, v * d), t = pick(i, seed, 6) * 7, s = size * (0.75 + 0.6 * pick(i, seed, 8)), F = frame(k, q, t), H = y + rise * (1 - v) * (i / n) * (1 - abs(u) * 1.4) + 0.012 + 0.0016 * i, c = 0.05 + 0.2 * pick(seed, i, 9) ** 2, e = pick(i, 11, seed) * 6; k.leaf((S, T) => { const x = S - 0.5, z = T - 0.5, b = x * cos(e) + z * sin(e); return F(x * s, H + c * max(0, b + 0.12) ** 2 * 2.4 * s + 0.01 * sin(S * 6 + i), z * s * 1.45); }, 'white', { n: 3, m: 4, seed: i, tone: 0.9 + 0.2 * pick(i, seed, 12) }); }
  shade(k, at(p, a, 0, d * 0.35), a, w * 0.6, d * 0.5, 0.5, 0.2, 0.031);
}
// A long blank strip let down from above, its end rolled up on the floor or hanging free
export function strip(k, p, a, w, y, h, { roll = 0.4, out = 1.6, seed = pick(...p) * 9 } = {}) {
  if (k.muted) return; const F = frame(k, p, a), m = max(8, round(h * 0.8)), z = (t) => out * max(0, t - 0.62) ** 2 * 6.2 + 0.12 * sin(t * 7 + seed) * t, wob = (t) => 0.05 * w * sin(t * 5 + seed); k.leaf((s, t) => F((s - 0.5) * w + wob(t), y - t * h, z(t) + 0.05 * sin(s * 3 + t * 4 + seed)), 'white', { n: 4, m, tone: (t, s) => 0.9 + 0.1 * sin(t * 9 + s * 3) });
  k.box(at(p, a, wob(0)), w + 0.3, 0.09, y - 0.05, 0.1, W.dull, a); if (roll) { const e = [y - h, z(1) + roll * 0.75], P = Array.from({ length: 22 }, (_, i) => { const t = PI + i * 0.52, r = roll * (1 - i / 34); return [e[0] + sin(t) * r, e[1] + cos(t) * r]; }); k.sheet(P.map(([q, v]) => [-0.5, 0.5].map((s) => F(s * w * 0.985 + wob(1), q, v))), W.leaf, { both: true }); }
}
export function lantern(k, p, y) { k.made.lamp(k, p, y, 1.7, 0); }

/* ---------- things that stand about ---------- */
// A limewashed reading table: turned legs, a blank book open on it, clean sheets, a candle that was never lit
export function table(k, p, a, w = 3.4, d = 1.5, h = 1.05) {
  for (const x of sides) for (const z of sides) { const q = at(p, a, x * (w / 2 - 0.2), z * (d / 2 - 0.2)); k.lathe(q, 0, [[0.09, 0], [0.1, 0.06], [0.06, 0.12], [0.05, 0.3], [0.1, 0.44], [0.06, 0.52], [0.08, 0.62], [0.08, h - 0.2]], W.oak, { n: 9 }); } for (const z of sides) k.box(at(p, a, 0, z * (d / 2 - 0.2)), w - 0.4, 0.06, h - 0.22, 0.16, W.ash, a); k.box(at(p, a, 0, 0), w - 0.5, 0.09, 0.14, 0.08, W.oak, a);
  for (let i = 0; i < 4; i++) k.box(at(p, a, 0, (i - 1.5) * (d / 4)), w, d / 4 - 0.008, h - 0.08, 0.08, W.oak, a); openBook(k, at(p, a, -0.1 * w, 0.02), a + 0.12, h, 1.15); for (let i = 0; i < 4; i++) k.lying(at(p, a, w * (0.22 + 0.05 * i), 0.1 * (i - 1.5)), a + 0.5 * (i - 1), h + 0.004 + i * 0.008, 0.42, 'white', i); books(k, at(p, a, -0.37 * w, -0.12 * d), a + 0.3, h, 3); const c = at(p, a, 0.4 * w, -0.3 * d); k.lathe(c, h, [[0, 0], [0.13, 0], [0.14, 0.03], [0.04, 0.05], [0.035, 0.2], [0.08, 0.23], [0, 0.24]], W.dull, { n: 12 }); k.lathe(c, h + 0.23, [[0.045, 0], [0.043, 0.3], [0.03, 0.33], [0.005, 0.34], [0.005, 0.39], [0, 0.39]], W.leaf, { n: 7 }); shade(k, p, a, w, d, 0.4, 0.42);
}
export function coffer(k, p) { // of white porcelain, bound in brass, one hinge open
  k.box(p, 1.5, 0.92, 0.06, 0.54, W.glaze, 0); round4(k, p, 1.5, 0.92, 0, 0, [[0.05, 0], [0.05, 0.08], [0.02, 0.14], [0, 0.15]], W.dull); round4(k, p, 1.5, 0.92, 0, 0.5, [[0, 0], [0.04, 0.02], [0.04, 0.08], [0, 0.1]], W.dull); const F = frame(k, p, 0), n = 9, arc = (x, r) => Array.from({ length: n + 1 }, (_, i) => { const t = PI * (1 - i / n); return F(x, 0.6 + sin(t) * r * 0.7, cos(t) * r); });
  k.sheet([arc(-0.76, 0.47), arc(0.76, 0.47)], W.glaze, { flip: true, along: true }); for (const x of [-0.76, 0.76]) { const R = arc(x, 0.47); k.polygon(x < 0 ? R : R.slice().reverse(), W.glaze); } for (const x of [-0.56, 0, 0.56]) { k.sheet([arc(x - 0.05, 0.495), arc(x + 0.05, 0.495)], W.dull, { flip: true }); k.box(at(p, 0, x, 0), 0.1, 0.98, 0.05, 0.56, W.dull, 0); } k.box(at(p, 0, 0, 0.48), 0.26, 0.07, 0.4, 0.26, ['brass', INK.gilt], 0);
  k.tube(Array.from({ length: 17 }, (_, i) => { const t = (i / 16) * TAU; return F(0.34 * cos(t), 0.98 + 0.05 * sin(t * 2), 0.34 * sin(t) * 0.8); }), 0.022, ['brass', INK.gilt], { n: 6, closed: true }); shade(k, p, 0, 1.5, 0.95, 0.45, 0.5);
}
// wreck() of the grey model: a heap that blocks the way, each kind another
export function wreck(k, p, a, w, d, h, kind) {
  const P = (x, z) => at(p, a, x * w, z * d), s0 = pick(...p) * 60; if (kind === 'table') return table(k, p, a, w, d, h);
  if (kind === 'lustre') { chandelier(k, P(0, -0.05), a, 0.62, { s: Math.min(w, d) / 2.7, lie: 1.02 }); shards(k, p, 9, w * 0.62, s0, 0.8); drift(k, P(0, 0.3), a, w, d * 0.4, 5); return; }
  if (kind === 'pots') { pot(k, P(-0.3, -0.22), a, { s: h * 0.62, kind: 0 }); pot(k, P(0.2, -0.24), a + 1, { s: h * 0.72, kind: 2, broken: 0.66 }); pot(k, P(0.12, 0.02), a + 0.5 + s0, { s: h * 0.68, kind: 1, lie: 1.45, broken: 0.9 }); pot(k, P(-0.26, 0.16), a - 1.1, { s: h * 0.5, kind: 1, broken: 0.5 }); shards(k, P(0, 0.12), 24, w * 0.75, s0); return; }
  if (kind === 'books') { books(k, P(-0.26, -0.1), a + 0.2, 0, round(h / 0.2)); books(k, P(0.24, -0.16), a - 0.3, 0, round(h / 0.32)); books(k, P(0.05, 0.27), a + 0.8, 0, 2); openBook(k, P(0.42, 0.3), a + 0.5, 0.01, 1.1); drift(k, P(0, 0.35), a, w * 1.1, d * 0.5, 8); return; }
  shelves(k, p, a, w, h, d);
}
export function loom(k, p, a, w, h, n) { // two stone piers, a rail of brass between them, linen in two layers
  const s0 = pick(...p, w) * 10, l = w / n; for (const s of sides) { k.whole(() => pier(k, at(p, a, (s * w) / 2), a, h, 1.68, 1.93)); if (!far(k)) curtain(k, at(p, a, s * (w / 2 - 1.3), 0.62), a, 1.7, h - 1.1, h - 1.1, { tie: [0.6 + 0.08 * pick(s, ...p), 0.5, s], pool: 0.8, rings: false, seed: s0 + s * 2.7, fine: 1.5, still: true }); } k.box(p, w, 0.62, h - 0.72, 0.5, W.high, a); k.mould(at(p, a, -w / 2, 0.31), at(p, a, w / 2, 0.31), h - 0.3, CORNICE.map(([o, e]) => [o, e * 0.8]), W.high, { caps: false }); k.mould(at(p, a, w / 2, -0.31), at(p, a, -w / 2, -0.31), h - 0.3, CORNICE.map(([o, e]) => [o, e * 0.8]), W.high, { caps: false }); k.box(p, w, 0.62, h - 0.3, 0.34, W.high, a);
  const F = frame(k, p, a), y = h - 1.05; k.tube([F(-w / 2, y, 0.42), F(w / 2, y, 0.42)], 0.055, W.dull, { n: 7, cap: false }); for (let i = 0; i <= n; i++) k.bar3(F((i - n / 2) * l * 0.98, y, 0), F((i - n / 2) * l * 0.98, y, 0.46), 0.07, 0.1, W.dull);
  for (let i = 0; i < n; i++) { const c = (i + 0.5 - n / 2) * l, r = pick(s0, i), H = min(h > 19 ? h - 9 : 99, (h - 1.2) * (0.6 + 0.2 * pick(i, s0))); curtain(k, at(p, a, c, 0.4), a, l * 0.9, y - 0.1, H, { seed: s0 + i, sag: 0.25 + 0.3 * r }); const lie = min(5.5, l * (0.2 + 0.2 * r)); swag(k, F(c - l * 0.47, y + 0.05, 0.62), F(c + l * 0.47, y + (r > 0.6 ? -0.9 : 0.05), 0.62), lie, { depth: 1.3 + lie * 0.75, out: 0.7, seed: s0 + i, folds: 4 }); const u = (pick(i, s0, 4) - 0.5) * 0.2 * l; curtain(k, at(p, a, c + u, 0.54), a, l * (0.66 + 0.2 * pick(s0, i, 6)), y - 0.02, H * (0.32 + 0.14 * r), { seed: s0 + i * 3, sag: 0.7, hem: 0.55, rings: false, fine: 0.8 }); if (r > 0.55) curtain(k, at(p, a, c + (r > 0.75 ? 1 : -1) * l * 0.44, 0.66), a, 1.3, y, H * 0.46, { seed: s0 + i * 5, sag: 0.1, hem: 0.9, rings: false }); }
}
/* ---------- far and near walls ---------- */
// facade() of the grey model: a storey of cleared shelves, a gallery, and tall arches over it with cloth let down in them
export function facade(k, p, a, n, span = 12, h = 23) {
  const wall = at(p, a, 0, -1.08), low = h * 0.39, base = 0.83; k.made.foot(k, wall, span * n + 3, 6.56, a); k.box(wall, span * n + 3, 4.62, 0, base - 0.12, W.lime, a); k.mould(at(p, a, -(span * n + 3) / 2, 1.23), at(p, a, (span * n + 3) / 2, 1.23), base - 0.42, [[0, 0], [0.06, 0], [0.1, 0.14], [0.1, 0.3], [0, 0.32]], W.cap);
  for (let i = 0; i <= n; i++) pier(k, at(p, a, (i - n / 2) * span), a, h - 0.6, 2.6, 3.4, base);
  for (let i = 0; i < n; i++) {
    const t = at(p, a, (i + 0.5 - n / 2) * span), w = span - 2.4, F = frame(k, t, a), s0 = pick(...t) * 30; k.box(at(t, a, 0, -1.7), w + 0.6, 0.5, base, low - base, W.lime, a); shelves(k, at(t, a, 0, -0.86), a, w - 0.1, low - base - 0.5, 1.15, base, { seed: round(s0), books: 0.2 });
    k.box(at(t, a, 0, -0.3), w + 0.5, 3.2, low + 0.05, 0.3, W.lime, a); k.mould(at(t, a, -w / 2, 1.28), at(t, a, w / 2, 1.28), low - 0.3, CORNICE.map(([o, e]) => [o, e * 1.4]), W.cap, { caps: false }); k.made.rail(k, at(t, a, -w / 2, 1.2), at(t, a, w / 2, 1.2), low + 0.35);
    const r = w / 2 + 0.1, sy = h - 1.9 - r - 0.5; for (const z of [0.2]) { k.sweep(at(t, a, 0, z), a, sy, r, [[0, -0.5], [0, 0.5], [0.3, 0.5], [0.34, 0.42], [0.66, 0.42], [0.66, -0.42], [0.34, -0.42], [0.3, -0.5]], W.cap); for (const f of [0.38, -0.38]) spandrelOf(k, t, a, r - 0.02, sy, h - 1.6, z + f, W.lime, f > 0); }
    if (pick(s0, 1) > 0.3) curtain(k, at(t, a, 0, -0.5), a, w * 0.94, h - 1.9 - r * 0.3, h - low - 2.6 - r * 0.3, { seed: s0, sag: 0.8 }); const o = pick(s0, 2) - 0.5; if (o > 0.1) curtain(k, at(t, a, o * 3, 1.42), a, w * 0.42, low + 0.5, low * 0.62, { seed: s0 + 2, sag: 0.1, rings: false, hem: 0.5 }); else if (o < -0.1) strip(k, at(t, a, o * 4, 1.5), a, 1.5, low + 0.4, low - 0.2, { roll: 0.3, out: 0.9 }); else swag(k, F(-w * 0.42, low + 0.9, 1.4), F(w * 0.42, low + 0.9, 1.4), 1.6, { depth: 1.1, out: 0.3 });
  }
  for (const [y, d, e] of [[h - 1.7, 1.5, 0.9], [h - 0.86, 1.9, 0.3]]) k.box(at(p, a, 0, 0.1), span * n + 1.6, d, y, e, W.lime, a); for (const [f, z] of [[a, 1.05], [a + PI, 0.85]]) k.mould(at(p, f, -(span * n + 1.6) / 2, z), at(p, f, (span * n + 1.6) / 2, z), h - 0.9, CORNICE.map(([o, e]) => [o * 1.8, e * 1.7]), W.cap);
}
function spandrelOf(k, p, a, half, y0, y1, v, c, front) { const F = frame(k, p, a), n = 16, r = half; for (let i = 0; i < n; i++) { const [x0, x1] = [i, i + 1].map((j) => -r + (2 * r * j) / n), Y = (x) => y0 + sqrt(max(0, r * r - x * x)), P = [F(x0, Y(x0), v), F(x1, Y(x1), v), F(x1, y1, v), F(x0, y1, v)]; k.polygon(front ? P : P.reverse(), c); } }
// The hall goes on: rank behind rank of pale piers and let-down linen standing in the pool, until the cold air takes them
export function enclosure(k) {
  const P = k.c.lay.P.flatMap((p) => p.outline), lo = [0, 1].map((i) => min(...P.map((p) => p[i])) - 27), hi = [0, 1].map((i) => max(...P.map((p) => p[i])) + 27), mid = lerp(lo, hi, 0.5);
  for (let i = 0; i < 4; i++) {
    const a = i * E, w = hi[i % 2] - lo[i % 2], d = hi[1 - (i % 2)] - lo[1 - (i % 2)], n = ceil(w / 17), s = w / n; for (const [row, back] of [[0, 0], [1, 17]]) { const p = at(mid, a, 0, -d / 2 - back); for (let j = 0; j <= n; j++) { const q = at(p, a, s * (j - n / 2)), H = 46; k.slab(box2(q, 2.5, 2.9, a), -6, H + 6, W.lime, box2(q, 2.2, 2.5, a)); if (!row) { for (const y of [-3, 17]) moulded(k, q, 2.6, 3, a, y, [[0, 0], [0.4, 0.3], [1.0, 0.3], [1.3, 0]], W.cap); } if (j === n) continue; const t = at(q, a, s / 2), r = pick(i, j, row), top = 27 + 8 * r; curtain(k, at(t, a, 0, 0.6), a, s * (0.62 + 0.24 * pick(j, i)), top, top - 1 - 9 * pick(j, row, i), { seed: r * 9, sag: 1.4, rings: false }); if (!row) swag(k, frame(k, t, a)(-s / 2 + 1, top + 3, 1), frame(k, t, a)(s / 2 - 1, top + 3, 1), 4 + 3 * r, { depth: 3.4, out: 1.2, seed: r * 7 }); if (!row) { k.box(t, s, 1.3, 38.5, 1.6, W.lime, a); k.sweep(t, a, 38.6 - s * 0.42, s * 0.42, [[0, -0.6], [0, 0.6], [0.9, 0.6], [0.9, -0.6]], W.cap, { n: 9 }); } } }
  }
  // The roof is of clouded glass between white beams, seen from below only
  const H = 46, nx = round((hi[0] - lo[0]) / 24), nz = round((hi[1] - lo[1]) / 24), [x0, z0] = lo, [x1, z1] = hi, V = (x, z) => [x, H, z]; k.polygon([V(x0, z0), V(x1, z0), V(x1, z1), V(x0, z1)], ['glow', [0.66, 0.74, 0.8]], 1);
  const under = (A, B, w, y) => { const v = A[0] === B[0] ? [w, 0] : [0, w], Q = (q, s, e) => [q[0] + v[0] * s, e, q[1] + v[1] * s], f = v[0] ? 1 : -1, put = (R) => k.polygon(f > 0 ? R : R.slice().reverse(), W.lime, 1); put([Q(A, -1, y), Q(A, 1, y), Q(B, 1, y), Q(B, -1, y)]); put([Q(A, 1, y), Q(A, 1, H), Q(B, 1, H), Q(B, 1, y)]); put([Q(A, -1, H), Q(A, -1, y), Q(B, -1, y), Q(B, -1, H)]); };
  for (let i = 0; i <= nx; i++) under([x0 + ((x1 - x0) * i) / nx, z0], [x0 + ((x1 - x0) * i) / nx, z1], 0.8, H - 2.6); for (let i = 0; i <= nz; i++) under([x0, z0 + ((z1 - z0) * i) / nz], [x1, z0 + ((z1 - z0) * i) / nz], 0.45, H - 1.5);
}
void lerp; void len; void angle; void box2; void ceil; void sqrt; void add; void INK;
