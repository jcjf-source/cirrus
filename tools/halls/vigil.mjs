// The Vigil, after concept-art/realms/03_thousand_lamps/stages/05_the_vigil.jpg: the two arcades that go along the lantern walk, in two pieces
// (a pier with a saint in it and the half arch that a chandelier hangs from, and the arch to the next one), its lanterns, the stairs up to the
// terraces, and what carries it all over the drop. Heights of the arcade are from the floor of the terraces.
import { PI, TAU, abs, cos, curve, hypot, max, min, mix, sin } from '../propkit.mjs';
import { Lump, SQUARE, both, candle, clamp, plate, ring, hoop, round, sweep, times, voussoirs } from '../propkit2.mjs';
import { bond, grime, ivory, mould, saint, slab, stack, warm } from '../props_lamps9.mjs';
import { BZ, D, IR, baluster, lite, shaft } from '../props_halls1.mjs';

const { sqrt } = Math;
const o = { reach: 1, deep: 0.42, rays: 12, origin: 'base' }, up = { ...o, ground: false };
const crumble = (g, list) => { for (const [x, y, z, w, h, d] of list) g.at({ p: [x, y, z], r: [g.R(-0.12, 0.12), g.R(-0.4, 0.4), g.R(-0.12, 0.12)] }, () => slab(g, [0, 0, 0], [w, h, d], { bevel: 0.07, c: g.R(0.82, 1) })); };
// what fn builds, with its bevels in another shade: dark where blocks meet, pale where an edge is worn
const edges = (g, k, fn) => { const from = g.p.length; fn(); for (let i = from; i < g.p.length; i += 3) if (max(abs(g.n[i]), abs(g.n[i + 1]), abs(g.n[i + 2])) < 0.94) for (let q = 0; q < 3; q++) g.c[i + q] *= k; };
// a row of small teeth under a moulding, along x, looking to z
const teeth = (g, x0, x1, y, z, s = 1) => { const n = Math.round((x1 - x0) / 0.3); times(n, (i) => g.box([mix(x0, x1, (i + 0.5) / n), y, z + s * 0.05], [0.16, 0.17, 0.16], { ...D, T: 3, bevel: 0, skip: s > 0 ? '-z' : '+z', c: g.R(0.95, 1.12) })); };
// a long bar in short lengths, so that the stone on it is not drawn out
const fine = (P, step = 0.55) => P.slice(1).flatMap((b, i) => { const a = P[i], n = max(1, Math.ceil(hypot(...b.map((v, k) => v - a[k])) / step)); return times(n, (j) => a.map((v, k) => mix(v, b[k], j / n))); }).concat([P.at(-1)]);
// a smooth shaft in long drums. The leaves of its head are carved on the bell, before and behind
const column = (g, [x, y, z], r, h, { n = 14, head = r * 3 } = {}) => g.at({ p: [x, y, z] }, () => {
  const a = r * 1.5, b = h - head, k = max(1, Math.round((b - a) / 2.4)), L = (b - a) / k, q = { ...D, T: 5 }, m = Math.ceil(n / 4) * 4, W = r * 1.72;
  g.lathe([[r * 1.55, 0], [r * 1.55, a * 0.4], [r * 1.3, a * 0.5], [r * 1.36, a * 0.75], [r, a]], { n, ...q }); times(k, (i) => g.lathe([[r * 0.96, a + i * L, 'dressed', 0.4], [r, a + i * L + 0.04], [r, a + (i + 1) * L - 0.04], [r * 0.96, a + (i + 1) * L, 'dressed', 0.4]], { n, ...q, c: g.R(0.92, 1.02) }));
  g.lathe([[r, b], [r * 1.16, b + head * 0.04], [r * 1.16, b + head * 0.1], [r, b + head * 0.12]], { n, ...q }); g.lathe([[r, b + head * 0.1], [r * 1.12, b + head * 0.32], [r * 1.3, b + head * 0.56], [W, b + head * 0.8], [W * 0.98, b + head * 0.84]], { n: m, tile: 'capital', c: [0.86, 0.82, 0.76], see: { key: 'capital', R: W * 0.98, lo: b + head * 0.02, hi: b + head * 0.92, k: 0.86 } });
  // the tips of the leaves stand out from it
  for (const [f, q2, w] of [[0.52, 1.24, 0.5], [0.82, 1.66, 0.56]]) times(8, (i) => { const t = ((i + (f < 0.6 ? 0.5 : 0)) / 8) * TAU; g.at({ p: [sin(t) * r * q2, b + head * f, cos(t) * r * q2], r: [0, t, 0] }, () => sweep(g, [[0, -head * 0.12, -r * 0.1], [0, 0, r * 0.06], [0, -head * 0.03, r * 0.24]], SQUARE(r * w, r * 0.13), { ...D, up: [0, 0, 1], T: 1.2, c: 1.08 })); });
  slab(g, [0, h - head * 0.08, 0], [r * 3.6, head * 0.16, r * 3.6], { bevel: 0.03 });
});
const PIER = { w: 3.1, d: 4.2, impost: 8.25, cornice: 14.3 };

// out over the walk from the head of a pier: a bracket, half an arch, a beam, and an iron eye under the block at its end
function rib(g) {
  const w = 0.45; g.at({ r: [0, -PI / 2, 0] }, () => {
      plate(g, [[-0.2, 12.4], [0.92, 12.4], [0.9, 12.1], [0.74, 11.85], [0.56, 11.2], [0.5, 10.5], [0.56, 10.25], [0.42, 9.95], [-0.2, 9.95]], -w, w, { ...D, T: 2, bevel: 0.06 }); slab(g, [0.42, 12.5, 0], [1.3, 0.24, 1.15]); slab(g, [0.3, 9.88, 0], [0.7, 0.18, 0.8]);
      for (const z of [-w, w]) { const s = Math.sign(z); sweep(g, [[0.8, 12.06, z], [0.66, 11.82, z], [0.48, 11.2, z], [0.42, 10.5, z], [0.46, 10.3, z]], SQUARE(0.09, 0.07), { ...D, up: [0, 0, s], T: 1.6, c: 1.15 }); for (const [x, y, q] of [[0.52, 11.98, 0.27], [0.3, 10.24, 0.2]]) g.at({ p: [x, y, z], r: [s * PI / 2, 0, 0] }, () => g.lathe([[q, -0.02], [q, 0.07], [q * 0.72, 0.09], [q * 0.66, 0.05], [q * 0.4, 0.05], [q * 0.34, 0.1], [0, 0.11]], { n: 14, ...D, T: 2, c: 1.12 })); }
      const A = (k) => (t) => { const a = t * PI / 2, u = -cos(a), v = sin(a); return [4.95 + u * (4.5 + k), 12.6 + v * (3.65 + k), u, v]; };
      edges(g, 0.5, () => { voussoirs(g, A(0), 11, 0.42, -0.36, 0.36, { ...D, bevel: 0.035, T: 2.4, wild: 0.012 }); voussoirs(g, A(0.42), 11, 0.36, -0.46, 0.46, { ...D, bevel: 0.035, T: 2.4, wild: 0.012 }); });
      g.box([2.2, 16.95, 0], [4.6, 0.44, 0.7], { ...D, T: 3, bevel: 0.05 }); g.box([2.2, 17.28, 0], [4.7, 0.26, 0.92], { ...D, T: 3, bevel: 0.05 }); g.box([2.2, 16.66, 0], [4.4, 0.16, 0.84], { ...D, T: 3, bevel: 0.04 });
      g.box([4.95, 16.92, 0], [1.1, 1.35, 1.12], { ...D, T: 2, bevel: 0.07 }); both((s) => { g.at({ p: [4.95, 16.95, s * 0.56], r: [s * PI / 2, 0, 0] }, () => g.lathe([[0.24, 0], [0.22, 0.05], [0.1, 0.08], [0.08, 0.12], [0, 0.13]], { n: 10, ...IR })); });
      // a pierced round in the corner between them
      const c = [1.02, 15.72]; plate(g, [[-0.1, 16.6], [-0.1, 14.3], [0.12, 14.3], [0.14, 16.4], [2.4, 16.42], [2.6, 16.6]], -0.2, 0.2, { ...D, T: 2, bevel: 0.03 });
      for (const [R, k] of [[0.74, 0.2], [0.56, 0.12]]) sweep(g, times(20, (i) => [c[0] + cos((i / 20) * TAU) * R, c[1] + sin((i / 20) * TAU) * R, 0]), SQUARE(0.34, k), { ...D, up: [0, 0, 1], closed: true, T: 1.6 });
      times(4, (i) => { const a = PI / 4 + (i * PI) / 2, x = c[0] + cos(a) * 0.27, y = c[1] + sin(a) * 0.27; sweep(g, times(7, (j) => { const b = a - 1.9 + (j / 6) * 3.8; return [x + cos(b) * 0.24, y + sin(b) * 0.24, 0]; }), SQUARE(0.2, 0.08), { ...D, up: [0, 0, 1], T: 1.6 }); });
    });
    ring(g, hoop(0.34, 0, 14, 'z').map(([x, y, z]) => [x, y + 15.92, z + 4.95]), 0.075, { n: 6, c: 0.6 });
}
function arcade(make) {
  make('halls', 'hallVigilPier', (g) => {
    const { w, d, impost: I, cornice: C } = PIER, m = -d / 2;
    mould(g, [0, 0, m], [w, d], [[0.3, 0.68], [0.18, 0.14], [0.07, 0.13]], { cuts: 2 });
    edges(g, 0.36, () => stack(g, [0, m], [w, d], 0.95, I, { h: 0.6, len: 1.0, wild: 0.03 }));
    for (let i = 0; i < g.p.length; i += 3) if (abs(g.n[i]) > 0.6 && g.p[i + 1] > 0.95 && g.p[i + 2] < -0.2 && g.p[i + 2] > -3.6) for (let k = 0; k < 3; k++) g.c[i + k] *= 0.5; // the dark behind the shafts
    both((s) => {
      for (const z of [-0.72, -2.4]) { slab(g, [s * (w / 2 + 0.26), 0.45, z], [1.1, 0.9, 1.15]); column(g, [s * (w / 2 + 0.28), 0.9, z], 0.36, I - 0.88, { n: 14, head: 1.15 }); }
    });
    edges(g, 1.3, () => mould(g, [0, I, m], [w, d], [[0.1, 0.14], [0.24, 0.16], [0.4, 0.26]], { cuts: 2 })); teeth(g, -w / 2 - 0.2, w / 2 + 0.2, I + 0.05, 0.1);
    edges(g, 0.36, () => stack(g, [0, m], [w, d - 0.1], I + 0.55, C, { h: 0.6, len: 1.0, wild: 0.03, sides: '+z-z' }));
    both((s) => { slab(g, [s * 1.36, (I + C) / 2 + 0.28, 0.02], [0.4, C - I - 0.6, 0.24], { bevel: 0.06 }); });
    edges(g, 1.3, () => mould(g, [0, C, m], [w, d], [[0.12, 0.16], [0.28, 0.2], [0.4, 0.24]], { cuts: 2 })); teeth(g, -w / 2, w / 2, C - 0.1, 0);
    // what is left of the storey above
    edges(g, 0.4, () => stack(g, [0, m], [2.7, 3.7], C + 0.55, C + 2.5, { h: 0.55, len: 0.95, wild: 0.05 }));
    crumble(g, [[-0.8, C + 2.75, -1.2, 1.0, 0.62, 1.3], [0.5, C + 2.7, -1.1, 1.2, 0.5, 1.2], [-0.7, C + 2.8, -2.8, 1.1, 0.7, 1.6], [0.7, C + 2.75, -3, 1.1, 0.56, 1.3], [-0.3, C + 3.3, -2.0, 1.4, 0.66, 1.5], [-0.6, C + 3.85, -2.3, 0.95, 0.6, 1.0], [0.75, C + 3.1, -2.1, 0.7, 0.44, 0.8]]);
    // the house of the saint: two steps, two piers, an arch and a gable, and the dark behind her
    edges(g, 0.4, () => stack(g, [0, 0.32], [3.3, 0.86], 0, 1.04, { h: 0.5, len: 0.85, wild: 0.02 })); slab(g, [0, 1.1, 0.33], [3.44, 0.14, 0.96], { cuts: 2 });
    edges(g, 0.4, () => stack(g, [0, 0.24], [2.5, 0.74], 1.17, 1.7, { h: 0.5, len: 0.8, wild: 0.015 })); slab(g, [0, 1.76, 0.25], [2.64, 0.14, 0.84], { cuts: 2 });
    const F = 0.5, SP = 4.1, r = 0.5;
    both((s) => {
      g.box([s * 0.74, 2.95, F / 2], [0.4, 2.26, F], { ...D, T: 2.4, bevel: 0.04 }); slab(g, [s * 0.74, 1.97, F / 2 + 0.03], [0.5, 0.3, F + 0.06]);
      mould(g, [s * 0.74, 3.96, F / 2], [0.4, F], [[0.04, 0.06], [0.1, 0.1], [0.06, 0.06]]);
    });
    g.quad([[-0.62, 1.8, 0.05], [0.62, 1.8, 0.05], [0.62, 4.8, 0.05], [-0.62, 4.8, 0.05]], g.patch('dressed', 1.2, 3, 4), { n: [0, 0, 1], c: 0.16 }); both((s) => g.quad([[s * 0.54, 1.8, F], [s * 0.54, 1.8, 0.05], [s * 0.54, 4.3, 0.05], [s * 0.54, 4.3, F]], g.patch('dressed', 0.5, 2.4, 4), { n: [-s, 0, 0], c: 0.32 }));
    const A = round(r, SP + 0.08); voussoirs(g, A, 9, 0.17, 0.05, F + 0.06, { ...D, bevel: 0.03, T: 2, gap: 0.01 });
    plate(g, [[-0.93, SP + 0.08], ...times(11, (i) => { const [x, y, u, v] = A(i / 10); return [x + u * 0.1, y + v * 0.1]; }), [0.93, SP + 0.08], [0.93, 4.46], [0, 5.36], [-0.93, 4.46]], 0.02, F, { ...D, T: 3, bevel: 0.02 });
    both((s) => g.at({ p: [s * 0.5, 4.99, F / 2 + 0.08], r: [0, 0, -s * 0.77] }, () => { slab(g, [0, 0, 0], [1.5, 0.15, F + 0.32], { bevel: 0.05 }); slab(g, [0, -0.13, -0.05], [1.38, 0.11, F + 0.2], { bevel: 0.04 }); }));
    const L = new Lump(1501); saint(L, false); both((q) => L.blob([0.013 + q * 0.05, 2.985, 0.222], [0.034, 0.02, 0.04], 0.02, true));
    // light on what stands out, dark in the folds and under the veil
    g.at({ p: [0, 1.83, 0.24], s: 0.72 }, () => L.cast(g, { cell: 0.024, tris: 6400, tile: 'dressed', T: 4, look: (p, n) => { const e = 0.07, a = clamp(L.at(p[0] + n[0] * e, p[1] + n[1] * e, p[2] + n[2] * e) / e), under = clamp(0.5 + 0.5 * n[1]), f = (0.16 + 0.95 * a ** 1.6) * mix(0.62, 1.1, under) * mix(0.45, 1, clamp(n[2] * 0.8 + 0.5)); return [f * 1.2, f * 1.12, f]; } }));
    grime(g, ([x, y, z], n) => max(n[1] < -0.5 ? 0.35 : 0, y < 0.6 ? 0.15 : 0, 0.16 * clamp((y - 9) / 8)));
    const from = g.p.length; rib(g); for (let i = from; i < g.p.length; i += 3) { g.c[i] *= 0.62; g.c[i + 1] *= 0.66; g.c[i + 2] *= 0.72; }
    warm(g, (x, y, z) => (z < -0.3 ? 0.25 * clamp(1 - abs(y - 1) / 2) : y > 7.6 ? 0.8 * clamp(1 - hypot((x - 0.5) * 0.7, y - 9.6) / 2.6) : clamp(1 - hypot(x * 0.7, y - 1.6) / 3.6) ** 0.8));
  }, o);

  // from pier to pier: fifteen metres from the middle of one to the middle of the next
  make('halls', 'hallVigilArch', (g) => {
    const half = 5.55, rise = 4.12, Y = PIER.impost + 0.56, C = PIER.cornice, E = 7.5 - PIER.w / 2, z0 = -3.7, z1 = -0.3, R = 1.3;
    const way = (k) => (t) => { const a = PI - t * PI, x = cos(a) * half, y = sin(a) * rise, l = hypot(x / half / half, y / rise / rise), u = x / half / half / l, v = y / rise / rise / l; return [x + u * k, Y + y + v * k, u, v]; };
    for (const [k, h, e, n] of [[0, 0.36, -0.72, 19], [0.32, 0.36, -0.2, 18], [0.66, 0.48, 0.36, 17]]) edges(g, 0.42, () => voussoirs(g, way(k), n, h, z0 - e, z1 + e, { ...D, bevel: 0.035, gap: 0.012, wild: 0.012, T: 2.6 })); // three orders, each set back from the last
    for (const [z, s] of [[z1, 1], [z0, -1]]) for (const [k, w, e] of [[1.2, 0.2, 0.0], [0.92, 0.1, 0.34], [0.7, 0.13, 0.36], [0.36, 0.12, -0.18], [0.04, 0.12, -0.7]]) sweep(g, times(29, (i) => { const [x, y] = way(k)(i / 28); return [x, y, z + s * (e + 0.02)]; }), SQUARE(w, 0.14), { ...D, up: [0, 0, s], cap: false, T: 2.4 });
    const gap = (y) => { const v = (y - Y) / (rise + R); return v >= 1 ? 0 : (half + R) * sqrt(1 - v * v) - 0.05; };
    for (const [z, s] of [[z1 - 0.05, 1], [z0 + 0.05, -1]]) edges(g, 0.36, () => bond(g, { y0: Y, y1: C, h: 0.6, len: 1.0, wild: 0.03, at: (x, y) => [[x, y, z], [0, 0, s]], spans: (y) => { const k = gap(y); return k > 0.1 ? (k < E ? [[-E, -k], [k, E]] : []) : [[-E, E]]; } })); teeth(g, -E, E, C - 0.1, z1 - 0.05);
    plate(g, [...times(17, (i) => way(0.9)(i / 16).slice(0, 2)), [E, Y], [E, C], [-E, C], [-E, Y]], z0 + 0.12, z1 - 0.12, { ...D, T: 5, bevel: 0, c: 0.5 });
    edges(g, 1.3, () => { for (const [e, y, h] of [[0.1, C + 0.08, 0.16], [0.24, C + 0.26, 0.2], [0.38, C + 0.48, 0.24]]) slab(g, [0, y, (z0 + z1) / 2], [2 * E, h, z1 - z0 + 2 * e], { cuts: 5 }); });
    // what is left of a parapet along the back of it
    edges(g, 0.45, () => { for (let x = -E + 0.5; x < E - 0.4; x += 1.02) { const h = 0.35 + 0.75 * abs(sin(x * 1.3 + 0.6)) * (0.6 + 0.4 * sin(x * 3.1)); if (h > 0.45) slab(g, [x, C + 0.6 + h / 2, z0 + 0.3 + g.R(-0.06, 0.06)], [0.98, h, 0.62], { bevel: 0.06, c: g.R(0.85, 1) }); } }); crumble(g, [[-3.4, C + 0.72, z0 + 1.2, 0.6, 0.3, 0.5], [0.9, C + 0.7, z0 + 1.35, 0.45, 0.26, 0.6], [3.7, C + 0.72, z0 + 1.1, 0.7, 0.32, 0.45], [1.7, C + 0.68, z0 + 1.9, 0.34, 0.2, 0.3]]);
    // its keystone
    for (const s of [0, PI]) g.at({ p: [0, 0, (z0 + z1) / 2], r: [0, s, 0] }, () => { const lo = 0.6; plate(g, [[-0.32, Y + rise + lo], [0.32, Y + rise + lo], [0.42, Y + rise + 1.36], [-0.42, Y + rise + 1.36]], 1.7, 2.17, { ...D, T: 2, bevel: 0.05, c: 1.05 }); for (const q of [0.86, 1.08]) both((k) => sweep(g, curve([[0, Y + rise + q - 0.16, 2.19], [k * 0.14, Y + rise + q, 2.21], [k * 0.05, Y + rise + q + 0.14, 2.19]], 3), SQUARE(0.05, 0.05), { ...D, up: [0, 0, 1] })); });
    grime(g, ([, y], n) => max(n[1] < -0.4 ? 0.46 : 0, 0.12));
  }, up);

}

function under(g) {
  const L = 7.4, z = 2.94, half = 2.05, SP = -2.3, cx = 3.7, top = (x) => clamp((x - 0.05) / 6.6) * 2.6667 - 0.2, A = round(half, SP, 0, PI, cx), B = (k) => (t) => { const [x, y, u, v] = A(t); return [x + u * k, y + v * k, u, v]; }, low = -13;
  g.at({ r: [0, PI / 2, 0] }, () => { // x now goes up with the stairs
    for (const s of [1, -1]) {
      edges(g, 0.4, () => bond(g, { y0: low, y1: 2.5, h: 0.5, len: 0.9, wild: 0.025, at: (x, y) => [[x, y, s * z], [0, 0, s]], spans: (y) => { const from = y < top(0) ? 0 : y / 2.6667 * 6.6 + 0.55, r = half + 0.42, k = y < SP ? half : y < SP + r ? sqrt(r * r - (y - SP) ** 2) : 0; if (from > L - 0.2) return []; return k > 0.1 ? [[from, cx - k], [cx + k, L]] : [[from, L]]; } }));
      sweep(g, fine([[0, top(0) + 0.02, s * z], [6.65, top(6.65) + 0.02, s * z], [L, top(L), s * z]]), SQUARE(0.42, 0.28), { ...D, up: [0, 1, 0], T: 2.4 });
      for (const x of [cx - half - 0.5, cx + half + 0.5]) { slab(g, [x, SP - 0.05, s * z], [1.25, 0.22, 0.5]); slab(g, [x, SP - 0.28, s * z], [1.05, 0.24, 0.34]); }
    }
    voussoirs(g, A, 15, 0.44, -z - 0.08, z + 0.08, { ...D, bevel: 0.045, gap: 0.006, wild: 0.015, T: 2.4 });
    both((s) => { const x = cx + s * half; g.quad([[x, low, z], [x, low, -z], [x, SP, -z], [x, SP, z]], g.patch('dressed', 3, 3, 4), { n: [-s, 0, 0], c: 0.6 }); });
    plate(g, [[0.02, low], [cx - half - 0.02, low], [cx - half - 0.02, SP], ...times(11, (i) => B(0.2)(i / 10).slice(0, 2)), [cx + half + 0.02, SP], [cx + half + 0.02, low], [L - 0.02, low], [L - 0.02, top(L) - 0.1], [6.6, top(6.6) - 0.1], [0.02, top(0) - 0.1]], -z + 0.06, z - 0.06, { ...D, T: 5, bevel: 0, c: 0.42 });
  });
}
function walk(make) {
  const bz = { ...BZ, c: 0.78 };
  // a lantern on a post, six metres high. The panes are added by the stage
  make('halls', 'hallVigilLantern', (g) => {
    const eight = { n: 6, ...bz, turn: 0 };
    const step = (rows) => rows.slice(1).forEach((b, i) => g.lathe([rows[i], b], eight)); // sharp from ring to ring
    step([[0.64, 0], [0.64, 0.12], [0.56, 0.17], [0.56, 0.3], [0.49, 0.36], [0.4, 0.42], [0.36, 0.94], [0.44, 1.0], [0.44, 1.08], [0.32, 1.14], [0.22, 1.28], [0.26, 1.34], [0.26, 1.4], [0.13, 1.48], [0.1, 1.64]]);
    times(6, (i) => { const a = ((i + 0.5) / 6) * TAU; g.at({ r: [0, a, 0] }, () => { plate(g, [[-0.1, 0.4], [0.1, 0.4], [0.07, 0.86], [0, 0.95], [-0.07, 0.86]], 0.36, 0.41, { ...bz, bevel: 0.01, c: 1.05 }); }); });
    g.lathe([[0.1, 1.6], [0.085, 2.4], [0.13, 2.44], [0.13, 2.52], [0.085, 2.56], [0.08, 3.4], [0.12, 3.45], [0.12, 3.52], [0.08, 3.56], [0.09, 3.9], [0.17, 3.98], [0.11, 4.06], [0.2, 4.2], [0.12, 4.26], [0.24, 4.42], [0.46, 4.56], [0.46, 4.56], [0.52, 4.6], [0.52, 4.68], [0.44, 4.72], [0, 4.72]], { n: 8, ...bz });
    times(6, (i) => { const a = (i / 6) * TAU, b = ((i + 0.5) / 6) * TAU; g.bar([sin(a) * 0.4, 4.7, cos(a) * 0.4], [sin(a) * 0.44, 5.62, cos(a) * 0.44], 0.055, { tile: 'bronze', c: 0.8 }); g.at({ r: [0, b, 0] }, () => { // tracery at the head of each pane
      g.tube(times(9, (k) => { const t = (k / 8) * PI; return [-cos(t) * 0.19, 5.3 + sin(t) * 0.2, 0.375]; }), 0.016, { n: 4, ...bz }); g.tube([[0, 4.72, 0.35], [0, 5.32, 0.37]], 0.011, { n: 4, ...bz }); g.box([0, 5.58, 0.37], [0.42, 0.1, 0.05], { ...bz, bevel: 0.01 }); g.box([0, 4.78, 0.35], [0.4, 0.09, 0.05], { ...bz, bevel: 0.01 }); });
      g.at({ r: [0, a, 0] }, () => { g.tube(curve([[0, 5.6, 0.45], [0, 5.66, 0.58], [0, 5.78, 0.6]], 2), 0.024, { n: 4, ...bz }); g.tube(curve([[0, 4.62, 0.48], [0, 4.52, 0.6], [0, 4.4, 0.58]], 2), 0.024, { n: 4, ...bz }); }); });
    step([[0.42, 5.6], [0.55, 5.63], [0.55, 5.72], [0.47, 5.77], [0.33, 5.9], [0.21, 6.08], [0.13, 6.28], [0.1, 6.36], [0.15, 6.39], [0.15, 6.43], [0.06, 6.48], [0.09, 6.54], [0.04, 6.6], [0.0, 6.92]]);
    times(6, (i) => { const a = (i / 6) * TAU, b = ((i + 0.5) / 6) * TAU; g.at({ p: [sin(a) * 0.53, 5.66, cos(a) * 0.53] }, () => g.lathe([[0.045, 0], [0.045, 0.14], [0.065, 0.17], [0.03, 0.22], [0, 0.42]], { n: 5, ...bz }));
      g.at({ r: [0, b, 0] }, () => { plate(g, [[-0.2, 5.7], [0.2, 5.7], [0, 6.04]], 0.43, 0.47, { ...bz, bevel: 0.01, c: 1.1 }); g.tube([[-0.21, 5.71, 0.48], [0, 6.07, 0.48], [0.21, 5.71, 0.48]], 0.018, { n: 4, ...bz }); g.at({ p: [0, 6.05, 0.46] }, () => g.lathe([[0.03, 0], [0.04, 0.04], [0, 0.12]], { n: 4, ...bz })); }); });
    candle(g, [0, 4.72, 0], { r: 0.13, h: 0.36, n: 8, runs: 2, lit: { size: 0.8 } });
    warm(g, (x, y) => clamp(1 - abs(y - 5.1) / 0.9) * 0.9 + 0.3);
  }, o);

  // fourteen treads up to a terrace, and the balustrades that go up with them. As long as it is painted: 6.6 metres for 2.667
  make('halls', 'hallVigilStairs', (g) => {
    const N = 12, T = 6.6 / N, H = 2.6667 / N, w = 2.32, x = 2.66, L = N * T, Y = N * H;
    times(N, (i) => g.box([0, H * (i + 0.5) - 0.06, -T * (i + 0.5) - 0.02], [2 * w, H + 0.12, T + 0.08], { ...D, cuts: 3 + (i % 2), bevel: 0.035, T: 2.4, skip: '-y-z', c: g.R(0.86, 1) }));
    const from = g.p.length; both((s) => {
      // a bar that goes up with the stairs, in three stones
      const bar = (y, w, h, e = 0) => times(3, (i) => { const t = (i + 0.5) / 3, l = hypot(Y, L) / 3; g.at({ p: [s * x, y + t * Y, 0.05 + e - t * L], r: [Math.atan2(Y, L), 0, 0] }, () => g.box([0, 0, 0], [w, h, l - 0.012 + (e ? 0.06 : 0)], { ...D, T: 3, bevel: 0.03, c: g.R(0.9, 1.04) })); });
      bar(0.1, 0.5, 0.3); bar(0.27, 0.4, 0.07); bar(1.08, 0.28, 0.1); bar(1.21, 0.42, 0.16, 0.03);
      times(13, (i) => { const t = (i + 0.5) / 13; baluster(g, s * x, 0.25 + t * Y, -t * L, 0.8, 10, 1.15); });
    });
    // what is under them: a wall on either side with an arch through both
    under(g);
    for (let i = from; i < g.p.length; i++) g.c[i] *= g.p[i - (i % 3) + 1] < g.p[i - (i % 3) + 2] * -0.404 - 0.25 ? 0.34 : 0.72;
    grime(g, ([, y]) => 0.06 + 0.66 * clamp((-1.2 - y) / 9));
  }, up);

  // one length of the side of the walk, from the middle of one arch to the middle of the next, with the buttress between them. Top at 0
  make('halls', 'hallVigilFlank', (g) => {
    const W = 5.4, half = 1.8, SP = -4.1, low = -15, z = 0;
    slab(g, [0, -0.14, -0.2], [W, 0.28, 1.15], { cuts: 4 }); slab(g, [0, -0.42, -0.26], [W, 0.28, 0.82], { cuts: 3 }); slab(g, [0, -0.66, -0.32], [W, 0.2, 0.6], { cuts: 4 });
    for (const s of [1, -1]) { // an arch in the wall on either side, half of it here
      const A = (t) => { const a = t * PI / 2; return [s * (W / 2 - cos(a) * half), SP + sin(a) * half, s * cos(a) * 1, sin(a)].map((v, i) => (i === 2 ? s * cos(a) : v)); };
      voussoirs(g, (t) => { const [x, y] = A(t), a = t * PI / 2; return [x, y, -s * cos(a), sin(a)]; }, 6, 0.4, z - 0.75, z + 0.06, { ...D, bevel: 0.045, gap: 0.012, wild: 0.015, T: 2.4 });
      slab(g, [s * (W / 2 - half - 0.3), SP - 0.1, z - 0.3], [0.75, 0.2, 0.9]);
    }
    edges(g, 0.4, () => bond(g, { y0: low, y1: -0.75, h: 0.6, len: 1.0, wild: 0.03, at: (x, y) => [[x, y, z], [0, 0, 1]], spans: (y) => { const r = half + 0.38, k = y < SP ? half : y < SP + r ? sqrt(r * r - (y - SP) ** 2) : 0; return k > 0.1 ? [[-W / 2 + k, W / 2 - k]] : [[-W / 2, W / 2]]; } }));
    g.quad([[-W / 2, low, -0.75], [W / 2, low, -0.75], [W / 2, -0.7, -0.75], [-W / 2, -0.7, -0.75]], g.patch('dressed', 5, 5, 6), { n: [0, 0, 1], c: 0.3 });
    both((s) => g.quad([[s * (W / 2 - half), low, 0], [s * (W / 2 - half), low, -0.75], [s * (W / 2 - half), SP, -0.75], [s * (W / 2 - half), SP, 0]], g.patch('dressed', 3, 3, 4), { n: [s, 0, 0], c: 0.5 }));
    stack(g, [0, 0.42], [1.3, 0.96], low, -0.6, { h: 0.7, len: 1.0, sides: '+z+x-x' }); mould(g, [0, -0.62, 0.42], [1.3, 0.96], [[0.05, 0.16], [0.14, 0.2], [0.2, 0.28]]); mould(g, [0, -5.3, 0.42], [1.3, 0.96], [[0.08, 0.16], [0.2, 0.2], [0.1, 0.18]]); slab(g, [0, -10.4, 0.5], [1.9, 9.2, 1.4], { c: 0.8 }); g.at({ p: [0, -0.3, 0.4], r: [0.62, 0, 0] }, () => slab(g, [0, 0, 0], [1.42, 0.16, 1.2], { cuts: 2 }));
    grime(g, ([, y], n) => 0.1 + 0.62 * clamp((-1 - y) / 10));
  }, up);

  // one candle, a metre high, in what has run from it
  make('halls', 'hallVigilCandle', (g) => {
    const L = new Lump(1550); L.blob([0, 0, 0], [0.4, 0.045, 0.34], 0.05).blob([0.2, 0, 0.16], [0.3, 0.035, 0.2], 0.05).blob([-0.26, 0, -0.1], [0.2, 0.03, 0.26], 0.05).run([[0.3, 0, 0.1], [0.5, 0, 0.3], [0.62, 0, 0.28]], 0.05, 0.05).run([[-0.2, 0, 0.2], [-0.32, 0, 0.44]], 0.06, 0.05).stump([0, 0, 0], 0.18, 0.26, { crater: 0, k: 0.12 }); for (const [a, h] of [[0.4, 0.5], [2.1, 0.34], [3.6, 0.62], [5, 0.28]]) L.run([[cos(a) * 0.17, h, sin(a) * 0.17], [cos(a) * 0.19, h * 0.4, sin(a) * 0.19], [cos(a) * 0.24, 0.02, sin(a) * 0.24]], (t) => 0.02 + 0.03 * t, 0.03);
    L.cut([0, -0.01, 0], [0, -1, 0]).cast(g, { cell: 0.03, tris: 420, T: 1.4, look: ivory }); candle(g, [0, 0, 0], { r: 0.17, h: 1, n: 10, runs: 5, lit: { size: 1.05 } }); warm(g, (x, y) => 0.15 + 0.85 * clamp((y - 0.1) / 0.8));
    for (let i = 0; i < g.p.length; i += 3) { const k = mix(0.62, 1.7, clamp((g.p[i + 1] - 0.15) / 0.8) ** 1.4); for (let q = 0; q < 3; q++) g.c[i + q] *= k; } // the flame shines down into it
  }, { ...o, deep: 0.2, reach: 0.3 });

  const lumpy = (L, k, f) => { L.warp = (x, y, z) => k * (sin(x * f + 1.3 * sin(z * f * 0.7)) * sin(y * f * 1.3 + 2 * sin(x * f * 0.6)) + 0.5 * sin(z * f * 2.1 + y * f * 1.7) * sin(x * f * 2.3 + 0.7)); return L; };
  const rough = (low) => (p, n) => { const k = (0.6 + 0.3 * n[1]) * mix(1, 0.42, clamp(-p[1] / low)); return [k * 1.02, k, k * 0.97]; };
  // the rock under a terrace, or an island: it draws in as it hangs down
  make('halls', 'hallVigilCliff', (g) => {
    const L = new Lump(1541), out = (y) => 1 - clamp(-y / 11.6) ** 2;
    // pillars of it side by side, each broken off at its own height
    L.put((x, y, z) => { const a = Math.atan2(x / 5.3, (z + 2.2) / 2.9), f = 0.5 + 0.5 * cos(a * 9 + 1.7 * sin(a * 2) + 0.35 * y), e = 0.86 + 0.16 * f ** 0.6 - 0.1 * (0.5 + 0.5 * sin(a * 5 + 1)) * clamp(-y / 5) + 0.05 * sin(y * 1.9 + 3 * sin(a * 3)), c = 0.5 * sin(y * 0.5) * clamp(-y / 6); return max((hypot((x - c) / 5.3, (z + 2.2) / 2.9) - max(0.02, out(y)) * e) * 2.1, -11.7 - y, y); }, [-6, -11.7, -5.6], [6, 0, 1.2], 0.05);
    lumpy(L, 0.1, 1.7).cut([0, 0, 0], [0, 1, 0]).cast(g, { cell: 0.24, tris: 2600, tile: 'stone', T: 7, sharp: true, look: (p, n) => { const e = 0.5, a = clamp(L.at(p[0] + n[0] * e, p[1] + n[1] * e, p[2] + n[2] * e) / e); return rough(12)(p, n).map((v) => v * mix(0.5, 1.1, a)); } });
  }, up);
  // four metres of the edge of a terrace: a coping, a plain band and a moulding under it. The edge of the floor is at 0
  make('halls', 'hallVigilLedge', (g) => {
    const bar = (y, h, front, n, o = {}) => times(n, (i) => g.box([((i + 0.5) / n - 0.5) * 4, y + g.R(-0.008, 0.008), front / 2 - 0.4 + g.R(-0.012, 0.012)], [4 / n - 0.014, h, front + 0.8], { ...D, T: 3, bevel: 0.035, skip: '-z', c: g.R(0.84, 1), ...o }));
    bar(-0.13, 0.25, 0.5, 3); bar(-0.31, 0.1, 0.4, 4); bar(-0.42, 0.12, 0.3, 3); bar(-0.76, 0.56, 0.14, 4, { c: 0.86 }); bar(-1.1, 0.13, 0.24, 3); bar(-1.25, 0.17, 0.36, 4);
    grime(g, ([, y], n) => max(n[1] < -0.4 ? 0.4 : 0, 0.12 + 0.3 * clamp(-y / 1.4)));
  }, up);
  // wax that has gone over an edge all in one: a sheet two metres wide in broad folds, that parts into a few long tongues. 0 is the top of the edge, its face at z = 0
  make('halls', 'hallVigilSheet', (g) => {
    const L = new Lump(1571), R = L.R, F = [[-0.98, 0.16], [-0.86, 0.34], [-0.76, 0.2], [-0.65, 0.92], [-0.56, 0.7], [-0.45, 0.46], [-0.33, 0.88], [-0.21, 1.34], [-0.07, 1.98], [0.05, 1.5], [0.15, 0.72], [0.27, 1.12], [0.37, 0.5], [0.52, 0.38], [0.64, 0.84], [0.76, 0.3], [0.87, 0.42], [0.98, 0.14]];
    const len = (x) => { let k = 0; while (k < F.length - 2 && F[k + 1][0] < x) k++; const [a, la] = F[k], [b, lb] = F[k + 1]; return [mix(la, lb, clamp((x - a) / (b - a))), min(la, lb)]; };
    // what lies on the top, thin and ragged at the back, and the lip
    for (let i = 0; i < 9; i++) { const x = -0.88 + i * 0.22; L.blob([x, -0.01, -0.12 + R(-0.05, 0.05)], [R(0.18, 0.26), R(0.03, 0.055), R(0.14, 0.3)], 0.06); }
    L.put((x, y, z) => { const [a, b] = len(clamp(x, -0.98, 0.98)), e = 0.1 + 0.78 * min(a, b * 1.3) * (1 + 0.12 * sin(x * 23)), fold = 0.045 + 0.022 * sin(x * 13 + 0.8 * sin(y * 3)) + 0.012 * sin(x * 31 + y * 2), low = clamp(-y / e); return max(abs(z - fold) - mix(0.055, 0.02, low), abs(x) - 0.97, -e - y, y - 0.01) * 0.8; }, [-1, -1.7, -0.06], [1, 0.03, 0.16], 0.05);
    F.forEach(([x, l], i) => { const big = l > 1.1, a = R(-0.05, 0.05), z = 0.045 + (i % 2) * 0.03 + (big ? 0.03 : 0), q = big ? R(0.07, 0.095) : R(0.035, 0.065); L.run([[x + R(-0.03, 0.03), 0.015, -0.1], [x, -0.03, z], [x + a * 0.5, -l * 0.3, z + 0.02], [x + a, -l * 0.62, z], [x + a * 1.2, -l * 0.86, z - 0.01], [x + a * 1.2, -l, z - 0.01]], (t) => q * (t < 0.3 ? mix(0.62, 1, t / 0.3) : mix(1, 0.2, ((t - 0.3) / 0.7) ** 0.8)) + 0.008, 0.05); });
    L.cast(g, { cell: 0.028, tris: 3600, T: 1.1, look: (p, n) => { const f = (e) => clamp(L.at(p[0] + n[0] * e, p[1] + n[1] * e, p[2] + n[2] * e) / e), a = 0.5 * f(0.05) + 0.5 * f(0.13), out = clamp((p[2] - 0.03) / 0.13), k = mix(0.2, 1, a ** 1.3) * mix(0.7, 1.12, out) * mix(1, 0.8, clamp(-p[1] / 1.9)); const t = mix(1.18, 0.78, clamp(-p[1] / 1.1)); return [k * t * 0.93, k * t * mix(0.86, 0.92, a), k * t * mix(0.76, 0.9, a)]; } });
    warm(g, (x, y) => 0.8 * clamp(1 + y / 0.4));
  }, { ...o, deep: 0, ground: false });
  // a boulder in the drop, flat on top and split across
  make('halls', 'hallVigilRock', (g) => {
    const L = new Lump(1547), C = [[-1.9, 0.5, 0.02], [-0.3, 1.5, -0.42], [-0.6, -0.5, 0.12], [0.9, 0.4, -0.1], [2.3, 1.1, -0.5], [2.2, -0.7, 0.05], [0.5, -1.9, 0.24], [-1.9, -1.5, -0.2]];
    // columns of it, split from each other, each with its own flat top, and flat faces all round that draw in as they go down
    const around = times(11, (i) => { const a = ((i + g.R(-0.3, 0.3)) / 11) * TAU; return [cos(a), sin(a), 2.9 + 0.5 * cos(a) ** 2 + g.R(-0.35, 0.3), g.R(0.12, 0.42), g.R(-2.6, -0.8), g.R(0.1, 0.5)]; });
    L.put((x, y, z) => { let out = 9; const open = 0.075 * clamp((y + 1.3) / 1.2);
      for (const [i, [cx, cz, t]] of C.entries()) { let e = y - t - 0.07 * (x - cx) * sin(i * 2.1) - 0.07 * (z - cz) * cos(i * 1.7); for (const [j, [X, Z]] of C.entries()) if (j !== i) { const u = X - cx, v = Z - cz, l = hypot(u, v); e = max(e, ((x - cx) * u + (z - cz) * v) / l - l / 2 + open + 0.03 * sin(x * 5 + z * 7 + y * 3)); } out = min(out, e); }
      for (const [u, v, R, draw, shelf, k] of around) out = max(out, x * u + z * v - R + draw * max(0, -y) + (y < shelf ? k : 0) * 0.6); return max(out, -4.0 - y); }, [-4, -4.1, -3.6], [4, 0.6, 3.6], 0.01);
    lumpy(L, 0.03, 3.1).cast(g, { cell: 0.1, tris: 3800, tile: 'stone', T: 4, sharp: true, look: (p, n) => { const e = 0.3, a = clamp(L.at(p[0] + n[0] * e, p[1] + n[1] * e, p[2] + n[2] * e) / e), k = (0.55 + 0.45 * max(0, n[1])) * mix(0.35, 1, a) * mix(1, 0.5, clamp(-p[1] / 4)); return [k * 1.03, k, k * 0.96]; } });
  }, up);
}
export const HALLS = [arcade, walk];
