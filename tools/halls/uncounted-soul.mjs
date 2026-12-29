// The rotunda of the uncounted soul (stages/11_uncounted_soul_court.jpg): three storeys of round arches with a gallery behind each,
// the piers between them, the shelves at the back, the saint who stands there, and the lantern in the middle.
// Metres. A bay is 5.6 from pier to pier, the axes of the piers lie on z = 0, and the wall stands half a metre behind them.
import { PI, TAU, abs, cos, curve, hypot, max, min, mix, sin } from '../propkit.mjs';
import { Lump, SQUARE, both, candle, clamp, plate, round, skin, sweep, times, voussoirs } from '../propkit2.mjs';
import { bond, grime, ivory, marble, mould, saint, slab, tongue, warm } from '../props_lamps9.mjs';
import { BZ, D, WD, baluster, lite } from '../props_halls1.mjs';

const { sqrt } = Math;
const W = 5.6, F = -0.55, THICK = 1.15; // a bay, the face of its wall, and how thick that is
const o = { reach: 1, deep: 0.42, rays: 12, origin: 'base' };
// night has taken the brown out of the stone, the more so the higher it lies
const LIFT = 1.3;
const cold = (g, k = 1, from = 0) => { for (let i = from; i < g.c.length; i += 3) { g.c[i] *= LIFT * (1 - 0.09 * k); g.c[i + 1] *= LIFT * (1 - 0.02 * k); g.c[i + 2] *= LIFT * (1 + 0.07 * k); } };

/* ---------- pieces ---------- */
// a carved head: a bell of leaves, a scroll at each corner and the slab they carry
const head = (g, y, r, h, w = r * 3.2, fine = true) => {
  g.lathe([[r * 1.0, y], [r * 1.2, y + h * 0.04], [r * 1.0, y + h * 0.1]], { n: 12, ...D, T: 1, c: 1.05 });
  g.lathe([[r * 0.98, y + h * 0.1], [r * 1.06, y + h * 0.45], [r * 1.35, y + h * 0.8]], { n: 10, ...D, T: 0.9, c: 0.68 });
  const leaf = (a, y0, tall, wide, out) => g.at({ r: [0, a, 0] }, () => sweep(g, [[0, y0, r * 0.98], [0, y0 + tall * 0.55, r * 1.1], [0, y0 + tall * 0.95, r * (1.1 + out * 0.6)], [0, y0 + tall * 0.86, r * (1.12 + out)]], SQUARE(wide, r * 0.13), { ...D, T: 0.8, up: [0, 0, 1], c: 1.06, size: (t) => 1 - 0.55 * t * t }));
  const n = fine ? 8 : 6; times(n, (i) => leaf((i / n) * TAU, y + h * 0.1, h * 0.36, r * 0.76, 0.3)); times(n, (i) => leaf(((i + 0.5) / n) * TAU, y + h * 0.3, h * 0.42, r * 0.74, 0.46));
  // a scroll at each corner
  for (const a of [0.785, 2.356, 3.927, 5.498]) g.at({ p: [sin(a) * r * 1.62, y + h * 0.7, cos(a) * r * 1.62], r: [0, a, 0] }, () => g.at({ r: [0, 0, PI / 2] }, () => { g.lathe([[0, -r * 0.2], [r * 0.34, -r * 0.18], [r * 0.34, r * 0.18], [0, r * 0.2]], { n: 8, ...D, T: 0.8, c: 1.08 }); g.lathe([[0, -r * 0.26], [r * 0.13, -r * 0.24], [r * 0.13, r * 0.24], [0, r * 0.26]], { n: 6, ...D, T: 0.8, c: 0.7 }); }));
  slab(g, [0, y + h * 0.86, 0], [w * 0.88, h * 0.1, w * 0.88], { bevel: 0.02, c: 0.8 }); slab(g, [0, y + h * 0.955, 0], [w * 1.02, h * 0.12, w * 1.02], { bevel: 0.03, c: 1.05 });
};
const column = (g, [x, z], r, y0, y1, { n = 14, h = r * 2.6, foot = 0.34, w, fine } = {}) => g.at({ p: [x, 0, z] }, () => {
  if (foot) { g.lathe([[r * 1.5, y0], [r * 1.5, y0 + foot * 0.3], [r * 1.3, y0 + foot * 0.36]], { n, ...D, T: 1.2 }); g.lathe([[r * 1.18, y0 + foot * 0.34], [r * 1.18, y0 + foot * 0.5]], { n, ...D, T: 1.2, c: 0.55 }); g.lathe([[r * 1.3, y0 + foot * 0.5], [r * 1.34, y0 + foot * 0.68], [r * 1.2, y0 + foot * 0.82], [r * 1.02, y0 + foot]], { n, ...D, T: 1.2, c: 1.04 }); }
  const a = y0 + foot, b = y1 - h, k = max(1, Math.round((b - a) / 1.5)), L = (b - a) / k;
  times(k, (i) => { g.lathe([[r * 0.99, a + i * L + 0.012], [r, a + i * L + 0.04], [r * 0.985, a + (i + 1) * L - 0.03], [r * 0.97, a + (i + 1) * L - 0.008]], { n, ...D, T: 1.15, c: g.R(0.9, 1.04) }); g.lathe([[r * 0.95, a + (i + 1) * L - 0.02], [r * 0.95, a + (i + 1) * L + 0.02]], { n: 10, ...D, T: 1.15, c: 0.6 }); });
  head(g, b, r, h, w, fine);
});
// flat strips of wall beside a shaft, one behind the other, of tall stones: [half its width, how far back its middle, how deep]
const strips = (g, y0, y1, L = [[0.47, -0.62, 0.72], [0.69, -1.0, 1.1]]) => { for (const [x, z, d] of L) { const n = max(1, Math.round((y1 - y0) / 1.25)), h = (y1 - y0) / n; g.box([0, (y0 + y1) / 2, z], [2 * x - 0.05, y1 - y0, d - 0.05], { ...D, bevel: 0, T: 5, c: 0.55, skip: '-y-z' }); times(n, (i) => slab(g, [0, y0 + (i + 0.5) * h, z], [2 * x, h - 0.022, d], { bevel: 0.022, c: g.R(0.82, 0.98), skip: '-z' })); } };
// what lies between two storeys, from its foot up: [out from z, up to]. It runs along the wall, and steps forward round the piers
const BAND = [[0.0, 0.2, 0.97], [0.09, 0.27, 1], [0.03, 0.56, 0.9], [0.14, 0.64, 1], [0.34, 0.9, 1.05]];
const band = (g, y, w, z0, z1, cuts = 1, k = 1) => { let was = 0; for (const [e, h, c] of BAND) { slab(g, [0, y + (was + h) / 2, (z0 + z1 + e) / 2], [w, h - was, z1 + e - z0], { cuts: e > 0.1 ? cuts : 1, bevel: 0.03, c: c * k, skip: '-z' }); was = h; } };
// a wall with one round arch in it, two half columns to each jamb
function arch(g, { half, spring, y0, y1, ring = 0.46, r = 0.2, key = true, foot = y0, columns = true, w = W, from = -w / 2, thick = THICK }) {
  const zb = F - thick, A = round(half, spring), R = half + ring - 0.06, gap = (y) => (y < spring ? half : y - spring < R ? sqrt(R * R - (y - spring) ** 2) : 0);
  bond(g, { y0, y1, h: 0.47, len: 1.0, wild: 0.006, lo: 0.86, hi: 0.98, at: (x, y) => [[x, y, F], [0, 0, 1]], spans: (y) => { const k = gap(y); return k > 0.05 ? [[from, -k], [k, w / 2]] : [[from, w / 2]]; } });
  plate(g, [[from, y0], [-half, y0], ...times(13, (i) => A(i / 12).slice(0, 2)), [half, y0], [w / 2, y0], [w / 2, y1], [from, y1]], zb, F - 0.03, { ...D, T: 5, bevel: 0, c: 0.7 });
  voussoirs(g, A, 13, ring, F - 0.35, F + 0.08, { ...D, bevel: 0.03, gap: 0.01, wild: 0.012, T: 2.4 });
  sweep(g, times(17, (k) => { const a = PI - (k / 16) * PI; return [cos(a) * (half + ring + 0.03), spring + sin(a) * (half + ring + 0.03), F + 0.1]; }), SQUARE(0.12, 0.14), { ...D, up: [0, 0, 1], cap: false, T: 2.4 });
  sweep(g, times(17, (k) => { const a = PI - (k / 16) * PI; return [cos(a) * (half + ring * 0.52), spring + sin(a) * (half + ring * 0.52), F + 0.1]; }), SQUARE(0.05, 0.06), { ...D, up: [0, 0, 1], cap: false, T: 2.4, c: 0.9 });
  // the underside, three stones deep
  times(3, (d) => times(13, (i) => { const [a, b] = [A(i / 13), A((i + 1) / 13)], z0 = mix(F - 0.02, zb, d / 3), z1 = mix(F - 0.02, zb, (d + 1) / 3) + 0.012, k = 0.84; g.quad([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], g.patch('dressed', 0.3, 0.3, 4.5), { n: [[-a[2], -a[3], 0], [-b[2], -b[3], 0], [-b[2], -b[3], 0], [-a[2], -a[3], 0]], c: k * g.R(0.97, 1.03) }); }));
  if (key) plate(g, [[-0.17, spring + half - 0.08], [0.17, spring + half - 0.08], [0.27, spring + half + ring + 0.22], [-0.27, spring + half + ring + 0.22]], F - 0.1, F + 0.24, { ...D, T: 2.4, bevel: 0.035 });
  both((s) => {
    bond(g, { y0: foot, y1: spring, h: 1.1, len: 1.2, lo: 0.66, hi: 0.76, spans: () => [[zb, F]], at: (u, y) => [[s * half, y, u], [-s, 0, 0]] });
    if (!columns) return;
    // upstairs a square pier with a carved head, and a shallow panel in its face
    if (columns === 'square') { const x = s * (half + 0.14); times(3, (i) => slab(g, [x, foot + 0.3 + (i + 0.5) * ((spring - 0.72 - foot - 0.3) / 3), (F + zb) / 2 + 0.06], [0.3, (spring - 0.72 - foot - 0.3) / 3 - 0.014, thick + 0.12], { bevel: 0.03, c: g.R(0.9, 0.98) })); slab(g, [x, foot + 0.15, (F + zb) / 2 + 0.06], [0.56, 0.3, thick + 0.24], { bevel: 0.04 }); g.at({ p: [x, 0, F - 0.12] }, () => head(g, spring - 0.74, 0.24, 0.74, 0.72, false)); slab(g, [x, spring - 0.36, zb + 0.36], [0.5, 0.7, 0.6], { bevel: 0.05, c: 0.86 }); slab(g, [x, spring + 0.0, (F + zb) / 2 + 0.06], [0.66, 0.1, thick + 0.36], { bevel: 0.03 }); return; }
    // one stout column to each side, and behind it the jamb
    for (const q of [-0.16, -0.72]) column(g, [s * (half + 0.1), F + q], r * 1.02, foot, spring - 0.02, { n: 12, h: 0.52, foot: 0.26, w: 0.56, fine: false }); slab(g, [s * (half + 0.1), spring - 0.3, zb + 0.26], [0.34, 0.5, 0.5], { bevel: 0.05 });
    slab(g, [s * (half + 0.12), spring + 0.0, (F + zb) / 2 + 0.06], [0.6, 0.1, THICK + 0.36], { bevel: 0.03 }); slab(g, [s * (half + 0.12), spring - 0.1, (F + zb) / 2 + 0.06], [0.52, 0.12, THICK + 0.24], { bevel: 0.04, c: 0.8 });
  });
}
// a jar, a flask, a small lantern or a box of ashes: whoever stands on these shelves has no name on them
const JARS = [[[0.09, 0], [0.11, 0.1], [0.1, 0.2], [0.045, 0.25], [0.055, 0.29], [0, 0.33]], [[0.07, 0], [0.075, 0.24], [0.03, 0.29], [0.035, 0.36], [0, 0.37]], [[0.11, 0], [0.125, 0.08], [0.09, 0.17], [0.06, 0.18], [0.02, 0.24], [0, 0.26]], [[0.06, 0], [0.085, 0.12], [0.04, 0.2], [0.05, 0.3], [0, 0.34]]];
const WARE = [['oldwax', 0.36, 0.6], ['dressed', 0.4, 0.66], ['bronze', 0.7, 1.1], ['wood', 0.9, 1.5], ['oldwax', 0.24, 0.4]];
const jar = (g, x, y, z) => { const k = g.R(0.72, 1.12), [tile, lo, hi] = WARE[Math.floor(g.R(5))]; g.at({ p: [x, y, z], s: [k * g.R(0.85, 1.2), k * g.R(0.8, 1.2), k] }, () => { const q = g.R(); if (q < 0.1) { g.box([0, 0.13, 0], [0.17, 0.24, 0.15], { tile: 'pane', bevel: 0, skip: '-y-z', c: 0.5 }); g.lathe([[0.13, 0.25], [0.02, 0.36], [0, 0.4]], { n: 4, turn: PI / 4, ...BZ, c: 0.7 }); } else if (q < 0.2) times(3, (i) => g.box([0, 0.03 + i * 0.055, 0], [0.24 - 0.02 * i, 0.05, 0.2], { ...WD, bevel: 0, skip: '-y-z', c: g.R(0.6, 1.3) })); else { const J = JARS[Math.floor(g.R(4))], [r, h] = J[J.length - 2]; g.lathe(J, { n: 7, tile, T: 0.7, c: g.R(lo, hi) }); g.lathe([[r * 1.25, h - 0.012], [r * 1.25, h + 0.02], [0, h + 0.03]], { n: 6, tile: 'wood', T: 1, c: 0.6 }); } }); };

/* ---------- the walls ---------- */
function walls(make) {
  // the pier: on its pedestal, through all three storeys, with the bracket that carried the dome
  make('halls', 'hallSoulPier', (g) => {
    const at = 0.02; strips(g, 0, 5.75);
    mould(g, [0, 0, at], [1.24, 1.16], [[0.13, 0.16], [0.07, 0.08]]); slab(g, [0, 0.55, at], [1.24, 0.64, 1.16]); slab(g, [0, 0.54, at + 0.57], [0.86, 0.4, 0.06], { bevel: 0.03, c: 1.04 }); both((s) => slab(g, [s * 0.61, 0.54, at], [0.06, 0.4, 0.8], { bevel: 0.03, c: 1.04 })); mould(g, [0, 0.86, at], [1.24, 1.16], [[0.05, 0.06], [0.12, 0.14]]);
    column(g, [0, at], 0.325, 1.05, 5.72, { n: 18, h: 0.95, foot: 0.4, w: 1.14 }); g.at({ p: [0, 5.72, 0] }, () => band(g, 0, 1.32, -0.9, 0.46)); grime(g, ([, y]) => (y < 0.5 ? 0.2 : 0)); cold(g, 0.5); const low = g.c.length;
    strips(g, 6.5, 13.0, [[0.43, -0.6, 0.72], [0.64, -0.98, 1.1]]); strips(g, 13.6, 21, [[0.43, -0.6, 0.72], [0.64, -0.98, 1.1]]);
    slab(g, [0, 7.1, 0], [1.12, 1.04, 1.02]); slab(g, [0, 7.1, 0.5], [0.76, 0.66, 0.06], { bevel: 0.03, c: 1.04 }); mould(g, [0, 7.56, 0], [1.12, 1.02], [[0.05, 0.05], [0.1, 0.12]]);
    column(g, [0, 0], 0.285, 7.7, 12.84, { n: 16, h: 0.84, foot: 0.36, w: 1.0 }); g.at({ p: [0, 12.82, 0] }, () => band(g, 0, 1.2, -0.9, 0.36, 1));
    slab(g, [0, 13.8, 0.02], [1.02, 0.22, 0.96]); column(g, [0, 0], 0.27, 13.84, 17.5, { n: 16, h: 0.8, foot: 0.34, w: 0.96 }); slab(g, [0, 17.75, -0.1], [1.06, 0.5, 1.2]);
    // a scroll, wide above and narrow below
    const S = curve([[0.2, 18.06], [0.34, 18.22], [0.24, 18.42], [0.16, 18.8], [0.26, 19.3], [0.52, 19.72], [0.62, 20.05], [0.46, 20.25]], 3);
    sweep(g, S.map(([z, y]) => [0, y, z - 0.2]), SQUARE(0.7, 0.42), { ...D, up: [1, 0, 0].map((v, i) => (i === 2 ? 1 : 0)), T: 1.6 }); both((s) => sweep(g, S.map(([z, y]) => [s * 0.27, y, z + 0.03]), SQUARE(0.12, 0.1), { ...D, up: [0, 0, 1], T: 1.6, c: 1.05 })); slab(g, [0, 19.2, -0.2], [0.8, 2.3, 0.4], { c: 0.8 });
    mould(g, [0, 20.3, -0.18], [1.16, 1.2], [[0.06, 0.14], [0.14, 0.14], [0.04, 0.6], [0.12, 0.12], [0.22, 0.26]]); grime(g, ([, y]) => 0.12 * clamp((y - 17) / 5)); cold(g, 1.2, low);
  }, o);
  // an arch on the ground with a bench in it
  make('halls', 'hallSoulArch', (g) => {
    arch(g, { half: 1.82, spring: 3.35, y0: 0, y1: 5.72 }); g.at({ p: [0, 5.72, 0] }, () => band(g, 0, W, F - THICK, F + 0.12, 4));
    slab(g, [0, 0.11, -0.72], [3.7, 0.22, 1.5], { cuts: 3 }); g.box([0, 0.52, -0.8], [3.55, 0.66, 1.36], { ...D, T: 3, c: 0.86, bevel: 0.02 }); times(3, (i) => slab(g, [(i - 1) * 1.17, 0.53, -0.11], [0.98, 0.42, 0.06], { bevel: 0.03, c: 0.95 })); slab(g, [0, 0.95, -0.75], [3.74, 0.18, 1.62], { cuts: 3 });
    grime(g, ([, y]) => (y < 0.5 ? 0.2 : 0)); cold(g, 0.5);
  }, o);
  // a way out: a smaller arch in a thicker wall
  make('halls', 'hallSoulDoor', (g) => {
    arch(g, { half: 1.42, spring: 2.6, y0: 0, y1: 5.72, ring: 0.4, key: false, r: 0.19 }); g.at({ p: [0, 5.72, 0] }, () => band(g, 0, W, F - THICK, F + 0.12, 4)); mould(g, [-2.1, 0, F], [1.0, 0.1], [[0.06, 0.2]]); mould(g, [2.1, 0, F], [1.0, 0.1], [[0.06, 0.2]]);
    // it goes through three metres of wall
    const Z = F - THICK, A = round(1.5, 2.6); times(4, (d) => { const z0 = Z - d * 0.62, z1 = z0 - 0.61; times(9, (i) => { const [a, b] = [A(i / 9), A((i + 1) / 9)]; g.quad([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], g.patch('dressed', 0.6, 0.5, 2.4), { n: [[-a[2], -a[3], 0], [-b[2], -b[3], 0], [-b[2], -b[3], 0], [-a[2], -a[3], 0]], c: g.R(0.55, 0.7) }); }); });
    both((s) => bond(g, { y0: 0, y1: 2.6, h: 0.5, len: 0.9, lo: 0.6, hi: 0.76, spans: () => [[Z - 2.5, Z]], at: (u, y) => [[s * 1.5, y, u], [-s, 0, 0]] })); voussoirs(g, round(1.5, 2.6), 11, 0.4, Z - 2.6, Z - 2.3, { ...D, bevel: 0.03, T: 2.4, c: 0.8 });
    grime(g, ([, y]) => (y < 0.5 ? 0.2 : 0)); cold(g, 0.5);
  }, o);
  // one storey of the galleries: its floor, its balustrade and its arch. The storey above puts its own floor on it
  make('halls', 'hallSoulBay', (g) => {
    g.at({ p: [0, -0.9, 0] }, () => band(g, 0, W, F - THICK, F + 0.12, 4)); g.box([0, -0.2, -2.5], [W, 0.3, 2.6], { ...D, T: 3, bevel: 0, c: 0.6 }); arch(g, { half: 2.08, spring: 3.42, y0: 0, y1: 6.25, ring: 0.48, r: 0.22, foot: 0.02, columns: 'square', thick: 0.72 });
    const z = F - 0.12; slab(g, [0, 0.1, z], [4.7, 0.2, 0.42], { cuts: 3 }); slab(g, [0, 1.12, z], [4.7, 0.18, 0.4], { cuts: 3 }); slab(g, [0, 0.6, z], [0.4, 0.94, 0.38], { bevel: 0.03 }); both((s) => { slab(g, [s * 2.2, 0.6, z], [0.3, 0.94, 0.36], { bevel: 0.03 }); times(5, (k) => baluster(g, s * (0.4 + k * 0.38), 0.2, z + 0.05, 0.83, 8, 1.34)); });
    cold(g, 1);
  }, { ...o, ground: false });
}

/* ---------- behind them ---------- */
function shelves(make) {
  // the back of a gallery: a blind arch, and in it six shelves of jars. Its other face is the outside of the house
  make('halls', 'hallSoulShelf', (g) => {
    const w = 7.0, half = 1.75, sp = 3.0, z = -0.42, B = round(half, sp);
    for (const f of [1, -1]) bond(g, { y0: 0, y1: 7.12, h: 0.56, len: 1.2, wild: 0.02, lo: f > 0 ? 0.5 : 0.72, hi: f > 0 ? 0.66 : 0.92, at: (x, y) => [[x, y, f > 0 ? 0 : z - 0.4], [0, 0, f]], spans: (y) => { if (f < 0) return [[-w / 2, w / 2]]; const k = y < sp ? half : y - sp < half + 0.3 ? sqrt((half + 0.3) ** 2 - (y - sp) ** 2) : 0; return k > 0.05 ? [[-w / 2, -k], [k, w / 2]] : [[-w / 2, w / 2]]; } });
    voussoirs(g, B, 11, 0.36, -0.35, 0.09, { ...D, bevel: 0.03, T: 2.4, c: 0.74 }); g.box([0, 2.6, z - 0.2], [w, 5.2, 0.36], { ...D, T: 5, bevel: 0, c: 0.5 }); plate(g, [[-half, 0], [half, 0], ...times(9, (i) => B(1 - i / 8).slice(0, 2))], z - 0.02, z, { tile: 'wood', T: 2, bevel: 0, c: 0.42, noBack: true });
    both((s) => { slab(g, [s * (half + 0.22), sp / 2, 0.1], [0.42, sp, 0.3], { c: 0.68 }); slab(g, [s * (half + 0.22), sp, 0.12], [0.6, 0.2, 0.46], { c: 0.78 }); slab(g, [s * (w / 2 - 0.35), 3.4, 0.24], [0.5, 6.8, 0.5], { c: 0.6 }); slab(g, [s * (w / 2 - 0.35), 4.4, 0.26], [0.7, 0.26, 0.66], { c: 0.72 }); });
    const wood = { ...WD, bevel: 0.01, c: 1.5 }; for (const x of [-half + 0.05, 0, half - 0.05]) g.box([x, 2.2, z + 0.2], [0.09, x ? 4.3 : 4.7, 0.36], wood); times(7, (r) => { const y = 0.28 + r * 0.66, e = y < sp ? half : sqrt(max(0, half * half - (y - sp) ** 2)); g.box([0, y, z + 0.22], [2 * e, 0.07, 0.42], wood); if (r < 6) { let x = -e + 0.2; while (x < e - 0.1) { if (abs(x) > 0.12 && g.R() < 0.86) jar(g, x, y + 0.035, z + 0.2 + g.R(0.1)); x += g.R(0.15, 0.24); if (g.R() < 0.09) x += 0.35; } } });
    cold(g, 0.7);
  }, { ...o, rays: 10 });
  // she stands in the galleries, one to a bay
  make('halls', 'hallSoulSaint', (g) => { mould(g, [0, 0, 0], [0.92, 0.8], [[0.1, 0.16], [0.02, 0.36], [0.1, 0.12]]); const L = new Lump(1101); saint(L, false); g.at({ p: [0, 0.62, 0], s: 0.94 }, () => L.cast(g, { cell: 0.055, tris: 1900, tile: 'dressed', T: 3.2, look: marble })); cold(g, 0.8); }, o);
}

/* ---------- the child on the bench ---------- */
// A winged child on a square plinth, 1.4 m with it: one knee bent, a cloth round the hips, both hands before the breast
function child(make) {
  make('halls', 'hallSoulCherub', (g) => {
    mould(g, [0, 0, 0], [0.5, 0.46], [[0.09, 0.09], [0.05, 0.05], [0.01, 0.1], [0.05, 0.05]]); const L = new Lump(1409), Y = 0.29;
    for (const [s, fx, fz, kx, kz] of [[1, 0.09, 0.0, 0.1, 0.05], [-1, -0.11, 0.1, -0.11, 0.17]]) { L.run([[s * 0.07, Y + 0.36, 0], [kx, Y + 0.2, kz], [fx, Y + 0.05, fz]], (t) => 0.098 - 0.042 * t, 0.04); L.blob([fx, Y + 0.03, fz + 0.045], [0.045, 0.035, 0.085], 0.03); L.blob([s * 0.07, Y + 0.38, -0.06], [0.085, 0.09, 0.08], 0.05); }
    L.blob([0, Y + 0.5, 0.02], [0.145, 0.16, 0.135], 0.06); L.blob([0, Y + 0.66, 0], [0.135, 0.12, 0.105], 0.06); L.blob([0, Y + 0.76, 0.01], [0.06, 0.06, 0.06], 0.04);
    L.blob([0.0, Y + 0.89, 0.04], [0.115, 0.125, 0.12], 0.02); both((s) => L.blob([s * 0.05, Y + 0.855, 0.115], [0.045, 0.04, 0.035], 0.03)); L.blob([0, Y + 0.885, 0.165], [0.016, 0.022, 0.02], 0.02);
    times(26, (i) => { const y = 1 - (i + 0.5) / 17, a = i * 2.4, r = Math.sqrt(max(0, 1 - y * y)), q = [cos(a) * r, y, sin(a) * r]; if (q[2] > 0.35 && y < 0.55 || y < -0.5) return; L.blob([q[0] * 0.115, Y + 0.905 + q[1] * 0.12, 0.03 + q[2] * 0.115], [0.04, 0.036, 0.04], 0.012); });
    both((s) => { L.run([[s * 0.125, Y + 0.7, 0], [s * 0.185, Y + 0.57, 0.1], [s * 0.05, Y + 0.67, 0.22]], (t) => 0.052 - 0.018 * t, 0.03); L.blob([s * 0.032, Y + 0.7, 0.235], [0.03, 0.045, 0.03], 0.02); });
    // the cloth
    L.run([[0.15, Y + 0.44, 0.03], [0.05, Y + 0.4, 0.13], [-0.09, Y + 0.41, 0.14], [-0.16, Y + 0.47, 0.03]], 0.035, 0.03); times(4, (i) => L.run([[-0.13 - i * 0.012, Y + 0.44, 0.09 - i * 0.05], [-0.17 - i * 0.01, Y + 0.22, 0.08 - i * 0.055], [-0.15 - i * 0.02, Y + 0.0, 0.05 - i * 0.05]], (t) => 0.03 + 0.012 * t, 0.018));
    // the wings: a bow, and five long feathers under it
    both((s) => { L.run([[s * 0.05, Y + 0.66, -0.1], [s * 0.2, Y + 0.84, -0.17], [s * 0.34, Y + 0.8, -0.2]], 0.04, 0.03); times(6, (i) => { const t = i / 5, x = mix(0.1, 0.34, t), y = Y + 0.72 + 0.12 * sin(t * PI * 0.75); L.run([[s * x, y, -0.13 - 0.07 * t], [s * (x + 0.04 + 0.03 * t), y - 0.2 - 0.1 * t, -0.17 - 0.05 * t], [s * (x + 0.02 + 0.05 * t), y - 0.36 - 0.17 * t, -0.17 - 0.04 * t]], (k) => 0.036 * (1 - 0.45 * k), 0.012); }); });
    L.cast(g, { cell: 0.024, tris: 2300, tile: 'dressed', T: 3, look: marble }); cold(g, 0.6);
  }, o);
}

/* ---------- the lantern ---------- */
function lantern(make) {
  const gold = { ...BZ, c: 1.27 }, dark = { ...BZ, c: 1.05 }, H = 0.68; // the height of its steps
  // drawn on a grid of its own, and then drawn out to the size it has in the painting: [there, here]
  const TALL = [[-9, -9], [0, 0], [1.56, 2.1], [3.85, 4.42], [4.14, 5.3], [5, 6.12], [6.38, 7.38], [7.5, 8.39], [8.4, 9.29], [99, 99]], tall = (y) => { let i = 1; while (y > TALL[i][0]) i++; const [a, b] = [TALL[i - 1], TALL[i]]; return mix(a[1], b[1], (y - a[0]) / (b[0] - a[0])); };
  const draw = (g, from) => { for (let i = from; i < g.p.length; i += 3) { g.p[i] *= 1.2; g.p[i + 1] = H + tall(g.p[i + 1] - H); g.p[i + 2] *= 1.2; } for (const s of g.sockets ?? []) s.at = [+(s.at[0] * 1.2).toFixed(3), +(H + tall(s.at[1] - H)).toFixed(3), +(s.at[2] * 1.2).toFixed(3)]; };
  const OCT = { n: 8, turn: PI / 8 }, k8 = 1 / cos(PI / 8), eight = (f) => times(8, (i) => f((i / 8) * TAU, i));
  make('halls', 'hallSoulShrine', (g) => {
    // four round steps, the kerbs that cut them into flights, and a paved top
    times(4, (i) => { const r = 5.2 - i * 0.32; g.course(i === 3 ? 2.9 : r - 0.5, r, i * (H / 4), (i + 1) * (H / 4), i === 3 ? 18 : 24, { segs: 3, off: i * 0.12, tile: 'dressed', odd: 'dressed', T: 2.4 }); }); g.course(1.2, 2.92, H - 0.1, H - 0.01, 14, { segs: 3, tile: 'dressed', odd: 'dressed', T: 2.4 });
    for (const a of [-0.47, 0.47, -1.41, 1.41, -2.36, 2.36]) g.at({ r: [0, a - PI / 2, 0] }, () => plate(g, [[3.9, 0], [5.6, 0], [5.6, 0.2], [5.4, 0.24], [4.2, H + 0.05], [3.9, H + 0.05]], -0.2, 0.2, { ...D, T: 2.4, bevel: 0.03 }));
    for (let i = 0; i < g.p.length; i += 3) { const k = g.n[i + 1] > 0.7 ? 1.12 : g.p[i + 1] < H + 0.04 ? 0.6 : 1; for (let j = 0; j < 3; j++) g.c[i + j] *= k; }
    const body = g.p.length; g.at({ p: [0, H, 0] }, () => {
      const R = 1.36;
      // the body: mouldings under and over eight carved panels
      g.lathe([[R + 0.56, 0], [R + 0.56, 0.12], [R + 0.44, 0.14], [R + 0.44, 0.24], [R + 0.3, 0.27], [R + 0.3, 0.33], [R + 0.12, 0.42], [R + 0.02, 0.46]].map(([r, y]) => [r * k8 * 0.96, y]), { ...OCT, ...dark, T: 1.4 }); g.lathe([[R, 0.46], [R, 1.22]].map(([r, y]) => [r * k8 * 0.96, y]), { ...OCT, ...dark, T: 1.4 }); g.lathe([[R + 0.02, 1.2], [R + 0.16, 1.3], [R + 0.28, 1.36], [R + 0.3, 1.52], [R + 0.16, 1.56], [0, 1.56]].map(([r, y]) => [r * k8 * 0.96, y]), { ...OCT, ...gold, T: 1.4 });
      eight((a) => { g.at({ r: [0, a, 0] }, () => { const z = R * 0.96 + 0.01; g.box([0, 0.84, z], [0.94, 0.64, 0.06], { ...gold, bevel: 0.025, skip: '-z' }); g.box([0, 0.84, z + 0.03], [0.78, 0.48, 0.03], { tile: 'bronze', faces: { '+z': 'frieze' }, bevel: 0.01, skip: '-z', c: 0.95 }); plate(g, [[0, 0.62], [0.17, 0.84], [0, 1.06], [-0.17, 0.84]], z + 0.04, z + 0.08, { ...gold, bevel: 0.02 }); }); g.at({ r: [0, a + PI / 8, 0] }, () => { const z = R * k8 * 0.96; sweep(g, [[0, 0.06, z + 0.3], [0, 0.3, z + 0.2], [0, 0.46, z + 0.06], [0, 1.0, z + 0.04], [0, 1.3, z + 0.1]], SQUARE(0.25, 0.14), { ...gold, T: 1, up: [0, 0, 1] }); sweep(g, [[0, 0.42, z + 0.17], [0, 0.72, z + 0.13], [0, 1.1, z + 0.13]], SQUARE(0.1, 0.06), { ...gold, T: 1, up: [0, 0, 1], c: 1.4 }); }); });
      // eight pillars, and between them cusped arches
      const P = 1.36, up = 1.56, cap = 3.78; eight((a) => g.at({ r: [0, a + PI / 8, 0], p: [sin(a + PI / 8) * P * k8 * 0.97, 0, cos(a + PI / 8) * P * k8 * 0.97] }, () => { g.lathe([[0.19, up], [0.19, up + 0.1], [0.14, up + 0.16], [0.16, up + 0.22], [0.115, up + 0.28], [0.11, cap - 0.34], [0.155, cap - 0.3], [0.115, cap - 0.26], [0.17, cap - 0.06], [0.21, cap], [0.21, cap + 0.07]], { n: 10, ...gold, T: 0.7 }); g.at({ p: [0, 4.94, 0.2], s: [1.1, 1.25, 1.1] }, () => g.lathe([[0.12, 0], [0.12, 0.09], [0.06, 0.13], [0.1, 0.24], [0.05, 0.34], [0.075, 0.4], [0.03, 0.48], [0, 0.72]], { n: 8, ...gold, T: 0.6 })); }));
      const cusp = (() => { const Q = []; const lobe = (x, y, r, a0, a1) => times(6, (i) => { const a = mix(a0, a1, i / 5); Q.push([x + cos(a) * r, y + sin(a) * r]); }); lobe(-0.27, 3.84, 0.19, PI, PI * 0.42); lobe(0, 4.03, 0.25, PI * 0.95, PI * 0.05); lobe(0.27, 3.84, 0.19, PI * 0.58, 0); return Q; })();
      eight((a) => g.at({ r: [0, a, 0] }, () => { const z = P * 0.97; plate(g, [[-0.5, 3.7], ...cusp, [0.5, 3.7], [0.56, 3.7], [0.56, 4.46], [-0.56, 4.46], [-0.56, 3.7]], z - 0.07, z + 0.05, { ...dark, bevel: 0.02, T: 1 }); g.tube(cusp.map(([x, y]) => [x, y, z + 0.07]), 0.028, { n: 4, ...gold }); both((s) => { g.tube(curve([[s * 0.5, 4.0, z + 0.07], [s * 0.42, 4.2, z + 0.07], [s * 0.26, 4.33, z + 0.07], [s * 0.06, 4.41, z + 0.07]], 2), 0.015, { n: 4, ...gold }); }); g.box([0, 4.6, z + 0.12], [1.12, 0.22, 0.1], { ...gold, faces: { '+z': 'frieze' }, bevel: 0.015 }); }));
      g.lathe([[P + 0.02, 4.44], [P + 0.16, 4.5], [P + 0.16, 4.72], [P + 0.24, 4.78], [P + 0.3, 4.82], [P + 0.3, 4.87], [P + 0.4, 4.9], [P + 0.4, 4.98], [P - 0.1, 5.02]].map(([r, y]) => [r * k8 * 0.95, y]), { ...OCT, ...gold, T: 1.4 });
      // the dome, eight ribs over it, a carved panel in each field, and the little lantern on top
      const dome = [[1.3, 5.0], [1.32, 5.14], [1.28, 5.42], [1.16, 5.76], [0.95, 6.06], [0.7, 6.28], [0.5, 6.38]], on = (r, y, a) => [sin(a) * r, y, cos(a) * r]; g.lathe(dome, { n: 32, ...BZ, tile: 'handled', T: 1.6, c: 0.8 });
      eight((a) => { g.tube(dome.map(([r, y]) => on(r + 0.02, y, a + PI / 8)), 0.055, { n: 5, ...gold }); const leaf = (u, t) => { const i = min(5, Math.floor(t * 6)), f = t * 6 - i, r = mix(dome[i][0], dome[i + 1][0], f), y = mix(dome[i][1], dome[i + 1][1], f); return on(r + 0.025, y, a + u); }; const fine = { n: 4, ...gold, c: 1.0 }; both((s) => { for (const L of [[[0, 0.1], [0.2, 0.16], [0.27, 0.32], [0.15, 0.42], [0.08, 0.32], [0.15, 0.26]], [[0.0, 0.3], [0.05, 0.46], [0.17, 0.52], [0.2, 0.62], [0.1, 0.64], [0.09, 0.56]], [[0, 0.52], [0.07, 0.68], [0.15, 0.74], [0.13, 0.82], [0.05, 0.8]], [[0.3, 0.1], [0.31, 0.3], [0.27, 0.52], [0.22, 0.72], [0, 0.9]]]) g.tube(curve(L.map(([u, t]) => leaf(s * u, t)), 2), 0.016, fine); }); g.tube([leaf(0, 0.1), leaf(0, 0.3), leaf(0, 0.5), leaf(0, 0.7), leaf(0, 0.88)], 0.014, fine); });
      g.lathe([[0.62, 6.34], [0.64, 6.42], [0.5, 6.46], [0.48, 6.52]], { n: 16, ...gold }); eight((a) => g.at({ p: [sin(a) * 0.4, 6.5, cos(a) * 0.4] }, () => g.lathe([[0.05, 0], [0.032, 0.08], [0.032, 0.42], [0.055, 0.5]], { n: 6, ...gold }))); g.lathe([[0.5, 7.0], [0.56, 7.06], [0.5, 7.12], [0.42, 7.26], [0.22, 7.42], [0.08, 7.48], [0.1, 7.58], [0.17, 7.66], [0.08, 7.76], [0.12, 7.84], [0.05, 7.92]], { n: 16, ...gold, T: 0.8 });
      g.tube(times(17, (i) => { const a = (i / 16) * TAU; return [sin(a) * 0.23, 8.14 - cos(a) * 0.23, 0]; }), 0.045, { n: 5, ...gold });
      const spots = [[0.05, -0.1, 1.0], [0.26, 0.14, 1.05], [-0.28, 0.16, 0.98], [0.02, 0.42, 0.76], [0.35, 0.23, 0.81], [0.4, -0.13, 0.8], [0.24, -0.34, 0.7], [-0.24, -0.34, 0.74], [-0.42, -0.03, 0.62], [-0.33, 0.26, 0.65], [0.01, 0.7, 0.53], [0.34, 0.61, 0.45], [0.65, 0.25, 0.6], [0.65, -0.26, 0.44], [0.37, -0.6, 0.43], [-0.02, -0.7, 0.43], [-0.34, -0.61, 0.59], [-0.65, -0.26, 0.45], [-0.63, 0.3, 0.59], [-0.44, 0.54, 0.61], [0.01, 0.95, 0.36], [0.39, 0.86, 0.41], [0.8, 0.51, 0.41], [0.95, 0.04, 0.28], [0.9, -0.31, 0.25], [0.68, -0.67, 0.23], [0.26, -0.91, 0.34], [-0.14, -0.94, 0.36], [-0.61, -0.73, 0.28], [-0.91, -0.28, 0.32], [-0.95, 0.08, 0.32], [-0.76, 0.57, 0.23], [-0.36, 0.88, 0.22]]; for (const [x, z, h] of spots) candle(g, [x, up, z], { r: 0.07 + 0.025 * h, h, n: 7, runs: 2, lit: { size: 0.8 + h * 0.35 } });
    });
    draw(g, body); warm(g, (x, y, z) => { const r = hypot(x, z); return r < 2.1 && y > 2.6 ? clamp(1.25 - abs(y - 4.2) / 2.2) * (r < 1.65 ? 1 : 0.6) : 0; });
  }, { ...o, reach: 0.6, deep: 0.36 });
  make('halls', 'hallSoulShrine', (g) => {
    const L = new Lump(1111), Y = H + 2.12; times(16, (i) => { const a = (i / 16) * TAU + 0.1; tongue(L, [sin(a) * 1.97, Y, cos(a) * 1.97], L.R(0.12, 0.85) * (i % 3 ? 0.7 : 1.2), 0.042, { out: [sin(a) * 0.09, cos(a) * 0.09], tip: 0.026, k: 0.1 }); if (i % 3) L.blob([sin(a) * 1.8, Y - 0.01, cos(a) * 1.8], [0.3, 0.035, 0.24], 0.1); });
    times(44, (i) => { const a = (i / 44) * TAU + g.R(-0.05, 0.05), n = PI / 4, q = ((((a % n) + n) % n) - n / 2), r = (1.95 * cos(PI / 8)) / cos(q), len = g.R(0.12, 0.42) * (i % 4 ? 1 : 1.9), w = g.R(0.024, 0.046); g.at({ p: [sin(a) * (r + 0.02), Y + 0.03, cos(a) * (r + 0.02)] }, () => g.lathe([[0, -len], [w * 0.4, -len * 0.86], [w * 0.7, -len * 0.5], [w * 1.2, -len * 0.12], [w * 1.8, 0], [0, 0.03]], { n: 5, tile: 'wax', T: 1, c: g.R(0.9, 1.05) })); });
    const S = [[-75, 2.4, 0.85], [-79, 2.72, 0.68], [-52, 2.36, 0.68], [-41, 2.42, 0.74], [-32, 2.4, 0.56], [-26, 2.34, 0.4], [-92, 2.45, 0.8], [26, 2.32, 0.25], [31, 2.45, 0.76], [41, 2.42, 0.36], [51, 2.4, 0.7], [82, 2.36, 0.86], [84, 2.72, 0.52], [110, 2.4, 0.8], [150, 2.4, 0.6], [-150, 2.4, 0.6]].map(([a, r, h]) => [sin((a * PI) / 180) * r, cos((a * PI) / 180) * r, h * 0.78]);
    S.forEach(([x, z], i) => { if (i % 2 === 0) { L.blob([x * 1.05, H + 0.0, z * 1.05], [0.52, 0.055, 0.34], 0.12); L.blob([x * 1.18 + L.R(-0.3, 0.3), H, z * 1.18 + L.R(-0.2, 0.2)], [0.26, 0.04, 0.2], 0.12); } }); L.cast(g, { cell: 0.06, tris: 2200, T: 1.4, look: ivory }); for (const [x, z, h] of S) candle(g, [x, H + 0.04, z], { r: 0.092 + 0.05 * h, h, n: 8, runs: 2, lit: lite });
  }, { part: 'wax', deep: 0, origin: 'base' });
}

/* ---------- the same once more with a fifth of the work: for what stands high up, far off or in the rooms beyond ---------- */
const box = (g, p, s, c = 1, skip = '') => g.box(p, s, { ...D, T: 3, bevel: 0, c, skip });
// courses of flat stones, the dark of the wall behind them in the joints
const courses = (g, { y0, y1, h = 0.56, len = 1.15, lo = 0.84, hi = 1, spans, at }) => {
  const n = max(1, Math.round((y1 - y0) / h)), H = (y1 - y0) / n; for (let i = 0; i < n; i++) for (const [l, r] of spans(y0 + (i + 0.5) * H)) {
    const m = max(1, Math.round((r - l) / len + (i % 2) * 0.3)), J = times(m + 1, (k) => mix(l, r, (k + (k && k < m ? g.R(-0.2, 0.2) : 0)) / m)); for (let k = 0; k < m; k++) { if (J[k + 1] - J[k] < 0.06) continue; const a = y0 + i * H + 0.008, b = a + H - 0.016, P = [[J[k] + 0.008, a], [J[k + 1] - 0.008, a], [J[k + 1] - 0.008, b], [J[k] + 0.008, b]].map(([x, y]) => at(x, y)), L = min(1, max(0.3, (J[k + 1] - J[k]) / (H * 1.9))), q = g.R(1.0001 - L), c = g.R(lo, hi), u = g.R(-0.02, 0.02); g.quad(P.map((v) => v[0]), g.whole('block' + Math.floor(g.R(10)), [q, 0, q + L, 1]), { n: P[0][1], c: [c * (1 + u), c, c * (1 - u)] }); }
  }
};
const steps = (g, y, w, z0, z1, k = 1) => { let was = 0; for (const [e, h, c] of BAND) { box(g, [0, y + (was + h) / 2, (z0 + z1 + e) / 2], [w, h - was, z1 + e - z0], c * k, '-z'); was = h; } };
const plain = (g, [x, z], r, y0, y1, { n = 9, w = r * 3.2 } = {}) => g.at({ p: [x, 0, z] }, () => { const h = r * 2.6; g.lathe([[r * 1.5, y0], [r * 1.5, y0 + 0.13], [r * 1.16, y0 + 0.17], [r * 1.3, y0 + 0.26], [r * 1.02, y0 + 0.36]], { n, ...D, T: 1.2 }); g.lathe([[r, y0 + 0.36], [r * 0.97, y1 - h]], { n, ...D, T: 1.2 }); g.lathe([[r, y1 - h, 'dressed', 1], [r * 1.22, y1 - h * 0.95, 'dressed', 1], [r * 1.02, y1 - h * 0.86, 'dressed', 0.7], [r * 1.35, y1 - h * 0.6, 'dressed', 1], [r * 1.2, y1 - h * 0.5, 'dressed', 0.7], [r * 1.7, y1 - h * 0.16, 'dressed', 1]], { n: 8, ...D, T: 0.9 }); box(g, [0, y1 - h * 0.08, 0], [w, h * 0.16, w], 1.04); });
function archway(g, { half, spring, y1, ring = 0.46, square = false, thick = THICK }) {
  const zb = F - thick, A = round(half, spring), R = half + ring - 0.06, w = W; courses(g, { y0: 0, y1, at: (x, y) => [[x, y, F], [0, 0, 1]], spans: (y) => { const k = y < spring ? half : y - spring < R ? sqrt(R * R - (y - spring) ** 2) : 0; return k > 0.05 ? [[-w / 2, -k], [k, w / 2]] : [[-w / 2, w / 2]]; } });
  plate(g, [[-w / 2, 0], [-half, 0], ...times(11, (i) => A(i / 10).slice(0, 2)), [half, 0], [w / 2, 0], [w / 2, y1], [-w / 2, y1]], zb, F - 0.02, { ...D, T: 5, bevel: 0, c: 0.7 });
  voussoirs(g, A, 13, ring, F - 0.35, F + 0.08, { ...D, bevel: 0, gap: 0.012, wild: 0.012, T: 2.4, segs: 1 }); sweep(g, times(12, (k) => { const a = PI - (k / 11) * PI; return [cos(a) * (half + ring + 0.03), spring + sin(a) * (half + ring + 0.03), F + 0.1]; }), SQUARE(0.12, 0.14), { ...D, up: [0, 0, 1], cap: false, T: 2.4 });
  plate(g, [[-0.17, spring + half - 0.08], [0.17, spring + half - 0.08], [0.27, spring + half + ring + 0.22], [-0.27, spring + half + ring + 0.22]], F - 0.1, F + 0.24, { ...D, T: 2.4, bevel: 0 });
  both((s) => { const x = s * (half + 0.14); if (!square) { for (const q of [-0.16, -0.72]) plain(g, [s * (half + 0.1), F + q], 0.2, 0, spring - 0.02, { w: 0.56 }); box(g, [x, spring, (F + zb) / 2 + 0.06], [0.62, 0.12, thick + 0.36]); return; }
    box(g, [x, (spring - 0.42) / 2, (F + zb) / 2 + 0.06], [0.3, spring - 0.42, thick + 0.12], 0.94, '-y'); box(g, [x, 0.15, (F + zb) / 2 + 0.06], [0.56, 0.3, thick + 0.24], 1, '-y'); g.at({ p: [x, 0, F - 0.12] }, () => g.lathe([[0.22, spring - 0.74], [0.3, spring - 0.7], [0.24, spring - 0.62], [0.4, spring - 0.34], [0.32, spring - 0.28], [0.5, spring - 0.06]], { n: 4, turn: PI / 4, ...D, T: 0.9, c: 0.92 })); });
}
function light(make) {
  make('halls', 'hallSoulArchFar', (g) => { archway(g, { half: 1.82, spring: 3.35, y1: 5.72 }); steps(g, 5.72, W, F - THICK, F + 0.12); box(g, [0, 0.11, -0.72], [3.7, 0.22, 1.5], 1, '-y'); box(g, [0, 0.52, -0.8], [3.55, 0.66, 1.36], 0.86, '-y'); times(3, (i) => box(g, [(i - 1) * 1.17, 0.53, -0.11], [0.98, 0.42, 0.06], 0.98, '-z')); box(g, [0, 0.95, -0.75], [3.74, 0.18, 1.62]); grime(g, ([, y]) => (y < 0.5 ? 0.2 : 0)); cold(g, 0.5); }, o);
  make('halls', 'hallSoulBayFar', (g) => {
    steps(g, -0.9, W, F - THICK, F + 0.12); box(g, [0, -0.2, -2.5], [W, 0.3, 2.6], 0.6); archway(g, { half: 2.08, spring: 3.42, y1: 6.25, ring: 0.48, square: true, thick: 0.72 }); const z = F - 0.12; box(g, [0, 0.1, z], [4.7, 0.2, 0.42]); box(g, [0, 1.12, z], [4.7, 0.18, 0.4], 1.04); box(g, [0, 0.6, z], [0.4, 0.94, 0.38], 1, '-y+y');
    both((s) => { box(g, [s * 2.2, 0.6, z], [0.3, 0.94, 0.36], 1, '-y+y'); times(5, (k) => g.at({ p: [s * (0.4 + k * 0.38), 0.2, z + 0.05] }, () => g.lathe([[0.085, 0], [0.06, 0.12], [0.115, 0.32], [0.055, 0.6], [0.09, 0.83]], { n: 6, ...D, T: 0.9, c: g.R(0.88, 1) }))); }); cold(g, 1);
  }, { ...o, ground: false });
  make('halls', 'hallSoulShelfFar', (g) => {
    const w = 7.0, half = 1.75, sp = 3.0, z = -0.42, B = round(half, sp); for (const f of [1, -1]) courses(g, { y0: 0, y1: 7.12, h: 0.6, lo: f > 0 ? 0.5 : 0.72, hi: f > 0 ? 0.66 : 0.92, at: (x, y) => [[f * x, y, f > 0 ? 0 : z - 0.4], [0, 0, f]], spans: (y) => { if (f < 0) return [[-w / 2, w / 2]]; const k = y < sp ? half : y - sp < half + 0.3 ? sqrt((half + 0.3) ** 2 - (y - sp) ** 2) : 0; return k > 0.05 ? [[-w / 2, -k], [k, w / 2]] : [[-w / 2, w / 2]]; } });
    voussoirs(g, B, 11, 0.36, -0.35, 0.09, { ...D, bevel: 0, T: 2.4, c: 0.74, segs: 1 }); box(g, [0, 3.55, z - 0.2], [w, 7.1, 0.36], 0.5); plate(g, [[-w / 2 + 0.01, 0], [-half, 0], ...times(9, (i) => B(i / 8).slice(0, 2)), [half, 0], [w / 2 - 0.01, 0], [w / 2 - 0.01, 7.12], [-w / 2 + 0.01, 7.12]], -0.2, -0.02, { ...D, bevel: 0, c: 0.42, T: 4 }); plate(g, [[-half, 0], [half, 0], ...times(9, (i) => B(1 - i / 8).slice(0, 2))], z - 0.02, z, { tile: 'wood', T: 2, bevel: 0, c: 0.42, noBack: true });
    both((s) => { box(g, [s * (half + 0.22), sp / 2, 0.1], [0.42, sp, 0.3], 0.68, '-z'); box(g, [s * (half + 0.22), sp, 0.12], [0.6, 0.2, 0.46], 0.78, '-z'); box(g, [s * (w / 2 - 0.35), 3.4, 0.24], [0.5, 6.8, 0.5], 0.6, '-z'); box(g, [s * (w / 2 - 0.35), 4.4, 0.26], [0.7, 0.26, 0.66], 0.72, '-z'); });
    const wood = { ...WD, bevel: 0, c: 1.5, skip: '-z' }; for (const x of [-half + 0.05, 0, half - 0.05]) g.box([x, 2.2, z + 0.2], [0.09, x ? 4.3 : 4.7, 0.36], wood);
    times(7, (r) => { const y = 0.28 + r * 0.66, e = y < sp ? half : sqrt(max(0, half * half - (y - sp) ** 2)); g.box([0, y, z + 0.22], [2 * e, 0.07, 0.42], wood); if (r > 5) return; let x = -e + 0.2; while (x < e - 0.1) { if (abs(x) > 0.12 && g.R() < 0.86) { const [tile, lo, hi] = WARE[Math.floor(g.R(5))], k = g.R(0.72, 1.12), q = g.R(0.075, 0.115) * k, h = g.R(0.2, 0.3) * k; g.at({ p: [x, y + 0.035, z + 0.2 + g.R(0.1)] }, () => g.lathe([[q * 0.85, 0], [q, h * 0.55], [q * 0.42, h * 1.1]], { n: 5, tile, T: 0.7, c: g.R(lo, hi) })); } x += g.R(0.15, 0.24); if (g.R() < 0.09) x += 0.35; } }); cold(g, 0.7);
  }, { ...o, rays: 10 });
  // a pier of two storeys, and one that has come down: what is left of its second storey ends in steps
  const foot = (g) => { box(g, [0, 0.08, 0], [1.5, 0.16, 1.42], 1, '-y'); box(g, [0, 0.5, 0], [1.24, 0.72, 1.16], 0.95, '-y'); box(g, [0, 0.96, 0], [1.46, 0.2, 1.38]); box(g, [0, 3.4, -0.62], [0.94, 4.7, 0.72], 0.88, '-y'); box(g, [0, 3.4, -1.0], [1.38, 4.7, 1.1], 0.8, '-y'); plain(g, [0, 0], 0.325, 1.05, 5.72, { n: 12, w: 1.14 }); steps(g, 5.72, 1.32, -1.5, 0.46); };
  make('halls', 'hallSoulPost', (g) => { foot(g); box(g, [0, 9.8, -0.6], [0.86, 6.4, 0.72], 0.88, '-y'); box(g, [0, 9.8, -0.98], [1.28, 6.4, 1.1], 0.8, '-y'); box(g, [0, 7.1, 0], [1.12, 1.04, 1.02], 0.95, '-y'); box(g, [0, 7.66, 0], [1.3, 0.14, 1.2]); plain(g, [0, 0], 0.285, 7.7, 12.84, { n: 11, w: 1.0 }); steps(g, 12.82, 1.2, -1.4, 0.36); cold(g, 0.8); }, o);
  make('halls', 'hallSoulStub', (g) => { foot(g); let w = 1.3, x = 0; times(6, (i) => { const h = g.R(0.38, 0.5), y = 6.62 + i * 0.45; g.at({ p: [x, y + h / 2, -0.7 + 0.1 * i * (i % 2 ? -0.4 : 0.6)], r: [g.R(-0.02, 0.02) * i, g.R(-0.05, 0.05) * i, g.R(-0.02, 0.02) * i] }, () => slab(g, [0, 0, 0], [w, 0.44, i > 3 ? 0.8 : 1.3], { bevel: 0.05, c: g.R(0.82, 1.02) })); w -= g.R(0.02, 0.24); x += g.R(-0.09, 0.09); }); box(g, [0.04, 6.95, 0], [1.12, 0.66, 1.0], 0.95); g.at({ p: [0, 7.28, 0], r: [0.03, 0, -0.05] }, () => g.lathe([[0.42, 0], [0.4, 0.14], [0.3, 0.24], [0.285, 0.9], [0.2, 1.1], [0, 0.98]], { n: 9, ...D, T: 1.2 })); cold(g, 0.7); }, o);
  // wax over a ledge, with a third of the work of the great one: strands that taper to a point, sheets between them. F: [across, how long, how thick]
  const drip = (name, seed, F, sheets, spots) => make('halls', name, (g) => {
    const L = new Lump(seed); times(9, (i) => L.blob([(i - 4) * 0.22 + L.R(-0.07, 0.07), L.R(-0.07, 0.03) - 0.05 * abs(i - 4) / 4, L.R(-0.32, 0.02)], [L.R(0.12, 0.26), L.R(0.05, 0.11), L.R(0.12, 0.3)], 0.14));
    F.forEach(([x, h, R], i) => { const z = 0.17 + L.R(-0.05, 0.06), b = L.R(-0.09, 0.09); L.run([[x * 0.94, 0.03, z - 0.26], ...times(7, (k) => { const t = k / 6; return [x + b * t + 0.035 * sin(i * 2 + t * 5) * t, 0.03 - h * t, z + 0.05 * sin(t * PI) - 0.08 * t]; })], (t) => max(0.016, R * (1 - t) ** (i % 3 ? 0.62 : 0.85) * (1 + 0.3 * sin(t * 12 + i * 2.3) * (1 - t))), 0.03); });
    for (const [x, h, w] of sheets) L.blob([x, -h * 0.4, 0.09], [w * 0.8, h * 0.5, 0.05], 0.05);
    L.cast(g, { cell: 0.04, tris: 1250, T: 1.4, look: (p, n) => { const k = mix(0.3, 1.04, clamp(n[2] * 0.85 + 0.1 + 0.35 * max(0, n[1]))) * mix(1, 0.5, clamp(-p[1] / 2.2)); return ivory(p, n).map((v, i) => v * k ** (1 + 0.12 * i)); } });
    for (const [x, z, r, h] of spots) candle(g, [x, 0.06, z], { r, h, n: 7, runs: 1, lit: { size: 0.8 } });
  }, { ...o, ground: false, deep: 0.3, reach: 0.3 });
  drip('hallSoulDrip', 1201, [[-0.95, 0.4, 0.06], [-0.76, 1.15, 0.1], [-0.56, 0.6, 0.07], [-0.4, 1.75, 0.11], [-0.24, 0.9, 0.08], [-0.1, 1.5, 0.1], [0.08, 2.9, 0.15], [0.23, 1.3, 0.08], [0.36, 2.0, 0.1], [0.5, 0.8, 0.09], [0.7, 1.4, 0.1], [0.93, 0.5, 0.06]], [[-0.5, 0.5, 0.26], [-0.04, 1.1, 0.26], [0.3, 0.7, 0.22]], [[-0.4, -0.02, 0.1, 0.34], [0.1, 0.0, 0.115, 0.5], [0.55, -0.08, 0.085, 0.27]]);
  drip('hallSoulDripB', 1217, [[-0.96, 0.7, 0.07], [-0.74, 0.35, 0.07], [-0.55, 2.0, 0.11], [-0.42, 1.2, 0.07], [-0.28, 2.9, 0.15], [-0.12, 1.7, 0.1], [0.02, 1.0, 0.08], [0.16, 0.65, 0.07], [0.36, 1.7, 0.11], [0.58, 0.5, 0.07], [0.76, 1.0, 0.09], [0.95, 0.35, 0.05]], [[-0.36, 1.15, 0.27], [0.1, 0.55, 0.3], [0.68, 0.35, 0.2]], [[-0.5, -0.04, 0.115, 0.46], [-0.14, 0.02, 0.085, 0.3], [0.42, -0.04, 0.1, 0.38]]);
}
export const HALLS = [walls, shelves, child, lantern, light];
