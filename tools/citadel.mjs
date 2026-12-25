// The colossi that stand round the last floor, after concept-art/zones/zone_04_sky_citadel_sanctum.png: a gilded angel on one knee
// behind a sword, and a robed one with open hands. node tools/citadel.mjs  -> js/mesh/citadel.js
import { sculpt, ell, cap, field } from './sculpt.mjs';
import { Raw, mix, ss } from './raw.mjs';

const { sin, cos, abs, atan2, hypot, max, min, PI, sqrt } = Math;
const STONE = [0x77736d, 0xd2cdc3],
  PALE = [0x9a958c, 0xe0dbd1],
  GOLD = [0x6b4714, 0xd2a044],
  STEEL = [0x6d6a66, 0xc9c5bc];
const mir = (o) => ({ ...o, mirror: true }),
  clamp = (v) => max(0, min(1, v));
// where the gilding has worn through to the marble under it
const worn = (x, y, z) => {
  const n = sin(x * 9.1 + sin(y * 7.3) * 1.7) * sin(y * 8.2 + z * 6.1) * sin(z * 9.7 + x * 3.3 + 1),
    k = ss(0.3, 0.42, n);
  return [1 + k * 0.1, 1 + k * 0.42, 1 + k * 3.4];
};
const gilt = (o) => ({ color: GOLD, tint: worn, ...o });

/* ---------- a head, seen from below and far off: large plain features ---------- */
// at y, z; it looks down by `bow`. long: how far the hair falls
const head = (y, z, bow, long, crown) => {
  const c = cos(bow),
    s = sin(bow),
    P = (a, b, d) => [a, y + b * c - d * s, z + b * s + d * c],
    r = [bow, 0, 0],
    face = { color: PALE };
  return [
    {
      cell: 0.013,
      tris: 460,
      span: 0.34,
      center: [0, y, z + 0.02],
      ao: 0.5,
      prims: [
        ell(0.105, 0.15, 0.125, { p: P(0, 0, 0), r, ...face }),
        ell(0.062, 0.05, 0.05, { p: P(0, -0.115, 0.062), r, k: 0.05, ...face }), // chin
        ell(0.05, 0.055, 0.05, mir({ p: P(0.052, -0.032, 0.08), r, sub: true, k: 0.035 })), // under the cheekbones
        ell(0.026, 0.017, 0.03, mir({ p: P(0.04, 0.02, 0.118), r, sub: true, k: 0.016 })), // eyes in shade
        cap(P(0.016, 0.05, 0.122), P(0.078, 0.045, 0.098), 0.012, 0.009, mir({ k: 0.02, ...face })),
        cap(P(0, 0.045, 0.12), P(0, -0.035, 0.15), 0.011, 0.018, { k: 0.018, ...face }),
        ell(0.036, 0.011, 0.018, { p: P(0, -0.068, 0.113), r, k: 0.012, ...face }),
        ell(0.03, 0.012, 0.018, { p: P(0, -0.088, 0.108), r, k: 0.012, ...face }),
        cap([0, y - 0.1, z - 0.02], [0, y - 0.29, z - 0.06], 0.062, 0.078, { k: 0.04, ...face }),
      ],
    },
    {
      // hair, parted in the middle and swept back in ropes
      cell: 0.017,
      tris: 640,
      span: 0.55,
      center: [0, y - 0.12, z - 0.08],
      ao: 0.7,
      prims: [
        ell(0.128, 0.135, 0.14, { p: P(0, 0.05, -0.035), r, ...crown }),
        // two locks drawn back over the temples
        cap(P(0.02, 0.135, 0.06), P(0.112, 0.03, 0.045), 0.034, 0.036, mir({ k: 0.02, ...crown })),
        ell(0.098, 0.17, 0.12, { p: P(0, -0.045, 0.125), r, sub: true, k: 0.02 }),
        ...Array.from({ length: 5 }, (_, i) => {
          const a = 1.32 + i * 0.4,
            at = (t, w) => [sin(a) * (0.12 + w * t), y + 0.09 - 0.16 * t - long * t * t, z - 0.025 + cos(a) * 0.12 - 0.06 * t + 0.012 * sin(t * 9 + i * 2)];
          return [0, 1, 2, 3].map((j) => cap(at(j / 4, 0.09), at((j + 1) / 4, 0.09 + 0.02 * (j % 2)), 0.044 - j * 0.004, 0.04 - j * 0.004, mir({ k: 0.012, ...crown })));
        }).flat(),
      ],
    },
  ];
};

/* ---------- wings: every feather a thin ridged blade of its own ---------- */
// side 1 or -1; keep: how much of it is still there, counted from the shoulder; lift: how far it opens
function wing(M, side, { at, size = 1, keep = 1, lift = 1, gold = 0.5 }) {
  const arm = (t) => {
      const q = 1 - t,
        B = (a, b, c, d) => q * q * q * a + 3 * q * q * t * b + 3 * q * t * t * c + t * t * t * d;
      return [B(0, 0.22, 0.52, 1.02) * size, B(0, 0.62, 0.86, 1.18 + 0.2 * lift) * size, -B(0.04, 0.2, 0.26, 0.3) * size];
    },
    one = (t, len, wide, turn, z, hue, tip) => {
      const o = arm(t),
        a = turn * (PI / 180),
        dx = cos(a),
        dy = sin(a);
      M.leaf({
        n: 5,
        m: 2,
        back: 1,
        th: 0.02 * size,
        gap: 0.006,
        flip: side,
        P: (u, v) => {
          const w = wide * size * (0.55 + 0.45 * sin(PI * min(1, u * 1.15))) * (u > 0.82 ? sqrt(max(0, 1 - ((u - 0.82) / 0.185) ** 2)) : 1),
            l = u * len * size,
            // the blade hangs a little and falls back towards its point
            x = o[0] + dx * l + dy * w * v,
            y = o[1] + dy * l - dx * w * v - 0.1 * len * size * u * u,
            d = o[2] + z - 0.16 * l * u;
          return [at[0] + side * x, at[1] + y, at[2] + d];
        },
        front: (u, v) => mix(mix(0x6f6a62, hue, 0.35 + 0.65 * (1 - abs(v) * 0.55)), 0xcf9c40, tip * ss(0.5, 0.95, u)),
        rear: () => mix(0x57534d, hue, 0.45),
      });
    },
    row = (n, t0, t1, len, wide, a0, a1, z, hue, tip) => {
      for (let i = 0; i < n; i++) {
        const f = i / (n - 1),
          t = t0 + (t1 - t0) * f;
        if (t > keep + 0.12 * sin(i * 5.1)) continue;
        one(t, (len[0] + (len[1] - len[0]) * f) * (0.94 + 0.09 * sin(i * 7.7)) * (keep < 1 && t > keep - 0.14 ? 0.55 : 1), wide, a0 + (a1 - a0) * f ** 1.15, z - (i % 2) * 0.018, hue, tip);
      }
    };
  row(17, 0.06, 1, [0.62, 1.28], 0.078, -82, 58 + 12 * lift, -0.05, 0xcdc6ba, gold);
  row(13, 0.08, 0.98, [0.42, 0.74], 0.082, -72, 56 + 12 * lift, 0.0, 0xd8d1c4, gold * 0.8);
  row(11, 0.06, 0.96, [0.24, 0.42], 0.08, -58, 60 + 10 * lift, 0.05, 0xc9a058, 0.9);
  // the arm it all hangs from
  const pts = Array.from({ length: 9 }, (_, i) => arm((keep * i) / 8));
  return pts.slice(1).map((q, i) =>
    cap(
      [at[0] + side * pts[i][0], at[1] + pts[i][1], at[2] + pts[i][2] + 0.03],
      [at[0] + side * q[0], at[1] + q[1], at[2] + q[2] + 0.03],
      (0.095 - i * 0.006) * size,
      (0.089 - i * 0.006) * size,
      gilt({ k: 0.03 }),
    ),
  );
}
const winged = (opts) => {
  const M = new Raw(),
    arms = opts.flatMap(([side, o]) => wing(M, side, o));
  return [{ raw: M.mesh }, { cell: 0.032, tris: 420, span: 2.6, center: [0, 2.3, -0.2], ao: 0.5, prims: arms }];
};

/* ---------- the one on its knee ---------- */
const pleat = (a, y, n, d) => (sin(a * n + sin(y * 5 + a) * 0.9) * 0.6 + sin(a * n * 0.53 + 1.3) * 0.4) * d;
const guard = [
  {
    // the skirts: a heap of heavy cloth over both legs, spilling from the plinth behind
    cell: 0.034,
    tris: 1250,
    span: 1.0,
    center: [0, 0.45, 0],
    prims: [
      field(
        (x, y, z) => {
          const t = clamp(y / 0.95),
            a = atan2(x, z + 0.1),
            r = 0.56 - 0.31 * t ** 0.7;
          return max((hypot(x * 1.02, (z + 0.1) * 0.86) - r - pleat(a, y, 9, 0.035 * (1.1 - t))) * 0.75, abs(y - 0.47) - 0.47);
        },
        [0, 0.95],
        { color: STONE },
      ),
      cap([0.15, 0.86, 0.02], [0.24, 0.8, 0.46], 0.15, 0.12, { color: PALE, k: 0.1 }),
      cap([0.24, 0.8, 0.46], [0.25, 0.14, 0.48], 0.105, 0.075, { color: PALE, k: 0.06 }),
      ell(0.085, 0.07, 0.16, { p: [0.25, 0.06, 0.55], color: PALE, k: 0.04 }),
      cap([-0.15, 0.84, 0.0], [-0.21, 0.17, 0.36], 0.16, 0.13, { color: PALE, k: 0.1 }),
      // cloth hanging between the knees
      ...[-0.1, 0.0, 0.1].map((x, i) => cap([x * 0.5, 0.92, 0.2], [x + 0.03, 0.12 + i * 0.05, 0.42], 0.06, 0.045, { color: STONE, k: 0.05 })),
    ],
  },
  {
    // breastplate, belt and collar
    cell: 0.02,
    tris: 900,
    span: 0.62,
    center: [0, 1.28, 0],
    prims: [
      ell(0.25, 0.2, 0.17, { p: [0, 1.42, 0.0], ...gilt({}) }),
      ell(0.165, 0.2, 0.135, { p: [0, 1.14, 0.01], ...gilt({ k: 0.1 }) }),
      // two raised borders, from the collar down to the belt
      ...[0, 1, 2].map((i) => cap([0.175 - i * 0.045, 1.52 - i * 0.12, 0.118 + (i === 1 ? 0.028 : i ? 0.034 : 0)], [0.13 - i * 0.045, 1.4 - i * 0.12, 0.152 + (i ? -0.008 : 0)], 0.011, 0.011, mir(gilt({ k: 0.012 })))),
      field((x, y, z) => max(abs(y - 1.0 - 0.25 * z) - 0.035, hypot(x, z * 1.15) - 0.205), [0.95, 1.05], gilt({ k: 0.012 })),
      cap([0, 1.62, 0.02], [0, 1.54, 0.03], 0.09, 0.15, gilt({ k: 0.03 })),
      cap([0, 1.52, 0.17], [0, 1.02, 0.15], 0.012, 0.018, gilt({ k: 0.012 })),
      // plates over the hips
      ...[0, 1, 2].map((i) => ell(0.1, 0.055, 0.03, mir({ p: [0.16 + i * 0.022, 0.93 - i * 0.075, 0.1 - i * 0.004], r: [-0.25, 0.9, 0], ...gilt({ k: 0.006 }) }))),
    ],
  },
  {
    // shoulders in three plates, arms, and both hands on the grip
    cell: 0.02,
    tris: 1150,
    span: 0.75,
    center: [0, 1.32, 0.15],
    prims: [
      ell(0.135, 0.11, 0.135, mir({ p: [0.29, 1.56, 0.0], r: [0, 0, -0.35], ...gilt({}) })),
      ell(0.135, 0.075, 0.135, mir({ p: [0.335, 1.48, 0.01], r: [0, 0, -0.45], ...gilt({ k: 0.004 }) })),
      ell(0.125, 0.06, 0.125, mir({ p: [0.36, 1.415, 0.015], r: [0, 0, -0.5], ...gilt({ k: 0.004 }) })),
      cap([0.33, 1.5, 0.0], [0.39, 1.2, 0.12], 0.075, 0.066, mir({ color: PALE, k: 0.02 })),
      ell(0.08, 0.075, 0.08, mir({ p: [0.395, 1.2, 0.12], ...gilt({ k: 0.01 }) })),
      cap([0.38, 1.2, 0.14], [0.09, 1.27, 0.42], 0.068, 0.05, mir(gilt({ k: 0.015 }))),
      ell(0.06, 0.048, 0.05, { p: [0.03, 1.31, 0.46], color: PALE, k: 0.03 }),
      ell(0.06, 0.048, 0.05, { p: [-0.03, 1.23, 0.46], color: PALE, k: 0.03 }),
      ...[0, 1, 2].flatMap((i) => [
        cap([0.05, 1.335 - i * 0.025, 0.49], [-0.03, 1.33 - i * 0.025, 0.505], 0.015, 0.013, { color: PALE, k: 0.006 }),
        cap([-0.05, 1.255 - i * 0.025, 0.49], [0.03, 1.25 - i * 0.025, 0.505], 0.015, 0.013, { color: PALE, k: 0.006 }),
      ]),
    ],
  },
  {
    // the sword, its point on the stone
    cell: 0.016,
    tris: 330,
    span: 0.85,
    center: [0, 0.75, 0.48],
    ao: 0.2,
    prims: [
      cap([0, 1.12, 0.47], [0, 1.42, 0.47], 0.022, 0.02, { color: STEEL }),
      ell(0.045, 0.05, 0.045, { p: [0, 1.46, 0.47], ...gilt({}) }),
      cap([0.02, 1.1, 0.47], [0.2, 1.13, 0.47], 0.03, 0.02, mir(gilt({ k: 0.01 }))),
      field((x, y, z) => max((abs(x) - 0.062 * clamp((y + 0.02) / 0.16) ** 0.6) * 0.8, abs(z - 0.47) - 0.026 * (1 - abs(x) / 0.085), abs(y - 0.55) - 0.55), [0, 1.1], { color: STEEL }),
    ],
  },
  ...head(1.83, 0.06, 0.4, 0.14, gilt({})),
  ...winged([
    [1, { at: [0.1, 1.42, -0.12], size: 1.02, gold: 0.7 }],
    [-1, { at: [-0.1, 1.42, -0.12], size: 1.02, gold: 0.7, lift: 0.8 }],
  ]),
];

/* ---------- the one with open hands ---------- */
const grace = (keepL, keepR) => [
  {
    cell: 0.032,
    tris: 1500,
    span: 1.2,
    center: [0, 0.85, 0],
    prims: [
      field(
        (x, y, z) => {
          const t = clamp(y / 1.35),
            a = atan2(x, z);
          return max((hypot(x, z * 1.14) - (0.47 - 0.25 * t ** 0.6) - pleat(a, y, 12, 0.036 * (1.05 - t))) * 0.75, abs(y - 0.68) - 0.68);
        },
        [0, 1.36],
        { color: STONE },
      ),
      ell(0.235, 0.27, 0.165, { p: [0, 1.52, 0], color: PALE, k: 0.1 }),
      // a mantle drawn from one shoulder across to the other hip
      ...[0, 1, 2, 3, 4].map((i) => cap([0.2 - i * 0.025, 1.74 - i * 0.05, 0.1], [-0.22, 1.36 - i * 0.075, 0.1 + i * 0.008], 0.042, 0.05, { color: i % 2 ? STONE : PALE, k: 0.018 })),
      ...[0, 1, 2].map((i) => cap([-0.23, 1.28 - i * 0.05, 0.1], [0.16, 0.98 - i * 0.12, 0.2], 0.05, 0.04, { color: STONE, k: 0.03 })),
      field((x, y, z) => max(abs(y - 1.24 + 0.2 * x) - 0.022, hypot(x, z * 1.2) - 0.262), [1.2, 1.28], gilt({ k: 0.008 })),
    ],
  },
  {
    cell: 0.02,
    tris: 900,
    span: 0.95,
    center: [0, 1.42, 0.2],
    prims: [
      ell(0.1, 0.095, 0.1, mir({ p: [0.255, 1.71, 0], color: PALE })),
      cap([0.265, 1.7, 0.0], [0.42, 1.4, 0.05], 0.078, 0.066, mir({ color: PALE, k: 0.05 })),
      cap([0.42, 1.4, 0.05], [0.53, 1.27, 0.36], 0.062, 0.042, mir({ color: PALE, k: 0.03 })),
      // the sleeve falls away from the wrist
      ell(0.06, 0.2, 0.1, mir({ p: [0.45, 1.2, 0.13], r: [0.25, 0, 0.1], color: STONE, k: 0.05 })),
      ell(0.052, 0.022, 0.07, mir({ p: [0.55, 1.255, 0.44], r: [0.15, 0.2, -0.3], color: PALE, k: 0.03 })),
      ...[-1.5, -0.5, 0.5, 1.5].map((i) => cap([0.555 + i * 0.024, 1.25, 0.49], [0.58 + i * 0.034, 1.235 - abs(i) * 0.008, 0.605], 0.015, 0.01, mir({ color: PALE, k: 0.006 }))),
      cap([0.51, 1.26, 0.43], [0.465, 1.285, 0.52], 0.016, 0.011, mir({ color: PALE, k: 0.01 })),
    ],
  },
  ...head(2.02, 0.05, 0.38, 0.26, { color: PALE }),
  ...winged([
    [1, { at: [0.09, 1.55, -0.1], size: 1.06, keep: keepL, gold: 0.35 }],
    [-1, { at: [-0.09, 1.55, -0.1], size: 1.06, keep: keepR, gold: 0.35 }],
  ]),
];

sculpt('citadel', { guard, grace: grace(1, 1), maimed: grace(1, 0.58) });
