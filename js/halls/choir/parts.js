// The carved, cast and joined things of the Choir Stair. Every one stands in a frame F of the workbench (bench.js): x along its front, z out of it,
// and y the height in the world.
import { T, TAU } from '../../gfx.js';
import { INK } from './materials.js';
import { PRO, shade, vec } from './bench.js';

const { sin, cos, PI, abs, max, min, round, hypot, sqrt, acos, asin, floor } = Math, SIDES = [-1, 1], H = PI / 2;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => max(a, min(b, v));

/* ---------- pointed arches ---------- */
// half the outline of an arch that is 2a wide and rises b: from its foot (a, 0) to its crown (0, b), all of it moved out by o
export function pointed(a, b, o = 0, n = 7) {
  if (b < a) return Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * H; return [(a + o) * cos(t), (b + o) * sin(t)]; });
  const R = (a * a + b * b) / (2 * a), cx = a - R, end = acos(clamp(-cx / (R + o), -1, 1)); return Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * end; return [i === n ? 0 : cx + (R + o) * cos(t), (R + o) * sin(t)]; });
}
export const crownAt = (a, b, x) => { x = min(abs(x), a); if (b < a) return b * sqrt(max(0, 1 - (x / a) ** 2)); const R = (a * a + b * b) / (2 * a), cx = a - R; return sqrt(max(0, R * R - (x - cx) ** 2)); };
// the whole outline, from the bottom on the right over the crown to the bottom on the left
export function outline(w, y, spring, b, o = 0, n = 7) { const P = pointed(w / 2, b, o, n); return [[w / 2 + o, y], ...P.map(([x, v]) => [x, spring + v]), ...P.slice(0, -1).reverse().map(([x, v]) => [-x, spring + v]), [-w / 2 - o, y]]; }
const at = (P, z) => P.map(([x, y]) => [x, y, z]);

/* ---------- windows ---------- */
// where the wheel sits in the head of a window: as large as leaves the arch round it
export function wheelIn(w, y, h) { const r = min(w * 0.36, h * 0.2), b = h * 0.42, s = y + h * 0.58, room = (c) => { let m = Infinity; for (const [x, v] of pointed(w / 2, b, 0, 24)) m = min(m, hypot(x, s + v - c)); return m; }; let c = s + b * 0.1; while (room(c + 0.05) > r * 1.16 && c < s + b) c += 0.05; return { r, y: c }; }
export function lancet(F, { w, y, h, rose = false, blind = false, z = 0, plain = false, far = false }) {
  const spring = y + h * 0.58, b = h * 0.42, t = clamp(0.055 * w + 0.09, 0.12, 0.42), n = far ? 4 : 7, lights = w < 1.5 ? 1 : w < 6 ? max(2, round(w / 1.35)) : max(4, min(6, round(w / 2.1))), lw = w / lights, top = (x) => spring + crownAt(w / 2, b, x), Z = z + 0.14;
  if (blind) F.pane(outline(w, y, spring, b, 0, n), z + 0.02, 'chalk', (x, v) => [x, v], INK.soot);
  else {
    // bright where the light behind it stands, and deep red towards its foot and its sides
    const heart = y + h * 0.5, cell = min(1.6, lw), luck = (a, b) => { const q = sin(a * 12.9898 + b * 78.233 + w * 9.1) * 43758.5453; return q - floor(q); }, tone = (x, v) => { const e = Math.exp(-(((x / w) * 1.9) ** 2) - ((v - heart) / (h * 0.32)) ** 2), k = (0.24 + 1.95 * e * e + 0.35 * e) * (0.55 + 0.9 * luck(floor((x + w / 2) / lw), floor((v - y) / (cell * 1.4)))); return [k, k * (0.55 + 2.3 * e ** 3), k * (0.75 + 1.7 * e ** 3)]; }, m = far ? 3 : clamp(round(h / 1.2), 4, 18), k = lights === 1 ? 6 : 3;
    for (let i = 0; i < lights; i++) { const x0 = -w / 2 + i * lw; for (let j = 0; j < k; j++) { const a = x0 + (lw * j) / k, b_ = x0 + (lw * (j + 1)) / k, A = [], n_ = m; for (let q = 0; q <= n_; q++) A.push([a, lerp(y, top(a), q / n_)], [b_, lerp(y, top(b_), q / n_)]); F.mesh(A, Array.from({ length: n_ }, (_, q) => [2 * q, 2 * q + 1, 2 * q + 3, 2 * q, 2 * q + 3, 2 * q + 2]).flat(), Z, 'lancet', (x, v) => [((i % 2) + (x - x0) / lw) / 2, (v - y) / (4 * lw) + (i >> 1) * 0.31 + luck(w, h)], tone); } }
  }
  // orders of stone, one outside the other, and a thread of gold between them
  F.draw(at(outline(w, y - 0.1, spring, b, t * 0.5, n), z + 0.24), PRO.mould(t, 0.46), INK.pale, { joint: far ? 0 : 0.75 });
  if (!plain) { F.draw(at(outline(w, y - 0.1, spring, b, t * 1.45, n), z + 0.36), PRO.mould(t * 1.1, 0.74), INK.stone, { joint: far ? 0 : 0.9 }); F.draw(at(outline(w, y, spring, b, t * 0.98, n), z + 0.5), PRO.bead(0.028 + t * 0.05), INK.gold, { ends: false }); F.draw(at(outline(w, spring - h * 0.04, spring, b, t * 2.3, n), z + 0.42), PRO.mould(t * 0.7, 0.6), INK.pale); }
  F.loft([0, y - 0.46, z + 0.02], w + 0.5 + t, 0.92, [[-0.04, 0], [0.02, 0.1], [0.16, 0.24], [0.18, 0.34], [0.04, 0.46]], INK.pale);
  if (lights > 1 || h > 4) {
    const s = clamp(lw * 0.1, 0.06, 0.3), W = rose ? wheelIn(w, y, h) : { r: 0, y: 0 }, R = W.r, ry = W.y, low = rose ? min(spring, ry - R - lw * 0.55) : spring - lw * 0.1, bar = PRO.mould(s, max(0.26, s * 1.7)), r = lw * 0.62;
    for (let i = 1; i < lights; i++) { const x = -w / 2 + i * lw; F.draw([[x, y, Z + 0.1], [x, rose ? low + r * 0.2 : top(x), Z + 0.1]], bar, INK.stone); }
    if (lights > 1) for (let i = 0; i < lights; i++) { const x = -w / 2 + (i + 0.5) * lw, P = pointed(lw / 2, r, 0, 4), fits = top(abs(x) + lw * 0.3) > low + r * 0.6; if (!fits) continue; F.draw([...P.map(([u, v]) => [x + u, low + v, Z + 0.1]), ...P.slice(0, -1).reverse().map(([u, v]) => [x - u, low + v, Z + 0.1])], bar, INK.stone, { ends: false }); if (!far) for (const q of SIDES) F.plate([[x + q * lw * 0.46, low + r * 0.1], [x + q * lw * 0.17, low + r * 0.32], [x + q * lw * 0.34, low + r * 0.62]], Z + 0.16, 0.1, INK.stone, { mute: true }); }
    if (!rose && lights > 1) { const cy = low + r + (top(0) - low - r) * 0.42, cr = min(lw * 0.55, (top(0) - low - r) * 0.4); if (cr > 0.2) eye(F, 0, cy, Z + 0.12, cr, s); }
    if (!far && !blind) for (let v = y + 0.9; v < low; v += max(0.95, h / 9)) F.rod([-w / 2, v, Z + 0.05], [w / 2, v, Z + 0.05], 0.022, INK.iron, { n: 4 });
    // a very large one is held by a gallery of stone at half its height
    if (h > 13 && (!far || w > 5) && !blind) for (const e of rose ? [0.4, 0.72] : [0.33, 0.66]) { const v = y + (low - y) * e; F.draw([[-w / 2, v, Z + 0.16], [w / 2, v, Z + 0.16]], PRO.mould(s * 2.4, 0.34), INK.stone, { ends: false }); for (let i = 0; i < lights; i++) { const x = -w / 2 + (i + 0.5) * lw, P = pointed(lw / 2, r * 0.8, 0, 4); F.draw([...P.map(([u, q]) => [x + u, v - r * 0.95 + q, Z + 0.1]), ...P.slice(0, -1).reverse().map(([u, q]) => [x - u, v - r * 0.95 + q, Z + 0.1])], bar, INK.stone, { ends: false }); } }
  }
}
// a ring with four leaves in it
function eye(F, x, y, z, r, s) { F.draw(circle(x, y, z, r, 16), PRO.mould(s, 0.24), INK.stone, { closed: true, ends: false }); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * H, P = [[r * 0.98, -0.32], [r * 0.52, 0], [r * 0.98, 0.32]].map(([q, e]) => [x + cos(a + e) * q, y + sin(a + e) * q]); F.plate(P, z + 0.05, 0.1, INK.stone, { mute: true }); } }
export const circle = (x, y, z, r, n, a0 = 0) => Array.from({ length: n }, (_, i) => [x + cos(a0 + (i / n) * TAU) * r, y + sin(a0 + (i / n) * TAU) * r, z]);

export function roseWindow(F, { y, r, z = 0, glass = true, tint = INK.stone, far = false }) {
  const n = r > 3 ? 16 : r > 1.4 ? 12 : 8, s = clamp(r * 0.055, 0.07, 0.42), d = clamp(r * 0.12, 0.2, 0.9), N = far ? 24 : 40, mid = r * 0.6, hub = r * 0.24;
  if (glass) { F.pane(circle(0, y, 0, r, N), z - 0.02, 'rose', (x, v) => [0.5 + x / (2 * r), 0.5 + (v - y) / (2 * r)]); }
  F.draw(circle(0, y, z, r + s * 0.9, N), PRO.mould(s * 2.2, max(d * 1.6, 0.75)), INK.pale, { closed: true, joint: far ? 0 : 0.8 }); F.draw(circle(0, y, z + d * 0.36, r + s * 2.7, N), PRO.mould(s * 1.6, d * 1.3), INK.stone, { closed: true, joint: far ? 0 : 1.1 }); F.draw(circle(0, y, z + d * 0.86, r + s * 1.9, N), PRO.bead(s * 0.26), INK.gold, { closed: true, ends: false });
  const bar = PRO.mould(s, d * 0.6), thin = PRO.mould(s * 0.72, d * 0.5), Z = z + d * 0.22, P = (a, q) => [cos(a) * q, y + sin(a) * q, Z];
  F.draw(circle(0, y, Z, hub, 20), PRO.mould(s * 1.1, d * 0.8), INK.gold, { closed: true });
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU, e = PI / n; F.draw([P(a, hub), P(a, mid)], bar, tint);
    // each petal closes in a round head; outside of it, smaller ones stand between them
    const c = (i / n) * TAU, q = mid * sin(e) / (1 + sin(e) * 0.1), m = mid * cos(e), L = Array.from({ length: 13 }, (_, j) => { const t = -H + (j / 12) * PI, u = m + cos(t) * q * 0.95, v = sin(t) * q; return [cos(c) * u - sin(c) * v, y + sin(c) * u + cos(c) * v, Z]; }); F.draw(L, thin, tint, { ends: false });
    F.draw([P(a, mid * 0.98), P(a, r)], thin, tint); if (r > 1.2 && !far) { const g = r - mid - q * 0.55, o = r - g * 0.42; F.draw(circle(cos(c) * o, y + sin(c) * o, Z, g * 0.33, 10), thin, tint, { closed: true, ends: false }); }
  }
  F.turn([0, 0, 0].map((v, i) => [0, y, Z + d * 0.1][i]), [[0, -0.02], [hub * 0.52, 0], [hub * 0.5, d * 0.2], [hub * 0.3, d * 0.42], [0, d * 0.5]], INK.gold, { a: [H, 0, 0], n: 14, mute: true });
}

/* ---------- stone that reaches up ---------- */
export const crocket = (F, p, s, a, ink = INK.pale) => { F.turn(p, [[0.05 * s, -0.1 * s], [0.12 * s, 0.1 * s], [0.34 * s, 0.34 * s], [0.4 * s, 0.56 * s], [0.2 * s, 0.76 * s], [0, 0.8 * s]], ink, { n: 5, a }); };
export function finial(F, p, s, ink = INK.pale) { F.turn(p, [[0.1 * s, 0], [0.12 * s, 0.2 * s], [0.34 * s, 0.3 * s], [0.36 * s, 0.4 * s], [0.13 * s, 0.5 * s], [0.13 * s, 0.7 * s], [0.42 * s, 0.86 * s], [0.46 * s, 1 * s], [0.2 * s, 1.16 * s], [0.06 * s, 1.5 * s], [0, 1.9 * s]], ink, { n: 8 }); }
// a square spire with leaves up its four edges
export function spirelet(F, [x, y, z], w, h, { ink = INK.dark, n = clamp(round(h / (w * 0.62)), 2, 9), leaf = INK.pale, a = 0 } = {}) {
  const G = F.child([x, y, z], a), t = 0.07; G.loft([0, 0, 0], w, w, [[0, 0], [-w * 0.5 + w * t, h * 0.94]], ink, { coat: 'carved' }); for (const i of SIDES) for (const j of SIDES) { G.rod([(i * w) / 2, 0, (j * w) / 2], [i * w * t, h * 0.94, j * w * t], w * 0.045, leaf, { n: 5 }); for (let k = 0; k < n; k++) { const e = (k + 0.5) / n, q = (w / 2) * (1 - e) + w * t * e; crocket(G, [i * q, h * 0.94 * e, j * q], w * 0.24 * (1 - 0.35 * e), [0.75, (i > 0 ? 1 : -1) * (j > 0 ? PI / 4 : (3 * PI) / 4), 0], leaf); } } finial(G, [0, h * 0.9, 0], w * 0.3, leaf);
}
export function pinnacle(F, w, y0, y1, tip, { far = false } = {}) {
  const H_ = y1 - y0, hi = min(H_ * 0.72, w * 4.2), Y = y1 - hi, q = w * 0.88; F.loft([0, 0, 0], w, w, [[0.1 * w, y0], [0.1 * w, Y - w * 1.1], [0, Y - w * 0.7], [0, Y - 0.12 * w], [0.09 * w, Y - 0.04 * w], [0.09 * w, Y + 0.05 * w], [-0.06 * w, Y + 0.16 * w], [-0.06 * w, y1 - w * 0.42], [0.1 * w, y1 - w * 0.24], [0.13 * w, y1 - w * 0.12], [0.02 * w, y1]], INK.stone, { top: true });
  F.loft([0, Y + 0.02 * w, 0], w * 1.2, w * 1.2, [[0, 0], [0.012, 0.02], [0, 0.05]], INK.gold);
  for (let i = 0; i < 4; i++) { const G = F.child([0, 0, 0], i * H).child([0, 0, q / 2]); if (i === 2 && far) continue; const a = Y + w * 0.4, h = y1 - w * 0.75 - a; if (h > w * 0.8) { const o = outline(w * 0.5, a, a + h * 0.72, h * 0.28, 0, 4); G.pane(o, 0.012, 'chalk', (x, y) => [x, y], INK.soot); G.draw(at(o, 0.03), PRO.mould(w * 0.09, 0.09 * w + 0.03), INK.pale, { ends: false }); }
    // a small gable on every side, where the spire begins
    G.plate([[-w * 0.52, y1 - w * 0.12], [w * 0.52, y1 - w * 0.12], [0, y1 + w * 0.78]], w * 0.14, w * 0.2, INK.stone, { coat: 'carved' }); for (const s of SIDES) G.beam([s * w * 0.56, y1 - w * 0.14, w * 0.08], [0, y1 + w * 0.84, w * 0.08], w * 0.09, w * 0.28, INK.pale); }
  spirelet(F, [0, y1, 0], w * 0.92, tip * 1.05, { n: far ? 3 : undefined });
}
export function gable(F, w, d, y, rise, { ink = INK.stone, far = false } = {}) {
  F.plate([[-w / 2, y], [w / 2, y], [0, y + rise]], d / 2, d, ink, { coat: 'wall' }); const l = hypot(w / 2, rise), c = clamp(w * 0.05, 0.2, 0.7), n = clamp(round(l / 1.15), 3, 12);
  for (const s of SIDES) { F.draw([[s * (w / 2 + c * 0.6), y - c * 0.1, 0], [0, y + rise + c * 0.9, 0]], PRO.bar(c, d + c * 0.9), INK.pale, { face: [0, 0, 1], joint: 1.3 }); F.draw([[s * (w / 2 + c * 0.2), y - c * 0.1, d / 2 + c * 0.5], [0, y + rise + c * 0.42, d / 2 + c * 0.5]], PRO.bead(0.045), INK.gold, { ends: false }); for (let i = 1; i < n; i++) { const e = i / n; crocket(F, [s * (w / 2 + c) * (1 - e), y + (rise + c) * e + c * 0.3, d / 2 - 0.1], c * 1.5, [0, 0, -s * 0.8]); } }
  finial(F, [0, y + rise + c, d / 2 - c * 0.4], c * 1.6); if (w > 4) { const r = min(w * 0.13, rise * 0.24), v = y + rise * 0.38; if (r > 1.3) { roseWindow(F.child([0, 0, d / 2]), { y: v, r: r * 0.86, z: 0.06, far }); } else { F.pane(circle(0, v, 0, r, 18), d / 2 + 0.02, 'chalk', (x, q) => [x, q], INK.soot); eye(F, 0, v, d / 2 + 0.08, r, 0.13); } }
}
// a strut of stone that leaps from a to b: a rib below, a straight coping above, and small shafts between them
export function flyer(B, a, b, w, { far = false } = {}) {
  if (a[1] > b[1]) [a, b] = [b, a]; const L = hypot(b[0] - a[0], b[2] - a[2]), up = b[1] - a[1], yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), F = B.at(a[0], a[1], a[2], yaw); if (L < 0.4) return;
  const P = Array.from({ length: 11 }, (_, i) => { const e = (i / 10) * H; return [L * (1 - cos(e)) * 0.75 + (L * 0.25 * i) / 10, up * (sin(e) * 0.82 + (0.18 * i) / 10), 0]; }), hi = (x) => up * (0.3 + 0.88 * (0.5 * (x / L) + 0.5 * sin(clamp(x / L, 0, 1) * H))) + w * 1.1, back = (dy) => Array.from({ length: 9 }, (_, i) => { const x = lerp(-w * 0.3, L + w * 0.2, i / 8); return [x, hi(x) + dy, 0]; }); // its back is bowed with the rib, and comes to a ridge
  F.draw(P, PRO.mould(w * 0.95, w * 0.8), INK.stone, { joint: far ? 0 : 0.8 }); F.draw(P, PRO.mould(w * 0.95, w * 0.8), INK.stone, { face: [0, 0, -1], ends: false }); F.draw(back(-w * 0.08), PRO.bar(w * 0.36, w * 1.05), INK.pale, { joint: 1.4 }); F.draw(back(w * 0.18), PRO.bar(w * 0.24, w * 0.66), INK.stone, { joint: 1.4 }); if (!far) F.draw(back(w * 0.34), PRO.bar(w * 0.16, w * 0.28), INK.pale, { joint: 1.1 });
  F.draw(back(-w * 0.32).map(([x, v]) => [x, v, w * 0.42]), PRO.bead(0.04), INK.gold, { ends: false }); const n = clamp(round(L / (w * 1.5)), 2, 9); for (let i = 1; i < n; i++) { const e = i / n, x = L * e, k = P.findIndex((p) => p[0] >= x), p = P[max(1, k)], o = P[max(1, k) - 1], y0 = lerp(o[1], p[1], (x - o[0]) / (p[0] - o[0] || 1)), y1 = hi(x) - w * 0.2; if (y1 - y0 > w * 0.5) F.beam([x, y0, 0], [x, y1, 0], w * 0.3, w * 0.42, INK.stone); }
  if (!far) for (let i = 1, m = round(L / 1.6); i < m; i++) crocket(F, [(L * i) / m, hi((L * i) / m) + w * 0.4, 0], w * 0.34, 0, INK.stone);
}
// A shaft of living rock, wide at the top, with ledges in it
// wide: how far it reaches to each side, for a rock under a floor that is not round
export function crag(F, r, y, base, seed = 1, foot = 0.24, wide) {
  const h = min(y - base, 60), n = clamp(round(r * 3.4), 14, 44), m = clamp(round(h / 1.5), 8, 26), P = [], N = [], I = [], K = [], V = (a, b) => { const v = sin(a * 12.9898 + b * 78.233 + seed * 3.71) * 43758.5453; return v - floor(v); }, soft = (t) => t * t * (3 - 2 * t);
  // blocks that split along beds: coarse ones first, small ones on them
  const noise = (u, v, k) => { const U = u * k, i = floor(U), j = floor(v), a = soft(U - i), b = soft(v - j), at = (p, q) => V((((p % k) + k) % k) + k * 17, q); return lerp(lerp(at(i, j), at(i + 1, j), a), lerp(at(i, j + 1), at(i + 1, j + 1), a), b); }, body = (t) => lerp(1, foot, max(0, (t - 0.05) / 0.95) ** 0.66), pts = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const t = j / m, bed = j % 3 === 1 ? 0.07 : j % 3 === 2 ? -0.04 : 0, a = ((i + (V(i, j) - 0.5) * 0.4) / n) * TAU, u = i / n, big = noise(u, t * 5, 6), mid = noise(u, t * 11, 13), k = j ? 0.72 + 0.44 * big + 0.24 * mid + bed + (V(i, j + 90) - 0.5) * 0.07 : wide ? 0.55 : 1.02, d = r * body(t) * k; const [wx, wz] = wide ? wide.map((v) => (v / r) * lerp(max(abs(cos(a)), abs(sin(a))) ** -0.8, 1, min(1, t * 1.6))) : [1, 1]; pts.push([cos(a) * d * wx, y - h * t + (j ? (V(i, j + 7) - 0.5) * (h / m) * 0.55 : -V(i, 5) * min(1.1, r * 0.09)), sin(a) * d * wz]); }
  const tri = (a, b, c, t) => { const p = [a, b, c].map((q) => F.world(pts[q])), u = vec.unit(vec.cross(vec.sub(p[1], p[0]), vec.sub(p[2], p[0]))), i = P.length / 3; for (const q of p) { P.push(...q); N.push(...u); K.push((1.12 - 0.5 * t) * (0.92 - 0.2 * max(0, u[1]))); } I.push(i, i + 1, i + 2); };
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + ((i + 1) % n), c = a + n, d = b + n; tri(a, b, c, j / m); tri(b, d, c, j / m); } pts.push([0, y - 0.12 + (h < r * 3 && !wide ? r * 0.22 : 0), 0]); for (let i = 0; i < n; i++) tri(pts.length - 1, (i + 1) % n, i, 0); return [P, N, I, K];
}

// a boulder: a ball that has lost a piece on every side
export function chunk(F, r, y, seed = 1) {
  const V = (a) => { const v = sin(a * 12.9898 + seed * 3.71) * 43758.5453; return v - floor(v); }, cuts = Array.from({ length: 30 }, (_, i) => { const t = V(i) * TAU, u = V(i + 20) * 2 - 1, s = sqrt(1 - u * u); return [[cos(t) * s, u, sin(t) * s], (i < 9 ? 0.52 + 0.3 * V(i + 40) : 0.74 + 0.16 * V(i + 40))]; }), g = new T.IcosahedronGeometry(1, 3).attributes.position, P = [], N = [], I = [], K = [], s = [1 + 0.4 * V(70), 0.8 + 0.4 * V(71), 0.9 + 0.3 * V(72)];
  for (let i = 0; i < g.count; i += 3) { const p = [0, 1, 2].map((j) => { let q = [g.getX(i + j), g.getY(i + j), g.getZ(i + j)]; for (const [n, d] of cuts) { const e = vec.dot(q, n) - d; if (e > 0) q = vec.add3(q, n, -e * 0.94); } const b = 1 + 0.07 * sin(q[1] * 13 + seed + 2 * q[0]) + 0.05 * sin(q[0] * 9 + q[2] * 11 + seed); return F.world([q[0] * r * s[0] * b, y + q[1] * r * s[1], q[2] * r * s[2] * b]); }), u = vec.unit(vec.cross(vec.sub(p[1], p[0]), vec.sub(p[2], p[0]))), k = P.length / 3; for (const q of p) { P.push(...q); N.push(...u); K.push(1 + 0.25 * u[1]); } I.push(k, k + 1, k + 2); } return [P, N, I, K];
}

/* ---------- pipes ---------- */
export function pipe(F, r, y, h, { ink = INK.silver, mouth = r > 0.17, far = false, band = h > 9 } = {}) {
  const f = h * 0.1, n = far ? 9 : r > 0.7 ? 28 : r > 0.3 ? 18 : 12, lip = min(0.12, r * 0.2), t = y + h; F.turn([0, 0, 0], [[r * 0.3, y], [r * 0.36, y + 0.03], [r * 0.4, y + f * 0.1], [r * 0.93, y + f * 0.92], [r * 1.02, y + f], [r * 1.02, y + f + lip * 0.5], [r * 0.98, y + f + lip * 0.7], [r * 0.98, t - lip * 1.6], [r * 1.05, t - lip * 1.3], [r * 1.05, t - lip * 0.3], [r * 1.0, t], [r * 0.86, t], [r * 0.84, t - r * 1.2]], ink, { n }); F.turn([0, t - r * 1.1, 0], [[r * 0.86, 0], [0, 0.01]], INK.soot, { n: 8 });
  if (band) for (const e of far ? [0.55] : [0.4, 0.72]) F.turn([0, y + h * e, 0], [[r * 0.98, -r * 0.2], [r * 1.05, -r * 0.16], [r * 1.05, r * 0.16], [r * 0.98, r * 0.2]], INK.gold, { n });
  if (!mouth) return; const m = y + f + lip, large = r > 0.5, w = r * (large ? 0.44 : 0.56), z = r * (large ? 0.78 : 0.86), o = r * (large ? 1.25 : 1.5); // a large one has its mouth let into it, not set before it
  // the mouth, dark, under a lip that comes to a point
  F.plate([[-w, m], [w, m], [w * 0.96, m + r * 0.52], [-w * 0.96, m + r * 0.52]], z + r * 0.13, r * 0.4, INK.soot, { coat: 'chalk' }); F.plate([[-w * 0.98, m + r * 0.5], [w * 0.98, m + r * 0.5], [w * 0.62, m + o * 0.72], [0, m + o * 1.12], [-w * 0.62, m + o * 0.72]], z + r * 0.12, r * 0.42, shade(ink, 0.62), { bevel: min(0.02, r * 0.04) });
  if (!far) { for (const s of SIDES) { F.beam([s * w * 0.99, m + r * 0.5, z + r * 0.14], [s * w * 0.62, m + o * 0.72, z + r * 0.12], r * 0.07, r * 0.07, INK.gold); F.beam([s * w * 0.62, m + o * 0.72, z + r * 0.12], [0, m + o * 1.12, z + r * 0.13], r * 0.07, r * 0.07, INK.gold); } F.beam([-w * 1.06, m + r * 0.52, z + r * 0.18], [w * 1.06, m + r * 0.52, z + r * 0.18], r * 0.08, r * 0.1, INK.gold); F.beam([-w * 1.06, m, z + r * 0.17], [w * 1.06, m, z + r * 0.17], r * 0.09, r * 0.1, INK.gold); for (const s of SIDES) F.beam([s * w * 1.06, m - r * 0.1, z + r * 0.1], [s * w * 1.06, m + r * 0.62, z + r * 0.1], r * 0.12, r * 0.26, large ? shade(ink, 0.7) : ink); }
}
// oak, panelled: what pipes stand in
export function casework(F, w, h, d, { y = 0, z = 0, x = 0, ink = INK.oak, gilt = true, faces = [0, 1, 3], cap = true, tracery: carved = true, far = false } = {}) {
  const G = F.child([x, 0, z]); G.loft([0, y, 0], w, d, [[0, 0], [0, h]], shade(ink, 0.36)); const s = clamp(min(w, h) * 0.09, 0.05, 0.3), e = clamp(s * 0.62, 0.03, 0.18);
  for (const i of faces) { const L = i % 2 ? d : w, D = i % 2 ? w : d, Q = G.child([0, 0, 0], i * H).child([0, 0, D / 2]); if (L < 0.3) continue; const rows = max(1, round(h / clamp(h, 1.2, w > 5 ? 5.4 : 3.4))), n = max(1, round(L / clamp(h / rows * 0.5, 0.55, 2.2))), pw = L / n, ph = h / rows;
    for (let j = 0; j <= n; j++) Q.box([-L / 2 + clamp(j * pw, s / 2, L - s / 2), y, 0], [s, h, e * 2], ink); for (let j = 0; j <= rows; j++) Q.box([0, y + clamp(j * ph, s / 2, h - s / 2) - s / 2, 0.006], [L, s, e * 2], ink);
    if (far) continue; for (let r = 0; r < rows; r++) for (let j = 0; j < n; j++) { const cx = -L / 2 + (j + 0.5) * pw, a = pw - s * 1.5, y0 = y + r * ph + s, q = ph - s * 2; if (a < 0.2 || q < 0.2) continue;
      if (carved && q > 0.75) { const b = min(a * 0.62, q * 0.4), O = outline(a * 0.9, y0 + 0.02, y0 + q * 0.94 - b, b, 0, 4).map(([u, v]) => [u + cx, v]); Q.draw(at(O, e * 0.4), PRO.mould(s * 0.42, e * 1.4), ink, { ends: false }); if (gilt) Q.draw(at(O.map(([u, v]) => [cx + (u - cx) * 0.84, y0 + 0.05 + (v - y0) * 0.95]), e * 0.1), PRO.bead(0.014 + s * 0.14), INK.gold, { ends: false }); if (a > 0.9 && q > 1.6) { // two lights under a ring, as in a window
        const R_ = a * 0.17, top = y0 + q * 0.94 - b * 0.72; Q.box([cx, y0, e * 0.35], [s * 0.34, top - R_ - y0, e], ink); for (const o of SIDES) Q.draw(at(outline(a * 0.4, y0 + 0.02, top - R_ * 1.3 - a * 0.24, a * 0.24, 0, 3).map(([u, v]) => [u + cx + o * a * 0.215, v]), e * 0.3), PRO.mould(s * 0.28, e), ink, { ends: false }); Q.draw(Array.from({ length: 13 }, (_, i) => [cx + cos(i * TAU / 12) * R_, top + sin(i * TAU / 12) * R_, e * 0.35]), PRO.mould(s * 0.3, e), gilt ? INK.gold : ink, { ends: false }); } } else { Q.box([cx, y0 + q * 0.1, -e * 0.2], [a * 0.82, q * 0.8, e], shade(ink, 0.86)); if (gilt) Q.loft([cx, y0 + q * 0.05, e * 0.12], a * 0.9, 0.02, [[0, 0], [0, 0.02]], INK.gold); } } }
  if (cap) moulding(G, [0, y + h, 0], w, d, 0.22 + s * 0.6, 0.1 + s * 0.5, gilt ? INK.brass : ink);
}
// a moulded band round a box: its lower edge at p, h high, o out from it
export function moulding(F, p, w, d, h, o, ink, { gold = false, a = 0, top = true, foot = true, ...more } = {}) { F.loft(p, w, d, [[-0.01, 0], [o * 0.2, 0], [o * 0.35, h * 0.18], [o * 0.4, h * 0.3], [o * 0.85, h * 0.5], [o, h * 0.6], [o, h * 0.86], [o * 0.7, h], [-0.01, h]], ink, { a, top, foot, ...more }); if (gold) F.loft([p[0], p[1] + h * 0.6, p[2]], w, d, [[o, 0], [o + 0.018, 0.012], [o + 0.018, min(0.05, h * 0.2)], [o, min(0.062, h * 0.26)]], INK.gold, { a, top: false }); }

/* ---------- bells ---------- */
// Cast bronze, gone green where the rain runs down it. cracked: it has split from the lip upwards, and a piece of the lip is gone
export function bell(F, y, h, { ink = INK.bell, cracked = false, n = h > 6 ? 72 : h > 2.4 ? 40 : 26, tongue = true } = {}) {
  if (ink === INK.gold || ink === INK.brass || ink === INK.aged) ink = INK.bell;
  const r = h * 0.48, P = [[0.86, 0.02], [0.97, 0], [1, 0.035], [0.985, 0.075], [0.925, 0.12], [0.94, 0.128], [0.94, 0.142], [0.905, 0.15], [0.8, 0.25], [0.745, 0.34], [0.765, 0.35], [0.765, 0.375], [0.735, 0.385], [0.67, 0.55], [0.635, 0.63], [0.655, 0.64], [0.655, 0.66], [0.625, 0.67], [0.645, 0.685], [0.645, 0.7], [0.6, 0.715], [0.5, 0.79], [0.3, 0.85], [0.16, 0.87], [0.13, 0.9], [0, 0.9]], rough = h > 1.4;
  if (F.fit || !rough) F.turn([0, y, 0], P.map(([a, b]) => [a * r, b * h]), ink, { n }); else {
    const rows = [], V = [], N = [], I = [], K = [], U = [], seed = y * 1.7 + h * 3.1, green = [INK.verdigris[0] / ink[0], INK.verdigris[1] / ink[1], INK.verdigris[2] / ink[2]];
    P.forEach((q, i) => { if (!i) return; const o = P[i - 1], m = max(1, round(hypot(q[0] - o[0], q[1] - o[1]) * (cracked ? 16 : 7))), l = hypot((q[0] - o[0]) * r, (q[1] - o[1]) * h) || 1, nn = [((q[1] - o[1]) * h) / l, (-(q[0] - o[0]) * r) / l]; for (let j = 0; j <= m; j++) rows.push([lerp(o[0], q[0], j / m), lerp(o[1], q[1], j / m), nn[0], nn[1], j === 0]); });
    // the split: how wide it is, and where its middle lies, at each height
    const zig = (v) => 0.1 * sin(v * 23 + 0.6) + 0.05 * sin(v * 57) + 0.028 * sin(v * 131 + 1) + 0.014 * sin(v * 307), gap = (v) => (!cracked || v > 0.66 ? 0 : (0.022 + 0.13 * (1 - v / 0.66) ** 1.4) + (v < 0.1 ? 0.2 * (1 - v / 0.1) ** 0.7 : 0));
    const stain = (a, v) => { const s = 0.5 + 0.5 * sin(a * 7 + seed + sin(v * 9 + a * 2) * 0.7), t = 0.5 + 0.5 * sin(a * 19 + seed * 2 + sin(v * 5) * 1.2), u = 0.5 + 0.5 * sin(a * 3 - v * 7 + seed), e = [0.12, 0.345, 0.64, 0.71].reduce((m, w) => max(m, w > v ? max(0, 1 - (w - v) * 9) : 0), 0); return clamp(s * 0.34 + t * 0.26 + u * 0.3 + e * 0.5 - 0.2, 0, 0.95); };
    rows.forEach(([q, v, a, b, first], j) => { const c = zig(v) * (1 - v), g = gap(v); for (let i = 0; i <= n; i++) { const t = c + g + ((TAU - 2 * g) * i) / n, k = stain(t, v), d = 0.78 + 0.3 * (1 - k) * (0.5 + 0.5 * sin(t * 5 + v * 4)); V.push(sin(t) * q * r, y + v * h, cos(t) * q * r); N.push(sin(t) * a, b, cos(t) * a); U.push((1 - abs((2 * i) / n - 1)) * r * PI, v * h * 1.25); K.push([0, 1, 2].map((m) => lerp(1, green[m], k) * d)); if (!first && i < n) { const e = (j - 1) * (n + 1) + i, f = e + n + 1; I.push(e, e + 1, f, f, e + 1, f + 1); } } });
    F.raw('metal', ink, V, N, I, { tone: K, uv: U });
    if (cracked) { // how thick the metal is shows in the split: raw bronze on both sides of it, and behind it the inside of the bell, lit from below
      const thick = (v) => 0.8 + 0.07 * min(1, v * 2.4), at = (t, q, v) => [sin(t) * q * r, y + v * h, cos(t) * q * r], edge = (v, s) => zig(v) * (1 - v) + s * gap(v), low = rows.filter(([, v]) => v <= 0.7); for (const s of SIDES) { const A = [], M = [], J = [], C = []; let m = 0; for (const [q, v] of low) { if (v > 0.67) break; const t = edge(v, s), u = thick(v), b = 0.014 * sin(v * 190 + s); A.push(...at(t, q, v), ...at(t - s * (0.03 + b), q * 0.97, v), ...at(t - s * b * 0.6, q * u, v)); for (let i = 0; i < 3; i++) M.push(-s * cos(t) + (i ? 0 : 0.5 * sin(t)), 0, s * sin(t) + (i ? 0 : 0.5 * cos(t))); const k = 1.5 + 0.4 * sin(v * 83); C.push(k * 1.3, k, k * 0.6); if (m) for (const o of [0, 1]) { const e = (m - 1) * 3 + o; J.push(...(s < 0 ? [e, e + 3, e + 1, e + 1, e + 3, e + 4] : [e, e + 1, e + 3, e + 1, e + 4, e + 3])); } m++; } F.raw('chalk', INK.brass, A, M, J, { tone: C }); }
      const A = [], M = [], J = [], C = []; low.forEach(([q, v], j) => { for (let i = 0; i <= n; i++) { const t = edge(v, 1) + ((TAU - 2 * gap(v)) * i) / n, k = 0.34 + 0.9 * (1 - v) ** 2.4; A.push(...at(t, q * thick(v), v)); M.push(-sin(t), 0.15, -cos(t)); C.push(k); if (j && i < n) { const e = (j - 1) * (n + 1) + i, f = e + n + 1; J.push(e, f, e + 1, f, f + 1, e + 1); } } }); F.raw('chalk', INK.bronze, A, M, J, { tone: C }); F.turn([0, y + h * 0.69, 0], [[0, 0.01], [r * 0.64, 0]], shade(INK.bronze, 0.2), { n: 24 }); }
    // a line of cast letters round its waist, and studs over the lip
    if (h > 5) for (const [v, w, m] of [[0.465, 0.05, 46], [0.215, 0.022, 64]]) for (let i = 0; i < m; i++) { const a = (i / m) * TAU + 0.03; if (cracked && abs(sin((a - zig(v) * (1 - v)) / 2)) < gap(v) * 0.5 + 0.07) continue; const q = lerp(v > 0.4 ? 0.735 : 0.905, v > 0.4 ? 0.67 : 0.8, v > 0.4 ? (v - 0.385) / 0.165 : (v - 0.15) / 0.1) * r, G = F.child([0, 0, 0], [0, a, 0]); if (v < 0.4) G.box([0, y + v * h, q], [w * h * 0.7, w * h * 0.7, 0.16], INK.brass, { b: 0.04 }); else { const k = (i * 7) % 5, W = h * 0.021; if (i % 6 === 5) continue; for (const s of k === 1 ? [0] : SIDES) G.box([s * W * 0.7, y + (v - w / 2) * h, q], [W * 0.5, w * h, 0.14], INK.brass, { b: 0.03 }); if (k !== 3) G.box([0, y + (v + (k > 2 ? 0 : 0.017)) * h, q], [W * 1.9, h * 0.008, 0.14], INK.brass, { b: 0.03 }); if (k < 2) G.box([0, y + (v - 0.025) * h, q + 0.01], [W * 1.9, h * 0.008, 0.14], INK.brass, { b: 0.03 }); } }
  }
  if (!cracked || F.fit || !rough) F.turn([0, y, 0], [[0, 0.7 * h], [0.5 * r, 0.62 * h], [0.66 * r, 0.25 * h], [0.84 * r, 0.02 * h]], shade(ink, 0.07), { n: 24 });
  for (const s of SIDES) F.ring([s * r * 0.1, y + h * 0.94, 0], r * 0.13, r * 0.045, ink, { a: [0, H, 0], n: 12 }); F.box([0, y + h * 0.95, 0], [r * 0.16, h * 0.09, r * 0.5], INK.iron); if (tongue) { F.rod([0, y + h * 0.6, 0], [0, y - h * 0.02, 0], r * 0.05, INK.iron); F.turn([0, y - h * 0.1, 0], [[0, 0], [r * 0.12, 0.03 * h], [r * 0.15, 0.08 * h], [r * 0.08, 0.14 * h], [0, 0.15 * h]], INK.iron, { n: 10 }); }
}
// a frame of oak with caps of gold, and its bell
export function bellFrame(F, y, h, w) {
  const t = h * 0.062, d = w * 0.8, cap = (p, s) => F.box([p[0], p[1] - s * 0.1, p[2]], [s, s * 0.5, s], INK.gold); casework(F, w, h * 0.06, w * 0.96, { y, cap: false, tracery: false, gilt: false }); moulding(F, [0, y + h * 0.05, 0], w, w * 0.96, 0.16, 0.05, INK.brass);
  const P = (s, v, e) => [s * w * lerp(0.44, 0.34, e), y + h * lerp(0.05, 0.88, e), v * d * lerp(0.5, 0.36, e)];
  for (const s of SIDES) for (const v of SIDES) { F.beam(P(s, v, 0), P(s, v, 1), t * 1.35, t * 1.35, INK.oak); cap([...P(s, v, 0.02)], t * 1.8); cap([...P(s, v, 0.34)], t * 1.5); cap([...P(s, v, 0.97)], t * 1.7); }
  for (const [e, k] of [[0.34, 1], [0.94, 0.86]]) { const a = P(1, 1, e); for (const v of SIDES) F.beam([-a[0], a[1], v * a[2]], [a[0], a[1], v * a[2]], t * k, t * 1.1, INK.oak); for (const s of SIDES) F.beam([s * a[0], a[1], -a[2]], [s * a[0], a[1], a[2]], t * k, t * 1.1, INK.oak); }
  // braces that bend to a point under the upper rail, and crossed ones at the foot
  for (const v of SIDES) for (const s of SIDES) { const a = P(s, v, 0.5), b = P(0, v, 0.92), L = Array.from({ length: 6 }, (_, i) => { const e = i / 5; return [lerp(a[0], 0, 1 - cos(e * H)), lerp(a[1], b[1], sin(e * H)), a[2] * lerp(1, 0.9, e)]; }); F.draw(L, PRO.mould(t * 0.7, t * 0.8), INK.oak, { face: [0, 0, v] }); F.beam(P(s, v, 0.05), P(-s * 0.1, v, 0.32), t * 0.75, t * 0.6, INK.black); }
  const roof = y + h * 0.88; F.loft([0, roof, 0], w * 0.86, d * 0.9, [[-0.04, 0], [0.04, 0.06], [0.09, 0.2], [0.05, 0.3]], INK.oak); F.loft([0, roof + 0.18, 0], w * 0.86, d * 0.9, [[0.1, 0], [0.13, 0.03], [0.1, 0.07]], INK.gold); F.loft([0, roof + 0.3, 0], w * 0.8, d * 0.84, [[0, 0], [-w * 0.18, h * 0.05], [-w * 0.33, h * 0.12]], INK.black); finial(F, [0, roof + 0.25 + h * 0.11, 0], h * 0.045, INK.gold); for (const s of SIDES) for (const v of SIDES) finial(F, [s * w * 0.4, roof + 0.28, v * d * 0.42], h * 0.026, INK.gold);
  const bh = h * 0.3, by = y + h * 0.47; bell(F, by, bh); F.beam([-w * 0.37, y + h * 0.83, 0], [w * 0.37, y + h * 0.83, 0], t * 1.4, t * 1.5, INK.black); for (const s of SIDES) { F.box([s * bh * 0.2, by + bh * 0.95, 0], [t * 0.3, h * 0.83 + y - by - bh * 0.9, t * 0.8], INK.iron); }
}

/* ---------- lilac ---------- */
export function lilac(B, F, h, r, { planter = true, seed = 1, dense = 1 } = {}) {
  const R = B.R, g = planter ? 0.72 : -0.25; if (planter) { F.loft([0, 0, 0], 1.7, 1.7, [[0.1, 0], [0.1, 0.1], [0.02, 0.17], [0, 0.5], [0.09, 0.58], [0.14, 0.64], [0.14, 0.74], [0.05, 0.78]], INK.pale); F.loft([0, 0.64, 0], 1.7, 1.7, [[0.14, 0], [0.165, 0.02], [0.165, 0.05], [0.14, 0.07]], INK.gold, { top: false }); F.box([0, 0.72, 0], [1.5, 0.09, 1.5], INK.black, { coat: 'chalk' }); for (let i = 0; i < 4; i++) { const G = F.child([0, 0, 0], i * H).child([0, 0, 0.86]); for (const s of SIDES) G.box([s * 0.42, 0.2, 0], [0.62, 0.3, 0.04], INK.stone); } }
  const a = R(TAU), tip = (e, k, y) => [cos(a + e) * r * k, h * y, sin(a + e) * r * k], line = (p, q, k = 0.12) => Array.from({ length: 6 }, (_, i) => { const e = i / 5; return [0, 1, 2].map((j) => lerp(p[j], q[j], e) + (e > 0 && e < 1 ? R(-k, k) * r * 0.5 : 0)); }), fork = tip(0, 0.28, 0.42), top = tip(PI, 0.1, 0.72);
  F.tube([[0, g - 0.1, 0], [cos(a) * r * 0.08, h * 0.2, sin(a) * r * 0.1], fork.map((v, i) => (i === 1 ? v * 0.85 : v)), fork], h * 0.036, INK.bark, { fat: (t) => 1.5 - 0.8 * t }); F.tube(line(fork, top, 0.1), h * 0.026, INK.bark, { fat: (t) => 1.1 - 0.7 * t });
  // three storeys of twigs round the stem, each with its own small head of flowers and air between them
  const heads = [[top, 0.3]]; for (const [m, k, y, z] of [[6, 0.95, 0.56, 0.27], [6, 0.7, 0.78, 0.3], [4, 0.34, 0.94, 0.28]]) for (let i = 0; i < m; i++) heads.push([tip((i / m) * TAU + R(-0.35, 0.35) + y * 3, k * R(0.85, 1.12), y + R(-0.06, 0.06)), z * R(0.85, 1.2)]); for (const [p] of heads.slice(1)) F.tube(line(fork, p), h * 0.013, INK.bark, { n: 5, fat: (t) => 1.2 - 0.8 * t });
  if (B.S.fit) return; const up = new T.Vector3(0, 0, 1), card = new T.PlaneGeometry(1, 1);
  for (const [p, s] of heads) spray(B, F, p, r * s * 0.86, round(18 * dense), card, up); for (let i = 0; i < 38; i++) { const q = R(TAU), d = r * sqrt(R(3.2)); petal(B, F.world([cos(q) * d, planter ? 0.03 : 0.3, sin(q) * d])); }
}
export const petal = (B, p) => { const s = B.R(0.03, 0.065), a = B.R(TAU); B.push('chalk', shade(INK.lilac, 0.62), [[-1, -0.6], [1, -0.6], [1, 0.6], [-1, 0.6]].flatMap(([u, v]) => [p[0] + (cos(a) * u - sin(a) * v) * s, p[1], p[2] + (sin(a) * u + cos(a) * v) * s]), [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 2, 1, 0, 3, 2]); };
// a cloud of cards that all look out of its middle; those inside and below it are darker
export function spray(B, F, p, r, n, card = new T.PlaneGeometry(1, 1), up = new T.Vector3(0, 0, 1), inks = [INK.bloom, INK.lilac, INK.bloom]) {
  const { R } = B, d = new T.Vector3(), q = new T.Quaternion(), M = new T.Matrix4(), turn = new T.Matrix4(); for (let i = 0; i < n; i++) { const y = 1 - 2 * ((i + 0.5) / n), t = i * 2.39996, s = sqrt(1 - y * y), k = R(0.55, 1.02); d.set(cos(t) * s, y, sin(t) * s); q.setFromUnitVectors(up, d); const z = r * R(0.7, 1.05); M.makeRotationFromQuaternion(q).multiply(turn.makeRotationFromEuler(new T.Euler(R(-0.6, 0.6), R(-0.6, 0.6), R(TAU)))).scale(new T.Vector3(z, z, z)).setPosition(p[0] + d.x * r * k, p[1] + d.y * r * k * 0.74, p[2] + d.z * r * k); M.premultiply(F.M);
    const g = card.attributes, P = [], N = [], U = [], o = new T.Vector3(), m = d.clone().multiplyScalar(0.8).add(new T.Vector3(0, 0.45, 0)).normalize(); for (let j = 0; j < 4; j++) { o.fromBufferAttribute(g.position, j).applyMatrix4(M); P.push(o.x, o.y, o.z); N.push(m.x, m.y, m.z); U.push(g.uv.getX(j), g.uv.getY(j)); } const light = 0.5 + 0.5 * k * (0.62 + 0.38 * y); B.push('blossom', inks[(R(inks.length)) | 0], P, N, [0, 2, 1, 2, 3, 1], U, { sway: 0.5, jit: 0.16, tone: [light, light, light, light] }); }
}

/* ---------- choir stalls ---------- */
export function stalls(F, w, d, y, h, { rows = 3, aisle = w > 9, first = min(1.7, h * 0.4) } = {}) {
  const step = (h - first) / max(1, rows - 1), dd = d / rows, half = aisle ? [[-w / 2 + 0.25, -0.85], [0.85, w / 2 - 0.25]] : [[-w / 2 + 0.25, w / 2 - 0.25]];
  for (let i = 0; i < rows; i++) { const Y = y + first + i * step, v = d / 2 - (i + 0.5) * dd; F.box([0, y, v - dd * (i ? 0 : 0.28)], [w - 0.4, Y - 0.2 - y, dd * (i ? 1 : 0.44)], INK.black); F.box([0, Y - 0.22, v], [w, 0.22, dd + 0.02], INK.oak); F.box([0, Y - 0.05, v + dd / 2], [w + 0.04, 0.06, 0.07], INK.gold);
    for (const [a, b] of half) { const l = b - a, m = (a + b) / 2, n = max(1, round(l / 0.92)); const G = F.child([m, Y, v - dd * 0.12]); G.box([0, 0.4, 0], [l, 0.07, 0.52], INK.pine); G.box([0, 0.46, 0.02], [l - 0.1, 0.07, 0.44], INK.cloth, { b: 0.03 }); G.box([0, 0, 0.05], [l, 0.4, 0.06], INK.black); // seats, their arms, and a back with small arches
      casework(G, l, 0.92, 0.07, { y: 0.44, z: -0.34, gilt: true, faces: [0, 2], cap: false }); G.box([0, 1.34, -0.34], [l + 0.06, 0.09, 0.2], INK.oak, { b: 0.03 }); G.box([0, 1.42, -0.34], [l + 0.06, 0.025, 0.1], INK.gold);
      for (let j = 0; j <= n; j++) { const u = -l / 2 + (l * j) / n; G.box([u, 0, -0.04], [0.06, 0.74, 0.56], INK.oak); G.box([u, 0.72, 0.02], [0.1, 0.06, 0.6], INK.pine, { b: 0.025 }); }
      for (const s of SIDES) { G.box([(s * l) / 2, 0, -0.06], [0.12, 1.16, 0.74], INK.oak); G.turn([(s * l) / 2, 1.14, -0.05], [[0.08, 0], [0.05, 0.07], [0.15, 0.16], [0.17, 0.26], [0.09, 0.37], [0.03, 0.46], [0, 0.5]], INK.oak, { n: 9 }); }
      if (i < rows - 1 || rows === 1) { casework(G, l, 0.78, 0.07, { z: dd * 0.42, faces: [0], cap: false }); G.beam([-l / 2, 0.84, dd * 0.4], [l / 2, 0.84, dd * 0.4], 0.05, 0.34, INK.pine); } }
    if (aisle && i) { F.box([0, Y - step, v + dd / 2 + 0.25], [1.6, step / 2, 0.5], INK.stone); } }
  // the arches that carry it, dark behind
  const n = max(2, round(w / 2.4)), s = (w - 0.3) / n, z = d / 2 - 0.12, H0 = first - 0.24; F.box([0, y, z - 0.55], [w - 0.4, H0, 0.06], INK.soot, { coat: 'chalk' });
  const holes = Array.from({ length: n }, (_, i) => outline(s - 0.36, y + 0.08, y + H0 * 0.42, H0 * 0.42, 0, 5).map(([a, b]) => [a - (w - 0.3) / 2 + (i + 0.5) * s, b])); F.plate([[-w / 2 + 0.05, y], [w / 2 - 0.05, y], [w / 2 - 0.05, y + H0], [-w / 2 + 0.05, y + H0]], z + 0.08, 0.2, INK.oak, { holes, coat: 'wood' }); for (const h_ of holes) F.draw(at(h_, z + 0.09), PRO.mould(0.09, 0.08), INK.pine, { ends: false });
  for (let i = 0; i <= n; i++) { const u = -(w - 0.3) / 2 + i * s; F.box([u, y, z + 0.08], [0.2, first + 0.72, 0.2], INK.oak); F.box([u, y + first + 0.72, z + 0.08], [0.28, 0.1, 0.28], INK.gold); F.turn([u, y + first + 0.82, z + 0.08], [[0.05, 0], [0.12, 0.08], [0.13, 0.15], [0.05, 0.25], [0, 0.3]], INK.gold, { n: 8 }); }
  F.draw([[-w / 2 + 0.1, y + first + 0.66, z + 0.08], [w / 2 - 0.1, y + first + 0.66, z + 0.08]], PRO.bar(0.12, 0.16), INK.brass); const m = round(w / 0.36); for (let i = 1; i < m; i++) F.turn([-w / 2 + (w * i) / m, y + first - 0.02, z + 0.08], [[0.045, 0], [0.028, 0.08], [0.055, 0.24], [0.028, 0.4], [0.04, 0.62]], INK.oak, { n: 6 });
  for (const q of SIDES) casework(F, 0.12, first + step * (rows - 1) * 0.6, d * 0.72, { y, x: q * (w / 2 - 0.06), z: -d * 0.12, faces: [q > 0 ? 1 : 3], cap: false });
}

/* ---------- brass and iron ---------- */
export function duct(B, points, r, { ink = INK.brass } = {}) {
  const F = B, P = []; points.forEach((p, i) => { const a = points[i - 1], b = points[i + 1]; if (!a || !b) { P.push(p); return; } const la = hypot(...vec.sub(p, a)), lb = hypot(...vec.sub(b, p)), q = min(r * 1.9, la * 0.45, lb * 0.45), A = vec.add3(p, vec.unit(vec.sub(a, p)), q), C = vec.add3(p, vec.unit(vec.sub(b, p)), q); for (let j = 0; j <= 5; j++) { const t = j / 5; P.push([0, 1, 2].map((k) => (1 - t) ** 2 * A[k] + 2 * t * (1 - t) * p[k] + t * t * C[k])); } });
  F.tube(P, r, ink, { n: 18 }); for (const [e, i] of [[P[0], P[1]], [P.at(-1), P.at(-2)]]) { const u = vec.unit(vec.sub(e, i)); for (const [o, q, k, m] of [[-0.16, 1.3, 0.2, INK.gold], [0.03, 1.2, 0.18, ink], [0.2, 0.98, 0.16, ink], [0.34, 0.66, 0.13, INK.gold]]) F.rod(vec.add3(e, u, o * r), vec.add3(e, u, (o + k) * r), r * q, m, { n: 18 }); } let run = r * 1.2; for (let i = 1; i < P.length; i++) { const d = vec.sub(P[i], P[i - 1]), l = hypot(...d), u = vec.unit(d); while (run < l) { const c = vec.add3(P[i - 1], u, run); for (const [o, e, m] of [[0, 1.12, INK.gold], [-r * 0.17, 1.06, ink], [r * 0.17, 1.06, ink]]) F.rod(vec.add3(c, u, o - r * 0.07), vec.add3(c, u, o + r * 0.07), r * e, m, { n: 18 }); run += r * 2.5; } run -= l; } // collars, one every two and a half widths
}
export function gear(F, y, r, z, { ink = INK.bronze, teeth = max(14, round(r * 9)), t = max(0.24, r * 0.12), spokes = 6 } = {}) {
  teeth = min(teeth, 48); const P = []; for (let i = 0; i < teeth; i++) for (const [e, q] of [[0, 0.95], [0.18, 1.1], [0.42, 1.1], [0.6, 0.95]]) { const a = ((i + e) / teeth) * TAU; P.push([cos(a) * r * q, y + sin(a) * r * q]); } F.plate(P, z + t / 2, t, ink, { holes: [circle(0, y, 0, r * 0.76, 28).map((p) => [p[0], p[1]])], bevel: min(0.03, r * 0.02) }); F.draw(circle(0, y, z, r * 0.8, 32), PRO.bar(r * 0.05, t * 1.3), ink === INK.gold ? INK.bronze : INK.gold, { closed: true, ends: false });
  for (let i = 0; i < spokes; i++) { const a = (i / spokes) * TAU; F.draw([[cos(a) * r * 0.12, y + sin(a) * r * 0.12, z], [cos(a) * r * 0.45, y + sin(a) * r * 0.45, z], [cos(a) * r * 0.8, y + sin(a) * r * 0.8, z]], PRO.bar(r * 0.1, t * 0.7), ink, { ends: false, wide: (e) => 1.35 - 0.5 * sin(e * PI) }); } F.turn([0, y, z - t], [[0, 0], [r * 0.12, 0], [r * 0.2, t * 0.4], [r * 0.2, t * 1.6], [r * 0.12, t * 2], [r * 0.08, t * 2.3], [0, t * 2.35]], INK.gold, { a: [H, 0, 0], n: 16 });
}
export function censer(F, y, k = 1) { F.turn([0, y, 0], [[0, 0], [0.1, 0.01], [0.13, 0.05], [0.08, 0.1], [0.2, 0.18], [0.46, 0.34], [0.52, 0.42], [0.5, 0.47]].map(([a, b]) => [a * k, b * k]), INK.gold, { n: 18 }); F.turn([0, y + 0.52 * k, 0], [[0.5, 0], [0.52, 0.05], [0.42, 0.16], [0.36, 0.34], [0.2, 0.44], [0.16, 0.6], [0.07, 0.68], [0, 0.86]].map(([a, b]) => [a * k, b * k]), INK.gold, { n: 18 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; F.box([cos(a) * 0.44 * k, y + 0.44 * k, sin(a) * 0.44 * k], [0.08 * k, 0.1 * k, 0.08 * k], INK.gold, { a: -a }); } }
export function chain(F, a, b, k = 0.12) { const l = hypot(...vec.sub(b, a)), n = max(2, round(l / (k * 1.5))); if (n > 90) { F.rod(a, b, k * 0.3, INK.iron); return; } for (let i = 0; i < n; i++) F.ring(a.map((v, j) => lerp(v, b[j], (i + 0.5) / n)), k * 0.5, k * 0.15, INK.iron, { a: [0, i % 2 ? H : 0, 0], n: 8, m: 4 }); }
export function baluster(F, p, h, k = 1, ink = INK.pale) { F.box([p[0], p[1], p[2]], [0.19 * k, 0.05 * h, 0.19 * k], ink, { b: 0 }); F.turn([p[0], p[1] + 0.05 * h, p[2]], [[0.08, 0], [0.045, 0.07], [0.095, 0.24], [0.085, 0.38], [0.044, 0.64], [0.042, 0.76], [0.075, 0.82], [0.045, 0.89], [0.08, 0.95]].map(([a, b]) => [a * k, b * h * 0.9]), ink, { n: 7, coat: 'carved', soft: true }); F.box([p[0], p[1] + h * 0.9, p[2]], [0.19 * k, h * 0.1, 0.19 * k], ink, { b: 0 }); }
export function post(F, w, y, h, ink = INK.stone) { F.loft([0, y, 0], w, w, [[w * 0.16, 0], [w * 0.16, 0.34], [w * 0.06, 0.46], [0, 0.54], [0, h - 0.4], [w * 0.08, h - 0.32], [w * 0.18, h - 0.2], [w * 0.18, h - 0.06], [0, h]], ink, { coat: 'carved' }); F.loft([0, y + h - 0.18, 0], w, w, [[w * 0.18, 0], [w * 0.18 + 0.015, 0.015], [w * 0.18 + 0.015, 0.05], [w * 0.18, 0.065]], INK.gold, { top: false }); }
