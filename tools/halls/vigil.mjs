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
// a long bar in short lengths, so that the stone on it is not drawn out
const fine = (P, step = 0.55) => P.slice(1).flatMap((b, i) => { const a = P[i], n = max(1, Math.ceil(hypot(...b.map((v, k) => v - a[k])) / step)); return times(n, (j) => a.map((v, k) => mix(v, b[k], j / n))); }).concat([P.at(-1)]);
const PIER = { w: 3.1, d: 4.2, impost: 8.25, cornice: 14.3 };

// out over the walk from the head of a pier: a bracket, half an arch, a beam, and an iron eye under the block at its end
function rib(g) {
  const w = 0.45; g.at({ r: [0, -PI / 2, 0] }, () => {
      plate(g, [[-0.2, 12.4], [0.92, 12.4], [0.9, 12.1], [0.74, 11.85], [0.56, 11.2], [0.5, 10.5], [0.56, 10.25], [0.42, 9.95], [-0.2, 9.95]], -w, w, { ...D, T: 2, bevel: 0.06 }); slab(g, [0.42, 12.5, 0], [1.3, 0.24, 1.15]); slab(g, [0.3, 9.88, 0], [0.7, 0.18, 0.8]);
      const A = (k) => (t) => { const a = t * PI / 2, u = -cos(a), v = sin(a); return [4.95 + u * (4.5 + k), 12.6 + v * (3.65 + k), u, v]; };
      voussoirs(g, A(0), 9, 0.42, -0.36, 0.36, { ...D, bevel: 0.05, T: 2.4, wild: 0.012 }); voussoirs(g, A(0.42), 9, 0.36, -0.46, 0.46, { ...D, bevel: 0.05, T: 2.4, wild: 0.012 });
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
    stack(g, [0, m], [w, d], 0.95, I, { h: 0.66, len: 1.15, wild: 0.03 });
    for (let i = 0; i < g.p.length; i += 3) if (abs(g.n[i]) > 0.6 && g.p[i + 1] > 0.95 && g.p[i + 2] < -0.2 && g.p[i + 2] > -3.6) for (let k = 0; k < 3; k++) g.c[i + k] *= 0.5; // the dark behind the shafts
    both((s) => {
      for (const z of [-1.2, -2.85]) { slab(g, [s * (w / 2 + 0.2), 0.45, z], [1.1, 0.9, 1.15]); shaft(g, [s * (w / 2 + 0.17), 0.9, z], 0.37, I - 0.88, { n: 12, head: 1.05 }); }
      for (const z of [-1.2, -2.85]) for (const [h, q, n] of [[0.98, 1, 6], [0.62, 1.12, 6]]) times(n, (i) => { const a = ((i + (h < 0.8 ? 0.5 : 0)) / n) * TAU; g.at({ p: [s * (w / 2 + 0.17) + sin(a) * 0.37 * q * 1.12, I - h, z + cos(a) * 0.37 * q * 1.12], r: [0, a, 0] }, () => { g.box([0, 0, 0], [0.24, 0.34, 0.09], { ...D, T: 1, bevel: 0.03, c: 1.1 }); g.box([0, 0.17, 0.07], [0.17, 0.1, 0.13], { ...D, T: 1, bevel: 0.03, c: 1.2 }); }); });
      slab(g, [s * (w / 2 - 0.02), 4.6, -0.12], [0.34, 7.2, 0.36], { bevel: 0.06 });
    });
    mould(g, [0, I, m], [w, d], [[0.1, 0.14], [0.24, 0.16], [0.4, 0.26]], { cuts: 2 });
    stack(g, [0, m], [w, d - 0.1], I + 0.55, C, { h: 0.66, len: 1.15, wild: 0.03, sides: '+z-z' });
    both((s) => { slab(g, [s * 1.36, (I + C) / 2 + 0.28, 0.02], [0.4, C - I - 0.6, 0.24], { bevel: 0.06 }); });
    mould(g, [0, C, m], [w, d], [[0.12, 0.16], [0.28, 0.2], [0.4, 0.24]], { cuts: 2 });
    // what is left of the storey above
    stack(g, [0, m], [2.7, 3.7], C + 0.55, C + 2.5, { h: 0.62, len: 1.0, wild: 0.05 });
    crumble(g, [[-0.8, C + 2.75, -1.2, 1.0, 0.62, 1.3], [0.5, C + 2.7, -1.1, 1.2, 0.5, 1.2], [-0.7, C + 2.8, -2.8, 1.1, 0.7, 1.6], [0.7, C + 2.75, -3, 1.1, 0.56, 1.3], [-0.3, C + 3.3, -2.0, 1.4, 0.66, 1.5], [-0.6, C + 3.85, -2.3, 0.95, 0.6, 1.0], [0.75, C + 3.1, -2.1, 0.7, 0.44, 0.8]]);
    // the house of the saint: two steps, two piers, an arch and a gable, and the dark behind her
    slab(g, [0, 0.52, 0.32], [3.3, 1.04, 0.86], { cuts: 3 }); slab(g, [0, 1.1, 0.33], [3.44, 0.14, 0.96], { cuts: 2 });
    slab(g, [0, 1.44, 0.24], [2.5, 0.56, 0.74], { cuts: 2 }); slab(g, [0, 1.76, 0.25], [2.64, 0.14, 0.84], { cuts: 2 });
    const F = 0.5, SP = 4.1, r = 0.5;
    both((s) => {
      g.box([s * 0.74, 2.95, F / 2], [0.4, 2.26, F], { ...D, T: 2.4, bevel: 0.04 }); slab(g, [s * 0.74, 1.97, F / 2 + 0.03], [0.5, 0.3, F + 0.06]);
      mould(g, [s * 0.74, 3.96, F / 2], [0.4, F], [[0.04, 0.06], [0.1, 0.1], [0.06, 0.06]]);
    });
    g.quad([[-0.62, 1.8, 0.05], [0.62, 1.8, 0.05], [0.62, 4.8, 0.05], [-0.62, 4.8, 0.05]], g.patch('dressed', 1.2, 3, 4), { n: [0, 0, 1], c: 0.34 }); both((s) => g.quad([[s * 0.54, 1.8, F], [s * 0.54, 1.8, 0.05], [s * 0.54, 4.3, 0.05], [s * 0.54, 4.3, F]], g.patch('dressed', 0.5, 2.4, 4), { n: [-s, 0, 0], c: 0.5 }));
    const A = round(r, SP + 0.08); voussoirs(g, A, 9, 0.17, 0.05, F + 0.06, { ...D, bevel: 0.03, T: 2, gap: 0.01 });
    plate(g, [[-0.93, SP + 0.08], ...times(11, (i) => { const [x, y, u, v] = A(i / 10); return [x + u * 0.1, y + v * 0.1]; }), [0.93, SP + 0.08], [0.93, 4.46], [0, 5.36], [-0.93, 4.46]], 0.02, F, { ...D, T: 3, bevel: 0.02 });
    both((s) => g.at({ p: [s * 0.5, 4.99, F / 2 + 0.08], r: [0, 0, -s * 0.77] }, () => { slab(g, [0, 0, 0], [1.5, 0.15, F + 0.32], { bevel: 0.05 }); slab(g, [0, -0.13, -0.05], [1.38, 0.11, F + 0.2], { bevel: 0.04 }); }));
    const L = new Lump(1501); saint(L, false); g.at({ p: [0, 1.83, 0.2], s: 0.72 }, () => L.cast(g, { cell: 0.03, tris: 4200, tile: 'dressed', T: 1.7, look: (p, n) => { const k = 0.5 + 0.85 * clamp(0.25 + 0.55 * n[2] + 0.45 * n[1]) * (0.75 + 0.25 * clamp(p[1] / 2.6)); return [k * 1.2, k * 1.12, k]; } }));
    grime(g, ([x, y, z], n) => max(n[1] < -0.5 ? 0.35 : 0, y < 0.6 ? 0.15 : 0, 0.16 * clamp((y - 9) / 8)));
    const from = g.p.length; rib(g); for (let i = from; i < g.p.length; i += 3) { g.c[i] *= 0.62; g.c[i + 1] *= 0.66; g.c[i + 2] *= 0.72; }
    warm(g, (x, y, z) => (z < -0.3 ? 0.25 * clamp(1 - abs(y - 1) / 2) : y > 7.6 ? 0.8 * clamp(1 - hypot((x - 0.5) * 0.7, y - 9.6) / 2.6) : clamp(1 - hypot(x * 0.7, y - 1.6) / 3.6) ** 0.8));
  }, o);

  // from pier to pier: fifteen metres from the middle of one to the middle of the next
  make('halls', 'hallVigilArch', (g) => {
    const half = 5.55, rise = 4.12, Y = PIER.impost + 0.56, C = PIER.cornice, E = 7.5 - PIER.w / 2, z0 = -3.7, z1 = -0.3, R = 1.3;
    const way = (k) => (t) => { const a = PI - t * PI, x = cos(a) * half, y = sin(a) * rise, l = hypot(x / half / half, y / rise / rise), u = x / half / half / l, v = y / rise / rise / l; return [x + u * k, Y + y + v * k, u, v]; };
    voussoirs(g, way(0), 17, 0.62, z0 + 0.12, z1 + 0.2, { ...D, bevel: 0.05, gap: 0.014, wild: 0.012, T: 2.6 }); voussoirs(g, way(0.62), 17, 0.52, z0 - 0.02, z1 + 0.36, { ...D, bevel: 0.05, gap: 0.014, wild: 0.012, T: 2.6 });
    for (const [z, s] of [[z1 + 0.32, 1], [z0 - 0.06, -1]]) for (const [k, w] of [[1.22, 0.24], [0.92, 0.12], [0.6, 0.15], [0.12, 0.15]]) sweep(g, times(29, (i) => { const [x, y] = way(k)(i / 28); return [x, y, z + s * 0.08]; }), SQUARE(w, 0.24), { ...D, up: [0, 0, s], cap: false, T: 2.4 });
    const gap = (y) => { const v = (y - Y) / (rise + R); return v >= 1 ? 0 : (half + R) * sqrt(1 - v * v) - 0.05; };
    for (const [z, s] of [[z1 - 0.05, 1], [z0 + 0.05, -1]]) bond(g, { y0: Y, y1: C, h: 0.66, len: 1.15, wild: 0.03, at: (x, y) => [[x, y, z], [0, 0, s]], spans: (y) => { const k = gap(y); return k > 0.1 ? (k < E ? [[-E, -k], [k, E]] : []) : [[-E, E]]; } });
    plate(g, [...times(17, (i) => way(0.5)(i / 16).slice(0, 2)), [E, Y], [E, C], [-E, C], [-E, Y]], z0 + 0.12, z1 - 0.12, { ...D, T: 5, bevel: 0, c: 0.5 });
    for (const [e, y, h] of [[0.1, C + 0.08, 0.16], [0.24, C + 0.26, 0.2], [0.38, C + 0.48, 0.24]]) slab(g, [0, y, (z0 + z1) / 2], [2 * E, h, z1 - z0 + 2 * e], { cuts: 5 });
    slab(g, [0, C - 1.35, (z0 + z1) / 2], [0.01, 0.01, 0.01]);
    // its keystone
    for (const s of [0, PI]) g.at({ p: [0, 0, (z0 + z1) / 2], r: [0, s, 0] }, () => { const lo = s ? 0.06 : -0.12; plate(g, [[-0.32, Y + rise + lo], [0.32, Y + rise + lo], [0.44, Y + rise + 1.3], [-0.44, Y + rise + 1.3]], 1.7, 2.62, { ...D, T: 2, bevel: 0.05, c: 1.05 }); for (const q of [0.35, 0.62, 0.9]) both((k) => sweep(g, curve([[0, Y + rise + q - 0.2, 2.64], [k * 0.14, Y + rise + q, 2.66], [k * 0.05, Y + rise + q + 0.14, 2.64]], 3), SQUARE(0.05, 0.05), { ...D, up: [0, 0, 1] })); });
    grime(g, ([, y], n) => max(n[1] < -0.4 ? 0.34 : 0, 0.12));
  }, up);

}

function under(g) {
  const L = 7.4, z = 2.94, half = 2.05, SP = -2.3, cx = 3.7, top = (x) => clamp((x - 0.05) / 6.6) * 2.6667 - 0.2, A = round(half, SP, 0, PI, cx), B = (k) => (t) => { const [x, y, u, v] = A(t); return [x + u * k, y + v * k, u, v]; }, low = -13;
  g.at({ r: [0, PI / 2, 0] }, () => { // x now goes up with the stairs
    for (const s of [1, -1]) {
      bond(g, { y0: low, y1: 2.5, h: 0.6, len: 1.05, wild: 0.025, at: (x, y) => [[x, y, s * z], [0, 0, s]], spans: (y) => { const from = y < top(0) ? 0 : y / 2.6667 * 6.6 + 0.55, r = half + 0.42, k = y < SP ? half : y < SP + r ? sqrt(r * r - (y - SP) ** 2) : 0; if (from > L - 0.2) return []; return k > 0.1 ? [[from, cx - k], [cx + k, L]] : [[from, L]]; } });
      sweep(g, fine([[0, top(0) + 0.02, s * z], [6.65, top(6.65) + 0.02, s * z], [L, top(L), s * z]]), SQUARE(0.42, 0.28), { ...D, up: [0, 1, 0], T: 2.4 }); sweep(g, fine([[0, top(0) - 0.3, s * z], [6.65, top(6.65) - 0.3, s * z], [L, top(L) - 0.3, s * z]]), SQUARE(0.22, 0.16), { ...D, up: [0, 1, 0], T: 2.4 });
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
    times(6, (i) => { const a = ((i + 0.5) / 6) * TAU; g.at({ p: [sin(a) * 0.56, 0, cos(a) * 0.56], r: [0, a, 0] }, () => g.lathe([[0.1, 0], [0.12, 0.05], [0.07, 0.12], [0.08, 0.2], [0, 0.26]], { n: 6, ...bz })); });
    g.lathe([[0.6, 0.08], [0.62, 0.2], [0.55, 0.25], [0.55, 0.25], [0.5, 0.34], [0.38, 0.72], [0.32, 1.0], [0.32, 1.0], [0.4, 1.04], [0.4, 1.12], [0.28, 1.18], [0.2, 1.3], [0.24, 1.38], [0.14, 1.46], [0.1, 1.62]], eight);
    times(6, (i) => { const a = ((i + 0.5) / 6) * TAU; g.at({ r: [0, a, 0] }, () => { plate(g, [[-0.1, 0.4], [0.1, 0.4], [0.07, 0.86], [0, 0.95], [-0.07, 0.86]], 0.36, 0.41, { ...bz, bevel: 0.01, c: 1.05 }); }); });
    g.lathe([[0.1, 1.6], [0.085, 2.4], [0.13, 2.44], [0.13, 2.52], [0.085, 2.56], [0.08, 3.4], [0.12, 3.45], [0.12, 3.52], [0.08, 3.56], [0.09, 3.9], [0.17, 3.98], [0.11, 4.06], [0.2, 4.2], [0.12, 4.26], [0.24, 4.42], [0.46, 4.56], [0.46, 4.56], [0.52, 4.6], [0.52, 4.68], [0.44, 4.72], [0, 4.72]], { n: 8, ...bz });
    times(6, (i) => { const a = (i / 6) * TAU, b = ((i + 0.5) / 6) * TAU; g.bar([sin(a) * 0.4, 4.7, cos(a) * 0.4], [sin(a) * 0.44, 5.62, cos(a) * 0.44], 0.055, { tile: 'bronze', c: 0.8 }); g.at({ r: [0, b, 0] }, () => { // tracery at the head of each pane
      g.tube(times(9, (k) => { const t = (k / 8) * PI; return [-cos(t) * 0.19, 5.3 + sin(t) * 0.2, 0.375]; }), 0.016, { n: 4, ...bz }); g.tube([[0, 4.72, 0.35], [0, 5.32, 0.37]], 0.011, { n: 4, ...bz }); g.box([0, 5.58, 0.37], [0.42, 0.1, 0.05], { ...bz, bevel: 0.01 }); g.box([0, 4.78, 0.35], [0.4, 0.09, 0.05], { ...bz, bevel: 0.01 }); });
      g.at({ r: [0, a, 0] }, () => { g.tube(curve([[0, 5.6, 0.45], [0, 5.66, 0.58], [0, 5.78, 0.6]], 2), 0.024, { n: 4, ...bz }); g.tube(curve([[0, 4.62, 0.48], [0, 4.52, 0.6], [0, 4.4, 0.58]], 2), 0.024, { n: 4, ...bz }); }); });
    g.lathe([[0.42, 5.62], [0.53, 5.64], [0.53, 5.71], [0.46, 5.78], [0.38, 5.98], [0.24, 6.12], [0.13, 6.18], [0.13, 6.18], [0.15, 6.22], [0.07, 6.27], [0.1, 6.32], [0.03, 6.4], [0, 6.46]], { n: 12, ...bz });
    candle(g, [0, 4.72, 0], { r: 0.13, h: 0.36, n: 8, runs: 2, lit: { size: 0.8 } });
    warm(g, (x, y) => clamp(1 - abs(y - 5.1) / 0.9) * 0.9 + 0.3);
  }, o);

  // fourteen treads up to a terrace, and the balustrades that go up with them. As long as it is painted: 6.6 metres for 2.667
  make('halls', 'hallVigilStairs', (g) => {
    const N = 12, T = 6.6 / N, H = 2.6667 / N, w = 2.32, x = 2.66, L = N * T, Y = N * H;
    times(N, (i) => g.box([0, H * (i + 0.5) - 0.06, -T * (i + 0.5) - 0.02], [2 * w, H + 0.12, T + 0.08], { ...D, cuts: 3 + (i % 2), bevel: 0.035, T: 2.4, skip: '-y-z', c: g.R(0.86, 1) }));
    const from = g.p.length; both((s) => {
      sweep(g, fine([[s * x, 0, 0.05], [s * x, Y, -L]]), SQUARE(0.56, 0.5), { ...D, up: [0, 1, 0], T: 2.4 });
      times(13, (i) => { const t = (i + 0.5) / 13; baluster(g, s * x, 0.25 + t * Y, -t * L, 0.8, 8, 1.15); });
      sweep(g, fine([[s * x, 1.22, 0.12], [s * x, 1.22 + Y, -L]]), SQUARE(0.4, 0.17), { ...D, up: [0, 1, 0], T: 2.4 }); sweep(g, fine([[s * x, 1.08, 0.1], [s * x, 1.08 + Y, -L]]), SQUARE(0.27, 0.11), { ...D, up: [0, 1, 0], T: 2.4 });
    });
    // what is under them: a wall on either side with an arch through both
    under(g);
    for (let i = from; i < g.p.length; i++) g.c[i] *= g.p[i - (i % 3) + 1] < g.p[i - (i % 3) + 2] * -0.404 - 0.25 ? 0.5 : 0.72;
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
    bond(g, { y0: low, y1: -0.75, h: 0.7, len: 1.15, wild: 0.03, at: (x, y) => [[x, y, z], [0, 0, 1]], spans: (y) => { const r = half + 0.38, k = y < SP ? half : y < SP + r ? sqrt(r * r - (y - SP) ** 2) : 0; return k > 0.1 ? [[-W / 2 + k, W / 2 - k]] : [[-W / 2, W / 2]]; } });
    g.quad([[-W / 2, low, -0.75], [W / 2, low, -0.75], [W / 2, -0.7, -0.75], [-W / 2, -0.7, -0.75]], g.patch('dressed', 5, 5, 6), { n: [0, 0, 1], c: 0.3 });
    both((s) => g.quad([[s * (W / 2 - half), low, 0], [s * (W / 2 - half), low, -0.75], [s * (W / 2 - half), SP, -0.75], [s * (W / 2 - half), SP, 0]], g.patch('dressed', 3, 3, 4), { n: [s, 0, 0], c: 0.5 }));
    stack(g, [0, 0.42], [1.3, 0.96], low, -0.6, { h: 0.7, len: 1.0, sides: '+z+x-x' }); mould(g, [0, -0.62, 0.42], [1.3, 0.96], [[0.05, 0.16], [0.14, 0.2], [0.2, 0.28]]); mould(g, [0, -5.3, 0.42], [1.3, 0.96], [[0.08, 0.16], [0.2, 0.2], [0.1, 0.18]]); slab(g, [0, -10.4, 0.5], [1.9, 9.2, 1.4], { c: 0.8 });
    grime(g, ([, y], n) => 0.1 + 0.62 * clamp((-1 - y) / 10));
  }, up);

  // one candle, a metre high, in what has run from it
  make('halls', 'hallVigilCandle', (g) => {
    const L = new Lump(1550); L.blob([0, 0, 0], [0.4, 0.045, 0.34], 0.05).blob([0.2, 0, 0.16], [0.3, 0.035, 0.2], 0.05).blob([-0.26, 0, -0.1], [0.2, 0.03, 0.26], 0.05).run([[0.3, 0, 0.1], [0.5, 0, 0.3], [0.62, 0, 0.28]], 0.05, 0.05).run([[-0.2, 0, 0.2], [-0.32, 0, 0.44]], 0.06, 0.05).stump([0, 0, 0], 0.2, 0.16, { crater: 0, k: 0.08 }); for (const [a, h] of [[0.4, 0.5], [2.1, 0.34], [3.6, 0.62], [5, 0.28]]) L.run([[cos(a) * 0.17, h, sin(a) * 0.17], [cos(a) * 0.19, h * 0.4, sin(a) * 0.19], [cos(a) * 0.24, 0.02, sin(a) * 0.24]], (t) => 0.02 + 0.03 * t, 0.03);
    L.cut([0, -0.01, 0], [0, -1, 0]).cast(g, { cell: 0.03, tris: 420, T: 1.4, look: ivory }); candle(g, [0, 0, 0], { r: 0.2, h: 1, n: 10, runs: 4, lit: { size: 0.95 } }); warm(g, (x, y) => 0.25 + 0.75 * clamp((y - 0.1) / 0.8));
  }, { ...o, deep: 0.2, reach: 0.3 });

  // what has run over an edge for a hundred years: a crust on top, folds down the face, and long points. Its edge is at 0
  make('halls', 'hallVigilWax', (g) => {
    const L = new Lump(1560), F = [[-0.96, 0.34, 0.05], [-0.84, 0.95, 0.08], [-0.7, 0.42, 0.06], [-0.55, 1.5, 0.11], [-0.42, 0.7, 0.07], [-0.24, 2.05, 0.13], [-0.1, 1.2, 0.09], [0.06, 2.9, 0.17], [0.24, 1.55, 0.12], [0.36, 0.6, 0.07], [0.52, 0.95, 0.09], [0.6, 0.4, 0.06], [0.8, 1.3, 0.09], [0.93, 0.45, 0.05]];
    times(10, (i) => L.blob([(i - 4.5) * 0.2 + L.R(-0.07, 0.07), L.R(-0.07, 0.03) - 0.05 * abs(i - 4.5) / 4.5, L.R(-0.32, 0.02)], [L.R(0.1, 0.24), L.R(0.05, 0.11), L.R(0.12, 0.3)], 0.14));
    F.forEach(([x, h, R], i) => { const z = 0.17 + L.R(-0.05, 0.06), b = L.R(-0.07, 0.07);
      L.run([[x * 0.94, 0.03, z - 0.26], ...times(8, (k) => { const t = k / 7; return [x + b * t + 0.03 * sin(i * 2 + t * 5) * t, 0.03 - h * t, z + 0.05 * sin(t * PI) - 0.08 * t]; })], (t) => max(0.014, R * (1 - t) ** (i % 3 ? 0.62 : 0.85) * (1 + 0.26 * sin(t * 12 + i * 2.3) * (1 - t))), 0.06); });
    // sheets that hang between the longer ones
    for (const [x, h, w] of [[-0.5, 0.42, 0.24], [-0.06, 0.78, 0.26], [0.28, 0.52, 0.2], [0.78, 0.3, 0.16]]) L.blob([x, -h * 0.5, 0.13], [w, h * 0.62, 0.075], 0.12);
    L.cast(g, { cell: 0.038, tris: 2600, T: 1.4, look: (p, n) => { const k = mix(0.42, 1.04, clamp(n[2] * 0.75 + 0.2 + 0.35 * max(0, n[1]))) * mix(1, 0.5, clamp(-p[1] / 2.2)); return ivory(p, n).map((v, i) => v * k ** (1 + 0.12 * i)); } }); const at = g.p.length;
    for (const [x, z, r, h] of [[-0.28, 0.02, 0.085, 0.36], [0.22, 0.04, 0.095, 0.46], [0.52, -0.06, 0.07, 0.24]]) candle(g, [x, 0.08, z], { r, h, n: 9, runs: 2, lit: { size: 0.8 } });
    warm(g, (x, y, z, i) => (i * 3 >= at ? clamp((y - 0.05) / 0.35) : 0.3 * clamp(1 + y / 0.5)));
  }, { ...up, deep: 0.35, reach: 0.4 });

  // the rock under a terrace: a face of it, split into pillars, that goes back as it goes down
  make('halls', 'hallVigilCliff', (g) => {
    const L = new Lump(1540);
    for (const [x, z, h, w] of [[0.3, -2.4, 11.6, 2.7], [-1.9, -2.1, 9.6, 2.2], [2.3, -2, 10, 2.1], [-3.5, -2.3, 7.4, 1.8], [3.8, -2.4, 7.8, 1.7], [-4.7, -2.2, 5, 1.3], [4.8, -2, 5.2, 1.2], [-0.6, -1.1, 7.2, 1.2], [1.3, -0.9, 5.4, 1.1]]) { L.rock([x, -h * 0.3, z], [w, h * 0.4, w * 1.05], 12, 0.05); L.rock([x * 0.62, -h * 0.6, z - 0.1], [w * 0.56, h * 0.25, w * 0.6], 12, 0.05); L.rock([x * 0.45, -h * 0.82, z - 0.1], [w * 0.27, h * 0.19, w * 0.3], 11, 0.05); }
    times(6, (i) => L.rock([(i - 2.5) * 1.75 + L.R(-0.4, 0.4), -1.0, -1.5 + L.R(-0.4, 0.3)], [1.4, 1.5, 1.7], 11, 0.05)); L.slab([0, -0.5, -2], [10.6, 1, 3], 0.1, 0.25); L.cut([0, 0, 0], [0, 1, 0]);
    L.cast(g, { cell: 0.26, tris: 1700, tile: 'stone', T: 1.5, sharp: true, look: (p, n) => { const k = (0.62 + 0.2 * n[1]) * mix(1, 0.34, clamp(-p[1] / 12)); return [k, k * 0.98, k]; } });
  }, up);
}
export const HALLS = [arcade, walk];
