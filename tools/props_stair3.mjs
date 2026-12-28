// The Choir Stair, batch C: who sang here. Stalls, books, a glazier's tray, what fell. The brief is in concept-art/realms/lamps-and-choir.
import { PI, TAU, abs, add, cos, cross, curve, hypot, max, min, mix, sin, spiral, sub, unit } from './propkit.mjs';
import { RIB, SQUARE, both, ears, ease, fold, plate, pointed, rivet, skin, socket, sweep, times } from './propkit2.mjs';
import { GOLD, OLD, PB, arc, broken, flat, needle, pane } from './props_stair.mjs';

const ST = { tile: 'stone', T: 1.3 }, OAK = { tile: 'oak', T: 1 };
const turned = (rows) => (g, p, o = {}) => g.at({ p, ...o }, () => g.lathe(rows, { n: 7, ...OAK }));
// Many corners cut from one flat pane, lying down: P in x and z, y its height
export function shard(g, P, y, h, key, { c = 1.1, tilt = [0, 0, 0], p = [0, 0, 0] } = {}) { g.at({ p: [p[0], y, p[2] ?? 0], r: tilt }, () => { const lo = [0, 1].map((k) => min(...P.map((q) => q[k]))), hi = [0, 1].map((k) => max(...P.map((q) => q[k]))), uv = (q) => g.uv(key, mix(0.15, 0.85, (q[0] - lo[0]) / (hi[0] - lo[0])), mix(0.15, 0.85, (q[1] - lo[1]) / (hi[1] - lo[1]))), E = ears(P); for (const [yy, s] of [[h, 1], [0, -1]]) { const id = P.map((q) => g.v([q[0], yy, q[1]], [0, s, 0], uv(q), { c })); for (const t of E) g.tri(id[t[0]], id[t[1]], id[t[2]]); } P.forEach((q, i) => { const r = P[(i + 1) % P.length], n = unit([(r[1] - q[1]), 0, -(r[0] - q[0])]), m = [0, 1].map((k) => P.reduce((o, v) => o + v[k], 0) / P.length), f = (q[0] - m[0]) * n[0] + (q[1] - m[1]) * n[2] < 0 ? n.map((v) => -v) : n; g.quad([[q[0], h, q[1]], [q[0], 0, q[1]], [r[0], 0, r[1]], [r[0], h, r[1]]], [q, q, r, r].map(uv), { n: f, c: c * 1.2 }); }); }); }

function pew(make) {
  make('stair', 'stairPew', (g) => {
    g.box([0, 0.05, 0.03], [2, 0.1, 0.84], { ...ST, bevel: 0.02, cuts: 2 }).box([0, 0.115, 0.03], [1.9, 0.03, 0.78], { ...OAK, bevel: 0.01 });
    // the ends: cut out like the scroll of a fiddle, far bigger than they need to be
    both((s) => {
      const P = [[0.44, 0.13], [0.42, 0.42], [0.34, 0.5], [0.36, 0.64], [0.44, 0.72], [0.45, 0.84], [0.38, 0.92], [0.28, 0.9], [0.2, 0.82], [0.1, 0.88], [0.02, 1.05], [-0.06, 1.3], [-0.1, 1.5], [-0.2, 1.62], [-0.33, 1.62], [-0.41, 1.52], [-0.4, 0.13]]; g.at({ p: [s * 0.925, 0, 0], r: [0, -PI / 2, 0] }, () => plate(g, P, -0.045, 0.045, { ...OAK, bevel: 0.014 }));
      for (const z of [1, -1]) { const x = s * 0.925 + z * 0.05; g.tube(spiral([0.0, 0], 2.6, 0.62, 1.35, 0, 16).map(([a, b]) => [x, 0.79 + b * 0.62, 0.37 + a * 0.62]), (t) => mix(0.018, 0.028, t), { n: 5, ...GOLD }); g.tube(spiral([0, 0], -0.7, 0.55, -1.3, 0, 16).map(([a, b]) => [x, 1.42 + b * 0.55, -0.34 + a * 0.55]), (t) => mix(0.016, 0.026, t), { n: 5, ...GOLD }); }
      needle(g, [s * 0.925, 1.58, -0.26], 0.085, 0.12, { crockets: 0 });
    });
    // two places. Each back stands on thin colonnettes, a hand's breadth clear of the panel behind it
    g.box([0, 1.39, -0.36], [1.8, 0.09, 0.12], { ...OAK, bevel: 0.02 }).box([0, 0.34, -0.37], [1.8, 0.09, 0.08], { ...OAK, bevel: 0.015 }); for (let i = 0; i <= 4; i++) g.box([-0.9 + i * 0.45, 0.86, -0.38], [0.05, 0.98, 0.05], { ...OAK, bevel: 0.01 });
    g.box([0, 1.465, -0.33], [1.8, 0.05, 0.2], { ...OAK, bevel: 0.015 }).box([0, 1.425, -0.255], [1.8, 0.02, 0.035], { ...GOLD, bevel: 0.006 });
    for (const cx of [-0.46, 0.46]) {
      const arch = times(11, (i) => pointed(0.34, 1.02, 0.55, cx)(i / 10)); sweep(g, [[cx - 0.34, 0.5, -0.2], ...arch.map(([x, y]) => [x, y, -0.2]), [cx + 0.34, 0.5, -0.2]], RIB(0.055, 0.06), { ...OAK, tile: 'oak' }); plate(g, [[cx - 0.32, 0.52], [cx + 0.32, 0.52], ...times(9, (i) => pointed(0.32, 0.92, 0.45, cx)(1 - i / 8)).map(([x, y]) => [x, y])], -0.215, -0.185, { tile: 'leather', T: 0.8, bevel: 0.008 });
      for (const s of [-1, 1]) g.box([cx + s * 0.34, 1.36, -0.27], [0.04, 0.04, 0.16], { ...OAK, bevel: 0.008 });
      // one seat tipped up, so that the carving underneath looks out; the other down
      const up = cx > 0, hinge = [cx, 0.5, -0.17]; g.at({ p: hinge, r: [up ? -1.25 : 0, 0, 0] }, () => { g.box([0, 0, 0.23], [0.76, 0.055, 0.44], { ...OAK, bevel: 0.016 }); g.at({ p: [0, -0.03, 0.24], r: [PI, 0, 0] }, () => { g.lathe([[0.15, 0], [0.13, 0.04], [0.05, 0.12], [0, 0.13]], { n: 8, ...OAK }); both((s) => { g.tube(spiral([s * 0.14, 0], s > 0 ? 0.3 : PI - 0.3, 0.42, s * 0.9, 0, 10).map(([x, z]) => [x, 0.035, z * 0.8]), (t) => mix(0.032, 0.02, t), { n: 5, ...OLD }); }); }); }); both((s) => g.at({ p: [cx + s * 0.39, 0.5, -0.17], r: [0, 0, PI / 2] }, () => g.lathe([[0, -0.03], [0.035, -0.025], [0.035, 0.025], [0, 0.03]], { n: 8, ...GOLD })));
    }
    // the arm between them, worn to a shine at the end
    g.at({ p: [0, 0, 0], r: [0, -PI / 2, 0] }, () => plate(g, [[0.36, 0.13], [0.34, 0.5], [0.4, 0.66], [0.33, 0.78], [0.1, 0.76], [-0.3, 0.86], [-0.34, 0.13]], -0.035, 0.035, { ...OAK, bevel: 0.012 })); turned([[0, 0], [0.06, 0.01], [0.07, 0.05], [0.04, 0.09], [0, 0.1]])(g, [0, 0.72, 0.32]);
    g.box([0, 0.3, 0.2], [1.82, 0.05, 0.05], { ...OAK, bevel: 0.01 });
  }, { origin: 'base', reach: 0.4, deep: 0.55 });
}

// A gathering of parchment, from the gutter outwards: s, which side; h, how thick; curl, how far its edge has lifted
export const leaf = (g, s, x0, w, d, y, h, curl, key, skew) => g.at({ p: [0, y, 0], r: [0, skew, 0] }, () => {
  const n = 7, top = (i, j) => { const t = i / n; return [s * mix(x0, x0 + w, t), h + 0.045 * sin(PI * min(1, t * 1.25)) * (h > 0.02 ? 1 : 0.6) + curl * max(0, t - 0.55) ** 2, (j - 0.5) * d]; }; skin(g, n + 1, 2, top, { uv: (i, j) => g.uv(key, s > 0 ? i / n : 1 - i / n, j), out: () => [0, 1, 0], c: 1.1 }); for (const j of [0, 1]) skin(g, n + 1, 2, (i, k) => { const p = top(i, j); return k ? p : [p[0], max(0, p[1] - h - 0.01), p[2]]; }, { uv: (i, k) => g.uv('leaves', i / n, 1 - k), out: () => [0, 0, j ? 1 : -1] }); skin(g, 2, 2, (i, k) => { const p = top(n, i); return k ? p : [p[0], p[1] - h - 0.012, p[2]]; }, { uv: (i, k) => g.uv('leaves', i, 1 - k), out: () => [s, 0, 0] }); skin(g, n + 1, 2, (i, j) => add(top(i, j), [0, -h - 0.011, 0]), { tile: 'ivory', out: () => [0, -1, 0], c: 0.7 });
});
function folio(make) {
  make('stair', 'stairFolio', (g) => {
    // boards under it, spine broken: the two halves lie at angles of their own
    both((s) => g.at({ p: [s * 0.02, 0, 0], r: [0, s * -0.04, s * 0.05] }, () => { g.box([s * 0.225, 0.022, 0], [0.46, 0.03, 0.655], { tile: 'leather', T: 0.7, bevel: 0.01 }); for (const z of [-0.29, 0.29]) g.box([s * 0.42, 0.027, z], [0.075, 0.04, 0.075], { ...GOLD, bevel: 0.012 }); }));
    // the back of the binding, fat as an arm, its cords showing
    skin(g, 2, 7, (i, j) => { const a = mix(-0.2, PI + 0.2, j / 6); return [cos(a) * 0.055, 0.006 + sin(a) * 0.05, i ? 0.325 : -0.325]; }, { tile: 'leather', T: 0.6, out: (p) => [p[0], p[1] + 0.01, 0] }); for (const z of [-0.2, 0, 0.2]) g.tube(times(7, (i) => { const a = (i / 6) * PI; return [cos(a) * 0.062, 0.008 + sin(a) * 0.056, z]; }), 0.012, { n: 4, tile: 'ivory' });
    // gatherings of parchment in steps: each leaf block shorter than the one below it, the top ones curling
    leaf(g, -1, 0.012, 0.4, 0.61, 0.045, 0.034, 0, 'score', 0.02); leaf(g, -1, 0.01, 0.375, 0.58, 0.088, 0.026, 0.1, 'score', -0.03); leaf(g, -1, 0.01, 0.33, 0.56, 0.12, 0.012, 0.55, 'score', 0.05);
    leaf(g, 1, 0.012, 0.405, 0.61, 0.045, 0.024, 0, 'score', -0.015); leaf(g, 1, 0.01, 0.36, 0.585, 0.078, 0.016, 0.3, 'score', 0.04);
    // one sheet has come away and slid off
    leaf(g, 1, 0.12, 0.34, 0.5, 0.099, 0.003, 0.4, 'score', -0.24);
    // the ribbon: out of the gutter, over a corner, down on to the floor
    const P = curve([[0.02, 0.135, -0.24], [-0.1, 0.176, -0.02], [-0.25, 0.186, 0.14], [-0.355, 0.182, 0.262], [-0.41, 0.1, 0.32], [-0.425, 0.03, 0.338], [-0.445, 0.012, 0.34]], 3); skin(g, P.length, 2, (i, j) => { const D = unit(sub(P[min(P.length - 1, i + 1)], P[max(0, i - 1)])), X = unit(cross([0, 1, 0.2], D)); return add(P[i], X, (j - 0.5) * 0.05); }, { uv: (i, j) => g.uv('ribbon', j, fold(i / 7)), out: (p, i) => (i > 13 ? [-1, 0.6, 1] : [0, 1, 0]), thin: 1, c: 1.1 });
  }, { origin: 'base', reach: 0.15, deep: 0.5 });
}

function tools(make) {
  make('stair', 'stairTools', (g) => {
    // a shallow tray of dark wood with brass at its corners
    g.box([0, 0.018, 0], [1.04, 0.036, 0.64], { ...OAK, bevel: 0.006, c: 0.75 }); for (const z of [-0.33, 0.33]) g.box([0, 0.07, z], [1.09, 0.14, 0.035], { ...OAK, bevel: 0.01 }); both((s) => { g.box([s * 0.53, 0.07, 0], [0.035, 0.14, 0.64], { ...OAK, bevel: 0.01 }); for (const z of [-0.325, 0.325]) g.box([s * 0.525, 0.07, z], [0.052, 0.147, 0.052], { ...GOLD, bevel: 0.01 }); g.tube(curve([[s * 0.545, 0.1, -0.09], [s * 0.548, 0.16, -0.05], [s * 0.548, 0.16, 0.05], [s * 0.545, 0.1, 0.09]], 3), 0.011, { n: 5, ...OLD }); });
    // offcuts of glass in a fan, like a hand of cards: blue, violet and pearl. None of them red
    const o = [-0.42, 0.24]; times(9, (i) => { const a = mix(-0.08, 1.32, i / 8), l = [0.48, 0.44, 0.5, 0.41, 0.46, 0.36, 0.4, 0.34, 0.37][i], w = [0.06, 0.075, 0.055, 0.08, 0.06, 0.075, 0.06, 0.07, 0.055][i], q = (d, e) => [o[0] + cos(a) * d - sin(a) * e, o[1] - sin(a) * d - cos(a) * e]; shard(g, [q(0.05, -w * 0.3), q(l * 0.8, -w), q(l, -w * (i % 2 ? 0.2 : 0.9)), q(l * (i % 2 ? 0.92 : 0.84), w * 0.95), q(0.05, w * 0.3)], 0.045 + i * 0.0105, 0.011, ['blue', 'violet', 'pearl', 'blue', 'pearl', 'violet', 'blue', 'violet', 'pearl'][i], { c: 1.15 }); });
    rivet(g, [o[0] + 0.02, 0.145, o[1] - 0.02], [0, 1, 0], 0.026, 'lead'); // the weight that keeps the fan
    // lead: a coil, and strips cut from it with their channel showing
    g.at({ p: [0.36, 0.05, -0.17] }, () => g.tube(times(30, (i) => { const a = (i / 29) * TAU * 2.3, r = mix(0.045, 0.13, i / 29); return [cos(a) * r, 0.012 + 0.003 * (i % 2), sin(a) * r]; }), 0.014, { n: 4, ...PB })); for (const [x, z, a, l] of [[0.24, 0.1, 0.35, 0.44], [0.28, 0.17, 0.22, 0.46], [0.22, 0.24, 0.05, 0.4]]) g.at({ p: [x, 0.05, z], r: [0, a, 0] }, () => { for (const y of [0, 0.022]) g.box([0, y, 0], [l, 0.007, 0.026], { ...PB, bevel: 0.002 }); g.box([0, 0.011, 0], [l, 0.016, 0.007], { ...PB, bevel: 0 }); });
    // running pliers, jaws open, thrown across the rim
    g.at({ p: [0.33, 0.158, 0.03], r: [0.05, 0.75, 0.02] }, () => { both((s) => { g.tube(curve([[0.02, 0, s * 0.012], [0.1, 0, s * 0.045], [0.24, 0.0, s * 0.055], [0.31, 0.0, s * 0.04]], 3), (t) => mix(0.014, 0.018, t), { n: 6, tile: 'leather', T: 0.4, cap: true }); plate(g, [[-0.14, s * 0.052], [-0.13, s * 0.02], [-0.03, s * 0.006], [0.03, s * -0.012], [0.04, s * 0.014], [-0.03, s * 0.042]].map(([x, y]) => [x, y]), -0.001, 0.001, { ...PB, bevel: 0 }); g.box([-0.08, 0, s * 0.03], [0.13, 0.026, 0.022], { ...PB, bevel: 0.006 }); }); rivet(g, [0.005, 0.012, 0], [0, 1, 0], 0.02, 'brass'); });
    // chips, all of them inside the tray
    times(9, (i) => { const x = -0.05 + g.R(-0.4, 0.5), z = g.R(-0.26, 0.24), r = g.R(0.014, 0.026), a = g.R(TAU); if (x < -0.05 && z > -0.1) return; shard(g, times(3, (k) => { const b = a + k * 2.1; return [x + cos(b) * r, z + sin(b) * r * 1.5]; }), 0.037, 0.008, ['blue', 'violet', 'pearl'][i % 3]); });
    // and one long piece stood against the rim, waiting to be cut
    g.at({ p: [0.02, 0.05, -0.29], r: [-0.16, 0, 0] }, () => { plate(g, [[-0.34, 0], [0.2, 0], [0.24, 0.1], [0.02, 0.17], [-0.3, 0.12]], 0, 0.011, { tile: 'pearl', T: 0.6, bevel: 0.002, c: 1.05 }); });
  }, { origin: 'base', reach: 0.15, deep: 0.5 });
}

function tracery(make) {
  make('stair', 'stairShard', (g) => {
    // a third of a small rose, lying where it landed: it rests on its own broken edge
    g.at({ p: [0.02, 0.215, 0.06], r: [-0.95, 0.12, -0.34] }, () => {
      const R = 0.95, c = [0.05, -0.62], a0 = -0.86, a1 = 0.86, st = { ...ST, T: 1.1 };
      sweep(g, arc(R, a0, a1, 14, c), [[-0.075, 0.07], [0.02, 0.1], [0.085, 0.06], [0.085, -0.06], [0.02, -0.1], [-0.075, -0.07]], st); sweep(g, arc(R - 0.1, a0 + 0.04, a1 - 0.06, 14, c), SQUARE(0.03, 0.09), GOLD);
      const pt = (r, a) => [c[0] + sin(a) * r, c[1] + cos(a) * r];
      // spokes towards a middle that is not there any more
      for (const [a, r] of [[-0.5, 0.36], [0.02, 0.5], [0.52, 0.62]]) { sweep(g, [[...pt(R - 0.05, a), 0], [...pt(r, a), 0]], RIB(0.07, 0.12), { ...st, cap: false }); broken(g, [...pt(r, a), 0], [0.055, 0.05, 0.065], 50 + Math.round(r * 10), { tris: 26 }); }
      // one petal whole, its lead round it; in the other bay only teeth
      const m = -0.24, P = times(14, (i) => { const u = (i / 14) * TAU, r = 0.64 + 0.2 * cos(u), w = 0.155 * sin(u) * (1 + 0.25 * cos(u)); const [x, y] = pt(r, m); return [x + cos(m) * w, y - sin(m) * w]; }); pane(g, P, 'violet', 0, { belly: 0.03, c: 1.15 }); const id = P.map((p) => [...p, -0.012]); { const lo = [0, 1].map((k) => min(...P.map((p) => p[k]))), hi = [0, 1].map((k) => max(...P.map((p) => p[k]))), v = id.map((p) => g.v(p, [0, 0, -1], g.uv('violet', (p[0] - lo[0]) / (hi[0] - lo[0]), (p[1] - lo[1]) / (hi[1] - lo[1])), { c: 0.95 })); for (const t of ears(P)) g.tri(v[t[0]], v[t[1]], v[t[2]]); } sweep(g, flat(P), RIB(0.035, 0.055), { ...PB, closed: true });
      for (const [a, l, k] of [[0.14, 0.14, 'violet'], [0.24, 0.2, null], [0.33, 0.1, 'blue'], [0.42, 0.16, null], [0.64, 0.12, null], [0.74, 0.17, 'blue'], [-0.62, 0.1, null], [-0.74, 0.15, null]]) { const p = pt(R - 0.1, a), q = pt(R - 0.1 - l, a + 0.05 * (k ? 1 : -1)); sweep(g, [[...p, 0], [...q, 0.01]], RIB(0.024, 0.035), { ...PB, size: (t) => mix(1, 0.45, t) }); if (k) plate(g, [pt(R - 0.1, a + 0.02), pt(R - 0.1 - l * 0.8, a + 0.045), pt(R - 0.1, a + 0.09)], -0.005, 0.005, { tile: k, T: 0.4, bevel: 0.001 }); }
      for (const [a, s] of [[a0, -1], [a1, 1]]) broken(g, [...pt(R, a + s * 0.01), 0], [0.1, 0.09, 0.1], 60 + s, { tris: 36 });
    });
    broken(g, [0.12, 0.1, -0.36], [0.24, 0.12, 0.12], 77, { tris: 40, tile: 'stone', cuts: [[[0, 0.002, 0], [0, -1, 0]]] }); // it leans on this
    // what broke off when it came down
    for (const [x, z, r, s] of [[0.72, 0.28, 0.1, 71], [-0.62, 0.32, 0.075, 72], [0.42, 0.37, 0.05, 73], [-0.75, -0.2, 0.06, 74]]) broken(g, [x, r * 0.62, z], [r, r * 0.75, r * 0.85], s, { tris: 26, tile: s % 2 ? 'stone' : 'core', cuts: [[[0, 0.002, 0], [0, -1, 0]]] });
    for (let i = 1; i < g.p.length; i += 3) g.p[i] = max(0, g.p[i]); // it all lies flat on the floor
  }, { origin: 'base', reach: 0.35, deep: 0.5 });
}

function bellows(make) {
  make('stair', 'stairBellows', (g) => {
    g.box([-0.05, 0.05, 0], [1.6, 0.1, 1.1], { ...OAK, bevel: 0.02, cuts: 1 }); both((z) => g.box([-0.05, 0.13, z * 0.46], [1.56, 0.07, 0.1], { ...OAK, bevel: 0.015 }));
    const hinge = [0.62, 0.26], tilt = 0.5, board = (t) => (u) => [hinge[0] - cos(t) * u, hinge[1] + sin(t) * u]; // boards open from the low end like a fan
    const slab = (t, h, tile, o = 0) => g.at({ p: [hinge[0], hinge[1], 0], r: [0, 0, -t] }, () => g.box([-0.7, o, 0], [1.42, h, 1.0], { tile, T: 1, bevel: 0.016 })); slab(0.015, 0.075, 'oak', -0.03); slab(tilt, 0.08, 'oak', 0.045);
    // the leather between: four folds, each a wedge, standing out past the boards
    const F = 4, W = 0.45, L = 1.36, ringAt = (t, k) => { const B = board(t); const p = (u, z) => [...B(u), z]; return [p(0.03, W * k * 0.96), p(L * 0.5, W * k), p(L * (k > 1 ? 1.045 : 0.96), W * k), p(L * (k > 1 ? 1.06 : 0.955), 0), p(L * (k > 1 ? 1.045 : 0.96), -W * k), p(L * 0.5, -W * k), p(0.03, -W * k * 0.96)]; }, S = times(F * 2 + 1, (i) => ringAt(mix(0.05, tilt - 0.02, i / (F * 2)), i % 2 ? 1.13 : 0.93));
    skin(g, S.length, 7, (i, j) => S[i][j], { tile: 'leather', T: 0.9, sharp: true, out: (p) => [p[0] < -0.55 ? -1 : 0, 0, p[2]], c: (i) => (i % 2 ? 1.27 : 0.7) }); for (let i = 1; i < S.length; i += 2) g.tube(S[i], 0.013, { n: 4, tile: 'leather', c: 0.75 });
    // bands of brass across the top board, a weight on it: tuned stone, held by a strap
    g.at({ p: [hinge[0], hinge[1], 0], r: [0, 0, -tilt] }, () => { for (const u of [0.2, 1.2]) { g.box([-u, 0.09, 0], [0.09, 0.022, 1.02], { ...GOLD, bevel: 0.006 }); for (const z of [-0.42, 0, 0.42]) rivet(g, [-u, 0.1, z], [0, 1, 0], 0.022, 'brass'); } g.box([-0.72, 0.15, 0.08], [0.42, 0.13, 0.36], { ...ST, bevel: 0.03 }); g.box([-0.72, 0.155, 0.08], [0.07, 0.145, 0.385], { ...OLD, bevel: 0.01 }); });
    // a wide bronze duct at the low end: where the wind goes
    g.box([0.66, 0.25, 0], [0.14, 0.34, 0.74], { ...OAK, bevel: 0.02 }); skin(g, 6, 9, (i, j) => { const t = i / 5, a = (j / 8) * TAU + PI / 8, w = mix(0.33, 0.17, ease(0, 0.6, t)) * (t > 0.95 ? 1.18 : 1), h = mix(0.15, 0.165, t) * (t > 0.95 ? 1.18 : 1); return [mix(0.72, 0.985, t), 0.255 + sin(a) * h, cos(a) * w]; }, { ...OLD, out: (p) => [0, p[1] - 0.255, p[2]] }); skin(g, 2, 9, (i, j) => { const a = (j / 8) * TAU + PI / 8, k = i ? 0.8 : 1.18; return [0.985, 0.255 + sin(a) * 0.165 * k, cos(a) * 0.17 * k]; }, { ...GOLD, out: () => [1, 0, 0], c: 1.15 }); skin(g, 2, 9, (i, j) => { const a = (j / 8) * TAU + PI / 8, k = i ? 0.7 : 0.8; return [i ? 0.76 : 0.985, 0.255 + sin(a) * 0.165 * k, cos(a) * 0.17 * k]; }, { tile: 'hollow', T: 0.6, out: (p) => [0, 0.255 - p[1], -p[2]], c: (i) => (i ? 0.5 : 1.2) }); { const o = g.v([0.76, 0.255, 0], [1, 0, 0], g.uv('hollow', 0.5, 0.5), { c: 0.4 }), v = times(8, (j) => { const a = (j / 8) * TAU + PI / 8; return g.v([0.76, 0.255 + sin(a) * 0.12, cos(a) * 0.125], [1, 0, 0], g.uv('hollow', 0.4, 0.5), { c: 0.4 }); }); v.forEach((q, j) => g.tri(o, q, v[(j + 1) % 8])); }
    // the handle at the tall end, a strut to keep it from falling
    { const b = board(tilt)(1.42), q = [b[0] - 0.02, b[1] + 0.05]; g.tube([[q[0] + 0.08, q[1] - 0.03, -0.12], [q[0] - 0.1, q[1] + 0.03, -0.12], [q[0] - 0.1, q[1] + 0.03, 0.12], [q[0] + 0.08, q[1] - 0.03, 0.12]], 0.024, { n: 6, ...OLD }); both((s) => g.bar([b[0] + 0.12, 0.12, s * 0.51], [b[0] + 0.1, b[1] - 0.03, s * 0.49], 0.045, { tile: 'oak' })); }
    socket(g, 'wind', [0.98, 0.255, 0], { out: [1, 0, 0] });
  }, { origin: 'base', reach: 0.35, deep: 0.55 });
}

function flowers(make) {
  make('stair', 'stairFlowers', (g) => {
    // a cracked corner of stone, earth in the crack
    g.box([-0.22, -0.09, 0.13], [0.66, 0.18, 0.26], { ...ST, bevel: 0.025 }).box([0.32, -0.075, 0.1], [0.36, 0.15, 0.2], { ...ST, tile: 'veined', bevel: 0.025 }).box([-0.12, -0.24, 0.08], [0.5, 0.14, 0.16], { ...ST, bevel: 0.03 }); broken(g, [0.13, -0.08, 0.2], [0.11, 0.075, 0.09], 81, { tris: 34, cuts: [[[0, 0, 0], [0, 1, 0]]] }); broken(g, [-0.42, -0.21, 0.16], [0.09, 0.08, 0.07], 82, { tris: 26 });
    // stems: one long fall, two short ones, a stray
    const stems = [[[0.05, -0.02, 0.18], [0.0, -0.05, 0.36], [-0.14, -0.45, 0.42], [-0.18, -0.95, 0.36], [-0.07, -1.35, 0.33], [-0.12, -1.74, 0.3]], [[0.08, -0.02, 0.2], [0.18, -0.06, 0.38], [0.24, -0.4, 0.42], [0.16, -0.78, 0.38], [0.2, -1.02, 0.36]], [[-0.02, -0.02, 0.2], [-0.24, -0.02, 0.38], [-0.42, -0.26, 0.42], [-0.46, -0.6, 0.36]], [[0.12, -0.02, 0.16], [0.4, -0.02, 0.3], [0.5, -0.2, 0.32], [0.49, -0.42, 0.28]], [[-0.1, -0.55, 0.42], [-0.3, -0.8, 0.44], [-0.36, -1.1, 0.4], [-0.32, -1.3, 0.38]]], at = (P, t) => { const k = t * (P.length - 1), i = min(P.length - 2, Math.floor(k)); return P[i].map((v, q) => mix(v, P[i + 1][q], k - i)); };
    const C = stems.map((P) => curve(P, 4)); C.forEach((P) => g.tube(P, (t) => mix(0.017, 0.007, t), { n: 4, tile: 'oak', T: 0.6 }));
    const tuft = (o, s, key, a) => { const p = [o[0], min(o[1], -s * 0.95), o[2]], X = [cos(a) * s, 0.06 * s, sin(a) * s], Y = [0.25 * s * sin(a), s * 0.92, -0.35 * s]; g.card(p, X, Y, key, { n: (u, v) => unit([u * 0.7, 0.35 + v * 0.6, 0.9]), c: g.R(0.78, 0.98) }); };
    const place = [[0, 0.16, 0.2, 'bloom'], [0, 0.3, 0.19, 'bloom2'], [0, 0.4, 0.2, 'bloom'], [0, 0.62, 0.15, 'bloom2'], [0, 0.7, 0.15, 'bloom'], [0, 0.86, 0.11, 'bloom2'], [0, 0.96, 0.08, 'bloom2'], [1, 0.22, 0.18, 'bloom'], [1, 0.44, 0.17, 'bloom2'], [1, 0.62, 0.13, 'bloom'], [1, 0.94, 0.09, 'bloom2'], [2, 0.3, 0.15, 'bloom'], [2, 0.55, 0.15, 'bloom2'], [2, 0.92, 0.09, 'bloom'], [3, 0.4, 0.13, 'bloom2'], [3, 0.88, 0.09, 'bloom'], [4, 0.45, 0.11, 'bloom'], [4, 0.95, 0.08, 'bloom2']];
    place.forEach(([k, t, s, key], i) => { const p = at(C[k], t), a = ((i * 0.9) % 1.4) - 0.7; tuft(p, s, key, a); tuft(add(p, [0.01, -0.02, 0.012]), s * 0.86, i % 3 ? key : 'leafage', a + PI / 2.2); if (i % 2) tuft(add(p, [0, 0.03, -0.03]), s * 1.05, 'leafage', a - 0.6); });
    for (const [x, z, s] of [[0.05, 0.2, 0.17], [-0.16, 0.24, 0.15], [0.26, 0.2, 0.14]]) { tuft([x, -0.06, z + 0.08], s, 'leafage', 0.2); g.card([x, -0.012, z], [s, 0, 0], [0, -0.0, -s * 0.8], x < 0 ? 'bloom2' : 'bloom', { n: [0, 1, 0.3], c: 0.9 }); }
  }, { origin: 'edge', ground: false, reach: 0.3, deep: 0.45 });
}

export const STAIR_C = [pew, folio, tools, tracery, bellows, flowers];
