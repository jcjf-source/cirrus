// Shapes and colours the creatures of light have in common.
import { T, sph, box } from './gfx.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  DOWN = V(0, -1, 0);

/* ---------- creatures of light: porcelain, gold leaf, something burning inside ---------- */
const PORC = [0xe9ddf2, 0xffffff],
  GOLD = [0xc98f2e, 0xffe08a],
  HOT = 0xffb43a,
  ROBE = [0xf6b9a8, 0xfff3e2],
  cache = {};
const memo = (k, f) =>
  cache[k] ||
  (cache[k] = (() => {
    const r = f();
    for (const q of Object.values(r)) {
      const g = q.build();
      g.userData.keep = 1;
      r[Object.keys(r).find((n) => r[n] === q)] = g;
    }
    return r;
  })());
const feather = (g, s, n, len, col = PORC) => {
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    g.add(sph(0.5, 8), i % 3 === 2 ? [0xffd9a0, 0xfff4da] : col, {
      p: [s * (0.1 + u * len * 0.55), 0.12 + u * len * 0.28 - (1 - u) * 0.05, -0.04 - i * 0.012],
      s: [len * 0.16, len * (0.55 + Math.sin(u * 2.6) * 0.4), 0.05],
      r: [0, 0, -s * (0.35 + u * 1.15)],
    });
  }
  return g;
};
const face = (g, y, z, s, gold = 1) => {
  g.add(sph(0.2 * s, 14), PORC, { p: [0, y, z], s: [0.88, 1.12, 0.8] });
  for (const q of [-1, 1]) {
    g.add(box(0.075 * s, 0.014 * s, 0.03 * s), 0x5a2a20, { p: [q * 0.075 * s, y + 0.01 * s, z + 0.15 * s], r: [0, q * 0.35, q * -0.15] });
    if (gold) g.add(box(0.012 * s, 0.12 * s, 0.02 * s), 0xe9a93a, { p: [q * 0.085 * s, y - 0.06 * s, z + 0.148 * s], r: [0, q * 0.4, 0] });
  }
  g.add(box(0.05 * s, 0.014 * s, 0.03 * s), 0xd8576a, { p: [0, y - 0.115 * s, z + 0.15 * s] });
  return g;
};

export { PORC, GOLD, HOT, ROBE, feather, face, memo };
