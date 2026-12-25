// The small creatures that come in hundreds: Porcelain Hound, Candle Pilgrim, Fledgling. Writes js/mesh/horde.js
// The hound follows concept-art/mobs/turnarounds; the other two are cut from the same cloth as the Candlemother and the Choirling.
// They are seen from above at the size of a thumbnail, so everything is about silhouette and three or four big colours.
// "bone" is not a real skeleton here: js/horde.js poses each part in the vertex shader. 7 always means "it glows".
import { sculpt, sphere, ell, cap, tor, cyl } from './sculpt.mjs';
import { Raw, rgb, mix, add, sub, unit, cross } from './raw.mjs';

const { sin, cos, PI, hypot, max, abs, atan2 } = Math,
  TAU = PI * 2;
const GOLD = [0x9a6a22, 0xf2c468],
  HOT = [0xff5a1c, 0xffb850];

/* ---------- hound: looks along +z. A greyhound of porcelain, mended with gold, iron through its ribs, a censer under the throat ---------- */
// bones: 0 body, 1 front right, 2 front left, 3 hind right, 4 hind left, 5 head, 6 tail, 7 glow
// Laid out by hand: at this size every triangle has to be somewhere on purpose. After turnaround_09_thurible_hound.jpg
const hound = (() => {
  const R = new Raw(),
    WHITE = [0xa89c8c, 0xfffcf6],
    AU = [0x8a5c1c, 0xf0c060],
    // a limb: rings [y, z, half width, half depth, bone or [bone, weight], colour] strung along x = x
    limb = (x, rings, k, { cap = [1, 1], lean = 0 } = {}) => {
      const G = rings.map(([y, z, w, d, b, col = WHITE], i) => {
        const a = rings[Math.max(0, i - 1)],
          c = rings[Math.min(rings.length - 1, i + 1)],
          T = unit([0, c[0] - a[0], c[1] - a[1]]),
          up = cross(T, [1, 0, 0]),
          slope = (a[3] + a[2] - c[2] - c[3]) / 2 / hypot(c[0] - a[0], c[1] - a[1]),
          bone = Array.isArray(b) ? [[0, 1 - b[1]], b] : b,
          c0 = [x + lean * i, y, z];
        return Array.from({ length: k }, (_, j) => {
          const t = ((j + 0.5) / k) * TAU,
            q = [cos(t) * w, up[1] * sin(t) * d, up[2] * sin(t) * d],
            n = unit(add([cos(t) / w, (up[1] * sin(t)) / d, (up[2] * sin(t)) / d].map((v) => v * Math.min(w, d)), T, slope));
          return R.v(add(c0, q), n, Array.isArray(col) ? mix(...col, 0.55 + 0.6 * n[1] + 0.1 * abs(n[0])) : col, bone);
        });
      });
      for (let i = 0; i < G.length - 1; i++)
        for (let j = 0; j < k; j++) {
          const n = (j + 1) % k;
          R.t(G[i][j], G[i][n], G[i + 1][n]);
          R.t(G[i][j], G[i + 1][n], G[i + 1][j]);
        }
      // closed at the ends that show
      for (const [on, g] of [
        [cap[0], G[0]],
        [cap[1], G.at(-1)],
      ])
        if (on) for (let j = 1; j < k - 1; j++) R.t(g[0], g[j], g[j + 1]);
    };
  // the trunk: haunch, waist drawn up like a purse, chest like a keel
  const trunk = [
    [0.7, -0.53, 0.05, 0.07, 0],
    [0.7, -0.45, 0.115, 0.125, 0],
    [0.72, -0.3, 0.125, 0.13, 0],
    [0.75, -0.12, 0.098, 0.1, 0],
    [0.72, 0.05, 0.128, 0.155, 0],
    [0.68, 0.22, 0.152, 0.2, 0],
    [0.69, 0.36, 0.135, 0.18, 0],
    [0.73, 0.46, 0.07, 0.1, 0],
  ];
  limb(0, trunk, 8);
  // neck and head in one line, down to a gold nose
  limb(0, [
    [0.74, 0.31, 0.1, 0.13, [5, 0.2]],
    [0.88, 0.39, 0.075, 0.098, [5, 0.65]],
    [1.02, 0.46, 0.062, 0.076, [5, 1]],
    [1.1, 0.52, 0.074, 0.076, [5, 1]],
    [1.115, 0.6, 0.082, 0.078, [5, 1]],
    [1.075, 0.7, 0.054, 0.056, [5, 1]],
    [1.02, 0.82, 0.032, 0.036, [5, 1]],
  ], 7);
  R.ray([0, 1.035, 0.8], [0, 0.995, 0.875], 0.03, 0.026, [1, 0, 0], AU[1], AU[1], 5, 0.5);
  for (const [s, fore, hind] of [
    [1, 1, 3],
    [-1, 2, 4],
  ]) {
    // ears, out and folded over
    R.ray([s * 0.05, 1.165, 0.55], [s * 0.135, 1.2, 0.5], 0.034, 0.014, [0, 0, 1], 0xf4ece0, 0xfffcf6, 5, 0.6);
    R.ray([s * 0.115, 1.205, 0.51], [s * 0.2, 1.135, 0.52], 0.036, 0.012, [0, 0, 1], 0xfffcf6, 0xcf9a78, 5, 0.3);
    limb(s * 0.115, [
      [0.8, 0.26, 0.012, 0.04, [fore, 0.3]],
      [0.69, 0.29, 0.05, 0.092, [fore, 0.6]],
      [0.56, 0.3, 0.05, 0.07, [fore, 1]],
      [0.42, 0.265, 0.036, 0.044, [fore, 1]],
      [0.17, 0.25, 0.024, 0.027, [fore, 1]],
      [0.15, 0.25, 0.036, 0.038, [fore, 1], AU],
      [0.05, 0.262, 0.03, 0.036, [fore, 1]],
      [0.0, 0.3, 0.04, 0.05, [fore, 1], 0xc8a468],
    ], 5, { cap: [0, 0] });
    limb(s * 0.115, [
      [0.8, -0.38, 0.012, 0.05, [hind, 0.3]],
      [0.7, -0.38, 0.05, 0.12, [hind, 0.6]],
      [0.55, -0.34, 0.056, 0.098, [hind, 1]],
      [0.42, -0.34, 0.038, 0.056, [hind, 1]],
      [0.28, -0.475, 0.024, 0.034, [hind, 1]],
      [0.15, -0.465, 0.023, 0.026, [hind, 1]],
      [0.13, -0.462, 0.034, 0.036, [hind, 1], AU],
      [0.045, -0.448, 0.028, 0.034, [hind, 1]],
      [0.0, -0.41, 0.038, 0.05, [hind, 1], 0xc8a468],
    ], 5, { cap: [0, 0] });
    // gold over the stifle and the elbow
    R.ray([s * 0.152, 0.52, -0.27], [s * 0.145, 0.37, -0.35], 0.04, 0.02, [0, 0, 1], ...AU, hind, 0.35);
    R.ray([s * 0.165, 0.56, 0.33], [s * 0.145, 0.41, 0.26], 0.036, 0.018, [0, 0, 1], ...AU, fore, 0.3);
  }
  // how far out the trunk is at z, towards the angle a from straight up
  const at = (z, a, lift) => {
    let i = 0;
    while (i < trunk.length - 2 && trunk[i + 1][1] < z) i++;
    const [A, B] = [trunk[i], trunk[i + 1]],
      t = (z - A[1]) / (B[1] - A[1]),
      m = (n) => A[n] + (B[n] - A[n]) * t;
    return [sin(a) * (m(2) + lift), m(0) + cos(a) * (m(3) + lift), z];
  };
  // the shoulder plate, its hem cut into points
  {
    const g = [];
    for (let i = 0; i <= 3; i++)
      for (let j = 0; j <= 8; j++) {
        const s = j / 4 - 1,
          u = i / 3,
          e = abs(s),
          reach = 1 - 0.5 * e + 0.42 * (j % 2),
          p = at(0.44 - u * 0.36 * reach - 0.05 * e, s * 1.75, 0.03 + 0.018 * (1 - e));
        g.push(R.v(p, [p[0], p[1] - 0.69, 0], i % 3 ? mix(...AU, j % 2 ? 0.55 : 0.85) : AU[0], 0));
      }
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 8; j++) {
        const a = i * 9 + j;
        R.t(g[a], g[a + 1], g[a + 10]);
        R.t(g[a], g[a + 10], g[a + 9]);
      }
  }
  // a crest down the neck and the back, one scale over the next
  for (const [y, z, l, b] of [
    [1.13, 0.42, 0.1, 5],
    [1.03, 0.365, 0.11, 5],
    [0.95, 0.31, 0.13, 5],
    [0.92, 0.18, 0.2, 0],
    [0.88, 0.04, 0.14, 0],
    [0.85, -0.12, 0.13, 0],
    [0.85, -0.26, 0.13, 0],
    [0.83, -0.4, 0.12, 0],
  ])
    R.ray([0, y - 0.035, z + l * 0.5], [0, y + l * 0.3, z - l * 0.85], 0.05, 0.02, [1, 0, 0], ...AU, b, 0.4);
  // the tail: down, and up again at the end, scaled in gold above
  limb(0, [
    [0.75, -0.5, 0.036, 0.04, [6, 0.1]],
    [0.66, -0.6, 0.032, 0.034, [6, 0.35], AU],
    [0.5, -0.67, 0.026, 0.028, [6, 0.6]],
    [0.4, -0.76, 0.022, 0.024, [6, 0.8], AU],
    [0.38, -0.88, 0.017, 0.018, [6, 0.95]],
    [0.46, -0.97, 0.006, 0.006, [6, 1], AU],
  ], 4, { cap: [0, 1] });
  // iron ribs, standing off the skin and hooked at the top
  for (const s of [-1, 1])
    for (const z of [0.09, 0.02, -0.05]) {
      const P = [0.75, 1.25, 1.85, 2.4].map((a) => at(z - 0.02 * (a - 1.5), s * a, 0.016));
      R.tube([add(P[0], [s * 0.05, 0.03, -0.02]), ...P.slice(1)], [0.004, 0.017, 0.016, 0.004], 3, () => rgb(0x2c2826));
    }
  // chain round the neck, chains to the censer, and the censer
  const C = [0, 0.5, 0.6],
    loop = (t) => [sin(t) * 0.118, 0.865 - cos(t) * 0.075, 0.42 + cos(t) * 0.115];
  for (let i = 0; i < 8; i++) {
    const a = loop((i / 8) * TAU),
      b = loop(((i + 1) / 8) * TAU);
    R.ray(add(a, sub(b, a), -0.1), add(b, sub(b, a), 0.1), 0.026, 0.012, i % 2 ? [0, 1, 0] : [1, 0, 1], 0x1c1a1a, 0x5a565a, 5, 0.5);
  }
  for (const [x, z] of [
    [0.07, 0],
    [-0.07, 0],
    [0, 0.07],
  ])
    R.ray([x * 0.2, 0.78, 0.54], [C[0] + x, C[1] + 0.02, C[2] + z], 0.011, 0.011, [0, 0, 1], 0x1c1a1a, 0x5a565a, 5, 0.5);
  R.tube([0.17, 0.12, 0.085, 0.015, -0.035, -0.085, -0.105].map((y) => add(C, [0, y, 0])), [0.002, 0.022, 0.05, 0.088, 0.078, 0.026, 0.05], 6, (u, n) => mix(...AU, 0.5 + 0.5 * n[1]), 5);
  // the coals show between the two halves
  R.tube([0.026, 0.004].map((y) => add(C, [0, y, 0])), [0.0895, 0.0905], 6, () => rgb(0xff7a24), 7);
  for (const s of [-1, 1]) R.ray([s * 0.052, 1.125, 0.625], [s * 0.05, 1.108, 0.69], 0.02, 0.014, [0, 1, 0], 0xffd890, 0xffa040, 7, 0.4);
  // where it broke
  for (const s of [-1, 1])
    for (const P of [
      [[-0.46, 1.2], [-0.36, 1.35], [-0.27, 1.1]],
      [[-0.14, 1.1], [-0.2, 1.5], [-0.13, 1.9]],
      [[0.3, 2.0], [0.38, 2.15], [0.3, 2.5]],
    ]) {
      const [a, b, c] = P.map(([z, t]) => at(z, s * t, 0.012)),
        d = unit(cross(sub(c, a), [s, 0, 0])).map((v) => v * 0.008),
        [i, j, k, l] = [a, add(b, d), add(b, d, -1), c].map((p) => R.v(p, [s, 0.1, 0], 0xe09a30, 0));
      R.t(i, j, k);
      R.t(j, k, l);
    }
  return [R];
})();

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

sculpt('horde', { hound, pilgrim, fledge }, { skinned: true });
