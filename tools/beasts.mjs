// The two big common enemies: the Dawnhart and the Candlemother. Writes js/mesh/beasts.js, posed and animated by js/beasts.js.
// They follow concept-art/mobs/mob_04 and mob_05.
import { sculpt, build, ell, cap, box, tor, sphere, eval1 } from './sculpt.mjs';
import { Raw, chain, TAU } from './raw.mjs';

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
// a sheet whose columns stand where they are told, so that a gold border can have a hard edge
const trimmed = (f, us, nv, col, bones, outward) => {
  const n = us.length - 1,
    w = (u) => {
      const i = min(n - 1, max(0, Math.floor(u * n)));
      return us[i] + (us[i + 1] - us[i]) * (u * n - i);
    };
  return sheet((u, v) => f(w(u), v), n, nv, (u, v, p) => col(w(u), v, p), (u, v, p) => bones(w(u), v, p), outward);
};
const border = (b, n) => [0, b, b + 0.002, ...Array.from({ length: n }, (_, i) => b + 0.002 + ((1 - 2 * b - 0.004) * (i + 1)) / (n + 1)), 1 - b - 0.002, 1 - b, 1];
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
const B = { pel: 0, mid: 1, chest: 2, n1: 3, n2: 4, n3: 5, n4: 6, head: 7, fr: 8, fl: 9, F: [10, 13], H: [16, 19], tail: 22, hang: [23, 24] };
const PORC = [0xcbc3b8, 0xfffcf6],
  WHITE = 0xfffdf8,
  GOLD = [0x8a5c1c, 0xf2c468],
  IRON = [0x15110e, 0x463d35];
// a black plate with an engraved face: f(u, v) => point, u across and v along, with a gold wire round the two long edges
const plate = (f, nu, nv, bone, outward, scrolls = [], wire = 0.014) => {
  const bones = [[bone, 1]],
    edge = (v) => Array.from({ length: nu + 1 }, (_, i) => f(i / nu, v)),
    out = (p, k) => add(p, unit(outward(p)), k);
  return [
    sheet(f, nu, nv, (u, v) => mix(...IRON.map(rgb), 0.25 + 0.5 * abs(sin(u * 23 + v * 5)) * abs(cos(v * 9))), () => bones, outward),
    ...[0, 1].map((v) => tube(edge(v).map((p) => out(p, 0.004)), Array(nu + 1).fill(wire), 3, GOLD, bone)),
    // scrolls: [u, v, size in u, size in v, turn]
    ...scrolls.map(([u, v, su, sv, k = 1]) =>
      tube(
        Array.from({ length: 11 }, (_, i) => {
          const a = i * 0.62,
            r = 1 - i / 12;
          return out(f(u + k * cos(a) * su * r, v + sin(a) * sv * r), 0.007);
        }),
        Array.from({ length: 11 }, (_, i) => 0.0095 * (1 - i / 16)),
        3,
        [0xe0a63e, 0xf2c468],
        bone,
      ),
    ),
  ];
};
const bell = (R, p, k, bone) =>
  R.tube([[0, 0.03], [0, 0], [0, -0.05], [0, -0.085], [0, -0.1]].map(([x, y]) => add(p, [x, y * k, 0])), [0.008, 0.024, 0.034, 0.042, 0.056].map((r) => r * k), 7, (u) => mix(rgb(GOLD[1]), rgb(GOLD[0]), u * 0.7), bone);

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
      cap([0, 1.5, -0.86], [0, 1.52, -1.02], 0.075, 0.05, { color: WHITE, bone: B.tail, k: 0.07 }),
      // shoulders and haunches
      ell(0.13, 0.33, 0.22, { p: [0.2, 1.28, 0.42], r: [0.25, 0, 0.1], color: PORC, bone: leg(B.F, 0), mirror: true, k: 0.1 }),
      ell(0.155, 0.38, 0.29, { p: [0.19, 1.22, -0.58], r: [-0.3, 0, 0.1], color: PORC, bone: leg(B.H, 0), mirror: true, k: 0.1 }),
      // forelegs
      cap([0.21, 1.1, 0.4], [0.2, 0.6, 0.44], 0.115, 0.062, { color: [0xffffff, 0xeee6da], bone: leg(B.F, 0), mirror: true, k: 0.08 }),
      ell(0.068, 0.085, 0.075, { p: [0.2, 0.58, 0.455], color: 0xf2e2c4, bone: leg(B.F, 1), mirror: true, k: 0.04 }),
      cap([0.2, 0.56, 0.44], [0.2, 0.19, 0.43], 0.05, 0.042, { color: [0xeee6da, 0xecd2a0], bone: leg(B.F, 1), mirror: true, k: 0.04 }),
      ell(0.056, 0.06, 0.066, { p: [0.2, 0.18, 0.425], color: 0xe8c078, bone: leg(B.F, 2), mirror: true, k: 0.03 }),
      // hind legs: stifle forward, hock back
      cap([0.21, 1.08, -0.5], [0.21, 0.86, -0.5], 0.18, 0.12, { color: [0xffffff, 0xf4eee4], bone: leg(B.H, 0), mirror: true, k: 0.08 }),
      cap([0.21, 0.9, -0.5], [0.2, 0.6, -0.84], 0.115, 0.056, { color: [0xf4eee4, 0xeee6da], bone: leg(B.H, 1), mirror: true, k: 0.07 }),
      ell(0.058, 0.09, 0.07, { p: [0.2, 0.6, -0.86], r: [0.3, 0, 0], color: 0xf2e2c4, bone: leg(B.H, 2), mirror: true, k: 0.04 }),
      cap([0.2, 0.58, -0.85], [0.2, 0.19, -0.77], 0.052, 0.042, { color: [0xeee6da, 0xecd2a0], bone: leg(B.H, 2), mirror: true, k: 0.04 }),
      ell(0.056, 0.06, 0.066, { p: [0.2, 0.17, -0.765], color: 0xe8c078, bone: leg(B.H, 2), mirror: true, k: 0.03 }),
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
        [0x5a4a3c, 0x0d0a09],
        bone,
        { squash: [0.72, 1.25] },
      ),
    );
  const hooves = [1, -1].flatMap((s, i) => [...hoof(s * 0.2, 0.43, B.F[i] + 2), ...hoof(s * 0.2, -0.765, B.H[i] + 2)]);
  // the neck: one long muscle, plated down the back
  const N = [
      [0, 1.42, 0.52],
      [0, 1.72, 0.74],
      [0, 2.02, 0.89],
      [0, 2.31, 0.98],
      [0, 2.58, 1.03],
    ],
    NR = [0.27, 0.205, 0.165, 0.138, 0.12];
  const along = (t) => {
      const i = min(3, max(0, Math.floor(t)));
      return add(N[i], sub(N[i + 1], N[i]), t - i);
    },
    thick = (t) => {
      const i = min(3, max(0, Math.floor(t)));
      return NR[i] + (NR[i + 1] - NR[i]) * (t - i);
    },
    NT = [-0.35, 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4.05];
  const neck = tube(
    NT.map(along),
    NT.map((t) => thick(max(0, t)) * (t < 0 ? 0.9 : 1)),
    10,
    PORC,
    (u) => {
      const t = NT[Math.round(u * (NT.length - 1))];
      return chain([B.chest, B.n1, B.n1 + 1, B.n1 + 2, B.n1 + 3, B.head], max(0, t + 0.6));
    },
    { squash: [0.86, 1.1] },
  );
  const crest = [0, 1, 2, 3].flatMap((i) => {
    // each plate wraps the back of its own joint and overlaps the next; its corners come to points
    const T = unit(sub(N[i + 1], N[i])),
      back = cross(T, [1, 0, 0]),
      f = (u, v) => {
        const s = u * 2 - 1,
          a = s * 1.5,
          t = i + 0.02 + (v * 0.98 + 0.1) * (1 - 0.35 * abs(s)) + 0.1 * abs(s),
          r = thick(t) + 0.035 + 0.03 * (1 - v),
          c = along(t),
          b = back[2] > 0 ? back.map((q) => -q) : back;
        return add([c[0] + sin(a) * r * 0.9, c[1], c[2]], b, cos(a) * r * 1.12);
      },
      top = f(0.5, 0.75),
      k = 1 - i * 0.12,
      R = new Raw();
    R.ray(add(top, [0, -0.05, 0.03]), add(top, [0, 0.13 * k, -0.27 * k]), 0.05, 0.035, [1, 0, 0], IRON[1], 0xffd27a, B.n1 + i, 0.3);
    return [...plate(f, 8, 2, B.n1 + i, (p) => sub(p, along(i + 0.5)), i < 2 ? [[0.2, 0.5, 0.09, 0.3], [0.8, 0.5, 0.09, 0.3, -1]] : [], 0.011), R.mesh];
  });
  // a ruff of porcelain leaves where the neck meets the chest
  const ruff = [0, 1].flatMap((row) =>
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
        [w, p, g] = [0xfffdf8, 0xbfb09a, 0xe9dcc4].map(rgb),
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
      cap([0, 2.63, 1.18], [0, 2.47, 1.56], 0.098, 0.052, { color: [0xfffdf8, 0xf0e8dc], k: 0.09 }),
      ell(0.05, 0.04, 0.05, { p: [0, 2.46, 1.59], color: 0x2a211d, k: 0.03 }),
      cap([0, 2.53, 1.15], [0, 2.42, 1.48], 0.075, 0.032, { color: 0xd9cfc2, k: 0.05 }),
      // brow, cheek, closed lid
      ell(0.035, 0.03, 0.08, { p: [0.095, 2.69, 1.2], r: [0.4, 0.2, 0], color: WHITE, k: 0.04 }),
      ell(0.03, 0.045, 0.06, { p: [0.115, 2.615, 1.22], r: [0.4, 0.25, 0], color: 0x4a2f22, sub: true, k: 0.02 }),
      // ear
      ell(0.03, 0.17, 0.085, { p: [0.235, 2.7, 0.98], r: [-0.35, 0.5, -1.05], color: [0xfffdf8, 0xb98a72], k: 0.03 }),
      box(0.6, 1.4, 1.4, 0, { p: [-0.302, 2.6, 1.2], sub: true }),
    ],
    half = build([{ cell: 0.0125, tris: 175, span: 0.6, center: [0, 2.6, 1.2], ao: 0.7, prims: skull() }]);
  half.j = half.j.map((_, i) => (i % 4 ? 0 : B.fr));
  half.w = half.w.map((_, i) => (i % 4 ? 0 : 1));
  const head = [half, flip(half, (b) => (b === B.fr ? B.fl : b))];
  // antlers: a heavy beam that runs out level and then climbs, with tines that keep dividing
  const beam = [
      [0.07, 2.7, 1.04],
      [0.22, 2.84, 0.94],
      [0.52, 2.93, 0.82],
      [0.84, 3.06, 0.74],
      [1.06, 3.32, 0.74],
      [1.12, 3.66, 0.86],
      [1.02, 3.96, 1.0],
    ],
    tine = [
      // [from, mid, tip, radius]
      [[0.14, 2.79, 0.98], [0.2, 2.95, 1.2], [0.2, 3.22, 1.3], 0.042],
      [[0.38, 2.9, 0.87], [0.42, 3.1, 0.98], [0.35, 3.44, 1.02], 0.044],
      [[0.66, 3.0, 0.78], [0.68, 3.32, 0.74], [0.57, 3.74, 0.76], 0.046],
      [[0.88, 3.1, 0.74], [1.14, 3.12, 0.56], [1.34, 3.36, 0.46], 0.038],
      [[1.06, 3.32, 0.74], [1.28, 3.42, 0.8], [1.46, 3.74, 0.84], 0.036],
      [[1.1, 3.5, 0.8], [0.95, 3.74, 0.7], [0.9, 4.02, 0.64], 0.034],
    ],
    onBeam = (t) => {
      const i = min(5, Math.floor(t));
      return add(beam[i], sub(beam[i + 1], beam[i]), t - i);
    };
  const antler = merge(
      tube(beam, [0.078, 0.068, 0.062, 0.058, 0.048, 0.034, 0], 6, [0x6a431a, 0xffd98a], B.head),
      ...tine.map(([a, b, c, r]) => tube([a, b, c], [r, r * 0.75, 0], 5, [0x9a6a24, 0xffe59a], B.head)),
    ),
    antlers = [antler, flip(antler)];

  // chains: swagged from tine to tine, and hung with bells and little suns that swing on their own
  const swag = new Raw(),
    LK = [0xa87a30, 0xf0c878];
  for (const s of [1, -1]) {
    const X = (p) => [p[0] * s, p[1], p[2]],
      hb = B.hang[s > 0 ? 0 : 1];
    for (const [a, b, d] of [
      [1.3, 2.5, 0.2],
      [2.5, 3.6, 0.24],
    ])
      swag.links(X(onBeam(a)), X(onBeam(b)), d, 0.017, ...LK, B.head, 0.062);
    swag.links(X(tine[3][1]), X(tine[4][1]), 0.2, 0.017, ...LK, B.head, 0.062);
    for (const [p, l, what] of [
      [onBeam(1.9), 0.42, 'sun'],
      [onBeam(3.1), 0.3, 'bell'],
      [tine[4][1], 0.34, 'bell'],
      [tine[3][1], 0.46, 'sun'],
    ]) {
      const e = add(X(p), [0, -l, 0]);
      swag.links(X(p), e, 0, 0.015, ...LK, hb, 0.055);
      if (what === 'bell') bell(swag, add(e, [0, -0.03, 0]), 1.35, hb);
      else {
        const c = add(e, [0, -0.09, 0]);
        swag.tube(
          Array.from({ length: 12 }, (_, i) => add(c, [sin((i / 12) * TAU) * 0.085, cos((i / 12) * TAU) * 0.085, 0])),
          0.013,
          3,
          () => rgb(0xe8b860),
          hb,
          true,
        );
        for (const [x, y] of [[1, 0], [-1, 0], [0, -1]])
          swag.ray(add(c, [x * 0.07, y * 0.07, 0]), add(c, [x * 0.16, y * (y ? 0.22 : 0), 0]), 0.02, 0.012, [y, x, 0], ...GOLD, hb, 0.3);
      }
    }
  }

  // barding, laid on the finished body: cast a line out from the spine at height 1.3 and stand off the skin a little
  const D = (x, y, z) => eval1(body.prims, x, y, z),
    march = (o, d, lift) => {
      let r = 0.8;
      for (let i = 0; i < 90; i++) {
        const k = D(...add(o, d, r));
        if (k < 0.001) break;
        r -= k * 0.7;
      }
      return add(o, d, r + lift);
    },
    skin = (z, a, lift = 0.03) => march([0, 1.3, z], [sin(a), cos(a), 0], lift),
    spine = (p) => [p[0], p[1] - 1.3, 0],
    // half as long at the sides as on the back, ending in a point, with a barb on the way down
    saddle = (z0, z1, A, slant = 0) => (u, v) => {
      const s = u * 2 - 1,
        e = abs(s),
        w = (1 - e ** 3) * (1 - 0.25 * e) + 0.3 * max(0, 1 - abs(e - 0.72) * 7),
        m = (z0 + z1) / 2 + slant * e;
      return skin(m + (v - 0.5) * (z1 - z0) * w, s * A, 0.03 + 0.02 * (1 - v));
    };
  const scrolls = [[0.26, 0.5, 0.055, 0.26], [0.74, 0.5, 0.055, 0.26, -1], [0.4, 0.5, 0.05, 0.28, -1], [0.6, 0.5, 0.05, 0.28]];
  const barding = [
    ...plate(saddle(0.6, 0.16, 1.75, 0.02), 14, 3, B.chest, spine, scrolls),
    ...plate(saddle(0.16, -0.24, 1.7, 0.02), 14, 3, B.mid, spine, scrolls),
    ...plate(saddle(-0.42, -0.86, 1.3, -0.02), 12, 3, B.pel, spine, scrolls),
    // breast band, dipping to a point over the heart
    ...plate(
      (u, v) => {
        const s = u * 2 - 1,
          y = 1.24 - 0.2 * max(0, 1 - abs(s) * 2.6) * v + 0.1 * abs(s) + (0.5 - v) * 0.17;
        return march([0, y, 0.3], [sin(s * 1.75), 0, cos(s * 1.75)], 0.035);
      },
      14,
      2,
      B.chest,
      (p) => [p[0], 0, p[2] - 0.3],
      [[0.36, 0.5, 0.05, 0.3], [0.64, 0.5, 0.05, 0.3, -1]],
    ),
  ];
  const kit = new Raw();
  // spikes along the back
  for (const [z, l, w, b] of [
    [0.3, 0.26, 0.07, B.chest],
    [-0.04, 0.17, 0.06, B.mid],
    [-0.54, 0.24, 0.065, B.pel],
    [-0.72, 0.2, 0.055, B.pel],
  ])
    for (const a of l > 0.18 ? [0, 0.62, -0.62] : [0]) {
      const p = skin(z, a, 0.02),
        k = a ? 0.7 : 1;
      kit.ray(p, add(p, [sin(a) * l * 0.7 * k, cos(a) * l * k, -l * 0.62 * k]), w, w * 0.6, [0, 0, 1], IRON[1], 0xffd27a, b, 0.22);
    }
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
        return skin(z0 + (z1 - z0) * t, s * (a0 + (a1 - a0) * t + d * 4 * t * (1 - t)), 0.03);
      });
      for (let i = 0; i < 8; i++) kit.links(P[i], P[i + 1], 0, 0.016, ...LK, by((P[i][2] + P[i + 1][2]) / 2), 0.06);
    }
    // a strap of lames down each side, ending in a tassel; a drop from the shoulder and the hip
    for (let i = 0; i < 4; i++) {
      const p = skin(-0.04, s * (1.7 + i * 0.12), 0.045);
      kit.ray(add(p, [0, 0.07, 0]), add(p, [0, -0.1, 0]), 0.075 - i * 0.008, 0.02, [0, 0, 1], IRON[1], GOLD[1], B.mid, 0.4);
    }
    for (const [z, a, b] of [
      [0.4, 1.62, B.chest],
      [-0.64, 1.28, B.pel],
    ]) {
      const p = skin(z, s * a, 0.06),
        e = add(p, [s * 0.02, -0.17, 0]);
      kit.links(p, e, 0, 0.017, ...LK, b, 0.06);
      kit.ray(e, add(e, [0, -0.2, 0]), 0.05, 0.04, [0, 0, 1], IRON[1], GOLD[1], b, 0.35);
    }
    // the throat chain, and the tail
    kit.links([s * 0.21, 2.02, 0.86], [0, 1.78, 1.03], 0.03, 0.017, ...LK, B.n1 + 1, 0.06);
  }
  kit.ray([0, 1.8, 1.03], [0, 1.6, 1.0], 0.07, 0.02, [1, 0, 0], ...GOLD, B.n1 + 1, 0.4);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    kit.ray([sin(a) * 0.03, 1.54 + cos(a) * 0.03, -0.98], [sin(a) * 0.11, 1.32 + cos(a) * 0.09 + (i % 2) * 0.05, -1.24 - (i % 3) * 0.05], 0.05, 0.03, [1, 0, 0], WHITE, 0xd8c8b0, B.tail, 0.4);
  }
  const edge = merge(build([body]), hooves, neck, crest, ruff, head, antlers, barding);
  const M = merge(edge, kit.mesh, swag.mesh);

  // what burns: the ends of the tines, small halos, the fetlocks, and every crack
  const halo = (c, r, tx, tz) =>
    ring(r, 0.011, 16, 3, 0xffc04a, B.head, (p) => {
      const y = p[1] * cos(tx) - p[2] * sin(tx),
        z = p[1] * sin(tx) + p[2] * cos(tx);
      return [c[0] + p[0] * cos(tz) - y * sin(tz), c[1] + p[0] * sin(tz) + y * cos(tz), c[2] + z];
    });
  const lights = merge(
    [...tine, [0, beam[5], beam[6], 0.036]].map(([, b, c, r]) =>
      tube([add(b, sub(c, b), 0.42), add(b, sub(c, b), 0.7), add(c, sub(c, b), 0.05)], [0, r * 0.62, 0], 4, [0xf09a2c, 0xffeeb0], B.head),
    ),
    halo([0.2, 3.1, 1.26], 0.13, 0.35, 0.2),
    halo([1.0, 3.88, 0.98], 0.17, 0.3, -0.35),
    halo([1.4, 3.62, 0.83], 0.1, -0.3, 0.4),
  );
  const S = build([body]),
    cracks = [],
    MEND = [0xffc65a, 0xf0901c];
  for (const s of [1, -1]) {
    const f = (a) => a.map((q) => [q[0] * s, q[1], q[2]]);
    for (const [w, ...way] of [
      [0.05, [0.3, 1.36, 0.2], [0.33, 1.2, 0.1], [0.3, 1.02, -0.1]],
      [0.045, [0.33, 1.2, 0.1], [0.32, 1.14, 0.28], [0.34, 1.0, 0.42], [0.3, 0.75, 0.46]],
      [0.04, [0.34, 1.32, 0.46], [0.36, 1.16, 0.5], [0.3, 1.0, 0.5]],
      [0.05, [0.34, 1.34, -0.42], [0.38, 1.16, -0.52], [0.34, 0.95, -0.6], [0.27, 0.68, -0.84]],
      [0.045, [0.38, 1.16, -0.52], [0.32, 1.12, -0.34], [0.3, 0.98, -0.2]],
      [0.035, [0.37, 1.2, -0.62], [0.33, 1.28, -0.78], [0.2, 1.36, -0.92]],
      [0.03, [0.26, 0.6, 0.47], [0.25, 0.4, 0.46], [0.25, 0.22, 0.46]],
      [0.03, [0.26, 0.56, -0.86], [0.25, 0.4, -0.8], [0.25, 0.22, -0.76]],
    ])
      cracks.push(crack(S, f(way), w, 0.09, 0.03, MEND));
  }
  // the worst of them, down the throat and over the heart
  cracks.push(
    crack(neck, [[0.02, 2.2, 1.1], [-0.03, 2.0, 1.06], [0.04, 1.8, 0.96]], 0.045, 0.08, 0.025, MEND),
    crack(S, [[0.06, 1.12, 0.82], [0.02, 1.0, 0.76], [0.1, 0.92, 0.66], [0.04, 0.84, 0.5]], 0.09, 0.07, 0.03, [0xffe08a, 0xf0901c]),
  );
  const brow = merge(
      crack(half, [[-0.004 + 0.02, 2.75, 1.14], [0.05, 2.69, 1.24], [0.03, 2.62, 1.34]], 0.018, 0.05, 0.01, MEND),
      crack(half, [[0.05, 2.69, 1.24], [0.1, 2.68, 1.2]], 0.014, 0.04, 0.006, MEND),
      crack(half, [[0.11, 2.58, 1.2], [0.09, 2.52, 1.3], [0.06, 2.5, 1.42]], 0.015, 0.05, 0.01, MEND),
    ),
    eye = tube(
      [
        [0.1, 2.665, 1.15],
        [0.108, 2.63, 1.22],
        [0.088, 2.59, 1.29],
      ],
      [0, 0.032, 0],
      5,
      0xfff2c8,
      B.fr,
    ),
    fr2fl = (b) => (b === B.fr ? B.fl : b);
  const fetlock = (x, z, b) => [
    flame([x, 0.2, z - 0.07], 0.26, 0.055, b, 4, [0xf08a1c, 0xffd070]),
    flame([x + 0.05, 0.14, z - 0.02], 0.17, 0.035, b, 4, [0xf08a1c, 0xffd070]),
    flame([x - 0.05, 0.14, z - 0.03], 0.19, 0.035, b, 4, [0xf08a1c, 0xffd070]),
  ];
  const L = merge(
    lights,
    flip(lights),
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
    flip(eye, fr2fl),
    brow,
    flip(brow, fr2fl),
    [1, -1].flatMap((s, i) => [...fetlock(s * 0.2, 0.41, B.F[i] + 2), ...fetlock(s * 0.2, -0.78, B.H[i] + 2)]),
    cracks,
  );
  return { hart: Object.assign([{ raw: M }], { edge: edge.i.length / 3 }), hartGlow: [{ raw: L }] };
}

/* ---------- Candlemother: robes with somebody in them, under a great deal of wax ---------- */
// bones, matching CANDLE in js/beasts.js; her left hand (+x) has the staff
const C = { skirts: 0, train: 1, waist: 2, chest: 3, head: 4, ar: 5, fr: 6, al: 7, fl: 8, cloak: 9, hem: 10, staff: 11, halo: 12, lit: 13, wax: 14 };
const CLOTH = [0x7d694c, 0xd9c9aa],
  WAX = [0xe2cda6, 0xfffaf0];

function candle() {
  const R = new Raw(), // drawn with an outline
    F = new Raw(), // too fine for one
    fires = [];
  const rag = (a, n) => 0.6 * abs(sin(a * n * 0.5 + 0.4)) ** 2 + 0.4 * abs(sin(a * n + 1)),
    // a candle standing at p: wax, runs down its side, and a flame for the glowing mesh
    taper = (p, h, r, bone, fire, k = 1) => {
      R.tube([add(p, [0, -0.04, 0]), p, add(p, [0, h, 0]), add(p, [0, h + 0.004, 0])], [r * 1.5, r * 1.12, r, 0.001], 6, (u) => mix(rgb(WAX[0]), rgb(WAX[1]), 0.35 + u), bone);
      for (let i = 0; i < 2; i++) {
        const a = i * 2.6 + p[0] * 9;
        R.ray(add(p, [sin(a) * r, h * 0.85, cos(a) * r]), add(p, [sin(a) * r * 1.35, -0.09 - 0.05 * i, cos(a) * r * 1.35]), r * 0.42, r * 0.3, [cos(a), 0, -sin(a)], WAX[1], WAX[0], bone, 0.7);
      }
      fires.push(flame(add(p, [0, h + 0.045 * k, 0]), 0.17 * k, 0.04 * k, fire, 5, [0xff8a1e, 0xfff0b8]));
    };

  // the gown: narrow at the belt, dragged back as she drifts, torn at the foot, which touches nothing
  const gown = (t, a, k = 1) => {
      const foot = 0.1 + 0.4 * rag(a, 7) + 0.12 * max(0, cos(a)),
        y = 1.56 + (foot - 1.56) * t,
        r = (0.17 + 0.13 * smooth(0, 0.3, t) + 0.2 * t ** 1.4 + 0.035 * t * sin(a * 9 + 0.6)) * k;
      return [sin(a) * r * 1.04, y, cos(a) * r * (cos(a) < 0 ? 1 + 0.35 * t : 0.95) - 0.12 * t * t];
    },
    skirtBones = (t, a) => {
      const w = smooth(0.2, 1, t) * (0.45 - 0.45 * cos(a)),
        u = smooth(0.25, 0, t);
      return [
        [C.skirts, (1 - w) * (1 - u)],
        [C.train, w * (1 - u)],
        [C.waist, u],
      ].sort((x, y) => y[1] - x[1]);
    };
  R.drape({
    seg: 40,
    rows: [0, 0.12, 0.35, 0.6, 0.82, 1],
    inside: 0x1c130d,
    P: gown,
    col: (t, a) => {
      const f = 0.5 + 0.5 * sin(a * 9 + 0.6);
      return mix(mix(rgb(CLOTH[0]), rgb(CLOTH[1]), 0.35 + 0.65 * f), rgb(0x4a3420), smooth(0.6, 1, t) * 0.8);
    },
    bone: skirtBones,
  });
  // the cloak: hangs from the shoulders, open in front, lined with dark
  const HALF = 2.35,
    cloak = (u, v0) => {
      const v = max(0, v0);
      const s = u * 2 - 1,
        a = PI + s * (HALF - 0.12 * v),
        r = 0.23 + 0.12 * smooth(0, 0.25, v) + 0.36 * v ** 1.5 + 0.035 * v * sin(a * 8),
        y = 1.98 - 1.36 * v - 0.26 * v * (1 - abs(s)) + (v > 0.97 ? 0.42 * rag(a, 9) - 0.2 : 0);
      return [sin(a) * r * 1.2, y, cos(a) * r * (cos(a) < 0 ? 1.05 : 0.8) - 0.04 - 0.16 * v * v];
    },
    cloakBones = (u, v) => chain([C.chest, C.cloak, C.hem], v * 2.1),
    out = (p) => [p[0], 0.1, p[2] + 0.05],
    robe = trimmed(
      cloak,
      border(0.035, 27),
      6,
      (u, v) => {
        const e = min(u, 1 - u),
          f = 0.5 + 0.5 * sin((PI + (u * 2 - 1) * HALF) * 8);
        return e < 0.036 && v < 0.98 ? rgb(0xe0ac4a) : mix(mix(rgb(0x8f7a59), rgb(0xd6c5a4), f), rgb(0x4a3420), smooth(0.55, 1, v) * 0.75);
      },
      cloakBones,
      out,
    ),
    lining = sheet(
      (u, v) => {
        const p = cloak(u, v);
        return [p[0] * 0.95, p[1] + 0.01, p[2] * 0.95 - 0.003];
      },
      14,
      4,
      () => rgb(0x2a1c13),
      cloakBones,
      (p) => out(p).map((q) => -q),
    );
  // two long stoles in front, gold down both sides, fringed
  for (const s of [1, -1]) {
    R.leaf({
      n: 8,
      m: 4,
      back: 1,
      th: 0,
      flip: -1,
      P: (u, v) => {
        const g = gown(max(0, (1.56 - (1.9 - 1.24 * u)) / 1.43), 0.45);
        return [s * (0.115 + 0.13 * u ** 1.3) + v * (0.052 + 0.012 * u), 1.9 - 1.24 * u, max(0.17 + 0.05 * u, g[2] + 0.035) + 0.03 * smooth(0, 0.2, u) - 0.012 * v * v];
      },
      front: (u, v) => (abs(v) > 0.4 ? mix(rgb(GOLD[0]), rgb(GOLD[1]), 0.6 + 0.4 * abs(v)) : mix(rgb(0xc89c4c), rgb(CLOTH[1]), 0.5 + 0.5 * sin(u * 24))),
      rear: () => rgb(CLOTH[0]),
      bone: (u) => chain([C.chest, C.waist, C.skirts], u * 3),
    });
    for (let i = 0; i < 5; i++) {
      const x = s * 0.245 + (i - 2) * 0.026,
        z = gown(0.63, 0.45)[2] + 0.055;
      R.ray([x, 0.67, z], [x + (i - 2) * 0.008, 0.53 - 0.03 * (i % 2), z + 0.01], 0.012, 0.008, [1, 0, 0], ...GOLD, C.skirts, 0.3);
    }
  }
  // the panel between them
  R.leaf({
    n: 6,
    m: 4,
    back: 0,
    th: 0,
    flip: -1,
    P: (u, v) => {
      const y = 1.48 - 1.0 * u;
      return [v * (0.06 + 0.05 * u), y, gown((1.56 - y) / 1.4, 0)[2] + 0.022];
    },
    front: (u, v) => (abs(v) > 0.8 || u > 0.95 ? rgb(GOLD[1]) : mix(rgb(CLOTH[1]), rgb(0xcbb288), u)),
    bone: (u) => chain([C.waist, C.skirts], u * 2.5),
  });

  // hood: comes forward over the brow, and is tucked into the cape
  const hood = (u, v0) => {
      const v = max(0, v0);
      const s = u * 2 - 1,
        half = 2.28 + 0.2 * v,
        a = PI + s * half,
        r = 0.02 + 0.24 * sin(min(1, v / 0.42) * PI * 0.5) + 0.07 * smooth(0.6, 1, v),
        brim = abs(s) ** 6 * (1 - 0.6 * v);
      return [sin(a) * r * (1 - 0.06 * brim), 2.84 - 0.9 * v ** 1.35 + 0.05 * brim, cos(a) * r * 1.12 + 0.03 + 0.09 * brim * smooth(0, 0.3, v)];
    },
    cowl = trimmed(
      hood,
      border(0.055, 13),
      7,
      (u, v) => (min(u, 1 - u) < 0.056 && v > 0.05 ? rgb(0xe0ac4a) : mix(rgb(0x98835f), rgb(CLOTH[1]), 0.5 + 0.5 * sin(u * 26 + v * 3))),
      (u, v) => [
        [C.head, 1 - smooth(0.6, 1, v)],
        [C.chest, smooth(0.6, 1, v)],
      ],
      (p) => [p[0], p[1] - 2.45, p[2]],
    ),
    inner = sheet(
      (u, v) => {
        const p = hood(u, v);
        return [p[0] * 0.93, p[1] - 0.015, p[2] * 0.93];
      },
      10,
      4,
      () => rgb(0x3a2a1c),
      (u, v) => [
        [C.head, 1 - smooth(0.6, 1, v)],
        [C.chest, smooth(0.6, 1, v)],
      ],
      (p) => [-p[0], 2.45 - p[1], -p[2]],
    );
  // cape over the shoulders, with a gold hem
  R.drape({
    seg: 30,
    rows: [0, 0.4, 0.8, 0.81, 1],
    P: (t, a) => {
      const r = 0.15 + 0.24 * t ** 0.7;
      return [sin(a) * r * 1.16, 2.06 - 0.36 * t - 0.05 * t * abs(sin(a)), cos(a) * r * 0.82 - 0.01];
    },
    col: (t, a) => (t > 0.805 ? rgb(0xe0ac4a) : mix(rgb(0x9c8763), rgb(CLOTH[1]), 0.5 + 0.5 * sin(a * 8))),
    bone: C.chest,
  });

  const HEAD = 2.44,
    face = [
      ell(0.135, 0.19, 0.13, { p: [0, HEAD, 0.075], color: PORC, bone: C.head }),
      ell(0.08, 0.1, 0.08, { p: [0, HEAD - 0.11, 0.1], color: PORC, bone: C.head, k: 0.07 }),
      cap([0, HEAD + 0.03, 0.195], [0, HEAD - 0.045, 0.22], 0.012, 0.018, { color: PORC, bone: C.head, k: 0.025 }),
      ell(0.03, 0.011, 0.02, { p: [0, HEAD - 0.105, 0.185], color: 0xa8766a, bone: C.head, k: 0.006 }),
    ],
    blind = [
      ell(0.147, 0.055, 0.146, { p: [0, HEAD + 0.035, 0.078], color: [0x8a5a18, 0xd9a03c], bone: C.head, disp: (x, y) => 0.005 * sin(y * 150 + x * 12) }),
    ];
  const drips = [];
  for (const s of [1, -1])
    [
      [0.17, 0.16, 0.2],
      [0.24, 0.13, 0.34],
      [0.31, 0.1, 0.24],
      [0.38, 0.03, 0.32],
      [0.36, -0.08, 0.2],
    ].forEach(([x, z, l]) =>
      drips.push(
        cap([s * x * 0.82, 2.04 - x * 0.1, z * 0.6], [s * x * 1.03, 1.99 - x * 0.35, z * 1.12], 0.045, 0.04, { color: WAX, bone: C.chest, k: 0.05 }),
        cap([s * x * 1.03, 1.99 - x * 0.35, z * 1.25], [s * x * 1.08, 1.96 - x * 0.35 - l, z * 1.5], 0.024, 0.03, { color: WAX.toReversed(), bone: C.chest, k: 0.03 }),
      ),
    );
  // arms: a wide sleeve, then black plate to the finger ends
  const SH = 0.26,
    EL = [0.44, 1.62, 0.08],
    HL = [0.52, 1.74, 0.4], // the hand on the staff
    HR = [-0.64, 1.32, 0.26]; // the open one
  const sleeve = (s, hand, up, lo) => {
    const el = [s * EL[0], EL[1], EL[2]],
      m = add(el, sub(hand, el), 0.5);
    R.tube([[s * SH, 1.94, 0], [s * 0.36, 1.8, 0.03], el], [0.1, 0.115, 0.125], 8, (u) => mix(rgb(CLOTH[1]), rgb(0xcbb796), u), up);
    R.tube([add(el, sub(el, m), 0.3), add(el, [0, -0.03, 0]), add(m, [0, -0.09, 0])], [0.06, 0.13, 0.17], 9, (u) => mix(rgb(0xd8c8a8), rgb(u > 0.9 ? 0xe0ac4a : CLOTH[1]), u), lo);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU,
        d = [sin(a) * 0.12, -0.12 - 0.03 * cos(a), cos(a) * 0.12];
      R.ray(add(m, d), add(m, [d[0] * 0.9, d[1] - 0.17 - 0.12 * (i % 2), d[2] * 0.9]), 0.05, 0.014, [cos(a), 0, -sin(a)], CLOTH[1], i % 2 ? WAX[1] : 0x6a5236, lo, 0.2);
    }
  };
  sleeve(1, HL, C.ar, C.fr);
  sleeve(-1, HR, C.al, C.fl);
  const plateOf = (el, h, b) => [
      cap(add(el, sub(h, el), 0.42), add(el, sub(h, el), 0.86), 0.066, 0.046, { color: IRON, bone: b }),
      cap(add(el, sub(h, el), 0.5), add(el, sub(h, el), 0.52), 0.074, 0.074, { color: GOLD, bone: b }),
      cap(add(el, sub(h, el), 0.82), add(el, sub(h, el), 0.84), 0.056, 0.056, { color: GOLD, bone: b }),
    ],
    knuck = (list, b, r = 0.017) => list.flatMap((P) => P.slice(1).map((q, i) => cap(P[i], q, r * (1 - i * 0.18), r * (0.82 - i * 0.25), { color: IRON, bone: b, k: 0.004 }))),
    gaunt = [
      ...plateOf(EL, HL, C.fr),
      ell(0.045, 0.06, 0.045, { p: add(HL, [0.03, 0, -0.01]), color: IRON, bone: C.fr, k: 0.02 }),
      ...knuck([0, 1, 2, 3].map((i) => [[0.05, 0.05 - i * 0.032, 0.02], [0.03, 0.05 - i * 0.032, 0.06], [-0.035, 0.048 - i * 0.032, 0.05]].map((q) => add(HL, q))), C.fr),
      ...plateOf([-EL[0], EL[1], EL[2]], HR, C.fl),
      ell(0.045, 0.035, 0.06, { p: HR, r: [0.5, 0, 0], color: IRON, bone: C.fl, k: 0.02 }),
      ...knuck([-1.5, -0.5, 0.5, 1.5].map((i) => [[i * 0.024, -0.01, 0.05], [i * 0.034, -0.02, 0.12], [i * 0.036, -0.1, 0.165]].map((q) => add(HR, q))), C.fl),
      ...knuck([[[0.04, 0, 0], [0.085, -0.02, 0.05], [0.075, -0.07, 0.09]].map((q) => add(HR, q))], C.fl),
    ];
  const parts = build([
    {
      cell: 0.016,
      tris: 110,
      span: 0.6,
      center: [0, 1.75, 0],
      ao: 0.5,
      prims: [
        cap([0, 1.5, 0], [0, 1.78, 0.01], 0.165, 0.175, { color: CLOTH, bone: C.waist }),
        cap([0, 2.0, 0.02], [0, 2.26, 0.05], 0.11, 0.085, { color: CLOTH, bone: C.head, k: 0.05, disp: (x, y, z) => 0.008 * sin(y * 95 + x * 22) }),
      ],
    },
    { cell: 0.0085, tris: 190, span: 0.4, center: [0, HEAD, 0.08], ao: 0.3, prims: face },
    { cell: 0.009, tris: 80, span: 0.4, center: [0, HEAD + 0.03, 0.08], ao: 0.2, prims: blind },
    { cell: 0.013, tris: 380, span: 1, center: [0, 1.9, 0.05], ao: 0.35, prims: drips },
    { cell: 0.0085, tris: 420, span: 1.5, center: [0, 1.5, 0.25], ao: 0.4, prims: gaunt },
  ]);
  // where the porcelain has gone
  const lines = new Raw(false);
  for (const way of [
    [[-0.1, -0.02], [-0.06, -0.06], [-0.075, -0.1], [-0.04, -0.15]],
    [[0.09, -0.03], [0.06, -0.07], [0.07, -0.12]],
    [[0.02, 0.16], [0.04, 0.12], [0.02, 0.085]],
  ])
    lines.paint(face, way.map(([x, y], i) => [x, HEAD + y, i % 3 ? 0.005 : 0.002]), 0x3a2a20, C.head);

  // collar, brooches, belt
  const loop = (c, rx, rz, w, col, bone, n = 18, k = 4) =>
    R.tube(Array.from({ length: n }, (_, i) => add(c, [sin((i / n) * TAU) * rx, 0, cos((i / n) * TAU) * rz])), w, k, (u) => rgb(col[Math.round(u * n) % 2]), bone, true);
  loop([0, 2.03, 0.02], 0.155, 0.14, 0.04, [0xe6b85a, 0xc08c34], C.chest);
  loop([0, 1.49, 0], 0.19, 0.18, 0.032, [0x3a2616, 0x8a5c1c], C.waist);
  for (const s of [1, -1]) R.tube([[s * 0.15, 1.96, 0.17], [s * 0.15, 1.96, 0.2]], [0.045, 0.03], 7, () => rgb(GOLD[1]), C.chest);
  R.block([0, 1.49, 0.195], [0.045, 0, 0], [0, 0.045, 0], [0, 0, 0.012], ...GOLD, C.waist);
  // rosary and cross
  const beads = (pts, w, bone, col = GOLD) => pts.slice(1).forEach((q, i) => F.links(pts[i], q, 0, w, ...col, bone, w * 2.6));
  beads([[0.12, 1.96, 0.2], [0.07, 1.82, 0.225], [0, 1.74, 0.235], [-0.07, 1.82, 0.225], [-0.12, 1.96, 0.2]], 0.014, C.chest);
  R.block([0, 1.655, 0.245], [0.013, 0, 0], [0, 0.075, 0], [0, 0, 0.009], ...GOLD, C.chest);
  R.block([0, 1.675, 0.247], [0.045, 0, 0], [0, 0.013, 0], [0, 0, 0.009], ...GOLD, C.chest);
  // black chain crossed at the hips, with what she has collected
  const hip = (a, y) => add(gown((1.56 - y) / 1.4, a), [sin(a) * 0.03, 0, cos(a) * 0.035]),
    BLACK = [0x14110f, 0x5a5048];
  for (const s of [1, -1]) {
    const P = Array.from({ length: 9 }, (_, i) => hip(s * (-1.5 + (i / 8) * 3), 1.42 - 0.2 * sin((i / 8) * PI * 0.9) - 0.03 * i * 0.5));
    P.slice(1).forEach((q, i) => F.links(P[i], q, 0, 0.02, ...BLACK, C.skirts, 0.062));
  }
  const drop = (a, l, what) => {
    const p = hip(a, 1.24),
      q = add(hip(a, 1.24 - l), [0, 0, 0.012]);
    F.links(p, q, 0, 0.018, ...(what === 'coin' ? GOLD : BLACK), C.skirts, 0.058);
    if (what === 'bell') bell(R, add(q, [0, -0.02, 0]), 1.2, C.skirts);
    else if (what === 'lamp') {
      R.tube([[0.05, 0], [0.065, -0.04], [0.065, -0.15], [0.03, -0.2]].map(([, y]) => add(q, [0, y, 0.03])), [0.02, 0.062, 0.062, 0.02], 6, (u) => mix(rgb(IRON[1]), rgb(IRON[0]), u), C.skirts);
      fires.push(tube([add(q, [0, -0.05, 0.075]), add(q, [0, -0.1, 0.085]), add(q, [0, -0.14, 0.075])], [0, 0.03, 0], 4, 0xffb850, C.skirts));
    } else R.tube([add(q, [0, -0.04, 0]), add(q, [0, -0.04, 0.02])], [0.045, 0.03], 8, () => rgb(GOLD[1]), C.skirts);
  };
  drop(-0.95, 0.12, 'lamp');
  drop(0.12, 0.3, 'coin');
  drop(0.8, 0.2, 'bell');
  for (const [s, h, b] of [
    [1, HL, C.fr],
    [-1, HR, C.fl],
  ]) {
    const p = add(add([s * EL[0], EL[1], EL[2]], h, 0), [s * 0.03, -0.24, 0.06]);
    F.links(p, add(p, [0, -0.3, 0]), 0, 0.018, ...BLACK, b, 0.06);
    bell(F, add(p, [0, -0.32, 0]), 1.2, b);
  }
  // black chain over each shoulder
  for (const s of [1, -1]) F.links([s * 0.17, 1.9, 0.24], [s * 0.47, 1.78, 0.02], 0.02, 0.019, ...BLACK, C.chest, 0.062);

  // the wheel behind her head, and its candles
  const hub = [0, HEAD + 0.16, -0.12],
    W = (a, r, h) => add(hub, [sin(a) * r, cos(a) * r, h]);
  R.band(W, 0.36, 0.385, 0.014, 24, (i) => mix(rgb(GOLD[0]), rgb(GOLD[1]), i % 2 ? 0.8 : 0.3), C.head);
  R.band(W, 0.42, 0.45, 0.018, 24, (i) => mix(rgb(GOLD[0]), rgb(GOLD[1]), i % 2 ? 0.4 : 0.9), C.head);
  for (let i = 0; i < 24; i++) F.ray(W((i / 24) * TAU, 0.38, 0), W(((i + 0.7) / 24) * TAU, 0.425, 0), 0.012, 0.01, [0, 0, 1], ...GOLD, C.head, 0.5);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU,
      l = i % 2 ? 0.58 : i ? 0.66 : 0.82;
    R.ray(W(a, 0.24, 0), W(a, l, 0), 0.034, 0.018, [cos(a), -sin(a), 0], IRON[1], 0xffe08a, C.head, 0.6);
    if (i % 2 === 0) for (const s of [1, -1]) R.ray(W(a, 0.46, 0), W(a + s * 0.17, 0.56, 0), 0.02, 0.012, [cos(a), -sin(a), 0], ...GOLD, C.head, 0.4);
  }
  for (const [a, h] of [
    [0.42, 0.14],
    [-0.42, 0.15],
    [-0.24, 0.08],
    [1.2, 0.13],
    [-1.2, 0.13],
  ])
    taper(W(a, 0.46, 0.0), h, 0.032, C.head, C.halo, 0.95);
  // more, stood in the wax on her shoulders and the hem of the cloak
  for (const [x, y, z, h, k] of [
    [0.22, 2.06, 0.08, 0.17, 1],
    [0.31, 2.02, 0.02, 0.23, 1.1],
    [0.38, 1.97, 0.09, 0.11, 0.85],
    [-0.21, 2.06, 0.1, 0.12, 0.9],
    [-0.3, 2.03, 0.0, 0.26, 1.1],
    [-0.38, 1.97, 0.07, 0.17, 1],
  ])
    taper([x, y, z], h, 0.034, C.chest, C.wax, k);
  for (const s of [1, -1]) {
    const p = cloak(0.5 + s * 0.3, 0.8);
    for (const [d, h] of [
      [0, 0.13],
      [0.09, 0.07],
    ]) {
      const q = add(p, [s * 0.02, 0.0, d]);
      const n = fires.length;
      taper(q, h, 0.036, C.hem, C.hem, 0.95);
      fires.length = n + 1;
    }
  }

  // the staff
  const X = HL[0],
    Z = HL[2] + 0.02,
    at = (y, x = 0, z = 0) => [X + x, y, Z + z],
    knop = (y, k = 1) =>
      R.tube([0, 0.03, 0.06, 0.09, 0.12].map((d) => at(y + d * k)), [0.026, 0.05, 0.034, 0.05, 0.026].map((r) => r * k), 7, (u) => mix(rgb(GOLD[0]), rgb(GOLD[1]), u % 0.5 ? 0.95 : 0.5), C.staff);
  R.tube([at(0.3), at(1.4), at(2.42)], 0.024, 6, (u, q) => mix(rgb(0x5a3c18), rgb(0xd8a850), 0.35 + 0.5 * q[1]), C.staff);
  R.ray(at(0.36), at(0.04), 0.045, 0.045, [1, 0, 0], ...GOLD, C.staff, 0.3);
  for (const [y, k] of [[0.42, 1], [0.7, 0.8], [1.18, 1], [1.95, 0.9], [2.24, 1.25], [2.52, 1.3]]) knop(y, k);
  R.tube([at(2.36), at(2.72)], 0.035, 6, () => rgb(GOLD[1]), C.staff);
  taper(at(2.72), 0.24, 0.045, C.staff, C.lit, 1.35);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + PI / 2,
      r = i % 3 ? 0.24 : 0.32,
      d = (k, y) => at(y, sin(a) * r * k, cos(a) * r * k),
      y = i % 3 ? 2.6 : 2.52;
    R.tube([d(0, 2.42), d(0.35, 2.32), d(0.75, 2.34), d(1, y - 0.08), d(1, y)], [0.022, 0.024, 0.022, 0.018, 0.016], 5, (u) => mix(rgb(GOLD[0]), rgb(GOLD[1]), 0.4 + u * 0.5), C.staff);
    R.tube([d(1, y - 0.02), d(1, y + 0.02), d(1, y + 0.025)], [0.025, 0.058, 0.03], 7, () => rgb(GOLD[1]), C.staff);
    taper(d(1, y + 0.03), 0.15 + 0.03 * (i % 2), 0.032, C.staff, C.lit, 1.05);
    F.ray(d(1, y), d(1.03, y - 0.2 - 0.06 * (i % 2)), 0.02, 0.014, [1, 0, 0], WAX[1], WAX[0], C.staff, 0.25);
  }

  const edge = merge(R.mesh, robe, cowl),
    M = merge(edge, parts, lines.mesh, lining, inner, F.mesh);
  return { candle: Object.assign([{ raw: M }], { edge: edge.i.length / 3 }), candleGlow: [{ raw: merge(fires) }] };
}

sculpt('beasts', { ...hart(), ...candle() }, { skinned: true });
