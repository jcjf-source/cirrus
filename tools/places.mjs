// Statues, trees, rocks and ornaments that stand on the islands: node places.mjs  -> js/mesh/places.js
import { sculpt, sphere, ell, cap, box, tor, cyl, poly, field } from './sculpt.mjs';
import { TREES } from '../js/mesh/placetrees.js';

const { sin, cos, abs, atan2, hypot, max, min, PI } = Math;
const MARBLE = [0xa79cd0, 0xf6f1ff],
  PALE = [0xe6dcf4, 0xffffff],
  GOLD = [0xb9803a, 0xffdf92],
  STONE = [0x7f78a8, 0xc9c2e2],
  DARK = [0x3a2c6c, 0x7f6cc0];
const smooth = (a, b, x) => {
  const t = max(0, min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// points along a curve strung into one tapering tube
const tube = (pts, r0, r1, o) =>
  pts
    .slice(1)
    .map((q, i) => cap(pts[i], q, r0 + ((r1 - r0) * i) / (pts.length - 1), r0 + ((r1 - r0) * (i + 1)) / (pts.length - 1), { k: 0.02, ...o }));
// drapes a thin line over a shape: [x, y] points are pushed back along z until they touch it
const melt = (a, b, k) => (k <= 0 ? min(a, b) : min(a, b) - (max(k - abs(a - b), 0) / k) ** 2 * (k / 4));
const drape = (P, pts, r0, r1, o) =>
  tube(
    pts.map(([x, y]) => {
      let z = 2;
      for (let i = 0; i < 60; i++) z -= 0.8 * P.reduce((d, q) => (q.sub ? d : melt(d, q.dist(x, y, z), q.k)), 9);
      return [x, y, z];
    }),
    r0,
    r1,
    { k: 0, ...o },
  );
const mir = (o) => ({ ...o, mirror: true });

/* ---------- the saints ---------- */
// robe: a pleated bell that gathers at the waist
const robe = (h, r0, r1, o = {}) =>
  field(
    (x, y, z) => {
      const t = max(0, min(1, y / h)),
        a = atan2(x, z),
        r = r0 + (r1 - r0) * Math.pow(t, 0.55),
        f = sin(a * 11 + sin(y * 2.2) * 0.8) * 0.034 * (1 - t) ** 0.8 + sin(a * 5 + 1) * 0.02 * (1 - t);
      return max((hypot(x, z * 1.12) - r - f) * 0.8, abs(y - h / 2) - h / 2);
    },
    [0, h],
    o,
  );
// face: closed eyes, a smile that goes on slightly too long, and two thin tears of gold
const visage = (y, z, s, cell, tris) => {
  const P = (a, b, c) => [a * s, y + b * s, z + c * s],
    skin = [
      ell(0.15 * s, 0.2 * s, 0.16 * s, { p: P(0, 0, 0), color: PALE }),
      ell(0.022 * s, 0.05 * s, 0.03 * s, { p: P(0, -0.015, 0.155), color: PALE, k: 0.03 * s }),
      ell(0.05 * s, 0.02 * s, 0.03 * s, { p: P(0.07, 0.045, 0.125), color: PALE, k: 0.03 * s, mirror: true }),
    ],
    on = (pts) => pts.map(([a, b]) => [a * s, y + b * s]),
    part = { cell: cell * 0.6, span: 0.3, center: [0, y, z + 0.06], ao: 0 };
  return [
    { cell, tris, span: 0.32, center: [0, y, z + 0.03], ao: 0.4, prims: skin },
    {
      ...part,
      tris: 44,
      prims: drape(
        skin,
        on([
          [0.02, 0.012],
          [0.07, 0.0],
          [0.115, 0.016],
        ]),
        0.011 * s,
        0.009 * s,
        mir({ color: 0x5a4a86 }),
      ),
    },
    {
      ...part,
      tris: 40,
      prims: drape(
        skin,
        on([
          [-0.098, -0.06],
          [-0.05, -0.1],
          [0, -0.11],
          [0.05, -0.1],
          [0.098, -0.06],
        ]),
        0.011 * s,
        0.011 * s,
        { color: 0xa04868 },
      ),
    },
    {
      ...part,
      tris: 40,
      prims: drape(
        skin,
        on([
          [0.075, 0.0],
          [0.082, -0.08],
          [0.072, -0.16],
        ]),
        0.007 * s,
        0.011 * s,
        mir({ color: 0xf0b450 }),
      ),
    },
  ];
};
const saint = [
  {
    cell: 0.035,
    tris: 620,
    span: 1.6,
    center: [0, 1.2, 0],
    prims: [
      robe(1.55, 0.6, 0.25, { color: MARBLE }),
      ell(0.34, 0.3, 0.24, { p: [0, 1.62, 0], color: MARBLE, k: 0.18 }),
      // sleeves that hang nearly to the knee
      cap([0.27, 1.72, 0], [0.5, 1.3, 0.24], 0.14, 0.13, mir({ color: PALE, k: 0.1 })),
      cap([0.5, 1.3, 0.24], [0.42, 1.36, 0.56], 0.12, 0.15, mir({ color: PALE, k: 0.08 })),
      ell(0.07, 0.34, 0.15, mir({ p: [0.47, 1.08, 0.46], color: MARBLE, k: 0.1 })),
      sphere(0.115, mir({ p: [0.41, 1.36, 0.71], sub: true, k: 0.03 })),
    ],
  },
  {
    cell: 0.024,
    tris: 300,
    span: 0.8,
    center: [0, 2.05, 0],
    prims: [
      ell(0.27, 0.34, 0.27, { p: [0, 2.08, -0.05], color: PALE }),
      ell(0.4, 0.24, 0.27, { p: [0, 1.76, -0.05], color: MARBLE, k: 0.14 }),
      ell(0.175, 0.235, 0.24, { p: [0, 2.05, 0.2], sub: true, k: 0.03 }),
    ],
  },
  ...visage(2.05, 0.06, 1.12, 0.014, 200),
  // a second, smaller pair of hands holds the robe shut from the inside
  {
    cell: 0.014,
    tris: 220,
    span: 0.8,
    center: [0, 1.4, 0.45],
    ao: 0.5,
    prims: [
      ...[-0.05, 0, 0.05].flatMap((d) => [cap([0.41 + d, 1.37, 0.66], [0.4 + d * 1.25, 1.42, 0.98], 0.024, 0.014, mir({ color: PALE, k: 0.02 }))]),
      ell(0.075, 0.03, 0.08, mir({ p: [0.41, 1.365, 0.68], color: PALE, k: 0.03 })),
      ...[0, 1, 2, 3].map((i) => cap([0.16, 1.34 - i * 0.045, 0.27], [0.015, 1.31 - i * 0.045, 0.315], 0.022, 0.014, mir({ color: PALE, k: 0.01 }))),
    ],
  },
  {
    cell: 0.025,
    tris: 90,
    span: 0.8,
    center: [0, 1.35, 0],
    prims: [
      tor(0.3, 0.035, { p: [0, 1.36, 0], color: GOLD, r: [0.12, 0, 0] }),
      cyl(0.05, 0.035, 0.5, 0.01, { p: [0, 1.12, 0.33], r: [-0.12, 0, 0], color: GOLD }),
    ],
  },
];

// the tall angel that keeps the sanctum: hands over its eyes, still smiling
const feather = (n, len, w, base, tip, o) =>
  Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1),
      a = base + (tip - base) * t,
      l = len * (0.62 + 0.38 * sin(PI * (0.25 + t * 0.6))),
      q = [0.3 + t * 0.62, 1.55 + sin(t * 2.6) * 0.62];
    return ell(w, l / 2, 0.035, mir({ p: [q[0] + (sin(a) * l) / 2, q[1] + (cos(a) * l) / 2, -0.3 - (i % 2) * 0.03], r: [0, 0, -a], k: 0.012, ...o }));
  });
const angel = [
  {
    cell: 0.04,
    tris: 560,
    span: 1.7,
    center: [0, 1.0, 0],
    prims: [
      robe(1.6, 0.62, 0.24, { color: MARBLE }),
      ell(0.32, 0.32, 0.23, { p: [0, 1.64, 0], color: MARBLE, k: 0.18 }),
      cap([0.27, 1.76, 0], [0.46, 1.6, 0.34], 0.13, 0.13, mir({ color: PALE, k: 0.1 })),
      cap([0.46, 1.6, 0.34], [0.17, 1.98, 0.33], 0.13, 0.07, mir({ color: PALE, k: 0.08 })),
      ell(0.06, 0.26, 0.12, mir({ p: [0.45, 1.38, 0.33], color: MARBLE, k: 0.1 })),
    ],
  },
  {
    cell: 0.02,
    tris: 240,
    span: 0.6,
    center: [0, 2.1, 0],
    prims: [
      ell(0.24, 0.27, 0.25, { p: [0, 2.12, -0.06], color: GOLD, disp: (x, y) => sin(y * 46 + abs(x) * 22) * 0.01 }),
      ell(0.12, 0.14, 0.12, { p: [0, 2.2, -0.32], color: GOLD, k: 0.05 }),
      ell(0.16, 0.2, 0.2, { p: [0, 2.03, 0.16], sub: true, k: 0.02 }),
    ],
  },
  ...visage(2.05, 0.04, 1.02, 0.015, 150),
  {
    cell: 0.013,
    tris: 200,
    span: 0.36,
    center: [0, 2.08, 0.25],
    ao: 0.5,
    prims: [
      ...[0, 1, 2, 3].map((i) => cap([0.15, 2.03 + i * 0.03, 0.27], [0.015, 2.05 + i * 0.038, 0.262], 0.021, 0.013, mir({ color: PALE, k: 0.008 }))),
      ell(0.05, 0.075, 0.03, mir({ p: [0.15, 2.05, 0.26], r: [0, 0.6, 0], color: PALE, k: 0.03 })),
    ],
  },
  {
    cell: 0.026,
    tris: 760,
    span: 2.2,
    center: [0, 1.6, -0.3],
    prims: [
      cap([0.14, 1.6, -0.2], [0.5, 2.1, -0.32], 0.1, 0.09, mir({ color: PALE, k: 0.06 })),
      cap([0.5, 2.1, -0.32], [1.0, 2.15, -0.3], 0.09, 0.06, mir({ color: PALE, k: 0.06 })),
      ...feather(9, 1.35, 0.105, 2.9, 0.55, { color: [0xffffff, 0xb9addc] }),
      ...feather(6, 0.62, 0.1, 2.7, 1.0, { color: GOLD }).map((q) => q),
    ],
  },
];

/* ---------- the colossus: a fallen face, still pleased to see you ---------- */
const hairRow = (y, r, n, s, z = -0.1) =>
  Array.from({ length: n }, (_, i) =>
    sphere(s, { p: [sin((i / (n - 1) - 0.5) * 3.3) * r, y, z + cos((i / (n - 1) - 0.5) * 3.3) * r * 0.85], color: MARBLE, k: 0.03 }),
  );
const broken = (o) =>
  field((x, y, z) => -(x * 0.72 + y * 0.6 - 0.56 + sin(z * 7) * 0.05 + sin(y * 9 + z * 4) * 0.04) * 0.9, [-1, 1], { sub: true, ...o });
const faceSkin = [
  ell(0.82, 1.05, 0.82, { color: PALE }),
  ell(0.5, 0.35, 0.42, { p: [0, -0.62, 0.32], color: PALE, k: 0.3 }),
  cap([0, 0.22, 0.8], [0, -0.16, 0.98], 0.07, 0.115, { color: PALE, k: 0.12 }),
  ell(0.24, 0.12, 0.13, mir({ p: [0.33, 0.17, 0.66], color: PALE, k: 0.1 })),
  ell(0.3, 0.07, 0.12, mir({ p: [0.34, 0.38, 0.66], r: [0, 0, 0.12], color: PALE, k: 0.12 })),
  ell(0.26, 0.06, 0.1, { p: [0, -0.39, 0.76], color: PALE, k: 0.05 }),
  ell(0.2, 0.065, 0.1, { p: [0, -0.52, 0.72], color: PALE, k: 0.05 }),
  ell(0.18, 0.2, 0.16, mir({ p: [0.5, -0.24, 0.5], color: PALE, k: 0.2 })),
  ell(0.1, 0.34, 0.16, mir({ p: [0.83, -0.05, 0.02], color: PALE, k: 0.06 })),
];
const face = [
  {
    cell: 0.035,
    tris: 1000,
    span: 1.6,
    seam: 0.03,
    prims: [...faceSkin, ell(0.7, 0.9, 0.7, { sub: true }), broken({ k: 0.02 })],
  },
  {
    cell: 0.045,
    tris: 760,
    span: 1.7,
    prims: [
      ell(0.86, 0.95, 0.86, { p: [0, 0.16, -0.12], color: MARBLE }),
      ell(0.72, 1.0, 0.6, { p: [0, -0.18, 0.55], sub: true }),
      ...hairRow(0.6, 0.86, 9, 0.15),
      ...hairRow(0.84, 0.68, 7, 0.15),
      ...hairRow(1.05, 0.42, 5, 0.14),
      ell(0.7, 0.9, 0.7, { sub: true }),
      broken({ k: 0.02 }),
    ],
  },
  { cell: 0.06, tris: 110, span: 1.5, ao: 0, prims: [ell(0.52, 0.72, 0.52, { color: [0xd8892e, 0xffe08a] })] },
  {
    cell: 0.03,
    tris: 120,
    span: 0.7,
    center: [0, 0.1, 0.7],
    ao: 0,
    prims: drape(
      faceSkin,
      [
        [0.12, 0.13],
        [0.24, 0.085],
        [0.37, 0.08],
        [0.5, 0.12],
      ],
      0.035,
      0.024,
      mir({ color: 0x5a4a86 }),
    ),
  },
  {
    cell: 0.03,
    tris: 120,
    span: 0.8,
    center: [0, -0.4, 0.7],
    ao: 0,
    prims: drape(
      faceSkin,
      [
        [-0.45, -0.3],
        [-0.32, -0.41],
        [-0.15, -0.46],
        [0, -0.465],
        [0.15, -0.46],
        [0.32, -0.41],
        [0.45, -0.3],
      ],
      0.032,
      0.032,
      { color: 0x93406a },
    ),
  },
  {
    cell: 0.03,
    tris: 110,
    span: 1,
    center: [0, -0.3, 0.6],
    ao: 0,
    prims: drape(
      faceSkin,
      [
        [0.33, 0.06],
        [0.37, -0.15],
        [0.36, -0.4],
        [0.33, -0.62],
        [0.3, -0.8],
      ],
      0.026,
      0.045,
      mir({ color: 0xf0b450 }),
    ),
  },
];

/* ---------- the Petting Lawn's hart ---------- */
const hartTint = (x, y, z) =>
  z > 1.52 && y > 1.32 && y < 1.62
    ? [1, 0.68, 0.28]
    : z > 1.18 && z < 1.4 && abs(y - 1.63 + (z - 1.29) ** 2 * 2) < 0.018 && abs(x) > 0.1
      ? [0.3, 0.2, 0.4]
      : 1;
const hart = [
  {
    cell: 0.04,
    tris: 900,
    span: 2,
    center: [0, 0.9, 0.2],
    prims: [
      ell(0.46, 0.44, 0.85, { p: [0, 0.48, -0.2], color: MARBLE }),
      ell(0.42, 0.4, 0.42, { p: [0, 0.42, -0.75], color: MARBLE, k: 0.15 }),
      ell(0.4, 0.46, 0.42, { p: [0, 0.6, 0.42], color: MARBLE, k: 0.2 }),
      cap([0, 0.7, 0.55], [0, 1.45, 1.0], 0.3, 0.16, { color: PALE, k: 0.2, tint: hartTint }),
      ell(0.17, 0.18, 0.24, { p: [0, 1.6, 1.12], color: PALE, k: 0.1, tint: hartTint }),
      cap([0, 1.58, 1.2], [0, 1.45, 1.56], 0.13, 0.075, { color: PALE, k: 0.08, tint: hartTint }),
      ell(0.06, 0.055, 0.2, mir({ p: [0.27, 1.7, 0.96], r: [0.2, -1.0, 0.3], color: PALE, k: 0.04 })),
      // folded legs
      cap([0.4, 0.4, -0.75], [0.56, 0.16, -0.2], 0.2, 0.09, mir({ color: MARBLE, k: 0.1 })),
      cap([0.56, 0.12, -0.2], [0.5, 0.1, -0.8], 0.085, 0.06, mir({ color: PALE, k: 0.04 })),
      cap([0.26, 0.4, 0.55], [0.36, 0.14, 1.12], 0.15, 0.08, mir({ color: MARBLE, k: 0.1 })),
      cap([0.36, 0.11, 1.12], [0.26, 0.1, 0.62], 0.08, 0.055, mir({ color: PALE, k: 0.04 })),
      ell(0.1, 0.12, 0.16, { p: [0, 0.75, -1.08], r: [0.7, 0, 0], color: PALE, k: 0.08 }),
    ],
  },
  {
    cell: 0.026,
    tris: 460,
    span: 1.3,
    center: [0, 2.2, 0.8],
    prims: [
      ...tube(
        [
          [0.09, 1.74, 1.0],
          [0.26, 2.02, 0.86],
          [0.52, 2.24, 0.76],
          [0.6, 2.62, 0.76],
          [0.46, 2.92, 0.86],
        ],
        0.055,
        0.02,
        mir({ color: [0xc98f42, 0xffe9ac] }),
      ),
      ...tube(
        [
          [0.26, 2.02, 0.86],
          [0.24, 2.28, 1.06],
          [0.3, 2.44, 1.18],
        ],
        0.04,
        0.014,
        mir({ color: [0xe0a854, 0xffe9ac] }),
      ),
      ...tube(
        [
          [0.52, 2.24, 0.76],
          [0.82, 2.4, 0.66],
          [0.94, 2.68, 0.68],
        ],
        0.038,
        0.014,
        mir({ color: [0xe0a854, 0xffe9ac] }),
      ),
      ...tube(
        [
          [0.59, 2.5, 0.76],
          [0.36, 2.62, 0.7],
          [0.26, 2.84, 0.7],
        ],
        0.03,
        0.012,
        mir({ color: [0xe0a854, 0xffe9ac] }),
      ),
    ],
  },
  {
    cell: 0.03,
    tris: 100,
    span: 0.7,
    center: [0, 1.0, 0.7],
    prims: [tor(0.29, 0.045, { p: [0, 0.98, 0.72], r: [0.75, 0, 0], color: [0xb0405f, 0xef8aa0] })],
  },
];

/* ---------- haetae: the lion-dog that judges ---------- */
const curls = (n, r, y, z, s, a0, a1) =>
  Array.from({ length: n }, (_, i) => a0 + ((a1 - a0) * i) / (n - 1)).map((a) =>
    sphere(s, { p: [sin(a) * r, y + cos(a) * r, z], color: GOLD, k: 0.02 }),
  );
const haetae = [
  {
    cell: 0.035,
    tris: 720,
    span: 1.3,
    center: [0, 0.75, 0],
    prims: [
      ell(0.36, 0.42, 0.48, { p: [0, 0.45, -0.2], color: DARK, disp: (x, y, z) => max(0, sin(z * 24) * sin(y * 24)) * 0.018 }),
      ell(0.33, 0.44, 0.3, { p: [0, 0.74, 0.12], color: DARK, k: 0.16 }),
      ell(0.2, 0.26, 0.3, mir({ p: [0.32, 0.27, -0.18], color: DARK, k: 0.08 })),
      ell(0.13, 0.09, 0.2, mir({ p: [0.36, 0.08, 0.1], color: DARK, k: 0.05 })),
      cap([0.19, 0.72, 0.25], [0.21, 0.12, 0.38], 0.13, 0.095, mir({ color: DARK, k: 0.07 })),
      ell(0.13, 0.09, 0.17, mir({ p: [0.21, 0.08, 0.46], color: DARK, k: 0.04 })),
    ],
  },
  {
    cell: 0.028,
    tris: 640,
    span: 0.8,
    center: [0, 1.2, 0.25],
    prims: [
      ell(0.35, 0.33, 0.32, { p: [0, 1.22, 0.2], color: DARK }),
      box(0.4, 0.17, 0.3, 0.07, { p: [0, 1.17, 0.5], color: DARK, k: 0.07 }),
      box(0.34, 0.1, 0.24, 0.04, { p: [0, 0.99, 0.47], color: DARK, k: 0.05 }),
      ell(0.08, 0.055, 0.06, { p: [0, 1.27, 0.65], color: GOLD, k: 0.02 }),
      sphere(
        0.085,
        mir({
          p: [0.16, 1.32, 0.45],
          color: [0xfff3cf, 0xffffff],
          k: 0.01,
          tint: (x, y, z) => (z > 0.51 && hypot(abs(x) - 0.16, y - 1.32) < 0.042 ? [0.12, 0.08, 0.2] : 1),
        }),
      ),
      cap([0.05, 1.42, 0.5], [0.28, 1.47, 0.42], 0.045, 0.03, mir({ color: GOLD, k: 0.01 })),
      cap([0, 1.5, 0.3], [0, 1.78, 0.18], 0.06, 0.02, { color: GOLD, k: 0.04 }),
      ell(0.1, 0.13, 0.05, mir({ p: [0.34, 1.42, 0.12], r: [0, 0, -0.6], color: DARK, k: 0.03 })),
    ],
  },
  {
    cell: 0.036,
    tris: 420,
    span: 1.3,
    center: [0, 1.0, 0],
    prims: [
      ...curls(10, 0.38, 1.17, 0.06, 0.115, -2.4, 2.4),
      ...curls(7, 0.3, 1.1, -0.1, 0.12, -1.9, 1.9),
      ...tube(
        [
          [0, 0.3, -0.62],
          [0, 0.62, -0.82],
          [0, 0.98, -0.72],
          [0, 1.2, -0.84],
        ],
        0.13,
        0.04,
        { color: GOLD, k: 0.06 },
      ),
      sphere(0.085, { p: [0, 0.84, 0.48], color: GOLD }),
    ],
  },
];

/* ---------- the ship's figurehead: a dragon that has swallowed the moon ---------- */
// bow points along +Z here
const dragon = [
  {
    cell: 0.03,
    tris: 900,
    span: 1.6,
    center: [0, 0.4, 0.2],
    prims: [
      ...tube(
        [
          [0, -0.75, -0.95],
          [0, -0.35, -0.5],
          [0, 0.2, -0.28],
          [0, 0.68, -0.18],
        ],
        0.36,
        0.25,
        { k: 0.12, color: [0x35246e, 0x7a62d0], disp: (x, y, z) => max(0, sin(y * 26 + z * 6)) * 0.016 },
      ),
      ell(0.27, 0.25, 0.32, { p: [0, 0.82, 0.02], color: [0x4d389a, 0x9a84ea], k: 0.12 }),
      box(0.28, 0.14, 0.52, 0.06, { p: [0, 0.83, 0.42], r: [-0.12, 0, 0], color: [0x4d389a, 0x9a84ea], k: 0.1 }),
      box(0.24, 0.09, 0.46, 0.04, { p: [0, 0.5, 0.34], r: [0.32, 0, 0], color: [0x4d389a, 0x7a62d0], k: 0.07 }),
      ell(0.07, 0.06, 0.07, mir({ p: [0.09, 0.95, 0.64], color: [0x4d389a, 0x9a84ea], k: 0.05 })),
      ell(0.07, 0.05, 0.11, mir({ p: [0.17, 0.98, 0.22], color: [0x9a84ea, 0xc8b8ff], k: 0.05 })),
    ],
  },
  {
    cell: 0.024,
    tris: 760,
    span: 1.5,
    center: [0, 0.8, -0.1],
    prims: [
      ...tube(
        [
          [0.12, 1.02, -0.02],
          [0.24, 1.32, -0.24],
          [0.22, 1.62, -0.56],
          [0.34, 1.86, -0.72],
        ],
        0.062,
        0.018,
        mir({ color: GOLD }),
      ),
      ...tube(
        [
          [0.24, 1.32, -0.24],
          [0.42, 1.46, -0.24],
          [0.5, 1.66, -0.32],
        ],
        0.04,
        0.012,
        mir({ color: GOLD }),
      ),
      ...tube(
        [
          [0.13, 0.86, 0.66],
          [0.36, 0.74, 0.86],
          [0.46, 0.96, 1.08],
          [0.62, 1.0, 1.06],
        ],
        0.028,
        0.01,
        mir({ color: GOLD }),
      ),
      ...[0, 1, 2].map((i) =>
        cap(
          [0.2, 0.86 - i * 0.16, -0.14 - i * 0.05],
          [0.44 - i * 0.03, 0.92 - i * 0.24, -0.52 - i * 0.1],
          0.08,
          0.012,
          mir({ color: GOLD, k: 0.03 }),
        ),
      ),
      ...[0, 1, 2, 3, 4].map((i) =>
        cap([0, 1.02 - i * 0.3, -0.24 - i * 0.12], [0, 1.16 - i * 0.3, -0.56 - i * 0.14], 0.07, 0.015, { color: GOLD, k: 0.02 }),
      ),
      ...[0, 1, 2].map((i) => cap([0.1, 0.76, 0.58 - i * 0.12], [0.1, 0.68, 0.6 - i * 0.12], 0.022, 0.006, mir({ color: [0xffffff, 0xffffff] }))),
      ...tube(
        [
          [0, 0.45, 0.5],
          [0, 0.26, 0.56],
          [0, 0.12, 0.7],
        ],
        0.05,
        0.01,
        { color: GOLD },
      ),
    ],
  },
];
// ridge end: an owl-tailed fish curling up off the roof line, tail to -x
const chimi = [
  {
    cell: 0.022,
    tris: 150,
    span: 0.8,
    center: [0, 0.25, 0],
    prims: [
      ...tube(
        [
          [0.3, 0.0, 0],
          [0.06, 0.08, 0],
          [-0.1, 0.3, 0],
          [-0.06, 0.56, 0],
          [0.1, 0.7, 0],
        ],
        0.13,
        0.05,
        { k: 0.06, color: [0x4a3a90, 0xffe2a0] },
      ),
      ell(0.05, 0.2, 0.05, { p: [-0.2, 0.36, 0], r: [0, 0, 0.5], color: GOLD, k: 0.03 }),
      ell(0.05, 0.16, 0.05, { p: [-0.22, 0.12, 0], r: [0, 0, 1.0], color: GOLD, k: 0.03 }),
    ],
  },
];
// a flowered capital, unit wide at the neck
const capital = [
  {
    cell: 0.035,
    tris: 420,
    span: 1,
    center: [0, 0.3, 0],
    prims: [
      field((x, y, z) => max(abs(y - 0.28) - 0.28, (hypot(x, z) - (0.42 + max(0, y) ** 2 * 0.5)) * 0.7), [0, 0.56], { color: MARBLE }),
      ...Array.from({ length: 8 }, (_, i) => (i / 8) * PI * 2).flatMap((a, i) => {
        const h = i % 2 ? 0.52 : 0.34,
          s = sin(a),
          c = cos(a);
        return [
          cap([s * 0.42, 0.02, c * 0.42], [s * 0.54, h - 0.06, c * 0.54], 0.09, 0.085, { k: 0.03, color: [0x8f84bc, 0xffffff] }),
          sphere(0.085, { p: [s * 0.65, h - 0.06, c * 0.65], k: 0.04, color: [0xd9a552, 0xffeab0] }),
        ];
      }),
      box(1.12, 0.12, 1.12, 0.03, { p: [0, 0.6, 0], color: PALE }),
    ],
  },
];
const drum = [
  {
    cell: 0.05,
    tris: 200,
    span: 1.1,
    prims: [
      cyl(0.46, 0.44, 1.15, 0.03, { color: MARBLE, disp: (x, y, z) => -max(0, cos(atan2(x, z) * 12)) * 0.03 }),
      field((x, y, z) => -(y - 0.42 - x * 0.35 + sin(z * 8 + x * 5) * 0.09) * 0.85, [-1, 1], { sub: true }),
    ],
  },
];
const rockN = (a, b) => (x, y, z) => sin(x * a + y * 2) * 0.09 + sin(z * b + x * 3) * 0.08 + sin(y * 6 + z * 2) * 0.05;
const rock = (seed) => [
  {
    cell: 0.06,
    tris: 130,
    span: 1.5,
    ao: 0.5,
    prims: [
      box(1.25, 0.95, 1.05, 0.16, { r: [0.2, seed, 0.25], color: [0x8a83b4, 0xf2ecff], disp: rockN(3 + seed, 4) }),
      box(0.8, 0.6, 0.75, 0.12, { p: [0.62, -0.18, 0.35], r: [0.3, seed * 2, -0.2], color: [0x8a83b4, 0xe2daf4], disp: rockN(5, 3 + seed) }),
    ],
  },
];

/* ---------- blossom ---------- */
const trunk = ({ limbs }, cell, tris, knot) => [
  {
    cell,
    tris,
    span: limbs[0][2] > 0.5 ? 5 : 2.8,
    center: [0, limbs[0][2] > 0.5 ? 2.2 : 1.3, 0],
    prims: [
      ...limbs.map(([a, b, r0, r1]) =>
        cap(a, b, r0, r1, { k: r0 * 0.55, color: [0x5d4068, 0x9a7490], disp: (x, y, z) => sin(atan2(x - a[0], z - a[2]) * 7 + y * 3) * r1 * 0.1 }),
      ),
      ...(limbs[0][2] > 0.5
        ? []
        : [0, 1, 2, 3].map((i) =>
            cap([0, 0.16, 0], [sin(i * 1.7 + 0.4) * 0.5, -0.1, cos(i * 1.7 + 0.4) * 0.5], 0.15, 0.05, { k: 0.12, color: [0x5d4068, 0x7a5a78] }),
          )),
      ...(knot || []),
    ],
  },
];
const puff = (seed) => [
  {
    cell: 0.07,
    tris: 170,
    span: 1.7,
    ao: 0.9,
    reach: 0.02,
    prims: Array.from({ length: 11 }, (_, i) => {
      const y = 0.62 - (i / 10) * 1.0,
        a = i * 2.4 + seed,
        r = Math.sqrt(1 - Math.min(0.95, y * y)) * 0.62;
      return sphere(0.4 + 0.1 * sin(i * 3.1 + seed), { p: [sin(a) * r, y * 0.72, cos(a) * r], k: 0.05, color: 0xffffff });
    }),
  },
];

sculpt('places', {
  saint,
  angel,
  face,
  hart,
  haetae,
  dragon,
  chimi,
  capital,
  drum,
  rock1: rock(0.4),
  rock2: rock(1.7),
  tree1: trunk(TREES.tree1, 0.04, 330),
  tree2: trunk(TREES.tree2, 0.04, 300),
  // a hollow in the old tree, with something warm in it
  elder: trunk(TREES.elder, 0.07, 1100, [
    ell(0.24, 0.42, 0.5, { p: [0.1, 1.05, 0.75], sub: true, k: 0.12 }),
    tor(0.32, 0.09, { p: [0.1, 1.05, 0.62], r: [1.5, 0, 0], k: 0.1, color: [0x5d4068, 0x9a7490] }),
  ]),
  puff1: puff(0),
  puff2: puff(2),
});
