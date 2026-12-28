// The Thousand Lamps, batch A: what makes the place. After concept-art/realms/03_thousand_lamps/option_a_candle_cloister.jpg and the brief in
// concept-art/realms/lamps-and-choir. Everything here is round, low and heavy: umber stone in thick courses, dull bronze, and wax that ran wherever down is.
import { PI, TAU, abs, add, cos, curve, hypot, max, min, mix, sin } from './propkit.mjs';
import { Lump, RIB, SQUARE, both, candle, chain, clamp, crowd, ease, fold, hoop, plate, ring, rivet, round, sag, skin, socket, sweep, times, voussoirs, waxed } from './propkit2.mjs';

export const BR = { tile: 'bronze', T: 0.7 }, FE = { tile: 'iron', T: 0.6 };
// a flat face with a round-headed way through it: an outline from one foot round to the other
const archway = (half, spring, y0, n = 12) => [[-half, y0], ...times(n + 1, (i) => { const a = PI - (i / n) * PI; return [cos(a) * half, spring + sin(a) * half]; }), [half, y0]];
// the wall over a round arch, up to a level top
export function spandrel(g, r, spring, w, top, z0, z1, { tile = 'stone', T = 1.6, c = 1 } = {}) {
  const n = Math.max(8, Math.round(w * 4)), low = (x) => spring + Math.sqrt(max(0, r * r - x * x)), at = (z) => (i, j) => { const x = (j / n - 0.5) * w; return [x, mix(min(top, low(x)), top, i / 2), z]; };
  skin(g, 3, n + 1, at(z1), { tile, T, c, out: () => [0, 0, 1] }); skin(g, 3, n + 1, at(z0), { tile, T, c, out: () => [0, 0, -1] });
  for (const s of [-1, 1]) skin(g, 3, 2, (i, j) => [(s * w) / 2, mix(low(w / 2), top, i / 2), j ? z1 : z0], { tile, T, c, out: () => [s, 0, 0] });
}
// half a drum with half a dome over it, seen from inside
export function apse(g, x, r, y0, spring, z, { deep = 0.8, tile = 'soot' } = {}) {
  const n = 12, up = [y0, mix(y0, spring, 0.5), spring], dome = 5;
  skin(g, up.length + dome, n + 1, (i, j) => { const a = PI - (j / n) * PI, e = i < up.length ? 0 : ((i - up.length + 1) / dome) * (PI / 2), q = cos(e) * r; return [x + cos(a) * q, i < up.length ? up[i] : spring + sin(e) * r, z - sin(a) * q * deep]; }, { tile, T: 1.2, out: (p) => [x - p[0], (p[1] > spring ? spring - p[1] : 0), z + 0.4 - p[2]], c: (i) => 1.15 - 0.075 * i });
}
// a round moulding along x
export const roll = (g, x0, x1, y, z, r, o = {}) => g.tube([[x0, y, z], [mix(x0, x1, 0.5), y, z], [x1, y, z]], r, { n: 7, tile: 'worn', T: 1.2, cap: true, ...o });
export const eye = (g, [x, y, z], r = 0.07, w = 0.018, axis = 'z') => ring(g, hoop(r, 0, 8, axis === 'z' ? 'z' : axis === 'x' ? 'x' : 'y').map((p) => add(p, [x, y, z])), w, { ...FE });
// a fixed ladder of bronze, its feet at p
export function ladder(g, [x, y, z], w, h, rungs, { lean = 0.12, r = 0.026, tile = 'bronze', worn = 'handled' } = {}) {
  both((s) => g.tube([[x + (s * w) / 2, y, z], [x + (s * w) / 2, y + h * 0.5, z - lean * 0.5], [x + (s * w) / 2, y + h, z - lean], [x + (s * w) / 2, y + h + 0.07, z - lean - 0.09]], r, { n: 6, tile, T: 0.6, cap: true }));
  for (let i = 0; i < rungs; i++) { const t = (i + 0.6) / rungs, p = [x, y + h * t, z - lean * t]; g.tube([add(p, [-w / 2, 0, 0]), add(p, [0, -0.008, 0.004]), add(p, [w / 2, 0, 0])], r * 0.8, { n: 5, tile: i % 3 ? tile : worn, T: 0.6 }); }
}
const ledge = (L, x0, x1, y, z, k = 1, step = 0.13) => { for (let x = x0; x < x1; x += step * L.R(0.7, 1.3)) L.drip([x, y + 0.02, z + L.R(-0.02, 0.03)], L.R(0.12, 0.42) * k, L.R(0.028, 0.055) * mix(0.8, 1.1, k), 0.07); };

function shrine(make) {
  make('lamps', 'lampShrine', (g) => {
    const R = g.R, st = { tile: 'stone' }, bays = [[-1.95, 0.62, 2.62], [0, 0.86, 2.92], [1.95, 0.62, 2.62]];
    // the lower third: courses that step back, square holes for offerings in them, and what they climb up by
    g.box([0, 0.14, 0], [5.94, 0.28, 1.5], { tile: 'worn', cuts: 6, bevel: 0.035, skip: '-z' });
    g.box([0, 0.44, -0.06], [5.8, 0.32, 1.36], { ...st, cuts: 6, bevel: 0.03 });
    for (const [a, b] of [[-2.8, -2.32], [-1.56, -0.62], [0.62, 1.56], [2.32, 2.8]]) g.box([(a + b) / 2, 0.93, -0.14], [b - a, 0.66, 1.1], { ...st, cuts: b - a > 0.6 ? 2 : 1, bevel: 0.03 });
    g.box([0, 0.93, -0.42], [5.5, 0.66, 0.5], { tile: 'soot', bevel: 0 }).box([0, 1.36, -0.12], [5.74, 0.2, 1.18], { tile: 'worn', cuts: 7, bevel: 0.035 });
    g.box([0, 1.5, -0.2], [5.4, 0.12, 0.96], { ...st, cuts: 5 });
    for (const [x, w] of [[-1.94, 0.76], [0, 1.24], [1.94, 0.76]]) g.box([x, 0.68, 0.12], [w + 0.06, 0.12, 0.72], { tile: 'worn', bevel: 0.03, cuts: w > 1 ? 2 : 1 });
    g.box([0, 0.9, 0.36], [0.62, 0.32, 0.26], { tile: 'worn', bevel: 0.03 }).box([0, 1.12, 0.26], [0.5, 0.13, 0.36], { tile: 'worn', bevel: 0.03 });
    ladder(g, [-1.08, 0.28, 0.72], 0.4, 1.2, 6, { lean: 0.26 }); ladder(g, [1.08, 0.28, 0.72], 0.4, 1.2, 6, { lean: 0.26 });
    // three round bays
    for (const [x, r, s] of bays) {
      apse(g, x, r, 1.56, s, -0.02, { deep: r > 0.7 ? 0.64 : 0.9 });
      g.at({ p: [x, 0, 0] }, () => { voussoirs(g, round(r, s), r > 0.7 ? 11 : 9, r > 0.7 ? 0.36 : 0.32, -0.3, 0.32, { tile: 'worn', alt: 'stone', step: 0.05 }); });
    }
    for (const [x, w, y] of [[-2.78, 0.4, 2.62], [-1.1, 0.46, 2.72], [1.1, 0.46, 2.72], [2.78, 0.4, 2.62]]) {
      times(3, (i) => g.box([x, 1.56 + (y - 1.56) * ((i + 0.5) / 3), -0.12], [w + (i % 2 ? 0 : 0.045), (y - 1.56) / 3 - 0.008, 0.72 + (i % 2 ? 0 : 0.04)], { tile: i === 1 ? 'worn' : 'stone', bevel: 0.028 }));
      g.box([x, y + 0.06, -0.08], [w + 0.13, 0.13, 0.88], { ...BR, bevel: 0.045 });
    }
    // the wall over them, and a low roof of scales that the wax has come through
    for (const [x, r, s, w, top] of [[-1.95, 0.9, 2.62, 1.98, 3.72], [0, 1.18, 2.92, 1.92, 4.2], [1.95, 0.9, 2.62, 1.98, 3.72]]) g.at({ p: [x, 0, 0] }, () => spandrel(g, r, s, w, top, -0.58, 0.14));
    both((d) => { g.box([d * 1.98, 3.77, -0.18], [1.96, 0.14, 1.0], { tile: 'worn', cuts: 3, bevel: 0.035 }); skin(g, 4, 9, (i, j) => { const t = i / 3; return [d * mix(1.02, 2.92, j / 8), 3.84 + 0.42 * sin(t * PI / 2) * (1 - 0.35 * (j / 8) ** 2), mix(0.28, -0.32, t)]; }, { uv: (i, j) => g.uv('scales', fold(j / 4), 1 - i / 3), out: () => [0, 1, 0.8], c: 1.05 }); skin(g, 3, 9, (i, j) => [d * mix(1.02, 2.92, j / 8), 3.84 + (0.42 - 0.21 * i) * (1 - 0.35 * (j / 8) ** 2), -0.32 - 0.33 * (i / 2)], { tile: 'stone', out: () => [0, 0.5, -1] }); });
    g.box([0, 4.26, -0.18], [2.2, 0.15, 1.08], { tile: 'worn', cuts: 3, bevel: 0.035 });
    skin(g, 5, 13, (i, j) => { const u = (j / 12) * 2 - 1, t = i / 4; return [u * 1.08 * (1 - 0.16 * t), 4.33 + 0.66 * sin((t * PI) / 2) * sqrt1(u), mix(0.32, -0.2, t)]; }, { uv: (i, j) => g.uv('scales', fold(j / 4), 1 - i / 4), out: () => [0, 1, 0.8], c: 1.05 });
    skin(g, 3, 13, (i, j) => { const u = (j / 12) * 2 - 1; return [u * mix(0.91, 1.08, i / 2), 4.33 + 0.66 * sqrt1(u) * (1 - i / 2), mix(-0.2, -0.68, i / 2)]; }, { tile: 'stone', out: () => [0, 0.5, -1] });
    // and behind, where nobody was meant to look: rough courses, a buttress between the bays
    for (const [x, w, y] of [[-1.95, 1.9, 3.7], [0, 2.0, 4.18], [1.95, 1.9, 3.7]]) times(4, (i) => { const h = (y - 1.42) / 4; g.box([x, 1.42 + h * (i + 0.5), -0.66], [w - 0.02, h - 0.015, 0.12], { tile: i % 2 ? 'stone' : 'worn', bevel: 0, cuts: 2 + (i % 2), skip: '+z-x+x' }); });
    for (const x of [-0.98, 0.98]) g.box([x, 1.9, -0.66], [0.34, 3.4, 0.2], { tile: 'worn', bevel: 0.04, skip: '+z', T: 3.4 });
    // a comb of bronze loops on the middle of it, two of them gone
    for (const i of [-3, -2, -1, 1, 3]) { const a = i * 0.22; ring(g, hoop(0.12, 0, 9, 'z').map(([x, y]) => [sin(a) * 1.32 + x, 3.86 + cos(a) * 1.28 + y, -0.17]), 0.026, { ...BR }); }
    // niches under each bay, a small flame in some
    for (const x of [-2.56, -1.33, -0.86, 0.86, 1.33, 2.56]) g.box([x, 0.99, 0.425], [0.2, 0.3, 0.02], { tile: 'soot', bevel: 0, skip: '-z', c: 0.5 });
    // tiers for the candles, in the bays that still have them
    times(3, (i) => g.box([0, 1.63 + i * 0.19, 0.1 - i * 0.21], [1.56 - i * 0.14, 0.2, 0.24], { tile: 'worn', bevel: 0.025 }));
    times(2, (i) => g.box([-1.95, 1.63 + i * 0.2, 0.0 - i * 0.24], [1.1 - i * 0.1, 0.2, 0.27], { tile: 'worn', bevel: 0.025 }));
    crowd(g, times(17, (i) => { const t = i % 3; return [-0.62 + (i / 16) * 1.24 + R(-0.04, 0.04), 1.72 + t * 0.19, 0.12 - t * 0.21, t === 2 ? 1.25 : 1]; }), { r: [0.05, 0.075], h: [0.2, 0.5], lit: (i) => i % 3 === 0 });
    crowd(g, times(8, (i) => [-2.36 + (i / 7) * 0.82, 1.72 + (i % 2) * 0.2, 0.04 - (i % 2) * 0.24]), { r: [0.05, 0.075], h: [0.12, 0.38], lit: (i) => i === 2 || i === 5, dead: 0.5 });
    crowd(g, [[-2.6, 0.62, 0.5], [-2.44, 0.6, 0.56], [-0.42, 0.6, 0.58], [0.36, 0.6, 0.56], [0.52, 0.6, 0.44], [-1.72, 0.28, 0.72], [-0.2, 0.28, 0.72]], { r: [0.055, 0.085], h: [0.14, 0.34], lit: (i) => i === 0 || i === 3 });

    // the last bay has all but gone: votives set on votives, until the whole of it leans
    const L = new Lump(31), axis = curve([[2.1, 1.5, 0.12], [2.16, 2.3, 0.14], [2.06, 3.1, 0.1], [1.86, 3.9, 0.14], [1.6, 4.6, 0.12], [1.38, 5.2, 0.06]], 4), fat = (t) => mix(0.78, 0.17, t ** 0.8);
    L.run(axis, (t) => fat(t) * 0.7, 0.12);
    const tops = [];
    for (let i = 0; i < 24; i++) { const t = i / 24, o = axis[Math.round(t * (axis.length - 1))], a = i * 2.4, w = fat(t) * 0.78, z = clamp(o[2] + cos(a) * w * 0.72, -0.5, 0.5), p = [o[0] + sin(a) * w, o[1] - 0.16, z], r = L.R(0.09, 0.15) * mix(1.15, 0.72, t), h = L.R(0.3, 0.62); L.stump(p, r, h, { crater: 0.35, k: 0.05 }); if (i % 2 || t > 0.6) tops.push([p[0], p[1] + h - 0.05, p[2], r]); L.drip([p[0] + sin(a) * r * 0.8, p[1] + h * 0.6, p[2] + abs(cos(a)) * r * 0.9], L.R(0.35, 0.8), L.R(0.035, 0.06), 0.05); }
    for (let i = 0; i < 15; i++) { const x = L.R(1.35, 2.78); L.drip([x, 1.6, L.R(0.36, 0.5)], L.R(0.35, 1.0), L.R(0.045, 0.085), 0.09); }
    L.slab([2.08, 1.5, 0.2], [1.55, 0.2, 0.62], 0.09, 0.12).blob([1.7, 0.66, 0.44], [0.42, 0.1, 0.2], 0.1).blob([2.35, 0.64, 0.44], [0.46, 0.13, 0.22], 0.1).blob([2.0, 0.3, 0.6], [0.6, 0.06, 0.16], 0.08);
    L.drip([1.2, 4.6, 0.12], 0.8, 0.07).drip([0.86, 4.42, 0.3], 0.55, 0.055).slab([1.1, 4.4, 0.0], [0.7, 0.12, 0.6], 0.06, 0.14).slab([1.95, 4.12, -0.06], [1.3, 0.16, 0.66], 0.08, 0.16);
    for (let i = 0; i < 7; i++) L.drip([1.35 + i * 0.2, 4.0, 0.28], L.R(0.4, 1.0), L.R(0.04, 0.07), 0.07);
    L.cut([0, 0, 0.75], [0, 0, 1]).cut([0, 0, -0.7], [0, 0, -1]).cut([2.98, 0, 0], [1, 0, 0]);
    L.cast(g, { cell: 0.058, tris: 3000, look: waxed(0.2, 2.6, 0.3), T: 1.1 });
    tops.forEach(([x, y, z, r], i) => candle(g, [x, y, z], { r: r * 0.6, h: R(0.16, 0.34), n: 7, lit: [2, 6, 9, 13].includes(i) && { size: 1.3 }, dead: i % 4 === 1, runs: 0 }));
    candle(g, [1.38, 5.2, 0.06], { r: 0.1, h: 0.42, lean: [-0.05, 0], n: 9, lit: { size: 1.6 }, runs: 2 });
    // and what has run out of the middle one
    const M = new Lump(35); M.slab([0, 1.71, 0.1], [1.3, 0.06, 0.16], 0.03).slab([-0.12, 1.42, 0.45], [1.0, 0.1, 0.14], 0.05); ledge(M, -0.62, 0.42, 1.46, 0.5, 1.2, 0.12); M.blob([-0.3, 0.66, 0.5], [0.36, 0.05, 0.12]).blob([-0.2, 0.3, 0.7], [0.3, 0.05, 0.1]); ledge(M, -0.5, 0.05, 0.62, 0.5, 0.7, 0.16);
    M.cast(g, { cell: 0.05, tris: 520, look: waxed(0.2, 1.8, 0.25) });
  }, { origin: 'base', reach: 0.9, deep: 0.55 });
}
const sqrt1 = (u) => Math.sqrt(max(0, 1 - u * u * 0.96));

function bank(make) {
  make('lamps', 'lampBank', (g) => {
    const R = g.R, tall = (x) => mix(0.62, 0.13, ease(-0.75, 0.85, x)), L = new Lump(41);
    // the bronze tray they were set on, once; it still shows at the low end
    g.box([0, 0.05, -0.02], [1.96, 0.1, 0.72], { ...BR, bevel: 0.03 }); both((s) => g.tube(curve([[s * 0.9, 0.08, 0.36], [s * 0.96, 0.17, 0.4], [s * 0.86, 0.17, 0.42]], 2), 0.02, { n: 5, ...BR }));
    g.box([0.72, 0.13, -0.04], [0.5, 0.05, 0.6], { tile: 'scales', T: 0.5, bevel: 0.01 });
    for (let i = 0; i < 9; i++) { const x = -0.84 + i * 0.185, h = tall(x); L.slab([x, h * 0.5, -0.2], [0.26, h, 0.34], 0.07, 0.07); if (i < 8) L.slab([x, h * 0.32, 0.05], [0.25, h * 0.64, 0.34], 0.07, 0.07); if (i < 7) L.slab([x, h * 0.17, 0.26], [0.26, h * 0.34 + 0.04, 0.2], 0.06, 0.07); }
    const tops = [];
    for (let i = 0; i < 30; i++) { const row = i % 3, x = -0.88 + ((i + 0.5) / 30) * 1.72 + L.R(-0.03, 0.03), z = [-0.26, 0.0, 0.24][row] + L.R(-0.04, 0.04), y = tall(x) * [1, 0.64, 0.34][row]; if (x > 0.5 && row === 2) continue; tops.push([x, y - 0.03, z, row]); L.drip([x + L.R(-0.05, 0.05), y + 0.02, z + 0.1], L.R(0.5, 0.95) * y + 0.05, L.R(0.03, 0.05), 0.045); }
    for (let i = 0; i < 9; i++) L.blob([-0.86 + i * 0.17, 0.02, 0.31 + 0.05 * sin(i * 2.1)], [0.15, 0.045 + 0.02 * sin(i * 3), 0.09], 0.05);
    L.cut([0, 0, 0], [0, -1, 0]).cut([-0.99, 0, 0], [-1, 0, 0]).cut([0, 0, 0.415], [0, 0, 1]).cut([0, 0, -0.415], [0, 0, -1]);
    L.cast(g, { cell: 0.034, tris: 1750, look: waxed(0, 0.5, 0.3), T: 0.9 });
    tops.forEach(([x, y, z, row], i) => candle(g, [x, y, z], { r: R(0.042, 0.068), h: mix(0.5, 0.14, ease(-0.9, 0.9, x)) * R(0.6, 1.12) * (row ? 0.85 : 1), lean: [R(-0.02, 0.02), R(-0.02, 0.02)], n: 7, lit: [3, 10, 19].includes(i) && {}, dead: i % 5 === 2, runs: i % 2 }));
    candle(g, [0.66, 0.15, 0.08], { r: 0.075, h: 0.1, dead: true, n: 9 }); candle(g, [0.84, 0.15, -0.14], { r: 0.06, h: 0.06, dead: true, n: 8 });
  }, { origin: 'base', reach: 0.4, deep: 0.55 });
}

function arcade(make) {
  make('lamps', 'lampArcade', (g) => {
    const r = 1.5, y = 1.42;
    both((s) => {
      const x = s * 1.79, w = 0.42, end = '', o = {};
      g.box([s * 1.76, 0.13, 0], [0.48, 0.26, 1.2], { tile: 'worn', bevel: 0.04 }).box([s * 1.77, 0.33, 0], [0.46, 0.14, 1.06], { tile: 'stone', bevel: 0.045, ...o });
      // three thick courses, no two alike, and between the arches a stout half-round shaft
      [[0.4, 0.34, 0.86], [0.75, 0.31, 0.9], [1.07, 0.3, 0.86]].forEach(([y0, h, d], i) => g.box([x, y0 + h / 2, 0], [w, h - 0.012, d], { tile: i === 1 ? 'worn' : 'stone', bevel: 0.035, ...o }));
      both((q) => g.at({ p: [s * 2, 0.4, q * 0.43], s: [1, 1, 0.75] }, () => g.lathe([[0.2, 0], [0.2, 0.05], [0.15, 0.09], [0.135, 0.5], [0.15, 0.88], [0.23, 0.95], [0.23, 1.0]], { n: 6, tile: 'stone', arc: PI, turn: s > 0 ? PI : 0 })));
      g.box([s * 1.755, 1.38, 0], [0.49, 0.1, 1.14], { ...BR, bevel: 0.045, ...o });
    });
    voussoirs(g, round(r, y), 11, 0.44, -0.44, 0.44, { tile: 'stone', alt: 'worn', gap: 0.03, bevel: 0.04, wild: 0.05, tone: (k) => mix(0.55, 1.05, abs(k - 5) / 5), step: 0.04 });
    // soot, on the underside only: the crown of it hangs a little lower than the stones round it
    skin(g, 7, 5, (i, j) => { const a = mix(1.02, PI - 1.02, i / 6), q = r - 0.004 - 0.014 * sin((i / 6) * PI); return [cos(a) * q, y + sin(a) * q, (j / 4 - 0.5) * 0.78]; }, { tile: 'soot', T: 0.9, out: (p) => [-p[0], y - p[1], 0], c: (i, j) => 0.75 + 0.3 * abs(i / 3 - 1) });
    spandrel(g, 1.9, y, 4, 3.3, -0.34, 0.34, { tile: 'stone' });
    // coping: heavy, worn hollow in the middle, one of its stones gone from the back
    [-1.62, -0.86, -0.02, 0.8, 1.58].forEach((x, i) => { const w = [0.76, 0.74, 0.92, 0.7, 0.84][i], e = i === 0 ? '-x' : i === 4 ? '+x' : ''; g.box([x, 3.39 + [0, 0.02, -0.03, 0.03, 0][i], 0], [w - 0.012, 0.22 + [0, 0.04, 0, 0.06, 0][i], i === 3 ? 0.86 : 1.02], { tile: i % 2 ? 'stone' : 'worn', bevel: 0.045, skip: e && '' }); });
    // the chain hangs from one side to the other, over everybody's head
    both((s) => { eye(g, [s * 1.18, 2.24, 0.2], 0.085, 0.024); g.box([s * 1.25, 2.3, 0.2], [0.14, 0.16, 0.14], { ...FE, bevel: 0.02 }); });
    chain(g, sag([-1.17, 2.17, 0.2], [1.17, 2.17, 0.2], 0.27, 10), { L: 0.2, r: 0.021 });
    const L = new Lump(47); L.slab([-1.2, 3.49, 0.22], [1.1, 0.12, 0.62], 0.055, 0.1).slab([-1.0, 3.42, 0.48], [0.8, 0.16, 0.16], 0.06, 0.1); for (let i = 0; i < 9; i++) L.drip([-1.45 + i * 0.12, 3.46, 0.5 + 0.03 * sin(i)], [0.3, 0.62, 0.42, 0.95, 0.55, 1.18, 0.7, 0.35, 0.5][i], [0.045, 0.06, 0.05, 0.075, 0.055, 0.08, 0.06, 0.04, 0.045][i], 0.08); L.cut([0, 0, 0.6], [0, 0, 1]);
    L.cast(g, { cell: 0.045, tris: 780, look: waxed(2.3, 3.4, 0.1) });
    candle(g, [-1.32, 3.5, 0.2], { r: 0.075, h: 0.1, dead: true, runs: 0 }); candle(g, [-1.02, 3.5, 0.3], { r: 0.065, h: 0.09, runs: 0, lit: {} }); candle(g, [-0.86, 3.5, 0.08], { r: 0.06, h: 0.06, dead: true, runs: 0 });
  }, { origin: 'base', reach: 0.8, deep: 0.55 });
}

function rail(make) {
  make('lamps', 'lampRail', (g) => {
    g.box([0, 0.055, 0], [2, 0.11, 0.44], { tile: 'stone', cuts: 3, bevel: 0.025 });
    times(5, (i) => ring(g, hoop(0.168, 0, 14, 'z').map(([x, y]) => [-0.8 + i * 0.4 + x, 0.33 + y, 0]), 0.032, { n: 6, tile: i === 3 ? 'handled' : 'bronze', T: 0.6 }));
    g.tube([[-1, 0.555, 0], [0, 0.55, 0], [1, 0.555, 0]], 0.045, { n: 8, ...BR }); g.tube([[-1, 0.14, 0], [0, 0.14, 0], [1, 0.14, 0]], 0.036, { n: 6, ...BR });
    times(6, (i) => { const x = -1 + i * 0.4; g.box([x + (i === 0 ? 0.03 : i === 5 ? -0.03 : 0), 0.345, 0], [i % 5 ? 0.055 : 0.06, 0.4, 0.075], { ...BR, bevel: 0.015, }); });
    times(5, (i) => g.at({ p: [-0.8 + i * 0.4, 0.59, 0] }, () => g.lathe([[0.034, 0], [0.04, 0.02], [0.018, 0.045], [0, 0.055]], { n: 6, tile: 'handled', T: 0.4 })));
    // a wave of wax that came over it from the far side and stood still: the same at both ends, highest left of the middle
    const L = new Lump(53);
    L.slab([0, 0.12, 0], [2.2, 0.09, 0.41], 0.04, 0.05).blob([-0.36, 0.2, -0.01], [0.5, 0.33, 0.2], 0.09).blob([-0.7, 0.14, 0.15], [0.24, 0.12, 0.1], 0.07).blob([0.16, 0.14, -0.14], [0.26, 0.13, 0.1], 0.07).blob([0.44, 0.13, 0.0], [0.34, 0.26, 0.17], 0.09).blob([0.02, 0.1, 0.02], [0.4, 0.15, 0.18], 0.08);
    // over the top of it, thick, and then down both sides as far as it got
    L.run([[-0.8, 0.5, -0.05], [-0.6, 0.545, 0.0], [-0.4, 0.58, 0.01], [-0.22, 0.56, 0.03], [-0.04, 0.5, 0.06]], (t) => 0.035 + 0.075 * sin(PI * t) ** 1.5, 0.09).blob([-0.42, 0.42, 0.04], [0.26, 0.2, 0.16], 0.09).blob([-0.2, 0.3, 0.1], [0.24, 0.2, 0.1], 0.08);
    for (const [x, y, l, r, s] of [[-0.62, 0.5, 0.26, 0.045, 1], [-0.46, 0.5, 0.42, 0.06, 1], [-0.27, 0.47, 0.22, 0.05, 1], [-0.12, 0.45, 0.36, 0.042, 1], [-0.58, 0.5, 0.38, 0.055, -1], [-0.38, 0.52, 0.25, 0.05, -1], [-0.2, 0.5, 0.4, 0.05, -1]]) L.run([[x, y + 0.04, s * 0.05], [x, y, s * 0.13]], r, 0.07).drip([x, y, s * 0.15], l, r, 0.05);
    L.run([[0.33, 0.55, 0.0], [0.42, 0.575, 0.02], [0.54, 0.55, 0.0]], 0.055, 0.05).drip([0.38, 0.55, 0.09], 0.34, 0.045, 0.045).drip([0.49, 0.54, 0.09], 0.22, 0.04, 0.045).drip([0.43, 0.55, -0.09], 0.3, 0.05, 0.045);
    L.cut([1, 0, 0], [1, 0, 0]).cut([-1, 0, 0], [-1, 0, 0]).cut([0, 0, 0.215], [0, 0, 1]).cut([0, 0, -0.215], [0, 0, -1]).cut([0, 0.09, 0], [0, -1, 0]);
    L.cast(g, { cell: 0.03, tris: 1700, look: waxed(0.05, 0.5, 0.25), T: 0.8, flat: [[0, 1], [0, -1]] });
  }, { origin: 'base', reach: 0.35, deep: 0.5 });
}

function apron(make) {
  make('lamps', 'lampApron', (g) => {
    g.box([0, -0.075, 0.13], [2, 0.15, 0.26], { tile: 'worn', cuts: 3, bevel: 0.03, skip: '-z' }).box([0, -0.25, 0.09], [2, 0.2, 0.18], { tile: 'stone', cuts: 4, bevel: 0.025, skip: '-z' });
    g.tube([[-1, -0.37, 0.15], [0, -0.37, 0.15], [1, -0.37, 0.15]], 0.04, { n: 6, ...BR }); g.box([0, -0.45, 0.06], [2, 0.12, 0.12], { tile: 'soot', bevel: 0.015, skip: '-z' });
    // it came over the lip in tongues; the step shows between them
    const L = new Lump(59);
    for (const [x, w, runs] of [[-0.76, 0.42, [[0.2, 0.06], [0.33, 0.07], [0.43, 0.065], [0.26, 0.055]]], [-0.18, 0.5, [[0.16, 0.05], [0.3, 0.065], [0.51, 0.08], [0.38, 0.065], [0.2, 0.055]]], [0.72, 0.46, [[0.27, 0.06], [0.46, 0.075], [0.35, 0.065], [0.17, 0.05]]]]) {
      L.slab([x, -0.03, 0.14], [w * 0.92, 0.06, 0.3], 0.03, 0.05).run([[x - w * 0.42, -0.06, 0.27], [x, -0.075, 0.3], [x + w * 0.42, -0.06, 0.27]], 0.06, 0.05);
      runs.forEach(([l, r], i) => { const u = x + ((i + 0.5) / runs.length - 0.5) * w; L.drip([u, -0.07, 0.31 + 0.02 * sin(i * 2)], l - 0.05, r, 0.03); });
    }
    // one that hangs clear, from a lip of its own
    L.run([[0.3, -0.045, 0.08], [0.32, -0.045, 0.24], [0.32, -0.055, 0.385]], (t) => 0.045 + 0.012 * t, 0.04).drip([0.32, -0.055, 0.395], 0.485, 0.062, 0.03);
    L.cut([0, 0, 0], [0, 1, 0]).cut([0, 0, 0.476], [0, 0, 1]).cut([1, 0, 0], [1, 0, 0]).cut([-1, 0, 0], [-1, 0, 0]).cut([0, -0.548, 0], [0, -1, 0]).cut([0, 0, 0.005], [0, 0, -1]);
    L.cast(g, { cell: 0.028, tris: 1500, look: waxed(-0.6, -0.1, 0.12), T: 0.8, flat: [[0, 1], [0, -1], [1, 0]] });
  }, { origin: 'edge', ground: false, reach: 0.35, deep: 0.5 });
}

function corona(make) {
  make('lamps', 'lampChandelier', (g) => {
    const CUPS = 12, r = 1.55, tilt = { p: [0, -1.84, 0], r: [0.1, 0, -0.085] }, on = ([x, y, z]) => { const [a, , c] = tilt.r, X = x * cos(c) - y * sin(c), Y = x * sin(c) + y * cos(c); return [X, Y * cos(a) - z * sin(a) + tilt.p[1], Y * sin(a) + z * cos(a)]; };
    g.lathe([[0, -0.36], [0.05, -0.33], [0.11, -0.26], [0.13, -0.18], [0.07, -0.12], [0.05, -0.08]], { n: 8, ...BR }); ring(g, hoop(0.075, 0, 10, 'z').map((p) => add(p, [0, -0.09, 0])), 0.02, { ...FE });
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.35, b = on([sin(a) * r, 0.16, cos(a) * r]); chain(g, [[sin(a) * 0.1, -0.24, cos(a) * 0.1], [0, 1, 2].map((k) => mix([sin(a) * 0.1, -0.24, cos(a) * 0.1][k], b[k], 0.5) - (k === 1 ? 0.05 : 0)), b], { L: 0.23, r: 0.025 }); }
    g.at(tilt, () => {
      // the ring: a broad band of scales between two rolls, open inside
      const n = 30, wall = (rad, key, s) => skin(g, 2, n + 1, (i, j) => { const a = (j / n) * TAU; return [sin(a) * rad, i ? 0.1 : -0.1, cos(a) * rad]; }, { uv: (i, j) => g.uv(key, fold(j / 6), 1 - i), out: (p) => [p[0] * s, 0, p[2] * s], c: s > 0 ? 1.15 : 0.7 });
      wall(r + 0.045, 'scales', 1); wall(r - 0.045, 'bronze', -1);
      for (const y of [-0.1, 0.1]) ring(g, hoop(r, y, n), 0.062, { n: 5, ...BR });
      ring(g, hoop(0.56, -0.12, 16), 0.036, { n: 4, ...BR });
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.35, q = (d, y) => [sin(a) * d, y, cos(a) * d]; g.tube(curve([q(0.1, -0.24), q(0.34, -0.14), q(0.56, -0.12), q(0.98, -0.2), q(1.3, -0.12), q(r - 0.02, -0.04)], 2), 0.03, { n: 5, ...BR }); }
      g.lathe([[0, -0.5], [0.05, -0.45], [0.035, -0.4], [0.1, -0.33], [0.15, -0.25], [0.12, -0.17], [0.05, -0.12], [0, -0.1]], { n: 10, ...BR });
      for (let i = 0; i < CUPS; i++) {
        const a = (i / CUPS) * TAU + 0.08, p = [sin(a) * r, 0.14, cos(a) * r], full = [0, 3, 4, 7, 10].includes(i), stub = i === 6;
        g.at({ p }, () => { g.lathe([[0.03, 0], [0.05, 0.03], [0.1, 0.055], [0.125, 0.11], [0.125, 0.11], [0.105, 0.11], [0.06, 0.07], [0, 0.065]], { n: 8, tile: i % 5 ? 'bronze' : 'handled', T: 0.5 }); });
        socket(g, 'cup', add(p, [0, 0.07, 0]));
        if (full || stub) candle(g, add(p, [0, 0.06, 0]), { r: 0.066, h: stub ? 0.09 : [0.44, 0, 0, 0.6, 0.36, 0, 0, 0.52, 0, 0, 0.3][i], dead: stub, lit: full && {}, runs: 2, n: 8 });
      }
      const L = new Lump(61); for (const [i, k] of [[0, 1], [3, 1.3], [4, 1.1], [7, 1], [10, 0.8]]) { const a0 = (i / CUPS) * TAU + 0.08; L.run(times(5, (j) => { const a = a0 + (j - 2) * 0.09 * k; return [sin(a) * r, 0.13, cos(a) * r]; }), (t) => 0.075 * sin(PI * mix(0.2, 0.8, t)), 0.05); for (let j = 0; j < 4; j++) { const a = a0 + (j - 1.5) * 0.11 * k, d = r + 0.085; L.drip([sin(a) * d, 0.12, cos(a) * d], [0.3, 0.52, 0.38, 0.24][j] * k, 0.036, 0.045); } }
      L.cast(g, { cell: 0.036, tris: 1150, look: waxed(-0.6, 0, 0.05), T: 0.7 });
    });
  }, { origin: 'top', ground: false, reach: 0.5, deep: 0.4 });
}

export const LAMPS_A = [shrine, bank, arcade, rail, apron, corona];
