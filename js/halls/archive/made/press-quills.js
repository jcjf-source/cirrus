// The correction well, from sheet 04 of The Warrant and its picture 02: two red quills as tall as a house, crossed over a cauldron of
// ink. Below they are the pens of the sheet (a slit brass nib, engraved collars, red lacquer), above they are feathers, barb by barb.
import { INK } from './materials.js';
import { pick, TAU, sub, unit, cross } from './bench.js';
import { KIT, inkwell, moulded } from './kit.js';
import { at, box2 } from '../craft.js';
import { rig, plate, gear, meshing, wheel, moving, chain, arc, mirrored, IRON, STEEL, RUSTY, BRASS, BRONZE, GILT, WET } from './press-parts.js';
import { broadsheet, inlay } from './press-court.js';
import { railing } from './press-machine.js';
import { candles, strewn, bundle, puddle, loose } from './press-dress.js';
import { mine } from './press-stuff.js';
const { sin, cos, max, min, PI, hypot } = Math, S2 = [-1, 1], LACQUER = ['lacquer', [0.33, 0.022, 0.026]], L = 16.33;

function quill(R, s) {
  const { k } = R, z0 = 0.5 + s * 0.42, U = unit([s * 8.19, 14.13, -1.15]), W0 = unit([s * 14.13, -8.19, 0]), N = unit(cross(U, W0)).map((v, i, A) => (A[2] < 0 ? -v : v)), W = unit(cross(U, N)).map((v, i, A) => (A[0] * s < 0 ? -v : v));
  // l along the quill, w to its outer side, n towards us; the shaft has a slight bow, more of it near the top
  const bow = (l) => 0.0052 * max(0, l - 5) ** 2, P = (l, w, n = 0) => { const e = w + bow(l) * 1.0; return [0, 1, 2].map((i) => [s * -2.34, 2.7, z0][i] + U[i] * l + W[i] * e + N[i] * n); }, V = (l, w, n) => R.V(...P(l, w, n));
  const turned = (l0, l1, rows, c, n = 22) => { const a = V(l0, 0), b = V(l1, 0); k.spindle(a, b, rows, c, { n }); };
  // the nib: a sheet of brass rolled round the pen, drawn to a point, slit up to a round hole
  const half = (l) => (l < 1.5 ? 0.02 + 0.4 * (l / 1.5) ** 0.8 : l < 1.9 ? 0.42 + 0.1 * sin(((l - 1.5) / 0.4) * PI * 0.5) : 0.52 - 0.14 * min(1, (l - 1.9) / 0.6)), gap = (l) => (l < 1.45 ? 0.012 + 0.004 * l : l < 1.75 ? 0.02 + 0.085 * sin(((l - 1.45) / 0.3) * PI) : 0.0), rows = Array.from({ length: 27 }, (_, i) => (i / 26) * 2.75);
  for (const e of S2) for (const f of [false, true]) for (const [mat, d, top] of [[BRASS, 0, 99], [WET, 0.012, 1]]) { const RR = rows.filter((l) => l < 1.05 * top + 0.01); k.sheet(RR.map((l) => Array.from({ length: 8 }, (_, j) => { const t = j / 7, h = half(l), g = gap(l), w = e * (g + (h - g) * sin((t * PI) / 2) ** 1), n = 0.36 * (h / 0.5) * cos((t * PI) / 2) * min(1, 0.25 + l / 2) + (f ? -0.02 - d : d), q = top < 2 ? min(l, 1.05 * (0.62 + 0.25 * sin(j * 1.7 + e) + 0.13 * sin(j * 3.1))) : l; return V(q, w, n); })), mat, { flip: (e > 0) !== f !== s > 0, tone: () => 1.05 }); }
  turned(2.45, 3.0, [[0.3, 0], [0.4, 0.05], [0.47, 0.25], [0.47, 0.45], [0.36, 0.55], [0.36, 0.8], [0.44, 0.86], [0.44, 1]], BRASS);
  turned(3.0, 4.35, [[0.44, 0], [0.4, 0.04], [0.405, 0.5], [0.4, 0.92], [0.5, 0.95], [0.5, 0.985], [0.42, 1]], BRONZE); for (let i = 0; i < 14; i++) { const t = (i / 14) * TAU, c = Array.from({ length: 9 }, (_, j) => { const u = j / 8, a = t + 0.5 * sin(u * TAU); return V(3.1 + u * 1.1, 0.415 * cos(a), 0.415 * sin(a)); }); k.tube(c, 0.017, GILT, { n: 4, cap: false }); }
  turned(4.35, 7.5, [[0.44, 0], [0.44, 0.03], [0.375, 0.04], [0.36, 0.5], [0.33, 0.97], [0.33, 1]], LACQUER, 24); for (const l of [4.62, 4.8, 6.55, 6.72]) turned(l, l + 0.09, [[0.3, 0], [0.4, 0.1], [0.42, 0.5], [0.4, 0.9], [0.3, 1]], BRASS);
  for (const e of [0, PI]) { const c = Array.from({ length: 40 }, (_, j) => { const u = j / 39, a = PI / 2 + e + 1.5 * sin(u * TAU * 1.5); return V(4.95 + u * 1.5, 0.375 * cos(a), 0.375 * sin(a)); }); k.tube(c, 0.022, GILT, { n: 4 }); }
  turned(7.4, 8.05, [[0.32, 0], [0.42, 0.06], [0.44, 0.2], [0.36, 0.3], [0.34, 0.6], [0.41, 0.7], [0.41, 0.88], [0.26, 1]], BRASS);
  // the bare quill, horn at the bottom, and the shaft that thins to nothing
  const shaftR = (l) => 0.255 * max(0.05, 1 - (l - 7.9) / 9.2) ** 0.85; k.tube(Array.from({ length: 27 }, (_, i) => V(7.9 + (i / 26) * 8.6, 0, 0)), (t) => shaftR(7.9 + t * 8.6), ['paper', [0.62, 0.42, 0.3]], { n: 9, wide: 1.15 });
  // Barbs. Each is a strip that leaves the shaft at a slant and curls to the tip. Where a few have parted, the gap runs in to the shaft
  const n = 150, from = 8.55, to = 16.25, red = [0.3, 0.016, 0.02], deep = [0.105, 0.007, 0.011], pale = [0.66, 0.53, 0.43];
  for (const e of S2) { const parts = (e * s > 0 ? [0.17, 0.4, 0.58, 0.83] : [0.26, 0.47, 0.72]).map((v, i) => v + 0.09 * (pick(i, e, s) - 0.5)); for (let i = 0; i < n; i++) {
    const u = i / (n - 1), l = from + (to - from) * u, r = (j) => pick(i, e, s, j), g = parts.findLastIndex((v) => v <= u), from0 = g < 0 ? 0 : parts[g], to0 = parts[g + 1] ?? 1, w0 = (u - from0) / (to0 - from0), lean = (0.17 * w0 ** 5 - 0.1 * (1 - w0) ** 4) * (0.3 + 1.1 * pick(g, e, s, 9));
    const swell = max(0, sin(PI * min(1, 0.08 + 0.92 * u ** 0.72))) ** 0.55, down = max(0, 1 - u / 0.13), reach = (e > 0 ? 1.72 : 1.28) * swell * (0.93 + 0.1 * r(4)) * (1 - 0.05 * max(0, 1 - w0 * 7)) * (1 - 0.35 * down) + 0.16, a0 = 0.95 - 0.35 * u + lean * 0.8 + down * 0.35 * (r(5) - 0.2), m = 7, wd = ((to - from) / n) * 1.9 * (down > 0 ? 0.7 : 1), cl = (t) => l + reach * (cos(a0) * t + (0.34 + 0.2 * u) * t * t), cw = (t) => e * (shaftR(l) * 0.8 + reach * sin(a0) * t * (1 - 0.13 * t * t)), lift = (t) => (e > 0 ? 1 : -1) * 0 + 0.2 * sin(t * 1.7) * swell - 0.26 * t * t + 0.025 * (i % 3) + down * 0.3 * sin(i * 2.1) * t + 0.12 * lean * t;
    const mix = min(1, max(0, (u - 0.08 + 0.12 * (r(6) - 0.5)) / 0.42)), dk = min(1, max(0, (u - 0.5) / 0.45)) * 0.85 + 0.16 * r(7), ink = red.map((v, c) => { const q = pale[c] + (v - pale[c]) * mix ** 0.8; return q + (deep[c] - q) * dk * mix; });
    k.sheet(Array.from({ length: m + 1 }, (_, j) => { const t = j / m, q = wd * (0.62 + 0.5 * sin(PI * min(1, t * 1.05))) * 0.5; return [-1, 1].map((h) => V(cl(t) + h * q * sin(a0), cw(t) - h * q * cos(a0) * e, lift(t))); }), ['feather', ink], { flip: e > 0, uv: (j, h) => [j / m, h], tone: (j) => 0.86 + 0.3 * r(8) + 0.12 * (j / m) });
  } }
  // ink that climbs the nib and falls from it
  const tip = P(0.08, 0); for (const [d, l] of [[0.05, 0.35], [-0.09, 0.2]]) R.tube([P(0.5, d, 0.12), P(0.3, d, 0.12), [P(0.3, d, 0.12)[0], P(0.3, d, 0.12)[1] - l, P(0.3, d, 0.12)[2]]], (t) => 0.028 + 0.022 * t, WET, { n: 5 });
  return tip;
}
export function crossedQuills(k) {
  mine(k); const p = [148, -62], a = PI / 2, R = rig(k, p, a), q = (x, z) => R.q(x, z), S = ['stone', INK.stone], A = ['ashlar', INK.ashlar]; KIT.foot(k, p, 8, 16);
  k.hero('correction-well', -a, () => {
    k.slab(box2(p, 16, 8, a), 0, 0.3, S, box2(p, 15.86, 7.86, a)); k.slab(box2(p, 15.6, 7.6, a), 0.3, 0.28, A, box2(p, 15.5, 7.5, a)); for (let i = 0; i < 10; i++) for (let j = 0; j < 5; j++) { const x = -6.9 + i * 1.535, z = -3 + j * 1.5; if (hypot(x, z) > 3.2) R.box(x, z, 1.5, 1.46, 0.56, 0.04 + 0.016 * pick(i, j), ['stone', INK.stone.map((v) => v * (0.88 + 0.26 * pick(i, j, 2)))]); }
    // the cauldron
    R.lathe(0, 0, 0.58, [[3.0, 0], [3.1, 0.06], [3.0, 0.2], [2.72, 0.32], [3.05, 0.62], [3.3, 1.1], [3.36, 1.6], [3.28, 1.85], [3.4, 1.95]], IRON, { n: 56 }); R.lathe(0, 0, 2.5, [[3.36, 0], [3.56, 0.02], [3.6, 0.1], [3.5, 0.18], [3.58, 0.3], [3.72, 0.38], [3.74, 0.52], [3.62, 0.6], [3.3, 0.6], [3.2, 0.52], [3.16, 0.1], [3.12, -0.4]], BRASS, { n: 64 }); R.lathe(0, 0, 2.62, [[3.17, 0], [2.4, 0.004], [1.2, 0.0], [0, 0.004]], WET, { n: 40 }); for (let i = 0; i < 20; i++) { const t = (i / 20) * TAU; R.rivet([3.47 * cos(t), 3.1, 3.47 * sin(t)], [0, 1, 0], 0.075, BRONZE); } for (const y of [1.0, 2.1]) R.lathe(0, 0, 0.58 + y - 0.1, [[3.2, 0], [3.42, 0.02], [3.42, 0.14], [3.2, 0.16]], RUSTY, { n: 48 });
    for (let i = 0; i < 12; i++) { const t = ((i + 0.5) / 12) * TAU, c = cos(t), d = sin(t); R.bar([3.34 * c, 0.7, 3.34 * d], [3.45 * c, 2.45, 3.45 * d], 0.22, 0.14, RUSTY); for (const y of [1.18, 1.9]) R.rivet([3.5 * c, y, 3.5 * d], [c, 0, d], 0.07); } for (const t of [0.25, 0.75].flatMap((v) => [v, v]).map((v, i) => (v + (i % 2 ? 0.5 : 0) - 0.12) * PI)) { const c = cos(t), d = sin(t); R.tube(arc(0, 0, 0.42, -200, 20, 10).map(([x, y]) => [3.62 * c - x * d, 1.75 + y, 3.62 * d + x * c]), 0.075, BRONZE, { n: 7 }); }
    for (let i = 0; i < 15; i++) { const t = pick(i, 1) * TAU, l = 0.5 + 1.5 * pick(i, 2), c = cos(t), d = sin(t); R.tube([[3.5 * c, 3.115, 3.5 * d], [3.77 * c, 3.02, 3.77 * d], [3.62 * c, 2.7, 3.62 * d], [3.6 * c, 2.7 - l * 0.5, 3.6 * d], [3.57 * c, 2.6 - l, 3.57 * d]], (u) => 0.05 + 0.035 * sin(u * PI * 0.9), WET, { n: 6 }); } puddle(k, q(1.6, 3.45), 0.0001, 1);
    for (const s of S2) quill(R, s);
    // the frame behind: riveted posts, a beam on brackets, sheaves, the weights that hold the pens up
    const Z = -2.5; for (const s of S2) { const x = 2.62 * s, X = 7.2 * s; for (const [xx, w] of [[X, 0.62]]) { R.box(xx, Z, w, 0.6, 0.58, 13.0, IRON); for (const f of S2) { R.box(xx + f * w * 0.5, Z, 0.09, 0.78, 0.9, 12.5, IRON); for (let i = 0; i < 13; i++) R.rivet([xx + f * w * 0.36, 1.5 + i * 0.92, Z + 0.3], [0, 0, 1], 0.055); } moulded(k, q(xx, Z), 1.1, 1.1, a, 0.58, [[0, 0.16], [0.4, 0.16], [0.5, 0.05], [0.8, 0.05], [0.9, 0]], BRONZE); moulded(k, q(xx, Z), 0.7, 0.7, a, 13.1, [[0, 0], [0.12, 0.14], [0.5, 0.14], [0.62, 0.02]], BRONZE); for (const f of [-1, 1]) R.bar([xx, 3.0, Z], [xx, 0.7, Z + f * 1.2], 0.2, 0.2, IRON); }
      plate(k, R.front(Z), [[X - s * 0.3, 11.7], [X - s * 0.3, 13.2], [X - s * 1.7, 13.2], [X - s * 1.45, 12.9], [X - s * 0.9, 12.6]].map(([u, v]) => [u, v]), [], 0.26, IRON, { bevel: 0.04 }); wheel(k, R.side(x * 1.55, Z - 0.1, 14.1), { r: 0.6, w: 0.26, c: STEEL, spokes: 5 }); chain(R, [x * 1.55, 14.55, Z + 0.3], P0(s), { sag: 0.35, s: 0.34 }); R.box(x * 1.55, Z - 0.75, 0.95, 0.6, 7.2, 1.7, IRON); for (const y of [7.4, 8.5]) R.box(x * 1.55, Z - 0.75, 1.05, 0.7, y, 0.14, BRONZE); chain(R, [x * 1.55, 14.1, Z - 0.72], [x * 1.55, 8.9, Z - 0.75], { s: 0.34 }); broadsheet(R, 5.35 * s, Z + 0.75, 13.55, 12.95, 3.3, 7.0, 'struck', 0.5); R.box(5.35 * s, Z + 0.4, 0.16, 0.9, 13.45, 0.18, IRON); }
    R.box(0, Z, 15.6, 0.5, 13.3, 0.62, IRON); for (const y of [13.24, 13.86]) R.box(0, Z, 15.7, 0.74, y, 0.1, BRONZE); for (let i = 0; i < 15; i++) R.rivet([-7 + i, 13.6, Z + 0.25], [0, 0, 1], 0.07);
    // the wheels of the frame turn as slowly as a clock
    const g = [{ x: -1.35, y: 9.0, r: 2.4, n: 40 }, { r: 1.5, n: 25 }], phi = 0.42; g[1].x = g[0].x + 3.9 * cos(phi); g[1].y = g[0].y + 3.9 * sin(phi); g[1].turn = meshing(phi, 40, 0, 25); for (const [i, w] of g.entries()) { moving(R, [w.x, w.y, Z], [0, 0, 1], { angle: (t) => (i ? -0.13 * 1.6 : 0.13) * t }, () => gear(k, R.front(Z, w.x, w.y), { r: w.r, n: w.n, w: 0.34, turn: w.turn ?? 0, c: i ? RUSTY : BRONZE, spokes: 6 - i, boss: BRASS })); R.pin([w.x, w.y, Z - 0.6], [w.x, w.y, Z + 0.4], 0.16, STEEL); } R.box(0, Z - 0.5, 14.2, 0.3, 8.85, 0.34, IRON); R.box(g[1].x, Z - 0.5, 0.3, 0.26, 8.9, 4.4, IRON);
    // each nib lets a drop go, one after the other
    for (const s of S2) moving(R, [s * -2.34, 2.7, 0.5 + s * 0.42], [0, 1, 0], { shift: (t) => { const u = ((t * 0.35 + (s > 0 ? 0.5 : 0)) % 1 + 1) % 1; return u < 0.72 ? 0.22 : 0.22 - 4 * (u - 0.72) ** 2; } }, () => R.lathe(s * -2.34, 0.5 + s * 0.42, 2.75, [[0, 0], [0.05, 0.03], [0.055, 0.07], [0.02, 0.15], [0, 0.19]], WET, { n: 8 }));
    for (const s of S2) { railing(R, [7.7 * s, -3.6], [7.7 * s, 3.5], 0.6, 0.95); candles(k, q(6.6 * s, 3.0), 0); }
    dressing(k, R);
  });
}
const P0 = (s) => [s * 3.85, 13.3, -0.45]; // where the chain takes hold of a pen
function dressing(k, R) {
  for (const [x, y, z, w] of [[-5.2, 4.2, 4.2, 1.1], [5.2, 4.2, 4.2, 1.1], [0, 9.5, 5, 1.0]]) k.c.w.lamps?.push([...R.V(x, y, z), w, k.y, 0xffc08a, 11]);
  const y = 0.6, was = k.y; k.y += y; for (const [x, z, n] of [[-6.2, 2.7, 5], [5.9, 2.9, 5], [-4.6, 3.3, 3], [6.9, -0.4, 4]]) candles(k, R.q(x, z), n, 1.05); bundle(k, R.q(-6.4, 0.6), R.a + 0.2, 1.3, 1.0, 0, 1.1); bundle(k, R.q(-6.3, 0.55), R.a - 0.1, 1.1, 0.9, 1.1, 0.5); bundle(k, R.q(6.2, 1.4), R.a - 0.3, 1.2, 0.9, 0, 0.7); bundle(k, R.q(-6.4, -1.0), R.a, 1.2, 1.0, 0, 0.6); strewn(k, R.q(-5.3, 2.0), 1.5, 9, { seed: 4 }); strewn(k, R.q(5.4, 2.2), 1.4, 9, { seed: 9 }); puddle(k, R.q(3.9, 2.9), 0.7, 3); puddle(k, R.q(-3.7, 3.1), 0.5, 6); inkwell(k, R.q(5.0, 3.3), 0, 1, 2.2); loose(k, R.q(0.6, 3.75), 1, 0, 0.8); k.y = was; void at; void mirrored; void inlay; void sub;
}
