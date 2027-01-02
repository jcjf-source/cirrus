// What stands in the Vigil: the bronze lanterns of the fight, the dish of carried fire, chandeliers, tombs under a crust of wax, and what the
// pilgrims left. Drawn after the sheet of props (painting 4). A place is x, z on the plan and y, the floor, all of them in the world.
import { T, TAU } from '../../gfx.js';
import { bars } from '../gothic.js';
import { cut, turned } from '../stone.js';
import { crown, links } from '../wax.js';
import { saint } from '../saint.js';
import { brass, bronze, flax, iron, ivory, steel, tar, woods } from '../waxworks/forge.js';
import { blaze } from '../waxworks/molten.js';
import { cluster, drip, glow, mound, shelfOf, taper } from './candles.js';
import { SIDES, masonry, tabernacle } from './masonry.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round, sqrt } = Math, H = PI / 2;
// oak that has stood in the damp for a hundred years
const oak = [0.17, 0.122, 0.088], pine = [0.25, 0.188, 0.135];
const gold = [0.6, 0.36, 0.13], sunk = [0.95, 0.56, 0.25], worn = [0.72, 0.45, 0.22], rubbed = [0.42, 0.28, 0.15], old = [0.2, 0.15, 0.105], linen = [0.5, 0.44, 0.36], dull = [0.3, 0.25, 0.28], red = [0.29, 0.036, 0.028], page = [0.6, 0.52, 0.4], dyed = [0.2, 0.028, 0.024];
for (const cloth of [oak, pine, linen, dull, red, page, dyed]) woods.add(cloth); // cloth and paper are as dull as wood

const block = (q, x, y, z, w, h, d, yaw, tone, more) => q.S.block(x, y + h / 2, z, w, h, d, yaw, tone, { b: 0.035, ...more });
const place = (x, z, yaw) => (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v];

/* ---------- bronze ---------- */
// Six sides of pierced bronze under a steep roof, on a stem that rises from a carved block. Unlit, it is cold, and its wax has run and set
export function lantern(q, x, z, y, { lit = true, h = 4.2, gilt = false, yaw = 0 } = {}) {
  const { S, M, c } = q, k = h / 4.2, m = gilt ? gold : bronze, hi = gilt ? brass : lit ? brass : rubbed, F = M.child([x, y, z], yaw), n = 6, a0 = PI / 6;
  const P = 1.08 * k; for (const [Y, H0, W, t] of [[0, 0.2, 1.42, 0.52], [0.2, 0.1, 1.24, 0.66], [0.3, 0.52, 1, 0.58], [0.82, 0.1, 1.16, 0.7], [0.92, 0.16, 1.3, 0.76]]) block(q, x, y + Y * k, z, P * W, H0 * k, P * W, yaw, t);
  for (let i = 0; i < 4; i++) { const a = yaw + i * H, f = place(x, z, a); for (const u of [-0.26, 0.26]) { const [p, l] = f(u * k, P * 0.5); block(q, p, y + 0.36 * k, l, 0.38 * k, 0.4 * k, 0.05, a, 0.42); for (const s of SIDES) { const [e, g] = f((u + s * 0.17) * k, P * 0.52); block(q, e, y + 0.36 * k, g, 0.05 * k, 0.42 * k, 0.05, a, 0.78); } } }
  F.lathe([0, 1.08 * k, 0], [[0, 0], [0.4, 0], [0.42, 0.06], [0.24, 0.13], [0.15, 0.24], [0.21, 0.33], [0.12, 0.42], [0.1, 0.56], [0.19, 0.66], [0.32, 0.72], [0.52, 0.82], [0.54, 0.88], [0, 0.88]].map(([r, v]) => [r * k, v * k]), m, 12);
  const low = 1.96 * k, top = 3.12 * k, R0 = 0.42 * k, R1 = 0.5 * k, on = (i, r, Y) => { const a = a0 + (i / n) * TAU; return [sin(a) * r, Y, cos(a) * r]; };
  for (let i = 0; i < n; i++) {
    F.rod(on(i, R0, low), on(i, R1, top), 0.042 * k, hi, 6); F.rod(on(i, R1 * 1.06, top), on(i, 0.1 * k, top + 0.78 * k), 0.036 * k, hi, 5); F.rod(on(i, R1 * 1.1, top), on(i, R1 * 1.14, top + 0.34 * k), 0.05 * k, m, 5, 0.008 * k);
    for (const [r, Y] of [[R0, low], [R0 + 0.035 * k, low + 0.4 * k], [R1, top]]) F.rod(on(i, r, Y), on(i + 1, r, Y), 0.032 * k, hi, 5);
    // a mullion and a pointed head in each side
    const mid = (r, Y) => on(i, r, Y).map((v, j) => (v + on(i + 1, r, Y)[j]) / 2); F.rod(mid(R0, low), mid(R1, top - 0.3 * k), 0.018 * k, m, 4); for (const j of [i, i + 1]) F.rod(on(j, R1 * 0.97, top - 0.36 * k), mid(R1, top - 0.04 * k), 0.022 * k, hi, 4);
  }
  F.put(new T.ConeGeometry(R1 * 1.2, 0.78 * k, 6, 1, true).rotateY(a0), [0, top + 0.4 * k, 0], lit ? m : old);
  F.lathe([0, top + 0.7 * k, 0], [[0.16, 0], [0.18, 0.05], [0.07, 0.1], [0.05, 0.2], [0.12, 0.28], [0.04, 0.36], [0, 0.56]].map(([r, v]) => [r * k, v * k]), hi, 8);
  const plate = y + low; if (lit) {
    S.add(new T.CylinderGeometry(0.4 * k, 0.34 * k, 0.86 * k, 6, 1, true).rotateY(a0), [x, y + 2.42 * k, z], { r: [0, yaw, 0], tone: gilt ? [1.5, 0.82, 0.24] : [1.32, 0.62, 0.17], glow: true, jit: 0 });
    for (let i = 0; i < 3; i++) taper(q, x + cos(i * 2.1) * 0.15 * k, plate, z + sin(i * 2.1) * 0.15 * k, 0.09 * k, (0.5 + 0.13 * i) * k, { size: 1.3 }); c.w.halos.push([x, y + 2.5 * k, z, 3.6 * k, 0xffb04e]); glow(q, x, y + 2.5 * k, z, 3, 6.4);
  } else { mound(q, x, plate, z, 0.62 * k, 0.62 * k, 0.12 * k, { heat: 0.08 }); for (let i = 0; i < 3; i++) taper(q, x + cos(i * 2.1) * 0.14 * k, plate, z + sin(i * 2.1) * 0.14 * k, 0.08 * k, (0.16 + 0.1 * i) * k, { lit: false }); }
  for (let i = 0; i < 4; i++) if (q.X.R() < (lit ? 0.8 : 0.6)) { const a = yaw + i * H; drip(q, x + sin(a) * P * 0.65, y + 1.08 * k, z + cos(a) * P * 0.65, [sin(a), cos(a)], P * 1.15, { drop: 0.95 * k, near: true, warm: lit ? 0.17 : 0.06, out: 0.05 }); if (lit) taper(q, x + sin(a + 0.6) * P * 0.6, y + 1.08 * k, z + cos(a + 0.6) * P * 0.6, 0.06, q.X.R(0.16, 0.4)); }
}
// a branched light on the rails, as tall as a man
export function standard(q, x, z, y, lit = true, yaw = 0) {
  q.c.solid(x, z, 0.42, 0.42, yaw, { y, h: 2 }); const { M, c } = q, F = M.child([x, y, z], yaw); F.lathe([0, 0, 0], [[0, 0], [0.36, 0], [0.38, 0.08], [0.2, 0.17], [0.09, 0.3], [0.13, 0.44], [0.06, 0.56], [0.055, 1.5], [0.12, 1.6], [0.05, 1.72], [0.05, 2.1], [0.2, 2.2], [0, 2.22]], bronze, 10);
  F.ring([0, 1.62, 0], 0.42, 0.028, brass, [H, 0, 0], 18, 5);
  for (let i = 0; i < 4; i++) { const a = i * H + 0.5, p = [sin(a) * 0.42, 1.62, cos(a) * 0.42]; F.rod([0, 1.3, 0], p, 0.024, bronze, 5); F.rod(p, [p[0], 1.76, p[2]], 0.05, brass, 7, 0.1); taper(q, ...F.world([p[0], 1.76, p[2]]), 0.06, q.X.R(0.22, 0.46), { lit }); }
  taper(q, ...F.world([0, 2.22, 0]), 0.09, 0.5, { lit, halo: lit }); mound(q, x, y, z, 0.9, 0.8, 0.1, { heat: lit ? 0.2 : 0.07 }); if (lit) glow(q, x, y + 2.3, z, 1.1, 4.8, 2.3); void c;
}
// a dish that fire is carried from: two metres of bronze on an eight-sided plinth
export function dish(q, x, z, y) {
  const { S, M, c } = q; for (const [Y, h, r, t] of [[0, 0.16, 1.02, 0.5], [0.16, 0.34, 0.84, 0.58], [0.5, 0.12, 0.96, 0.72]]) S.add(new T.CylinderGeometry(r, r * 1.03, h, 8).rotateY(PI / 8), [x, y + Y + h / 2, z], { tone: t }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, f = place(x, z, a), [p, l] = f(0, 0.8); block(q, p, y + 0.2, l, 0.34, 0.26, 0.05, a, 0.42); }
  const F = M.child([x, y + 0.62, z], 0); F.lathe([0, 0, 0], [[0, 0], [0.4, 0], [0.3, 0.09], [0.24, 0.18], [0.5, 0.28], [0.82, 0.44], [0.98, 0.62], [1.04, 0.66], [1.0, 0.7], [0.92, 0.66], [0.7, 0.48], [0, 0.42]], bronze, 32); for (const [r, h] of [[0.86, 0.47], [1.02, 0.67]]) F.ring([0, h, 0], r, 0.03, brass, [H, 0, 0], 32, 6);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; F.rod([sin(a) * 0.52, 0.29, cos(a) * 0.52], [sin(a) * 0.97, 0.6, cos(a) * 0.97], 0.028, rubbed, 5); }
  blaze(c, x, y + 1.14, z, 0.52); for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4; cluster(q, x + sin(a) * 1.36, y, z + cos(a) * 1.36, { r: 0.26, n: 4, k: 0.5, light: 0 }); }
}
// a ring of candles on chains
export function chandelier(q, x, z, y, d, top) {
  const { S, X, M, c } = q, R = (d / 2) * 0.86, k = 0.6 + d * 0.1, cap = min(top - 0.5, y + d * 0.5 + 0.7), n = max(6, round(d * 2.7)); crown(c, S, X, [x, y, z], R, cap, top, { k, at: Array.from({ length: n }, (_, i) => (i / n) * TAU + 0.2), main: 0.2, thin: 0.14 });
  const F = M.child([x, y, z], 0.4); if (d > 3) { for (let i = 0; i < 4; i++) { const a = i * H; F.rod([0, 0.12, 0], [sin(a) * R, 0.12, cos(a) * R], 0.05, iron, 6); } F.lathe([0, -0.35, 0], [[0, 0], [0.1, 0.1], [0.06, 0.2], [0.24, 0.36], [0.24, 0.5], [0, 0.56]], bronze, 12); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, p = [sin(a) * R * 0.5, 0.2, cos(a) * R * 0.5]; taper(q, ...F.world(p), 0.07, 0.4); } }
  for (let i = 0; i < 5; i++) { const a = i * 1.27 + 0.3; drip(q, x + sin(a) * R, y + 0.05, z + cos(a) * R, [sin(a), cos(a)], 0.6, { drop: 0.7, out: 0.05, deep: 0.1 }); } c.w.halos.push([x, y + 0.8 * k, z, d * 1.1, 0xffac4c]); glow(q, x, y + 0.4, z, 1.6 + d * 0.35, 5 + d);
}
export function swag(q, a, b, sag, k = 0.2) { links(q.S, a, b, sag, k, [0.2, 0.16, 0.13]); }
// a drum of red wick between two bronze wheels
export function spool(q, x, z, y, { h = 2.6, len = 2.8 } = {}) {
  const { M } = q, F = M.child([x, y, z], 0), r = h * 0.44, Y = h - r; for (const s of SIDES) {
    const W = F.child([s * len * 0.34, Y, 0], [0, H, 0]); W.ring([0, 0, 0], r, 0.1, bronze, 0, 36, 7); W.ring([0, 0, 0], r * 0.62, 0.045, brass, 0, 28, 5); W.rod([0, 0, -0.1], [0, 0, 0.1], r * 0.3, bronze, 14); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; W.rod([cos(a) * r * 0.25, sin(a) * r * 0.25, 0], [cos(a) * r, sin(a) * r, 0], 0.05, rubbed, 5); }
    for (const v of SIDES) F.beam([s * len * 0.45, 0.1, v * r * 0.8], [s * len * 0.45, Y, 0], 0.2, 0.24, tar); F.box([s * len * 0.45, 0.1, 0], [0.32, 0.2, r * 2], oak); F.rod([s * len * 0.32, Y, 0], [s * len * 0.5, Y, 0], 0.13, steel, 10);
  }
  for (let i = 0; i < 17; i++) F.ring([(i / 16 - 0.5) * len * 0.6, Y, 0], r * (0.7 + 0.03 * sin(i * 2.3)), 0.075, red, [0, H, 0], 28, 5); F.rod([-len * 0.31, Y, 0], [len * 0.31, Y, 0], r * 0.68, red, 24); F.box([0, 0.12, r * 0.74], [len * 0.92, 0.18, 0.2], oak); F.box([0, 0.12, -r * 0.74], [len * 0.92, 0.18, 0.2], oak);
}

/* ---------- let into the floor ---------- */
const INKS = [sunk, worn, old];
// The sun compass: rings of bronze and rays by turns straight and like flame, over flags laid round it. It is flat, dark and quiet
export function sun(q, x, z, y, r, n = 16, { bed = r > 8, inks: [sunk, worn, old] = INKS } = {}) {
  (q.c.medals ??= []).push([x, z, r, y]); const { S, M } = q, F = M.child([x, y, z], 0), R = S.R, band = (a, w, col = worn, h = 0.05) => F.put(new T.RingGeometry(a - w / 2, a + w / 2, max(40, round(a * 9))).rotateX(-H), [0, h, 0], col);
  const rows = (bed ? [[0.1, 8], [0.24, 12], [0.42, 20], [0.62, 28], [0.82, 36], [1, 44]] : [[0.12, 1], [0.34, 10], [0.62, 18], [0.86, 26], [1, 32]]); let a = 0.01; for (const [j, [f, m]] of rows.entries()) { const b = f * r, t = TAU / m; for (let i = 0; i < m; i++) { const d = m === 1 ? 0 : 0.022 / b, s = (i + (j % 2) * 0.5) * t; S.add(new T.RingGeometry(a + 0.012, b - 0.014, max(2, round(60 / m)), 1, s + d / 2, t - d).rotateX(-H), [x, y + 0.036 + R(-0.003, 0.003), z], { tone: [0.66, 0.8, 0.72, 0.86, 0.7, 0.78][j] * R(0.88, 1.12), size: 11, jit: 0.04 }); } a = b; }
  S.add(new T.CircleGeometry(r, 72).rotateX(-H), [x, y + 0.02, z], { tone: 0.2 });
  for (const [f, w] of [[1, 0.2], [0.955, 0.06], [0.87, 0.34], [0.62, 0.08], [0.32, 0.36], [0.27, 0.06], [0.1, 0.12]]) band(f * r, w * min(1, r / 11), w > 0.3 ? sunk : worn);
  for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU; F.child([0, 0, 0], a).box([0, 0.056, 0.87 * r], [0.012 * r, 0.012, 0.02 * r], old, PI / 4, 0); }
  const strip = (P, w, col) => { const V = [], I = [], U = []; P.forEach(([u, v], i) => { const [p, m] = [P[max(0, i - 1)], P[min(P.length - 1, i + 1)]], dx = m[0] - p[0], dz = m[1] - p[1], k = w(i / (P.length - 1)) / 2 / hypot(dx, dz); V.push(u + dz * k, 0.056, v - dx * k, u - dz * k, 0.056, v + dx * k); U.push(i * 0.1, 0, i * 0.1, 0.2); if (i) { const j = i * 2; I.push(j - 2, j - 1, j, j - 1, j + 1, j); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return [g, col]; };
  for (let i = 0; i < n; i++) { const f = F.child([0, 0, 0], (i / n) * TAU), wave = i % 2, l0 = 0.33 * r, l1 = (i % 4 === 0 ? 0.85 : wave ? 0.72 : 0.8) * r, w = (i % 4 === 0 ? 0.15 : wave ? 0.075 : 0.105) * r; const [g, col] = strip(Array.from({ length: wave ? 15 : 3 }, (_, j) => { const t = j / (wave ? 14 : 2); return [wave ? sin(t * PI * 3) * 0.02 * r * (1 - t * 0.6) : 0, l0 + (l1 - l0) * t]; }), (t) => max(0.02, w * (1 - t)), wave ? worn : sunk); f.put(g, [0, 0, 0], col); if (!wave) { const [g2] = strip([[0, l0], [0, l1 * 0.93]], (t) => max(0.012, w * 0.16 * (1 - t)), old); f.put(g2, [0, 0.006, 0], old); } }
  for (let i = 0; i < 8; i++) { const [g] = strip([[0, 0.1 * r], [0, 0.26 * r]], (t) => max(0.02, (i % 2 ? 0.05 : 0.09) * r * (1 - t)), sunk); F.child([0, 0, 0], (i / 8) * TAU).put(g, [0, 0, 0], i % 2 ? worn : sunk); }
  for (let i = 0; i < 8; i++) F.child([0, 0, 0], (i / 8) * TAU + 0.2).box([0, 0.04, 0.9 * r], [0.05 * r, 0.03, 0.05 * r], worn, PI / 4, 0);
}

/* ---------- the dead, and the candles on them ---------- */
// A stone chest with blind arches along it, and so many candles on its lid that their wax has run down over the carving
export function tomb(q, x, z, y, w, d, h, yaw, { n = max(6, round(max(w, d) * 4)), lie = false } = {}) {
  const { S, c, X } = q, R = X.R; if (d > w) { [w, d] = [d, w]; yaw += H; } const at = place(x, z, yaw), slab = 0.17;
  block(q, x, y, z, w + 0.1, 0.2, d + 0.1, yaw, 0.48); block(q, x, y + 0.2, z, w - 0.06, 0.1, d - 0.06, yaw, 0.62); masonry(q, x, y + 0.3, z, w - 0.34, h - 0.42, d - 0.34, yaw, 0.46, { row: h, long: 1.4 }); block(q, x, y + h - 0.14 - slab, z, w - 0.16, 0.14, d - 0.16, yaw, 0.6); block(q, x, y + h - slab, z, w + 0.06, slab, d + 0.06, yaw, 0.7);
  const e = (s) => c.edge(at(-w / 2, (s * d) / 2 - s * 0.14), at(w / 2, (s * d) / 2 - s * 0.14), [sin(yaw) * s, cos(yaw) * s], { y }), m = max(2, round(w / 0.62)), l = (w - 0.3) / m, H0 = h - 0.68;
  S.part('tomb', () => { for (const s of SIDES) { if (cos(yaw) * s < -0.6) continue; const E = e(s); for (let i = 0; i <= m; i++) { const [p, o] = E.at(i * l - (w - 0.3) / 2, -0.03); block(q, p, y + 0.3, o, 0.09, H0, 0.1, yaw, 0.74, { b: 0.02 }); } for (let i = 0; i < m; i++) { const u = (i + 0.5) * l - (w - 0.3) / 2; bars(S, E, [-1, -0.55, 0, 0.55, 1].map((t) => [u + (t * l) / 2, 0.3 + H0 * (0.62 + 0.34 * (1 - abs(t) ** 1.8))]), { y, w: 0.05, d: 0.09, v: -0.03, tone: 0.76 }); } } });
  if (lie) saint(S, ...((p) => [p[0], y + h + 0.24, p[1]])(at(min(1.35, w * 0.42), 0)), yaw + H, { k: min(0.82, (w - 0.5) / 3.45), pitch: -H, fine: 0.4, tone: 0.72 });
  // wax over both long sides, thickest where most candles stand
  const main = R(-0.3, 0.3) * w; for (const s of SIDES) { const [p, o] = at(main, s * (d / 2 + 0.02)); drip(q, p, y + h + 0.01, o, [sin(yaw) * s, cos(yaw) * s], w * R(0.45, 0.7), { drop: h * 0.92, near: true, warm: 0.16, deep: d * 0.4 }); if (R() < 0.6) { const [a, b] = at(-main * 1.1, s * (d / 2 + 0.02)); drip(q, a, y + h + 0.01, b, [sin(yaw) * s, cos(yaw) * s], w * 0.32, { drop: h * 0.6, near: true, warm: 0.14 }); } }
  mound(q, ...((p) => [p[0], y + h - 0.02, p[1]])(at(main, 0)), w * 0.62, d * 0.86, lie ? 0.05 : 0.17, { yaw });
  for (let i = 0; i < n; i++) { const u = lie ? (R() < 0.5 ? -1 : 1) * w * R(0.3, 0.46) : ((i + R(0.2, 0.8)) / n - 0.5) * (w - 0.35), v = (lie ? (R() < 0.5 ? -1 : 1) * R(0.32, 0.42) : R(-0.36, 0.36)) * d, f = 1 - 0.5 * min(1, abs(u - main) / (w * 0.6)), [p, o] = at(u, v); taper(q, p, y + h, o, R(0.05, 0.1), R(0.2, 0.85) * f, { lit: R() < 0.86, halo: i % 3 === 0 }); }
  for (let i = 0, k = max(1, round(w / 2.6)); i < k; i++) { const [p, o] = at(((i + 0.5) / k - 0.5) * w, 0); glow(q, p, y + h + 0.6, o, 1.2, 4.6, 2.1); }
  const [p, o] = at(main, d / 2 + 0.35); if (c.lay.shapeOf(p, o)) { cluster(q, p, y, o, { r: 0.32, n: 5, k: 0.4, deep: 0.6, yaw, light: 0 }); c.spill(p, o, 0.9, y - c.base); }
}
// A saint in a gabled niche. A candle burns in the hands, and its wax has run over the fingers
export function saintIn(q, x, z, y, yaw, { fine = 0.5, burn = true, seed = x + z } = {}) {
  const { S, X } = q, { at, plinth } = tabernacle(q, x, z, y, yaw), R = X.R, pose = abs(sin(seed * 3.7)) < 0.18 ? 'broken' : abs(sin(seed * 1.9)) < 0.5 ? 'pray' : 'bowl', k = 0.97, [a, b] = at(0, -0.06);
  saint(S, a, plinth - 0.05, b, yaw, { k, pose, fine, tone: 0.72 });
  if (pose === 'bowl') { const [p, l] = at(0, -0.1 + 0.6 * k); mound(q, p, plinth + 2.1 * k, l, 0.5, 0.4, 0.09, { yaw }); for (const [u, h] of [[-0.12, 0.22], [0, 0.38], [0.13, 0.17]]) { const [m, o] = at(u, -0.1 + 0.6 * k); taper(q, m, plinth + 2.15 * k, o, 0.055, h, { lit: burn, halo: !u }); } const [m, o] = at(0, -0.1 + 0.86 * k); drip(q, m, plinth + 2.2 * k, o, [sin(yaw), cos(yaw)], 0.42, { drop: 1.1, near: true, out: 0.03, deep: 0.1, warm: 0.16, each: 0.14 }); }
  const e = (u, v) => at(u, v); for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, [p, l] = e(s * R(0.52, 1.08), R(0.42, 0.82)); taper(q, p, plinth, l, R(0.05, 0.1), R(0.14, 0.62), { lit: burn && R() < 0.88, halo: i % 3 === 0 }); }
  { const [p, l] = e(R(-0.3, 0.3), 0.94); drip(q, p, plinth + 0.01, l, [sin(yaw), cos(yaw)], 2.2, { drop: 1.05, near: true, deep: 0.55, warm: burn ? 0.18 : 0.07 }); }
  const [p, l] = e(-1.0, 1.5); if (burn) glow(q, p, plinth + 0.2, l, 1.25, 4.6, 1.7);
}

/* ---------- what people left: each stands against a wall, u along it and v into the room, its middle at (0, 0) ---------- */
const bench = (F, v, w, tilt = 0) => { for (const e of [-1, 1]) { F.box([e * (w / 2 - 0.1), 0.46, v], [0.14, 0.92, 0.7], oak, [0, 0, tilt]); F.lathe([e * (w / 2 - 0.1), 0.92, v - 0.24], [[0.1, 0], [0.13, 0.05], [0.05, 0.1], [0.11, 0.18], [0, 0.3]], oak, 7); F.box([e * (w / 2 - 0.02), 0.5, v], [0.04, 0.5, 0.42], tar); } F.box([0, 0.46, v + 0.07], [w - 0.24, 0.09, 0.44], pine); for (let i = 0; i < 3; i++) F.box([0, 0.62 + i * 0.13, v - 0.24], [w - 0.24, 0.12, 0.06], i % 2 ? oak : pine); F.box([0, 0.99, v - 0.25], [w - 0.2, 0.07, 0.14], oak); };
export const SETS = {
  // wick, wound for the Spindle: a rope of it laid round and round
  coil(q, F) { const R = q.X.R; for (let l = 0; l < 4; l++) for (let i = 0; i < 3 - (l > 2 ? 1 : 0); i++) F.ring([R(-0.02, 0.02), 0.08 + l * 0.14, R(-0.02, 0.02)], 0.8 - i * 0.16 - l * 0.045, 0.082, i % 2 ? red : dyed, [H + R(-0.05, 0.05), 0, 0], 22, 6); F.rod([0.7, 0.07, 0.3], [1.15, 0.05, 0.75], 0.07, red, 6); F.rod([1.15, 0.05, 0.75], [1.2, 0.05, 1.25], 0.07, red, 6); },
  pews(q, F, at, y) { bench(F, -1.7, 4.1); bench(F, -0.2, 4.2); const D = F.child([-0.2, 0.36, 1.25], [1.35, 0.1, 0]); bench(D, 0, 3.8); for (const [u, v] of [[-1.6, -1.6], [1.2, -0.12], [0.4, -1.62]]) { const [x, , z] = F.world([u, 0, v]); cluster(q, x, y + 0.5, z, { r: 0.14, n: 3, k: 0.4, light: 0.6, heap: 0.06 }); } },
  pew(q, F, at, y) { bench(F, 0, 4); for (const u of [-1.5, 0.3, 1.4]) if (q.X.R() < 0.75) { const [x, , z] = F.world([u, 0, 0.08]); cluster(q, x, y + 0.5, z, { r: 0.13, n: 3, k: 0.45, light: 0.6, heap: 0.06 }); } const [x, , z] = F.world([q.X.R(-1.4, 1.4), 0, 0.62]); cluster(q, x, y, z, { r: 0.2, n: 4, k: 0.4, light: 0 }); },
  stalls(q, F, at, y) {
    F.box([0, 0.15, 0], [6.3, 0.3, 1.66], tar); F.box([0, 1.55, -0.72], [6.3, 2.5, 0.12], oak); for (let i = 0; i <= 6; i++) { const u = (i - 3) * 1.03, whole = q.X.R() > 0.18; F.box([u, whole ? 1.0 : 0.65, -0.2], [0.11, whole ? 1.4 : 0.7, 0.9], oak); F.rod([u, 1.6, -0.6], [u, 2.9, -0.6], 0.055, pine, 7); if (whole) F.lathe([u, 1.7, 0.16], [[0.09, 0], [0.12, 0.06], [0, 0.16]], pine, 7); }
    for (let i = 0; i < 6; i++) { const u = (i - 2.5) * 1.03; if (q.X.R() > 0.2) F.box([u, 0.78, -0.2], [0.9, 0.09, 0.66], pine); for (const s of SIDES) F.beam([u + s * 0.48, 2.5, -0.58], [u, 3.02, -0.58], 0.07, 0.12, pine); if (q.X.R() > 0.25) { F.beam([u, 2.95, -0.62], [u, 3.75, -0.62], 0.14, 0.14, oak); F.lathe([u, 3.7, -0.62], [[0.07, 0], [0.13, 0.08], [0.03, 0.16], [0, 0.3]], oak, 6); } F.box([u, 2.0, -0.64], [0.7, 0.8, 0.05], tar); }
    F.box([0, 2.86, -0.6], [6.4, 0.16, 0.3], oak); shelfOf(q, (u, v) => { const [x, , z] = F.world([u, 0, 0.45 + v]); return [x, z]; }, y + 0.3, F.n, 5.6, { each: 1.2, k: 0.7, drop: 0.28 });
  },
  votive(q, F, at, y) { // an iron rack in steps
    for (const u of [-1.18, 0, 1.18]) { F.beam([u, 0, 0.55], [u, 1.2, -0.5], 0.07, 0.07, iron, 0.01); F.beam([u, 0, -0.5], [u, 1.2, -0.5], 0.07, 0.07, iron, 0.01); } for (let i = 0; i < 4; i++) { const Y = 0.36 + i * 0.27, v = 0.36 - i * 0.28; F.box([0, Y, v], [2.5, 0.05, 0.27], old, 0, 0.012); F.rod([-1.25, Y + 0.05, v + 0.13], [1.25, Y + 0.05, v + 0.13], 0.018, bronze, 5); for (let j = 0; j < 9; j++) if (q.X.R() < 0.84) taper(q, ...F.world([(j - 4) * 0.28 + q.X.R(-0.04, 0.04), Y + 0.025, v]), q.X.R(0.04, 0.07), q.X.R(0.1, 0.36), { lit: q.X.R() < 0.84, halo: j % 4 === i % 4 }); const [x, , z] = F.world([q.X.R(-0.6, 0.6), 0, v + 0.14]); drip(q, x, y + Y + 0.03, z, F.n, 1.1, { drop: 0.36, near: true, out: 0.03, deep: 0.16, warm: 0.2 }); }
    const [x, , z] = F.world([0.2, 0, 0.75]); cluster(q, x, y, z, { r: 0.42, n: 6, k: 0.45, deep: 0.5, yaw: F.yaw, light: 0, spill: 1.1 }); const [a, , b] = F.world([0, 0, 0.5]); glow(q, a, y + 1.2, b, 1.7, 5.2, 3);
  },
  shrine(q, F, at, y) { const [x, , z] = F.world([0, 0, -0.3]); block(q, ...((p) => [p[0], y, p[2]])(F.world([0, 0, 0])), 3.4, 0.2, 1.8, F.yaw, 0.5); tomb(q, x, z, y + 0.2, 2.7, 0.95, 0.95, F.yaw, { n: 14 }); masonry(q, ...((p) => [p[0], y + 1.15, p[2]])(F.world([0, 0, -0.66])), 1.6, 2.0, 0.3, F.yaw, 0.44, { row: 0.5, long: 0.8 }); saint(q.S, x, y + 1.13, z, F.yaw, { k: 0.5, pose: 'pray', fine: 0.36, tone: 0.8 }); for (const u of [-1.35, 1.35]) { const [a, , b] = F.world([u, 0, 0.5]); cluster(q, a, y + 0.2, b, { r: 0.28, n: 5, k: 0.8, light: 0 }); } },
  effigy(q, F, at, y) { const [x, , z] = F.world([0, 0, 0]); tomb(q, x, z, y, 3.3, 1.6, 1.05, F.yaw, { lie: true, n: 10 }); },
  bier(q, F, at, y) { for (const u of [-1, 1]) for (const v of [-0.4, 0.4]) F.lathe([u, 0, v], [[0.08, 0], [0.1, 0.05], [0.05, 0.14], [0.08, 0.3], [0.05, 0.44], [0.09, 0.56], [0, 0.57]], oak, 7); F.box([0, 0.62, 0], [2.7, 0.1, 1.05], oak);
    // someone lies under a pall
    F.put(sheetOver(), [0, 0.67, 0], linen); F.put(fall(), [0.55, 0.67, 0.53], linen); for (const [u, v] of [[-1.32, 0.52], [1.32, 0.52], [-1.32, -0.45], [1.32, -0.45]]) { F.lathe([u, 0, v], [[0.17, 0], [0.18, 0.04], [0.05, 0.1], [0.04, 0.6], [0.12, 0.68], [0, 0.69]], old, 8); taper(q, ...F.world([u, 0.69, v]), 0.065, q.X.R(0.3, 0.6), { halo: true }); } const [x, , z] = F.world([0, 0, 0.6]); glow(q, x, y + 1.2, z, 1.1, 4.4); },
  lectern(q, F, at, y) { const [x, , z] = F.world([0, 0, 0]); block(q, x, y, z, 2.1, 0.12, 1.7, F.yaw, 0.52); block(q, x, y + 0.12, z, 1.6, 0.11, 1.3, F.yaw, 0.64); F.lathe([0, 0.23, -0.1], [[0.3, 0], [0.32, 0.07], [0.14, 0.14], [0.1, 0.3], [0.17, 0.4], [0.08, 0.5], [0.08, 0.86], [0.18, 0.96], [0, 0.97]], bronze, 12); const B = F.child([0, 1.3, -0.08], [0.5, 0, 0]); B.box([0, 0, 0], [1.1, 0.05, 0.72], bronze); for (const s of SIDES) { B.box([s * 0.26, 0.05, 0], [0.5, 0.06, 0.6], linen, [0, 0, s * 0.06]); B.box([s * 0.26, 0.085, 0], [0.46, 0.012, 0.55], page, [0, 0, s * 0.06], 0); } for (const u of [-0.85, 0.85]) { const [a, , b] = F.world([u, 0, -0.35]); cluster(q, a, y + 0.12, b, { r: 0.18, n: 4, k: 0.95, light: 0.8 }); } },
  font(q, F, at, y) { const { S } = q, [x, , z] = F.world([0, 0, 0]); for (const [Y, h, r, r1, t] of [[0, 0.18, 1.36, 1.36, 0.5], [0.18, 0.18, 1.06, 1.06, 0.6], [0.36, 0.1, 0.62, 0.52, 0.66], [0.46, 0.36, 0.38, 0.38, 0.56], [0.82, 0.1, 0.46, 0.56, 0.68], [0.92, 0.36, 0.62, 0.98, 0.6], [1.28, 0.1, 1.04, 1.04, 0.74]]) S.add(new T.CylinderGeometry(r1, r, h, 8).rotateY(PI / 8), [x, y + Y + h / 2, z], { tone: t }); F.put(new T.CircleGeometry(0.84, 24).rotateX(-H), [0, 1.385, 0], [0.03, 0.035, 0.045]); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; taper(q, x + sin(a) * 0.94, y + 1.38, z + cos(a) * 0.94, 0.06, q.X.R(0.12, 0.4), { halo: i % 2 === 0 }); } for (const a of [0.2, 2.4, 4.4]) drip(q, x + sin(a) * 1.0, y + 1.39, z + cos(a) * 1.0, [sin(a), cos(a)], 0.8, { drop: 0.9, near: true, out: 0.04, deep: 0.12 }); glow(q, x, y + 1.9, z + 0.6, 1.1, 4.6, 2.2); },
  confessional(q, F, at, y) { F.box([0, 0.13, 0], [4, 0.25, 1.66], tar); F.box([0, 1.75, -0.7], [3.9, 3.0, 0.14], oak); for (const u of [-1.88, -0.64, 0.64, 1.88]) { F.box([u, 1.75, 0], [0.16, 3.0, 1.4], oak); F.lathe([u, 0.25, 0.74], [[0.11, 0], [0.12, 0.1], [0.07, 0.2], [0.06, 2.6], [0.12, 2.75], [0.12, 2.98], [0, 3]], pine, 8); } F.box([0, 3.36, 0], [4.1, 0.24, 1.75], oak); F.box([0, 3.52, 0], [4.24, 0.1, 1.88], pine);
    for (const u of [-1.26, 0, 1.26]) { for (const s of SIDES) F.beam([u + s * 0.56, 2.6, 0.7], [u, 3.14, 0.7], 0.09, 0.14, pine); for (const s of SIDES) F.beam([u + s * 0.6, 3.56, 0.5], [u, 4.3, 0.5], 0.1, 0.3, oak); F.lathe([u, 4.26, 0.5], [[0.08, 0], [0.15, 0.1], [0.04, 0.2], [0, 0.4]], pine, 7); } F.box([0, 0.75, 0.62], [1.14, 0.98, 0.09], oak); for (let i = 0; i < 5; i++) F.box([(i - 2) * 0.2, 1.75, 0.62], [0.035, 1.0, 0.035], tar, 0, 0); for (const u of [-1.26, 1.3]) for (let i = 0; i < 7; i++) if (u < 0 || i > 2) F.rod([u + (i - 3) * 0.15, 0.55 + 0.1 * (i % 2), 0.5 + 0.05 * sin(i * 2)], [u + (i - 3) * 0.15, 2.9, 0.5], 0.09, dull, 6, 0.06);
    shelfOf(q, (u, v) => { const [x, , z] = F.world([u, 0, 0.72 + v * 0.5]); return [x, z]; }, y + 3.57, F.n, 3.6, { each: 1, k: 0.9, drop: 1.4 }); },
};
let pall, side; // a cloth over somebody, and where it hangs down
function sheetOver() { if (pall) return pall; const g = new T.PlaneGeometry(2.4, 1.06, 40, 14).rotateX(-H), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = P.getZ(i), head = Math.exp(-(((u + 0.92) / 0.17) ** 2)), feet = Math.exp(-(((u - 0.95) / 0.12) ** 2)), body = u > -0.72 && u < 1.05 ? 0.27 : 0.16, wide = (head > 0.4 ? 0.17 : 0.33) * (1 - 0.25 * max(0, u)); P.setY(i, 0.02 + (body + 0.13 * head + 0.12 * feet) * Math.exp(-((v / wide) ** 4)) + 0.018 * sin(u * 17 + v * 9) + 0.012 * sin(u * 31 - v * 14)); } g.computeVertexNormals(); return (pall = g); }
function fall() { if (side) return side; const g = new T.PlaneGeometry(1.1, 0.56, 26, 6).translate(0, -0.28, 0), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, 0.03 + 0.045 * sin(P.getX(i) * 16) * (0.3 - P.getY(i))); g.computeVertexNormals(); return (side = g); }

/* ---------- everything else, from the approved masses ---------- */
// A cask with its hoops
export function cask(F, p, r, h, lying) { const A = lying ? F.child(p, lying) : F.child(p, 0); A.lathe([0, 0, 0], [[0, 0], [r * 0.82, 0], [r * 0.96, h * 0.25], [r, h * 0.5], [r * 0.96, h * 0.75], [r * 0.82, h], [r * 0.76, h], [r * 0.76, h * 0.96], [0, h * 0.96]], oak, 16); for (const t of [0.1, 0.3, 0.7, 0.9]) A.ring([0, h * t, 0], r * (1 - 0.7 * (t - 0.5) ** 2), 0.022, iron, [H, 0, 0], 16, 4); }
// A crate of boards
export function crate(F, w, h, d) { F.box([0, 0, 0], [w * 0.94, h * 0.94, d * 0.94], tar); const n = max(2, round(h / 0.22)); for (let i = 0; i < n; i++) for (const s of SIDES) { const Y = ((i + 0.5) / n - 0.5) * h; F.box([0, Y, (s * d) / 2], [w, h / n - 0.02, 0.05], i % 2 ? pine : oak, 0, 0.012); F.box([(s * w) / 2, Y, 0], [0.05, h / n - 0.02, d], i % 2 ? oak : pine, 0, 0.012); } for (const a of SIDES) for (const s of SIDES) F.box([(a * (w - 0.1)) / 2, 0, (s * (d + 0.06)) / 2], [0.12, h, 0.05], oak, 0, 0.012); const m = max(2, round(w / 0.24)); for (let i = 0; i < m; i++) F.box([((i + 0.5) / m - 0.5) * w, h / 2, 0], [w / m - 0.02, 0.05, d], i % 2 ? pine : oak, 0, 0.012); }
export { cut, turned, flax, ivory, oak, pine, tar, iron, steel, bronze, brass, gold, rubbed, old, linen, dull, red };
void atan2; void sqrt;
