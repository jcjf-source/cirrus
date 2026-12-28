// The Thousand Lamps, batch B: what the route is built from. The brief is in concept-art/realms/lamps-and-choir.
import { PI, TAU, abs, add, cos, curve, max, min, mix, sin } from './propkit.mjs';
import { Lump, RIB, SQUARE, both, candle, chain, crowd, ease, fold, hoop, joined, plate, ring, rivet, round, sag, skin, socket, sweep, times, voussoirs, waxed } from './propkit2.mjs';
import { BR, FE, eye, spandrel } from './props_lamps.mjs';

// A shell to stand candles on, let into a wall behind it: fluted below, a rolled lip, wax lying in it. yaw: which way it stands out
export function scallop(g, [x, y, z], r, yaw = 0, { tile = 'worn', drop = 0.8, n = 14 } = {}) {
  g.at({ p: [x, y, z], r: [0, yaw, 0], s: [r, r, r] }, () => {
    g.lathe([[0.02, -drop - 0.16], [0.13, -drop - 0.08], [0.1, -drop], [0.34, -drop * 0.66, 0, 1, 1], [0.7, -drop * 0.3, 0, 1, 1], [0.94, -0.12, 0, 1, 1], [0.94, -0.12], [1, -0.06], [0.97, 0], [0.97, 0], [0, 0.0]], { n, tile, T: 1.6, arc: PI * 1.1, turn: -PI * 0.55, ripple: 0.07 });
  });
}
// a rough iron staple with a chain eye hanging in it
const staple = (g, [x, y, z], s = 1, r = 0.075) => { g.box([x, y, z], [0.05 * s, 0.17 * s, 0.17 * s], { ...FE, bevel: 0.014 }); };

function gate(make) {
  make('lamps', 'lampGate', (g) => {
    const y = 1.86, R = g.R;
    // three rings of stone, each wider than the last and standing further out: the way in is a funnel
    for (const [r, t, z0, z1, n, tile] of [[1.66, 0.36, -0.62, 0.02, 11, 'stone'], [2.0, 0.3, -0.5, 0.28, 13, 'worn'], [2.28, 0.26, -0.36, 0.52, 13, 'stone']]) voussoirs(g, round(r, y), n, t, z0, z1, { tile, alt: tile === 'stone' ? 'worn' : 'stone', gap: 0.026, bevel: 0.035, wild: 0.04, step: 0.03, tone: (k) => mix(0.78, 1.05, abs(k - (n - 1) / 2) / (n / 2)) });
    both((s) => {
      g.box([s * 2.16, 0.13, 0], [1.16, 0.26, 1.5], { tile: 'worn', bevel: 0.045, cuts: 2 });
      for (const [x, w, z0, z1, tile] of [[1.84, 0.36, -0.62, 0.02, 'stone'], [2.15, 0.3, -0.5, 0.28, 'worn'], [2.42, 0.27, -0.36, 0.52, 'stone']]) times(3, (i) => g.box([s * x, 0.26 + (i + 0.5) * 0.5, (z0 + z1) / 2], [w + (i % 2 ? 0.02 : -0.01), 0.488, z1 - z0 + (i % 2 ? 0.05 : 0)], { tile: i === 1 ? 'worn' : tile, bevel: 0.035 }));
      g.box([s * 1.96, 1.81, -0.16], [0.68, 0.11, 0.98], { ...BR, bevel: 0.045 }).box([s * 2.4, 1.81, 0.1], [0.4, 0.13, 0.98], { ...BR, bevel: 0.05 });
      // iron eyes at the shoulders, for the chains of the arcade
      staple(g, [s * 2.56, 1.2, 0.1]); eye(g, [s * 2.63, 1.12, 0.1], 0.08, 0.022, 'z'); socket(g, 'chain', [s * 2.66, 1.04, 0.1]);
    });
    g.box([0, 4.33, 0.08], [0.62, 0.46, 0.98], { tile: 'worn', bevel: 0.05 }); // the keystone
    // shells all the way round it, each with what people left there
    const S = [[2.34, 0.92, 0.38, 0.42], [2.3, 2.12, 0.38, 0.45], [1.98, 3.08, 0.38, 0.43], [1.22, 3.84, 0.38, 0.41]], L = new Lump(71), W = [];
    both((s) => S.forEach(([x, yy, z, r], i) => { scallop(g, [s * x, yy, z - 0.04], r, s * 0.12 * (3 - i), { tile: 'bronze' }); W.push([s * x, yy, z, r, i, s]); }));
    scallop(g, [0, 4.42, 0.4], 0.42, 0, { tile: 'bronze' }); W.push([0, 4.42, 0.42, 0.42, 4, 1]);
    // the lowest have grown together into one mass on the left
    W.forEach(([x, yy, z, r, i, s], k) => {
      const big = s < 0 && i < 2 ? 1.25 : 1; L.blob([x, yy + 0.01, z + r * 0.4], [r * 0.95, 0.07 * big, r * 0.66], 0.05);
      const m = 4 + (big > 1 ? 1 : 0); times(m, (j) => { const a = mix(-1.25, 1.25, j / (m - 1)); L.drip([x + sin(a) * r * 0.96, yy + 0.02, z + cos(a) * r * 0.86], L.R(0.14, 0.42) * big, L.R(0.034, 0.054), 0.07); });
    });
    L.blob([-2.5, 0.3, 0.6], [0.28, 0.09, 0.14], 0.08).drip([-2.5, 0.8, 0.72], 0.5, 0.07).drip([-2.36, 0.8, 0.72], 0.36, 0.055);
    L.cut([0, 0, 0.8], [0, 0, 1]).cut([2.79, 0, 0], [1, 0, 0]).cut([-2.79, 0, 0], [-1, 0, 0]);
    L.cast(g, { cell: 0.05, tris: 2700, look: waxed(0.4, 3.4, 0.22), T: 1 });
    W.forEach(([x, yy, z, r, i, s], k) => crowd(g, times(i === 4 ? 3 : 4, (j) => { const a = mix(-1.1, 1.1, j / (i === 4 ? 2 : 3)); return [x + sin(a) * r * 0.62, yy + 0.05, z + 0.02 + cos(a) * r * 0.42, 1]; }), { r: [0.045, 0.066], h: i === 4 ? [0.12, 0.22] : [0.12, 0.42], lit: (j) => j === (k % 2 ? 2 : 1), dead: 0.4 }));
  }, { origin: 'base', reach: 0.8, deep: 0.55 });
}

function pier(make) {
  make('lamps', 'lampPier', (g) => {
    const e = { tile: 'stone' };
    g.box([0, 0.11, 0], [0.85, 0.22, 0.85], { tile: 'worn', bevel: 0.045 }).box([0, 0.36, 0], [0.7, 0.28, 0.72], { ...e, bevel: 0.04 }).box([0, 0.63, 0], [0.74, 0.25, 0.7], { tile: 'worn', bevel: 0.04 });
    // the waist: bronze, swollen like a jar, polished where shoulders have rubbed it
    g.lathe(joined('bronze', [[0.36, 0.75], [0.36, 0.8], [0.29, 0.84], [0.29, 0.84, 0, 0.8], [0.36, 0.95, 0, 1, 1], [0.405, 1.12, 'handled', 1.05, 1], [0.4, 1.26, 'handled', 1.05, 1], [0.34, 1.42, 0, 1, 1], [0.27, 1.53, 0, 0.85], [0.27, 1.53], [0.35, 1.58], [0.35, 1.63]]), { n: 20, ...BR, ripple: 0.035 });
    g.box([0, 1.73, 0], [0.7, 0.22, 0.7], { ...e, bevel: 0.04 }).box([0, 1.93, 0], [0.82, 0.18, 0.82], { tile: 'worn', bevel: 0.055 }).box([0, 2.08, 0], [0.62, 0.13, 0.62], { ...e, bevel: 0.05 });
    both((s) => { g.box([s * 0.36, 1.73, 0], [0.05, 0.17, 0.2], { ...FE, bevel: 0.015 }); eye(g, [s * 0.39, 1.66, 0], 0.085, 0.022, 'x'); rivet(g, [s * 0.385, 1.77, 0.06], [s, 0, 0], 0.02, 'iron'); rivet(g, [s * 0.385, 1.77, -0.06], [s, 0, 0], 0.02, 'iron'); socket(g, 'chain', [s * 0.4, 1.6, 0], { out: [s, 0, 0] }); });
    const L = new Lump(73); L.slab([0.02, 2.16, 0.02], [0.5, 0.09, 0.48], 0.04, 0.06).run([[-0.2, 2.13, 0.33], [0.04, 2.13, 0.35], [0.2, 2.12, 0.34]], 0.045, 0.06).drip([-0.17, 2.1, 0.41], 0.42, 0.045).drip([-0.03, 2.1, 0.42], 0.68, 0.055).drip([0.11, 2.1, 0.41], 0.3, 0.04).drip([0.33, 2.1, -0.12], 0.3, 0.045);
    L.cut([0, 0, 0.425], [0, 0, 1]).cast(g, { cell: 0.036, tris: 520, look: waxed(1.5, 2.2, 0.1), T: 0.8 });
    candle(g, [-0.09, 2.17, 0.04], { r: 0.075, h: 0.2, n: 8, lit: {}, runs: 2 }); candle(g, [0.12, 2.17, -0.05], { r: 0.06, h: 0.09, n: 7, dead: true }); candle(g, [0.08, 2.17, 0.15], { r: 0.05, h: 0.06, n: 7, dead: true, runs: 0 });
  }, { origin: 'base', reach: 0.4, deep: 0.55 });
}

const NICHE = { y: 1.12, r: 0.62, z: 0.2 }, LID = [0, 1.5, 0.0];
function alcove(make) {
  make('lamps', 'lampAlcove', (g) => {
    const { y, r, z } = NICHE, st = { tile: 'stone' };
    g.box([0, 0.12, 0], [2, 0.24, 0.9], { tile: 'worn', bevel: 0.045, cuts: 2 }).box([0, 0.42, -0.04], [1.72, 0.36, 0.78], { ...st, bevel: 0.035, cuts: 2 }).box([0, 0.76, -0.04], [1.8, 0.31, 0.76], { tile: 'worn', bevel: 0.035, cuts: 3 });
    g.box([0, 1.02, 0.02], [1.96, 0.19, 0.86], { ...st, bevel: 0.05, cuts: 2 });
    both((s) => times(2, (i) => g.box([s * 0.79, 1.11 + (i + 0.5) * 0.27, -0.07], [0.34 + 0.03 * i, 0.262, 0.7], { tile: i ? 'worn' : 'stone', bevel: 0.03 })));
    voussoirs(g, round(r + 0.03, 1.66), 9, 0.4, -0.42, 0.3, { tile: 'worn', alt: 'stone', gap: 0.026, bevel: 0.035, wild: 0.06, step: 0.05 });
    skin(g, 5, 15, (i, j) => { const k = 1 - i / 4, p = j === 0 ? [0.94, 1.1] : j === 14 ? [-0.94, 1.1] : [cos(((j - 1) / 12) * PI) * 0.94, 1.66 + sin(((j - 1) / 12) * PI) * 0.94]; return [p[0] * k, mix(1.4, p[1], k), -0.4 - 0.045 * min(1, (1 - k) * 4)]; }, { uv: (i, j) => { const k = 1 - i / 4, q = j === 0 ? [0.94, 1.1] : j === 14 ? [-0.94, 1.1] : [cos(((j - 1) / 12) * PI) * 0.94, 1.66 + sin(((j - 1) / 12) * PI) * 0.94]; return g.uv('stone', 0.5 + (q[0] * k) / 2, 1 - (mix(1.4, q[1], k) - 1) / 2); }, out: () => [0, 0, -1] });
    // the shell behind the flame: flutes of worn bronze that spread from the wick
    const N = 26; skin(g, 8, N + 1, (i, j) => { const t = i / 7, a = PI * (1 - j / N), d = r * t * (1 + (j % 2 ? 0.035 : -0.035) * t); return [cos(a) * d, y + sin(a) * d * 1.75, z - 0.5 * Math.sqrt(max(0, 1 - t * t)) + (j % 2 ? 0.02 : -0.02) * t]; }, { uv: (i, j) => g.uv('handled', fold(j / 5), 0.98 * i / 7), out: (p) => [-p[0], 1.4 - p[1], 0.9 - p[2]], c: (i) => mix(1.16, 0.92, i / 7) });
    sweep(g, times(19, (i) => { const a = PI * (1 - i / 18); return [cos(a) * r, y + sin(a) * r * 1.75, z + 0.03]; }), RIB(0.07, 0.09), { ...BR });
    // the one wick
    g.lathe([[0.17, 1.1], [0.2, 1.13], [0.1, 1.18], [0.07, 1.25], [0.13, 1.3], [0.16, 1.36], [0.16, 1.36], [0.13, 1.36], [0.05, 1.31], [0, 1.31]], { n: 10, ...BR });
    candle(g, [0, 1.31, 0], { r: 0.075, h: 0.2, n: 9, lit: {}, runs: 2 });
    // what the hood turns on
    both((s) => { g.at({ p: [s * 0.6, LID[1], 0.0], r: [0, 0, PI / 2] }, () => g.lathe([[0, -0.06], [0.07, -0.05], [0.07, 0.05], [0, 0.06]], { n: 8, tile: 'handled', T: 0.4 })); g.bar([s * 0.57, LID[1], 0], [s * 0.63, LID[1] - 0.02, 0.24], 0.045, { tile: 'bronze' }); });
    const L = new Lump(79); L.blob([0, 1.12, 0.14], [0.36, 0.05, 0.18], 0.06).slab([-0.1, 1.11, 0.36], [0.6, 0.07, 0.16], 0.03, 0.06); for (let i = 0; i < 6; i++) L.drip([-0.36 + i * 0.11, 1.1, 0.445], [0.26, 0.5, 0.33, 0.62, 0.4, 0.2][i], [0.04, 0.052, 0.045, 0.056, 0.045, 0.036][i], 0.06);
    L.slab([0.28, 2.71, -0.02], [0.7, 0.09, 0.44], 0.04, 0.05).drip([0.5, 2.68, 0.2], 0.3, 0.05).drip([0.2, 2.72, 0.24], 0.26, 0.045).cut([0, 0, 0.46], [0, 0, 1]);
    L.cast(g, { cell: 0.04, tris: 760, look: waxed(0.5, 1.2, 0.18), T: 0.8 });
  }, { origin: 'base', reach: 0.5, deep: 0.55 });
  // the hood: a visor of beaten plates that swings down over the light
  make('lamps', 'lampAlcove', (g) => {
    const R = 0.44, W = 0.53, a0 = 0.62, a1 = 2.3, at = (k) => (i, j) => { const a = mix(a0, a1, i / 8), u = (j / 10) * 2 - 1, q = R * k * Math.sqrt(max(0.05, 1 - 0.82 * u * u)); return [u * W * k, sin(a) * q, cos(a) * q]; };
    skin(g, 9, 11, at(1), { uv: (i, j) => g.uv('scales', fold(j / 5), fold(i / 4)), out: (p) => p, c: 1.05 }); skin(g, 9, 11, at(0.95), { tile: 'soot', T: 0.8, out: (p) => p.map((v) => -v), c: 0.8 });
    for (const i of [0, 8]) sweep(g, times(11, (j) => at(0.98)(i, j)), RIB(0.05, 0.05), { tile: i ? 'bronze' : 'handled', T: 0.5, up: [1, 0.2, 0.1] });
    both((s) => { g.at({ r: [0, 0, PI / 2], p: [s * 0.5, 0, 0] }, () => g.lathe([[0, -0.03], [0.1, -0.02], [0.1, 0.02], [0, 0.03]], { n: 10, ...BR })); for (const a of [a0 + 0.1, (a0 + a1) / 2, a1 - 0.1]) g.bar([s * 0.5, 0, 0], [s * 0.5, sin(a) * 0.2, cos(a) * 0.2], 0.035, { tile: 'bronze' }); });
    // the ring it is pulled down by
    const p = at(1)(0, 5); ring(g, hoop(0.05, 0, 8, 'x').map((q) => add(add(p, q), [0, -0.05, 0.0])), 0.013, { ...FE });
  }, { part: 'lid', at: LID, axis: [1, 0, 0], range: [-0.35, 1.05], ground: false, reach: 0.4, deep: 0.5 });
}

function bridge(make) {
  make('lamps', 'lampBridge', (g) => {
    // The deck lies on this: y 0 is its underside, z 0 its edge. Everything goes back under it
    const R = 2.75, cy = -0.42 - R, half = 2, a = Math.asin(1.76 / R), low = (x) => cy + Math.sqrt(R * R - x * x), arch = (r = R) => (t) => { const b = mix(-a, a, t); return [sin(b) * r, cy + cos(b) * r, sin(b), cos(b)]; };
    g.box([0, -0.075, -0.68], [4, 0.15, 1.5], { tile: 'worn', cuts: 5, bevel: 0.03 });
    voussoirs(g, arch(), 11, 0.25, -0.3, 0.05, { tile: 'stone', alt: 'worn', gap: 0.026, bevel: 0.035, wild: 0.05, tone: (k) => mix(0.75, 1.05, abs(k - 5) / 5) });
    voussoirs(g, arch(), 9, 0.25, -1.4, -1.14, { tile: 'stone', gap: 0.026, bevel: 0.03 });
    for (const [z, s] of [[-0.03, 1], [-1.32, -1]]) skin(g, 3, 13, (i, j) => { const x = (j / 12 - 0.5) * 4; return [x, mix(min(-0.2, low(x) + 0.12), -0.14, i / 2), z]; }, { tile: 'stone', out: () => [0, 0, s] });
    // courses that step out from both ends, one over the other
    both((s) => { [[0.42, -1.48, 0.32], [0.62, -1.19, 0.25], [0.9, -0.93, 0.25]].forEach(([w, y, h], i) => g.box([s * (half - w / 2), y, -0.7], [w, h, 1.34 - 0.06 * i], { tile: i % 2 ? 'worn' : 'stone', bevel: 0.045 })); g.box([s * 1.86, -1.34, -0.68], [0.28, 0.07, 1.46], { ...BR, bevel: 0.035 }); });
    skin(g, 9, 5, (i, j) => { const x = mix(-1.5, 1.5, i / 8); return [x, low(x) + 0.05, mix(-0.28, -1.16, j / 4)]; }, { tile: 'soot', T: 1.1, out: () => [0, -1, 0], c: 0.9 });
    // bronze braces under it, riveted, and old eyes with nothing in them
    for (const z of [-0.42, -1.02]) sweep(g, times(13, (i) => { const [x, y] = arch(R - 0.05)(mix(0.06, 0.94, i / 12)); return [x, y, z]; }), SQUARE(0.13, 0.05), { ...BR, up: (i) => { const b = mix(-a, a, mix(0.06, 0.94, i / 12)); return [-sin(b), -cos(b), 0]; } });
    both((s) => { g.tube([[s * 1.72, -0.95, 0.03], [s * 1.2, -0.62, 0.075], [s * 0.72, -0.24, 0.05]], 0.032, { n: 6, ...BR, cap: true }); eye(g, [s * 0.98, -0.62, 0.06], 0.09, 0.024); g.box([s * 0.98, -0.5, 0.05], [0.12, 0.12, 0.07], { ...FE, bevel: 0.02 }); socket(g, 'chain', [s * 0.98, -0.71, 0.06]); });
    chain(g, [[0.98, -0.72, 0.06], [0.985, -0.95, 0.065], [0.97, -1.18, 0.06]], { L: 0.19, r: 0.021 });
    const L = new Lump(83); L.slab([-0.35, -0.1, 0.04], [1.5, 0.1, 0.12], 0.045, 0.06);
    for (let i = 0; i < 9; i++) L.drip([-0.98 + i * 0.16, -0.11, 0.075], [0.3, 0.55, 0.42, 0.9, 1.3, 0.75, 0.5, 0.85, 0.34][i], [0.04, 0.055, 0.045, 0.06, 0.08, 0.06, 0.045, 0.055, 0.04][i], 0.07);
    for (const [x, z, l, r] of [[0.45, -0.6, 0.5, 0.06], [0.3, -0.75, 0.8, 0.075], [-0.2, -0.95, 0.42, 0.055], [1.3, -0.5, 0.45, 0.06], [-1.4, -0.7, 0.5, 0.065]]) L.blob([x, low(x) + 0.02, z], [0.2, 0.06, 0.16], 0.07).drip([x, low(x), z], l, r, 0.07);
    L.cut([0, 0, 0.12], [0, 0, 1]).cut([0, 0, 0], [0, 1, 0]).cast(g, { cell: 0.045, tris: 1000, look: waxed(-1.6, -0.2, 0.05), T: 0.9 });
  }, { origin: 'edge', ground: false, reach: 0.8, deep: 0.55 });
}

function anchor(make) {
  make('lamps', 'lampAnchor', (g) => {
    g.lathe(joined('bronze', [[0.27, 0.02], [0.27, 0.1], [0.2, 0.15], [0.15, 0.24], [0.14, 0.38], [0.19, 0.47], [0.3, 0.51], [0.335, 0.55, 'handled'], [0.335, 0.58, 'handled'], [0.29, 0.625, 'handled'], [0.17, 0.635, 'handled'], [0.15, 0.6], [0.09, 0.61], [0.06, 0.66], [0, 0.67]]), { n: 14, ...BR });
    // two great eyes, one on either side
    both((s) => ring(g, hoop(0.125, 0, 12, 'z').map(([x, y]) => [s * 0.225 + x * 0.95, 0.31 + y, 0]), 0.034, { n: 6, tile: s > 0 ? 'handled' : 'bronze', T: 0.5 }));
    ring(g, times(10, (i) => { const a = (i / 10) * TAU; return [0.24 + 0.02 * sin(a), 0.19 + sin(a) * 0.11, cos(a) * 0.07]; }), 0.021, { ...FE });
    // a link that gave way, open at one side
    g.tube(curve([[0.2, 0.13, 0.2], [0.13, 0.13, 0.29], [0.02, 0.125, 0.31], [-0.03, 0.135, 0.25], [0.02, 0.15, 0.18]], 3), 0.022, { n: 5, ...FE, cap: true });
    const L = new Lump(89); L.blob([0, 0.02, 0], [0.33, 0.13, 0.33], 0.06).blob([-0.16, 0.05, 0.1], [0.18, 0.13, 0.16], 0.06).blob([0.12, 0.03, -0.17], [0.2, 0.11, 0.16], 0.06).drip([-0.2, 0.55, 0.23], 0.34, 0.034, 0.03).drip([-0.27, 0.55, 0.14], 0.22, 0.03, 0.03).run([[-0.28, 0.585, 0.12], [-0.2, 0.6, 0.2], [-0.1, 0.59, 0.27]], 0.035, 0.04);
    L.cut([0, 0, 0], [0, -1, 0]).cut([-0.345, 0, 0], [-1, 0, 0]).cast(g, { cell: 0.03, tris: 480, look: waxed(0, 0.3, 0.3), T: 0.7 });
  }, { origin: 'base', reach: 0.3, deep: 0.55 });
}

function cascade(make) {
  make('lamps', 'lampCascade', (g) => {
    // a step that came away from the edge and never fell
    g.box([0, -0.09, 0.14], [2.46, 0.18, 0.3], { tile: 'worn', cuts: 3, bevel: 0.035 });
    g.at({ p: [0.12, -0.78, 0.5], r: [0.32, 0.08, -0.24] }, () => { g.box([0, 0, 0], [1.55, 0.2, 0.86], { tile: 'stone', bevel: 0.045 }); g.box([-0.2, -0.15, -0.05], [0.9, 0.11, 0.6], { tile: 'worn', bevel: 0.035 }); });
    const L = new Lump(97), len = (x) => 1.5 + 0.75 * Math.exp(-(((x + 0.42) / 0.36) ** 2)) - 0.75 * abs(x) ** 1.6 + 0.28 * sin(x * 9);
    L.slab([0, -0.03, 0.24], [2.4, 0.06, 0.4], 0.028, 0.06).run([[-1.12, -0.1, 0.4], [-0.4, -0.12, 0.46], [0.4, -0.11, 0.45], [1.12, -0.1, 0.4]], 0.1, 0.09);
    // the curtain, in folds: every other one stands out
    for (let i = 0; i < 17; i++) { const x = -1.12 + i * 0.14, l = max(0.35, len(x)), z = 0.42 + (i % 2 ? 0.1 : 0) + 0.24 * Math.exp(-(((x - 0.1) / 0.7) ** 2)), r = L.R(0.075, 0.115); L.run([[x, -0.08, 0.36], [x, -0.4, z - 0.06], [x + 0.02, -0.4 - (l - 0.4) * 0.45, z], [x, -l, z - 0.06]], (t) => r * mix(1.15, 0.42, t ** 1.4), 0.11).drip([x, -l + 0.15, z - 0.05], 0.4 + 0.2 * L.R(), r * 0.62, 0.05); }
    L.blob([0.1, -0.62, 0.78], [0.62, 0.16, 0.2], 0.14).blob([-0.5, -1.02, 0.66], [0.32, 0.34, 0.2], 0.14).blob([0.72, -0.5, 0.62], [0.3, 0.24, 0.2], 0.12);
    L.cut([0, 0, 0], [0, 1, 0]).cut([0, 0, 1.09], [0, 0, 1]).cut([0, 0, 0.02], [0, 0, -1]).cut([1.24, 0, 0], [1, 0, 0]).cut([-1.24, 0, 0], [-1, 0, 0]);
    // threads that have broken: a drop, a gap, another
    for (const [x, y, z] of [[-0.42, -2.72, 0.62], [-0.28, -2.5, 0.72], [-0.7, -2.12, 0.5], [0.42, -1.86, 0.62], [0.14, -2.0, 0.62]]) { L.run([[x, y + 0.12, z], [x, y, z]], (t) => mix(0.012, 0.045, t), 0.0).run([[x, y - 0.2, z], [x, y - 0.32, z]], (t) => mix(0.01, 0.034, t), 0.0); }
    L.cast(g, { cell: 0.05, tris: 3000, look: waxed(-3, -0.4, 0.05), T: 1.1 });
    candle(g, [-0.78, -0.05, 0.26], { r: 0.08, h: 0.06, n: 8, dead: true, runs: 0 });
  }, { origin: 'edge', ground: false, reach: 0.7, deep: 0.55 });
}

const HUB = [0, 1.42, 0];
function hoist(make) {
  const wood = { tile: 'wood', T: 0.9 };
  make('lamps', 'lampWheel', (g) => {
    g.box([0, 0.09, 0.14], [2.4, 0.18, 0.26], { ...wood, bevel: 0.03 }).box([0, 0.09, -0.5], [2.4, 0.18, 0.26], { ...wood, bevel: 0.03 }); both((s) => g.box([s * 0.86, 0.23, -0.18], [0.24, 0.13, 1.0], { ...wood, bevel: 0.03 }));
    // two iron cheeks: broad at the foot, pierced, a round eye at the top of each
    for (const z of [0.14, -0.5]) {
      both((s) => { plate(g, [[s * 0.86, 0.18], [s * 0.56, 0.18], [s * 0.13, 1.28], [s * 0.22, 1.56]].map(([x, y]) => [x, y]), z - 0.05, z + 0.05, { ...FE, bevel: 0.015 }); for (const [x, y] of [[0.68, 0.32], [0.5, 0.78]]) rivet(g, [s * x, y, z + 0.05], [0, 0, 1], 0.035, 'iron'); });
      g.box([0, 0.72, z], [0.92, 0.13, 0.08], { ...FE, bevel: 0.015 });
      g.at({ p: [0, HUB[1], z], r: [PI / 2, 0, 0] }, () => g.lathe([[0.17, -0.08], [0.25, -0.07], [0.25, 0.07], [0.17, 0.08]], { n: 12, ...BR }));
    }
    // the chain comes off the drum, down through a block, and lies where it was let go
    chain(g, [[-0.31, 1.42, -0.2], [-0.33, 0.8, -0.2], [-0.36, 0.34, -0.18], [-0.6, 0.23, 0.0], [-0.98, 0.21, 0.2], [-1.12, 0.19, 0.1]], { L: 0.25, r: 0.032, n: 4 });
    const L = new Lump(101); L.blob([0.78, 0.2, 0.16], [0.36, 0.13, 0.17], 0.06).blob([0.5, 0.05, 0.3], [0.3, 0.06, 0.12], 0.06).drip([0.6, 0.62, 0.21], 0.4, 0.04).drip([0.72, 0.4, 0.21], 0.3, 0.045); L.cut([0, 0, 0], [0, -1, 0]).cast(g, { cell: 0.04, tris: 360, look: waxed(0, 0.4, 0.3), T: 0.7 });
  }, { origin: 'base', reach: 0.6, deep: 0.55 });
  make('lamps', 'lampWheel', (g) => {
    const Z = 0.42, R = 0.92;
    g.at({ r: [PI / 2, 0, 0] }, () => { g.lathe([[0, -0.68], [0.11, -0.66], [0.12, -0.58], [0.12, -0.42], [0.3, -0.42], [0.32, -0.38], [0.27, -0.34], [0.26, -0.1], [0.27, 0.0], [0.32, 0.03], [0.3, 0.07], [0.12, 0.07], [0.12, 0.34]], { n: 14, ...wood }); g.lathe([[0.12, 0.3], [0.24, 0.32], [0.24, 0.52], [0.15, 0.56], [0.13, 0.62], [0, 0.65]], { n: 12, ...BR }); });
    // three turns of chain on the drum
    chain(g, times(37, (i) => { const a = PI + (i / 12) * TAU; return [cos(a) * 0.31, -sin(a) * 0.31, -0.32 + (i / 36) * 0.3]; }), { L: 0.2, r: 0.03, n: 3, fat: 0.3 });
    // the wheel: eight spokes, a rim of heavy felloes, and grips standing out past it
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2, q = (d) => [sin(a) * d, cos(a) * d, Z]; g.tube([q(0.16), q(0.45), q(0.8)], (t) => mix(0.06, 0.045, t), { n: 6, ...wood }); if (i !== 5) g.tube([q(0.94), q(1.0), q(1.09), q(1.16)], (t) => [0.03, 0.045, 0.05, 0.03][Math.round(t * 3)], { n: 7, tile: 'handled', T: 0.4, cap: true }); rivet(g, add(q(0.86), [0, 0, 0.085]), [0, 0, 1], 0.045); }
    for (let i = 0; i < 8; i++) { const a0 = ((i + 0.02) / 8) * TAU, a1 = ((i + 0.98) / 8) * TAU; plate(g, [...times(4, (k) => { const a = mix(a0, a1, k / 3); return [sin(a) * 0.77, cos(a) * 0.77]; }), ...times(4, (k) => { const a = mix(a1, a0, k / 3); return [sin(a) * 0.96, cos(a) * 0.96]; })], Z - 0.08, Z + 0.08, { ...wood, bevel: 0.02, c: g.R(0.9, 1.1) }); }
    ring(g, hoop(0.97, 0, 24, 'z').map((p) => add(p, [0, 0, Z])), 0.03, { ...FE });
    // a crank on it, for one who has time
    g.tube([[0.3, 0.52, Z + 0.06], [0.3, 0.52, Z + 0.26]], 0.04, { n: 7, tile: 'handled', T: 0.4, cap: true });
  }, { part: 'wheel', at: HUB, axis: [0, 0, 1], range: [-PI, PI].map((v) => +v.toFixed(3)), ground: false, reach: 0.5, deep: 0.45 });
}

function bowl(make) {
  make('lamps', 'lampBowl', (g) => {
    ring(g, hoop(0.09, 0, 10, 'z').map((p) => add(p, [0, -0.1, 0])), 0.024, { ...FE }); g.lathe([[0, -0.37], [0.05, -0.34], [0.12, -0.27], [0.1, -0.21], [0.05, -0.18]], { n: 8, ...BR });
    const Y = -1.72, r = 0.64; for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5, d = [sin(a), 0, cos(a)]; chain(g, [[d[0] * 0.09, -0.27, d[2] * 0.09], [d[0] * 0.33, -0.98, d[2] * 0.33], [d[0] * 0.61, Y + 0.09, d[2] * 0.61]], { L: 0.2, r: 0.023 }); g.at({ p: [d[0] * 0.62, Y + 0.03, d[2] * 0.62], r: [0, a, 0] }, () => { g.box([0, 0, 0], [0.15, 0.13, 0.07], { ...BR, bevel: 0.025 }); }); }
    // hammered, low, a thick rolled lip and a boss below; no two blows alike
    g.lathe(joined('bronze', [[0, Y - 0.38], [0.05, Y - 0.35], [0.07, Y - 0.3], [0.14, Y - 0.27], [0.3, Y - 0.235, 0, 1, 1], [0.47, Y - 0.16, 0, 1, 1], [0.58, Y - 0.07, 0, 1.05, 1], [0.625, Y - 0.01], [0.665, Y + 0.02, 'handled'], [0.66, Y + 0.055, 'handled'], [0.6, Y + 0.05, 'handled'], [0.565, Y - 0.02], [0.5, Y - 0.08]]), { n: 24, ...BR, ripple: 0.018 });
    g.lathe([[0.57, Y - 0.045], [0.28, Y - 0.05], [0, Y - 0.05]], { n: 18, tile: 'oil', T: 1.4, c: 1.2 });
    // the float: a pierced plate with one wick
    g.lathe([[0.15, Y - 0.05], [0.15, Y - 0.025], [0.06, Y - 0.01], [0.035, Y + 0.03], [0, Y + 0.03]], { n: 8, ...BR }); g.tube([[0, Y + 0.02, 0], [0.005, Y + 0.06, 0], [0.018, Y + 0.095, 0.01]], 0.016, { n: 4, tile: 'char', cap: true }); socket(g, 'flame', [0.018, Y + 0.1, 0.01], { size: 1.8 });
    const L = new Lump(103); for (const [a, l] of [[1.4, 0.24], [1.62, 0.34], [1.84, 0.2]]) L.run([[sin(a) * 0.58, Y + 0.05, cos(a) * 0.58], [sin(a) * 0.655, Y + 0.06, cos(a) * 0.655]], 0.04, 0.05).drip([sin(a) * 0.665, Y + 0.05, cos(a) * 0.665], l, 0.032, 0.04); L.cast(g, { cell: 0.03, tris: 200, look: waxed(-2.2, -1.6, 0.1), T: 0.6 });
  }, { origin: 'top', ground: false, reach: 0.45, deep: 0.45 });
}

export const LAMPS_B = [gate, pier, alcove, bridge, anchor, cascade, hoist, bowl];
