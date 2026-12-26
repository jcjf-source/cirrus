// Florimond, the Well Fed: the first Dawnhart, as large as a house, after concept-art/bosses/turnaround_florimond_bare_hands.png. Every
// part is measured off the turnaround, so the painting can be laid straight over him from the front, the side and the back
// (tools/florimond.py cuts it out; the places on that sheet are in SHEET below). In blossom, his first phase, he is
// florimond_option_a_in_blossom.jpg: the same body, with horns where the hands will be. js/boss_stag.js poses him and draws him larger.
import fs from 'fs';
import { sculpt, build, ell, cap, box, field, place, solid } from './sculpt.mjs';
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
// t: how the painting lies there (see LAY below), m: engraving and metal
const fresh = () => ({ p: [], n: [], c: [], j: [], w: [], m: [], t: [], i: [] });
let brush = [0, 0, 0, 0], // what the next things made are painted with
  metal = 0;
const using = (t, k, f) => {
  const was = [brush, metal];
  [brush, metal] = [t, k];
  const r = f();
  [brush, metal] = was;
  return r;
};
const vert = (M, p, n, c, bones, uv) => {
  M.p.push(...p);
  M.n.push(...n);
  M.c.push(...c);
  M.m.push(0, 0, metal);
  M.t.push(...(uv ? [...uv, brush[2], brush[3]] : brush));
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
    for (const k of ['p', 'n', 'c', 'j', 'w', 'm', 't']) for (const v of m[k]) M[k].push(v);
    for (const v of m.i) M.i.push(v + b);
  }
  return M;
};
const flip = (m, swap = (b) => b) => {
  const M = fresh();
  for (const k of ['p', 'n']) M[k] = m[k].map((v, i) => (i % 3 ? v : -v));
  for (const k of ['c', 'w', 'm', 't']) M[k] = [...m[k]];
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


/* ---------- the turnaround, as if it were 2000 pixels wide ---------- */
const K = 0.0035, // of his own measure to a pixel
  FLOOR = 1065, // the line his hooves stand on
  MID = { front: 1000, side: 356, back: 1631 };
// a place seen from the side (along, down), and how far out to his left
const at = (px, py, x = 0) => [x, (FLOOR - py) * K, (px - MID.side) * K];
// a place on his left antler, seen from the front (his right one is drawn there: x is counted from the middle), and from the side
const horn = (fx, py, sx) => [(MID.front - fx) * K, (FLOOR - py) * K, (sx - MID.side) * K];
// what is where on art/boss/florimond.webp: left, top, width, height, in pixels of a sheet of 2048 by 1600
const SW = 2048,
  SH = 1600,
  SHEET = { hair: [1612, 0, 400, 560], moss: [0, 1024, 512, 512], leaf: [512, 1024, 512, 512], lamp: [1028, 1024, 128, 544], bell: [1160, 1024, 256, 376], blaze: [1424, 1024, 160, 500] },
  // left and top of each view in the painting, then on the sheet
  VIEW = { side: [50, 330, 0, 0], front: [885, 330, 936, 0], back: [1505, 330, 1260, 0] };
const on = (k, u, v) => {
  const [x, y, w, h] = SHEET[k];
  return [(x + 2 + u * (w - 4)) / SW, (y + 2 + v * (h - 4)) / SH];
};
// the third and fourth number of `t`: how much of the painting shows, and how it is laid
const LAY = {
  bare: [0, 0, 0, 0], // only the colours given here
  uv: [0, 0, 1, 0], // a place on the sheet for every corner
  leaf: [0, 0, 1, 0.25], // gold leaf that repeats
  moss: [0, 0, 1, 0.5], // moss that repeats
  hair: [0, 0, 1, 0.75], // as uv, but white until his blossom is gone
  views: [0, 0, 1, 1], // the turnaround itself, from three sides
};
const laid = (M, t, k) => {
  const n = M.p.length / 3;
  M.t = Array.from({ length: n }, () => t).flat();
  if (k !== undefined) M.m = Array.from({ length: n }, () => [0, 0, k]).flat();
  else M.m = [...Array(n)].flatMap((_, i) => [0, 0, M.m[i * 3 + 2] || 0]);
  return M;
};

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
bone('n1', 'chest', ...at(495, 590));
bone('n2', 'n1', ...at(552, 500));
bone('n3', 'n2', ...at(576, 440));
bone('head', 'n3', ...at(592, 398));
bone('jaw', 'head', ...at(612, 446));
const EYE = at(627, 401, 0.138);
for (const [n, s] of [['l', 1], ['r', -1]]) {
  const p = (x, y, X) => at(x, y, s * X);
  bone('ant' + n, 'head', ...p(594, 352, 0.125));
  bone('ear' + n, 'head', ...p(572, 374, 0.165));
  bone('eye' + n, 'head', ...p(627, 401, 0.138));
  bone('f' + n + 0, 'chest', s * 0.2, 1.26, 0.44);
  bone('f' + n + 1, 'f' + n + 0, ...p(474, 885, 0.172));
  bone('f' + n + 2, 'f' + n + 1, ...p(469, 1014, 0.172));
  bone('h' + n + 0, 'pel', s * 0.22, 1.32, -0.61);
  bone('h' + n + 1, 'h' + n + 0, ...p(205, 775, 0.225));
  bone('h' + n + 2, 'h' + n + 1, ...p(95, 855, 0.2));
  bone('h' + n + 3, 'h' + n + 2, ...p(91, 1014, 0.195));
  bone('fr' + n, 'mid', s * 0.3, 1.62, -0.1); // what hangs down each flank
} // prettier-ignore
bone('tail', 'pel', ...at(108, 590));
bone('mane', 'n1', ...at(570, 560));

const PORC = [0xb9b2aa, 0xe4dfd8],
  WHITE = 0xe4dfd8;
const pair = (n, i) => [B[n + 'l' + i], B[n + 'r' + i]];
const M1 = { mirror: true, color: PORC };

/* ---------- the body ---------- */
const trunk = [
  ell(0.35, 0.36, 0.275, { p: at(183, 655), color: PORC, bone: B.pel }), // rump
  ell(0.375, 0.365, 0.46, { p: at(300, 652), color: PORC, bone: B.mid, k: 0.16 }),
  ell(0.365, 0.42, 0.36, { p: at(436, 640), color: PORC, bone: B.chest, k: 0.14 }),
  ell(0.17, 0.2, 0.3, { p: at(432, 545), color: PORC, bone: B.chest, k: 0.16 }), // withers
  ell(0.2, 0.23, 0.17, { p: at(506, 672), color: PORC, bone: B.chest, k: 0.12 }), // brisket
  ell(0.12, 0.3, 0.2, { ...M1, p: at(478, 662, 0.255), r: [0.12, 0, 0.1], bone: pair('f', 0), k: 0.05 }), // shoulder
  ell(0.15, 0.34, 0.25, { ...M1, p: at(192, 690, 0.215), r: [-0.22, 0, 0.1], bone: pair('h', 0), k: 0.06 }), // haunch
  // a neck to carry all that
  cap(at(492, 592), at(560, 492), 0.28, 0.19, { color: PORC, bone: B.n1, k: 0.12 }),
  cap(at(560, 492), at(580, 440), 0.185, 0.155, { color: PORC, bone: B.n2, k: 0.05 }),
  cap(at(580, 440), at(594, 398), 0.15, 0.13, { color: PORC, bone: B.n3, k: 0.05 }),
];
const limbs = [
  // forelegs: elbow, square knee, long cannon, sloping pastern
  cap(at(466, 735, 0.215), at(471, 868, 0.178), 0.122, 0.074, { ...M1, bone: pair('f', 0), k: 0.06 }),
  ell(0.05, 0.075, 0.07, { ...M1, p: at(441, 742, 0.225), bone: pair('f', 0), k: 0.06 }),
  ell(0.068, 0.08, 0.074, { ...M1, p: at(471, 884, 0.172), bone: pair('f', 1), k: 0.03 }),
  cap(at(471, 905, 0.172), at(470, 1000, 0.172), 0.058, 0.053, { ...M1, bone: pair('f', 1), k: 0.03 }),
  ell(0.06, 0.055, 0.064, { ...M1, p: at(467, 1013, 0.172), bone: pair('f', 2), k: 0.025 }),
  cap(at(470, 1020, 0.172), at(490, 1044, 0.174), 0.054, 0.062, { ...M1, bone: pair('f', 2), k: 0.02 }),
  // hind legs: stifle forward, hock back
  cap(at(214, 742, 0.225), at(113, 846, 0.205), 0.165, 0.076, { ...M1, bone: pair('h', 1), k: 0.07 }),
  ell(0.06, 0.09, 0.07, { ...M1, p: at(98, 862, 0.2), bone: pair('h', 2), k: 0.04 }),
  ell(0.034, 0.05, 0.036, { ...M1, p: at(84, 848, 0.2), bone: pair('h', 2), k: 0.04 }), // the point of the hock
  cap(at(94, 880, 0.198), at(91, 1000, 0.195), 0.06, 0.05, { ...M1, bone: pair('h', 2), k: 0.03 }),
  ell(0.06, 0.055, 0.066, { ...M1, p: at(89, 1013, 0.195), bone: pair('h', 3), k: 0.025 }),
  cap(at(92, 1020, 0.195), at(108, 1044, 0.197), 0.054, 0.062, { ...M1, bone: pair('h', 3), k: 0.02 }),
];
const tail = [cap(at(110, 588), at(88, 640), 0.045, 0.06, { color: PORC, bone: B.tail, k: 0.03 }), cap(at(88, 640), at(76, 668), 0.05, 0.008, { color: PORC, bone: B.tail, k: 0.05 })];
const body = { cell: 0.018, tris: 6200, span: 1.7, center: [0, 1.2, 0], ao: 0.55, soft: 0.05, prims: [...trunk, ...limbs] };
// cloven hooves, cast in gold
const hoof = (px, x, b) =>
  [-1, 1].map((s) => {
    const X = x + s * 0.034;
    return {
      cell: 0.0085,
      tris: 150,
      span: 0.3,
      center: at(px + 12, 1052, X),
      ao: 0.4,
      prims: [
        field(
          (p, y, z) => {
            // a slope in front, a flat sole, and thinner towards the top
            const h = y / (25 * K),
              front = z - (px + 40 - MID.side) * K + h * 23 * K,
              back = (px - 12 - MID.side) * K - z - h * 2 * K,
              side = abs(p - X) - 0.031 + h * 0.004 + 0.012 * smooth(0.02, 0.1, z - (px + 10 - MID.side) * K);
            return hypot(max(front + 0.02, 0), max(back + 0.02, 0), max(side + 0.02, 0)) + min(max(front, back, side) + 0.02, 0) - 0.02 > 0.5 ? 1 : max(hypot(max(front + 0.02, 0), max(back + 0.02, 0), max(side + 0.02, 0)) - 0.02 + min(max(front, back, side) + 0.02, 0), y - 25 * K, -y);
          },
          [0, 0.09],
          { color: [0xb09060, 0xf4e4c4], bone: b },
        ),
      ],
    };
  });
const hooves = ['l', 'r'].flatMap((n, i) => {
  const s = i ? -1 : 1;
  return [...hoof(482, s * 0.174, B['f' + n + 2]), ...hoof(99, s * 0.197, B['h' + n + 3])];
});
const dew = ['l', 'r'].flatMap((n, i) =>
  [-1, 1].flatMap((q) =>
    [[449, 0.172, 'f', 2], [71, 0.195, 'h', 3]].map(([px, x, l, k]) =>
      using(LAY.leaf, 1, () => tube([at(px + 8, 1008, (i ? -1 : 1) * x + q * 0.034), at(px + 1, 1017, (i ? -1 : 1) * x + q * 0.038), at(px, 1029, (i ? -1 : 1) * x + q * 0.038)], [0.024, 0.02, 0], 5, [0xc8954a, 0x8a5a20], B[l + n + k])),
    ),
  ),
); // prettier-ignore

/* ---------- the head ---------- */
const skull = [
  ell(0.14, 0.13, 0.15, { p: at(600, 386), color: PORC, bone: B.head }),
  ell(0.115, 0.05, 0.1, { p: at(607, 356), color: PORC, bone: B.head, k: 0.05 }),
  cap(at(634, 398), at(697, 445), 0.112, 0.058, { color: PORC, bone: B.head, k: 0.07 }), // the long face
  ell(0.06, 0.03, 0.17, { p: at(664, 404), r: [0.68, 0, 0], color: PORC, bone: B.head, k: 0.05 }), // the ridge of the nose
  ell(0.06, 0.047, 0.044, { p: at(703, 446), color: PORC, bone: B.head, k: 0.025 }), // the pad of the nose
  cap(at(664, 452), at(700, 455), 0.062, 0.046, { color: PORC, bone: B.head, k: 0.03 }), // the upper lip
  ell(0.015, 0.011, 0.02, { p: at(712, 447, 0.036), color: 0x1a1414, bone: B.head, mirror: true, sub: true, k: 0.008 }),
  // cheeks, brows, and the sockets
  cap(at(616, 428, 0.075), at(678, 446, 0.03), 0.086, 0.052, { ...M1, bone: B.head, k: 0.06 }),
  ell(0.066, 0.115, 0.115, { ...M1, p: at(612, 430, 0.088), r: [0.3, 0, 0.12], bone: B.head, k: 0.05 }),
  ell(0.042, 0.03, 0.085, { ...M1, p: at(628, 385, 0.133), r: [0.35, 0.1, 0], bone: B.head, k: 0.03 }),
  ell(0.032, 0.026, 0.055, { ...M1, p: at(632, 415, 0.128), r: [0.5, 0.2, 0], bone: B.head, k: 0.03 }),
  ell(0.034, 0.026, 0.044, { p: at(633, 401, 0.172), r: [0.3, 0.25, 0], color: PORC, bone: B.head, mirror: true, sub: true, k: 0.014 }),
];
const head = { cell: 0.0095, tris: 2300, span: 0.5, center: at(645, 405), ao: 0.45, soft: 0.02, seam: 0.008, prims: skull };
const jaw = {
  cell: 0.0095,
  tris: 420,
  span: 0.45,
  center: at(650, 455),
  ao: 0.35,
  prims: [
    cap(at(618, 446), at(688, 462), 0.066, 0.046, { color: PORC, bone: B.jaw }),
    ell(0.064, 0.034, 0.056, { p: at(690, 462), color: PORC, bone: B.jaw, k: 0.03 }),
  ],
};
// a leaf, cupped forwards; the painter's own ear lies on it
const ear = using(LAY.views, 0, () => {
  const M = fresh(),
    n = 7,
    // root, tip, upper and lower edge as they are drawn from the front
    line = [[950, 357, 574], [935, 351, 566], [917, 342, 556], [902, 336, 546], [893, 337, 539]],
    low = [[953, 383, 580], [938, 387, 575], [921, 383, 565], [903, 364, 551], [893, 337, 539]],
    f = unit([0.12, 0.1, 1]);
  for (const back of [0, 1])
    for (let i = 0; i < line.length; i++) {
      const a = horn(...line[i]),
        b = horn(...low[i]);
      for (let k = 0; k < n; k++) {
        const t = k / (n - 1),
          q = t * 2 - 1,
          deep = (1 - q * q) * 0.055 * [0.6, 1, 1, 0.6, 0][i],
          p = add(mix(a, b, t), f, -deep - back * 0.012 * (1 - q * q)),
          u = unit(sub(b, a).map((v) => v || 1e-5)),
          nn = i === 4 ? f : unit(add(f, u, -q * 0.9));
        vert(M, p, back ? nn.map((v) => -v) : nn, mix(rgb(WHITE), rgb(0x9a7a6e), back ? 0 : 1 - q * q), [[B.earl, 1]]);
      }
    }
  for (const back of [0, 1])
    for (let i = 0; i < line.length - 1; i++)
      for (let k = 0; k < n - 1; k++) {
        const a = (back * line.length + i) * n + k;
        tri(M, a, a + 1, a + n + 1);
        tri(M, a, a + n + 1, a + n);
      }
  return M;
}); // prettier-ignore
// swaps every left bone for its twin
const TWIN = {};
for (const k in B) {
  const m = k.match(/^(ant|ear|eye|fr|f|h)([lr])(\d?)$/);
  if (m) TWIN[B[k]] = B[m[1] + (m[2] === 'l' ? 'r' : 'l') + m[3]];
}
const other = (b) => TWIN[b] ?? b;
// a bone on his left antler, and the same on his right
const PAIRS = [];
const twin = (up, p) => {
  const i = BONES.length;
  BONES.push([up, ...p.map((v) => +v.toFixed(4))]);
  PAIRS.push(i);
  return i;
};

/* ---------- the antlers ---------- */
// each a line of [front, down, side] in the painting, and how thick it is along it (in pixels)
const BRANCH = [
  { P: [[966, 358, 594], [950, 332, 580], [915, 313, 554], [872, 302, 524], [845, 285, 492], [825, 256, 466], [806, 232, 442], [800, 218, 432]], r: [15, 13.5, 13, 13.5, 14.5, 13, 13, 11] }, // the beam
  { P: [[848, 296, 505], [820, 298, 494], [800, 292, 486], [789, 278, 488]], r: [9, 9.5, 8, 6.5], hand: 1 },
  { P: [[806, 232, 442], [786, 206, 420], [776, 190, 410], [771, 181, 406]], r: [11, 8.5, 7, 6.2], hand: 2 },
  { P: [[812, 238, 446], [785, 229, 408], [765, 226, 385], [756, 218, 371]], r: [10, 8, 6.5, 6], hand: 3 },
  { P: [[812, 230, 444], [821, 200, 428], [826, 168, 420], [834, 146, 418], [841, 131, 420]], r: [13, 11, 9.5, 8, 6.5], hand: 0 },
  { P: [[822, 212, 434], [838, 196, 433], [847, 184, 432], [854, 179, 433]], r: [9, 7.5, 6.5, 6], hand: 4 },
  { P: [[812, 232, 440], [806, 214, 420], [801, 203, 410]], r: [8, 6.5, 6], hand: 5 },
  { P: [[928, 320, 566], [908, 306, 566], [894, 290, 568], [888, 277, 570]], r: [11, 9, 7, 6.2], hand: 6 },
  { P: [[962, 346, 594], [957, 326, 618], [952, 310, 636], [950, 298, 643]], r: [12, 9, 7.2, 6.2], hand: 7 },
]; // prettier-ignore
const lines = BRANCH.map((b) => ({ ...b, L: spline(b.P.map((p) => horn(...p)), b.P.length * 3 + 1), R: spline(b.r.map((v) => [v * K]), b.P.length * 3 + 1).map((v) => v[0]) }));
const wood = field(
  (x, y, z) => {
    let d = 1e3;
    for (const { L, R } of lines) {
      let e = 1e3;
      for (let i = 0; i < L.length - 1; i++) {
        const A = L[i],
          C = L[i + 1],
          ab = sub(C, A),
          t = max(0, min(1, dot([x - A[0], y - A[1], z - A[2]], ab) / dot(ab, ab)));
        e = min(e, hypot(x - A[0] - ab[0] * t, y - A[1] - ab[1] * t, z - A[2] - ab[2] * t) - R[i] - (R[i + 1] - R[i]) * t);
      }
      const k = 0.04,
        h = max(k - abs(d - e), 0) / k;
      d = min(d, e) - (h * h * k) / 4;
    }
    // knots, and hollows that run along
    const q = horn(966, 356, 594),
      root = hypot(x - q[0], y - q[1], z - q[2]);
    return d - 0.0035 * sin(x * 31 + y * 17) * sin(z * 27 - y * 12) - 0.012 * exp(-(((root - 0.02) / 0.03) ** 2)) * (1 + 0.8 * sin(atan2(x - q[0], z - q[2]) * 7));
  },
  [2.4, 3.4],
  { color: [0xc8a878, 0xf4e4c4], metal: 1, bone: B.antl },
);
const antlerM = laid(build([{ cell: 0.0125, tris: 3000, span: 0.75, center: horn(840, 240, 500), ao: 0.5, prims: [wood] }]), LAY.leaf, 1);
const ring = (o, d, R, r, b, col = [0xf4e4c4, 0xfff4e0]) => {
  d = unit(d);
  const u = unit(cross(d, abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
    v = cross(d, u);
  return using(LAY.leaf, 1, () => tube([...Array(13)].map((_, i) => add(add(o, u, cos((i / 12) * 2 * PI) * R), v, sin((i / 12) * 2 * PI) * R)), Array(13).fill(r), 5, col, b));
};

/* ---------- hands ---------- */
// one hand along +y, its palm towards +z and its thumb towards +x. bend: how far each finger is folded, from the little one
const handParts = (bend, thumb, b, f) => {
  const o = { color: [0xd6cab8, 0xf8f0e2], bone: b },
    P = [
      cap([0, -0.03, 0], [0, 0.02, 0], 0.021, 0.024, o),
      ell(0.037, 0.046, 0.0165, { ...o, p: [0, 0.054, 0], k: 0.018 }),
      ell(0.018, 0.032, 0.016, { ...o, p: [0.022, 0.042, 0.007], k: 0.014 }),
    ];
  [[-0.028, 0.086, 0.05, -0.2], [-0.0095, 0.094, 0.066, -0.05], [0.0095, 0.094, 0.07, 0.06], [0.027, 0.088, 0.062, 0.2]].forEach(([x, y, L, sp], i) => {
    let p = [x, y, 0],
      a = bend[i] * 0.55;
    [0.42, 0.33, 0.25].forEach((l, k) => {
      const q = add(p, [sin(sp) * cos(a), cos(sp) * cos(a), sin(a)], L * l);
      P.push(cap(p, q, 0.0092 - k * 0.0011, 0.0084 - k * 0.0014, { ...o, bone: f, k: k ? 0.002 : 0.009 }));
      p = q;
      a += bend[i] * [1, 0.8, 0][k];
    });
  });
  const t0 = [0.03, 0.034, 0.006],
    t1 = add(t0, unit([0.8 - thumb * 0.5, 0.7, 0.35 + thumb * 0.5]), 0.034);
  P.push(cap(t0, t1, 0.0125, 0.0098, { ...o, k: 0.012 }), cap(t1, add(t1, unit([0.3 - thumb * 0.5, 0.9, 0.3 + thumb * 0.4]), 0.03), 0.0095, 0.006, { ...o, k: 0.003 }));
  return P;
}; // prettier-ignore
const HS = 1.16; // a little larger than they are drawn, to be seen from where you stand
const handMesh = (bend, thumb, tris = 400) => build([{ cell: 0.0042, tris, span: 0.14, center: [0.005, 0.07, 0.02], ao: 0.5, soft: 0.006, prims: handParts(bend, thumb, 0, 1) }]);
const CUP = handMesh([0.75, 0.62, 0.5, 0.42], 0.35),
  REACH = handMesh([0.42, 0.26, 0.2, 0.3], 0.1),
  HOLD = handMesh([1.25, 1.2, 1.15, 1.1], 0.8, 300);
// o wrist, d along the hand, q out of the palm. side -1 for the other hand
const setHand = (M, o, d, q, s, side, bones) => {
  d = unit(d);
  q = unit(add(q, d, -dot(q, d)));
  const x = cross(d, q).map((v) => v * side),
    to = (v, w = 1) => add(add(add(w ? o : [0, 0, 0], x, v[0] * (w ? s : 1)), d, v[1] * (w ? s : 1)), q, v[2] * (w ? s : 1)),
    R = fresh(),
    n = M.p.length / 3;
  for (let i = 0; i < n; i++) {
    R.p.push(...to(M.p.slice(i * 3, i * 3 + 3)));
    R.n.push(...to(M.n.slice(i * 3, i * 3 + 3), 0));
  }
  R.c = [...M.c];
  R.w = [...M.w];
  R.j = M.j.map((b, i) => (M.w[i] ? bones[b] : 0));
  for (let i = 0; i < M.i.length; i += 3) R.i.push(M.i[i], M.i[i + (side < 0 ? 2 : 1)], M.i[i + (side < 0 ? 1 : 2)]);
  return { mesh: laid(R, LAY.bare, 0), k: to([0, 0.09, 0]), axis: cross(d, q), at: to };
};
// [along the hand, out of the palm, which hand, 1 holds a candle] in the order of `hand` above. +x is his left
const HANDS_AT = [
  [[-0.72, 0.55, 0.1], [0.3, 0.9, 0.25], 1, 1],
  [[0.1, 1, 0.05], [-0.45, 0, 0.9], -1, 0],
  [[0.34, 0.94, -0.12], [-0.3, 0.25, 0.9], -1, 1],
  [[0.86, 0.36, -0.5], [-0.2, 0.95, 0.1], 1, 1],
  [[-0.85, 0.5, 0.2], [0.3, 0.9, 0.25], 1, 1],
  [[0.12, 0.98, -0.2], [0.2, 0.1, 0.95], -1, 0],
  [[0.02, 1, 0.1], [-0.4, 0, 0.9], -1, 0],
  [[0.3, 0.86, 0.42], [-0.25, 0.1, 0.95], -1, 1],
]; // prettier-ignore
const FINGERS = [], // [bone, the axis the fingers fold about]
  PALMS = [], // each whole hand, with whatever it holds
  HORNS = [], // the tine that stands there instead, in his first phase
  hands = [],
  candles = [],
  flames = [],
  tines = [];
// each flame is a drop of light, white at its heart
const flame = (p, h, r, b) => tube([p, add(p, [0, h * 0.14, 0]), add(p, [0, h * 0.36, 0]), add(p, [0, h * 0.66, 0]), add(p, [0, h, 0])], [0, r * 0.72, r, r * 0.5, 0], 6, [0xffd890, 0xff9a3a], b);
for (const { hand: i, L, P } of lines) {
  if (i === undefined) continue;
  const [d, q, side, holds] = HANDS_AT[i],
    o = L[L.length - 1],
    along = unit(sub(o, L[L.length - 4])),
    palm = twin(B.antl, o),
    fing = twin(palm, o),
    tine = twin(B.antl, o),
    h = setHand(holds ? CUP : REACH, o, d, q, HS, side, [palm, fing]);
  BONES[fing] = [palm, ...h.k.map((v) => +v.toFixed(4))];
  PALMS.push(palm);
  HORNS.push(tine);
  FINGERS.push([fing, h.axis.map((v) => +v.toFixed(3)), 0]);
  hands.push(h.mesh);
  hands.push(ring(add(o, along, -0.012), along, 0.0245, 0.0062, B.antl), ring(add(o, along, -0.028), along, 0.026, 0.005, B.antl));
  if (holds) {
    // it stands upright in the palm, whichever way the hand is held
    const flat = unit(q)[1] > 0.6,
      c = h.at(flat ? [0, 0.062, 0.012] : [0, 0.05, 0.034]),
      H = 0.092,
      r = 0.0195;
    candles.push(tube([add(c, [0, -0.006, 0]), add(c, [0, H * 0.5, 0]), add(c, [0, H - 0.006, 0]), add(c, [0, H, 0]), add(c, [0, H - 0.008, 0])], [r * 1.12, r, r * 1.04, r * 0.8, 0], 8, [0xe0b878, 0xfff0cc], palm));
    flames.push(flame(add(c, [0, H + 0.002, 0]), 0.075, 0.0165, palm));
  }
  // the horn: on from where the branch stops, up and inwards
  const top = i === 0 || i === 4 ? [-0.03, 0.34, 0.02] : [0.02, 0.32, along[2] * 0.16],
    a = add(o, along, -0.03);
  tines.push(using(LAY.leaf, 1, () => tube(spline([a, add(a, along, 0.1), add(add(a, along, 0.17), top, 0.35), add(add(a, along, 0.17), top, 0.95)], 9), [0.024, 0.0255, 0.025, 0.0235, 0.021, 0.018, 0.0135, 0.0075, 0], 7, [0xc08a3c, 0xffe0a0], tine)));
}
// hands that already hold on to the beam while it blossoms: [how far along the beam, turn round it, size]
const CLINGS = [];
for (const [t, a, side] of [[0.2, 0.6, 1], [0.42, 2.4, -1], [0.62, 0.2, 1]]) {
  const L = lines[0].L,
    c = at3(L, t),
    d = unit(sub(at3(L, t + 0.04), at3(L, t - 0.04))),
    u = unit(cross(d, [0, 0, 1])),
    v = cross(d, u),
    out = add(u.map((q) => q * cos(a)), v, sin(a)),
    round = unit(add(cross(d, out).map((q) => q * side), d, 0.35)),
    o = add(add(c, out, 0.052), round, -0.075),
    b = twin(B.antl, o),
    h = setHand(HOLD, o, round, out.map((q) => -q), 1.05, side, [b, b]);
  CLINGS.push(b);
  hands.push(h.mesh);
} // prettier-ignore

/* ---------- what people have hung there ---------- */
const link = (o, d, up, L, r, b) => {
  const side = unit(cross(d, up)),
    Q = [[-0.5, 0], [-0.34, 0.27], [0.34, 0.27], [0.5, 0], [0.34, -0.27], [-0.34, -0.27], [-0.5, 0]].map(([x, y]) => add(add(o, d, x * L), side, y * L));
  return tube(Q, Q.map(() => r), 3, [0xc0a070, 0xe8d0a0], b);
}; // prettier-ignore
const chainOf = (P, b, L = 0.036) =>
  using(LAY.leaf, 1, () => {
    const len = P.slice(1).reduce((s, p, i) => s + hypot(...sub(p, P[i])), 0),
      n = max(1, Math.round(len / (L * 0.76))),
      even = [];
    // evenly along, whatever the points are
    for (let k = 0; k < n; k++) {
      let s = ((k + 0.5) / n) * len,
        i = 0;
      while (i < P.length - 2 && s > hypot(...sub(P[i + 1], P[i]))) s -= hypot(...sub(P[i + 1], P[i++]));
      const d = unit(sub(P[i + 1], P[i]));
      even.push([add(P[i], d, s), d]);
    }
    return even.map(([p, d], k) => link(p, d, unit(cross(d, abs(d[1]) > 0.8 ? [k % 2, 0, 1 - (k % 2)] : k % 2 ? [0, 1, 0] : cross(d, [0, 1, 0]))), L, 0.0052, b(k / n)));
  }).flat();
const swag = (a, b, sag) => [...Array(13)].map((_, i) => add(mix(a, b, i / 12), [0, -sag * 4 * (i / 12) * (1 - i / 12), 0]));
// a turned thing with n sides: rows of [how far down, radius]. Its picture runs once down each side
const turned = (o, rows, n, key, b, s) => {
  const M = fresh(),
    y0 = rows[0][0],
    y1 = rows[rows.length - 1][0];
  for (let k = 0; k < n; k++) {
    const A = ((k - 0.5) / n) * 2 * PI,
      C = ((k + 0.5) / n) * 2 * PI,
      m = (k / n) * 2 * PI;
    const ids = rows.map(([y, r], i) => {
      const [ya, ra] = rows[max(0, i - 1)],
        [yb, rb] = rows[min(rows.length - 1, i + 1)],
        nn = (a) => unit([sin(a), ((rb - ra) / (yb - ya || 1e-3)) * 0.8, cos(a)]),
        v = (y - y0) / (y1 - y0);
      return [[A, 0], [C, 1]].map(([a, u]) => vert(M, [o[0] + sin(a) * r * s, o[1] - y * s, o[2] + cos(a) * r * s], nn(n > 6 ? a : m), rgb(0xe8c88c), typeof b === 'function' ? b() : [[b, 1]], on(key, n > 6 ? 0.5 + 0.46 * sin(a) * (r / rows[rows.length - 1][1]) : u, v)));
    });
    for (let i = 0; i < rows.length - 1; i++) {
      tri(M, ids[i][0], ids[i][1], ids[i + 1][1]);
      tri(M, ids[i][0], ids[i + 1][1], ids[i + 1][0]);
    }
  }
  return M;
}; // prettier-ignore
const LANTERN = [[352, 0], [356, 3], [366, 11], [377, 19], [380, 22], [383, 18.5], [420, 18.5], [422, 21], [426, 19], [436, 9], [440, 3], [446, 3.6], [454, 0]].map(([y, r]) => [(y - 352) * K, r * K]), // prettier-ignore
  BELL = [[637, 0], [642, 6], [650, 12], [668, 15], [680, 19], [688, 22.5]].map(([y, r]) => [(y - 637) * K, r * K]);
const bell = (o, s, b) => {
  const M = using(LAY.uv, 1, () => turned(o, BELL, 10, 'bell', b, s)),
    [, y] = SHEET.bell;
  // the picture goes on below the rim: only its upper part belongs to the bell
  for (let i = 1; i < M.t.length; i += 4) M.t[i] = y / SH + (M.t[i] - y / SH) * 0.8;
  return [M, using(LAY.leaf, 1, () => tube([add(o, [0, -0.15 * s, 0]), add(o, [0, -0.175 * s, 0]), add(o, [0, -0.2 * s, 0])], [0.012 * s, 0.02 * s, 0], 6, [0x8a5a20, 0xc8954a], b))];
};
const hangs = [],
  LAMPS = [];
const lampAt = (p, drop, s, what) => {
  const i = twin(B.antl, p),
    o = add(p, [0, -drop, 0]);
  LAMPS.push(i);
  hangs.push(...chainOf([p, o], () => i, 0.034));
  if (what === 'bell') hangs.push(...bell(o, s, i));
  else hangs.push(using(LAY.uv, 1, () => turned(add(o, [0, 0.004, 0]), LANTERN, 6, 'lamp', i, s)));
};
const LS = 1.12;
lampAt(horn(800, 304, 486), 47 * K, LS); // the largest, under the fork
lampAt(horn(858, 312, 517), 95 * K, LS * 0.92);
lampAt(horn(752, 236, 369), 58 * K, LS * 0.9);
lampAt(horn(874, 186, 432), 26 * K, 0.42, 'bell');
hangs.push(...chainOf(swag(horn(762, 232, 380), horn(797, 303, 478), 0.2), () => B.antl), ...chainOf(swag(horn(814, 303, 500), horn(897, 316, 550), 0.15), () => B.antl)); // prettier-ignore
hangs.push(ring(horn(924, 317, 562), sub(horn(915, 313, 554), horn(935, 322, 570)), 0.052, 0.008, B.antl), ring(horn(802, 294, 487), [1, 0.15, 0], 0.036, 0.008, B.antl));

/* ---------- the mane ---------- */
const hairPrims = [
  cap(at(505, 585), at(556, 492), 0.3, 0.215, {}),
  cap(at(556, 492), at(584, 425), 0.21, 0.165, { k: 0.05 }),
  ell(0.2, 0.31, 0.17, { p: at(588, 580), k: 0.1 }),
  ell(0.13, 0.2, 0.1, { p: at(570, 672), k: 0.1 }),
];
const hairAt = solid([...hairPrims, ell(0.33, 0.42, 0.33, { p: at(442, 645), k: 0.06 })]),
  headAt = solid(skull);
const slope = (F, p, e = 0.004) => unit([0, 1, 2].map((a) => F(...p.map((v, i) => v + (i === a ? e : 0))) - F(...p.map((v, i) => v - (i === a ? e : 0)))));
// which bones move the hair there
const N0 = at(495, 600),
  N1 = at(592, 398);
const neckBones = (p, loose = 0) => {
  const d = sub(N1, N0),
    t = max(0, min(0.999, dot(sub(p, N0), d) / dot(d, d))) * 3,
    ids = [B.chest, B.n1, B.n2, B.n3],
    i = Math.floor(t),
    f = smooth(0.2, 0.8, t - i),
    L = [[ids[i], (1 - f) * (1 - loose)], [ids[min(3, i + 1)], f * (1 - loose)]];
  if (loose) L.push([B.mane, loose]);
  return L;
}; // prettier-ignore
const mane = [];
const lockAt = (p, L, w, o = {}) => {
  // down from its root over whatever is under it, lifting off towards the end
  const n = 7,
    P = [],
    N = [],
    wave = rnd(0, 6),
    amp = rnd(0.1, 0.4) * (rnd() < 0.5 ? -1 : 1);
  let q = p;
  for (let k = 0; k <= n; k++) {
    const t = k / n,
      nn = slope(hairAt, q);
    P.push(q);
    N.push(nn);
    const down = unit(add(add([0, -1, 0], o.dir ?? [0, 0, 0]), nn, 0.05)),
      flat = unit(add(down, nn, -dot(down, nn) * 0.92)),
      s = unit(cross(flat, nn)),
      e = add(add(q, flat, L / n), s, (amp * sin(t * 3.2 + wave) * L) / n);
    const lift = (o.lift ?? 0.012) + 0.05 * sin(min(1, t * 1.25) * PI * 0.8) * (o.puff ?? 1),
      h = hairAt(...e),
      nm = slope(hairAt, e);
    q = h < lift || k < 2 ? add(e, nm, lift - h) : e;
    if (k > n - 3) q = add(q, nm, 0.014 * (k - n + 3)); // the ends turn out
  }
  const M = fresh(),
    u0 = rnd(0, 0.7),
    v0 = rnd(0, 0.12),
    ids = P.map((c, k) => {
      const t = k / n,
        T = unit(sub(P[min(n, k + 1)], P[max(0, k - 1)])),
        s = unit(cross(T, N[k])),
        W = w * [0.62, 0.95, 1.08, 1.05, 0.92, 0.7, 0.42, 0][k],
        loose = t * 0.75 * (o.loose ?? 1),
        c0 = [0.55, 0.82, 0.96, 1.02, 1.05, 1.05, 1.03, 1][k];
      if (!W) return [vert(M, c, N[k], [1, 1, 1].map((v) => v * c0), neckBones(p, loose), on('hair', u0 + 0.14, v0 + 0.86))];
      return [[-1, -0.012, -0.8], [-0.42, 0.014, -0.3], [0.42, 0.014, 0.3], [1, -0.012, 0.8]].map(([x, h, b], j) =>
        vert(M, add(add(c, s, x * W * 0.5), N[k], h), unit(add(N[k], s, b)), [1, 1, 1].map((v) => v * c0 * (j % 3 ? 1 : 0.62)), neckBones(p, loose), on('hair', u0 + (j / 3) * 0.28, v0 + t * 0.86)),
      ); // prettier-ignore
    });
  for (let k = 0; k < n; k++)
    for (let j = 0; j < 3; j++) {
      const a = ids[k][j],
        b = ids[k][j + 1];
      if (ids[k + 1].length === 1) tri(M, a, b, ids[k + 1][0]);
      else {
        tri(M, a, b, ids[k + 1][j + 1]);
        tri(M, a, ids[k + 1][j + 1], ids[k + 1][j]);
      }
    }
  mane.push(M);
};
using(LAY.hair, 0, () => {
  // from the poll to the brisket, row under row
  const ROWS = 11;
  for (let r = 0; r < ROWS; r++) {
    const s = r / (ROWS - 1),
      c = at3([at(590, 398), at(578, 440), at(560, 490), at(538, 540), at(520, 590)], s),
      n = Math.round(13 + s * 7);
    for (let i = 0; i < n; i++) {
      const a = ((i + (r % 2) * 0.5 + rnd(-0.2, 0.2)) / n) * 2 * PI,
        d = unit([sin(a), -0.25 * cos(a), cos(a)]);
      // out from the middle of the neck to its surface
      let p = c;
      for (let k = 0; k < 40 && hairAt(...p) < -0.002; k++) p = add(p, d, max(0.004, -hairAt(...p) * 0.7));
      for (let k = 0; k < 30 && headAt(...p) < 0.004; k++) p = add(p, [0, -0.012, -0.003]);
      for (let k = 0; k < 20 && hairAt(...p) > 0.008; k++) p = add(p, slope(hairAt, p), -hairAt(...p) * 0.8);
      if (p[2] < at(478, 0)[2] && s > 0.55) continue; // the moss begins there
      const front = max(0, cos(a));
      lockAt(p, (0.3 + 0.14 * s + 0.1 * front * s) * (1 - 0.4 * s * (1 - front)) * rnd(0.85, 1.2), 0.1 + 0.02 * s, { dir: [0, 0, 0.1 * front] });
    }
  }
  // the beard under it, to a point
  for (let r = 0; r < 6; r++)
    for (let i = 0; i < 11 - r; i++) {
      const u = (i + 0.5) / (11 - r) - 0.5 + rnd(-0.03, 0.03),
        y = at(0, 606 + r * 20)[1];
      let p = [u * (0.6 - r * 0.06), y, 1.1];
      for (let k = 0; k < 60 && hairAt(...p) > 0.012; k++) p[2] -= max(0.004, hairAt(...p) * 0.6);
      lockAt(p, (0.3 + 0.12 * (1 - abs(u) * 2)) * rnd(0.85, 1.12), 0.09, { dir: [-u * 0.5, 0, -0.1], puff: 0.7, loose: 0.7 });
    }
});
// under the locks, for wherever they part
const core = laid(build([{ cell: 0.024, tris: 700, span: 0.8, center: at(545, 560), ao: 0, skin: (x, y, z) => Object.fromEntries(neckBones([x, y, z])), prims: hairPrims.map((q) => ({ ...q, colour: () => [0.5, 0.5, 0.5] })) }]), LAY.hair);
for (let i = 0; i < core.t.length; i += 4) {
  const [u, v] = on('hair', 0.35 + ((core.p[(i / 4) * 3] * 1.3) % 0.3), min(0.95, max(0.05, (core.p[(i / 4) * 3 + 1] - 1.2) * 0.8)));
  core.t[i] = u;
  core.t[i + 1] = v;
}

// his tail: white locks
const scut = laid(build([{ cell: 0.016, tris: 160, span: 0.4, center: at(94, 625), ao: 0.3, prims: tail }]), LAY.bare, 0);
using(LAY.bare, 0, () => {
  const was = mane.length;
  for (let i = 0; i < 15; i++) {
    const t = (i % 5) / 5,
      a = (i / 15) * 2 * PI * 4.2,
      c = mix(at(108, 588), at(86, 642), t),
      L = spline([add(c, [sin(a) * 0.03, 0.01, cos(a) * 0.025]), add(c, [sin(a) * 0.075, -0.07, cos(a) * 0.05 - 0.02]), add(c, [sin(a) * 0.05, -0.17, cos(a) * 0.03 - 0.045])], 5);
    mane.push(tube(L, [0.018, 0.034, 0.034, 0.02, 0], 5, [0xc8beb2, 0xf6f0e6], B.tail, { squash: [1.2, 0.5] }));
  }
  scut.also = mane.splice(was);
});

/* ---------- a rope of bells round his neck ---------- */
const HALF = [[0, 462, 472], [0.14, 470, 480], [0.25, 498, 500], [0.295, 535, 520], [0.28, 578, 550], [0.215, 610, 588], [0.115, 632, 616], [0, 641, 626]].map(([x, y, z]) => at(z, y, x)), // prettier-ignore
  LOOP = [...HALF, ...HALF.slice(1, -1).reverse().map(([x, y, z]) => [-x, y, z])];
// lies on the hair, never in it
const ropeAt = (t) => {
  const q = (((t % 1) + 1) % 1) * LOOP.length,
    i = Math.floor(q),
    G = [-1, 0, 1, 2].map((k) => LOOP[(i + k + LOOP.length) % LOOP.length]),
    p = spline(G, 31)[10 + Math.round((q - i) * 10)],
    h = hairAt(...p);
  return h < 0.09 ? add(p, slope(hairAt, p), 0.09 - h) : p;
};
const rope = [];
{
  const n = 56;
  for (let k = 0; k < 3; k++)
    rope.push(
      tube(
        [...Array(n + 1)].map((_, i) => {
          const p = ropeAt(i / n),
            d = unit(sub(ropeAt((i + 0.6) / n), ropeAt((i - 0.6) / n))),
            u = unit(cross(d, [0, 0.3, 1])),
            v = cross(d, u),
            a = (i / n) * 2 * PI * 13 + (k / 3) * 2 * PI;
          return add(add(p, u, cos(a) * 0.0165), v, sin(a) * 0.0165);
        }),
        Array(n + 1).fill(0.0185),
        5,
        k ? 0x8e1f28 : 0xa62a34,
        0,
      ),
    );
  for (const M of rope)
    for (let i = 0; i < M.p.length / 3; i++) {
      const b = neckBones(M.p.slice(i * 3, i * 3 + 3), 0.25);
      for (let a = 0; a < 4; a++) {
        M.j[i * 4 + a] = b[a]?.[0] ?? 0;
        M.w[i * 4 + a] = b[a]?.[1] ?? 0;
      }
    }
}
const collar = [];
for (const [t, s] of [[0.5, 1.02], [0.435, 0.74], [0.565, 0.74], [0.372, 0.68], [0.628, 0.68], [0.312, 0.56], [0.688, 0.56]]) {
  const p = ropeAt(t),
    out = slope(hairAt, p),
    o = add(add(p, out, 0.03 + 0.03 * s), [0, -0.03, 0]);
  collar.push(...bell(o, s, () => neckBones(p, 0.5)), ring(add(p, out, 0.004), cross(out, [0, 1, 0]), 0.036, 0.006, () => neckBones(p, 0.4)));
} // prettier-ignore

/* ---------- moss: he has stood still for a long time ---------- */
const trunkAt = solid(trunk);
// how far down it hangs, by where along him (in pixels of the painting)
const EDGE = [[340, 13, 92], [150, 16, 38], [270, 11, 40], [206, 9, 46], [388, 12, 40], [452, 10, 28], [118, 10, 26]];
const mossEdge = (x, z) => {
  const p = z / K + MID.side + (x < 0 ? 7 : 0);
  let y = 604 + 9 * sin(p * 0.09 + 1) + 7 * sin(p * 0.21) + 4 * sin(p * 0.47);
  for (const [c, w, d] of EDGE) y += d * exp(-(((p - c) / w) ** 2));
  return (FLOOR - y - 24 * smooth(130, 90, p) * (1 - smooth(0.05, 0.12, abs(x)))) * K;
};
const mossAt = (x, y, z) => {
  const lump = 0.013 * sin(x * 31 + 1) * sin(z * 29 + y * 14) + 0.009 * sin(z * 53 + x * 23) * sin(y * 47),
    // up to the mane, and no further
    fore = z - (0.415 + 0.1 * smooth(1.95, 1.6, y) + 0.02 * sin(y * 40));
  return max(trunkAt(x, y, z) - 0.03 - lump - 0.022 * smooth(1.6, 1.85, y), mossEdge(x, z) - y, fore) * 0.8;
};
const mossSkin = (x, y, z) => {
  const c = smooth(-0.02, 0.3, z),
    p = smooth(-0.15, -0.5, z),
    low = smooth(1.66, 1.4, y) * (1 - smooth(0.25, 0.5, abs(z + 0.1))),
    n = smooth(0.42, 0.62, z) * 0.6;
  return { [B.chest]: c * (1 - n), [B.n1]: n, [B.pel]: p, [B.mid]: max(0, 1 - c - p) * (1 - low * 0.7), [x > 0 ? B.frl : B.frr]: low * 0.5 };
};
const mossBones = (p) => Object.entries(mossSkin(...p)).filter(([, w]) => w > 0.01).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([b, w]) => [+b, w]).map((q, _, L) => [q[0], q[1] / L.reduce((s, v) => s + v[1], 0)]); // prettier-ignore
const moss = laid(
  build([
    {
      cell: 0.02,
      tris: 2600,
      span: 1.3,
      center: [0, 1.6, -0.15],
      ao: 0.4,
      skin: mossSkin,
      prims: [field(mossAt, [1.3, 1.95], { color: [0x8a9468, 0xffffff] })],
      keep: (p, n) => n[1] > -0.8 || p[1] > 1.6,
    },
  ]),
  LAY.moss,
);
// the place on something under a spot of the painting, seen from his left (side 1) or his right
const onto = (F, px, py, side = 1) => {
  const p = at(px, py, side * 0.62);
  for (let i = 0; i < 90; i++) {
    const d = F(...p);
    if (d < 0.001) return p;
    p[0] -= side * max(0.004, d * 0.7);
    if (p[0] * side < 0) {
      // above his back: lie down on the ridge of it
      p[0] = side * rnd(0.01, 0.1);
      p[1] = 2.4;
      for (let k = 0; k < 90 && F(...p) > 0.001; k++) p[1] -= max(0.004, F(...p) * 0.7);
      return p;
    }
  }
  return p;
};
const GREEN = [[0x3a4814, 0x8c9634], [0x4a5418, 0xa8a040], [0x2f3d12, 0x74822c]]; // prettier-ignore
// a few blades from one root
const tuft = (p, n, L, w, k, droop = 0) => {
  const M = fresh(),
    bones = mossBones(p),
    [a, b] = GREEN[k % 3].map(rgb);
  for (let i = 0; i < 5; i++) {
    const d = unit(add(add(n, [rnd(-0.75, 0.75), rnd(-0.2, 0.5), rnd(-0.75, 0.75)]), [0, -droop, 0])),
      s = unit(cross(d, [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)])),
      l = L * rnd(0.6, 1.25),
      nn = unit(add(n, [0, 0.7, 0])),
      q = add(p, [rnd(-0.02, 0.02), 0, rnd(-0.02, 0.02)]),
      mid = add(q, d, l * 0.55),
      end = add(add(q, d, l), [0, -l * (0.18 + droop * 0.5), 0]),
      v = [vert(M, add(q, s, w), nn, a, bones), vert(M, add(q, s, -w), nn, a, bones), vert(M, add(mid, s, w * 0.7), nn, mix(a, b, 0.7), bones), vert(M, add(mid, s, -w * 0.7), nn, mix(a, b, 0.7), bones), vert(M, end, nn, b, bones)]; // prettier-ignore
    for (const [a, b, c] of [[0, 1, 3], [0, 3, 2], [2, 3, 4]]) tri(M, v[a], v[b], v[c]); // prettier-ignore
  }
  return M;
};
const grass = [];
for (let i = 0; i < 330; i++) {
  const s = i % 2 ? 1 : -1,
    a = rnd(-0.2, 1.25), // round from the ridge to the flank
    z = (rnd(104, 486) - MID.side) * K,
    d = [s * sin(a), cos(a), 0];
  let p = add([0, 1.5, z], d, 0.75);
  for (let k = 0; k < 60 && mossAt(...p) > 0.002; k++) p = add(p, d, -max(0.004, mossAt(...p) * 0.8));
  if (p[1] < 1.45 || mossAt(...p) > 0.02) continue;
  grass.push(tuft(add(p, d, -0.012), slope(mossAt, p), rnd(0.045, 0.085) * (rnd() < 0.08 ? 1.7 : 0.8), 0.0055, i));
}
// what hangs over the edge
for (let i = 0; i < 170; i++) {
  const s = i % 2 ? 1 : -1,
    px = rnd(112, 482),
    z = (px - MID.side) * K,
    y = mossEdge(s * 0.3, z) + 0.02,
    p = onto(trunkAt, px, FLOOR - y / K, s);
  if (abs(p[0]) > 0.05) grass.push(tuft(add(p, [s * 0.022, 0.01, 0]), [s * 0.5, -0.6, 0], rnd(0.06, 0.15), 0.0055, i, 1));
}
// roots, as they are painted on his right; on his left the same, a little further on
const ROOTS = [
  [[428, 545], [418, 566], [410, 590], [404, 612], [382, 632], [352, 642], [350, 662], [368, 682], [370, 706], [380, 745]],
  [[410, 590], [424, 616], [426, 640], [404, 662], [390, 676], [372, 684]],
  [[405, 562], [388, 578], [382, 604], [360, 622], [330, 632], [305, 622], [286, 596], [276, 578]],
  [[300, 606], [292, 628], [302, 650], [322, 664], [330, 690]],
  [[258, 572], [240, 592], [236, 618], [248, 640], [254, 668]],
  [[196, 566], [194, 594], [198, 626], [208, 652], [206, 690], [210, 728]],
  [[240, 592], [214, 600], [190, 590], [172, 596], [150, 618]],
  [[286, 596], [262, 606], [240, 600]],
  [[350, 662], [340, 690], [344, 716], [330, 742]],
]; // prettier-ignore
const roots = [];
const BARK = [0x3a2a1c, 0x7a6248];
for (const s of [1, -1])
  ROOTS.forEach((R, k) => {
    const P = R.map(([x, y], i) => {
        const p = onto(y < 612 ? mossAt : trunkAt, x + (s > 0 ? 9 : 0), y, s),
          hang = i === R.length - 1 ? 0.03 : 0.012;
        return add(p, slope(y < 612 ? mossAt : trunkAt, p), hang);
      }),
      L = spline(P, R.length * 2),
      r0 = [0.017, 0.012, 0.016, 0.011, 0.013, 0.014, 0.012, 0.01, 0.01][k];
    roots.push(tube(L, L.map((_, i) => (i === L.length - 1 ? 0 : r0 * (1 - 0.7 * (i / L.length)))), 5, BARK, (t) => mossBones(at3(L, t)))); // prettier-ignore
    // finer ones that let go of him
    for (let i = 3; i < L.length - 1; i += 3) {
      const p = L[i],
        l = rnd(0.07, 0.17);
      roots.push(tube([p, add(p, [s * 0.03, -l * 0.5, rnd(-0.05, 0.05)]), add(p, [s * rnd(0, 0.03), -l, rnd(-0.06, 0.06)])], [0.007, 0.005, 0], 3, BARK, mossBones(p).length ? () => mossBones(p) : 0)); // prettier-ignore
    }
  });
// dead twigs standing out of it: [x, a line of [along, down], thickness]
const TWIGS = [
  [-0.1, [[236, 558], [196, 552], [158, 545], [142, 531], [118, 530], [96, 520]], 0.017],
  [-0.1, [[142, 531], [118, 540], [98, 550], [72, 558]], 0.011],
  [0.12, [[262, 552], [232, 528], [214, 508], [206, 492], [198, 484]], 0.01],
  [-0.05, [[230, 548], [205, 524], [190, 512], [174, 508]], 0.008],
  [0.2, [[402, 540], [380, 512], [364, 500], [354, 496]], 0.008],
  [-0.16, [[430, 520], [418, 490], [412, 468], [410, 462]], 0.006],
  [0.1, [[440, 510], [446, 484], [446, 464]], 0.006],
]; // prettier-ignore
const leaf = (p, d, s, c, bones) => {
  const M = fresh(),
    u = unit(cross(d, [0.3, 1, 0.2])),
    n = unit(cross(u, d)),
    v = [p, add(add(p, d, s * 0.5), u, s * 0.27), add(p, d, s), add(add(p, d, s * 0.5), u, -s * 0.27)].map((q, i) => vert(M, q, n, rgb(c[i === 2 ? 1 : 0]), bones));
  tri(M, v[0], v[1], v[2]);
  tri(M, v[0], v[2], v[3]);
  return M;
};
for (const [x, L, r] of TWIGS) {
  const P = spline(L.map(([px, py], i) => at(px, py, x * (1 + i * 0.25))), L.length * 2),
    b = mossBones(P[0]);
  roots.push(tube(P, P.map((_, i) => (i === P.length - 1 ? 0 : r * (1 - (0.75 * i) / P.length))), 5, [0x54402c, 0x8a7256], () => b));
  for (let i = P.length - 1; i > P.length - 5; i--) roots.push(leaf(P[i], unit([rnd(-1, 1), rnd(0, 1), rnd(-1, 0.4)]), 0.045, [0x8a7a3c, 0xc8a860], b));
} // prettier-ignore
// a flower: five petals (or more), each a shallow scoop, round a gold heart
const flower = (o, n, s, cols, bones, turn = 0, k = 5) => {
  const M = fresh(),
    [c0, c1, c2] = [cols[0], cols[1], cols[2] ?? 0xd8a040].map(rgb);
  n = unit(n);
  const u = unit(cross(n, abs(n[1]) > 0.9 ? [1, 0, 0.2] : [0, 1, 0])),
    v = cross(n, u),
    P = (a, r, h) => add(add(add(o, u, cos(a) * r), v, sin(a) * r), n, h);
  for (let i = 0; i < k; i++) {
    const a = turn + (i / k) * 2 * PI,
      w = PI / k,
      e = (da, r, h, c, lean) => vert(M, P(a + da, s * r, s * h), unit(add(n, sub(P(a + da, 1, 0), o), lean)), c, bones),
      A = [e(0, 0.12, 0.1, mix(c1, c2, 0.3), -0.3), e(-w * 0.86, 0.6, 0.16, mix(c1, c0, 0.4), -0.2), e(w * 0.86, 0.6, 0.16, mix(c1, c0, 0.4), -0.2), e(0, 0.6, 0.06, mix(c0, c1, 0.6), -0.1), e(-w * 0.5, 1, 0.3, c0, -0.35), e(w * 0.5, 1, 0.3, c0, -0.35), e(0, 0.93, 0.22, c0, -0.2)]; // prettier-ignore
    for (const [a, b, c] of [[0, 1, 3], [0, 3, 2], [1, 4, 3], [4, 6, 3], [6, 5, 3], [3, 5, 2]]) tri(M, A[a], A[b], A[c]); // prettier-ignore
  }
  const m = vert(M, add(o, n, s * 0.26), n, c2, bones),
    R = [0, 1, 2, 3, 4].map((i) => vert(M, P((i / 5) * 2 * PI, s * 0.17, s * 0.12), n, mix(c2, [0.1, 0.03, 0], 0.45), bones));
  R.forEach((q, i) => tri(M, m, q, R[(i + 1) % 5]));
  return M;
};
const PINK = [0xf2cfd4, 0xd08a98],
  ROSE = [0xc24a5c, 0x7e1c34],
  GOLDEN = [0xe8a850, 0xa85a1c],
  RUST = [0xc87848, 0x7a3418],
  LILAC = [0xdcdcf0, 0xa8a4cc],
  CREAM = [0xf4e8c8, 0xd0b880];
// where they are painted: [along, down, size in pixels, colours, petals]
const BLOOMS = [
  [265, 549, 13, GOLDEN, 6], [190, 563, 11, RUST, 8], [292, 538, 10, PINK, 5], [279, 549, 9, PINK, 6], [317, 549, 11, LILAC, 6], [356, 550, 12, ROSE, 5], [372, 552, 11, ROSE, 6],
  [432, 507, 11, PINK, 5], [450, 504, 9, LILAC, 5], [400, 526, 11, ROSE, 5], [427, 526, 9, GOLDEN, 6], [452, 526, 10, CREAM, 5], [424, 540, 8, CREAM, 5], [414, 548, 9, GOLDEN, 5],
  [444, 553, 14, PINK, 6], [332, 575, 6, RUST, 5], [302, 560, 6, PINK, 5], [355, 588, 6, LILAC, 5], [222, 574, 6, LILAC, 5], [240, 556, 7, CREAM, 5], [205, 546, 8, GOLDEN, 5], [160, 572, 8, PINK, 5],
  [340, 640, 5, CREAM, 5], [330, 530, 8, PINK, 5], [380, 512, 8, CREAM, 5], [170, 548, 7, LILAC, 5],
]; // prettier-ignore
const blooms = [];
for (const s of [1, -1])
  BLOOMS.forEach(([x, y, r, c, k], i) => {
    const p = onto(mossAt, x + (s > 0 ? rnd(-14, 14) : 0), y + (s > 0 ? rnd(-5, 5) : 0), s),
      n = unit(add(slope(mossAt, p), [0, 0.35, 0]));
    blooms.push(flower(add(p, n, 0.012), n, r * K * 1.3, c, mossBones(p), i, k));
  });
{
  // and one that has grown right up, on his back
  const a = at(278, 540, -0.12),
    L = spline([a, at(262, 522, -0.14), at(250, 502, -0.15)], 6),
    b = mossBones(a);
  roots.push(tube(L, L.map(() => 0.005), 4, [0x5a6a2a, 0x8a7a50], () => b));
  blooms.push(flower(L[5], [-0.2, 1, -0.1], 0.06, PINK, b, 0, 8));
}

/* ---------- blossom, while it lasts ---------- */
const petals = [],
  sprigs = [];
{
  const pinks = [[0xfff4ee, 0xffd4d4], [0xffdfdd, 0xf6b0b4], [0xfff0ea, 0xfac4c4], [0xf8bcc0, 0xe08490]];
  const put = (p, d, r) => {
    const t = pinks[min(3, Math.floor(rnd(0, 3.5)))];
    petals.push([...p, ...unit(add(d, [rnd(-0.4, 0.4), rnd(0, 0.5), rnd(-0.4, 0.4)])), r, rnd(0, 6)].map((v) => +v.toFixed(3)).concat(t)); // opened up when the game loads
  };
  lines.forEach(({ L, R }, k) => {
    for (let i = 1; i < L.length; i += k ? 3 : 2) {
      if (!k && i < 7) continue; // the root of the antler stays bare
      const o = L[i],
        d = unit(sub(L[min(L.length - 1, i + 1)], L[i - 1])),
        a = rnd(0, 6.28),
        u = unit(cross(d, [0.2, 0.3, 1])),
        v = cross(d, u),
        out = unit(add(add(u.map((q) => q * cos(a)), v, sin(a)), [0, 0.35, 0])),
        l = rnd(0.13, 0.27),
        P = spline([add(o, out, R[i] * 0.6), add(add(o, out, l * 0.5), d, l * 0.2), add(add(o, out, l * 0.85), d, l * 0.55), add(add(o, out, l * 1.3), d, l * 0.6)], 6);
      sprigs.push(tube(P, [0.01, 0.009, 0.008, 0.006, 0.0045, 0], 4, [0x3a241c, 0x6a4636], B.antl));
      for (let j = 0; j < 7; j++) {
        const q = at3(P, rnd(0.25, 1)),
          e = unit([rnd(-1, 1), rnd(-0.7, 1), rnd(-1, 1)]);
        put(add(q, e, rnd(0.018, 0.05)), e, rnd(0.036, 0.056));
      }
      // buds at the very end
      for (let j = 0; j < 2; j++) sprigs.push(leaf(P[5 - j], unit([rnd(-1, 1), rnd(-0.2, 1), rnd(-1, 1)]), 0.035, j ? [0x5a7a3a, 0x9ab05a] : [0xc8607e, 0xf0a8bb], [[B.antl, 1]]));
      // and close against the bough
      for (let j = 0; j < 2; j++) {
        const b = rnd(0, 6.28),
          e = add(u.map((q) => q * cos(b)), v, sin(b));
        put(add(o, e, R[i] + 0.012), e, rnd(0.036, 0.05));
      }
    }
  });
} // prettier-ignore

/* ---------- put him together ---------- */
const flesh = laid(build([body, head, jaw]), LAY.views, 0),
  shod = laid(build(hooves), LAY.leaf, 1);
for (let i = BONES.length, k = 0; k < PAIRS.length; k++, i++) {
  const [up, x, y, z] = BONES[PAIRS[k]];
  TWIN[PAIRS[k]] = i;
  BONES.push([other(up), -x, y, z]);
}
for (const L of [FINGERS]) for (const [b, w] of [...L]) L.push([other(b), [w[0], -w[1], -w[2]], 1]); // prettier-ignore
for (const L of [PALMS, HORNS, CLINGS, LAMPS]) for (const b of [...L]) L.push(other(b)); // prettier-ignore
const skin = merge(flesh, scut, scut.also, shod, dew, core, mane, rope, collar, moss, grass, roots, blooms),
  ant = merge(antlerM, ear, hands, candles, hangs, tines),
  bloom = merge(sprigs);
console.log(Object.entries({ flesh, shod, core, mane: merge(mane), rope: merge(rope), collar: merge(collar), moss, grass: merge(grass), roots: merge(roots), blooms: merge(blooms), antler: antlerM, hands: merge(hands), hangs: merge(hangs), tines: merge(tines), sprigs: bloom }).map(([k, m]) => k + ' ' + m.i.length / 3).join(', '), 'petals', petals.length); // prettier-ignore
const ball = (p, r, c, b, n = 8, rings = 4) => {
  const a = Array.from({ length: rings + 1 }, (_, i) => (i / rings) * Math.PI);
  return tube(a.map((q) => add(p, [0, r * cos(q), 0])), a.map((q, i) => (i % rings ? r * sin(q) : 0)), n, c, b);
}; // prettier-ignore
// the round lights that hang in the blossom go when it goes: they belong to the horns
const eye = ball(add(EYE, [-0.004, 0, 0.006]), 0.0235, [0xffe8c0, 0xffd090], B.eyel, 12, 6),
  orbs = [[0, 0.1, 0.05], [2, 0.12, 0.05], [6, 0.17, 0.055], [1, 0.16, 0.058]].map(([i, dy, r]) => {
    const [, x, y, z] = BONES[HORNS[i]];
    return ball([x - 0.05, y - dy, z + 0.02], r, [0xff7a24, 0xffa848], HORNS[i], 14, 8);
  });
const glow = merge(eye, orbs);
const fire = merge(flames);

/* ---------- simple shapes in two poses, drawn many at a time and blended between them ---------- */
const plain = (M) => ({ ...M, j: [], w: [], m: undefined, t: undefined });
// what grows out of the floor: an arm. Pose a is a closed bud, pose b an open hand
const ROOT = [[0.3, -0.3, 0], [0.12, 0.35, 0.05], [0, 1.1, -0.06], [0.04, 1.9, 0.1], [0, 2.55, 0.42]]; // prettier-ignore
const arm = (curl) => {
  const M = [],
    P = spline(ROOT, 8);
  M.push(tube(P, [0.36, 0.25, 0.2, 0.17, 0.2, 0.19, 0.145, 0.1], 8, [0x7a4c18, 0xe0b060], 0));
  for (const [a, L] of [[0.8, 0.7], [3.0, 0.6], [5.0, 0.75]]) M.push(tube([[0.18 + sin(a) * 0.1, 0.35, cos(a) * 0.1], [0.24 + sin(a) * L * 0.6, 0.14, cos(a) * L * 0.6], [0.25 + sin(a) * L, -0.08, cos(a) * L]], [0.12, 0.08, 0.02], 4, [0xa8752e, 0x6a4214], 0)); // prettier-ignore
  const d = unit(sub(P[7], P[6])),
    h = setHand(REACH, P[7], d, [0, -0.4, 1], 4.9, 1, [0, 1]),
    H = [h.mesh, ring(add(P[7], d, -0.05), d, 0.125, 0.034, 0), ring(add(P[7], d, -0.13), d, 0.135, 0.026, 0)],
    m = merge(H),
    // the two finger joints are bent by hand here
    c = cos(curl),
    s = sin(curl),
    ax = h.axis;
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
for (const M of [reach, tuck, stand, bound, bud, open]) ((M.j = []), (M.w = []), (M.m = M.t = undefined));
for (const [a, b] of [[bud, open], [reach, tuck], [stand, bound]]) b.i = a.i; // prettier-ignore

for (const M of [skin, ant, bloom]) M.w = M.w.map((v) => v || 0);
for (const M of [bloom, glow, fire]) M.m = M.t = undefined;
sculpt('boss_stag', { skin, ant, bloom, glow, fire }, { skinned: true });
const file = new URL('../js/mesh/boss_stag.js', import.meta.url),
  big = fs.readFileSync(file, 'utf8');
sculpt('boss_stag', { bud, open, reach, tuck, stand, bound });
const small = fs.readFileSync(file, 'utf8');
// one file: the skinned parts, the simple ones, the bones, and where the painting lies
const grab = (s) => JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
const all = { ...grab(big), ...grab(small) };
for (const [a, b] of [['open', 'bud'], ['tuck', 'reach'], ['bound', 'stand']]) all[a].i = all[b].i; // prettier-ignore
fs.writeFileSync(
  file,
  `// Made by tools/. Do not edit by hand.\nexport const RIG = ${JSON.stringify({ bones: BONES, at: B, hands: FINGERS, palms: PALMS, horns: HORNS, clings: CLINGS, lamps: LAMPS, twin: BONES.map((_, i) => other(i)), flowers: petals, eye: EYE, art: { K, FLOOR, MID, VIEW, SHEET, size: [SW, SH] } })};\nexport default ${JSON.stringify(all)};\n`,
);
console.log('file', (fs.statSync(file).size / 1024) | 0, 'KB', BONES.length, 'bones');
