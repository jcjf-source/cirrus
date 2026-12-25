// The two big common enemies: the Dawnhart and the Candlemother. Writes js/mesh/beasts.js, posed and animated by js/beasts.js.
import { sculpt, build, ell, cap, box, field, poly } from './sculpt.mjs';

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
// a cloth sheet: f(u, v) => point, both 0..1; double sided in the game
const sheet = (f, nu, nv, col, bones, outward) => {
  const M = fresh(),
    e = 0.004;
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = i / nu,
        v = j / nv,
        p = f(u, v);
      let n = unit(cross(sub(f(u + e, v), f(u - e, v)), sub(f(u, v + e), f(u, v - e))));
      if (dot(n, outward(p, u, v)) < 0) n = n.map((q) => -q);
      vert(M, p, n, col(u, v, p), bones(u, v, p));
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
const flame = (p, h, r, bone, n = 4, c = [0xff8a1e, 0xffe9a0]) =>
  tube(
    [add(p, [0, -h * 0.18, 0]), add(p, [0, h * 0.16, 0]), add(p, [h * 0.05, h * 0.5, 0]), add(p, [-h * 0.03, h, 0])],
    [0, r, r * 0.6, 0],
    n,
    c,
    bone,
  );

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
// bones, matching HART in js/beasts.js
const B = { pel: 0, mid: 1, chest: 2, n1: 3, n2: 4, n3: 5, n4: 6, head: 7, fr: 8, fl: 9, F: [10, 13], H: [16, 19], tail: 22 };
const PORC = [0xe6d6ee, 0xffffff],
  WHITE = 0xffffff,
  GOLD = [0xb8741c, 0xffd873];

function hart() {
  const leg = (base, i) => [base[0] + i, base[1] + i],
    fur = (x, y, z) => 0.018 * sin(z * 26 + sin(y * 9) * 1.6 + x * 14) * smooth(0.1, -0.35, y);
  const body = {
    cell: 0.022,
    tris: 1080,
    span: 2,
    center: [0, 1, 0],
    ao: 0.8,
    soft: 0.06,
    prims: [
      // trunk: deep chest, tucked waist, high withers
      ell(0.27, 0.31, 0.42, { p: [0, 1.31, -0.52], color: PORC, bone: B.pel }),
      ell(0.255, 0.29, 0.44, { p: [0, 1.3, -0.12], color: PORC, bone: B.mid, k: 0.16 }),
      ell(0.29, 0.41, 0.4, { p: [0, 1.3, 0.34], color: PORC, bone: B.chest, k: 0.16, disp: fur }),
      ell(0.12, 0.17, 0.32, { p: [0, 1.6, 0.26], color: WHITE, bone: B.chest, k: 0.16 }),
      ell(0.17, 0.3, 0.2, { p: [0, 1.32, 0.62], color: PORC, bone: B.chest, k: 0.14, disp: fur }),
      // tail, held up
      cap([0, 1.5, -0.86], [0, 1.66, -1.06], 0.075, 0.035, { color: WHITE, bone: B.tail, k: 0.07 }),
      // shoulders and haunches
      ell(0.13, 0.33, 0.22, { p: [0.2, 1.28, 0.42], r: [0.25, 0, 0.1], color: PORC, bone: leg(B.F, 0), mirror: true, k: 0.1 }),
      ell(0.155, 0.38, 0.29, { p: [0.19, 1.22, -0.58], r: [-0.3, 0, 0.1], color: PORC, bone: leg(B.H, 0), mirror: true, k: 0.1 }),
      // forelegs
      cap([0.21, 1.1, 0.4], [0.2, 0.6, 0.44], 0.115, 0.062, { color: [0xffffff, 0xf3e6f2], bone: leg(B.F, 0), mirror: true, k: 0.08 }),
      ell(0.068, 0.085, 0.075, { p: [0.2, 0.58, 0.455], color: 0xffe9c2, bone: leg(B.F, 1), mirror: true, k: 0.04 }),
      cap([0.2, 0.56, 0.44], [0.2, 0.19, 0.43], 0.05, 0.042, { color: [0xf3e6f2, 0xffd99a], bone: leg(B.F, 1), mirror: true, k: 0.04 }),
      ell(0.056, 0.06, 0.066, { p: [0.2, 0.18, 0.425], color: 0xffc766, bone: leg(B.F, 2), mirror: true, k: 0.03 }),
      // hind legs: stifle forward, hock back
      cap([0.21, 1.08, -0.5], [0.21, 0.86, -0.5], 0.18, 0.12, { color: [0xffffff, 0xf6ecf6], bone: leg(B.H, 0), mirror: true, k: 0.08 }),
      cap([0.21, 0.9, -0.5], [0.2, 0.6, -0.84], 0.115, 0.056, { color: [0xf6ecf6, 0xf3e6f2], bone: leg(B.H, 1), mirror: true, k: 0.07 }),
      ell(0.058, 0.09, 0.07, { p: [0.2, 0.6, -0.86], r: [0.3, 0, 0], color: 0xffe9c2, bone: leg(B.H, 2), mirror: true, k: 0.04 }),
      cap([0.2, 0.58, -0.85], [0.2, 0.19, -0.77], 0.052, 0.042, { color: [0xf3e6f2, 0xffd99a], bone: leg(B.H, 2), mirror: true, k: 0.04 }),
      ell(0.056, 0.06, 0.066, { p: [0.2, 0.17, -0.765], color: 0xffc766, bone: leg(B.H, 2), mirror: true, k: 0.03 }),
    ],
  };
  // cloven gold hooves
  const hoof = (x, z, bone) =>
    [-1, 1].map((s) =>
      tube(
        [
          [x + s * 0.026, 0.15, z],
          [x + s * 0.036, 0.0, z + 0.05],
        ],
        [0.04, 0.056],
        5,
        [0x8a4a12, 0xffcf5e].reverse(),
        bone,
        { squash: [0.72, 1.25] },
      ),
    );
  const hooves = [1, -1].flatMap((s, i) => [...hoof(s * 0.2, 0.43, B.F[i] + 2), ...hoof(s * 0.2, -0.765, B.H[i] + 2)]);
  // the neck: a stack of porcelain cuffs, one or two more than a stag should have
  const N = [
      [0, 1.42, 0.52],
      [0, 1.72, 0.74],
      [0, 2.02, 0.89],
      [0, 2.31, 0.98],
      [0, 2.58, 1.03],
    ],
    NR = [0.27, 0.205, 0.165, 0.138, 0.12];
  const neck = [0, 1, 2, 3].map((i) => {
    const a = N[i],
      b = N[i + 1],
      m = (t) => add(a, sub(b, a), t);
    return tube(
      [m(-0.12), m(0.04), m(0.45), m(0.93), m(0.97)],
      [NR[i] * 0.72, NR[i] * 1.0, NR[i] * 0.93, NR[i + 1] * 1.13, NR[i + 1] * 0.7],
      9,
      [0xe2d0ea, 0xffffff],
      B.n1 + i,
      { squash: [0.86, 1.1] },
    );
  });
  const collars = [1, 2, 3].map((i) => {
    const a = N[i],
      d = unit(sub(N[i + 1], N[i - 1]));
    return tube([add(a, d, -0.035), add(a, d, 0.035)], [NR[i] * 1.0, NR[i] * 0.98], 9, 0xff8a24, B.n1 + i, { squash: [0.86, 1.1] });
  });
  // a ruff of porcelain leaves where the neck meets the chest
  const ruff = [0, 1, 2].flatMap((row) =>
    [...Array(8 - row)].map((_, i, all) => {
      const a = ((i + 0.5) / all.length - 0.5) * (3.9 - row * 0.5),
        c = add(N[0], sub(N[1], N[0]), 0.75 - row * 0.42),
        R = 0.24 + row * 0.055,
        at = (r, y) => [c[0] + sin(a) * r * 0.9, c[1] + y - cos(a) * 0.1, c[2] + cos(a) * r],
        side = [cos(a) * 0.085, 0, -sin(a) * 0.085],
        nn = unit([sin(a), 0.35, cos(a)]),
        L = fresh(),
        bone = row
          ? [[B.chest, 1]]
          : [
              [B.n1, 0.6],
              [B.chest, 0.4],
            ],
        [w, p, g] = [0xffffff, 0xd9c6e6, 0xf2b64a].map(rgb),
        top = vert(L, at(R * 0.86, 0.1), nn, p, bone),
        l = vert(L, add(at(R * 1.06, -0.05), side), unit(add(nn, side, 6)), w, bone),
        r = vert(L, add(at(R * 1.06, -0.05), side, -1), unit(add(nn, side, -6)), w, bone),
        m = vert(L, at(R * 1.16, -0.04), nn, w, bone),
        e = vert(L, at(R * 1.2, -0.27), nn, g, bone);
      tri(L, top, l, m);
      tri(L, top, m, r);
      tri(L, l, e, m);
      tri(L, m, e, r);
      return L;
    }),
  );
  // the head, in two halves that can part
  const HP = [0, 2.62, 1.06],
    skull = (o) => [
      ell(0.125, 0.135, 0.17, { p: [0, 2.62, 1.1], color: PORC }),
      cap([0, 2.63, 1.18], [0, 2.47, 1.56], 0.098, 0.052, { color: [0xffffff, 0xfff0e2], k: 0.09 }),
      ell(0.05, 0.04, 0.05, { p: [0, 2.46, 1.59], color: 0xe9a24c, k: 0.03 }),
      cap([0, 2.53, 1.15], [0, 2.42, 1.48], 0.075, 0.032, { color: 0xeadcf0, k: 0.05 }),
      // brow, cheek, closed lid
      ell(0.035, 0.03, 0.08, { p: [0.095, 2.69, 1.2], r: [0.4, 0.2, 0], color: WHITE, k: 0.04 }),
      ell(0.03, 0.045, 0.06, { p: [0.115, 2.615, 1.22], r: [0.4, 0.25, 0], color: 0x9b3b2a, sub: true, k: 0.02 }),
      // ear
      ell(0.03, 0.17, 0.085, { p: [0.235, 2.7, 0.98], r: [-0.35, 0.5, -1.05], color: [0xffffff, 0xffd9a8], k: 0.03 }),
      box(0.6, 1.4, 1.4, 0, { p: [-0.302, 2.6, 1.2], sub: true }),
    ],
    half = build([{ cell: 0.0125, tris: 175, span: 0.6, center: [0, 2.6, 1.2], ao: 0.7, prims: skull() }]);
  half.j = half.j.map((_, i) => (i % 4 ? 0 : B.fr));
  half.w = half.w.map((_, i) => (i % 4 ? 0 : 1));
  const head = [half, flip(half, (b) => (b === B.fr ? B.fl : b))];
  // antlers: a main beam that sweeps out, back and up again, with tines that keep dividing
  const beam = [
      [0.06, 2.7, 1.04],
      [0.2, 2.87, 0.9],
      [0.46, 3.02, 0.74],
      [0.74, 3.2, 0.7],
      [0.93, 3.48, 0.8],
      [0.96, 3.78, 0.98],
    ],
    tine = [
      // [from, mid, tip, radius]
      [[0.13, 2.78, 0.97], [0.2, 2.86, 1.22], [0.25, 3.08, 1.4], 0.036],
      [[0.44, 3.01, 0.75], [0.42, 3.24, 0.84], [0.36, 3.52, 0.98], 0.036],
      [[0.64, 3.12, 0.71], [0.84, 3.14, 0.5], [1.06, 3.3, 0.36], 0.034],
      [[0.78, 3.24, 0.71], [0.7, 3.5, 0.62], [0.68, 3.8, 0.56], 0.034],
      [[0.93, 3.48, 0.8], [1.1, 3.62, 0.76], [1.27, 3.84, 0.8], 0.03],
    ];
  const antler = merge(
      tube(beam, [0.062, 0.055, 0.048, 0.042, 0.033, 0], 5, GOLD, B.head),
      ...tine.map(([a, b, c, r]) => tube([a, b, c], [r, r * 0.75, 0], 4, [0xd9952f, 0xffe59a], B.head)),
    ),
    antlers = [antler, flip(antler)];
  const M = merge(build([body]), hooves, neck, ruff, head, antlers);

  const lights = merge(
    tine.map((t) => flame(add(t[2], [0, 0.03, 0]), 0.23, 0.062, B.head)),
    flame([0.96, 3.8, 0.98], 0.28, 0.07, B.head),
  );
  const tilt = (p) => {
    const a = 0.32,
      b = -0.16,
      y = p[1] * cos(a) - p[2] * sin(a),
      z = p[1] * sin(a) + p[2] * cos(a);
    return [p[0] * cos(b) - y * sin(b), 3.2 + p[0] * sin(b) + y * cos(b), 0.72 + z];
  };
  const S = build([body]),
    cracks = [];
  for (const s of [1, -1]) {
    const f = (a) => a.map((q) => [q[0] * s, q[1], q[2]]);
    cracks.push(
      crack(
        S,
        f([
          [0.02, 1.75, 0.34],
          [0.3, 1.5, 0.28],
          [0.32, 1.25, 0.1],
          [0.3, 1.1, -0.1],
        ]),
        0.075,
      ),
      crack(
        S,
        f([
          [0.3, 1.46, 0.28],
          [0.36, 1.32, 0.46],
          [0.34, 1.05, 0.42],
          [0.3, 0.75, 0.46],
        ]),
        0.055,
      ),
      crack(
        S,
        f([
          [0.03, 1.65, -0.5],
          [0.3, 1.42, -0.62],
          [0.38, 1.12, -0.52],
          [0.34, 0.9, -0.62],
          [0.27, 0.66, -0.84],
        ]),
        0.07,
      ),
      crack(
        S,
        f([
          [0.27, 1.45, -0.6],
          [0.3, 1.4, -0.36],
          [0.3, 1.2, -0.24],
        ]),
        0.075,
      ),
    );
  }
  cracks.push(
    crack(
      S,
      [
        [0, 1.72, 0.34],
        [0, 1.68, 0.1],
        [0, 1.66, -0.2],
        [0, 1.68, -0.5],
        [0, 1.62, -0.8],
      ],
      0.075,
      0.13,
      0.03,
    ),
  );
  const eye = tube(
    [
      [0.105, 2.655, 1.16],
      [0.106, 2.625, 1.23],
      [0.085, 2.585, 1.3],
    ],
    [0, 0.026, 0],
    4,
    0xff5a1e,
    B.fr,
  );
  const L = merge(
    lights,
    flip(lights),
    ring(0.6, 0.026, 26, 3, 0xffb52e, B.head, tilt),
    // what is behind the face
    tube(
      [
        [0, 2.68, 1.02],
        [0, 2.63, 1.14],
        [0, 2.52, 1.42],
        [0, 2.47, 1.54],
      ],
      [0, 0.085, 0.045, 0],
      5,
      [0xff8a24, 0xffe08a],
      B.head,
    ),
    eye,
    flip(eye, (b) => (b === B.fr ? B.fl : b)),
    collars,
    cracks,
  );
  return { hart: [{ raw: M }], hartGlow: [{ raw: L }] };
}

/* ---------- Candlemother ---------- */
const C = {
  base: 0,
  train: 1,
  waist: 2,
  chest: 3,
  head: 4,
  ar: 5,
  fr: 6,
  al: 7,
  fl: 8,
  veil: 9,
  veil2: 10,
  child: 11,
  flames: 12,
  mouth: 13,
  flames2: 14,
};
const WAX = [0xe98b86, 0xfff0df];

function candle() {
  // skirts: poured wax in two pours. The upper one ends in long runs, the lower one pools on the floor
  const trail = (a, y) => (cos(a) < 0 ? 1 - 0.34 * smooth(0.9, 0, y) * cos(a) : 1),
    under = (a, y) =>
      (0.3 +
        0.2 * smooth(1.05, 0.3, y) +
        0.27 * smooth(0.34, 0.02, y) ** 1.6 +
        0.04 * smooth(0.9, 0.2, y) * sin(a * 8 + 0.6) +
        0.07 * smooth(0.12, 0, y) * sin(a * 5 + 1)) *
      trail(a, y),
    skirtBones = (y, z) => {
      const w = smooth(1.2, 0.1, y) * smooth(0.25, -0.45, z),
        u = smooth(1.05, 1.5, y);
      return [
        [C.base, (1 - w) * (1 - u)],
        [C.train, w * (1 - u)],
        [C.waist, u],
      ].sort((a, b) => b[1] - a[1]);
    },
    lower = sheet(
      (u, v) => {
        const a = PI + u * 2 * PI,
          y = 1.2 * (1 - max(0, v) ** 0.8);
        return [sin(a) * under(a, y), y, cos(a) * under(a, y)];
      },
      24,
      4,
      (u, v) => {
        const f = 0.5 + 0.5 * sin((PI + u * 2 * PI) * 8 + 0.6);
        return mix(mix(rgb(0x9c4a5a), rgb(0xd9707a), smooth(0, 0.55, v)), rgb(0xffd2bd), smooth(0.5, 1, v) * 0.75 + f * 0.25 * smooth(0.3, 0.8, v));
      },
      (u, v, q) => skirtBones(q[1], q[2]),
      (q) => [q[0], 0.1, q[2]],
    );
  const RUNS = 13,
    drop = [...Array(RUNS)].map((_, i) => [0.62, 0.28, 0.5, 0.18, 0.56, 0.36, 0.7, 0.24, 0.48, 0.14, 0.6, 0.32, 0.42][i]),
    runTip = (i) => {
      const a = PI + ((i + 0.5) / RUNS) * 2 * PI,
        y = 0.84 - drop[i];
      return { a, y, R: under(a, y) + 0.055 * trail(a, y) };
    },
    upper = sheet(
      (u, v) => {
        // two columns to a run: one down its spine, one in the valley between
        const q = u * RUNS,
          i = min(RUNS - 1, max(0, Math.floor(q))),
          k = (0.5 - 0.5 * cos((q - i) * 2 * PI)) ** 1.0,
          a = PI + u * 2 * PI,
          end = 0.9 - k * (drop[i] + 0.06),
          y = 1.6 + (end - 1.6) * v,
          hip = 0.185 + 0.05 * smooth(1.55, 1.4, y) + 0.17 * smooth(1.45, 1.0, y),
          R = max(hip, y < 1 ? under(a, y) + 0.05 : 0) * (y > 1 ? trail(a, y) : 1) + 0.035 * (k - 0.3) * smooth(0.15, 0.6, v);
        return [sin(a) * R, y, cos(a) * R];
      },
      RUNS * 2,
      4,
      (u, v) => {
        const q = u * RUNS,
          k = 0.5 - 0.5 * cos((q % 1) * 2 * PI);
        return mix(mix(rgb(0xffffff), rgb(0xf0b9bd), (1 - k) * smooth(0.1, 0.7, v)), rgb(0xff9a5c), smooth(0.72, 1, v) * k * 0.9);
      },
      (u, v, q) => skirtBones(q[1], q[2]),
      (q) => [q[0], 0.1, q[2]],
    );
  const kids = [
    [0.44, 0.4, 0.13, 0.22],
    [-0.5, 0.52, 0.115, -0.3],
    [-0.05, 0.24, 0.12, 0.12],
  ];
  const kidAt = ([a, y, r]) => [sin(a) * (under(a, y) + r * 0.15), y, cos(a) * (under(a, y) + r * 0.15)];
  const HEAD = 2.46;
  const parts = build([
    // bodice, shoulders and a neck slightly too long
    {
      cell: 0.02,
      tris: 120,
      span: 0.8,
      center: [0, 1.9, 0],
      ao: 0.5,
      soft: 0.06,
      prims: [
        cap([0, 1.5, 0], [0, 1.72, 0.01], 0.175, 0.165, { color: [0xffd9c8, 0xfff4ea], bone: C.waist }),
        ell(0.2, 0.17, 0.155, { p: [0, 1.84, 0.02], color: [0xfff0e2, 0xffffff], bone: C.chest, k: 0.08 }),
        ell(0.27, 0.085, 0.12, { p: [0, 1.97, -0.01], color: WHITE, bone: C.chest, k: 0.08 }),
        cap([0, 2.0, 0], [0, 2.3, 0.03], 0.07, 0.06, { color: [0xffffff, 0xf2dcea], bone: C.head, k: 0.06 }),
      ],
    },
    // the face: a perfect mask that has started to run
    {
      cell: 0.0125,
      tris: 210,
      span: 0.6,
      center: [0, HEAD - 0.06, 0.08],
      ao: 0.45,
      seam: 0.006,
      prims: [
        ell(0.2, 0.255, 0.18, { p: [0, HEAD, 0.06], color: [0xf6e0ea, 0xffffff], bone: C.head }),
        ell(0.13, 0.12, 0.08, { p: [0, HEAD - 0.12, 0.15], color: WHITE, bone: C.head, k: 0.08 }),
        ell(0.028, 0.08, 0.045, { p: [0, HEAD - 0.02, 0.235], r: [-0.15, 0, 0], color: WHITE, bone: C.head, k: 0.04 }),
        ell(0.062, 0.032, 0.05, { p: [0.082, HEAD + 0.03, 0.235], r: [0, 0.4, -0.2], bone: C.head, sub: true, mirror: true, k: 0.02 }),
        // wax tears, and a chin that has let go
        cap([0.1, HEAD - 0.01, 0.215], [0.105, HEAD - 0.34, 0.17], 0.017, 0.032, { color: [0xffb08a, 0xe0603f], bone: C.head, k: 0.012 }),
        cap([-0.1, HEAD - 0.01, 0.215], [-0.095, HEAD - 0.23, 0.2], 0.017, 0.028, { color: [0xffb08a, 0xe0603f], bone: C.head, k: 0.012 }),
        cap([0.02, HEAD - 0.22, 0.15], [0.03, HEAD - 0.4, 0.17], 0.055, 0.022, { color: [0xfdeaf0, 0xf6b9a4], bone: C.head, k: 0.06 }),
        ell(0.042, 0.02, 0.03, { p: [0, HEAD - 0.135, 0.235], color: 0xc22f35, bone: C.head, k: 0.006 }),
      ],
    },
    // what she carries: swaddling, with no face in it
    {
      cell: 0.016,
      tris: 70,
      span: 0.5,
      center: [0, 1.7, 0.38],
      ao: 0.5,
      prims: [
        cap([-0.22, 1.62, 0.37], [0.13, 1.73, 0.39], 0.075, 0.13, {
          color: [0xffffff, 0xfff3dc],
          bone: C.child,
          disp: (x, y, z) => 0.014 * sin((x + y * 0.8) * 38),
        }),
        ell(0.1, 0.06, 0.1, { p: [0.16, 1.83, 0.4], sub: true, k: 0.02 }),
      ],
    },
    // small sleepers, sunk in the wax
    ...kids.map((k) => {
      const p = kidAt(k),
        [a, , r, tilt] = k,
        o = { r: [-0.25, a, tilt], bone: C.base },
        lid = (s) =>
          ell(r * 0.27, r * 0.1, r * 0.3, {
            ...o,
            p: add(p, [sin(a) * r * 0.6 + s * cos(a) * r * 0.36, r * (0.12 + s * tilt * 0.36), cos(a) * r * 0.6 - s * sin(a) * r * 0.36]),
            color: 0x7a2b28,
            k: 0.003,
          });
      return {
        cell: 0.011,
        tris: 46,
        span: 0.3,
        center: p,
        ao: 0.15,
        seam: 0.004,
        prims: [ell(r * 0.88, r * 1.12, r * 0.75, { ...o, p, color: [0xffe0d2, 0xffffff] }), lid(1), lid(-1)],
      };
    }),
  ]);
  // arms in wide sleeves, folded round the child
  const arm = merge(
      tube(
        [
          [0.2, 1.99, 0],
          [0.31, 1.88, 0.03],
          [0.41, 1.64, 0.12],
        ],
        [0.07, 0.092, 0.085],
        7,
        [0xffffff, 0xffe9dc],
        C.ar,
      ),
      tube(
        [
          [0.425, 1.67, 0.08],
          [0.4, 1.62, 0.2],
          [0.24, 1.6, 0.4],
          [0.2, 1.605, 0.42],
        ],
        [0.05, 0.1, 0.135, 0.05],
        7,
        [0xffe9dc, 0xffb9a6],
        C.fr,
        { squash: [0.75, 1.15] },
      ),
      tube(
        [
          [0.24, 1.61, 0.4],
          [0.14, 1.6, 0.48],
          [0.0, 1.605, 0.5],
        ],
        [0.042, 0.05, 0],
        5,
        [0xffffff, 0xfff0e6],
        C.fr,
        { squash: [0.6, 1.2] },
      ),
      tube(
        [
          [0.33, 1.56, 0.29],
          [0.33, 1.3, 0.3],
          [0.33, 1.22, 0.3],
        ],
        [0.05, 0.03, 0],
        4,
        [0xffc4b0, 0xf28d7c],
        C.fr,
      ),
    ),
    arms = [arm, flip(arm, (b) => (b === C.ar ? C.al : b === C.fr ? C.fl : b))];
  // the veil: over the crown of the head, open at the face, falling to the back of the knees
  const vf = (u, v) => {
      const s = u * 2 - 1,
        half = 1.98 - 0.25 * smooth(0.25, 1, v),
        a = PI + s * half,
        fall = smooth(0.12, 1, v),
        top = sin(min(1, v / 0.22) * PI * 0.5),
        R = 0.02 + 0.235 * top + 0.13 * smooth(0.25, 0.5, v) + 0.24 * fall * fall,
        fold = 1 + (0.035 + 0.1 * fall) * sin(a * 9) * smooth(0.15, 0.4, v),
        y =
          2.79 -
          0.2 * (1 - cos(min(1, v / 0.22) * PI * 0.5)) -
          max(0, v - 0.2) * 2.3 +
          0.55 * (1 - cos(s * 1.45)) * smooth(0.3, 1, v) +
          0.05 * fall * sin(a * 9 + 1.5);
      return [sin(a) * R * fold * (1 + 0.25 * smooth(0.25, 0.5, v) * (1 - fall)), y, cos(a) * R * fold * 0.95 + 0.02 - 0.12 * fall];
    },
    veil = sheet(
      vf,
      16,
      6,
      (u, v) => {
        const f = 0.5 + 0.5 * sin((PI + (u * 2 - 1) * 1.9) * 9);
        return mix(
          mix(rgb(0xffffff), rgb(0xf3c6d4), v * 0.6 + (1 - f) * 0.4),
          rgb(0xffc24a),
          v > 0.99 || ((u < 0.01 || u > 0.99) && v > 0.1) ? 0.75 : 0,
        );
      },
      (u, v) => {
        const a = smooth(0.18, 0.5, v),
          b = smooth(0.5, 1, v);
        return [
          [C.head, 1 - a],
          [C.veil, a * (1 - b)],
          [C.veil2, a * b],
        ].sort((x, y) => y[1] - x[1]);
      },
      (p) => [p[0], 0.15 + max(0, p[1] - 2.5) * 4, p[2] + 0.05],
    );
  // the crown: candles standing in their own run-off, tallest at the back so the face stays clear
  const tip = (q) => [q[0], q[1] + (q[2] - 0.05) * -0.28, q[2]],
    wicks = [...Array(7)].map((_, i) => {
      const a = (i / 7) * 2 * PI,
        R = 0.27,
        h = [0.1, 0.22, 0.32, 0.44, 0.38, 0.27, 0.19][i];
      return { p: tip([sin(a) * R, 2.68, cos(a) * R * 0.92]), h, a };
    });
  const crown = wicks.map(({ p, h, a }) => {
    const out = [sin(a) * 0.09, 0, cos(a) * 0.09];
    return tube(
      [add(p, [0, -0.13, 0]), add(p, [0, 0.03, 0]), add(add(p, out), [0, h - 0.01, 0]), add(add(p, out), [0, h, 0])],
      [0, 0.066, 0.047, 0],
      5,
      [0xffa88e, 0xffffff],
      C.head,
    );
  });
  const band = ring(0.27, 0.036, 12, 3, 0xe2a035, C.head, (p) => add(tip([p[0], p[1] + 2.67, p[2] * 0.92]), [0, 0, 0]));
  const edge = merge(lower, upper, veil, arms, crown);
  const M = merge(edge, parts, band);
  const L = merge(
    wicks.map(({ p, h, a }, i) => flame(add(p, [sin(a) * 0.09, h + 0.05, cos(a) * 0.09]), 0.25, 0.06, i % 2 ? C.flames2 : C.flames)),
    // the child
    flame([0.17, 1.84, 0.42], 0.36, 0.125, C.child, 6, [0xff7a1c, 0xfff0b0]),
    // ember light in the eye hollows, and a mouth that only opens to sing
    [1, -1].map((s) =>
      tube(
        [
          [s * 0.035, HEAD + 0.02, 0.212],
          [s * 0.082, HEAD + 0.025, 0.212],
          [s * 0.13, HEAD + 0.045, 0.175],
        ],
        [0, 0.017, 0],
        4,
        0xff5a1e,
        C.head,
      ),
    ),
    tube(
      [
        [0, 2.42, 0.19],
        [0, 2.34, 0.235],
        [0, 2.22, 0.21],
      ],
      [0, 0.05, 0],
      5,
      [0xffd36a, 0xff5a1e],
      C.mouth,
    ),
    // the runs are still molten at the ends
    [0, 1, 2, 4, 5, 6, 7, 8, 10, 11, 12].map((i) => {
      const { a, y, R } = runTip(i),
        q = [sin(a) * R, y, cos(a) * R],
        w = skirtBones(y, q[2]);
      return tube([add(q, [0, 0.1, 0]), q, add(q, [0, -0.05, 0])], [0, 0.034, 0], 4, [0xffb25a, 0xff6a24], () => w);
    }),
  );
  return { candle: Object.assign([{ raw: M }], { edge: edge.i.length / 3 }), candleGlow: [{ raw: L }] };
}

sculpt('beasts', { ...hart(), ...candle() }, { skinned: true });
