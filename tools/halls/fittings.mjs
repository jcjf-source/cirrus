// The pieces that every painted hall shares, cut finer than the first set: balustrade and pedestal, fire basket, candelabra, chandelier and the tower of candles.
// Each has the size and the origin of the model it can stand in for (hallRail, hallPost, hallSteps, hallRailWax, hallPostWax, hallCrown, lampCandelabra, lampChandelier, lampTower).
import { PI, TAU, abs, add, cos, cross, curve, hypot, max, min, mix, rng, sin, sub, unit } from '../propkit.mjs';
import { both, clamp, fold, rivet, skin, socket, times } from '../propkit2.mjs';
import { warm } from '../props_lamps9.mjs';

const { atan2, floor, round } = Math;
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
// the sides of a shaft X to either hand, from y0 to y1, each with a sunk panel, its lower edge in the light
function panels(g, X, y0, y1, p0, p1, a, b, d, sides) {
  for (const s of sides) g.at({ r: [0, (s * PI) / 2, 0] }, () => { const z = X, o = [g.R(2), g.R(2)], f = (P, k) => facet(g, P, { c: tone(STONE, k), o, out: [0, 0, 1] }), O = [[-X, y0], [X, y0], [X, y1], [-X, y1]], M = [[-a, p0], [a, p0], [a, p1], [-a, p1]], N = [[-b, p0 + a - b], [b, p0 + a - b], [b, p1 - a + b], [-b, p1 - a + b]];
    times(4, (i) => { const j = (i + 1) % 4; f([[...O[i], z], [...O[j], z], [...M[j], z], [...M[i], z]], 0.88); f([[...M[i], z], [...M[j], z], [...N[j], z - d], [...N[i], z - d]], [1.27, 0.56, 0.24, 0.62][i]); }); f(N.map((p) => [...p, z - d]), 0.72); });
}
function post(g) {
  const rows = [[0.43, 0, 0.68], [0.43, 0.15, 1.27], [0.412, 0.17, 1.15], [0.372, 0.176, 0.5], [0.372, 0.225, 1.25], [0.352, 0.243, 0.8], [0.31, 0.3, 0], [0.31, 1.1, 0.4], [0.34, 1.125, 0.6], [0.345, 1.165, 0.3], [0.45, 1.2, 0.78], [0.45, 1.292, 1.27], [0.428, 1.318, 1.18], [0.35, 1.328, 0.55], [0.35, 1.365, 1.27], [0.322, 1.4, 1.0], [0.0, 1.4, 1]];
  square(g, rows, { skip: [6, 15], chips: [[0, 1, 0.02], [1, 1, 0.045], [2, 1, 0.03], [10, 0, 0.012], [11, 0, 0.04], [12, 0, 0.02], [11, 2, 0.024], [14, 1, 0.02], [11, 12, 0.02], [12, 12, 0.02], [1, 21, 0.022]] });
  facet(g, [[-0.322, 1.4, 0.322], [0.322, 1.4, 0.322], [0.322, 1.4, -0.322], [-0.322, 1.4, -0.322]], { c: tone(STONE, 1.24), out: [0, 1, 0] });
  panels(g, 0.31, 0.3, 1.1, 0.4, 1.0, 0.2, 0.165, 0.034, [0, 1, 2, 3]);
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
function taper(g, [x, y, z], r, h, { n = 7, size = 1, lit = true, wick = true, half = true, k = 1, look = CREAM, T = 1 } = {}) {
  const a0 = g.R(TAU), u0 = g.R(2), rim = (a) => r * 0.28 * (0.5 + 0.5 * cos(a - a0)), row = (R, Y, m, c) => times(n + 1, (i) => { const a = ((i % n) / n) * TAU + a0; return g.v([x + sin(a) * R, y + Y(a), z + cos(a) * R], [sin(a), m, cos(a)], g.uv('wax', fold(u0 + (i / n) * 0.6 * T), fold(u0 * 1.7 + (Y(a) * T) / 0.9)), { c: tone(c, k) }); }),
    R = [row(r * 1.05, () => 0, 0.05, look[0]), ...(half ? [row(r, () => h * 0.6, 0.05, look[1])] : []), row(r * 0.97, (a) => h - rim(a), 0.35, look[2])];
  for (let i = 1; i < R.length; i++) for (let q = 0; q < n; q++) { g.tri(R[i - 1][q], R[i - 1][q + 1], R[i][q + 1]); g.tri(R[i - 1][q], R[i][q + 1], R[i][q]); }
  const o = g.v([x, y + h - r * 0.42, z], [0, 1, 0], g.uv('wax', 0.5, 0.5), { c: tone(look[3], k) }); for (let q = 0; q < n; q++) g.tri(o, R.at(-1)[q], R.at(-1)[q + 1]);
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
// One ledge winds up it, as in the paintings of the Tithe Door, Sister Wick's court and the Vigil, in storeys of uneven height that do not stand quite over one
// another. u counts its turns: whole numbers are at the front, a quarter further is at +x. Heights from its foot, 28.5 m under the topmost wick. The game always turns
// its front towards the visitor, so most of the work is there. Built straight, then bent (bend) as one piece: stone, wax and candles.
const line = (K) => (u) => { let i = 1; while (i < K.length - 1 && K[i][0] < u) i++; const [a, b] = [K[i - 1], K[i]], P = K[max(0, i - 2)], Q = K[min(K.length - 1, i + 1)], w = b[0] - a[0], t = clamp((u - a[0]) / w), m0 = ((b[1] - P[1]) / (b[0] - P[0])) * w, m1 = ((Q[1] - a[1]) / (Q[0] - a[0])) * w; return (2 * t ** 3 - 3 * t * t + 1) * a[1] + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * b[1] + (t ** 3 - t * t) * m1; };
const U0 = -1.46, U1 = 3.42, OCT = 1.7;
const high0 = line([[-1.5, 0.9], [-1.36, 1.5], [-1.2, 2.4], [-1.08, 3.5], [-1, 4.05], [-0.88, 4.7], [-0.75, 5.0], [-0.5, 5.9], [-0.25, 6.6], [0, 7.5], [0.25, 8.9], [0.5, 9.5], [0.75, 10.2], [1, 11.5], [1.25, 13.1], [1.5, 14.1], [1.75, 15.0], [2, 16.2], [2.25, 17.6], [2.5, 18.4], [2.75, 19.0], [3, 19.9], [3.25, 21.1], [3.5, 21.5]]);
const wide0 = line([[-1.5, 7.75], [-1.25, 7.6], [-1.08, 7.25], [-1, 6.95], [-0.75, 6.75], [-0.5, 6.5], [-0.25, 6.05], [0, 5.75], [0.25, 5.7], [0.5, 5.55], [0.75, 5.8], [1, 4.85], [1.25, 4.5], [1.5, 4.05], [1.75, 3.75], [2, 3.2], [2.25, 3.1], [2.5, 2.8], [2.75, 2.6], [3, 2.38], [3.25, 2.45], [3.5, 2.0]]);
// the ledge is old: it sags, and it is broken back in places
const high = (u) => high0(u) + 0.08 * sin(u * 29 + 2 * sin(u * 7)) + 0.05 * sin(u * 61), wide = (u) => wide0(u) + (0.13 * sin(u * 37 + 1.3) + 0.09 * sin(u * 83)) * clamp(wide0(u) / 5);
// Its last turn runs down to the ground on the left, and a second ramp runs down on the right. Below, all of it swells out
const high2 = line([[-1, 3.75], [-0.9, 3.0], [-0.78, 1.9], [-0.64, 1.1], [-0.56, 0.8]]), wide2 = line([[-1, 7.3], [-0.9, 7.55], [-0.75, 7.7], [-0.56, 7.6]]), V0 = -1.005, V1 = -0.57;
const swell = (r, y) => r * (1 + 0.15 * clamp((6 - y) / 6) ** 1.7);
const lean = (y) => { const k = clamp((y - 5) / 3) * clamp((25 - y) / 3); return [k * (0.17 * sin(y * 0.62 + 0.4) - 0.06), k * 0.15 * sin(y * 0.47 + 2)]; };
const bend = ([x, y, z]) => { const r = hypot(x, z) || 1, k = min(swell(r, y), 9.27) / r, [a, b] = lean(y); return [x * k + a, max(0, y), z * k + b]; }, spread = (g) => { for (let i = 0; i < g.p.length; i += 3) [g.p[i], g.p[i + 1], g.p[i + 2]] = bend([g.p[i], g.p[i + 1], g.p[i + 2]]); };
const inner = (u) => (u + 1 > U1 ? OCT : max(OCT, wide(u + 1) - 0.3)), over = (u) => (u + 1 > U1 ? 22.6 : high(u + 1));
const on = (u, r, y) => [sin(u * TAU) * r, y, cos(u * TAU) * r], face = (u) => cos(u * TAU), walk = (a, b, f) => { for (let u = a; u < b; ) u += f(u); };
// Where its candles stand, settled once for all its parts: [turn, distance from the axis, height, thickness, length]. The great ones, that break its outline, by hand;
// the rest in companies, tall in the middle and low at their edges, with bare ledge between them
const GIANT = [[0.79, 0.3, 2.4], [0.235, 0.33, 2.5], [1.25, 0.28, 1.9], [1.75, 0.25, 1.5], [2.25, 0.2, 1.3], [2.74, 0.2, 1.2], [3.27, 0.22, 1.6], [1.06, 0.25, 1.9], [1.1, 0.19, 1.1], [2.07, 0.18, 1.1], [-0.085, 0.3, 2.0], [-0.045, 0.19, 1.1], [0.14, 0.22, 1.2], [1.52, 0.24, 1.4], [0.5, 0.27, 1.35], [-1.07, 0.3, 1.9], [-0.79, 0.24, 1.6], [1.86, 0.17, 0.9]];
const STAND = (() => {
  const R = rng(5150), L = GIANT.map(([u, r, h]) => [u, wide(u) - r - 0.06, high(u) + 0.02, r, h, 1]);
  const crowd = (a, b, hi, wd, back) => walk(a, b, (u) => {
    const M = TAU * wd(u); if (face(u) < -0.2) { L.push([u, mix(min(back(u) + 0.2, wd(u) - 0.2), wd(u) - 0.12, R()), hi(u), R(0.08, 0.15), R(0.3, 0.9)]); return R(0.6, 2.2) / M; }
    const W = mix(0.7, 3.4, R() ** 1.4), n = round(W * R(3.6, 5.6)), top = R(0.55, 1.25);
    times(n, () => { const s = R() + R() - 1, v = u + ((s + 1) / 2) * (W / M), q = 1 - abs(s) ** 1.5, h = mix(0.16, top, q * R(0.35, 1)), r = clamp(0.075 + 0.075 * h * R(0.6, 1.3), 0.07, 0.17); if (v < b && !GIANT.some(([g, k]) => hi === high && abs(g - v) * M < k + r)) L.push([v, mix(min(back(v) + 0.2, wd(v) - 0.2), wd(v) - 0.1, R() ** 0.8), hi(v) + 0.02, r, h]); });
    return (W + mix(0.25, 1.9, R() ** 1.3)) / M;
  });
  crowd(U0 + 0.02, U1 - 0.03, high, wide, inner); crowd(V0 + 0.05, V1 - 0.01, high2, wide2, wide);
  walk(-1.3, -0.68, (u) => { times(round(R(1, 5)), () => L.push([u + R(-0.012, 0.012), R(7.65, 8.1), 0.34, R(0.08, 0.14), R(0.25, 0.9)])); return R(0.025, 0.075); });
  for (let i = 0; i < 9; i++) L.push([i / 9 - 0.21 + R(-0.03, 0.03), OCT - 0.02, 22.72, R(0.06, 0.09), R(0.2, 0.6)]);
  for (const [x, z, r, h] of [[-1.0, 0.2, 0.2, 1.3], [0.98, 0.3, 0.19, 1.05], [-0.62, 0.75, 0.13, 0.55], [0.62, 0.8, 0.13, 0.62], [0.1, 1.1, 0.1, 0.34], [-0.3, 1.0, 0.09, 0.3], [0.6, -0.7, 0.15, 0.7], [-0.6, -0.7, 0.13, 0.5]]) L.push([Math.atan2(x, z) / TAU, hypot(x, z), 25.2, r, h]);
  return L;
})();
// how much of their light gets to a place: only what stands within a metre or two of a flame is gold, and little of it gets down past the ledge
const FLAMES = STAND.map(([u, r, y, q, h]) => [...on(u, r, y + min(h, 1.1) * 0.7), 0.5 + q * 3]);
const glow = (x, y, z) => { let k = 0; for (const [a, b, c, s] of FLAMES) { const v = y - b, d = (x - a) ** 2 + (z - c) ** 2 + (v > 0 ? 0.36 * v * v : 1.6 * v * v); if (d < 5) k += s * Math.exp(-d / 0.5); } return 1 - Math.exp(-0.8 * k); };
// The wall between two turns of the ledge, in rough courses. A bay is either blind or has a small pointed niche in a moulded frame. f(P, how light)
const FAR = [0.98, 0.98, 1.0];
function bay(g, u, w, { R = inner(u), lo = high, hi = over, plain = false, niche = 0, saint = false, shaft = true } = {}) {
  const H = R * cos(w * PI), W = R * sin(w * PI), y0 = (x) => lo(u + (x / W) * w * 0.5) - 0.06, y1 = (x) => hi(u + (x / W) * w * 0.5) - 0.02, o = [g.R(2), g.R(2)], out = [0, 0, 1], f = (P, c, n = out) => facet(g, P, { c: (Array.isArray(c) ? c : P.map(() => c)).map((v, i) => tone(FAR, v * mix(0.5, 1, clamp((y1(clamp(P[i][0], -W, W)) - P[i][1]) / 1.1)))), o, T: 1.6, out: n });
  // courses of stone from x = a to b
  const wall = (a, b, n, m) => times(n, (i) => { const cut = times(m + 1, (j) => (j === 0 ? a : j === m ? b : mix(a, b, (j + g.R(-0.28, 0.28)) / m))), at = (x, t) => mix(y0(x), y1(x), t); times(m, (j) => { const [l, r] = [cut[j], cut[j + 1]], v = g.R(0.6, 1.2), z = H + (m > 1 ? g.R(-0.03, 0.05) : 0); f([[l, at(l, i / n), z], [r, at(r, i / n), z], [r, at(r, (i + 1) / n), z], [l, at(l, (i + 1) / n), z]], [0.6 * v, 0.6 * v, v, v]); }); });
  g.at({ r: [0, u * TAU, 0] }, () => {
    const top = min(y1(-W), y1(W)), low = max(y0(-W), y0(W)), tall = top - low, rows = max(2, round(tall / 0.75)); if (plain) return wall(-W, W, max(2, rows - 1), 1);
    if (shaft) { const c = -W, r = 0.12, ya = y0(c) + 0.05, yb = top - 0.9; for (const [h0, h1, q, t] of [[ya, yb, r, 1.1], [yb, yb + 0.26, r * 1.35, 1.2]]) { f([[c - q, h0, H + 0.04], [c, h0, H + q * 1.7], [c, h1, H + q * 1.7], [c - q, h1, H + 0.04]], t); f([[c, h0, H + q * 1.7], [c + q, h0, H + 0.04], [c + q, h1, H + 0.04], [c, h1, H + q * 1.7]], t * 0.5); } }
    const a = min(0.46, W * 0.5), h = tall * niche, sill = low + tall * 0.2, sp = sill + h, z = H + 0.015; if (!niche || sp + a * 1.6 > top - 0.25) return wall(-W, W, rows, 3);
    wall(-W, W, rows, 2);
    // the frame stands forward of the wall and the niche is dark within it, a lighter reveal on the right
    const A = [[-a, sill], [-a, sp], [-a * 0.66, sp + a * 0.85], [0, sp + a * 1.55], [a * 0.66, sp + a * 0.85], [a, sp], [a, sill]], O = A.map(([x, y]) => [x * 1.42, y <= sp ? y : sp + (y - sp) * 1.34]);
    f(A.map((p) => [...p, z + 0.02]), A.map(([, y]) => (y < sp ? 0.1 : 0.04))); f([[a, sill, z + 0.13], [a, sp, z + 0.13], [a * 0.72, sp, z + 0.03], [a * 0.72, sill, z + 0.03]], 0.4, [-1, 0, 1]);
    for (let i = 1; i < A.length; i++) f([[...A[i - 1], z + 0.13], [...A[i], z + 0.13], [...O[i], z + 0.13], [...O[i - 1], z + 0.13]], i < 4 ? 1.05 : 0.86);
    f([[-a * 1.6, sill - 0.2, z + 0.16], [a * 1.6, sill - 0.2, z + 0.16], [a * 1.6, sill, z + 0.16], [-a * 1.6, sill, z + 0.16]], 1.0); f([[-a * 1.6, sill - 0.2, z + 0.16], [a * 1.6, sill - 0.2, z + 0.16], [a * 1.5, sill - 0.36, z], [-a * 1.5, sill - 0.36, z]], 0.3, [0, -1, 0.5]);
    if (saint) g.at({ p: [0, sill, z + 0.03] }, () => turned(g, [[0.2, 0, 1], [0.2, 0.12, 1.2], [0.18, 0.16, 0.8], [0.25, 0.7, 1.1], [0.22, 1.05, 1.25], [0.08, 1.2, 0.8], [0.12, 1.34, 1.27], [0, 1.48, 1.2]].map(([r, y, c]) => [r * a * 2, (y * (h + a * 0.8)) / 1.5, c]), { n: 6, c: FAR }));
  });
}
// The edge of the ledge itself, that shows where no wax has come over it
function lip(g, a, b, hi, wd) { const o = [g.R(2), g.R(2)], k = g.R(0.8, 1.1), P = (u, d, y) => on(u, wd(u) - d, hi(u) - y), out = on((a + b) / 2, 1, 0); for (const [d0, y0, d1, y1, c, n] of [[0.03, 0.34, 0.03, 0.02, 1, 0], [0.36, 0.6, 0.03, 0.34, 0.35, -1], [0.03, 0.02, 0.9, 0.0, 1.1, 9]]) facet(g, [P(a, d0, y0), P(b, d0, y0), P(b, d1, y1), P(a, d1, y1)], { c: tone(FAR, c * k), o, T: 1.6, out: [out[0], n, out[2]] }); }
function masonry(g) {
  const walls = (a, b, o = {}, size = 1.6) => { for (let u = a, i = 0; u < b - 0.004; i++) { const R = o.R?.(u + 0.04) ?? inner(u + 0.04), plain = face(u + 0.03) < -0.12, w = min(b - u, (plain ? 1.6 : g.R(0.8, 1.2)) / max(7, (TAU * R) / size)), saint = !plain && abs(u + w / 2 - 1.02) < w / 2; bay(g, u + w / 2, w * 1.0001, { ...o, R, plain, saint, niche: saint ? 0.34 : g.R() < (o.often ?? 0.74) ? g.R(0.2, 0.46) : 0, shaft: g.R() < 0.6 }); if (o.edge) for (const [p, q] of plain ? [[0, 1]] : [[0, 0.5], [0.5, 1]]) lip(g, u + w * p, u + w * q, o.hi, o.edge); u += w; } };
  // under the lowest turn and under the ramp on the right, down to the ground
  walls(U0, U0 + 1, { R: (u) => wide(u) - 0.3, lo: () => 0.06, hi: high, edge: wide }, 1.8);
  walls(V0, V1, { R: (u) => wide2(u) - 0.3, lo: () => 0.06, hi: high2, edge: wide2 }, 1.8);
  walls(U0, U1 - 1, { hi: over, edge: (u) => wide(u + 1) });
  walls(U1 - 1, U1, { R: () => OCT, hi: () => 22.6, often: 1 }, 1.2);
  times(8, (i) => bay(g, (i + 0.5) / 8, 1 / 8, { R: 1.36, lo: () => 22.8, hi: () => 25.05, niche: 0.36, shaft: false, plain: face((i + 0.5) / 8) < -0.15 }));
  const ring = (rows, n) => turned(g, rows, { n, turn: PI / n, c: FAR });
  ring([[OCT + 0.02, 22.3, 0.6], [OCT + 0.16, 22.5, 1.0], [OCT + 0.16, 22.72, 1.2], [1.3, 22.84, 1]], 8);
}
// Tallow with a flame in it: gold under the wick, brown at its foot
const TALLOW = [[0.6, 0.4, 0.22], [0.92, 0.68, 0.4], [1.27, 1.08, 0.74], [1.27, 0.98, 0.55]];
function lights(g) {
  const R = rng(64); for (const [u, r, y, q, h, great] of STAND) taper(g, bend(on(u, r, y)), q, h, { wick: false, look: TALLOW, n: great ? 8 : q > 0.125 ? 6 : 4, half: !!great, size: great ? 1.1 + q * 2.4 : 0.55 + q * 2.4, lit: great || R() < 0.93 });
  taper(g, [0, 25.3, 0], 0.43, 3.01, { n: 12, size: 3, look: TALLOW });
}
// Old tallow: grey, and pale only along the crest
const WAXY = (y) => [mix(0.42, 1.04, y), mix(0.41, 1.0, y), mix(0.42, 0.97, y)];
// One tongue of it, open behind: from the hem down by len, turning about the axis of the tower with the wall. w: half its width at the hem, q: lower down, blunt at its end
function tongue(g, u, r, y, len, w, q, { drift = 0, foot = 0, k = 1 } = {}) {
  const S = len > 1 ? [[0, w, 0.5], [0.24, mix(w, q, 0.6), 0.85], [len * 0.5, q * 0.85, 0.66], [len - q * 1.2, foot || q * 0.55, 0.42], [len, foot ? foot * 0.8 : q * 0.2, 0.24]] : [[0, w, 0.5], [len * 0.35, q * 1.1, 0.75], [len - q * 0.9, q * 0.66, 0.45], [len, q * 0.25, 0.28]];
  const rows = S.map(([d, W, l]) => { const a = u + drift * (d / len), R = r - 0.05 * (d / len), Y = y - d; return times(3, (j) => { const m = j === 1 ? 1 : 0, b = a + ((j - 1) * W) / (TAU * R), n = u + (j - 1) * 0.17; return g.v(on(b, R + m * min(W, 0.24) * 0.85, Y), [sin(n * TAU), 0.1, cos(n * TAU)], g.uv('wax', fold(u * 9 + j * 0.05), fold(Y / 2.2)), { c: tone(WAXY(clamp(l * (m ? 1.1 : 0.3))), k) }); }); });
  for (let i = 1; i < rows.length; i++) for (let j = 0; j < 2; j++) { g.tri(rows[i - 1][j], rows[i - 1][j + 1], rows[i][j + 1]); g.tri(rows[i - 1][j], rows[i][j + 1], rows[i][j]); }
}
// Wax over a ledge from a to b: one broad sheet with a swollen brow and an uneven hem, and tongues from it, wide and narrow, some of them far down. deep: how heavy it is
function sheet(g, a, b, deep, { hi, wd, back, room, closed = false }) {
  const st = []; walk(a, b, (u) => { st.push(u); return (face(u) < -0.2 ? 1.1 : g.R(0.26, 0.42)) / (TAU * wd(u)); }); if (b - st.at(-1) < 0.12 / (TAU * wd(b))) st.pop(); st.push(b); const N = st.length; if (N < 3) return;
  let v = 0.5; const s = st.map(() => g.R()), H = st.map((u, j) => { v = clamp(v + g.R(-0.6, 0.6), 0.05, 1); const e = closed ? 1 : clamp(min(j, N - 1 - j) / 2.2) ** 0.7; return min(room(u) * 0.45, mix(0.1, mix(0.22, 1.05, v) * deep, e)); }); if (closed) { s[N - 1] = s[0]; H[N - 1] = H[0]; }
  skin(g, 5, N, (i, j) => { const u = st[j], y = hi(u), r = wd(u), q = s[j], h = H[j]; return [on(u, min(back(u) - 0.05, r - 0.4), y + 0.03), on(u, r - 0.16, y + 0.03 + 0.12 * q), on(u, r + 0.04 + 0.12 * q, y - 0.1), on(u, r + 0.03 + 0.24 * q * min(1, h * 2), y - 0.12 - h * 0.55), on(u, r + 0.0, y - 0.14 - h)][i]; }, { tile: 'wax', T: 2.2, out: (p, i) => [p[0], i < 2 ? 9 : 1.2, p[2]], c: (i, j) => WAXY([0.45, 0.85 + 0.2 * s[j], 0.5 + 0.55 * s[j], 0.12 + 0.75 * s[j], 0.04 + 0.34 * s[j]][i]) });
  walk(a + (b - a) * 0.02, b - 0.1 / (TAU * wd(b)), (u) => {
    const M = TAU * wd(u), i = clamp(st.findIndex((x) => x > u) - 1, 0, N - 2), t = (u - st[i]) / (st[i + 1] - st[i] || 1), h = mix(H[i], H[i + 1], t), L = room(u) - h - 0.2, back2 = face(u) < -0.2, q = back2 ? 0.14 : mix(0.045, 0.19, g.R() ** 1.5) * mix(0.8, 1.15, deep), far = g.R() ** (q > 0.11 ? 1.5 : 2.6), len = min(L * 0.96, 0.24 + q + far * 2.7 * mix(0.7, 1.2, deep));
    if (len > 0.25 && g.R() < 0.9) tongue(g, u, wd(u) + 0.03, hi(u) - 0.04 - h, len, q * g.R(1.8, 2.5), q, { drift: g.R(-0.06, 0.06) / M, foot: len > L * 0.95 && L < 4 ? q * 2 : 0 });
    return (back2 ? 1.5 : q * 1.5 + mix(0.1, 0.5, g.R() ** 1.4)) / M;
  });
}
function wax(g) {
  const main = { hi: high, wd: wide, back: inner, room: (u) => (u < U0 + 1 ? high(u) - 0.35 : high(u) - high(u - 1)) }, side = { hi: high2, wd: wide2, back: wide, room: (u) => high2(u) - 0.3 };
  // heavy here, thin there, and between them bare stone: [from, to, how heavy], by hand where it is seen
  for (const [a, b, d] of [[-1.46, -1.2, 0.8], [-1.18, -1.01, 1.35], [-0.995, -0.89, 0.7], [-0.87, -0.7, 1.1], [-0.6, -0.4, 0.8], [-0.3, -0.12, 1.25], [-0.11, 0.0, 0.7], [0.02, 0.28, 1.45], [0.36, 0.6, 0.8], [0.7, 0.93, 1.3], [0.94, 1.01, 0.5], [1.045, 1.3, 1.45], [1.4, 1.6, 0.8], [1.69, 1.94, 1.25], [1.95, 2.02, 0.5], [2.05, 2.32, 1.35], [2.45, 2.6, 0.7], [2.68, 2.9, 1.1], [2.97, 3.05, 0.6], [3.08, 3.42, 1.15]]) sheet(g, a, b, d, main);
  for (const [a, b, d] of [[-1.0, -0.93, 0.7], [-0.905, -0.76, 1.2], [-0.74, -0.57, 0.9]]) sheet(g, a, b, d, side);
  // the heaps that the great candles stand in, and what ran down them
  for (const [u, q] of GIANT) { const R = wide(u) - q - 0.06; g.at({ p: on(u, R, high(u)) }, () => g.lathe([[q * 2.1, -0.05, 'wax', 0.6], [q * 1.5, 0.12, 'wax', 0.85], [q * 1.12, 0.36, 'wax', 1.0], [q * 0.98, 0.6, 'wax', 0.9]], { n: 7, tile: 'wax', T: 2 })); }
  for (const [d, l] of [[-0.5, 1.2], [0.1, 0.7], [0.6, 1.7]]) tongue(g, d / 5, 0.4, 28.2, l, 0.12, 0.075);
  sheet(g, 0, 1, 1.05, { hi: () => 25.2, wd: (u) => 1.48 + 0.05 * sin(u * TAU * 3), back: () => 0.3, room: () => 2.4, closed: true });
}
// What has run down over a hundred years and lies about its foot, ragged, on the stone that it stands on
function apron(g) {
  const n = 64, e = times(n + 1, (j) => { const q = j % n; return 0.5 + 0.28 * sin(q * 0.9) + 0.22 * sin(q * 2.3 + 1); }), f = times(n + 1, (j) => (face(j / n) < -0.3 ? 0.4 : 1));
  skin(g, 4, n + 1, (i, j) => { const u = j / n, k = e[j] * f[j]; return [on(u, 7.3, 0.5 + 1.0 * k), on(u, 7.95 + 0.25 * k, 0.34 + 0.3 * k), on(u, 8.3 + 0.55 * k, 0.24), on(u, 8.45 + 0.78 * k, 0.1)][i]; }, { tile: 'wax', T: 2.2, out: (p, i) => [p[0], 6, p[2]], c: (i, j) => WAXY([0.35, 0.75, 0.5 + 0.4 * e[j], 0.15][i]) });
}
// light its stones and its wax by the flames, then bend it
const gild = (g, T) => { for (let i = 0; i < g.p.length; i += 3) { const k = glow(g.p[i], g.p[i + 1], g.p[i + 2]); T.forEach(([a, b], j) => (g.c[i + j] *= mix(a, b, k))); } };
function tower(make) {
  const o = { origin: 'base', reach: 0.8, deep: 0.35, rays: 12 };
  make('halls', 'hallCandleSpire', lights, { ...o, deep: 0 });
  make('halls', 'hallCandleSpire', (g) => { masonry(g); gild(g, [[0.25, 2.1], [0.23, 1.36], [0.23, 0.56]]); spread(g); turned(g, [[9.27, 0, 0.5], [9.27, 0.12, 0.6], [8.9, 0.16, 0.5], [7, 0.2, 0.4]], { n: 24, c: FAR }); }, { ...o, part: 'stone' });
  make('halls', 'hallCandleSpire', (g) => { wax(g); gild(g, [[0.84, 1.2], [0.84, 1.08], [0.86, 0.88]]); spread(g); apron(g); for (const [u, r, y, q, h, great] of STAND) if (great) { const [x, b, z] = bend(on(u, r, y)); for (const [d, l] of [[-0.6, 0.75], [0.55, 0.45]]) drip(g, [x + sin(u * TAU + d) * q * 0.96, b + h - 0.08, z + cos(u * TAU + d) * q * 0.96], h * l, 0.045, { n: 4 }); } }, { ...o, part: 'wax', deep: 0.25 });
}

/* ---------- the stairs ---------- */
// Eight treads going up towards -z between two balustrades, each 0.2 high and 0.4 deep, 6 wide. The size and the origin of hallSteps, for they are set flight on flight:
// the pedestal at the foot of one flight takes in the narrow pier at the head of the one below it.
function steps(g) {
  const N = 8, H = 0.2, D = 0.4, slope = Math.atan(0.5);
  times(N, (i) => {
    const y = H * (i + 1), f = -D * i + 0.03, b = -D * (i + 1) - 0.01, m = 4 + (i % 2), cut = times(m + 1, (j) => (j === 0 ? -3.05 : j === m ? 3.05 : -3.05 + (6.1 * j) / m + g.R(-0.22, 0.22)));
    for (const [P, out] of [[[[-3.05, y - H, f - 0.06], [3.05, y - H, f - 0.06], [3.05, y - 0.02, f - 0.06], [-3.05, y - 0.02, f - 0.06]], [0, 0, 1]], [[[-3.05, y - 0.03, f - 0.02], [3.05, y - 0.03, f - 0.02], [3.05, y - 0.03, b], [-3.05, y - 0.03, b]], [0, 1, 0]]]) facet(g, P, { c: tone(STONE, 0.12), out, tile: 'dressed' });
    times(m, (j) => {
      const l = cut[j] + (j ? 0.008 : 0), r = cut[j + 1] - (j < m - 1 ? 0.008 : 0), k = g.R(0.82, 1.02), o = [g.R(2), g.R(2)], q = (x) => 0.014 * (1 - (x / 3) ** 2) + g.R(0.006), dl = q(l), dr = q(r), F = (P, c, out) => facet(g, P, { c: (Array.isArray(c) ? c : P.map(() => c)).map((v) => tone(STONE, v * k)), o, out }), z1 = f - 0.03, e = 0.075;
      F([[l, y - dl, z1], [r, y - dr, z1], [r, y, b], [l, y, b]], [1.1, 1.1, 0.66, 0.66], [0, 1, 0]); F([[l, y - 0.022 - dl, f], [r, y - 0.022 - dr, f], [r, y - dr, z1], [l, y - dl, z1]], 1.22, [0, 1, 1]);
      F([[l, y - e, f], [r, y - e, f], [r, y - 0.022 - dr, f], [l, y - 0.022 - dl, f]], 0.92, [0, 0, 1]); F([[l, y - e, f], [r, y - e, f], [r, y - e - 0.012, f - 0.04], [l, y - e - 0.012, f - 0.04]], 0.1, [0, -1, 0.2]); F([[l, y - H, f - 0.045], [r, y - H, f - 0.045], [r, y - e, f - 0.045], [l, y - e, f - 0.045]], [0.72, 0.72, 0.3, 0.3], [0, 0, 1]);
    });
  });
  const up = (x, y, work) => g.at({ p: [x, y, 0], r: [0, PI / 2, 0] }, () => g.at({ r: [0, 0, slope] }, work)), long = (z) => -z / cos(slope), mirror = (P) => [...P, ...P.map((p, i) => [-p[0], p[1], P[i - 1]?.[2] ?? 0]).reverse()];
  for (const x of [-3.315, 3.309]) {
    const s = Math.sign(x), wall = 0.235, at = (z) => 0.12 - z / 2;
    for (const [z0, z1] of [[0, -0.9], [-0.9, -2.05], [-2.05, -3.2]]) facet(g, [[x + s * wall, 0, z0], [x + s * wall, 0, z1], [x + s * wall, at(z1), z1], [x + s * wall, at(z0), z0]], { c: tone(STONE, 0.62 + 0.1 * sin(z1 * 7)), out: [s, 0, 0] });
    up(x, 0.1, () => course(g, [long(-0.2), long(-1.6), long(-3.25) - 0.02], mirror([[0.235, 0, 0.6], [0.26, 0.03, 0.9], [0.26, 0.1, 1.2], [0.225, 0.13, 0.6], [0.2, 0.15, 1.05]]), { ends: 0.5 }));
    up(x, 0.89, () => { const over = mirror([[0.13, 0, 0.45], [0.15, 0.035, 0.35], [0.2, 0.055, 0.75], [0.215, 0.12, 1.27], [0.19, 0.15, 1.2]]); course(g, [long(-0.33), long(-0.9), long(-1.66)], over, { chips: [[1, 3, 0.026]], ends: 0.5 }); course(g, [long(-1.675), long(-2.3), long(-3.25) - 0.075], over, { chips: [[1, 6, 0.024], [0, 3, 0.016]], ends: 0.5, k: 0.95 }); });
    times(6, (i) => { const z = -0.7 - i * 0.404, y0 = 0.268 - z / 2, y1 = 0.89 - z / 2, c = tone(STONE, 0.95 + 0.07 * sin(i * 2.7 + x)); g.at({ p: [x, 0, z], r: [0, PI / 2, 0] }, () => { block(g, 0, y0 + 0.012, 0.082, 0.062, 1, c, 1); block(g, 0, y1 - 0.012, 0.07, 0.056, -1, c, 0.82); }); g.at({ p: [x, y0 + 0.07, z], s: [0.92, (y1 - y0 - 0.13) / 0.488, 0.92] }, () => turned(g, VASE.filter((_, j) => j !== 3 && j !== 8 && j !== 5), { n: 7, turn: i * 0.5, c })); });
    // the pedestal at the foot, and the pier at the head
    g.at({ p: [x, 0, -0.156] }, () => { square(g, [[0.3, 0, 0.68], [0.3, 0.15, 1.27], [0.275, 0.175, 0.6], [0.25, 0.24, 0], [0.235, 1.1, 0.4], [0.26, 1.15, 0.35], [0.3, 1.19, 0.78], [0.3, 1.285, 1.27], [0.28, 1.315, 0.6], [0.235, 1.325, 0.6], [0.235, 1.37, 1.27], [0.215, 1.4, 1]], { cols: [-1, 1], skip: [3], chips: [[1, 1, 0.024], [7, 0, 0.024], [6, 0, 0.01], [7, 2, 0.016]] }); facet(g, [[-0.215, 1.4, 0.215], [0.215, 1.4, 0.215], [0.215, 1.4, -0.215], [-0.215, 1.4, -0.215]], { c: tone(STONE, 1.24), out: [0, 1, 0] }); panels(g, 0.242, 0.24, 1.1, 0.33, 1.02, 0.155, 0.125, 0.026, [0, 1, 3]); facet(g, [[-0.242, 0.24, -0.242], [0.242, 0.24, -0.242], [0.242, 1.1, -0.242], [-0.242, 1.1, -0.242]], { c: tone(STONE, 0.7), out: [0, 0, -1] }); });
    g.at({ p: [x, 1.6, -3.1125], s: [1, 1, 0.5] }, () => { square(g, [[0.24, -0.1, 0.8], [0.24, 0.92, 0.45], [0.285, 0.98, 0.78], [0.285, 1.085, 1.27], [0.25, 1.1, 0.6], [0.235, 1.12, 0.8], [0.235, 1.17, 1.2]], { cols: [-1, 1] }); facet(g, [[-0.235, 1.17, 0.235], [0.235, 1.17, 0.235], [0.235, 1.17, -0.235], [-0.235, 1.17, -0.235]], { c: tone(STONE, 1.24), out: [0, 1, 0] }); });
  }
}

/* ---------- wax on the balustrade ---------- */
const IVORY = (y) => [mix(0.6, 1.16, y), mix(0.56, 1.1, y), mix(0.5, 0.98, y)];
// a thin film that has crept out from under some candles and over an edge. at(j, s): where it lies in column j, s along its way out; far(j): how far it got there
function film(g, n, way, at, far, up) { skin(g, way.length, n, (i, j) => at(j, min(way[i], far(j)), way[i] >= far(j)), { tile: 'wax', T: 0.9, out: up, c: (i, j) => IVORY(way[i] >= far(j) ? 0.25 : clamp(1 - 0.35 * (i / way.length) + 0.12 * sin(j * 2.1 + i))) }); }
// and what drips from it, as thick as a finger where it leaves the edge
const drip = (g, p, len, r, { lean = 0, foot = 0, n = 5 } = {}) => { const [x, y, z] = p, P = [[x, y + 0.02, z], [x + lean * 0.2, y - min(0.09, len * 0.3), z], [x + lean * 0.7, y - len * 0.66, z], [x + lean, y - len, z]], w = [r * 2, r, r * 0.8, foot || r * 0.35], a = g.p.length; g.tube(P, (t) => { const i = min(2, floor(t * 3)); return mix(w[i], w[i + 1], t * 3 - i); }, { n, tile: 'wax', T: 0.6, cap: false, c: [1.08, 1.02, 0.9] }); for (let i = a; i < g.p.length; i += 3) { const k = mix(0.62, 1, clamp(1 - (y - g.p[i + 1]) / max(0.4, len))); for (let j = 0; j < 3; j++) g.c[i + j] *= k; } };
// a pool on a ledge under a long drip, that goes on over the edge: from [out, up] to [out, up], in the frame of the wall
const pool = (g, w, way, seed) => skin(g, way.length, 7, (i, j) => { const u = j / 3 - 1, [o, y] = way[i], hem = i === way.length - 1 ? [0, 0.045, 0.012, 0.1, 0.02, 0.06, 0][(j + seed) % 7] * (1 - u * u * 0.6) : 0; return [u * w * [0.7, 1, 0.92, 0.8][i] * (1 + 0.1 * sin(j * 2.3 + seed)), y - hem, o - 0.012 * u * u]; }, { tile: 'wax', T: 0.9, out: (p, i) => [0, i < 2 ? 1 : 0.15, i < 2 ? 0.2 : 1], c: (i, j) => IVORY([0.85, 1.05, 0.7, 0.2][i] * (j === 0 || j === 6 ? 0.5 : 1)) });
// along: where things run off, [place, length, thickness]; between two of them the hem is short
const hems = (a, b, D) => [[a, 0], ...D.flatMap((d, i) => [...(i ? [[(D[i - 1][0] + d[0]) / 2, 1]] : [[(a + d[0]) / 2, 1]]), [d[0], 2]]), [(b + D.at(-1)[0]) / 2, 1], [b, 0]];
function railWax(g) {
  // two spills on the coping, the longer under two candles
  const path = [[0, 1.056], [0.185, 1.062], [0.224, 1.032], [0.229, 0.96], [0.23, 0.7]], len = [0]; path.forEach((p, i) => i && len.push(len[i - 1] + hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]))); const on = (s) => { let i = 1; while (i < 4 && len[i] < s) i++; const t = clamp((s - len[i - 1]) / (len[i] - len[i - 1])); return [mix(path[i - 1][0], path[i][0], t), mix(path[i - 1][1], path[i][1], t)]; };
  for (const [a, b, s, D] of [[-0.84, 0.04, 1, [[-0.7, 0.24, 0.014], [-0.6, 0.5, 0.019, 0.01], [-0.46, 0.28, 0.015], [-0.33, 0.93, 0.025], [-0.2, 0.6, 0.018, -0.01], [-0.08, 0.2, 0.013]]], [0.16, 0.62, 1, [[0.27, 0.3, 0.015], [0.37, 0.93, 0.025], [0.5, 0.44, 0.018]]], [-0.84, 0.04, -1, [[-0.62, 0.36, 0.017], [-0.36, 0.56, 0.019]]], [0.16, 0.62, -1, [[0.38, 0.42, 0.018]]]]) {
    const C = hems(a, b, D), far = (j) => (C[j][1] === 0 ? 0.03 : C[j][1] === 1 ? len[2] + (j === 1 || j === C.length - 2 ? -0.05 : 0.02 + 0.02 * sin(j * 2.1)) : len[3] + 0.05);
    film(g, C.length, s < 0 ? [0, len[1], len[2], len[3] + 0.06] : [0, 0.12, len[1], len[2], len[3] + 0.06], (j, d, end) => { const [z, y] = on(d); return [C[j][0], y - (end && d < 0.18 ? 0.014 : 0), s * z]; }, far, (p) => [0, p[1] > 1.045 ? 1 : 0.1, p[1] > 1.045 ? 0 : s]);
    for (const [x, l, r, lean = 0] of D) drip(g, [x, 1.0, s * 0.228], l > 0.9 ? 0.875 : l, r, { lean, n: 4, foot: l > 0.9 ? r * 1.4 : 0 });
  }
  // two got down to the plinth and over it
  for (const x of [-0.33, 0.37]) g.at({ p: [x, 0, 0] }, () => pool(g, 0.17, [[0.195, 0.128], [0.262, 0.118], [0.28, 0.06], [0.27, 0.044]], x < 0 ? 0 : 3)); g.at({ p: [-0.36, 0, 0], r: [0, PI, 0] }, () => pool(g, 0.12, [[0.2, 0.12], [0.268, 0.112], [0.29, 0.06], [0.301, 0.05]], 2));
  for (const [x, z, y, r] of [[-0.553, 0.056, 1.336, 0.062], [-0.245, 0.05, 1.503, 0.07], [0.37, 0.032, 1.551, 0.072]]) { const h = y - 1.05 - r * 0.55; taper(g, [x, 1.05, z], r, h, { n: 7, T: 0.2 }); if (h > 0.3) drip(g, [x + r * 0.55, 1.05 + h * 0.92, z + r * 0.6], h * 0.55, 0.014, { n: 3 }); }
}
function postWax(g) {
  // over the cap from its middle: it stops on the upper step here and there, and elsewhere goes over the edge. [angle, length, thickness]
  const D = [[0.36, 1.13, 0.026], [0.62, 0.3, 0.015], [0.95, 0.62, 0.02], [1.72, 1.13, 0.025], [2.05, 0.25, 0.014], [2.75, 0.5, 0.018], [3.3, 0.85, 0.02], [4.0, 0.3, 0.015], [4.45, 1.13, 0.025], [4.75, 0.42, 0.017], [5.5, 0.7, 0.02], [5.75, 1.13, 0.027]],
    way = [0, 0.27, 0.335, 0.375, 0.47, 0.56], P = [[0, 1.418], [0.27, 1.412], [0.335, 1.39], [0.365, 1.345], [0.455, 1.314], [0.459, 1.224]], C = [...D.flatMap((d, i) => { const q = i ? D[i - 1][0] : D.at(-1)[0] - TAU; return [[(q + d[0]) / 2, d[0] - q > 0.55 ? 0 : 1], [d[0], 2]]; })], n = C.length + 1, at = (j) => (j === n - 1 ? [C[0][0] + TAU, C[0][1]] : C[j]), far = (j) => [0.31, 0.45, 0.55][at(j)[1]] + 0.02 * sin((j % (n - 1)) * 2.7);
  const sq = (t, r) => { const k = min(1 / max(abs(sin(t)), abs(cos(t))), 1.32); return [sin(t) * r * k, cos(t) * r * k]; }, on = (s) => { let i = 1; while (i < 5 && way[i] < s) i++; const t = clamp((s - way[i - 1]) / (way[i] - way[i - 1])); return [mix(P[i - 1][0], P[i][0], t), mix(P[i - 1][1], P[i][1], t)]; };
  film(g, n, way, (j, s, end) => { const [r, y] = on(s), [x, z] = sq(at(j)[0], r); return [x, y - (end && s < 0.45 ? 0.016 : 0), z]; }, far, (p) => (p[1] > 1.3 ? [p[0] * 0.3, 1, p[2] * 0.3] : [p[0], 0.1, p[2]]));
  for (const [a, l, r] of D) { const [x, z] = sq(a, 0.453); drip(g, [x, 1.28, z], l > 1 ? 1.1 : l, r, { n: 4, foot: l > 1 ? r * 1.4 : 0, lean: l > 1 ? 0 : 0.01 * sin(a * 9) }); if (l > 1) { const s = round(a / (PI / 2)) % 4, u = [x, -z, -x, z][s]; g.at({ r: [0, (s * PI) / 2, 0] }, () => g.at({ p: [u, 0, 0] }, () => pool(g, 0.16, [[0.38, 0.19], [0.44, 0.172], [0.46, 0.11], [0.448, 0.102]], s * 2))); } }
  for (const [x, z, y, r] of [[-0.128, 0.09, 2.212, 0.095], [0.15, -0.051, 1.984, 0.085], [0.059, 0.208, 1.776, 0.072], [-0.11, -0.172, 1.88, 0.08]]) { const h = y - 1.4 - r * 0.55; taper(g, [x, 1.4, z], r, h, { n: 9, T: 0.2 }); for (const [d, l] of [[0.5, 0.6], [2.6, 0.35], [4.4, 0.8]]) drip(g, [x + sin(d) * r * 0.85, 1.4 + h * 0.92, z + cos(d) * r * 0.85], h * l, 0.016, { n: 4 }); }
}
export const HALLS = [(make) => {
  const o = { origin: 'base', reach: 0.35, deep: 0.55, rays: 24 }, w = { origin: 'base', part: 'wax', reach: 0.25, deep: 0.3, rays: 16 };
  make('halls', 'hallRailFine', rail, o); make('halls', 'hallPostFine', post, o); make('halls', 'hallStepsFine', steps, o);
  make('halls', 'hallRailWaxFine', rail, o); make('halls', 'hallRailWaxFine', railWax, w); make('halls', 'hallPostWaxFine', post, o); make('halls', 'hallPostWaxFine', postWax, w);
}, candelabra, chandelier, basket, tower];
