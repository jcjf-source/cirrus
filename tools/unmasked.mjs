// What Aurelienne's mask was hiding, for the second half of the fight: her face broken open round one great eye, a crown of rays, eyes in
// her wings and in the wheel behind her head, and two hoops that turn about it. tools/boss.mjs hands over the head it was sculpted on.
// Two kinds of surface come out: what is porcelain and gold, and what burns (js/bossmodel.js has a material for each).
// On what burns, paint is: a place on the eye, which eye it is, and 1 for an eye or 0 for something molten.
import { Raw, add, cross, mix as blend, sub, unit } from './raw.mjs';
import { field } from './sculpt.mjs';
import { EYES } from '../js/saint_eyes.js';

const { hypot, max, min, abs, sin, cos, sqrt, PI, sign } = Math,
  TAU = PI * 2,
  mix = (a, b, t) => a + (b - a) * t,
  sat = (v) => max(0, min(1, v)),
  smooth = (a, b, v) => ((v = sat((v - a) / (b - a))), v * v * (3 - 2 * v));
const GOLD = [0x5f431b, 0xc08f48],
  gold = (u, q) => blend(...GOLD, 0.5 + 0.5 * (q?.[1] ?? 0)),
  HOT = [1, 0.25, 0.022],
  RED = [0.3, 0.022, 0.003];

/* ---------- one eye, its half width 1, looking along z ---------- */
const R0 = 1.12,
  bulge = (x, y) => (sqrt(max(0.02, R0 * R0 - x * x - y * y)) - 0.5) * 0.72,
  // its opening: pointed at both corners, fuller above
  edge = (a, tall, k = 1) => {
    const x = -cos(a),
      up = sin(a) >= 0;
    return [x * k, (up ? 0.6 * (1 - abs(x) ** 2.3) ** 0.85 : -0.47 * (1 - abs(x) ** 2) ** 0.9) * tall * k];
  };
// F: from the eye's own space to hers. o: bone, id, tall, rays: how many lashes of gold, and how long
function eye(G, H, F, { bone = 0, id = 0, tall = 1, rays = 0, long = 0.5, n = 28, skirt = 0.34 }) {
  const P = (x, y, z) => F([x, y, z]),
    dir = (d) => unit(sub(F(d), F([0, 0, 0]))),
    loop = (k, z) => Array.from({ length: n }, (_, i) => { const [x, y] = edge((i / n) * TAU, tall, k); return P(x, y, z(x, y)); }); // prettier-ignore
  // the ball
  const g = [],
    nx = 12,
    ny = 8;
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const x = mix(-1, 1, i / nx),
        q = mix(-1, 1, j / ny),
        y = q * 0.64 * tall * sqrt(1 - 0.75 * x * x);
      g.push(H.v(P(x, y, bulge(x, y)), dir([x, y, sqrt(max(0.05, R0 * R0 - x * x - y * y))]), [0.6, 0.42, 0.2], bone));
      H.paint.push(x * 0.5 + 0.5, y * 0.5 + 0.5, id / 32, 1);
    }
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i;
      H.t(g[a], g[a + 1], g[a + nx + 2]);
      H.t(g[a], g[a + nx + 2], g[a + nx + 1]);
    }
  // the rims of its lids, and a heavier fold over the upper one
  G.metal = 1;
  const rim = (x, y) => bulge(x * 0.96, y * 0.96) + 0.03;
  G.tube(loop(1, rim), Array.from({ length: n }, (_, i) => { const x = abs(cos((i / n) * TAU)); return F.size * (0.045 + 0.055 * (1 - x ** 3)) * (sin((i / n) * TAU) >= 0 ? 1.15 : 0.85); }), 7, gold, bone, true); // prettier-ignore
  const fold = Array.from({ length: 13 }, (_, i) => { const a = mix(0.03, 0.97, i / 12) * PI, [x, y] = edge(a, tall, 1.17); return P(x, y + 0.02, bulge(x * 0.8, y * 0.8) * 0.72 + 0.02); }); // prettier-ignore
  G.tube(fold, fold.map((_, i) => F.size * (0.02 + 0.075 * sin((i / 12) * PI) ** 0.7)), 6, gold, bone);
  // gold runs from the rim down to whatever the eye sits in
  if (skirt) {
    const row = (k, z, lift) => Array.from({ length: n + 1 }, (_, i) => { const [x, y] = edge((i / n) * TAU, tall, k), l = hypot(x, y) || 1; return G.v(P(x, y, z(x, y)), dir([(x / l) * 0.8, (y / l) * 0.8, lift]), blend(...GOLD, 0.35 + 0.3 * lift), bone); }), // prettier-ignore
      rows = [row(1.02, rim, 0.9), row(1 + skirt * 0.45, (x, y) => bulge(x * 0.7, y * 0.7) * 0.55, 0.9), row(1 + skirt, () => -0.12, 0.35)];
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < n; i++) {
        G.t(rows[r][i], rows[r][i + 1], rows[r + 1][i + 1]);
        G.t(rows[r][i], rows[r + 1][i + 1], rows[r + 1][i]);
      }
  }
  for (let i = 0; i < rays; i++) {
    const a = ((i + 0.5) / rays) * TAU,
      [x, y] = edge(a, tall, 1.12),
      l = long * (i % 2 ? 0.62 : 1) * (y > 0 ? 1.15 : 0.8),
      d = unit([x * 0.75, y * 1.5, 0]),
      A = P(x, y, 0.04),
      T = P(x + d[0] * l, y + d[1] * l, 0.1);
    G.ray(A, T, F.size * 0.085, F.size * 0.05, dir([-d[1], d[0], 0]), ...GOLD, bone, 0.28);
  }
}
// an eye's place: middle, half width, which way it looks, and how far it is rolled
const frame = (o, s, look = [0, 0, 1], roll = 0, flip = 1) => {
  const z = unit(look),
    x0 = unit(cross([0, 1, 0], z)),
    y0 = cross(z, x0),
    x = add(x0.map((v) => v * cos(roll) * flip), y0, sin(roll) * flip),
    y = add(y0.map((v) => v * cos(roll)), x0, -sin(roll)),
    F = (p) => [0, 1, 2].map((i) => o[i] + s * (p[0] * x[i] + p[1] * y[i] + p[2] * z[i]));
  F.size = s;
  return F;
};
// Raw that remembers what js/bossmodel.js wants to know about everything that burns
class Fire extends Raw {
  paint = [];
  molten(f) {
    f();
    const n = this.mesh.p.length / 3;
    while (this.paint.length < n * 4) this.paint.push(0.5, 0.5, 0, 0);
  }
}

/* ---------- her face ---------- */
const AT = [0, 4.43, 0.075], // the middle of the great eye
  WIDE = 0.142,
  TALL = 1.28;
// what is left of the mask ends here: a ragged hole, with a long break running down her left cheek
const HOLE = [[-0.19, 4.5], [-0.172, 4.43], [-0.15, 4.385], [-0.158, 4.35], [-0.118, 4.335], [-0.1, 4.29], [-0.062, 4.312], [-0.03, 4.3], [0.008, 4.268], [0.03, 4.302], [0.075, 4.285], [0.088, 4.235], [0.112, 4.19], [0.108, 4.245], [0.128, 4.29], [0.132, 4.335], [0.17, 4.36], [0.166, 4.42], [0.2, 4.47], [0.2, 4.56], [0.13, 4.563], [0.1, 4.592], [0.04, 4.575], [0, 4.6], [-0.05, 4.572], [-0.09, 4.588], [-0.13, 4.553], [-0.19, 4.56]]; // prettier-ignore
const outline = (P) => (x, y) => {
  let d = 1e9,
    inside = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[i], [bx, by] = P[j], ex = bx - ax, ey = by - ay, t = sat(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)); // prettier-ignore
    d = min(d, hypot(x - ax - ex * t, y - ay - ey * t));
    if (ay > y !== by > y && x < (ex * (y - ay)) / ey + ax) inside = !inside;
  }
  return inside ? -d : d;
};

export function unmasked({ part, bare, lay, join, B, faceD, skullD, porc, FIRST }) {
  const hole = outline(HOLE),
    front = (x, y, D = faceD) => { let z = 0.45; for (let i = 0; i < 60; i++) { const d = D(x, y, z); if (d < 0.0005) break; z -= d * 0.7; } return max(z, 0); }, // prettier-ignore
    G = new Raw(false),
    H = new Fire(false),
    head = B.head,
    burn = (c, k = 1) => c.map((v) => v * k);
  // a shell, thick enough to show its broken edge
  const shell = part({ cell: 0.0062, tris: 2400, span: 0.42, center: [0, 4.38, 0.08], ao: 0.1, ghost: true, prims: [
    field((x, y, z) => max(faceD(x, y, z), -(skullD(x, y, z) + 0.024), -hole(x, y) * 0.9, -z + 0.005, y - 4.66), [4.1, 4.6], { ...porc, bone: head }),
  ] }); // prettier-ignore
  // splinters of it that never fell, hanging round the hole
  const bits = [[-0.235, 4.4, 0.1, 0.05, 0.4], [-0.215, 4.3, 0.15, 0.036, 1.3], [-0.125, 4.255, 0.255, 0.024, 2.2], [0.155, 4.245, 0.235, 0.034, 0.9], [0.23, 4.335, 0.15, 0.046, 2.9], [0.065, 4.245, 0.285, 0.018, 1.7], [0.215, 4.235, 0.17, 0.02, 0.5]]; // prettier-ignore
  const C = new Raw(false);
  for (const [x, y, z, r, a] of bits) {
    // five corners, no two alike, thick and bevelled
    const out = unit([x * 1.3, (y - 4.4) * 0.5, 0.16]),
      s = unit(cross([0, 1, 0], out)),
      u = cross(out, s),
      pts = [0, 1, 2, 3, 4].map((i) => { const b = a + (i / 5) * TAU + 0.5 * sin(a * 9 + i * 4), l = r * 0.85 * (0.72 + 0.5 * sin(a * 7 + i * 2.6) ** 2); return [cos(b) * l, sin(b) * l * 1.3]; }), // prettier-ignore
      put = (k, h, n, c) => pts.map(([p, q]) => C.v(add(add(add([x, y, z], s, p * k), u, q * k), out, h), unit(add(out.map((v) => v * n), add(s.map((v) => v * p), u, q), (1 - abs(n)) / r)), c, head)), // prettier-ignore
      f = put(0.84, 0.007, 0.95, 0xe8e2d6),
      e = put(1, 0, 0.3, 0xcfc8bc),
      b = put(0.9, -0.009, -0.6, 0x8a5a24);
    for (let i = 0; i < 5; i++) {
      const j = (i + 1) % 5;
      for (const [p, q] of [[f, e], [e, b]]) { C.t(p[i], p[j], q[j]); C.t(p[i], q[j], q[i]); } // prettier-ignore
      if (i > 1) { C.t(f[0], f[i - 1], f[i]); C.t(b[0], b[i - 1], b[i]); } // prettier-ignore
    }
  }
  // the hollow behind it glows, darkest at the bottom
  H.molten(() => {
    const g = [];
    for (let j = 0; j <= 8; j++)
      for (let i = 0; i <= 14; i++) {
        const x = mix(-0.2, 0.2, i / 14),
          y = mix(4.16, 4.63, j / 8),
          q = sat(1 - (x / 0.2) ** 2 - ((y - 4.41) / 0.25) ** 2);
        g.push(H.v([x * 0.92, y, min(front(x * 0.92, y, skullD) - 0.03, 0.15) - 0.075 * q], [-x, 4.41 - y, 0.3], blend(burn(RED, 0.3), burn(RED, 0.02), q), head));
      }
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 14; i++) {
        const a = j * 15 + i;
        H.t(g[a], g[a + 1], g[a + 16]);
        H.t(g[a], g[a + 16], g[a + 15]);
      }
    // roots of it hold the eye in its place, hot where they leave the porcelain
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU + 0.12 * sin(i * 5.1),
        [ex, ey] = [cos(a) * WIDE * 1.0, AT[1] + sin(a) * (sin(a) > 0 ? 0.115 : 0.088)],
        o = [cos(a + 0.15 * sin(i * 3.3)) * 0.19, 4.405 + sin(a) * 0.19],
        N = 5,
        L = Array.from({ length: N + 1 }, (_, k) => { const t = k / N, x = mix(o[0], ex, t) + 0.006 * sin(t * 7 + i * 2), y = mix(o[1], ey, t) + 0.006 * sin(t * 6 + i); return [x, y, min(front(x, y, skullD) - 0.022, 0.165 - 0.075 * smooth(0.3, 1, t)) - 0.03 * sin(t * PI)]; }); // prettier-ignore
      H.tube(L, L.map((_, k) => 0.0035 + 0.006 * (k / N - 0.5) ** 2 * 4 + 0.0015 * sin(i * 1.7)), 5, (u) => blend(burn(HOT, 0.5), burn(RED, 0.22), sat(u * 1.8)), head);
    }
    // its broken edge is molten
    const rim = [];
    HOLE.forEach((p, i) => { const q = HOLE[(i + 1) % HOLE.length]; for (const t of [0, 0.5]) rim.push([mix(p[0], q[0], t), mix(p[1], q[1], t)]); }); // prettier-ignore
    const line = rim.map(([x, y]) => { const X = sign(x) * min(abs(x), 0.168); return [X, y, front(X, y, skullD) - 0.011]; }); // prettier-ignore
    H.tube(line, line.map((_, i) => 0.0052 + 0.002 * sin(i * 2.3)), 5, () => HOT, head, true);
    // and it weeps
    for (const [x0, y0, y1, w, dx] of [[-0.084, 4.325, 4.118, 0.0085, -0.012], [-0.04, 4.315, 4.262, 0.006, 0.004], [0.046, 4.3, 4.11, 0.0095, 0.008], [0.1, 4.215, 4.14, 0.007, -0.01], [-0.124, 4.345, 4.2, 0.006, 0.006]]) {
      const N = 12,
        L = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, x = x0 + dx * sin(t * 4), y = mix(y0, y1, t); return [x, y, front(x, y) + 0.001]; }); // prettier-ignore
      H.tube(L, L.map((_, i) => 0.8 * w * (0.62 + 0.25 * sin(i * 1.9) + 0.6 * smooth(0.72, 0.93, i / N)) * (i === N ? 0.2 : 1)), 6, (u) => blend(HOT, [1, 0.4, 0.06], u), head);
    }
  });
  eye(G, H, frame(AT, WIDE), { bone: head, tall: TALL, n: 36, skirt: 0 });
  // a crown: rays cast in gold, standing out of her brow like a sun coming up
  const RAYS = 13;
  for (let i = 0; i < RAYS; i++) {
    const q = (i / (RAYS - 1)) * 2 - 1,
      a = q * 1.5,
      big = i % 2 === 0,
      l = (big ? mix(0.5, 0.26, abs(q) ** 0.8) : 0.2) * (i === 6 ? 1.22 : 1),
      d = unit([sin(a), cos(a) * 1.05, big ? 0.06 : 0.2]),
      A = [sin(a) * 0.168, 4.47 + cos(a) * 0.118, 0.155 - 0.11 * abs(q) ** 2.2];
    G.ray(A, add(A, d, l), big ? 0.03 : 0.018, big ? 0.022 : 0.014, [cos(a), -sin(a), 0], GOLD[0], GOLD[1], head, 0.2);
    if (big && i && i < RAYS - 1) {
      // a drop of fire in the root of each
      H.molten(() => H.ray(add(A, [0, 0, 0.02]), add(add(A, d, l * 0.3), [0, 0, 0.016]), 0.0075, 0.008, [cos(a), -sin(a), 0], HOT, HOT, head, 0.3));
    }
  }
  // the band they stand on, two cords and a row of beads between them
  for (const [k, h, r] of [[1, 0, 0.014], [1.06, 0.034, 0.011]]) {
    const L = Array.from({ length: 21 }, (_, i) => { const q = (i / 20) * 2 - 1, a = q * 1.62; return [sin(a) * 0.178 * k, 4.455 + cos(a) * (0.108 + h), 0.172 - 0.125 * abs(q) ** 2.2 - h * 0.3]; }); // prettier-ignore
    G.tube(L, L.map((_, i) => r * (0.55 + 0.45 * sin((i / 20) * PI))), 6, gold, head);
  }
  /* ---------- eyes in her wings ---------- */
  EYES.forEach(({ at, w, turn }, e) => {
    for (const side of [0, 1]) {
      const s = side ? -1 : 1;
      eye(G, H, frame([at[0] * s, at[1], at[2]], w, [0.1 * s, -0.06, 1], turn * s), { bone: FIRST + e * 2 + side, id: 1 + e * 2 + side, rays: 14, long: 0.55, n: 20, tall: 0.95 });
    }
  });
  const fire = (F) => ({ ...F.mesh, t: F.paint }),
    face = lay(shell(), 'front', { lo: -0.25, hi: 0.1, where: (x, y, z) => (1 - smooth(4.335, 4.36, y)) * smooth(-0.03, -0.012, skullD(x, y, z)) * smooth(-0.004, 0.004, hole(x, y)) });

  /* ---------- the wheel opens its eyes, and hoops turn about it ---------- */
  const W = new Raw(false),
    WF = new Fire(false);
  for (const [i, a] of [1, 3, 5, 7].map((k) => (k / 8) * TAU).entries()) eye(W, WF, frame([sin(a) * 1.25, cos(a) * 1.25, 0.05], 0.155, [0, 0, 1], (sin(a) * cos(a) > 0 ? -1 : 1) * 0.5), { id: 20 + i, n: 20, rays: 12, long: 0.5, tall: 1.05 }); // prettier-ignore
  const ring = (r, w, eyes, spikes, id) => {
    const R = new Raw(false),
      F = new Fire(false),
      at = (a, q, h) => [sin(a) * q, cos(a) * q, h],
      col = (u, f) => blend(...GOLD, f ? 0.55 : 0.85);
    R.metal = 1;
    R.hoop(at, r - w, r - w * 0.28, 0.03, 72, col, 0, { reps: 36 });
    R.hoop(at, r + w * 0.28, r + w, 0.03, 72, col, 0, { reps: 36 });
    // something burns in the channel between them
    F.molten(() => F.hoop(at, r - w * 0.3, r + w * 0.3, 0.012, 72, (u) => blend(RED, HOT, 0.35 + 0.35 * sin(u * TAU * 9) ** 2), 0, { bevel: 0 }));
    for (let i = 0; i < spikes; i++) {
      const a = ((i + 0.5) / spikes) * TAU,
        big = i % 3 === 1;
      R.ray(at(a, r + w * 0.7, 0), at(a, r + w + (big ? 0.34 : 0.13), 0), big ? 0.045 : 0.026, 0.028, [cos(a), -sin(a), 0], ...GOLD, 0, 0.25);
    }
    for (let i = 0; i < eyes; i++) {
      const a = (i / eyes) * TAU;
      eye(R, F, frame(at(a, r, 0.02), 0.15, [0, 0, 1], -a), { id: id + i, n: 20, tall: 1.05, skirt: 0.3, rays: 0 });
    }
    return [bare(R.mesh), fire(F)];
  };
  const [ringA, fireA] = ring(1.62, 0.075, 6, 36, 24),
    [ringB, fireB] = ring(1.3, 0.05, 0, 24, 30);
  return { face: join([face, bare(C.mesh), bare(G.mesh)]), fire: fire(H), watch: bare(W.mesh), watchFire: fire(WF), ringA, fireA, ringB, fireB };
}
