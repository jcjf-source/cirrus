// The Thousand Lamps, batch E: the candles along the lips of the court. After concept-art/realms/03_thousand_lamps/lighting_keyframe_candle_cloister.jpg:
// small lights in clusters on the lowest step, and a thin rail above with one stout candle after another drowned in its own wax.
import { PI, TAU, cos, curve, mix, sin } from './propkit.mjs';
import { Lump, SQUARE, candle, hoop, ring, sweep, waxed } from './propkit2.mjs';
import { BR, FE } from './props_lamps.mjs';
import { band, hung } from './props_lamps7.mjs';

// a stout candle in the heap it made: how it stands, how tall, and how far its wax has crept
const heap = (L, x, z, r, h, spread) => {
  L.stump([x, 0, z], r * 1.25, h * 0.62, { crater: 0, k: 0.08 }).blob([x, 0.02, z], [spread, h * 0.34, spread * 0.8], 0.1);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + L.R(-0.2, 0.2), q = r * L.R(1.15, 1.5); L.drip([x + cos(a) * q, h * L.R(0.42, 0.62), z + sin(a) * q], h * L.R(0.25, 0.5), r * L.R(0.24, 0.4), 0.05); }
};

function drift(make) {
  make('lamps', 'lampDrift', (g) => {
    const R = g.R, L = new Lump(211);
    // the rail: thin, dull, and half forgotten
    for (const [y, r] of [[0.4, 0.024], [0.13, 0.016]]) g.tube([[-1, y, -0.13], [0, y, -0.13], [1, y, -0.13]], r, { n: 6, ...BR });
    for (const x of [-0.92, 0, 0.92]) g.at({ p: [x, 0, -0.13] }, () => g.lathe([[0.075, 0], [0.075, 0.03], [0.03, 0.06], [0.02, 0.2], [0.034, 0.24], [0.02, 0.28], [0.024, 0.42], [0.045, 0.45], [0.03, 0.49], [0, 0.52]], { n: 7, ...BR }));
    for (const x of [-0.46, 0.46]) ring(g, hoop(0.115, 0, 12, 'z').map(([a, b, c]) => [x + a, 0.265 + b, -0.13 + c]), 0.014, { n: 4, ...BR });
    heap(L, -0.47, 0.06, 0.125, 0.46, 0.33); heap(L, 0.52, 0.05, 0.11, 0.34, 0.29);
    // where it reached the edge it hung over
    for (const [x, w] of [[-0.47, 0.3], [0.52, 0.24]]) L.blob([x, 0.012, 0.16], [w, 0.035, 0.13], 0.06);
    for (const [x, z] of [[-0.88, 0.1], [-0.12, 0.12], [0.02, 0.06], [0.17, 0.13], [0.85, 0.1]]) L.blob([x, 0.01, z], [0.1, 0.03, 0.09], 0.04);
    L.run([[-0.72, 0.4, -0.13], [-0.58, 0.43, -0.12], [-0.42, 0.42, -0.12]], 0.045, 0.07).drip([-0.68, 0.4, -0.12], 0.24, 0.035, 0.04).drip([0.4, 0.4, -0.12], 0.2, 0.034, 0.04);
    L.cut([0, 0, 0], [0, -1, 0]).cut([1, 0, 0], [1, 0, 0]).cut([-1, 0, 0], [-1, 0, 0]).cut([0, 0, 0.27], [0, 0, 1]);
    L.cast(g, { cell: 0.03, tris: 1050, look: waxed(0, 0.4, 0.2), T: 0.8, flat: [[0, 1], [0, -1]] });
    candle(g, [-0.47, 0.24, 0.06], { r: 0.125, h: 0.41, n: 10, lit: { size: 1.35 }, runs: 3, lean: [0.012, 0] });
    candle(g, [0.52, 0.17, 0.05], { r: 0.11, h: 0.3, n: 10, lit: { size: 1.2 }, runs: 3, lean: [-0.015, 0.01] });
    [[-0.88, 0.1, 0.12, 1], [-0.12, 0.12, 0.14, 1], [0.02, 0.06, 0.09, 0], [0.17, 0.13, 0.19, 0], [0.85, 0.1, 0.16, 1]].forEach(([x, z, h, lit]) => candle(g, [x, 0.02, z], { r: R(0.036, 0.048), h, n: 6, lit: lit ? { size: 0.8 } : undefined, dead: !lit, runs: 1 }));
  }, { origin: 'base', reach: 0.3, deep: 0.5 });
}

function vigil(make) {
  make('lamps', 'lampVigil', (g) => {
    const R = g.R, L = new Lump(223), at = [[-0.34, 0.02, 0.17, 1], [-0.2, -0.07, 0.3, 1], [-0.09, 0.08, 0.13, 0], [0.03, -0.04, 0.22, 1], [0.17, 0.07, 0.1, 1], [0.24, -0.08, 0.19, 0], [0.37, 0.0, 0.13, 1]];
    for (const [x, z, h] of at) L.blob([x, 0.0, z], [0.13, 0.05 + h * 0.18, 0.11], 0.07);
    L.blob([0, 0, 0.02], [0.5, 0.045, 0.19], 0.05).blob([-0.18, 0, 0.12], [0.2, 0.035, 0.1], 0.04).cut([0, 0, 0], [0, -1, 0]);
    L.cast(g, { cell: 0.028, tris: 420, look: waxed(0, 0.1, 0.12), T: 0.7 });
    at.forEach(([x, z, h, lit], i) => candle(g, [x, 0.02, z], { r: R(0.042, 0.06), h, n: 7, lit: lit ? { size: 0.85 } : undefined, dead: !lit, runs: 1 + (i % 2), lean: [R(-0.012, 0.012), 0] }));
  }, { origin: 'base', reach: 0.25, deep: 0.45 });
}

// under each of those heaps: what went over the edge, down the riser, and out across the step below
function weep(make) {
  make('lamps', 'lampWeep', (g) => {
    const L = new Lump(227);
    for (const [x, k] of [[-0.47, 1], [0.52, 0.8]]) {
      L.run([[x - 0.16 * k, -0.02, 0.03], [x, -0.015, 0.05], [x + 0.16 * k, -0.02, 0.03]], 0.05, 0.05);
      for (const [o, l, r] of [[-0.17, 0.3, 0.036], [-0.07, 0.46, 0.052], [0.05, 0.4, 0.046], [0.15, 0.24, 0.034]]) L.drip([x + o * k, -0.03, 0.045], l * mix(0.8, 1, k), r, 0.05);
      L.blob([x - 0.05, -0.465, 0.13], [0.24 * k, 0.025, 0.12], 0.05).blob([x + 0.08, -0.465, 0.2], [0.14 * k, 0.022, 0.12], 0.05);
    }
    L.cut([0, 0, 0], [0, 1, 0]).cut([0, 0, -0.02], [0, 0, -1]).cut([0, -0.478, 0], [0, -1, 0]);
    L.cast(g, { cell: 0.028, tris: 760, look: waxed(-0.5, -0.05, 0.12), T: 0.8 });
  }, { origin: 'edge', ground: false, reach: 0.25, deep: 0.35 });
}

// it came down the stair as well, a tread at a time. The first riser is at the origin and the way up is -z
function spill(make) {
  make('lamps', 'lampSpill', (g) => {
    const L = new Lump(229), rise = 0.24, tread = 0.36, x = (i) => 0.13 * sin(i * 1.3) - 0.03 * i, w = [0.17, 0.2, 0.24, 0.28, 0.34, 0.44];
    for (let i = 0; i < 6; i++) {
      const y = rise * (i + 1), z = -tread * i;
      L.blob([x(i), y, z - 0.18], [w[i], 0.032, 0.2], 0.06).blob([x(i) + 0.1, y, z - 0.05], [w[i] * 0.7, 0.03, 0.09], 0.05);
      for (const o of [-0.55, -0.1, 0.4]) L.run([[x(i) + o * w[i], y + 0.005, z - 0.08], [x(i) + o * w[i], y - 0.01, z + 0.02], [x(i) + o * w[i] * 0.9, y - rise * L.R(0.45, 1), z + 0.025]], 0.038, 0.05);
    }
    L.blob([0.02, 0.005, 0.12], [0.26, 0.026, 0.13], 0.05).cut([0, 0, 0], [0, -1, 0]);
    L.cast(g, { cell: 0.03, tris: 1300, look: waxed(0, 0.3, 0.1), T: 0.9 });
    for (const [i, o, h] of [[5, -0.24, 0.24], [5, 0.2, 0.34], [4, -0.2, 0.14], [2, 0.1, 0.12]]) candle(g, [x(i) + o, rise * (i + 1) + 0.01, -tread * i - 0.2], { r: 0.052, h, n: 7, lit: { size: 0.85 }, runs: 1 });
  }, { origin: 'base', reach: 0.25, deep: 0.35 });
}

// The end of an arcade: a half pier, and an arm of stone with a lantern hung from it over the way past
function sconce(make) {
  make('lamps', 'lampSconce', (g) => {
    g.box([0, 0.13, 0], [0.62, 0.26, 1.16], { tile: 'worn', bevel: 0.04 });
    for (let i = 0; i < 6; i++) g.box([0, 0.26 + (i + 0.5) * 0.46, 0], [0.5, 0.45, i % 2 ? 0.86 : 0.8], { tile: i % 2 ? 'stone' : 'worn', bevel: 0.035 });
    g.box([0, 1.38, 0], [0.56, 0.09, 1.0], { ...BR, bevel: 0.03 });
    for (const [z, yaw] of [[0.408, 0], [-0.408, PI]]) band(g, 'tracery', [0, 2.15, z], [0.38, 1.1], { each: 0.76, yaw });
    g.box([0.46, 3.13, 0], [1.42, 0.24, 0.62], { tile: 'stone', bevel: 0.04, cuts: 2 }).box([0.42, 3.36, 0], [1.6, 0.22, 0.96], { tile: 'worn', bevel: 0.045, cuts: 2 });
    for (const z of [-0.17, 0.17]) sweep(g, curve([[0.22, 2.0, z], [0.32, 2.46, z], [0.58, 2.82, z], [1.02, 3.0, z]], 4), SQUARE(0.16, 0.16), { tile: 'worn' });
    g.box([0.98, 2.98, 0], [0.12, 0.08, 0.12], { ...FE, bevel: 0.015 });
    hung(g, [0.98, 2.96, 0], 0.24, 0.9, { size: 1.25 });
    const L = new Lump(233); L.slab([-0.06, 3.48, 0.1], [0.5, 0.07, 0.6], 0.03, 0.08); for (const [x, l] of [[-0.24, 0.5], [-0.12, 0.8], [0.02, 0.36], [0.14, 0.6]]) L.run([[x, 3.47, 0.4], [x, 3.46, 0.5]], 0.05, 0.05).drip([x, 3.45, 0.52], l, 0.046, 0.05);
    L.cast(g, { cell: 0.036, tris: 460, look: waxed(2.6, 3.4, 0.1), T: 0.8 }); candle(g, [-0.08, 3.5, 0.12], { r: 0.075, h: 0.2, n: 8, lit: {}, runs: 1 });
  }, { origin: 'base', reach: 0.6, deep: 0.55 });
}

export const LAMPS_E = [drift, vigil, weep, spill, sconce];
