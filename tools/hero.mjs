// Sculpts the gladiator, standing with his arms out, on the bones in js/herorig.js. Four things he can change (helm, chest, gloves,
// boots), each in three looks: 0 the pit gladiator, 1 the Duskborn champion, 2 the eclipse sovereign. js/hero.js puts them together.
//   node tools/hero.mjs                 everything, on as many threads as the machine can spare
//   node tools/hero.mjs helm1 chest1    only these; the rest stays as it is in js/mesh/hero.js
import os from 'os';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { fileURLToPath } from 'url';
import { build, meshPart, pack, save, ell, cap, box, tor, cyl, field, place, solid } from './sculpt.mjs';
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
// soot-blackened iron, old bronze and charcoal wool: the same for all three suits
const LEATHER = { color: [0x2a1a16, 0x523329] },
  STRAP = { color: [0x38211b, 0x633f31] },
  WOOL = { color: [0x121115, 0x2b2930] },
  MAIL = { color: [0x1b1a1e, 0x47454a], metal: 0.5 },
  BLACK = { color: 0x000000 };
// 0 what the pit hands out: plain, rusty, a thin line of bronze. 1 the Duskborn champion's, engraved. 2 the eclipse sovereign's.
const PIT = { n: 0, iron: metal([0x1e1c1f, 0x413e41], 0.7), iron2: metal([0x262427, 0x4d4a4c], 0.7), trim: metal([0x57472d, 0x8f7348], 0.3), cloth: WOOL };
const DUSK = { n: 1, iron: metal([0x1a191e, 0x3b3a41], 0.3), iron2: metal([0x232228, 0x4a4850], 0.3), trim: metal([0x6b5534, 0xa3845a], 0), cloth: WOOL };
const NIGHT = {
  n: 2,
  iron: metal([0x15141b, 0x33313d], 0),
  iron2: metal([0x1f1e27, 0x454350], 0),
  trim: metal([0x7a5c2e, 0xc79f57], 0),
  cloth: { color: [0x100d17, 0x2d2638] },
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
  BIG = 0.94,
  inHead = (p) =>
    place({ o: [0, HY, 0.006], x: [1 / BIG, 0, 0], y: [0, 1 / BIG, 0], z: [0, 0, 1 / BIG] }, p).map((q) => ({ ...q, dist: (x, y, z) => q.dist(x, y, z) * BIG })),
  headSkin = only('head');
const headPart = (prims, tris, cell = 0.0075, o = {}) => ({ cell, tris, span: 0.32, center: HC, skin: headSkin, prims: inHead(prims), ...o });

// the shape every helm starts from: a skull with a sallet's tail behind
const domeD = ell(0.126, 0.146, 0.15, { p: [0, 0.16, -0.022], disp: (x, y, z) => 0.0035 * cos(atan2(x, max(0.02, y + 0.09)) * 7) * step(0.03, -0.05, z) }).dist;
const tailD = (x, y, z) => {
  const q = hypot(x / 0.92, z + 0.022),
    r = 0.139 + 0.05 * step(0.07, -0.05, y);
  return max((q - r - 0.007) * 0.9, y - 0.1, -0.05 - y + 0.25 * max(0, z + 0.02), z - 0.045);
};
const visorUV = (x, y) => [0.5 * clamp(abs(x) / 0.13, 0.03, 0.98), 0.5 * clamp((y + 0.09) / 0.45, 0.03, 0.98)];
// the prow: two flat faces that meet in an edge down the middle
const prow = (x, z, out) => (abs(x) * 0.62 + (z - out)) * 0.85;

// A visor shut over nothing: whoever is inside, nobody sees him. tall: how high the brow plate climbs. crown: the thorns along the
// crest, [bearing from the top towards the back, length].
function visorHelm(S, { tall = 1, crown = [], sides = [] }) {
  const visorD = (x, y, z) =>
    max(
      prow(x, z, 0.172 + 0.1 * (y - 0.12)),
      abs(x) - 0.112 - 0.25 * (y - 0.1),
      y - 0.118 + abs(x) * 0.06,
      (-0.082 + abs(x) * 1.05 - y) * 0.7,
      -0.02 - z,
    );
  const spire = (x) =>
      mix(0.205, 0.27, tall) + 0.12 * tall * max(0, 1 - abs(x) / 0.045) + 0.045 * tall * max(0, 1 - abs(abs(x) - 0.108) / 0.035) - mix(0.2, 0.6, tall) * min(abs(x), 0.07),
    browEdge = (x, y, z) => max(0.148 - abs(x) * 0.06 - y, (y - spire(x)) * 0.5, 0.0 - z),
    browS = (x, y, z) => max(prow(x, z, 0.196 - 0.34 * max(0, y - 0.15)), abs(x) - 0.131 + 0.12 * max(0, y - 0.15)),
    browD = (x, y, z) => max(browS(x, y, z), -browS(x, y, z) - 0.016, 0.01 - z),
    top = spire(0) - 0.012;
  const brow = S.n === 2 ? crackUV((x, y) => [0.5 + x / 0.3, (y - 0.1) / 0.34]) : S.n ? visorUV : undefined;
  return [
    // darkness, for the slit to look into
    headPart([ell(0.108, 0.115, 0.118, { p: [0, 0.135, 0.0], ...BLACK })], 60, 0.012, { ao: 0, line: false }),
    headPart(
      [
        cut(domeD, (x, y, z) => max(z > 0.02 ? min(y - 0.02, 0.19 - y) : -1, -y - 0.03), S.iron, [0, 0.31]),
        cap([0, 0.29, 0.06], [0, 0.17, -0.172], 0.011, 0.011, { ...S.iron, k: 0.02 }),
        field(tailD, [-0.05, 0.1], S.iron),
      ],
      420,
      0.0085,
      { wear: 0.35 },
    ),
    headPart([field(visorD, [-0.09, 0.13], { ...S.iron2, uv: visorUV })], 130, 0.0075, { wear: 0.5 }),
    headPart([cut(browD, browEdge, { ...S.iron, uv: brow }, [0.13, 0.36])], 200, 0.0065, { wear: 0.45 }),
    headPart(
      [
        // bronze along the plates' edges, down the prow and over the crest
        cut(grow(browD, 0.0045), (x, y, z) => max(abs(browEdge(x, y, z) + 0.004) - 0.006, -0.0 - z), S.trim, [0.13, 0.36]),
        cut(grow(visorD, 0.004), (x, y, z) => max(abs((-0.082 + abs(x) * 1.05 - y) * 0.7 + 0.004) - 0.0055, 0.055 - z), S.trim, [-0.08, 0.1]),
        cap([0, 0.112, 0.173], [0, -0.072, 0.153], 0.0075, 0.0075, S.trim),
        cap([0, 0.15, 0.194], [0, top, 0.194 - 0.34 * (top - 0.15)], 0.0095, 0.007, S.trim),
        ...(tall > 0.6 ? [cap([0, top, 0.196 - 0.34 * (top - 0.15)], [0, top + 0.09, 0.17 - 0.34 * (top - 0.08)], 0.0125, 0.0015, S.trim)] : []),
        ...[[0.298, 0.03], [0.307, -0.022], [0.298, -0.075], [0.264, -0.127], [0.222, -0.16]].flatMap(([y, z], i, a) =>
          i ? [cap([0, a[i - 1][0], a[i - 1][1]], [0, y, z], 0.0085, 0.0085, { ...S.trim, k: 0.004 })] : [],
        ),
        cyl(0.022, 0.02, 0.022, 0.004, { p: [0.13, 0.135, 0.012], r: [0, 0, PI / 2], ...S.trim, mirror: true }),
      ],
      560,
      0.0052,
      { line: false },
    ),
    // the crown of thorns, swept back along the crest
    headPart(
      crown.map(([a, l]) => {
        const p = [0, 0.16 + 0.142 * cos(a), -0.022 - 0.146 * sin(a)],
          b = a + 0.3,
          c = a + 0.62;
        return strand([p, [0, p[1] + cos(b) * l * 0.55, p[2] - sin(b) * l * 0.55], [0, p[1] + cos(c) * l, p[2] - sin(c) * l]], (t) => mix(0.0155, 0.0012, t ** 0.9), S.iron2);
      }),
      26 * crown.length,
      0.0062,
      { wear: 0.4 },
    ),
    ...(sides.length
      ? [
          headPart(
            sides.map(([a, b]) => thorn(a, b, 0.0135, { ...S.iron2, mirror: true })),
            50 * sides.length,
            0.0065,
          ),
        ]
      : []),
  ];
}
const row = (n, l) => Array.from({ length: n }, (_, i) => [mix(-0.22, 1.72, i / (n - 1)), l * (1 - 0.42 * (i / (n - 1)) ** 1.5 - 0.22 * (i ? 0 : 1))]);
const helm0 = () => ({ main: visorHelm(PIT, { tall: 0.25, crown: row(5, 0.088) }) });
const helm1 = () => ({
  main: visorHelm(DUSK, {
    crown: row(7, 0.125),
    sides: [
      [
        [0.075, 0.265, -0.0],
        [0.115, 0.355, -0.03],
      ],
      [
        [0.112, 0.215, -0.02],
        [0.182, 0.272, -0.055],
      ],
    ],
  }),
});
function helm2() {
  const S = NIGHT;
  const tine = (a, h, r = 0.02) => {
    const x = sin(a) * 0.128,
      z = cos(a) * 0.15 - 0.022;
    return strand(
      [
        [x, 0.2, z],
        [x * 1.18, 0.2 + h * 0.6, z * 1.1 + 0.004],
        [x * 1.06, 0.2 + h, z * 1.02 - 0.03],
      ],
      (t) => mix(r, 0.002, t ** 0.9),
      S.iron2,
    );
  };
  const main = [
    ...visorHelm(S, { tall: 0.8, crown: row(5, 0.13).slice(1) }),
    headPart([cut(grow(domeD, 0.012), (x, y, z) => max(abs(y - 0.212 - z * 0.05) - 0.015, z - 0.05), S.trim, [0.18, 0.24])], 130, 0.0075, { wear: 0.4 }),
    // the crown: the brow's spire in the middle, and tines round the rest of the head
    headPart(
      SIDES.flatMap((s) => [tine(s * 0.62, 0.17), tine(s * 1.05, 0.23, 0.023), tine(s * 1.55, 0.16), tine(s * 2.1, 0.2), tine(s * 2.7, 0.14)]),
      330,
      0.0065,
      { wear: 0.3 },
    ),
    // the eclipse he carries behind him
    headPart([cyl(0.2, 0.2, 0.013, 0.003, { p: [0, 0.25, -0.232], r: [PI / 2, 0, 0], color: 0x020103 })], 60, 0.01, { line: false, ao: 0, span: 0.5 }),
  ];
  const flare = (x, y, z) => {
    const X = x,
      Y = y - 0.25,
      a = atan2(X, Y),
      q = hypot(X, Y),
      out = 0.012 + 0.014 * sin(a * 3 + 1) ** 2 + 0.085 * max(0, 1 - abs(tri(a / (PI / 2)) * (PI / 4) * q) / 0.012) * step(0.29, 0.21, q);
    return max(abs(z + 0.239) - 0.0045, 0.197 - q, q - 0.2 - out);
  };
  return { main, glow: [headPart([field(flare, [0.0, 0.5], { color: [0xff9a2c, 0xffd98a] })], 300, 0.007, { ao: 0, span: 0.55 })] };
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
  if (l > 0.12 && q > 0.265) return armSkin(s)(x, y, z);
  if (q < 0.14 || y < Y + 0.24) return spine(x, y);
  const u = step(-0.03, 0.12, l) * step(0.2, 0.265, q),
    a = step(0.14, 0.26, q);
  return { [B['ua' + n]]: u, [B['sh' + n]]: a * (1 - u), [B.torso]: (1 - a) * (1 - u) };
};
const upperArm = (c, f = 1) => [
  ell(0.088 * f, 0.108, 0.094 * f, { p: [0.0, -0.03, 0], ...c, k: 0.04 }), // deltoid
  cap([0, 0, 0], [0, -A - 0.02, 0], 0.066 * f, 0.052 * f, { ...c, k: 0.03 }),
  ell(0.055 * f, 0.09, 0.054 * f, { p: [0, -0.165, 0.032], ...c, k: 0.02 }), // biceps
  ell(0.054 * f, 0.1, 0.05 * f, { p: [0, -0.15, -0.03], ...c, k: 0.02 }), // triceps
];
const trunk = (c) => [
  ell(0.158, 0.2, 0.112, { p: [0, 0.1, 0.0], ...c }), // waist
  ell(0.222, 0.18, 0.15, { p: [0, 0.37, -0.012], ...c, k: 0.1 }), // ribs
  cap([0.03, 0.495, -0.02], [0.2, 0.495, -0.015], 0.088, 0.08, { ...c, k: 0.06, mirror: true }), // shoulder girdle
  cap([0.02, 0.585, -0.03], [0.19, 0.52, -0.03], 0.05, 0.052, { ...c, k: 0.06, mirror: true }), // trapezius
];
const HP = FRAMES[B.hips].o[1],
  LC = [0, HP - 0.12, 0],
  inHips = (p) => place(at([0, HP, 0]), p);
const pelvisD = solid([ell(0.176, 0.12, 0.135, { p: [0, -0.02, -0.005] }), ell(0.09, 0.09, 0.075, { p: [0.082, -0.075, -0.06], k: 0.04, mirror: true })]);
const skirtSkin = (bone) => (x, y) => two('hips', bone, step(0.03, -0.07, y - HP));
// round the back he needs both the cloth's own swing and the thigh that pushes it
const skirt = (prims, bone, tris, cell = 0.0075, o = {}) => ({ cell, tris, span: 0.5, center: LC, prims: inHips(prims), skin: skirtSkin(bone), ...o });

// a loop of heavy cloth over the collarbones, deepest in front; the gorget stands up out of it
const cowl = (c, r = 0.168, low = 0.022) =>
  field(
    (x, y, z) => {
      const q = hypot(x * 0.84, z + 0.014),
        a = atan2(x, z + 0.014),
        h = 0.532 + 0.008 * sin(a * 3 + 1) - low * bump(a, 0.8) - 0.012 * cos(a),
        w = hypot(max(0, abs(y - h) - 0.02), q - r + (y - h) * 0.7) - 0.026;
      return w - 0.008 * sin(a * 2 + y * 88 + 1.3 * sin(a * 3));
    },
    [0.44, 0.62],
    c,
  );
// The gorget: a collar in two lames that opens over the breast and the shoulders and comes to a point in front.
const gorgetR = (y) => 0.11 + 0.084 * step(0.64, 0.55, y) ** 1.2,
  gorgetD = (x, y, z) => {
    const q = hypot(x * 0.93, z + 0.004),
      R = gorgetR(y) + 0.02 * bump(atan2(x, z + 0.004), 0.22) * step(0.63, 0.56, y) + 0.007 * step(0.606, 0.6, y);
    return max((q - R) * 0.62, y > 0.6 ? 0.09 - q : -1);
  },
  gorgetLow = (x, y, z) => 0.57 - 0.07 * bump(atan2(x, z), 0.42) - y,
  gorgetEdge = (x, y, z) => max(gorgetLow(x, y, z), y - 0.652);

// shoulders: X points out along the shoulder and then down the arm, Y up out of it, Z to the front
const PF = (s, tilt = 0.98) => ({ o: [s * 0.262, Y + 0.497, -0.008], x: [s * cos(tilt), -sin(tilt), 0], y: [s * sin(tilt), cos(tilt), 0], z: [0, 0, 1] });
const shell = (x) => (x < 0 ? 0.118 * Math.sqrt(max(0, 1 - (x / 0.142) ** 2)) : mix(0.118, 0.092, step(0, 0.24, x)));
// deeper than it is broad: it lies over the front and the back of the shoulder instead of standing out to the side
const around = (y, z) => hypot(y, z * 0.8);
function pauldron(s, S, k) {
  const n = R_L(s),
    sk = (t) => () => two('sh' + n, 'ua' + n, t),
    on = (prims, tris, cell, t, o = {}) => ({ cell, tris, span: 0.42, center: PF(s).o, prims: place(PF(s), prims), skin: sk(t), ...o });
  // three great plates over the shoulder, each lying over the next, and two narrow lames down the arm. up: how far it stands off.
  const lames = [
    { a: 0.185, b: 0.246, col: S.iron, t: 0.95, up: -0.014 },
    { a: 0.145, b: 0.204, col: S.iron2, t: 0.85, up: -0.006 },
    { a: 0.06, b: 0.142, col: S.iron, t: 0.5, up: 0.0, big: 1 },
    { a: -0.02, b: 0.071, col: S.iron2, t: 0.22, up: 0.006, big: 1 },
    { a: -0.17, b: -0.002, col: S.iron, t: 0, up: 0.012, big: 1 },
  ];
  // the lower edge: a point in the middle, a smaller one to either side
  const lip = (q, z) => q.b + (q.big ? 0.034 * bump(z, 0.04) + 0.013 * bump(abs(z) - 0.115, 0.026) : 0.016 * bump(z, 0.045)) - 0.3 * z * z,
    rad = (q, x, y, z) => {
      const a = atan2(z, max(y, 0.001));
      return (
        shell(x) +
        q.up +
        (q.big ? 0.014 : 0.01) * step(q.b - 0.06, q.b + 0.03, x) + // flared
        0.01 * bump(z, 0.014) * step(-0.17, -0.08, x) + // a ridge along the top
        (q.big ? 0.0035 * abs(sin(a * 4)) : 0) // and flutes either side
      );
    },
    open = (x, y) => -y - 0.05 - 0.12 * max(0, x); // leave the armpit free
  const uv =
    S.n === 1
      ? (x, y, z) => [0.5 + 0.5 * clamp(0.5 + z / 0.35, 0.02, 0.98), 0.5 + 0.5 * clamp((x + 0.14) / 0.31, 0.02, 0.98)]
      : S.n === 2
        ? crackUV((x, y, z) => [0.5 + z / 0.42, (x + 0.18) / 0.42])
        : undefined;
  // the guard and the spikes stand up from the shoulder, whichever way the plates slope
  const upright = (prims, tris, cell, o = {}) => ({ cell, tris, span: 0.42, center: PF(s).o, prims: place(PF(s, 0), prims), skin: sk(0), ...o });
  const guard = (x, y, z) => x + 0.082 - 0.2 * (y - 0.1) - 1.4 * z * z,
    leaf = (y, z) => (abs(z) / 0.1 + max(0, y - 0.09) / 0.15 - 1) * 0.065;
  return [
    ...lames.map((q) =>
      on(
        [
          field((x, y, z) => max((around(y, z) - rad(q, x, y, z)) * 0.85, x - lip(q, z), q.a - x, open(x, y)), [-0.04, 0.23], { ...q.col, uv: q.big ? uv : undefined }),
        ],
        q.big ? 200 : 80,
        0.0082,
        q.t,
        { wear: 0.4 },
      ),
    ),
    ...lames.map((q) =>
      on(
        [
          field(
            (x, y, z) =>
              max(abs(around(y, z) - rad(q, x, y, z)) * 0.85 - (q.big ? 0.0075 : 0.0055), abs(x - lip(q, z)) - (S.n ? (q.big ? 0.0075 : 0.005) : 0.005), open(x, y) - 0.004),
            [-0.05, 0.23],
            S.trim,
          ),
        ],
        q.big ? 170 : 90,
        0.006,
        q.t,
        { line: false },
      ),
    ),
    // the raised guard between shoulder and neck
    upright(
      [
        field((x, y, z) => max(abs(guard(x, y, z)) - 0.0075, leaf(y, z), 0.05 - y), [0.06, 0.25], {
          ...S.iron2,
          uv: S.n === 1 ? leafUV((x, y, z) => [0.5 + z / 0.22, (y - 0.05) / 0.2]) : undefined,
        }),
      ],
      70,
      0.0075,
      { wear: 0.5 },
    ),
    upright([field((x, y, z) => max(abs(guard(x, y, z)) - 0.0105, abs(leaf(y, z) + 0.003) - 0.005, 0.07 - y), [0.06, 0.25], S.trim)], 80, 0.0065, { line: false }),
    // three spikes along the ridge, fanned from the neck outwards: [bearing above the horizon, length, thickness]
    upright(
      [
        [1.3, 0.12, 0.019],
        [0.85, 0.135, 0.02],
        [0.38, 0.115, 0.018],
      ].map(([a, l, r]) =>
        thorn([cos(a) * 0.122, sin(a) * 0.122, 0], [cos(a) * (0.13 + l * k), sin(a) * (0.13 + l * k) + 0.012, 0], r, { color: S.iron2.color, metal: 1 }),
      ),
      96,
      0.0066,
      { wear: 0.5 },
    ),
  ];
}
// a round medallion that clasps the cloak in front of each armpit
const besagew = (S) =>
  SIDES.flatMap((s) => {
    const F = { o: [s * 0.182, Y + 0.425, 0.152], x: [0.9, 0, -s * 0.42], y: [0, 1, 0], z: [s * 0.42, 0, 0.9] },
      face = { r: [PI / 2, 0, 0] },
      on = (prims, tris, o = {}) => ({ cell: 0.006, tris, span: 0.1, center: F.o, skin: () => two('torso', 'sh' + R_L(s), 0.35), prims: place(F, prims), ...o });
    return [
      on([cyl(0.054, 0.054, 0.022, 0.005, { ...face, ...(S.n ? S.iron : S.trim), uv: wheelUV((x, y) => [0.5 + x / 0.12, 0.5 + y / 0.12]) })], 80),
      on([tor(0.054, 0.0075, { ...face, p: [0, 0, 0.008], ...S.trim }), ell(0.016, 0.016, 0.014, { p: [0, 0, 0.013], ...S.trim })], 110, { line: false }),
    ];
  });

// Everything between neck and knees. All three suits are the same armour; what differs is the smith's patience.
function plate(S, spike) {
  const under = [...trunk(MAIL), cap([0, 0.52, -0.012], [0, 0.72, 0.004], 0.084, 0.078, { ...WOOL, k: 0.02 })];
  const breastUV =
    S.n === 1
      ? (x, y) => [0.5 * clamp(abs(x) / 0.235, 0.012, 0.98), 0.5 + 0.5 * clamp((y - 0.14) / 0.39, 0.02, 0.98)]
      : S.n === 2
        ? crackUV((x, y) => [0.5 + x / 0.5, (y - 0.12) / 0.42])
        : undefined;
  const cuirass = [
    ell(0.17, 0.2, 0.126, { p: [0, 0.1, 0.0], ...S.iron, uv: breastUV }),
    ell(0.234, 0.19, 0.166, { p: [0, 0.37, -0.006], ...S.iron, uv: breastUV, k: 0.1 }),
    cap([0.095, 0.405, 0.082], [0.105, 0.43, 0.08], 0.084, 0.082, { ...S.iron, uv: breastUV, k: 0.055, mirror: true }),
    cap([0, 0.16, 0.112], [0, 0.45, 0.165], 0.014, 0.014, { ...S.iron, uv: breastUV, k: 0.045 }), // the keel
  ];
  // below the breast the plate breaks into lames, each coming to a point and standing out over the next
  const FOLD = 0.056,
    belly = (x, y) => (0.215 - y - 0.42 * abs(x) + 0.9 * x * x) / FOLD,
    raw = solid(cuirass),
    D = (x, y, z) => {
      const v = belly(x, y);
      return raw(x, y, z) - (v > 0 ? 0.0125 * (v - floor(v)) - 0.004 : 0.0085 * step(-0.7, 0, v));
    };
  const edge = (x, y, z) => max(-0.005 + 0.06 * abs(x) - y, y - 0.535 + 1.1 * x * x + (z > 0 ? 0.02 : -0.02), abs(x) - 0.22);
  const band = (f, w, by = 0.0055) => cut(grow(D, by), (x, y, z) => max(abs(f(x, y, z)) - w, edge(x, y, z)), S.trim, [-0.02, 0.55]);
  const hemW = S.n ? 1 : 0.6;
  // three tassets to a side: over the thigh, on the hip, and behind it. [bearing, half width, length]
  const T3 = [
    [0.6, 0.088, 0.35],
    [1.32, 0.098, 0.385],
    [2.1, 0.098, 0.34],
  ];
  const lame = (s, [a, w, l], i) => ({
    a0: s * a,
    w: w + i * 0.004,
    y1: 0.048 - i * l * 0.285,
    y0: 0.048 - i * l * 0.285 - l * (i > 1 ? 0.43 : 0.36),
    r1: 0.206 + i * 0.022,
    r0: 0.236 + i * 0.022,
    th: 0.008,
    point: i > 1 ? 0.3 : 0.8,
    tip: i > 1 ? 0.55 : 0.32,
  });
  const cloth = { th: 0.007, point: 0.8, tip: 0.3, fold: 0.012 };
  return [
    // mail, wherever plate leaves a gap
    {
      cell: 0.0095,
      tris: 560,
      span: 0.7,
      center: TC,
      skin: skinned,
      prims: [...inTorso(under), ...SIDES.flatMap((s) => place(armF(s), upperArm(MAIL, 1.06)))],
      keep: ([x, y, z]) => max(D(x, y - Y, z), edge(x, y - Y, z)) > -0.006 && y > Y + 0.02,
    },
    {
      cell: 0.0075,
      tris: 760,
      span: 0.4,
      center: TC,
      skin: spine,
      wear: 0.35,
      prims: inTorso([{ ...cut(D, edge, S.iron, [0.0, 0.55]), uv: breastUV }]),
    },
    {
      cell: 0.0058,
      tris: 680,
      line: false,
      span: 0.4,
      center: TC,
      skin: spine,
      prims: inTorso([
        band((x, y) => (belly(x, y) > 3.6 ? 9 : (belly(x, y) - max(0, floor(belly(x, y) + 0.5))) * FOLD + 0.004), 0.0075 * hemW, 0.0045),
        band((x, y) => (y > 0.2 ? abs(x) - 0.2 : 9), 0.007 * hemW),
        ...(S.n ? [band((x, y, z) => (z > 0 ? y - 0.462 - 1.5 * x * x : 9), 0.018, 0.012)] : []),
      ]),
    },
    { cell: 0.0085, tris: 320, span: 0.34, center: [0, Y + 0.6, 0], prims: inTorso([cowl(S.cloth)]), skin: only('torso') },
    {
      cell: 0.0075,
      tris: 380,
      span: 0.3,
      center: [0, Y + 0.6, 0],
      wear: 0.4,
      skin: only('torso'),
      prims: inTorso([cut(gorgetD, gorgetEdge, { ...S.iron2, uv: S.n === 1 ? leafUV((x, y, z) => [0.5 + atan2(x, z) / 1.5, (y - 0.47) / 0.16]) : undefined }, [0.47, 0.66])]),
    },
    {
      cell: 0.0055,
      tris: 380,
      span: 0.3,
      center: [0, Y + 0.6, 0],
      line: false,
      skin: only('torso'),
      prims: inTorso([
        cut(grow(gorgetD, 0.0035), (x, y, z) => abs(gorgetLow(x, y, z) + 0.004) - 0.0065, S.trim, [0.47, 0.57]),
        cut(grow(gorgetD, 0.004), (x, y, z) => max(abs(y - 0.649) - 0.006, 0.1 - hypot(x, z)), S.trim, [0.64, 0.66]),
      ]),
    },
    // the mantle over the cloak's shoulders, with its embroidered hem
    ...[
      [S.cloth, 0.052, (x, y) => 0.315 + 0.85 * abs(x) - y, 200, undefined],
      [S.trim, 0.058, (x, y) => abs(0.332 + 0.85 * abs(x) - y) - 0.012 * hemW, 190, false],
    ].map(([c, by, f, tris, line]) => ({
      cell: 0.0075,
      tris,
      line,
      span: 0.4,
      center: TC,
      skin: (x) => (abs(x) > 0.15 ? { [B.torso]: 0.7, [B['sh' + (x < 0 ? 'R' : 'L')]]: 0.3 } : { [B.torso]: 1 }),
      prims: inTorso([
        field(
          (x, y, z) =>
            max(abs(raw(x, min(y, 0.42), z * 0.92) + max(0, y - 0.48) * 0.3 - by) - (line === false ? 0.012 : 0.009), f(x, y), y - 0.578 + 0.8 * abs(x), z + 0.03, abs(x) - 0.215),
          [0.3, 0.6],
          line === false ? c : { ...c, disp: (x, y) => 0.005 * sin(y * 70 - abs(x) * 60) },
        ),
      ]),
    })),
    ...SIDES.flatMap((s) => pauldron(s, S, spike)),
    ...besagew(S),
    // belts: one broad, one slung
    {
      cell: 0.0075,
      tris: 180,
      span: 0.28,
      center: [0, HP, 0],
      skin: only('hips'),
      prims: inHips([
        cut((x, y, z) => pelvisD(x, min(y, 0), z) - 0.026, (x, y, z) => abs(y - 0.082 + 0.02 * step(0.02, 0.16, z)) - 0.036, STRAP, [0.02, 0.13]),
        cut((x, y, z) => pelvisD(x, min(y, 0), z) - 0.036, (x, y, z) => max(abs(y - 0.035 - 0.22 * x) - 0.021, z < 0 ? 9 : -1), LEATHER, [-0.03, 0.11]),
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
        box(0.074, 0.074, 0.024, 0.006, { p: [-0.02, 0.062, 0.176], ...S.trim }),
        box(0.042, 0.042, 0.06, 0.004, { p: [-0.02, 0.062, 0.176], sub: true }),
        box(0.038, 0.24, 0.011, 0.004, { p: [0.062, -0.08, 0.205], r: [-0.16, 0.2, 0.04], ...STRAP }),
        box(0.042, 0.032, 0.014, 0.004, { p: [0.066, -0.195, 0.224], r: [-0.16, 0.2, 0.04], ...S.trim }),
      ]),
    },
    ...SIDES.flatMap((s) => {
      const b = 'sk' + R_L(s),
        uv = S.n === 2 ? crackUV((x, y, z) => [0.5 + z / 0.4, (y + 0.36) / 0.44]) : undefined;
      return [
        ...T3.flatMap((q) => [
          skirt(
            [0, 1, 2].map((i) => wrap(lame(s, q, i), { ...(i % 2 ? S.iron : S.iron2), uv })),
            b,
            150,
            0.0075,
            { wear: 0.4 },
          ),
          skirt(
            [0, 1, 2].map((i) => hem(lame(s, q, i), S.trim, (i > 1 ? 0.0125 : 0.008) * (S.n ? 1 : 0.75))),
            b,
            200,
            0.0055,
            { line: false },
          ),
          // the strap each one hangs by
          skirt([wrap({ a0: s * q[0], w: 0.015, y1: 0.075, y0: -0.055, r1: 0.224, r0: 0.248, th: 0.006, point: 0.7, tip: 0.2 }, STRAP)], b, 24, 0.0065, { line: false }),
        ]),
        // mail under them, and rags under that
        skirt([wrap({ a0: s * 1.3, w: 0.18, y1: 0.02, y0: -0.4, r1: 0.186, r0: 0.232, point: 0.9, tip: 0.2, th: 0.007, jag: 0.05, seed: s + 2 }, MAIL)], b, 90),
        skirt([wrap({ a0: s * 1.15, w: 0.16, y1: 0, y0: -0.56, r1: 0.172, r0: 0.236, jag: 0.17, seed: s * 2 + 3, ...cloth }, S.cloth)], b, 120),
      ];
    }),
    // culet, mail and rags, front and back
    skirt([wrap({ a0: PI, w: 0.13, y1: 0.05, y0: -0.12, r1: 0.2, r0: 0.24, point: 0.2, tip: 0.6, th: 0.009 }, S.iron)], 'back', 60, 0.0085, { wear: 0.4 }),
    skirt([wrap({ a0: 0, w: 0.115, y1: 0.04, y0: -0.4, r1: 0.19, r0: 0.244, point: 0.12, tip: 0.5, th: 0.008 }, MAIL)], 'front', 90),
    skirt([wrap({ a0: PI, w: 0.2, y1: 0.02, y0: -0.36, r1: 0.188, r0: 0.25, point: 0.8, tip: 0.2, th: 0.008, jag: 0.06, seed: 1 }, MAIL)], 'back', 100),
    skirt([wrap({ a0: 0, w: 0.13, y1: 0.0, y0: -0.74, r1: 0.176, r0: 0.24, jag: 0.17, seed: 0.4, ...cloth, point: 0.45, tip: 0.4 }, S.cloth)], 'front', 170),
    skirt([wrap({ a0: PI, w: 0.18, y1: 0.0, y0: -0.68, r1: 0.176, r0: 0.255, jag: 0.18, seed: 2.2, ...cloth }, S.cloth)], 'back', 150),
  ];
}
const chest0 = () => ({ main: plate(PIT, 0.72) }),
  chest1 = () => ({ main: plate(DUSK, 1) });
function chest2() {
  const S = NIGHT,
    main = plate(S, 1.22),
    F = { o: [0, Y + 0.375, 0.184], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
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

function gauntlets(S, claw = 0) {
  const vamb = cyl(0.062, 0.087, 0.215, 0.006, { p: [0, -W + 0.1, 0], disp: (x, y, z) => 0.011 * step(0.02, -0.03, z) - 0.0 + 0.008 * bump(x, 0.012) * step(0, -0.03, z) }).dist;
  const uv = S.n === 1 ? leafUV((x, y) => [0.5 + x / 0.18, (y + W + 0.005) / 0.21]) : S.n ? crackUV((x, y) => [0.5 + x / 0.3, (y + W) / 0.5]) : undefined,
    t = S.n ? 1 : 0.65;
  return SIDES.flatMap((s) => [
    onArm(s, foreArm(MAIL, 1.08), 0.38, 60, 0.0095, { keep: ([x, y, z]) => along(s)(x, y, z) < W - 0.16 }),
    onHand(
      s,
      [
        ...fist({ color: S.iron2.color, metal: 1 }, 1.12),
        // the plates over the back of the hand, and the bell of the cuff
        cap([0, 0.03, -0.062], [0, -0.03, -0.062], 0.033, 0.033, { ...S.iron2, k: 0.012, disp: (x, y, z) => -0.004 * bump(tri(z * 24), 0.25) }),
        ...(claw ? [0, 1, 2].map((i) => thorn([0.0, 0.034 - i * 0.027, 0.05], [0.0, 0.036 - i * 0.03, 0.092], 0.0125, S.trim)) : []),
      ],
      270,
      0.0065,
      { wear: 0.3 },
    ),
    onArm(
      s,
      [
        cut(vamb, () => -1, { ...S.iron, uv }, [-W - 0.01, -W + 0.215]),
        cyl(0.086, 0.06, 0.052, 0.006, { p: [0, -W - 0.012, 0], ...S.iron2 }),
        // elbow: a cup with a point, and a wing on the outside to turn a blade
        ell(0.078, 0.07, 0.067, { p: [0, -A - 0.004, -0.022], ...S.iron2 }),
        thorn([0, -A, -0.064], [0, -A + 0.03, -0.14 - claw * 0.03], 0.032, { ...S.iron2, k: 0.02 }),
        ell(0.012, 0.066, 0.068, { p: [s * 0.08, -A - 0.004, 0.006], r: [0, 0, s * 0.22], ...S.iron }),
      ],
      0.46,
      330,
      0.0075,
      { wear: 0.45 },
    ),
    onArm(
      s,
      [
        cut(grow(vamb, 0.0045), (x, y) => abs(y + W - 0.196) - 0.0095 * t, S.trim, [-W, -W + 0.21]),
        cut(grow(vamb, 0.0045), (x, y) => abs(y + W - 0.012) - 0.0075 * t, S.trim, [-W, -W + 0.2]),
        tor(0.087, 0.0065 * t, { p: [0, -W - 0.035, 0], ...S.trim }),
        cut(ell(0.0835, 0.075, 0.0725, { p: [0, -A - 0.004, -0.022] }).dist, (x, y, z) => abs(y + A + 0.004 - 0.35 * (z + 0.02)) - 0.0065 * t, S.trim, [-A - 0.05, -A + 0.05]),
      ],
      0.47,
      260,
      0.006,
      { line: false },
    ),
    // the starter's bracers are still held on with straps
    ...(S.n ? [] : [onArm(s, [0.06, 0.135].map((h) => cut(grow(vamb, 0.006), (x, y) => abs(y + W - h) - 0.009, STRAP, [-W, -W + 0.2])), 0.5, 90, 0.007, { line: false })]),
  ]);
}
const gloves0 = () => ({ main: gauntlets(PIT) }),
  gloves1 = () => ({ main: gauntlets(DUSK) }),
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
    ell(0.176, 0.12, 0.135, { p: [0, -0.02, -0.005], ...c }),
    ell(0.09, 0.09, 0.075, { p: [0.082, -0.075, -0.06], ...c, k: 0.04, mirror: true }),
    cap([0.108, -0.06, 0], [SIZE.hipX, -0.05 - SIZE.thigh, 0], 0.118, 0.084, { ...c, mirror: true, k: 0.03 }),
    ell(0.088, 0.17, 0.084, { p: [0.12, -0.2, 0.038], ...c, k: 0.04, mirror: true }),
    ell(0.078, 0.15, 0.068, { p: [0.115, -0.24, -0.04], ...c, k: 0.04, mirror: true }),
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
  cap([0, -0.06, 0.0], [0, -0.45, -0.012], 0.078 * f, 0.063 * f, c),
  ell(0.09 * f, 0.135, 0.084 * f, { p: [0, -0.15, -0.03], ...c, k: 0.03 }),
];
function greaves(S, wings = 0) {
  const chev = (y, x, at, k = 1) => -0.008 * bump(y - at + k * abs(x), 0.0055), // a V cut across the leg
    t = S.n ? 1 : 0.65;
  return [
    trousers(MAIL, 130),
    ...eachLeg(({ s, shin, knee, thigh, foot }) => {
      const D = solid([...calf(S.iron, 1.06), cap([0, -0.05, 0.062], [0, -0.42, 0.048], 0.024, 0.017, { k: 0.045 })]);
      const cut1 = (x, y) => max(-0.44 - y, y + 0.035);
      const uv = S.n === 1 ? leafUV((x, y) => [0.5 + x / 0.24, (y + 0.45) / 0.33]) : S.n ? crackUV((x, y) => [0.5 + x / 0.44, (y + 0.45) / 0.8]) : undefined;
      const thighD = (x, y, z) => {
        const t = clamp(y / 0.4);
        return hypot(x + s * 0.004 * t, z - 0.012 * t) - mix(0.096, 0.138, t ** 0.8) - 0.014 * bump(x, 0.024) * step(0, 0.05, z);
      };
      // lames down the front of the thigh, points downwards
      const cuisse = (x, y, z) => {
        const v = (y - 0.06 + 0.75 * abs(x)) / 0.075;
        return thighD(x, y, z) - (z > -0.02 ? 0.015 * (1 - (v - floor(v))) * step(-0.02, 0.04, z) : 0);
      };
      const feather = (o, d, l, c) =>
        strand([o, [o[0] + d[0] * l * 0.5 + s * 0.02, o[1] + d[1] * l * 0.5, o[2] + d[2] * l * 0.5], o.map((v, i) => v + d[i] * l)], (t) => mix(0.013, 0.002, t), c);
      return [
        shin(
          [field((x, y, z) => max(D(x, y, z) - chev(y, x, -0.1) - chev(y, x, -0.15) * step(0, 0.03, z), cut1(x, y)), [-0.46, -0.03], { ...S.iron, uv })],
          240,
          0.0085,
          { wear: 0.4 },
        ),
        shin(
          [
            cut(grow(D, 0.01), (x, y, z) => max(abs(y + 0.19 - 1.05 * abs(x)) - 0.0065 * t, 0.01 - z), S.trim, [-0.22, -0.05]),
            cut(grow(D, 0.01), (x, y, z) => abs(y + 0.42 + z * 0.3) - 0.0085 * t, S.trim, [-0.46, -0.38]),
            cut(grow(D, 0.01), (x, y) => abs(y + 0.045) - 0.008 * t, S.trim, [-0.06, 0]),
          ],
          270,
          0.006,
          { line: false },
        ),
        shin([-0.16, -0.34].map((y) => cut(grow(D, 0.01), (x, q, z) => max(abs(q - y) - 0.0115, z - 0.045), STRAP, [y - 0.02, y + 0.02])), 120, 0.0068, { line: false }),
        thigh([field((x, y, z) => max(cuisse(x, y, z), 0.045 - y, y - 0.36), [0.03, 0.36], S.iron)], 300, 0.0075, { wear: 0.4 }),
        thigh(
          [
            field(
              (x, y, z) => {
                const v = (y - 0.06 + 0.75 * abs(x)) / 0.075;
                return max(cuisse(x, y, z) - 0.007, abs(v - max(1, floor(v + 0.5))) * 0.075 - 0.0045 * t - 0.001, 0.02 - z, y - 0.3);
              },
              [0.05, 0.3],
              S.trim,
            ),
          ],
          210,
          0.0055,
          { line: false },
        ),
        knee(
          [
            ell(0.086, 0.086, 0.06, { p: [0, 0.008, 0.056], ...S.iron2, uv: S.n === 1 ? leafUV((x, y) => [0.5 + x / 0.2, (y + 0.1) / 0.22]) : undefined }),
            cap([0, -0.05, 0.1], [0, 0.08, 0.102], 0.015, 0.013, { ...S.iron2, k: 0.03 }),
            // the wing at the outside of the knee
            ell(0.011, 0.074, 0.062, { p: [s * 0.094, 0.004, 0.012], r: [0.5, 0, s * 0.14], ...S.iron }),
          ],
          160,
          0.0075,
          { wear: 0.45 },
        ),
        knee(
          [
            cut(ell(0.091, 0.091, 0.065, { p: [0, 0.008, 0.056] }).dist, (x, y, z) => max(abs(abs(y - 0.008) - 0.06) - 0.0065 * t, 0.03 - z), S.trim, [-0.08, 0.09]),
            ...(wings
              ? [0, 1, 2, 3].map((i) => feather([s * 0.085, 0.01 - i * 0.014, 0.0], [s * 0.35, 0.75 - i * 0.24, -0.62], 0.19 - i * 0.025, i % 2 ? S.trim : S.iron2))
              : S.n
                ? [thorn([0, 0.07, 0.102], [0, 0.14, 0.135], 0.018, S.trim)]
                : []),
          ],
          wings ? 190 : 110,
          0.0065,
          { line: false },
        ),
        // the sabaton: broad across the lames, and then a point
        foot(
          [
            cap([0, 0.07, -0.012], [0, -0.02, -0.01], 0.077, 0.071, S.iron),
            cap([0, -0.022, -0.035], [0.004, -0.038, 0.14], 0.066, 0.06, { ...S.iron, k: 0.03, disp: (x, y, z) => (z > 0.02 ? -0.007 * bump(tri(z * 19), 0.2) : 0) }),
            cap([0.004, -0.04, 0.14], [0, -0.054, 0.225], 0.06, 0.036, { ...S.iron2, k: 0.02 }),
            cap([0.002, -0.052, 0.225], [0, -0.066, 0.31], 0.036, 0.006, { ...S.iron2, k: 0.02 }),
            cap([0.002, 0.02, 0.04], [0.0, -0.03, 0.24], 0.015, 0.01, { ...S.iron2, k: 0.03 }),
          ],
          260,
          0.0082,
          { wear: 0.45 },
        ),
        foot([cut(cap([0, 0.07, -0.012], [0, -0.02, -0.01], 0.086, 0.08).dist, (x, y, z) => abs(y - 0.035 + z * 0.35) - 0.0085 * t, S.trim, [0, 0.08])], 90, 0.006, { line: false }),
        ...(wings
          ? [
              foot(
                [0, 1, 2].map((i) =>
                  strand(
                    [
                      [0.068, 0.03 - i * 0.012, -0.02],
                      [0.103, 0.07 - i * 0.03, -0.09],
                      [0.098, 0.13 - i * 0.05, -0.17 + i * 0.02],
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
const boots0 = () => ({ main: greaves(PIT) }),
  boots1 = () => ({ main: greaves(DUSK) }),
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
