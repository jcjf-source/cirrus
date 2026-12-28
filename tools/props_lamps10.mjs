// The Thousand Lamps, batch I: the broken cloister, after concept-art/props/turnaround_cloister_arcade.jpg, and a tall pier
// of the same masonry. Both stand in the cloud beside the walk, whose height is DECK (or PIER) above their feet.
import { PI, TAU, abs, cos, max, min, mix, sin } from './propkit.mjs';
import { Lump, SQUARE, both, candle, chain, clamp, plate, pointed, rise, round, skin, sweep, times, voussoirs } from './propkit2.mjs';
import { bond, drape, grime, ivory, mould, saint, slab, stack, tongue, warm } from './props_lamps9.mjs';

const { sqrt, floor } = Math, D = { tile: 'dressed' };
export const DECK = 12, PIER = 8;

/* ---------- parts of both ---------- */
// A round pillar of drums from its base to the abacus: y0 and y1 are the top of the plinth and the foot of the abacus
const pillar = (g, [x, z], r, y0, y1, { n = 16, volutes = true } = {}) => g.at({ p: [x, 0, z] }, () => {
  const cap = y1 - 0.95, foot = y0 + 0.44, drums = Math.round((cap - foot) / 1.15), rows = [[r * 1.42, y0], [r * 1.46, y0 + 0.08], [r * 1.42, y0 + 0.17], [r * 1.2, y0 + 0.2], [r * 1.18, y0 + 0.25], [r * 1.28, y0 + 0.3], [r * 1.24, y0 + 0.38], [r * 1.03, foot]];
  for (let i = 0; i < drums; i++) { const a = mix(foot, cap, i / drums), b = mix(foot, cap, (i + 1) / drums), k = 1 + g.R(-0.012, 0.012); rows.push([r * 0.965, a + 0.004], [r * k, a + 0.035], [r * k, b - 0.035], [r * 0.965, b - 0.004]); }
  const full = [...rows, [r * 1.12, cap], [r * 1.14, cap + 0.06], [r * 1.0, cap + 0.12]]; skin(g, full.length, n + 1, (i, j) => { const a = (j / n) * TAU, [q, y] = full[i]; return [sin(a) * q, y, cos(a) * q]; }, { ...D, T: 3, c: (i) => (i >= 8 && i < 8 + drums * 4 && ((i - 8) % 4 === 0 || (i - 8) % 4 === 3) ? 0.55 : 0.92), out: (p) => [p[0], 0, p[2]] });
  // the carved bell, four times round, with a scroll under each corner of the abacus
  const bell = [[1.0, 0.1], [1.03, 0.3], [1.14, 0.55], [1.34, 0.8], [1.42, 0.95]], N = 25;
  skin(g, bell.length, N, (i, j) => { const a = (j / (N - 1)) * TAU, [k, y] = bell[i], q = 1 + 0.13 * (i / 4) ** 2 * cos(4 * a + PI); return [sin(a) * r * k * q, cap + y, cos(a) * r * k * q]; }, { out: (p) => [p[0], -0.3, p[2]], c: 1.0, uv: (i, j) => { const t = ((j / (N - 1)) * 4 + 0.5) % 1; return g.uv('capital', 0.17 + 0.66 * t, 0.96 - 0.9 * (i / 4)); } });
  if (volutes) times(4, (k) => g.at({ r: [0, PI / 4 + k * PI / 2, 0] }, () => g.tube(times(7, (i) => { const a = i * 0.9, s = 0.17 - i * 0.018; return [0, cap + 0.7 + cos(a) * s, r * 1.42 + sin(a) * s]; }), (t) => mix(0.075, 0.05, t), { n: 5, ...D, T: 1, c: 0.95 })));
});
const plinth = (g, [x, z], [w, d], y0, h) => { slab(g, [x, y0 + 0.17, z], [w + 0.3, 0.34, d + 0.3]); slab(g, [x, y0 + 0.4, z], [w + 0.16, 0.14, d + 0.16]); slab(g, [x, y0 + (0.46 + h - 0.26) / 2, z], [w, h - 0.72, d]); mould(g, [x, y0 + h - 0.27, z], [w, d], [[0.05, 0.08], [0.13, 0.19]]); };
const abacus = (g, [x, z], [w, d], y, o) => mould(g, [x, y - 0.36, z], [w, d], [[-0.12, 0.1], [0, 0.1], [0.08, 0.16]], o);
// A gabled niche on a face that looks along +z from Z: 1.9 m wide and 4.3 m high from y0, with a saint in it
const aedicule = (g, y0, Z, { seed, dove, tris = 1900, faces }) => {
  const SP = y0 + 2.62, w = 0.95, F = Z + 0.5, A = pointed(0.5, SP, 0.55), arc = times(11, (k) => A(k / 10).slice(0, 2)), crown = SP + rise(0.5, 0.55), C = Z + 0.42;
  slab(g, [0, y0 + 0.13, Z + 0.24], [2.0, 0.26, 0.66]);
  skin(g, 2, 11, (i, j) => { const a = (j / 10) * PI; return [-cos(a) * 0.56, i ? SP + 0.1 : y0 + 0.2, C - sin(a) * 0.86]; }, { ...D, T: 2.4, out: (p) => [-p[0], 0, C - p[2]], c: 0.5 });
  skin(g, 6, 11, (i, j) => { const e = (i / 5) * PI / 2, a = (j / 10) * PI; return [-cos(a) * 0.56 * cos(e), SP + 0.1 + (crown - SP) * sin(e), C - sin(a) * 0.86 * cos(e)]; }, { ...D, T: 2.4, out: (p) => [-p[0], SP - p[1], C - p[2]], c: (i) => mix(0.42, 0.2, i / 5) });
  both((s) => { slab(g, [s * 0.74, (y0 + SP) / 2 + 0.1, Z + 0.22], [0.36, SP - y0 - 0.2, 0.52], { cuts: 1 }); mould(g, [s * 0.74, y0 + 0.26, Z + 0.24], [0.38, 0.54], [[0.05, 0.1], [0.02, 0.06]]); mould(g, [s * 0.74, SP - 0.2, Z + 0.24], [0.38, 0.54], [[0.02, 0.06], [0.07, 0.09], [0.11, 0.1]]); });
  plate(g, [[-w, SP], ...(arc[0][0] < 0 ? arc : [...arc].reverse()), [w, SP], [w, SP + 0.62], [0, SP + 1.62], [-w, SP + 0.62]], Z - 0.1, F, { ...D, T: 3, bevel: 0.02, noBack: true });
  sweep(g, times(11, (k) => { const [x, y, u, v] = A(k / 10); return [x + u * 0.05, y + v * 0.05, F + 0.02]; }), SQUARE(0.1, 0.07), { ...D, up: [0, 0, 1], cap: false });
  both((s) => sweep(g, [[0, SP + 1.72, Z + 0.24], [s * (w + 0.13), SP + 0.6, Z + 0.24]], SQUARE(0.17, 0.72), { ...D, T: 2.6, up: [0, 0, 1] }));
  const from = g.p.length, k = 0.68; g.at({ p: [0, y0 + 0.24, Z + 0.1], s: k }, () => saint(new Lump(seed), dove).cast(g, { cell: 0.052, tris, tile: 'dressed', T: 3.4, look: () => [1, 1, 1] }));
  faces.push([from, g.p.length, y0 + 0.24, k]);
};
// Its altar: 2.7 m wide, with candles and what has run off them. rich: how much
const altar = (g, h, Z, { seed, rich = 1 }) => {
  const L = new Lump(seed), E = Z + 1.0, w = 1.28; slab(g, [0, 0.17, Z + 0.36], [2.86, 0.34, 1.4], { cuts: 2 }); slab(g, [0, 0.41, Z + 0.36], [2.72, 0.14, 1.26]); slab(g, [0, h / 2 + 0.1, Z + 0.36], [2.5, h - 0.6, 1.1], { cuts: 2 }); mould(g, [0, h - 0.32, Z + 0.36], [2.5, 1.1], [[0.05, 0.09], [0.1, 0.07], [0.17, 0.16]], { cuts: 2 });
  const row = [[-0.98, 0.72, 0.09, 0.5], [-0.78, 0.86, 0.075, 0.26], [-0.55, 0.74, 0.085, 0.4], [-0.3, 0.88, 0.06, 0.16], [0.08, 0.84, 0.08, 0.46], [0.3, 0.76, 0.09, 0.66], [0.52, 0.88, 0.07, 0.3], [0.82, 0.8, 0.075, 0.2]].filter((_, i) => rich === 1 || i % 2 === 0);
  L.slab([rich === 1 ? 0 : -0.3, h, Z + 0.72], [rich === 1 ? 2.5 : 1.6, 0.07, 0.62], 0.03, 0.08);
  for (let x = -w; x <= w; x += L.R(0.13, 0.24)) if (rich === 1 || x < 0.45) { L.blob([x, h, E + 0.03], [0.14, 0.06, 0.07], 0.06); tongue(L, [x, h - 0.02, E + 0.06], mix(0.12, 1.02, L.R() ** 1.7) * (rich === 1 ? 1 : 0.75), L.R(0.055, 0.085), { tip: 0.046, k: 0.07 }); }
  for (const [x, z, r, q] of row) { L.blob([x, h + 0.03, Z + z], [r * 2, 0.07, r * 1.9], 0.06); candle(g, [x, h + 0.03, Z + z], { r, h: q, n: 8, runs: 2, lit: { size: 0.8 + r * 4 } }); }
  L.cast(g, { cell: 0.042, tris: rich === 1 ? 2200 : 1300, T: 1.6, look: ivory });
};

/* ---------- the cloister ---------- */
const S = DECK + 8.8, BAYS = [-5.31, 0.02, 5.33], HALF = 1.78, LEAN = 0.92, RIM = 0.94, Zw = 1.0, Zp = 1.12;
const WEST = -9.2, EAST = 9.28; // the piers at its two ends. The west one is whole
// Smoke under the crowns, oil at the foot, and candlelight round the two altars
const dirt = (g, to) => {
  const T = DECK + 13.2;
  grime(g, ([x, y], n) => {
    const c = BAYS.reduce((p, q) => (abs(x - q) < abs(x - p) ? q : p)), over = y > S + 1.6 && y < T ? clamp(1 - abs(x - c) / 1.5) * clamp((y - S - 2.2) / 1.6) * 0.42 : 0, foot = y > DECK && y < DECK + 1.5 ? 0.28 * clamp(1 - (y - DECK) / 1.2) : 0;
    return max(over, y > S ? 0.05 + 0.24 * clamp((y - S) / 6.5) : 0, n[1] < -0.5 ? 0.35 : 0, foot, y < DECK - 0.9 ? 0.25 + 0.3 * clamp((DECK - y) / 12) : 0);
  }, 0, to);
  warm(g, (x, y, z) => { const d = min(abs(x - WEST), abs(x - EAST)); return clamp(1 - d / 2.4) * clamp(1 - abs(y - DECK - 1.95) / (y > DECK + 1.9 ? 3.2 : 1.3)) ** 1.5 * (abs(z) > 0.9 ? 0.9 : 0.35); });
};
function ruin(make) {
  make('lamps', 'lampRuin', (g) => {
    const faces = [];
    /* below the walk: two great piers with an arch between them */
    for (const x of [WEST, EAST]) {
      stack(g, [x, 0], [4.7, 3.5], 0, 2.6, { h: 1.3, len: 1.9 }); mould(g, [x, 2.6, 0], [4.4, 3.2], [[0.1, 0.2], [0, 0.16]]); stack(g, [x, 0], [4.2, 3.0], 2.96, DECK - 1.0, { h: 1.05, len: 1.7 });
    }
    const low = round(6.75, DECK - 8.3); voussoirs(g, low, 19, 0.75, -1.15, 1.15, { ...D, bevel: 0.05, gap: 0.02, T: 4 });
    both((s) => plate(g, [...times(9, (k) => { const [x, y, u, v] = low(0.5 + s * k / 16); return [x + u * 0.5, y + v * 0.5]; }), [s * 7.25, DECK - 0.6], [0, DECK - 0.6]], -0.9, 0.9, { ...D, T: 7, bevel: 0, c: 0.55 }));
    for (const f of [1, -1]) bond(g, { y0: DECK - 8.2, y1: DECK - 1.0, h: 1.05, len: 1.7, spans: (y) => { const q = 7.5, d = y - DECK + 8.3, u = d < q ? sqrt(q * q - d * d) : 0; return u > 0.2 ? [[-7.2, -u], [u, 7.2]] : [[-7.2, 7.2]]; }, at: (x, y) => [[x, y, f * 1.0], [0, 0, f]] });
    slab(g, [0, DECK - 0.72, 0], [23.4, 0.56, 3.0], { cuts: 12 }); slab(g, [0, DECK - 0.22, 0], [23.7, 0.44, 3.4], { cuts: 11 });
    /* the pillars */
    for (const x of [-2.57, 2.72]) { plinth(g, [x, 0], [1.66, 1.66], DECK, 1.55); pillar(g, [x, 0], 0.59, DECK + 1.55, S - 0.34); abacus(g, [x, 0], [1.84, 2.1], S); }
    for (const [x, w] of [[WEST, 1], [EAST, 1]]) {
      both((s) => { plinth(g, [x + s * 1.62, 0], [1.46, 1.66], DECK, 1.55); pillar(g, [x + s * 1.68, 0], 0.55, DECK + 1.55, S - 0.34, { n: 14 }); slab(g, [x + s * 1.3, (DECK + S) / 2 + 0.5, 0], [0.22, S - DECK - 1.5, 1.9], { T: 5 }); slab(g, [x + s * 1.2, (DECK + S) / 2 + 0.5, 0], [0.22, S - DECK - 1.5, 2.1], { T: 5 }); });
      // the masonry between them, with a hole on either face for the saint
      const a = DECK + 1.6, b = a + 3.0; g.box([x, (DECK + S) / 2, 0], [2.3, S - DECK, 1.2], { ...D, bevel: 0, c: 0.45, T: 6 }); slab(g, [x, DECK + 0.8, 0], [2.4, 1.6, 2.2]);
      for (const f of [1, -1]) {
        const at = (u, y) => [[x + u, y, f * Zp], [0, 0, f]]; bond(g, { y0: a, y1: b, h: 0.6, len: 0.9, spans: () => [[-1.18, -0.6], [0.6, 1.18]], at }); bond(g, { y0: b, y1: S - 0.36, h: 0.6, len: 0.9, spans: () => [[-1.18, 1.18]], at });
        const rich = (x === WEST) === (f < 0) ? 1 : 0.6;
        g.at({ p: [x, DECK, 0], r: [0, f > 0 ? 0 : PI, 0] }, () => { altar(g, 1.62, Zp - 0.1, { seed: 700 + x * 10 + f, rich }); const q = faces.length; aedicule(g, 1.62, Zp, { seed: 720 + f, dove: f > 0, faces }); faces[q].push(x, f); });
      }
      abacus(g, [x, 0], [4.72, 2.3], S, { cuts: 4 });
    }
    for (const [a, b, y, k, x, f] of faces) drape(g, a, b, [x, DECK + y], k, f);
    dirt(g, faces[0][0]);
  }, { reach: 1.1, deep: 0.5, rays: 24, origin: 'base' });
  make('lamps', 'lampRuin', (g) => {
    const T = DECK + 13.2, G = T + 0.26, top = G + 1.62;
    /* three arches, each of two rounds with a roll between, and what is left of a fourth */
    const outer = (y, c) => { const d = HALF * LEAN, R = HALF + d + RIM - 0.03, v = y - S; return v < R ? sqrt(max(0, R * R - v * v)) - d : 0; }, LAST = 12.96;
    for (const c of [...BAYS, LAST]) {
      const part = c === LAST ? 0.27 : 1, A = pointed(HALF, S, LEAN, c), B = pointed(HALF, S, LEAN, c), way = (k) => (t) => { const [x, y, u, v] = A(t * part); return [x + u * k, y + v * k, u, v]; }, n = part < 1 ? 3 : 11;
      voussoirs(g, way(0), n, 0.46, -Zw + 0.24, Zw - 0.24, { ...D, bevel: 0.035, gap: 0.01, wild: 0.012, T: 3 }); voussoirs(g, way(0.44), n, 0.4, -Zw - 0.02, Zw + 0.02, { ...D, bevel: 0.035, gap: 0.01, wild: 0.012, T: 3 });
      for (const f of [1, -1]) { const N = part < 1 ? 5 : 15, line = (k, z) => times(N, (i) => { const [x, y] = way(k)(i / (N - 1)); return [x, y, f * z]; }); sweep(g, line(0.88, Zw + 0.03), SQUARE(0.13, 0.2), { ...D, up: [0, 0, 1], cap: part < 1 }); sweep(g, line(0.45, Zw - 0.18), SQUARE(0.1, 0.12), { ...D, up: [0, 0, 1], cap: false, c: 0.9 }); sweep(g, line(0.08, Zw - 0.2), SQUARE(0.1, 0.1), { ...D, up: [0, 0, 1], cap: false }); }
    }
    /* the wall over them, coming down in steps at its east end */
    const ends = [11.2, 11.2, 11.0, 10.75, 10.2, 9.6, 9.95], rowH = (T - S) / 7, end = (y) => ends[clamp(floor((y - S) / rowH), 0, 6)], left = -8.3;
    const spans = (y) => { const o = []; let x = left; for (const c of [...BAYS, LAST]) { const h = outer(y, c); if (h > 0.05) { o.push([x, min(end(y), c - h)]); x = c + h; } } if (x < end(y)) o.push([x, end(y)]); return o.filter(([a, b]) => b - a > 0.05); };
    for (const f of [1, -1]) bond(g, { y0: S, y1: T, h: rowH, len: 0.98, jog: 0.04, spans, at: (x, y) => [[x, y, f * Zw], [0, 0, f]] });
    const mid = (c, flip) => times(13, (k) => { const [x, y, u, v] = pointed(HALF, S, LEAN, c)(k / 12); return [x + u * 0.5, y + v * 0.5]; });
    plate(g, [[left, S], ...BAYS.flatMap((c) => mid(c)), [10.0, S], [10.2, S + 1.2], [10.2, S + 2.3], [9.4, S + 3.2], [9.3, T], [left, T]], -Zw + 0.05, Zw - 0.05, { ...D, T: 5, bevel: 0, c: 0.55 });
    // broken through: two skins of cut stone, and rubble between them
    ends.forEach((x, i) => { const y = S + (i + 0.5) * rowH, e = min(x, LAST - outer(y - rowH * 0.4, LAST)) - 0.02; for (const f of [1, -1]) slab(g, [e - 0.4, y, f * (Zw - 0.32)], [0.8, rowH - 0.03, 0.56], { T: 3 }); times(3, (k) => g.at({ p: [e - 0.35 + g.R(-0.1, 0.12), y + g.R(-0.1, 0.1), (k - 1) * 0.3], r: [g.R(-0.4, 0.4), g.R(3), g.R(-0.4, 0.4)] }, () => slab(g, [0, 0, 0], [0.5, 0.42, 0.42], { tile: 'worn', c: 0.62 }))); });
    /* the west pier goes up whole, past all of it */
    stack(g, [-9.42, 0], [2.5, 2.24], S, top - 0.02, { h: 0.6, len: 0.92 }); mould(g, [-9.42, top - 0.04, 0], [2.5, 2.24], [[0.08, 0.12], [0.2, 0.4]], { cuts: 2 });
    /* a string course, and the blind gallery on it */
    const E = 9.3; for (const [e, y, h, x1] of [[0.07, T, 0.1, 9.7], [0.17, T + 0.1, 0.16, 9.55]]) slab(g, [(left + x1) / 2, y + h / 2, 0], [x1 - left, h, 2 * (Zw + e)], { cuts: 12 });
    g.box([(left + E) / 2, (G + top) / 2, 0], [E - left - 0.2, top - G, 2 * Zw - 0.56], { ...D, T: 5, bevel: 0, c: 0.34, skip: '-y' });
    const cells = [288, 326, 364, 401, 438, 511, 548, 586, 623, 660, 732, 769, 807, 843, 880, 918].map((p) => (p - 587) / 40.5), a = 0.285, y0 = G + 0.02, sp = G + 0.86, A = pointed(a, sp, 0.8), arc = times(7, (k) => A(k / 6).slice(0, 2));
    for (const f of [1, -1]) for (const x of cells) g.at({ p: [x, 0, 0], r: [0, f > 0 ? 0 : PI, 0] }, () => {
      plate(g, [[-0.47, y0], [-a, y0], ...arc, [a, y0], [0.47, y0], [0.47, top], [-0.47, top]], Zw - 0.3, Zw - 0.02, { ...D, T: 3, bevel: 0.018, noBack: true, open: [arc.length + 2, arc.length + 3, arc.length + 4, arc.length + 5] });
      sweep(g, [[-a - 0.05, y0, Zw], ...arc.map(([u, v]) => [u * 1.18, v + 0.05, Zw]), [a + 0.05, y0, Zw]], SQUARE(0.1, 0.12), { ...D, up: [0, 0, 1], cap: false }); both((s) => g.box([s * 0.4, sp - 0.02, Zw - 0.02], [0.18, 0.09, 0.2], { ...D, bevel: 0.015, T: 3, skip: '-z' })); g.box([0, y0 + 0.05, Zw - 0.02], [0.92, 0.1, 0.16], { ...D, bevel: 0.015, T: 3, skip: '-z' });
      g.box([0, (y0 + sp) / 2, Zw - 0.24], [2 * a, sp - y0 + 0.5, 0.04], { tile: 'worn', bevel: 0, T: 3, c: 0.42, skip: '-z+y-y+x-x' });
    });
    for (const p of [474, 691]) { const x = (p - 587) / 40.5; slab(g, [x, (G + top) / 2, 0], [0.88, top - G, 2 * Zw + 0.18]); mould(g, [x, T - 0.42, 0], [0.5, 2 * Zw], [[0.03, 0.12], [0.1, 0.12], [0.18, 0.44]]); slab(g, [x, top - 0.02, 0], [1.0, 0.16, 2 * Zw + 0.3]); }
    stack(g, [9.06, 0], [0.56, 2 * Zw - 0.04], G, top - 0.02, { h: 0.54, len: 0.7 }); g.at({ p: [9.02, top + 0.16, -0.45], r: [0.03, 0.2, -0.06] }, () => slab(g, [0, 0, 0], [0.5, 0.34, 0.8])); slab(g, [(left + E) / 2, top + 0.03, 0], [E - left - 0.1, 0.1, 2 * Zw + 0.1], { cuts: 9 });
    // its coping, where that is still there
    for (const [p, q, h, cuts] of [[258, 378, 0.36, 3], [434, 552, 0.38, 3], [553, 672, 0.34, 3], [673, 776, 0.38, 2], [822, 937, 0.4, 2], [392, 414, 0.2, 1], [780, 812, 0.18, 1]]) { const l = (p - 587) / 40.5, r = (q - 587) / 40.5; g.at({ p: [(l + r) / 2, top + 0.07 + h / 2, 0], r: [0, 0, g.R(-0.006, 0.006)] }, () => slab(g, [0, 0, 0], [r - l, h, 2 * Zw + (h > 0.3 ? 0.42 : 0.1)], { cuts, bevel: 0.06 })); }
    /* chains in two of the arches */
    for (const [x, l] of [[BAYS[1] + 0.05, 5.3], [BAYS[2] + 0.02, 5.4]]) chain(g, [[x, S + 3.05, 0], [x + 0.04, S + 3.05 - l, 0]], { L: 0.44, r: 0.042, n: 4 });
    dirt(g);
  }, { part: 'over', reach: 1.1, deep: 0.5, rays: 24, origin: 'base' });
}
/* ---------- a pier on its own ---------- */
// All that is left of a bay as high as a church: 18 m over the walk, with the foot of an arch still on it. It leans over a niche from behind
function buttress(make) {
  make('lamps', 'lampButtress', (g) => {
    // what the niche stands on, in front of it
    stack(g, [0, 2.95], [5.0, 3.6], 0, PIER - 1.7, { h: 1.05, len: 1.7, sides: '+z+x-x' }); mould(g, [0, PIER - 1.7, 2.95], [5.0, 3.6], [[0.12, 0.2], [0.02, 0.5], [0.2, 0.24], [0.34, 0.76]], { cuts: 4 });
    const W = 2.9, Z = 2.3, Q = PIER + 13.4, top = PIER + 18.2;
    stack(g, [0, 0], [4.2, 3.4], 0, PIER - 2.2, { h: 1.05, len: 1.6 }); mould(g, [0, PIER - 2.2, 0], [3.9, 3.1], [[0.1, 0.18], [0, 0.18]]); stack(g, [0, 0], [3.7, 2.9], PIER - 1.84, PIER - 0.4, { h: 0.7, len: 1.3 }); mould(g, [0, PIER - 0.4, 0], [3.7, 2.9], [[0.18, 0.4], [0.02, 0.4], [-0.1, 0.16], [-0.2, 0.16]], { cuts: 3 });
    stack(g, [0, 0], [W, Z], PIER + 0.7, Q, { h: 0.68, len: 1.05 });
    both((s) => { pillar(g, [s * (W / 2 + 0.1), Z / 2 - 0.2], 0.42, PIER + 0.72, Q - 0.3, { n: 12 }); pillar(g, [s * (W / 2 + 0.1), -Z / 2 + 0.2], 0.42, PIER + 0.72, Q - 0.3, { n: 10, volutes: false }); });
    mould(g, [0, PIER + 9.3, 0], [W, Z], [[0.05, 0.1], [0.14, 0.16]], { cuts: 2 }); abacus(g, [0, 0], [W + 1.3, Z + 0.6], Q + 0.1, { cuts: 3 });
    stack(g, [0, 0], [W - 0.1, Z - 0.1], Q + 0.1, top - 0.9, { h: 0.66, len: 1.05 });
    // broken off at the top, some courses higher than others
    for (const [x, h, w] of [[-1.05, 0.95, 0.7], [-0.3, 0.6, 0.76], [0.5, 0.35, 0.8], [1.12, 0.12, 0.5]]) for (const f of [1, -1]) slab(g, [x + f * 0.04, top - 0.9 + h / 2, f * 0.55], [w, h, 1.02], { T: 3 });
    // the foot of an arch on either side of it, one longer than the other
    for (const [s, part] of [[1, 0.44], [-1, 0.2]]) { const A = pointed(3.0, Q + 0.1, 0.9, s * (W / 2 + 3.62)), way = (k) => (t) => { const [x, y, u, v] = A(s > 0 ? t * part : 1 - t * part); return [x + u * k, y + v * k, u, v]; }, n = Math.round(part * 18);
      voussoirs(g, way(0), n, 0.5, -0.7, 0.7, { ...D, bevel: 0.035, gap: 0.01, wild: 0.012, T: 3 }); voussoirs(g, way(0.48), n, 0.42, -0.95, 0.95, { ...D, bevel: 0.035, gap: 0.01, wild: 0.02, T: 3 }); for (const f of [1, -1]) sweep(g, times(6, (i) => { const [x, y] = way(0.94)(i / 5); return [x, y, f * 0.96]; }), SQUARE(0.14, 0.2), { ...D, up: [0, 0, 1] }); }
    // a long blind lancet on its face
    for (const f of [1, -1]) g.at({ r: [0, f > 0 ? 0 : PI, 0] }, () => { const a = 0.55, A = pointed(a, Q - 1.4, 0.8), arc = times(9, (k) => A(k / 8).slice(0, 2)); plate(g, [[-a, PIER + 9.6], ...arc, [a, PIER + 9.6]], Z / 2 - 0.1, Z / 2 + 0.012, { tile: 'worn', T: 4, bevel: 0, noBack: true, c: 0.32 }); sweep(g, [[-a - 0.06, PIER + 9.55, Z / 2 + 0.07], ...arc.map(([x, y]) => [x * 1.11, y + 0.05, Z / 2 + 0.07]), [a + 0.06, PIER + 9.55, Z / 2 + 0.07]], SQUARE(0.15, 0.17), { ...D, up: [0, 0, 1] }); });
    grime(g, ([, y], n) => max(n[1] < -0.5 ? 0.35 : 0, y > PIER + 7 ? 0.3 * clamp((y - PIER - 7) / 10) : 0, y < PIER - 0.9 ? 0.25 + 0.3 * clamp((PIER - y) / 8) : 0));
    warm(g, (x, y, z) => (z > 0 ? clamp(1 - abs(y - PIER - 3) / 3.5) ** 1.5 * 0.5 : 0));
  }, { reach: 1.1, deep: 0.5, rays: 24, origin: 'base' });
}
export const LAMPS_I = [ruin, buttress];
