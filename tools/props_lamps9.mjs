// The Thousand Lamps, batch H: the saint's niche, after concept-art/props/turnaround_saint_niche.jpg, and the masonry it shares
// with the cloister and the tower. Cut stone laid course by course, each block with worn edges and a tone of its own.
import { PI, abs, add, cos, hypot, max, min, mix, sin, sub, unit } from './propkit.mjs';
import { Lump, SQUARE, both, candle, clamp, plate, round, skin, sweep, times, voussoirs } from './propkit2.mjs';

/* ---------- masonry ---------- */
const hue = (g, lo, hi) => { const k = g.R(lo, hi), h = g.R(-0.025, 0.035); return [k * (1 + h), k, k * (1 - h * 1.3)]; };
// The face of one block: a flat middle and a rounded edge that goes back into the mortar. P: its corners from the bottom left
export const brick = (g, P, n, { b = 0.034, back = 0.05, tile, T = 2.8, c = [0.9, 0.9, 0.9] } = {}) => {
  const X = unit(sub(P[1], P[0])), Y = unit(sub(P[3], P[0])), w = hypot(...sub(P[1], P[0])), h = hypot(...sub(P[3], P[0])), e = min(b, w * 0.3, h * 0.3), L = min(1, max(0.3, w / (h * 1.9))), l = g.R(1.0001 - L), mirror = g.R() < 0.5, uv = tile ? g.patch(tile, w, h, T) : g.whole('block' + Math.floor(g.R(10)), mirror ? [l + L, 0, l, 1] : [l, 0, l + L, 1]),
    I = P.map((p, i) => add(add(p, X, i % 3 ? -e : e), Y, i < 2 ? e : -e)).map((p, i) => g.v(p, n, uv[i], { c })),
    O = P.map((p, i) => g.v(add(p, n, -back), unit(add(add(n, X, i % 3 ? 0.8 : -0.8), Y, i < 2 ? -0.8 : 0.8)), uv[i], { c: c.map((v) => v * 0.78) }));
  g.tri(I[0], I[1], I[2]); g.tri(I[0], I[2], I[3]);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; g.tri(O[i], O[j], I[j]); g.tri(O[i], I[j], I[i]); }
};
// Courses of them over a face. spans(y): where there is wall at that height, [[from, to], ...]; at(x, y): the place and the way it faces
export const bond = (g, { y0, y1, h = 0.58, len = 0.95, spans, at, lo = 0.8, hi = 1.0, wild = 0.018, jog = 0.13, ...o }) => {
  const n = max(1, Math.round((y1 - y0) / h)), Y = times(n + 1, (i) => mix(y0, y1, (i + (i && i < n ? g.R(-jog, jog) : 0)) / n));
  for (let i = 0; i < n; i++) {
    const a = Y[i] + 0.007, b = Y[i + 1] - 0.007, A = spans(mix(a, b, 0.1)), B = spans(mix(a, b, 0.9)), M = A.length === B.length ? null : spans((a + b) / 2), shift = (i % 2) * 0.5 + g.R(-0.1, 0.1);
    (M ?? A).forEach(([l0, r0], s) => {
      const [l1, r1] = (M ?? B)[s], l = (l0 + l1) / 2, r = (r0 + r1) / 2; if (r - l < 0.14) return;
      const J = [0]; for (let m = Math.ceil(l / len - shift); (m + shift) * len < r; m++) { const x = (m + shift + g.R(-0.13, 0.13)) * len; if (x - l > 0.28 && r - x > 0.28 && x - l - J.at(-1) > 0.28) J.push(x - l); } J.push(r - l);
      for (let j = 1; j < J.length; j++) {
        const p = J[j - 1], q = J[j], first = j === 1, last = j === J.length - 1, d = g.R(-wild, wild),
          C = [[first ? l0 : l + p, a], [last ? r0 : l + q, a], [last ? r1 : l + q, b], [first ? l1 : l + p, b]].map(([x, y], k) => { const [Q, m] = at(x + (k % 3 ? -0.007 : 0.007), y); return [add(Q, m, d), m]; });
        brick(g, C.map((v) => v[0]), C[0][1], { ...o, c: hue(g, lo, hi) });
      }
    });
  }
};
// a pier of it, all four sides, round a core as dark as mortar
export const stack = (g, [x, z], [w, d], y0, y1, { sides = '+z-z+x-x', ...o } = {}) => {
  g.box([x, (y0 + y1) / 2, z], [w - 0.09, y1 - y0, d - 0.09], { tile: 'dressed', bevel: 0, T: 7, c: 0.6, skip: '-y' });
  const face = (a, b, p, n) => bond(g, { y0, y1, spans: () => [[a, b]], at: (u, y) => [p(u, y), n], ...o });
  if (sides.includes('+z')) face(x - w / 2, x + w / 2, (u, y) => [u, y, z + d / 2], [0, 0, 1]);
  if (sides.includes('-z')) face(x - w / 2, x + w / 2, (u, y) => [u, y, z - d / 2], [0, 0, -1]);
  if (sides.includes('+x')) face(z - d / 2, z + d / 2, (u, y) => [x + w / 2, y, u], [1, 0, 0]);
  if (sides.includes('-x')) face(z - d / 2, z + d / 2, (u, y) => [x - w / 2, y, u], [-1, 0, 0]);
};
export const slab = (g, p, s, o = {}) => g.box(p, s, { tile: 'dressed', bevel: 0.05, T: 4, ...o });
// a moulding round a block, in steps: [how far out, how high] from the bottom up
export const mould = (g, [x, y, z], [w, d], steps, o = {}) => { for (const [e, h] of steps) { slab(g, [x, y + h / 2, z], [w + 2 * e, h, d + 2 * e], { bevel: min(0.045, h * 0.35), ...o }); y += h; } };

/* ---------- light and dirt ---------- */
// How far each corner stands in candlelight. The game makes the warm ones glow (js/night_skyline.js).
export const warm = (g, k) => { for (let i = 0; i < g.p.length; i += 3) { const w = clamp(k(g.p[i], g.p[i + 1], g.p[i + 2], i / 3)); g.c[i] *= 0.98 + 0.16 * w; g.c[i + 1] *= 0.93 - 0.05 * w; g.c[i + 2] *= 0.88 - 0.36 * w; } };
// Smoke has blackened what hangs over a flame, and oil what lies under the wax. k: 0 clean to 1 black
export const grime = (g, k, from = 0, to = g.p.length) => { for (let i = from; i < to; i += 3) { const m = 1 - 0.74 * clamp(k([g.p[i], g.p[i + 1], g.p[i + 2]], [g.n[i], g.n[i + 1], g.n[i + 2]])); g.c[i] *= m; g.c[i + 1] *= m * 0.985; g.c[i + 2] *= m * 0.96; } };

/* ---------- wax ---------- */
// old ivory: pale on top, honey where it is thin
export const ivory = (p, n) => { const k = 0.5 + 0.5 * n[1]; return [mix(0.97, 1.1, k), mix(0.91, 1.06, k), mix(0.8, 0.97, k)]; };
// a tongue of it hanging from p: broad where it leaves the edge, thin all the way down, with a drop at the end
export const tongue = (L, [x, y, z], len, r, { k = 0.09, out = [0, 0], tip = 0.05 } = {}) => {
  const m = max(3, Math.ceil(len / 0.35)), sway = L.R(-0.05, 0.05);
  return L.run(times(m + 1, (i) => { const t = i / m; return [x + out[0] * min(1, t * 4) + sway * t, y - len * t, z + out[1] * min(1, t * 4)]; }), (t) => max(tip * 0.8, r * mix(1, 0.3, min(1, t * 1.9) ** 0.7)), k).blob([x + out[0] + sway, y - len, z + out[1]], [tip * 1.35, tip * 1.9, tip * 1.35], 0.05);
};

/* ---------- the saint ---------- */
// A hooded woman with a dove in her hands, 3.3 m high, her feet at the origin
export function saint(L, dove = true) {
  const { R } = L, fold = (x, z) => Math.atan2(x, z);
  // the gown: gathered at the belt, falling in folds
  L.put((x, y, z) => { const t = clamp(y / 1.95), a = fold(x, z), rx = mix(0.44, 0.27, t ** 0.8), rz = mix(0.36, 0.2, t ** 0.8), f = 1 + mix(0.075, 0.03, t) * cos(a * 13 + 1.4 * sin(y * 1.3) + 0.5) + 0.03 * cos(a * 5 + y), q = hypot(x / rx, z / rz) - f; return max(q * rz * 0.85, y - 1.98, -y); }, [-0.52, 0, -0.46], [0.52, 2, 0.46], 0.05);
  L.blob([0, 2.28, 0], [0.3, 0.42, 0.2], 0.08).run([[-0.27, 2.52, -0.03], [0, 2.58, -0.02], [0.27, 2.52, -0.03]], 0.14, 0.08).run([[-0.26, 1.93, 0.09], [0, 1.9, 0.21], [0.26, 1.93, 0.09]], 0.035, 0.02);
  times(5, (i) => L.run([[(i - 2) * 0.05, 2.52, 0.17], [(i - 2) * 0.1, 2.2, 0.215], [(i - 2) * 0.085, 1.95, 0.2]], 0.018, 0.03));
  // the mantle: over her shoulders and arms, down both sides to the shin
  both((s) => {
    for (const [a, b, c, r] of [[0.3, 0.5, 0.46, 0.085], [0.34, 0.56, 0.54, 0.075], [0.34, 0.55, 0.52, 0.08], [0.28, 0.46, 0.43, 0.08], [0.18, 0.3, 0.3, 0.1]].map((v, i) => [...v.slice(0, 3), v[3], i])) { const i = [0.085, 0.075, 0.08, 0.0801, 0.1].indexOf(r), dz = [0.16, 0.05, -0.08, -0.2, -0.26][max(0, i)]; L.run([[s * a, 2.56, dz * 0.4], [s * mix(a, b, 0.8), 2.15, dz * 0.8], [s * b, 1.75, dz], [s * mix(b, c, 0.6), 1.2, dz * 1.05], [s * c, [0.62, 0.72, 0.5, 0.3, 0.15][max(0, i)], dz]], (t) => r * mix(0.9, 1.05, t), 0.07); }
    // the sleeve, the wrist and the hand
    L.run([[s * 0.36, 2.42, 0.02], [s * 0.46, 1.98, 0.15], [s * 0.3, 2.0, 0.3], [s * 0.15, 2.09, 0.37]], (t) => mix(0.135, 0.085, t), 0.05).run([[s * 0.17, 2.08, 0.36], [s * 0.07, 2.14, 0.41]], 0.05, 0.02).blob([s * 0.05, 2.14, 0.42], [0.08, 0.045, 0.06], 0.02);
    times(3, (i) => L.run([[s * 0.44, 2.06 - i * 0.05, 0.2 + i * 0.01], [s * 0.3, 1.94 - i * 0.02, 0.35], [s * 0.2, 2.0, 0.42]], 0.022, 0.03));
  });
  L.blob([0, 1.9, -0.2], [0.34, 0.8, 0.12], 0.1);
  // her head, bent a little, and the veil round it
  L.blob([0, 2.72, 0.02], [0.09, 0.16, 0.09], 0.05).blob([0.01, 2.96, 0.07], [0.125, 0.175, 0.14], 0.03).blob([0.015, 2.87, 0.13], [0.075, 0.08, 0.07], 0.05).run([[0.013, 3.0, 0.205], [0.016, 2.93, 0.228]], 0.02, 0.02).blob([0.016, 2.875, 0.2], [0.035, 0.014, 0.02], 0.015);
  both((s) => L.blob([0.013 + s * 0.048, 2.985, 0.215], [0.034, 0.018, 0.03], 0.025, true));
  L.blob([0, 3.04, -0.05], [0.19, 0.22, 0.19], 0.05).run([[-0.27, 2.52, 0.1], [-0.2, 2.72, 0.11], [-0.175, 2.95, 0.1], [-0.12, 3.14, 0.1], [0, 3.21, 0.1], [0.13, 3.14, 0.1], [0.18, 2.95, 0.1], [0.2, 2.72, 0.11], [0.27, 2.52, 0.1]], 0.05, 0.05);
  both((s) => times(2, (i) => L.run([[s * (0.17 - i * 0.02), 2.9, 0.0 - i * 0.09], [s * (0.23 + i * 0.02), 2.68, 0.02 - i * 0.09], [s * (0.32 + i * 0.03), 2.5, 0.02 - i * 0.08]], 0.055, 0.06)));
  if (dove) L.blob([0, 2.2, 0.43], [0.12, 0.062, 0.075], 0.03).blob([-0.09, 2.265, 0.45], [0.042, 0.04, 0.04], 0.03).run([[0.08, 2.21, 0.43], [0.2, 2.25, 0.42]], 0.028, 0.03).run([[-0.02, 2.24, 0.46], [0.12, 2.26, 0.47]], 0.03, 0.02);
  L.blob([0, 0.02, 0.04], [0.54, 0.1, 0.44], 0.06);
  return L;
}
// Her own painting laid over her from the front. What faces away has the stone of the wall
export const drape = (g, from, to, [x0, y0], k, turn = 1) => {
  for (let i = from / 3; i < to / 3; i++) {
    const x = ((g.p[i * 3] - x0) * turn) / k, y = (g.p[i * 3 + 1] - y0) / k, z = g.n[i * 3 + 2] * turn;
    const [u, v] = g.uv('saint', 0.52 + (x / 1.17) * 0.94, 1 - y / 3.3), f = z < -0.15 ? 0.62 : mix(0.8, 1.0, clamp(z * 1.6));
    g.t[i * 2] = u; g.t[i * 2 + 1] = v; for (let c = 0; c < 3; c++) g.c[i * 3 + c] *= f;
  }
};
export const marble = (p, n) => { const k = 0.8 + 0.24 * n[1]; return [k * 1.06, k, k * 0.92]; };

/* ---------- the niche ---------- */
// Measured from the painting: 152 of its pixels are a metre. y0: what it stands on
export const NICHE = { w: 5.06, h: 8.2, table: 2.33 };
export function shrine(g, { seed = 901, back = true } = {}) {
  const L = new Lump(seed), S = new Lump(seed + 1), TOP = NICHE.table;
  // the altar: a plinth, two courses, and a table with a deep moulding
  stack(g, [0, 0], [4.6, 3.2], 0, 0.42, { h: 0.42, len: 1.15, sides: back ? '+z-z+x-x' : '+z+x-x' }); mould(g, [0, 0.42, 0], [4.18, 2.8], [[0.15, 0.08], [0.09, 0.08], [0.03, 0.06]], { cuts: 3 });
  stack(g, [0, 0], [4.18, 2.8], 0.64, 1.72, { h: 0.54, len: 1.05, sides: back ? '+z-z+x-x' : '+z+x-x' });
  mould(g, [0, 1.72, 0], [4.18, 2.8], [[0.05, 0.08], [0.13, 0.11], [0.21, 0.1], [0.29, 0.1], [0.44, 0.22]], { cuts: 3 });
  // two wings, and the house between them. z: its back is flush with the altar's
  const B = -1.4, F = 0.34, mid = (B + F) / 2, deep = F - B;
  both((s) => { stack(g, [s * 1.66, B + 0.6], [0.56, 1.2], TOP, 5.2, { h: 0.62, len: 0.9 }); mould(g, [s * 1.7, 5.2, B + 0.6], [0.62, 1.22], [[0.03, 0.07], [0.09, 0.2]]); });
  // its foot
  slab(g, [0, TOP + 0.3, mid + 0.06], [2.96, 0.62, deep + 0.1], { cuts: 2 }); mould(g, [0, TOP + 0.6, mid + 0.06], [2.96, deep + 0.1], [[0.05, 0.06], [0.1, 0.09]], { cuts: 2 });
  const Y = 3.08, SP = 6.34, r = 0.82;
  both((s) => {
    g.box([s * 1.12, (Y + 5.8) / 2, mid - 0.02], [0.56, 5.8 - Y, deep - 0.06], { tile: 'dressed', bevel: 0, c: 0.5, T: 6 });
    const face = (a, b, p, n, o) => bond(g, { y0: Y, y1: 5.8, h: 0.92, len: 0.9, spans: () => [[a, b]], at: (u, y) => [p(u, y), n], ...o });
    face(s > 0 ? 0.98 : -1.4, s > 0 ? 1.4 : -0.98, (u, y) => [u, y, F], [0, 0, 1]); face(B, F, (u, y) => [s * 1.4, y, u], [s, 0, 0], { h: 0.6 }); face(-0.1, F, (u, y) => [s * 0.98, y, u], [-s, 0, 0]);
    slab(g, [s * 1.19, Y + 0.07, F - 0.16], [0.52, 0.14, 0.4]);
    mould(g, [s * 1.12, 5.76, mid + 0.02], [0.6, deep], [[0.05, 0.05], [0.0, 0.14], [0.05, 0.07], [0.1, 0.09], [0.16, 0.12], [0.2, 0.1]]);
  });
  // the hollow: half round, with half a dome on it
  const C = [0, 0.0], wall = (rows, at, o) => skin(g, rows, 13, at, { tile: 'dressed', T: 2.6, ...o });
  wall(2, (i, j) => { const a = (j / 12) * PI; return [-cos(a) * 0.96, i ? SP : Y - 0.02, C[1] - sin(a) * 1.02]; }, { out: (p) => [-p[0], 0, C[1] - p[2]], c: 0.62 });
  wall(7, (i, j) => { const e = (i / 6) * PI / 2, a = (j / 12) * PI; return [-cos(a) * 0.96 * cos(e), SP + 0.92 * sin(e), C[1] - sin(a) * 1.02 * cos(e)]; }, { out: (p) => [-p[0], SP - p[1], C[1] - p[2]], c: (i) => mix(0.55, 0.3, i / 6) });
  for (const [y, o] of [[5.98, 0.05], [6.22, 0.08], [4.4, 0.012]]) sweep(g, times(13, (j) => { const a = (j / 12) * PI; return [-cos(a) * (0.95 - o / 2), y, C[1] - sin(a) * (1.01 - o / 2)]; }), SQUARE(o + 0.02, y > 5 ? 0.07 : 0.02), { tile: 'dressed', up: [0, 1, 0], c: y > 5 ? 0.7 : 0.4, cap: false });
  // the arch, in two rounds, and the wall that carries the gable
  const arch = round(r, SP); voussoirs(g, arch, 9, 0.13, F - 0.3, F + 0.02, { tile: 'dressed', bevel: 0.025, gap: 0.008, wild: 0.01, T: 2 }); voussoirs(g, round(r + 0.13, SP), 9, 0.12, F - 0.3, F + 0.09, { tile: 'dressed', bevel: 0.03, gap: 0.008, wild: 0.01, T: 2 });
  const EAVE = 6.78, APEX = 7.95, half = 1.42, arc = times(13, (k) => { const [x, y, u, v] = arch(k / 12); return [x + u * 0.2, y + v * 0.2]; });
  plate(g, [[-half, SP], ...(arc[0][0] < 0 ? arc : [...arc].reverse()), [half, SP], [half, EAVE], [0, APEX], [-half, EAVE]], F - 0.28, F, { tile: 'dressed', T: 3, bevel: 0.02, noBack: true });
  both((s) => g.box([s * (half - 0.14), (SP + EAVE) / 2, mid - 0.06], [0.28, EAVE - SP + 0.1, deep - 0.14], { tile: 'dressed', bevel: 0.03, T: 4 }));
  // a roof of two stones to a side
  const N = unit([APEX - EAVE, half, 0]), RZ = [B - 0.06, F + 0.24];
  both((s) => { const dir = unit([half, -(APEX - EAVE)]), o = [0, APEX + 0.02], len = hypot(half, APEX - EAVE) + 0.34, ang = Math.atan2(APEX - EAVE, half);
    for (const [a, b] of [[-0.045, 0.52], [0.52, 1]]) { const t = ((a + b) / 2) * len, m = [s * (dir[0] * t + N[0] * 0.12), o[1] + dir[1] * t + N[1] * 0.12]; g.at({ p: [m[0], m[1], (RZ[0] + RZ[1]) / 2], r: [0, 0, -s * ang] }, () => slab(g, [0, 0, 0], [(b - a) * len - 0.015, 0.26, RZ[1] - RZ[0]], { bevel: 0.05, T: 3.4 })); }
    sweep(g, [[0, APEX - 0.16, F + 0.05], [s * (half + 0.1), EAVE - 0.24, F + 0.05]], SQUARE(0.12, 0.14), { tile: 'dressed', up: [0, 0, 1] }); });
  if (back) bond(g, { y0: TOP, y1: APEX, h: 0.6, len: 1.0, spans: (y) => { const w = y < EAVE ? half : half * (APEX - y) / (APEX - EAVE); return [[-w, w]]; }, at: (x, y) => [[x, y, B - 0.02], [0, 0, -1]] });
  g.quad([[half, TOP, B + 0.05], [-half, TOP, B + 0.05], [-half, EAVE, B + 0.05], [half, EAVE, B + 0.05]], g.patch('worn', 2, 2), { n: [0, 0, -1], c: 0.45 });
  // herself
  const from = g.p.length; g.at({ p: [0, Y + 0.0, -0.22], s: 1.03 }, () => { saint(S).cast(g, { cell: 0.032, tris: 6200, tile: 'dressed', T: 3.4, look: () => [1, 1, 1] }); }); const to = g.p.length;
  drape(g, from, to, [0, Y, 0], 1.03);
  /* the wax. One sheet over the front of the table, and long tongues off its edge */
  const E = 2.06, Z = 1.84;
  L.slab([0.05, TOP + 0.02, 1.15], [4.5, 0.09, 1.2], 0.04, 0.1);
  const lip = (a, b, n = 9) => L.run(times(n, (i) => { const t = i / (n - 1), p = [0, 1].map((k) => mix(a[k], b[k], t)); return [p[0], TOP + L.R(-0.02, 0.03), p[1] + L.R(-0.03, 0.03)]; }), () => 0.1, 0.12);
  lip([-2.42, Z], [-1.1, Z]); lip([-1.2, Z], [0.1, Z]); lip([0, Z], [1.3, Z]); lip([1.2, Z], [2.42, Z]); lip([-2.5, 1.86], [-2.5, 0.35], 7); lip([2.5, 1.86], [2.5, 0.35], 7);
  for (const [x, len, w] of [[-2.0, 0.36, 0.09], [-1.78, 0.34, 0.1], [-1.42, 0.98, 0.13], [-1.24, 0.6, 0.12], [-1.02, 1.5, 0.15], [-0.76, 0.86, 0.1], [-0.45, 0.62, 0.14], [-0.16, 1.42, 0.16], [0.3, 0.68, 0.1], [0.55, 0.5, 0.16], [1.08, 0.62, 0.12], [1.4, 1.14, 0.13], [1.74, 0.56, 0.11], [2.02, 0.4, 0.09]]) tongue(L, [x, TOP - 0.02, Z + 0.03], len, w, { out: [0, 0.04], tip: 0.042 });
  both((s) => { for (const [z, len, w] of [[1.55, 0.98, 0.1], [1.1, 0.42, 0.09], [0.75, 0.7, 0.09], [0.45, 0.3, 0.08]]) tongue(L, [s * 2.52, TOP - 0.02, z], len * L.R(0.85, 1.1), w, { out: [s * 0.03, 0], tip: 0.042 }); });
  // the great one, down to the ground
  L.run([[0.72, TOP - 0.05, Z + 0.03], [0.8, 1.9, Z + 0.0], [0.78, 1.4, Z - 0.16], [0.84, 0.9, Z - 0.16], [0.8, 0.4, Z - 0.04], [0.82, 0.05, Z + 0.1]], (t) => mix(0.24, 0.16, sin(t * PI)) + 0.08 * t, 0.1).run([[0.95, 2.0, Z], [0.93, 1.3, Z - 0.12], [0.98, 0.5, Z - 0.02]], 0.09, 0.08).run([[0.62, 1.9, Z + 0.02], [0.66, 1.1, Z - 0.1], [0.62, 0.4, Z]], 0.08, 0.08).run([[0.5, 2.2, Z + 0.08], [0.6, 1.75, Z + 0.1], [0.7, 1.35, Z + 0.0], [0.74, 0.8, Z + 0.0], [0.6, 0.2, Z + 0.12]], 0.06, 0.03).run([[1.12, 2.2, Z + 0.08], [0.98, 1.7, Z + 0.1], [0.86, 1.1, Z + 0.02], [0.96, 0.6, Z + 0.06], [1.12, 0.1, Z + 0.14]], 0.06, 0.03).run([[0.82, 2.2, Z + 0.14], [0.86, 1.6, Z + 0.14], [0.8, 0.95, Z + 0.02], [0.84, 0.3, Z + 0.18]], 0.05, 0.025).blob([0.8, 0.0, Z + 0.12], [0.78, 0.12, 0.5], 0.12).blob([0.8, 0.12, Z + 0.06], [0.4, 0.22, 0.3], 0.12);
  // two small spills on the plinth
  for (const x of [-1.32, 1.4]) L.blob([x, 0.66, 1.52], [0.2, 0.05, 0.12], 0.05).run([[x + 0.03, 0.66, 1.62], [x + 0.05, 0.42, 1.66], [x + 0.06, 0.06, 1.68]], 0.05, 0.05).run([[x - 0.12, 0.66, 1.6], [x - 0.12, 0.4, 1.66]], 0.045, 0.05).blob([x + 0.08, 0.01, 1.72], [0.22, 0.045, 0.12], 0.05).stump([x, 0.66, 1.52], 0.05, 0.12, { crater: 0 });
  // and what ran from her feet over the step
  L.blob([0.05, Y + 0.02, 0.24], [0.66, 0.06, 0.24], 0.06); for (const [x, len, w] of [[-0.42, 0.16, 0.06], [-0.26, 0.5, 0.075], [-0.02, 0.3, 0.09], [0.06, 0.62, 0.075], [0.36, 0.42, 0.07], [0.48, 0.54, 0.07], [0.62, 0.14, 0.06]]) tongue(L, [x, Y, 0.47], len, w, { tip: 0.038, k: 0.07 });
  const row = [[-2.02, 1.25, 0.21, 0.72], [-1.7, 1.45, 0.125, 0.36], [-1.36, 1.35, 0.15, 0.48], [-0.46, 1.3, 0.12, 0.56], [0.18, 1.5, 0.12, 0.12], [0.86, 1.4, 0.18, 0.38], [1.68, 1.35, 0.14, 0.56], [1.83, 0.95, 0.19, 0.8], [2.1, 1.4, 0.14, 0.38]];
  for (const [x, z, R, h] of row) { L.blob([x, TOP + 0.05, z], [R * 1.9, 0.09, R * 1.8], 0.08).stump([x, TOP, z], R * 1.12, h * 0.36, { crater: 0, k: 0.07 }); candle(g, [x, TOP + 0.05, z], { r: R, h, n: 12, runs: 4, lit: { size: 0.72 + R } }); }
  L.stump([0.16, Y, 0.28], 0.15, 0.12, { crater: 0 }); candle(g, [0.16, Y + 0.04, 0.28], { r: 0.13, h: 0.34, n: 11, runs: 3, lit: { size: 1.1 } });
  const wax = g.p.length; L.cut([0, -0.02, 0], [0, -1, 0]).cast(g, { cell: 0.042, tris: 9500, T: 1.6, look: ivory });
  return { statue: [from, to], wax: [wax, g.p.length], top: APEX };
}

// The saint's niche as it is drawn, on its own
function niche(make) {
  make('lamps', 'lampNiche', (g) => {
    const { statue, wax } = shrine(g), T = NICHE.table;
    grime(g, ([x, y, z], n) => max(z > -1.35 && abs(x) < 1 && y > 5.6 && y < 7.3 ? 0.55 * clamp((y - 5.6) / 1.2) : 0, y < T - 0.4 && z > 1.2 && n[2] > 0.5 ? 0.3 * clamp((y - 0.6) / 1.2) : 0), 0, statue[0]);
    for (let i = wax[0]; i < wax[1]; i++) g.c[i] *= 0.8; // so many flames stand over it that it would burn white
    warm(g, (x, y, z, i) => (z < -1.3 ? 0 : (i * 3 >= wax[0] ? 0.12 : 1) * clamp(1 - abs(y - T - 0.5) / (y > T ? 3.3 : 1.5)) ** 1.4 * 0.9));
  }, { reach: 0.9, deep: 0.55, rays: 30, origin: 'base' });
}
export const LAMPS_H = [niche];
