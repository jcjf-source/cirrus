// The Dawnhart: a stag of porcelain that broke and was mended with light, in black barding. Writes js/mesh/hart.js, moved by js/hart.js
// It follows concept-art/mobs/turnarounds/turnaround_04_dawnhart.jpg
import { sculpt, build, ell, cap, box, eval1 } from './sculpt.mjs';
import { Raw, chain, engraved, rgb, mix, ss as smooth, add, sub, dot, cross, unit, TAU } from './raw.mjs';
import { coarse } from './many.mjs';

const { sin, cos, PI, hypot, max, min, abs, sqrt, atan2, exp } = Math;
let seed = 7;
const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + (seed / 2147483647) * (b - a);
};

/* ---------- meshes made by hand: far fewer triangles than sculpting for anything long and thin ---------- */
let metal = 0; // 1 for whatever is made next to shine like metal
const fresh = () => ({ p: [], n: [], c: [], m: [], j: [], w: [], i: [] });
const vert = (M, p, n, c, bones, cut = [0, 0]) => {
  M.p.push(...p);
  M.n.push(...n);
  M.c.push(...c);
  M.m.push(...cut, metal);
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
    for (const k of ['p', 'n', 'c', 'm', 'j', 'w']) for (const v of m[k]) M[k].push(v);
    for (const v of m.i) M.i.push(v + b);
  }
  return M;
};
const flip = (m, swap = (b) => b) => {
  const M = fresh();
  for (const k of ['p', 'n']) M[k] = m[k].map((v, i) => (i % 3 ? v : -v));
  M.c = [...m.c];
  M.m = [...m.m];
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
const ring = (R, r, seg, sides, color, bone, place) => {
  const M = fresh(),
    c = rgb(color);
  for (let i = 0; i < seg; i++)
    for (let k = 0; k < sides; k++) {
      const a = (i / seg) * 2 * PI,
        b = (k / sides) * 2 * PI + 0.5,
        n = [cos(b) * sin(a), sin(b), cos(b) * cos(a)];
      vert(M, place([(R + r * cos(b)) * sin(a), r * sin(b), (R + r * cos(b)) * cos(a)]), sub(place(n), place([0, 0, 0])), c, [[bone, 1]]);
    }
  for (let i = 0; i < seg; i++)
    for (let k = 0; k < sides; k++) {
      const q = (x, y) => (x % seg) * sides + (y % sides);
      tri(M, q(i, k), q(i + 1, k), q(i + 1, k + 1));
      tri(M, q(i, k), q(i + 1, k + 1), q(i, k + 1));
    }
  return M;
};
// a sheet: f(u, v) => point, both 0..1; double sided in the game
const sheet = (f, nu, nv, col, bones, outward, cut) => {
  const M = fresh(),
    e = 0.004;
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = i / nu,
        v = j / nv,
        p = f(u, v);
      let n = unit(cross(sub(f(u + e, v), f(u - e, v)), sub(f(u, v + e), f(u, v - e))));
      if (dot(n, outward(p, u, v)) < 0) n = n.map((q) => -q);
      vert(M, p, n, col(u, v, p), bones(u, v, p), cut?.(u, v));
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      if ((i + j) % 2) {
        tri(M, a, a + 1, a + nu + 2);
        tri(M, a, a + nu + 2, a + nu + 1);
      } else {
        tri(M, a, a + 1, a + nu + 1);
        tri(M, a + 1, a + nu + 2, a + nu + 1);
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
// a mended crack: a jagged ribbon laid on a finished mesh, tapering to nothing
const crack = (M, way, w, step = 0.1, jag = 0.035, color = [0xf08a1c, 0xe8600c]) => {
  const pts = [];
  for (let i = 0; i < way.length - 1; i++) {
    const n = max(1, Math.round(hypot(...sub(way[i + 1], way[i])) / step));
    for (let k = 0; k < n; k++) {
      const q = add(way[i], sub(way[i + 1], way[i]), k / n);
      pts.push(k ? q.map((v) => v + rnd(-jag, jag)) : q);
    }
  }
  pts.push(way.at(-1));
  const H = pts.map((q) => nearest(M, q)),
    R = fresh(),
    cs = color.map(rgb);
  H.forEach((h, i) => {
    const T = unit(sub(H[min(H.length - 1, i + 1)].p, H[max(0, i - 1)].p)),
      s = unit(cross(T, h.n)),
      t = i / (H.length - 1),
      ww = w * (1 - t * 0.85) * (i % 2 ? 0.75 : 1.1),
      up = add(h.p, h.n, 0.012),
      c = mix(cs[0], cs[1], t);
    vert(R, add(up, s, ww / 2), h.n, c, h.bones);
    vert(R, add(up, s, -ww / 2), h.n, c, h.bones);
    if (i) {
      const a = i * 2 - 2;
      tri(R, a, a + 1, a + 3);
      tri(R, a, a + 3, a + 2);
    }
  });
  return R;
};

/* ---------- Dawnhart ---------- */
// bones, matching HART in js/hart.js
const B = { pel: 0, mid: 1, chest: 2, n1: 3, n2: 4, n3: 5, n4: 6, head: 7, fr: 8, fl: 9, F: [10, 13], H: [16, 19], tail: 22, hang: [23, 24] };
const PORC = [0xb9afa2, 0xfffcf6],
  WHITE = 0xfffdf8,
  // metal is laid out darker than it will look: its shine is added in js/gfx.js
  GOLD = [0x6a4a1e, 0xd8a856],
  TRIM = [0x6c5430, 0xb8965a],
  IRON = [0x17161a, 0x38363c],
  LK = [0x5c4826, 0xa88a54];
const mirrored = (s, p) => [p[0] * s, p[1], p[2]];
// a smooth line through a few points, n times as many of them; radii (one per point) go along
const curve = (pts, rad, n) => {
  const P = [],
    R = [],
    at = (A, i, t, f) => {
      const [a, b, c, d] = [i - 1, i, i + 1, i + 2].map((k) => A[max(0, min(A.length - 1, k))]);
      return f(a, b, c, d, t);
    },
    h = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
  for (let i = 0; i < pts.length - 1; i++)
    for (let k = 0; k < n; k++) {
      P.push([0, 1, 2].map((q) => at(pts, i, k / n, (a, b, c, d, t) => h(a[q], b[q], c[q], d[q], t))));
      R.push(rad[i] + (rad[i + 1] - rad[i]) * (k / n));
    }
  P.push(pts.at(-1));
  R.push(rad.at(-1));
  return [P, R];
};
// in metal
const cast = (f) => {
  metal = 1;
  const r = f();
  metal = 0;
  return r;
};
// a plate of black iron: f(u, v) => point, u across and v along. Engraved, `reps` leaves from side to side, with bronze round its edges
const plate = (f, nu, nv, bone, outward, { reps = 3, wire = 0.013, ends = false } = {}) =>
  cast(() => {
    const out = (p, k) => add(p, unit(outward(p)), k),
      edge = (g, n) => {
        const E = Array.from({ length: n + 1 }, (_, i) => out(g(i / n), 0.004));
        return tube(E, Array(n + 1).fill(wire), 4, TRIM, bone);
      };
    return [
      sheet(f, nu, nv, (u, v) => mix(...IRON, 0.35 + 0.5 * v), () => [[bone, 1]], outward, (u, v) => engraved(abs(((u * reps) % 2) - 1), 0.08 + v * 0.84)),
      ...[0, 1].map((v) => edge((u) => f(u, v), nu)),
      ...(ends ? [0, 1].map((u) => edge((v) => f(u, v), nv)) : []),
    ];
  });
// a flat blade of the barding, sweeping to a point
const blade = (a, b, c, w, bone) => cast(() => tube(...curve([a, b, c], [w, w * 0.7, 0], 2), 4, [IRON[1], GOLD[1]], bone, { squash: [1, 0.36], turn: PI / 4 }));
const bell = (R, p, k, bone) =>
  R.tube([[0, 0.03], [0, 0], [0, -0.05], [0, -0.085], [0, -0.1]].map(([x, y]) => add(p, [x, y * k, 0])), [0.008, 0.024, 0.034, 0.042, 0.056].map((r) => r * k), 7, (u) => mix(GOLD[1], GOLD[0], u * 0.7), bone);

/* ---------- the porcelain is covered in a web of mended cracks, drawn in js/filigree.js: a place in it for every point ---------- */
// the upper half of that picture; k metres of deer across it. What faces forwards or back is unrolled sideways, or the lines would smear there
const unroll = (z) => 0.8 * (smooth(-0.5, -0.9, z) - smooth(0.05, 0.6, z));
const web = (m, [z0, y0], k = 2.05) => {
  const back = (t) => 1 - abs((((t % 2) + 2) % 2) - 1); // past the edge of the picture, back the way it came
  for (let i = 0; i < m.p.length / 3; i++) {
    if (m.m[i * 3 + 2]) continue;
    const [x, y, z] = m.p.slice(i * 3, i * 3 + 3);
    m.m[i * 3] = max(0.01, min(0.99, back((z - z0 + abs(x) * unroll(z)) / k)));
    m.m[i * 3 + 1] = 0.5 + 0.5 * max(0.01, min(0.99, back((y - y0 + abs(x) * 0.15) / (k / 2))));
  }
  return m;
};

const leg = (base, i) => [base[0] + i, base[1] + i];
const trunk = {
  cell: 0.02,
  tris: 2700,
  span: 2,
  center: [0, 1, 0],
  ao: 0.8,
  soft: 0.05,
  prims: [
    // deep chest, tucked waist, high withers
    ell(0.25, 0.3, 0.42, { p: [0, 1.32, -0.52], color: PORC, bone: B.pel }),
    ell(0.225, 0.26, 0.46, { p: [0, 1.33, -0.12], color: PORC, bone: B.mid, k: 0.16 }),
    ell(0.265, 0.4, 0.4, { p: [0, 1.3, 0.32], color: PORC, bone: B.chest, k: 0.16 }),
    ell(0.12, 0.17, 0.32, { p: [0, 1.6, 0.26], color: WHITE, bone: B.chest, k: 0.16 }),
    ell(0.17, 0.3, 0.2, { p: [0, 1.34, 0.6], color: PORC, bone: B.chest, k: 0.14 }),
    ell(0.075, 0.13, 0.1, { p: [0.09, 1.16, 0.66], color: PORC, bone: B.chest, k: 0.08, mirror: true }), // breast, in two
    // shoulders and haunches
    ell(0.115, 0.32, 0.2, { p: [0.205, 1.28, 0.42], r: [0.28, 0, 0.1], color: PORC, bone: leg(B.F, 0), mirror: true, k: 0.07 }),
    ell(0.07, 0.16, 0.1, { p: [0.245, 1.08, 0.34], r: [-0.35, 0, 0], color: PORC, bone: leg(B.F, 0), mirror: true, k: 0.06 }),
    ell(0.14, 0.36, 0.27, { p: [0.19, 1.24, -0.58], r: [-0.3, 0, 0.1], color: PORC, bone: leg(B.H, 0), mirror: true, k: 0.08 }),
    ell(0.08, 0.2, 0.1, { p: [0.25, 1.1, -0.4], r: [-0.25, 0, 0], color: PORC, bone: leg(B.H, 0), mirror: true, k: 0.07 }),
    // forelegs: a thick forearm, a knuckle of a knee, a cannon with its tendon behind
    cap([0.21, 1.08, 0.4], [0.2, 0.66, 0.435], 0.108, 0.058, { color: [0xffffff, 0xf2ece2], bone: leg(B.F, 0), mirror: true, k: 0.07 }),
    ell(0.06, 0.13, 0.07, { p: [0.225, 0.92, 0.45], color: WHITE, bone: leg(B.F, 0), mirror: true, k: 0.05 }),
    ell(0.063, 0.082, 0.07, { p: [0.2, 0.59, 0.455], color: WHITE, bone: leg(B.F, 1), mirror: true, k: 0.03 }),
    cap([0.2, 0.55, 0.445], [0.2, 0.2, 0.44], 0.044, 0.038, { color: [0xf4eee4, 0xeee6da], bone: leg(B.F, 1), mirror: true, k: 0.035 }),
    cap([0.2, 0.52, 0.405], [0.2, 0.2, 0.4], 0.02, 0.022, { color: 0xe6dccd, bone: leg(B.F, 1), mirror: true, k: 0.03 }),
    ell(0.053, 0.058, 0.062, { p: [0.2, 0.175, 0.425], color: 0xf4ece0, bone: leg(B.F, 2), mirror: true, k: 0.03 }),
    // hind legs: stifle forward, hock back
    cap([0.21, 1.08, -0.5], [0.21, 0.88, -0.49], 0.17, 0.115, { color: [0xffffff, 0xf4eee4], bone: leg(B.H, 0), mirror: true, k: 0.08 }),
    cap([0.21, 0.9, -0.5], [0.2, 0.62, -0.82], 0.108, 0.05, { color: [0xfaf4ea, 0xf2ece2], bone: leg(B.H, 1), mirror: true, k: 0.06 }),
    cap([0.2, 0.92, -0.66], [0.2, 0.66, -0.89], 0.05, 0.022, { color: 0xeee6da, bone: leg(B.H, 1), mirror: true, k: 0.05 }), // the cord above the hock
    ell(0.053, 0.082, 0.064, { p: [0.2, 0.61, -0.86], r: [0.3, 0, 0], color: WHITE, bone: leg(B.H, 2), mirror: true, k: 0.035 }),
    cap([0.2, 0.58, -0.845], [0.2, 0.2, -0.775], 0.047, 0.039, { color: [0xf4eee4, 0xeee6da], bone: leg(B.H, 2), mirror: true, k: 0.035 }),
    ell(0.053, 0.058, 0.062, { p: [0.2, 0.17, -0.765], color: 0xf4ece0, bone: leg(B.H, 2), mirror: true, k: 0.03 }),
  ],
};
const body = web(build([trunk]), [-1.0, 0.05]);
// cloven hooves, black and polished, and the small ones behind them
const hoof = (x, z, bone) => [
  ...[-1, 1].map((s) => tube([[x + s * 0.024, 0.16, z - 0.005], [x + s * 0.033, 0.07, z + 0.03], [x + s * 0.036, 0, z + 0.055]], [0.036, 0.046, 0.054], 6, [0x4a4038, 0x0f0c0b], bone, { squash: [0.7, 1.25] })),
  ...[-1, 1].map((s) => tube([[x + s * 0.03, 0.17, z - 0.045], [x + s * 0.034, 0.12, z - 0.07]], [0.016, 0], 4, 0x1a1513, bone)),
];
const hooves = [1, -1].flatMap((s, i) => [...hoof(s * 0.2, 0.43, B.F[i] + 2), ...hoof(s * 0.2, -0.765, B.H[i] + 2)]);

/* ---------- the neck: one long muscle, plated down the back ---------- */
const N = [
    [0, 1.42, 0.52],
    [0, 1.72, 0.74],
    [0, 2.02, 0.89],
    [0, 2.31, 0.98],
    [0, 2.58, 1.03],
  ],
  NR = [0.27, 0.205, 0.165, 0.138, 0.12],
  along = (t) => {
    const i = min(3, max(0, Math.floor(t)));
    return add(N[i], sub(N[i + 1], N[i]), t - i);
  },
  thick = (t) => {
    const i = min(3, max(0, Math.floor(t)));
    return NR[i] + (NR[i + 1] - NR[i]) * (t - i);
  },
  NT = [-0.35, 0, 0.35, 0.7, 1, 1.35, 1.7, 2, 2.35, 2.7, 3, 3.5, 4.05];
const neck = web(
  tube(
    NT.map(along),
    NT.map((t) => thick(max(0, t)) * (t < 0 ? 0.9 : 1)),
    14,
    [0xf4eee4, WHITE],
    (u) => chain([B.chest, B.n1, B.n1 + 1, B.n1 + 2, B.n1 + 3, B.head], max(0, NT[Math.round(u * (NT.length - 1))] + 0.6)),
    { squash: [0.86, 1.1] },
  ),
  [0.1, 1.3],
  1.7,
);
const crest = [0, 1, 2, 3].flatMap((i) => {
  // each plate wraps the back of its own joint and overlaps the next; it stands up behind
  const T = unit(sub(N[i + 1], N[i])),
    b0 = cross(T, [1, 0, 0]),
    b = b0[2] > 0 ? b0.map((q) => -q) : b0,
    f = (u, v) => {
      const s = u * 2 - 1,
        a = s * 1.55,
        t = i + 0.02 + (v * 0.98 + 0.12) * (1 - 0.35 * abs(s)) + 0.12 * abs(s),
        r = thick(t) + 0.03 + 0.045 * (1 - v) * (1 - s * s * 0.5),
        c = along(t);
      return add([c[0] + sin(a) * r * 0.9, c[1], c[2]], b, cos(a) * r * 1.12);
    },
    top = f(0.5, 0.05),
    k = 1 - i * 0.14;
  return [
    ...plate(f, 12, 3, B.n1 + i, (p) => sub(p, along(i + 0.5)), { reps: 6, wire: 0.011 }),
    blade(add(top, T, 0.06), add(add(top, b, 0.07 * k), T, -0.01), add(add(top, b, 0.17 * k), T, 0.1 * k), 0.07 * k, B.n1 + i),
  ];
});

/* ---------- the head, in two halves that can part ---------- */
const HALF = { span: 0.7, center: [0, 2.6, 1.2], ao: 0.7 },
  only = (m, bone) => ({ ...m, j: m.j.map((_, i) => (i % 4 ? 0 : bone)), w: m.w.map((_, i) => (i % 4 ? 0 : 1)) }),
  skull = [
    ell(0.112, 0.125, 0.165, { p: [0, 2.63, 1.09], color: PORC }),
    cap([0, 2.615, 1.18], [0, 2.485, 1.53], 0.09, 0.052, { color: [0xfffdf8, 0xf6efe4], k: 0.08 }),
    cap([0, 2.68, 1.17], [0, 2.545, 1.46], 0.045, 0.032, { color: WHITE, k: 0.05 }), // the bridge of the nose
    cap([0, 2.53, 1.14], [0, 2.435, 1.47], 0.07, 0.034, { color: 0xe6dccd, k: 0.04 }), // jaw
    ell(0.045, 0.085, 0.09, { p: [0.068, 2.55, 1.13], r: [0.35, 0, 0], color: PORC, k: 0.05 }), // cheek
    ell(0.054, 0.045, 0.045, { p: [0, 2.5, 1.56], color: 0x1d1716, k: 0.018 }), // nose
    ell(0.014, 0.014, 0.02, { p: [0.03, 2.497, 1.6], color: 0x050404, sub: true, k: 0.006 }),
    ell(0.034, 0.024, 0.075, { p: [0.088, 2.69, 1.185], r: [0.45, 0.28, 0], color: WHITE, k: 0.03 }), // brow
    ell(0.032, 0.036, 0.055, { p: [0.108, 2.64, 1.215], r: [0.4, 0.3, 0], color: 0x6a5444, sub: true, k: 0.02 }),
    box(0.6, 1.4, 1.4, 0, { p: [-0.302, 2.6, 1.2], sub: true }),
  ],
  half = web(only(build([{ ...HALF, cell: 0.0105, tris: 620, prims: skull }]), B.fr), [0.7, 2.3], 1.15),
  // ears held out to the sides, warm inside
  ear = only(
    build([
      {
        ...HALF,
        cell: 0.0105,
        tris: 190,
        span: 0.8,
        prims: [
          ell(0.155, 0.074, 0.036, { p: [0.225, 2.735, 1.0], r: [0.1, 0.35, 0.28], color: [0xf2eadf, WHITE] }),
          ell(0.115, 0.05, 0.03, { p: [0.245, 2.742, 1.028], r: [0.1, 0.35, 0.28], color: 0x9a6a58, sub: true, k: 0.012 }),
        ],
      },
    ]),
    B.fr,
  ),
  other = (b) => (b === B.fr ? B.fl : b),
  head = [half, ear].flatMap((m) => [m, flip(m, other)]);

/* ---------- antlers: a heavy beam that runs out and back, then climbs, dividing as it goes ---------- */
const beam = [
    [0.07, 2.72, 1.05],
    [0.2, 2.86, 0.95],
    [0.48, 2.98, 0.82],
    [0.78, 3.12, 0.73],
    [1.0, 3.36, 0.72],
    [1.08, 3.68, 0.82],
    [1.0, 4.0, 0.96],
  ],
  // [from, mid, tip, radius]
  tine = [
    [[0.14, 2.8, 1.0], [0.23, 2.94, 1.22], [0.2, 3.24, 1.32], 0.043],
    [[0.34, 2.93, 0.88], [0.42, 3.12, 1.0], [0.36, 3.46, 1.04], 0.044],
    [[0.62, 3.04, 0.77], [0.68, 3.34, 0.78], [0.58, 3.78, 0.8], 0.048],
    [[0.84, 3.16, 0.73], [1.1, 3.2, 0.58], [1.3, 3.46, 0.48], 0.042],
    [[1.02, 3.42, 0.73], [1.26, 3.52, 0.82], [1.42, 3.86, 0.88], 0.04],
    [[1.08, 3.6, 0.79], [0.94, 3.82, 0.68], [0.88, 4.12, 0.62], 0.036],
    [[1.24, 3.5, 0.8], [1.36, 3.52, 0.94], [1.46, 3.68, 1.06], 0.026],
    [[0.66, 3.3, 0.78], [0.78, 3.46, 0.66], [0.8, 3.68, 0.58], 0.026],
  ],
  onBeam = (t) => {
    const i = min(5, Math.floor(t));
    return add(beam[i], sub(beam[i + 1], beam[i]), t - i);
  };
const antler = cast(() =>
    merge(
      tube([[0.05, 2.68, 1.07], [0.085, 2.735, 1.04], [0.1, 2.752, 1.03]], [0.085, 0.1, 0.07], 8, GOLD[0], B.head), // the burr
      tube(...curve(beam, [0.076, 0.068, 0.063, 0.062, 0.05, 0.034, 0], 3), 7, [0x7a5626, 0xe8bc6c], B.head),
      ...tine.map(([a, b, c, r]) => tube(...curve([a, b, c], [r, r * 0.74, 0], 3), 5, [0x9a7030, 0xf6cf84], B.head)),
    ),
  ),
  antlers = [antler, flip(antler)];

// chains: swagged from tine to tine, and hung with bells and little suns that swing on their own
const swag = new Raw();
swag.metal = 1;
for (const s of [1, -1]) {
  const X = (p) => mirrored(s, p),
    hb = B.hang[s > 0 ? 0 : 1];
  for (const [a, b, d] of [
    [1.3, 2.5, 0.2],
    [2.5, 3.6, 0.24],
  ])
    swag.links(X(onBeam(a)), X(onBeam(b)), d, 0.014, ...LK, B.head, 0.056);
  swag.links(X(tine[3][1]), X(tine[4][1]), 0.2, 0.014, ...LK, B.head, 0.056);
  for (const [p, l, what] of [
    [onBeam(1.9), 0.42, 'sun'],
    [onBeam(3.1), 0.3, 'bell'],
    [tine[4][1], 0.34, 'bell'],
    [tine[3][1], 0.46, 'sun'],
  ]) {
    const e = add(X(p), [0, -l, 0]);
    swag.links(X(p), e, 0, 0.012, ...LK, hb, 0.05);
    if (what === 'bell') bell(swag, add(e, [0, -0.03, 0]), 1.2, hb);
    else {
      const c = add(e, [0, -0.09, 0]);
      swag.tube(Array.from({ length: 14 }, (_, i) => add(c, [sin((i / 14) * TAU) * 0.08, cos((i / 14) * TAU) * 0.08, 0])), 0.011, 4, () => rgb(GOLD[1]), hb, true);
      for (const [x, y] of [[1, 0], [-1, 0], [0, -1]])
        swag.ray(add(c, [x * 0.07, y * 0.07, 0]), add(c, [x * 0.15, y * (y ? 0.22 : 0), 0]), 0.018, 0.011, [y, x, 0], ...GOLD, hb, 0.3);
    }
  }
}

/* ---------- barding, laid on the finished body: cast a line out from the spine at height 1.3 and stand off the skin a little ---------- */
const D = (x, y, z) => eval1(trunk.prims, x, y, z),
  march = (o, d, lift) => {
    let r = 0.8;
    for (let i = 0; i < 90; i++) {
      const k = D(...add(o, d, r));
      if (k < 0.001 || r < 0.02) break;
      r -= k * 0.7;
    }
    return add(o, d, r + lift);
  },
  skin = (z, a, lift = 0.03) => march([0, 1.3, max(-0.84, z)], [sin(a), cos(a), 0], lift),
  spine = (p) => [p[0], p[1] - 1.3, 0],
  // half as long at the sides as on the back, ending in a point, with a barb on the way down
  saddle = (z0, z1, A, slant = 0, barb = 0.3) => (u, v) => {
    const s = u * 2 - 1,
      e = abs(s),
      w = (1 - e ** 3) * (1 - 0.25 * e) + barb * max(0, 1 - abs(e - 0.72) * 7),
      m = (z0 + z1) / 2 + slant * e;
    return skin(m + (v - 0.5) * (z1 - z0) * w, s * A, 0.03 + 0.035 * v * (1 - e));
  };
const barding = [
  ...plate(saddle(0.62, 0.14, 1.8, 0.02), 18, 4, B.chest, spine, { reps: 6 }),
  ...plate(saddle(0.16, -0.26, 1.75, 0.02), 18, 4, B.mid, spine, { reps: 6 }),
  ...plate(saddle(-0.42, -0.84, 1.25, -0.02), 16, 4, B.pel, spine, { reps: 6 }),
  // breast band, dipping to a point over the heart
  ...plate(
    (u, v) => {
      const s = u * 2 - 1,
        y = 1.27 - 0.3 * max(0, 1 - abs(s) * 2.4) * v + 0.12 * abs(s) + (0.5 - v) * 0.19;
      return march([0, y, 0.3], [sin(s * 1.75), 0, cos(s * 1.75)], 0.035);
    },
    18,
    3,
    B.chest,
    (p) => [p[0], 0, p[2] - 0.3],
    { reps: 6 },
  ),
];
// the hind edge of each plate flares into blades
for (const [z, l, w, b] of [
  [0.2, 0.22, 0.1, B.chest],
  [-0.2, 0.18, 0.09, B.mid],
  [-0.62, 0.22, 0.1, B.pel],
  [-0.82, 0.18, 0.08, B.pel],
])
  for (const a of [0, 0.62, -0.62]) {
    const p = skin(z, a, 0.02),
      k = l * (a ? 0.75 : 1),
      up = [sin(a) * 0.8, cos(a), 0];
    barding.push(blade(add(p, [0, 0, 0.05]), add(add(p, up, k * 0.5), [0, 0, -0.03]), add(add(p, up, k), [0, 0, -k * 0.75]), w * (a ? 0.8 : 1), b));
  }
const kit = new Raw();
kit.metal = 1;
const by = (z) => (z > 0.14 ? B.chest : z > -0.34 ? B.mid : B.pel);
for (const s of [1, -1]) {
  // chains slung along the flank, one below the other
  for (const [z0, a0, z1, a1, d] of [
    [0.36, 1.5, 0.0, 1.45, 0.3],
    [0.36, 1.5, 0.0, 1.45, 0.52],
    [-0.06, 1.45, -0.6, 1.25, 0.3],
    [-0.06, 1.45, -0.6, 1.25, 0.55],
  ]) {
    const P = Array.from({ length: 9 }, (_, i) => {
      const t = i / 8;
      return skin(z0 + (z1 - z0) * t, s * (a0 + (a1 - a0) * t + d * 4 * t * (1 - t)), 0.024);
    });
    for (let i = 0; i < 8; i++) kit.links(P[i], P[i + 1], 0, 0.014, ...LK, by((P[i][2] + P[i + 1][2]) / 2), 0.056);
  }
  // a strap of lames down each side with chains off its end; a drop from the shoulder and the hip
  for (let i = 0; i < 4; i++) {
    const p = skin(-0.04, s * (1.72 + i * 0.12), 0.042);
    kit.ray(add(p, [0, 0.07, 0]), add(p, [0, -0.1, 0]), 0.08 - i * 0.008, 0.02, [0, 0, 1], IRON[1], TRIM[1], B.mid, 0.4);
  }
  const q = skin(-0.04, s * 2.12, 0.06);
  for (const z of [-0.025, 0.025]) kit.links(add(q, [0, 0.02, z]), add(q, [s * 0.02, -0.22, z * 0.6]), 0, 0.012, ...LK, B.mid, 0.05);
  kit.ray(add(q, [s * 0.02, -0.2, 0]), add(q, [s * 0.02, -0.38, 0]), 0.05, 0.02, [0, 0, 1], ...GOLD, B.mid, 0.4);
  for (const [z, a, b] of [
    [0.4, 1.62, B.chest],
    [-0.64, 1.28, B.pel],
  ]) {
    const p = skin(z, s * a, 0.05),
      e = add(p, [s * 0.02, -0.17, 0]);
    kit.links(p, e, 0, 0.014, ...LK, b, 0.056);
    kit.ray(e, add(e, [0, -0.18, 0]), 0.042, 0.034, [0, 0, 1], ...GOLD, b, 0.35);
  }
  kit.links([s * 0.19, 2.02, 0.88], [0, 1.78, 1.05], 0.03, 0.014, ...LK, B.n1 + 1, 0.056); // round the throat
}
kit.ray([0, 1.8, 1.05], [0, 1.64, 1.03], 0.06, 0.02, [1, 0, 0], ...GOLD, B.n1 + 1, 0.4);
// the tail: a brush of long white hair
const tail = new Raw();
for (let i = 0; i < 9; i++) {
  const a = (i / 9) * TAU,
    l = 1 - (i % 3) * 0.13;
  tail.tube(
    [
      [sin(a) * 0.025, 1.5 + cos(a) * 0.025, -0.86],
      [sin(a) * 0.07, 1.47 + cos(a) * 0.05, -1.0],
      [sin(a) * 0.085, 1.34 + cos(a) * 0.045, -1.1],
      [sin(a) * 0.05, 1.32 - 0.22 * l, -1.13 - cos(a) * 0.03],
    ],
    [0.03, 0.045, 0.036, 0.001],
    4,
    (u, n) => mix(0xb9afa2, WHITE, 0.6 + 0.5 * n[1] + 0.2 * abs(n[0])),
    B.tail,
  );
}

const edge = merge(body, hooves, neck, crest, head, antlers, barding),
  M = merge(edge, tail.mesh, kit.mesh, swag.mesh);

/* ---------- what burns: thin halos on the tines, the eyes, and the worst of the cracks ---------- */
const halo = (c, r, tx, tz) =>
  ring(r, 0.008, 26, 3, 0xffb850, B.head, (p) => {
    const y = p[1] * cos(tx) - p[2] * sin(tx),
      z = p[1] * sin(tx) + p[2] * cos(tx);
    return [c[0] + p[0] * cos(tz) - y * sin(tz), c[1] + p[0] * sin(tz) + y * cos(tz), c[2] + z];
  });
const lights = merge(halo([0.38, 3.36, 1.03], 0.12, 0.35, 0.25), halo([1.03, 3.9, 0.92], 0.17, 0.3, -0.35), halo([1.4, 3.78, 0.87], 0.1, -0.3, 0.4)),
  MEND = [0xffb848, 0xe8861c],
  cracks = [1, -1].flatMap((s) =>
    [
      [0.03, [0.3, 1.36, 0.2], [0.33, 1.2, 0.1], [0.3, 1.02, -0.1]],
      [0.03, [0.33, 1.2, 0.1], [0.32, 1.14, 0.28], [0.34, 1.0, 0.42], [0.3, 0.75, 0.46]],
      [0.032, [0.34, 1.34, -0.42], [0.38, 1.16, -0.52], [0.34, 0.95, -0.6], [0.27, 0.68, -0.84]],
      [0.026, [0.38, 1.16, -0.52], [0.32, 1.12, -0.34], [0.3, 0.98, -0.2]],
      [0.02, [0.26, 0.6, 0.47], [0.25, 0.4, 0.46], [0.25, 0.22, 0.46]],
      // either side of the breast it is burning through
      [0.09, [0.17, 1.12, 0.82], [0.13, 1.0, 0.78], [0.18, 0.88, 0.64]],
      [0.05, [0.13, 1.0, 0.78], [0.08, 0.92, 0.7], [0.1, 0.84, 0.5]],
    ].map(([w, ...way]) => crack(body, way.map((p) => mirrored(s, p)), w, 0.08, 0.022, MEND)),
  );
for (const s of [1, -1]) cracks.push(crack(neck, [[0.1 * s, 2.1, 1.08], [0.13 * s, 1.9, 1.02], [0.1 * s, 1.7, 0.98], [0.15 * s, 1.55, 0.9]], 0.036, 0.08, 0.02, MEND));
const eye = ((g) => only(g, B.fr))(tube([[0.092, 2.668, 1.165], [0.1, 2.642, 1.215], [0.086, 2.612, 1.262]], [0, 0.026, 0], 6, 0xffefc8, B.fr));
const L = merge(
  lights,
  flip(lights),
  // what is behind the face
  tube([[0, 2.68, 1.02], [0, 2.63, 1.14], [0, 2.53, 1.4], [0, 2.49, 1.5]], [0, 0.075, 0.035, 0], 5, [0xff8a24, 0xffe08a], B.head),
  eye,
  flip(eye, other),
  cracks,
);
sculpt('hart', { main: M, glow: L, low: coarse(merge(body, neck, head, antlers)) }, { skinned: true });
