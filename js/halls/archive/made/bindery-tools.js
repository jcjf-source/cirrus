// What stands about in the Bindery and the Margins: bobbins and reels, presses, benches in use, crates, barrels, awls, pipes, basins,
// wet proofs on their lines. And the floors, which differ from room to room.
import { aloft, INK, CORD, FLAX, HIDE, LEAF, TAR, POOL, TAU, m, frame, pin, pick, hang, rope } from './bindery-stuff.js';
import { DARK, KIT, moulded, round4, inkwell } from './kit.js';
import { inset } from './ground.js';
import { tapers, tome } from './bindery-books.js';
import { at, box2, sides, lerp, len, angle } from '../craft.js';

const { sin, cos, min, max, abs, sqrt, floor, round, ceil, PI } = Math, S = DARK, E = PI / 2;
export const IRON = m('iron', 'iron'), STEEL = m('iron', 'steel'), BRASS = S.brass, OLD = S.fine, OAK = m('walnut', 'oak'), BURL = m('walnut', 'burl'), DEEP = m('walnut', 'umber'), PALE = m('iron', [0.36, 0.35, 0.33]);

/* ---------- cord ---------- */
// Cord wound on something round, seen from outside. at: (along, angle, radius) => point; R: the radius along it
function wound(k, put, l, R, ink, n = 26, rows = 14) { k.sheet(Array.from({ length: rows + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => put((i / rows) * l, (j / n) * TAU, R(i / rows)))), m('cord', ink), { flip: false, uv: (i, j) => [((j / n) * TAU * R(0.5)) / 0.9, ((i / rows) * l) / 0.9].map((v) => v * 0.9), tone: (t) => 0.86 + 0.22 * pick(floor(t * rows), l) }); }
// A bobbin as high as a house, standing on end
export function tower(k, p, r, h, seed = pick(...p)) {
  const F = frame(k, p, seed * 6), W = m('walnut', 'walnut'), inner = r * 0.7;
  k.lathe(p, 0, [[r, 0], [r, 0.26], [r * 0.95, 0.34], [r * 0.95, 0.5], [r * 0.9, 0.56], [r * 0.9, 0.8], [r * 0.82, 0.92]], W, { n: 30 }); k.floor(Array.from({ length: 24 }, (_, i) => at(p, (i / 24) * TAU, r * 0.83)), 0.92, W);
  k.ring(p, r + 0.03, 0.14, 0.1, 0.12, 0x815936); for (let i = 0; i < 12; i++) { const t = (i / 12) * TAU; F.rivet([cos(t) * (r * 0.95), 0.42, sin(t) * r * 0.95], [cos(t), 0, sin(t)], 0.07, OLD); }
  const top = h - 0.9, bands = [[0.0, 0.36, CORD], [0.36, 0.46, FLAX], [0.46, 0.86, CORD], [0.86, 1, [0.12, 0.03, 0.03]]]; for (const [u, v, ink] of bands) { const y0 = 0.92 + (top - 0.92) * u, l = (top - 0.92) * (v - u); wound(k, (s, t, R) => F.P(cos(t) * R, y0 + s, sin(t) * R), l, (s) => inner * (1 + 0.05 * sin((u + s * (v - u)) * 19 + seed * 9) + 0.1 * sin(min(1, max(0, (s * l) / 0.5)) * E) * sin(min(1, max(0, ((1 - s) * l) / 0.5)) * E)), ink, 30, max(4, round(l * 3))); }
  k.lathe(p, top, [[inner * 0.6, 0], [r * 0.9, 0.06], [r, 0.16], [r, 0.5], [r * 0.93, 0.62]], W, { n: 30 }); k.floor(Array.from({ length: 24 }, (_, i) => at(p, (i / 24) * TAU, r * 0.94)), h - 0.28, W); k.lathe(p, top, [[r + 0.03, 0.24], [r + 0.05, 0.27], [r + 0.05, 0.39], [r + 0.03, 0.42]], OLD, { n: 30 });
  k.lathe(p, h - 0.28, [[r * 0.36, 0], [r * 0.36, 0.1], [r * 0.2, 0.2], [r * 0.2, 0.7], [r * 0.14, 0.78], [r * 0.14, 1.2], [0, 1.24]], IRON, { n: 16 });
  // the end that has come loose: down over the foot and along the floor
  const t = seed * 5, L = [[inner * 1.06, h * 0.5, 0], [inner * 1.16, h * 0.4, 0.1], [inner * 1.24, h * 0.22, 0.25], [r * 0.98, 1.1, 0.35], [r * 1.03, 0.5, 0.42], [r * 1.05, 0.12, 0.5], [r * 1.12, 0.06, 0.66], [r * 1.09, 0.06, 0.9], [r * 1.16, 0.06, 1.15]].map(([R, y, q]) => F.P(cos(t + q) * R, y, sin(t + q) * R)); rope(k, L, 0.055, CORD, { n: 6 });
  tapers(k, at(p, t + 2.4, r * 0.86), t, 0.92, 4, 0.9, seed * 9);
}
// The same thing lying in a trestle, with its crank: axle along the front
export function reel(k, p, a, { R = 1.9, L = 2.9, ink = CORD, high = R + 0.7, full = 0.84, crank = 1, tail = true } = {}) {
  const F = frame(k, p, a), W = m('walnut', 'walnut'), s0 = pick(p[0], p[1]), N = R > 1.2 ? 28 : 18, put = (x) => (s, t, r) => F.P(x + s, high + sin(t) * r, cos(t) * r); wound(k, put(-L / 2), L, (s) => R * full * (0.95 + 0.05 * sin(s * PI) + 0.025 * sin(s * 17 + s0 * 9)), ink, N, max(6, round(L * 3)));
  for (const s of sides) {
    const x = s * L / 2; F.turned([x, high, 0], [x + s * 0.17, high, 0], [[0, 0], [R, 0], [R, 1], [0, 1]], W, N); F.turned([x - s * 0.03, high, 0], [x + s * 0.2, high, 0], [[R - 0.16, 0], [R + 0.05, 0], [R + 0.06, 0.5], [R + 0.05, 1], [R - 0.16, 1]], OLD, N); for (let i = 0; i < 8; i++) { const t = (i / 8) * TAU + s0; F.bar([x + s * 0.2, high + sin(t) * R * 0.18, cos(t) * R * 0.18], [x + s * 0.2, high + sin(t) * (R - 0.12), cos(t) * (R - 0.12)], 0.09 * R, 0.1, OAK); F.rivet([x + s * 0.21, high + sin(t + 0.39) * (R - 0.08), cos(t + 0.39) * (R - 0.08)], [s, 0, 0], 0.045 * sqrt(R), PALE); }
    F.turned([x + s * 0.16, high, 0], [x + s * 0.44, high, 0], [[R * 0.24, 0], [R * 0.24, 0.3], [R * 0.17, 0.5], [R * 0.17, 1], [0, 1]], BRASS, 16);
    const X = x + s * 0.52, w = R * 0.62; for (const f of sides) { F.bar([X, high + 0.1, f * 0.06], [X, 0.12, f * w], 0.22, 0.24, OAK); F.box(X, f * w, 0.46, 0.5, 0, 0.16, DEEP); } F.bar([X, high * 0.42, -w * 0.62], [X, high * 0.42, w * 0.62], 0.16, 0.2, OAK); F.box(X, 0, 0.3, 0.52, high - 0.22, 0.44, IRON); F.bar([X, 0.2, -w], [X, 0.2, w], 0.18, 0.2, DEEP);
  }
  for (const f of sides) F.bar([-L / 2 - 0.5, 0.34, f * R * 0.56], [L / 2 + 0.5, 0.34, f * R * 0.56], 0.16, 0.18, OAK); pin(k, F.P(-L / 2 - 0.86, high, 0), F.P(L / 2 + 0.86, high, 0), R * 0.075, IRON, 12);
  if (crank) { const x = crank * (L / 2 + 0.8); F.bar([x, high - R * 0.1, 0], [x, high + R * 0.34, R * 0.3], 0.1, 0.12, IRON); pin(k, F.P(x, high + R * 0.33, R * 0.29), F.P(x + crank * 0.42, high + R * 0.33, R * 0.29), 0.06, BURL, 8); }
  if (tail) { const x = (s0 - 0.5) * L * 0.6, r = R * full * 1.01; rope(k, [[x, high + r * 0.5, r * 0.87], [x + 0.02, high, r + 0.03], [x + 0.05, high * 0.5, r + 0.08], [x + 0.08, 0.3, r + 0.1], [x + 0.2, 0.05, r + 0.2], [x + 0.55, 0.05, r + 0.16], [x + 0.7, 0.05, r - 0.1], [x + 0.35, 0.06, r - 0.3], [x, 0.06, r - 0.1], [x + 0.1, 0.07, r + 0.3]].map((v) => F.P(...v)), 0.045, ink, { n: 5 }); }
}
// A mast that stands in the ink with an arm for cords. Where it would stand on a floor or a way there is none, and nothing is tied to it
export function mast(k, p, a, foot, top) {
  for (const [x, z] of [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]]) if (k.c.lay.shapeOf(p[0] + x, p[1] + z)) return null; const F = frame(k, p, a);
  k.whole(() => { F.box(0, 0, 0.52, 0.52, foot, top - foot, S.post); F.box(0, 0, 0.72, 0.72, top - 0.5, 0.18, OLD); F.bar([-1.3, top - 0.9, 0], [1.3, top - 0.9, 0], 0.24, 0.26, S.cap); for (const s of sides) { F.bar([s * 0.95, top - 0.98, 0], [s * 0.2, top - 2.2, 0], 0.14, 0.16, S.cap); F.turned([s * 1.1, top - 1.24, 0], [s * 1.1, top - 1.02, 0], [[0.05, 0], [0.12, 0.3], [0.12, 0.7], [0.05, 1]], OLD, 8); } });
  return (s, d = 0) => F.P(s * 1.1, top - 1.14 - d, 0);
}
// The slack red lines that run from everywhere to everywhere, high over the heads
export function cords(k, list, r = 0.055, ink = CORD) { for (const [A, B, sag = 1.5] of list) aloft(k, () => rope(k, hang(A, B, sag, 14), r, ink, { n: 5 })); }

/* ---------- presses ---------- */
const screw = (k, F, x, z, y0, y1, r, c) => { const n = round((y1 - y0) / (r * 0.55)), P = []; for (let i = 0; i <= n; i++) P.push([i % 2 ? r : r * 0.76, i / n]); F.turned([x, y0, z], [x, y1, z], P, c, 14); };
export function press(k, p, a, s = 1, ink = 'madder') { // about 4.6 wide, 3.6 deep and 7.6 high at full size
  const F = frame(k, p, a), v = (n) => n * s, B = (x, z, w, d, y, h, c) => F.box(v(x), v(z), v(w), v(d), v(y), v(h), c);
  B(0, 0, 4.8, 3.6, 0, 0.3, S.foot); B(0, 0, 4.4, 3.2, 0.3, 0.42, OAK); round4(k, p, v(4.4), v(3.2), a, v(0.3), [[0, 0], [0.05, 0], [0.05, 0.1], [0, 0.1]], IRON); B(0, 0, 3.7, 2.7, 0.72, 0.62, STEEL); B(0, 0, 4.0, 3.0, 1.34, 0.18, IRON); B(0, 0, 2.7, 2.3, 1.52, 0.14, BURL);
  for (const e of sides) { const x = e * 1.78; F.turned([v(x), v(1.5), 0], [v(x), v(5.9), 0], [[0.42, 0], [0.42, 0.03], [0.3, 0.06], [0.24, 0.12], [0.3, 0.3], [0.23, 0.5], [0.3, 0.72], [0.24, 0.9], [0.34, 0.95], [0.42, 1]].map(([r, t]) => [v(r), t]), STEEL, 16); for (const t of [2.1, 3.7, 5.4]) F.turned([v(x), v(t), 0], [v(x), v(t + 0.16), 0], [[0.27, 0], [0.38, 0.2], [0.38, 0.8], [0.27, 1]].map(([r, q]) => [v(r), q]), BRASS, 16); for (const f of sides) { F.beam([[v(e * 1.95), v(1.5), v(f * 1.3)], [v(e * 1.9), v(2.0), v(f * 0.8)], [v(e * 1.86), v(3.0), v(f * 0.34)]], v(0.2), v(0.26), IRON, [1, 0, 0]); } }
  F.beam([[-2.25, 5.95, 0], [-1.7, 6.15, 0], [-0.9, 6.5, 0], [0, 6.62, 0], [0.9, 6.5, 0], [1.7, 6.15, 0], [2.25, 5.95, 0]].map((q) => q.map(v)), v(0.95), v(0.72), STEEL, [0, 1, 0]); B(0, 0, 1.1, 1.24, 5.9, 0.62, OLD); for (const e of [-1.7, -0.9, 0.9, 1.7]) F.rivet([v(e), v(6.2 + (abs(e) < 1 ? 0.3 : 0)), v(0.48)], [0, 0, 1], v(0.1), PALE); for (const e of sides) F.turned([v(e * 1.78), v(6.4), 0], [v(e * 1.78), v(7.0), 0], [[0.2, 0], [0.26, 0.3], [0.14, 0.6], [0.2, 0.8], [0, 1]].map(([r, q]) => [v(r), q]), BRASS, 12);
  screw(k, F, 0, 0, v(3.5), v(7.8), v(0.3), PALE); F.turned([0, v(3.2), 0], [0, v(3.6), 0], [[0.7, 0], [0.7, 0.4], [0.4, 0.8], [0.4, 1]].map(([r, q]) => [v(r), q]), OLD, 18); B(0, 0, 3.1, 2.6, 2.82, 0.4, STEEL); B(0, 0, 2.7, 2.3, 2.66, 0.16, BURL); // the platen
  { const y = 4.7, R = 1.5; k.tube(Array.from({ length: 24 }, (_, i) => F.P(cos((i / 24) * TAU) * v(R), v(y), sin((i / 24) * TAU) * v(R))), v(0.1), OLD, { n: 7, closed: true }); for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU + s; F.bar([0, v(y), 0], [v(cos(t) * R), v(y), v(sin(t) * R)], v(0.13), v(0.13), IRON); F.turned([v(cos(t) * R), v(y), v(sin(t) * R)], [v(cos(t) * (R + 0.42)), v(y), v(sin(t) * (R + 0.42))], [[0.05, 0], [0.09, 0.3], [0.07, 0.7], [0.1, 0.9], [0, 1]].map(([r, q]) => [v(r), q]), BURL, 8); } F.turned([0, v(4.5), 0], [0, v(4.9), 0], [[0.36, 0], [0.46, 0.2], [0.46, 0.8], [0.36, 1]].map(([r, q]) => [v(r), q]), BRASS, 16); }
  let y = 1.66; for (let i = 0; i < 3; i++) { const h = [0.36, 0.3, 0.32][i]; KIT.book(k, F.q(v(0.1 * (i - 1)), v(0.05 * i)), a + (i % 2 ? PI : 0) + 0.05 * (i - 1), v(y), v(2.1 - 0.12 * i), v(h), [0x713933, 0x614333, 0x3c393b][i]); y += h; } void ink;
}

/* ---------- joiner's work ---------- */
export function crate(k, p, a, y, w, d, h, { open = false, seed = pick(p[0], p[1], y) } = {}) {
  const F = frame(k, p, a, y), c = [OAK, BURL, m('walnut', 'walnut')][floor(seed * 3)], n = max(2, round(h / 0.32)); F.box(0, 0, w - 0.08, d - 0.08, 0.02, h - 0.06, DEEP); for (let i = 0; i < n; i++) { const e = (h - 0.02) / n; for (const s of sides) { F.box(0, s * (d / 2 - 0.03), w, 0.06, 0.01 + i * e, e - 0.03, c); F.box(s * (w / 2 - 0.03), 0, 0.06, d - 0.1, 0.01 + i * e, e - 0.03, c); } }
  for (const s of sides) for (const f of sides) { F.box(s * (w / 2 - 0.08), f * (d / 2 + 0.03), 0.17, 0.06, 0, h, DEEP); F.box(s * (w / 2 + 0.025), f * (d / 2 - 0.08), 0.05, 0.17, 0, h, DEEP); for (const t of [0.12, 0.88]) F.rivet([s * (w / 2 - 0.08), h * t, f * (d / 2 + 0.06)], [0, 0, f], 0.03, PALE); }
  if (!open) { const b = max(2, round(w / 0.4)); for (let i = 0; i < b; i++) F.box(-w / 2 + ((i + 0.5) * w) / b, 0, w / b - 0.02, d + 0.06, h - 0.02, 0.05, c); return; }
  for (let i = 0; i < 9; i++) { const x = (pick(i, seed) - 0.5) * (w - 0.4), z = (pick(seed, i) - 0.5) * (d - 0.4), t = pick(i, 3) * TAU, l = 0.3 + 0.5 * pick(i, 7); F.turned([x, h - 0.5, z], [x + cos(t) * 0.2, h + l, z + sin(t) * 0.2], [[0, 0], [0.075, 0], [0.085, 0.5], [0.075, 1], [0.03, 0.99], [0, 0.97]], m('paper', i % 3 ? 'paper' : 'cream'), 9); }
}
export function barrel(k, p, y = 0, r = 0.62, h = 1.5, { ink = true, seed = pick(p[0], p[1]) } = {}) {
  const R = (t) => r * (0.84 + 0.16 * sin(t * PI)); k.lathe(p, y, Array.from({ length: 9 }, (_, i) => [R(i / 8), (h * i) / 8]), m('walnut', seed > 0.5 ? 'oak' : 'walnut'), { n: 18, a: seed, tone: (t, u) => 0.8 + 0.4 * pick(floor(u * 18), seed) }); for (const t of [0.05, 0.27, 0.73, 0.93]) k.lathe(p, y + h * t - 0.04, [[R(t) - 0.02, 0], [R(t) + 0.025, 0.005], [R(t) + 0.025, 0.085], [R(t) - 0.02, 0.09]], IRON, { n: 18 });
  const O = Array.from({ length: 16 }, (_, i) => at(p, (i / 16) * TAU, r * 0.8)); k.floor(O, y + h - 0.1, ink ? POOL : OAK); k.lathe(p, y + h - 0.12, [[r * 0.78, 0], [r * 0.78, 0.12], [r * 0.85, 0.12]], OAK, { n: 18 }); if (!ink) return;
  for (let i = 0; i < 4; i++) { const t = seed * 7 + i * 1.3, l = h * (0.2 + 0.6 * pick(i, seed)), P = Array.from({ length: 5 }, (_, j) => { const e = 1 - (l * j) / 4 / h, q = at(p, t, R(max(0, e)) + 0.02); return [q[0], k.y + y + h * e, q[1]]; }); k.tube(P, (u) => 0.035 + 0.02 * u, TAR, { n: 5 }); }
}
// An awl. s: its whole length; the point looks along the line from A
export function awl(k, A, D, s, { wood = BURL, steel = PALE } = {}) { const B = (t) => [0, 1, 2].map((e) => A[e] + D[e] * s * t); k.spindle(B(0), B(0.42), [[0, 0], [0.045, 0.01], [0.072, 0.1], [0.075, 0.2], [0.052, 0.42], [0.05, 0.6], [0.06, 0.85], [0.045, 1]].map(([r, t]) => [r * s, t]), wood, { n: 12 }); k.spindle(B(0.4), B(0.48), [[0.046, 0], [0.05, 0.2], [0.05, 0.6], [0.03, 1]].map(([r, t]) => [r * s, t]), BRASS, { n: 12 }); k.spindle(B(0.47), B(1), [[0.02, 0], [0.024, 0.1], [0.02, 0.5], [0.012, 0.85], [0, 1]].map(([r, t]) => [r * s, t]), steel, { n: 8 }); }
const hammer = (k, F, x, z, y, t, s = 1) => { const c = cos(t), e = sin(t); F.bar([x, y + 0.05, z], [x + c * 0.7 * s, y + 0.05, z + e * 0.7 * s], 0.055 * s, 0.05 * s, BURL); F.turned([x - e * 0.16 * s, y + 0.08, z + c * 0.16 * s], [x + e * 0.16 * s, y + 0.08, z - c * 0.16 * s], [[0, 0], [0.08 * s, 0], [0.06 * s, 0.3], [0.05 * s, 0.6], [0.07 * s, 1], [0, 1]], STEEL, 9); };
const pot = (k, p, y, s = 1, brush = true) => { k.lathe(p, y, [[0.2, 0], [0.24, 0.05], [0.25, 0.25], [0.2, 0.36], [0.23, 0.4], [0.19, 0.4], [0.17, 0.33]].map((v) => v.map((q) => q * s)), OLD, { n: 16 }); k.lathe(p, y + 0.33 * s, [[0.18 * s, 0], [0, 0.005]], m('wax', [0.3, 0.17, 0.06]), { n: 14 }); if (brush) { const q = at(p, 1.1, 0.24 * s); k.spindle([p[0], k.y + y + 0.3 * s, p[1]], [q[0], k.y + y + 0.95 * s, q[1]], [[0.05 * s, 0], [0.025 * s, 0.25], [0.03 * s, 0.6], [0.02 * s, 1], [0, 1]], BURL, { n: 7 }); } };
// A bench somebody has just left. kind: sewing, leather, ink
export function bench(k, p, a, w, d, kind = 'sewing') {
  const F = frame(k, p, a), h = 1.42, s0 = pick(p[0], p[1]); for (let i = 0; i < 4; i++) F.box(0, -d / 2 + (d * (i + 0.5)) / 4, w - 0.05 * (i % 2), d / 4 - 0.018, h - 0.13, 0.13, [OAK, BURL, m('walnut', 'walnut'), OAK][i]); for (const s of sides) { F.box(s * (w / 2 - 0.12), 0, 0.14, d + 0.05, h - 0.22, 0.1, IRON); const x = s * (w / 2 - 0.85); for (const f of sides) { F.bar([x, h - 0.12, f * d * 0.24], [x + s * 0.1, 0, f * (d / 2 - 0.16)], 0.17, 0.19, OAK); } F.bar([x, 0.52, -d * 0.36], [x, 0.52, d * 0.36], 0.14, 0.18, DEEP); F.box(x, 0, 0.24, d * 0.8, h - 0.32, 0.16, DEEP); } F.bar([-w / 2 + 0.85, 0.52, 0], [w / 2 - 0.85, 0.52, 0], 0.18, 0.12, DEEP); F.box(0, -d * 0.08, w - 1.9, d * 0.56, 0.58, 0.07, OAK);
  for (let i = 0; i < 3; i++) KIT.stack(k, F.q((i - 1) * w * 0.22, -0.1), a + (i - 1) * 0.1, min(1.0, w * 0.16), 0.42 + 0.2 * pick(i, s0), i === 1, 0.65);
  const T = h + 0.004; tapers(k, F.q(-w * 0.4, -d * 0.22), a, T, 5, 0.72, s0 * 7); for (let i = 0; i < 4; i++) k.lying(F.q(w * (pick(i, s0) - 0.5) * 0.7, d * (pick(s0, i) - 0.5) * 0.5), a + (pick(i, 4) - 0.5), T + i * 0.01, 0.6, i % 2 ? 'struck' : 'print', i + s0 * 9); pot(k, F.q(w * 0.4, -d * 0.24), T, 0.9);
  if (kind === 'leather') { // a hide thrown over the edge, a paring knife, dies
    const X0 = -w * 0.2, X1 = w * 0.16, put = (u, v) => { const x = X0 + (X1 - X0) * u, l = v * 2.1, over = max(0, l - d * 0.42), z = min(d / 2 + 0.03 + 0.02 * sin(u * 9), d * 0.08 + l); return F.P(x + 0.12 * sin(v * 5 + u * 3), T + 0.02 + 0.012 * sin(u * 11 + v * 6) - over * (0.86 + 0.1 * sin(u * 8)), z + (over ? 0.05 * sin(u * 12) * over : 0)); }; k.sheet(Array.from({ length: 11 }, (_, i) => Array.from({ length: 13 }, (_, j) => put(j / 12, i / 10))), m('leather', HIDE.madder), { flip: false }); for (let i = 0; i < 6; i++) { const x = w * 0.2 + i * 0.15; F.turned([x, T, d * 0.2], [x, T + 0.32, d * 0.2], [[0.045, 0], [0.045, 0.3], [0.025, 0.36], [0.03, 0.9], [0, 1]], i % 2 ? BRASS : STEEL, 8); } hammer(k, F, w * 0.24, -d * 0.05, T, 0.5, 1.1);
  } else if (kind === 'ink') { for (let i = 0; i < 6; i++) { const q = F.q(w * (0.06 + 0.055 * i), -d * 0.3 + 0.05 * (i % 2)); inkwell(k, q, T, a + i, 1.2 + 0.4 * pick(i, s0)); } const A = F.P(-w * 0.16, T + 0.17, d * 0.18), B = F.P(w * 0.08, T + 0.17, d * 0.24); k.spindle(A, B, [[0, 0], [0.16, 0], [0.17, 0.05], [0.17, 0.95], [0.16, 1], [0, 1]], TAR, { n: 16 }); k.floor(Array.from({ length: 14 }, (_, i) => F.q(-w * 0.04 + cos((i / 14) * TAU) * 0.85 * (1 + 0.2 * sin(i * 3)), d * 0.18 + sin((i / 14) * TAU) * 0.42)).reverse(), T + 0.008, POOL); for (const s of sides) F.bar([s > 0 ? w * 0.1 : -w * 0.18, T + 0.17, d * 0.21], [w * -0.04, T + 0.3, d * 0.44], 0.04, 0.04, STEEL);
  } else { // a sewing frame with a book on its cords
    const x0 = -w * 0.18, x1 = w * 0.2; F.box((x0 + x1) / 2, 0.05, x1 - x0 + 0.3, 0.7, T, 0.09, BURL); for (const x of [x0, x1]) { screw(k, F, x, 0.3, T + 0.08, T + 1.5, 0.055, BURL); F.turned([x, T + 1.18, 0.3], [x, T + 1.3, 0.3], [[0.1, 0], [0.12, 0.5], [0.1, 1], [0, 1]], BURL, 8); } F.bar([x0 - 0.12, T + 1.36, 0.3], [x1 + 0.12, T + 1.36, 0.3], 0.1, 0.1, OAK); for (let i = 0; i < 5; i++) { const x = x0 + ((x1 - x0) * (i + 0.8)) / 5.6; F.tube([[x, T + 0.1, 0.36], [x, T + 1.32, 0.33]], 0.014, m('cord', i % 2 ? FLAX : CORD), { n: 4 }); } for (let i = 0; i < 9; i++) F.box((x0 + x1) / 2 + 0.01 * sin(i * 5), 0.0, x1 - x0 - 0.35, 0.5, T + 0.095 + i * 0.05, 0.043, m('paper', i % 2 ? 'cream' : 'paper'));
    for (let i = 0; i < 3; i++) awl(k, F.P(w * 0.27 + i * 0.13, T + 0.05, -0.1), F.dir(0.2, 0, 0.98), 0.62);
  }
}
// Awls as long as spears in a rack against the edge
export function awls(k, p, a, w, n = 6) {
  const F = frame(k, p, a); F.box(0, 0, w, 1.3, 0, 0.24, OAK); round4(k, p, w, 1.3, a, 0, [[0.05, 0], [0.05, 0.12], [0, 0.16]], IRON); for (const s of sides) { F.box(s * (w / 2 - 0.16), -0.2, 0.3, 0.34, 0.2, 5.0, OAK); F.turned([s * (w / 2 - 0.16), 5.2, -0.2], [s * (w / 2 - 0.16), 5.7, -0.2], [[0.12, 0], [0.2, 0.4], [0.1, 0.7], [0, 1]], BRASS, 10); F.bar([s * (w / 2 - 0.16), 2.6, -0.2], [s * (w / 2 - 0.16), 0.3, 0.52], 0.16, 0.2, DEEP); } for (const y of [2.0, 4.1]) { F.box(0, -0.2, w - 0.4, 0.2, y, 0.3, BURL); F.box(0, 0.02, w - 0.4, 0.06, y + 0.08, 0.12, IRON); }
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * ((w - 1.2) / (n - 1)), s = 5.6 + 0.8 * pick(i, w); awl(k, F.P(x, s + 0.1, 0.06), F.dir(0, -1, 0.06), s, { wood: [BURL, OAK, m('walnut', 'walnut')][i % 3], steel: STEEL }); } KIT.book(k, F.q(w * 0.2, 0.28), a + 0.3, 0.24, 0.9, 0.24);
}

/* ---------- ink ---------- */
// A line with its corners rounded off to a radius
export function bend(L, r, n = 6) { const O = [L[0]]; for (let i = 1; i < L.length - 1; i++) { const [a, b, c] = [L[i - 1], L[i], L[i + 1]], to = (q) => { const d = [0, 1, 2].map((e) => q[e] - b[e]), l = Math.hypot(...d), t = min(r, l * 0.49) / l; return d.map((v, e) => b[e] + v * t); }, A = to(a), C = to(c); for (let j = 0; j <= n; j++) { const t = j / n; O.push([0, 1, 2].map((e) => (1 - t) ** 2 * A[e] + 2 * t * (1 - t) * b[e] + t * t * C[e])); } } O.push(L.at(-1)); return O; }
// A cast pipe through points, with a flange at both ends and at every bend it is told of
export function pipe(k, F, L, r, joints = [0, 1], c = IRON) { const P = L.map((v) => F.P(...v)); k.tube(P, r, c, { n: 14 }); for (const t of joints) { const i = min(L.length - 2, floor(t * (L.length - 1))), u = t * (L.length - 1) - i, A = P[i], B = P[i + 1], d = [0, 1, 2].map((e) => B[e] - A[e]), l = Math.hypot(...d), q = [0, 1, 2].map((e) => A[e] + d[e] * u), o = d.map((e) => (e / l) * 0.13); k.spindle([0, 1, 2].map((e) => q[e] - o[e]), [0, 1, 2].map((e) => q[e] + o[e]), [[r, 0], [r * 1.42, 0], [r * 1.42, 0.42], [r * 1.3, 0.5], [r * 1.42, 0.58], [r * 1.42, 1], [r, 1]], STEEL, { n: 16 }); } }
// The kerb of a basin sunk into the floor, half of it under an iron grate. The hole and the ink in it: `openings` in bindery-rooms.js
export function basin(k, p, a, w, d, { grate = 0.5, wax = true } = {}) {
  const F = frame(k, p, a), h = 0.52, s0 = pick(p[0], p[1]); for (const s of sides) { F.box(s * (w / 2 - 0.24), 0, 0.48, d, 0, h, S.foot); F.box(0, s * (d / 2 - 0.24), w - 0.9, 0.48, 0, h, S.foot); } round4(k, p, w, d, a, 0, [[0.09, 0], [0.09, 0.12], [0, 0.2]], S.wall); round4(k, p, w, d, a, h - 0.13, [[0, 0], [0.06, 0.04], [0.06, 0.15], [-0.46, 0.17]], S.foot); 
  if (grate) { const l = (w - 0.9) * grate, x0 = -w / 2 + 0.45; for (let i = 0; i <= round(l / 0.34); i++) F.box(x0 + (l * i) / round(l / 0.34), 0, 0.07, d - 0.86, 0.45, 0.08, IRON); for (const z of [-0.3, 0, 0.3]) F.box(x0 + l / 2, z * (d - 0.9), l, 0.1, 0.44, 0.07, IRON); }
  for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1, x = (pick(i, s0) - 0.5) * (w - 1), l = 0.18 + 0.3 * pick(s0, i); F.tube([[x, h + 0.05, s * (d / 2 - 0.12)], [x, h + 0.04, s * (d / 2 + 0.065)], [x + 0.02, h - l * 0.6, s * (d / 2 + 0.05)], [x + 0.02, h - l, s * (d / 2 + 0.04)]], (t) => 0.04 + 0.02 * t, TAR, { n: 5 }); }
  if (wax) for (const [x, z] of [[-1, -1], [1, 1]]) tapers(k, F.q(x * (w / 2 - 0.28), z * (d / 2 - 0.28)), a + x, h + 0.04, 4, 0.7, s0 * 9 + x);
}

/* ---------- paper on lines ---------- */
export function washing(k, ...a) { aloft(k, () => line(k, ...a)); }
function line(k, A, B, sag, n, w = 0.9, seed = 1, wide = 0) { // A, B: points in space. Pages pegged to a slack line, turned a little by the draught
  const L = hang(A, B, sag, 16), a = angle([A[0], A[2]], [B[0], B[2]]); rope(k, L, 0.03, FLAX, { n: 4 }); for (let i = 0; i < n; i++) { const t = (i + 0.5 + 0.25 * (pick(i, seed) - 0.5)) / n, u = t * 16, j = min(15, floor(u)), c = [0, 1, 2].map((e) => L[j][e] + (L[j + 1][e] - L[j][e]) * (u - j)), W = w * (0.85 + 0.3 * pick(seed, i)), h = W * (1.32 + wide), sw = 0.25 * (pick(i, seed, 2) - 0.5), kind = pick(i, seed, 3); k.leaf((s, q) => { const [x, z] = at([c[0], c[2]], a, (s - 0.5) * W, h * (sw * q * q + 0.06 * sin(s * 5 + i) * q)); return [x, c[1] - 0.03 - q * h + 0.03 * sin(s * PI) * -1, z]; }, kind < 0.55 ? 'struck' : kind < 0.8 ? 'print' : 'blank', { n: 3, m: 4, seed: i + seed }); for (const s of [-0.32, 0.32]) { const [x, z] = at([c[0], c[2]], a, s * W); k.box([x, z], 0.05, 0.07, c[1] - k.y - 0.12, 0.17, BURL, a); } }
}
// A ring of candles on chains. y: the height of the ring, top: where the chain is held
export function chandelier(k, ...a) { aloft(k, () => ringOf(k, ...a)); }
function ringOf(k, p, y, r, top, n = 8) { k.tube(Array.from({ length: 20 }, (_, i) => { const q = at(p, (i / 20) * TAU, r); return [q[0], k.y + y, q[1]]; }), 0.055, IRON, { n: 6, closed: true }); const C = [p[0], k.y + y + r * 1.5, p[1]]; for (let i = 0; i < 4; i++) { const q = at(p, (i / 4) * TAU, r); k.bar3([q[0], k.y + y, q[1]], C, 0.045, 0.045, IRON); k.bar3([q[0], k.y + y, q[1]], [p[0], k.y + y, p[1]], 0.05, 0.05, IRON); } k.lathe(p, y + r * 1.42, [[0, 0], [0.1, 0.03], [0.13, 0.12], [0.06, 0.24], [0, 0.26]], OLD, { n: 10 }); k.chain(p, top, y + r * 1.6, STEEL, 0.42, 0.03); for (let i = 0; i < n; i++) { const q = at(p, ((i + 0.5) / n) * TAU, r), h = 0.3 + 0.22 * pick(i, r); k.lathe(q, y, [[0.05, 0], [0.16, 0.06], [0.17, 0.09], [0, 0.09]], OLD, { n: 9 }); k.lathe(q, y + 0.09, [[0.085, 0], [0.08, h * 0.9], [0.05, h], [0, h]], m('wax', 'tallow'), { n: 7, tone: (t) => 0.7 + 0.6 * t }); k.flame(q, y + 0.12 + h, 0.32, i % 4 ? 0 : 0.8, true); } }

/* ---------- floors: what this file lays down lies at 19 mm, over the inlay of the common deck and under its rule ---------- */
export const Y = 0.019;
const cut = (P, n, d) => { const Q = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = p[0] * n[0] + p[1] * n[1] - d, b = q[0] * n[0] + q[1] * n[1] - d; if (a >= 0) Q.push(p); if (a > 0 !== b > 0 && a !== b) Q.push(lerp(p, q, a / (a - b))); }); return Q.filter((p, i) => len(p, Q[(i + 1) % Q.length]) > 0.004); };
export const within = (P, x0, x1, z0, z1) => [[[1, 0], x0], [[-1, 0], -x1], [[0, 1], z0], [[0, -1], -z1]].reduce((Q, [n, d]) => (Q.length > 2 ? cut(Q, n, d) : Q), P);
export const box = (P) => [min(...P.map((p) => p[0])), max(...P.map((p) => p[0])), min(...P.map((p) => p[1])), max(...P.map((p) => p[1]))];
// the field inside the margin that ground.js lays round every room
export const area = (k, d) => { const P = k.part.outline, o = [k.part.x, k.part.z], R = min(...P.map((q, i) => { const r = P[(i + 1) % P.length], a = angle(q, r); return abs((o[0] - q[0]) * -sin(a) + (o[1] - q[1]) * cos(a)); })); return inset(P, d ?? min(5.2, max(2.4, R * 0.19)) - 0.12); };
// A line let into the floor along an outline
export function band(k, P, d0, d1, y, h, c) { const A = inset(P, d0), B = inset(P, d1); for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; k.slab([A[i], A[j], B[j], B[i]], y, h, c); } }
// Bars across an outline: x or z where they lie, w wide
export function bars(k, P, axis, list, w, c, top = 0.03) { for (const v of list) { const Q = axis ? within(P, -1e4, 1e4, v - w / 2, v + w / 2) : within(P, v - w / 2, v + w / 2, -1e4, 1e4); if (Q.length > 2) k.slab(Q, -0.03, 0.03 + top, c); } }

// One worn stone: its edges are round and dark towards the joint
export function stone(k, P, y, c, tone = 1, turn = false, w = 0.085) {
  if (k.muted || P.length < 3) return; let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); if (s < 0) P = P.slice().reverse(); const n = P.length, L = k.lot(c[0]), I = inset(P, w), uv = turn ? (x, z) => [-z, x] : (x, z) => [x, z], put = (p, h, N, t) => L.v([p[0], k.y + h, p[1]], N, c[1], t, ...uv(p[0], p[1])); k.floor(I, y, c, { tone, turn });
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, d = len(P[i], P[j]); if (d < 1e-3) continue; const N = [(P[j][1] - P[i][1]) / d, -(P[j][0] - P[i][0]) / d], out = [N[0] * 0.5, 0.86, N[1] * 0.5], up = [N[0] * 0.12, 0.99, N[1] * 0.12], a = put(I[i], y, up, tone), b = put(I[j], y, up, tone), e = put(P[j], y, out, tone * 0.5), f = put(P[i], y, out, tone * 0.5); L.t(a, b, e); L.t(a, e, f); }
}
// The same for a piece of a ring, which is not convex: A along the inside, M back along the outside
function wedge(k, A, M, y, c, tone, turn) {
  const n = A.length, w = 0.09, O = M.slice().reverse(), L = k.lot(c[0]), dir = (u, v) => { const d = len(u, v) || 1; return [(v[0] - u[0]) / d, (v[1] - u[1]) / d]; }, put = (p, N, t) => L.v([p[0], k.y + y, p[1]], N, c[1], t, turn ? -p[1] : p[0], turn ? p[0] : p[1]), rows = [];
  for (let i = 0; i < n; i++) { const r = dir(A[i], O[i]), s = dir(A[max(0, i - 1)], A[min(n - 1, i + 1)]), e = i === 0 ? 1 : i === n - 1 ? -1 : 0, shift = (p, u, v) => [p[0] + r[0] * u + s[0] * v, p[1] + r[1] * u + s[1] * v]; if (e > 0) rows.push([A[i], shift(A[i], w, 0), shift(O[i], -w, 0), O[i]].map((p, j) => [p, 0.5, r, s, j, -1])); rows.push([shift(A[i], 0, e * w), shift(A[i], w, e * w), shift(O[i], -w, e * w), shift(O[i], 0, e * w)].map((p, j) => [p, j % 3 ? 1 : 0.5, r, s, j, 0])); if (e < 0) rows.push([A[i], shift(A[i], w, 0), shift(O[i], -w, 0), O[i]].map((p, j) => [p, 0.5, r, s, j, 1])); }
  const id = rows.map((q) => q.map(([p, t, r, s, j, e]) => { const u = j === 0 ? -0.5 : j === 3 ? 0.5 : 0, v = e * 0.5; return put(p, [r[0] * u + s[0] * v, 0.86, r[1] * u + s[1] * v], tone * t); })); const up = (a, b, d) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) < 0;
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < 3; j++) { const [a, b, d, e] = [id[i][j], id[i][j + 1], id[i + 1][j + 1], id[i + 1][j]]; if (up(rows[0][0][0], rows[0][3][0], rows.at(-1)[3][0])) { L.t(a, b, d); L.t(a, d, e); } else { L.t(a, d, b); L.t(a, e, d); } }
}
const JOINT = m('paving', [0.035, 0.03, 0.026]);
// Slabs of a stated size, each of its own tone, with dark joints
export function slabs(k, P, [w, d], c, { shift = 0.5, y = Y, gap = 0.035, spread = 0.3, tone = 0.88, under = true } = {}) { if (under) k.floor(P, y - 0.0035, JOINT); const [x0, x1, z0, z1] = box(P), nx = round((x1 - x0) / w), nz = round((z1 - z0) / d), W = (x1 - x0) / nx, D = (z1 - z0) / nz; for (let j = 0; j < nz; j++) for (let i = -1; i < nx; i++) { const x = x0 + W * (i + (j % 2 ? shift : 0) + (shift ? 0 : 1)) , Q = within(P, max(x0, x) + gap / 2, min(x1, x + W) - gap / 2, z0 + D * j + gap / 2, z0 + D * (j + 1) - gap / 2); if (Q.length > 2) stone(k, Q, y, c, tone + spread * (pick(i + x0, j, z0) - 0.5), pick(j, i) > 0.5); } }
// Rings of wedges round a middle
export function rosette(k, p, radii, c, { y = Y, gap = 0.04, each = 3.2, spread = 0.26, tone = 0.9, tones = [] } = {}) {
  const R = radii.at(-1), circle = (r, n = 64) => Array.from({ length: n }, (_, i) => at(p, (i / n) * TAU, r)); k.floor(circle(R), y - 0.0035, JOINT); stone(k, circle(radii[0] - gap, 40), y, c, tone);
  for (let i = 1; i < radii.length; i++) { const [r0, r1] = [radii[i - 1] + gap / 2, radii[i] - gap / 2], n = max(8, 4 * round((TAU * (r0 + r1)) / 2 / each / 4)); for (let j = 0; j < n; j++) { const t0 = ((j + (i % 2) * 0.5) / n) * TAU, t1 = t0 + TAU / n, s = max(2, ceil((r1 * TAU) / n / 1.2)), arc = (r, u) => Array.from({ length: s + 1 }, (_, q) => { const e = gap / 2 / r, t = t0 + e + ((t1 - t0 - 2 * e) * (u ? s - q : q)) / s; return at(p, t, r); }); wedge(k, arc(r0, 0), arc(r1, 1), y, c, (tones[i] ?? 1) * (tone + spread * (pick(i, j, p[0]) - 0.5)), j % 2 === 0); } }
}
export { at, box2, sides, lerp, tome, LEAF, moulded, abs };
