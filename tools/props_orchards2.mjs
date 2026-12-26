// The mouth that opens in the ground under whoever stands still: the Maw's, and the Guest's from beneath the cloth. tools/props.mjs builds it with the
// rest of the Orchards. Three pieces, moved apart by whoever plays it: its floor stays, its teeth rise (scale.y from nearly nothing) and its petals turn
// and draw in (scale x and z, from 1.35 to 0.35). Nothing of it, at any moment, reaches further out than BITE in js/orchard.js.
import { TAU, abs, cross, max, min, mix, rng, sin, cos, sub, PI } from './propkit.mjs';

const BITE = 2.45, WIDEST = 1.35;
const around = (r, a, y) => [sin(a) * r, y, cos(a) * r];
// a skin over a grid of places: at(i, j) for i rows of j; all but its edges find their own light. up: which way it should face, roughly
const skin = (g, rows, cols, at, uv, look, { up = [0, 1, 0], closed = false } = {}) => {
  const Q = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => at(i, j))), wrap = (j) => (closed ? (j + cols - 1) % (cols - 1) : max(0, min(cols - 1, j))),
    id = Q.map((row, i) => row.map((p, j) => {
      let n = cross(sub(Q[i][wrap(j + 1)], Q[i][wrap(j - 1)]), sub(Q[min(rows - 1, i + 1)][j], Q[max(0, i - 1)][j]));
      const u = typeof up === 'function' ? up(p) : up; if (n[0] * u[0] + n[1] * u[1] + n[2] * u[2] < 0) n = n.map((v) => -v); if (n[0] ** 2 + n[1] ** 2 + n[2] ** 2 < 1e-12) n = u; // where it all comes to a point
      return g.v(p, n, uv(i, j), look(i, j));
    }));
  for (let i = 1; i < rows; i++) for (let j = 1; j < cols; j++) { g.tri(id[i - 1][j - 1], id[i - 1][j], id[i][j]); g.tri(id[i - 1][j - 1], id[i][j], id[i][j - 1]); }
};
const fold = (v) => { const f = ((v % 2) + 2) % 2; return f > 1 ? 2 - f : f; };

export function floor(g) {
  // a gold lip marks how far it reaches, from the first moment to the last
  const n = 56, lip = [[BITE, -0.12], [BITE, 0.06], [BITE - 0.015, 0.095], [BITE - 0.05, 0.11], [BITE - 0.09, 0.09], [BITE - 0.11, 0.03]];
  skin(g, lip.length, n + 1, (i, j) => around(lip[i][0], (j / n) * TAU, lip[i][1]), (i, j) => g.uv('gold', fold(j / 4), 1 - i / 6), (i) => ({ c: [0.6, 1.05, 1.2, 1.25, 1.1, 0.7][i] }), { closed: true, up: (p) => [p[0], 1, p[2]] });
  // the way down, in folds
  const rows = [[2.35, 0.55, 0], [2.0, 0.9, 0.1], [1.72, 1.1, 0.3], [1.5, 0.74, 0.42], [1.2, 1.0, 0.6], [0.95, 0.52, 0.72], [0.7, 0.6, 0.84], [0.48, 0.3, 0.94], [0.26, 0.1, 1], [0, 0.05, 1]], m = 28;
  skin(g, rows.length, m + 1, (i, j) => around(rows[i][0] * (i > 1 && i < 8 ? 1 + 0.03 * sin(j * 1.571 + i) : 1), (j / m) * TAU, 0.04), (i, j) => g.uv('gullet', fold(j / 2), rows[i][2]), (i) => ({ c: rows[i][1] }), { closed: true });
}

// how tall, how thick, and where on the ring: the long ones stand apart with small ones crowded between
const TEETH = (() => {
  const R = rng(41), kinds = [[1, 0.215], [0.46, 0.125], [0.72, 0.165], [0.4, 0.115], [0.86, 0.19], [0.5, 0.13]], out = [];
  let at = 0;
  for (let k = 0; k < 5; k++) for (const [h, r] of kinds) { at += r * 0.92; out.push({ a: at, h: h * R(0.92, 1.06), r, lean: R(0.9, 1.15), twist: R(-0.16, 0.16) }); at += r * 0.92; }
  for (const t of out) t.a *= TAU / at;
  return out;
})();
export function teeth(g) {
  const n = 120, P = [[BITE - 0.1, 0], [BITE - 0.1, 0.1], [BITE - 0.16, 0.2], [BITE - 0.27, 0.25], [BITE - 0.4, 0.17], [BITE - 0.49, 0.02]];
  // the gum swells round the foot of each tooth
  const swell = (a) => { let q = 0; for (const t of TEETH) { const d = abs(((a - t.a + 3 * PI) % TAU) - PI) * 2.2; q = max(q, Math.exp(-((d / t.r) ** 2)) * (0.6 + 0.5 * t.h)); } return q; };
  skin(g, P.length, n + 1, (i, j) => { const a = ((j % n) / n) * TAU, q = swell(a) - 0.4; return around(P[i][0] - (i > 3 ? 0.09 * q : 0), a, P[i][1] + (i > 0 && i < 5 ? 0.13 * q : 0)); },
    (i, j) => g.uv('gum', fold(j / 8), i / 5), (i) => ({ c: [0.8, 1.1, 1.25, 1.2, 1.0, 0.6][i] }), { closed: true, up: (p) => [p[0] * 0.2, 1, p[2] * 0.2] });
  TEETH.forEach(({ a, h, r, lean, twist }, nth) => {
    const m = 6, gold = nth % 6 === 3, tile = gold ? 'gold' : 'fang', warm = (k) => (gold ? 1.2 * k : [1.16 * k, 1.1 * k, 0.97 * k]), root = BITE - 0.27, X = [cos(a), 0, -sin(a)], O = [sin(a), 0, cos(a)],
      mid = (v) => { const o = root - (0.05 * v + 0.33 * v * v) * h * lean; return [0, 1, 2].map((k) => O[k] * o + X[k] * twist * v * v * h * 0.6 + (k === 1 ? 0.12 + v * h : 0)); };
    const rows = [[0, 1], [0.26, 0.96], [0.55, 0.74], [0.82, 0.38]].map(([v, k], i) => Array.from({ length: m + 1 }, (_, j) => {
      const t = (j / m) * TAU, p = mid(v), N = [0, 1, 2].map((e) => X[e] * cos(t) + O[e] * sin(t) + (e === 1 ? 0.25 : 0));
      return g.v([0, 1, 2].map((e) => p[e] + (X[e] * cos(t) + O[e] * sin(t) * 0.85) * r * k), N, g.uv(tile, fold((j / m) * 2), 1 - v), { c: warm([0.75, 1.02, 1.1, 1.12][i]) });
    }));
    const tip = g.v(mid(1), [-O[0] * 0.4, 1, -O[2] * 0.4], g.uv(tile, 0.5, 0), { c: warm(1.12) });
    for (let i = 1; i < 4; i++) for (let j = 0; j < m; j++) { g.tri(rows[i - 1][j], rows[i - 1][j + 1], rows[i][j + 1]); g.tri(rows[i - 1][j], rows[i][j + 1], rows[i][j]); }
    for (let j = 0; j < m; j++) g.tri(rows[3][j], rows[3][j + 1], tip);
    // the long ones are set in gold
    if (h > 0.65) {
      const C = [[0.05, 1.0], [0.07, 1.16], [0.2, 1.1], [0.22, 0.96]].map(([v, k], i) => Array.from({ length: m + 1 }, (_, j) => {
        const t = (j / m) * TAU, p = mid(v + (i > 1 ? 0.045 * (j % 2 ? 1 : -1) : 0)), N = [0, 1, 2].map((e) => X[e] * cos(t) + O[e] * sin(t) + (e === 1 ? (i - 1.2) * 0.4 : 0));
        return g.v([0, 1, 2].map((e) => p[e] + (X[e] * cos(t) + O[e] * sin(t) * 0.85) * r * k), N, g.uv('gold', fold((j / m) * 2), i / 3), { c: [0.8, 1.15, 1.3, 1.1][i] });
      }));
      for (let i = 1; i < 4; i++) for (let j = 0; j < m; j++) { g.tri(C[i - 1][j], C[i - 1][j + 1], C[i][j + 1]); g.tri(C[i - 1][j], C[i][j + 1], C[i][j]); }
    }
  });
}

// Petals like those the Maw keeps round its pear: broad, frilled, each turned a little over the next. Kept inside BITE at their widest
export function petals(g) {
  const reach = (BITE - 0.05) / WIDEST, R = rng(17), nu = 8, nv = 6;
  const one = (a, from, to, wide, high, seed) => {
    const lap = 0.34, frill = R(0, TAU);
    skin(g, nv + 1, nu + 1, (i, j) => {
      const v = i / nv, u = (j / nu) * 2 - 1, w = wide * (0.26 + 1.0 * sin(min(1, v * 1.08) * PI * 0.62)) * (v > 0.8 ? 1 - ((v - 0.8) / 0.2) ** 2 * 0.3 : 1),
        end = 1 - 0.16 * u * u * v, // rounded at its tip
        r = mix(from, to, (v * end) - 0.13 * max(0, v - 0.72) / 0.28 * (1 - u * u)), // and curled back over at the top
        y = 0.07 + high * (v ** 1.7) + 0.2 * u * u * v * high + 0.05 * v * sin(u * 7 + frill) + 0.07 * u * v, // one side lies over its neighbour
        t = a + lap * v * v + (u * w) / max(0.42, r);
      return around(r, t, y);
    }, (i, j) => g.uv('petal', j / nu, 1 - i / nv), (i) => ({ c: seed * mix(0.72, 1.12, (i / nv) ** 0.8), s: 0.01, thin: 1 }), { up: (p) => [-p[0] * 0.5, 1.2, -p[2] * 0.5] });
  };
  for (let k = 0; k < 7; k++) one(((k + R(-0.12, 0.12)) / 7) * TAU, 0.62, reach * R(0.93, 1), R(0.44, 0.52), R(0.34, 0.46), R(0.94, 1.06));
  for (let k = 0; k < 4; k++) one(((k + 0.4 + R(-0.12, 0.12)) / 4) * TAU, 0.3, R(0.95, 1.08), R(0.3, 0.36), R(0.4, 0.5), R(0.86, 0.96));
}
