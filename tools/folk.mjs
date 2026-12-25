// The three common creatures of light: Lumen Wisp, Choirling, Gilded Votary. Writes js/mesh/folk.js
// Rounded things (faces, curls, armour, hands) are sculpted; thin things (petals, feathers, cloth, rays) are laid out by hand.
import { sculpt, sphere, ell, cap, box, tor, cyl, eval1 } from './sculpt.mjs';
import { RIG, OUTER, INNER } from '../js/mesh/folkrig.js';

const { sin, cos, PI, hypot, abs, min, max, exp } = Math,
  TAU = PI * 2;
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  rgb = (h) => (Array.isArray(h) ? h : [(h >> 16) & 255, (h >> 8) & 255, h & 255].map((v) => lin(v / 255))),
  mix = (a, b, t) => {
    const A = rgb(a),
      B = rgb(b);
    return A.map((v, i) => v + (B[i] - v) * max(0, min(1, t)));
  },
  ss = (a, b, v) => {
    const t = max(0, min(1, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  },
  shade = (c, k) => rgb(c).map((v) => v * k);
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  sub = (a, b) => add(a, b, -1),
  unit = (a) => {
    const l = hypot(...a) || 1;
    return a.map((v) => v / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// slide from one bone to the next along a chain: t from 0 to bones.length - 1
const chain = (bones, t) => {
  t = max(0, min(bones.length - 1, t));
  const i = min(bones.length - 2, t | 0),
    f = t - i;
  return bones.length < 2
    ? [[bones[0], 1]]
    : [
        [bones[i], 1 - f],
        [bones[i + 1], f],
      ];
};

const models = {};

class Raw {
  constructor(line = true) {
    this.line = line;
    this.mesh = { p: [], n: [], c: [], j: [], w: [], i: [] };
  }
  v(p, n, c, bone = 0) {
    const m = this.mesh,
      b = Array.isArray(bone) ? bone : [[bone, 1]];
    m.p.push(...p);
    m.n.push(...unit(n));
    m.c.push(...rgb(c).map((q) => max(0, min(1, q))));
    for (let a = 0; a < 4; a++) {
      m.j.push(b[a]?.[0] ?? 0);
      m.w.push(b[a]?.[1] ?? 0);
    }
    return m.p.length / 3 - 1;
  }
  // winding follows the normals; triangles with no area are dropped
  t(a, b, c) {
    const { p, n, i } = this.mesh,
      P = (q) => p.slice(q * 3, q * 3 + 3),
      f = cross(sub(P(b), P(a)), sub(P(c), P(a)));
    if (hypot(...f) < 1e-7) return;
    const s = [a, b, c].reduce((t, q) => t + dot(f, n.slice(q * 3, q * 3 + 3)), 0);
    i.push(a, ...(s >= 0 ? [b, c] : [c, b]));
  }
  // A thin leaf: P(u, v) with u 0..1 from root to tip and v -1..1 across. The front faces dP/dv x dP/du, or away from it with flip.
  leaf({ n = 5, m = 2, back = 2, P, th = 0.02, gap = 0.008, front, rear = front, bone = 0, flip = 1 }) {
    const E = 1e-3,
      N = (u, v) => {
        const uu = min(0.96, max(0.04, u)),
          dv = sub(P(uu, v + E), P(uu, v - E)),
          du = sub(P(uu + E, v), P(uu - E, v));
        return [unit(cross(dv, du)).map((q) => q * flip), unit(dv), unit(du)];
      };
    for (const [cols, side, col] of [
      [m, 1, front],
      [back, -1, rear],
    ]) {
      if (!cols) continue;
      const g = [];
      for (let i = 0; i <= n; i++)
        for (let j = 0; j <= cols; j++) {
          const u = i / n,
            v = (j / cols) * 2 - 1,
            [nn, dv, du] = N(u, v),
            p = add(P(u, v), nn, side > 0 ? th * (1 - v * v) * (1 - u ** 4) : -gap);
          let q = nn.map((k) => k * side);
          if (abs(v) === 1) q = add(q, dv, 0.85 * v);
          if (i === n) q = add(q, du, 1);
          g.push(this.v(p, q, col(u, v), typeof bone === 'function' ? bone(u, v) : bone));
        }
      for (let i = 0; i < n; i++)
        for (let j = 0; j < cols; j++) {
          const a = i * (cols + 1) + j,
            b = a + cols + 1;
          this.t(g[a], g[a + 1], g[b + 1]);
          this.t(g[a], g[b + 1], g[b]);
        }
    }
    return this;
  }
  // Cloth hung round the Y axis: P(t, a), t 0 at the top. inside: colour of a plain lining, so it is hollow
  drape({ seg = 24, rows = 4, P, col, bone = 0, inside }) {
    const E = 1e-3,
      put = (t, a, s, c) => {
        const tt = min(0.98, max(0.02, t));
        let q = unit(cross(sub(P(tt, a + E), P(tt, a - E)), sub(P(tt + E, a), P(tt - E, a)))).map((k) => -k);
        const p = P(t, a);
        if (dot(q, [sin(a), 0, cos(a)]) < 0) q = q.map((k) => -k);
        return this.v(
          s < 0 ? p.map((k, i) => (i === 1 ? k + 0.02 : k * 0.86 + P(t, a + PI)[i] * 0.14)) : p,
          q.map((k) => k * s),
          c,
          typeof bone === 'function' ? bone(t, a) : bone,
        );
      };
    const grid = (R, s, c) => {
      const g = [];
      for (const t of R) for (let k = 0; k <= seg; k++) g.push(put(t, (k / seg) * TAU, s, c(t, (k / seg) * TAU)));
      for (let i = 0; i < R.length - 1; i++)
        for (let k = 0; k < seg; k++) {
          const a = i * (seg + 1) + k,
            b = a + seg + 1;
          this.t(g[a], g[a + 1], g[b + 1]);
          this.t(g[a], g[b + 1], g[b]);
        }
    };
    grid(Array.isArray(rows) ? rows : Array.from({ length: rows + 1 }, (_, i) => i / rows), 1, col);
    if (inside !== undefined) grid([0.55, 1], -1, () => inside);
    return this;
  }
  // a ray with a diamond section from A to B, w wide across `side`, d deep
  ray(A, B, w, d, side, c0, c1, bone = 0, belly = 0.25) {
    const ax = unit(sub(B, A)),
      s = unit(
        sub(
          side,
          ax.map((q) => q * dot(side, ax)),
        ),
      ),
      f = cross(ax, s),
      mid = add(A, sub(B, A), belly),
      dirs = [s.map((q) => q * w), f.map((q) => q * d), s.map((q) => -q * w), f.map((q) => -q * d)],
      M = dirs.map((q) => this.v(add(mid, q), q, mix(c0, c1, belly), bone)),
      a = this.v(
        A,
        ax.map((q) => -q),
        c0,
        bone,
      ),
      b = this.v(B, ax, c1, bone);
    for (let i = 0; i < 4; i++) {
      this.t(M[i], M[(i + 1) % 4], b);
      this.t(M[(i + 1) % 4], M[i], a);
    }
    return this;
  }
  // tube along points, k-sided, radius per point
  tube(pts, rad, k, col, bone = 0, close = false) {
    const g = [];
    pts.forEach((p, i) => {
      const n = pts.length,
        d = unit(sub(pts[close ? (i + 1) % n : min(n - 1, i + 1)], pts[close ? (i + n - 1) % n : max(0, i - 1)])),
        s = unit(cross(d, abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])),
        f = cross(d, s),
        r = Array.isArray(rad) ? rad[i] : rad;
      for (let j = 0; j <= k; j++) {
        const a = (j / k) * TAU,
          q = add(
            s.map((v) => v * cos(a)),
            f,
            sin(a),
          );
        g.push(this.v(add(p, q, r), q, typeof col === 'function' ? col(i / (n - 1), q) : col, typeof bone === 'function' ? bone(i / (n - 1)) : bone));
      }
    });
    const n = pts.length;
    for (let i = 0; i < (close ? n : n - 1); i++)
      for (let j = 0; j < k; j++) {
        const a = i * (k + 1) + j,
          b = ((i + 1) % n) * (k + 1) + j;
        this.t(g[a], g[a + 1], g[b + 1]);
        this.t(g[a], g[b + 1], g[b]);
      }
    return this;
  }
  // a painted line lying on a sculpted surface, seen from the front. pts: [x, y, half width]
  paint(prims, pts, col, bone = 0, from = 1, lift = 0.004) {
    const D = (x, y, z) => eval1(prims, x, y, z),
      hit = (x, y) => {
        let z = from;
        for (let i = 0; i < 90; i++) {
          const d = D(x, y, z);
          if (d < 0.0004) break;
          z -= d * 0.7;
        }
        if (z < 0) throw new Error(`nothing to paint on at ${x}, ${y}`);
        return [x, y, z];
      };
    const g = [];
    pts.forEach(([x, y, w], i) => {
      const a = pts[max(0, i - 1)],
        b = pts[min(pts.length - 1, i + 1)],
        l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
        nx = -(b[1] - a[1]) / l,
        ny = (b[0] - a[0]) / l;
      for (const s of [-1, 1]) {
        const p = hit(x + nx * w * s, y + ny * w * s),
          e = 0.004,
          n = unit([
            D(p[0] + e, p[1], p[2]) - D(p[0] - e, p[1], p[2]),
            D(p[0], p[1] + e, p[2]) - D(p[0], p[1] - e, p[2]),
            D(p[0], p[1], p[2] + e) - D(p[0], p[1], p[2] - e),
          ]);
        g.push(this.v(add(p, n, lift), n, col, bone));
      }
    });
    for (let i = 0; i < pts.length - 1; i++) {
      this.t(g[i * 2], g[i * 2 + 1], g[i * 2 + 3]);
      this.t(g[i * 2], g[i * 2 + 3], g[i * 2 + 2]);
    }
    return this;
  }
}

const IVORY = 0xfff6ec,
  PORC = [0xe6cfd8, 0xffffff],
  GOLD = [0xb9761f, 0xffdf86],
  CORAL = 0xf0806c,
  ROSE = 0xd9485a,
  WINE = 0x7a1f3c,
  INK = 0x4a1626;

// The face they all wear. Centre (0, y, z), s = 1 is about 0.4 wide
function visage(y, z, s, bone, extra = []) {
  const at = (a, b, c) => [a * s, y + b * s, z + c * s],
    blush = (x, Y, Z) => {
      const d = hypot(abs(x) / s - 0.1, (Y - y) / s + 0.065),
        k = exp(-(d * d) / 0.0028) * (Z > z ? 1 : 0);
      return [1, 1 - 0.38 * k, 1 - 0.34 * k];
    },
    o = (q) => ({ color: PORC, bone, tint: blush, ...q });
  return [
    ell(0.19 * s, 0.235 * s, 0.165 * s, o({ p: at(0, 0.01, 0) })),
    ell(0.095 * s, 0.08 * s, 0.08 * s, o({ p: at(0, -0.15, 0.06), k: 0.06 * s })), // chin
    ell(0.07 * s, 0.055 * s, 0.05 * s, o({ p: at(0.085, -0.06, 0.1), k: 0.05 * s, mirror: true })), // cheeks
    cap(at(0.03, 0.055, 0.155), at(0.13, 0.062, 0.105), 0.014 * s, 0.01 * s, o({ k: 0.04 * s, mirror: true })), // brow
    ell(0.042 * s, 0.026 * s, 0.03 * s, o({ p: at(0.078, 0.005, 0.128), sub: true, k: 0.035 * s, mirror: true })), // sockets
    ell(0.036 * s, 0.02 * s, 0.02 * s, o({ p: at(0.078, 0, 0.122), k: 0.012 * s, mirror: true })), // closed lids
    cap(at(0, 0.05, 0.158), at(0, -0.045, 0.196), 0.011 * s, 0.019 * s, o({ k: 0.022 * s })), // nose
    ...extra,
  ];
}
// closed eyes, curving down like someone smiling in their sleep
const lids = (raw, prims, y, s, bone, sides = [-1, 1], ink = INK) => {
  for (const q of sides)
    raw.paint(
      prims,
      [-1, -0.45, 0.1, 0.6, 1].map((t) => [
        q * (0.08 + t * 0.045) * s,
        y + (-0.008 - 0.016 * (1 - t * t) + (t > 0.9 ? 0.006 : 0)) * s,
        (t === -1 ? 0.002 : 0.0085) * s,
      ]),
      ink,
      bone,
    );
};

/* ---------- Lumen Wisp: a bud that should not be looking back ---------- */
{
  const R = new Raw(),
    fine = new Raw(false);
  // profile of a petal: how far out and how high it is at u
  const outR = (u) => 0.08 + 0.29 * sin(min(1, u * 1.06) * PI) ** 0.75 * (1 - 0.32 * u) + 0.03 * u,
    outY = (u) => -0.3 + 0.86 * u ** 0.92;
  OUTER.forEach((a, i) =>
    R.leaf({
      n: 6,
      m: 4,
      back: 2,
      th: 0.03,
      P: (u, v) => {
        const w = 0.72 * sin(PI * min(1, 0.1 + u * 0.9)) ** 0.62 * (1 - 0.15 * u),
          r = outR(u) - 0.045 * v * v * sin(u * PI) + (v > 0 ? 0.03 : -0.01) * abs(v),
          b = a + v * w + 0.55 * u * u; // the tips twist round each other like a flame
        return [sin(b) * r, outY(u) + (i % 2 ? 0.05 : 0) * u - 0.05 * v * v * u, cos(b) * r];
      },
      front: (u, v) => {
        const c = mix(mix(0xe6a596, IVORY, u * 2.6), CORAL, ss(0.66, 1, u + 0.1 * abs(v)));
        return abs(v) < 0.1 && u < 0.7 ? mix(c, 0xffd27a, 0.55) : c;
      },
      rear: (u) => mix(0xff8a3c, 0xc22b48, u * 1.3),
      bone: i + 1,
    }),
  );
  INNER.forEach((a, i) =>
    fine.leaf({
      n: 3,
      m: 2,
      back: 2,
      th: 0.02,
      P: (u, v) => {
        const r = 0.07 + 0.21 * sin(min(1, u * 1.02) * PI * 0.92) ** 0.8,
          b = a + v * 0.62 * sin(PI * (0.14 + u * 0.86)) + 0.3 * u;
        return [sin(b) * r, -0.24 + 0.6 * u, cos(b) * r];
      },
      front: (u) => mix(0xc22b48, 0xff9a86, u),
      rear: (u) => mix(0xffa040, 0xa81c40, u),
      bone: i + 6,
    }),
  );
  // teeth, or lashes, round the eye
  const tilt = 0.62;
  for (let k = 0; k < 11; k++) {
    const a = ((k + 0.5) / 11) * TAU,
      f = (r, z) => [sin(a) * r, 0.03 + cos(a) * r * cos(tilt) + z * sin(tilt), 0.02 + z * cos(tilt) - cos(a) * r * sin(tilt)],
      L = k % 2 ? 0.085 : 0.125;
    fine.ray(
      f(0.165, 0.07),
      f(0.17 + L * 0.35, 0.09 + L),
      0.022,
      0.012,
      f(1, 0).map((v, i) => [cos(a), -sin(a) * cos(tilt), sin(a) * sin(tilt)][i]),
      0xff9a6a,
      0xffffff,
      10,
      0.1,
    );
  }
  // a thin gold hoop, slightly bent, and the curl it hangs by
  R.tube(
    Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * TAU;
      return [sin(a) * 0.47, 0.02 + 0.035 * sin(a * 2), cos(a) * 0.47];
    }),
    0.02,
    3,
    (u, q) => mix(...GOLD, 0.5 + q[1]),
    11,
    true,
  );
  R.tube(
    [
      [0, -0.26, 0],
      [0, -0.35, 0],
      [0, -0.44, -0.03],
      [0.02, -0.53, -0.09],
      [0.03, -0.6, -0.2],
    ],
    [0.1, 0.075, 0.045, 0.026, 0.002],
    5,
    (u) => mix(0xffd27a, ROSE, u * 1.2),
    (u) => chain([0, 12, 13], u * 2.4),
  );
  models.wisp = [R, fine];
}

/* ---------- Choirling: somebody's idea of a child ---------- */
{
  const Y = 0.68,
    Z = 0.05,
    mask = visage(Y, Z, 1.12, 2, [
      ell(0.19, 0.24, 0.14, { p: [0, Y, Z - 0.02], sub: true }), // hollow behind
      box(0.6, 0.7, 0.4, 0.01, { p: [0, Y, Z - 0.185], sub: true }),
      ell(0.03, 0.036, 0.09, { p: [0, Y - 0.125, Z + 0.19], sub: true, k: 0.008 }), // singing
      // the piece that fell out
      box(0.1, 0.085, 0.3, 0.004, { p: [-0.095, Y + 0.02, Z + 0.16], r: [0, 0, 0.5], sub: true }),
      box(0.07, 0.13, 0.3, 0.004, { p: [-0.135, Y + 0.075, Z + 0.12], r: [0, 0, -0.35], sub: true }),
      box(0.035, 0.075, 0.3, 0.003, { p: [-0.075, Y - 0.045, Z + 0.16], r: [0, 0, 0.25], sub: true }),
    ]),
    D = new Raw(false),
    M = visage(Y, Z, 1.12, 2);
  lids(D, mask, Y, 1.12, 2, [1]);
  D.paint(
    M,
    [
      [-0.04, Y + 0.07, 0.004],
      [-0.02, Y + 0.115, 0.006],
      [-0.025, Y + 0.15, 0.004],
      [0.01, Y + 0.19, 0.001],
    ],
    0x8a3a2a,
    2,
  );
  D.paint(
    M,
    [
      [-0.07, Y - 0.08, 0.005],
      [-0.082, Y - 0.115, 0.005],
      [-0.06, Y - 0.15, 0.001],
    ],
    0x8a3a2a,
    2,
  );
  D.paint(
    M,
    [
      [0.088, Y - 0.032, 0.007],
      [0.092, Y - 0.08, 0.007],
      [0.084, Y - 0.13, 0.002],
    ],
    0xe09a28,
    2,
  );
  // curls
  const HAIR = [0xd8902a, 0xffe79a];
  const curl = (x, y, z, r, o = {}) =>
      sphere(r, {
        p: [x, y, z],
        color: HAIR,
        k: 0.014,
        bone: 1,
        disp: (a, b, c) => 0.012 * sin(Math.atan2(b, a) + hypot(a, b) * 75 + c * 30),
        ...o,
      }),
    hair = [
      ell(0.21, 0.215, 0.2, { p: [0, Y + 0.05, Z - 0.1], color: HAIR, bone: 1 }),
      ell(0.2, 0.26, 0.2, { p: [0, Y - 0.03, Z + 0.09], sub: true, k: 0.01 }),
      ...[
        [0.0, 0.265, 0.09, 0.075],
        [0.115, 0.235, 0.075, 0.08],
        [-0.115, 0.24, 0.06, 0.082],
        [0.2, 0.13, 0.03, 0.078],
        [-0.2, 0.13, 0.03, 0.078],
        [0.225, 0.0, 0.005, 0.07],
        [-0.225, 0.0, 0.005, 0.07],
        [0.205, -0.125, -0.03, 0.062],
        [-0.205, -0.125, -0.03, 0.062],
        [0.09, 0.27, -0.09, 0.1],
        [-0.09, 0.265, -0.11, 0.1],
        [0.0, 0.17, -0.27, 0.1],
        [0.16, 0.1, -0.2, 0.1],
        [-0.16, 0.1, -0.2, 0.1],
        [0.09, -0.06, -0.25, 0.09],
        [-0.09, -0.06, -0.25, 0.09],
      ].map(([x, y, z, r]) => curl(x, Y + y, Z + z, r)),
    ];
  // body: a small gown, two sleeves, too many fingers
  const gown = { color: [0xf3a38e, 0xfff2e4], k: 0.05 },
    body = [
      cap([0, 0.4, 0], [0, 0.12, 0], 0.115, 0.165, { ...gown, color: [0xfff2e4, 0xf7bfae], bone: 0 }),
      cap([0.13, 0.36, 0], [0.2, 0.25, 0.1], 0.058, 0.068, { ...gown, bone: 0, mirror: true, color: [0xfff2e4, 0xf7c4b2] }),
      cap([0.2, 0.25, 0.1], [0.165, 0.22, 0.24], 0.062, 0.078, { ...gown, k: 0.03, bone: 5, mirror: true, color: [0xf4b09a, 0xe8705c] }),
    ],
    hands = [];
  hands.push(ell(0.036, 0.03, 0.045, { p: [0.135, 0.165, 0.32], color: PORC, bone: 5, mirror: true }));
  for (let i = 0; i < 4; i++)
    hands.push(
      cap([0.15 - i * 0.004, 0.15 + i * 0.018, 0.33], [0.075 - (i % 2) * 0.02, 0.165 + i * 0.026, 0.385 - i * 0.005], 0.012, 0.007, {
        color: PORC,
        bone: 5,
        mirror: true,
        k: 0.008,
      }),
    );
  // ruff, robe and the nothing under it
  const C = new Raw();
  for (const s of [1, -1])
    C.drape({
      seg: 26,
      rows: 1,
      P: (t, a) => {
        const r = 0.08 + 0.145 * t;
        return [sin(a) * r, 0.455 - 0.03 * t + 0.034 * t * cos(a * 13) - (s < 0 ? 0.008 : 0), cos(a) * r];
      },
      col: (t, a) => (s > 0 ? mix(0xd9a0a0, 0xffffff, t * (0.8 + 0.4 * cos(a * 13))) : 0xe6b0a0),
      bone: 0,
    });
  const hem = (a) => 0.24 * abs(sin(a * 3.5 + 0.5)) ** 1.5 + 0.08 * sin(a * 2 + 1);
  C.drape({
    seg: 28,
    rows: 4,
    inside: 0x3a0f22,
    P: (t, a) => {
      const L = 0.5 + hem(a),
        y = 0.19 - t * L,
        f = 1 + 0.13 * t * sin(a * 7 + 1),
        r = (0.16 + 0.17 * sin(min(1, t * 1.15) * PI * 0.62) - 0.1 * t * t * t) * f;
      return [sin(a) * r, y, cos(a) * r - 0.1 * t * t];
    },
    col: (t, a) => mix(shade(mix(0xf6a990, 0xe8604f, t * 1.5), 0.86 + 0.16 * sin(a * 7 + 1)), WINE, ss(0.5, 0.95, t)),
    bone: (t) => chain([0, 3, 4], 0.15 + t * 2.1),
  });
  // the songbook. Nothing in it is a note
  const page = (s) => ({
    n: 2,
    m: 2,
    back: 2,
    th: 0,
    P: (u, v) => {
      const x = s * (0.004 + u * 0.19);
      return [x, 0.2 + v * 0.115 * cos(0.95) + 0.035 * sin(u * PI) * 0.8 + u * 0.03, 0.36 - v * 0.115 * sin(0.95) + 0.012 * sin(u * PI)];
    },
    front: (u, v) => mix(0xe9c9a0, 0xffffff, u * 1.8 + 0.1),
    rear: () => WINE,
    flip: s > 0 ? -1 : 1,
    bone: 5,
  });
  for (const s of [1, -1]) {
    const q = page(s);
    C.leaf({ ...q, gap: 0.02 });
    for (let i = 0; i < 3; i++) {
      const v = 0.55 - i * 0.5,
        pt = (u, w) => add(q.P(u, w), [0, 0.006, 0.006]),
        a = [pt(0.25, v + 0.1), pt(0.85, v + 0.1), pt(i === 1 ? 0.6 : 0.85, v - 0.1), pt(0.25, v - 0.1)].map((p) =>
          D.v(p, [0, 0.8, 0.6], 0xb02a3e, 5),
        );
      D.t(a[0], a[1], a[2]);
      D.t(a[0], a[2], a[3]);
    }
  }
  // wings, laid out flat then leaned back
  const W = new Raw();
  for (const s of [1, -1]) {
    const B = s > 0 ? [6, 7, 8] : [9, 10, 11],
      lean = 0.42,
      out = (x, y, z) => [s * (0.09 + x), 0.36 + y * cos(lean) + z * sin(lean), -0.15 - y * sin(lean) * 0.75 + z * cos(lean) - x * 0.14],
      edge = (t) => [0.62 * t, 0.44 * sin(min(1, t * 1.05) * PI * 0.62)], // the arm of the wing
      plume = (t, ang, len, w, z, front, n, lag) => {
        const [x0, y0] = edge(t),
          d = [cos(ang), sin(ang)];
        W.leaf({
          n,
          m: 2,
          back: 1,
          th: 0.016,
          flip: -s,
          P: (u, v) => {
            const k = w * sin(PI * (0.16 + 0.84 * u) ** 1.35) ** 0.6 * (u >= 1 ? 0 : 1),
              bend = -0.16 * len * u * u,
              l = len * (u - 0.05 * (1 - abs(v)) * 0);
            return out(x0 + d[0] * l + d[1] * bend * -1 * 0 - d[1] * v * k, y0 + d[1] * l + bend + d[0] * v * k, z - 0.05 * len * u * u);
          },
          front,
          bone: (u) => chain(B, t * 1.7 + u * lag),
        });
      },
      N = 6;
    for (let i = 0; i < N; i++) {
      const q = i / (N - 1);
      plume(
        1 - q * 0.42,
        0.62 - q * 1.45,
        0.6 - 0.12 * q - 0.1 * (1 - q) ** 3,
        0.07,
        -0.02 - i * 0.012,
        (u, v) => mix(mix(0xe8c4be, IVORY, u * 2.2), i % 2 ? CORAL : 0xe5647a, ss(0.6, 1, u)),
        4,
        0.5,
      );
    }
    for (let i = 0; i < 4; i++) {
      const q = i / 3;
      plume(
        0.55 - q * 0.42,
        -0.98 - q * 0.42,
        0.36 - 0.07 * q,
        0.072,
        -0.095 - i * 0.01,
        (u) => mix(mix(0xe0b4b0, IVORY, u * 2), 0xf6b06a, ss(0.6, 1, u)),
        3,
        0.35,
      );
    }
    for (let i = 0; i < 6; i++) {
      const q = i / 5;
      plume(
        1 - q * 0.86,
        0.35 - q * 1.35,
        0.25 - 0.03 * q,
        0.062,
        0.03 - i * 0.004,
        (u, v) => mix(mix(0xf0d2c0, 0xffffff, u * 2), 0xf2b544, v === 0 ? 0.35 : ss(0.72, 1, u)),
        3,
        0.15,
      );
    }
    W.tube(
      [0, 0.3, 0.65, 1].map((t) => out(...edge(t), 0.035)),
      [0.05, 0.05, 0.042, 0.018],
      5,
      (u, q) => mix(0xf0d2c0, 0xffffff, 0.6 + q[1]),
      (u) => chain(B, u * 1.7),
    );
  }
  models.choir = [
    {
      cell: 0.0075,
      tris: 640,
      span: 0.45,
      center: [0, Y, Z + 0.08],
      prims: mask,
      ao: 0.3,
      line: false,
      keep: (p, n) => p[0] * n[0] + (p[1] - Y) * n[1] + (p[2] - Z) * n[2] > -0.02,
    },
    D,
    {
      cell: 0.012,
      tris: 560,
      span: 0.55,
      center: [0, Y, 0],
      prims: hair,
      ao: 0.6,
      keep: (p, n) => !(p[2] > -0.12 && p[2] < 0.15 && hypot(p[0], p[1] - Y) < 0.17),
    },
    { cell: 0.014, tris: 170, span: 0.55, center: [0, 0.25, 0.1], prims: body, ao: 0.5 },
    { cell: 0.0065, tris: 130, span: 0.3, center: [0, 0.18, 0.34], prims: hands, ao: 0.3, line: false },
    C,
    W,
  ];
}

/* ---------- Gilded Votary: carries the light for others, and has grown hands to do it ---------- */
{
  const Y = 1.98,
    Z = 0.05,
    face = visage(Y, Z, 1.02, 2),
    D = new Raw(false);
  lids(D, face, Y, 1.02, 2);
  for (const q of [-1, 1])
    D.paint(
      face,
      [
        [q * 0.08, Y - 0.03, 0.009],
        [q * 0.084, Y - 0.09, 0.009],
        [q * 0.074, Y - 0.16, 0.007],
        [q * 0.05, Y - 0.215, 0.002],
      ],
      0xd98a1c,
      2,
    );
  D.paint(
    face,
    [
      [-0.036, Y - 0.118, 0.001],
      [-0.012, Y - 0.114, 0.0085],
      [0.012, Y - 0.114, 0.0085],
      [0.036, Y - 0.118, 0.001],
    ],
    0xc8394e,
    2,
  );
  const gilt = (o) => ({ color: GOLD, ...o }),
    // cowl
    cowl = [
      ell(0.235, 0.275, 0.225, gilt({ p: [0, Y + 0.02, Z - 0.055], bone: 2, disp: (x, y, z) => 0.008 * sin(x * 46) })),
      cap([0, Y - 0.2, -0.02], [0, Y - 0.34, -0.02], 0.15, 0.19, gilt({ k: 0.08, bone: 1 })),
      ell(0.185, 0.24, 0.3, { p: [0, Y - 0.01, Z + 0.17], sub: true, k: 0.012 }),
    ],
    // breastplate with ribs showing through
    chest = [
      ell(0.27, 0.25, 0.19, { p: [0, 1.5, 0], color: [0x8a1a3a, 0xd8404e], bone: 1 }),
      cap([0, 1.36, 0], [0, 1.08, 0], 0.19, 0.2, { color: [0xc23048, 0x8a1a3a], k: 0.1, bone: 0 }),
      ell(0.2, 0.05, 0.1, { p: [0, 1.63, 0.1], color: GOLD, k: 0.05, bone: 1 }),
      tor(0.205, 0.045, { p: [0, 1.1, 0], color: GOLD, bone: 0 }),
    ];
  // layered pauldrons
  const plate = (i) => {
      const a = [0.3, 0.285, 0.25][i];
      return [
        ell(a * 0.82, a * 0.62, a * 0.95, {
          p: [0.4 + i * 0.09, 1.67 - i * 0.12, 0],
          r: [0, 0, -0.42 - i * 0.22],
          color: i === 1 ? [0x9a1f3e, 0xe0485a] : GOLD,
          bone: [6, 3],
          mirror: true,
          disp: (x, y, z) => (y < -0.005 ? -0.5 * (-y - 0.005) : 0) + (i ? 0 : 0.012 * max(0, cos(Math.atan2(z, x) * 7))),
        }),
        box(1.6, 0.3, 1, 0.01, { p: [0.4 + i * 0.09, 1.67 - i * 0.12 - 0.185, 0], r: [0, 0, -0.42 - i * 0.22], sub: true, mirror: true }),
      ];
    },
    sleeve = { color: [0xfff0e6, 0xe8a59a], k: 0.03 },
    arms = [
      // spear arm, bent (its side is -x)
      cap([-0.42, 1.56, 0], [-0.6, 1.3, 0.04], 0.09, 0.085, { ...sleeve, bone: 3 }),
      cap([-0.6, 1.3, 0.04], [-0.59, 1.27, 0.3], 0.08, 0.115, { ...sleeve, color: [0xe8a59a, 0xc84a58], bone: 4 }),
      // the other one, palm up, asking
      cap([0.42, 1.56, 0], [0.58, 1.28, 0.06], 0.09, 0.085, { ...sleeve, bone: 6 }),
      cap([0.58, 1.28, 0.06], [0.5, 1.24, 0.3], 0.08, 0.115, { ...sleeve, color: [0xe8a59a, 0xc84a58], bone: 6 }),
    ],
    skin = { color: PORC, k: 0.012 },
    fists = [
      ell(0.05, 0.058, 0.06, { p: [-0.58, 1.27, 0.42], color: PORC, bone: 4 }),
      cap([-0.59, 1.27, 0.34], [-0.58, 1.27, 0.42], 0.035, 0.045, { ...skin, bone: 4 }),
    ];
  for (let i = 0; i < 4; i++)
    fists.push(cap([-0.545, 1.3 - i * 0.024, 0.45], [-0.6, 1.3 - i * 0.024, 0.468], 0.015, 0.012, { ...skin, k: 0.004, bone: 4 }));
  fists.push(ell(0.05, 0.022, 0.06, { p: [0.49, 1.25, 0.43], color: PORC, bone: 6 }));
  for (let i = 0; i < 5; i++)
    fists.push(
      cap([0.49 + (i - 2) * 0.02, 1.25, 0.46], [0.485 + (i - 2) * 0.036, 1.275 + (i === 2 ? 0.02 : 0), 0.58 - abs(i - 2) * 0.022], 0.013, 0.008, {
        ...skin,
        bone: 6,
      }),
    );
  // two small hands pressed together over the heart. They are not his
  const pray = [];
  pray.push(cap([0.15, 1.3, 0.16], [0.032, 1.38, 0.275], 0.04, 0.032, { ...skin, color: PORC, bone: 11, mirror: true }));
  pray.push(cap([0.026, 1.4, 0.28], [0.018, 1.55, 0.3], 0.031, 0.017, { ...skin, bone: 11, mirror: true }));
  pray.push(cap([0.026, 1.41, 0.27], [0.014, 1.47, 0.235], 0.015, 0.01, { ...skin, bone: 11, mirror: true }));

  const C = new Raw(),
    fold = (a) => 0.6 * sin(a * 9) + 0.4 * sin(a * 5 + 1);
  C.drape({
    seg: 30,
    rows: [0, 0.3, 0.68, 0.93, 1],
    P: (t, a) => {
      const r = (0.2 + 0.32 * t ** 1.25) * (1 + 0.11 * min(1, t * 1.6) * fold(a));
      return [sin(a) * r, 1.1 - 1.06 * t, cos(a) * r * 0.94 - 0.03 * t];
    },
    col: (t, a) => (t > 0.92 ? mix(...GOLD, 0.45 + 0.4 * fold(a)) : shade(mix(IVORY, 0xe9a79c, t * 1.15), 0.86 + 0.15 * fold(a))),
    bone: (t) => chain([0, 7], t * 1.5),
  });
  // tabard
  C.leaf({
    n: 4,
    m: 2,
    back: 0,
    th: 0.012,
    P: (u, v) => {
      const w = 0.125 + 0.06 * u - (u > 0.99 ? 0 : 0);
      return [v * w, 1.13 - 0.93 * u + (u > 0.9 ? 0.1 * abs(v) : 0), 0.235 + 0.31 * u ** 1.15 - 0.03 * abs(v) + 0.02 * sin(u * 8)];
    },
    front: (u, v) => shade(mix(0xe0485a, 0x9a1f3e, u), v === 0 ? 1 : 0.85),
    flip: -1,
    bone: (u) => chain([0, 8], u * 2),
  });
  const front = (u) => [1.13 - 0.93 * u, 0.262 + 0.31 * u ** 1.15 + 0.02 * sin(u * 8)];
  for (const x of [-1, 1]) {
    const pt = (u, k) => [x * k * (0.125 + 0.06 * u), front(u)[0] + (u > 0.9 ? 0.1 * k : 0), front(u)[1] - 0.03 * k];
    D.leaf({
      n: 4,
      m: 1,
      back: 0,
      th: 0,
      P: (u, v) => pt(u, 0.87 + v * 0.13),
      front: () => 0xf0b548,
      flip: x < 0 ? 1 : -1,
      bone: (u) => chain([0, 8], u * 2),
    });
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU,
      at = (r) => [sin(a) * r, 0.62 + cos(a) * r, 0.43 - cos(a) * r * 0.36];
    D.ray(at(0.02), at(i % 2 ? 0.075 : 0.11), 0.018, 0.012, [cos(a), -sin(a), 0], 0xf0b548, 0xffe9a8, 8, 0.4);
  }
  // cape
  C.leaf({
    n: 5,
    m: 8,
    back: 2,
    th: 0,
    P: (u, v) => {
      const w = 0.33 + 0.3 * u;
      return [
        v * w,
        1.72 - 1.5 * u + 0.05 * cos(v * PI) * u,
        -0.13 - 0.12 * (1 - v * v) - 0.3 * u ** 1.2 * (1 - 0.35 * v * v) + 0.045 * (0.3 + u) * cos(v * PI * 4),
      ];
    },
    front: (u, v) => (u > 0.95 ? mix(...GOLD, 0.6) : shade(mix(0xe0485a, 0x8a1a3c, u * 1.1), 0.84 + 0.2 * (0.5 - 0.5 * cos(v * PI * 4)))),
    rear: () => 0x5a1430,
    flip: 1,
    bone: (u) => chain([9, 10], u * 1.7),
  });
  // sunburst: a leaned disc of rays behind the head
  const S = new Raw(),
    lean = -0.02,
    sun = (a, r, z = 0) => [sin(a) * r, Y + 0.05 + cos(a) * r * cos(lean) + z * sin(lean), -0.11 - cos(a) * r * sin(lean) + z * cos(lean)];
  for (let i = 0; i < 13; i++) {
    const a = ((i - 6) / 6) * 2.05,
      L = i % 2 ? 0.44 : 0.62;
    S.ray(
      sun(a, 0.22),
      sun(a, L),
      i % 2 ? 0.026 : 0.042,
      0.018,
      sub(sun(a + 0.1, 0.4), sun(a - 0.1, 0.4)),
      GOLD[0],
      i % 2 ? 0xfff0b8 : 0xffd05e,
      2,
      0.3,
    );
  }
  S.tube(
    Array.from({ length: 13 }, (_, i) => sun(((i - 6) / 6) * 2.2, 0.31)),
    0.026,
    3,
    (u, q) => mix(...GOLD, 0.6 + 0.5 * q[1]),
    2,
  );
  // spear: shaft, collar, flame-shaped blade, pennant
  const X = -0.58,
    ZS = 0.42,
    sp = (x, y, z = 0) => [X + x, y, ZS + z];
  S.tube([sp(0, 0.12), sp(0, 2.62)], 0.026, 5, (u) => mix(0x8a1f3c, 0xc8394e, u), 5);
  S.ray(sp(0, -0.04), sp(0, 0.2), 0.045, 0.045, [1, 0, 0], ...GOLD, 5, 0.7);
  for (const y of [1.0, 1.55]) S.tube([sp(0, y - 0.04), sp(0, y + 0.04)], 0.036, 5, 0xe9ac3c, 5);
  S.ray(sp(0, 2.5), sp(0, 3.32), 0.115, 0.035, [1, 0, 0], 0xf0b040, 0xffffff, 5, 0.32);
  for (const s of [-1, 1]) {
    S.ray(
      sp(0, 2.52),
      sp(s * 0.25, 2.86),
      0.05,
      0.022,
      [0, 0, 1].map((v, i) => [s * 0.8, -0.6, 0][i]),
      ...GOLD,
      5,
      0.45,
    );
    S.ray(sp(0, 2.5), sp(s * 0.17, 2.36), 0.03, 0.02, [0, 1, 0], ...GOLD, 5, 0.4);
  }
  S.leaf({
    n: 4,
    m: 1,
    back: 1,
    th: 0,
    P: (u, v) => sp(-0.03 - u * 0.42, 2.38 - v * 0.09 * (u > 0.99 ? 1.25 : 1) - 0.12 * u - 0.14 * u * u, -0.05 * sin(u * 6)),
    front: (u) => mix(0xe0485a, 0xa81f40, u),
    rear: () => 0xa81f40,
    bone: 5,
  });
  models.votary = [
    { cell: 0.0095, tris: 240, span: 0.45, center: [0, Y, Z], prims: face, ao: 0.3, line: false },
    D,
    { cell: 0.014, tris: 160, span: 0.6, center: [0, Y, 0], prims: cowl, ao: 0.5 },
    { cell: 0.02, tris: 110, span: 0.6, center: [0, 1.35, 0], prims: chest },
    ...[0, 1, 2].map((i) => ({ cell: 0.015, tris: [170, 100, 80][i], span: 0.9, center: [0, 1.6, 0], prims: plate(i), ao: 0.5 })),
    { cell: 0.018, tris: 130, span: 0.9, center: [0, 1.4, 0.15], prims: arms, ao: 0.6 },
    { cell: 0.0075, tris: 150, span: 0.8, center: [0, 1.27, 0.45], prims: fists, ao: 0.3, line: false },
    { cell: 0.007, tris: 90, span: 0.3, center: [0, 1.42, 0.22], prims: pray, ao: 0.3, line: false },
    C,
    S,
  ];
}

sculpt('folk', models, { skinned: true });
