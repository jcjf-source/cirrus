// The great wings of Aurelienne and Evensong. They need a sheet with ten painted feathers on it (tools/painted.py): two rows of five.
const { hypot, max, min, sin, cos, sqrt, PI } = Math,
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (a, b, v) => ((v = max(0, min(1, (v - a) / (b - a)))), v * v * (3 - 2 * v));
// the sheet's size, and how far in the feathers begin
export const SHEET = { w: 1024, h: 2048, x: 652 };

/* ---------- wings: every feather is its own thin, ridged blade, painted ---------- */
export function feather(M, o) {
  // from (x, y, z) towards angle a (0 = straight out, negative = down); art: which of the ten painted feathers
  const { x, y, z, a, len, wide, bow = 0.05, bones, rows = 4, thick = 0.02, s, art, tone = 1, worn = 1 } = o,
    base = M.p.length / 3,
    [ca, sa] = [cos(a), sin(a)],
    U = rows > 4 ? [0, 0.22, 0.45, 0.66, 0.83, 0.94] : rows > 3 ? [0, 0.3, 0.62, 0.88] : [0, 0.5, 0.9],
    broad = (u) => wide * (0.55 + 0.45 * sin(min(1, u / 0.45) * PI * 0.5)) * (u < 0.5 ? 1 : sqrt(max(0, 1 - ((u - 0.5) / 0.53) ** 2.6))),
    put = (u, v, h, n, side) => {
      const L = u * len,
        k = v * broad(u) + u * u * 0.1 * len, // sweeps back a touch
        X = x + ca * L + sa * k,
        Y = y + sa * L - ca * k;
      M.p.push(X * s, Y, z + h - bow * u * u);
      const nx = sa * n[0] + ca * n[2],
        ny = -ca * n[0] + sa * n[2],
        l = hypot(nx, ny, n[1]);
      M.n.push((nx * s) / l, ny / l, n[1] / l);
      M.c.push(...[0.052, 0.045, 0.04].map((q) => q * tone * (side > 0 ? 1 : 0.55)));
      M.m.push(0, 0, 0);
      M.t.push((SHEET.x + (art % 5) * 74 + 37 + v * 34) / SHEET.w, (((art / 5) | 0) * 730 + 6 + u * 712) / SHEET.h, side > 0 ? worn : 0.45, 0);
      M.j.push(bones[0], bones[1], 0, 0);
      M.w.push(1 - bones[2], bones[2], 0, 0);
    };
  for (const u of U) {
    put(u, -1, 0, [-0.5, 0.86, 0], 1);
    put(u, -0.1, thick * (1 - 0.5 * u), [0, 1, 0.05], 1);
    put(u, 1, 0, [0.5, 0.86, 0], 1);
    put(u, -1, 0, [-0.6, -0.8, 0], -1); // the back has its own edges
    put(u, 1, 0, [0.6, -0.8, 0], -1);
  }
  put(1, 0, 0, [0, 0.9, 0.4], 1);
  put(1, 0, 0, [0, -0.6, 0.8], -1);
  const n = U.length,
    tri = (i, j, k) => (s > 0 ? M.i.push(base + i, base + j, base + k) : M.i.push(base + i, base + k, base + j));
  for (let r = 0; r < n - 1; r++) {
    const q = r * 5;
    for (const [i, j, k] of [[0, 1, 6], [0, 6, 5], [1, 2, 7], [1, 7, 6], [3, 9, 4], [3, 8, 9]]) tri(q + i, q + j, q + k); // prettier-ignore
  }
  const q = (n - 1) * 5;
  for (const [i, j, k] of [[0, 1, 5], [1, 2, 5], [3, 6, 4]]) tri(q + i, q + j, q + k); // prettier-ignore
}
const GILDED = [0, 2, 4, 7],
  SOME = [1, 6, 9, 3],
  PLAIN = [3, 5, 8, 1];
// the bones of a wing: up and out from her back to the wrist, then on. As in js/bossmodel.js
export const span = (size) => {
  const E = [1.1 * size, 0.42 * size],
    X = [1.75 * size, 0.46 * size];
  return (t) => (t < 0.55 ? [E[0] * (t / 0.55), E[1] * sin(((t / 0.55) * PI) / 2) ** 1.15] : [mix(E[0], X[0], (t - 0.55) / 0.45), mix(E[1], X[1], (t - 0.55) / 0.45) + 0.05 * size * sin(((t - 0.55) / 0.45) * PI)]);
};
let chance = 7;
const die = () => ((chance = (chance * 16807) % 2147483647) % 9973) / 9973;
// broad: how much wider than Aurelienne's its feathers are
export function wing(M, { at, size, seed, bones, tips, broad = 1 }) {
  for (const side of [0, 1]) {
    const s = side ? -1 : 1,
      along = span(size),
      pick = (L, i) => L[(i * 7 + seed * 3 + side) % 4],
      one = (t, z, a, len, wide, art, rows, down = 0) => {
        const [x, y] = along(t);
        feather(M, { x: at[0] + x, y: at[1] + y - down * size, z: at[2] + z * size, a, len: len * size, wide: wide * size * broad, art, rows, s, tone: 0.5 + 1.9 * die(), worn: 0.6 + 0.4 * die(), bow: 0.1 * len * size, thick: 0.016 * size + 0.003, bones: [bones[side], tips[side], smooth(0.36, 0.7, t)] });
      }, // prettier-ignore
      row = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1), i));
    // the long ones: secondaries that hang, primaries that reach
    row(12, (u, i) => one(mix(0.06, 0.8, u), -0.02 - i * 0.006, mix(-1.75, -1.08, u), mix(0.78, 1.42, u), 0.1, pick(i % 3 ? GILDED : SOME, i), 4));
    row(11, (u, i) => one(mix(0.8, 1, u), -0.09 - i * 0.006, mix(-1.0, 0.12, u ** 0.9), mix(1.55, 2.16, sin(u * 2.5)), 0.074, pick(i % 2 ? GILDED : SOME, i + 3), 5));
    // greater coverts, median coverts, and the small ones like scales up to the bone
    row(17, (u, i) => one(mix(0.04, 1, u), 0.03 - i * 0.002, mix(-1.75, -0.02, u ** 1.6), mix(0.56, 0.98, u), 0.083, pick(i % 3 ? PLAIN : SOME, i), 4));
    row(19, (u, i) => one(mix(0.03, 1, u), 0.055 - i * 0.0015, mix(-1.7, 0.04, u ** 1.6), mix(0.38, 0.62, u), 0.068, pick(i % 4 ? PLAIN : SOME, i + 1), 3));
    row(20, (u, i) => one(mix(0.02, 0.99, u), 0.13 - 0.055 * smooth(0, 0.35, u) - i * 0.0012, mix(-1.6, 0.08, u ** 1.5), mix(0.22, 0.36, u), 0.056, pick(i % 3 ? PLAIN : GILDED, i + 2), 3));
    row(24, (u, i) => one(mix(0.02, 0.97, u), 0.16 - 0.06 * smooth(0, 0.35, u) - i * 0.001, mix(-1.2, 0.14, u), mix(0.15, 0.22, u), 0.055, pick(PLAIN, i), 3, -0.06));
  }
}
