// Aurelienne: cracked porcelain mended with gold, black feathers dipped in it, after concept-art/mobs/turnarounds/turnaround_06. One
// skinned body with her legs, skirts, plate, arms, hair, mask and six wings; her wheel on its own. Arms are modelled straight out to
// the sides; js/bossmodel.js poses them.
//   node tools/boss.mjs
import { sculpt, build, ell, cap, cyl, field, place, solid, sphere } from './sculpt.mjs';
import { Raw, add, chain, engraved, mix as blend, shade, ss, sub, unit } from './raw.mjs';
import { cut, grow, hem as rim, wrap } from './armour.mjs';

const { hypot, max, min, abs, sin, cos, atan2, sqrt, PI } = Math,
  TAU = PI * 2,
  SIDES = [1, -1];
const mix = (a, b, t) => a + (b - a) * t,
  sat = (v) => max(0, min(1, v)),
  smooth = (a, b, v) => ((v = sat((v - a) / (b - a))), v * v * (3 - 2 * v));

// bones, in the order js/bossmodel.js builds them; pairs are [her left, her right]
const B = {
  root: 0, hem: 1, chest: 2, head: 3, hair: 4, mask: [5, 6], upper: [7, 8], fore: [9, 10], hand: [11, 12], finger: [13, 14], nail: [29, 30], robe: [15, 16],
  wing: [[17, 18], [19, 20], [21, 22]], tip: [[23, 24], [25, 26], [27, 28]],
}; // prettier-ignore

/* ---------- what she is made of ---------- */
// js/filigree.js, mended(): a web of gold in the upper half, a leaf in its usual place. Folded back on itself wherever it runs out
const fold = (t) => ((t = abs(t % 2)), t > 1 ? 2 - t : t),
  web = (f) => (x, y, z) => {
    const [u, v] = f(x, y, z);
    return [0.01 + 0.98 * fold(u), 0.51 + 0.48 * fold(v)];
  },
  leafy = (f) => (x, y, z) => engraved(...f(x, y, z)),
  limb = (a, l, k = 0.45) => [(abs(atan2(sin(a - 0.8), cos(a - 0.8))) / PI) * k, l / 0.72];
const PORC = [0xbdb3a6, 0xfaf5ec],
  round = web((x, y, z) => [atan2(x, z) / PI + 0.35, y / 0.72]),
  SKIN = { color: PORC, uv: round },
  metal = (a, b) => ({ color: [a, b], metal: 1 }),
  GILT = metal(0x7a5320, 0xc4913e),
  BLACK = metal(0x1a1614, 0x4b423a),
  NIGHT = [0x0f0c0b, 0x3a322c],
  GOLD = [0x7d5520, 0xd9a548],
  gold = (u, q) => blend(...GOLD, 0.5 + 0.5 * (q?.[1] ?? 0));
const mir = (o) => ({ mirror: true, ...o });
const raw = (R) => ({ mesh: R.mesh, line: R.line });

/* ---------- the body ---------- */
const torso = [
    ell(0.35, 0.3, 0.27, { p: [0, 2.56, 0], ...SKIN }),
    cap([0, 2.72, 0.0], [0, 3.1, 0.01], 0.245, 0.25, { ...SKIN, k: 0.16 }),
    ell(0.325, 0.36, 0.235, { p: [0, 3.36, -0.01], ...SKIN, k: 0.14 }),
    ell(0.165, 0.16, 0.14, { p: [0.15, 3.43, 0.17], ...mir(SKIN), k: 0.05 }),
    cap([0.08, 3.68, -0.02], [0.4, 3.62, -0.01], 0.115, 0.105, { ...mir(SKIN), k: 0.1 }),
    cap([0, 3.66, -0.02], [0, 4.16, 0.0], 0.125, 0.098, { ...SKIN, k: 0.09 }),
    ell(0.022, 0.03, 0.03, { p: [0, 2.78, 0.262], sub: true, k: 0.02 }),
    cap([0, 2.86, 0.285], [0, 3.12, 0.29], 0.01, 0.012, { sub: true, k: 0.06 }),
  ],
  D = solid(torso),
  bodySkin = (x, y) => {
    if (y > 3.7) return { [B.chest]: 1 - smooth(3.78, 4.02, y), [B.head]: smooth(3.78, 4.02, y) };
    return { [B.root]: 1 - smooth(2.6, 3.0, y), [B.chest]: smooth(2.6, 3.0, y) };
  };
// black bands with gold in them: round the throat and over the breastbone, and under the breasts, to a point
const collar = (x, y, z) => max(z > 0 ? 3.63 + 0.75 * max(0, abs(x) - 0.02) ** 1.1 - 0.12 * max(0, 1 - abs(x) / 0.12) - y : 3.72 - y, y - 3.9, abs(x) - 0.3),
  bodice = (x, y, z) => max(3.02 - 0.17 * max(0, 1 - abs(x) / 0.16) + (z < 0 ? 0.0 : 0) - y, y - 3.29 - 0.2 * max(0, 1 - abs(x) / 0.075) - (z < 0 ? 0.18 : 0)),
  girdle = (x, y, z) => max(2.5 - 0.27 * max(0, 1 - abs(x) / 0.2) * (z > 0 ? 1 : 0.4) + 0.12 * abs(x) - y, y - 2.72 - 0.12 * abs(x)),
  band = (g, by) => cut(grow(D, by), g, { ...BLACK, uv: leafy((x, y, z) => [fold(atan2(x, z) * 1.6 + 0.5), fold((y - 2.45) * 3)]) }, [2.2, 4.1]),
  edging = (g, by, w = 0.018) => cut(grow(D, by), (x, y, z) => abs(g(x, y, z) + w) - w, GILT, [2.2, 4.1]);
const chest = [
  { cell: 0.02, tris: 2200, span: 1.1, center: [0, 3.2, 0], ao: 0.6, skin: bodySkin, prims: torso },
  { cell: 0.016, tris: 1000, span: 1, center: [0, 3.2, 0], ao: 0.3, skin: bodySkin, prims: [band(collar, 0.022), band(bodice, 0.024), band(girdle, 0.03)] },
  { cell: 0.013, tris: 820, span: 1, center: [0, 3.2, 0], ao: 0.2, line: false, skin: bodySkin, prims: [edging(collar, 0.034), edging(bodice, 0.037), edging(girdle, 0.044)] },
];
/* ---------- hips: porcelain in tiers, each rimmed with gold ---------- */
const tassets = [],
  hipAt = { o: [0, 2.62, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
for (const s of SIDES)
  for (const [a, w, l, r1, r0, up] of [
    [0.78, 0.2, 0.52, 0.37, 0.5, 0.04],
    [1.5, 0.26, 0.86, 0.4, 0.62, -0.02],
    [1.42, 0.24, 0.52, 0.43, 0.56, 0.06],
    [2.32, 0.24, 0.6, 0.38, 0.54, 0.02],
  ]) {
    const d = { a0: s * a, w, y1: up, y0: up - l, r1, r0, th: 0.018, point: 0.16, tip: 0.42, squash: 0.84 };
    tassets.push(
      { cell: 0.024, tris: 130, span: 1.1, center: [0, 2.2, 0], ao: 0.4, prims: place(hipAt, [wrap(d, { color: PORC, bone: B.root, uv: web((x, y, z) => [(atan2(x, z) - s * a) * 0.5 + 0.4 + s * 0.2, (y + 3) / 0.72]) })]) },
      { cell: 0.0165, tris: 120, span: 1.1, center: [0, 2.2, 0], ao: 0.1, line: false, prims: place(hipAt, [rim(d, { ...GILT, bone: B.root }, 0.034)]) },
    );
  }
/* ---------- legs ---------- */
const LX = 0.205,
  legUV = web((x, y, z) => limb(atan2(x - LX, z), y)),
  WHITE = mir({ color: PORC, uv: legUV, bone: B.root }),
  goldL = mir({ ...GILT, bone: B.root }),
  darkL = mir({ ...BLACK, bone: B.root, uv: leafy((x, y) => [fold((x - LX) * 2.6 + 0.5), fold((y - 1.1) * 2.6)]) }),
  FT = { o: [LX, 0.3, 0.0], x: [1, 0, 0], y: [0, cos(0.62), sin(0.62)], z: [0, -sin(0.62), cos(0.62)] }, // toes down: she has not stood for years
  ankleRing = (y, r, h) => cyl(r, r, h, 0.008, { p: [LX, y, 0.0], ...goldL });
const thigh = solid([cap([LX - 0.02, 2.42, 0], [LX, 1.36, 0.02], 0.205, 0.128), ell(0.13, 0.4, 0.12, { p: [LX, 2.0, 0.06], k: 0.08 })]),
  kneeD = ell(0.15, 0.17, 0.12, { p: [LX, 1.33, 0.075] }).dist;
const legs = [
  { cell: 0.022, tris: 1100, span: 1.5, center: [0, 1.4, 0], ao: 0.5, prims: [
    cap([LX - 0.02, 2.42, 0], [LX, 1.36, 0.02], 0.205, 0.128, WHITE),
    ell(0.13, 0.4, 0.12, { p: [LX, 2.0, 0.06], ...WHITE, k: 0.08 }),
    cap([LX, 1.34, 0.01], [LX, 0.36, -0.015], 0.118, 0.066, { ...WHITE, k: 0.03 }),
    ell(0.115, 0.27, 0.115, { p: [LX, 0.98, -0.045], ...WHITE, k: 0.07 }),
  ] },
  // knees: black, a gold rim, a white stone in the middle
  { cell: 0.018, tris: 420, span: 0.8, center: [0, 1.3, 0.05], ao: 0.3, prims: [
    cut(grow(thigh, 0.02), (x, y) => max(1.4 - y, y - 1.58 - 0.55 * max(0, 0.13 - abs(x - LX))), darkL, [1.38, 1.7]),
    cut(kneeD, (x, y) => abs(x - LX) / 0.14 + abs(y - 1.33) / 0.24 - 1, { ...WHITE }, [1.1, 1.55]),
    cut(grow(solid([cap([LX, 1.34, 0.01], [LX, 0.36, -0.015], 0.118, 0.066), ell(0.115, 0.27, 0.115, { p: [LX, 0.98, -0.045], k: 0.07 })]), 0.02), (x, y) => max(1.06 - 0.6 * max(0, 0.1 - abs(x - LX)) - y, y - 1.24), darkL, [0.95, 1.25]),
  ] },
  { cell: 0.0135, tris: 560, span: 1.5, center: [0, 1.0, 0], ao: 0.1, line: false, prims: [
    cut(grow(kneeD, 0.014), (x, y, z) => max(abs(abs(x - LX) / 0.14 + abs(y - 1.33) / 0.24 - 0.98) * 0.12 - 0.016, 0.02 - z), goldL, [1.05, 1.6]),
    cut(grow(thigh, 0.032), (x, y) => abs(y - 1.57 - 0.55 * max(0, 0.13 - abs(x - LX))) - 0.018, goldL, [1.5, 1.7]),
    cut(grow(thigh, 0.032), (x, y) => abs(y - 1.41) - 0.014, goldL, [1.38, 1.44]),
    ankleRing(1.05, 0.142, 0.03), ankleRing(0.44, 0.092, 0.045), ankleRing(0.34, 0.098, 0.035),
  ] },
  { cell: 0.0185, tris: 340, span: 0.7, center: [0, 0.2, 0.1], ao: 0.3, prims: place(FT, [
    cap([0, 0.06, -0.02], [0, -0.03, -0.03], 0.082, 0.074, mir({ color: PORC, bone: B.root })),
    cap([0, -0.03, 0.02], [0, -0.055, 0.2], 0.076, 0.062, mir({ color: PORC, bone: B.root, k: 0.04, disp: (x, y, z) => (z > 0.03 ? 0.01 * abs(((z * 13) % 1) - 0.5) : 0) })),
    cap([0, -0.055, 0.2], [0, -0.075, 0.4], 0.062, 0.012, mir({ ...GILT, bone: B.root, k: 0.02 })),
  ]) },
];
/* ---------- arms ---------- */
const S = [0.44, 3.62, 0],
  armUV = web((x, y, z) => limb(atan2(z, y - 3.62), x)),
  arm = (o) => mir(o),
  AW = (bone, o) => arm({ color: PORC, uv: armUV, bone, ...o }),
  hoop = (x, r, w, bone, tilt = 0) => cut(field((X, y, z) => abs(hypot(y - 3.62, z) - r) - w * 0.6, [3, 4]).dist, (X) => abs(X - x + tilt * 0) - w, arm({ ...GILT, bone }), [3.3, 3.95]);
// a shoulder in three lames, each rounder than the one under it: a dome, and two rings below it. [where it ends, radius, where it begins, bone]
const cup = (x1, r, x0) => (x, y, z) =>
    max(
      x0 ? (hypot((y - 3.63) / 1.05, z) - r - 0.16 * (x0 + 0.1 - x)) * 0.85 : (hypot((x - 0.58) / 0.285, (y - 3.61) / (r * 1.12), (z + 0.005) / r) - 1) * r * 0.85,
      (x0 || 0.3) - x,
      x - x1 - 0.05 * max(0, 1 - abs(z) / 0.09),
      3.5 - y - 0.5 * (x - 0.3),
    ),
  LAMES = [
    [0.74, 0.226, 0, B.upper],
    [0.87, 0.186, 0.66, B.upper],
  ];
const shoulders = [
  ...LAMES.map(([b, r0, a, bone]) => ({ cell: 0.022, tris: a ? 300 : 620, span: 1.3, center: [0, 3.65, 0], ao: 0.4, prims: [field(cup(b, r0, a), [3.4, 3.95], AW(bone, { uv: web((x, y, z) => [atan2(z, y - 3.5) * 0.35 + 0.5, x / 0.72 + 0.3]) }))] })),
  { cell: 0.0135, tris: 700, span: 1.3, center: [0, 3.65, 0], ao: 0.1, line: false, prims: LAMES.map(([b, r0, a, bone]) => cut(grow(cup(b, r0, a), 0.012), (x, y, z) => abs(x - b + 0.016 - 0.05 * max(0, 1 - abs(z) / 0.09)) - 0.019, arm({ ...GILT, bone }), [3.3, 3.95])) },
];
const arms = [
  { cell: 0.02, tris: 1000, span: 2.4, center: [0, 3.6, 0], ao: 0.5, prims: [
    cap(S, [1.22, 3.62, 0], 0.165, 0.112, AW(B.upper)),
    cap([1.34, 3.62, 0], [2.1, 3.62, 0], 0.112, 0.056, AW(B.fore, { k: 0.01 })),
    ell(0.22, 0.112, 0.108, AW(B.fore, { p: [1.54, 3.615, 0], k: 0.06 })),
  ] },
  { cell: 0.015, tris: 700, span: 2.4, center: [0, 3.6, 0], ao: 0.3, prims: [
    // elbow, bracer, cuff
    sphere(0.142, arm({ p: [1.29, 3.62, 0], ...BLACK, bone: B.fore, uv: leafy((x, y, z) => [fold(z * 3 + 0.5), fold((x - 1.15) * 3.4)]) })),
    field((x, y, z) => max(hypot(y - 3.62, z) - mix(0.118, 0.078, (x - 1.76) / 0.28), abs(x - 1.9) - 0.13), [3.4, 3.8], arm({ ...BLACK, bone: B.fore, uv: leafy((x, y, z) => [fold(atan2(z, y - 3.62) * 0.8), (x - 1.76) / 0.24]) })),
  ] },
  { cell: 0.0115, tris: 900, span: 2.6, center: [0, 3.6, 0], ao: 0.1, line: false, prims: [hoop(1.17, 0.13, 0.02, B.upper), hoop(1.41, 0.142, 0.02, B.fore), hoop(1.77, 0.122, 0.015, B.fore), hoop(2.035, 0.084, 0.015, B.fore)] },
];
// Hands of a porcelain doll: a palm, four fingers in three pieces with a gold joint between each, and a thumb. At rest they are a
// little bent, the smallest most. The palm looks down (-y) and the thumb lies towards +z.
const WR = 2.12,
  // where each finger leaves the palm (z), how far out, how it splays, how long it is, how thick, how bent
  FINGERS = [
    [0.066, 0.232, 0.13, 0.235, 0.0265, 0.1],
    [0.022, 0.246, 0.035, 0.262, 0.0275, 0.12],
    [-0.022, 0.238, -0.06, 0.243, 0.026, 0.17],
    [-0.063, 0.215, -0.17, 0.192, 0.0225, 0.23],
  ].map(([z, x, splay, l, r, bend]) => {
    const P = [[WR + x, 3.62, z]];
    let a = bend * 0.4;
    for (const k of [0.44, 0.31, 0.25]) {
      const q = P[P.length - 1];
      P.push([q[0] + cos(a) * cos(splay) * l * k, q[1] - sin(a) * l * k, q[2] + cos(a) * sin(splay) * l * k]);
      a += bend;
    }
    return { P, r };
  }),
  THUMB = { P: [[WR + 0.04, 3.612, 0.035], [WR + 0.12, 3.596, 0.095], [WR + 0.205, 3.584, 0.142], [WR + 0.275, 3.578, 0.165]], r: 0.029 }; // prettier-ignore
const HW = (bone, o) => AW(bone, { color: [0xd8cec2, 0xfaf5ec], ...o });
// the wrist is a ball in a socket: two pieces, so that nothing creases when it bends
const wrist = [cap([2.0, 3.62, 0], [WR - 0.02, 3.62, 0], 0.056, 0.049, HW(B.fore))];
const hand = [
  sphere(0.049, HW(B.hand, { p: [WR, 3.62, 0] })),
  ell(0.1, 0.034, 0.07, { p: [WR + 0.09, 3.62, 0], ...HW(B.hand), k: 0.05 }),
  ...FINGERS.map(({ P, r }) => cap([WR + 0.07, 3.62, P[0][2] * 0.62], P[0], 0.03, r * 1.08, HW(B.hand, { k: 0.028 }))),
  // the balls of the thumb and of the hand, and the hollow between them
  ell(0.075, 0.03, 0.036, { p: [WR + 0.09, 3.6, 0.052], r: [0, -0.5, 0], ...HW(B.hand), k: 0.03 }),
  ell(0.075, 0.026, 0.03, { p: [WR + 0.1, 3.602, -0.045], ...HW(B.hand), k: 0.03 }),
  ell(0.05, 0.012, 0.026, { p: [WR + 0.14, 3.572, 0.004], sub: true, k: 0.008, mirror: true }),
  ...FINGERS.flatMap(({ P, r }) => [
    cap(P[0], P[1], r, r * 0.88, HW(B.finger, { k: 0.008 })),
    cap(P[1], P[2], r * 0.9, r * 0.78, HW(B.nail, { k: 0.004 })),
    cap(P[2], P[3], r * 0.79, r * 0.56, HW(B.nail, { k: 0.004 })),
  ]),
  cap(THUMB.P[0], THUMB.P[1], 0.034, 0.031, HW(B.hand, { k: 0.03 })),
  cap(THUMB.P[1], THUMB.P[2], 0.029, 0.026, HW(B.hand, { k: 0.01 })),
  cap(THUMB.P[2], THUMB.P[3], 0.0255, 0.016, HW(B.hand, { k: 0.004 })),
];

/* ---------- head ---------- */
// Sculpted at a size that is easy to work at, about HY, and then set on her neck smaller: seat() puts it there
const HY = 4.64,
  HEADS = 0.76,
  seat = (m) => {
    for (let i = 0; i < m.p.length; i += 3) {
      m.p[i] *= HEADS;
      m.p[i + 1] = 3.93 + (m.p[i + 1] - 4.17) * HEADS;
      m.p[i + 2] *= HEADS;
    }
    return m;
  };
const M = (o = {}) => ({ color: [0xe9dfd4, 0xfffaf4], bone: B.mask, mirror: true, ...o }),
  LIP = 0xa8705c;
const skull = [
    ell(0.305, 0.36, 0.36, { p: [0, HY + 0.12, -0.03], ...M() }),
    ell(0.25, 0.36, 0.29, { p: [0, HY - 0.05, 0.06], ...M({ k: 0.08 }) }),
    ell(0.168, 0.2, 0.2, { p: [0, HY - 0.25, 0.11], ...M({ k: 0.1 }) }),
    ell(0.07, 0.055, 0.055, { p: [0, HY - 0.4, 0.25], ...M({ k: 0.08 }) }),
    ell(0.07, 0.06, 0.05, { p: [0.145, HY - 0.1, 0.255], ...M({ k: 0.07 }) }),
  ],
  skullD = solid(skull),
  nose = [
    cap([0, HY + 0.06, 0.325], [0, HY - 0.125, 0.388], 0.018, 0.026, M({ k: 0.045 })),
    ell(0.02, 0.017, 0.022, { p: [0.026, HY - 0.138, 0.362], ...M({ k: 0.018 }) }),
  ],
  // full lips, a little parted from the skin around them, the corners just turned up
  lips = [
    cap([0.012, HY - 0.222, 0.349], [0.066, HY - 0.232, 0.316], 0.0145, 0.005, M({ color: LIP, k: 0.006 })),
    cap([0, HY - 0.254, 0.34], [0.052, HY - 0.242, 0.316], 0.018, 0.006, M({ color: 0xb67c66, k: 0.003 })),
  ],
  face = solid([...skull, ...nose]),
  // hollow, so that nothing but darkness is behind it once it breaks
  HOLLOW = field((x, y, z) => skullD(x, y, z) + 0.035, [0, 1], { sub: true }),
  FRONT = field((x, y, z) => z - 0.02, [0, 1], { sub: true });
const mask = [...skull, ...nose, ...lips, field((x, y) => HY + 0.16 - y, [0, 1], { sub: true }), HOLLOW, FRONT];
// The visor: gold leaf beaten over the eyes, which are shut, with nothing to see through
const low = (x) => HY - 0.062 - 0.02 * max(0, 1 - abs(x) / 0.07) + 0.025 * smooth(0.08, 0.28, abs(x)),
  CROWN = HY + 0.23,
  eyes = [ell(0.082, 0.05, 0.036, { p: [0.12, HY + 0.035, 0.31], r: [0, 0.36, 0], mirror: true })],
  brows = [cap([0.035, HY + 0.115, 0.342], [0.2, HY + 0.12, 0.265], 0.014, 0.008, { mirror: true })],
  beaten = solid([field((x, y, z) => face(x, y, z) - 0.02), ...eyes.map((q) => ({ ...q, k: 0.03 })), ...brows.map((q) => ({ ...q, k: 0.03 }))]),
  RICH = metal(0x8a5c22, 0xd2a04a),
  visor = [field((x, y, z) => max(beaten(x, y, z), low(x) - y, y - CROWN - 0.02), [HY - 0.1, HY + 0.3], { ...RICH, bone: B.mask, uv: leafy((x, y) => [0.04 + abs(x) / 0.33, y < HY + 0.13 ? 0 : (y - HY - 0.12) / 0.14]) }), HOLLOW, FRONT],
  visorRim = [field((x, y, z) => max(beaten(x, y, z) - 0.011, abs(y - low(x) - 0.012) - 0.011), [HY - 0.1, HY + 0.4], { ...metal(0xa87a34, 0xe8bc68), bone: B.mask }), HOLLOW, FRONT];
// a crown stands on it: one tall point over the brow, two lower to each side, and a plain band round behind
const peak = (a, at, w, h) => h * max(0, 1 - abs(a - at) / w) ** 1.25,
  rise = (a) => 0.04 + peak(a, 0, 0.36, 0.25) + peak(a, 0.52, 0.2, 0.075) + peak(a, 0.9, 0.2, 0.045),
  crownD = (lift = 0) => (x, y, z) => {
    const r = hypot(x / 0.322, (z + 0.03) / 0.372),
      up = max(0, y - CROWN),
      a = abs(atan2(x, z + 0.03));
    return max((abs(r - 1 - up * 0.12) * 0.33 - 0.013 - lift) * 0.95, (y - CROWN - rise(a)) * 0.55, CROWN - 0.055 - y);
  },
  crownUV = leafy((x, y, z) => [fold(atan2(x, z + 0.03) * 1.9), (y - CROWN + 0.05) / 0.3]),
  crownRim = (x, y, z) => {
    const a = abs(atan2(x, z + 0.03));
    return max(crownD(0.008)(x, y, z), min(abs(y - CROWN + 0.042) - 0.012, abs(y - CROWN - 0.012) - 0.007, abs((y - CROWN - rise(a) + 0.016) * 0.55) - 0.01));
  },
  BACK = field((x, y, z) => 0.02 - z, [0, 1], { sub: true }),
  FORE = field((x, y, z) => z - 0.02, [0, 1], { sub: true }),
  SPAN = [CROWN - 0.06, CROWN + 0.3];
const helm = [
  field(crownD(), SPAN, { ...RICH, bone: B.head, uv: crownUV }),
  BACK,
  cyl(0.06, 0.06, 0.045, 0.01, { p: [0.318, HY + 0.1, 0.03], r: [0, 0, PI / 2], ...RICH, bone: B.head, mirror: true }),
];
const HAIR = [0x0d0a09, 0x2b2421],
  strands = (x, y, z) => 0.006 * sin(atan2(x, z + 0.1) * 34 + 2 * sin(y * 5)),
  // what is over her brow goes with the mask, the rest stays
  hairD = (x, y, z) => hypot(x / 0.325, (y - HY - 0.12) / 0.4, (z + 0.04) / 0.385) * 0.35 - 0.35 - strands(x, y, z);
const hairCap = [field(hairD, [HY - 0.3, HY + 0.5], { color: HAIR, bone: B.head }), ell(0.29, 0.42, 0.34, { p: [0, HY - 0.02, 0.1], sub: true }), FORE],
  brow = [field(hairD, [HY - 0.3, HY + 0.5], { color: HAIR, bone: B.mask }), field((x, y) => y - HY - 0.18, [0, 1], { sub: true }), HOLLOW, FRONT];
// The mask is made whole and then parted down the middle, triangle by triangle: until it breaks there is no seam to see
function cleave(m) {
  const o = { p: [], n: [], c: [], m: [], j: [], w: [], i: [] },
    at = new Map(),
    get = (v) => ({ p: m.p.slice(v * 3, v * 3 + 3), n: m.n.slice(v * 3, v * 3 + 3), c: m.c.slice(v * 3, v * 3 + 3), m: m.m.slice(v * 3, v * 3 + 3), id: 'v' + v }),
    put = (q, side) => {
      const id = q.id + side;
      if (at.has(id)) return at.get(id);
      for (const k of 'pncm') o[k].push(...q[k]);
      o.j.push(B.mask[side], 0, 0, 0);
      o.w.push(1, 0, 0, 0);
      at.set(id, at.size);
      return at.size - 1;
    };
  for (let t = 0; t < m.i.length; t += 3) {
    const ids = m.i.slice(t, t + 3),
      T = ids.map(get);
    for (const side of [0, 1]) {
      const s = side ? -1 : 1,
        poly = [];
      T.forEach((a, k) => {
        const b = T[(k + 1) % 3],
          [da, db] = [a.p[0] * s, b.p[0] * s];
        if (da >= 0) poly.push(a);
        if (da > 0 !== db > 0 && da !== 0 && db !== 0) {
          const [lo, hi] = ids[k] < ids[(k + 1) % 3] ? [a, b] : [b, a],
            f = lo.p[0] / (lo.p[0] - hi.p[0]),
            q = { id: lo.id + hi.id };
          for (const c of 'pncm') q[c] = lo[c].map((v, i) => v + (hi[c][i] - v) * f);
          q.p[0] = 0;
          poly.push(q);
        }
      });
      if (poly.length < 3 || !poly.some((q) => q.p[0] * s > 0)) continue;
      const v = poly.map((q) => put(q, side));
      for (let k = 2; k < v.length; k++) o.i.push(v[0], v[k - 1], v[k]);
    }
  }
  return o;
}

const parts = [
  ...chest,
  ...tassets,
  ...legs,
  ...shoulders,
  ...arms,
  { cell: 0.012, tris: 160, span: 2.4, center: [0, 3.6, 0], ao: 0.1, prims: wrist },
  { cell: 0.0078, tris: 2600, span: 2.75, center: [0, 3.6, 0], ao: 0.12, soft: 0.022, slack: 0.02, reach: 0.003, prims: hand },
]; // prettier-ignore
const HEAD = { span: 0.75, center: [0, HY, 0] },
  headParts = [
    { cell: 0.018, tris: 420, ...HEAD, prims: hairCap },
    { cell: 0.0125, tris: 620, ...HEAD, ao: 0.2, prims: helm },
  ],
  maskParts = [
    { cell: 0.0075, tris: 2400, ...HEAD, ao: 0.12, prims: mask },
    { cell: 0.018, tris: 260, ...HEAD, prims: brow },
    { cell: 0.0095, tris: 1700, ...HEAD, ao: 0, prims: visor },
    { cell: 0.0105, tris: 900, ...HEAD, ao: 0.2, prims: [field(crownD(), SPAN, { ...RICH, bone: B.mask, uv: crownUV }), FRONT] },
  ],
  // small things that cast no shadow anyone would miss
  rims = [
    { cell: 0.0085, tris: 420, ...HEAD, ao: 0, prims: visorRim },
    { cell: 0.0085, tris: 900, ...HEAD, ao: 0, prims: [field(crownRim, SPAN, { ...metal(0xa87a34, 0xe8bc68), bone: B.mask }), FRONT] },
  ];

/* ---------- laid by hand ---------- */
// a smooth line through points
const spline = (P, n) =>
  Array.from({ length: n + 1 }, (_, k) => {
    const q = (k / n) * (P.length - 1),
      i = min(P.length - 2, q | 0),
      f = q - i,
      g = (j) => P[max(0, min(P.length - 1, j))];
    return [0, 1, 2].map((c) => {
      const [a, b, d, e] = [g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c]];
      return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a)));
    });
  });
const hang = (y) => { const w = smooth(2.1, 0.2, y) * 0.9; return [[B.root, 1 - w], [B.hem, w]]; }; // prettier-ignore

function cloth() {
  const C = new Raw(false);
  // the skirt: from hip to hip behind her, open in front, in rags
  const A0 = 1.12,
    P = (u, v) => {
      const a = PI + v * (PI - A0),
        r = 0.35 + 0.07 * min(1, u * 3) + 0.72 * max(0, u - 0.12) ** 1.15 + (0.02 + 0.05 * u) * sin(a * 15 + 1.2 * sin(a * 3)) * min(1, u * 4),
        tear = u > 0.8 ? ((u - 0.8) / 0.2) * (0.34 * abs(sin(a * 5.5 + 0.7 * sin(a * 9))) + 0.12 * abs(sin(a * 23))) : 0;
      return [sin(a) * r, 2.66 - (2.42 - tear) * u, cos(a) * r * 0.92 - 0.2 * u * u];
    };
  C.leaf({ n: 9, m: 40, back: 18, th: 0, gap: 0.02, flip: -1, P, front: (u, v) => { const a = PI + v * (PI - A0); return shade(blend(NIGHT[1], u > 0.7 ? 0x2a211b : NIGHT[0], u), (0.72 + 0.4 * (0.5 + 0.5 * sin(a * 15 + 1.2 * sin(a * 3)))) * (u > 0.95 ? 0.5 : 1)); }, rear: () => 0x080606, bone: (u, v) => hang(P(u, v)[1]) }); // prettier-ignore
  // the two halves of the panel in front are hung like doors
  for (const s of SIDES) {
    const Q = (u, v) => {
      const x = 0.008 + (0.078 + 0.03 * u) * (v + 1),
        tear = u > 0.82 ? ((u - 0.82) / 0.18) * (0.3 * abs(sin(x * 17 + s)) + 0.1 * abs(sin(x * 41))) : 0;
      return [s * x, 2.5 - (2.2 - tear) * u, 0.3 + 0.26 * u ** 0.7 + 0.025 * sin(x * 30 + u * 3) * u - 0.35 * x * x];
    };
    C.leaf({ n: 9, m: 4, back: 3, th: 0, gap: 0.018, flip: -s, P: Q, front: (u, v) => shade(blend(NIGHT[1], 0x1d1613, u), (0.75 + 0.3 * sin(Q(u, v)[0] * s * 30)) * (u > 0.95 ? 0.5 : 1)), rear: () => 0x4a0f08, bone: B.robe[s > 0 ? 0 : 1] }); // prettier-ignore
    // long strips torn loose at the hips, streaming
    for (const [a, l, w, sd, out] of [[1.02, 2.5, 0.075, 0, 0.75], [1.35, 2.1, 0.06, 2, 1.05], [2.1, 2.3, 0.07, 4, 0.7]]) {
      const d = [s * sin(a), 0, cos(a)],
        e = [d[2], 0, -d[0]],
        T = (u, v) => {
          const r = 0.34 + 0.14 * min(1, u * 3) + 1.5 * out * max(0, u - 0.28) ** 1.4 + 0.05 * sin(u * 8 + sd) * u,
            x = 0.1 * sin(u * 6 + sd) * u + v * w * (1 - 0.35 * u) * (u > 0.93 ? 0.55 : 1);
          return [d[0] * r + e[0] * x, 2.6 - l * u + 0.28 * out * u ** 4 + 0.05 * sin(u * 10 + sd), d[2] * r + e[2] * x - 0.18 * u];
        };
      C.leaf({ n: 13, m: 2, back: 2, th: 0, gap: 0.012, flip: -1, P: T, front: (u) => shade(blend(NIGHT[1], 0x1a1310, u), 0.9 + 0.2 * sin(u * 12 + sd)), rear: () => 0x0b0807, bone: (u, v) => hang(T(u, v)[1]) }); // prettier-ignore
    }
  }
  return C;
}
function hair() {
  const H = new Raw(false),
    bn = (y) => { const k = smooth(4.5, 3.8, y); return [[B.head, 1 - k], [B.hair, k]]; }; // prettier-ignore
  // locks lie on her head from under the crown to the nape, then fall down her back. [bearing, how long, how thick, how far out, seed]
  const L = [];
  for (const s of SIDES)
    for (let i = 0; i < 12; i++) {
      const u = i / 11;
      L.push([s * mix(1.42, 3.08, u), mix(1.25, 1.95, smooth(0, 0.6, u)) + 0.2 * sin(i * 2.3 + s), 0.062 + 0.012 * sin(i * 1.7), 0, i + (s < 0 ? 0.5 : 0)]);
      if (i % 2) L.push([s * mix(1.5, 3.0, u), mix(1.0, 1.6, u) + 0.15 * sin(i * 3.1), 0.05, 0.035, i + 20 + (s < 0 ? 0.5 : 0)]);
    }
  for (const [a, l, w, out, sd] of L) {
    const y0 = HY + 0.2,
      N = 11,
      pts = spline(
        [0, 0.1, 0.22, 0.36, 0.52, 0.68, 0.84, 1].map((t) => {
          const y = y0 - l * t,
            q = max(-0.55, (y - HY - 0.12) / 0.4), // round the skull, and no further in than the nape
            r = sqrt(max(0.1, 1 - q * q)) * (1 + out) + 0.1 * t,
            sway = 0.05 * sin(t * 6.5 + sd * 1.3) * smooth(0.2, 0.7, t);
          return [sin(a) * 0.335 * r + sway, y, cos(a) * 0.385 * r - 0.04 - 0.2 * smooth(0.3, 0.75, t) + 0.03 * sin(t * 7 + sd)];
        }),
        N,
      );
    H.tube(pts, pts.map((_, i) => w * (0.7 + 0.45 * sin(PI * min(1, i / N))) * (1 - 0.9 * (i / N) ** 3.5)), 5, (u, q) => shade(blend(0x37302b, 0x120e0c, 0.3 + 0.5 * u), 0.7 + 0.5 * max(0, q[1]) + 0.35 * sin(u * 9 + sd) ** 2), (u) => bn(y0 - l * u)); // prettier-ignore
  }
  // and two thinner ones to either side of her face
  for (const s of SIDES)
    for (const [x0, l, sd] of [[0.3, 1.0, 0], [0.32, 0.75, 2]]) {
      const pts = spline([[s * x0, HY + 0.14, 0.06], [s * (x0 + 0.01), HY - 0.1, 0.08], [s * (x0 - 0.01), HY - 0.35, 0.08], [s * (x0 + 0.05), HY - 0.35 - l * 0.45, 0.14], [s * (x0 + 0.02), HY - 0.35 - l, 0.2]], 10);
      H.tube(pts, pts.map((_, i) => 0.034 * (1 - 0.85 * (i / 10) ** 2)), 5, (u, q) => blend(0x16110f, 0x3a302a, 0.35 + 0.5 * q[1] + 0.2 * sin(u * 12 + sd)), (u) => bn(HY + 0.1 - (l + 0.4) * u));
    }
  return H;
}
// gold run down in the wake of tears, and what hangs from the helm
const painter = (W) => (prims, pts, w, col, bone, m = 0) => {
  W.metal = m;
  const n = (pts.length - 1) * 4;
  // thin where it starts, a drop where it stops
  W.paint(prims, spline(pts.map(([x, y]) => [x, y, 0]), n).map(([x, y], i) => [x, y, w * (0.75 + 0.25 * sin(i * 1.1)) * (i > n - 3 ? 1.35 : 0.45 + 0.55 * min(1, i / 3)) * (i === n ? 0.3 : 1)]), col, bone, 1, 0.007); // prettier-ignore
  W.metal = 0;
};
const LIT = 0xffb23a;
function tears() {
  const W = new Raw(false),
    way = painter(W),
    FM = [field((x, y, z) => face(x, y, z) + 0.003)];
  for (const s of SIDES) {
    const k = s > 0 ? 0 : 1;
    for (const [w, ...p] of [
      [0.0075, [0.112, HY - 0.05], [0.114, HY - 0.15], [0.106, HY - 0.25], [0.098, HY - 0.33], [0.09, HY - 0.385]],
      [0.0055, [0.165, HY - 0.045], [0.168, HY - 0.13], [0.156, HY - 0.22]],
      [0.0045, [0.075, HY - 0.06], [0.078, HY - 0.13]],
    ])
      way(FM, p.map(([x, y]) => [x * s, y]), w, LIT, B.mask[k]); // prettier-ignore
    W.metal = 1;
    for (const [x, z, l] of [[0.335, 0.05, 0.36], [0.325, 0.1, 0.5]]) {
      W.links([s * x, HY + 0.07, z], [s * x, HY + 0.07 - l, z], 0, 0.009, ...GOLD, B.head, 0.036);
      W.ray([s * x, HY + 0.09 - l, z], [s * x, HY - 0.04 - l, z], 0.022, 0.022, [1, 0, 0], ...GOLD, B.head, 0.65);
    }
  }
  return W;
}
function goldwork() {
  const W = new Raw(false),
    way = painter(W);
  // what she has wept, run on down over everything and set
  const front = torso.filter((q) => !q.sub).map((q) => ({ ...q, dist: (x, y, z) => q.dist(x, y, z) - 0.03 }));
  const skin2 = (y) => Object.entries(bodySkin(0, y)).map(([b, w]) => [+b, w]);
  for (const [w, ...p] of [
    [0.0095, [0.07, 3.88], [0.085, 3.8], [0.095, 3.72], [0.12, 3.6], [0.1, 3.46], [0.12, 3.3], [0.1, 3.12]],
    [0.009, [-0.065, 3.88], [-0.085, 3.79], [-0.12, 3.68], [-0.1, 3.52], [-0.13, 3.38], [-0.11, 3.24]],
    [0.0065, [0.12, 3.6], [0.19, 3.53], [0.2, 3.42], [0.25, 3.34]],
    [0.0065, [-0.12, 3.68], [-0.2, 3.6], [-0.21, 3.48], [-0.26, 3.4]],
    [0.007, [0.06, 2.9], [0.07, 2.76], [0.05, 2.62], [0.075, 2.48]],
    [0.0065, [-0.07, 2.92], [-0.055, 2.8], [-0.08, 2.64], [-0.06, 2.52]],
  ])
    way(front, p, w, LIT, skin2((p[0][1] + p[p.length - 1][1]) / 2));
  // scrolls down the middle of her, and the thing hanging from her belt
  W.metal = 1;
  const zF = solid(front),
    at = (x, y, h = 0.012) => { let z = 0.8; for (let i = 0; i < 50; i++) z -= max(-0.01, zF(x, y, z)) * 0.7; return [x, y, z + h]; }; // prettier-ignore
  W.ray(at(0, 3.86), at(0, 3.44), 0.03, 0.022, [1, 0, 0], ...GOLD, B.chest, 0.3);
  W.ray(at(0, 3.4), at(0, 2.9), 0.04, 0.024, [1, 0, 0], ...GOLD, B.chest, 0.35);
  W.ray(at(0, 2.7), at(0, 2.26), 0.07, 0.03, [1, 0, 0], ...GOLD, B.root, 0.4);
  const curl = (x, y, r, s, bone, a0 = 0) =>
    W.tube(Array.from({ length: 9 }, (_, i) => { const q = i / 8, a = a0 + q * 5; return at(s * (x + cos(a) * r * (1 - 0.75 * q)), y + sin(a) * r * (1 - 0.75 * q), 0.01); }), Array.from({ length: 9 }, (_, i) => 0.014 * (1 - 0.6 * (i / 8))), 4, gold, bone); // prettier-ignore
  for (const s of SIDES) {
    curl(0.09, 3.12, 0.07, s, B.chest, 2.4);
    curl(0.2, 3.13, 0.055, s, B.chest, 0.5);
    curl(0.07, 3.76, 0.04, s, B.chest, 2.8);
    curl(0.11, 2.58, 0.06, s, B.root, 2.2);
    curl(0.22, 2.62, 0.045, s, B.root, 0.4);
    W.ray(at(s * 0.03, 3.3), at(s * 0.15, 3.24), 0.02, 0.014, [0, 1, 0], ...GOLD, B.chest, 0.4);
    // chains across the front of her thighs
    W.links([s * 0.3, 2.52, 0.24], [0, 2.34, 0.36], 0.05, 0.014, ...GOLD, B.root, 0.05);
    W.links([s * 0.32, 2.48, 0.24], [0, 2.26, 0.37], 0.09, 0.012, ...GOLD, B.root, 0.044);
    // gold in the joints of her fingers
    const k = s > 0 ? 0 : 1;
    [...FINGERS, THUMB].forEach(({ P, r }, f) => {
      for (const j of f < 4 ? [0, 1, 2] : [1, 2]) {
        const d = unit(sub(P[min(3, j + 1)], P[max(0, j - 1)])),
          e = unit([-d[1], d[0], 0]),
          g = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]],
          R = r * (f < 4 ? [1.06, 0.93, 0.82][j] : [0, 1.02, 0.9][j]) + 0.0015;
        W.tube(Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU, q = add(add(P[j], e, R * cos(a)), g, R * sin(a)); return [s * q[0], q[1], q[2]]; }), 0.0045, 3, () => blend(...GOLD, 0.8), f < 4 ? (j ? B.nail[k] : B.finger[k]) : B.hand[k], true); // prettier-ignore
      }
    });
    // a torn black ribbon from each elbow
    W.metal = 0;
    W.leaf({ n: 7, m: 2, back: 2, th: 0, P: (u, v) => [s * (1.27 + v * 0.06 * (1 - u * 0.4) + 0.12 * u + 0.04 * sin(u * 9)), 3.52 - 0.95 * u + (u > 0.9 ? 0.1 * abs(v) : 0), -0.08 - 0.14 * u + 0.05 * sin(u * 7)], front: (u) => blend(NIGHT[1], NIGHT[0], u), rear: () => 0x0a0706, bone: B.fore[k] }); // prettier-ignore
    W.metal = 1;
  }
  return W;
}

/* ---------- wings: every feather is its own thin, ridged blade ---------- */
const lin = (h) => [16, 8, 0].map((s) => (((h >> s) & 255) / 255) ** 2.2);
function feather(M, o) {
  // from (x, y, z) towards angle a (0 = straight out, negative = down). dip: how far up from its tip the gold goes
  const { x, y, z, a, len, wide, bow = 0.05, cols, bones, rows = 3, thick = 0.035, s, dip = 0.25 } = o,
    base = M.p.length / 3,
    c = cols.map(lin),
    [ca, sa] = [cos(a), sin(a)],
    U = rows > 3 ? [0, 0.3, 0.62, 0.86] : [0, 0.45, 0.84],
    put = (u, v, h, n, edge = 0) => {
      const L = u * len,
        side = v + u * u * 0.09 * len, // sweeps back a touch
        X = x + ca * L + sa * side,
        Y = y + sa * L - ca * side,
        g = sat((u - 1 + dip) / dip + edge * 0.3 * u * u) * (u > 0.3 ? 1 : 0),
        k = sat(u / 0.6);
      M.p.push(X * s, Y, z + h - bow * u * u);
      const nx = sa * n[0] + ca * n[2],
        ny = -ca * n[0] + sa * n[2],
        l = hypot(nx, ny, n[1]);
      M.n.push((nx * s) / l, ny / l, n[1] / l);
      const lit = v === 0 ? 1.1 : 0.85;
      M.c.push(...[0, 1, 2].map((i) => mix(mix(c[0][i], c[1][i], k), c[2][i], g) * lit));
      M.m.push(0, 0, 0);
      const [b0, b1, w] = bones;
      M.j.push(b0, b1, 0, 0);
      M.w.push(1 - w, w, 0, 0);
    };
  for (const u of U) {
    const W = wide * (0.5 + 0.5 * sin(min(1, u / 0.6) * PI * 0.5)) * (u > 0.7 ? 0.78 : 1);
    put(u, -W, 0, [-0.62, 0.78, 0], 1);
    put(u, 0, thick, [0, 1, 0.1]);
    put(u, W, 0, [0.62, 0.78, 0]);
    put(u, -W, 0, [-0.9, -0.43, 0]); // the back has its own edges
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
const PRIME = [0x0c0a09, 0x26211d, 0x6e4e22],
  SECOND = [0x0b0908, 0x221d1a, 0x74521f],
  COVER = [0x110e0c, 0x2e2824, 0x66491f],
  SMALL = [0x15110f, 0x3a332d, 0x7c5a28];
function wing(M, k, { at, size, prim, sec, cov, small }) {
  for (const side of [0, 1]) {
    const s = side ? -1 : 1,
      z0 = at[2],
      E = [1.15 * size, 0.42 * size],
      W = [2.0 * size, 0.5 * size],
      along = (t) => (t < 0.5 ? [E[0] * t * 2, E[1] * sin(t * PI)] : [mix(E[0], W[0], t * 2 - 1), mix(E[1], W[1], t * 2 - 1)]),
      one = (t, z, a, len, wide, cols, rows, dip) => {
        const [x, y] = along(t);
        feather(M, { x: at[0] + x, y: at[1] + y, z: z0 + z, a, len: len * size, wide: wide * size, cols, rows, s, dip, bow: 0.12 * len * size, thick: 0.022 * size + 0.006, bones: [B.wing[k][side], B.tip[k][side], smooth(0.34, 0.66, t)] });
      }; // prettier-ignore
    for (let i = 0; i < sec; i++) {
      const u = i / (sec - 1);
      one(mix(0.08, 0.84, u), -0.02 - i * 0.012, mix(-1.72, -1.12, u), mix(0.95, 1.5, u), 0.135, SECOND, 3, i % 3 === 1 ? 0.42 : 0.2);
    }
    for (let i = 0; i < prim; i++) {
      const u = i / (prim - 1);
      one(mix(0.84, 1, u), -0.03 - (sec + i) * 0.012, mix(-1.02, 0.3, u), mix(1.62, 1.98, sin(u * 2.4)), 0.118, PRIME, 4, i % 2 ? 0.4 : 0.16);
    }
    for (let i = 0; i < cov; i++) {
      const u = i / (cov - 1);
      one(mix(0.05, 1, u), 0.03 - i * 0.003, mix(-1.75, 0.12, u ** 1.7), mix(0.6, 0.95, u), 0.115, COVER, 3, i % 3 ? 0.18 : 0.4);
    }
    for (let i = 0; i < small; i++) {
      const u = i / (small - 1);
      one(mix(0.03, 0.99, u), 0.07 - i * 0.002, mix(-1.5, 0.2, u ** 1.5) + 0.1, mix(0.34, 0.5, u), 0.09, SMALL, 3, 0.26);
    }
  }
}
// The arm of each wing, cast in gold where it leaves her back, feathered black further out
function wingArms(list) {
  const R = new Raw(false);
  list.forEach(({ at, size }, k) => {
    for (const side of [0, 1]) {
      const s = side ? -1 : 1,
        E = [1.15 * size, 0.42 * size],
        W = [2.0 * size, 0.5 * size],
        P = (t, up = 0, z = 0.09) => { const [x, y] = t < 0.5 ? [E[0] * t * 2, E[1] * sin(t * PI)] : [mix(E[0], W[0], t * 2 - 1), mix(E[1], W[1], t * 2 - 1)]; return [s * (at[0] + x), at[1] + y + up, at[2] + z - 0.02 * t]; }, // prettier-ignore
        bone = (t) => chain([B.wing[k][side], B.tip[k][side]], smooth(0.34, 0.66, t)),
        N = 14;
      R.metal = 1;
      R.tube(Array.from({ length: N + 1 }, (_, i) => P(i / N, 0.01, 0.005)), Array.from({ length: N + 1 }, (_, i) => size * (0.07 * (1 - i / N) ** 1.6 + 0.03 + 0.012 * sin(i * 2.6))), 7, (u, q) => blend(blend(...GOLD, 0.35 + 0.6 * max(0, q[1])), blend(0x1c1612, 0x54422f, 0.5 + 0.5 * q[1]), smooth(0.2, 0.42, u) * 0.92), bone); // prettier-ignore
      // scrolls over the root, front and back
      for (const [t, r, z] of [[0.03, 0.12, 0.15], [0.03, 0.12, -0.14], [0.14, 0.09, -0.12]]) {
        const c = P(t, 0, z);
        R.tube(Array.from({ length: 9 }, (_, i) => { const q = i / 8, a = 2.6 - q * 6.4; return add(c, [s * cos(a) * r * size * (1 - 0.72 * q), sin(a) * r * size * (1 - 0.72 * q), 0]); }), Array.from({ length: 9 }, (_, i) => 0.026 * size * (1 - 0.55 * (i / 8))), 4, gold, bone(t)); // prettier-ignore
      }
    }
  });
  return R;
}
/* ---------- the wheel behind her head: an armillary sphere, spiked ---------- */
function wheel() {
  const R = new Raw(false),
    turn = (rx, ry) => (a, r, h) => {
      let [x, y, z] = [sin(a) * r, cos(a) * r, h];
      [y, z] = [y * cos(rx) - z * sin(rx), y * sin(rx) + z * cos(rx)];
      return [x * cos(ry) + z * sin(ry), y, -x * sin(ry) + z * cos(ry)];
    },
    F = turn(0, 0),
    col = (u, f) => blend(...GOLD, f ? 0.55 : 0.85);
  R.metal = 1;
  R.hoop(F, 1.05, 1.15, 0.028, 48, col, 0, { reps: 24 });
  R.hoop(F, 0.9, 0.935, 0.02, 36, col, 0, { bevel: 0 });
  R.hoop(F, 0.58, 0.65, 0.022, 32, col, 0, { reps: 14, bevel: 0 });
  R.hoop(F, 0.28, 0.32, 0.018, 20, col, 0, { bevel: 0 });
  for (const [rx, ry, r] of [[1.12, 0.35, 1.02], [1.12, -0.42, 0.96], [0.1, 0.72, 0.86]]) R.hoop(turn(rx, ry), r - 0.028, r + 0.028, 0.016, 40, col, 0, { bevel: 0 });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU,
      side = sub(F(a + 0.1, 1, 0), F(a, 1, 0));
    if (i % 2 === 0) R.ray(F(a, 0.3, 0), F(a, 1.07, 0), 0.018, 0.018, side, ...GOLD, 0, 0.5);
    else R.ray(F(a, 0.93, 0), F(a, 1.06, 0), 0.026, 0.02, side, ...GOLD, 0, 0.5);
    if (i % 6 === 0) R.ray(F(a, 1.12, 0), F(a, i ? 1.62 : 1.95, 0), 0.062, 0.04, side, ...GOLD, 0, 0.22);
    else if (i % 3 === 0) {
      const c = F(a, 1.25, 0);
      R.hoop((b, r, h) => add(c, [sin(b) * r, cos(b) * r, h]), 0.07, 0.1, 0.022, 12, col, 0, { bevel: 0 });
      R.ray(F(a, 1.33, 0), F(a, 1.62, 0), 0.042, 0.03, side, ...GOLD, 0, 0.25);
    } else R.ray(F(a, 1.13, 0), F(a, i % 2 ? 1.23 : 1.34, 0), 0.032, 0.024, side, ...GOLD, 0, 0.25);
  }
  return R;
}
const WINGS = [
  { at: [0.2, 2.75, -0.42], size: 0.92, prim: 8, sec: 11, cov: 13, small: 15 },
  { at: [0.22, 3.4, -0.46], size: 1.22, prim: 10, sec: 13, cov: 16, small: 18 },
  { at: [0.18, 3.8, -0.4], size: 0.88, prim: 8, sec: 10, cov: 13, small: 14 },
];
const body = build([...parts, raw(cloth()), { raw: seat(build([...headParts, raw(hair())])) }, { raw: seat(cleave(build(maskParts))) }, raw(wingArms(WINGS))]);
const nBody = body.i.length / 3;
while (body.m.length < body.p.length) body.m.push(0);
WINGS.forEach((w, k) => wing(body, k, w));
console.log('body', nBody, 'feathers', body.i.length / 3 - nBody);
// legs and skirts trail behind the hips
for (let i = 0; i < body.j.length; i += 4)
  if (body.j[i] === B.root && body.w[i] > 0.99) {
    const w = smooth(2.1, 0.2, body.p[(i / 4) * 3 + 1]) * 0.9;
    body.j[i + 1] = B.hem;
    body.w[i] = 1 - w;
    body.w[i + 1] = w;
  }
sculpt('boss', { body, trim: build([raw(goldwork()), { raw: seat(cleave(build(rims))) }, { raw: seat(build([raw(tears())])) }]), wheel: build([raw(wheel())]) }, { skinned: true });
