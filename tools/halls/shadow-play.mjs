// The Shadow Play (stages/10): the ruined apse, its mouth and the flank of it, the gilded arcade on the left, the three great lamps, the poles of the cloth and
// the gilded door behind it. The apse is measured from the painting: x runs along its front, +z to whoever looks, and the platform lies at 1.
import { PI, TAU, abs, cos, hypot, max, min, mix, sin, spiral } from '../propkit.mjs';
import { SQUARE, both, clamp, plate, pointed, rivet, round, sweep, times, voussoirs } from '../propkit2.mjs';
import { bond, grime, mould, slab, warm } from '../props_lamps9.mjs';
import { BZ, D } from '../props_halls1.mjs';

const { sqrt, atan2 } = Math;
const o = { reach: 1, deep: 0.35, rays: 10, origin: 'base' }, up = { ...o, ground: false };
const gilt = { ...BZ, T: 1.4, c: [1.45, 1.2, 0.8] }, brass = { tile: 'handled', T: 1.6, c: 1 }, dark = { ...D, T: 3, c: 0.55 };
// everything that work builds takes this colour. (A box cannot be given one of its own: its edges would be black)
const tone = (g, k, work) => { const from = g.c.length; work(); for (let i = from; i < g.c.length; i++) g.c[i] *= k[i % 3]; };
const GOLD = [0.95, 1.12, 1.2], COLD = [0.74, 0.82, 0.94];
const rod = (g, P, r, n = 5, m = gilt) => g.tube(P, r, { n, ...m });
// a shaft of a few long drums on a moulded foot, under a head cut with leaves
const shaft = (g, p, r, h, { n = 12, head = r * 2, foot = true } = {}) => g.at({ p }, () => {
  const a = foot ? r * 0.9 : 0, b = h - head, k = max(1, Math.round((b - a) / 3)); if (foot) g.lathe([[r * 1.45, 0], [r * 1.45, a * 0.3], [r * 1.22, a * 0.45], [r * 1.32, a * 0.7], [r, a]], { n, ...D, T: 2 });
  times(k, (i) => { const u = mix(a, b, i / k), v = mix(a, b, (i + 1) / k); g.lathe([[r * 0.965, u], [r, u + 0.03], [r, v - 0.03], [r * 0.965, v]], { n, ...D, T: 4, c: g.R(0.86, 1.02) }); });
  g.lathe([[r, b], [r * 1.14, b + head * 0.06], [r * 1.02, b + head * 0.14], [r * 1.12, b + head * 0.5], [r * 1.45, b + head * 0.86], [r * 1.38, b + head]], { n: n + (n % 2), ripple: 0.1, tile: 'handled', T: 1.2, c: [0.95, 0.86, 0.7] });
  if (r > 0.3) times(4, (i) => g.at({ r: [0, PI / 4 + (i / 4) * TAU, 0], p: [0, b + head * 0.72, 0] }, () => g.at({ p: [0, 0, r * 1.45], r: [0, PI / 2, 0] }, () => rod(g, spiral([r * 0.5, -r * 0.5], 2.0, r * 2.4, -1.2, 0, 7), r * 0.13, 3))));
});
// carved work on a flat face: scrolls that branch from a stem
const scroll = (g, x, y, a, len, turn, z, r = 0.03) => rod(g, spiral([x, y], a, len, turn, z, 9), (t) => r * (1.2 - 0.7 * t), 3);
const leaf = (g, x, y, a, len, turn, z, r = 0.03) => rod(g, spiral([x, y], a, len, turn, z, 9), (t) => r * (1.2 - 0.7 * t), 4, { tile: 'handled', T: 1.4 });
// a band of carving between two mouldings, along x
const band = (g, x0, x1, y, h, z, d = 0.1) => { const n = max(1, Math.round((x1 - x0) / (h * 4.6))), w = (x1 - x0) / n; times(n, (i) => g.quad([[x0 + i * w, y, z], [x0 + (i + 1) * w, y, z], [x0 + (i + 1) * w, y + h, z], [x0 + i * w, y + h, z]], g.whole('frieze'), { n: [0, 0, 1], c: [2.5, 2.3, 2.0] })); for (const q of [y - 0.05, y + h + 0.05]) g.box([(x0 + x1) / 2, q, z - d / 2 + 0.05], [x1 - x0, 0.1, d + 0.1], { ...D, bevel: 0.025, T: 4 }); };

/* ---------- the arcade: two piers and the arch between them. 3.6 m from one to the other, 7.5 high ---------- */
function bay(g) { tone(g, [0.98, 1.05, 1.12], () => {
  const X = 1.8, half = 1.28, spring = 4.7, top = 6.72, Z = 0.42, R = half, hole = (y) => (y < spring ? half : y - spring < R + 0.3 ? sqrt(max(0, (R + 0.3) ** 2 - (y - spring) ** 2)) : 0);
  both((s) => g.at({ p: [s * X, 0, 0] }, () => {
    slab(g, [0, 0.2, 0], [1.3, 0.4, 1.34]); slab(g, [0, 0.52, 0], [1.16, 0.26, 1.2]); g.box([0, 2.45, 0], [0.66, 3.7, 0.94], { ...D, bevel: 0.05, T: 4, c: 0.92 }); g.box([0, 2.4, 0.44], [0.42, 3.1, 0.12], { ...D, bevel: 0.05, T: 4, c: 1.04 });
    both((q) => { for (const z of [0.2, -0.2]) shaft(g, [q * 0.45, 0.62, z], 0.155, 3.62, { n: 6, head: 0.5 }); });
    band(g, -0.42, 0.42, 4.22, 0.36, 0.53); both((q) => g.box([q * 0.5, 4.4, 0], [0.24, 0.42, 0.8], { ...BZ, bevel: 0.05, c: 1.2, T: 2 })); slab(g, [0, 4.72, 0], [1.42, 0.18, 1.26]);
    // the pilaster over it, with a carved panel
    g.box([0, 5.72, 0], [0.7, 1.9, 0.98], { ...D, bevel: 0.03, T: 4, c: 0.9 }); g.box([0, 5.65, 0.48], [0.5, 1.5, 0.05], { ...dark, bevel: 0.01 }); rod(g, [[0, 4.98, 0.53], [0.02, 5.7, 0.53], [0, 6.35, 0.53]], 0.03, 3); times(3, (i) => both((q) => scroll(g, 0, 5.1 + i * 0.42, PI / 2 - q * 0.7, 0.62, -q * 1.1, 0.53, 0.027)));
    g.lathe([[0.5, 6.62], [0.52, 6.7], [0.66, 7.0], [0.7, 7.06]], { n: 4, turn: PI / 4, square: 1, ...D, c: [1.05, 0.9, 0.62], T: 2 }); both((q) => scroll(g, q * 0.08, 6.7, PI / 2 - q * 0.6, 0.72, -q * 1.2, 0.58, 0.04));
  }));
  // the wall on the arch, its two mouldings and the stone at its crown
  plate(g, [...times(15, (i) => round(R + 0.05, spring)(i / 14).slice(0, 2)), [X, spring], [X, top], [-X, top], [-X, spring]], -Z + 0.06, Z - 0.04, { ...D, T: 3, c: 0.95, bevel: 0 });
  voussoirs(g, round(R, spring), 9, 0.3, -Z - 0.03, Z + 0.05, { ...D, bevel: 0.03, T: 3, wild: 0.01 });
  for (const f of [1, -1]) sweep(g, times(15, (k) => { const [x, y] = round(R + 0.34, spring)(k / 14); return [x, y, f * (Z + 0.06)]; }), SQUARE(0.1, 0.12), { ...D, up: [0, 0, 1], cap: false, T: 2.4, c: 1.08 });
  plate(g, [[-0.13, 5.86], [0.13, 5.86], [0.24, 6.55], [-0.24, 6.55]], Z, Z + 0.24, { ...D, bevel: 0.03, c: 1 }); both((s) => scroll(g, 0, 6.06, PI / 2 - s * 0.5, 0.5, -s * 1.2, Z + 0.27, 0.025));
  both((s) => { scroll(g, s * 1.36, 6.45, s > 0 ? PI + 0.3 : -0.3, 1.0, s * 1.05, Z + 0.02, 0.036); scroll(g, s * 1.36, 6.4, -PI / 2, 1.15, -s * 0.85, Z + 0.02, 0.036); scroll(g, s * 1.3, 6.3, -PI / 2 - s * 0.7, 0.8, s * 1.1, Z + 0.02, 0.032); });
  g.box([0, 6.98, 0], [2 * X - 0.6, 0.46, 2 * Z + 0.06], { ...D, bevel: 0, c: 0.6, T: 4 }); band(g, -X + 0.36, X - 0.36, 6.82, 0.28, Z + 0.08);
  slab(g, [0, 7.3, 0], [2 * X + 1.36, 0.3, 1.32], { cuts: 4, bevel: 0.07 });
}); }
// where the next arch began, and what is left of the wall over it. It stands beyond the pier on the +x side
function stump(g) { tone(g, [0.98, 1.05, 1.12], () => {
  const X = 0.52, spring = 4.7, R = 1.28, A = (t) => { const a = PI - t * PI * 0.36; return [X + R + cos(a) * R, spring + sin(a) * R, cos(a), sin(a)]; };
  voussoirs(g, A, 4, 0.3, -0.45, 0.47, { ...D, bevel: 0.04, T: 3, wild: 0.03 }); for (const f of [1, -1]) sweep(g, times(6, (k) => { const [x, y, u, v] = A(k / 5); return [x + u * 0.34, y + v * 0.34, f * 0.47]; }), SQUARE(0.1, 0.12), { ...D, up: [0, 0, 1], T: 2.4 });
  plate(g, [[0.2, 4.7], [0.32, 4.9], [0.42, 5.5], [0.74, 5.94], [0.86, 6.3], [0.7, 6.55], [0.62, 6.9], [0.2, 7.1]], -0.4, 0.4, { ...D, T: 3, bevel: 0.07, c: 0.72 });
  for (const [x, y, w, h, d, r] of [[0.52, 6.7, 0.62, 0.42, 0.95, 0.1], [0.42, 7.12, 0.7, 0.4, 1.1, -0.12], [0.86, 6.3, 0.44, 0.36, 0.8, 0.25], [0.3, 7.5, 0.62, 0.34, 0.9, 0.08]]) g.at({ p: [x, y, 0], r: [0.03, r, -r] }, () => slab(g, [0, 0, 0], [w, h, d], { bevel: 0.1, c: g.R(0.8, 1) }));
}); }

/* ---------- the apse ---------- */
// where its columns stand, from the left round the back to the right
const K = [[-13.4, -10.2], [-11, -14.3], [-5.8, -17.5], [0, -20.3], [6.8, -20.6], [11, -18.8], [13.6, -10.2]], AXIS = [0.4, -9.4], CROWN = 28.2, HEAD = 17.55;
const rib = ([x, z], t, out = 0) => { const a = t * PI / 2, k = cos(a) ** 0.92, X = AXIS[0] + (x - AXIS[0]) * k, Z = AXIS[1] + (z - AXIS[1]) * k, l = hypot(x - AXIS[0], z - AXIS[1]) || 1; return [X + ((x - AXIS[0]) / l) * out * k, HEAD + (CROWN - HEAD + out) * sin(a), Z + ((z - AXIS[1]) / l) * out * k]; };
function apse(g) { tone(g, [1.75, 1.66, 1.5], () => {
  for (let i = 1; i < K.length; i++) {
    const a = K[i - 1], b = K[i], W = hypot(b[0] - a[0], b[1] - a[1]), yaw = atan2(-(b[1] - a[1]), b[0] - a[0]), wide = W > 8, half = wide ? 2.2 : W * 0.31, spring = 13.7, ring = 0.62, R = half + ring;
    g.at({ p: [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], r: [0, yaw, 0] }, () => {
      const hole = (y) => (y < 3.6 ? 0 : y < 11.6 ? half + 0.02 : y < spring ? R - 0.06 : y - spring < R ? sqrt(R * R - (y - spring) ** 2) : 0);
      if (wide) g.quad([[-W / 2, 1, 0], [W / 2, 1, 0], [W / 2, 16.5, 0], [-W / 2, 16.5, 0]], g.patch('stone', W, 15, 9), { n: [0, 0, 1], c: 0.6 }); else bond(g, { y0: 1, y1: 16.5, h: 1.2, len: 2.3, wild: 0.03, spans: (y) => { const k = hole(y); return k > 0.05 ? [[-W / 2, -k], [k, W / 2]] : [[-W / 2, W / 2]]; }, at: (x, y) => [[x, y, 0], [0, 0, 1]], lo: 0.72, hi: 0.95 });
      // the ledge under the opening, its sides, its arch, and the dark behind it
      if (wide) return; slab(g, [0, 3.62, 0.1], [W - 0.2, 0.26, 1.0], { cuts: 3 }); both((s) => { g.quad([[s * half, 3.6, 0], [s * half, 3.6, -1.7], [s * half, spring, -1.7], [s * half, spring, 0]], g.patch('dressed', 1.7, 3, 3), { n: [-s, 0, 0], c: 0.8 }); shaft(g, [s * (half + 0.24), 3.75, 0.12], 0.17, 7.6, { n: 7, head: 0.5 }); slab(g, [s * (half + 0.34), 11.42, 0.06], [0.72, 0.36, 0.72]); });
      times(12, (k) => { const [x0, y0] = round(half, spring)(k / 12), [x1, y1] = round(half, spring)((k + 1) / 12), m = [-(x0 + x1) / 2, spring - (y0 + y1) / 2, 0]; g.quad([[x0, y0, 0], [x1, y1, 0], [x1, y1, -1.7], [x0, y0, -1.7]], g.patch('dressed', 0.6, 1.7, 3), { n: m.map((v) => v / half), c: 0.72 }); });
      const pane = (x0, y0, x1, y1, z, c) => g.quad([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], g.patch('dressed', x1 - x0, y1 - y0, 3), { n: [0, 0, 1], c });
      pane(-half - 0.3, 3.5, half + 0.3, spring + half + 0.3, -1.7, i === 1 ? 0.5 : 0.26); pane(-W / 2, 0.9, W / 2, 3.7, -0.2, 0.5); pane(-W / 2, spring + half + 0.2, W / 2, 17, -0.2, 0.5); both((s) => pane(min(s * (half + 0.12), s * W / 2), 3.5, max(s * (half + 0.12), s * W / 2), 17, -0.2, 0.5));
      both((s) => g.box([s * (half + ring / 2), (11.6 + spring) / 2, 0], [ring, spring - 11.6, 0.4], { ...D, T: 3, c: 0.95 })); voussoirs(g, round(half, spring), 9, ring, -0.1, 0.24, { ...D, T: 3, bevel: 0, wild: 0.012 });
      for (const [k, w] of [[0.1, 0.1], [ring, 0.16]]) sweep(g, [[-(half + k), 11.6, 0.26], ...times(13, (j) => { const [x, y] = round(half + k, spring)(j / 12); return [x, y, 0.26]; }), [half + k, 11.6, 0.26]], SQUARE(w, 0.16), { ...D, up: [0, 0, 1], cap: false, T: 2.4, c: 1.08 });
      // the frieze, and over it a blind arch with a rose in it
      band(g, -W / 2, W / 2, 16.62, 0.62, 0.22, 0.24); slab(g, [0, 17.42, 0.14], [W, 0.2, 0.6], { cuts: 3 });
      if (!wide) g.at({ p: [0, HEAD, 0.06], r: [0.15, 0, 0] }, () => {
        const h2 = W / 2 - 0.55, P = pointed(h2, 0, 0.45); plate(g, [[-h2, 0], [h2, 0], ...times(13, (k) => P(1 - k / 12).slice(0, 2))].filter((p, k, L) => !k || hypot(p[0] - L[k - 1][0], p[1] - L[k - 1][1]) > 0.05), 0.02, 0.1, { ...D, T: 4, bevel: 0, c: 0.6, noBack: true });
        for (const [k, w, c] of [[0, 0.24, 1.05], [-0.34, 0.1, 0.9]]) sweep(g, times(13, (j) => { const [x, y, u, v] = P(j / 12); return [x + u * k, y + v * k, 0.16]; }), SQUARE(w, 0.24), { ...D, up: [0, 0, 1], cap: false, T: 2.4, c });
        const cy = h2 * 0.52, r = h2 * 0.34; sweep(g, times(12, (j) => [cos((j / 12) * TAU) * r, cy + sin((j / 12) * TAU) * r, 0.14]), SQUARE(0.09, 0.12), { ...D, up: [0, 0, 1], closed: true, T: 2 }); times(4, (q) => { const m = (q / 4) * TAU; sweep(g, times(5, (j) => { const n = m - 1.9 + (j / 4) * 3.8; return [cos(m) * r * 0.45 + cos(n) * r * 0.36, cy + sin(m) * r * 0.45 + sin(n) * r * 0.36, 0.13]; }), SQUARE(0.06, 0.1), { ...D, up: [0, 0, 1], cap: false, T: 2 }); });
        both((s) => rod(g, spiral([s * h2 * 0.88, 0.2], s > 0 ? PI - 0.5 : 0.5, h2 * 1.5, s * 0.8, 0.12, 9), 0.05, 3, D));
      });
    });
  }
  // columns in two storeys, and the ribs that go up from them
  K.forEach(([x, z], i) => { if (!i || i === K.length - 1) return; const l = hypot(x - AXIS[0], z - AXIS[1]), u = (AXIS[0] - x) / l, v = (AXIS[1] - z) / l, X = x + u * 0.42, Z = z + v * 0.42, yaw = atan2(u, v);
    g.at({ p: [X, 1, Z], r: [0, yaw, 0] }, () => { slab(g, [0, 0.5, 0], [1.7, 1, 1.5]); slab(g, [0, 1.1, 0], [1.5, 0.2, 1.3]); shaft(g, [0, 1.2, 0.1], 0.46, 9.0, { n: 10, head: 0.85 }); slab(g, [0, 10.42, 0], [1.5, 0.4, 1.3]); slab(g, [0, 10.7, 0], [1.66, 0.18, 1.46]); shaft(g, [0, 10.8, 0.05], 0.4, 4.7, { n: 10, head: 0.8 }); g.box([0, 16.0, 0], [1.36, 0.98, 1.1], { ...D, T: 3, bevel: 0.05 }); slab(g, [0, 16.55, 0], [1.6, 0.2, 1.34]); }); });
  K.forEach((k, i) => { if (!i || i === K.length - 1) return; sweep(g, times(13, (j) => rib(k, (j / 12) * 0.985, -0.32)), [[-0.42, 0.25], [0.42, 0.25], [0.42, 0], [0.2, -0.3], [-0.2, -0.3], [-0.42, 0]], { ...D, up: [0, 1, 0], cap: false, T: 3 }); });
  for (let i = 1; i < K.length; i++) times(13, (j) => times(3, (q) => { const at = (u, t) => rib([mix(K[i - 1][0], K[i][0], u), mix(K[i - 1][1], K[i][1], u)], t, 0.1), off = j % 2 ? 0.16 : 0, cut = (v) => max(0, min(1, v > 0 && v < 3 ? v / 3 + off - 0.08 : v / 3)), t = [j / 13, (j + 1) / 13].map((v) => v * 0.985), u = [cut(q), cut(q + 1)], p = [at(u[0], t[0]), at(u[1], t[0]), at(u[1], t[1]), at(u[0], t[1])], c = [0, 1, 2].map((n) => (p[0][n] + p[2][n]) / 2), n = [AXIS[0] - c[0], HEAD - 2 - c[1], AXIS[1] - c[2]], l = hypot(...n); g.quad(p, g.whole('block' + ((i * 7 + j * 3 + q) % 10)), { n: n.map((v) => v / l), c: g.R(0.6, 0.78) }); }));
  grime(g, ([, y]) => 0.2 * clamp((y - 19) / 8) + (y < 2 ? 0.12 : 0)); warm(g, (x, y, z) => 0.12 * clamp(1.2 - y / 16));
}); }

/* ---------- its mouth: two piers of clustered shafts and the great arch ---------- */
const SPRING = 12.75, F = -6.2, BACK = -9.6;
function mouth(g) {
  for (const [s, L] of [[-1, [[-12.78, -5.85, 0.56], [-12.5, -8.0, 0.56]]], [1, [[14.1, -5.84, 0.5], [12.95, -6.1, 0.44]]]]) {
    const X = s * 13.45, w = 2.5; bond(g, { y0: 1.3, y1: 11.2, h: 1.2, len: 1.6, wild: 0.03, spans: () => [[X - w / 2, X + w / 2]], at: (x, y) => [[x, y, -6.75], [0, 0, 1]], lo: 0.7, hi: 0.9 }); g.box([X, 6.2, -8.2], [w - 0.06, 10, 2.8], { ...D, T: 5, bevel: 0, c: 0.75 });
    slab(g, [X - s * 0.05, 0.3, -7.6], [3.6, 0.6, 4.7], { cuts: 2 }); slab(g, [X - s * 0.05, 0.86, -7.6], [3.3, 0.6, 4.4], { cuts: 2, bevel: 0.08 }); slab(g, [X - s * 0.05, 1.22, -7.6], [3.45, 0.16, 4.55], { cuts: 2 });
    for (const [x, z, r] of L) { shaft(g, [x, 1.3, z], r, 9.75, { n: 16, head: 1.15 }); g.box([x, 11.15, z], [r * 3.1, 0.2, r * 3.1], { ...D, bevel: 0.04, T: 2 }); }
    // the carved block that the arch stands on
    slab(g, [X, 11.35, -7.55], [3.5, 0.2, 4.3], { cuts: 2 }); g.box([X, 11.92, -7.55], [3.2, 0.95, 4.0], { ...D, T: 4, bevel: 0.03, c: 0.8 }); band(g, X - 1.62, X + 1.62, 11.56, 0.74, -5.52, 0.16); g.at({ p: [X - s * 1.62, 0, -7.55], r: [0, -s * PI / 2, 0] }, () => band(g, -2, 2, 11.56, 0.74, 0.03, 0.16)); slab(g, [X, 12.56, -7.5], [3.75, 0.36, 4.7], { cuts: 3, bevel: 0.08 });
  }
  const N = 36, C = [0, SPRING], P = (r, i, z) => { const a = PI - (i / N) * PI; return [C[0] + cos(a) * r, C[1] + sin(a) * r, z]; }, strip = (r0, z0, r1, z1, n, key, c = 1, from = 0, to = N) => { for (let i = from; i < to; i++) { const a = PI - ((i + 0.5) / N) * PI, m = n(cos(a), sin(a)), uv = key === 'frieze' ? g.whole('frieze', [(i % 2) / 2, 0, (i % 2) / 2 + 0.5, 1]) : g.patch(key, 0.95, abs(r1 - r0) + abs(z1 - z0), 3.4); g.quad([P(r0, i, z0), P(r0, i + 1, z0), P(r1, i + 1, z1), P(r1, i, z1)], uv, { n: m, c }); } }, front = () => [0, 0, 1], under = (x, y) => [-x, -y, 0], hot = [2.5, 2.3, 2.0];
  strip(13.35, F, 14.0, F, front, 'dressed', 0.9); strip(13.62, F + 0.02, 14.32, F + 0.02, front, 'frieze', hot); strip(14.3, F, 15.0, F, front, 'dressed', 0.9);
  strip(13.3, F, 13.3, F - 0.75, under, 'dressed', 0.95); strip(13.3, F - 0.75, 13.3, F - 1.6, under, 'frieze', hot); strip(13.3, F - 1.6, 13.3, F - 2.0, under, 'dressed', 0.9); strip(13.3, F - 2.0, 13.3, F - 2.9, under, 'frieze', hot); strip(13.3, F - 2.9, 13.3, BACK, under, 'dressed', 0.95); strip(13.3, BACK, 15.0, BACK, () => [0, 0, -1], 'dressed', 0.6);
  const roll = (r, z, w, d) => sweep(g, times(N + 1, (i) => P(r, i, z)), SQUARE(w, d), { ...D, up: [0, 0, 1], cap: false, T: 3, c: 1.06 }); roll(13.42, F + 0.04, 0.24, 0.26); roll(14.46, F + 0.06, 0.2, 0.3); roll(14.84, F + 0.12, 0.26, 0.5); roll(13.26, F - 1.8, 0.16, 0.22); roll(13.24, BACK + 0.4, 0.22, 0.5);
  // the wall it stood in, down to its last stones. That on the left climbs in ragged steps
  const stone = (x, y, w, h, d, z = -7.6) => g.at({ p: [x, y, z], r: [g.R(-0.03, 0.03), g.R(-0.06, 0.06), g.R(-0.025, 0.025)] }, () => slab(g, [0, 0, 0], [w, h, d], { bevel: 0.12, T: 3, c: g.R(0.72, 0.96) }));
  const edge = (y) => sqrt(max(0, 15.0 ** 2 - (y - SPRING) ** 2)); let y = 12.75, k = 0;
  while (y < 27) { const h = g.R(0.74, 1.0), e = edge(y + h / 2), out = [0.05, 0.35, 0.8, 1.35, 1.75, 1.3, 0.55, 0.25, 0.5, 0.3, 0.55, 0.3, 0.45, 0.6, 0.4][min(14, k)]; if (out > 0.2) { const w = out + 0.5; stone(-e - out + w / 2, y + h / 2, w, h - 0.03, g.R(2.3, 2.9)); } y += h; k++; }
  // on the right it still stands as far as the corner
  y = 12.78; k = 0; while (y < 16.4) { const h = 0.9, e = edge(y + h / 2) + 0.08, r = 16.0, L = r - e, m = k % 2 ? 0.62 : 0.38; stone(e + (L * m) / 2 - 0.12, y + h / 2, L * m + 0.24, h + 0.03, 2.6, -7.5 + g.R(-0.14, 0.14)); stone(e + L * (1 + m) / 2, y + h / 2, L * (1 - m) + 0.02, h + 0.03, 2.6, -7.5 + g.R(-0.14, 0.14)); y += h; k++; } while (y < 27) { const h = g.R(0.8, 1.0), e = edge(y + h / 2), w = g.R(1.2, 1.7); stone(e + w / 2 - 0.1, y + h / 2, w, h - 0.03, 2.4); y += h; }
  grime(g, ([x, q]) => 0.3 * clamp((q - 14) / 9) + (q < 1.3 ? 0.14 : 0)); warm(g, (x, q, z) => clamp(1 - abs(q - 9) / 9) * (z > -7.2 ? 0.35 : 0.2)); for (let i = 0; i < g.c.length; i += 3) { const k = g.p[i + 1] > 12.7 && g.p[i] > 0 && hypot(g.p[i], g.p[i + 1] - SPRING) > 14.98 ? [0.55, 0.72, 1.0] : g.p[i + 1] > 12.7 ? [0.74, 0.74, 0.74] : g.p[i] > 0 ? [0.72, 0.8, 0.94] : [1, 1, 1.05]; for (let j = 0; j < 3; j++) g.c[i + j] *= k[j]; }
}

/* ---------- the flank of it, seen from outside ---------- */
function flank(g) { tone(g, [0.72, 1.02, 1.45], () => {
  const c = 1, cold = { T: 4 }, L = 9.2, yaw = -atan2(-8.9, 2.1), stoneAt = (f) => g.at({ p: [15.55, 0, -6.4], r: [0, yaw, 0] }, f), nrm = [0, 0, 1];
  stoneAt(() => { // x runs back along the wall, +z out of it
    const wall = (y0, y1, z, x0 = 0, x1 = L, hole) => bond(g, { y0, y1, h: 1.0, len: 1.7, wild: 0.04, lo: 0.62, hi: 0.84, spans: hole ?? (() => [[x0, x1]]), at: (x, y) => [[x, y, z], nrm] });
    wall(-1, 11.6, 0); wall(12.5, 16.1, 0); g.box([L / 2, 7.6, -0.7], [L, 18, 1.2], { ...D, bevel: 0, c: 0.5, T: 6 });
    both((s) => { const x = L / 2 + s * (L / 2 - 0.5); g.box([x, 5.6, 0.18], [1.1, 12, 0.5], { ...D, T: 4, bevel: 0.05, c }); g.box([x, 14.3, 0.18], [1.0, 3.6, 0.5], { ...D, T: 4, bevel: 0.05, c }); slab(g, [x, 16.35, 0.2], [1.4, 0.5, 1.0], cold); slab(g, [x, 16.75, 0.2], [1.6, 0.3, 1.2], cold); });
    for (const [y, h, d] of [[11.5, 0.25, 0.7], [12.05, 0.7, 0.45], [12.55, 0.3, 0.95], [16.1, 0.3, 0.6], [16.45, 0.3, 0.85]]) slab(g, [L / 2, y, 0], [L + 0.2, h, d], { cuts: 4, ...cold });
    // three lancets
    times(3, (i) => g.at({ p: [L / 2 - 0.1 + (i - 1) * 1.25, 12.75, 0.06] }, () => { plate(g, [[-0.42, 0], [0.42, 0], ...times(7, (k) => pointed(0.42, 2.0, 0.6)(1 - k / 6).slice(0, 2))].filter((p, k, Q) => !k || hypot(p[0] - Q[k - 1][0], p[1] - Q[k - 1][1]) > 0.03), 0, 0.03, { tile: 'soot', T: 3, bevel: 0, noBack: true, c: 0.5 }); sweep(g, [[-0.5, 0, 0.08], ...times(9, (k) => { const [x, y] = pointed(0.5, 2.0, 0.6)(k / 8); return [x, y, 0.08]; }), [0.5, 0, 0.08]], SQUARE(0.16, 0.2), { ...D, up: [0, 0, 1], cap: false, c, T: 2 }); }));
    // the buttress, and its weathered back
    const B = 2.0, w = 1.4, out = 1.75; bond(g, { y0: 0.2, y1: 6.9, h: 0.85, len: 1.0, wild: 0.04, lo: 0.6, hi: 0.86, spans: () => [[0, out]], at: (u, y) => [[B - w / 2, y, u], [-1, 0, 0]] }); bond(g, { y0: 0.2, y1: 6.6, h: 0.85, len: 1.0, wild: 0.04, lo: 0.66, hi: 0.9, spans: () => [[B - w / 2, B + w / 2]], at: (x, y) => [[x, y, out], nrm] }); g.at({ r: [0, -PI / 2, 0], p: [B, 0, 0] }, () => plate(g, [[0, 0], [out - 0.06, 0], [out - 0.06, 6.7], [0, 8.9]], -w / 2 + 0.04, w / 2 - 0.04, { ...D, T: 4, bevel: 0, c: 0.6 }));
    times(4, (i) => { const t = (i + 0.5) / 4; g.at({ p: [B, 9.05 - t * 2.35, t * (out + 0.2)], r: [0.785, 0, 0] }, () => slab(g, [0, 0, 0], [w + 0.4, 0.3, 0.86], { ...cold, c: 1.25 })); });
    g.at({ p: [B, 0.75, out + 0.12], r: [-0.32, 0, 0] }, () => slab(g, [0, 0, 0], [w, 1.5, 0.4], cold)); slab(g, [B, 0.05, out / 2 + 0.1], [w + 0.6, 0.4, out + 0.9], cold); slab(g, [B, -0.35, out / 2 + 0.1], [w + 0.9, 0.4, out + 1.2], cold); slab(g, [L / 2, -0.3, 0.2], [L + 0.4, 0.5, 1.0], { cuts: 4, ...cold });
    // what it all stands on
    bond(g, { y0: -13, y1: -0.6, h: 0.95, len: 1.2, wild: 0.05, lo: 0.42, hi: 0.66, spans: () => [[-0.5, out + 0.3]], at: (u, y) => [[B - w / 2 - 0.3, y, u], [-1, 0, 0]] }); bond(g, { y0: -13, y1: -0.6, h: 0.95, len: 1.2, wild: 0.05, lo: 0.42, hi: 0.66, spans: () => [[B - w / 2 - 0.3, B + w / 2 + 0.3]], at: (x, y) => [[x, y, out + 0.3], nrm] }); wall(-13, -0.6, 0.15); g.at({ p: [B, -8.4, out + 0.5], r: [-0.42, 0, 0] }, () => slab(g, [0, 0, 0], [w + 0.6, 2.6, 0.7], cold));
  });
  // the shell of the dome, with a rib at either end
  const S = (a, t) => { const r = 16.9 * cos(t) ** 0.9; return [0.4 + sin(a) * r, 16.7 + 12.4 * sin(t), -9.0 - cos(a) * r * 0.8]; }, A0 = 1.5, A1 = -0.95;
  times(9, (i) => times(8, (j) => { const a = [mix(A0, A1, i / 9), mix(A0, A1, (i + 1) / 9)], t = [(j / 8) * 1.52, ((j + 1) / 8) * 1.52], p = [S(a[0], t[0]), S(a[1], t[0]), S(a[1], t[1]), S(a[0], t[1])], n = [p[0][0] + p[2][0], 14, p[0][2] + p[2][2] + 18].map((v) => v / 2), l = hypot(...n); g.quad(p, g.patch('dressed', 2, 2, 3), { n: n.map((v) => v / l), c: g.R(0.8, 0.95) }); }));
  for (const a of [A0, 1.02]) sweep(g, times(13, (j) => S(a, (j / 12) * 1.52)), SQUARE(0.7, 0.7), { ...D, up: [sin(a), 0, -cos(a)], cap: false, c, T: 3 });
  grime(g, ([, y]) => 0.55 * clamp((-1 - y) / 9)); for (let i = 0; i < g.c.length; i++) g.c[i] *= 0.55 + 0.45 * clamp((g.p[i - (i % 3) + 1] - 7) / 4); });
}

/* ---------- brass ---------- */
// The lamp looks along +z and a little up. Its pedestal is 1.3 m high
function lamp(g) {
  slab(g, [0, 0.11, 0], [1.42, 0.22, 1.42], { bevel: 0.04 }); slab(g, [0, 0.27, 0], [1.28, 0.14, 1.28], { bevel: 0.06 }); g.box([0, 0.62, 0], [0.98, 0.6, 0.98], { ...dark, bevel: 0.02 }); both((a) => both((b) => g.box([a * 0.43, 0.62, b * 0.43], [0.22, 0.6, 0.22], { ...D, T: 3, bevel: 0.03 }))); times(4, (i) => g.at({ r: [0, (i * PI) / 2, 0] }, () => { for (const y of [0.38, 0.87]) g.box([0, y, 0.46], [0.86, 0.1, 0.12], { ...D, bevel: 0.03, T: 3 }); })); slab(g, [0, 0.96, 0], [1.2, 0.09, 1.2]); slab(g, [0, 1.07, 0], [1.36, 0.15, 1.36], { bevel: 0.05, c: 1.1 });
  const Y = 1.16, R = 0.6; tone(g, [0.82, 0.86, 0.74], () => g.at({ p: [0, 1.14, 0], s: 0.9 }, () => {
    g.lathe([[0.5, 0], [0.52, 0.05], [0.48, 0.1], [0.34, 0.13], [0.28, 0.19], [0.2, 0.23], [0.17, 0.4], [0, 0.4]], { n: 24, ...brass });
    both((s) => { sweep(g, [[0, 0.36, 0], [s * 0.34, 0.36, 0], [s * 0.7, 0.66, 0], [s * 0.78, 0.8, 0], [s * 0.78, Y + 0.14, 0]], SQUARE(0.12, 0.28), { ...brass, up: [0, 0, 1] }); g.at({ p: [s * 0.66, Y, 0], r: [0, 0, -s * PI / 2] }, () => g.lathe([[0.18, 0], [0.18, 0.22], [0.12, 0.24], [0.12, 0.34], [0.15, 0.36], [0.13, 0.43], [0, 0.45]], { n: 12, ...brass })); });
    // the drum turns on its own axis, its back below
    g.at({ p: [0, Y, 0], r: [PI / 2 - 0.1, 0, 0] }, () => {
      const m = { n: 28, ...brass }; g.lathe([[0, -0.68], [0.15, -0.67], [0.18, -0.62], [0.18, -0.55]], m); g.lathe([[0.18, -0.55], [0.34, -0.55], [0.36, -0.6], [0.42, -0.6], [0.44, -0.55], [0.57, -0.53], [0.62, -0.5], [0.62, -0.42]], m); g.lathe([[0.6, -0.42], [0.68, -0.42], [0.69, -0.38], [0.69, -0.26], [0.67, -0.22], [0.6, -0.22]], m); g.lathe([[0.6, -0.22], [0.6, 0.42]], m); g.lathe([[0.6, 0.42], [0.67, 0.43], [0.68, 0.47], [0.68, 0.57], [0.66, 0.61], [0.63, 0.61], [0.63, 0.74], [0.69, 0.76], [0.69, 0.86], [0.6, 0.87], [0.57, 0.7]], m);
      times(12, (i) => { const a = (i / 12) * TAU; rivet(g, [sin(a) * 0.69, -0.32, cos(a) * 0.69], [sin(a), 0, cos(a)], 0.035); });
    });
    g.at({ p: [0, Y, 0], r: [-0.1, 0, 0] }, () => { g.box([0, R + 0.08, 0.1], [0.36, 0.22, 0.8], { ...brass, bevel: 0.04 }); g.box([0, R + 0.21, 0.1], [0.44, 0.06, 0.88], { ...brass, c: 1.2, bevel: 0.02 }); both((s) => { rod(g, [[s * 0.32, R - 0.08, -0.2], [s * 0.32, R - 0.08, 0.44]], 0.04, 5, brass); g.box([s * 0.6, 0.2, 0.3], [0.1, 0.2, 0.2], { ...brass, bevel: 0.02 }); }); });
  }));
  g.at({ p: [0, 1.14 + Y * 0.9, 0], r: [PI / 2 - 0.1, 0, 0], s: 0.9 }, () => g.lathe([[0.58, 0.7], [0.4, 0.76], [0, 0.8]], { n: 20, tile: 'lens', T: 1, c: [2, 1.9, 1.5] }));
  grime(g, ([, y], n) => (y < 1.1 ? 0.12 : 0.04 + (n[1] < -0.2 ? 0.2 : 0)));
}
// one of the two poles, 11.9 m, on a riveted foot
function pole(g) {
  tone(g, [1.4, 1.16, 0.82], () => { const m = { ...BZ, T: 2.2, c: 1 }; g.lathe([[0.86, 0], [0.86, 0.12], [0.74, 0.2], [0.6, 0.24], [0.5, 0.34], [0.42, 0.8], [0.34, 1.7], [0.33, 1.95], [0.4, 2.0], [0.42, 2.1], [0.36, 2.2], [0.28, 2.3], [0.3, 2.45], [0.2, 2.55]], { n: 16, ...m });
  times(4, (i) => g.at({ r: [0, ((i + 0.5) / 4) * TAU, 0] }, () => { plate(g, [[0.3, 1.75], [0.46, 1.75], [0.62, 1.0], [1.24, 0.16], [1.24, 0], [0.84, 0]], -0.13, 0.13, { ...m, T: 2, bevel: 0.03 }); for (const [x, y] of [[0.52, 1.35], [0.66, 0.84], [0.98, 0.42]]) rivet(g, [x, y, 0.13], [0, 0, 1], 0.045); }));
  g.lathe([[0.2, 2.5], [0.19, 5.6]], { n: 14, ...m }); g.lathe([[0.18, 5.6], [0.17, 9.9]], { n: 14, ...m }); for (const y of [5.7, 9.85]) g.lathe([[0.18, y - 0.4], [0.28, y - 0.36], [0.3, y - 0.26], [0.22, y - 0.2], [0.24, y - 0.05], [0.32, y], [0.32, y + 0.12], [0.24, y + 0.18], [0.22, y + 0.3], [0.29, y + 0.36], [0.27, y + 0.46], [0.17, y + 0.5]], { n: 14, ...m });
  g.lathe([[0.18, 10.3], [0.3, 10.55], [0.32, 10.7], [0.2, 10.78], [0.3, 10.86], [0.27, 10.98], [0.16, 11.3], [0.06, 11.85], [0, 11.95]], { n: 12, ...m }); }); warm(g, () => 0.4);
}
// The gilded door in the fourth niche: an arch of five leaves under a gable that has begun to grow. From the floor to its crown 15.4 m
function door(g) { tone(g, GOLD, () => {
  const half = 2.0, y0 = 11.0, cusp = (t) => { const a = PI - t * PI, k = 0.76 + 0.24 * abs(cos(5 * (a - PI / 2))) ** 0.55; return [cos(a) * 1.72 * k, y0 + sin(a) * 1.95 * k]; }, ogee = (t) => { const s = t < 0.5 ? -1 : 1, q = t < 0.5 ? t * 2 : 2 - t * 2; return [s * half * 1.16 * max(0, 1 - q ** 2.6) ** 0.62, y0 + 0.1 + 3.9 * (0.66 * sin(q * PI / 2) + 0.34 * q ** 5)]; };
  both((s) => { g.box([s * half, 5.5, 0], [0.5, 11, 0.4], { tile: 'handled', T: 1.4, bevel: 0.05 }); g.box([s * (half - 0.32), 5.5, 0.1], [0.12, 11, 0.24], { tile: 'handled', T: 1.4, bevel: 0.03 }); times(7, (i) => { leaf(g, s * half, 1.2 + i * 1.4, PI / 2 - 0.7, 1.1, -1.1, 0.24, 0.05); }); g.box([s * half, 10.95, 0], [0.8, 0.3, 0.6], { tile: 'handled', T: 1.4, bevel: 0.05 }); });
  sweep(g, times(51, (i) => [...cusp(i / 50), 0.06]), SQUARE(0.16, 0.3), { tile: 'handled', T: 1.4, up: [0, 0, 1], cap: false }); const O = times(33, (i) => [...ogee(i / 32), 0.1]); sweep(g, O, SQUARE(0.26, 0.34), { tile: 'handled', T: 1.4, up: [0, 0, 1], cap: false }); sweep(g, O.map(([x, y, z]) => [x * 0.9, y - 0.24, z - 0.06]), SQUARE(0.1, 0.24), { tile: 'handled', T: 1.4, up: [0, 0, 1], cap: false });
  plate(g, [...times(31, (i) => cusp(i / 30)), ...times(21, (i) => ogee(1 - i / 20))], -0.06, 0.02, { tile: 'handled', T: 2, bevel: 0, c: 0.3 });
  both((s) => { leaf(g, s * 0.2, 13.7, PI / 2 - s * 1.2, 2.2, -s * 1.2, 0.2, 0.08); leaf(g, s * 1.5, 12.7, PI / 2 + s * 0.4, 1.9, -s * 1.1, 0.2, 0.07); leaf(g, s * 0.9, 13.5, s > 0 ? 0.5 : PI - 0.5, 1.7, s * 1.0, 0.2, 0.07); leaf(g, s * 1.8, 12.1, s > 0 ? 0.9 : PI - 0.9, 1.5, s * 1.2, 0.2, 0.07); leaf(g, s * 0.5, 14.1, PI / 2 - s * 0.9, 1.3, s * 1.2, 0.2, 0.06); });
  g.at({ p: [0, 14.6, 0.1] }, () => g.lathe([[0.1, -0.7], [0.26, -0.4], [0.12, -0.1], [0.3, 0.2], [0.14, 0.5], [0.06, 0.8], [0, 1.0]], { n: 8, tile: 'handled', T: 1.4 })); }); warm(g, () => 0.1);
}

export const HALLS = [(make) => {
  make('halls', 'hallShadowBay', bay, o); make('halls', 'hallShadowStump', stump, up);
  make('halls', 'hallShadowApse', apse, up); make('halls', 'hallShadowMouth', mouth, up); make('halls', 'hallShadowFlank', flank, up);
  make('halls', 'hallShadowLamp', lamp, { ...o, reach: 0.6 }); make('halls', 'hallShadowPole', pole, { ...o, reach: 0.6 }); make('halls', 'hallShadowDoor', door, { ...o, reach: 0.6 });
}];
