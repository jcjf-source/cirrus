// The greatswords. Blades are forged here from a few cross-sections, so every facet stays crisp; guards and grips are sculpted.
import { T, clamp, lerp, TAU } from './gfx.js';
import { unpack } from './mesh.js';
import mesh from './mesh/sword.js';

/* ---------- greatsword: blade along +Y, edge along X ---------- */
export const EDGE = [0xa98bff, 0x6cc4ff, 0xffd566, 0x3ff5c0];
const { sin, abs, max, min, PI } = Math;

// what the smith had to work with, by rarity: [near the guard, near the tip]
const METAL = [
  { bevel: [0x6a5fae, 0xb0a6ee], trim: [0x3a3166, 0x5b5090], body: [0x30276a, 0x55479a], fuller: 0x171030, runes: 3 },
  { bevel: [0x4c6cb8, 0x9cc0f4], trim: [0x9fb6e8, 0xe4eeff], body: [0x243468, 0x4a68b4], fuller: 0x0e1638, runes: 5 },
  { bevel: [0x7450ac, 0xc8a4ee], trim: [0xd0913a, 0xffe39a], body: [0x34205e, 0x6a46ac], fuller: 0x1a0c34, runes: 6 },
  { bevel: [0x1f6f78, 0x62d8c4], trim: [0xe0a94a, 0xfff0b8], body: [0x120c26, 0x2e2558], fuller: 0x06121c, runes: 7 },
];

// the outline of each blade: y => [left edge, right edge], and where to cut it
const lerpAt = (T, y) => {
  let i = 1;
  while (i < T.length - 1 && y > T[i][0]) i++;
  const a = T[i - 1],
    b = T[i],
    u = clamp((y - a[0]) / (b[0] - a[0]), 0, 1);
  return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
};
// mid is the line the runes follow; it bends smoothly even where the edges do not
const table = (rows, mid) => {
  const cuts = rows.map((r) => r[0]);
  return {
    cuts: cuts.concat(...cuts.slice(1).map((y, i) => (y - cuts[i] > 0.24 ? [(y + cuts[i]) / 2] : []))).sort((a, b) => a - b),
    at: (y) => lerpAt(rows, y),
    mid,
  };
};
const SHAPES = [
  // Arena Slab: a door with an edge. Notched shoulder, stepped back, chisel tip.
  table(
    [
      [0.0, -0.13, 0.13],
      [0.12, -0.17, 0.17],
      [0.28, -0.17, 0.17],
      [0.36, -0.27, 0.24],
      [0.46, -0.235, 0.235],
      [0.9, -0.24, 0.245],
      [1.18, -0.245, 0.255],
      [1.2, -0.19, 0.255],
      [1.3, -0.19, 0.26],
      [1.36, -0.25, 0.262],
      [1.72, -0.255, 0.272],
      [1.95, -0.262, 0.1],
      [2.2, -0.27, -0.235],
    ],
    () => 0.0,
  ),
  // Crescent Reaver: one long claw of moon, hooked at the back
  table(
    [
      [0.0, -0.11, 0.12],
      [0.14, -0.14, 0.15],
      [0.26, -0.13, 0.25],
      [0.34, -0.12, 0.2],
      [0.6, -0.14, 0.215],
      [0.9, -0.17, 0.24],
      [1.12, -0.2, 0.26],
      [1.24, -0.3, 0.265],
      [1.3, -0.17, 0.268],
      [1.5, -0.14, 0.27],
      [1.72, -0.06, 0.262],
      [1.94, 0.07, 0.245],
      [2.12, 0.2, 0.27],
      [2.27, 0.35, 0.36],
    ],
    (y) => 0.03 + 0.022 * y + 0.055 * max(0, y - 0.9) ** 2,
  ),
  // Thorned Flamberge: a flame that grew thorns
  (() => {
    const rows = [
      [0.0, -0.11, 0.11],
      [0.1, -0.13, 0.13],
      [0.2, -0.3, 0.3],
      [0.26, -0.15, 0.15],
    ];
    for (let i = 0; i < 6; i++) {
      const y = 0.36 + i * 0.27,
        w = 0.185 - i * 0.008,
        s = 0.045;
      rows.push([y, -w + s, w + s], [y + 0.11, -w - s * 1.1, w - s * 0.4]);
      // a barb on each crest, left and right in turn
      rows.push([y + 0.15, i % 2 ? -w - 0.12 : -w - s, i % 2 ? w - s : w + 0.09], [y + 0.19, -w - s * 0.2, w - s * 0.2]);
    }
    rows.push([2.0, -0.12, 0.15], [2.14, -0.07, 0.07], [2.28, -0.004, 0.004]);
    return table(rows, (y) => 0.022 * sin((y - 0.36) * (PI / 0.27) + 1.2));
  })(),
];
// runes as strokes in a unit box
const RUNES = [
  [
    [0, -1, 0, 1],
    [0, 0.9, 0.6, 0.3],
    [0, 0.1, 0.6, -0.5],
  ],
  [
    [-0.5, -1, -0.5, 0.8],
    [0.5, -0.8, 0.5, 1],
    [-0.5, 0.5, 0.5, -0.3],
  ],
  [
    [0, 1, 0.6, 0.2],
    [0.6, 0.2, 0, -0.5],
    [0, -0.5, -0.6, 0.2],
    [-0.6, 0.2, 0, 1],
    [0, -0.5, 0, -1],
  ],
  [
    [-0.5, 1, 0.5, 0.2],
    [0.5, 0.2, -0.5, -0.3],
    [-0.5, -0.3, 0.5, -1],
  ],
  [
    [0, -1, 0, 1],
    [-0.6, 0.6, 0, 0],
    [0.6, 0.6, 0, 0],
  ],
];

class Forge {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
  }
  tri(a, b, c, ca, cb, cc) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
      n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
      l = Math.hypot(...n);
    if (l < 1e-9) return;
    this.p.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) this.n.push(n[0] / l, n[1] / l, n[2] / l);
    this.c.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
  }
  // a b along the bottom, c d above them; colour c0 at the bottom, c1 at the top
  quad(a, b, c, d, c0, c1) {
    this.tri(a, b, d, c0, c0, c1);
    this.tri(a, d, c, c0, c1, c1);
  }
  gem(x, y, z, rx, ry, rz, c0, c1) {
    const P = [
      [x + rx, y, z],
      [x, y, z + rz],
      [x - rx, y, z],
      [x, y, z - rz],
    ];
    for (let i = 0; i < 4; i++) {
      const a = P[i],
        b = P[(i + 1) % 4];
      this.tri(a, [x, y + ry, z], b, c0, c1, c0);
      this.tri(b, [x, y - ry, z], a, c0, c0, c0);
    }
  }
  add(o, tint) {
    const g = unpack(o),
      P = g.attributes.position.array,
      N = g.attributes.normal.array,
      C = g.attributes.color.array;
    for (const i of g.index.array)
      for (let a = 0; a < 3; a++) {
        this.p.push(P[i * 3 + a]);
        this.n.push(N[i * 3 + a]);
        this.c.push(C[i * 3 + a] * (tint ? tint[a] : 1));
      }
    return this;
  }
  build() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    g.userData.keep = 1;
    return g;
  }
}

const swords = {};
// s: the steel. g: everything that burns. o: a plain outline for the silhouette behind walls
export function swordGeo(base, rarity) {
  const key = base + '_' + rarity;
  if (swords[key]) return swords[key];
  const S = new Forge(),
    G = new Forge(),
    O = new Forge(),
    shape = SHAPES[base],
    m = METAL[rarity],
    col = (h) => new T.Color(h),
    fade = (c, y) => col(c[0]).lerp(col(c[1]), clamp(y / 2.2, 0, 1)),
    fire = col(EDGE[rarity]),
    hot = fire.clone().lerp(col(0xffffff), 0.12).multiplyScalar(0.8),
    core = fire.clone().lerp(col(0xffffff), 0.35);
  const top = shape.cuts[shape.cuts.length - 1];
  // one cross-section, left to right: edge, bevel, trim, fuller. The far face mirrors it.
  const section = (y) => {
    const [l, r] = shape.at(y),
      w = max(0.002, r - l),
      k = min(1, w / 0.3),
      thick = 0.052 * k * (1 - 0.35 * clamp(y / top, 0, 1)),
      bv = min(w * 0.2, 0.062),
      tr = min(w * 0.055, 0.02),
      // the fuller runs down the middle and closes before the tip
      f = min(w * 0.17, 0.05) * clamp((top - 0.32 - y) / 0.2, 0, 1) * clamp((y - 0.05) / 0.1, 0, 1),
      c = clamp(shape.mid(y), l + bv + tr + f, max(l + bv + tr + f, r - bv - tr - f));
    return {
      l,
      r,
      c,
      f,
      thick,
      pts: [
        [l, 0],
        [l + bv, thick * 0.82],
        [l + bv + tr, thick],
        [c - f, thick],
        [c, thick - min(0.022, f * 0.6)],
        [c + f, thick],
        [r - bv - tr, thick],
        [r - bv, thick * 0.82],
        [r, 0],
      ].map(([x, z]) => [x, y, z]),
    };
  };
  const cols = ['bevel', 'trim', 'body', 'deep', 'deep', 'body', 'trim', 'bevel'],
    shade = (n, y, i) => (n === 'deep' ? col(m.fuller) : fade(m[n], y).multiplyScalar(n === 'bevel' && i === 0 ? 0.85 : 1)),
    flip = ([x, y, z]) => [x, y, -z];
  for (let i = 1; i < shape.cuts.length; i++) {
    const y0 = shape.cuts[i - 1],
      y1 = shape.cuts[i],
      A = section(y0),
      B = section(y1);
    cols.forEach((n, j) => {
      const c0 = shade(n, y0, j),
        c1 = shade(n, y1, j);
      S.quad(A.pts[j], A.pts[j + 1], B.pts[j], B.pts[j + 1], c0, c1);
      S.quad(flip(A.pts[j + 1]), flip(A.pts[j]), flip(B.pts[j + 1]), flip(B.pts[j]), c0, c1);
    });
    O.quad([A.l, y0, 0], [A.r, y0, 0], [B.l, y1, 0], [B.r, y1, 0], fire, fire);
    // the burning edge
    if (y0 >= 0.1) {
      const out = 0.013 + rarity * 0.003,
        inn = 0.02,
        z = 0.008;
      for (const s of [-1, 1]) {
        const a = s < 0 ? A.l : A.r,
          b = s < 0 ? B.l : B.r,
          e0 = [a + s * out, y0, 0],
          e1 = [b + s * out, y1, 0];
        for (const q of [1, -1]) {
          const i0 = [a - s * inn, y0, q * z],
            i1 = [b - s * inn, y1, q * z];
          if (s * q < 0) G.quad(e0, i0, e1, i1, hot, hot);
          else G.quad(i0, e0, i1, e1, hot, hot);
        }
      }
    }
  }
  // a stroke of light laid on both faces
  const stroke = (x0, y0, x1, y1, w, c) => {
    const dx = x1 - x0,
      dy = y1 - y0,
      l = Math.hypot(dx, dy) || 1,
      nx = (-dy / l) * w,
      ny = (dx / l) * w,
      z0 = section(clamp(y0, 0, top)).thick + 0.004,
      z1 = section(clamp(y1, 0, top)).thick + 0.004;
    G.quad([x0 - nx, y0 - ny, z0], [x1 - nx, y1 - ny, z1], [x0 + nx, y0 + ny, z0], [x1 + nx, y1 + ny, z1], c, c);
    G.quad([x1 - nx, y1 - ny, -z1], [x0 - nx, y0 - ny, -z0], [x1 + nx, y1 + ny, -z1], [x0 + nx, y0 + ny, -z0], c, c);
  };
  for (let i = 0; i < m.runes; i++) {
    const y = 0.5 + (i * 1.15) / (m.runes - 1),
      q = section(y),
      h = rarity > 1 ? 0.07 : 0.06;
    for (const [a, b, c, d] of RUNES[(i + base * 2) % RUNES.length]) stroke(q.c + a * h * 0.8, y + b * h, q.c + c * h * 0.8, y + d * h, 0.0095, core);
  }
  if (rarity > 1)
    // a vein of light from the guard to the first rune, and between them
    for (let i = 0; i <= m.runes; i++) {
      const st = 1.15 / (m.runes - 1),
        y0 = i ? 0.5 + (i - 1) * st + 0.085 : 0.16,
        y1 = i < m.runes ? 0.5 + i * st - 0.085 : 1.86;
      if (y1 - y0 > 0.01) stroke(section(y0).c, y0, section(y1).c, y1, rarity > 2 ? 0.007 : 0.0045, fire);
    }
  S.add(mesh.grip).add(mesh['guard' + base]);
  if (rarity === 1) S.add(mesh.fine);
  if (rarity === 2) S.add(mesh.wings);
  if (rarity === 3) S.add(mesh.crown);
  const gy = base === 0 ? 0.02 : 0;
  G.gem(0, gy, 0, 0.05 + rarity * 0.006, 0.06 + rarity * 0.008, base === 0 ? 0.11 : 0.12, fire, core);
  if (rarity > 0) G.gem(0, base === 1 ? -0.75 : -0.725, 0, 0.028, 0.034, base === 1 ? 0.03 : 0.075, fire, core);
  if (rarity === 3) {
    // splinters of the blade that never quite settled back into it
    for (let i = 0; i < 9; i++) {
      const y = 0.62 + i * 0.165,
        s = i % 2 ? 1 : -1,
        [l, r] = shape.at(y),
        x = (s < 0 ? l : r) + s * (0.085 + 0.03 * sin(i * 2.3));
      G.gem(x, y, 0.03 * sin(i * 1.7), 0.017, 0.06 - 0.012 * abs(sin(i)), 0.017, fire, core);
    }
    // a broken halo behind the guard
    const R = 0.34,
      N = 26;
    for (let i = 0; i < N; i++) {
      if (i % 13 > 10) continue;
      const a = (i / N) * TAU + PI / 2 + 0.36,
        b = a + TAU / N,
        A = (t, d, z) => [Math.cos(t) * (R + d), 0.12 + sin(t) * (R + d), z];
      G.quad(A(b, -0.007, 0.0), A(a, -0.007, 0.0), A(b, 0.007, 0.0), A(a, 0.007, 0.0), fire, core);
      G.quad(A(a, -0.007, 0.0), A(b, -0.007, 0.0), A(a, 0.007, 0.0), A(b, 0.007, 0.0), fire, core);
    }
  }
  O.quad([-0.04, -0.75, 0], [0.04, -0.75, 0], [-0.04, 0, 0], [0.04, 0, 0], fire, fire);
  O.quad([-0.33, -0.06, 0], [0.33, -0.06, 0], [-0.33, 0.1, 0], [0.33, 0.1, 0], fire, fire);
  return (swords[key] = { s: S.build(), g: G.build(), o: O.build() });
}
