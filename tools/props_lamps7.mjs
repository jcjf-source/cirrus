// The Thousand Lamps, batch F: its landmarks and its workshop, after concept-art/props/props_03_thousand_lamps*.jpg.
// Umber stone, tarnished bronze, iron, and pale wax over all of it. Only what burns is bright.
import { PI, TAU, abs, add, cos, curve, hypot, max, mix, sin } from './propkit.mjs';
import { Lump, RIB, SQUARE, both, candle, chain, ease, hoop, plate, ring, rivet, round, sag, skin, socket, sweep, times, voussoirs, waxed } from './propkit2.mjs';
import { BR, FE, eye } from './props_lamps.mjs';

const WOOD = { tile: 'wood', T: 0.9 }, CU = { tile: 'copper', T: 0.8 }, OLD = { tile: 'handled', T: 0.5 };
// a carved band w wide and h high about its middle, facing where it is turned to
export const band = (g, key, p, [w, h], { yaw = 0, each = key === 'tracery' ? h * 2.5 : h * 5, c = 1, crop = 4 } = {}) => g.at({ p, r: [0, yaw, 0] }, () => {
  const n = max(1, Math.round((w / each) * crop)); // one motif at a time
  for (let i = 0; i < n; i++) { const a = -w / 2 + (w * i) / n, b = a + w / n, k = i % crop; g.quad([[a, -h / 2, 0], [b, -h / 2, 0], [b, h / 2, 0], [a, h / 2, 0]], g.whole(key, [k / crop, 0, (k + 1) / crop, 1]), { n: [0, 0, 1], c }); }
});
// a block with a foot, a moulding of bronze and a cap
const pedestal = (g, [x, y, z], [w, h, d], { bronze = true, tile = 'stone', cap = 0.09 } = {}) => {
  g.box([x, y + 0.06, z], [w + 0.1, 0.12, d + 0.1], { tile: 'worn', bevel: 0.025 }).box([x, y + h / 2, z], [w, h - 0.04, d], { tile, bevel: 0.03 }).box([x, y + h - cap / 2, z], [w + 0.1, cap, d + 0.1], { tile: 'worn', bevel: 0.028 });
  if (bronze) g.box([x, y + h - cap - 0.035, z], [w + 0.05, 0.04, d + 0.05], { ...BR, bevel: 0.012 });
};
// Candles standing about in their own wax. [x, y, z, radius, height, lit, how far in front the edge is, how far it ran down from there]
const vigil = (g, L, list) => list.forEach(([x, y, z, r, h, lit = 1, edge = 0, fall = 0], i) => {
  L.blob([x, y + 0.005, z], [r * 2.3, 0.035, r * 2.1], 0.05).stump([x, y, z], r * 1.15, h * 0.3, { crater: 0, k: 0.05 });
  if (fall) {
    L.run([[x, y + 0.01, z], [x + 0.02, y + 0.012, z + edge]], r * 0.75, 0.05);
    for (const [o, k] of [[-1.2, 0.55], [0, 1], [1.1, 0.4]]) L.drip([x + o * r, y, z + edge + 0.02], fall * k, r * (o ? 0.42 : 0.58), 0.05);
  }
  candle(g, [x, y + 0.01, z], { r, h, n: 7, lit: lit ? {} : undefined, dead: !lit, runs: 1 + (i % 2), lean: [g.R(-0.012, 0.012), g.R(-0.01, 0.01)] });
});
const cast = (L, g, o) => L.cast(g, { cell: 0.036, tris: 1100, look: waxed(0, 0.8, 0.18), T: 0.8, ...o });
// Six frosted panes under a sooty dome. Its foot is at the origin; .85 high with its ring
function lantern6(g, lit = {}) {
  const at = (r, y, k) => { const a = (k / 6) * TAU; return [sin(a) * r, y, cos(a) * r]; };
  g.lathe([[0, 0.02], [0.19, 0.02], [0.232, 0.045], [0.232, 0.08], [0.2, 0.1], [0.185, 0.13]], { n: 6, ...BR });
  for (let k = 0; k < 6; k++) {
    const a = (k + 0.5) / 6 * TAU, n = [sin(a), 0, cos(a)], A = at(0.182, 0.12, k), B = at(0.182, 0.12, k + 1), C = at(0.194, 0.5, k + 1), D = at(0.194, 0.5, k);
    g.quad([A, B, C, D], g.whole('pane'), { n, c: 1.1, thin: 1 });
    g.bar(A, D, 0.032, { tile: 'bronze' }); g.box(at(0.205, 0.022, k), [0.06, 0.044, 0.06], { ...BR, bevel: 0.01 });
    g.at({ p: at(0.228, 0.52, k) }, () => g.lathe([[0.022, 0], [0.014, 0.03], [0, 0.075]], { n: 4, ...BR }));
  }
  g.lathe([[0.2, 0.49], [0.236, 0.505], [0.236, 0.535], [0.2, 0.55]], { n: 6, ...BR }); g.lathe([[0.19, 0.545], [0.17, 0.6], [0.11, 0.645], [0.07, 0.655]], { n: 12, tile: 'soot', T: 0.7, c: 1.4 });
  g.lathe([[0.07, 0.65], [0.07, 0.69], [0.1, 0.7], [0.095, 0.715], [0.04, 0.745], [0, 0.755]], { n: 9, ...BR });
  ring(g, hoop(0.05, 0, 10, 'z').map((p) => add(p, [0, 0.795, 0])), 0.011, { n: 4, ...OLD });
  if (lit) socket(g, 'lamp', [0, 0.3, 0], lit);
}
// the same thing hung by a chain from p
const hung = (g, p, drop, s, lit) => { chain(g, [p, add(p, [0, -drop, 0])], { L: 0.1 * s + 0.04, r: 0.011 + 0.004 * s }); g.at({ p: add(p, [0, -drop - 0.84 * s, 0]), s }, () => lantern6(g, lit)); };

/* ---------- Ignace: a fan of bronze ribs over a dais ---------- */
function halo(make) {
  make('lamps', 'lampHalo', (g) => {
    const Y = 1.14, Z = -1.0, q = (r, a, z = Z) => [sin(a) * r, Y + cos(a) * r, z], N = 12, A = times(N, (k) => mix(-1.46, 1.46, k / (N - 1))), L = new Lump(311);
    // the dais, a stair of four steps let into its front
    both((s) => { g.box([s * 1.98, 0.31, 0.05], [1.9, 0.6, 2.2], { tile: 'stone', bevel: 0.04 }).box([s * 1.98, 0.08, 0.05], [2.0, 0.16, 2.32], { tile: 'worn', bevel: 0.04, cuts: 2 }).box([s * 1.98, 0.6, 0.05], [1.98, 0.09, 2.28], { tile: 'worn', bevel: 0.03, cuts: 2 }); band(g, 'tracery', [s * 2.1, 0.33, 1.157], [1.5, 0.32]); });
    g.box([0, 0.31, -0.3], [2.1, 0.64, 1.6], { tile: 'worn', cuts: 2, bevel: 0.03 });
    times(4, (i) => g.box([0, 0.08 + i * 0.075, 1.2 - i * 0.2], [1.96, 0.16 + i * 0.15, 0.42], { tile: i % 2 ? 'stone' : 'worn', cuts: 3, bevel: 0.022 }));
    both((s) => { plate(g, [[0.2, 0], [1.62, 0], [1.62, 0.3], [1.36, 0.36], [0.62, 0.78], [0.2, 0.78]].map(([x, y]) => [-x, y]), -0.12, 0.12, { tile: 'stone', bevel: 0.03 }); });
    both((s) => { g.at({ p: [s * 1.06, 0, 0], r: [0, PI / 2, 0] }, () => plate(g, [[-0.5, 0], [-1.42, 0], [-1.42, 0.34], [-1.2, 0.38], [-0.62, 0.8], [-0.5, 0.8]], -0.11, 0.11, { tile: 'stone', bevel: 0.03 })); pedestal(g, [s * 1.06, 0, 1.44], [0.26, 0.48, 0.26]); });
    // the parapet the fan stands on, open in the middle
    both((s) => { g.box([s * 1.75, 0.86, Z], [2.06, 0.5, 0.42], { tile: 'stone', cuts: 2, bevel: 0.035 }).box([s * 1.75, 1.13, Z], [2.14, 0.1, 0.52], { tile: 'worn', cuts: 3, bevel: 0.03 }); pedestal(g, [s * 2.86, 0.6, -0.86], [0.46, 0.66, 0.6]); pedestal(g, [s * 2.0, 0.6, -0.6], [0.6, 0.32, 0.5], { bronze: false }); });
    const arc = (r, prof, a = 1.52, n = 30) => sweep(g, times(n + 1, (i) => q(r, mix(-a, a, i / n))), prof, BR);
    arc(2.72, RIB(0.13, 0.16, 0.3)); arc(2.56, SQUARE(0.035, 0.08)); arc(1.62, RIB(0.06, 0.09, 0.3), 1.52, 22); arc(1.2, RIB(0.055, 0.08, 0.3), 1.52, 18); arc(0.62, RIB(0.15, 0.2, 0.32), 1.56, 14);
    times(22, (i) => { const a = mix(-1.4, 1.4, i / 21); g.bar(q(1.2, a), q(1.28, a), 0.035, { tile: 'bronze' }); });
    A.forEach((a) => {
      g.tube([q(0.62, a), q(1.7, a, Z + 0.02), q(2.98, a)], (t) => mix(0.034, 0.042, t), { n: 6, ...BR });
      g.at({ p: q(1.68, a), r: [0, 0, -a] }, () => g.lathe([[0.04, 0], [0.07, 0.03], [0.045, 0.07], [0.04, 0.1]], { n: 7, ...BR }));
      g.at({ p: q(2.78, a), r: [0, 0, -a] }, () => g.lathe([[0.045, 0], [0.075, 0.03], [0.05, 0.08], [0.05, 0.16], [0.085, 0.2], [0.05, 0.26], [0, 0.52]], { n: 5, ...BR }));
    });
    // a pointed arch with a cusp on either side in every bay between the ribs
    for (let k = 0; k < N - 1; k++) {
      const m = (A[k] + A[k + 1]) / 2, w = (A[k + 1] - A[k]) / 2 - 0.018, P = (r, u) => q(r, m + u * w), b = SQUARE(0.035, 0.055);
      sweep(g, [P(1.72, -1), P(2.1, -1), P(2.32, -0.8), P(2.46, -0.45), P(2.55, 0), P(2.46, 0.45), P(2.32, 0.8), P(2.1, 1), P(1.72, 1)], b, BR);
      both((s) => sweep(g, [P(1.98, s), P(2.0, s * 0.62), P(2.12, s * 0.5), P(2.22, s * 0.62), P(2.3, s * 0.36), P(2.36, 0)], SQUARE(0.026, 0.045), { ...BR, cap: false }));
    }
    // the procession: his lanterns on brackets, and candles between them
    const HANG = [[1.62, -1.17, 0.62], [1.72, -0.67, 0.86], [1.78, 0.0, 1.02], [1.72, 0.67, 0.86], [1.62, 1.17, 0.62], [2.2, 0.36, 0.55], [2.2, -0.4, 0.5]];
    HANG.forEach(([r, a, s], i) => { const p = q(r + 0.12, a), o = add(p, [0, 0, 0.3]); g.tube([p, add(p, [0, 0.03, 0.16]), o], 0.018, { n: 5, ...BR, cap: true }); hung(g, o, 0.12, s, { principal: i < 5, size: 0.85 }); });
    [[1.55, -0.93], [1.62, -0.33], [1.62, 0.33], [1.55, 0.93], [1.7, -1.36], [1.7, 1.36]].forEach(([r, a], i) => { const p = add(q(r, a), [0, 0, 0.24]); g.at({ p: add(p, [0, -0.17, 0]) }, () => g.lathe([[0, -0.1], [0.03, -0.06], [0.07, 0], [0.1, 0.12], [0.13, 0.17], [0, 0.17]], { n: 8, ...BR })); g.tube([q(r, a), add(p, [0, -0.06, 0])], 0.018, { n: 4, ...BR }); L.blob([p[0], p[1] + 0.02, p[2]], [0.13, 0.035, 0.12], 0.04); for (let j = 0; j < 4; j++) L.drip([p[0] + 0.11 * cos(j * 1.3 + i), p[1] + 0.01, p[2] + 0.1 * abs(sin(j * 1.3 + i))], L.R(0.12, 0.42), 0.028, 0.04); candle(g, p, { r: 0.06, h: g.R(0.18, 0.3), n: 7, lit: {}, runs: 2 }); });
    vigil(g, L, [[-2.86, 1.27, -0.8, 0.075, 0.42, 1, 0.26, 0.4], [2.86, 1.27, -0.78, 0.07, 0.34, 1, 0.24, 0.5], [-2.0, 0.93, -0.55, 0.07, 0.34, 1, 0.22, 0.3], [2.05, 0.93, -0.55, 0.075, 0.42, 1, 0.22, 0.32], [-1.0, 1.19, -0.95, 0.06, 0.26, 1, 0.2, 0.4], [1.05, 1.19, -0.95, 0.065, 0.3, 1, 0.2, 0.45],
      [-2.5, 0.65, 0.92, 0.08, 0.42, 1, 0.26, 0.5], [-2.28, 0.65, 0.98, 0.065, 0.26, 1, 0.2, 0.36], [-2.66, 0.65, 1.0, 0.06, 0.2], [2.42, 0.65, 0.92, 0.08, 0.36, 1, 0.26, 0.55], [2.62, 0.65, 0.98, 0.06, 0.22, 1, 0.2, 0.3], [2.24, 0.65, 0.86, 0.055, 0.16, 0], [1.1, 0.8, 0.5, 0.06, 0.24]]);
    L.blob([-2.4, 0.02, 1.3], [0.4, 0.04, 0.14], 0.05).blob([2.45, 0.02, 1.3], [0.34, 0.04, 0.14], 0.05).cut([0, 0, 0], [0, -1, 0]);
    cast(L, g, { cell: 0.045, tris: 2300 });
  }, { origin: 'base', reach: 0.9, deep: 0.5 });
}

/* ---------- The Snuffer: a passing bell over a table ---------- */
function bell(make) {
  make('lamps', 'lampBell', (g) => {
    const L = new Lump(313);
    g.box([0, 0.1, 0], [4.4, 0.2, 2.0], { tile: 'worn', cuts: 5, bevel: 0.035 }).box([0, 0.21, 0], [3.9, 0.06, 1.6], { tile: 'stone', cuts: 4, bevel: 0.02 });
    both((s) => {
      const x = s * 1.55; pedestal(g, [x, 0.2, 0], [0.72, 0.62, 0.78]);
      times(4, (i) => g.box([x, 0.82 + (i + 0.5) * 0.44, 0], [0.5, 0.432, 0.54], { tile: i % 2 ? 'worn' : 'stone', bevel: 0.03 }));
      for (const [z, yaw] of [[0.274, 0], [-0.274, PI]]) band(g, 'tracery', [x, 1.55, z], [0.4, 1.1], { each: 0.8, crop: 4, yaw });
      for (const yaw of [PI / 2, -PI / 2]) band(g, 'tracery', [x + sin(yaw) * 0.254, 1.55, 0], [0.42, 1.1], { each: 0.8, yaw });
      g.box([x, 2.62, 0], [0.62, 0.07, 0.66], { ...BR, bevel: 0.025 }).box([x, 2.82, 0], [0.58, 0.34, 0.62], { tile: 'stone', bevel: 0.03 });
      for (const [z, yaw] of [[0.314, 0], [-0.314, PI]]) band(g, 'tracery', [x, 2.83, z], [0.5, 0.24], { yaw }); for (const yaw of [PI / 2, -PI / 2]) band(g, 'tracery', [x + sin(yaw) * 0.294, 2.83, 0], [0.54, 0.24], { yaw });
      g.box([x, 3.06, 0], [0.78, 0.16, 0.82], { tile: 'worn', bevel: 0.04 }).box([x, 3.18, 0], [0.62, 0.1, 0.66], { tile: 'stone', bevel: 0.04 });
      // a scroll of stone leans on it from outside, and a low block stands before it
      g.at({ p: [s * 1.92, 0.2, 0] }, () => plate(g, [[0, 0], [0.24, 0], [0.24, 0.42], [0.19, 0.6], [0.08, 0.78], [0.04, 1.1], [0, 1.1]].map(([a, b]) => [a * s, b]), -0.22, 0.22, { tile: 'worn', bevel: 0.03 }));
      pedestal(g, [s * 1.5, 0.2, 0.66], [0.46, 0.5, 0.36]);
      sweep(g, curve([[s * 1.3, 1.98, 0], [s * 1.16, 2.36, 0], [s * 0.78, 2.56, 0]], 4), RIB(0.09, 0.16, 0.35), FE);
    });
    g.box([0, 2.66, 0], [2.7, 0.2, 0.26], { ...FE, T: 1.1, bevel: 0.035 }); for (const x of [-0.78, 0, 0.78]) { const w = x ? 0.13 : 0.24; g.box([x, 2.66, 0], [w, 0.28, 0.34], { ...FE, bevel: 0.025, c: 1.25 }); for (const z of [1, -1]) for (const y of [2.6, 2.73]) rivet(g, [x, y, z * 0.17], [0, 0, z], 0.022, 'iron'); }
    // the bell itself: bronze gone brown, worn a little where it is struck
    chain(g, [[0, 2.52, 0], [0, 2.12, 0]], { L: 0.17, r: 0.024 }); ring(g, hoop(0.07, 0, 9, 'z').map((p) => add(p, [0, 2.1, 0])), 0.024, BR);
    g.lathe([[0, 2.05], [0.1, 2.04], [0.2, 2.0], [0.26, 1.92], [0.28, 1.8], [0.285, 1.79], [0.3, 1.78], [0.3, 1.75], [0.285, 1.74], [0.32, 1.56], [0.39, 1.38], [0.46, 1.27], [0.475, 1.25], [0.475, 1.21], [0.5, 1.18], [0.51, 1.13], [0.48, 1.11], [0.44, 1.14], [0.36, 1.34], [0.27, 1.6], [0.22, 1.9], [0, 1.95]].reverse(), { n: 20, ...BR, T: 1.1, c: 1.12 }); g.lathe([[0, 1.02], [0.05, 1.05], [0.065, 1.1], [0.03, 1.16], [0.018, 1.7]], { n: 7, ...FE });
    chain(g, [[-0.78, 2.52, 0], [-0.78, 2.06, 0]], { L: 0.12, r: 0.014 }); chain(g, [[0.78, 2.52, 0], [0.78, 1.9, 0]], { L: 0.12, r: 0.014 }); g.at({ p: [0.78, 1.66, 0] }, () => g.lathe([[0, 0], [0.075, 0.02], [0.09, 0.05], [0.055, 0.2], [0.025, 0.24], [0, 0.25]], { n: 9, ...FE }));
    // what is set out under it
    g.box([0, 0.66, 0], [1.3, 0.07, 0.66], { ...BR, bevel: 0.02 }); for (const z of [0.31, -0.31]) band(g, 'frieze', [0, 0.57, z], [1.2, 0.13], { yaw: z > 0 ? 0 : PI }); both((s) => { band(g, 'frieze', [s * 0.62, 0.57, 0], [0.56, 0.13], { yaw: s * PI / 2 }); for (const z of [0.29, -0.29]) { g.box([s * 0.6, 0.44, z], [0.09, 0.42, 0.09], { ...BR, bevel: 0.02 }); g.at({ p: [s * 0.6, 0.69, z] }, () => g.lathe([[0.04, 0], [0.05, 0.03], [0.02, 0.07], [0, 0.17]], { n: 5, ...BR })); } });
    vigil(g, L, [[-0.36, 0.695, 0.05, 0.05, 0.24, 1, 0.24, 0.2], [-0.1, 0.695, 0.12, 0.045, 0.12], [0.22, 0.695, -0.05, 0.045, 0.1], [0.42, 0.695, 0.08, 0.05, 0.18, 1, 0.2, 0.16],
      [-1.5, 0.71, 0.62, 0.08, 0.42, 1, 0.26, 0.4], [-1.36, 0.71, 0.72, 0.055, 0.2, 1, 0.14, 0.44], [1.46, 0.71, 0.62, 0.08, 0.36, 1, 0.26, 0.5], [1.62, 0.71, 0.7, 0.055, 0.2, 1, 0.16, 0.3], [-1.9, 0.2, 0.75, 0.07, 0.26], [-0.86, 0.24, 0.72, 0.075, 0.3, 1, 0.28, 0.2], [1.02, 0.24, 0.6, 0.06, 0.24], [0.84, 0.24, 0.66, 0.055, 0.2, 0], [2.0, 0.2, -0.4, 0.07, 0.34]]);
    L.blob([-0.9, 0.2, 0.9], [0.32, 0.035, 0.1], 0.05).cut([0, 0, 0], [0, -1, 0]).cut([0, 0, 1.02], [0, 0, 1]); cast(L, g, { cell: 0.04, tris: 1500 });
  }, { origin: 'base', reach: 0.8, deep: 0.52 });
}

/* ---------- The Wax Bailiff: a screw press ---------- */
function press(make) {
  make('lamps', 'lampPress', (g) => {
    const L = new Lump(317);
    g.box([0, 0.1, 0], [2.1, 0.2, 1.5], { tile: 'worn', cuts: 3, bevel: 0.03 }).box([0, 0.38, 0], [1.94, 0.4, 1.34], { tile: 'stone', cuts: 2, bevel: 0.03 }).box([0, 0.63, 0], [2.06, 0.13, 1.46], { ...FE, T: 1.2, bevel: 0.03 });
    band(g, 'tracery', [0, 0.38, 0.676], [1.7, 0.32]); band(g, 'tracery', [0, 0.38, -0.676], [1.7, 0.32], { yaw: PI });
    both((s) => {
      const x = s * 1.34; g.box([x, 0.13, 0], [0.72, 0.26, 1.0], { tile: 'worn', bevel: 0.04 });
      times(5, (i) => g.box([x, 0.26 + (i + 0.5) * 0.46, 0], [0.54, 0.452, 0.72], { tile: i % 2 ? 'stone' : 'worn', bevel: 0.032 }));
      for (const [z, yaw] of [[0.364, 0], [-0.364, PI]]) band(g, 'tracery', [x, 1.5, z], [0.42, 1.3], { each: 0.84, yaw });
      g.box([x, 2.59, 0], [0.66, 0.07, 0.84], { ...BR, bevel: 0.025 }).box([x, 2.8, 0], [0.6, 0.38, 0.78], { tile: 'stone', bevel: 0.03 }); for (const [z, yaw] of [[0.394, 0], [-0.394, PI]]) band(g, 'tracery', [x, 2.8, z], [0.5, 0.27], { yaw });
      g.box([x, 3.07, 0], [0.8, 0.16, 0.98], { tile: 'worn', bevel: 0.045 }).box([x, 3.19, 0], [0.64, 0.1, 0.8], { tile: 'stone', bevel: 0.04 });
      // a flying buttress to a low post
      pedestal(g, [s * 1.86, 0, 0], [0.24, 1.3, 0.34]); sweep(g, curve([[s * 1.88, 1.24, 0], [s * 1.76, 1.36, 0], [s * 1.64, 1.6, 0], [s * 1.58, 1.94, 0]], 4), SQUARE(0.12, 0.26), { tile: 'worn' });
      sweep(g, curve([[s * 1.1, 2.1, 0], [s * 0.98, 2.44, 0], [s * 0.66, 2.62, 0]], 4), RIB(0.1, 0.18, 0.35), BR);
      // and a scroll of bronze before it
      g.at({ p: [s * 1.34, 0.26, 0.36], r: [0, -PI / 2, 0] }, () => plate(g, [[0, 0], [0.3, 0], [0.3, 0.34], [0.2, 0.42], [0.1, 0.62], [0.06, 1.0], [0, 1.08]], -0.075, 0.075, { ...BR, bevel: 0.02 }));
    });
    g.box([0, 2.78, 0], [2.2, 0.3, 0.42], { ...FE, T: 1.2, bevel: 0.05 }); both((s) => { for (const x of [0.5, 0.84]) for (const z of [1, -1]) rivet(g, [s * x, 2.78, z * 0.21], [0, 0, z], 0.045, 'iron'); g.box([s * 0.36, 2.78, 0], [0.09, 0.38, 0.5], { ...FE, bevel: 0.02, c: 1.2 }); });
    g.lathe([[0.13, 2.44], [0.27, 2.46], [0.3, 2.5], [0.3, 3.02], [0.34, 3.05], [0.34, 3.12], [0.24, 3.17], [0.13, 3.18]], { n: 14, ...FE, T: 1.1, c: 1.15 });
    // the bed, full to the brim, with the last plate's edge still in it
    L.slab([0, 0.735, 0], [1.94, 0.13, 1.34], 0.05, 0.06).slab([0.05, 0.86, 0], [1.42, 0.16, 0.88], 0.02, 0.03, true);
    for (const [x, l] of [[-0.78, 0.34], [-0.62, 0.55], [-0.5, 0.3], [0.02, 0.24], [0.44, 0.4], [0.56, 0.62], [0.68, 0.36], [0.82, 0.2]]) L.run([[x, 0.74, 0.6], [x, 0.74, 0.75]], 0.055, 0.06).drip([x, 0.72, 0.77], l, 0.045, 0.05);
    vigil(g, L, [[-1.86, 1.3, 0, 0.075, 0.34, 1, 0.2, 0.36], [1.86, 1.3, 0, 0.075, 0.3, 1, 0.2, 0.42], [-1.34, 0.62, 0.62, 0.06, 0.26, 1, 0.08, 0.3], [1.34, 0.62, 0.62, 0.065, 0.3, 1, 0.08, 0.34], [-1.72, 0.0, 0.62, 0.07, 0.28], [1.76, 0.0, 0.58, 0.07, 0.36], [1.06, 0.2, 0.66, 0.05, 0.16, 0]]);
    L.blob([-0.6, 0.02, 0.84], [0.26, 0.04, 0.12], 0.05).blob([0.56, 0.02, 0.84], [0.3, 0.04, 0.13], 0.05).cut([0, 0, 0], [0, -1, 0]); cast(L, g, { cell: 0.042, tris: 1900 });
  }, { origin: 'base', reach: 0.8, deep: 0.55 });
  make('lamps', 'lampPress', (g) => {
    // everything that goes down together: the plate, the screw, and the wheel over it
    g.box([0, 0.11, 0], [1.5, 0.2, 0.94], { ...FE, T: 1.2, bevel: 0.035 }); both((s) => { g.box([s * 0.42, 0.25, 0], [0.5, 0.09, 0.14], { ...FE, bevel: 0.02 }); g.at({ p: [s * 0.52, 0.2, 0] }, () => { g.lathe([[0.1, 0], [0.1, 0.06], [0.055, 0.09], [0.055, 1.3]], { n: 9, ...FE }); }); });
    g.box([0, 0.24, 0], [0.12, 0.07, 0.86], { ...FE, bevel: 0.02 });
    g.lathe([[0.3, 0.2], [0.3, 0.29], [0.22, 0.33], [0.2, 0.42], [0.13, 0.47], [0.1, 0.47], [0.1, 2.4]], { n: 14, ...FE }); g.tube(times(121, (i) => { const a = (i / 8) * TAU; return [sin(a) * 0.105, 0.5 + (i / 120) * 1.75, cos(a) * 0.105]; }), 0.034, { n: 3, tile: 'iron', c: 1.35 });
    const y = 2.36; g.lathe([[0.1, y - 0.12], [0.2, y - 0.1], [0.2, y + 0.08], [0.13, y + 0.12], [0.1, y + 0.2], [0, y + 0.21]], { n: 12, ...FE, c: 1.15 }); sweep(g, hoop(0.86, y, 30), RIB(0.12, 0.13, 0.36), { ...FE, up: [0, 1, 0], closed: true }); times(6, (k) => { const a = (k / 6) * TAU + 0.2; g.tube([[sin(a) * 0.16, y, cos(a) * 0.16], [sin(a) * 0.5, y + 0.02, cos(a) * 0.5], [sin(a) * 0.82, y, cos(a) * 0.82]], (t) => mix(0.045, 0.03, t), { n: 6, ...FE }); });
  }, { part: 'stamp', at: [0, 1.36, 0], axis: [0, 1, 0], slide: true, range: [-0.52, 0.45], ground: false, reach: 0.4, deep: 0.45 });
}

/* ---------- The Uncounted Soul: a searchlight and what it is pointed at ---------- */
const TRUN = [0, 1.5, 0];
function projector(make) {
  make('lamps', 'lampProjector', (g) => {
    const L = new Lump(331); pedestal(g, [0, 0, 0], [1.24, 0.46, 1.24]); for (const yaw of [0, PI / 2, PI, -PI / 2]) band(g, 'frieze', [sin(yaw) * 0.626, 0.24, cos(yaw) * 0.626], [1.0, 0.15], { yaw });
    g.lathe([[0.42, 0.46], [0.44, 0.49], [0.42, 0.53], [0.24, 0.62], [0.17, 0.68], [0.17, 0.76], [0.21, 0.78], [0.21, 0.84], [0, 0.85]], { n: 16, ...BR }); times(8, (k) => { const a = (k / 8) * TAU; rivet(g, [sin(a) * 0.38, 0.55, cos(a) * 0.38], [0, 1, 0], 0.024); });
    sweep(g, [[-0.6, 1.5, 0], [-0.6, 1.12, 0], [-0.4, 0.88, 0], [0, 0.82, 0], [0.4, 0.88, 0], [0.6, 1.12, 0], [0.6, 1.5, 0]], SQUARE(0.07, 0.19), { ...BR, up: [0, 0, 1] }); both((s) => g.at({ p: [s * 0.62, TRUN[1], 0], r: [0, 0, PI / 2] }, () => g.lathe([[0, -0.07], [0.09, -0.065], [0.13, -0.03], [0.13, 0.03], [0.09, 0.065], [0, 0.07]], { n: 12, ...OLD })));
    vigil(g, L, [[-0.46, 0.46, 0.44, 0.06, 0.26, 1, 0.22, 0.34], [0.48, 0.46, 0.42, 0.055, 0.22, 1, 0.24, 0.4], [0.1, 0.46, 0.54, 0.05, 0.13, 1, 0.13, 0.36], [0.44, 0.46, -0.46, 0.05, 0.2, 0]]); L.cut([0, 0, 0], [0, -1, 0]).cut([0, 0, 0.74], [0, 0, 1]); cast(L, g, { cell: 0.032, tris: 620 });
  }, { origin: 'base', reach: 0.5, deep: 0.55 });
  make('lamps', 'lampProjector', (g) => {
    // a drum on its side, hooped like a barrel; its light looks out along +z
    g.at({ r: [PI / 2, 0, 0] }, () => { g.lathe([[0, -0.6], [0.24, -0.6], [0.3, -0.56], [0.42, -0.52], [0.45, -0.48], [0.45, -0.48], [0.485, -0.47], [0.485, -0.4], [0.45, -0.39], [0.45, -0.39], [0.45, 0.3], [0.45, 0.3], [0.5, 0.31], [0.52, 0.34], [0.52, 0.5], [0.5, 0.53], [0.42, 0.53], [0.41, 0.46]], { n: 20, ...BR }); for (const y of [-0.16, 0.12]) g.lathe([[0.452, y - 0.03], [0.472, y - 0.02], [0.472, y + 0.02], [0.452, y + 0.03]], { n: 20, ...OLD }); });
    skin(g, 6, 21, (i, j) => { const r = (1 - i / 5) * 0.425, a = (j / 20) * TAU; return [sin(a) * r, cos(a) * r, 0.46 + 0.1 * (1 - (r / 0.425) ** 2)]; }, { uv: (i, j) => { const r = (1 - i / 5) * 0.48, a = (j / 20) * TAU; return g.uv('lens', 0.5 + sin(a) * r, 0.5 - cos(a) * r); }, out: (p) => [p[0], p[1], 0.5], c: (i) => mix(1.05, 1.5, i / 5) }); socket(g, 'lens', [0, 0, 0.57], { axis: [0, 0, 1], radius: 0.42 });
    times(6, (k) => { const a = (k / 6) * TAU + 0.5; g.at({ p: [sin(a) * 0.52, cos(a) * 0.52, 0.42], r: [0, 0, -a] }, () => g.box([0, 0, 0], [0.1, 0.05, 0.16], { ...OLD, bevel: 0.012 })); });
    // vents along its top and bottom, black inside
    both((s) => { g.box([0, s * 0.47, -0.02], [0.3, 0.16, 0.56], { ...BR, bevel: 0.025 }); for (const x of [0.153, -0.153]) times(6, (k) => g.box([x, s * 0.475, -0.22 + k * 0.08], [0.012, 0.09, 0.035], { tile: 'char', bevel: 0 })); });
    both((s) => g.at({ p: [s * 0.5, 0, 0], r: [0, 0, PI / 2] }, () => g.lathe([[0.075, -0.07], [0.075, 0.07]], { n: 9, ...FE })));
    const L = new Lump(337); vigil(g, L, [[-0.02, 0.55, 0.02, 0.06, 0.17]]); for (const [a, z, l] of [[0.5, 0.0, 0.34], [0.75, 0.22, 0.2], [-0.55, -0.1, 0.24], [0.62, -0.24, 0.42]]) L.run(times(4, (i) => { const b = a + (l * i) / 3 * 1.6 * Math.sign(a); return [sin(b) * 0.47, cos(b) * 0.47, z]; }), (t) => 0.045 * mix(1, 0.6, t), 0.05); for (const [x, l] of [[-0.24, 0.16], [0.0, 0.12], [0.2, 0.2]]) L.drip([x, -Math.sqrt(0.27 - x * x) + 0.03, 0.42], l, 0.026, 0.03); cast(L, g, { cell: 0.03, tris: 460, look: waxed(-0.6, 0.5, 0.1), T: 0.6 });
  }, { part: 'head', at: TRUN, axis: [1, 0, 0], range: [-0.45, 0.45], ground: false, reach: 0.4, deep: 0.5 });
}

function screen(make) {
  make('lamps', 'lampScreen', (g) => {
    const L = new Lump(347); g.box([0, 0.1, 0], [4.2, 0.2, 0.86], { tile: 'worn', cuts: 6, bevel: 0.035 }).box([0, 0.32, 0], [4.02, 0.26, 0.7], { tile: 'stone', cuts: 5, bevel: 0.03 }).box([0, 0.49, 0], [4.14, 0.11, 0.8], { tile: 'worn', cuts: 5, bevel: 0.03 });
    const post = (s) => curve([[s * 1.62, 0.54, 0], [s * 1.6, 1.0, 0], [s * 1.69, 1.5, 0.02], [s * 1.58, 2.1, -0.02], [s * 1.66, 2.7, 0], [s * 1.62, 3.3, 0.02]], 4);
    both((s) => { sweep(g, post(s), SQUARE(0.13, 0.13), WOOD); for (const [y, x] of [[0.62, 1.62], [1.72, 1.65], [2.86, 1.65]]) g.box([s * x, y, 0], [0.21, 0.12, 0.21], { ...BR, bevel: 0.02 }); for (const z of [-1, 1]) sweep(g, curve([[s * 1.62, 1.0, z * 0.08], [s * 1.62, 0.72, z * 0.13], [s * 1.62, 0.56, z * 0.32]], 3), SQUARE(0.1, 0.06), { ...BR, up: [1, 0, 0] }); });
    for (const y of [2.86, 0.92]) { g.tube([[-1.84, y, 0.02], [0, y - 0.015, 0.02], [1.84, y, 0.02]], 0.042, { n: 7, ...WOOD, cap: true }); both((s) => g.at({ p: [s * 1.86, y, 0.02], r: [0, 0, PI / 2] }, () => g.lathe([[0, -0.05], [0.07, -0.04], [0.075, 0.04], [0, 0.05]], { n: 8, ...BR }))); }
    // The cloth: held at its corners and at a few rings between, drawn in everywhere else, flat and clean in the middle
    const N = 24, M = 14, P = (z) => (i, j) => { const u = (j / N) * 2 - 1, v = (i / M) * 2 - 1, x = u * mix(1.24, 1.5, abs(v) ** 2.4), y = 1.89 + v * mix(0.66, 0.9, abs(u) ** 2.4) - 0.05 * (1 - u * u) * v, far = max(abs(u), abs(v)); return [x, y, z + 0.055 * ease(0.62, 1, far) * sin(Math.atan2(v, u) * 13 + 0.6)]; };
    for (const [z, s] of [[0.012, 1], [-0.012, -1]]) skin(g, M + 1, N + 1, P(z), { uv: (i, j) => g.uv('skin', j / N, 1 - i / M), out: () => [0, 0, s], c: s > 0 ? 1.02 : 0.9 });
    const lace = (e, p) => { g.tube([e, [0, 1, 2].map((k) => mix(e[k], p[k], 0.5)), p], 0.013, { n: 4, tile: 'rope' }); };
    for (const [i, y] of [[M, 2.86], [0, 0.92]]) for (const j of [0, 6, 12, 18, N]) { const e = P(0)(i, j); lace(e, [e[0] * 1.02, y, 0.05]); ring(g, hoop(0.058, 0, 7, 'x').map((o) => add(o, [e[0] * 1.02, y, 0.02])), 0.013, { n: 4, tile: 'rope' }); }
    for (const [j, s] of [[0, -1], [N, 1]]) for (const i of [M / 2]) { const e = P(0)(i, j); lace(e, [s * 1.62, e[1] + 0.03, 0.03]); }
    vigil(g, L, [[-1.86, 0.545, 0.2, 0.065, 0.32, 1, 0.22, 0.34], [-1.3, 0.545, 0.22, 0.05, 0.14, 1, 0.2, 0.3], [1.4, 0.545, 0.24, 0.075, 0.36, 1, 0.18, 0.5], [1.2, 0.545, 0.26, 0.055, 0.2, 1, 0.16, 0.26], [1.9, 0.545, 0.2, 0.06, 0.28, 1, 0.22, 0.42]]);
    for (const [x, y, l] of [[-1.84, 2.84, 0.4], [1.84, 2.84, 0.5], [1.64, 2.7, 0.3]]) L.drip([x, y, 0.05], l, 0.032); L.blob([1.62, 3.3, 0.02], [0.1, 0.07, 0.1], 0.04).blob([1.36, 0.02, 0.46], [0.28, 0.04, 0.1], 0.05).cut([0, 0, 0], [0, -1, 0]).cut([0, 0, 0.5], [0, 0, 1]); cast(L, g, { cell: 0.036, tris: 900 });
  }, { origin: 'base', reach: 0.4, deep: 0.45 });
}

/* ---------- the way in ---------- */
function gate(make) {
  make('lamps', 'lampGate', (g) => {
    const y = 2.2, L = new Lump(349);
    voussoirs(g, round(1.52, y), 13, 0.2, -0.46, 0.46, { tile: 'stone', gap: 0.02, bevel: 0.025, wild: 0.02 }); voussoirs(g, round(1.72, y), 11, 0.42, -0.36, 0.36, { tile: 'worn', alt: 'stone', gap: 0.028, bevel: 0.035, wild: 0.05, tone: (k) => mix(0.72, 1.05, abs(k - 5) / 5) });
    // the carved ring round the opening, on both faces
    for (const s of [1, -1]) times(16, (k) => { const a = (t) => PI - (t / 16) * PI, [A, B] = [a(k), a(k + 1)], at = (r, b) => [cos(b) * r, y + sin(b) * r, s * 0.468]; g.quad([at(1.55, A), at(1.55, B), at(1.71, B), at(1.71, A)], g.whole('frieze', [(k % 4) / 4, 0, (k % 4) / 4 + 0.25, 1]), { n: [0, 0, s], c: 1.12 }); });
    plate(g, [[-0.2, 3.62], [0.2, 3.62], [0.32, 4.42], [-0.32, 4.42]], -0.56, 0.56, { tile: 'soot', bevel: 0.05, c: 1.9 }); g.box([0, 4.45, 0], [0.76, 0.12, 1.16], { tile: 'worn', bevel: 0.04 });
    both((s) => {
      const x = s * 1.86; g.box([s * 2.16, 0.12, 0], [1.24, 0.24, 1.4], { tile: 'worn', bevel: 0.04, cuts: 2 });
      times(6, (i) => g.box([x, 0.24 + (i + 0.5) * 0.44, 0], [0.56, 0.432, 0.8], { tile: i % 2 ? 'stone' : 'worn', bevel: 0.032 }));
      // columns in the reveal, under capitals of bronze
      for (const z of [0.44, -0.44]) g.at({ p: [s * 1.66, 0.24, z] }, () => g.lathe([[0.13, 0], [0.13, 0.08], [0.095, 0.14], [0.085, 0.2], [0.085, 1.6], [0.1, 1.64], [0.1, 1.64, 'bronze'], [0.15, 1.84, 'bronze'], [0.16, 1.92, 'bronze']], { n: 9, tile: 'stone' }));
      g.box([s * 1.8, 2.2, 0], [0.56, 0.09, 1.12], { ...BR, bevel: 0.03 }).box([s * 1.98, 2.96, 0], [0.62, 0.34, 0.9], { tile: 'stone', bevel: 0.035 }).box([s * 1.98, 3.2, 0], [0.8, 0.16, 1.1], { tile: 'worn', bevel: 0.045 }); for (const [z, yaw] of [[0.454, 0], [-0.454, PI]]) band(g, 'frieze', [s * 1.98, 2.98, z], [0.56, 0.2], { yaw });
      // a wing falls away from it in one long curve to a post with an urn
      plate(g, [[2.1, 0.24], [2.6, 0.24], [2.6, 1.72], [2.48, 1.86], [2.38, 2.1], [2.32, 2.4], [2.26, 2.66], [2.1, 2.72]].map(([a, b]) => [a * s, b]), -0.26, 0.26, { tile: 'stone', bevel: 0.04 }); sweep(g, curve([[s * 2.62, 1.76, 0], [s * 2.5, 1.9, 0], [s * 2.4, 2.14, 0], [s * 2.34, 2.44, 0], [s * 2.24, 2.74, 0]], 3), SQUARE(0.11, 0.62), { tile: 'worn' });
      pedestal(g, [s * 2.62, 0.2, 0], [0.32, 1.6, 0.5]); for (const [z, yaw] of [[0.256, 0], [-0.256, PI]]) band(g, 'frieze', [s * 2.62, 1.26, z], [0.24, 0.5], { yaw, each: 1 });
      g.at({ p: [s * 2.6, 1.8, 0] }, () => { g.lathe([[0.11, 0], [0.11, 0.04], [0.04, 0.08], [0.05, 0.12], [0.13, 0.2], [0.14, 0.28], [0.08, 0.34], [0.1, 0.37], [0.04, 0.42], [0.02, 0.5], [0, 0.6]], { n: 10, ...BR }); });
      // votive ledges on both sides
      for (const z of [1, -1]) { g.box([s * 2.24, 0.56, z * 0.5], [0.92, 0.64, 0.38], { tile: 'stone', bevel: 0.035 }).box([s * 2.24, 0.9, z * 0.5], [1.02, 0.09, 0.48], { tile: 'worn', bevel: 0.03 }); g.box([s * 2.28, 1.42, z * 0.36], [0.6, 0.06, 0.24], { tile: 'worn', bevel: 0.02 }); }
      g.box([s * 1.62, 2.7, 0.52], [0.1, 0.28, 0.05], { ...FE, bevel: 0.015 }); eye(g, [s * 1.6, 2.64, 0.58], 0.07, 0.02); socket(g, 'chain', [s * 1.6, 2.6, 0.58]);
    });
    chain(g, sag([-1.6, 2.6, 0.58], [0, 3.62, 0.58], 0.24, 9), { L: 0.18, r: 0.018 }); chain(g, sag([0, 3.62, 0.58], [1.6, 2.6, 0.58], 0.24, 9), { L: 0.18, r: 0.018 });
    const row = []; both((s) => { for (const z of [1, -1]) { for (const [x, r, h, lit, f] of [[1.86, 0.065, 0.34, 1, 0.5], [2.04, 0.05, 0.18, 1, 0.26], [2.26, 0.07, 0.42, z > 0 ? 1 : 0, 0.62], [2.46, 0.05, 0.16, 0, 0], [2.62, 0.055, 0.26, 1, 0.34]]) row.push([s * x + (s > 0 ? 0.03 : 0), 0.945, z * 0.52, r * (z > 0 ? 1 : 0.95), h, lit, z > 0 ? 0.24 : 0, z > 0 ? f : 0]); if (z > 0) for (const [x, h, lit] of [[2.1, 0.22, 1], [2.26, 0.14, 0], [2.42, 0.26, 1]]) row.push([s * x, 1.45, 0.38, 0.045, h, lit, 0.11, 0.24]); } });
    vigil(g, L, row); both((s) => L.blob([s * 2.28, 0.25, 0.74], [0.3, 0.04, 0.1], 0.05)); L.cut([0, 0, 0], [0, -1, 0]).cut([0, 0, 0.82], [0, 0, 1]).cut([0, 0, -0.8], [0, 0, -1]); cast(L, g, { cell: 0.045, tris: 2300, look: waxed(0.2, 1.5, 0.15) });
  }, { origin: 'base', reach: 0.8, deep: 0.55 });
}

/* ---------- the workshop ---------- */
function vat(make) {
  make('lamps', 'lampVat', (g) => {
    const L = new Lump(353); // an iron ring on four bent legs, and a pan for the fire under it
    ring(g, hoop(0.55, 0.36, 22), 0.034, { n: 5, ...FE }); times(4, (k) => { const a = (k / 4) * TAU + PI / 4, q = (r, y) => [sin(a) * r, y, cos(a) * r]; sweep(g, curve([q(0.55, 0.36), q(0.6, 0.2), q(0.64, 0.06), q(0.74, 0.02)], 3), SQUARE(0.075, 0.04), { ...FE, up: () => [sin(a), 0.2, cos(a)] }); });
    g.lathe([[0.1, 0.07], [0.24, 0.1], [0.3, 0.17], [0.32, 0.18], [0.27, 0.165], [0, 0.13]], { n: 14, ...FE }); times(3, (k) => { const a = (k / 3) * TAU; g.tube([[sin(a) * 0.2, 0.1, cos(a) * 0.2], [sin(a) * 0.27, 0.05, cos(a) * 0.27], [sin(a) * 0.33, 0.02, cos(a) * 0.33]], 0.018, { n: 4, ...FE }); g.at({ p: [0, 0.17, 0], r: [0, a, 0.08] }, () => g.box([0.04, 0, 0], [0.36, 0.055, 0.06], { tile: 'char', bevel: 0.015 })); });
    // beaten copper, a seam round its belly
    g.lathe([[0, 0.33], [0.2, 0.34], [0.4, 0.42], [0.55, 0.56], [0.62, 0.72], [0.63, 0.74], [0.63, 0.77], [0.62, 0.79], [0.6, 0.93], [0.53, 1.05], [0.505, 1.09], [0.53, 1.13], [0.565, 1.16], [0.55, 1.185], [0.5, 1.175], [0.475, 1.1], [0.49, 1.0]], { n: 22, ...CU, T: 1.1 });
    both((s) => { const h = [[s * 0.57, 0.93, -0.12], [s * 0.7, 0.96, -0.12], [s * 0.735, 1.04, 0], [s * 0.7, 0.96, 0.12], [s * 0.57, 0.93, 0.12]]; g.tube(curve(h, 3), 0.024, { n: 6, ...BR }); for (const z of [-0.12, 0.12]) g.box([s * 0.585, 0.92, z], [0.05, 0.12, 0.08], { ...BR, bevel: 0.015 }); });
    const lip = (k) => (i, j) => { const t = i / 3, a = (j / 6) * PI, w = mix(0.17, 0.08, t) * k; return [-cos(a) * w, mix(1.13, 1.2, t) - sin(a) * w * 0.95, mix(0.4, 0.7, t)]; }; skin(g, 4, 7, lip(1.2), { ...CU, out: (p) => [p[0], p[1] - 1.15, 0] }); skin(g, 4, 7, lip(0.95), { ...CU, c: 0.7, out: (p) => [-p[0], 1.2 - p[1], 0] });
    L.put((x, yy, z) => max(hypot(x, z) - 0.485, abs(yy - 1.06) - 0.03 - 0.006 * sin(x * 11 + z * 5)), [-0.49, 1.0, -0.49], [0.49, 1.12, 0.49], 0.03).run([[0, 1.05, 0.36], [0, 1.07, 0.56], [0, 1.12, 0.68]], 0.055, 0.04).drip([0, 1.1, 0.71], 0.6, 0.042, 0.04);
    for (const [a, l, r] of [[-0.8, 0.6, 0.055], [-0.62, 0.36, 0.045], [-1.0, 0.3, 0.045], [0.75, 0.34, 0.045], [1.9, 0.44, 0.05], [-2.4, 0.4, 0.05], [2.9, 0.3, 0.045]]) { const b = (yy) => (yy > 1.1 ? 0.57 : yy > 0.9 ? mix(0.62, 0.55, (yy - 0.9) / 0.2) : 0.635); L.run([[sin(a) * 0.45, 1.1, cos(a) * 0.45], [sin(a) * 0.52, 1.19, cos(a) * 0.52], ...times(4, (i) => { const yy = 1.15 - (l * i) / 3; return [sin(a) * b(yy), yy, cos(a) * b(yy)]; })], (t) => r * mix(1.1, 0.75, t), 0.05); }
    L.cut([0, 0, 0.76], [0, 0, 1]); cast(L, g, { cell: 0.03, tris: 1200, look: waxed(0.4, 1.1, 0.12) });
    g.tube([[-0.06, 1.1, 0.0], [0.16, 1.2, -0.16], [0.44, 1.38, -0.36], [0.54, 1.42, -0.42], [0.58, 1.37, -0.45]], (t) => mix(0.022, 0.03, t), { n: 6, ...OLD, cap: true }); g.at({ p: [-0.13, 1.11, 0.05], r: [0.1, 0, 0.16] }, () => g.lathe([[0, -0.06], [0.08, -0.04], [0.125, 0.02], [0.13, 0.05], [0.112, 0.05], [0.07, 0], [0, -0.01]], { n: 11, ...BR }));
  }, { origin: 'base', reach: 0.4, deep: 0.55 });
}

function bowl(make) {
  make('lamps', 'lampBowl', (g) => {
    ring(g, hoop(0.09, 0, 10, 'z').map((p) => add(p, [0, -0.1, 0])), 0.024, FE); ring(g, hoop(0.075, 0, 10, 'x').map((p) => add(p, [0, -0.25, 0])), 0.02, FE);
    const Y = -1.74; times(4, (i) => { const a = (i / 4) * TAU + 0.4, d = [sin(a), cos(a)]; chain(g, [[d[0] * 0.05, -0.31, d[1] * 0.05], [d[0] * 0.34, -1.04, d[1] * 0.34], [d[0] * 0.63, Y + 0.06, d[1] * 0.63]], { L: 0.16, r: 0.017 }); ring(g, hoop(0.05, 0, 7, 'z').map(([x, y, z]) => [d[0] * (0.645 + x), Y + 0.03 + y, d[1] * (0.645 + x) + z]), 0.016, FE); });
    g.lathe([[0, Y - 0.36], [0.16, Y - 0.35], [0.34, Y - 0.29, 0, 1, 1], [0.5, Y - 0.17, 0, 1, 1], [0.6, Y - 0.03, 0, 1, 1], [0.625, Y + 0.02], [0.66, Y + 0.03], [0.66, Y + 0.06], [0.6, Y + 0.055], [0.56, Y - 0.04]], { n: 24, ...CU, T: 1, ripple: 0.012 });
    g.lathe([[0.575, Y - 0.05], [0.28, Y - 0.055], [0, Y - 0.055]], { n: 18, tile: 'oil', T: 1.4, c: 1.3 });
    // three wicks afloat on it
    [[0.0, -0.22, 1.5], [-0.24, 0.16, 1.1], [0.25, 0.18, 1.1]].forEach(([x, z, size], i) => { g.at({ p: [x, Y - 0.055, z] }, () => { g.lathe([[0.085, -0.01], [0.095, 0.03], [0.08, 0.035], [0.07, 0.015], [0, 0.015]], { n: 9, ...CU }); g.tube([[0, 0.01, 0], [0.004, 0.05, 0], [0.012, 0.075, 0.006]], 0.011, { n: 4, tile: 'char', cap: true }); }); socket(g, i ? 'wick' : 'flame', [x + 0.012, Y + 0.025, z], { size }); });
    const L = new Lump(103); for (const [a, l] of [[1.4, 0.2], [1.62, 0.3], [1.84, 0.16]]) L.run([[sin(a) * 0.58, Y + 0.05, cos(a) * 0.58], [sin(a) * 0.65, Y + 0.06, cos(a) * 0.65]], 0.036, 0.05).drip([sin(a) * 0.655, Y + 0.05, cos(a) * 0.655], l, 0.028, 0.04); L.cast(g, { cell: 0.03, tris: 200, look: waxed(-2.2, -1.6, 0.1), T: 0.6 });
  }, { origin: 'top', ground: false, reach: 0.45, deep: 0.45 });
}

const lantern = (make) => make('lamps', 'lampLantern', (g) => { lantern6(g); }, { origin: 'base', reach: 0.22, deep: 0.45 });

const AXLE = [0, 1.12, 0];
function spindle(make) {
  make('lamps', 'lampSpindle', (g) => {
    both((s) => { const x = s * 0.98; g.box([x, 0.07, 0], [0.24, 0.14, 1.24], { ...WOOD, bevel: 0.03 }); both((q) => { sweep(g, curve([[x, 0.14, q * 0.5], [x, 0.36, q * 0.42], [x, 0.7, q * 0.17], [x, 1.02, q * 0.12]], 3), SQUARE(0.12, 0.1), { ...FE, up: [1, 0, 0] }); ring(g, hoop(0.075, 0, 9, 'x').map((p) => add(p, [x, 0.33, q * 0.24])), 0.018, FE); }); g.box([x, 0.42, 0], [0.09, 0.07, 0.72], { ...FE, bevel: 0.015 }); g.at({ p: [x, AXLE[1], 0], r: [0, 0, PI / 2] }, () => g.lathe([[0.08, -0.085], [0.17, -0.08], [0.17, 0.08], [0.08, 0.085]], { n: 12, ...FE, c: 1.2 })); });
    for (const z of [0.42, -0.42]) g.box([0, 0.17, z], [1.96, 0.08, 0.08], { ...FE, bevel: 0.015 });
    // one end has come off the drum and lies on the floor, fraying
    const P = curve([[0.12, 1.16, 0.5], [0.13, 0.8, 0.52], [0.12, 0.45, 0.56], [0.02, 0.12, 0.62], [-0.2, 0.045, 0.66], [-0.5, 0.045, 0.6], [-0.72, 0.045, 0.66]], 4); g.tube(P, 0.036, { n: 6, tile: 'rope', T: 0.6, laps: 1 }); for (const [a, b] of [[-0.86, 0.6], [-0.88, 0.68], [-0.84, 0.75]]) g.tube([P.at(-1), [mix(-0.72, a, 0.5), 0.05, mix(0.66, b, 0.5)], [a, 0.03, b]], (t) => mix(0.018, 0.005, t), { n: 3, tile: 'rope' });
  }, { origin: 'base', reach: 0.6, deep: 0.55 });
  make('lamps', 'lampSpindle', (g) => {
    g.at({ r: [0, 0, PI / 2] }, () => {
      // rows run from right to left: +y here is -x out there
      g.lathe([[0, -1.12], [0.06, -1.11], [0.07, -0.72], [0.38, -0.7], [0.38, 0.7], [0.07, 0.72], [0.06, 1.11], [0, 1.12]], { n: 16, ...WOOD });
      both((s) => { g.lathe([[0.36, s * 0.7 - 0.05], [0.68, s * 0.7 - 0.045], [0.68, s * 0.7 + 0.045], [0.12, s * 0.7 + 0.05]], { n: 24, ...WOOD, T: 1.2 }); g.lathe([[0.6, s * 0.7 - 0.065], [0.72, s * 0.7 - 0.06], [0.72, s * 0.7 + 0.06], [0.6, s * 0.7 + 0.065]], { n: 24, ...FE, c: 1.15 }); times(4, (k) => { const a = (k / 4) * TAU; g.at({ r: [0, a, 0] }, () => g.box([0, s * 0.765, 0.38], [0.09, 0.03, 0.5], { ...FE, bevel: 0.01 })); }); g.lathe(s > 0 ? [[0.22, 0.74], [0.2, 0.8], [0.09, 0.82]] : [[0.09, -0.82], [0.2, -0.8], [0.22, -0.74]], { n: 12, ...FE }); times(8, (k) => { const a = ((k + 0.5) / 8) * TAU; rivet(g, [sin(a) * 0.66, s * 0.765, cos(a) * 0.66], [0, s, 0], 0.03, 'iron'); }); });
    });
    // new rope lies over old black wick
    const coil = (x0, x1, r, w, tile, c = 1) => { const n = Math.round(abs(x1 - x0) / (w * 1.9) * 10); g.tube(times(n + 1, (i) => { const a = (i / 10) * TAU; return [mix(x0, x1, i / n), cos(a) * r, sin(a) * r]; }), w, { n: 5, tile, T: 0.6, laps: 1, cap: true, c }); }; coil(-0.56, 0.1, 0.42, 0.04, 'braid', 1.3); coil(0.02, 0.6, 0.425, 0.04, 'rope'); coil(0.1, 0.56, 0.495, 0.038, 'rope', 1.08);
    // the crank
    g.box([1.12, 0, 0], [0.09, 0.14, 0.14], { ...FE, bevel: 0.02 }); sweep(g, [[1.15, 0.03, 0], [1.17, -0.16, 0.02], [1.2, -0.34, 0.02]], SQUARE(0.06, 0.09), { ...FE, up: [1, 0, 0] }); g.at({ p: [1.2, -0.34, 0.02], r: [0, 0, -PI / 2] }, () => g.lathe([[0.03, 0], [0.045, 0.03], [0.06, 0.12], [0.055, 0.24], [0.03, 0.3], [0, 0.31]], { n: 9, ...WOOD }));
  }, { part: 'spool', at: AXLE, axis: [1, 0, 0], range: [-3.142, 3.142], ground: false, reach: 0.4, deep: 0.5 });
}

function moulds(make) {
  make('lamps', 'lampMoulds', (g) => {
    const L = new Lump(359); both((s) => { for (const z of [0.3, -0.3]) g.box([s * 0.92, 0.36, z], [0.16, 0.72, 0.15], { ...WOOD, bevel: 0.025 }); g.box([s * 0.92, 0.2, 0], [0.09, 0.1, 0.5], { ...WOOD, bevel: 0.015 }); });
    for (const z of [-0.2, 0, 0.2]) g.box([0, 0.24, z], [1.8, 0.045, 0.19], { ...WOOD, bevel: 0.012, c: g.R(0.8, 0.95) }); for (const [z, w] of [[-0.31, 0.27], [-0.03, 0.27], [0.27, 0.31]]) g.box([0.02 * z, 0.78, z], [2.2, 0.1, w - 0.012], { ...WOOD, bevel: 0.022, c: g.R(0.95, 1.12) });
    // two racks of bronze moulds, tapers standing in some of them
    for (const [x, full] of [[-0.68, [1, 1, 1, 1, 0]], [0.62, [0, 1, 0, 1, 1]]]) { for (const y of [0.85, 1.13]) g.box([x, y, -0.27], [0.74, 0.035, 0.24], { ...BR, bevel: 0.01 }); both((s) => { for (const z of [-0.36, -0.18]) g.bar([x + s * 0.35, 0.85, z], [x + s * 0.35, 1.13, z], 0.025, { tile: 'bronze' }); }); full.forEach((on, i) => { const u = x - 0.28 + i * 0.14; g.at({ p: [u, 0.89, -0.24] }, () => g.lathe([[0, 0], [0.026, 0.02], [0.045, 0.24]], { n: 7, ...BR, c: 1.2 })); g.at({ p: [u, 1.148, -0.24] }, () => g.lathe([[0.05, 0], [0.05, 0.012], [0.03, 0.012]], { n: 8, ...BR })); if (on) candle(g, [u, 1.13, -0.24], { r: 0.034, h: [0.16, 0.19, 0.22, 0.17, 0.26][i], n: 6, runs: 0, lean: [0, 0] }); }); }
    // a mould of two leaves lies open in the middle
    g.at({ p: [0.06, 0.84, 0.13], r: [0, 0.28, 0] }, () => { g.box([0, 0.03, 0.04], [0.52, 0.06, 0.26], { ...BR, bevel: 0.012 }); g.at({ p: [0, 0.06, -0.1], r: [-0.5, 0, 0] }, () => { g.box([0, 0.13, -0.02], [0.52, 0.26, 0.045], { ...OLD, bevel: 0.012 }); for (const y of [0.08, 0.18]) g.tube([[-0.21, y, 0.004], [0, y, 0.004], [0.21, y, 0.004]], 0.026, { n: 6, tile: 'soot', cap: true, c: 1.3 }); }); for (const z of [-0.01, 0.09]) g.tube([[-0.22, 0.062, z], [0, 0.062, z], [0.22, 0.062, z]], 0.026, { n: 7, tile: 'wax', cap: true }); for (const x of [-0.16, 0.16]) g.at({ p: [x, 0.06, -0.09], r: [0, 0, PI / 2] }, () => g.lathe([[0.016, -0.04], [0.016, 0.04]], { n: 6, ...FE })); });
    // a bundle tied with wick, and the knife
    for (const [y, z] of [[0.86, 0.2], [0.86, 0.26], [0.86, 0.32], [0.912, 0.23], [0.912, 0.29]]) g.tube([[-0.86, y, z], [-0.62, y, z - 0.02], [-0.4, y, z - 0.04]], 0.028, { n: 6, tile: 'wax', cap: true }); ring(g, hoop(0.085, 0, 9, 'x').map(([x, y, z]) => [-0.62 + x, 0.885 + y * 0.75, 0.24 + z]), 0.012, { n: 4, tile: 'rope' });
    g.at({ p: [0.7, 0.842, 0.18], r: [0, -0.35, 0] }, () => { plate(g, [[-0.2, -0.015], [0.04, -0.026], [0.04, 0.026], [-0.12, 0.028]], -0.004, 0.004, { ...FE, bevel: 0, c: 1.6 }); g.box([0.13, 0, 0], [0.18, 0.04, 0.03], { ...WOOD, bevel: 0.01 }); });
    // pots on the shelf below
    for (const [x, r, h, t] of [[0.2, 0.1, 0.14, BR], [0.5, 0.11, 0.18, FE], [-0.4, 0.15, 0.1, FE]]) g.at({ p: [x, 0.265, 0.06] }, () => { g.lathe([[r * 0.85, 0], [r, h * 0.4], [r, h], [r * 0.85, h], [r * 0.85, h * 0.8]], { n: 12, ...t }); g.lathe([[r * 0.88, h * 0.82], [0, h * 0.84]], { n: 10, tile: 'oldwax' }); }); g.tube([[-0.26, 0.35, 0.08], [-0.1, 0.38, 0.14], [0.02, 0.39, 0.2]], 0.016, { n: 5, ...FE, cap: true });
    L.blob([0.02, 0.835, 0.26], [0.36, 0.024, 0.16], 0.04).blob([0.5, 0.835, 0.12], [0.2, 0.018, 0.12], 0.04).blob([-0.24, 0.835, -0.1], [0.12, 0.018, 0.08], 0.04).blob([0.62, 0.835, -0.08], [0.16, 0.018, 0.07], 0.04); for (const [x, l] of [[-0.14, 0.18], [-0.02, 0.42], [0.08, 0.24], [0.46, 0.3], [0.54, 0.16]]) L.run([[x, 0.83, 0.3], [x, 0.83, 0.42]], 0.034, 0.04).drip([x, 0.82, 0.432], l, 0.03, 0.04); L.cut([0, 0, 0.462], [0, 0, 1]); cast(L, g, { cell: 0.026, tris: 760, look: waxed(0.3, 0.8, 0.1), T: 0.6 });
  }, { origin: 'base', reach: 0.35, deep: 0.55 });
}

function votive(make) {
  make('lamps', 'lampVotive', (g) => {
    const L = new Lump(367), T = [[0.46, 0.5], [0.84, 0.12], [1.22, -0.26]], row = [];
    T.forEach(([y, z], i) => { const y0 = i ? T[i - 1][0] : 0; g.box([0, (y0 + y) / 2, z - 0.02], [2.3, y - y0, 0.44], { tile: 'stone', bevel: 0.02, cuts: 2, skip: '-z' }).box([0, y, z], [2.44, 0.08, 0.5], { tile: 'worn', bevel: 0.025, cuts: 3 }).box([0, y - 0.06, z + 0.21], [2.36, 0.035, 0.05], { ...BR, bevel: 0.01 }); band(g, 'tracery', [0, y - 0.2, z + 0.208], [2.1, 0.24]); });
    g.box([0, 0.06, 0.02], [2.4, 0.12, 1.5], { tile: 'worn', cuts: 4, bevel: 0.03 }).box([0, 0.6, -0.36], [2.32, 1.16, 0.5], { tile: 'stone', cuts: 2, bevel: 0.03 }); both((s) => pedestal(g, [s * 1.1, 0, 0.58], [0.2, 0.46, 0.32]));
    [[-1.0, 0.3, 1, 0.3], [-0.8, 0.18, 1, 0.42], [-0.64, 0.38, 1, 0], [-0.46, 0.3, 1, 0.3], [-0.26, 0.16, 1, 0.34], [0.4, 0.08, 0, 0], [0.58, 0.24, 1, 0.3], [0.74, 0.16, 1, 0.44], [0.9, 0.32, 1, 0], [1.06, 0.15, 1, 0.3]].forEach(([x, h, lit, f]) => row.push([x, 0.5, 0.52 + 0.05 * sin(x * 9), 0.05 + 0.014 * abs(sin(x * 5)), h, lit, 0.2, f]));
    [[-1.02, 0.26, 1, 0.24], [-0.82, 0.14, 1, 0], [-0.5, 0.34, 1, 0.34], [-0.34, 0.2, 1, 0.2], [0.34, 0.22, 1, 0.3], [0.52, 0.36, 1, 0], [0.7, 0.12, 0, 0], [0.98, 0.2, 1, 0.3]].forEach(([x, h, lit, f]) => row.push([x, 0.88, 0.12 + 0.04 * sin(x * 8), 0.058, h, lit, 0.2, f]));
    [[-0.98, 0.2, 1, 0.24], [-0.78, 0.4, 1, 0.3], [-0.6, 0.12, 0, 0], [-0.3, 0.14, 1, 0.34], [0.3, 0.13, 0, 0], [0.48, 0.26, 1, 0.3], [0.68, 0.44, 1, 0.3], [0.88, 0.16, 0, 0.2], [1.04, 0.22, 1, 0.34]].forEach(([x, h, lit, f]) => row.push([x, 1.26, -0.26 + 0.05 * sin(x * 7), 0.06, h, lit, 0.2, f]));
    vigil(g, L, row); L.blob([-0.7, 0.02, 0.8], [0.24, 0.035, 0.08], 0.05).blob([0.74, 0.02, 0.8], [0.28, 0.035, 0.08], 0.05).cut([0, 0, 0], [0, -1, 0]).cut([0, 0, 0.86], [0, 0, 1]); cast(L, g, { cell: 0.036, tris: 2100, look: waxed(0, 1.2, 0.1) });
  }, { origin: 'base', reach: 0.4, deep: 0.5 });
}

function corona(make) {
  make('lamps', 'lampChandelier', (g) => {
    const r = 1.28, y = -1.9, L = new Lump(61); ring(g, hoop(0.1, 0, 10, 'z').map((p) => add(p, [0, -0.11, 0])), 0.026, FE);
    g.lathe([[0.05, -0.36], [0.26, -0.35], [0.27, -0.33], [0.27, -0.24], [0.24, -0.215], [0.08, -0.2], [0.05, -0.17], [0, -0.17]], { n: 16, ...BR }); times(10, (k) => { const a = (k / 10) * TAU; rivet(g, [sin(a) * 0.27, -0.285, cos(a) * 0.27], [sin(a), 0, cos(a)], 0.022, 'handled'); });
    times(4, (i) => { const a = (i / 4) * TAU + PI / 8, d = [sin(a), cos(a)]; chain(g, [[d[0] * 0.2, -0.36, d[1] * 0.2], [d[0] * 0.72, -1.1, d[1] * 0.72], [d[0] * r, y + 0.16, d[1] * r]], { L: 0.18, r: 0.021 }); });
    // a level band, scrolls on its outside, plain within
    const n = 32, wall = (rad, s, key) => { for (let j = 0; j < n; j++) { const [a, b] = [(j / n) * TAU, ((j + 1) / n) * TAU], P = (t, v) => [sin(t) * rad, y + v, cos(t) * rad], m = (a + b) / 2, k = j % 4; g.quad(s > 0 ? [P(a, -0.11), P(b, -0.11), P(b, 0.11), P(a, 0.11)] : [P(b, -0.11), P(a, -0.11), P(a, 0.11), P(b, 0.11)], key === 'frieze' ? g.whole(key, [k / 4, 0, (k + 1) / 4, 1]) : g.patch(key, 0.25, 0.22), { n: [[a], [b], [b], [a]].map(([t]) => [sin(t) * s, 0, cos(t) * s]), c: s > 0 ? 1.15 : 0.8 }); } }; wall(r + 0.035, 1, 'frieze'); wall(r - 0.035, -1, 'bronze'); for (const v of [-0.11, 0.11]) ring(g, hoop(r, y + v, n), 0.045, { n: 5, ...BR });
    times(8, (i) => { const a = (i / 8) * TAU, R = r + 0.2, p = [sin(a) * R, y + 0.1, cos(a) * R], stub = i === 5, h = [0.4, 0.32, 0.46, 0.36, 0.42, 0.12, 0.38, 0.3][i];
      g.at({ p }, () => g.lathe([[0, -0.62], [0.02, -0.5], [0.045, -0.47], [0.025, -0.42], [0.035, -0.26], [0.06, -0.23], [0.035, -0.19], [0.05, -0.1], [0.11, -0.03], [0.17, 0], [0.175, 0.03], [0.14, 0.03], [0, 0.01]], { n: 9, ...BR })); g.tube([[sin(a) * r, y, cos(a) * r], [sin(a) * (R - 0.02), y - 0.02, cos(a) * (R - 0.02)]], 0.04, { n: 5, ...BR }); socket(g, 'cup', add(p, [0, 0.03, 0]));
      candle(g, add(p, [0, 0.02, 0]), { r: 0.088, h, n: 9, lit: stub ? undefined : {}, dead: stub, runs: 2 }); L.blob(add(p, [0, 0.03, 0]), [0.15, 0.04, 0.15], 0.05); for (let j = 0; j < 4; j++) { const b = a + (j - 1.5) * 0.75; L.drip([p[0] + sin(b) * 0.16, p[1] + 0.03, p[2] + cos(b) * 0.16], L.R(0.12, 0.44), 0.027, 0.04); } });
    L.cast(g, { cell: 0.032, tris: 1300, look: waxed(-2.4, -1.8, 0.05), T: 0.7 });
  }, { origin: 'top', ground: false, reach: 0.5, deep: 0.4 });
}

export { halo, press, projector, screen, spindle, gate, bowl, vat, lantern, moulds, corona, lantern6, vigil, hung };
export const LAMPS_F = [bell, votive];
