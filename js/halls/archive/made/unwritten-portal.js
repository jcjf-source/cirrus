// The blank portal, from sheet 04 of Behind the Veil: one great arch with an apse behind it, two tall shelf bays standing empty in its
// flanks, brackets with nothing on them, a cracked black pool at its foot and two streams of white sheets that circle one axis.
import { at, sides, motion, box2, E } from '../craft.js';
import { moulded, round4 } from './kit.js';
import { pick, unit, sub, TAU } from './bench.js';
import { INK } from './materials.js';
import { W, frame, shade, inkCrack } from './unwritten-stuff.js';
import { voussoirs, curtain, swag, drift, shards, pot, strip } from './unwritten-linen.js';

const { sin, cos, sqrt, max, min, abs, round, PI } = Math;
const HALF = 5, SPRING = 11.55, FACE = 1.5, BACK = -0.6, OUT = 7.25; // half the opening, where the arch springs, the front and back of its band, its outer radius
const APSE = 4.05; // how deep the round of the apse goes behind the arch
const STEP = 0.46;

// An iron arm made to hold a letter: a plate with a shaped head and foot, a square bar, a scroll under it, an upturned end. u: which way it looks
export function bracket(k, p, a, y, s = 1, c = W.dark) {
  const F = frame(k, p, a), S = (x, h, z) => F(x * s, y + h * s, z * s); k.section(at(p, a, 0, 0.03 * s), a, [[-0.07, -0.62], [0, -0.72], [0.07, -0.62], [0.13, -0.5], [0.08, -0.38], [0.08, 0.38], [0.13, 0.5], [0.07, 0.62], [0, 0.72], [-0.07, 0.62], [-0.13, 0.5], [-0.08, 0.38], [-0.08, -0.38], [-0.13, -0.5]].map(([x, h]) => [x * s, y + h * s]), 0.06 * s, c);
  for (const h of [-0.55, 0.55]) k.rivet(S(0, h, 0.06), [-sin(a), 0, cos(a)], 0.05 * s, c); k.bar3(S(0, 0.3, 0.02), S(0, 0.2, 1.15), 0.1 * s, 0.1 * s, c); k.bar3(S(0, 0.2, 1.1), S(0, 0.24, 1.34), 0.085 * s, 0.09 * s, c); k.bar3(S(0, 0.2, 1.33), S(0, 0.42, 1.4), 0.08 * s, 0.085 * s, c);
  const P = Array.from({ length: 20 }, (_, i) => { const t = i / 19; return t < 0.55 ? [0.08 + 0.62 * sin((t / 0.55) * PI * 0.5), -0.42 + 0.56 * (1 - cos((t / 0.55) * PI * 0.5))] : [0.7 + 0.1 * sin((t - 0.55) * 14) * (1.2 - t), 0.14 - 0.1 * (1 - cos((t - 0.55) * 14)) * (1.25 - t)]; }); k.tube(P.map(([z, h]) => S(0, h, z)), (t) => (0.042 - 0.016 * t) * s, c, { n: 6 });
  k.tube(Array.from({ length: 11 }, (_, i) => { const t = i * 0.5, r = 0.1 * (1 - i / 13); return S(0, -0.42 - 0.1 + cos(t) * r, 0.1 + sin(t) * r); }), 0.028 * s, c, { n: 5 });
  k.polygon([S(-0.02, -0.72, 0.004), S(0.03, -0.72, 0.004), S(0.02, -1.7, 0.004), S(-0.01, -1.6, 0.004)], ['unwritten-chalk', [0.62, 0.55, 0.47]]); // it has wept a little rust
}
// Stones of a wall with their joints: rows of blocks on a plane, for the piers of the arch
function courses(k, p, a, w, d, y0, y1, seed, h = 0.86) {
  const n = max(1, round((y1 - y0) / h)), H = (y1 - y0) / n; for (let j = 0; j < n; j++) { const e = 0.018 * (pick(seed, j) - 0.5), two = w > 1.5, cut = two ? (j % 2 ? 0.36 : 0.62) : 1, y = y0 + j * H; for (const [u0, u1] of two ? [[0, cut], [cut, 1]] : [[0, 1]]) { const c = (u0 + u1) / 2 - 0.5; k.box(at(p, a, c * w, 0), (u1 - u0) * w - 0.018 + e, d + e, y + 0.009, H - 0.018, W.lime, a); } }
  k.box(p, w - 0.09, d - 0.09, y0, y1 - y0, W.deep, a); // what shows in the joints
}
// One of the two shelf bays: arched, in two storeys, nothing on its boards
function alcove(k, p, a, w, h, y) {
  const F = frame(k, p, a), r = w / 2 - 0.1, tiers = 2, H = h / tiers; k.box(at(p, a, 0, -0.42), w, 0.08, y, h, W.ash, a);
  for (let t = 0; t < tiers; t++) { const Y = y + t * H; for (const s of sides) k.box(at(p, a, s * (w / 2 - 0.07), -0.12), 0.14, 0.62, Y, H - 0.16, W.oak, a); k.box(at(p, a, 0, -0.08), w + 0.16, 0.74, Y + H - 0.2, 0.18, W.oak, a); k.box(at(p, a, 0, -0.1), w, 0.66, Y, 0.16, W.oak, a);
    k.sweep(at(p, a, 0, 0.06), a, Y + H - 0.32 - r, r, [[0, -0.1], [0, 0.1], [0.12, 0.1], [0.12, -0.1]], W.oak, { n: 12 }); for (let i = 1; i < 4; i++) { const e = Y + (i * (H - r - 0.4)) / 3.4 + 0.1, drop = t === 1 && i === 2 && pick(...p) > 0.5 ? 0.5 : 0, Q = [[-w / 2 + 0.14, e - drop], [w / 2 - 0.14, e], [w / 2 - 0.14, e + 0.06], [-w / 2 + 0.14, e - drop + 0.06]]; k.prism(Q.map(([x, v]) => F(x, v, -0.38)), Q.map(([x, v]) => F(x, v, 0.12)), W.oak, { b: 0.012 }); } }
}
function streams(k, p, y0, y1) {
  const n = 16, R = 1.85, c = at(p, 0, 0, 0); motion(k, p, 0, 0, 'turn', 0.23, () => { for (const s of [0, 1]) for (let i = 0; i < n; i++) {
    const t = (i + 0.3 * s) / n, th = s * PI + t * TAU * 1.05, r = R * (0.9 + 0.14 * sin(PI * t) + 0.05 * sin(i * 2.3)), q = at(c, th, r), y = y0 + (y1 - y0) * t + 0.12 * sin(i * 3.1 + s), w = 0.66 + 0.1 * pick(i, s, 4), h = w * 1.34, yaw = th + PI / 2 + 0.6 * sin(i * 1.7 + s * 2), tilt = 0.5 + 0.75 * sin(i * 1.13 + s), roll = 0.5 * sin(i * 2.1 + 1);
    const u = [cos(yaw) * cos(roll), sin(roll), sin(yaw) * cos(roll)], g = [-sin(yaw), 0, cos(yaw)], v = unit([g[0] * sin(tilt) + 0, -cos(tilt), g[2] * sin(tilt)]), N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], bend = 0.16 * sin(i * 1.9 + s);
    k.leaf((S, T) => { const X = (S - 0.5) * w, Y = (T - 0.5) * h, z = bend * (4 * (T - 0.5) ** 2 - 0.4) * h + 0.07 * sin(S * 3 + i) * w; return [0, 1, 2].map((e) => [q[0], k.y + y, q[1]][e] + u[e] * X + v[e] * Y + N[e] * z); }, 'white', { n: 4, m: 6, seed: i, tone: 1.12 }); } });
}
export function portal(k, p, a) {
  const F = frame(k, p, a), A = (x, z) => at(p, a, x, z), Y0 = STEP, wall = OUT + 0.25;
  // steps, with the pool let into them
  const rx = 4.75, rz = 2.95, pz = FACE - 0.35, pool = (g, m = 26) => Array.from({ length: m + 1 }, (_, i) => { const t = (i / m) * PI; return [cos(t) * (rx + g), pz + sin(t) * (rz + g)]; });
  const lip = 4.86, plan = (g, top) => [[-11 + g, -5 + g], [11 - g, -5 + g], [11 - g, 5 - g], [-11 + g, 5 - g]].map(([x, z]) => A(x, z)), hole = [...pool(0), [-rx, pz - 2.2], [rx, pz - 2.2]].map(([x, z]) => A(x, z)); void lip;
  k.hero('blank-portal', -a, () => {
    round4(k, p, 21.9, 9.9, a, 0, [[0.05, 0], [0.05, 0.2], [0.02, 0.24], [-0.24, 0.24]], W.cap); k.floor(plan(0.05), 0.235, W.cap, { holes: [hole.slice().reverse()] });
    round4(k, p, 21.2, 9.3, a, 0.23, [[0.03, 0], [0.03, 0.19], [0, 0.23], [-0.3, 0.23]], W.cap); k.floor(plan(0.42), STEP, W.lime, { holes: [hole.slice().reverse()] });
    { const P = hole.map(([x, z]) => [x, z]), n = P.length; for (let i = 0; i < n; i++) { const [q, r] = [P[i], P[(i + 1) % n]]; k.polygon([[r[0], k.y + 0.02, r[1]], [q[0], k.y + 0.02, q[1]], [q[0], k.y + STEP, q[1]], [r[0], k.y + STEP, r[1]]], W.deep, 0.8); } // the basin
      const c = A(0, pz), L = k.lot('unwritten-skin'), id = P.map((q) => { const d = [(q[0] - c[0]) * cos(a) + (q[1] - c[1]) * sin(a), -(q[0] - c[0]) * sin(a) + (q[1] - c[1]) * cos(a)]; return L.v([q[0], k.y + 0.17, q[1]], [0, 1, 0], [1, 1, 1], 1, 0.49 + d[0] / 10, 0.42 + d[1] / 10); }), m = L.v([c[0], k.y + 0.17, c[1]], [0, 1, 0], [1, 1, 1], 1, 0.49, 0.42); for (let i = 0; i < n; i++) L.t(m, id[(i + 1) % n], id[i]); }
    const curb = pool(0.24, 30), inner = pool(-0.06, 30); for (let i = 0; i < 30; i++) { const e = 0.008 * pick(i, 3); k.slab([A(...inner[i]), A(...inner[i + 1]), A(...curb[i + 1]), A(...curb[i])].map((q, j, P) => { const m = [0, 1].map((v) => (P[0][v] + P[1][v] + P[2][v] + P[3][v]) / 4); return [q[0] + (m[0] - q[0]) * 0.012, q[1] + (m[1] - q[1]) * 0.012]; }), STEP - 0.1, 0.19 + e, W.cap); }
    { const u = pool(0.32, 34), v = pool(0.39, 34); for (let i = 0; i < 34; i++) k.slab([A(...u[i]), A(...u[i + 1]), A(...v[i + 1]), A(...v[i])], STEP - 0.01, 0.018, W.dull); }
    // the two piers of the arch, their buttresses, and the attached shafts inside them
    for (const s of sides) {
      const x = s * (HALF + OUT) / 2 + s * 0.12, w = OUT - HALF + 0.35, d = FACE - BACK, z = (FACE + BACK) / 2, q = A(x, z);
      moulded(k, q, w + 0.62, d + 0.56, a, Y0, [[0, 0], [0.62, 0], [0.7, -0.06], [0.86, -0.06], [0.94, -0.13], [1.04, -0.13], [1.12, -0.24], [1.24, -0.28]], W.cap); round4(k, q, w + 0.16, d + 0.1, a, Y0 + 1.1, [[0, 0], [0.09, 0.03], [0.12, 0.09], [0.07, 0.15], [0, 0.17]], W.dull);
      courses(k, q, a, w, d, Y0 + 1.2, SPRING - 0.95, x, 0.88); for (const e of [-0.5, 0.5]) k.box(A(x + e * (w - 0.34), FACE + 0.02), 0.3, 0.12, Y0 + 1.3, SPRING - Y0 - 2.4, W.cap, a);
      moulded(k, q, w, d, a, SPRING - 0.98, [[0, 0.02], [0.12, 0.1], [0.22, 0.1], [0.28, 0.03], [0.5, 0.03], [0.62, 0.14], [0.7, 0.24], [0.86, 0.24], [0.9, 0.3], [1.02, 0.3]], W.cap);
      const o = A(s * (OUT + 1.25), z - 0.25); for (const [b0, b1, ww, dd] of [[0, 4.9, 2.1, 2.3], [4.9, 9.1, 1.35, 1.9]]) { const c = A(s * (OUT + 0.28 + ww / 2), z - 0.25); courses(k, c, a, ww, dd, Y0 + (b0 ? b0 : 0.7), b1, x + b0, 0.84); const T = box2(c, ww + 0.14, dd + 0.14, a), U = box2(A(s * (OUT + 0.3), z - 0.25), 0.2, dd + 0.14, a); k.slab(T, b1, 0.16, W.cap); k.slab(T, b1 + 0.16, 1.25, W.lime, U); } moulded(k, o, 2.5, 2.7, a, Y0, [[0, 0], [0.5, 0], [0.6, -0.08], [0.72, -0.2]], W.cap);
      for (const y of [4.6, 8.6]) bracket(k, A(x, FACE + 0.02), a, y, 1.12); k.box(A(s * (HALF + 0.02), z), 0.16, d + 0.1, Y0, SPRING - Y0, W.lime, a);
      for (const zz of [FACE - 0.36, BACK + 0.2]) { const c = A(s * (HALF - 0.12), zz); k.lathe(c, Y0, [[0.36, 0], [0.36, 0.3], [0.3, 0.36], [0.33, 0.44], [0.24, 0.54], [0.2, 0.62], [0.19, 4.6], [0.27, 4.68], [0.27, 4.84], [0.19, 4.92], [0.185, SPRING - Y0 - 1.0], [0.25, SPRING - Y0 - 0.92], [0.2, SPRING - Y0 - 0.86], [0.24, SPRING - Y0 - 0.6], [0.4, SPRING - Y0 - 0.22], [0.42, SPRING - Y0 - 0.02]], W.cap, { n: 14 }); }
    }
    // three rings of stone, one in front of the other
    voussoirs(k, p, a, SPRING, HALF + 0.92, OUT, BACK, FACE, W.lime, { n: 19, seed: 3 }); voussoirs(k, p, a, SPRING, HALF + 0.42, HALF + 0.93, BACK, FACE - 0.34, W.cap, { n: 17, seed: 5 }); voussoirs(k, p, a, SPRING, HALF, HALF + 0.43, BACK, FACE - 0.62, W.lime, { n: 15, seed: 8 });
    const arc = (r, z, cut, c) => k.sweep(A(0, z), a, SPRING, r, cut, c, { n: 30 }); arc(OUT + 0.24, FACE - 0.04, [[0, -0.16], [0, 0.18], [0.1, 0.24], [0.2, 0.24], [0.28, 0.12], [0.28, -0.16]], W.cap); arc(HALF + 1.0, FACE - 0.02, [[0, -0.1], [0, 0.1], [0.09, 0.15], [0.17, 0.08], [0.17, -0.1]], W.cap); arc(OUT + 0.06, BACK - 0.02, [[0, -0.12], [0, 0.1], [0.24, 0.1], [0.24, -0.12]], W.cap);
    // the apse: a round wall with two shelf bays and a doorway to nothing, then half a dome over it
    const m = 20, ell = (t, g, h) => { const u = PI * t; return F(-cos(u) * (HALF + 0.75 + g), h, BACK - sin(u) * (APSE + g)); }, door = 2.2, dz = 9, gap = (t) => abs(cos(PI * t)) * (HALF + 0.75) < door + 0.28, N = 40;
    const strips = (g, flip, c) => { for (let i = 0; i < N; i++) { const [t0, t1] = [i / N, (i + 1) / N], mid = (t0 + t1) / 2; const low = gap(mid) ? dz + sqrt(max(0, (door + 0.1) ** 2 - (cos(PI * mid) * (HALF + 0.75)) ** 2)) : Y0; k.sheet([0, 0.25, 0.5, 0.75, 1].map((v) => [t0, t1].map((t) => ell(t, g, low + (SPRING - low) * v))), c, { flip, uv: (e, j) => [(i + j) * 0.42, k.y + low + ((SPRING - low) * e) / 4], tone: (v) => (flip ? 0.62 + 0.24 * v : 0.94) }); } };
    strips(0, true, [W.lime[0], [0.34, 0.345, 0.35]]); strips(0.62, false, W.lime); const dome = (g, flip) => k.sheet(Array.from({ length: 11 }, (_, i) => { const v = (i / 10) * (PI / 2) * 0.99; return Array.from({ length: m + 1 }, (_, j) => { const u = (PI * j) / m, r = cos(v); return F(-cos(u) * (HALF + 0.75 + g) * r, SPRING + sin(v) * (HALF + 0.7 + g), BACK - sin(u) * (APSE + g) * r); }); }), W.lime, { flip: !flip, uv: (i, j) => [j * 0.8, i * 0.88], tone: (t) => (flip ? 0.38 - 0.14 * t : 0.95) }); dome(0, true); dome(0.62, false);
    for (const u of [0.2, 0.36, 0.64, 0.8]) { const P = Array.from({ length: 14 }, (_, i) => { const v = (i / 13) * (PI / 2) * 0.97, r = cos(v), t = PI * u; return F(-cos(t) * (HALF + 0.6) * r, SPRING + sin(v) * (HALF + 0.55), BACK - sin(t) * (APSE - 0.14) * r); }); k.tube([ell(u, -0.12, Y0), ell(u, -0.12, SPRING), ...P.slice(1)], 0.17, W.cap, { n: 7, tone: (t) => 0.95 - 0.3 * t }); }
    for (const g of [0.62]) k.tube(Array.from({ length: 25 }, (_, i) => ell(i / 24, g + 0.12, SPRING)), 0.24, W.cap, { n: 6 }); k.tube(Array.from({ length: 25 }, (_, i) => ell(i / 24, -0.1, SPRING)), 0.2, W.cap, { n: 6 });
    k.tube(Array.from({ length: 25 }, (_, i) => ell(i / 24, 0.86, Y0 + 0.5)).filter((_, i) => i < 9 || i > 15).slice(0, 9), 0.3, W.cap, { n: 6 }); k.tube(Array.from({ length: 9 }, (_, i) => ell((16 + i) / 24, 0.86, Y0 + 0.5)), 0.3, W.cap, { n: 6 });
    const zd = BACK - APSE; for (const s of sides) { const c = A(s * (door + 0.3), zd + 0.12); courses(k, c, a, 0.72, 1.15, Y0 + 0.8, dz - 0.4, s * 7, 0.8); moulded(k, c, 0.72, 1.15, a, Y0, [[0, 0.16], [0.5, 0.16], [0.62, 0.08], [0.8, 0]], W.cap); moulded(k, c, 0.72, 1.15, a, dz - 0.42, [[0, 0], [0.2, 0.12], [0.42, 0.14]], W.cap); } voussoirs(k, p, a, dz, door, door + 0.72, zd - 0.48, zd + 0.7, W.cap, { n: 11, seed: 12 });
    for (const s of sides) { const t = s < 0 ? 0.13 : 0.87, q = ell(t, -0.16, 0), n = [s * 0.9, 0.44], al = Math.atan2(n[0], n[1]); alcove(k, [q[0], q[2]], a + al, 2.05, 8.7, Y0 + 0.1); }
    for (const s of sides) for (const h of [3.0, 5.6, 8.2]) { const w = 3.1, c = A(s * 4.1, zd + 1.05); void w; k.bar(at(c, a - s * 0.62, -1.3), at(c, a - s * 0.62, 1.1), 0.05, h, 0.24, W.dark); } // iron bands on its back
    // the floor of the apse stands higher, on two steps behind the pool. The doorway in it opens on nothing at all
    const back = -2.25, plate = (g, y, h, c) => k.slab([...Array.from({ length: 19 }, (_, i) => { const t = 0.02 + (0.96 * i) / 18, q = ell(t, 0.1, 0); return [q[0], q[2]]; }).filter((q) => (q[0] - p[0]) * -sin(a) + (q[1] - p[1]) * cos(a) < back + g - 0.05), A(HALF + 0.55, back + g), A(-HALF - 0.55, back + g)], y, h, c); plate(0.42, Y0 - 0.02, 0.24, W.cap); plate(0, Y0, 0.62, W.cap); k.mould(A(-HALF - 0.4, back), A(HALF + 0.4, back), Y0 + 0.5, [[0, 0], [0.05, 0.02], [0.07, 0.06], [0.05, 0.12], [0, 0.122]], W.cap, { caps: false });
    { const P = [[-door - 0.05, Y0], [door + 0.05, Y0], ...Array.from({ length: 13 }, (_, i) => [(door + 0.05) * cos((i / 12) * PI), dz + (door + 0.05) * sin((i / 12) * PI)])].map(([x, y]) => F(x, y, zd - 0.42)); k.polygon(P, ['glow', [0.0016, 0.002, 0.0032]], 1); }
    streams(k, A(0, -0.55), 1.25, 12.6);
    // cloth: one great loop from the crown to the right shoulder, and a curtain drawn aside on either hand
    for (const s of sides) curtain(k, A(s * 4.0, FACE - 0.75), a, 1.9, SPRING + 2.6, SPRING + 2.45 - Y0, { tie: [0.52, 0.62, s], hem: 0.03, still: true, rings: false, sag: 0.1, seed: 3 + s, fine: 1.6, full: 1.5 });
    k.tube([F(-4.7, SPRING + 2.62, FACE - 0.8), F(4.7, SPRING + 2.62, FACE - 0.8)], 0.07, W.dull, { n: 8 }); swag(k, F(-4.3, SPRING + 2.7, FACE - 0.6), F(4.3, SPRING + 2.7, FACE - 0.6), 1.15, { depth: 1.5, out: 0.55, folds: 5 });
    for (const s of sides) { const c = A(s * 4.59, FACE - 0.72), y = Y0 + (SPRING + 2.6 - Y0) * 0.48; k.lathe(c, y - 0.1, [[0.3, 0], [0.36, 0.06], [0.36, 0.18], [0.3, 0.24]], W.lawn, { n: 14 }); bracket(k, A(s * 4.98, FACE - 0.72), a - s * E, y + 0.1, 0.5, W.dull); }
    // hairlines that ink has found
    const N3 = [-sin(a), 0, cos(a)], U3 = [cos(a), 0, sin(a)]; for (const [x, y, t, l] of [[6.3, 2.3, 1.3, 3.2], [-6.6, 6.2, -1.2, 3], [6.0, 9.4, -1.8, 2.2], [-5.8, 2.0, 1.9, 1.8]]) inkCrack(k, F(x, y, FACE + 0.02), U3, [0, 1, 0], N3, x * 3 + y, { l: l * 0.8, t, w: 0.009 });
    for (const [x, z, t] of [[5.4, 4.0, 0.4], [-5.8, 3.6, 2.6], [3.2, 4.65, 0.1], [8.2, 3.4, -0.6]]) inkCrack(k, F(x, STEP, z), U3, [-N3[0], 0, -N3[2]], [0, 1, 0], x + z, { l: 2.2, t, w: 0.011 });
  });
  shade(k, p, a, 22, 10, 1.3, 0.5); for (const s of sides) { shade(k, A(s * 6.3, 0.5), a, 3, 2.6, 0.7, 0.45, STEP + 0.014); }
  drift(k, A(8.6, 4.0), a + PI, 3.4, 2.4, 22, { y: STEP }); drift(k, A(-8.2, 2.6), a, 3, 1.8, 16, { y: STEP }); shards(k, A(-7.0, 4.2), 0, 1); pot(k, A(10.0, 3.9), a, { s: 1.1, kind: 0, y: STEP, broken: 0.72 }); pot(k, A(-9.7, 3.6), a, { s: 1.1, kind: 2, y: STEP }); strip(k, A(9.35, 0.95), a, 1.5, 9.3, 8.7, { roll: 0.32, out: 1.1 });
  void E; void sub; void INK; void min; void round;
}
