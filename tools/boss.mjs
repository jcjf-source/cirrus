// Aurelienne, after concept-art/mobs/mob_06_aurelienne_boss.png and turnarounds/turnaround_06. She is sculpted to the painting, at its
// own proportions and in its own pose, and then the painting itself is laid over her (tools/saint.py cuts it out). Her arms are
// swung out straight to the sides at the end, which is how js/bossmodel.js wants them.
//   python tools/saint.py && node tools/boss.mjs
import fs from 'fs';
import { sculpt, meshPart, ell, cap, cyl, field, solid, sphere } from './sculpt.mjs';
import { Raw, add, chain, engraved, mix as blend, rgb, shade, sub, unit } from './raw.mjs';

const { hypot, max, min, abs, sin, cos, atan2, sqrt, PI } = Math,
  TAU = PI * 2,
  SIDES = [1, -1];
const mix = (a, b, t) => a + (b - a) * t,
  sat = (v) => max(0, min(1, v)),
  smooth = (a, b, v) => ((v = sat((v - a) / (b - a))), v * v * (3 - 2 * v)),
  // a curve through [[x, y], ...]
  curve = (P) => (x) => {
    if (x <= P[0][0]) return P[0][1];
    for (let i = 1; i < P.length; i++)
      if (x <= P[i][0]) {
        const [a, b] = [P[i - 1], P[i]],
          t = (x - a[0]) / (b[0] - a[0]),
          m = (j) => { const [p, q] = [P[max(0, j - 1)], P[min(P.length - 1, j + 1)]]; return ((q[1] - p[1]) / (q[0] - p[0])) * (b[0] - a[0]); }; // prettier-ignore
        const t2 = t * t,
          t3 = t2 * t;
        return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m(i - 1) + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * m(i);
      }
    return P[P.length - 1][1];
  };

// bones, in the order js/bossmodel.js builds them; pairs are [her left, her right]
const B = {
  root: 0, hem: 1, chest: 2, head: 3, hair: 4, mask: [5, 6], upper: [7, 8], fore: [9, 10], hand: [11, 12], finger: [13, 14], robe: [15, 16],
  wing: [[17, 18], [19, 20], [21, 22]], tip: [[23, 24], [25, 26], [27, 28]], nail: [29, 30],
}; // prettier-ignore

/* ---------- the painting ---------- */
const W = 1024,
  H = 2048,
  SHEET = fs.readFileSync(new URL('./saint.rgb', import.meta.url)),
  // x0, x1, y0, y1 on her; x, y, w, h on the sheet. As in saint.py
  BOX = { front: [-0.8, 0.8, 1.28, 4.88, 0, 0, 648, 1456], arm: [0.45, 1.65, 2.35, 3.6, 0, 1464, 560, 584], back: [0.5, -0.5, 2.55, 4.0, 584, 1464, 400, 580] },
  spot = (b, x, y) => { const [x0, x1, y0, y1, l, t, w, h] = BOX[b]; return [(l + ((x - x0) / (x1 - x0)) * w) / W, (t + ((y1 - y) / (y1 - y0)) * h) / H]; }, // prettier-ignore
  look = (u, v) => { const o = (min(H - 1, max(0, (v * H) | 0)) * W + min(W - 1, max(0, (u * W) | 0))) * 3; return [SHEET[o], SHEET[o + 1], SHEET[o + 2]].map((q) => (q / 255) ** 2.2); }; // prettier-ignore
const IVORY = [0xcfc8bc, 0xe8e2d6],
  GILT = [0x6b4a1e, 0xb98a3e],
  DARK = [0x14110f, 0x2c2724],
  mir = (o = {}) => ({ mirror: true, ...o }),
  porc = { color: IVORY },
  gilt = { color: GILT, metal: 1 },
  dark = { color: DARK };
// Every vertex carries t: a place on the sheet, how much of the painting shows there, and how much of the repeating porcelain.
// lay: which box, whether both sides of her may use her left (mirror), how squarely it must face the painter, where it stops
function lay(m, box, { mirror = false, lo = 0.22, hi = 0.5, both = false, where = () => 1, plain = false } = {}) {
  const back = box === 'back';
  m.t = [];
  for (let i = 0; i < m.p.length; i += 3) {
    const [x, y, z] = m.p.slice(i, i + 3),
      nz = m.n[i + 2] * (back ? -1 : 1),
      [u, v] = spot(box, mirror ? abs(x) : x, y),
      [r, g, b] = m.c.slice(i, i + 3),
      ivory = m.m[i + 2] < 0.5 && r > 0.18 && (r - b) / r < 0.4 ? 1 : 0;
    let w = smooth(lo, hi, both ? abs(nz) : nz) * where(x, y, z);
    if (u < 0 || v < 0 || u > 1 || v > 1) w = 0;
    // where the painter saw gold or leather, let it run on round the side in that colour
    if (!plain && w > 0 && (both ? abs(nz) : nz) > 0.6) {
      const q = look(u, v),
        l = q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11;
      if (ivory && (l < 0.12 || (q[0] - q[2]) / q[0] > 0.62)) {
        const k = max(...m.c.slice(i, i + 3)) / 0.8;
        for (let a = 0; a < 3; a++) m.c[i + a] = q[a] * k;
        m.t.push(u, v, w, 0);
        continue;
      }
    }
    m.t.push(sat(u), sat(v), w, ivory);
  }
  return m;
}
const bare = (m) => {
  // no painting: porcelain where it is ivory
  m.t = [];
  for (let i = 0; i < m.p.length; i += 3) m.t.push(0, 0, 0, m.m[i + 2] < 0.5 && m.c[i] > 0.12 && (m.c[i] - m.c[i + 2]) / m.c[i] < 0.4 ? 1 : 0);
  return m;
};
const join = (list) => {
  const M = { p: [], n: [], c: [], m: [], j: [], w: [], i: [], t: [] };
  for (const m of list) {
    const base = M.p.length / 3;
    for (const k of 'pncmjwt') for (const v of m[k]) M[k].push(v);
    for (const v of m.i) M.i.push(v + base);
  }
  return M;
};
const all = []; // everything solid, for the shade in the creases
const make = (part) => () => meshPart(part, ALL);
const part = (o) => {
  all.push(...(o.ghost ? [] : [solid(o.prims)]));
  return make({ ao: 0.4, ...o });
};
const ALL = (x, y, z) => { let d = 9; for (const f of all) d = min(d, f(x, y, z)); return d; }; // prettier-ignore

/* ---------- shapes ---------- */
// a body turned on an oval lathe: half width, depth in front and depth behind at every height
const loft = (w, f, b, y0, y1, e = 2) => (x, y, z) => {
  const Y = max(y0, min(y1, y)),
    a = w(Y),
    d = z > 0 ? f(Y) : b(Y),
    q = (abs(x / a) ** e + abs(z / d) ** e) ** (1 / e),
    s = (q - 1) * min(a, d) * 0.9;
  return max(s, y0 - y, y - y1);
};
// distance to an outline
const poly = (P) => (x, y) => {
  let d = 1e9,
    inside = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[i],
      [bx, by] = P[j],
      ex = bx - ax,
      ey = by - ay,
      t = sat(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey));
    d = min(d, hypot(x - ax - ex * t, y - ay - ey * t));
    if (ay > y !== by > y && x < (ex * (y - ay)) / ey + ax) inside = !inside;
  }
  return inside ? -d : d;
};
// a plate cut to an outline as the painter saw it, bent to the depth Z(x, y)
const plate = (P, Z, th = 0.014) => {
  const O = poly(P);
  return (x, y, z) => {
    const o = O(x, y),
      a = max(o, abs(z - Z(x, y)) * 0.75 - th * (0.55 + 0.45 * smooth(0, -0.03, o)));
    return a;
  };
};
const FACE = { cell: 0.0105, span: 0.7 };

/* ---------- the body ---------- */
const bw = curve([[2.2, 0.35], [2.5, 0.41], [2.7, 0.4], [2.85, 0.365], [3.0, 0.318], [3.1, 0.303], [3.2, 0.308], [3.3, 0.325], [3.45, 0.352], [3.6, 0.36], [3.72, 0.35], [3.82, 0.31], [3.9, 0.21], [3.98, 0.14]]), // prettier-ignore
  bf = curve([[2.2, 0.2], [2.5, 0.225], [2.7, 0.21], [2.85, 0.19], [3.0, 0.17], [3.1, 0.165], [3.2, 0.17], [3.3, 0.18], [3.45, 0.185], [3.6, 0.18], [3.72, 0.155], [3.82, 0.12], [3.9, 0.1], [3.98, 0.09]]), // prettier-ignore
  bb = curve([[2.2, 0.24], [2.5, 0.25], [2.7, 0.22], [2.85, 0.185], [3.0, 0.16], [3.2, 0.165], [3.45, 0.18], [3.72, 0.17], [3.85, 0.13], [3.98, 0.1]]); // prettier-ignore
const bodySkin = (x, y) => {
  if (y > 3.85) return { [B.chest]: 1 - smooth(3.9, 4.1, y), [B.head]: smooth(3.9, 4.1, y) };
  return { [B.root]: 1 - smooth(2.6, 3.0, y), [B.chest]: smooth(2.6, 3.0, y) };
};
const breast = ell(0.172, 0.178, 0.15, { p: [0.212, 3.505, 0.12], ...mir(porc), k: 0.035 }),
  trunk = [
    field(loft(bw, bf, bb, 2.2, 3.98, 2.2), [2.3, 3.9], porc),
    cap([0, 3.8, -0.01], [0, 4.16, 0.02], 0.128, 0.104, { ...dark, k: 0.05 }),
    breast,
    ell(0.018, 0.028, 0.03, { p: [0, 2.9, 0.19], sub: true, k: 0.02 }),
  ],
  T = solid(trunk),
  frontOf = (x, y) => { let z = 0.7; for (let i = 0; i < 40; i++) z -= max(-0.02, T(x, y, z)) * 0.8; return z; }; // prettier-ignore
const memo = (f) => { const M = new Map(); return (x, y) => { const k = Math.round(x * 100) * 4096 + Math.round(y * 100); let v = M.get(k); if (v === undefined) M.set(k, (v = f(Math.round(x * 100) / 100, Math.round(y * 100) / 100))); return v; }; }, // prettier-ignore
  soft = (f) => { const g = memo(f); return (x, y) => { const [X, Y] = [Math.floor(x * 100) / 100, Math.floor(y * 100) / 100], [a, b] = [(x - X) * 100, (y - Y) * 100]; return mix(mix(g(X, y - (y - Y)), g(X + 0.01, Y), a), mix(g(X, Y + 0.01), g(X + 0.01, Y + 0.01), a), b); }; }, // prettier-ignore
  chestZ = soft(frontOf);
// what is cast in gold stands out from her: the ruff, the breastplate with its star, the girdle
const RUFF = [[0, 3.93], [0.1, 3.93], [0.14, 3.97], [0.2, 3.92], [0.31, 3.89], [0.33, 3.84], [0.31, 3.76], [0.31, 3.7], [0.25, 3.68], [0.17, 3.69], [0.12, 3.64], [0.07, 3.56], [0.055, 3.5], [0.07, 3.42], [0.12, 3.36], [0.2, 3.32], [0.32, 3.32], [0.33, 3.22], [0.25, 3.2], [0.19, 3.23], [0.14, 3.25], [0.1, 3.23], [0.07, 3.17], [0, 3.1]], // prettier-ignore
  both = (P) => [...P, ...P.slice(1, -1).reverse().map(([x, y]) => [-x, y]), ...(P[0][0] ? [[-P[0][0], P[0][1]]] : [])],
  GIRDLE = [[0, 2.775], [0.03, 2.735], [0.07, 2.712], [0.12, 2.725], [0.19, 2.765], [0.17, 2.7], [0.25, 2.665], [0.24, 2.62], [0.17, 2.59], [0.13, 2.54], [0.09, 2.45], [0, 2.365]]; // prettier-ignore
const trunkParts = [
  [part({ cell: 0.015, tris: 2700, span: 1.1, center: [0, 3.2, 0], prims: trunk, skin: bodySkin }), 'body'],
  [part({ cell: 0.0095, tris: 1300, span: 0.75, center: [0, 3.5, 0.1], ao: 0.25, skin: bodySkin, prims: [field(plate(both(RUFF), (x, y) => chestZ(x, y) + 0.004, 0.016), [3.1, 3.95], gilt)] }), 'front'],
  [part({ cell: 0.0095, tris: 700, span: 0.5, center: [0, 2.6, 0.2], ao: 0.25, skin: bodySkin, prims: [field(plate(both(GIRDLE), (x, y) => chestZ(x, max(2.5, y)) + 0.03 + 0.05 * max(0, 0.06 - abs(x)), 0.018), [2.36, 2.78], gilt)] }), 'front'],
  // a belt of gold goes on round behind
  [part({ cell: 0.0125, tris: 420, span: 0.6, center: [0, 2.68, 0], ao: 0.2, skin: bodySkin, prims: [field((x, y, z) => max(T(x, y, z) - 0.022, abs(y - 2.68 - 0.06 * smooth(0.1, 0.4, abs(x))) - 0.045, z - 0.02), [2.6, 2.76], gilt)] }), 'back'],
]; // prettier-ignore

/* ---------- hips: two plates a side ---------- */
const HIP1 = [[0.455, 2.93], [0.405, 2.875], [0.35, 2.83], [0.285, 2.8], [0.3, 2.735], [0.262, 2.68], [0.265, 2.61], [0.305, 2.58], [0.345, 2.61], [0.36, 2.585], [0.4, 2.5], [0.47, 2.475], [0.56, 2.42], [0.67, 2.355], [0.63, 2.47], [0.605, 2.56], [0.585, 2.66], [0.54, 2.76], [0.485, 2.85], [0.47, 2.87]], // prettier-ignore
  HIP2 = [[0.4, 2.5], [0.385, 2.4], [0.43, 2.375], [0.485, 2.32], [0.52, 2.25], [0.512, 2.2], [0.6, 2.12], [0.68, 2.065], [0.755, 2.035], [0.68, 2.18], [0.645, 2.32], [0.63, 2.4], [0.55, 2.45], [0.47, 2.49]], // prettier-ignore
  hipZ = (a, d) => (x, y) => d * sqrt(max(0, 1 - (x / a(y)) ** 2)),
  hipA = curve([[2.0, 0.78], [2.1, 0.735], [2.3, 0.68], [2.36, 0.69], [2.5, 0.64], [2.6, 0.62], [2.7, 0.595], [2.8, 0.55], [2.93, 0.5]]); // prettier-ignore
const twoSided = (f) => (x, y, z) => f(abs(x), y, abs(z)),
  hips = [
    [part({ cell: 0.0115, tris: 1200, span: 0.96, center: [0, 2.6, 0], ao: 0.3, prims: [field(twoSided(plate(HIP1, hipZ(hipA, 0.33), 0.016)), [2.4, 2.9], { ...porc, bone: B.root })] }), 'hip'],
    [part({ cell: 0.0115, tris: 850, span: 0.95, center: [0, 2.3, 0], ao: 0.3, prims: [field(twoSided(plate(HIP2, hipZ((y) => hipA(y) - 0.012, 0.3), 0.015)), [2.0, 2.5], { ...porc, bone: B.root })] }), 'hip'],
  ]; // prettier-ignore

/* ---------- legs ---------- */
const lx = curve([[0.1, 0.165], [1.0, 0.17], [1.42, 0.18], [2.0, 0.205], [2.5, 0.2]]),
  lw = curve([[0.3, 0.056], [0.45, 0.062], [0.75, 0.098], [1.0, 0.112], [1.2, 0.094], [1.36, 0.104], [1.5, 0.118], [1.7, 0.135], [2.0, 0.165], [2.3, 0.185], [2.5, 0.19]]), // prettier-ignore
  lz = curve([[0.3, -0.03], [0.9, -0.03], [1.36, 0.015], [2.0, 0.01], [2.5, 0]]),
  leg = (x, y, z) => { const Y = max(0.3, min(2.5, y)); return max((hypot(abs(x) - lx(Y), (z - lz(Y)) / 1.06) - lw(Y)) * 0.93, y - 2.5, 0.3 - y); }, // prettier-ignore
  kneeZ = (x, y) => { const X = x - 0.178; return 0.015 + 0.165 * sqrt(max(0.02, 1 - (X / 0.2) ** 2)) + 0.05 * max(0, 1 - hypot(X / 0.13, (y - 1.42) / 0.14)); }, // prettier-ignore
  KNEE = [[0.178, 1.672], [0.115, 1.6], [0.03, 1.525], [0.01, 1.48], [0.02, 1.4], [0.06, 1.33], [0.11, 1.3], [0.178, 1.3], [0.25, 1.3], [0.3, 1.34], [0.325, 1.42], [0.33, 1.48], [0.3, 1.54], [0.24, 1.6]], // prettier-ignore
  chevron = (y0, h, x0 = 0.17, half = 0.125) => [[x0, y0], [x0 + half, y0 + h], [x0 + half, y0 + h - 0.05], [x0, y0 - 0.055], [x0 - half, y0 + h - 0.05], [x0 - half, y0 + h]], // prettier-ignore
  shinZ = (off) => (x, y) => lz(y) + sqrt(max(0.0004, (lw(y) + off) ** 2 - ((x - lx(y)) * 0.86) ** 2)) * 1.06,
  FT = { o: [0.165, 0.27, -0.03], a: 0.72 };
const foot = (f) => (x, y, z) => {
  const Y = y - FT.o[1],
    Z = z - FT.o[2];
  return f(abs(x) - FT.o[0], Y * cos(FT.a) - Z * -sin(FT.a), Y * -sin(FT.a) + Z * cos(FT.a));
};
// armoured shoes, toes down: overlapping plates of porcelain, each with a rim of gold
function shoes() {
  const R = new Raw(false),
    P = [[0.36, -0.036, 0.062], [0.3, -0.034, 0.064], [0.24, -0.012, 0.07], [0.185, 0.035, 0.072], [0.13, 0.082, 0.067], [0.077, 0.124, 0.058], [0.026, 0.158, 0.044], [-0.04, 0.196, 0.008]]; // prettier-ignore
  for (const s of SIDES) {
    const at = (t) => { const i = min(P.length - 2, t | 0), f = t - i; return [0, 1, 2].map((c) => mix(P[i][c], P[i + 1][c], f)); }, // prettier-ignore
      run = (a, b, n, fat, col) => {
        const L = Array.from({ length: n + 1 }, (_, k) => at(mix(a, b, k / n)));
        R.tube(L.map(([y, z]) => [s * 0.165, y, z]), L.map((p, k) => p[2] * fat(k / n)), 10, col, B.root); // prettier-ignore
      };
    for (let i = 0; i < 7; i++) {
      R.metal = 0;
      run(max(0, i - 0.12), i + 1, i > 5 ? 3 : 2, (u) => (i > 5 ? 1 : 0.97 + 0.09 * u), (u, q) => blend(0xa8a094, 0xe2dccf, 0.55 + 0.45 * (q?.[1] ?? 0))); // prettier-ignore
      if (i > 5 || i % 2) continue;
      R.metal = 1;
      run(i + 0.9, i + 1.08, 3, (u) => (u > 0.1 && u < 0.9 ? 1.13 : 0.9), gold);
    }
    // the cuff over her ankle
    R.metal = 1;
    R.tube([[0.47, 0.6], [0.468, 1], [0.44, 1.02], [0.4, 0.95], [0.365, 0.93], [0.36, 0.6]].map(([y]) => [s * 0.165, y, -0.034]), [0.6, 1.02, 1, 0.95, 0.98, 0.6].map((r) => r * 0.083), 12, gold, B.root); // prettier-ignore
  }
  return R;
}
// She stands as on a catwalk: her left leg a step ahead, the right one trailing, both towards one line.
// Angles of thigh, shin and foot, forwards from straight down, and how far the foot comes in
const STEP = { 1: [0.34, 0.05, -0.05, 0.085], [-1]: [-0.05, -0.38, -0.2, 0.03] };
const HIPY = 2.5;
function stride(m) {
  const D = 0.01,
    path = {};
  for (const s of SIDES) {
    const [thigh, shin, foot] = STEP[s],
      turn = (y) => mix(mix(thigh * smooth(HIPY, 2.25, y), shin, smooth(1.56, 1.34, y)), foot, smooth(0.5, 0.36, y)),
      P = [[HIPY, 0, turn(HIPY)]];
    for (let y = HIPY - D; y > -0.3; y -= D) {
      const [Y, Z] = P[P.length - 1],
        a = turn(y);
      P.push([Y - D * cos(a), Z + D * sin(a), a]);
    }
    path[s] = P;
  }
  for (let i = 0; i < m.p.length; i += 3) {
    const [x, y, z] = [m.p[i], m.p[i + 1], m.p[i + 2]];
    if (y >= HIPY) continue;
    const s = x < 0 ? -1 : 1,
      q = (HIPY - y) / D,
      k = min(path[s].length - 2, q | 0),
      [Y, Z, a] = path[s][k].map((v, c) => mix(v, path[s][k + 1][c], q - k)),
      [ny, nz] = [m.n[i + 1], m.n[i + 2]];
    m.p[i] = x - s * STEP[s][3] * smooth(0, 1, (HIPY - y) / 2.6);
    m.p[i + 1] = Y + z * sin(a);
    m.p[i + 2] = Z + z * cos(a);
    m.n[i + 1] = ny * cos(a) + nz * sin(a);
    m.n[i + 2] = nz * cos(a) - ny * sin(a);
  }
  return m;
}
const legs = [
  [part({ cell: 0.0155, tris: 1700, span: 1.4, center: [0, 1.4, 0], prims: [field(leg, [0.3, 2.5], { ...porc, bone: B.root })] }), 'leg'],
  [part({ cell: 0.01, tris: 600, span: 0.6, center: [0, 1.48, 0.1], ao: 0.25, prims: [field((x, y, z) => plate(KNEE, kneeZ, 0.016)(abs(x), y, z), [1.3, 1.67], { ...gilt, bone: B.root })] }), 'leg'],
  [part({ cell: 0.01, tris: 700, span: 1.2, center: [0, 1.0, 0.1], ao: 0.2, prims: [
    ...[[1.2, 0.11], [1.1, 0.1]].map(([y, h]) => { const f = plate(chevron(y, h), shinZ(0.014), 0.014); return field((x, Y, z) => f(abs(x), Y, z), [y - 0.05, y + h], { ...gilt, bone: B.root }); }),
  ] }), 'bare'],
]; // prettier-ignore

/* ---------- arms, as painted ---------- */
const S = [0.5, 3.68],
  EL = [0.785, 3.17],
  WR = [1.155, 2.775],
  A3 = (p, z = 0) => [p[0], p[1], z],
  toward = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), 0],
  up = mir({ ...porc, bone: B.upper }),
  fo = mir({ ...porc, bone: B.fore }),
  upG = mir({ ...gilt, bone: B.upper }),
  foG = mir({ ...gilt, bone: B.fore });
// the dome over her shoulder flares into a brim, with a point outside
const dx = curve([[3.5, 0.555], [3.6, 0.535], [3.7, 0.51], [3.8, 0.49], [3.92, 0.475]]),
  dr = curve([[3.5, 0.235], [3.55, 0.215], [3.6, 0.182], [3.68, 0.17], [3.76, 0.155], [3.84, 0.12], [3.89, 0.075], [3.915, 0.02]]), // prettier-ignore
  dome = (x, y, z) => { const Y = max(3.5, min(3.915, y)), X = x - dx(Y), r = dr(Y); return max((hypot(X, z / 1.12) - r) * 0.8, 3.545 + 0.03 * smooth(0.1, -0.12, X) - y, y - 3.92, -(hypot(X, z / 1.12) - r + 0.03) * 0.8 - (y > 3.8 ? 1 : 0), 0.33 - x); }, // prettier-ignore
  FIN = [[0.42, 4.045], [0.452, 3.94], [0.442, 3.87], [0.425, 3.815], [0.39, 3.805], [0.4, 3.77], [0.44, 3.755], [0.46, 3.71], [0.45, 3.67], [0.41, 3.638], [0.355, 3.655], [0.325, 3.72], [0.342, 3.8], [0.328, 3.88], [0.36, 3.955]], // prettier-ignore
  finZ = (x, y) => 0.215 * sqrt(max(0, 1 - (max(0, y - 3.68) / 0.37) ** 2)),
  LAME = [[0.53, 3.56], [0.57, 3.478], [0.66, 3.455], [0.77, 3.415], [0.745, 3.46], [0.7, 3.53], [0.68, 3.56]],
  lameZ = (x, y) => 0.165 * sqrt(max(0, 1 - ((x - 0.63) / 0.145) ** 2));
const shoulder = [
  [part({ cell: 0.0105, tris: 1100, span: 0.85, center: [0, 3.75, 0], ao: 0.3, prims: [field((x, y, z) => dome(abs(x), y, z), [3.5, 3.9], mir({ ...porc, bone: B.upper }))] }), 'cap'],
  [part({ cell: 0.0095, tris: 800, span: 0.6, center: [0, 3.82, 0], ao: 0.25, prims: [field(twoSided(plate(FIN, finZ, 0.017)), [3.6, 4.05], upG)] }), 'cap'],
  [part({ cell: 0.0105, tris: 620, span: 0.9, center: [0, 3.5, 0], ao: 0.25, prims: [field(twoSided(plate(LAME, lameZ, 0.014)), [3.4, 3.56], upG)] }), 'cap'],
]; // prettier-ignore
const upperArm = [
  [part({ cell: 0.012, tris: 900, span: 1.0, center: [0, 3.4, 0], prims: [cap([0.5, 3.66, 0], [0.56, 3.52, 0], 0.1, 0.108, mir({ ...dark, bone: B.upper })), cap([0.59, 3.44, 0], [0.71, 3.22, 0], 0.112, 0.092, { ...up, k: 0.015 })] }), 'arm'],
]; // prettier-ignore
function ringAt(a, b, t, r, w, o, flare = 0) {
  const c = toward(a, b, t),
    d = unit([b[0] - a[0], b[1] - a[1], 0]);
  return field((x, y, z) => {
    const l = (x - c[0]) * d[0] + (y - c[1]) * d[1],
      q = hypot((x - c[0]) * -d[1] + (y - c[1]) * d[0], z);
    return hypot(max(0, abs(l - flare * z * z * 8) - w), q - r) - 0.0075;
  }, [c[1] - 0.1, c[1] + 0.1], o); // prettier-ignore
}
const foreArm = [
  [part({ cell: 0.0115, tris: 900, span: 1.35, center: [0, 3.0, 0], prims: [
    sphere(0.094, mir({ p: [0.765, 3.175, 0], ...dark, bone: B.fore })),
    cap([0.815, 3.09, 0], [1.105, 2.83, 0], 0.112, 0.064, { ...fo, k: 0.01 }),
    cap(toward(EL, WR, 0.9), toward(EL, WR, 1.0), 0.05, 0.046, mir({ ...dark, bone: B.fore, k: 0.004 })),
  ] }), 'arm'],
  [part({ cell: 0.0095, tris: 420, span: 1.35, center: [0, 3.0, 0], ao: 0.2, prims: [ringAt([0.765, 3.13], [1.125, 2.808], 0.08, 0.103, 0.004, foG), ringAt([0.765, 3.13], [1.125, 2.808], 0.93, 0.068, 0.007, foG)] }), 'bare'],
]; // prettier-ignore
// her hand, open towards you: palm, four fingers in three pieces and a thumb, each where the painter put it
const FINGERS = [
    [[1.375, 2.69], [1.43, 2.65], [1.492, 2.6], [1.542, 2.555], [1.59, 2.512], 0.0335],
    [[1.33, 2.655], [1.375, 2.6], [1.425, 2.54], [1.474, 2.487], [1.522, 2.432], 0.0315],
    [[1.275, 2.625], [1.32, 2.573], [1.358, 2.52], [1.394, 2.487], [1.438, 2.448], 0.03],
    [[1.222, 2.602], [1.25, 2.565], [1.273, 2.523], [1.296, 2.505], [1.318, 2.48], 0.0265],
  ],
  // they bend a little towards you
  bent = (i, f) => [0, 0.004, 0.012, 0.028, 0.05][i] * (1 + 0.25 * f) + 0.0,
  hd = mir({ ...porc, bone: B.hand });
const hand = [
  [part({ cell: 0.0068, tris: 2300, span: 1.7, center: [0, 2.65, 0], ao: 0.25, soft: 0.012, slack: 0.012, reach: 0.003, prims: [
    // the palm, flatter than it is broad
    field((x, y, z) => solid([cap([1.185, 2.765, 0], [1.33, 2.7, 0], 0.062, 0.07), cap([1.18, 2.735, 0], [1.24, 2.64, 0], 0.045, 0.042, { k: 0.05 }), cap([1.24, 2.65, 0], [1.33, 2.68, 0], 0.045, 0.05, { k: 0.05 })])(abs(x), y, z * 1.75) * 0.62, [2.6, 2.85], hd),
    sphere(0.045, { ...hd, p: [1.165, 2.768, 0], k: 0.02 }),
    cap([1.22, 2.79, 0.012], [1.335, 2.806, 0.022], 0.042, 0.038, { ...hd, k: 0.025 }),
    cap([1.335, 2.806, 0.022], [1.418, 2.811, 0.032], 0.034, 0.028, { ...hd, k: 0.006 }),
    cap([1.418, 2.811, 0.032], [1.492, 2.815, 0.04], 0.027, 0.018, { ...hd, k: 0.004 }),
    ...FINGERS.flatMap((F, f) => [0, 1, 2, 3].map((i) => { const r = F[5]; return cap([...F[i], bent(i, f)], [...F[i + 1], bent(i + 1, f)], r * [1, 1, 0.92, 0.84][i], r * [1, 0.92, 0.84, 0.58][i], mir({ ...porc, bone: [B.hand, B.finger, B.nail, B.nail][i], k: i ? 0.003 : 0.016 })); })),
  ] }), 'hand'],
]; // prettier-ignore

/* ---------- head ---------- */
const hw = curve([[4.07, 0.03], [4.1, 0.078], [4.14, 0.112], [4.2, 0.145], [4.28, 0.172], [4.36, 0.184], [4.45, 0.188], [4.55, 0.18], [4.62, 0.16], [4.69, 0.11], [4.735, 0.03]]), // prettier-ignore
  hf = curve([[4.07, 0.13], [4.1, 0.185], [4.14, 0.2], [4.2, 0.197], [4.28, 0.198], [4.36, 0.196], [4.45, 0.205], [4.55, 0.2], [4.62, 0.175], [4.69, 0.11], [4.735, 0.03]]), // prettier-ignore
  hb = curve([[4.07, 0.02], [4.14, 0.06], [4.2, 0.12], [4.28, 0.18], [4.36, 0.215], [4.45, 0.235], [4.55, 0.23], [4.62, 0.2], [4.69, 0.13], [4.735, 0.03]]), // prettier-ignore
  skullD = loft(hw, hf, hb, 4.07, 4.735, 2.05),
  faceP = [
    field(skullD, [4.07, 4.6], porc),
    ell(0.05, 0.035, 0.03, { p: [0, 4.135, 0.182], k: 0.03 }),
    cap([0, 4.39, 0.196], [0, 4.305, 0.236], 0.014, 0.021, { k: 0.03 }),
    ell(0.018, 0.015, 0.02, { p: [0.026, 4.293, 0.213], mirror: true, k: 0.014 }),
    cap([0.01, 4.229, 0.2], [0.06, 4.224, 0.18], 0.012, 0.005, { mirror: true, k: 0.012 }),
    cap([0, 4.208, 0.196], [0.045, 4.214, 0.182], 0.014, 0.005, { mirror: true, k: 0.012 }),
    ell(0.05, 0.03, 0.03, { p: [0.095, 4.43, 0.205], mirror: true, sub: true, k: 0.035 }),
  ],
  faceD = solid(faceP),
  brim = curve([[0, 4.374], [0.03, 4.366], [0.07, 4.343], [0.11, 4.32], [0.15, 4.299], [0.2, 4.283]]),
  HOLLOW = field((x, y, z) => skullD(x, y, z) + 0.028, [0, 1], { sub: true }),
  FRONT = field((x, y, z) => z - 0.0, [0, 1], { sub: true });
const TIARA = [[0, 4.805], [0.012, 4.745], [0.032, 4.7], [0.06, 4.672], [0.095, 4.652], [0.118, 4.66], [0.133, 4.705], [0.146, 4.7], [0.142, 4.665], [0.158, 4.615], [0.155, 4.58], [0.13, 4.585], [0.1, 4.605], [0.062, 4.615], [0.03, 4.603], [0, 4.562]], // prettier-ignore
  tiaraZ = (x, y) => { const Y = min(y, 4.62); return hf(Y) * sqrt(max(0, 1 - (x / (hw(Y) + 0.012)) ** 2)) + 0.014 - 0.1 * max(0, y - 4.62); }; // prettier-ignore
const maskParts = [
  [part({ cell: 0.0068, tris: 2800, ...{ span: 0.42 }, center: [0, 4.4, 0.05], ao: 0.12, prims: [
    field((x, y, z) => max(faceD(x, y, z), y - 4.5), [4.1, 4.5], porc),
    field((x, y, z) => max(faceD(x, y, z) - 0.011, brim(abs(x)) - y, y - 4.665 + 0.3 * abs(x)), [4.3, 4.6], gilt),
    HOLLOW, FRONT,
  ] }), 'face'],
  [part({ cell: 0.0068, tris: 650, span: 0.4, center: [0, 4.68, 0.1], ao: 0.15, prims: [field(plate(both(TIARA), tiaraZ, 0.012), [4.56, 4.8], gilt)] }), 'front'],
]; // prettier-ignore
const HAIR = [0x0d0c0d, 0x262324],
  hairD = (x, y, z) => skullD(x, y, z) - 0.02 - 0.004 * sin(atan2(x, z + 0.06) * 36 + 2 * sin(y * 9));
const headParts = [
  [part({ cell: 0.012, tris: 900, span: 0.42, center: [0, 4.45, 0], ao: 0.2, prims: [
    field(hairD, [4.2, 4.76], { color: HAIR, bone: B.head }),
    field((x, y, z) => max(-z, y - 4.6 + 0.4 * max(0, abs(x) - 0.09)), [0, 1], { sub: true }),
  ] }), 'bare'],
  // the helm goes on round behind, under her hair, with a boss over each ear
  [part({ cell: 0.0095, tris: 520, span: 0.42, center: [0, 4.4, 0], ao: 0.2, prims: [
    field((x, y, z) => max(skullD(x, y, z) - 0.022, abs(y - 4.44 + 0.25 * z) - 0.07, z - 0.02, -0.2 - z), [4.3, 4.55], { ...gilt, bone: B.head }),
    cyl(0.036, 0.03, 0.03, 0.006, { p: [0.206, 4.43, 0.0], r: [0, 0, PI / 2], ...mir(gilt), bone: B.head }),
  ] }), 'bare'],
]; // prettier-ignore
// The mask is made whole and then parted down the middle, triangle by triangle: until it breaks there is no seam to see
function cleave(m) {
  const o = { p: [], n: [], c: [], m: [], j: [], w: [], i: [], t: [] },
    at = new Map(),
    K = [['p', 3], ['n', 3], ['c', 3], ['m', 3], ['t', 4]], // prettier-ignore
    get = (v) => ({ id: 'v' + v, ...Object.fromEntries(K.map(([k, n]) => [k, m[k].slice(v * n, v * n + n)])) }),
    put = (q, side) => {
      const id = q.id + side;
      if (at.has(id)) return at.get(id);
      for (const [k] of K) o[k].push(...q[k]);
      o.j.push(B.mask[side], 0, 0, 0);
      o.w.push(1, 0, 0, 0);
      at.set(id, at.size);
      return at.size - 1;
    };
  for (let t = 0; t < m.i.length; t += 3) {
    const ids = m.i.slice(t, t + 3),
      V = ids.map(get);
    for (const side of [0, 1]) {
      const s = side ? -1 : 1,
        out = [];
      V.forEach((a, k) => {
        const b = V[(k + 1) % 3],
          [da, db] = [a.p[0] * s, b.p[0] * s];
        if (da >= 0) out.push(a);
        if (da > 0 !== db > 0 && da !== 0 && db !== 0) {
          const [lo, hi] = ids[k] < ids[(k + 1) % 3] ? [a, b] : [b, a],
            f = lo.p[0] / (lo.p[0] - hi.p[0]),
            q = { id: lo.id + hi.id };
          for (const [c] of K) q[c] = lo[c].map((v, i) => v + (hi[c][i] - v) * f);
          q.p[0] = 0;
          out.push(q);
        }
      });
      if (out.length < 3 || !out.some((q) => q.p[0] * s > 0)) continue;
      const v = out.map((q) => put(q, side));
      for (let k = 2; k < v.length; k++) o.i.push(v[0], v[k - 1], v[k]);
    }
  }
  return o;
}

/* ---------- laid by hand ---------- */
// a smooth line through points
const spline = (P, n) =>
  Array.from({ length: n + 1 }, (_, k) => {
    const q = (k / n) * (P.length - 1),
      i = min(P.length - 2, q | 0),
      f = q - i,
      g = (j) => P[max(0, min(P.length - 1, j))];
    return [0, 1, 2].map((c) => {
      const [a, b, d, e] = [g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c]];
      return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a)));
    });
  });
const hang = (y) => { const w = smooth(2.1, 0.2, y) * 0.9; return [[B.root, 1 - w], [B.hem, w]]; }, // prettier-ignore
  WEAVE = [0x3f3c3c, 0x191717],
  RUST = 0x2c211a,
  HEMGOLD = 0x7a5826;
function cloth() {
  const C = new Raw(false),
    fold = (a) => 0.5 + 0.5 * sin(a * 13 + 1.3 * sin(a * 3.1));
  // the skirt: from hip to hip behind her, open in front, in rags
  const A0 = 0.8,
    ang = (v) => PI + v * (PI - A0),
    P = (u, v) => {
      const a = ang(v),
        side = abs(sin(a)),
        r = 1 + 0.12 * min(1, u * 4) + 1.35 * max(0, u - 0.1) ** 1.25 + (0.05 + 0.15 * u) * (fold(a) - 0.5) * min(1, u * 5),
        tear = u > 0.74 ? ((u - 0.74) / 0.26) * (0.3 * abs(sin(a * 4.5 + 0.9 * sin(a * 7))) + 0.07 * abs(sin(a * 19 + 1))) : 0;
      return [sin(a) * r * 0.4, 2.62 - (2.28 - tear) * u, cos(a) * r * (cos(a) > 0 ? 0.24 : 0.27) - 0.24 * u * u + 0.03 * side];
    };
  C.leaf({ n: 12, m: 48, back: 20, th: 0, gap: 0.016, flip: -1, P, front: (u, v) => { const a = ang(v), e = abs(v) > 0.985 || u > 0.985; return e ? shade(HEMGOLD, 0.7) : shade(blend(blend(...WEAVE, 0.25 + 0.5 * u), RUST, smooth(0.55, 1, u) * 0.7), 0.42 + 0.95 * fold(a) ** 1.4); }, rear: () => 0x0b0808, bone: (u, v) => hang(P(u, v)[1]) }); // prettier-ignore
  for (const s of SIDES) {
    // the two halves of the panel in front are hung like doors
    const Q = (u, v) => {
      const x = 0.004 + (0.05 + 0.026 * u) * (v + 1),
        tear = u > 0.8 ? ((u - 0.8) / 0.2) * (0.26 * abs(sin(x * 24 + s)) + 0.1 * abs(sin(x * 51))) : 0;
      return [s * x - 0.17 * smooth(0.05, 0.75, u), 2.44 - (1.86 - tear) * u, // swept off the leg in front
        0.25 + 0.17 * u ** 0.7 + 0.022 * sin(x * 44 + u * 3) * u - 0.35 * x * x];
    };
    C.leaf({ n: 10, m: 6, back: 3, th: 0, gap: 0.014, flip: -s, P: Q, front: (u, v) => (v > 0.7 ? blend(HEMGOLD, WEAVE[1], 0.35 + 0.4 * sin(u * 31) ** 2) : shade(blend(blend(...WEAVE, 0.5), RUST, u * 0.6), 0.6 + 0.55 * (0.5 + 0.5 * sin(Q(u, v)[0] * s * 44 + u * 3)))), rear: () => 0x1a0d0a, bone: B.robe[s > 0 ? 0 : 1] }); // prettier-ignore
    // drapes from under the hip plates, edged with gold, blown out to the sides
    for (const [a, l, w, sd, out, y0] of [[0.9, 2.1, 0.09, 0, 0.6, 2.5], [1.25, 1.75, 0.115, 2, 1.6, 2.4]]) {
      const d = [s * sin(a), 0, cos(a)],
        e = [d[2], 0, -d[0]],
        F = (u, v) => {
          const r = 0.33 + 0.1 * min(1, u * 3) + 0.95 * out * max(0, u - 0.15) ** 1.3 + 0.05 * sin(u * 8 + sd) * u,
            tail = 1 - (out > 1 ? 0.75 * smooth(0.8, 1, u) : 0.92 * smooth(0.62, 1.02, u)) - 0.12 * abs(sin(u * 23 + sd)) * smooth(0.5, 0.9, u),
            x = (out > 1 ? 0.05 : 0.13) * sin(u * 5.5 + sd) * u + v * w * (0.8 + 0.5 * u) * tail;
          // as it flies out it turns its face to us
          const k = out > 1 ? smooth(0.12, 0.45, u) : 0,
            c = 1 - 0.85 * k;
          return [d[0] * r + e[0] * x * c, y0 - l * u + 0.16 * out * u ** 3 + (0.03 + 0.09 * k) * sin(u * (9 + 2 * k) + sd) + x * k * 0.95, d[2] * r * 0.8 + e[2] * x * c - 0.2 * u + 0.05 * k * sin(v * 2.2 + u * 9)];
        };
      C.leaf({ n: 16, m: 5, back: 3, th: 0, gap: 0.012, flip: -1, P: F, front: (u, v) => (abs(v) > 0.8 ? blend(HEMGOLD, WEAVE[1], 0.3 + 0.6 * sin(u * 37 + sd) ** 2) : shade(blend(blend(...WEAVE, 0.4), RUST, u * 0.8), 0.6 + 0.6 * (0.5 + 0.5 * sin(v * 5 + u * 6 + sd)))), rear: () => 0x15100e, bone: (u, v) => hang(F(u, v)[1]) }); // prettier-ignore
    }
  }
  return C;
}
function hair() {
  const L = new Raw(false),
    bn = (y) => { const k = smooth(4.25, 3.7, y); return [[B.head, 1 - k], [B.hair, k]]; }, // prettier-ignore
    tone = (sd) => (u, q) => shade(blend(0x2b2829, 0x100e0f, 0.2 + 0.5 * u), 0.5 + 0.5 * max(0, q[1]) + 1.5 * sin(u * 7 + sd * 1.9) ** 8);
  for (const s of SIDES)
    for (let i = 0; i < 42; i++) {
      const u = (i % 21) / 20,
        out = i < 21 ? 0 : 0.028,
        a = s * mix(1.35, 3.1, u + (i < 21 ? 0 : 0.02)),
        sd = i * 1.7 + (s < 0 ? 0.7 : 0),
        l = mix(1.0, 1.45, smooth(0, 0.5, u)) + 0.16 * sin(sd * 2.3) - (i < 21 ? 0 : 0.2),
        w = 0.024 + 0.006 * sin(sd),
        y0 = 4.7 - 0.02 * sin(sd) ** 2,
        N = 10,
        pts = spline(
          [0, 0.1, 0.2, 0.32, 0.46, 0.62, 0.8, 1].map((t) => {
            const y = y0 - l * t,
              Y = max(4.32, y),
              r = 1 + out / 0.2,
              sway = 0.04 * sin(t * 6 + u * 5 + (i < 21 ? 0 : 1.5) + 0.25 * sin(sd * 3)) * smooth(0.25, 0.7, t);
            return [sin(a) * (hw(Y) + 0.012) * r * (1 + 0.35 * t) + sway, y, cos(a) * ((cos(a) > 0 ? hf(Y) : hb(Y)) + 0.012) * r - 0.12 * smooth(0.3, 0.7, t) + 0.02 * sin(t * 7 + u * 6)];
          }),
          N,
        );
      L.tube(pts, pts.map((_, k) => w * (0.65 + 0.5 * sin(PI * min(1, k / N))) * (1 - 0.92 * (k / N) ** 3)), 5, tone(sd), (k) => bn(y0 - l * k)); // prettier-ignore
    }
  // waves that fall forward of her shoulders
  for (const s of SIDES)
    for (const [x0, z0, l, w, sd] of [[0.2, 0.035, 0.62, 0.016, 0], [0.212, 0.02, 0.72, 0.019, 0.5], [0.224, 0, 0.8, 0.021, 0.8], [0.236, -0.02, 0.76, 0.021, 1.3], [0.246, -0.045, 0.7, 0.02, 1.7], [0.25, -0.07, 0.8, 0.02, 2.2]]) {
      const pts = spline([0, 0.16, 0.32, 0.48, 0.64, 0.8, 1].map((t) => [s * (x0 - 0.02 * (1 - t) + 0.035 * sin(t * 9 + sd) + 0.05 * t), 4.46 - l * t, z0 + 0.04 * sin(t * 7 + sd) + 0.08 * t]), 12);
      L.tube(pts, pts.map((_, k) => w * (0.7 + 0.45 * sin((PI * k) / 12)) * (1 - 0.9 * (k / 12) ** 3)), 5, tone(sd * 3), (k) => bn(4.4 - l * k * 0.5)); // prettier-ignore
    }
  return L;
}
const GOLD = [0x5f431b, 0xb08443],
  gold = (u, q) => blend(...GOLD, 0.5 + 0.5 * (q?.[1] ?? 0));
function goldwork() {
  const G = new Raw(false),
    LIT = [0xa06a1c, 0xe8a83c];
  G.metal = 1;
  for (const s of SIDES) {
    // what she wept, hanging in strings from her jaw and from the helm to the breastplate
    for (const [P, w] of [
      [[[0.088, 4.14, 0.172], [0.09, 4.0, 0.17], [0.1, 3.88, 0.165], [0.13, 3.77, chestZ(0.13, 3.77) + 0.02]], 0.0052],
      [[[0.2, 4.34, 0.07], [0.203, 4.22, 0.135], [0.19, 3.95, 0.15], [0.195, 3.74, chestZ(0.195, 3.74) + 0.025]], 0.0046],
    ]) {
      const pts = spline(P.map(([x, y, z]) => [s * x, y, z]), 9);
      G.tube(pts, pts.map((_, i) => w * (0.8 + 0.35 * sin(i * 1.7) ** 2)), 5, (u, q) => blend(...LIT, 0.5 + 0.5 * q[1]), (u) => { const k = smooth(0.05, 0.75, u); return [[B.head, 1 - k], [B.chest, k]]; }); // prettier-ignore
    }
    G.ray([s * 0.191, 4.2, 0.142], [s * 0.191, 4.06, 0.147], 0.013, 0.012, [1, 0, 0], ...GOLD, B.head, 0.4);
    // chains across the front of her thighs, and the charm they carry
    G.links([s * 0.25, 2.58, 0.2], [0, 2.33, 0.285], 0.04, 0.009, ...GOLD, B.root, 0.034);
    // horns that curl from the helm
    for (const [y, r, sz] of [[4.6, 0.055, 1], [4.52, 0.05, -1]])
      G.tube(Array.from({ length: 9 }, (_, i) => { const q = i / 8, a = -0.6 + q * 4.4; return [s * (0.2 + 0.05 * q + r * (1 - 0.35 * q) * sin(a) + 0.03), y + sz * r * (cos(a) - 0.6) * (1 - 0.3 * q), 0.0]; }), Array.from({ length: 9 }, (_, i) => 0.012 * (1 - 0.75 * (i / 8))), 5, gold, B.head); // prettier-ignore
  }
  G.ray([0, 2.36, 0.29], [0, 2.1, 0.33], 0.05, 0.02, [1, 0, 0], ...GOLD, B.root, 0.35);
  return G;
}

/* ---------- wings: every feather is its own thin, ridged blade, painted ---------- */
function feather(M, o) {
  // from (x, y, z) towards angle a (0 = straight out, negative = down); art: which of the ten painted feathers
  const { x, y, z, a, len, wide, bow = 0.05, bones, rows = 4, thick = 0.02, s, art, tone = 1, worn = 1 } = o,
    base = M.p.length / 3,
    [ca, sa] = [cos(a), sin(a)],
    U = rows > 4 ? [0, 0.22, 0.45, 0.66, 0.83, 0.94] : rows > 3 ? [0, 0.3, 0.62, 0.88] : [0, 0.5, 0.9],
    broad = (u) => wide * (0.55 + 0.45 * sin(min(1, u / 0.45) * PI * 0.5)) * (u < 0.5 ? 1 : sqrt(max(0, 1 - ((u - 0.5) / 0.53) ** 2.6))),
    put = (u, v, h, n, side) => {
      const L = u * len,
        k = v * broad(u) + u * u * 0.1 * len, // sweeps back a touch
        X = x + ca * L + sa * k,
        Y = y + sa * L - ca * k;
      M.p.push(X * s, Y, z + h - bow * u * u);
      const nx = sa * n[0] + ca * n[2],
        ny = -ca * n[0] + sa * n[2],
        l = hypot(nx, ny, n[1]);
      M.n.push((nx * s) / l, ny / l, n[1] / l);
      M.c.push(...[0.052, 0.045, 0.04].map((q) => q * tone * (side > 0 ? 1 : 0.55)));
      M.m.push(0, 0, 0);
      M.t.push((652 + (art % 5) * 74 + 37 + v * 34) / W, (((art / 5) | 0) * 730 + 6 + u * 712) / H, side > 0 ? worn : 0.45, 0);
      M.j.push(bones[0], bones[1], 0, 0);
      M.w.push(1 - bones[2], bones[2], 0, 0);
    };
  for (const u of U) {
    put(u, -1, 0, [-0.5, 0.86, 0], 1);
    put(u, -0.1, thick * (1 - 0.5 * u), [0, 1, 0.05], 1);
    put(u, 1, 0, [0.5, 0.86, 0], 1);
    put(u, -1, 0, [-0.6, -0.8, 0], -1); // the back has its own edges
    put(u, 1, 0, [0.6, -0.8, 0], -1);
  }
  put(1, 0, 0, [0, 0.9, 0.4], 1);
  put(1, 0, 0, [0, -0.6, 0.8], -1);
  const n = U.length,
    tri = (i, j, k) => (s > 0 ? M.i.push(base + i, base + j, base + k) : M.i.push(base + i, base + k, base + j));
  for (let r = 0; r < n - 1; r++) {
    const q = r * 5;
    for (const [i, j, k] of [[0, 1, 6], [0, 6, 5], [1, 2, 7], [1, 7, 6], [3, 9, 4], [3, 8, 9]]) tri(q + i, q + j, q + k); // prettier-ignore
  }
  const q = (n - 1) * 5;
  for (const [i, j, k] of [[0, 1, 5], [1, 2, 5], [3, 6, 4]]) tri(q + i, q + j, q + k); // prettier-ignore
}
const GILDED = [0, 2, 4, 7],
  SOME = [1, 6, 9, 3],
  PLAIN = [3, 5, 8, 1];
// the bones of a wing: up and out from her back to the wrist, then on. As in js/bossmodel.js
const span = (size) => {
  const E = [1.1 * size, 0.42 * size],
    X = [1.75 * size, 0.46 * size];
  return (t) => (t < 0.55 ? [E[0] * (t / 0.55), E[1] * sin(((t / 0.55) * PI) / 2) ** 1.15] : [mix(E[0], X[0], (t - 0.55) / 0.45), mix(E[1], X[1], (t - 0.55) / 0.45) + 0.05 * size * sin(((t - 0.55) / 0.45) * PI)]);
};
let chance = 7;
const die = () => ((chance = (chance * 16807) % 2147483647) % 9973) / 9973;
function wing(M, k, { at, size, seed }) {
  for (const side of [0, 1]) {
    const s = side ? -1 : 1,
      along = span(size),
      pick = (L, i) => L[(i * 7 + seed * 3 + side) % 4],
      one = (t, z, a, len, wide, art, rows, down = 0) => {
        const [x, y] = along(t);
        feather(M, { x: at[0] + x, y: at[1] + y - down * size, z: at[2] + z * size, a, len: len * size, wide: wide * size, art, rows, s, tone: 0.5 + 1.9 * die(), worn: 0.6 + 0.4 * die(), bow: 0.1 * len * size, thick: 0.016 * size + 0.003, bones: [B.wing[k][side], B.tip[k][side], smooth(0.36, 0.7, t)] });
      }, // prettier-ignore
      row = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1), i));
    // the long ones: secondaries that hang, primaries that reach
    row(12, (u, i) => one(mix(0.06, 0.8, u), -0.02 - i * 0.006, mix(-1.75, -1.08, u), mix(0.78, 1.42, u), 0.1, pick(i % 3 ? GILDED : SOME, i), 4));
    row(11, (u, i) => one(mix(0.8, 1, u), -0.09 - i * 0.006, mix(-1.0, 0.12, u ** 0.9), mix(1.55, 2.16, sin(u * 2.5)), 0.074, pick(i % 2 ? GILDED : SOME, i + 3), 5));
    // greater coverts, median coverts, and the small ones like scales up to the bone
    row(17, (u, i) => one(mix(0.04, 1, u), 0.03 - i * 0.002, mix(-1.75, -0.02, u ** 1.6), mix(0.56, 0.98, u), 0.083, pick(i % 3 ? PLAIN : SOME, i), 4));
    row(19, (u, i) => one(mix(0.03, 1, u), 0.055 - i * 0.0015, mix(-1.7, 0.04, u ** 1.6), mix(0.38, 0.62, u), 0.068, pick(i % 4 ? PLAIN : SOME, i + 1), 3));
    row(20, (u, i) => one(mix(0.02, 0.99, u), 0.13 - 0.055 * smooth(0, 0.35, u) - i * 0.0012, mix(-1.6, 0.08, u ** 1.5), mix(0.22, 0.36, u), 0.056, pick(i % 3 ? PLAIN : GILDED, i + 2), 3));
    row(24, (u, i) => one(mix(0.02, 0.97, u), 0.16 - 0.06 * smooth(0, 0.35, u) - i * 0.001, mix(-1.2, 0.14, u), mix(0.15, 0.22, u), 0.055, pick(PLAIN, i), 3, -0.06));
  }
}
// The arm of each wing: cast in gold where it leaves her back, dark as it goes on, and a crest of gold flames at the wrist
function wingArms(list) {
  const R = new Raw(false);
  list.forEach(({ at, size }, k) => {
    for (const side of [0, 1]) {
      const s = side ? -1 : 1,
        along = span(size),
        P = (t, up = 0, z = 0.05) => { const [x, y] = along(t); return [s * (at[0] + x), at[1] + y + up * size, at[2] + z * size - 0.02 * t]; }, // prettier-ignore
        bone = (t) => chain([B.wing[k][side], B.tip[k][side]], smooth(0.36, 0.7, t)),
        N = 16;
      R.metal = 0;
      R.tube(Array.from({ length: N + 1 }, (_, i) => P(i / N, 0.015, 0.03)), Array.from({ length: N + 1 }, (_, i) => size * (0.03 * (1 - i / N) ** 2.2 + 0.034 * (1 - 0.5 * (i / N)))), 7, (u, q) => blend(blend(0x121113, 0x2e2c30, 0.5 + 0.5 * q[1]), 0x7a5a2a, 0.55 * smooth(0.6, 1, q[1])), bone); // prettier-ignore
      R.metal = 1;
      // the socket, and scrolls over it, front and back
      R.tube(Array.from({ length: 6 }, (_, i) => P(i * 0.035, 0.01, 0.02)), [0.075, 0.115, 0.1, 0.085, 0.075, 0.04].map((r) => r * size * 1.0), 8, gold, bone(0));
      for (const [t, r, z] of [[0.05, 0.1, 0.13], [0.05, 0.1, -0.12], [0.15, 0.075, -0.1]]) {
        const c = P(t, 0, z);
        R.tube(Array.from({ length: 9 }, (_, i) => { const q = i / 8, a = 2.6 - q * 6.4; return add(c, [s * cos(a) * r * size * (1 - 0.72 * q), sin(a) * r * size * (1 - 0.72 * q), 0]); }), Array.from({ length: 9 }, (_, i) => 0.022 * size * (1 - 0.55 * (i / 8))), 4, gold, bone(t)); // prettier-ignore
      }
      // a gilded edge, worked in scales, from her back to the wrist
      const E = 22;
      R.tube(Array.from({ length: E + 1 }, (_, i) => P((i / E) * 0.66, 0.05, 0.1)), Array.from({ length: E + 1 }, (_, i) => size * (0.03 + 0.012 * (i % 2)) * (1 - 0.7 * smooth(0.7, 1, i / E))), 6, (u, q) => blend(...GOLD, 0.3 + 0.5 * q[1] + 0.2 * sin(u * 70)), (u) => bone(u * 0.66)); // prettier-ignore
      // flames of gold lie along the leading edge
      for (const [t0, l, a, w, z] of [[0.34, 0.34, 0.6, 0.034, 0.13], [0.42, 0.42, 0.42, 0.04, 0.14], [0.5, 0.5, 0.2, 0.042, 0.15], [0.56, 0.44, 0.02, 0.036, 0.17], [0.52, 0.34, -0.16, 0.03, 0.18]]) {
        const c = P(t0, 0.015, z);
        R.leaf({ n: 6, m: 2, back: 2, th: 0.02 * size, flip: -s, gap: 0.006, P: (u, v) => { const q = a + 0.5 * u * u, W2 = w * size * (sin(PI * min(1, 0.18 + u * 0.82)) + 0.05); return add(c, [s * (cos(a) * l * u * size + sin(q) * v * W2 * -1), sin(a) * l * u * size + 0.035 * u * u * size + cos(q) * v * W2, -0.03 * u * size]); }, front: (u, v) => blend(...GOLD, 0.35 + 0.5 * (1 - abs(v)) + 0.15 * u), rear: () => GOLD[0], bone: bone(t0 + 0.1) }); // prettier-ignore
      }
      const c = P(0.5, -0.01, 0.2);
      R.tube(Array.from({ length: 9 }, (_, i) => { const q = i / 8, a = 1.2 + q * 6; return add(c, [s * cos(a) * 0.07 * size * (1 - 0.75 * q), sin(a) * 0.07 * size * (1 - 0.75 * q), 0]); }), Array.from({ length: 9 }, (_, i) => 0.017 * size * (1 - 0.5 * (i / 8))), 4, gold, bone(0.55)); // prettier-ignore
    }
  });
  return R;
}
/* ---------- the wheel behind her head: an armillary sphere, spiked ---------- */
function wheel() {
  const R = new Raw(false),
    turn = (rx, ry) => (a, r, h) => {
      let [x, y, z] = [sin(a) * r, cos(a) * r, h];
      [y, z] = [y * cos(rx) - z * sin(rx), y * sin(rx) + z * cos(rx)];
      return [x * cos(ry) + z * sin(ry), y, -x * sin(ry) + z * cos(ry)];
    },
    F = turn(0, 0),
    col = (u, f) => blend(...GOLD, f ? 0.55 : 0.85);
  R.metal = 1;
  R.hoop(F, 1.05, 1.15, 0.028, 48, col, 0, { reps: 24 });
  R.hoop(F, 0.9, 0.935, 0.02, 36, col, 0, { bevel: 0 });
  R.hoop(F, 0.58, 0.65, 0.022, 32, col, 0, { reps: 14, bevel: 0 });
  R.hoop(F, 0.28, 0.32, 0.018, 20, col, 0, { bevel: 0 });
  for (const [rx, ry, r] of [[1.12, 0.35, 1.02], [1.12, -0.42, 0.96], [0.1, 0.42, 0.86]]) R.hoop(turn(rx, ry), r - 0.028, r + 0.028, 0.016, 40, col, 0, { bevel: 0 });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU,
      side = sub(F(a + 0.1, 1, 0), F(a, 1, 0));
    if (i % 2 === 0) R.ray(F(a, 0.3, 0), F(a, 1.07, 0), 0.018, 0.018, side, ...GOLD, 0, 0.5);
    else R.ray(F(a, 0.93, 0), F(a, 1.06, 0), 0.026, 0.02, side, ...GOLD, 0, 0.5);
    if (i % 6 === 0) R.ray(F(a, 1.12, 0), F(a, i ? 1.62 : 1.95, 0), 0.062, 0.04, side, ...GOLD, 0, 0.22);
    else if (i % 3 === 0) {
      const c = F(a, 1.25, 0);
      R.hoop((b, r, h) => add(c, [sin(b) * r, cos(b) * r, h]), 0.07, 0.1, 0.022, 12, col, 0, { bevel: 0 });
      R.ray(F(a, 1.33, 0), F(a, 1.62, 0), 0.042, 0.03, side, ...GOLD, 0, 0.25);
    } else R.ray(F(a, 1.13, 0), F(a, i % 2 ? 1.23 : 1.34, 0), 0.032, 0.024, side, ...GOLD, 0, 0.25);
  }
  return R;
}
const WINGS = [
  { at: [0.2, 3.05, -0.2], size: 0.82, seed: 0 },
  { at: [0.2, 3.47, -0.22], size: 0.86, seed: 1 },
  { at: [0.17, 3.8, -0.2], size: 0.84, seed: 2 },
];

/* ---------- from the painted pose to the one she is posed from ---------- */
// arms straight out along x, palms down. Lengths as in js/bossmodel.js
const UPPER = 0.62,
  FORE = 0.6,
  SH = [0.5, 3.68];
function swing(m, from, to, x0, stretch, palm = 0) {
  const d = unit([to[0] - from[0], to[1] - from[1], 0]);
  for (let i = 0; i < m.p.length; i += 3) {
    const s = m.p[i] < 0 ? -1 : 1,
      turn = (x, y, z, o) => {
        const a = x * d[0] + y * d[1],
          b = -x * d[1] + y * d[0];
        return palm ? [o * (a * stretch), -z, b] : [o * (a * stretch), b, z];
      },
      p = turn(m.p[i] * s - from[0], m.p[i + 1] - from[1], m.p[i + 2], 1),
      n = turn(m.n[i] * s, m.n[i + 1], m.n[i + 2], 1 / stretch ** 2);
    m.p[i] = s * (x0 + p[0]);
    m.p[i + 1] = SH[1] + p[1];
    m.p[i + 2] = p[2];
    const l = hypot(...n);
    m.n[i] = (s * n[0]) / l;
    m.n[i + 1] = n[1] / l;
    m.n[i + 2] = n[2] / l;
  }
  return m;
}
const len = (a, b) => hypot(b[0] - a[0], b[1] - a[1]),
  upperOut = (m) => swing(m, S, EL, SH[0], UPPER / len(S, EL)),
  foreOut = (m) => swing(m, EL, WR, SH[0] + UPPER, FORE / len(EL, WR)),
  handOut = (m) => swing(m, WR, [1.51, 2.435], SH[0] + UPPER + FORE, 1, 1);
const LAY = {
  body: (m) => {
    // the painting in front, the turnaround behind
    const f = lay(m, 'front', { where: (x, y) => smooth(2.35, 2.5, y) * (1 - smooth(4.09, 4.13, y)) }),
      t = f.t,
      g = lay({ ...m, c: m.c.slice() }, 'back', { lo: 0.3, hi: 0.6, where: (x, y) => smooth(2.6, 2.66, y) * (1 - smooth(3.78, 3.86, y)) * (1 - smooth(0.12, 0.16, abs(x))) });
    for (let i = 0; i < t.length; i += 4) if (g.t[i + 2] > t[i + 2]) for (let a = 0; a < 3; a++) t[i + a] = g.t[i + a];
    f.t = t;
    // the slopes of her neck, where the painting has only hair: the collar's dark leather
    for (let i = 0, v = 0; i < m.p.length; i += 3, v += 4) {
      const k = smooth(3.72, 3.8, m.p[i + 1]) * (1 - smooth(4.02, 4.08, m.p[i + 1]));
      if (k && f.m[i + 2] < 0.5) for (let a = 0; a < 3; a++) f.c[i + a] = mix(f.c[i + a], rgb(0x2a211a)[a], k);
      t[v + 3] *= 1 - k;
    }
    return f;
  },
  front: (m) => lay(m, 'front', { lo: 0.05, hi: 0.3 }),
  back: (m) => bare(m),
  hip: (m) => lay(m, 'front', { both: true, lo: 0.0, hi: 0.18 }),
  cap: (m) => lay(m, 'front', { both: true, lo: 0.22, hi: 0.5, where: (x, y) => 1 - smooth(3.86, 3.93, y) * (1 - smooth(0.47, 0.5, abs(x))) }),
  leg: (m) => {
    lay(m, 'front', { mirror: true, lo: 0.25, hi: 0.55, where: (x, y) => smooth(1.29, 1.33, y) * (1 - smooth(2.14, 2.2, y)) });
    for (let i = 0, v = 0; i < m.p.length; i += 3, v += 4)
      if (m.p[i + 1] > 2.17) {
        // leather, up to the hip
        for (let a = 0; a < 3; a++) m.c[i + a] = rgb(0x1f1b19)[a];
        m.t[v + 2] = m.t[v + 3] = 0;
      }
    return m;
  },
  arm: (m) => lay(m, 'arm', { mirror: true, both: true, lo: 0.1, hi: 0.45 }),
  hand: (m) => lay(m, 'arm', { mirror: true, both: true, lo: 0.05, hi: 0.35 }),
  face: (m) => lay(m, 'front', { lo: -0.25, hi: 0.08, where: (x, y) => 1 - smooth(4.56, 4.6, y) }),
  bare,
};
const done = (L, after = (m) => m) => L.map(([f, how]) => after(LAY[how](f())));
const raw = (R) => bare(R.mesh);
const body = join([
  ...done(trunkParts),
  ...done(hips),
  ...done(legs, stride),
  ...done([...shoulder, ...upperArm], upperOut),
  ...done(foreArm, foreOut),
  ...done(hand, handOut),
  ...done(headParts),
  ...done(maskParts, cleave),
  stride(raw(shoes())),
  raw(cloth()),
  raw(hair()),
  raw(wingArms(WINGS)),
]);
const nBody = body.i.length / 3;
WINGS.forEach((w, k) => wing(body, k, w));
console.log('body', nBody, 'feathers', body.i.length / 3 - nBody);
// legs and skirts trail behind the hips
for (let i = 0; i < body.j.length; i += 4)
  if (body.j[i] === B.root && body.w[i] > 0.99) {
    const w = smooth(2.1, 0.2, body.p[(i / 4) * 3 + 1]) * 0.9;
    body.j[i + 1] = B.hem;
    body.w[i] = 1 - w;
    body.w[i + 1] = w;
  }
sculpt('boss', { body, trim: join([raw(goldwork())]), wheel: join([raw(wheel())]) }, { skinned: true });
