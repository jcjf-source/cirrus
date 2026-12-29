// The pieces that every painted hall shares, cut finer than the first set: balustrade and pedestal, fire basket, candelabra, chandelier and the tower of candles.
// Each has the size and the origin of the model it can stand in for (hallRail, hallPost, hallCrown, lampCandelabra, lampChandelier, lampTower).
import { PI, TAU, abs, add, cos, cross, curve, hypot, max, min, mix, rng, sin, sub, unit } from '../propkit.mjs';
import { both, clamp, fold, rivet, skin, socket, times } from '../propkit2.mjs';
import { warm } from '../props_lamps9.mjs';

const { ceil, floor, round, sqrt } = Math;
const tone = (c, k) => (Array.isArray(c) ? c : [c, c, c]).map((v) => v * k);

/* ---------- stone ---------- */
// The sheet is so coarse that a rail cut from it at its true size is all blotches. These stones come from the quietest corner of it, small enough to be a
// tone and not a pattern, and what looks up from a paler one, worn by hands and rain; the grain that is seen near by is the material's own (js/gfx.js)
const CALM = 1.3, calm = (g, u, v, pale) => (pale ? g.uv('worn', 0.845 + 0.11 * fold(u), 0.635 + 0.11 * fold(v)) : g.uv('dressed', 0.62 + 0.24 * fold(u), 0.5 + 0.24 * fold(v)));
const STONE = [0.96, 0.94, 0.9];
// One flat face with a light of its own. P: three or four corners, seen from outside; its stone lies on it at the same scale everywhere
function facet(g, P, { c = 1, T = CALM, tile, o = [0, 0], out, as } = {}) {
  const pale = (as ?? out ?? [0, 0, 0])[1] > 0.4, at = tile ? (u, v) => g.uv(tile, fold(u), fold(v)) : (u, v) => calm(g, u, v, pale);
  let n = as ?? unit(cross(sub(P[1], P[0]), sub(P[P.length - 1], P[0]))); if (!as && out && n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) n = n.map((v) => -v);
  const X = abs(n[1]) > 0.8 ? [1, 0, 0] : unit(cross([0, 1, 0], n)), Y = cross(n, X), C = (Array.isArray(c?.[0]) ? c : P.map(() => c)).map((v) => (pale && !tile ? tone(v, 0.8) : v));
  const id = P.map((p, i) => g.v(p, n, at(o[0] + (p[0] * X[0] + p[1] * X[1] + p[2] * X[2]) / T, o[1] - (p[0] * Y[0] + p[1] * Y[1] + p[2] * Y[2]) / T), { c: C[i] }));
  for (let i = 2; i < P.length; i++) g.tri(id[0], id[i - 1], id[i]);
}
// A moulded stone laid along x. prof: its outline [z, y, how light the face after this corner is], once round; chips: [station, corner, how deep]
function course(g, xs, prof, { chips = [], wear = 0.003, c = STONE, ends = 0.4, k = 1 } = {}) {
  const n = prof.length, mz = prof.reduce((s, p) => s + p[0], 0) / n, my = prof.reduce((s, p) => s + p[1], 0) / n, o = [g.R(2), g.R(2)],
    Q = xs.map((x, i) => prof.map(([z, y], j) => { const d = (chips.find((q) => q[0] === i && q[1] === j)?.[2] ?? 0) + (i && i < xs.length - 1 ? g.R(wear) : 0), l = hypot(mz - z, my - y); return [x, y + (Math.sign(my - y) * min(d, abs(my - y))) * (d > 0.01 ? 1 : 0.6), z + ((mz - z) / l) * d]; }));
  for (let i = 1; i < xs.length; i++) for (let j = 0; j < n; j++) { const q = (j + 1) % n; if (prof[j][2] === 0) continue; const mid = [0, (prof[j][1] + prof[q][1]) / 2 - my, (prof[j][0] + prof[q][0]) / 2 - mz], e = [prof[q][1] - prof[j][1], prof[q][0] - prof[j][0]], out = [0, -e[1], e[0]]; if (out[1] * mid[1] + out[2] * mid[2] < 0) out.forEach((v, a) => (out[a] = -v));
    facet(g, [Q[i - 1][j], Q[i][j], Q[i][q], Q[i - 1][q]], { c: tone(c, prof[j][2] * k), o, as: unit(out) }); }
  for (const [i, s] of [[0, -1], [xs.length - 1, 1]]) facet(g, Q[i], { c: tone(c, ends), o, out: [s, 0, 0] });
}
// rows of a square block from the bottom up: [half its width, height, how light the face above this row is]. cols: how each side is divided; chip(row, corner) => how much is gone
function square(g, rows, { cols = [-1, -0.45, 0.4, 1], chips = [], c = STONE, skip = [] } = {}) {
  const o = [g.R(2), g.R(2)], gone = (i, k) => chips.find((q) => q[0] === i && q[1] === k)?.[2] ?? 0;
  times(4, (s) => { const a = (s * PI) / 2, on = (i, j) => { const h = rows[i][0], corner = j === 0 ? s : j === cols.length - 1 ? (s + 1) % 4 : -1, d = corner < 0 ? gone(i, 10 + s * 4 + j) : gone(i, corner), u = corner < 0 ? cols[j] * h : cols[j] * (h - d), v = h - d; return [u * cos(a) + v * sin(a), rows[i][1] - (i ? d * 0.5 : 0), v * cos(a) - u * sin(a)]; };
    for (let i = 0; i < rows.length - 1; i++) { if (skip.includes(i)) continue; for (let j = 0; j < cols.length - 1; j++) facet(g, [on(i, j), on(i, j + 1), on(i + 1, j + 1), on(i + 1, j)], { c: tone(c, rows[i][2]), o: [o[0] + s * 0.37, o[1]], as: unit([sin(a) * (rows[i + 1][1] - rows[i][1]), rows[i][0] - rows[i + 1][0], cos(a) * (rows[i + 1][1] - rows[i][1])]) }); } });
}

// Turned on a lathe, its stone at one scale all over (Prop.lathe wraps a whole sheet round a thin thing, which then looks like wood). rows: [radius, height, how light]
function turned(g, rows, { n = 9, turn = 0, c = STONE, T = CALM } = {}) {
  const u0 = g.R(2), v0 = g.R(2), N = rows.map((p, i) => { const a = rows[max(0, i - 1)], b = rows[min(rows.length - 1, i + 1)], e = [b[1] - a[1], a[0] - b[0]], l = hypot(...e) || 1; return [e[0] / l, e[1] / l]; }),
    Q = rows.map(([r, y, k], i) => times(n + 1, (j) => { const a = turn + ((j % n) / n) * TAU; return g.v([sin(a) * r, y, cos(a) * r], [sin(a) * N[i][0], N[i][1], cos(a) * N[i][0]], calm(g, u0 + ((j / n) * 0.6) / T, v0 - y / T), { c: tone(c, k) }); }));
  for (let i = 1; i < rows.length; i++) for (let j = 0; j < n; j++) { g.tri(Q[i - 1][j], Q[i - 1][j + 1], Q[i][j + 1]); g.tri(Q[i - 1][j], Q[i][j + 1], Q[i][j]); }
}
// a small square stone: its four sides, and its top or its underside
function block(g, x, y, e, h, up, c, k) {
  const o = [g.R(2), g.R(2)]; times(4, (i) => { const [X, Z] = [[0, 1], [1, 0], [0, -1], [-1, 0]][i], P = (a, b) => [x + X * e + Z * a * e, y + b * h, Z * e - X * a * e]; facet(g, [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], { c: tone(c, 0.8 * k), o, as: [X, 0, Z] }); });
  facet(g, [[x - e, y + up * h, e], [x + e, y + up * h, e], [x + e, y + up * h, -e], [x - e, y + up * h, -e]], { c: tone(c, up > 0 ? 1.2 : 0.4), o, as: [0, up, 0] });
}
const VASE = [[0.076, 0, 0.6], [0.082, 0.024, 1.1], [0.05, 0.05, 0.6], [0.056, 0.085, 0.8], [0.096, 0.17, 1.12], [0.1, 0.225, 1.16], [0.08, 0.31, 1.02], [0.045, 0.42, 0.72], [0.043, 0.445, 0.6], [0.068, 0.462, 1.1], [0.05, 0.488, 0.5]];
function rail(g) {
  // the plinth, the coping in two stones, and five turned vases between them
  const foot = [[0.25, 0, 0.68], [0.25, 0.1, 1.27], [0.236, 0.114, 1.1], [0.2, 0.118, 0.5], [0.186, 0.155, 0.76], [0.186, 0.198, 1.27], [0.172, 0.21, 1.0]], over = [[0.13, 0.85, 0.4], [0.15, 0.87, 0.6], [0.15, 0.895, 0.3], [0.205, 0.915, 0.7], [0.22, 0.93, 0.76], [0.22, 1.01, 1.27], [0.198, 1.05, 1.22]],
    round2 = (P, under = 0) => [...P, ...P.map((p, i) => [-p[0], p[1], P[i - 1]?.[2] ?? under]).reverse()];
  course(g, [-0.996, -0.52, 0.02, 0.44, 0.996], round2(foot), { chips: [[2, 1, 0.02], [3, 12, 0.02]], ends: 0.55 });
  course(g, [-0.996, -0.71, -0.6, -0.24, 0.222], round2(over, 0.4), { chips: [[1, 5, 0.012], [2, 5, 0.034], [4, 5, 0.018], [3, 8, 0.03]], ends: 0.5 });
  course(g, [0.236, 0.43, 0.7, 0.78, 0.996], round2(over, 0.4), { chips: [[0, 5, 0.022], [2, 5, 0.026], [1, 8, 0.024]], ends: 0.5, k: 0.95 });
  times(5, (i) => { const x = i * 0.4 - 0.8, c = tone(STONE, 0.95 + 0.07 * sin(i * 2.7)); for (const [y, h, w, k] of [[0.24, 0.07, 0.184, 1.0], [0.825, 0.062, 0.156, 0.82]]) block(g, x, y, w / 2, h / 2, k > 0.9 ? 1 : -1, c, k); g.at({ p: [x, 0.275, 0], s: [1, 0.519 / 0.488, 1] }, () => turned(g, VASE, { turn: i * 0.5, c })); });
}
function post(g) {
  const rows = [[0.43, 0, 0.68], [0.43, 0.15, 1.27], [0.412, 0.17, 1.15], [0.372, 0.176, 0.5], [0.372, 0.225, 1.25], [0.352, 0.243, 0.8], [0.31, 0.3, 0], [0.31, 1.1, 0.4], [0.34, 1.125, 0.6], [0.345, 1.165, 0.3], [0.45, 1.2, 0.78], [0.45, 1.292, 1.27], [0.428, 1.318, 1.18], [0.35, 1.328, 0.55], [0.35, 1.365, 1.27], [0.322, 1.4, 1.0], [0.0, 1.4, 1]];
  square(g, rows, { skip: [6, 15], chips: [[0, 1, 0.02], [1, 1, 0.045], [2, 1, 0.03], [10, 0, 0.012], [11, 0, 0.04], [12, 0, 0.02], [11, 2, 0.024], [14, 1, 0.02], [11, 12, 0.02], [12, 12, 0.02], [1, 21, 0.022]] });
  facet(g, [[-0.322, 1.4, 0.322], [0.322, 1.4, 0.322], [0.322, 1.4, -0.322], [-0.322, 1.4, -0.322]], { c: tone(STONE, 1.24), out: [0, 1, 0] });
  // four sunk panels, their lower edges in the light
  const X = 0.31, a = 0.2, b = 0.165, y0 = 0.3, y1 = 1.1, p0 = 0.4, p1 = 1.0, d = 0.034;
  times(4, (s) => g.at({ r: [0, (s * PI) / 2, 0] }, () => { const z = X, o = [g.R(2), g.R(2)], f = (P, k) => facet(g, P, { c: tone(STONE, k), o, out: [0, 0, 1] }), O = [[-X, y0], [X, y0], [X, y1], [-X, y1]], M = [[-a, p0], [a, p0], [a, p1], [-a, p1]], N = [[-b, p0 + a - b], [b, p0 + a - b], [b, p1 - a + b], [-b, p1 - a + b]];
    times(4, (i) => { const j = (i + 1) % 4; f([[...O[i], z], [...O[j], z], [...M[j], z], [...M[i], z]], 0.88); f([[...M[i], z], [...M[j], z], [...N[j], z - d], [...N[i], z - d]], [1.27, 0.56, 0.24, 0.62][i]); }); f(N.map((p) => [...p, z - d]), 0.72); }));
}

/* ---------- iron ---------- */
// (kept a little bluer than it looks: the game takes any brown that is strong enough for gold)
const IRON = { tile: 'bronze', T: 0.7, c: [0.86, 0.8, 0.94] }, DARK = { ...IRON, c: [0.64, 0.6, 0.72] }, RUST = { tile: 'copper', T: 0.6, c: [1.2, 1.08, 0.96] }, GLOW = [1.05, 0.82, 0.5]; // the side of a band that the flames light
// links hung from a to b, each across the last
function links(g, a, b, N, r, w, o = RUST) {
  const D = unit(sub(b, a)), X0 = unit(cross(abs(D[1]) > 0.94 ? [0, 0, 1] : [0, 1, 0], D)), Y0 = cross(D, X0), L = hypot(...sub(b, a)) / N, h = L / 2 + r * 1.5;
  times(N, (k) => { const m = [0, 1, 2].map((i) => mix(a[i], b[i], (k + 0.5) / N)), X = k % 2 ? X0 : Y0, P = [[h, 0], [h * 0.52, 1], [-h * 0.52, 1], [-h, 0], [-h * 0.52, -1], [h * 0.52, -1]].map(([y, x]) => add(add(m, D, y), X, x * w)), n = 3,
    Q = times(7, (i) => { const j = i % 6, t = unit(sub(P[(j + 1) % 6], P[(j + 5) % 6])), u = unit(sub(P[j], m)), B = cross(t, u); return times(n + 1, (q) => { const e = (q / n) * TAU, d = add(u.map((v) => v * cos(e)), B, sin(e)); return g.v(add(P[j], d, r), d, g.uv(o.tile, fold(i * 0.03 + k * 0.17), fold(q * 0.05 + k * 0.13)), { c: tone(o.c, 0.94 + 0.12 * sin(k * 5.1)) }); }); });
    for (let i = 1; i < 7; i++) for (let q = 0; q < n; q++) { g.tri(Q[i - 1][q], Q[i][q + 1], Q[i - 1][q + 1]); g.tri(Q[i - 1][q], Q[i][q], Q[i][q + 1]); } });
}
// A plain candle: straight, its rim a little uneven, brightest under the flame
const CREAM = [[0.86, 0.76, 0.6], [1.02, 0.95, 0.82], [1.26, 1.16, 0.95], [1.2, 0.96, 0.66]];
function taper(g, [x, y, z], r, h, { n = 7, size = 1, lit = true, wick = true, half = true, k = 1 } = {}) {
  const a0 = g.R(TAU), u0 = g.R(2), rim = (a) => r * 0.28 * (0.5 + 0.5 * cos(a - a0)), row = (R, Y, m, c) => times(n + 1, (i) => { const a = ((i % n) / n) * TAU + a0; return g.v([x + sin(a) * R, y + Y(a), z + cos(a) * R], [sin(a), m, cos(a)], g.uv('wax', fold(u0 + (i / n) * 0.6), fold(u0 * 1.7 + Y(a) / 0.9)), { c: tone(c, k) }); }),
    R = [row(r * 1.05, () => 0, 0.05, CREAM[0]), ...(half ? [row(r, () => h * 0.6, 0.05, CREAM[1])] : []), row(r * 0.97, (a) => h - rim(a), 0.35, CREAM[2])];
  for (let i = 1; i < R.length; i++) for (let q = 0; q < n; q++) { g.tri(R[i - 1][q], R[i - 1][q + 1], R[i][q + 1]); g.tri(R[i - 1][q], R[i][q + 1], R[i][q]); }
  const o = g.v([x, y + h - r * 0.42, z], [0, 1, 0], g.uv('wax', 0.5, 0.5), { c: tone(CREAM[3], k) }); for (let q = 0; q < n; q++) g.tri(o, R.at(-1)[q], R.at(-1)[q + 1]);
  const top = [x, y + h + r * 0.55, z]; if (wick) g.tube([[x, y + h - r * 0.42, z], top], max(0.006, r * 0.11), { n: 3, tile: 'char' }); if (lit) socket(g, 'wick', top, { size });
}
const cup = (g, r, h, n = 9) => g.lathe([[r * 0.2, -h], [r * 0.42, -h * 0.72, 'bronze', 0.8], [r * 0.34, -h * 0.42, 'bronze', 0.7], [r, 0, 'bronze', 1.3], [r * 0.94, h * 0.12, 'bronze', 1.35], [0, 0, 'bronze', 0.8]], { n, ...IRON });

// six on curling arms and one above them
const ARMS = times(6, (i) => ({ a: (i / 6) * TAU + 0.26, h: 0.3 + 0.03 * sin(i * 2.3), y: 2.04 + (i % 2) * 0.1, d: 0.43 - (i % 2) * 0.08 }));
function candelabra(make) {
  const o = { origin: 'base' }, polar = (a) => ([d, y]) => [sin(a) * d, y, cos(a) * d];
  make('halls', 'hallCandelabra', (g) => {
    g.lathe([[0.03, 0.36], [0.062, 0.44, 'bronze', 1.1], [0.034, 0.52], [0.026, 0.56], [0.05, 0.6, 'bronze', 1.2], [0.026, 0.64], [0.03, 1.06], [0.052, 1.1, 'bronze', 1.2], [0.028, 1.14], [0.026, 1.5], [0.05, 1.56, 'bronze', 1.2], [0.036, 1.64], [0.07, 1.78, 'bronze', 1.1], [0.03, 1.92], [0.022, 2.24], [0.022, 2.3]], { n: 7, ...IRON });
    g.at({ p: [0, 2.37, 0] }, () => cup(g, 0.105, 0.1));
    // a foot of three legs, each ending in a scroll, with a small one inside it
    times(3, (i) => { const f = polar((i / 3) * TAU + 0.5); g.tube(curve([[0.02, 0.6], [0.1, 0.42], [0.15, 0.24], [0.3, 0.09], [0.44, 0.03], [0.49, 0.07], [0.45, 0.1]].map(f), 2), (t) => mix(0.034, 0.018, t), { n: 4, ...IRON }); g.tube(curve([[0.05, 0.36], [0.02, 0.2], [0.09, 0.13], [0.15, 0.2], [0.1, 0.24]].map(f), 2), 0.013, { n: 3, ...IRON }); });
    for (const { a, y, d } of ARMS) { const f = polar(a); g.tube(curve([[0.03, 1.64], [0.11, y - 0.16], [d * 0.68, y - 0.23], [d, y - 0.07]].map(f), 3), (t) => mix(0.024, 0.017, t), { n: 4, ...IRON }); g.tube(curve([[0.05, 1.72], [0.16, y - 0.42], [0.25, y - 0.33], [0.19, y - 0.25], [0.14, y - 0.31]].map(f), 2), (t) => mix(0.014, 0.008, t), { n: 3, ...IRON }); g.at({ p: f([d, y]) }, () => cup(g, 0.082, 0.08, 7)); }
  }, { ...o, reach: 0.25, deep: 0.35, rays: 16 });
  make('halls', 'hallCandelabra', (g) => { for (const { a, h, y, d } of ARMS) taper(g, polar(a)([d, y]), 0.035, h, { n: 6, size: 0.72 }); taper(g, [0, 2.37, 0], 0.044, 0.421, { n: 7, size: 0.8 }); }, { ...o, part: 'wax', deep: 0 });
}

// A flat iron band, a spiked holder for each candle, four chains up to a collar
const HOLD = times(8, (i) => ({ a: (i / 8) * TAU, h: [0.4, 0.33, 0.45, 0.36, 0.42, 0.24, 0.38, 0.31][i] })), BAND = 1.36;
function chandelier(make) {
  const o = { origin: 'top', ground: false };
  make('halls', 'hallChandelier', (g) => {
    links(g, [0, -0.045, 0], [0, -0.2, 0], 1, 0.026, 0.075, { ...RUST, c: tone(IRON.c, 0.8) });
    g.lathe([[0, -0.42, 'copper', 1.2], [0.28, -0.42, 'copper', 1.5], [0.27, -0.37, 'bronze', 0.8], [0.265, -0.25, 'bronze', 0.85], [0.29, -0.22, 'bronze', 1.4], [0.22, -0.19, 'bronze', 1.0], [0, -0.19]], { n: 10, ...IRON });
    times(4, (i) => { const a = (i / 4) * TAU + PI / 8, d = [sin(a), cos(a)]; links(g, [d[0] * 0.2, -0.4, d[1] * 0.2], [d[0] * (BAND - 0.02), -1.82, d[1] * (BAND - 0.02)], 8, 0.027, 0.068); });
    // the band: dark outside between two beads, warm on the side that sees the flames
    const n = 24, ry = [[-0.02, -1.98, 1.4, 'copper'], [0.034, -1.98, 1.35, 'bronze'], [0.012, -1.94, 0.62, 'bronze'], [0.012, -1.785, 1.3, 'bronze'], [0.034, -1.75, 1.45, 'bronze'], [-0.02, -1.75, 1.35, 'copper']];
    ry.forEach(([r0, y0, k, tile], j) => { const [r1, y1] = ry[(j + 1) % ry.length], e = [y1 - y0, r0 - r1], l = hypot(...e), id = times(n + 1, (i) => { const a = (i / n) * TAU; return [[r0, y0], [r1, y1]].map(([r, y], q) => g.v([sin(a) * (BAND + r), y, cos(a) * (BAND + r)], [(sin(a) * e[0]) / l, e[1] / l, (cos(a) * e[0]) / l], g.uv(tile, fold(i * 0.13), fold(j * 0.4 + (q * l) / 1.2)), { c: tone(tile === 'copper' ? GLOW : IRON.c, k) })); }); for (let i = 0; i < n; i++) { g.tri(id[i][0], id[i + 1][0], id[i + 1][1]); g.tri(id[i][0], id[i + 1][1], id[i][1]); } });
    for (const { a } of HOLD) { const R = BAND + 0.115; g.at({ p: [sin(a) * R, 0, cos(a) * R], r: [0, a, 0] }, () => { g.lathe([[0, -2.418], [0.036, -2.2, 'bronze', 1.0], [0.058, -2.165, 'bronze', 1.3], [0.036, -2.12, 'bronze', 0.8], [0.056, -1.82, 'bronze', 0.85], [0.174, -1.71, 'bronze', 1.5], [0, -1.71, 'bronze', 0.8]], { n: 5, ...DARK }); }); const b = a + PI / 8; rivet(g, [sin(b) * (BAND + 0.012), -1.865, cos(b) * (BAND + 0.012)], [sin(b), 0, cos(b)], 0.036, 'bronze'); }
  }, { ...o, reach: 0.4, deep: 0.35, rays: 16 });
  make('halls', 'hallChandelier', (g) => { for (const { a, h } of HOLD) { const R = BAND + 0.115; taper(g, [sin(a) * R, -1.71, cos(a) * R], 0.084, h, { n: 6, half: false }); } }, { ...o, part: 'wax', deep: 0 });
}

// the fire basket that stands on a pedestal: open hoops under a band with teeth
function basket(make) {
  make('halls', 'hallCrownFine', (g) => {
    // a ring on four arched legs, a deep bowl with slots under its rim, and ten flat teeth
    const n = 20; g.lathe([[0.25, 0, 'bronze', 0.7], [0.29, 0.012, 'bronze', 1.0], [0.27, 0.042, 'bronze', 1.35], [0.22, 0.03, 'bronze', 0.9]], { n: 16, ...IRON });
    times(4, (i) => { const f = ([d, y]) => [sin(i * PI / 2 + 0.4) * d, y, cos(i * PI / 2 + 0.4) * d]; g.tube([[0.255, 0.03], [0.19, 0.08], [0.1, 0.15]].map(f), (t) => mix(0.03, 0.045, t), { n: 4, ...IRON }); });
    g.lathe([[0, 0.12, 'bronze', 0.6], [0.14, 0.125, 'bronze', 0.7], [0.3, 0.18, 'bronze', 1.0], [0.4, 0.28, 'bronze', 1.15], [0.458, 0.405, 'bronze', 1.4], [0.44, 0.407, 'copper', 1.2], [0.3, 0.24, 'bronze', 0.75], [0, 0.2, 'bronze', 0.7]], { n, ...IRON });
    g.lathe([[0.455, 0.45, 'bronze', 0.8], [0.482, 0.45, 'bronze', 1.0], [0.49, 0.5, 'bronze', 1.45], [0.46, 0.5, 'copper', 1.2], [0.455, 0.45, 'copper', 0.9]], { n, ...IRON });
    times(10, (i) => { const a = (i / 10) * TAU, P = (r, y, o) => [sin(a) * r + cos(a) * o, y, cos(a) * r - sin(a) * o]; g.bar(P(0.45, 0.36, 0), P(0.468, 0.46, 0), 0.07, { tile: 'bronze', c: IRON.c });
      const tip = P(0.5, 0.76 - 0.05 * (i % 2), 0), w = 0.036, B = [P(0.492, 0.49, -w), P(0.492, 0.49, w), P(0.452, 0.49, w), P(0.452, 0.49, -w)], M = [P(0.506, 0.64, -w), P(0.506, 0.64, w), P(0.478, 0.64, w), P(0.478, 0.64, -w)];
      times(4, (k) => { const j = (k + 1) % 4, c = tone(IRON.c, [1.15, 0.8, 0.95, 0.8][k]), out = [[sin(a), 0, cos(a)], [cos(a), 0, -sin(a)], [-sin(a), 0, -cos(a)], [-cos(a), 0, sin(a)]][k]; facet(g, [B[k], B[j], M[j], M[k]], { tile: 'bronze', T: 0.7, c, as: out }); facet(g, [M[k], M[j], tip], { tile: 'bronze', T: 0.7, c: tone(c, 1.2), as: out }); }); });
  }, { origin: 'base', reach: 0.3, deep: 0.45, rays: 16 });
}

/* ---------- the tower of candles ---------- */
// One ledge winds up it, as in the paintings of the Tithe Door, Sister Wick's court and the Vigil. u counts its turns: whole numbers are at the front,
// a quarter further is at +x. Heights from its foot, 28.5 m under the topmost wick. The game always turns its front towards the visitor, so most of the work is there.
const line = (K) => (u) => { let i = 1; while (i < K.length - 1 && K[i][0] < u) i++; const [a, b] = [K[i - 1], K[i]], P = K[max(0, i - 2)], Q = K[min(K.length - 1, i + 1)], w = b[0] - a[0], t = clamp((u - a[0]) / w), m0 = ((b[1] - P[1]) / (b[0] - P[0])) * w, m1 = ((Q[1] - a[1]) / (Q[0] - a[0])) * w; return (2 * t ** 3 - 3 * t * t + 1) * a[1] + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * b[1] + (t ** 3 - t * t) * m1; };
const U0 = -1.45, U1 = 3.42, OCT = 1.7;
const high = line([[-1.6, 2.4], [-1.25, 3.3], [-1, 4.0], [-0.75, 5.0], [-0.5, 5.8], [-0.25, 6.7], [0, 7.5], [0.25, 8.5], [0.5, 9.3], [0.75, 10.3], [1, 11.5], [1.25, 12.9], [1.5, 14.1], [1.75, 15.3], [2, 16.3], [2.25, 17.4], [2.5, 18.4], [2.75, 19.2], [3, 20.0], [3.25, 20.9], [3.5, 21.5]]);
const wide = line([[-1.6, 8.7], [-1.25, 8.3], [-1, 7.5], [-0.75, 7.0], [-0.5, 6.5], [-0.25, 6.0], [0, 5.7], [0.25, 5.65], [0.5, 5.55], [0.75, 5.8], [1, 4.95], [1.25, 4.45], [1.5, 4.05], [1.75, 3.75], [2, 3.2], [2.25, 3.05], [2.5, 2.8], [2.75, 2.6], [3, 2.38], [3.25, 2.42], [3.5, 2.0]]);
const inner = (u) => (u + 1 > U1 ? OCT : max(OCT, wide(u + 1) - 0.3)), over = (u) => (u + 1 > U1 ? 22.6 : high(u + 1));
const on = (u, r, y) => [sin(u * TAU) * r, y, cos(u * TAU) * r], face = (u) => cos(u * TAU);
const GIANT = [[0.805, 0.3, 2.3], [0.235, 0.32, 2.2], [1.25, 0.28, 1.65], [1.75, 0.24, 1.2], [2.25, 0.19, 0.85], [2.74, 0.2, 0.9], [3.27, 0.22, 1.25], [1.03, 0.24, 1.7], [1.075, 0.19, 1.0], [2.05, 0.17, 0.85], [-0.085, 0.28, 1.8], [-0.045, 0.18, 1.0], [0.125, 0.2, 0.85], [0.17, 0.18, 0.7], [1.52, 0.24, 1.4], [0.5, 0.27, 1.35]];
// one bay of the wall between two turns of the ledge: a sunk arch with a roll round it, a shaft on its left, a string under the ledge above
const FAR = [0.9, 0.95, 1.02]; // its stone: the light the game gives the tower is brown already
function bay(g, u, w, { R = inner(u), lo = high, hi = over, dark = false, plain = false } = {}) {
  const H = R * cos(w * PI), W = R * sin(w * PI), y0 = (x) => lo(u + (x / W) * w * 0.5) - 0.06, y1 = (x) => hi(u + (x / W) * w * 0.5) - 0.02, k = g.R(0.56, 0.74), o = [g.R(2), g.R(2)], out = [0, 0, 1], roofed = (p) => mix(0.42, 1, clamp((y1(p[0]) - p[1]) / 1.5)), f = (P, c) => facet(g, P, { c: P.map((p) => tone(FAR, c * k * roofed(p))), o, T: 1.6, out });
  g.at({ r: [0, u * TAU, 0] }, () => {
    if (plain) return f([[-W, y0(-W), H], [W, y0(W), H], [W, y1(W), H], [-W, y1(-W), H]], 0.62);
    const top = min(y1(-W), y1(W)), low = max(y0(-W), y0(W)), a = W * 0.56, sp = top - clamp((top - low) * 0.27, 0.42, 1.1) - a, sill = low + clamp((top - low) * 0.2, 0.25, 0.8), n = 6, A = times(n + 1, (i) => { const t = PI - (i / n) * PI; return [cos(t) * a, sp + sin(t) * a * 1.12]; }), z = H - 0.4;
    if (sp < sill + 0.15) return f([[-W, y0(-W), H], [W, y0(W), H], [W, y1(W), H], [-W, y1(-W), H]], 0.7);
    both((s) => f([[s * W, y0(s * W), H], [s * a, y0(s * a), H], [s * a, y1(s * a), H], [s * W, y1(s * W), H]], 1.06)); f([[-a, y0(-a), H], [a, y0(a), H], [a, sill, H], [-a, sill, H]], 0.88);
    times(n, (i) => { const [p, q] = [A[i], A[i + 1]]; f([[...p, H], [...q, H], [q[0], y1(q[0]), H], [p[0], y1(p[0]), H]], 0.86); facet(g, [[...p, H], [...q, H], [...q, z], [...p, z]], { c: tone(FAR, 0.34 * k), o, out: [-p[0] - q[0], -1, 0] });
      const e = 1.24, P = [p, q].map(([x, y]) => [x * e, sp + (y - sp) * e]); f([[...p, H + 0.09], [...q, H + 0.09], [...P[1], H + 0.09], [...P[0], H + 0.09]], 1.2); });
    both((s) => facet(g, [[s * a, sill, H], [s * a, sill, z], [s * a, sp, z], [s * a, sp, H]], { c: tone(FAR, 0.42), o, out: [-s, 0, 0] })); facet(g, [[-a, sill, H + 0.12], [a, sill, H + 0.12], [a, sill, z], [-a, sill, z]], { c: tone(FAR, 1.2), o, out: [0, 1, 0] });
    f([...A.map(([x, y]) => [x, y, z]).reverse(), [-a, sill, z], [a, sill, z]], dark ? 0.08 : 0.24);
    // the shaft and its head
    const c = -W, r = 0.1, ya = y0(c) + 0.1, yb = sp - 0.05; for (const [h0, h1, q, t] of [[ya, yb, r, 0.95], [yb, yb + 0.26, r * 1.8, 1.2]]) { f([[c - q, h0, H + 0.05], [c, h0, H + q * 1.5], [c, h1, H + q * 1.5], [c - q, h1, H + 0.05]], t); f([[c, h0, H + q * 1.5], [c + q, h0, H + 0.05], [c + q, h1, H + 0.05], [c, h1, H + q * 1.5]], t * 0.72); }
  });
}
function masonry(g) {
  const walls = (a, b, o, size = 1.2) => { for (let u = a; u < b - 0.004; ) { const R = o?.R ?? inner(u + 0.05), plain = face(u + 0.03) < -0.15, w = min(b - u, 1 / max(8, Math.round((TAU * R) / (plain ? size * 1.7 : size)))); bay(g, u + w / 2, w * 1.0001, { ...o, plain, dark: g.R() < 0.4 }); u += w; } };
  // under the lowest turn, down into the cloud
  walls(U0, U0 + 1, { R: 7.3, lo: () => 0.06, hi: (u) => high(u) }, 2.3);
  walls(U0, U1 - 1, {}); 
  walls(U1 - 1, U1, { R: OCT, hi: () => 22.6 }, 1.4);
  times(8, (i) => bay(g, (i + 0.5) / 8, 1 / 8, { R: 1.36, lo: () => 22.8, hi: () => 25.05, dark: true, plain: face((i + 0.5) / 8) < -0.15 }));
  const ring = (rows, n) => turned(g, rows, { n, turn: PI / n });
  ring([[OCT + 0.02, 22.4, 0.7], [OCT + 0.16, 22.58, 1.1], [OCT + 0.16, 22.74, 1.27], [1.3, 22.84, 0.9]], 8);
  ring([[9.35, 0, 0.8], [9.35, 0.55, 1.2], [8.9, 0.7, 0.9], [7.2, 1.0, 0.7]], 24);
}
const walk = (a, b, f) => { for (let u = a; u < b; ) u += f(u); };
// where they crowd together and where there are few
const pack = (u) => 0.5 + 0.5 * sin(u * 23 + 1.6 * sin(u * 8.3));
function lights(g) {
  for (const [u, r, h] of GIANT) taper(g, on(u, wide(u) - r - 0.04, high(u) + 0.02), r, h, { n: 8, size: 1.1 + r * 2.4, wick: false, k: 0.9 });
  walk(U0 + 0.02, U1 - 0.03, (u) => {
    const f = face(u), k = pack(u), r = g.R(0.075, 0.13) * (u < 1.3 ? 1.12 : 0.95), h = mix(0.2, 0.95, g.R() ** 1.5) * mix(0.65, 1.2, k), step = (f < -0.2 ? 2.4 : mix(0.62, 0.21, k)) * g.R(0.75, 1.3) / (TAU * wide(u));
    if (GIANT.some(([v, q]) => abs(v - u) * TAU * wide(u) < q + r)) return step;
    if (g.R() < 0.07) { taper(g, on(u, wide(u) - 0.24, high(u) + 0.02), g.R(0.15, 0.2), g.R(0.9, 1.35), { n: 6, half: false, wick: false, size: 1.1, k: 0.88 }); return step * 1.3; }
    const R0 = min(inner(u) + 0.2, wide(u) - 0.2), R1 = wide(u) - 0.1; taper(g, on(u, mix(R0, R1, g.R()), high(u) + 0.02), r, h, { n: 4, half: false, wick: false, size: 0.55 + r * 2.4, lit: g.R() < 0.92, k: 0.84 }); return step;
  });
  times(7, (i) => taper(g, on(i / 7 - 0.21, OCT - 0.02, 22.74), 0.07, 0.2 + 0.2 * (i % 2), { n: 4, half: false, wick: false, size: 0.65 }));
  taper(g, [0, 25.3, 0], 0.43, 3.01, { n: 12, size: 3 }); for (const [x, z, r, h] of [[-1.0, 0.2, 0.2, 1.3], [0.98, 0.3, 0.19, 1.05], [-0.62, 0.75, 0.13, 0.55], [0.62, 0.8, 0.13, 0.62], [0.1, 1.1, 0.1, 0.34], [0.6, -0.7, 0.15, 0.7], [-0.6, -0.7, 0.13, 0.5]]) taper(g, [x, 25.2, z], r, h, { n: 6, half: false, wick: false, size: 0.9 + r * 3 });
}
// Old ivory: bright along the crest, honey and grey in the folds
const WAXY = (y) => [mix(0.62, 1.04, y), mix(0.56, 0.99, y), mix(0.47, 0.9, y)];
// one run of wax, open behind: from p down by len, turning about the axis of the tower with the wall. w: half its width at the top
function run(g, u, r, y, len, w, { foot = 0, lean = 0, segs = 2, k = 1 } = {}) {
  const S = foot ? [[0, 1], [0.12, 0.5], [0.72, 0.42], [1, foot]] : segs > 1 ? [[0, 1], [0.2, 0.48], [0.88, 0.26], [1, 0.06]] : [[0, 1], [0.4, 0.42], [1, 0.08]], rows = S.map(([t, q]) => { const W = w * q, a = u + lean * t, R = r - 0.05 * t + (foot ? t * t * foot * 0.5 * w : 0), Y = y - len * t; return times(3, (j) => { const b = a + ((j - 1) * W) / (TAU * R), d = j === 1 ? 1 : 0, n = u + (j - 1) * 0.16; return g.v(on(b, R + d * W * 0.85, Y), [sin(n * TAU), 0.12, cos(n * TAU)], g.uv('wax', fold(u * 9 + j * 0.05), fold(Y / 2.2)), { c: tone(WAXY(clamp(0.9 - 0.6 * t) * (d ? 1 : 0.25)), k) }); }); });
  for (let i = 1; i < rows.length; i++) for (let j = 0; j < 2; j++) { g.tri(rows[i - 1][j], rows[i - 1][j + 1], rows[i][j + 1]); g.tri(rows[i - 1][j], rows[i][j + 1], rows[i][j]); }
}
function wax(g) {
  // what covers the ledge: from the wall over a swollen lip to a ragged hem
  const st = []; walk(U0, U1, (u) => { st.push(u); return (face(u) < -0.2 ? 1.6 : 0.32) * g.R(0.8, 1.2) / (TAU * wide(u)); }); st.push(U1);
  const swell = st.map(() => g.R()), hem = st.map((u, i) => 0.2 + 0.2 * (0.5 + 0.5 * sin(i * 1.9 + 2 * sin(i * 0.73))) + 0.12 * g.R());
  skin(g, 4, st.length, (i, j) => { const u = st[j], y = high(u), r = wide(u), s = swell[j]; return [on(u, min(inner(u) - 0.05, r - 0.5), y + 0.03), on(u, r - 0.1, y + 0.0 + 0.34 * s), on(u, r + 0.0 + 0.27 * s, y - 0.12 - 0.12 * s), on(u, r - 0.02, y - 0.12 - hem[j])][i]; }, { tile: 'wax', T: 2.2, out: (p, i) => [p[0], i < 2 ? 9 : 1, p[2]], c: (i, j) => WAXY([0.35, 0.62 + 0.38 * swell[j], 0.35 + 0.55 * swell[j], 0.05][i]) });
  // icicles, a few long and most of them short, never evenly spaced
  walk(U0, U1, (u) => {
    const f = face(u), k = 0.5 + 0.5 * sin(u * 31 + 2 * sin(u * 11.3)), room = (u < U0 + 1 ? high(u) - 0.6 : high(u) - high(u - 1)), long = g.R() ** 1.7, len = min(room * 0.9, mix(0.35, 3.3, long) * mix(0.5, 1.2, k)), w = g.R(0.07, 0.11) * mix(1, 1.5, long);
    run(g, u, wide(u) + 0.06, high(u) - 0.1, len, w * 2, { lean: g.R(-0.04, 0.04) / wide(u), segs: len > 1.1 ? 2 : 1 }); return (f < -0.2 ? 2.2 : mix(0.5, 0.17, k)) * g.R(0.6, 1.4) / (TAU * wide(u));
  });
  // great falls that got down to the next turn, and to the ground
  for (const [u, w] of [[-0.12, 0.3], [-0.085, 0.42], [-0.05, 0.26], [0.09, 0.3], [0.125, 0.4], [0.16, 0.28], [0.82, 0.2], [1.17, 0.18], [-0.2, 0.24], [0.21, 0.22]]) { const low = u - 1 > U0 ? high(u - 1) : 0.8; run(g, u, wide(u) + 0.05, high(u) - 0.05, high(u) - low - 0.05, w, { foot: 1.7, segs: 3 }); }
  walk(-1.3, -0.7, (u) => { run(g, u, wide(u) + 0.05, high(u) - 0.1, high(u) - 0.65, g.R(0.2, 0.42), { foot: g.R(1.2, 1.7), segs: 3, k: 0.92 }); return g.R(0.018, 0.05); });
  // what ran down the greatest of the candles, and the heap that each stands in
  for (const [u, q, h] of GIANT) { const R = wide(u) - q - 0.04; for (const [d, l] of [[-0.55, 0.8], [0.5, 0.55]]) run(g, u + (d * q) / (TAU * R), R + q * 0.8, high(u) + h - 0.04, h * l, 0.09, { segs: 1, k: 1.08 }); }
  for (const [d, l] of [[-0.5, 1.2], [0.1, 0.7], [0.6, 1.7]]) run(g, d / 5, 0.4, 28.2, l, 0.1, { segs: 1, k: 1.08 });
  // its head
  const n = 20, gap = times(n + 1, (j) => 0.25 + 0.5 * ((j * 7) % n) / n); gap[n] = gap[0];
  skin(g, 4, n + 1, (i, j) => { const u = j / n, w = 0.05 * sin(j * 2.4 * (j % n ? 1 : 0)); return [on(u, 0.2, 25.42), on(u, 1.24 + w, 25.4), on(u, 1.52 + w, 25.16), on(u, 1.45 + w, 25.1 - gap[j])][i]; }, { tile: 'wax', T: 2.2, out: (p, i) => [p[0], i < 2 ? 9 : 1, p[2]], c: (i) => WAXY([0.8, 1, 0.92, 0.35][i]) });
  walk(0, 1, (u) => { run(g, u, 1.47, 25.05, mix(0.7, 2.25, g.R() ** 1.2), g.R(0.11, 0.2)); return (face(u) < -0.2 ? 0.12 : 0.036) * g.R(0.7, 1.3); });
}
// How near a place stands to the flames of a ledge
const glow = (x, y, z) => { const r = hypot(x, z), a = (Math.atan2(x, z) / TAU + 1 - U0) % 1 + U0; let k = 0; for (let u = a; u < U1; u += 1) { const d = y - high(u); k = max(k, d > -0.1 ? clamp(1 - d / 2.0) * mix(0.75, 1.1, pack(u)) : clamp(1 + d / 0.7) * 0.5); } if (y > 22.7) k = max(k, clamp(1 - (y - 22.7) / 1.3) * 0.8, y > 25.1 ? 0.8 : 0); return k; };
function tower(make) {
  const o = { origin: 'base', reach: 0.8, deep: 0.4, rays: 12 };
  make('halls', 'hallCandleSpire', (g) => { lights(g); warm(g, (x, y, z) => 0.85); }, { ...o, deep: 0 });
  make('halls', 'hallCandleSpire', (g) => { masonry(g); warm(g, (x, y, z) => glow(x, y, z) ** 1.6 * 0.85); }, { ...o, part: 'stone' });
  make('halls', 'hallCandleSpire', (g) => { wax(g); warm(g, (x, y, z) => glow(x, y, z) * 0.16); }, { ...o, part: 'wax', deep: 0.3 });
}
export const HALLS = [(make) => {
  const o = { origin: 'base', reach: 0.35, deep: 0.55, rays: 24 };
  make('halls', 'hallRailFine', rail, o); make('halls', 'hallPostFine', post, o);
}, candelabra, chandelier, basket, tower];
