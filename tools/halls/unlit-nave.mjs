// The Unlit Nave, after concept-art/realms/03_thousand_lamps/stages/08_the_unlit_nave.jpg: the bronze screen with its porch, the bays and shafts of the
// long walls, the columns before the tower, and what is left of the vault. What stands in one place only is made in the metres of the room itself,
// through the painting's own camera, so that every rib runs along the pixels it is painted on.
import { PI, TAU, abs, cos, cross, curve, dot, hypot, max, min, mix, sin, sub, unit } from '../propkit.mjs';
import { SQUARE, both, clamp, plate, pointed, rivet, skin, sweep, times, voussoirs } from '../propkit2.mjs';
import { bond, grime, mould, slab, stack, warm } from '../props_lamps9.mjs';
import { BZ, D, WD, baluster, storeys } from '../props_halls1.mjs';
import { painted } from '../../js/hall_plan.js';

const o = { reach: 0.9, deep: 0.45, rays: 10, origin: 'base' }, up = { ...o, ground: false }, bz = { ...BZ, c: 1.1 }, BRONZE = bz, wood = { ...WD, c: 0.7 };
const at = painted({ yh: 731, f: 1285, h: 5.6, at: [1493, 1007], yaw: -20 });
const P3 = (u, v, Z) => { const [x, z] = at.away(u, Z); return [x, at.height(x, z, v), z]; };

// a smooth shaft in long drums with a thin joint between them, on a moulded foot, under a carved head
const leaves = (g, r, y0, h, m, turn, c) => times(m, (i) => { const a = turn + (i / m) * TAU, d = [cos(a), sin(a)], q = (R, y) => [d[0] * R, y, d[1] * R]; sweep(g, [q(r * 1.02, y0), q(r * 1.16, y0 + h * 0.5), q(r * 1.5, y0 + h * 0.88), q(r * 1.78, y0 + h * 0.96), q(r * 1.74, y0 + h * 0.76)], SQUARE(r * 0.13, r * 0.62), { ...D, T: 2, c, up: [-d[1], 0, d[0]], size: (t) => 1 - 0.6 * t * t }); });
const shaft = (g, [x, y, z], r, h, { n = 12, head = r * 3.2, leaf = false, c: q = 1 } = {}) => g.at({ p: [x, y, z] }, () => {
  const a = r * 1.7, b = h - head, k = max(1, Math.round((b - a) / 1.3)), L = (b - a) / k;
  g.lathe([[r * 1.6, 0], [r * 1.6, a * 0.35], [r * 1.3, a * 0.45], [r * 1.42, a * 0.62], [r * 1.36, a * 0.75], [r * 1.05, a * 0.86], [r, a]], { n, ...D, c: q, T: 2.4 });
  times(k, (i) => g.at({ p: [0, a + i * L, 0] }, () => g.lathe([[r * 0.93, 0, 'dressed', 0.35], [r, 0.035], [r, L - 0.035], [r * 0.93, L, 'dressed', 0.35]], { n, ...D, T: 4.5, c: q * g.R(0.84, 1.06) })));
  g.lathe([[r, b], [r * 1.18, b + head * 0.06], [r * 1.02, b + head * 0.13], [r * 1.06, b + head * 0.18, 'dressed', 0.8, 1], [r * 1.3, b + head * 0.45, 'dressed', 1, 1], [r * 1.2, b + head * 0.5, 'dressed', 0.7, 1], [r * 1.65, b + head * 0.76, 'dressed', 1.1, 1], [r * 1.4, b + head * 0.82, 'dressed', 0.7]], { n: n + (n % 2), ripple: 0.13, ...D, c: q, T: 2 });
  if (leaf) { leaves(g, r, b + head * 0.14, head * 0.44, 6, 0.2, 1.15 * q); leaves(g, r * 1.12, b + head * 0.38, head * 0.5, 6, 0.72, 1.3 * q); }
  g.box([0, h - head * 0.1, 0], [r * 3.5, head * 0.22, r * 3.5], { ...D, c: q, bevel: 0.03, T: 2 });
});

// a moulding laid in separate stones, each with a tone of its own and a joint after it. A(t): the path from 0 to 1
const stones = (g, A, m, prof, o = {}) => times(m, (i) => sweep(g, times(3, (j) => A((i + 0.014 + j * 0.486) / m)), prof, { ...o, c: (o.c ?? 0.85) * g.R(0.8, 1.12), cap: false }));

/* ---------- tracery: flat bars with their edges taken off ---------- */
const BAR = (w, d) => [[-w * 0.24, d / 2], [w * 0.24, d / 2], [w / 2, 0], [w * 0.24, -d / 2], [-w * 0.24, -d / 2], [-w / 2, 0]];
// the greater ones carry a thin bead on their face, polished by hands and catching the light
const line = (g, P, w, d = w * 1.6, m = bz, more) => { const Q = P.map(([x, y, z = 0]) => [x, y, z]); sweep(g, Q, w < 0.1 ? SQUARE(w, d) : BAR(w, d), { ...m, up: [0, 0, 1], cap: false, ...more }); if (w >= 0.12 && P.length > 1) for (const s of w > 0.19 ? [-1, 1] : [0]) { const e = w * 0.2 * s, n = Q.length; sweep(g, Q.map((p, i) => { const a = Q[max(0, i - 1)], q = Q[min(n - 1, i + 1)], l = hypot(q[0] - a[0], q[1] - a[1]) || 1; return [p[0] + ((q[1] - a[1]) / l) * e, p[1] - ((q[0] - a[0]) / l) * e, p[2] + d / 2 + 0.004]; }), SQUARE(0.03, 0.035), { ...m, c: 2.6, up: [0, 0, 1], cap: false }); } };
// a model keeps no colour above 1.27: all of it lower, and the hall lifts it again, so that an edge can be brighter than what it edges
const lower = (g, k) => { for (let i = 0; i < g.c.length; i++) g.c[i] *= k; };
const ogive = (half, sp, h, x = 0, n = 12) => { const l = ((h / half) ** 2 - 1) / 2, A = pointed(half, sp, l, x); return times(n + 1, (i) => A(i / n).slice(0, 2)); };
const loop = (x, y, R, n = 14) => times(n, (i) => [x + cos((i / n) * TAU) * R, y + sin((i / n) * TAU) * R]);
// a ring with four leaves cut out of it
const foil = (g, x, y, R, w = 0.09, turn = 0, bz = BRONZE) => {
  sweep(g, loop(x, y, R, R > 0.6 ? 16 : R > 0.35 ? 12 : 8).map((p) => [...p, 0]), w < 0.08 ? SQUARE(w, w * 2) : BAR(w, w * 1.8), { ...bz, up: [0, 0, 1], closed: true });
  const r = R * 0.46, d = R * 0.47, Q = [], m = R > 0.35 ? 6 : 4; times(4, (k) => { const a = turn + (k * PI) / 2; times(m, (i) => { const b = a - 2.1 + (i / (m - 1)) * 4.2; Q.push([x + cos(a) * d + cos(b) * r * 0.86, y + sin(a) * d + sin(b) * r * 0.86, 0]); }); });
  sweep(g, Q, SQUARE(w * 0.7, w * 1.3), { ...bz, up: [0, 0, 1], closed: true });
};
const mullion = (g, x, y0, cap, r) => { g.lathe([[r * 2, y0], [r * 1.9, y0 + 0.1], [r, y0 + 0.2], [r, cap - 0.2], [r * 1.9, cap - 0.06], [r * 2.1, cap]].map(([a, b]) => [a, b]), { n: 6, ...bz }); };
const placed = (g, x, work) => g.at({ p: [x, 0, 0] }, work);
// One light: four lancets, a leaf over each pair of them, a greater one over those. y0: its sill, cap: where the lancets begin to bend, top
const light = (g, x, half, y0, cap, sp, top, { R = 0.5, n = 4, small = 0.24 } = {}) => placed(g, x, () => {
  line(g, ogive(half, sp, top - sp, 0, 10), 0.13, 0.36); both((s) => line(g, [[s * half, y0], [s * half, sp]], 0.13, 0.36));
  const w = (2 * half) / n; times(n - 1, (i) => placed(g, -half + (i + 1) * w, () => mullion(g, 0, y0, cap, 0.05)));
  times(n, (i) => line(g, ogive(w / 2, cap, w * 0.82, -half + (i + 0.5) * w, 6), 0.055));
  const h2 = half / 2, up2 = h2 * 1.75; if (n > 3) both((s) => { line(g, ogive(h2, cap, up2, s * h2, 8), 0.07); foil(g, s * h2, cap + up2 * 0.62, small * 1.12, 0.045, PI / 4); });
  foil(g, 0, top - R * 1.55, R * 1.1, 0.08, 0);
  both((s) => foil(g, s * (half - 0.22), top - 0.28, 0.27, 0.045, PI / 4));
});
const band = (g, x, y, w, h, d = 0.42) => { g.box([x, y, 0], [w, h * 0.72, d * 0.6], { ...bz, c: 0.36, bevel: 0 }); for (const s of [-1, 1]) { g.box([x, y + s * h * 0.42, 0], [w, h * 0.17, d], { ...bz, bevel: 0.03 }); g.box([x, y + s * h * 0.35, d / 2], [w, 0.03, 0.03], { ...bz, c: 2.4, bevel: 0 }); }
  const n = max(2, Math.round(w / (h * 0.72))), r = h * 0.29; times(n, (i) => g.at({ p: [x + ((i + 0.5) / n - 0.5) * w, y, d * 0.33] }, () => { sweep(g, loop(0, 0, r, 8).map((p) => [...p, 0]), SQUARE(0.04, 0.05), { ...bz, c: 1.7, up: [0, 0, 1], closed: true }); both((s) => sweep(g, [[-r * 0.8, -s * r * 0.8, 0], [r * 0.8, s * r * 0.8, 0]], SQUARE(0.035, 0.04), { ...bz, c: 1.4, up: [0, 0, 1], cap: false })); })); };
const lily = (g, x, y, k = 1) => g.at({ p: [x, y, 0], s: k }, () => { const o = { ...bz, c: 0.55 }, bud = (p, r) => g.at({ p }, () => g.lathe([[0, -r * 1.3], [r, 0], [0, r * 1.5]], { n: 5, ...o })); g.lathe([[0.11, 0], [0.09, 0.08], [0.04, 0.12], [0.035, 0.4], [0.075, 0.43], [0.035, 0.47], [0.05, 0.6], [0.05, 0.86]], { n: 5, ...o }); g.box([0, 0.64, 0], [0.36, 0.09, 0.08], { ...o, bevel: 0.01 }); bud([0, 0.95, 0], 0.085); both((s) => { bud([s * 0.21, 0.64, 0], 0.075); g.box([s * 0.1, 0.09, 0], [0.16, 0.1, 0.07], { ...o, bevel: 0.03 }); }); });

function screens(make) {
  // two lights below and two above, thirteen metres and a half to the cresting
  make('halls', 'hallUnlitScreen', (g) => {
    slab(g, [0, 0.75, 0], [6.6, 1.5, 0.95], { cuts: 4 }); slab(g, [0, 1.58, 0], [6.6, 0.18, 1.2], { cuts: 3 });
    g.box([0, 1.86, 0], [6.6, 0.16, 0.42], { ...bz, bevel: 0.03 }); g.box([0, 2.6, 0], [6.6, 0.12, 0.42], { ...bz, bevel: 0.03 }); times(10, (i) => foil(g, (i - 4.5) * 0.65, 2.23, 0.29, 0.05, PI / 4));
    both((s) => { light(g, s * 1.65, 1.45, 2.66, 5.25, 5.35, 7.48, { R: 0.5 }); light(g, s * 1.65, 1.45, 8.5, 10.35, 10.6, 12.95, { R: 0.58 }); });
    band(g, 0, 7.98, 6.6, 0.9); band(g, 0, 13.35, 6.6, 0.72, 0.6);
    for (const x of [-3.2, 0, 3.2]) { g.box([x, 7.4, 0.02], [0.24, 11.4, 0.5], { ...bz, bevel: 0.05 }); g.lathe([[0.09, 1.9], [0.09, 13]].map(([r, y]) => [r, y]), { n: 6, ...bz }); }
    times(9, (i) => { const x = (i - 4) * 0.74; i === 4 ? g.at({ p: [0, 13.7, 0], s: 1.15 }, () => { g.lathe([[0.1, 0], [0.09, 0.5], [0.26, 0.6], [0.1, 0.72], [0.12, 0.8], [0, 1.75]], { n: 6, ...bz }); both((s) => line(g, curve([[0, 0.3], [s * 0.2, 0.34], [s * 0.42, 0.02]], 3), 0.08, 0.1)); }) : lily(g, x, 13.66, 1.22); });
    warm(g, (x, y) => clamp(1 - y / 5) * 0.8); lower(g, 0.46);
  }, o);

  // the porch between two posts: a pointed gate with its leaf standing open, a window over it, and a gable with a cross on top
  make('halls', 'hallUnlitPorch', (g) => {
    const X = 6.15;
    both((s) => placed(g, s * X, () => {
      slab(g, [0, 0.3, 0.1], [2.1, 0.6, 1.9]); g.box([0, 1.4, 0.1], [1.8, 1.6, 1.6], { ...bz, bevel: 0.05 }); both((k) => { g.box([k * 0.42, 1.4, 0.92], [0.66, 1.1, 0.05], { ...bz, c: 0.5, bevel: 0.03 }); }); slab(g, [0, 2.3, 0.12], [2.0, 0.24, 1.8]); g.box([0, 7.9, -0.1], [1.45, 11, 0.95], { ...bz, bevel: 0.08 });
      both((k) => { g.lathe([[0.17, 2.4], [0.11, 2.7], [0.11, 5.2], [0.19, 5.4], [0.2, 5.55]], { n: 7, ...bz, T: 1 }); g.box([k * 0.62, 3.9, 0.45], [0.22, 3.0, 0.3], { ...bz, bevel: 0.05 }); });
      g.box([0, 4.0, 0.36], [1.05, 3.2, 0.06], { ...bz, c: 0.3, bevel: 0 }); line(g, ogive(0.56, 5.35, 0.95).map(([x, y]) => [x, y, 0.62]), 0.18, 0.34); both((k) => line(g, [[k * 0.86, 5.45, 0.62], [0, 7.05, 0.62]], 0.16, 0.36)); g.at({ p: [0, 6.95, 0.62] }, () => g.lathe([[0.06, 0], [0.16, 0.2], [0.05, 0.3], [0.1, 0.42], [0, 0.6]], { n: 5, ...bz }));
      g.box([0, 10.2, 0.42], [0.95, 5.4, 0.08], { ...bz, c: 0.56, bevel: 0.04 }); both((k) => g.box([k * 0.62, 10.2, 0.44], [0.16, 6, 0.2], { ...bz, bevel: 0.04 }));
      for (const [y, h, w] of [[13.35, 0.16, 1.7], [13.75, 0.6, 1.5], [14.15, 0.2, 1.85]]) g.box([0, y, 0], [w, h, w * 0.75], { ...bz, bevel: 0.04, faces: h > 0.5 ? { '+z': 'frieze' } : {} });
      g.box([0, 14.8, 0], [0.8, 1.1, 0.78], { ...bz, bevel: 0.04 }); times(4, (q) => g.at({ r: [0, (q * PI) / 2, 0] }, () => { g.box([0, 14.75, 0.4], [0.36, 0.8, 0.03], { ...bz, c: 0.3, bevel: 0 }); line(g, ogive(0.24, 15.0, 0.4, 0, 6).map(([x, y]) => [x, y, 0.42]), 0.06); both((k) => line(g, [[k * 0.52, 15.1, 0.42], [0, 16.0, 0.42]], 0.09, 0.14)); g.at({ p: [0, 15.95, 0.42] }, () => g.lathe([[0.03, 0], [0.09, 0.08], [0, 0.26]], { n: 4, ...bz })); g.at({ p: [0.46, 14.2, 0.46] }, () => g.lathe([[0.08, 0], [0.08, 0.95], [0.12, 1.0], [0.05, 1.12], [0, 1.6]], { n: 4, ...bz })); }));
      g.lathe([[0.42, 15.25], [0.32, 15.7], [0.05, 18.1], [0.14, 18.2], [0.05, 18.3], [0.13, 18.42], [0, 18.8]], { n: 4, turn: PI / 4, ...bz }); times(6, (j) => times(4, (q) => { const e = PI / 4 + (q * PI) / 2, R = 0.35 - j * 0.055; g.at({ p: [cos(e) * R, 15.65 + j * 0.4, sin(e) * R] }, () => g.lathe([[0, 0], [0.085, 0.07], [0, 0.2]], { n: 4, ...bz })); }));
    }));
    // the gate: shafts in three orders, their arches, and the points that hang from the innermost one
    for (const [h, w, d, z] of [[2.5, 0.15, 0.5, 0], [2.76, 0.13, 0.36, 0.16], [2.99, 0.13, 0.3, 0.3]]) line(g, ogive(h, 5.3, h === 2.5 ? 2.85 : h === 2.78 ? 3.25 : 3.55, 0, 16).map(([x, y]) => [x, y, z]), w, d);
    both((s) => { for (const [x, z, r] of [[2.62, 0.3, 0.11], [2.98, 0.42, 0.12], [2.62, -0.25, 0.1]]) g.at({ p: [s * x, 0, z] }, () => g.lathe([[r * 2, 0], [r * 2, 0.5], [r * 1.5, 0.62], [r * 1.7, 0.72], [r, 0.85], [r, 4.75], [r * 1.3, 4.82], [r * 1.05, 4.9], [r * 1.9, 5.2], [r * 2.1, 5.34]], { n: 8, ...bz, T: 1.2 })); g.box([s * 2.8, 0.35, 0.1], [0.9, 0.7, 1.1], { ...bz, bevel: 0.04 }); });
    times(13, (i) => { const P = ogive(2.42, 5.3, 2.75, 0, 14), p = P[i + 1], c = [0, 5.4], d = unit([c[0] - p[0], c[1] - p[1], 0]); g.at({ p: [p[0] + d[0] * 0.12, p[1] + d[1] * 0.12, 0.1] }, () => { sweep(g, loop(0, 0, 0.17, 7).map((q) => [...q, 0]), SQUARE(0.045, 0.08), { ...bz, c: 1.3, up: [0, 0, 1], closed: true }); g.at({ p: [d[0] * 0.24, d[1] * 0.24, 0] }, () => g.lathe([[0, -0.07], [0.06, 0], [0, 0.07]], { n: 5, ...bz, c: 1.6 })); }); });
    both((s) => line(g, curve([[s * 2.9, 6.6, 0.36], [s * 1.7, 8.3, 0.36], [s * 0.6, 9.4, 0.36], [0, 11.0, 0.36]], 4), 0.18, 0.3)); g.at({ p: [0, 10.9, 0.36] }, () => { g.lathe([[0.08, 0], [0.3, 0.16], [0.34, 0.3], [0.1, 0.42], [0.22, 0.55], [0, 0.9]], { n: 6, ...bz }); }); foil(g, 0, 9.3, 0.32, 0.07); plate(g, [[-0.9, 8.75], [0.9, 8.75], [0.2, 10.2], [-0.2, 10.2]], 0.1, 0.2, { ...bz, bevel: 0.02, c: 0.5 });
    // beside it, one narrow light on either hand
    both((s) => { const x = s * 4.3; g.box([x, 0.95, 0], [2.3, 1.9, 0.7], { ...bz, bevel: 0.05 }); both((k) => g.box([x + k * 0.52, 1.0, 0.36], [0.8, 1.2, 0.05], { ...bz, c: 0.5, bevel: 0.03 })); g.box([x, 1.95, 0], [2.4, 0.14, 0.8], { ...bz, bevel: 0.03 }); light(g, x, 0.95, 2.0, 5.2, 5.6, 7.45, { R: 0.3, n: 4, small: 0.17 }); });
    band(g, -3.65, 7.98, 4.0, 0.9); band(g, 3.65, 7.98, 4.0, 0.9);
    // the window: one great leaf, two lesser, eight lancets
    line(g, ogive(5.0, 10.8, 5.1, 0, 20), 0.3, 0.7); line(g, ogive(4.62, 10.8, 4.6, 0, 18), 0.16, 0.5); both((s) => line(g, [[s * 5.0, 8.4], [s * 5.0, 10.8]], 0.3, 0.7)); foil(g, 0, 14.2, 1.3, 0.13, PI / 4); foil(g, 0, 14.2, 0.55, 0.08, 0); both((k) => foil(g, k * 1.55, 13.0, 0.36, 0.05, PI / 4)); foil(g, 0, 12.55, 0.42, 0.055, PI / 4);
    both((s) => { line(g, ogive(2.35, 10.2, 2.75, s * 2.35, 14), 0.16, 0.4); foil(g, s * 2.35, 12.0, 0.6, 0.075); times(4, (i) => { const x = s * 2.35 + (i - 1.5) * 1.16; line(g, ogive(0.56, 10.1, 0.85, x, 8), 0.07); placed(g, x - 0.58, () => mullion(g, 0, 8.4, 10.1, 0.055)); if (i === 3) placed(g, x + 0.58, () => mullion(g, 0, 8.4, 10.1, 0.055)); }); both((k) => { line(g, ogive(1.16, 10.1, 1.9, s * 2.35 + k * 1.17, 10), 0.1); foil(g, s * 2.35 + k * 1.17, 11.15, 0.32, 0.05, PI / 4); }); foil(g, s * 3.55, 12.9, 0.42, 0.07); foil(g, s * 1.35, 12.55, 0.3, 0.06); });
    // the gable
    both((s) => { const A = [s * 5.75, 13.7], B = [0, 17.6], run = (dy, w, d, z) => line(g, [[A[0] * (1 + min(0, dy) * 0.05), A[1] + dy, z], [0, B[1] + dy * 1.15, z]], w, d); run(0.3, 0.2, 0.95, 0.05); run(0.08, 0.13, 0.75, 0.05); run(-0.62, 0.12, 0.7, 0.05); run(-0.8, 0.09, 0.5, 0.05); times(7, (i) => { const t = (i + 0.7) / 7.6; g.at({ p: [mix(A[0], 0, t), mix(A[1], B[1], t) - 0.28, 0.12] }, () => foil(g, 0, 0, 0.2, 0.04, PI / 4)); }); times(7, (i) => { const t = (i + 0.4) / 7.2; lily(g, mix(A[0], 0, t), mix(A[1], B[1], t) + 0.34, 0.8); }); });
    both((s) => plate(g, [[s * 5.2, 13.2], [0, 16.9], [0, 16.05], [s * 2.3, 14.7], [s * 4.3, 12.6], [s * 5.2, 12.0]], -0.08, 0.08, { ...bz, bevel: 0.02, c: 0.4 }));
    g.at({ p: [0, 17.95, 0] }, () => { g.lathe([[0.3, 0], [0.36, 0.14], [0.16, 0.3], [0.24, 0.42], [0.1, 0.6]], { n: 8, ...bz }); g.box([0, 1.7, 0], [0.32, 2.3, 0.26], { ...bz, bevel: 0.04 }); g.box([0, 1.9, 0], [1.5, 0.32, 0.26], { ...bz, bevel: 0.04 }); for (const [x, y] of [[-0.8, 1.9], [0.8, 1.9], [0, 2.9]]) g.at({ p: [x, y, 0] }, () => g.lathe([[0, -0.34], [0.32, 0], [0, 0.34]], { n: 6, ...bz })); });
    // its leaf, swung in
    g.at({ p: [2.42, 0, -0.2], r: [0, -1.95, 0] }, () => { const bz = { ...BRONZE, c: 2.9 }; g.at({ p: [-1.2, 0, 0] }, () => { both((s) => g.box([s * 1.12, 3.2, 0], [0.16, 6.2, 0.16], { ...bz, bevel: 0.03 })); line(g, ogive(1.12, 6.2, 1.5, 0, 10), 0.14, 0.16, bz); g.box([0, 1.0, 0], [2.2, 1.7, 0.1], { ...bz, bevel: 0.03 }); foil(g, 0, 1.0, 0.55, 0.1, 0, bz); for (const y of [0.12, 1.95, 3.7]) g.box([0, y, 0], [2.2, 0.16, 0.16], { ...bz, bevel: 0.03 }); both((s) => { line(g, ogive(0.52, 5.0, 0.9, s * 0.54, 8), 0.06, 0.09, bz); }); times(9, (i) => line(g, [[(i - 4) * 0.24, 1.95], [(i - 4) * 0.24, 5.35]], i === 4 ? 0.06 : 0.035, 0.06, bz)); times(6, (i) => line(g, [[-1.05, 4.0 + i * 0.36], [1.05, 4.0 + i * 0.36 + (i % 2 ? 0.5 : -0.5)]], 0.03, 0.05, bz)); foil(g, 0, 6.35, 0.5, 0.06, 0, bz); both((s) => foil(g, s * 0.54, 4.9, 0.26, 0.045, 0, bz)); }); });
    warm(g, (x, y) => clamp(1 - y / 5) * 0.8); lower(g, 0.46);
  }, o);
}

/* ---------- the walls ---------- */
const soot = (g, y0, k = 0.28) => grime(g, ([, y]) => (y < 0.8 ? 0.2 : k * clamp((y - y0) / 8)));
function walls(make) {
  // One bay, five metres wide: a deep pointed arch, a walk behind a balustrade, and another arch over that
  make('halls', 'hallUnlitBay', (g) => {
    const W = 5, Z = 0.7; storeys(g, { W, Z, h: 0.72, len: 1.3, ring: 0.36, rail: false, L: [{ y: 0, half: 1.62, spring: 5.75, lean: 0.62 }, { y: 9.15, half: 1.72, spring: 12.3, lean: 0.55 }], top: 17.4, cornice: false });
    for (const [h, l, r, z, y = 5.75, c = 0.8] of [[1.7, 0.62, 0.13, Z + 0.05], [1.83, 0.62, 0.1, Z + 0.02, 5.75, 0.45], [1.95, 0.62, 0.17, Z + 0.12], [2.2, 0.62, 0.15, Z + 0.24], [1.8, 0.55, 0.14, Z + 0.06, 12.3], [2.0, 0.55, 0.15, Z + 0.14, 12.3], [2.2, 0.55, 0.12, Z + 0.2, 12.3]]) { const A = pointed(h, y, l); stones(g, (t) => [...A(t).slice(0, 2), z], 9, SQUARE(r, r), { ...D, up: [0, 0, 1], T: 2.4, c }); }
    both((s) => { mould(g, [s * 2.06, 5.55, 0.12], [0.9, 1.5], [[0.05, 0.12], [0.14, 0.16]], { cuts: 1 }); shaft(g, [s * 1.95, 0, 0.9], 0.19, 5.6, { n: 9, head: 0.75, leaf: true }); slab(g, [s * 2.02, 0.3, 0.75], [0.95, 0.6, 0.95]); });
    for (const [h, z, r] of [[1.6, 0.46, 0.17], [1.5, 0.1, 0.17], [1.4, -0.26, 0.17]]) { const A = pointed(h, 5.75, 0.62); stones(g, (t) => [...A(t).slice(0, 2), z], 11, SQUARE(r * 1.9, r * 2), { ...D, up: [0, 0, 1], T: 2.4, c: 0.6 }); stones(g, (t) => { const p = A(t); return [p[0] * 1.0, p[1] - 0.02, z + r * 0.9]; }, 11, SQUARE(0.09, 0.09), { ...D, up: [0, 0, 1], T: 2.4, c: 1.1 }); if (z > 0.3) both((s) => shaft(g, [s * h, 0.3, z], 0.19, 5.5, { n: 9, head: 0.9 })); } both((s) => { g.box([s * 1.72, 3, -0.1], [0.12, 5.7, 1.0], { ...D, c: 0.3, bevel: 0 }); for (const z of [0.08, -0.3]) shaft(g, [s * 1.56, 0.3, z], 0.17, 5.5, { n: 7, head: 0.9 }); });
    slab(g, [0, 8.86, 0.75], [W, 0.2, 0.8], { cuts: 3 }); slab(g, [0, 9.1, 0.85], [W, 0.24, 1.1], { cuts: 3 }); slab(g, [0, 8.62, 0.72], [W, 0.16, 0.5], { cuts: 2 });
    const z = 0.62; slab(g, [0, 9.42, z], [3.7, 0.16, 0.36]); times(11, (k) => baluster(g, ((k + 0.5) / 11 - 0.5) * 3.5, 9.5, z, 0.92, 7, 0.95)); slab(g, [0, 10.5, z], [3.8, 0.2, 0.42], { cuts: 2 });
    soot(g, 9, 0.12);
  }, o);
  // The shafts between two bays, all the way up to where the vault began
  make('halls', 'hallUnlitPier', (g) => {
    stack(g, [0, -0.5], [1.15, 1.3], 0, 13, { h: 0.66, len: 1, sides: '+x-x+z' });
    slab(g, [0, 0.35, 0.35], [1.85, 0.7, 2.0]); slab(g, [0, 0.85, 0.35], [1.6, 0.3, 1.7]); for (const [x, z, r] of [[-0.33, 0.6, 0.31], [0.33, 0.6, 0.31], [-0.7, 0.14, 0.2], [0.7, 0.14, 0.2]]) shaft(g, [x, 0.95, z], r, 12.2, { n: r > 0.3 ? 13 : 9, head: r > 0.3 ? 1.2 : 1.0, leaf: true });
    mould(g, [0, 13.05, 0.3], [1.55, 1.4], [[0.05, 0.1], [0.12, 0.1]], { cuts: 1 }); soot(g, 7);
  }, o);
  // A column that stands alone on its block of stone
  make('halls', 'hallUnlitColumn', (g) => {
    slab(g, [0, 0.16, 0], [2.9, 0.32, 2.7], { cuts: 2 }); stack(g, [0, 0], [2.4, 2.2], 0.3, 1.45, { h: 0.55, len: 0.9 }); mould(g, [0, 1.45, 0], [2.3, 2.1], [[0.1, 0.12], [0.22, 0.16]], { cuts: 2 });
    for (const [x, z, r] of [[0.4, 0.4, 0.45], [-0.4, 0.4, 0.45], [0.4, -0.4, 0.45], [-0.4, -0.4, 0.45]]) shaft(g, [x, 1.7, z], r, 12.4, { n: 14, head: 1.5, leaf: true }); mould(g, [0, 13.75, 0], [2.1, 2.1], [[0.12, 0.16], [0.3, 0.22], [0.42, 0.26]], { cuts: 1 }); soot(g, 6, 0.36);
  }, o);
}

/* ---------- the vault ---------- */
// the arch over the whole of the screen, as it is painted: how high it stands over every place along the wall
const GREAT = [[10.8, 11], [9.95, 13.3], [9.71, 13.74], [8.91, 15.42], [8.05, 16.86], [6.64, 18.46], [5.06, 19.68], [3.9, 20.33], [1.96, 21.09], [0.5, 21.46], [-1.07, 21.7], [-5, 22.7], [-9, 23.4], [-12, 23.3], [-13.99, 22.59], [-16.06, 21.01], [-18.04, 18.66], [-20.28, 15.35], [-20.9, 13.7], [-21.4, 11]];
const along = (L, q) => { const s = L[0][0] > L.at(-1)[0] ? -1 : 1; let i = 1; while (i < L.length - 1 && (L[i][0] - q) * s < 0) i++; const [a, b] = [L[i - 1], L[i]]; return a[1] + ((b[1] - a[1]) * clamp((q - a[0]) / (b[0] - a[0]))); };
const crown = (z) => along(GREAT, z), dome = (t) => 13.3 + 9.6 * Math.sqrt(max(0, 1 - min(1, abs(t)) ** 2.1));
const CHOIR = (x, z) => max(crown(z), dome((x + 21.2) / 7.2)), NAVE = (x, z) => max(crown(z), dome((x + 0.75) / 13.25));
// where the sight through a pixel meets that ceiling
const meets = (u, v, roof, from) => { for (let Z = from; Z < 90; Z += 0.15) { const [x, y, z] = P3(u, v, Z); if (y >= roof(x, z)) return [x, y, z]; } return P3(u, v, 60); };
const ROLL = (w, h) => [[-w * 0.5, h * 0.5], [w * 0.5, h * 0.5], [w * 0.5, 0], [w * 0.3, -h * 0.16], [w * 0.22, -h * 0.5], [-w * 0.22, -h * 0.5], [-w * 0.3, -h * 0.16], [-w * 0.5, 0]];
const EYE = [at.eye.x, at.eye.y, at.eye.z];
const rib = (g, P, w, h = w, c = 0.95) => sweep(g, P, ROLL(w * 0.72, h * 0.85), { ...D, T: 2.2, c: c * 0.62, up: (i) => { const d = sub(P[i], EYE), l = hypot(d[0], d[2]); return unit([d[0] / l * 0.8, 0.8, d[2] / l * 0.8]); } });
// one stone of the web, seen from below
const course = (g, q, c = 0.82) => { let n = unit(cross(sub(q[1], q[0]), sub(q[3], q[0]))); if (dot(n, sub(EYE, q[0])) < 0) n = n.map((v) => -v); const l = g.R(0.5), uv = g.R() < 0.5 ? g.whole('block' + Math.floor(g.R(10)), [l, 0, l + 0.5, 1]) : g.patch('dressed', 0.8, 0.5, 3); g.quad(q, uv, { n, c: c * g.R(0.74, 1.1) }); };
const shrink = (q, k = 0.05) => { const m = [0, 1, 2].map((i) => (q[0][i] + q[1][i] + q[2][i] + q[3][i]) / 4); return q.map((p) => p.map((v, i) => mix(v, m[i], k))); };
// stones over a grid of places. keep(p): whether the vault still stands there
const web = (g, rows, cols, f, keep = () => true, c = 0.82) => { for (let i = 0; i < rows; i++) for (let j = -1; j < cols; j++) { const s = (i % 2) * 0.5, a = clamp((j + s) / cols), b = clamp((j + 1 + s) / cols); if (b - a < 1e-3) continue; const q = [f(i / rows, a), f(i / rows, b), f((i + 1) / rows, b), f((i + 1) / rows, a)]; if (!keep(q.reduce((m, p) => p.map((v, k) => m[k] + v / 4), [0, 0, 0]))) continue; course(g, shrink(q), c); } };
const seen = (p) => at.see(...p), path = (L, n = 5) => curve(L.map((q) => P3(...q)), n), even = (P, n) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hypot(...sub(P[i], P[i - 1]))); return (t) => { const d = t * L.at(-1); let i = 1; while (i < P.length - 1 && L[i] < d) i++; const k = clamp((d - L[i - 1]) / (L[i] - L[i - 1] || 1)); return P[i].map((v, q) => mix(P[i - 1][q], v, k)); }; };
const ruled = (g, A, B, rows, cols, keep, c, back = 0.12) => { const a = even(A), b = even(B); web(g, rows, cols, (s, t) => { const p = a(s), q = b(s), m = p.map((v, i) => mix(v, q[i], t)), d = unit(sub(m, EYE)), bow = back + 0.35 * sin(t * PI) * s; return m.map((v, i) => v + d[i] * bow + (i === 1 ? bow : 0)); }, keep, c); };
// lumps of what broke, along an edge
const rubble = (g, L, k = 0.6) => { for (const [u, v, Z, s = 1] of L) g.at({ p: P3(u, v, Z), r: [g.R(-0.4, 0.4), g.R(TAU), g.R(-0.4, 0.4)] }, () => slab(g, [0, 0, 0], [g.R(0.45, 1.1) * k * s, g.R(0.25, 0.6) * k * s, g.R(0.5, 1) * k * s], { bevel: 0.09, c: g.R(0.35, 0.65), T: 2.4 })); };
const spread = (L, n, Z, s = 1) => times(n, (i) => { const t = (i / (n - 1)) * (L.length - 1), k = min(L.length - 2, Math.floor(t)); return [mix(L[k][0], L[k + 1][0], t - k), mix(L[k][1], L[k + 1][1], t - k), Z, s]; });
// the edges of the hole, as columns by rows
const HOLE1 = [[-40, 1010], [15, 1010], [26, 985], [40, 952], [62, 944], [90, 958]], HOLE2 = [[60, 940], [90, 955], [105, 1000], [130, 1008], [165, 1022], [200, 1046], [215, 1056], [236, 1074]], HOLE3 = [[1070, 236], [1110, 243], [1135, 226], [1160, 212], [1400, 100]];

function vaults(make) {
  // over the nave: the end that still hangs from the left wall, and the fans of ribs that have lost their crown
  make('halls', 'hallUnlitVault', (g) => {
    const G = curve(GREAT.slice(1, -1).map(([z, y]) => [-14, y, z]), 3), whole = (p) => { const [u, v] = seen(p); return u < along(HOLE1, v) - g.R(26) && v < 330; };
    for (const [L, w, d, c] of [[G.filter((p) => p[2] > -1), 0.62, 0.9, 1], [G.filter((p) => p[2] < -13.4), 0.62, 0.9, 1]]) { rib(g, L.map(([x, y, z]) => [x + 0.2, y, z]), w, d, c); rib(g, L.map(([x, y, z]) => [x + 0.75, y + 0.5, z * 1.0]), 0.36, 0.5, c * 0.95); }
    for (const [near, c] of [[true, 0.42], [false, 0.6]]) web(g, 30, 16, (t, s) => { const x = -13.4 + s * 13, z = 11.4 - t * 15; return [x, NAVE(x, z) + 0.35, z]; }, (p) => p[2] > 5 === near && whole(p), c);
    // from the shafts at the left end of the screen
    for (const L of [[[478, 245], [474, 160], [468, 60], [462, -30]], [[512, 245], [522, 170], [545, 90], [582, 10], [600, -20]], [[540, 250], [556, 170], [590, 90], [650, 25], [690, -15]], [[495, 247], [496, 165], [503, 80], [512, -20]], [[526, 249], [538, 170], [565, 95], [612, 25], [640, -20]]]) rib(g, curve(L.map(([u, v], i) => P3(u, v, 20.6 - [0, 0.2, 0.9, 1.6, 1.9][i])), 5), 0.36, 0.6, 1.15);
    rib(g, curve([[402, 5], [440, 80], [462, 170], [470, 240]].map(([u, v]) => P3(u, v, 20.2)), 5), 0.26, 0.4); web(g, 14, 8, (t, s) => P3(mix(mix(405, 470, t ** 0.7), mix(640, 520, t ** 0.7), s), mix(-20, 250, t), 21.3 + 0.8 * s), undefined, 0.26); skin(g, 6, 6, (j, q) => { const t = j / 5, s = q / 5; return P3(mix(mix(400, 470, t ** 0.7), mix(640, 520, t ** 0.7), s), mix(-25, 250, t), 21.5 + 0.8 * s); }, { tile: 'stone', T: 3, out: (p) => sub(EYE, p), c: 0.14 });
    // and from the other end of it
    const A = path([[1257, 500, 48.4], [1258, 420, 47.6], [1264, 320, 46.4], [1277, 240, 45.2], [1296, 165, 44]]), B = path([[1275, 500, 48.8], [1290, 420, 48], [1322, 340, 46.8], [1384, 252, 44.8], [1432, 212, 43.4], [1490, 180, 42.4]]), C = path([[1280, 490, 49.4], [1300, 410, 50], [1335, 350, 50.8], [1385, 310, 51.6], [1448, 284, 52.4]]);
    rib(g, A, 0.55, 0.7); rib(g, B, 0.8, 1.0, 1.05); rib(g, C, 0.42, 0.55); const g2 = G.filter((p) => p[2] < -13.2).reverse(), jag = (L) => (p) => { const [u, v] = seen(p); return v > along(L, u); };
    ruled(g, g2.map(([x, y, z]) => [x + 0.35, y + 0.9, z]), A, 17, 7, jag([[1150, 215], [1200, 182], [1250, 185], [1300, 178]])); ruled(g, A, B, 17, 9, jag([[1250, 185], [1320, 190], [1345, 235], [1390, 215], [1420, 200]])); ruled(g, B, C, 16, 9, jag([[1300, 200], [1398, 252], [1450, 288]]));
    const E1 = path([[1343, 530, 56], [1350, 440, 55.4], [1368, 370, 54.8], [1412, 304, 54]]), F1 = path([[1352, 530, 56], [1372, 440, 55.5], [1405, 375, 54.6], [1445, 338, 53.6], [1482, 318, 52.8]]), H1 = path([[1358, 520, 57], [1378, 450, 58], [1412, 402, 59], [1470, 376, 60]]);
    rib(g, E1, 0.42, 0.55); rib(g, F1, 0.6, 0.8); rib(g, H1, 0.36, 0.5); ruled(g, C, E1, 13, 6, jag([[1380, 300], [1440, 282]]), 0.74); ruled(g, E1, F1, 13, 6, jag([[1405, 290], [1470, 300]]), 0.76); ruled(g, F1, H1, 12, 6, undefined, 0.72);
    const I1 = path([[1424, 545, 66], [1436, 470, 64], [1458, 415, 62], [1478, 384, 60]]), J1 = path([[1430, 545, 66], [1452, 480, 62], [1482, 430, 57], [1500, 412, 53]]); rib(g, I1, 0.42, 0.55); rib(g, J1, 0.6, 0.8); ruled(g, H1, I1, 11, 6, undefined, 0.7); ruled(g, I1, J1, 10, 4, undefined, 0.7);
    rubble(g, [...spread([[1160, 192], [1185, 186], [1212, 190], [1240, 186], [1258, 178]], 9, 45.5, 1.5), ...spread([[1305, 190], [1322, 212], [1312, 232]], 6, 45, 1.2), ...spread([[1335, 240], [1372, 228]], 3, 46, 1.1), ...spread([[1395, 256], [1428, 276], [1470, 296]], 6, 50, 1.2)], 0.75);
    // on the right they spring from every pair of shafts
    const K = (L, z0, z1) => path(L.map(([u, v], i) => [u, v, mix(z0, z1, i / (L.length - 1))])), R1 = K([[2222, 285], [2212, 180], [2178, 80], [2128, 0], [2100, -30]], 22.4, 26), R2 = K([[2203, 290], [2186, 235], [2148, 160], [2068, 97], [1984, 80], [1950, 84]], 22.8, 28), R3 = K([[2150, 405], [2140, 330], [2112, 245], [2070, 170], [2050, 140]], 26, 28.5), R4 = K([[2140, 408], [2128, 350], [2098, 274], [2037, 197], [1963, 158], [1890, 147], [1832, 143]], 26.2, 31.5), R5 = K([[2106, 475], [2094, 390], [2062, 310], [2008, 252], [1940, 232]], 31, 36), R0 = K([[2312, 100], [2306, 50], [2296, -20]], 17.4, 17.8), R9 = K([[2342, 30], [2338, -20]], 17.4, 17.6), RA = K([[2190, 288], [2160, 210], [2100, 130], [2037, 100]], 23.2, 28.4);
    for (const [P, w] of [[R1, 0.4], [R2, 0.5], [R4, 0.52], [R5, 0.4], [R0, 0.42], [R9, 0.36]]) rib(g, P, w * 1.05, w * 1.5, 0.7);
    ruled(g, R2, R1, 16, 8, jag([[1900, 70], [1965, 60], [2000, -20], [2200, -60]]), 0.36); ruled(g, R4, R2, 16, 7, (p) => { const [u, v] = seen(p); return u > along([[60, 1950], [100, 1905], [160, 1895], [215, 1880]], v); }, 0.36); ruled(g, R5, R4, 14, 7, (p) => seen(p)[0] > 1880, 0.36); web(g, 10, 8, (t, s) => P3(mix(mix(2120, 2235, t), mix(2300, 2250, t), s), mix(-20, 270, t), 22.6 - 3.5 * s * (1 - t)), undefined, 0.36);
    // the vault behind the gallery at the left, and the second arch that stands in it
    { const on = (u, v, d = 0) => { const [x, z] = at.onX(u, -19.8 + d); return [x, at.height(x, z, v), z]; }, arc = (L, w, c, d) => rib(g, curve(L.map(([u, v]) => on(u, v, d)), 5), w, w * 1.1, c); arc([[290, 325], [284, 270], [271, 232], [243, 176], [207, 104], [154, 64], [120, 54]], 0.34, 1.05); arc([[298, 325], [288, 285], [258, 214], [193, 146], [100, 134], [70, 140]], 0.3, 0.95); arc([[207, 90], [250, 92], [300, 112], [350, 150]], 0.3, 0.95, 0.1); arc([[316, 325], [320, 240], [343, 186], [385, 148], [430, 130]], 0.42, 1.2, 0.2); arc([[340, 325], [345, 252], [365, 206], [397, 178], [430, 165]], 0.34, 1.1, 0.1);
      for (const [u, r] of [[294, 0.17], [316, 0.19], [340, 0.17]]) { const [x, , z] = on(u, 325, 0.1); shaft(g, [x, 9.5, z], r, at.height(x, z, 322) - 9.5, { n: 9, head: 0.7, leaf: true }); } }
    // the arch across the far end
    const Q = path([[1908, 510, 53], [1914, 440, 53], [1936, 380, 53.4], [1986, 344, 54], [2028, 382, 55], [2058, 445, 56], [2074, 520, 56.5]]); rib(g, Q, 1.0, 1.4); rib(g, Q.map((p) => [p[0], p[1] + 0.8, p[2] - 0.6]), 0.5, 0.8); web(g, 5, 18, (t, s) => { const p = even(Q)(s); return [p[0], p[1] + 0.7 + t * 4.2, p[2] + 0.2]; }, (p) => seen(p)[1] > 250, 0.62);
    rubble(g, [...spread([[1925, 92], [1900, 118], [1888, 150], [1902, 190], [1918, 210]], 9, 30.5, 1.1), ...spread([[1960, 62], [1975, 36], [1990, 14]], 5, 29, 1)], 0.7);
    grime(g, ([, y, z]) => 0.2 * clamp((y - 20) / 5) + (z < -19 ? 0.4 * clamp((21 - y) / 4) : 0));
  }, { ...up, rays: 8 });

  // over the lit chapel: whole towards us, open to the night at its far end
  make('halls', 'hallUnlitChoir', (g) => {
    const lie = (L, w, back = 26, n = 4) => { const P = curve(L.map(([u, v]) => meets(u, v, CHOIR, back)), n).filter((p) => p[0] > -28.2); if (P.length > 2) { rib(g, P.map(([x, y, z]) => [x, y - 0.02, z]), w * 1.7, w * 0.6, 0.55); rib(g, P.map(([x, y, z]) => [x, y - 0.22, z]), w * 1.15, w * 1.3, 1.1); } }, whole = (p) => { const [u, v] = seen(p); return (u < along(HOLE2, v) - g.R(30) || v > along(HOLE3, u) + g.R(24)); };
    web(g, 58, 26, (t, s) => { const x = -14.1 - s * 14, z = 10.4 - t * 31; return [x, CHOIR(x, z) + 0.25, z]; }, whole, 0.72);
    web(g, 24, 13, (t, s) => { const x = -14.1 - s * 14, z = 10.4 - t * 31; return [x, CHOIR(x, z) + 0.6, z]; }, (p) => { const [u, v] = seen(p); return u < along(HOLE2, v) - 45 || v > along(HOLE3, u) + 45; }, 0.4);
    lie([[614, 142], [650, 122], [693, 116], [745, 128], [800, 150], [840, 160], [903, 196], [945, 233], [985, 278]], 0.42); lie([[640, 92], [690, 92], [740, 112], [762, 136]], 0.4); lie([[764, 140], [785, 162], [804, 202], [818, 260], [826, 330]], 0.4); lie([[903, 88], [945, 158], [968, 212], [986, 262]], 0.4); lie([[580, 222], [614, 208], [650, 232], [676, 268], [690, 300]], 0.4);
    { const p = meets(757, 138, CHOIR, 26); g.at({ p: [p[0], p[1] - 0.25, p[2]] }, () => { const q = { n: 16, ...D, c: 0.42 }; g.lathe([[0, -0.4], [0.16, -0.38], [0.2, -0.28], [0.34, -0.3], [0.4, -0.18], [0.62, -0.14], [0.66, 0.2]], q); times(8, (i) => { const e = (i / 8) * TAU; g.at({ p: [cos(e) * 0.42, -0.24, sin(e) * 0.42] }, () => g.lathe([[0, -0.1], [0.09, -0.04], [0, 0.06]], { n: 6, ...D, c: 0.6 })); }); }); }
    times(64, (i) => { const L = i < 40 ? HOLE2 : HOLE3, t = (i < 40 ? i / 39 : (i - 40) / 23) * (L.length - 1.01), k = Math.floor(t), a = mix(L[k][0], L[k + 1][0], t - k), b = mix(L[k][1], L[k + 1][1], t - k), v = (i < 40 ? a : b) + g.R(-7, 7), u = (i < 40 ? b : a) + g.R(-20, 5); if (v < 95 || u > 1240) return; const p = meets(u, v, CHOIR, 26); g.at({ p: [p[0], p[1] + g.R(-0.1, 0.3), p[2]], r: [g.R(-0.6, 0.6), g.R(TAU), g.R(-0.6, 0.6)] }, () => slab(g, [0, 0, 0], [g.R(0.4, 0.8), g.R(0.25, 0.45), g.R(0.3, 0.7)], { bevel: 0.06, c: g.R(0.25, 0.5), T: 2.4 })); });
    // a slender shaft behind the porch, and the arch that comes down from it
    { const [x, , z] = P3(1072, 260, 50); shaft(g, [x, 0, z], 0.42, at.height(x, z, 238), { n: 10, head: 1.3, c: 0.5 }); lie([[1082, 272], [1124, 294], [1166, 338], [1192, 380], [1206, 420], [1212, 470]], 0.7, 44); }
    // its far wall, and the arches that stand along it
    const wall = (a, b, y0, y1, hole, c = 1) => { const L = hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-t[1], 0, t[0]]; bond(g, { y0, y1, h: 0.95, len: 1.9, wild: 0.02, c, spans: (y) => (hole ? hole(y) : [[0, L]]), at: (u, y) => [[a[0] + t[0] * u, y, a[1] + t[1] * u], n] }); };
    wall([-28.4, 10.6], [-28.4, -21], 0, 16); wall([-28.4, -21], [-14, -21], 0, 24, undefined, 0.36);
    for (const z of [6.5, 1.8, -2.9, -7.6, -12.3, -17]) { for (const dz of [-0.45, 0, 0.45]) g.at({ p: [-28.1, 0, z + dz] }, () => g.lathe([[0.3, 0], [dz ? 0.18 : 0.28, 0.4], [dz ? 0.18 : 0.28, 11.2], [0.4, 12]], { n: 8, ...D, T: 4 })); }
    for (const z of [4.15, -0.55, -5.25, -9.95, -14.65]) { const A = pointed(1.8, 9.6, 0.6); for (const [k, r] of [[0, 0.3], [0.35, 0.22]]) sweep(g, times(15, (i) => { const [x, y, u, v] = A(i / 14); return [-28.1 + k * 0.4, y + v * k, z - x - u * k]; }), SQUARE(r, 0.4), { ...D, up: [1, 0, 0], cap: false, T: 2.4 }); }
    const onW = (L) => curve(L.map(([u, v]) => { const [x, z] = at.onZ(u, -19.9); return [x, at.height(x, z, v), z]; }), 4); for (const L of [[[1100, 500], [1104, 445], [1122, 418], [1140, 408], [1162, 420], [1178, 446], [1184, 500]], [[1186, 500], [1190, 440], [1206, 404], [1226, 390], [1250, 410]], [[1084, 420], [1090, 360], [1112, 322], [1140, 306], [1172, 322], [1200, 372], [1212, 440]]]) rib(g, onW(L), 0.42, 0.55, 0.9);
  }, { ...up, rays: 8 });

  // what the fall has left before the tower: springers on the free columns, an arch between two of them, and the timbers of the roof
  make('halls', 'hallUnlitRuin', (g) => {
    const wz = (u) => 1 / mix(1 / 45, 1 / 58, (u - 1520) / 88), on = (u, v, d = 0) => { const p = P3(u, v, wz(u)); return [p[0] - 0.3 * d, p[1], p[2] - d]; };
    // the wall over it: stones between its broken top and the arch
    const TOP = [[1476, 322], [1481, 286], [1490, 266], [1508, 259], [1524, 262], [1534, 274], [1548, 284], [1560, 304], [1576, 316], [1590, 326], [1602, 350], [1618, 366], [1630, 390], [1644, 412], [1652, 432]], LOW = [[1476, 396], [1484, 400], [1530, 398], [1538, 386], [1552, 368], [1575, 356], [1600, 366], [1618, 390], [1630, 420], [1636, 446], [1652, 446]];
    { const m = 11, H0 = 19.5, FLAT = unit(cross(sub(on(1600, 400), on(1500, 400)), sub(on(1500, 300), on(1500, 400)))); for (let j = 0; j < m; j++) for (let u0 = 1476 - (j % 2) * 5; u0 < 1652;) { const u1 = min(1653, u0 + g.R(13, 24)), v0 = 256 + j * H0, v1 = v0 + H0, A = max(1476, u0), a = max(v0, along(TOP, A) + g.R(-2.5, 2.5)), b = max(v0, along(TOP, u1) + g.R(-2.5, 2.5)), c0 = min(v1, along(LOW, A)), d = min(v1, along(LOW, u1)); u0 = u1; if (c0 - a < 2 && d - b < 2) continue; const z = g.R(-0.14, 0.14), Q = [on(A, max(c0, a), z), on(u1, max(d, b), z), on(u1, b, z), on(A, a, z)], c = g.R(1.15, 1.8), N = FLAT; g.quad(shrink(Q, 0.035), g.whole('block' + Math.floor(g.R(10))), { n: N, c });  } }
    // the arch between the two columns: rolls and hollows one outside the other, from capital to capital, and what is behind them
    const ARC = [[1548, 476], [1549, 436], [1557, 404], [1575, 385], [1593, 399], [1606, 434], [1612, 482], [1613, 530]], L = curve(ARC.map(([u, v]) => [u, v, 0]), 5), out = L.map((p, i) => { const q = L[min(L.length - 1, i + 1)], o = L[max(0, i - 1)], d = [q[0] - o[0], q[1] - o[1]], l = hypot(...d); return [d[1] / l, -d[0] / l]; }), off = (e, d) => L.map((p, i) => on(p[0] + out[i][0] * e, p[1] + out[i][1] * e, d));
    { const face = (e0, e1, d, c) => { const a = off(e0, d), b = off(e1, d); times(a.length - 1, (i) => { const Q = [a[i], a[i + 1], b[i + 1], b[i]]; g.quad(Q, g.patch('dressed', 0.5, 0.4, 3), { n: unit(sub(EYE, Q[0])), c: c * g.R(0.85, 1.1) }); }); }; face(-2, 32, 0.05, 0.42);
      const a = off(-2, 0.05), b = off(-2, 1.8); times(a.length - 1, (i) => { const Q = [a[i], a[i + 1], b[i + 1], b[i]], m = on(1580, 470, 1); let n = unit(sub(m, Q[0])); g.quad(Q, g.patch('dressed', 0.5, 0.4, 3), { n, c: 0.75 * g.R(0.85, 1.1) }); });
      for (const [e, w, c] of [[1, 0.24, 1.0], [8, 0.34, 0.95], [16, 0.26, 0.8], [24, 0.36, 1.05]]) { const P = off(e, -0.12), A = even(P); stones(g, A, 13, ROLL(w, w * 1.1), { ...D, T: 2, up: [EYE[0] - P[0][0], 0.1, EYE[2] - P[0][2]].map((v) => v / 90), c }); } }
    const pile = (w, h, d, c) => times(2, (j) => { const f = 0.5 + (j ? g.R(-0.16, 0) : g.R(0, 0.16)); for (const [a, b] of [[0, f], [f, 1]]) { const W = (b - a) * w; slab(g, [(a + b - 1) * w / 2 + g.R(-0.05, 0.05), (j - 0.5) * h / 2, g.R(-0.07, 0.07)], [W - 0.02, h / 2 - 0.015, d + g.R(-0.12, 0.12)], { bevel: 0.05, c: c * g.R(0.85, 1.1), T: 2.4 }); } });
    // the broken end of it over the nearer column, stone on stone
    // ribs that rise from the capitals and end in the air
    const flute = (u, v, Z, L, c0 = 1) => { for (const [du, w, lean, top] of L) { const a = P3(u + du, v, Z), b = P3(u + du * 1.08 + lean * 0.3, mix(v, top, 0.55), Z), c = P3(u + du * 1.2 + lean, top, Z); sweep(g, curve([a, b, c], 4), ROLL(w, w * 1.2), { ...D, T: 2, up: unit([a[0] - EYE[0], 0.1, a[2] - EYE[2]]), c: c0 }); } };
    flute(1520, 474, 44.6, [[-26, 0.6, -12, 384], [-14, 0.62, -9, 386], [-3, 0.62, -5, 388], [8, 0.6, -1, 390]]); flute(1615, 530, 57.2, [[14, 0.62, 8, 430], [22, 0.62, 13, 434]], 0.85);
    flute(1858, 434, 41, [[-24, 0.5, -12, 372], [-12, 0.55, -10, 340], [2, 0.6, -4, 330], [16, 0.6, 0, 330], [28, 0.6, 2, 330]]);
    for (const [u, v, w, h, y] of [[1862, 404, 60, 44, 0.05], [1864, 366, 58, 36, -0.1], [1866, 334, 62, 34, 0.12], [1872, 306, 62, 32, -0.08], [1878, 278, 66, 30, 0.1], [1888, 252, 56, 28, -0.12], [1900, 228, 52, 30, 0.15], [1912, 202, 52, 30, -0.1], [1920, 176, 44, 30, 0.1]]) { const Z = v < 260 ? 38 : 41, p = P3(u, v, Z), m = Z / at.f; g.at({ p, r: [0, y * 0.4 - 0.35, 0] }, () => pile(w * m, h * m, 2.0, v < 330 ? 0.95 : 0.8)); }
    // timbers: from pixel to pixel, how wide, how far
    const beam = (u0, v0, u1, v1, w, Z0, Z1 = Z0, more = 1) => { const a = P3(u0, v0, Z0), b = P3(u1, v1, Z1), k = (w * 1.3 * Z0) / at.f, dir = unit(sub(b, a)); sweep(g, [a, ...times(3, (i) => a.map((v, q) => mix(v, b[q], (i + 1) / 4) + (q === 1 ? g.R(-0.06, 0.06) : 0))), b], SQUARE(k, k * more), { ...wood, up: [0, 0.3, -1] }); for (const [p, s] of [[a, -1], [b, 1]]) times(3, (i) => { const j = (i - 1) * k * 0.3, q = [p[0] + j * 0.4, p[1] + j, p[2] + 0.1 * i]; sweep(g, [add3(q, dir, -s * 0.2), add3(q, dir, s * g.R(0.3, 1.0) * min(1.2, k * 2))], SQUARE(k * 0.3, k * 0.4), { ...wood, up: [0, 0.3, -1], size: (t) => (s > 0 ? 1.1 - t : 0.2 + t) }); }); }, add3 = (a, d, k) => a.map((v, i) => v + d[i] * k);
    for (const b of [[1172, 146, 1306, 62, 15, 38], [1306, 62, 1400, 2, 15, 38], [956, 92, 1124, 4, 13, 33], [1288, 50, 1358, 158, 18, 37], [1340, -6, 1416, 120, 13, 38], [1190, 140, 1240, 188, 7, 39], [1330, 152, 1392, 220, 11, 42], [1358, 176, 1416, 146, 10, 41], [1322, 214, 1398, 172, 9, 42.5], [1412, 166, 1492, 272, 10, 43], [1420, 272, 1508, 226, 9, 46], [1442, 292, 1540, 229, 9, 45], [1510, 228, 1532, 276, 10, 46], [1532, 276, 1572, 314, 10, 46], [1522, 286, 1580, 258, 10, 47], [1568, 326, 1616, 302, 9, 49], [1570, 332, 1616, 314, 6, 48.6], [1434, 196, 1492, 172, 13, 42.2], [1424, 186, 1452, 178, 8, 42], [1300, 190, 1316, 158, 9, 44], [1296, 186, 1300, 154, 8, 44.4],
      [1752, 26, 1792, -4, 16, 30], [1863, -10, 1874, 78, 15, 30], [1828, 48, 1966, 36, 14, 30.4], [1885, 108, 1890, 212, 10, 32], [1824, 208, 1888, 194, 10, 33], [1846, 221, 1920, 210, 9, 33.4], [1840, 124, 1884, 122, 14, 32], [1820, 130, 1850, 140, 9, 32], [1100, 190, 1140, 175, 10, 34], [1092, 180, 1130, 160, 10, 36], [1096, 170, 1118, 196, 6, 36], [1090, 100, 1165, 60, 8, 36]]) beam(...b);
    // what is left of the roof: heavy rafters over a dark tangle of boards
    { const EDGE = [[900, 60], [960, 96], [1030, 112], [1100, 140], [1165, 152], [1230, 128], [1290, 112], [1390, 66], [1500, 2], [1560, -40]], ends = (u, stop) => { let k = 0; while (k < 260 && -60 + k < along(EDGE, u + k * 0.68) - stop) k += 2; return [u + k * 0.68, -60 + k]; };
      for (const [u, more, w] of [[905, 6, 20], [1052, 20, 20], [1238, 40, 20]]) { const [a, b] = ends(u, -more); beam(u, -60, a, b, w, 37.2); }
      // the boards that still lie on them, in two places
      for (const [u0, u1, v0, v1] of [[985, 1095, -30, 62], [1215, 1345, -30, 96]]) times(5, (i) => { const u = mix(u0, u1, (i + 0.5) / 5), l = g.R(-14, 10); sweep(g, [P3(u - 34, v0, 39.4), P3(u + 30, v1 + l, 39)], SQUARE(((u1 - u0) / 5) * 0.028, 0.08), { ...wood, c: g.R(0.3, 0.55), up: [0, 0.3, -1] }); }); }
    for (const b of [[958, 78, 1215, -50, 14, 36.4], [1050, 118, 1360, -48, 14, 36.4]]) beam(...b);
    for (const [u, v0, v1, w, lean] of [[1112, 130, 236, 9, 6], [1140, 120, 280, 7, -8], [1062, 100, 172, 8, 5]]) beam(u, v0, u + lean, v1, w, 40, 40.4, 0.3);
    { const Q = [[1090, 190], [1260, 176], [1260, 330], [1090, 330]].map(([u, v]) => P3(u, v, 56)); g.quad(Q, g.patch('dressed', 0.8, 1, 3), { c: 0.1, n: [0, -0.3, 1] }); }
    // boards still nailed across them
    g.box(P3(1950, 14, 31.4), [1.6, 1.6, 1.4], { ...wood, c: 0.45 });
    // the head of a fallen shaft, at the front
    { const [x, , z] = P3(2285, 1420, 10.1); g.at({ p: [x, 0.52, z], r: [0.05, 0.62, 0.12] }, () => { slab(g, [-0.66, -0.06, 0], [1.3, 0.68, 0.72], { bevel: 0.03, T: 1.5, c: 0.55 }); g.at({ p: [0.1, 0.0, 0], r: [0, 0, -PI / 2] }, () => g.lathe([[0.5, -0.12], [0.62, -0.02], [0.6, 0.1], [0.5, 0.14]], { n: 18, ...D, c: 0.5 })); slab(g, [0.3, 0.02, 0], [0.34, 1.12, 1.16], { bevel: 0.06, T: 1.5, c: 0.55 }); slab(g, [0.56, 0.04, 0], [0.2, 1.26, 1.32], { bevel: 0.05, T: 1.5, c: 0.5 }); slab(g, [0.8, 0.06, 0], [0.28, 1.4, 1.48], { bevel: 0.06, T: 1.5, c: 0.55 }); }); }
    { const [x, , z] = P3(2068, 1375, 11.2); g.at({ p: [x, 0.22, z], r: [0.05, 0.5, 0.04] }, () => slab(g, [0, 0, 0], [0.72, 0.5, 0.56], { bevel: 0.06, T: 1.5, c: 0.55 })); }
    grime(g, ([, y]) => (y < 3 ? 0.24 : 0.15 * clamp((y - 18) / 6))); lower(g, 0.62);
  }, { ...up, rays: 8 });
}

/* ---------- the tower of wax, and the iron ---------- */
// Its turns, from the foot up: how wide, where its ledge lies, how much higher that is on the right, how many niches go round it. The hall sets the candles
export const TIERS = [[7.9, 4.6, -0.9, 18], [6.7, 9.2, 1.1, 16], [4.4, 14.7, 0.6, 12], [3.05, 18.9, 0.7, 9], [2.0, 22.2, 0.15, 7], [1.6, 24.6, 0, 0]];
function towers(make) {
  make('halls', 'hallUnlitSpire', (g) => {
    const on = (a, r, y) => [Math.sin(a) * r, y, cos(a) * r], ledge = (i, a) => TIERS[i][1] + TIERS[i][2] * Math.sin(a), P = times(6, () => [g.R(TAU), g.R(TAU), g.R(TAU), g.R(TAU)]);
    TIERS.forEach(([r, , , m], i) => {
      const floor = (a) => (i ? ledge(i - 1, a) - 0.1 : 0), n = 48, swell = i ? 1 : 1.14;
      // the wall, course over course
      const rows = 9; skin(g, rows, n + 1, (j, q) => { const a = PI + (q / n) * TAU, t = j / (rows - 1); return on(a, r * mix(swell, 1, t ** 0.6) * (j === rows - 1 ? 1.03 : 1), mix(floor(a), ledge(i, a), t)); }, { tile: 'stone', T: 3, out: (p) => [p[0], 0, p[2]], c: (j) => mix(1.3, 0.75, j / (rows - 1)) });
      // blind niches between slender shafts
      times(m, (k) => { const a = ((k + 0.5) / m) * TAU + 0.15 * i, y0 = floor(a) + 0.35, H = ledge(i, a) - 0.75 - y0, w = ((TAU * r) / m) * 0.21; if (H < 1.3 || cos(a) < -0.5) return; const h = min(H, 2.9), sp = h - w * 1.5;
        g.at({ p: on(a, r * (i ? 1 : 1.06) + 0.04, y0), r: [0, a, 0] }, () => { plate(g, [[-w, 0], [w, 0], ...ogive(w, sp, w * 1.45, 0, 8).reverse()], -0.06, 0.02, { ...D, bevel: 0, c: 0.95, T: 2 }); sweep(g, [[-w, 0, 0.06], ...ogive(w, sp, w * 1.45, 0, 8).map(([x, y]) => [x, y, 0.06]), [w, 0, 0.06]], SQUARE(0.13, 0.2), { ...D, up: [0, 0, 1], cap: false, c: 1.25 }); sweep(g, ogive(w * 1.3, sp, w * 2.1, 0, 8).map(([x, y]) => [x, y, 0.05]), SQUARE(0.09, 0.16), { ...D, up: [0, 0, 1], cap: false, c: 1.0 }); g.at({ p: [w * 1.75, 0, 0.02] }, () => g.lathe([[0.2, -0.2], [0.13, 0.05], [0.12, sp], [0.22, sp + 0.25], [0.1, sp + 0.35], [0.1, H + 0.3]], { n: 6, ...D })); if (k % 3 === 1) g.at({ p: [0, 0.1, 0.05] }, () => g.lathe([[0.22, 0], [0.16, sp * 0.4], [0.2, sp * 0.62], [0.08, sp * 0.74], [0.11, sp * 0.84], [0, sp * 0.95]].map(([x, y]) => [x * min(1, w * 1.6), y]), { n: 7, ...D, c: 0.9 })); }); });
      // the ledge of stone, and the wax that has come over it in one broad sheet with tongues
      const N = max(54, Math.round(r * 20)), room = (a) => ledge(i, a) - floor(a), fall = (a) => { const [p0, p1, p2, p3] = P[i], s = (k, p) => 0.5 + 0.5 * Math.sin(k * a + p), broad = s(3, p0) * 0.6 + s(5, p1) * 0.4, tongue = max(0, s(Math.round(r * 3.1) + 5, p2) * 0.75 + s(Math.round(r * 5.3) + 4, p3) * 0.5 - 0.45) / 0.8; return min(room(a) * 0.93, 0.45 + broad * 0.8 + tongue ** 1.6 * 2.9); };
      const jit = times(N, () => g.R(-0.05, 0.05)); skin(g, 9, N + 1, (j, q) => { const a = PI + (q / N) * TAU, e = jit[q % N], y = ledge(i, a), L = fall(a), f = clamp(0.35 + r / 9), W = Math.round(r * 6.5), lob = f * (0.13 * Math.sin(a * W) + 0.07 * Math.sin(a * Math.round(r * 11) + 2)); return [on(a, r - 0.9, y + 0.16), on(a, r + 0.05, y + 0.14 + e), on(a, r + 0.36 * f + lob * 0.5, y + 0.06 + e), on(a, r + 0.46 * f + lob, y - 0.14), on(a, r + 0.4 * f + lob, y - L * 0.35), on(a, r + 0.32 * f + lob * 1.2, y - L * 0.65), on(a, r + 0.24 * f + lob, y - L * 0.88), on(a, r + 0.12 * f + lob * 0.5, y - L), on(a, r - 0.05, y - L + 0.05)][j]; }, { tile: 'wax', T: 1.8, out: (p, j) => [p[0], j < 2 ? 9 : 1, p[2]], c: (j, q) => { const k = [0.8, 1.05, 1.15, 1.05, 0.92, 0.8, 0.7, 0.6, 0.3][j] * (1.15 + 0.3 * Math.sin((PI + (q / N) * TAU) * Math.round(r * 6.5))); return [k, k * 0.96, k * 0.88]; } });
      if (i === 5) skin(g, 2, 25, (j, q) => on((q / 24) * TAU, j ? 1.3 : 0.02, 24.8), { tile: 'wax', out: () => [0, 1, 0], c: 1 });
    });
    warm(g, () => 0.12); lower(g, 0.72);
  }, { ...o, reach: 0.9, deep: 0.35, rays: 14 });

  // a riveted band on six chains that meet in one collar; ten cups, each with a point under it
  make('halls', 'hallUnlitCorona', (g) => {
    const R = 1.46, Y = -2.0, dark = { tile: 'bronze', T: 0.6, c: 0.5 }, gold = { tile: 'bronze', T: 0.6, c: 1.35 }, tie = { tile: 'bronze', T: 0.4, c: 0.75 };
    g.lathe([[0, 0], [0.1, -0.02], [0.32, -0.08], [0.36, -0.14], [0.33, -0.3], [0.27, -0.36], [0, -0.34]], { n: 14, ...dark }); g.lathe([[0.345, -0.1], [0.385, -0.14], [0.345, -0.18]], { n: 14, ...gold }); g.lathe([[0.33, -0.27], [0.36, -0.31], [0.3, -0.35]], { n: 14, ...gold });
    times(6, (i) => { const a = ((i + 0.5) / 6) * TAU, p = [Math.sin(a) * 0.24, -0.34, cos(a) * 0.24], q = [Math.sin(a) * (R - 0.03), Y + 0.1, cos(a) * (R - 0.03)], d = sub(q, p), l = hypot(...d), u = unit(d), s = [cos(a), 0, -Math.sin(a)], t = cross(u, s), n = Math.round(l / 0.17); times(n, (k) => { const m = p.map((v, e) => v + (d[e] * (k + 0.5)) / n), w = k % 2 ? s : t; sweep(g, times(7, (e) => { const b = (e / 7) * TAU; return m.map((v, x) => v + u[x] * cos(b) * (l / n) * 0.66 + w[x] * Math.sin(b) * 0.05); }), SQUARE(0.03, 0.03), { ...tie, closed: true, up: k % 2 ? t : s }); }); });
    g.lathe([[R, Y - 0.13], [R + 0.03, Y - 0.13], [R + 0.03, Y + 0.13], [R, Y + 0.13]], { n: 36, ...dark }); g.lathe([[R - 0.01, Y + 0.13], [R - 0.01, Y - 0.13]], { n: 36, ...gold }); for (const y of [Y - 0.13, Y + 0.13]) g.lathe([[R + 0.02, y - 0.025], [R + 0.055, y], [R + 0.02, y + 0.025]], { n: 36, ...gold, c: 1.8 });
    times(10, (i) => { const a = (i / 10) * TAU, b = a + PI / 10; g.at({ p: [Math.sin(a) * (R + 0.12), Y, cos(a) * (R + 0.12)] }, () => { g.lathe([[0, -0.5], [0.03, -0.42], [0.055, -0.36], [0.03, -0.3], [0.05, -0.1], [0.045, 0.1], [0.07, 0.14], [0.19, 0.2], [0.18, 0.23], [0, 0.22]], { n: 7, ...dark, c: 0.95 }); }); g.at({ p: [Math.sin(b) * (R + 0.035), Y, cos(b) * (R + 0.035)] }, () => g.lathe([[0, -0.045], [0.045, 0], [0, 0.045]], { n: 5, ...gold })); });
  }, { ...o, origin: 'top', ground: false, reach: 0.4, deep: 0.35 });
}
export const HALLS = [screens, walls, vaults, towers];
