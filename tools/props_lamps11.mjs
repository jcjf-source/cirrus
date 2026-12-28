// The Thousand Lamps, batch J: the tower of candles, after concept-art/props/turnaround_candle_tower.jpg. Fifty pixels of it are a metre here,
// and the game builds it more than twice that size. Its front, with the shrine, looks along +z.
import { PI, TAU, abs, cos, hypot, max, min, mix, sin } from './propkit.mjs';
import { Lump, SQUARE, both, candle, clamp, plate, round, skin, sweep, times, voussoirs } from './propkit2.mjs';
import { bond, ivory, mould, saint, slab, stack, tongue, warm } from './props_lamps9.mjs';

const { ceil, sqrt } = Math, D = { tile: 'dressed' };
const FOOT = 4, OUT = { reach: 0.6, deep: 0.34, rays: 14, origin: 'base' };
/* One ledge winds up it. u counts its turns: whole numbers are at the front, a quarter further is at +x. */
const line = (K) => (u) => { let i = 1; while (i < K.length - 1 && K[i][0] < u) i++; const [a, b] = [K[i - 1], K[i]], P = K[max(0, i - 2)], Q = K[min(K.length - 1, i + 1)], t = clamp((u - a[0]) / (b[0] - a[0])), w = b[0] - a[0], m0 = ((b[1] - P[1]) / (b[0] - P[0] || 1)) * w, m1 = ((Q[1] - a[1]) / (Q[0] - a[0] || 1)) * w; return (2 * t ** 3 - 3 * t * t + 1) * a[1] + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * b[1] + (t ** 3 - t * t) * m1; };
const START = -0.32, END = 3.42, OCT = 1.56, CORNICE = 19.1;
const high = line([[-0.5, 3.6], [-0.25, 3.75], [0.25, 4.5], [0.75, 6.3], [1.25, 8.85], [1.75, 11.3], [2.25, 13.4], [2.75, 15.3], [3.25, 16.8], [3.6, 17.5]]);
const wide = line([[-0.5, 5.5], [-0.25, 5.5], [0.25, 5.3], [0.75, 5.35], [1.25, 4.3], [1.75, 3.4], [2.25, 3.1], [2.75, 2.45], [3.25, 2.4], [3.6, 2.2]]);
const wall = (u) => (u + 1 > END ? OCT : max(OCT, wide(u + 1) - 0.22)), roof = (u) => (u + 1 > END ? CORNICE : high(u + 1));
const on = (u, r, y) => [sin(u * TAU) * r, y, cos(u * TAU) * r], away = (p) => [p[0], 0, p[2]];
const walk = (a, b, step, f) => { for (let u = a; u < b - 1e-6; ) u += f(u) ?? step; };

/* ---------- its stone ---------- */
// The carved head of a column: a bell that turns square under its slab, with the scrolls of the sheet on all four sides. y: where the slab lies on it
const BELL = [[0.86, -0.3], [1.0, -0.26], [0.92, -0.22], [1.12, -0.1], [1.62, 0]];
function crown(g, y, z, r) {
  g.at({ p: [0, y, z] }, () => skin(g, BELL.length, 9, (i, j) => { const a = (j / 8) * TAU, q = 1 + 0.12 * (i / 4) ** 2 * cos(4 * a + PI); return [sin(a) * r * BELL[i][0] * q, BELL[i][1], cos(a) * r * BELL[i][0] * q]; }, { out: (p) => [p[0], -0.3, p[2]], c: 1.05, uv: (i, j) => { const t = ((j / 8) * 4 + 0.5) % 1; return g.uv('capital', 0.17 + 0.66 * t, 0.96 - 0.9 * (i / 4)); } }));
}
function masonry(g) {
  const faces = [], u0 = START, all = times(ceil((END - u0) * 40) + 1, (i) => min(END, u0 + i / 40));
  // the wall behind everything, dark as mortar
  skin(g, 2, all.length, (i, j) => { const u = all[j]; return on(u, wall(u) - (u + 1 > END ? 0.52 : 0.44), i ? roof(u) : high(u) - 0.1); }, { ...D, T: 3, c: 0.22, out: away });
  skin(g, 2, 41, (i, j) => { const u = -0.32 + j / 40; return on(u, 5.02, i ? high(u) - 0.08 : 0); }, { ...D, T: 3, c: 0.55, out: away });
  // round the foot of it: plain ashlar, and a plinth
  const R0 = 5.07, len = TAU * R0, lip = (x) => { const a = x / len; return high(a > 0.68 ? a - 1 + 1 : a) - 0.1; };
  bond(g, { y0: 0.72, y1: 6.2, h: 0.42, len: 0.78, jog: 0.08, wild: 0.02, spans: (y) => { let a = -0.32; while (a < 0.68 && lip(a * len) < y) a += 0.01; return a < 0.67 ? [[a * len, 0.68 * len]] : []; }, at: (x, y) => { const a = x / R0; return [[sin(a) * R0, y, cos(a) * R0], [sin(a), 0, cos(a)]]; } });
  g.lathe([[5.5, 0], [5.5, 0.36], [5.42, 0.42], [5.32, 0.46], [5.3, 0.62], [5.2, 0.7], [5.06, 0.76]], { n: 40, ...D, T: 2.4 });
  // Storey after storey of blind arches. Each has a plain panel at its foot, a sill, two orders of moulding, and a wall that lies deep in its shade
  const saints = [1.0, 0.11, -0.09, 0.76, 1.52], flat = { ...D, T: 2.6, noBack: true }, strip = { ...D, up: [0, 0, 1], cap: false };
  // how high things are in a storey: h from its ledge to the next
  const foot = (h) => clamp(h * 0.19, 0.3, 0.8), head = (h) => clamp(h * 0.19, 0.5, 0.78); let k = 0;
  for (let u = START + 0.04; u < END - 0.03; k++) {
    const oct = u + 1 > END + 0.02, w = oct ? 1 / 8 : 1 / max(8, Math.round((TAU * wall(u)) / 1.16));
    // too narrow for another: ashlar as far as the end of the ledge
    if (!oct && u + w + 1 > END) { const a0 = u - w * 0.02, R = wall(u), end = (END - 1 - a0) * TAU * R; bond(g, { y0: high(u) - 0.05, y1: roof(u) - 0.05, h: 0.42, len: 0.6, lo: 0.7, hi: 0.86, spans: () => [[0, end]], at: (x, y) => { const a = a0 * TAU + x / R; return [[sin(a) * R, y, cos(a) * R], [sin(a), 0, cos(a)]]; }, b: 0.02 }); u = END - 1 + 0.03; continue; }
    if (u + w > END + 0.06) break;
    const c = oct ? Math.floor(u * 8 + 1e-6) / 8 + 1 / 16 : u + w / 2, R = wall(c) * (oct ? cos(PI / 8) : 1), W = (R + 0.02) * Math.tan((w * TAU) / 2), y0 = (x) => high(c + (x / W) * w / 2) + 0.02, y1 = (x) => (oct ? CORNICE - 0.12 : roof(c + (x / W) * w / 2) - 0.1), who = saints.findIndex((s) => abs(s - c) < w / 2 + 1e-6);
    const top = min(y1(-W), y1(W)), low = max(y0(-W), y0(W)), H = top - low, a = W - 0.17, a1 = a - 0.1, sp = top - head(H) - a;
    g.at({ r: [0, c * TAU, 0] }, () => {
      if (H < 1.3) return; const sill = max(low + foot(H), who < 0 ? 0 : sp + a - 2.1), A = (r) => times(9, (i) => round(r, sp)(i / 8).slice(0, 2));
      // the wall inside. Some of them are open, and nothing but dark
      if (who < 0 && k % 6 !== 4) bond(g, { y0: sill, y1: sp + a1, h: 0.4, len: 0.5, wild: 0.01, lo: 0.46, hi: 0.62, spans: (y) => { const q = y > sp ? sqrt(max(0, a1 * a1 - (y - sp) ** 2)) : a1; return q > 0.12 ? [[-q - 0.03, q + 0.03]] : []; }, at: (x, y) => [[x, y, R - 0.33], [0, 0, 1]], b: 0.022, back: 0.03 });
      if (who >= 0) { const from = g.p.length, K = (sp + a1 * 0.75 - sill - 0.16) / 3.3; plate(g, [[-a1, sill], ...A(a1), [a1, sill]], R - 0.4, R - 0.36, { ...flat, bevel: 0, c: 0.2 }); slab(g, [0, sill + 0.08, R - 0.12], [a1 * 1.5, 0.16, 0.42]); const s = g.p.length; g.at({ p: [0, sill + 0.16, R - 0.14], s: K }, () => saint(new Lump(930 + who), false).cast(g, { cell: 0.075, tris: 1300, tile: 'dressed', T: 3, look: () => [0.7, 0.7, 0.72] })); faces.push([s, g.p.length, sill + 0.16, K, c]); }
      // the panel under it, and the wall round and over it up to the ledge
      plate(g, [[-W, y0(-W) - 0.06], [W, y0(W) - 0.06], [W, sill], [-W, sill]], R - 0.36, R + 0.02, { ...flat, bevel: 0.012, open: [0, 1, 3], c: 0.86 });
      plate(g, [[-W, sill], [-a, sill], ...A(a), [a, sill], [W, sill], [W, y1(W)], [-W, y1(-W)]], R - 0.16, R + 0.02, { ...flat, bevel: 0.012, open: [0, 12, 13, 14, 15], c: 0.8 });
      plate(g, [[-a - 0.01, sill], [-a1, sill], ...A(a1), [a1, sill], [a + 0.01, sill], ...A(a + 0.01).reverse()], R - 0.36, R - 0.1, { ...flat, bevel: 0.02, open: [0, 12, ...times(11, (i) => 13 + i)], c: 0.72 });
      // a roll all round the opening, and a second arch over that
      g.tube([[-a - 0.03, sill, R + 0.03], ...A(a + 0.03).map(([x, y]) => [x, y, R + 0.03]), [a + 0.03, sill, R + 0.03]], 0.048, { n: 5, ...D, T: 2, laps: 0.4, c: 1.04 });
      sweep(g, A(a + 0.135).map(([x, y]) => [x, y, R + 0.06]), SQUARE(0.075, 0.11), { ...strip, c: 1.06 });
      // its sill, and the stepped band that climbs under the ledge
      g.box([0, sill, R + 0.04], [2 * a + 0.24, 0.1, 0.2], { ...D, T: 3, bevel: 0.03, skip: '-z', c: 1.08 }); g.box([0, sill - 0.09, R + 0.03], [2 * a + 0.14, 0.06, 0.1], { ...D, T: 3, bevel: 0.015, skip: '-z+y' });
      for (const [dy, h, d, tone] of [[0.17, 0.13, 0.2, 1.08], [0.3, 0.07, 0.13, 0.96], [0.41, 0.05, 0.08, 1.04]]) sweep(g, [[-W - 0.02, y1(-W) - dy, R + d / 2], [W + 0.02, y1(W) - dy, R + d / 2]], SQUARE(h, d + 0.04), { ...strip, c: tone });
    });
    // the column on its left side: a block, a shaft, a carved head, and a strip from there up to the band
    const b = c - w / 2, r = oct ? OCT + 0.0 : wall(b) + 0.02, q = on(b, r, 0), ya = high(b), yt = oct ? CORNICE - 0.12 : roof(b) - 0.1, h = yt - ya, yb = ya + foot(h), yc = yt - head(h) - a + 0.04;
    if (h > 1.3) g.at({ p: [q[0], 0, q[2]], r: [0, b * TAU, 0] }, () => {
      g.box([0, (ya + yb) / 2, 0.05], [0.32, yb - ya, 0.26], { ...D, T: 2.4, bevel: 0.025, skip: '-z-y', c: 0.98 }); g.box([0, yb + 0.03, 0.06], [0.37, 0.08, 0.32], { ...D, T: 2.4, bevel: 0.03, skip: '-z', c: 1.06 });
      g.lathe([[0.15, 0], [0.155, 0.05], [0.12, 0.08], [0.125, 0.12], [0.1, 0.15], [0.094, 1], [0.09, 1]].map(([x, y], i) => [x, i < 5 ? yb + 0.07 + y : yc - 0.28]).slice(0, 6).map((v) => [v[0], v[1]]), { n: 9, ...D, T: 2, c: 1.04 });
      crown(g, yc, 0.0, 0.1); g.box([0, yc + 0.035, 0.02], [0.36, 0.08, 0.34], { ...D, T: 2, bevel: 0.02, skip: '-z', c: 1.08 });
      const y2 = yt - 0.42; g.box([0, (yc + 0.07 + y2) / 2, 0.02], [0.2, y2 - yc - 0.07, 0.16], { ...D, T: 2.4, bevel: 0.03, skip: '-z+y-y', c: 0.95 }); g.box([0, (yc + 0.12 + y2) / 2, 0.11], [0.08, y2 - yc - 0.2, 0.05], { ...D, T: 2.4, bevel: 0.015, skip: '-z', c: 1.06 });
    });
    u = c + w / 2;
  }
  // the end of the ledge: the wall below it is broken off square, against the eight-sided part
  g.at({ r: [0, (END - 1) * TAU, 0] }, () => bond(g, { y0: high(END - 1), y1: high(END) - 0.1, h: 0.42, len: 0.5, lo: 0.7, hi: 0.9, spans: () => [[-wall(END - 1), -OCT + 0.15]], at: (x, y) => [[0, y, -x], [1, 0, 0]], b: 0.02 }));
  // a cornice, eight open arches, and a lid
  const o8 = { n: 8, turn: PI / 8, ...D, T: 2.4 }; g.lathe([[OCT + 0.02, CORNICE - 0.24], [OCT + 0.12, CORNICE - 0.18], [OCT + 0.12, CORNICE - 0.08], [OCT + 0.24, CORNICE], [OCT + 0.24, CORNICE + 0.16], [OCT + 0.1, CORNICE + 0.2], [0, CORNICE + 0.22]], o8);
  g.lathe([[0.5, CORNICE + 0.2], [0.5, 21.5]], { n: 8, ...D, c: 0.35, T: 2 });
  times(8, (i) => g.at({ r: [0, ((i + 0.5) / 8) * TAU, 0] }, () => {
    const R = 1.18, W = (R + 0.1) * Math.tan(PI / 8), a = W - 0.14, y0 = CORNICE + 0.2, sp = 20.7, arc = times(7, (k) => round(a, sp)(k / 6).slice(0, 2)); plate(g, [[-W, y0], [-a, y0], ...arc, [a, y0], [W, y0], [W, 21.4], [-W, 21.4]], R - 0.16, R + 0.08, { ...D, T: 2.4, bevel: 0.015 });
    sweep(g, times(7, (k) => { const [x, y] = round(a + 0.05, sp)(k / 6); return [x, y, R + 0.1]; }), SQUARE(0.08, 0.08), { ...D, up: [0, 0, 1], cap: false }); for (const s of [-1, 1]) { g.tube([[s * (W - 0.05), y0, R + 0.09], [s * (W - 0.05), sp, R + 0.09]], 0.06, { n: 6, ...D, T: 2 }); mould(g, [s * (W - 0.06), sp - 0.05, R + 0.07], [0.12, 0.14], [[0.02, 0.06], [0.05, 0.07]]); }
  }));
  g.lathe([[1.24, 21.35], [1.36, 21.42], [1.36, 21.56], [0, 21.62]], o8);
  // what it stands on, over the cloud
  g.at({ p: [0, -FOOT, 0] }, () => { g.lathe([[9.3, 0], [8.9, 1.8], [8.7, 3.0], [8.95, 3.1], [8.95, 3.4], [8.6, 3.5], [8.5, 3.94], [0, 3.98]], { n: 32, ...D, T: 3, c: 0.8 }); times(14, (i) => g.at({ r: [0, ((i + 0.5) / 14) * TAU, 0] }, () => slab(g, [0, 1.52, 8.95], [0.9, 3.04, 0.9], { c: 0.86 }))); });
  return faces;
}

/* ---------- what stands round its foot ---------- */
const SHRINE = { x: 0.5, z: 6.05, sides: [[-1.3, 0.46, 1.72], [0, 0.6, 2.05], [1.3, 0.46, 1.72]] };
function porch(g) {
  const { x, z, sides } = SHRINE, spots = [], back = 4.7;
  // five steps, and the shrine at the head of them
  times(4, (i) => slab(g, [x, 0.07 + i * 0.13, z - 0.4 + (3 - i) * 0.13], [5.0 - i * 0.24, 0.14, 1.9], { cuts: 4 }));
  g.at({ p: [x, 0, 0] }, () => {
    slab(g, [0, 0.82, z - 0.62], [4.05, 0.7, 1.3], { cuts: 3 }); mould(g, [0, 1.12, z - 0.62], [4.0, 1.26], [[0.03, 0.06], [0.09, 0.09]], { cuts: 3 });
    const P = [[-2.02, 1.26]]; for (const [c, a, sp] of sides) { const A = round(a, sp, 0, PI, c); P.push([c - a, 1.26], ...times(9, (k) => A(k / 8).slice(0, 2)), [c + a, 1.26]); voussoirs(g, round(a, sp, 0, PI, c), 9, 0.2, z - 0.3, z + 0.07, { ...D, bevel: 0.02, gap: 0.006, wild: 0.02, T: 2 }); }
    P.push([2.02, 1.26], [2.02, 2.85], [-2.02, 2.85]); plate(g, P, z - 0.55, z, { ...D, T: 3, bevel: 0.02 }); g.box([0, 2.0, z - 0.85], [3.9, 1.7, 0.1], { ...D, T: 3, c: 0.42 }); both((s) => slab(g, [s * 1.95, 2.0, (back + z) / 2], [0.16, 1.75, z - back]));
    for (const c of [-1.97, -0.68, 0.68, 1.97]) { slab(g, [c, 1.6, z + 0.03], [0.2, 0.72, 0.16]); mould(g, [c, 1.92, z + 0.02], [0.22, 0.18], [[0.02, 0.06], [0.06, 0.08]]); }
    mould(g, [0, 2.8, (back + z) / 2], [4.0, z - back], [[0.04, 0.08], [0.1, 0.1], [0.16, 0.12]], { cuts: 4 }); slab(g, [0, 3.18, (back + z) / 2], [1.9, 0.22, z - back]);
    plate(g, [[-0.86, 3.28], [0.86, 3.28], [0, 4.05]], z - 0.7, z + 0.02, { ...D, T: 2, bevel: 0.03 }); both((s) => sweep(g, [[0, 4.14, z - 0.32], [s * 1.0, 3.3, z - 0.32]], SQUARE(0.14, 0.84), { ...D, up: [0, 0, 1] })); g.box([0, 3.32, z - 0.3], [1.9, 0.12, 0.84], { ...D, bevel: 0.03 });
    times(5, (i) => g.at({ p: [(i - 2) * 0.17, 3.5, z + 0.05] }, () => g.box([0, 0, 0], [0.09, 0.2 + 0.12 * (2 - abs(i - 2)), 0.07], { ...D, bevel: 0.02 })));
    for (const [c, n, w] of [[-1.3, 5, 0.68], [0, 9, 0.96], [1.3, 5, 0.68]]) times(n, (i) => candle(g, [c + ((i + 0.5) / n - 0.5) * w, 1.27, z - 0.12 - g.R(0, 0.3)], { r: g.R(0.04, 0.06), h: g.R(0.2, 0.62), n: 5, runs: 0, lit: { size: 0.7 } }));
    both((s) => times(6, (i) => candle(g, [s * mix(0.95, 1.95, i / 5), 3.08, z - g.R(0.1, 0.4)], { r: 0.045, h: g.R(0.2, 0.5), n: 5, runs: 0, lit: i % 2 ? { size: 0.65 } : undefined })));
  });
}
/* ---------- its candles ---------- */
// [turn, how thick, how high]: those that can be told apart in the painting. The buttresses (batch K) come in at a quarter and three quarters
const GREAT = [[0.805, 0.3, 2.4], [1.25, 0.28, 1.65], [1.75, 0.24, 1.2], [2.25, 0.18, 0.8], [2.74, 0.2, 0.9], [3.27, 0.22, 1.25], [1.03, 0.24, 1.75], [1.07, 0.18, 1.0], [2.04, 0.17, 0.85], [-0.075, 0.28, 1.85], [-0.045, 0.18, 1.0], [0.125, 0.2, 0.85], [0.18, 0.18, 0.7], [0.5, 0.27, 1.35], [1.5, 0.24, 1.55], [1.47, 0.17, 0.9], [2.5, 0.2, 0.75], [3.05, 0.16, 0.7], [-0.27, 0.2, 0.8], [0.3, 0.17, 0.8], [2.0, 0.15, 0.6], [3.39, 0.17, 0.8]];
function lights(g) {
  const ledge = (u, d) => mix(min(wall(u) + 0.16, wide(u) - 0.2), wide(u) - 0.14, d);
  for (const [u, r, h] of GREAT) candle(g, on(u, wide(u) - r - 0.05, high(u) + 0.02), { r, h, n: 12, runs: 8, lit: { size: 1.1 + r * 2.2 } });
  walk(START + 0.02, END - 0.02, 0, (u) => {
    const pack = 0.5 + 0.5 * sin(u * 21 + 1.3 * sin(u * 7)), low = u < 1.3, r = g.R(0.065, 0.12) * (low ? 1.12 : 0.95), h = mix(0.2, 0.9, g.R() ** 1.5) * mix(0.7, 1.15, pack);
    const [bx, , bz] = on(u, wide(u), 0); if (abs(bz) < 0.95 && u < 1 && abs(bx) > 4) return 0.012; // a buttress is in the way
    if (!GREAT.some(([v, q]) => abs(v - u) * TAU * wide(u) < q + 0.1)) candle(g, on(u, ledge(u, g.R(0.1, 0.95)), high(u) + 0.03), { r, h, n: 6, runs: h > 0.5 ? 2 : h > 0.34 ? 1 : 0, lit: g.R() < 0.88 ? { size: 0.55 + r * 2.6 } : undefined });
    return mix(0.46, 0.19, pack) * g.R(0.7, 1.3) / (TAU * wide(u));
  });
  // round the belfry and on its head
  times(9, (i) => candle(g, on(i / 9 + 0.03, OCT + 0.06, CORNICE + 0.18), { r: 0.055, h: g.R(0.18, 0.4), n: 5, runs: 0, lit: { size: 0.65 } }));
  candle(g, [0, 21.85, 0], { r: 0.4, h: 2.4, n: 14, runs: 7, lit: { size: 3 } }); for (const [x, z, r, h] of [[-0.95, 0.1, 0.2, 1.25], [0.9, 0.2, 0.18, 0.85], [-0.55, 0.62, 0.13, 0.6], [0.35, 0.75, 0.12, 0.45], [0.6, -0.6, 0.14, 0.7], [-0.5, -0.7, 0.12, 0.5]]) candle(g, [x, 21.75, z], { r, h, n: 8, runs: 2, lit: { size: 0.9 + r * 3 } });
  // in the pools on the ground
  for (const [a, b, n] of [[-0.2, -0.075, 17], [0.1, 0.21, 17], [0.27, 0.31, 3], [0.68, 0.74, 5]]) times(n, () => { const u = g.R(a, b), r = g.R(6.2, 7.6); candle(g, on(u, r, 0.06), { r: g.R(0.055, 0.1), h: g.R(0.16, 0.6), n: 5, runs: 0, lit: g.R() < 0.85 ? { size: 0.8 } : undefined }); });
}

/* ---------- its wax ---------- */
function wax(g) {
  const L = new Lump(955), R = (a, b) => L.R(a, b), top = [];
  // the ledge itself is thick with it
  const st = times(ceil((END - START) * 44) + 1, (i) => min(END, START + i / 44));
  skin(g, 3, st.length, (i, j) => { const u = st[j]; return on(u, mix(wall(u) - 0.03, wide(u) - 0.04, i / 2), high(u) + [0.05, 0.03, 0.06][i] + 0.02 * sin(u * 57)); }, { tile: 'wax', T: 1.2, out: () => [0, 1, 0], c: [1.02, 0.97, 0.88] });
  for (let i = 0; i < st.length - 1; i += 4) { const p = st.slice(i, i + 5); L.run(p.map((u) => on(u, wide(u) + 0.02 + 0.05 * sin(u * 43), high(u) - 0.04 + 0.03 * sin(u * 71))), (t) => 0.225 + 0.05 * sin(i * 1.7 + t * 5), 0.14); }
  // icicles: a few long, most of them short, never evenly spaced
  walk(START, END, 0, (u) => {
    const room = u < 0.68 ? high(u) - 0.5 : high(u) - high(u - 1), k = 0.5 + 0.5 * sin(u * 26 + 2 * sin(u * 9.3)), len = min(room * 0.72, mix(0.28, 2.1, R() ** 1.75) * mix(0.6, 1.25, k)), r = mix(0.052, 0.12, R()) * mix(0.8, 1.2, min(1, len)), m = max(3, ceil(len / 0.4)), q = R(-0.05, 0.05) / wide(u);
    L.run(times(m + 1, (i) => { const t = i / m; return on(u + q * t, wide(u) + 0.08 - 0.05 * t, high(u) - 0.06 - len * t); }), (t) => max(0.042, r * (t < 0.88 ? mix(1.75, 0.46, t ** 0.42) : 0.62)), 0.13);
    return mix(0.27, 0.1, k) * R(0.75, 1.3) / (TAU * wide(u));
  });
  // where it gathered before it fell: fat lobes along the edge, some of them one on another
  walk(START, END, 0, (u) => { const m = R(0.7, 1.3); L.blob(on(u, wide(u) + R(0.02, 0.1), high(u) - R(0.06, 0.24)), [0.24 * m, 0.2 * m, 0.24 * m], 0.16); return R(0.28, 0.75) / (TAU * wide(u)); });
  // two great falls beside the shrine, from the ledge to the ground
  const fall = (a0, a1, b0, b1, n, y) => times(n, (i) => { const t = (i + 0.5) / n, a = mix(a0, a1, t) + R(-0.004, 0.004), b = mix(b0, b1, t) + R(-0.008, 0.008), e = R(6.3, 7.5), W = R(0.15, 0.3); L.run([on(a, wide(a) + 0.02, high(a)), on(mix(a, b, 0.15), 5.5 + R(0, 0.12), y * 0.8), on(mix(a, b, R(0.25, 0.45)), 5.48 + R(0, 0.14), y * 0.52), on(mix(a, b, 0.65), 5.75, y * 0.27), on(b, mix(5.8, e, 0.55), y * 0.09), on(b, e, 0.05)], (q) => W * mix(1, 0.62, sin(q * PI)) * (1 + 0.35 * q), 0.2); L.blob(on(b, e - 0.4, 0.02), [0.75, 0.13, 0.75], 0.2); });
  fall(-0.115, -0.05, -0.205, -0.085, 9, 3.9); fall(0.08, 0.17, 0.095, 0.2, 10, 4.2);
  // sheets that hang between their strands
  for (const [a, y, w, h] of [[-0.1, 3.0, 0.7, 0.9], [-0.13, 1.1, 0.8, 0.5], [0.11, 3.2, 0.7, 0.9], [0.15, 2.9, 0.6, 1.0], [0.14, 1.0, 0.9, 0.5]]) L.blob(on(a, 5.42, y), [w * 0.8, h * 0.8, 0.17], 0.16);
  for (const [x, len, n] of [[-1.3, 0.45, 5], [0.05, 0.35, 6], [1.3, 0.6, 6]]) { L.slab([SHRINE.x + x, 1.27, SHRINE.z - 0.02], [n * 0.16, 0.08, 0.3], 0.03, 0.06); times(n, (i) => tongue(L, [SHRINE.x + x + (i - (n - 1) / 2) * 0.15, 1.24, SHRINE.z + 0.14], len * R(0.4, 1), 0.07, { tip: 0.05 })); }
  L.slab([SHRINE.x + 1.42, 3.13, SHRINE.z - 0.1], [1.4, 0.08, 0.62], 0.03, 0.08); times(9, (i) => tongue(L, [SHRINE.x + mix(0.75, 2.05, i / 8), 3.12, SHRINE.z + 0.18], R(0.15, 0.5), 0.075, { tip: 0.05 }));
  // behind, thin streams that got all the way down and made cones of themselves
  for (const [a, r, cone] of [[0.36, 0.13, 0.7], [0.39, 0.12, 0.5], [0.44, 0.15, 1.5], [0.565, 0.17, 1.4], [0.585, 0.12, 0.9], [0.655, 0.13, 0.9]]) {
    L.run([on(a, wide(a) + 0.06, high(a) - 0.1), on(a, 5.4, high(a) * 0.6), on(a, 5.36, 1.7), on(a, 5.62, 0.7), on(a, 6.0, 0.06)], (t) => r * mix(1.3, 0.7, t), 0.14); L.run([on(a, 5.4, cone + 0.3), on(a, 5.7, 0.3), on(a, 6.0, 0.0)], (t) => mix(0.08, 0.5, t), 0.3).blob(on(a, 6.25, 0.02), [1.15, 0.12, 1.15], 0.2);
    both((s) => L.run([on(a, 5.5, cone * 0.7), on(a + s * 0.018, 5.85, 0.25), on(a + s * 0.035, 6.5, 0.03)], (t) => mix(0.07, 0.15, t), 0.2));
  }
  // all round it, what has spread over the plinth
  walk(0, 1, 0, (u) => { L.blob(on(u, R(6.0, 6.9), 0.015), [R(0.7, 1.2), 0.09, R(0.6, 1.0)], 0.15); return R(0.03, 0.06); });
  // on its head
  L.blob([0, 21.72, 0], [1.42, 0.3, 1.42], 0.15); times(26, (i) => { const u = (i + R(-0.3, 0.3)) / 26, len = mix(0.3, 1.9, R() ** 1.8); L.run(times(5, (k) => on(u, 1.36 + 0.04 * sin(k), 21.68 - (len * k) / 4)), (t) => max(0.05, mix(0.16, 0.05, t ** 0.7)), 0.14); }); L.run([[0, 21.8, 0], [0, 22.3, 0]], (t) => mix(0.75, 0.42, t), 0.3);
  times(20, (i) => { const u = (i + R(-0.4, 0.4)) / 20; L.run([on(u, OCT + 0.24, CORNICE + 0.14), on(u, OCT + 0.27, CORNICE - R(0.1, 0.75))], (t) => mix(0.09, 0.05, t), 0.1); });
  // feet of the greatest candles
  for (const [u, r] of GREAT) L.stump(on(u, wide(u) - r - 0.05, high(u) - 0.02), r * 1.4, 0.34, { crater: 0, k: 0.24 });
  L.cut([0, -0.03, 0], [0, -1, 0]).cast(g, { cell: 0.078, tris: 46000, T: 1.8, look: (p, n) => { const c = ivory(p, n), d = p[1] < 2 && hypot(p[0], p[2]) > 5 ? mix(0.86, 1, p[1] / 2) : 1; return [c[0] * d * 0.94, c[1] * d * 0.95, c[2] * d * 0.98]; } });
}

// How near a corner stands to the flames of a ledge
const glow = (x, y, z) => { y -= FOOT; const r = hypot(x, z), a = (Math.atan2(x, z) / TAU + 1.32) % 1 - 0.32; let k = 0; for (let u = a; u < END; u += 1) if (u > START) { const d = y - high(u); k = max(k, d > -0.1 ? clamp(1 - d / 2.1) : clamp(1 + d / 0.8) * 0.6); } if (y > CORNICE) k = max(k, clamp(1 - (y - CORNICE) / 1.4) * 0.8, y > 21.4 ? 0.8 : 0); if (y < 3 && z > 4) k = max(k, clamp(1 - hypot((x - SHRINE.x) / 2.4, (y - 1.6) / 1.4)) * 1.3, r > 5.4 ? clamp(1 - y / 1.2) * 0.6 : 0); return k; };
// What lies back in an arch gets little of it
const shade = (x, y, z) => { y -= FOOT; const r = hypot(x, z); let u = (Math.atan2(x, z) / TAU + 1.32) % 1 - 0.32; while (u + 1 < END && high(u + 1) < y) u += 1; return y > 4 && y < CORNICE - 0.3 && r < wall(u) * (u + 1 > END ? 0.924 : 1) - 0.13 ? 0.12 : 1; };
function tower(make) {
  const up = (work) => (g) => g.at({ p: [0, FOOT, 0] }, () => work(g));
  make('lamps', 'lampTower', up((g) => { porch(g); lights(g); warm(g, (x, y, z) => glow(x, y, z) * 0.8); }), OUT);
  make('lamps', 'lampTower', up((g) => {
    const faces = masonry(g); for (const [a, b, y, k, u] of faces) { for (let i = a / 3; i < b / 3; i++) { const x = g.p[i * 3], z = g.p[i * 3 + 2], c = u * TAU, X = x * cos(c) - z * sin(c); const [s, t] = g.uv('saint', 0.52 + (X / k / 1.17) * 0.94, clamp(1 - (g.p[i * 3 + 1] - FOOT - y) / k / 3.3)); g.t[i * 2] = s; g.t[i * 2 + 1] = t; } }
    warm(g, (x, y, z) => glow(x, y, z) ** 1.3 * 0.95 * shade(x, y, z));
  }), { ...OUT, part: 'stone' });
  make('lamps', 'lampTower', up((g) => { wax(g); warm(g, (x, y, z) => glow(x, y, z) * 0.13); }), { ...OUT, part: 'wax' });
}
export const LAMPS_J = [tower];
