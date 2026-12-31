// Type cast in brass: the three great plates of The Index (sheet 04 of The Catalogue), the gallery of drawers they hang before, and the
// letters over the gates. Every letter is drawn as a cutter would cut it, with thick and thin strokes and bracketed serifs.
import { T } from '../../../gfx.js';
import * as M from './catalogue-tools.js';
const { B, OLD, GILT, IRON, STEEL, STONE, PALE, OAK, NUT, DEEP, BLACK, CAST, INK, E, S, TAU, at, lerp, len, sides, box2, pick, local, KIT, moulded, round4, motion } = M;
const { cos, sin, PI, hypot, max, min, round, floor, abs } = Math;

/* ---------- letters ---------- */
// Outlines in units of the height of a capital, foot on 0. A curve is written as ['q', control, end]
const run = (...P) => { const out = []; for (const p of P) if (p[0] === 'q') { const a = out.at(-1), [, c, e] = p, n = p[3] ?? 5; for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * e[0], u * u * a[1] + 2 * u * t * c[1] + t * t * e[1]]); } } else out.push(p); return out; };
const S1 = 0.05; // how thick a serif is at its end
const GLYPHS = {
  A: { w: 1.06, o: run([0, 0], [0.32, 0], [0.32, S1], ['q', [0.235, S1 + 0.01], [0.232, 0.115]], [0.3, 0.3], [0.655, 0.3], [0.725, 0.115], ['q', [0.73, 0.055], [0.65, S1]], [0.65, 0], [1.06, 0], [1.06, S1], ['q', [0.985, 0.055], [0.955, 0.115]], [0.6, 1.02], [0.475, 1.02], [0.13, 0.13], ['q', [0.1, 0.055], [0, S1]]), h: [[[0.332, 0.385], [0.622, 0.385], [0.475, 0.755]]] },
  Æ: { w: 1.42, o: run([0, 0], [0.31, 0], [0.31, S1], ['q', [0.23, S1 + 0.005], [0.24, 0.11]], [0.335, 0.29], [0.66, 0.29], [0.66, 0.115], ['q', [0.66, 0.06], [0.56, S1]], [0.56, 0], [1.4, 0], [1.42, 0.3], [1.37, 0.3], ['q', [1.33, 0.075], [1.16, 0.07]], [0.94, 0.07], ['q', [0.86, 0.07], [0.86, 0.14]], [0.86, 0.47], [1.02, 0.47], ['q', [1.1, 0.46], [1.115, 0.355]], [1.16, 0.355], [1.16, 0.665], [1.115, 0.665], ['q', [1.1, 0.55], [1.02, 0.54]], [0.86, 0.54], [0.86, 0.935], [1.13, 0.935], ['q', [1.28, 0.93], [1.32, 0.745]], [1.37, 0.745], [1.35, 1], [0.49, 1], [0.49, 1 - S1], ['q', [0.57, 0.94], [0.555, 0.88]], [0.135, 0.125], ['q', [0.095, 0.055], [0, S1]]), h: [[[0.383, 0.375], [0.66, 0.375], [0.66, 0.862]]] },
  Z: { w: 0.9, o: run([0, 0], [0.86, 0], [0.9, 0.31], [0.85, 0.31], ['q', [0.8, 0.075], [0.62, 0.07]], [0.265, 0.07], [0.87, 0.94], [0.87, 1], [0.06, 1], [0.03, 0.72], [0.08, 0.72], ['q', [0.13, 0.925], [0.3, 0.93]], [0.605, 0.93], [0, 0.06]), h: [] },
  I: { w: 0.44, o: run([0, 0], [0.44, 0], [0.44, S1], ['q', [0.32, 0.055], [0.32, 0.13]], [0.32, 0.87], ['q', [0.32, 0.945], [0.44, 1 - S1]], [0.44, 1], [0, 1], [0, 1 - S1], ['q', [0.12, 0.945], [0.12, 0.87]], [0.12, 0.13], ['q', [0.12, 0.055], [0, S1]]), h: [] },
  T: { w: 0.94, o: run([0.24, 0], [0.7, 0], [0.7, S1], ['q', [0.57, 0.055], [0.57, 0.13]], [0.57, 0.93], [0.7, 0.93], ['q', [0.86, 0.92], [0.89, 0.72]], [0.94, 0.72], [0.92, 1], [0.02, 1], [0, 0.72], [0.05, 0.72], ['q', [0.08, 0.92], [0.24, 0.93]], [0.37, 0.93], [0.37, 0.13], ['q', [0.37, 0.055], [0.24, S1]]), h: [] },
  R: { w: 0.96, o: run([0, 0], [0.44, 0], [0.44, S1], ['q', [0.32, 0.055], [0.32, 0.13]], [0.32, 0.45], [0.42, 0.45], [0.68, 0.06], ['q', [0.72, 0], [0.8, 0]], [0.96, 0], [0.96, S1], ['q', [0.89, 0.055], [0.85, 0.11]], [0.61, 0.47], ['q', [0.84, 0.53], [0.84, 0.74], 8], ['q', [0.84, 1], [0.5, 1], 8], [0, 1], [0, 1 - S1], ['q', [0.12, 0.945], [0.12, 0.87]], [0.12, 0.13], ['q', [0.12, 0.055], [0, S1]]), h: [run([0.32, 0.52], [0.44, 0.52], ['q', [0.63, 0.53], [0.63, 0.73], 7], ['q', [0.63, 0.93], [0.44, 0.93], 7], [0.32, 0.93])] },
};
const area = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
// A solid cut out of a plate. V: (x, y, z) => a point; outer and holes in metres. b: how broad its worn edge is. Its face stands at z1
export function cut(k, V, outer, holes, z0, z1, b, c, { side = c, back = true, tone = 1, edge = 1.55 } = {}) {
  if (k.muted) return; const loops = [outer, ...holes].map((P, i) => (area(P) > 0) === (i === 0) ? P : P.slice().reverse()), L = k.lot(c[0]), Q = k.lot(side[0]);
  const o = V(0, 0, 0), X = M.pick && [0, 1, 2].map((e) => V(1, 0, 0)[e] - o[e]), Y = [0, 1, 0], Z = [0, 1, 2].map((e) => V(0, 0, 1)[e] - o[e]), dir = (x, y, z) => [0, 1, 2].map((e) => X[e] * x + Y[e] * y + Z[e] * z);
  const inner = loops.map((P) => { const n = P.length; return P.map((p, i) => { const a = P[(i + n - 1) % n], q = P[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [q[0] - p[0], q[1] - p[1]], lu = hypot(...u) || 1, lv = hypot(...v) || 1, N = [[-u[1] / lu, u[0] / lu], [-v[1] / lv, v[0] / lv]], d = N[0][0] * N[1][0] + N[0][1] * N[1][1], w = (b * (0.86 + 0.28 * pick(p[0], p[1], i))) / max(0.45, 1 + d); return [p[0] + (N[0][0] + N[1][0]) * w, p[1] + (N[0][1] + N[1][1]) * w]; }); });
  const cap = (R, z, s, w, K) => { const W = R.map((P) => P.map((p) => new T.Vector2(...p))), all = R.flat(), id = all.map(([x, y]) => K.v(V(x, y, z), dir(0, 0, s), w, tone, x, y)); for (const [e, f, g] of T.ShapeUtils.triangulateShape(W[0], W.slice(1))) { const up = (all[f][0] - all[e][0]) * (all[g][1] - all[e][1]) - (all[f][1] - all[e][1]) * (all[g][0] - all[e][0]) > 0; if (up === s > 0) K.t(id[e], id[f], id[g]); else K.t(id[e], id[g], id[f]); } };
  cap(inner, z1, 1, c[1], L); if (back) cap(loops, z0, -1, side[1], Q);
  loops.forEach((P, h) => { const n = P.length; let s = 0; for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, p = P[i], q = P[j], l = hypot(q[0] - p[0], q[1] - p[1]); if (l < 1e-5) continue; const N = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l], soft = (e, f, g) => { const x = P[f][0] - P[e][0], y = P[f][1] - P[e][1], m = hypot(x, y) || 1, R = [y / m, -x / m]; return R[0] * N[0] + R[1] * N[1] > 0.86 ? (() => { const r = [R[0] + N[0], R[1] + N[1]], t = hypot(...r); return [r[0] / t, r[1] / t]; })() : N; }, A = soft((i + n - 1) % n, i), D = soft(j, (j + 1) % n);
    const I = inner[h][i], J = inner[h][j], m = Math.SQRT1_2; let id = [[p, z1 - b, A], [q, z1 - b, D], [J, z1, D], [I, z1, A]].map(([e, z, R], r) => L.v(V(e[0], e[1], z), dir(R[0] * m, R[1] * m, m), c[1], tone * edge * (0.85 + 0.3 * pick(e[0], z)), s + (r === 1 || r === 2 ? l : 0), r > 1 ? b : 0)); L.t(id[0], id[1], id[2]); L.t(id[0], id[2], id[3]);
    id = [[p, z0, A], [q, z0, D], [q, z1 - b, D], [p, z1 - b, A]].map(([e, z, R], r) => Q.v(V(e[0], e[1], z), dir(R[0], R[1], 0), side[1], tone * (r < 2 ? 0.62 : 0.95), s + (r === 1 || r === 2 ? l : 0), z)); Q.t(id[0], id[1], id[2]); Q.t(id[0], id[2], id[3]); s += l; } });
}
// a letter as a solid. x, y: the middle of its foot
const shaped = (text, x, y, size, wide = 1) => { const g = GLYPHS[text], f = (P) => P.map(([u, v]) => [x + (u - g.w / 2) * size * wide, y + v * size]); return [f(g.o), ...g.h.map(f)]; };
export function glyph(k, V, text, x, y, size, z0, z1, b, c, o) { const g = GLYPHS[text], f = (P) => P.map(([u, v]) => [x + (u - g.w / 2) * size * (o?.wide ?? 1), y + v * size]); cut(k, V, f(g.o), g.h.map(f), z0, z1, b, c, o); return g.w * size; }

// A single sort hung over a gate: thick brass with a dark back, on two chains
export function sort(k, p, a, y, size, text, fall = 1.5, swing = false) {
  const hook = y + size + fall, draw = M.entire(() => { const V = local(k, p, a), w = GLYPHS[text].w * size; glyph(k, V, text, 0, y, size, -0.2, 0.24, 0.06, CAST([0.95, 0.68, 0.3]), { side: CAST(INK.bronze) }); const h = min(0.42 * w, size * 0.34); k.box(p, h * 2 + 0.3, 0.12, y + size + 0.16, 0.14, IRON, a); for (const s of sides) { const q = at(p, a, s * h); k.chain(q, hook, y + size + 0.3, STEEL, 0.36, 0.028); k.box(q, 0.12, 0.16, y + size - 0.12, 0.34, OLD, a); k.box(q, 0.36, 0.42, hook - 0.12, 0.2, IRON, a); } });
  if (swing) motion(k, p, hook, a, 'swing', 0.47, () => draw(k), 0, 0.03); else draw(k);
}

/* ---------- the gallery ---------- */
// an I-beam of iron between two points, plates riveted along it
function girder(k, A, Z, h, w, y, c = IRON, web = STEEL) { const a = M.angle(A, Z), l = len(A, Z), m = lerp(A, Z, 0.5), n = max(1, round(l / 3)); k.box(m, l, w, y, 0.16, c, a); k.box(m, l, w, y + h - 0.16, 0.16, c, a); k.box(m, l, w * 0.3, y + 0.14, h - 0.28, web, a); for (let i = 0; i <= n; i++) { const q = at(m, a, l * (i / n - 0.5) * 0.985); k.box(q, 0.12, w * 0.92, y + 0.14, h - 0.28, c, a); } }
const HULL = ['iron', [0.4, 0.375, 0.345]], WEB = ['iron', [0.46, 0.25, 0.14]]; // the frame that bears the plates: scoured flanges, rust in the web
const bolts = (k, V, x, y, z, w, h, n = [0, 0, 1], r = 0.07) => { for (const s of sides) for (const t of sides) k.rivet(V(x + s * w, y + t * h, z), n, r, STEEL); };

// a leaf of cast brass on a pilaster: one shield with a rib and two rolled ears. s: 1 stands up, -1 hangs
function carved(k, x, y, z, s, V) {
  const R = [[0.12, 0], [0.34, 0.1], [0.4, 0.28], [0.3, 0.38], [0.33, 0.56], [0.2, 0.62], [0.2, 0.82], [0.08, 0.86], [0, 1.08]], P = [...R, ...R.slice(0, -1).reverse().map(([u, v]) => [-u, v])]; cut(k, (u, v, w) => V(x + u * s, y + v * s, z - 0.16 + w), P, [], 0, 0.14, 0.05, CAST(INK.gilt), { back: false });
  k.beam([[0.02, 0], [0.09, 0.3], [0.06, 0.66], [0, 1.0]].map(([w, v]) => V(x, y + v * s, z + w)), 0.07, 0.06, CAST(INK.gilt), { up: [0, 0, 1], taper: (e) => 1 - 0.6 * e }); for (const e of sides) k.spindle(V(x + e * 0.3, y + 0.16 * s, z - 0.14), V(x + e * 0.3, y + 0.16 * s, z + 0.08), [[0.14, 0], [0.14, 0.8], [0.09, 1], [0, 0.9]], CAST(INK.gilt), { n: 10 });
}
export function gallery(k) {
  const p = [-112, -46], a = 0, V = local(k, p, a), at0 = (x, z) => [p[0] + x, p[1] + z];
  k.hero('type-gallery', 0, () => {
    /* two steps of stone, and what stands on them */
    k.box(p, 38, 14, -0.4, 0.68, STONE, a); k.box(at0(0, -0.35), 37.2, 13.1, 0.28, 0.32, PALE, a); k.floor(box2(at0(0, -0.35), 37.1, 13, a), 0.606, ['flag', INK.flag]);
    for (const s of sides) {
      const q = at0(s * 16.95, -1.5), u = local(k, q, a); // a pier of stone with an iron post let into it
      k.slab(box2(q, 4.0, 4.0), 0.6, 1.5, ['ashlar', INK.stone], box2(q, 3.8, 3.8)); moulded(k, q, 3.5, 3.5, a, 2.1, [[0, 0.1], [0.12, 0.14], [0.3, 0.1], [0.42, 0]], PALE); k.box(q, 3.4, 3.4, 2.5, 6.9, ['ashlar', INK.stone], a); moulded(k, q, 3.4, 3.4, a, 9.3, [[0, 0], [0.12, 0.12], [0.3, 0.12], [0.44, 0.3], [0.8, 0.34], [0.86, 0.26]], PALE);
      k.box(at(q, a, 0, 1.68), 1.15, 0.2, 2.9, 6.0, IRON, a); for (const e of sides) k.box(at(q, a, e * 0.5, 1.78), 0.16, 0.24, 2.8, 6.2, STEEL, a); for (const y of [3.1, 5.2, 7.3, 8.6]) for (const e of sides) k.rivet(u(e * 0.5, y, 1.92), [0, 0, 1], 0.06, IRON);
      const L = at(q, a, 0, 2.35); k.tube([[0, 7.7, 1.8], [0, 7.95, 2.1], [0, 7.8, 2.35], [0, 7.55, 2.35]].map(([x, y, z]) => u(x, y, z)), 0.045, IRON, { n: 6 }); KIT.lamp(k, L, 5.35, 2.05, a);
      k.box(q, 1.9, 1.9, 10.14, 0.22, STEEL, a); bolts(k, u, 0, 10.4, 0.7, 0.75, 0, [0, 1, 0]); for (const e of sides) k.box(at(q, a, e * 0.62), 0.2, 1.4, 10.3, 5.3, HULL, a); k.box(q, 1.1, 0.36, 10.3, 5.3, WEB, a); for (const y of [11.6, 13.2, 14.8]) k.box(q, 1.5, 1.5, y, 0.18, HULL, a);
      girder(k, at(q, a, 0, -1), at(q, a, 0, 6), 1.4, 1.5, 15.6, HULL, WEB); k.beam(Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * PI / 2; return u(0, 11.9 + 3.6 * sin(t), 0.7 + 3.7 * (1 - cos(t))); }), 0.5, 0.36, HULL, { up: [0, 0, 1] });
      for (const z of [0.4, 5.2]) bolts(k, u, s * 0 + 0, 16.3, z, 0.55, 0.3, [0, 0, 1]);
    }
    /* the beam that carries all three */
    const Zb = 3.25; girder(k, at0(-18.6, Zb), at0(18.6, Zb), 1.4, 1.1, 15.6, HULL, WEB); k.box(at0(0, Zb), 37.3, 1.24, 16.95, 0.09, DEEP, a); // a plank on it: the bare edge glints in dashes from afar
    for (const x of [-12, -6, 0, 6, 12]) k.box(at0(x, Zb + 0.24), 1.5, 0.1, 15.85, 0.9, HULL, a);
    /* the bank of drawers: three bays between pilasters, a moulding heavy enough for the room */
    const W = 28.6, z0 = -1.3, bay = W / 3, D = 2.6, top = 10.3, F = z0 + D / 2; k.box(at0(0, z0 - 0.15), W, D - 0.3, 0.6, top - 1, DEEP, a); k.box(at0(0, z0), W + 0.3, D + 0.24, 0.6, 0.5, NUT, a); k.box(at0(0, z0), W + 0.1, D + 0.1, 1.1, 0.12, OLD, a);
    round4(k, at0(0, z0), W, D, a, top - 0.4, M.CORNICE.map(([o, y]) => [o * 1.7, y * 1.6]), OAK); k.box(at0(0, z0), W + 0.7, D + 0.7, top + 0.27, 0.12, NUT, a); for (let i = 0; i < 48; i++) k.box(at0((i / 47 - 0.5) * (W - 0.3), F + 0.12), 0.24, 0.24, top - 0.62, 0.2, OAK, a);
    for (let i = 0; i < 3; i++) { const w = bay - 0.98, nx = 8, ny = 11, dw = w / nx, dh = 8.0 / ny, u = local(k, at0((i - 1) * bay, 0), 0); k.box(at0((i - 1) * bay, F - 0.12), w, 0.1, 1.28, 8.1, BLACK, a); // fronts as wide as an arm, a brass pull on each that a hand can reach
      for (let x = 0; x <= nx; x += 2) k.box(at0((i - 1) * bay - w / 2 + x * dw, F + 0.03), 0.09, 0.16, 1.28, 8.1, OAK, a);
      for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) { const r = pick(i * 9 + x, y, 4), X = -w / 2 + x * dw, Y = 1.32 + y * dh; if (r > 0.955 && y < 8) M.pulled(k, at0((i - 1) * bay, F - 0.02), a, X + dw / 2, Y + 0.02, dw - 0.09, dh - 0.05, 0.4 + 0.5 * pick(x, y), x * 7 + y, r > 0.98); else M.front(k, u, X + 0.05, X + dw - 0.05, Y + 0.015, Y + dh - 0.02, F + 0.03 + 0.03 * r, floor(pick(y, x + i * 8) * 12), { ink: [1.02, 0.98, 0.84], tone: 0.9 + 0.4 * r, back: F - 0.08 }); } }
    for (let i = 0; i <= 3; i++) { const x = (i - 1.5) * bay + (i === 0 ? 0.36 : i === 3 ? -0.36 : 0); k.box(at0(x, F + 0.04), 0.84, 0.44, 1.1, 8.6, NUT, a); k.box(at0(x, F + 0.29), 0.44, 0.08, 1.9, 7.0, OAK, a); for (const y of [1.25, 8.75]) { k.box(at0(x, F + 0.2), 0.96, 0.4, y, 0.42, OLD, a); carved(k, x, y < 5 ? 1.62 : 8.8, F + 0.42, y < 5 ? 1 : -1, V); } }
    for (const s of sides) for (const [y, h] of [[1.4, 3.6], [5.3, 4.0]]) { k.box(at0(s * (W / 2 + 0.01), z0), 0.06, D - 0.7, y, h, OAK, a); k.box(at0(s * (W / 2 + 0.03), z0), 0.05, D - 1.2, y + 0.24, h - 0.48, DEEP, a); }
    KIT.ladder(k, at0(-W / 2 + 1.7, F + 0.3), a, 0.6, 9.2, 0.9); KIT.ladder(k, at0(bay * 0.5 + 1.2, F + 0.3), a, 0.6, 9.2, 0.9);
    /* the trough of ink along its foot, and the slopes where the entries are written up */
    const T0 = F + 1.0; for (let i = 0; i < 3; i++) { const x = (i - 1) * bay; k.section(at0(x, T0), a + E, [[-0.95, 0.6], [0.95, 0.6], [0.95, 0.82], [0.72, 0.94], [0.62, 1.34], [0.5, 1.5], [-0.95, 1.5]], bay - 0.5, IRON); k.box(at0(x, T0 - 0.2), bay - 1.0, 1.1, 1.44, 0.075, ['ink', INK.ink], a); for (const z of [-0.8, 0.42]) k.box(at0(x, T0 + z), bay - 0.5, 0.16, 1.46, 0.12, OLD, a); k.tube([V(x - bay / 2 + 0.3, 0.93, T0 + 0.86), V(x + bay / 2 - 0.3, 0.93, T0 + 0.86)], 0.05, B, { n: 6 }); }
    for (let i = 0; i <= 3; i++) k.section(at0((i - 1.5) * bay, T0), a + E, [[-0.95, 0.6], [1.12, 0.6], [1.12, 0.92], [0.86, 1.06], [0.74, 1.44], [0.58, 1.68], [-0.95, 1.68]], 0.52, OLD);
    for (const [x, kind, t] of [[-bay - 1.2, 'blank', 0], [bay + 0.6, 'struck', 1]]) { const w = 3.2; k.bar3(V(x, 2.62, T0 - 0.9), V(x, 1.98, T0 + 1.75), w, 0.12, NUT); k.bar3(V(x, 2.05, T0 + 1.8), V(x, 1.98, T0 + 1.86), w + 0.1, 0.3, OLD); for (const s of sides) { k.bar3(V(x + s * w / 2, 2.68, T0 - 0.9), V(x + s * w / 2, 2.04, T0 + 1.75), 0.1, 0.2, OLD); k.beam([[-0.9, 1.3], [-0.2, 1.5], [0.5, 1.72], [1.1, 2.06]].map(([z, y]) => V(x + s * 0.9, y, T0 + z)), 0.12, 0.14, IRON); } k.leaf((s, e) => V(x + (s - 0.5) * 2.4, 2.72 - 0.6 * e + (e > 0.86 ? (e - 0.86) ** 2 * 9 : 0) + 0.02 * sin(s * 6), T0 - 0.72 + 2.35 * e), kind, { n: 5, m: 8, seed: t }); k.box(at0(x, T0 + 1.92), 0.4, 0.16, 1.8, 0.3, B, a); M.inkwell(k, at0(x + 1.36, T0 + 0.1), 2.5, 0.5, 1.5); }
    /* behind: braced iron and the weights that balance the plates */
    for (const x of [-13.5, -4.6, 4.6, 13.5]) { k.box(at0(x, -5.6), 0.5, 0.5, 0.6, 10.2, IRON, a); for (const y of [4.8, 9.0]) k.box(at0(x, -5.6), 0.86, 0.8, y, 0.8, STEEL, a); k.bar3(V(x, 0.7, -6.6), V(x, 5.0, -5.7), 0.24, 0.3, IRON); k.box(at0(x, -3.8), 0.36, 3.4, 10.2, 0.3, IRON, a); } for (const y of [5, 9.2, 10.6]) k.box(at0(0, -5.6), 27.6, 0.4, y, 0.4, IRON, a);
    for (const [l, r] of [[-13.5, -4.6], [4.6, 13.5]]) for (const s of sides) k.bar3(V(s < 0 ? l : r, 5.4, -5.6), V((l + r) / 2 + s * 0.8, 9.1, -5.6), 0.24, 0.24, IRON); k.box(at0(0, -3.0), 33.5, 0.7, 0.6, 7.6, ['ashlar', INK.ashlar], a);
    for (const x of [-9.05, 9.05]) { k.spindle(V(x - 0.2, 9.2, -6.1), V(x + 0.2, 9.2, -6.1), [[0, 0], [0.55, 0], [0.55, 0.2], [0.42, 0.35], [0.42, 0.65], [0.55, 0.8], [0.55, 1], [0, 1]], STEEL, { n: 18 }); k.chain(at0(x, -6.5), 9.1, 5.7, STEEL, 0.4, 0.035); k.box(at0(x, -6.4), 2.1, 1.0, 2.7, 2.8, IRON, a); for (const y of [3.3, 4.6]) k.box(at0(x, -6.4), 2.2, 1.1, y, 0.22, STEEL, a); k.box(at0(x, -6.4), 0.7, 0.3, 5.5, 0.4, OLD, a); }
    /* small light: along the trough, on the cornice */
    for (const [x, n] of [[-12.6, 4], [-5.4, 3], [-1.9, 5], [3.1, 4], [12.4, 4]]) M.candles(k, at0(x, T0 + 1.35), n, x, 0.6); for (const x of [-bay / 2, bay / 2]) M.candles(k, at0(x, T0 + 0.05), 3, x, 1.68);
    for (const x of [-9.6, 0.4, 9.2]) KIT.stack(k, at0(x + 2.6, z0), 0.2 * x, 1.2, 0.6, false, top + 0.39); M.litter(k, at0(4.4, T0 + 2), 5, 1.2, 9, 0.615); M.litter(k, at0(-10, T0 + 2.3), 4, 1.1, 17, 0.615); M.dropped(k, at0(9.4, T0 + 1.75), 4, 6, 0.6);
    // two dishes of fire hang between the plates and light them from below
    for (const x of [-4.95, 4.95]) { k.box(at0(x, Zb + 1.0), 0.34, 2.4, 15.3, 0.3, HULL, a); KIT.lamp(k, at0(x, Zb + 0.3), 13.5, 1.9, a, true); M.firepan(k, at0(x, Zb + 2.0), 15.34, 5.1, 0.86, 2); }
  });
  for (const [i, text] of ['A', 'Æ', 'Z'].entries()) plate(k, [p[0] + (i - 1) * 9.9, p[1] + 3.25], text, i);
}
// how far a point lies from a closed line
const away = (P, x, y) => { let m = 1e9; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], u = b[0] - a[0], v = b[1] - a[1], t = max(0, min(1, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1))); m = min(m, hypot(x - a[0] - u * t, y - a[1] - v * t)); } return m; };
const smooth = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const round8 = (w, y0, y1, r, m = 5) => [[w - r, y0 + r, -PI / 2], [w - r, y1 - r, 0], [-w + r, y1 - r, PI / 2], [-w + r, y0 + r, PI]].flatMap(([x, y, t]) => Array.from({ length: m + 1 }, (_, i) => [x + r * cos(t + (i / m) * PI / 2), y + r * sin(t + (i / m) * PI / 2)]));
// One slug of type, as sheet 04 has it: upright, brass all over, a raised border that turns in round its two eyes. It hangs from shackles by
// two chains and moves a little. What is bright was rubbed; what is dark lies in the corners, where no rag comes
const W = 7.0, H = 8.1, TOP = 12.5, EYE = [2.62, 0.72, 0.33], HOOK = 15.42, FIELD = [0.68, 0.465, 0.2], SOOT = [0.17, 0.12, 0.06];
function plate(k, p, text, n) {
  const V = local(k, p, 0), y1 = TOP, y0 = y1 - H, w = W / 2, ey = y1 - EYE[1], size = 4.6, wide = text === 'Æ' ? 0.9 : 1, shine = CAST([1.0, 0.72, 0.33]), rubbed = CAST([0.84, 0.58, 0.25]), deep = CAST([0.36, 0.235, 0.1]);
  const ring = (s, r, m = 20) => Array.from({ length: m }, (_, i) => [s * EYE[0] + r * cos((i / m) * TAU), ey + r * sin((i / m) * TAU)]), d = 0.34, x0 = w - d, b0 = y0 + d, t0 = y1 - d, arc = (cx, cy, r, from) => Array.from({ length: 7 }, (_, i) => { const t = from - (i / 6) * PI / 2; return [cx + r * cos(t), cy + r * sin(t)]; });
  const inner = [...arc(x0, b0, 0.5, PI).map((q) => q), ...arc(x0, t0, 1.24, -PI / 2), ...arc(-x0, t0, 1.24, 0), ...arc(-x0, b0, 0.5, PI / 2)], L = shaped(text, 0, y0 + 1.2, size, wide);
  k.hero('type-' + ['a', 'ae', 'z'][n], 0, () => motion(k, p, 15.7, 0, 'swing', 0.31 + 0.05 * n, () => {
    cut(k, V, round8(w, y0, y1, 0.3), [ring(-1, EYE[2]), ring(1, EYE[2])], -0.34, 0.14, 0.07, CAST(FIELD), { side: rubbed, tone: 0.9 });
    cut(k, V, round8(w - 0.05, y0 + 0.05, y1 - 0.05, 0.27), [inner, ring(-1, EYE[2]), ring(1, EYE[2])], 0.1, 0.32, 0.075, rubbed, { back: false, side: deep });
    { // the field between, in small squares so that its tone can follow what stands on it
      const nx = 50, ny = 58, Q = k.muted ? null : k.lot('index-cast'), id = [], X = (i) => -x0 + (2 * x0 * i) / nx, Y = (j) => b0 + ((t0 - b0) * j) / ny;
      if (Q) { for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = X(i), y = Y(j), g = min(away(inner, x, y), ...L.map((P) => away(P, x, y))), t = smooth(-0.02, 0.42, g), broad = 0.86 + 0.16 * sin(x * 0.9 + n * 2 + 0.6 * sin(y * 0.7)) * cos(y * 0.62 - n) + 0.1 * smooth(0.5, 1.6, g), c = FIELD.map((v, e) => SOOT[e] + (v - SOOT[e]) * (0.3 + 0.7 * t)); id.push(Q.v(V(x, y, 0.15), [0, 0, 1], c, broad, x, y)); }
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = X(i + 0.5), y = Y(j + 0.5); if (y > ey - 0.2 && sides.some((s) => hypot(x - s * x0, y - t0) < 1.1)) continue; const o = j * (nx + 1) + i; Q.t(id[o], id[o + 1], id[o + nx + 2]); Q.t(id[o], id[o + nx + 2], id[o + nx + 1]); } } }
    glyph(k, V, text, 0, y0 + 1.2, size, 0.1, 0.6, 0.13, shine, { side: deep, back: false, tone: 1.05, edge: 1.4, wide });
    for (const s of sides) {
      const x = s * EYE[0], pin = y1 + 0.62, zc = -0.01;
      for (const z of [0.33, -0.34]) k.tube(Array.from({ length: 24 }, (_, i) => { const t = (i / 24) * TAU; return V(x + cos(t) * (EYE[2] + 0.06), ey + sin(t) * (EYE[2] + 0.06), z); }), 0.075, shine, { n: 8, closed: true }); // the eye is lined with a thick ring
      // the shackle: a bow of steel through the eye, before and behind the plate, shut above it by a bolt
      const half = [[0.5, pin], [0.5, y1 + 0.2], [0.5, y1 - 0.16], [0.46, y1 - 0.36], [0.35, y1 - 0.47], [0.2, y1 - 0.5]]; k.tube([...half, ...half.slice().reverse().map(([z, y]) => [-z, y])].map(([z, y]) => V(x, y, z + zc)), 0.1, BRIGHT, { n: 10, up: [1, 0, 0] });
      for (const z of [0.5, -0.5]) k.spindle(V(x, pin, zc + z - 0.1), V(x, pin, zc + z + 0.1), [[0, 0], [0.2, 0], [0.225, 0.15], [0.225, 0.85], [0.2, 1], [0, 1]], BRIGHT, { n: 16 }); k.spindle(V(x, pin, zc - 0.74), V(x, pin, zc + 0.62), [[0, 0], [0.09, 0], [0.09, 1], [0, 1]], BRIGHT, { n: 10 }); k.spindle(V(x, pin, zc + 0.6), V(x, pin, zc + 0.76), [[0, 0], [0.17, 0], [0.17, 0.8], [0.13, 1], [0, 1]], HULL, { n: 6 }); k.spindle(V(x, pin, zc - 0.78), V(x, pin, zc - 0.62), [[0, 0], [0.15, 0], [0.15, 1], [0, 1]], HULL, { n: 6 });
      // links that hold one another: each is pulled up into the next
      const r = 0.062, low = pin - 0.09 - r, high = HOOK - 0.08, m = 5, l = (high - low + 2 * r * (m - 1)) / (2 * m), q = at(p, 0, x, zc); for (let i = 0; i < m; i++) k.link([q[0], k.y + low + l + i * (2 * l - 2 * r), q[1]], [0, 1, 0], i % 2 ? [1, 0, 0] : [0, 0, 1], l, 0.165, r, BRIGHT, 8);
    }
  }, n * 1.7, 0.006));
  for (const s of sides) { const q = at(p, 0, s * EYE[0]), u = local(k, q, 0); for (const z of [0.61, -0.61]) k.box(at(q, 0, 0, z), 0.66, 0.1, 15.5, 1.66, HULL, 0); k.box(q, 0.66, 1.3, 17.02, 0.14, HULL, 0); k.box(q, 0.66, 1.3, 15.48, 0.12, HULL, 0); for (const y of [15.8, 16.3, 16.8]) k.rivet(u(0, y, 0.67), [0, 0, 1], 0.085, BRIGHT); k.tube(Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * TAU; return u(0, HOOK - 0.02 + 0.17 * cos(t), 0.17 * sin(t)); }), 0.062, BRIGHT, { n: 7, closed: true }); } // the clamps on the beam do not move
}
const BRIGHT = ['iron', [0.34, 0.32, 0.29]];

// The track under the floor: sleepers on a wall in the ink, two rails with a worn bright head
export function rails(k, p, r, start, end) {
  const arc = ((end - start) * PI) / 180, n = Math.ceil(arc * r / 1.35), far = k.layer === 'surrounds'; k.ring(p, r + 2.27, 4.54, -6.2, 3.9, ['ashlar', INK.ashlar], start, end, n); k.ring(p, r + 2.42, 0.4, -2.5, 0.42, STONE, start, end, n); k.ring(p, r - 2.02, 0.4, -2.5, 0.42, STONE, start, end, n);
  for (let i = 0; i < n; i += far ? 2 : 1) { const u = start + ((i + 0.5) * (end - start)) / n, q = M.polar(p, r, u), a = (u * PI) / 180; k.box(q, 0.42, 3.9 + 0.3 * pick(i, r), -2.24, 0.26, i % 5 ? DEEP : NUT, a + 0.03 * (pick(i, 2) - 0.5)); if (!far) for (const s of sides) k.box(at(q, a, 0, s * 1.32), 0.3, 0.5, -1.99, 0.08, IRON, a); }
  for (const s of sides) { const R = r + s * 1.32; k.ring(p, R + 0.15, 0.3, -1.93, 0.05, IRON, start, end, n); k.ring(p, R + 0.05, 0.1, -1.89, 0.22, IRON, start, end, n); k.ring(p, R + 0.1, 0.2, -1.69, 0.12, STEEL, start, end, n); }
}
void BLACK; void floor; void abs; void S;
