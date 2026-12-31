// The castle: battlements, round towers, curtain walls with slits for archers, a gate that comes down on chains, and the great keep.
import { archway, C } from '../stone.js';
import { arcs, balustrade, blindOn, c, chain, quad } from './parts.js';
import { WORKS } from './made.js';
import { angle, at, len, lerp, pick, polar } from './bench.js';

const { min, max, round, floor, cos, sin, PI } = Math, TAU = 2 * PI, S = [-1, 1], WALL = c('wall'), PALE = c('carved', 'pale'), STONE = c('carved'), IRON = c('metal', 'iron'), DARK = c('slate', 'deep', 0.9);
const far = (k) => k.layer === 'surrounds';

// a tall slit with a splay round it, in the face that looks along +v at p. Only its front is there
export const slit = (k, p, a, y, h = 2.2, w = 0.2) => { const P = (u, v, z) => k.up(p, a, u, v, z); k.polygon([P(w, y, 0.05), P(w, y + h, 0.05), P(-w, y + h, 0.05), P(-w, y, 0.05)], DARK); k.polygon([P(w * 2.6, y + h * 0.42, 0.05), P(w * 2.6, y + h * 0.56, 0.05), P(-w * 2.6, y + h * 0.56, 0.05), P(-w * 2.6, y + h * 0.42, 0.05)], DARK); if (!far(k)) for (const s of S) k.trace(p, a, [[s * (w + 0.12), y - 0.1], [s * (w + 0.12), y + h + 0.1]], 0.22, 0.12, PALE, 0.06, true); k.trace(p, a, [[-w * 2.2, y + h + 0.16], [w * 2.2, y + h + 0.16]], 0.24, 0.16, PALE, 0.06, true); };
// merlons along a line, each with a coping, and the wall they stand on. Y(p): the height of its foot there
export function battlement(k, l, r, Y, { h = 0.8, tall = 0.85, d = 0.55, pitch = 1.55, gone = 0.08 } = {}) {
  const L = len(l, r), n = max(1, round(L / pitch)), a = angle(l, r); if (L < 0.3) return; const flat = Math.abs(Y(l) - Y(r)) < 0.02;
  if (flat) { k.box(lerp(l, r, 0.5), L + 0.02, d, Y(l) - k.y, h, C.stone, a); k.box(lerp(l, r, 0.5), L + 0.04, d + 0.16, Y(l) - k.y + h, 0.12, C.ash, a); } else k.beam([[l[0], Y(l) + h / 2, l[1]], [r[0], Y(r) + h / 2, r[1]]], d, h, WALL);
  for (let i = 0; i < n; i++) { const q = lerp(l, r, (i + 0.5) / n); if (pick(q[0], q[1]) < gone) continue; const y = Y(q) - k.y + h, w = (L / n) * 0.6; k.box(q, w, d * 0.94, y, tall, C.stone, a); k.box(q, w + 0.14, d + 0.14, y + tall, 0.16, C.ash, a); }
}
// A round tower. y0: where its foot is, h: how high its walk lies. roof: a cone of slate over the walk, or none
export function drumTower(k, p, r, y0, h, { roof = 0, flag = false, a = 0, slits = 1 } = {}) {
  const f = far(k), n = f ? 18 : 28, R = r * 1.2, H = h - y0, t = min(2.2, r * 0.7);
  k.lathe(p, y0, [[r * 1.14, 0], [r * 1.14, min(1.1, H * 0.08)], [r * 1.02, min(1.8, H * 0.12)], [r, H - t]], WALL, { n, a }); const band = (y, e = 0.14) => k.lathe(p, y, [[r, 0], [r + e, 0.1], [r + e, 0.28], [r, 0.4]], PALE, { n, a }); if (H > 9) band(y0 + H * 0.38); if (H > 5) band(h - t - 0.5, 0.1);
  // the walk juts out on corbels
  const m = max(8, round((TAU * r) / (f ? 1.7 : 1.05))); for (let i = 0; i < m; i++) { const e = a + (i / m) * TAU, q = [p[0] + cos(e) * (r + R) * 0.5, p[1] + sin(e) * (r + R) * 0.5]; k.box(q, (R - r) * 1.15, 0.34 * (f ? 1.6 : 1), h - t, t * 0.55, C.ash, e); }
  k.lathe(p, h - t * 0.48, [[r, 0], [R, 0.02], [R, t * 0.48 + 0.75], [R + 0.08, t * 0.48 + 0.78], [R + 0.08, t * 0.48 + 0.9], [R - 0.42, t * 0.48 + 0.9], [R - 0.42, t * 0.48], [0, t * 0.48]], WALL, { n, a });
  const b = max(7, round((TAU * R) / 1.7)); for (let i = 0; i < b; i++) { const e = a + (i / b) * TAU, q = [p[0] + cos(e) * (R - 0.2), p[1] + sin(e) * (R - 0.2)]; if (!f && pick(q[0], q[1]) < 0.06) continue; k.box(q, 0.46, ((TAU * R) / b) * 0.58, h + 0.88, 0.9, C.stone, e); k.box(q, 0.6, ((TAU * R) / b) * 0.68, h + 1.78, 0.15, C.ash, e); }
  if (slits) for (let j = 0, N = max(1, floor(H / 6.5)); j < N; j++) for (let i = 0; i < 5; i++) { const e = a + ((i + (j % 2) * 0.5) / 5) * TAU, q = [p[0] + cos(e) * r * 0.995, p[1] + sin(e) * r * 0.995]; slit(k, q, e - PI / 2, y0 + 2.4 + (j * (H - 4.6)) / N, 1.9, 0.17); }
  if (roof) { const rr = r * 0.86; k.lathe(p, h, [[rr, 0], [rr, 1.7]], WALL, { n, a }); k.lathe(p, h + 1.6, [[rr + 0.5, 0], [rr + 0.55, 0.12], [rr * 0.72, roof * 0.3], [rr * 0.34, roof * 0.68], [0.06, roof]], c('slate', 'slate', 0.95), { n, a }); k.lump([p[0], k.y + h + 1.6 + roof, p[1]], [0.13, 0.3, 0.13], 1, c('metal', 'gold'), { detail: 1, base: -2 }); }
  if (flag) pennant(k, p, h + (roof ? 1.6 + roof : 0), a);
}
// a long red pennant that stands out in the wind from a pole
export const pennant = (k, p, y, a = 0, l = 3.6) => { const Y = k.y + y; k.tube([[p[0], Y, p[1]], [p[0], Y + 4.6, p[1]]], 0.06, IRON, { n: 5 }); const e = 0.35 + 0.5 * pick(p[0], p[1]); k.sheet(Array.from({ length: 9 }, (_, i) => { const t = i / 8, w = 0.75 * (1 - t) + 0.04, s = 0.4 * t * sin(t * 7 + p[0]); return [-1, 1].map((v) => [p[0] + cos(e) * l * t - sin(e) * s, Y + 3.9 - 0.7 * t * t + v * w * 0.7, p[1] + sin(e) * l * t + cos(e) * s]); }), c('cloth', 'velvet', 1.35), { both: true }); void a; };
// A curtain wall from l to r, with its walk h up: slits, corbels and merlons. yaw: the way its inner face looks
export function curtain(k, l, r, y0, h, { d = 1.7, slits = true } = {}) {
  const L = len(l, r), a = angle(l, r), m = lerp(l, r, 0.5), f = far(k); k.box(m, L + 0.5, d, y0, h - y0, C.stone, a); if (!f) { k.box(m, L + 0.02, d + 0.36, y0, 0.55, C.ash, a); k.box(m, L + 0.02, d + 0.16, y0 + (h - y0) * 0.42, 0.24, C.ash, a); }
  const n = max(2, round(L / (f ? 1.8 : 1.15))); for (let i = 0; i < n; i++) for (const s of S) k.box(at(m, a, ((i + 0.5) / n - 0.5) * L, s * (d / 2 + 0.2)), 0.36, 0.5, h - 0.85, 0.7, C.ash, a); k.box(m, L + 0.1, d + 0.95, h - 0.15, 0.4, C.ash, a);
  for (const s of S) battlement(k, at(l, a, 0, s * (d / 2 + 0.24)), at(r, a, 0, s * (d / 2 + 0.24)), () => k.y + h + 0.2, { h: 0.55, tall: 0.95, d: 0.42, pitch: f ? 2.1 : 1.5 });
  if (slits) { const g = max(1, round(L / 5)); for (let i = 0; i < g; i++) for (const s of S) slit(k, at(m, a, ((i + 0.5) / g - 0.5) * L, (s * d) / 2), s > 0 ? a : a + PI, y0 + (h - y0) * (f ? 0.72 : 0.5), 2.1); }
}
// A shield on a wall: red and ivory by quarters, with a gold rim
export const arms = (k, p, a, y, s = 1) => { const O = [[0, -1.15], [0.55, -0.6], [0.8, 0.1], [0.82, 0.95], [0, 1.05], [-0.82, 0.95], [-0.8, 0.1], [-0.55, -0.6]].map(([u, v]) => [u * s, y + v * s]), at_ = (z) => at(p, a, 0, z), M = [0, y + 0.15 * s]; k.section(at_(0.12), a, O, 0.14, C.iron); for (const [Q, coat] of [[[M, [0.8 * s, M[1]], O[3], O[4]], c('cloth', 'velvet', 1.2)], [[M, O[4], O[5], [-0.8 * s, M[1]]], c('plate')], [[M, [-0.8 * s, M[1]], O[6], O[7], O[0]], c('cloth', 'velvet', 1.2)], [[M, O[0], O[1], O[2], [0.8 * s, M[1]]], c('plate')]]) k.polygon(Q.map(([u, v]) => k.up(p, a, u, v, 0.2)), coat); k.trace(p, a, [...O, O[0]], 0.13 * s, 0.12, c('metal', 'gold', 0.9), 0.2, true); };
// a torch in an iron ring
export const torch = (k, p, a, y) => { k.tube([k.up(p, a, 0, y - 0.5, 0.05), k.up(p, a, 0, y - 0.3, 0.42), k.up(p, a, 0, y + 0.45, 0.62)], (t) => 0.05 + 0.07 * t, c('wood', 'hide'), { n: 6 }); k.tube(Array.from({ length: 10 }, (_, i) => { const e = (i / 10) * TAU; return k.up(p, a, cos(e) * 0.16, y + 0.1, 0.52 + sin(e) * 0.16); }), 0.03, IRON, { n: 4, closed: true }); const q = k.up(p, a, 0, y + 0.45, 0.62); k.c.flames.push([q[0], q[1], q[2], 0.55]); k.c.fires.push([q[0], q[1] + 0.4, q[2], 0.62, 8]); };
// An iron gate drawn up into its arch: what shows of it are its teeth, and the chains it hangs on
export function portcullis(k, l, r, y, rise) {
  const a = angle(l, r), m = lerp(l, r, 0.5), H = len(l, r) / 2 - 0.5, pt = arcs(H, rise, y, 0), top = (u) => { let b = y; for (let i = 0; i <= 24; i++) { const [e, v] = pt(1, i / 24, 0); if (e >= Math.abs(u)) b = v; } return b; }, foot = y + rise * 0.3, n = max(4, round((2 * H) / 0.85));
  for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * 2 * H, t = top(u) + 0.2; if (t < foot + 0.4) continue; k.trace(m, a, [[u, foot], [u, t]], 0.16, 0.16, IRON); k.drum(at(m, a, u), 0.02, foot - 0.5, 0.52, C.iron, 4, 0.14); } for (let y1 = foot + 0.35; y1 < y + rise; y1 += 0.95) { let u = H; while (u > 0.3 && top(u) < y1) u -= 0.15; if (u > 0.4) k.trace(m, a, [[-u, y1], [u, y1]], 0.14, 0.24, IRON); }
}
// a gate in the way of the castle: the arch as it was, and its iron teeth
WORKS.archway = (k, what, l, r, a, b, opts = {}) => { k.gateway = 1; archway.grey(k, what, l, r, a, b, opts); k.gateway = 0; const { spring = 12, rise = 8, y = 0 } = opts; if (!far(k) && len(l, r) > 6 && pick(l[0], r[1], 4) < 0.7) portcullis(k, l, r, y + spring, rise); };
// The great keep, far off: a square house of stone with a round tower at each corner, windows in rows, a lower ward, and banners
export function keep(k, p, a, s = 1) {
  const w = 24 * s, h = 34 * s, b = -44; k.box(p, w, w, b, h - b, C.stone, a); for (const y of [h * 0.28, h * 0.62]) k.box(p, w * 1.02, w * 1.02, y, 0.5, C.ash, a);
  for (let i = 0; i < 4; i++) { const e = a + (i * PI) / 2, f = at(p, e, 0, w / 2), l = at(f, e, -w / 2), r = at(f, e, w / 2); battlement(k, l, r, () => k.y + h, { h: 1, tall: 1.4, d: 0.9, pitch: 2.4 }); for (let j = 0; j < 3; j++) for (let q = -1; q <= 1; q++) blindOn(k, at(f, e, q * w * 0.24), e, w * 0.055, h * (0.06 + j * 0.31), h * 0.2); drumTower(k, at(p, e + PI / 4, 0, w * 0.72), 4.1 * s, b, h * (1.18 + 0.12 * (i % 3)), { roof: (i % 2 ? 9 : 12) * s, flag: true }); if (i < 2) WORKS.banner?.(k, at(f, e, w * 0.36, 0.1), e, h * 0.92, h * 0.42, w * 0.1); }
  k.box(p, w * 0.5, w * 0.5, h, h * 0.36, C.stone, a); for (let i = 0; i < 4; i++) { const e = a + (i * PI) / 2, f = at(p, e, 0, w * 0.25); battlement(k, at(f, e, -w * 0.25), at(f, e, w * 0.25), () => k.y + h * 1.36, { h: 0.9, tall: 1.3, d: 0.8, pitch: 2.2 }); for (const q of S) blindOn(k, at(f, e, q * w * 0.11), e, w * 0.045, h * 1.08, h * 0.2); } pennant(k, p, h * 1.36, a, 7);
  // the lower ward: a ring of wall with towers on it
  const Q = Array.from({ length: 6 }, (_, i) => polar(p, w * 1.55, (a * 180) / PI + i * 60 + 20)); for (let i = 0; i < 6; i++) { drumTower(k, Q[i], 3.3 * s, b, h * (0.42 + 0.16 * pick(i, p[0])), { roof: i % 2 ? 7 * s : 0, flag: i % 2 === 1 }); curtain(k, Q[i], Q[(i + 1) % 6], b, h * 0.3, { d: 2.6 }); }
}
// the edge of a floor where the castle looks out: merlons, or in the great halls the balustrade
export const edge = (k, l, r, Y, o) => (k.fine ? balustrade(k, l, r, Y, o) : battlement(k, l, r, Y, { h: 0.72, tall: 0.62, d: 0.46, pitch: 1.5, gone: o.gone * 0.7 }));
void quad; void STONE; void chain;
