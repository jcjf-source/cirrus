// Sculpts the gladiator, standing with his arms out, on the bones in js/herorig.js. Four things he can change (helm, chest, gloves,
// boots), each in three looks: 0 the pit gladiator, 1 the Duskborn champion, 2 the eclipse sovereign. js/hero.js puts them together.
//   node tools/hero.mjs                 everything, on as many threads as the machine can spare
//   node tools/hero.mjs helm1 chest1    only these; the rest stays as it is in js/mesh/hero.js
import os from 'os';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { fileURLToPath } from 'url';
import { build, meshPart, pack, save, sphere, ell, cap, box, tor, cyl, field, place, solid } from './sculpt.mjs';
import { BONES as B, FRAMES, SIZE } from '../js/herorig.js';
const { max, min, abs, hypot, sin, cos, atan2, PI, exp, floor } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)),
  mix = (a, b, t) => a + (b - a) * t,
  step = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  },
  bump = (v, w) => exp(-((v / w) ** 2)),
  tri = (v) => abs(2 * (v - floor(v + 0.5)));
const only = (b) => () => ({ [B[b]]: 1 });
const two = (a, b, t) => ({ [B[a]]: 1 - t, [B[b]]: t });
const SIDES = [-1, 1],
  R_L = (s) => (s < 0 ? 'R' : 'L');

/* ---------- what things are made of: [dark, light] from bottom to top ---------- */
const noise = (x, y, z) => sin(x * 31 + sin(y * 23) * 1.7) * sin(y * 27 + sin(z * 29) * 1.9) * sin(z * 33 + sin(x * 19) * 1.5);
const rust = (k) => (x, y, z) => {
  const n = step(0.12, 0.6, noise(x, y, z)) * k,
    m = 1 + 0.16 * noise(z * 0.6 + 3, x * 0.6, y * 0.6 + 1);
  return [m * (1 + 0.25 * n), m * (1 - 0.22 * n), m * (1 - 0.45 * n)];
};
const metal = (color, k = 0.5) => ({ color, metal: 1, tint: rust(k) });
const SKIN = { color: [0xa87350, 0xc8926c] },
  LEATHER = { color: [0x35211a, 0x6a4633] },
  STRAP = { color: [0x4a2c20, 0x7c503a] },
  WOOL = { color: [0x24221f, 0x4d4843] },
  RAG = { color: [0x2f2a22, 0x5f5442] },
  MAIL = { color: [0x4b4640, 0x7d756a], metal: 0.5 },
  BLACK = { color: 0x030304 },
  BONE = { color: [0x6b5b45, 0xdccba8] };
// the two suits of plate, and the odd pieces of iron a pit fighter is given
const PIT = { iron: metal([0x4a4540, 0x7f776b], 1), iron2: metal([0x5a554e, 0x958c80], 1), trim: metal([0x4a433c, 0x7d7265], 1) };
const DUSK = { n: 1, iron: metal([0x3d3935, 0x79715f]), iron2: metal([0x4a4540, 0x8b8273]), trim: metal([0x86662f, 0xd2a95e], 0), cloth: WOOL };
const NIGHT = {
  n: 2,
  iron: metal([0x1c1b23, 0x47454f], 0),
  iron2: metal([0x2b2933, 0x625f6c], 0),
  trim: metal([0xa3752a, 0xf0c75f], 0),
  cloth: { color: [0x17131f, 0x372f44] },
};

/* ---------- tools ---------- */
// a tapered, bent strand through points
const strand = (P, R, o = {}) => {
  const N = 9,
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
        d = min(d, hypot(x - A[0] - ex * u, y - A[1] - ey * u, z - A[2] - ez * u) - R(t));
      }
      return d;
    },
    o.range ?? [min(...Q.map((q) => q[1])), max(...Q.map((q) => q[1]))],
    o,
  );
};
const thorn = (a, b, r, o) => cap(a, b, r, 0.0015, o);
// a curved plate wrapped around the hips: a0 its bearing, w its half width, from y1 down to y0. jag tears its lower edge.
const wrap = ({ a0, w, y1, y0, r1, r0, th = 0.012, point = 0.3, squash = 0.86, tip = 0.35, jag = 0, seed = 0, fold = 0 }, o) =>
  field(
    (x, y, z) => {
      z /= squash;
      const r = hypot(x, z);
      let a = atan2(x, z) - a0;
      if (a > PI) a -= 2 * PI;
      if (a < -PI) a += 2 * PI;
      const t = clamp((y1 - y) / (y1 - y0)),
        R = mix(r1, r0, t ** 0.8) + fold * t * sin(a * 21 + seed),
        q = a * R,
        side = abs(q),
        half = w * (t > 1 - tip ? mix(1, point, ((t - 1 + tip) / tip) ** 1.4) : mix(0.86, 1, t / (1 - tip))),
        dr = abs(r - R - 0.012 * (1 - (side / w) ** 2)) - th,
        da = side - half,
        dy = max(y - y1, y0 + (jag ? jag * (0.62 * tri(q * 9 + seed) + 0.38 * tri(q * 23 + seed * 1.7)) : 0) - y);
      return hypot(max(dr, 0), max(da, 0), max(dy, 0)) + min(max(dr, da, dy), 0) - 0.004;
    },
    [y0, y1],
    o,
  );
// the raised border of such a plate: the band between it and a smaller copy
const hem = (d, o, b = 0.0135) => {
  const a = wrap(d).dist,
    c = wrap({ ...d, w: d.w - b, y0: d.y0 + b * 1.35, y1: d.y1 + 0.1, th: 0.05 }).dist;
  return cut(grow(a, 0.005), (x, y, z) => -c(x, y, z), o, [d.y0, d.y1]);
};
const cut = (f, g, o, range) => field((x, y, z) => max(f(x, y, z), g(x, y, z)), range, o);
const grow = (f, by) => (x, y, z) => f(x, y, z) - by;
const at = (o) => ({ o, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] });
// places in js/filigree.js
const leafUV = (f) => (x, y, z) => {
    const [u, v] = f(x, y, z);
    return [0.5 + 0.25 * clamp(u, 0.01, 0.99), 0.25 + 0.25 * clamp(v, 0.01, 0.99)];
  },
  crackUV = (f) => (x, y, z) => {
    const [u, v] = f(x, y, z);
    return [0.5 + 0.5 * clamp(u, 0.01, 0.99), 0.25 * clamp(v, 0.02, 0.98)];
  },
  wheelUV = (f) => (x, y, z) => {
    const [u, v] = f(x, y, z);
    return [0.75 + 0.25 * clamp(u, 0.01, 0.99), 0.25 + 0.25 * clamp(v, 0.01, 0.99)];
  };

/* ==================== HELMS: written around the neck joint ==================== */
const HY = FRAMES[B.head].o[1],
  HC = [0, HY + 0.15, 0],
  // a little larger than life, or the shoulders swallow it
  BIG = 1.1,
  inHead = (p) =>
    place({ o: [0, HY, 0.006], x: [1 / BIG, 0, 0], y: [0, 1 / BIG, 0], z: [0, 0, 1 / BIG] }, p).map((q) => ({ ...q, dist: (x, y, z) => q.dist(x, y, z) * BIG })),
  headSkin = only('head');
const headPart = (prims, tris, cell = 0.0075, o = {}) => ({ cell, tris, span: 0.32, center: HC, skin: headSkin, prims: inHead(prims), ...o });

function helm0() {
  const face = [
    ell(0.103, 0.125, 0.122, { p: [0, 0.145, -0.012], ...SKIN }),
    ell(0.077, 0.09, 0.082, { p: [0, 0.07, 0.028], ...SKIN, k: 0.05 }),
    ell(0.026, 0.018, 0.018, { p: [0.05, 0.082, 0.084], ...SKIN, k: 0.03, mirror: true }),
    ell(0.03, 0.019, 0.022, { p: [0.041, 0.115, 0.123], r: [0, 0.3, 0.05], k: 0.024, sub: true, mirror: true }),
    cap([0, 0.127, 0.103], [0, 0.077, 0.127], 0.0085, 0.0125, { ...SKIN, k: 0.014 }),
    cap([0.014, 0.137, 0.112], [0.07, 0.142, 0.085], 0.0095, 0.008, { ...SKIN, k: 0.016, mirror: true }),
  ];
  const faceD = solid(face);
  const onFace = (outline, by, o) =>
    cut(
      (x, y, z) => abs(faceD(x, y, z) - by) - 0.0022,
      (x, y, z) => max(outline(abs(x), y), 0.03 - z),
      o,
      [0.09, 0.14],
    );
  const eye = (x, y) => {
    const u = (x - 0.043) / 0.026,
      m = 0.1115 + 0.003 * u;
    return max(y - m - 0.0135 * (1 - abs(u) ** 2.4), m - 0.01 * (1 - abs(u) ** 2) - y, (abs(u) - 1) * 0.026);
  };
  const iris = (x, y) => hypot(x - 0.0415, (y - 0.113) * 0.86);
  const paint = (p, tris) => headPart([p], tris, 0.0022, { span: 0.14, center: [0, HY + 0.12, 0.12], ao: 0, line: false });
  const hoodD = ell(0.128, 0.143, 0.148, { p: [0, 0.158, -0.026] }).dist;
  const open = (x, y, z) => (z < 0.02 ? -1 : (1 - hypot(x / 0.082, (y - 0.1) / 0.105)) * 0.08);
  const main = [
    headPart(face, 260, 0.0085, { ao: 0.5 }),
    // the hood, falling loose behind and gathered at the throat
    headPart(
      [
        cut(hoodD, open, { ...RAG, disp: (x, y, z) => 0.0045 * sin(atan2(x, y - 0.1) * 9 + z * 26) }, [-0.02, 0.3]),
        cap([0, 0.12, -0.09], [0, -0.05, -0.1], 0.1, 0.12, { ...RAG, k: 0.05 }),
        cap([0.075, 0.08, 0.02], [0.085, -0.06, 0.03], 0.045, 0.06, { ...RAG, k: 0.04, mirror: true }),
      ],
      330,
      0.009,
    ),
    // a cloth over nose and mouth
    headPart(
      [
        cut(grow(faceD, 0.012), (x, y, z) => max(y - 0.094 - 0.012 * bump(x, 0.03), -0.02 - z), { color: [0x26241f, 0x454036], disp: (x, y) => 0.003 * sin(y * 130 + x * 25) }, [
          -0.03, 0.1,
        ]),
      ],
      150,
      0.008,
    ),
    // the horned circlet
    headPart(
      [
        cut(
          grow(hoodD, 0.013),
          (x, y, z) => abs(y - 0.182 - z * 0.12) - 0.018 - 0.026 * max(0, 1 - abs(x) / 0.03) * step(0, 0.05, z),
          { ...PIT.iron2 },
          [0.14, 0.24],
        ),
        cyl(0.03, 0.026, 0.02, 0.004, { p: [0.128, 0.19, 0.02], r: [0, 0, PI / 2], ...PIT.iron, mirror: true }),
      ],
      240,
      0.0065,
      { wear: 0.8 },
    ),
    headPart(
      SIDES.map((s) =>
        strand(
          [
            [s * 0.125, 0.19, 0.02],
            [s * 0.235, 0.22, 0.035],
            [s * 0.18, 0.4, 0.03],
          ],
          (t) => mix(0.024, 0.002, t ** 0.85),
          BONE,
        ),
      ),
      110,
    ),
    paint(onFace(eye, 0.0015, { color: 0xe8dcca }), 50),
    paint(onFace((x, y) => max(iris(x, y) - 0.0105, eye(x, y) + 0.0005), 0.004, { color: 0x4a1810 }), 36),
    paint(
      onFace(
        (x, y) => {
          const u = clamp((x - 0.01) / 0.066);
          return max(abs(y - 0.135 - 0.02 * u + 0.012 * u ** 3) - mix(0.0075, 0.003, u), 0.01 - x, x - 0.076);
        },
        0.004,
        { color: 0x1d1512 },
      ),
      44,
    ),
  ];
  return { main };
}

// the shape both closed helms share: a skull with a sallet's tail behind
const domeD = ell(0.126, 0.146, 0.15, { p: [0, 0.16, -0.022], disp: (x, y, z) => 0.0035 * cos(atan2(x, max(0.02, y + 0.09)) * 7) * step(0.03, -0.05, z) }).dist;
const tailD = (x, y, z) => {
  const q = hypot(x / 0.92, z + 0.022),
    r = 0.139 + 0.05 * step(0.07, -0.05, y);
  return max((abs(q - r) - 0.007) * 0.9, y - 0.1, -0.05 - y + 0.25 * max(0, z + 0.02), z - 0.045);
};
const visorUV = (x, y) => [0.5 * clamp(abs(x) / 0.13, 0.03, 0.98), 0.5 * clamp((y + 0.09) / 0.45, 0.03, 0.98)];
// the prow: two flat faces that meet in an edge down the middle
const prow = (x, z, out) => (abs(x) * 0.62 + (z - out)) * 0.85;

function helm1() {
  const S = DUSK;
  const visorD = (x, y, z) =>
    max(
      prow(x, z, 0.172 + 0.1 * (y - 0.12)),
      abs(x) - 0.112 - 0.25 * (y - 0.1),
      y - 0.121 + abs(x) * 0.06,
      (-0.082 + abs(x) * 1.05 - y) * 0.7,
      -0.02 - z,
    );
  const spire = (x) => 0.27 + 0.12 * max(0, 1 - abs(x) / 0.045) + 0.045 * max(0, 1 - abs(abs(x) - 0.108) / 0.035) - 0.6 * min(abs(x), 0.07),
    browEdge = (x, y, z) => max(0.142 - abs(x) * 0.06 - y, (y - spire(x)) * 0.5, 0.0 - z),
    browD = (x, y, z) => max(prow(x, z, 0.196 - 0.34 * max(0, y - 0.15)), abs(x) - 0.131 + 0.12 * max(0, y - 0.15), 0.01 - z);
  const main = [
    // darkness, for the slit to look into
    headPart([ell(0.112, 0.125, 0.13, { p: [0, 0.14, -0.012], ...BLACK })], 60, 0.012, { ao: 0, line: false }),
    headPart(
      [
        cut(domeD, (x, y, z) => max(z > 0.02 ? min(y - 0.02, 0.19 - y) : -1, -y - 0.03), S.iron, [0, 0.31]),
        cap([0, 0.29, 0.06], [0, 0.17, -0.172], 0.011, 0.011, { ...S.iron, k: 0.02 }),
        field(tailD, [-0.05, 0.1], S.iron),
      ],
      420,
      0.0085,
      { wear: 0.7 },
    ),
    headPart([field(visorD, [-0.09, 0.13], { ...S.iron2, uv: visorUV })], 130, 0.0075, { wear: 1 }),
    headPart([cut(browD, browEdge, { ...S.iron, uv: visorUV }, [0.13, 0.36])], 200, 0.0065, { wear: 0.9 }),
    headPart(
      [
        // bronze along the plates' edges
        cut(grow(browD, 0.0045), (x, y, z) => max(abs(browEdge(x, y, z) + 0.004) - 0.0055, -0.0 - z), S.trim, [0.13, 0.36]),
        cut(grow(visorD, 0.004), (x, y, z) => max(abs((-0.082 + abs(x) * 1.05 - y) * 0.7 + 0.004) - 0.005, 0.02 - z), S.trim, [-0.08, 0.1]),
        cap([0, 0.143, 0.194], [0, 0.4, 0.108], 0.0095, 0.007, S.trim),
        cap([0, 0.385, 0.112], [0, 0.47, 0.082], 0.0125, 0.0015, S.trim),
        cyl(0.022, 0.02, 0.022, 0.004, { p: [0.13, 0.135, 0.012], r: [0, 0, PI / 2], ...S.trim, mirror: true }),
      ],
      330,
      0.0055,
      { line: false },
    ),
    headPart(
      [
        // the crown of thorns: down the crest, and one row each side
        ...[
          [0.31, 0.02, 0.085],
          [0.298, -0.055, 0.08],
          [0.26, -0.118, 0.075],
          [0.2, -0.16, 0.065],
        ].map(([y, z, l]) => {
          const d = [y - 0.15, z + 0.022],
            q = hypot(...d);
          return thorn([0, y - 0.015, z * 0.92], [0, y + (d[0] / q) * l, z + (d[1] / q) * l], 0.0145, S.iron2);
        }),
        thorn([0.075, 0.265, -0.0], [0.115, 0.355, 0.0], 0.0135, { ...S.iron2, mirror: true }),
        thorn([0.112, 0.215, -0.02], [0.182, 0.272, -0.025], 0.0125, { ...S.iron2, mirror: true }),
      ],
      170,
      0.0065,
    ),
  ];
  return { main };
}

function helm2() {
  const S = NIGHT;
  const skullD = [
    cut(domeD, (x, y) => -y - 0.03, { ...S.iron, uv: crackUV((x, y) => [0.5 + x / 0.3, (y + 0.02) / 0.34]) }, [0, 0.31]),
    ell(0.082, 0.05, 0.07, { p: [0, 0.03, 0.075], ...S.iron, k: 0.03 }), // jaw
    cap([0.045, 0.098, 0.122], [0.105, 0.1, 0.05], 0.017, 0.018, { ...S.iron2, k: 0.012, mirror: true }), // cheeks
    cap([0.012, 0.172, 0.13], [0.09, 0.178, 0.09], 0.016, 0.014, { ...S.iron2, k: 0.014, mirror: true }), // brow
    cap([0, 0.17, 0.135], [0, 0.105, 0.146], 0.01, 0.011, { ...S.iron2, k: 0.012 }),
    ell(0.031, 0.024, 0.034, { p: [0.044, 0.135, 0.135], r: [0, 0, -0.2], sub: true, k: 0.008, mirror: true }), // sockets
    ell(0.009, 0.02, 0.02, { p: [0.009, 0.083, 0.152], r: [0, 0, 0.25], sub: true, k: 0.004, mirror: true }), // nose
    // teeth
    field((x, y, z) => max(abs(y - 0.035 - 0.2 * abs(x)) - 0.026, abs(tri(x * 32) * 0.0156) - 0.0035, 0.09 - z, abs(x) - 0.062), [0, 1], { sub: true, k: 0.003 }),
  ];
  const tine = (a, h, r = 0.02) => {
    const x = sin(a) * 0.128,
      z = cos(a) * 0.15 - 0.022;
    return strand(
      [
        [x, 0.2, z],
        [x * 1.18, 0.2 + h * 0.6, z * 1.1 + 0.004],
        [x * 1.06, 0.2 + h, z * 1.02],
      ],
      (t) => mix(r, 0.002, t ** 0.9),
      { color: [0x1c1b23, 0x7a7682], metal: 1 },
    );
  };
  const main = [
    headPart(skullD, 620, 0.0065, { wear: 0.8 }),
    headPart([ell(0.09, 0.05, 0.05, { p: [0, 0.128, 0.06], ...BLACK })], 24, 0.012, { ao: 0, line: false }),
    headPart(
      [
        field(tailD, [-0.05, 0.1], S.iron),
        cut(grow(domeD, 0.012), (x, y, z) => abs(y - 0.212 - z * 0.05) - 0.017, S.iron2, [0.18, 0.24]),
      ],
      260,
      0.0075,
      { wear: 0.8 },
    ),
    // the crown: one tall tine over the brow, shorter ones behind it
    headPart(
      [
        tine(0, 0.27, 0.026),
        ...SIDES.flatMap((s) => [tine(s * 0.5, 0.15), tine(s * 0.95, 0.21, 0.023), tine(s * 1.5, 0.14), tine(s * 2.1, 0.19), tine(s * 2.75, 0.13)]),
      ],
      360,
      0.0065,
      { wear: 0.6 },
    ),
    // the eclipse he carries behind him
    headPart([cyl(0.2, 0.2, 0.008, 0.003, { p: [0, 0.25, -0.215], r: [PI / 2, 0, 0], color: 0x020103 })], 60, 0.01, { line: false, ao: 0, span: 0.5 }),
  ];
  const flare = (x, y, z) => {
    const X = x,
      Y = y - 0.25,
      a = atan2(X, Y),
      q = hypot(X, Y),
      out = 0.012 + 0.014 * sin(a * 3 + 1) ** 2 + 0.085 * max(0, 1 - abs(tri(a / (PI / 2)) * (PI / 4) * q) / 0.012) * step(0.29, 0.21, q);
    return max(abs(z + 0.219) - 0.0045, 0.197 - q, q - 0.2 - out);
  };
  const glow = [
    headPart([field(flare, [0.0, 0.5], { color: [0xff9a2c, 0xffd98a] })], 300, 0.007, { ao: 0, span: 0.55 }),
    headPart([sphere(0.0095, { p: [0.043, 0.135, 0.112], color: 0xffb648, mirror: true })], 40, 0.004, { ao: 0, span: 0.2 }),
  ];
  return { main, glow };
}

/* ==================== CHESTS: torso, shoulders, upper arms, belt and skirts ==================== */
const Y = FRAMES[B.torso].o[1],
  TC = [0, Y + 0.32, 0],
  inTorso = (p) => place(at([0, Y, 0]), p);
const A = SIZE.arm,
  W = SIZE.arm + SIZE.fore;
const armF = (s) => FRAMES[B['ua' + R_L(s)]],
  handF = (s) => FRAMES[B['ha' + R_L(s)]];
const along = (s) => {
  const F = armF(s);
  return (x, y, z) => -((x - F.o[0]) * F.y[0] + (y - F.o[1]) * F.y[1] + (z - F.o[2]) * F.y[2]);
};
const armSkin = (s) => {
  const n = R_L(s),
    f = along(s);
  return (x, y, z) => {
    const l = f(x, y, z);
    if (l < 0.12) return two('sh' + n, 'ua' + n, step(-0.03, 0.11, l));
    if (l < W - 0.06) return two('ua' + n, 'la' + n, step(A - 0.06, A + 0.06, l));
    return two('la' + n, 'ha' + n, step(W - 0.035, W + 0.03, l));
  };
};
const mid = (s, l) => {
  const F = armF(s);
  return F.o.map((v, i) => v - F.y[i] * l);
};
const spine = (x, y) => {
  const h = y - Y;
  if (h > 0.56) return two('torso', 'head', step(0.58, 0.76, h));
  return two('hips', 'torso', step(-0.06, 0.2, h));
};
// skin that runs unbroken from the chest down both arms
const limbs = { [-1]: along(-1), 1: along(1) };
const skinned = (x, y, z) => {
  const s = x < 0 ? -1 : 1,
    n = R_L(s),
    q = abs(x),
    l = limbs[s](x, y, z);
  if (l > 0.12 && q > 0.3) return armSkin(s)(x, y, z);
  if (q < 0.17 || y < Y + 0.24) return spine(x, y);
  const u = step(-0.03, 0.12, l) * step(0.21, 0.3, q),
    a = step(0.17, 0.3, q);
  return { [B['ua' + n]]: u, [B['sh' + n]]: a * (1 - u), [B.torso]: (1 - a) * (1 - u) };
};
const upperArm = (c, f = 1) => [
  ell(0.1 * f, 0.112, 0.1 * f, { p: [0.0, -0.03, 0], ...c, k: 0.05 }), // deltoid
  cap([0, 0, 0], [0, -A - 0.02, 0], 0.066 * f, 0.052 * f, { ...c, k: 0.03 }),
  ell(0.055 * f, 0.09, 0.054 * f, { p: [0, -0.165, 0.032], ...c, k: 0.02 }), // biceps
  ell(0.054 * f, 0.1, 0.05 * f, { p: [0, -0.15, -0.03], ...c, k: 0.02 }), // triceps
];
const trunk = (c) => [
  ell(0.155, 0.2, 0.108, { p: [0, 0.1, 0.0], ...c }), // waist
  ell(0.222, 0.18, 0.143, { p: [0, 0.36, -0.012], ...c, k: 0.1 }), // ribs
  cap([0.03, 0.5, -0.02], [0.235, 0.5, -0.015], 0.085, 0.08, { ...c, k: 0.06, mirror: true }), // shoulder girdle
  cap([0.02, 0.64, -0.035], [0.22, 0.54, -0.03], 0.052, 0.056, { ...c, k: 0.06, mirror: true }), // trapezius
];
const HP = FRAMES[B.hips].o[1],
  LC = [0, HP - 0.12, 0],
  inHips = (p) => place(at([0, HP, 0]), p);
const pelvisD = solid([ell(0.168, 0.12, 0.13, { p: [0, -0.02, -0.005] }), ell(0.085, 0.085, 0.07, { p: [0.075, -0.075, -0.06], k: 0.04, mirror: true })]);
const skirtSkin = (bone) => (x, y) => two('hips', bone, step(0.03, -0.07, y - HP));
// round the back he needs both the cloth's own swing and the thigh that pushes it
const skirt = (prims, bone, tris, cell = 0.0075, o = {}) => ({ cell, tris, span: 0.5, center: LC, prims: inHips(prims), skin: skirtSkin(bone), ...o });

// a loop of heavy cloth round the neck, deepest in front
const cowl = (c, r = 0.128, low = 0.06) =>
  field(
    (x, y, z) => {
      const q = hypot(x * 0.84, z + 0.014),
        a = atan2(x, z + 0.014),
        h = 0.602 + 0.012 * sin(a * 3 + 1) - low * bump(a, 0.8) + 0.01 * cos(a),
        w = hypot(max(0, abs(y - h) - 0.026), q - r + (y - h) * 0.5) - 0.029;
      return w - 0.008 * sin(a * 2 + y * 88 + 1.3 * sin(a * 3));
    },
    [0.5, 0.67],
    c,
  );

// shoulders: X points out along the shoulder and then down the arm, Y up out of it, Z to the front
const tilt = 0.5,
  PF = (s) => ({ o: [s * 0.312, Y + 0.505, -0.005], x: [s * cos(tilt), -sin(tilt), 0], y: [s * sin(tilt), cos(tilt), 0], z: [0, 0, 1] });
const shell = (x) => (x < 0 ? 0.19 * Math.sqrt(max(0, 1 - (x / 0.19) ** 2)) : mix(0.19, 0.104, step(-0.12, 0.42, x) * 1.35 - 0.12));
function pauldron(s, S, spikes) {
  const n = R_L(s),
    sk = (t) => () => two('sh' + n, 'ua' + n, t),
    on = (prims, tris, cell, t, o = {}) => ({ cell, tris, span: 0.42, center: PF(s).o, prims: place(PF(s), prims), skin: sk(t), ...o });
  const lames = [
    { a: 0.215, b: 0.315, col: S.iron, t: 0.85 },
    { a: 0.15, b: 0.25, col: S.iron2, t: 0.65 },
    { a: 0.085, b: 0.185, col: S.iron, t: 0.4 },
    { a: -0.2, b: 0.115, col: S.iron, t: 0 },
  ];
  const lip = (q, z) => q.b + (q.t ? 0.022 : 0.04) * bump(z, 0.055) - 0.3 * z * z,
    rad = (q, x, z) => shell(x) + (q.t ? 0.022 : 0.034) * step(q.b - 0.1, q.b + 0.03, x) + (q.t ? -0.003 : 0.006) + 0.01 * bump(z, 0.014) * (x > 0 ? 1 : 0),
    open = (x, y) => -y - 0.085 - 0.3 * max(0, x); // leave the armpit free
  const uv =
    S.n === 1
      ? (x, y, z) => [0.5 + 0.5 * clamp(0.5 + z / 0.4, 0.02, 0.98), 0.5 + 0.5 * clamp((x + 0.17) / 0.33, 0.02, 0.98)]
      : S.n === 2
        ? crackUV((x, y, z) => [0.5 + z / 0.42, (x + 0.18) / 0.34])
        : undefined;
  return [
    ...lames.map((q) =>
      on(
        [
          field((x, y, z) => max((hypot(y, z) - rad(q, x, z)) * 0.85, x - lip(q, z), q.a - x, open(x, y)), [-0.04, 0.2], { ...q.col, uv: q.t ? undefined : uv }),
        ],
        q.t ? 74 : 210,
        0.0095,
        q.t,
        { wear: 0.8 },
      ),
    ),
    ...lames.map((q) =>
      on(
        [
          field(
            (x, y, z) => max(abs(hypot(y, z) - rad(q, x, z)) * 0.85 - (q.t ? 0.006 : 0.0095), abs(x - lip(q, z)) - (q.t ? 0.0065 : 0.0115), open(x, y) - 0.004),
            [-0.05, 0.2],
            S.trim,
          ),
        ],
        q.t ? 56 : 90,
        0.007,
        q.t,
        { line: false },
      ),
    ),
    // the raised guard between shoulder and neck
    on(
      [
        field(
          (x, y, z) => max(abs(x + 0.135 + 0.34 * (y - 0.12) - 1.4 * z * z) - 0.008, (abs(z) / 0.115 + max(0, y - 0.1) / 0.2 - 1) * 0.075, 0.06 - y),
          [0.08, 0.3],
          { ...S.iron2, uv: S.n === 1 ? leafUV((x, y, z) => [0.5 + z / 0.26, (y - 0.06) / 0.24]) : undefined },
        ),
      ],
      70,
      0.0075,
      0,
      { wear: 1 },
    ),
    on(
      [
        field(
          (x, y, z) =>
            max(abs(x + 0.135 + 0.34 * (y - 0.12) - 1.4 * z * z) - 0.0115, abs((abs(z) / 0.115 + max(0, y - 0.1) / 0.2 - 1) * 0.075 + 0.003) - 0.0055, 0.08 - y),
          [0.08, 0.3],
          S.trim,
        ),
      ],
      80,
      0.0065,
      0,
      { line: false },
    ),
    on(
      spikes.map(([a, b, r]) => thorn(a, b, r, { color: S.n === 2 ? [0x1c1b23, 0x8a8794] : [0x4a474a, 0xaaa39a], metal: 1 })),
      24 * spikes.length,
      0.0075,
      0,
    ),
  ];
}
// a round plate that hangs in front of each armpit
const besagew = (S) =>
  SIDES.flatMap((s) => {
    const F = { o: [s * 0.196, Y + 0.425, 0.148], x: [0.9, 0, -s * 0.42], y: [0, 1, 0], z: [s * 0.42, 0, 0.9] },
      disc = (r, h, o) => cyl(r, r, h, 0.005, { r: [PI / 2, 0, 0], ...o });
    return [
      {
        cell: 0.0065,
        tris: 90,
        span: 0.1,
        center: F.o,
        skin: () => two('torso', 'sh' + R_L(s), 0.35),
        prims: place(F, [disc(0.056, 0.022, { ...S.iron, uv: wheelUV((x, y) => [0.5 + x / 0.124, 0.5 + y / 0.124]) }), ell(0.016, 0.016, 0.012, { p: [0, 0, 0.013], ...S.trim })]),
      },
    ];
  });

// everything under and over the breastplate that the two suits of plate share
function plate(S, spikes) {
  const under = [...trunk(MAIL), cap([0, 0.52, -0.012], [0, 0.69, 0.004], 0.08, 0.072, { ...MAIL, k: 0.045 })];
  const breastUV =
    S.n === 1
      ? (x, y) => [0.5 * clamp(abs(x) / 0.235, 0.012, 0.98), 0.5 + 0.5 * clamp((y - 0.11) / 0.42, 0.02, 0.98)]
      : crackUV((x, y) => [0.5 + x / 0.46, (y - 0.12) / 0.42]);
  const scale = (x, y) => 0.004 * cos(y * 150 + 2.4 * abs(sin(x * 34)));
  const cuirass = [
    ell(0.166, 0.2, 0.122, { p: [0, 0.1, 0.0], ...S.iron, uv: breastUV }),
    ell(0.236, 0.19, 0.162, { p: [0, 0.36, -0.006], ...S.iron, uv: breastUV, k: 0.1 }),
    cap([0.085, 0.4, 0.08], [0.09, 0.42, 0.08], 0.08, 0.08, { ...S.iron, uv: breastUV, k: 0.06, mirror: true }),
    cap([0, 0.14, 0.108], [0, 0.44, 0.158], 0.014, 0.014, { ...S.iron, uv: breastUV, k: 0.045 }), // the keel
  ];
  const raw = solid(cuirass),
    D = S.n === 2 ? (x, y, z) => raw(x, y, z) - scale(x, y) * step(0.3, 0.24, y) : raw;
  const edge = (x, y, z) => max(-0.005 + 0.06 * abs(x) - y, y - 0.535 + 1.1 * x * x + (z > 0 ? 0.02 : -0.02), abs(x) - 0.222);
  const band = (f, w, by = 0.0055) => cut(grow(D, by), (x, y, z) => max(abs(f(x, y, z)) - w, edge(x, y, z)), S.trim, [0.1, 0.55]);
  const lames = [0, 1, 2, 3].map((i) => ({ y1: 0.05 - 0.085 * i, y0: 0.05 - 0.085 * i - (i > 2 ? 0.135 : 0.115) }));
  const tasset = (s, q, i) => ({
    a0: s * 0.98,
    w: 0.118 + i * 0.004,
    ...q,
    r1: 0.196 + i * 0.019,
    r0: 0.222 + i * 0.019,
    th: 0.008,
    point: i > 2 ? 0.45 : 0.86,
    tip: i > 2 ? 0.6 : 0.3,
  });
  const cloth = { th: 0.007, point: 0.8, tip: 0.3, fold: 0.012 };
  return [
    // mail, wherever plate leaves a gap
    {
      cell: 0.0095,
      tris: 560,
      span: 0.66,
      center: TC,
      skin: skinned,
      prims: [...inTorso(under), ...SIDES.flatMap((s) => place(armF(s), upperArm(MAIL, 0.98)))],
      keep: ([x, y, z]) => max(D(x, y - Y, z), edge(x, y - Y, z)) > -0.006 && y > Y + 0.02,
    },
    {
      cell: 0.0085,
      tris: 520,
      span: 0.4,
      center: TC,
      skin: spine,
      wear: 0.7,
      prims: inTorso([{ ...cut(D, edge, S.iron, [0.0, 0.55]), uv: breastUV }]),
    },
    {
      cell: 0.0065,
      tris: 260,
      line: false,
      span: 0.4,
      center: TC,
      skin: spine,
      prims: inTorso([
        band((x, y) => y - 0.17 + 0.5 * abs(x) - 1.6 * x * x, 0.0065),
        band((x, y) => abs(x) - 0.2 - 0.05 * step(0.3, 0.1, y), 0.007),
        band((x, y, z) => (z > 0 ? y - 0.455 - 1.5 * x * x : 9), 0.018, 0.012),
      ]),
    },
    { cell: 0.0085, tris: 300, span: 0.28, center: [0, Y + 0.6, 0], prims: inTorso([cowl(S.cloth)]), skin: () => two('torso', 'head', 0.2) },
    // the mantle over the cloak's shoulders, with its embroidered hem
    ...[
      [S.cloth, 0.052, (x, y) => 0.335 + 0.85 * abs(x) - y, 200, undefined],
      [S.trim, 0.057, (x, y) => abs(0.352 + 0.85 * abs(x) - y) - 0.011, 110, false],
    ].map(([c, by, f, tris, line]) => ({
      cell: 0.0085,
      tris,
      line,
      span: 0.4,
      center: TC,
      skin: (x) => (abs(x) > 0.14 ? { [B.torso]: 0.7, [B['sh' + (x < 0 ? 'R' : 'L')]]: 0.3 } : { [B.torso]: 1 }),
      prims: inTorso([
        field(
          (x, y, z) =>
            max(abs(raw(x, min(y, 0.42), z * 0.92) + max(0, y - 0.42) * -0.1 - by) - (line === false ? 0.012 : 0.009), f(x, y), y - 0.61 + 0.5 * abs(x), z + 0.03, abs(x) - 0.23),
          [0.3, 0.6],
          line === false ? c : { ...c, disp: (x, y) => 0.005 * sin(y * 70 - abs(x) * 60) },
        ),
      ]),
    })),
    ...SIDES.flatMap((s) => pauldron(s, S, spikes)),
    ...besagew(S),
    // belts
    {
      cell: 0.0075,
      tris: 150,
      span: 0.26,
      center: [0, HP, 0],
      skin: only('hips'),
      prims: inHips([
        cut((x, y, z) => pelvisD(x, min(y, 0), z) - 0.022, (x, y, z) => abs(y - 0.075 + 0.02 * step(0.02, 0.16, z)) - 0.026, STRAP, [0.02, 0.12]),
        cut((x, y, z) => pelvisD(x, min(y, 0), z) - 0.032, (x, y, z) => max(abs(y - 0.035 - 0.22 * x) - 0.019, z < 0 ? 9 : -1), STRAP, [-0.02, 0.1]),
      ]),
    },
    {
      cell: 0.006,
      tris: 150,
      span: 0.3,
      center: [0, HP, 0.12],
      skin: skirtSkin('front'),
      line: false,
      prims: inHips([
        box(0.062, 0.062, 0.022, 0.006, { p: [-0.03, 0.058, 0.166], ...S.trim }),
        box(0.034, 0.034, 0.06, 0.004, { p: [-0.03, 0.058, 0.166], sub: true }),
        box(0.034, 0.2, 0.011, 0.004, { p: [0.062, -0.06, 0.192], r: [-0.16, 0.2, 0.04], ...STRAP }),
        box(0.037, 0.03, 0.014, 0.004, { p: [0.066, -0.155, 0.208], r: [-0.16, 0.2, 0.04], ...S.trim }),
      ]),
    },
    // tassets: four lames down each hip
    ...SIDES.flatMap((s) => {
      const b = 'sk' + R_L(s),
        uv = S.n === 2 ? crackUV((x, y, z) => [0.5 + z / 0.4, (y + 0.36) / 0.44]) : undefined;
      return [
        skirt(
          lames.map((q, i) => wrap(tasset(s, q, i), { ...(i % 2 ? S.iron : S.iron2), uv })),
          b,
          230,
          0.0075,
          { wear: 0.8 },
        ),
        skirt(
          lames.map((q, i) => hem(tasset(s, q, i), S.trim, i > 2 ? 0.0125 : 0.008)),
          b,
          230,
          0.0058,
          { line: false },
        ),
        // rags under them
        skirt([wrap({ a0: s * 1.15, w: 0.16, y1: 0, y0: -0.47, r1: 0.17, r0: 0.235, jag: 0.15, seed: s * 2 + 3, ...cloth }, S.cloth)], b, 120),
      ];
    }),
    // culet, mail and rags, front and back
    skirt([wrap({ a0: PI, w: 0.15, y1: 0.05, y0: -0.12, r1: 0.19, r0: 0.232, point: 0.2, tip: 0.6, th: 0.009 }, S.iron)], 'back', 60, 0.0085, { wear: 0.8 }),
    skirt([wrap({ a0: 0, w: 0.105, y1: 0.04, y0: -0.33, r1: 0.182, r0: 0.236, point: 0.12, tip: 0.55, th: 0.008 }, MAIL)], 'front', 80),
    skirt([wrap({ a0: PI, w: 0.19, y1: 0.02, y0: -0.3, r1: 0.18, r0: 0.24, point: 0.8, tip: 0.2, th: 0.008, jag: 0.05, seed: 1 }, MAIL)], 'back', 90),
    skirt([wrap({ a0: 0, w: 0.125, y1: 0.0, y0: -0.64, r1: 0.168, r0: 0.232, jag: 0.16, seed: 0.4, ...cloth, point: 0.45, tip: 0.4 }, S.cloth)], 'front', 170),
    skirt([wrap({ a0: PI, w: 0.17, y1: 0.0, y0: -0.6, r1: 0.168, r0: 0.25, jag: 0.17, seed: 2.2, ...cloth }, S.cloth)], 'back', 150),
  ];
}
const chest1 = () => ({
  main: plate(DUSK, [
    [[-0.05, 0.165, 0.0], [-0.03, 0.335, 0.0], 0.0235],
    [[0.055, 0.165, -0.0], [0.15, 0.32, -0.005], 0.0225],
  ]),
});
function chest2() {
  const S = NIGHT,
    main = plate(S, [
      [[-0.09, 0.15, 0.0], [-0.09, 0.37, 0.01], 0.026],
      [[-0.01, 0.175, 0.04], [0.03, 0.35, 0.07], 0.024],
      [[-0.01, 0.175, -0.05], [0.03, 0.34, -0.09], 0.024],
      [[0.07, 0.165, 0.0], [0.19, 0.33, 0.0], 0.026],
      [[0.12, 0.13, 0.06], [0.24, 0.22, 0.1], 0.02],
      [[0.12, 0.13, -0.06], [0.24, 0.22, -0.1], 0.02],
    ]),
    F = { o: [0, Y + 0.365, 0.176], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
  main.push(
    { cell: 0.006, tris: 90, span: 0.12, center: F.o, skin: only('torso'), line: false, prims: place(F, [tor(0.043, 0.0095, { r: [PI / 2, 0, 0], ...S.trim })]) },
    { cell: 0.007, tris: 60, span: 0.12, center: F.o, skin: only('torso'), line: false, ao: 0, prims: place(F, [ell(0.036, 0.036, 0.02, { color: 0x040306, metal: 1 })]) },
  );
  const ray = (x, y, z) => {
    const a = atan2(x, y),
      q = hypot(x, y);
    return max(abs(z + 0.004) - 0.006, 0.05 - q, q - 0.056 - 0.04 * max(0, 1 - (tri(a / (PI / 4)) * (PI / 8) * q) / 0.009));
  };
  return { main, glow: [{ cell: 0.0055, tris: 130, span: 0.14, center: F.o, ao: 0, skin: only('torso'), prims: place(F, [field(ray, [-0.1, 0.1], { color: 0xffb13c })]) }] };
}

function chest0() {
  const body = [
    ...trunk(SKIN),
    ell(0.115, 0.08, 0.055, { p: [0.095, 0.415, 0.1], r: [0.15, 0.3, 0.25], ...SKIN, k: 0.022, mirror: true }), // chest
    ell(0.055, 0.15, 0.075, { p: [0.155, 0.31, -0.05], r: [0, 0, -0.25], ...SKIN, k: 0.05, mirror: true }), // back
    ell(0.034, 0.03, 0.022, { p: [0.036, 0.255, 0.105], ...SKIN, k: 0.02, mirror: true }), // abdomen
    ell(0.034, 0.031, 0.022, { p: [0.036, 0.193, 0.102], ...SKIN, k: 0.02, mirror: true }),
    ell(0.033, 0.034, 0.022, { p: [0.034, 0.126, 0.097], ...SKIN, k: 0.02, mirror: true }),
    ell(0.03, 0.075, 0.05, { p: [0.12, 0.17, 0.05], r: [0, 0, 0.2], ...SKIN, k: 0.02, mirror: true }), // flanks
    cap([0, 0.52, -0.012], [0, 0.69, 0.004], 0.074, 0.063, { ...SKIN, k: 0.045 }), // neck
  ];
  const D = solid(body),
    cross = (x, y) => abs(abs(y - 0.33) - abs(x) * 1.12) * 0.67,
    link = (x, y) => 0.0085 + 0.0075 * abs(sin((abs(x) + abs(y - 0.33)) * 62));
  const cloth = { th: 0.008, tip: 0.25, point: 0.9, fold: 0.014, r1: 0.182, r0: 0.262 };
  const rag = (a0, w, y0, seed, bone, tris) => skirt([wrap({ a0, w, y1: 0.05, y0, jag: 0.17, seed, ...cloth }, RAG)], bone, tris, 0.008);
  const main = [
    { cell: 0.0095, tris: 900, span: 0.66, center: TC, skin: skinned, prims: [...inTorso(body), ...SIDES.flatMap((s) => place(armF(s), upperArm(SKIN)))] },
    // the pit harness: straps over both shoulders, and chains crossed over the heart
    {
      cell: 0.007,
      tris: 260,
      span: 0.4,
      center: TC,
      skin: spine,
      prims: inTorso([
        cut(grow(D, 0.013), (x, y) => max(abs(abs(x) - 0.135 + 0.12 * step(0.3, 0.55, y) * 0.3) - 0.027, 0.36 - y, y - 0.62), STRAP, [0.3, 0.62]),
        cut(grow(D, 0.012), (x, y, z) => abs(y - 0.3 + (z < 0 ? 0 : 9)) - 0.028, STRAP, [0.2, 0.4]),
      ]),
    },
    {
      cell: 0.006,
      tris: 420,
      line: false,
      span: 0.4,
      center: TC,
      skin: spine,
      wear: 1,
      prims: inTorso([
        cut(grow(D, 0.019), (x, y, z) => max(cross(x, y) - link(x, y), y - 0.53, 0.1 - y, -0.02 - z), PIT.iron2, [0.1, 0.6]),
        cut(grow(D, 0.021), (x, y, z) => max(abs(abs(x) - 0.13) - 0.024, abs(y - 0.475) - 0.02, -z), PIT.iron, [0.4, 0.5]),
      ]),
    },
    { cell: 0.009, tris: 280, span: 0.28, center: [0, Y + 0.6, 0], prims: inTorso([cowl(RAG, 0.126, 0.05)]), skin: () => two('torso', 'head', 0.2) },
    // one shoulder is all the iron they gave him
    ...pauldron(1, PIT, [
      [[-0.02, 0.17, 0.03], [0.0, 0.25, 0.04], 0.018],
      [[0.07, 0.16, 0.02], [0.13, 0.235, 0.03], 0.018],
    ]),
    {
      cell: 0.0075,
      tris: 80,
      span: 0.12,
      center: mid(-1, 0.17),
      skin: armSkin(-1),
      prims: place(armF(-1), [cyl(0.071, 0.078, 0.034, 0.006, { p: [0, -0.18, 0], ...STRAP }), cyl(0.066, 0.072, 0.03, 0.006, { p: [0, -0.225, 0], ...RAG })]),
    },
    // two broad belts, a buckle and a purse
    {
      cell: 0.0075,
      tris: 210,
      span: 0.3,
      center: [0, HP, 0],
      skin: only('hips'),
      prims: inHips([
        cut((x, y, z) => pelvisD(x, min(y, 0), z) - 0.03, (x, y) => abs(y - 0.085) - 0.036, LEATHER, [0.02, 0.12]),
        cut((x, y, z) => pelvisD(x, min(y, 0), z) - 0.038, (x, y) => abs(y - 0.022 - 0.16 * x) - 0.024, STRAP, [-0.03, 0.07]),
        box(0.09, 0.11, 0.055, 0.018, { p: [-0.185, -0.05, 0.075], r: [0, -0.9, 0], ...LEATHER }),
        box(0.094, 0.045, 0.062, 0.016, { p: [-0.187, -0.012, 0.077], r: [0, -0.9, 0], ...STRAP }),
      ]),
    },
    {
      cell: 0.006,
      tris: 110,
      span: 0.3,
      center: [0, HP, 0.12],
      line: false,
      skin: skirtSkin('front'),
      wear: 1,
      prims: inHips([
        box(0.084, 0.076, 0.022, 0.007, { p: [0.0, 0.085, 0.168], ...PIT.iron2 }),
        box(0.052, 0.044, 0.06, 0.004, { p: [0.0, 0.085, 0.168], sub: true }),
        box(0.036, 0.22, 0.012, 0.004, { p: [0.04, -0.075, 0.2], r: [-0.18, 0.15, 0.03], ...STRAP }),
      ]),
    },
    rag(0, 0.155, -0.46, 0.4, 'front', 190),
    rag(PI, 0.19, -0.44, 2.2, 'back', 190),
    rag(-1.45, 0.17, -0.37, 1.1, 'skR', 170),
    rag(1.45, 0.17, -0.37, 3.3, 'skL', 170),
  ];
  return { main };
}

/* ==================== GLOVES: the elbow and everything past it. The arm runs down its own -Y and folds towards +Z ==================== */
const foreArm = (c, f = 1) => [
  cap([0, -A + 0.01, 0], [0, -W, 0], 0.052 * f, 0.038 * f, c),
  ell(0.061 * f, 0.09, 0.057 * f, { p: [0.006, -A - 0.075, 0.004], ...c, k: 0.03 }),
];
// a closed fist around the hilt (Y), wrist at -Z
const fist = (c, f = 1) => [
  ell(0.034 * f, 0.048, 0.047 * f, { p: [-0.0, -0.002, -0.045], ...c }),
  ...[0, 1, 2, 3].map((i) => {
    const y = 0.036 - i * 0.0245;
    return tor(i === 3 ? 0.043 : 0.047, (i === 3 ? 0.0125 : 0.0145) * f, { p: [0, y, 0.002], ...c, k: 0.004, r: [0.05, 0, 0] });
  }),
  cap([0.03, 0.045, -0.045], [0.048, 0.055, 0.012], 0.0155 * f, 0.014 * f, { ...c, k: 0.012 }),
  cap([0.048, 0.055, 0.012], [0.012, 0.052, 0.05], 0.014 * f, 0.0115 * f, { ...c, k: 0.006 }),
];
const onArm = (s, prims, l, tris, cell = 0.0075, o = {}) => ({ cell, tris, span: 0.26, center: mid(s, l), skin: armSkin(s), prims: place(armF(s), prims), ...o });
const onHand = (s, prims, tris, cell = 0.0065, o = {}) => ({ cell, tris, span: 0.16, center: handF(s).o, skin: only('ha' + R_L(s)), prims: place(handF(s), prims), ...o });

function gloves0() {
  const main = SIDES.flatMap((s) => [
    onArm(s, foreArm(SKIN), 0.44, 90, 0.009),
    onHand(s, fist(SKIN), 210),
    onArm(s, [cyl(0.05, 0.068, 0.15, 0.008, { p: [0.002, -W + 0.08, 0.002], ...RAG, disp: (x, y) => 0.005 * sin(y * 120 + x * 40) })], 0.5, 110, 0.0075),
    // the chain he broke
    onArm(
      s,
      [
        field(
          (x, y, z) => {
            const a = atan2(x, z),
              yy = y + W - 0.05 - 0.014 * sin(a + s);
            return hypot(hypot(x, z) - 0.066, yy) - 0.0085 - 0.0055 * abs(sin(a * 7));
          },
          [-W, -W + 0.1],
          PIT.iron2,
        ),
      ],
      0.53,
      130,
      0.006,
      { line: false, wear: 1 },
    ),
  ]);
  main.push(
    // a plate strapped to the shield arm
    onArm(
      1,
      [
        cut(
          cyl(0.066, 0.088, 0.17, 0.006, { p: [0, -W + 0.105, 0] }).dist,
          (x, y, z) => max(z + 0.012, 0.052 - hypot(x, z) + 0.1 * (y + W - 0.02)),
          PIT.iron,
          [-W, -W + 0.2],
        ),
        thorn([0, -W + 0.15, -0.07], [0, -W + 0.165, -0.125], 0.015, PIT.iron2),
        thorn([0, -W + 0.09, -0.066], [0, -W + 0.105, -0.118], 0.015, PIT.iron2),
      ],
      0.47,
      120,
      0.0075,
      { wear: 1 },
    ),
  );
  return { main };
}
function gauntlets(S, claw = 0) {
  const vamb = cyl(0.056, 0.079, 0.2, 0.006, { p: [0, -W + 0.095, 0], disp: (x, y, z) => 0.011 * step(0.02, -0.03, z) - 0.0 + 0.008 * bump(x, 0.012) * step(0, -0.03, z) }).dist;
  const uv = S.n === 1 ? leafUV((x, y) => [0.5 + x / 0.17, (y + W + 0.005) / 0.2]) : crackUV((x, y) => [0.5 + x / 0.3, (y + W) / 0.5]);
  return SIDES.flatMap((s) => [
    onArm(s, foreArm(MAIL, 1.02), 0.36, 60, 0.0095, { keep: ([x, y, z]) => along(s)(x, y, z) < W - 0.16 }),
    onHand(
      s,
      [
        ...fist({ color: S.iron2.color, metal: 1 }, 1.1),
        // the plate over the back of the hand, and the bell of the cuff
        cap([0, 0.03, -0.062], [0, -0.03, -0.062], 0.03, 0.03, { ...S.iron2, k: 0.012 }),
        ...(claw ? [0, 1, 2].map((i) => thorn([0.0, 0.034 - i * 0.027, 0.05], [0.0, 0.036 - i * 0.03, 0.092], 0.0125, S.trim)) : []),
      ],
      250,
      0.0065,
      { wear: 0.6 },
    ),
    onArm(
      s,
      [
        cut(vamb, () => -1, { ...S.iron, uv }, [-W, -W + 0.2]),
        cyl(0.078, 0.054, 0.05, 0.006, { p: [0, -W - 0.012, 0], ...S.iron2 }),
        // elbow: a cup with a point, and a wing on the outside to turn a blade
        ell(0.07, 0.066, 0.06, { p: [0, -A - 0.004, -0.022], ...S.iron2 }),
        thorn([0, -A, -0.06], [0, -A + 0.03, -0.135 - claw * 0.03], 0.03, { ...S.iron2, k: 0.02 }),
        ell(0.012, 0.06, 0.062, { p: [s * 0.072, -A - 0.004, 0.006], r: [0, 0, s * 0.22], ...S.iron }),
      ],
      0.44,
      330,
      0.0075,
      { wear: 0.9 },
    ),
    onArm(
      s,
      [
        cut(grow(vamb, 0.0045), (x, y) => abs(y + W - 0.183 - 0.0 * x) - 0.0095, S.trim, [-W, -W + 0.2]),
        cut(grow(vamb, 0.0045), (x, y) => abs(y + W - 0.012) - 0.0075, S.trim, [-W, -W + 0.2]),
        tor(0.079, 0.0065, { p: [0, -W - 0.034, 0], ...S.trim }),
        cut(ell(0.0755, 0.071, 0.0655, { p: [0, -A - 0.004, -0.022] }).dist, (x, y, z) => abs(y + A + 0.004 - 0.35 * (z + 0.02)) - 0.0065, S.trim, [-A - 0.05, -A + 0.05]),
      ],
      0.45,
      260,
      0.006,
      { line: false },
    ),
  ]);
}
const gloves1 = () => ({ main: gauntlets(DUSK) }),
  gloves2 = () => ({ main: gauntlets(NIGHT, 1) });

/* ==================== BOOTS: the legs, whole ==================== */
const legSkin = (x, y) => {
  const n = x < 0 ? 'R' : 'L',
    h = y - HP,
    k = -0.05 - SIZE.thigh;
  if (h > -0.2) {
    const t = step(0.02, -0.14, h),
      m = step(-0.05, 0.05, x) * t; // the legs share the crotch
    return { [B.hips]: 1 - t, [B.thL]: m, [B.thR]: t - m };
  }
  return two('th' + n, 'sn' + n, step(k + 0.07, k - 0.07, h));
};
const trousers = (c, tris = 200) => ({
  cell: 0.012,
  tris,
  span: 0.55,
  center: [0, HP - 0.25, 0],
  skin: legSkin,
  prims: inHips([
    ell(0.168, 0.12, 0.13, { p: [0, -0.02, -0.005], ...c }),
    ell(0.085, 0.085, 0.07, { p: [0.075, -0.075, -0.06], ...c, k: 0.04, mirror: true }),
    cap([0.1, -0.06, 0], [SIZE.hipX, -0.05 - SIZE.thigh, 0], 0.108, 0.066, { ...c, mirror: true, k: 0.03 }),
    ell(0.08, 0.17, 0.078, { p: [0.112, -0.2, 0.038], ...c, k: 0.04, mirror: true }),
    ell(0.07, 0.15, 0.06, { p: [0.105, -0.24, -0.04], ...c, k: 0.04, mirror: true }),
  ]),
});
const eachLeg = (f) =>
  SIDES.flatMap((s) => {
    const n = R_L(s),
      K = FRAMES[B['sn' + n]].o,
      F = FRAMES[B['ft' + n]].o,
      skin = (x, y) => two('sn' + n, 'ft' + n, step(F[1] + 0.055, F[1] - 0.015, y));
    return f({
      s,
      shin: (prims, tris, cell = 0.0095, o = {}) => ({ cell, tris, span: 0.36, center: [K[0], K[1] - 0.2, 0], skin, prims: place(at(K), prims), ...o }),
      knee: (prims, tris, cell = 0.0085, o = {}) => ({ cell, tris, span: 0.22, center: K, skin: only('sn' + n), prims: place(at(K), prims), ...o }),
      thigh: (prims, tris, cell = 0.0095, o = {}) => ({ cell, tris, span: 0.3, center: [K[0], K[1] + 0.18, 0], skin: only('th' + n), prims: place(at(K), prims), ...o }),
      foot: (prims, tris, cell = 0.009, o = {}) => ({
        cell,
        tris,
        span: 0.32,
        center: [F[0], F[1], 0.06],
        skin,
        prims: place({ o: F, x: [s, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, [...prims, field((x, y) => y + 0.084, [0, 1], { sub: true })]),
        ...o,
      }),
    });
  });
const calf = (c, f = 1) => [
  cap([0, -0.06, 0.0], [0, -0.42, -0.012], 0.068 * f, 0.05 * f, c),
  ell(0.074 * f, 0.125, 0.068 * f, { p: [0, -0.13, -0.03], ...c, k: 0.03 }),
];

function boots0() {
  const main = [
    trousers({ color: [0x33291f, 0x54432f] }),
    ...eachLeg(({ shin, knee, foot }) => {
      const D = solid(calf(RAG));
      return [
        shin(calf({ ...RAG, disp: (x, y) => 0.004 * sin(y * 95 + x * 30) }), 130, 0.01),
        shin(
          [cut(grow(D, 0.018), (x, y, z) => max(-0.0 - z + 0.4 * abs(x) - 0.02, y + 0.07 - 0.35 * abs(x), -0.37 - y), { ...PIT.iron, disp: (x) => 0.012 * bump(x, 0.014) }, [-0.4, -0.05])],
          110,
          0.0085,
          { wear: 1 },
        ),
        shin([-0.13, -0.31].map((y) => cut(grow(D, 0.022), (x, q) => abs(q - y) - 0.012, STRAP, [y - 0.02, y + 0.02])), 80, 0.0075, { line: false }),
        knee([ell(0.066, 0.07, 0.04, { p: [0, 0.012, 0.052], ...PIT.iron2 }), cap([0, 0.0, 0.085], [0, 0.03, 0.098], 0.016, 0.012, { ...PIT.iron2, k: 0.02 })], 80, 0.0085, { wear: 1 }),
        foot(
          [
            cap([0, 0.06, -0.012], [0, -0.03, -0.008], 0.062, 0.054, LEATHER),
            cap([0, -0.035, -0.025], [0.004, -0.05, 0.145], 0.052, 0.044, { ...LEATHER, k: 0.03 }),
            ell(0.05, 0.04, 0.06, { p: [0.004, -0.05, 0.15], ...LEATHER, k: 0.02 }),
            cyl(0.066, 0.068, 0.022, 0.006, { p: [0, 0.02, -0.01], ...STRAP }),
          ],
          150,
        ),
      ];
    }),
  ];
  return { main };
}
function greaves(S, wings = 0) {
  const chev = (y, x, at, k = 1) => -0.007 * bump(y - at + k * abs(x), 0.0055); // a V cut across the leg
  return [
    trousers(MAIL, 130),
    ...eachLeg(({ s, shin, knee, thigh, foot }) => {
      const D = solid([...calf(S.iron, 1.06), cap([0, -0.05, 0.052], [0, -0.38, 0.036], 0.02, 0.014, { k: 0.045 })]);
      const cut1 = (x, y) => max(-0.4 - y, y + 0.035 - 0.0 * x);
      const uv = S.n === 1 ? leafUV((x, y) => [0.5 + x / 0.2, (y + 0.42) / 0.3]) : crackUV((x, y) => [0.5 + x / 0.4, (y + 0.42) / 0.75]);
      const thighD = (x, y, z) => {
        const t = clamp(y / 0.36);
        return hypot(x + s * 0.006 * t, z - 0.012 * t) - mix(0.078, 0.122, t ** 0.8) - 0.012 * bump(x, 0.02) * step(0, 0.05, z);
      };
      const feather = (o, d, l, c) =>
        strand([o, [o[0] + d[0] * l * 0.5 + s * 0.02, o[1] + d[1] * l * 0.5, o[2] + d[2] * l * 0.5], o.map((v, i) => v + d[i] * l)], (t) => mix(0.013, 0.002, t), c);
      return [
        shin(
          [field((x, y, z) => max(D(x, y, z) - chev(y, x, -0.09) - chev(y, x, -0.135) * step(0, 0.03, z), cut1(x, y)), [-0.42, -0.03], { ...S.iron, uv })],
          220,
          0.0085,
          { wear: 0.8 },
        ),
        shin(
          [
            cut(grow(D, 0.006), (x, y, z) => max(abs(y + 0.17 - 1.1 * abs(x) + 0.0) - 0.0065, 0.01 - z), S.trim, [-0.2, -0.05]),
            cut(grow(D, 0.007), (x, y, z) => abs(y + 0.385 + z * 0.3) - 0.0085, S.trim, [-0.42, -0.35]),
            cut(grow(D, 0.007), (x, y) => abs(y + 0.045) - 0.008, S.trim, [-0.06, 0]),
          ],
          190,
          0.0065,
          { line: false },
        ),
        thigh(
          [field((x, y, z) => max(thighD(x, y, z) - [0.11, 0.18, 0.25].reduce((q, h) => q + chev(y, x, h + 0.05, 0.9), 0) * step(0, 0.04, z), 0.045 - y, y - 0.33), [0.03, 0.33], S.iron)],
          150,
          0.0095,
          { wear: 0.8 },
        ),
        thigh([cut(grow(thighD, 0.005), (x, y, z) => max(abs(y - 0.12 + 0.9 * abs(x)) - 0.006, 0.02 - z), S.trim, [0.05, 0.15])], 50, 0.0065, { line: false }),
        knee(
          [
            ell(0.072, 0.074, 0.05, { p: [0, 0.008, 0.05], ...S.iron2, uv: S.n === 1 ? leafUV((x, y) => [0.5 + x / 0.17, (y + 0.09) / 0.2]) : undefined }),
            cap([0, -0.045, 0.085], [0, 0.07, 0.088], 0.013, 0.012, { ...S.iron2, k: 0.03 }),
            // the wing at the outside of the knee
            ell(0.01, 0.062, 0.052, { p: [s * 0.078, 0.004, 0.012], r: [0.5, 0, s * 0.14], ...S.iron }),
          ],
          150,
          0.0075,
          { wear: 0.9 },
        ),
        knee(
          [
            cut(ell(0.077, 0.079, 0.055, { p: [0, 0.008, 0.05] }).dist, (x, y, z) => max(abs(abs(y - 0.008) - 0.052) - 0.0065, 0.03 - z), S.trim, [-0.07, 0.08]),
            ...(wings
              ? [0, 1, 2, 3].map((i) => feather([s * 0.07, 0.01 - i * 0.014, 0.0], [s * 0.35, 0.75 - i * 0.24, -0.62], 0.19 - i * 0.025, i % 2 ? S.trim : S.iron2))
              : [thorn([0, 0.06, 0.09], [0, 0.125, 0.12], 0.017, S.trim)]),
          ],
          wings ? 190 : 110,
          0.0065,
          { line: false },
        ),
        foot(
          [
            cap([0, 0.06, -0.012], [0, -0.03, -0.008], 0.062, 0.056, S.iron),
            cap([0, -0.03, -0.025], [0.004, -0.046, 0.14], 0.054, 0.044, { ...S.iron, k: 0.03, disp: (x, y, z) => -0.005 * bump(tri(z * 17), 0.22) }),
            cap([0.004, -0.05, 0.14], [0, -0.058, 0.265], 0.046, 0.007, { ...S.iron2, k: 0.02 }),
            cap([0.002, 0.0, 0.03], [0.0, -0.038, 0.2], 0.014, 0.01, { ...S.iron2, k: 0.03 }),
          ],
          210,
          0.0085,
          { wear: 0.9 },
        ),
        ...(wings
          ? [
              foot(
                [0, 1, 2].map((i) =>
                  strand(
                    [
                      [0.055, 0.03 - i * 0.012, -0.02],
                      [0.09, 0.07 - i * 0.03, -0.09],
                      [0.085, 0.13 - i * 0.05, -0.17 + i * 0.02],
                    ],
                    (t) => mix(0.013, 0.002, t),
                    i % 2 ? S.iron2 : S.trim,
                  ),
                ),
                80,
                0.0065,
              ),
            ]
          : []),
      ];
    }),
  ];
}
const boots1 = () => ({ main: greaves(DUSK) }),
  boots2 = () => ({ main: greaves(NIGHT, 1) });

/* ==================== everything together ==================== */
const PIECES = { helm0, helm1, helm2, chest0, chest1, chest2, gloves0, gloves1, gloves2, boots0, boots1, boots2 };
const LOW = { helm: 130, chest: 420, gloves: 130, boots: 230 };
const made = {};
function piece(name) {
  if (made[name]) return made[name];
  const q = PIECES[name]();
  // one plain figure for the shadow and for the shape seen through walls: every bone from whichever part is closest
  const S = q.main.filter((p) => p.line !== false && p.tris > 49),
    L = S.map((p) => ({ d: solid(p.prims), s: p.skin }));
  q.low = [
    {
      cell: 0.018,
      tris: LOW[name.slice(0, -1)],
      span: 1.25,
      center: [0, 1.1, 0],
      ao: 0,
      slack: 0.05,
      prims: S.flatMap((p) => p.prims).filter((p) => !p.sub),
      skin: (x, y, z) => {
        let b = 9,
          s;
        for (const p of L) {
          const d = abs(p.d(x, y, z));
          if (d < b) [b, s] = [d, p.s];
        }
        return s(x, y, z);
      },
    },
  ];
  return (made[name] = q);
}
const nearest = (parts) => (x, y, z) => {
  let d = 1e3;
  for (const p of parts) if (p.prims) for (const q of p.prims) if (!q.sub) d = min(d, q.dist(x, y, z));
  return d;
};

if (!isMainThread) {
  parentPort.on('message', ([name, key, i]) => {
    const parts = piece(name)[key];
    parentPort.postMessage([name, key, i, meshPart(parts[i], nearest(parts))]);
  });
} else {
  const t = Date.now(),
    asked = process.argv.slice(2),
    names = asked.length ? asked : Object.keys(PIECES),
    jobs = names.flatMap((n) => Object.entries(piece(n)).flatMap(([k, parts]) => parts.map((p, i) => [n, k, i])));
  // the slow ones first, so nobody waits for one at the end
  const cost = ([n, k, i]) => {
    const p = piece(n)[k][i];
    return (p.prims.length * (k === 'low' ? 3 : 1) * (p.span ?? 1) ** 2) / p.cell ** 2;
  };
  jobs.sort((a, b) => cost(b) - cost(a));
  const done = {};
  let left = jobs.length;
  await new Promise((ok, no) => {
    for (let i = 0; i < min(jobs.length, max(1, os.availableParallelism() - 4)); i++) {
      const w = new Worker(fileURLToPath(import.meta.url), { workerData });
      const next = () => (jobs.length ? w.postMessage(jobs.shift()) : w.terminate());
      w.on('message', ([n, k, j, m]) => {
        (done[n + k] ??= [])[j] = m;
        next();
        if (!--left) ok();
      });
      w.on('error', no);
      next();
    }
  });
  let out = {};
  if (asked.length) out = (await import('../js/mesh/hero.js')).default;
  for (const n of names)
    for (const [k, parts] of Object.entries(piece(n))) {
      const M = build(parts.map((p, i) => ({ line: p.line, mesh: done[n + k][i] })));
      done[n + k].forEach((m, i) => m.i.length || console.warn(`${n} ${k} ${i} is empty`));
      (out[n] ??= {})[k] = pack(M, true);
      console.log(`${n}.${k}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`);
    }
  save('hero', out, t);
}
