// The Choir Stair, batch B: what the route is built from. The brief is in concept-art/realms/lamps-and-choir.
import { PI, TAU, abs, add, cos, curve, hypot, max, min, mix, sin } from './propkit.mjs';
import { RIB, SQUARE, both, ease, fold, hoop, joined, plate, pointed, ring, rise, rivet, skin, socket, sweep, times } from './propkit2.mjs';
import { GOLD, OLD, PB, arc, broken, flat, flue, needle } from './props_stair.mjs';

const ST = { tile: 'stone', T: 1.3 };
// a thin round shaft with a ring at its foot, at its middle and at its head
export const shaft = (g, [x, y, z], r, h, { n = 6, band = true } = {}) => g.at({ p: [x, y, z] }, () => { g.lathe([[r * 1.7, 0], [r * 1.7, h * 0.02], [r, h * 0.02 + r], [r, h - r * 2.4], [r * 1.7, h - r], [r * 1.7, h]], { n, ...ST }); if (band) g.lathe([[r, h * 0.5 - r * 0.7], [r * 1.6, h * 0.5], [r, h * 0.5 + r * 0.7]], { n, ...GOLD }); });
// a drum with flat sides: rows [radius, height, piece?], each facet with its own light
export const prism = (g, rows, n, { tile = 'stone', T = 1.3, turn = PI / 8, c = 1 } = {}) => { for (let k = 0; k < n; k++) { const a = turn + (k / n) * TAU, b = turn + ((k + 1) / n) * TAU, p = (r, y, w) => [sin(w) * r, y, cos(w) * r]; for (let i = 1; i < rows.length; i++) { const [r0, y0] = rows[i - 1], [r1, y1, t] = rows[i], w = 2 * max(r0, r1) * sin(PI / n), h = hypot(r1 - r0, y1 - y0); if (h < 1e-5) continue; const m = (a + b) / 2, l = (r0 - r1) * 1; g.quad([p(r0, y0, a), p(r0, y0, b), p(r1, y1, b), p(r1, y1, a)], g.patch(t || tile, w, h, T), { n: [sin(m) * (y1 - y0), l, cos(m) * (y1 - y0)].map((v) => v / (hypot(y1 - y0, l) || 1)), c }); } } };

function portal(make) {
  make('stair', 'stairPortal', (g) => {
    const SP = 3.0, half = 1.62, e = '';
    both((s) => {
      g.box([s * 2.2, 0.13, 0], [1.16, 0.26, 1.35], { ...ST, bevel: 0.03, cuts: 2 }).box([s * 2.2, 0.32, 0], [1.1, 0.13, 1.12], { ...ST, tile: 'veined', bevel: 0.03 }).box([s * 2.2, 0.41, 0], [1.06, 0.05, 1.0], { ...GOLD, bevel: 0.015 });
      // jambs: a stepped core and a shaft in every step
      for (const [x, w, d] of [[1.76, 0.18, 0.5], [2.04, 0.3, 0.74], [2.42, 0.34, 0.5]]) g.box([s * x, 1.72, 0], [w, 2.58, d], { ...ST, bevel: 0.02 });
      for (const [x, z] of [[1.72, 0.31], [1.93, 0.42], [2.17, 0.42], [2.36, 0.32], [2.55, 0.3], [1.72, -0.31], [2.0, -0.42], [2.36, -0.32]]) shaft(g, [s * x, 0.43, z], 0.045, SP - 0.46);
      g.box([s * 2.16, SP + 0.03, 0], [1.04, 0.1, 1.04], { ...ST, tile: 'veined', bevel: 0.025 }).box([s * 2.16, SP - 0.04, 0], [0.98, 0.05, 0.96], { ...GOLD, bevel: 0.015 });
      // pinions let into the shoulders: a tall one before a short one
      g.box([s * 2.5, SP + 0.5, 0], [0.3, 0.86, 0.42], { ...ST, bevel: 0.02 }); needle(g, [s * 2.5, SP + 0.9, 0], 0.27, 1.55, { crockets: 3 }); for (const z of [0.3, -0.3]) needle(g, [s * 2.5, SP + 0.08, z], 0.13, 1.1, { crockets: 1 });
    });
    // the inner arch closes. What stands over it does not: each order comes away from the last and ends by itself
    const arch = (h, lean, a = 0, b = 1, n = 25) => times(n, (i) => { const [x, y] = pointed(h, SP + 0.06, lean)(mix(a, b, i / (n - 1))); return [x, y, 0]; });
    sweep(g, arch(1.7, 0.3), [[-0.06, 0.34], [0.09, 0.2], [0.09, -0.2], [-0.06, -0.34], [-0.1, -0.2], [-0.1, 0.2]], ST); sweep(g, arch(1.59, 0.3), SQUARE(0.035, 0.3), GOLD);
    const horn = (s, P, w, o) => sweep(g, curve(P.map(([x, y]) => [s * x, y, 0]), 5), RIB(w, w * 2.3), { ...o, size: (t) => mix(1, 0.16, ease(0.25, 1, t)) });
    horn(-1, [[1.98, SP + 0.08], [1.94, 3.9], [1.6, 4.85], [0.95, 5.85], [0.42, 6.75], [0.3, 7.76]], 0.27, ST); horn(1, [[1.98, SP + 0.08], [1.94, 3.9], [1.62, 4.75], [1.08, 5.5], [0.62, 6.1], [0.5, 6.95]], 0.27, ST);
    horn(-1, [[1.86, SP + 0.08], [1.8, 3.9], [1.45, 4.75], [0.85, 5.65], [0.26, 6.45], [0.12, 7.2]], 0.07, GOLD); horn(1, [[1.86, SP + 0.08], [1.8, 3.9], [1.46, 4.65], [0.95, 5.35], [0.46, 5.95], [0.33, 6.5]], 0.07, GOLD);
    horn(-1, [[2.28, SP + 0.08], [2.3, 4.1], [2.08, 5.1], [1.62, 6.0], [1.42, 6.62]], 0.2, { ...ST, tile: 'veined' }); horn(1, [[2.28, SP + 0.08], [2.3, 4.0], [2.12, 4.85], [1.78, 5.55], [1.66, 6.02]], 0.2, { ...ST, tile: 'veined' });
    // thin struts keep them apart
    both((s) => { for (const [a, b] of [[[1.52, 4.12], [1.86, 4.2]], [[1.1, 4.72], [1.48, 5.02]], [[1.86, 4.25], [2.26, 4.4]], [[1.42, 5.1], [1.98, 5.25]]]) sweep(g, [[s * a[0], a[1], 0], [s * b[0], b[1], 0]], RIB(0.055, 0.2), { ...ST, cap: false }); });
    // an eye of tracery hangs in the fork
    const c = [0, 5.72]; sweep(g, arc(0.34, 0, TAU, 18, c).slice(0, -1), RIB(0.08, 0.2), { ...ST, closed: true }); for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU; sweep(g, arc(0.12, a - 2.0, a + 2.0, 7, [sin(a) * 0.17, c[1] + cos(a) * 0.17]), RIB(0.04, 0.1), OLD); }
    sweep(g, [[0, 5.06, 0], [0, 5.4, 0]], RIB(0.1, 0.22), ST); both((s) => sweep(g, [[s * 0.33, 5.76, 0], [s * 0.78, s < 0 ? 6.12 : 5.88, 0]], RIB(0.055, 0.14), ST));
  }, { origin: 'base', reach: 0.6, deep: 0.5 });
}

function spire(make) {
  make('stair', 'stairSpire', (g) => {
    g.box([0, 0.12, 0], [1.2, 0.24, 1.2], { ...ST, bevel: 0.03 }).box([0, 0.33, 0], [1.02, 0.18, 1.02], { ...ST, tile: 'veined', bevel: 0.035 }).box([0, 0.44, 0], [0.94, 0.05, 0.94], { ...GOLD, bevel: 0.015 });
    prism(g, [[0.38, 0.46], [0.3, 0.62], [0.24, 3.1]], 8); // the core, dark between the shafts that stand free of it
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + PI / 8, r = k % 2 ? 0.4 : 0.36; shaft(g, [sin(a) * r, 0.46, cos(a) * r], 0.045, 2.72, { band: k % 2 === 0 }); }
    for (const y of [1.36, 2.28]) { prism(g, [[0.36, y - 0.06], [0.48, y - 0.02], [0.48, y + 0.03], [0.34, y + 0.1]], 8); prism(g, [[0.485, y - 0.012], [0.495, y + 0.005], [0.485, y + 0.022]], 8, { ...GOLD }); }
    prism(g, [[0.34, 3.0], [0.52, 3.18], [0.55, 3.24], [0.55, 3.32], [0.3, 3.38]], 8); prism(g, [[0.555, 3.255], [0.57, 3.28], [0.555, 3.305]], 8, GOLD);
    // the belfry: four open lights and nothing in them
    for (let k = 0; k < 4; k++) {
      const a = (k * PI) / 2, q = a + PI / 4;
      g.at({ r: [0, a, 0] }, () => { sweep(g, [[-0.25, 3.36, 0.34], ...times(9, (i) => { const [x, y] = pointed(0.25, 4.3, 0.7)(i / 8); return [x, y, 0.34]; }), [0.25, 3.36, 0.34]], RIB(0.06, 0.09), ST); sweep(g, [[-0.33, 4.45, 0.35], [0, 5.35, 0.27], [0.33, 4.45, 0.35]], RIB(0.055, 0.08), ST); });
      const X = sin(q) * 0.44, Z = cos(q) * 0.44; g.box([X, 3.85, Z], [0.14, 1.0, 0.14], { ...ST, bevel: 0.025 }); g.box([X, 4.36, Z], [0.2, 0.05, 0.2], { ...GOLD, bevel: 0.015 }); needle(g, [X, 4.38, Z], 0.17, [1.7, 1.25, 1.5, 1.1][k], { crockets: 2 });
      g.tube([[X, 4.62, Z], [X * 0.62, 5.0, Z * 0.62], [X * 0.3, 5.05, Z * 0.3]], 0.026, { n: 5, ...ST });
    }
    g.lathe([[0.05, 3.36], [0.05, 4.8]], { n: 6, ...ST });
    // the dart: far taller than all of them
    prism(g, [[0.05, 4.62], [0.24, 4.86], [0.24, 4.94], [0.17, 5.02], [0.03, 7.62]], 8); prism(g, [[0.25, 4.87], [0.265, 4.9], [0.25, 4.93]], 8, GOLD);
    for (const [y, r] of [[5.6, 0.14], [6.2, 0.105], [6.8, 0.075]]) for (let k = 0; k < 4; k++) { const a = (k * PI) / 2; g.at({ p: [sin(a) * r, y, cos(a) * r], r: [0.6, a, 0], s: 0.075 }, () => g.lathe([[0, -0.6], [0.5, 0], [0.25, 0.6], [0, 1.4]], { n: 4, ...OLD })); }
    g.lathe([[0.03, 7.55], [0.07, 7.6], [0.03, 7.66], [0.022, 7.74], [0.05, 7.78], [0, 8.0]], { n: 6, ...GOLD });
  }, { origin: 'base', reach: 0.4, deep: 0.55 });
}

function buttress(make) {
  make('stair', 'stairButtress', (g) => {
    const x = -1.55;
    g.box([x, 0.13, 0], [0.9, 0.26, 1.15], { ...ST, bevel: 0.03 }).box([x, 0.33, 0], [0.74, 0.14, 0.94], { ...ST, tile: 'veined', bevel: 0.03 }).box([x, 0.42, 0], [0.7, 0.05, 0.86], { ...GOLD, bevel: 0.015 });
    // the tall end: two blades with a slot of sky between them
    for (const z of [-0.26, 0.26]) { g.box([x, 1.72, z], [0.5, 2.56, 0.17], { ...ST, bevel: 0.022 }); shaft(g, [x + 0.3, 0.44, z], 0.05, 2.5); shaft(g, [x - 0.3, 0.44, z], 0.05, 2.5); }
    for (const y of [1.55, 2.98]) g.box([x, y, 0], [0.72, 0.12, 0.84], { ...ST, bevel: 0.03 }).box([x, y + 0.08, 0], [0.66, 0.04, 0.76], { ...GOLD, bevel: 0.012 });
    g.box([x, 3.25, 0], [0.42, 0.5, 0.5], { ...ST, bevel: 0.025 }); needle(g, [x, 3.48, 0], 0.4, 1.02, { crockets: 3 }); for (const z of [-0.33, 0.33]) needle(g, [x - 0.06, 3.08, z], 0.15, 0.8, { crockets: 1 });
    // the strut that leaps from it, with a ridge of crockets; one finer line under it, going its own way
    const P = curve([[-1.35, 3.3, 0], [-0.55, 3.05, 0], [0.35, 2.4, 0], [1.1, 1.55, 0], [1.55, 0.7, 0]], 5); sweep(g, P, [[-0.06, 0.2], [0.05, 0.2], [0.15, 0.08], [0.15, -0.08], [0.05, -0.2], [-0.06, -0.2], [-0.11, 0]], ST);
    sweep(g, P.map(([a, b]) => [a - 0.075, b - 0.125, 0]), SQUARE(0.03, 0.22), GOLD);
    const Q = curve([[-1.3, 1.62, 0], [-0.6, 1.95, 0], [0.2, 1.85, 0], [0.9, 1.3, 0], [1.42, 0.5, 0]], 5); sweep(g, Q, RIB(0.12, 0.2), ST);
    for (const [i, j] of [[5, 4], [10, 9], [14, 13]]) sweep(g, [P[i], Q[j]], RIB(0.05, 0.1), { ...ST, cap: false });
    for (const i of [2, 5, 8, 11, 14, 17]) { const [a, b] = P[i], [c, d] = P[i + 1], t = Math.atan2(d - b, c - a); g.at({ p: [a - sin(t) * 0.13, b + cos(t) * 0.13, 0], r: [0, 0, t - 0.35], s: 0.12 }, () => g.lathe([[0.4, -0.3], [0.62, 0.1], [0.2, 0.7], [0.36, 1.0], [0, 1.6]], { n: 5, ...OLD })); }
    // the low end
    g.box([1.64, 0.13, 0], [0.72, 0.26, 0.86], { ...ST, bevel: 0.03 }).box([1.62, 0.36, 0], [0.54, 0.22, 0.6], { ...ST, tile: 'veined', bevel: 0.035 }).box([1.6, 0.56, 0], [0.4, 0.2, 0.46], { ...ST, bevel: 0.05 }); needle(g, [1.76, 0.6, 0], 0.17, 0.72, { crockets: 1 });
  }, { origin: 'base', reach: 0.6, deep: 0.5 });
}

function bridge(make) {
  make('stair', 'stairBridge', (g) => {
    // y 0 is the underside of the deck, z 0 its edge. Two frames, and the pipes hang between them
    g.box([0, -0.06, -0.52], [4, 0.12, 1.24], { ...ST, cuts: 4, bevel: 0.02 });
    for (const [z, k] of [[0.03, 1], [-1.07, 0]]) {
      g.box([0, -0.19, z], [4, 0.14, 0.11], { ...ST, bevel: 0.02 }); if (k) g.box([0, -0.285, z], [4, 0.04, 0.13], { ...GOLD, bevel: 0.012 });
      both((s) => { sweep(g, curve([[s * 1.95, -0.3, z], [s * 1.5, -0.62, z], [s * 0.8, -1.05, z], [0, -1.62, z]], 4), RIB(0.12, 0.13), { ...ST, cap: false }); sweep(g, [[s * 1.95, -0.26, z], [s * 1.0, -0.94, z]], RIB(0.05, 0.07), ST); for (const [x, y] of [[0.5, -1.28], [1.02, -0.92], [1.5, -0.61]]) sweep(g, [[s * x, y, z], [s * x, -0.25, z]], RIB(0.05, 0.07), { ...ST, cap: false }); g.box([s * 1.94, -0.42, z], [0.12, 0.5, 0.13], { ...ST, bevel: 0.02 }); });
      g.at({ p: [0, -1.5, z], r: [PI, 0, 0] }, () => needle(g, [0, 0, 0], 0.15, 0.62, { crockets: 1 }));
    }
    for (const [x, y] of [[-0.8, -1.05], [0.8, -1.05], [0, -0.74]]) sweep(g, [[x, y, 0.02], [x, y, -1.06]], RIB(0.07, 0.07), { ...ST, up: [0, 1, 0] });
    // resonators, longest in the middle; one has slipped, one is gone
    const T = [[-1.72, 0.62], [-1.36, 0.95], [-0.98, 1.24], [-0.6, 1.66], [-0.2, 1.98], [0.2, 2.1], [0.6, 1.58], [1.0, 1.36], [1.72, 0.55]];
    T.forEach(([x, l], i) => g.at({ p: [x, -0.12, i % 2 ? -0.34 : -0.66], r: [PI, i === 7 ? 0.2 : 0, i === 7 ? 0.09 : 0] }, () => { flue(g, [0, 0, 0], mix(0.1, 0.155, l / 2.1), l, { foot: 0.16, n: 10, tile: i % 3 === 1 ? 'gilttin' : 'tin', mouth: false, yaw: 0 }); const r = mix(0.1, 0.155, l / 2.1); if (i % 3) ring(g, hoop(r * 1.1, l - 0.02, 12), 0.026, { ...GOLD }); }));
  }, { origin: 'edge', ground: false, reach: 0.6, deep: 0.5 });
}

function newel(make) {
  make('stair', 'stairNewel', (g) => {
    g.box([0, 0.045, 0], [0.5, 0.09, 0.5], { ...ST, bevel: 0.02 }).box([0, 0.125, 0], [0.36, 0.08, 0.36], { ...ST, tile: 'veined', bevel: 0.025 });
    // lead, pressed round the root of the fork by hand
    g.lathe([[0.17, 0.16], [0.175, 0.2], [0.13, 0.25], [0.12, 0.29], [0.075, 0.31]], { n: 8, ...PB, square: 0.4, turn: PI / 8 }); g.box([0, 0.225, 0.13], [0.12, 0.09, 0.06], { ...PB, bevel: 0.02 }).box([0, 0.225, -0.13], [0.12, 0.09, 0.06], { ...PB, bevel: 0.02 });
    // the fork: tines broad across the rail, wide apart, a little uneven at the tips
    both((s) => { sweep(g, curve([[0, 0.24, 0], [s * 0.05, 0.31, 0], [s * 0.135, 0.36, 0], [s * 0.165, 0.45, 0], [s * 0.17, s < 0 ? 0.7 : 0.66, 0]], 4), [[-0.04, 0.13], [0.04, 0.13], [0.052, 0.1], [0.052, -0.1], [0.04, -0.13], [-0.04, -0.13], [-0.052, -0.1], [-0.052, 0.1]], { tile: 'brass', T: 0.5 }); });
    ring(g, hoop(0.09, 0.3, 8), 0.018, { ...OLD });
  }, { origin: 'base', reach: 0.25, deep: 0.5 });
}

function balcony(make) {
  make('stair', 'stairBalcony', (g) => {
    // five sides of a flattened ring, standing out from the edge: k 0..5 are its corners
    const K = [[-1, 0], [-0.86, 0.62], [-0.36, 1], [0.36, 1], [0.86, 0.62], [1, 0]], at = (k, w, d, y) => [K[k][0] * w, y, K[k][1] * d],
      face = (rows, o = {}) => { for (let i = 1; i < rows.length; i++) for (let k = 0; k < 5; k++) { const [w0, d0, y0] = rows[i - 1], [w1, d1, y1] = rows[i], P = [at(k, w1, d1, y1), at(k + 1, w1, d1, y1), at(k + 1, w0, d0, y0), at(k, w0, d0, y0)], a = P[0], l = hypot(P[1][0] - a[0], P[1][2] - a[2]), e1 = [P[1][0] - a[0], P[1][1] - a[1], P[1][2] - a[2]], e2 = [P[3][0] - a[0], P[3][1] - a[1], P[3][2] - a[2]]; let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const q = hypot(...n) || 1, m = [(a[0] + P[1][0]) / 2, 0, (a[2] + P[1][2]) / 2]; n = n.map((v) => v / q); if (y0 !== y1 && n[0] * m[0] + n[2] * m[2] < 0) n = n.map((v) => -v); if (y0 === y1) n = [0, (w1 > w0) === !!o.up ? 1 : -1, 0]; g.quad(P, g.patch(o.tile ?? 'stone', l, max(0.1, hypot(y1 - y0, d1 - d0)), 1.3), { n, c: o.c ?? 1 }); } };
    // its floor
    const top = times(6, (k) => at(k, 1.9, 1.5, 0)); for (let k = 1; k < 5; k++) { const id = [top[0], top[k], top[k + 1]].map((p) => g.v(p, [0, 1, 0], g.uv('stone', 0.05 + (p[0] + 1.9) * 0.23, 0.05 + p[2] * 0.3))); g.tri(...id); }
    face([[1.9, 1.5, 0], [1.9, 1.5, -0.13], [1.8, 1.42, -0.17]]); face([[1.83, 1.445, -0.165], [1.83, 1.445, -0.215]], { tile: 'brass' });
    // a band of slots under it: posts, and only shadow behind. The same measure as the rail over it
    const slot = (k, u) => [0, 1].map((q) => mix(K[k][q], K[k + 1][q], u)); face([[1.5, 1.15, -0.17], [1.5, 1.15, -0.72]], { tile: 'hollow', c: 0.9 });
    for (let k = 0; k < 5; k++) { const L = hypot((K[k + 1][0] - K[k][0]) * 1.78, (K[k + 1][1] - K[k][1]) * 1.4), n = Math.max(2, Math.round(L / 0.2)); for (let i = 0; i <= n; i++) { const [a, b] = slot(k, i / n), x = a * 1.74, z = b * 1.37, big = i === 0 || i === n; if (i === n && k < 4) continue; if (big || i % 3 === 0) g.box([x, -0.45, z], [0.1, 0.5, 0.1], { ...ST, bevel: 0.02 }); else g.at({ p: [x, -0.7, z] }, () => g.lathe([[0.034, 0], [0.034, 0.05], [0.019, 0.09], [0.019, 0.4], [0.034, 0.46], [0.034, 0.5]], { n: 6, ...GOLD })); } }
    face([[1.68, 1.32, -0.68], [1.8, 1.42, -0.7], [1.8, 1.42, -0.8], [1.62, 1.27, -0.86]]); 
    // and then facets, drawn together to a point: ribs down their seams
    const F = [[1.62, 1.27, -0.86], [1.42, 1.12, -1.02], [0.86, 0.72, -1.34], [0.42, 0.4, -1.56], [0.2, 0.22, -1.72]]; face(F, { c: 1.25 }); { const W = [[1.8, -0.02], [1.72, -0.72], ...F.map(([w, , y]) => [w, y])], z = 0.004; skin(g, W.length, 9, (i, j) => [W[i][0] * ((j / 8) * 2 - 1), W[i][1], z], { ...ST, out: () => [0, 0, -1] }); } for (let k = 0; k < 6; k++) sweep(g, F.map(([w, d, y]) => at(k, w, d, y - 0.01)), RIB(0.07, 0.07), { ...ST, tile: 'stone', up: [K[k][0], -0.7, K[k][1] + 0.01] });
    face([[1.43, 1.13, -1.0], [1.46, 1.15, -1.03], [1.41, 1.11, -1.06]], { tile: 'brass' });
    g.at({ p: [0, 0, 0.13] }, () => { g.lathe([[0, -2.3], [0.03, -2.2], [0.075, -2.1], [0.03, -2.0], [0.04, -1.92], [0.13, -1.85], [0.17, -1.76], [0.13, -1.68]], { n: 8, ...GOLD }); });
    both((s) => g.at({ p: [s * 1.33, -0.84, 1.0], r: [PI, 0, 0] }, () => needle(g, [0, 0, 0], 0.12, 0.5, { crockets: 0 })));
    broken(g, [0.95, -0.06, 1.36], [0.15, 0.07, 0.09], 41, { tris: 30, cuts: [[[0, 0, 0], [0, 1, 0]]] });
  }, { origin: 'edge', ground: false, reach: 0.6, deep: 0.5 });
}

const PIN = [0, -0.42, 0.06];
function metronome(make) {
  make('stair', 'stairPendulum', (g) => {
    // the bracket: a small gable of stone upside down, a brass sector behind the rod
    g.box([0, -0.045, 0], [0.62, 0.09, 0.7], { ...ST, bevel: 0.02 }).box([0, -0.11, 0], [0.5, 0.05, 0.5], { ...GOLD, bevel: 0.012 }); both((s) => { sweep(g, curve([[s * 0.24, -0.08, -0.1], [s * 0.26, -0.3, -0.1], [s * 0.13, -0.5, -0.1], [0, -0.62, -0.1]], 4), RIB(0.07, 0.12), { ...ST, cap: false }); g.box([s * 0.1, -0.25, 0.06], [0.05, 0.38, 0.13], { ...ST, bevel: 0.015 }); });
    sweep(g, times(15, (i) => { const a = mix(-0.62, 0.62, i / 14); return [sin(a) * 0.86, PIN[1] - cos(a) * 0.86, -0.1]; }), SQUARE(0.05, 0.035), OLD); both((s) => sweep(g, [[s * 0.1, -0.52, -0.1], [s * 0.42, -1.14, -0.1]], RIB(0.035, 0.04), OLD)); for (let i = 0; i < 7; i++) { const a = mix(-0.54, 0.54, i / 6), q = (d) => [sin(a) * d, PIN[1] - cos(a) * d, -0.075]; g.bar(q(0.87), q(i % 3 ? 0.94 : 1.0), 0.02, { tile: 'brass' }); }
  }, { origin: 'top', ground: false, reach: 0.4, deep: 0.45 });
  make('stair', 'stairPendulum', (g) => {
    g.at({ r: [PI / 2, 0, 0] }, () => g.lathe([[0, -0.1], [0.06, -0.09], [0.06, -0.03], [0.095, -0.02], [0.095, 0.03], [0.05, 0.04], [0.05, 0.1], [0, 0.11]], { n: 10, ...GOLD }));
    g.lathe([[0.02, -2.0], [0.02, -0.05]], { n: 6, ...GOLD }); g.at({ p: [0, -0.92, 0] }, () => prism(g, [[0, -0.12], [0.07, -0.07], [0.09, 0.08], [0.03, 0.12]], 4, { ...OLD, turn: PI / 4 })); // the sliding weight
    // the diamond: two frames, one inside the other, and sky between
    const D = (w, h, y) => [[0, y + h, 0], [w, y, 0], [0, y - h, 0], [-w, y, 0]], Y = -2.56; sweep(g, D(0.53, 0.69, Y), [[-0.06, 0.05], [0.0, 0.16], [0.06, 0.05], [0.06, -0.05], [0, -0.16], [-0.06, -0.05]], { ...GOLD, closed: true }); sweep(g, D(0.24, 0.32, Y), RIB(0.05, 0.12), { ...OLD, closed: true });
    for (const [a, b] of [[[0, 0.66], [0, 0.3]], [[0.5, 0], [0.22, 0]], [[-0.5, 0], [-0.22, 0]], [[0, -0.66], [0, -0.3]]]) sweep(g, [[a[0], Y + a[1], 0], [b[0], Y + b[1], 0]], RIB(0.045, 0.1), { ...GOLD, cap: false });
    g.at({ p: [0, Y - 0.72, 0], r: [PI, 0, 0] }, () => needle(g, [0, -0.06, 0], 0.06, 0.08, { crockets: 0 })); socket(g, 'tip', [0, Y - 0.72, 0]);
  }, { part: 'arm', at: PIN, axis: [0, 0, 1], range: [-0.5, 0.5], ground: false, reach: 0.4, deep: 0.45 });
}

function censer(make) {
  make('stair', 'stairCenser', (g) => {
    for (let k = 0; k < 4; k++) { const a = k * (PI / 2) + PI / 4, q = (r, y) => [sin(a) * r, y, cos(a) * r]; sweep(g, curve([q(0.53, 0.025), q(0.42, 0.08), q(0.2, 0.28), q(0.2, 0.42)], 3), RIB(0.06, 0.08), { ...OLD, up: [cos(a), 0, -sin(a)] }); }
    prism(g, [[0.0, 0.36], [0.2, 0.4], [0.28, 0.5], [0.3, 0.56], [0.27, 0.58], [0.0, 0.5]], 8, OLD);
    // a cage of thin bars round a dark heart, and vents in steps, each smaller than the last
    prism(g, [[0.15, 0.54], [0.15, 1.42]], 6, { tile: 'hollow', c: 1.1 }); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + PI / 8, q = (r, y) => [sin(a) * r, y, cos(a) * r]; sweep(g, curve([q(0.27, 0.56), q(0.33, 0.85), q(0.28, 1.14)], 3), RIB(0.036, 0.04), { ...GOLD, up: [cos(a), 0, -sin(a)] }); }
    ring(g, hoop(0.335, 0.85, 16), 0.018, GOLD);
    for (const [r, y] of [[0.31, 1.14], [0.25, 1.3], [0.19, 1.45]]) { prism(g, [[r * 0.72, y - 0.03], [r, y], [r * 1.02, y + 0.03], [r * 0.7, y + 0.08]], 8, { tile: 'brass', T: 0.6 }); for (let k = 0; k < 8; k += 1) { const a = (k / 8) * TAU; g.box([sin(a) * r * 0.74, y + 0.1, cos(a) * r * 0.74], [0.03, 0.1, 0.03], { ...OLD, bevel: 0.006 }); } }
    prism(g, [[0.2, 1.58], [0.24, 1.6], [0.1, 1.82], [0.085, 1.82]], 8, { tile: 'stone' }); prism(g, [[0.245, 1.585], [0.255, 1.6], [0.235, 1.61]], 8, GOLD); prism(g, [[0.07, 1.8], [0.07, 1.95]], 6, OLD); socket(g, 'smoke', [0, 1.88, 0], { out: [0, 1, 0] });
    g.at({ p: [0, 1.93, 0] }, () => g.lathe([[0.09, 0], [0.075, 0.03], [0.02, 0.1], [0, 0.17]], { n: 6, ...GOLD }));
    // four small spires standing off it
    for (let k = 0; k < 4; k++) { const a = k * (PI / 2) + PI / 4, X = sin(a) * 0.34, Z = cos(a) * 0.34; needle(g, [X, 1.12, Z], 0.075, 0.55, { crockets: 0 }); g.bar([X, 1.14, Z], [X * 0.75, 1.17, Z * 0.75], 0.04, { tile: 'oldbrass' }); }
  }, { origin: 'base', reach: 0.3, deep: 0.55 });
}

export const STAIR_B = [portal, spire, buttress, bridge, newel, balcony, metronome, censer];
