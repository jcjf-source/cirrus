// The small creatures that come in hundreds: Porcelain Hound, Candle Pilgrim, Fledgling. Writes js/mesh/horde.js
// They are seen from above at the size of a thumbnail, so everything is about silhouette and three or four big colours.
// "bone" is not a real skeleton here: js/horde.js poses each part in the vertex shader. 7 always means "it glows".
import { sculpt, sphere, ell, cap, box, tor, cyl, poly } from './sculpt.mjs';

const { sin, cos, PI, hypot, max, atan2 } = Math;
const PORC = [0xdccbe6, 0xffffff],
  GOLD = [0xc07a1c, 0xffd46a],
  HOT = [0xff5a1c, 0xffb850];

/* ---------- hound: looks along +z, four long legs, a ruff of gold, a lit throat ---------- */
// bones: 0 body, 1 front right, 2 front left, 3 hind right, 4 hind left, 5 head, 6 tail, 7 glow
const hound = [
  {
    cell: 0.026,
    tris: 200,
    prims: [
      ell(0.155, 0.19, 0.25, { p: [0, 0.66, 0.2], color: PORC }), // deep chest
      ell(0.1, 0.12, 0.25, { p: [0, 0.68, -0.16], color: PORC, k: 0.12 }), // tucked waist
      ell(0.13, 0.15, 0.17, { p: [0, 0.68, -0.36], color: PORC, k: 0.1 }),
      cap([0, 0.76, 0.34], [0, 1.0, 0.52], 0.1, 0.07, { color: PORC, k: 0.08, bone: 5 }), // neck
      ell(0.085, 0.08, 0.12, { p: [0, 1.05, 0.58], color: PORC, k: 0.05, bone: 5 }),
      cap([0, 1.05, 0.64], [0, 0.98, 0.86], 0.06, 0.032, { color: PORC, k: 0.05, bone: 5 }), // long nose
    ],
  },
  // legs
  {
    cell: 0.02,
    tris: 112,
    ao: 0.3,
    prims: [
      cap([0.11, 0.6, 0.28], [0.13, 0.3, 0.24], 0.07, 0.036, { color: [0xffffff, 0xf2dfe4], mirror: true, bone: [1, 2] }),
      cap([0.13, 0.3, 0.24], [0.13, 0.04, 0.3], 0.04, 0.034, { color: [0xf0c060, 0xb8701c], mirror: true, bone: [1, 2] }),
      cap([0.11, 0.64, -0.36], [0.13, 0.36, -0.44], 0.095, 0.04, { color: [0xffffff, 0xf2dfe4], mirror: true, bone: [3, 4] }),
      cap([0.13, 0.36, -0.44], [0.13, 0.04, -0.36], 0.042, 0.034, { color: [0xf0c060, 0xb8701c], mirror: true, bone: [3, 4] }),
    ],
  },
  // ears laid back, the tail, the gold along the spine
  {
    cell: 0.018,
    tris: 72,
    ao: 0,
    prims: [
      cap([0.05, 1.1, 0.52], [0.12, 1.2, 0.3], 0.04, 0.012, { color: GOLD, mirror: true, bone: 5 }),
      cap([0, 0.75, -0.46], [0, 0.92, -0.72], 0.04, 0.03, { color: GOLD, bone: 6 }),
      cap([0, 0.92, -0.72], [0, 1.16, -0.84], 0.03, 0.012, { color: [0xffd46a, 0xffffff], bone: 6 }),
      ell(0.05, 0.05, 0.3, { p: [0, 0.8, -0.14], color: GOLD }),
    ],
  },
  { cell: 0.024, tris: 44, ao: 0, prims: [tor(0.125, 0.045, { p: [0, 0.84, 0.38], r: [0.95, 0, 0], color: GOLD, bone: 5 })] }, // ruff
  // eyes and the light in the throat
  {
    cell: 0.014,
    tris: 24,
    ao: 0,
    line: false,
    prims: [
      ell(0.03, 0.02, 0.045, { p: [0.055, 1.085, 0.66], color: HOT, mirror: true, bone: 7 }),
      ell(0.026, 0.02, 0.1, { p: [0, 0.965, 0.8], color: HOT, bone: 7 }),
    ],
  },
];

/* ---------- pilgrim: a bell of cloth, a hood with nobody visible in it, a candle where a head should end ---------- */
// bones: 0 robe, 5 hood and candle, 7 flame
const fold = (x, y, z) => max(0, 0.55 - y) * 0.055 * sin(atan2(x, z) * 7);
const pilgrim = [
  {
    cell: 0.032,
    tris: 140,
    ao: 0.5,
    prims: [
      cyl(0.35, 0.14, 0.86, 0.05, { p: [0, 0.45, 0], color: [0xd94a5c, 0xffa58e], disp: (x, y, z) => fold(x, y + 0.45, z) }),
      ell(0.2, 0.13, 0.16, { p: [0, 0.8, 0], color: [0xff9a7c, 0xffc4a4], k: 0.1 }), // shoulders
      cap([0.17, 0.78, 0.02], [0.05, 0.62, 0.24], 0.075, 0.06, { color: [0xf07a68, 0xffb090], k: 0.04, mirror: true }), // sleeves meeting in front
    ],
  },
  { cell: 0.026, tris: 56, ao: 0, prims: [tor(0.345, 0.035, { p: [0, 0.07, 0], color: GOLD })] }, // hem
  {
    cell: 0.024,
    tris: 104,
    ao: 0.4,
    prims: [
      ell(0.17, 0.19, 0.18, { p: [0, 1.0, -0.01], color: [0xffc4ac, 0xffffff], bone: 5 }),
      cap([0, 1.08, -0.1], [0, 1.0, -0.26], 0.1, 0.03, { color: [0xffffff, 0xff9a86], k: 0.06, bone: 5 }), // the point of the hood hangs behind
      ell(0.105, 0.125, 0.1, { p: [0, 0.98, 0.14], color: 0x6a1c30, sub: true, k: 0.02 }),
    ],
  },
  { cell: 0.022, tris: 26, ao: 0, line: false, prims: [ell(0.1, 0.12, 0.06, { p: [0, 0.98, 0.075], color: 0x4a1028, bone: 5 })] }, // the dark in it
  {
    cell: 0.02,
    tris: 44,
    ao: 0,
    prims: [
      cyl(0.075, 0.062, 0.26, 0.015, { p: [0, 1.27, 0], color: [0xf3dcc8, 0xffffff], bone: 5 }),
      tor(0.09, 0.028, { p: [0, 1.17, 0], color: GOLD, bone: 5 }),
    ],
  },
  {
    cell: 0.014,
    tris: 52,
    ao: 0,
    line: false,
    prims: [
      ell(0.065, 0.09, 0.065, { p: [0, 1.47, 0], color: [0xff7a1c, 0xffd060], bone: 7 }),
      cap([0, 1.5, 0], [0, 1.72, 0], 0.045, 0.006, { color: [0xffc040, 0xfff2b0], k: 0.05, bone: 7 }),
      sphere(0.02, { p: [0.045, 1.0, 0.13], color: HOT, mirror: true, bone: 7 }),
    ],
  },
];

/* ---------- fledgling: a choirling not yet grown: a round face, a halo, two wings and nothing else ---------- */
// bones: 0 head, 1 right wing, 2 left wing, 7 halo
const wing = (len, w, y, z, rot, color) =>
  ell(len, 0.028, w, { p: [0.13 + len * 0.82 * cos(rot), y, z - len * 0.82 * sin(rot)], r: [0, rot, 0], color, mirror: true, bone: [1, 2] });
const fledge = [
  {
    cell: 0.024,
    tris: 124,
    ao: 0.4,
    prims: [
      ell(0.17, 0.175, 0.17, { p: [0, 0, 0], color: [0xf6c4c4, 0xffffff] }),
      sphere(0.055, { p: [0.09, -0.035, 0.125], color: 0xf79a98, k: 0.03, mirror: true }), // cheeks
      cap([0, -0.12, -0.05], [0, -0.3, -0.2], 0.08, 0.015, { color: [0xffc66a, 0xf28a4a], k: 0.05 }), // a wisp of tail
    ],
  },
  // curls
  {
    cell: 0.024,
    tris: 70,
    ao: 0.2,
    prims: [
      ell(0.15, 0.09, 0.15, { p: [0, 0.12, -0.04], color: GOLD }),
      sphere(0.06, { p: [0.11, 0.09, 0.06], color: GOLD, mirror: true, k: 0.02 }),
      sphere(0.055, { p: [0, 0.15, 0.1], color: GOLD, k: 0.02 }),
    ],
  },
  {
    cell: 0.016,
    tris: 124,
    ao: 0,
    span: 1,
    prims: [
      wing(0.3, 0.075, 0.03, -0.02, -0.12, [0xffffff, 0xffffff]),
      wing(0.27, 0.075, 0.02, -0.07, 0.3, [0xffe6d2, 0xfff6ea]),
      wing(0.2, 0.07, 0.01, -0.1, 0.75, [0xffc78e, 0xffdca8]),
    ],
  },
  {
    cell: 0.014,
    tris: 34,
    ao: 0,
    line: false,
    prims: [
      ell(0.032, 0.04, 0.02, { p: [0.065, 0.02, 0.155], color: 0x5a1030, mirror: true }),
      ell(0.026, 0.03, 0.02, { p: [0, -0.075, 0.16], color: 0xa01838 }),
    ],
  },
  { cell: 0.018, tris: 76, ao: 0, line: false, prims: [tor(0.17, 0.02, { p: [0, 0.3, -0.03], r: [-0.12, 0, 0], color: HOT, bone: 7 })] },
];
(void hypot, PI, poly, box);

sculpt('horde', { hound, pilgrim, fledge }, { skinned: true });
