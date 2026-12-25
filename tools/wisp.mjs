// The Lumen Wisp: a flame kept in an armillary sphere, and six wings to bring it to you. Writes js/mesh/wisp.js
// It follows concept-art/mobs/turnarounds/turnaround_01_lumen_wisp.jpg. Everything in it is thin, so all of it is laid out by hand.
// Rigid pieces, because a crowd of these is drawn instanced (js/swarm.js): the cage, the rings that turn inside it, a side of wings.
import { sculpt } from './sculpt.mjs';
import { Raw, mix, shade, add, sub, unit, cross, sin, cos, PI, abs, min, TAU } from './raw.mjs';

const PORC = [0xb9aea0, 0xfffcf6],
  // darker than it will look: the metal of js/gfx.js brings its own light
  GOLD = [0x47331a, 0xab8344],
  IRON = [0x100f11, 0x37363a];
const gold = (u, q) => mix(...GOLD, 0.55 + 0.45 * q[1]);
// a wire hoop round `c`, facing along `d`
const wire = (R, c, d, r, w, n) => {
  const D = unit(d),
    s = unit(cross(D, abs(D[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])),
    f = cross(D, s);
  return R.tube(Array.from({ length: n }, (_, i) => add(add(c, s, cos((i / n) * TAU) * r), f, sin((i / n) * TAU) * r)), w, 3, gold, 0, true);
};
// the plane of a ring: lying flat, then tipped towards you, rolled, and turned
const plane = (tip, roll, turn = 0) => (a, r, h) => {
  const p = [sin(a) * r, h, cos(a) * r],
    q = [p[0], p[1] * cos(tip) - p[2] * sin(tip), p[1] * sin(tip) + p[2] * cos(tip)],
    k = [q[0] * cos(roll) - q[1] * sin(roll), q[0] * sin(roll) + q[1] * cos(roll), q[2]];
  return [k[0] * cos(turn) + k[2] * sin(turn), k[1], -k[0] * sin(turn) + k[2] * cos(turn)];
};
const spike = (R, a, b, w) => R.ray(a, b, w, w, [abs(sub(b, a)[0]) > 0.02 ? 0 : 1, 0, 1], ...GOLD, 0, 0.28);

const cage = new Raw(),
  spin = new Raw();
cage.metal = spin.metal = 1;
const band = (i, face, k) => mix(...GOLD, face ? 0.42 + 0.2 * k : 0.85),
  UP = plane(PI / 2, 0, 0.75), // stands upright
  LEFT = plane(0.42, 0.34),
  RIGHT = plane(0.42, -0.34);
cage.hoop(UP, 0.475, 0.555, 0.026, 34, band, 0, { reps: 14, bevel: 0 });
cage.hoop(LEFT, 0.46, 0.535, 0.026, 34, band, 0, { reps: 14, bevel: 0 });
cage.hoop(RIGHT, 0.475, 0.55, 0.026, 34, band, 0, { reps: 14, bevel: 0 });
// black iron where they cross, with a rivet through it
const clasp = (F, a, r) => {
  const o = F(a, r, 0),
    X = unit(sub(F(a + 0.05, r, 0), F(a - 0.05, r, 0))),
    Y = unit(sub(F(a, r, 0.05), F(a, r, -0.05))),
    Z = unit(sub(F(a, r + 0.05, 0), F(a, r - 0.05, 0)));
  cage.block(o, X.map((v) => v * 0.038), Y.map((v) => v * 0.033), Z.map((v) => v * 0.046), ...IRON);
  cage.ray(add(o, Z, 0.045), add(o, Z, 0.068), 0.018, 0.018, X, IRON[1], 0x8a8a90, 0, 0.2);
  return o;
};
for (const a of [0.62, PI - 0.62, PI + 0.62, -0.62]) {
  const o = clasp(UP, a, 0.515);
  if (cos(a) > 0) spike(cage, o, UP(a, 0.66, 0), 0.02);
}
for (const [F, a, l, what] of [
  [LEFT, 0.5, 0.3, 'compass'],
  [LEFT, PI + 0.7, 0.16, 'drop'],
  [RIGHT, -0.62, 0.3, 'drop'],
  [RIGHT, 0.95, 0.24, 'spear'],
]) {
  const o = clasp(F, a, 0.505),
    e = [o[0], o[1] - l, o[2]];
  cage.links(add(o, [0, -0.04, 0]), e, 0, 0.012, ...IRON, 0, 0.05);
  if (what === 'compass') {
    const c = add(e, [0, -0.06, 0]);
    wire(cage, c, [0.25, 0, 1], 0.056, 0.011, 10);
    cage.ray(add(c, [-0.085, 0, 0.02]), add(c, [0.085, 0, -0.02]), 0.012, 0.012, [0, 1, 0], ...GOLD, 0, 0.5);
    spike(cage, add(c, [0, 0.06, 0]), add(c, [0, -0.17, 0]), 0.02);
  } else spike(cage, e, add(e, [0, what === 'spear' ? -0.2 : -0.13, 0]), 0.03);
}
// the scrolled foot under it all
const foot = [0, -0.54, 0];
for (const s of [-1, 1])
  for (const [r, y, w] of [
    [0.062, -0.03, 0.02],
    [0.036, -0.11, 0.014],
  ])
    cage.tube(
      Array.from({ length: 6 }, (_, i) => {
        const a = PI * 0.95 - i * 1.05,
          k = r * (1 - i * 0.12);
        return add(foot, [s * (r * 1.05 + cos(a) * k), y + sin(a) * k, 0]);
      }),
      [w, w * 0.95, w * 0.85, w * 0.7, w * 0.6, w * 0.9],
      3,
      gold,
    );
cage.ray(add(foot, [0, 0.03, 0]), add(foot, [0, -0.15, 0]), 0.028, 0.028, [1, 0, 0], ...GOLD, 0, 0.3);
spike(cage, add(foot, [0, -0.14, 0]), add(foot, [0, -0.3, 0]), 0.034);
// inside: thin rings, each with a bead on it
for (const [d, r, w, a] of [
  [[1, 0.1, 0.25], 0.42, 0.013, 1.2],
  [[0.25, 0.2, 1], 0.385, 0.012, 2.6],
  [[0.3, 1, -0.35], 0.35, 0.011, 4.4],
]) {
  wire(spin, [0, 0, 0], d, r, w, 22);
  const D = unit(d),
    s = unit(cross(D, abs(D[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])),
    c = add([0, 0, 0], add(s.map((v) => v * cos(a)), cross(D, s), sin(a)), r);
  spin.ray(add(c, D, -0.034), add(c, D, 0.034), 0.03, 0.03, s, GOLD[1], 0xe0b060, 0, 0.5);
}

/* ---------- the wings: porcelain feathers that broke, mended with gold ---------- */
const quill = (tone = 1) => (u, v) => shade(mix(...PORC, 0.3 + u * 1.1), tone * (v === 0 ? 1.05 : 0.86));
const side = (s) => {
  const W = new Raw();
  for (const [base, phi, S, back] of [
    [[0.5, 0.06, -0.02], 0.52, 1, 0.16], // the great pair
    [[0.24, 0.45, -0.16], 1.14, 0.68, 0.3], // rises behind the crown
    [[0.44, -0.24, -0.02], -0.3, 0.76, 0.12], // hangs below
  ]) {
    const low = phi < 0 ? 0.2 : 0,
      out = (x, y, z) => [s * (base[0] + (x * cos(phi) - y * sin(phi)) * S), base[1] + (x * sin(phi) + y * cos(phi)) * S, base[2] - x * back * S + z * S],
      edge = (t) => [0.4 * t, 0.17 * sin(min(1, t * 1.05) * PI * 0.72)];
    W.plumage({
      out,
      edge,
      bones: [0],
      flip: -s,
      arm: { r: [0.05, 0.058, 0.042, 0.014], k: 5, col: (u, q) => mix(...PORC, 0.6 + q[1]) },
      rows: [
        { n: 7, from: 1, to: 0.62, a0: 0.5 - low, a1: -0.8, len: (q) => 0.7 - 0.27 * q, w: 0.052, z: -0.012, front: quill(), seg: 3, bend: 0.1 },
        { n: 4, from: 0.54, to: 0.06, a0: -0.86, a1: -1.42, len: (q) => 0.38 - 0.1 * q, w: 0.07, z: -0.03, front: quill(0.95), seg: 2 },
        { n: 5, from: 0.98, to: 0.14, a0: -0.02 - low, a1: -1.25, len: (q) => 0.29 - 0.08 * q, w: 0.056, z: 0.02, front: quill(), seg: 2, back: 0 },
        { n: 4, from: 0.8, to: 0.1, a0: -0.25 - low, a1: -1.2, len: 0.16, w: 0.05, z: 0.042, front: quill(1.03), seg: 2, back: 0 },
      ],
    });
    for (const pts of [
      [[0.06, 0.1], [0.15, 0.04], [0.13, -0.06], [0.21, -0.15]],
      [[0.36, 0.13], [0.44, 0.05], [0.42, -0.05]],
      [[0.6, 0.23], [0.68, 0.17], [0.76, 0.2]],
    ])
      W.seam(pts.map(([x, y]) => out(x, y, 0.05 - x * 0.07)), 0.0062, 0xe09a34);
  }
  return W;
};
sculpt('wisp', { cage: [cage], spin: [spin], right: [side(1)], left: [side(-1)] });
