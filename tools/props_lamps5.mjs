// The Thousand Lamps, batch D: something in every court that belongs to whoever holds it. Two for each; the brief is in concept-art/realms/lamps-and-choir.
import { PI, TAU, abs, add, cos, cross, curve, hypot, max, min, mix, sin, sub, unit } from './propkit.mjs';
import { Lump, RIB, SQUARE, both, candle, chain, ease, fold, hoop, plate, ring, rivet, round, sag, skin, socket, sweep, times, voussoirs, waxed } from './propkit2.mjs';
import { BR, FE } from './props_lamps.mjs';

const WOOD = { tile: 'wood', T: 0.9 }, GREEN = { tile: 'green', T: 0.8 }, SPIN = [-PI, PI].map((v) => +v.toFixed(3));
// a braid along a line: three strands that go over and under one another
function braid(g, P, r, { n = 5, turns = 9, tile = 'braid', step = 1, fat = 0.62 } = {}) {
  const m = P.length; for (let k = 0; k < 3; k++) g.tube(times(Math.floor((m - 1) / step) + 1, (q) => { const i = q * step, D = unit(sub(P[min(m - 1, i + 1)], P[max(0, i - 1)])), X = unit(cross(abs(D[1]) > 0.93 ? [0, 0, 1] : [0, 1, 0], D)), Y = cross(D, X), a = (i / (m - 1)) * turns * TAU + (k * TAU) / 3; return add(add(P[i], X, cos(a) * r), Y, sin(a * 2) * r * 0.5); }), r * fat, { n, tile, T: 0.5, laps: 1, cap: true });
}
// one of Ignace's lanterns, hung by its ring at p. Small, and made to be seen from below
function lamp(g, [x, y, z], s, { lit, turn = 0, tilt = 0, dead = false } = {}) {
  g.at({ p: [x, y, z], r: [0, turn, tilt], s }, () => {
    ring(g, hoop(0.07, 0, 7, 'x').map((p) => add(p, [0, -0.05, 0])), 0.018, { ...FE, n: 3 });
    g.lathe([[0.27, -0.44], [0.29, -0.42], [0.12, -0.2], [0.03, -0.1], [0, -0.09]], { n: 6, ...GREEN }); g.lathe([[0, -0.86], [0.05, -0.82], [0.2, -0.79], [0.22, -0.75], [0.17, -0.72]], { n: 6, ...BR });
    times(6, (k) => { const a = (k / 6) * TAU; if (dead && k === 1) return; g.bar([sin(a) * 0.17, -0.74, cos(a) * 0.17], [sin(a) * 0.23, -0.43, cos(a) * 0.23], 0.028, { tile: 'bronze' }); });
    if (dead) g.lathe([[0.07, -0.73], [0.06, -0.68], [0, -0.68]], { n: 6, tile: 'oldwax' }); else { g.lathe([[0.075, -0.73], [0.07, -0.58], [0.03, -0.585], [0, -0.6]], { n: 6, tile: 'wax' }); g.bar([0, -0.6, 0], [0.012, -0.53, 0], 0.014, { tile: 'char' }); if (lit) socket(g, 'lamp', [0.012, -0.5, 0], lit === true ? {} : lit); }
  });
}

/* ---------- Sister Wick ---------- */
const AXLE = [-0.18, 1.5, -0.06];
function spindle(make) {
  make('lamps', 'lampSpindle', (g) => {
    for (const z of [-0.5, 0.38]) g.box([-0.1, 0.09, z], [2.55, 0.18, 0.24], { ...WOOD, bevel: 0.03 });
    for (const s of [-1, 1]) { const x = AXLE[0] + s * 0.86; g.box([x, 0.24, -0.06], [0.2, 0.14, 1.18], { ...WOOD, bevel: 0.03 }); for (const q of [-1, 1]) sweep(g, [[x, 0.28, -0.06 + q * 0.46], [x, 0.95, -0.06 + q * 0.27], [x, 1.58, -0.06 + q * 0.12]], SQUARE(0.13, 0.12), { ...WOOD, up: [1, 0, 0] }); g.at({ p: [x, AXLE[1], AXLE[2]], r: [0, 0, PI / 2] }, () => g.lathe([[0.11, -0.09], [0.2, -0.08], [0.2, 0.08], [0.11, 0.09]], { n: 12, ...BR })); g.box([x, 1.76, -0.06], [0.15, 0.2, 0.36], { ...WOOD, bevel: 0.03 }); }
    // the braid comes off the back of the spool, over the top, and goes down to an iron eye. There it stops
    const P = curve([[-0.02, 2.08, -0.06], [0.2, 2.08, 0.18], [0.36, 1.86, 0.44], [0.78, 1.36, 0.5], [1.06, 1.05, 0.36], [1.24, 1.02, 0.34]], 6); braid(g, P, 0.062, { turns: 5 });
    g.at({ p: [1.2, 0, 0.35] }, () => { g.lathe([[0.17, 0], [0.17, 0.05], [0.05, 0.1], [0.036, 0.3], [0.036, 0.76], [0.06, 0.8], [0.03, 0.88]], { n: 8, ...FE }); ring(g, hoop(0.13, 0, 12, 'x').map((p) => add(p, [0, 1.0, 0])), 0.032, { n: 5, tile: 'handled', T: 0.5 }); }); g.tube(curve([[1.22, 1.02, 0.34], [1.33, 0.99, 0.34], [1.36, 0.85, 0.35], [1.34, 0.74, 0.36]], 3), (t) => mix(0.075, 0.02, t), { n: 5, tile: 'char', cap: true });
    const L = new Lump(171); L.blob([-1.02, 0.28, 0.35], [0.24, 0.1, 0.15], 0.05).drip([-1.05, 0.24, 0.5], 0.2, 0.05).drip([-0.94, 0.26, 0.5], 0.13, 0.04).blob([1.2, 0.04, 0.4], [0.24, 0.06, 0.19], 0.05).blob([-1.05, 0.02, 0.52], [0.2, 0.04, 0.09], 0.04); L.cut([0, 0, 0], [0, -1, 0]).cast(g, { cell: 0.036, tris: 340, look: waxed(0, 0.4, 0.25), T: 0.7 });
  }, { origin: 'base', reach: 0.6, deep: 0.55 });
  make('lamps', 'lampSpindle', (g) => {
    g.at({ r: [0, 0, PI / 2] }, () => {
      g.lathe([[0, -1.0], [0.07, -0.99], [0.09, -0.93], [0.09, -0.72], [0.34, -0.7], [0.34, 0.7], [0.09, 0.72], [0.09, 0.93], [0.07, 0.99], [0, 1.0]], { n: 12, ...WOOD });
      for (const s of [-1, 1]) { g.lathe([[0.3, s * 0.6 - 0.06], [0.63, s * 0.6 - 0.05], [0.69, s * 0.6 - 0.035], [0.69, s * 0.6 + 0.035], [0.63, s * 0.6 + 0.05], [0.3, s * 0.6 + 0.06]], { n: 22, ...WOOD, T: 1.2 }); ring(g, hoop(0.7, s * 0.6, 22), 0.026, { ...FE }); g.lathe(s > 0 ? [[0.32, 0.66], [0.26, 0.72], [0.1, 0.735]] : [[0.1, -0.735], [0.26, -0.72], [0.32, -0.66]], { n: 12, ...BR }); times(6, (k) => { const a = (k / 6) * TAU; rivet(g, [sin(a) * 0.52, s * 0.655, cos(a) * 0.52], [0, s, 0], 0.05); }); }
    });
    // wound on: eight turns below, seven over them, not laid as neatly as she would like
    for (const [r, N, w] of [[0.4, 8, 0.115], [0.51, 6.4, 0.1]]) { const n = Math.round(N * 12); g.tube(times(n + 1, (i) => { const a = (i / 12) * TAU + PI, x = mix(0.5, -0.5, i / n) + 0.015 * sin(i * 1.7); return [x * (r > 0.5 ? 0.86 : 1), cos(a) * r, sin(a) * r]; }), w * 0.62, { n: 6, tile: 'braid', T: 0.5, laps: 2, cap: true, c: r > 0.5 ? 1.25 : 0.9 }); }
  }, { part: 'spool', at: AXLE, axis: [1, 0, 0], range: SPIN, ground: false, reach: 0.4, deep: 0.5 });
}

function braids(make) {
  make('lamps', 'lampBraids', (g) => {
    both((s) => { for (const z of [-0.46, 0.46]) sweep(g, [[s * 1.76, 0, z], [s * 1.72, 1.6, z * 0.62], [s * 1.7, 3.2, z * 0.34]], SQUARE(0.13, 0.13), { ...WOOD, up: [0, 0, 1], size: (t) => mix(1.15, 0.9, t) }); g.box([s * 1.75, 0.5, 0], [0.09, 0.1, 0.86], { ...WOOD, bevel: 0.02 }).box([s * 1.72, 2.0, 0], [0.08, 0.09, 0.62], { ...WOOD, bevel: 0.02 }); });
    for (const z of [-0.17, 0.17]) g.tube(times(7, (i) => [mix(-1.9, 1.9, i / 6), 3.12 - 0.07 * sin((i / 6) * PI), z]), 0.052, { n: 7, ...WOOD, cap: true }); g.box([0, 0.5, -0.36], [3.5, 0.1, 0.08], { ...WOOD, bevel: 0.02 });
    // Bundles over the two rails. Over the middle they have burned away, and what is not there has the shape of a door
    const gone = (x) => { const u = (x - 0.24) / 0.98; return abs(u) < 1 ? 0.52 + 1.75 * (1 - Math.sqrt(1 - u * u)) : 9; };
    times(13, (i) => { const x = -1.5 + i * 0.25 + g.R(-0.02, 0.02), z = i % 2 ? 0.17 : -0.17, full = 2.05 + 0.3 * sin(i * 2.3), l = min(full, gone(x)), burnt = l < full - 0.05, m = 5;
      ring(g, hoop(0.075, 0, 8, 'x').map((p) => add(p, [x, 3.07, z])), 0.03, { n: 4, tile: 'braid' });
      for (let k = 0; k < m; k++) { const a = (k / m) * TAU + i, r = 0.055, len = l * g.R(burnt ? 0.86 : 0.9, 1.0), dx = cos(a) * r, dz = sin(a) * r, top = [x + dx * 0.4, 3.02, z + dz * 0.4], knot = [x + dx * 0.55, 2.86, z + dz * 0.55], end = [x + dx * 1.5 + 0.02 * sin(k + i), 3.02 - len, z + dz * 1.5];
        g.tube([top, knot, [x + dx, 2.78, z + dz]], 0.015, { n: 4, tile: 'braid' }); const d0 = [x + dx, 2.78, z + dz]; if (end[1] < 2.68) g.tube([d0, [0, 1, 2].map((q) => mix(d0[q], end[q], 0.5)), end], (t) => (t < 0.05 ? 0.02 : mix(0.026, burnt ? 0.03 : 0.04, t)), { n: 5, tile: 'wax', T: 0.9, cap: true, c: mix(0.94, 1.08, k / m) }); if (burnt) g.tube([add(end, [0, 0.02, 0]), add(end, [0.004, -0.06, 0]), add(end, [0.03, -0.1, 0.01])], (t) => mix(0.024, 0.008, t), { n: 4, tile: 'char' }); else if (k % 2) g.tube([end, add(end, [0, -0.05, 0])], (t) => mix(0.03, 0.004, t), { n: 5, tile: 'wax' }); }
      ring(g, hoop(0.05, 0, 7).map((p) => add(p, [x, 2.86, z])), 0.017, { n: 3, tile: 'braid' }); });
    // a trough for what drips, half full
    g.box([0, 0.05, 0.06], [3.1, 0.1, 0.56], { ...BR, bevel: 0.025 }); for (const z of [-0.2, 0.32]) g.box([0, 0.14, z], [3.1, 0.14, 0.05], { ...BR, bevel: 0.015 }); both((s) => g.box([s * 1.53, 0.14, 0.06], [0.05, 0.14, 0.52], { ...BR, bevel: 0.015 }));
    const L = new Lump(173); L.slab([0, 0.12, 0.06], [2.98, 0.08, 0.46], 0.03, 0.04); for (let i = 0; i < 9; i++) { const x = -1.35 + i * 0.33; if (gone(x) > 5) L.stump([x, 0.12, 0.06 + 0.1 * sin(i * 3)], 0.06, 0.1 + 0.08 * L.R(), { crater: 0, k: 0.07 }); } L.run([[-0.9, 0.15, 0.2], [-0.86, 0.22, 0.32], [-0.86, 0.1, 0.37]], 0.05, 0.05).blob([-0.84, 0.01, 0.42], [0.22, 0.04, 0.09], 0.04); L.cut([0, 0.005, 0], [0, -1, 0]).cast(g, { cell: 0.04, tris: 420, tile: 'oldwax', look: waxed(0, 0.25, 0.2), T: 0.9 });
  }, { origin: 'base', reach: 0.6, deep: 0.5 });
}

/* ---------- The Wax Bailiff ---------- */
function press(make) {
  make('lamps', 'lampPress', (g) => {
    g.box([0, 0.15, 0], [3, 0.3, 1.55], { tile: 'worn', cuts: 3, bevel: 0.05 }).box([0, 0.42, 0], [2.7, 0.26, 1.34], { tile: 'stone', cuts: 4, bevel: 0.04 });
    // the bed: a round basin of iron with the last judgement still pressed into it
    g.at({ s: [0.82, 1, 0.82] }, () => { g.lathe([[0.86, 0.54], [0.9, 0.58], [0.9, 0.78], [0.94, 0.82], [0.94, 0.9], [0.88, 0.93], [0.82, 0.9], [0.8, 0.8]], { n: 22, ...FE, T: 1.1 }); g.lathe([[0.905, 0.64], [0.93, 0.66], [0.93, 0.7], [0.905, 0.72]], { n: 22, ...BR });
    const L = new Lump(179); L.put((x, y, z) => max(hypot(x, z) - 0.83, abs(y - 0.82) - 0.09 - 0.01 * sin(x * 8) * cos(z * 7)), [-0.84, 0.7, -0.84], [0.84, 0.96, 0.84], 0.04).put((x, y, z) => max(hypot(x, z) - 0.55, 0.85 - y), [-0.56, 0.84, -0.56], [0.56, 1.2, 0.56], 0.025, true); L.run(times(13, (i) => { const a = (i / 12) * TAU; return [sin(a) * 0.62, 0.92, cos(a) * 0.62]; }), (t) => 0.045 + 0.018 * sin(t * 40), 0.05);
    for (const [a, l] of [[0.25, 0.4], [0.02, 0.3], [-0.3, 0.46], [0.55, 0.24], [-0.9, 0.36]]) L.run([[sin(a) * 0.72, 0.92, cos(a) * 0.72], [sin(a) * 0.9, 0.95, cos(a) * 0.9]], 0.06, 0.06).drip([sin(a) * 0.96, 0.92, cos(a) * 0.96], min(l, 0.36), 0.052, 0.05); L.cast(g, { cell: 0.045, tris: 1500, look: waxed(0.5, 1, 0.1), T: 1 });
    const seal = times(18, (k) => { const a = (k / 18) * TAU; return g.v([sin(a) * 0.5, 0.862, cos(a) * 0.5], [0, 1, 0], g.uv('seal', 0.5 + sin(a) * 0.47, 0.5 + cos(a) * 0.47), { c: 0.92 }); }), o = g.v([0, 0.862, 0], [0, 1, 0], g.uv('seal', 0.5, 0.5), { c: 0.9 }); seal.forEach((v, i) => g.tri(o, v, seal[(i + 1) % 18])); });
    // shoulders like his: thick piers with pauldrons of plate over them, wax on those
    both((s) => {
      times(4, (i) => g.box([s * 1.16, 0.55 + (i + 0.5) * 0.56, 0], [0.5 + (i % 2) * 0.05, 0.545, 0.78 - (i % 2) * 0.05], { tile: i % 2 ? 'stone' : 'worn', bevel: 0.05 })); g.box([s * 1.16, 0.62, 0], [0.62, 0.12, 0.92], { ...BR, bevel: 0.04 }); g.tube([[s * 0.92, 0.7, 0.44], [s * 0.92, 2.8, 0.44]], 0.05, { n: 7, ...FE });
      for (let k = 0; k < 3; k++) skin(g, 5, 10, (i, j) => { const t = i / 4, a = mix(-0.25, PI + 0.25, j / 9), r = 0.6 - k * 0.09 + 0.05 * t, u = s * (0.62 + (t - 0.2) * 0.32 + (2 - k) * 0.16); return [s * 0.3 + u, 2.72 + k * 0.16 + sin(a) * r * 0.62 - t * 0.12, cos(a) * r * 1.02]; }, { ...(k === 1 ? { tile: 'iron' } : { tile: 'bronze' }), T: 0.9, out: (p) => [s * 0.4, p[1] - 2.55, p[2]] });
      g.box([s * 1.18, 2.8, 0], [0.5, 0.36, 0.72], { ...FE, bevel: 0.05 });
    });
    // the beam and the nut in it
    g.box([0, 3.28, 0], [2.5, 0.4, 0.7], { ...FE, T: 1.1, bevel: 0.07 }).box([0, 3.06, 0], [2.2, 0.09, 0.8], { ...BR, bevel: 0.03 }).box([0, 3.5, 0], [2.3, 0.08, 0.78], { ...BR, bevel: 0.03 }); both((s) => { for (const x of [0.62, 0.95]) for (const z of [1, -1]) rivet(g, [s * x, 3.28, z * 0.35], [0, 0, z], 0.07); });
    g.lathe([[0.19, 2.92], [0.34, 2.95], [0.34, 3.02], [0.28, 3.06], [0.28, 3.56], [0.36, 3.6], [0.36, 3.68], [0.19, 3.71]], { n: 10, ...BR });
    const M = new Lump(181); both((s) => { M.slab([s * 1.12, 3.4, 0.06], [0.66, 0.16, 0.6], 0.07, 0.1).run([[s * 0.85, 3.42, 0.38], [s * 1.2, 3.38, 0.44], [s * 1.42, 3.28, 0.32]], 0.09, 0.1); for (let i = 0; i < 6; i++) M.drip([s * (0.82 + i * 0.12), 3.36, 0.46 + 0.05 * sin(i)], [0.3, 0.62, 0.44, 0.85, 0.55, 0.36][(i + (s > 0 ? 2 : 0)) % 6], [0.05, 0.075, 0.06, 0.08, 0.065, 0.05][i], 0.08); }); M.cut([0, 0, 0.7], [0, 0, 1]).cut([1.5, 0, 0], [1, 0, 0]).cut([-1.5, 0, 0], [-1, 0, 0]).cast(g, { cell: 0.05, tris: 1300, look: waxed(2.4, 3.5, 0.12), T: 1 });
    for (const [x, z, h, r] of [[-1.24, 0.08, 0.42, 0.085], [-1.0, 0.2, 0.26, 0.07], [-1.32, -0.12, 0.2, 0.06], [1.06, 0.12, 0.34, 0.08], [1.28, 0.02, 0.5, 0.09], [1.3, 0.24, 0.16, 0.06]]) candle(g, [x, 3.44, z], { r, h, n: 8, lit: abs(x) > 1.2 && abs(z) < 0.1 && {}, runs: 2 });
  }, { origin: 'base', reach: 0.8, deep: 0.55 });
  make('lamps', 'lampPress', (g) => {
    // the seal at the foot of the screw: its face looks down
    g.at({ s: [0.84, 1, 0.84] }, () => { g.lathe([[0.5, -0.02], [0.54, 0.02], [0.54, 0.14], [0.6, 0.18], [0.6, 0.27], [0.5, 0.33], [0.3, 0.38], [0.2, 0.5], [0.24, 0.56], [0.24, 0.62], [0.13, 0.66]], { n: 18, ...BR }); g.lathe([[0.605, 0.2], [0.62, 0.22], [0.605, 0.25]], { n: 18, tile: 'handled', T: 0.6 });
    const id = times(18, (k) => { const a = (k / 18) * TAU; return g.v([sin(a) * 0.5, -0.02, cos(a) * 0.5], [0, -1, 0], g.uv('seal', 0.5 + sin(a) * 0.47, 0.5 + cos(a) * 0.47), { c: [0.62, 0.5, 0.36] }); }), o = g.v([0, -0.02, 0], [0, -1, 0], g.uv('seal', 0.5, 0.5), { c: [0.62, 0.5, 0.36] }); id.forEach((v, i) => g.tri(o, v, id[(i + 1) % 18])); });
    g.lathe([[0.12, 0.6], [0.12, 2.95]], { n: 10, ...FE }); g.tube(times(121, (i) => { const a = (i / 8) * TAU; return [sin(a) * 0.13, 0.68 + (i / 120) * 2.13, cos(a) * 0.13]; }), 0.036, { n: 3, tile: 'iron', c: 1.2 });
    // the bar it is turned by
    g.lathe([[0.14, 2.81], [0.2, 2.84], [0.2, 3.01], [0.12, 3.06], [0.05, 3.09], [0, 3.095]], { n: 9, ...BR }); g.at({ r: [0, 0.35, 0] }, () => { g.tube([[-0.86, 2.93, 0], [0, 2.93, 0], [0.86, 2.93, 0]], 0.045, { n: 7, ...FE, cap: true }); both((s) => g.at({ p: [s * 0.84, 2.93, 0] }, () => g.lathe([[0, -0.09], [0.08, -0.05], [0.09, 0.02], [0.05, 0.08], [0, 0.09]], { n: 8, tile: 'handled', T: 0.5 }))); });
  }, { part: 'stamp', at: [0, 1.4, 0], axis: [0, 1, 0], slide: true, range: [-0.52, 0.45], ground: false, reach: 0.4, deep: 0.45 });
}

// a plate of armour as wax remembers it: hollow, thick at the edge. at(u, v) on its outside; n: which way is out
function lame(g, at, out, thick, { rows = 7, cols = 10, tile = 'wax', c = 1.05 } = {}) {
  const O = (i, j) => at(i / (rows - 1), j / (cols - 1)), In = (i, j) => { const p = O(i, j), n = unit(out(p)); return add(p, n, -thick); };
  skin(g, rows, cols, O, { tile, T: 0.9, out, c }); skin(g, rows, cols, In, { tile, T: 0.9, out: (p) => out(p).map((v) => -v), c: [0.98, 0.86, 0.7] });
  const E = [...times(cols, (j) => [0, j]), ...times(rows - 1, (i) => [i + 1, cols - 1]), ...times(cols - 1, (j) => [rows - 1, cols - 2 - j]), ...times(rows - 2, (i) => [rows - 2 - i, 0])], mid = [0, 1, 2].map((k) => E.reduce((s, [i, j]) => s + O(i, j)[k], 0) / E.length); skin(g, 2, E.length + 1, (i, j) => { const [a, b] = E[j % E.length]; return i ? In(a, b) : O(a, b); }, { tile, T: 0.7, out: (p) => sub(p, mid), c: 1.2 });
}
function casting(make) {
  make('lamps', 'lampCasting', (g) => {
    // The trough it is cast in: an iron-bound box of stone, broken at one corner
    g.box([0, 0.06, 0.02], [2.5, 0.12, 1.28], { tile: 'worn', cuts: 3, bevel: 0.035 }); g.box([-0.32, 0.27, 0.6], [1.72, 0.32, 0.14], { tile: 'stone', bevel: 0.035 }).box([0, 0.27, -0.55], [2.36, 0.32, 0.14], { tile: 'stone', cuts: 2, bevel: 0.035 }).box([-1.12, 0.27, 0.02], [0.14, 0.32, 1.02], { tile: 'stone', bevel: 0.035 }).box([1.12, 0.27, -0.16], [0.14, 0.32, 0.66], { tile: 'stone', bevel: 0.035 });
    for (const x of [-0.8, 0.1]) { g.box([x, 0.28, 0.67], [0.11, 0.36, 0.03], { ...FE, bevel: 0.008 }).box([x, 0.44, 0.6], [0.11, 0.03, 0.18], { ...FE, bevel: 0.008 }); rivet(g, [x, 0.28, 0.685], [0, 0, 1], 0.035, 'iron'); }
    g.at({ p: [0.86, 0.16, 0.62], r: [0.1, 0.5, 0.16] }, () => g.box([0, 0, 0], [0.42, 0.26, 0.13], { tile: 'stone', bevel: 0.035 })); g.at({ p: [1.12, 0.17, 0.42], r: [0.3, 1.1, 0] }, () => g.box([0, 0, 0], [0.2, 0.13, 0.13], { tile: 'worn', bevel: 0.03 }));
    // its other half, lifted off and leant on the back: the hollow of a shoulder in it
    g.at({ p: [-0.74, 0.62, -0.34], r: [-0.3, 0.08, 0.05] }, () => { g.box([0, 0, -0.1], [0.96, 0.62, 0.1], { tile: 'stone', bevel: 0.03 }); both((s) => g.box([s * 0.42, 0, 0.0], [0.13, 0.62, 0.13], { tile: 'worn', bevel: 0.03 })); both((s) => g.box([0, s * 0.27, 0.0], [0.72, 0.09, 0.13], { tile: 'worn', bevel: 0.03 })); skin(g, 6, 11, (i, j) => { const r = i / 5, a = (j / 10) * TAU; return [cos(a) * r * 0.36, sin(a) * r * 0.225, 0.045 - 0.085 * Math.sqrt(1 - r * r)]; }, { tile: 'soot', T: 0.8, out: () => [0, 0, 1], c: (i) => mix(0.75, 1.2, i / 5) }); });
    // the pauldron, half out: three plates of it, their hollow side to whoever looks
    g.at({ p: [0.38, 0.36, 0.02], r: [-0.62, -0.3, 0.26], s: 0.84 }, () => { const out = (p) => [p[0] * 0.8, p[1] * 0.8, p[2] - 0.35]; for (const [k, r, y0, y1] of [[0, 0.62, 0.05, 1.02], [1, 0.69, -0.42, 0.2], [2, 0.74, -0.78, -0.26]]) lame(g, (u, v) => { const b = mix(y0, y1, u) * 0.95, a = mix(-0.12, PI + 0.12, v), q = r * cos(b * 0.9) * (1 + 0.03 * k); return [-cos(a) * q, sin(b) * r * 0.86 + 0.02, 0.36 - sin(a) * q * 0.86]; }, (p) => out(p), 0.055, { rows: k ? 4 : 7, cols: 12 }); });
    const L = new Lump(191); L.slab([0, 0.23, 0.02], [2.12, 0.14, 1.0], 0.05, 0.05).blob([0.35, 0.26, 0.05], [0.62, 0.14, 0.42], 0.1).blob([0.9, 0.17, 0.5], [0.24, 0.13, 0.2], 0.08).blob([0.98, 0.1, 0.62], [0.24, 0.05, 0.07], 0.05).run([[-0.5, 0.3, 0.4], [-0.48, 0.45, 0.6]], 0.07, 0.06).drip([-0.48, 0.42, 0.69], 0.34, 0.05, 0.05).drip([-0.38, 0.42, 0.68], 0.2, 0.042, 0.05).drip([-0.6, 0.42, 0.68], 0.16, 0.04, 0.05); L.cut([0, 0.1, 0], [0, -1, 0]).cut([0, 0, 0.69], [0, 0, 1]).cast(g, { cell: 0.04, tris: 900, look: waxed(0.1, 0.5, 0.18), T: 0.9 });
  }, { origin: 'base', reach: 0.45, deep: 0.5 });
}

/* ---------- The Snuffer ---------- */
function hood(make) {
  make('lamps', 'lampHood', (g) => {
    both((s) => { g.box([s * 1.42, 0.12, 0], [0.56, 0.24, 1.5], { tile: 'worn', bevel: 0.045 }); for (const z of [-1, 1]) sweep(g, [[s * 1.44, 0.2, z * 0.56], [s * 1.4, 1.9, z * 0.33], [s * 1.36, 3.7, z * 0.13]], RIB(0.17, 0.2, 0.35), { ...FE, T: 1, up: [1, 0, 0] }); for (const [y, w] of [[0.95, 0.94], [2.15, 0.62]]) g.box([s * 1.4, y, 0], [0.1, 0.11, w], { ...BR, bevel: 0.025 }); sweep(g, curve([[s * 1.34, 2.75, 0], [s * 1.0, 3.2, 0], [s * 0.62, 3.62, 0]], 4), RIB(0.11, 0.13, 0.35), { ...FE }); });
    g.box([0, 3.74, 0], [3.3, 0.22, 0.34], { ...FE, T: 1.1, bevel: 0.05 }); for (const z of [1, -1]) for (const x of [-1.2, -0.6, 0.6, 1.2]) rivet(g, [x, 3.74, z * 0.17], [0, 0, z], 0.05); both((s) => g.at({ p: [s * 1.36, 3.86, 0] }, () => g.lathe([[0.13, -0.02], [0.13, 0.03], [0.04, 0.12], [0, 0.14]], { n: 8, ...BR })));
    // a block with a wheel in it. The chain hangs still, and the hood slides on it
    both((z) => g.box([0, 3.5, z * 0.09], [0.28, 0.42, 0.045], { ...BR, bevel: 0.018 })); g.at({ p: [0, 3.5, 0], r: [PI / 2, 0, 0] }, () => g.lathe([[0.03, -0.16], [0.045, -0.16], [0.045, -0.05], [0.16, -0.05], [0.12, 0], [0.16, 0.05], [0.045, 0.05], [0.045, 0.16], [0, 0.16]], { n: 12, ...FE })); chain(g, [[0, 3.36, 0], [0, 2.5, 0], [0, 1.72, 0]], { L: 0.23, r: 0.032, n: 4 });
    // under it a stand burnt black, and what is left of a very large candle
    g.lathe([[0.62, 0], [0.62, 0.08], [0.5, 0.14], [0.46, 0.26], [0.54, 0.31], [0.54, 0.36], [0.4, 0.38], [0, 0.37]], { n: 16, tile: 'soot', T: 1.2, c: 1.25 }); const L = new Lump(193); L.stump([0, 0.36, 0], 0.25, 0.2, { crater: 0.6 }).blob([0.05, 0.37, 0.05], [0.4, 0.05, 0.36], 0.06).drip([0.2, 0.4, 0.47], 0.3, 0.05).drip([-0.12, 0.4, 0.5], 0.24, 0.045).drip([0.05, 0.4, 0.5], 0.36, 0.05); L.cast(g, { cell: 0.036, tris: 480, tile: 'oldwax', look: waxed(0, 0.6, 0.35), T: 0.8 }); g.tube(curve([[0, 0.44, 0], [0, 0.58, 0], [0.06, 0.66, 0.01], [0.13, 0.63, 0.02]], 3), (t) => mix(0.034, 0.018, t), { n: 5, tile: 'char', cap: true }); g.box([0, 0.05, 0], [2.4, 0.1, 0.2], { ...FE, bevel: 0.02 });
  }, { origin: 'base', reach: 0.8, deep: 0.55 });
  make('lamps', 'lampHood', (g) => {
    // the cone: plates lapped and riveted, a dented lip, black inside
    const R = (y) => mix(0.17, 0.72, ((-y) / 1.28) ** 1.12), n = 18, w = (a, y) => 1 + 0.02 * sin(a * 3 + y * 4), at = (k, y, a) => [sin(a) * R(y) * k * w(a, y), y, cos(a) * R(y) * k * w(a, y)], Y = [0, -0.3, -0.62, -0.95, -1.28];
    for (let q = 0; q < 4; q++) skin(g, 3, n + 1, (i, j) => at(1 + 0.05 * (i / 2), mix(Y[q], Y[q + 1] - 0.04, i / 2), (j / n) * TAU), { ...FE, T: 1.1, out: (p) => [p[0], 0.25, p[2]], c: q % 2 ? 1.12 : 0.95 });
    skin(g, 5, n + 1, (i, j) => at(0.93, mix(-0.12, -1.3, i / 4), (j / n) * TAU), { tile: 'char', T: 1.1, out: (p) => [-p[0], -0.2, -p[2]], c: (i) => mix(0.5, 1.15, i / 4) });
    skin(g, 4, n + 1, (i, j) => { const a = (j / n) * TAU, [k, y] = [[0.93, -1.3], [1.0, -1.36], [1.1, -1.34], [1.06, -1.25]][i], s = R(-1.28) * k * w(a, -1.28); return [sin(a) * s, y + 0.018 * sin(a * 5), cos(a) * s]; }, { ...BR, out: (p, i) => [p[0] * (i - 1), i < 2 ? -1 : 0.3, p[2] * (i - 1)] });
    for (const y of [-0.31, -0.64, -0.97]) for (let k = 0; k < 9; k++) { const a = ((k + 0.5) / 9) * TAU, p = at(1.05, y + 0.02, a); rivet(g, p, [sin(a), 0.3, cos(a)], 0.024, 'bronze'); }
    // a collar the chain runs through, spikes round it like a small crown
    g.lathe([[0.17, -0.04], [0.22, -0.01], [0.22, 0.05], [0.16, 0.09], [0.13, 0.2], [0.17, 0.24], [0.17, 0.28], [0.09, 0.3], [0.09, 0.1]], { n: 10, ...BR }); times(6, (k) => { const a = (k / 6) * TAU; g.tube([[sin(a) * 0.19, 0.03, cos(a) * 0.19], [sin(a) * 0.29, 0.1, cos(a) * 0.29], [sin(a) * 0.31, 0.24, cos(a) * 0.31]], (t) => mix(0.026, 0.004, t), { n: 4, ...FE }); });
  }, { part: 'hood', at: [0, 2.92, 0], axis: [0, 1, 0], slide: true, range: [-1.05, 0.22], ground: false, reach: 0.6, deep: 0.5 });
}

function cradle(make) {
  make('lamps', 'lampCradle', (g) => {
    g.lathe([[0.42, 0], [0.42, 0.06], [0.36, 0.1], [0.2, 0.13], [0.14, 0.2], [0.17, 0.26], [0.1, 0.32], [0, 0.32]], { n: 14, ...BR, square: 0.12 });
    // two hands. They come up from one stem, and do not quite touch
    for (const s of [-1, 1]) { const L = new Lump(197 + s); L.run([[s * 0.06, 0.2, -0.04], [s * 0.2, 0.3, -0.03], [s * 0.29, 0.42, 0]], (t) => mix(0.085, 0.09, t), 0.06).blob([s * 0.3, 0.48, 0.0], [0.075, 0.15, 0.19], 0.07); // wrist and palm
      for (const [z, h, r, b] of [[-0.155, 0.27, 0.034, 0.15], [-0.055, 0.36, 0.038, 0.17], [0.05, 0.37, 0.038, 0.17], [0.15, 0.3, 0.034, 0.14]]) { const p = [[s * 0.32, 0.54, z * 0.95], [s * 0.35, 0.56 + h * 0.4, z * 1.08], [s * 0.3, 0.56 + h * 0.75, z * 1.1], [s * (0.3 - b * 0.75), 0.56 + h, z * 0.95]]; L.run(curve(p, 3), (t) => r * mix(1.12, 0.78, t), 0.022); for (const k of [1, 2]) L.blob(p[k], r * 1.14, 0.02); }
      L.run(curve([[s * 0.28, 0.42, 0.13], [s * 0.24, 0.5, 0.27], [s * 0.14, 0.6, 0.31], [s * 0.07, 0.67, 0.28]], 3), (t) => 0.043 * mix(1.15, 0.8, t), 0.035);
      L.cast(g, { cell: 0.02, tris: 1050, tile: 'bronze', T: 0.5, look: (p, n) => { const k = 0.88 + 0.3 * max(0, n[1]); return [k * 1.02, k, k * 0.98]; } }); g.at({ p: [s * 0.13, 0.25, -0.035], r: [0, 0, -s * 0.95] }, () => g.lathe([[0.1, -0.03], [0.115, -0.015], [0.115, 0.015], [0.1, 0.03]], { n: 10, tile: 'handled', T: 0.4 })); }
    // the cup between them, no bigger than an egg
    g.lathe([[0, 0.38], [0.05, 0.385], [0.1, 0.43], [0.125, 0.5], [0.12, 0.55], [0.105, 0.55], [0.1, 0.5], [0, 0.49]], { n: 11, tile: 'wax', T: 0.5, c: 1.15 }); g.lathe([[0.05, 0.3], [0.04, 0.39]], { n: 7, ...BR });
    candle(g, [0, 0.48, 0], { r: 0.055, h: 0.1, n: 7, runs: 0, lit: { carried: true, unlit: true } });
  }, { origin: 'base', reach: 0.25, deep: 0.5 });
}

/* ---------- The Uncounted Soul ---------- */
const TRUN = [0, 1.38, 0];
function projector(make) {
  make('lamps', 'lampProjector', (g) => {
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + PI, q = (r, y) => [sin(a) * r, y, cos(a) * r]; g.tube(curve([q(0.7, 0.045), q(0.56, 0.06), q(0.28, 0.24), q(0.07, 0.42)], 3), (t) => mix(0.05, 0.065, t), { n: 7, ...BR, cap: true }); g.at({ p: q(0.69, 0.05) }, () => g.lathe([[0.075, -0.05], [0.08, 0], [0.04, 0.05], [0, 0.055]], { n: 7, ...FE })); }
    g.lathe([[0.1, 0.36], [0.12, 0.44], [0.065, 0.5], [0.065, 0.68], [0.11, 0.72], [0.11, 0.78], [0.05, 0.82]], { n: 9, ...BR });
    // the yoke: one side mended with a strap
    sweep(g, times(15, (i) => { const a = mix(-PI, 0, i / 14); return [cos(a) * 0.615, 1.38 + sin(a) * 0.6, 0]; }), SQUARE(0.075, 0.15), { ...FE, up: [0, 0, 1] }); both((s) => { g.at({ p: [s * 0.61, TRUN[1], 0], r: [0, 0, PI / 2] }, () => g.lathe([[0, -0.075], [0.1, -0.07], [0.12, -0.03], [0.12, 0.03], [0.1, 0.07], [0, 0.075]], { n: 10, tile: 'handled', T: 0.5 })); }); g.at({ p: [0.5, 1.05, 0], r: [0, 0, -0.95] }, () => g.box([0, 0, 0], [0.13, 0.2, 0.18], { ...BR, bevel: 0.02 }));
  }, { origin: 'base', reach: 0.5, deep: 0.55 });
  make('lamps', 'lampProjector', (g) => {
    // a drum on its side, dented; its light looks out along +z
    g.at({ r: [PI / 2, 0, 0] }, () => { g.lathe([[0, -0.52], [0.2, -0.52], [0.3, -0.47], [0.4, -0.38], [0.42, -0.34], [0.42, -0.34], [0.44, -0.32], [0.44, -0.27], [0.41, -0.25], [0.42, 0.18], [0.42, 0.18], [0.5, 0.24], [0.53, 0.3], [0.53, 0.38], [0.53, 0.38], [0.47, 0.39], [0.44, 0.34]], { n: 18, ...BR }); g.lathe([[0.425, -0.08], [0.445, -0.06], [0.445, 0.0], [0.425, 0.02]], { n: 18, ...FE }); g.lathe([[0.05, -0.66], [0.09, -0.62], [0.09, -0.58], [0.05, -0.52]], { n: 8, tile: 'handled', T: 0.4 }); });
    // one huge lens, thick in the middle
    skin(g, 6, 19, (i, j) => { const r = (1 - i / 5) * 0.455, a = (j / 18) * TAU; return [sin(a) * r, cos(a) * r, 0.34 + 0.13 * (1 - (r / 0.455) ** 2)]; }, { uv: (i, j) => { const r = (1 - i / 5) * 0.48, a = (j / 18) * TAU; return g.uv('lens', 0.5 + sin(a) * r, 0.5 - cos(a) * r); }, out: (p) => [p[0], p[1], 0.5], c: (i) => mix(0.95, 1.27, i / 5) }); socket(g, 'lens', [0, 0, 0.47], { axis: [0, 0, 1], radius: 0.45 });
    // shutters: two blades above, two below, on pins; one hangs loose
    for (const [y, a, x, rz] of [[0.47, -0.75, 0, 0], [-0.47, 0.8, 0, 0], [0.0, 0, -0.5, 0], [0.0, 0, 0.5, 0.35]]) x ? g.at({ p: [x, y, 0.36], r: [0, x < 0 ? -0.95 : 0.7, rz] }, () => plate(g, [[0, -0.24], [x < 0 ? -0.26 : 0.26, -0.17], [x < 0 ? -0.26 : 0.26, 0.17], [0, 0.24]], -0.012, 0.012, { ...FE, bevel: 0.006 })) : g.at({ p: [0, y, 0.36], r: [a, 0, 0] }, () => plate(g, y > 0 ? [[-0.27, 0], [0.27, 0], [0.19, 0.27], [-0.19, 0.27]] : [[-0.27, 0], [-0.19, -0.27], [0.19, -0.27], [0.27, 0]], -0.012, 0.012, { ...FE, bevel: 0.006 }));
    // a crooked chimney with a cap, soot down its back, and somewhere to hold it by
    g.at({ p: [0, 0.4, -0.12], r: [0.05, 0, -0.08] }, () => { g.lathe([[0.14, -0.03], [0.14, 0.1], [0.11, 0.13], [0.11, 0.22]], { n: 9, ...FE }); times(4, (k) => { const a = (k / 4) * TAU + 0.4; g.bar([sin(a) * 0.1, 0.2, cos(a) * 0.1], [sin(a) * 0.1, 0.28, cos(a) * 0.1], 0.025, { tile: 'iron' }); }); g.lathe([[0.19, 0.26], [0.2, 0.275], [0.08, 0.35], [0, 0.37]], { n: 9, tile: 'soot', T: 0.6, c: 1.4 }); }); both((s) => g.at({ p: [s * 0.46, 0, 0], r: [0, 0, PI / 2] }, () => g.lathe([[0.06, -0.09], [0.06, 0.09]], { n: 8, ...FE })));
  }, { part: 'head', at: TRUN, axis: [1, 0, 0], range: [-0.45, 0.45], ground: false, reach: 0.4, deep: 0.5 });
}

function screen(make) {
  make('lamps', 'lampScreen', (g) => {
    const post = (s) => curve(s < 0 ? [[-1.86, 0, 0.02], [-1.74, 0.8, -0.03], [-1.86, 1.7, 0.02], [-1.72, 2.5, 0.0], [-1.8, 3.13, 0.04]] : [[1.78, 0, 0], [1.88, 0.7, 0.03], [1.74, 1.5, -0.02], [1.86, 2.3, 0.02], [1.74, 3.02, 0]], 4), at = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const t = (y - P[i - 1][1]) / (P[i][1] - P[i - 1][1]); return P[i].map((v, k) => mix(P[i - 1][k], v, t)); }, A = post(-1), B = post(1);
    for (const [P, s] of [[A, -1], [B, 1]]) { g.tube(P, (t) => mix(0.085, 0.055, t) * (1 + 0.07 * sin(t * 23)), { n: 7, ...WOOD, cap: true }); g.box([P[0][0], 0.07, 0], [0.26, 0.14, 0.8], { ...WOOD, bevel: 0.03 }); for (const z of [-1, 1]) g.tube([[P[0][0], 0.13, z * 0.32], [at(P, 0.6)[0], 0.62, z * 0.05]], 0.032, { n: 5, ...WOOD }); g.tube([[P.at(-1)[0] - s * 0.02, 2.84, 0], [P.at(-1)[0] + s * 0.12, 2.98, 0.02], [P.at(-1)[0] + s * 0.17, 3.1, 0.02]], (t) => mix(0.04, 0.012, t), { n: 5, ...WOOD }); }
    // The skin: drawn out to its lacing in shallow scallops, flat and clean where the shadows are to stand
    const N = 24, M = 14, edge = (u, v) => { const l = at(A, mix(0.48, 2.86, v)), r = at(B, mix(0.42, 2.78, v)), sc = (t, n) => abs(sin(t * n * PI)), x0 = l[0] + 0.17 + 0.075 * sc(v, 6), x1 = r[0] - 0.17 - 0.075 * sc(v, 6), y0 = 0.46 + 0.08 * sc(u, 9) + 0.03 * sin(u * 7), y1 = 2.86 - 0.1 * sc(u, 9) - 0.07 * sin(u * PI); return [mix(x0, x1, u), mix(y0, y1, v)]; }, P = (z) => (i, j) => { const u = j / N, v = i / M, [x, y] = edge(u, v), far = max(abs(u - 0.5), abs(v - 0.5)) * 2; return [x, y, z + 0.035 * ease(0.72, 1, far) * sin(u * 31 + v * 17)]; };
    for (const [z, s] of [[0.012, 1], [-0.012, -1]]) skin(g, M + 1, N + 1, P(z), { uv: (i, j) => g.uv('skin', j / N, 1 - i / M), out: () => [0, 0, s], c: s > 0 ? 1.1 : 0.95 });
    const rim = [...times(N, (j) => [0, j]), ...times(M, (i) => [i, N]), ...times(N, (j) => [M, N - j]), ...times(M, (i) => [M - i, 0])].map(([i, j]) => P(0)(i, j)); ring(g, rim.filter((_, i) => i % 2 === 0), 0.017, { n: 4, tile: 'oldwax' });
    // laced to the posts, and to a cord above and below; one lace has gone
    times(7, (k) => { const v = k / 6; for (const [Q, j, q] of [[A, 0, 0], [B, N, 1]]) { if (q && k === 4) continue; const e = P(0)(Math.round(v * M), j), p = at(Q, mix(q ? 0.42 : 0.48, q ? 2.78 : 2.86, v) + (k % 2 ? 0.09 : -0.05)); g.tube([e, p.map((w, i) => mix(e[i], w, 0.5)), add(p, [0, 0, 0.07])], 0.012, { n: 3, tile: 'braid' }); ring(g, hoop(0.09, 0, 8).map((o) => add(o, p)), 0.014, { n: 3, tile: 'braid' }); } });
    for (const top of [1, 0]) { const a = at(A, top ? 2.98 : 0.3), b = at(B, top ? 2.9 : 0.3); g.tube(sag(a, b, top ? 0.05 : -0.03, 8), top ? 0.032 : 0.024, { n: 5, tile: top ? 'wood' : 'braid', T: 0.8 }); times(8, (k) => { const u = (k + 1) / 9, e = P(0)(top ? M : 0, Math.round(u * N)), t = (e[0] - a[0]) / (b[0] - a[0]); g.tube([e, [e[0] + 0.02, mix(a[1], b[1], t) + (top ? -0.05 : 0.03) * 4 * t * (1 - t), 0]], 0.01, { n: 3, tile: 'braid' }); }); }
    const L = new Lump(199); for (const [x, y, l] of [[-1.42, 2.8, 0.5], [-1.3, 2.82, 0.3], [1.42, 2.74, 0.36]]) L.drip([x, y, 0.03], l, 0.035); L.blob([-1.86, 0.13, 0.12], [0.19, 0.08, 0.22], 0.05).blob([1.78, 0.13, -0.1], [0.17, 0.07, 0.2], 0.05).cut([0, 0.0, 0], [0, -1, 0]).cast(g, { cell: 0.034, tris: 300, look: waxed(0, 0.4, 0.2), T: 0.7 });
  }, { origin: 'base', reach: 0.4, deep: 0.45 });
}

/* ---------- Ignace ---------- */
function halo(make) {
  make('lamps', 'lampHalo', (g) => {
    const O = [0, 2.92], q = (r, a, z = 0) => [O[0] + sin(a) * r, O[1] + cos(a) * r, z];
    g.box([0, 0.15, 0], [2.7, 0.3, 1.5], { tile: 'worn', cuts: 3, bevel: 0.05 }).box([0, 0.42, 0], [2.1, 0.26, 1.16], { tile: 'stone', cuts: 2, bevel: 0.045 }).box([0, 0.6, 0], [1.6, 0.12, 0.9], { ...BR, bevel: 0.04 });
    // the stem: his shoulders and his cap, without him
    g.lathe([[0.42, 0.64], [0.44, 0.74], [0.3, 0.86], [0.24, 1.3], [0.3, 1.36], [0.3, 1.44], [0.22, 1.52], [0.2, 2.3], [0.34, 2.5], [0.46, 2.72], [0.4, 2.84], [0.26, 2.9]], { n: 12, ...GREEN, T: 1.2 }); g.lathe([[0.5, 3.62], [0.54, 3.65], [0.52, 3.7], [0.36, 4.0], [0.18, 4.42], [0.04, 4.82], [0, 4.9]], { n: 12, ...GREEN }); g.lathe([[0.46, 3.66], [0.12, 3.9], [0, 3.95]].reverse(), { n: 12, tile: 'soot', c: 0.7 }); g.lathe([[0.52, 3.6], [0.56, 3.63], [0.56, 3.68], [0.52, 3.7]], { n: 12, ...BR }); times(5, (k) => { const a = (k / 5) * TAU + 0.3; g.tube([[sin(a) * 0.36, 2.86, cos(a) * 0.36], [sin(a) * 0.52, 3.25, cos(a) * 0.52], [sin(a) * 0.5, 3.64, cos(a) * 0.5]], 0.03, { n: 5, ...BR }); });
    candle(g, [0, 2.88, 0], { r: 0.16, h: 0.42, n: 10, lit: { principal: true, size: 2 }, runs: 3 });
    // three arcs, one outside the other, set at three depths, and all of them broken somewhere else
    const RI = [[1.55, -1.95, 1.62, 0.3], [2.35, -2.02, 1.1, 0.0], [2.35, 1.32, 2.02, 0.0], [3.12, -1.86, -0.34, -0.3], [3.12, -0.12, 1.92, -0.3]];
    for (const [r, a0, a1, z] of RI) { const n = Math.ceil((a1 - a0) * r * 2.2); sweep(g, times(n + 1, (i) => q(r, mix(a0, a1, i / n), z)), RIB(0.13, 0.17, 0.3), { ...BR, size: (t) => min(1, 0.35 + 9 * min(t, 1 - t)) }); sweep(g, times(n + 1, (i) => q(r - 0.1, mix(a0 + 0.04, a1 - 0.04, i / n), z)), SQUARE(0.03, 0.08), { ...GREEN }); }
    // the arms: like the bones of a fan
    for (const [a, r, z] of [[-1.86, 3.12, -0.3], [-1.42, 3.12, -0.3], [-0.96, 3.12, -0.3], [-0.5, 3.12, -0.3], [0.02, 3.12, -0.3], [0.5, 3.12, -0.3], [0.98, 3.12, -0.3], [1.44, 3.12, -0.3], [1.88, 3.12, -0.3]]) g.tube([q(0.34, a, -0.05), q(1.55, a, 0.12), q(2.35, a, -0.05), q(r, a, z)], (t) => mix(0.062, 0.036, t), { n: 5, ...BR }); for (const a of [-1.2, -0.73, -0.24, 0.27, 0.74, 1.2]) g.tube([q(1.55, a, 0.3), q(1.75, a, 0.3), q(1.95, a, 0.22)], (t) => mix(0.03, 0.004, t), { n: 4, ...BR });
    // rays past the last arc
    for (const a of [-1.63, -1.18, -0.73, 0.26, 0.74, 1.21, 1.66]) g.at({ p: q(3.15, a, -0.3), r: [0, 0, -a] }, () => g.lathe([[0.05, 0], [0.07, 0.05], [0.03, 0.12], [0, abs(a) < 1 ? 0.44 : 0.24]], { n: 5, ...BR }));
    // lanterns along them. Not one for every place
    const HANG = [[1.55, -1.42, 0.3, 1], [1.55, -0.5, 0.3, 0], [1.55, 0.5, 0.3, 1], [1.55, 1.44, 0.3, 0], [2.35, -1.86, 0, 0], [2.35, -0.96, 0, 1], [2.35, 0.98, 0, 1], [3.12, -1.42, -0.3, 1], [3.12, -0.5, -0.3, 1], [3.12, 0.5, -0.3, 0], [3.12, 1.44, -0.3, 1], [2.35, 1.88, 0, 2]]; HANG.forEach(([r, a, z, k], i) => { const p = q(r, a, z); g.bar(p, add(p, [0, -0.14, 0.06]), 0.03, { tile: 'iron' }); lamp(g, add(p, [0, -0.1, 0.09]), 0.78, { turn: i, tilt: 0.05 * sin(i * 2), lit: k !== 2 && { principal: k === 1 }, dead: k === 2 }); });
    for (const [r, a, z] of [[3.12, 0.02, -0.3]]) { const p = q(r, a, z); chain(g, [add(p, [0, -0.06, 0.06]), add(p, [0.01, -0.5, 0.06])], { L: 0.15, r: 0.016 }); } // one that is missing
    // the cloak: long tongues of green plate that fall open on either side
    both((s) => times(6, (k) => { const f = k / 5, a = [0.3, 2.78 - 0.05 * k], b = [mix(1.75, 0.5, f), mix(2.72, 1.9, f)], c = [mix(3.22, 0.98, f), [0.98, 0.5, 0.82, 0.42, 0.66, 0.4][k]], z = mix(-0.34, 0.34, f), at = (o) => (i, j) => { const t = i / 8, u = (j / 4 - 0.5) * 2, X = (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], Y = (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1], w = mix(0.1, 0.37, ease(0, 0.75, t)) * (i === 8 ? 0.55 : 1), d = unit([2 * (1 - t) * (b[0] - a[0]) + 2 * t * (c[0] - b[0]), 2 * (1 - t) * (b[1] - a[1]) + 2 * t * (c[1] - b[1]), 0]); return [s * (X - d[1] * u * w), Y + d[0] * u * w - (i === 8 ? 0.13 * (j % 2) : 0), z * ease(0, 0.4, t) + o + 0.05 * (j % 2 ? 1 : -1) * ease(0, 0.4, t)]; }; skin(g, 9, 5, at(0), { ...GREEN, out: () => [0, 0, 1], c: 1.0 }); skin(g, 9, 5, at(-0.016), { ...BR, out: () => [0, 0, -1], c: 0.8 }); }));
    // wax where his collar was
    const L = new Lump(211); L.run(times(9, (i) => { const a = mix(-2.2, 2.2, i / 8); return [sin(a) * 0.44, 2.74, cos(a) * 0.44]; }), 0.13, 0.1).blob([0, 2.86, 0], [0.42, 0.09, 0.42], 0.08); for (let i = 0; i < 13; i++) { const a = mix(-2.1, 2.1, i / 12); L.drip([sin(a) * 0.54, 2.7, cos(a) * 0.54], L.R(0.3, 0.9), L.R(0.045, 0.075), 0.08); } L.blob([-0.3, 0.68, 0.35], [0.5, 0.08, 0.2], 0.06).drip([-0.4, 0.66, 0.5], 0.4, 0.055).drip([-0.25, 0.66, 0.5], 0.28, 0.05); L.cut([0, 0, 0.76], [0, 0, 1]).cast(g, { cell: 0.05, tris: 1300, look: waxed(1.8, 2.8, 0.12), T: 0.9 });
    for (const a of [-1.9, -1.2, -0.6, 0.55, 1.15, 1.8]) candle(g, [sin(a) * 0.44, 2.82, cos(a) * 0.44], { r: 0.06, h: g.R(0.12, 0.3), n: 6, runs: 1, dead: a > 1 });
  }, { origin: 'base', reach: 1, deep: 0.5 });
}

const HINGE = [-0.7, 1.12, 0.36];
function furnace(make) {
  make('lamps', 'lampFurnace', (g) => {
    // a mouth of stone: the lower jaw is a hearth, the upper one hangs over it
    g.box([0, 0.12, -0.05], [3.2, 0.24, 1.45], { tile: 'worn', cuts: 4, bevel: 0.05 }); both((s) => { g.box([s * 1.14, 0.62, -0.16], [0.82, 0.76, 1.1], { tile: 'stone', bevel: 0.06 }).box([s * 1.12, 1.24, -0.2], [0.74, 0.46, 1.0], { tile: 'worn', bevel: 0.06 }); g.box([s * 1.13, 1.0, -0.14], [0.86, 0.08, 1.12], { ...BR, bevel: 0.03 }); });
    g.box([0, 0.46, -0.2], [1.5, 0.44, 1.0], { tile: 'soot', bevel: 0.04, c: 1.3 }); voussoirs(g, round(0.8, 0.95), 9, 0.3, -0.68, 0.3, { tile: 'worn', alt: 'stone', gap: 0.03, bevel: 0.045, wild: 0.06, step: 0.05, tone: (k) => mix(0.6, 1.05, abs(k - 4) / 4) });
    // the brow and a stump of a chimney, scaled like the shrine
    skin(g, 6, 15, (i, j) => { const u = (j / 14) * 2 - 1, t = i / 5; return [u * mix(1.5, 0.62, t ** 1.4), mix(1.42, 2.3, t) + 0.64 * Math.sqrt(1 - u * u * 0.98) * (1 - t * 0.78), mix(0.4, 0.05, t)]; }, { uv: (i, j) => g.uv('scales', fold(j / 5), fold(i / 2.5)), out: () => [0, 0.5, 1], c: 1.05 }); skin(g, 6, 15, (i, j) => { const u = (j / 14) * 2 - 1, t = i / 5; return [u * mix(1.5, 0.62, t ** 1.4), mix(1.42, 2.3, t) + 0.64 * Math.sqrt(1 - u * u * 0.98) * t * 0.22, mix(-0.72, -0.5, t)]; }, { tile: 'stone', T: 1.4, out: () => [0, 0.2, -1] }); both((s) => skin(g, 6, 3, (i, j) => { const t = i / 5; return [s * mix(1.5, 0.62, t ** 1.4), mix(1.42, 2.3, t) + 0.09 * (1 - t * 0.78) * (1 - j / 2), mix(mix(0.4, 0.05, t), mix(-0.72, -0.5, t), j / 2)]; }, { tile: 'stone', T: 1.4, out: () => [s, 0.4, 0] }));
    skin(g, 3, 15, (i, j) => { const u = (j / 14) * 2 - 1; return [u * 0.62, 2.3 + 0.1408 * Math.sqrt(1 - u * u * 0.98) + (i === 1 ? 0.03 : 0), mix(0.05, -0.5, i / 2)]; }, { tile: 'stone', T: 1.4, out: () => [0, 1, 0] }); // the ridge between them
    g.box([0, 0.9, -0.71], [1.5, 1.3, 0.08], { tile: 'stone', bevel: 0.02, cuts: 2 }); g.lathe([[0.42, 2.36], [0.44, 2.44], [0.34, 2.5], [0.34, 2.56], [0.4, 2.6], [0.4, 2.6], [0.27, 2.6], [0.25, 2.4]], { n: 12, tile: 'worn', T: 1, square: 0.2 }); g.lathe([[0.27, 2.42], [0, 2.42]], { n: 12, tile: 'char', c: 0.6 });
    // the firebox, cold
    skin(g, 6, 13, (i, j) => { const a = PI - (j / 12) * PI, e = i < 2 ? 0 : ((i - 2) / 3) * (PI / 2), z = i < 2 ? mix(0.28, -0.2, i) : -0.2 - sin(e) * 0.42, r = 0.8 * cos(e * 0.94); return [cos(a) * r, 0.68 + (sin(a) * 0.27 + sin(a) * 0.8 * 0.95) * (r / 0.8) * 1.0, z]; }, { tile: 'soot', T: 1.2, out: (p) => [-p[0], 1.1 - p[1], 1], c: (i) => mix(1.0, 0.55, i / 5) }); g.quad([[-0.74, 0.685, 0.3], [0.74, 0.685, 0.3], [0.74, 0.685, -0.5], [-0.74, 0.685, -0.5]], g.patch('ash', 1.4, 0.8, 1.6), { n: [0, 1, 0], c: 0.8 }); socket(g, 'fire', [0, 0.98, -0.12], { radius: 0.55, unlit: true });
    times(4, (i) => g.box([-0.45 + i * 0.3, 0.73, -0.05], [0.055, 0.06, 0.6], { ...FE, bevel: 0.01 })); for (const [x, z, a, l] of [[-0.2, -0.1, 0.5, 0.6], [0.2, -0.05, -0.4, 0.66], [0.02, -0.2, 1.4, 0.5]]) g.at({ p: [x, 0.8, z], r: [0, a, 0.1] }, () => g.tube([[-l / 2, 0, 0], [0, 0.015, 0], [l / 2, 0.02, 0.01]], 0.052, { n: 5, tile: 'char', cap: true, c: 1.2 }));
    // teeth: bronze, blunt, above and below
    times(6, (i) => { const x = -0.6 + i * 0.24; if (i !== 4) g.at({ p: [x, 0.66, 0.4], r: [0, 0, 0] }, () => g.lathe([[0.085, 0], [0.09, 0.03], [0.06, 0.12], [0.02, 0.17], [0, 0.175]], { n: 6, ...BR })); }); times(5, (i) => { const a = mix(0.62, PI - 0.62, i / 4); g.at({ p: [cos(a) * 0.84, 0.95 + sin(a) * 0.84, 0.32], r: [0, 0, a + PI / 2] }, () => g.lathe([[0.1, 0], [0.1, 0.04], [0.06, 0.14], [0, 0.23]], { n: 6, ...BR })); });
    // the pan for the ashes, and the ash, heaped as it was raked out
    g.box([0, 0.3, 0.56], [1.5, 0.1, 0.5], { ...FE, bevel: 0.03 }).box([0, 0.4, 0.78], [1.5, 0.16, 0.06], { ...BR, bevel: 0.02 }); both((s) => g.box([s * 0.73, 0.4, 0.56], [0.06, 0.16, 0.42], { ...BR, bevel: 0.02 })); const L = new Lump(223); L.blob([-0.1, 0.32, 0.54], [0.62, 0.2, 0.22], 0.08).blob([0.36, 0.33, 0.56], [0.32, 0.13, 0.19], 0.08).blob([-0.32, 0.4, 0.5], [0.24, 0.16, 0.16], 0.08); L.cut([0, 0.34, 0], [0, -1, 0]).cut([0, 0, 0.755], [0, 0, 1]).cast(g, { cell: 0.045, tris: 320, tile: 'ash', T: 0.8, look: (p, n) => { const k = 0.9 + 0.25 * n[1]; return [k, k * 0.97, k * 0.93]; } });
    // what the door hangs on
    for (const y of [0.82, 1.42]) g.at({ p: [HINGE[0], y, HINGE[2]] }, () => g.lathe([[0.0, -0.07], [0.045, -0.07], [0.045, 0.07], [0, 0.075]], { n: 7, ...FE })); g.tube([[HINGE[0], 0.72, HINGE[2]], [HINGE[0], 1.12, HINGE[2]], [HINGE[0], 1.56, HINGE[2]]], 0.022, { n: 6, tile: 'handled', T: 0.5, cap: true });
    const M = new Lump(227); M.blob([1.16, 1.5, 0.05], [0.36, 0.1, 0.32], 0.07).run([[0.95, 1.5, 0.3], [1.35, 1.5, 0.3]], 0.06, 0.06); for (const [x, l] of [[0.94, 0.4], [1.08, 0.7], [1.22, 0.5], [1.36, 0.28]]) M.drip([x, 1.48, 0.36], l, 0.05); M.cast(g, { cell: 0.045, tris: 360, tile: 'oldwax', look: waxed(0.8, 1.6, 0.2), T: 0.8 }); candle(g, [1.12, 1.56, 0.02], { r: 0.075, h: 0.16, dead: true, n: 7 }); candle(g, [1.3, 1.54, 0.12], { r: 0.06, h: 0.08, dead: true, n: 7 });
  }, { origin: 'base', reach: 0.7, deep: 0.55 });
  make('lamps', 'lampFurnace', (g) => {
    // a door of bars with a round head, hung at its left edge
    const w = 1.36, y0 = -0.38, sp = 0.08, r = w / 2, O = [[0.03, y0], ...times(11, (i) => { const a = PI - (i / 10) * PI; return [0.03 + r + cos(a) * r, sp + sin(a) * r * 0.78]; }), [w + 0.03, y0]]; sweep(g, O.map(([x, y]) => [x, y, 0]), SQUARE(0.085, 0.06), { ...FE, closed: true }); times(6, (i) => { const x = 0.03 + ((i + 1) / 7) * w, u = (x - 0.03 - r) / r, y1 = sp + Math.sqrt(1 - u * u) * r * 0.78; g.tube([[x, y0, 0], [x, (y0 + y1) / 2, 0.02], [x, y1, 0]], 0.026, { n: 5, ...FE }); }); g.box([0.03 + r, -0.06, 0.012], [w - 0.05, 0.075, 0.045], { ...BR, bevel: 0.012 });
    // his lamp, cast in the middle of it
    g.at({ p: [0.03 + r, 0.1, 0.05], r: [PI / 2, 0, 0] }, () => { g.lathe([[0.19, -0.03], [0.2, 0], [0.18, 0.03], [0.14, 0.035], [0.05, 0.06], [0, 0.065]], { n: 12, tile: 'green', T: 0.6 }); }); for (const y of [-0.3, 0.3]) g.box([0.07, y, 0], [0.16, 0.07, 0.075], { ...BR, bevel: 0.015 }); ring(g, hoop(0.075, 0, 9, 'z').map((p) => add(p, [w - 0.06, -0.14, 0.06])), 0.018, { ...FE });
  }, { part: 'grille', at: HINGE, axis: [0, 1, 0], range: [-1.9, 0], ground: false, reach: 0.35, deep: 0.45 });
}

export const LAMPS_D = [spindle, braids, press, casting, hood, cradle, projector, screen, halo, furnace];
