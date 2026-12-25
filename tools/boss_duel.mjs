// Sculpts the champion who knelt: white plate that has grown onto the body, gold roots, and what is left underneath.
// Written around the bones in js/duelrig.js, standing with the arms out.
import { sculpt, sphere, ell, cap, tor, cyl, field, place, solid } from './sculpt.mjs';
import { BONES as B, FRAMES, SIZE } from '../js/duelrig.js';
const { max, min, abs, hypot, sin, cos, atan2, PI, exp } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)),
  mix = (a, b, t) => a + (b - a) * t,
  step = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
const only = (b) => () => ({ [B[b]]: 1 });
const two = (a, b, t) => ({ [B[a]]: 1 - t, [B[b]]: t });

const WHITE = [0xf0dfd2, 0xfffcf4],
  WHITE2 = [0xe6cdbd, 0xfff6e8],
  UNDER = [0x3c1f22, 0x7a4636],
  GOLD = [0xd08a22, 0xffe184],
  GOLD2 = [0x9c5a18, 0xf2b84a],
  SASH = [0xb03418, 0xf07a2c],
  SKIN = [0xcf9c84, 0xf0cdb4],
  HAIR = [0x9b93b4, 0xf1ecff];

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
const grow = (f, by) => (x, y, z) => f(x, y, z) - by;
const at = (o) => ({ o, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] });
// a curved plate wrapped around the hips: a0 its bearing, w its half width, from y1 down to y0
const wrapD =
  ({ a0, w, y1, y0, r1, r0, th = 0.02, point = 0.3, squash = 0.86, tip = 0.35, keel = 0 }) =>
  (x, y, z) => {
    z /= squash;
    const r = hypot(x, z);
    let a = atan2(x, z) - a0;
    if (a > PI) a -= 2 * PI;
    if (a < -PI) a += 2 * PI;
    const t = clamp((y1 - y) / (y1 - y0)),
      R = mix(r1, r0, t ** 0.8),
      side = abs(a) * R,
      half = w * (t > 1 - tip ? mix(1, point, ((t - 1 + tip) / tip) ** 1.4) : mix(0.86, 1, t / (1 - tip))),
      dr = abs(r - R - keel * (1 - min(1, side / w)) - 0.02 * (1 - (side / w) ** 2)) - th,
      da = side - half,
      dy = max(y - y1, y0 - y);
    return hypot(max(dr, 0), max(da, 0), max(dy, 0)) + min(max(dr, da, dy), 0) - 0.006;
  };
const wrap = (d, o) => field(wrapD(d), [d.y0, d.y1], o);
const hem = (d, by = 0.028) => {
  const a = wrapD(d),
    b = wrapD({ ...d, w: d.w - by, y0: d.y0 + by * 1.35, y1: d.y1 + 0.2, th: 0.1 });
  return cut(grow(a, 0.009), (x, y, z) => -b(x, y, z), { color: GOLD }, [d.y0, d.y1]);
};

/* ---------- head: a closed helm that has forgotten it was a helm, and a laurel that has grown into it ---------- */
const HY = FRAMES[B.head].o[1],
  inHead = (p) => place(at([0, HY, 0.02]), p);
const helmP = [
  ell(0.185, 0.235, 0.215, { p: [0, 0.25, -0.02], color: WHITE }),
  ell(0.135, 0.17, 0.15, { p: [0, 0.12, 0.045], color: WHITE, k: 0.09 }), // jaw
  cap([0, 0.4, 0.17], [0, 0.03, 0.2], 0.028, 0.02, { color: WHITE, k: 0.09 }), // a keel down the face
  cap([0, 0.47, 0.1], [0, 0.36, -0.22], 0.03, 0.03, { color: WHITE, k: 0.06 }), // and over the crown
  ell(0.17, 0.09, 0.13, { p: [0, 0.06, -0.09], color: WHITE2, k: 0.05 }), // the nape
];
const helmD = solid(helmP);
// eyes that slant, joined to a seam that runs to the chin
const slit = (x, y) => {
  const X = abs(x),
    m = 0.225 + 0.3 * (X - 0.02);
  return min(max(abs(y - m) - 0.017 * (1 - clamp((X - 0.03) / 0.1) ** 2) - 0.004, X - 0.125), max(X - 0.0085, y - 0.225, 0.075 - y));
};
const helm = [
  field((x, y, z) => max(helmD(x, y, z), 0.028 - (z > 0 ? slit(x, y) + 0.018 : 1)), [0, 0.48], { color: WHITE }),
  cut(grow(helmD, 0.004), (x, y, z) => abs(helmD(x, y, z) + 0.024) - 0.012, { color: UNDER }, [0, 0.48]),
];
const helmTrim = [
  // a heavy brow that sweeps back to the temples, a rim round the neck
  cut(grow(helmD, 0.016), (x, y, z) => max(abs(y - 0.302 - 0.36 * abs(x) + 0.25 * max(0, -z)) - 0.02, -0.06 - z), { color: GOLD }, [0.27, 0.42]),
  cut(grow(helmD, 0.014), (x, y, z) => abs(y - 0.035 - 0.3 * max(0, z) * 0 + 0.12 * z) - 0.017, { color: GOLD }, [0, 0.07]),
  curve(
    [
      [0, 0.33, 0.215],
      [0, 0.46, 0.2],
      [0, 0.53, 0.04],
    ],
    (t) => mix(0.022, 0.012, t),
    { color: GOLD },
  ),
];
const laurel = [-1, 1].flatMap((s) => {
  const L = [];
  // a branch from the brow round to the back, with leaves standing off it
  for (let i = 0; i < 6; i++) {
    const a = mix(0.35, 2.35, i / 5),
      r = 0.235,
      X = s * sin(a) * r,
      Z = cos(a) * r - 0.02,
      Y = 0.33 + 0.02 * i,
      len = [0.2, 0.27, 0.34, 0.38, 0.36, 0.28][i],
      out = [0.25, 0.42, 0.55, 0.62, 0.6, 0.5][i];
    const nx = s * sin(a),
      nz = cos(a);
    L.push(
      curve(
        [
          [X * 0.92, Y, Z * 0.92],
          [X + nx * len * out * 0.5, Y + len * 0.35, Z + nz * len * out * 0.5 - 0.02],
          [X + nx * len * out * 0.95 - s * 0.0, Y + len, Z + nz * len * out * 0.4 - 0.07 - i * 0.012],
        ],
        leaf(0.062),
        { color: GOLD, flat: [nx, 0.25, nz, 2.6], n: 7 },
      ),
    );
  }
  L.push(
    curve(
      [
        [s * 0.07, 0.32, 0.225],
        [s * 0.3, 0.36, 0.1],
        [s * 0.16, 0.43, -0.21],
      ],
      () => 0.019,
      { color: GOLD2 },
    ),
  );
  return L;
});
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

/* ---------- torso ---------- */
const Y = FRAMES[B.torso].o[1],
  inTorso = (p) => place(at([0, Y, 0]), p);
const body = [
  ell(0.225, 0.32, 0.165, { p: [0, 0.14, 0], color: UNDER }), // a narrow waist
  ell(0.375, 0.3, 0.235, { p: [0, 0.58, -0.015], color: UNDER, k: 0.17 }), // ribs
  cap([0.05, 0.79, -0.03], [0.4, 0.79, -0.02], 0.13, 0.12, { color: UNDER, k: 0.1, mirror: true }),
  cap([0.03, 1.02, -0.05], [0.36, 0.86, -0.04], 0.082, 0.09, { color: UNDER, k: 0.1, mirror: true }),
  ell(0.19, 0.135, 0.095, { p: [0.155, 0.665, 0.155], r: [0.15, 0.3, 0.25], color: UNDER, k: 0.035, mirror: true }), // chest
  ell(0.09, 0.24, 0.12, { p: [0.255, 0.5, -0.07], r: [0, 0, -0.25], color: UNDER, k: 0.08, mirror: true }),
  ell(0.056, 0.05, 0.036, { p: [0.058, 0.41, 0.165], color: UNDER, k: 0.03, mirror: true }),
  ell(0.056, 0.052, 0.036, { p: [0.058, 0.305, 0.152], color: UNDER, k: 0.03, mirror: true }),
  ell(0.054, 0.055, 0.036, { p: [0.055, 0.195, 0.14], color: UNDER, k: 0.03, mirror: true }),
  cap([0, 0.84, -0.02], [0, 1.12, 0.0], 0.125, 0.105, { color: UNDER, k: 0.07 }),
];
const bodyD = solid(body);
const spine = (x, y) => {
  const h = y - Y;
  if (h > 0.9) return two('torso', 'head', step(0.94, 1.18, h));
  return two('hips', 'torso', step(-0.08, 0.32, h));
};
const chest = (x, y) => two('hips', 'torso', step(-0.02, 0.26, y - Y));
// the breastplate: high at the arms, a deep point at the navel. Below it, two bands that let the waist bend
const plateLow = (x, z) => 0.335 - 0.13 * exp(-((x / 0.11) ** 2)) * step(-0.05, 0.1, z) + 0.05 * step(0.1, 0.3, abs(x)),
  plateTop = (x, z) => 0.93 - 0.1 * exp(-((x / 0.13) ** 2)) * step(0, 0.1, z) - 0.05 * step(0.15, 0.34, abs(x)),
  armhole = (x, y, z) => 0.17 - hypot((abs(x) - 0.52) * 0.95, (y - 0.74) * 0.75, z * 0.55),
  edge = (x, y, z) => max(plateLow(x, z) - y, y - plateTop(x, z), armhole(x, y, z));
const cuirass = [
  cut(
    grow(bodyD, 0.036),
    edge,
    {
      color: WHITE,
      disp: (x, y, z) =>
        -0.012 * exp(-((x / 0.011) ** 2)) * step(0.02, 0.1, z) - 0.012 * exp(-(((y - 0.505 - 0.28 * abs(x)) / 0.011) ** 2)) * step(0, 0.1, z),
    },
    [0.2, 0.93],
  ),
];
const cuirassRim = [cut(grow(bodyD, 0.05), (x, y, z) => abs(edge(x, y, z) + 0.018) - 0.02, { color: GOLD }, [0.2, 0.93])];
// the roots: they start over the heart and go everywhere
const ROOTS = [
  [[0.1, 0.69], [0.2, 0.75], [0.27, 0.86]],
  [[0.1, 0.69], [0.22, 0.66], [0.33, 0.58]],
  [[0.1, 0.69], [0.17, 0.57], [0.15, 0.45], [0.22, 0.4]],
  [[0.1, 0.69], [0.05, 0.56], [0.075, 0.43], [0.03, 0.3]],
  [[0.1, 0.69], [-0.03, 0.72], [-0.13, 0.65], [-0.25, 0.7]],
  [[-0.13, 0.65], [-0.16, 0.54], [-0.27, 0.48]],
  [[0.1, 0.69], [0.06, 0.8], [0.0, 0.83]],
]; // prettier-ignore
const rootD = (x, y) => {
  let d = 9;
  ROOTS.forEach((L) => {
    let run = 0;
    for (let i = 1; i < L.length; i++) {
      const [ax, ay] = L[i - 1],
        ex = L[i][0] - ax,
        ey = L[i][1] - ay,
        l = hypot(ex, ey),
        u = clamp(((x - ax) * ex + (y - ay) * ey) / (l * l)),
        w = 0.02 - 0.03 * (run + u * l);
      d = min(d, hypot(x - ax - ex * u + 0.008 * sin(u * 9 + i), y - ay - ey * u) - max(0.007, w));
      run += l;
    }
  });
  return d;
};
const roots = [
  cut(grow(bodyD, 0.047), (x, y, z) => max(rootD(x, y), 0.03 - z, edge(x, y, z) + 0.02), { color: GOLD }, [0.3, 0.86]),
  ell(0.055, 0.06, 0.05, { p: [0.1, 0.69, 0.265], color: GOLD, k: 0.02 }),
  ell(0.034, 0.038, 0.06, { p: [0.1, 0.69, 0.3], sub: true }),
];
const bands = [0, 1].map((i) =>
  cut(
    grow(bodyD, 0.03 - i * 0.004),
    (x, y, z) => abs(y - 0.25 + i * 0.12 + 0.1 * exp(-((x / 0.12) ** 2)) * step(-0.05, 0.1, z)) - 0.052,
    { color: WHITE2 },
    [0.05, 0.3],
  ),
);
const gorget = [
  field(
    (x, y, z) => {
      const q = hypot(x * 0.92, z + 0.01),
        a = atan2(x, z),
        h = 0.96 + 0.035 * cos(a + PI),
        R = 0.155 - (y - h) * 0.25;
      return max(abs(q - R) - 0.026, abs(y - h) - 0.075) * 0.9;
    },
    [0.9, 1.08],
    { color: WHITE },
  ),
];
const gorgetRim = [tor(0.147, 0.022, { p: [0, 1.022, -0.005], r: [0.23, 0, 0], color: GOLD })];

/* ---------- arms: written along the arm's own axes, folding towards +Z ---------- */
const A = SIZE.arm,
  W = SIZE.arm + SIZE.fore;
const armF = (s) => FRAMES[B[s < 0 ? 'uaR' : 'uaL']],
  handF = (s) => FRAMES[B[s < 0 ? 'haR' : 'haL']];
const mid = (s, l) => {
  const F = armF(s);
  return F.o.map((v, i) => v - F.y[i] * l);
};
const armSkin = (s) => {
  const n = s < 0 ? 'R' : 'L',
    F = armF(s);
  return (x, y, z) => {
    const l = -((x - F.o[0]) * F.y[0] + (y - F.o[1]) * F.y[1] + (z - F.o[2]) * F.y[2]);
    if (l < 0.2) return two('sh' + n, 'ua' + n, step(-0.05, 0.18, l));
    if (l < W - 0.1) return two('ua' + n, 'la' + n, step(A - 0.09, A + 0.09, l));
    return two('la' + n, 'ha' + n, step(W - 0.05, W + 0.04, l));
  };
};
const arms = [-1, 1].flatMap((s) => {
  const n = s < 0 ? 'R' : 'L',
    f = (p) => place(armF(s), p),
    skin = armSkin(s),
    c = GOLD2,
    fist = [
      ell(0.057, 0.082, 0.082, { p: [0, -0.003, -0.075], color: WHITE }),
      ...[0, 1, 2, 3].map((i) =>
        tor(i === 3 ? 0.07 : 0.077, i === 3 ? 0.022 : 0.026, {
          p: [0, 0.062 - i * 0.042, 0.003],
          color: i % 2 ? WHITE2 : WHITE,
          k: 0.006,
          r: [0.05, 0, 0],
        }),
      ),
      cap([0.05, 0.075, -0.075], [0.08, 0.095, 0.02], 0.027, 0.024, { color: WHITE, k: 0.02 }),
      cap([0.08, 0.095, 0.02], [0.02, 0.09, 0.085], 0.024, 0.02, { color: WHITE, k: 0.01 }),
    ];
  return [
    {
      cell: 0.017,
      tris: 150,
      span: 0.7,
      center: mid(s, 0.45),
      skin,
      prims: f([
        ell(0.15, 0.17, 0.15, { p: [0, -0.05, 0], color: UNDER }),
        cap([0, 0, 0], [0, -A, 0], 0.11, 0.085, { color: UNDER, k: 0.05 }),
        ell(0.088, 0.14, 0.086, { p: [0, -0.28, 0.05], color: UNDER, k: 0.03 }),
        cap([0, -A, 0], [0, -W, 0], 0.085, 0.066, { color: UNDER, k: 0.03 }),
      ]),
    },
    { cell: 0.0115, tris: 250, span: 0.26, center: handF(s).o, prims: place(handF(s), fist), skin: only('ha' + n), ao: 1 },
    {
      // a vambrace that swells to a fin at the elbow
      cell: 0.014,
      tris: 210,
      span: 0.42,
      center: mid(s, 0.76),
      skin,
      prims: f([
        cyl(0.082, 0.125, 0.37, 0.012, {
          p: [0, -W + 0.185, 0],
          color: WHITE,
          disp: (x, y, z) => 0.022 * step(0.03, -0.06, z) - 0.01 * exp(-((x / 0.011) ** 2)) * step(0, -0.03, z),
        }),
        curve(
          [
            [0, -A - 0.17, -0.1],
            [0, -A - 0.02, -0.18],
            [0, -A + 0.14, -0.26],
          ],
          (t) => mix(0.055, 0.008, t),
          { color: WHITE, k: 0.04 },
        ),
      ]),
    },
    {
      cell: 0.012,
      tris: 130,
      line: false,
      span: 0.4,
      center: mid(s, 0.74),
      skin,
      prims: f([
        tor(0.127, 0.021, { p: [0, -W + 0.365, -0.006], color: GOLD }),
        tor(0.09, 0.02, { p: [0, -W + 0.012, -0.006], color: GOLD }),
        // roots again, crossing the forearm
        field(
          (x, y, z) => {
            const r = hypot(x, z),
              a = atan2(x, -z);
            return (
              max(abs(r - mix(0.095, 0.135, (y + W) / 0.37)) - 0.014, abs(a * 0.1 - 0.06 * sin(y * 17 + s)) - 0.011, -W + 0.02 - y, y + W - 0.35) *
              0.8
            );
          },
          [-W, -A],
          { color: c },
        ),
      ]),
    },
  ];
});

/* ---------- pauldrons: three plates down each arm, and a wall that stands up beside the neck ---------- */
const pauldrons = [-1, 1].flatMap((s) => {
  const n = s < 0 ? 'R' : 'L',
    big = s < 0 ? 1 : 1.1,
    a = -0.42,
    PF = { o: [s * (SIZE.shX + 0.01), Y + SIZE.shY + 0.015, -0.005], x: [s * cos(a), sin(a), 0], y: [-s * sin(a), cos(a), 0], z: [0, 0, 1] },
    f = (p) => place(PF, p),
    shell = (x) => big * (x < 0 ? 0.3 * Math.sqrt(max(0, 1 - (x / 0.3) ** 2)) : mix(0.3, 0.165, step(-0.18, 0.66, x) * 1.3 - 0.12)),
    lames = [
      { a: 0.24, b: 0.47, col: WHITE2 },
      { a: 0.09, b: 0.34, col: WHITE },
      { a: -0.31, b: 0.17, col: WHITE },
    ],
    lip = (q, z) => q.b + 0.06 * exp(-((z / 0.08) ** 2)) - 0.2 * z * z,
    rad = (q, x, z) =>
      shell(x) + 0.05 * step(q.b - 0.18, q.b + 0.05, x) - (q.a < 0 ? 0 : 0.006) + 0.022 * exp(-((z / 0.022) ** 2)) * step(-0.1, 0.05, x),
    open = (x, y) => -y - 0.12 - 0.3 * max(0, x),
    skins = [two('sh' + n, 'ua' + n, 0.75), two('sh' + n, 'ua' + n, 0.4), two('sh' + n, 'ua' + n, 0)];
  return [
    ...lames.map((q, i) => ({
      cell: 0.0165,
      tris: [100, 110, 170][i],
      span: 0.62,
      center: PF.o,
      skin: () => skins[i],
      prims: f([field((x, y, z) => max((hypot(y, z) - rad(q, x, z)) * 0.85, x - lip(q, z), q.a - x, open(x, y)), [-0.06, 0.32], { color: q.col })]),
    })),
    ...lames.map((q, i) => ({
      cell: 0.0125,
      tris: [84, 90, 100][i],
      line: false,
      span: 0.62,
      center: PF.o,
      skin: () => skins[i],
      prims: f([
        field((x, y, z) => max(abs(hypot(y, z) - rad(q, x, z)) * 0.85 - 0.0165, abs(x - lip(q, z)) - 0.02, open(x, y) - 0.006), [-0.08, 0.32], {
          color: GOLD,
        }),
      ]),
    })),
    {
      cell: 0.0115,
      tris: 210,
      span: 0.75,
      center: PF.o,
      skin: only('sh' + n),
      prims: f([
        // a sprig of gold rooted in the shoulder
        ...[
          [0.1, 0.3, 0.9, 0.02],
          [0.02, 0.44, 1.1, -0.02],
          [-0.08, 0.42, 1.05, -0.05],
          [-0.17, 0.3, 0.9, -0.07],
        ].map(([z, l, k, x]) =>
          curve(
            [
              [x - 0.04, 0.25 * big, z],
              [x + 0.02, 0.3 * big + l * 0.45, z - 0.04],
              [x + 0.16, 0.27 * big + l, z - 0.24],
            ],
            leaf(0.07 * k),
            { color: GOLD, flat: [1, 0, 0, 2.4], n: 7 },
          ),
        ),
        curve(
          [
            [0.0, 0.27 * big, 0.2],
            [-0.02, 0.33 * big, 0],
            [-0.06, 0.24 * big, -0.24],
          ],
          () => 0.024,
          { color: GOLD2 },
        ),
      ]),
    },
  ];
});

/* ---------- belt, skirt, legs ---------- */
const HP = FRAMES[B.hips].o[1],
  inHips = (p) => place(at([0, HP, 0]), p);
const pelvis = [
  ell(0.25, 0.19, 0.195, { p: [0, -0.03, 0], color: UNDER }),
  ell(0.13, 0.135, 0.11, { p: [0.12, -0.12, -0.09], color: UNDER, k: 0.06, mirror: true }),
];
const thighs = [
  cap([0.18, -0.1, 0], [SIZE.hipX, SIZE.hipY - SIZE.thigh, 0], 0.16, 0.105, { color: UNDER, mirror: true, k: 0.05 }),
  ell(0.125, 0.29, 0.125, { p: [0.2, -0.36, 0.055], color: UNDER, k: 0.06, mirror: true }),
];
const legSkin = (x, y) => {
  const n = x < 0 ? 'R' : 'L',
    h = y - HP,
    k = SIZE.hipY - SIZE.thigh;
  if (h > -0.34) {
    const t = step(0.03, -0.24, h),
      m = step(-0.08, 0.08, x) * t;
    return { [B.hips]: 1 - t, [B.thL]: m, [B.thR]: t - m };
  }
  return two('th' + n, 'sn' + n, step(k + 0.11, k - 0.11, h));
};
const belt = [
  cut(
    (x, y, z) => solid(pelvis)(x, min(y, 0), z) - 0.032,
    (x, y, z) => abs(y - 0.085 + 0.05 * step(0.02, 0.24, z)) - 0.06,
    { color: GOLD2, disp: (x, y, z) => 0.008 * cos(atan2(x, z) * 26) * step(0.05, 0.02, abs(y - 0.08)) },
    [0, 0.16],
  ),
];
// the medal of the arena, worn at the belt, with its device scratched out
const medal = [
  cyl(0.115, 0.115, 0.05, 0.016, { p: [0, 0.035, 0.232], r: [PI / 2, 0, 0], color: GOLD }),
  tor(0.092, 0.012, { p: [0, 0.035, 0.258], r: [PI / 2, 0, 0], color: GOLD }),
  cap([-0.05, 0.075, 0.262], [0.045, -0.005, 0.262], 0.008, 0.008, { sub: true }),
  cap([-0.055, 0.03, 0.262], [0.03, -0.04, 0.262], 0.007, 0.007, { sub: true }),
];
const skirtSkin = (bone) => (x, y) => two('hips', bone, step(0.05, -0.12, y - HP));
const T1 = (s) => ({ a0: s * 0.92, w: 0.17, y1: 0.05, y0: -0.56, r1: 0.28, r0: 0.4, point: 0.25, tip: 0.45, keel: 0.02 }),
  T2 = (s) => ({ a0: s * 1.62, w: 0.17, y1: 0.06, y0: -0.4, r1: 0.3, r0: 0.4, point: 0.3, tip: 0.5, keel: 0.02 }),
  T3 = (s) => ({ a0: s * 2.45, w: 0.17, y1: 0.04, y0: -0.5, r1: 0.285, r0: 0.4, point: 0.35, tip: 0.45 }),
  TF = { a0: 0, w: 0.115, y1: 0.03, y0: -1.0, r1: 0.29, r0: 0.35, point: 0.45, tip: 0.12, th: 0.014 };
const frontSkin = (x, y) => {
  const h = y - HP;
  return h > -0.28 ? two('hips', 'front', step(0.05, -0.1, h)) : two('front', 'front2', step(-0.36, -0.6, h));
};
const LC = [0, HP - 0.22, 0];
const skirt = [
  {
    cell: 0.0135,
    tris: 130,
    span: 0.62,
    center: [0, HP - 0.45, 0.25],
    prims: inHips([wrap(TF, { color: SASH, disp: (x) => 0.007 * cos(x * 75) })]),
    skin: frontSkin,
  },
  { cell: 0.0115, tris: 120, line: false, span: 0.62, center: [0, HP - 0.45, 0.25], prims: inHips([hem(TF, 0.024)]), skin: frontSkin },
  ...[-1, 1].flatMap((s) => {
    const sk = skirtSkin(s < 0 ? 'skR' : 'skL');
    return [T1(s), T2(s), T3(s)].flatMap((d, i) => [
      {
        cell: 0.0145,
        tris: 84,
        span: 0.62,
        center: LC,
        prims: inHips([wrap(d, { color: i === 1 ? WHITE2 : WHITE })]),
        skin: i === 2 ? skirtSkin('back') : sk,
      },
      ...(i < 2 ? [{ cell: 0.0115, tris: 84, line: false, span: 0.62, center: LC, prims: inHips([hem(d)]), skin: sk }] : []),
    ]);
  }),
];
const legs = [-1, 1].flatMap((s) => {
  const n = s < 0 ? 'R' : 'L',
    TH = FRAMES[B['th' + n]].o,
    K = FRAMES[B['sn' + n]].o,
    F = FRAMES[B['ft' + n]].o,
    inTh = (p) => place(at(TH), p),
    inShin = (p) => place(at(K), p),
    inFoot = (p) => place({ o: F, x: [s, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, p),
    skin = (x, y) => two('sn' + n, 'ft' + n, step(F[1] + 0.09, F[1] - 0.025, y)),
    shin = [
      cap([0, -0.1, 0], [0, -0.7, -0.02], 0.112, 0.082, { color: WHITE }),
      ell(0.122, 0.21, 0.115, { p: [0, -0.23, -0.05], color: WHITE, k: 0.05 }),
      cap([0, -0.06, 0.085], [0, -0.64, 0.055], 0.032, 0.022, { color: WHITE, k: 0.07 }),
    ],
    shinD = solid(shin),
    right = s < 0; // the knee that touched the ground, and never quite came away
  return [
    {
      cell: 0.016,
      tris: 110,
      span: 0.5,
      center: [TH[0], TH[1] - 0.45, 0],
      skin: only('th' + n),
      prims: inTh([
        field(
          (x, y, z) => {
            const q = hypot(x * 0.98, z - 0.03),
              t = clamp((-y - 0.15) / 0.5);
            return max(abs(q - mix(0.178, 0.135, t)) - 0.018, -y - 0.64 + 0.1 * step(0.02, -0.1, z), y + 0.16, -z - 0.05) * 0.9;
          },
          [-0.62, -0.16],
          { color: WHITE },
        ),
      ]),
    },
    { cell: 0.017, tris: 150, span: 0.55, center: [K[0], K[1] - 0.36, 0], skin, prims: inShin(shin) },
    {
      cell: 0.0135,
      tris: 120,
      line: false,
      span: 0.55,
      center: [K[0], K[1] - 0.34, 0],
      skin,
      prims: inShin([
        cut(grow(shinD, 0.018), (x, y, z) => abs(y + 0.1 - z * 0.45) - 0.02, { color: GOLD }, [-0.16, 0]),
        cut(grow(shinD, 0.018), (x, y, z) => abs(y + 0.62 + z * 0.35) - 0.02, { color: GOLD }, [-0.68, -0.5]),
        ...(right
          ? [
              cut(
                grow(shinD, 0.014),
                (x, y, z) => max(abs(x + 0.03 * sin(y * 22)) - 0.012, abs(abs(x) - 0.05 + 0.05 * sin(y * 13)) - 0.02, -z, y + 0.1, -0.6 - y),
                { color: GOLD },
                [-0.6, 0],
              ),
            ]
          : []),
      ]),
    },
    {
      cell: 0.0145,
      tris: right ? 140 : 100,
      span: 0.27,
      center: K,
      skin: only('sn' + n),
      prims: inShin([
        ell(0.098, 0.115, 0.062, { p: [0, 0.015, 0.088], color: right ? GOLD : WHITE }),
        curve(
          [
            [0, -0.02, 0.12],
            [0, 0.1, 0.17],
            [0, 0.2, 0.17],
          ],
          (t) => mix(0.045, 0.006, t),
          { color: GOLD, k: 0.02 },
        ),
        ...[-1, 1].map((q) => ell(0.03, 0.075, 0.09, { p: [q * 0.1, 0.01, 0.02], color: right ? GOLD : WHITE2, k: 0.02 })),
      ]),
    },
    {
      cell: 0.0155,
      tris: 200,
      span: 0.4,
      center: [F[0], F[1], 0.08],
      skin,
      prims: inFoot([
        cap([0, 0.08, -0.02], [0, -0.05, -0.015], 0.095, 0.085, { color: UNDER }),
        cap([0, -0.06, -0.05], [0.006, -0.085, 0.24], 0.085, 0.07, { color: WHITE, k: 0.04 }),
        ell(0.094, 0.07, 0.14, { p: [0.006, -0.08, 0.2], color: WHITE, k: 0.03, disp: (x, y, z) => 0.006 * sin(z * 60) }),
        cap([0, -0.085, 0.3], [0, -0.05, 0.42], 0.045, 0.01, { color: GOLD, k: 0.03 }),
        field((x, y) => y + 0.14, [0, 1], { sub: true }),
      ]),
    },
  ];
});

/* ---------- everything together ---------- */
const HC = [0, HY + 0.24, 0],
  TC = [0, Y + 0.52, 0],
  under = [
    { cell: 0.017, tris: 330, span: 0.75, center: TC, prims: inTorso(body), skin: spine },
    { cell: 0.02, tris: 230, span: 0.75, center: [0, HP - 0.4, 0], prims: inHips([...pelvis, ...thighs]), skin: legSkin },
  ];
const main = [
  { cell: 0.0125, tris: 460, span: 0.36, center: HC, prims: inHead(helm), skin: only('helm'), ao: 0.7 },
  { cell: 0.0095, tris: 200, line: false, span: 0.36, center: HC, prims: inHead(helmTrim), skin: only('helm') },
  { cell: 0.0105, tris: 640, span: 0.62, center: [0, HY + 0.45, -0.05], prims: inHead(laurel), skin: only('helm'), ao: 0.5 },
  ...under,
  { cell: 0.0145, tris: 560, span: 0.62, center: TC, prims: inTorso(cuirass), skin: chest },
  { cell: 0.0125, tris: 330, line: false, span: 0.62, center: TC, prims: inTorso(cuirassRim), skin: chest },
  { cell: 0.0095, tris: 300, line: false, span: 0.45, center: [0, Y + 0.58, 0.2], prims: inTorso(roots), skin: chest },
  ...bands.map((b) => ({ cell: 0.0135, tris: 130, span: 0.4, center: [0, Y + 0.15, 0], prims: inTorso([b]), skin: chest })),
  { cell: 0.0135, tris: 130, span: 0.3, center: [0, Y + 1, 0], prims: inTorso(gorget), skin: () => two('torso', 'head', 0.25) },
  { cell: 0.0125, tris: 80, line: false, span: 0.3, center: [0, Y + 1.04, 0], prims: inTorso(gorgetRim), skin: () => two('torso', 'head', 0.25) },
  ...arms,
  ...pauldrons,
  { cell: 0.0145, tris: 120, span: 0.4, center: [0, HP + 0.05, 0], prims: inHips(belt), skin: only('hips') },
  { cell: 0.0095, tris: 150, span: 0.2, center: [0, HP + 0.03, 0.23], prims: inHips(medal), skin: only('hips') },
  ...skirt,
  ...legs,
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
// what burns: the seam of the helm, the seed over the heart, and the light that leaks out at the waist
const glow = [
  {
    cell: 0.006,
    tris: 150,
    span: 0.2,
    center: [0, HY + 0.2, 0.17],
    ao: 0,
    skin: only('helm'),
    prims: inHead([
      cut(
        grow(helmD, -0.012),
        (x, y, z) => max(slit(x, y) - 0.004, -z, abs(helmD(x, y, z) + 0.014) - 0.007),
        { color: [0xff8a2a, 0xffe0a0] },
        [0.08, 0.26],
      ),
    ]),
  },
  {
    cell: 0.011,
    tris: 70,
    span: 0.1,
    center: [0.1, Y + 0.69, 0.27],
    ao: 0,
    skin: only('torso'),
    prims: inTorso([ell(0.036, 0.04, 0.03, { p: [0.1, 0.69, 0.278], color: [0xff7a1a, 0xffe6b0] })]),
  },
];

/* ---------- the hilt: plain, old, wrapped by hand. The only thing here that was never gilded ---------- */
const hilt = [
  {
    cell: 0.013,
    tris: 200,
    span: 0.75,
    center: [0, -0.5, 0],
    prims: [
      cap([0, -1.0, 0], [0, -0.05, 0], 0.036, 0.042, { color: [0x3a1a1c, 0x6a3428], disp: (x, y, z) => 0.007 * sin(y * 85 + atan2(x, z)) }),
      cyl(0.075, 0.055, 0.1, 0.02, { p: [0, -1.06, 0], color: GOLD, k: 0.01 }),
      cap([0, -1.11, 0], [0, -1.2, 0], 0.045, 0.012, { color: GOLD, k: 0.02 }),
    ],
  },
  {
    cell: 0.0135,
    tris: 330,
    span: 0.6,
    center: [0, 0.05, 0],
    prims: [
      ell(0.13, 0.12, 0.085, { p: [0, 0.03, 0], color: GOLD }),
      ...[-1, 1].map((s) =>
        curve(
          [
            [s * 0.05, 0.02, 0],
            [s * 0.34, -0.05, 0],
            [s * 0.47, 0.18, 0],
          ],
          (t) => mix(0.07, 0.02, t) + 0.02 * exp(-(((t - 0.95) / 0.1) ** 2)),
          { color: GOLD, k: 0.03, flat: [0, 0, 1, 1.5] },
        ),
      ),
      ...[-1, 1].map((s) =>
        curve(
          [
            [s * 0.06, 0.06, 0],
            [s * 0.16, 0.16, 0],
            [s * 0.13, 0.36, 0],
          ],
          leaf(0.05),
          { color: WHITE, k: 0.01, flat: [0, 0, 1, 1.6] },
        ),
      ),
    ],
  },
];
sculpt('boss_duel', { main, face: faceM, glow, hilt }, { skinned: true });
