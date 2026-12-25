// The small creatures that come in hundreds: Porcelain Hound, Candle Pilgrim, Fledgling. Writes js/mesh/horde.js
// The hound follows concept-art/mobs/mob_09; the other two are cut from the same cloth as the Candlemother and the Choirling.
// They are seen from above at the size of a thumbnail, so everything is about silhouette and three or four big colours.
// "bone" is not a real skeleton here: js/horde.js poses each part in the vertex shader. 7 always means "it glows".
import { sculpt, sphere, ell, cap, box, tor, cyl, poly } from './sculpt.mjs';

const { sin, cos, PI, hypot, max, atan2 } = Math;
const PORC = [0xc4b8a8, 0xfffcf6],
  GOLD = [0x9a6a22, 0xf2c468],
  IRON = 0x2a231e,
  HOT = [0xff5a1c, 0xffb850];

/* ---------- hound: looks along +z, four long legs, gold over the shoulders, a censer under the throat ---------- */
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
      cap([0.11, 0.6, 0.28], [0.13, 0.3, 0.24], 0.07, 0.036, { color: [0xfffcf6, 0xe6dccd], mirror: true, bone: [1, 2] }),
      cap([0.13, 0.3, 0.24], [0.13, 0.04, 0.3], 0.04, 0.034, { color: [0xe0ac4a, 0xd8cdbc], mirror: true, bone: [1, 2] }),
      cap([0.11, 0.64, -0.36], [0.13, 0.36, -0.44], 0.095, 0.04, { color: [0xfffcf6, 0xe6dccd], mirror: true, bone: [3, 4] }),
      cap([0.13, 0.36, -0.44], [0.13, 0.04, -0.36], 0.042, 0.034, { color: [0xe0ac4a, 0xd8cdbc], mirror: true, bone: [3, 4] }),
    ],
  },
  // ears laid back, the tail, the gold along the spine
  {
    cell: 0.018,
    tris: 72,
    ao: 0,
    prims: [
      cap([0.05, 1.1, 0.52], [0.12, 1.2, 0.3], 0.04, 0.012, { color: PORC, mirror: true, bone: 5 }),
      cap([0, 0.75, -0.46], [0, 0.92, -0.72], 0.04, 0.03, { color: GOLD, bone: 6 }),
      cap([0, 0.92, -0.72], [0, 1.16, -0.84], 0.03, 0.012, { color: [0xf2c468, 0xfffcf6], bone: 6 }),
      ell(0.05, 0.05, 0.3, { p: [0, 0.8, -0.14], color: GOLD }),
      ell(0.17, 0.12, 0.13, { p: [0, 0.775, 0.2], color: GOLD }), // shoulder plate
    ],
  },
  { cell: 0.02, tris: 60, ao: 0, prims: [-0.02, -0.12].map((z) => tor(0.125, 0.02, { p: [0, 0.67, z], r: [PI / 2, 0, 0], color: IRON })) }, // iron ribs
  { cell: 0.02, tris: 40, ao: 0, prims: [tor(0.105, 0.03, { p: [0, 0.86, 0.4], r: [0.95, 0, 0], color: IRON, bone: 5 })] }, // chain
  { cell: 0.02, tris: 56, ao: 0, prims: [ell(0.085, 0.075, 0.085, { p: [0, 0.56, 0.53], color: GOLD, bone: 5 }), cap([0, 0.62, 0.53], [0, 0.8, 0.5], 0.04, 0.012, { color: GOLD, k: 0.02, bone: 5 })] }, // censer
  // eyes and the light in the throat
  {
    cell: 0.014,
    tris: 24,
    ao: 0,
    line: false,
    prims: [
      ell(0.03, 0.02, 0.045, { p: [0.055, 1.085, 0.66], color: HOT, mirror: true, bone: 7 }),
      ell(0.094, 0.026, 0.094, { p: [0, 0.575, 0.53], color: HOT, bone: 7 }),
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
      cyl(0.35, 0.14, 0.86, 0.05, { p: [0, 0.45, 0], color: [0x6a563c, 0xcdbb98], disp: (x, y, z) => fold(x, y + 0.45, z) }),
      ell(0.2, 0.13, 0.16, { p: [0, 0.8, 0], color: [0xbfac88, 0xe6d9be], k: 0.1 }), // shoulders
      cap([0.17, 0.78, 0.02], [0.05, 0.62, 0.24], 0.075, 0.06, { color: [0x9a865f, 0xd9caa8], k: 0.04, mirror: true }), // sleeves meeting in front
    ],
  },
  { cell: 0.026, tris: 56, ao: 0, prims: [tor(0.345, 0.035, { p: [0, 0.07, 0], color: GOLD })] }, // hem
  {
    cell: 0.024,
    tris: 104,
    ao: 0.4,
    prims: [
      ell(0.17, 0.19, 0.18, { p: [0, 1.0, -0.01], color: [0xbfae8c, 0xf0e6d0], bone: 5 }),
      cap([0, 1.08, -0.1], [0, 1.0, -0.26], 0.1, 0.03, { color: [0xf0e6d0, 0x9a865f], k: 0.06, bone: 5 }), // the point of the hood hangs behind
      ell(0.105, 0.125, 0.1, { p: [0, 0.98, 0.14], color: 0x2a1c12, sub: true, k: 0.02 }),
    ],
  },
  { cell: 0.022, tris: 26, ao: 0, line: false, prims: [ell(0.1, 0.12, 0.06, { p: [0, 0.98, 0.075], color: 0x1a110c, bone: 5 })] }, // the dark in it
  {
    cell: 0.02,
    tris: 44,
    ao: 0,
    prims: [
      cyl(0.075, 0.062, 0.26, 0.015, { p: [0, 1.27, 0], color: [0xe2cda6, 0xfffaf0], bone: 5 }),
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
      ell(0.17, 0.175, 0.17, { p: [0, 0, 0], color: [0xcfc4b6, 0xfffcf6] }),
      sphere(0.055, { p: [0.09, -0.035, 0.125], color: 0xf4eee4, k: 0.03, mirror: true }), // cheeks
      cap([0, -0.12, -0.05], [0, -0.3, -0.2], 0.08, 0.015, { color: [0xd9c9aa, 0x8f7a59], k: 0.05 }), // a wisp of tail
    ],
  },
  // a cowl, with a gold edge
  {
    cell: 0.022,
    tris: 90,
    ao: 0.2,
    prims: [
      ell(0.19, 0.19, 0.185, { p: [0, 0.025, -0.05], color: [0xa8946c, 0xe6d9be] }),
      ell(0.2, 0.24, 0.2, { p: [0, -0.02, 0.12], color: 0xe0ac4a, sub: true, k: 0.01 }),
    ],
  },
  {
    cell: 0.016,
    tris: 124,
    ao: 0,
    span: 1,
    prims: [
      wing(0.3, 0.075, 0.03, -0.02, -0.12, [0xe9e0d2, 0xfffcf6]),
      wing(0.27, 0.075, 0.02, -0.07, 0.3, [0xcfc2ae, 0xf4ece0]),
      wing(0.2, 0.07, 0.01, -0.1, 0.75, [0xb08a48, 0xe0b866]),
    ],
  },
  {
    cell: 0.014,
    tris: 34,
    ao: 0,
    line: false,
    prims: [
      // no face, only where it broke
      cap([-0.05, 0.13, 0.115], [-0.01, 0.05, 0.165], 0.009, 0.011, { color: 0xd89c34 }),
      cap([-0.01, 0.05, 0.165], [0.05, 0.01, 0.16], 0.011, 0.009, { color: 0xd89c34 }),
      cap([-0.01, 0.05, 0.165], [-0.04, -0.06, 0.155], 0.011, 0.005, { color: 0xd89c34 }),
    ],
  },
  { cell: 0.018, tris: 76, ao: 0, line: false, prims: [tor(0.17, 0.02, { p: [0, 0.3, -0.03], r: [-0.12, 0, 0], color: HOT, bone: 7 })] },
];
(void hypot, PI, poly, box);

sculpt('horde', { hound, pilgrim, fledge }, { skinned: true });
