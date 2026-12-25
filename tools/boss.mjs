// Aurelienne: porcelain in black and gold, after concept-art/mobs/mob_06. One skinned body with her skirts, plate, arms, hair, mask
// and six wings. Arms are modelled straight out to the sides; js/bossmodel.js poses them.
import { sculpt, build, sphere, ell, cap, tor, field } from './sculpt.mjs';
import { Raw } from './raw.mjs';

const { hypot, max, min, abs, sin, cos, atan2, PI } = Math;
const mix = (a, b, t) => a + (b - a) * t,
  sat = (v) => max(0, min(1, v)),
  smooth = (a, b, v) => ((v = sat((v - a) / (b - a))), v * v * (3 - 2 * v)),
  melt = (a, b, k) => min(a, b) - max(k - abs(a - b), 0) ** 2 / (4 * k);

// bones, in the order js/bossmodel.js builds them; pairs are [her left, her right]
const B = {
  root: 0, hem: 1, chest: 2, head: 3, hair: 4, mask: [5, 6], upper: [7, 8], fore: [9, 10], hand: [11, 12], finger: [13, 14], robe: [15, 16],
  wing: [[17, 18], [19, 20], [21, 22]], tip: [[23, 24], [25, 26], [27, 28]],
}; // prettier-ignore

const WHITE = 0xf8f3ea,
  PORC = [0xb9afa2, WHITE],
  NIGHT = [0x0d0a09, 0x3a3029],
  GILT = [0x8a5c1c, 0xf2c468],
  GOLD = 0xe0a63e;

/* ---------- robes ---------- */
const PROF = [[-0.1, 1.78], [0.05, 1.66], [0.35, 1.42], [0.8, 1.17], [1.4, 0.92], [2, 0.66], [2.45, 0.46], [2.8, 0.37], [3.2, 0.4]]; // prettier-ignore
const R = (y) => {
  let i = 0;
  while (i < PROF.length - 2 && y > PROF[i + 1][0]) i++;
  const [a, b] = [PROF[i], PROF[i + 1]];
  return mix(a[1], b[1], (y - a[0]) / (b[0] - a[0]));
};
const back = (y) => 0.3 * max(0, 1 - y / 2.6) ** 2; // the train drags a little behind her
const fold = (a, y, n = 13) => (abs(cos((a * n) / 2 + 0.5 * sin(a * 3) + y * 0.35)) * 2 - 1.25) * 0.1 * max(0.1, 1 - y / 2.9);
const hem = (a) => 0.02 + 0.34 * abs(sin((a * 13) / 2)) ** 2 * (0.6 + 0.4 * sin(a * 3 + 1)); // in rags
const shell = (x, y, z) => {
  const Z = z + back(y),
    r = hypot(x, Z),
    a = atan2(x, Z);
  return [r - R(y) - fold(a, y), a, r];
};
const inside = (x, y, z) => {
  const [, a, r] = shell(x, y, z);
  return abs(a) < 0.56 && y < 2.36 && r < R(y) * 0.93;
};
const skirt = field(
  (x, y, z) => {
    const [d, a] = shell(x, y, z);
    return max(d * 0.82, hem(a) - y, y - 2.85);
  },
  [0, 2.3],
  { color: NIGHT, bone: B.root, tint: (x, y, z) => (inside(x, y, z) ? [0.9, 0.3, 0.2] : 1) },
);
skirt.bone = (x) => B.root;
const cavity = field(
  (x, y, z) => {
    const [d, a, r] = shell(x, y, z);
    return max((abs(a) - 0.5) * r, y - 2.3, R(y) * 0.42 - r);
  },
  [0, 1],
  { sub: true, k: 0.02 },
);
// porcelain tassets over the hips, each to a point
const TIER = (a) => 1.36 + 0.42 * abs(cos(a * 4));
const tier = field(
  (x, y, z) => {
    const [d, a, r] = shell(x, y, z);
    return max((d - 0.085) * 0.82, TIER(a) - y, y - 2.8, (0.6 - abs(a)) * r);
  },
  [1.4, 2.6],
  { color: PORC, bone: B.root },
);
const alongHem = (lift, out, rad, y0, cut) => (x, y, z) => {
  const [d, a, r] = shell(x, y, z),
    e = hypot(d - out, y - y0(a) - lift) - rad;
  return cut ? max(e * 0.8, (cut - abs(a)) * r) : e * 0.8;
};
const panelD = (x, y, z, out = 0.075, th = 0.045) => {
  const [d, a, r] = shell(x, y, z);
  return max(abs(d - out) * 0.82 - th, (abs(a - 0.33) - 0.31) * r, 0.1 + 0.5 * abs(a - 0.33) - y, y - 2.5);
};
const panel = field((x, y, z) => panelD(x, y, z), [0.1, 2.3], { color: [0x17110e, 0x4a3d32], mirror: true, bone: B.robe });
const panelEdge = field((x, y, z) => {
    const [, a, r] = shell(x, y, z);
    return max(panelD(x, y, z, 0.085, 0.07), min((a - 0.02) * r - 0.09, y - 0.27 - 0.5 * abs(a - 0.33)));
  }, [0.1, 2.4], { color: GILT, mirror: true, bone: B.robe }); // prettier-ignore

/* ---------- arms ---------- */
const S = [0.44, 3.62, 0],
  seg = (x, y, z, A, C, ra, rb) => {
    const d = [C[0] - A[0], C[1] - A[1], C[2] - A[2]],
      t = sat(((x - A[0]) * d[0] + (y - A[1]) * d[1] + (z - A[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2));
    return hypot(x - A[0] - d[0] * t, y - A[1] - d[1] * t, z - A[2] - d[2] * t) - mix(ra, rb, t);
  };
const arm = (o) => ({ mirror: true, ...o });
const hand = [
  cap([1.55, 3.62, 0], [2.14, 3.62, 0], 0.1, 0.075, arm({ color: WHITE, bone: B.fore })),
  ell(0.2, 0.062, 0.15, arm({ p: [2.3, 3.62, 0], color: 0xffffff, bone: B.hand, k: 0.07 })),
  ...[[-0.115, 0.4], [-0.04, 0.54], [0.038, 0.56], [0.112, 0.46]].flatMap(([z, l], i) => [
    cap([2.4, 3.62, z], [2.44 + l * 0.52, 3.635, z * 1.35], 0.043, 0.034, arm({ color: 0xffffff, bone: B.finger, k: 0.02 })),
    cap([2.44 + l * 0.52, 3.635, z * 1.35], [2.44 + l, 3.605, z * 1.6], 0.034, 0.012, arm({ color: [0xffe9cf, 0xe89a35], bone: B.finger, k: 0.012 })),
  ]),
  cap([2.22, 3.61, 0.1], [2.4, 3.585, 0.23], 0.046, 0.034, arm({ color: 0xffffff, bone: B.hand, k: 0.03 })),
  cap([2.4, 3.585, 0.23], [2.58, 3.57, 0.27], 0.034, 0.012, arm({ color: [0xffe9cf, 0xe89a35], bone: B.hand, k: 0.012 })),
]; // prettier-ignore

/* ---------- head ---------- */
const HY = 4.64,
  face = (x, y, z) => {
    const Y = y - HY,
      X = x / (0.345 - 0.13 * smooth(0, -0.5, Y)), // narrows to the chin
      q = hypot(X, Y / 0.47, (z - 0.02) / 0.37);
    return (q - 1) * 0.32;
  };
const mask = [
  field(face, [HY - 0.4, HY + 0.4], { color: [0xfbeef0, 0xffffff], bone: B.mask, mirror: true, tint: (x, y, z) => (z < 0.1 ? [0.4, 0.3, 0.25] : 1) }),
  ell(0.1, 0.04, 0.08, { p: [0.145, HY + 0.012, 0.36], r: [0.1, 0.45, -0.08], sub: true, k: 0.09, mirror: true }),
  cap([0.022, HY + 0.06, 0.378], [0.008, HY - 0.125, 0.425], 0.014, 0.032, { color: 0xffffff, mirror: true, bone: B.mask, k: 0.06 }),
  ell(0.09, 0.05, 0.045, { p: [0.145, HY - 0.014, 0.312], r: [0.15, 0.42, -0.08], color: 0xfff6f2, mirror: true, bone: B.mask, k: 0.03 }),
  ell(0.06, 0.035, 0.035, { p: [0.02, HY - 0.235, 0.335], color: 0xfff0f0, mirror: true, bone: B.mask, k: 0.05 }),
  field((x, y, z) => z - 0.06, [0, 1], { sub: true }),
  field((x) => abs(x) - 0.005, [0, 1], { sub: true }),
];
const onFace = (x, y) => {
  // z of the mask's surface under a point
  let z = 0.5;
  for (let i = 0; i < 40; i++) z -= face(x, y, z) * 0.8;
  return z;
};
const line = (pts, r, o) =>
  pts.slice(1).map((q, i) => {
    const f = ([x, y]) => [x, HY + y, onFace(x, HY + y) + (o.out ?? 0.004)];
    return cap(f(pts[i]), f(q), r * (o.taper ? 1 - i / pts.length : 1), r * (o.taper ? 1 - (i + 1) / pts.length : 1), {
      mirror: true,
      bone: B.mask,
      k: 0.006,
      ...o,
    });
  });
// a gold visor over the eyes, cut in the same two halves as the mask; nothing looks out of it
const lower = (x) => HY - 0.035 - 0.09 * smooth(0.03, 0.2, abs(x)),
  visor = [
    field((x, y, z) => max(face(x, y, z) - 0.024, lower(x) - y, y - HY - 0.4 + abs(x) * 0.4), [HY - 0.1, HY + 0.35], { color: [0x8a5c1c, 0xe8b654], bone: B.mask, mirror: true }),
    ell(0.085, 0.032, 0.05, { p: [0.14, HY + 0.02, 0.385], r: [0.1, 0.45, -0.08], sub: true, k: 0.06, mirror: true }),
    field((x, y, z) => z - 0.1, [0, 1], { sub: true }),
    field((x) => abs(x) - 0.005, [0, 1], { sub: true }),
  ],
  lips = [
    ell(0.05, 0.015, 0.02, { p: [0.03, HY - 0.222, 0.362], r: [0.1, 0.25, 0.16], color: 0xb9853a, mirror: true, bone: B.mask }),
    ell(0.036, 0.018, 0.02, { p: [0.018, HY - 0.25, 0.356], r: [0.2, 0.2, -0.12], color: 0xd9a650, mirror: true, bone: B.mask, k: 0.004 }),
  ],
  chased = [
    ...line([[0.03, 0.3], [0.06, 0.2], [0.13, 0.17], [0.2, 0.2], [0.17, 0.25], [0.12, 0.23]], 0.009, { color: 0xffe2a0, out: 0.03 }), // prettier-ignore
    ...line([[0.03, 0.08], [0.1, 0.11], [0.19, 0.1], [0.26, 0.04]], 0.01, { color: 0xffe2a0, out: 0.03 }), // prettier-ignore
  ],
  tears = [
    ...line([[0.1, -0.11], [0.104, -0.2], [0.095, -0.29], [0.08, -0.37]], 0.013, { color: 0xffc64a }), // prettier-ignore
    ...line([[0.17, -0.12], [0.172, -0.2], [0.15, -0.28]], 0.011, { color: 0xffc64a, taper: 1 }), // prettier-ignore
    ...line([[0.04, -0.13], [0.05, -0.18], [0.03, -0.3]], 0.005, { color: 0xd89c34 }), // prettier-ignore
  ];
const lock = (pts, r0, r1, bones) =>
  pts.slice(1).flatMap((q, i) => {
    const n = pts.length - 1,
      w = (t) => mix(r0, r1, t ** 1.6) * (1 + 0.12 * sin(t * 9));
    return cap(pts[i], q, w(i / n), w((i + 1) / n), {
      mirror: true, k: 0.012, bone: bones(q), color: 0x2c231e,
      tint: (x, y, z) => { const s = smooth(2.2, 5, y); return [mix(0.86, 1.02, s), mix(0.56, 1, s), mix(0.42, 1, s)]; },
    }); // prettier-ignore
  });
const hb = (q) => (q[1] < 3.95 ? B.hair : B.head);
const hairCap = [
  ell(0.4, 0.5, 0.43, {
    p: [0, HY + 0.05, -0.07],
    color: 0x2c231e,
    bone: B.head,
    tint: (x, y, z) => (z > 0.0 && face(x, y, z - 0.04) < 0.05 ? [0.24, 0.04, 0.07] : 1),
  }),
  ell(0.33, 0.45, 0.36, { p: [0, HY - 0.01, 0.13], sub: true }),
  field((x, y, z) => 0.3 - z + (y > HY + 0.36 ? 1 : 0), [0, 1], { sub: true }),
];
const locks = [
  ...lock([[0.04, 5.2, 0.24], [0.24, 5.13, 0.25], [0.375, 4.88, 0.2], [0.42, 4.55, 0.15], [0.42, 4.2, 0.2], [0.3, 3.85, 0.36], [0.42, 3.45, 0.42], [0.28, 3.05, 0.45]], 0.095, 0.02, hb),
  ...lock([[0.05, 5.24, 0.1], [0.3, 5.12, 0.05], [0.46, 4.78, -0.03], [0.52, 4.3, -0.08], [0.48, 3.9, -0.28], [0.74, 3.45, -0.38], [0.6, 3.0, -0.44], [0.84, 2.6, -0.42]], 0.13, 0.02, hb),
  ...lock([[0.06, 5.24, -0.1], [0.28, 5.05, -0.25], [0.36, 4.6, -0.42], [0.3, 4.1, -0.5], [0.46, 3.55, -0.6], [0.3, 3.05, -0.66], [0.54, 2.55, -0.62], [0.36, 2.05, -0.7]], 0.17, 0.02, hb),
  ...lock([[0.04, 5.2, -0.25], [0.12, 4.8, -0.48], [0.13, 4.2, -0.58], [0.18, 3.5, -0.7], [0.07, 2.9, -0.74], [0.22, 2.35, -0.72], [0.09, 1.75, -0.8]], 0.17, 0.02, hb),
]; // prettier-ignore
const crown = [];
for (let i = 0; i <= 3; i++) {
  const a = i * 0.42,
    u = [sin(a) * 0.425, HY + 0.33 - i * 0.02, cos(a) * 0.4 - 0.02],
    b = (i + 1) * 0.42;
  if (i < 3)
    crown.push(cap(u, [sin(b) * 0.425, HY + 0.31 - i * 0.02, cos(b) * 0.4 - 0.02], 0.03, 0.03, { mirror: true, color: GOLD, bone: B.head, k: 0.01 }));
  crown.push(
    cap(u, [u[0] * 1.35, u[1] + [0.46, 0.34, 0.27, 0.2][i], u[2] * 1.12], 0.042, 0.006, {
      mirror: true,
      color: [0x9a6a24, 0xffe08a],
      bone: B.head,
      k: 0.015,
    }),
  );
}

/* ---------- chest ---------- */
const plate = [
    ell(0.4, 0.44, 0.3, { p: [0, 3.36, 0], color: PORC, bone: B.chest }),
    ell(0.33, 0.2, 0.13, { p: [0, 3.5, 0.2], color: PORC, bone: B.chest, k: 0.12 }),
  ],
  chest = [
    ...plate,
    cap([0, 2.7, 0], [0, 3.1, 0.02], 0.3, 0.31, { color: NIGHT, bone: B.chest, k: 0.03, disp: (x, y, z) => 0.012 * abs(cos(atan2(x, z) * 9)) }),
    cap([0, 3.72, 0], [0, 4.02, 0], 0.21, 0.155, { color: NIGHT, bone: B.chest, k: 0.04 }),
  ],
  shoulder = [
    ell(0.36, 0.27, 0.29, arm({ p: [0.62, 3.66, 0], color: PORC, bone: B.upper })),
    ell(0.26, 0.215, 0.24, arm({ p: [0.94, 3.63, 0], color: PORC, bone: B.upper, k: 0.012 })),
    field((x) => x - 0.36, [0, 1], { sub: true, mirror: true }),
  ],
  hoop = (x, r, w, bone, o) => tor(r, w, arm({ p: [x, 3.63, 0], r: [0, 0, PI / 2], color: GILT, bone, ...o })),
  gilt = [
    hoop(0.79, 0.255, 0.032, B.upper),
    hoop(1.1, 0.185, 0.03, B.upper),
    hoop(0.42, 0.24, 0.03, B.upper),
    cap([0.42, 3.86, 0.02], [0.36, 4.2, -0.04], 0.07, 0.01, arm({ color: GILT, bone: B.upper, k: 0.03 })),
    cap([0.8, 3.88, 0], [0.86, 4.08, -0.02], 0.05, 0.008, arm({ color: GILT, bone: B.upper, k: 0.03 })),
    hoop(1.46, 0.165, 0.028, B.fore),
    hoop(2.08, 0.1, 0.026, B.fore),
    tor(0.17, 0.045, { p: [0, 3.99, 0], color: GOLD, bone: B.chest }),
    tor(0.36, 0.035, { p: [0, 3.08, 0.01], color: GILT, bone: B.chest }),
  ],
  limbs = [
    cap(S, [1.24, 3.62, 0], 0.19, 0.145, arm({ color: PORC, bone: B.upper })),
    sphere(0.14, arm({ p: [1.3, 3.62, 0], color: NIGHT, bone: B.fore, k: 0.01 })),
    cap([1.42, 3.62, 0], [2.1, 3.62, 0], 0.15, 0.08, arm({ color: PORC, bone: B.fore, k: 0.01 })),
  ];
const sun = (x, y, z, r, bone, n = 8) => [
  ell(r, r, r * 0.45, { p: [x, y, z], color: GILT, bone }),
  ...Array.from({ length: n }, (_, i) => {
    const a = (i / n) * PI * 2;
    return cap([x + sin(a) * r * 0.7, y + cos(a) * r * 0.7, z], [x + sin(a) * r * (i % 2 ? 1.7 : 2.3), y + cos(a) * r * (i % 2 ? 1.7 : 2.3), z - 0.02], r * 0.24, r * 0.04, { color: [0xd8922e, 0xffe6a0], bone, k: 0.01 });
  }),
]; // prettier-ignore

const parts = [
  { cell: 0.036, tris: 980, span: 2.2, center: [0, 1.4, -0.1], ao: 0.7, reach: 0.012, prims: [skirt, cavity] },
  { cell: 0.032, tris: 460, span: 1.6, center: [0, 2, 0], ao: 0.6, prims: [tier] },
  { cell: 0.03, tris: 440, span: 2.2, center: [0, 1.4, 0], ao: 0.4, prims: [panel] },
  { cell: 0.03, tris: 340, span: 2.2, center: [0, 1.4, 0], ao: 0.3, prims: [panelEdge] },
  { cell: 0.028, tris: 380, span: 2.2, center: [0, 0.9, 0], ao: 0.3, prims: [field(alongHem(0.03, 0.01, 0.034, hem, 0.5), [0, 0.2], { color: GILT, bone: B.root }), field(alongHem(0, 0.1, 0.042, TIER, 0.6), [1.4, 1.7], { color: GILT, bone: B.root })] },
  { cell: 0.024, tris: 260, span: 1.4, center: [0, 3.2, 0], prims: chest },
  { cell: 0.022, tris: 420, span: 2, center: [0, 3.65, 0], ao: 0.4, prims: shoulder },
  { cell: 0.018, tris: 900, span: 2.8, center: [0, 3.6, 0], ao: 0.3, prims: gilt },
  { cell: 0.024, tris: 420, span: 2.8, center: [0, 3.6, 0], ao: 0.4, prims: limbs },
  { cell: 0.015, tris: 660, span: 3.2, center: [0, 3.6, 0], ao: 0.5, soft: 0.02, slack: 0.05, prims: hand },
  // head
  { cell: 0.02, tris: 300, span: 0.9, center: [0, HY, 0], prims: hairCap },
  { cell: 0.021, tris: 860, span: 1.9, center: [0, 3.6, -0.1], ao: 0.8, prims: locks },
  { cell: 0.016, tris: 300, span: 1, center: [0, HY + 0.3, 0.1], ao: 0.2, prims: crown },
  { cell: 0.012, tris: 460, span: 0.7, center: [0, HY, 0.15], ao: 0.25, prims: mask },
  { cell: 0.012, tris: 340, span: 0.7, center: [0, HY, 0.15], ao: 0.2, prims: visor },
]; // prettier-ignore

// gold laid by hand: the breastplate's scrollwork, rings on her fingers, and what runs in the cracks
function goldwork() {
  const W = new Raw(),
    way = (prims, pts, w, col, bone) => W.paint(prims, pts.map(([x, y], i) => [x, y, i && i < pts.length - 1 ? w : w * 0.35]), col, bone, 1, 0.007),
    MEND = 0xf0a838;
  const front = [...plate, chest[2]];
  way(front, [[0, 3.74], [0, 3.6], [0, 3.4], [0, 3.2], [0, 2.95]], 0.045, 0x5a3a14, B.chest); // prettier-ignore
  way(front, [[0, 3.7], [0, 3.5], [0, 3.3], [0, 3.1]], 0.02, 0xf2c468, B.chest); // prettier-ignore
  for (const s of [1, -1]) {
    for (const [w, ...p] of [
      [0.022, [0.0, 3.58], [0.07, 3.61], [0.15, 3.66], [0.24, 3.62], [0.26, 3.55], [0.2, 3.54]],
      [0.022, [0.0, 3.3], [0.1, 3.27], [0.21, 3.3], [0.29, 3.37], [0.33, 3.45]],
      [0.016, [0.03, 3.22], [0.12, 3.17], [0.2, 3.2], [0.19, 3.25], [0.14, 3.24]],
      [0.016, [0.04, 3.47], [0.12, 3.5], [0.14, 3.44], [0.08, 3.41]],
    ])
      way(front, p.map(([x, y]) => [x * s, y]), w, 0xe0a63e, B.chest);
    way(front, [[0.2, 3.56], [0.23, 3.48], [0.19, 3.42], [0.24, 3.34]].map(([x, y]) => [x * s, y]), 0.009, MEND, B.chest); // prettier-ignore
    const k = s > 0 ? 0 : 1;
    for (const [b, ...p] of [
      [B.upper, [0.5, 3.74], [0.58, 3.68], [0.56, 3.6], [0.66, 3.55], [0.7, 3.46]],
      [B.upper, [0.58, 3.68], [0.68, 3.72], [0.74, 3.8]],
      [B.fore, [1.54, 3.7], [1.62, 3.62], [1.72, 3.65], [1.8, 3.59], [1.94, 3.63]],
      [B.fore, [1.62, 3.62], [1.66, 3.54]],
    ])
      way(b === B.upper ? shoulder.slice(0, 2) : limbs, p.map(([x, y]) => [x * s, y]), 0.013, MEND, b[k]);
    // rings, two to a finger
    for (const [z, l] of [[-0.115, 0.4], [-0.04, 0.54], [0.038, 0.56], [0.112, 0.46]]) // prettier-ignore
      for (const [q, r] of [[0.28, 0.05], [0.6, 0.043]]) {
        const c = [2.44 + l * (q * 0.98), 3.628, z * (1.12 + q * 0.45)];
        W.tube(Array.from({ length: 7 }, (_, i) => [s * c[0], c[1] + r * cos((i / 7) * PI * 2), c[2] + r * sin((i / 7) * PI * 2)]), 0.013, 3, () => [0.75, 0.42, 0.08], B.finger[k], true);
      } // prettier-ignore
    // a torn black ribbon from each elbow
    W.leaf({
      n: 5, m: 2, back: 2, th: 0,
      P: (u, v) => [s * (1.28 + v * 0.1 * (1 - u * 0.3) + 0.16 * u), 3.55 - 0.85 * u + (u > 0.9 ? 0.12 * abs(v) : 0), -0.06 - 0.12 * u + 0.05 * sin(u * 7)],
      front: (u, v) => (abs(v) === 1 ? [0.4, 0.22, 0.05] : [0.03, 0.024, 0.02]),
      bone: B.fore[k],
    }); // prettier-ignore
  }
  return W;
}

// small things that read better without an outline of their own
const trim = [
  { cell: 0.022, tris: 300, span: 1, center: [0, 3, 0.2], ao: 0.3, prims: [tor(0.37, 0.05, { p: [0, 2.72, 0], color: GOLD, bone: B.root }), ...sun(0, 2.7, 0.4, 0.13, B.root), ...sun(0, 3.45, 0.37, 0.12, B.chest)] },
  { cell: 0.022, tris: 60, span: 0.8, center: [0, 4.2, 0], prims: [cap([0, 3.85, -0.02], [0, 4.45, 0], 0.13, 0.11, { color: NIGHT, bone: B.head })] },
  { cell: 0.0075, tris: 60, span: 0.5, center: [0, HY, 0.2], ao: 0, prims: lips },
  { cell: 0.0065, tris: 320, span: 0.6, center: [0, HY, 0.2], ao: 0, prims: [...tears, ...chased] },
  goldwork(),
]; // prettier-ignore

/* ---------- wings: every feather is its own thin, ridged blade ---------- */
const lin = (h) => [16, 8, 0].map((s) => (((h >> s) & 255) / 255) ** 2.2);
function feather(M, o) {
  // from (x, y, z) towards angle a (0 = straight out, negative = down)
  const { x, y, z, a, len, wide, bow = 0.05, cols, bones, rows = 3, thick = 0.035, s } = o,
    base = M.p.length / 3,
    c = cols.map(lin),
    [ca, sa] = [cos(a), sin(a)],
    U = rows > 3 ? [0, 0.28, 0.58, 0.86] : [0, 0.42, 0.82],
    put = (u, v, h, n) => {
      const L = u * len,
        side = v + u * u * 0.09 * len, // sweeps back a touch
        X = x + ca * L + sa * side,
        Y = y + sa * L - ca * side,
        k = u < 0.55 ? u / 0.55 : (u - 0.55) / 0.45,
        [p, q] = u < 0.55 ? [c[0], c[1]] : [c[1], c[2]];
      M.p.push(X * s + 0, Y, z + h - bow * u * u);
      const nx = sa * n[0] + ca * n[2],
        ny = -ca * n[0] + sa * n[2],
        l = hypot(nx, ny, n[1]);
      M.n.push((nx * s) / l, ny / l, n[1] / l);
      const shade = v === 0 ? 1 : 0.93;
      M.c.push(...[0, 1, 2].map((i) => mix(p[i], q[i], k) * shade));
      const [b0, b1, w] = bones;
      M.j.push(b0, b1, 0, 0);
      M.w.push(1 - w, w, 0, 0);
    };
  for (const u of U) {
    const W = wide * (0.42 + 0.58 * sin(min(1, u / 0.7) * PI * 0.5)) * (u > 0.7 ? 0.86 : 1);
    put(u, -W, 0, [-0.62, 0.78, 0]);
    put(u, 0, thick, [0, 1, 0.1]);
    put(u, W, 0, [0.62, 0.78, 0]);
    put(u, -W, 0, [-0.9, -0.43, 0]); // the back has its own edges, so the outline stays behind the feather
    put(u, W, 0, [0.9, -0.43, 0]);
  }
  put(1, 0, 0, [0, 0.8, 0.6]);
  put(1, 0, 0, [0, -0.43, 0.9]);
  const n = U.length,
    tri = (i, j, k) => (s > 0 ? M.i.push(base + i, base + j, base + k) : M.i.push(base + i, base + k, base + j));
  for (let r = 0; r < n - 1; r++) {
    const q = r * 5;
    tri(q, q + 1, q + 6);
    tri(q, q + 6, q + 5);
    tri(q + 1, q + 2, q + 7);
    tri(q + 1, q + 7, q + 6); // prettier-ignore
    tri(q + 3, q + 9, q + 4);
    tri(q + 3, q + 8, q + 9); // prettier-ignore
  }
  const q = (n - 1) * 5;
  tri(q, q + 1, q + 5);
  tri(q + 1, q + 2, q + 5);
  tri(q + 3, q + 6, q + 4); // prettier-ignore
}
const PRIME = [0x14100d, 0x2b231d, 0x6e4a18],
  SECOND = [0x0f0c0a, 0x241d18, 0x8a5f20],
  COVER = [0x17120f, 0x3a3028, 0x57401f],
  SMALL = [0x4a3010, 0x9a6c22, 0xe0ac4a];
function wing(M, k, { at, size, prim, sec, cov, small }) {
  for (const side of [0, 1]) {
    const s = side ? -1 : 1,
      z0 = at[2],
      E = [1.15 * size, 0.42 * size],
      W = [2.0 * size, 0.5 * size],
      along = (t) => (t < 0.5 ? [E[0] * t * 2, E[1] * t * 2] : [mix(E[0], W[0], t * 2 - 1), mix(E[1], W[1], t * 2 - 1)]),
      one = (t, z, a, len, wide, cols, rows) => {
        const [x, y] = along(t);
        feather(M, { x: at[0] + x, y: at[1] + y, z: z0 + z, a, len: len * size, wide: wide * size, cols, rows, s, bow: 0.12 * len * size, thick: 0.03 * size + 0.008, bones: [B.wing[k][side], B.tip[k][side], smooth(0.34, 0.66, t)] });
      }; // prettier-ignore
    for (let i = 0; i < sec; i++) {
      const u = i / (sec - 1);
      one(mix(0.08, 0.84, u), -0.02 - i * 0.017, mix(-1.72, -1.12, u), mix(0.95, 1.5, u), 0.165, SECOND, 3);
    }
    for (let i = 0; i < prim; i++) {
      const u = i / (prim - 1);
      one(mix(0.86, 1, u), -0.03 - (sec + i) * 0.017, mix(-0.98, 0.3, u), mix(1.62, 1.95, sin(u * 2.4)), 0.17, PRIME, 4);
    }
    for (let i = 0; i < cov; i++) {
      const u = i / (cov - 1);
      one(mix(0.05, 1, u), 0.03 - i * 0.004, mix(-1.75, 0.12, u ** 1.7), mix(0.55, 0.85, u), 0.135, COVER, 3);
    }
    for (let i = 0; i < small; i++) {
      const u = i / (small - 1);
      one(mix(0.03, 0.99, u), 0.075 - i * 0.003, mix(-1.5, 0.2, u ** 1.5) + 0.12, mix(0.3, 0.42, u), 0.115, SMALL, 3);
    }
  }
}
const body = build(parts);
const nBody = body.i.length / 3;
wing(body, 0, { at: [0.2, 2.75, -0.42], size: 0.92, prim: 5, sec: 7, cov: 7, small: 7 });
wing(body, 1, { at: [0.22, 3.4, -0.46], size: 1.22, prim: 7, sec: 8, cov: 10, small: 10 });
wing(body, 2, { at: [0.18, 3.8, -0.4], size: 0.88, prim: 5, sec: 6, cov: 7, small: 7 });
console.log('body', nBody, 'wings', body.i.length / 3 - nBody);
// the skirt trails behind the hips
const small = build(trim);
for (let i = 0; i < body.j.length; i += 4)
  if (body.j[i] === B.root && body.w[i] > 0.99) {
    const w = smooth(2.1, 0.2, body.p[(i / 4) * 3 + 1]) * 0.9;
    body.j[i + 1] = B.hem;
    body.w[i] = 1 - w;
    body.w[i + 1] = w;
  }
sculpt('boss', { body, trim: small }, { skinned: true });
