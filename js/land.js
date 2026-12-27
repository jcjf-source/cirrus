// The body of an island: turf, crazy paving, layered cliffs, roots, vines, crystal. One mesh and one material for all of it.
import { T, pbr, rng, noise, TAU, clamp, lerp } from './gfx.js';

// what a vertex is made of (second value of the attribute k): it picks the painting the fragment shader lays on top
export const TURF = 0,
  ROCK = 1,
  PLAIN = 2,
  GLOW = 3;

export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export class Land {
  constructor() {
    this.pos = [];
    this.nor = [];
    this.col = [];
    this.k = []; // path, kind, drift
    this.ind = [];
  }
  grid(pos, col, k, ind) {
    const g = new T.BufferGeometry(),
      base = this.pos.length / 3;
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setIndex(ind);
    g.computeVertexNormals();
    const N = g.attributes.normal.array;
    for (let i = 0; i < pos.length; i++) {
      this.pos.push(pos[i]);
      this.nor.push(N[i]);
      this.col.push(col[i]);
      this.k.push(k[i]);
    }
    for (const i of ind) this.ind.push(i + base);
    return { N, base };
  }
  // tapered tube through points [x, y, z, radius]
  tube(pts, sides, c0, c1, kind = ROCK) {
    const pos = [],
      col = [],
      k = [],
      ind = [];
    pts.forEach((p, j) => {
      const c = c0.clone().lerp(c1, j / (pts.length - 1));
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * TAU;
        pos.push(p[0] + Math.sin(a) * p[3], p[1], p[2] + Math.cos(a) * p[3]);
        col.push(c.r, c.g, c.b);
        k.push(0, kind, 0);
        if (j) {
          const u = (j - 1) * sides + i,
            v = (j - 1) * sides + ((i + 1) % sides);
          ind.push(u, u + sides, v, v, u + sides, v + sides);
        }
      }
    });
    this.grid(pos, col, k, ind);
  }
  tri(a, b, c, col, kind, drift = 0, n) {
    const base = this.pos.length / 3;
    if (!n) {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
        v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(...n) || 1;
      n = n.map((q) => q / l);
    }
    for (const p of [a, b, c]) {
      this.pos.push(...p);
      this.nor.push(...n);
      this.col.push(col.r, col.g, col.b);
      this.k.push(0, kind, drift);
    }
    this.ind.push(base, base + 1, base + 2);
  }
  // six-sided crystal from a root point along a direction
  crystal(p, d, len, rad, col) {
    const D = new T.Vector3(...d).normalize(),
      X = new T.Vector3(0, 1, 0).cross(D).normalize(),
      Y = D.clone().cross(X),
      at = (a, r, h) =>
        [0, 1, 2].map((i) => p[i] + X.getComponent(i) * Math.sin(a) * r + Y.getComponent(i) * Math.cos(a) * r + D.getComponent(i) * h),
      n = 5,
      c = new T.Color();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        b = ((i + 1) / n) * TAU,
        s = 0.45 + 0.75 * ((i * 0.37) % 1);
      c.copy(col).multiplyScalar(s);
      this.tri(at(a, rad * 0.7, 0), at(b, rad * 0.7, 0), at(a, rad, len * 0.7), c, GLOW);
      this.tri(at(b, rad * 0.7, 0), at(b, rad, len * 0.7), at(a, rad, len * 0.7), c, GLOW);
      c.multiplyScalar(1.35);
      this.tri(at(a, rad, len * 0.7), at(b, rad, len * 0.7), at(0, 0, len), c, GLOW);
    }
  }
  // a chipped boulder that bobs in the air
  boulder(x, y, z, s, R, top, low, moss) {
    const g = new T.IcosahedronGeometry(1, 1),
      P = g.attributes.position,
      ph = R(0.1, 6),
      q = new T.Euler(R(3), R(3), 0),
      v = new T.Vector3(),
      f = [];
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i);
      v.multiplyScalar(0.62 + 0.5 * noise(v.x * 1.3 + ph, v.y * 1.3 + v.z * 1.9) + 0.26 * noise(v.x * 3.4 + ph * 2, v.y * 3.1 - v.z * 3.7)).applyEuler(q);
      f.push([x + v.x * s, y + v.y * s * (v.y < 0 ? 1.35 : 0.8), z + v.z * s]);
    }
    const c = new T.Color();
    for (let i = 0; i < f.length; i += 3) {
      const h = (f[i][1] + f[i + 1][1] + f[i + 2][1]) / 3 - y;
      c.copy(low).lerp(h > s * 0.45 ? moss : top, clamp(0.5 + h / s, 0, 1));
      this.tri(f[i], f[i + 1], f[i + 2], c, ROCK, ph);
    }
  }
  build() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3));
    g.setAttribute('k', new T.Float32BufferAttribute(this.k, 3));
    g.setIndex(this.ind);
    return g;
  }
}

/* ---------- cliffs ---------- */
// [radius, height, how much this row steps out as a terrace, moss]
const PROFILE = [
  [1, -0.26, 0, 1],
  [1.014, -0.5, 0, 0.85],
  [0.985, -0.85, 0, 0.3],
  [0.95, -1.15, 0.2, 0],
  [0.955, -1.75, 0.8, 0],
  [0.985, -1.95, 1, 1],
  [0.99, -2.25, 1, 0.15],
  [0.9, -2.6, 0.7, 0],
  [0.875, -3.5, 0.5, 0],
  [0.92, -3.75, 0.9, 0.8],
  [0.9, -4.2, 0.8, 0],
  [0.76, -4.7, 0.3, 0],
  [0.7, -6, 0.2, 0],
  [0.73, -6.3, 0.5, 0.4],
  [0.55, -7.2, 0.2, 0],
  [0.44, -8.9, 0, 0],
  [0.27, -10.6, 0, 0],
  [0.12, -12.4, 0, 0],
  [0.0, -14, 0, 0],
];
// edge(angle) is the island's outline. Returns on(angle, height), for things that hang on the rock, and the spots where grass can stand on a shelf.
export function cliff(L, { edge, ns, depth, seg, skip = 1, at = [0, 0, 0], scale = 1, grass, r0, r1 }) {
  const rows = PROFILE.filter((_, j) => j % skip === 0 || j === PROFILE.length - 1),
    pos = [],
    col = [],
    k = [],
    ind = [],
    c = new T.Color(),
    warm = new T.Color(0xffc9a8);
  // big slabs of rock split by clefts; terraces that come and go; a foot that breaks into several hanging spurs
  const point = (a, [q, y, step], j) => {
    const cx = Math.cos(a),
      sx = Math.sin(a),
      tier = Math.floor(-y / 1.9) * 7.3,
      down = smooth(0.7, 4, -y),
      shelf = smooth(0.4, 0.62, noise(cx * 1.9 + ns, sx * 1.9 + 4 + tier)) * step,
      cleft = Math.abs(noise(cx * 3.1 + ns * 2, sx * 3.1 + y * 0.05) - 0.5) * 2,
      cut = j > 2 ? (Math.min(cleft * 2.6, 1) - 0.8) * (0.1 + 0.16 * down) + (noise(cx * 9 + ns, sx * 9 + tier) - 0.5) * 0.1 : 0,
      spur = noise(cx * 2.4 + ns * 3, sx * 2.4 + 9),
      deep = smooth(-4, -9, y),
      rad = q + shelf * 0.075 + cut * Math.sqrt(q) + deep * (spur - 0.5) * 0.42 * Math.sqrt(q),
      sag =
        j > 1 ? 1 + (noise(cx * 1.4 + 9, sx * 1.4 + ns) - 0.5) * 0.4 + deep * (spur - 0.55) * 1.1 : 1 + (noise(cx * 7 + ns, sx * 7) - 0.3) * 0.5 * j,
      m = edge(a) * Math.max(0, rad);
    return [sx * m, y * sag * lerp(1, depth, deep), cx * m, shelf, cut];
  };
  rows.forEach((row, j) => {
    for (let i = 0; i <= seg; i++) {
      const a = ((i % seg) / seg) * TAU,
        p = point(a, row, j),
        band = noise(row[1] * 1.7 + ns, Math.cos(a) * 1.2) * 0.35,
        t = smooth(0, -9, row[1]);
      pos.push(p[0] * scale + at[0], p[1] * scale + at[1], p[2] * scale + at[2]);
      c.copy(r1)
        .lerp(r0, clamp(t * 0.95 + band - 0.1, 0, 1))
        .lerp(warm, 0.16 * (1 - t));
      if (j > 2) c.multiplyScalar(clamp(0.92 + p[4] * 3.2, 0.42, 1.12) * (row[2] < 0.6 ? 0.8 : 1.06));
      c.lerp(grass, row[3] * (j < 3 ? 1 : 0.9 * smooth(0.35, 0.8, p[3])));
      col.push(c.r, c.g, c.b);
      k.push(0, ROCK, 0);
    }
  });
  const w = seg + 1,
    shelves = [];
  for (let j = 0; j < rows.length - 1; j++)
    for (let i = 0; i < seg; i++) {
      const a = j * w + i;
      ind.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
    }
  const { N, base } = L.grid(pos, col, k, ind);
  // close the seam where the ring meets itself
  for (let j = 0; j < rows.length; j++)
    for (let q = 0; q < 3; q++) {
      const A = j * w * 3 + q,
        B = A + seg * 3;
      L.nor[base * 3 + A] = L.nor[base * 3 + B] = (N[A] + N[B]) / 2;
    }
  if (skip === 1)
    for (let i = 0; i < seg * 4; i++) {
      const a = (i / seg / 4) * TAU,
        p = point(a, PROFILE[5], 5);
      if (p[3] > 0.55) shelves.push([a, p[0], p[1], p[2]]);
    }
  const on = (a, y) => {
    let j = 0;
    while (j < PROFILE.length - 2 && PROFILE[j + 1][1] > y) j++;
    const A = PROFILE[j],
      B = PROFILE[j + 1],
      t = clamp((y - A[1]) / (B[1] - A[1]), 0, 1),
      p = point(a, A, j),
      q = point(a, B, j + 1);
    return [lerp(p[0], q[0], t), y, lerp(p[2], q[2], t)];
  };
  return { on, shelves };
}

// foot: where the living rock begins, when there is masonry above it
export function hangings(L, R, edge, onCliff, pal, busy = 1, foot = 0) {
  const g0 = new T.Color(pal.grass[0]),
    g1 = new T.Color(pal.grass[1]),
    bloom = new T.Color(pal.leaf[1]),
    bark = new T.Color(pal.rock[0]).lerp(new T.Color(0x5a3a4c), 0.6),
    pale = new T.Color(pal.rock[1]).lerp(new T.Color(0x9a7a80), 0.5),
    gem = new T.Color(pal.crystal).multiplyScalar(1.25),
    c = new T.Color();
  // vines: a thin stem and pairs of leaves, in curtains. Mostly on the side the camera sees
  for (let q = 0; q < 10 * busy; q++) {
    const a0 = R() < 0.72 ? R(-1.5, 1.5) : R(TAU);
    for (let v = 0, m = 2 + R(4); v < m; v++) {
      const a = a0 + (v - m / 2) * R(0.03, 0.06),
        len = R(0.9, 3.4),
        n = Math.ceil(len / 0.17),
        r = edge(a) + R(0.05, 0.22),
        cx = Math.cos(a),
        sx = Math.sin(a),
        fl = R() < 0.35;
      c.copy(g0).multiplyScalar(0.6);
      L.tri([sx * r - cx * 0.03, -0.2, cx * r + sx * 0.03], [sx * r + cx * 0.03, -0.2, cx * r - sx * 0.03], [sx * r, -0.25 - len, cx * r], c, PLAIN);
      for (let i = 0; i < n; i++) {
        const t = i / n,
          y = -0.22 - t * len,
          sw = Math.sin(i * 0.9 + v * 2) * 0.07,
          w = (0.2 - t * 0.1) * (i % 2 ? 1 : -1),
          x = sx * r + cx * sw,
          z = cx * r - sx * sw,
          o = 0.07;
        c.copy(g0).lerp(g1, 0.15 + (i % 3) * 0.2 + t * 0.3);
        if (fl && i % 4 === 1) c.copy(bloom);
        // one leaf, folded out from the wall so that it catches the light
        const N = [sx * 0.55, 0.8, cx * 0.55],
          root = [x, y + 0.08, z],
          tip = [x + sx * o * 1.6 + cx * w * 1.15, y - 0.2, z + cx * o * 1.6 - sx * w * 1.15];
        L.tri(root, [x + cx * w, y + 0.03, z - sx * w], tip, c, PLAIN, 0, N);
        c.multiplyScalar(0.86);
        L.tri(root, tip, [x + sx * o + cx * w * 0.2, y - 0.14, z + cx * o - sx * w * 0.2], c, PLAIN, 0, N);
      }
    }
  }
  // roots feeling their way down out of the turf
  for (let q = 0; q < 6 * busy; q++) {
    const a = R() < 0.7 ? R(-1.4, 1.4) : R(TAU),
      len = R(2, 5.5),
      pts = [];
    let b = a;
    for (let i = 0; i <= 5; i++) {
      const t = i / 5,
        y = foot - 0.55 - t * len,
        p = onCliff(b, y),
        out = 1 + (0.05 + 0.12 * Math.sin(t * 3.1)) / Math.hypot(p[0], p[2] || 1);
      pts.push([p[0] * out, y, p[2] * out, 0.17 * (1 - t * 0.85)]);
      b += R(-0.035, 0.035);
    }
    L.tube(pts, 4, bark, pale, PLAIN);
  }
  // crystal seams
  for (let q = 0; q < (foot ? 0 : 3 * busy); q++) {
    const a = R() < 0.75 ? R(-1.3, 1.3) : R(TAU),
      y0 = -R(2.6, 6.5);
    for (let i = 0; i < 5; i++) {
      const b = a + R(-0.1, 0.1),
        y = y0 + R(-0.7, 0.7),
        p = onCliff(b, y),
        l = R(0.5, 1.5);
      L.crystal([p[0] * 0.98, y, p[2] * 0.98], [Math.sin(b) + R(-0.5, 0.5), R(-0.5, 0.7), Math.cos(b) + R(-0.5, 0.5)], l, l * 0.13, gem);
    }
  }
}

/* ---------- paving ---------- */
// slabs cut from a jittered grid of cells, so that they fit together like laid stone. on(x, z) says how firmly the path holds here
export function paving(L, R, bound, on, colour, y = 0.02) {
  const flags = [];
  const C = 1.08,
    n = Math.ceil(bound / C),
    S = new Map(),
    c = new T.Color(),
    key = (i, j) => i * 1000 + j;
  for (let i = -n - 1; i <= n + 1; i++) for (let j = -n - 1; j <= n + 1; j++) S.set(key(i, j), [(i + R(-0.34, 0.34)) * C, (j + R(-0.34, 0.34)) * C]);
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++) {
      const [x, z] = S.get(key(i, j)),
        w = on(x, z);
      if (w < 0.35 || R() > 0.45 + w * 0.65) continue;
      const gap = 0.045 + (1 - w) * 0.16;
      let P = [
        [x - 2, z - 2],
        [x + 2, z - 2],
        [x + 2, z + 2],
        [x - 2, z + 2],
      ];
      for (let a = -2; a <= 2; a++)
        for (let b = -2; b <= 2; b++) {
          const q = (a || b) && S.get(key(i + a, j + b));
          if (!q) continue;
          const dx = q[0] - x,
            dz = q[1] - z,
            l = Math.hypot(dx, dz);
          P = clip(P, dx / l, dz / l, ((x + q[0]) * dx + (z + q[1]) * dz) / 2 / l - gap);
        }
      // knock the corners off
      const Q = [];
      P.forEach((p, m) => {
        const o = P[(m + P.length - 1) % P.length],
          q = P[(m + 1) % P.length],
          f = (u) => {
            const l = Math.hypot(u[0] - p[0], u[1] - p[1]),
              t = Math.min(0.3, 0.11 / (l || 1));
            Q.push([p[0] + (u[0] - p[0]) * t, p[1] + (u[1] - p[1]) * t]);
          };
        f(o);
        f(q);
      });
      if (Q.length < 5) continue;
      flags.push(P); // keep the footprint before the decorative bevel for footfalls
      colour(c, x, z, w);
      c.multiplyScalar(R(0.86, 1.1));
      const tilt = [R(-0.05, 0.05), R(-0.05, 0.05)],
        nn = [tilt[0], 1, tilt[1]],
        base = L.pos.length / 3,
        m = Q.length;
      for (const [s, h, sh, side] of [
        [0.9, y, 1, 0],
        [0.9, y, 1.12, 0.55],
        [1, 0.002, 0.62, 0.9],
      ])
        for (const q of Q) {
          const dx = q[0] - x,
            dz = q[1] - z,
            l = Math.hypot(dx, dz) || 1;
          L.pos.push(x + dx * s, h, z + dz * s);
          L.nor.push(...(side ? [(dx / l) * side, 1 - side * 0.6, (dz / l) * side] : nn));
          L.col.push(c.r * sh, c.g * sh, c.b * sh);
          L.k.push(0, PLAIN, 0);
        }
      // y grows upward, so faces wind the other way round from the outline on paper
      for (let q = 1; q < m - 1; q++) L.ind.push(base, base + q + 1, base + q);
      for (let q = 0; q < m; q++) {
        const a = base + m + q,
          b = base + m + ((q + 1) % m);
        L.ind.push(a, b, a + m, b, b + m, a + m);
      }
    }
  return flags;
}
function clip(P, nx, nz, d) {
  const O = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i],
      b = P[(i + 1) % P.length],
      u = a[0] * nx + a[1] * nz - d,
      v = b[0] * nx + b[1] * nz - d;
    if (u <= 0) O.push(a);
    if (u < 0 !== v < 0) {
      const t = u / (u - v);
      O.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return O;
}

/* ---------- paint ---------- */
// R: brushed blades. G: pebbles and grit. B: chipped, layered rock. A: clover
let detail;
function detailTex() {
  if (detail) return detail;
  const S = 512,
    R = rng(5),
    draw = (bg, f) => {
      const c = document.createElement('canvas');
      c.width = c.height = S;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.fillStyle = bg;
      x.fillRect(0, 0, S, S);
      f((q, X = R(S), Y = R(S)) => {
        for (const a of [0, -S])
          for (const b of [0, -S]) {
            x.save();
            x.translate(X + a, Y + b);
            q(x);
            x.restore();
          }
      });
      return x.getImageData(0, 0, S, S).data;
    };
  const grey = (v, a) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;
  const blades = draw('#808080', (put) => {
    // soft dabs first, then strokes on top, as a gouache painter would
    for (let i = 0; i < 260; i++) {
      const v = R() < 0.5 ? R(80, 110) : R(145, 185),
        r = R(14, 44);
      put((x) => {
        x.rotate(R(3));
        x.beginPath();
        x.ellipse(0, 0, r, r * 0.5, 0, 0, TAU);
        x.fillStyle = grey(v, 0.22);
        x.fill();
      });
    }
    for (let i = 0; i < 1300; i++) {
      const v = i < 600 ? R(75, 115) : R(135, 205),
        l = R(14, 38),
        b = R(-12, 12),
        w = R(3, 7);
      put((x) => {
        x.beginPath();
        x.moveTo(-w / 2, 0);
        x.quadraticCurveTo(b * 0.3, -l * 0.6, b, -l);
        x.quadraticCurveTo(b * 0.3 + w, -l * 0.5, w / 2, 0);
        x.fillStyle = grey(v, 0.42);
        x.fill();
      });
    }
  });
  const grit = draw('#808080', (put) => {
    for (let i = 0; i < 900; i++) {
      const v = R(95, 175),
        r = i < 620 ? R(2, 5) : R(8, 22);
      put((x) => {
        x.beginPath();
        x.ellipse(0, 0, r, r * R(0.6, 0.95), R(3), 0, TAU);
        x.fillStyle = grey(v, r > 6 ? 0.28 : 0.6);
        x.fill();
      });
    }
  });
  const rock = draw('#858585', (put) => {
    // flat facets of light and shade in slanting courses, each with a bright upper lip and a dark foot
    for (let i = 0; i < 330; i++) {
      const w = R(26, 95),
        h = R(12, 40),
        v = R(95, 172),
        k = R(-7, 7);
      const q = [
        [-w / 2, R(-3, 3) - k],
        [-w * 0.15, -h * R(0.3, 0.6)],
        [w * 0.3, -h * R(0.35, 0.6)],
        [w / 2, k],
        [w * 0.25, h * R(0.3, 0.5)],
        [-w * 0.3, h * R(0.3, 0.5)],
      ];
      put((x) => {
        x.beginPath();
        q.forEach((p, j) => (j ? x.lineTo(...p) : x.moveTo(...p)));
        x.closePath();
        x.fillStyle = grey(v, 0.55);
        x.fill();
        x.lineWidth = 2.5;
        x.beginPath();
        q.slice(0, 4).forEach((p, j) => (j ? x.lineTo(...p) : x.moveTo(...p)));
        x.strokeStyle = grey(228, 0.45);
        x.stroke();
        x.beginPath();
        x.moveTo(...q[3]);
        x.lineTo(...q[4]);
        x.lineTo(...q[5]);
        x.lineTo(...q[0]);
        x.strokeStyle = grey(48, 0.5);
        x.stroke();
      });
    }
  });
  const clover = draw('#000000', (put) => {
    for (let i = 0; i < 420; i++) {
      const r = R(6, 11),
        a = R(3),
        v = R(130, 255);
      put((x) => {
        x.rotate(a);
        for (let k = 0; k < 3; k++) {
          x.rotate(TAU / 3);
          x.beginPath();
          x.ellipse(0, -r * 0.72, r * 0.62, r * 0.68, 0, 0, TAU);
          x.fillStyle = grey(v * 0.55, 1);
          x.fill();
          x.beginPath();
          x.ellipse(0, -r * 0.74, r * 0.46, r * 0.5, 0, 0, TAU);
          x.fillStyle = grey(v, 1);
          x.fill();
        }
      });
    }
  });
  const d = new Uint8Array(S * S * 4);
  for (let i = 0; i < d.length; i += 4) {
    d[i] = blades[i];
    d[i + 1] = grit[i];
    d[i + 2] = rock[i];
    d[i + 3] = clover[i];
  }
  const t = (detail = new T.DataTexture(d, S, S));
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

export function landMat(pal) {
  const m = pbr({ side: T.DoubleSide }),
    u = {
      dt: { value: detailTex() },
      moss: { value: pal.style ? new T.Color(pal.grass[0]).lerp(new T.Color(pal.rock[0]), 0.4) : new T.Color(pal.grass[0]).lerp(new T.Color(pal.grass[1]), 0.45) },
      sunny: { value: new T.Color(pal.grass[1]).lerp(new T.Color(pal.sun), 0.35) },
      bounce: { value: new T.Color(pal.cloud[0]).lerp(new T.Color(pal.sea), 0.5) },
    };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader =
      'attribute vec3 k; varying vec2 vK; varying vec3 vWN; uniform float fogNear;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vK=k.xy; vWN=normalize(mat3(modelMatrix)*objectNormal); if(k.z>0.) transformed.y+=sin(fogNear*.7+k.z*5.)*.35;`,
      );
    s.fragmentShader =
      'varying vec2 vK; varying vec3 vWN; uniform sampler2D dt; uniform vec3 moss,sunny,bounce; float rk; vec4 dA;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float turf=1.-step(.5,vK.y); rk=step(.5,vK.y)*(1.-step(1.5,vK.y)); vec3 wn=normalize(vWN);
          vec2 side=abs(wn.y)>.75?vFP.xz:vec2(abs(wn.x)>abs(wn.z)?vFP.z:vFP.x,vFP.y*1.25);
          dA=texture2D(dt,rk>.5?side*.16:vFP.xz*vec2(.15,-.15)); vec4 dB=texture2D(dt,rk>.5?side.yx*.05:vFP.zx*.043+.3);
          if(turf>.5){
            float pw=smoothstep(.34,.62,vK.x+(dB.g-.5)*.9+(dA.r-.5)*.35);
            vec3 g=diffuseColor.rgb*(.76+.48*dA.r);
            g=mix(g,g*vec3(1.2,1.07,.74),smoothstep(.47,.6,dB.r)*.6); g*=1.-.2*smoothstep(.5,.4,dB.g);
            float cl=smoothstep(.505,.56,dB.b)*dA.a; g=mix(g,mix(moss,sunny,dA.a*.75)*1.02,cl*.62);
            vec3 e=diffuseColor.rgb*(.7+.5*dA.g); diffuseColor.rgb=mix(g,e,pw);
            diffuseColor.rgb*=1.-.2*smoothstep(.0,.5,.5-abs(pw-.5));
          } else if(rk>.5){
            float lay=sin(vFP.y*4.6+sin(vFP.x*.5)*1.2+sin(vFP.z*.43)*1.2+dB.b*3.)*.5+.5;
            diffuseColor.rgb*=(.5+.9*dA.b)*(.84+.24*smoothstep(.25,.6,lay)); diffuseColor.rgb*=mix(vec3(.8,.78,1.04),vec3(1.06,1.02,.97),smoothstep(.42,.6,dB.b));
            // turf spills over the lip in tongues, and settles on every shelf
            float drip=vFP.y+.62+(dB.r-.5)*3.4+(dA.r-.5)*1.1; float ms=max(smoothstep(-.12,.1,drip),smoothstep(.62,.8,wn.y+(dA.r-.5)*.6)); diffuseColor.rgb=mix(diffuseColor.rgb,moss*(.6+.75*dA.r),ms);
            diffuseColor.rgb*=1.-.45*smoothstep(-.42,-.05,drip)*(1.-ms);
          } else if(vK.y<2.5) diffuseColor.rgb*=.74+.52*dA.g;`,
        )
        .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
        .replace(
          '#include <opaque_fragment>',
          `outgoingLight+=diffuseColor.rgb*bounce*max(-wn.y+.15,0.)*.5*rk; if(vK.y>2.5) outgoingLight=vColor*(.85+.35*sin(fogNear*1.3+vFP.x+vFP.y));
          #include <opaque_fragment>`,
        );
  };
  m.customProgramCacheKey = () => 'land';
  return m;
}

/* ---------- grass and flowers ---------- */
export const wind = { value: 0 };
// mown: the tufts are pressed flat, so each axis has a scale of its own and the wind has less to hold
export function plantMat(push, lit, breeze, mown = false) {
  const m = pbr({ side: T.DoubleSide }, 'soft');
  m.onBeforeCompile = (s) => {
    s.uniforms.w = wind;
    s.uniforms.pu = push;
    s.uniforms.breeze = breeze;
    s.vertexShader =
      'uniform float w,breeze; uniform vec3 pu;\n' +
      s.vertexShader
        // lit like the ground it grows from, so a field reads as one soft surface
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vec3 I=instanceMatrix[3].xyz; float hy=position.y*position.y*3.+position.y*.4;
          // gusts roll across the field in bands; the tips turn pale as they bow
          float gu=sin(I.x*.32+I.z*.2-w*1.5+sin(I.z*.17+w*.3)*1.4); gu=gu*gu*gu*.5+.5; vColor.rgb*=1.+gu*${lit}*position.y;
          vec3 bd=vec3(.34*gu+sin(w*2.6+I.x*1.7+I.z)*.09,0.,-.12*gu+cos(w*2.1+I.z*1.9)*.07)*hy;
          bd+=vec3(.25,-.08,.055)*hy*breeze*(.55+gu);
          vec2 dp=I.xz-pu.xz; float dl=length(dp), f=smoothstep(1.5,.25,dl); bd.xz+=dp/max(dl,.05)*f*position.y*1.4; bd.y-=f*position.y*.6+gu*hy*.12;
          ${mown ? 'mat3 gm=mat3(instanceMatrix); transformed+=bd*.4*gm/vec3(dot(gm[0],gm[0]),dot(gm[1],gm[1]),dot(gm[2],gm[2]));' : 'transformed+=bd*mat3(instanceMatrix)/dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz);'}`,
        );
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;',
    );
  };
  m.customProgramCacheKey = () => 'plant' + lit + mown;
  return m;
}
// a fan of broad, bent blades. Greyscale, tinted per tuft; dark at the foot
export function tuftGeo() {
  const R = rng(3),
    pos = [],
    col = [],
    ind = [];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + R(-0.3, 0.3),
      d = R(0.03, 0.17),
      h = R(0.26, 0.46),
      w = R(0.032, 0.05),
      out = R(0.08, 0.2),
      sx = Math.sin(a),
      cx = Math.cos(a),
      yaw = a + R(-0.9, 0.9),
      ux = Math.cos(yaw) * w,
      uz = -Math.sin(yaw) * w,
      b = pos.length / 3,
      v = R(0.94, 1.08);
    for (const [t, k, sh] of [
      [0, 0.8, 0.72],
      [0.55, 1, 0.98],
    ])
      for (const s of [-1, 1]) {
        pos.push(sx * (d + out * t * t) + ux * k * s, h * t, cx * (d + out * t * t) + uz * k * s);
        col.push(sh * v, sh * v, sh * v);
      }
    pos.push(sx * (d + out), h, cx * (d + out));
    col.push(1.26 * v, 1.26 * v, 1.2 * v);
    ind.push(b, b + 1, b + 2, b + 2, b + 1, b + 3, b + 2, b + 3, b + 4);
  }
  return finish(pos, col, ind);
}
// five petals round a gold eye, tipped a little towards the camera
export function flowerGeo() {
  const pos = [],
    col = [],
    ind = [],
    H = 0.4;
  const v = (x, y, z, c) => (pos.push(x, y + z * -0.18, z), col.push(...c), pos.length / 3 - 1);
  const stem = [0.12, 0.42, 0.3];
  ind.push(v(-0.012, 0, 0, stem), v(0.012, 0, 0, stem), v(0, H, 0, stem));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU,
      p = (r, q, y, s) => v(Math.sin(a + q) * r, H + y, Math.cos(a + q) * r, [s, s, s]),
      c = p(0.02, 0, 0, 0.72),
      l = p(0.12, 0.46, 0.035, 1),
      r = p(0.12, -0.46, 0.035, 0.94),
      t = p(0.165, 0, 0.02, 1.08);
    ind.push(c, r, l, l, r, t);
  }
  const e = v(0, H + 0.06, 0, [1.3, 0.85, 0.2]),
    q = [0, 1, 2, 3].map((i) => v(Math.sin((i * TAU) / 4) * 0.045, H + 0.02, Math.cos((i * TAU) / 4) * 0.045, [1, 0.6, 0.12]));
  for (let i = 0; i < 4; i++) ind.push(e, q[i], q[(i + 1) % 4]);
  return finish(pos, col, ind);
}
function finish(pos, col, ind) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(pos.length).fill(1), 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(ind);
  return g;
}
