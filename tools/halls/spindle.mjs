// The Spindle (stages/06): the gate-tower, the front of the shrine, the arcade beside them, the sides of the walks with the arches under them, the great
// spools of rope, the brackets that the chains hang from, the double pier at the south and the tower of candles far off. Sizes measured from the painting, in metres.
import { PI, TAU, abs, cos, max, min, sin } from '../propkit.mjs';
import { SQUARE, both, clamp, plate, pointed, rivet, sweep, times, voussoirs } from '../propkit2.mjs';
import { bond, grime, mould, slab, stack, warm } from '../props_lamps9.mjs';
import { D, IR, WD } from '../props_halls1.mjs';

const o = { reach: 1, deep: 0.35, rays: 10, origin: 'base' }, up = { ...o, ground: false };
const iron = { ...IR, c: 0.9 }, wood = { ...WD, c: 0.85 };
const { sqrt } = Math;
// a round shaft on a moulded foot, a ring where its two stones meet, under a flared head cut with leaves
const shaft = (g, p, r, h, { n = 10, head = r * 3, foot = 1.7 } = {}) => g.at({ p }, () => {
  const a = r * foot, b = h - head, m = a + (b - a) * 0.52; g.lathe([[r * 1.55, 0], [r * 1.55, a * 0.35], [r * 1.28, a * 0.45], [r * 1.4, a * 0.66], [r, a]], { n, ...D, T: 1.4 });
  for (const [u, v] of [[a, m], [m, b]]) g.lathe([[r * 0.97, u], [r, u + 0.03], [r, v - 0.03], [r * 0.97, v]], { n, ...D, T: 4.5, c: g.R(0.88, 1) });
  g.lathe([[r, b], [r * 1.2, b + head * 0.07], [r * 1.04, b + head * 0.15], [r * 1.24, b + head * 0.48], [r * 1.62, b + head * 0.78], [r * 1.5, b + head * 0.86]], { n: n + (n % 2), ripple: 0.17, ...D, T: 1 }); g.box([0, h - head * 0.08, 0], [r * 3.3, head * 0.18, r * 3.3], { ...D, bevel: 0.03, T: 2 });
});
// how wide a pointed arch is open at a height over its springing
const gap = (half, lean, v) => { const d = half * lean, R = half + d; return v < 0 ? half : v < R ? max(0, sqrt(R * R - v * v) - d) : 0; };
// where a wall stands beside an opening
const beside = (l, r, k) => (k > 0.02 ? [[l, -k], [k, r]] : [[l, r]]).filter(([a, b]) => b - a > 0.14);
const curve = (half, cy, lean, out, z, n = 16) => times(n + 1, (i) => { const [x, y, u, v] = pointed(half, cy, lean)(i / n); return [x + u * out, y + v * out, z]; });
// a carved band: a wave of leaves between two fillets
const band = (g, W, y, z, h = 0.5) => { const n = max(2, Math.round(W / 0.42)), w = W / n; g.box([0, y, z - 0.03], [W, h, 0.05], { ...D, bevel: 0, c: 0.5, T: 4 }); times(n, (i) => plate(g, [[-w * 0.46, -h * 0.3], [-w * 0.1, -h * 0.34], [w * 0.42, h * 0.16], [w * 0.34, h * 0.34], [w * 0.05, h * 0.2], [-w * 0.3, h * 0.36]].map(([a, b]) => [a + (i - (n - 1) / 2) * w, b + y]), z - 0.02, z + 0.045, { ...D, bevel: 0.025, c: 0.86, noBack: true, T: 2 })); };

export const HALLS = [(make) => {
  /* ---------- the gate: one arch of it, 4.6 m deep; two of them make the passage ---------- */
  make('halls', 'hallSpindleGate', (g) => {
    const H = 4.2, S = 8.95, L = 0.25, zf = 2.0, m = { h: 0.82, len: 1.45, wild: 0.03 };
    both((s) => {
      stack(g, [s * 6.25, 0], [3.5, 4.0], 1.25, 8.35, { ...m, sides: s > 0 ? '+z-x' : '+z+x' }); slab(g, [s * 6.25, 0.24, 0.15], [4.5, 0.48, 5.5]); slab(g, [s * 6.2, 0.82, 0.12], [4.1, 0.7, 5.1]); slab(g, [s * 6.2, 1.22, 0.12], [4.3, 0.16, 5.3]);
      for (const [x, r] of [[4.75, 0.33], [5.72, 0.36], [6.7, 0.33]]) shaft(g, [s * x, 1.3, 2.32], r, 7.1, { head: 0.95 });
      for (const z of [1.45, 0.1]) shaft(g, [s * 4.36, 1.3, z], 0.25, 7.1, { n: 8, head: 0.95 }); g.box([s * 6.25, 9.05, 0], [3.3, 1.2, 3.8], { ...D, bevel: 0, T: 6, c: 0.7 });
      stack(g, [s * 7.55, 0.15], [1.15, 4.7], 1.3, 8.35, { ...m, len: 0.95, sides: s > 0 ? '+z+x' : '+z-x' });
      mould(g, [s * 6.2, 8.35, 0.12], [3.9, 4.9], [[0.05, 0.24], [0.14, 0.28], [0.28, 0.42], [0.2, 0.26]], { cuts: 2 });
      stack(g, [s * 6.85, 0], [1.4, 4.6], 9.55, 15.45, { ...m, len: 1.1, sides: s > 0 ? '+z+x' : '+z-x' }); mould(g, [s * 6.85, 15.45, 0], [1.35, 4.5], [[0.14, 0.2], [0.02, 0.2]]); stack(g, [s * 6.8, 0], [1.25, 4.35], 15.85, s < 0 ? 22.2 : 21, { ...m, len: 1.1, sides: s > 0 ? '+z+x' : '+z-x' });
    });
    for (const f of [1]) {
      bond(g, { y0: 9.45, y1: 21.6, ...m, at: (x, y) => [[x, y, f * zf], [0, 0, f]], spans: (y) => beside(-6.3, 6.3, y - S < 6 ? gap(H + 1.0, L, y - S) : 0).map(([a, b]) => [a, y > 20.3 ? min(b, 2 - (y - 20.3) * 3) : b]) });
      for (const [out, z, w, d] of [[1.16, 0.12, 0.2, 0.26], [0.9, 0.0, 0.14, 0.2], [0.66, -0.12, 0.2, 0.22], [0.4, -0.26, 0.13, 0.2], [0.16, -0.36, 0.2, 0.22]]) sweep(g, curve(H, S, L, out, f * (zf + z), 18), SQUARE(w, d), { ...D, up: [0, 0, 1], cap: false, T: 2.4 });
    }
    voussoirs(g, pointed(H, S, L), 13, 0.4, -1.75, 1.6, { ...D, bevel: 0.015, gap: 0.004, wild: 0, T: 3.4 }); voussoirs(g, (t) => { const [x, y, u, v] = pointed(H, S, L)(t); return [x + u * 0.36, y + v * 0.36, u, v]; }, 15, 0.72, -zf - 0.02, zf - 0.06, { ...D, bevel: 0.02, gap: 0.006, wild: 0, T: 3.4 });
    // the core of the tower, dark, and a broken top
    g.box([0, 18.1, -0.05], [12, 6.4, 3.85], { ...D, bevel: 0, T: 7, c: 0.5 });
    for (const [x, y, w, h] of [[-4.5, 21.8, 2.4, 0.8], [-1.2, 21.7, 1.8, 0.7], [-3, 22.4, 1.6, 0.6], [2.6, 21.1, 1.5, 0.7]]) g.at({ p: [x, y, 0], r: [0, g.R(-0.06, 0.06), 0] }, () => slab(g, [0, 0, 0], [w, h, 3.8], { bevel: 0.08, c: 0.85 }));
    grime(g, ([, y]) => (y > 10 ? 0.12 : 0)); warm(g, (x, y) => 0.4 * clamp(1 - y / 7));
  }, o);

  /* ---------- the front of the shrine: a round-headed arch between two piers, each with a gabled niche. Its floor is the dais ---------- */
  make('halls', 'hallSpindleShrine', (g) => {
    const H = 3.55, S = 10.75, L = 0.1, zf = 1.5, m = { h: 0.84, len: 1.4, wild: 0.03 };
    both((s) => {
      stack(g, [s * 5.95, -0.1], [4.2, 2.8], 0, 10.2, { ...m, sides: '+z+x-x' }); slab(g, [s * 5.75, 0.3, 0], [5.0, 0.6, 3.5]); slab(g, [s * 5.75, 0.7, 0], [4.8, 0.22, 3.2]);
      for (const [x, z, r] of [[4.0, 1.42, 0.29], [4.65, 1.62, 0.32], [7.75, 1.5, 0.34]]) shaft(g, [s * x, 0.8, z], r, 9.45, { head: 1.15 }); shaft(g, [s * 3.78, 0.8, 0.1], 0.24, 9.45, { n: 8, head: 1.05 }); shaft(g, [s * 4.05, 0.8, -1.4], 0.3, 9.45, { n: 7, head: 1.05 });
      // the niche
      const X = s * 6.12; both((q) => { slab(g, [X + q * 0.78, 2.9, 1.62], [0.26, 4.1, 0.7], { T: 2.4 }); shaft(g, [X + q * 0.72, 0.95, 1.95], 0.1, 3.75, { n: 8, head: 0.4 }); });
      g.box([X, 2.8, 1.34], [1.4, 3.9, 0.1], { ...D, bevel: 0, c: 0.34, T: 4 }); plate(g, [[-0.62, 4.6], ...times(9, (i) => { const [x, y] = pointed(0.6, 4.6, 0.4)(i / 8); return [x, y]; }), [0.62, 4.6], [0.95, 4.6], [0.95, 5.0], [0, 6.3], [-0.95, 5.0], [-0.95, 4.6]].map(([x, y]) => [x + X, y]), 1.3, 1.95, { ...D, T: 2.6, bevel: 0.04 });
      both((q) => sweep(g, [[X + q * 1.14, 4.82, 1.72], [X, 6.52, 1.72]], SQUARE(0.2, 0.86), { ...D, up: [0, 0, 1], T: 2.4 })); slab(g, [X, 1.0, 1.7], [1.8, 0.26, 0.9]);
      mould(g, [s * 5.75, 10.2, 0], [4.9, 3.5], [[0.06, 0.22], [0.2, 0.26], [0.36, 0.34], [0.26, 0.22]], { cuts: 3 });
      stack(g, [s * 6.4, 0], [2.0, 3.3], 11.24, 15.2, { ...m, sides: s > 0 ? '+z+x' : '+z-x' }); mould(g, [s * 6.4, 15.2, 0], [1.9, 3.2], [[0.14, 0.2], [0.0, 0.22]]); stack(g, [s * 6.4, 0], [1.75, 3.0], 15.62, 21, { ...m, sides: s > 0 ? '+z+x' : '+z-x' });
      stack(g, [s * 7.7, 0], [0.6, 2.6], 11.24, 20.4, { ...m, len: 1.1, sides: s > 0 ? '+z+x' : '+z-x' });
    });
    for (const f of [1]) {
      bond(g, { y0: 11.1, y1: 20.8, ...m, at: (x, y) => [[x, y, f * (zf - 0.15)], [0, 0, f]], spans: (y) => beside(-5.5, 5.5, y - S < 6 ? gap(H + 1.35, L, y - S) : 0) });
      for (const [out, z, w, d] of [[1.2, 0.12, 0.2, 0.24], [0.94, 0.0, 0.14, 0.2], [0.68, -0.14, 0.2, 0.2], [0.42, -0.28, 0.12, 0.2], [0.18, -0.36, 0.18, 0.2]]) sweep(g, curve(H, S, L, out, f * (zf + z), 18), SQUARE(w, d), { ...D, up: [0, 0, 1], cap: false, T: 2.4 });
    }
    voussoirs(g, pointed(H, S, L), 13, 0.4, -1.3, 1.1, { ...D, bevel: 0.015, gap: 0.004, wild: 0, T: 3.4 }); voussoirs(g, (t) => { const [x, y, u, v] = pointed(H, S, L)(t); return [x + u * 0.38, y + v * 0.38, u, v]; }, 15, 0.8, -zf + 0.05, zf - 0.08, { ...D, bevel: 0.02, gap: 0.006, wild: 0, T: 3.4 });
    g.box([0, 18.6, 0], [11, 4.6, 2.5], { ...D, bevel: 0, T: 7, c: 0.5 }); warm(g, (x, y) => 0.4 * clamp(1 - y / 8));
  }, o);

  /* ---------- one bay of the arcade, 3.8 m from pier to pier, the pier at its right end ---------- */
  make('halls', 'hallSpindleArcade', (g) => {
    const W = 3.8, H = 1.36, S = 4.6, Z = 0.5, top = 6.85;
    for (const f of [1, -1]) bond(g, { y0: S + 0.05, y1: top, h: 0.52, len: 0.9, wild: 0.02, at: (x, y) => [[x, y, f * Z], [0, 0, f]], spans: (y) => beside(-W / 2, W / 2, gap(H + 0.4, 0, y - S)) });
    plate(g, [...times(13, (k) => pointed(H + 0.2, S, 0)(k / 12).slice(0, 2)), [W / 2, S], [W / 2, top], [-W / 2, top], [-W / 2, S]], -Z + 0.08, Z - 0.08, { ...D, T: 5, bevel: 0, c: 0.5 });
    voussoirs(g, pointed(H, S, 0), 11, 0.44, -Z - 0.06, Z + 0.06, { ...D, bevel: 0.035, gap: 0.012, wild: 0.015, T: 2.6 }); for (const f of [1, -1]) sweep(g, curve(H, S, 0, 0.48, f * (Z + 0.09), 12), SQUARE(0.12, 0.16), { ...D, up: [0, 0, 1], cap: false, T: 2.4 });
    plate(g, [[-0.2, S + H - 0.08], [0.2, S + H - 0.08], [0.28, S + H + 0.62], [-0.28, S + H + 0.62]], -Z - 0.18, Z + 0.18, { ...D, bevel: 0.04, T: 2 });
    slab(g, [0, top + 0.09, 0], [W, 0.18, 2 * Z + 0.3], { cuts: 2 }); g.box([0, top + 0.44, 0], [W, 0.52, 2 * Z + 0.1], { ...D, bevel: 0.02, c: 0.62, T: 4 }); for (const y of [0, PI]) g.at({ r: [0, y, 0] }, () => band(g, W, top + 0.44, Z + 0.07, 0.46)); slab(g, [0, top + 0.79, 0], [W, 0.18, 2 * Z + 0.5], { cuts: 3 }); slab(g, [0, top + 1.03, 0], [W, 0.3, 2 * Z + 0.86], { cuts: 3 });
    g.at({ p: [W / 2, 0, 0] }, () => { slab(g, [0, 0.14, 0], [1.36, 0.28, 1.5]); slab(g, [0, 0.74, 0], [1.1, 0.95, 1.24]); slab(g, [0, 1.28, 0], [1.3, 0.18, 1.44]); g.box([0, 2.7, 0], [0.42, 2.8, 0.5], { ...D, bevel: 0.03, T: 4, c: 0.8 }); for (const [x, z] of [[-0.24, 0.3], [0.24, 0.3], [0, -0.36]]) shaft(g, [x, 1.37, z], 0.2, 2.92, { n: 8, head: 0.55 }); mould(g, [0, 4.24, 0], [1.0, 1.1], [[0.04, 0.14], [0.14, 0.2], [0.06, 0.08]]); });
    warm(g, (x, y) => 0.4 * clamp(1 - y / 5));
  }, o);

  /* ---------- the side of a walk, its edge at 0: a carved cornice, coursed wall, and one round arch, open ---------- */
  make('halls', 'hallSpindleUnder', (g) => {
    const W = 8.6, H = 3.2, S = -4.05, m = { h: 0.62, len: 1.15, wild: 0.03, lo: 0.7, hi: 0.95 };
    slab(g, [0, -0.13, 0.1], [W, 0.26, 1.1], { cuts: 5 }); band(g, W, -0.52, 0.46, 0.44); g.box([0, -0.52, 0], [W, 0.52, 0.84], { ...D, bevel: 0, c: 0.5, T: 4 }); slab(g, [0, -0.86, 0.02], [W, 0.18, 1.02], { cuts: 4 });
    bond(g, { y0: -10, y1: -0.95, ...m, at: (x, y) => [[x, y, 0.36], [0, 0, 1]], spans: (y) => beside(-W / 2, W / 2, gap(y > S ? H + 0.5 : H, 0, y - S) || (y - S < H + 0.55 && y > S ? 0.5 : 0)) });
    plate(g, [[-W / 2, -10], [-H, -10], ...times(13, (k) => pointed(H + 0.2, S, 0)(k / 12).slice(0, 2)), [H, -10], [W / 2, -10], [W / 2, -0.95], [-W / 2, -0.95]], -0.4, 0.3, { ...D, T: 5, bevel: 0, c: 0.45 });
    voussoirs(g, pointed(H, S, 0), 17, 0.6, -0.4, 0.5, { ...D, bevel: 0.045, gap: 0.014, wild: 0.03, T: 2.6, c: 0.9 }); sweep(g, curve(H, S, 0, 0.66, 0.5, 18), SQUARE(0.13, 0.2), { ...D, up: [0, 0, 1], cap: false, T: 2.4 });
    both((s) => { slab(g, [s * (H + 0.42), S - 0.14, 0.12], [1.4, 0.28, 1.1]); slab(g, [s * (H + 0.38), S - 0.38, 0.08], [1.15, 0.22, 0.95]); });
    grime(g, ([, y]) => 0.5 * clamp(-(y + 3) / 9));
  }, up);

  /* ---------- the spool: a sledge, two trestles, two bound wheels and the rope between them. It lies along x ---------- */
  make('halls', 'hallSpindleSpool', (g) => {
    const Y = 1.28, R = 1.06, X = 1.42, turn = { r: [0, 0, -PI / 2], p: [0, Y, 0] };
    both((q) => { g.box([0, 0.14, q * 0.72], [4.1, 0.28, 0.3], { tile: 'worn', T: 1, bevel: 0.03, c: [0.4, 0.29, 0.22] }); times(5, (i) => rivet(g, [(i - 2) * 0.85, 0.28, q * 0.72], [0, 1, 0], 0.05, 'iron')); }); for (const x of [-1.86, -0.7, 0.7, 1.86]) g.box([x, 0.2, 0], [0.24, 0.24, 1.8], { ...wood, bevel: 0.03, c: 0.5 });
    // the rope: a coil for each turn
    g.at(turn, () => {
      const N = 21, w = (2 * X - 0.16) / N, rows = []; times(N, (i) => { const a = -X + 0.08 + i * w, r = 0.8 + 0.05 * sin(i * 1.9) - (i === 0 || i === N - 1 ? 0.05 : 0); rows.push([r - 0.07, a, 'rope', 0.45], [r + 0.02, a + w * 0.22, 'rope', 1], [r + 0.02, a + w * 0.78, 'rope', 1]); }); rows.push([0.7, X - 0.08, 'rope', 0.45]);
      g.lathe(rows.map(([r, y, , c]) => [r, y, 'rope', c]), { n: 18, tile: 'rope', T: 0.3, c: [0.5, 0.41, 0.46] });
      both((s) => { g.lathe([[0, s * X - 0.07], [R, s * X - 0.07], [R, s * X - 0.07], [R + 0.03, s * X - 0.05], [R + 0.03, s * X + 0.09], [R - 0.13, s * X + 0.1], [R - 0.13, s * X + 0.1], [R - 0.14, s * X + 0.05]], { n: 28, tile: 'worn', T: 3, c: [0.5, 0.44, 0.4] }); g.lathe([[R - 0.13, s * X + 0.05], [0, s * X + 0.05]], { n: 28, tile: 'worn', T: 3, c: [0.52, 0.36, 0.26] }); g.lathe([[0.3, s * (X + 0.05) - 0.07], [0.3, s * (X + 0.05) + 0.07], [0.2, s * (X + 0.05) + 0.1]], { n: 12, ...iron }); });
      g.lathe([[0.1, -2.25], [0.1, 2.25], [0, 2.25]], { n: 10, ...iron, c: 1.8 });
    });
    both((s) => {
      const x = s * (X + 0.11); times(0, (i) => { const a = (i / 8) * TAU; g.bar([x, Y + cos(a) * 0.24, sin(a) * 0.24], [x, Y + cos(a) * (R - 0.16), sin(a) * (R - 0.16)], 0.05, { tile: 'worn', T: 1, d: 0.07, c: [0.34, 0.25, 0.2] }); });
      both((q) => { sweep(g, [[s * 1.86, 0.24, q * 0.66], [s * 1.86, Y + 0.12, q * 0.1]], SQUARE(0.24, 0.2), { tile: 'worn', T: 1, up: [1, 0, 0], c: [0.48, 0.34, 0.26] }); rivet(g, [s * 1.98, 0.5, q * 0.56], [s, 0, 0], 0.06, 'iron'); }); g.box([s * 1.86, Y + 0.02, 0], [0.3, 0.36, 0.36], { ...iron, bevel: 0.05, c: 0.75 }); g.box([s * 1.86, 0.62, 0], [0.12, 0.12, 0.92], { ...iron, bevel: 0.02 });
    });
  }, o);

  /* ---------- the bracket: a post on the wall at x = 0, its beam 3.6 m out along +x at 0, a curved brace, a quatrefoil, a wheel at the end ---------- */
  make('halls', 'hallSpindleCrane', (g) => {
    const beam = (a, b, w, d = w, c = 0.7) => sweep(g, [a, b], SQUARE(w, d), { ...wood, up: [0, 0, 1], c });
    beam([-0.9, 0, 0], [3.7, 0, 0], 0.32, 0.3); beam([0, 0.1, 0], [0, -3.3, 0], 0.34, 0.3); sweep(g, times(11, (i) => { const a = (i / 10) * PI / 2; return [0.1 + 2.75 * (1 - cos(a)), -3.0 + 2.85 * sin(a), 0]; }), SQUARE(0.24, 0.26), { ...wood, up: [0, 0, 1], c: 0.62 });
    for (const [x, y, w, h] of [[0, 0, 0.44, 0.46], [3.1, 0, 0.2, 0.46], [0, -2.9, 0.46, 0.3], [0, -3.35, 0.36, 0.5]]) { g.box([x, y, 0], [w, h, 0.42], { ...iron, bevel: 0.03, c: 0.8 }); both((q) => rivet(g, [x, y, q * 0.21], [0, 0, q], 0.07, 'iron')); }
    const C = [0.82, -0.86]; sweep(g, times(20, (i) => { const a = (i / 20) * TAU; return [C[0] + 0.6 * cos(a), C[1] + 0.6 * sin(a), 0]; }), SQUARE(0.12, 0.2), { ...iron, up: [0, 0, 1], closed: true }); times(4, (k) => { const b = (k * PI) / 2; sweep(g, times(9, (i) => { const a = b - 1.75 + (i / 8) * 3.5; return [C[0] + 0.27 * cos(b) + 0.24 * cos(a), C[1] + 0.27 * sin(b) + 0.24 * sin(a), 0]; }), SQUARE(0.07, 0.16), { ...iron, up: [0, 0, 1], cap: false }); });
    g.box([3.1, -0.42, 0], [0.12, 0.5, 0.34], { ...iron, bevel: 0.02 }); g.at({ p: [3.1, -0.66, 0], r: [PI / 2, 0, 0] }, () => g.lathe([[0, -0.11], [0.3, -0.11], [0.3, -0.11], [0.3, -0.06], [0.2, 0], [0.3, 0.06], [0.3, 0.11], [0.3, 0.11], [0, 0.11]], { n: 16, ...iron, c: 0.9 }));
  }, up);

  /* ---------- the double pier at the south: two shafts as thick as a barrel, one head for both, and the wall that stood on them ---------- */
  make('halls', 'hallSpindlePier', (g) => {
    slab(g, [0, 0.22, 0], [3.0, 0.44, 1.9], { cuts: 2 }); slab(g, [0, 0.6, 0], [2.7, 0.34, 1.6]);
    both((s) => { const n = 18, r = 0.56, x = s * 0.66; g.at({ p: [x, 0.76, 0] }, () => { g.lathe([[r * 1.42, 0], [r * 1.42, 0.12], [r * 1.24, 0.17], [r * 1.34, 0.32], [r * 1.12, 0.4], [r * 1.18, 0.5], [r, 0.58]], { n, ...D, T: 1.6 }); times(4, (i) => g.lathe([[r * 0.965, 0.58 + i * 1.175], [r, 0.61 + i * 1.175], [r, 1.725 + i * 1.175], [r * 0.965, 1.755 + i * 1.175]], { n, ...D, T: 3.4, c: g.R(0.86, 1) })); g.at({ p: [0, 0.7, 0] }, () => { g.lathe([[r, 4.58], [r * 1.14, 4.62], [r * 1.14, 4.7], [r * 1.02, 4.76], [r * 1.16, 5.1], [r * 1.48, 5.5], [r * 1.36, 5.6]], { n: 20, ripple: 0.1, ...D, T: 1.2 }); times(8, (i) => g.at({ r: [0, (i / 8) * TAU, 0], p: [0, 4.76, 0] }, () => g.at({ p: [0, 0, r * 1.02], r: [0.3, 0, 0] }, () => plate(g, [[-0.15, 0], [0.15, 0], [0.2, 0.36], [0, 0.72], [-0.2, 0.36]], 0, 0.09, { ...D, bevel: 0.03, noBack: true })))); }); }); });
    mould(g, [0, 7.0, 0], [2.5, 1.5], [[0.0, 0.16], [0.06, 0.22], [0.12, 0.26]], { cuts: 2 }); stack(g, [0.45, -0.1], [2.0, 1.6], 7.64, 13.4, { h: 0.66, len: 1.1, wild: 0.07, jog: 0.2 });
    warm(g, (x, y) => 0.3 * clamp(1 - abs(y - 2.6) / 4));
  }, o);

  /* ---------- the tower of candles, far off: 40 high, its foot at 0, a pier under it into the mist ---------- */
  make('halls', 'hallSpindleTower', (g) => {
    const O = { ...D, T: 7 }, q8 = { n: 8, turn: PI / 8, ...O }, lip = (x, r, y, h, c = 1.1) => g.at({ p: [x, 0, 0] }, () => g.lathe([[r - 0.4, y], [r, y], [r, y], [r, y + h], [r, y + h], [r - 1.6, y + h + 0.05]], { ...q8, c }));
    const oct = (X, W, y0, y1, r, c = 0.85) => times(8, (k) => g.at({ p: [X, 0, 0], r: [0, (k * PI) / 4, 0] }, () => { const q = W * 0.414, s = y0 + (y1 - y0) * 0.62; plate(g, [[-q / 2, y0], [-r, y0], ...times(7, (j) => pointed(r, s, 0.5)(j / 6).slice(0, 2)), [r, y0], [q / 2, y0], [q / 2, y1], [-q / 2, y1]], W / 2 - W * 0.05, W / 2, { ...O, bevel: 0, c }); g.box([q / 2, (y0 + y1) / 2, W / 2 - 0.05], [W * 0.05, y1 - y0, W * 0.05], { ...O, bevel: 0, c: 1 }); }));
    // the crag
    g.at({ p: [-1.4, 0, 0] }, () => g.lathe([[0, 0], [7.9, 0], [8.3, -0.9], [7.6, -3], [7.9, -6.5], [6.9, -11], [6.6, -16], [5.4, -24]], { n: 11, ripple: 0.12, ...O, T: 9, c: 0.7 })); g.at({ p: [3.6, -1.2, 1] }, () => g.lathe([[0, 0], [3.4, 0], [3.6, -2], [3, -7], [2.6, -18]], { n: 7, ...O, c: 0.62 }));
    oct(0, 11.2, 0, 8.4, 1.35); lip(0, 6.4, 8.4, 0.4); g.lathe([[5.3, 8.8], [5.2, 12.4]], { ...q8, c: 0.8 }); lip(0, 5.6, 12.4, 0.4); oct(0, 9.1, 12.8, 21.2, 0.95); lip(0, 5.3, 21.2, 0.5); oct(0, 6.5, 21.7, 27.6, 0.72); lip(0, 3.9, 27.6, 0.4);
    g.lathe([[3.5, 28], [3.2, 28.8], [1.65, 34.6], [0.14, 41.4], [0, 42.2]], { ...q8, c: 0.9 }); times(8, (k) => { const a = (k + 0.5) * PI / 4; g.at({ p: [sin(a) * 3.35, 0, cos(a) * 3.35] }, () => g.lathe([[0.26, 27.8], [0.26, 29.8], [0, 31.6]], { n: 4, ...O, c: 1 })); });
    // the little domed turret, the two needles and the arches that tie them to the rock
    const X = -14.9; g.at({ p: [X, 0, 0] }, () => { g.lathe([[2.3, -24], [2.15, -3.4]], { ...q8, c: 0.75 }); g.lathe([[2.0, 4.8], [2.3, 5.1], [2.2, 5.4], [1.85, 5.6], [1.75, 6.4], [1.3, 7.4], [0.5, 8.1], [0.14, 8.6], [0, 9.8]], { n: 12, ...O, c: 0.9 }); }); lip(X, 2.35, -3.4, 0.5); oct(X, 3.9, -2.9, 4.8, 0.5);
    for (const [x, r, a, b] of [[-9.5, 0.75, 7.4, 12.8], [-7.1, 0.45, 8, 11.8]]) g.at({ p: [x, 0, 0] }, () => { g.lathe([[r, -4], [r, a]], { n: 6, ...O, c: 0.8 }); g.lathe([[r * 1.4, a], [r * 1.3, a + 0.4], [0, b]], { n: 6, ...O, c: 0.9 }); });
    sweep(g, times(8, (i) => { const a = (i / 7) * PI / 2; return [-12.9 + 4 * (1 - cos(a)), -6 + 4.6 * sin(a), 0]; }), SQUARE(1.1, 1.4), { ...O, up: [0, 0, 1], c: 0.75 }); sweep(g, times(6, (i) => { const a = (i / 5) * PI / 2; return [-9.2 + 3.6 * (1 - cos(a)), 4.4 + 2.6 * sin(a), 0]; }), SQUARE(0.7, 0.8), { ...O, up: [0, 0, 1], c: 0.8 });
  }, up);
}];
