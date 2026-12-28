// The Thousand Lamps, batch C: who lived here. Benches, pots, bundles, what was left at the shrines. The brief is in concept-art/realms/lamps-and-choir.
import { PI, TAU, abs, add, cos, curve, hypot, max, min, mix, sin, unit } from './propkit.mjs';
import { Lump, both, ears, fold, hoop, joined, ring, skin, times, waxed } from './propkit2.mjs';
import { BR, FE } from './props_lamps.mjs';
import { lantern, moulds, vat } from './props_lamps7.mjs';

const WOOD = { tile: 'wood', T: 0.9 };
// a taper lying about: whole, or snapped so that its dark core shows. a to b
export function taper(g, a, b, r, { n = 7, snap = false, wick = true, c = 1, tile = 'wax', thin = 0.7 } = {}) {
  const P = times(4, (i) => [0, 1, 2].map((k) => mix(a[k], b[k], i / 3) + (k === 1 ? 0.006 * sin((i / 3) * PI) : 0))), D = unit(add(b, a, -1));
  g.tube(P, (t) => r * mix(1, thin, t), { n, tile, T: 0.8, c, cap: true });
  if (snap) { // the end broke unevenly, and what is inside is not wax
    const o = add(b, D, 0.001), q = r * thin; g.tube([add(b, D, -q * 0.3), add(b, D, q * 0.35)], (t) => q * (t ? 0.55 : 0.97), { n, tile: 'oldwax', c: 0.9, cap: true }); g.tube([o, add(b, D, q * 0.75)], q * 0.34, { n: 5, tile: 'char', cap: true });
  } else if (wick) g.tube([b, add(b, D, r * 1.1), add(add(b, D, r * 1.9), [0, r * 0.5, 0])], r * 0.16, { n: 3, tile: 'char' });
}



function tapers(make) {
  make('lamps', 'lampTapers', (g) => {
    // one bundle, tied in the middle, that has come open at the far end
    const S = [[0, 0.06], [-0.11, 0.06], [0.11, 0.06], [-0.055, 0.155], [0.055, 0.155], [-0.16, 0.15], [0.16, 0.15], [0, 0.245], [-0.105, 0.24], [0.105, 0.24], [-0.05, 0.325], [0.055, 0.33], [0.0, 0.4]];
    S.forEach(([z, y], i) => { const sp = g.R(-0.04, 0.04), short = [3, 8, 11].includes(i), end = short ? g.R(0.18, 0.3) : g.R(0.48, 0.62), y1 = y + (i > 6 ? 0.03 : 0); taper(g, [-0.585 + g.R(0, 0.05), y * 0.95, z * 1.08], [0.0, y, z], 0.052, { n: 7, wick: false, c: g.R(0.93, 1.05), thin: 1 }); taper(g, [-0.001, y, z], [end, y1, z * mix(1, 2.0, end / 0.6) + sp], 0.052, { n: 7, snap: short, c: g.R(0.93, 1.05), thin: 0.85 }); });
    // paper stiff with wax round all of it, a cord over that, a knot
    const band = (x0, x1, r, tile, c) => { const O = times(17, (j) => { const a = (j / 16) * TAU; return [cos(a) * 0.235 * r, 0.225 + sin(a) * 0.235 * r]; }).map(([z, y]) => [z, max(0.004, y)]); skin(g, 3, 17, (i, j) => [mix(x0, x1, i / 2) + (i === 1 ? 0 : 0.012 * sin(j * 2.3 + i)), O[j][1], O[j][0]], { uv: (i, j) => g.uv(tile, fold(j / 8), i / 2), out: (p) => [0, p[1] - 0.225, p[2]], c }); };
    band(-0.17, 0.14, 1.02, 'paper', 1.08); for (const x of [-0.06, 0.0]) ring(g, times(16, (j) => { const a = (j / 16) * TAU; return [x + 0.01 * sin(a * 3), max(0.02, 0.225 + sin(a) * 0.25), cos(a) * 0.25]; }), 0.016, { n: 4, tile: 'braid' }); g.at({ p: [-0.03, 0.47, 0.06] }, () => { g.tube(curve([[0, 0, 0], [0.07, 0.03, 0.06], [0.02, 0.0, 0.13], [-0.02, -0.03, 0.05]], 3), 0.014, { n: 4, tile: 'braid' }); g.tube(curve([[0, 0, 0], [-0.08, 0.02, 0.05], [-0.1, -0.05, 0.13]], 3), 0.014, { n: 4, tile: 'braid' }); });
    // what fell out: three lengths that broke, their insides dark
    taper(g, [0.62, 0.045, 0.12], [0.3, 0.045, 0.33], 0.045, { snap: true, thin: 0.95 }); taper(g, [-0.35, 0.045, 0.34], [-0.08, 0.045, 0.3], 0.044, { snap: true, thin: 0.95 }); taper(g, [0.42, 0.042, -0.3], [0.61, 0.042, -0.2], 0.042, { snap: true, thin: 0.95 }); taper(g, [0.12, 0.042, -0.32], [-0.2, 0.042, -0.335], 0.042, { thin: 0.8 });
  }, { origin: 'base', reach: 0.25, deep: 0.55 });
}

function keepersLadder(make) {
  make('lamps', 'lampLadder', (g) => {
    // two bowed poles that lean back, nearer together at the top
    const P = (s) => (t) => [s * mix(0.37, 0.26, t) + s * 0.035 * sin(t * PI) + (s > 0 ? 0.03 : -0.02) * sin(t * 5), t * 3.04, mix(0.38, -0.36, t) - 0.1 * sin(t * PI)]; both((s) => g.tube(times(11, (i) => P(s)(i / 10)), (t) => mix(0.052, 0.038, t), { n: 7, ...WOOD, cap: true }));
    times(9, (i) => { const t = (i + 0.75) / 9.6, a = P(-1)(t), b = P(1)(t); if (i === 6) { g.tube([a, add(a, [0.2, -0.03, 0.01])], (q) => mix(0.028, 0.014, q), { n: 6, ...WOOD, cap: true }); return; } g.tube([add(a, [-0.06, 0, 0]), [0, 1, 2].map((k) => mix(a[k], b[k], 0.5) - (k === 1 ? 0.012 : 0)), add(b, [0.06, 0, 0])], 0.03, { n: 6, ...WOOD, c: i < 6 && i > 1 ? 1.27 : 1, cap: true }); });
    // hooks to hang it from a wall, one of them bent
    both((s) => { const p = P(s)(0.985); g.tube(curve([p, add(p, [0, 0.03, -0.09]), add(p, [0, 0.02, -0.19]), add(p, [0, -0.09, -0.2])], 3), 0.024, { n: 6, ...FE, cap: true }); ring(g, hoop(0.05, 0, 8).map((q) => add(add(q, p), [0, -0.06, 0.015])), 0.014, { ...FE }); });
    // an iron hook over a rung, a tiny bucket, and what a keeper carries in it
    const r = P(1)(4.75 / 9.6), h = [r[0] + 0.075, r[1] - 0.02, r[2] + 0.02]; g.tube(curve([add(h, [-0.04, 0.03, 0]), add(h, [-0.01, 0.06, 0.02]), add(h, [0.02, 0.01, 0.03]), add(h, [0.0, -0.1, 0.02]), add(h, [0.03, -0.14, 0.02])], 3), 0.013, { n: 5, ...FE }); g.at({ p: add(h, [0.02, -0.47, 0.03]), r: [0.05, 0.3, 0.05] }, () => { g.lathe(joined('bronze', [[0, 0], [0.085, 0], [0.085, 0], [0.12, 0.2], [0.13, 0.205, 'handled'], [0.13, 0.225, 'handled'], [0.112, 0.22, 'handled'], [0.09, 0.05, 'soot'], [0, 0.05, 'soot']]), { n: 11, ...BR }); g.tube(times(9, (i) => { const a = (i / 8) * PI; return [cos(a) * 0.12, 0.21 + sin(a) * 0.14, 0]; }), 0.009, { n: 4, ...FE }); taper(g, [0.03, 0.06, 0.02], [0.08, 0.3, 0.03], 0.02); taper(g, [-0.02, 0.06, 0], [-0.07, 0.31, -0.02], 0.018); g.bar([0, 0.06, -0.03], [0.0, 0.33, -0.07], 0.016, { tile: 'iron' }); g.box([0, 0.335, -0.071], [0.075, 0.03, 0.02], { ...FE, bevel: 0.005 }); });
    // wax on the lowest rungs, where they came down with full hands
    const L = new Lump(139); for (const [i, x0, x1] of [[0, -0.38, 0.12], [1, -0.05, 0.36], [2, -0.32, -0.08]]) { const t = (i + 0.75) / 9.6, a = P(-1)(t), y = a[1] + 0.03, z = a[2]; L.run([[x0, y, z], [mix(x0, x1, 0.5), y + 0.015, z + 0.01], [x1, y, z]], 0.045, 0.05); for (let x = x0 + 0.03; x < x1; x += 0.085) L.drip([x, y, z + 0.04], L.R(0.12, 0.24), L.R(0.02, 0.03), 0.035); }
    const f = P(-1)(0.02); L.blob([f[0], 0.03, f[2]], [0.12, 0.07, 0.12], 0.05).run([f, P(-1)(0.1)], 0.07, 0.05); L.cut([0, 0, 0], [0, -1, 0]).cast(g, { cell: 0.026, tris: 700, look: waxed(0, 0.9, 0.2), T: 0.6 });
  }, { origin: 'base', reach: 0.35, deep: 0.5 });
}


function remains(make) {
  make('lamps', 'lampRemains', (g) => {
    // a dish of stone, cracked across: two pieces that no longer meet
    both((s) => { // floor and rim of this piece
      const a0 = s < 0 ? 1.32 : -1.28, a1 = s < 0 ? TAU - 1.36 : 1.2, dx = s * 0.012, m = s < 0 ? 17 : 11, ell = (k, a) => [cos(a) * 0.665 * k + dx, sin(a) * 0.41 * k], ty = s * 0.012;
      const rows = [[0.8, 0], [0.98, 0.05], [1.0, 0.1], [0.96, 0.125], [0.88, 0.12], [0.82, 0.075], [0.5, 0.06]]; skin(g, rows.length, m, (i, j) => { const [x, z] = ell(rows[i][0], mix(a0, a1, j / (m - 1))); return [x, rows[i][1] + (rows[i][1] > 0.02 ? ty * 0.5 + 0.005 : 0), z]; }, { tile: 'worn', T: 0.9, out: (p, i) => (i < 3 ? [p[0], 0.05, p[2]] : i === 3 ? [0, 1, 0] : i === 4 ? [-p[0] * 0.5, 1, -p[2] * 0.5] : [-p[0] * 0.3, 1, -p[2] * 0.3]) });
      for (const a of [a0, a1]) { const id = [[0.8, 0], [0.98, 0.05], [0.99, 0.1], [0.96, 0.125], [0.88, 0.12], [0.82, 0.075], [0.3, 0.055], [0.3, 0]].map(([k, y]) => { const [x, z] = ell(k, a); return [x, y, z]; }); plateAny(g, id, s < 0 ? [1, 0, 0] : [-1, 0, 0], 'stone'); }
    });
    // the pool in it, with the keepers' seal pressed into it while it was soft
    const L = new Lump(151); L.put((x, y, z) => max((hypot(x / 0.56, z / 0.33) - 1) * 0.33, abs(y - 0.055) - 0.045 - 0.006 * sin(x * 13 + z * 7)), [-0.57, 0, -0.34], [0.57, 0.12, 0.34], 0.03);
    const T = [[-0.42, 0.03, 0.085, 0.12], [-0.3, -0.16, 0.075, 0.17], [-0.24, 0.12, 0.07, 0.07], [0.42, -0.12, 0.08, 0.14], [0.32, 0.12, 0.065, 0.06], [-0.05, -0.24, 0.06, 0.09]]; T.forEach(([x, z, r, h]) => L.stump([x, 0.06, z], r, h + 0.03, { crater: 0.7, k: 0.05 })); L.drip([-0.63, 0.13, 0.06], 0.13, 0.04).run([[-0.5, 0.1, 0.05], [-0.62, 0.135, 0.06]], 0.045, 0.04).blob([-0.67, 0.01, 0.07], [0.02, 0.03, 0.09], 0.03).run([[0.02, 0.1, 0.3], [0.02, 0.13, 0.38], [0.02, 0.04, 0.42]], 0.045, 0.04);
    L.cut([0, 0.002, 0], [0, -1, 0]).cut([0, 0, 0.425], [0, 0, 1]).cut([-0.68, 0, 0], [-1, 0, 0]).cast(g, { cell: 0.024, tris: 780, tile: 'oldwax', look: waxed(0, 0.2, 0.16), T: 0.7 });
    g.at({ p: [0.06, 0.1, 0.04], r: [0.03, 0.3, 0.02] }, () => { g.lathe([[0.155, -0.01], [0.16, 0.012], [0.145, 0.026], [0.128, 0.022]], { n: 14, tile: 'wax', T: 0.6 }); const o = g.v([0, 0.012, 0], [0, 1, 0], g.uv('seal', 0.5, 0.5), { c: 1.12 }), id = times(14, (k) => { const a = (k / 14) * TAU; return g.v([sin(a) * 0.13, 0.02, cos(a) * 0.13], [0, 1, 0], g.uv('seal', 0.5 + sin(a) * 0.46, 0.5 + cos(a) * 0.46), { c: 1.1 }); }); id.forEach((v, i) => g.tri(o, v, id[(i + 1) % 14])); });
    // what is left of the wicks: black, and curled over
    T.forEach(([x, z, r, h], i) => { const y = 0.07 + h; g.at({ p: [x, y - r * 0.35, z], r: [0, i * 1.3, 0] }, () => { g.tube(curve([[0, -0.02, 0], [0, 0.045, 0], [0.025, 0.085, 0], [0.06, 0.08, 0.01], [0.062, 0.05, 0.015]], 3), (t) => mix(0.012, 0.008, t), { n: 4, tile: 'char' }); g.lathe([[r * 0.52, 0.018], [0, 0.0]], { n: 7, tile: 'char', T: 0.5, c: 1.2 }); }); });
    g.at({ p: [0.44, 0.24, -0.12] }, () => g.tube(curve([[0, -0.05, 0], [0.01, 0.02, 0], [-0.02, 0.075, 0.01]], 3), 0.01, { n: 4, tile: 'char', cap: true }));
  }, { origin: 'base', reach: 0.2, deep: 0.55 });
}
// a flat outline anywhere: clipped in the plane it is most square to
export function plateAny(g, P, n, tile, { T = 1, c = 1 } = {}) { const k = [0, 1, 2].sort((a, b) => abs(n[b]) - abs(n[a]))[0], [u, v] = [0, 1, 2].filter((i) => i !== k), E = ears(P.map((p) => [p[u], p[v]])), lo = [u, v].map((i) => min(...P.map((p) => p[i]))), id = P.map((p) => g.v(p, n, g.uv(tile, min(1, (p[u] - lo[0]) / T), min(1, (p[v] - lo[1]) / T)), { c })); for (const t of E) g.tri(id[t[0]], id[t[1]], id[t[2]]); }

export const LAMPS_C = [moulds, vat, tapers, keepersLadder, lantern, remains];
