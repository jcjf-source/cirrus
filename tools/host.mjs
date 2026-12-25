// Sculpts the tall creatures of light on the bones in js/hostrig.js: the Gilded Votary, the Solarius Champion, the Weeping Sentinel,
// the Halo Weaver, the Choirling, the Candlemother, the Bellbearer and the Stained Seraph. They follow concept-art/mobs/turnarounds. js/host.js moves them.
//   node tools/host.mjs            all of them, on as many threads as the machine can spare
//   node tools/host.mjs votary     only this one
import { ell, cap, box, tor, cyl, poly, field, place, solid as K_solid, sphere } from './sculpt.mjs';
import { BONES as B, FRAMES, GEAR, LOW, SHIELD, SIZE, TORSO, WING, WING2, WING3 } from '../js/hostrig.js';
import * as K from './armour.mjs';
import { many } from './many.mjs';
import { Raw, add, chain, engraved, mix as blend, shade, ss, sub, unit } from './raw.mjs';
const { max, min, abs, hypot, sin, cos, atan2, PI } = Math;
const TAU = PI * 2,
  { SIDES, R_L, mix, step, bump, clamp, metal, two, cut, grow, strand, inTorso, inHips, headPart, HP, Y, A, W } = K;

const only = (b) => () => ({ [B[b]]: 1 }); // the kit only knows the gladiator's bones

/* ---------- what they are made of ---------- */
const GOLD = [0x7d5520, 0xd9a548],
  GILT = metal([0x8a6024, 0xc99640], 0),
  CREAM = { color: [0x8d7a5a, 0xe2d5bb] },
  PORC = { color: [0xcfc8bd, 0xfffdf8] },
  STEEL = (k = 1) => ({
    n: 1,
    iron: metal([0x8f8c88, 0xbcb8b1], 0.22 * k),
    iron2: metal([0x9b9892, 0xc9c5bd], 0.22 * k),
    trim: GILT,
    cloth: CREAM,
  });
const gold = (u, q) => blend(...GOLD, 0.55 + 0.45 * (q?.[1] ?? 0));
// budgets were set for the gladiator, who is always close; these are met by the handful
const thin = (parts, k) => parts.filter((p) => !p.prims || p.prims.length).map((p) => (p.tris ? { ...p, tris: max(16, Math.round(p.tris * k)) } : p));
const raw = (R, o = {}) => ({ mesh: R.mesh, line: R.line, ...o });

/* ---------- wings, folded behind them ---------- */
// The arm rises from the shoulder blade to the fold and comes down again; feathers hang from it, the longest from the far end.
// size: how much bigger than the bones suggest. cast: how much of the arm is gold rather than feather.
function wing(s, { size = 1, long = 1, cast = 0, tip, base, back = 0.0, rows = 3, torn = 0 }) {
  const R = new Raw(false),
    B2 = [B['wi' + R_L(s)], B['wj' + R_L(s)]],
    o = WING.root,
    f = WING.fold;
  // its own flat space: x outwards, y up, z towards whoever stands behind
  const at = (x, y, z) => [s * (o[0] + x * size), TORSO + o[1] + y * size, o[2] - 0.05 - 0.3 * x * size - back * x - z * size];
  const fx = f[0] - o[0],
    fy = f[1] - o[1],
    edge = (t) => {
      // up to the fold, over it and down
      const k = 2 * t;
      return t < 0.5 ? [fx * k, fy * sin((k * PI) / 2)] : [fx + 0.16 * (k - 1), fy - 0.17 * (k - 1) ** 1.7];
    };
  const vane = (i, u, v, k) => {
    const c = shade(blend(...base, 0.1 + u * 1.15), (v === 0 ? 1.08 : v < 0 ? 0.92 : 0.7) * (0.92 + 0.13 * sin(i * 2.4)) * k * (0.62 + 0.38 * ss(0.05, 0.5, u)));
    return tip ? blend(c, tip[0], ss(tip[1], 1, u) * (0.5 + 0.5 * sin(i * 1.7 + 1) ** 2)) : c;
  };
  const row = (n, from, to, a0, a1, len, w, z, k, seg = 3) =>
    R.plumage({
      out: at,
      edge,
      bones: B2,
      reach: 1.5,
      flip: s,
      rows: [{ n, from, to, a0, a1, len, w, z, seg, lag: 0.25, bend: -0.05, front: (u, v, i) => vane(i, u, v, k), torn }],
    });
  row(8, 1, 0.5, -1.12, -1.5, (q) => long * (1.12 - 0.3 * q), 0.052, 0, 0.92, 4);
  row(6, 0.55, 0.08, -1.5, -1.68, (q) => long * (0.78 - 0.34 * q), 0.055, 0.012, 0.94);
  if (rows > 1) row(9, 1, 0.1, -0.98, -1.6, (q) => long * (0.62 - 0.22 * q), 0.05, 0.045, 1.06, 2);
  R.metal = cast ? 1 : 0;
  const c3 = cast ? (u, v) => blend(...GOLD, 0.2 + 0.75 * u - (v ? 0.15 : 0)) : undefined;
  if (rows > 2)
    R.plumage({ out: at, edge, bones: B2, reach: 1.5, flip: s, rows: [{ n: 9, from: 1, to: 0.06, a0: -0.75, a1: -1.6, len: 0.3, w: 0.05, z: 0.055, seg: 2, lag: 0.1, bend: 0, front: c3 ?? ((u, v, i) => vane(i, u * 0.5, v, 1.08)) }] });
  const G = [];
  for (let i = 0; i <= 9; i++) G.push([...at(...edge(i / 9), 0.035)]);
  R.tube(
    G,
    G.map((_, i) => (0.03 + 0.03 * sin((PI * (i + 1.2)) / 11)) * size),
    6,
    cast ? gold : (u, q) => blend(...base, 0.75 + 0.3 * q[1]),
    (u) => chain(B2, u * 1.5),
  );
  if (cast) {
    // scrolls cast along the arm, curling up at the fold
    for (const [t, r, a] of [
      [0.16, 0.05, 0],
      [0.32, 0.065, 1],
      [0.5, 0.085, 2],
      [0.72, 0.055, 1],
    ]) {
      const [x, y] = edge(t);
      R.tube(
        Array.from({ length: 10 }, (_, i) => {
          const q = i / 9,
            b = 0.6 + q * 5.2;
          return at(x - 0.01 + cos(b) * r * (1 - q * 0.75), y + r * 0.4 + sin(b) * r * (1 - q * 0.75), 0.06 + 0.012 * a);
        }),
        Array.from({ length: 10 }, (_, i) => 0.017 * (1 - (i / 9) * 0.5) * size),
        4,
        gold,
        chain(B2, t * 1.5),
      );
    }
    for (const t of [0.42, 0.54, 0.66]) {
      const [x, y] = edge(t);
      R.ray(at(x, y, 0.03), at(x + 0.05 + 0.1 * (t - 0.4), y + 0.13, 0.01), 0.03 * size, 0.02, [1, 0, 0], ...GOLD, chain(B2, t * 1.5), 0.3);
    }
  }
  R.metal = 0;
  return R;
}

/* ---------- halos: written round the back of the head, in the head's own upright space ---------- */
const HY = FRAMES[B.head].o[1];
const CROWN = [0, HY + 0.17, -0.17];
const halo = (R, { r = 0.2, w = 0.024, from = 0, to = TAU, n = 28, d = 0.011, c = CROWN, bone = B.head, tilt = 0 }) => {
  const F = (a, q, h) => {
    const y = cos(a) * q,
      z = h;
    return [c[0] + sin(a) * q, c[1] + y * cos(tilt) - z * sin(tilt), c[2] + y * sin(tilt) + z * cos(tilt)];
  };
  R.band(F, r - w, r + w, d, n, (i, side) => blend(...GOLD, side < 2 ? (i % 2 ? 0.95 : 0.6) : 0.35), bone, from, to);
  return F;
};
const rays = (R, F, r, list, bone = B.head) => {
  for (const [a, l, w = 0.022] of list) R.ray(F(a, r, 0), F(a, r + l, 0), w, w * 0.6, sub(F(a + 0.1, r, 0), F(a, r, 0)), ...GOLD, bone, 0.18);
};
const chainOf = (R, pts, bone, w = 0.012, col = GOLD) => {
  for (let i = 1; i < pts.length; i++) R.links(pts[i - 1], pts[i], 0, w, ...col, bone, w * 3.4);
};

/* ---------- cloth hanging from the shoulders: cape, then train ---------- */
function cloak({ w0 = 0.2, w1 = 0.46, len = 1.35, seed = 0, base, trim = GOLD, ribbons = 5, y = 0.5, z = -0.17, out = 0.34 }) {
  const C = new Raw(false),
    o = [0, TORSO + y, z];
  C.leaf({
    n: 7,
    m: 12,
    back: 6,
    th: 0,
    gap: 0.012,
    P: (u, v) => {
      const w = w0 + (w1 - w0) * u ** 0.8,
        tear = u > 0.8 ? ((u - 0.8) / 0.2) * (0.2 * abs(sin(v * ribbons + seed)) + 0.1 * abs(sin(v * ribbons * 2.7 + seed * 2))) : 0;
      return [
        v * w,
        o[1] - (len - tear * len) * u + 0.045 * (1 - v * v) * (1 - u) - 0.05 * v * v,
        o[2] - 0.06 * (1 - v * v) - out * u ** 1.15 * (1 - 0.3 * v * v) + 0.034 * (0.25 + u) * cos(v * PI * 4 + seed),
      ];
    },
    front: (u, v) => (abs(v) > 0.93 && u < 0.9 ? blend(...trim, 0.7) : shade(blend(base[1], base[0], u ** 1.1), (u > 0.95 ? 0.6 : 1) * (0.93 + 0.07 * cos(v * PI * 4 + seed)))),
    rear: (u) => shade(base[0], 0.55 - 0.15 * u),
    flip: 1,
    bone: (u) => chain([B.torso, B.cape, B.train], u < 0.06 ? 0 : 0.6 + u * 1.5),
  });
  return C;
}
// a long panel in front, embroidered, its edges bound in gold
function tabard({ w = 0.105, len = 0.8, y = 0.03, z0 = 0.19, z1 = 0.27, base, bone = B.front, a0 = 0, flare = 0.3, tail = 0.1, plain = 0 }) {
  const C = new Raw(false),
    dir = a0 ? unit([sin(a0), 0, cos(a0)]) : [0, 0, 1],
    across = [dir[2], 0, -dir[0]],
    P = (u, v, h = 0) => {
      const r = mix(z0, z1, u ** 0.8) + h - 0.02 * v * v + 0.012 * sin(u * 6 + v * 3) * u,
        x = v * w * (1 + flare * u),
        tear = u > 0.9 ? tail * (0.35 + 0.65 * abs(sin(v * 6.5 + a0 * 3))) * (1 - abs(v) * 0.4) * ((u - 0.9) / 0.1) : 0;
      return [dir[0] * r + across[0] * x, HP + y - (len - tear) * u, dir[2] * r + across[2] * x];
    };
  C.leaf({
    n: 8,
    m: 6,
    back: 2,
    th: 0,
    P,
    front: (u, v) => (abs(v) > 0.99 && !plain ? blend(...GOLD, 0.8) : shade(blend(base[1], base[0], u ** 1.6), (u > 0.97 ? 0.6 : 1) * (0.9 + 0.1 * cos(v * 5)))),
    rear: () => shade(base[0], 0.5),
    flip: -1,
    bone: (u) => [[bone, clamp(u * 9)], [B.hips, 1 - clamp(u * 9)]],
  });
  // the embroidery: a stem that winds down the middle, with a leaf at every turn
  if (plain) return C;
  const N = 9;
  for (let i = 0; i < N; i++) {
    const u0 = 0.1 + (i / N) * 0.76,
      u1 = 0.1 + ((i + 1) / N) * 0.76,
      s = i % 2 ? 1 : -1,
      p = P(u0, -s * 0.22, 0.007),
      q = P(u1, s * 0.22, 0.007),
      m = P((u0 + u1) / 2 + 0.01, s * 0.62, 0.007);
    C.ray(p, q, 0.0075, 0.004, across, ...GOLD, bone, 0.5);
    C.ray(P((u0 + u1) / 2, 0, 0.007), m, 0.017, 0.004, [0, 1, 0], ...GOLD, bone, 0.55);
  }
  return C;
}

/* ---------- cloth and faces that more than one of them has ---------- */
// a skirt all the way round, torn at the foot. hem: whether it is bound in gold
const around = (a) => {
  const f = max(0, cos(a)),
    b = max(0, -cos(a)),
    s = sin(a);
  return [
    [B.front, f * f],
    [B.back, b * b],
    [s < 0 ? B.skR : B.skL, s * s],
  ];
};
function gown({ r0, r1, len, seg = 30, waves = 9, seed = 0, hem = 0, top = 0.1, tear = 1, sweep = 1, base = [0xf2e9d6, 0xc2b28f], inside = 0x4a3d2a }) {
  const Q = new Raw(false);
  Q.drape({
    seg,
    rows: hem ? [0, 0.1, 0.28, 0.5, 0.7, 0.868, 0.872, 0.97, 0.973, 1] : [0, 0.1, 0.28, 0.5, 0.72, 0.88, 1],
    P: (t, a) => {
      const fold = sin(a * waves + seed + 0.9 * sin(a * 2)),
        r = mix(r0, r1, t ** 0.85) * (1 + 0.06 * fold * t),
        torn = t > 0.9 ? tear * (0.05 * sin(a * 9 + seed) + 0.035 * sin(a * 23 + seed * 3)) * ((t - 0.88) / 0.12) : 0,
        // it trails: longer behind, and swept back
        y = HP + top - (len + sweep * 0.06 * -cos(a) + torn) * t;
      return [sin(a) * r * 1.04, y, cos(a) * r * 0.94 - sweep * 0.05 * t * t];
    },
    col: (t, a) => (hem && t > 0.87 && t < 0.971 ? blend(...GOLD, 0.3 + 0.6 * sin(a * 29) ** 2) : shade(blend(...base, t * 0.8), 0.8 + 0.22 * (0.5 + 0.5 * sin(a * waves + seed + 0.9 * sin(a * 2))))),
    bone: (t, a) => {
      const k = clamp((t - 0.05) * 3.2);
      return [[B.hips, 1 - k], ...around(a).map(([b, w]) => [b, w * k])];
    },
    inside,
  });
  return Q;
}
// a hood that falls onto the shoulders, and the way into it
const hoodD = (x, y, z) => {
  const q = ell(0.132, 0.155, 0.15, { p: [0, 0.155, -0.018] }).dist(x, y, z),
    n = hypot(x / 1.35, (z + 0.03) / 1.05) - mix(0.112, 0.17, step(0.1, -0.12, y)),
    k = 0.05,
    h = max(k - abs(q - max(n, y - 0.14, -0.16 - y)), 0) / k;
  return min(q, max(n, y - 0.14, -0.16 - y)) - (h * h * k) / 4;
},
  opening = (x, y, z) => max(-(hypot(x / 0.083, (y - 0.115) / (y > 0.115 ? 0.122 : 0.15)) - 1) * 0.08, -1);
const hoodSkin = (x, y) => ({ [B.head]: step(HY - 0.13, HY + 0.02, y), [B.torso]: 1 - step(HY - 0.13, HY + 0.02, y) });
// a quiet face with its eyes shut
const visage = (c) => [
  ell(0.086, 0.118, 0.1, { p: [0, 0.142, 0.012], ...c }),
  ell(0.056, 0.055, 0.056, { p: [0, 0.058, 0.05], ...c, k: 0.045 }), // jaw
  ell(0.03, 0.02, 0.024, { p: [0, 0.026, 0.084], ...c, k: 0.025 }), // chin
  ell(0.03, 0.022, 0.03, { p: [0.045, 0.108, 0.07], ...c, k: 0.03, mirror: true }), // cheekbones
  cap([0, 0.155, 0.11], [0, 0.1, 0.128], 0.0085, 0.0125, { ...c, k: 0.012 }), // nose
  cap([0.012, 0.098, 0.115], [0.013, 0.1, 0.112], 0.008, 0.008, { ...c, k: 0.008, mirror: true }),
  cap([0.0, 0.0715, 0.106], [0.018, 0.069, 0.099], 0.0062, 0.0035, { ...c, k: 0.006, mirror: true }), // lips
  cap([0.0, 0.0625, 0.105], [0.015, 0.0625, 0.099], 0.0062, 0.0035, { ...c, k: 0.005, mirror: true }),
];

/* ---------- polearms, standing upright in the right fist ---------- */
const sp = (x, y, z = 0) => [GEAR[0] + x, GEAR[1] + y, GEAR[2] + z];
function shaft(P, y0, y1, rings, wood = [0x1d120c, 0x5a3a28]) {
  P.metal = 0;
  P.tube([sp(0, y0), sp(0, (y0 + y1) / 2), sp(0, y1)], 0.0195, 6, (u, q) => blend(...wood, 0.45 + 0.5 * q[0]), B.gear);
  P.metal = 1;
  P.ray(sp(0, y0 + 0.06), sp(0, y0 - 0.2), 0.036, 0.036, [1, 0, 0], ...GOLD, B.gear, 0.35);
  for (const y of rings)
    P.tube(
      [0, 0.018, 0.04, 0.062, 0.08].map((q) => sp(0, y + q)),
      [0.021, 0.036, 0.026, 0.036, 0.021],
      6,
      gold,
      B.gear,
    );
  // a wire wound round it
  for (const [a, b] of [
    [y0 + 0.16, y0 + 0.62],
    [y1 - 0.62, y1 - 0.08],
  ])
    P.tube(
      Array.from({ length: 14 }, (_, i) => sp(sin(i * 1.15) * 0.025, a + ((b - a) * i) / 13, cos(i * 1.15) * 0.025)),
      0.006,
      3,
      gold,
      B.gear,
    );
}

/* ==================== the Gilded Votary ==================== */
function votary() {
  const S = STEEL(),
    parts = thin(
      [
        ...K.plate(S, 0, { cowled: false }),
        ...K.gauntlets(S),
        ...K.greaves(S),
      ],
      0.38,
    );
  // a mask with nothing on it, held to an iron cap
  const maskD = [
    ell(0.103, 0.142, 0.112, { p: [0, 0.133, 0.028], ...PORC }),
    ell(0.07, 0.07, 0.06, { p: [0, 0.055, 0.065], ...PORC, k: 0.05 }),
    ell(0.036, 0.026, 0.03, { p: [0.041, 0.153, 0.138], ...PORC, k: 0.03, sub: true, mirror: true }),
    cap([0, 0.17, 0.128], [0, 0.098, 0.146], 0.012, 0.016, { ...PORC, k: 0.03 }),
    box(1, 1, 0.4, 0.01, { p: [0, 0.1, -0.18], sub: true }),
  ];
  parts.push(
    headPart(maskD, 260, 0.0075, { ao: 0.35 }),
    headPart(
      [
        cut(ell(0.126, 0.146, 0.142, { p: [0, 0.158, -0.022] }).dist, (x, y, z) => max(z - 0.055 - 0.2 * abs(y - 0.15), 0.03 - y), metal([0x2b2a2d, 0x59575a], 0.4), [0, 0.31]),
        cap([0, 0.3, 0.04], [0, 0.16, -0.166], 0.011, 0.011, { ...metal([0x3a383b, 0x6a686a], 0.4), k: 0.01 }),
      ],
      130,
      0.009,
      { wear: 0.4 },
    ),
    headPart([cut(grow(ell(0.126, 0.146, 0.142, { p: [0, 0.158, -0.022] }).dist, 0.006), (x, y, z) => max(abs(z - 0.052 - 0.2 * abs(y - 0.15)) - 0.008, 0.03 - y), GILT, [0, 0.31])], 90, 0.007),
  );
  const crack = new Raw(false),
    M = K.inHead(maskD);
  for (const l of [
    [[0.03, 0.262], [0.022, 0.215], [0.052, 0.185], [0.044, 0.14], [0.066, 0.108]],
    [[0.022, 0.215], [-0.018, 0.196], [-0.03, 0.16]],
    [[-0.075, 0.13], [-0.045, 0.1], [-0.05, 0.062], [-0.022, 0.035]],
  ])
    crack.paint(M, l.map(([x, y], i) => [x * 0.94, HY + y * 0.94, 0.0028 * (i === l.length - 1 ? 0.3 : 1)]), 0x4a4038, B.head, 0.4, 0.002);
  // half a sun, cast in gold
  const H = new Raw(false);
  H.metal = 1;
  const F = halo(H, { r: 0.178, w: 0.016, from: -2.0, to: 2.0, n: 20 });
  halo(H, { r: 0.262, w: 0.014, from: -1.95, to: 1.95, n: 22 });
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.43;
    rays(H, F, 0.18, [[a, i % 2 ? 0.17 : i ? 0.24 : 0.33, i % 2 ? 0.017 : 0.024]]);
    if (i < 4) {
      const c = F(a + 0.215, 0.22, 0);
      H.tube(Array.from({ length: 7 }, (_, k) => add(add(c, [cos(k * 0.9) * 0.026, 0, 0]), [0, sin(k * 0.9) * 0.026, 0])), 0.006, 3, gold, B.head, true);
    }
  }
  parts.push(raw(crack), raw(H, { shadow: 1 }));
  for (const s of SIDES) parts.push(raw(wing(s, { size: 1.06, long: 0.86, cast: 1, base: [0xa08e74, 0xf1e6d2], torn: 4 }), { shadow: 1 }));
  parts.push(raw(cloak({ base: [0x7f6c4c, 0xdccfb4], ribbons: 6 }), { shadow: 1 }), raw(tabard({ base: [0xa28f6c, 0xe6dabf], len: 0.84 })));
  // two more panels hang at the hips
  for (const s of SIDES) parts.push(raw(tabard({ base: [0x86744f, 0xd8cbb0], len: 0.86, w: 0.1, a0: s * 2.35, z0: 0.2, z1: 0.32, bone: B['sk' + R_L(s)], tail: 0.2 })));
  // the halberd
  const P = new Raw(false);
  shaft(P, -0.98, 0.96, [-0.86, -0.1, 0.34, 0.92]);
  P.ray(sp(0, 1.1), sp(0, 1.72), 0.05, 0.018, [1, 0, 0], 0xbab6ae, 0xf4f1ea, B.gear, 0.22);
  P.ray(sp(0, 0.96), sp(0, 1.3), 0.05, 0.034, [1, 0, 0], ...GOLD, B.gear, 0.5);
  const edgeX = GEAR[0] - 0.235,
    axe = [
      poly([[-0.03, 0.0], [-0.12, 0.02], [-0.17, -0.1], [-0.26, -0.24], [-0.3, -0.04], [-0.29, 0.14], [-0.22, 0.34], [-0.17, 0.18], [-0.1, 0.13], [-0.03, 0.12]], 0.034, 0.004, 0.035, {
        p: sp(0, 1.04),
        ...GILT,
        bone: B.gear,
        tint: (x) => (x < edgeX ? [2.1, 2.8, 7] : 1), // the edge is steel
      }),
      sphere(0.034, { p: sp(-0.14, 1.11), sub: true }),
      sphere(0.024, { p: sp(-0.2, 1.0), sub: true }),
      sphere(0.022, { p: sp(-0.205, 1.14), sub: true }),
    ],
    hook = [poly([[0.03, 0.02], [0.1, 0.03], [0.21, -0.05], [0.18, 0.06], [0.23, 0.19], [0.12, 0.12], [0.03, 0.14]], 0.032, 0.004, 0.035, { p: sp(0, 1.04), ...GILT, bone: B.gear })];
  parts.push(
    raw(P, { shadow: 1 }),
    { cell: 0.0095, tris: 170, span: 0.5, center: sp(-0.12, 1.1), prims: axe, ao: 0, shadow: 1 },
    { cell: 0.0095, tris: 60, span: 0.4, center: sp(0.1, 1.1), prims: hook, ao: 0 },
  );
  return { main: parts };
}

/* ==================== the Solarius Champion ==================== */
function solarius() {
  const S = { ...STEEL(1.4), cloth: { color: [0x2e1d16, 0x33363a] } },
    parts = thin([...K.plate(S, 0, { cowled: false }), ...K.gauntlets(S), ...K.greaves(S)], 0.4);
  parts.push(...thin(K.visorHelm({ ...S, n: 0 }, { tall: 0.1 }), 0.5));
  // wings of gold on the helm
  const H = new Raw(false);
  H.metal = 1;
  for (const s of SIDES)
    for (let i = 0; i < 7; i++) {
      const a = 1.32 + i * 0.13,
        l = 0.3 - i * 0.032,
        o = [s * 0.125, HY + 0.12 - i * 0.004, -0.0 - i * 0.012],
        d = unit([s * (0.16 + i * 0.03), sin(a), -cos(a) - 0.2 - i * 0.05]);
      H.leaf({
        n: 3,
        m: 2,
        back: 1,
        th: 0.01,
        flip: s,
        P: (u, v) => add(add(o, d, l * u), [0, -d[2], d[1]], v * 0.024 * sin(PI * (0.2 + 0.8 * u)) ** 0.7),
        front: (u, v) => blend(...GOLD, 0.35 + u * 0.6 - (v ? 0.2 : 0)),
        bone: B.head,
      });
    }
  // rings within rings, and a star behind them
  const c = [0, HY + 0.27, -0.2],
    F = halo(H, { r: 0.235, w: 0.02, c, n: 30 });
  halo(H, { r: 0.24, w: 0.013, c, n: 26, tilt: 1.15 });
  halo(H, { r: 0.19, w: 0.011, c, n: 22, tilt: 0.55 });
  for (let i = 0; i < 8; i++) rays(H, F, 0.245, [[(i / 8) * TAU, i === 4 ? 0.05 : i % 2 ? 0.075 : i ? 0.12 : 0.17, 0.024]]);
  parts.push(raw(H, { shadow: 1 }));
  for (const s of SIDES) parts.push(raw(wing(s, { size: 1.42, long: 1.28, base: [0x9a8a72, 0xf6eee0], tip: [0xb07a2c, 0.35], back: 0.06, torn: 5 }), { shadow: 1 }));
  // leather straps over the thighs, studded
  const L = new Raw(false);
  for (const [z, bone, n] of [
    [1, B.front, 5],
    [-1, B.back, 5],
  ])
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.052,
        l = 0.3 - abs(i - (n - 1) / 2) * 0.035;
      L.metal = 0;
      const P = (u, v, h = 0) => [x * (1 + 0.25 * u) + v * 0.021, HP - 0.02 - l * u, z * (0.215 + 0.045 * u + h - x * x * 1.2)];
      L.leaf({ n: 2, m: 2, back: 1, th: 0.004, flip: -z, P, front: (u) => blend(0x2c1812, 0x5c3626, 1 - u * 0.5), bone });
      L.metal = 1;
      for (const u of [0.35, 0.72]) L.ray(P(u, 0, -0.002), P(u, 0, 0.016), 0.011, 0.011, [1, 0, 0], ...GOLD, bone, 0.4);
      L.ray(P(0.96, 0, 0.004), P(1.16, 0, 0.004), 0.02, 0.008, [1, 0, 0], ...GOLD, bone, 0.3);
    }
  parts.push(raw(L));
  // long dark rags, split behind
  const DARK = [0x3a2419, 0x34383b];
  for (const [a0, w, len, bone] of [
    [0.95, 0.12, 0.78, 'L'],
    [2.0, 0.17, 0.86, 'L'],
    [2.85, 0.13, 0.84, 'L'],
  ])
    for (const s of SIDES) parts.push(raw(tabard({ base: DARK, len, w, a0: s * a0, z0: 0.185, z1: 0.3, bone: a0 > 2.5 ? B.back : B['sk' + R_L(s)], tail: 0.24, plain: 1 }), a0 === 2.0 ? { shadow: 1 } : {}));
  // axe and spear in one, all of it gold
  const P = new Raw(false);
  shaft(P, -0.92, 0.98, [-0.8, -0.1, 0.3, 0.62, 0.94], [0x24110c, 0x5e2f22]);
  P.ray(sp(0, 1.1), sp(0, 1.78), 0.062, 0.024, [1, 0, 0], ...GOLD, B.gear, 0.24);
  P.ray(sp(0, 0.98), sp(0, 1.3), 0.055, 0.04, [1, 0, 0], ...GOLD, B.gear, 0.5);
  for (let i = 0; i < 4; i++) for (const s of SIDES) P.ray(sp(s * 0.015, 0.7 + i * 0.055), sp(s * 0.06, 0.725 + i * 0.055), 0.014, 0.012, [0, 1, 0], ...GOLD, B.gear, 0.2);
  const edge = GEAR[0] - 0.29,
    axe = [
      poly([[-0.03, 0.0], [-0.14, -0.01], [-0.22, -0.14], [-0.31, -0.26], [-0.37, -0.08], [-0.37, 0.14], [-0.3, 0.38], [-0.21, 0.22], [-0.12, 0.13], [-0.03, 0.13]], 0.04, 0.004, 0.045, { p: sp(0, 1.04), ...GILT, bone: B.gear, tint: (x) => (x < edge ? [1.5, 1.55, 1.7] : 1) }),
      sphere(0.036, { p: sp(-0.15, 1.1), sub: true }),
      sphere(0.026, { p: sp(-0.225, 1.0), sub: true }),
      sphere(0.026, { p: sp(-0.235, 1.18), sub: true }),
    ],
    hook = [poly([[0.03, 0.02], [0.13, 0.0], [0.27, -0.03], [0.2, 0.06], [0.26, 0.17], [0.12, 0.13], [0.03, 0.14]], 0.034, 0.004, 0.035, { p: sp(0, 1.04), ...GILT, bone: B.gear })];
  parts.push(
    raw(P, { shadow: 1 }),
    { cell: 0.0095, tris: 170, span: 0.55, center: sp(-0.16, 1.1), prims: axe, ao: 0, shadow: 1 },
    { cell: 0.0095, tris: 60, span: 0.45, center: sp(0.12, 1.1), prims: hook, ao: 0 },
  );
  // a door from some cathedral, carried as a shield
  const q = (x, y, z = 0) => [SHIELD[0] + x, SHIELD[1] + y, SHIELD[2] + z - 0.35 * x * x],
    outline = [[0, 0.72], [0.1, 0.64], [0.26, 0.58], [0.29, 0.44], [0.33, 0.36], [0.27, 0.16], [0.26, -0.1], [0.3, -0.3], [0.2, -0.52], [0, -0.72]],
    full = [...outline, ...outline.slice(1, -1).reverse().map(([x, y]) => [-x, y])],
    bow = (f) => (x, y, z) => f(x, y, z + 0.35 * x * x),
    board = poly(full, 0.03, 0.004, 0).dist,
    D = bow(board),
    rim = bow(poly(full.map(([x, y]) => [x * 0.86, y * 0.92]), 0.2, 0.004, 0).dist);
  const one = place({ o: SHIELD, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, [field(D, [-0.72, 0.72], { ...metal([0x24272b, 0x4a4d50], 0.6), bone: B.shield })]),
    two2 = place({ o: SHIELD, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, [field((x, y, z) => max(D(x, y, z) - 0.014, -rim(x, y, z)), [-0.72, 0.72], { ...GILT, bone: B.shield })]);
  parts.push({ cell: 0.0125, tris: 150, span: 1.1, center: SHIELD, prims: one, ao: 0.3, shadow: 1 }, { cell: 0.0105, tris: 420, span: 1.1, center: SHIELD, prims: two2, ao: 0.3 });
  const G = new Raw(false),
    b = B.shield,
    bar = (x0, y0, x1, y1, w = 0.012, d = 0.012) => {
      const a = q(x0, y0, 0.026),
        e = q(x1, y1, 0.026);
      G.tube([a, add(a, sub(e, a), 0.5), e], [w, w, w], 4, gold, b);
    },
    arch = (x, y, w, h, t = 0.009) => {
      for (const s of SIDES) {
        const pts = Array.from({ length: 6 }, (_, i) => {
          const u = i / 5;
          return q(x + s * w * cos((u * PI) / 2) ** 0.8, y + h * sin((u * PI) / 2) ** 1.2, 0.024);
        });
        G.tube(pts, t, 4, gold, b);
        bar(x + s * w, y - h * 1.5, x + s * w, y, t);
      }
    };
  G.metal = 1;
  G.ray(q(0, -0.6, 0.032), q(0, 0.24, 0.032), 0.03, 0.02, [1, 0, 0], ...GOLD, b, 0.75);
  G.ray(q(-0.25, 0.02, 0.032), q(0.25, 0.02, 0.032), 0.032, 0.02, [0, 1, 0], ...GOLD, b, 0.5);
  for (const a of [0.785, 2.356]) G.ray(q(-0.1 * cos(a), 0.02 - 0.1 * sin(a), 0.034), q(0.1 * cos(a), 0.02 + 0.1 * sin(a), 0.034), 0.016, 0.014, [0, 0, 1], ...GOLD, b, 0.5);
  arch(0, 0.38, 0.085, 0.16, 0.012);
  arch(0.155, 0.3, 0.06, 0.12);
  arch(-0.155, 0.3, 0.06, 0.12);
  arch(0.1, -0.22, 0.07, 0.1);
  arch(-0.1, -0.22, 0.07, 0.1);
  for (const [x, y, r] of [
    [0.16, 0.46, 0.04],
    [-0.16, 0.46, 0.04],
    [0, 0.44, 0.045],
    [0.12, -0.46, 0.05],
    [-0.12, -0.46, 0.05],
  ])
    G.tube(Array.from({ length: 9 }, (_, i) => q(x + cos((i / 9) * TAU) * r, y + sin((i / 9) * TAU) * r, 0.026)), 0.008, 3, gold, b, true);
  parts.push(raw(G));
  return { main: parts };
}

/* ==================== the Weeping Sentinel ==================== */
// a distance to wherever something lies on a body: from its axis outwards at bearing a and height y
const onto = (D, a, y, off, cz = 0) => {
  let r = 0.5;
  for (let i = 0; i < 40; i++) r -= max(-0.02, D(sin(a) * r, y, cz + cos(a) * r) - off) * 0.8;
  return [sin(a) * r, y, cz + cos(a) * r];
};
const MARB = { color: [0xc6bdad, 0xfffbf2], tint: (x, y, z) => 1 + 0.07 * sin(x * 17 + 4 * sin(y * 9 + z * 7)) - 0.16 * bump(sin(x * 7 + y * 11 + 2.5 * sin(z * 9 + y * 5)), 0.05) },
  BRONZE = { n: 1, iron: metal([0x6d5a3e, 0x9c8764], 0.4), iron2: metal([0x7a6546, 0xab9570], 0.4), trim: GILT, cloth: CREAM },
  CUFF = metal([0x26242a, 0x57545a], 0.6);
// a bare hand, a little curled, in the hand's own frame: out along Z, the palm towards +X
const palm = (c, f = 1) => [
  ell(0.02 * f, 0.041, 0.047, { p: [0, 0.002, -0.036], ...c }),
  ...[0, 1, 2, 3].flatMap((i) => {
    const y = 0.03 - i * 0.0215,
      l = [0.92, 1, 0.94, 0.76][i];
    return [
      cap([0, y, 0.004], [0.006, y * 1.18, 0.004 + 0.046 * l], 0.0115 * f, 0.0105 * f, { ...c, k: 0.008 }),
      cap([0.006, y * 1.18, 0.004 + 0.046 * l], [0.026, y * 1.22, 0.004 + 0.086 * l], 0.0102 * f, 0.007 * f, { ...c, k: 0.004 }),
    ];
  }),
  cap([0.008, 0.032, -0.058], [0.026, 0.06, -0.022], 0.0145 * f, 0.012 * f, { ...c, k: 0.012 }),
  cap([0.026, 0.06, -0.022], [0.036, 0.066, 0.016], 0.0118 * f, 0.008 * f, { ...c, k: 0.004 }),
];
function sentinel() {
  const parts = [],
    body = [
      ...K.trunk(MARB),
      ell(0.108, 0.078, 0.058, { p: [0.092, 0.395, 0.098], ...MARB, k: 0.045, mirror: true }), // breast
      ell(0.075, 0.13, 0.06, { p: [0.175, 0.3, -0.01], ...MARB, k: 0.06, mirror: true }),
      cap([0, 0.5, -0.012], [0, 0.72, 0.012], 0.078, 0.07, { ...MARB, k: 0.045 }),
      cap([0.03, 0.55, 0.06], [0.055, 0.68, 0.0], 0.018, 0.02, { ...MARB, k: 0.03, mirror: true }),
      cap([0.02, 0.5, 0.085], [0.18, 0.525, 0.03], 0.016, 0.016, { ...MARB, k: 0.03, mirror: true }), // collarbones
    ],
    D = (x, y, z) => K_solid(body)(x, y, z);
  parts.push({
    cell: 0.0105,
    tris: 900,
    span: 0.75,
    center: K.TC,
    skin: K.skinned,
    ao: 0.9,
    prims: [...inTorso(body), ...SIDES.flatMap((s) => place(K.armF(s), K.upperArm(MARB, 1.24)))],
  });
  for (const s of SIDES) {
    parts.push(K.onArm(s, K.foreArm(MARB, 1.24), 0.4, 130, 0.0095));
    parts.push(K.onHand(s, s < 0 ? K.fist(MARB, 1.15) : palm(MARB, 1.15).map((p) => p), 200, 0.0068));
    // iron at the wrists
    parts.push(K.onArm(s, [cyl(0.059, 0.062, 0.05, 0.005, { p: [0, -W + 0.035, 0], ...CUFF })], 0.55, 50, 0.0085, { wear: 0.6 }));
  }
  parts.push(
    K.onArm(1, [cut(K_solid(K.upperArm(MARB, 1.24)), (x, y) => abs(y + 0.2) - 0.024, { ...GILT }, [-0.25, -0.15])].map((q) => ({ ...q, dist: (x, y, z) => q.dist(x, y, z) - 0.008 })), 0.2, 70, 0.0085),
    K.onArm(-1, [cut(K_solid(K.upperArm(MARB, 1.24)), (x, y) => abs(y + 0.235) - 0.022, CUFF, [-0.28, -0.19])].map((q) => ({ ...q, dist: (x, y, z) => q.dist(x, y, z) - 0.009 })), 0.23, 70, 0.0085, { wear: 0.6 }),
  );
  // a tunic over one shoulder
  const TUNIC = { color: [0x9d9382, 0xe9e2d4] },
    folds = (x, y, z) => 0.0085 * abs(sin((x * 0.8 + y * 0.9 + z * 0.3) * 24 + 0.8 * sin(x * 9))) - 0.004,
    solidB = K_solid(body),
    clothD = (x, y, z) => solidB(x, y, z) - 0.026 - folds(x, y, z);
  parts.push({
    cell: 0.0105,
    tris: 760,
    span: 0.5,
    center: [0, TORSO + 0.28, 0],
    skin: K.skinned,
    prims: inTorso([field((x, y, z) => max(clothD(x, y, z), 0.74 * x + (y - 0.36) * 0.62 + 0.006 * sin(z * 30), -0.03 - y, abs(x) - 0.24), [0, 0.6], TUNIC)]),
  });
  // legs, bare feet, more iron
  parts.push({ ...K.trousers(MARB, 330), ao: 0.25 });
  parts.push(
    ...K.eachLeg(({ s, shin, knee, foot }) => [
      shin([...K.calf(MARB, 1.0), cap([0, -0.06, 0.045], [0, -0.42, 0.03], 0.03, 0.022, { ...MARB, k: 0.04 })], 150, 0.0105),
      knee([ell(0.066, 0.076, 0.058, { p: [0, 0.0, 0.034], ...MARB }), cap([0, 0.05, 0.02], [0, 0.16, 0.012], 0.078, 0.082, { ...MARB, k: 0.04 })], 90, 0.0105),
      foot(
        [
          cap([0, 0.06, -0.02], [0, -0.03, -0.03], 0.052, 0.046, MARB),
          cap([0, -0.025, -0.02], [0.004, -0.058, 0.13], 0.045, 0.036, { ...MARB, k: 0.03 }),
          ...[0, 1, 2, 3, 4].map((i) => cap([-0.034 + i * 0.018, -0.062, 0.13], [-0.038 + i * 0.02, -0.07, 0.19 - i * 0.011], 0.0145 - i * 0.0012, 0.011, { ...MARB, k: 0.008 })),
        ],
        150,
        0.0092,
      ),
      foot([cyl(0.066, 0.07, 0.052, 0.005, { p: [0, 0.05, -0.012], ...CUFF })], 50, 0.0085, { wear: 0.6 }),
    ]),
  );
  // bronze: a shoulder, a belt with a boss, and plates round the hips
  parts.push(...thin(K.pauldron(-1, BRONZE, 0), 0.42), ...thin(K.besagew(BRONZE).slice(0, 2), 0.7));
  const pelvis = (x, y, z) => K.pelvisD(x, min(y, 0), z);
  parts.push(
    { cell: 0.0095, tris: 130, span: 0.3, center: [0, HP, 0], skin: only('hips'), wear: 0.4, prims: inHips([cut((x, y, z) => pelvis(x, y, z) - 0.038, (x, y) => abs(y - 0.075) - 0.036, BRONZE.iron, [0.02, 0.13])]) },
    { cell: 0.0075, tris: 130, span: 0.3, center: [0, HP, 0], skin: only('hips'), prims: inHips([cut((x, y, z) => pelvis(x, y, z) - 0.044, (x, y) => abs(abs(y - 0.075) - 0.032) - 0.007, GILT, [0.02, 0.13]), ell(0.052, 0.05, 0.022, { p: [0, 0.07, 0.185], ...GILT })]) },
  );
  const plates = [
    [0, 0.1, 0.36, 'front'],
    [1.05, 0.1, 0.32, 'skL'],
    [-1.05, 0.1, 0.32, 'skR'],
    [2.1, 0.11, 0.32, 'skL'],
    [-2.1, 0.11, 0.32, 'skR'],
    [PI, 0.1, 0.36, 'back'],
  ];
  for (const [a0, w, l, bone] of plates) {
    const d = { a0, w, y1: 0.045, y0: 0.045 - l, r1: 0.232, r0: 0.312, th: 0.01, point: 0.3, tip: 0.4 },
      uv = K.leafUV((x, y, z) => [0.5 + (atan2(x, z) - (abs(a0) > 3 ? (x < 0 ? -PI : PI) : a0)) * 1.05, (y + l) / (l + 0.02)]);
    parts.push(K.skirt([K.wrap(d, { ...BRONZE.iron2, uv })], bone, 90, 0.0095, { wear: 0.4 }), K.skirt([K.hem(d, GILT, 0.013)], bone, 110, 0.0068, { line: false }));
  }
  const rag = (a0, w, len, bone, seed, r = 0) => K.skirt([K.wrap({ a0, w, y1: 0.03, y0: -len, r1: 0.2 + r, r0: 0.315 + r * 2, th: 0.008, point: 0.92, tip: 0.2, fold: 0.022, jag: 0.12, seed }, { color: [0x8f8472, 0xeae3d5] })], bone, 210, 0.0105);
  parts.push(rag(0.12, 0.13, 0.62, 'front', 1, 0.004), rag(1.0, 0.13, 0.62, 'skL', 2.4), rag(-1.0, 0.13, 0.66, 'skR', 1), rag(1.75, 0.18, 0.74, 'skL', 0.3, 0.01), rag(-1.75, 0.18, 0.72, 'skR', 4, 0.01), rag(2.75, 0.17, 0.78, 'back', 2, 0.005), rag(-2.75, 0.17, 0.76, 'back', 5, 0.005));

  // the head: hair in waves, a blindfold, laurel
  const HAIR = { color: [0xb3aa9c, 0xfaf6ee] },
    wave = (x, y, z) => 0.007 * sin(atan2(x, z + 0.02) * 15 + 5 * sin(y * 38)) + 0.004 * sin(y * 90 + x * 40);
  const face = visage(MARB),
    lock = (a, r, y0, l, w) => {
      const x = sin(a) * r,
        z = cos(a) * r - 0.02;
      return strand(
        [
          [x * 0.9, y0, z],
          [x * 1.35, y0 - l * 0.5, z - 0.012],
          [x * 1.12, y0 - l, z + 0.02],
        ],
        (t) => w * (0.7 + 0.45 * sin(t * 9 + a * 3) ** 2) * (1 - 0.6 * t),
        { ...HAIR, k: 0.012 },
      );
    };
  parts.push(
    headPart(face, 420, 0.0062, { ao: 0.6 }),
    headPart(
      [
        cut(ell(0.106, 0.12, 0.122, { p: [0, 0.178, -0.018] }).dist, (x, y, z) => max((z - 0.05) * 1 + (y - 0.2) * -0.5 - 0.02, -1), { ...HAIR }, [0.05, 0.3]),
        ...[0.95, 1.25, 1.6, 2.0, 2.45, 2.9].flatMap((a, i) => SIDES.map((s) => lock(s * a, 0.105, 0.2 - (i ? 0 : -0.02), 0.2 + 0.03 * sin(i * 2.1), 0.03))),
        ...[0.3, 0.75].flatMap((a) => SIDES.map((s) => strand([[sin(s * a) * 0.03, 0.285, 0.07], [sin(s * a) * 0.13, 0.27, 0.095], [sin(s * a) * 0.115, 0.215, 0.1 - a * 0.04]], (t) => 0.02 * (1 - 0.4 * t), { ...HAIR, k: 0.01 }))),
      ].map((q, i) => (i ? q : { ...q, dist: (x, y, z) => q.dist(x, y, z) - wave(x, y, z) })),
      620,
      0.0082,
      { ao: 1 },
    ),
    headPart([cut(grow(ell(0.092, 0.118, 0.103, { p: [0, 0.142, 0.012] }).dist, 0.009), (x, y, z) => abs(y - 0.142 - 0.12 * min(0, z)) - 0.021 - 0.002 * sin(x * 60), { color: [0x8f8576, 0xd9d1c2], disp: undefined }, [0.12, 0.17])], 110, 0.0075),
  );
  const R = new Raw(false),
    FM = K.inHead(face);
  // laurel
  R.metal = 1;
  for (const s of SIDES)
    for (let i = 0; i < 8; i++) {
      const a = 0.16 + i * 0.29,
        o = [s * sin(a) * 0.116, HY + (0.222 - i * 0.004) * 0.94, cos(a) * 0.118 - 0.012];
      for (const up of [1, -1]) R.ray(o, add(o, [s * cos(a) * -0.045 * -1, up * 0.022 + 0.008, -sin(a) * 0.045 + 0.012 * cos(a)]), 0.013, 0.005, [0, 1, 0], ...GOLD, B.head, 0.45);
    }
  // what is left of his halo
  const F = halo(R, { r: 0.21, w: 0.02, c: [0, HY + 0.2, -0.17], n: 24, from: -2.75, to: 1.9 });
  halo(R, { r: 0.166, w: 0.007, c: [0, HY + 0.2, -0.17], n: 20, from: -2.75, to: 1.5 });
  for (let i = -5; i <= 3; i++) rays(R, F, 0.21, [[i * 0.524, i % 3 === 0 ? 0.15 : 0.08, i % 3 === 0 ? 0.026 : 0.02]]);
  // chains across the chest and round the waist
  const over = (x, y, z) => min(D(x, y, z), clothD(x, y, z)),
    path = (list, off = 0.012) => list.map(([a, y]) => add(onto(over, a, y, off), [0, TORSO, 0])),
    IR = [0x3a2c1c, 0xa9833f],
    round = (a0, y0, a1, y1, n) => Array.from({ length: n + 1 }, (_, i) => [a0 + ((a1 - a0) * i) / n, y0 + ((y1 - y0) * i) / n]);
  const link = (pts, bone, w = 0.012) => {
    for (let i = 1; i < pts.length; i++) R.links(pts[i - 1], pts[i], 0, w, ...IR, typeof bone === 'function' ? bone(pts[i]) : bone, w * 3.6);
  };
  const sk = (p) => Object.entries(K.spine(...p)).map(([k, w]) => [+k, w]);
  link(path(round(0.95, 0.47, -1.15, 0.02, 9), 0.018), sk, 0.0165);
  link(path(round(-1.0, 0.46, 1.15, 0.03, 9), 0.018), sk, 0.0165);
  link(path(round(PI - 0.9, 0.47, PI + 1.1, 0.02, 8)), sk);
  const hipRing = Array.from({ length: 17 }, (_, i) => {
    const a = (i / 16) * TAU;
    return [sin(a) * 0.232, HP + 0.03 - 0.055 * abs(sin(a * 2)), cos(a) * 0.2];
  });
  link(hipRing, B.hips, 0.015);
  for (const s of SIDES) {
    // from the ankle irons, dragging
    const f = FRAMES[B['ft' + R_L(s)]].o;
    link([add(f, [s * 0.07, 0.04, -0.02]), add(f, [s * 0.11, -0.05, -0.05]), add(f, [s * 0.2, -0.072, -0.1]), add(f, [s * 0.29, -0.072, -0.06])], B['ft' + R_L(s)], 0.011);
    // and hanging from the wrists
    const h = K.mid(s, W - 0.035);
    link([add(h, [0, -0.05, 0.02]), add(h, [s * 0.015, -0.14, 0.01]), add(h, [0, -0.25, 0.0])], B['la' + R_L(s)], 0.011);
  }
  parts.push(raw(R));
  // he weeps gold, and has done for a long time
  const T2 = new Raw(false);
  const weep = (pts, w) => T2.paint(FM, pts.map(([x, y], i) => [x * 0.94, HY + y * 0.94, w * (i === pts.length - 1 ? 0.4 : 1)]), 0xff9a26, B.head, 0.4, 0.002);
  weep([[0.034, 0.121], [0.037, 0.1], [0.036, 0.078], [0.04, 0.052]], 0.0036);
  weep([[-0.036, 0.121], [-0.039, 0.094], [-0.037, 0.06], [-0.041, 0.04]], 0.0036);
  weep([[-0.028, 0.121], [-0.028, 0.106]], 0.0028);
  weep([[0.043, 0.121], [0.047, 0.1]], 0.0026);
  const run = (list, w) => {
    const pts = path(list, 0.004);
    for (let i = 1; i < pts.length; i++) T2.ray(add(pts[i - 1], sub(pts[i], pts[i - 1]), -0.06), add(pts[i], sub(pts[i], pts[i - 1]), 0.06), w, w * 0.6, [1, 0, 0], 0xffa630, 0xf07a14, sk(pts[i]), 0.5);
  };
  run([[0.2, 0.52], [0.26, 0.46], [0.2, 0.4], [0.3, 0.33], [0.24, 0.25], [0.3, 0.18]], 0.0052);
  run([[-0.24, 0.53], [-0.2, 0.45], [-0.28, 0.36], [-0.2, 0.26], [-0.25, 0.14], [-0.2, 0.06]], 0.0058);
  run([[0.6, 0.5], [0.75, 0.42], [0.62, 0.34], [0.72, 0.28]], 0.0045);
  run([[0.02, 0.36], [0.07, 0.28], [0.0, 0.2]], 0.004);
  // one wing of stone, one of light
  parts.push(raw(wing(-1, { size: 1.36, long: 1.12, base: [0x8f877a, 0xf0ebe1], back: 0.05, torn: 3 }), { shadow: 1 }));
  const wc = new Raw(false),
    at = (x, y, z) => [-(WING.root[0] + x * 1.36), TORSO + WING.root[1] + y * 1.36, WING.root[2] - 0.05 - 0.46 * x * 1.36 - z];
  for (const [a, b] of [
    [[0.02, 0.05], [0.44, -0.16]],
    [[0.1, 0.2], [0.5, 0.02]],
    [[0.3, 0.24], [0.2, -0.2]],
  ])
    for (const side of [0.12, -0.06]) wc.links(at(...a, side), at(...b, side), 0.03, 0.015, ...IR, chain([B.wiR, B.wjR], (a[0] + b[0]) * 1.4), 0.055);
  parts.push(raw(wc));
  const L = new Raw(false);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lit = (x, y, z) => [WING.root[0] + x * 1.36, TORSO + WING.root[1] + y * 1.36, WING.root[2] - 0.05 - 0.42 * x * 1.36 - z],
    bolt = (p, d, l, w, depth) => {
      const n = 5,
        pts = [p];
      let c = p,
        a = d;
      for (let i = 1; i <= n; i++) {
        a += (rnd() - 0.5) * 0.75;
        c = [c[0] + (cos(a) * l) / n, c[1] + (sin(a) * l) / n];
        a += (d - a) * 0.5;
        pts.push(c);
        if (depth && i < n) bolt(c, d + (rnd() < 0.5 ? -1 : 1) * (0.45 + rnd() * 0.4), l * (0.34 + rnd() * 0.2), w * 0.6, depth - 1);
      }
      for (let i = 1; i < pts.length; i++) {
        const k = 1 - i / (n + 1),
          A2 = lit(...pts[i - 1], 0.02 * sin(i * 2 + w * 900)),
          C2 = lit(...pts[i], 0.02 * sin((i + 1) * 2 + w * 900));
        L.ray(add(A2, sub(C2, A2), -0.08), add(C2, sub(C2, A2), 0.08), w * (0.4 + k), w * 0.5, [0, 0, 1], blend(0xf0640c, 0xffc45c, k), blend(0xf0640c, 0xffc45c, k * 0.8), chain([B.wiL, B.wjL], min(1, abs(pts[i][0]) * 2.4)), 0.5);
      }
    };
  const burn = (u, v) => blend(blend(0xffb238, 0xe8560a, min(1, u * 1.25)), 0xffd98a, v === 0 ? 0.35 * (1 - u) : 0);
  L.plumage({
    out: (x, y, z) => lit(x, y, -z),
    edge: (t) => (t < 0.5 ? [0.6 * t, 0.22 * sin(t * PI)] : [0.3 + 0.16 * (2 * t - 1), 0.22 - 0.17 * (2 * t - 1) ** 1.7]),
    bones: [B.wiL, B.wjL],
    reach: 1.5,
    flip: 1,
    rows: [
      { n: 9, from: 1, to: 0.2, a0: -1.08, a1: -1.62, len: (q) => 0.94 - 0.36 * q, w: 0.021, z: 0, seg: 4, front: burn, torn: 3, bend: -0.03 },
      { n: 8, from: 0.96, to: 0.14, a0: -0.95, a1: -1.6, len: (q) => 0.5 - 0.16 * q, w: 0.017, z: 0.02, seg: 3, front: (u, v) => burn(u * 0.6, v), bend: 0 },
    ],
  });
  const crest = [[0, 0], [0.07, 0.12], [0.17, 0.2], [0.29, 0.23], [0.38, 0.17], [0.44, 0.06]];
  for (let i = 1; i < crest.length; i++) L.ray(lit(...crest[i - 1], 0), lit(...crest[i], 0), 0.026, 0.02, [0, 0, 1], 0xff9a28, 0xffcf78, chain([B.wiL, B.wjL], min(1, crest[i][0] * 2.6)), 0.5);
  crest.slice(1).forEach(([x, y], i) => {
    bolt([x, y], -1.45 + i * 0.09, [0.42, 0.56, 0.72, 0.92, 0.98][i], 0.0125, i > 1 ? 1 : 0);
    bolt([x, y], 1.1 - i * 0.35, 0.13, 0.008, 0);
  });
  // his club: a column he has broken off something
  const P = new Raw(false),
    stone = (u, q) => blend(0x9d9484, 0xf0ebe0, 0.5 + 0.35 * (q?.[0] ?? 0) + 0.2 * (q?.[1] ?? 0));
  P.tube([sp(0, -0.34), sp(0, 0), sp(0, 0.24)], 0.026, 8, stone, B.gear);
  P.tube([sp(0, -0.44), sp(0, -0.425), sp(0, -0.36), sp(0, -0.34)], [0.001, 0.05, 0.05, 0.027], 6, stone, B.gear);
  P.metal = 1;
  P.tube([sp(0, 0.17), sp(0, 0.2), sp(0, 0.24)], [0.028, 0.05, 0.062], 8, gold, B.gear);
  P.tube(Array.from({ length: 26 }, (_, i) => sp(sin(i * 0.62) * 0.125, 0.36 + i * 0.031, cos(i * 0.62) * 0.125)), 0.011, 3, (u, q) => blend(...IR, 0.5 + 0.5 * q[1]), B.gear);
  P.tube([sp(0, 0.78), sp(0, 0.781), sp(0, 0.859), sp(0, 0.86)], [0.1, 0.124, 0.126, 0.1], 12, (u, q) => blend(0x2a282c, 0x67646a, 0.5 + 0.5 * q[0]), B.gear);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU,
      d = [cos(a), 0, sin(a)];
    P.ray(add(sp(0, 0.82), d, 0.118), add(sp(0, 0.82), d, 0.2), 0.03, 0.03, [0, 1, 0], 0x302e33, 0x9a979c, B.gear, 0.1);
  }
  P.metal = 0;
  parts.push(
    raw(P),
    {
      cell: 0.0125,
      tris: 420,
      span: 0.85,
      center: sp(0, 0.72),
      ao: 0.5,
      shadow: 1,
      prims: place({ o: GEAR, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, [
        field((x, y, z) => max(hypot(x, z) - 0.108 + 0.0075 * (0.5 + 0.5 * cos(atan2(x, z) * 14)) * step(0.27, 0.33, y), 0.24 - y, y - 1.12), [0.24, 1.12], { ...MARB, bone: B.gear }),
        tor(0.115, 0.024, { p: [0, 1.13, 0], ...MARB, bone: B.gear }),
        box(0.29, 0.1, 0.29, 0.01, { p: [0, 1.21, 0], ...MARB, bone: B.gear }),
        sphere(0.05, { p: [0.12, 0.42, 0.06], sub: true }),
        sphere(0.045, { p: [-0.1, 0.62, 0.09], sub: true }),
        sphere(0.06, { p: [0.16, 1.27, 0.15], sub: true }),
      ]),
    },
  );
  return { main: parts, glow: [raw(L), raw(T2)] };
}

/* ==================== the Halo Weaver ==================== */
function weaver() {
  const parts = [],
    CLOTH = { color: [0xb5a482, 0xf0e6d0] },
    YOKE = { ...BRONZE, iron: metal([0x8a6a34, 0xc79b50], 0), iron2: metal([0x9a773c, 0xd6a95a], 0) };
  const body = [
    ell(0.128, 0.19, 0.1, { p: [0, 0.08, 0], ...CLOTH }),
    ell(0.178, 0.17, 0.128, { p: [0, 0.35, -0.004], ...CLOTH, k: 0.09 }),
    ell(0.07, 0.066, 0.06, { p: [0.072, 0.35, 0.09], ...CLOTH, k: 0.045, mirror: true }),
    cap([0.03, 0.49, -0.02], [0.19, 0.49, -0.015], 0.074, 0.07, { ...CLOTH, k: 0.06, mirror: true }),
    cap([0.03, 0.3, -0.02], [0.16, 0.28, -0.01], 0.075, 0.066, { ...CLOTH, k: 0.05, mirror: true }),
    cap([0, 0.5, -0.012], [0, 0.7, 0.004], 0.058, 0.054, { ...metal([0x5e4520, 0x9a7434], 0), k: 0.03 }),
  ];
  const D = K_solid(body);
  parts.push({ cell: 0.011, tris: 520, span: 0.55, center: K.TC, skin: K.spine, prims: inTorso(body.map((q, i) => (i < 5 ? { ...q, dist: (x, y, z) => q.dist(x, y, z) - 0.004 * sin(x * 60 + 2 * sin(y * 20)) } : q))) });
  // gold round the throat
  parts.push(
    { cell: 0.0085, tris: 220, span: 0.3, center: [0, Y + 0.6, 0], skin: only('torso'), prims: inTorso([cut(K.gorgetD, (x, y, z) => max(K.gorgetEdge(x, y, z), y - 0.63), { ...YOKE.iron2, uv: K.leafUV((x, y, z) => [0.5 + atan2(x, z) / 1.5, (y - 0.47) / 0.16]) }, [0.47, 0.66])]) },
    { cell: 0.0075, tris: 130, span: 0.3, center: [0, Y + 0.6, 0], skin: only('torso'), prims: inTorso([cut(grow(K.gorgetD, 0.004), (x, y, z) => abs(K.gorgetLow(x, y, z) + 0.004) - 0.0065, GILT, [0.47, 0.57])]) },
  );
  // four arms, jointed like a doll's: every piece turns as a whole
  const WHITE = PORC,
    JOINT = GILT,
    pair = (low, s) => {
      const n = R_L(s) + (low ? '2' : ''),
        fr = (k) => FRAMES[B[k + n]],
        part = (k, prims, tris, cell, span, up = 0, o = {}) => {
          const F = fr(k);
          return { cell, tris, span, center: add(F.o, F.y, up), skin: only(k + n), prims: place(F, prims), ...o };
        },
        f = low ? 0.88 : 1;
      return [
        part('ua', [cap([0, 0, 0], [0, -A + 0.05, 0], 0.05 * f, 0.041 * f, WHITE), ell(0.048 * f, 0.08, 0.047 * f, { p: [0, -0.13, 0.008], ...WHITE, k: 0.02 })], 80, 0.0095, 0.3, -0.15),
        part('la', [cap([0, -0.05, 0], [0, -SIZE.fore + 0.03, 0], 0.046 * f, 0.031 * f, WHITE)], 70, 0.0092, 0.3, -0.15),
        part('la', [sphere(0.047 * f, { p: [0, 0, 0], ...JOINT }), cyl(0.05 * f, 0.05 * f, 0.016, 0.004, { p: [0, -0.055, 0], ...JOINT }), cyl(0.034 * f, 0.043 * f, 0.085, 0.006, { p: [0, -SIZE.fore + 0.055, 0], ...JOINT })], 130, 0.0082, 0.32, -0.13),
        part('ha', [...palm(WHITE, 0.92), sphere(0.024, { p: [0, 0, -0.082], ...JOINT })], 190, 0.0064, 0.15),
      ];
    };
  for (const s of SIDES) parts.push(...pair(false, s), ...pair(true, s));
  // short sleeves, bound in gold
  for (const s of SIDES)
    for (const low of [false, true]) {
      const n = R_L(s) + (low ? '2' : ''),
        F = FRAMES[B['ua' + n]],
        l = low ? 0.12 : 0.19,
        tube = (x, y, z) => hypot(x, z) - mix(0.068, low ? 0.074 : 0.102, clamp(-y / l)) - 0.006 * sin(atan2(x, z) * 7) * clamp(-y / l),
        sk = () => ({ [B['ua' + n]]: 0.75, [B.torso]: 0.25 });
      parts.push(
        { cell: 0.0095, tris: 110, span: 0.24, center: add(F.o, F.y, -0.08), skin: sk, prims: place(F, [field((x, y, z) => max(abs(tube(x, y, z)) - 0.0075, -l - y, y - 0.06), [-l, 0.06], CLOTH)]) },
        { cell: 0.0075, tris: 80, span: 0.24, center: add(F.o, F.y, -l), skin: sk, prims: place(F, [field((x, y, z) => max(abs(tube(x, y, z)) - 0.0115, abs(y + l - 0.012) - 0.013), [-l, 0], GILT)]) },
      );
    }
  // points of gold over the shoulders
  const C = new Raw(false);
  C.metal = 1;
  for (const s of SIDES) {
    C.leaf({
      n: 4,
      m: 4,
      back: 2,
      th: 0.014,
      flip: s,
      P: (u, v) => [s * (0.11 + 0.23 * u), TORSO + 0.555 + 0.05 * u ** 2.2 - 0.05 * v * v + 0.012 * sin(PI * u), -0.012 + v * (0.115 - 0.085 * u ** 1.5)],
      front: (u, v) => blend(...GOLD, abs(v) > 0.9 ? 0.95 : 0.35 + 0.3 * sin(u * 14 + v * 5) ** 2),
      bone: [[B.torso, 0.6], [B['sh' + R_L(s)], 0.4]],
    });
    const o = [s * 0.135, TORSO + 0.5, 0.115];
    C.ray(o, add(o, [0, 0, 0.03]), 0.034, 0.034, [1, 0, 0], ...GOLD, B.torso, 0.2);
  }
  // a skirt that never touches the floor
  parts.push(raw(gown({ r0: 0.125, r1: 0.37, len: 0.92, seed: 0.5, hem: 1 }), { shadow: 1 }));
  // the open coat over it, in two long fronts and a back
  const coat = (a0, w, len, bone, out, seed) => {
    const Q = new Raw(false),
      dir = [sin(a0), 0, cos(a0)],
      across = [dir[2], 0, -dir[0]];
    Q.leaf({
      n: 7,
      m: 6,
      back: 3,
      th: 0,
      flip: -1,
      P: (u, v) => {
        const r = mix(0.168, out, u ** 0.9) + 0.016 * sin(v * 7 + seed + u * 4) * u,
          x = v * w * (0.5 + 1.0 * u),
          tear = u > 0.9 ? 0.09 * abs(sin(v * 6 + seed)) * ((u - 0.9) / 0.1) : 0;
        return [dir[0] * r + across[0] * x, TORSO - 0.02 - (len - tear) * u, dir[2] * r + across[2] * x - 0.06 * u * u];
      },
      front: (u, v) => (abs(v) > 0.98 ? blend(...GOLD, 0.7) : shade(blend(0xf0e6d0, 0xb8a681, u), 0.88 + 0.12 * cos(v * 9 + seed))),
      rear: () => 0x6d5c3e,
      bone: (u) => [[bone, clamp(u * 4)], [B.hips, 1 - clamp(u * 4)]],
    });
    return Q;
  };
  for (const s of SIDES) parts.push(raw(coat(s * 0.85, 0.12, 0.98, B['sk' + R_L(s)], 0.475, s + 1)), raw(coat(s * 1.75, 0.15, 0.96, B['sk' + R_L(s)], 0.485, s + 3)));
  parts.push(raw(coat(PI, 0.2, 1.0, B.back, 0.5, 5)));
  // long stoles, borne out on either side; they hang from the bones where others have wings
  for (const s of SIDES) {
    const Q = new Raw(false),
      b2 = [B.torso, B['wi' + R_L(s)], B['wj' + R_L(s)]],
      P = (u, v, h = 0) => {
        const x = 0.13 + 0.1 * u + 0.36 * u ** 2.2,
          y = 0.5 - 0.95 * u + 0.12 * u ** 3,
          z = 0.15 * (1 - u) ** 2 - 0.05 - 0.14 * u + 0.03 * sin(u * 8) * u;
        return [s * (x + v * 0.062 * (1 + 0.35 * u) * 0.8), TORSO + y + v * 0.045 * u, z + 0.03 * v * (1 - u) + h];
      };
    Q.leaf({ n: 9, m: 3, back: 2, th: 0, gap: 0.006, flip: s < 0 ? -1 : 1, P, front: (u, v) => (abs(v) > 0.95 ? blend(...GOLD, 0.8) : blend(0xf2e8d2, 0xcbbb98, u)), rear: () => 0x9c8a64, bone: (u) => chain(b2, u * 2) });
    for (let i = 0; i < 8; i++) {
      const u = 0.12 + i * 0.1;
      Q.ray(P(u, i % 2 ? -0.5 : 0.5, 0.01), P(u + 0.075, i % 2 ? 0.5 : -0.5, 0.01), 0.008, 0.004, [1, 0, 0], ...GOLD, chain(b2, u * 2), 0.5);
    }
    for (let i = 0; i < 6; i++) {
      const p = P(1, -1 + i * 0.4);
      Q.ray(p, add(p, [s * 0.035, -0.1 - 0.02 * (i % 2), 0]), 0.011, 0.008, [1, 0, 0], ...GOLD, B['wj' + R_L(s)], 0.7);
    }
    // under them, a torn grey-gold wrap streaming further back
    Q.leaf({
      n: 7,
      m: 4,
      back: 2,
      th: 0,
      flip: s < 0 ? 1 : -1,
      P: (u, v) => [s * (0.16 + 0.12 * u + 0.4 * u ** 1.7 + v * 0.05), TORSO + 0.4 - 0.78 * u + v * 0.1 * (0.4 + u) + (u > 0.9 ? 0.05 * sin(v * 7) : 0), -0.13 - 0.2 * u + 0.03 * sin(u * 9 + v * 2)],
      front: (u) => blend(0xdccfb2, 0x8d7c5a, u),
      rear: () => 0x5e5038,
      bone: (u) => chain(b2, u * 2),
    });
    parts.push(raw(Q, s < 0 ? { shadow: 1 } : { shadow: 1 }));
  }
  // belts, chains, charms
  const DARKL = { color: [0x1a1715, 0x3e3833] };
  parts.push({
    cell: 0.0095,
    tris: 220,
    span: 0.3,
    center: [0, TORSO - 0.02, 0],
    skin: only('hips'),
    prims: inTorso([
      cut(grow(D, 0.02), (x, y) => abs(y - 0.03) - 0.036, DARKL, [-0.02, 0.07]),
      cut(grow(D, 0.026), (x, y) => abs(abs(y - 0.03) - 0.03) - 0.006, metal([0x4a3a20, 0x8b6c36], 0), [-0.02, 0.07]),
      cyl(0.036, 0.036, 0.02, 0.004, { p: [0, 0.03, 0.125], r: [PI / 2, 0, 0], ...GILT }),
      cut(grow(ell(0.17, 0.24, 0.14, { p: [0, -0.12, 0] }).dist, 0.012), (x, y, z) => abs(abs(y + 0.11) - abs(x) * 0.62) - 0.014, DARKL, [-0.25, 0]),
    ]),
  });
  C.metal = 1;
  const charm = (p, r, bone) => {
    C.tube(Array.from({ length: 8 }, (_, i) => add(p, [cos((i / 8) * TAU) * r, sin((i / 8) * TAU) * r - r, 0])), 0.006, 3, gold, bone, true);
    C.ray(add(p, [0, -r * 2, 0]), add(p, [0, -r * 3.7, 0]), 0.012, 0.008, [1, 0, 0], ...GOLD, bone, 0.3);
    for (const s of SIDES) C.ray(add(p, [s * r, -r, 0]), add(p, [s * r * 1.7, -r, 0]), 0.008, 0.006, [0, 1, 0], ...GOLD, bone, 0.3);
  };
  C.links([0, TORSO - 0.02, 0.15], [0, TORSO - 0.26, 0.22], 0, 0.009, ...GOLD, B.front, 0.03);
  charm([0, TORSO - 0.27, 0.225], 0.027, B.front);
  for (const s of SIDES) {
    C.links([s * 0.12, TORSO + 0.0, 0.1], [s * 0.2, TORSO - 0.3, 0.14], 0.02, 0.009, ...GOLD, B['sk' + R_L(s)], 0.03);
    charm([s * 0.2, TORSO - 0.31, 0.145], 0.023, B['sk' + R_L(s)]);
    C.links([s * 0.1, TORSO + 0.46, 0.13], [0, TORSO + 0.41, 0.165], 0.03, 0.007, ...GOLD, B.torso, 0.024);
  }
  C.ray([0, TORSO + 0.4, 0.165], [0, TORSO + 0.3, 0.165], 0.022, 0.012, [1, 0, 0], ...GOLD, B.torso, 0.35);
  // small feet, pointing down
  parts.push(
    ...K.eachLeg(({ shin, foot }) => [
      shin([cap([0, -0.1, 0], [0, -SIZE.shin + 0.04, 0], 0.06, 0.04, WHITE)], 60, 0.011),
      foot([cap([0, 0.05, -0.015], [0, -0.02, -0.02], 0.04, 0.036, WHITE), cap([0, -0.02, 0], [0, -0.055, 0.15], 0.038, 0.02, { ...WHITE, k: 0.03 }), cyl(0.047, 0.047, 0.018, 0.004, { p: [0, 0.055, -0.014], ...GILT })], 90, 0.0092),
    ]),
  );
  // hood, a face of gold leaf that smiles at everyone, and what she wears above it
  const maskD = [
      ell(0.08, 0.118, 0.085, { p: [0, 0.13, 0.03], ...metal([0xa87a34, 0xe8bc66], 0) }),
      ell(0.046, 0.04, 0.045, { p: [0, 0.045, 0.062], ...metal([0xa87a34, 0xe8bc66], 0), k: 0.04 }),
      cap([0, 0.15, 0.11], [0, 0.1, 0.127], 0.0075, 0.011, { ...metal([0xa87a34, 0xe8bc66], 0), k: 0.014 }),
      cap([0, 0.066, 0.108], [0.026, 0.074, 0.094], 0.0058, 0.0025, { ...metal([0x8a5c22, 0xc08d3c], 0), k: 0.005, mirror: true }),
      ell(0.024, 0.0075, 0.02, { p: [0.034, 0.142, 0.107], r: [0, 0, 0.14], sub: true, mirror: true }),
      ell(0.026, 0.02, 0.026, { p: [0.043, 0.1, 0.075], ...metal([0xa87a34, 0xe8bc66], 0), k: 0.03, mirror: true }),
    ];
  parts.push(
    headPart([ell(0.07, 0.1, 0.066, { p: [0, 0.13, 0.03], ...K.BLACK })], 30, 0.014, { ao: 0, line: false }),
    headPart(maskD, 330, 0.0064, { ao: 0.5 }),
    headPart([field((x, y, z) => max(abs(hoodD(x, y, z) - 0.004 * sin(y * 40 + 3 * x * 20)) - 0.0125, z > 0 ? opening(x, y, z) : -1), [-0.16, 0.31], CLOTH)], 620, 0.0088, {
      ao: 0.9,
      skin: hoodSkin,
    }),
    headPart([field((x, y, z) => max(abs(hoodD(x, y, z)) - 0.0165, abs(opening(x, y, z) + 0.006) - 0.009, 0.02 - z), [-0.16, 0.31], GILT)], 130, 0.0072, {
      line: false,
      skin: hoodSkin,
    }),
  );
  const H = new Raw(false);
  H.metal = 1;
  const c = [0, HY + 0.2, -0.055],
    F = halo(H, { r: 0.17, w: 0.013, c, from: -1.6, to: 1.6, n: 18 });
  for (const s of SIDES) {
    // a crescent, horns upwards
    const a = (t) => 2.1 - t * 2.35,
      cc = [s * 0.13, HY + 0.29, -0.06],
      p = (t, r) => [cc[0] + s * cos(a(t) - 1.35) * r, cc[1] - 0.0 + sin(a(t) - 1.35) * r, cc[2]];
    H.leaf({
      n: 11,
      m: 2,
      back: 2,
      th: 0.008,
      gap: 0.008,
      flip: -s,
      P: (u, v) => p(u, 0.155 + 0.02 * v * sin(PI * clamp(0.04 + 0.94 * u)) ** 0.8),
      front: (u, v) => blend(...GOLD, v ? 0.95 : 0.45),
      bone: B.head,
    });
    for (const [t, r] of [
      [0.35, 0.1],
      [0.6, 0.1],
    ]) {
      const o = p(t, r);
      H.tube(Array.from({ length: 7 }, (_, i) => add(o, [cos((i / 7) * TAU) * 0.027, sin((i / 7) * TAU) * 0.027, 0])), 0.0055, 3, gold, B.head, true);
    }
    // points on the outside, and drops of gold hanging from it
    for (const t of [0.25, 0.48, 0.7]) H.ray(p(t, 0.175), p(t, t === 0.48 ? 0.3 : 0.235), 0.017, 0.011, [0, 1, 0.2], ...GOLD, B.head, 0.2);
    for (const x of [0.15, 0.19, 0.225]) {
      const o = [s * x, HY + 0.185 + (x - 0.15) * 0.4, -0.055];
      H.links(o, add(o, [0, -0.07 - 0.03 * (x > 0.17 && x < 0.2), 0]), 0, 0.006, ...GOLD, B.head, 0.022);
      H.ray(add(o, [0, -0.075, 0]), add(o, [0, -0.14, 0]), 0.012, 0.012, [1, 0, 0], ...GOLD, B.head, 0.6);
    }
    H.metal = 0;
    const j = [s * 0.128, HY + 0.225, -0.04];
    H.ray(add(j, [0, 0, -0.02]), add(j, [0, 0, 0.028]), 0.024, 0.024, [1, 0, 0], 0x15151f, 0x4a4c60, B.head, 0.7);
    H.metal = 1;
  }
  rays(H, F, 0.17, [[0, 0.3, 0.03], ...[-0.95, -0.62, -0.32, 0.32, 0.62, 0.95].map((a) => [a, 0.12, 0.012])]);
  for (const s of SIDES) H.ray([0, HY + 0.44, -0.055], [s * 0.05, HY + 0.455, -0.055], 0.012, 0.01, [0, 1, 0], ...GOLD, B.head, 0.3);
  parts.push(raw(H, { shadow: 1 }), raw(C));
  // rings of light round every wrist
  const G = new Raw(false);
  for (const s of SIDES)
    for (const low of [false, true]) {
      const n = 'ha' + R_L(s) + (low ? '2' : ''),
        f = FRAMES[B[n]];
      for (const [r, off, tx] of low ? [[0.125, -0.075, 0.25]] : [[0.115, -0.02, 0.35], [0.1, -0.12, -0.3]]) {
        const o = add(f.o, f.z, off),
          u = unit(add(f.x, f.z, tx)),
          v = f.y;
        G.tube(Array.from({ length: 22 }, (_, i) => add(add(o, u, cos((i / 22) * TAU) * r), v, sin((i / 22) * TAU) * r)), 0.0062, 4, (t) => blend(0xf0700e, 0xffb648, 0.5 + 0.5 * sin(t * TAU * 2)), B[n], true);
      }
    }
  return { main: parts, glow: [raw(G)] };
}

/* ==================== the Choirling ==================== */
// A wing held open: the arm goes up and out from the shoulder blade, and the feathers fan from straight out to straight down.
function fan(s, { w = WING, names = ['wi', 'wj'], span = 0.72, rise = 0.42, long = 0.62, base = [0x9c8c70, 0xf6efe2], size = 1, back = 0.32, a1 = -1.45, n = [10, 9, 8] }) {
  const R = new Raw(false),
    b2 = names.map((k) => B[k + R_L(s)]),
    o = w.root,
    at = (x, y, z) => [s * (o[0] + x * size), TORSO + o[1] + y * size, o[2] - 0.03 - back * x * size - z * size],
    a0 = atan2(rise, span) * 0.75,
    edge = (t) => [span * t, rise * sin((t * PI) / 2) ** 0.85 * (0.75 + 0.25 * t)],
    // white, greyer at the quill, the tips worn and here and there dipped in gold
    vane = (i, u, v, k) => blend(shade(blend(...base, 0.2 + u * 1.2), (v === 0 ? 1.06 : v < 0 ? 0.93 : 0.74) * (0.93 + 0.1 * sin(i * 2.4)) * k * (0.66 + 0.34 * ss(0.05, 0.45, u))), 0xb98a3e, ss(0.72, 1, u) * (i % 3 === 1 ? 0.75 : 0.2));
  const row = (c, from, to, b0, b1, len, wd, z, k, seg) => R.plumage({ out: at, edge, bones: b2, reach: 1, flip: s, rows: [{ n: c, from, to, a0: b0, a1: b1, len, w: wd, z, seg, lag: 0.3, bend: -0.1, front: (u, v, i) => vane(i, u, v, k), torn: 4 }] });
  row(n[0], 1, 0.12, a0, a1, (q) => long * (1 - 0.45 * q), 0.062, 0, 0.98, 4);
  row(n[1], 0.96, 0.08, a0 - 0.12, a1 + 0.05, (q) => long * (0.64 - 0.24 * q), 0.056, 0.03, 1.04, 3);
  row(n[2], 0.9, 0.06, a0 - 0.25, a1 + 0.1, (q) => long * (0.38 - 0.12 * q), 0.05, 0.05, 1.1, 2);
  // and small ones over the front of the arm
  R.plumage({ out: (x, y, z) => at(x, y, -0.012 - z), edge, bones: b2, reach: 1, flip: -s, rows: [{ n: n[2], from: 0.92, to: 0.05, a0: a0 - 0.2, a1: a1 + 0.1, len: (q) => long * (0.42 - 0.14 * q), w: 0.052, z: 0, seg: 2, lag: 0.2, bend: 0, front: (u, v, i) => vane(i, u * 0.7, v, 1.1) }] });
  const G = Array.from({ length: 8 }, (_, i) => at(...edge(i / 7), 0.035));
  R.tube(G, G.map((_, i) => 0.042 * (1 - 0.75 * (i / 7) ** 1.5) * size), 6, (u, q) => blend(...base, 0.72 + 0.35 * q[1]), (u) => chain(b2, u));
  return R;
}
function choir() {
  const parts = [],
    LINEN = { color: [0xa8987a, 0xeee4d0] },
    fold = (x, y, z) => 0.0026 * sin(atan2(x, z) * 9 + 2.2 * sin(y * 13)),
    trunk = [
      ell(0.125, 0.2, 0.105, { p: [0, 0.08, 0], ...LINEN }),
      ell(0.165, 0.2, 0.125, { p: [0, 0.32, 0], ...LINEN, k: 0.09 }),
      cap([0.03, 0.48, -0.01], [0.2, 0.475, -0.01], 0.078, 0.078, { ...LINEN, k: 0.06, mirror: true }),
      cap([0, 0.5, 0], [0, 0.66, 0.005], 0.07, 0.07, { ...LINEN, k: 0.05 }),
    ],
    D = K_solid(trunk);
  parts.push({ cell: 0.0115, tris: 520, span: 0.55, center: K.TC, skin: K.spine, ao: 0.8, prims: inTorso(trunk.map((q) => ({ ...q, dist: (x, y, z) => q.dist(x, y, z) - fold(x, y, z) }))) });
  // the collar, rolled up round the neck
  const roll = [
    tor(0.092, 0.04, { p: [0, 0.655, 0.005], r: [0.1, 0, 0.04], ...LINEN }),
    tor(0.104, 0.042, { p: [0, 0.6, 0.008], r: [0.16, 0, -0.05], ...LINEN, k: 0.016 }),
    tor(0.13, 0.04, { p: [0, 0.538, 0.012], r: [0.3, 0, 0.05], ...LINEN, k: 0.02 }),
  ];
  parts.push({ cell: 0.0098, tris: 330, span: 0.36, center: [0, TORSO + 0.59, 0], skin: hoodSkin, ao: 0.8, prims: inTorso(roll) });
  // sleeves in two tiers, each bound in gold
  for (const s of SIDES) {
    const tier = (bone, l0, l1, r0, r1, tris, sk) => {
        const F = FRAMES[B[bone + R_L(s)]],
          d = (x, y, z) => hypot(x, z) - mix(r0, r1, clamp((-y - l0) / (l1 - l0))) - 0.007 * sin(atan2(x, z) * 6 + 1) * clamp((-y - l0) / (l1 - l0)),
          // the outer end hangs, so the hem is longer below
          end = (x, y, z) => -l1 - y - 0.12 * max(0, z) * (bone === 'la' ? -1 : 0);
        return [
          { cell: 0.0105, tris, span: 0.32, center: add(F.o, F.y, -(l0 + l1) / 2), skin: sk, ao: 0.7, prims: place(F, [field((x, y, z) => max(abs(d(x, y, z)) - 0.0085, end(x, y, z), y + l0), [-l1 - 0.03, -l0], LINEN)]) },
          { cell: 0.0082, tris: 90, span: 0.3, center: add(F.o, F.y, -l1), skin: sk, prims: place(F, [field((x, y, z) => max(abs(d(x, y, z)) - 0.0125, abs(end(x, y, z) + 0.014) - 0.015), [-l1 - 0.03, -l1 + 0.06], GILT)]) },
        ];
      },
      ua = B['ua' + R_L(s)],
      la = B['la' + R_L(s)];
    parts.push(...tier('ua', -0.09, 0.2, 0.097, 0.13, 170, () => ({ [ua]: 0.8, [B.torso]: 0.2 })));
    parts.push(...tier('la', -0.05, 0.24, 0.062, 0.122, 170, () => ({ [la]: 1 })));
    parts.push(
      K.onArm(s, [cap([0, -0.14, 0], [0, -W + 0.02, 0], 0.036, 0.029, PORC), cyl(0.036, 0.036, 0.022, 0.006, { p: [0, -W + 0.05, 0], ...GILT })], 0.4, 70, 0.0088),
      K.onHand(s, palm(PORC, 0.95), 190, 0.0068),
    );
  }
  // bare legs that have never had to walk
  parts.push(
    ...K.eachLeg(({ shin, foot }) => [
      shin([cap([0, 0.05, 0.005], [0, -0.1, 0.0], 0.062, 0.06, PORC), cap([0, -0.08, -0.012], [0, -SIZE.shin + 0.05, 0], 0.056, 0.036, { ...PORC, k: 0.04 })], 120, 0.0105),
      foot([cap([0, 0.05, -0.018], [0, -0.03, -0.022], 0.038, 0.038, PORC), cap([0, -0.022, -0.01], [0, -0.05, 0.1], 0.038, 0.032, { ...PORC, k: 0.03 }), ...[0, 1, 2, 3, 4].map((i) => cap([-0.026 + i * 0.013, -0.052, 0.11], [-0.029 + i * 0.0145, -0.056, 0.146 - i * 0.008], 0.0125 - i * 0.001, 0.0095, { ...PORC, k: 0.006 }))], 150, 0.0086),
    ]),
  );
  // skirts: one short, one shorter, both in rags
  parts.push(
    raw(gown({ r0: 0.14, r1: 0.285, len: 0.6, seed: 2.2, waves: 8, tear: 2.2, seg: 32, base: [0xeadfca, 0xa08e6c], sweep: 0.8 }), { shadow: 1 }),
    raw(gown({ r0: 0.15, r1: 0.27, len: 0.42, seed: 5, waves: 7, tear: 1.7, seg: 28, top: 0.11, base: [0xf0e6d2, 0xb7a683], sweep: 0.5 })),
  );
  // strips that have torn loose, and curl
  const R = new Raw(false);
  for (const [a, l, w, sd] of [
    [1.15, 0.62, 0.022, 1],
    [-1.2, 0.66, 0.02, 2.6],
    [1.9, 0.7, 0.024, 4],
    [-2.0, 0.6, 0.022, 0.4],
    [2.7, 0.62, 0.018, 3.2],
  ]) {
    const d = [sin(a), 0, cos(a)],
      e = [d[2], 0, -d[0]];
    R.leaf({
      n: 9,
      m: 2,
      back: 1,
      th: 0,
      gap: 0.005,
      flip: -1,
      P: (u, v) => {
        const r = 0.19 + 0.2 * u + 0.03 * sin(u * 9 + sd),
          x = 0.05 * sin(u * 7 + sd) * u + v * w * (1 - 0.6 * u);
        return [d[0] * r + e[0] * x, HP + 0.04 - l * u + 0.025 * sin(u * 11 + sd) * u, d[2] * r + e[2] * x - 0.04 * u];
      },
      front: (u) => blend(0xeadfc8, 0x94835f, u),
      bone: (u) => [...around(a).map(([b, k]) => [b, k])],
    });
  }
  // the stole: across the shoulders and down to the shins, thick with thread
  const over = (x, y, z) => D(x, y, z) - 0.008;
  for (const s of SIDES) {
    const top = [
        [PI * 0.86, 0.44],
        [2.1, 0.545],
        [1.2, 0.555],
        [0.62, 0.5],
        [0.5, 0.36],
        [0.52, 0.2],
        [0.6, 0.06],
      ].map(([a, y]) => add(onto(over, s * a, y, 0.02), [0, TORSO, 0])),
      foot = [
        [0.135, -0.2, 0.225],
        [0.175, -0.42, 0.285],
        [0.215, -0.62, 0.315],
      ].map(([x, y, z]) => [s * x, HP + y, z]),
      pts = [...top, ...foot],
      N = pts.length - 1,
      P = (u, v, h = 0) => {
        const q = clamp(u) * N,
          i = min(N - 1, q | 0),
          f = q - i,
          g = (k) => pts[clamp(k, 0, N) | 0],
          c = [0, 1, 2].map((k) => {
            const [a, b, c2, d2] = [g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k]];
            return b + 0.5 * f * (c2 - a + f * (2 * a - 5 * b + 4 * c2 - d2 + f * (3 * (b - c2) + d2 - a)));
          }),
          // across: along the shoulder while it crosses it, sideways after
          k = ss(0.18, 0.42, u),
          e = unit([1, 0, -0.25 * s * k]),
          w = 0.05 * (1 + 0.32 * ss(0.6, 1, u)),
          nrm = unit([c[0] * 0.6, u < 0.4 ? 0.5 : 0, c[2]]);
        return add(add(c, e, v * w), nrm, h);
      },
      bone = (u) => (u < 0.62 ? B.torso : [[B['sk' + R_L(s)], 0.5 * ss(0.64, 0.8, u)], [B.front, 0.5 * ss(0.64, 0.8, u)], [B.hips, 1 - ss(0.64, 0.8, u)]]),
      Q = new Raw(false);
    Q.leaf({ n: 18, m: 4, back: 2, th: 0, gap: 0.006, flip: -1, P, front: (u, v) => (abs(v) > 0.95 ? blend(...GOLD, 0.82) : abs(v) > 0.4 ? blend(0xcdb98c, 0xe9dcc0, 0.4) : blend(0xf0e6d0, 0xc9b690, u)), rear: () => 0x6d5c3e, bone });
    Q.metal = 1;
    // a vine, with a leaf at every turn
    for (let i = 0; i < 13; i++) {
      const u = 0.3 + i * 0.052,
        q = i % 2 ? 1 : -1;
      Q.ray(P(u, -q * 0.3, 0.006), P(u + 0.052, q * 0.3, 0.006), 0.0068, 0.004, [1, 0, 0], ...GOLD, bone(u), 0.5);
      Q.ray(P(u + 0.026, 0, 0.006), P(u + 0.034, q * 0.72, 0.006), 0.014, 0.004, [0, 1, 0], ...GOLD, bone(u), 0.55);
    }
    for (let i = 0; i < 7; i++) {
      const p = P(1, -0.96 + i * 0.32);
      Q.ray(p, add(p, [s * 0.008 * (i - 3), -0.075 - 0.012 * (i % 2), 0.004]), 0.009, 0.007, [1, 0, 0], ...GOLD, bone(1), 0.7);
    }
    parts.push(raw(Q));
  }
  // gold thread at the throat, a rope for a belt, and what hangs from it
  R.metal = 1;
  for (const s of SIDES)
    for (let i = 0; i < 4; i++) {
      const p = add(onto(over, s * (0.05 + i * 0.07), 0.44 - i * 0.02, 0.006), [0, TORSO, 0]),
        q = add(onto(over, s * 0.02, 0.37 - i * 0.022, 0.006), [0, TORSO, 0]);
      R.ray(p, q, 0.011, 0.004, [1, 0, 0], ...GOLD, B.torso, 0.5);
    }
  for (const k of [0, 1])
    R.tube(
      Array.from({ length: 30 }, (_, i) => {
        const a = (i / 30) * TAU,
          w = a * 15 + k * PI;
        return [sin(a) * (0.158 + 0.011 * cos(w)), HP + 0.105 + 0.011 * sin(w) - 0.012 * cos(a), cos(a) * (0.137 + 0.011 * cos(w))];
      }),
      0.0125,
      4,
      (u, q) => blend(0x6e4d20, 0xd2a456, 0.5 + 0.5 * q[1]),
      B.hips,
      true,
    );
  // the knot, and two loose ends
  R.ray([0.06, HP + 0.13, 0.145], [0.075, HP + 0.06, 0.155], 0.03, 0.024, [1, 0, 0], 0x7d5a28, 0xd2a456, B.hips, 0.5);
  for (const [x, l] of [[0.05, 0.3], [0.095, 0.24]]) {
    R.tube([[0.07, HP + 0.08, 0.155], [x, HP - l * 0.5, 0.215], [x + 0.01, HP - l, 0.25]], 0.009, 4, (u, q) => blend(0x6e4d20, 0xd2a456, 0.5 + 0.5 * q[1]), B.front);
    R.ray([x + 0.01, HP - l, 0.25], [x + 0.012, HP - l - 0.085, 0.258], 0.02, 0.02, [1, 0, 0], ...GOLD, B.front, 0.4);
  }
  // bracelets, and a chain from each to the hip
  for (const s of SIDES) {
    const h = K.mid(s, W - 0.02),
      la = B['la' + R_L(s)];
    let p = h;
    for (let i = 1; i <= 4; i++) {
      const q = add(h, [s * (0.02 + 0.012 * i), -0.055 * i, -0.012 * i]);
      R.links(p, q, 0, 0.0085, ...GOLD, la, 0.03);
      p = q;
    }
  }
  // the censer hangs from the belt on a bone of its own
  const G = GEAR,
    turnedAt = (prof, k = 8, o = [0, 0, 0]) => R.tube(prof.map(([, y]) => add(add(G, o), [0, y, 0])), prof.map(([r]) => max(0.001, r)), k, (u, q) => blend(0x5d3f16, 0xd0a04c, 0.45 + 0.4 * q[1] + 0.25 * q[0]), B.gear);
  turnedAt([[0.012, -0.44], [0.044, -0.43], [0.03, -0.405], [0.018, -0.39], [0.055, -0.365], [0.084, -0.325], [0.09, -0.3], [0.08, -0.285]], 9);
  turnedAt([[0.082, -0.272], [0.078, -0.25], [0.05, -0.205], [0.036, -0.2], [0.034, -0.17], [0.04, -0.165], [0.014, -0.13], [0.006, -0.105]], 9);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU,
      d = [sin(a), 0, cos(a)];
    R.ray(add(add(G, [0, -0.29, 0]), d, 0.082), add(add(G, [0, -0.262, 0]), d, 0.08), 0.014, 0.008, [d[2], 0, -d[0]], ...GOLD, B.gear, 0.5);
    if (i % 3 === 0) {
      R.ray(add(add(G, [0, -0.3, 0]), d, 0.085), add(add(G, [0, -0.3, 0]), d, 0.112), 0.012, 0.012, [0, 1, 0], ...GOLD, B.gear, 0.6);
      R.links(add(add(G, [0, -0.298, 0]), d, 0.1), G, 0, 0.0068, ...GOLD, B.gear, 0.024);
    }
  }
  parts.push(raw(R));

  // the head: an egg, broken and mended, its back held on by a strap
  const Z = 1.78, // how much bigger than a head should be
    DROP = 0.055,
    big = (list) => list.map((q) => ({ ...q, dist: (x, y, z) => q.dist(x / Z, (y + DROP) / Z, z / Z) * Z, ...(q.y ? { y: q.y.map((v) => v * Z - DROP) } : {}) })),
    shell = ell(0.092, 0.126, 0.104, { p: [0, 0.128, 0] }).dist,
    edge = (x, y, z) => z + 0.022 - 0.1 * abs(y - 0.13), // where the face ends and the rest begins
    EGG = { color: [0xd8cdb9, 0xfffaf0], tint: (x, y, z) => 1 - 0.12 * bump(sin(x * 9 + y * 13 + 3 * sin(z * 8)), 0.06) },
    faceP = big([field((x, y, z) => max(shell(x, y, z) - 0.0035, -edge(x, y, z)), [-0.01, 0.26], EGG)]),
    whole = big([field((x, y, z) => shell(x, y, z), [-0.01, 0.26], EGG)]);
  parts.push(
    headPart(faceP, 420, 0.0125, { ao: 0.2, span: 0.6 }),
    headPart(big([field((x, y, z) => max(shell(x, y, z), edge(x, y, z) + 0.002), [-0.01, 0.26], EGG)]), 260, 0.0135, { ao: 0.25, span: 0.6 }),
    headPart(big([field((x, y, z) => max(shell(x, y, z) - 0.0062, abs(edge(x, y, z) + 0.001) - 0.0035), [-0.01, 0.26], metal([0x5a4322, 0x9b7840], 0))]), 200, 0.0092, { span: 0.6, line: false }),
    headPart(big([field((x, y, z) => max(shell(x, y, z) - 0.0052, abs(y - 0.148 - 0.05 * z) - 0.0115, edge(x, y, z) - 0.002), [0.1, 0.19], { color: [0x3a2516, 0x7a5334] })]), 130, 0.0095, { span: 0.6 }),
  );
  let i0 = 0;
  const cr = new Raw(false),
    HM = K.inHead(whole),
    line = (l, w = 0.0042) => cr.paint(HM, l.map(([x, y], i) => [x * Z * 0.94, HY + (y * Z - DROP) * 0.94, 1.5 * w * (i === l.length - 1 ? 0.35 : i ? 0.75 : 1)]), i0++ % 2 ? 0x8a6430 : 0x5f4626, B.head, 0.6, 0.009);
  line([[0.05, 0.215], [0.036, 0.19], [0.052, 0.166], [0.034, 0.14], [0.046, 0.112], [0.03, 0.09]], 0.006);
  line([[0.036, 0.19], [0.008, 0.196], [-0.014, 0.178], [-0.03, 0.186], [-0.044, 0.205]]);
  line([[-0.014, 0.178], [-0.01, 0.15], [-0.032, 0.128], [-0.056, 0.132], [-0.068, 0.118]], 0.005);
  line([[-0.032, 0.128], [-0.028, 0.102], [-0.046, 0.078], [-0.04, 0.052]]);
  line([[0.034, 0.14], [0.012, 0.128], [0.004, 0.1], [0.012, 0.07], [0.002, 0.048]], 0.0045);
  line([[0.052, 0.166], [0.068, 0.158], [0.074, 0.14]]);
  line([[0.046, 0.112], [0.062, 0.096], [0.058, 0.074]]);
  line([[0.004, 0.1], [-0.014, 0.092], [-0.02, 0.07]], 0.0035);
  parts.push(raw(cr));
  // a crown of thorns in gold, floating
  const H = new Raw(false),
    hc = [0, HY + 0.47, -0.03];
  H.metal = 1;
  const F = halo(H, { r: 0.205, w: 0.011, d: 0.008, c: hc, tilt: PI / 2 - 0.16, n: 30 });
  halo(H, { r: 0.152, w: 0.006, d: 0.006, c: hc, tilt: PI / 2 - 0.16, n: 24 });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    H.ray(F(a, 0.155, 0), F(a + 0.17 * (i % 2 ? 1 : -1), 0.198, 0), 0.0075, 0.006, sub(F(a + 0.1, 0.18, 0), F(a, 0.18, 0)), ...GOLD, B.head, 0.5);
    if (i % 2 === 0) H.ray(F(a, 0.208, 0), F(a + 0.05, i % 6 === 0 ? 0.29 : 0.25, 0), 0.013, 0.01, sub(F(a + 0.1, 0.2, 0), F(a, 0.2, 0)), ...GOLD, B.head, 0.15);
  }
  // the points that stand up, tallest in front
  for (const [a, l] of [[PI, 0.13], [PI - 0.3, 0.06], [PI + 0.3, 0.06], [0, 0.08], [1.57, 0.06], [-1.57, 0.06]]) H.ray(F(a, 0.205, 0), add(F(a, 0.215, 0), [0, l, 0]), 0.018, 0.012, [1, 0, 0], ...GOLD, B.head, 0.3);
  parts.push(raw(H, { shadow: 1 }));
  for (const s of SIDES) parts.push(raw(fan(s, {}), { shadow: 1 }), raw(fan(s, { w: WING2, names: ['wk', 'wl'], span: 0.62, rise: 0.02, long: 0.5, a1: -1.6, back: 0.3, n: [8, 7, 6] }), { shadow: 1 }));
  const L = new Raw(false);
  L.tube([-0.284, -0.278, -0.27].map((y) => add(G, [0, y, 0])), [0.074, 0.082, 0.07], 8, () => 0xffa030, B.gear);
  L.tube(Array.from({ length: 24 }, (_, i) => F((i / 24) * TAU, 0.179, 0)), 0.0055, 3, () => 0xffbe58, B.head, true);
  return { main: parts, glow: [raw(L)] };
}

/* ==================== the Candlemother ==================== */
// a candle: wax that has run, a wick, and a flame in the light's own mesh
const WAX = [0xc9b48c, 0xfff3d8];
function candle(P, L, o, h, r, bone, { runs = 2, seed = 0, fl = 1 } = {}) {
  P.metal = 0;
  P.tube([add(o, [0, -0.01, 0]), add(o, [0, 0.012, 0]), add(o, [0, h * 0.5, 0]), add(o, [0, h, 0]), add(o, [0, h * 0.97, 0])], [r * 1.35, r * 1.12, r, r * 1.04, 0.001], 6, (u, q) => shade(blend(...WAX, 0.35 + 0.65 * u), 0.92 + 0.12 * q[0]), bone);
  for (let i = 0; i < runs; i++) {
    const a = seed + i * 2.4,
      d = [sin(a) * r * 0.95, 0, cos(a) * r * 0.95],
      l = h * (0.45 + 0.3 * abs(sin(seed * 3 + i)));
    P.ray(add(add(o, [0, h, 0]), d), add(add(o, [0, h - l, 0]), d, 1.1), r * 0.34, r * 0.34, [d[2], 0, -d[0]], WAX[1], WAX[1], bone, 0.75);
  }
  const f = (y) => add(o, [0, h + y * fl, 0]);
  L.tube([f(0.004), f(0.018), f(0.036), f(0.062), f(0.092)], [0.003, 0.0135, 0.0155, 0.0085, 0.0008].map((v) => v * fl), 5, (u) => blend(blend(0xff7a18, 0xffd070, min(1, u * 1.8)), 0xfff0c0, max(0, u * 1.6 - 0.9)), bone);
}
// wax over an edge, in drops of every length
function drips(P, list, bone, col = WAX) {
  P.metal = 0;
  for (const [p, l, r] of list) {
    const b = typeof bone === 'function' ? bone(p) : bone;
    P.tube([add(p, [0, 0.012, 0]), add(p, [0, -l * 0.5, 0.004]), add(p, [0, -l * 0.86, 0.004]), add(p, [0, -l, 0.004])], [r, r * 0.6, r * 0.95, 0.001], 4, (u, q) => shade(blend(...col, 0.55 + 0.4 * q[1]), 1), b);
  }
}
function mother() {
  const parts = [],
    ROBE = { color: [0xa8987a, 0xefe5d0] },
    BRZ = { ...BRONZE, iron: metal([0x5a4526, 0x9c7b42], 0.5), iron2: metal([0x6a522c, 0xb08c4c], 0.4) },
    fold = (x, y, z) => 0.007 * sin(atan2(x, z) * 11 + 1.4 * sin(y * 9)),
    trunk = [
      ell(0.13, 0.2, 0.105, { p: [0, 0.08, 0], ...ROBE }),
      ell(0.178, 0.19, 0.132, { p: [0, 0.34, 0], ...ROBE, k: 0.09 }),
      ell(0.07, 0.07, 0.06, { p: [0.072, 0.35, 0.088], ...ROBE, k: 0.05, mirror: true }),
      cap([0.03, 0.49, -0.015], [0.2, 0.49, -0.01], 0.078, 0.076, { ...ROBE, k: 0.06, mirror: true }),
    ],
    D = K_solid(trunk),
    over = (x, y, z) => D(x, y, z) - 0.006;
  parts.push({ cell: 0.0115, tris: 420, span: 0.55, center: K.TC, skin: K.spine, ao: 0.7, prims: inTorso(trunk.map((q) => ({ ...q, dist: (x, y, z) => q.dist(x, y, z) - fold(x, y, z) }))) });
  // the head: white, blindfolded, wrapped to the chin
  const face = visage(PORC);
  parts.push(
    headPart(face, 380, 0.0064, { ao: 0.5 }),
    headPart([cut(grow(ell(0.088, 0.118, 0.101, { p: [0, 0.142, 0.012] }).dist, 0.011), (x, y, z) => abs(y - 0.148 - 0.06 * min(0, z)) - 0.026 - 0.002 * sin(x * 50 + 1), { color: [0x6f5d3f, 0xb7a47c], disp: (x, y, z) => 0.0024 * sin(y * 320 + x * 26) }, [0.11, 0.18])], 170, 0.0072),
    headPart([tor(0.078, 0.026, { p: [0, 0.0, 0.012], r: [0.2, 0, 0], ...ROBE }), tor(0.096, 0.026, { p: [0, -0.045, 0.014], r: [0.25, 0, 0.08], ...ROBE, k: 0.02 }), tor(0.112, 0.026, { p: [0, -0.085, 0.016], r: [0.3, 0, -0.06], ...ROBE, k: 0.02 })], 260, 0.0088, { ao: 0.9, skin: hoodSkin }),
    headPart([field((x, y, z) => max(abs(hoodD(x, y, z) - 0.004 * sin(y * 36 + 60 * x)) - 0.0125, z > 0 ? opening(x, y, z) : -1), [-0.16, 0.31], ROBE)], 620, 0.0088, { ao: 0.9, skin: hoodSkin }),
    headPart([field((x, y, z) => max(abs(hoodD(x, y, z)) - 0.0165, abs(opening(x, y, z) + 0.008) - 0.012, 0.02 - z), [-0.16, 0.31], GILT)], 170, 0.0072, { line: false, skin: hoodSkin }),
  );
  // gauntlets of dark bronze, claws and all
  parts.push(...thin(K.gauntlets({ ...BRZ, n: 2 }), 0.5));
  // robe, shoes
  parts.push(raw(gown({ r0: 0.135, r1: 0.36, len: 1.1, seed: 1.1, waves: 10, tear: 1.7, seg: 34, sweep: 0.7, base: [0xf0e6d2, 0x9d8c6a] }), { shadow: 1 }));
  parts.push(raw(gown({ r0: 0.145, r1: 0.345, len: 0.96, seed: 4, waves: 8, tear: 2, seg: 28, sweep: 0.5, base: [0xefe4ce, 0xb3a27e] })));
  parts.push(...K.eachLeg(({ foot }) => [foot([cap([0, 0.05, -0.01], [0, -0.03, -0.02], 0.05, 0.046, { color: [0x1a1412, 0x4a3b33] }), cap([0, -0.03, 0], [0, -0.055, 0.16], 0.046, 0.026, { color: [0x1a1412, 0x4a3b33], k: 0.03 })], 90, 0.0105)]));

  const P = new Raw(false),
    L = new Raw(false);
  // wide sleeves, torn, falling from the elbow
  for (const s of SIDES) {
    const n = R_L(s),
      up = FRAMES[B['ua' + n]],
      lo = FRAMES[B['la' + n]];
    // round the arm, in the arm's own frame
    const S2 = new Raw(false);
    S2.drape({
      seg: 16,
      rows: [0, 0.25, 0.45, 0.65, 0.85, 1],
      P: (t, a) => {
        const F = t < 0.42 ? up : lo,
          l = t < 0.42 ? A * (t / 0.42) : (t - 0.42) * 0.36,
          c = add(F.o, F.y, -l),
          r = 0.098 + 0.06 * t ** 1.5 + 0.008 * sin(a * 5 + t * 3),
          in_ = s * -sin(a), // towards the ribs is down, once the arms are lifted
          hang = t * t * (0.2 + 0.05 * sin(a * 7 + s)) * (0.35 + 0.65 * max(0, in_));
        return add(add(add(c, F.x, sin(a) * r * s * 1), F.z, cos(a) * r), [0, -1, 0], hang);
      },
      col: (t, a) => shade(blend(0xefe5d0, 0xa39270, t ** 1.6), 0.86 + 0.14 * sin(a * 5 + t * 3)),
      bone: (t) => (t < 0.05 ? [[B['ua' + n], 0.6], [B.torso, 0.4]] : chain([B['ua' + n], B['la' + n]], ss(0.3, 0.55, t))),
      inside: 0x5a4a31,
    });
    parts.push(raw(S2, { shadow: 1 }));
  }
  // the mantle, stiff with wax
  const cape = (t, a) => {
      const sh = abs(sin(a)),
        r = mix(0.12, 0.31, t ** 0.75) * (0.86 + 0.26 * sh) + 0.007 * sin(a * 11) * t,
        y = TORSO + 0.59 - 0.31 * t ** 1.35 - 0.07 * t * (1 - sh) + 0.018 * sin(a * 7 + 1) * max(0, t - 0.8);
      return [sin(a) * r, y, cos(a) * r * 0.82 - 0.005];
    },
    capeBone = (a) => [[B.torso, 0.8], [sin(a) < 0 ? B.shR : B.shL, 0.2 * abs(sin(a))], [B.torso, 0.2 - 0.2 * abs(sin(a))]],
    M = new Raw(false);
  M.drape({ seg: 32, rows: [0, 0.2, 0.42, 0.62, 0.8, 0.805, 0.985, 1], P: cape, col: (t, a) => (t > 0.802 && t < 0.99 ? blend(...GOLD, 0.1 + 0.6 * sin(a * 30) ** 2) : shade(blend(0xf6ecd8, 0xcdbd98, t), 0.92 + 0.08 * sin(a * 11))), bone: (t, a) => capeBone(a), inside: 0x6d5c3e });
  parts.push(raw(M, { shadow: 1 }));
  // rows of candles on both shoulders, and the wax that has run down from them
  let n0 = 0;
  for (const s of SIDES)
    for (const [t, a, h, r] of [[0.34, 1.57, 0.12, 0.02], [0.42, 1.1, 0.085, 0.019], [0.4, 2.05, 0.1, 0.019], [0.62, 1.4, 0.075, 0.018], [0.6, 1.85, 0.06, 0.018], [0.3, 0.75, 0.055, 0.016], [0.36, 2.6, 0.07, 0.017]]) candle(P, L, add(cape(t, s * a), [0, -0.004, 0]), h, r, capeBone(s * a), { runs: 2, seed: n0++ });
  drips(P, Array.from({ length: 34 }, (_, i) => {
    const a = i * 2.399,
      t = 0.42 + 0.42 * abs(sin(i * 1.7)),
      p = cape(t, a);
    return [[p[0] * 1.03, p[1], p[2] * 1.03], 0.06 + 0.13 * abs(sin(i * 3.1)) ** 2, 0.0105 + 0.005 * abs(sin(i))];
  }), (p) => capeBone(atan2(p[0], p[2])));
  // collar, cross
  P.metal = 1;
  P.leaf({ n: 12, m: 3, back: 0, th: 0.006, flip: 1, P: (u, v) => { const a = (u - 0.5) * 2.5; return add(cape(0.16 + 0.12 * v, a), [sin(a) * 0.012, 0.0, cos(a) * 0.016]); }, front: (u, v) => blend(...GOLD, abs(v) > 0.9 ? 0.95 : 0.4 + 0.4 * sin(u * 40) ** 2), bone: B.torso });
  for (const s of SIDES) P.ray([s * 0.115, TORSO + 0.5, 0.13], [s * 0.118, TORSO + 0.498, 0.165], 0.03, 0.03, [1, 0, 0], ...GOLD, B.torso, 0.4);
  const front = (x, y) => { let z = 0.3; for (let i = 0; i < 40; i++) z -= max(-0.01, over(x, y - TORSO, z) - 0.012) * 0.7; return z; };
  chainOf(P, [[0.09, TORSO + 0.5, 0.15], [0.055, TORSO + 0.38, front(0.055, TORSO + 0.38)], [0, TORSO + 0.29, front(0, TORSO + 0.29) + 0.005], [-0.055, TORSO + 0.38, front(-0.055, TORSO + 0.38)], [-0.09, TORSO + 0.5, 0.15]], B.torso, 0.009);
  const zc = front(0, TORSO + 0.22) + 0.014;
  P.ray([0, TORSO + 0.29, zc], [0, TORSO + 0.13, zc], 0.014, 0.01, [1, 0, 0], ...GOLD, B.torso, 0.5);
  P.ray([-0.045, TORSO + 0.235, zc], [0.045, TORSO + 0.235, zc], 0.014, 0.01, [0, 1, 0], ...GOLD, B.torso, 0.5);
  // belt with its boss; under it, black chains that cross, with everything she has been given to carry
  parts.push({
    cell: 0.0088,
    tris: 260,
    span: 0.32,
    center: [0, TORSO, 0],
    skin: only('hips'),
    prims: inTorso([
      cut(grow(D, 0.016), (x, y) => abs(y - 0.055) - 0.034, metal([0x5b4320, 0x94733a], 0.3), [0, 0.1]),
      cut(grow(D, 0.023), (x, y) => abs(abs(y - 0.055) - 0.028) - 0.006, GILT, [0, 0.1]),
      ell(0.042, 0.042, 0.02, { p: [0, 0.055, 0.128], ...GILT }),
    ]),
  });
  const IRN = [0x1e1c20, 0x6b676c],
    hang = (pts, bone, w = 0.0125) => chainOf(P, pts, bone, w, IRN),
    bell = (p, k, bone) => {
      P.tube([0.02, 0, -0.03, -0.065, -0.08].map((y) => add(p, [0, y * k, 0])), [0.006, 0.022, 0.03, 0.036, 0.05].map((r) => r * k), 7, (u, q) => blend(...IRN, 0.45 + 0.5 * q[1] + 0.2 * q[0]), bone);
      P.ray(add(p, [0, -0.07 * k, 0]), add(p, [0, -0.105 * k, 0]), 0.012 * k, 0.012 * k, [1, 0, 0], ...IRN, bone, 0.6);
    },
    lantern = (p, bone) => {
      P.tube([0.03, 0.012, 0, -0.005, -0.085, -0.09, -0.11].map((y) => add(p, [0, y, 0])), [0.004, 0.018, 0.036, 0.027, 0.027, 0.034, 0.004], 5, (u, q) => blend(...IRN, 0.4 + 0.6 * abs(q[0])), bone);
      L.tube([-0.02, -0.045, -0.07].map((y) => add(p, [0, y, 0])), [0.012, 0.0285, 0.012], 5, () => 0xff9630, bone);
    };
  for (const s of SIDES) {
    hang([[s * 0.17, HP + 0.12, 0.09], [s * 0.1, HP + 0.055, 0.175], [0, HP - 0.01, 0.2], [-s * 0.1, HP - 0.07, 0.195], [-s * 0.19, HP - 0.1, 0.13]], B.hips);
    hang([[s * 0.19, HP - 0.09, 0.13], [s * 0.225, HP - 0.26, 0.17], [s * 0.245, HP - 0.42, 0.2]], B['sk' + R_L(s)]);
    bell([s * 0.246, HP - 0.44, 0.2], 1, B['sk' + R_L(s)]);
    hang([[s * 0.2, HP + 0.02, 0.05], [s * 0.255, HP - 0.12, 0.08]], B['sk' + R_L(s)]);
    lantern([s * 0.262, HP - 0.15, 0.085], B['sk' + R_L(s)]);
    hang([[s * 0.17, HP + 0.12, -0.09], [0, HP - 0.02, -0.18], [-s * 0.16, HP - 0.1, -0.15]], B.hips);
  }
  hang([[-0.1, HP - 0.06, -0.185], [-0.105, HP - 0.3, -0.27]], B.back);
  bell([-0.105, HP - 0.32, -0.275], 1.1, B.back);
  P.metal = 1;
  chainOf(P, [[0.0, HP + 0.1, 0.155], [0.0, HP - 0.12, 0.232], [0, HP - 0.3, 0.262]], B.front, 0.012);
  P.ray([0, HP - 0.29, 0.262], [0, HP - 0.38, 0.272], 0.02, 0.02, [1, 0, 0], ...GOLD, B.front, 0.55);

  // the long panel in the middle, the stole on either side of it
  parts.push(raw(tabard({ base: [0xb4a27c, 0xf0e6d0], len: 0.86, w: 0.085, z0: 0.165, z1: 0.318, tail: 0.05, flare: 0.45 })));
  for (const s of SIDES) {
    const Q = new Raw(false),
      SP = (u, v, h = 0) => {
        const y = TORSO + 0.44 - 1.24 * u,
          k = ss(0.24, 0.42, u),
          x = mix(0.118, 0.158, k) + 0.05 * u * k + v * 0.044 * (1 + 0.45 * u),
          z = u < 0.36 ? max(front(min(0.15, x), max(y, TORSO + 0.03)), 0.12) : mix(front(0.13, TORSO + 0.03), 0.31, ss(0.3, 1, u));
        return [s * x, y, z + 0.012 + h + 0.01 * sin(u * 7) * k];
      },
      bn = (u) => (u < 0.34 ? B.torso : [[B.hips, 1 - ss(0.36, 0.5, u)], [B.front, 0.55 * ss(0.36, 0.5, u)], [B['sk' + R_L(s)], 0.45 * ss(0.36, 0.5, u)]]);
    Q.leaf({ n: 15, m: 4, back: 2, th: 0, gap: 0.006, flip: s < 0 ? 1 : -1, P: SP, front: (u, v) => (abs(v) > 0.95 ? blend(...GOLD, 0.85) : blend(0xf1e7d2, 0xc4b189, u)), rear: () => 0x6d5c3e, bone: bn });
    Q.metal = 1;
    for (const u of [0.16, 0.3]) {
      // crosses on the breast
      Q.ray(SP(u - 0.028, 0, 0.006), SP(u + 0.03, 0, 0.006), 0.008, 0.004, [1, 0, 0], ...GOLD, bn(u), 0.4);
      Q.ray(SP(u - 0.008, -0.5, 0.006), SP(u - 0.008, 0.5, 0.006), 0.008, 0.004, [0, 1, 0], ...GOLD, bn(u), 0.5);
    }
    for (let i = 0; i < 6; i++) {
      const u = 0.68 + i * 0.05,
        q = i % 2 ? 1 : -1;
      Q.ray(SP(u, -q * 0.25, 0.006), SP(u + 0.05, q * 0.25, 0.006), 0.0075, 0.004, [1, 0, 0], ...GOLD, bn(u), 0.5);
      Q.ray(SP(u + 0.025, 0, 0.006), SP(u + 0.01, q * 0.7, 0.006), 0.017, 0.004, [0, 1, 0], ...GOLD, bn(u), 0.55);
    }
    for (let i = 0; i < 6; i++) {
      const p = SP(1, -0.95 + i * 0.38);
      Q.ray(p, add(p, [0, -0.07 - 0.012 * (i % 2), 0.004]), 0.0095, 0.007, [1, 0, 0], ...GOLD, bn(1), 0.7);
    }
    parts.push(raw(Q));
    // the outer robe: open in front, wide at the hem, gold along the edge and flowers in its corner
    const W2 = new Raw(false),
      WP = (u, v, h = 0) => {
        const a = mix(0.95, PI + 0.02, (v + 1) / 2),
          tear = u > 0.92 ? (0.08 * abs(sin(v * 8 + s)) + 0.05 * abs(sin(v * 21))) * ((u - 0.92) / 0.08) : 0,
          r = mix(0.2, 0.56, u ** 0.9) * (1 - 0.1 * max(0, -cos(a))) + 0.018 * sin(a * 9 + s) * u + h,
          y = TORSO + 0.38 - (1.34 - tear + 0.03 * sin(a * 3)) * u;
        return [s * sin(a) * r * 1.02, y, cos(a) * r * 0.8 - 0.05 * u];
      },
      wb = (u, v) => {
        const k = ss(0.05, 0.5, u),
          bk = clamp((v + 1) / 2);
        return [[B.torso, 1 - k], [B.cape, k * 0.35 * bk], [B.train, k * 0.65 * bk], [B['sk' + R_L(s)], k * (1 - bk)]];
      };
    W2.leaf({ n: 10, m: 11, back: 6, th: 0, gap: 0.012, flip: -s, P: WP, front: (u, v) => (v < -0.93 ? blend(...GOLD, 0.8) : shade(blend(0xf0e6d2, 0xa6946e, u ** 1.4), (u > 0.95 ? 0.75 : 1) * (0.9 + 0.1 * sin(mix(0.95, PI, (v + 1) / 2) * 9 + s)))), rear: (u) => shade(0x8d7a56, 1 - 0.4 * u), bone: wb });
    W2.metal = 1;
    for (let i = 0; i < 9; i++) {
      const v = -0.86 + i * 0.14,
        hgt = 0.86 - 0.03 * (i % 2);
      W2.ray(WP(0.92, v, 0.008), WP(hgt - (i % 3 === 0 ? 0.1 : 0.03), v + 0.02, 0.008), 0.013, 0.004, [1, 0, 0], ...GOLD, wb(0.9, v), 0.5);
      W2.ray(WP(0.915, v, 0.008), WP(0.89, v + 0.13, 0.008), 0.009, 0.004, [0, 1, 0], ...GOLD, wb(0.9, v), 0.5);
    }
    parts.push(raw(W2, { shadow: 1 }));
    // candles that have been set down on its hem
    for (const [u, v, h] of [[0.62, -0.62, 0.075], [0.62, -0.42, 0.055], [0.6, -0.2, 0.065]]) {
      const p = WP(u, v, 0.012);
      candle(P, L, p, h, 0.017, wb(u, v), { seed: u * 9 + v * 5 });
      drips(P, [[add(p, [0, 0, 0]), 0.13, 0.017], [WP(u + 0.02, v + 0.09, 0.008), 0.09, 0.012], [WP(u + 0.02, v - 0.08, 0.008), 0.07, 0.011]], wb(u, v));
    }
    // and one on each sleeve
    const ar = FRAMES[B['ua' + R_L(s)]],
      q = add(add(ar.o, ar.y, -A * 0.86), [s * 0.07, 0.035, 0]);
    candle(P, L, q, 0.07, 0.016, B['ua' + R_L(s)], { seed: s });
    drips(P, [[q, 0.1, 0.017], [add(q, [0, -0.01, 0.035]), 0.08, 0.011]], B['ua' + R_L(s)]);
  }
  // the ring behind her head, thorns out, candles all the way up
  const hc = [0, HY + 0.19, -0.2],
    H = new Raw(false);
  H.metal = 1;
  const F = halo(H, { r: 0.265, w: 0.017, d: 0.011, c: hc, n: 32 });
  halo(H, { r: 0.235, w: 0.006, d: 0.014, c: hc, n: 28 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    rays(H, F, 0.275, [[a, i ? (i % 2 ? 0.1 : i === 4 ? 0.06 : 0.14) : 0.19, 0.022]]);
    if (i % 2 === 0) for (const q of [-0.09, 0.09]) H.ray(F(a, 0.28, 0), F(a + q, 0.33, 0), 0.011, 0.009, [0, 0, 1], ...GOLD, B.head, 0.3);
  }
  for (const s of SIDES)
    for (const [a, h] of [[0.42, 0.115], [0.62, 0.07], [1.2, 0.1], [1.42, 0.065]]) {
      const p = F(s * a, 0.283, 0);
      candle(P, L, p, h, 0.018, B.head, { seed: a * 7 + s });
      drips(P, [[add(p, [0.0, 0, 0.015]), 0.075, 0.015], [add(p, [s * 0.022, -0.012, 0.01]), 0.05, 0.01]], B.head);
    }
  parts.push(raw(H, { shadow: 1 }));
  // the candelabrum
  const T2 = new Raw(false);
  shaft(T2, -1.02, 0.86, [-0.9, -0.62, 0.1, 0.34, 0.78], [0x3d2a14, 0x8a6a36]);
  T2.metal = 1;
  T2.tube([0.84, 0.88, 0.93, 0.98, 1.0, 1.05, 1.07].map((y) => sp(0, y)), [0.02, 0.045, 0.03, 0.05, 0.03, 0.058, 0.02], 7, gold, B.gear);
  candle(P, L, sp(0, 1.06), 0.17, 0.026, B.gear, { seed: 2, runs: 3, fl: 1.35 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2,
      d = [sin(a), 0, cos(a)],
      out = i % 2 ? 0.13 : 0.2,
      top = i % 2 ? 1.03 : 0.98,
      at = (r, y) => add(sp(0, y), d, r);
    T2.tube([at(0.015, 0.9), at(out * 0.5, 0.86), at(out * 0.92, 0.885), at(out, top - 0.03)], [0.011, 0.012, 0.011, 0.01], 4, gold, B.gear);
    T2.tube([at(out, top - 0.035), at(out, top - 0.012), at(out, top), at(out, top - 0.004)], [0.01, 0.033, 0.036, 0.001], 6, gold, B.gear);
    candle(P, L, at(out, top), 0.1 + 0.035 * sin(i * 2.3), 0.0185, B.gear, { seed: i });
    drips(P, [[at(out + 0.03, top), 0.07 + 0.05 * (i % 3), 0.011]], B.gear);
  }
  parts.push(raw(T2, { shadow: 1 }), raw(P));
  return { main: parts, glow: [raw(L)] };
}

/* ==================== things turned on a lathe, and long strips of cloth ==================== */
// a profile [[r, h], ...] from the bottom up, carried round an axis. F(a, r, h): the point. Corners sharper than 40 degrees stay sharp.
// flat: a facet to every side. low(a): nothing below this height (a broken rim)
function turned(R, F, prof, seg, col, bone, { flat = false, low, cut, out = 1 } = {}) {
  const E = 1e-3,
    rAt = (h) => {
      for (let i = 1; i < prof.length; i++) if (h <= prof[i][1]) return mix(prof[i - 1][0], prof[i][0], clamp((h - prof[i - 1][1]) / (prof[i][1] - prof[i - 1][1] || 1)));
      return prof[prof.length - 1][0];
    },
    N = prof.slice(1).map(([r, h], i) => unit([h - prof[i][1], prof[i][0] - r, 0])),
    soft = (i, j) => (N[j] && N[i][0] * N[j][0] + N[i][1] * N[j][1] > 0.77 ? unit([N[i][0] + N[j][0], N[i][1] + N[j][1], 0]) : N[i]);
  for (let i = 0; i < N.length; i++) {
    const rows = [
      [prof[i], soft(i, i - 1)],
      [prof[i + 1], soft(i, i + 1)],
    ];
    const g = [];
    for (let k = 0; k < (flat ? seg * 2 : seg + 1); k++) {
      const q = flat ? (k + 1) >> 1 : k,
        a = (q / seg) * TAU,
        an = flat ? (((k >> 1) + 0.5) / seg) * TAU : a;
      rows.forEach(([[r, h], [nr, nh]], j) => {
        const l = low?.(a) ?? -9,
          H = max(h, l),
          Q = H > h ? rAt(H) : r,
          o = F(an, 0, h),
          er = sub(F(an, 1, h), o),
          eh = sub(F(an, 0, h + 1), o);
        if (cut) R.cut = cut(i, a, j) ?? [0, 0];
        g.push(R.v(F(a, max(E, Q), H), add(er.map((v) => v * nr * out), eh, nh * out), col(a, H, i, Q), bone));
      });
    }
    R.cut = [0, 0];
    for (let k = 0; k < seg; k++) {
      const q = (flat ? k * 2 : k) * 2;
      R.t(g[q], g[q + 1], g[q + 3]);
      R.t(g[q], g[q + 3], g[q + 2]);
    }
  }
}
const upright = (o) => (a, r, h) => [o[0] + sin(a) * r, o[1] + h, o[2] + cos(a) * r];
// a stole from the breast to below the knee: x(u), z(u) say where it runs; the end is torn, the edges are gold, and a vine climbs it
function stole(s, { x, z, w, len, y = 0.44, base, rear, flare = 0.25, tail = 0.1, vine = 12, cast = 0 }) {
  const Q = new Raw(false),
    P = (u, v, h = 0) => {
      const tear = u > 0.93 ? tail * abs(sin(v * 5 + s)) * ((u - 0.93) / 0.07) : 0;
      return [s * (x(u) + v * w * (1 + flare * u)), TORSO + y - (len - tear) * u, z(u) + h - 0.012 * v * v];
    },
    bone = (u) => {
      const k = ss(0.38, 0.56, u);
      return k <= 0 ? B.torso : [[B.torso, (1 - k) * 0.4], [B.hips, (1 - k) * 0.6], [B.front, k * 0.55], [B['sk' + R_L(s)], k * 0.45]];
    };
  Q.metal = cast;
  Q.leaf({ n: 13, m: 4, back: 2, th: 0, gap: 0.007, flip: s < 0 ? 1 : -1, P, front: (u, v) => shade(blend(base[1], base[0], u ** 1.5), (0.94 + 0.06 * cos(v * 4)) * (u > 0.97 ? 0.5 : 1)), rear: () => rear ?? shade(base[0], 0.5), bone });
  bound(Q, P, bone, { n: 13, w: 0.16, flip: s < 0 ? 1 : -1 });
  Q.metal = 1;
  for (let i = 0; i < vine; i++) {
    const u = 0.08 + (i / vine) * 0.8,
      d = 0.8 / vine,
      q = i % 2 ? 1 : -1;
    Q.ray(P(u, -q * 0.34, 0.006), P(u + d, q * 0.34, 0.006), 0.0075, 0.004, [1, 0, 0], ...GOLD, bone(u), 0.5);
    Q.ray(P(u + d * 0.5, 0, 0.006), P(u + d * 0.65, q * 0.7, 0.006), 0.015, 0.004, [0, 1, 0], ...GOLD, bone(u), 0.55);
  }
  return Q;
}
// a strip of gold along both edges of a leaf
function bound(Q, P, bone, { n = 8, w = 0.09, h = 0.004, flip = -1, to = 1 } = {}) {
  const m = Q.metal;
  Q.metal = 1;
  for (const q of SIDES) Q.leaf({ n, m: 1, back: 0, th: 0, flip, P: (u, v) => P(u * to, q * (1 - w / 2 + (v * w) / 2), h), front: (u, v) => blend(...GOLD, 0.75 + 0.15 * v * q), bone: (u) => (typeof bone === 'function' ? bone(u * to) : bone) });
  Q.metal = m;
}
// forged links, each a ring standing across the last
function forged(R, pts, w, col, bone, step = w * 4) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + hypot(...sub(pts[i], pts[i - 1])));
  const all = L[L.length - 1],
    n = max(1, Math.round(all / step)),
    at = (l) => {
      let i = 1;
      while (i < pts.length - 1 && L[i] < l) i++;
      return add(pts[i - 1], sub(pts[i], pts[i - 1]), (l - L[i - 1]) / (L[i] - L[i - 1]));
    };
  for (let i = 0; i < n; i++) {
    const a = at((i / n) * all),
      b = at(((i + 1) / n) * all),
      m = add(a, sub(b, a), 0.5),
      d = unit(sub(b, a)),
      s = unit(abs(d[1]) > 0.8 ? [d[1], -d[0], 0] : [-d[2], 0, d[0]]),
      f = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]],
      o = i % 2 ? unit(add(s, f, 0.55)) : unit(add(f, s, -0.55)),
      l = (all / n) * 0.72;
    R.tube([[1, 0], [0.55, 0.95], [-0.55, 0.95], [-1, 0], [-0.55, -0.95], [0.55, -0.95]].map(([x, y]) => add(add(m, d, x * l), o, y * w)), w * 0.42, 3, (u, q) => blend(...col, 0.45 + 0.55 * q[1]), typeof bone === 'function' ? bone((i + 0.5) / n) : bone, true);
  }
}
// every plate a little thicker, for somebody bigger
const fat = (parts, k) => parts.map((p) => (p.prims ? { ...p, prims: p.prims.map((q) => (q.sub ? q : { ...q, dist: (x, y, z) => q.dist(x, y, z) - k })) } : p));
const noShoulders = (parts) => parts.filter((p) => !(p.center && abs(abs(p.center[0]) - 0.262) < 1e-4)),
  noGorget = (parts) => parts.filter((p) => !(p.center && p.center[0] === 0 && abs(p.center[1] - Y - 0.6) < 1e-4));
const LEAD = [0x17151a, 0x4c4850];

/* ==================== the Bellbearer ==================== */
function bellbearer() {
  const WHITE = { n: 2, iron: metal([0x9a948a, 0xd0c9bc], 0.35), iron2: metal([0xa59f94, 0xdcd5c8], 0.35), trim: GILT, cloth: { color: [0x15120f, 0x37302a] } },
    parts = fat(thin([...noShoulders(K.plate(WHITE, 0, { cowled: false })), ...K.gauntlets(WHITE), ...K.greaves(WHITE)], 0.4), 0.007);
  const R = new Raw(false),
    P = new Raw(false),
    L = new Raw(false);
  R.metal = 1;
  /* shoulders like two more bells */
  const PB = (s, t = 0.3) => ({ o: [s * 0.3, TORSO + 0.5, -0.005], x: [s * cos(t), -sin(t), 0], y: [s * sin(t), cos(t), 0], z: [0, 0, 1] }),
    [ax, ay, az] = [0.2, 0.19, 0.215],
    domeR = (y) => 1 + 0.1 * step(0.045, -0.03, y),
    dome = (x, y, z) => (hypot(x / (ax * domeR(y)), y / ay, z / (az * domeR(y))) - 1) * 0.17,
    edge = (x, y, z) => max(-0.032 - y + 0.25 * max(0, -x), -0.15 - x);
  for (const s of SIDES) {
    const n = R_L(s),
      F = PB(s),
      sk = (t) => () => two('sh' + n, 'ua' + n, t),
      on = (prims, tris, cell, t, o = {}) => ({ cell, tris, span: 0.5, center: F.o, prims: place(F, prims), skin: sk(t), ...o }),
      W3 = (p) => add(add(add(F.o, F.x, p[0]), F.y, p[1]), F.z, p[2]);
    const lame = (lo, hi, r) => (x, y, z) => max((hypot(x / (0.2 + r), z / (0.205 + r)) - 1 + 0.35 * (y + 0.03)) * 0.2, lo - y - 0.3 * z * z, y - hi, -0.03 - x);
    parts.push(
      on([field((x, y, z) => max(dome(x, y, z), edge(x, y, z)), [-0.04, 0.2], { ...WHITE.iron2, uv: K.crackUV((x, y, z) => [0.5 + (0.5 * atan2(z, max(0.02, x + 0.12))) / 1.9, 0.08 + y / 0.24]) })], 260, 0.0105, 0.25, { wear: 0.3, shadow: 1 }),
      on([cut(grow(dome, 0.011), (x, y, z) => max(abs(y + 0.018 - 0.25 * max(0, -x)) - 0.016, -0.152 - x), GILT, [-0.05, 0.02]), cut(grow(dome, 0.007), (x, y, z) => max(abs(hypot((y - 0.03) / 0.145, z / 0.17) - 1) * 0.15 - 0.006, 0.02 - x), GILT, [-0.03, 0.2])], 330, 0.0078, 0.25, { line: false }),
      on([field(lame(-0.115, -0.03, 0.0), [-0.12, -0.03], WHITE.iron)], 90, 0.0095, 0.7, { wear: 0.4 }),
      on([field((x, y, z) => max(lame(-0.13, -0.03, 0.007)(x, y, z), y + 0.095 - 0.3 * z * z), [-0.13, -0.08], GILT)], 80, 0.0078, 0.7, { line: false }),
      on([field(lame(-0.185, -0.1, -0.028), [-0.19, -0.1], WHITE.iron2)], 80, 0.0095, 0.85, { wear: 0.4 }),
    );
    // an angel in gold on each, wings wide
    const face = (y, z, h = 0.008) => W3([ax * 1.02 * Math.sqrt(max(0.02, 1 - (y / ay) ** 2 - (z / az) ** 2)) + h, y, z]),
      b = [['sh', 0.75], ['ua', 0.25]].map(([k, w]) => [B[k + n], w]);
    R.ray(face(0.105, 0), face(-0.01, 0), 0.026, 0.02, F.z, ...GOLD, b, 0.35);
    R.ray(face(0.135, 0), face(0.095, 0), 0.016, 0.018, F.z, ...GOLD, b, 0.5);
    for (const q of SIDES)
      for (let i = 0; i < 5; i++) R.ray(face(0.085 - i * 0.012, q * 0.012), face(0.125 - i * 0.031, q * (0.135 - i * 0.014)), 0.0125, 0.009, F.y, ...GOLD, b, 0.6);
    // candles that have burnt down over them
    const top = (x, z) => W3([x, ay * Math.sqrt(1 - (x / ax) ** 2 - (z / az) ** 2) - 0.004, z]);
    for (const [x, z, h, r] of [
      [0.02, 0.045, 0.13, 0.021],
      [0.055, -0.03, 0.095, 0.02],
      [-0.02, -0.075, 0.07, 0.019],
      [0.09, 0.075, 0.06, 0.018],
    ]) {
      candle(P, L, top(x, z), h, r, b, { seed: x * 90 + z * 40, fl: 1.15 });
      drips(P, [[top(x + 0.028, z), 0.075, 0.014], [top(x + 0.01, z + 0.03), 0.06, 0.012], [top(x + 0.035, z - 0.026), 0.05, 0.011]], b);
    }
    // the round clasp in front, and what hangs from it
    const C = [s * 0.185, TORSO + 0.43, 0.2],
      cf = (a, r, h) => [C[0] + sin(a) * r, C[1] + cos(a) * r, C[2] + h];
    turned(R, cf, [[0.062, -0.03], [0.064, 0.0], [0.056, 0.012], [0.044, 0.008], [0.018, 0.012], [0.001, 0.024]], 14, (a, h, i) => blend(...GOLD, i === 1 ? 0.95 : 0.45 + 0.1 * i), B.torso);
    for (let i = 0; i < 4; i++) R.ray(cf(i * 1.571, 0.004, 0.02), cf(i * 1.571, 0.052, 0.013), 0.011, 0.007, [cos(i * 1.571), -sin(i * 1.571), 0], 0xe8d9b0, 0x9a7a40, B.torso, 0.3);
    parts.push(raw(stole(s, { x: (u) => 0.185 + 0.012 * u, z: (u) => mix(0.195, 0.29, ss(0.02, 0.45, u)) + 0.03 * u, w: 0.05, len: 1.2, y: 0.4, flare: 0.12, base: [0x6f522b, 0xc9a96c], tail: 0.16, cast: 0 })));
  }
  /* the head: bare and white, and not allowed to see */
  const face = visage(PORC),
    capD = ell(0.1, 0.128, 0.122, { p: [0, 0.155, -0.012] }).dist;
  parts.push(
    headPart(face, 400, 0.0064, { ao: 0.5 }),
    headPart([cut(grow(capD, 0.008), (x, y, z) => max(z > 0 ? 0.19 - y : -0.02 - y, -1), { ...PORC, uv: K.crackUV((x, y, z) => [0.5 + (x + z * 0.5) / 0.34, (y - 0.05) / 0.26]) }, [0, 0.3])], 190, 0.0085),
    headPart([cut(grow(capD, 0.0125), (x, y, z) => max(abs((z > 0 ? 0.19 : 0.19) - y + 0.0) - 0.007, -0.01 - z), GILT, [0.18, 0.2]), cap([0, 0.19, 0.115], [0, 0.275, 0.07], 0.009, 0.007, GILT)], 110, 0.0068, { line: false }),
  );
  const H = new Raw(false);
  H.metal = 1;
  const IRN = [0x141317, 0x57545a],
    wind = (y0, tilt, r = 1, n = 16) => Array.from({ length: n + 1 }, (_, i) => {
      const a = (i / n) * TAU;
      return [sin(a) * 0.1 * r, HY + (y0 + tilt * sin(a)) * 0.94, 0.012 + cos(a) * 0.113 * r];
    });
  for (const l of [wind(0.152, 0.016), wind(0.158, -0.018, 1.05), wind(0.134, 0.004, 1.03)]) chainOf(H, l, B.head, 0.0125, IRN);
  chainOf(H, [[-0.03, HY + 0.14, 0.125], [-0.055, HY + 0.08, 0.115], [-0.06, HY + 0.01, 0.11]], B.head, 0.01, IRN);
  const hc = [0, HY + 0.18, -0.125],
    HF = (a, q, h) => [hc[0] + sin(a) * q, hc[1] + cos(a) * q, hc[2] + h];
  H.hoop(HF, 0.135, 0.2, 0.01, 32, (u, f) => blend(...GOLD, f ? 0.55 : 0.9), B.head, { reps: 9 });
  H.hoop(HF, 0.212, 0.228, 0.013, 32, (u, f) => blend(...GOLD, f ? 0.9 : 0.5), B.head);
  rays(H, HF, 0.222, [-2.1, -1.68, -1.26, -0.84, -0.42, 0, 0.42, 0.84, 1.26, 1.68, 2.1].map((a, i) => [a, i === 5 ? 0.25 : i % 2 ? 0.1 : 0.055, i === 5 ? 0.024 : 0.019]));
  H.ray([0, HY + 0.33, 0.03], [0, HY + 0.17, 0.14], 0.011, 0.011, [1, 0, 0], ...GOLD, B.head, 0.6);
  parts.push(raw(H, { shadow: 1 }));
  /* breast: wings in gold. belt: a skull */
  const chest = K_solid([ell(0.234, 0.19, 0.166, { p: [0, 0.37, -0.006] }), ell(0.17, 0.2, 0.126, { p: [0, 0.1, 0], k: 0.1 }), cap([0.095, 0.405, 0.082], [0.105, 0.43, 0.08], 0.084, 0.082, { k: 0.055, mirror: true })]),
    br = (x, y) => { let z = 0.35; for (let i = 0; i < 40; i++) z -= max(-0.01, chest(x, y, z) - 0.022) * 0.7; return [x, TORSO + y, z]; };
  for (const s of SIDES)
    for (let i = 0; i < 5; i++) R.ray(br(s * 0.012, 0.335 - i * 0.016), br(s * (0.15 - i * 0.022), 0.4 - i * 0.03), 0.0135, 0.007, [0, 1, 0], ...GOLD, B.torso, 0.6);
  R.ray(br(0, 0.41), br(0, 0.24), 0.017, 0.012, [1, 0, 0], ...GOLD, B.torso, 0.4);
  const sk = (x, y, z) => [x, HP + 0.075 + y, 0.215 + z],
    BONE2 = metal([0x6d4d22, 0xc69a50], 0);
  parts.push(
    {
      cell: 0.0066, tris: 250, span: 0.14, center: sk(0, 0, 0), skin: only('hips'),
      prims: place({ o: sk(0, 0, 0), x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, [
        cyl(0.072, 0.072, 0.02, 0.005, { p: [0, 0, -0.012], r: [PI / 2, 0, 0], ...GILT }),
        ell(0.041, 0.04, 0.036, { p: [0, 0.012, 0.012], ...BONE2 }),
        ell(0.026, 0.026, 0.026, { p: [0, -0.024, 0.02], ...BONE2, k: 0.015 }),
        ell(0.0125, 0.012, 0.02, { p: [0.0165, 0.006, 0.045], sub: true, mirror: true }),
        ell(0.005, 0.008, 0.02, { p: [0, -0.013, 0.048], sub: true }),
      ]),
    },
  );
  const tab = { a0: 0, w: 0.092, y1: 0.0, y0: -0.38, r1: 0.262, r0: 0.325, th: 0.008, point: 0.04, tip: 0.42 };
  parts.push(
    K.skirt([K.wrap(tab, { ...metal([0x2c2723, 0x6b6258], 0.4), uv: K.leafUV((x, y) => [0.5 + x / 0.17, (y + 0.36) / 0.34]) })], 'front', 80, 0.0095),
    K.skirt([K.hem(tab, GILT, 0.014)], 'front', 90, 0.0072, { line: false }),
  );
  // a skirt in rags from hip to hip behind him
  const Q = new Raw(false),
    SP = (u, v) => {
      const a = PI + v * 2.25,
        tear = u > 0.8 ? (0.13 * abs(sin(v * 13 + 1)) + 0.07 * abs(sin(v * 31))) * ((u - 0.8) / 0.2) : 0,
        r = 0.205 + 0.045 * min(1, u / 0.42) + 0.17 * ss(0.3, 1, u) + 0.02 * sin(a * 11) * u;
      return [sin(a) * r * 1.05, HP + 0.03 - (0.86 - tear) * u, cos(a) * r * 0.9 - 0.03 * u];
    };
  Q.leaf({ n: 7, m: 26, back: 12, th: 0, gap: 0.012, flip: -1, P: SP, front: (u, v) => shade(blend(0x40382f, 0x1d1814, u), (u > 0.9 ? 0.5 : 1) * (0.8 + 0.25 * sin((PI + v * 2.25) * 11))), rear: () => 0x120f0d, bone: (u, v) => { const k = clamp(u * 4), a = PI + v * 2.25; return [[B.hips, 1 - k], ...around(a).map(([b, w]) => [b, w * k])]; } });
  parts.push(raw(Q, { shadow: 1 }));

  /* the bell */
  const M0 = [0, TORSO - 0.0, -0.66],
    M1 = [0, TORSO + 0.98, -0.3],
    axis = unit(sub(M1, M0)),
    bk = [0, axis[2], -axis[1]],
    BF = (a, r, h) => add(add(add(M0, axis, h), [1, 0, 0], sin(a) * r), bk, cos(a) * r),
    BR = [0x4a3418, 0xab8049],
    prof = [[0.425, 0], [0.44, 0.014], [0.436, 0.045], [0.4, 0.085], [0.394, 0.1], [0.4, 0.108], [0.392, 0.122], [0.362, 0.175], [0.364, 0.185], [0.352, 0.262], [0.355, 0.272], [0.342, 0.29], [0.312, 0.4], [0.292, 0.52], [0.28, 0.64], [0.284, 0.65], [0.276, 0.745], [0.279, 0.757], [0.262, 0.775], [0.225, 0.835], [0.14, 0.885], [0.07, 0.905], [0.001, 0.91]],
    // two pieces have gone out of the rim
    low = (a) => {
      const g = (c, w, h) => max(0, 1 - abs(angle(a - c)) / w) * h;
      return max(g(0.62, 0.2, 0.17) - 0.02, g(-1.9, 0.15, 0.12) - 0.02, 0);
    },
    angle = (a) => atan2(sin(a), cos(a)),
    patina = (a, h) => 0.5 + 0.5 * sin(a * 3.1 + 2.2 * sin(h * 7) + 1.3 * sin(a * 7 + h * 15));
  const G = new Raw(false);
  G.metal = 1;
  turned(G, BF, prof, 40, (a, h, i, r) => {
    const base = blend(...BR, 0.42 + 0.4 * (r / 0.44 > 0.85 ? 0.8 : 0.5) + 0.24 * sin(a * 2 + 0.6) - 0.15 * (i % 3 === 0));
    return blend(base, 0x3d4a40, 0.5 * ss(0.78, 1, patina(a, h)));
  }, B.cape, { low, cut: (i, a, j) => (i === 8 || i === 15 ? engraved(abs((((a / TAU) * (i === 8 ? 16 : 12)) % 1) * 2 - 1), j) : null) });
  // its inside is dark
  G.metal = 0;
  turned(G, BF, [[0.405, 0.0], [0.33, 0.24], [0.26, 0.6], [0.001, 0.62]], 24, (a, h) => blend(0x2a1c0e, 0x060403, h * 3), B.cape, { low, out: -1 });
  turned(G, BF, [[0.4, 0.002], [0.43, 0.002]], 40, () => 0x5a4122, B.cape, { low, out: -1 });
  // cracks from the breaks, up towards the crown
  G.metal = 0;
  const RB = (h) => { for (let i = 1; i < prof.length; i++) if (h <= prof[i][1]) return mix(prof[i - 1][0], prof[i][0], (h - prof[i - 1][1]) / (prof[i][1] - prof[i - 1][1])); return 0.05; },
    skinB = (a, h, o = 0.003) => BF(a, RB(h) + o, h);
  for (const l of [
    [[0.62, 0.14], [0.55, 0.24], [0.66, 0.31], [0.56, 0.4], [0.68, 0.5], [0.6, 0.58]],
    [[0.66, 0.31], [0.82, 0.36], [0.86, 0.45]],
    [[-1.9, 0.09], [-1.82, 0.19], [-1.96, 0.3], [-1.86, 0.42], [-2.0, 0.55], [-1.9, 0.68], [-1.98, 0.78]],
    [[-1.86, 0.42], [-1.65, 0.48], [-1.58, 0.57]],
    [[2.2, 0.8], [2.1, 0.66], [2.25, 0.52], [2.12, 0.4]],
  ])
    for (let i = 1; i < l.length; i++) G.ray(skinB(...l[i - 1]), skinB(...l[i]), 0.013 * (1 - (i - 1) / l.length), 0.006, [1, 0, 0], 0x0c0805, 0x0c0805, B.cape, 0.4);
  // the yoke it was hung by
  G.metal = 1;
  const bar = (a, b, w, d) => {
    const m = add(a, sub(b, a), 0.5),
      dir = sub(b, a),
      l = hypot(...dir) / 2,
      u = unit(dir);
    G.block(m, [-u[1] * w, u[0] * w, u[2] * 0], u.map((v) => v * l), [0, -axis[2] * d, axis[1] * d], BR[0], 0xb98f55, B.cape);
  };
  const yk = (x, h) => add(add(M0, axis, h), [x, 0, 0]);
  for (const s of SIDES) {
    bar(yk(s * 0.05, 0.88), yk(s * 0.13, 0.99), 0.026, 0.036);
    bar(yk(s * 0.13, 0.98), yk(s * 0.1, 1.09), 0.026, 0.036);
    bar(yk(s * 0.115, 1.075), yk(0, 1.12), 0.026, 0.036);
  }
  bar(yk(0, 0.88), yk(0, 1.15), 0.03, 0.045);
  // chains: crossed over it, and from the yoke down over his shoulders
  const run = (from, to, n, w = 0.026) => {
    const pts = Array.from({ length: n + 1 }, (_, i) => skinB(from[0] + ((to[0] - from[0]) * i) / n, from[1] + ((to[1] - from[1]) * i) / n, w * 0.8));
    forged(G, pts, w, IRN, B.cape);
  };
  run([-1.75, 0.86], [1.75, 0.2], 15, 0.03);
  run([1.75, 0.86], [-1.75, 0.2], 15, 0.036);
  for (const s of SIDES) {
    const top = yk(s * 0.12, 1.0),
      pts = [top, [s * 0.19, TORSO + 0.86, -0.16], [s * 0.2, TORSO + 0.72, -0.02], [s * 0.185, TORSO + 0.6, 0.12], [s * 0.15, TORSO + 0.48, 0.2], [s * 0.1, TORSO + 0.4, 0.215]],
      k = (u) => 1 - ss(0.2, 0.6, u);
    forged(G, pts, 0.028, IRN, (u) => [[B.cape, k(u)], [B.torso, 1 - k(u)]]);
  }
  for (const [a, h, l] of [[0.35, 0.84, 0.13], [0.05, 0.85, 0.1], [2.6, 0.84, 0.12], [-2.5, 0.84, 0.09]]) {
    const p = BF(a, RB(h) - 0.012, h);
    candle(P, L, p, l, 0.024, B.cape, { seed: a * 5, fl: 1.2 });
    drips(P, [0, 1, 2].map((i) => [BF(a + (i - 1) * 0.12, RB(h - 0.02) + 0.004, h - 0.012), 0.1 - 0.02 * i, 0.017]), B.cape);
  }
  // the clapper swings by itself: it is made where the shield would be, hanging from its own bone
  const cl = (y) => add(SHIELD, [0, y, 0]);
  G.tube([cl(0), cl(-0.2), cl(-0.4)], [0.018, 0.018, 0.024], 6, (u, q) => blend(...IRN, 0.5 + 0.5 * q[1]), B.shield);
  turned(G, upright(cl(-0.62)), [[0.001, -0.1], [0.03, -0.085], [0.028, -0.06], [0.075, -0.035], [0.1, 0.03], [0.095, 0.1], [0.05, 0.16], [0.02, 0.24]], 12, (a, h) => blend(...BR, 0.35 + h * 2), B.shield);
  parts.push(raw(G, { shadow: 1 }));

  /* the mace: a lantern from some gate, on a pole */
  const T2 = new Raw(false),
    MB = [0x5a4020, 0xc0914e];
  shaft(T2, -0.98, 0.86, [-0.84, -0.42, 0.72], [0x24140d, 0x5e3b29]);
  T2.metal = 1;
  turned(T2, upright(sp(0, 0.84)), [[0.02, 0], [0.05, 0.02], [0.034, 0.05], [0.06, 0.075], [0.115, 0.13], [0.128, 0.17], [0.112, 0.2], [0.132, 0.3], [0.175, 0.42], [0.182, 0.45], [0.215, 0.462], [0.215, 0.49], [0.185, 0.5], [0.125, 0.575], [0.05, 0.605], [0.045, 0.635], [0.001, 0.65]], 8, (a, h, i) => blend(...MB, [0.4, 0.7, 0.4, 0.45, 0.6, 0.85, 0.5, 0.45, 0.8, 0.5, 0.95, 0.9, 0.6, 0.5, 0.8, 0.6][i]), B.gear, { flat: true });
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.0) / 8) * TAU,
      d = (r, y) => add(sp(0, 0.84 + y), [sin(a) * r, 0, cos(a) * r]);
    T2.ray(d(0.112, 0.2), d(0.186, 0.46), 0.017, 0.014, [cos(a), 0, -sin(a)], ...GOLD, B.gear, 0.5); // ribs at the corners
    const m = a + TAU / 16,
      e = (r, y, x) => add(sp(0, 0.84 + y), [sin(m) * r + cos(m) * x, 0, cos(m) * r - sin(m) * x]);
    // a window in every side
    const q = [[0.112, 0.225, -0.028], [0.112, 0.225, 0.028], [0.158, 0.42, 0.044], [0.158, 0.42, -0.044]].map((v) => L.v(e(...v), [sin(m), 0, cos(m)], blend(0x8a3c0c, 0xd07a22, v[1] > 0.3 ? 0.2 : 1), B.gear));
    L.t(q[0], q[1], q[2]);
    L.t(q[0], q[2], q[3]);
  }
  T2.tube(Array.from({ length: 12 }, (_, i) => add(sp(0, 1.545), [cos((i / 12) * TAU) * 0.05, sin((i / 12) * TAU) * 0.05, 0])), 0.012, 4, gold, B.gear, true);
  T2.ray(sp(0, 1.58), sp(0, 1.7), 0.02, 0.02, [1, 0, 0], ...GOLD, B.gear, 0.3);
  parts.push(raw(T2, { shadow: 1 }));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.5,
      p = add(sp(0, 1.02), [sin(a) * 0.145, 0, cos(a) * 0.145]);
    candle(P, L, p, 0.1 + 0.03 * (i % 2), 0.022, B.gear, { seed: i * 2, fl: 1.15 });
    drips(P, [[add(p, [0.01, 0, 0.012]), 0.13, 0.018], [add(p, [-0.022, 0, 0]), 0.09, 0.014], [add(p, [0.012, 0.0, -0.022]), 0.07, 0.013]], B.gear);
  }
  parts.push(raw(R), raw(P));
  return { main: parts, glow: [raw(L)] };
}

/* ==================== the Stained Seraph ==================== */
// colours of the panes from where the wing leaves the back to its tips
const PANES = [0xffae2c, 0xf8780e, 0xdc2c0e, 0xb0122a, 0x8a1c5c, 0x5c2c9c],
  paneAt = (t, k) => {
    const q = clamp(t) * (PANES.length - 1),
      i = min(PANES.length - 2, q | 0);
    return shade(blend(PANES[i], PANES[i + 1], q - i), k);
  };
// one wing of coloured glass: an arm of thorny iron, and feathers of three panes each, leaded all round.
// line: the arm, [x, y] outwards and up. fans: rows of feathers, each { n, from, to, a0, a1, len(q), w, z }
function glass(G, L, s, { w, names, line, fans, back = 0.3, thick = 0.034 }) {
  const b2 = names.map((k) => B[k + R_L(s)]),
    o = w.root,
    at = (x, y, z) => [s * (o[0] + x), TORSO + o[1] + y, o[2] - 0.04 - back * hypot(x, y * 0.5) - z],
    edge = (t) => {
      const q = clamp(t) * (line.length - 1),
        i = min(line.length - 2, q | 0),
        f = q - i;
      return [0, 1].map((k) => mix(line[i][k], line[i + 1][k], f));
    },
    fx = abs(w.fold[0] - w.root[0]),
    bone = (x) => chain(b2, clamp((x / fx - 0.55) * 1.3));
  let seed = 3;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const r of fans)
    for (let i = 0; i < r.n; i++) {
      const q = r.n < 2 ? 0 : i / (r.n - 1),
        [x0, y0] = edge(mix(r.from, r.to, q)),
        a = mix(r.a0, r.a1, q),
        l = r.len(q),
        d = [cos(a), sin(a)],
        wide = (u) => r.w * max(0, sin(PI * (0.14 + 0.86 * u) ** 1.3)) ** 0.62,
        P = (u, v, z) => {
          const k = l * u,
            sag = -0.1 * l * u * u;
          return at(x0 + d[0] * k - d[1] * v, y0 + d[1] * k + sag + d[0] * v, r.z - i * 0.004 + z);
        },
        bn = (u) => bone(x0 + d[0] * l * u * 0.7);
      G.leaf({ n: 4, m: 1, back: 1, th: 0, gap: 0, flip: s, P: (u, v) => P(u, v * (u >= 1 ? 0.001 : wide(u)), 0), front: () => LEAD[0], bone: bn });
      for (const [u0, u1] of [
        [0.05, 0.33],
        [0.37, 0.63],
        [0.67, 0.95],
      ]) {
        const lum = 0.26 + 0.5 * rnd() ** 1.4 - 0.05 * u0,
          tone = clamp(r.hue + (u0 + 0.1) * 0.62 + (1 - q) * 0.1 + (rnd() - 0.5) * 0.24),
          m = (u) => max(0.002, wide(u) - 0.0115);
        for (const side of [1, -1]) {
          const g = [
            [u0, -1],
            [u0, 1],
            [(u0 + u1) / 2, -1],
            [(u0 + u1) / 2, 1],
            [u1, -1],
            [u1, 1],
          ].map(([u, v]) => L.v(P(u, v * m(u), -0.005 * side), [0, 0, side], shade(paneAt(tone + (u - u0) * 0.35, lum), v < 0 ? 0.62 : 1.15), bn(u)));
          for (const f of [
            [0, 1, 3],
            [0, 3, 2],
            [2, 3, 5],
            [2, 5, 4],
          ])
            L.t(...f.map((k) => g[k]));
        }
      }
    }
  // the arm, and its thorns
  G.metal = 1;
  const N = 9,
    pts = Array.from({ length: N + 1 }, (_, i) => at(...edge(i / N), 0.0));
  G.tube(pts, pts.map((_, i) => thick * (1 - 0.8 * (i / N) ** 1.3)), 6, (u, q) => blend(...LEAD, 0.35 + 0.65 * max(0, q[1]) + 0.1 * sin(u * 40)), (u) => bone(edge(u)[0]));
  for (let i = 1; i < 6; i++) {
    const t = i / 6,
      [x, y] = edge(t),
      [x2, y2] = edge(t + 0.05),
      l = hypot(x2 - x, y2 - y) || 1,
      n = [-(y2 - y) / l, (x2 - x) / l];
    G.ray(at(x, y, 0), at(x + n[0] * 0.085 + 0.045, y + n[1] * 0.085, 0.01), 0.015 * (1.2 - t * 0.6), 0.013, [0, 0, 1], ...LEAD, bone(x), 0.15);
  }
  G.metal = 0;
}
function seraph() {
  const WINE = [0x2c0b14, 0x74243a],
    SILVER = { n: 2, iron: metal([0x74747a, 0xaeadb3], 0.25), iron2: metal([0x82828a, 0xbdbcc2], 0.25), trim: GILT, cloth: { color: WINE } },
    parts = thin([...noGorget(K.plate(SILVER, 0, { cowled: false })), ...K.gauntlets(SILVER), ...K.greaves(SILVER)], 0.36),
    CLOTH = { color: WINE };
  /* a hood, and in it a beak */
  const maskD = [
    ell(0.083, 0.115, 0.088, { p: [0, 0.128, 0.03], ...PORC }),
    ell(0.05, 0.05, 0.05, { p: [0, 0.095, 0.085], ...PORC, k: 0.05 }),
    cap([0, 0.095, 0.1], [0, 0.035, 0.2], 0.042, 0.027, { ...PORC, k: 0.03 }),
    cap([0, 0.035, 0.2], [0, -0.055, 0.265], 0.027, 0.004, { ...PORC, k: 0.012 }),
    cap([0, 0.2, 0.108], [0, 0.11, 0.142], 0.008, 0.012, { ...PORC, k: 0.02 }),
    cap([0.02, 0.17, 0.115], [0.068, 0.178, 0.085], 0.01, 0.008, { ...PORC, k: 0.012, mirror: true }),
    ell(0.0235, 0.0165, 0.04, { p: [0.037, 0.147, 0.115], r: [0, 0, 0.16], sub: true, mirror: true }),
    field((x, y, z) => z + 0.01, [0, 1], { sub: true }),
  ];
  parts.push(
    headPart([ell(0.072, 0.1, 0.066, { p: [0, 0.13, 0.024], ...K.BLACK })], 40, 0.013, { ao: 0, line: false }),
    headPart(maskD, 420, 0.0066, { ao: 0.5 }),
    headPart([field((x, y, z) => max(abs(hoodD(x, y, z) - 0.004 * sin(y * 40 + 60 * x)) - 0.0125, z > 0 ? opening(x, y, z) : -1), [-0.16, 0.31], CLOTH)], 620, 0.0088, { ao: 0.9, skin: hoodSkin }),
    headPart([field((x, y, z) => max(abs(hoodD(x, y, z)) - 0.0165, abs(opening(x, y, z) + 0.008) - 0.011, 0.02 - z), [-0.16, 0.31], GILT)], 170, 0.0072, { line: false, skin: hoodSkin }),
  );
  const CR = new Raw(false),
    HM = K.inHead(maskD.slice(0, 6)),
    pen = (l, w, c, m = 0) => {
      CR.metal = m;
      CR.paint(HM, l.map(([x, y], i) => [x * 0.94, HY + y * 0.94, w * (i === l.length - 1 ? 0.35 : 1)]), c, B.head, 0.5, 0.0025);
    };
  pen([[0.05, 0.215], [0.034, 0.195], [0.044, 0.178]], 0.003, 0x4a3a30);
  pen([[-0.03, 0.225], [-0.045, 0.2], [-0.03, 0.182], [-0.052, 0.17]], 0.003, 0x4a3a30);
  pen([[-0.05, 0.12], [-0.036, 0.1], [-0.042, 0.078]], 0.003, 0x4a3a30);
  pen([[0.046, 0.12], [0.03, 0.105], [0.034, 0.085], [0.018, 0.07]], 0.003, 0x4a3a30);
  pen([[0, 0.232], [0, 0.205], [0, 0.17]], 0.0055, 0xb8842e, 1);
  for (const s of SIDES) pen([[s * 0.002, 0.196], [s * 0.012, 0.206], [s * 0.018, 0.22]], 0.004, 0xb8842e, 1);
  parts.push(raw(CR));
  const G = new Raw(false),
    L = new Raw(false),
    R = new Raw(false);
  /* the halo: a rose window with its middle gone */
  const hc = [0, HY + 0.22, -0.24],
    F = (a, q, h) => [hc[0] + sin(a) * q, hc[1] + cos(a) * q, hc[2] + h];
  G.metal = 1;
  for (const [r0, r1] of [[0.192, 0.206], [0.268, 0.286]]) G.hoop(F, r0, r1, 0.012, 34, (u, f) => blend(...LEAD, f ? 0.7 : 0.35), B.head, { from: -2.35, to: 2.35, bevel: 0 });
  const panes = 13;
  for (let i = 0; i <= panes; i++) {
    const a = -2.35 + (4.7 * i) / panes,
      e = -2.35 + (4.7 * (i + 1)) / panes;
    G.ray(F(a, 0.196, 0), F(a, 0.282, 0), 0.008, 0.012, sub(F(a + 0.1, 0.2, 0), F(a, 0.2, 0)), ...LEAD, B.head, 0.5);
    if (i === panes) break;
    const c = shade([0x8c1a72, 0xb40f2a, 0xf46a0c, 0xffa21c, 0xe02a10][[0, 1, 4, 2, 1, 3, 2, 2, 3, 4, 1, 4, 0][i]], 0.6);
    for (const q of SIDES) {
      const g = [[a, 0.206], [a, 0.268], [(a + e) / 2, 0.206], [(a + e) / 2, 0.268], [e, 0.206], [e, 0.268]].map(([t, r], j) => L.v(F(t, r, 0.002 * q), [0, 0, q], shade(c, 0.75 + 0.12 * j * (i % 2 ? 1 : -1) + (i % 2 ? 0 : 0.6)), B.head));
      for (const f of [[0, 1, 3], [0, 3, 2], [2, 3, 5], [2, 5, 4]]) L.t(...f.map((k) => g[k]));
    }
  }
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.52,
      l = i ? (i % 2 ? 0.1 : 0.17) : 0.25;
    G.ray(F(a, 0.27, 0), F(a, 0.28 + l, 0), 0.02, 0.014, sub(F(a + 0.1, 0.2, 0), F(a, 0.2, 0)), ...LEAD, B.head, 0.16);
    G.ray(F(a, 0.2, 0), F(a, 0.165, 0), 0.012, 0.01, sub(F(a + 0.1, 0.2, 0), F(a, 0.2, 0)), ...LEAD, B.head, 0.2);
  }
  G.metal = 0;
  /* wings: one pair up, one out, one down */
  for (const s of SIDES) {
    glass(G, L, s, {
      w: WING3, names: ['wm', 'wn'], thick: 0.04, back: 0.34,
      line: [[0, 0], [0.1, 0.02], [0.19, 0.1], [0.24, 0.22], [0.22, 0.34], [0.17, 0.42]],
      fans: [
        { n: 11, from: 1, to: 0.2, a0: 0.98, a1: -0.5, len: (q) => 1.0 - 0.52 * q ** 1.2, w: 0.052, z: 0, hue: 0.32 },
        { n: 9, from: 0.92, to: 0.2, a0: 0.8, a1: -0.55, len: (q) => 0.62 - 0.26 * q, w: 0.048, z: -0.022, hue: 0.12 },
        { n: 7, from: 0.85, to: 0.2, a0: 0.62, a1: -0.6, len: (q) => 0.34 - 0.1 * q, w: 0.044, z: -0.04, hue: -0.06 },
      ],
    });
    glass(G, L, s, {
      w: WING, names: ['wi', 'wj'], back: 0.3,
      line: [[0, 0], [0.12, 0.02], [0.24, 0.08], [0.34, 0.1], [0.42, 0.06]],
      fans: [
        { n: 9, from: 1, to: 0.25, a0: -0.12, a1: -1.15, len: (q) => 0.72 - 0.3 * q, w: 0.05, z: 0, hue: 0.32 },
        { n: 7, from: 0.9, to: 0.2, a0: -0.3, a1: -1.25, len: (q) => 0.42 - 0.14 * q, w: 0.046, z: -0.02, hue: 0.02 },
      ],
    });
    glass(G, L, s, {
      w: WING2, names: ['wk', 'wl'], back: 0.24,
      line: [[0, 0], [0.12, 0.0], [0.24, 0.0], [0.32, -0.05]],
      fans: [
        { n: 8, from: 1, to: 0.25, a0: -0.72, a1: -1.6, len: (q) => 0.68 - 0.26 * q, w: 0.048, z: 0, hue: 0.32 },
        { n: 6, from: 0.9, to: 0.2, a0: -0.85, a1: -1.6, len: (q) => 0.4 - 0.12 * q, w: 0.044, z: -0.02, hue: 0.02 },
      ],
    });
    // the iron they are all bolted to, like a root laid over the ribs
    G.metal = 1;
    for (const [y0, y1, r] of [[0.52, 0.4, 0.034], [0.4, 0.24, 0.036], [0.3, 0.12, 0.024]]) G.tube([[s * 0.1, TORSO + y0, -0.19], [s * 0.065, TORSO + (y0 + y1) / 2, -0.205], [s * 0.1, TORSO + y1, -0.18]], [r * 0.7, r, r * 0.6], 6, (u, q) => blend(...LEAD, 0.4 + 0.5 * q[1]), B.torso);
    for (const [y, a] of [[0.5, 0.6], [0.42, -0.3], [0.33, 0.5], [0.2, -0.7]]) G.ray([s * 0.075, TORSO + y, -0.215], [s * (0.075 + 0.04 * cos(a)), TORSO + y + 0.09 * sin(a), -0.31], 0.016, 0.014, [1, 0, 0], ...LEAD, B.torso, 0.15);
    G.metal = 0;
  }
  parts.push(raw(G, { shadow: 1 }));
  /* the robe: short torn sleeves, panels bound in gold, a stole to either side */
  for (const s of SIDES) {
    const S2 = new Raw(false),
      fr = FRAMES[B['ua' + R_L(s)]];
    S2.drape({
      seg: 18, rows: [0, 0.35, 0.7, 0.885, 0.89, 0.97, 0.975, 1],
      P: (t, a) => {
        const r = 0.098 + 0.045 * t + 0.008 * sin(a * 6 + s) * t,
          l = 0.05 + (0.24 + (t > 0.9 ? 0.05 * abs(sin(a * 5 + s)) : 0)) * t;
        return add(add(add(fr.o, fr.y, -l), fr.x, sin(a) * r), fr.z, cos(a) * r);
      },
      col: (t, a) => (t > 0.888 && t < 0.972 ? blend(...GOLD, 0.6) : shade(blend(WINE[1], WINE[0], t * 0.6), 0.85 + 0.2 * sin(a * 6 + s))),
      bone: (t) => [[B['ua' + R_L(s)], 0.6 + 0.4 * t], [B.torso, 0.4 - 0.4 * t]],
      inside: 0x14060a,
    });
    parts.push(raw(S2, { shadow: 1 }));
    parts.push(raw(stole(s, { x: (u) => 0.135 + 0.05 * ss(0.25, 0.6, u) + 0.2 * max(0, u - 0.55) ** 1.4 * 2, z: (u) => mix(0.19, 0.27, ss(0.02, 0.45, u)) + 0.04 * sin(u * 6) * u, w: 0.052, len: 1.28, y: 0.47, flare: 0.5, base: WINE, tail: 0.14, vine: 13 })));
  }
  const panel = (a0, w, len, bone, seed, { r0 = 0.2, r1 = 0.42, sh = 0 } = {}) => {
    const C = new Raw(false),
      dir = [sin(a0), 0, cos(a0)],
      across = [dir[2], 0, -dir[0]],
      P = (u, v, h = 0) => {
        const r = mix(r0, r1, u ** 0.95) + h + 0.02 * sin(v * 6 + seed) * u - 0.05 * v * v * (1 - u * 0.4),
          x = v * w * (0.62 + 0.75 * u),
          tear = u > 0.86 ? (0.12 * abs(sin(v * 4.5 + seed)) + 0.05 * abs(sin(v * 15 + seed))) * ((u - 0.86) / 0.14) : 0;
        return [dir[0] * r + across[0] * x, HP + 0.04 - (len - tear) * u, dir[2] * r * 0.92 + across[2] * x - 0.05 * u * u];
      },
      bn = (u) => { const k = clamp(u * 5); return [[bone, k], [B.hips, 1 - k]]; };
    C.leaf({ n: 8, m: 7, back: 3, th: 0, gap: 0.01, flip: -1, P, front: (u, v) => shade(blend(WINE[1], WINE[0], u ** 1.3), (u > 0.95 ? 0.45 : 1) * (0.86 + 0.18 * cos(v * 8 + seed))), rear: () => 0x1a070c, bone: bn });
    bound(C, P, bn, { w: 0.1 });
    // scrolls in gold thread, climbing from the hem at either edge
    C.metal = 1;
    for (const q of SIDES)
      for (let i = 0; i < 5; i++) {
        const u = 0.9 - i * 0.075,
          v = q * (0.82 - 0.05 * i);
        C.ray(P(u, v, 0.008), P(u - 0.08, v - q * 0.02, 0.008), 0.007, 0.004, across, ...GOLD, bn(u), 0.5);
        C.ray(P(u - 0.02, v, 0.008), P(u - 0.06, v - q * (0.42 - 0.07 * i), 0.008), 0.012, 0.004, [0, 1, 0], ...GOLD, bn(u), 0.4);
      }
    parts.push(raw(C, sh ? { shadow: 1 } : {}));
  };
  panel(0, 0.082, 0.86, B.front, 0.3, { r0: 0.23, r1: 0.31 });
  for (const s of SIDES) {
    panel(s * 0.98, 0.115, 1.0, B['sk' + R_L(s)], s + 1, { sh: 1 });
    panel(s * 1.75, 0.15, 1.02, B['sk' + R_L(s)], s + 3, { r1: 0.4 });
    panel(s * 2.68, 0.15, 1.04, B.back, s + 5, { sh: 1 });
  }
  R.metal = 1;
  for (const [x, l] of [[-0.075, 0.1], [0.075, 0.1], [0.0, 0.06]]) {
    R.links([x, HP + 0.03, 0.225], [x, HP + 0.03 - l, 0.25], 0, 0.007, ...GOLD, B.front, 0.024);
    R.ray([x, HP + 0.03 - l, 0.25], [x, HP - 0.05 - l, 0.258], 0.017, 0.012, [1, 0, 0], ...GOLD, B.front, 0.35);
  }
  // gold leaf over the breast
  const chest = K_solid([ell(0.234, 0.19, 0.166, { p: [0, 0.37, -0.006] }), ell(0.17, 0.2, 0.126, { p: [0, 0.1, 0], k: 0.1 }), cap([0.095, 0.405, 0.082], [0.105, 0.43, 0.08], 0.084, 0.082, { k: 0.055, mirror: true })]),
    br = (x, y) => { let z = 0.35; for (let i = 0; i < 40; i++) z -= max(-0.01, chest(x, y, z) - 0.012) * 0.7; return [x, TORSO + y, z]; };
  R.ray(br(0, 0.49), br(0, 0.22), 0.014, 0.012, [1, 0, 0], ...GOLD, B.torso, 0.35);
  for (const s of SIDES)
    for (const [y0, x1, y1, w] of [[0.44, 0.075, 0.485, 0.012], [0.41, 0.085, 0.43, 0.012], [0.37, 0.06, 0.345, 0.01], [0.32, 0.045, 0.285, 0.009]]) R.ray(br(s * 0.006, y0), br(s * x1, y1), w, 0.007, [0, 1, 0], ...GOLD, B.torso, 0.55);
  /* the spear */
  shaft(R, -1.0, 1.0, [-0.86, -0.12, 0.42, 0.94], [0x7d5a26, 0xc4954a]);
  R.metal = 1;
  R.ray(sp(0, 0.98), sp(0, 1.24), 0.05, 0.036, [1, 0, 0], ...GOLD, B.gear, 0.55);
  for (const s of SIDES) {
    R.tube([[0.02, 1.1], [0.09, 1.1], [0.14, 1.12], [0.165, 1.06]].map(([x, y]) => sp(s * x, y)), [0.024, 0.02, 0.015, 0.003], 5, gold, B.gear);
    R.tube([[0.02, 1.14], [0.07, 1.18], [0.095, 1.27]].map(([x, y]) => sp(s * x, y)), [0.02, 0.016, 0.003], 5, gold, B.gear);
  }
  const blade = (o, k, c0, c1) => {
    // from the socket out to a waist, a shoulder, and a long point
    const pr = [[0.024, 1.2], [0.062, 1.29], [0.044, 1.38], [0.07, 1.47], [0.05, 1.66], [0.001, 1.92]];
    for (const z of SIDES)
      for (const s of SIDES)
        for (let i = 1; i < pr.length; i++) {
          const [a, b] = [pr[i - 1], pr[i]],
            n = [s * 0.5, 0, z],
            c = (y) => blend(c0, c1, (y - 1.2) / 0.72),
            q = [o.v(sp(0, a[1], z * 0.022 * k), n, c(a[1]), B.gear), o.v(sp(s * a[0] * k, a[1], 0), n, shade(c(a[1]), 0.7), B.gear), o.v(sp(s * b[0] * k, b[1], 0), n, shade(c(b[1]), 0.7), B.gear), o.v(sp(0, b[1], z * 0.022 * k * (i === pr.length - 1 ? 0 : 1)), n, c(b[1]), B.gear)];
          o.t(q[0], q[1], q[2]);
          o.t(q[0], q[2], q[3]);
        }
  };
  blade(L, 1, 0xc87818, 0xe8b050);
  for (const z of SIDES) L.ray(sp(0, 1.075, z * 0.034), sp(0, 1.145, z * 0.034), 0.017, 0.01, [1, 0, 0], 0xd81808, 0xff5a20, B.gear, 0.5);
  parts.push(raw(R, { shadow: 1 }));
  return { main: parts, glow: [raw(L)] };
}

await many(import.meta.url, 'host', { votary, solarius, sentinel, weaver, choir, candle: mother, bellbearer, seraph }, { votary: 420, solarius: 460, sentinel: 480, weaver: 300, choir: 260, candle: 320, bellbearer: 520, seraph: 420 });
