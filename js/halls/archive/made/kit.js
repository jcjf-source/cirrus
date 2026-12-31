// The finished versions of the shared kit (craft.js, hall.js). Each takes the same arguments as the grey piece it stands in for. The grey
// piece has already run, silently, and left its collision, so nothing here may call solid() or stop(). `after` adds to a grey piece that shows.
import { INK, coat } from './materials.js';
export { CELLS } from './materials.js';
import { SPINES, SHELF, CASE } from './pictures.js';
import { C, E, sides, at, angle, len, lerp, box2 } from '../craft.js';
import { hanging } from '../hall.js';
import { pick, TAU } from './bench.js';

const { min, max, abs, round, ceil, floor, sin, cos, sqrt, hypot, PI } = Math;
const m = (key, ink) => [key, INK[ink]];
export const DARK = { post: m('walnut', 'walnut'), cap: m('walnut', 'oak'), trim: m('walnut', 'burl'), deep: m('walnut', 'umber'), recess: m('walnut', 'recess'), foot: m('stone', 'stone'), wall: m('ashlar', 'ashlar'), strap: m('iron', 'iron'), steel: m('iron', 'steel'), fine: m('brass', 'bronze'), brass: m('brass', 'brass') };
export const PALE = { post: m('lime', 'lime'), cap: m('lime', 'porcelain'), trim: m('lime', 'porcelain'), deep: m('lime', 'shadow'), recess: m('lime', 'shadow'), foot: m('lime', 'bone'), wall: m('lime', 'bone'), strap: m('lime', 'bone'), steel: m('lime', 'bone'), fine: m('lime', 'porcelain'), brass: m('brass', 'brass') };
// what a thing is made of here: pale in the bleached bay, or where the piece asks for it
export const wood = (k, pale) => (pale || k.white ? PALE : DARK);
const far = (k) => k.layer === 'surrounds';

/* ---------- joinery ---------- */
// what is left of a convex outline between two lines
const cut = (P, e, v, s) => { const Q = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = (p[e] - v) * s, b = (q[e] - v) * s; if (a >= 0) Q.push(p); if (a > 0 !== b > 0 && a !== b) Q.push(lerp(p, q, a / (a - b))); }); return Q.filter((p, i) => len(p, Q[(i + 1) % Q.length]) > 0.004); };
export const within = (P, x0, x1, z0, z1) => [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]].reduce((Q, [e, v, s]) => (Q.length > 2 ? cut(Q, e, v, s) : Q), P);
// a square with its corners cut off
export const chamfer = (p, w, d, a, c) => [[-w / 2 + c, -d / 2], [w / 2 - c, -d / 2], [w / 2, -d / 2 + c], [w / 2, d / 2 - c], [w / 2 - c, d / 2], [-w / 2 + c, d / 2], [-w / 2, d / 2 - c], [-w / 2, -d / 2 + c]].map(([x, z]) => at(p, a, x, z));
// square mouldings, one on another: rows [height, how far it stands out]
export function moulded(k, p, w, d, a, y, rows, c) { for (let i = 1; i < rows.length; i++) { const [h0, g0] = rows[i - 1], [h1, g1] = rows[i]; if (h1 - h0 > 1e-4) k.slab(box2(p, w + 2 * g0, d + 2 * g0, a), y + h0, h1 - h0, c, box2(p, w + 2 * g1, d + 2 * g1, a)); } }
// an iron strap round a post, with the heads of its rivets
export function strap(k, p, w, d, a, y, h, c = DARK.strap, rivets = true) {
  k.box(p, w + 0.07, d + 0.07, y, h, c, a); if (!rivets || far(k)) return;
  for (let i = 0; i < 4; i++) { const f = a + i * E, W = i % 2 ? d : w, D = i % 2 ? w : d, n = max(2, round(W / 0.45)); for (let j = 0; j < n; j++) { const [x, z] = at(p, f, W * ((j + 0.5) / n - 0.5) * 0.86, D / 2 + 0.035); k.rivet([x, k.y + y + h / 2, z], [-sin(f), 0, cos(f)], min(0.05, h * 0.26), c); } }
}
function pier(k, p, a, h, w = 2.14, d = w, y = 0, pale = false) {
  const S = wood(k, pale), s = min(w, d), W = 0.74 * w, D = 0.74 * d, y0 = y + 0.86, y1 = y + h - 1.02, H = y1 - y0;
  moulded(k, p, w, d, a, y, [[0, 0], [0.4, 0]], S.foot); moulded(k, p, w, d, a, y, [[0.4, -0.02 * s], [0.6, -0.09 * s], [0.78, -0.09 * s], [0.88, -0.12 * s]], S.foot);
  if (H > 0.2) {
    k.slab(chamfer(p, W, D, a, 0.13 * s), y0, H, S.post);
    if (!far(k)) for (let i = 0; i < 4; i++) { const f = a + i * E, n = i % 2 ? D : W, o = i % 2 ? W : D; for (const u of sides) k.box(at(p, f, u * n * 0.27, o / 2 + 0.012), n * 0.07, 0.06, y0 + 0.34, max(0.1, H - 0.68), S.cap, f); }
    const n = max(2, ceil(H / 4.6)); if (!pale && !k.white) for (let i = 0; i < n; i++) strap(k, p, W, D, a, y0 + 0.24 + ((H - 0.62) * i) / (n - 1), 0.2, S.strap, y + y0 + (H * i) / n < 7);
  }
  moulded(k, p, w, d, a, y1, [[0, -0.13 * s], [0.14, -0.05 * s], [0.24, -0.05 * s]], S.fine); moulded(k, p, w, d, a, y1, [[0.24, -0.11 * s], [0.52, -0.015 * s], [0.66, -0.015 * s]], S.cap); moulded(k, p, w, d, a, y1, [[0.66, 0.02 * s], [1.02, 0.02 * s]], S.post);
}
const band = (w0, w1, d, c = 0.05) => { const e = min(c, d * 0.25, (w1 - w0) * 0.3), q = d / 2; return [[w0, -q + e], [w0, q - e], [w0 + e, q], [w1 - e, q], [w1, q - e], [w1, -q + e], [w1 - e, -q], [w0 + e, -q]]; };
function rib(k, p, a, y, r, d, w = 0.91, pale = false) {
  const S = wood(k, pale), white = pale || k.white; k.sweep(p, a, y, r, band(0, w, d, 0.09), S.post);
  k.sweep(p, a, y, r + 0.03, band(0, 0.17, d + 0.13), S.cap); k.sweep(p, a, y, r - w + 0.17, band(0, 0.19, d + 0.13), white ? S.cap : S.deep);
  if (!white) { const n = max(1, round(r / 3.2)); for (let i = -n; i <= n; i++) if (i) { const t = (i * 90) / (n + 0.5), e = min(4, 8 / r); k.sweep(p, a, y, r + 0.06, band(0, w + 0.1, d + 0.2, 0.02), S.strap, { from: t - e, to: t + e, n: 1 }); } }
  k.section(p, a, [[-0.61, y + r + 0.16], [0.61, y + r + 0.16], [0.36, y + r - w - 0.19], [-0.36, y + r - w - 0.19]], d + 0.32, white ? S.cap : S.trim);
}
function truss(k, p, a, w, y, h = 1.37) {
  const n = max(2, ceil(w / (1.41 * h))), I = k.white ? PALE.post : DARK.strap, J = k.white ? PALE.cap : DARK.steel, end = (t) => at(p, a, w * (t - 0.5)), Y = (t) => k.y + y + t;
  for (const [t, u] of [[0, 1], [h, -1]]) { k.box(p, w, 0.56, y + t - (u < 0 ? 0.09 : 0), 0.09, I, a); k.box(p, w, 0.12, y + t + (u < 0 ? -0.27 : 0.09), 0.18, I, a); }
  for (let i = 0; i < n; i++) { const A = end(i / n), B = end((i + 1) / n), u = i % 2 ? h - 0.16 : 0.16, v = i % 2 ? 0.16 : h - 0.16; k.bar3([A[0], Y(u), A[1]], [B[0], Y(v), B[1]], 0.13, 0.13, J); }
  if (!far(k)) for (let i = 1; i < n; i++) { const q = end(i / n), b = i % 2 ? h - 0.46 : 0.06; k.box(q, 0.62, 0.2, y + b, 0.4, I, a); for (const s of sides) for (const u of [-0.2, 0, 0.2]) { const [x, z] = at(q, a, u, s * 0.1); k.rivet([x, Y(b + 0.2), z], [-sin(a) * s, 0, cos(a) * s], 0.045, J); } }
  for (const s of sides) moulded(k, at(p, a, s * (w - 0.39) / 2), 0.43, 0.8, a, y - 0.07, [[0, 0], [h + 0.14, 0]], k.white ? PALE.cap : DARK.fine);
}
function rail(k, p, q, y, h = 1.12) {
  const S = wood(k), a = angle(p, q), d = len(p, q), n = max(1, ceil(d / 0.62)), Y = k.y + y; if (d < 0.05) return;
  k.bar(p, q, 0.2, y, 0.1, S.strap); k.bar(p, q, 0.17, y + h - 0.16, 0.06, S.cap); k.bar(p, q, 0.27, y + h - 0.1, 0.1, S.trim);
  for (let i = 0; i <= n; i++) { const t = lerp(p, q, i / n); if (i % 4 === 0 || i === n) k.box(t, 0.17, 0.17, y + 0.1, h - 0.24, S.strap, a); else { k.tube([[t[0], Y + 0.08, t[1]], [t[0], Y + h - 0.14, t[1]]], 0.026, S.strap, { n: 5, cap: false }); if (!far(k)) k.tube([0, 0.05, 0.1].map((e) => [t[0], Y + h * 0.46 + e, t[1]]), (u) => 0.06 - 0.068 * abs(u - 0.5), S.fine, { n: 5, cap: false }); } }
}
function ladder(k, p, a, y, h, w = 1.68) {
  const S = wood(k), run = h * 0.18, w3 = (q, e) => [q[0], k.y + e, q[1]];
  for (const s of sides) { const v = at(p, a, s * w * 0.5), f = at(v, a, 0, run); k.bar3(w3(f, y), w3(at(v, a, 0, -0.02), y + h), 0.13, 0.2, S.trim); k.spindle(w3(at(f, a, -0.09), y + 0.16), w3(at(f, a, 0.09), y + 0.16), [[0, 0], [0.13, 0], [0.16, 0.12], [0.16, 0.88], [0.13, 1], [0, 1]], S.brass, { n: 14 }); k.box(at(v, a, 0, 0.02), 0.2, 0.22, y + h - 0.16, 0.2, S.fine, a); }
  for (let i = 1; i < h / 0.42; i++) { const c = at(p, a, 0, run * (1 - 0.42 * i / h)), e = y + 0.42 * i; k.tube([w3(at(c, a, -w / 2), e), w3(at(c, a, w / 2), e)], (t) => 0.042 - 0.012 * abs(t - 0.5), S.cap, { n: 6, cap: false }); }
}
function foot(k, p, w, d, a = 0) {
  const S = wood(k), drop = k.y + 5.3; k.slab(box2(p, w + 0.5, d + 0.5, a), -drop, drop - 1.2, S.wall, box2(p, w, d, a)); moulded(k, p, w, d, a, -1.2, [[0, 0], [0.18, 0.12], [0.42, 0.12]], S.foot); moulded(k, p, w, d, a, -0.78, [[0, 0], [0.78, 0]], S.wall);
  k.box(p, w - 0.3, d - 0.3, -0.05, 0.056, k.white ? S.recess : m('walnut', 'soot'), a); // its top is seen once what stands on it has gone
}

/* ---------- books, scrolls and drawers ---------- */
// one shelf of books from x0 to x1 (along a) on a board at height y, no taller than h
function shelf(k, p, a, x0, x1, y, h, seed, real) {
  const L = k.lot('spines'), ink = INK.spine, f = [-sin(a), 0, cos(a)], u = [cos(a), 0, sin(a)], V = (x, Y, z) => { const q = at(p, a, x, z); return [q[0], k.y + y + Y, q[1]]; };
  const R = (n) => pick(seed * 1.31, n, x0), row = floor(R(1) * SHELF.rows), list = SPINES[row], v1 = (row + 1) / SHELF.rows;
  if (!real) { const w = x1 - x0, s = R(2); const P = [V(x0, 0, 0.3), V(x1, 0, 0.3), V(x1, h * 0.96, 0.3), V(x0, h * 0.96, 0.3)], o = w / SHELF.long, id = P.map((q, i) => L.v(q, f, ink, 0.92, s + (i === 1 || i === 2 ? o : 0), i > 1 ? v1 - 0.98 / SHELF.rows : v1)); L.t(id[0], id[1], id[2]); L.t(id[0], id[2], id[3]); return; }
  let x = x0 + 0.01, i = floor(R(3) * list.length), n = 0;
  while (x < x1 - 0.06) {
    const b = list[i % list.length], r = R(10 + n), w = b.w * (0.92 + 0.3 * R(40 + n)); i++; n++; if (x + w > x1) break;
    if (r < 0.05) { x += 0.12 + 0.5 * R(80 + n); continue; } // somebody has it
    const H = min(h * 0.96, h * b.tall * (0.86 + 0.16 * R(120 + n))), z = 0.3 + 0.1 * (R(160 + n) - 0.5), lean = r > 0.93 && x + w + H * 0.2 < x1 ? 0.14 + 0.06 * R(n) : 0, v0 = v1 - b.tall / SHELF.rows, dip = min(0.035, w * 0.22), t = 0.82 + 0.4 * R(200 + n);
    const at3 = (s, q, z) => V(x + s * w + q * H * lean, q * H + (lean ? s * w * -lean * 0 : 0), z), col = [[0, z - dip], [0.22, z - dip * 0.2], [0.78, z - dip * 0.2], [1, z - dip]], ids = col.map(([s, z], j) => [0, 1].map((q) => L.v(at3(s, q, z), [f[0] + u[0] * (s - 0.5) * 1.5, 0, f[2] + u[2] * (s - 0.5) * 1.5], ink, t, b.u0 + s * (b.u1 - b.u0), q ? v0 : v1)));
    for (let j = 0; j < 3; j++) { const [A, B] = [ids[j], ids[j + 1]]; L.t(A[0], B[0], B[1]); L.t(A[0], B[1], A[1]); }
    const back = 0.02, face = (P, N, U) => { const d = P.map((q, j) => L.v(q, N, ink, t * 0.8, U[j][0], U[j][1])); L.t(d[0], d[1], d[2]); L.t(d[0], d[2], d[3]); }, e = b.u0 + (b.u1 - b.u0) * 0.5;
    face([at3(0, 1, z - dip), at3(1, 1, z - dip), at3(1, 1, back), at3(0, 1, back)], [0, 1, 0], [[b.u0, v0], [b.u1, v0], [b.u1, v0 + 0.01], [b.u0, v0 + 0.01]]);
    for (const s of [0, 1]) { const P = [at3(s, 0, s ? z - dip : back), at3(s, 0, s ? back : z - dip), at3(s, 1, s ? back : z - dip), at3(s, 1, s ? z - dip : back)]; face(P, [u[0] * (s ? 1 : -1), 0, u[2] * (s ? 1 : -1)], [[e, v1], [e, v1], [e, v0 + 0.02], [e, v0 + 0.02]]); }
    x += w + (lean ? H * lean : 0) + 0.004;
  }
}
// Scrolls lie in a lattice, drawers stand a little out of theirs, and one in twenty has been left open
function files(k, p, a, w, y, h, kind, seed, S) {
  const holes = kind === 'holes', cw = holes ? CASE / 5 : CASE / 3, ch = holes ? CASE / 5 : CASE / 4, nx = max(1, round(w / cw)), ny = max(1, round(h / ch)), dx = w / nx, dy = h / ny, L = holes ? ['holes', INK.spine] : ['drawers', INK.one], V = (x, Y, z) => { const q = at(p, a, x, z); return [q[0], k.y + y + Y, q[1]]; };
  const quad = (x0, x1, y0, y1, z, uv, t) => k.card([V(x0, y0, z), V(x1, y0, z), V(x1, y1, z), V(x0, y1, z)], uv, L, t);
  const M = holes ? 5 : 3, N = holes ? 5 : 4;
  if (far(k) || y > 7) { quad(-w / 2, w / 2, 0, h, 0.24, [seed * 0.2, seed * 0.25, seed * 0.2 + nx / M, seed * 0.25 + ny / N], 0.95); return; }
  for (let j = 0; j < ny; j++) {
    const real = y + j * dy < 7; if (!real) { quad(-w / 2, w / 2, j * dy, h, 0.24, [seed / M, 0, seed / M + nx / M, (ny - j) / N], 0.95); break; }
    for (let i = 0; i < nx; i++) {
      const x = -w / 2 + i * dx, r = pick(i + seed * 3, j, x), I = (i + seed + j * 2) % M, J = (j * 3 + i + seed) % N, uv = [I / M, J / N, (I + 1) / M, (J + 1) / N];
      if (holes) { quad(x, x + dx, j * dy, (j + 1) * dy, 0.1, uv, 0.8 + 0.3 * r); if (r < 0.22) { const R = dx * (0.13 + 0.07 * r), c = [x + dx * (0.3 + r), j * dy + R + 0.03]; k.spindle(V(c[0], c[1], 0.08), V(c[0], c[1], 0.32 + 0.3 * r), [[R, 0], [R, 0.98], [R * 0.8, 1], [R * 0.78, 0.93], [0, 0.93]], ['paper', INK.paper.map((v) => v * (0.12 + 0.24 * pick(i, x, j)))], { n: 9 }); } }
      else {
        const o = r > 0.955 ? 0.34 : 0.2 + 0.05 * r, x0 = x + 0.022, x1 = x + dx - 0.022, y0 = j * dy + 0.018, y1 = (j + 1) * dy - 0.018, g = [(uv[0] + uv[2]) / 2, uv[1] + 0.012, (uv[0] + uv[2]) / 2 + 0.03, uv[1] + 0.03]; quad(x0, x1, y0, y1, o, [uv[0] + 0.012, uv[1] + 0.012, uv[2] - 0.012, uv[3] - 0.012], 0.82 + 0.4 * r);
        k.card([V(x0, y1, o), V(x1, y1, o), V(x1, y1, 0.1), V(x0, y1, 0.1)], g, L, 1.1); k.card([V(x1, y0, o), V(x1, y0, 0.1), V(x1, y1, 0.1), V(x1, y1, o)], g, L, 0.8); k.card([V(x0, y0, 0.1), V(x0, y0, o), V(x0, y1, o), V(x0, y1, 0.1)], g, L, 0.8);
        if (y + y0 < 3.1) { const c = [(x0 + x1) / 2, y0 + (y1 - y0) * 0.3], e = 0.052; k.tube([-1, 0, 1].map((t) => V(c[0] + t * e, c[1] - 0.045 * (1 - t * t), o + 0.012 + 0.03 * (1 - t * t))), 0.013, S.fine, { n: 3, cap: false }); }
      }
    }
  }
  if (holes) { for (let i = 0; i <= nx; i++) k.box(at(p, a, -w / 2 + i * dx, 0.19), 0.045, 0.2, y, min(h, 7 - y), S.cap, a); for (let j = 0; j <= ny; j++) if (y + j * dy < 7) k.box(at(p, a, 0, 0.18), w, 0.18, y + j * dy - 0.02, 0.04, S.cap, a); }
}
function contents(k, p, a, w, y, h, kind = 'books', seed = 0) {
  const S = wood(k), id = seed + round(abs(p[0] * 7 + p[1] * 13)) % 40; k.box(p, w, 0.07, y, h, S.recess, a);
  if (kind === 'drawers' || kind === 'holes') return files(k, p, a, w, y, h, kind, id, S);
  const rows = max(1, round(h / 0.74)), dy = h / rows, bays = max(1, round(w / 3)), bw = w / bays;
  for (let j = 0; j < rows; j++) { const z = y + j * dy, real = !far(k) && z < 6.4; k.box(at(p, a, 0, 0.2), w, 0.42, z, 0.06, S.cap, a); if (k.white) continue; for (let i = 0; i < bays; i++) shelf(k, p, a, (i - bays / 2) * bw + 0.05, (i + 1 - bays / 2) * bw - 0.05, z + 0.06, dy - 0.07, id * 9 + j * 5 + i, real); }
  if (bays > 1) for (let i = 1; i < bays; i++) k.box(at(p, a, (i - bays / 2) * bw, 0.21), 0.09, 0.44, y, h, S.cap, a);
}
// the profile of a cornice and of a skirting: [how far it stands out, height]
export const CORNICE = [[0, 0], [0.05, 0], [0.05, 0.07], [0.1, 0.12], [0.18, 0.17], [0.2, 0.25], [0.2, 0.29], [0.27, 0.31], [0.27, 0.42], [0, 0.42]], SKIRT = [[0.14, 0], [0.14, 0.26], [0.09, 0.32], [0.05, 0.36], [0.04, 0.46], [0, 0.46]];
// a moulding round the four sides of a box, mitred
export function round4(k, p, w, d, a, y, profile, c, s = 1) { const P = box2(p, w, d, a), Q = profile.map(([o, h]) => [o * s, h * s]); for (let i = 0; i < 4; i++) k.mould(P[(i + 1) % 4], P[i], y, Q, c, { caps: false, cut: [-1, 1] }); }
function cabinet(k, p, a, w, h, d = 2.6, kind = 'books', bays = 1, y = 0) {
  const S = wood(k), span = w / bays, top = y + h - 0.42; k.box(at(p, a, 0, -0.24), w - 0.1, d - 0.58, y, h - 0.02, S.deep, a); k.box(at(p, a, 0, d / 2 - 0.28), w - 0.1, 0.46, y, 0.44, S.deep, a); k.box(at(p, a, 0, d / 2 - 0.28), w - 0.1, 0.46, y + h - 0.44, 0.42, S.deep, a); round4(k, p, w - 0.1, d - 0.1, a, y, SKIRT, S.cap); round4(k, p, w - 0.1, d - 0.1, a, top, CORNICE, S.cap);
  for (let i = 0; i <= bays; i++) { const q = at(p, a, i * span - w / 2 + (i === 0 ? 0.2 : i === bays ? -0.2 : 0)); k.box(at(q, a, 0, d / 2 - 0.22), 0.36, 0.56, y + 0.3, h - 0.6, S.post, a); k.box(at(q, a, 0, d / 2 + 0.08), 0.2, 0.06, y + 0.72, h - 1.5, S.cap, a); for (const e of [0.54, h - 0.72]) k.box(at(q, a, 0, d / 2 + 0.06), 0.42, 0.14, y + e, 0.16, S.fine, a); }
  for (let i = 0; i < bays; i++) { contents(k, at(p, a, (i + 0.5) * span - w / 2, d / 2 - 0.42), a, span - 0.5, y + 0.46, h - 0.9, kind, i); if (h > 7) k.box(at(p, a, (i + 0.5) * span - w / 2, d / 2 - 0.1), span - 0.4, 0.3, y + 6.3, 0.13, S.trim, a); }
  if (d > 1 && !far(k)) { // and its back: panels between stiles, with a rail across
    const n = max(1, round(w / 2.6)), z = -d / 2 + 0.05, r = min(h * 0.5, 3.4), cw = (w - 0.3) / n; k.box(at(p, a, 0, z), w - 0.12, 0.14, y + r - 0.13, 0.26, S.cap, a);
    for (let i = 0; i < n; i++) { const x = (i + 0.5 - n / 2) * cw; for (const [e, g] of [[0.72, r - 0.95], [r + 0.3, h - r - 1.0]]) if (g > 0.3) k.box(at(p, a, x, z), cw - 0.5, 0.1, y + e, g, S.post, a); if (i) k.box(at(p, a, x - cw / 2, z), 0.2, 0.13, y + 0.46, h - 0.9, S.cap, a); }
  }
  if (d > 1) for (const s of sides) for (const t of sides) k.box(at(p, a, s * (w / 2 - 0.03), t * d * 0.22), 0.06, d * 0.34, y + 0.8, h - 1.6, S.cap, a); // panels on its two ends
}

/* ---------- paper and wax ---------- */
// It hangs by its upper edge, bellies in the draught and has begun to roll up from one corner
function page(k, p, a, y, w, h, kind = 'struck') {
  const s0 = pick(...p), roll = 0.1 + 0.12 * s0, side = s0 > 0.5 ? 1 : 0; const white = kind === 'white', blank = kind === 'blank';
  k.leaf((s, t) => { const q = max(0, t - 0.72 + 0.35 * (side ? 1 - s : s)), z = 0.045 * w * sin(PI * t) * (0.6 + s0) + 0.02 * w * sin(s * 5 + s0 * 9) * t + (white ? 0.5 : 1) * roll * w * q * q * 2.4, [x, Z] = at(p, a, (s - 0.5) * w * (1 - 0.03 * t), z); return [x, k.y + y + (1 - t) * h + q * q * h * 0.3, Z]; }, white ? 'white' : blank ? 'blank' : kind === 'print' ? 'print' : 'struck', { n: 8, m: 12, seed: s0 * 97 });
}
function candle(k, p, y, h = 0.68, r = 0.112) {
  const s = pick(...p, y), R = (t) => r * (1 + 0.1 * sin(s * 40 + t * 9)), wax = ['wax', INK.tallow]; if (!far(k)) k.lathe(p, y, [[0, 0], [r * 1.7, 0], [r * 1.9, 0.02 + r * 0.25], [r * 1.75, 0.03 + r * 0.25], [r * 1.1, 0.03]], DARK.fine, { n: 10 });
  k.lathe(p, y, [[R(0) * 1.2, 0.02], [R(0.2), h * 0.1], [R(0.5), h * 0.5], [R(0.8) * 0.97, h * 0.88], [r * 1.04, h * 0.95], [r * 0.9, h], [r * 0.6, h * 0.97], [0, h * 0.965]], wax, { n: far(k) ? 6 : 10, tone: (t) => 0.72 + 0.72 * t * t * t });
  if (!far(k)) for (let i = 0; i < 3; i++) { const t = s * 9 + i * 2.2, l = h * (0.25 + 0.5 * pick(s, i)), q = at(p, t, r * 1.0), Y = k.y + y + h * 0.96; k.tube([[q[0], Y, q[1]], [q[0], Y - l * 0.6, q[1]], [q[0], Y - l, q[1]]], (v) => r * (0.13 + 0.12 * v), ['wax', INK.tallow.map((c) => c * 1.05)], { n: 5 }); }
  k.flame(p, y + h + 0.03, 0.2 + r * 1.5 + h * 0.05, r > 0.09 ? 1 : 0.4);
}
// several candles that have run into each other. list: [x, z, height, radius]
export function cluster(k, p, a, y, list) { let W = 0; for (const [x, z, h, r] of list) { const q = at(p, a, x, z), R = r * 1.8; k.lathe(q, y, [[R * 1.5, 0], [R * 1.2, r * 0.3], [R * 0.7, r * 0.7], [r * 0.9, r * 1.6]], ['wax', INK.tallow.map((c) => c * 0.86)], { n: 9 }); candle(k, q, y, h, r); W++; } return W; }
// hung: it hangs, and leaves no pool of light on the floor under it
function lamp(k, p, y, h = 2.5, a = 0, hung = false) {
  const I = DARK.strap, B = k.white ? PALE.cap : DARK.fine, r = 0.15 * h, y0 = 0.5 * h, y1 = 0.88 * h, F = !far(k);
  k.lathe(p, y, [[0, 0], [r * 0.95, 0], [r * 0.95, 0.03 * h], [r * 0.55, 0.06 * h], [r * 0.3, 0.1 * h], [r * 0.2, 0.2 * h], [r * 0.34, 0.26 * h], [r * 0.2, 0.3 * h], [r * 0.2, 0.42 * h], [r * 0.7, 0.47 * h], [r * 1.12, y0], [r * 1.12, y0 + 0.025 * h], [0, y0 + 0.025 * h]], B, { n: F ? 14 : 8 });
  k.lathe(p, y + y1, [[r * 1.15, 0], [r * 1.24, 0.02 * h], [r * 1.08, 0.045 * h], [r * 0.5, 0.11 * h], [r * 0.3, 0.13 * h], [r * 0.34, 0.16 * h], [r * 0.12, 0.18 * h], [r * 0.16, 0.21 * h], [0, 0.24 * h]], B, { n: F ? 14 : 8 }); k.lathe(p, y + y1, [[0, 0.001], [r * 1.15, 0]], I, { n: 8 });
  const n = 6; for (let i = 0; i < n; i++) { const q = at(p, a + (i / n) * TAU, r * 1.02); k.tube([[q[0], k.y + y + y0, q[1]], [q[0], k.y + y + y1, q[1]]], 0.0085 * h, I, { n: 4, cap: false }); }
  if (F) k.lathe(p, y + (y0 + y1) / 2, [[r * 1.0, 0], [r * 1.07, 0.006 * h], [r * 1.0, 0.012 * h]], I, { n: 12 });
  k.lathe(p, y + y0 + 0.025 * h, [[r * 0.5, 0], [r * 0.4, 0.02 * h], [r * 0.36, 0.1 * h], [0, 0.1 * h]], ['wax', INK.tallow], { n: 8, tone: (t) => 0.8 + 0.7 * t }); k.flame(p, y + y0 + 0.135 * h, 0.15 * h + 0.06, 1.15, hung);
}
function watchfire(k, p, a = 0, y = 0, r = 1.12, white = false) {
  const S = wood(k, white), c = white || k.white ? PALE.cap : DARK.strap; k.lathe(p, y, [[0, 0], [r * 0.98, 0], [r * 0.98, 0.14 * r], [r * 0.86, 0.22 * r], [r * 0.82, 0.3 * r]], S.foot, { n: 10 });
  k.lathe(p, y, [[r * 0.72, 0.3 * r], [r * 0.6, 0.42 * r], [r * 0.34, 0.56 * r], [r * 0.24, 0.8 * r], [r * 0.36, 0.92 * r], [r * 0.26, 1.02 * r], [r * 0.3, 1.2 * r], [r * 0.62, 1.38 * r], [r * 0.88, 1.52 * r], [r * 0.94, 1.6 * r]], c, { n: 20 });
  k.lathe(p, y, [[r * 0.94, 1.58 * r], [r * 1.01, 1.62 * r], [r * 1.01, 1.7 * r], [r * 0.92, 1.74 * r], [r * 0.86, 1.68 * r], [0, 1.68 * r]], white ? S.cap : DARK.brass, { n: 24 });
  cluster(k, p, a, y + 1.67 * r, [[0, -0.3, 1.0, 0.13], [-0.5, -0.15, 0.7, 0.115], [0.46, -0.08, 0.55, 0.12], [-0.16, 0.42, 0.4, 0.13], [0.32, 0.46, 0.3, 0.1], [-0.55, 0.28, 0.28, 0.09], [0.18, 0.06, 0.78, 0.1], [-0.2, -0.62, 0.5, 0.09], [0.4, -0.52, 0.36, 0.1]].map(([x, z, h, q]) => [x * r, z * r, h * r, q * r]));
}

/* ---------- things on a desk ---------- */
function book(k, p, a, y, w = 1.24, h = 0.34, c = C.leather, blank = false) {
  const d = w * 0.75, t = min(0.05, 0.16 * h), hide = blank ? ['leather', INK.porcelain.map((v) => v * 0.8)] : c === C.leather || c === C.oak || c === C.iron ? ['leather', c === C.leather ? INK.leather : c === C.oak ? [0.15, 0.085, 0.05] : [0.06, 0.066, 0.075]] : coat(c), P = ['paper', blank ? INK.porcelain : INK.cream];
  k.box(p, w, d, y, t, hide, a); k.box(p, w, d, y + h - t, t, hide, a); for (let i = 0; i < 4; i++) k.box(at(p, a, 0, -0.012 * w * (1 + (i % 2))), w * (0.95 - 0.006 * (i % 3)), d * 0.93, y + t + ((h - 2 * t) * i) / 4, (h - 2 * t) / 4, P, a);
  const q = (e, f, g) => { const [x, z] = at(p, a, e, f); return [x, k.y + y + g, z]; }, n = 5; k.sheet(Array.from({ length: n + 1 }, (_, i) => { const u = -PI / 2 + (PI * i) / n; return [q(-w / 2, d * 0.47 + cos(u) * d * 0.06, h / 2 + sin(u) * h * 0.5), q(w / 2, d * 0.47 + cos(u) * d * 0.06, h / 2 + sin(u) * h * 0.5)]; }), hide, { flip: true });
  if (blank) return; for (const s of sides) { k.box(at(p, a, s * 0.3 * w, 0.02 * d), 0.05 * w, d * 1.09, y - 0.002, h + 0.006, ['leather', hide[1].map((v) => v * 0.6)], a); for (const f of sides) k.box(at(p, a, s * (w / 2 - 0.05 * w), f * (d / 2 - 0.05 * w)), 0.11 * w, 0.11 * w, y + h - 0.01, 0.02, DARK.brass, a); }
  k.box(at(p, a, 0, -d / 2), 0.08 * w, 0.03, y + 0.1 * h, h * 0.8, DARK.brass, a);
}
function stack(k, p, a, w = 2.3, h = 2.8, paper = false, y = 0) {
  const d = w * 0.74; if (!paper) { let Y = y, i = 0; while (Y < y + h - 0.05) { const t = min(y + h - Y, 0.2 + 0.26 * pick(i, w, p[0])), b = a + 0.22 * (pick(i, p[1]) - 0.5) + (pick(i, p[0]) > 0.8 ? PI : 0); book(k, at(p, a, 0.06 * w * sin(i * 3), 0), b, Y, w * (0.8 + 0.2 * pick(i, 5)), t, [C.oak, C.leather, C.iron][floor(pick(i, p[0], 3) * 3)]); Y += t; i++; } return; }
  const n = ceil(h / 0.34); for (let i = 0; i < n; i++) { const b = a + 0.12 * (pick(i, p[0]) - 0.5), t = h / n; for (let j = 0; j < 3; j++) k.box(at(p, a, 0.03 * w * (pick(i, j) - 0.5), 0.02 * w * (pick(j, i) - 0.5)), w * (0.95 + 0.04 * pick(i, j, 2)), d * (0.95 + 0.04 * pick(j, i, 2)), y + (i + j / 3) * t, t / 3 - 0.006, ['paper', INK.cream.map((v) => v * (0.8 + 0.4 * pick(i, j, 9)))], b); k.box(p, w * 0.045, d * 1.02, y + i * t, t, m('lacquer', 'cord'), b); }
  k.lying(p, a + 0.1, y + h, w * 0.6, 'print', p[0]); k.lathe(p, y + h, [[0, 0], [w * 0.09, 0], [w * 0.1, 0.02], [w * 0.08, 0.05], [w * 0.055, 0.045], [0, 0.045]], m('wax', 'seal'), { n: 11 });
}
export function inkwell(k, p, y, a = 0, s = 1) { k.lathe(p, y, [[0, 0], [0.12 * s, 0], [0.13 * s, 0.04 * s], [0.09 * s, 0.11 * s], [0.06 * s, 0.13 * s], [0.07 * s, 0.16 * s], [0.05 * s, 0.16 * s], [0.045 * s, 0.12 * s], [0, 0.12 * s]], DARK.brass, { n: 12 }); const [x, z] = p, d = [cos(a) * 0.3, 0.62, sin(a) * 0.3], P = (t) => [x + d[0] * t * s, k.y + y + (0.1 + d[1] * t - 0.1 * t * t) * s, z + d[2] * t * s]; k.tube([P(0), P(0.5), P(1)], 0.008 * s, ['paper', INK.porcelain], { n: 4 }); const w = (t) => 0.055 * s * sin(PI * min(1, (t - 0.25) / 0.78)); k.sheet([0.3, 0.45, 0.6, 0.8, 0.95, 1.02].map((t) => { const q = P(t); return [-1, 1].map((e) => [q[0] - sin(a) * w(t) * e, q[1], q[2] + cos(a) * w(t) * e]); }), ['linen', INK.linen], {}); }
function desk(k, p, a = 0, w = 7, d = 3, kind = 'desk') {
  const S = wood(k), h = 1.48, side = kind === 'sort' ? -1 : 1;
  for (const s of sides) { const q = at(p, a, 0.36 * w * s), W = 0.22 * w; k.box(q, W, d * 0.84, 0.12, h - 0.32, S.deep, a); round4(k, q, W, d * 0.84, a, 0, SKIRT, S.cap, 0.7); for (const f of [0, PI]) { files(k, at(q, a + f, 0, d * 0.42 - 0.12), a + f, W - 0.18, 0.36, h - 0.68, 'drawers', round(abs(p[0]) + s + f), S); } for (const f of sides) k.box(at(q, a, f * (W / 2)), 0.05, d * 0.62, 0.42, h - 0.84, S.cap, a); }
  k.box(p, w * 0.5, 0.12, 0.3, h - 0.5, S.deep, a); k.box(p, w - 0.1, d - 0.1, h - 0.2, 0.1, S.cap, a); k.box(p, w + 0.06, d + 0.06, h - 0.1, 0.1, S.post, a); k.box(p, w * 0.9, d * 0.82, h, 0.012, ['leather', [0.05, 0.075, 0.06]], a); round4(k, p, w * 0.9, d * 0.82, a, h, [[0, 0], [0.03, 0], [0.03, 0.014], [0, 0.014]], S.brass);
  k.whole(() => lamp(k, at(p, a, side * w * 0.38, -d * 0.23), h, kind === 'study' ? 2.6 : 1.8, a)); stack(k, at(p, a, -side * w * 0.34, -d * 0.1), a, min(1.5, 0.2 * w), kind === 'study' ? 0.78 : 1.0, kind === 'sort', h + 0.012);
  const q = at(p, a, 0, d * 0.07); for (let i = 0; i < 4; i++) k.lying(at(q, a, (pick(i, p[0]) - 0.5) * 0.3 * w, (pick(p[1], i) - 0.5) * d * 0.3), a + 0.8 * (pick(i, w) - 0.5), h + 0.014 + i * 0.012, 0.6, i % 3 ? 'struck' : 'print', i + p[0]); inkwell(k, at(q, a, w * 0.19, -d * 0.2), h + 0.012, a - 0.6);
  if (kind === 'study') for (const s of sides) { const v = at(q, a, s * w * 0.19), A = at(v, a, 0, -0.34 * d), B = at(v, a, 0, 0.34 * d); k.spindle([A[0], k.y + h + 0.11, A[1]], [B[0], k.y + h + 0.11, B[1]], [[0, 0], [0.1, 0], [0.1, 1], [0, 1]], ['paper', INK.paper], { n: 12 }); }
  else { const c = at(p, a, -side * 0.12 * w, 0.32 * d); k.lathe(c, h, [[0, 0], [0.16, 0], [0.18, 0.03], [0.05, 0.05], [0.05, 0.1]], DARK.brass, { n: 12 }); candle(k, c, h + 0.05, 0.34, 0.06); }
}

/* ---------- floors and walls ---------- */
// An apron of flags let into the floor, and in it long gratings of cast iron, one row in three: the ink shines under them
function tiles(k, p, a, n = 3, l = 3, d = 2.83) {
  const turn = n > l, N = turn ? l : n, L = turn ? n : l, b = turn ? a + E : a, w = (N * d) / 2, h = (L * d) / 2, rows = max(1, round(N / 3)), V = (x, z, y = 0.027) => { const q = at(p, b, x, z); return [q[0], k.y + y, q[1]]; }, Q = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, z]) => at(p, b, x, z));
  k.floor(Q, 0.022, k.white ? m('pave', 'lime') : m('flag', 'flag'), { turn: pick(p[0], p[1]) > 0.5, tone: 1.02 });
  for (let i = 0; i < rows; i++) { const c = ((i + 0.5) / rows - 0.5) * 2 * w, g = d * 0.62; for (let j = 0; j < L; j++) { const z = j * d - h + 0.03 + (j === 0 ? 0.5 : 0), z1 = (j + 1) * d - h - 0.03 - (j === L - 1 ? 0.5 : 0); k.card([V(c - g / 2, z1), V(c + g / 2, z1), V(c + g / 2, z), V(c - g / 2, z)], [0, 0, 0.62, (z1 - z) / d], m('grate', k.white ? 'lime' : 'grate'), 0.85 + 0.3 * pick(i, j, p[0])); } for (const s of sides) k.box(at(p, b, c + s * (g / 2 + 0.09)), 0.18, 2 * h - 0.7, -0.02, 0.051, k.white ? PALE.deep : DARK.foot, b); }
  for (const s of sides) { k.box(at(p, b, s * (w + 0.05)), 0.16, 2 * h + 0.26, -0.02, 0.05, k.white ? PALE.deep : DARK.fine, b); k.box(at(p, b, 0, s * (h + 0.05)), 2 * w + 0.26, 0.16, -0.02, 0.05, k.white ? PALE.deep : DARK.fine, b); }
}
// Stone over an arch, up to a level top: a strip between the round and the straight. v: how far in front of p
export function spandrel(k, p, a, half, y0, r, y1, v, c, n = 14) { const V = (x, y) => { const q = at(p, a, x, v); return [q[0], k.y + y, q[1]]; }; for (let i = 0; i < n; i++) { const [x0, x1] = [i, i + 1].map((j) => -half + (2 * half * j) / n), Y = (x) => y0 + sqrt(max(0, r * r - x * x)); if (min(Y(x0), Y(x1)) < y1 - 0.02) k.polygon([V(x0, Y(x0)), V(x1, Y(x1)), V(x1, max(y1, Y(x1))), V(x0, max(y1, Y(x0)))], c, 1); } }
const facade = { after(k, p, a, n, span = 12, h = 23, kind = 'books') {
  const S = wood(k, kind === 'white'), spring = h - span * 0.5 - 1.32, w = span * n + 3.2; for (let i = 0; i < n; i++) { const t = at(p, a, (i + 0.5 - n / 2) * span); spandrel(k, t, a, span / 2 - 1, spring, span * 0.5 + 0.5, h - 1.1, 0.7, S.wall); k.box(at(t, a, 0, 1.9), span - 2, 0.16, h * 0.39 + 0.36, 0.22, S.trim, a); }
  if (kind !== 'open' && kind !== 'window') { // its back, for the rooms behind: boards between posts, two rails across
    const b = a + PI, q = at(p, b, 0, 3.5), y = 0.83, H = h - 0.44, m = round((n * span) / 1.5); for (let i = 0; i < m; i++) k.box(at(q, b, ((i + 0.5) / m - 0.5) * n * span, 0.05), (n * span) / m - 0.05, 0.07, y, H, pick(i, n, p[0]) < 0.5 ? S.deep : S.post, b);
    for (let i = 0; i <= n; i++) k.box(at(q, b, (i - n / 2) * span * 0.985, 0.06), 0.7, 0.16, y, H, S.cap, b); for (const t of [0.03, 0.36, 0.68, 0.97]) k.box(at(q, b, 0, 0.06), n * span, 0.12, y + t * H - 0.2, 0.4, S.cap, b);
  }
  const A = at(p, a, -w / 2, 2.05), B = at(p, a, w / 2, 2.05); k.mould(A, B, h - 0.62, CORNICE.map(([o, y]) => [o * 1.7, y * 1.5]), S.cap);
} };
/* ---------- far away ---------- */
const plane = (k, p, a, x0, x1, y0, y1, z, c, t = 1) => k.polygon([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => { const q = at(p, a, x, z); return [q[0], k.y + y, q[1]]; }), c, t);
// Shelves of books on one face, with their boards and uprights: twenty metres of them cost as much as one drawer
function farShelves(k, p, a, w, y, h, seed = 0) {
  const S = wood(k), rows = max(1, round(h / 0.95)), dy = h / rows, bays = max(1, round(w / 3.4)); plane(k, p, a, -w / 2, w / 2, y, y + h, 0, S.recess);
  if (!k.white) { const u = pick(seed, w), v = floor(pick(w, seed) * SHELF.rows) / SHELF.rows, V = (x, Y) => { const q = at(p, a, x, 0.05); return [q[0], k.y + Y, q[1]]; }; k.card([V(-w / 2, y), V(w / 2, y), V(w / 2, y + h), V(-w / 2, y + h)], [u, v, u + w / SHELF.long, v + rows / SHELF.rows], m('spines', 'spine'), 0.62 + 0.3 * pick(seed, 4)); }
  for (let j = 0; j <= rows; j++) plane(k, p, a, -w / 2, w / 2, y + j * dy - 0.05, y + j * dy + 0.09, 0.12, S.cap, 0.9); for (let i = 0; i <= bays; i++) { const x = (i / bays - 0.5) * w; plane(k, p, a, x - 0.13, x + 0.13, y, y + h, 0.16, S.cap); }
}
const farRail = (k, A, B, y) => { const S = wood(k), a = angle(A, B), l = len(A, B), q = lerp(A, B, 0.5); for (const [e, t] of [[0, 0.3], [1.1, 0.16]]) k.box(q, l, 0.2, y + e, t, S.trim, a); const n = max(1, round(l / 1.1)); for (let i = 0; i <= n; i++) plane(k, lerp(A, B, i / n), a, -0.07, 0.07, y + 0.3, y + 1.1, 0, S.cap); };
// a block of the stacks standing in the ink, its foot of stone, with a gallery round it and a lamp or two
function island(k, p, a, w, d, h, seed) {
  const S = wood(k), y = -k.y; k.slab(box2(p, w + 1.6, d + 1.6, a), -5.6 + y, 5.2, S.wall, box2(p, w + 0.7, d + 0.7, a)); k.box(p, w - 0.3, d - 0.3, -0.4 + y, h + 0.4, S.deep, a); const levels = max(1, round(h / 11)), H = h / levels;
  for (let i = 0; i < 4; i++) { const f = a + i * E, W = i % 2 ? d : w, D = i % 2 ? w : d, q = at(p, f, 0, D / 2 - 0.12); for (let l = 0; l < levels; l++) farShelves(k, q, f, W - 0.9, y + l * H + 0.8, H - 1.8, seed + i + l * 4); for (const s of sides) k.box(at(p, f, s * (W / 2 - 0.05), D / 2 - 0.05), 0.8, 0.8, y - 0.4, h + 0.7, S.post, f); }
  for (let l = 1; l <= levels; l++) { k.box(p, w + (l < levels ? 2.4 : 0.8), d + (l < levels ? 2.4 : 0.8), y + l * H - 0.5, 0.45, S.cap, a); if (l < levels) for (let i = 0; i < 4; i++) { const f = a + i * E, W = (i % 2 ? d : w) / 2 + 1.1, D = (i % 2 ? w : d) / 2 + 1.1; farRail(k, at(p, f, -W, D), at(p, f, W, D), y + l * H - 0.05); } }
  for (let i = 0; i < 3; i++) { const f = a + (i % 2 ? 0 : PI), l = i % levels, q = at(p, f, (pick(seed, i) - 0.5) * w * 0.7, d / 2 + 0.45); sconceFar(k, q, f, y + l * H + 2.5, 0.8, S); }
}
// A candle seen from very far: it needs a body, a dish and a lit patch of wall behind it, or its flame hangs in the air
function sconceFar(k, p, a, y, s, S) {
  k.box(at(p, a, 0, -0.55 * s), 0.9 * s, 0.1, y - 0.7 * s, 2.3 * s, S.fine, a); k.box(at(p, a, 0, -0.25 * s), 0.22 * s, 0.7 * s, y - 0.2 * s, 0.16 * s, S.fine, a);
  k.lathe(p, y - 0.05 * s, [[0.1 * s, 0], [0.42 * s, 0.12 * s], [0.42 * s, 0.2 * s]], S.fine, { n: 6 }); k.lathe(p, y + 0.1 * s, [[0.15 * s, 0], [0.14 * s, 0.95 * s], [0, 0.98 * s]], ['wax', INK.tallow], { n: 6, tone: (t) => 0.8 + 0.8 * t }); k.flame(p, y + 1.12 * s, 0.42 * s, 0);
}
// The face of a great arch: wedge stones of many tones, a round moulding inside them and a thin one outside, and a stone at the crown
function archivolt(k, c, a, y, R, S, seed, fine) {
  const N = fine ? 17 : 9, n = fine ? 26 : 12; for (let i = 0; i < N; i++) { const [f, g] = [i, i + 1].map((v) => -90 + (180 * v) / N); k.sweep(c, a, y, R + 0.95, [[0, -0.2], [0, 0.22], [0.92, 0.22], [0.92, -0.9]], S.foot, { from: f + 0.12, to: g - 0.12, n: fine ? 2 : 1, tone: () => 0.74 + 0.46 * pick(seed, i, R) }); }
  k.sweep(c, a, y, R + 0.1, [[0, 0.1], [0.06, 0.34], [0.24, 0.42], [0.42, 0.34], [0.5, 0.1], [0.5, -0.9]], S.foot, { n, tone: () => 0.9 }); if (fine) k.sweep(c, a, y, R + 1.2, [[0, -0.1], [0, 0.3], [0.14, 0.36], [0.28, 0.26], [0.28, -0.1]], S.foot, { n, tone: () => 1.05 });
  k.section(c, a, [[-0.62, y + R + 1.45], [0.62, y + R + 1.45], [0.42, y + R - 0.5], [-0.42, y + R - 0.5]], 1.1, S.foot);
}
// The hall round the rooms: an arcade across the ink with shelves in some bays and open arches in others, aisles behind it going on into
// the haze, blocks of the stacks and hanging lamps between. All of it faces of few triangles, none of it blocks the way
function enclosure(k, white = false) {
  const S = wood(k, white), WALL = white || k.white ? S.wall : m('masonry', 'masonry'), lay = k.c.lay, P = lay.P.flatMap((p) => p.outline), lo = [0, 1].map((i) => min(...P.map((p) => p[i])) - 27), hi = [0, 1].map((i) => max(...P.map((p) => p[i])) + 27), mid = lerp(lo, hi, 0.5), pale = white || k.white;
  const lampAt = (q, y, top = 0) => { if (top) plane(k, q, 0, -0.03, 0.03, y + 0.9, top, 0, S.strap); k.lathe(q, y - 0.32, [[0, 0], [0.34, 0.06], [0.34, 0.12], [0.05, 0.14]], S.fine, { n: 6 }); k.lathe(q, y + 0.5, [[0.36, 0], [0.12, 0.3], [0, 0.42]], S.fine, { n: 6 }); k.flame(q, y, 0.42, 0); };
  for (let i = 0; i < 4; i++) for (const ring of [0, 1]) {
    const a = i * E, out = ring * 31, w = hi[i % 2] - lo[i % 2] + 2 * out, d = hi[1 - (i % 2)] - lo[1 - (i % 2)] + 2 * out, p = at(mid, a, 0, -d / 2), n = max(2, ceil(w / (ring ? 26 : 21))), s = w / n, near = !ring; if (ring) k.box(at(p, a, 0, -1.4), w + 6, 1.2, -6, 66, WALL, a);
    for (let j = 0; j <= n; j++) { const q = at(p, a, s * (j - n / 2)); if (!near) { k.slab(box2(q, 3.2, 4.4, a), -6, 66, WALL, box2(q, 2.7, 3.6, a)); continue; } for (const [y, h] of [[-6, 30], [24, 36]]) k.box(q, 2.9, 4.0, y, h, WALL, a); for (const y of [1, 25]) { moulded(k, q, 2.9, 4.0, a, y, [[0, 0.42], [0.9, 0.42], [1.15, 0.3], [1.3, 0.3], [1.55, 0.04]], S.foot); moulded(k, q, 2.9, 4.0, a, y + 9.35, [[0, 0.02], [0.2, 0.14], [0.42, 0.14], [0.7, 0.34], [0.86, 0.34]], S.foot); } }
    if (near) { k.box(at(p, a, 0, 0.15), w, 4.1, -6, 6, WALL, a); for (const [y, o] of [[1.0, 2.3], [24, 2.3]]) k.mould(at(p, a, -w / 2, o - 0.3), at(p, a, w / 2, o - 0.3), y - 1.06, [[0, 0], [0.12, 0.1], [0.12, 0.3], [0.34, 0.62], [0.4, 0.8], [0.4, 1.06]], S.foot, { caps: false }); } // a base that closes the wall down to the ink, and a string course under either storey
    for (let j = 0; j < n; j++) {
      const q = at(p, a, s * (j + 0.5 - n / 2)), W = s - 3.4, r = pick(j, i, ring + lo[0]), open = !ring && r < 0.5, close = P.some((o) => len(o, q) < 62);
      for (const [y, H, up] of [[0, 19, 0], [24, 19, 1]]) {
        const hollow = open && (!up || r < 0.25); if (!hollow) { if (near) k.box(at(q, a, 0, -1.4), s, 1.2, y, 24, WALL, a); if (pale) for (let e = -1; e <= 1; e++) k.box(at(q, a, e * W * 0.3, 0.1), W * 0.22, 0.3, y + 2, H - 5, S.cap, a); else farShelves(k, at(q, a, 0, 0.1), a, W, y + 1.3, near ? 9.9 + W / 2 + 0.3 : H - 5.2, j + i * 7 + up * 3 + ring * 31); } // up behind the arch, which cuts them round
        if (!ring || !up) { const R = W / 2, Y = y + 11.2, c = at(q, a, 0, 0.9); spandrel(k, q, a, R + 0.25, Y, R, y + 24, 0.9, WALL, near && close ? 26 : 12); if (!near) k.sweep(c, a, Y, R + 0.35, [[0, -0.5], [0, 0.5], [0.8, 0.5], [0.8, -0.5]], S.foot, { n: 10 }); else archivolt(k, c, a, Y, R, S, j + up * 5, !up && close); }
        if (!pale && (r * 7) % 1 < 0.6) { const g = at(q, a, (r - 0.5) * W * 0.5, 1.2); sconceFar(k, g, a, y + 4.6, 1, S); }
        if (hollow && !pale) lampAt(at(q, a, (r - 0.3) * 9, -12 - 14 * r), y + 7 + 8 * r, 58);
      }
      if (!ring) { k.box(q, s, 4.6, 0, 1.0, S.foot, a); k.box(q, s, 4.6, 24, 1.0, S.foot, a); farRail(k, at(q, a, -s / 2, 2.4), at(q, a, s / 2, 2.4), 25); }
    }
  }
  // what stands between the rooms, wherever no floor and no bridge is near. The camera looks from the south, so there it keeps further off
  const off = (q, [a, b]) => { const u = [b[0] - a[0], b[1] - a[1]], t = max(0, min(1, ((q[0] - a[0]) * u[0] + (q[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2 || 1))); return [q[0] - a[0] - u[0] * t, q[1] - a[1] - u[1] * t]; }, lines = [...lay.P.flatMap((r) => r.outline.map((q, i) => [q, r.outline[(i + 1) % r.outline.length], 0])), ...lay.B.map((b) => [b.A, b.C, b.w])];
  const inside = (q) => lay.P.some((r) => hypot(q[0] - r.x, q[1] - r.z) < r.bound * 0.8), clear = (q, need) => !inside(q) && lines.every((l) => { const [x, z] = off(q, l), south = z > 0 ? 1.9 : 1; return hypot(x, z / south) > need + l[2]; });
  const G = 17, nx = floor((hi[0] - lo[0] - 16) / G), nz = floor((hi[1] - lo[1] - 16) / G); let blocks = 0, lamps = 0;
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    const r = pick(i, j, lo[0]), q = [lo[0] + 8 + i * G + 5 * (r - 0.5), lo[1] + 8 + j * G + 5 * (pick(j, i) - 0.5)];
    if ((i + j) % 2 === 0 && blocks < 24 && clear(q, 15)) { blocks++; island(k, q, r > 0.5 ? E : 0, 9 + 5 * pick(i, 7), 4.4, 22 + 18 * pick(j, 5), i * 11 + j); }
    else if (!pale && lamps < 36 && r < 0.6 && clear(q, 6)) { lamps++; lampAt(q, 5 + 15 * pick(i, j, 8), 58); }
  }
  // The roof: beams and boards seen from below only, so that a camera above looks through it
  const o = 31, H = 60, x0 = lo[0] - o, z0 = lo[1] - o, x1 = hi[0] + o, z1 = hi[1] + o, mx = round((x1 - x0) / 21), mz = round((z1 - z0) / 21), V = (x, y, z) => [x, y, z]; k.polygon([V(x0, H, z0), V(x1, H, z0), V(x1, H, z1), V(x0, H, z1)], S.deep, 1);
  const under = (A, B, w, y) => { const v = A[0] === B[0] ? [w, 0] : [0, w], P = (q, s, e) => [q[0] + v[0] * s, e, q[1] + v[1] * s], f = v[0] ? 1 : -1, put = (Q) => k.polygon(f > 0 ? Q : Q.slice().reverse(), S.cap, 1); put([P(A, -1, y), P(A, 1, y), P(B, 1, y), P(B, -1, y)]); put([P(A, 1, y), P(A, 1, H), P(B, 1, H), P(B, 1, y)]); put([P(A, -1, H), P(A, -1, y), P(B, -1, y), P(B, -1, H)]); };
  for (let i = 0; i <= mx; i++) { const x = x0 + ((x1 - x0) * i) / mx; under([x, z0], [x, z1], 0.9, H - 3.2); } for (let i = 0; i <= mz; i++) { const z = z0 + ((z1 - z0) * i) / mz; under([x0, z], [x1, z], 0.6, H - 2); }
}
// a bracket on a wall with a candle on it. a: where it looks
function sconce(k, p, a, y = 2.9, size = 1) {
  const S = wood(k), q = at(p, a, 0, 0.42 * size), I = k.white ? PALE.cap : DARK.fine, v = (o, e) => { const [x, z] = at(p, a, 0, o); return [x, k.y + y + e, z]; };
  k.box(at(p, a, 0, 0.04), 0.2 * size, 0.08, y - 0.5 * size, 0.62 * size, S.strap, a); k.tube([v(0.06, -0.34 * size), v(0.24 * size, -0.36 * size), v(0.4 * size, -0.22 * size), v(0.42 * size, 0)], 0.026 * size, I, { n: 6 });
  k.lathe(q, y, [[0, 0], [0.1, 0], [0.2 * size, 0.05], [0.21 * size, 0.08], [0, 0.07]], I, { n: 12 }); candle(k, q, y + 0.06, 0.4 * size, 0.085 * size);
}
// The hidden rooms: cases on three sides that look into the room, candles on their posts and a lamp hung from the beam
// wings: what the two cases at the sides hold, if it is something else
function cupboard(k, p, a, kind = 'drawers', h = 9.53, wings = kind) {
  const host = { host: true }; k.whole(() => cabinet(k, p, a, 23.48, h, 3.56, kind, 3), host); const beam = at(p, a, 0, 9.26), W = 14.72;
  for (const s of sides) { const q = at(p, a, 10.2 * s, 9.26), b = a + s * E; k.whole(() => cabinet(k, q, b, W, h * 0.83, 3.05, wings, 2), host); for (const t of [-1, 0, 1]) sconce(k, at(q, b, t * (W / 2 - 0.24), 3.05 / 2 + 0.12), b, 2.7, 1.15); }
  for (const t of [-0.5, 0.5]) sconce(k, at(p, a, (t * 23.48) / 3, 3.56 / 2 + 0.12), a, 3.1, 1.15);
  k.overhead(() => k.whole(() => truss(k, beam, a, 21.5, h * 0.83, 1.06), { stands: true })); for (const s of sides) hanging(k, at(beam, a, s * 5.4), a, h * 0.83, 3.8, h * 0.37, 'struck', 0.81); k.whole(() => { k.chain(beam, h * 0.83, 6.5); lamp(k, beam, 4.4, 2.2, a, true); });
}
// the small chest of a hidden room
export function coffer(k, p) {
  const S = DARK; k.box(p, 1.56, 0.96, 0.05, 0.56, S.post, 0); round4(k, p, 1.56, 0.96, 0, 0, [[0.04, 0], [0.04, 0.1], [0.01, 0.14], [0, 0.14]], S.cap); const n = 8, c = [p[0], k.y + 0.61, p[1]], ring = (x, r) => Array.from({ length: n + 1 }, (_, i) => { const t = PI * (1 - i / n); return [c[0] + x, c[1] + sin(t) * r * 0.72, c[2] + cos(t) * r]; }); k.sheet([ring(-0.78, 0.48), ring(0.78, 0.48)], S.post, { flip: true, along: true }); for (const x of [-0.78, 0.78]) { const R = ring(x, 0.48); k.polygon(x < 0 ? R : R.slice().reverse(), S.post); }
  for (const x of [-0.55, 0, 0.55]) { const A = ring(x - 0.06, 0.505), B = ring(x + 0.06, 0.505); k.sheet([A, B], S.brass, { flip: true }); k.box([p[0] + x, p[1]], 0.12, 1.0, 0.04, 0.58, S.brass, 0); for (const s of sides) for (const y of [0.2, 0.46]) k.rivet([p[0] + x, k.y + y, p[1] + s * 0.5], [0, 0, s], 0.026, S.brass); } k.box([p[0], p[1] + 0.5], 0.26, 0.05, 0.4, 0.28, S.brass, 0); k.lathe([p[0], p[1]], 0.95, [[0.1, 0], [0.12, 0.03], [0, 0.07]], m('wax', 'seal'), { n: 10 });
}

// Linen hung from a line by a few rings: it sags between them, folds deepen on the way down and the hem lies uneven
function veil(k, p, a, w, y, h, sag = 0.57) {
  const s0 = pick(...p), n = round(min(72, 14 + w * 6)), rows = max(4, min(12, round(h * 0.9))), folds = max(3, round(w * 0.85)), V = (s, t) => {
    const drop = sag * 4 * s * (1 - s) * (1 - 0.5 * t), e = s * folds * TAU, z = (0.1 + 0.2 * t) * (sin(e + s0 * 9 + 0.8 * sin(t * 3 + s * 7)) + 0.35 * sin(e * 2.3 + t * 2 + s0)) + 0.14 * t * sin(3 * PI * s + s0 * 5), [x, Z] = at(p, a, (s - 0.5) * w * (1 - 0.05 * sin(PI * t)), z); return [x, k.y + y - drop - t * (h + 0.16 * sin(7 * s + s0 * 8)), Z]; };
  k.hung('linen', () => k.sheet(Array.from({ length: rows + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => V(j / n, i / rows))), ['linen', INK.linen], { tone: (t, s) => { const e = s * folds * TAU, z = sin(e + s0 * 9 + 0.8 * sin(t * 3 + s * 7)); return (0.82 + 0.24 * z) * (1 - 0.22 * t ** 6); } }));
  const c = max(2, round(w / 1.4)); for (let i = 0; i <= c; i++) { const q = V(i / c, 0); k.link([q[0], q[1] + 0.1, q[2]], [0, 1, 0], [cos(a), 0, sin(a)], 0.13, 0.1, 0.022, DARK.fine, 5); }
}

// These stand or hang by themselves, a level's own versions of them too: before the camera each goes away as a whole (veil.js). A case takes
// along what is fixed to it
const PIECES = ['pier', 'rib', 'truss', 'ladder', 'contents', 'page', 'candle', 'lamp', 'watchfire', 'book', 'stack', 'coffer', 'sconce', 'cabinet', 'bookwall'];
export const apart = (K) => Object.fromEntries(Object.entries(K).map(([n, f]) => [n, PIECES.includes(n) && typeof f === 'function' ? (k, ...q) => k.whole(() => f(k, ...q), { host: n === 'cabinet' || n === 'bookwall', stands: n === 'rib' || n === 'truss' }) : f]));
export const KIT = apart({ pier, veil, rib, truss, rail, ladder, foot, contents, cabinet, page, candle, lamp, watchfire, book, stack, desk, tiles, facade, enclosure, coffer, cupboard, sconce });
