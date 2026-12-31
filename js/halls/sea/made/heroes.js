// The carved and gilded things of the fleet, and the fences and broken walls along the edges of the pans.
import { TAU } from '../../../gfx.js';
import { angle, at, len, lerp, rad } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { add, cross, mix3, pick, sub, unit } from './bench.js';
import { INK } from './materials.js';
import { B, Ch, F, OLD, ROPE, St, W, curve, pearl, place, shade } from './parts.js';
import { drift } from './shore.js';

const { sin, cos, max, min, abs, floor, hypot, round, PI } = Math;
const GOLD = B(), DULL = B('aged');
// a body bent through points: [x, y, z, half its width, half its height]
export function body(k, P, c, { n = 14, per = 5, tone, ridge = 0, side } = {}) { const Q = curve(P, per), m = Q.length, rows = Q.map((p, i) => { const d = unit(sub(Q[min(m - 1, i + 1)].slice(0, 3), Q[max(0, i - 1)].slice(0, 3))), s = side ?? unit(cross([0, 1, 0], d)), u = cross(d, s); return Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, r = 1 + ridge * max(0, cos(t - PI / 2)) ** 6, a = cos(t) * p[3], b = sin(t) * p[4] * r; return [0, 1, 2].map((q) => p[q] + s[q] * a + u[q] * b); }); }); k.sheet(rows, c, { around: true, along: true, tone }); return Q; }
const inlay = (t, v) => 0.62 + 0.5 * abs(sin(v * TAU * 2)) * (0.8 + 0.2 * sin(t * 60));

// A serpent with the head of a horse: arched neck, mane in curling locks, fins, and a coil that breaks the water behind it
WORKS.seaHorse = (k, p, a, s) => {
  const P0 = place(k, p, a), P = (u, y, v = 0) => P0(u * s, y * s, v * s), side = [-sin(a), 0, cos(a)], b = (L, c, o) => body(k, L.map(([u, y, v, w, h]) => [...P(u, y, v), w * s, h * s]), c, { side, ...o });
  b([[-4.4, -1.2, 0, 0.9, 0.9], [-3.3, 0.4, 0, 1, 1.1], [-2.4, 2.1, 0, 0.92, 1.1], [-2.0, 3.8, 0, 0.8, 1], [-1.5, 5.2, 0, 0.66, 0.85], [-0.6, 6.05, 0, 0.55, 0.72], [0.25, 5.9, 0, 0.5, 0.62]], GOLD, { n: 18, tone: (t, v) => inlay(t, v) });
  b([[-0.5, 6.15, 0, 0.42, 0.45], [0.35, 5.95, 0, 0.5, 0.62], [1.1, 5.35, 0, 0.42, 0.5], [1.85, 4.65, 0, 0.3, 0.36], [2.3, 4.3, 0, 0.32, 0.3], [2.48, 4.12, 0, 0.12, 0.12]], GOLD, { n: 16 }); b([[0.3, 5.3, 0, 0.26, 0.24], [1.0, 4.65, 0, 0.24, 0.2], [1.7, 4.1, 0, 0.2, 0.16], [2.0, 3.95, 0, 0.06, 0.06]], DULL);
  for (let i = 0; i < 9; i++) { const t = i / 8, u = -3.7 + 3.4 * t - 0.5 * sin(t * PI), y = 1.4 + 5.2 * Math.sqrt(t) * (1 - 0.12 * t); b([[u + 0.3, y, 0, 0.2, 0.34], [u - 0.45, y + 0.5, 0.15 * (i % 2 ? 1 : -1), 0.18, 0.32], [u - 1.1, y + 0.35, 0.3 * (i % 2 ? 1 : -1), 0.12, 0.22], [u - 1.35, y - 0.15, 0.3 * (i % 2 ? 1 : -1), 0.04, 0.06]], i % 2 ? DULL : GOLD, { n: 9, per: 4 }); } // the mane
  for (const v of [-1, 1]) { pearl(k, P(0.62, 5.72, 0.42 * v), 0.13 * s, F('black')); b([[-0.35, 6.4, 0.25 * v, 0.1, 0.16], [-0.5, 7.0, 0.36 * v, 0.1, 0.14], [-0.42, 7.5, 0.4 * v, 0.02, 0.03]], GOLD, { n: 8 }); for (let i = 0; i < 6; i++) { const t = -0.3 + i * 0.32; k.beam([P(-2.7, 1.6, 0.8 * v), P(-2.7 - 1.7 * cos(t) - 0.4, 1.6 + 2 * sin(t), (1.2 + 0.7 * cos(t * 2)) * v)], 0.34 * s, 0.08 * s, i % 2 ? GOLD : DULL, { up: side, taper: (q) => 1 - 0.6 * q }); } } // ears, eyes, fins
  for (const [u, h, r] of [[-6.6, 1.5, 0.75], [-9.3, 0.9, 0.5]]) body(k, Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * PI; return [...P(u + 1.35 * cos(t), -0.7 + h * 1.3 * sin(t), 0.3 * sin(i)), r * s, r * s]; }), GOLD, { side, tone: inlay, per: 3 }); k.tube(curve([P(0.9, 5.95, 0.5), P(0.2, 5.0, 0.62), P(-0.9, 4.9, 0.8), P(-1.6, 4.4, 0.85)], 4), 0.05 * s, F('rust'), { n: 5 });
  (k.c.wet ??= []).push([...p, 6 * s]);
};
// A winged lady from under a bowsprit, up to her waist in the salt
WORKS.wingedBust = (k, p, a, s) => {
  const P0 = place(k, p, a), P = (u, y, v = 0) => P0(u * s, y * s, v * s), side = [cos(a), 0, sin(a)], b = (L, c, o) => body(k, L.map(([u, y, v, w, h]) => [...P(u, y, v), w * s, h * s]), c, { side, n: 18, ...o });
  b([[0, -0.8, -0.2, 2.2, 1.9], [0, 0.4, -0.1, 1.75, 1.5], [0, 1.6, 0, 1.05, 0.85], [0, 2.6, 0.12, 1.05, 0.82], [0, 3.35, 0.22, 1.18, 0.85], [0, 3.9, 0.1, 1.0, 0.62], [0, 4.25, 0, 0.42, 0.4], [0, 4.7, 0.05, 0.36, 0.36]], GOLD, { tone: (t, v) => (t < 0.45 ? 0.55 + 0.6 * abs(sin(v * TAU * 7)) : 1) }); // the folds of her dress
  b([[0, 4.5, 0.1, 0.2, 0.2], [0, 4.75, 0.14, 0.5, 0.52], [0, 5.25, 0.1, 0.58, 0.64], [0, 5.75, 0, 0.5, 0.56], [0, 6.05, -0.05, 0.1, 0.1]], GOLD); b([[0, 5.05, 0.6, 0.02, 0.02], [0, 5.2, 0.72, 0.08, 0.09], [0, 5.42, 0.62, 0.05, 0.05]], GOLD, { n: 7, per: 3 });
  for (const v of [-1, 1]) {
    b([[0.45 * v, 3.35, 0.72, 0.05, 0.05], [0.45 * v, 3.2, 0.85, 0.34, 0.3], [0.45 * v, 2.85, 0.75, 0.3, 0.26], [0.45 * v, 2.6, 0.6, 0.05, 0.05]], GOLD, { n: 10, per: 3 }); b([[0.95 * v, 3.75, 0.05, 0.34, 0.34], [1.5 * v, 3.0, 0.35, 0.28, 0.28], [1.45 * v, 2.25, 0.95, 0.22, 0.22], [0.7 * v, 2.35, 1.35, 0.17, 0.17], [0.25 * v, 2.6, 1.4, 0.13, 0.13]], GOLD, { side: undefined, n: 10 });
    for (let j = 0; j < 7; j++) b([[0.2 * v, 5.9 - j * 0.08, -0.3, 0.16, 0.18], [(0.55 + 0.05 * j) * v, 5.4 - j * 0.12, -0.4, 0.17, 0.2], [(0.7 + 0.12 * sin(j * 2)) * v, 4.5 - j * 0.2, -0.55, 0.14, 0.18], [(0.95 + 0.2 * sin(j * 3)) * v, 3.7 - j * 0.22, -0.6, 0.04, 0.05]], j % 2 ? DULL : GOLD, { n: 7, per: 4 }); // hair
    b([[0.5 * v, 3.5, -0.6, 0.3, 0.35], [2.0 * v, 5.0, -0.95, 0.34, 0.4], [3.9 * v, 6.1, -1.15, 0.26, 0.32], [5.6 * v, 6.3, -1.2, 0.1, 0.12]], GOLD, { side: undefined, n: 10 }); for (const [n0, l0, c, o] of [[13, 3.2, GOLD, 0], [11, 1.9, DULL, 0.13], [9, 1.05, GOLD, 0.24]]) for (let i = 0; i < n0; i++) { const t = i / (n0 - 1), r = mix3([0.7, 3.8, 0], [5.6, 6.3, 0], t), y = r[1] + 0.55 * sin(t * PI), l = l0 * (1.05 - 0.35 * abs(t - 0.45)), f = -1.35 + 1.05 * t, e = [r[0] + cos(f) * l, y + sin(f) * l]; k.beam(curve([P(r[0] * v, y, -1 + o), P(((r[0] + e[0]) / 2 + 0.08) * v, (y + e[1]) / 2, -0.94 + o), P(e[0] * v, e[1], -1.1 + o)], 3), 0.09 * s, 0.5 * s, shade(c, 0.8 + 0.4 * pick(i, l0)), { up: [cos(a) * v, 0.25, sin(a) * v], taper: (q) => 0.75 + 0.5 * sin(q * PI) - 0.5 * q * q }); } // feathers, in three rows
  }
  k.tube(Array.from({ length: 30 }, (_, i) => P(1.15 * cos((i / 30) * TAU), 5.6 + 1.15 * sin((i / 30) * TAU), -0.55)), 0.075 * s, GOLD, { n: 7, closed: true }); for (let i = 0; i < 16; i++) { const t = (i / 16) * TAU; k.beam([P(1.2 * cos(t), 5.6 + 1.2 * sin(t), -0.55), P(1.55 * cos(t), 5.6 + 1.55 * sin(t), -0.55)], 0.1 * s, 0.1 * s, GOLD, { up: [-sin(a), 0, cos(a)], taper: (q) => 1 - 0.8 * q }); }
  k.lump(P(0, 0, 0), [2.9 * s, 0.7 * s, 2.5 * s], 7, Ch('pale'), { detail: 6, base: -0.3 });
};

/* ---------- along the edges of a pan ---------- */
// A run of broken fence from p to q, just outside the floor. n: the way out
export function fence(k, p, q, seed = 0) {
  const L = len(p, q), n = max(1, round(L / 2.5)), a = angle(p, q), on = (t) => lerp(p, q, t); let last; for (let i = 0; i <= n; i++) { const r = pick(i, seed, 1), c = on(i / n), h = 0.75 + 0.55 * r, lean = (pick(i, seed, 2) - 0.5) * 0.22; if (r < 0.08) { last = null; continue; } const w = 0.13 + 0.05 * pick(i, seed, 3), foot = [-1, 1, 1, -1].map((u, j) => { const [x, z] = at(c, a, u * w, (j < 2 ? -1 : 1) * w); return [x, k.y - 0.6, z]; }), top = foot.map(([x, , z], j) => [x + lean, k.y + h + 0.06 * (j % 2), z + lean * 0.5]); k.prism(foot, top, shade(W('timber'), 0.8 + 0.5 * r), { b: 0.03 });
    if (last) for (const [f, th] of [[0.82, 0.2], [0.5, 0.17], [0.22, 0.17]]) { const m = pick(i, f, seed); if (m < 0.22) continue; const cut = m < 0.4 ? 0.45 + 0.3 * r : 1.06, drop = m < 0.4 ? -0.3 : 0, y = (e, H) => k.y + H * f + (pick(e, f, seed) - 0.5) * 0.12, A = [last[0], y(i, last[2]), last[1]], Z = [c[0], y(i + 9, h) + drop, c[1]], s = [-sin(a) * 0.19, 0, cos(a) * 0.19], o = pick(i, f) < 0.5 ? 1 : -1; k.beam([-0.05, 0.5 * cut, cut].map((t) => add(mix3(A, Z, t), s, o)), 0.075, th, shade(W(m > 0.7 ? 'oak' : 'timber'), 0.75 + 0.5 * m)); } last = [...c, h]; }
}
// A low wall of rough stones, half fallen
export function rubble(k, p, q, seed = 0, high = 0.9) { const L = len(p, q), a = angle(p, q); for (let c = 0; c < 4; c++) { let x = pick(c, seed) * 0.3; for (let i = 0; x < L; i++) { const w = 0.45 + 0.55 * pick(i, c, seed), t = (x + w / 2) / L, top = high * (0.45 + 0.75 * drift(t * L * 0.32, seed, 6)) * sin(PI * min(1, max(0, t))) ** 0.35, y = c * 0.27; if (y < top) { const o = at(lerp(p, q, t), a, 0, 0.05 * (pick(i, c) - 0.5)), loose = y + 0.3 > top ? 0.35 : 0.08; k.box(o, w - 0.03, 0.62 - c * 0.05 + 0.1 * pick(c, i), y - 0.06, 0.26 + 0.03 * pick(i, seed), shade(pick(i, c, 4) < 0.35 ? Ch('pale') : St('stone'), 0.8 + 0.4 * pick(i, c, 5)), a + (pick(i, c, 6) - 0.5) * loose); } x += w; } } for (let i = 0; i < L * 0.9; i++) { const o = at(lerp(p, q, pick(i, seed, 7)), a, 0, (pick(i, seed, 8) - 0.4) * 1.5), r = 0.1 + 0.2 * pick(i, seed, 9); if (!k.c.lay.shapeOf(...o)) k.lump([o[0], k.y - 0.05, o[1]], [r * 1.3, r, r], i, i % 2 ? St('stone') : Ch('pale'), { detail: 2, a: i }); } }
void OLD; void ROPE; void INK; void floor; void hypot; void rad;
