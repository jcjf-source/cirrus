// The Thousand Lamps, batch K: the buttress of the candle tower, after concept-art/props/turnaround_tower_buttress.jpg. It is built once,
// at the tower's own scale, and stands on both sides of it. x runs outwards from where it meets the tower, to the broken pier.
import { PI, abs, add, cos, curve, hypot, max, min, mix, sin } from './propkit.mjs';
import { Lump, SQUARE, both, candle, chain, clamp, hoop, plate, ring, rivet, skin, sweep, times, voussoirs } from './propkit2.mjs';
import { bond, grime, ivory, mould, slab, stack, warm } from './props_lamps9.mjs';

const D = { tile: 'dressed' }, FE = { tile: 'iron' }, FOOT = 4;
const X = (px) => (980 - px) / 84.5, Y = (py) => (1222 - py) / 84.5; // read off the painting, where 84.5 pixels are a metre
const WALL = 0.62, IN = 1.07, OUT = 7.5, TOP = 8.39, HEAD = 10.5;
const slope = (x) => 8.07 - (x - IN) * 0.338; // the top of the coping
/* The arch leans: its outer foot stands lower than its inner one. way(t) goes from the outer foot to the inner */
const LINE = [[401, 1040], [403, 1012], [414, 965], [436, 910], [474, 855], [527, 807], [592, 770], [668, 747], [735, 740], [787, 747], [830, 768], [855, 800], [863, 838], [864, 872]].map(([x, y]) => [X(x), Y(y)]);
const path = curve(LINE, 6), run = path.reduce((o, p, i) => (o.push(i ? o[i - 1] + hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0), o), []);
const way = (k = 0) => (t) => {
  const d = clamp(t) * run.at(-1); let i = 1; while (i < path.length - 1 && run[i] < d) i++;
  const a = path[i - 1], b = path[i], q = (d - run[i - 1]) / (run[i] - run[i - 1]), e = path[max(0, i - 2)], f = path[min(path.length - 1, i + 1)], l = hypot(f[0] - e[0], f[1] - e[1]), w = mix(1, 0.74, clamp((t - 0.45) / 0.5));
  const u = ((e[1] - f[1]) / l) * -1 * w, v = ((f[0] - e[0]) / l) * -1 * w; // away from the opening
  return [mix(a[0], b[0], q) + u * k, mix(a[1], b[1], q) + v * k, u, v];
};
const RIM = times(61, (i) => way(0.5)(i / 60)), CROWN = max(...RIM.map((p) => p[1]));
// where the arch is open at this height, with its stones
const gap = (y) => { if (y >= CROWN) return null; const n = RIM.findIndex((p) => p[1] === CROWN), at = (L) => { for (let i = 1; i < L.length; i++) if (L[i][1] >= y) return mix(L[i - 1][0], L[i][0], clamp((y - L[i - 1][1]) / (L[i][1] - L[i - 1][1] || 1))); return L.at(-1)[0]; }; return [at([...RIM].slice(n).reverse()), at(RIM.slice(0, n + 1))]; };

/* ---------- the wall that leans on the tower ---------- */
function wall(g) {
  // the end against the tower, flat on top, and what ties it in
  stack(g, [X(932.5), 0], [1.12, 1.6], 0.62, 7.92, { h: 0.6, len: 0.72 }); mould(g, [X(932.5), 0, 0], [1.12, 1.6], [[0.1, 0.44], [0.05, 0.1], [0.02, 0.08]]); mould(g, [X(932.5), 7.92, 0], [1.12, 1.6], [[0.05, 0.09], [0.11, 0.1], [0.17, 0.28]], { cuts: 2 });
  const tie = [[-2.0, 0], [0.1, 0], [0.1, 7.7], [-2.0, 8.45]]; plate(g, tie, -WALL + 0.05, WALL - 0.05, { ...D, T: 3, bevel: 0, c: 0.6 }); for (const f of [1, -1]) bond(g, { y0: 0, y1: 8.3, h: 0.56, len: 0.8, jog: 0.08, spans: (y) => [[-2.0, min(0.06, -(y - 7.6) / 0.36)]], at: (x, y) => [[x, y, f * WALL], [0, 0, f]] }); sweep(g, [[-2.0, 8.5, 0], [0.05, 7.76, 0]], SQUARE(0.16, 1.44), { ...D, T: 2.6 });
  // the two feet of the arch
  for (const [a, b, y] of [[X(895), X(850), 3.88], [X(414), X(352), 1.8]]) { const x = (a + b) / 2, w = b - a; stack(g, [x, 0], [w, 1.24], 0.6, y, { h: 0.58, len: 0.72 }); mould(g, [x, 0, 0], [w, 1.24], [[0.1, 0.42], [0.05, 0.1], [0.02, 0.08]]); mould(g, [x, y, 0], [w, 1.24], [[0.04, 0.08], [0.1, 0.09], [0.16, 0.17]]); }
  // the arch in two rounds
  voussoirs(g, way(), 17, 0.36, -WALL - 0.02, WALL + 0.02, { ...D, bevel: 0.03, gap: 0.012, wild: 0.02, T: 2.4 });
  voussoirs(g, way(0.35), 17, 0.17, -WALL - 0.12, WALL + 0.12, { ...D, bevel: 0.035, gap: 0.01, wild: 0.01, T: 2.4 });
  // the wall over it
  const mid = times(25, (i) => way(0.2)(i / 24).slice(0, 2));
  plate(g, [...mid, [IN - 0.05, mid.at(-1)[1]], [IN - 0.05, slope(IN) - 0.2], [OUT, slope(OUT) - 0.2], [OUT, mid[0][1]]], -WALL + 0.03, WALL - 0.03, { ...D, T: 2.8, bevel: 0, c: 0.74 });
  const spans = (y) => { const e = min(OUT, IN + (slope(IN) - 0.25 - y) / 0.338), o = gap(y); if (e <= IN) return []; return (o ? [[IN, o[0]], [o[1], e]] : [[IN, e]]).filter(([a, b]) => b > a + 0.02); };
  for (const f of [1, -1]) bond(g, { y0: 2.2, y1: 7.85, h: 0.47, len: 0.86, jog: 0.08, wild: 0.022, spans, at: (x, y) => [[x, y, f * WALL], [0, 0, f]] });
  // its coping: long stones, and a roll under them
  const cope = [IN - 0.04, 2.1, 3.25, 4.3, 5.45, 6.5, OUT]; for (let i = 1; i < cope.length; i++) { const [a, b] = [cope[i - 1] + 0.008, cope[i] - 0.008], d = g.R(-0.015, 0.015); sweep(g, [[a, slope(a) - 0.09 + d, 0], [b, slope(b) - 0.09 + d, 0]], SQUARE(0.19, 1.66), { ...D, T: 2.4 }); }
  for (const [d, z, h] of [[0.23, 0.76, 0.1], [0.32, 0.69, 0.08]]) both((s) => sweep(g, [[IN, slope(IN) - d, s * (z - 0.06)], [OUT, slope(OUT) - d, s * (z - 0.06)]], SQUARE(h, 0.14), { ...D, T: 2.4, cap: false }));
}

/* ---------- the broken pier ---------- */
const P = { l: X(350), r: X(190), sl: X(315), sr: X(222), z: 0.98, sz: 1.33, out: 9.86 }; // a cross: the shaft, a strip up its front and back, and one outside
const rubble = (g, list) => { for (const [p, s, r = 0.05] of list) g.at({ p, r: [g.R(-r, r), g.R(-r, r), g.R(-r, r)] }, () => slab(g, [0, 0, 0], s, { T: 2.8, bevel: 0.07, c: g.R(0.72, 0.98), tile: g.R() < 0.25 ? 'worn' : 'dressed' })); };
function pier(g) {
  const cx = (P.l + P.r) / 2, w = P.r - P.l, sx = (P.sl + P.sr) / 2, sw = P.sr - P.sl, foot = 1.5, neck = 7.28, o = { h: 0.6, len: 0.76, wild: 0.03, jog: 0.1 };
  // one plan for all of it, so that every moulding goes round every corner
  const round = (y, steps, more = 0) => { for (const [e, h] of steps) { for (const [x, z, W, d] of [[cx, 0, w, 2 * P.z], [sx, 0, sw, 2 * P.sz], [(cx + P.out) / 2 + more / 2, 0, P.out - cx + more, 1.0]]) slab(g, [x, y + h / 2, z], [W + 2 * e, h, d + 2 * e], { bevel: min(0.05, h * 0.35), cuts: 1 }); y += h; } };
  round(0, [[0.36, 0.46], [0.3, 0.34], [0.25, 0.34], [0.3, 0.09], [0.22, 0.08], [0.12, 0.1], [0.05, 0.09]]);
  stack(g, [cx, 0], [w, 2 * P.z], foot, neck, { ...o, sides: '+z-z+x-x' });
  // the strips on its two faces. Half way up, the front of one has fallen out
  g.box([sx, (foot + neck) / 2, 0], [sw - 0.08, neck - foot, 2 * P.sz - 0.46], { ...D, bevel: 0, T: 4, c: 0.26 });
  for (const f of [1, -1]) {
    const lost = (y) => y > 3.75 && y < 5.5, hole = (y) => mix(P.sl + 0.42, P.sl + 0.28, abs(sin(y * 5.1)));
    bond(g, { y0: foot, y1: neck, ...o, spans: (y) => [[P.sl, lost(y) ? hole(y) : P.sr]], at: (x, y) => [[x, y, f * P.sz], [0, 0, f]] });
    for (const [x, n] of [[P.sl, -1], [P.sr, 1]]) bond(g, { y0: foot, y1: neck, ...o, len: 0.5, spans: () => [[P.z, P.sz]], at: (z, y) => [[x, y, f * z], [n, 0, 0]] });
    times(8, (i) => times(3, (j) => rubble(g, [[[P.sr - 0.13 - 0.25 * (j + 0.4 * (i % 2)) + g.R(-0.04, 0.04), 3.86 + i * 0.215 + g.R(-0.03, 0.03), f * (P.sz - 0.2 - g.R(0, 0.14))], [g.R(0.26, 0.4), g.R(0.2, 0.3), 0.34], 0.3]])));
  }
  // the strip outside, stepping back twice under sloped stones
  const step = (x0, x1, y0, y1, d) => { stack(g, [(x0 + x1) / 2, 0], [x1 - x0, d], y0, y1, { ...o, sides: '+z-z+x' }); };
  step(P.r - 0.05, P.out, foot, 3.95, 1.0); step(P.r - 0.05, X(165), 3.95, 6.1, 1.0);
  for (const [y, x, h] of [[3.95, 10.06, 0.95], [6.0, 9.78, 0.42]]) g.at({ p: [0, y, 0] }, () => plate(g, [[P.r - 0.1, -0.02], [x - 0.12, -0.1], [x, 0.12], [mix(P.r, x, 0.42), h], [P.r - 0.1, h + 0.1]], -0.54, 0.54, { ...D, T: 2, bevel: 0.035 }));
  // the neck: a string, and a hollow that carries the head out over the shaft on three sides
  for (const [e, y, h] of [[0.1, 0, 0.09], [0.05, 0.08, 0.09]]) { slab(g, [cx, neck + y + h / 2, 0], [w + 2 * e, h, 2 * P.z + 2 * e]); slab(g, [sx, neck + y + h / 2, 0], [sw + 2 * e, h, 2 * P.sz + 2 * e]); }
  const y0 = neck + 0.15, y1 = 8.08, flare = (l, r, z, by) => { const F = [[0, 0], [0.05, 0.25], [0.18, 0.55], [0.45, 0.82], [1, 1]], at = (q, y) => [[l, y, z + by * q], [r + by * q, y, z + by * q], [r + by * q, y, -z - by * q], [l, y, -z - by * q]]; for (let s = 0; s < 3; s++) skin(g, F.length, 3, (i, j) => { const [q, h] = F[i], c = at(q, mix(y0, y1, h)); return c[s].map((v, k) => mix(v, c[s + 1][k], j / 2)); }, { ...D, T: 2.6, c: (i) => mix(0.95, 0.72, i / 4), out: () => [[0, 0, 1], [1, 0, 0], [0, 0, -1]][s] }); g.quad(at(0, y1).map((v, k) => [k % 3 ? v[0] : l, k % 3 ? y1 : y1, v[2]]), g.patch('dressed', 1, 1), { n: [0, 1, 0], c: 0.4 }); };
  flare(P.l, P.r, P.z, 0.26); flare(P.sl, P.sr, P.sz, 0.22); g.box([cx, (y0 + y1) / 2, 0], [w, y1 - y0, 2 * P.z], { ...D, bevel: 0, T: 4, skip: '+y-y' });
  // the head
  const hl = P.l - 0.02, hr = X(160), hz = 1.55, hx = (hl + hr) / 2, hw = hr - hl;
  mould(g, [hx, y1, 0], [hw - 0.12, 2 * hz - 0.12], [[0.07, 0.09], [0.0, 0.13]], { cuts: 2 }); stack(g, [hx, 0], [hw, 2 * hz], 8.3, 9.28, { h: 0.49, len: 0.8, wild: 0.045 });
  for (const f of [1, -1]) slab(g, [hx + 0.12 * f, 9.35, f * (hz - 0.3)], [hw - 0.3, 0.15, 0.74], { cuts: 2 }); slab(g, [hr - 0.32, 9.35, 0.3], [0.76, 0.15, 2.2], { cuts: 2 }); slab(g, [hl + 0.3, 9.34, -0.1], [0.72, 0.15, 2.3], { cuts: 2 });
  g.box([hx, 9.55, 0], [hw - 0.3, 0.7, 2 * hz - 0.3], { ...D, bevel: 0, c: 0.5, T: 4, skip: '-y' });
  // broken off above that, highest at its outer corner
  const crown = (u, v) => 9.42 + 1.1 * clamp(0.06 + 0.56 * u + 0.46 * (0.5 - 0.5 * v) + 0.11 * sin(u * 9 + v * 5)); // u: 0 inside to 1 outside. v: -1 to 1 across
  times(4, (i) => times(5, (j) => { const u = (i + 0.5) / 4, v = (j - 2) / 2, W = hw / 4, d = (2 * hz) / 5, x = hl + W * (i + 0.5), z = v * (hz - d / 2), t = crown(u, v); let y = 9.42; while (y < t - 0.08) { const h = min(t - y, g.R(0.26, 0.4)); rubble(g, [[[x + g.R(-0.04, 0.04), y + h / 2, z + g.R(-0.04, 0.04)], [W * g.R(0.94, 1.08), h - 0.012, d * g.R(0.94, 1.08)], 0.035]]); y += h; } }));
  rubble(g, [[[hr - 0.24, 10.42, -1.2], [0.5, 0.26, 0.62], 0.03]]);
  // an iron plate on three sides, with a ring and the end of a chain
  for (const [p, r] of [[[X(264), 0, hz], 0], [[X(264), 0, -hz], PI], [[hr, 0, 0], PI / 2]]) g.at({ p, r: [0, r, 0] }, () => {
    const y = 8.86; g.box([0, y, 0.05], [0.7, 0.84, 0.1], { ...FE, bevel: 0.02 }); both((s) => { for (const v of [-0.3, 0.3]) rivet(g, [s * 0.25, y + v, 0.1], [0, 0, 1], 0.055, 'iron'); });
    g.tube([[0, y + 0.13, 0.06], [0, y + 0.17, 0.2], [0, y + 0.08, 0.28], [0, y - 0.06, 0.26], [0, y - 0.1, 0.06]], 0.055, { n: 5, ...FE }); ring(g, hoop(0.3, 0.2, 14, 'z').map(([a, b, c]) => [a, b + y - 0.24, c]), 0.05, { n: 5, ...FE }); chain(g, [[0, y - 0.46, 0.2], [0.02, y - 2.3, 0.18]], { L: 0.31, r: 0.036, n: 4 });
  });
}

/* ---------- what it stands on, and the stand under the arch ---------- */
function ground(g) {
  stack(g, [6.35, 0], [8.1, 3.9], -FOOT, -0.62, { h: 0.85, len: 1.4 }); mould(g, [6.35, -0.62, 0], [8.1, 3.9], [[0.1, 0.16], [0.02, 0.2], [0.22, 0.27]], { cuts: 5 }); both((s) => { for (const x of [3.3, 5.4, 7.5]) slab(g, [x, -2.45, s * 2.1], [0.8, 3.1, 0.6], { c: 0.88 }); });
}
export const STAND = { x: X(660), top: 3.86 };
function stand(g) {
  g.at({ p: [STAND.x, 0, 0] }, () => {
    const w = 1.12; g.box([0, 0.5, 0], [2.6, 0.13, 0.62], { ...FE, bevel: 0.025, cuts: 2 }).box([0, 0.36, 0], [2.3, 0.15, 0.34], { ...FE, bevel: 0.02 });
    both((s) => { g.box([s * w, 0.22, 0], [0.22, 0.44, 0.56], { ...FE, bevel: 0.03 }).box([s * w, 0.05, 0], [0.3, 0.1, 0.66], { ...FE, bevel: 0.03 }).box([s * w, 2.28, 0], [0.13, 3.44, 0.13], { ...FE, bevel: 0.02 }).box([s * w, 1.0, 0], [0.18, 0.9, 0.18], { ...FE, bevel: 0.03 });
      for (const y of [1.45, 3.4, 4.0]) g.box([s * w, y, 0], [0.2, 0.18, 0.2], { ...FE, bevel: 0.03 }); g.tube(times(6, (i) => { const a = (i / 5) * PI / 2; return [s * (w - 0.52 * sin(a)), 3.98 - 0.52 * cos(a), 0]; }).map(([x, y]) => [x, y, 0]), 0.045, { n: 5, ...FE }); g.box([s * 0.56, 4.0, 0], [0.17, 0.18, 0.18], { ...FE, bevel: 0.03 }); });
    g.box([0, 4.0, 0], [2.24, 0.13, 0.13], { ...FE, bevel: 0.02 }).box([0, 4.0, 0], [0.18, 0.19, 0.19], { ...FE, bevel: 0.03 }); g.tube([[0, 3.94, 0], [0, STAND.top - 0.04, 0]], 0.03, { n: 5, ...FE });
  });
}

/* ---------- its candles and their wax ---------- */
// [across the painting, how thick, how high]
const ROW = [[371, 0.075, 0.26], [405, 0.115, 0.5], [429, 0.07, 0.2], [443, 0.14, 0.99], [463, 0.115, 0.45], [487, 0.115, 0.64], [522, 0.08, 0.2], [551, 0.08, 0.27], [563, 0.07, 0.16], [627, 0.08, 0.25], [646, 0.09, 0.42], [685, 0.08, 0.26], [703, 0.07, 0.17], [719, 0.08, 0.43], [754, 0.09, 0.28], [767, 0.115, 0.42], [779, 0.07, 0.16], [825, 0.09, 0.32], [846, 0.105, 0.56], [862, 0.08, 0.26]];
const LONG = [[358, 1.9], [371, 0.5], [394, 0.42], [430, 0.7], [492, 0.75], [545, 0.62], [554, 0.8], [631, 0.46], [683, 0.4], [693, 1.0], [705, 0.5], [740, 0.4], [754, 0.55], [815, 0.42], [828, 0.95], [842, 0.5]];
function lights(g) {
  ROW.forEach(([p, r, h], i) => { const x = X(p); candle(g, [x, slope(x) + 0.03, g.R(0.05, 0.5) * (i % 2 ? 1 : -1)], { r: r * 1.12, h: h * 1.1, n: 7, runs: 2, lit: i % 5 === 2 ? undefined : { size: 0.75 + r * 3 } }); });
  times(16, (i) => { const x = mix(1.4, 7.3, (i + g.R(0.1, 0.9)) / 16); candle(g, [x, slope(x) + 0.02, g.R(-0.62, 0.62)], { r: g.R(0.05, 0.075), h: g.R(0.14, 0.42), n: 5, runs: 0, lit: i % 4 ? { size: 0.8 } : undefined }); });
  candle(g, [0.56, TOP + 0.04, 0], { r: 0.31, h: 2.1, n: 12, runs: 4, lit: { size: 1.7 } }); // the great one that stands there in the painting of the tower
}
// down from the edge of a stone: thick where it leaves it, with a small drop at the end
const fall = (L, [x, y, z], len, r) => L.run([[x, y, z], [x, y - 0.12, z + Math.sign(z) * 0.015], [x, y - len * 0.6, z - Math.sign(z) * 0.03], [x, y - len, z - Math.sign(z) * 0.04]], (t) => r * (t < 0.3 ? mix(1.1, 0.62, t / 0.3) : t < 0.85 ? mix(0.62, 0.45, (t - 0.3) / 0.55) : 0.52), 0.09);
function wax(g) {
  const L = new Lump(971), R = (a, b) => L.R(a, b), Z = 0.83;
  for (const [p, r] of ROW) { const x = X(p); L.blob([x, slope(x) + 0.02, R(-0.15, 0.15)], [r * 2.6 + 0.1, 0.09, 0.72], 0.1); }
  for (let x = 1.25; x < 7.4; x += R(0.35, 0.6)) both((s) => L.run([[x - 0.2, slope(x - 0.2) - 0.02, s * Z], [x + 0.2, slope(x + 0.2) - 0.02, s * Z]], () => 0.085, 0.09));
  both((s) => { for (const [p, l] of LONG) fall(L, [X(p), slope(X(p)) - 0.02, s * (Z + 0.01)], l * R(0.9, 1.15), 0.115); for (let x = 1.25; x < 7.4; x += R(0.13, 0.36)) fall(L, [x, slope(x) - 0.02, s * (Z + 0.01)], R(0.14, 0.5), R(0.085, 0.11)); });
  // round the great candle
  L.blob([0.56, TOP + 0.03, 0], [0.62, 0.12, 0.85], 0.1).stump([0.56, TOP, 0], 0.4, 0.3, { crater: 0, k: 0.16 }); both((s) => { for (const x of [0.12, 0.3, 0.5, 0.78, 1.0]) fall(L, [x, TOP + 0.03, s * 0.99], R(0.2, 0.95), 0.115); L.slab([0.56, TOP + 0.02, s * 0.8], [0.95, 0.08, 0.38], 0.03, 0.08); });
  L.cast(g, { cell: 0.05, tris: 9000, T: 1.8, look: (p, n) => ivory(p, n).map((v) => v * 0.93) });
}

const glow = (x, y, z) => { const over = y - slope(clamp(x, IN, OUT)), row = x > 0.9 && x < 8.2 ? clamp(over > 0 ? 1 - over / 1.6 : 1 + over / 1.1) * (over > 0 ? 0.75 : 0.65) : 0, top = clamp(1 - hypot(x - 0.56, (y - TOP) / 1.3) / 1.6) * 0.6, lamp = clamp(1 - hypot((x - STAND.x) / 1.1, (y - 3.1) / 1.2, z) / 2.7) * 1.0; return max(row, top, lamp); };
function flank(make) {
  const up = (work) => (g) => { g.at({ p: [0, FOOT, 0] }, () => work(g)); }, lit = (g, k) => warm(g, (x, y, z) => glow(x, y - FOOT, z) * k), O = { reach: 0.9, deep: 0.45, rays: 20, origin: 'base' };
  make('lamps', 'lampFlank', up((g) => {
    wall(g); pier(g); ground(g); grime(g, ([x, y], n) => { y -= FOOT; return max(n[1] < -0.5 ? 0.35 : 0, y < 0.8 ? 0.12 + 0.25 * clamp(-y / 4) : 0, y > 9.3 ? 0.12 : 0); }); lit(g, 0.95);
    stand(g); lights(g);
  }), O);
  make('lamps', 'lampFlank', up((g) => { wax(g); lit(g, 0.2); }), { ...O, part: 'wax' });
}
export const LAMPS_K = [flank];
