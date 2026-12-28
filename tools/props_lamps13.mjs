// The Thousand Lamps, batch L: the foot of the great stair, after concept-art/props/turnaround_lamps_flying_gate.jpg,
// turnaround_lamps_candelabra.jpg and turnaround_lamps_giant_candle.jpg. Each is measured off its painting.
import { PI, TAU, abs, add, cos, curve, hypot, max, min, mix, sin } from './propkit.mjs';
import { Lump, SQUARE, both, candle, clamp, plate, pointed, skin, socket, sweep, times, voussoirs } from './propkit2.mjs';
import { bond, grime, ivory, mould, saint, slab, stack, tongue, warm } from './props_lamps9.mjs';

const { sqrt, exp, atan2 } = Math;
const BZ = { tile: 'bronze', T: 0.7 }, D = { tile: 'dressed' };

/* ---------- the candelabrum ---------- */
const M = 1 / 451, up = (y) => (1395 - y) * M; // painted 1268 pixels high, and here it is 2.8 m
const rows = (R) => R.map(([r, y, ...o]) => [r * M, up(y), ...o]);
function arm(g, a, { main, thick, curls, at: [R, Y], h, r = 15.5 }) {
  const f = ([d, y]) => [sin(a) * d * M, up(y), cos(a) * d * M], side = [cos(a), 0, -sin(a)];
  g.tube(curve(main.map(f), 3), (t) => mix(thick, thick * 0.68, t) * M, { n: 6, ...BZ, up: side });
  for (const c of curls) g.tube(curve(c.map(f), 2), (t) => mix(6, 3.4, t) * M, { n: 4, ...BZ, up: side, cap: true });
  g.at({ p: f([R, Y]) }, () => cup(g, h, r));
}
// a saucer, the socket on it, the candle in that and what has run over the edge
function cup(g, h, r) {
  g.lathe([[7, -14], [10, -8], [29, -2], [39, 4], [39, 8], [14, 9], [12, 16], [19, 28], [21, 37], [15, 37], [0, 34]].map(([d, y]) => [d * M, y * M]), { n: 10, ...BZ });
  candle(g, [0, 35 * M, 0], { r: r * M, h: h * M, n: 8, lit: { size: 0.72 }, runs: 2, lean: [g.R(-0.006, 0.006), g.R(-0.006, 0.006)] });
  g.lathe([[21, 33], [23, 37], [17, 41], [15, 42]].map(([d, y]) => [d * M, y * M]), { n: 8, tile: 'wax' });
  const a0 = g.R(TAU);
  times(2, (i) => { const a = a0 + i * 0.7 + g.R(-0.1, 0.1), l = [46, 16][i] * g.R(0.7, 1.1), q = (d, y) => [sin(a) * d * M, y * M, cos(a) * d * M]; g.tube([q(20, 34), q(24, 14), q(38, 10), q(41, 2), q(41, -l * 0.7), q(41, -l), q(41, -l - 5)], (t) => (t > 0.95 ? 1.2 : t > 0.8 ? 4.4 : t > 0.6 ? 2.6 : 4) * M, { n: 5, tile: 'wax' }); });
}
function candelabra(make) {
  make('lamps', 'lampCandelabra', (g) => {
    // a foot with three hollow sides, drawn out into the legs
    const F = [[122, 1326, 0.34], [112, 1292, 0.32], [94, 1254, 0.27], [78, 1218, 0.2], [70, 1194, 0.1], [68, 1184, 0.06]], three = (a) => cos(3 * (a - PI));
    skin(g, F.length, 31, (i, j) => { const a = (j / 30) * TAU, [r, y, w] = F[i], k = three(a), R = r * (1 + w * k) * M; return [sin(a) * R, up(y - [16, 7, 2, 0, 0, 0][i] * (1 - k)), cos(a) * R]; }, { ...BZ, T: 0.4, c: 0.5, out: (p) => [p[0], 0.03, p[2]] });
    times(3, (i) => {
      const a = PI + (i / 3) * TAU, f = ([d, y], o = 0) => [sin(a) * d * M + cos(a) * o * M, up(y), cos(a) * d * M - sin(a) * o * M], side = [cos(a), 0, -sin(a)];
      g.tube(curve([[62, 1186], [76, 1226], [100, 1258], [132, 1268], [154, 1292], [150, 1326], [160, 1354], [178, 1374]].map((p) => f(p)), 3), (t) => mix(12, 24, sin(min(1, t * 1.25) * PI)) * M * (t > 0.85 ? 0.95 : 1), { n: 7, ...BZ, up: side });
      for (const o of [-17, 17]) { g.tube(times(13, (k) => { const b = 1.2 + k * 0.62, r = 35 - k * 2.4; return f([134 + cos(b) * r, 1302 - sin(b) * r], o); }), (t) => mix(8.5, 5, t) * M, { n: 4, ...BZ, up: side }); g.tube(times(8, (k) => { const b = 0.6 + k * 0.7, r = 16 - k * 1.3; return f([82 + cos(b) * r, 1198 - sin(b) * r], o * 0.7); }), 6 * M, { n: 4, ...BZ, up: side }); }
      // a leaf over the shoulder, and a lion's foot
      for (const o of [-9, 0, 9]) g.tube(curve([f([110, 1254], o * 0.6), f([140, 1254], o), f([168, 1274], o * 1.3), f([174, 1290], o * 1.5), f([168, 1298], o * 1.5)], 2), (t) => mix(7, 3, t) * M, { n: 4, ...BZ, cap: true });
      for (const [o, l] of [[-17, 188], [-6, 197], [6, 197], [17, 188]]) { g.tube(curve([f([162, 1362], o * 0.4), f([178, 1364], o * 0.8), f([l - 4, 1376], o), f([l + 2, 1390], o)], 2), (t) => mix(9.5, 7, t) * M, { n: 5, ...BZ, cap: true }); }
      // the ornament on the face between two legs
      const b = a + PI / 3, on = (u, y) => { const r = mix(86, 62, clamp((1300 - y) / 100)); return [sin(b) * r * M + cos(b) * u * M, up(y), cos(b) * r * M - sin(b) * u * M]; };
      for (const s of [-1, 0, 1]) g.tube(curve([on(0, 1296), on(s * 9, 1270), on(s * 16, 1246), on(s * 27, 1232 - (s ? 0 : 16)), on(s * 32, 1242 - (s ? 0 : 34))], 2), (t) => mix(8, 4, t) * M, { n: 5, ...BZ, cap: true, c: 1.3 });
      both((s) => g.tube(curve([on(0, 1290), on(s * 20, 1292), on(s * 38, 1274), on(s * 36, 1260), on(s * 26, 1264)], 2), 6 * M, { n: 5, ...BZ, c: 1.3 }));
    });
    // the stem, from the plate on the foot to the last socket
    g.lathe(rows([[68, 1186], [75, 1184], [75, 1175], [60, 1168], [52, 1154], [36, 1144], [27, 1138], [37, 1134], [37, 1126], [24, 1118], [22, 1108], [34, 1100], [36, 1088], [31, 1068], [29, 1050], [36, 1042], [36, 1036], [27, 1030], [27, 1030]]), { n: 14, ...BZ });
    g.lathe(rows([[27, 1030, 'bronze', 1, 1], [21, 906, 'bronze', 1, 1], [21, 906], [30, 901], [30, 891], [24, 885], [24, 873], [33, 866, 'bronze', 1, 1], [39, 855, 'bronze', 1, 1], [33, 845, 'bronze', 1, 1], [24, 838], [29, 831], [29, 821], [20, 814], [20, 690], [27, 685], [27, 675], [22, 668], [23, 652], [33, 632], [43, 622], [45, 612], [45, 604], [32, 597], [28, 580], [30, 530], [30, 512], [38, 506], [38, 498], [24, 490], [18, 470], [17, 424], [25, 413], [25, 404], [14, 396], [12, 334], [19, 306], [22, 298], [10, 288], [10, 262]]), { n: 18, ripple: 0.085, ...BZ });
    times(9, (i) => { const a = (i / 9) * TAU; g.tube([[28, 1022], [22, 912]].map(([d, y]) => [sin(a) * d * M, up(y), cos(a) * d * M]), 4.2 * M, { n: 4, ...BZ, c: 1.2 }); g.tube([[32, 583], [31, 518]].map(([d, y]) => [sin(a) * d * M, up(y), cos(a) * d * M]), 4 * M, { n: 4, ...BZ, c: 1.2 }); });
    for (const o of [0, PI]) g.tube(times(17, (i) => { const t = i / 16, a = o + t * TAU * 1.2; return [sin(a) * 21 * M, up(mix(812, 692, t)), cos(a) * 21 * M]; }), 4 * M, { n: 4, ...BZ });
    for (const [n, o, P] of [[6, 0, [[30, 1098], [38, 1072], [38, 1048], [47, 1036], [53, 1042]]], [8, 0.2, [[22, 662], [30, 642], [40, 626], [50, 624], [51, 634]]]]) times(n, (i) => { const a = o + (i / n) * TAU; g.tube(curve(P.map(([d, y]) => [sin(a) * d * M, up(y), cos(a) * d * M]), 2), (t) => mix(9, 4, t) * M, { n: 4, ...BZ, cap: true }); });
    // eight arms below, four above and one candle over them all
    times(8, (i) => arm(g, (i / 8) * TAU, { thick: 10.5, at: [188, 412], h: 92 + 9 * sin(i * 2.4), main: [[24, 566], [44, 584], [58, 574], [52, 556], [78, 532], [122, 508], [160, 480], [180, 450], [188, 424]], curls: [[[74, 536], [58, 500], [66, 462], [92, 446], [112, 460], [108, 480], [94, 480]], [[120, 510], [142, 512], [152, 526], [142, 540], [130, 532]], [[164, 476], [186, 484], [198, 472], [194, 464]]] }));
    times(4, (i) => arm(g, 0.56 + (i / 4) * TAU, { thick: 9, at: [130, 312], h: 72 + 7 * sin(i * 1.9), main: [[14, 408], [42, 404], [76, 390], [106, 360], [124, 336], [130, 322]], curls: [[[44, 404], [34, 374], [46, 346], [68, 346], [76, 364], [64, 374]], [[78, 389], [96, 394], [104, 384], [96, 378]]] }));
    g.at({ p: [0, up(246), 0] }, () => cup(g, 73, 16.5));
    // wax down the stem
    for (const [a, r, y, l] of [[0.1, 25, 670, 56], [0.55, 25, 672, 30], [-0.4, 25, 670, 40], [0.35, 32, 846, 58], [2.6, 25, 670, 48], [3.3, 25, 672, 28]]) g.tube([[r - 2, y], [r + 2, y + 6], [r - 2, y + l * 0.6], [r - 1, y + l], [r - 1, y + l + 5]].map(([d, v]) => [sin(a) * d * M, up(v), cos(a) * d * M]), (t) => (t > 0.95 ? 2 : t > 0.7 ? 6 : 5) * M, { n: 5, tile: 'wax' });
  }, { reach: 0.3, deep: 0.5, rays: 20, origin: 'base' });
}

/* ---------- the candle as high as a man ---------- */
const TOP = 0.29; // of the block it stands on. 400 painted pixels are a metre
const lip = (a) => 2.5 + 0.15 * cos(a - 2.7) + 0.04 * sin(2 * a + 1) + 0.03 * cos(5 * a);
const girth = (y) => 0.415 + 0.012 * sin(y * 4.1) + 0.3 * exp(-max(0, y - TOP) / 0.1) + 0.12 * exp(-max(0, y - TOP) / 0.34);
const about = (a, y, o = 0) => { const r = (girth(y) + o) * (1 + 0.024 * cos(3 * a + y * 2) + 0.018 * sin(5 * a - y * 3)); return [sin(a) * r, y, cos(a) * r]; };
function giant(make) {
  make('lamps', 'lampCandle', (g) => {
    stack(g, [0, 0], [1.4, 1.4], 0, 0.18, { h: 0.18, len: 0.62, wild: 0.03 });
    for (const [x, z, a, b] of [[-0.36, 0.4, 0.8, 0.74], [0.4, 0.42, 0.72, 0.7], [-0.42, -0.36, 0.7, 0.78], [0.35, -0.35, 0.82, 0.8]]) g.at({ p: [x, 0.236, z], r: [g.R(-0.015, 0.015), g.R(-0.03, 0.03), g.R(-0.015, 0.015)] }, () => slab(g, [0, 0, 0], [a, 0.115, b], { bevel: 0.035, c: g.R(0.8, 1) }));
    const L = new Lump(409);
    L.put((x, y, z) => { const a = atan2(x, z), r = hypot(x, z), q = r - girth(y) * (1 + 0.024 * cos(3 * a + y * 2) + 0.018 * sin(5 * a - y * 3)), v = y - lip(a), e = 0.05, A = q * 0.85 + e, B = v * 0.9 + e; return max(hypot(max(A, 0), max(B, 0)) + min(max(A, B), 0) - e, TOP - 0.05 - y); }, [-0.9, TOP - 0.05, -0.9], [0.9, 2.72, 0.9], 0.05);
    // burnt out from the middle, to a pool with the wick in it
    L.put((x, y, z) => { const r = hypot(x, z), low = 2.24 + 0.2 * (r / 0.33) ** 6; return max(r - 0.33 - 0.12 * max(0, y - 2.3), (low - y) * 0.7); }, [-0.42, 2.17, -0.42], [0.42, 2.8, 0.42], 0.05, true);
    // what ran over the rim: long and short, each with its drop
    times(19, (i) => {
      const a = (i / 19) * TAU + L.R(-0.08, 0.08), y0 = lip(a) - 0.05, l = [0.42, 1.2, 0.66, 0.3, 0.9, 1.55, 0.5][i % 7] * L.R(0.85, 1.12), r = L.R(0.03, 0.044), w = L.R(-0.05, 0.05), P = times(9, (k) => about(a + w * (k / 8), y0 - (l * k) / 8, 0.012));
      L.run(P, (t) => r * mix(1.5, 0.72, min(1, t * 2.2)), 0.058).blob(P[8], [r * 1.25, r * 2.1, r * 1.25], 0.03);
    });
    // some that set half way down, and what stands in ropes at the foot
    times(9, (i) => { const a = i * 2.4 + 0.3, y = L.R(0.8, 1.7), l = L.R(0.16, 0.4), r = L.R(0.026, 0.038), P = times(4, (k) => about(a, y - (l * k) / 3, 0.006)); L.run(P, (t) => r * mix(0.5, 1, t), 0.06).blob(P[3], [r * 1.3, r * 2, r * 1.3], 0.03); });
    times(12, (i) => { const a = (i / 12) * TAU + L.R(-0.2, 0.2), y0 = L.R(0.5, 1.05), n = 8, r = L.R(0.026, 0.055), w = L.R(-0.16, 0.16); L.run(times(n, (k) => { const t = k / (n - 1), y = mix(y0, TOP + 0.03, t ** 0.8); return about(a + w * t * t, y, 0.02 * t); }), (t) => r * mix(0.6, 1.25, t), 0.07).blob(about(a + w, TOP + 0.04, 0.06), [r * 2, 0.04, r * 2], 0.06); });
    L.slab([0, TOP + 0.005, 0], [1.5, 0.06, 1.5], 0.028, 0.09); times(12, (i) => { const a = i * 0.523 + L.R(-0.1, 0.1); L.blob([sin(a) * 0.6, TOP + 0.035, cos(a) * 0.6], [L.R(0.13, 0.2), 0.04, L.R(0.13, 0.2)], 0.06); });
    // over the edge of it, some as far as the floor
    [[-0.6, 1], [-0.3, 0], [0.04, 0.45], [0.5, 1], [0.62, 0.4]].forEach(([u, full], i) => times(4, (q) => {
      if ((i + q) % 5 === 4) return; const s = u + L.R(-0.09, 0.09), f = (o, y) => { const [x, z] = [[s, o], [o, -s], [-s, -o], [-o, s]][q]; return [x, y, z]; }, l = full || 0.3, end = full === 1 ? 0.015 : TOP - 0.3 * l, r = L.R(0.042, 0.06);
      L.run([f(0.62, TOP + 0.04), f(0.75, TOP + 0.03), f(0.79, TOP - 0.03), f(0.785, mix(TOP, end, 0.6)), f(0.79, end)], (t) => r * mix(1.35, 0.8, sin(min(1, t) * PI * 0.55)), 0.06);
      if (full === 1) L.blob(f(0.84, 0.005), [[0.17, 0.035, 0.11], [0.11, 0.035, 0.17]][q % 2], 0.06); else L.blob(f(0.79, end), [r * 1.05, r * 1.4, r * 1.05], 0.04);
    }));
    L.cut([0, 0, 0], [0, -1, 0]);
    // light comes through it for a hand or two under the flame
    L.cast(g, { cell: 0.022, tris: 10500, T: 1.5, look: (p, n) => { const c = ivory(p, n), a = atan2(p[0], p[2]), t = clamp(1 - (lip(a) - p[1]) / 0.85) ** 1.3, old = 1 - 0.16 * clamp((0.7 - p[1]) / 0.7); return [c[0] * old * (1 + 0.06 * t), c[1] * old * (1 - 0.1 * t), c[2] * old * (1 - 0.34 * t)]; } });
    g.tube([[0, 2.17, 0], [-0.012, 2.27, 0.004], [0.006, 2.4, 0], [0.024, 2.5, 0.004]], (t) => 0.026 * (1 - 0.3 * t), { n: 6, tile: 'char', cap: true });
    socket(g, 'wick', [0.018, 2.49, 0.003], { size: 2.3 });
  }, { reach: 0.45, deep: 0.5, rays: 24, origin: 'base' });
}

/* ---------- the flying gate ---------- */
const X = (p) => (p - 580) / 64, Y = (p) => (1168 - p) / 64; // 64 painted pixels to a metre: 16.3 m wide, 13.9 high
const HALF = 2.27, SPRING = 8.25, d0 = HALF * 0.5, R0 = HALF + d0, ARCH = pointed(HALF, SPRING, 0.5), RING = 0.64;
const ridge = [[-2.85, 11.45], [-1.62, 12.62], [-1.5, 12.2], [-1.26, 12.35], [-1.2, 13.0], [-0.05, 14.05], [0.55, 13.5], [0.8, 13.2], [0.86, 12.9], [1.36, 12.8], [1.52, 12.2], [2.1, 11.8], [2.85, 11.5]];
const crest = (x) => { let i = 1; while (i < ridge.length - 1 && ridge[i][0] < x) i++; const [a, b] = [ridge[i - 1], ridge[i]]; return mix(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]))); };
const way = (k) => (t) => { const [x, y, u, v] = ARCH(t); return [x + u * k, y + v * k, u, v]; };
const face = (z) => (x, y) => [[x, y, z], [0, 0, Math.sign(z)]];
// a line round a blind panel with a pointed head
const panel = (g, x, y0, y1, h, z, f, w = 0.09) => { const A = pointed(h, y1, 0.5, x), P = [[x - h, y0], ...times(9, (i) => A(i / 8).slice(0, 2)), [x + h, y0]].map(([u, v]) => [u, v, f * z]); sweep(g, P, SQUARE(w, 0.14), { ...D, up: [0, 0, 1], T: 2.4 }); sweep(g, [[x - h - 0.03, y0, f * z], [x + h + 0.03, y0, f * z]], SQUARE(w, 0.16), { ...D, up: [0, 0, 1], T: 2.4 }); };
const needle = (g, p, h, r) => g.at({ p }, () => { g.lathe([[r, 0], [r, h * 0.34], [r * 1.35, h * 0.36], [r * 1.35, h * 0.41], [r * 0.85, h * 0.43], [r * 0.18, h * 0.88], [r * 0.6, h * 0.92], [0, h]], { n: 4, turn: PI / 4, ...D }); });

const COL = [[0.13, 0.78, 0.14], [0.36, 0.5, 0.16], [0.36, 0, 0.13], [0.36, -0.5, 0.16], [0.13, -0.78, 0.14]];
function half(g, s) {
  // s: -1 the side that still stands whole, 1 the one that has lost its cap
  const cx = s * -X(356), w = 1.4, z = 1.0, broken = s > 0;
  /* the pier */
  stack(g, [cx + -s * 0.16, 0], [2.0, 2.14], 0.36, 1.46, { h: 0.55, len: 0.95 }); mould(g, [cx - s * 0.16, 0, 0], [2.0, 2.14], [[0.12, 0.26], [0.06, 0.12]]); mould(g, [cx - s * 0.16, 1.46, 0], [2.0, 2.14], [[0.05, 0.1], [0.11, 0.12], [0.02, 0.14]]);
  stack(g, [cx, 0], [w, 2 * z], 1.8, 7.92, { h: 0.62, len: 0.9, wild: 0.02 });
  // three columns stand in the reveal
  const c0 = s * -X(400);
  g.box([c0 - s * 0.16, 4.86, 0], [0.34, 6.1, 1.4], { ...D, T: 4, bevel: 0.03, c: 0.8 });
  for (const [dx, dz, r] of COL) g.at({ p: [c0 - s * dx, 1.8, dz] }, () => g.lathe([[r * 1.5, 0], [r * 1.5, 0.1], [r * 1.2, 0.2], [r, 0.26], [r, 0.4]], { n: 10, ...D, T: 1.4 }));
  for (const [dx, dz, r] of COL) times(5, (i) => g.at({ p: [c0 - s * dx, 2.2 + i * 0.98, dz] }, () => g.lathe([[r * 0.94, 0], [r, 0.015], [r, 0.965], [r * 0.94, 0.98]], { n: 10, ...D, T: 1, c: g.R(0.86, 1.04) })));
  for (const [dx, dz, r] of COL) g.at({ p: [c0 - s * dx, 1.8, dz] }, () => g.lathe([[r, 5.28], [r * 1.25, 5.34], [r * 1.05, 5.42], [r * 1.2, 5.66, 'dressed', 1, 1], [r * 1.7, 5.94, 'dressed', 1, 1], [r * 1.8, 6.12]], { n: 10, ripple: 0.1, ...D, T: 1.4 }));
  mould(g, [cx - s * 0.18, 7.92, 0], [2.04, 2.1], [[0.04, 0.08], [0.11, 0.12], [0.18, 0.13]], { cuts: 2 });
  for (const f of [1, -1]) { panel(g, cx, 2.0, 5.2, 0.42, z + 0.02, f); panel(g, cx, 6.02, 7.1, 0.42, z + 0.02, f); g.at({ p: [cx, 5.5, f * (z + 0.03)], r: [PI / 2, 0, 0] }, () => g.lathe([[0.19, -0.04], [0.19, 0.05], [0.13, 0.06], [0.1, 0]], { n: 12, ...D })); }
  /* over it a saint in her niche, on either face */
  const y0 = 8.28, y1 = broken ? 10.95 : 11.36, n0 = 8.62, nh = 0.34, A = pointed(nh, 10.35, 0.7, cx), open = (y) => (y < n0 || y > 10.35 + 0.53 ? 0 : y < 10.35 ? nh : max(0, nh * (1 - ((y - 10.35) / 0.55) ** 1.5)));
  g.box([cx, (y0 + y1) / 2, 0], [w - 0.1, y1 - y0, 0.9], { ...D, T: 5, bevel: 0, c: 0.42 }); both((k) => g.box([cx + k * 0.54, (y0 + y1) / 2, 0], [0.3, y1 - y0, 1.76], { ...D, T: 5, bevel: 0, c: 0.6 }));
  for (const f of [1, -1]) {
    bond(g, { y0, y1, h: 0.52, len: 0.8, spans: (y) => { const o = open(y); return o > 0.03 ? [[cx - w / 2, cx - o], [cx + o, cx + w / 2]] : [[cx - w / 2, cx + w / 2]]; }, at: face(f * 0.94) });
    sweep(g, [[cx - nh - 0.03, n0], ...times(9, (i) => { const [x, y, u, v] = A(i / 8); return [x + u * 0.03, y + v * 0.03]; }), [cx + nh + 0.03, n0]].map(([x, y]) => [x, y, f * 0.97]), SQUARE(0.12, 0.16), { ...D, up: [0, 0, 1], T: 2.4 }); slab(g, [cx, n0 - 0.05, f * 0.94], [0.94, 0.14, 0.34], { bevel: 0.03 });
    both((k) => g.at({ p: [cx + k * 0.42, n0, f * 1.0] }, () => g.lathe([[0.075, 0], [0.05, 0.08], [0.045, 1.6], [0.08, 1.72], [0.08, 1.78]], { n: 7, ...D })));
    if (f > 0) { const L = new Lump(431 + s); saint(L, false); g.at({ p: [cx, n0 + 0.02, 0.68], s: 0.58 }, () => L.cast(g, { cell: 0.05, tris: 1500, tile: 'dressed', T: 3.4, look: () => [0.92, 0.92, 0.92] })); }
  }
  bond(g, { y0, y1, h: 0.52, len: 0.8, spans: () => [[-0.94, 0.94]], at: (u, y) => [[cx + (s * w) / 2, y, u], [s, 0, 0]] });
  if (!broken) mould(g, [cx, y1, 0], [w, 1.88], [[0.06, 0.12], [0.14, 0.14], [0.2, 0.3]], { cuts: 2 });
  else for (const [x, y, q, a, r] of [[-0.42, 0.2, 0.42, [0.62, 0.56, 0.8], 0.02], [-0.4, 0.24, -0.45, [0.56, 0.62, 0.8], 0.03], [-0.36, 0.74, 0.1, [0.6, 0.42, 1.0], 0.05], [0.24, 0.1, 0.3, [0.64, 0.3, 0.9], 0.06], [0.36, 0.12, -0.5, [0.5, 0.36, 0.7], 0.1], [0.5, 0.36, 0.35, [0.34, 0.26, 0.5], 0.2]]) g.at({ p: [cx + x, y1 + y, q], r: [g.R(-r, r), g.R(-r, r), g.R(-r, r)] }, () => slab(g, [0, 0, 0], a, { bevel: 0.06, c: g.R(0.8, 1) }));
  /* half an arch flies from it to the pier outside */
  const E = curve([[312, 700], [270, 710], [228, 742], [190, 796], [163, 862]].map(([x, y]) => [s * -X(x), Y(y)]), 4), n = E.length - 1, low = (t) => { const i = min(n - 1, Math.floor(t * n)), k = t * n - i, a = E[i], b = E[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, o = ny < 0 ? -1 : 1; return [mix(a[0], b[0], k), mix(a[1], b[1], k), nx * o, ny * o]; };
  const hi = (x) => mix(8.72, 6.62, (abs(x) - 4.2) / 2.5), Q = 0.42;
  voussoirs(g, low, 9, 0.3, -Q - 0.05, Q + 0.05, { ...D, bevel: 0.03, gap: 0.012, wild: 0.02, T: 2.6 });
  plate(g, [...times(13, (i) => { const [x, y, u, v] = low(i / 12); return [x + u * 0.24, y + v * 0.24]; }), [s * 6.8, 5.2], [s * 6.8, hi(6.8)], [s * 4.1, hi(4.1)]], -Q + 0.03, Q - 0.03, { ...D, T: 3, bevel: 0, c: 0.9 });
  sweep(g, [[s * 4.16, hi(4.16) + 0.02, 0], [s * 6.78, hi(6.78) + 0.02, 0]], SQUARE(0.2, 1.16), { ...D, T: 2.6 }); for (const k of [1, -1]) sweep(g, [[s * 4.16, hi(4.16) - 0.2, k * Q], [s * 6.78, hi(6.78) - 0.2, k * Q]], SQUARE(0.12, 0.14), { ...D, T: 2.6 });
  for (const x of [4.75, 5.2, 5.66, 6.12]) needle(g, [s * x, hi(x) + 0.06, 0], 0.74, 0.085);
  /* the pier outside, under a spire */
  const ox = s * 7.26, up2 = s * 7.2;
  mould(g, [ox, 0, 0], [1.4, 1.6], [[0.14, 0.24], [0.07, 0.1]]); stack(g, [ox, 0], [1.4, 1.6], 0.34, 1.42, { h: 0.54, len: 0.8 }); mould(g, [ox, 1.42, 0], [1.4, 1.6], [[0.08, 0.14], [0.01, 0.12]]);
  const gone = (y) => (broken && y > 2.7 && y < 4.62 ? 0.34 + 0.16 * sin(y * 7) : 0), ow = 1.26, od = 1.5;
  g.box([ox - s * 0.12, 3.15, 0], [ow - 0.34, 2.96, od - 0.3], { ...D, T: 4, bevel: 0, c: 0.5 });
  for (const f of [1, -1]) bond(g, { y0: 1.68, y1: 4.62, h: 0.56, len: 0.78, wild: 0.025, spans: (y) => { const a = ox - ow / 2 + (s < 0 ? gone(y) : 0), b = ox + ow / 2 - (s > 0 ? gone(y) : 0); return [[a, b]]; }, at: face((f * od) / 2) });
  bond(g, { y0: 1.68, y1: 4.62, h: 0.56, len: 0.78, spans: () => [[-od / 2, od / 2]], at: (u, y) => [[ox + s * (ow / 2 - gone(y)), y, u], [s, 0, 0]] }); bond(g, { y0: 1.68, y1: 4.62, h: 0.56, len: 0.78, spans: () => [[-od / 2, od / 2]], at: (u, y) => [[ox - (s * ow) / 2, y, u], [-s, 0, 0]] });
  if (broken) times(16, (i) => g.at({ p: [ox + s * (ow / 2 - 0.3 - g.R(0, 0.16)), 2.86 + (i % 8) * 0.22, i < 8 ? 0.42 : -0.3], r: [g.R(-0.4, 0.4), g.R(-0.4, 0.4), g.R(-0.3, 0.3)] }, () => slab(g, [0, 0, 0], [g.R(0.3, 0.48), g.R(0.2, 0.32), g.R(0.4, 0.62)], { bevel: 0.06, c: g.R(0.7, 0.95) })));
  // the slope where it draws in, and what stands on that
  for (const k of [1, -1]) g.at({ p: [ox, 4.62, 0], r: [0, k > 0 ? 0 : PI, 0] }, () => plate(g, [[-0.74, 0], [0.74, 0], [0.74, 0.1], [0.5, 0.44], [-0.5, 0.44], [-0.74, 0.1]], 0.0, 0.84, { ...D, bevel: 0.04, T: 2.4 }));
  stack(g, [up2, 0], [0.94, 1.16], 5.0, 6.96, { h: 0.5, len: 0.7 });
  for (const f of [1, -1]) { panel(g, up2, 5.1, 6.12, 0.27, 0.6, f, 0.07); g.at({ p: [up2, 6.7, 0] }, () => plate(g, [[-0.6, 0], [-0.6, 0.12], [0, 0.98], [0.6, 0.12], [0.6, 0]], f > 0 ? 0.4 : -0.72, f > 0 ? 0.72 : -0.4, { ...D, bevel: 0.04, T: 2 })); }
  both((k) => g.at({ p: [up2, 6.7, 0], r: [0, PI / 2, 0] }, () => plate(g, [[-0.7, 0], [-0.7, 0.12], [0, 0.98], [0.7, 0.12], [0.7, 0]], k > 0 ? 0.3 : -0.6, k > 0 ? 0.6 : -0.3, { ...D, bevel: 0.04, T: 2 })));
  g.at({ p: [up2, 0, 0] }, () => {
    g.box([0, 7.35, 0], [0.74, 1.0, 0.9], { ...D, bevel: 0.03, T: 2.4 });
    if (broken) { g.lathe([[0.56, 7.8], [0.5, 7.98], [0.42, 8.06], [0.27, 8.72], [0.2, 8.96], [0, 8.8]], { n: 4, turn: PI / 4, ...D }); g.at({ p: [0.05, 8.9, 0.02], r: [0.3, 0.5, -0.35] }, () => slab(g, [0, 0, 0], [0.26, 0.3, 0.24], { bevel: 0.05 })); }
    else { g.lathe([[0.56, 7.8], [0.5, 7.98], [0.42, 8.06], [0.07, 9.5], [0.1, 9.54], [0.1, 9.6], [0.05, 9.64], [0.09, 9.74], [0.03, 9.84], [0, 9.98]], { n: 4, turn: PI / 4, ...D }); both((k) => { g.box([k * 0.1, 9.72, 0], [0.12, 0.09, 0.07], { ...D, bevel: 0.02 }); g.box([0, 9.72, k * 0.1], [0.07, 0.09, 0.12], { ...D, bevel: 0.02 }); }); }
    both((a) => both((b) => { if (!(broken && a > 0 && b > 0)) needle(g, [a * 0.42, 7.55, b * 0.5], broken ? 1.0 : 1.36, 0.1); }));
  });
}

function middle(g) {
  // two rounds of stones with a roll on each edge, and a wall over them that comes to a point
  voussoirs(g, way(0), 17, 0.3, -0.6, 0.6, { ...D, bevel: 0.035, gap: 0.01, wild: 0.012, T: 3 }); voussoirs(g, way(0.28), 17, 0.36, -0.8, 0.8, { ...D, bevel: 0.04, gap: 0.012, wild: 0.015, T: 3 });
  for (const f of [1, -1]) for (const [k, z, r] of [[0.62, 0.82, 0.15], [0.3, 0.72, 0.1], [0.06, 0.6, 0.09]]) sweep(g, times(25, (i) => { const [x, y] = way(k)(i / 24); return [x, y, f * z]; }), SQUARE(r, r * 1.3), { ...D, up: [0, 0, 1], cap: false, T: 2.6 });
  const gap = (y) => { const v = y - SPRING, R = R0 + RING - 0.05; return v < R ? max(0, sqrt(max(0, R * R - v * v)) - d0) : 0; };
  const spans = (y) => { const o = []; let from = null; for (let x = -2.82; x <= 2.821; x += 0.04) { const on = crest(x) >= y && abs(x) >= gap(y); if (on && from === null) from = x; if (!on && from !== null) { o.push([from, x - 0.04]); from = null; } } if (from !== null) o.push([from, 2.82]); return o.filter(([a, b]) => b - a > 0.16); };
  for (const f of [1, -1]) bond(g, { y0: SPRING, y1: 13.86, h: 0.5, len: 0.86, jog: 0.06, wild: 0.024, spans, at: face(f * 0.72) });
  plate(g, [...times(25, (i) => { const [x, y, u, v] = way(0.34)(i / 24); return [x, y]; }), [2.85, SPRING], ...[...ridge].reverse().map(([x, y]) => [x * 0.985, y - 0.12]), [-2.85, SPRING]], -0.7, 0.7, { tile: 'stone', T: 1.8, bevel: 0, c: 0.46 });
  // the coping, with a piece gone
  for (const [a, b] of [[[-2.86, 11.62], [-1.66, 12.76]], [[-1.24, 13.12], [-0.02, 14.24]], [[-0.1, 14.22], [0.56, 13.62]]]) { sweep(g, [[...a, 0], [...b, 0]], SQUARE(0.26, 1.84), { ...D, T: 3 }); for (const f of [1, -1]) sweep(g, [[a[0], a[1] - 0.22, f * 0.8], [b[0], b[1] - 0.22, f * 0.8]], SQUARE(0.13, 0.16), { ...D, T: 3 }); }
  for (const [x, y, z, s, r] of [[-1.42, 12.42, 0.1, [0.34, 0.4, 1.1], 0.12], [0.98, 13.0, 0.05, [0.62, 0.34, 1.3], 0.05], [1.3, 12.78, 0.3, [0.4, 0.3, 0.7], 0.12], [1.72, 12.1, -0.1, [0.46, 0.36, 1.2], 0.08], [2.2, 11.86, 0.2, [0.52, 0.3, 0.9], 0.07], [2.62, 11.66, -0.2, [0.44, 0.34, 1.0], 0.06]]) g.at({ p: [x, y, z], r: [g.R(-r, r), g.R(-r, r), g.R(-r, r)] }, () => slab(g, [0, 0, 0], s, { bevel: 0.06, c: g.R(0.82, 1) }));
  // what is left of the tracery: three hooks a side, broken off
  const BAR = [[-0.05, 0.14], [0.05, 0.14], [0.085, 0], [0.05, -0.14], [-0.05, -0.14], [-0.085, 0]];
  both((s) => {
    for (const P of [[[436, 606], [446, 586], [466, 570], [490, 566], [514, 576]], [[492, 566], [484, 544], [488, 518], [504, 502], [536, 500]], [[512, 498], [514, 478], [526, 460], [546, 446], [562, 438]]]) { const q = P.map(([x, y]) => [s * -X(x), Y(y), 0]); sweep(g, curve(q, 4), BAR, { ...D, T: 2, up: [0, 0, 1], size: (t) => mix(1.15, 0.8, t) }); }
    for (const [x, y] of [[514, 576], [536, 500]]) g.at({ p: [s * -X(x), Y(y), 0], r: [0, 0, 0.5] }, () => g.lathe([[0, -0.12], [0.1, -0.05], [0.12, 0.02], [0.07, 0.1], [0, 0.13]], { n: 8, ...D }));
  });
}

function wax(g) {
  const L = new Lump(443);
  both((s) => {
    const cx = s * -X(356);
    for (const f of [1, -1]) {
      // on the ledge of each pier, and at its foot
      const z = f * 1.12, C = [[-0.32, 0.3, 0.075], [-0.08, 0.52, 0.1], [0.2, 0.24, 0.07], [0.46, 0.38, 0.08]];
      L.slab([cx + 0.06, 1.84, z], [1.2, 0.07, 0.3], 0.03, 0.08); for (const [x, l, r] of [[-0.42, 0.4, 0.05], [-0.22, 0.84, 0.07], [-0.02, 1.2, 0.08], [0.2, 0.5, 0.06], [0.38, 0.86, 0.06], [0.56, 0.3, 0.05]]) tongue(L, [cx + x, 1.84, f * 1.24], l * L.R(0.85, 1.1), r, { out: [0, f * 0.04], tip: 0.04 });
      for (const [x, h, r] of C) candle(g, [cx + x, 1.86, z - f * 0.02], { r, h, n: 9, runs: 2, lit: { size: 0.95 } });
      const b = cx - s * 0.62; L.blob([b, 0.0, f * 1.5], [0.62, 0.06, 0.3], 0.08); for (const [x, h, r, d] of [[-0.42, 0.24, 0.07, 0.04], [-0.18, 0.42, 0.08, -0.05], [0.06, 0.66, 0.1, 0], [0.32, 0.3, 0.075, 0.06], [0.5, 0.16, 0.06, -0.03]]) { L.stump([b + x, 0, f * 1.5 + d], r * 1.15, h * 0.3, { crater: 0, k: 0.06 }); candle(g, [b + x, 0.02, f * 1.5 + d], { r, h, n: 9, runs: 2, lit: { size: 0.95 } }); }
      // an iron bracket half way up, with its candle
      const y = 3.62, q = (o, v) => [cx, y + v, f * (1.03 + o)]; g.box([cx, y - 0.28, f * 1.03], [0.13, 0.62, 0.05], { tile: 'iron', bevel: 0.02 }); g.tube(curve([q(0, -0.5), q(0.2, -0.44), q(0.34, -0.24), q(0.34, 0)], 3), 0.028, { n: 5, tile: 'iron' }); g.tube(curve([q(0.02, -0.1), q(0.16, -0.06), q(0.2, -0.2), q(0.1, -0.24)], 3), 0.018, { n: 4, tile: 'iron' });
      g.at({ p: q(0.34, 0) }, () => g.lathe([[0.03, -0.04], [0.13, 0], [0.14, 0.03], [0.05, 0.04], [0.075, 0.12], [0, 0.11]], { n: 9, tile: 'iron' })); candle(g, q(0.34, 0.1), { r: 0.055, h: 0.3, n: 8, runs: 2, lit: { size: 0.95 } });
    }
    // some of it at her feet
    L.blob([cx, 8.64, 0.86], [0.26, 0.05, 0.14], 0.05); for (const [x, l] of [[-0.12, 0.2], [0.04, 0.32], [0.15, 0.16]]) tongue(L, [cx + x, 8.64, 1.08], l, 0.045, { tip: 0.03 });
  });
  L.cut([0, 0, 0], [0, -1, 0]).cast(g, { cell: 0.042, tris: 4600, T: 1.4, look: ivory });
}
const near = (x, y, z) => { const u = abs(x), q = (a, b, r) => clamp(1 - hypot((u - a) / 1.1, y - b) / r); return abs(z) < 0.7 ? 0 : max(q(3.5, 2.3, 1.7), q(3.5, 4.1, 1.1) * 0.8, q(2.9, 0.4, 1.2)) ** 1.3; };
function portal(make) {
  make('lamps', 'lampPortal', (g) => {
    both((s) => half(g, s)); middle(g);
    grime(g, ([x, y, z], n) => max(n[1] < -0.5 ? 0.35 : 0, y < 1.4 ? 0.22 * (1 - y / 1.4) : 0, 0.3 * clamp(1 - hypot(abs(x) - 3.5, y - 4.75) / 0.9), 0.16 * clamp((y - 11) / 3)));
    warm(g, (x, y, z) => near(x, y, z) * 0.8);
  }, { reach: 0.9, deep: 0.5, rays: 22, origin: 'base' });
  make('lamps', 'lampPortal', (g) => wax(g), { part: 'wax', reach: 0.5, deep: 0.4, rays: 20, origin: 'base' });
}
export const LAMPS_L = [candelabra, giant, portal];
