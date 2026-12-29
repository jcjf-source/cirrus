// The Tithe Door (stages/01_the_tithe_door.jpg): the bronze gate with its two screens, the two-storeyed arcade that leads up to it, and the
// walls of the side terraces, one with a deep door in it. The arches stand on round columns, so a bay is hollow below its springing.
import { PI, TAU, abs, cos, curve, hypot, max, min, mix, sin, unit } from '../propkit.mjs';
import { Lump, SQUARE, both, clamp, plate, pointed, sweep, times, voussoirs } from '../propkit2.mjs';
import { bond, grime, ivory, mould, slab, stack, warm } from '../props_lamps9.mjs';
import { BZ, D, baluster, shaft, spill } from '../props_halls1.mjs';

const { sqrt } = Math, bz = { ...BZ, c: 1.2 }, frame = { tile: 'iron', c: [2.3, 1.85, 1.4], T: 5 };
const o = { reach: 0.8, deep: 0.45, rays: 12, origin: 'base' }, seat = { part: 'wax', deep: 0, origin: 'base' };
const dirt = (g, y0 = 9, dy = 6) => grime(g, ([, y], n) => max(n[1] < -0.5 ? 0.35 : 0, y < 1 ? 0.2 : 0, 0.42 * clamp((y - y0) / dy)));

/* ---------- masonry ---------- */
// an arch of mouldings along a curve: a band, how far out it begins, how thick and how deep it is, with a roll on each of its edges
const band = (g, at, k, thick, Z, n = 18, roll = 0.07, both_ = true) => { const P = (o, z) => times(n + 1, (i) => { const [x, y, u, v] = at(i / n); return [x + u * o, y + v * o, z]; }); sweep(g, P(k + thick / 2, 0), SQUARE(thick, 2 * Z), { ...D, up: [0, 0, 1], cap: true, T: 2.4 }); if (roll) for (const f of both_ ? [1, -1] : [1]) g.tube(P(k + thick * 0.35, f * Z), roll, { n: 5, ...D, T: 2.4 }); };
// The wall over one pointed arch, from its springing up. Whatever carries it is built apart
function over(g, { W, Z, half, S, lean, top, ring = 0.52, n = 13, hood = true, h = 0.5, len = 0.88, x = 0 }) {
  g.at({ p: [x, 0, 0] }, () => {
    const A = pointed(half, S, lean), out = (k) => (t) => { const [a, b, u, v] = A(t); return [a + u * k, b + v * k, u, v]; }, d = half * lean, R = half + d + ring - 0.05;
    const spans = (y) => { const v = y - S, k = v < R ? max(0, sqrt(max(0, R * R - v * v)) - d) : 0; return (k > 0.02 ? [[-W / 2, -k], [k, W / 2]] : [[-W / 2, W / 2]]).filter(([a, b]) => b - a > 0.14); };
    for (const f of [1, -1]) bond(g, { y0: S, y1: top, h, len, tile: 'dressed', T: 6, wild: 0.006, bevel: 0.006, jog: 0.07, lo: 0.72, hi: 0.9, spans, at: (u, y) => [[u, y, f * Z], [0, 0, f]] });
    plate(g, [...times(15, (i) => A(i / 14).slice(0, 2)), [W / 2, S], [W / 2, top], [-W / 2, top], [-W / 2, S]], -Z + 0.05, Z - 0.05, { ...D, T: 5, bevel: 0, c: 0.5 });
    const N = hood && Z > 0.5 ? 16 : 10; band(g, A, 0, ring * 0.36, Z - 0.16, N, ring * 0.1); band(g, A, ring * 0.36, ring * 0.32, Z - 0.05, N, ring * 0.1); band(g, A, ring * 0.68, ring * 0.32, Z + 0.06, N, ring * 0.1); void n;
    if (hood && Z > 0.5) for (const z of [-0.29, 0.29]) g.tube(times(17, (k) => { const [a, b] = out(0.2)(k / 16); return [a, b, z]; }), 0.31, { n: 9, ...D, T: 5 });
    if (hood) for (const f of [1, -1]) sweep(g, times(17, (k) => { const [a, b] = out(ring + 0.05)(k / 16); return [a, b, f * (Z + 0.08)]; }), SQUARE(0.14, 0.18), { ...D, up: [0, 0, 1], cap: false, T: 2.4 });
  });
}
const cornice = (g, y, W, Z, steps, x = 0) => { for (const [e, h] of steps) { slab(g, [x, y + h / 2, 0], [W, h, 2 * (Z + e)], { bevel: min(0.045, h * 0.3), cuts: max(2, Math.round(W / 2.2)) }); y += h; } };
const CORNICE = [[0.08, 0.14], [0.2, 0.22], [0.12, 0.12], [0.34, 0.24]];
// a thin shaft, all in one piece
const reed = (g, [x, y, z], r, h, { n = 7, head = r * 3.2 } = {}) => g.at({ p: [x, y, z] }, () => { const b = h - head; g.lathe([[r * 1.6, 0], [r * 1.35, r * 0.7], [r, r * 1.5]], { n, ...D, T: 1.4 }); g.lathe([[r, r * 1.5], [r, b]], { n, ...D, T: 2.2 }); g.lathe([[r * 1.18, b], [r, b + head * 0.2], [r * 1.6, b + head * 0.72], [r * 1.5, b + head * 0.8]], { n, ...D, T: 1 }); slab(g, [0, h - head * 0.1, 0], [r * 3.5, head * 0.22, r * 3.5], { bevel: 0.02 }); });
// leaves that curl out under a capital
const leaves = (g, x, z, r, y, h, n = 8) => { for (const [o, k, up] of [[0, 1, 0], [0.5, 1.12, 0.45]]) times(n, (i) => { const a = ((i + o) / n) * TAU; g.at({ p: [x + Math.sin(a) * r * k, y + h * up, z + Math.cos(a) * r * k], r: [0, a, 0] }, () => sweep(g, [[0, 0, 0], [0, h * 0.35, r * 0.1], [0, h * 0.55, r * 0.32], [0, h * 0.5, r * 0.5]], SQUARE(r * 0.5, r * 0.14), { ...D, up: [0, 0, 1], cap: false, T: 1.2, c: 1.05 })); }); };
const plinth = (g, x, z, w, h) => { slab(g, [x, h * 0.3, z], [w * 1.12, h * 0.6, w * 1.12], { bevel: 0.05 }); slab(g, [x, h * 0.68, z], [w * 1.02, h * 0.2, w * 1.02]); slab(g, [x, h * 0.88, z], [w * 0.92, h * 0.26, w * 0.92]); };
function walls(make) {
  make('halls', 'hallTitheArch', (g) => {
    over(g, { W: 5.9, Z: 0.62, half: 1.93, S: 6.95, lean: 0.42, top: 10.72 }); cornice(g, 10.72, 5.9, 0.62, CORNICE);
    both((s) => { plinth(g, s * 2.4, 0, 1.5, 1.1); shaft(g, [s * 2.4, 1.0, 0], 0.42, 5.95, { n: 12, head: 1.15 }); slab(g, [s * 2.42, 6.87, 0], [0.98, 0.16, 1.14]); slab(g, [s * 2.42, 6.71, 0], [0.86, 0.16, 1.0]); leaves(g, s * 2.4, 0, 0.43, 5.95, 0.8); }); dirt(g);
  }, o);
  make('halls', 'hallTitheDoor', (g) => {
    const half = 1.62, S = 5.35, lean = 0.22, A = pointed(half, S, lean), W = 9.4, top = 10.72, big = half + 1.42, Rb = big * (1 + lean) - 0.06, db = big * lean;
    const spans = (y) => { const v = y - S, k = v < 0 ? big - 0.1 : v < Rb ? max(0, sqrt(Rb * Rb - v * v) - db) : 0; return k > 0.02 ? [[-W / 2, -k], [k, W / 2]] : [[-W / 2, W / 2]]; };
    for (const f of [1, -1]) bond(g, { y0: 0, y1: top, h: f > 0 ? 0.5 : 0.9, len: f > 0 ? 0.88 : 1.6, tile: 'dressed', T: 6, wild: 0.006, bevel: 0.006, jog: 0.07, lo: 0.72, hi: 0.9, spans: f > 0 ? spans : (y) => { const v = y - S, r = half * (1 + lean) + 0.1, k = v < 0 ? half : v < r ? max(0, sqrt(r * r - v * v) - half * lean) : 0; return k > 0.02 ? [[-W / 2, -k], [k, W / 2]] : [[-W / 2, W / 2]]; }, at: (x, y) => [[x, y, f * 0.62], [0, 0, f]] });
    plate(g, [[-W / 2, 0], [-half, 0], ...times(15, (i) => A(i / 14).slice(0, 2)), [half, 0], [W / 2, 0], [W / 2, top], [-W / 2, top]], -0.56, 0.3, { ...D, T: 5, bevel: 0, c: 0.55 });
    // four orders, each further out than the last, on shafts of their own
    times(4, (k) => { const r = half + k * 0.34, z = -0.02 + k * 0.23, B = pointed(r, S, lean); g.at({ p: [0, 0, z - 0.02] }, () => band(g, B, 0, 0.35, 0.22, 16, 0.08, false)); if (k) both((s) => reed(g, [s * (r + 0.02), 0.3, z], 0.15, S - 0.3, { n: 8, head: 0.85 })); });
    slab(g, [0, 9.06, 0.5], [0.5, 0.9, 0.5], { bevel: 0.06 }); for (const x of [-0.52, 0.52]) slab(g, [x, 8.98, 0.42], [0.54, 0.8, 0.5], { bevel: 0.04 });
    both((s) => { slab(g, [s * (half + 0.62), 0.16, 0.36], [1.5, 0.32, 0.9]); slab(g, [s * (half + 0.62), S + 0.02, 0.34], [1.62, 0.2, 1.0]); });
    // the carved half of it over the lintel
    plate(g, [[-half, S], ...times(15, (i) => A(i / 14).slice(0, 2)), [half, S]], -0.24, -0.06, { tile: 'wood', T: 1.8, bevel: 0, c: 2.4 }); g.box([0, S - 0.02, -0.1], [2 * half, 0.34, 0.4], { tile: 'wood', T: 1.8, bevel: 0.04, c: [0.42, 0.45, 0.5] }); g.box([0, S + 1.05, -0.03], [0.16, 2.1, 0.16], { tile: 'wood', T: 1.8, bevel: 0.03, c: [0.5, 0.52, 0.56] });
    both((s) => { plinth(g, s * 4.4, 0.62, 1.25, 0.9); shaft(g, [s * 4.4, 0.8, 0.62], 0.4, 9.9, { n: 12, head: 1.0 }); });
    cornice(g, top, W, 0.62, CORNICE); dirt(g); warm(g, (x, y, z) => clamp(1 - hypot(abs(x) - 3, y - 2.6) / 3.4) * (z > 0.4 ? 0.5 : 0));
  }, o);
  // one bay of the arcade beside the way to the gate: a tall arch, a gallery, two small ones over it
  make('halls', 'hallTitheNave', (g) => {
    const W = 7.2; over(g, { W, Z: 0.62, half: 2.62, S: 8.15, lean: 0.24, top: 12.2 }); cornice(g, 12.2, W, 0.62, [[0.1, 0.18], [0.26, 0.24], [0.14, 0.34], [0.36, 0.26], [0.46, 0.18]]);
    both((s) => { over(g, { x: s * 1.6, W: 3.2, Z: 0.42, half: 1.06, S: 16.75, lean: 0.36, top: 18.95, ring: 0.36, n: 9, h: 0.55 }); both((q) => reed(g, [s * 1.6 + s * q * 1.28, 13.4, 0], 0.19, 3.35, { n: 8, head: 0.8 })); });
    both((f) => reed(g, [0, 13.4, f * 0.3], 0.17, 3.35, { n: 8, head: 0.8 })); slab(g, [0, 16.72, 0], [1.1, 0.16, 1.1]); cornice(g, 18.95, W, 0.42, [[0.1, 0.16], [0.26, 0.3]]); dirt(g, 12, 8);
  }, o);
  // what stands between those bays: four shafts together, a square pier over them, and a cap above everything
  make('halls', 'hallTithePier', (g) => {
    slab(g, [0, 0.45, 0], [2.3, 0.9, 2.3], { bevel: 0.07 }); mould(g, [0, 0.9, 0], [1.96, 1.96], [[0.1, 0.16], [0, 0.2]]); g.lathe([[0.62, 1.1], [0.62, 8]], { n: 10, ...D, T: 2, c: 0.6 });
    both((s) => both((q) => shaft(g, [s * 0.47, 1.1, q * 0.47], 0.4, 7.0, { n: 10, head: 1.15 }))); slab(g, [0, 8.02, 0], [2.2, 0.26, 2.2]); both((s) => both((q) => leaves(g, s * 0.47, q * 0.47, 0.4, 7.1, 0.75, 6)));
    stack(g, [0, 0], [1.4, 1.5], 8.15, 12.2, { h: 0.48, len: 0.8, lo: 0.72, hi: 0.92, wild: 0.008, tile: 'dressed', T: 6 }); mould(g, [0, 12.2, 0], [1.4, 1.5], [[0.08, 0.18], [0.22, 0.24], [0.1, 0.34], [0.3, 0.26], [0.36, 0.18]]);
    stack(g, [0.05, 0], [0.84, 1.2], 13.4, 18.8, { h: 0.48, len: 0.7, lo: 0.72, hi: 0.92, wild: 0.008, tile: 'dressed', T: 6 }); mould(g, [0, 13.4, 0], [1, 1.24], [[0.1, 0.4], [0.04, 0.12]]); mould(g, [0, 18.8, 0], [1, 1.24], [[0.08, 0.16], [0.24, 0.2], [0.34, 0.26]]);
    // on its outer side the wall that met it has been torn away. Its last stones hang on
    const O = [[10.7, 0.7], [11.1, 1.36], [11.7, 1.5], [12.35, 1.8], [13.6, 1.75], [14.15, 1.36], [14.66, 0.93], [15.2, 0.85], [15.8, 0.46], [16.6, 0.5], [17.24, 0.8], [17.96, 0.93], [18.65, 1.0], [19.3, 1.1]], edge = (y) => { let i = 0; while (i < O.length - 2 && O[i + 1][0] < y) i++; const [a, p] = O[i], [b, q] = O[i + 1]; return p + (q - p) * clamp((y - a) / (b - a)); };
    for (let y = 10.7; y < 18.9;) { const h = g.R(0.42, 0.95), full = max(0.2, edge(y + h / 2) + g.R(-0.25, 0.62)); let x = 0; while (full - x > 0.12) { const w = min(full - x, g.R(0.45, 0.95)), last = full - x - w < 0.12, d = g.R(1.0, 1.7); g.at({ p: [-0.34 - x - w / 2, y + h / 2 + (last ? g.R(-0.05, 0.02) : 0), g.R(0.1, 0.42)], r: last ? [g.R(-0.12, 0.12), g.R(-0.34, 0.34), g.R(-0.2, 0.12)] : [0, g.R(-0.04, 0.04), 0] }, () => slab(g, [0, 0, 0], [w + 0.02, h + 0.01, d], { bevel: last ? g.R(0.13, 0.22) : 0.05, c: g.R(0.78, 1) })); x += w; } y += h; }
    // and the first stones of an arch, the same curve as those of the arcade
    both((f) => g.at({ r: [0, f > 0 ? PI / 2 : -PI / 2, 0], p: [0, 0, f * 3.6] }, () => { const A = pointed(2.62, 8.15, 0.24), W = (k, r) => (t) => { const [a, b, u, v] = A(1 - t * r); return [a + u * k, b + v * k, u, v]; }; voussoirs(g, W(0, 0.34), 4, 0.27, -0.46, 0.46, { ...D, bevel: 0.05, wild: 0.02, T: 2.4 }); voussoirs(g, W(0.27, 0.3), 4, 0.26, -0.64, 0.64, { ...D, bevel: 0.06, wild: 0.03, T: 2.4 }); for (const [r, w, h] of [[0.1, 0.5, 0.6], [0.17, 0.6, 0.6], [0.24, 0.6, 0.55]]) { const [a, b, u, v] = W(0.62, 1)(r); slab(g, [a + 0.12, b + 0.2, 0], [w, h, 1.1], { bevel: 0.07, c: 0.9 }); } }));
    dirt(g, 12, 8);
  }, o);
  // the great pier at the end of the screens, with what is left of the arch that went over the gate
  make('halls', 'hallTitheHead', (g) => {
    slab(g, [0, 0.4, 0], [2.3, 0.8, 2.2], { bevel: 0.07 }); mould(g, [0, 0.8, 0], [1.9, 1.8], [[0.1, 0.18], [0, 0.2]]); stack(g, [-0.2, 0], [1.3, 1.5], 1.1, 14.1, { h: 0.6, len: 1.0, lo: 0.72, hi: 0.92, tile: 'dressed', T: 6 });
    for (const [x, z, r] of [[0.66, 0.5, 0.2], [0.66, -0.5, 0.2], [0.72, 0, 0.26], [0.2, 0.84, 0.26], [0.2, -0.84, 0.26], [-0.5, 0.8, 0.18], [-0.5, -0.8, 0.18]]) reed(g, [x, 1.1, z], r, 13.0, { n: 8, head: 1.3 }); mould(g, [0, 14.0, 0], [1.7, 1.8], [[0.05, 0.16], [0.2, 0.22], [0.3, 0.16]]);
    const y0 = 14.5, R = 6.3, X = 0.75 + R, A = (t) => { const a = PI - 0.86 * t; return [X + cos(a) * R, y0 + sin(a) * R, cos(a), sin(a)]; }, B = (k) => (t) => { const [x, y, u, v] = A(t); return [x + u * k, y + v * k, u, v]; };
    band(g, A, 0, 0.3, 0.36, 12, 0.08); band(g, A, 0.3, 0.3, 0.48, 12, 0.08); band(g, A, 0.6, 0.28, 0.6, 12, 0.08); for (const f of [1, -1]) sweep(g, times(12, (i) => { const [x, y] = B(0.95)(i / 11.4); return [x, y, f * 0.66]; }), SQUARE(0.18, 0.2), { ...D, up: [0, 0, 1], T: 2.4 });
    const crest = (x) => 19.9 + 0.25 * sin(x * 7) - (x > -0.1 && x < 0.8 ? 0.55 : 0), edge = (y) => { let x = 9; for (let i = 0; i <= 24; i++) { const q = B(0.9)(i / 24); if (q[1] <= y) x = q[0]; } return min(x, 1.75); };
    for (const f of [1, -1]) bond(g, { y0, y1: 20.1, h: 0.48, len: 0.8, wild: 0.012, bevel: 0.008, tile: 'dressed', T: 6, lo: 0.72, hi: 0.92, at: (x, y) => [[x, y, f * 0.56], [0, 0, f]], spans: (y) => { const r = edge(y); let from = -0.9, to = r; while (to > from && crest(to) < y) to -= 0.1; return to - from > 0.2 ? [[from, to]] : []; } });
    bond(g, { y0, y1: 19.9, h: 0.6, len: 0.9, spans: () => [[-0.56, 0.56]], at: (z, y) => [[-0.9, y, z], [-1, 0, 0]] }); plate(g, [[-0.86, y0], [0.1, y0], ...times(8, (i) => { const q = B(0.8)(i / 7); return [q[0], q[1]]; }), [1.7, 19.6], [-0.86, 19.8]], -0.5, 0.5, { ...D, T: 4, bevel: 0, c: 0.55 });
    for (const [x, y, w, h] of [[-0.45, 20.05, 0.8, 0.5], [0.3, 19.7, 0.6, 0.4], [1.2, 20.0, 0.95, 0.5], [1.75, 20.35, 0.8, 0.44], [2.1, 19.95, 0.7, 0.5]]) g.at({ p: [x, y, 0], r: [g.R(-0.08, 0.08), g.R(-0.3, 0.3), g.R(-0.12, 0.12)] }, () => slab(g, [0, 0, 0], [w, h, 1.1], { bevel: 0.08, c: 0.95 })); dirt(g, 13, 7);
  }, o);
  // six steps up to the gate, between two balustrades with a great post at the foot of each
  make('halls', 'hallTitheSteps', (g) => {
    const N = 6, H = 1.6 / N, T = 3.2 / N, w = 3.95; times(N, (i) => { g.box([0, H * (i + 0.5) - 0.03, -T * (i + 0.5)], [2 * w, H - 0.06, T + 0.06], { ...D, cuts: 5 + (i % 2), bevel: 0.02, T: 2.4, skip: '-y-z', c: 0.72 }); g.box([0, H * (i + 1) - 0.045, -T * (i + 0.5) + 0.04], [2 * w, 0.09, T + 0.1], { ...D, cuts: 5 + ((i + 1) % 2), bevel: 0.03, T: 2.4, skip: '-y-z', c: g.R(0.92, 1.04) }); });
    both((s) => { const x = s * (w + 0.4); stack(g, [x, -1.7], [0.7, 3.0], 0, 0.4, { h: 0.4 }); g.at({ p: [x, 0, 0], r: [0, PI / 2, 0] }, () => plate(g, [[0.3, 0.2], [3.2, 0.2], [3.2, 1.95], [0.3, 0.5]], -0.3, 0.3, { ...D, T: 3 }));
      times(6, (i) => { const t = (i + 0.7) / 6.4; baluster(g, x, 0.42 + t * 1.6, -0.2 - t * 3, 0.72, 7, 1.15); }); sweep(g, [[x, 1.2, 0], [x, 2.86, -3.3]], SQUARE(0.5, 0.24), { ...D, up: [0, 1, 0], T: 2.4 });
      slab(g, [x, 0.18, 0.2], [1.06, 0.36, 1.06]); slab(g, [x, 0.95, 0.2], [0.78, 1.3, 0.78]); for (const [dx, dz, r] of [[0, 1, 0], [1, 0, 1], [-1, 0, 1]]) g.at({ p: [x + dx * 0.38, 0.95, 0.2 + dz * 0.38], r: [0, r ? PI / 2 : 0, 0] }, () => slab(g, [0, 0, 0], [0.46, 0.86, 0.1], { bevel: 0.03, c: 1.06 })); mould(g, [x, 1.56, 0.2], [0.78, 0.78], [[0.07, 0.09], [0.17, 0.14], [0.07, 0.1]]); });
  }, { ...o, reach: 0.4 });
}

/* ---------- bronze ---------- */
const bar = (g, P, r, n = 4) => g.tube(P, r, { n, ...bz });
const arch = (g, x, y0, S, half, r, lean = 0.5, z = 0, n = 9) => { const A = pointed(half, S, lean, x); bar(g, [[x - half, y0, z], ...times(n, (i) => [...A(i / (n - 1)).slice(0, 2), z]), [x + half, y0, z]], r); };
// a ring with four leaves in it
const foil = (g, x, y, R, r, a0 = 0, ringed = true) => { if (ringed) bar(g, times(15, (i) => { const a = (i / 14) * TAU; return [x + cos(a) * R, y + sin(a) * R, 0]; }), r); times(4, (k) => { const a = a0 + (k / 4) * TAU; bar(g, times(6, (i) => { const b = a - 1.78 + (i / 5) * 3.56; return [x + cos(a) * R * 0.46 + cos(b) * R * 0.44, y + sin(a) * R * 0.46 + sin(b) * R * 0.44, 0]; }), r * 0.8, 3); }); };
const pinnacle = (g, x, y, h, r) => g.at({ p: [x, y, 0] }, () => { g.lathe([[r, 0], [r, h * 0.26], [r * 1.35, h * 0.29], [r * 1.35, h * 0.34], [r * 0.85, h * 0.37], [r * 0.16, h * 0.9], [r * 0.5, h * 0.93], [0, h]], { n: 4, turn: PI / 4, ...bz }); times(h > 2 ? 4 : 0, (k) => { const q = r * (0.98 - k * 0.15), v = h * (0.42 + k * 0.09); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.lathe && g.at({ p: [a * q, v, b * q] }, () => g.lathe([[0, 0], [r * 0.34, h * 0.018], [0, h * 0.045]], { n: 4, ...bz })); }); });
const crest = (g, x, y, h, w) => { g.at({ p: [x, y, 0] }, () => g.lathe([[0.04, 0], [0.035, h * 0.42], [0.1, h * 0.5], [0.035, h * 0.6], [0.09, h * 0.76], [0, h]], { n: 5, ...bz })); both((s) => { bar(g, curve([[x, y + h * 0.05, 0], [x + s * w * 0.3, y + h * 0.42, 0], [x + s * w * 0.5, y + 0.02, 0]], 3), 0.034, 4); bar(g, curve([[x, y + h * 0.45, 0], [x + s * w * 0.2, y + h * 0.62, 0], [x + s * w * 0.24, y + h * 0.42, 0]], 2), 0.028, 4); }); };
function bronze(make) {
  const m = { reach: 0.3, deep: 0.35, rays: 12, origin: 'base' };
  // two lights on either side of the gate, on a low wall
  make('halls', 'hallTitheScreen', (g) => {
    slab(g, [0, 0.55, 0], [6.3, 1.1, 0.8], { cuts: 4 }); slab(g, [0, 1.18, 0], [6.4, 0.18, 1.1], { cuts: 3 });
    for (const x of [-3.08, 0, 3.08]) { g.box([x, 4.7, 0], [0.24, 7.0, 0.34], { ...bz, bevel: 0.05 }); pinnacle(g, x, 7.9, 2.5, 0.17); }
    both((s) => { const x = s * 1.54; for (const [k, r] of [[0, 0.085], [0.15, 0.06]]) arch(g, x, 1.25, 5.65, 1.18 + k, r, 0.42, 0, 11); foil(g, x, 6.55, 0.62, 0.075, 0); both((q) => { arch(g, x + q * 0.6, 1.25, 5.1, 0.56, 0.06, 0.6); foil(g, x + q * 0.6, 5.45, 0.33, 0.048, 0); bar(g, [[x + q * 0.6, 1.25, 0], [x + q * 0.6, 5.15, 0]], 0.055, 4); foil(g, x + q * 1.12, 7.18, 0.26, 0.055, PI / 4); }); bar(g, [[x, 1.25, 0], [x, 5.7, 0]], 0.08, 5); g.box([x, 1.36, 0], [2.9, 0.12, 0.2], { ...bz, bevel: 0.03 });
      times(3, (i) => crest(g, x + (i - 1) * 0.92, 7.86, 0.92, 0.92)); });
    for (const y of [7.52, 7.8]) g.box([0, y, 0], [6.2, 0.12, y < 7.6 ? 0.26 : 0.4], { ...bz, bevel: 0.03 }); g.box([0, 7.66, 0], [6.2, 0.2, 0.18], { ...bz, faces: { '+z': 'frieze', '-z': 'frieze' }, bevel: 0.01 }); for (const x of [-1.54, 1.54]) for (const q of [-0.6, 0.6]) for (const z of [-0.28, 0.28]) arch(g, x + q + z, 1.25, 4.85, 0.27, 0.035, 0.6, 0, 6);
  }, m);
  make('halls', 'hallTitheGate', (g) => {
    both((s) => {
      const x = s * 3.42; g.box([x, 0.55, 0], [1.24, 1.1, 1.24], { ...frame, bevel: 0.08 }); g.box([x, 1.18, 0], [1.04, 0.2, 1.04], { ...frame, bevel: 0.05 }); g.box([x, 4.7, 0], [0.66, 7.0, 0.66], { ...frame, bevel: 0.12 }); both((f) => { g.box([x, 2.6, f * 0.35], [0.42, 2.0, 0.08], { ...frame, bevel: 0.03 }); g.box([x, 5.6, f * 0.35], [0.42, 2.8, 0.08], { ...frame, bevel: 0.03 }); });
      for (const y of [4.0, 8.2]) g.box([x, y, 0], [1.0, 0.2, 1.0], { ...frame, bevel: 0.05 }); pinnacle(g, x, 8.2, 4.0, 0.42); both((q) => pinnacle(g, x + q * 0.4, 8.0, 1.7, 0.1));
    });
    for (const [k, r] of [[0, 0.1], [0.22, 0.14], [0.46, 0.1]]) arch(g, 0, 0.1, 6.15, 2.5 + k, r, 0.42, 0, 17);
    foil(g, 0, 8.3, 1.1, 0.1, 0); both((s) => { foil(g, s * 1.62, 8.05, 0.42, 0.07, 0); arch(g, s * 1.26, 0.1, 5.35, 1.22, 0.085, 0.5, 0, 11); foil(g, s * 1.26, 6.55, 0.58, 0.07, 0); both((q) => { const x = s * 1.26 + q * 0.62; both((z) => arch(g, x + z * 0.28, 0.1, 4.5, 0.27, 0.034, 0.6, 0, 6)); arch(g, x, 0.1, 4.75, 0.57, 0.058, 0.6); foil(g, x, 5.17, 0.32, 0.045, 0); both((z) => bar(g, [[x + z * 0.2, 1.9, 0.02], [x + z * 0.2, 4.85, 0.02]], 0.03, 4)); }); });
    // two leaves, shut: lattice at the foot, then a band of lilies, then bars
    g.box([0, 2.6, 0.03], [0.16, 5.0, 0.18], { ...bz, bevel: 0.03 }); for (const y of [0.16, 1.18, 1.95]) g.box([0, y, 0.02], [5.0, 0.12, 0.16], { ...bz, bevel: 0.02 });
    times(17, (i) => { const x = (i - 8) * 0.3; for (const s of [-1, 1]) bar(g, [[max(-2.45, min(2.45, x - s * 0.48)), 0.2, 0.02], [max(-2.45, min(2.45, x + s * 0.48)), 1.16, 0.02]], 0.036, 3); }); times(12, (i) => { const x = (i - 5.5) * 0.41; bar(g, times(7, (k) => { const a = (k / 6) * TAU; return [x + cos(a) * 0.15, 1.42 + sin(a) * 0.17, 0.02]; }), 0.026, 3); bar(g, curve([[x - 0.18, 1.9, 0.02], [x - 0.06, 1.66, 0.02], [x, 2.2, 0.02], [x + 0.06, 1.66, 0.02], [x + 0.18, 1.9, 0.02]], 1), 0.024, 3); });
    // the gable, its crockets and its cross
    const top = 12.0, X = 3.05, y0 = 8.15, dir = unit([X, -(top - y0), 0]); both((s) => { sweep(g, [[s * X, y0, 0], [0, top, 0]], SQUARE(0.34, 0.5), { ...bz, up: [0, 0, 1] }); sweep(g, [[s * (X - 0.4), y0 + 0.06, 0], [0, top - 0.55, 0]], SQUARE(0.12, 0.3), { ...bz, up: [0, 0, 1] });
      times(8, (i) => { const t = (i + 0.5) / 8.2, x = s * X * (1 - t), y = mix(y0, top, t); g.at({ p: [x + s * 0.2, y + 0.16, 0], r: [0, 0, -s * 0.9] }, () => g.lathe([[0.05, 0], [0.13, 0.12], [0.05, 0.2], [0.1, 0.28], [0, 0.4]], { n: 5, ...bz })); }); foil(g, s * 1.3, 9.45, 0.36, 0.055, PI / 4); }); foil(g, 0, 10.5, 0.62, 0.09, 0);
    g.at({ p: [0, top - 0.1, 0] }, () => { g.lathe([[0.2, 0], [0.24, 0.12], [0.1, 0.22], [0.1, 0.3]], { n: 6, ...bz }); g.lathe([[0.08, 0.3], [0.07, 0.7], [0.17, 0.78], [0.07, 0.86], [0.12, 1.1], [0.03, 1.45], [0, 1.6]], { n: 6, ...bz }); both((q) => sweep(g, times(9, (i) => { const a = i / 8 * 3.6; return [q * (0.06 + 0.3 * Math.sin(a * 0.62)), 0.78 + 0.34 * Math.sin(a * 0.75) - 0.1 * (i / 8), 0]; }), SQUARE(0.1, 0.14), { ...bz, up: [0, 0, 1] })); }); 
  }, m);
}
export const HALLS = [walls, bronze];
