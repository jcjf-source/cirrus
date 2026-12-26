// The banner of the Halcyon Shelf and Aurelienne's brazier, for tools/props.mjs: after the paintings of Pascal's court and hers (concept-art/arenas).
import { TAU, PI, cos, curve, sin, sub, cross, unit, max, min } from './propkit.mjs';

const both = (f) => { f(-1); f(1); };
const IRON = { tile: 'black', T: 0.7 };

// 4.9 high, its foot 0.62 round: lower than it was painted, or the camera would only ever see its tails. The cloth hangs before the pole, 1.5 wide
export function standard(make) {
  const BAR = 3.98, W = 0.75, LONG = 3.12, Z = 0.13;
  make('shelf', 'standard', (g) => {
    g.lathe([[0.62, 0], [0.62, 0.12], [0.62, 0.12], [0.58, 0.155], [0.5, 0.165]], { n: 20 }).lathe([[0.5, 0.16], [0.51, 0.18], [0.49, 0.2], [0.44, 0.205]], { n: 20, tile: 'gold', T: 0.7 });
    // its foot is a bell of iron, a knot on top of it, and then the pole
    g.lathe([[0.45, 0.2], [0.44, 0.25], [0.36, 0.29], [0.34, 0.33], [0.225, 0.46], [0.155, 0.62], [0.125, 0.76], [0.165, 0.78], [0.175, 0.82], [0.16, 0.86], [0.105, 0.89], [0.125, 0.95], [0.095, 1.0], [0.064, 1.05], [0.056, BAR + 0.12]], { n: 10, ...IRON });
    // a spear for its head
    g.lathe([[0.056, BAR + 0.1], [0.1, BAR + 0.15], [0.1, BAR + 0.2], [0.06, BAR + 0.24], [0.052, BAR + 0.34], [0.09, BAR + 0.37], [0.09, BAR + 0.41], [0.05, BAR + 0.44]], { n: 8, ...IRON });
    g.at({ p: [0, BAR + 0.43, 0], s: [1, 1, 0.55] }, () => g.lathe([[0.05, 0], [0.135, 0.13], [0.135, 0.13], [0.07, 0.34], [0, 0.56]], { n: 4, tile: 'bronze', T: 0.6 }));
    // the bar, tied to the pole, a bud at either end
    g.tube([[-1.02, BAR, Z], [0, BAR, Z], [1.02, BAR, Z]], 0.045, { n: 6, ...IRON });
    g.box([0, BAR, 0.06], [0.16, 0.2, 0.2], { ...IRON, bevel: 0.03 });
    both((d) => g.at({ p: [d * 1.0, BAR, Z], r: [0, 0, -d * PI / 2] }, () => g.lathe([[0.045, -0.04], [0.085, 0], [0.085, 0.03], [0.05, 0.06], [0.088, 0.13], [0.06, 0.21], [0, 0.31]], { n: 7, tile: 'bronze', T: 0.6 })));
    // stays from under the spear, and a cord with a tassel hanging outside the cloth on either side
    both((d) => {
      g.tube(curve([[d * 0.05, BAR + 0.36, 0.02], [d * 0.36, BAR + 0.14, 0.07], [d * 0.86, BAR + 0.04, Z]], 3), 0.017, { n: 4, ...IRON });
      const L = d < 0 ? 1.4 : 1.75, x = d * 0.93, cord = Array.from({ length: 6 }, (_, i) => [x + d * 0.03 * sin(i * 1.3), BAR - (L * i) / 5, Z + 0.02 * sin(i * 2)]);
      g.tube(cord, 0.019, { n: 4, tile: 'gold', T: 0.3, s: (t) => 0.24 * t * t, thin: 1 });
      g.at({ p: [x, BAR, Z] }, () => g.tube(Array.from({ length: 8 }, (_, i) => [0, sin((i / 7) * TAU) * 0.06, cos((i / 7) * TAU) * 0.06]), 0.018, { n: 4, tile: 'gold' }));
      g.at({ p: [cord[5][0], BAR - L, cord[5][2]] }, () => g.lathe([[0.055, -0.3], [0.066, -0.27], [0.042, -0.1], [0.028, -0.06], [0.048, -0.02], [0.028, 0.02], [0, 0.03]], { n: 6, tile: 'gold', T: 0.4, s: 0.24 }));
    });
    // rings that hold the cloth
    for (const u of [-1, 1]) g.at({ p: [u * (W - 0.05), BAR, Z] }, () => g.tube(Array.from({ length: 8 }, (_, i) => [0, sin((i / 7) * TAU) * 0.068, cos((i / 7) * TAU) * 0.068]), 0.016, { n: 3, tile: 'gold' }));
  }, { seed: 41, reach: 0.5, deep: 0.4 });
  make('shelf', 'standard', (g) => {
    // slung between its corners at the top; lower down it folds, leans to one side and lifts a little
    const nx = 10, ny = 16, at = (i, j) => { const u = (i / nx) * 2 - 1, v = j / ny, k = v * v; return [u * W * (1 - 0.05 * sin(v * PI)) - 0.13 * k + 0.05 * sin(v * 5) * v, BAR - 0.05 - 0.17 * (1 - u * u) * (1 - v) - v * LONG, Z + 0.045 + 0.075 * sin(u * 5.2 + 0.9 * sin(v * 3.1) + 0.6) * min(1, v * 2.6) + 0.3 * k + 0.05 * sin(v * 6.5)]; },
      id = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => { const n = unit(cross(sub(at(i + 0.5, j), at(i - 0.5, j)), sub(at(i, j - 0.5), at(i, j + 0.5)))); return g.v(at(i, j), n, g.uv('standard', i / nx, j / ny), { thin: 1, c: 1.27, s: 0.5 * (j / ny) ** 1.5 }); }));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { g.tri(id[j][i], id[j + 1][i], id[j + 1][i + 1]); g.tri(id[j][i], id[j + 1][i + 1], id[j][i + 1]); }
  }, { part: 'cloth', deep: 0 });
}

// A basket of black iron on four clawed legs, set on a low block of the steps, so that its fire is seen. The coals lie at 1.8, 0.8 round
export function brazier(make) {
  const TOP = 0.46, K = 1.14;
  make('shelf', 'brazier', (g) => {
    g.box([0, 0.08, 0], [2.06, 0.24, 2.06], { skip: '-y', bevel: 0.03 }).box([0, 0.235, 0], [1.86, 0.07, 1.86], { tile: 'gold', T: 0.7, bevel: 0.03, skip: '-y' });
    g.box([0, 0.3, 0], [1.8, 0.1, 1.8], { skip: '-y+y', bevel: 0.01 }).box([0, TOP - 0.07, 0], [1.94, 0.14, 1.94], { tile: 'mended', bevel: 0.03 });
    g.at({ p: [0, TOP, 0], s: K }, () => {
      const out = (a, P) => P.map(([r, y]) => [sin(a) * r, y, cos(a) * r]), side = (a) => [cos(a), 0, -sin(a)];
      // legs: a claw, a knee, and a curl where they meet the bowl
      for (let i = 0; i < 4; i++) {
        const a = (i + 0.5) * (TAU / 4), P = curve([[0.76, 0.035], [0.66, 0.06], [0.585, 0.16], [0.545, 0.32], [0.6, 0.47], [0.69, 0.56], [0.74, 0.65], [0.7, 0.73], [0.63, 0.71], [0.64, 0.645]], 3);
        g.tube(out(a, P), (t) => 0.056 - 0.03 * t + 0.022 * max(0, 1 - t * 9), { n: 6, ...IRON, up: side(a), cap: true });
        g.at({ p: [sin(a) * 0.74, 0, cos(a) * 0.74], r: [0, a, 0] }, () => { for (const d of [-0.5, 0, 0.5]) g.at({ p: [d * 0.09, 0.03, 0], r: [0, d, 0], s: [0.03, 0.035, 0.085] }, () => g.lathe([[0, -1], [0.9, -0.5], [1, 0.1], [0.6, 0.8], [0, 1]], { n: 5, ...IRON })); });
        g.tube(out(a, curve([[0.57, 0.38], [0.46, 0.5], [0.4, 0.6]], 2)), 0.034, { n: 5, ...IRON }); // what the bowl rests on
        // two little curls hanging under it, one each way
        both((d) => { const b = a + d * 0.4, C = Array.from({ length: 8 }, (_, k) => { const t = k / 7, w = PI / 2 + t * TAU * 0.85, r = 0.08 * (1 - 0.6 * t); return [cos(w) * r * d, 0.36 + sin(w) * r]; }); g.tube(C.map(([x, y]) => { const c = b + x / 0.5; return [sin(c) * 0.5, y, cos(c) * 0.5]; }), 0.017, { n: 4, ...IRON }); });
      }
      const hoop = (r, y, wide, thick, n = 24) => g.lathe([[r - thick, y - wide], [r + thick, y - wide], [r + thick, y - wide], [r + thick, y + wide], [r + thick, y + wide], [r - thick, y + wide], [r - thick, y + wide], [r - thick, y - wide]], { n, ...IRON });
      hoop(0.555, 0.2, 0.026, 0.022); hoop(0.52, 0.46, 0.022, 0.024);
      // the bowl: black below, glowing towards its edge; its inside is hot
      g.lathe([[0, 0.4], [0.2, 0.42], [0.42, 0.52], [0.6, 0.7], [0.69, 0.9]], { n: 20, ...IRON });
      const hot = (rows, c) => { const n = 20, id = rows.map(([r, y, nr, ny, v]) => Array.from({ length: n + 1 }, (_, k) => { const a = (k * TAU) / n, u = (k / 5) % 2; return g.v([sin(a) * r, y, cos(a) * r], [sin(a) * nr, ny, cos(a) * nr], g.uv('hot', u > 1 ? 2 - u : u, v), { c }); })); for (let i = 1; i < id.length; i++) for (let k = 0; k < n; k++) { g.tri(id[i - 1][k], id[i - 1][k + 1], id[i][k + 1]); g.tri(id[i - 1][k], id[i][k + 1], id[i][k]); } };
      hot([[0.69, 0.9, 1, -0.3, 1], [0.725, 1.03, 1, -0.15, 0.4], [0.735, 1.14, 1, 0, 0.12]], 1.2);
      hot([[0.735, 1.14, 0, 1, 0.1], [0.7, 1.14, 0, 1, 0.05]], 1.2); hot([[0.7, 1.14, -1, 0.3, 0.3], [0.66, 1.04, -1, 0.4, 0]], 1.25);
      // eight bars, up round it and out into horns, and the hoop they carry
      for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; g.tube(out(a, curve([[0.4, 0.46], [0.6, 0.62], [0.735, 0.88], [0.79, 1.15], [0.8, 1.38], [0.83, 1.5], [0.91, 1.62]], 2)), (t) => (t > 0.72 ? 0.044 * (1 - (t - 0.72) / 0.3) + 0.004 : 0.032 + 0.017 * t), { n: 5, ...IRON, up: side(a) }); }
      hoop(0.8, 1.32, 0.036, 0.024, 28); hoop(0.755, 0.98, 0.022, 0.02, 24);
    });
  }, { seed: 43, reach: 0.6, deep: 0.45 });
  make('shelf', 'brazier', (g) => g.at({ p: [0, TOP, 0], s: K }, () => {
    // coals, heaped
    const n = 18, rows = [[0, 1.2], [0.26, 1.17], [0.48, 1.1], [0.69, 1.03]], R = g.R, id = rows.map(([r, y], i) => Array.from({ length: n + 1 }, (_, k) => { const a = ((k % n) * TAU) / n, q = i && i < 3 ? 0.06 * sin(k * 2.4 + i * 2) : 0; return g.v([sin(a) * r, y + q, cos(a) * r], [sin(a) * r * 0.5, 1, cos(a) * r * 0.5], g.uv('embers', 0.5 + sin(a) * r * 0.7, 0.5 + cos(a) * r * 0.7), { c: 1.27 }); }));
    for (let i = 1; i < 4; i++) for (let k = 0; k < n; k++) { if (i > 1) g.tri(id[i - 1][k], id[i - 1][k + 1], id[i][k + 1]); g.tri(id[i - 1][k], id[i][k + 1], id[i][k]); }
    for (let k = 0; k < 17; k++) { const a = k * 2.4, r = 0.12 + 0.03 * k; g.at({ p: [sin(a) * r, 1.2 - r * 0.22, cos(a) * r], r: [R(3), R(3), 0], s: [0.13, 0.08, 0.095] }, () => g.lathe([[0, -1], [0.8, -0.7], [1, 0.1], [0.7, 0.75], [0, 0.95]], { n: 6, tile: k % 3 ? 'black' : 'hot', T: 2.2, c: k % 3 ? [1.25, 0.8, 0.6] : 1 })); }
  }), { part: 'coals', deep: 0 });
}
