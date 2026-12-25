// The Unlit: the player's ship and only home. A black-sailed galleon that has no business flying. Bow toward -z, deck at 0.85.
import { T, TAU, lerp, sph, cyl, box, cone, tor } from './gfx.js';
import { Kit, propMat, statue, place, sheet, lathe, toned } from './props.js';

const HULL = [0x1a120d, 0x4a3222],
  PLANK = [0x4d3422, 0x8d6844],
  WOOD = [0x33221a, 0x6d4c33],
  GOLD = [0x8a5c1c, 0xe6b250],
  IRON = [0x14110f, 0x38302a],
  SAIL = [0x17130f, 0x4b4038],
  PANE = [0xff9a3e, 0xffdc92];

/* ---------- hull ---------- */
const Z0 = -6.6,
  Z1 = 5.4,
  bowK = (z) => Math.max(0, -z - 1.6) / 5.0,
  sternK = (z) => Math.max(0, z - 1.6) / 3.8,
  // half breadth, sheer height and keel depth along the ship
  wide = (z) => 1.74 * Math.sqrt(Math.max(0, 1 - bowK(z) ** 2.3)) * (1 - 0.2 * sternK(z) ** 2) + 0.05,
  sheer = (z) => 1.12 + bowK(z) ** 2 * 0.95 + sternK(z) ** 1.6 * 1.35,
  keel = (z) => -1.45 + bowK(z) ** 3 * 2.2 + sternK(z) ** 2 * 0.95;
const skin = (z, t) => {
  // t 0 keel .. 1 rail. A tumblehome: widest at the wale, drawn in above it
  const a = Math.pow(t, 0.8) * Math.PI * 0.5,
    w = Math.pow(Math.sin(a), 0.58) * (1.06 - 0.16 * Math.max(0, t - 0.62) * 2.6);
  return [wide(z) * w, lerp(keel(z), sheer(z), 1 - Math.pow(Math.cos(a), 1.2))];
};
const line = (S, pts, r, col, n = 16, k = 5) =>
  S.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), n, r, k), col);
const DECK = 0.8,
  POOP = 1.85,
  FORE = 1.35;
function hull(S, G) {
  for (const s of [-1, 1]) {
    for (const [t0, t1, col, rep, nv] of [
      [0, 0.6, HULL, 4, 4],
      [0.6, 1, [0x3a271b, 0x6a4a30], 4, 3],
    ])
      S.add(
        sheet(22, nv, (u, v) => {
          const z = lerp(Z0, Z1, s > 0 ? 1 - u : u),
            q = skin(z, lerp(t0, t1, v));
          return [s * q[0], q[1], z];
        }),
        col,
        { tex: ['plank', rep] },
      );
    // the bulwark seen from the deck
    S.add(
      sheet(18, 1, (u, v) => {
        const z = lerp(Z0 + 0.4, Z1, s > 0 ? u : 1 - u),
          q = skin(z, 1);
        return [s * (q[0] - 0.1), v ? q[1] : 0.7, z];
      }),
      WOOD,
      { tex: ['plank', 3] },
    );
    for (const [t, r, col] of [
      [1, 0.075, GOLD],
      [0.8, 0.03, GOLD],
      [0.6, 0.075, WOOD],
      [0.56, 0.028, GOLD],
      [0.38, 0.04, HULL],
    ])
      line(
        S,
        Array.from({ length: 11 }, (_, i) => {
          const z = lerp(Z0 + 0.02, Z1, i / 10),
            q = skin(z, t);
          return [s * (q[0] + 0.015), q[1], z];
        }),
        r,
        col,
        20,
        4,
      );
    // ports, each with a lid propped open
    for (let i = 0; i < 6; i++) {
      const z = -3.5 + i * 1.15,
        q = skin(z, 0.7),
        X = s * (q[0] + 0.03);
      S.add(box(0.05, 0.36, 0.4), GOLD, { p: [X, q[1], z] }).add(box(0.07, 0.26, 0.3), 0x0c0908, { p: [X, q[1], z] });
      S.add(box(0.04, 0.32, 0.36), WOOD, { p: [X + s * 0.13, q[1] + 0.27, z], r: [0, 0, s * 1.0] });
    }
    // turned stanchions and a rail over the waist
    for (let i = 0; i <= 18; i++) {
      const z = lerp(Z0 + 0.7, Z1 - 0.05, i / 18),
        q = skin(z, 1);
      S.add(cyl(0.022, 0.034, 0.3, 5, true), GOLD, { p: [s * (q[0] - 0.02), q[1] + 0.18, z] });
    }
    line(
      S,
      Array.from({ length: 10 }, (_, i) => {
        const z = lerp(Z0 + 0.6, Z1, i / 9),
          q = skin(z, 1);
        return [s * (q[0] - 0.02), q[1] + 0.34, z];
      }),
      0.05,
      WOOD,
      18,
      4,
    );
    // scrollwork along the bow
    for (let i = 0; i < 4; i++) {
      const z = -5.9 + i * 0.62,
        q = skin(z, 0.88);
      S.add(tor(0.2 - i * 0.025, 0.032, 12, 5), GOLD, { p: [s * (q[0] + 0.04), q[1] - 0.02, z], r: [0, Math.PI / 2, i] });
    }
    // the anchor's chain runs out through here
    const q = skin(-4.9, 0.75);
    S.add(tor(0.17, 0.055, 12), GOLD, { p: [s * (q[0] + 0.05), q[1], -4.9], r: [0, Math.PI / 2, 0] });
    // quarter galleries: little glass turrets at the stern
    const g = skin(4.5, 0.86),
      x = s * (g[0] + 0.1);
    S.add(cyl(0.44, 0.3, 0.35, 8), GOLD, { p: [x, g[1] - 0.72, 4.5] })
      .add(cyl(0.45, 0.45, 0.08, 8), GOLD, { p: [x, g[1] + 0.22, 4.5] })
      .add(cone(0.5, 0.46, 8), IRON, { p: [x, g[1] + 0.48, 4.5] })
      .add(sph(0.08, 6), GOLD, { p: [x, g[1] + 0.76, 4.5] });
    G.add(cyl(0.38, 0.38, 0.72, 8, true), PANE, { p: [x, g[1] - 0.18, 4.5] });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      S.add(box(0.05, 0.76, 0.05), WOOD, { p: [x + Math.sin(a) * 0.4, g[1] - 0.18, 4.5 + Math.cos(a) * 0.4] });
    }
  }
  // stem and beakhead
  line(
    S,
    [
      [0, -1.45, -1.6],
      [0, -1.15, -3.8],
      [0, 0.1, -5.9],
      [0, 1.4, -6.75],
      [0, 2.2, -6.95],
    ],
    0.13,
    GOLD,
    14,
  );
  // a fin where a keel would steer: gilt ribs over black
  S.add(
    sheet(3, 6, (u, v) => {
      const z = lerp(-1.8, -5.6, v);
      return [0, lerp(keel(z), keel(z) - 1.05 * Math.sin(v * Math.PI) ** 0.8, u), z - u * 0.5];
    }),
    [0x5a3f1c, 0x9a7030],
    { two: true },
  );
  // transom: two rows of windows under a gilded crest
  S.add(
    sheet(6, 10, (u, v) => {
      const q = skin(Z1, v);
      return [(u * 2 - 1) * q[0], q[1], Z1 + 0.02];
    }),
    [0x2c1d14, 0x5a3e29],
    { tex: ['plank', 0.6] },
  );
  for (const [y, n, h, w] of [
    [1.72, 5, 0.52, 0.42],
    [0.86, 4, 0.42, 0.44],
  ]) {
    S.add(box(n * 0.5 + 0.16, h + 0.2, 0.08), GOLD, { p: [0, y, Z1 + 0.05] }).add(box(n * 0.5 + 0.06, h + 0.1, 0.1), WOOD, { p: [0, y, Z1 + 0.05] });
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.5;
      G.add(new T.PlaneGeometry(w, h), PANE, { p: [x, y, Z1 + 0.11] });
      S.add(box(0.03, h, 0.03), WOOD, { p: [x, y, Z1 + 0.12] }).add(box(w, 0.03, 0.03), WOOD, { p: [x, y + 0.06, Z1 + 0.12] });
    }
    S.add(box(n * 0.5 + 0.4, 0.09, 0.26), GOLD, { p: [0, y - h / 2 - 0.14, Z1 + 0.1] });
  }
  const top = sheer(Z1);
  S.add(
    lathe(
      [
        [0, 0],
        [1.1, 0.02],
        [0.95, 0.22],
        [0.5, 0.34],
        [0.3, 0.58],
        [0, 0.7],
      ],
      14,
    ),
    GOLD,
    { p: [0, top - 0.02, Z1 + 0.05], s: [1, 1, 0.1] },
  );
  for (const s of [-1, 1]) S.add(tor(0.24, 0.05, 12, 5), GOLD, { p: [s * 0.95, top + 0.2, Z1 + 0.08], r: [0, s > 0 ? 0 : Math.PI, 0] });
}
/* ---------- decks ---------- */
function decks(S, G) {
  const floor = (z0, z1, y, up = 0) =>
    S.add(
      sheet(2, 10, (u, v) => {
        const z = lerp(z1, z0, v);
        return [(u * 2 - 1) * (skin(z, 0.98)[0] - 0.05), y + up * Math.max(0, bowK(z) - 0.3), z];
      }),
      [0x8a6644, 0x8a6644],
      { tex: ['plank', 1.6] },
    );
  floor(-3.9, 2.6, DECK);
  floor(2.5, Z1, POOP);
  floor(Z0 + 0.4, -3.8, FORE, 0.5);
  // breaks between the decks, with a door aft and stairs both sides
  const wall = (z, y0, y1, turn) => {
    const w = skin(z, 0.98)[0] - 0.08;
    S.add(box(w * 2, y1 - y0, 0.08), WOOD, { p: [0, (y0 + y1) / 2, z], tex: ['plank', 0.8] }).add(box(w * 2 + 0.1, 0.1, 0.16), GOLD, { p: [0, y1 - 0.02, z] });
    for (let i = 0; i <= 8; i++) S.add(cyl(0.022, 0.034, 0.36, 5, true), GOLD, { p: [(i / 4 - 1) * (w - 0.1), y1 + 0.2, z] });
    S.add(box(w * 2, 0.07, 0.1), WOOD, { p: [0, y1 + 0.4, z] });
    void turn;
  };
  wall(2.5, DECK, POOP);
  wall(-3.85, DECK, FORE);
  S.add(box(0.72, 0.92, 0.1), GOLD, { p: [0, DECK + 0.46, 2.44] }).add(box(0.58, 0.84, 0.12), HULL, { p: [0, DECK + 0.42, 2.43] });
  G.add(new T.PlaneGeometry(0.3, 0.2), PANE, { p: [0, DECK + 0.62, 2.36], r: [0, Math.PI, 0] });
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) S.add(box(0.46, 0.09, 0.24), PLANK, { p: [s * 1.05, DECK + 0.13 + i * 0.21, 1.5 + i * 0.22], tex: ['plank', 0.2] });
  // grating, hatch coaming, coils of rope, casks
  S.add(box(1.3, 0.12, 1.5), WOOD, { p: [0, DECK + 0.06, -1.5] }).add(box(1.12, 0.04, 1.32), 0x0f0b09, { p: [0, DECK + 0.12, -1.5] });
  for (let i = 0; i < 5; i++) S.add(box(1.14, 0.05, 0.07), PLANK, { p: [0, DECK + 0.15, -2.02 + i * 0.26] });
  for (let i = 0; i < 4; i++) S.add(box(0.07, 0.05, 1.34), PLANK, { p: [-0.42 + i * 0.28, DECK + 0.16, -1.5] });
  for (const [x, z] of [
    [-1.05, -0.6],
    [1.0, -2.9],
  ])
    for (let i = 0; i < 3; i++) S.add(tor(0.26 - i * 0.03, 0.05, 10), [0x8a6a44, 0xc7a878], { p: [x, DECK + 0.06 + i * 0.08, z], r: [Math.PI / 2, 0, 0] });
  for (const [x, z, s] of [
    [1.12, -0.5, 1],
    [1.15, -1.1, 0.8],
    [-1.12, -2.6, 0.9],
  ])
    S.add(cyl(0.24 * s, 0.2 * s, 0.3 * s, 9), WOOD, { p: [x, DECK + 0.45 * s, z], tex: ['plank', 1] })
      .add(cyl(0.2 * s, 0.24 * s, 0.3 * s, 9, true), WOOD, { p: [x, DECK + 0.15 * s, z], tex: ['plank', 1] })
      .add(cyl(0.255 * s, 0.255 * s, 0.05 * s, 9, true), IRON, { p: [x, DECK + 0.3 * s, z] });
  // the wheel, on the high deck
  S.add(cyl(0.08, 0.14, 0.7, 6), WOOD, { p: [0, POOP + 0.35, 3.15] }).add(tor(0.36, 0.04, 14), WOOD, { p: [0, POOP + 0.85, 3.06] });
  for (let i = 0; i < 4; i++) S.add(box(0.035, 0.98, 0.035), GOLD, { p: [0, POOP + 0.85, 3.06], r: [0, 0, (i / 4) * Math.PI] });
}
/* ---------- masts, sails, ropes ---------- */
const MASTS = [
  // z, foot, height, [yard height, half length, drop of the sail]...
  { z: -3.7, y: FORE, h: 8.3, sails: [[4.4, 1.75, 2.35], [6.75, 1.35, 1.9]] },
  { z: 0.35, y: DECK, h: 10.2, sails: [[5.3, 2.3, 3.0], [8.3, 1.75, 2.5]] },
  { z: 3.7, y: POOP, h: 7.0, sails: [[5.9, 1.4, 1.7]] },
];
const rope = (S, a, b, r = 0.016) => {
  const A = new T.Vector3(...a),
    B = new T.Vector3(...b),
    d = B.clone().sub(A),
    g = cyl(r, r, d.length(), 3, true);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()));
  S.add(g, 0x2a201a, { p: A.add(B).multiplyScalar(0.5).toArray() });
};
// a point on a square sail that the wind has filled: x -1..1, y 0 at the foot, 1 at the yard
const cloth = (y0, hw, drop, z) => (x, y) => {
  const w = hw * lerp(1.12, 0.96, y),
    belly = Math.sin(Math.PI * Math.min(1, y * 0.86 + 0.12)) * (1 - x * x * 0.75) * drop * 0.3;
  return [x * w, y0 - drop * (1 - y) + (1 - y) * x * x * 0.22 * (y < 0.02 ? 1 : 0.6), z - 0.12 - belly];
};
function sail(S, y0, hw, drop, z, grand) {
  const f = cloth(y0, hw, drop, z);
  S.add(
    sheet(10, 7, (u, v) => f(u * 2 - 1, v)),
    SAIL,
    { two: true, tex: ['worn', 1.4], sway: (t) => (1 - t) * 0.05 },
  );
  const lay = (pts, r, back = 0) =>
    line(
      S,
      pts.map(([x, y]) => {
        const q = f(x, y);
        return [q[0], q[1], q[2] + back];
      }),
      r,
      GOLD,
      Math.max(8, pts.length * 2),
      4,
    );
  // hems, and three seams
  lay(Array.from({ length: 9 }, (_, i) => [i / 4 - 1, 0]), 0.035);
  for (const s of [-1, 1]) lay(Array.from({ length: 6 }, (_, i) => [s, i / 5]), 0.028);
  if (!grand) return;
  // the crest: a black sun in filigree, on the face the camera sees
  for (const b of [0.035, -0.035]) {
    const c = [0, 0.52],
      k = drop / hw / 2;
    const ring = (r, w) => lay(Array.from({ length: 17 }, (_, i) => [c[0] + Math.sin((i / 16) * TAU) * r * k, c[1] + (Math.cos((i / 16) * TAU) * r) / 2]), w, b);
    ring(0.34, 0.03);
    ring(0.24, 0.018);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        l = i % 3 ? 0.52 : 0.78;
      lay(
        [0.38, (0.38 + l) / 2, l].map((r) => [Math.sin(a) * r * k, c[1] + (Math.cos(a) * r) / 2]),
        i % 3 ? 0.018 : 0.034,
        b,
      );
    }
    for (const s of [-1, 1])
      for (const o of [0, 1])
        lay(
          Array.from({ length: 12 }, (_, i) => {
            const t = i / 11,
              e = t * 6.4,
              r = 0.2 * (1 - t * 0.8);
            return [s * (0.62 + Math.cos(e) * r) * (o ? 0.92 : 1), c[1] + (o ? -1 : 1) * (0.06 + Math.sin(e) * r * 0.55 + 0.08)];
          }),
          0.022,
          b,
        );
  }
}
function rigging(S, G) {
  for (const [mi, m] of MASTS.entries()) {
    const r = mi === 1 ? 0.15 : 0.12,
      top = m.y + m.h - 1;
    S.add(cyl(0.05, r, m.h, 8), WOOD, { p: [0, m.y + m.h / 2 - 0.1, m.z] })
      .add(cyl(r * 1.6, r * 1.8, 0.2, 8), GOLD, { p: [0, m.y + 0.1, m.z] })
      .add(cone(0.08, 0.4, 6), GOLD, { p: [0, m.y + m.h + 0.05, m.z] });
    for (const y of [0.9, 1.7]) S.add(cyl(r * 1.08, r * 1.1, 0.1, 8, true), GOLD, { p: [0, m.y + y, m.z] });
    m.sails.forEach(([y, hw, drop], i) => {
      S.add(cyl(0.045, 0.045, hw * 2 + 0.3, 6), WOOD, { p: [0, y, m.z - 0.14], r: [0, 0, Math.PI / 2] });
      for (const s of [-1, 1]) {
        S.add(sph(0.07, 6), GOLD, { p: [s * (hw + 0.16), y, m.z - 0.14] });
        rope(S, [s * hw, y, m.z - 0.14], [0, y + 0.95, m.z]);
        // sheets, from the foot of the sail down
        rope(S, [s * hw * 1.1, y - drop, m.z - 0.2], [s * (skin(m.z + 0.9, 1)[0] - 0.02), sheer(m.z + 0.9) + (i ? 2.8 : 0.1), m.z + 0.9]);
      }
      sail(S, y - 0.05, hw, drop, m.z, i === 0 && mi === 1);
    });
    // a fighting top
    if (mi < 2) {
      const y = m.sails[0][0] + 0.5;
      S.add(cyl(0.44, 0.26, 0.24, 10), WOOD, { p: [0, y, m.z] }).add(tor(0.45, 0.03, 14), GOLD, { p: [0, y + 0.14, m.z], r: [Math.PI / 2, 0, 0] });
    }
    // shrouds and ratlines
    for (const s of [-1, 1]) {
      const hi = [s * 0.12, Math.min(top, m.sails[0][0] + 0.4), m.z],
        feet = [-0.1, 0.35, 0.8].map((d) => {
          const q = skin(m.z + d, 1);
          return [s * (q[0] + 0.06), q[1], m.z + d];
        });
      for (const f of feet) {
        rope(S, f, hi, 0.018);
        S.add(sph(0.05, 5), IRON, { p: [f[0], f[1] + 0.12, f[2]] });
      }
      for (let i = 1; i < 9; i++) {
        const k = i / 10,
          p = (f) => f.map((v, j) => lerp(v, hi[j], k));
        rope(S, p(feet[0]), p(feet[2]), 0.011);
      }
      rope(S, [s * 0.05, m.y + m.h - 0.6, m.z], [s * skin(m.z + 1.3, 1)[0], sheer(m.z + 1.3), Math.min(m.z + 1.3, Z1)], 0.012);
    }
  }
  // bowsprit and the three jibs on it
  const tip = [0, 3.35, -9.6];
  line(S, [[0, 1.7, -5.4], [0, 2.5, -7.5], tip], 0.085, WOOD, 8, 6);
  S.add(cone(0.09, 0.4, 6), GOLD, { p: [0, 3.42, -9.8], r: [-Math.PI / 2 + 0.35, 0, 0] });
  for (const [t, hy, w] of [
    [1, 8.6, 0.0],
    [0.68, 7.3, 0.0],
    [0.38, 6.0, 0.0],
  ]) {
    const a = [w, lerp(2.1, tip[1], t), lerp(-6.6, tip[2], t)],
      b = [0, hy, -3.95],
      c = [0.1, a[1] + 1.0, lerp(a[2], -3.95, 0.66)];
    rope(S, a, b, 0.018);
    S.add(
      sheet(4, 5, (u, v) => {
        const p = a.map((q, i) => lerp(lerp(q, c[i], u), b[i], v));
        p[0] += Math.sin(u * Math.PI) * (1 - v) * 0.45 + Math.sin(v * Math.PI) * 0.12;
        return p;
      }),
      SAIL,
      { two: true, tex: ['worn', 1] },
    );
    line(S, [a, a.map((q, i) => (q + c[i]) / 2 + (i ? 0 : 0.4)), c], 0.022, GOLD, 6, 4);
  }
  rope(S, [0, MASTS[1].h + 0.4, 0.35], [0, 8.9, -3.7]);
  rope(S, [0, 8.6, 3.7], [0, MASTS[1].h - 1, 0.35]);
  // long black pennants
  for (const [z, y, l] of [
    [0.35, 10.9, 2.6],
    [-3.7, 9.6, 1.9],
    [3.7, 8.8, 1.7],
  ])
    S.add(
      sheet(8, 1, (u, v) => [Math.sin(u * 7) * 0.14 * u, y + (v - 0.5) * 0.42 * (1 - u * 0.85) - u * 0.4, z + u * l]),
      [0x1c1512, 0x7a5a24],
      { two: true, sway: 0.3 },
    );
  // three great lanterns on the stern, small ones down the side
  const lamp = (x, y, z, s) => {
    S.add(cyl(0.16 * s, 0.09 * s, 0.1 * s, 6), GOLD, { p: [x, y - 0.24 * s, z] })
      .add(cone(0.22 * s, 0.24 * s, 6), IRON, { p: [x, y + 0.34 * s, z] })
      .add(sph(0.05 * s, 5), GOLD, { p: [x, y + 0.5 * s, z] });
    for (let i = 0; i < 3; i++) S.add(box(0.03 * s, 0.42 * s, 0.03 * s), GOLD, { p: [x + Math.sin((i * TAU) / 3) * 0.16 * s, y, z + Math.cos((i * TAU) / 3) * 0.16 * s] });
    G.add(cyl(0.15 * s, 0.12 * s, 0.4 * s, 6), PANE, { p: [x, y, z] });
  };
  for (const [x, y, s] of [
    [0, 4.0, 1.25],
    [-1.0, 3.35, 0.95],
    [1.0, 3.35, 0.95],
  ]) {
    S.add(cyl(0.03, 0.04, y - 2.6, 5), GOLD, { p: [x, (y + 2.4) / 2 - 0.05, Z1 + 0.02] });
    lamp(x, y, Z1 + 0.05, s);
  }
  for (const s of [-1, 1])
    for (const z of [-2.6, 0.2]) {
      const q = skin(z, 1);
      S.add(box(0.34, 0.035, 0.035), IRON, { p: [s * (q[0] + 0.16), q[1] + 0.32, z] });
      lamp(s * (q[0] + 0.32), q[1] + 0.06, z, 0.6);
    }
}

export function galleon(glow) {
  const S = new Kit(),
    G = new Kit(),
    g = new T.Group();
  hull(S, G);
  decks(S, G);
  rigging(S, G);
  // what rides at the bow is gilded, and looks where you are going
  toned(
    (c) => {
      const l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
      c.setRGB(0.16 + l * 0.62, 0.08 + l * 0.38, 0.015 + l * 0.08);
    },
    {},
    () => statue(S, 'dragon', place(0, 2.05, -6.8, Math.PI, 1.35)),
  );
  const m = new T.Mesh(S.build(), propMat());
  m.castShadow = true;
  g.add(m, new T.Mesh(G.build(), glow));
  return g;
}
