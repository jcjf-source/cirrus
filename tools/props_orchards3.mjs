// Two more pieces of the Orchards for tools/props.mjs. Nobody painted the pods that stand round Pippin's court: they have his shell of mended plates and
// the roots he walks on, but no face and no hands, so that nobody takes one for him. The antlers over the far side of Florimond's court are his own, after
// concept-art/bosses/turnaround_florimond_bare_hands.png.
import { PI, TAU, abs, add, cos, cross, curve, hypot, max, min, mix, rng, sin, sub, unit } from './propkit.mjs';

const both = (f) => { f(-1); f(1); };
const fold = (v) => { const f = ((v % 2) + 2) % 2; return f > 1 ? 2 - f : f; };
const flower = (g, o, n, s, seed = 0, sway = 0.06) => {
  const N = unit(n), X0 = unit(cross(abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], N)), Y0 = cross(N, X0), a = seed * 2.4, X = add(X0.map((v) => v * cos(a)), Y0, sin(a)), Y = add(Y0.map((v) => v * cos(a)), X0, -sin(a));
  g.card(o, X.map((v) => v * s), Y.map((v) => v * s), 'flower' + (1 + (seed % 3)), { n: add(N, [0, 1, 0], 0.5), s: sway });
};
// `sprig1` was painted growing upwards, `sprig2` out to the right
const sprig = (g, o, dir, s, key, sway = 0.1, looks = [-0.6, 0.6]) => {
  const D = unit(dir);
  for (const a of looks) { const W = unit(cross(D, [sin(a) * 0.85, 0.5, cos(a) * 0.85])).map((v) => v * s), L = D.map((v) => v * s); key === 'sprig1' ? g.card(add(o, D, s * 0.7), W, L, key, { n: [0, 1, 0.5], s: sway }) : g.card(add(o, D, s * 0.7), L, W.map((v) => -v), key, { n: [0, 1, 0.5], s: sway }); }
};
const leaf = (g, o, a, len, droop = 0.35) => { const X = [cos(a) * len * 0.5, -droop * len * 0.5, sin(a) * len * 0.5], w = len * 0.2; g.card(add(o, X), X, [-sin(a) * w * 0.7, w * 0.85, cos(a) * w * 0.7], 'leaf', { n: [0, 1, 0], s: 0.08 }); };
// a skin over a grid of places that finds its own light; out(p): roughly which way it faces
const skin = (g, rows, cols, at, uv, look, out) => {
  const Q = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => at(i, j))), id = Q.map((row, i) => row.map((p, j) => {
    let n = cross(sub(row[min(cols - 1, j + 1)], row[max(0, j - 1)]), sub(Q[min(rows - 1, i + 1)][j], Q[max(0, i - 1)][j])); const o = out(p, i, j);
    if (hypot(...n) < 1e-7) n = o; else if (n[0] * o[0] + n[1] * o[1] + n[2] * o[2] < 0) n = n.map((v) => -v);
    return g.v(p, n, uv(i, j), look?.(i, j) ?? {});
  }));
  for (let i = 1; i < rows; i++) for (let j = 1; j < cols; j++) { g.tri(id[i - 1][j - 1], id[i - 1][j], id[i][j]); g.tri(id[i - 1][j - 1], id[i][j], id[i][j - 1]); }
};

// ---------------------------------------------------------------- the pods
const LOBES = 5, OPEN = 0.46;
// Seen from high in front and only as far up as three metres: it sits low, and nods towards the court so that what is inside it shows
const NOD = 0.42, SMALL = 0.88, SIT = { p: [0, 0.44 - 0.98 * SMALL * cos(NOD), -0.2 - 0.98 * SMALL * sin(NOD)], r: [NOD, 0, 0], s: SMALL };
const on = ([x, y, z]) => [x * SMALL, SIT.p[1] + (y * cos(NOD) - z * sin(NOD)) * SMALL, SIT.p[2] + (y * sin(NOD) + z * cos(NOD)) * SMALL];
// half its outline, from the root to the tips of the shell: [how far out, how high]
const SHELL = curve([[0.2, 0.98], [0.62, 1.12], [0.92, 1.5], [1.0, 1.95], [0.95, 2.38], [0.87, 2.76], [0.78, 3.1], [0.76, 3.42], [0.88, 3.74]], 4);
const outline = (v) => { const f = v * (SHELL.length - 1), i = min(SHELL.length - 2, Math.floor(f)); return SHELL[i].map((a, k) => mix(a, SHELL[i + 1][k], f - i)); };
export function seedPod(make) {
  make('orchards', 'seedPod', (g) => {
    g.lathe([[0.88, 0], [0.9, 0.03], [0.9, 0.12], [0.86, 0.15]], { n: 16 }).lathe([[0.85, 0.15], [0.88, 0.175], [0.82, 0.2]], { n: 16, tile: 'gold' }).lathe([[0.79, 0.2], [0.7, 0.27], [0.74, 0.34]], { n: 16, tile: 'mended', T: 1.2 });
    g.lathe([[0.76, 0.34], [0.86, 0.38], [0.86, 0.47], [0.82, 0.5], [0.82, 0.5], [0, 0.53]], { n: 16 });
    // five pieces of one shell: whole below, apart above, each running out in a point
    const nu = 6, nv = 10, at = (k, u, v, inset = 0) => {
      const [r, y] = outline(v), t = max(0, (v - OPEN) / (1 - OPEN)), half = (PI / LOBES) * (1 - 0.16 * min(1, t * 2.5) - 0.82 * t ** 1.9), a = (k * TAU) / LOBES + u * half, R = r * (1 - 0.05 * u * u * min(1, v * 3)) - inset, tall = 1 + 0.045 * sin(k * 2.3 + 1);
      return [sin(a) * R, 0.98 + (y - 0.98) * tall, cos(a) * R];
    };
    g.at(SIT, () => { for (let k = 0; k < LOBES; k++) {
      skin(g, nv + 1, nu + 1, (i, j) => at(k, (j / nu) * 2 - 1, i / nv), (i, j) => { const p = at(k, (j / nu) * 2 - 1, i / nv), a = ((Math.atan2(p[0], p[2]) - (k * TAU) / LOBES + 5 * PI) % TAU) - PI; return g.uv('shell', fold(0.22 + k * 0.43 + (a * hypot(p[0], p[2])) / 2.8), 1 - i / nv); }, (i) => ({ c: 1.22 - 0.04 * (i / nv) }), (p) => [p[0], 0.25 * (p[1] - 2.1), p[2]]);
      const m = 7, from = OPEN - 0.04;
      skin(g, m + 1, 3, (i, j) => at(k, j - 1, mix(from, 1, i / m), 0.07), (i, j) => g.uv('honey', j / 2, 1 - i / m), (i) => ({ c: 0.95 + 0.3 * (i / m), thin: 1 }), (p) => [-p[0], 0.3, -p[2]]);
      // gold where it parted, and down the seam below
      both((s) => g.tube(Array.from({ length: 8 }, (_, i) => at(k, s, mix(OPEN, 1, i / 7), 0.03)), (t) => (t > 0.95 ? 0.006 : 0.05 - 0.022 * t), { n: 3, c: 1.15 }));
      g.tube(Array.from({ length: 7 }, (_, i) => { const v = mix(0.1, OPEN + 0.03, i / 6), [r, y] = outline(v), a = ((k + 0.5) * TAU) / LOBES + (i % 2 ? 0.05 : -0.05) * (i < 6 ? 1 : 0); return [sin(a) * r * 0.955, 0.98 + (y - 0.98), cos(a) * r * 0.955]; }), (t) => 0.02 + 0.045 * t, { n: 3, c: 1.1 });
      // a scroll of gold to either side of where the seam begins to open; nobody sees the one behind
      const a = ((k + 0.5) * TAU) / LOBES; if (k !== 2) both((s) => g.tube(Array.from({ length: 13 }, (_, i) => { const t = max(0, (i - 2) / 10), b = -PI / 2 + t * TAU * 1.1, q = 0.17 * (1 - 0.74 * t), A = a + s * (i < 2 ? 0.03 + 0.09 * i : 0.21 + cos(b) * q), y = i < 2 ? 1.62 + 0.13 * i : 1.99 + sin(b) * q * 1.05; return [sin(A) * 0.99, y, cos(A) * 0.99]; }), (t) => 0.034 - 0.016 * t, { n: 3, c: 1.1 }));
    }
    // what it holds: gold, still closed
    g.lathe([[0.82, 2.2], [0.81, 2.5], [0.69, 2.76], [0.48, 2.95], [0.25, 3.06], [0, 3.1]], { n: 12, tile: 'honey', T: 1.5, c: 1.27 });
    });
    // roots: they lie close along the shell and the planter, wander a little, fork, and end on the floor
    const R = g.R, wood = { tile: 'briar', T: 0.7, c: [1.27, 1.16, 1.06] },
      lie = (a, h, off) => { if (h > 0.62) { const y = mix(1.14, 2.0, (h - 0.62) / 0.75), q = SHELL.reduce((b, p) => (abs(p[1] - y) < abs(b[1] - y) ? p : b)); return on([sin(a) * (q[0] + off), y, cos(a) * (q[0] + off)]); }
        const [r, y] = h > 0.5 ? [0.84, 0.56] : h > 0.36 ? [0.9, 0.46] : h > 0.24 ? [0.87, 0.31] : h > 0.12 ? [0.93, 0.17] : h > 0.03 ? [1.02, 0.05] : [1.24, 0.015]; return [sin(a) * (r + off), y + off * 0.5, cos(a) * (r + off)]; };
    for (let i = 0; i < 9; i++) {
      const a = (i + 0.5) * (TAU / 9) + R(-0.14, 0.14), top = R(0.95, 1.36), lean = R(0.1, 0.24) * (i % 2 ? 1 : -1), p = R(6), big = R(0.8, 1.15), H = [top, mix(top, 0.7, 0.35), mix(top, 0.7, 0.7), 0.7, 0.55, 0.42, 0.3, 0.17, 0.06, 0],
        way = H.map((h, k) => lie(a + lean * (1 - k / 5) + 0.07 * sin(p + k * 1.7), h, 0.015 + 0.02 * (k % 2)));
      g.tube(curve(way, 2), (t) => (0.018 + 0.066 * sin(PI * min(1, t * 1.03) ** 0.85) + 0.008 * sin(t * 23 + p)) * big, { n: 5, ...wood });
      // a finer one that leaves it on the shell, and one that leaves it on the floor
      g.tube(curve([way[2], lie(a - lean * 1.6, 1.0, 0.01), lie(a - lean * 2.4, 1.22, 0.0)], 2), (t) => 0.036 * big * (1 - t) + 0.008, { n: 4, ...wood });
      if (i % 2) g.tube(curve([way[7], lie(a - lean * 0.9, 0.06, 0.0), lie(a - lean * 1.7, 0, -0.03)], 2), (t) => 0.045 * big * (1 - t) + 0.008, { n: 4, ...wood });
    }
    // and a twig on either side that still flowers
    for (const [s, h] of [[-1, 0.0], [1, 0.32]]) {
      const P = curve([[s * 0.72, 0.6, 0.4], [s * 1.0, 0.95, 0.55], [s * 1.12, 1.35 + h * 0.6, 0.6], [s * 1.26, 1.7 + h, 0.66]], 2);
      g.tube(P, (t) => 0.055 * (1 - t) + 0.014, { n: 4, tile: 'briar', T: 0.7, c: [1.27, 1.16, 1.06] }); sprig(g, P.at(-1), [s * 0.35, 0.9, 0.1], 0.3, 'sprig1'); sprig(g, P[4], [s * 0.9, 0.35, 0.2], 0.24, 'sprig2', 0.08, [0.3]);
      leaf(g, P[3], s > 0 ? 0.3 : PI - 0.3, 0.36); leaf(g, P[5], s > 0 ? 0.9 : PI - 0.9, 0.32);
      flower(g, add(P[1], [0, 0.03, 0.09]), [s * 0.4, 0.5, 1], 0.17, s + 2); flower(g, add(P[4], [-s * 0.03, 0.02, 0.08]), [s * 0.2, 0.4, 1], 0.15, s + 5);
    }
  }, { seed: 71, reach: 0.6, deep: 0.35 });
}

// ---------------------------------------------------------------- the antlers
const turn = (a, c, [x, y, z]) => { const X = x * cos(c) - y * sin(c), Y = x * sin(c) + y * cos(c); return [X, Y * cos(a) - z * sin(a), Y * sin(a) + z * cos(a)]; };
// a hand of porcelain, wrist at p, reaching along dir; its palm looks at the court. With a candle standing in it, or empty
function hand(g, p, dir, s, lit) {
  const [x, y, z] = unit(dir), c = -Math.asin(x), a = Math.atan2(z, y), o = { tile: 'bisque', T: 1 };
  g.at({ p, r: [a, 0, c], s }, () => {
    g.at({ s: [1, 1, 0.5] }, () => g.lathe([[0.1, -0.06], [0.095, 0.05], [0.15, 0.16], [0.19, 0.3], [0.185, 0.41], [0.12, 0.47]], { n: 6, ...o, c: 1.12 }));
    const curl = lit ? 1 : 0.55;
    [[-0.145, 0.3, 0.88], [-0.05, 0.4, 1], [0.05, 0.38, 1], [0.14, 0.29, 0.86]].forEach(([X, l, w]) => g.tube([[X, 0.38, 0.0], [X * 1.2, 0.42 + l * 0.42, 0.03 * curl], [X * 1.3, 0.42 + l * 0.8, 0.13 * curl], [X * 1.25, 0.42 + l * (lit ? 0.98 : 1.15), 0.26 * curl]], (t) => (t > 0.9 ? 0.024 : 0.066 - 0.014 * t) * w, { n: 5, ...o, c: 1.12 }));
    g.tube([[0.12, 0.13, 0.02], [0.24, 0.26, 0.09], [0.27, 0.39, 0.16], [0.24, 0.5, 0.21]], (t) => (t > 0.9 ? 0.024 : 0.07 - 0.014 * t), { n: 4, ...o, c: 1.12 });
    g.lathe([[0.115, -0.1], [0.15, -0.07], [0.15, -0.01], [0.115, 0.02]], { n: 7, tile: 'gold', T: 0.5, c: 1.1 });
  });
  if (!lit) return;
  const q = add(p, turn(a, c, [0, 0.36, 0.2]), s); candle(g, q, s);
}
const candle = (g, q, s) => g.at({ p: q, s }, () => {
  g.lathe([[0.095, -0.06], [0.095, 0.3], [0.08, 0.33], [0.08, 0.33], [0, 0.31]], { n: 7, tile: 'wax', T: 0.42, c: 1.2 });
  for (const b of [0, PI / 2]) g.card([0, 0.52, 0], [cos(b) * 0.11, 0, -sin(b) * 0.11], [0, 0.24, 0], 'flame', { n: [0, 1, 0.6], c: 1.27 });
});
const chain = (g, P, w = 0.055) => {
  const L = P.reduce((l, p, i) => l + (i ? hypot(...sub(p, P[i - 1])) : 0), 0) / (P.length - 1) / 0.64;
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], D = unit(sub(b, a)), X = unit(cross(D, abs(D[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1])), Z = cross(X, D), v = (i % 2) * (1 - min(1, L)); for (const W of [X, Z]) g.quad([add(a, W, -w), add(a, W, w), add(b, W, w), add(b, W, -w)], [[0, v + min(1, L)], [1, v + min(1, L)], [1, v], [0, v]].map(([s, t]) => g.uv('chain', s, t)), { n: [0, 0.5, 1], thin: 1, c: 1.15 }); }
};
const swag = (a, b, drop, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = [0, 1, 2].map((k) => mix(a[k], b[k], t)); p[1] -= drop * 4 * t * (1 - t); return p; });
const hung = (g, [x, y, z], len, s, what) => { chain(g, [[x, y, z], [x, y - len / 2, z], [x, y - len, z]], 0.05); g.at({ p: [x, y - len, z], s }, () => what(g)); };
const lantern = (g) => {
  const n = 6, o = { n, tile: 'antler', T: 0.7, turn: PI / 6 };
  g.lathe([[0, 0.02], [0.05, -0.03], [0.05, -0.08], [0.03, -0.11], [0.09, -0.16], [0.2, -0.24], [0.27, -0.31], [0.27, -0.31], [0.27, -0.36], [0.22, -0.38]].reverse(), { ...o, c: 1.1 });
  g.lathe([[0, -1.18], [0.035, -1.1], [0.02, -1.05], [0.08, -1.0], [0.2, -0.95], [0.24, -0.92], [0.24, -0.87], [0.2, -0.86]], { ...o, c: 1.05 });
  for (let k = 0; k < n; k++) { const a = (k * TAU) / n, at = (r, q, y) => [sin(a + q) * r, y, cos(a + q) * r], h = PI / n; g.quad([at(0.2, -h, -0.87), at(0.2, h, -0.87), at(0.225, h, -0.37), at(0.225, -h, -0.37)], g.whole('pane'), { n: [sin(a), 0.35, cos(a)], c: 1.27, thin: 1 }); }
};
const bell = (g) => { g.lathe([[0.2, -0.42], [0.15, -0.32], [0.125, -0.16], [0.08, -0.07], [0, -0.04]], { n: 8, tile: 'bell', T: 1, c: 1.05 }).lathe([[0, -0.5], [0.055, -0.45], [0, -0.38]], { n: 5, tile: 'gold', T: 0.5 }); };

export function antlers(make) {
  make('orchards', 'antlers', (g) => {
    // Only the lowest three metres or so at the far side of a court are ever seen: a low foot, and antlers that spread wide before they climb,
    // and lean out over the court
    g.lathe([[1.32, 0], [1.34, 0.03], [1.34, 0.17], [1.3, 0.21]], { n: 24 }).lathe([[1.27, 0.21], [1.31, 0.245], [1.24, 0.28]], { n: 24, tile: 'gold' }).lathe([[1.18, 0.28], [1.1, 0.34], [1.12, 0.43], [1.26, 0.49], [1.26, 0.62], [1.22, 0.65]], { n: 24, tile: 'mended', T: 1.3, c: 1.06 });
    const low = ([x, y, z]) => { const Y = 1.35 + (y - 2.3) * 0.64; return [x, Y, z + 0.05 + (Y - 1.35) * 0.12]; };
    g.at({ p: [0, -0.8, 0] }, () => {
    // moss on it, hanging down over the edge
    skin(g, 6, 29, (i, j) => { const a = (j / 28) * TAU, r = [1.27, 1.2, 1.02, 0.84, 0.7, 0.5][i], b = [0, 0.08, 0.13, 0.16, 0.2, 0.3][i] + (i && i < 5 ? 0.045 * sin(a * 5 + i) * cos(a * 3 - i) : 0); return [sin(a) * r, 1.42 + b, cos(a) * r]; }, (i, j) => g.uv('moss', fold(j / 5), i / 5), (i) => ({ c: 0.95 + 0.06 * i }), (p) => [p[0], 1, p[2]]);
    for (let k = 0; k < 24; k++) { const a0 = (k / 24) * TAU, a1 = ((k + 1) / 24) * TAU, u = (k % 6) / 6, at = (a, r, y) => [sin(a) * r, y, cos(a) * r], h = 0.38 + 0.08 * sin(k * 1.9); g.quad([at(a0, 1.3, 1.48 - h), at(a1, 1.3, 1.48 - h), at(a1, 1.275, 1.48), at(a0, 1.275, 1.48)], [[u, 1], [u + 1 / 6, 1], [u + 1 / 6, 0], [u, 0]].map(([s, t]) => g.uv('fringe', s, t)), { n: [[a0], [a1], [a1], [a0]].map(([a]) => [sin(a), 0.5, cos(a)]), thin: 1, s: 0 }); }
    // the porcelain they grow from
    const dome = [[0.62, 1.52], [0.75, 1.78], [0.78, 2.08], [0.7, 2.36], [0.5, 2.58], [0.24, 2.69], [0, 2.71]];
    skin(g, dome.length, 21, (i, j) => { const a = (j / 20 - 0.5) * TAU; return [sin(a) * dome[i][0], dome[i][1], cos(a) * dome[i][0] * 0.88]; }, (i, j) => g.uv('shell', fold(0.64 + ((j / 20 - 0.5) * TAU * dome[i][0]) / 2.8), 0.95 - i * 0.105), () => ({ c: 1.22 }), (p) => [p[0], p[1] - 2, p[2]]);
    // his red rope, and its bells
    const rope = Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * TAU, f = 0.5 + 0.5 * cos(a); return [sin(a) * 0.82, 2.34 - 0.26 * f, cos(a) * 0.74 + 0.02]; });
    g.tube(rope, 0.062, { n: 5, tile: 'rope', T: 0.35, c: [1.15, 0.24, 0.3] });
    for (const k of [-3, -2, -1, 0, 1, 2, 3]) { const a = k * 0.36, f = 0.5 + 0.5 * cos(a); g.at({ p: [sin(a) * 0.9, 2.31 - 0.26 * f, cos(a) * 0.82 + 0.02], s: k ? 0.7 - 0.05 * abs(k) : 0.96, r: [-0.12, a, 0] }, () => bell(g)); }
    });
    // one side of them, and the other
    const gold = { tile: 'antler', T: 1.6, c: 1.1 };
    both((s) => g.at({ s: [s, 1, 1] }, () => {
      const beam = (P, r0, r1, n = 7, k = 3, bend = 0.8) => g.tube(curve(P.map(low), k), (t) => mix(r0, r1, t ** bend), { n, ...gold });
      g.at({ p: low([0.68, 2.6, -0.04]), r: [0.2, 0, -1.08] }, () => g.lathe([[0.25, -0.12], [0.33, -0.09], [0.355, -0.03], [0.335, 0.03], [0.285, 0.05], [0.305, 0.09], [0.29, 0.13], [0.24, 0.15]], { n: 18, tile: 'bell', T: 1, c: 1.12 }));
      beam([[0.32, 2.3, 0], [0.82, 2.72, -0.06], [1.5, 2.98, -0.18], [2.18, 3.42, -0.3], [2.58, 4.08, -0.34], [2.58, 4.78, -0.24], [2.3, 5.3, -0.1], [2.2, 5.68, 0.01]], 0.26, 0.085, 9, 3, 1.7);
      hand(g, low([2.19, 5.72, 0.02]), [-0.18, 1, 0.1], 0.74, 1);
      beam([[2.46, 3.78, -0.33], [2.62, 3.98, -0.28], [2.85, 4.06, -0.2], [3.2, 4.06, -0.04], [3.46, 4.2, 0.08]], 0.165, 0.064); hand(g, low([3.52, 4.27, 0.11]), [0.45, 1, 0.2], 0.68, 1);
      beam([[2.52, 3.98, -0.34], [2.68, 4.3, -0.37], [2.88, 4.62, -0.42], [3.0, 5.0, -0.42]], 0.155, 0.066); hand(g, low([3.03, 5.09, -0.42]), [0.2, 1, 0.05], 0.7, 1);
      beam([[2.62, 4.3, -0.3], [2.5, 4.46, -0.16], [2.28, 4.52, 0.0], [1.96, 4.62, 0.16], [1.78, 4.8, 0.22]], 0.145, 0.062); hand(g, low([1.74, 4.88, 0.24]), [-0.3, 1, 0.15], 0.66, 1);
      beam([[0.6, 2.54, -0.04], [0.86, 2.74, 0.06], [0.94, 2.98, 0.2], [0.84, 3.24, 0.32]], 0.15, 0.064, 6); hand(g, low([0.82, 3.32, 0.35]), [-0.1, 1, 0.12], 0.68, 1);
      beam([[1.1, 2.82, -0.12], [1.42, 2.98, 0.0], [1.58, 3.2, 0.12], [1.58, 3.48, 0.2]], 0.15, 0.064, 6); hand(g, low([1.59, 3.56, 0.22]), [0.1, 1, 0.1], 0.66, s > 0);
      beam([[1.7, 3.08, -0.24], [2.04, 3.17, -0.12], [2.4, 3.2, 0.02], [2.74, 3.34, 0.14]], 0.15, 0.062, 6); hand(g, low([2.81, 3.4, 0.16]), [0.55, 1, 0.15], 0.66, 0);
      // rings round the tines, and what hangs from them
      for (const [p, dir, r] of [[[2.32, 5.26, -0.11], [-0.4, 1, 0.2], 0.17], [[3.3, 4.1, 0.0], [1, 0.4, 0.4], 0.14], [[2.48, 3.2, 0.03], [1, 0.3, 0.4], 0.16], [[1.62, 3.06, -0.2], [1, 0.5, -0.2], 0.25]]) { const [x, y, z] = unit(dir); g.at({ p: low(p), r: [Math.atan2(z, y), 0, -Math.asin(x)] }, () => g.lathe([[r - 0.02, -0.06], [r + 0.02, -0.03], [r + 0.02, 0.03], [r - 0.02, 0.06]], { n: 8, tile: 'gold', T: 0.5, c: 1.15 })); }
      hung(g, low([3.3, 4.02, 0.02]), 0.42, 0.96, lantern); hung(g, low([2.48, 3.08, 0.04]), 0.28, 1.04, lantern);
      s < 0 ? hung(g, low([1.66, 2.86, -0.18]), 0.3, 0.88, lantern) : hung(g, low([1.66, 2.86, -0.18]), 0.5, 0.95, bell);
      hung(g, low([2.0, 4.52, 0.15]), 0.36, 0.76, bell);
      chain(g, swag(low([3.3, 4.02, 0.02]), low([2.5, 3.1, 0.06]), 0.26)); chain(g, swag(low([2.46, 3.1, 0.06]), low([1.64, 2.86, -0.12]), 0.34));
    }));
    // blossom at the foot of it all
    g.at({ p: [0, -0.8, 0] }, () => {
    const R = rng(19);
    for (let i = 0; i < 22; i++) { const a = R(-2.2, 2.2), r = R(0.92, 1.24); flower(g, [sin(a) * r, 1.58 + (1.24 - r) * 0.5, cos(a) * r], [sin(a) * 0.5, 1, cos(a) * 0.6], R(0.11, 0.17), i, 0); }
    for (const [x, z, d] of [[-0.98, 0.42, -0.7], [1.0, 0.36, 0.7], [-0.62, 0.95, -0.3], [0.68, 0.9, 0.3]]) sprig(g, [x, 1.5, z], [d, 0.8, 0.3], 0.27, 'sprig1', 0.05);
    });
  }, { seed: 72, reach: 0.7, deep: 0.34 });
}
