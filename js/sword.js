// The greatswords. Blades are forged here from a few cross-sections, so every facet stays crisp; guards and grips are sculpted.
import { T, clamp, lerp } from './gfx.js';
import { unpack } from './mesh.js';
import mesh from './mesh/sword.js';

/* ---------- greatsword: blade along +Y, edge along X ---------- */
// what smoulders in the fuller and along the edge, by rarity: nothing much, then the arena's crimson, and for a mythic the sea at daybreak
export const EDGE = [0x6a4a44, 0xa0202a, 0xb8261f, 0x3ff5c0];
// and what it leaves in the air: further from red, which on the battlefield means an enemy's blow is coming
export const FLAME = [0x7d4a62, 0x8c1f52, 0x981f56, 0x3ff5c0];
const GEM = [0x5a5450, 0x6cc4ff, 0xffd566, 0x3ff5c0];
const { sin, abs, max, min, PI } = Math;

// what the smith had to work with, by rarity: [near the guard, near the tip]
const METAL = [
  { bevel: [0x7a726c, 0xaaa198], trim: [0x4f4540, 0x6e625a], body: [0x5a4a42, 0x7a675a], fuller: 0x3a2f2a },
  { bevel: [0x8a868c, 0xd6d1d2], trim: [0x6f5c3c, 0xa3885a], body: [0x56535a, 0x8d878c], fuller: 0x322f36 },
  { bevel: [0x96909a, 0xe4dadd], trim: [0x8f7348, 0xc9a566], body: [0x4a464f, 0x857d86], fuller: 0x26222b },
  { bevel: [0x59646a, 0xa9c4c2], trim: [0x2a5a58, 0x4aa89a], body: [0x1b1c24, 0x40444e], fuller: 0x0c1c1e },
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
  // Thorned Flamberge: three pairs of thorns above the guard, and then one long flame
  (() => {
    const rows = [
      [0.0, 0.07],
      [0.18, 0.078],
      [0.28, 0.115],
      [0.36, 0.165],
      [0.37, 0.088],
      [0.44, 0.095],
      [0.54, 0.15],
      [0.64, 0.255],
      [0.655, 0.105],
      [0.76, 0.11],
      [0.86, 0.15],
      [0.94, 0.2],
      [0.96, 0.125],
    ].map(([y, w]) => [y, -w, w]);
    for (let y = 1.04; y < 2.2; y += 0.0775) {
      const k = clamp((2.28 - y) / 0.62, 0, 1) ** 0.75,
        w = 0.122 * k,
        c = 0.036 * k * sin(((y - 1.0) / 0.34) * 2 * PI);
      rows.push([y, c - w, c + w]);
    }
    rows.push([2.28, -0.003, 0.003]);
    return table(rows, () => 0);
  })(),
];
class Forge {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.m = [];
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
    this.m.push(0, 0, 1, 0, 0, 1, 0, 0, 1); // all of it shines
  }
  // a b along the bottom, c d above them; colour c0 at the bottom, c1 at the top
  quad(a, b, c, d, c0, c1) {
    this.four(a, b, c, d, c0, c0, c1, c1);
  }
  four(a, b, c, d, ca, cb, cc, cd) {
    this.tri(a, b, d, ca, cb, cd);
    this.tri(a, d, c, ca, cd, cc);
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
  add(o) {
    const g = unpack(o),
      P = g.attributes.position.array,
      N = g.attributes.normal.array,
      C = g.attributes.color.array,
      K = g.attributes.mark.array;
    for (const i of g.index.array)
      for (let a = 0; a < 3; a++) {
        this.p.push(P[i * 3 + a]);
        this.n.push(N[i * 3 + a]);
        this.c.push(C[i * 3 + a]);
        this.m.push(K[i * 3 + a] / 255);
      }
    return this;
  }
  build() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    g.setAttribute('mark', new T.Float32BufferAttribute(this.m, 3));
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
    flip = ([x, y, z]) => [x, y, -z],
    // heat: none by the guard, uneven along the blade, and gone again before the point
    heat = (y) => (rarity ? clamp((y - 0.35) / 0.8, 0, 1) * clamp((top - 0.2 - y) / 0.5, 0, 1) * (0.55 + 0.45 * sin(y * 9.7 + base) * sin(y * 4.3 + 1)) : 0),
    // the edge has taken a little of it, as steel does near a fire
    hot = (c, y, k) => c.lerp(col(EDGE[rarity]), k * (rarity ? clamp((y - 0.5) / 1, 0, 1) : 0)),
    cold = col(m.fuller).multiplyScalar(0.35);
  for (let i = 1; i < shape.cuts.length; i++) {
    const y0 = shape.cuts[i - 1],
      y1 = shape.cuts[i],
      A = section(y0),
      B = section(y1);
    cols.forEach((n, j) => {
      const c0 = shade(n, y0, j),
        c1 = shade(n, y1, j),
        k = n === 'bevel' ? 0.42 : 0,
        [a, b, c, d] = j ? [c0, hot(c0.clone(), y0, k), c1, hot(c1.clone(), y1, k)] : [hot(c0.clone(), y0, k), c0, hot(c1.clone(), y1, k), c1];
      S.four(A.pts[j], A.pts[j + 1], B.pts[j], B.pts[j + 1], a, b, c, d);
      S.four(flip(A.pts[j + 1]), flip(A.pts[j]), flip(B.pts[j + 1]), flip(B.pts[j]), b, a, d, c);
    });
    // embers deep in the fuller, dying away towards its lips
    if (rarity && A.f + B.f > 0.02) {
      const lip = (q, y, s) => [q.c + s * q.f * 0.7, y, q.thick - min(0.022, q.f * 0.6) * 0.3 + 0.0012],
        bed = (q, y) => [q.c, y, q.thick - min(0.022, q.f * 0.6) + 0.0012],
        e0 = cold.clone().lerp(fire, 0.62 * heat(y0)),
        e1 = cold.clone().lerp(fire, 0.62 * heat(y1));
      for (const s of [-1, 1]) {
        const P = [lip(A, y0, s), bed(A, y0), lip(B, y1, s), bed(B, y1)],
          Q = [cold, e0, cold, e1],
          go = (p, i) => G.four(...i.map((q) => p[q]), ...i.map((q) => Q[q]));
        go(P, s < 0 ? [0, 1, 2, 3] : [1, 0, 3, 2]);
        go(P.map(flip), s < 0 ? [1, 0, 3, 2] : [0, 1, 2, 3]);
      }
    }
    O.quad([A.l, y0, 0], [A.r, y0, 0], [B.l, y1, 0], [B.r, y1, 0], fire, fire);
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
  if (rarity === 3) {
    // a mythic was broken once: one long crack from guard to tip, and smaller ones that run from it to the edges
    const N = 15,
      P = Array.from({ length: N + 1 }, (_, i) => {
        const y = 0.12 + (i / N) * (top - 0.35),
          q = section(y);
        return [q.c + (i % 2 ? 1 : -1) * (q.r - q.l) * (0.08 + 0.09 * abs(sin(i * 2.7 + base))), y];
      });
    for (let i = 0; i < N; i++) {
      stroke(...P[i], ...P[i + 1], 0.0075 * (1 - (0.5 * i) / N), core);
      const s = i % 2 ? -1 : 1,
        y = P[i][1] + 0.1 + 0.05 * sin(i * 3.1),
        q = section(y),
        x = s < 0 ? q.l + 0.03 : q.r - 0.03;
      stroke(P[i][0], P[i][1], x, y, 0.0045, fire);
    }
  }
  S.add(mesh.grip).add(mesh['guard' + base]);
  if (rarity === 0 && base === 0) S.add(mesh.chains);
  if (rarity === 2) S.add(mesh.thorns);
  if (rarity === 3) S.add(mesh.crown);
  const gem = col(GEM[rarity]);
  G.gem(0, base === 0 ? 0.02 : 0, 0, 0.026 + rarity * 0.005, 0.034 + rarity * 0.007, base === 0 ? 0.085 : 0.075, gem, gem.clone().lerp(col(0xffffff), 0.35));
  if (rarity === 3)
    // splinters of the blade that never quite settled back into it
    for (let i = 0; i < 9; i++) {
      const y = 0.62 + i * 0.165,
        s = i % 2 ? 1 : -1,
        [l, r] = shape.at(y),
        x = (s < 0 ? l : r) + s * (0.085 + 0.03 * sin(i * 2.3));
      G.gem(x, y, 0.03 * sin(i * 1.7), 0.013, 0.05 - 0.012 * abs(sin(i)), 0.013, fire, core);
    }
  O.quad([-0.04, -0.75, 0], [0.04, -0.75, 0], [-0.04, 0, 0], [0.04, 0, 0], fire, fire);
  O.quad([-0.33, -0.06, 0], [0.33, -0.06, 0], [-0.33, 0.1, 0], [0.33, 0.1, 0], fire, fire);
  return (swords[key] = { s: S.build(), g: G.build(), o: O.build() });
}
