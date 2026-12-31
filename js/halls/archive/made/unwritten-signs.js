// Three Signs: the lectern that stands three times over, each with another sign on it; the letters of the gallery, with one place empty;
// the slots in the floor. After plans/09-archive-of-names/three-signs, sheet 04.
import { INK } from './materials.js';
import { pick } from './bench.js';
import { KIT, chamfer, cluster } from './kit.js';
import { at, motion, sides, E } from '../craft.js';
import { SIGNS, frame, shade, slot } from './unwritten-stuff.js';

const { sin, cos, max, min, abs, round, floor, PI } = Math;
const WOOD = ['walnut', [0.36, 0.215, 0.135]], EDGE = ['walnut', [0.27, 0.158, 0.1]], IRON = ['iron', [0.17, 0.165, 0.16]], BRASS = ['brass', [0.95, 0.65, 0.27]], STEP = ['stone', [0.4, 0.38, 0.345]], RED = ['lacquer', INK.red], PAGE = ['unwritten-signs', [0.82, 0.78, 0.7]], CARD = ['unwritten-signs', [0.98, 0.95, 0.86]], WHITE = ['unwritten-signs', [1.2, 1.2, 1.19]];

// A block in any frame M(u, v, n) with its outer edges cut: lo and hi are its corners. b: how much is cut off round its face
export function block(k, M, [u0, v0, n0], [u1, v1, n1], c, { b = 0.02, tone = 1, back = true } = {}) {
  const P = (f, n) => [M(u0 + f, v0 + f, n), M(u1 - f, v0 + f, n), M(u1 - f, v1 - f, n), M(u0 + f, v1 - f, n)], A = P(0, n0), B = P(0, n1 - b), D = P(b, n1);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.polygon([A[i], A[j], B[j], B[i]], c, tone * 0.92); k.polygon([B[i], B[j], D[j], D[i]], c, tone * 1.32); } k.polygon(D, c, tone); if (back) k.polygon(A.slice().reverse(), c, tone * 0.8);
}
// a stone step laid in blocks: w by d, its top left to the caller
function step(k, p, a, w, d, y, h, seed) {
  const row = (q, b, l, deep) => { const n = max(2, round(l / 1.05)); let x = -l / 2; for (let i = 0; i < n; i++) { const s = i === n - 1 ? l / 2 - x : (l / n) * (0.86 + 0.28 * pick(i, seed, l)), t = 0.86 + 0.28 * pick(seed, i, deep), c = at(q, b, x + s / 2, 0.012 * pick(i, seed)); k.slab(chamfer(c, s - 0.016, deep, b, 0.03), y, h - 0.012 * pick(seed, i, 3), [STEP[0], STEP[1].map((v) => v * t)]); x += s; } }, D = 0.5;
  for (const s of sides) { row(at(p, a, 0, s * (d - D) / 2), a, w, D); row(at(p, a, s * (w - D) / 2), a + E, d - 2 * D, D); }
}
// type: 'register', 'card' or 'book'. count: candles on the lowest step
export function lectern(k, p, a, type, count) {
  const body = () => {
    const F = frame(k, p, a), A = (x, z) => at(p, a, x, z), top = 0.78; k.box(p, 5.4, 4.4, 0, 0.22, STEP, a);
    step(k, p, a, 5.96, 4.96, 0, 0.28, 1); step(k, p, a, 5.14, 4.14, 0.26, 0.27, 2); step(k, p, a, 4.32, 3.32, 0.5, 0.28, 3); k.box(p, 4.0, 3.0, 0.4, top - 0.4 - 0.012, STEP, a);
    for (const [w, d, y] of [[4.84, 3.84, 0.528]]) for (const s of sides) { k.box(A(0, s * d / 2), w + 0.05, 0.05, y, 0.012, RED, a); k.box(A(s * w / 2, 0), 0.05, d - 0.05, y, 0.012, RED, a); }
    // two trestles: a shod foot, a post strapped to it, an arm across, a sloping rest for the board
    const th = 35 * PI / 180, yc = 3.5, B = (u, v, n) => F(u, yc + v * sin(th) + n * cos(th), -v * cos(th) + n * sin(th));
    for (const s of sides) {
      const x = s * 1.42, S = (z, y, n) => F(x + n, y, z);
      k.bar3(F(x, top + 0.17, -1.42), F(x, top + 0.17, 1.42), 0.4, 0.34, EDGE); for (const e of sides) { k.box(A(x, e * 1.36), 0.46, 0.3, top, 0.4, BRASS, a); k.rivet(F(x + s * 0.23, top + 0.22, e * 1.36), [cos(a) * s, 0, sin(a) * s], 0.045, IRON); }
      k.bar3(F(x, top + 0.3, 0), F(x, yc - 0.34, 0), 0.42, 0.36, WOOD); k.bar3(F(x, 2.42, -1.12), F(x, 2.42, 0.86), 0.3, 0.26, EDGE); k.bar3(B(x, -1.42, -0.29), B(x, 1.42, -0.29), 0.34, 0.24, EDGE);
      for (const f of sides) { const X = x + f * 0.215; k.bar3(F(X, top + 0.36, 0), F(X, top + 1.02, 0), 0.05, 0.17, IRON); k.bar3(F(X, yc - 1.06, 0), F(X, yc - 0.3, 0), 0.05, 0.17, IRON); for (const y of [top + 0.46, top + 0.9, yc - 0.94, yc - 0.6]) k.rivet(F(X + f * 0.025, y, 0), [cos(a) * f, 0, sin(a) * f], 0.042, BRASS); }
      k.box(A(x, 0), 0.5, 0.44, 1.93, 0.1, BRASS, a); k.rivet(F(x + s * 0.21, 2.42, 0), [cos(a) * s, 0, sin(a) * s], 0.09, BRASS);
      // scrolls of black iron: a quarter round that curls up at both ends
      const scroll = (o, r, q0, q1, m = 1) => { const P = []; for (let i = 0; i <= 12; i++) { const t = q0 + ((q1 - q0) * i) / 12; P.push(S(o[0] + m * r * cos(t), o[1] + r * sin(t), 0)); } k.tube(P, (t) => 0.036 + 0.02 * sin(PI * t), IRON, { n: 7, cap: true }); for (const t of [q0, q1]) { const c = [o[0] + m * (r - 0.11) * cos(t), o[1] + (r - 0.11) * sin(t)]; k.tube(Array.from({ length: 11 }, (_, i) => { const u = t + (t === q0 ? -1 : 1) * (i / 10) * 4.6, R = 0.11 * (1 - i / 14); return S(c[0] + m * R * cos(u), c[1] + R * sin(u), 0); }), 0.028, IRON, { n: 6, cap: true }); } };
      scroll([1.06, 1.94], 0.86, PI * 1.02, PI * 1.5); scroll([-1.06, 1.94], 0.86, PI * 1.02, PI * 1.5, -1); scroll([-0.86, 1.62], 0.68, PI * 0.5, 0.02); scroll([-0.95, 3.3], 0.72, PI * 1.98, PI * 1.55);
    }
    k.bar3(F(-1.42, 1.2, 0), F(1.42, 1.2, 0), 0.16, 0.26, EDGE); k.bar3(F(-1.42, 2.44, 0.02), F(1.42, 2.44, 0.02), 0.16, 0.3, WOOD);
    for (const s of sides) k.tube(Array.from({ length: 10 }, (_, i) => { const t = (i / 9) * (PI / 2); return F(s * (1.2 - 0.6 * sin(t)), 1.68 + 0.6 * (1 - cos(t)), 0.02); }), 0.04, IRON, { n: 6, cap: true });
    // the board: five planks on two ledges, bound at its corners
    const w = 2.43, h = 1.66; for (let i = 0; i < 5; i++) { const v = -h + (i * 2 * h) / 5, c = 0.88 + 0.24 * pick(i, 7), e = 0.02 * (pick(i, 3) - 0.5); block(k, B, [-w + e, v + 0.004, -0.17], [w + e, v + (2 * h) / 5 - 0.004, 0], [WOOD[0], WOOD[1].map((q) => q * c)], { b: 0.014 }); }
    for (const s of sides) { block(k, B, [s * 1.98 - 0.12, -h + 0.1, -0.25], [s * 1.98 + 0.12, h - 0.1, -0.17], EDGE); for (const e of sides) { const U = (u, v, n) => B(s * (w - u), e * (h - v), n), flip = s * e < 0, q = (lo, hi) => { const M = flip ? (u, v, n) => U(v, u, n) : U; block(k, M, flip ? [lo[1], lo[0], lo[2]] : lo, flip ? [hi[1], hi[0], hi[2]] : hi, BRASS, { b: 0.012 }); }; q([-0.025, -0.025, -0.19], [0.46, 0.13, 0.03]); q([-0.025, 0.13, -0.19], [0.13, 0.4, 0.03]); for (const [u, v] of [[0.36, 0.05], [0.05, 0.3], [0.06, 0.06]]) k.rivet(U(u, v, 0.03), dirOf(B), 0.03, IRON); } }
    // the hinged strip that keeps a book from sliding: a plate, five knuckles and the lip, with two catches
    block(k, B, [-2.02, -h + 0.02, 0], [2.02, -h + 0.2, 0.035], BRASS, { b: 0.01 }); block(k, B, [-2.1, -h - 0.1, -0.05], [2.1, -h + 0.0, 0.3], BRASS, { b: 0.03 }); for (let i = 0; i < 7; i++) { const u = -1.86 + i * 0.62; k.spindle(B(u - 0.2, -h + 0.02, 0.06), B(u + 0.2, -h + 0.02, 0.06), [[0, 0], [0.055, 0], [0.055, 1], [0, 1]], i % 2 ? BRASS : ['brass', INK.bronze], { n: 9 }); k.rivet(B(u, -h + 0.14, 0.035), dirOf(B), 0.024, IRON); }
    for (const s of sides) block(k, B, [s * 1.2 - 0.13, -h - 0.17, -0.12], [s * 1.2 + 0.13, -h - 0.06, 0.2], ['brass', INK.bronze], { b: 0.02 });
    SIGN[type](k, B, h);
    for (const s of sides) { const b0 = B(s * 2.24, h, -0.08), c = [b0[0], b0[2]], y = b0[1] - k.y; k.bar3(b0, [b0[0], b0[1] + 0.12, b0[2]], 0.12, 0.12, IRON); const q = at(c, a, 0, -0.12); k.lathe(q, y + 0.1, [[0, 0], [0.07, 0], [0.2, 0.06], [0.22, 0.12], [0.17, 0.1], [0, 0.08]], BRASS, { n: 14 }); KIT.candle(k, q, y + 0.18, 0.42 + 0.14 * pick(s, a, 2), 0.075); }
  };
  if (k.part.id === 'lectern-octagon') k.hero('sign-lectern-' + type, -a, body); else body();
  for (let j = 0; j < count; j++) KIT.candle(k, at(p, a, (j - (count - 1) / 2) * 0.72 + 0.05 * sin(j * 7), 2.22), 0.27, 0.62 + 0.24 * pick(j, count), 0.13);
  if (type !== 'book') for (let i = 0; i < 5; i++) k.lying(at(p, a, 3.2 * (pick(i, a) - 0.5) * 1.9, 2.8 + 1.0 * pick(a, i)), pick(i, 4) * 6, 0.05, 0.5, type === 'card' ? 'blank' : 'struck', i); shade(k, p, a, 5.96, 4.96, 0.7, 0.6, 0.046);
}
const dirOf = (B) => { const o = B(0, 0, 0), q = B(0, 0, 1); return [0, 1, 2].map((i) => q[i] - o[i]); };
const uvOf = ([u0, v0, u1, v1]) => (s, t) => [u0 + (u1 - u0) * s, v0 + (v1 - v0) * t];
// one sheet on the board. x: its middle, w, h, y(s, t): how far it stands off
const laidOn = (k, B, x, v, w, h, box, off, c, turn = 0, n = 9) => { const U = uvOf(box); k.sheet(Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { const s = j / n, t = i / n, X = (s - 0.5) * w, Y = (0.5 - t) * h; return B(x + X * cos(turn) - Y * sin(turn), v + X * sin(turn) + Y * cos(turn), off(s, t)); })), c, { flip: false, uv: (i, j) => U(j / n, i / n) }); };
const SIGN = {
  register(k, B, h) { // an old ledger lies open, ten thick leaves to a side. The right-hand page has been torn across. A ribbon marks it
    const v = 0.13, H = 2.62, w = 1.96; block(k, B, [-2.06, v - H / 2 - 0.05, 0.01], [2.06, v + H / 2 + 0.05, 0.08], ['leather', INK.oxblood.map((q) => q * 1.5)], { b: 0.02 });
    const rise = (s, deep) => deep * (0.55 + 0.75 * sin(PI * min(1, 0.12 + s * 0.9)) ** 0.8) * (s < 0.06 ? s / 0.06 : 1); for (const e of sides) { for (let q = 0; q < 6; q++) { const d = 0.06 + 0.15 * (q / 5), W1 = w * (1 - 0.012 * (6 - q)) - 0.03 * pick(q, e), P = (s, t) => B(e * (0.02 + s * W1), v + (0.5 - t) * (H - 0.03 * pick(e, q)), 0.08 + rise(s, d)); if (q < 5) for (const t of [0, 1]) { const A = Array.from({ length: 9 }, (_, i) => [P(i / 8, t), B(e * (0.02 + (i / 8) * W1), v + (0.5 - t) * H, 0.085)]); k.sheet(A, ['paper', INK.cream.map((c) => c * (0.7 + 0.08 * q))], { both: true }); } if (q > 1 && q < 5) k.sheet([0, 1].map((t) => [P(1, t), P(0.94, t)]), ['paper', INK.cream.map((c) => c * (0.72 + 0.1 * (q % 2)))], { both: true }); if (q === 4) k.sheet(Array.from({ length: 9 }, (_, i) => [P(i / 8, 0), P(i / 8, 1)]), ['paper', INK.paper.map((c) => c * 0.7)], { both: true }); }
      laidOn(k, B, e * (0.02 + w / 2), v, w, H, e < 0 ? SIGNS.page : SIGNS.torn, (s, t) => 0.09 + rise(e < 0 ? 1 - s : s, 0.215) + (e > 0 ? 0.24 * max(0, s + t - 1.25) ** 1.5 : 0.1 * max(0, 0.5 - s - (1 - t)) ** 1.2), PAGE); }
    const R = (t) => B(0.22 + 0.08 * sin(t * 5), v + H / 2 - t * (H + 1.0), t < 0.72 ? 0.33 : 0.33 - (t - 0.72) * 1.9), N = 14; k.sheet(Array.from({ length: N + 1 }, (_, i) => [-0.07, 0.07].map((x) => { const q = R(i / N), z = B(0, 0, 0), z1 = B(1, 0, 0); return [0, 1, 2].map((m) => q[m] + (z1[m] - z[m]) * x); })), RED, { both: true });
  },
  card(k, B, h) { // one great index card out of its drawer, punched through to the dark board, under a brass clip. Its neighbours' tabs show above it
    void h; block(k, B, [-1.72, -1.36, 0], [1.72, 1.5, 0.035], ['leather', [0.03, 0.026, 0.026]], { b: 0.01 }); for (const [x, y, c] of [[-0.86, 0.2, [0.62, 0.13, 0.08]], [0.94, 0.24, [0.34, 0.42, 0.44]]]) { block(k, B, [x - 0.36, 1.0, 0.04], [x + 0.36, 1.42 + y, 0.06], ['paper', c], { b: 0.008 }); }
    laidOn(k, B, 0, 0.06, 3.3, 2.72, SIGNS.card, (s, t) => 0.085 + 0.16 * max(0, t + s - 1.55) ** 1.6 + 0.05 * sin(PI * t) * (0.5 - abs(s - 0.5)), CARD); block(k, B, [-0.62, 1.12, 0.05], [0.62, 1.52, 0.15], BRASS, { b: 0.03 }); block(k, B, [-0.5, 1.02, 0.1], [0.5, 1.14, 0.14], ['brass', INK.bronze], { b: 0.02 }); k.spindle(B(-0.66, 1.34, 0.19), B(0.66, 1.34, 0.19), [[0, 0], [0.07, 0], [0.07, 1], [0, 1]], ['brass', INK.bronze], { n: 10 }); for (const s of sides) k.tube([B(s * 0.3, 1.36, 0.16), B(s * 0.3, 1.62, 0.34), B(s * 0.16, 1.74, 0.36), B(0, 1.76, 0.36)], 0.03, BRASS, { n: 6 });
  },
  book(k, B, h) { // shut, thick and white: calf over boards, five cords, brass at the corners. There is nothing on it
    void h; const v = 0.04, H = 2.7, w = 1.72, t = 0.56, calf = ['paper', [1.02, 1.02, 1.0]]; block(k, B, [-w, v - H / 2, 0.0], [w, v + H / 2, 0.08], calf, { b: 0.03 }); for (let i = 0; i < 6; i++) { const e = 0.012 * (i % 2); block(k, B, [-w + 0.05, v - H / 2 + 0.07 + e, 0.08 + (i * (t - 0.16)) / 6], [w - 0.07 - e, v + H / 2 - 0.07 - e, 0.08 + ((i + 1) * (t - 0.16)) / 6 - 0.004], ['paper', [0.74, 0.735, 0.7]], { b: 0.004, back: false }); } block(k, B, [-w, v - H / 2, t - 0.08], [w, v + H / 2, t], calf, { b: 0.035 });
    const c = [B(-w + 0.1, v - H / 2 + 0.1, t + 0.004), B(w - 0.04, v - H / 2 + 0.04, t + 0.004), B(w - 0.04, v + H / 2 - 0.04, t + 0.004), B(-w + 0.1, v + H / 2 - 0.04, t + 0.004)]; k.card(c, SIGNS.cover, WHITE); const spine = Array.from({ length: 9 }, (_, i) => { const u = (i / 8) * PI; return [-1, 1].map((e) => B(-w + 0.02 - 0.17 * sin(u), v + (e * H) / 2, t / 2 - (cos(u) * t) / 2)); }); k.sheet(spine, calf, { both: true }); for (const e of sides) k.polygon(spine.map((r) => r[e < 0 ? 0 : 1]), calf); for (let i = 0; i < 5; i++) { const y = v + H * (i - 2) * 0.19; k.tube(Array.from({ length: 9 }, (_, j) => { const u = (j / 8) * PI; return B(-w + 0.02 - 0.18 * sin(u), y, t / 2 - (cos(u) * (t + 0.02)) / 2); }), 0.035, calf, { n: 6 }); block(k, B, [-w + 0.0, y - 0.03, t - 0.02], [-w + 0.3, y + 0.03, t + 0.016], calf, { b: 0.01 }); }
    for (const e of sides) { const y = v + e * (H / 2), q = e < 0 ? [y - 0.012, y + 0.34] : [y - 0.34, y + 0.012]; block(k, B, [w - 0.34, q[0], t - 0.1], [w + 0.014, q[1], t + 0.018], BRASS, { b: 0.02 }); }
    for (const e of sides) { block(k, B, [w - 0.3, v + e * 0.62 - 0.08, t], [w + 0.03, v + e * 0.62 + 0.08, t + 0.03], BRASS, { b: 0.012 }); block(k, B, [w - 0.02, v + e * 0.62 - 0.07, 0.04], [w + 0.03, v + e * 0.62 + 0.07, t + 0.03], BRASS, { b: 0.012 }); }
  },
};

/* ---------- letters ---------- */
// straight strokes [x0, y0, x1, y1], each a bar with a slab foot where it ends free
const CUT = { H: [[-0.32, 0, -0.32, 1], [0.32, 0, 0.32, 1], [-0.32, 0.5, 0.32, 0.5]], I: [[0, 0, 0, 1]], K: [[-0.28, 0, -0.28, 1], [-0.28, 0.4, 0.3, 1], [-0.1, 0.56, 0.34, 0]], L: [[-0.26, 0, -0.26, 1], [-0.26, 0.06, 0.32, 0.06]] }, FEET = { H: [[-0.32, 0], [-0.32, 1], [0.32, 0], [0.32, 1]], I: [[0, 0], [0, 1]], K: [[-0.28, 0], [-0.28, 1], [0.32, 1], [0.36, 0]], L: [[-0.26, 0], [-0.26, 1]] };
export function castLetter(k, p, a, y, s, ch, hook) {
  const F = frame(k, p, a), M = (u, v, n) => F(u * s, y + v * s, n), body = ['iron', [0.2, 0.185, 0.165]], face = ['brass', [1.5, 1.04, 0.46]];
  if (ch) {
    for (const [x0, y0, x1, y1] of CUT[ch]) { const l = Math.hypot(x1 - x0, y1 - y0), d = [(x1 - x0) / l, (y1 - y0) / l], G = (u, v, n) => M(x0 + d[0] * v + d[1] * u, y0 + d[1] * v - d[0] * u, n), thin = abs(d[1]) < 0.2 ? 0.055 : 0.085; block(k, G, [-thin, 0, -0.26], [thin, l, 0.26], body, { b: 0.05 }); block(k, G, [-thin + 0.026, 0.02, 0.24], [thin - 0.026, l - 0.02, 0.32], face, { b: 0.03, back: false }); }
    for (const [x, v] of FEET[ch]) { const q = v ? [0.93, 1] : [0, 0.07]; block(k, M, [x - 0.19, q[0], -0.27], [x + 0.19, q[1], 0.28], body, { b: 0.05 }); block(k, M, [x - 0.165, q[0] + 0.016, 0.26], [x + 0.165, q[1] - 0.016, 0.335], face, { b: 0.02, back: false }); }
  }
  for (const e of sides) { const x = e * 0.27 * s, q = at(p, a, x), low = ch ? y + s * 1.0 : y + s * 0.86; k.chain(q, hook, low + 0.36, ['iron', INK.steel], 0.42, 0.034); // on each side a chain with its hook. Where nothing hangs the hooks are bare
    k.tube(Array.from({ length: 13 }, (_, i) => { const t = -0.4 + (i / 12) * 4.5, r = 0.2; return F(x + sin(t) * r * e, low + 0.14 + cos(t) * r, 0); }), (t) => 0.05 * (1 - 0.6 * t), IRON, { n: 7, cap: true }); k.box(at(p, a, x), 0.3, 0.4, hook - 0.14, 0.3, IRON, a); if (ch) k.ring(q, 0.13, 0.05, low - 0.05, 0.08, IRON, 0, 360, 10); }
}
export function letters(k, p, a) { // H, I, a gap, K, L
  // each hangs before a tall dark board in an iron frame. The middle one has only its hooks
  const F = frame(k, p, a); for (let i = 0; i < 5; i++) { const q = at(p, a, (i - 2) * 7.17, 1.12), w = 4.5; k.box(q, w, 0.1, 9.7, 6.2, ['walnut', INK.recess], a); for (const s of sides) { k.box(at(q, a, s * w / 2, 0.02), 0.26, 0.26, 9.6, 6.4, EDGE, a); k.box(at(q, a, 0, 0.02), w + 0.2, 0.26, s < 0 ? 9.55 : 15.8, 0.26, EDGE, a); for (const y of [9.6, 15.82]) k.box(at(q, a, s * w / 2, 0.05), 0.36, 0.3, y, 0.22, BRASS, a); }
    if (i === 2) for (const [x, y] of [[-0.8, 11.2], [0.5, 10.7]]) k.tube([F(x, y + 2.6, 1.19), F(x + 0.1, y + 1.2, 1.19), F(x, y, 1.19)], 0.02, ['paper', INK.cream.map((v) => v * 0.5)], { n: 4 }); KIT.candle(k, at(q, a, -1.7, 0.42), 9.82, 0.5, 0.1); KIT.candle(k, at(q, a, 1.7, 0.42), 9.82, 0.66, 0.1); k.box(at(q, a, 0, 0.36), w, 0.6, 9.66, 0.14, EDGE, a); }
  for (const [i, ch] of ['H', 'I', '', 'K', 'L'].entries()) castLetter(k, at(p, a, (i - 2) * 7.17, 1.62), a, 10.75 + (i % 2 ? 0.25 : 0) - (ch ? 0 : 0.2), 4.1, ch, 16.8);
}

/* ---------- slots ---------- */
// one channel cut in a floor: a curb of worn stone flush with the boards, ink a long way down, flat iron laid across to step on
export function channel(k, p, a, l, w, { depth = 1.3, bars = 0.79, y = 0.02 } = {}) {
  slot(k, p, a, l, w, depth, y + 0.004); const c = 0.4, STEP = ['stone', [0.21, 0.2, 0.182]]; for (const s of sides) { const n = round(l / 1.15); for (let i = 0; i < n; i++) { const t = 0.8 + 0.34 * pick(i, s, p[0]); k.slab(chamfer(at(p, a, ((i + 0.5) / n - 0.5) * l, s * (w / 2 + c / 2)), l / n - 0.014, c, a, 0.03), y - 0.01, 0.035 + 0.008 * pick(i, p[1]), [STEP[0], STEP[1].map((v) => v * t)]); } k.slab(chamfer(at(p, a, s * (l / 2 + c / 2)), c - 0.01, w + 2 * c, a, 0.03), y - 0.01, 0.038, STEP); }
  if (bars) for (let n = floor(l / 2 / bars), i = -n; i <= n; i++) { const q = at(p, a, i * bars); k.box(q, 0.12, w + 0.24, y + 0.012, 0.024, IRON, a); for (const s of sides) k.box(at(q, a, 0, s * (w / 2 + 0.1)), 0.2, 0.18, y + 0.02, 0.024, ['brass', INK.bronze], a); }
}
export function slots(k, p) { for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; channel(k, at(p, a, 0, -18.48), a, 9, 1.06); } }
// the pools of the hub: a low curb with candles that have been let burn down on it, a grating over deep ink
export function pool(k, p, a, w, d) {
  slot(k, p, a, w - 0.9, d - 0.9, 1.6, 0.3); const c = 0.62, STEP = ['stone', [0.27, 0.256, 0.232]]; for (const s of sides) { const n = round(w / 1.3); for (let i = 0; i < n; i++) k.slab(chamfer(at(p, a, ((i + 0.5) / n - 0.5) * w, s * (d - c) / 2), w / n - 0.016, c, a, 0.04), 0, 0.42 + 0.02 * pick(i, s, p[0]), [STEP[0], STEP[1].map((v) => v * (0.82 + 0.3 * pick(s, i)))]); const m = round((d - 2 * c) / 1.2); for (let i = 0; i < m; i++) k.slab(chamfer(at(p, a, s * (w - c) / 2, ((i + 0.5) / m - 0.5) * (d - 2 * c)), c, (d - 2 * c) / m - 0.016, a, 0.04), 0, 0.42 + 0.02 * pick(i, s), STEP); }
  for (let i = 1; i < 12; i++) k.box(at(p, a, w * (i / 12 - 0.5)), 0.07, d - 0.9, 0.31, 0.06, IRON, a); for (const e of [-0.24, 0.24]) k.box(at(p, a, 0, e * d), w - 0.9, 0.09, 0.3, 0.06, IRON, a);
  for (const s of sides) for (const [x, h, r] of [[-0.42, 0.5, 0.12], [-0.38, 0.28, 0.1], [0.05, 0.7, 0.13], [0.36, 0.42, 0.11]]) if (pick(x, s, p[0]) > 0.25) KIT.candle(k, at(p, a, x * w * s, s * (d - c) / 2), 0.43, h, r); shade(k, p, a, w, d, 0.5, 0.5, 0.046);
}

// The great press of the hall, on a pier of its own out in the ink: two cheeks as thick as a door is wide, a crown, the screw, wheels at its side
export function greatpress(k, p, a) {
  const F = frame(k, p, a), H = 14.5, B = ['iron', [0.19, 0.18, 0.165]], G = ['brass', INK.bronze]; k.made.foot(k, p, 9.6, 8, a); k.box(p, 9.8, 8.2, -0.4, 0.5, STEP, a); k.box(p, 8.6, 6.4, 0.1, 0.6, EDGE, a);
  for (const s of sides) { const q = at(p, a, s * 3.1); k.box(q, 1.05, 2.5, 0.6, H - 1.8, B, a); k.box(at(q, a, s * 0.56), 0.16, 1.5, 1.6, H - 4.4, EDGE, a); for (const y of [0.7, 3.6, 7.4, H - 1.9]) k.box(q, 1.24, 2.7, y, 0.42, G, a); for (const y of [1.6, 5.2, 9.2]) for (const z of sides) k.rivet(F(s * 3.1, y, z * 1.26), [-sin(a) * z, 0, cos(a) * z], 0.14, BRASS); k.lathe(q, H - 1.2, [[0.7, 0], [0.86, 0.2], [0.86, 0.5], [0.5, 0.75], [0.56, 1.1], [0.3, 1.5], [0, 1.6]], G, { n: 16 });
    k.tube([F(s * 3.5, 4.2, 1.2), F(s * 4.3, 2.4, 1.9), F(s * 4.5, 0.6, 2.4)], 0.2, B, { n: 8, cap: true }); }
  k.box(p, 7.6, 2.2, H - 3.4, 1.7, B, a); k.box(p, 7.9, 2.4, H - 3.5, 0.24, G, a); k.box(p, 7.9, 2.4, H - 1.8, 0.24, G, a); k.lathe(p, H - 1.7, [[1.1, 0], [1.2, 0.16], [1.0, 0.5], [0.6, 0.7], [0.5, 1.3], [0, 1.34]], G, { n: 20 });
  k.lathe(p, 5.3, Array.from({ length: 41 }, (_, i) => [i % 2 ? 0.52 : 0.42, (i * (H - 8.8)) / 40]), ['iron', INK.steel], { n: 18 }); k.box(p, 4.9, 3.2, 4.3, 0.62, B, a); k.box(p, 5.1, 3.4, 4.3, 0.16, G, a); k.lathe(p, 4.9, [[1.0, 0], [0.9, 0.3], [0.62, 0.5]], G, { n: 18 }); k.box(p, 5.2, 6.6, 2.4, 0.5, WOOD, a); k.box(p, 4.5, 6.2, 2.9, 0.1, ['iron', INK.steel], a); for (const x of sides) for (const z of sides) k.box(at(p, a, x * 2.1, z * 2.8), 0.5, 0.5, 0.6, 1.85, EDGE, a);
  // the last sheet it struck runs out over the front of the bed
  k.sheet(Array.from({ length: 15 }, (_, i) => { const t = i / 14, z = 0.6 + min(1, t / 0.6) * 2.8 + 0.1 * sin(t * 9), y = t < 0.6 ? 3.03 : 3.03 - ((t - 0.6) / 0.4) ** 1.4 * 2.1; return Array.from({ length: 9 }, (_, j) => F((j / 8 - 0.5) * 3.4, y + 0.02 * sin(j * 2 + i), z)); }), PAGE, { flip: false, uv: (i, j) => uvOf(SIGNS.page)(j / 8, i / 14) });
  const wheel = (x, y, z, r, n) => { const at2 = (t, q, u = 0) => F(x + u, y + sin(t) * q, z + cos(t) * q); for (const [q, w] of [[r, 0.2], [r * 0.86, 0.1]]) k.tube(Array.from({ length: 33 }, (_, i) => at2((i / 32) * Math.PI * 2, q)), w * 0.8, B, { n: 6 }); for (let i = 0; i < 6; i++) k.bar3(at2((i / 6) * Math.PI * 2, 0.2), at2((i / 6) * Math.PI * 2, r * 0.9), 0.2, 0.2, B); for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; k.bar3(at2(t, r + 0.05), at2(t, r + 0.32), 0.3, 0.2, G); } k.spindle(F(x - 0.5, y, z), F(x + 0.5, y, z), [[0, 0], [0.34, 0], [0.34, 1], [0, 1]], G, { n: 14 }); };
  wheel(4.35, 6.2, 0, 2.5, 26); wheel(4.35, 2.55, 0.9, 1.15, 13); wheel(-4.35, 7.4, 0, 1.7, 18); k.bar3(F(-4.4, 7.4, 0), F(4.4, 7.4, 0), 0.24, 0.24, B);
  for (const s of sides) { for (const y of [2.3, H - 4.6]) KIT.sconce(k, at(p, a, s * 3.1, 1.36), a, y + 1, 1.5); cluster(k, at(p, a, s * 3.9, 3.1), a, 0.1, [[0, 0, 1.0, 0.14], [0.36, 0.1, 0.6, 0.12], [-0.2, 0.3, 0.4, 0.11]]); }
}
// a brass frame with its wheels, waist high, for winding cord: it stands about at the edge of the court
function winder(k, p, a, w, d, h) {
  const F = frame(k, p, a), G = ['brass', [0.5, 0.33, 0.14]]; for (const z of sides) { const Z = z * d * 0.36; for (const s of sides) k.bar3(F(s * w * 0.42, 0, Z), F(s * w * 0.12, h * 0.94, Z), 0.13, 0.13, WOOD); k.bar3(F(-w * 0.33, h * 0.28, Z), F(w * 0.33, h * 0.28, Z), 0.1, 0.12, EDGE); k.bar3(F(-w * 0.2, h * 0.94, Z), F(w * 0.2, h * 0.94, Z), 0.14, 0.12, G); } k.spindle(F(0, h * 0.62, -d * 0.5), F(0, h * 0.62, d * 0.5), [[0, 0], [0.06, 0], [0.06, 1], [0, 1]], G, { n: 8 }); k.spindle(F(0, h * 0.62, -d * 0.24), F(0, h * 0.62, d * 0.24), [[0.3, 0], [0.3, 0.06], [0.2, 0.1], [0.24, 0.5], [0.2, 0.9], [0.3, 0.94], [0.3, 1]], ['lacquer', INK.cord], { n: 14 });
  const Z = d * 0.46, r = h * 0.34, q = (t, l) => F(cos(t) * l, h * 0.62 + sin(t) * l, Z); k.tube(Array.from({ length: 25 }, (_, i) => q((i / 24) * Math.PI * 2, r)), 0.05, G, { n: 6 }); for (let i = 0; i < 6; i++) k.bar3(q(i * 1.047, 0.05), q(i * 1.047, r), 0.05, 0.05, G); for (let i = 0; i < 18; i++) k.bar3(q(i * 0.349, r), q(i * 0.349, r + 0.09), 0.07, 0.06, G); for (const z of sides) k.box(at(p, a, 0, z * d * 0.36), w * 0.94, 0.16, 0, 0.12, EDGE, a);
}
/* ---------- papers that hang ---------- */
// The page of the shared kit, in the hall of registers and the hall of cards: a torn vellum in an iron clip, a punched card on a wire that turns
const FLOORED = new Set(['trident-hub', 'register-wing', 'lectern-octagon']);
export const tiles = (k, ...o) => { if (!FLOORED.has(k.part.id)) KIT.tiles(k, ...o); };
export function page(k, p, a, y, w, h, kind = 'struck') {
  const id = k.part.id, reg = id === 'register-wing' && kind === 'struck', card = id === 'card-wing' && kind === 'blank'; if (!reg && !card) return KIT.page(k, p, a, y, w, h, kind);
  const s0 = pick(...p), box = card ? SIGNS.card : s0 > 0.45 ? SIGNS.torn : SIGNS.page, U = uvOf(box), n = 10; const draw = () => { k.hung('unwritten-signs', () => k.sheet(Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { const s = j / n, t = i / n, q = max(0, t - 0.7 + 0.3 * s), z = 0.05 * w * sin(PI * t + s0 * 4) + 0.03 * w * sin(s * 5 + s0 * 9) * t + 0.5 * w * q * q, r = at(p, a, (s - 0.5) * w, z); return [r[0], k.y + y + (1 - t) * h + 0.3 * h * q * q, r[1]]; })), card ? CARD : PAGE, { flip: false, uv: (i, j) => U(j / n, i / n) })); const m = card ? BRASS : IRON; for (const x of card ? [0] : [-0.34, 0, 0.34]) { const c = at(p, a, x * w); k.box(c, card ? w * 0.42 : 0.42, 0.16, y + h - 0.42, 0.6, m, a); k.box(at(c, a, 0, 0.1), card ? w * 0.36 : 0.3, 0.07, y + h - 0.52, 0.16, ['brass', INK.bronze], a); k.rivet(frame(k, c, a)(0, y + h - 0.12, 0.08), [-sin(a), 0, cos(a)], 0.07, BRASS); } };
  if (card) motion(k, p, y + h + 0.6, a, 'swing', 0.6 + 0.3 * s0, draw, s0 * 6, 0.09); else draw();
}

/* ---------- things that block the way ---------- */
const TIMBER = ['walnut', INK.oak], barrel = (k, p, a, s) => { k.lathe(p, 0, [[0, 0], [0.42 * s, 0], [0.5 * s, 0.3 * s], [0.53 * s, 0.62 * s], [0.5 * s, 0.94 * s], [0.42 * s, 1.24 * s], [0.38 * s, 1.24 * s], [0.38 * s, 1.17 * s], [0, 1.17 * s]], TIMBER, { n: 16 }); for (const [h, r] of [[0.08, 0.45], [0.34, 0.515], [0.86, 0.52], [1.12, 0.455]]) k.lathe(p, 0, [[r * s, h * s], [r * s + 0.025, h * s], [r * s + 0.025, (h + 0.1) * s], [r * s, (h + 0.1) * s]], IRON, { n: 16 }); k.lathe(p, 0, [[0, 1.175 * s], [0.12 * s, 1.18 * s], [0.13 * s, 1.21 * s], [0, 1.22 * s]], ['wax', INK.seal], { n: 9 }); void a; };
export function heap(k, p, a, w, d, h, kind) {
  const P = (x, z) => at(p, a, x * w, z * d), F = frame(k, p, a); shade(k, p, a, w, d, 0.6, 0.55, 0.046);
  if (kind === 'barrels') { const s = min(w, d) / 2.05; barrel(k, P(-0.27, -0.2), a, s * 1.15); barrel(k, P(0.26, -0.22), a, s * 1.05); barrel(k, P(0.02, 0.26), a, s * 0.92); KIT.candle(k, P(0.26, -0.22), 1.24 * s * 1.05, 0.4, 0.1); for (const [x, z, r] of [[0.3, 0.42, 0.5], [0.2, 0.5, 0.3]]) k.lathe(P(x, z), 0.044, [[0, 0.004], [r * 0.9, 0.003], [r, 0]], ['ink', INK.ink], { n: 18 }); return; }
  if (kind === 'bales') { for (const [x, z, y, s] of [[-0.24, 0, 0, 1], [0.25, 0.02, 0, 0.94], [-0.02, -0.04, 1, 0.9]]) { const H = h * 0.46; KIT.stack(k, P(x, z), a + 0.12 * (pick(x, z) - 0.5), w * 0.46 * s, H * s, true, y * H + 0.01); } return; }
  if (kind === 'books' || kind === 'white') { const n = kind === 'white'; for (const [x, z, s, e] of [[-0.28, -0.12, 0.36, 0.95], [0.18, -0.2, 0.4, 0.62], [0.02, 0.26, 0.34, 0.34], [0.38, 0.2, 0.26, 0.5]]) { if (!n) KIT.stack(k, P(x, z), a + (x + z) * 1.2, w * s, h * e); else for (let i = 0, y = 0; y < h * e - 0.1; i++) { const t = 0.16 + 0.14 * pick(i, x); KIT.book(k, at(P(x, z), a, 0.06 * sin(i * 3), 0), a + x + 0.3 * (pick(i, z) - 0.5), y, w * s, t, undefined, true); y += t; } } return; }
  if (kind === 'winder') return winder(k, p, a, w, d, h);
  if (kind === 'type') { // a printer's case: shallow drawers of type, one pulled out, two sloping cases on top
    const T = h * 0.62; k.box(p, w, d, 0.1, T - 0.1, EDGE, a); k.box(p, w + 0.1, d + 0.1, 0, 0.14, EDGE, a); k.box(p, w + 0.14, d + 0.14, T, 0.09, WOOD, a); const m = 7; for (const x of sides) for (let i = 0; i < m; i++) { const Y = 0.24 + (i * (T - 0.34)) / m, out = i === 4 && x > 0 ? 0.6 : 0.05; k.box(at(p, a, x * w * 0.245, d / 2 - 0.2 + out / 2), w * 0.46, 0.4 + out, Y, (T - 0.34) / m - 0.03, i % 2 ? WOOD : TIMBER, a); k.box(at(p, a, x * w * 0.245, d / 2 + out + 0.02), 0.3, 0.05, Y + 0.08, 0.05, BRASS, a); }
    for (const x of sides) { const S = (u, v, n) => F(x * w * 0.25 + u, T + 0.5 + v * 0.5 + n * 0.86, -v * 0.86 + n * 0.5); block(k, S, [-w * 0.23, -d * 0.42, -0.08], [w * 0.23, d * 0.42, 0], TIMBER); for (let i = 0; i < 7; i++) block(k, S, [-w * 0.22 + i * w * 0.0733 - 0.015, -d * 0.42, 0], [-w * 0.22 + i * w * 0.0733 + 0.015, d * 0.42, 0.09], WOOD, { b: 0.006 }); for (let i = 0; i < 5; i++) block(k, S, [-w * 0.23, -d * 0.42 + i * d * 0.2, 0], [w * 0.23, -d * 0.42 + i * d * 0.2 + 0.03, 0.09], WOOD, { b: 0.006 }); for (let i = 0; i < 24; i++) { const u = (floor(pick(i, x) * 6) - 2.5) * w * 0.0733, v = (floor(pick(x, i) * 4) - 1.5) * d * 0.2; block(k, S, [u - 0.06, v - 0.05, 0], [u + 0.05, v + 0.05, 0.05 + 0.03 * pick(i)], ['iron', INK.steel], { b: 0.01 }); } k.bar3(F(x * w * 0.25, T, -d * 0.36), S(0, d * 0.4, -0.04), 0.1, 0.1, EDGE); } KIT.candle(k, P(0, -0.32), T + 0.09, 0.5, 0.09); return; }
  // a standing press: two cheeks, a head, the screw, the platen coming down on a pile of leaves
  const H = h, W0 = w * 0.42; for (const s of sides) { k.box(at(p, a, s * W0), 0.4, d * 0.62, 0, H * 0.86, WOOD, a); k.box(at(p, a, s * W0), 0.5, d * 0.94, 0, 0.3, EDGE, a); for (const y of [0.42, H * 0.7]) k.box(at(p, a, s * W0), 0.46, d * 0.66, y, 0.12, IRON, a); k.lathe(at(p, a, s * W0), H * 0.86, [[0.16, 0], [0.24, 0.06], [0.26, 0.18], [0.12, 0.28], [0, 0.32]], BRASS, { n: 12 }); }
  k.box(p, w * 0.98, d * 0.56, H * 0.72, 0.42, EDGE, a); k.box(p, w * 0.78, d * 0.8, 0.62, 0.24, EDGE, a); k.box(p, w * 0.7, d * 0.74, 0.86, 0.07, ['iron', INK.steel], a); KIT.stack(k, p, a, w * 0.5, 0.52, true, 0.93); k.box(p, w * 0.62, d * 0.66, 1.62, 0.14, IRON, a); k.box(p, 0.7, 0.6, 1.76, 0.16, IRON, a);
  k.lathe(p, 1.9, Array.from({ length: 27 }, (_, i) => [i % 2 ? 0.15 : 0.115, (i * (H * 1.0 - 1.95)) / 26]), ['iron', INK.steel], { n: 14 }); k.lathe(p, H * 0.66, [[0.2, 0], [0.32, 0.03], [0.32, 0.18], [0.2, 0.22]], BRASS, { n: 14 }); const y1 = H * 0.96; k.bar3(F(-0.9, y1, -0.3), F(0.9, y1, 0.3), 0.09, 0.09, IRON); for (const s of sides) k.lathe(at(p, a, s * 0.9, s * 0.3), y1 - 0.1, [[0, 0], [0.12, 0.04], [0.13, 0.12], [0, 0.2]], WOOD, { n: 10 });
  k.lying(P(0, 0.3), a + 0.2, 0.94, 0.6, 'struck', 1);
}
