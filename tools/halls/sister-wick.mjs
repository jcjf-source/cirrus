// The winding house of Sister Wick, after concept-art/realms/03_thousand_lamps/stages/04_sister_wick_court.jpg: her winch, and the
// tall bays, piers and arches of the hall it stands in. All of it in the painting's own metres.
import { PI, TAU, abs, cos, curve, hypot, max, min, mix, sin } from '../propkit.mjs';
import { Lump, SQUARE, both, clamp, plate, rivet, round, sag, socket, sweep, times, voussoirs } from '../propkit2.mjs';
import { bond, grime, ivory, mould, slab } from '../props_lamps9.mjs';
import { BZ, D, IR, WD, baluster } from '../props_halls1.mjs';

const { sqrt } = Math;
const iron = { tile: 'dressed', T: 2.2, c: [0.36, 0.37, 0.41] }, wood = { tile: 'dressed', T: 2.4, c: [0.5, 0.42, 0.37] }, rope = { tile: 'rope', T: 0.9, c: [0.5, 0.52, 0.56] };
const old = (p, n) => ivory(p, n).map((v, i) => v * [0.62, 0.63, 0.65][i]), dull = (p, n) => ivory(p, n).map((v, i) => v * [0.46, 0.47, 0.49][i]);
// everything that is cut from one piece of the sheet, in another colour
const tint = (g, tile, k) => { const [x, y, w, h] = g.map.box[tile], [W, H] = g.map.size; for (let i = 0; i < g.p.length / 3; i++) { const u = g.t[i * 2] * W, v = g.t[i * 2 + 1] * H; if (u >= x && u <= x + w && v >= y && v <= y + h) k.forEach((q, c) => { g.c[i * 3 + c] *= q; }); } };
// wax that ran down from here and froze: broad at the top, a needle at its end
const icicle = (L, [x, y, z], len, r, out = 0.05) => { const s = L.R(-0.04, 0.04) * len, m = max(4, Math.ceil(len / 0.3)); L.run(times(m + 1, (i) => { const t = i / m; return [x + s * t * t, y - len * t, z + out * min(1, t * 4)]; }), (t) => r * (0.26 + 0.74 * (1 - t) ** 1.25), r * 1.1); };
// a leaf that stands up against a bell and lets its tip hang over. q: how far out it starts
const leaf = (g, q, h, w, out) => { const K = [[0, 0, 0.6], [0.42, 0.1, 1], [0.8, 0.3, 0.86], [1, 0.72, 0.5], [0.8, 1, 0.1]].map(([y, z, k]) => [y * h, q + z * out, k * w]); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const [y0, z0, w0] = K[i], [y1, z1, w1] = K[i + 1], L = [[s * w0, y0, z0 - w0 * 0.35], [0, y0, z0], [0, y1, z1], [s * w1, y1, z1 - w1 * 0.35]]; g.quad(s < 0 ? L : [L[1], L[0], L[3], L[2]], g.patch('dressed', 0.2, 0.2, 3), { c: [0.5, 0.85, 1.25, 1.35][i] }); } };
// a column in long drums, with a foot and a carved head
const shaft = (g, [x, y, z], r, h, { n = 10, head = r * 3 } = {}) => g.at({ p: [x, y, z] }, () => {
  const a = r * 1.5, b = h - head, k = max(1, Math.round((b - a) / 2.6)), L = (b - a) / k, o = { ...D, T: 6 };
  g.lathe([[r * 1.55, 0], [r * 1.55, a * 0.4], [r * 1.3, a * 0.5], [r * 1.36, a * 0.75], [r, a]], { n, ...o }); times(k, (i) => g.lathe([[r * 0.97, a + i * L, 'dressed', 0.45], [r, a + i * L + 0.05], [r, a + (i + 1) * L - 0.05], [r * 0.97, a + (i + 1) * L, 'dressed', 0.45]], { n, ...o, T: g.R(4.6, 7.4), c: g.R(0.86, 1) }));
  // the leaves are painted on its bell, before and behind
  const m = Math.ceil(n / 4) * 4, W = r * 1.72; g.lathe([[r, b], [r * 1.14, b + head * 0.04], [r * 1.14, b + head * 0.1], [r, b + head * 0.12]], { n, ...o }); g.lathe([[r, b + head * 0.1], [r * 1.03, b + head * 0.35], [r * 1.14, b + head * 0.6], [r * 1.42, b + head * 0.8]], { n: m, ...o, c: 0.5 }); for (const [y, q, n2, d, a0] of [[0.1, 1.17, 8, 0.44, 0], [0.3, 1.27, 8, 0.5, PI / 8]]) times(n2, (i) => g.at({ p: [0, b + head * y, 0], r: [0, (i / n2) * TAU + a0, 0] }, () => leaf(g, r * q, head * d, r * 0.46, r * 0.74))); for (let i = 0; i < 4; i++) g.at({ r: [0, PI / 4 + (i * PI) / 2, 0] }, () => g.box([0, b + head * 0.76, r * 1.62], [r * 0.4, head * 0.2, r * 0.44], { ...o, bevel: r * 0.08 })); slab(g, [0, h - head * 0.1, 0], [r * 3.15, head * 0.2, r * 3.15], { bevel: 0.04 });
});
const o = { reach: 1.6, deep: 0.42, rays: 12, origin: 'base' };
const rod = (g, P, r, n = 5, m = iron) => g.tube(P, r, { n, ...m });
const beam = (g, a, b, w, h = w, m = wood) => sweep(g, [a, b], SQUARE(w, h), { ...m, up: abs(b[1] - a[1]) > 0.9 * hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) ? [0, 0, 1] : [0, 1, 0] });
const lie = (g, p, work) => g.at({ p, r: [0, 0, -PI / 2] }, work);
// timber splits along its grain: dark lines on a face, from `o` along `a`, spread over `b`
const grain = (g, o, a, b, n, seen) => times(n, (i) => { const l = g.R(0.05, 0.2), t = g.R(-0.5, 0.49 - l), k = ((i + g.R(0.2, 0.8)) / n - 0.5) * 0.92, w = g.R(0.012, 0.035), P = (q, e) => o.map((v, j) => v + a[j] * (t + l * q) + b[j] * k + (b[j] / hypot(...b)) * w * e); g.quad([P(0, 0), P(0.5, -1), P(1, 0), P(0.5, 1)][seen ? 'slice' : 'toReversed'](), [[0.4, 0.4], [0.6, 0.4], [0.6, 0.6], [0.4, 0.6]].map(([u, v]) => g.uv('char', u, v)), { c: 0.7 }); });
const FRIEZE = { ...BZ, c: 0.62, faces: { '+z': 'frieze', '-z': 'frieze' }, bevel: 0.05 };

/* ---------- the winch ---------- */
const gear = (g, R, w, n, spokes) => {
  g.lathe([[R * 0.78, -w / 2], [R * 0.93, -w / 2], [R * 0.93, -w / 2], [R * 0.93, w / 2], [R * 0.93, w / 2], [R * 0.78, w / 2], [R * 0.78, w / 2], [R * 0.78, -w / 2]], { n: 34, ...iron, T: 2.4, c: [0.44, 0.44, 0.47] }); g.lathe([[0, -w * 0.8], [R * 0.2, -w * 0.8], [R * 0.2, w * 0.8], [0, w * 0.8]], { n: 10, ...iron });
  times(n, (i) => g.at({ r: [0, (i / n) * TAU, 0] }, () => g.box([0, 0, R * 0.985], [((R * TAU) / n) * 0.46, w * 0.98, R * 0.13], { ...iron, c: [0.5, 0.51, 0.55], bevel: 0.02, skip: '-z' }))); times(spokes, (i) => g.at({ r: [0, (i / spokes) * TAU, 0] }, () => g.box([0, 0, R * 0.5], [R * 0.11, w * 0.5, R * 0.62], { ...iron, bevel: 0.03 })));
};
const SEEN = [true, false];
function winch(make) {
  const X = 10.4, TOP = 26.9, B = 23.55, Y = 6.2, Z = 2.5, x0 = -5.15, x1 = 3.75; // the posts, the beam, the axle and the cheeks of the drum
  const lines = (d = 0) => [sag([-9.6, 17.2 - d, 0.5], [-2.1, 22.2 - d, 0.35], 2.6, 14), sag([1.8, 22.2 - d, 0.35], [9.5, 17.0 - d, 0.5], 2.1, 14)];
  make('halls', 'hallWickWinch', (g) => {
    both((s) => {
      const x = s * X; g.box([x, TOP / 2, 0], [1.75, TOP, 1.6], { ...wood, bevel: 0.1 }); g.box([x, 0.45, 0.6], [2.0, 0.9, 6.8], { ...wood, bevel: 0.1 });
      beam(g, [x + 0.3, 0.7, 3.9], [x + 0.1, 8.0, 0.3], 0.85, 0.8); beam(g, [x + s * 3.0, 0.5, 0.2], [x + s * 0.2, 8.4, 0.1], 0.9, 0.8); g.box([x + s * 1.6, 0.4, 0.1], [4.4, 0.8, 1.2], { ...wood, bevel: 0.08 }); beam(g, [x, 0.7, -3], [x, 8.6, -0.85], 1.0, 0.8);
      beam(g, [s * (X - 0.7), 18.7, 0], [s * 5.9, 23, 0], 1.0, 0.9); g.box([x, 0.9, 3.4], [1.7, 0.9, 1.5], { ...wood, bevel: 0.08 });
      for (const y of [17.6, 20.9]) { g.box([x, y, 0], [1.98, 0.75, 1.84], { ...iron, bevel: 0.05 }); both((q) => rivet(g, [x + q * 0.7, y, 0.94], [0, 0, 1], 0.09, 'iron')); }
      g.box([x, 7.9, 0.86], [0.9, 1.3, 0.12], { ...iron, bevel: 0.03 }); g.box([x, B, 0.9], [1.95, 2.9, 0.16], { ...iron, bevel: 0.04 }); both((q) => { rod(g, [[x - 0.8, B - 1.15 * q, 1.04], [x + 0.8, B + 1.15 * q, 1.04]], 0.1, 4); both((r) => rivet(g, [x + q * 0.75, B + r * 1.2, 0.99], [0, 0, 1], 0.09, 'iron')); }); g.box([x, 21.7, 0.88], [0.62, 1.1, 0.12], { ...iron, bevel: 0.03 });
      // rope wound round it
      times(3, (k) => rod(g, times(9, (i) => { const a = (i / 8) * TAU; return [x + 0.98 * cos(a) * 1.05, 16.4 - k * 0.45 + i * 0.03, 1.05 * sin(a) * 1.05]; }), 0.16, 5, rope)); times(2, (k) => rod(g, times(9, (i) => { const a = (i / 8) * TAU; return [x + 0.97 * cos(a) * 1.04, 13.6 - k * 1.9 + 0.22 * cos(a), 1.06 * sin(a) * 1.05]; }), 0.13, 5, rope));
    });
    both((s) => { for (const q of SEEN) grain(g, [s * X, TOP / 2, 0.81], [0, TOP, 0], [1.6, 0, 0], 30, q); for (const q of SEEN) grain(g, [s * X + 0.885, TOP / 2, 0], [0, TOP, 0], [0, 0, 1.45], 16, q); }); g.box([0, B, 0], [27.2, 1.95, 1.5], { ...wood, c: [0.86, 0.75, 0.66], bevel: 0.12, cuts: 1 }); for (const q of SEEN) grain(g, [0, B, 0.76], [27.2, 0, 0], [0, 1.8, 0], 18, q);
    for (const [x, n] of [[-12.6, 2], [-8.1, 3], [-2.2, 5], [1.6, 4], [7.7, 3], [12.4, 3]]) times(n, (k) => rod(g, [[-0.85, 1], [0.85, 1], [0.85, -1], [-0.85, -1], [-0.85, 1]].map(([z, y]) => [x + k * 0.31, B + y * 1.12, z * 1.12]), 0.16, 5, rope));
    // the drum: two iron cheeks on wooden spokes, and the rope that is wound on it
    g.at({ p: [0, Y, Z] }, () => {
      for (const [x, s] of [[x0, -1], [x1, 1]]) lie(g, [x, 0, 0], () => {
        g.lathe([[3.42, -0.14], [4.0, -0.14], [4.0, -0.14], [4.04, -0.1], [4.04, -0.1], [4.04, 0.1], [4.04, 0.1], [4.0, 0.14], [4.0, 0.14], [3.42, 0.14], [3.42, 0.14], [3.42, -0.14]], { n: 48, ...iron, T: 3, c: [0.5, 0.52, 0.57] }); g.lathe([[2.95, -0.1], [3.45, -0.1], [3.45, -0.1], [3.45, 0.1], [3.45, 0.1], [2.95, 0.1]], { n: 36, ...wood }); g.lathe([[0, -0.32], [0.95, -0.32], [0.95, 0.32], [0, 0.32]], { n: 14, ...iron });
        times(8, (i) => g.at({ r: [0, (i / 8) * TAU + 0.2, 0] }, () => g.box([0, 0, 2.05], [0.56, 0.26, 2.5], { ...wood, bevel: 0.04 }))); times(20, (i) => { const a = (i / 20) * TAU; both((q) => rivet(g, [sin(a) * 3.73, q * 0.15, cos(a) * 3.73], [0, q, 0], 0.11, 'ash')); });
      });
      const T = 26, L = x1 - x0 - 0.4; lie(g, [(x0 + x1) / 2, 0, 0], () => { times(T, (k) => rod(g, times(25, (i) => { const a = (i / 24) * TAU + PI; return [sin(a) * 2.92, ((k + 0.5) / T - 0.5) * L, cos(a) * 2.92]; }), 0.178, 6, { tile: 'rope', T: 0.72, c: ((e) => [0.31 * e, 0.305 * e, 0.315 * e])(g.R(0.86, 1.1)) })); g.lathe([[2.75, -L / 2], [2.75, L / 2]], { n: 16, ...iron, c: 0.12 }); g.lathe([[0.34, -8.6], [0.34, 8.4]], { n: 10, ...iron }); });
      lie(g, [-8.5, 0, 0], () => gear(g, 2.95, 0.7, 30, 6)); lie(g, [7.0, 0, 0], () => gear(g, 1.68, 0.62, 22, 5));
      for (const s of [-6.75, 5.45]) { g.box([s, 0.05, 0], [1.05, 1.5, 1.5], { ...iron, bevel: 0.16 }); lie(g, [s, 0, 0], () => g.lathe([[0, -0.62], [0.74, -0.62], [0.74, 0.62], [0, 0.62]], { n: 14, ...iron })); g.box([s, -1.05, 0], [1.35, 0.9, 1.7], { ...iron, bevel: 0.05 }); }
    });
    for (const s of [-6.75, 5.45]) { beam(g, [s, 5.0, Z + 0.3], [s, 0.6, Z + 2.0], 0.95, 0.8); beam(g, [s, 5.0, Z - 0.3], [s, 0.6, Z - 2.2], 0.95, 0.8); g.box([s, 0.45, Z], [1.3, 0.9, 6.2], { ...wood, bevel: 0.08 }); g.box([s, 1.0, Z + 1.95], [1.5, 0.8, 1.7], { ...wood, bevel: 0.08 }); both((q) => rivet(g, [s + q * 0.4, 1.0, Z + 2.83], [0, 0, 1], 0.1, 'iron')); }
    for (const z of [Z + 1.3, Z - 1.6]) g.box([-0.4, 0.55, z], [20.4, 0.75, 0.9], { ...wood, bevel: 0.07 });
    times(5, (k) => rod(g, [[-0.62, 0.5], [0.55, 0.5], [0.66, 0.3], [0.66, -0.5], [-0.62, -0.6], [-0.62, 0.5]].map(([z, y]) => [-1.9 + k * 0.36 + z * 0.12, 0.55 + y, Z + 1.3 + z]), 0.19, 6, { tile: 'rope', T: 0.5, c: [0.42, 0.4, 0.42] })); rod(g, curve([[-0.4, 1.15, Z + 1.7], [0.2, 0.9, Z + 2.2], [0.7, 0.25, Z + 2.5], [0.1, 0.2, Z + 3.0], [-0.9, 0.2, Z + 2.8]], 4), 0.19, 6, { tile: 'rope', T: 0.5, c: [0.42, 0.4, 0.42] });
    // slack lines, and the wicks hung over them
    for (const P of [...lines(), sag([-7.6, 22.5, 0.95], [1.9, 22.5, 0.95], 2.7, 12), sag([-1.2, 22.5, 0.95], [6.6, 19.9, 0.95], 1.6, 12), sag([-6, 15.6, 0.9], [-2.6, 21.5, 0.9], 3, 9), sag([-9.4, 16.8, 0.8], [-4.8, 17.6, 0.85], 2.4, 9), sag([-7.8, 15.2, 0.7], [-3.6, 18.9, 0.8], 2.2, 9), sag([3.4, 19.6, 0.8], [8.0, 15.8, 0.85], 2.0, 9), sag([5.2, 17.4, 0.7], [9.4, 15.4, 0.8], 2.2, 9), sag([5.6, 17.9, 0.9], [9.6, 13.6, 0.9], 1.8, 9)]) rod(g, P, 0.1, 5, rope);
    for (const [x, y, l] of [[-12.5, 22.4, 5.6], [-11.9, 22.4, 3.2], [-7.9, 22.4, 5.9], [-8.9, 22.4, 5.4], [-5.9, 22.4, 4.6], [-7.4, 16.0, 7.4], [-6.5, 15.4, 4.2], [-4.7, 18.6, 8.2], [-2.0, 22, 8.2], [2.3, 22, 10], [4.1, 22.4, 4], [7.2, 16.5, 6.2], [8.1, 16.6, 6.8], [12.5, 22.4, 7.4]]) { const P = [[x, y, 0.72], [x + 0.08, y - l * 0.5, 0.78], [x - 0.04, y - l, 0.74]]; rod(g, P, 0.085, 4, rope); g.at({ p: P[2] }, () => g.lathe([[0.14, -0.6], [0.09, -0.3], [0.17, -0.16], [0.14, 0], [0.08, 0.1]], { n: 6, ...rope })); }
    // the end that comes off it
    rod(g, curve([[-0.2, Y + 3.2, Z - 0.6], [-0.15, Y + 3.35, Z + 0.7], [-0.05, Y + 2.2, Z + 2.6], [0, Y, Z + 3.42], [0, 3.4, Z + 3.5], [0.1, 1.5, Z + 3.65], [0.6, 0.45, Z + 4.1], [1.6, 0.2, Z + 4.6]], 4), 0.23, 7, { tile: 'rope', T: 0.9, c: [0.3, 0.31, 0.35] });
    tint(g, 'wood', [0.92, 1.12, 1.25]); tint(g, 'braid', [1.25, 1.2, 1.15]); tint(g, 'rope', [0.92, 0.94, 1.0]); tint(g, 'iron', [1.04, 1.02, 1.02]); grime(g, ([, y]) => (y < 1 ? 0.15 : 0));
  }, { ...o, reach: 1.3 });
  make('halls', 'hallWickWinch', (g) => {
    const L = new Lump(907), R = L.R;
    lines().forEach((P, j) => P.forEach(([x, y, z], i) => { if (i < 1 || i > 13) return; const q = P[min(14, i + 1)], much = (j ? i / 14 : 1 - i / 14) * 0.9 + 0.35, thick = R(0, 1) ** 1.6;
      if (R(0, 1) < 0.9) L.run([[x, y - 0.08, z], [q[0], q[1] - 0.08, z]], 0.12 + 0.08 * thick, 0.14); if (R(0, 1) < 0.72) { const h = (0.5 + 1.7 * thick) * much; L.slab([x + R(-0.15, 0.15), y - h / 2, z + R(-0.04, 0.05)], [R(0.35, 0.75), h, 0.1], 0.045, 0.24); L.slab([x + R(-0.2, 0.2), y - h * 0.8, z], [R(0.16, 0.34), h * 0.7, 0.08], 0.036, 0.2); }
      times(2 + ((R(0, 1) * 3) | 0), () => icicle(L, [x + R(-0.34, 0.34), y - 0.15 - thick * 0.6 * much, z + R(-0.04, 0.06)], (0.35 + 3.3 * R(0, 1) ** 2.4) * much, R(0.07, 0.15), 0.02)); }));
    // what has run down the posts, in lumps and rags
    both((s) => times(46, (i) => { const u = -0.9 + 1.8 * L.R(0, 1) ** (s < 0 ? 1.3 : 0.8), top = 12.4 - 0.9 * abs(u) - L.R(0, 2.6), l = L.R(0.3, 1.1), w = L.R(0.05, 0.1); L.run([[s * X + u, top, 0.8], [s * X + u + L.R(-0.12, 0.12), top - l * 0.5, 0.84], [s * X + u * 0.96, top - l, 0.8]], w, w * 0.8); if (i % 2) icicle(L, [s * X + u * 0.96, top - l + 0.1, 0.82], L.R(0.4, 2.4) * (s < 0 ? 1 : 0.7), w * 0.8, 0.03); }));
    L.cast(g, { cell: 0.085, tris: 5200, T: 3, look: dull });
  }, { part: 'wax', deep: 0, origin: 'base' });
}

/* ---------- the walls ---------- */
const TOPW = 34, W = 11.4, ZW = 0.95;
const arcOf = (half, cy, cx = 0) => (k = 0) => { const A = round(half, cy, 0, PI, cx); return (t) => { const [x, y, u, v] = A(t); return [x + u * k, y + v * k, u, v]; }; };
const LOW = { half: 3.45, y0: 0, spring: 10.3, ring: 0.95 }, HIGH = { half: 4.2, y0: 17.9, spring: 24.2, ring: 0.85 };
const gapOf = (q, y) => (y < q.y0 || y > q.spring + q.half + q.ring ? 0 : y < q.spring ? q.half + 0.25 : sqrt(max(0, (q.half + q.ring) ** 2 - (y - q.spring) ** 2)));
function face(g, { w = W, y0, y1, gap, h = 0.84, len = 1.45, hi = () => 1e9, z = ZW, only }) {
  const spans = (y) => { const k = gap(y), S = k > 0 ? [[-w / 2, -k], [k, w / 2]] : [[-w / 2, w / 2]]; return S.map(([a, b]) => { while (a < b && y > hi(a)) a += 0.2; while (b > a && y > hi(b)) b -= 0.2; return [a, b]; }).filter(([a, b]) => b - a > 0.3); };
  for (const f of only ?? [1, -1]) bond(g, { y0, y1, h, len, wild: 0.022, jog: 0.1, b: 0.04, back: 0.06, T: 4.2, spans, at: (x, y) => [[x, y, f * z], [0, 0, f]] });
}
const wide = { ...D, T: 3.2 }, ROLL = (d) => times(7, (i) => [(cos((i / 7) * TAU) * d) / 2, (-sin((i / 7) * TAU) * d) / 2]);
function rings(g, half, spring, z, n, ring, cx = 0, sides = [1, -1]) {
  voussoirs(g, arcOf(half, spring, cx)(0), n, ring, -z - 0.1, z + 0.1, { ...wide, bevel: 0.03, gap: 0.005, wild: 0.006, segs: 1 });
  for (const f of sides) for (const [k, r, d] of [[ring + 0.02, 0.34, 0.26], [ring * 0.55, 0.3, 0.1], [0.12, 0.3, 0.02]]) sweep(g, times(17, (i) => { const [x, y] = arcOf(half, spring, cx)(k)(i / 16); return [x, y, f * (z + d)]; }), ROLL(r), { ...wide, up: [0, 0, 1], cap: false });
}
const string = (g, w, y, z) => { slab(g, [0, y - 1.12, 0], [w, 0.26, 2 * z + 0.5], { cuts: 3 }); g.box([0, y - 0.62, 0], [w, 0.76, 2 * z + 0.34], { ...FRIEZE, cuts: 3, c: 1.2, tile: 'dressed', T: 3 }); slab(g, [0, y - 0.12, 0], [w, 0.28, 2 * z + 0.95], { cuts: 4 }); };
const soot = (g) => { cool(g); grime(g, ([, y], n) => max(n[1] < -0.5 ? 0.3 : 0, y < 1 ? 0.15 : 0, 0.3 * clamp((y - 17) / 14))); }, cool = (g) => { for (let i = 0; i < g.c.length; i += 3) { g.c[i] *= 0.95; g.c[i + 1] *= 1.02; g.c[i + 2] *= 1.1; } };
function walls(make) {
  // an arch on columns, a carved string, and two lights under one arch
  make('halls', 'hallWickBay', (g) => {
    face(g, { y0: 0, y1: 16.75, gap: (y) => gapOf(LOW, y) }); face(g, { y0: HIGH.y0, y1: TOPW, gap: (y) => gapOf(HIGH, y) });
    for (const [q, y1] of [[LOW, 16.75], [HIGH, TOPW]]) { const A = arcOf(q.half, q.spring)(0.3); plate(g, [[-W / 2, q.y0], [-q.half - 0.3, q.y0], ...times(13, (i) => A(i / 12).slice(0, 2)), [q.half + 0.3, q.y0], [W / 2, q.y0], [W / 2, y1], [-W / 2, y1]], -ZW, ZW - 0.07, { ...D, T: 4, bevel: 0, c: 0.5, back: 'dressed' }); }
    rings(g, LOW.half, LOW.spring, ZW, 13, LOW.ring); rings(g, HIGH.half, HIGH.spring, ZW, 11, HIGH.ring, 0, [1]); string(g, W - 0.01, 17.9, ZW);
    both((s) => { for (const f of [1, -1]) shaft(g, [s * (LOW.half + 0.1), 0, f * 0.62], 0.5, LOW.spring, { n: 12, head: 1.35 }); slab(g, [s * (LOW.half + 0.35), LOW.spring - 0.08, 0], [1.9, 0.42, 2 * ZW + 1.1], { bevel: 0.08 }); });
    // the twin lights
    const h = 1.72, c = 2.1, y = 24.0, S = arcOf(HIGH.half + 0.1, HIGH.spring)(0), l = arcOf(h, y, -c)(0), r = arcOf(h, y, c)(0);
    plate(g, [[-HIGH.half - 0.1, y], ...times(13, (i) => S(i / 12).slice(0, 2)), [HIGH.half + 0.1, y], ...times(9, (i) => r(1 - i / 8).slice(0, 2)), ...times(9, (i) => l(1 - i / 8).slice(0, 2))], -0.45, 0.35, { ...D, T: 3.4, bevel: 0.05, c: 0.72 });
    for (const x of [-c, c]) voussoirs(g, arcOf(h, y, x)(0), 7, 0.36, -0.55, 0.52, { ...wide, bevel: 0.05, segs: 1, wild: 0.01 });
    for (const x of [-c - h - 0.12, 0, c + h + 0.12]) shaft(g, [x, 17.9, 0.05], 0.33, y - 17.85, { n: 10, head: 1.15 });
    slab(g, [0, TOPW + 0.2, 0], [W, 0.4, 2 * ZW + 0.7], { cuts: 3 }); soot(g);
  }, o);
  // the great shaft between two of them. Its head lies at nineteen metres; the ribs go on from there
  make('halls', 'hallWickPier', (g) => {
    g.box([0, 17, -0.2], [2.36, 34, 2.12], { ...D, T: 5, bevel: 0.06, c: 0.55 }); face(g, { w: 2.6, y0: 1.2, y1: TOPW, gap: () => 0, z: 0.98, only: [1], len: 1.4 }); bond(g, { y0: 0, y1: 19, h: 1.3, len: 1.3, spans: () => [[-1.28, 1.28]], at: (x, y) => [[x, y, -1.36], [0, 0, -1]] }); both((s) => bond(g, { y0: 1.2, y1: 18, h: 1.3, len: 1.3, spans: () => [[-1.3, 0.95]], at: (u, y) => [[s * 1.29, y, u], [s, 0, 0]] }));
    g.box([0, 9.6, 0.86], [2.3, 17.2, 0.7], { ...D, T: 5, bevel: 0, c: 0.8 }); mould(g, [0, 0, 0.5], [2.9, 3.0], [[0.5, 0.75], [0.3, 0.3], [0.12, 0.2]]); shaft(g, [0, 1.1, 1.15], 0.82, 17.9, { n: 16, head: 2.3 }); both((s) => shaft(g, [s * 1.12, 1.1, 1.0], 0.36, 17.6, { n: 10, head: 1.5 }));
    mould(g, [0, 18.75, 0.75], [3.0, 2.3], [[0.1, 0.2], [0.3, 0.3], [0.12, 0.16]]); for (const [x, z, r] of [[0, 1.35, 0.46], [-0.85, 1.1, 0.34], [0.85, 1.1, 0.34]]) g.at({ p: [x, 19.3, z] }, () => times(6, (i) => g.lathe([[r * 0.95, i * 2.45], [r, i * 2.45 + 0.05], [r, i * 2.45 + 2.4], [r * 0.95, i * 2.45 + 2.45]], { n: 9, ...wide, c: g.R(0.86, 1) }))); soot(g);
  }, o);
  // what is left of a bay that stood in the great arch: a column, the first stones of its arch and an end of the string. From x = 0 to the right
  make('halls', 'hallWickStub', (g) => {
    const cx = 5.2, A = arcOf(3.45, 10.3, cx)(0), N = 13, up = [[2.6, 17.9], [2.7, 17.1], [3.7, 16.9], [3.5, 15.9], [4.3, 15.4], [3.6, 14.6]];
    plate(g, [[0, 0], [1.6, 0], [1.6, 10.3], ...times(6, (i) => { const [x, y, u, v] = A(i / N); return [x + u * 0.6, y + v * 0.6]; }), ...up.toReversed(), [0, 17.9]], -ZW, ZW - 0.07, { ...D, T: 3.6, bevel: 0.04, c: 0.72 });
    bond(g, { y0: 10.3, y1: 16.8, h: 1.08, len: 1.6, wild: 0.05, spans: (y) => [[0, y < 13.6 ? 1.0 + (y - 10.3) * 0.35 : y < 15 ? 3.2 : 3.4]], at: (x, y) => [[x, y, ZW], [0, 0, 1]] });
    voussoirs(g, A, N, 0.95, -ZW - 0.12, ZW + 0.12, { ...wide, bevel: 0.08, segs: 1, skip: times(9, (i) => i + 4) }); shaft(g, [1.25, 0, 0.62], 0.5, 10.3, { n: 12, head: 1.35 }); slab(g, [1.1, 10.2, 0], [1.9, 0.42, 2 * ZW + 1.1], { bevel: 0.08 });
    slab(g, [1.7, 16.78, 0], [3.4, 0.26, 2 * ZW + 0.5], { cuts: 2 }); g.box([1.45, 17.28, 0], [2.9, 0.76, 2 * ZW + 0.34], { ...FRIEZE, tile: 'dressed', T: 3, c: 0.8 }); slab(g, [1.6, 17.8, 0], [3.2, 0.3, 2 * ZW + 0.95], { cuts: 2 });
    for (const [x, y, z, r] of [[3.4, 17.1, 0.3, 0.3], [3.8, 16.2, -0.3, -0.4], [4.2, 15.4, 0.4, 0.5], [3.4, 18.0, -0.2, 0.2], [4.0, 14.7, -0.4, 0.3]]) g.at({ p: [x, y, z], r: [r * 0.4, r, r * 0.5] }, () => slab(g, [0, 0, 0], [1.2, 0.75, 1.1], { bevel: 0.14, c: g.R(0.85, 1) }));
  }, o);
}

/* ---------- the floor ---------- */
function floors(make) {
  // ten steps up towards -z, 3.1 over 6.2, a balustrade on either side
  make('halls', 'hallWickSteps', (g) => {
    const N = 10, H = 0.31, T = 0.62, w = 4.05, z1 = -N * T, y1 = N * H; times(N, (i) => g.box([0, H * (i + 0.5), -T * (i + 0.5) - 0.03], [2 * w + 0.1, H, T + 0.14], { ...D, cuts: 3 + (i % 2), bevel: 0.045, T: 3, skip: '-y-z', c: g.R(0.86, 1) }));
    both((s) => { const x = s * (w + 0.35); g.at({ r: [0, -PI / 2, 0], p: [x, 0, 0] }, () => plate(g, [[0, -0.62], [-z1, y1 - 0.62], [-z1, y1 + 0.42], [0, 0.42]].map(([a, b]) => [-a, b]).map(([a, b]) => [a, b]), -0.34, 0.34, { ...D, T: 2.4, c: 0.8, bevel: 0.05 })); g.at({ r: [0, -PI / 2, 0], p: [x, 0, 0] }, () => plate(g, [[0, -0.75], [-z1, y1 - 0.75], [-z1, y1 - 0.05], [0, -0.05]].map(([a, b]) => [-a, b]), s > 0 ? -1.0 : 0.3, s > 0 ? -0.3 : 1.0, { ...D, T: 2.4, c: 0.5, bevel: 0.05 }));
      times(12, (i) => { const t = (i + 0.5) / 12; baluster(g, x, 0.44 + t * y1, t * z1, 0.8, 6, 1.1); }); sweep(g, [[x, 1.34, 0.05], [x, 1.34 + y1, z1 - 0.05]], SQUARE(0.46, 0.2), { ...D, up: [0, 1, 0], T: 2.4, c: 0.72 }); });
    // the wall that carries it, with one dark arch
    both((s) => g.at({ r: [0, (s * PI) / 2, 0], p: [s * (w + 1.25), 0, 0] }, () => {
      const Lz = 6.2, q = { half: 1.95, y0: -13, spring: -3.7, ring: 0.5 }, A = (f) => (y) => { const k = gapOf(q, y), hi = Lz, lo = y > -0.6 ? min(hi, (y + 0.6) * 2) : 0, C = Lz / 2; return (k > 0 ? [[lo, C - k], [C + k, hi]] : [[lo, hi]]).filter(([a, b]) => b - a > 0.25).map(([a, b]) => (f > 0 ? [a, b] : [-b, -a])); };
      bond(g, { y0: -13, y1: 2.0, h: 0.62, len: 1.15, wild: 0.03, spans: A(s), at: (x, y) => [[x, y, 0], [0, 0, 1]], lo: 0.44, hi: 0.6 }); const e = s * (Lz / 2), P = (x, y) => [s * x, y], poly = [P(0, -13), P(Lz, -13), P(Lz, 2.4), P(0, -0.65)]; plate(g, s > 0 ? poly : poly.toReversed(), -0.6, -0.2, { ...D, bevel: 0, c: 0.1, noBack: true });
      voussoirs(g, arcOf(q.half, q.spring, e)(0), 11, q.ring, -0.75, 0.1, { ...wide, bevel: 0.03, gap: 0.006, segs: 1, c: 0.6 }); sweep(g, times(15, (i) => { const [x, y] = arcOf(q.half, q.spring, e)(q.ring + 0.02)(i / 14); return [x, y, 0.14]; }), SQUARE(0.2, 0.2), { ...wide, c: 0.66, up: [0, 0, 1], cap: false });
      both((k) => slab(g, [e + k * (q.half + 0.5), q.spring - 0.12, -0.2], [1.25, 0.28, 1.0], { c: 0.66 })); both((k) => g.box([e + k * (q.half - 0.05), -8.4, -0.4], [0.14, 9.3, 0.8], { ...D, T: 3, c: 0.55 }));
    }));
    grime(g, ([, y]) => 0.35 * clamp((-1 - y) / 9));
  }, { reach: 0.6, deep: 0.45, rays: 12, origin: 'base', ground: false });
  // the edge of the floor: worn kerbs, a carved band, and courses that go down into the dark
  make('halls', 'hallWickEdge', (g) => {
    slab(g, [0, -0.13, -0.05], [2.5, 0.26, 1.3], { cuts: 2, bevel: 0.07 }); slab(g, [0, -0.36, -0.12], [2.5, 0.2, 1.2], { bevel: 0.05 }); g.box([0, -0.86, -0.2], [2.5, 0.8, 0.96], { ...FRIEZE, c: 0.95, tile: 'dressed', T: 3, bevel: 0.04 }); slab(g, [0, -1.38, -0.2], [2.5, 0.24, 1.2], { cuts: 2, bevel: 0.06 });
    bond(g, { y0: -10, y1: -1.56, h: 1.2, len: 1.6, wild: 0.05, spans: () => [[-1.25, 1.25]], at: (x, y) => [[x, y, 0.05], [0, 0, 1]] }); plate(g, [[-1.25, -10], [1.25, -10], [1.25, -0.4], [-1.25, -0.4]], -0.4, -0.05, { ...D, bevel: 0, c: 0.4, noBack: true });
    grime(g, ([, y]) => 0.3 + 0.7 * clamp((-1.6 - y) / 5));
  }, { reach: 0.5, deep: 0.45, rays: 12, origin: 'base', ground: false });
}

/* ---------- wax ---------- */
const stub = (L, g, x, z, h, r, size) => {
  L.run([[x, 0.02, z], [x, h * 0.34, z]], (t) => r * (2.2 - 1.12 * t ** 0.5), 0.12); const a = L.R(TAU);
  g.at({ p: [x, 0, z] }, () => { g.lathe([[r * 1.06, 0, 'wax', 1.05], [r, h * 0.45, 'wax', 1.2], [r * 0.99, h * 0.8, 'wax', 1.27], [r * 0.98, h - 0.03, 'wax', 1.27], [r * 0.86, h, 'wax', 1.27], [r * 0.5, h - 0.02, 'wax', 1], [0, h - 0.05, 'wax', 1.0]], { n: 10, T: 1.2 }); times(3, (i) => { const b = a + i * 2.2, l = h * [0.7, 0.4, 0.55][i]; g.tube([[sin(b) * r, h - 0.01, cos(b) * r], [sin(b + 0.1) * r * 1.02, h - l * 0.5, cos(b + 0.1) * r * 1.02], [sin(b) * r * 1.03, h - l, cos(b) * r * 1.03]], (t) => r * (0.2 - 0.12 * t), { n: 4, tile: 'wax', T: 0.8, c: 1.06 }); }); g.tube([[0, h - 0.05, 0], [0.005, h + 0.05, 0]], 0.012, { n: 3, tile: 'char' }); });
  socket(g, 'wick', [x, h + 0.05, z], { size });
};
function candles(make) {
  const w = { reach: 0.4, deep: 0.35, rays: 10, origin: 'base', ground: false };
  // four short thick ones that have melted together, the tallest a metre high (they stand in the court of the wax bailiff)
  make('halls', 'hallWickCandles', (g) => {
    const L = new Lump(911), cream = () => tint(g, 'wax', [1, 0.89, 0.68]); for (const [x, z, h, r, k] of [[0, 0, 0.94, 0.15, 0.95], [0.5, 0.1, 0.54, 0.125, 0.85], [-0.46, 0.16, 0.66, 0.13, 0.9], [0.14, 0.5, 0.3, 0.115, 0.75]]) stub(L, g, x, z, h, r, k); cream();
    times(9, (i) => { const a = (i / 9) * TAU, q = L.R(0.15, 0.34); L.slab([sin(a) * q, 0.035, cos(a) * q * 0.8], [L.R(0.25, 0.45), 0.045, L.R(0.2, 0.36)], 0.018, 0.12); }); L.cast(g, { cell: 0.045, tris: 900, T: 1.4, look: (p, n) => old(p, n).map((v, i) => min(1.02, v * [1.1, 1.03, 0.9][i])) });
  }, w);
  // one by itself, in what has run down it
  make('halls', 'hallWickTaper', (g) => {
    const L = new Lump(917); stub(L, g, 0, 0, 1.2, 0.125, 1.05); tint(g, 'wax', [1, 0.89, 0.68]); times(6, (i) => { const a = (i / 6) * TAU + L.R(0, 0.5), q = L.R(0.2, 0.34); L.run([[sin(a) * 0.12, L.R(0.3, 0.8), cos(a) * 0.12], [sin(a) * 0.14, 0.14, cos(a) * 0.14], [sin(a) * q, 0.02, cos(a) * q]], 0.04, 0.03); }); L.cast(g, { cell: 0.036, tris: 700, T: 1.4, look: (p, n) => old(p, n).map((v, i) => min(1.02, v * [1.1, 1.03, 0.9][i])) });
  }, w);
  // a mass of it that has run over a ledge: 3.6 metres wide, thick above, torn below, with threads to nearly three metres. The top of the ledge is y = 0, its face z = 0.225
  make('halls', 'hallWickDrape', (g) => {
    const L = new Lump(947), R = L.R, len = (x) => 0.14 + 1.7 * max(0, sin(x * 2.6 + 0.7)) ** 2 + 0.75 * max(0, sin(x * 6.3 + 2)) ** 3;
    times(30, () => { const x = 1.45 * R(-1, 1), t = 1 - 0.75 * abs(x / 1.45) ** 1.6, z = R(-0.75, 0.05) * (0.35 + 0.65 * t); L.slab([x, -0.01, z], [R(0.35, 0.75) * (0.55 + 0.45 * t), R(0.045, 0.07), R(0.25, 0.45) * (0.4 + 0.6 * t)], 0.02, 0.09); });
    times(54, (i) => { const x = -1.72 + (3.44 * (i + R(0, 1))) / 54, l = len(x) * R(0.45, 1.15) * (1 - 0.55 * abs(x / 1.72) ** 3), w = (1 - 0.3 * abs(x / 1.72) ** 3) * R(0.026, 0.066) * (i % 5 ? 1 : 1.5); L.run([[x + R(-0.12, 0.12), 0.0, R(-0.3, 0.05)], [x, -0.01, 0.2], [x + R(-0.03, 0.03), -0.08, 0.27], [x + R(-0.07, 0.07), -l * 0.55, 0.28 + R(0, 0.06)], [x + R(-0.1, 0.1), -l, 0.27]], (t) => w * (1.1 - 0.5 * t), 0.05); if (R(0, 1) < 0.6) icicle(L, [x, -l * 0.75, 0.28], l * R(0.4, 1.1) + (R(0, 1) < 0.28 ? R(0.5, 1.2) : 0), w * 0.6, 0.02); });
    times(6, () => { const x = R(-1.3, 1.3), l = len(x) * 0.8; L.slab([x, -l * 0.45, 0.255], [R(0.14, 0.34), l, 0.06], 0.028, 0.1); });
    L.cast(g, { cell: 0.036, tris: 9000, T: 1.8, look: (p, n) => { const k = 0.82 + 0.3 * clamp(1 + p[1] / 0.7) - 0.16 * clamp(-p[1] / 2.4); return old(p, n).map((v, i) => min(1, v * k * [1.02, 1, 0.97][i])); } });
  }, w);
  // a hundred years of it down the side of a shaft: fifteen metres high, narrow above, spread out below. The wall is at z = 0
  make('halls', 'hallWickFall', (g) => {
    const L = new Lump(931), T = 15.2, half = (t) => 0.4 + 1.5 * t ** 1.4 + 0.3 * sin(t * 15) * (1 - t), mid = (t) => 0.25 * sin(t * 6);
    times(90, (i) => { const t = clamp(i / 90 + L.R(-0.03, 0.03)), y = T * (1 - max(0, t)), u = L.R(-1, 1), x = mid(t) + u * half(t), l = L.R(0.8, 2.6), w = L.R(0.09, 0.24) * (1.1 - 0.4 * abs(u)), out = 0.12 + 0.35 * (1 - u * u) * L.R(0.3, 1); L.run([[x, y, out * 0.6], [x + L.R(-0.15, 0.15), y - l * 0.5, out], [x + L.R(-0.25, 0.25), max(0.05, y - l), out * 0.8]], (q) => w * (0.7 + 0.5 * sin(q * PI)), w * 0.7); if (i % 3 === 0) icicle(L, [x, max(0.9, y - l * 0.7), out + 0.05], min(y - 0.1, L.R(0.8, 2.6)), w * 0.7, 0.05); if (i % 5 === 0) L.slab([x, y - 0.2, out], [w * 5, L.R(0.4, 0.9), 0.2], 0.09, 0.2); });
    L.cast(g, { cell: 0.13, tris: 5200, T: 2.4, look: (p, n) => dull(p, n).map((v) => v * 1.12) });
  }, w);
}
export const HALLS = [winch, walls, floors, candles];
