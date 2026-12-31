// Shelves as the paintings of both levels have them: cases with rounded heads between panelled posts, storey over storey, a gallery with
// turned balusters in front of each. Books are single below eye level, runs of five or six further up, one face to a shelf far away.
import { SPINES, SHELF, CASE } from './pictures.js';
import { CORNICE, SKIRT, round4, KIT } from './kit.js';
import { raw, cut, face, frameOf, sconce, scroll, pile, far, m, pick, at, sides, E, INK, DARK } from './arrival-parts.js';

const { min, max, floor, round, ceil, sin, cos, sqrt, PI, abs } = Math;
const C = DARK;

/* ---------- what stands in a case ---------- */
// One shelf of books on a board at y, z: where their backs come to. level 2: every book, 1: in runs, 0: one face
export function row(k, f, x0, x1, y, h, z, seed, level) {
  if (k.muted) return; const L = k.lot('spines'), ink = INK.spine, { V, n, u } = f, R = (i) => pick(seed * 1.37, i, x0 + y * 3.1), j = floor(R(1) * SHELF.rows), list = SPINES[j], v1 = (j + 1) / SHELF.rows, all = 0.97 / SHELF.rows;
  const flat = (a, b, u0, u1, e, t, H = h * 0.95, v0 = v1 - all) => { const id = [[a, 0, u0, v1], [b, 0, u1, v1], [b, H, u1, v0], [a, H, u0, v0]].map(([X, Y, U, W]) => L.v(V(X, y + Y, e), n, ink, t, U, W)); L.t(id[0], id[1], id[2]); L.t(id[0], id[2], id[3]); };
  if (!level) { const s = R(2); return flat(x0, x1, s, s + (x1 - x0) / SHELF.long, z, 0.9); }
  let x = x0 + 0.02, i = floor(R(3) * list.length), c = 0, gap = true; const k1 = h / SHELF.high;
  while (x < x1 - 0.1 && c < 90) {
    const r = R(10 + c), r2 = R(130 + c); c++;
    if (r < (level > 1 ? 0.035 : 0.1)) { x += 0.14 + 0.45 * r2; gap = true; continue; }
    if (r > (level > 1 ? 0.976 : 0.9) && x + 0.62 < x1) { let Y = y + 0.002; for (let e = 0; e < (level > 1 ? 3 : 1); e++) { const t = 0.07 + 0.07 * R(e + c * 3); if (Y + t > y + h * 0.9) break; cut(k, f, x + 0.3, 0.5 - 0.05 * e, z - 0.02 + 0.03 * e, 0.36, Y, t, ['leather', [INK.leather, [0.15, 0.085, 0.05], [0.06, 0.066, 0.075]][(c + e) % 3]], e ? 'ftr' : 'fr', 0.8 + 0.5 * r2); Y += t; } x += 0.62; gap = true; continue; } // laid flat by somebody in a hurry
    if (level === 1) { const q = 3 + floor(r2 * 5); let w = 0; const a = i % list.length; let b = a; for (let e = 0; e < q && b < list.length; e++, b++) w += list[b].w * k1; w = min(w, x1 - x - 0.01); flat(x, x + w, list[a].u0, list[b - 1].u1, z - 0.07 * R(60 + c), 0.72 + 0.5 * R(90 + c)); i = b; x += w + 0.004; gap = false; continue; }
    const b = list[i++ % list.length], w = b.w * k1 * (0.95 + 0.25 * r2); if (x + w > x1) break; const H = h * 0.95 * b.tall * (0.88 + 0.12 * R(40 + c)), lean = gap && r > 0.5 && x + w + H * 0.2 < x1 ? 0.17 : 0, e = z - 0.1 * r2 * r2, t = 0.78 + 0.45 * R(70 + c), v0 = v1 - b.tall / SHELF.rows, P = (s, q, o) => V(x + s * w + q * H * lean, y + q * H, o);
    const col = [[0, e - 0.028], [0.5, e], [1, e - 0.028]].map(([s, o]) => [0, 1].map((q) => L.v(P(s, q, o), [n[0] + u[0] * (s - 0.5) * 1.7, 0, n[2] + u[2] * (s - 0.5) * 1.7], ink, t, b.u0 + s * (b.u1 - b.u0), q ? v0 : v1))); for (const s of [0, 1]) { L.t(col[s][0], col[s + 1][0], col[s + 1][1]); L.t(col[s][0], col[s + 1][1], col[s][1]); }
    const side = (Q, N) => { const id = Q.map((p) => L.v(p, N, ink, t * 0.6, (b.u0 + b.u1) / 2, (v0 + v1) / 2)); L.t(id[0], id[1], id[2]); L.t(id[0], id[2], id[3]); }; side([P(0, 1, e - 0.028), P(1, 1, e - 0.028), P(1, 1, e - 0.32), P(0, 1, e - 0.32)], [0, 1, 0]); if (gap) side([P(0, 0, e - 0.32), P(0, 0, e - 0.028), P(0, 1, e - 0.028), P(0, 1, e - 0.32)], [-u[0], 0, -u[2]]); if (lean || r2 < 0.2) side([P(1, 0, e - 0.028), P(1, 0, e - 0.32), P(1, 1, e - 0.32), P(1, 1, e - 0.028)], u);
    x += w + (lean ? H * lean + 0.01 : 0.003); gap = false;
  }
}
// Shelves of books, a lattice of pigeonholes, or drawers, from x0 to x1 and y0 to y1; z: the front edge of the boards
export function fill(k, f, x0, x1, y0, y1, z, kind, seed = 0, level = far(k) ? 0 : y0 < 5 ? 2 : 1) {
  const w = x1 - x0, h = y1 - y0, c = (x0 + x1) / 2, a = f.a; cut(k, f, c, w, z - 0.42, 0, y0, h, ['walnut', [0.034, 0.023, 0.018]]);
  if (kind === 'holes') {
    const nx = max(1, round(w / 0.42)), ny = max(1, round(h / 0.42)), dx = w / nx, dy = h / ny, U = pick(seed, 1) * 0.8 - (pick(seed, 1) * 0.8) % 0.2, W = pick(seed, 2) * 0.8 - (pick(seed, 2) * 0.8) % 0.2; k.card([f.V(x0, y0, z - 0.12), f.V(x1, y0, z - 0.12), f.V(x1, y1, z - 0.12), f.V(x0, y1, z - 0.12)], [U, W, U + nx * 0.2, W + ny * 0.2], ['holes', INK.spine], 0.72);
    if (level) { for (let i = 0; i <= nx; i++) cut(k, f, x0 + i * dx, i % 4 ? 0.035 : 0.07, z + 0.01, 0.16, y0, h, C.cap, 'flr', 0.8 + 0.3 * pick(i, seed)); for (let j = 0; j <= ny; j++) cut(k, f, c, w, z - 0.005, 0.15, y0 + j * dy - 0.018, 0.036, C.cap, 'ftb', 0.8 + 0.3 * pick(seed, j)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const r = pick(i + seed, j, x0); if (r > (y0 + j * dy < 5 ? 0.16 : 0.05)) continue; const X = x0 + (i + 0.3 + 3 * r) * dx, Y = y0 + j * dy + 0.09; scroll(k, f.V(X, Y, z - 0.12), f.V(X + 0.02, Y, z + 0.06 + r), 0.062, i + j); } }
    return;
  }
  if (kind === 'drawers') {
    const nx = max(1, round(w / 0.7)), ny = max(1, round(h / 0.52)), dx = w / nx, dy = h / ny, ink = [0.98, 0.84, 0.72]; if (level < 2) { const s = floor(pick(seed, 3) * 3) / 3; k.card([f.V(x0, y0, z - 0.03), f.V(x1, y0, z - 0.03), f.V(x1, y1, z - 0.03), f.V(x0, y1, z - 0.03)], [s, 0, s + nx / 3, ny / 4], ['drawers', ink], 0.72); return; }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const r = pick(i + seed, j, x0), I = (i + j * 2 + seed) % 3, J = (j * 3 + i) % 4, o = z - 0.05 + 0.05 * r + (r > 0.975 ? 0.3 : 0), X0 = x0 + i * dx + 0.018, X1 = x0 + (i + 1) * dx - 0.018, Y0 = y0 + j * dy + 0.015, Y1 = Y0 + dy - 0.03, g = [(I + 0.5) / 3, J / 4 + 0.012, (I + 0.5) / 3 + 0.03, J / 4 + 0.03], D = ['drawers', ink], b = z - 0.12, t = 0.62 + 0.4 * pick(j, i, seed); k.card([f.V(X0, Y0, o), f.V(X1, Y0, o), f.V(X1, Y1, o), f.V(X0, Y1, o)], [I / 3 + 0.01, J / 4 + 0.01, (I + 1) / 3 - 0.01, (J + 1) / 4 - 0.01], D, t); k.card([f.V(X0, Y1, o), f.V(X1, Y1, o), f.V(X1, Y1, b), f.V(X0, Y1, b)], g, D, t); if (r > 0.6) { k.card([f.V(X1, Y0, o), f.V(X1, Y0, b), f.V(X1, Y1, b), f.V(X1, Y1, o)], g, D, t * 0.7); k.card([f.V(X0, Y0, b), f.V(X0, Y0, o), f.V(X0, Y1, o), f.V(X0, Y1, b)], g, D, t * 0.7); } }
    return;
  }
  const n = max(1, round(h / 0.66)), dy = h / n; for (let j = 0; j < n; j++) { const Y = y0 + j * dy; cut(k, f, c, w, z + 0.01, 0.42, Y - 0.03, 0.06, C.cap, 'ftb', 0.75 + 0.4 * pick(j, seed)); if (!k.white) row(k, f, x0, x1, Y + 0.03, dy - 0.06, z - 0.05, seed * 7 + j, level > 1 && Y > 3.9 ? 1 : level); } // over a man's reach the books stand in runs
}
// The board over a case, cut out in a flat round. rise: how high the round is
function head(k, f, x0, x1, y0, y1, z, rise, c = C.post) { const n = 6, w = x1 - x0, Y = (i) => y0 + rise * sqrt(max(0, 1 - ((2 * i) / n - 1) ** 2)); for (let i = 0; i < n; i++) face(k, [f.V(x0 + (w * i) / n, Y(i), z), f.V(x0 + (w * (i + 1)) / n, Y(i + 1), z), f.V(x0 + (w * (i + 1)) / n, y1, z), f.V(x0 + (w * i) / n, y1, z)], f.n, c, 0.94); k.sheet(Array.from({ length: n + 1 }, (_, i) => [f.V(x0 + (w * i) / n, Y(i), z - 0.3), f.V(x0 + (w * i) / n, Y(i), z)]), c, { tone: (t, u) => 0.5 + 0.7 * u, flip: true }); if (!far(k)) k.sheet(Array.from({ length: n + 1 }, (_, i) => [f.V(x0 + (w * i) / n, Y(i), z + 0.03), f.V(x0 + (w * i) / n, Y(i) + 0.09, z + 0.03)]), C.trim, { flip: true }); }
// The front of one bay: `n` cases side by side with rounded heads. dado: how high the cupboards under them are, 0 for none
export function cases(k, f, x0, x1, y0, y1, z, kind, { n = max(1, round((x1 - x0) / 3)), dado = 0, seed = 0, level, rise = 0.55, post = 0.26 } = {}) {
  const w = (x1 - x0) / n, a = f.a, top = y1 - 0.24, near = !far(k);
  for (let i = 0; i < n; i++) { const l = x0 + i * w + (i ? post / 2 : 0.02), r = x0 + (i + 1) * w - (i < n - 1 ? post / 2 : 0.02), e = kind === 'books' ? rise : rise * 0.6; fill(k, f, l, r, y0 + dado + 0.04, top - 0.02, z - 0.08, kind, seed + i * 3, level); head(k, f, l, r, top - e, y1, z, e - 0.06); }
  for (let i = 1; i < n; i++) { const x = x0 + i * w; cut(k, f, x, post, z + 0.03, 0.5, y0 + dado, y1 - y0 - dado, C.post, 'flr'); if (near) cut(k, f, x, post * 0.5, z + 0.08, 0.06, y0 + dado + 0.2, y1 - y0 - dado - 0.62, C.trim, 'flr'); }
  if (dado) { cut(k, f, (x0 + x1) / 2, x1 - x0, z + 0.03, 0.46, y0, dado, C.deep, 'ft'); k.mould(f.q(x0, z + 0.02), f.q(x1, z + 0.02), y0 + dado - 0.1, [[0, 0], [0.05, 0.02], [0.08, 0.07], [0.08, 0.12], [-0.3, 0.13]], C.trim, { caps: false }); for (let i = 0; i < n * 2; i++) { const g = (x1 - x0) / (n * 2), c = x0 + (i + 0.5) * g; cut(k, f, c, g - 0.2, z + 0.065, 0.05, y0 + 0.26, dado - 0.5, C.post, 'ftlr'); if (near) cut(k, f, c, g - 0.46, z + 0.095, 0.05, y0 + 0.38, dado - 0.74, C.cap, 'ftlr', 1.1); } k.mould(f.q(x0, z), f.q(x1, z), y0, SKIRT.map(([o, h]) => [o * 0.6, h * 0.45]), C.cap, { caps: false }); }
}

/* ---------- joinery ---------- */
// A square post cased in panels, on a stone foot, with a moulded cap. z0 to z1: from its back to its front
export function post(k, f, x, z0, z1, w, y0, y1, { foot = 1, cap = 0.7, panels = 1, stone = false } = {}) {
  const { q } = f, a = f.a, d = z1 - z0, c = q(x, (z0 + z1) / 2), P = stone ? C.foot : C.post, near = !far(k), H = y1 - y0;
  if (foot) { k.box(c, w + 0.24, d + 0.24, y0, foot * 0.42, C.foot, a); k.box(c, w + 0.14, d + 0.14, y0 + foot * 0.42, foot * 0.44, C.foot, a); k.box(c, w + 0.06, d + 0.06, y0 + foot * 0.86, foot * 0.14, stone ? C.foot : C.cap, a); }
  raw(k, c, w, d, y0 + foot, H - foot - cap, P, a); if (near && !stone) for (let i = 0; i < panels; i++) { const e = (H - foot - cap) / panels, y = y0 + foot + i * e; for (const s of sides) cut(k, f, x + s * (w / 2 - 0.09), 0.16, z1 + 0.045, 0.05, y + 0.06, e - 0.12, C.cap, 'flr', 1.05); for (const v of [0.06, e - 0.24]) cut(k, f, x, w - 0.34, z1 + 0.045, 0.05, y + v, 0.18, C.cap, 'ftb'); cut(k, f, x, w - 0.62, z1 + 0.027, 0.03, y + 0.42, e - 0.84, C.trim, 'f', 0.9); }
  if (cap) for (const [o, h0, h1, col] of [[0.05, 0, 0.14, C.cap], [0.02, 0.14, 0.46, P], [0.1, 0.46, 0.62, C.trim], [0.18, 0.62, 0.84, C.cap], [0.25, 0.84, 1, C.cap]]) (near && y1 < 12 ? k.box(c, w + 2 * o, d + 2 * o, y1 - cap + h0 * cap, (h1 - h0) * cap, stone ? C.foot : col, a) : raw(k, c, w + 2 * o, d + 2 * o, y1 - cap + h0 * cap, (h1 - h0) * cap, stone ? C.foot : col, a));
}
const LITE = [[0.026, 0], [0.046, 0.34], [0.026, 0.78]]; // seen from across the water
const TURN = [[0.035, 0], [0.022, 0.14], [0.046, 0.34], [0.02, 0.62], [0.034, 0.78]];
export function balusters(k, A, B, y, h = 1.05, { step = 0.42, post: every = 3.2, n = 6 } = {}) {
  if (k.muted) return; const l = Math.hypot(B[0] - A[0], B[1] - A[1]), a = Math.atan2(B[1] - A[1], B[0] - A[0]), P = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], c = P(0.5); if (l < 0.3) return; raw(k, c, l, 0.18, y + 0.07, 0.09, C.cap, a); raw(k, c, l, 0.13, y + h - 0.14, 0.07, C.cap, a, 0.8); k.box(c, l, 0.22, y + h - 0.08, 0.09, C.trim, a);
  const m_ = max(1, round(l / every)); for (let i = 0; i <= m_; i++) { const q = P(min(1 - 0.1 / l, max(0.1 / l, i / m_))); raw(k, q, 0.24, 0.24, y, h + 0.04, C.post, a); k.box(q, 0.32, 0.32, y + h + 0.04, 0.08, C.cap, a); } const N = round(l / step); for (let i = 0; i < N; i++) { const t = (i + 0.5) / N, near = abs(t * m_ - round(t * m_)) * (l / m_); if (near < 0.2) continue; k.lathe(P(t), y + 0.15, (n < 6 ? LITE : TURN).map(([r, e]) => [r, (e / 0.78) * (h - 0.29)]), C.post, { n: far(k) ? 4 : n }); }
}
// A gallery along the front, from x0 to x1: its floor at y, z0 to z1. arms: where the curved brackets under it stand
export function gallery(k, f, x0, x1, y, z0, z1, arms = [], { iron = true, step, n: round_ } = {}) {
  const { q, V } = f, a = f.a, c = (x0 + x1) / 2, w = x1 - x0; raw(k, q(c, (z0 + z1) / 2), w, z1 - z0, y - 0.14, 0.14, C.deep, a, 0.8); k.floor([q(x0, z0), q(x1, z0), q(x1, z1), q(x0, z1)], y + 0.004, ['plank', INK.deck]); k.mould(q(x0, z1 - 0.02), q(x1, z1 - 0.02), y - 0.36, [[-0.2, 0], [0, 0.02], [0, 0.16], [0.06, 0.2], [0.06, 0.3], [0.1, 0.34], [0.1, 0.4], [-0.1, 0.41]], C.cap); if (!far(k)) raw(k, q(c, z1 + 0.012), w, 0.02, y - 0.3, 0.05, C.fine, a);
  for (const x of arms) { const r = min(1.7, z1 - z0 - 0.15), n = far(k) ? 4 : 5, I = iron ? C.strap : C.cap; k.beam(Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * PI / 2; return V(x, y - 0.2 - r * (1 - sin(t)), z0 + 0.1 + r * (1 - cos(t))); }), 0.15, 0.14, I, { up: f.u }); raw(k, q(x, z0 + 0.06), 0.24, 0.1, y - 0.4 - r, r * 0.6, I, a); if (!far(k) && y < 9) k.sweep(q(x, z0 + 0.1), a + E, y - 0.2 - r * 0.32, r * 0.24, [[0, -0.04], [0, 0.04], [0.05, 0.04], [0.05, -0.04]], I, { from: 0, to: 360, n: 8 }); }
  balusters(k, q(x0 + 0.05, z1 - 0.14), q(x1 - 0.05, z1 - 0.14), y, 1.05, { step, n: round_ });
}
// Paper let down over a railing, longer than anybody reads
export function strip(k, f, x, y, z, w, l, seed = 1) { const { V } = f; k.leaf((s, t) => { const d = t * (l + 0.5), over = d < 0.5; const Y = over ? y - 0.25 + d * 0.5 + 0.02 : y - (d - 0.5), Z = over ? z - 0.3 + d * 0.62 : z + 0.03 + 0.05 * sin(t * 9 + seed) * t + 0.35 * max(0, t - 0.86) ** 1 * 2; return V(x + (s - 0.5) * w + 0.05 * sin(t * 5 + seed) * t, Y, Z + 0.03 * sin(s * 6 + seed) * t); }, pick(seed, 2) > 0.4 ? 'print' : 'struck', { n: 4, m: 14, seed }); }

/* ---------- walls of shelves across the water ---------- */
// In place of a facade of books or drawers: n bays of `span`, h high, over the ink. The piers, their collision and the arches keep their place
export function bookwall(k, p, a, n, span = 12, h = 23, kind = 'books') {
  const f = { ...frameOf(k, p, a), a }, { q, V } = f, w = n * span, W = 1.5, z = 0.35, seed = round(abs(p[0] * 3 + p[1] * 7)) % 50, top = h - span * 0.5 - 0.7, tiers = max(1, round((top - 1.2) / 6.2)), th = (top - 1.2) / tiers, Y = (i) => 1.2 + i * th;
  KIT.foot(k, q(0, -1.3), w + 3.4, 6.2, a); raw(k, q(0, -2.6), w + 2.4, 2.6, 0, h - 0.4, C.wall, a, 0.8);
  // dark arches in the footing, where the ink goes on under the building
  for (let i = 0; i < n * 3; i++) { const x = -w / 2 + ((i + 0.5) * span) / 3, r = span * 0.105, P = Array.from({ length: 9 }, (_, j) => { const t = PI * (j / 8); return V(x + cos(t) * r, -2.4 + sin(t) * r * 0.95 - p.length * 0, 1.84); }); face(k, [...P, V(x - r, -4.9, 2.06), V(x + r, -4.9, 2.06)], f.n, ['iron', [0.01, 0.01, 0.012]]); k.sheet(P.map((_, j) => { const t = PI * (j / 8); return [r, r + 0.26].map((e) => V(x + cos(t) * e, -2.4 + sin(t) * e * 0.95, 1.92)); }), C.foot, { flip: false }); }
  k.mould(q(-w / 2 - 1.2, 1.7), q(w / 2 + 1.2, 1.7), 0, [[-0.2, 0], [0.1, 0.02], [0.1, 0.3], [0, 0.4], [-0.2, 0.5], [-1.6, 0.52]], C.foot); raw(k, q(0, 0.3), w, 1.5, 0, 1.2, C.foot, a, 0.9);
  for (let i = 0; i <= n; i++) { const x = (i - n / 2) * span; post(k, f, x, -1.4, 0.95, W, 0.4, top + 0.5, { foot: 1.1, cap: 0.9, panels: tiers }); sconce(k, q(x, 0.98), a, 3.6 + 0.4 * pick(i, seed), 2, 1.35); for (let j = 1; j < tiers; j++) if (kind === 'drawers' || (i + j + seed) % 2) sconce(k, q(x, 0.98), a, Y(j) + 3.4, kind === 'drawers' ? 2 : 1, 1.3); }
  for (let i = 0; i < n; i++) {
    const x0 = (i - n / 2) * span + W / 2, x1 = x0 + span - W, c = (x0 + x1) / 2; for (let j = 0; j < tiers; j++) cases(k, f, x0, x1, Y(j) + 0.02, Y(j + 1) - 0.5, z, kind, { dado: j ? 0 : 0.9, seed: seed + i * 7 + j * 3, level: 1, n: round((x1 - x0) / 2.7) });
    for (let j = 1; j <= tiers; j++) { gallery(k, f, x0 - W / 2 + 0.02, x1 + W / 2 - 0.02, Y(j), z, 2.0, j < tiers || true ? [x0 + 0.3, x1 - 0.3] : [], { step: j > 1 ? 1.3 : 0.8, n: 4 }); if (pick(i, j, seed) > 0.45) strip(k, f, x0 + (x1 - x0) * (0.2 + 0.6 * pick(seed, i, j)), Y(j) + 0.95, 1.98, 0.85, 2.6 + 1.6 * pick(j, i), seed + i + j); }
    // the last storey stands in the round of the arch
    const r = (x1 - x0) / 2 + 0.05, y = top + 0.5; KIT.rib(k, q(c, 0.1), a, y, r + 0.75, 1.7, 0.75); const N = 7; for (let e = 0; e < N; e++) { const u0 = -r + (2 * r * e) / N, u1 = u0 + (2 * r) / N, H = sqrt(max(0, r * r - max(abs(u0), abs(u1)) ** 2)); if (H + 0.5 > 0.9) fill(k, f, c + u0 + 0.04, c + u1 - 0.04, Y(tiers) + 0.05, y + H - 0.02, z - 0.25, 'books', seed + e + i * 5, 1); cut(k, f, c + u1, 0.14, z - 0.15, 0.5, Y(tiers), y + sqrt(max(0, r * r - u1 * u1)) - Y(tiers), C.post, 'flr'); }
    for (const s of sides) { const P = Array.from({ length: 8 }, (_, e) => { const t = (e / 7) * PI / 2; return V(c + s * (r + 0.6) * cos(t), y + (r + 0.6) * sin(t), 0.6); }), corner = V(c + s * (r + W / 2), h - 0.5, 0.6); for (let e = 1; e < 8; e++) face(k, [corner, P[e - 1], P[e]], f.n, C.wall, 0.9); face(k, [corner, P[7], V(c, h - 0.5, 0.6)], f.n, C.wall, 0.9); face(k, [corner, P[0], V(c + s * (r + W / 2), y, 0.6)], f.n, C.wall, 0.9); }
    if (pick(i, seed) > 0.35) KIT.ladder(k, q(c + (pick(seed, i) - 0.5) * 5, 1.4), a, 0.5, Y(1) + 0.6, 0.9);
  }
  k.mould(q(-w / 2 - 1.2, 0.75), q(w / 2 + 1.2, 0.75), h - 0.75, CORNICE.map(([o, e]) => [o * 2.4, e * 1.8]), C.cap); raw(k, q(0, -1.3), w + 2.4, 4.1, h - 0.6, 0.55, C.cap, a);
}

/* ---------- cases that stand in a room ---------- */
// In place of the kit's cabinet: the same box, its front in bays with rounded heads, two storeys if it is tall
export function cabinet(k, p, a, w, h, d = 2.6, kind = 'books', bays = 1, y = 0) {
  const f = { ...frameOf(k, p, a), a }, { q } = f, z = d / 2 - 0.12, B = w / bays, W = min(0.6, B * 0.12), seed = round(abs(p[0] * 7 + p[1] * 13)) % 60 + bays, two = h > 11, mid = y + h * 0.49 + 0.38; raw(k, q(0, -0.24), w - 0.1, d - 0.56, y, h - 0.02, C.deep, a);
  round4(k, p, w - 0.1, d - 0.1, a, y, SKIRT, C.cap); round4(k, p, w - 0.12, d - 0.12, a, y + h - 0.5, CORNICE.map(([o, e]) => [o * 1.15, e * 1.2]), C.cap); raw(k, p, w - 0.16, d - 0.16, y + h - 0.12, 0.1, C.post, a);
  for (let i = 0; i <= bays; i++) { const x = -w / 2 + i * B + (i === 0 ? W / 2 : i === bays ? -W / 2 : 0); post(k, f, x, z - 0.5, z + 0.1, W, y, y + h - 0.45, { foot: 0.5, cap: 0.5, panels: two ? 3 : max(1, round(h / 4)) }); }
  for (let i = 0; i < bays; i++) { const x0 = -w / 2 + i * B + (i ? W / 2 : W), x1 = -w / 2 + (i + 1) * B - (i < bays - 1 ? W / 2 : W), o = { seed: seed + i * 5, dado: h > 5 ? 0.85 : 0 }; if (two) { cases(k, f, x0, x1, y + 0.02, y + h * 0.49 - 0.1, z, kind, { ...o, level: far(k) ? 0 : 2 }); cases(k, f, x0, x1, mid, y + h - 0.5, z, kind, { ...o, dado: 0, seed: seed + 31 + i, level: far(k) ? 0 : 1 }); } else cases(k, f, x0, x1, y + 0.02, y + h - 0.5, z, kind, o); }
  if (d > 1) for (const s of sides) { const g = { ...frameOf(k, q(s * (w / 2 - 0.05), 0), a - s * E), a: a - s * E }; for (let j = 0, N = max(1, round(h / 4.2)); j < N; j++) { const e = (h - 1.1) / N, Y = y + 0.55 + j * e; for (const u of sides) cut(k, g, u * (d / 2 - 0.24), 0.3, 0.07, 0.08, Y, e, C.post, 'flr'); for (const v of [0, e - 0.22]) cut(k, g, 0, d - 0.5, 0.07, 0.08, Y + v, 0.22, C.cap, 'ftb'); cut(k, g, 0, d - 1.0, 0.045, 0.05, Y + 0.42, e - 0.84, C.trim, 'f', 0.9); } }
  if (!far(k) && w > 15 && k.part.kind !== 'vault') for (let i = 0; i <= bays; i++) sconce(k, q(max(-w / 2 + W / 2, min(w / 2 - W / 2, -w / 2 + i * B)), z + 0.12), a, y + 3.5, 2, 1.25);
  if (!far(k) && h < 16) for (let i = 0; i < bays; i++) if (pick(i, seed, 5) > 0.5) pile(k, q(-w / 2 + (i + 0.3 + 0.4 * pick(seed, i)) * B, d * 0.15), a + pick(i, seed) - 0.5, 2 + floor(3 * pick(i, seed, 2)), 0.9, y + h - 0.02, i + seed);
}
export { CASE, ceil, m, at };
