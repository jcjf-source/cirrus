// Aurelienne: cracked porcelain mended with gold, black feathers dipped in it, after concept-art/mobs/turnarounds/turnaround_06. One
// skinned body with her legs, skirts, plate, arms, hair, mask and six wings; her wheel on its own. Arms are modelled straight out to
// the sides; js/bossmodel.js poses them.
//   node tools/boss.mjs
import { sculpt, build, ell, cap, cyl, field, place, solid, sphere } from './sculpt.mjs';
import { Raw, add, chain, engraved, mix as blend, shade, ss, sub, unit } from './raw.mjs';
import { cut, grow, hem as rim, wrap } from './armour.mjs';

const { hypot, max, min, abs, sin, cos, atan2, PI } = Math,
  TAU = PI * 2,
  SIDES = [1, -1];
const mix = (a, b, t) => a + (b - a) * t,
  sat = (v) => max(0, min(1, v)),
  smooth = (a, b, v) => ((v = sat((v - a) / (b - a))), v * v * (3 - 2 * v));

// bones, in the order js/bossmodel.js builds them; pairs are [her left, her right]
const B = {
  root: 0, hem: 1, chest: 2, head: 3, hair: 4, mask: [5, 6], upper: [7, 8], fore: [9, 10], hand: [11, 12], finger: [13, 14], robe: [15, 16],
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
    cap([0.08, 3.68, -0.02], [0.4, 3.63, -0.01], 0.12, 0.125, { ...mir(SKIN), k: 0.1 }),
    cap([0, 3.7, -0.02], [0, 4.4, 0.01], 0.13, 0.115, { ...SKIN, k: 0.09 }),
    ell(0.022, 0.03, 0.03, { p: [0, 2.78, 0.262], sub: true, k: 0.02 }),
    cap([0, 2.86, 0.285], [0, 3.12, 0.29], 0.01, 0.012, { sub: true, k: 0.06 }),
  ],
  D = solid(torso),
  bodySkin = (x, y) => {
    if (y > 3.9) return { [B.chest]: 1 - smooth(3.95, 4.25, y), [B.head]: smooth(3.95, 4.25, y) };
    return { [B.root]: 1 - smooth(2.6, 3.0, y), [B.chest]: smooth(2.6, 3.0, y) };
  };
// black bands with gold in them: round the throat and over the breastbone, and under the breasts, to a point
const collar = (x, y, z) => max(z > 0 ? 3.63 + 0.75 * max(0, abs(x) - 0.02) ** 1.1 - 0.12 * max(0, 1 - abs(x) / 0.12) - y : 3.72 - y, y - 4.02, abs(x) - 0.3),
  bodice = (x, y, z) => max(3.02 - 0.17 * max(0, 1 - abs(x) / 0.16) + (z < 0 ? 0.0 : 0) - y, y - 3.29 - 0.2 * max(0, 1 - abs(x) / 0.075) - (z < 0 ? 0.18 : 0)),
  girdle = (x, y, z) => max(2.5 - 0.27 * max(0, 1 - abs(x) / 0.2) * (z > 0 ? 1 : 0.4) + 0.12 * abs(x) - y, y - 2.72 - 0.12 * abs(x)),
  band = (g, by) => cut(grow(D, by), g, { ...BLACK, uv: leafy((x, y, z) => [fold(atan2(x, z) * 1.6 + 0.5), fold((y - 2.45) * 3)]) }, [2.2, 4.1]),
  edging = (g, by, w = 0.018) => cut(grow(D, by), (x, y, z) => abs(g(x, y, z) + w) - w, GILT, [2.2, 4.1]);
const chest = [
  { cell: 0.022, tris: 1250, span: 1.1, center: [0, 3.2, 0], ao: 0.6, skin: bodySkin, prims: torso },
  { cell: 0.018, tris: 620, span: 1, center: [0, 3.2, 0], ao: 0.3, skin: bodySkin, prims: [band(collar, 0.022), band(bodice, 0.024), band(girdle, 0.03)] },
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
  { cell: 0.024, tris: 620, span: 1.5, center: [0, 1.4, 0], ao: 0.5, prims: [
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
      x0 ? (hypot((y - 3.63) / 1.05, z) - r - 0.16 * (x0 + 0.1 - x)) * 0.85 : (hypot((x - 0.6) / 0.3, (y - 3.61) / (r * 1.12), (z + 0.005) / r) - 1) * r * 0.85,
      (x0 || 0.3) - x,
      x - x1 - 0.05 * max(0, 1 - abs(z) / 0.09),
      3.5 - y - 0.5 * (x - 0.3),
    ),
  LAMES = [
    [0.71, 0.262, 0, B.upper],
    [0.84, 0.238, 0.63, B.upper],
    [0.97, 0.204, 0.77, B.upper],
  ];
const shoulders = [
  ...LAMES.map(([b, r0, a, bone]) => ({ cell: 0.022, tris: a ? 150 : 300, span: 1.3, center: [0, 3.65, 0], ao: 0.4, prims: [field(cup(b, r0, a), [3.4, 3.95], AW(bone, { uv: web((x, y, z) => [atan2(z, y - 3.5) * 0.35 + 0.5, x / 0.72 + 0.3]) }))] })),
  { cell: 0.0145, tris: 640, span: 1.3, center: [0, 3.65, 0], ao: 0.1, line: false, prims: LAMES.map(([b, r0, a, bone]) => cut(grow(cup(b, r0, a), 0.012), (x, y, z) => abs(x - b + 0.016 - 0.05 * max(0, 1 - abs(z) / 0.09)) - 0.019, arm({ ...GILT, bone }), [3.3, 3.95])) },
];
const arms = [
  { cell: 0.024, tris: 420, span: 2.4, center: [0, 3.6, 0], ao: 0.5, prims: [
    cap(S, [1.22, 3.62, 0], 0.165, 0.112, AW(B.upper)),
    cap([1.34, 3.62, 0], [2.1, 3.62, 0], 0.122, 0.066, AW(B.fore, { k: 0.01 })),
    ell(0.2, 0.128, 0.122, AW(B.fore, { p: [1.54, 3.615, 0], k: 0.06 })),
  ] },
  { cell: 0.0185, tris: 330, span: 2.4, center: [0, 3.6, 0], ao: 0.3, prims: [
    // elbow, bracer, cuff
    sphere(0.142, arm({ p: [1.29, 3.62, 0], ...BLACK, bone: B.fore, uv: leafy((x, y, z) => [fold(z * 3 + 0.5), fold((x - 1.15) * 3.4)]) })),
    field((x, y, z) => max(hypot(y - 3.62, z) - mix(0.15, 0.1, (x - 1.7) / 0.32), abs(x - 1.88) - 0.12), [3.4, 3.8], arm({ ...BLACK, bone: B.fore, uv: leafy((x, y, z) => [fold(atan2(z, y - 3.62) * 0.8), (x - 1.76) / 0.24]) })),
  ] },
  { cell: 0.0135, tris: 520, span: 2.6, center: [0, 3.6, 0], ao: 0.1, line: false, prims: [hoop(1.17, 0.13, 0.02, B.upper), hoop(1.41, 0.142, 0.02, B.fore), hoop(1.76, 0.146, 0.018, B.fore), hoop(2.0, 0.112, 0.018, B.fore), hoop(2.12, 0.088, 0.02, B.fore)] },
];
const HANDC = arm({ color: 0xfffdf8, bone: B.hand });
const hand = [
  cap([2.02, 3.62, 0], [2.14, 3.62, 0], 0.074, 0.07, arm({ color: 0xfffdf8, bone: B.fore })),
  ell(0.2, 0.06, 0.14, { p: [2.3, 3.62, 0], ...HANDC, k: 0.07 }),
  ...[[-0.112, 0.4], [-0.04, 0.52], [0.036, 0.54], [0.108, 0.45]].flatMap(([z, l]) => [
    cap([2.4, 3.62, z], [2.44 + l * 0.52, 3.635, z * 1.35], 0.041, 0.034, arm({ color: 0xfffdf8, bone: B.finger, k: 0.02 })),
    cap([2.44 + l * 0.52, 3.635, z * 1.35], [2.44 + l, 3.605, z * 1.6], 0.034, 0.017, arm({ color: 0xfffdf8, bone: B.finger, k: 0.008 })),
  ]),
  cap([2.22, 3.61, 0.1], [2.4, 3.585, 0.23], 0.045, 0.034, { ...HANDC, k: 0.03 }),
  cap([2.4, 3.585, 0.23], [2.58, 3.57, 0.27], 0.034, 0.016, { ...HANDC, k: 0.01 }),
];

/* ---------- head ---------- */
const HY = 4.64,
  face = (x, y, z) => {
    const Y = y - HY,
      X = x / (0.335 - 0.135 * smooth(0.02, -0.5, Y)), // narrows to the chin
      q = hypot(X, Y / 0.47, (z - 0.02) / 0.37);
    return (q - 1) * 0.32;
  };
const M = (o = {}) => ({ color: [0xf1e8df, 0xffffff], bone: B.mask, mirror: true, ...o });
// cut in two halves down the middle: that is how it will break
const HALF = [field((x, y, z) => z - 0.05, [0, 1], { sub: true }), field((x) => abs(x) - 0.0018, [0, 1], { sub: true })];
const mask = [
  field((x, y, z) => max(face(x, y, z), y - HY - 0.2), [HY - 0.45, HY + 0.4], M()),
  ell(0.1, 0.05, 0.08, { p: [0.15, HY + 0.01, 0.365], r: [0.1, 0.45, -0.08], sub: true, k: 0.09, mirror: true }),
  cap([0.016, HY + 0.06, 0.375], [0.006, HY - 0.125, 0.43], 0.014, 0.027, M({ k: 0.05 })),
  cap([0.02, HY - 0.132, 0.405], [0.034, HY - 0.128, 0.375], 0.016, 0.014, M({ k: 0.018 })),
  ell(0.085, 0.055, 0.045, { p: [0.15, HY - 0.09, 0.3], r: [0.1, 0.5, -0.1], ...M({ k: 0.05 }) }),
  ell(0.075, 0.06, 0.05, { p: [0.0, HY - 0.355, 0.265], ...M({ k: 0.06 }) }),
  cap([0, HY - 0.218, 0.383], [0.066, HY - 0.206, 0.342], 0.015, 0.006, M({ color: 0xc08f7c, k: 0.008 })),
  cap([0, HY - 0.247, 0.378], [0.05, HY - 0.23, 0.345], 0.018, 0.006, M({ color: 0xc89986, k: 0.008 })),
  field((x, y, z) => max(abs(y - HY + 0.232 - 0.35 * abs(x)) - 0.0035, abs(x) - 0.07, 0.3 - z), [0, 1], { sub: true, k: 0.004 }),
  ...HALF,
];
// The visor: gold leaf over the eyes, with nothing to see through. It comes down over the bridge of the nose
const low = (x) => HY - 0.055 - 0.035 * max(0, 1 - abs(x) / 0.06) + 0.02 * smooth(0.1, 0.3, abs(x)),
  top = (x) => HY + 0.3 + 0.1 * max(0, 1 - abs(x) / 0.12) - 0.1 * abs(x),
  shieldD = (x, y, z) => face(x, y, z) - 0.034 + 0.012 * smooth(0.09, 0.0, abs(y - HY - 0.045) + 0.12 * abs(abs(x) - 0.15)),
  visor = [
    field((x, y, z) => max(shieldD(x, y, z), low(x) - y, y - top(x)), [HY - 0.1, HY + 0.4], { ...GILT, bone: B.mask, mirror: true, uv: leafy((x, y) => [0.04 + abs(x) / 0.33, (y - HY + 0.1) / 0.5]) }),
    ...HALF,
  ],
  visorRim = [
    field((x, y, z) => max(shieldD(x, y, z) - 0.013, min(abs(y - low(x) - 0.012) - 0.012, abs(y - top(x) + 0.014) - 0.014, abs(y - HY - 0.13 - 0.05 * cos(x * 14)) - 0.009)), [HY - 0.1, HY + 0.4], { color: [0xa87a34, 0xe0b058], metal: 1, bone: B.mask, mirror: true }),
    ...HALF,
  ];
// the helm it is bolted to goes round behind, under the hair
const helm = [
  field((x, y, z) => max(hypot(x / 0.4, (y - HY - 0.02) / 0.5, (z + 0.05) / 0.43) * 0.42 - 0.42, abs(y - HY - 0.2 + 0.12 * z) - 0.085, z - 0.1), [HY + 0.05, HY + 0.32], { ...GILT, bone: B.head, uv: leafy((x, y, z) => [fold(atan2(x, z) * 1.3), (y - HY - 0.08) / 0.24]) }),
  cyl(0.075, 0.075, 0.05, 0.01, { p: [0.365, HY + 0.12, 0.1], r: [0, 0, PI / 2], ...GILT, bone: B.head, mirror: true }),
];
const hairCap = [
  ell(0.375, 0.47, 0.41, { p: [0, HY + 0.05, -0.07], color: [0x100c0b, 0x2b2320], bone: B.head, disp: (x, y, z) => 0.008 * sin(atan2(x, z) * 26) }),
  ell(0.32, 0.45, 0.36, { p: [0, HY - 0.03, 0.13], sub: true }),
  field((x, y, z) => 0.28 - z + (y > HY + 0.3 ? 1 : 0), [0, 1], { sub: true }),
];

const parts = [
  ...chest,
  ...tassets,
  ...legs,
  ...shoulders,
  ...arms,
  { cell: 0.0145, tris: 720, span: 3.2, center: [0, 3.6, 0], ao: 0.5, soft: 0.02, slack: 0.05, prims: hand },
  { cell: 0.02, tris: 320, span: 0.9, center: [0, HY, 0], prims: hairCap },
  { cell: 0.0155, tris: 340, span: 0.9, center: [0, HY + 0.1, 0], ao: 0.2, prims: helm },
  { cell: 0.0115, tris: 620, span: 0.7, center: [0, HY, 0.15], ao: 0.3, prims: mask },
]; // prettier-ignore
// small things that cast no shadow anyone would miss
const trim = [
  { cell: 0.0115, tris: 340, span: 0.7, center: [0, HY, 0.15], ao: 0.2, prims: visor },
  { cell: 0.0085, tris: 340, span: 0.7, center: [0, HY, 0.15], ao: 0, prims: visorRim },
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
    bn = (y) => { const k = smooth(4.35, 3.7, y); return [[B.head, 1 - k], [B.hair, k]]; }; // prettier-ignore
  const L = [];
  for (const s of SIDES)
    for (const [a, r, l, w, sd] of [[1.35, 0.4, 1.1, 0.07, 0], [1.6, 0.4, 1.5, 0.09, 1], [1.95, 0.4, 1.75, 0.1, 2], [2.35, 0.4, 2.0, 0.105, 3], [2.75, 0.42, 2.25, 0.105, 4], [3.05, 0.42, 2.0, 0.1, 5], [2.15, 0.34, 2.3, 0.085, 6]]) L.push([s, a, r, l, w, sd + (s < 0 ? 0.6 : 0)]); // prettier-ignore
  for (const [s, a, r, l, w, sd] of L) {
    const x = s * sin(a),
      z = cos(a),
      drop = 4.98 - 0.12 * (3.05 - a),
      pts = spline(
        [0, 0.12, 0.3, 0.5, 0.7, 0.86, 1].map((t) => {
          const o = r * (t < 0.12 ? 0.86 : 1) + 0.1 * t,
            wv = 0.075 * sin(t * 8 + sd * 1.7) * t;
          return [x * o + wv, drop - l * t, z * o * 1.02 - 0.08 - 0.22 * smooth(0.25, 0.8, t) + 0.05 * sin(t * 6 + sd) * t];
        }),
        10,
      );
    H.tube(pts, pts.map((_, i) => w * (0.55 + 0.6 * sin(PI * min(1, (i / 10) * 0.8 + 0.18))) * (1 - 0.92 * (i / 10) ** 3)), 5, (u, q) => shade(blend(0x3b302a, 0x15100e, 0.35 + 0.5 * u), 0.75 + 0.5 * max(0, q[1]) + 0.25 * sin(u * 30 + sd) ** 2), (u) => bn(drop - l * u)); // prettier-ignore
  }
  // a thinner strand to either side of her face
  for (const s of SIDES)
    for (const [x0, l, sd] of [[0.35, 1.25, 0], [0.38, 1.0, 2]]) {
      const pts = spline([[s * x0, HY + 0.12, 0.12], [s * (x0 + 0.03), HY - 0.2, 0.13], [s * (x0 - 0.02), HY - 0.5, 0.16], [s * (x0 + 0.06), HY - 0.5 - l * 0.35, 0.24], [s * (x0 + 0.0), HY - 0.5 - l * 0.7, 0.27]], 10);
      H.tube(pts, pts.map((_, i) => 0.025 * (1 - 0.85 * (i / 10) ** 2)), 5, (u, q) => blend(0x1a1411, 0x3f342d, 0.4 + 0.5 * q[1] + 0.2 * sin(u * 25 + sd)), (u) => bn(HY - 0.2 - l * u));
    }
  return H;
}
function goldwork() {
  const W = new Raw(false),
    way = (prims, pts, w, col, bone, m = 0) => {
      W.metal = m;
      W.paint(prims, pts.map(([x, y], i) => [x, y, i && i < pts.length - 1 ? w : w * 0.4]), col, bone, 1, 0.009);
      W.metal = 0;
    },
    LIT = 0xffb23a;
  // what she has wept, run down over everything and set
  const FM = [field((x, y, z) => face(x, y, z) - 0.002)];
  for (const s of SIDES) {
    const k = s > 0 ? 0 : 1;
    for (const [w, ...p] of [
      [0.012, [0.1, HY - 0.07], [0.104, HY - 0.18], [0.096, HY - 0.28], [0.084, HY - 0.38]],
      [0.01, [0.17, HY - 0.05], [0.176, HY - 0.14], [0.16, HY - 0.25]],
      [0.007, [0.055, HY - 0.08], [0.06, HY - 0.15]],
      [0.007, [0.215, HY - 0.04], [0.215, HY - 0.12]],
    ])
      way(FM, p.map(([x, y]) => [x * s, y]), w, LIT, B.mask[k]);
  }
  const front = torso.filter((q) => !q.sub).map((q) => ({ ...q, dist: (x, y, z) => q.dist(x, y, z) - 0.03 }));
  const skin2 = (y) => Object.entries(bodySkin(0, y)).map(([b, w]) => [+b, w]);
  for (const [w, ...p] of [
    [0.013, [0.1, 3.98], [0.11, 3.86], [0.095, 3.72], [0.12, 3.6], [0.1, 3.46], [0.12, 3.3], [0.1, 3.12]],
    [0.012, [-0.1, 3.98], [-0.105, 3.82], [-0.12, 3.68], [-0.1, 3.52], [-0.13, 3.38], [-0.11, 3.24]],
    [0.009, [0.12, 3.6], [0.19, 3.53], [0.2, 3.42], [0.25, 3.34]],
    [0.009, [-0.12, 3.68], [-0.2, 3.6], [-0.21, 3.48], [-0.26, 3.4]],
    [0.01, [0.06, 2.9], [0.07, 2.76], [0.05, 2.62], [0.075, 2.48]],
    [0.009, [-0.07, 2.92], [-0.055, 2.8], [-0.08, 2.64], [-0.06, 2.52]],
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
    curl(0.07, 3.8, 0.05, s, B.chest, 2.8);
    curl(0.11, 2.58, 0.06, s, B.root, 2.2);
    curl(0.22, 2.62, 0.045, s, B.root, 0.4);
    W.ray(at(s * 0.03, 3.3), at(s * 0.15, 3.24), 0.02, 0.014, [0, 1, 0], ...GOLD, B.chest, 0.4);
    // chains across the front of her thighs
    W.links([s * 0.3, 2.52, 0.24], [0, 2.34, 0.36], 0.05, 0.014, ...GOLD, B.root, 0.05);
    W.links([s * 0.32, 2.48, 0.24], [0, 2.26, 0.37], 0.09, 0.012, ...GOLD, B.root, 0.044);
    // rings on her fingers, and the pendants that hang from the helm
    const k = s > 0 ? 0 : 1;
    for (const [z, l] of [[-0.112, 0.4], [-0.04, 0.52], [0.036, 0.54], [0.108, 0.45]]) {
      const c = [2.44 + l * 0.5, 3.632, z * 1.33];
      W.tube(Array.from({ length: 6 }, (_, i) => [s * c[0], c[1] + 0.041 * cos((i / 6) * TAU), c[2] + 0.041 * sin((i / 6) * TAU)]), 0.009, 3, () => blend(...GOLD, 0.7), B.finger[k], true);
    }
    for (const [x, z, l] of [[0.375, 0.13, 0.42], [0.35, 0.2, 0.56]]) {
      W.links([s * x, HY + 0.07, z], [s * x, HY + 0.07 - l, z], 0, 0.009, ...GOLD, B.head, 0.036);
      W.ray([s * x, HY + 0.09 - l, z], [s * x, HY - 0.04 - l, z], 0.022, 0.022, [1, 0, 0], ...GOLD, B.head, 0.65);
    }
    // a torn black ribbon from each elbow
    W.metal = 0;
    W.leaf({ n: 7, m: 2, back: 2, th: 0, P: (u, v) => [s * (1.27 + v * 0.06 * (1 - u * 0.4) + 0.12 * u + 0.04 * sin(u * 9)), 3.52 - 0.95 * u + (u > 0.9 ? 0.1 * abs(v) : 0), -0.08 - 0.14 * u + 0.05 * sin(u * 7)], front: (u) => blend(NIGHT[1], NIGHT[0], u), rear: () => 0x0a0706, bone: B.fore[k] }); // prettier-ignore
    W.metal = 1;
  }
  // a small crown, tallest in the middle, set on the visor's brow
  const cz = (x) => { let z = 0.7; for (let i = 0; i < 40; i++) z -= face(x, HY + 0.33, z) * 0.7; return z; }; // prettier-ignore
  for (const [x, y0, l, w] of [[0, 0.34, 0.36, 0.042], [0.085, 0.3, 0.2, 0.03], [0.165, 0.27, 0.15, 0.026], [0.235, 0.23, 0.12, 0.022]])
    for (const s of x ? SIDES : [1]) W.ray([s * x, HY + y0, cz(x) - 0.02], [s * x * 1.25, HY + y0 + l, cz(x) - 0.045], w, 0.02, [1, 0, 0], ...GOLD, B.mask[s > 0 ? 0 : 1], 0.28); // prettier-ignore
  for (const s of SIDES) {
    W.ray([0, HY + 0.4, cz(0) + 0.0], [s * 0.09, HY + 0.5, cz(0) - 0.03], 0.018, 0.014, [0, 1, 0], ...GOLD, B.mask[s > 0 ? 0 : 1], 0.5);
    W.ray([0, HY + 0.45, cz(0) + 0.0], [s * 0.055, HY + 0.55, cz(0) - 0.03], 0.014, 0.012, [0, 1, 0], ...GOLD, B.mask[s > 0 ? 0 : 1], 0.5);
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
const PRIME = [0x0c0a09, 0x211d1a, 0x8c6224],
  SECOND = [0x0b0908, 0x1e1a17, 0x94682a],
  COVER = [0x110e0c, 0x2a2521, 0x8a6228],
  SMALL = [0x15110f, 0x37302a, 0xa87a32];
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
      one(mix(0.08, 0.84, u), -0.02 - i * 0.012, mix(-1.72, -1.12, u), mix(0.95, 1.5, u), 0.125, SECOND, 3, i % 3 === 1 ? 0.42 : 0.2);
    }
    for (let i = 0; i < prim; i++) {
      const u = i / (prim - 1);
      one(mix(0.84, 1, u), -0.03 - (sec + i) * 0.012, mix(-1.02, 0.3, u), mix(1.62, 1.98, sin(u * 2.4)), 0.108, PRIME, 4, i % 2 ? 0.4 : 0.16);
    }
    for (let i = 0; i < cov; i++) {
      const u = i / (cov - 1);
      one(mix(0.05, 1, u), 0.03 - i * 0.003, mix(-1.75, 0.12, u ** 1.7), mix(0.6, 0.95, u), 0.1, COVER, 3, i % 3 ? 0.18 : 0.4);
    }
    for (let i = 0; i < small; i++) {
      const u = i / (small - 1);
      one(mix(0.03, 0.99, u), 0.07 - i * 0.002, mix(-1.5, 0.2, u ** 1.5) + 0.1, mix(0.34, 0.5, u), 0.075, SMALL, 3, 0.26);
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
  { at: [0.2, 2.75, -0.42], size: 0.92, prim: 7, sec: 8, cov: 9, small: 11 },
  { at: [0.22, 3.4, -0.46], size: 1.22, prim: 9, sec: 10, cov: 12, small: 14 },
  { at: [0.18, 3.8, -0.4], size: 0.88, prim: 7, sec: 7, cov: 9, small: 10 },
];
const body = build([...parts, raw(cloth()), raw(hair()), raw(wingArms(WINGS))]);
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
sculpt('boss', { body, trim: build([...trim, raw(goldwork())]), wheel: build([raw(wheel())]) }, { skinned: true });
