// What the sculptors share: vectors and colours, and Raw, for thin things laid out by hand (feathers, cloth, rings, chains).
import { eval1 } from './sculpt.mjs';

const { sin, cos, PI, hypot, abs, min, max, exp } = Math,
  TAU = PI * 2;
export const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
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
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  sub = (a, b) => add(a, b, -1),
  unit = (a) => {
    const l = hypot(...a) || 1;
    return a.map((v) => v / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// slide from one bone to the next along a chain: t from 0 to bones.length - 1
export const chain = (bones, t) => {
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

// a place in the leafy quarter of the engravings, u and v 0..1
export const engraved = (u, v) => [0.5 + 0.25 * max(0.01, min(0.99, u)), 0.25 + 0.25 * max(0.01, min(0.99, v))];

export class Raw {
  constructor(line = true) {
    this.line = line;
    this.mesh = { p: [], n: [], c: [], m: [], j: [], w: [], i: [] };
    this.metal = 0; // 1 for whatever is laid out next to shine like metal
    this.cut = [0, 0]; // where in the engravings (js/filigree.js) the next vertex lies
  }
  v(p, n, c, bone = 0) {
    const m = this.mesh,
      b = Array.isArray(bone) ? bone : [[bone, 1]];
    m.p.push(...p);
    m.n.push(...unit(n));
    m.c.push(...rgb(c).map((q) => max(0, min(1, q))));
    m.m.push(...this.cut, this.metal);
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
  leaf({ n = 5, m = 2, back = 2, P, th = 0.02, gap = 0.008, front, rear = front, bone = 0, flip = 1, cut }) {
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
          if (cut && side > 0) this.cut = cut(u, v);
          g.push(this.v(p, q, col(u, v), typeof bone === 'function' ? bone(u, v) : bone));
        }
      for (let i = 0; i < n; i++)
        for (let j = 0; j < cols; j++) {
          const a = i * (cols + 1) + j,
            b = a + cols + 1;
          this.t(g[a], g[a + 1], g[b + 1]);
          this.t(g[a], g[b + 1], g[b]);
        }
      this.cut = [0, 0];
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
  // a flat engraved band bent into a ring. F(a, r, h): the point at angle a, r out from the middle, h above its plane
  band(F, r0, r1, h, n, col, bone = 0, from = 0, to = TAU) {
    const quad = (P, N, c) => {
        const q = P.map((p) => this.v(p, N, c, bone));
        this.t(q[0], q[1], q[2]);
        this.t(q[0], q[2], q[3]);
      },
      dir = (p, q) => unit(sub(q, p));
    for (let i = 0; i < n; i++) {
      const a = from + ((to - from) * i) / n,
        b = from + ((to - from) * (i + 1)) / n,
        m = (a + b) / 2,
        up = dir(F(m, r0, 0), F(m, r0, 1)),
        out = dir(F(m, r0, 0), F(m, r1, 0));
      quad([F(a, r0, h), F(b, r0, h), F(b, r1, h), F(a, r1, h)], up, col(i, 0));
      quad([F(a, r0, -h), F(b, r0, -h), F(b, r1, -h), F(a, r1, -h)], up.map((v) => -v), col(i, 1));
      quad([F(a, r1, -h), F(b, r1, -h), F(b, r1, h), F(a, r1, h)], out, col(i, 2));
      quad([F(a, r0, -h), F(b, r0, -h), F(b, r0, h), F(a, r0, h)], out.map((v) => -v), col(i, 3));
    }
    return this;
  }
  // the same ring turned on a lathe: smooth all the way round, engraved on its faces. reps: how often the pattern runs round
  hoop(F, r0, r1, h, n, col, bone = 0, { from = 0, to = TAU, reps = 0, bevel = 0.18 } = {}) {
    const b = (r1 - r0) * bevel,
      // [r, height, which way it faces: out, up]
      S = [
        [[r0, h - b * 0.6], [r0 + b, h], [-0.7, 0.7]],
        [[r0 + b, h], [r1 - b, h], [0, 1]],
        [[r1 - b, h], [r1, h - b * 0.6], [0.7, 0.7]],
        [[r1, h - b * 0.6], [r1, -h + b * 0.6], [1, 0]],
        [[r1, -h + b * 0.6], [r1 - b, -h], [0.7, -0.7]],
        [[r1 - b, -h], [r0 + b, -h], [0, -1]],
        [[r0 + b, -h], [r0, -h + b * 0.6], [-0.7, -0.7]],
        [[r0, -h + b * 0.6], [r0, h - b * 0.6], [-1, 0]],
      ].filter((_, i) => bevel || i % 2);
    S.forEach(([A, B, [no, nu]]) => {
      const g = [],
        face = no === 0;
      for (let i = 0; i <= n; i++) {
        const a = from + ((to - from) * i) / n,
          out = unit(sub(F(a, r1, 0), F(a, r0, 0))),
          up = unit(sub(F(a, r0, 1), F(a, r0, 0))),
          N = add(out.map((v) => v * no), up, nu),
          w = reps ? abs((((i / n) * reps) % 1) * 2 - 1) : 0;
        [A, B].forEach(([r, y], k) => {
          if (reps && face) this.cut = engraved(w, k);
          g.push(this.v(F(a, r, y), N, col(i / n, face ? 1 : 0, k), typeof bone === 'function' ? bone(i / n) : bone));
        });
      }
      this.cut = [0, 0];
      for (let i = 0; i < n; i++) {
        const q = i * 2;
        this.t(g[q], g[q + 1], g[q + 3]);
        this.t(g[q], g[q + 3], g[q + 2]);
      }
    });
    return this;
  }
  // a box in a frame: middle o, half-sizes along three axes
  block(o, X, Y, Z, c0, c1 = c0, bone = 0) {
    for (const [A, B, C] of [
      [X, Y, Z],
      [Y, Z, X],
      [Z, X, Y],
    ])
      for (const s of [-1, 1]) {
        const m = add(o, C, s),
          up = (p) => mix(c0, c1, 0.5 + dot(sub(p, o), unit(Y)) / (2 * hypot(...Y) || 1)),
          q = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].map(([i, j]) => {
            const p = add(add(m, A, i), B, j);
            return this.v(p, C.map((v) => v * s), up(p), bone);
          });
        this.t(q[0], q[1], q[2]);
        this.t(q[0], q[2], q[3]);
      }
    return this;
  }
  // links from A to B, hanging by sag; each is one long bead, turned a quarter from the last
  links(A, B, sag, w, c0, c1, bone = 0, step = w * 3.2) {
    const P = (t) => add(add(A, sub(B, A), t), [0, -1, 0], sag * 4 * t * (1 - t)),
      L = hypot(...sub(B, A)) + sag * 1.6,
      n = max(1, Math.round(L / step));
    for (let i = 0; i < n; i++) {
      const p = P(i / n),
        q = P((i + 1) / n),
        d = unit(sub(q, p)),
        s = unit(cross(d, abs(d[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0])),
        f = cross(d, s),
        o = i % 2 ? s : f,
        b = typeof bone === 'function' ? bone((i + 0.5) / n) : bone;
      this.ray(add(p, d, -step * 0.12), add(q, d, step * 0.12), w, w * 0.42, o, c0, c1, b, 0.5);
    }
    return this;
  }
  // a feathered wing. out(x, y, z): its own flat space (x along the span, y up, z towards the viewer) to the model's.
  // rows: [{ n, from, to, a0, a1, len, w, z, front(u, v, i), lag, seg }], quills set along the arm edge(t)
  plumage({ out, edge, rows, bones, reach = 1.7, flip = 1, arm }) {
    for (const r of rows)
      for (let i = 0; i < r.n; i++) {
        const q = r.n < 2 ? 0 : i / (r.n - 1),
          t = r.from + (r.to - r.from) * q,
          a = r.a0 + (r.a1 - r.a0) * q,
          L = typeof r.len === 'function' ? r.len(q) : r.len,
          [x0, y0] = edge(t),
          d = [cos(a), sin(a)];
        this.leaf({
          n: r.seg ?? 3,
          m: 2,
          back: r.back ?? 1,
          cut: r.cut && ((u, v) => r.cut(u, v, i)),
          th: 0.014,
          flip,
          P: (u, v) => {
            const k = r.w * sin(PI * (0.16 + 0.84 * u) ** 1.35) ** 0.6 * (u >= 1 ? 0 : 1) * (r.torn && i % r.torn === 1 && u > 0.5 ? 0.62 : 1),
              l = L * u,
              bend = (r.bend ?? -0.14) * L * u * u;
            return out(x0 + d[0] * l - d[1] * v * k, y0 + d[1] * l + bend + d[0] * v * k, (r.z ?? 0) - i * 0.006 - 0.05 * L * u * u);
          },
          front: (u, v) => r.front(u, v, i),
          bone: (u) => chain(bones, t * reach + u * (r.lag ?? 0.3)),
        });
      }
    if (arm)
      this.tube(
        [0, 0.3, 0.65, 1].map((t) => out(...edge(t), 0.03)),
        arm.r,
        arm.k ?? 5,
        arm.col,
        (u) => chain(bones, u * reach),
      );
    return this;
  }
  // a broken line across anything, mended: pts in model space, lifted off the surface already
  seam(pts, w, col, bone = 0) {
    for (let i = 0; i < pts.length - 1; i++) {
      const d = sub(pts[i + 1], pts[i]);
      this.ray(add(pts[i], d, -0.08), add(pts[i + 1], d, 0.08), w, w * 0.6, abs(d[1]) > abs(d[0]) ? [1, 0, 0] : [0, 1, 0], col, col, bone, 0.5);
    }
    return this;
  }
}
export { sin, cos, PI, hypot, abs, min, max, exp, TAU };
