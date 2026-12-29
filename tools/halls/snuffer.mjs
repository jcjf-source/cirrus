// The Snuffer Court (stages/09): the great iron bell, the girder it hangs from and the two piers that carry it, and the round arcade behind them
// with a walk along the top. Sizes are measured from the painting, in metres.
import { PI, TAU, abs, cos, hypot, max, min, sin } from '../propkit.mjs';
import { Lump, SQUARE, both, chain, clamp, plate, rivet, round, sweep, times, voussoirs } from '../propkit2.mjs';
import { bond as courses, grime, ivory, mould, saint, slab, stack as heap, warm } from '../props_lamps9.mjs';
import { D, IR } from '../props_halls1.mjs';

// plain dressed ashlar: smooth faces and narrow joints, instead of blocks each with a rough face of its own
const ASHLAR = { tile: 'dressed', T: 5, b: 0.016, back: 0.022, lo: 0.86, hi: 1.08 }, big = (q) => ({ ...ASHLAR, ...q, h: q.h * 1.32, len: q.len * 1.42 }), bond = (g, q) => courses(g, big(q)), stack = (g, a, b, y0, y1, q) => heap(g, a, b, y0, y1, big(q));
const o = { reach: 1, deep: 0.35, rays: 10, origin: 'base' }, up = { ...o, ground: false };
const iron = { ...IR, c: [1.1, 0.96, 0.82] }, dark = { ...IR, c: 0.34 };
const rod = (g, P, r, n = 5, m = iron) => g.tube(P, r, { n, ...m });
const { sqrt } = Math, UP = 1.15;
// a round shaft of two stones on a moulded foot, under a flared head cut with leaves
const shaft = (g, p, r, h, { n = 12, head = r * 3.2 } = {}) => g.at({ p }, () => {
  const a = r * 1.7, b = h - head, N = max(2, Math.round((b - a) / 1.25)), cuts = times(N + 1, (i) => a + ((b - a) * (i + (i && i < N ? 0.12 * sin(i * 5 + r * 90) : 0))) / N); g.lathe([[r * 1.6, 0], [r * 1.6, a * 0.35], [r * 1.3, a * 0.45], [r * 1.42, a * 0.62], [r * 1.05, a * 0.86], [r, a]], { n, ...D, T: 1.4 });
  for (let i = 1; i <= N; i++) g.lathe([[r * 0.95, cuts[i - 1]], [r, cuts[i - 1] + 0.03], [r, cuts[i] - 0.03], [r * 0.95, cuts[i]]], { n, ...D, T: 3, c: 0.88 + 0.12 * abs(sin(i * 7 + r * 40)) });
  g.lathe([[r, b], [r * 1.18, b + head * 0.08], [r * 1.02, b + head * 0.17], [r * 1.22, b + head * 0.48], [r * 1.6, b + head * 0.72], [r * 1.5, b + head * 0.8]], { n: n + (n % 2), ripple: 0.16, ...D, T: 1 }); g.box([0, h - head * 0.1, 0], [r * 3.5, head * 0.22, r * 3.5], { ...D, bevel: 0.03, T: 2 });
});

// Wall over an arch that lands on round columns: it begins where the arch springs. base: walls go down to the floor beside the opening
function arch(g, { W, half, spring, top, Z = 0.62, ring = 0.4, h = 0.42, len = 0.86, n = 13, crest, inner = 0.17 }) {
  const hi = crest ?? (() => top), A = (k = 0) => (t) => { const [x, y, u, v] = round(half, spring)(t); return [x + u * k, y + v * k, u, v]; }, R = half + ring - 0.05;
  const gap = (y) => (y - spring < R ? sqrt(R * R - (y - spring) ** 2) : 0);
  const spans = (y) => { const k = gap(y), O = []; let from = null; for (let x = -W / 2; x <= W / 2 + 0.001; x += 0.05) { const on = hi(x) >= y && abs(x) >= k; if (on && from === null) from = x; if (!on && from !== null) { O.push([from, x - 0.05]); from = null; } } if (from !== null) O.push([from, W / 2]); return O.filter(([a, b]) => b - a > 0.15); };
  for (const f of [1, -1]) bond(g, { y0: spring, y1: top, h, len, wild: 0.012, spans, at: (x, y) => [[x, y, f * Z], [0, 0, f]] });
  voussoirs(g, A(), n, ring - 0.06, -Z - 0.04, Z + 0.04, { ...D, bevel: 0.03, gap: 0.009, wild: 0.006, T: 3.4 });
  for (const f of [1, -1]) for (const [k, w, d, off] of [[ring + 0.02, 0.13, 0.17, 0.08], [0.05, 0.09, 0.11, 0.05]]) sweep(g, times(17, (j) => { const [x, y] = A(k)(j / 16); return [x, y, f * (Z + off)]; }), SQUARE(w, d), { ...D, up: [0, 0, 1], cap: false, T: 2.4 });
  for (const e of [1, -1]) if (!crest) bond(g, { y0: spring, y1: top, h, len, wild: 0.01, spans: () => [[-Z, Z]], at: (u, y) => [[e * W / 2, y, -e * u], [e, 0, 0]] });
  // the inner order: a second, narrower ring set back in the shadow of the first
  if (inner) { voussoirs(g, A(-inner), n, inner + 0.03, -Z * 0.52, Z * 0.52, { ...D, bevel: 0.03, gap: 0.009, wild: 0.006, T: 3.4, c: 0.86 }); for (const f of [1, -1]) sweep(g, times(17, (j) => { const [x, y] = A(-inner + 0.03)(j / 16); return [x, y, f * Z * 0.55]; }), SQUARE(0.07, 0.08), { ...D, up: [0, 0, 1], cap: false, T: 2.4, c: 0.8 }); }
  grime(g, ([x, y, z], m) => { const q = hypot(x, max(0, y - spring)); return y > spring - 0.3 && q < half + 0.03 && abs(z) < Z - 0.03 ? 0.62 - 0.35 * clamp((abs(z) - Z * 0.5) / (Z * 0.5)) : 0; });
  if (!crest) plate(g, [...times(13, (k) => A(0.3)(k / 12).slice(0, 2)), [W / 2, spring], [W / 2, top - 0.1], [-W / 2, top - 0.1], [-W / 2, spring]], -Z + 0.05, Z - 0.05, { ...D, T: 5, bevel: 0, c: 0.5 });
}
// a string course, a carved band and the ledge of the walk
const band = (g, W, y, z, h = 0.7) => { const n = Math.round(W / 0.46), w = W / n; times(n, (i) => plate(g, [[-w * 0.4, 0], [0, h * 0.24], [w * 0.4, 0], [0, -h * 0.24]].map(([a, b]) => [a + (i - (n - 1) / 2) * w, b + y]), z - 0.02, z + 0.05, { ...D, bevel: 0.03, c: 0.78, noBack: true, T: 2 })); };
const cornice = (g, W, y, Z) => { slab(g, [0, y + 0.1, 0], [W, 0.2, 2 * Z + 0.24], { cuts: 3 }); g.box([0, y + 0.55, 0], [W, 0.7, 2 * Z + 0.08], { ...D, bevel: 0.02, c: 0.62, T: 4 }); band(g, W, y + 0.55, Z + 0.04); slab(g, [0, y + 1.0, 0.06], [W, 0.2, 2 * Z + 0.44], { cuts: 3 }); slab(g, [0, y + 1.26, 0.1], [W, 0.32, 2 * Z + 0.8], { cuts: 3 }); };
const soot = (g, y0, y1, k = 0.3) => grime(g, ([, y]) => (y < 0.8 ? 0.2 : k * clamp((y - y0) / (y1 - y0))));

const bell = (g) => {
  const m = { n: 48, tile: 'iron', c: [1.15, 1.0, 0.92], T: 2.6 };
  g.lathe([[3.62, 0.12], [3.82, 0], [3.9, 0.1], [3.84, 0.34], [3.6, 0.7], [3.46, 1.0], [3.14, 1.5], [2.74, 2.55], [2.46, 3.7], [2.18, 4.9], [1.84, 6.1], [1.74, 6.5]], m);
  g.lathe([[1.76, 6.5], [1.69, 6.9], [1.45, 7.35], [1.1, 7.68], [0.72, 7.86], [0.7, 8.0], [0.44, 8.06], [0, 8.1]], m);
  g.lathe([[3.62, 0.12], [3.2, 0.8], [2.5, 2.3], [1.85, 4.6], [1.2, 6.4], [0, 7.0]], { n: 28, ...IR, T: 2, c: [1.5, 0.82, 0.36] });
   
  for (const [y, r, w] of [[0.62, 3.62, 0.1], [1.5, 3.14, 0.16], [6.05, 1.84, 0.34]]) g.lathe([[r - 0.06, y], [r + 0.1, y + 0.02], [r + 0.07, y + w], [r - 0.08, y + w + 0.02]], { ...m, c: 0.9 });
  const at = (a, y, r) => [sin(a) * r, y, cos(a) * r], R = (y) => { const P = [[3.6, 0.7], [3.14, 1.5], [2.74, 2.55], [2.46, 3.7], [2.18, 4.9], [1.84, 6.1]]; let i = 1; while (i < 5 && P[i][1] < y) i++; const [a, b] = [P[i - 1], P[i]]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); };
  times(22, (i) => { const a = (i / 22) * TAU; rivet(g, at(a, 1.14, 3.39), [sin(a), 0.2, cos(a)], 0.17, 'iron'); }); times(20, (i) => { const a = (i / 20) * TAU; rivet(g, at(a, 6.22, 1.97), [sin(a), 0.2, cos(a)], 0.13, 'iron'); });
  // four straps, riveted
  times(4, (k) => { const a = 0.06 + (k * PI) / 2; sweep(g, times(7, (i) => { const y = 0.62 + (i / 6) * 5.45; return at(a, y, R(max(0.7, y)) + 0.05); }), SQUARE(0.46, 0.36), { ...iron, c: 1.2, up: [sin(a), 0.2, cos(a)] }); times(8, (i) => { const y = 1.0 + i * 0.68; rivet(g, at(a, y, R(y) + 0.23), [sin(a), 0.2, cos(a)], 0.14, 'iron'); }); });
  // the eyes that the side chains are made fast to, the ring and three links
  both((s) => { rod(g, times(13, (i) => { const b = (i / 12) * TAU; return [s * (2.9 + 0.3 * cos(b)), 2.75 + 0.3 * sin(b), 0.5]; }), 0.1, 6); });
  rod(g, times(21, (i) => { const b = (i / 20) * TAU; return [cos(b) * 0.72, 8.72 + sin(b) * 0.72, 0]; }), 0.17, 7); chain(g, [[0, 9.2, 0], [0, 12.1, 0]], { L: 1.25, r: 0.14, n: 6, fat: 0.32 });
  grime(g, ([x, y, z], n) => (n[1] > 0.3 ? 0 : 0.18));
  warm(g, (x, y, z) => clamp(1.15 - y / 1.1) * 0.9);
};

export const HALLS = [(make) => {
  /* ---------- the bell. Its lip is at 0 ---------- */
  // It leans back a little, so that one sees up into it from the floor of the court
  make('halls', 'hallSnuffBell', (G) => G.at({ r: [0, 0.4014, 0] }, () => G.at({ p: [0, 9.2, 0], r: [-0.13, 0, 0] }, () => G.at({ p: [0, -9.2, 0] }, () => G.at({ r: [0, -0.4014, 0] }, () => bell(G))))), up);

  /* ---------- the gantry: a girder 27 m from pier to pier, its underside 20.9 m up ---------- */
  const girder = (g) => {
    const X = 13.9, y0 = 20.95, y1 = 23.0, box = (p, s, c = 0.5, bevel = 0.03) => g.box(p, s, { ...IR, T: 2, bevel, c: [c * 2.3, c * 2.0, c * 1.7] });
    both((q) => {
      const z = q * 0.8; for (const y of [y0, y1]) { box([0, y, z], [2 * X, 0.42, 0.1]); box([0, y + (y === y0 ? -0.2 : 0.2), z], [2 * X, 0.1, 0.5], 0.62); }
      const N = 12, w = (2 * X) / N; times(N, (i) => { const x = (i - (N - 1) / 2) * w; both((s) => sweep(g, [[x - s * w / 2, y0 + 0.2, z + s * 0.05], [x + s * w / 2, y1 - 0.2, z + s * 0.05]], SQUARE(0.18, 0.09), { ...iron, up: [0, 0, 1], cap: false })); rivet(g, [x, (y0 + y1) / 2, z + q * 0.1], [0, 0, q], 0.1, 'iron'); }); times(N + 1, (i) => box([(i - N / 2) * w, (y0 + y1) / 2, z], [0.2, y1 - y0, 0.2]));
      // the braces come out of the piers
      both((s) => { const A = (r) => times(12, (i) => { const a = (i / 11) * PI / 2; return [s * (X - 0.2 - r * (1 - cos(a))), 15.2 + (r - 0.25) * sin(a), z]; }); sweep(g, A(6.2), SQUARE(0.62, 0.34), { ...iron, up: [0, 0, 1] }); sweep(g, A(6.0).map(([x, y]) => [x, y - 0.3, z]), SQUARE(0.14, 0.62), { ...iron, c: [0.95, 0.86, 0.74], up: [0, 0, 1] }); sweep(g, [[s * (X - 0.4), y0 - 0.2, z], [s * (X - 2.3), 19.2, z]], SQUARE(0.34, 0.3), { ...iron, up: [0, 0, 1] });
        box([s * (X - 0.12), 18, z], [0.3, 6, 0.3]); times(5, (i) => { const p = A(6.2)[1 + i * 2]; rivet(g, [p[0], p[1], z + q * 0.2], [0, 0, q], 0.1, 'iron'); }); g.at({ p: [s * (X - 0.2), 14.2, z] }, () => { slab(g, [0, 0.75, 0], [1.0, 0.5, 0.72]); slab(g, [s * 0.14, 0.3, 0], [0.72, 0.46, 0.6]); slab(g, [s * 0.26, -0.08, 0], [0.44, 0.36, 0.46]); }); });
    });
    times(9, (i) => box([(i - 4) * 3, y0 - 0.1, 0], [0.18, 0.14, 1.5], 0.4, 0)); times(9, (i) => box([(i - 4) * 3, y1 + 0.1, 0], [0.18, 0.14, 1.5], 0.4, 0));
    // the plate the bell hangs from, and the two collars that the chains run over
    box([0, 21.95, 0], [1.6, 3.1, 2.1], 0.46, 0.06); box([0, 20.3, 0], [1.1, 0.5, 1.2], 0.5, 0.06); both((q) => times(3, (i) => both((s) => rivet(g, [s * 0.62, 20.75 + i * 1.2, q * 1.06], [0, 0, q], 0.12, 'iron'))));
    both((s) => g.at({ p: [s * 7.5, 21.5, 0], r: [0, PI / 2, 0] }, () => { const P = times(28, (i) => { const a = (i / 28) * TAU, x = cos(a), y = sin(a), k = 1 / (abs(x) ** 3.2 + abs(y) ** 3.2) ** (1 / 3.2); return [x * k * 1.28, y * k * 2.0, 0]; }); sweep(g, P, SQUARE(0.24, 0.86), { ...iron, c: 1.1, up: [0, 0, 1], closed: true }); for (const z of [-0.42, 0.42]) sweep(g, P.map(([x, y]) => [x * 1.07, y * 1.05, z]), SQUARE(0.3, 0.13), { ...iron, c: 1.5, up: [0, 0, 1], closed: true }); }));
    warm(g, (x, y, z) => clamp((21 - y) / 6) * 0.35);
  };

  /* ---------- the pier: base, band, walk, shaft, cap ---------- */
  const pier = (g) => {
    const w = 3.1, face = (y0, y1, s, k) => { stack(g, [0, 0], [s, s], y0, y1, { h: 0.41, len: 0.8, wild: 0.006, lo: 0.82 }); if (k) for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) times(Math.round((y1 - y0) / 1.8), (i, a, n = Math.round((y1 - y0) / 1.8), h = (y1 - y0) / n) => slab(g, [x * (s / 2 - 0.16), y0 + (i + 0.5) * h, z * (s / 2 - 0.16)], [0.5, h - 0.02, 0.5], { bevel: 0, c: g.R(0.9, 1.05) })); };
    stack(g, [0, 0], [3.9, 3.9], 0, 1.7, { h: 0.57, len: 1.25, wild: 0.008, lo: 0.82 }); mould(g, [0, 1.7, 0], [3.3, 3.3], [[0.3, 0.26], [0.2, 0.2], [0.08, 0.2]], { cuts: 3 });
    face(2.3, 9.4, w, true); mould(g, [0, 9.4, 0], [w, w], [[0.1, 0.16], [0.22, 0.16]], { cuts: 3 }); g.box([0, 10.2, 0], [w + 0.24, 0.96, w + 0.24], { ...D, bevel: 0.02, c: 0.62, T: 4 }); times(4, (i) => g.at({ r: [0, (i * PI) / 2, 0] }, () => band(g, w + 0.2, 10.2, w / 2 + 0.12, 0.96))); mould(g, [0, 10.68, 0], [w, w], [[0.22, 0.16], [0.36, 0.2], [0.5, 0.26]], { cuts: 3 });
    stack(g, [0, 0], [3.75, 3.75], 11.3, 12.1, { h: 0.4, len: 1.1, wild: 0.006, lo: 0.82 }); stack(g, [0, 0], [3.5, 3.5], 12.1, 13.1, { h: 0.5, len: 1.1, wild: 0.006, lo: 0.82 }); mould(g, [0, 13.1, 0], [3.1, 3.1], [[0.26, 0.16], [0.14, 0.14]], { cuts: 3 });
    face(13.4, 20.2, w, true); mould(g, [0, 20.2, 0], [w, w], [[0.12, 0.2], [0.28, 0.24], [0.12, 0.16]], { cuts: 3 });
    face(20.8, 23.3, 2.86, true); mould(g, [0, 23.3, 0], [2.86, 2.86], [[0.12, 0.22], [0.3, 0.26], [0.46, 0.42]], { cuts: 3 }); slab(g, [-0.9, 24.28, 0.6], [1.6, 0.26, 2.2], { bevel: 0.08 });
   
  };
  // What stands and hangs in one place only is made here too, in the metres of the court: the gantry's middle is at (6.4, -12.6), turned by -0.4014
  const court = (g, fn) => g.at({ p: [-0.968, 0, 14.099], r: [0, 0.4014, 0] }, fn), px = (u, d) => [1.41 + ((u - 1288) * d) / 1660, 40.36 - d], row = (v, d) => 10.6 - ((v - 560) * d) / 1660;
  const jamb = (g, x, top, h0 = 0) => { stack(g, [x, 0], [0.98, 1.2], 0.5, top, { h: 0.42, len: 0.7, wild: 0.01 }); mould(g, [x, h0, 0], [1.0, 1.24], [[0.18, 0.3], [0.08, 0.2]]); slab(g, [x, 4.42, 0], [1.24, 0.26, 1.46]); };
  // broken walls on the walk, from the columns and the row they reach
  const stumps = (g, d, L, deep = 1.15) => { for (const [a, b, top, e = 0] of L) { const [x0, z] = px(a, d), [x1] = px(b, d), y = row(top, d); stack(g, [(x0 + x1) / 2, z + e / 2], [x1 - x0, deep + e], 10.8, y, { h: 0.43, len: 0.78, wild: 0.02, lo: 0.62, hi: 0.92 }); for (let i = 0; i < 2; i++) g.at({ p: [g.R(x0 + 0.25, x1 - 0.2), y + 0.08, z + g.R(-0.3, 0.35)], r: [g.R(-0.1, 0.1), g.R(-0.4, 0.4), g.R(-0.12, 0.12)] }, () => slab(g, [0, 0, 0], [g.R(0.35, 0.65), g.R(0.2, 0.42), g.R(0.5, 0.8)], { bevel: 0.07, c: g.R(0.85, 1) })); } };
  const ruins = (g) => {
    stumps(g, 47, [[416, 446, 446], [430, 447, 414], [446, 472, 336], [470, 494, 306], [492, 515, 300, 0.24], [514, 545, 342]]); { const [x, z] = px(441, 47); slab(g, [x, row(344, 47), z], [0.62, 0.7, 1.0], { bevel: 0.08 }); }
    { const [x, z] = px(602, 47), y = row(384, 47); slab(g, [px(531, 47)[0], y - 0.1, z], [0.95, 0.26, 1.5]); for (let i = 0; i < 4; i++) { const a = PI - 0.14 - i * 0.29; g.at({ p: [x + cos(a) * 1.62, y + sin(a) * 1.62, z], r: [0, 0, a] }, () => slab(g, [0, 0, 0], [0.4, 0.45, 0.95], { bevel: 0.04 })); } }
    stumps(g, 43.2, [[214, 238, 404], [236, 258, 440], [256, 274, 470]], 1.0);
    // the arch at the left end, whose far corner has come down in steps
    { const a = [-27.8, 1.2], b = [-27.25, -3.5], L = hypot(b[0] - a[0], b[1] - a[1]), H = (x) => (x < 0.75 ? 7.4 : x < 1.15 ? 6.9 : x < 1.6 ? 6.3 : x < 2.05 ? 5.6 : 5.0); g.at({ p: [(a[0] + b[0]) / 2, 10.8, (a[1] + b[1]) / 2], r: [0, Math.atan2(a[1] - b[1], b[0] - a[0]), 0], s: 1.12 }, () => {
      arch(g, { W: L / 1.12 + 0.6, half: 1.5, spring: 4.5, top: 7.4, Z: 0.52, ring: 0.38, n: 11, crest: H }); plate(g, [...times(13, (k) => round(1.78, 4.5)(k / 12).slice(0, 2)), [2.3, 4.5], [2.3, 4.95], [2.0, 5.5], [1.55, 6.2], [1.1, 6.8], [0.7, 7.3], [-2.35, 7.3], [-2.35, 4.5]], -0.46, 0.46, { ...D, T: 5, bevel: 0, c: 0.5 });
      both((s) => jamb(g, s * 1.98, 4.4)); slab(g, [-0.85, 7.5, 0], [3.1, 0.2, 1.3], { cuts: 3 }); slab(g, [-0.95, 7.7, 0], [3.0, 0.22, 1.5], { cuts: 3 }); for (const [x, y, w] of [[0.95, 7.0, 0.5], [1.4, 6.42, 0.5], [1.85, 5.75, 0.5], [2.2, 5.15, 0.45]]) g.at({ p: [x, y, 0], r: [0, g.R(-0.2, 0.2), g.R(-0.12, 0.12)] }, () => slab(g, [0, 0, 0], [w, 0.34, 1.05], { bevel: 0.06 })); }); }
    stumps(g, 46.4, [[2296, 2331, 168], [2329, 2347, 206], [2345, 2363, 262], [2361, 2379, 312], [2300, 2376, 330]], 1.3); stumps(g, 51.2, [[608, 641, 394], [640, 661, 416], [660, 681, 442]], 1.0); stumps(g, 67, [[1696, 1727, 392], [1672, 1697, 440], [1652, 1673, 468], [1632, 1653, 490], [1614, 1633, 506]], 1.1); { const [x, z] = px(1712, 67); mould(g, [x, row(396, 67), z], [1.3, 1.2], [[0.08, 0.2], [0.2, 0.22]]); g.at({ p: [x + 0.25, row(380, 67), z], r: [0, 0.1, 0.32] }, () => slab(g, [0, 0, 0], [1.3, 0.4, 1.2], { bevel: 0.08 })); }
  };
  // the great pier at the right: a plinth, two shafts before a plain wall, and over them masonry that has lost its corner
  const corner = (g) => {
    stack(g, [19.95, 7.0], [1.9, 1.8], 0, 6.5, { h: 0.45, len: 0.8, wild: 0.01 }); stack(g, [21.3, 7.3], [1.1, 1.2], 0, 6.5, { h: 0.45, len: 0.8, wild: 0.01 }); { const P = (h, y, H) => times(11, (i) => { const t = i / 10, q = t < 0.5 ? t * 2 : 2 - t * 2; return [18.93, y + H * q ** 0.85, 7.0 + (t < 0.5 ? -1 : 1) * h * (1 - q ** 1.8)]; }); for (const [w, y, H, k] of [[0.62, 4.3, 1.3, 0.16], [0.42, 4.2, 1.0, 0.1]]) sweep(g, [[18.93, 1.3, 7.0 - w], [18.93, 3, 7.0 - w], ...P(w, y, H), [18.93, 3, 7.0 + w], [18.93, 1.3, 7.0 + w]], SQUARE(k, 0.18), { ...D, up: [1, 0, 0], T: 2 }); slab(g, [18.9, 1.2, 7.0], [0.3, 0.2, 1.7]); } slab(g, [19.95, 0.42, 7.3], [2.4, 0.84, 2.5]); mould(g, [19.9, 0.84, 7.35], [2.2, 2.3], [[0.14, 0.14], [0.05, 0.14]]); slab(g, [19.62, 3.8, 8.0], [0.42, 5.4, 0.3], { bevel: 0.03, T: 2.4 });
    shaft(g, [19.0, 1.0, 8.25], 0.28, 5.5, { n: 14, head: 0.7 }); shaft(g, [20.22, 1.0, 8.3], 0.25, 5.5, { n: 14, head: 0.7 }); mould(g, [19.7, 6.48, 7.5], [2.3, 2.3], [[0.1, 0.16], [0.24, 0.2], [0.36, 0.26]], { cuts: 3 });
    stack(g, [19.75, 7.45], [1.75, 2.0], 7.1, 10.35, { h: 0.42, len: 0.8, wild: 0.03, jog: 0.16 }); stack(g, [21.25, 7.3], [1.4, 1.9], 7.0, 11.9, { h: 0.43, len: 0.85, wild: 0.012 });
    for (const [x, y, w, h, q] of [[19.3, 9.5, 0.85, 0.5, 0.09], [20.05, 9.15, 0.9, 0.46, -0.1], [19.45, 8.72, 0.72, 0.52, 0.14], [20.25, 9.75, 0.62, 0.42, -0.08], [20.0, 8.3, 0.84, 0.46, 0.16], [19.3, 7.95, 0.6, 0.4, -0.12]]) g.at({ p: [x, y, 8.36], r: [q, q * 1.6, q] }, () => slab(g, [0, 0, 0], [w, h, 0.62], { bevel: 0.1, c: g.R(0.75, 1.0) }));
    mould(g, [19.8, 10.3, 7.45], [2.6, 2.0], [[0.12, 0.16], [0.24, 0.16]], { cuts: 3 }); g.box([19.8, 11.05, 7.45], [2.8, 0.9, 2.2], { ...D, bevel: 0.03, c: 0.7, T: 4 }); g.at({ p: [19.8, 0, 7.45] }, () => band(g, 2.7, 11.02, 1.14, 0.8)); mould(g, [19.7, 11.42, 7.45], [2.7, 2.1], [[0.14, 0.18], [0.3, 0.2], [0.42, 0.3]], { cuts: 3 });
  };
  // between the first arch and the second: wall, two shafts under one ledge, and a corner broken out over them
  const flank = (g) => {
    stack(g, [-21.45, -3.5], [2.0, 1.3], UP, 7.0, { h: 0.45, len: 0.8, wild: 0.012 }); slab(g, [-21.5, UP + 0.3, -3.1], [2.3, 0.6, 1.8]); for (const [x, q] of [[-22.12, 0.29], [-21.2, 0.29]]) shaft(g, [x, UP + 0.55, -2.55], q, 5.35, { n: 14, head: 0.75 });
    mould(g, [-21.5, 6.98, -3.05], [2.0, 1.4], [[0.1, 0.14], [0.22, 0.18]], { cuts: 3 }); stack(g, [-21.45, -3.3], [2.0, 1.4], 7.3, 10.4, { h: 0.43, len: 0.8, wild: 0.04, jog: 0.16 });
    for (const [x, y, w, h, q] of [[-21.9, 7.7, 1.1, 0.75, 0.05], [-21.2, 8.25, 0.9, 0.6, -0.14], [-21.75, 9.0, 0.8, 0.5, 0.2], [-20.85, 8.95, 0.6, 0.55, 0.12], [-21.3, 9.6, 0.9, 0.4, -0.1]]) g.at({ p: [x, y, -2.5], r: [q * 0.6, q * 2, q] }, () => slab(g, [0, 0, 0], [w, h, 0.6], { bevel: 0.1, c: g.R(0.8, 1) }));
  };
  make('halls', 'hallSnuffGantry', (g) => { girder(g); g.at({ p: [-15.1, 0, 0] }, pier); g.at({ p: [15.1, 0, 0], s: [0.85, 1, 0.85] }, pier); }, o);
  // set down on the same spot as the gantry
  make('halls', 'hallSnuffRuins', (g) => court(g, () => { ruins(g); corner(g); flank(g); }), up);
  // Wax that came over a rail, down between its balusters, out over the ledge and off the edge of it, all of one piece. runs: [along, how thick] down to the
  // floor; lips: [along, how long]; sheet: from where to where it lies on the ledge; ice: [along, how long, how thick]
  const pour = (g, seed, { p, yaw, W, y = 1.42, runs = [], lips = [], sheet, reach = 1.08, ice = [], tris = 1100 }) => g.at({ p, r: [0, yaw, 0] }, () => {
    const L = new Lump(seed), q = (a, b) => a + L.R() * (b - a), point = (r, tip = 0.02) => (t) => max(tip, r * (t < 0.3 ? 1.35 - 0.9 * t : 1.08 * (1 - (t - 0.3) / 0.71) ** 0.62)); if (W) for (let x = -W / 2; x <= W / 2; x += 0.24) L.blob([x, y + 0.01, q(-0.12, 0.1)], [q(0.2, 0.34), 0.035, q(0.22, 0.32)], 0.08);
    for (const [x, l, r = 0.075] of lips) L.run([[x, y, 0.14], [x, y - 0.05, 0.36], [x + 0.02, y - l * 0.6, 0.4], [x + 0.02, y - l, 0.38]], point(r * 1.25, 0.024), 0.14);
    // down through the rail: narrow at the top, spreading as it falls, one skin over all of it
    for (const [x0, r0] of runs) { for (const k of [-1, -0.45, 0.1, 0.6, 1.1]) { const x = x0 + k * r0 * 0.8, r = r0 * q(0.5, 0.75), j = k * r0 * q(0.9, 1.5); L.run([[x, y + 0.02, 0.06], [x, y - 0.1, 0.34], [x + j * 0.35, y * 0.55, 0.4], [x + j, 0.26, 0.46], [x + j * 1.9, 0.05, 0.74], [x + j * 2.4, 0.02, reach - 0.12]], (t) => r * 0.72 * (0.85 - 0.35 * sin(min(1, t * 1.4) * 3.1) + 0.5 * max(0, t - 0.6)), 0.1); } }
    if (sheet) for (let x = sheet[0]; x <= sheet[1]; x += 0.2) for (const z of [0.52, 0.78, reach - 0.12]) if (abs(x - (sheet[0] + sheet[1]) / 2) / (sheet[1] - sheet[0]) < 0.5 - 0.16 * L.R() - (z < 0.6 ? 0.08 : 0)) L.blob([x, 0.02, z], [q(0.16, 0.34), 0.04, q(0.12, 0.24)], 0.1);
    for (const [x, l, r = 0.08] of ice) L.run([[x * 0.94, 0.03, reach - 0.3], [x, 0.02, reach - 0.02], [x + 0.01, -0.14, reach + 0.05], [x + 0.02, -l * 0.55, reach + 0.05], [x + 0.03, -l, reach + 0.04]], point(r * 0.78, 0.018), 0.12), L.run([[x + r * 1.3, -0.03, reach - 0.1], [x + r * 1.4, -0.16, reach + 0.03], [x + r * 1.45, -l * q(0.25, 0.6), reach + 0.03]], point(r * 0.4, 0.016), 0.08);
    L.cast(g, { cell: 0.038, tris, T: 1.4, look: (P, n) => ivory(P, n).map((v, i) => v * 0.64 * (0.86 - 0.12 * min(2, max(0, -P[1]))) * (0.84 + 0.18 * sin(P[0] * 19 + 1.5 * sin(P[1] * 2.1)) * (1 - abs(n[1]))) * (0.8 + 0.25 * max(0, n[2])) * [0.95, 0.95, 1.0][i]) });
  });
  // what has run over a rail and lies on the ledge outside it, and hangs off that
  make('halls', 'hallSnuffSheet', (g) => slab(g, [0, -0.2, 0.3], [0.3, 0.1, 0.3]), up);
  make('halls', 'hallSnuffSheet', (g) => pour(g, 31, { p: [0, 0, 0], yaw: 0, sheet: [-1.55, 1.5], ice: [[-1.25, 0.8, 0.1], [-0.72, 1.5, 0.13], [-0.4, 0.6, 0.1], [0.0, 1.7, 0.18], [0.26, 2.8, 0.24], [0.52, 1.7, 0.16], [0.95, 1.0, 0.12], [1.28, 0.45, 0.08]], tris: 2800 }), { part: 'wax', deep: 0, origin: 'base', ground: false });

  // over the front rail, all of one piece: on the rail, down through it, over the ledge and off that
  make('halls', 'hallSnuffPour', (g) => slab(g, [0, -0.2, 0.3], [0.3, 0.1, 0.3]), up);
  make('halls', 'hallSnuffPour', (g) => pour(g, 71, { p: [0, 0, 0], yaw: 0, W: 3.5, y: 1.4, lips: [[-1.6, 0.35], [-1.35, 0.6], [-1.0, 0.28], [-0.8, 0.8, 0.07], [1.35, 0.75, 0.07], [1.62, 0.4]], runs: [[-0.5, 0.2], [0.05, 0.16], [0.62, 0.27], [1.05, 0.14]], reach: 1.2, sheet: [-1.75, 1.95], ice: [[-1.45, 0.7, 0.1], [-1.0, 1.5, 0.14], [-0.55, 1.0, 0.12], [-0.05, 1.7, 0.15], [0.35, 3.1, 0.3], [0.7, 2.7, 0.27], [1.12, 1.6, 0.14], [1.6, 1.3, 0.12], [1.85, 0.5, 0.08]], tris: 11000 }), { part: 'wax', deep: 0, origin: 'base', ground: false });
  make('halls', 'hallSnuffPourB', (g) => slab(g, [0, -0.2, 0.3], [0.3, 0.1, 0.3]), up);
  make('halls', 'hallSnuffPourB', (g) => pour(g, 83, { p: [0, 0, 0], yaw: 0, W: 2.2, y: 1.4, lips: [[-1.0, 0.5], [-0.72, 0.75, 0.08], [-0.32, 0.9, 0.09], [0.78, 0.7, 0.08], [0.98, 0.35]], runs: [[0.3, 0.24]], reach: 1.2, sheet: [-1.15, 1.3], ice: [[-0.95, 1.2, 0.1], [-0.6, 1.2, 0.11], [0.0, 1.8, 0.2], [0.3, 2.6, 0.28], [0.62, 1.7, 0.16], [0.95, 1.4, 0.1], [1.15, 0.9, 0.08]], tris: 8000 }), { part: 'wax', deep: 0, origin: 'base', ground: false });
  // Wax over the ledge of the walk: one or two great tongues and a few small ones, all of one skin. Set down like hallFlowRailA
  const look = (P, n) => ivory(P, n).map((v, i) => v * 0.66 * (0.88 + 0.2 * sin(P[0] * 17 + 1.7 * sin(P[1] * 2.3)) * (1 - abs(n[1]))) * (0.82 + 0.22 * max(0, n[2])) * [0.97, 0.96, 0.98][i]);
  const hang = (name, seed, T, W = 1.05) => { make('halls', name, (g) => slab(g, [0, -0.2, 0.05], [0.3, 0.1, 0.1]), up); make('halls', name, (g) => { const L = new Lump(seed), q = (a, b) => a + L.R() * (b - a); for (let x = -W; x <= W; x += 0.2) L.blob([x, 0.02, q(-0.12, 0.06)], [q(0.16, 0.28), 0.035, q(0.16, 0.26)], 0.08);
    for (const [x, l, r] of T) { const j = q(-0.05, 0.05); const f = (r, l, x, k) => L.run([[x, -0.04, -0.05], [x, -0.05, 0.16], [x + j * 0.3, -0.16, 0.235], [x + j, -l * 0.55, 0.25], [x + j * 1.2, -l, 0.24]], (t) => max(0.016, r * (t < 0.34 ? 1.3 - t : 0.96 * (1 - (t - 0.34) / 0.67) ** 0.75)), k); f(r * 0.72, l, x, 0.1); f(r * 0.4, l * q(0.35, 0.75), x - r * q(0.9, 1.5), 0.07); f(r * 0.36, l * q(0.25, 0.6), x + r * q(0.9, 1.6), 0.07); } L.cast(g, { cell: 0.036, tris: 3600, T: 1.4, look }); }, { part: 'wax', deep: 0, origin: 'base', ground: false }); };
  hang('hallSnuffHangA', 131, [[-0.95, 0.5, 0.09], [-0.62, 1.15, 0.14], [-0.12, 2.15, 0.23], [0.2, 1.35, 0.15], [0.6, 0.8, 0.12], [0.95, 0.35, 0.08]]);
  hang('hallSnuffHangB', 137, [[-0.95, 0.4, 0.08], [-0.55, 1.6, 0.19], [-0.2, 0.7, 0.11], [0.38, 1.95, 0.2], [0.68, 1.1, 0.12], [0.98, 0.6, 0.09]]);
  // Great candles that have melted over a rail (its top 1.42 up) and down to the floor in front of it, where the wax spreads. Their wicks: see melt() in js/halls/snuffer.js
  const melt = (name, seed, S, wide, far) => { make('halls', name, (g) => slab(g, [0, 0.6, 0.1], [0.3, 0.3, 0.2]), up); make('halls', name, (g) => { const L = new Lump(seed), q = (a, b) => a + L.R() * (b - a), Y = 1.42;
    for (let x = -wide * 0.55; x <= wide * 0.55; x += 0.2) L.blob([x, Y + 0.02, q(-0.12, 0.08)], [q(0.18, 0.3), 0.04, q(0.2, 0.3)], 0.09);
    for (const [x, z, r, h] of S) { L.stump([x, Y, z], r, h, { k: 0.12, crater: 0.5, lean: [q(-0.04, 0.04), q(-0.03, 0.03)] }); for (let i = 0; i < 5; i++) { const a = q(0, TAU), l = h * q(0.35, 0.95); L.run([[x + sin(a) * r * 0.9, Y + h - 0.03, z + cos(a) * r * 0.9], [x + sin(a) * r * 1.08, Y + h - l * 0.5, z + cos(a) * r * 1.08], [x + sin(a) * r * 1.2, Y + h - l, z + cos(a) * r * 1.2]], (t) => r * (0.2 + 0.12 * t), 0.06); } }
    const N = Math.round(wide / 0.14); for (let i = 0; i <= N; i++) { const u = i / N - 0.5, x = u * wide, j = u * wide * q(-0.2, 0.35) + q(-0.07, 0.07), r = q(0.06, 0.21) * (1.2 - abs(u) * 0.9), stop = abs(u) > 0.3 ? q(0.35, 0.8) : 0; if (stop) L.run([[x, Y, 0.1], [x, Y - 0.06, 0.34], [x + j * 0.3, Y - stop * 0.6, 0.38], [x + j * 0.4, Y - stop, 0.36]], (t) => max(0.02, r * 0.8 * (1.2 - t)), 0.13); else L.run([[x, Y + 0.02, 0.02], [x, Y - 0.1, 0.32], [x + j * 0.35, Y * 0.55, 0.38], [x + j * 0.8, 0.2, 0.5], [x + j * 1.5, 0.05, 0.8], [x + j * 2.1, 0.0, 0.8 + far * q(0.4, 1)]], (t) => r * 0.62 * (1 - 0.5 * sin(min(1, t * 1.5) * 3) - 0.35 * max(0, t - 0.7)), 0.07); }
    for (let i = 0; i < 26; i++) { const a = q(-1.45, 1.45), d = q(0.1, 1) ** 0.7, u = sin(a) * d * (wide * 0.5 + far * 0.55), v = 0.5 + cos(a) * d * far; L.blob([u, 0.005, v], [q(0.16, 0.42), 0.035, q(0.14, 0.34)], 0.12); }
    L.cast(g, { cell: 0.042, tris: 8000, T: 1.4, look: (P, n) => look(P, n).map((v) => v * (P[1] > 1.6 ? 1 : 0.8)) }); }, { part: 'wax', deep: 0, origin: 'base', ground: false }); };
  melt('hallSnuffMeltA', 211, [[-0.1, -0.04, 0.19, 0.8], [0.3, 0.02, 0.12, 0.34]], 1.5, 1.3); melt('hallSnuffMeltB', 223, [[-0.42, 0, 0.14, 0.36], [0.05, -0.02, 0.2, 0.55], [0.5, 0.03, 0.12, 0.26]], 1.9, 1.6);
  // Wax down the round steps, from the landing to the floor. The foot of the lowest riser is at z 0; up is towards -z
  make('halls', 'hallSnuffStep', (g) => slab(g, [0, 0.02, -0.3], [0.3, 0.1, 0.1]), up);
  make('halls', 'hallSnuffStep', (g) => { const L = new Lump(307), q = (a, b) => a + L.R() * (b - a), H = UP / 6, D2 = 0.383; for (let i = 0; i < 7; i++) { const y = min(6, i + 1) * H, z = -i * D2, w = 0.3 + 0.12 * q(-1, 1) + (i === 6 ? 0.25 : 0), c = 0.16 * sin(i * 1.7); for (let j = 0; j < 5; j++) L.blob([c + q(-w, w), y + 0.004, z - q(0.08, 0.34)], [q(0.14, 0.26), 0.035, q(0.1, 0.2)], 0.08); if (i < 6) for (let j = 0; j < 4; j++) { const x = c + q(-w, w) * 1.1; L.run([[x, y + 0.012, z - 0.14], [x, y, z + 0.02], [x + 0.02, y - H * 0.55, z + 0.05], [x + 0.03, y - H * (j % 3 ? 0.98 : 0.6), z + 0.06]], (t) => 0.075 - 0.035 * t, 0.07); } }
    for (let i = 0; i < 16; i++) { const a = q(-1.4, 1.4), d = q(0.1, 1) ** 0.7; L.blob([sin(a) * d * 0.95, 0.005, 0.08 + cos(a) * d * 0.75], [q(0.14, 0.34), 0.032, q(0.12, 0.28)], 0.1); } L.cast(g, { cell: 0.045, tris: 4200, T: 1.4, look }); }, { part: 'wax', deep: 0, origin: 'base', ground: false });
  // seventy centimetres of the balustrade: one stout baluster between its plinth and its coping
  make('halls', 'hallSnuffRail', (g) => { const O = { ...D, bevel: 0, T: 14, c: 1.05 }; g.box([0, 0.09, 0], [0.7, 0.18, 0.66], O); g.box([0, 0.23, 0], [0.7, 0.1, 0.5], { ...O, c: 0.85 }); g.box([0, 1.335, 0], [0.7, 0.15, 0.6], { ...O, T: 5, c: 1.4 }); g.box([0, 1.235, 0], [0.7, 0.06, 0.46], { ...O, c: 0.7 });
    slab(g, [0, 0.33, 0], [0.36, 0.1, 0.36], { bevel: 0.02 }); slab(g, [0, 1.17, 0], [0.32, 0.08, 0.32], { bevel: 0.02 }); g.lathe([[0.14, 0.37], [0.15, 0.4], [0.09, 0.43], [0.09, 0.47], [0.125, 0.53], [0.142, 0.61], [0.128, 0.71], [0.098, 0.82], [0.074, 0.94], [0.07, 0.99], [0.115, 1.01], [0.115, 1.06], [0.085, 1.13]], { n: 14, ...D, T: 6, c: 0.85 }); grime(g, ([x, y, z]) => (y > 0.28 && y < 1.16 ? 0.12 : 0)); }, up);
  // three metres of a plain wall, coursed and jointed like the piers, with a moulded top. Its foot at 0
  make('halls', 'hallSnuffWall', (g) => { g.box([0, 4.45, -0.35], [3, 8.9, 0.6], { ...D, bevel: 0, T: 7, c: 0.5, skip: '-y' }); bond(g, { y0: 0, y1: 8.3, h: 0.42, len: 0.84, wild: 0.008, lo: 0.6, hi: 0.86, spans: () => [[-1.5, 1.5]], at: (x, y) => [[x, y, 0], [0, 0, 1]] }); slab(g, [0, 8.42, -0.2], [3, 0.2, 0.7], { bevel: 0.03 }); slab(g, [0, 8.68, -0.15], [3, 0.3, 0.9], { bevel: 0.04 }); grime(g, ([, y]) => (y < 0.7 ? 0.25 * (1 - y / 0.7) : 0)); }, o);
  // two metres of the ledge under the front rail: a slab, a band of scrolls and a moulding. Its top is at 0
  make('halls', 'hallSnuffFrieze', (g) => {
    slab(g, [0, -0.2, -0.05], [1.99, 0.4, 1.0], { c: 0.62 }); slab(g, [0, -0.47, -0.08], [2, 0.14, 0.92], { cuts: 2, c: 0.5 }); g.box([0, -0.88, -0.14], [2, 0.72, 0.9], { ...D, bevel: 0, c: 0.36, T: 4 }); slab(g, [0, -1.32, -0.08], [2, 0.18, 0.96], { cuts: 2, c: 0.5 }); g.box([0, -1.55, -0.14], [2, 0.3, 0.9], { ...D, bevel: 0, c: 0.4, T: 4 });
    const G = { ...D, T: 1.5, c: [0.85, 0.74, 0.54] }; times(4, (i) => { const s = i % 2 ? -1 : 1, x = -0.75 + i * 0.5, P = times(13, (k) => { const t = k / 12, a = t * 8.2, q = 0.2 * (1 - 0.82 * t); return [x + cos(a + (s > 0 ? PI : 0)) * q * 1.15, -0.88 + s * sin(a) * q * 1.2, 0.31]; }); sweep(g, P, SQUARE(0.05, 0.07), { ...G, up: [0, 0, 1], cap: false }); sweep(g, [[x - 0.23, -0.88, 0.31], [x - 0.12, -0.88 - s * 0.26, 0.31], [x + 0.1, -0.88 - s * 0.24, 0.31], [x + 0.27, -0.88, 0.31]], SQUARE(0.05, 0.07), { ...G, up: [0, 0, 1], cap: false }); });
  }, up);
  // a flat arch of nine metres, from one group of columns to the next, with the wall it carries. It springs at 0
  make('halls', 'hallSnuffVault', (g) => {
    const h = 4.2, e = 1.95, R = (h * h + e * e) / (2 * e), b = Math.asin(h / R), A = (k = 0) => (t) => { const a = -b + 2 * b * t; return [sin(a) * (R + k), cos(a) * (R + k) - (R - e), sin(a), cos(a)]; };
    voussoirs(g, A(), 17, 0.46, -0.72, 0.72, { ...D, bevel: 0.035, gap: 0.012, wild: 0.012, T: 2.6 }); for (const f of [1, -1]) sweep(g, times(15, (k) => { const [x, y] = A(0.5)(k / 14); return [x, y, f * 0.74]; }), SQUARE(0.13, 0.16), { ...D, up: [0, 0, 1], cap: false, T: 2.4 });
    plate(g, [...times(13, (k) => A(0.3)(k / 12).slice(0, 2)), [4.9, 0], [4.9, 4.4], [-4.9, 4.4], [-4.9, 0]], -0.6, 0.6, { ...D, T: 5, bevel: 0, c: 0.8 }); both((s) => { slab(g, [s * 4.55, 0.12, 0], [1.1, 0.24, 1.6]); stack(g, [s * 4.78, 0], [0.7, 1.4], 0.24, 4.4, { h: 0.55, len: 0.8, wild: 0.03, jog: 0.12 }); for (const [x, y, w] of [[4.7, 4.85, 0.9], [3.9, 4.78, 0.7]]) g.at({ p: [s * x, y, 0], r: [0.05, 0.3 * s, 0.1 * s] }, () => slab(g, [0, 0, 0], [w, 0.45, 1], { bevel: 0.08 })); }); slab(g, [0, 4.5, 0], [9.8, 0.24, 1.5], { cuts: 5 });
  }, up);

  /* ---------- the last fire: its bowl, and the altar behind it ---------- */
  // a round bowl with a plaited band, on a foot and four legs that curl up past its rim
  make('halls', 'hallSnuffBowl', (g) => {
    const m = { ...IR, T: 1.6, c: [1.7, 1.25, 0.8] }; g.lathe([[0.34, 0.62], [0.8, 0.74], [1.28, 1.05], [1.58, 1.48], [1.7, 1.86], [1.82, 1.92], [1.82, 2.04], [1.66, 2.04], [1.56, 1.88], [1.1, 1.72], [0, 1.66]], { n: 32, ...m });
    g.lathe([[0.95, 0], [0.98, 0.1], [0.7, 0.2], [0.46, 0.3], [0.36, 0.5], [0.52, 0.6], [0.4, 0.7]], { n: 20, ...m });
    const q = (a, y, r) => [sin(a) * r, y, cos(a) * r]; times(40, (i) => both((s) => rod(g, times(4, (k) => q((i / 40) * TAU + s * (k / 3) * 0.16, 1.46 + k * 0.12, 1.61 + k * 0.045)), 0.022, 4, m)));
    for (const [y, r] of [[1.44, 1.6], [1.84, 1.74]]) g.lathe([[r - 0.04, y - 0.03], [r + 0.05, y], [r - 0.04, y + 0.04]], { n: 32, ...m });
    times(24, (i) => rivet(g, q((i / 24) * TAU, 1.2, 1.41), [sin((i / 24) * TAU), -0.5, cos((i / 24) * TAU)], 0.05, 'iron'));
    times(4, (i) => { const a = (i + 0.5) * TAU / 4; sweep(g, [q(a, 2.42, 1.86), q(a, 2.2, 1.98), q(a, 1.9, 1.94), q(a, 1.5, 1.74), q(a, 1.05, 1.42), q(a, 0.66, 1.3), q(a, 0.3, 1.46), q(a, 0.08, 1.74), q(a, 0.06, 1.95)], SQUARE(0.2, 0.15), { ...m, up: [cos(a), 0, -sin(a)] }); });
    warm(g, (x, y) => clamp(y / 2.2) * 0.6);
  }, o);
  // a panelled chest of stone, and over it a carved slab under a pointed arch, somebody standing in it
  make('halls', 'hallSnuffAltar', (g) => {
    slab(g, [0, 0.13, 0.1], [3.7, 0.26, 1.7]); slab(g, [0, 0.34, 0.06], [3.5, 0.18, 1.46]); slab(g, [0, 0.9, 0], [3.2, 1.0, 1.24], { c: 0.9 }); slab(g, [0, 1.44, 0.04], [3.44, 0.12, 1.42]); slab(g, [0, 1.6, 0.05], [3.66, 0.22, 1.6]);
    for (const x of [-1.05, 0, 1.05]) { for (const [p, w] of [[[x, 0.52, 0.66], [0.9, 0.08, 0.1]], [[x, 1.28, 0.66], [0.9, 0.08, 0.1]], [[x - 0.41, 0.9, 0.66], [0.08, 0.7, 0.1]], [[x + 0.41, 0.9, 0.66], [0.08, 0.7, 0.1]]]) g.box(p, w, { ...D, bevel: 0.02, T: 2 }); plate(g, times(4, (i) => [x + [0, 0.26, 0, -0.26][i], 0.9 + [0.26, 0, -0.26, 0][i]]), 0.6, 0.67, { ...D, bevel: 0.05, T: 2 }); }
    const P = (h, y, H) => times(13, (i) => { const t = i / 12, s = t < 0.5 ? -1 : 1, q = t < 0.5 ? t * 2 : 2 - t * 2; return [s * h * (1 - q ** 1.8), y + H * q ** 0.85]; });
    slab(g, [0, 3.5, -0.62], [2.5, 3.6, 0.3], { c: 0.72 }); plate(g, [[-1.25, 5.2], ...P(1.25, 5.2, 1.3), [1.25, 5.2]], -0.78, -0.46, { ...D, T: 3, bevel: 0.03, c: 0.8 });
    for (const [w, y, H, z, k] of [[1.2, 4.9, 1.5, -0.4, 0.22], [0.92, 4.7, 1.2, -0.42, 0.13], [0.7, 4.5, 0.95, -0.44, 0.08]]) sweep(g, [[-w, 1.7, z], [-w, 3.2, z], ...P(w, y, H).map(([x, v]) => [x, v, z]), [w, 3.2, z], [w, 1.7, z]], SQUARE(k, 0.2), { ...D, up: [0, 0, 1], T: 2 });
    both((s) => shaft(g, [s * 1.46, 1.7, -0.45], 0.12, 3.4, { n: 8 })); slab(g, [0, 1.9, -0.4], [1.3, 0.36, 0.4]);
    const L = new Lump(414); saint(L, false); g.at({ p: [0, 2.05, -0.46], s: [0.8, 0.86, 0.5] }, () => L.cast(g, { cell: 0.06, tris: 1300, tile: 'dressed', T: 3.4, look: () => [0.95, 0.82, 0.7] }));
    grime(g, ([, y]) => (y < 0.5 ? 0.2 : 0)); warm(g, (x, y) => 0.5 * clamp(1 - y / 6));
  }, o);

  /* ---------- the arcade ---------- */
  // one bay, the column at its right end; the ledge of the walk is ten metres up
  make('halls', 'hallSnuffArch', (g) => {
    arch(g, { W: 4.4, half: 1.72, spring: 5.6, top: 8.55 }); cornice(g, 4.4, 8.55, 0.62);
    g.at({ p: [2.2, 0, 0] }, () => { slab(g, [0, 0.16, 0], [1.35, 0.32, 1.35]); shaft(g, [0, 0.3, 0], 0.4, 5.12, { n: 14, head: 1.05 }); slab(g, [0, 5.52, 0], [1.5, 0.22, 1.56]); });
    soot(g, 6, 10, 0.12); warm(g, (x, y, z) => 0.4 * clamp(1 - abs(y - 5) / 5));
  }, o);
  // the wide one, a column at each end
  make('halls', 'hallSnuffWide', (g) => {
    arch(g, { W: 5.9, half: 2.45, spring: 5.6, top: 8.55, Z: 0.72, ring: 0.45, n: 15 }); g.at({ p: [0, -0.2, 0] }, () => cornice(g, 5.9, 8.55, 0.76));
    both((s) => g.at({ p: [s * 2.95, 0, 0] }, () => { slab(g, [0, 0.16, 0], [1.4, 0.32, 1.5]); shaft(g, [0, 0.3, 0], 0.45, 5.12, { n: 14, head: 1.1 }); slab(g, [0, 5.52, 0], [1.6, 0.22, 1.7]); }));
    soot(g, 6, 10, 0.12); warm(g, (x, y, z) => 0.4 * clamp(1 - abs(y - 5) / 5));
  }, o);
  // the arch of the terrace, on shafts that stand in clusters
  make('halls', 'hallSnuffGate', (g) => {
    arch(g, { W: 5.9, half: 2.45, spring: 5.6, top: 8.55, Z: 0.72, ring: 0.45, n: 15 }); g.at({ p: [0, -0.2, 0] }, () => cornice(g, 5.9, 8.55, 0.76)); both((s) => g.at({ p: [s * 2.95, 0, 0] }, () => {
      slab(g, [0, 0.16, 0], [1.4, 0.32, 1.7]); slab(g, [0, 0.42, 0], [1.2, 0.2, 1.5]); stack(g, [s * 0.12, -0.1], [0.62, 0.9], 0.5, 5.3, { h: 0.43, len: 0.7 }); for (const [x, z, r] of [[-s * 0.3, 0.42, 0.25], [s * 0.3, 0.46, 0.21], [-s * 0.34, -0.36, 0.25]]) shaft(g, [x, 0.5, z], r, 4.92, { n: 14, head: 0.8 }); slab(g, [0, 5.5, 0], [1.6, 0.26, 1.8]); }));
    soot(g, 6, 10, 0.12);
  }, o);
  // what is left standing on the walk: a bay of arches, whole, a pier at each end
  make('halls', 'hallSnuffUp', (g) => {
    arch(g, { W: 4.4, half: 1.62, spring: 4.5, top: 7.2, Z: 0.52, ring: 0.4, n: 11 }); both((s) => jamb(g, s * 2.12, 4.4)); mould(g, [0, 7.2, 0], [4.4, 1.04], [[0.08, 0.18], [0.2, 0.2], [0.34, 0.24]].map(([e, k]) => [e * (e > 0.1 ? 1 : 1), k]), { cuts: 3 });
    soot(g, 3, 8, 0.14); warm(g, (x, y) => 0.3 * clamp(1 - y / 2.6));
  }, o);
  // and one that has lost its right side
  make('halls', 'hallSnuffFall', (g) => {
    const H = (x) => (x < -1.5 ? 7.6 : x < -0.9 ? 7.3 : x < -0.2 ? 6.9 + 0.2 * sin(x * 9) : 0), R = 1.62 + 0.4;
    for (const f of [1, -1]) bond(g, { y0: 4.5, y1: 7.6, h: 0.42, len: 0.75, wild: 0.03, jog: 0.16, at: (x, y) => [[x, y, f * 0.52], [0, 0, f]], spans: (y) => { const v = y - 4.5, k = v < R ? sqrt(max(0, R * R - v * v)) : 0.3, r = -k; const L = y > 7.3 ? min(r, -1.5) : y > 6.9 ? min(r, -0.8) : min(r, -0.35); return [[-2.6, L]]; } });
    voussoirs(g, (t) => round(1.62, 4.5)(t * 0.42), 5, 0.4, -0.59, 0.59, { ...D, bevel: 0.04, gap: 0.012, wild: 0.05, T: 2.6 }); plate(g, [...times(7, (k) => { const [x, y, u, v] = round(1.62, 4.5)(k / 14); return [x + u * 0.3, y + v * 0.3]; }), [-0.4, 6.8], [-1.4, 7.2], [-2.55, 7.2], [-2.55, 4.5]], -0.47, 0.47, { ...D, T: 5, bevel: 0, c: 0.5 });
    jamb(g, -2.12, 4.4); slab(g, [-2.1, 7.45, 0], [1.2, 0.3, 1.5]); slab(g, [-2.2, 7.72, 0], [1.3, 0.26, 1.7]);
    for (const [x, y, w, h, d] of [[-1.3, 7.45, 0.7, 0.42, 0.9], [-0.55, 6.95, 0.62, 0.4, 0.85], [-0.2, 6.55, 0.5, 0.46, 0.8], [-0.95, 7.3, 0.5, 0.3, 0.6], [-1.25, 0.25, 0.9, 0.5, 0.8], [-0.4, 0.18, 0.6, 0.36, 0.6]]) g.at({ p: [x, y, 0], r: [g.R(-0.12, 0.12), g.R(-0.4, 0.4), g.R(-0.14, 0.14)] }, () => slab(g, [0, 0, 0], [w, h, d], { bevel: 0.08, c: g.R(0.82, 1) }));
    soot(g, 3, 8, 0.14); warm(g, (x, y) => 0.3 * clamp(1 - y / 2.6));
  }, o);
  // a pier with a saint in a pointed niche
  make('halls', 'hallSnuffSaint', (g) => {
    const w = 2.0, d = 1.5, z = d / 2; stack(g, [0, -0.32], [w, d - 0.64], 0, 5.5, { h: 0.42, len: 0.75, wild: 0.01 });
    slab(g, [0, 0.5, 0.05], [w + 0.24, 1.0, d + 0.1]); slab(g, [0, 0.12, 0.05], [w + 0.44, 0.24, d + 0.34]); slab(g, [0, 1.12, 0.1], [w + 0.34, 0.24, d + 0.3]);
    both((s) => { stack(g, [s * 0.78, z - 0.3], [0.44, 0.62], 1.2, 5.5, { h: 0.42, len: 0.6, wild: 0.01 }); shaft(g, [s * 0.52, 1.24, z + 0.06], 0.085, 2.5, { n: 8 }); shaft(g, [s * 0.92, 1.24, z + 0.05], 0.11, 4.2, { n: 8 }); });
    plate(g, [[-0.6, 3.72], ...times(9, (i) => { const t = i / 8, s = t < 0.5 ? -1 : 1, q = t < 0.5 ? t * 2 : 2 - t * 2; return [s * 0.54 * (1 - q ** 1.7), 3.72 + 0.86 * q ** 0.8]; }), [0.6, 3.72], [0.6, 5.5], [-0.6, 5.5]], z - 0.5, z - 0.02, { ...D, T: 3, bevel: 0.03, c: 0.85 });
    both((s) => sweep(g, [[s * 0.66, 3.66, z + 0.06], [s * 0.5, 4.2, z + 0.08], [0, 4.86, z + 0.08]], SQUARE(0.16, 0.18), { ...D, up: [0, 0, 1], T: 2 }));
    slab(g, [0, 5.56, 0], [w + 0.3, 0.26, d + 0.4]); stack(g, [0, -0.05], [w, d - 0.1], 5.69, 8.55, { h: 0.42, len: 0.8, wild: 0.01, sides: '+z+x-x' }); cornice(g, w + 0.2, 8.55, d / 2);
    const L = new Lump(911); saint(L, false); g.at({ p: [0, 1.24, z - 0.42], s: 0.86 }, () => L.cast(g, { cell: 0.065, tris: 1500, tile: 'dressed', T: 3.4, look: () => [2.2, 2.12, 1.97] }));
    grime(g, ([, y]) => (y < 0.8 ? 0.2 : 0)); warm(g, (x, y, q) => 0.4 * clamp(1 - y / 5));
  }, o);
}];
