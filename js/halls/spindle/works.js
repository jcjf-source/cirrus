// The stone, iron and light that belong to the Spindle alone: what is let into its floors, the bowls of fire on its ways out, the brackets over the
// drop with their chains, the great wheels far out. Everything else is built as in the Vigil (js/halls/vigil).
import { T, TAU } from '../../gfx.js';
import { arch, bars, jambs, rise, tracery, wall, within } from '../gothic.js';
import { boulder, turned } from '../stone.js';
import { crown, links } from '../wax.js';
import { lampFloor } from '../roundel.js';
import { blaze } from '../waxworks/molten.js';
import { bronze, brass, iron, steel, tar } from '../waxworks/forge.js';
import { cluster, drip, glow, taper } from '../vigil/candles.js';
import { SIDES, between, column, masonry } from '../vigil/masonry.js';
import { chandelier, saintIn, oak, old, pine, rubbed } from '../vigil/props.js';
import { HOT, WARM, cast, dyed, verdigris } from './machines.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round, ceil } = Math, H = PI / 2, CHAIN = [0.2, 0.165, 0.14];

/* ---------- let into the floors ---------- */
// Stones laid in rings round a middle, dry and close. rows: [outer radius, how many stones]
function ringed(q, x, z, y, from, rows, tone = () => 0.7) {
  const { S } = q, R = S.R; let a = from; rows.forEach(([b, m], j) => { const t = TAU / m; for (let i = 0; i < m; i++) { const d = 0.03 / b, s = (i + (j % 2) * 0.5) * t; S.add(new T.RingGeometry(a + 0.014, b - 0.014, max(2, ceil(64 / m)), 1, s + d / 2, t - d).rotateX(-H), [x, y + R(-0.003, 0.003), z], { tone: tone(j) * R(0.84, 1.14), size: 7, jit: 0.04 }); } a = b; });
}
const band = (F, a, w, col, y, n) => F.put(new T.RingGeometry(a - w / 2, a + w / 2, n ?? max(40, round(a * 9))).rotateX(-H), [0, y, 0], col);
// The floor of the spinners' yard is laid round its middle, and a ring of bronze with eight points lies in it
export function yardFloor(q, x, z, y, r) { const n = 13; ringed(q, x, z, y + 0.03, 0.01, Array.from({ length: n }, (_, i) => { const b = (r * (i + 1)) / n; return [b, max(6, round((TAU * b) / 1.9))]; }), (j) => [0.7, 0.62, 0.76, 0.66][j % 4]); q.S.add(new T.CircleGeometry(r, 80).rotateX(-H), [x, y + 0.014, z], { tone: 0.2 }); }
export function yardRing(q, x, z, y, r) {
  const F = q.M.child([x, y, z], 0), w = 1.25, gold = [0.62, 0.36, 0.14], brass = [1.3, 0.82, 0.36], cast = [0.8, 0.48, 0.2]; band(F, r, w, [0.4, 0.23, 0.1], 0.045, 110); for (const s of SIDES) { band(F, r + s * w * 0.5, 0.13, brass, 0.058, 110); band(F, r + s * w * 0.36, 0.05, tar, 0.055, 110); }
  // leaves and curls between the points
  for (let i = 0; i < 72; i++) { if (i % 9 === 0) continue; const a = (i / 72) * TAU, A = F.child([0, 0.062, 0], a); A.put(new T.RingGeometry(0.2, 0.27, 14, 1, i % 2 ? 0.4 : 3.5, 4.6).rotateX(-H), [0, 0, r + (i % 2 ? 0.1 : -0.1)], brass); A.box([0.36, 0, r], [0.42, 0.01, 0.06], brass, i % 2 ? 0.35 : -0.35, 0); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const L = (k, h, col) => { const g = new T.CircleGeometry(1, 4).rotateX(-H).scale(0.95 * k, 1, 2.3 * k); F.put(g, [sin(a) * r, h, cos(a) * r], col, a); }; L(1, 0.066, brass); L(0.86, 0.072, tar); L(0.74, 0.078, gold); L(0.3, 0.084, tar); L(0.2, 0.09, brass); }
}
// Two rails of bronze with a bed of cinders between them, in which something still burns. a and b are [x, z]
export function track(q, a, b, y, w = 0.9) {
  const L = hypot(b[0] - a[0], b[1] - a[1]), yaw = atan2(-(b[1] - a[1]), b[0] - a[0]), F = q.M.child([(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], yaw), n = round(L / 2.6), R = q.X.R; for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * L; for (const s of SIDES) { F.box([u, 0.05, s * w * 0.42], [L / n - 0.02, 0.1, 0.17], [0.98, 0.62, 0.27], 0, 0.025); } F.box([u, 0.03, 0], [L / n, 0.05, w * 0.7], tar, 0, 0); F.box([u + L / n / 2, 0.052, 0], [0.12, 0.1, w * 1.05], old, 0, 0.02); }
  for (const s of SIDES) { F.box([s * (L / 2 + 0.12), 0.08, 0], [0.34, 0.18, w * 1.5], cast, 0, 0.04); for (const v of SIDES) F.rod([s * (L / 2 + 0.12), 0.16, v * w * 0.55], [s * (L / 2 + 0.12), 0.21, v * w * 0.55], 0.07, steel, 6); }
  if (q.S.fit) return; for (let i = 0; i < L * 1.8; i++) { const u = R(-0.5, 0.5) * L, near = 0.5 + 0.5 * sin(u * 0.9 + a[0]); if (R() > near) continue; const [x, Y, z] = F.world([u, 0.07, R(-0.22, 0.22)]); q.S.add(new T.IcosahedronGeometry(R(0.03, 0.09), 0).scale(1, 0.5, 1), [x, Y, z], { tone: R() < 0.4 ? HOT : WARM, glow: true, jit: 0.2 }); if (i % 6 === 0) q.c.w.halos.push([x, Y + 0.1, z, 0.8, 0x4a1004]); }
  for (let u = -L / 2 + 3; u < L / 2; u += 6) { const [x, , z] = F.world([u, 0, 0]); q.c.w.lamps.push([x, y + 0.6, z, 0.5, y, 0xff5a24, 4]); }
}
// The floor in the middle of the crossing: a spindle whorl, and the threads that run out from it under the wicks that burn there
export const seal = (q, x, z, y, r) => lampFloor(q.c, x, y, z, r * 2.1, 'whorl', 1.15);

// A lesser one, for the quarters of the floor; and a band of long dark flags round the ground that is fought over
export function roundel(q, x, z, y, r) { const { S } = q; S.add(new T.CircleGeometry(r, 48).rotateX(-H), [x, y + 0.02, z], { tone: 0.2 }); ringed(q, x, z, y + 0.034, 0.01, [[0.2, 1], [0.42, 8], [0.7, 14], [0.86, 24], [1, 24]].map(([f, m]) => [f * r, m]), (j) => [0.8, 0.62, 0.8, 0.58, 0.74][j]); for (const f of [0.43, 0.69, 0.87, 0.98]) S.add(new T.RingGeometry(f * r - 0.03, f * r + 0.03, 56).rotateX(-H), [x, y + 0.042, z], { tone: 0.27, jit: 0 }); for (let i = 0; i < 24; i++) { if (S.R() < 0.1) continue; const a = (i / 24) * TAU; S.add(new T.PlaneGeometry(i % 3 ? 0.05 : 0.17, 0.11 * r).rotateX(-H), [x + sin(a) * 0.78 * r, y + 0.043, z + cos(a) * 0.78 * r], { r: [0, a, 0], tone: 0.27, jit: 0.1 }); } }
export function girdle(q, x, z, y, r, w = 1.3) { const { S } = q, n = round((TAU * r) / 2.3), t = TAU / n; S.add(new T.RingGeometry(r - w / 2, r + w / 2, 96).rotateX(-H), [x, y + 0.016, z], { tone: 0.2 }); for (let i = 0; i < n; i++) S.add(new T.RingGeometry(r - w / 2 + 0.12, r + w / 2 - 0.12, 3, 1, i * t + 0.008, t - 0.016).rotateX(-H), [x, y + 0.028 + S.R(-0.003, 0.003), z], { tone: 0.5 * S.R(0.82, 1.16), size: 5, jit: 0.04 }); }

/* ---------- fire ---------- */
// a bronze bowl of fire, on a square pier of its own (h over 1) or on something that is there already
export function fireBowl(q, x, z, y, { r = 0.9, h = 1.7 } = {}) {
  const { S, M, c } = q; let Y = y; if (h > 1) { const w = r * 1.5; for (const [a, b, k, t] of [[0, 0.2, 1.24, 0.48], [0.2, h * 0.42, 1, 0.56], [0.2 + h * 0.42, 0.16, 1.18, 0.7]]) S.block(x, y + a + b / 2, z, w * k, b, w * k, 0, t, { b: 0.05 }); Y = y + 0.36 + h * 0.42; for (const s of SIDES) drip(q, x + s * w * 0.3, Y, z + w * 0.6, [0, 1], w * 0.5, { drop: 0.6, out: 0.05, deep: 0.2 }); }
  const F = M.child([x, Y, z], 0.3), k = r; F.lathe([0, 0, 0], [[0, 0], [0.46, 0], [0.48, 0.07], [0.26, 0.16], [0.2, 0.28], [0.42, 0.38], [0.8, 0.52], [1, 0.76], [1.06, 0.8], [1.05, 0.87], [0.95, 0.86], [0.76, 0.62], [0, 0.52]].map((p) => p.map((v) => v * k)), cast, 28); F.ring([0, 0.62 * k, 0], 0.9 * k, 0.035, verdigris, [H, 0, 0], 28, 5); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; F.rod([sin(a) * 0.45 * k, 0.4 * k, cos(a) * 0.45 * k], [sin(a) * 1.0 * k, 0.78 * k, cos(a) * 1.0 * k], 0.03, bronze, 5); }
  if (!S.fit) for (let i = 0; i < 12; i++) { const a = i * 2.4, d = 0.72 * k * Math.sqrt((i + 0.5) / 12); S.add(new T.IcosahedronGeometry(0.15 * k, 0), [x + sin(a) * d, Y + 0.74 * k, z + cos(a) * d], { tone: i % 3 ? [0.9, 0.2, 0.05] : [1.5, 0.55, 0.14], glow: true, jit: 0.2 }); }
  blaze(c, x, Y + 0.95 * k, z, 0.5 * k); const g = c.lay.shapeOf(x, z) ? c.lay.ground(x, z) : q.y; c.w.lamps.push([x, Y + 1.5 * k, z, 1.7, g, 0xff9a48, 8.5]); c.w.halos.push([x, Y + 1.1 * k, z, 2.8 * k, 0xff9a48]);
}
export function candelabrum(q, x, z, y, { h = 2.5, yaw = 0.4 } = {}) {
  const F = q.M.child([x, y, z], yaw); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; F.beam([0, 0.34, 0], [sin(a) * 0.44, 0.04, cos(a) * 0.44], 0.07, 0.07, iron, 0.01); } F.lathe([0, 0.2, 0], [[0.05, 0], [0.12, 0.08], [0.05, 0.2], [0.045, h * 0.45], [0.11, h * 0.49], [0.045, h * 0.54], [0.04, h - 0.5], [0.13, h - 0.4], [0, h - 0.36]], old, 9);
  for (const [n, r, Y] of [[6, 0.52, h - 0.55], [4, 0.3, h - 0.25]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + Y, p = [sin(a) * r, Y, cos(a) * r]; F.rod([0, Y - 0.3, 0], [p[0] * 0.8, Y - 0.28, p[2] * 0.8], 0.022, old, 5); F.rod([p[0] * 0.8, Y - 0.28, p[2] * 0.8], p, 0.022, old, 5); F.rod(p, [p[0], Y + 0.05, p[2]], 0.05, bronze, 7, 0.085); taper(q, ...F.world([p[0], Y + 0.05, p[2]]), 0.045, q.X.R(0.16, 0.34), { halo: i % 3 === 0 }); } taper(q, ...F.world([0, h - 0.16, 0]), 0.06, 0.36, { halo: true });
  cluster(q, x + 0.1, y, z + 0.35, { r: 0.3, n: 4, k: 0.35, light: 0, deep: 0.6 }); glow(q, x, y + h, z, 1.5, 6, 2.6);
}

/* ---------- over the drop ---------- */
// A bracket of timber and iron on a mast, with an open quatrefoil in its corner. It reaches out along `yaw` (its +x) and holds a chain with a
// hook, or a ring of candles. The mast stands on what is at y
export function jib(q, x, z, y, yaw, { h = 5.4, reach = 3.4, hold = 'hook', drop = 4 } = {}) {
  const { M, S, X, c } = q, F = M.child([x, y, z], yaw); F.box([0, 0.2, 0], [0.8, 0.4, 0.8], iron, 0, 0.05); F.box([0, h / 2, 0], [0.42, h, 0.42], oak, 0, 0.05); F.box([reach / 2 - 0.3, h - 0.3, 0], [reach + 0.9, 0.36, 0.34], oak, 0, 0.05); for (const [u, w] of [[0, 0.5], [reach * 0.62, 0.12], [reach + 0.02, 0.2]]) F.box([u, h - 0.3, 0], [w, 0.46, 0.44], iron, 0, 0.03); for (const Y of [1.1, h * 0.52]) F.box([0, Y, 0], [0.52, 0.16, 0.52], iron, 0, 0.02);
  // the strut is an arc, and the foil sits where it leaves room
  const n = 7, k = reach * 0.78, P = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * H; return [0.2 + k * (1 - cos(a)), h - 0.5 - k * (1 - sin(a)), 0]; }); P.forEach((p, i) => { if (i) F.beam(P[i - 1], p, 0.2, 0.24, i % 2 ? oak : pine, 0.02); }); const m = [0.2 + k * 0.33, h - 0.5 - k * 0.28, 0]; for (let i = 0; i < 4; i++) { const a = i * H; F.ring([m[0] + cos(a) * k * 0.105, m[1] + sin(a) * k * 0.105, 0], k * 0.105, 0.045, iron, 0, 16, 5); } F.ring(m, k * 0.235, 0.05, iron, 0, 28, 5); F.beam([0.15, m[1], 0], [m[0] - k * 0.22, m[1], 0], 0.07, 0.08, iron, 0); F.beam([m[0], m[1] + k * 0.22, 0], [m[0], h - 0.45, 0], 0.07, 0.08, iron, 0);
  F.rod([reach, h - 0.7, -0.14], [reach, h - 0.7, 0.14], 0.24, iron, 16); for (const s of SIDES) F.box([reach, h - 0.58, s * 0.17], [0.16, 0.5, 0.05], steel, 0, 0.01);
  const top = F.world([reach, h - 0.85, 0]), low = [top[0], top[1] - drop, top[2]]; if (hold === 'ring') { const d = 2.6; crown(c, S, X, [low[0], low[1] - 1.6, low[2]], d * 0.43, low[1], top[1] + 0.1, { k: 0.72, at: Array.from({ length: 8 }, (_, i) => (i / 8) * TAU + 0.2), main: 0.18, thin: 0.13 }); c.w.halos.push([low[0], low[1] - 1, low[2], 3, 0xffac4c]); } else { links(S, low, top, 0, 0.22, CHAIN); const G = M.child(low, yaw); G.rod([0, 0.05, 0], [0, -0.3, 0], 0.06, iron, 7); G.put(new T.TorusGeometry(0.22, 0.055, 6, 18, PI * 1.35).rotateZ(-PI * 0.95), [0, -0.5, 0], steel); }
  // the end of the chain is made fast to the mast
  links(S, F.world([0.24, 1.3, 0]), F.world([reach - 0.2, h - 0.7, 0]), 0.9, 0.17, CHAIN);
}
// A chain over a long gap, with rings of candles and small lanterns let down from it. a and b are [x, y, z]
export function hangingChain(q, a, b, sag, k, every = 11, { ring = 1.9 } = {}) {
  const { S, X, c } = q, L = hypot(b[0] - a[0], b[2] - a[2]), n = max(1, round(L / every)), at = (t) => a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? sag * 4 * t * (1 - t) : 0)); links(S, a, b, sag, k, CHAIN);
  for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n); if (i % 2 === 0) { crown(c, S, X, [p[0], p[1] - 2.9, p[2]], ring * 0.43, p[1] - 1.5, p[1], { k: 0.6, at: Array.from({ length: 6 }, (_, j) => (j / 6) * TAU), main: 0.16, thin: 0.11, arms: 3 }); c.w.halos.push([p[0], p[1] - 2.4, p[2], 2.6, 0xffac4c]); } else { links(S, [p[0], p[1] - 1.6, p[2]], p, 0, 0.15, CHAIN); hung(q, p[0], p[1] - 1.6, p[2]); } }
}
// a lantern that hangs: a cage of iron round one flame
export function hung(q, x, y, z, k = 1) {
  const F = q.M.child([x, y, z], 0.3); F.put(new T.ConeGeometry(0.34 * k, 0.4 * k, 6), [0, -0.12 * k, 0], old); F.rod([0, 0, 0], [0, 0.16 * k, 0], 0.04 * k, iron, 6); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + PI / 6; F.rod([sin(a) * 0.29 * k, -0.3 * k, cos(a) * 0.29 * k], [sin(a) * 0.22 * k, -0.98 * k, cos(a) * 0.22 * k], 0.022 * k, iron, 4); } F.lathe([0, -1.1 * k, 0], [[0, 0], [0.12, 0.02], [0.26, 0.1], [0.26, 0.15], [0, 0.15]].map((p) => p.map((v) => v * k)), old, 8); taper(q, x, y - 0.96 * k, z, 0.075 * k, 0.34 * k, { floor: null }); q.c.w.halos.push([x, y - 0.6 * k, z, 1.9 * k, 0xffa848]);
}
// A row of iron spears on a kerb, no higher than the wall it stands in for
export function spears(q, e, { y = e.y, v = 0.16, h = 0.66, gone = 0.08 } = {}) {
  const { S, M } = q, R = q.X.R; S.along(e, v, y - 0.04, 0.2, 0.46, { tone: 0.52, piece: 1.7 }); const n = max(1, round(e.L / 0.42)), F = M.child([...e.at(0, v)].toSpliced(1, 0, y), e.yaw), m = max(1, round(e.L / 5));
  for (const Y of [0.26, h - 0.14]) for (let i = 0; i < m; i++) F.beam([((i / m) - 0.5) * e.L, Y, 0], [((i + 1) / m - 0.5) * e.L, Y, 0], 0.045, 0.05, iron, 0); for (let i = 0; i < n; i++) { if (R() < gone) continue; const u = ((i + 0.5) / n - 0.5) * e.L; F.rod([u, 0.15, 0], [u, h, 0], 0.022, iron, 4); F.put(new T.ConeGeometry(0.055, 0.2, 4), [u, h + 0.08, 0], i % 4 ? iron : rubbed); }
}
// Iron rods in the openings of a parapet
export function grille(q, e, y = e.y, v = 0.16) { const F = q.M.child([...e.at(0, v)].toSpliced(1, 0, y), e.yaw), n = round(e.L / 0.43); if (e.L < 1) return; F.beam([-e.L / 2, 0.26, 0], [e.L / 2, 0.26, 0], 0.028, 0.03, iron, 0); for (let i = 0; i < n; i++) F.rod([((i + 0.5) / n - 0.5) * e.L, 0.1, 0], [((i + 0.5) / n - 0.5) * e.L, 0.46, 0], 0.016, iron, 3); }

/* ---------- far out ---------- */
// A winding wheel as tall as a church, on trestles that stand on rocks. Wick still burns in its groove. yaw: its axle is its x
export function greatWheel(q, x, z, y, r, yaw) {
  const { M, S, c } = q, A = M.child([x, y, z], yaw), t = r * 0.06, n = 12; A.put(turned([[r * 0.88, -t], [r, -t * 1.2], [r, -t * 0.5], [r * 0.95, -t * 0.4], [r * 0.95, t * 0.4], [r, t * 0.5], [r, t * 1.2], [r * 0.88, t], [r * 0.88, -t]], 60), [0, 0, 0], bronze, [0, 0, -H]);
  A.rod([-r * 0.42, 0, 0], [r * 0.42, 0, 0], r * 0.05, steel, 12); A.rod([-r * 0.14, 0, 0], [r * 0.14, 0, 0], r * 0.17, bronze, 24); for (const s of SIDES) A.ring([s * r * 0.14, 0, 0], r * 0.16, r * 0.02, brass, [0, H, 0], 28, 5);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, u = [cos(a), sin(a)]; if (i === 4) continue; A.beam([0, u[0] * r * 0.14, u[1] * r * 0.14], [0, u[0] * r * 0.9, u[1] * r * 0.9], r * 0.05, r * 0.055, i % 3 ? bronze : verdigris, 0.04); const b = a + TAU / n / 2; A.beam([0, u[0] * r * 0.62, u[1] * r * 0.62], [0, cos(b) * r * 0.9, sin(b) * r * 0.9], r * 0.026, r * 0.03, old, 0); } for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU; A.box([-t * 1.0, cos(a) * r * 1.03, sin(a) * r * 1.03], [t * 0.7, r * 0.085, r * 0.07], bronze, [a, 0, 0], 0); }
  for (const s of SIDES) A.put(new T.TorusGeometry(r * 0.62, r * 0.016, 5, 48), [s * r * 0.028, 0, 0], verdigris, [0, H, 0]);
  if (!S.fit) { S.add(new T.TorusGeometry(r * 0.965, r * 0.022, 6, 60, PI * 1.35), [x, y, z], { r: [0, yaw + H, 0], tone: [0.9, 0.1, 0.03], glow: true, jit: 0 }); M.child([x, y, z], yaw).put(new T.TorusGeometry(r * 0.962, r * 0.024, 6, 60), [0, 0, 0], dyed, [0, H, 0]); for (const [a, k] of [[0.3, 1], [1.5, 1], [2.7, 1], [3.7, 0.8]]) { const o = A.world([0, sin(a) * r * 0.97, -cos(a) * r * 0.97]); c.w.halos.push([...o, r * 0.42 * k, 0x6a1406]); } }
  for (const s of SIDES) for (const v of SIDES) { const f = A.world([s * r * 0.36, -y - 14 - r * 0.5, v * r * 0.78]), h = f[1], local = [s * r * 0.36, h - y, v * r * 0.78]; A.beam(local, [s * r * 0.36, r * 0.02, v * r * 0.03], r * 0.075, r * 0.085, tar, 0.06); if (v > 0) for (const k of [0.3, 0.58]) { const Y = local[1] * (1 - k), w = r * 0.78 * (1 - k); A.beam([s * r * 0.36, Y, -w], [s * r * 0.36, Y, w], r * 0.045, r * 0.05, oak, 0.04); } S.part('adrift', () => { S.block(f[0], h, f[2], r * 0.24, r * 0.12, r * 0.24, yaw, 0.38, { b: 0.1 }); boulder(S, [f[0], h - r * 0.22, f[2]], [r * 0.2, r * 0.24, r * 0.2], round(abs(f[0] + f[2])) + 3, [0.27, 0.285, 0.32], { detail: 5 }); }); }
  // The frame that holds it: a stone pier on either side of the rim, two beams from one to the other, braces, and in the middle the bearing of its axle
  for (const s of SIDES) {
    const u = s * r * 0.4, Z = r * 1.17, beam_ = r * 0.1, post = r * 0.2, high = r * 0.5, deep = y + 20; for (const v of SIDES) { const [a, , b] = A.world([u, 0, v * Z]); S.part('pier', () => { const n = ceil((deep + high) / 1.5), k = (deep + high) / n; for (let i = 0; i < n; i++) { const Y = y - deep + (i + 0.5) * k, W = post * (Y < y - r * 0.5 ? 1.28 : 1) * (i % 2 ? 1 : 0.95); S.block(a, Y, b, W, k - 0.016, W, yaw, 0.46 * S.R(0.84, 1.14), { b: 0.07 }); } for (const [Y, h, W] of [[high, 0.5, 1.3], [high + 0.5, 0.34, 1.05], [-beam_ * 1.7, 0.5, 1.4], [beam_ * 1.5, 0.4, 1.2], [-r * 0.5, 0.5, 1.5]]) S.block(a, y + Y + h / 2, b, post * W, h, post * W, yaw, 0.62, { b: 0.08 }); S.add(new T.CylinderGeometry(0.05, post * 0.66, post * 1.5, 4).rotateY(PI / 4), [a, y + high + 0.84 + post * 0.75, b], { r: [0, yaw, 0], tone: 0.58 }); });
      A.beam([u, -r * 0.48, v * (Z - post * 0.4)], [u, -beam_ * 0.9, v * r * 0.5], beam_ * 0.8, beam_ * 0.8, oak, 0.05); A.beam([u, r * 0.46, v * (Z - post * 0.4)], [u, beam_ * 0.9, v * r * 0.5], beam_ * 0.8, beam_ * 0.8, oak, 0.05); for (const g of [0.5, 0.94]) A.box([u, 0, v * r * g], [beam_ * 1.35, beam_ * 2.5, beam_ * 0.55], iron, 0, 0.03); }
    for (const g of SIDES) A.box([u, g * beam_ * 0.56, 0], [beam_ * 1.1, beam_ * 1.05, 2 * Z - post * 0.7], g < 0 ? tar : oak, 0, 0.06);
    A.box([u, 0, 0], [beam_ * 1.6, r * 0.36, r * 0.36], iron, 0, 0.08); A.box([u, -r * 0.21, 0], [beam_ * 1.9, r * 0.07, r * 0.52], iron, 0, 0.05); A.rod([u - beam_, 0, 0], [u + beam_, 0, 0], r * 0.125, bronze, 20); A.rod([u - beam_ * 1.25, 0, 0], [u + beam_ * 1.25, 0, 0], r * 0.07, steel, 14); for (const f of SIDES) for (const g of SIDES) for (const t of SIDES) A.rod([u + t * beam_ * 0.7, f * r * 0.135, g * r * 0.135], [u + t * beam_ * 1.0, f * r * 0.135, g * r * 0.135], r * 0.022, steel, 6);
  }
}

// A tower that stands close by is seen closely: stepped buttresses at its corners, quoins, a sill on corbels under every row of windows, frames
// that close round the openings, ledges of candles, and a saint in a house of his own. base: where farTower() began it. low, high: what is seen
export function dressed(q, x, z, w, yaw, top, base, { low = 2, high = 24, portal = false } = {}) {
  const { S, c } = q, R = q.X.R; for (let f = 0; f < 4; f++) {
    const a = yaw + (f * PI) / 2; if (cos(a) < -0.5) continue; const n = [sin(a), cos(a)], t = [cos(a), -sin(a)], m = [x + n[0] * w * 0.5, z + n[1] * w * 0.5], e = c.edge([m[0] - t[0] * w * 0.5, m[1] - t[1] * w * 0.5], [m[0] + t[0] * w * 0.5, m[1] + t[1] * w * 0.5], [-n[0], -n[1]], { y: 0 }), L = w * 0.8, gate = portal && f === 0; let saint = cos(a) > 0.7; if (gate) portalOf(q, e, w, top);
    for (let Y = base + w * 0.7, i = 0; Y < top - w * 0.6; Y += w * 0.72, i++) { if (Y < low - 6 || Y > high + 10 || (gate && Y < 30)) continue; const at_ = i % 2 ? [-0.2, 0.2] : [0], o = { w: w * 0.13, spring: w * 0.24, q: 1, y: Y };
      S.along(e, 0.7, Y - 0.36, 0.36, 1.0, { L, tone: 0.56, piece: 1.7 }); S.along(e, 0.5, Y - 0.66, 0.3, 0.7, { L, tone: 0.42, piece: 1.7 }); const k = round(L / 1.1); for (let j = 0; j < k; j++) { const [p, l] = e.at(((j + 0.5) / k - 0.5) * L, 0.6); S.block(p, Y - 0.9, l, 0.4, 0.5, 0.6, e.yaw, 0.5, { b: 0.06 }); }
      for (const u of at_) { arch(S, e, { ...o, u: u * w, orders: 2, t: 0.62, deep: 1.5, back: 0.3, v: 0.1, piece: 0.9, tone: 0.56 }); jambs(S, e, { ...o, u: u * w, orders: 2, t: 0.62, deep: 1.5, back: 0.3, v: 0.1, tone: 0.54 }); const [p, l] = e.at(u * w, -0.75); masonry(q, p, Y, l, w * 0.13 + 1.6, w * 0.37, 0.3, e.yaw, 0.14, { row: 1.2, long: 1.4 }); if ((i + f + (u > 0)) % 2 === 0) { const [g, h] = e.at(u * w, -0.55); S.block(g, Y + w * 0.14, h, w * 0.12, w * 0.26, 0.06, e.yaw, [0.55, 0.24, 0.06], { glow: true }); for (const v of [-0.25, 0.25]) { const [b, d] = e.at(u * w + v * o.w, -0.45); S.block(b, Y + w * 0.15, d, 0.16, w * 0.3, 0.16, e.yaw, 0.3); } for (const v of [0.08, 0.17]) { const [b, d] = e.at(u * w, -0.45); S.block(b, Y + w * v, d, o.w, 0.14, 0.14, e.yaw, 0.3); } } }
      for (const u of i % 2 ? [0] : [-0.27, 0.27]) { const [p, l] = e.at(u * w, 0.8); if (saint && i % 2 && Y > low && Y < high) { saint = false; const [b, d] = e.at(0, 1.35); S.part('corbel', () => { for (const [H_, W, D, y] of [[0.4, 3.2, 2.4, 0], [0.6, 2.6, 1.9, -0.4], [0.8, 1.7, 1.4, -1]]) { const [g, h] = e.at(0, 0.3 + D / 2 - 0.2); S.block(g, Y + y - H_ / 2, h, W, H_, D, e.yaw, 0.54, { b: 0.08 }); } }); saintIn(q, b, d, Y, a); continue; }
        if (Y > low - 2 && Y < high && R() < 0.85) { cluster(q, p, Y, l, { r: 0.5, n: 6, k: 1, deep: 0.45, yaw: a, light: 0, heap: 0.14 }); const [b, d] = e.at(u * w, 1.2); drip(q, b, Y + 0.02, d, n, 2.6, { drop: 3.4, deep: 0.5 }); const [g, h] = e.at(u * w, 2.1); c.w.halos.push([g, Y + 0.8, h, 2.6, 0xa86428]); } }
    }
    if (portal) { for (const s of SIDES) offsets(q, e, s * w * 0.43, w * 0.17, top, a); continue; }
    for (const s of SIDES) for (let Y = low - 8, j = 0; Y < min(top - 4, high + 12); Y += 1.5, j++) { const step = Y < high * 0.35 ? 1.5 : Y < high * 0.75 ? 1.05 : 0.7, [p, l] = e.at(s * w * 0.38, step / 2 + 0.1); S.block(p, Y + 0.75, l, w * 0.09, 1.48, step, e.yaw, 0.46 * S.R(0.85, 1.14), { b: 0.06 }); const [g, h] = e.at(s * w * 0.465, 0.35); S.block(g, Y + 0.75, h, j % 2 ? 1.5 : 0.95, 1.48, 0.7, e.yaw, 0.52 * S.R(0.88, 1.12), { b: 0.06 }); }
  }
}
// A buttress in four stages, each set back behind a sloping course from the one under it, and a pinnacle on the last. u: where on the face, w: how wide
function offsets(q, e, u, w, top, yaw) {
  const { S } = q, Y = [-11, 7, 17, 27, top - 5], D = [4.6, 3.5, 2.5, 1.5]; for (let i = 0; i < 4; i++) { const W = w * (1 - i * 0.09), d = D[i], h = Y[i + 1] - Y[i], n = round(h / 1.25), k = h / n; if (h < 2) continue; for (let j = 0; j < n; j++) { const m = j % 2 ? 2 : 1; for (let v = 0; v < m; v++) { const [x, z] = e.at(u, (d / m) * (v + 0.5)); S.block(x, Y[i] + (j + 0.5) * k, z, W + (j % 2 ? 0.1 : 0), k - 0.016, d / m - 0.012, e.yaw, 0.5 * S.R(0.84, 1.14), { b: 0.07 }); } }
    const back = D[i + 1] ?? 0.4, run = d - back, [x, z] = e.at(u, back + run / 2 + 0.1); S.block(x, Y[i + 1] + 0.42, z, W + 0.34, 0.42, hypot(run, 1) + 0.5, yaw, 0.66, { pitch: 0.66, b: 0.07 }); const [a, b] = e.at(u, d / 2 + 0.1); S.block(a, Y[i + 1] - 0.16, b, W + 0.36, 0.34, d + 0.24, e.yaw, 0.62, { b: 0.07 }); // a niche in the face of the middle stages
    if (i === 1 || i === 2) { const o = { u, y: Y[i] + 1.6, v: d - 0.02, w: W * 0.42, spring: 3, q: 0.9, orders: 1, t: 0.26, deep: 0.5, tone: 0.66, piece: 0.5, hood: false }; arch(S, e, o); jambs(S, e, o); const [g, l] = e.at(u, d + 0.03); S.block(g, o.y + 1.8, l, o.w, 3.6, 0.06, e.yaw, 0.17, { b: 0 }); } }
  const [x, z] = e.at(u, 1); S.part('pier', () => { S.block(x, top - 4.2, z, w * 0.62, 2.2, 1.5, yaw, 0.6, { b: 0.08 }); S.add(new T.CylinderGeometry(0.06, w * 0.42, 5.4, 4).rotateY(PI / 4), [x, top - 0.5, z], { r: [0, yaw, 0], tone: 0.62 }); });
}
// The great arch in the front of a tower: five orders on shafts, a window of four lights far back in it with a fire somewhere behind, a gable with a rose
// over it, and candles on its sill. It begins under the level of the floors, where only cloud is
function portalOf(q, e, w, top) {
  const { S, c } = q, front = atan2(e.at(0, 1)[0] - e.at(0, 0)[0], e.at(0, 1)[1] - e.at(0, 0)[1]), W = w * 0.44, y = -10, o = { y, w: W, spring: 25, q: 0.92, orders: 4, t: 0.56, deep: 3.4, back: 0.38, v: 1.5, tone: 0.6, piece: 1.05 }, up = rise(W, o.q), apex = y + o.spring + up, half = W / 2 + 4 * 0.56, peak = apex + 7.4, slope = (peak - (y + o.spring + 1)) / (half + 0.9);
  arch(S, e, o); jambs(S, e, o); const R = W * 0.13, ry = apex + 3.1, hole = (u, Y) => within(W, y + o.spring, o.q, 2.05)(u, Y) || hypot(u, Y - ry) < R; wall(S, e, { from: -half, to: half, y: y + o.spring, v: 1.3, d: 2.2, w: 1.7, h: 0.86, tone: 0.5, hole, top: (u) => peak - abs(u) * slope });
  // the slopes of the gable, with leaves up them, and the finial
  for (const s of SIDES) { const a = atan2(slope, 1), l = hypot(half + 0.9, (half + 0.9) * slope), n = round(l / 1.7); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, U = s * (half + 0.9) * (1 - t), Y = peak - abs(U) * slope, [x, z] = e.at(U, 1.3); S.block(x, Y + 0.2, z, l / n - 0.02, 0.5, 2.9, e.yaw, 0.7, { roll: -s * a, b: 0.09 }); const [g, k] = e.at(U * 1.03, 2.6); S.block(g, Y + 0.75, k, 0.5, 0.75, 0.5, e.yaw + 0.6, 0.74, { roll: -s * 0.5, b: 0.14 }); } } const [fx, fz] = e.at(0, 1.3); S.add(new T.CylinderGeometry(0.08, 0.5, 2.6, 6), [fx, peak + 1.4, fz], { tone: 0.72 }); S.block(fx, peak + 1.7, fz, 1.5, 0.36, 0.5, e.yaw, 0.74, { b: 0.1 });
  const ring = (r, n = 22) => Array.from({ length: n + 1 }, (_, i) => [cos((i / n) * TAU) * r, ry + sin((i / n) * TAU) * r]); bars(S, e, ring(R + 0.05), { w: 0.42, d: 2.5, v: 1.3, tone: 0.68 }); for (let i = 0; i < 6; i++) bars(S, e, [[cos(i * PI / 3) * R * 0.25, ry + sin(i * PI / 3) * R * 0.25], [cos(i * PI / 3) * R, ry + sin(i * PI / 3) * R]], { w: 0.2, d: 0.5, v: 1.3, tone: 0.7 });
  for (const s of SIDES) { const [x, z] = e.at(s * (W / 2 + 1.12), 1.6); masonry(q, x, y - 11, z, 3, 11, 4, e.yaw, 0.38, { row: 1.2, long: 1.6 }); S.block(x, y - 0.1, z, 3.3, 0.5, 4.3, e.yaw, 0.6, { b: 0.08 }); }
  // far back in it: the window, and what light still comes through
  const sill = 5.2, [bx, bz] = e.at(0, 0.34); masonry(q, bx, y, bz, W + 0.4, sill - y, 1.5, e.yaw, 0.4, { row: 1.1, long: 1.8 }); S.along(e, 1.1, sill, 0.5, 2.4, { L: W + 0.6, tone: 0.64, piece: 1.5 }); tracery(S, e, { y: sill + 0.5, w: W - 0.2, spring: y + o.spring - sill - 0.5, q: o.q, v: 1.2, bar: 0.34, tone: 0.66, detail: 2 }); for (const u of [-0.25, 0.25]) { const [x, z] = e.at(u * W, 1.2), h = y + o.spring - sill - 0.4; S.add(new T.CylinderGeometry(0.15, 0.15, h, 7), [x, sill + 0.5 + h / 2, z], { tone: 0.64 }); } for (const Y of [sill + 4, sill + 7.4]) { const [x, z] = e.at(0, 1.16); S.block(x, Y, z, W - 0.2, 0.26, 0.34, e.yaw, 0.62, { b: 0.05 }); }
  // small panes in lead, no two of one colour, and some of them gone
  { const top_ = y + o.spring, [bx, bz] = e.at(0, 0.93), high = top_ + up - sill; S.block(bx, sill + high / 2 - 0.6, bz, W - 0.3, high - 2.4, 0.08, e.yaw, 0.06, { b: 0 }); const ins = within(W, top_, o.q, 0.25), nx = round(W / 0.62), pw = W / nx, ph = 0.92; for (let Y = sill + 0.5, r = 0; Y < top_ + up; Y += ph, r++) for (let i = 0; i < nx; i++) { const u = (i + 0.5) * pw - W / 2, luck = S.R(); if (!ins(u, Y + ph / 2) || luck < 0.07) continue; const near = 1 - 0.55 * min(1, abs(Y - sill - 5) / 16), k = near * S.R(0.55, 1.15), [x, z] = e.at(u, 1.0); S.add(new T.PlaneGeometry(pw - 0.07, ph - 0.07), [x, Y + ph / 2, z], { r: [0, front, 0], tone: (luck < 0.2 ? [0.2, 0.06, 0.03] : luck < 0.34 ? [0.1, 0.1, 0.09] : luck < 0.6 ? [0.34, 0.17, 0.055] : [0.27, 0.125, 0.04]).map((v) => v * k), glow: true, jit: 0.05 }); } }
  for (const [u, n] of [[-0.3, 9], [0.02, 6], [0.3, 10]]) { const [x, z] = e.at(u * W, 1.7); cluster(q, x, sill + 0.5, z, { r: 0.7, n, k: 1.5, deep: 0.5, yaw: e.yaw, light: 0, heap: 0.16 }); const [a, b] = e.at(u * W, 2.28); drip(q, a, sill + 0.52, b, e.n, 2.6, { drop: 3.6, deep: 0.5 }); } for (const [Y, k] of [[sill + 3, 7], [sill + 9, 8]]) { const [x, z] = e.at(0, 2.6); c.w.halos.push([x, Y, z, k, 0x6e3a14]); }
}
// What a floor stands on: tall piers in courses that go down into the cloud, with pointed arches between them. e: an edge of the floor
export function footing(q, e, y, { every = 8.5, down = 24, v = -1.1 } = {}) {
  const { S, c } = q; if (e.L < 2.2) return; const n = max(1, round(e.L / every)), l = e.L / n; S.part('adrift', () => { for (let i = 0; i <= n; i++) { const [x, z] = e.at((i / n - 0.5) * e.L, v); if ((c.footed ??= []).some(([a, b]) => hypot(a - x, b - z) < 1)) continue; c.footed.push([x, z]); shaftDown(q, x, z, y - 4, down, 1.9, 2.4, e.yaw); } });
  if (l > 4.5) for (let i = 0; i < n; i++) { const o = { u: ((i + 0.5) / n - 0.5) * e.L, w: l - 2.3, spring: 0, q: 0.7, y: y - 5.4 - rise(l - 2.3, 0.7) - 0.4 }; S.part('adrift', () => { arch(S, e, { ...o, v: v + 0.5, orders: 1, t: 0.5, deep: 1.1, tone: 0.44, hood: false }); wall(S, e, { from: o.u - l / 2 + 0.6, to: o.u + l / 2 - 0.6, y: o.y, v: v + 0.4, d: 0.8, h: 1.15, w: 2.1, tone: 0.36, top: () => y - 4.7, hole: (u, Y) => within(o.w, o.y, 0.7, 0.3)(u - o.u, Y) }); }); }
}
export function shaftDown(q, x, z, y, down, w, d, yaw) { const { S } = q, n = ceil(down / 1.7); for (let i = 0; i < n; i++) { const k = 1 + (i / n) * 0.35, band_ = i % 5 === 0; S.add(new T.BoxGeometry(w * k + (band_ ? 0.4 : 0), 1.68, d * k + (band_ ? 0.4 : 0)), [x, y - (i + 0.5) * 1.7, z], { r: [0, yaw, 0], tone: (band_ ? 0.44 : 0.36) * S.R(0.86, 1.14) * (1 - (i / n) * 0.35) }); } }

/* ---------- places ---------- */
// The altar of the shrine: its cloth is wax by now, and a saint kneels in the middle of it
export function altar(q, x, z, y, w = 4, d = 1.8) {
  const { S, X } = q, R = X.R; for (const [Y, h, k, t] of [[0, 0.18, 0.5, 0.46], [0.18, 0.16, 0.2, 0.58]]) S.block(x, y + Y + h / 2, z, w - 0.2 + k * 0.4, h, d - 0.2 + k * 0.4, 0, t, { b: 0.04 }); masonry(q, x, y + 0.34, z, w - 0.5, 0.62, d - 0.6, 0, 0.5, { row: 0.62, long: 1.2 }); for (let i = 0; i < 6; i++) { const u = (i - 2.5) * (w - 0.6) / 5; S.add(new T.CylinderGeometry(0.075, 0.085, 0.6, 8), [x + u, y + 0.65, z + d / 2 - 0.26], { tone: 0.72 }); } S.block(x, y + 1.05, z, w, 0.18, d, 0, 0.74, { b: 0.05 });
  drip(q, x, y + 1.15, z + d / 2, [0, 1], w * 0.94, { drop: 0.95, near: true, deep: 0.9, warm: 0.2 }); for (const s of SIDES) drip(q, x + (s * w) / 2, y + 1.15, z, [s, 0], d * 0.9, { drop: 0.8, deep: 0.5 });
  for (let i = 0; i < 19; i++) { const u = R(-0.47, 0.47) * w; taper(q, x + u, y + 1.14, z + R(-0.4, 0.34) * d, R(0.05, 0.1), R(0.25, 0.95) * (1 - abs(u) / w), { halo: i % 3 === 0 }); } glow(q, x, y + 2, z + 1.2, 2.6, 8, 4.4); for (const s of SIDES) candelabrum(q, x + s * (w / 2 - 0.32), z - 0.25, y + 1.14, { h: 1.4 });
}
// Four clustered shafts and four gables over the altar: what is left standing of the shrine
export function canopy(q, x, z, y, w, d, h = 7.6) {
  const { S, c } = q, spring = h * 0.56, at = (u, v) => ({ x: x + (u * w) / 2, y: z + (v * d) / 2 }); for (const u of SIDES) for (const v of SIDES) { const p = at(u, v); column(q, p.x, p.y, y, 0.75, spring, 0, { wax: 0.9 }); S.part('pier', () => { S.block(p.x, y + spring + 0.72, p.y, 0.62, 1.3, 0.62, 0, 0.6, { b: 0.06 }); }); S.add(new T.CylinderGeometry(0.04, 0.42, 2.5, 4).rotateY(PI / 4), [p.x, y + spring + 2.6, p.y], { tone: 0.66 }); c.solid(p.x, p.y, 0.45, 0.45, 0, { y, h: 4 }); }
  for (const [a, b] of [[at(-1, 1), at(1, 1)], [at(-1, -1), at(1, -1)], [at(-1, -1), at(-1, 1)], [at(1, -1), at(1, 1)]]) between(q, a, b, y + spring, y + spring + hypot(b.x - a.x, b.y - a.y) * 0.62, 0.62, { crest: 0.5, tone: 0.62 });
  const crown_ = y + spring + w * 0.62 - 0.2; S.block(x, crown_, z, 0.3, 0.3, d, 0, 0.5); chandelier(q, x, z, y + 4.4, 1.7, crown_ - 0.1);
}
export { links, CHAIN };
