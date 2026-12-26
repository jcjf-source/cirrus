// Two more pieces of the Halcyon Shelf for tools/props.mjs: what the Other Guest stands in, after his own painting, and the Fountain Mason's wall.
import { TAU, PI, cos, curve, min, sin } from './propkit.mjs';

const ring = (r, a, y) => [sin(a) * r, y, cos(a) * r];
const both = (f) => { f(-1); f(1); };
// a painted strip laid round part of a ring, `laps` times over. rows: [radius, height, how far down the strip]
function strip(g, key, rows, a0, a1, segs, laps, c = 1) {
  for (let i = 0; i < segs; i++) {
    const A = a0 + ((a1 - a0) * i) / segs, B = a0 + ((a1 - a0) * (i + 1)) / segs, u0 = ((i * laps) / segs) % 1, u1 = u0 + laps / segs;
    for (let j = 1; j < rows.length; j++) {
      const [r0, y0, v0] = rows[j - 1], [r1, y1, v1] = rows[j], l = Math.hypot(r1 - r0, y1 - y0), n = (a) => [(sin(a) * (y1 - y0)) / l, (r0 - r1) / l, (cos(a) * (y1 - y0)) / l];
      g.quad([ring(r0, A, y0), ring(r0, B, y0), ring(r1, B, y1), ring(r1, A, y1)], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => g.uv(key, min(u, 1), v)), { n: [n(A), n(B), n(B), n(A)], c });
    }
  }
}
// quicksilver that has run over an edge: a painted film laid along the stone, from the pool to where it hangs clear of it
const OVER = [[2.07, 0.925], [2.043, 1.0], [2.043, 1.08], [2.07, 1.117], [2.16, 1.116], [2.3, 1.106], [2.55, 1.106], [2.86, 1.106], [2.902, 1.094], [2.915, 1.06], [2.917, 0.88], [2.914, 0.7], [2.91, 0.52]];
function film(g, a, key, turned, wide = 0.6) {
  const L = [0], n = 6, m = OVER.length; OVER.forEach((p, i) => i && L.push(L[i - 1] + Math.hypot(p[0] - OVER[i - 1][0], p[1] - OVER[i - 1][1])));
  const id = OVER.map(([r, y], i) => { const q = OVER[Math.max(0, i - 1)], s = OVER[min(m - 1, i + 1)], d = Math.hypot(s[0] - q[0], s[1] - q[1]), N = [(q[1] - s[1]) / d, (s[0] - q[0]) / d];
    return Array.from({ length: n + 1 }, (_, k) => { const u = k / n, A = a + ((u - 0.5) * wide) / 2.75; return g.v(ring(r, A, y), [sin(A) * N[0], N[1], cos(A) * N[0]], g.uv(key, turned ? 1 - u : u, L[i] / L[m - 1]), { thin: 1, c: 1.15 }); }); });
  for (let i = 1; i < m; i++) for (let k = 0; k < n; k++) { g.tri(id[i - 1][k], id[i - 1][k + 1], id[i][k + 1]); g.tri(id[i - 1][k], id[i][k + 1], id[i][k]); }
}

// Open in the middle: he comes up through it and jumps out. His open hand comes down 2.0 to 2.5 from the middle, so the stone round it is that broad.
// The quicksilver stands at 0.93 and is a part by itself, with what has run over the edge; it is not called water, or js/realmprops.js would make ripples of its own on it
export function guestBasin(make) {
  const N = 8, HALF = 0.092; // piers, and half of one as an angle
  make('shelf', 'basin', (g) => {
    g.lathe([[2.99, 0], [2.99, 0.13], [2.99, 0.13], [2.93, 0.16], [2.88, 0.2], [2.8, 0.215], [2.8, 0.215], [2.73, 0.235]], { n: 48 });
    for (let i = 0; i < N; i++) {
      const a = (i * TAU) / N, b = TAU / N / 2;
      strip(g, 'guestFrieze', [[2.735, 0.225, 1], [2.735, 0.7, 0]], a - b + HALF * 0.8, a + b - HALF * 0.8, 6, 1, 1.02);
      g.at({ r: [0, a + b, 0] }, () => {
        g.box([0, 0.1, 2.77], [0.56, 0.2, 0.46], { bevel: 0.022, skip: '-y-z' }).box([0, 0.235, 2.755], [0.5, 0.09, 0.41], { bevel: 0.03, skip: '-y-z' });
        g.box([0, 0.55, 2.74], [0.42, 0.58, 0.36], { faces: { '+z': 'pier' }, bevel: 0.015, skip: '-y+y-z' });
        g.box([0, 0.815, 2.745], [0.46, 0.045, 0.41], { tile: 'gold', T: 0.7, bevel: 0.015, skip: '-z' });
        g.box([0, 0.9, 2.75], [0.54, 0.13, 0.45], { bevel: 0.04, skip: '+y-z' }).box([0, 1.02, 2.71], [0.6, 0.19, 0.55], { bevel: 0.03, skip: '-y' });
      });
    }
    g.lathe([[2.745, 0.69], [2.8, 0.7], [2.815, 0.72], [2.8, 0.74], [2.76, 0.75]], { n: 48, tile: 'gold', T: 0.7 });
    strip(g, 'eggs', [[2.765, 0.745, 1], [2.81, 0.8, 0.5], [2.87, 0.87, 0]], 0, TAU, 48, 16);
    g.course(2.1, 2.9, 0.865, 1.1, 24, { segs: 2 });
    // a lip of gold, and the wall going down into the quicksilver
    g.lathe([[2.17, 1.09], [2.165, 1.106], [2.12, 1.112], [2.07, 1.105], [2.05, 1.08], [2.05, 1.05], [2.05, 1.05], [2.09, 1.04]], { n: 48, tile: 'gold', T: 0.7 }).lathe([[2.08, 1.05], [2.08, 0.9]], { n: 48, tile: 'mended', c: 0.8 });
  }, { seed: 31, reach: 0.6, deep: 0.45 });
  make('shelf', 'basin', (g) => {
    const n = 48, R = 2.09, y = 0.93, uv = (r, a) => g.uv('quicksilver', 0.5 + (sin(a) * r) / R / 2, 0.5 + (cos(a) * r) / R / 2), v = (r, k, c) => g.v(ring(r, (k * TAU) / n, y), [0, 1, 0], uv(r, (k * TAU) / n), { c });
    const o = v(0, 0, 1.1), rows = [1.0, 1.75, R].map((r, j) => Array.from({ length: n + 1 }, (_, k) => v(r, k, [1.1, 1, 0.62][j]))); // it is darkest under the edge
    for (let k = 0; k < n; k++) { g.tri(o, rows[0][k], rows[0][k + 1]); for (let j = 0; j < 2; j++) { g.tri(rows[j][k], rows[j + 1][k], rows[j + 1][k + 1]); g.tri(rows[j][k], rows[j + 1][k + 1], rows[j][k + 1]); } }
    [[0.07, 0, 0], [0.75, 2, 0], [1.62, 1, 0], [3.2, 0, 1], [4.66, 2, 1]].forEach(([a, k, turned]) => film(g, a, 'spill' + k, turned));
  }, { part: 'quicksilver', deep: 0 });
}

// 3 wide, 0.95 deep, 1.55 high, alike from before and behind; the next one can stand right beside it
export function masonPanel(make) {
  make('shelf', 'masonPanel', (g) => {
    g.box([0, 0.09, 0], [3, 0.18, 0.95], { cuts: 4, skip: '-y' }).box([0, 0.215, 0], [2.3, 0.08, 0.78], { bevel: 0.03, skip: '-y-x+x' });
    g.box([0, 0.68, 0], [2.24, 0.88, 0.62], { faces: { '+z': 'masonry', '-z': 'masonry' }, bevel: 0, skip: '-y+y-x+x' });
    g.box([0, 1.13, 0], [2.24, 0.06, 0.7], { tile: 'gold', T: 0.7, bevel: 0.02, skip: '-x+x' });
    both((s) => { for (let i = 0; i < 3; i++) { const w = 2.24 / 3, x = (i - 1) * w, z = 0.335; g.quad([[x - (s * w) / 2, 1.155, s * z], [x + (s * w) / 2, 1.155, s * z], [x + (s * w) / 2, 1.345, s * (z + 0.025)], [x - (s * w) / 2, 1.345, s * (z + 0.025)]], g.whole('guestFrieze'), { n: [0, 0, s] }); } });
    g.box([0, 1.385, 0], [2.24, 0.09, 0.8], { bevel: 0, skip: '-x+x-y', c: 0.4 });
    // three stones along the top, none of them quite where he put it
    for (const [x, w, tile, turn, roll, up] of [[-0.735, 0.66, 'marble', 0.022, -0.02, 0], [0.02, 0.82, 'mended', -0.03, 0.012, 0.012], [0.775, 0.66, 'mended', 0.014, 0.022, 0.002]]) g.at({ p: [x, 1.4 + up, 0], r: [0, turn, roll] }, () => g.box([0, 0, 0], [w, 0.12, 0.83], { tile, bevel: 0.02 }));
    both((s) => {
      const x = s * 1.28;
      g.box([x, 0.235, 0], [0.44, 0.11, 0.9], { bevel: 0.03, skip: '-y' }).box([x, 0.77, 0], [0.4, 0.98, 0.8], { faces: { '+z': 'pier', '-z': 'pier2' }, bevel: 0.02, skip: '-y+y' });
      g.box([x, 1.265, 0], [0.42, 0.05, 0.84], { tile: 'gold', T: 0.7, bevel: 0.018 }).box([x, 1.375, 0], [0.44, 0.17, 0.93], { bevel: 0.035, skip: '-y' });
      g.at({ p: [x, 0, 0] }, () => g.lathe([[0.24, 1.455], [0.24, 1.475], [0.24, 1.475], [0.17, 1.49], [0.09, 1.52], [0.09, 1.52], [0.07, 1.545], [0, 1.55]], { n: 4, turn: PI / 4, tile: 'gold', T: 0.7 }));
      // a shell with the water coming out from under it, on either side
      g.at({ p: [0, 0.66, s * 0.31], r: [0, s > 0 ? 0 : PI, 0] }, () => {
        const A = 1.72, ribs = 9, each = 4, n = ribs * each, rows = 4, id = [], R = 0.37;
        const disc = g.v([0, 0, 0.012], [0, 0, 1], g.uv('sea', 0.5, 0.5)), edge = Array.from({ length: 17 }, (_, k) => { const a = (k / 16 - 0.5) * 2 * (A + 0.12); return [sin(a) * 0.42, cos(a) * 0.42]; }), e = edge.map(([X, Y]) => g.v([X, Y, 0.012], [0, 0, 1], g.uv('sea', 0.5 + X, 0.5 - Y), { c: 0.8 }));
        for (let k = 0; k < 16; k++) g.tri(disc, e[k], e[k + 1]);
        g.tube(edge.map(([X, Y]) => [X, Y, 0.02]), 0.026, { n: 4, up: [0, 0, 1] });
        for (let j = 0; j <= rows; j++) for (let k = 0; k <= n; k++) {
          const t = j / rows, a = (k / n - 0.5) * 2 * A, up = Math.abs(sin((k / each) * PI)), lean = cos((k / each) * PI) * Math.sign(sin(((k + 0.01) / each) * PI)), r = R * (0.12 + 0.88 * t) * (0.93 + 0.11 * up * t), z = 0.02 + 0.135 * sin(PI * (0.18 + 0.72 * t)) + (0.045 * up - 0.014) * t, tilt = -cos(PI * (0.18 + 0.72 * t)) * 0.8;
          id.push(g.v([sin(a) * r, cos(a) * r, z], [sin(a) * tilt - cos(a) * lean * 0.7 * t, cos(a) * tilt + sin(a) * lean * 0.7 * t, 0.8], g.uv('marble', 0.1 + 0.6 * (k / n), 0.1 + 0.3 * t), { c: 0.55 + 0.6 * up }));
        }
        for (let j = 0; j < rows; j++) for (let k = 0; k < n; k++) { const a = j * (n + 1) + k, b = a + n + 1; g.tri(id[a], id[a + 1], id[b + 1]); g.tri(id[a], id[b + 1], id[b]); }
        both((e) => { const a = e * (A + 0.12); g.at({ p: [sin(a) * 0.42, cos(a) * 0.42, 0], r: [PI / 2, 0, 0] }, () => g.lathe([[0.062, 0], [0.066, 0.04], [0.045, 0.06], [0, 0.066]], { n: 8, tile: 'gold', T: 0.6 })); });
        g.at({ p: [0, -0.03, 0.02], r: [PI / 2, 0, 0] }, () => g.lathe([[0.085, 0], [0.09, 0.05], [0.05, 0.08], [0.045, 0.12], [0.06, 0.13], [0.06, 0.15], [0, 0.14]], { n: 8, tile: 'gold', T: 0.6 }));
        g.card([0, -0.185, 0.09], [0.075, 0, 0], [0, -0.125, 0], 'fall', { n: [0, 0.3, 1], c: 1.2 });
const half = { n: 10, arc: PI, turn: -PI / 2 };
        g.lathe([[0.1, -0.405], [0.14, -0.39], [0.17, -0.335], [0.165, -0.3], [0.165, -0.3]], half).lathe([[0.165, -0.302], [0.18, -0.296], [0.18, -0.28], [0.15, -0.276], [0.14, -0.3]], { ...half, tile: 'gold', T: 0.6 }).lathe([[0.15, -0.3], [0, -0.3]], { ...half, tile: 'sea', c: 1.2 });
      });
    });
  }, { seed: 33, reach: 0.5, deep: 0.45 });
}
