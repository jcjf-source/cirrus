// Florimond, the Well Fed: the first Dawnhart, as large as a house. Written in the same units as the common hart in tools/beasts.mjs;
// js/boss_stag.js poses him and draws him two and a quarter times that size.
import fs from 'fs';
import { sculpt, build, sphere, ell, cap, box, field } from './sculpt.mjs';

const { sin, cos, PI, hypot, max, min, abs, sqrt, atan2, exp } = Math;
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const rgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255].map((v) => lin(v / 255));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = hypot(...a) || 1;
  return a.map((v) => v / l);
};
const smooth = (a, b, v) => {
  const t = max(0, min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
let seed = 7;
const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + (seed / 2147483647) * (b - a);
};

/* ---------- meshes made by hand: far fewer triangles than sculpting for anything long and thin ---------- */
const fresh = () => ({ p: [], n: [], c: [], j: [], w: [], i: [] });
const vert = (M, p, n, c, bones) => {
  M.p.push(...p);
  M.n.push(...n);
  M.c.push(...c);
  for (let a = 0; a < 4; a++) {
    M.j.push(bones[a]?.[0] ?? 0);
    M.w.push(bones[a]?.[1] ?? 0);
  }
  return M.p.length / 3 - 1;
};
const tri = (M, a, b, c) => {
  // wind it to agree with the normals it was given
  const P = (i) => M.p.slice(i * 3, i * 3 + 3),
    N = (i) => M.n.slice(i * 3, i * 3 + 3),
    f = cross(sub(P(b), P(a)), sub(P(c), P(a)));
  if (hypot(...f) < 1e-10) return;
  if (dot(f, add(add(N(a), N(b)), N(c))) >= 0) M.i.push(a, b, c);
  else M.i.push(a, c, b);
};
const merge = (...ms) => {
  const M = fresh();
  for (const m of ms.flat()) {
    const b = M.p.length / 3;
    for (const k of ['p', 'n', 'c', 'j', 'w']) for (const v of m[k]) M[k].push(v);
    for (const v of m.i) M.i.push(v + b);
  }
  return M;
};
const flip = (m, swap = (b) => b) => {
  const M = fresh();
  for (const k of ['p', 'n']) M[k] = m[k].map((v, i) => (i % 3 ? v : -v));
  M.c = [...m.c];
  M.w = [...m.w];
  M.j = m.j.map(swap);
  for (let i = 0; i < m.i.length; i += 3) M.i.push(m.i[i], m.i[i + 2], m.i[i + 1]);
  return M;
};
// round tube through points, one radius per point; a radius of 0 closes to a tip. bone: index, or t => [[bone, weight], ...]
const tube = (pts, rad, n, color, bone = 0, o = {}) => {
  const M = fresh(),
    cols = (Array.isArray(color) ? color : [color, color]).map(rgb),
    L = pts.length,
    bones = typeof bone === 'function' ? bone : () => [[bone, 1]];
  let side = null;
  const rings = pts.map((p, i) => {
    const T = unit(sub(pts[min(L - 1, i + 1)], pts[max(0, i - 1)]));
    side ??= unit(cross(abs(T[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], T));
    side = unit(add(side, T, -dot(side, T)));
    const up = cross(T, side),
      t = i / (L - 1),
      c = mix(cols[0], cols[1], t),
      seg = hypot(...sub(pts[min(L - 1, i + 1)], pts[max(0, i - 1)])),
      slope = (rad[max(0, i - 1)] - rad[min(L - 1, i + 1)]) / seg;
    if (rad[i] === 0) return [vert(M, p, i ? T : T.map((v) => -v), c, bones(t))];
    const [sx, sy] = o.squash ?? [1, 1];
    return [...Array(n)].map((_, k) => {
      const a = (k / n) * 2 * PI + (o.turn ?? 0),
        q = add(
          side.map((v) => v * cos(a) * sx),
          up,
          sin(a) * sy,
        ),
        nn = add(
          side.map((v) => (v * cos(a)) / sx),
          up,
          sin(a) / sy,
        );
      return vert(M, add(p, q, rad[i]), unit(add(unit(nn), T, slope)), c, bones(t));
    });
  });
  for (let i = 0; i < L - 1; i++) {
    const A = rings[i],
      B = rings[i + 1];
    for (let k = 0; k < n; k++) {
      const a = A[k % A.length],
        b = A[(k + 1) % A.length],
        c = B[k % B.length],
        d = B[(k + 1) % B.length];
      if (A.length > 1) tri(M, a, b, d);
      if (B.length > 1) tri(M, a, d, c);
      else if (A.length > 1) tri(M, a, b, c);
    }
  }
  return M;
};
// nearest spot on a finished mesh, with the bones that move it
const nearest = (M, q) => {
  let best = 1e9,
    hit;
  for (let i = 0; i < M.i.length; i += 3) {
    const V = [0, 1, 2].map((k) => M.i[i + k]),
      [A, B, C] = V.map((v) => M.p.slice(v * 3, v * 3 + 3)),
      ab = sub(B, A),
      ac = sub(C, A),
      ap = sub(q, A),
      d00 = dot(ab, ab),
      d01 = dot(ab, ac),
      d11 = dot(ac, ac),
      d20 = dot(ap, ab),
      d21 = dot(ap, ac),
      den = d00 * d11 - d01 * d01 || 1e-12;
    let v = (d11 * d20 - d01 * d21) / den,
      w = (d00 * d21 - d01 * d20) / den;
    v = max(0, min(1, v));
    w = max(0, min(1, w));
    if (v + w > 1) {
      const s = v + w;
      v /= s;
      w /= s;
    }
    const p = add(add(A, ab, v), ac, w),
      d = hypot(...sub(p, q));
    if (d < best) {
      best = d;
      hit = { V, b: [1 - v - w, v, w], p, n: unit(cross(ab, ac)) };
    }
  }
  const acc = {};
  hit.V.forEach((v, k) => {
    for (let a = 0; a < 4; a++) if (M.w[v * 4 + a]) acc[M.j[v * 4 + a]] = (acc[M.j[v * 4 + a]] || 0) + M.w[v * 4 + a] * hit.b[k];
  });
  const top = Object.entries(acc)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4),
    s = top.reduce((a, b) => a + b[1], 0);
  hit.bones = top.map(([b, w]) => [+b, w / s]);
  return hit;
};
const at3 = (P, t) => {
  // a point along a bent line, t from 0 to 1
  const q = t * (P.length - 1),
    i = min(P.length - 2, Math.floor(q));
  return mix(P[i], P[i + 1], q - i);
};
const spline = (P, n) =>
  [...Array(n)].map((_, k) => {
    const q = (k / (n - 1)) * (P.length - 1),
      i = min(P.length - 2, Math.floor(q)),
      u = q - i,
      [a, b, c, d] = [P[max(0, i - 1)], P[i], P[i + 1], P[min(P.length - 1, i + 2)]];
    return b.map(
      (_, x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * u + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * u * u + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * u ** 3),
    );
  });

/* ---------- bones: [parent, x, y, z] ---------- */
const BONES = [],
  B = {};
const bone = (name, up, x, y, z) => {
  B[name] = BONES.length;
  BONES.push([up < 0 ? -1 : B[up], +x.toFixed(4), +y.toFixed(4), +z.toFixed(4)]);
};
bone('pel', -1, 0, 1.44, -0.56);
bone('mid', 'pel', 0, 1.46, -0.12);
bone('chest', 'mid', 0, 1.46, 0.32);
bone('n1', 'chest', 0, 1.58, 0.62);
bone('n2', 'n1', 0, 1.88, 0.86);
bone('n3', 'n2', 0, 2.17, 1.02);
bone('head', 'n3', 0, 2.42, 1.1);
bone('jaw', 'head', 0, 2.36, 1.2);
for (const [n, s] of [['l', 1], ['r', -1]]) {
  bone('ant' + n, 'head', s * 0.1, 2.56, 1.06);
  bone('ear' + n, 'head', s * 0.13, 2.5, 1.02);
  bone('eye' + n, 'head', s * 0.128, 2.455, 1.255);
  bone('f' + n + 0, 'chest', s * 0.23, 1.26, 0.44);
  bone('f' + n + 1, 'f' + n + 0, s * 0.23, 0.58, 0.485);
  bone('f' + n + 2, 'f' + n + 1, s * 0.23, 0.17, 0.47);
  bone('h' + n + 0, 'pel', s * 0.22, 1.32, -0.61);
  bone('h' + n + 1, 'h' + n + 0, s * 0.24, 0.9, -0.55);
  bone('h' + n + 2, 'h' + n + 1, s * 0.23, 0.6, -0.92);
  bone('h' + n + 3, 'h' + n + 2, s * 0.23, 0.17, -0.835);
  bone('fr' + n, 'mid', s * 0.3, 1.62, -0.1); // the fringe on each flank
} // prettier-ignore
bone('tail', 'pel', 0, 1.52, -0.96);
bone('mane', 'n1', 0, 1.6, 0.86);

/* ---------- colour ---------- */
const PORC = [0xdcc8e6, 0xfffafa],
  WHITE = 0xfffafa,
  GILT = [0xb06a18, 0xffd36a],
  SKIN = 0xffe6da,
  MOSS = [0x2f6a52, 0x8fc476];

/* ---------- the body ---------- */
const shag = (x, y, z) => 0.03 * abs(sin(x * 30 + sin(y * 7) * 1.4)) * smooth(0.25, -0.25, y);
const pair = (n, i) => [B[n + 'l' + i], B[n + 'r' + i]];
const trunk = [
  // a very well fed animal: great barrel, deep chest, high withers, heavy quarters
  ell(0.355, 0.39, 0.47, { p: [0, 1.32, -0.55], color: PORC, bone: B.pel }),
  ell(0.39, 0.42, 0.52, { p: [0, 1.25, -0.1], color: PORC, bone: B.mid, k: 0.16 }),
  ell(0.375, 0.49, 0.45, { p: [0, 1.3, 0.36], color: PORC, bone: B.chest, k: 0.16 }),
  ell(0.16, 0.22, 0.36, { p: [0, 1.72, 0.24], color: WHITE, bone: B.chest, k: 0.18 }),
  // haunches and shoulders
  ell(0.16, 0.38, 0.27, { p: [0.235, 1.3, 0.44], r: [0.25, 0, 0.1], color: PORC, bone: pair('f', 0), mirror: true, k: 0.07 }),
  ell(0.19, 0.42, 0.33, { p: [0.225, 1.24, -0.62], r: [-0.3, 0, 0.1], color: PORC, bone: pair('h', 0), mirror: true, k: 0.07 }),
  // forelegs: a real elbow, a square knee, a long cannon, a sloping pastern
  cap([0.25, 1.12, 0.4], [0.23, 0.62, 0.48], 0.135, 0.07, { color: [0xffffff, 0xf0e2f0], bone: pair('f', 0), mirror: true, k: 0.08 }),
  ell(0.05, 0.075, 0.07, { p: [0.26, 1.0, 0.3], color: WHITE, bone: pair('f', 0), mirror: true, k: 0.07 }),
  ell(0.078, 0.095, 0.083, { p: [0.23, 0.58, 0.495], color: 0xffe3b0, bone: pair('f', 1), mirror: true, k: 0.03 }),
  cap([0.23, 0.55, 0.48], [0.23, 0.2, 0.468], 0.054, 0.046, { color: [0xf0e2f0, 0xffcf86], bone: pair('f', 1), mirror: true, k: 0.03 }),
  cap([0.23, 0.55, 0.445], [0.23, 0.2, 0.435], 0.026, 0.024, { color: [0xe6d2ea, 0xf0b860], bone: pair('f', 1), mirror: true, k: 0.02 }),
  ell(0.066, 0.066, 0.076, { p: [0.23, 0.185, 0.465], color: 0xffc04e, bone: pair('f', 2), mirror: true, k: 0.02 }),
  // hind legs: stifle forward, hock back
  cap([0.24, 1.1, -0.54], [0.245, 0.88, -0.53], 0.21, 0.14, { color: [0xffffff, 0xf6ecf6], bone: pair('h', 0), mirror: true, k: 0.08 }),
  cap([0.245, 0.92, -0.55], [0.23, 0.62, -0.9], 0.13, 0.062, { color: [0xf6ecf6, 0xf0e2f0], bone: pair('h', 1), mirror: true, k: 0.06 }),
  ell(0.062, 0.1, 0.075, { p: [0.23, 0.61, -0.935], r: [0.3, 0, 0], color: 0xffe3b0, bone: pair('h', 2), mirror: true, k: 0.03 }),
  cap([0.23, 0.58, -0.92], [0.23, 0.2, -0.84], 0.06, 0.047, { color: [0xf0e2f0, 0xffcf86], bone: pair('h', 2), mirror: true, k: 0.03 }),
  ell(0.066, 0.066, 0.076, { p: [0.23, 0.18, -0.835], color: 0xffc04e, bone: pair('h', 3), mirror: true, k: 0.02 }),
  // neck
  cap([0, 1.5, 0.5], [0, 1.88, 0.84], 0.32, 0.225, { color: PORC, bone: B.n1, k: 0.16 }),
  cap([0, 1.88, 0.86], [0, 2.17, 1.0], 0.215, 0.17, { color: PORC, bone: B.n2, k: 0.07 }),
  cap([0, 2.17, 1.0], [0, 2.42, 1.08], 0.165, 0.14, { color: [0xffffff, 0xffffff], bone: B.n3, k: 0.06 }),
  cap([0, 1.52, -0.98], [0, 1.6, -1.2], 0.09, 0.03, { color: [0xffffff, 0xffe0a8], bone: B.tail, k: 0.05 }),
];
const wob = (x, z) => 0.1 * sin(z * 8 + 1) + 0.07 * sin(z * 17 + x * 6) + 0.05 * sin(z * 31);
const mossEdge = (x, z) => 1.42 + wob(abs(x), z) + 0.35 * smooth(-0.75, -1.05, z) + 0.6 * smooth(0.72, 1.0, z);
// what the moss covers is left out, so it can never poke through
const body = {
  cell: 0.021,
  tris: 2320,
  span: 1.7,
  center: [0, 1.2, 0],
  ao: 0.85,
  soft: 0.05,
  prims: trunk,
  keep: (p) => p[2] > 0.93 || p[2] < -1.08 || p[1] < mossEdge(p[0], p[2]) + 0.05,
};
// the beard of the neck: heavy locks, gilded where they have been stroked
const lock = (A, C, D, r, bones) =>
  tube(spline([A, C, D], 4), [r * 0.55, r, r * 0.72, 0], 5, [0xe9d6ec, 0xffffff, 0xf2b64a].slice(1), (t) => bones(t), { squash: [1.25, 0.6] });
const mane = [];
for (let row = 0; row < 5; row++) {
  const u = row / 4,
    c = at3([[0, 1.36, 0.62], [0, 1.72, 0.84], [0, 2.2, 1.06]], u), // prettier-ignore
    R = 0.31 - u * 0.15,
    n = 7 - (row >> 1);
  for (let i = 0; i < n; i++) {
    const a = ((i + (row % 2 ? 0.5 : 0)) / (n - 0.5) - 0.5) * 3.3,
      L = (0.36 + 0.12 * cos(a)) * (1 - u * 0.35) * rnd(0.85, 1.15),
      out = [sin(a), 0, cos(a)],
      p0 = add(add(c, out, R * 0.9), [0, 0.06, 0]),
      p1 = add(add(c, out, R * 1.16), [0, -L * 0.45, 0]),
      p2 = add(add(c, out, R * 1.06), [rnd(-0.04, 0.04), -L, 0]),
      nb = row < 2 ? B.chest : row < 4 ? B.n1 : B.n2;
    mane.push(lock(p0, p1, p2, 0.075 - u * 0.018, (t) => [[nb, 1 - t * 0.8], [B.mane, t * 0.8]])); // prettier-ignore
  }
}
// cloven gold hooves
const hoof = (x, z, b) =>
  [-1, 1].map((s) =>
    tube([[x + s * 0.031, 0.165, z], [x + s * 0.043, 0.05, z + 0.05], [x + s * 0.043, 0, z + 0.062]], [0.045, 0.066, 0.07], 6, [0xffd878, 0x9a4f14], b, { squash: [0.7, 1.3] }),
  ); // prettier-ignore
const dew = (x, z, b) => [-1, 1].map((s) => tube([[x + s * 0.04, 0.2, z - 0.06], [x + s * 0.045, 0.14, z - 0.1]], [0.022, 0], 4, 0xc07a22, b)); // prettier-ignore
const hooves = ['l', 'r'].flatMap((n, i) => {
  const x = i ? -0.23 : 0.23;
  return [...hoof(x, 0.47, B['f' + n + 2]), ...hoof(x, -0.835, B['h' + n + 3]), ...dew(x, 0.45, B['f' + n + 2]), ...dew(x, -0.86, B['h' + n + 3])];
});

/* ---------- the head: a courteous mask of a face ---------- */
const HP = [0, 2.42, 1.14];
const head = {
  cell: 0.0115,
  tris: 700,
  span: 0.62,
  center: [0, 2.4, 1.3],
  ao: 0.7,
  soft: 0.02,
  prims: [
    ell(0.142, 0.14, 0.18, { p: [0, 2.44, 1.14], color: [0xeadcf0, 0xffffff], bone: B.head }),
    ell(0.1, 0.05, 0.1, { p: [0, 2.555, 1.1], color: 0xffffff, bone: B.head, k: 0.05 }),
    cap([0, 2.45, 1.24], [0, 2.3, 1.66], 0.108, 0.06, { color: [0xffffff, 0xffffff], bone: B.head, k: 0.07 }),
    ell(0.026, 0.02, 0.2, { p: [0, 2.475, 1.42], r: [0.34, 0, 0], color: 0xffd884, bone: B.head, k: 0.03 }), // a gilded blaze
    ell(0.066, 0.05, 0.052, { p: [0, 2.305, 1.69], color: 0x7a3b3a, bone: B.head, k: 0.025 }),
    ell(0.017, 0.012, 0.03, { p: [0.034, 2.31, 1.73], color: 0x2a0d18, bone: B.head, mirror: true, sub: true, k: 0.01 }),
    // cheek and brow, and the socket the eye sits in
    ell(0.05, 0.07, 0.09, { p: [0.088, 2.38, 1.2], color: 0xffffff, bone: B.head, mirror: true, k: 0.05 }),
    ell(0.034, 0.03, 0.082, { p: [0.105, 2.52, 1.245], r: [0.42, 0.2, 0], color: 0xffffff, bone: B.head, mirror: true, k: 0.03 }),
    ell(0.04, 0.042, 0.062, { p: [0.145, 2.455, 1.255], r: [0.35, 0.2, 0], color: 0x9b3b2a, bone: B.head, mirror: true, sub: true, k: 0.02 }),
  ],
};
const jaw = {
  cell: 0.012,
  tris: 150,
  span: 0.5,
  center: [0, 2.3, 1.4],
  ao: 0.6,
  prims: [
    cap([0, 2.345, 1.2], [0, 2.245, 1.6], 0.07, 0.036, { color: [0xeadcf0, 0xfff0ea], bone: B.jaw }),
    ell(0.034, 0.026, 0.05, { p: [0, 2.236, 1.62], color: WHITE, bone: B.jaw, k: 0.02 }),
  ],
};
const ear = (() => {
  // a leaf shape, cupped
  const M = fresh(),
    o = [0.14, 2.5, 1.02],
    d = unit([0.95, 0.12, -0.2]),
    f = unit([0.15, -0.35, 0.9]),
    u = unit(cross(f, d)),
    w = [0.02, 0.075, 0.085, 0.055, 0],
    cs = [0xffffff, 0xffffff, 0xffeeda, 0xffd9a0, 0xf0b050].map(rgb);
  w.forEach((v, i) => {
    const c = add(add(o, d, i * 0.085), u, -i * i * 0.004);
    for (const s of [-1, 0, 1])
      vert(M, add(add(c, u, s * v), f, s ? 0.03 * (v / 0.08) : -0.02), unit(add(f, u, s * 0.5)), s ? cs[i] : rgb(0xf0a89a), [[B.earl, 1]]);
  });
  for (let i = 0; i < 4; i++)
    for (const s of [0, 1]) {
      const a = i * 3 + s;
      tri(M, a, a + 1, a + 4);
      tri(M, a, a + 4, a + 3);
    }
  return M;
})();
// swaps every left bone for its twin
const TWIN = {};
for (const k in B) {
  const m = k.match(/^(ant|ear|eye|fr|f|h)([lr])(\d?)$/);
  if (m) TWIN[B[k]] = B[m[1] + (m[2] === 'l' ? 'r' : 'l') + m[3]];
}
const other = (b) => TWIN[b] ?? b;

/* ---------- the antlers: an orchard, grafted on. Under the blossom every branch is an arm and every twig a hand ---------- */
// main beam and tines, given for his left
const BEAM = [[0.09, 2.54, 1.06], [0.34, 2.8, 0.93], [0.68, 2.98, 0.82], [1.08, 3.17, 0.82], [1.4, 3.46, 0.95], [1.5, 3.82, 1.13]]; // prettier-ignore
const TINES = [
  // from, middle, wrist, where the palm looks, size
  [[0.2, 2.67, 1.0], [0.33, 2.8, 1.32], [0.36, 3.02, 1.54], [0, 0.2, 1], 0.95],
  [[0.4, 2.84, 0.9], [0.36, 3.1, 0.66], [0.24, 3.42, 0.5], [0.3, 0.3, -1], 0.95],
  [[0.6, 2.95, 0.84], [0.62, 3.28, 0.95], [0.56, 3.62, 1.06], [-0.3, 0, 1], 1.1],
  [[0.92, 3.09, 0.81], [1.22, 3.08, 0.55], [1.56, 3.22, 0.36], [0.3, 1, 0], 1.05],
  [[1.12, 3.2, 0.83], [1.04, 3.52, 0.68], [1.0, 3.92, 0.6], [-1, 0, 0.3], 1.15],
  [[1.36, 3.42, 0.93], [1.66, 3.5, 1.1], [1.88, 3.7, 1.36], [0, 0.5, 1], 1.05],
  [[1.47, 3.7, 1.07], [1.54, 3.86, 1.13], [1.6, 4.04, 1.14], [1, 0.1, 0.2], 1.2],
]; // prettier-ignore
const HANDS = []; // [bone, knuckles, the axis the fingers curl about]
const hand = (M, o, d, q, s, root, fing, wrist = 0.036) => {
  // o wrist, d along the hand, q out of the palm, s size
  d = unit(d);
  q = unit(add(q, d, -dot(q, d)));
  const w = unit(cross(d, q)),
    P = (a, b, c) => add(add(add(o, d, a * s), w, b * s), q, c * s),
    c0 = [SKIN, 0xfff6ee],
    palm = tube([P(-0.02, 0, 0), P(0.05, 0.004, 0), P(0.115, 0.004, 0), P(0.135, 0.004, 0)], [wrist, 0.05 * s, 0.056 * s, 0.04 * s], 6, c0, root, {
      squash: [1.25, 0.62],
    });
  // the tube's own side axis is arbitrary: rebuild its cross section flat to the palm
  for (let i = 0; i < palm.p.length; i += 3) {
    const v = sub(palm.p.slice(i, i + 3), o),
      a = dot(v, d);
    let b = dot(v, w),
      c = dot(v, q);
    const r = hypot(b, c) || 1e-6,
      th = atan2(c, b),
      flat = smooth(-0.02, 0.05, a / s);
    b = r * cos(th) * (1 + 0.35 * flat);
    c = r * sin(th) * (1 - 0.42 * flat);
    const n = unit(add(add([0, 0, 0], w, cos(th) / (1 + 0.35 * flat)), q, sin(th) / (1 - 0.42 * flat)));
    for (let k = 0; k < 3; k++) {
      palm.p[i + k] = o[k] + d[k] * a + w[k] * b + q[k] * c;
      palm.n[i + k] = n[k];
    }
  }
  M.push(palm);
  [[-0.047, 0.125, -0.13], [-0.016, 0.15, -0.03], [0.017, 0.142, 0.05], [0.048, 0.11, 0.16]].forEach(([b, L, sp]) => {
    const p0 = [0.115, b, 0],
      f = (t, c) => P(p0[0] + L * t * cos(sp), p0[1] + L * t * sin(sp), c);
    M.push(tube([f(0, 0), f(0.45, 0.012), f(0.8, 0.034), f(1.04, 0.062)], [0.0165 * s, 0.0165 * s, 0.0135 * s, 0], 4, [0xfff6ee, 0xf0b070], (t) => [[t ? fing : root, 1]], { turn: 0.78 }));
  }); // prettier-ignore
  M.push(tube([P(0.03, -0.045, 0.004), P(0.075, -0.09, 0.024), P(0.115, -0.105, 0.05), P(0.145, -0.1, 0.072)], [0.022 * s, 0.019 * s, 0.0145 * s, 0], 4, [0xfff6ee, 0xf0b070], root, { turn: 0.78 })); // prettier-ignore
  return { k: P(0.115, 0, 0), w: w.map((v) => -v), palm: P(0.12, 0, 0.075) };
};
const antler = [];
antler.push(tube(spline(BEAM, 11), [0.1, 0.082, 0.074, 0.086, 0.072, 0.062, 0.076, 0.062, 0.052, 0.06, 0.036], 7, GILT, B.antl));
// where one arm of the beam ends and grips the next
for (const t of [0.22, 0.5, 0.76]) {
  const c = at3(spline(BEAM, 21), t),
    d = unit(sub(at3(spline(BEAM, 21), t + 0.03), at3(spline(BEAM, 21), t - 0.03))),
    u = unit(cross(d, [0, 1, 0.2])),
    v = cross(d, u),
    R = 0.082 - t * 0.028;
  for (let i = 0; i < 4; i++) {
    const o = add(c, d, (i - 1.5) * 0.036),
      a0 = -0.9 + i * 0.12;
    antler.push(
      tube(
        [0, 1, 2, 3].map((k) => add(add(o, u, cos(a0 + k * 0.95) * R), v, sin(a0 + k * 0.95) * R)),
        [0.019, 0.022, 0.018, 0],
        4,
        [0xf3c98e, 0xffeedd],
        B.antl,
      ),
    );
  }
}
const palms = [];
for (const [a, b, c, q, s] of TINES) {
  const P = spline([a, b, c], 5),
    i = BONES.length,
    r = 0.056;
  antler.push(tube(P, [r * 0.9, r * 1.12, r * 1.02, r * 0.8, 0.036], 5, [0xb8741c, 0xfff0e6], B.antl));
  BONES.push([B.antl, 0, 0, 0]);
  const h = hand(antler, c, sub(P[4], P[3]), q, s, B.antl, i);
  BONES[i] = [B.antl, ...h.k.map((v) => +v.toFixed(4))];
  HANDS.push([i, h.w.map((v) => +v.toFixed(3)), 0]);
  palms.push(h.palm);
}
const nh = HANDS.length;
for (let k = 0; k < nh; k++) {
  const [b, w] = HANDS[k],
    [, x, y, z] = BONES[b],
    i = BONES.length;
  BONES.push([B.antr, -x, y, z]);
  TWIN[b] = i;
  HANDS.push([i, [w[0], -w[1], -w[2]], 1]);
}

/* ---------- what people have hung there ---------- */
const HANG = [[[0.72, 2.95, 0.83], 0.34], [[1.3, 3.33, 0.9], 0.44], [[1.3, 3.05, 0.5], 0.3]]; // prettier-ignore
const hangs = [],
  lampGlow = [],
  LAMPS = [];
HANG.forEach(([p, L], k) => {
  const i = BONES.length,
    y = p[1] - L;
  BONES.push([B.antl, ...p]);
  LAMPS.push(i);
  hangs.push(
    tube([add(p, [0, 0.03, 0]), [p[0], y + 0.1, p[2]]], [0.008, 0.008], 3, 0x8a2f3a, i),
    tube([[p[0], y + 0.13, p[2]], [p[0], y + 0.085, p[2]], [p[0], y + 0.08, p[2]]], [0.02, 0.07, 0.04], 6, [0xffd873, 0xb8741c], i),
    tube([[p[0], y - 0.08, p[2]], [p[0], y - 0.1, p[2]], [p[0], y - 0.12, p[2]]], [0.05, 0.062, 0], 6, 0xc8872a, i),
    tube([[p[0], y - 0.11, p[2]], [p[0] + 0.01, y - 0.2, p[2]], [p[0], y - 0.31, p[2]]], [0.012, 0.024, 0.008], 4, [0xd8455a, 0xff8f7a], i),
  ); // prettier-ignore
  lampGlow.push(tube([[p[0], y + 0.08, p[2]], [p[0], y + 0.03, p[2]], [p[0], y - 0.04, p[2]], [p[0], y - 0.085, p[2]]], [0.05, 0.095, 0.09, 0.045], 7, k % 2 ? [0xff8a3c, 0xffd27a] : [0xff6a5a, 0xffb27a], i)); // prettier-ignore
});
for (const i of [...LAMPS]) {
  const [, x, y, z] = BONES[i];
  TWIN[i] = BONES.length;
  LAMPS.push(BONES.length);
  BONES.push([B.antr, -x, y, z]);
}

/* ---------- moss: he has stood still for a long time ---------- */
const solidTrunk = trunk.filter((_, i) => i < 6 || i > 15);
const mossSkin = (x, y, z) => {
  const c = smooth(0.0, 0.3, z),
    p = smooth(-0.15, -0.5, z),
    n = smooth(0.5, 0.75, z),
    low = smooth(1.6, 1.25, y) * (1 - smooth(0.25, 0.5, abs(z + 0.1)));
  const a = smooth(1.75, 2.0, y) * n,
    b = smooth(2.05, 2.3, y) * n;
  return {
    [B.chest]: c * (1 - n),
    [B.n1]: n - a,
    [B.n2]: a - b,
    [B.n3]: b,
    [B.pel]: p,
    [B.mid]: max(0, 1 - c - p) * (1 - low * 0.7),
    [x > 0 ? B.frl : B.frr]: low * 0.6,
  };
};
const moss = {
  cell: 0.022,
  tris: 760,
  span: 1.4,
  center: [0, 1.6, -0.1],
  ao: 0.5,
  skin: mossSkin,
  prims: [
    field(
      (x, y, z) => {
        let d = 1e3;
        for (const q of solidTrunk) {
          const e = q.dist(x, y, z),
            k = q.k || 0.001,
            h = max(k - abs(d - e), 0) / k;
          d = min(d, e) - (h * h * k) / 4;
        }
        const edge = mossEdge(x, z),
          lump = 0.012 * sin(x * 34) * sin(z * 31 + y * 12) + 0.01 * sin(z * 57 + x * 20);
        return max(d - 0.042 - lump - 0.02 * smooth(1.4, 1.8, y), edge - y, z - 1.0) * 0.8;
      },
      [1.15, 1.9],
      { color: MOSS },
    ),
  ],
  keep: (p, n) => n[1] > -0.75 || p[1] > 1.6,
};
const vines = [];
for (let i = 0; i < 9; i++) {
  const z = -0.62 + i * 0.125,
    y = 1.44 + wob(0.36, z),
    x = 0.375 + 0.02 * sin(i),
    L = [0.2, 0.34, 0.16, 0.42, 0.26, 0.38, 0.18, 0.3, 0.22][i];
  vines.push(tube([[x - 0.03, y + 0.06, z], [x + 0.02, y - L * 0.5, z + 0.01], [x + 0.005, y - L, z]], [0.022, 0.028, 0], 3, [0x5a9a62, 0xa6d27e], (t) => [[B.frl, 0.35 + t * 0.65], [z > -0.1 ? B.chest : B.pel, 0.65 - t * 0.65]])); // prettier-ignore
}
// little gifts along his back: a five-petalled flower lies flat on whatever it is given
const flower = (o, n, s, cols, bones, turn = 0) => {
  const M = fresh(),
    [c0, c1] = cols.map(rgb);
  n = unit(n);
  const u = unit(cross(n, abs(n[1]) > 0.9 ? [1, 0, 0.2] : [0, 1, 0])),
    v = cross(n, u),
    P = (a, r, h) => add(add(add(o, u, cos(a) * r), v, sin(a) * r), n, h),
    m = vert(M, add(o, n, s * 0.12), n, rgb(0xffc24a), bones);
  for (let i = 0; i < 5; i++) {
    const a = turn + (i / 5) * 2 * PI,
      e = (da, r, h, c) =>
        vert(M, P(a + da, s * r, s * h), unit(add(n, P(a + da, 0.25, 0), 0).map((q, k) => n[k] + (P(a + da, 0.35, 0)[k] - o[k]))), c, bones),
      l = e(-0.5, 0.72, 0.22, c1),
      r = e(0.5, 0.72, 0.22, c1),
      t = e(0, 1.05, 0.3, c0);
    tri(M, m, l, t);
    tri(M, m, t, r);
  }
  return M;
};

/* ---------- blossom ---------- */
const PUFF = [
  [0.36, 3.06, 1.5, 0.23], [0.26, 3.42, 0.5, 0.25], [0.56, 3.6, 1.02, 0.29], [0.5, 3.14, 0.74, 0.2], [0.98, 3.28, 0.78, 0.26],
  [1.52, 3.22, 0.4, 0.29], [1.0, 3.86, 0.62, 0.31], [1.42, 3.62, 1.0, 0.25], [1.84, 3.66, 1.32, 0.28], [1.58, 4.02, 1.12, 0.28], [0.72, 3.4, 0.56, 0.2],
]; // prettier-ignore
// a dark heart to each puff, and blossom packed so close over it that hardly any shows
const hearts = PUFF.map(([x, y, z, r], k) => {
  const M = build([{ cell: 0.04, tris: 46, span: 0.45, center: [x, y, z], ao: 0, prims: [ell(r * 0.93, r * 0.74, r * 0.93, { p: [x, y, z], color: [0xd05688, 0xffa8c6], disp: (a, b, c) => 0.03 * sin(a * 19 + k) * sin(c * 17 + b * 15) })] }]);
  M.j = M.j.map((_, i) => (i % 4 ? 0 : B.antl));
  M.w = M.w.map((_, i) => (i % 4 ? 0 : 1));
  return M;
}); // prettier-ignore
const puffs = merge(hearts);
const petals = [];
PUFF.forEach(([x, y, z, r], k) => {
  const n = Math.round(9 + r * 14);
  for (let i = 0; i < n; i++) {
    const h = 0.97 - (i / (n - 1)) * 1.6,
      a = i * 2.4 + k * 1.7,
      q = sqrt(max(0, 1 - h * h)),
      d = [sin(a) * q, h, cos(a) * q],
      o = add([x, y, z], [d[0] * r * 0.95, d[1] * r * 0.76, d[2] * r * 0.95]),
      t = [[0xffffff, 0xffe4ec], [0xffffff, 0xffcbdb], [0xffeef3, 0xffa9c4], [0xffc4d6, 0xf07aa2]][min(3, Math.floor((1 - h) * 1.75 + rnd(0, 0.9)))]; // prettier-ignore
    petals.push(
      [...o, ...unit(add(d, [rnd(-0.25, 0.25), 0.15, rnd(-0.25, 0.25)])), r * rnd(0.54, 0.68), a % 6.283].map((v) => +v.toFixed(3)).concat(t),
    ); // opened up when the game loads
  }
});
const leaves = [];
for (const [x, y, z, r] of PUFF.filter((_, i) => i % 2 === 0))
  for (let i = 0; i < 2; i++) {
    const a = i * 2.6 + x * 5,
      d = unit([sin(a), -0.35, cos(a)]),
      s = unit(cross(d, [0, 1, 0])),
      o = add([x, y, z], d, r * 0.95),
      M = fresh(),
      n = unit([d[0] * 0.3, 1, d[2] * 0.3]),
      b = [[B.antl, 1]],
      p = [o, add(add(o, d, 0.09), s, 0.05), add(o, d, 0.21), add(add(o, d, 0.09), s, -0.05)].map((v, k) =>
        vert(M, v, n, rgb(k === 2 ? 0xb8e08a : 0x3f9068), b),
      );
    tri(M, p[0], p[1], p[2]);
    tri(M, p[0], p[2], p[3]);
    leaves.push(M);
  }

/* ---------- a rope of bells and flowers round his neck ---------- */
const collar = [],
  C0 = [0, 1.66, 0.7],
  Cd = unit([0, 0.62, 0.5]),
  Cu = [1, 0, 0],
  Cv = unit(cross(Cd, Cu)),
  Cat = (a, r = 0.33) => add(add(add(C0, Cu, sin(a) * r * 0.98), Cv, -cos(a) * r * 1.12), Cd, -0.1 * (0.5 - 0.5 * cos(a + PI)));
{
  const n = 14,
    P = [...Array(n + 1)].map((_, i) => Cat((i / n) * 2 * PI));
  collar.push(tube(P, P.map(() => 0.034), 4, 0xd8455a, B.n1)); // prettier-ignore
  for (let i = 0; i < 9; i++) {
    const a = PI + (i - 4) * 0.42,
      o = Cat(a, 0.37),
      nn = unit(sub(Cat(a, 0.5), Cat(a, 0.3)));
    if (i % 2)
      collar.push(tube([add(o, [0, 0.0, 0]), add(o, [0, -0.05, 0]), add(o, [0, -0.11, 0]), add(o, [0, -0.125, 0])], [0.012, 0.045, 0.06, 0], 6, [0xffe08a, 0xc47f22], B.n1)); // prettier-ignore
    else collar.push(flower(add(o, nn, 0.02), nn, 0.1, [0xffffff, 0xffa8c4], [[B.n1, 1]], i));
  }
}

/* ---------- put him together ---------- */
const flesh = build([body, head, jaw]);
const mossM = build([moss]);
const gifts = [[0.12, -0.45], [-0.16, -0.7], [0.2, 0.1], [-0.2, -0.15], [0.05, 0.42], [-0.12, 0.2], [0.24, -0.25], [-0.06, -0.92]].map(([x, z], i) => {
  const h = nearest(mossM, [x, 2.2, z]);
  return flower(add(h.p, [0, 0.01, 0]), add([x * 0.8, 1, 0], [0, 0, 0]), i % 3 ? 0.085 : 0.11, i % 2 ? [0xffffff, 0xffc2d6] : [0xfff2c8, 0xffc86a], h.bones, i);
}); // prettier-ignore
// the first `line` triangles of each get an outline; ant, bloom, glow and fire are his left half and are mirrored when loaded
const skin = merge(flesh, hooves, mossM);
skin.line = skin.i.length / 3;
const rest = merge(mane, vines, flip(merge(vines), other), collar, gifts),
  ant = merge(antler, ear, hangs);
const join = (a, b) => Object.assign(merge(a, b), { line: a.line ?? a.i.length / 3 });
const bodyM = join(skin, rest);
const bloom = join(puffs, merge(leaves));

const fruitAt = [[0.52, 2.86, 0.98], [0.86, 2.98, 0.9], [1.16, 3.04, 0.66], [0.3, 3.2, 0.62], [1.58, 3.4, 1.18], [1.74, 3.02, 0.4], [0.74, 3.42, 1.1]]; // prettier-ignore
const ball = (p, r, c, b, n = 6) =>
  tube([add(p, [0, r, 0]), add(p, [0, r * 0.55, 0]), add(p, [0, -r * 0.4, 0]), add(p, [0, -r, 0])], [0, r * 0.88, r * 0.94, 0], n, c, b);
const eye = merge(
  tube([[0.112, 2.468, 1.205], [0.135, 2.47, 1.23], [0.132, 2.45, 1.29], [0.112, 2.435, 1.32]], [0, 0.034, 0.032, 0], 5, [0xff6a1e, 0xffa03a], B.eyel),
); // prettier-ignore
const glow = merge(
  lampGlow,
  fruitAt.map((p) => ball(p, 0.062, [0xffc85a, 0xff7a3c], B.antl)),
  eye,
);
// a flame for every palm: seen once the blossom is gone
const flame = (p, h, r, b) => tube([add(p, [0, -h * 0.2, 0]), add(p, [0, h * 0.12, 0]), add(p, [h * 0.06, h * 0.5, 0]), add(p, [-h * 0.03, h, 0])], [0, r, r * 0.6, 0], 5, [0xff6a1e, 0xffe08a], b); // prettier-ignore
const fire = merge(palms.map((p, i) => flame(add(p, [0, 0.03, 0]), 0.2, 0.042, HANDS[i][0])));

/* ---------- simple shapes in two poses, drawn many at a time and blended between them ---------- */
const plain = (M) => ({ ...M, j: [], w: [] });
// what grows out of the floor: an arm. Pose a is a closed bud, pose b an open hand
const ROOT = [[0.3, -0.3, 0], [0.12, 0.35, 0.05], [0, 1.1, -0.06], [0.04, 1.9, 0.1], [0, 2.55, 0.42]]; // prettier-ignore
const arm = (curl) => {
  const M = [],
    P = spline(ROOT, 8);
  M.push(tube(P, [0.36, 0.25, 0.2, 0.17, 0.2, 0.19, 0.145, 0.1], 7, [0x9c5a16, 0xffd880], 0));
  for (const [a, L] of [[0.8, 0.7], [3.0, 0.6], [5.0, 0.75]]) M.push(tube([[0.18 + sin(a) * 0.1, 0.35, cos(a) * 0.1], [0.24 + sin(a) * L * 0.6, 0.14, cos(a) * L * 0.6], [0.25 + sin(a) * L, -0.08, cos(a) * L]], [0.12, 0.08, 0.02], 4, [0xb06a18, 0x8a4a12], 0)); // prettier-ignore
  const d = unit(sub(P[7], P[6])),
    H = [];
  const h = hand(H, P[7], d, [0, -0.4, 1], 2.7, 0, 1, 0.1),
    m = merge(H),
    // the two finger joints are bent by hand here
    c = cos(curl),
    s = sin(curl),
    ax = h.w;
  for (let i = 0; i < m.p.length / 3; i++)
    if (m.j[i * 4] === 1) {
      const dist = hypot(...sub(m.p.slice(i * 3, i * 3 + 3), h.k)),
        k = min(1.6, 0.6 + dist * 2.4),
        C = cos(curl * k),
        S = sin(curl * k);
      for (const key of ['p', 'n']) {
        const o = key === 'p' ? h.k : [0, 0, 0],
          v = sub(m[key].slice(i * 3, i * 3 + 3), o),
          r = add(add(v.map((q) => q * C), cross(ax, v), S), ax, dot(ax, v) * (1 - C)); // prettier-ignore
        for (let a = 0; a < 3; a++) m[key][i * 3 + a] = o[a] + r[a];
      }
    }
  return plain(merge(M, m));
};
// a running deer built from tubes, so both poses have the same corners
const runner = (o) => {
  const col = o.col,
    T = (P, r, c = [0, 1], n = 6, sq) => tube(P, r, n, [col[c[0]], col[c[1]]], 0, sq ? { squash: sq } : {}),
    sp = o.spine, // rump, loin, chest, base of the neck, poll, nose
    M = [
      T(spline([add(sp[0], unit(sub(sp[0], sp[1])), 0.2), sp[0], sp[1], sp[2], sp[3]], 8), [0, 0.2, 0.25, 0.23, 0.23, 0.28, 0.24, 0.16].map((r) => r * o.fat), [1, 1], 7),
      T([sp[3], mix(sp[3], sp[4], 0.5), sp[4]], [0.19 * o.fat, 0.13, 0.095], [1, 1]),
      T([add(sp[4], [0, 0.03, -0.13]), add(sp[4], [0, 0.03, -0.03]), mix(sp[4], sp[5], 0.55), sp[5], add(sp[5], [0, 0, 0.02])], o.young ? [0, 0.15, 0.085, 0.05, 0] : [0, 0.115, 0.075, 0.03, 0], o.young ? [1, 2] : [1, 0], 7),
      ...(o.young ? [1, -1].map((s) => tube([[0.115 * s, 0.03, 0.03], [0.13 * s, 0.025, 0.07], [0.1 * s, 0.01, 0.12]].map((q) => add(sp[4], q)), [0, 0.034, 0], 5, 0x140810)) : []),
      ...(o.young ? [tube([add(sp[5], [0, 0.03, -0.01]), add(sp[5], [0, 0.015, 0.035])], [0.032, 0], 5, 0x1c0c10)] : []),
      T([sp[0], add(sp[0], [0, 0.16, -0.24]), add(sp[0], [0, 0.28, -0.36])], [0.06, 0.055, 0], [1, 1], 4),
    ]; // prettier-ignore
  o.legs.forEach(([hip, knee, hock, toe], i) => {
    const x = (i % 2 ? -0.13 : 0.13) * o.fat;
    M.push(T([[hip[0] + 0.12, hip[1]], hip, knee, hock, toe].map((q, j) => [j ? x : x * 0.6, ...q]), [0, 0.13 * o.fat, 0.075 * sqrt(o.fat), 0.042, 0.045], [1, 0], 5));
  }); // prettier-ignore
  for (const s of [1, -1]) {
    const e = add(sp[4], [s * (o.young ? 0.09 : 0.07), o.young ? 0.11 : 0.07, -0.02]),
      w = o.young ? 1.45 : 1;
    M.push(T([e, add(e, [s * 0.13 * w, 0.05 * w, -0.04]), add(e, [s * 0.24 * w, 0.06 * w, -0.07])], [0.02, 0.05 * w, 0], [1, 1], 4, [1, 0.5]));
    if (!o.horns) continue;
    const a = [[0, 0, 0], [0.18, 0.2, -0.16], [0.42, 0.42, -0.2], [0.5, 0.75, -0.02]].map(([x, y, z]) => add(e, [s * x, y, z])); // prettier-ignore
    M.push(T(spline(a, 5), [0.04, 0.036, 0.032, 0.026, 0], [1, 2], 4));
    for (const [q, t] of [[0.25, [0.06, 0.28, 0.2]], [0.55, [0.02, 0.36, 0.1]], [0.7, [0.26, 0.18, -0.16]]]) {
      const b = at3(a, q);
      M.push(T([b, add(b, [s * t[0], t[1], t[2]])], [0.03, 0], [1, 2], 3));
    } // prettier-ignore
  }
  return plain(merge(M));
};
const GHOST = { col: [0xf0482a, 0xffa43a, 0xffe9a8], fat: 1, horns: true };
const reach = runner({
  ...GHOST,
  spine: [[0, 1.3, -0.62], [0, 1.4, -0.15], [0, 1.4, 0.42], [0, 1.56, 0.66], [0, 1.98, 1.14], [0, 1.72, 1.52]],
  legs: [[[1.2, 0.45], [0.98, 0.85], [0.98, 1.2], [0.8, 1.5]], [[1.2, 0.45], [0.86, 0.72], [0.74, 1.05], [0.5, 1.25]], [[1.2, -0.6], [0.95, -0.86], [0.88, -1.3], [0.6, -1.62]], [[1.2, -0.6], [0.88, -0.74], [0.72, -1.14], [0.42, -1.4]]],
}); // prettier-ignore
const tuck = runner({
  ...GHOST,
  spine: [[0, 1.26, -0.5], [0, 1.52, -0.08], [0, 1.44, 0.36], [0, 1.52, 0.62], [0, 1.88, 1.12], [0, 1.6, 1.48]],
  legs: [[[1.2, 0.4], [0.8, 0.42], [0.62, 0.12], [0.5, -0.1]], [[1.2, 0.4], [0.84, 0.52], [0.52, 0.34], [0.4, 0.1]], [[1.16, -0.46], [0.84, -0.12], [0.52, -0.16], [0.2, 0.12]], [[1.16, -0.46], [0.86, -0.2], [0.5, -0.36], [0.12, -0.14]]],
}); // prettier-ignore
// what was at the bottom of it all: one small, plain, thin fawn
const FAWN = { col: [0x4a2c22, 0xa8714a, 0xf6e6cf], fat: 0.7, young: 1 };
const stand = runner({
  ...FAWN,
  spine: [[0, 1.18, -0.42], [0, 1.24, -0.1], [0, 1.2, 0.26], [0, 1.32, 0.42], [0, 1.66, 0.62], [0, 1.5, 0.9]],
  legs: [[[1.12, 0.3], [0.74, 0.32], [0.64, 0.33], [0, 0.32]], [[1.12, 0.3], [0.74, 0.36], [0.64, 0.38], [0, 0.4]], [[1.1, -0.4], [0.82, -0.32], [0.56, -0.56], [0, -0.48]], [[1.1, -0.4], [0.82, -0.36], [0.56, -0.62], [0, -0.56]]],
}); // prettier-ignore
const bound = runner({
  ...FAWN,
  spine: [[0, 1.24, -0.46], [0, 1.34, -0.1], [0, 1.36, 0.3], [0, 1.5, 0.46], [0, 1.84, 0.7], [0, 1.72, 1.0]],
  legs: [[[1.22, 0.34], [0.98, 0.6], [0.8, 0.5], [0.6, 0.3]], [[1.22, 0.34], [0.92, 0.56], [0.74, 0.44], [0.55, 0.22]], [[1.14, -0.44], [0.9, -0.64], [0.74, -1.0], [0.46, -1.34]], [[1.14, -0.44], [0.86, -0.6], [0.68, -0.94], [0.36, -1.24]]],
}); // prettier-ignore
for (const M of [stand, bound])
  for (let i = 0; i < M.p.length; i += 3) {
    // spots, and a pale belly
    const [, y, z] = stand.p.slice(i, i + 3);
    if (y > 1.22 && z < 0.4 && (i / 3) % 3 === 0) M.c.splice(i, 3, ...rgb(0xf6e6cf));
    if (y < 1.12 && y > 0.98) M.c.splice(i, 3, ...rgb(0xe8d2b8));
  }
for (const [a, b] of [[reach, tuck], [stand, bound]]) if (a.i.length !== b.i.length) console.warn('poses differ', a.i.length, b.i.length); // prettier-ignore
const bud = arm(1.35),
  open = arm(0.05);
for (const M of [reach, tuck, stand, bound, bud, open]) ((M.j = []), (M.w = []));
for (const [a, b] of [[bud, open], [reach, tuck], [stand, bound]]) b.i = a.i; // prettier-ignore

for (const M of [bodyM, ant, bloom, glow, fire]) M.w = M.w.map((v) => v || 0);
console.log(
  'antlers',
  (ant.i.length / 3) * 2,
  'mane',
  merge(mane).i.length / 3,
  'moss',
  mossM.i.length / 3,
  'puffs',
  (puffs.i.length / 3) * 2,
  'fire',
  fire.i.length / 3,
);
sculpt('boss_stag', { skin: bodyM, ant, bloom, glow, fire }, { skinned: true });
const file = new URL('../js/mesh/boss_stag.js', import.meta.url),
  big = fs.readFileSync(file, 'utf8');
sculpt('boss_stag', { bud, open, reach, tuck, stand, bound });
const small = fs.readFileSync(file, 'utf8');
// one file: the skinned parts, the simple ones and the bones
const grab = (s) => JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
const all = { ...grab(big), ...grab(small) };
for (const [a, b] of [['open', 'bud'], ['tuck', 'reach'], ['bound', 'stand']]) all[a].i = all[b].i; // prettier-ignore
fs.writeFileSync(
  file,
  `// Made by tools/. Do not edit by hand.\nexport const RIG = ${JSON.stringify({ bones: BONES, at: B, hands: HANDS, lamps: LAMPS, twin: BONES.map((_, i) => other(i)), line: { skin: bodyM.line, bloom: bloom.line }, flowers: petals })};\nexport default ${JSON.stringify(all)};\n`,
);
console.log('file', (fs.statSync(file).size / 1024) | 0, 'KB', BONES.length, 'bones');
