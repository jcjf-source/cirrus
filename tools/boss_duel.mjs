// Sculpts the champion who knelt, after concept-art/bosses/turnaround_sorrel_cracked_champion.png. Every plate is measured off the
// turnaround, in the pose he is drawn in, so the painting can be laid straight over him from the front, the side and the back
// (tools/sorrel.py cuts it out; run that first). His bones, and where the painting lies on the sheet, are in js/duelrig.js.
import fs from 'fs';
import { build, meshPart, pack, save, sphere, ell, cap, cyl, poly, field, place, solid, eval1 } from './sculpt.mjs';
import { Raw } from './raw.mjs';
import { BONES as B, FRAMES, SIZE, K, FLOOR, MID, PLUME, onSheet } from '../js/duelrig.js';
const { max, min, abs, hypot, sin, cos, atan2, PI, exp, floor } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)),
  mix = (a, b, t) => a + (b - a) * t,
  step = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  },
  tri = (v) => abs(2 * (v - floor(v + 0.5))),
  bump = (v, w) => exp(-((v / w) ** 2));
const only = (b) => () => ({ [B[b]]: 1 });
const two = (a, b, t) => ({ [B[a]]: 1 - t, [B[b]]: t });
const SIDES = [-1, 1],
  LR = (s) => (s < 0 ? 'R' : 'L');

// what a thing is where the painter could not see it
const STEEL = { color: [0x9a9184, 0xb9b0a2], metal: 1 },
  GOLD = { color: [0x7d5f34, 0xb08a4e], metal: 1 },
  DARK = { color: [0x1c1b1e, 0x343236] },
  MAIL = { color: [0x2a282a, 0x55514e], metal: 0.5 },
  LEATHER = { color: [0x3a211b, 0x5e382c] },
  SKIN = [0xcf9c84, 0xf0cdb4],
  HAIR = [0x6b3a26, 0xb0724e];
// from which sides the painting is laid on: front, side, back, and which picture of his side (0 as painted, 0.5 without his hand, 1 the plume)
const ALL = [1, 1, 1, 0],
  FB = [1, 0.7, 1, 0.5],
  HIP = [1, 0.8, 1, 0.5];

/* ---------- tools ---------- */
const curve = (P, R, o = {}) => {
  const N = o.n ?? 8,
    f = o.flat, // [direction, how much thinner that way]
    Q = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      [a, b, c] = [(1 - t) ** 2, 2 * t * (1 - t), t * t];
    Q.push([0, 1, 2].map((k) => a * P[0][k] + b * P[1][k] + c * P[2][k]).concat(t));
  }
  return field(
    (x, y, z) => {
      let d = 9;
      for (let i = 0; i < N; i++) {
        const A = Q[i],
          C = Q[i + 1],
          ex = C[0] - A[0],
          ey = C[1] - A[1],
          ez = C[2] - A[2],
          u = clamp(((x - A[0]) * ex + (y - A[1]) * ey + (z - A[2]) * ez) / (ex * ex + ey * ey + ez * ez)),
          t = A[3] + (C[3] - A[3]) * u;
        let X = x - A[0] - ex * u,
          Y = y - A[1] - ey * u,
          Z = z - A[2] - ez * u,
          th = 1;
        if (f) {
          const s = X * f[0] + Y * f[1] + Z * f[2];
          X += f[0] * s * (f[3] - 1);
          Y += f[1] * s * (f[3] - 1);
          Z += f[2] * s * (f[3] - 1);
          th = 0.55;
        }
        d = min(d, (hypot(X, Y, Z) - R(t)) * th);
      }
      return d;
    },
    o.range ?? [min(...Q.map((q) => q[1])), max(...Q.map((q) => q[1]))],
    o,
  );
};
const leaf = (r) => (t) => r * (0.12 + 0.95 * sin(PI * min(1, t * 0.92 + 0.08)) ** 0.8) * (1 - t ** 6);
const cut = (f, g, o, range) => field((x, y, z) => max(f(x, y, z), g(x, y, z)), range, o);
const at = (o) => ({ o, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] });
// A shape read off the turnaround: rows of [height, how far out its middle is, half its width, back, front]. q is |x|, so one row does for
// both sides. fat: how square it is
const loft = (rows, { grow = 0, fat = 2, keel = 0, kw = 0.05 } = {}) => {
  const R = [...rows].sort((a, b) => a[0] - b[0]),
    row = (y) => {
      if (y <= R[0][0]) return R[0];
      for (let i = 1; i < R.length; i++)
        if (y < R[i][0]) {
          const t = (y - R[i - 1][0]) / (R[i][0] - R[i - 1][0]);
          return R[i].map((v, k) => mix(R[i - 1][k], v, t));
        }
      return R.at(-1);
    };
  return (q, y, z) => {
    const u = row(y - 0.018),
      v = row(y + 0.018),
      xc = (u[1] + v[1]) / 2,
      hw = (u[2] + v[2]) / 2 + grow,
      z0 = (u[3] + v[3]) / 2 - grow,
      z1 = (u[4] + v[4]) / 2 + grow + keel * max(0, 1 - abs(q - xc) / kw),
      a = (q - xc) / hw,
      hd = (z1 - z0) / 2,
      b = (z - (z0 + z1) / 2) / hd,
      k = fat === 2 ? hypot(a, b) : (abs(a) ** fat + abs(b) ** fat) ** (1 / fat),
      g = hypot(a / hw, b / hd);
    return g < 1e-6 ? -min(hw, hd) : ((k * (k - 1)) / g) * 0.92;
  };
};
// a plate of that shape, cut off where edge > 0, with a raised border
const plate =
  (d, edge, { th = 0.02, rim = 0.007, wide = 0.014 } = {}) =>
  (q, y, z) => {
    const e = edge(q, y, z);
    return max(abs(d(q, y, z) + th / 2) - th / 2 - rim * step(-wide - 0.004, -wide + 0.002, e), e);
  };
const topmost = (...v) => max(...v);
// both sides of him at once, or one of them
const pair = (f, range, o) => field((x, y, z) => f(abs(x), y, z), range, o),
  one = (s, f, range, o) => field((x, y, z) => f(x * s, y, z), range, o);
// how far round from the front: 0 straight ahead, 1 at his side, 2 behind
const round = (x, z) => abs(atan2(x, z)) / (PI / 2);
const thorn = (a, b, r, o) => cap(a, b, r, 0.002, o);

/* ---------- helm ---------- */
const HY = FRAMES[B.head].o[1],
  inHead = (p) => place(at([0, HY, 0.02]), p),
  HC = [0, 3.04, 0.03];
const prow = (q, y, z) => (z - 0.297 + abs(2.972 - y) * 0.35 + 1.08 * q + 2.6 * q * q) * 0.62;
const dome = ell(0.16, 0.19, 0.187, { p: [0, 3.105, 0.012] }).dist,
  skirtOf = loft([[3.12, 0, 0.16, -0.175, 0.198], [3.0, 0, 0.157, -0.168, 0.16], [2.96, 0, 0.158, -0.168, 0.09], [2.925, 0, 0.168, -0.195, 0.07], [2.9, 0, 0.178, -0.215, 0.07]]), // prettier-ignore
  skull = (x, y, z) => min(dome(x, y, z), max(skirtOf(abs(x), y, z), y - 3.11, 2.903 - y));
const browTop = (q) => 3.215 - 0.12 * (q / 0.165) ** 0.62,
  browLow = (q) => 3.008 + 0.28 * q,
  visTop = (q) => 2.974 + 0.42 * q,
  visLow = (q) => 2.76 + 0.78 * q;
// where the gilding of his face came apart
const RENT = [[0.078, 3.12], [0.068, 3.04], [0.071, 2.99], [0.06, 2.955], [0.05, 2.915], [0.055, 2.88], [0.036, 2.84], [0.028, 2.8], [0.04, 2.74]], // prettier-ignore
  rent = (x, y) => {
    let d = 1;
    for (let i = 1; i < RENT.length; i++) {
      const [ax, ay] = RENT[i - 1],
        [ex, ey] = [RENT[i][0] - ax, RENT[i][1] - ay],
        u = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey));
      d = min(d, hypot(x - ax - ex * u, y - ay - ey * u) - [0.004, 0.012, 0.016, 0.015, 0.014, 0.012, 0.01, 0.007][i - 1]);
    }
    return d;
  };
const crest = (x, y, z) => (dome(x, y, z) - 0.03 + 0.9 * abs(x)) * 0.75;
const helmet = [
  {
    cell: 0.0088, tris: 1500, span: 0.34, center: HC, skin: only('helm'), view: ALL, wear: 0.2,
    prims: [
      field(skull, [2.9, 3.3], STEEL),
      field((x, y, z) => max(crest(x, y, z), z > 0 ? 3.19 - y : 2.95 - y), [2.9, 3.3], { ...STEEL, k: 0.006 }),
      // the nape's rolled edge
      field((x, y, z) => max(abs(skirtOf(abs(x), y, z) - 0.002) - 0.007, abs(y - 2.91) - 0.008, z - 0.04), [2.9, 2.92], GOLD),
    ],
  },
  // the dark behind the slit; the painter's embers lie in it
  { cell: 0.012, tris: 160, span: 0.26, center: HC, skin: only('helm'), view: [1, 0, 0, 0], line: false, ao: 0,
    prims: [field((x, y, z) => max(prow(abs(x), y, z) + 0.024, abs(x) - 0.13, visLow(abs(x)) + 0.03 - y, y - 3.07, -z), [2.9, 3.1], DARK)] },
  {
    cell: 0.0082, tris: 900, span: 0.32, center: [0, 2.94, 0.15], skin: only('helm'), view: ALL, wear: 0.3,
    prims: [
      // the visor: a prow, with four slots on the side that is whole and a rent down the other
      field((x, y, z) => {
        const q = abs(x);
        const e = max(y - visTop(q), visLow(q) - y, q - 0.15, 0.05 - z) * 0.8,
          d = prow(q, y, z),
          slot = x < 0 ? [0.04, 0.066, 0.092, 0.118].reduce((m, c, i) => min(m, max(abs(q - c) - 0.0055, abs(y - 2.905 - 0.24 * q) - 0.058)), 1) : rent(x, y);
        return max(max(d, -d - 0.024) - 0.004 * step(-0.016, -0.008, e), e, 0.009 - slot > 0 ? min(0.012 + d * 1, 0.0055 - slot) : -1);
      }, [2.76, 3.04], STEEL),
    ],
  },
  {
    cell: 0.0082, tris: 640, span: 0.3, center: [0, 3.1, 0.13], skin: only('helm'), view: ALL, wear: 0.3,
    prims: [
      // the brow, that comes to a point
      field((x, y, z) => {
        const q = abs(x);
        const e = max(y - browTop(q), browLow(q) - y, 0.012 - z, q - 0.172) * 0.75,
          d = prow(q, y, z) - 0.004;
        return max(max(d, -d - 0.03) - 0.005 * step(-0.015, -0.007, e), e, x > 0 ? 0.002 - rent(x, y) : -1);
      }, [3.0, 3.2], STEEL),
      // what it all turns on, and the arm that reaches forward from there
      cyl(0.04, 0.034, 0.03, 0.006, { p: [0.163, 3.073, 0.008], r: [0, 0, -PI / 2], ...GOLD, mirror: true }),
      cap([0.163, 3.07, 0.012], [0.143, 3.015, 0.075], 0.026, 0.02, { ...STEEL, k: 0.01, mirror: true }),
      sphere(0.017, { p: [0.18, 3.073, 0.008], ...GOLD, mirror: true }),
    ],
  },
  {
    cell: 0.0085, tris: 620, span: 0.34, center: [0, 3.17, 0], skin: only('helm'), view: ALL, line: false,
    prims: [
      // where the plume is tied
      cyl(0.045, 0.034, 0.075, 0.006, { p: [0, 3.285, -0.05], r: [-0.12, 0, 0], ...STEEL }),
      cyl(0.04, 0.04, 0.014, 0.005, { p: [0, 3.322, -0.055], r: [-0.12, 0, 0], ...GOLD }),
      // thorns: two on the side that is still white, four on the other
      thorn([-0.145, 3.145, 0.03], [-0.187, 3.187, 0.03], 0.017, STEEL),
      thorn([-0.078, 3.24, 0.04], [-0.1, 3.262, 0.04], 0.014, STEEL),
      thorn([-0.095, 3.225, 0.03], [-0.108, 3.268, 0.03], 0.013, STEEL),
      thorn([0.1, 3.215, 0.03], [0.124, 3.268, 0.03], 0.016, DARK),
      thorn([0.142, 3.155, 0.03], [0.182, 3.203, 0.03], 0.017, DARK),
      thorn([0.15, 3.12, -0.02], [0.194, 3.137, -0.02], 0.014, DARK),
      thorn([0.142, 2.99, 0.07], [0.19, 2.993, 0.06], 0.013, DARK),
    ],
  },
];
/* the plume: horsehair, dyed, tied tight and thrown back */
const plume = () => {
  const m = new Raw(false),
    C = [[0, 3.3, -0.05], [0, 3.42, -0.08], [0, 3.45, -0.2], [0, 3.36, -0.32], [0, 3.2, -0.365], [0, 3.03, -0.395], [0, 2.87, -0.45], [0, 2.72, -0.49], [0, 2.57, -0.52]], // prettier-ignore
    on = (t) => {
      const i = min(C.length - 2, (t * (C.length - 1)) | 0),
        f = t * (C.length - 1) - i,
        P = [C[max(0, i - 1)], C[i], C[i + 1], C[min(C.length - 1, i + 2)]];
      return [0, 1, 2].map((k) => 0.5 * (2 * P[1][k] + (P[2][k] - P[0][k]) * f + (2 * P[0][k] - 5 * P[1][k] + 4 * P[2][k] - P[3][k]) * f * f + (3 * P[1][k] - P[0][k] - 3 * P[2][k] + P[3][k]) * f ** 3));
    };
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647,
    N = 74;
  for (let i = 0; i < N; i++) {
    const a = i * 2.39996,
      r = Math.sqrt((i + 0.5) / N),
      loose = r > 0.8 ? 1 : 0,
      end = (loose ? 0.45 : 0.72) + 0.28 * rnd(),
      out = 0.07 * rnd() * (loose + 0.3),
      wob = rnd() * 6,
      n = 13,
      P = [],
      R = [];
    for (let j = 0; j <= n; j++) {
      const t = (j / n) * end,
        [, y, z] = on(t),
        [, y1, z1] = on(min(1, t + 0.02)),
        [, y0, z0] = on(max(0, t - 0.02)),
        l = hypot(y1 - y0, z1 - z0) || 1,
        // across the bundle: away from its inside
        ny = (z0 - z1) / l,
        nz = (y1 - y0) / l,
        w = 0.022 + 0.075 * step(0, 0.35, t) - 0.045 * step(0.5, 1, t),
        flick = out * (j / n) ** 3 * 2.2,
        k = cos(a) * r * w + (cos(a) > 0 ? flick : -flick * 0.6) + 0.012 * sin(t * 13 + wob) * t;
      P.push([sin(a) * r * (0.02 + 1.15 * (w - 0.022)) + 0.014 * sin(t * 9 + wob * 2) * t + sin(a) * flick * 0.6, y + ny * k, z + nz * k]);
      R.push((0.021 - 0.009 * loose) * (0.5 + 0.9 * step(0, 0.2, j / n)) * (1 - (j / n) ** 2.4) + 0.0012);
    }
    const shade = 0.55 + 0.5 * r;
    m.tube(P, R, 4, (t) => [0.42, 0.13, 0.035].map((v) => v * (i % 3 ? 1 : 0.62) * shade * (1.15 - 0.5 * t)), (t) => {
      const q = min(1.999, t * end * 2.3);
      return q < 1 ? [[B.plume, 1 - q * q], [B.plume2, q * q]] : [[B.plume2, 2 - q], [B.plume3, q - 1]];
    });
  }
  return m.mesh;
};

/* ---------- body ---------- */
const trunk = [[2.72, 0, 0.22, -0.15, 0.14], [2.6, 0, 0.32, -0.205, 0.25], [2.5, 0, 0.332, -0.215, 0.295], [2.39, 0, 0.338, -0.22, 0.322], [2.27, 0, 0.338, -0.21, 0.326], [2.15, 0, 0.316, -0.19, 0.31], [2.06, 0, 0.285, -0.17, 0.285], [1.94, 0, 0.285, -0.17, 0.285]], // prettier-ignore
  chestD = loft(trunk, { fat: 2.25, keel: 0.018, kw: 0.12 }),
  underD = loft(trunk, { grow: -0.028, fat: 2.25 });
const chestSkin = (x, y) => two('hips', 'torso', step(1.92, 2.12, y)),
  neckSkin = (x, y) => two('torso', 'head', step(2.72, 2.95, y));
const armhole = (q, y, z) => 1 - hypot((q - 0.43) / 0.155, (y - 2.5) / 0.21, z / 0.5); // > 0 is gone
// behind, the plate ends in an arch and there is black hide under it
const backLow = (q) => 2.27 - 0.13 * (q / 0.3) ** 1.6 - 0.05 * max(0, 1 - q / 0.04);
const TC = [0, 2.35, 0.05];
const torso = [
  { cell: 0.017, tris: 420, span: 0.55, center: [0, 2.3, 0.03], skin: chestSkin, view: FB, prims: [pair((q, y, z) => max(underD(q, y, z), y - 2.72, 1.86 - y), [1.9, 2.7], MAIL), cap([0, 2.6, -0.02], [0, 2.95, 0.0], 0.13, 0.112, { ...MAIL, k: 0.05 })] },
  {
    cell: 0.0125, tris: 2000, span: 0.5, center: TC, skin: chestSkin, view: FB, wear: 0.2,
    prims: [
      pair((q, y, z) => {
        const e = max(armhole(q, y, z) * 0.14, y - 2.68, 1.95 - y, z < -0.02 ? backLow(q) - y : -1);
        return max(chestD(q, y, z) - 0.006 * step(-0.02, -0.01, e), -chestD(q, y, z) - 0.05, e);
      }, [1.95, 2.7], STEEL),
      pair((q, y, z) => max(chestD(q, y, z) + 0.016, -chestD(q, y, z) - 0.04, 1.95 - y, y - 2.3, z), [1.95, 2.3], DARK),
      // the spine of gold leaves
      pair((q, y, z) => max(abs(chestD(q, y, z)) - 0.013, q - 0.022 - 0.02 * step(2.42, 2.6, y) - 0.008 * tri(y * 15), y - 2.62, 2.25 - y, z), [2.2, 2.6], GOLD),
    ],
  },
  {
    // gorget: a collar, and under it a plate that comes to a point front and back
    cell: 0.0115, tris: 900, span: 0.4, center: [0, 2.7, 0.05], skin: (x, y) => two('torso', 'head', 0.25 * step(2.7, 2.85, y)), view: FB, wear: 0.2,
    prims: [
      pair(plate(loft([[2.88, 0, 0.166, -0.15, 0.155], [2.72, 0, 0.178, -0.165, 0.212], [2.66, 0, 0.2, -0.18, 0.23]]), (q, y, z) => max(y - 2.865 + 0.115 * step(-0.02, 0.17, z), 2.68 - y), { th: 0.022 }), [2.68, 2.86], STEEL),
      pair(plate(loft([[2.76, 0, 0.15, -0.15, 0.19], [2.7, 0, 0.215, -0.185, 0.235], [2.62, 0, 0.3, -0.215, 0.282], [2.52, 0, 0.36, -0.235, 0.322]], { keel: 0.012 }), (q, y, z) => max(y - 2.755, (z > 0 ? 2.545 : 2.625) + 0.45 * q - y, q - 0.29) * 0.9, { th: 0.022 }), [2.54, 2.75], STEEL),
    ],
  },
];
const hipRows = [[2.0, 0, 0.298, -0.185, 0.297], [1.93, 0, 0.318, -0.215, 0.306], [1.86, 0, 0.345, -0.245, 0.32], [1.76, 0, 0.365, -0.26, 0.33]], // prettier-ignore
  mailRows = [[1.92, 0, 0.3, -0.2, 0.27], [1.6, 0, 0.335, -0.243, 0.293], [1.28, 0, 0.345, -0.25, 0.308]]; // prettier-ignore
const mailD = loft(mailRows);
const mailLow = (q) => 1.425 - 0.115 * (1 - tri(q / 0.106 + 0.0)) * (1 - 0.9 * q) + 0.1 * q * q;
const HC2 = [0, 1.75, 0.03];
const waist = [
  {
    cell: 0.0125, tris: 760, span: 0.42, center: [0, 1.9, 0.05], skin: only('hips'), view: FB, wear: 0.2,
    prims: [
      pair(plate(loft(hipRows, { keel: 0.012 }), (q, y, z) => max(y - 2.0, mix(1.782 + 0.36 * q, 1.793 + 0.06 * max(0, 1 - (q / 0.112) ** 2) + 0.25 * max(0, q - 0.15), step(-0.05, 0.05, z)) - y)), [1.78, 2.0], STEEL),
    ],
  },
  {
    cell: 0.0115, tris: 620, span: 0.42, center: [0, 1.98, 0.05], skin: (x, y) => two('hips', 'torso', 0.35), view: FB, line: false,
    prims: [
      field((x, y, z) => max(abs(chestD(abs(x), y, z) - 0.012) - 0.017, abs(y - 2.0 + 0.09 * step(-0.1, 0.3, z) * step(0.3, 0, abs(x + 0.02)) * 0.5) - 0.036), [1.93, 2.05], LEATHER),
    ],
  },
  {
    // the buckle, and the long end of the belt
    cell: 0.0085, tris: 420, span: 0.36, center: [0.06, 1.77, 0.33], skin: (x, y) => two('hips', 'front', step(1.92, 1.7, y)), view: [1, 0, 0, 0], line: false,
    prims: [
      field((x, y, z) => max(abs(max(abs(x + 0.02), abs(y - 1.952) * 1.05) - 0.043) - 0.009, abs(z - 0.327) - 0.012), [1.9, 2], GOLD),
      field((x, y, z) => max(abs(x - 0.118) - 0.03 - 0.0 * y, abs(z - 0.334 - 0.02 * (1.9 - y)) - 0.009, y - 1.99, 1.5 + 0.9 * abs(x - 0.118) - y), [1.5, 2], LEATHER),
      field((x, y, z) => max(abs(y - 1.955) - 0.036, abs(x - 0.118) - 0.036, abs(z - 0.325) - 0.02), [1.9, 2], LEATHER),
    ],
  },
  {
    // mail to the thigh, in points
    cell: 0.0135, tris: 900, span: 0.62, center: [0, 1.6, 0.03], view: FB, line: false,
    skin: (x, y, z) => {
      const h = step(1.86, 1.62, y),
        f = step(-0.12, 0.12, z);
      return { [B.hips]: 1 - h, [B.front]: h * f, [B.back]: h * (1 - f) };
    },
    prims: [pair((q, y, z) => max(abs(mailD(q, y, z)) - 0.009, y - 1.9, (mailLow(q) - y) * 0.45), [1.3, 1.9], MAIL)],
  },
];
/* four lames over each hip */
const LAMES = [
  { r: [[1.93, 0, 0.345, -0.2, 0.31], [1.7, 0, 0.402, -0.195, 0.325]], top: 1.93, low: 1.7, f: 0.137, b: 0.21 },
  { r: [[1.76, 0, 0.378, -0.185, 0.312], [1.615, 0, 0.432, -0.172, 0.318]], top: 1.76, low: 1.618, f: 0.19, b: 0.25 },
  { r: [[1.66, 0, 0.402, -0.165, 0.3], [1.49, 0, 0.447, -0.155, 0.304]], top: 1.66, low: 1.492, f: 0.225, b: 0.285 },
  { r: [[1.54, 0, 0.418, -0.145, 0.285], [1.3, 0, 0.466, -0.13, 0.29]], top: 1.54, low: 1.32, f: 0.25, b: 0.325, point: 0.55 },
]; // prettier-ignore
const LAME1 = loft(LAMES[0].r, { fat: 2.2 });
const tassets = SIDES.flatMap((s) =>
  LAMES.map((l, i) => ({
    cell: 0.0115, tris: i > 2 ? 400 : 330, span: 0.42, center: [s * 0.3, (l.top + l.low) / 2, 0.07], view: HIP, wear: 0.25,
    skin: () => two('hips', 'sk' + LR(s), [0.35, 0.7, 0.9, 1][i]),
    prims: [
      one(s, plate(loft(l.r, { fat: 2.2 }), (q, y, z) => max(y - l.top, l.low + (l.point ?? 0) * abs(z - 0.09) - y, mix(l.b, l.f, step(-0.1, 0.2, z)) - q) * 0.92, { th: 0.018, rim: 0.006 }), [l.low, l.top], STEEL),
      ...(i ? [sphere(0.011, { p: [s * (l.f + 0.03), l.low + 0.07, 0.27 - i * 0.012], ...GOLD })] : [
        // the strap it hangs by
        field((x, y, z) => max(abs(LAME1(x * s, y, z) - 0.008) - 0.011, abs(x * s - 0.19 - 0.02 * (1.85 - y)) - 0.026, abs(y - 1.835) - 0.075 + 0.8 * max(0, abs(x * s - 0.192) - 0.005) * (y < 1.83 ? 1 : 0), -z), [1.76, 1.9], LEATHER),
      ]),
    ],
  })),
);

/* ---------- legs ---------- */
const thighRows = [[1.62, 0.19, 0.175, -0.17, 0.2], [1.28, 0.22, 0.146, -0.15, 0.2], [1.1, 0.24, 0.13, -0.146, 0.187], [0.93, 0.256, 0.12, -0.152, 0.15], [0.78, 0.264, 0.115, -0.15, 0.1]], // prettier-ignore
  greaveRows = [[0.84, 0.262, 0.126, -0.146, 0.12], [0.69, 0.267, 0.131, -0.203, 0.1], [0.55, 0.279, 0.11, -0.192, 0.088], [0.42, 0.288, 0.094, -0.163, 0.062], [0.3, 0.294, 0.089, -0.168, 0.058], [0.225, 0.3, 0.098, -0.188, 0.076], [0.15, 0.309, 0.12, -0.21, 0.1]], // prettier-ignore
  kneeRows = [[1.1, 0.24, 0.134, -0.146, 0.2], [1.02, 0.248, 0.138, -0.14, 0.217], [0.935, 0.256, 0.14, -0.14, 0.24], [0.86, 0.26, 0.134, -0.13, 0.2], [0.77, 0.263, 0.128, -0.14, 0.142]]; // prettier-ignore
const thighD = loft(thighRows),
  shinD = loft(greaveRows, { keel: 0.012, kw: 0.06 }),
  bootD = loft([[0.32, 0.292, 0.076, -0.15, 0.045], [0.12, 0.3, 0.082, -0.16, 0.06]]);
const legFrame = (s) => [FRAMES[B['th' + LR(s)]].o, FRAMES[B['sn' + LR(s)]].o, FRAMES[B['ft' + LR(s)]].o];
const legs = SIDES.flatMap((s) => {
  const n = LR(s),
    [, KN, F] = legFrame(s),
    way = (q, y, z) => round(q - mix(0.29, 0.24, clamp(y)), z - 0.02), // how far round the leg from its front
    over = (rows, grow, top, low, o = {}) => one(s, plate(loft(rows, { grow, keel: 0.02, kw: 0.1 }), (q, y, z) => max(y - top(way(q, y, z)), low(way(q, y, z)) - y, -z - (o.back ?? 0.0)) * 0.85, { th: 0.02, rim: 0.007, ...o }), [0.6, 1.4], STEEL), // prettier-ignore
    chev = (y, d) => (w) => y - d * min(1.3, w);
  return [
    {
      cell: 0.017, tris: 420, span: 0.62, center: [s * 0.22, 1.2, 0], view: ALL, line: false,
      skin: (x, y) => (y > 1.42 ? two('hips', 'th' + n, step(1.72, 1.45, y)) : two('th' + n, 'sn' + n, step(KN[1] + 0.09, KN[1] - 0.09, y))),
      prims: [one(s, (q, y, z) => max(thighD(q, y, z), y - 1.72, 0.74 - y), [0.7, 1.6], DARK), ell(0.2, 0.13, 0.17, { p: [s * 0.13, 1.66, 0], ...DARK, k: 0.05 })],
    },
    {
      cell: 0.0125, tris: 560, span: 0.42, center: [s * 0.23, 1.26, 0.08], view: ALL, wear: 0.2, skin: only('th' + n),
      prims: [over(thighRows, 0.02, () => 1.56, () => 1.12, { back: 0.01 }), over(thighRows, 0.029, chev(1.232, 0.06), () => 1.05)],
    },
    { cell: 0.0115, tris: 260, span: 0.3, center: [s * 0.24, 1.06, 0.08], view: ALL, wear: 0.2, skin: () => two('th' + n, 'sn' + n, 0.2), prims: [over(kneeRows, 0.006, chev(1.135, 0.06), () => 0.98, { back: -0.03 })] },
    {
      // the knee, with a wing standing off its outer side
      cell: 0.0105, tris: 760, span: 0.3, center: [s * 0.27, 0.94, 0.05], view: ALL, wear: 0.3, skin: () => two('th' + n, 'sn' + n, 0.5),
      prims: [
        over(kneeRows, 0.018, chev(1.075, 0.085), (w) => 0.797 + 0.1 * min(1.2, w), { back: -0.02, rim: 0.008 }),
        one(s, (q, y, z) => {
          const o = min(hypot((z + 0.036) * 0.92, y - 1.008) - 0.066, hypot((z + 0.036) * 0.92, y - 0.905) - 0.066, max(hypot(z - 0.02, y - 0.957) - 0.045, -1)),
            x = 0.392 + 0.3 * max(0, hypot(z - 0.04, y - 0.957) - 0.05);
          return max((abs(q - x) - 0.008 - 0.004 * step(-0.016, -0.01, o)) * 0.9, o);
        }, [0.8, 1.1], STEEL),
      ],
    },
    { cell: 0.0115, tris: 260, span: 0.3, center: [s * 0.26, 0.77, 0.05], view: ALL, wear: 0.2, skin: () => two('th' + n, 'sn' + n, 0.82), prims: [over(greaveRows, 0.038, () => 0.9, (w) => 0.7 + 0.1 * min(1.2, w), { back: -0.03 })] },
    {
      cell: 0.0125, tris: 1000, span: 0.52, center: [s * 0.28, 0.5, -0.05], view: ALL, wear: 0.2, skin: only('sn' + n),
      prims: [
        one(s, (q, y, z) => {
          const d = shinD(q, y, z),
            c = z + 0.055,
            low = 0.155 + 0.1 * (abs(c) / hypot(c, q - 0.305)) ** 1.5,
            e = max(y - 0.828, low - y);
          return max(d - 0.007 * step(-0.02, -0.012, e), e);
        }, [0.15, 0.83], STEEL),
        over(greaveRows, 0.02, () => 0.86, (w) => 0.572 + 0.17 * min(1.2, w), { back: -0.02 }),
        // straps where the two halves meet
        ...[[0.688, 0.133], [0.336, 0.092]].map(([y, w]) => ell(0.013, 0.017, 0.055, { p: [s * (y > 0.5 ? 0.267 + w : 0.292 + w), y, -0.075], ...LEATHER })),
      ],
    },
    {
      cell: 0.0115, tris: 900, span: 0.42, center: [F[0] + s * 0.03, 0.1, 0.09], view: [1, 1, 1, 0], wear: 0.2,
      skin: (x, y) => two('sn' + n, 'ft' + n, step(0.27, 0.17, y)),
      prims: [
        ...place(FRAMES[B['ft' + n]], [
          field((x, y, z) => {
            const h = y + 0.148,
              t = clamp((z + 0.17) / 0.575),
              hw = t < 0.5 ? mix(0.082, 0.112, step(0, 0.5, t)) : 0.006 + 0.106 * (1 - ((t - 0.5) / 0.5) ** 1.35),
              top = mix(0.225, 0.028, clamp((z - 0.03) / 0.36) ** 0.72) * (z < -0.1 ? 1 - 0.5 * ((z + 0.1) / 0.09) ** 2 : 1),
              // four lames down the instep, each over the next
              lame = z > 0.03 ? 0.007 * (((z + 0.1 * abs(x) + 0.02) * 15.5) % 1) : 0.002,
              ridge = 0.012 * max(0, 1 - abs(x) / 0.05) * step(0.0, 0.1, z),
              k = hypot(x / hw, max(0, h) / (top + ridge));
            return max((k - 1) * min(hw, top) * 0.75 - 0.006 + lame, -h + 0.004, -z - 0.19, z - 0.405);
          }, [-0.14, 0.05], STEEL),
        ]),
        one(s, (q, y, z) => max(bootD(q, y, z), y - 0.32, 0.06 - y), [0.1, 0.3], { ...DARK, k: 0.01 }),
      ],
    },
  ];
});

/* ---------- arms ---------- */
const armSkin = (s) => {
  const n = LR(s),
    [U, L, H] = ['ua', 'la', 'ha'].map((k) => FRAMES[B[k + n]]);
  return (x, y, z) => {
    const l = -((x - U.o[0]) * U.y[0] + (y - U.o[1]) * U.y[1] + (z - U.o[2]) * U.y[2]),
      m = -((x - L.o[0]) * L.y[0] + (y - L.o[1]) * L.y[1] + (z - L.o[2]) * L.y[2]);
    if (l < 0.17) return two('sh' + n, 'ua' + n, step(-0.05, 0.16, l));
    if (m < 0.2) return two('ua' + n, 'la' + n, step(-0.08, 0.08, m));
    return two('la' + n, 'ha' + n, step(SIZE.fore - 0.05, SIZE.fore + 0.03, m));
  };
};
const armRows = [[2.7, 0.38, 0.1, -0.17, 0.05], [2.58, 0.42, 0.108, -0.19, 0.065], [2.4, 0.472, 0.1, -0.195, 0.058], [2.27, 0.518, 0.09, -0.19, 0.046], [2.15, 0.565, 0.082, -0.155, 0.04], [2.05, 0.6, 0.076, -0.125, 0.07], [1.9, 0.67, 0.07, -0.05, 0.1], [1.7, 0.755, 0.052, 0.03, 0.125]]; // prettier-ignore
const armD = loft(armRows);
const REREBRACE = [
  { r: [[2.52, 0.43, 0.115, -0.215, 0.075], [2.4, 0.468, 0.12, -0.24, 0.088]], top: 2.54, low: 2.413, in: 0.42 },
  { r: [[2.46, 0.455, 0.112, -0.21, 0.062], [2.35, 0.49, 0.114, -0.232, 0.074]], top: 2.47, low: 2.357, in: 0.445 },
  { r: [[2.4, 0.475, 0.108, -0.205, 0.05], [2.29, 0.505, 0.11, -0.226, 0.062]], top: 2.41, low: 2.3, in: 0.468 },
]; // prettier-ignore
const arms = SIDES.flatMap((s) => {
  const n = LR(s),
    skin = armSkin(s),
    H = FRAMES[B['ha' + n]],
    facing = (q, xc, z, zc) => step(-0.35, 0.75, (z - zc) / (hypot(q - xc, z - zc) || 1)), // 1 where the crook of the arm is
    // the gauntlet: written with the palm towards +X and the hilt along Y
    G = { o: H.o, x: H.x.map((v) => -s * v), y: H.y, z: H.z },
    fist = [
      ell(0.03, 0.074, 0.088, { p: [-0.047, 0.0, -0.062], ...LEATHER }),
      // lames over the back of it
      ...[0, 1, 2].map((i) => cyl(0.076 - i * 0.003, 0.076 - i * 0.003, 0.034, 0.006, { p: [-0.012, 0, -0.118 + i * 0.033], r: [PI / 2, 0, 0], ...STEEL, disp: (x, y, z) => (x > 0.02 ? -0.05 : -0.012 * step(0.03, 0.07, abs(z))) })),
      ...[0, 1, 2, 3].flatMap((i) => {
        const y = 0.06 - i * 0.041,
          k = [1, 1.05, 1, 0.9][i],
          c = { ...STEEL, k: 0.004 };
        return [
          cap([-0.066, y, -0.012], [-0.05 * k, y, 0.05], 0.0205, 0.02, c),
          cap([-0.045 * k, y, 0.06], [0.012, y, 0.074 * k], 0.02, 0.019, c),
          cap([0.028, y, 0.068 * k], [0.055, y, 0.018], 0.019, 0.017, c),
          cap([0.055, y, 0.008], [0.035, y, -0.03], 0.017, 0.013, c),
          // gold over every knuckle
          ell(0.03, 0.021, 0.027, { p: [-0.077, y, 0.0], ...GOLD }),
        ];
      }),
      cap([-0.015, 0.078, -0.1], [0.045, 0.092, -0.03], 0.026, 0.024, { ...STEEL, k: 0.01 }),
      cap([0.05, 0.092, -0.02], [0.062, 0.085, 0.04], 0.022, 0.016, { ...STEEL }),
    ];
  return [
    { cell: 0.0165, tris: 520, span: 0.62, center: [s * 0.56, 2.2, -0.05], skin, view: ALL, line: false, prims: [one(s, (q, y, z) => max(armD(q, y, z), y - 2.7, 1.68 - y), [1.7, 2.7], MAIL)] },
    ...REREBRACE.map((l, i) => ({
      cell: 0.0115, tris: 240, span: 0.26, center: [s * 0.5, (l.top + l.low) / 2, -0.07], view: ALL, wear: 0.25,
      skin: () => two('sh' + n, 'ua' + n, [0.7, 0.85, 1][i]),
      prims: [one(s, plate(loft(l.r), (q, y, z) => max(y - l.top, l.low - 0.018 * bump(z + 0.075, 0.05) - y, l.in - q), { th: 0.016, rim: 0.005, wide: 0.011 }), [l.low, l.top], STEEL)],
    })),
    { cell: 0.0125, tris: 260, span: 0.26, center: [s * 0.52, 2.24, -0.07], view: ALL, wear: 0.2, skin: only('ua' + n), prims: [one(s, plate(loft(armRows, { grow: 0.014 }), (q, y, z) => max(y - 2.33, mix(2.19, 2.23, facing(q, 0.53, z, -0.07)) - y), { th: 0.016 }), [2.2, 2.3], STEEL)] },
    {
      // the elbow
      cell: 0.0105, tris: 860, span: 0.3, center: [s * 0.57, 2.15, -0.09], view: ALL, wear: 0.3, skin: () => two('ua' + n, 'la' + n, 0.5),
      prims: [
        one(s, plate(loft([[2.3, 0.525, 0.118, -0.215, 0.05], [2.165, 0.558, 0.142, -0.272, 0.068], [2.0, 0.605, 0.115, -0.215, 0.08]], { fat: 1.9 }), (q, y, z) => {
          const f = facing(q, 0.56, z, -0.09);
          return max(y - mix(2.285, 2.155, f), mix(2.012, 2.105, f) - (q < 0.5 ? 0.05 * f : 0) - y);
        }, { th: 0.02, rim: 0.008 }), [2, 2.3], STEEL),
        // the butterfly on its outer side
        one(s, (q, y, z) => {
          const o = min(hypot((z + 0.075) * 0.9, y - 2.213) - 0.052, hypot((z + 0.075) * 0.9, y - 2.128) - 0.052, hypot((z - 0.0) * 0.75, y - 2.17) - 0.052),
            x = 0.7 + 0.12 * abs(y - 2.17) - 0.5 * max(0, z + 0.03) - 0.35 * max(0, -0.1 - z);
          return max((abs(q - x) - 0.009 - 0.004 * step(-0.015, -0.009, o)) * 0.85, o);
        }, [2.07, 2.27], { ...STEEL, k: 0.012 }),
      ],
    },
    {
      cell: 0.0115, tris: 460, span: 0.32, center: [s * 0.67, 1.9, 0.02], view: ALL, wear: 0.2, skin: only('la' + n),
      prims: [one(s, plate(loft([[2.1, 0.6, 0.092, -0.14, 0.088], [1.95, 0.655, 0.09, -0.078, 0.118], [1.75, 0.74, 0.075, -0.005, 0.145]]), (q, y, z) => max(y - mix(2.05, 2.075, facing(q, 0.62, z, -0.02)), 1.755 - y)), [1.75, 2.08], STEEL)],
    },
    {
      // the guard on its outer side, flared at the elbow
      cell: 0.0108, tris: 620, span: 0.34, center: [s * 0.7, 1.92, 0.02], view: ALL, wear: 0.3, skin: only('la' + n),
      prims: [one(s, plate(loft([[2.14, 0.628, 0.128, -0.165, 0.1], [1.95, 0.682, 0.106, -0.092, 0.13], [1.8, 0.735, 0.09, -0.02, 0.156], [1.72, 0.755, 0.094, -0.005, 0.17]], { fat: 1.85 }), (q, y, z) => max(y - 2.115 + 0.62 * abs(z + 0.05 - 0.35 * (2.1 - y)) * step(0, 0.1, 0.74 - q + 0.05), 1.745 - 0.035 * bump(z - 0.07, 0.05) - y, 0.622 + (2.01 - y) * 0.42 - q) * 0.9, { th: 0.018, rim: 0.008, wide: 0.018 }), [1.72, 2.12], STEEL)],
    },
    { cell: 0.0075, tris: 1150, span: 0.19, center: H.o, skin: only('ha' + n), view: [0.6, 1, 0.6, 0], wear: 0.3, prims: place(G, fist) },
  ];
});

/* ---------- shoulders ---------- */
const shoulders = SIDES.flatMap((s) => {
  const n = LR(s),
    C = [0.395, 2.5, -0.085],
    C3 = [s * 0.42, 2.62, -0.08],
    low = (q, z) => 2.525 - 0.075 * bump(abs(z - C[2]) - 0.205, 0.045) - 0.05 * bump(q - 0.455, 0.05) * step(0.1, 0.2, abs(z - C[2])) + 0.02 * bump(z - C[2], 0.1),
    inner = (y, z) => mix(0.2, 0.3, step(-0.15, 0.05, z)),
    shell = (q, y, z) => {
      const f = 0.022 * step(0.1, 0.0, y - low(q, z)), // it flares towards the edge
        a = (q - C[0]) / (0.212 + f),
        b = (y - C[1]) / 0.305,
        c = (z - C[2]) / (0.238 + f),
        k = hypot(a, b, c),
        g = hypot(a / 0.22, b / 0.305, c / 0.24);
      return g < 1e-6 ? -0.2 : (k * (k - 1)) / g;
    };
  return [
    {
      cell: 0.0115, tris: 1600, span: 0.44, center: C3, skin: only('sh' + n), view: ALL, wear: 0.25,
      prims: [
        one(s, plate(shell, (q, y, z) => max((low(q, z) - y) * 0.85, inner(y, z) - q), { th: 0.024, rim: 0.009, wide: 0.026 }), [2.45, 2.8], STEEL),
        // the wall beside his neck
        one(s, (q, y, z) => {
          const r = hypot((z + 0.07) / 0.246, (y - 2.61) / 0.283),
            e = max(r - 1.0, 0.72 - r) * 0.24,
            x = 0.335 - 0.27 * max(0, r - 0.72) * (0.8 + 0.5 * max(0, y - 2.7)) - 0.1 * max(0, 2.75 - y);
          return max((abs(q - x) - 0.013 - 0.005 * step(-0.018, -0.01, (r - 1) * 0.24)) * 0.8, e, 2.53 + 0.1 * step(0, -0.1, z) - y);
        }, [2.5, 2.9], STEEL),
      ],
    },
    {
      cell: 0.0095, tris: 560, span: 0.34, center: [s * 0.45, 2.72, 0.02], skin: only('sh' + n), view: ALL, line: false, wear: 0.3,
      prims: [
        thorn([s * 0.428, 2.76, -0.075], [s * 0.468, 2.915, -0.075], 0.036, STEEL),
        thorn([s * 0.522, 2.685, -0.075], [s * 0.632, 2.782, -0.075], 0.036, STEEL),
        ...[[0.43, 2.768, 0.25], [0.527, 2.69, 0.85]].map(([x, y, a]) => cyl(0.043, 0.039, 0.018, 0.006, { p: [s * x, y, -0.075], r: [0, 0, -s * a], ...GOLD })),
      ],
    },
    {
      // a wheel of eight spokes where the plates are tied
      cell: 0.0085, tris: 420, span: 0.13, center: [s * 0.272, 2.54, 0.24], skin: () => two('torso', 'sh' + n, 0.25), view: [1, 0, 0, 0], line: false,
      prims: place({ o: [s * 0.272, 2.54, 0.24], x: [0.9, 0, -s * 0.436], y: [0, 1, 0], z: [s * 0.436, 0, 0.9] }, [
        cyl(0.083, 0.083, 0.02, 0.005, { r: [PI / 2, 0, 0], ...STEEL, disp: (x, y, z) => 0.0 }),
        field((x, y, z) => max(abs(hypot(x, y) - 0.077) - 0.009, abs(z) - 0.018), [-0.08, 0.08], GOLD),
        field((x, y, z) => {
          const a = (atan2(y, x) / PI) * 4,
            r = hypot(x, y);
          return max(r - 0.072, abs(z) - 0.012 - 0.014 * (1 - 2 * abs(a - floor(a + 0.5))) * (1 - r / 0.09)) * 0.7;
        }, [-0.08, 0.08], STEEL),
      ]),
    },
  ];
});

/* ---------- the greatsword: broken all along, and held together by what burns in it ---------- */
const BIG = 1.25, // a quarter larger than it is drawn beside him, or it would not reach
  GRIP = 796.7, // the line of the painting where the leather begins, a hand's breadth under the origin
  sx = (v) => ((v - 236) / 2.04) * K * BIG,
  sy = (v) => ((1258 - v) / 2.04) * K * BIG - 0.07;
/* the face nobody has seen for a long time */
const blush = (x, y) => [1, 1 - 0.16 * exp(-(((abs(x) - 0.09) / 0.035) ** 2) - ((y - 0.13) / 0.025) ** 2), 1];
const face = [
  ell(0.15, 0.185, 0.175, { p: [0, 0.23, -0.02], color: SKIN }),
  ell(0.112, 0.135, 0.12, { p: [0, 0.115, 0.045], color: SKIN, k: 0.075, tint: blush }),
  sphere(0.04, { p: [0, 0.012, 0.122], color: SKIN, k: 0.06 }),
  cap([0.1, 0.085, 0.02], [0.025, 0.006, 0.115], 0.03, 0.026, { color: SKIN, k: 0.05, mirror: true }),
  ell(0.042, 0.022, 0.03, { p: [0.078, 0.13, 0.12], color: SKIN, k: 0.04, mirror: true }),
  ell(0.046, 0.03, 0.034, { p: [0.062, 0.183, 0.182], r: [0, 0.3, 0.05], k: 0.036, sub: true, mirror: true }),
  cap([0, 0.2, 0.152], [0, 0.118, 0.188], 0.0135, 0.019, { color: SKIN, k: 0.02 }),
  ell(0.026, 0.012, 0.018, { p: [0, 0.109, 0.166], color: SKIN, k: 0.018 }),
  cap([0.02, 0.216, 0.166], [0.105, 0.222, 0.122], 0.015, 0.012, { color: SKIN, k: 0.024, mirror: true }),
  ell(0.036, 0.0105, 0.015, { p: [0, 0.071, 0.155], color: [0xb87868, 0xc88878], k: 0.018 }),
  ell(0.028, 0.0105, 0.015, { p: [0, 0.053, 0.153], color: [0xc08878, 0xd29884], k: 0.015 }),
  cap([0, -0.12, -0.02], [0, 0.06, -0.01], 0.1, 0.09, { color: SKIN, k: 0.05 }),
];
const faceD = solid(face);
const onFace = (outline, by, o) =>
  cut(
    (x, y, z) => abs(faceD(x, y, z) - by) - 0.0032,
    (x, y, z) => max(outline(abs(x), y, x), 0.04 - z),
    o,
    [0.14, 0.22],
  );
// tired: the lids sit low
const eyeS = (x, y) => {
    const u = (x - 0.064) / 0.036,
      m = 0.174 - 0.003 * u;
    return max(y - m - 0.013 * (1 - abs(u) ** 2.4), m - 0.014 * (1 - abs(u) ** 2) - y, (abs(u) - 1) * 0.036);
  },
  irisD = (x, y) => hypot(x - 0.062, (y - 0.173) * 0.9);
const facePaint = [
  onFace(eyeS, 0.002, { color: [0xffffff, 0xd9d3f5] }),
  onFace((x, y) => max(irisD(x, y) - 0.0175, eyeS(x, y) + 0.0005), 0.005, { color: [0xc58cff, 0x5a1ed0] }),
  onFace((x, y) => max(irisD(x, y) - 0.007, eyeS(x, y)), 0.0072, { color: 0x120630 }),
  onFace(
    (x, y) => {
      const u = (x - 0.066) / 0.044,
        m = 0.174 - 0.003 * u + 0.0135 * (1 - min(1, abs(u)) ** 2.4);
      return max(abs(y - m - 0.002) - 0.0034 - 0.003 * clamp((u + 1) / 2), (abs(u) - 1) * 0.044);
    },
    0.0075,
    { color: 0x2a1a38 },
  ),
  onFace(
    (x, y) => {
      const u = clamp((x - 0.02) / 0.095);
      return max(abs(y - 0.217 - 0.012 * u + 0.018 * u ** 3) - mix(0.0075, 0.0025, u ** 1.5), 0.02 - x, x - 0.118);
    },
    0.005,
    { color: 0xb9b2d0 },
  ),
  onFace((x, y) => max(abs(y - 0.0625) - 0.0022, x - 0.03), 0.005, { color: 0x6a2e38 }),
  // an old arena scar over one eye
  onFace((X, y, x) => max(abs(x - 0.085 + 0.28 * (y - 0.18)) - 0.0042, 0.095 - y, y - 0.262), 0.0055, { color: 0xa8584e }),
];
const lock = (P, r) => curve(P, (t) => r * (1 - t ** 2.2) + 0.006, { color: HAIR, k: 0.012 });
const hair = [
  cut(
    ell(0.172, 0.19, 0.2, { p: [0, 0.255, -0.045] }).dist,
    (x, y, z) => (z < 0 ? -1 : (1 - hypot(x / 0.135, (y - 0.115) / 0.185)) * 0.12),
    { color: HAIR, disp: (x, y, z) => 0.007 * sin(atan2(x, y - 0.1) * 15 + z * 9) },
    [0.03, 0.45],
  ),
  ...[
    [-0.11, 0.26, 0.05, -0.02],
    [-0.055, 0.295, 0.05, 0.02],
    [0.0, 0.3, 0.052, 0.05],
    [0.065, 0.29, 0.05, 0.08],
    [0.12, 0.26, 0.045, 0.03],
  ].map(([x, y, r, d]) =>
    lock(
      [
        [x * 0.7, 0.42, 0.06],
        [x * 1.15, 0.43, 0.23],
        [x * 1.2 + d * 0.3, y - 0.035, 0.175],
      ],
      r,
    ),
  ),
  ...[-1, 1].flatMap((s) => [
    lock(
      [
        [s * 0.13, 0.34, 0.03],
        [s * 0.215, 0.2, 0.07],
        [s * 0.15, 0.03, 0.06],
      ],
      0.045,
    ),
    lock(
      [
        [s * 0.12, 0.3, -0.12],
        [s * 0.23, 0.12, -0.13],
        [s * 0.14, -0.08, -0.08],
      ],
      0.06,
    ),
  ]),
  lock(
    [
      [0, 0.3, -0.2],
      [0, 0.1, -0.27],
      [0, -0.12, -0.16],
    ],
    0.08,
  ),
];


const soft = (x, y, z, n) => {
  const m = [x / 0.15, ((y - HY - 0.16) / 0.24) * 0.5, z / 0.17],
    l = hypot(...m) || 1,
    k = 0.75 * step(-0.04, 0.07, z);
  return n.map((v, i) => mix(v, m[i] / l, k));
};
const paint = { span: 0.2, center: [0, HY + 0.18, 0.18], skin: only('head'), ao: 0, line: false };
const faceM = [
  { cell: 0.0115, tris: 520, span: 0.36, center: HC, prims: inHead(face), skin: only('head'), ao: 0.5, normal: soft },
  { cell: 0.0125, tris: 760, span: 0.45, center: HC, prims: inHead(hair), skin: only('head') },
  ...facePaint.map((q, i) => ({ ...paint, cell: 0.0033, tris: [70, 60, 40, 80, 60, 26, 30][i], prims: inHead([q]) })),
];
const R0 = [[236, 30], [275, 108], [297, 224], [299, 386], [285, 418], [292, 500], [303, 515], [308, 750], [291, 772], [289, 838], [313, 828], [314, 902], [287, 912], [306, 935], [301, 962], [312, 1002], [335, 1062], [300, 1100], [286, 1150], [288, 1200]],
  L0 = [[184, 1200], [186, 1150], [172, 1095], [137, 1062], [160, 1005], [168, 950], [172, 900], [149, 896], [156, 735], [167, 706], [168, 606], [186, 585], [171, 574], [169, 462], [187, 442], [190, 372], [174, 326], [176, 220], [203, 108]], // prettier-ignore
  GUARD = [[236, 925], [256, 985], [268, 1012], [292, 1052], [282, 1100], [300, 1150], [340, 1174], [392, 1178], [404, 1157], [443, 1193], [404, 1233], [392, 1207], [330, 1212], [282, 1232], [262, 1252]], // prettier-ignore
  mirrorOf = (P) => [...P, ...P.slice(1).reverse().map(([x, y]) => [472 - x, y])],
  px = (P) => P.map(([x, y]) => [sx(x), sy(y)]);
const slab = (x, y) => tri(x * 4.1 + y * 1.7 + 0.3 * sin(y * 9)) * tri(y * 2.6 - x * 3.3 + 0.4 * sin(x * 13 + y * 3));
const sword = [
  {
    cell: 0.0135, tris: 1500, span: 1.5, center: [0, 1.35, 0], view: [1, 0, 1, 0], wear: 0.3,
    prims: [poly(px([...R0, ...L0]), 0.13, 0.004, 0.115, { ...STEEL, disp: (x, y) => (y < 2.15 && y > 0.55 ? 0.022 * (slab(x, y) - 0.35) : 0) })],
  },
  {
    cell: 0.0115, tris: 1100, span: 0.62, center: [0, 0.25, 0], view: [1, 0, 1, 0], wear: 0.3,
    prims: [
      poly(px(mirrorOf(GUARD)), 0.17, 0.006, 0.07, GOLD),
      poly([[0, 0.17], [0.058, 0.08], [0, -0.02], [-0.058, 0.08]], 0.25, 0.004, 0.06, { ...GOLD, k: 0.01 }),
    ],
  },
  {
    cell: 0.0105, tris: 640, span: 0.66, center: [0, -0.62, 0], view: [1, 0, 1, 0],
    prims: [
      cap([0, -0.93, 0], [0, -0.06, 0], 0.046, 0.049, { ...LEATHER, disp: (x, y, z) => 0.005 * abs(sin(y * 42 + atan2(x, z))) }),
      cyl(0.066, 0.066, 0.036, 0.008, { p: [0, -0.055, 0], ...GOLD }),
      cyl(0.058, 0.05, 0.034, 0.008, { p: [0, -0.94, 0], ...GOLD }),
      poly(px([[236, 1640], [262, 1660], [284, 1704], [236, 1762], [188, 1704], [210, 1660]]), 0.15, 0.004, 0.09, { ...GOLD, k: 0.008 }),
    ],
  },
];

/* ---------- everything together ---------- */
const PIC = fs.readFileSync(new URL('./sorrel.rgb', import.meta.url)),
  lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  look = ([u, v]) => {
    const i = (clamp(floor(v * 2048), 0, 2047) * 2048 + clamp(floor(u * 2048), 0, 2047)) * 3;
    return [0, 1, 2].map((k) => lin(PIC[i + k] / 255));
  };
// what js/boss_duel.js does for every pixel, done here for every vertex, so that he keeps his colours when he breaks
function laid([x, y, z], [nx, ny, nz], view) {
  const w = [max(0, nz) ** 3 * view[0], abs(nx) ** 3 * view[1], max(0, -nz) ** 3 * view[2]],
    t = w[0] + w[1] + w[2],
    py = FLOOR - y / K,
    P = [onSheet('front', MID.front + x / K, py), onSheet(view[3] > 0.75 ? 'plume' : view[3] > 0.25 ? 'hip' : 'side', MID.side + z / K, py), onSheet('back', MID.back - x / K, py)],
    c = P.map(look);
  return [step(0.02, 0.16, t), [0, 1, 2].map((i) => (c[0][i] * w[0] + c[1][i] * w[1] + c[2][i] * w[2]) / (t || 1))];
}
function assemble(parts, on = laid) {
  const all = (x, y, z) => {
      let d = 1e3;
      for (const p of parts) if (p.prims) d = min(d, eval1(p.prims, x, y, z));
      return d;
    },
    M = { p: [], n: [], c: [], m: [], j: [], w: [], i: [], t: [] };
  for (const [i, part] of parts.entries()) {
    const m = part.raw ?? meshPart({ ao: 0.5, ...part }, all),
      base = M.p.length / 3;
    if (!m.i.length) console.warn(`part ${i} is empty: raise span, or lower cell`);
    for (let v = 0; v < m.p.length; v += 3) {
      const [k, c] = on(m.p.slice(v, v + 3), m.n.slice(v, v + 3), part.view);
      for (let a = 0; a < 3; a++) m.c[v + a] = part.raw ? m.c[v + a] : mix(m.c[v + a], c[a], k * (on === laid ? 0.999 : 1));
      M.t.push(...part.view);
    }
    for (const k of ['p', 'n', 'c', 'm', 'j', 'w']) for (const v of m[k]) M[k].push(v);
    for (const v of m.i) M.i.push(v + base);
    if (process.env.COUNT) console.log(i, m.i.length / 3, part.tris ?? '');
  }
  return M;
}
const onSword = ([x, y]) => [1, look(onSheet('sword', MID.sword + x / K / BIG, GRIP - (y + 0.07) / K / BIG))];
const t0 = Date.now(),
  out = {},
  keep = (k, M, skinned) => {
    out[k] = pack(M, skinned);
    console.log(`boss_duel.${k}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`);
  };
keep('main', assemble([...helmet, { raw: plume(), view: [0, 0.6, 0, 1] }, ...torso, ...waist, ...tassets, ...legs, ...arms, ...shoulders]), true);
keep('face', build(faceM), true);
keep('sword', assemble(sword, onSword), false);
save('boss_duel', out, t0);
