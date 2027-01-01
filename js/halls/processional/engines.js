// The machines of the Processional, after its sheet of props (painting 4) and the painting of the court: the press, the bell, vats of wax, the
// scales that hang everywhere, braziers and gears. q is one part of the level (S stone, X wax, M metal and wood, c the hall), y the floor.
import { spill } from '../spill.js';
import { T, TAU } from '../../gfx.js';
import { turned } from '../stone.js';
import { links } from '../wax.js';
import { bars } from '../gothic.js';
import { iron, soot, steel } from '../waxworks/forge.js';
import { blaze, flow, steam } from '../waxworks/molten.js';
import { cluster, drip, glow, mound, shelfOf, taper } from '../vigil/candles.js';
import { SIDES, masonry } from '../vigil/masonry.js';
import { brass, bronze, oak, old, pine, rubbed } from '../vigil/props.js';

const { sin, cos, PI, abs, max, min, hypot, round, floor } = Math, H = PI / 2;
export const place = (x, z, yaw) => (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v];
const CHAIN = [0.2, 0.16, 0.13], GILT = [0.46, 0.31, 0.14];
export const chain = (q, a, b, k = 0.24, sag = 0) => links(q.S, a, b, sag, k, CHAIN);

// A square section swept round the axis of a wheel. Local z is the axle
const rim = (r0, r1, d, n = 48) => turned([[r0, -d / 2], [r1, -d / 2], [r1, d / 2], [r0, d / 2], [r0, -d / 2]], n).rotateX(H);
export function gear(F, r, { d = 0.32, teeth = round(r * 15), spokes = 8, tone = iron, turn = 0 } = {}) {
  F = F.child([0, 0, 0], [0, 0, turn]); F.put(rim(r * 0.84, r * 0.95, d), [0, 0, 0], tone); F.put(rim(r * 0.8, r * 0.84, d * 0.62), [0, 0, 0], old); F.put(rim(0, r * 0.17, d * 1.5, 24), [0, 0, 0], tone); F.put(rim(0, r * 0.085, d * 2.3, 16), [0, 0, 0], steel);
  for (let i = 0; i < teeth; i++) { const a = (i / teeth) * TAU; F.box([cos(a) * r * 0.985, sin(a) * r * 0.985, 0], [r * 0.1, (TAU * r) / teeth * 0.52, d * 0.94], tone, [0, 0, a], 0.018); }
  for (let i = 0; i < spokes; i++) { const a = ((i + 0.5) / spokes) * TAU, p = [cos(a), sin(a)]; F.beam([p[0] * r * 0.14, p[1] * r * 0.14, 0], [p[0] * r * 0.86, p[1] * r * 0.86, 0], r * 0.075, d * 0.55, tone, 0.02); for (const s of SIDES) F.lathe([p[0] * r * 0.76, p[1] * r * 0.76, s * d * 0.27], [[0, 0], [r * 0.03, 0], [r * 0.022, 0.03], [0, 0.04]], steel, 8, [s * H, 0, 0]); }
}
// A thread that winds up a shaft
function thread(F, y0, y1, r, k, pitch) {
  const n = round((y1 - y0) / pitch), P = Array.from({ length: n * 14 + 1 }, (_, i) => { const a = (i / 14) * TAU; return new T.Vector3(cos(a) * r, y0 + ((y1 - y0) * i) / (n * 14), sin(a) * r); });
  F.put(new T.TubeGeometry(new T.CatmullRomCurve3(P), n * 14, k, 5), [0, 0, 0], steel);
}
const strap = (F, p, [w, h, d], t = 0.05) => { F.box(p, [w + t * 2, h, d + t * 2], iron, 0, 0.015); for (const u of [-0.33, 0.33]) F.lathe([p[0] + u * w, p[1], p[2] + d / 2 + t], [[0, 0], [0.05, 0], [0.036, 0.035], [0, 0.045]], steel, 8, [H, 0, 0]); };

// The Judgement Screw Press: twin posts on steps, a cross-head, a screw under a wheel of handles, a gear on either flank, and a bed over which
// the wax of everybody who was pressed there has run. w is its width, d its depth
export function press(q, x, z, y, w, d) {
  const { S, X, M, c } = q, R = X.R, F = M.child([x, y, z], 0), at = place(x, z, 0);
  for (let n = 0; n < 4; n++) { const W = w - n * 0.62, D = d - n * 0.42, m = round(W / 1.3), k = D / 2; for (let i = 0; i < m; i++) for (const s of SIDES) { const p = at(((i + 0.5) / m - 0.5) * W, s * k * 0.5); S.block(p[0], y + 0.1 + n * 0.2, p[1], W / m - 0.012, 0.2, k - 0.01, 0, 0.6 * R(0.86, 1.12), { b: 0.035 }); } }
  const base = 0.8, head = 9.2, P = 3.15;
  for (const s of SIDES) {
    // a post of four baulks bolted together, on an iron shoe
    for (const u of SIDES) for (const v of SIDES) F.box([s * P + u * 0.36, base + (head + 0.7 - base) / 2, v * 0.34], [0.7, head + 0.7 - base, 0.66], u * v > 0 ? oak : pine, 0, 0.035);
    strap(F, [s * P, base + 0.26, 0], [1.42, 0.6, 1.34], 0.08); for (const h of [1.9, 3.9, 5.9, 7.9]) strap(F, [s * P, h, 0], [1.42, 0.24, 1.34]);
    for (const v of SIDES) F.beam([s * P, base + 3.3, v * 0.6], [s * P, base + 0.1, v * 1.7], 0.4, 0.42, oak); F.box([s * P, base + 0.14, 0], [0.62, 0.28, 3.5], oak);
    F.beam([s * (P + 0.5), base + 2.2, 0], [s * (P + 1.25), base + 0.05, 0], 0.32, 0.4, oak);
    // the great gear on its axle, and the small one that drives it
    const g = F.child([s * (P + 1.42), 4.3, -0.15], [0, H, 0]); gear(g, 3.3, { d: 0.5, turn: 0.06 * s }); F.rod([s * (P - 0.2), 4.3, -0.15], [s * (P + 2.1), 4.3, -0.15], 0.22, steel, 14); F.rod([s * (P + 0.66), 4.3, -0.15], [s * (P + 1.1), 4.3, -0.15], 0.46, bronze, 18); F.box([s * (P + 0.82), 4.3, -0.15], [0.24, 1.3, 1.3], iron, 0, 0.05);
    const l = F.child([s * (P + 1.42), 1.5, 2.06], [0, H, 0]); gear(l, 0.52, { d: 0.46, teeth: 12, spokes: 4, tone: bronze, turn: 0.2 }); F.rod([s * (P + 0.3), 1.5, 2.06], [s * (P + 1.9), 1.5, 2.06], 0.1, steel, 10); F.beam([s * (P + 0.95), base - 0.5, 2.06], [s * (P + 0.95), 1.8, 2.06], 0.26, 0.3, oak); F.beam([s * (P + 1.88), 1.5, 2.06], [s * (P + 1.88), 2.4, 2.3], 0.1, 0.07, iron, 0.015); F.rod([s * (P + 1.8), 2.38, 2.28], [s * (P + 2.24), 2.38, 2.28], 0.055, oak, 8);
    // finials on the cross-head
    F.lathe([s * P, head + 1.5, 0], [[0, 0], [0.62, 0], [0.66, 0.1], [0.42, 0.2], [0.34, 0.34], [0.44, 0.5], [0.3, 0.64], [0, 0.7]], iron, 12);
  }
  // the cross-head, in three deep beams with their ends in iron; it swells over the nut
  for (const [v, k] of [[-0.46, oak], [0, pine], [0.46, oak]]) F.box([0, head + 0.95, v], [8.5, 1.3, 0.5], k, 0, 0.04); for (const s of SIDES) { strap(F, [s * 4.02, head + 0.95, 0], [0.44, 1.36, 1.5]); strap(F, [s * 1.45, head + 0.95, 0], [0.26, 1.36, 1.5]); strap(F, [s * P, head + 0.36, 0], [1.5, 0.22, 1.5]); }
  F.beam([-3.9, head + 1.62, 0], [0, head + 1.9, 0], 1.3, 0.2, iron); F.beam([3.9, head + 1.62, 0], [0, head + 1.9, 0], 1.3, 0.2, iron); F.lathe([0, head + 0.26, 0], [[0.4, 0], [0.86, 0], [0.92, 0.12], [0.8, 0.2], [0.8, 1.5], [0.98, 1.62], [0.98, 1.8], [0.6, 1.9], [0.4, 1.9]], bronze, 20);
  for (const s of SIDES) { let was; for (let i = 0; i <= 5; i++) { const t = (i / 5) * H, p = [s * (2.85 - 1.9 * (1 - cos(t))), head - 2.2 + 2.5 * sin(t), 0]; if (was) F.beam(was, p, 0.34, 0.5, i % 2 ? oak : pine, 0.03); was = p; } }
  // the screw and its wheel of handles
  const low = 4.1, top = 13.4; F.rod([0, low, 0], [0, top, 0], 0.42, iron, 16); thread(F, low + 0.45, top - 0.35, 0.44, 0.11, 0.36);
  const W = F.child([0, 12.35, 0], [H, 0, 0]); W.put(rim(2.35, 2.72, 0.36, 44), [0, 0, 0], iron); W.put(rim(1.5, 1.62, 0.2, 36), [0, 0, 0], old); W.put(rim(0, 0.9, 0.74, 20), [0, 0, 0], iron); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, p = [cos(a), sin(a)]; W.rod([p[0] * 0.7, p[1] * 0.7, 0], [p[0] * 3.15, p[1] * 3.15, 0], 0.13, iron, 8, 0.11); W.lathe([p[0] * 3.05, p[1] * 3.05, 0], [[0.1, 0], [0.17, 0.07], [0.14, 0.5], [0.19, 0.74], [0, 0.86]], rubbed, 8, [0, 0, a - H]); if (i % 2) W.rod([p[0] * 2.54, p[1] * 2.54, 0.15], [p[0] * 2.54, p[1] * 2.54, 0.48], 0.1, bronze, 7); } F.lathe([0, top, 0], [[0.42, 0], [0.5, 0.06], [0.24, 0.2], [0.3, 0.32], [0, 0.46]], bronze, 14);
  // the platen: a plate under two beams and a boss
  F.lathe([0, 3.92, 0], [[1.0, 0], [1.04, 0.1], [0.72, 0.24], [0.5, 0.5], [0.34, 0.6], [0, 0.6]], iron, 18); for (const v of [-0.55, 0.55]) F.box([0, 3.8, v], [4.3, 0.34, 0.34], oak); for (const u of [-1.7, 0, 1.7]) F.box([u, 3.86, 0], [0.24, 0.3, 2.0], iron, 0, 0.02); F.box([0, 3.52, 0], [4.7, 0.26, 2.3], iron, 0, 0.05); F.box([0, 3.34, 0], [4.4, 0.12, 2.1], old, 0, 0.03); for (const s of SIDES) for (const v of SIDES) F.lathe([s * 2.15, 3.64, v * 0.95], [[0, 0], [0.1, 0], [0.07, 0.07], [0, 0.09]], steel, 8);
  for (const [u, l] of [[-1.7, 1.5], [0.3, 2.2], [1.8, 1.0]]) drip(q, x + u, y + 3.66, z + 1.14, [0, 1], l, { drop: 0.7, near: true, deep: 0.3, out: 0.05, warm: 0.2 });
  // chains from the cross-head hold it up when the screw is slack
  for (const s of SIDES) for (const v of SIDES) chain(q, [x + s * 1.98, y + 3.62, z + v * 0.8], [x + s * 1.98, y + head + 0.45, z + v * 0.6], 0.2);
  // the bed, and the wax on it
  masonry(q, x, y + base, z, 5.0, 0.95, 2.5, 0, 0.5, { row: 0.48, long: 1.25 }); S.along(c.edge([x - 2.6, z], [x + 2.6, z], [0, 1], { y }), 0, y + base + 0.95, 0.24, 2.76, { tone: 0.66, piece: 1.3 });
  const Y = y + base + 1.19; mound(q, x, Y - 0.02, z, 5.0, 2.55, 0.34, { heat: 0.3 }); mound(q, x - 0.9, Y + 0.1, z + 0.1, 2.4, 1.6, 0.34, { heat: 0.36 }); mound(q, x + 1.3, Y + 0.08, z - 0.2, 1.8, 1.5, 0.28, { heat: 0.33 });
  for (const [u, l, dr] of [[-1.75, 1.7, 1.05], [-0.1, 1.8, 0.72], [1.7, 1.75, 1.15]]) { drip(q, x + u, Y + 0.01, z + 1.4, [0, 1], l, { drop: dr, near: true, deep: 0.7, out: 0.12, warm: 0.22, each: 0.2 }); }
  for (const s of SIDES) drip(q, x + s * 2.62, Y + 0.01, z + 0.2, [s, 0], 1.7, { drop: 1.0, near: true, deep: 0.5, out: 0.1, warm: 0.2 });
  for (const [u, r] of [[-1.7, 0.9], [1.75, 1.0], [0.2, 0.6]]) mound(q, x + u, y + base, z + 1.62, r * 1.9, 0.6, 0.12, { heat: 0.2 });
  for (const [u, v, n, h] of [[-4.65, 1.85, 8, 0.75], [4.7, 1.8, 9, 0.8]]) { const lvl = y + 0.2 * 1; cluster(q, x + u, lvl, z + v, { r: 0.4, n, k: h, deep: 0.7, light: 1.2 }); }
  for (let i = 0; i < 9; i++) { const u = (i / 8 - 0.5) * 8.4; if (abs(u) > 0.6) taper(q, x + u, y + 0.4, z + d / 2 - 0.62, R(0.06, 0.1), R(0.2, 0.62), { halo: i % 2 === 0 }); } shelfOf(q, (u, v) => [x + u, z + 0.34 + v], y + head + 1.5, [0, 1], 5.6, { each: 2.4, k: 0.8, drop: 0.7, light: 0 });
  glow(q, x, y + 2.6, z + 1.9, 2.4, 8, 2.4);
}

/* ---------- bronze that hangs ---------- */
let casting;
const cast = () => (casting ??= turned([[0.45, 0], [0.5, 0.0], [0.497, 0.035], [0.452, 0.09], [0.44, 0.1], [0.445, 0.12], [0.41, 0.17], [0.372, 0.26], [0.345, 0.37], [0.327, 0.5], [0.316, 0.6], [0.325, 0.615], [0.325, 0.635], [0.31, 0.65], [0.306, 0.715], [0.318, 0.725], [0.316, 0.75], [0.29, 0.785], [0.235, 0.825], [0.14, 0.85], [0, 0.856]], 48));
let hollow; const inside = () => (hollow ??= turned([[0, 0.8], [0.2, 0.77], [0.27, 0.68], [0.3, 0.45], [0.36, 0.2], [0.45, 0]], 36));
// A bell of height h. y is its lip and top where its chains are made fast
export function bell(q, x, z, y, { h = 4.5, top = y + h + 5, wax = true } = {}) {
  const { M, X } = q, F = M.child([x, y, z], 0.3); F.put(cast().clone().scale(h, h, h), [0, 0, 0], bronze); F.put(inside().clone().scale(h, h, h), [0, 0, 0], old);
  for (const [r, Y, t] of [[0.482, 0.06, 0.007], [0.366, 0.285, 0.006], [0.356, 0.325, 0.004]]) F.ring([0, Y * h, 0], r * h, t * h, rubbed, [H, 0, 0], 48, 5);
  for (let i = 0; i < 34; i++) { const a = (i / 34) * TAU, k = 0.6 + 0.4 * abs(sin(i * 5.3)); if (i % 9 === 8) continue; F.child([0, 0.682 * h, 0], a).box([0, 0, 0.311 * h], [0.022 * h * k, 0.036 * h, 0.012 * h], rubbed, 0, 0.006); } // what was cast round its shoulder
  for (let i = 0; i < 4; i++) { const G = F.child([0, 0, 0], i * H + 0.4); G.lathe([0, 0.44 * h, 0.333 * h], [[0, 0], [0.036 * h, 0], [0.03 * h, 0.008 * h], [0, 0.012 * h]], rubbed, 16, [H - 0.1, 0, 0]); }
  F.rod([0, 0.7 * h, 0], [0.012 * h, 0.03 * h, 0], 0.016 * h, iron, 8); F.lathe([0.012 * h, -0.075 * h, 0], [[0, 0], [0.035 * h, 0.01 * h], [0.06 * h, 0.05 * h], [0.055 * h, 0.09 * h], [0.024 * h, 0.13 * h], [0, 0.14 * h]], iron, 14);
  // the crown it hangs by
  for (let i = 0; i < 4; i++) F.child([0, 0, 0], i * H).put(new T.TorusGeometry(0.06 * h, 0.016 * h, 7, 16, PI).scale(1, 1.7, 1), [0.055 * h, 0.835 * h, 0], bronze); F.rod([0, 0.84 * h, 0], [0, 0.96 * h, 0], 0.03 * h, bronze, 10); F.ring([0, 0.985 * h, 0], 0.05 * h, 0.017 * h, iron, [0, 0, 0], 20, 7);
  for (const s of SIDES) chain(q, [x + s * 0.03 * h, y + 0.97 * h, z], [x + s * 0.09 * h, top, z], 0.07 * h);
  if (!wax) return; const R = X.R; for (const [a, l, dr] of [[0.2, 0.32, 0.22], [1.0, 0.24, 0.14], [2.6, 0.2, 0.1], [5.4, 0.3, 0.18]]) { const n = [sin(a), cos(a)]; drip(q, x + n[0] * 0.478 * h, y + 0.05 * h, z + n[1] * 0.478 * h, n, l * h, { drop: dr * h, near: true, warm: 0.12, out: 0.05, deep: 0.03 * h, each: 0.2 }); X.strand([0, 0.2, 0.5, 0.8, 1].map((t) => { const Y = 0.62 - 0.56 * t, r = 0.322 + 0.16 * t ** 2.2; return [x + sin(a + 0.05 * sin(t * 6)) * r * h, y + Y * h, z + cos(a + 0.05 * sin(t * 6)) * r * h]; }), (t) => (0.018 + 0.02 * t) * h * R(0.8, 1.1), 0.12, 7); }
}
// A pan of brass on three chains that meet in a ring. top: where the long chain above it ends
export function pan(q, x, z, y, { r = 0.95, top, drop = 2.4, load } = {}) {
  const { M, c } = q, F = M.child([x, y, z], 0.4 + x), k = r; F.lathe([0, -0.32 * k, 0], [[0, 0], [0.3 * k, 0.02 * k], [0.66 * k, 0.12 * k], [0.93 * k, 0.29 * k], [1.0 * k, 0.33 * k], [0.96 * k, 0.35 * k], [0.88 * k, 0.3 * k], [0.6 * k, 0.15 * k], [0, 0.06 * k]], bronze, 32); F.ring([0, 0.01, 0], 0.98 * k, 0.035 * k, brass, [H, 0, 0], 36, 6);
  for (let i = 0; i < 3; i++) { const p = F.world([sin((i * TAU) / 3) * 0.96 * k, 0, cos((i * TAU) / 3) * 0.96 * k]); F.ring([sin((i * TAU) / 3) * 0.99 * k, 0.05, cos((i * TAU) / 3) * 0.99 * k], 0.07 * k, 0.02 * k, iron, [0, (i * TAU) / 3, 0], 10, 5); chain(q, p, [x + (p[0] - x) * 0.09, y + drop, z + (p[2] - z) * 0.09], 0.12 * max(1, k)); }
  F.lathe([0, drop - 0.1, 0], [[0, 0], [0.16, 0.02], [0.19, 0.1], [0.1, 0.2], [0.05, 0.34], [0, 0.36]], bronze, 12); if (top) chain(q, [x, y + drop + 0.2, z], [x, top, z], 0.22);
  if (load === 'weights') for (const [a, s] of [[0.3, 0.3], [2.4, 0.22], [4.3, 0.26]]) weight(F.child([sin(a) * 0.38 * k, -0.22 * k, cos(a) * 0.38 * k], 0), s * k); else if (load !== 'none') { mound(q, x, y - 0.24 * k, z, 1.1 * k, 1.0 * k, 0.12, { heat: 0.2 }); for (let i = 0; i < 4; i++) taper(q, x + sin(i * 1.7) * 0.34 * k, y - 0.2 * k, z + cos(i * 1.7) * 0.34 * k, 0.07, q.X.R(0.2, 0.5), { halo: !i, floor: null }); }
}
export function weight(F, k) { F.lathe([0, 0, 0], [[0, 0], [k * 0.9, 0], [k, k * 0.12], [k * 0.94, k * 0.24], [k * 0.72, k * 1.3], [k * 0.78, k * 1.42], [k * 0.5, k * 1.6], [0, k * 1.64]], iron, 14); F.ring([0, k * 1.82, 0], k * 0.3, k * 0.085, steel, [0, 0.4, 0], 14, 6); F.ring([0, k * 0.82, 0], k * 0.85, k * 0.035, rubbed, [H, 0, 0], 20, 5); }

// The giant weigh-beam: a post of stone with an iron fork, a beam of gilded bronze 19 m long and a pan at either end
export function weighbeam(q, x, z, y, half = 9.4) {
  const { S, M, X } = q, F = M.child([x, y, z], 0), top = 6.4, arm = half - 0.9; for (const [Y, h, w, t] of [[0, 0.34, 2.8, 0.5], [0.34, 0.24, 2.4, 0.66], [0.58, 1.6, 1.75, 0.56], [2.18, 1.6, 1.6, 0.6], [3.78, 0.22, 2.0, 0.72], [4.0, 0.3, 2.3, 0.78]]) S.block(x, y + Y + h / 2, z, w, h, w, 0, t, { b: 0.05 });
  for (const v of SIDES) { F.beam([0, 4.2, v * 0.5], [0, top + 0.5, v * 0.5], 0.5, 0.2, iron); F.lathe([0, top, v * 0.6], [[0, 0], [0.3, 0], [0.26, 0.08], [0, 0.12]], brass, 16, [v * H, 0, 0]); } F.rod([0, top, -0.65], [0, top, 0.65], 0.17, steel, 12);
  // the beam: deep in the middle, drawn out to hooks, pierced along its length, and hanging a little to the heavy side
  const B = F.child([0, top, 0], [0, 0, -0.045]), up = (u) => 0.24 + 0.66 * (1 - abs(u) / arm) ** 1.4; for (const s of SIDES) for (let i = 0; i < 9; i++) { const a = (i / 9) * arm, b = ((i + 1) / 9) * arm; for (const e of SIDES) B.beam([s * a, e * up(a), 0], [s * b, e * up(b), 0], 0.32, 0.2, GILT, 0.02); if (i % 2 === 0 || i > 5) B.beam([s * a, -up(a), 0], [s * b, up(b), 0], 0.14, 0.1, bronze, 0.01); else B.ring([s * (a + b) / 2, 0, 0], up((a + b) / 2) * 0.8, 0.07, brass, 0, 18, 5); }
  B.lathe([0, 0, -0.2], [[0, 0], [1.02, 0], [1.1, 0.08], [1.1, 0.32], [1.02, 0.4], [0, 0.4]], bronze, 32, [H, 0, 0]); B.ring([0, 0, 0.22], 0.76, 0.06, brass, 0, 28, 5); B.beam([0, 0.5, 0], [0, 1.9, 0], 0.16, 0.08, brass, 0.02); B.lathe([0, 1.8, 0], [[0.1, 0], [0.16, 0.1], [0.04, 0.3], [0, 0.5]], brass, 8);
  for (const s of SIDES) { const e = B.world([s * arm, 0, 0]); B.ring([s * (arm + 0.12), -0.12, 0], 0.17, 0.05, iron, 0, 16, 6); const Y = s > 0 ? y + 1.3 : y + 2.3; pan(q, e[0] + s * 0.12, e[2], Y, { r: 1.75, drop: e[1] - Y - 0.55, load: s > 0 ? 'weights' : 'candles' }); }
  for (const s of SIDES) { drip(q, x + s * 0.5, y + 4.3, z + 1.15, [0, 1], 1.0, { drop: 1.9, near: true, warm: 0.17, deep: 0.3 }); for (let i = 0; i < 3; i++) taper(q, x + s * (0.45 + i * 0.14), y + 4.3, z + 0.8 + 0.12 * (i % 2), X.R(0.05, 0.09), X.R(0.2, 0.5), { halo: !i }); } glow(q, x, y + 4.9, z + 1.6, 2.2, 9, 2.4); for (const s of SIDES) glow(q, x + s * arm * 0.9, y + 3.6, z + 1.4, 1.5, 7, 1.2);
}

/* ---------- stone that holds wax ---------- */
// The great vat: a pool of molten wax in a basin of dark stone, as long as a wall. Its corners are cut off, its lip is thick and worn, and on the side
// of the floor it runs over through two spouts. y: its foot, h: to its lip. x, z: its middle. spouts: [how far from the middle, how wide]
export function basin(q, x, z, y, w, d, h, { spouts = [] } = {}) {
  const { S, X, M, c } = q, R = S.R, t = 0.56, dark = 0.27, lip = 0.38, top = y + h, level = top - 0.14, cut = 1.1, front = z + d / 2, P = (o) => [[-w / 2 + cut, d / 2], [w / 2 - cut, d / 2], [w / 2, d / 2 - cut], [w / 2, -d / 2 + cut], [w / 2 - cut, -d / 2], [-w / 2 + cut, -d / 2], [-w / 2, -d / 2 + cut], [-w / 2, d / 2 - cut]].map(([u, v]) => { const l = hypot(u / (w / 2), v / (d / 2)) || 1; void l; return [x + u - Math.sign(u) * o, z + v - Math.sign(v) * o]; }), out = P(0);
  out.forEach((a, i) => { // the eight sides, leaning in a little towards the top
    const b = out[(i + 1) % 8], L = hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = (m[0] - x) * n[0] + (m[1] - z) * n[1] > 0 ? 1 : -1, N = n.map((v) => v * s), yaw = Math.atan2(N[0], N[1]), T_ = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], on = (u, v) => [m[0] + T_[0] * u + N[0] * v, m[1] + T_[1] * u + N[1] * v], rows = max(3, round((h - lip - 0.3) / 0.52)), k = (h - lip - 0.3) / rows;
    for (let r = 0; r < rows; r++) { const g = max(1, round(L / 1.5)), off = r % 2 ? 0.5 : 0; for (let j = 0; j < g + (off ? 1 : 0); j++) { const u0 = max(0, (j - off) / g), u1 = min(1, (j + 1 - off) / g), p = on(((u0 + u1) / 2 - 0.5) * L, -t / 2 + 0.12 - r * 0.05); S.block(p[0], y + 0.3 + (r + 0.5) * k, p[1], (u1 - u0) * L - 0.014, k - 0.014, t + 0.06, yaw, dark * R(0.8, 1.2), { b: 0.05 }); } }
    { const g = max(1, round(L / 1.7)); for (let j = 0; j < g; j++) { const u = ((j + 0.5) / g - 0.5) * L; let p = on(u, -t / 2 + 0.26); S.block(p[0], y + 0.15, p[1], L / g - 0.012, 0.3, t + 0.3, yaw, dark * 1.3, { b: 0.06 }); if (i === 0 && spouts.some(([o, W]) => abs(u - o) < L / g / 2 + W / 2 - 0.3)) continue; p = on(u, -t / 2 + 0.1); S.block(p[0], top - lip / 2 + R(-0.015, 0.015), p[1], L / g - 0.012 + (L < 3 ? 0.3 : 0), lip, t + 0.26, yaw, dark * 1.5 * R(0.88, 1.12), { b: 0.13 }); p = on(u, -0.02); S.block(p[0], top - lip - 0.07, p[1], L / g - 0.012, 0.16, 0.34, yaw, dark * 1.15, { b: 0.04 }); } }
    // on the long side to the floor: half piers, and between them a blind arch each
    if (N[1] > 0.9) { const g = round(L / 2.3), l = L / g; for (let j = 0; j <= g; j++) { const p = on((j / g - 0.5) * L * 0.985, 0.2); S.block(p[0], y + (h - lip) / 2, p[1], 0.44, h - lip, 0.34, yaw, dark * 1.3 * R(0.9, 1.1), { b: 0.06 }); } void l; }
  });
  // the pool, with a dark skin where it cools along the stone
  const s0 = new T.Shape(P(t * 0.7).map(([a, b]) => new T.Vector2(a - x, -(b - z)))); M.put(new T.ShapeGeometry(s0).rotateX(-H), [x, level - 0.09, z], soot); flow(c, [x, level, z], d - 2 * t, w - 2 * cut - 0.2, H, 0.3, undefined, 0.55); for (const s of SIDES) flow(c, [x + s * (w / 2 - cut / 2 - t * 0.62), level - 0.004, z], cut + 0.1, d - 2 * cut, 0, 0.3, undefined, 0.3);
  if (!S.fit) for (let i = 0; i < 34; i++) { const e = i % 2 ? 1 : -1, u = (i / 33 - 0.5) * (w - 2 * cut), v = e * (d / 2 - t - R(0.02, 0.3)); S.add(new T.CylinderGeometry(R(0.16, 0.5), R(0.2, 0.55), 0.03, 7), [x + u, level + 0.012, z + v], { r: [0, R(6), 0], tone: [0.2, 0.1, 0.045] }); }
  // two spouts through the lip, each a trough on a corbel
  for (const [o, W] of spouts) { S.block(x + o, level - 0.24, front + 0.18, W + 0.5, 0.3, 1.5, 0, dark * 1.6, { b: 0.08 }); for (const s of SIDES) S.block(x + o + s * (W / 2 + 0.16), level + 0.05, front + 0.14, 0.3, 0.52, 1.5, 0, dark * 1.6, { b: 0.1 }); S.block(x + o, level - 0.62, front + 0.28, W + 0.2, 0.5, 0.8, 0, dark * 1.3, { b: 0.1 }); S.block(x + o, level - 1.06, front + 0.18, W - 0.2, 0.44, 0.5, 0, dark * 1.2, { b: 0.1 }); flow(c, [x + o, level + 0.02, front + 0.05], W, 1.9, 0, 0.8, undefined, 0.3); }
  // it seethes: blisters of wax on it, each with a bright crown
  if (!S.fit) for (let i = 0; i < 22; i++) { const r = R(0.1, 0.3), u = R(-0.46, 0.46) * (w - 2 * cut), v = R(-0.36, 0.36) * (d - 2 * t); S.add(new T.SphereGeometry(r, 9, 4, 0, TAU, 0, H).scale(1, 0.7, 1), [x + u, level + 0.01, z + v], { tone: [1.1, 0.55, 0.13], glow: true, jit: 0.1 }); }
  // the gallows over it, that candles are dipped from: two posts on the ends of the basin, a beam with its braces, and the frames that hang on chains
  { const F = M.child([x, top, z], 0), E = w / 2 - 0.62, Y = 5.0, WOOD = [0.2, 0.135, 0.085], band = [0.13, 0.12, 0.12], wax = [0.72, 0.6, 0.42];
    for (const s of SIDES) { F.box([s * E, 0.12, 0], [1.15, 0.26, 1.5], [0.16, 0.15, 0.145]); F.box([s * E, Y / 2 + 0.2, 0], [0.5, Y, 0.5], WOOD); for (const h of [0.5, Y - 0.7]) F.box([s * E, h, 0], [0.58, 0.2, 0.58], band); F.beam([s * E, Y - 1.5, 0], [s * (E - 1.6), Y + 0.05, 0], 0.3, 0.3, WOOD); for (const q of SIDES) F.beam([s * E, 1.5, q * 0.12], [s * E, 0.24, q * 0.66], 0.24, 0.24, WOOD); }
    F.box([0, Y + 0.42, 0], [2 * E + 1.5, 0.56, 0.52], WOOD); for (const u of [-5, -2.4, 0.2, 2.8, 5.2]) F.box([u, Y + 0.42, 0], [0.16, 0.64, 0.6], band);
    for (const [u, low] of [[-4.6, 1.5], [0, 0.95], [4.6, 1.9]]) { for (const s of SIDES) { F.rod([u + s * 0.9, Y + 0.2, 0], [u + s * 0.9, low + 0.1, 0], 0.035, band, 6); F.ring([u + s * 0.9, Y + 0.1, 0], 0.12, 0.035, band, [0, H, 0], 12, 5); } for (const v of [-0.5, 0.5]) F.rod([u - 1.2, low, v], [u + 1.2, low, v], 0.055, WOOD, 7); for (const s of SIDES) F.rod([u + s * 0.9, low, -0.56], [u + s * 0.9, low, 0.56], 0.055, WOOD, 7); for (let i = 0; i < 9; i++) for (const v of [-0.5, 0.5]) { const X_ = u + (i / 8 - 0.5) * 2.1, l = 1.0 + 0.1 * sin(i * 5 + v); F.rod([X_, low, v], [X_, low - l, v], 0.075, wax, 7); } } }
  for (let i = 0; i < 7; i++) { const u = ((i + 0.5) / 7 - 0.5) * (w - 2.4); steam(c, [x + u, level + 0.1, z + 0.5 * sin(i * 2.4)], 1.5 + 0.4 * sin(i * 1.9), 5.4 + 1.6 * sin(i * 3.1)); c.w.halos.push([x + u, level + 0.4, z, 3.2, 0xff9a34]); if (i % 2) c.w.lamps.push([x + u, level + 1, z, 1.1, q.y, 0xffa040, 9]); }
  // what ran over and set, thick and brown with soot, and candles at its corners
  for (const [u, l, k] of [[-6.6, 1.3, 1.2], [-1.4, 1.9, 0.8], [1.2, 0.9, 1.35], [6.5, 1.4, 1.0]]) drip(q, x + u, top + 0.01, front + 0.14, [0, 1], l, { drop: k, near: true, deep: 0.5, out: 0.12, warm: 0.2 }); for (const s of SIDES) for (const v of SIDES) cluster(q, x + s * (w / 2 - 0.9), top, z + v * (d / 2 - 0.75), { r: 0.34, n: 6, k: 0.75, light: v > 0 ? 0.8 : 0 }); void X;
}
// A trough. fill: 'wax' that has set, 'plate' with the print of somebody's armour in it, 'water', or 'molten'
export function vat(q, x, z, y, w, d, h, yaw = 0, { fill = 'wax', lit = true, tone = 0.52 } = {}) {
  const { S, M, X, c } = q, R = X.R, at = place(x, z, yaw), t = min(0.34, d * 0.2), box = (u, Y, v, W, h_, D, k, more) => S.block(...((p) => [p[0], y + Y + h_ / 2, p[1]])(at(u, v)), W, h_, D, yaw, tone * k, { b: 0.04, ...more });
  const lip = 0.2, level = h - (fill === 'water' ? 0.22 : fill === 'molten' ? 0.1 : 0.05);
  { const m = max(1, round(w / 1.5)); for (let i = 0; i < m; i++) box(((i + 0.5) / m - 0.5) * (w + 0.2), 0, 0, (w + 0.2) / m - 0.012, 0.2, d + 0.2, 0.92); }
  for (const s of SIDES) { masonry(q, ...((p) => [p[0], y + 0.2, p[1]])(at(0, s * (d - t) / 2)), w, h - lip - 0.2, t, yaw, tone * 0.94, { row: 0.42, long: 1.1 }); masonry(q, ...((p) => [p[0], y + 0.2, p[1]])(at(s * (w - t) / 2, 0)), d - 2 * t - 0.01, h - lip - 0.2, t, yaw + H, tone * 0.94, { row: 0.42, long: 1.1 }); }
  { const m = max(2, round(w / 1.35)); for (const s of SIDES) { for (let i = 0; i < m; i++) box(((i + 0.5) / m - 0.5) * (w + 0.16), h - lip, s * ((d - t) / 2 + 0.02), (w + 0.16) / m - 0.012, lip, t + 0.14, 1.28); box(s * ((w - t) / 2 + 0.02), h - lip, 0, t + 0.14, lip, d - 2 * t, 1.24); } }
  if (h > 1 && w > 3) for (const s of SIDES) { const m = round(w / 1.1); for (let i = 0; i < m; i++) { const u = ((i + 0.5) / m - 0.5) * (w - 0.3); box(u, 0.28, s * (d / 2 + 0.01), (w / m) * 0.62, h - lip - 0.44, 0.05, 0.62, { b: 0.012 }); } for (let i = 0; i <= m; i++) box((i / m - 0.5) * (w - 0.3), 0.2, s * (d / 2 + 0.04), 0.13, h - lip - 0.2, 0.1, 1.16, { b: 0.02 }); }
  const W = w - 2 * t, D = d - 2 * t, F = M.child([x, y, z], yaw);
  if (fill === 'water') { F.box([0, level - 0.03, 0], [W + 0.04, 0.05, D + 0.04], [0.022, 0.028, 0.038], 0, 0); for (let i = 0; i < 3; i++) { const p = at(R(-0.4, 0.4) * W, R(-0.3, 0.3) * D); mound(q, p[0], y + level - 0.012, p[1], R(0.2, 0.6), R(0.2, 0.4), 0.02, { yaw, heat: 0.06 }); } }
  else if (fill === 'molten') { F.box([0, level - 0.2, 0], [W + 0.04, 0.06, D + 0.04], soot, 0, 0); if (W > D) flow(c, [x, y + level, z], D, W, yaw + H, 0.35, undefined, 0.45); else flow(c, [x, y + level, z], W, D, yaw, 0.35, undefined, 0.45); const m = max(1, round(W / 3.4)); for (let i = 0; i < m; i++) { const p = at(((i + 0.5) / m - 0.5) * W, 0); steam(c, [p[0], y + level + 0.1, p[1]], min(1.1, D * 0.4), R(2.6, 4)); c.w.halos.push([p[0], y + level + 0.3, p[1], 3.4, 0xff9a34]); c.w.lamps.push([p[0], y + level + 0.7, p[1], 0.7, q.y, 0xffa040, 9]); } }
  else { X.grid(10, 22, (a, b) => { const u = (b - 0.5) * W, v = (a - 0.5) * D, e = min(1, 9 * min(a, 1 - a, b, 1 - b)), p = at(u, v); return [p[0], y + level + (fill === 'plate' ? -0.1 * e * body(u / W, v / D) : 0.045 * sin(u * 2.1 + x) * sin(v * 3.7 + z) * e) + 0.035 * (1 - e), p[1], fill === 'plate' ? 0.24 - 0.1 * e * body(u / W, v / D) : 0.23 + 0.05 * sin(u * 3 + v * 5)]; }); if (fill === 'plate') figure(q, at, y + level - 0.04, W, D, yaw); }
  // where it was overfilled
  if (fill !== 'water') for (const s of SIDES) { const n = [sin(yaw) * s, cos(yaw) * s], m = round(w / 2.6); for (let i = 0; i < m; i++) if (R() < (s > 0 ? 0.85 : 0.5)) { const p = at(((i + R(0.3, 0.7)) / m - 0.5) * w, s * (d / 2 + 0.05)); drip(q, p[0], y + h + 0.005, p[1], n, R(0.8, 1.6), { drop: h * R(0.6, 0.95), near: true, deep: t + 0.1, warm: fill === 'molten' ? 0.5 : 0.17 }); } }
  if (lit) { const n = max(2, round(w * 1.1)); for (let i = 0; i < n; i++) { const s = R() < 0.6 ? 1 : -1, p = at((R() - 0.5) * (w - 0.3), s * (d - t) / 2); taper(q, p[0], y + h, p[1], R(0.05, 0.09), R(0.14, 0.46), { halo: i % 2 === 0 }); } const p = at(R(-0.3, 0.3) * w, d / 2 + 0.3); glow(q, p[0], y + h + 0.4, p[1], 1.2, 4.6, 1.8); }
}
// The print of a knight in the wax: how deep it is at u along and v across, both from -0.5 to 0.5
const body = (u, v) => { const g = (a, b, r, s) => Math.exp(-(((u - a) / r) ** 2) - ((v - b) / s) ** 2); return min(1, g(-0.37, 0, 0.05, 0.12) + g(-0.15, 0, 0.14, 0.24) + g(0.2, 0.11, 0.2, 0.09) + g(0.2, -0.11, 0.2, 0.09) + 0.7 * (g(-0.1, 0.33, 0.14, 0.06) + g(-0.1, -0.33, 0.14, 0.06))); };
function figure(q, at, y, W, D, yaw) { for (const [u, v, r, l, k] of [[-0.37, 0, 0.13, 0.05, 1], [-0.14, 0, 0.24, 0.13, 1], [0.13, 0.11, 0.09, 0.1, 1], [0.13, -0.11, 0.09, 0.1, 1], [0.31, 0.11, 0.075, 0.09, 1], [0.31, -0.11, 0.075, 0.09, 1], [-0.11, 0.33, 0.06, 0.12, 1], [-0.11, -0.33, 0.06, 0.12, 1]]) { const p = at(u * W, v * D); mound(q, p[0], y - 0.03, p[1], l * W * 2, r * D * 2, 0.1 * k, { yaw, heat: 0.27 }); } }

/* ---------- fire ---------- */
// The rim brazier: a bowl of copper with rings for handles, on six bent legs of iron
export function brazier(q, x, z, y, { r = 1.1, h = 1.6 } = {}) {
  const { M, c } = q, F = M.child([x, y, z], 0.26), b = h - r * 0.62; F.lathe([0, b, 0], [[0, 0], [0.34, 0.02], [0.68, 0.17], [0.92, 0.4], [1.0, 0.58], [1.05, 0.6], [1.05, 0.68], [0.97, 0.68], [0.9, 0.56], [0.6, 0.36], [0, 0.32]].map(([a, v]) => [a * r, v * r]), [0.4, 0.17, 0.08], 32); for (const [a, v, t] of [[1.03, 0.64, 0.045], [0.93, 0.42, 0.024]]) F.ring([0, b + v * r, 0], a * r, t * r, bronze, [H, 0, 0], 36, 6);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, p = (R, Y) => [sin(a) * R * r, Y, cos(a) * R * r]; F.rod(p(0.66, b + 0.1 * r), p(0.42, b * 0.55), 0.06 * r, iron, 7); F.rod(p(0.42, b * 0.55), p(0.72, 0.05), 0.055 * r, iron, 7); F.lathe(p(0.74, 0), [[0, 0], [0.13 * r, 0], [0.13 * r, 0.05], [0.05, 0.1], [0, 0.1]], iron, 8); } for (const [R, Y] of [[0.46, b * 0.55], [0.62, b * 0.24]]) F.ring([0, Y, 0], R * r, 0.035 * r, iron, [H, 0, 0], 24, 5);
  for (const s of SIDES) { F.lathe([s * 1.03 * r, b + 0.5 * r, 0], [[0, 0], [0.1 * r, 0], [0.07 * r, 0.07 * r], [0, 0.09 * r]], bronze, 10, [0, 0, -s * H]); F.ring([s * 1.12 * r, b + 0.34 * r, 0], 0.17 * r, 0.03 * r, bronze, [0, H, 0], 18, 6); }
  for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 0.75 * r * Math.sqrt(i / 16); F.box([sin(a) * d, b + 0.5 * r + 0.06 * sin(i * 5), cos(a) * d], [0.24 * r, 0.16 * r, 0.2 * r], i % 3 ? soot : [1.6, 0.36, 0.05], [i, i * 2, i], 0.03); } blaze(c, x, y + h + 0.24 * r, z, 0.52 * r); if (abs(c.lay.ground(x, z) - y) < 0.1) spill(c.w, x, y, z, 7.5 * r, { power: 1 });
}
// A gear as tall as a house on a pillar of its own, part of what turned the press
export function millwheel(q, x, z, y, r, up, pillar) {
  const { M, S } = q; masonry(q, pillar.x, y - 3.2, pillar.z, pillar.w, up + 5.2, pillar.d, 0, 0.46, { row: 0.7, long: 1 }); S.block(pillar.x, y + up + 2.2, pillar.z, pillar.w + 0.5, 0.4, pillar.d + 0.4, 0, 0.68, { b: 0.07 }); const F = M.child([x, y + up, z], 0); gear(F, r, { d: 0.55, spokes: r > 4.5 ? 10 : 8 }); F.rod([0, 0, pillar.z - z - 0.1], [0, 0, 0.75], 0.32, steel, 16); F.lathe([0, 0, 0.42], [[0, 0], [0.8, 0], [0.7, 0.18], [0.3, 0.3], [0, 0.32]], bronze, 20, [H, 0, 0]);
}
// The bracket cranes round the hall of measures: a post in iron shoes, an arm with quatrefoils under it, and the pan that hangs from its end
export function crane(q, foot, end, y, top) {
  const { M, S, c } = q, dx = end.x - foot.x, dz = end.y - foot.y, L = hypot(dx, dz), yaw = Math.atan2(-dz, dx), F = M.child([foot.x, y, foot.y], yaw); S.block(foot.x, y + 0.22, foot.y, 1.3, 0.44, 1.3, yaw, 0.6, { b: 0.06 });
  F.box([0, 0.44 + (top - 0.1) / 2, 0], [0.56, top - 0.1, 0.56], oak); for (const h of [0.7, 2.6, top - 1.9, top - 0.4]) strap(F, [0, h, 0], [0.56, 0.2, 0.56]); F.box([L / 2 - 0.2, top, 0], [L + 1.6, 0.42, 0.4], oak); for (const u of [-0.5, L * 0.5, L + 0.3]) strap(F, [u, top, 0], [0.24, 0.42, 0.4], 0.035); F.lathe([0, top + 0.2, 0], [[0.3, 0], [0.34, 0.1], [0.16, 0.24], [0.22, 0.4], [0, 0.6]], iron, 10);
  // tracery of iron in the corner under the arm
  const k = min(L * 0.72, 3.2), low = top - k * 0.85; F.beam([0.2, low, 0], [k, top - 0.25, 0], 0.2, 0.26, oak); const o = (u, v, r) => { for (let i = 0; i < 4; i++) { const a = i * H + PI / 4; F.ring([u + cos(a) * r * 0.48, v + sin(a) * r * 0.48, 0], r * 0.44, 0.032, iron, 0, 14, 5); } F.ring([u, v, 0], r, 0.045, iron, 0, 24, 6); }; o(k * 0.36, top - 0.28 - k * 0.24, k * 0.22); if (L > k + 0.8) for (let u = k + 0.25; u < L - 0.3; u += 0.62) o(u, top - 0.48, 0.24);
  F.ring([L, top - 0.3, 0], 0.16, 0.05, iron, [0, H, 0], 14, 6); const [x, , z] = F.world([L, 0, 0]); pan(q, x, z, y + 3.0, { r: 1.8, drop: top - 3.0 - 0.75, load: 'candles' }); if (L > 3) { const p = F.world([L * 0.55, top - 0.2, 0]); chain(q, [p[0], p[1] - 2.2, p[2]], p, 0.2); F.ring([L * 0.55, top - 2.5, 0], 0.16, 0.05, iron, 0, 14, 6); }
}
export { bars, floor };
