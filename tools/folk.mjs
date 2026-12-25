// The three common creatures of light: Lumen Wisp, Choirling, Gilded Votary. Writes js/mesh/wisp.js and js/mesh/folk.js
// Rounded things (masks, armour, hands) are sculpted; thin things (feathers, cloth, rings, chains) are laid out by hand.
// They follow concept-art/mobs/mob_01 to mob_03.
import { sculpt, sphere, ell, cap, box, tor, cyl, poly } from './sculpt.mjs';
import { Raw, mix, ss, shade, add, sub, unit, cross, chain, sin, cos, PI, hypot, abs, min, max, TAU } from './raw.mjs';

const PORC = [0xcbc3b8, 0xfffcf6],
  GOLD = [0x8a5c1c, 0xf2c468],
  LEAF = 0xe0a63e, // gold leaf, for lines and hems
  IRON = [0x17130f, 0x4a4139],
  CLOTH = [0xa8967a, 0xf3ead9],
  STEEL = [0x4e4d52, 0xdedbd4],
  MAIL = [0x1b1918, 0x45403b],
  HIDE = [0x2c1a10, 0x6d452a];
const gold = (u, q) => mix(...GOLD, 0.5 + 0.5 * q[1]);
// white feathers, warmer at the quill, some tips dipped in gold
const quill = (tip = 0) => (u, v, i) => {
  const c = shade(mix(0xb5a998, 0xfffdf6, 0.25 + u * 1.5), v === 0 ? 1.04 : 0.9);
  return tip && i % 3 === 1 ? mix(c, LEAF, ss(0.55, 1, u) * tip) : c;
};
// a hoop round `c`, facing along `d`
const hoop = (R, c, d, r, w, k, n, col, bone = 0) => {
  const D = unit(d),
    s = unit(cross(D, abs(D[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])),
    f = cross(D, s);
  return R.tube(
    Array.from({ length: n }, (_, i) => add(add(c, s, cos((i / n) * TAU) * r), f, sin((i / n) * TAU) * r)),
    w,
    k,
    col,
    bone,
    true,
  );
};
// turned work: [[radius, height], ...] standing on c
const turned = (R, c, prof, k, col, bone = 0) =>
  R.tube(
    prof.map(([, y]) => add(c, [0, y, 0])),
    prof.map(([r]) => max(0.001, r)),
    k,
    col,
    bone,
  );

/* ---------- Lumen Wisp: a flame kept in an armillary sphere, and six wings to bring it to you ---------- */
// Rigid pieces, because a crowd of these is drawn instanced: cage, the ring that turns inside it, and a side of wings
{
  const cage = new Raw(),
    spin = new Raw(),
    hoopAt = (x, z) => (a, r, h) => {
      // the plane of a ring, tipped about x then z
      const p = [sin(a) * r, h, cos(a) * r],
        q = [p[0], p[1] * cos(x) - p[2] * sin(x), p[1] * sin(x) + p[2] * cos(x)];
      return [q[0] * cos(z) - q[1] * sin(z), q[0] * sin(z) + q[1] * cos(z), q[2]];
    },
    // engraving: a lighter scroll every other step
    etched = (i, side) => (side < 2 ? mix(...GOLD, i % 2 ? 0.95 : 0.35) : mix(...GOLD, 0.62)),
    A = hoopAt(PI / 2 - 0.12, 0.16),
    B = hoopAt(0.34, 0.3),
    C = hoopAt(-0.2, -0.36);
  cage.band(A, 0.44, 0.52, 0.035, 26, etched);
  cage.band(B, 0.47, 0.555, 0.03, 26, etched);
  const clasp = (F, a, r, k = 1) => {
    const o = F(a, r, 0),
      X = sub(F(a + 0.09, r, 0), F(a - 0.09, r, 0)).map((v) => v * 0.5 * k),
      Y = sub(F(a, r, 0.05), F(a, r, -0.05)).map((v) => v * 0.5),
      Z = sub(F(a, r + 0.055, 0), F(a, r - 0.055, 0)).map((v) => v * 0.5);
    cage.block(o, X, Y, Z, ...IRON);
    return o;
  };
  for (const a of [0.5, PI - 0.5, PI + 0.6, -0.6]) {
    const o = clasp(A, a, 0.48);
    cage.ray(o, A(a, 0.64, 0), 0.026, 0.026, [0, 0, 1], ...GOLD, 0, 0.25);
    cage.ray(o, A(a, 0.33, 0), 0.012, 0.012, [0, 0, 1], ...GOLD, 0, 0.25);
  }
  for (const [a, l, wheel] of [
    [0.55, 0.26, 1],
    [-0.75, 0.2, 0],
    [2.6, 0.18, 0],
  ]) {
    const o = clasp(B, a, 0.512, 1.2),
      e = [o[0], o[1] - l, o[2]];
    cage.links(add(o, [0, -0.03, 0]), e, 0, 0.014, ...GOLD);
    if (wheel) hoop(cage, add(e, [0, -0.05, 0]), [0.3, 0, 1], 0.052, 0.013, 3, 10, gold);
    cage.ray(add(e, [0, wheel ? -0.1 : 0.01, 0]), add(e, [0, wheel ? -0.24 : -0.17, 0]), 0.032, 0.032, [1, 0, 0], ...GOLD, 0, 0.3);
  }
  // finial under the cage
  cage.ray([-0.08, -0.5, 0.05], [-0.1, -0.74, 0.06], 0.045, 0.03, [1, 0, 0], ...GOLD, 0, 0.35);
  for (const s of [-1, 1]) cage.ray([-0.08, -0.52, 0.05], [-0.09 + s * 0.12, -0.59, 0.05], 0.03, 0.02, [0, 1, 0], ...GOLD, 0, 0.4);
  spin.band(C, 0.385, 0.44, 0.024, 22, etched);
  hoop(spin, [0, 0, 0], [1, 0.15, 0.3], 0.36, 0.013, 3, 20, gold);
  hoop(spin, [0, 0, 0], [0.2, 0.2, 1], 0.33, 0.011, 3, 18, gold);
  for (const a of [0.4, 2.5, 4.4]) spin.ray(C(a, 0.42, 0.03), C(a, 0.42, 0.12), 0.03, 0.03, [1, 0, 0], ...GOLD, 0, 0.3);
  const side = (s) => {
    const W = new Raw();
    for (const [base, phi, S, back] of [
      [[0.5, 0.16, 0.02], 0.62, 1, 0.12],
      [[0.27, 0.42, -0.2], 1.18, 0.7, 0.35],
      [[0.5, -0.12, 0.06], -0.42, 0.82, 0.05],
    ]) {
      const out = (x, y, z) => [s * (base[0] + (x * cos(phi) - y * sin(phi)) * S), base[1] + (x * sin(phi) + y * cos(phi)) * S, base[2] - x * back * S + z * S],
        edge = (t) => [0.42 * t, 0.15 * sin(min(1, t * 1.05) * PI * 0.7)];
      W.plumage({
        out,
        edge,
        bones: [0],
        flip: -s,
        arm: { r: [0.045, 0.05, 0.036, 0.014], k: 4, col: (u, q) => mix(...PORC, 0.6 + q[1]) },
        rows: [
          { n: 5, from: 1, to: 0.45, a0: 0.12, a1: -1.0, len: (q) => 0.56 - 0.2 * q, w: 0.062, z: -0.01, front: quill(), seg: 2 },
          { n: 3, from: 0.5, to: 0.05, a0: -0.75, a1: -1.45, len: 0.26, w: 0.062, z: -0.03, front: quill(), seg: 2 },
          { n: 4, from: 0.9, to: 0.12, a0: -0.2, a1: -1.2, len: 0.21, w: 0.05, z: 0.025, front: quill(), seg: 2 },
        ],
      });
      // where the porcelain broke, and what it was mended with
      const c = (pts) => W.seam(pts.map(([x, y]) => out(x, y, 0.05)), 0.0085, LEAF);
      c([[0.1, 0.12], [0.16, 0.02], [0.12, -0.08], [0.2, -0.18]]);
      c([[0.38, 0.14], [0.46, 0.06], [0.43, -0.04], [0.55, -0.1]]);
    }
    return [W];
  };
  sculpt('wisp', { cage: [cage], spin: [spin], right: side(1), left: side(-1) });
}

const models = {};
// a cream strip with gold borders: how far across it v is decides the colour
const trimmed = (u, v, k = 1) => (abs(v) > 0.8 ? mix(...GOLD, 0.8) : shade(mix(CLOTH[1], CLOTH[0], u * 0.55), k));
const rag = (a, n = 7, d = 1) => (0.6 * abs(sin(a * n * 0.5 + 0.4)) ** 2 + 0.4 * abs(sin(a * n + 1))) * d;

/* ---------- Choirling: somebody's idea of a child ---------- */
{
  const Y = 0.7,
    Z = 0.05,
    egg = (o = {}) => [
      ell(0.205, 0.2, 0.19, { p: [0, Y + 0.055, Z], color: PORC, bone: 2, ...o }),
      ell(0.125, 0.17, 0.14, { p: [0, Y - 0.1, Z + 0.025], color: PORC, bone: 2, k: 0.12, ...o }),
    ],
    mask = [
      ...egg(),
      ell(0.185, 0.24, 0.155, { p: [0, Y, Z - 0.02], sub: true }),
      box(0.6, 0.8, 0.4, 0.01, { p: [0, Y, Z - 0.19], sub: true }),
      // the piece that fell out
      box(0.07, 0.06, 0.3, 0.003, { p: [0.085, Y + 0.1, Z + 0.16], r: [0, 0, 0.6], sub: true }),
    ],
    skull = [
      ell(0.212, 0.225, 0.2, { p: [0, Y + 0.035, Z - 0.05], color: [0xa99c89, 0xf0e8da], bone: 1 }),
      ell(0.195, 0.26, 0.22, { p: [0, Y - 0.02, Z + 0.07], sub: true, k: 0.01 }),
    ],
    D = new Raw(false);
  const line = (pts, w = 0.0055) =>
    D.paint(
      egg(),
      pts.map(([x, y], i) => [x, Y + y, i === 0 || i === pts.length - 1 ? w * 0.35 : w]),
      0xd89c34,
      2,
    );
  line([[-0.12, 0.17], [-0.07, 0.1], [-0.1, 0.03], [-0.05, -0.04], [-0.09, -0.12]], 0.007);
  line([[-0.07, 0.1], [0.0, 0.07], [0.05, 0.12], [0.03, 0.2]]);
  line([[0.13, 0.1], [0.08, 0.06], [0.1, -0.02], [0.05, -0.08], [0.07, -0.17]], 0.008);
  line([[-0.05, -0.04], [0.0, -0.06], [0.05, -0.08]]);
  line([[-0.17, 0.02], [-0.1, 0.03]]);
  // halo: two hoops, a fence of little scrolls between, spikes outside
  const H = new Raw(),
    hy = 1.1,
    at = (a, r, y = 0) => [sin(a) * r, hy + y, cos(a) * r * 0.98 - 0.02];
  hoop(H, [0, hy, -0.02], [0, 1, 0], 0.285, 0.013, 4, 26, gold, 1);
  hoop(H, [0, hy, -0.02], [0, 1, 0], 0.215, 0.01, 3, 22, gold, 1);
  for (let i = 0; i < 20; i++) H.ray(at((i / 20) * TAU, 0.212), at(((i + 0.8) / 20) * TAU, 0.288), 0.012, 0.008, [0, 1, 0], ...GOLD, 1, 0.5);
  for (let i = 0; i < 10; i++) H.ray(at((i / 10) * TAU, 0.28), at((i / 10) * TAU, i % 5 ? 0.36 : 0.43), 0.02, 0.012, [0, 1, 0], ...GOLD, 1, 0.2);
  H.ray(at(0, 0.285, -0.05), at(0, 0.285, 0.2), 0.035, 0.016, [1, 0, 0], ...GOLD, 1, 0.35);

  const robe = { color: [CLOTH[0], CLOTH[1]], k: 0.05 },
    body = [
      cap([0, 0.42, 0], [0, 0.1, 0.01], 0.115, 0.16, { ...robe, color: [CLOTH[1], 0xd9ccb4], bone: 0 }),
      ell(0.205, 0.085, 0.15, { ...robe, p: [0, 0.37, 0], bone: 0 }),
      cap([0.16, 0.35, 0.01], [0.24, 0.2, 0.1], 0.072, 0.085, { ...robe, color: [CLOTH[1], 0xd9ccb4], bone: 0, mirror: true }),
      cap([0.24, 0.2, 0.1], [0.14, 0.15, 0.25], 0.08, 0.108, { ...robe, k: 0.03, bone: 5, mirror: true, color: [0xd9ccb4, CLOTH[1]] }),
      ell(0.085, 0.085, 0.05, { p: [0.118, 0.14, 0.32], r: [0, -0.6, 0], sub: true, mirror: true, bone: 5 }),
    ],
    skin = { color: [0xd9cdc2, 0xfff8f0], bone: 5 },
    hands = [
      cap([0.13, 0.15, 0.25], [0.04, 0.25, 0.33], 0.036, 0.029, { ...skin, mirror: true }),
      ell(0.026, 0.052, 0.036, { ...skin, p: [0.02, 0.29, 0.345], k: 0.015, mirror: true }),
      ...[0, 1, 2, 3].map((i) => cap([0.036, 0.272 + i * 0.02, 0.372 - i * 0.004], [-0.034, 0.278 + i * 0.02, 0.375 - i * 0.004], 0.0125, 0.0115, { ...skin, k: 0.003 })),
    ],
    limb = (s, knee, foot, bone) => [
      cap([s * 0.075, -0.05, 0.02], knee, 0.07, 0.055, { color: PORC, bone }),
      cap(knee, foot, 0.052, 0.034, { color: PORC, k: 0.02, bone }),
      ell(0.036, 0.026, 0.07, { p: add(foot, [0, -0.03, 0.03]), r: [0.5, 0, 0], color: PORC, k: 0.02, bone }),
    ],
    legs = [...limb(1, [0.085, -0.24, 0.16], [0.08, -0.47, 0.06], 17), ...limb(-1, [-0.08, -0.29, 0.08], [-0.07, -0.55, -0.02], 18)];
  const C = new Raw();
  // the short cape, the gown and its rags
  C.drape({
    seg: 22,
    rows: 2,
    P: (t, a) => {
      const r = 0.1 + 0.155 * t ** 0.8;
      return [sin(a) * r * 1.12, 0.455 - 0.16 * t - 0.02 * abs(sin(a)) * t, cos(a) * r * 0.92];
    },
    col: (t, a) => (t > 0.9 ? mix(...GOLD, 0.8) : shade(mix(CLOTH[1], 0xd8c094, t), 0.9 + 0.08 * sin(a * 6))),
    bone: 0,
  });
  C.drape({
    seg: 34,
    rows: [0, 0.25, 0.55, 0.82, 1],
    inside: 0x2a1c12,
    P: (t, a) => {
      const L = 0.42 + 0.15 * (0.5 - 0.5 * cos(a)) + rag(a, 9, 0.17),
        r = (0.155 + 0.17 * sin(min(1, t * 1.1) * PI * 0.55)) * (1 + 0.14 * t * sin(a * 8 + 1));
      return [sin(a) * r, 0.17 - t * L, cos(a) * r - 0.1 * t * t];
    },
    col: (t, a) => shade(mix(CLOTH[1], t > 0.8 ? 0x5a4028 : CLOTH[0], t * 0.9), 0.86 + 0.16 * sin(a * 8 + 1)),
    bone: (t) => chain([0, 3, 4], 0.1 + t * 1.9),
  });
  hoop(C, [0, 0.165, 0.005], [0, 1, 0], 0.172, 0.018, 4, 18, gold, 0);
  hoop(C, [0, 0.13, 0.008], [0, 1, 0], 0.178, 0.013, 4, 18, () => mix(0x5a3a1c, 0xa8783a, 0.5), 0);
  for (const s of [1, -1]) {
    // stole
    C.leaf({
      n: 7,
      m: 4,
      back: 1,
      th: 0,
      flip: -1,
      P: (u, v) => [s * (0.075 + 0.05 * u + 0.12 * u ** 2.4) + v * (0.043 + 0.012 * u), 0.46 - 0.77 * u, 0.125 + 0.15 * min(1, u / 0.2) ** 0.8 + 0.02 * u * sin(u * 9)],
      front: (u, v) => (abs(v) > 0.4 ? mix(...GOLD, 0.55 + 0.4 * abs(v)) : mix(0xb8863a, CLOTH[1], 0.55 + 0.4 * sin(u * 26))),
      rear: () => CLOTH[0],
      bone: (u) => chain([0, 3, 4], max(0, u * 2.2 - 0.6)),
    });
    for (let i = 0; i < 5; i++) {
      const x = s * 0.245 + (i - 2) * 0.023;
      C.ray([x, -0.305, 0.28], [x + (i - 2) * 0.008, -0.42 - 0.02 * (i % 2), 0.28], 0.011, 0.007, [1, 0, 0], ...GOLD, 4, 0.3);
    }
    // cuffs, and rags hanging off them
    hoop(C, [s * 0.118, 0.142, 0.285], [-s * 0.55, -0.25, 0.8], 0.1, 0.016, 4, 14, gold, 5);
    for (let i = 0; i < 3; i++) C.ray([s * (0.15 + i * 0.03), 0.06, 0.27 - i * 0.03], [s * (0.16 + i * 0.04), -0.07 - (i % 2) * 0.05, 0.25 - i * 0.03], 0.026, 0.006, [1, 0, 0], CLOTH[1], CLOTH[0], 5, 0.3);
    for (const q of [0.35, 0.6]) hoop(C, add([s * 0.13, 0.15, 0.25], [-s * 0.09, 0.1, 0.08], q), [-s * 0.09, 0.1, 0.08], 0.046, 0.013, 3, 9, gold, 5);
    C.links([s * 0.07, 0.19, 0.33], [0.02, 0.13, 0.37], 0.015, 0.011, ...GOLD, 5);
  }
  // the censer
  const O = [0.02, 0.13, 0.37];
  hoop(C, add(O, [0, -0.012, 0]), [0, 0, 1], 0.022, 0.007, 3, 8, gold, 16);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5;
    C.links(add(O, [0, -0.03, 0]), add(O, [sin(a) * 0.085, -0.25, cos(a) * 0.085]), 0, 0.008, ...GOLD, 16);
  }
  turned(
    C,
    add(O, [0, -0.4, 0]),
    [
      [0, 0],
      [0.055, 0.004],
      [0.045, 0.022],
      [0.02, 0.04],
      [0.055, 0.065],
      [0.088, 0.115],
      [0.09, 0.14],
      [0.07, 0.17],
      [0.062, 0.2],
      [0.032, 0.24],
      [0.036, 0.27],
      [0.012, 0.31],
      [0, 0.33],
    ],
    9,
    (u, q) => mix(...GOLD, 0.35 + 0.35 * q[1] + 0.3 * (Math.round(u * 12) % 2)),
    16,
  );
  // wings: two pairs, moulting
  const W = new Raw();
  for (const s of [1, -1])
    for (const [B, base, phi, S, back] of [
      [s > 0 ? [6, 7, 8] : [9, 10, 11], [0.09, 0.36, -0.15], 0.46, 1, 0.2],
      [s > 0 ? [12, 13] : [14, 15], [0.09, 0.26, -0.13], -0.38, 0.86, 0.12],
    ]) {
      const out = (x, y, z) => [s * (base[0] + (x * cos(phi) - y * sin(phi)) * S), base[1] + (x * sin(phi) + y * cos(phi)) * S, base[2] - x * back * S + z * S],
        edge = (t) => [0.62 * t, 0.2 * sin(min(1, t * 1.05) * PI * 0.66)];
      W.plumage({
        out,
        edge,
        bones: B,
        reach: B.length - 1.2,
        flip: -s,
        arm: { r: [0.05, 0.055, 0.042, 0.016], k: 5, col: (u, q) => mix(0xc4b8a6, 0xfffdf6, 0.6 + q[1]) },
        rows: [
          { n: 7, from: 1, to: 0.52, a0: 0.16, a1: -0.92, len: (q) => 0.66 - 0.2 * q, w: 0.066, z: -0.02, front: quill(0.7), lag: 0.4, torn: 3, seg: 3 },
          { n: 4, from: 0.55, to: 0.1, a0: -0.8, a1: -1.4, len: 0.36, w: 0.066, z: -0.07, front: quill(0.5), lag: 0.3, torn: 3 },
          { n: 6, from: 0.96, to: 0.12, a0: -0.2, a1: -1.15, len: 0.26, w: 0.058, z: 0.025, front: quill(0.45), lag: 0.12, seg: 2 },
        ],
      });
    }
  models.choir = [
    {
      cell: 0.0075,
      tris: 460,
      span: 0.45,
      center: [0, Y, Z + 0.08],
      prims: mask,
      ao: 0.2,
      keep: (p, n) => p[0] * n[0] + (p[1] - Y) * n[1] + (p[2] - Z) * n[2] > -0.02,
    },
    D,
    { cell: 0.012, tris: 180, span: 0.55, center: [0, Y, 0], prims: skull, ao: 0.4, keep: (p, n) => p[0] * n[0] + (p[1] - Y) * n[1] + (p[2] - Z) * n[2] > -0.03 },
    { cell: 0.014, tris: 320, span: 0.55, center: [0, 0.25, 0.1], prims: body, ao: 0.5 },
    { cell: 0.0065, tris: 240, span: 0.3, center: [0, 0.24, 0.32], prims: hands, ao: 0.4, line: false },
    { cell: 0.012, tris: 220, span: 0.55, center: [0, -0.28, 0.05], prims: legs, ao: 0.4 },
    C,
    H,
    W,
  ];
}

/* ---------- Gilded Votary: carries the light for others ---------- */
{
  const Y = 1.98,
    Z = 0.06,
    white = { color: PORC, bone: 2 },
    mask = [
      ell(0.148, 0.2, 0.15, { ...white, p: [0, Y + 0.02, Z] }),
      ell(0.085, 0.13, 0.11, { ...white, p: [0, Y - 0.11, Z + 0.025], k: 0.1 }),
      cap([0, Y + 0.05, Z + 0.146], [0, Y - 0.055, Z + 0.165], 0.011, 0.018, { ...white, k: 0.03 }),
      ell(0.045, 0.026, 0.03, { ...white, p: [0.062, Y + 0.03, Z + 0.142], sub: true, k: 0.045, mirror: true }),
    ],
    D = new Raw(false),
    seam = (P, pts, bone, w = 0.006, col = 0xd89c34) =>
      D.paint(
        P,
        pts.map(([x, y], i) => [x, y, i === 0 || i === pts.length - 1 ? w * 0.35 : w]),
        col,
        bone,
      );
  seam(mask, [[-0.05, Y + 0.2], [-0.03, Y + 0.13], [-0.055, Y + 0.08], [-0.02, Y + 0.02]], 2);
  seam(mask, [[0.07, Y + 0.17], [0.045, Y + 0.1], [0.075, Y + 0.05]], 2);
  seam(mask, [[0.09, Y - 0.02], [0.055, Y - 0.08], [0.062, Y - 0.14]], 2);
  // sunburst: openwork behind the head
  const S = new Raw(),
    sun = (a, r, z = 0) => [sin(a) * r, Y + 0.06 + cos(a) * r, -0.1 + z],
    F = (a, r, h) => sun(a, r, h),
    wide = 2.15;
  S.band(F, 0.225, 0.262, 0.014, 18, (i) => mix(...GOLD, i % 2 ? 0.9 : 0.6), 2, -wide, wide);
  S.band(F, 0.36, 0.4, 0.016, 22, (i) => mix(...GOLD, i % 2 ? 0.95 : 0.65), 2, -wide, wide);
  for (let i = 0; i < 13; i++) {
    const a = ((i - 6) / 6) * wide * 0.98,
      L = i === 6 ? 0.8 : i % 3 === 0 ? 0.64 : i % 2 ? 0.52 : 0.57;
    S.ray(sun(a, 0.24), sun(a, 0.38), 0.016, 0.012, sun(a + PI / 2, 1).map((v, k) => v - sun(0, 0)[k] * (k === 1 ? 1 : 0)), ...GOLD, 2, 0.5);
    S.ray(sun(a, 0.38), sun(a, L), i % 3 ? 0.024 : 0.036, 0.016, sub(sun(a + 0.1, 0.4), sun(a - 0.1, 0.4)), GOLD[0], 0xffe08a, 2, 0.22);
    if (i < 12)
      hoop(S, sun(a + wide / 12, 0.312), [0, 0, 1], 0.03, 0.0085, 3, 7, gold, 2);
  }
  const steel = (o) => ({ color: STEEL, ...o }),
    coif = [
      ell(0.17, 0.215, 0.17, { p: [0, Y + 0.015, 0.0], color: MAIL, bone: 2 }),
      cap([0, Y - 0.16, 0], [0, Y - 0.32, 0], 0.115, 0.17, { color: MAIL, k: 0.06, bone: 1 }),
      ell(0.14, 0.2, 0.2, { p: [0, Y, Z + 0.12], sub: true, k: 0.012 }),
    ],
    cuirass = [
      ell(0.285, 0.23, 0.2, steel({ p: [0, 1.5, 0.02], bone: 1 })),
      cap([0, 1.5, 0.09], [0, 1.3, 0.1], 0.13, 0.1, steel({ k: 0.12, bone: 1 })),
      cap([0, 1.36, 0], [0, 1.1, 0], 0.19, 0.185, steel({ k: 0.09, bone: 0 })),
      cyl(0.19, 0.155, 0.12, 0.02, steel({ p: [0, 1.74, 0.01], bone: 1, k: 0.02 })), // gorget
      tor(0.156, 0.018, { p: [0, 1.805, 0.01], color: GOLD, bone: 1 }),
      tor(0.192, 0.028, { p: [0, 1.13, 0], color: HIDE, bone: 0 }),
      tor(0.2, 0.026, { p: [0, 1.045, 0.01], r: [0.1, 0, 0.12], color: HIDE, bone: 0 }),
    ];
  // gold filigree and breaks on the breastplate
  const chestOf = cuirass.slice(0, 3);
  for (const s of [-1, 1]) {
    seam(chestOf, [[0, 1.68], [s * 0.07, 1.63], [s * 0.15, 1.61], [s * 0.2, 1.55]], 1, 0.013, 0xe6b250);
    seam(chestOf, [[0, 1.4], [s * 0.06, 1.43], [s * 0.13, 1.4], [s * 0.2, 1.42]], 1, 0.012, 0xe6b250);
    seam(chestOf, [[s * 0.03, 1.62], [s * 0.07, 1.57], [s * 0.04, 1.52], [s * 0.015, 1.55]], 1, 0.008, 0xe6b250);
    for (let i = 0; i < 3; i++) seam(chestOf, [[s * (0.03 + i * 0.045), 1.38], [s * (0.05 + i * 0.05), 1.31], [s * (0.05 + i * 0.045), 1.22]], 1, 0.008, 0xe6b250);
  }
  seam(chestOf, [[0, 1.69], [0, 1.56], [0, 1.42], [0, 1.2]], 1, 0.016, 0xe6b250);
  seam(chestOf, [[-0.1, 1.58], [-0.13, 1.52], [-0.09, 1.48], [-0.12, 1.43]], 1, 0.0055);
  seam(chestOf, [[0.16, 1.56], [0.12, 1.51], [0.15, 1.46]], 1, 0.0055);

  // pauldrons: a great shell with a gold lip and a lion on it, then three lames
  const shell = [
      ell(0.225, 0.19, 0.225, steel({ p: [0.42, 1.655, 0], r: [0, 0, -0.35], bone: [6, 3], mirror: true })),
      box(1.2, 0.3, 1.2, 0.01, { p: [0.4, 1.445, 0], r: [0, 0, -0.35], sub: true, mirror: true }),
      ell(0.18, 0.15, 0.18, { p: [0.4, 1.62, 0], r: [0, 0, -0.35], sub: true, mirror: true }),
    ],
    lip = [
      tor(0.2, 0.024, { p: [0.4, 1.598, 0], r: [0, 0, -0.35], color: GOLD, bone: [6, 3], mirror: true }),
      cap([0.27, 1.72, -0.17], [0.27, 1.76, 0.15], 0.028, 0.028, { color: GOLD, bone: [6, 3], mirror: true }),
      sphere(0.05, { p: [0.5, 1.69, 0.175], color: GOLD, bone: [6, 3], mirror: true }),
      ell(0.085, 0.085, 0.03, { p: [0.475, 1.7, 0.155], r: [0, 0.35, 0], color: GOLD, bone: [6, 3], mirror: true, disp: (x, y) => 0.013 * cos(Math.atan2(y, x) * 8) }),
      cyl(0.07, 0.07, 0.03, 0.008, { p: [0.265, 1.6, 0.185], r: [PI / 2, 0, 0], color: GOLD, bone: 1, mirror: true }),
      sphere(0.028, { p: [0.265, 1.6, 0.205], color: GOLD, bone: 1, mirror: true }),
    ];
  const E = [-0.6, 1.3, 0.04],
    Fz = [-0.58, 1.27, 0.42],
    arm = (sh, el, wr, b0, b1) => {
      const up = (t) => add(sh, sub(el, sh), t),
        lo = (t) => add(el, sub(wr, el), t);
      return [
        cap(sh, el, 0.07, 0.062, { color: MAIL, bone: b0 }),
        cap(up(0.35), up(0.8), 0.088, 0.08, steel({ bone: b0, disp: (x, y, z) => 0.007 * sin((y + x) * 90) })),
        sphere(0.088, steel({ p: el, bone: b0 })),
        sphere(0.04, { p: add(el, [sh[0] < 0 ? -0.07 : 0.07, 0, -0.03]), color: GOLD, bone: b0 }),
        cap(lo(0.25), lo(0.78), 0.074, 0.088, steel({ bone: b1 })),
        cap(lo(0.74), lo(0.8), 0.096, 0.096, { color: GOLD, bone: b1 }),
      ];
    },
    L1 = [0.42, 1.55, 0.02],
    L2 = [0.56, 1.28, 0.12],
    L3 = [0.36, 1.22, 0.42],
    arms = [...arm([-0.42, 1.55, 0], E, Fz, 3, 4), ...arm(L1, L2, L3, 6, 6)],
    glove = (c, b, s) => [
      ell(0.06, 0.066, 0.062, steel({ p: c, bone: b })),
      ...[0, 1, 2, 3].map((i) => cap(add(c, [s * 0.045, 0.045 - i * 0.03, 0.035]), add(c, [-s * 0.03, 0.045 - i * 0.03, 0.062]), 0.02, 0.018, steel({ bone: b, k: 0.004 }))),
      cap(add(c, [-s * 0.045, 0.03, 0.0]), add(c, [-s * 0.035, 0.05, 0.05]), 0.019, 0.016, steel({ bone: b, k: 0.004 })),
    ],
    fists = [...glove(Fz, 4, 1), ...glove(L3, 6, -1)];
  // legs, both the same, one bone pair each
  const leg = (s, b) => {
      const H = [s * 0.15, 0.98, 0],
        K = [s * 0.2, 0.55, 0.05],
        A = [s * 0.22, 0.13, 0];
      return [
        cap(H, K, 0.118, 0.088, steel({ bone: b })),
        cap(add(H, [0, -0.05, 0.05]), add(K, [0, 0.12, 0.03]), 0.1, 0.075, steel({ k: 0.03, bone: b })),
        cap([s * 0.2, 0.68, 0.045], [s * 0.2, 0.66, 0.047], 0.104, 0.104, { color: GOLD, bone: b }),
        cap([s * 0.2, 0.47, 0.04], A, 0.086, 0.062, steel({ bone: b + 1 })),
        ell(0.088, 0.1, 0.075, steel({ p: add(K, [0, 0.01, 0.06]), bone: b + 1 })),
        cap(add(K, [-0.075, 0.075, 0.075]), add(K, [0.075, 0.075, 0.075]), 0.022, 0.022, { color: GOLD, bone: b + 1 }),
        cap(add(K, [0, 0.075, 0.13]), add(K, [0, -0.1, 0.105]), 0.015, 0.012, { color: GOLD, bone: b + 1 }),
        cap([s * 0.205, 0.42, 0.115], [s * 0.22, 0.17, 0.065], 0.012, 0.01, { color: GOLD, bone: b + 1 }),
        cap([s * 0.22, 0.15, 0], [s * 0.22, 0.135, 0], 0.076, 0.076, { color: GOLD, bone: b + 1 }),
        cap([s * 0.22, 0.07, 0.0], [s * 0.245, 0.045, 0.23], 0.066, 0.03, steel({ bone: b + 1, k: 0.03, disp: (x, y, z) => 0.005 * sin(z * 95) })),
        box(1, 0.2, 1, 0.005, { p: [s * 0.22, -0.095, 0], sub: true }),
      ];
    },
    legs = [...leg(-1, 11), ...leg(1, 13)];

  const C = new Raw(),
    fold = (a) => 0.6 * sin(a * 9) + 0.4 * sin(a * 5 + 1);
  // mail skirt, then plates over it
  C.drape({
    seg: 24,
    rows: 2,
    P: (t, a) => {
      const r = 0.2 + 0.1 * t;
      return [sin(a) * r * 1.05, 1.06 - (0.3 + 0.03 * cos(a * 12)) * t, cos(a) * r];
    },
    col: (t, a) => mix(...MAIL, 0.35 + 0.35 * ((Math.round((a / TAU) * 24) + Math.round(t * 2)) % 2)),
    bone: (t) => chain([0, 7], t * 0.8),
  });
  for (const s of [-1, 1])
    for (const [a, w, l] of [
      [0.95, 0.42, 0.3],
      [1.85, 0.45, 0.32],
    ])
      C.leaf({
        n: 3,
        m: 2,
        back: 1,
        th: 0.02,
        flip: -1,
        P: (u, v) => {
          const b = s * a + v * w * (1 - 0.35 * u ** 3),
            r = 0.225 + 0.13 * u;
          return [sin(b) * r * 1.08, 1.08 - l * u, cos(b) * r];
        },
        front: (u, v) => (u > 0.9 || (abs(v) === 1 && u > 0.2) ? mix(...GOLD, 0.75) : mix(...STEEL, 0.9 - u * 0.4)),
        rear: () => MAIL[0],
        bone: (u) => chain([0, 7], u * 0.9),
      });
  // long rags of surcoat between and behind the legs
  const strip = (x, w, a0, l, z0, z1, bones, k = 1) =>
    C.leaf({
      n: 6,
      m: 4,
      back: 2,
      th: 0,
      flip: z1 > 0 ? -1 : 1,
      P: (u, v) => {
        const tear = u > 0.95 ? 0.11 * abs(sin(v * 5 + x * 9)) : 0;
        return [x + v * w * (1 + 0.4 * u) + a0 * u, 1.09 - l * u + tear, z0 + (z1 - z0) * u ** 0.9 + 0.022 * sin(u * 7 + v * 5) - (z1 > 0 ? 0.03 * v * v : -0.05 * v * v)];
      },
      front: (u, v) => trimmed(u, v, (u > 0.95 ? 0.55 : 1) * k * (0.92 + 0.1 * sin(v * 5))),
      rear: () => shade(CLOTH[0], 0.6),
      bone: (u) => chain(bones, u * 2),
    });
  strip(0, 0.1, 0, 0.9, 0.235, 0.36, [0, 8, 8]);
  strip(-0.2, 0.15, -0.1, 0.84, -0.2, -0.34, [0, 7, 7], 0.92);
  strip(0.2, 0.15, 0.1, 0.8, -0.2, -0.34, [0, 7, 7], 0.92);
  C.block([0, 1.0, 0.27], [0.06, 0, 0], [0, 0.07, 0.012], [0, 0, 0.014], ...GOLD, 0);
  C.ray([0.12, 1.04, 0.245], [0.15, 0.62, 0.33], 0.018, 0.008, [1, 0, 0], ...HIDE, 8, 0.2);
  // cape, in ribbons at the foot
  C.leaf({
    n: 6,
    m: 10,
    back: 3,
    th: 0,
    P: (u, v) => {
      const w = 0.27 + 0.32 * u;
      return [
        v * w,
        1.72 - 1.36 * u + (u > 0.95 ? 0.3 * abs(sin(v * 8.3 + 0.5)) : 0) + 0.05 * cos(v * PI) * u,
        -0.15 - 0.12 * (1 - v * v) - 0.36 * u ** 1.2 * (1 - 0.35 * v * v) + 0.045 * (0.3 + u) * cos(v * PI * 4),
      ];
    },
    front: (u, v) => (abs(v) > 0.95 ? mix(...GOLD, 0.7) : shade(mix(0xe6d9bf, 0x80633c, u * 0.95), (u > 0.95 ? 0.55 : 1) * (0.84 + 0.2 * (0.5 - 0.5 * cos(v * PI * 4))))),
    rear: () => 0x5a4630,
    flip: 1,
    bone: (u) => chain([9, 10], u * 1.7),
  });
  // stub wings: gold cast at the shoulder, real feathers below, folded
  const W = new Raw();
  for (const s of [-1, 1]) {
    const phi = 0.5,
      out = (x, y, z) => [s * (0.26 + x * cos(phi) - y * sin(phi)), 1.68 + x * sin(phi) + y * cos(phi), -0.2 - x * 0.3 + z],
      edge = (t) => [0.34 * t, 0.17 * sin(min(1, t * 1.05) * PI * 0.72)],
      B = [s < 0 ? 15 : 16];
    W.plumage({
      out,
      edge,
      bones: B,
      flip: -s,
      arm: { r: [0.05, 0.062, 0.05, 0.03], k: 5, col: gold },
      rows: [
        { n: 5, from: 0.98, to: 0.35, a0: -1.0, a1: -1.95, len: (q) => 0.72 - 0.22 * q, w: 0.066, z: -0.03, front: quill(0.6), torn: 3 },
        { n: 5, from: 1, to: 0.15, a0: -0.6, a1: -1.75, len: 0.3, w: 0.06, z: 0.02, front: (u, v) => mix(...GOLD, 0.25 + u * 0.8 - (v ? 0.12 : 0)), seg: 2 },
      ],
    });
    W.ray(out(0.3, 0.16, 0.02), out(0.33, 0.36, 0.0), 0.05, 0.04, [1, 0, 0], ...GOLD, B[0], 0.3);
  }
  // halberd
  const X = -0.58,
    ZS = 0.42,
    sp = (x, y, z = 0) => [X + x, y, ZS + z],
    P = new Raw();
  P.tube([sp(0, 0.2), sp(0, 1.4), sp(0, 2.3)], 0.026, 6, (u, q) => mix(0x17100c, 0x4a3426, 0.4 + 0.5 * q[0]), 5);
  P.ray(sp(0, 0.34), sp(0, -0.06), 0.05, 0.05, [1, 0, 0], ...GOLD, 5, 0.35);
  for (const y of [0.4, 0.95, 1.55, 2.2]) turned(P, sp(0, y - 0.05), [[0.027, 0], [0.042, 0.02], [0.034, 0.05], [0.042, 0.08], [0.027, 0.1]], 6, gold, 5);
  // a wire wound round the grip
  for (const [a, b] of [
    [0.55, 0.9],
    [1.62, 2.1],
  ])
    P.tube(
      Array.from({ length: 12 }, (_, i) => sp(sin(i * 1.2) * 0.032, a + ((b - a) * i) / 11, cos(i * 1.2) * 0.032)),
      0.008,
      3,
      gold,
      5,
    );
  P.ray(sp(0, 2.62), sp(0, 3.42), 0.075, 0.03, [1, 0, 0], 0xd9d4c8, 0xffffff, 5, 0.25);
  P.ray(sp(0, 2.25), sp(0, 2.86), 0.07, 0.05, [1, 0, 0], ...GOLD, 5, 0.5);
  const blade = [
      poly([[-0.05, 2.36], [-0.16, 2.34], [-0.3, 2.2], [-0.42, 2.12], [-0.46, 2.36], [-0.44, 2.6], [-0.34, 2.9], [-0.24, 2.76], [-0.12, 2.72], [-0.05, 2.7]].map(([x, y]) => [x, y - 2.5]), 0.05, 0.006, 0.05, {
        p: [X, 2.5, ZS],
        color: 0xe3b04e,
        bone: 5,
        tint: (x) => (x < X - 0.33 ? [1.6, 1.9, 3.4] : 1), // the edge is steel
      }),
      sphere(0.055, { p: [X - 0.2, 2.6, ZS], sub: true }),
      sphere(0.04, { p: [X - 0.22, 2.44, ZS], sub: true }),
    ],
    hook = [
      poly([[0.04, 2.42], [0.14, 2.44], [0.3, 2.34], [0.26, 2.52], [0.34, 2.72], [0.18, 2.62], [0.04, 2.64]].map(([x, y]) => [x, y - 2.5]), 0.045, 0.006, 0.05, {
        p: [X, 2.5, ZS],
        color: 0xe3b04e,
        bone: 5,
      }),
    ];
  models.votary = [
    { cell: 0.0085, tris: 300, span: 0.4, center: [0, Y, Z], prims: mask, ao: 0.2 },
    D,
    { cell: 0.014, tris: 130, span: 0.6, center: [0, Y, 0], prims: coif, ao: 0.4 },
    { cell: 0.016, tris: 420, span: 0.7, center: [0, 1.4, 0], prims: cuirass, ao: 0.5 },
    { cell: 0.015, tris: 260, span: 0.8, center: [0, 1.6, 0], prims: shell, ao: 0.4 },
    { cell: 0.012, tris: 420, span: 0.8, center: [0, 1.64, 0], prims: lip, ao: 0.4 },
    { cell: 0.013, tris: 560, span: 0.9, center: [0, 1.4, 0.15], prims: arms, ao: 0.5 },
    { cell: 0.0085, tris: 300, span: 0.9, center: [0, 1.25, 0.42], prims: fists, ao: 0.4, line: false },
    { cell: 0.013, tris: 860, span: 0.8, center: [0, 0.55, 0.05], prims: legs, ao: 0.5 },
    { cell: 0.012, tris: 200, span: 0.6, center: [X, 2.5, ZS], prims: blade, ao: 0 },
    { cell: 0.012, tris: 90, span: 0.6, center: [X, 2.5, ZS], prims: hook, ao: 0 },
    C,
    S,
    W,
    P,
  ];
}

sculpt('folk', models, { skinned: true });
