// Sculpts the gladiator, standing with his arms out, on the bones in js/herorig.js.
import { sculpt, sphere, ell, cap, box, tor, cyl, field, place, solid } from './sculpt.mjs';
import { BONES as B, FRAMES, SIZE, TAIL } from '../js/herorig.js';
const { max, min, abs, hypot, sin, cos, atan2, PI, exp } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)),
  mix = (a, b, t) => a + (b - a) * t,
  step = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
const only = (b) => () => ({ [B[b]]: 1 });
const two = (a, b, t) => ({ [B[a]]: 1 - t, [B[b]]: t });

// colours: [dark, light], from bottom to top
const SKIN = [0xe8ad8c, 0xffd9bd],
  IRON = [0x33297a, 0x7a68d0],
  IRON2 = [0x4a3e9a, 0xa294f2],
  DARK = [0x1b1438, 0x362a66],
  GOLD = [0xc98a35, 0xffe39a],
  WINE = [0x5a1640, 0xa8386c],
  CLOTH = [0x33235a, 0x5e4a92],
  HAIR = [0xa9a6e0, 0xffffff],
  LEATHER = [0x3b1f38, 0x6e3c50];

/* ---------- tools ---------- */
// a tapered, bent strand through points, w wide and flattened by `f` along the direction n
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
const taper =
  (r, tip = 0.004, belly = 0.35) =>
  (t) =>
    mix(tip, r, t < belly ? 0.72 + 0.28 * sin(((t / belly) * PI) / 2) : cos((((t - belly) / (1 - belly)) * PI) / 2) ** 0.8);
// a curved plate wrapped around the hips: a0 its bearing, w its half width, from y1 down to y0
const wrap = ({ a0, w, y1, y0, r1, r0, th = 0.013, point = 0.3, squash = 0.86, tip = 0.35 }, o) =>
  field(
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
        dr = abs(r - R - 0.012 * (1 - (side / w) ** 2)) - th,
        da = side - half,
        dy = max(y - y1, y0 - y);
      return hypot(max(dr, 0), max(da, 0), max(dy, 0)) + min(max(dr, da, dy), 0) - 0.004;
    },
    [y0, y1],
    o,
  );
const cut = (f, g, o, range) => field((x, y, z) => max(f(x, y, z), g(x, y, z)), range, o);
const grow = (f, by) => (x, y, z) => f(x, y, z) - by;

/* ---------- head: written around the neck joint ---------- */
const HY = FRAMES[B.head].o[1],
  at = (o) => ({ o, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }),
  inHead = (p) => place(at([0, HY, 0.012]), p);
const blush = (x, y) => {
  const g = exp(-(((abs(x) - 0.058) / 0.022) ** 2) - ((y - 0.078) / 0.016) ** 2);
  return [1, 1 - 0.22 * g, 1 - 0.18 * g];
};
const face = [
  ell(0.103, 0.125, 0.122, { p: [0, 0.145, -0.012], color: SKIN, tint: blush }),
  ell(0.077, 0.09, 0.082, { p: [0, 0.07, 0.028], color: SKIN, k: 0.05, tint: blush }),
  sphere(0.026, { p: [0, 0.004, 0.081], color: SKIN, k: 0.045 }),
  cap([0.066, 0.055, 0.01], [0.016, 0.004, 0.075], 0.02, 0.018, { color: SKIN, k: 0.035, mirror: true }), // jaw
  ell(0.026, 0.018, 0.018, { p: [0.05, 0.082, 0.084], color: SKIN, k: 0.03, mirror: true, tint: blush }), // cheekbones
  ell(0.03, 0.019, 0.022, { p: [0.041, 0.115, 0.123], r: [0, 0.3, 0.05], k: 0.024, sub: true, mirror: true }), // eye sockets
  cap([0, 0.127, 0.103], [0, 0.077, 0.127], 0.0085, 0.0125, { color: SKIN, k: 0.014 }), // nose
  ell(0.017, 0.008, 0.012, { p: [0, 0.071, 0.112], color: SKIN, k: 0.012 }),
  cap([0.014, 0.137, 0.112], [0.07, 0.142, 0.085], 0.0095, 0.008, { color: SKIN, k: 0.016, mirror: true }), // brow ridge
  ell(0.024, 0.007, 0.01, { p: [0, 0.0445, 0.105], color: [0xd98a78, 0xe8a08c], k: 0.012 }),
  ell(0.019, 0.007, 0.01, { p: [0, 0.033, 0.104], color: [0xe09a86, 0xeeb09c], k: 0.01 }),
];
const faceD = solid(face);
// eyes: painted patches that follow the face
const onFace = (outline, by, o) =>
  cut(
    (x, y, z) => abs(faceD(x, y, z) - by) - 0.0022,
    (x, y, z) => max(outline(abs(x), y), 0.03 - z),
    o,
    [0.09, 0.14],
  );
const eyeShape = (x, y) => {
  // an almond with a lifted outer corner
  const u = (x - 0.043) / 0.027,
    m = 0.1115 + 0.004 * u,
    up = 0.0172 * (1 - abs(u) ** 2.4),
    dn = 0.012 * (1 - abs(u) ** 2);
  return max(y - m - up, m - dn - y, (abs(u) - 1) * 0.027);
};
const iris = (x, y) => hypot(x - 0.0415, (y - 0.114) * 0.86);
const eyes = onFace(eyeShape, 0.0015, { color: [0xffffff, 0xd9d3f5] });
const irisP = onFace((x, y) => max(iris(x, y) - 0.0134, eyeShape(x, y) + 0.0005), 0.004, { color: [0xb06cff, 0x4a16b8] });
const pupil = onFace((x, y) => max(iris(x, y) - 0.0056, eyeShape(x, y)), 0.0055, { color: 0x120630 });
const lash = onFace(
  (x, y) => {
    const u = (x - 0.0445) / 0.032,
      m = 0.1115 + 0.004 * u + 0.018 * (1 - min(1, abs(u)) ** 2.4),
      w = 0.0024 + 0.0028 * clamp((u + 1) / 2);
    return max(abs(y - m - 0.0012) - w, (abs(u) - 1) * 0.032);
  },
  0.0055,
  { color: 0x1c0f38 },
);
const brow = onFace(
  (x, y) => {
    const u = clamp((x - 0.012) / 0.066),
      m = 0.1425 + 0.0185 * u - 0.017 * u ** 3;
    return max(abs(y - m) - mix(0.0052, 0.0016, u ** 1.5), 0.012 - x, x - 0.078);
  },
  0.004,
  { color: 0x8f8ac6 },
);

const mouth = onFace((x, y) => max(abs(y - 0.0395 + 0.0025 * (x / 0.02) ** 2 * -1) - 0.0016, x - 0.021), 0.0035, { color: 0x7a3448 });
const skull = ell(0.118, 0.128, 0.135, { p: [0, 0.165, -0.032] }),
  hairline = (x, y, z) => {
    // the face opening
    const e = hypot(x / 0.088, (y - 0.075) / 0.125);
    return z < 0.0 ? -1 : (1 - e) * 0.08;
  };
const streak = (x, y, z) => 0.0045 * sin(atan2(x, y - 0.1) * 17 + z * 12) * step(0.12, 0.2, y);
const lock = (P, r, tip) => strand(P, taper(r, tip), { color: HAIR, k: 0.006 });
const both = (P, r, j = 0) => [
  lock(P, r),
  lock(
    P.map(([x, y, z]) => [-x * (1 - j), y + j * 0.12, z - j * 0.03]),
    r * (1 - j * 0.5),
  ),
];
const hair = [
  cut(skull.dist, hairline, { color: HAIR, disp: streak }, [0.02, 0.29]),
  // swept fringe, parted on his right
  lock(
    [
      [-0.03, 0.27, 0.06],
      [0.06, 0.29, 0.17],
      [0.092, 0.135, 0.115],
    ],
    0.032,
  ),
  lock(
    [
      [-0.035, 0.27, 0.06],
      [0.01, 0.28, 0.175],
      [0.04, 0.155, 0.142],
    ],
    0.026,
  ),
  lock(
    [
      [-0.04, 0.27, 0.06],
      [-0.085, 0.275, 0.15],
      [-0.088, 0.135, 0.112],
    ],
    0.029,
  ),
  lock(
    [
      [-0.03, 0.27, 0.07],
      [-0.03, 0.265, 0.17],
      [-0.018, 0.165, 0.147],
    ],
    0.016,
  ),
  // long side strands
  ...both(
    [
      [0.095, 0.2, 0.06],
      [0.135, 0.1, 0.085],
      [0.094, -0.035, 0.09],
    ],
    0.026,
    0.08,
  ),
  ...both(
    [
      [0.1, 0.17, 0.02],
      [0.15, 0.07, 0.03],
      [0.118, -0.06, 0.03],
    ],
    0.03,
    0.05,
  ),
  // swept back crown, layered from the parting to the tie
  lock(
    [
      [-0.02, 0.275, 0.055],
      [0.01, 0.37, -0.05],
      [0.015, 0.27, -0.215],
    ],
    0.036,
  ),
  ...both(
    [
      [0.035, 0.27, 0.045],
      [0.1, 0.355, -0.06],
      [0.085, 0.235, -0.22],
    ],
    0.036,
    0.04,
  ),
  ...both(
    [
      [0.08, 0.235, 0.03],
      [0.158, 0.285, -0.075],
      [0.135, 0.175, -0.215],
    ],
    0.034,
    0.05,
  ),
  ...both(
    [
      [0.095, 0.17, -0.01],
      [0.155, 0.17, -0.09],
      [0.12, 0.08, -0.19],
    ],
    0.032,
    0.05,
  ),
  ...both(
    [
      [0.075, 0.09, -0.08],
      [0.115, 0.03, -0.12],
      [0.07, -0.065, -0.125],
    ],
    0.034,
    0.06,
  ),
  ell(0.055, 0.05, 0.055, { p: [0, 0.21, -0.145], color: HAIR, k: 0.03 }),
];
const T0 = [0, TAIL.at[1], TAIL.at[2]];
const tail = [
  strand(
    [
      [0, T0[1] + 0.0, T0[2] - 0.0],
      [0, T0[1] - 0.35, T0[2] - 0.05],
      [0, T0[1] - TAIL.n * TAIL.len - 0.04, T0[2]],
    ],
    (t) => 0.034 + 0.044 * sin(min(1, t * 1.7) * PI * 0.62) - 0.068 * t ** 1.9,
    {
      color: [0x9d97dc, 0xffffff],
      disp: (x, y, z) => 0.008 * sin(atan2(x, z + 0.17) * 5 + y * 9),
    },
  ),
  strand(
    [
      [0.02, T0[1] - 0.05, T0[2]],
      [0.115, T0[1] - 0.3, T0[2] - 0.02],
      [0.085, T0[1] - 0.6, T0[2] - 0.02],
    ],
    taper(0.034),
    { color: HAIR, k: 0.012 },
  ),
  strand(
    [
      [-0.02, T0[1] - 0.05, T0[2]],
      [-0.12, T0[1] - 0.26, T0[2] - 0.02],
      [-0.09, T0[1] - 0.5, T0[2]],
    ],
    taper(0.032),
    { color: HAIR, k: 0.012 },
  ),
];
const tailSkin = (x, y) => {
  const u = clamp((HY + TAIL.at[1] - y) / TAIL.len - 0.5, 0, TAIL.n - 1),
    i = min(TAIL.n - 2, u | 0);
  return two('t' + i, 't' + (i + 1), u - i);
};
const crown = [
  cut(
    grow(skull.dist, 0.017),
    (x, y, z) =>
      abs(y - 0.19 - z * 0.12 - 0.022 * exp(-((x / 0.03) ** 2)) * step(0, 0.05, z)) - 0.0085 - 0.012 * exp(-((x / 0.022) ** 2)) * step(0, 0.05, z),
    { color: GOLD },
    [0.16, 0.23],
  ),
];
const horns = [-1, 1].map((s) =>
  strand(
    [
      [s * 0.108, 0.2, 0.01],
      [s * 0.2, 0.26, 0.0],
      [s * 0.175, 0.4, -0.1],
    ],
    (t) => mix(0.023, 0.003, t ** 0.8),
    { color: [0x3a2f7c, 0xa996ff] },
  ),
);

/* ---------- torso ---------- */
const Y = FRAMES[B.torso].o[1];
const inTorso = (p) => place(at([0, Y, 0]), p);
const body = [
  ell(0.155, 0.2, 0.108, { p: [0, 0.1, 0.0], color: SKIN }), // waist
  ell(0.222, 0.18, 0.143, { p: [0, 0.36, -0.012], color: SKIN, k: 0.1 }), // ribs
  cap([0.03, 0.5, -0.02], [0.235, 0.5, -0.015], 0.085, 0.08, { color: SKIN, k: 0.06, mirror: true }), // shoulder girdle
  cap([0.02, 0.64, -0.035], [0.22, 0.54, -0.03], 0.052, 0.056, { color: SKIN, k: 0.06, mirror: true }), // trapezius
  ell(0.115, 0.08, 0.055, { p: [0.095, 0.415, 0.1], r: [0.15, 0.3, 0.25], color: SKIN, k: 0.022, mirror: true }), // chest
  ell(0.055, 0.15, 0.075, { p: [0.155, 0.31, -0.05], r: [0, 0, -0.25], color: SKIN, k: 0.05, mirror: true }), // back
  ell(0.034, 0.03, 0.022, { p: [0.036, 0.255, 0.105], color: SKIN, k: 0.02, mirror: true }), // abdomen
  ell(0.034, 0.031, 0.022, { p: [0.036, 0.193, 0.102], color: SKIN, k: 0.02, mirror: true }),
  ell(0.033, 0.034, 0.022, { p: [0.034, 0.126, 0.097], color: SKIN, k: 0.02, mirror: true }),
  ell(0.03, 0.075, 0.05, { p: [0.12, 0.17, 0.05], r: [0, 0, 0.2], color: SKIN, k: 0.02, mirror: true }), // flanks
  cap([0, 0.52, -0.012], [0, 0.69, 0.004], 0.074, 0.063, { color: SKIN, k: 0.045 }), // neck
  cap([0.045, 0.7, -0.0], [0.014, 0.535, 0.075], 0.016, 0.014, { color: SKIN, k: 0.02, mirror: true }),
  cap([0.022, 0.522, 0.078], [0.2, 0.55, 0.035], 0.013, 0.012, { color: SKIN, k: 0.02, mirror: true }), // collarbones
];
const bodyD = solid(body);
const spine = (x, y, z) => {
  const h = y - Y;
  if (h > 0.56) return two('torso', 'head', step(0.58, 0.76, h));
  const s = step(0.2, 0.31, abs(x)) * step(0.3, 0.44, h) * 0.8;
  if (s > 0) return { [B.torso]: 1 - s, [B[x < 0 ? 'shR' : 'shL']]: s };
  return two('hips', 'torso', step(-0.06, 0.2, h));
};
// half a breastplate on the shield side, cut along a sweeping line from his right hip to his neck
const line = (x, y) => 0.075 + 0.16 * step(0.46, 0.1, y) * 1.0 - 0.16 * step(0.3, 0.52, y) - x;
const cuirassEdge = (x, y, z) => max(z > 0 ? line(x, y) : -0.03 - x, 0.13 - y + 0.05 * x, y - 0.565 + abs(x) * 0.12);
const cuirass = [
  cut(
    grow(bodyD, 0.02),
    cuirassEdge,
    { color: IRON, disp: (x, y, z) => -0.006 * exp(-(((y - 0.3 - x * 0.35) / 0.008) ** 2)) - 0.006 * exp(-(((y - 0.215 - x * 0.35) / 0.008) ** 2)) },
    [0.12, 0.56],
  ),
];
const trim = [cut(grow(bodyD, 0.029), (x, y, z) => abs(cuirassEdge(x, y, z) + 0.01) - 0.0125, { color: GOLD }, [0.1, 0.56])];
// harness from the armoured shoulder to the bare hip, with a broad buckle
const strap = (x, y) => abs((y - 0.35) * 0.78 - (x - 0.0) * 0.72 + 0.0) - 0.028;
const harness = [
  cut(
    grow(bodyD, 0.0135),
    (x, y, z) => max(z > -0.02 ? strap(x, y) : abs(y - 0.2 - (-x - 0.13) * 0.0 - 0.1 * step(-0.2, 0.2, x)) - 0.028, x - 0.1, 0.02 - y),
    { color: LEATHER },
    [0.05, 0.6],
  ),
];
const collar = [
  field(
    (x, y, z) => {
      const q = hypot(x * 0.86, z + 0.012),
        a = atan2(x, z + 0.012),
        h = 0.595 + 0.03 * cos(a + PI) + 0.012 * sin(a * 3 + 1),
        w = hypot(max(0, abs(y - h) - 0.026), q - 0.108 + (y - h) * 0.35) - 0.024;
      return w - 0.006 * sin(a * 2 + y * 95 + 1.2 * sin(a * 3));
    },
    [0.55, 0.66],
    { color: WINE },
  ),
];

/* ---------- arms: written along the arm's own axes, folding towards +Z ---------- */
const A = SIZE.arm,
  W = SIZE.arm + SIZE.fore;
const armF = (s) => FRAMES[B[s < 0 ? 'uaR' : 'uaL']],
  handF = (s) => FRAMES[B[s < 0 ? 'haR' : 'haL']];
const armSkin = (s) => {
  const n = s < 0 ? 'R' : 'L',
    F = armF(s);
  return (x, y, z) => {
    const l = -((x - F.o[0]) * F.y[0] + (y - F.o[1]) * F.y[1] + (z - F.o[2]) * F.y[2]);
    if (l < 0.12) return two('sh' + n, 'ua' + n, step(-0.03, 0.11, l));
    if (l < W - 0.06) return two('ua' + n, 'la' + n, step(A - 0.06, A + 0.06, l));
    return two('la' + n, 'ha' + n, step(W - 0.035, W + 0.03, l));
  };
};
const armMeat = (c, f = 1) => [
  ell(0.1 * f, 0.112, 0.1 * f, { p: [0.0, -0.03, 0], color: c }), // deltoid
  cap([0, 0, 0], [0, -A, 0], 0.066 * f, 0.05 * f, { color: c, k: 0.03 }),
  ell(0.053 * f, 0.088, 0.052 * f, { p: [0, -0.165, 0.032], color: c, k: 0.02 }), // biceps
  ell(0.052 * f, 0.1, 0.048 * f, { p: [0, -0.15, -0.03], color: c, k: 0.02 }), // triceps
  cap([0, -A, 0], [0, -W, 0], 0.05 * f, 0.038 * f, { color: c, k: 0.02 }),
  ell(0.061 * f, 0.09, 0.057 * f, { p: [0.006, -A - 0.075, 0.004], color: c, k: 0.03 }), // forearm
];
// skin that runs unbroken from the chest down the bare arm
const skinned = (x, y, z) => {
  const F = armF(-1),
    l = -((x - F.o[0]) * F.y[0] + (y - F.o[1]) * F.y[1] + (z - F.o[2]) * F.y[2]);
  if (l > 0.12 && x < -0.3) return armSkin(-1)(x, y, z);
  if (x > -0.17 || y < Y + 0.24) return spine(x, y, z);
  const u = step(-0.03, 0.12, l) * step(0.21, 0.3, -x),
    a = step(0.17, 0.3, -x);
  return { [B.uaR]: u, [B.shR]: a * (1 - u), [B.torso]: (1 - a) * (1 - u) };
};
// a closed fist around the hilt (Y), wrist at -Z
const R0 = 0.05;
const fist = (c) => [
  ell(0.034, 0.048, 0.047, { p: [-0.0, -0.002, -0.045], color: c }),
  ...[0, 1, 2, 3].map((i) => {
    const y = 0.036 - i * 0.0245;
    return tor(i === 3 ? 0.043 : 0.047, i === 3 ? 0.0125 : 0.0145, { p: [0, y, 0.002], color: c, k: 0.004, r: [0.05, 0, 0] });
  }),
  cap([0.03, 0.045, -0.045], [0.048, 0.055, 0.012], 0.0155, 0.014, { color: c, k: 0.012 }),
  cap([0.048, 0.055, 0.012], [0.012, 0.052, 0.05], 0.014, 0.0115, { color: c, k: 0.006 }),
];
const armR = [
  { cell: 0.0065, tris: 220, span: 0.14, center: handF(-1).o, prims: place(handF(-1), fist(SKIN)), skin: only('haR'), ao: 1 },
  {
    cell: 0.008,
    tris: 110,
    span: 0.2,
    center: mid(-1, 0.5),
    skin: armSkin(-1),
    prims: place(armF(-1), [
      cyl(0.049, 0.067, 0.15, 0.008, { p: [0.002, -W + 0.075, 0.002], color: LEATHER, disp: (x, y, z) => 0.0045 * sin(y * 130 + x * 40) }),
    ]),
  },
  {
    cell: 0.0075,
    tris: 84,
    line: false,
    span: 0.2,
    center: mid(-1, 0.4),
    skin: armSkin(-1),
    prims: place(armF(-1), [
      tor(0.067, 0.0095, { p: [0.002, -W + 0.15, 0.002], color: GOLD }),
      tor(0.051, 0.0085, { p: [0.002, -W + 0.004, 0.002], color: GOLD }),
    ]),
  },
];
function mid(s, l) {
  const F = armF(s);
  return F.o.map((v, i) => v - F.y[i] * l);
}
// the back of an arm is -Z; plates sit there
const gaunt = (x, y, z) => 0.012 * step(0.02, -0.03, z);
const armL = [
  { cell: 0.0095, tris: 110, span: 0.4, center: mid(1, 0.24), prims: place(armF(1), armMeat(DARK, 1.0).slice(1)), skin: armSkin(1) },
  { cell: 0.0065, tris: 220, span: 0.14, center: handF(1).o, prims: place(handF(1), fist(IRON2)), skin: only('haL'), ao: 1 },
  {
    cell: 0.0085,
    tris: 190,
    span: 0.24,
    center: mid(1, 0.44),
    skin: armSkin(1),
    prims: place(armF(1), [
      cyl(0.053, 0.076, 0.21, 0.006, {
        p: [0, -W + 0.1, 0],
        color: IRON,
        disp: (x, y, z) => gaunt(x, y, z) - 0.006 * exp(-((x / 0.007) ** 2)) * step(0, -0.02, z),
      }),
      cap([0, -A - 0.07, -0.055], [0, -A + 0.06, -0.125], 0.03, 0.004, { color: [0x8576dc, 0x3a2f7c], k: 0.02 }), // elbow fin
    ]),
  },
  {
    cell: 0.0075,
    tris: 84,
    line: false,
    span: 0.2,
    center: mid(1, 0.45),
    skin: armSkin(1),
    prims: place(armF(1), [
      tor(0.077, 0.012, { p: [0, -W + 0.208, -0.003], color: GOLD }),
      tor(0.057, 0.0115, { p: [0, -W + 0.004, -0.004], color: GOLD }),
    ]),
  },
];

/* ---------- the pauldron: layered plates that ride the left shoulder ---------- */
const PF = { o: [0.31, Y + 0.505, -0.005], ...tilt(-0.5) };
function tilt(a) {
  // X points out along the shoulder, Y up out of it
  return { x: [cos(a), sin(a), 0], y: [-sin(a), cos(a), 0], z: [0, 0, 1] };
}
const inPaul = (p) => place(PF, p);
// plates overlap down the arm (+X): each spans x from a to b, and flares at its lip over the next one
const shell = (x) => (x < 0 ? 0.2 * Math.sqrt(max(0, 1 - (x / 0.19) ** 2)) : mix(0.2, 0.108, step(-0.12, 0.42, x) * 1.35 - 0.12));
const lames = [
  { a: 0.16, b: 0.295, col: IRON },
  { a: 0.06, b: 0.215, col: IRON2 },
  { a: -0.2, b: 0.105, col: IRON },
];
const lipAt = (q, z) => q.b + 0.035 * exp(-((z / 0.05) ** 2)) - 0.25 * z * z;
const radiusAt = (q, x, z) =>
  shell(x) + 0.032 * step(q.b - 0.12, q.b + 0.03, x) + (q.a < 0 ? 0 : -0.004) + 0.012 * exp(-((z / 0.014) ** 2)) * (x > 0 ? 1 : 0);
const open = (x, y) => -y - 0.085 - 0.3 * max(0, x); // leave the armpit free
const plates = lames.map((q) =>
  field((x, y, z) => max((hypot(y, z) - radiusAt(q, x, z)) * 0.85, x - lipAt(q, z), q.a - x, open(x, y)), [-0.04, 0.2], { color: q.col }),
);
const rims = lames.map((q) =>
  field((x, y, z) => max(abs(hypot(y, z) - radiusAt(q, x, z)) * 0.85 - 0.0105, abs(x - lipAt(q, z)) - 0.0125, open(x, y) - 0.004), [-0.05, 0.2], {
    color: GOLD,
  }),
);
const crest = [
  // a swept fin of three blades along the top
  ...[
    [[-0.05, 0.17, 0.02], [-0.01, 0.4, 0.0], [0.15, 0.53, -0.1], 0.046],
    [[0.05, 0.17, 0.02], [0.12, 0.34, 0.0], [0.28, 0.4, -0.1], 0.04],
    [[0.14, 0.1, 0.02], [0.25, 0.2, 0.0], [0.37, 0.2, -0.1], 0.032],
  ].map(([a, b, c, r]) => strand([a, b, c], (t) => mix(r, 0.003, t ** 0.9), { color: [0xc98a35, 0xffedb8] })),
];
const pSkin = only('shL');
const lameSkin = [two('shL', 'uaL', 0.75), two('shL', 'uaL', 0.4), two('shL', 'uaL', 0)];

/* ---------- belt, skirt, legs ---------- */
const HP = FRAMES[B.hips].o[1];
const inHips = (p) => place(at([0, HP, 0]), p);
const pelvis = [
  ell(0.168, 0.12, 0.13, { p: [0, -0.02, -0.005], color: CLOTH }),
  ell(0.085, 0.085, 0.07, { p: [0.075, -0.075, -0.06], color: CLOTH, k: 0.04, mirror: true }),
];
const thighs = [
  cap([0.1, -0.06, 0], [SIZE.hipX, -0.05 - SIZE.thigh, 0], 0.108, 0.066, { color: CLOTH, mirror: true }),
  ell(0.08, 0.17, 0.078, { p: [0.112, -0.2, 0.038], color: CLOTH, k: 0.04, mirror: true }),
  ell(0.07, 0.15, 0.06, { p: [0.105, -0.24, -0.04], color: CLOTH, k: 0.04, mirror: true }),
];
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
const belt = [
  cut(
    (x, y, z) => solid(pelvis)(x, min(y, 0.0) - 0.0, z) - 0.016,
    (x, y, z) => abs(y - 0.06 + 0.03 * step(0.02, 0.16, z)) - 0.05,
    { color: LEATHER, disp: (x, y) => 0.004 * cos(y * 170) },
    [0, 0.1],
  ),
];
const buckle = [
  ell(0.062, 0.056, 0.022, { p: [0, 0.03, 0.152], color: GOLD }),
  ell(0.037, 0.033, 0.03, { p: [0, 0.03, 0.166], sub: true }),
  cap([0.05, 0.035, 0.148], [0.135, 0.06, 0.112], 0.021, 0.008, { color: GOLD, k: 0.01, mirror: true }),
];
const skirtSkin = (bone) => (x, y) => two('hips', bone, step(0.03, -0.07, y - HP));
const rear = (s) => [wrap({ a0: s * 2.15, w: 0.12, y1: 0.03, y0: -0.29, r1: 0.18, r0: 0.262, point: 0.4, tip: 0.4 }, { color: IRON })];
const hem = (d, o) => {
  // the gold border of a plate: the band between it and a smaller copy
  const a = wrap(d).dist,
    b = wrap({ ...d, w: d.w - 0.0165, y0: d.y0 + 0.022, y1: d.y1 + 0.1, th: 0.05 }).dist;
  return cut(grow(a, 0.0055), (x, y, z) => 0.0 - b(x, y, z), { color: GOLD, ...o }, [d.y0, d.y1]);
};
const D1 = (s) => ({ a0: s * 0.78, w: 0.098, y1: 0.03, y0: -0.31, r1: 0.178, r0: 0.262, point: 0.35, tip: 0.4 });
const D2 = (s) => ({ a0: s * 1.05, w: 0.098, y1: 0.045, y0: -0.17, r1: 0.196, r0: 0.262, point: 0.3, tip: 0.5 });
const frontD = { a0: 0, w: 0.072, y1: 0.02, y0: -0.47, r1: 0.185, r0: 0.215, point: 0.12, tip: 0.18, th: 0.009 };
const tabard = [wrap(frontD, { color: WINE, disp: (x) => 0.004 * cos(x * 120) })];

const legs = [-1, 1].flatMap((s) => {
  const n = s < 0 ? 'R' : 'L',
    K = FRAMES[B['sn' + n]].o,
    F = FRAMES[B['ft' + n]].o,
    inShin = (p) => place(at(K), p),
    inFoot = (p) => place({ o: F, x: [s, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, p),
    skin = (x, y) => two('sn' + n, 'ft' + n, step(F[1] + 0.055, F[1] - 0.015, y)),
    shin = [
      cap([0, -0.06, 0.0], [0, -0.42, -0.012], 0.068, 0.05, { color: IRON }),
      ell(0.074, 0.125, 0.068, { p: [0, -0.13, -0.03], color: IRON, k: 0.03 }), // calf
      cap([0, -0.05, 0.05], [0, -0.38, 0.034], 0.02, 0.014, { color: IRON2, k: 0.045 }), // ridge
    ],
    shinD = solid(shin);
  return [
    { cell: 0.011, tris: 130, span: 0.33, center: [K[0], K[1] - 0.22, 0], skin, prims: inShin(shin) },
    {
      cell: 0.0085,
      tris: 84,
      line: false,
      span: 0.33,
      center: [K[0], K[1] - 0.2, 0],
      skin,
      prims: inShin([
        // gold cuffs, top and ankle
        cut(grow(shinD, 0.011), (x, y, z) => abs(y + 0.06 - z * 0.45) - 0.0125, { color: GOLD }, [-0.1, 0]),
        cut(grow(shinD, 0.011), (x, y, z) => abs(y + 0.35 + z * 0.35) - 0.0115, { color: GOLD }, [-0.4, -0.3]),
      ]),
    },
    {
      cell: 0.009,
      tris: 80,
      span: 0.16,
      center: K,
      skin: only('sn' + n),
      prims: inShin([
        ell(0.056, 0.066, 0.036, { p: [0, 0.01, 0.054], color: IRON2 }),
        cap([0, -0.01, 0.075], [0, 0.105, 0.115], 0.026, 0.003, { color: GOLD, k: 0.012 }),
      ]),
    },
    {
      cell: 0.0095,
      tris: 170,
      span: 0.22,
      center: [F[0], F[1], 0.05],
      skin,
      prims: inFoot([
        cap([0, 0.05, -0.012], [0, -0.03, -0.008], 0.058, 0.052, { color: DARK }),
        cap([0, -0.035, -0.025], [0.004, -0.05, 0.145], 0.052, 0.042, { color: DARK, k: 0.03 }),
        ell(0.055, 0.04, 0.085, { p: [0.004, -0.048, 0.13], color: IRON, k: 0.02 }),
        cap([0.002, -0.048, 0.175], [0, -0.025, 0.24], 0.026, 0.006, { color: IRON2, k: 0.018 }),
        field((x, y) => y + 0.084, [0, 1], { sub: true }),
      ]),
    },
  ];
});

/* ---------- everything together ---------- */
const HC = [0, HY + 0.15, 0],
  TC = [0, Y + 0.32, 0],
  LC = [0, HP - 0.12, 0];
const headSkin = only('head');
// a drawn face wants big calm planes of light, so it is lit almost as if it were an egg
const soft = (x, y, z, n) => {
  const m = [x / 0.1, ((y - HY - 0.1) / 0.16) * 0.5, z / 0.115],
    l = hypot(...m) || 1,
    k = 0.8 * step(-0.03, 0.05, z);
  return n.map((v, i) => mix(v, m[i] / l, k));
};
const parts = [
  { cell: 0.0075, tris: 450, span: 0.2, center: HC, prims: inHead(face), skin: headSkin, ao: 0.5, normal: soft },
  { cell: 0.0085, tris: 800, span: 0.3, center: HC, prims: inHead(hair), skin: headSkin, ao: 0.9 },
  { cell: 0.012, tris: 210, span: 0.5, center: [0, HY - 0.15, -0.15], prims: place(at([0, HY, 0]), tail), skin: tailSkin },
  { cell: 0.0055, tris: 80, line: false, span: 0.2, center: HC, prims: inHead(crown), skin: headSkin },
  { cell: 0.0075, tris: 70, span: 0.45, center: HC, prims: inHead(horns), skin: headSkin },
  {
    cell: 0.0095,
    tris: 760,
    span: 0.62,
    center: [-0.12, TC[1], 0],
    prims: [...inTorso(body), ...place(armF(-1), armMeat(SKIN)).map((q, i) => (i ? q : { ...q, k: 0.05 }))],
    skin: skinned,
  },
  { cell: 0.0085, tris: 210, span: 0.4, center: TC, prims: inTorso(cuirass), skin: spine },
  { cell: 0.007, tris: 130, line: false, span: 0.4, center: TC, prims: inTorso(trim), skin: spine },
  { cell: 0.0065, tris: 70, line: false, span: 0.4, center: TC, prims: inTorso(harness), skin: spine },
  { cell: 0.0095, tris: 150, span: 0.25, center: [0, Y + 0.6, 0], prims: inTorso(collar), skin: (x, y, z) => two('torso', 'head', 0.25) },
  ...armR,
  ...armL,
  ...plates.map((p, i) => ({ cell: 0.01, tris: [80, 90, 130][i], span: 0.35, center: PF.o, prims: inPaul([p]), skin: () => lameSkin[i] })),
  ...rims.map((p, i) => ({
    cell: 0.0075,
    tris: [70, 76, 84][i],
    line: false,
    span: 0.35,
    center: PF.o,
    prims: inPaul([p]),
    skin: () => lameSkin[i],
  })),
  { cell: 0.0085, tris: 110, span: 0.55, center: PF.o, prims: inPaul(crest), skin: pSkin },
  {
    cell: 0.012,
    tris: 230,
    span: 0.5,
    center: [0, HP - 0.25, 0],
    prims: inHips([...pelvis, ...thighs.map((q) => ({ ...q, k: q.k || 0.03 }))]),
    skin: legSkin,
  },
  { cell: 0.0085, tris: 70, span: 0.24, center: [0, HP, 0], prims: inHips(belt), skin: only('hips') },
  { cell: 0.0065, tris: 90, span: 0.24, center: [0, HP, 0.1], prims: inHips(buckle), skin: only('hips') },
  ...[-1, 1].flatMap((s) => {
    const b = s < 0 ? 'skR' : 'skL';
    return [
      { cell: 0.0085, tris: 60, span: 0.4, center: LC, prims: inHips([wrap(D1(s), { color: IRON })]), skin: skirtSkin(b) },
      { cell: 0.0065, tris: 70, line: false, span: 0.4, center: LC, prims: inHips([hem(D1(s))]), skin: skirtSkin(b) },
      { cell: 0.0085, tris: 50, span: 0.4, center: LC, prims: inHips([wrap(D2(s), { color: IRON2 })]), skin: skirtSkin(b) },
      { cell: 0.0065, tris: 60, line: false, span: 0.4, center: LC, prims: inHips([hem(D2(s))]), skin: skirtSkin(b) },
      { cell: 0.0085, tris: 50, span: 0.4, center: LC, prims: inHips(rear(s)), skin: skirtSkin('back') },
    ];
  }),
  { cell: 0.0065, tris: 60, span: 0.4, center: [0, HP - 0.2, 0.15], prims: inHips(tabard), skin: skirtSkin('front') },
  { cell: 0.0055, tris: 60, line: false, span: 0.4, center: [0, HP - 0.2, 0.15], prims: inHips([hem(frontD)]), skin: skirtSkin('front') },
  ...legs,
];
const paint = { span: 0.12, center: [0, HY + 0.12, 0.12], skin: headSkin, ao: 0, line: false };
const faceParts = [
  { ...paint, cell: 0.0022, tris: 60, prims: inHead([eyes]) },
  { ...paint, cell: 0.002, tris: 44, prims: inHead([pupil]) },
  { ...paint, cell: 0.002, tris: 70, prims: inHead([lash]) },
  { ...paint, cell: 0.0022, tris: 50, prims: inHead([brow]) },
  { ...paint, cell: 0.002, tris: 24, prims: inHead([mouth]) },
];
// what burns: irises, the belt stone, an inlay down the pauldron
const glow = [
  { ...paint, cell: 0.002, tris: 56, prims: inHead([irisP]), line: undefined },
  {
    cell: 0.007,
    tris: 60,
    span: 0.08,
    center: [0, HP + 0.03, 0.15],
    ao: 0,
    prims: inHips([ell(0.034, 0.031, 0.022, { p: [0, 0.03, 0.156], color: [0x7a3cff, 0xd9b8ff] })]),
    skin: only('hips'),
  },
  {
    cell: 0.0065,
    tris: 110,
    span: 0.3,
    center: PF.o,
    ao: 0,
    skin: pSkin,
    prims: inPaul([
      field(
        (x, y, z) =>
          max(abs(hypot(y, z) - shell(x) - 0.004) - 0.005, abs(abs(z) - 0.065 - 0.012 * sin(x * 45)) - 0.0065, 0.02 - y, -0.13 - x, x - 0.07),
        [0, 1],
        { color: 0xa678ff },
      ),
    ]),
  },
  {
    cell: 0.007,
    tris: 40,
    span: 0.07,
    center: [0, HY + 0.22, 0.12],
    ao: 0,
    skin: headSkin,
    prims: inHead([ell(0.0095, 0.0145, 0.01, { p: [0, 0.226, 0.116], color: 0xb48cff })]),
  },
];
// one plain figure for the shadow and for the shape seen through walls
const G = (q) => q.prims,
  noGold = parts.filter((p) => p.line !== false && p.tris > 49 && p.skin !== tailSkin),
  rope = parts.find((p) => p.skin === tailSkin);
const low = [
  { cell: 0.02, tris: 720, span: 1.25, center: [0, 1.1, 0], ao: 0, slack: 0.05, prims: noGold.flatMap(G).filter((q) => !q.sub), skin: null },
  { ...rope, cell: 0.02, tris: 60, ao: 0 },
];
low[0].skin = (() => {
  // follow whichever part is closest
  const L = noGold.map((p) => ({ d: solid(p.prims), s: p.skin }));
  return (x, y, z) => {
    let b = 9,
      s;
    for (const q of L) {
      const d = abs(q.d(x, y, z));
      if (d < b) ((b = d), (s = q.s));
    }
    return s(x, y, z);
  };
})();
if (process.argv[2] === 'head') sculpt('herotest', { main: [...parts.slice(0, 5), ...faceParts, { ...parts[5], tris: 700 }, parts[9]], glow }, {});
else sculpt('hero', { main: [...parts, ...faceParts], glow, low }, { skinned: true });
