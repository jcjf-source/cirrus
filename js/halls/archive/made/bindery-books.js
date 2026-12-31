// The books of the Bindery: closed ones as high as a house, and the open one on its iron cradle (sheet 04, the spine support).
import { INK, CORD, FLAX, LEAF, HIDE, BANDS, TAU, m, frame, cog, meshed, rope, face, pin, pick, moving, sub, add, cross, unit } from './bindery-stuff.js';
import { DARK, round4, cluster } from './kit.js';
import { at, sides, motion } from '../craft.js';
import { T } from '../../../gfx.js';

const { sin, cos, min, max, abs, exp, sqrt, floor, tan, PI } = Math, S = DARK, E = PI / 2;
const BRASS = S.brass, OLD = S.fine, STEEL = m('iron', 'steel'), IRON = m('iron', 'iron');

/* ---------- closed books ---------- */
const HIDES = Object.keys(HIDE);
// Heights of a spine, close together where a band stands up
const LEVELS = [0, 0.004, 0.02, ...BANDS.flatMap((b) => [-0.026, -0.015, -0.008, 0, 0.008, 0.015, 0.026].map((d) => b + d)), 0.98, 0.996, 1];
const band = (v) => { let s = 0; for (const b of BANDS) s = max(s, 1 - min(1, ((v - b) / 0.016) ** 2)); return sqrt(s); };
// One closed book, its spine to the front. w thick, d deep, h high. style: which spine, clasps: brass on its corners and across its edge
export function tome(k, p, a, y, w, d, h, { ink = 'madder', style = 0, clasps = false, ribbon = false, turn = 0, flip = false } = {}) {
  const c = HIDE[ink], hide = m('leather', c), bound = m('tome', c.map((v) => v * 1.25)), F = frame(k, p, a + turn, y), t = min(0.34, w * 0.1), z1 = d / 2 - 0.17 * w, top = h - 0.055, X = w / 2 - t, tone = 0.86 + 0.3 * pick(p[0], p[1], h);
  for (const s of sides) {
    F.box(s * (w / 2 - t / 2), (z1 - d / 2) / 2, t, z1 + d / 2, 0, h, hide); const x = s * (w / 2 + 0.006), e = 0.02, A = F.P(x, e, s > 0 ? z1 - e : -d / 2 + e), B = F.P(x, e, s > 0 ? -d / 2 + e : z1 - e), C = F.P(x, h - e, s > 0 ? -d / 2 + e : z1 - e), D = F.P(x, h - e, s > 0 ? z1 - e : -d / 2 + e);
    k.card([A, B, C, D], s > 0 ? [0.002, 0.001, 0.498, 0.999] : [0.498, 0.001, 0.002, 0.999], bound, tone);
    if (clasps) for (const v of sides) { const Y = v > 0 ? h - 0.62 : 0, q = 0.085 * h; F.box(s * (w / 2 - t / 2), -d / 2 + 0.3, t + 0.07, 0.66, v > 0 ? h - 0.62 : -0.02, 0.64, BRASS); F.box(s * (w / 2 - t / 2), -d / 2 + 0.86, t + 0.06, 0.5, v > 0 ? h - 0.3 : -0.02, 0.32, BRASS); for (const u of [0.14, 0.46]) F.rivet([s * (w / 2 + 0.035), Y + 0.32, -d / 2 + u], [s, 0, 0], 0.045, OLD); void q; }
  }
  // the hollow back over the sewing, with its bands
  const n = 10, u0 = 0.5 + 0.25 * style, rows = LEVELS.map((v) => Array.from({ length: n + 1 }, (_, j) => { const q = j / n - 0.5, r = 0.17 * w * sqrt(max(0, 1 - (2 * q) ** 2 * 0.92)), b = band(v) * 0.028 * w * (1 - abs(q) * 0.7), lip = v < 0.01 || v > 0.99 ? 0.03 * w : 0; return F.P(q * w * (1 + b * 0.05), (1 - v) * h, z1 + r * 0.98 + b - lip); }));
  k.sheet(rows, bound, { flip: false, uv: (i, j) => [flip ? u0 + 0.25 - (j / n) * 0.25 : u0 + (j / n) * 0.25, LEVELS[i]], tone: (v, u) => tone * (0.84 + 0.3 * band(v) + 0.1 * sin(u * PI)) });
  // the leaves come up almost to the edge of the boards, gathering by gathering; the fore-edge is hollowed
  const lv = m('leaves', LEAF), N = 14, up = (j) => (j % 2 ? 0.02 : -0.035) + 0.03 * (pick(j, h, w) - 0.6), row = (z, Y, o = 0) => Array.from({ length: N + 1 }, (_, j) => F.P((j / N - 0.5) * 2 * X, Y + (Y > h * 0.6 ? up(j) : 0), z + o * sin((j / N) * PI)));
  k.sheet([row(-d / 2 + 0.2, top, 0.3), row(0, top - 0.02), row(z1 + 0.02, top)], lv, { both: true, uv: (i, j) => [i * d * 0.5, (j / N) * 2 * X], tone: () => 1.3 }); k.sheet([row(-d / 2 + 0.2, top, 0.3), row(-d / 2 + 0.2, h / 2, 0.3), row(-d / 2 + 0.2, 0.1, 0.3)], lv, { flip: false, uv: (i, j) => [i * h * 0.5, (j / N) * 2 * X], tone: () => 0.9 });
  rope(k, Array.from({ length: 7 }, (_, j) => { const q = j / 6 - 0.5; return F.P(q * 2 * X, top + 0.03, z1 + 0.13 * w * (1 - 3 * q * q)); }), 0.055, style ? CORD : FLAX, { n: 5 }); // the headband
  if (clasps) for (const v of [0.27, 0.72]) { F.box(0, -d / 2 - 0.02, w + 0.1, 0.09, v * h, 0.34, hide); for (const s of sides) { F.box(s * (w / 2 + 0.03), -d / 2 + 0.5, 0.07, 1.05, v * h - 0.04, 0.42, BRASS); F.rivet([s * (w / 2 + 0.07), v * h + 0.17, -d / 2 + 0.86], [s, 0, 0], 0.07, OLD); } F.box(w * 0.2, -d / 2 - 0.07, 0.36, 0.08, v * h - 0.06, 0.46, BRASS); }
  if (ribbon) { const x = -0.14 * w, L = [[x, top + 0.02, 0], [x, top + 0.05, z1 + 0.05 * w], [x, h - 0.1, z1 + 0.19 * w], [x, h - 0.5, z1 + 0.22 * w], [x + 0.05, h * 0.66, z1 + 0.24 * w], [x - 0.04, h * 0.5, z1 + 0.23 * w]]; k.sheet(L.map(([q, Y, z], i) => [F.P(q - 0.13 - 0.02 * i, Y, z), F.P(q + 0.13 + 0.02 * i, Y - (i > 4 ? 0.2 : 0), z)]), m('cord', CORD), { both: true, uv: (i, j) => [i, j * 0.22] }); }
}
// A row of them on its plinth, as volumes() sets them out
export function volumes(k, p, a, heights = [10, 13, 11], w = 2.6, d = 4.9) {
  const W = w * heights.length, s0 = floor(pick(p[0], p[1]) * 40); k.box(p, W + 0.1, d + 0.1, 0, 0.32, S.deep, a); round4(k, p, W + 0.1, d + 0.1, a, 0, [[0.12, 0], [0.12, 0.2], [0.06, 0.27], [0.06, 0.4], [0, 0.46]], S.cap); k.box(p, W, d, 0.32, 0.12, S.post, a);
  heights.forEach((h, i) => {
    const r = (n) => pick(s0, i, n), H = h - 0.5, th = w * (0.86 + 0.09 * r(1)), D = d * (0.84 + 0.13 * r(2)), back = r(3) > 0.8 && i > 0 && i < heights.length - 1;
    tome(k, at(p, a, w * (i - (heights.length - 1) / 2), (d - D) * 0.5 * (r(4) - 0.2) * (back ? -1 : 1)), a + (back ? PI : 0), 0.44, th, D, H, { ink: HIDES[(s0 + i * 3) % HIDES.length], style: (s0 + i) % 2, clasps: back || i === 0 || i === heights.length - 1, ribbon: r(5) > 0.6, turn: 0.035 * (r(6) - 0.5) });
  });
  for (const s of sides) if (pick(s0, s) > 0.3) { const q = at(p, a, s * (W / 2 - 0.9), d / 2 + 0.72); tapers(k, q, a + s, 0, 5, 1, s0 + s); }
}
// Candles on a floor or a ledge, burnt down to every height, standing in what ran off them
export function tapers(k, p, a, y, n = 5, s = 1, seed = 1, weight = 1) {
  const L = Array.from({ length: n }, (_, i) => { const t = i * 2.4 + seed, r = i ? 0.17 + 0.13 * sqrt(i) : 0; return [cos(t) * r * s, sin(t) * r * s, (i ? 0.16 + 0.5 * pick(seed, i) : 0.74) * s, (0.07 + 0.045 * pick(i, seed)) * s]; }), wax = m('wax', INK.tallow.map((v) => v * 0.66)); void weight;
  const N = 15, ring = (R, h) => Array.from({ length: N }, (_, j) => { const t = (j / N) * TAU, q = R * (1 + 0.2 * sin(t * 3 + seed) + 0.12 * sin(t * 7 + seed * 2)); const [x, z] = at(p, a + t, q); return [x, k.y + y + h, z]; }), R = (0.36 + 0.13 * sqrt(n)) * s; k.sheet([ring(R, 0.004), ring(R * 0.96, 0.02), ring(R * 0.8, 0.026), ring(R * 0.4, 0.034), ring(0.01, 0.04)], wax, { around: true, tone: (t) => 0.8 + 0.2 * t });
  cluster(k, p, a, y + 0.02, L);
}

// The same book lying on its side: a its spine's way out, w along the spine, d across the board, t thick
export function lying(k, p, a, y, w, d, t, { ink = 'madder', style = 0, clasps = true } = {}) {
  const c = HIDE[ink], hide = m('leather', c), bound = m('tome', c.map((v) => v * 1.3)), F = frame(k, p, a, y), b = min(0.13, t * 0.24), z1 = d / 2 - 0.4 * t, tone = 0.9 + 0.25 * pick(p[0], y, w), n = 8;
  for (const v of [0, t - b]) k.box(F.q(0, (z1 - d / 2) / 2), w, z1 + d / 2, y + v, b, hide, a);
  const e = 0.03, Y = t + 0.006; k.card([F.P(-w / 2 + e, Y, -d / 2 + e), F.P(-w / 2 + e, Y, z1), F.P(w / 2 - e, Y, z1), F.P(w / 2 - e, Y, -d / 2 + e)], [0.002, 0.001, 0.498, 0.999], bound, tone);
  const rows = LEVELS.map((v) => Array.from({ length: n + 1 }, (_, j) => { const q = (j / n) * PI, l = band(v) * 0.05 * t; return F.P((v - 0.5) * w, t / 2 + cos(q) * (t / 2 + l), z1 + sin(q) * (0.38 * t + l)); })); k.sheet(rows, bound, { both: true, uv: (i, j) => [0.5 + 0.25 * style + (j / n) * 0.25, LEVELS[i]], tone: (v) => tone * (0.86 + 0.3 * band(v)) });
  for (let i = 0; i < 4; i++) k.box(F.q(0, (z1 - d / 2) / 2 + 0.04 + 0.03 * (i % 2)), w - 0.14 - 0.03 * (i % 3), z1 + d / 2 - 0.1, y + b + ((t - 2 * b) * i) / 4, (t - 2 * b) / 4, m('leaves', LEAF), a);
  // cast corners, cut to a leaf and held by a boss
  const q = min(0.62, d * 0.24); for (const s of sides) for (const f of sides) { const P = [[0, 0], [1, 0], [0.92, 0.2], [0.66, 0.26], [0.6, 0.44], [0.44, 0.6], [0.26, 0.66], [0.2, 0.92], [0, 1]].map(([u, v]) => F.q(s * (w / 2 + 0.015 - u * q), f > 0 ? z1 - 0.02 - v * q : -d / 2 - 0.015 + v * q)); k.slab(s * f > 0 ? P : P.reverse(), y + t - 0.01, 0.045, OLD); F.rivet([s * (w / 2 - 0.3 * q), t + 0.035, f > 0 ? z1 - 0.3 * q : -d / 2 + 0.3 * q], [0, 1, 0], 0.075, BRASS); k.box(F.q(s * (w / 2 - 0.2 * q), f > 0 ? z1 - 0.2 * q : -d / 2 + 0.2 * q), 0.4 * q + 0.04, 0.4 * q + 0.04, y - 0.012, 0.03, OLD, a); }
  if (clasps) for (const s of sides) { const x = s * w * 0.24; F.box(x, -d / 2 - 0.02, 0.2, 0.06, 0.02, t - 0.02, hide); F.box(x, -d / 2 + 0.2, 0.26, 0.5, t - 0.004, 0.035, OLD); F.box(x, -d / 2 - 0.05, 0.24, 0.05, t * 0.4, t * 0.3, OLD); }
}
// A heap of them, no two alike and none quite square on the next
export function pile(k, p, a, w, h) { const s = pick(p[0], p[1]); for (let i = 0, y = 0; y < h - 0.2; i++) { const t = min(h - y, 0.5 + 0.34 * pick(i, s)), u = w * (1 - 0.055 * i) * (0.93 + 0.07 * pick(s, i)); lying(k, at(p, a, 0.07 * w * sin(i * 2.7 + s * 9), 0.04 * w * cos(i * 1.9)), a + 0.3 * (pick(i, s, 4) - 0.5) + (pick(i, s, 7) > 0.75 ? PI : 0), y, u, u * 0.74, h - y - t < 0.3 ? h - y : t, { ink: HIDES[floor((s * 40 + i * 3) % HIDES.length)], style: i % 2 }); if (h - y - t < 0.3) break; y += t; } }

/* ---------- the open book ---------- */
const PAGE = INK.paper.map((v, i) => v * [1.16, 1.2, 1.3][i]);
const TILT = 0.33, HIGH = 12, REST = 3.72, OUT = 0.8, WIDE = 6.1, LEAN = 0.215, FAT = 1.42;
const board = (u) => max(0, abs(u) - 0.5) * LEAN, thick = (u) => FAT * (1 - exp(-max(0, abs(u) - 0.06) * 1.7));
export function codex(k) {
  const p = [-100, -135]; k.hero('spine-support', 0, () => {
    const F = frame(k, p, 0), ct = cos(TILT), st = sin(TILT), loc = (u, h, n) => [u, REST + h * ct + n * st, OUT - h * st + n * ct], B = (u, h, n) => F.P(...loc(u, h, n)), up = [0, ct, -st], out = [0, st, ct];
    const block = (u0, u1, h0, h1, n0, n1, c) => { const L = (n) => [[u0, h0], [u1, h0], [u1, h1], [u0, h1]].map(([u, h]) => B(u, h, board(u) + n)); k.prism(L(n0), L(n1), c); };
    /* the platform on its splayed legs */
    const deck = (x, w, d, y) => { const q = F.q(x, 0); k.box(q, w - 0.1, d - 0.1, y, 0.62, S.deep, 0); round4(k, q, w - 0.1, d - 0.1, 0, y, [[0, 0], [0.16, 0], [0.16, 0.08], [0.1, 0.13], [0.05, 0.14]], BRASS); round4(k, q, w - 0.1, d - 0.1, 0, y + 0.14, [[0.04, 0], [0.04, 0.3]], m('leather', [0.24, 0.032, 0.026])); round4(k, q, w - 0.1, d - 0.1, 0, y + 0.42, [[0.05, 0], [0.1, 0.02], [0.17, 0.1], [0.17, 0.2], [0, 0.21]], BRASS); k.box(q, w - 0.24, d - 0.24, y + 0.6, 0.045, m('walnut', 'oak'), 0); };
    deck(0, 11.4, 5.5, 1.72); for (const s of sides) deck(s * 7.32, 3.16, 3.5, 1.72);
    for (const s of sides) for (const f of sides) {
      const L = [[s * 4.5, 1.76, f * 2.25], [s * 4.75, 1.35, f * 2.42], [s * 5.1, 0.75, f * 2.72], [s * 5.55, 0.28, f * 3.0], [s * 5.95, 0.16, f * 3.12]]; F.beam(L, 0.56, 0.7, STEEL, [s * 0.8, 0.2, f * 0.6]); F.box(s * 5.9, f * 3.05, 0.95, 0.72, 0, 0.13, IRON); for (const e of [-0.3, 0.3]) F.rivet([s * 5.9 + e, 0.13, f * 3.05 + f * 0.14], [0, 1, 0], 0.07, STEEL);
      F.beam([[s * 7.3, 1.74, f * 1.35], [s * 7.0, 1.2, f * 1.5], [s * 6.35, 0.75, f * 2.1], [s * 5.55, 0.3, f * 2.95]], 0.2, 0.26, STEEL, [0, 0, 1]);
    }
    for (const f of sides) { const n = 12, L = Array.from({ length: n + 1 }, (_, i) => { const x = -4.7 + (9.4 * i) / n; return [x, 0.62 + 1.02 * (1 - (x / 4.95) ** 2), f * 2.55]; }); F.beam(L, 0.2, 0.17, STEEL, [0, 0, 1]); for (const x of [-3.7, -2.6, 2.6, 3.7]) F.bar([x, 0.62 + 1.02 * (1 - (x / 4.95) ** 2), f * 2.55], [x + (x > 0 ? 0.4 : -0.4), 1.72, f * 2.55], 0.1, 0.1, STEEL); F.box(0, f * 2.45, 0.5, 0.36, 1.42, 0.34, OLD); }
    for (const s of sides) { const n = 8; F.beam(Array.from({ length: n + 1 }, (_, i) => { const z = -2.55 + (5.1 * i) / n; return [s * 4.95, 0.75 + 0.9 * (1 - (z / 2.7) ** 2), z]; }), 0.18, 0.15, STEEL, [1, 0, 0]); }
    /* boards of walnut with a quarter of hide, brass on every corner */
    for (const s of sides) {
      const E = [0.82, 2.2, 3.5, 4.75, WIDE], wood = [m('walnut', 'oak'), m('walnut', 'walnut'), m('walnut', 'burl'), m('walnut', 'oak')]; for (let i = 0; i < 4; i++) block(s * (E[i] + 0.008), s * (E[i + 1] - 0.008), 0.012 * i, HIGH - 0.015 * ((i * 3) % 4), -0.36, 0, wood[i]); block(s * 0.84, s * (WIDE - 0.05), 0.08, HIGH - 0.08, -0.31, -0.05, S.recess);
      const q = (u, h) => B(s * u, h, board(u) - 0.375), hide = m('leather', HIDE.madder); k.sheet([[q(0.6, HIGH + 0.01), q(0.6, 0)], [q(1.35, HIGH + 0.01), q(1.35, 0)], [q(1.85, HIGH + 0.01), q(1.85, 0)]], hide, { flip: s < 0 }); k.sheet([[q(1.85, HIGH), q(1.85, 0)], [B(s * 1.9, HIGH, board(1.9) - 0.35), B(s * 1.9, 0, board(1.9) - 0.35)]], hide, { flip: s < 0 }); block(s * 0.7, s * 1.85, HIGH, HIGH + 0.03, -0.375, 0.02, hide);
      for (const [u, h, du, dh] of [[WIDE, HIGH, -1, -1], [WIDE, 0, -1, 1], [1.05, HIGH, 1, -1]]) {
        const R = u === WIDE ? 1.5 : 1.0, plate = (P, n0, n1) => { const L = (n) => P.map(([x, y]) => B(s * (u + du * x), h + dh * y, board(u + du * x) + n)); k.prism(L(n0), L(n1), BRASS, { b: 0.025 }); };
        plate([[-0.05, -0.05], [R, -0.05], [R, 0.24 * R], [0.24 * R, R], [-0.05, R]], -0.42, -0.36); for (const [x, y] of [[R * 0.86, 0.3 * R], [0.3 * R, R * 0.86], [0.52 * R, 0.52 * R]]) { const c = [s * (u + du * x), h + dh * y]; k.spindle(B(c[0], c[1], board(c[0]) - 0.43), B(c[0], c[1], board(c[0]) - 0.36), [[0, 0], [0.13 * R, 0], [0.17 * R, 0.5], [0.17 * R, 1], [0, 1]], BRASS, { n: 14 }); }
        for (const [x, y] of [[0.18, 0.18], [0.7 * R, 0.12], [0.12, 0.7 * R]]) { const c = [s * (u + du * x), h + dh * y]; k.rivet(B(c[0], c[1], board(c[0]) - 0.42), out.map((v) => -v), 0.075, OLD); }
        plate([[-0.06, -0.06], [R, -0.06], [R, 0.02], [-0.06, 0.02]], -0.42, 0.05); if (u === WIDE) { plate([[-0.06, -0.06], [0.02, -0.06], [0.02, R], [-0.06, R]], -0.42, 0.05); plate([[-0.05, -0.05], [0.6, -0.05], [0.6, 0.16], [0.16, 0.6], [-0.05, 0.6]], 0.0, 0.055); }
      }
    }
    // the rounded spine and its bands
    const N = 14, bound = m('tome', HIDE.madder.map((v) => v * 1.3)); k.sheet(LEVELS.map((v) => Array.from({ length: N + 1 }, (_, j) => { const t = (j / N - 0.5) * PI, b = band(v) * 0.11, r = 0.72 + b; return B(sin(t) * (0.78 + b), (1 - v) * HIGH, -0.3 - cos(t) * r); })), bound, { flip: true, uv: (i, j) => [0.5 + (j / N) * 0.25, LEVELS[i]], tone: (v) => 0.86 + 0.34 * band(v) }); for (const h of [0.02, HIGH - 0.02]) { const L = Array.from({ length: N + 1 }, (_, j) => { const t = (j / N - 0.5) * PI; return B(sin(t) * 0.78, h, -0.3 - cos(t) * 0.7); }); face(k, L, h > 1 ? up : up.map((v) => -v), m('leather', 'recess'), 0.6); rope(k, Array.from({ length: 9 }, (_, j) => { const t = (j / 8 - 0.5) * PI; return B(sin(t) * 0.55, h, 0.1 - cos(t) * 0.4); }), 0.1, FLAX, { n: 6 }); }
    /* the leaves: gathering on gathering, each cut a little differently */
    const lv = m('leaves', LEAF), Q = 10, uAt = (j, e) => 0.1 + (e - 0.1) * (j / Q) ** 1.5, L = 11, end = (s, i) => 5.86 - 0.72 * (i / L) ** 1.2 - 0.07 * pick(i, s, 3), foot = (s, i) => 0.24 + 0.09 * pick(i, s, 7), head = (s, i) => HIGH - 0.26 - 0.1 * pick(i, s, 9);
    const nAt = (u, f) => board(u) + 0.02 + thick(u) * f;
    for (const s of sides) for (let i = 0; i < L; i++) {
      const f0 = i / L, f1 = (i + 1) / L, e = end(s, i), h0 = foot(s, i), h1 = head(s, i), P = (j, h, f) => { const u = uAt(j, e); return B(s * u, h, nAt(u, f)); }, row = (h, f) => Array.from({ length: Q + 1 }, (_, j) => P(j, h, f)), t = () => 0.82 + 0.34 * pick(i, s);
      const V = (f) => f * FAT, uv = (h) => (a, j) => [uAt(j, e) + h, a ? V(f1) : V(f0)]; k.sheet([row(h1, f0), row(h1, f1)], lv, { flip: s < 0, uv: uv(0), tone: t }); k.sheet([row(h0, f0), row(h0, f1)], lv, { flip: s > 0, uv: uv(3), tone: () => t() * 0.8 });
      const M = 6, edge = (f, o) => Array.from({ length: M + 1 }, (_, j) => B(s * (e - o + 0.02 * sin(j * 2 + i)), h0 + ((h1 - h0) * j) / M, nAt(e - o, f))); k.sheet([edge(f0, 0), edge(f1, 0)], lv, { flip: s < 0, uv: (a, j) => [(j / M) * HIGH, a ? V(f1) : V(f0)], tone: t }); k.sheet([edge(f1, 0), edge(f1, 1.1)], m('paper', 'cream'), { flip: s > 0, tone: t });
    }
    // the two pages that lie open, and the ones just under them
    const skin = (s, o, e, ink, tone, curl, X = 14, Y = 18) => Array.from({ length: Y + 1 }, (_, i) => Array.from({ length: X + 1 }, (_, j) => { const v = i / Y, w = (j / X) ** 1.25, u = 0.07 + (e - 0.07) * w, lift = o + 0.3 * max(0, w - 0.8) ** 2 * 25 * (0.3 + 0.35 * sin(v * 5 + s)) * 0.5 + 0.035 * sin(v * 9 + w * 6 + s) * w, q = curl ? max(0, w + (1 - v) - 1.7) : 0; return B(s * (u - 2.2 * q * q * 3), HIGH - 0.34 - v * (HIGH - 0.72) - 3 * q * q * 1.6, nAt(u, 1) + lift + 3.4 * q * (1 - 0.9 * q)); }));
    for (const s of sides) { const e = end(s, L) - 0.06; k.sheet(skin(s, 0.03, e + 0.05, 0, 1, false), m('paper', 'paper'), { flip: s < 0, both: false }); const rows = skin(s, 0.085, e, 0, 1, s > 0); k.sheet(rows, m('folio', PAGE), { flip: s < 0, uv: (i, j) => { const w = (j / 14) ** 1.25; return [s < 0 ? 0.499 - w * 0.498 : 0.501 + w * 0.498, 0.001 + (i / 18) * 0.998]; } }); }
    // one leaf that will not lie down: it lifts and settles, always about the fold
    const e = end(1, L) - 0.2, hinge = B(0.07, 0, nAt(0.07, 1)), ax = new T.Vector3(...unit(sub(B(0.07, 1, 0), B(0.07, 0, 0)))), O = new T.Vector3(...hinge); moving(k, () => { const rows = skin(1, 0.14, e, 0, 1, true).map((r, i) => r.map((q, j) => add(q, F.dir(0, st, ct), 0.5 * (j / 14) ** 2 * sin((i / 18) * PI * 0.8 + 0.3)))); k.sheet(rows, m('folio', PAGE), { flip: false, uv: (i, j) => [0.501 + (j / 14) ** 1.25 * 0.498, 0.001 + (i / 18) * 0.998] }); }, (g, t) => { const q = 0.5 + 0.5 * sin(t * 0.43) * cos(t * 0.17), r = -(0.004 + 0.16 * q * q); g.quaternion.setFromAxisAngle(ax, r); g.position.copy(O).applyQuaternion(g.quaternion).negate().add(O); });
    /* the cradle */
    const X = [1.42, 3.95]; for (const s of sides) for (const [i, x] of X.entries()) {
      const u = s * x, b = board(x) - 0.36 - 0.24, w = i ? 0.5 : 0.4, f = nAt(x, 1), lip = i ? 0.8 : 0.3, y = REST - 0.36, J = (h, n) => loc(u, h, n);
      F.beam([J(lip, f + 0.42), J(lip * 0.4, f + 0.44), J(-0.22, f + 0.3), J(-0.36, f * 0.55), J(-0.34, 0), J(-0.2, b + 0.02), J(0.4, b - 0.06), J(3.2, b - 0.06), J(6.5, b - 0.06), J(i ? 10.2 : 9.4, b - 0.05)], 0.36, w, STEEL, [1, 0, 0]); F.box(u, loc(u, 0, b)[2] - 0.05, w + 0.16, 0.6, 2.3, 0.16, IRON);
      const zf = i ? 1.95 : 1.6; F.beam([J(-0.3, f * 0.62), [u, y - 0.55, OUT + f * 0.36], [u, y - 1.0, zf - 0.42], [u, 2.46, zf + 0.1]], 0.42, w, STEEL, [1, 0, 0]); F.box(u, zf, w + 0.3, 0.9, 2.36, 0.14, IRON); // its front foot
      F.beam([J(7.2, b - 0.2), [u, 6.0, -2.75], [u, 3.6, -2.42], [u, 2.44, -2.25]], 0.34, w * 0.8, STEEL, [1, 0, 0]); F.box(u, -2.2, w + 0.3, 0.8, 2.36, 0.14, IRON); F.beam([[u, 3.0, zf - 0.2], [u, 4.3, 0.1], [u, 5.1, -2.5]], 0.2, w * 0.5, IRON, [1, 0, 0]);
      for (const z of [zf - 0.25, zf + 0.25, -2.4, -2.0]) F.rivet([u + (w / 2 + 0.08) * s * 0.6, 2.5, z], [0, 1, 0], 0.06, STEEL); for (const h of [2.2, 5.4, 9.2]) { const q = J(h, b - 0.25); F.rivet(q, [0, -st, -ct], 0.09, OLD); }
    }
    for (const h of [3.35, 8.55]) { // two straps across the back, their clamps over the fore-edge, an eye on each for the tackle
      const L = [[-WIDE - 0.12, 0], [-4, 0], [-1.05, 0], [-0.86, -0.42], [-0.45, -0.8], [0, -0.92], [0.45, -0.8], [0.86, -0.42], [1.05, 0], [4, 0], [WIDE + 0.12, 0]].map(([u, n]) => loc(u, h, (abs(u) > 0.9 ? board(u) - 0.52 : -0.3) + n)); F.beam(L, 0.2, 0.52, STEEL, up); F.beam(L.map(([x, y, z]) => [x, y - 0.04, z - 0.07]), 0.14, 0.2, IRON, up);
      for (const s of sides) { const u = WIDE + 0.2, b = board(WIDE), f = 1.0; F.beam([loc(s * u, h, b - 0.6), loc(s * u, h, b + 0.2), loc(s * u, h, b + f), loc(s * (u - 0.35), h, b + f + 0.16), loc(s * (u - 0.95), h, b + f + 0.12)], 0.2, 0.5, STEEL, up); const c = loc(s * (u + 0.42), h, b + 0.1), z = 0.12; k.prism(...[-z, z].map((n) => [[-0.42, -0.3], [0.2, -0.24], [0.4, 0], [0.2, 0.24], [-0.42, 0.3]].map(([x, y]) => F.P(c[0] + s * x, c[1] + y * ct + n * st, c[2] - y * st + n * ct))), STEEL); pin(k, F.P(c[0] + s * 0.12, c[1], c[2] + 0.17), F.P(c[0] + s * 0.12, c[1], c[2] - 0.17), 0.11, IRON, 10); for (const x of [-0.24, 0.24]) { const q = loc(s * (u + 0.1), h + x * 0.6, b + 0.5); F.rivet(q, [s, 0, 0], 0.07, OLD); } }
    }
    /* the shaft behind it, geared to the towers */
    pin(k, F.P(-7.0, 3.35, -1.35), F.P(7.0, 3.35, -1.35), 0.2, IRON, 14); for (const s of sides) for (const x of [1.42, 3.95]) k.spindle(F.P(s * x - 0.36, 3.35, -1.35), F.P(s * x + 0.36, 3.35, -1.35), [[0, 0], [0.36, 0], [0.4, 0.2], [0.4, 0.8], [0.36, 1], [0, 1]], STEEL, { n: 14 });
    motion(k, F.q(0, -1.35), 3.35, -E, 'spin', 0.19, () => { for (const x of [-2.6, 2.6]) cog(k, F.P(x, 3.35, -1.35), F.dir(1, 0, 0), 0.8, 20, 0.2, BRASS, { spokes: 5 }); });
    /* two towers of wheels that turn the leaves */
    for (const s of sides) {
      const x = s * 7.62, base = 2.38; for (const e of sides) { F.box(x + e * 1.02, 0, 0.2, 1.36, base, 7.9, STEEL); for (const f of sides) F.box(x + e * 1.02, f * 0.62, 0.3, 0.16, base, 7.95, S.cap); F.box(x + e * 1.02, 0, 0.5, 1.7, base, 0.2, IRON); F.box(x + e * 1.02, 0, 0.32, 1.5, base + 7.9, 0.14, OLD); for (let i = 0; i < 6; i++) F.rivet([x + e * 1.13, base + 0.8 + i * 1.25, 0], [e, 0, 0], 0.06, OLD); }
      F.box(x, -0.66, 1.9, 0.12, base + 0.9, 6.7, m('walnut', 'oak')); F.box(x, -0.7, 1.3, 0.1, base + 7.4, 0.62, m('walnut', 'oak')); pin(k, F.P(x, base + 1.1, -0.86), F.P(x, base + 7.0, -0.86), 0.035, m('cord', FLAX), 5);
      let y = base + 1.08, o = 0, was = null; const W = [[0.8, 0, 16], [0.6, 0.26, 12], [0.75, -0.2, 15], [0.55, 0.22, 11], [0.75, -0.06, 15]]; W.forEach(([r, dx, n], i) => {
        if (was) { const D = r + was.r, X = dx - was.dx; y += sqrt(D * D - X * X); const t = Math.atan2(-X, sqrt(D * D - X * X)); o = meshed(was.o, was.n, t, n); } const here = { r, dx, n, o, y }, c = F.P(x + dx, y, i % 2 ? 0.2 : 0.2), v = (0.19 * 0.8 * (i % 2 ? -1 : 1) * s) / r;
        motion(k, F.q(x + dx, 0.2), y, 0, 'spin', v, () => cog(k, c, F.dir(0, 0, 1), r, n, 0.22, i % 2 ? OLD : BRASS, { off: o, spokes: i === 0 ? 0 : 5 + (i % 2), solid: i === 0 })); pin(k, F.P(x + dx, y, -0.6), F.P(x + dx, y, 0.52), 0.1, IRON, 10); if (!i) F.box(x, 0.5, 0.9, 0.2, y - 1.05, 1.05, IRON); else F.bar([x - 1, y, 0.46], [x + 1, y, 0.46], 0.1, 0.1, STEEL); was = here;
      });
      for (const [Y, r] of [[base + 1.08, 0.92], [base + 6.2, 0.78]]) for (const e of sides) k.spindle(F.P(x + e * 1.12, Y, 0), F.P(x + e * 1.36, Y, 0), [[0, 0], [r, 0], [r, 0.5], [r * 0.93, 0.62], [r * 0.86, 0.56], [r * 0.3, 0.56], [r * 0.26, 0.95], [r * 0.12, 1], [0, 1]], BRASS, { n: 28 });
    }
    /* one heavy red cord, three strands laid one over another */
    const line = []; for (let i = 0; i <= 118; i++) { const h = HIGH + 0.25 - (i / 118) * (HIGH + 0.85); line.push(h); } const top = [[0, HIGH - 0.4, -0.55], [0, HIGH + 0.18, -0.3], [0, HIGH + 0.3, 0.12]]; const base3 = (h) => (h > HIGH ? 0.24 : h > 0.2 ? 0.34 + 0.04 * sin(h) : 0.34 + 0.12 * (0.2 - h)); for (let s = 0; s < 3; s++) rope(k, line.map((h, i) => { const t = (i / 118) * 31 + (s * TAU) / 3, y = h < 0.1 ? loc(0, 0.1, base3(h)) : null, w = 0.16; return y ? F.P(y[0] + sin(t) * w, y[1] - (0.1 - h), y[2] + sin(t * 2) * 0.08) : B(sin(t) * w, h, base3(h) + sin(t * 2) * 0.085); }), 0.118, CORD, { n: 6, lay: 2 }); rope(k, top.map((v) => B(...v)), 0.2, CORD, { n: 8 });
    const tip = loc(0, 0.1, 0.55), Y = tip[1] - 0.72; k.spindle(F.P(tip[0], Y + 0.42, tip[2]), F.P(tip[0], Y - 0.12, tip[2]), [[0.12, 0], [0.26, 0.2], [0.3, 0.45], [0.22, 0.7], [0.25, 0.78], [0.25, 0.9], [0.2, 1]], m('cord', CORD), { n: 12 }); for (let i = 0; i < 26; i++) { const t = i * 2.4, r = 0.03 + 0.036 * sqrt(i), l = 0.85 + 0.25 * pick(i, 4); k.tube([F.P(tip[0] + cos(t) * r, Y - 0.08, tip[2] + sin(t) * r), F.P(tip[0] + cos(t) * r * 1.7, Y - 0.1 - l * 0.5, tip[2] + sin(t) * r * 1.7), F.P(tip[0] + cos(t) * r * 1.9, Y - 0.1 - l, tip[2] + sin(t) * r * 1.9)], 0.03, m('cord', CORD), { n: 4 }); }
  });
  // candles on the platform, and what has fallen off the book
  for (const s of sides) { tapers(k, at(p, 0, s * 5.35, 2.35), s, 2.37, 6, 0.95, 3 + s); tapers(k, at(p, 0, s * 8.6, 1.5), s, 2.37, 4, 0.8, 9 + s); }
}
void tan; void cross;
