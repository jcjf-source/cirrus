// The Last Taper: what is left of a round choir at the edge of the drop. On four steps in the middle stands a bronze lotus with the one great candle
// that still burns; it has run down the steps and out over the floor. Everything is measured from the painting (stages/03).
import { SIDES } from '../hall_mason.js';
import { T, TAU, box, cyl, rng } from '../gfx.js';
import { NOISE } from '../fxkit.js';
import { Kit } from '../props.js';
import { paint, stone } from '../terrace_parts.js';
import { lit, paving } from '../hall_floor.js';
import { propMat } from '../realmprops.js';

const { sin, cos, abs, atan2, hypot, PI, max, min, round } = Math, clamp = (v) => Math.max(0, Math.min(1, v));
const C = [0.05, 4.7], K = 1.33, TOP = 1.4; // the middle of the steps; the balustrades: how large, how high
// the piers: where the middle of each stands
const P1 = [-17.3, 9.4], P2 = [-16.8, -4.7], P3 = [-4.2, -13.2], P4 = [9.75, -9.15], MID = [-0.75, 2.2];
// the posts of the balustrades
const RL = [-7.85, 22.2], RA = [-4.1, 19.4], RB = [2.0, 20.2], RC = [9.5, 15.7], RM = [11.7, 13.0], RD = [13.2, 9.8], RE = [14.6, 3.3], RF = [21.0, -1.1], RG = [28.6, -6.2];
// the way out: from the dark door through the older choir to the loft
const W = [-0.917, 0.4], N = [-0.4, -0.917], DOOR = [-15.07, 16.27], CHOIR = [-30.66, 23.07], LOFT = [-52.7, 32.7], from = (p, w, n) => [p[0] + W[0] * w + N[0] * n, p[1] + W[1] * w + N[1] * n], WEST = 1.982;

const sides = (V) => V.map(([x, z], i) => { const [u, v] = V[(i + 1) % V.length], l = hypot(u - x, v - z), n = [(v - z) / l, -(u - x) / l]; return [(atan2(n[0], n[1]) * 180) / PI, n[0] * x + n[1] * z]; });
const room = (o, name, V, more) => { const x = V.reduce((s, p) => s + p[0], 0) / V.length, z = V.reduce((s, p) => s + p[1], 0) / V.length; return o.poly(name, x, z, sides(V.map(([u, v]) => [u - x, v - z])), more); };

export function plan(o) {
  const tilt = (atan2(0.4, 0.917) * 180) / PI, xz = ([x, z]) => ({ x, z });
  const porch = o.rect('The pilgrims’ porch', ...from(CHOIR, 0.5, -18), 13, 10.5, 1.5, { turn: tilt });
  const court = o.poly('The Last Taper', 0, 0, sides([[-14.7, -3.6], [-5.0, -11.2], [8.2, -7.4], [14.0, 0], [14.2, 4.2], [12.9, 10], [9.4, 15.4], [6.2, 18.0], [2.0, 19.8], [-9.6, 19.9], [-14.7, 8.4]]), { boss: true, enter: [0, 13.6] });
  const choir = o.rect('The choir that went out', ...CHOIR, 18, 17, 0, { turn: tilt });
  const loft = o.rect('The chandlers’ loft', ...LOFT, 17, 16, 1.5, { turn: tilt });
  const walk = room(o, 'The broken walk', [[13.6, -9.4], [18.9, -15.8], [23.5, -16.6], [27.8, -7], [16.3, 1.7]]);
  o.path(porch, choir, 3);
  o.path(court, choir, 2.6, { from: xz(from(DOOR, -5, 0)), to: xz(CHOIR) });
  o.stairs(choir, loft, 3, 1, { lead: 1.4 });
  o.path(court, walk, 4.6, { from: { x: 9, z: 0 }, to: { x: 19.6, z: -7.2 } });
  o.start = court;
  o.view = { room: court, clear: 5, pitch: 0.36, radius: 21, shot: { yh: 596, f: 1210, h: 7.2, at: [1290, 870] } };
}

export function build(c) {
  toned(c);
  const { P, R, at, put, solid } = c, [porch, court, choir, loft, walk] = P, { block, mesh } = mason(c), candle = candles(c);
  const facing = (a, b) => atan2(-(b[1] - a[1]), b[0] - a[0]), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], far = (a, b) => hypot(b[0] - a[0], b[1] - a[1]), look = (a, b) => atan2(b[0] - a[0], b[1] - a[1]);
  const px = (u, v, y = 0) => at.floor(u, v, y);
  // Light that has no flame of its own: what the painting shows of the glow on the stone. It goes only into the field of candlelight
  const extra = [], glow = (x, y, z, s) => extra.push([x, y, z, s]); let near = (F) => F; Object.defineProperty(c.w, 'near', { configurable: true, get: () => (F) => [...near(F), ...extra], set: (f) => { near = f; } });
  const pool = []; c.pool = (x, z, k, y = 0) => pool.push([x, z, R(TAU), k, y]); c.pooled = pool;
  const rails = (a, b, y = 0, kind = 'hallRail', k = K, n = max(1, round(far(a, b) / 2 / k))) => { for (let i = 0; i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); put(kind, x, z, facing(a, b), k, y, far(a, b) / n / 2); } }, fence = (a, b, y = 0, d = 0.5) => { const l = far(a, b); rails(mix(a, b, d / l), mix(b, a, d / l), y); for (let t = 0.6; t < l; t += 1.1) solid(...mix(a, b, t / l), 0.4); };
  const post = (p) => solid(...p, 0.75);

  /* ---------- the floors ---------- */
  c.ground((e, q) => { if (q === porch) c.rail(e, { wax: 0.3, runs: 0.3, heaps: 0.22 }); else if (q === choir && e.n[1] > 0.6) c.rail(e, { wax: 0.25, runs: 0.2, heaps: 0.4 }); else if (q === loft && (e.n[1] > 0.3 || e.n[0] < -0.8 || abs(e.n[1]) < 0.6)) c.rail(e, { wax: 0.35, runs: 0.3, heaps: 0.5 }); });
  { const A = (w, n) => from(CHOIR, w, n); c.deck(-0.012, A(12.2, -8.6), A(-12, -8.6), A(-12, 12.6), A(12.2, 12.6)); c.deck(-0.012, ...[[8, -5], [6, -5], [6, 5], [8, 5]].map(([w, n]) => { const p = from([-23.9, 39.8], w, n); return p; })); }
  c.deck(-0.012, [-14, -4], [-9.4, 21.6], [-20, 24], [-20, -4]); c.deck(-0.012, [-20, -4], [-14, -2], [-4, -10], [-9, -24], [-22, -16]); c.deck(-0.012, [-5.6, -10.4], [9, -7], [12, -16], [-3, -18]);
  c.deck(-0.012, [-9.8, 19], [-9.6, 23], [-4.0, 19.8], [-3, 19]); c.deck(-0.012, [-4.6, 19.4], [-4.2, 19.9], [2.1, 20.7], [2.4, 19]); c.deck(-0.012, [1.9, 19.4], [2.1, 20.7], [4.6, 19.7], [6.7, 17.4]); c.deck(-0.012, [8.4, 15], [6.3, 17.6], [7.9, 17.2], [10, 15.4]);
  c.deck(-0.012, [9, 14], [9.6, 15.9], [11.85, 13.1], [12, 10]); c.deck(-0.012, [12, 10], [11.85, 13.1], [13.3, 9.9], [13, 6]); c.deck(-0.012, [13, 9.9], [13.3, 9.9], [14.8, 3.5], [13.6, 3.3]);
  c.deck(-0.012, [8, -6], [13.4, 3.8], [14.8, 3.6], [16, -10]); c.deck(-0.012, [13.4, 3.4], [14.8, 3.6], [29, -6.2], [24, -8]); c.deck(-0.012, [8, -7], [16, -4], [18, -12.4], [10, -12]); c.deck(-0.012, [16, -8], [20, -6], [24.4, -17.2], [18.6, -17]);

  /* ---------- the hall ---------- */
  put('hallTaperCourt', 0, 0, 0, 1);
  for (const p of [P1, P2, P3, P4]) { put('hallTaperPier', ...p, look(p, MID), p === P1 ? 0.91 : 0.985); solid(...mix(p, MID, 0.05), 2.1); }
  const bay = (kind, a, b, d, wide, slide = 0) => { const m = mix(a, b, 0.5), l = far(a, b), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-t[1], t[0]], yaw = atan2(n[0], n[1]); put(kind, m[0] + n[0] * d + t[0] * slide, m[1] + n[1] * d + t[1] * slide, yaw, 1, 0, wide ?? l / 14); return { m, n, t, yaw }; };
  put('hallTaperBay', -17.4, 3.5, PI / 2, 0.95, 0, 0.9); put('hallTaperBay', 2.9, -12.7, -0.284, 1);
  put('hallTaperDoor', ...DOOR, WEST, 1);
  bay('hallTaperVault', [-12.9, 20.4], P1, 0); bay('hallTaperVault', P1, P2, 0); bay('hallTaperVault', P2, P3, 0); bay('hallTaperVault', P3, P4, 0);
  for (let i = 0; i < 9; i++) solid(-15.9, -3 + i * 1.7, 1.3); for (let i = 0; i < 9; i++) { const [x, z] = mix([-3.4, -11.9], [8.4, -8.6], i / 8); solid(x, z, 1.3); }
  // the way through the first door
  for (const s of SIDES) solid(...from(DOOR, 0, s * 3.6), 1.1);

  /* ---------- the middle ---------- */
  put('hallTaperLotus', ...C, 0.1, 1); solid(...C, 5.0);
  { const [x, z] = C; (c.w.wicks ??= []).push([x, 8.15, z, 1.5]); c.w.halos.push([x, 8.9, z, 9, 0xffc070], [x, 8.6, z, 3.6, 0xffe0a0]); c.lamp(x, 8.8, z + 1.4, 3.2, 0xffc987, 17); c.lamp(x, 3.4, z + 6.8, 1.0, 0xffb765); }
  put('hallTaperCorona', C[0], C[1], 0, 1, 18.95); c.lamp(C[0], 15, C[1], 1.3, 0xffb765, 12);

  /* ---------- the balustrades ---------- */
  { const y1 = facing(RA, RB), y0 = facing(RL, RA); { const L0 = mix(RL, RA, 0.0), L1 = mix(RL, RA, 0.9); rails(L0, L1, 0, 'hallRail', K, 3); for (let t = 0.2; t < 4.6; t += 1) solid(...mix(RL, RA, t / 4.68), 0.4); } post(RA, y1 * 0.5 + y0 * 0.5); post(RB, y1 - 0.12); const q = (t) => mix(RA, RB, t); rails(q(0.1), q(0.585), 0, 'hallRail', K, 2); solid(...q(0.2), 0.45); solid(...q(0.35), 0.45); solid(...q(0.5), 0.45); solid(...q(0.68), 0.5); solid(...q(0.85), 0.45); c.slack([...q(0.59)].toSpliced(1, 0, 1.24), [...q(0.835)].toSpliced(1, 0, 1.24), 0.42, 0.08); }
  post(RC, 0.5); post(RD, 0.35); post(RE, 0.75); for (const p of [RF, RG]) post(p, 0.98, 0, 1.3); fence(RC, RM, 0, 0.3); fence(RM, RD, 0, 0.3); fence(RD, RE); fence(RE, RF); fence(RF, RG);
  { const m = mix(P2, P3, 0.5), l = far(P2, P3), t = [(P3[0] - P2[0]) / l, (P3[1] - P2[1]) / l], n = [t[1], -t[0]], q = (u, d) => [m[0] + t[0] * u + n[0] * d, m[1] + t[1] * u + n[1] * d]; for (const [a, b] of [[-6.3, -3.4], [-2.2, 2.2], [3.4, 6.3]]) rails(q(a, 5), q(b, 5)); for (let u = -6; u <= 6; u += 1.5) solid(...q(u, 4.4), 0.8); for (const s of SIDES) for (const d of [1.5, 3]) solid(...q(s * 6.6, d), 0.9); }
  { const a = [19.6, -16.4], b = [23.8, -17]; fence(a, b); post(b, 0.2, 0, 1.25); for (const [x, z] of [[24.6, -14.8], [25.2, -12.7], [26.4, -10.6], [27.5, -8.4]]) solid(x, z, 0.7); }
  for (const [x, z] of [[4.2, 19.9], [5.8, 18.8], [7.2, 17.8], [8.4, 16.9]]) solid(x, z, 0.8); for (let i = 0; i < 6; i++) solid(11 + i * 1.4, -10.8, 0.9); solid(17.3, -10.6, 1.4);

  /* ---------- iron: braziers, bowls and chains ---------- */
  const embers = (x, z, y, k, big = 0.62) => { const F = c.w.flames.at(-1), [, fy, , fs] = F; F[3] = fs * big; for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4; c.w.flames.push([x + sin(a) * 0.32 * k, fy - 0.02, z + cos(a) * 0.32 * k, fs * R(0.26, 0.38)]); } (c.lit ??= new Kit()).add(cyl(0.72, 0.66, 0.05, 14), [0x5a200c, 0xb8561c], { p: [x, 1.5, z] }); glow(x, y + 1.3 * k, z + 0.9 * k, 0.7); };
  for (const [u, v, w] of [[577, 1002, 132], [815, 850, 82], [1525, 815, 76]]) { const [x, z] = px(u, v), k = (w * at.metre(x, z)) / 1.73; put('hallFire', x, z, R(TAU), k * 0.9, -80); c.w.flames.at(-1)[1] = 1.72; solid(x, z, 0.85 * k); embers(x, z, 0, k); c.lamp(x, 2.9, z + 0.4, 0.5, 0xffa860, 8); }
  // each hangs from an arm on a pier: the pixel of its arm's root, of its tip, and the row of the bowl's foot; and how far off that is
  for (const [u0, u1, v, foot, off, w] of [[440, 535, 498, 706, 22.9, 88], [762, 800, 520, 655, 36.2, 57], [1172, 1184, 520, 632, 43.4, 42], [1562, 1534, 520, 636, 39.6, 46]]) {
    const [x, z] = at.away(u1, off), [X, Z] = at.away(u0, off + 0.3), y = at.height(x, z, v), k = (w * at.metre(x, z)) / 1.35, y1 = at.height(x, z, foot) + 2.1 * k, l = hypot(X - x, Z - z), yaw = atan2(-(Z - z), X - x), bar = (w1, h, d, a, Y, r = 0) => c.iron.add(box(w1, h, d), [0x2a211a, 0x5e4a36], { p: [x + (X - x) * a, y + Y, z + (Z - z) * a], r: [0, yaw, r] });
    put('lampBowl', x, z, 0.4, k, y1); bar(l + 0.2, 0.1, 0.1, 0.46, 0.08); bar(0.12, 1.7, 0.16, 1, -0.55); bar(hypot(l * 0.7, 1.1), 0.08, 0.08, 0.66, -0.45, atan2(-1.1, l * 0.7) * 1); if (y - y1 > 0.1) c.slack([x, y + 0.05, z], [x, y1, z], 0.01, 0.05); glow(x, y1 - 1.6 * k, z + 0.5, 0.8); c.lamp(x, y1 - 1.2 * k, z + 0.5, 0.7, 0xff9a4a, 6);
  }
  const A = (u, v, off) => { const [x, z] = at.away(u, off); return [x, at.height(x, z, v), z]; };
  for (const [a, b, low] of [[A(430, 290, 22.8), A(700, 365, 34.6), 418], [A(770, 380, 36.4), A(1130, 405, 44), 470], [A(1215, 400, 43.2), A(1525, 395, 39.8), 458]]) { const m = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2], y = at.height(m[0], m[2], low); c.slack(a, b, ((a[1] + b[1]) / 2 - y) * 1.85, 0.13); }
  c.slack(A(1940, 575, 49), A(2010, 692, 85), 5, 0.13); c.slack(A(2225, 880, 38), A(2342, 978, 40), 1.4, 0.11); c.slack(A(2222, 940, 38), A(2290, 1012, 39.6), 0.9, 0.11);

  /* ---------- candles, by the pixel ---------- */
  // [column, row of its top, row of its foot, how wide], on a floor of height y or `off` metres from the eye
  const row = (L, y, off, wide = 1) => { for (const [u, top, foot, w, o] of L) { const [x, z] = off ? at.away(u, o ?? off) : px(u, foot, y), m = at.metre(x, z); candle(x, z, off ? at.height(x, z, foot) : y, (foot - top) * m, (w * m * wide) / 2); if (!off && y === 0 && w > 13) solid(x, z, 0.35); } };
  row([[403, 1000, 1056, 18], [441, 1015, 1052, 14], [469, 1024, 1042, 12], [497, 1016, 1036, 12], [424, 1040, 1056, 10], [506, 950, 968, 10], [517, 955, 974, 10], [528, 962, 974, 9], [592, 852, 888, 14], [616, 874, 893, 13], [648, 888, 902, 10], [722, 832, 864, 13], [736, 852, 864, 8], [748, 854, 864, 8], [768, 853, 862, 7], [850, 818, 834, 10], [866, 822, 834, 9], [880, 826, 834, 8],
    [1142, 782, 795, 7], [1150, 778, 796, 7], [1162, 782, 797, 7], [1383, 782, 796, 7], [1396, 780, 796, 7], [1408, 783, 797, 7], [1460, 785, 798, 7], [1475, 784, 799, 7], [1493, 788, 800, 7], [1586, 802, 818, 8], [1598, 805, 818, 7], [1612, 806, 818, 7], [1634, 802, 817, 8], [1648, 800, 815, 7], [1662, 786, 812, 9], [1674, 788, 810, 9], [1688, 800, 810, 7],
    [1848, 884, 900, 10], [1862, 882, 906, 12], [1880, 884, 908, 11], [1906, 910, 930, 11], [1916, 934, 962, 12], [1932, 930, 966, 13], [1920, 952, 978, 12], [1952, 966, 994, 14], [1942, 958, 984, 11], [1906, 1088, 1118, 16], [1940, 1064, 1114, 18], [1964, 1056, 1096, 13], [1980, 1078, 1140, 22], [1950, 1118, 1148, 18],
    [948, 1205, 1246, 22], [984, 1208, 1250, 18], [1390, 1236, 1282, 22], [1544, 1208, 1286, 22], [1576, 1220, 1262, 20], [1572, 1252, 1312, 24], [1626, 1246, 1290, 24], [1602, 1290, 1312, 16], [1320, 1246, 1318, 24]], 0.02);
  row([[1092, 756, 842, 18], [1069, 804, 880, 20], [1120, 802, 844, 13], [1182, 786, 833, 14], [1423, 762, 841, 18], [1474, 802, 863, 19], [1394, 806, 830, 11], [1118, 866, 902, 12], [1132, 880, 908, 13], [1150, 878, 906, 11], [1187, 872, 924, 24], [1216, 896, 922, 13], [1230, 902, 922, 11], [1246, 906, 922, 9], [1168, 896, 918, 11], [1438, 872, 890, 11], [1452, 868, 892, 12], [1466, 876, 890, 10], [1478, 866, 892, 12], [1490, 846, 890, 14], [1500, 842, 884, 11], [1480, 852, 876, 10], [1210, 818, 829, 8], [1362, 812, 829, 8]], 0.87);
  // on the string over the niches, on the sill of the light, before the saints and on the rails
  row([[592, 274, 298, 11, 29.8], [612, 280, 301, 10, 30.4], [628, 300, 316, 9, 31], [238, 70, 98, 20, 14.4], [262, 100, 116, 16, 14.8], [1268, 360, 377, 9], [1290, 362, 377, 8], [1308, 366, 377, 7], [1444, 356, 376, 9], [1470, 345, 376, 9], [1488, 350, 376, 9]], 0, 44.4);
  row([[1428, 712, 727, 8], [1440, 716, 727, 7], [1452, 712, 727, 8], [1465, 709, 727, 8], [1478, 714, 727, 7], [1664, 690, 712, 8, 42.6], [1676, 698, 712, 8, 42.6], [1686, 692, 712, 8, 42.6], [650, 752, 779, 11, 29.4], [663, 746, 777, 12, 29.6], [676, 750, 775, 11, 29.8], [688, 758, 774, 8, 30], [500, 798, 830, 12, 23.4], [520, 786, 828, 14, 23.6], [508, 808, 832, 10, 23.2], [486, 812, 834, 9, 23.2]], 0, 42.4);
  { const on = (a, b, u) => { const [x0, z0] = at.away(u, 0), [x1, z1] = at.away(u, 60), d = [x1 - x0, z1 - z0], e = [b[0] - a[0], b[1] - a[1]], t = ((a[0] - x0) * e[1] - (a[1] - z0) * e[0]) / (d[0] * e[1] - d[1] * e[0]); return [x0 + d[0] * t, z0 + d[1] * t]; };
    for (const [a, b, L] of [[RL, RA, [[361, 1262, 1306, 27], [409, 1252, 1296, 29], [460, 1252, 1278, 22]]], [RA, RB, [[1038, 1126, 1166, 26], [1060, 1148, 1168, 14], [1089, 1146, 1172, 21]]], [RF, RG, [[2096, 772, 790, 10], [2118, 768, 788, 10], [2150, 764, 780, 10]]], [[19.6, -16.4], [23.8, -17], [[1808, 730, 742, 7], [1818, 726, 742, 8], [1830, 732, 742, 7]]]]) for (const [u, top, foot, w] of L) { const [x, z] = on(a, b, u), m = at.metre(x, z); candle(x, z, TOP, (foot - top) * m, (w * m) / 2); } }
  row([[372, 1322, 1420, 30], [436, 1322, 1392, 24], [464, 1326, 1376, 20], [396, 1350, 1410, 18]], 0.02);
  row([[1806, 762, 776, 8], [1818, 768, 780, 8], [1830, 766, 778, 8]], 0.02);
  // stumps in the dark of the passage
  for (const [u, top, foot, w] of [[236, 1010, 1075, 16], [250, 1000, 1078, 18], [264, 1012, 1080, 16], [276, 1030, 1080, 13]]) { const [x, z] = px(u, foot), m = at.metre(x, z); candle(x, z, 0, (foot - top) * m, (w * m) / 2, false); }
  for (const [u, v, k] of [[450, 1060, 1.3], [500, 1040, 1], [560, 990, 0.8], [600, 900, 0.8], [650, 905, 1], [740, 870, 1.1], [866, 836, 1], [1150, 800, 0.9], [1400, 800, 0.9], [1475, 802, 0.9], [1610, 822, 1.2], [1665, 818, 1.2], [1860, 912, 1.2], [1930, 980, 1.2], [1940, 1125, 1.2], [1960, 1140, 1], [960, 1250, 0.8], [1590, 1300, 0.9], [1330, 1300, 0.7], [1820, 780, 1]]) { const [x, z] = px(u, v); c.pool(x, z, k * 0.72); }

  /* ---------- the painted floor, and what has run over it ---------- */
  { const own = (m) => { c.add(m); m.receiveShadow = true; c.w.g.addEventListener('removed', () => { m.material.map.dispose(); m.material.normalMap?.dispose(); m.material.dispose(); }); return m; }, r = own(new T.Mesh(new T.CircleGeometry(13.25, 110).rotateX(-PI / 2), rings())); r.name = 'rings'; r.position.set(C[0], 0.022, C[1]); r.renderOrder = -1; const d = own(new T.Mesh(new T.CircleGeometry(4.0, 64).rotateX(-PI / 2), table())); d.name = 'rings'; d.position.set(C[0], 0.862, C[1]); d.receiveShadow = false; const s = own(runoff(px)); s.name = 'rings'; const k = own(kerb(px)); k.name = 'rings'; }
  pools(c);

  /* ---------- the night: what stands far off ---------- */
  heaven(c, at);
  castle(c, at);
  { const spire = (u, tip, eaves, off, yaw) => { const [x, z] = at.away(u, off), t = at.height(x, z, tip), e = at.height(x, z, eaves), k = (t - e) / 7.1; put('hallTaperSpire', x, z, yaw, k, t - 26.5 * k); return k; }; spire(1911, 360, 522, 50.2, 0.35); spire(2031, 583, 672, 86, 0.3); spire(2383, 822, 985, 39.8, 0.3); }
  for (const [u, v, w, h, a, seed, off, k] of [[2340, 752, 460, 130, 1.05, 0.1, 150, 1.05], [2160, 742, 420, 110, 0.8, 0.4, 84, 0.9], [2330, 1340, 520, 300, 0.9, 0.2, 36, 0.8], [2110, 1370, 400, 340, 1.1, 0.9, 27, 0.8], [2130, 1440, 560, 190, 1.35, 1.7, 26, 0.72], [2390, 1430, 520, 260, 1.25, 2.3, 34, 0.75]]) cloud(c, at, u, v, w, h, a, seed, off, k); under(c);
  { for (const [x, y, z, s] of [[-1, -0.9, 21.9, 0.55], [2.6, -0.9, 22.0, 0.45], [-6, -0.9, 23.2, 0.5], [5.2, -0.7, 21.0, 0.35], [7.6, -0.2, 18.6, 0.2], [-10.6, 1.4, 22, 0.3], [-12.2, 5, 21.4, 0.25]]) glow(x, y, z, s); }
  c.w.smokes = c.w.smokes.filter(([x]) => x < -22); wisps(c, at, [[1098, 700, 70, 190, 33], [1182, 705, 74, 170, 34], [1368, 585, 104, 270, 25.6], [1392, 690, 60, 150, 34], [1385, 318, 130, 130, 42], [1290, 400, 120, 160, 30], [596, 836, 90, 130, 21], [820, 742, 70, 130, 33.6], [1542, 700, 80, 130, 38.6], [1846, 262, 210, 210, 58, 0.8], [1770, 330, 130, 150, 56, 0.7], [2060, 520, 150, 170, 120, 0.7], [640, 690, 60, 130, 29, 0.6]]);

  /* ---------- light on the stone, where the painting has it ---------- */
  for (let x = -13; x <= 13; x += 2.2) for (let z = -10; z <= 18; z += 2.2) { const r = hypot(x - C[0], z - C[1]); if (r > 6.6 && r < 14) glow(x, 1.3, z, 0.34 + 0.4 * clamp((8 - z) / 14)); }
  for (const [u, v, off, k] of [[440, 850, 21.6, 1.1], [440, 700, 21.8, 0.8], [470, 700, 23, 0.7], [620, 620, 30, 0.8], [620, 760, 28.6, 0.7], [745, 700, 34, 1.1], [745, 560, 34, 0.6], [1160, 650, 42, 1], [1160, 500, 42, 0.6], [1290, 640, 43, 0.9], [1457, 620, 42, 1], [1560, 700, 38, 1.1], [1560, 560, 38, 0.8], [1680, 660, 42, 1], [380, 900, 19, 0.6], [330, 700, 18.6, 0.5], [1290, 330, 41, 0.8], [1460, 330, 41, 0.8], [600, 300, 28, 0.7], [470, 330, 22.4, 0.5], [750, 340, 33, 0.5], [1010, 260, 40, 0.5], [860, 480, 41, 0.4], [250, 220, 13.4, 0.3], [1700, 300, 40, 0.3]]) glow(...A(u, v, off), k);

  for (const [x, y, z, k] of [[0, 2.2, 8.2, 1.4], [-2.4, 2.2, 7.4, 1.1], [2.4, 2.2, 7.4, 1.1], [0, 3.6, 7.6, 1.0], [0, 7.4, 6.4, 1.6], [0, 5.6, 6.6, 1.1], [-3.6, 1.8, 6.8, 0.8], [3.4, 1.8, 6.8, 0.8], [-3.4, 1.8, 9.4, 0.7], [0, 15.2, 5, 0.9], [-2, 14, 6.5, 0.7], [2, 14, 6.5, 0.7], [0, 19, 6, 0.7], [2.7, 1.9, 5.2, 0.9], [-2.7, 1.9, 5.2, 0.7], [2.2, 1.9, 2.4, 0.8], [-2.2, 1.9, 2.4, 0.8], [1.6, 1.9, 7.2, 0.8]]) glow(x, y, z, k);
  rooms(c, { rails, glow, block, candle, from, mix });
  mesh(); if (c.lit) { const m = new T.MeshBasicMaterial({ vertexColors: true }), o = new T.Mesh(c.lit.build(), m); o.name = 'wax'; c.w.g.add(o); c.w.g.addEventListener('removed', () => m.dispose()); }
}

// What the stage has besides the painted hall
function rooms(c, { rails, glow, block, candle }) {
  const { R, put, solid, P } = c, far = (a, b) => hypot(b[0] - a[0], b[1] - a[1]), look2 = (a, b) => atan2(b[0] - a[0], b[1] - a[1]), [porch, , choir, loft, walk] = P, N1 = WEST - PI / 2; // facing south, away from the back wall
  // the older choir. Its lotus is the first one: the candle in it went out, and nobody carried the flame back
  put('hallTaperLotus', ...CHOIR, 0.4, 0.86); solid(...CHOIR, 5.4); c.smoke(CHOIR[0], 7.6, CHOIR[1], 1.6, 0x8d8074);
  put('hallTaperBay', ...from(CHOIR, 0, 10.4), N1, 1, 0, 0.94); for (const s of SIDES) { const p = from(CHOIR, s * 8.6, 9.6); put('hallTaperPier', ...p, N1 + s * 0.785, 1); solid(...p, 1.8); }
  put('hallTaperDoor', ...from(CHOIR, 9.8, 0), WEST, 1); put('hallTaperDoor', ...from(CHOIR, -9.6, 0), WEST, 1);
  for (const w of [9.8, -9.6]) for (const s of SIDES) { solid(...from(CHOIR, w, s * 3.8), 1.2); if (s < 0) { const p = from(CHOIR, w, -6.9); put('hallStub', ...p, WEST + (w < 0 ? 0 : PI), 1.1); solid(...p, 1); } else { const p = from(CHOIR, w, 6.4); put('hallSpanRuin' && 'hallStub', ...p, WEST + (w < 0 ? 0 : PI), 1.2); solid(...p, 1); } }
  for (const s of SIDES) { const p = from(CHOIR, s * 2.95, 11.3), k = 0.72; put('hallSnuffSaint', ...p, N1, k, 2.6); } for (let i = 0; i < 9; i++) solid(...from(CHOIR, -7 + i * 1.75, 9.3), 1.2);
  for (const [w, n, a, k] of [[6.6, 5.2, 0.3, 0.5], [-6.9, -4.4, 2, 0.45], [7.3, -4.6, 1, 0.45]]) { put('hallBlocks', ...from(CHOIR, w, n), a, k); solid(...from(CHOIR, w, n), 0.7); } for (const [w, n] of [[5.8, 4.6], [-6.4, 4.4], [6.4, -5.8]]) c.pool(...from(CHOIR, w, n), 0.8);
  for (const [w, n, h, r] of [[-6.4, 6.3, 0.9, 0.18], [-5.8, 6.7, 0.5, 0.15], [-6.9, 5.6, 0.35, 0.14], [6.6, 6.4, 0.7, 0.17], [6.0, 6.7, 0.4, 0.14], [-2.9, 6.9, 0.5, 0.15], [2.9, 6.9, 0.6, 0.15], [-7.4, -6.6, 0.8, 0.18], [-6.9, -7.1, 0.45, 0.14], [7.4, -6.6, 0.6, 0.16]]) candle(...((p) => [p[0], p[1]])(from(CHOIR, w, n)), 0, h, r);
  for (const [w, n] of [[-6.4, 6.2], [6.4, 6.4], [-7.2, -6.6]]) c.pool(...from(CHOIR, w, n), 1.1); { const p = from(CHOIR, -6.8, 1.2); void p; }
  for (const s of SIDES) { const p = from(CHOIR, s * 6.9, -7.0 + (s > 0 ? 1.8 : 0)); if (s > 0) c.fire(...p, 1.15); c.lamp(...((q) => [q[0], 3, q[1]])(from(CHOIR, s * 6, 5.5)), 1.4, 0xffb765, 10); }
  for (let w = -8; w <= 8; w += 2.6) for (let n = -8; n <= 8; n += 2.6) if (hypot(w, n) > 5.4) glow(...((p) => [p[0], 1.3, p[1]])(from(CHOIR, w, n)), 0.42); for (const [w, n, y, k] of [[-3, 9.2, 4, 0.9], [3, 9.2, 4, 0.9], [-7, 8, 3, 0.8], [7, 8, 3, 0.8], [0, 9, 3, 0.6], [-3, 9.4, 14, 0.5], [3, 9.4, 14, 0.5]]) glow(...((p) => [p[0], y, p[1]])(from(CHOIR, w, n)), k);
  // the passage between them
  for (const w of [2.5, 5]) glow(...((p) => [p[0], 1.6, p[1]])(from(DOOR, w, 0)), 0.3);

  // the loft, where the tapers were dipped: the copper in the middle, racks along the back
  c.base = loft.y; const L = (w, n) => from(LOFT, w, n); c.cauldron(...L(0.5, 0.6), 1.25);
  { const a = L(-6.4, 8.6), b = L(6.4, 8.6), n = 2; for (const w of [-7.5, 0, 7.5]) { const p = L(w, 9.3); put('hallTaperPier', ...p, N1, 0.7); solid(...p, 1.3); } for (let i = 0; i < n; i++) { const p = L(-3.75 + i * 7.5, 9.4); put('hallTaperDoor', ...p, N1, 0.72); for (const s of SIDES) solid(...from(p, s * 2.7, 0), 0.9); solid(...p, 1.4); block(...((q) => [q[0], 3.2, q[1]])(from(p, 0, 0.9)), 4.3, 8.2, 0.6, 0.24, N1); } void a; void b; }
  for (const [w, n, kind, a, k, r] of [[-3.8, 7.0, 'hallRack', 0, 1.5, 1.5], [3.6, 7.0, 'hallRack', 0, 1.5, 1.5], [-6.4, 3.6, 'hallDip', 1.57, 1.45, 1.4], [6.2, 3.4, 'hallDip', 1.57, 1.45, 1.4], [5.9, -3.6, 'hallTable', -1.2, 1.25, 1.5], [-5.6, -5.6, 'hallTub', 0.4, 1.05, 1.3], [0, 7.2, 'hallMould', 0, 1.15, 1.5]]) { const p = L(w, n); put(kind, ...p, N1 + a, k); solid(...p, r); }
  for (const [w, n, a] of [[6.6, 0.2, 0], [7.2, 0.9, 1], [-7.0, -3.2, 2], [4.4, -6.4, 1]]) { const p = L(w, n); put('hallBarrel', ...p, a, 1.15); solid(...p, 0.6); } for (const [w, n, q] of [[-4.6, 5, 2], [4.2, 5, 2], [-6.6, -1.4, 2], [2.4, -6.6, 2]]) c.crowd(...L(w, n), q, 0.95); c.corona(...L(0.5, 0.6), 7.7, 1.4, 1.5); { const p0 = L(0, 9), p1 = L(0.6, -0.6), l = far(p0, p1), yaw = atan2(-(p1[1] - p0[1]), p1[0] - p0[0]), Y = loft.y + 9.25; c.iron.add(box(l, 0.3, 0.26), [0x2a211a, 0x54422f], { p: [(p0[0] + p1[0]) / 2, Y, (p0[1] + p1[1]) / 2], r: [0, yaw, 0] }); c.iron.add(box(5.2, 0.2, 0.2), [0x2a211a, 0x54422f], { p: [p0[0] + (p1[0] - p0[0]) * 0.22, Y - 1.5, p0[1] + (p1[1] - p0[1]) * 0.22], r: [0, yaw, 0.72] }); }
  for (let w = -7; w <= 7; w += 2.6) for (let n = -7; n <= 7; n += 2.6) if (hypot(w, n) > 3) glow(...((p) => [p[0], loft.y + 1.3, p[1]])(L(w, n)), 0.45); for (const [w, y] of [[-3.6, 2.6], [3.6, 2.6], [0, 5]]) glow(...((p) => [p[0], loft.y + y, p[1]])(L(w, 7.8)), 0.9);
  c.base = 0;

  // the broken walk: what the pilgrims left before the little light, and where the way ends
  const B = (u, v) => [u, v]; for (const [x, z, k, a] of [[19.4, -13.6, 0.5, 0.4], [26, -12.6, 0.5, 2]]) { put('hallBlocks', x, z, a, k); solid(x, z, 0.7); } void B; void walk;
  put('hallSnuffSaint', 17.5, -14.7, look2([17.5, -14.7], [21, -9]), 0.62); solid(17.5, -14.7, 1); for (const [x, z, y, q, k] of [[16.7, -13.2, 0, 0.7, 0.16], [17.1, -13.0, 0, 0.4, 0.14], [16.3, -12.8, 0, 0.35, 0.13], [18.1, -14.0, 0, 0.5, 0.15], [15.9, -12.3, 0, 0.55, 0.15]]) candle(x, z, y, q, k); c.pool(16.8, -13.1, 0.9); glow(17.6, 1.6, -13.2, 0.8); glow(17.2, 3, -14, 0.6);
  c.crowd(16.4, -13.1, 2, 0.8); c.pool(20.6, -10.2, 1.1); c.pool(22.4, -13.4, 0.8); for (const [x, z] of [[17, -6], [20, -9], [22, -13], [24, -8], [19, -3], [16.4, -1], [21, -5]]) glow(x, 1.3, z, 0.4);

  // the porch: two bowls of fire and the first of the saints
  { const p = (w, n) => from([porch.x, porch.z], w, n); for (const s of SIDES) c.fire(...p(s * 4.9, 3.2), 1.05); put('hallAltar', ...p(-4.4, 0.6), WEST + PI, 0.9); solid(...p(-4.4, 0.6), 1.4); for (const s of SIDES) { put('hallBlocks', ...p(6.3, s * 4.2), s, 0.42); solid(...p(6.3, s * 4.2), 0.7); } glow(...((q) => [q[0], 2.6, q[1]])(p(4.9, -1.2)), 0.4);  c.crowd(...p(-4.4, -2.8), 1, 0.8); glow(...((q) => [q[0], 1.4, q[1]])(p(0, 0)), 0.5); }
  void R; void rails;
}

/* ---------- the floor of the hall ---------- */
// Broken flags laid in rounds between three kerbs, one of them carved, and four seals across the outer round
function rings() {
  const R = rng(9709), S = 2048, c = paint(S), M = 13.25; c.translate(S / 2, S / 2); c.scale(S / 2 / M, S / 2 / M); c.fillStyle = '#392f27'; c.beginPath(); c.arc(0, 0, M - 0.05, 0, TAU); c.fill();
  const F = stones(c, R), { course, line } = F, kerb = (r0, r1, n) => { course(r0, r1, n, 0.88, 1.02, 0.012, 0.02); for (const r of [r0, r1]) { line(r, 0.04, 'rgba(16,11,8,.4)'); line(r + (r === r0 ? 0.08 : -0.08), 0.035, 'rgba(200,180,148,.16)'); } };
  course(6.2, 7.35, 34, 0.88, 1.03); course(7.35, 8.4, 38, 0.88, 1.03); carved(c, 8.4, 8.95, 96); c.beginPath(); c.arc(0, 0, 8.95, 0, TAU); c.arc(0, 0, 8.4, TAU, 0, true); c.fillStyle = 'rgba(104,92,80,.35)'; c.fill(); kerb(9.0, 9.6, 34); course(9.6, 10.55, 48, 0.88, 1.03); course(10.55, 11.5, 52, 0.88, 1.03); course(11.5, 12.5, 54, 0.88, 1.03); kerb(12.5, 13.15, 46);
  for (const [x, z, r] of [[-8.6, 12.0, 1.66], [5.95, 13.6, 1.64], [9.7, -1.0, 1.85], [-7.9, -5.0, 1.85]]) { c.save(); c.translate(x - C[0], z - C[1]); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = 'rgb(112,100,87)'; c.fill(); line(r, 0.06, 'rgba(14,10,8,.55)'); line(r - 0.08, 0.05, 'rgba(196,174,140,.3)'); carved(c, r * 0.72, r * 0.92, 40, 0.8); for (const [q, w] of [[0.7, 0.05], [0.56, 0.06], [0.5, 0.04], [0.36, 0.05], [0.18, 0.05]]) { line(r * q, w * 0.8, 'rgba(16,11,8,.45)'); line(r * q - 0.05, 0.03, 'rgba(200,180,148,.24)'); } for (let i = 0; i < 16; i++) { c.save(); c.rotate((i / 16) * TAU); c.lineWidth = 0.03; c.strokeStyle = 'rgba(16,11,8,.4)'; c.strokeRect(r * 0.4, -0.07, r * 0.09, 0.14); c.restore(); } c.beginPath(); c.arc(0, 0, r - 0.1, 0, TAU); c.fillStyle = 'rgba(110,98,85,.6)'; c.fill(); c.restore(); }
  wear(c, R, M); const m = lit(stone(c, 2, true), 'hall rings'); m.color.setRGB(0.86, 1.04, 1.24); return m;
}
// the top of the steps: two rounds of flags about a carved plate
function table() {
  const R = rng(311), S = 1024, c = paint(S), M = 4.05; c.translate(S / 2, S / 2); c.scale(S / 2 / M, S / 2 / M); c.fillStyle = '#392f27'; c.fillRect(-M, -M, 2 * M, 2 * M); const { course, line } = stones(c, R); course(2.35, 4.0, 15); c.beginPath(); c.arc(0, 0, 2.3, 0, TAU); c.fillStyle = 'rgb(104,93,80)'; c.fill(); carved(c, 1.72, 2.1, 44, 0.9); for (const r of [2.28, 2.14, 1.68]) { line(r, 0.05, 'rgba(14,10,8,.85)'); line(r - 0.05, 0.03, 'rgba(200,180,148,.3)'); } wear(c, R, M); const m = lit(stone(c, 2, true), 'hall rings'); m.color.setScalar(2.6); return m;
}
const stones = (c, R) => {
  const tone = (k) => { const v = R(-5, 5); return `rgb(${(120 * k + v) | 0},${(108 * k + v) | 0},${(95 * k + v * 0.8) | 0})`; }, line = (r, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); };
  const course = (r0, r1, n, lo = 0.8, hi = 1.06, gap = 0.012, rough = 0.09) => { let a = R(TAU); const end = a + TAU; while (a < end - 1e-3) { let w = (TAU / n) * R(0.55, 1.5); if (end - a - w < (TAU / n) * 0.5) w = end - a; const b = a + w, p = r0 + gap, q = r1 - gap, m = 5, j = () => R(-rough, rough) * 0.5;
    c.beginPath(); for (let k = 0; k <= m; k++) { const t = a + gap / q + ((w - (2 * gap) / q) * k) / m, r = q + (k % m ? j() * 0.5 : -Math.abs(j())); c.lineTo(cos(t) * r, sin(t) * r); } for (let k = m; k >= 0; k--) { const t = a + gap / p + ((w - (2 * gap) / p) * k) / m, r = p + (k % m ? j() * 0.5 : Math.abs(j())); c.lineTo(cos(t) * r, sin(t) * r); } c.closePath(); c.fillStyle = tone(R(lo, hi)); c.fill(); c.lineWidth = 0.03; c.strokeStyle = `rgba(206,182,148,${R(0.05, 0.16)})`; c.stroke();
    if (R() < 0.36) { let t = a + w * R(0.2, 0.8), r = p; c.lineWidth = 0.028; c.strokeStyle = 'rgba(16,11,9,.85)'; c.beginPath(); c.moveTo(cos(t) * r, sin(t) * r); while (r < q) { r += (q - p) * R(0.15, 0.4); t += R(-0.35, 0.35) / q; c.lineTo(cos(t) * min(r, q), sin(t) * min(r, q)); } c.stroke(); } a = b; } };
  return { course, line };
};
// a band of scrolls: two stems that cross, a bud in every loop
function carved(c, r0, r1, n, k = 1) {
  c.fillStyle = `rgb(${102 * k | 0},${91 * k | 0},${78 * k | 0})`; c.beginPath(); c.arc(0, 0, r1, 0, TAU); c.arc(0, 0, r0, TAU, 0, true); c.fill(); const m = (r0 + r1) / 2, h = (r1 - r0) / 2;
  for (const [col, l, d] of [['rgba(18,12,9,.42)', h * 0.2, 0], ['rgba(196,170,130,.28)', h * 0.1, h * 0.07]]) { c.strokeStyle = col; c.lineWidth = l; for (const s of SIDES) { c.beginPath(); for (let i = 0; i <= n * 8; i++) { const a = (i / n / 8) * TAU, r = m + s * h * 0.72 * sin((i / 8) * PI); c.lineTo(cos(a) * r + d, sin(a) * r + d); } c.stroke(); } for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU; c.beginPath(); c.arc(cos(a) * m + d, sin(a) * m + d, h * 0.24, 0, TAU); c.stroke(); } }
}
function wear(c, R, M) {
  c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 60000; i++) { const a = R(TAU), d = Math.sqrt(R()) * M; c.fillStyle = R() < 0.6 ? `rgba(20,14,10,${R(0.06, 0.3)})` : `rgba(210,190,160,${R(0.03, 0.12)})`; c.fillRect(cos(a) * d, sin(a) * d, R(0.006, 0.024), R(0.006, 0.02)); }
  for (let i = 0; i < 45; i++) { const a = R(TAU), d = Math.sqrt(R()) * M, x = cos(a) * d, y = sin(a) * d, r = R(0.5, 2.2) * min(1, M / 8), g = c.createRadialGradient(x, y, 0, x, y, r), k = R() < 0.7; g.addColorStop(0, k ? `rgba(18,12,9,${R(0.1, 0.3)})` : `rgba(190,160,120,${R(0.04, 0.12)})`); g.addColorStop(1, 'rgba(18,12,9,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); } c.globalCompositeOperation = 'source-over';
}
// the strip of longer stones that crosses the flags at the left
function kerb(px) {
  const S = 512, k = paint(S), Q = rng(31); k.fillStyle = '#241d18'; k.fillRect(0, 0, S, S); for (let i = 0; i < 5; i++) { const v = Q(0.95, 1.12); k.fillStyle = `rgb(${120 * v | 0},${108 * v | 0},${94 * v | 0})`; k.fillRect(8, (i * S) / 5 + 4, S - 16, S / 5 - 8); } for (let i = 0; i < 5000; i++) { k.fillStyle = Q() < 0.6 ? `rgba(20,14,10,${Q(0.06, 0.3)})` : `rgba(210,186,150,${Q(0.03, 0.12)})`; k.fillRect(Q(S), Q(S), Q(1, 5), Q(1, 2)); }
  const V = [[318, 1080], [356, 1078], [292, 1250], [232, 1250]].map(([u, v]) => px(u, v)), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V.flatMap(([x, z]) => [x, 0.028, z]), 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 1, 2, 0, 2, 3].reverse()); const m = lit(stone(k, 1.6, true), 'hall rings'); m.color.setScalar(0.9); return new T.Mesh(g, m);
}

// What has run out over the floor, traced from the painting in its pixels, on one sheet that lies on the flags
const RUNS = [[1078, 1000, 1140, 990, 1285, 1000, 1304, 1022, 1262, 1036, 1222, 1062, 1206, 1088, 1168, 1098, 1152, 1122, 1168, 1142, 1184, 1172, 1178, 1200, 1230, 1230, 1180, 1246, 1090, 1240, 1020, 1236, 1000, 1200, 1040, 1160, 1010, 1144, 950, 1150, 944, 1140, 1004, 1128, 1016, 1100, 1060, 1084, 1096, 1060, 1098, 1034, 1068, 1024],
  [985, 915, 940, 918, 900, 934, 850, 928, 800, 936, 740, 940, 690, 952, 636, 956, 626, 968, 690, 974, 748, 964, 800, 962, 850, 952, 900, 956, 930, 972, 990, 974, 1000, 940], [1586, 922, 1660, 938, 1700, 930, 1730, 948, 1790, 944, 1850, 962, 1900, 964, 1950, 984, 1930, 996, 1880, 984, 1820, 978, 1760, 980, 1720, 968, 1660, 976, 1590, 966],
  [1752, 1046, 1800, 1044, 1832, 1062, 1836, 1080, 1888, 1086, 1920, 1104, 1990, 1130, 1980, 1152, 1900, 1164, 1866, 1148, 1880, 1124, 1846, 1108, 1838, 1092, 1808, 1080, 1800, 1062], [372, 1070, 420, 1046, 470, 1026, 530, 1008, 592, 1020, 560, 1042, 512, 1052, 540, 1066, 470, 1078, 462, 1096, 424, 1106, 420, 1088, 380, 1090], [640, 908, 680, 884, 740, 868, 800, 872, 834, 882, 790, 894, 740, 892, 700, 908, 652, 918],
  [842, 838, 862, 828, 896, 828, 890, 838, 860, 842], [1580, 822, 1640, 814, 1704, 808, 1712, 818, 1660, 826, 1600, 830], [1764, 906, 1830, 898, 1900, 908, 1916, 922, 1850, 920, 1800, 914], [1885, 960, 1930, 964, 1968, 990, 1960, 1000, 1910, 990], [930, 1236, 1000, 1240, 990, 1262, 930, 1262], [1270, 1290, 1330, 1284, 1372, 1296, 1350, 1318, 1280, 1318], [1536, 1290, 1600, 1296, 1650, 1290, 1664, 1306, 1560, 1322], [1786, 776, 1840, 774, 1850, 784, 1796, 786], [1376, 790, 1500, 794, 1504, 804, 1380, 802], [1110, 792, 1176, 792, 1180, 802, 1112, 804]];
function runoff(F) {
  const S = 2048, X0 = -17, Z0 = -13, W = 36, D = 35, c = paint(S), R = rng(515), px = (u, v) => { const [x, z] = F(u, v); return [((x - X0) / W) * S, ((z - Z0) / D) * S]; };
  const blob = (P) => { c.beginPath(); P.forEach(([x, y], i) => { const [u, v] = P[(i + 1) % P.length]; i ? 0 : c.moveTo((x + P.at(-1)[0]) / 2, (y + P.at(-1)[1]) / 2); c.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); }); c.closePath(); };
  const all = RUNS.map((L) => Array.from({ length: L.length / 2 }, (_, i) => px(L[2 * i], L[2 * i + 1])).flatMap((p, i, P) => { const q = P[(i + 1) % P.length], n = max(1, round(hypot(q[0] - p[0], q[1] - p[1]) / 22)); return Array.from({ length: n }, (_, j) => [p[0] + ((q[0] - p[0]) * j) / n + R(-6, 6), p[1] + ((q[1] - p[1]) * j) / n + R(-11, 11)]); })), big = all.length;
  for (const [u, v, n, w] of [[480, 1070, 9, 60], [700, 960, 6, 60], [1860, 1130, 6, 50], [1800, 970, 6, 60], [740, 885, 6, 50], [1060, 1180, 8, 60], [1650, 822, 5, 50], [960, 1200, 6, 40]]) for (let i = 0; i < n; i++) { const [x, y] = px(u + R(-w, w), v + R(-w, w) * 0.3), r = R(4, 13); all.push(Array.from({ length: 7 }, (_, j) => [x + cos((j / 7) * TAU) * r * R(0.6, 1.3), y + sin((j / 7) * TAU) * r * R(0.6, 1.3) * 1.3])); }
  c.filter = 'blur(3px)'; for (const P of all) { blob(P); c.fillStyle = 'rgba(16,12,9,.5)'; c.save(); c.translate(3, 6); c.fill(); c.restore(); } c.filter = 'none'; for (const P of all) { blob(P); c.fillStyle = P === all[1] ? 'rgba(250,238,214,.6)' : 'rgba(176,166,148,.42)'; c.fill(); c.filter = 'blur(5px)'; c.fillStyle = 'rgba(176,166,148,.5)'; c.fill(); c.filter = 'none'; }
  c.globalCompositeOperation = 'source-atop';
  // streaks along the great stream, thick and thin
  { const L = [[1180, 1006], [1160, 1036], [1140, 1062], [1096, 1088], [1080, 1112], [1096, 1140], [1110, 1172], [1100, 1210], [1110, 1240]]; for (let k = 0; k < 26; k++) { const o = R(-1, 1), light = R() < 0.55; c.strokeStyle = light ? `rgba(238,228,206,${R(0.15, 0.45)})` : `rgba(96,82,62,${R(0.15, 0.4)})`; c.lineWidth = R(1, 5); c.beginPath(); L.forEach(([u, v], i) => { const s = [90, 74, 62, 60, 56, 50, 60, 70, 80][i], [x, y] = px(u + o * s + R(-6, 6), v + R(-3, 3)); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
    for (const [L, w] of [[[[1000, 942], [940, 946], [860, 940], [760, 950], [650, 964]], 14], [[[1590, 944], [1680, 954], [1760, 962], [1850, 972], [1940, 986]], 14]]) for (let k = 0; k < 14; k++) { const o = R(-1, 1); c.strokeStyle = R() < 0.55 ? `rgba(238,228,206,${R(0.15, 0.4)})` : `rgba(96,82,62,${R(0.15, 0.4)})`; c.lineWidth = R(1, 4); c.beginPath(); L.forEach(([u, v], i) => { const [x, y] = px(u, v + o * w * (1 - i * 0.16) + R(-1.5, 1.5)); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); } }
  for (const P of all.slice(0, big)) for (let i = 0; i < 8 + 2 * P.length; i++) { const [x, y] = P[(R() * P.length) | 0], [u, v] = P[(R() * P.length) | 0], t = R(0, 0.5), X = x + (u - x) * t, Y = y + (v - y) * t, r = R(5, 26), g = c.createRadialGradient(X, Y, 0, X, Y, r), q = R() < 0.5 ? '236,226,202' : '104,90,70'; g.addColorStop(0, `rgba(${q},.4)`); g.addColorStop(1, `rgba(${q},0)`); c.fillStyle = g; c.fillRect(X - r, Y - r, 2 * r, 2 * r); }
  c.globalCompositeOperation = 'source-over';
  const m = lit(stone(c, 1.8, true), 'hall rings'); m.roughness = 0.34; m.color.setRGB(0.8, 0.77, 0.72); m.polygonOffset = true; m.polygonOffsetFactor = -2; const o = new T.Mesh(new T.PlaneGeometry(W, D).rotateX(-PI / 2), m); o.position.set(X0 + W / 2, 0.034, Z0 + D / 2); o.name = 'rings'; o.userData.part = 'wax'; return o;
}


// A keep on its own rock, a long way off, in pieces of the same gothic: a middle tower with a spire, a nave, turrets and what flies to them
function castle(c, at) {
  const off = 170, m = off / at.f, U = 2080, V = 395, W = 455, H = 395, s = 3, k = document.createElement('canvas').getContext('2d'), R = rng(88); k.canvas.width = W * s; k.canvas.height = H * s; k.scale(s, s); k.translate(-U, -V);
  const shape = (P, top, foot = top) => { const y = P.filter((_, i) => i % 2), g = k.createLinearGradient(0, min(...y), 0, max(...y)); g.addColorStop(0, top); g.addColorStop(1, foot); k.fillStyle = g; k.beginPath(); for (let i = 0; i < P.length; i += 2) k[i ? 'lineTo' : 'moveTo'](P[i], P[i + 1]); k.fill(); }, line = (P, w, col) => { k.lineWidth = w; k.strokeStyle = col; k.beginPath(); for (let i = 0; i < P.length; i += 2) k[i ? 'lineTo' : 'moveTo'](P[i], P[i + 1]); k.stroke(); };
  const A = '#3a4858', B = '#4e5e6e', D = '#2e3a48', L = 'rgba(128,146,162,.34)', FOG = '#5a6b7e';
  // the island: a broken table of rock with roots that go down into the cloud
  shape([2206, 626, 2232, 616, 2300, 616, 2360, 622, 2440, 624, 2478, 628, 2494, 638, 2484, 660, 2470, 672, 2462, 686, 2448, 690, 2440, 712, 2420, 716, 2408, 730, 2380, 740, 2356, 752, 2340, 766, 2326, 754, 2306, 746, 2278, 742, 2250, 738, 2244, 716, 2236, 700, 2222, 688, 2214, 668, 2206, 650], '#455465', FOG);
  for (let i = 0; i < 90; i++) { const u = 2214 + R(262), v = 628 + R(105), w = R(6, 26); if (abs(u - 2350) > 138 - (v - 628) * 0.85) continue; shape([u - w, v, u - w * 0.3, v - w * 0.5, u + w * 0.7, v - w * 0.3, u + w, v + w * 0.4, u + w * 0.1, v + w * 1.2], R() < 0.5 ? 'rgba(32,42,54,.3)' : 'rgba(100,116,134,.14)', 'rgba(70,84,100,0)'); }
  line([2400, 634, 2424, 638, 2440, 636, 2470, 634, 2492, 638], 1.6, 'rgba(130,148,166,.5)'); line([2418, 642, 2422, 660], 1.2, 'rgba(120,138,156,.35)'); line([2482, 642, 2472, 664, 2462, 676], 1.4, 'rgba(120,138,156,.35)');
  // two flights of arches on the left and what carries them
  shape([2250, 520, 2255, 500, 2260, 520, 2260, 600, 2262, 618, 2234, 618, 2240, 600, 2244, 580, 2248, 540], A, B); shape([2288, 518, 2297, 516, 2297, 545, 2294, 620, 2280, 620, 2284, 560], A, B);
  for (const [P, Q] of [[[2257, 552, 2268, 541, 2288, 534, 2288, 540, 2272, 548, 2262, 560, 2258, 572], A], [[2257, 582, 2270, 572, 2286, 568, 2286, 574, 2272, 582, 2262, 594, 2258, 606], A], [[2296, 532, 2320, 522, 2344, 512, 2344, 540, 2312, 540, 2302, 546, 2296, 556], A]]) shape(P, Q, B);
  // the nave: a gable before it, the long wall, the ruined end with its open windows
  shape([2300, 562, 2316, 552, 2320, 540, 2344, 540, 2350, 512, 2398, 512, 2400, 556, 2424, 562, 2446, 566, 2474, 562, 2476, 572, 2472, 624, 2296, 624], A, B); shape([2316, 556, 2334, 541, 2354, 558, 2350, 624, 2312, 624], '#3c4957', B); line([2334, 541, 2354, 558], 1.4, L); line([2316, 556, 2334, 541], 1, 'rgba(110,128,146,.4)'); shape([2322, 624, 2322, 600, 2330, 590, 2338, 600, 2338, 624], '#2a3542', '#38465a');
  k.globalCompositeOperation = 'destination-out'; shape([2418, 612, 2419, 584, 2421, 577, 2424, 580, 2422, 612], '#000'); shape([2434, 620, 2435, 588, 2437, 583, 2438, 588, 2437, 620], '#000'); shape([2456, 616, 2457, 588, 2461, 578, 2466, 582, 2463, 616], 'rgba(0,0,0,.6)'); k.globalCompositeOperation = 'source-over';
  line([2396, 552, 2412, 560, 2434, 564], 2.2, 'rgba(112,130,148,.45)'); shape([2364, 556, 2372, 552, 2370, 580, 2362, 584], 'rgba(110,128,146,.35)', 'rgba(110,128,146,0)');
  // the tower with its spire
  shape([2341, 508, 2346, 506, 2348, 462, 2382, 460, 2380, 508, 2392, 514, 2394, 552, 2338, 552], '#3a4754', A); shape([2357, 460, 2362, 446, 2372, 402, 2379, 446, 2382, 456, 2380, 462], '#3a4754', A); line([2372, 406, 2378, 450], 1.3, L); line([2366, 452, 2380, 455], 1.6, L); line([2347, 462, 2382, 460], 1.6, 'rgba(100,118,136,.4)'); line([2342, 508, 2382, 507, 2392, 511], 1.6, L);
  for (const u of [2352, 2360, 2368]) { shape([u, 504, u + 0.3, 478, u + 2.5, 470, u + 4.7, 478, u + 4.7, 504], D); line([u - 1.6, 504, u - 1.2, 468], 0.8, 'rgba(110,128,146,.35)'); } for (const u of [2346, 2356, 2366]) shape([u, 548, u + 0.3, 526, u + 3, 516, u + 6, 526, u + 6, 548], D);
  shape([2380, 506, 2384, 466, 2386, 436, 2389, 466, 2386, 506], A); line([2387, 440, 2387, 462, 2383, 504], 1, L); shape([2347, 462, 2349, 444, 2351, 462], A);
  for (const [u, t, w, f] of [[2396, 498, 5, 556], [2408, 501, 4, 552], [2386, 520, 4, 552]]) { shape([u - w / 2, t + 16, u, t, u + w / 2, t + 16, u + w / 2, f, u - w / 2, f], A); line([u + w / 2 - 0.6, t + 14, u + w / 2 - 0.6, f], 0.9, L); }
  shape([2442, 566, 2446, 520, 2450, 514, 2456, 516, 2457, 500, 2459, 520, 2458, 566], A); line([2457, 520, 2457, 564], 0.8, L); shape([2464, 562, 2470, 548, 2475, 566, 2473, 624, 2464, 624], A, B); shape([2297, 560, 2306, 553, 2310, 624, 2297, 624], A, B);
  // it stands in haze: paler and thinner the lower one looks
  k.globalCompositeOperation = 'source-atop'; { const g = k.createLinearGradient(0, 560, 0, 740); g.addColorStop(0, 'rgba(92,110,130,0)'); g.addColorStop(1, 'rgba(92,110,130,.45)'); k.fillStyle = g; k.fillRect(U, V, W, H); } for (const [u, v, w, h, a] of [[2380, 622, 34, 8, 0.4], [2300, 655, 60, 14, 0.28], [2250, 684, 60, 10, 0.35], [2420, 626, 34, 6, 0.3], [2380, 706, 70, 16, 0.2]]) { k.save(); k.translate(u, v); k.scale(w, h); const g = k.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(130,148,168,${a})`); g.addColorStop(1, 'rgba(130,148,168,0)'); k.fillStyle = g; k.fillRect(-1, -1, 2, 2); k.restore(); }
  k.globalCompositeOperation = 'destination-out'; { const g = k.createLinearGradient(0, 700, 0, 768); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); k.fillStyle = g; k.fillRect(U, 700, W, 90); } k.globalCompositeOperation = 'source-over';
  // an old bridge that leads to it, of which three arches stand
  shape([2090, 662, 2094, 655, 2150, 656, 2204, 652, 2216, 660, 2216, 670, 2204, 712, 2090, 712], '#465465', '#5a697a'); k.globalCompositeOperation = 'destination-out'; for (const u of [2098, 2130, 2162]) { k.beginPath(); k.moveTo(u, 713); k.lineTo(u, 682); k.arc(u + 11, 682, 11, PI, 0); k.lineTo(u + 22, 713); k.fill(); } k.globalCompositeOperation = 'source-over'; line([2090, 661, 2150, 662, 2210, 659], 1.4, 'rgba(130,146,162,.4)');
  k.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 5200; i++) { const u = U + R(W), v = V + R(H); k.fillStyle = R() < 0.5 ? `rgba(22,30,40,${R(0.04, 0.2)})` : `rgba(150,168,188,${R(0.03, 0.13)})`; k.fillRect(u, v, R(0.5, 2.6), R(0.4, 1.8)); }
  for (let i = 0; i < 46; i++) { const u = U + R(W), v = 640 + R(115), w = R(20, 60), g = k.createRadialGradient(u, v, 0, u, v, w); g.addColorStop(0, `rgba(118,136,156,${R(0.08, 0.26)})`); g.addColorStop(1, 'rgba(118,136,156,0)'); k.fillStyle = g; k.fillRect(u - w, v - w, 2 * w, 2 * w); }
  k.globalCompositeOperation = 'destination-out'; { const g = k.createLinearGradient(0, 676, 0, 712); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); k.fillStyle = g; k.fillRect(U, 676, 2222 - U, 40); } k.globalCompositeOperation = 'source-over';
  // stones that have come away from it
  for (const [u, v, w, h] of [[2489, 674, 7, 10], [2486, 690, 5, 7], [2491, 704, 4, 8], [2486, 728, 11, 12]]) shape([u - w, v - h * 0.6, u - w * 0.2, v - h, u + w * 0.9, v - h * 0.7, u + w, v + h * 0.4, u + w * 0.1, v + h, u - w * 0.8, v + h * 0.6], '#465566', '#5c6c7e');
  const map = new T.CanvasTexture(k.canvas); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; const mt = new T.MeshBasicMaterial({ map, color: 0xeee6da, transparent: true, depthWrite: false, fog: false }), g = new T.PlaneGeometry(W * m, H * m), o = new T.Mesh(g, mt), [x, z] = at.away(U + W / 2, off); o.position.set(x, at.height(x, z, V + H / 2), z); o.renderOrder = 5.75; o.name = 'glow'; c.w.g.add(o); { const mq = mt.clone(); mq.opacity = 0.6; c.w.g.addEventListener('removed', () => mq.dispose()); const q = new T.Mesh(g, mq), f = 260, e = 0.3 * f / off, [X, Z] = at.away(918, f); q.scale.setScalar(e); q.position.set(X, at.height(X, Z, 610), Z); q.renderOrder = 5.74; q.name = 'glow'; c.w.g.add(q); } c.w.g.addEventListener('removed', () => { map.dispose(); mt.dispose(); g.dispose(); });
}

// Thin smoke that curls as it climbs: [column, row of its middle, how wide, how high, how far off, how thick]
function wisps(c, at, L) {
  const S = 256, k = paint(S * 4, S * 2), R = rng(909); k.clearRect(0, 0, S * 4, S * 4); k.lineCap = 'round';
  for (let q = 0; q < 4; q++) for (const [A, f, p, g, n, a0] of Array.from({ length: 3 }, () => [R(30, 62), R(0.8, 1.4), R(TAU), R(TAU), 34, R(0.03, 0.05)])) for (let s = 0; s < n; s++) { k.strokeStyle = `rgba(255,255,255,${a0 * R(0.5, 1.4)})`; k.lineWidth = R(1, 3.4); const N = 60; let lx = 0, ly = 0; for (let i = 0; i <= N; i++) { const t = i / N, e = t ** 1.3, x = S * (q + 0.5) + A * e * sin(f * t * TAU + p + s * 0.028) + A * 0.5 * e * sin(2.3 * f * t * TAU + g + s * 0.055) + (s - n / 2) * 0.9 * t, y = 2 * S - 12 - t * (2 * S - 40) + 26 * e * cos(1.7 * f * t * TAU + g + s * 0.04); if (i) { k.globalAlpha = sin(PI * min(1, t * 1.02)) ** 1.1; k.beginPath(); k.moveTo(lx, ly); k.lineTo(x, y); k.stroke(); } lx = x; ly = y; } } k.globalAlpha = 1;
  const map = new T.CanvasTexture(k.canvas), pos = [], uv = [], col = [], ix = []; map.colorSpace = T.SRGBColorSpace;
  L.forEach(([u, v, w, h, off, a = 1], i) => { const [x, z] = at.away(u, off), y = at.height(x, z, v), m = off / at.f, n = pos.length / 3, q = i % 4; for (const [p, r] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x + (p * w * m) / 2, y + (r * h * m) / 2, z); uv.push((q + (p + 1) / 2) / 4, 1 - (1 - (r + 1) / 2) * (k.canvas.height === k.canvas.width ? 0.5 : 1)); col.push(0.62 * a, 0.56 * a, 0.5 * a); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix);
  const o = new T.Mesh(g, new T.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, opacity: 0.38, blending: T.AdditiveBlending })); o.renderOrder = 10; o.name = 'glow'; c.w.g.add(o); c.w.g.addEventListener('removed', () => { map.dispose(); o.material.dispose(); });
}

// The common sea of cloud lies too high for this drop: it is out of sight while this place stands, and mist lies in its stead, further down
function under(c) {
  const w = c.w, sea = []; w.anim.push(() => { if (!sea.length && w.g.parent) { let top = w.g; while (top.parent) top = top.parent; top.traverse((m) => { if (m.isMesh && m.material?.isShaderMaterial && m.renderOrder >= 5 && m.renderOrder < 5.65 && /uniform vec3 hor/.test(m.material.fragmentShader)) sea.push([m, m.visible]); }); } for (const [m] of sea) m.visible = false; });
  w.g.addEventListener('removed', () => { for (const [m, was] of sea) m.visible = was; sea.length = 0; });
  const G = new T.PlaneGeometry(1500, 1500).rotateX(-PI / 2), M = [[-20, 0.8, 0.021], [-27, 1.0, 0.016], [-36, 1.6, 0.012]].map(([y, k, s]) => { const m = new T.Mesh(G, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { N: NOISE, t: w.time, k: { value: new T.Vector3(k, s, y) } }, vertexShader: 'varying vec3 p; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
    // not where the painted sky stands behind it
    fragmentShader: `varying vec3 p; uniform sampler2D N; uniform float t; uniform vec3 k; void main(){ vec2 q=p.xz*k.y+k.z; float a=texture2D(N,q+t*.0015).r, b=texture2D(N,q*2.7+a*.4-t*.002).r, n=smoothstep(.3,.75,a*.6+b*.4), r=length(p.xz-cameraPosition.xz);
      vec3 e=p-vec3(-.05,7.2,31.8); float d=max(1.,-e.z), u=abs(e.x/d*1210./1288.), away=max(e.z>-6.?1.:smoothstep(1.05,1.35,u), smoothstep(4.,12.,distance(cameraPosition,vec3(-.05,7.2,31.8))));
      gl_FragColor=vec4(mix(mix(vec3(.07,.09,.12),vec3(.2,.24,.29),n),vec3(.085,.115,.165),smoothstep(90.,420.,r)),min(.97,k.x*(.3+.7*n))*smoothstep(720.,260.,r)*away);
      #include <colorspace_fragment>
    }` })); m.position.y = y; m.renderOrder = 5.8 + 0.005 * (36 + y); m.name = 'glow'; w.g.add(m); return m; });
  w.g.addEventListener('removed', () => { G.dispose(); for (const m of M) m.material.dispose(); });
}
// Old flags in courses round the rings, of every length, some of them split and a few chipped. Fifteen metres a sheet, which repeats
function broken() {
  const S = 2048, M = S / 15, k = paint(S), Q = rng(5511), nx = 26, ny = 15, w = S / nx, h = S / ny, V = Array.from({ length: ny }, () => Array.from({ length: nx }, () => [Q(-0.1, 0.1) * w, Q(-0.07, 0.07) * h])), at = (r, i) => { const [a, b] = V[((r % ny) + ny) % ny][((i % nx) + nx) % nx]; return [i * w + a, r * h + b]; };
  k.fillStyle = '#2b211a'; k.fillRect(0, 0, S, S);
  for (let r = 0; r < ny; r++) for (let i = r % 2; i < nx + (r % 2);) {
    let n = Q() < 0.3 ? 3 : 2; if (i + n > nx + (r % 2) - 1) n = nx + (r % 2) - i; const T0 = Array.from({ length: n + 1 }, (_, j) => at(r, i + j)), B0 = Array.from({ length: n + 1 }, (_, j) => at(r + 1, i + n - j)), P = [...T0, ...B0], cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length, v = Q(0.86, 1.05), seed = Q(1e6) | 0;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0]) { if (cx + dx < -300 || cx + dx > S + 300 || cy + dy < -200) continue; const q = rng(seed); k.save(); k.translate(dx, dy); k.beginPath();
      P.forEach((p, j) => { const o = P[(j + 1) % P.length]; for (let t = 0; t < 4; t++) { const x = p[0] + ((o[0] - p[0]) * t) / 4, y = p[1] + ((o[1] - p[1]) * t) / 4, l = hypot(x - cx, y - cy), g = 1 - (q(0.7, 2) + (q() < 0.05 ? q(4, 10) : 0)) / l; k.lineTo(cx + (x - cx) * g, cy + (y - cy) * g); } }); k.closePath(); const e = q(-6, 6); k.fillStyle = `rgb(${(118 * v + e) | 0},${(106 * v + e) | 0},${(94 * v + e * 0.7) | 0})`; k.fill(); k.lineWidth = 3; k.strokeStyle = `rgba(190,164,128,${q(0.08, 0.26)})`; k.stroke(); k.clip();
      for (let t = 0; t < 7; t++) { const x = cx + q(-w * n / 2, w * n / 2), y = cy + q(-h / 2, h / 2), a = q(20, 90), g = k.createRadialGradient(x, y, 0, x, y, a); g.addColorStop(0, q() < 0.6 ? `rgba(24,16,11,${q(0.05, 0.15)})` : `rgba(190,160,120,${q(0.05, 0.16)})`); g.addColorStop(1, 'rgba(24,16,11,0)'); k.fillStyle = g; k.fillRect(x - a, y - a, 2 * a, 2 * a); }
      if (q() < 0.26) { let x = cx + q(-w, w), y = cy - h * 0.7; k.lineWidth = q(1.5, 3.5); k.strokeStyle = 'rgba(24,16,12,.85)'; k.beginPath(); k.moveTo(x, y); while (y < cy + h * 0.7) { x += q(-26, 26); y += q(10, 34); k.lineTo(x, y); } k.stroke(); if (q() < 0.4) { k.beginPath(); k.moveTo(x, y - h * 0.6); k.lineTo(x + q(40, 120), y - h * q(0.2, 0.9)); k.stroke(); } } k.restore(); }
    i += n; }
  for (let i = 0; i < 90000; i++) { k.fillStyle = Q() < 0.6 ? `rgba(20,14,10,${Q(0.06, 0.3)})` : `rgba(210,186,150,${Q(0.03, 0.12)})`; k.fillRect(Q(S), Q(S), Q(1, 4), Q(1, 3)); }
  const m = lit(stone(k, 1.3), 'hall flags'); m.roughness = 0.6; m.color.setScalar(1.12); return m;
}
// Worked stone without a joint in it, for steps and sills: eight metres a sheet
function dressed() {
  const S = 1024, k = paint(S), Q = rng(8841); k.fillStyle = '#7a6e61'; k.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) { const r = Q(30, 160), x = Q(r, S - r), y = Q(r, S - r), g = k.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, Q() < 0.6 ? `rgba(24,17,12,${Q(0.06, 0.2)})` : `rgba(200,180,150,${Q(0.05, 0.14)})`); g.addColorStop(1, 'rgba(24,17,12,0)'); k.fillStyle = g; k.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 26; i++) { let x = Q(60, S - 60), y = Q(60, S - 60); k.lineWidth = Q(1, 2); k.strokeStyle = 'rgba(24,16,12,.55)'; k.beginPath(); k.moveTo(x, y); for (let j = 0; j < 4; j++) k.lineTo(x = clamp((x + Q(-26, 26)) / S) * S, y = clamp((y + Q(4, 22)) / S) * S); k.stroke(); }
  for (let i = 0; i < 60000; i++) { k.fillStyle = Q() < 0.6 ? `rgba(20,14,10,${Q(0.06, 0.3)})` : `rgba(214,194,164,${Q(0.03, 0.14)})`; k.fillRect(Q(S), Q(S), Q(1, 4), Q(1, 3)); }
  const m = lit(stone(k, 1.4), 'hall flags'); m.roughness = 0.75; return m;
}
// Wax that has run out over the floor and gone cold: thin, dull, with long fingers. Laid when everything has said where
function pools(c) {
  const S = 512, k = paint(S), R = rng(77); k.translate(S / 2, S / 2); k.scale(S / 4.4, S / 4.4); const blob = (x, y, r, col) => { k.fillStyle = col; k.beginPath(); const n = 26, w = Array.from({ length: n }, () => R(0.86, 1.08)); for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, q = r * (0.5 + 0.5 * w[i % n]); k[i ? 'lineTo' : 'moveTo'](x + cos(a) * q, y + sin(a) * q * 0.8); } k.fill(); };
  const P = []; for (let i = 0; i < 16; i++) { const a = R(TAU), d = R(0.75); P.push([cos(a) * d * 1.2, sin(a) * d * 0.6, R(0.3, 0.52)]); } for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + R(-0.2, 0.2); P.push([cos(a) * R(1.2, 1.5), sin(a) * R(0.68, 0.95), R(0.12, 0.26)]); }
  for (const [x, y, r] of P) blob(x, y, r + 0.035, 'rgba(74,68,60,.25)'); for (const [x, y, r] of P) blob(x, y, r, 'rgba(132,125,113,.66)'); for (const [x, y, r] of P) blob(x - 0.03, y - 0.04, r * 0.55, 'rgba(150,143,130,.14)');
  const m = lit(stone(k, 0.9, true), 'hall rings'), L = c.pooled; m.polygonOffset = true; m.polygonOffsetFactor = -2; const o = new T.InstancedMesh(new T.PlaneGeometry(4.4, 4.4).rotateX(-PI / 2), m, 160), M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); o.count = 0; o.frustumCulled = false; o.receiveShadow = true; c.w.g.add(o); c.w.g.addEventListener('removed', () => { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); });
  const lay = ([x, z, a, s, y]) => { if (o.count < 160) o.setMatrixAt(o.count, M.compose(new T.Vector3(x, y + 0.034 + o.count * 0.0003, z), Q.setFromAxisAngle(up, a), new T.Vector3(s, 1, s))), o.count++; }; L.forEach(lay); L.push = (...q) => q.forEach(lay);
}

// How light and how warm the stone is painted, place by place, as seen from where the painter stood: 32 by 18 soft patches,
// each a factor from 0 to 2 for red, green and blue, laid over whatever stone, wax and iron the stage puts there
const TONE = 'SFJcz+n9o7LDd3h4IyEf1sW2vKeUk31q2rWV/f33/f34/fTf/f39/f3969O9/f38/f39/f3668+1uaSSXlhTSUdFfX+BiI6Uho2Vho6WiJGbz97u/f39/f39/f39/f39ZX2byuj98Pr9p5+YKigmmZiWNzY12cq9al1S/f30q6WggoyWwc/f08/L8d7NtKmgwb26MjEvnI+EoZWKLS0tub/F5/D55/D66PH57PL49vv9/f39/f39/f39/f39/f39QVh4y/D9pqip/frkUUtF/f39S1BV/f39YVpU/f39GBwgUWV+fpm5lZ+o/f39ysXBuL/FcXZ8T09Ph4aFVF1mUGBzmrrhnLrdsc3t2Oz9/f39/f39/f39/f39/f39/f39RWGIsNf9+vv9/ffff3Rp/f39+f39/f39iX91u7/DERUaNEJUKzZCoLHD/f39/f39/f398v39g42ZSk1QfJe3PVV4QFyFQ2CJTWqRaYOj/f39/f39/f39/f39/f39/f39QV6Hvur91dne3Mm3h351pKOjwMPG/f394su229PLSFBZP0lWFhkcTVFW5uPf/f39/f39zt7vrK6wcXN0fZzDX43SaZzpSWyiN1F5TGeK/f39/f39/f39/f39/f39/f39SWuekLntDw8PUUtGkImCfn+As7rC1dTT+uXSc21nOjs8nKClbW1uZmNhv7Klj4uGaGtuaGdndGtib2tnaICcS3CnW4jLM0xxOlaAVHKc/f39/f39/f39/f39/f39/f39JThTkr/5cnyHLy4usq6qJCQkaW92R0xRfXt6v7+/bm1td3FsmZWRXVxaeG1kaWFZKyopU1FPiH51jIeCdIypQWCPfbr9Pl2KaZ3qo979/f39/f39/f39/f39/f39/f39Gyg7k7/6dYaZFhgacXh/eoCGeICJQkhOd3l8iI2SlpeXDw8Pz93spK23dnBpybenZ2NfTk5PMDAwbXBydYynKz5Ynen9YpHZfbv9mtz9NkZa/f39/f39/f39/f39/f39IC1AptH9PkpZLTZBO0dWLTQ9cX2KcXR3e3VvQUA/Dw8PDw8PZ3SBWmFpW1hW/f39/f39S0pKT1BSPUNIVWd9Lj9XjtT9bKHxh8n9gcH9DxUgMD9UEhUZT1hh/f39+/39JjNEn8X1TF1yDxAUMD1OGB0jxdfr7+fg+da4/f3kdXV0XWVtzN/1fXx7/f32/f39/f3949bK/f39gYyXboelMUReap7sdrD9pfb9lt/9FB4tIjJLDw8PDw8PQ01aTltqWHKUp9H9aoSkDw8PQUxZmKOv/f39/f39/f39xaOHamloiZuwODw/YlZLo4RraFpN/f39/f39/f39/f39wO/9h7/9isv9erL9iMT9WYXGb6b3TnSt9P39Dw8PDw8PDw8PZH6ggaPOkbPdDw8Ph4aGyrio/f39/f39Wk1CFRIPGRcWNTc4LiwqJyEbJR4YKSMe7ODU+fn4y9vt/f39/f39v/39hMT9M0pqY4a1IC9GM01yWobH/f39TGyZGCIwGCIwjKrOaYKhoMDoDw8PzbysT0I4LiomODc1Dw8PDw8PPzkzd29o/fzohnZpjn5wlIyEzs7N/f39+v39/f39/f39z/39j9b9ITFKLj9WYIe/OFN8UXm0WIPDP12LV4LCYJDWTVttTVxuzen9TVJXcGljp5B9t6WUaWViMzEvJCIffXNqwLSo/f398ejg/f39/f39/f39/f39/f392f39wv39t/39i8/9TnWuHCg7bJzgHCk9baLxOFN8RGWXqPr9rP39h6LCXWx98v39/f39iImJl5SStK2nzszKkpOVp6eoi4uKp6enoKOlbXJ39fn9/f39/f398ff8h5mvYICrc6v9gsH9bqT0U3y4ap7sZZfhRWea1v39VoC+qv396P399f39Y3iRTFdj/f39/f39KiwuOT5DxtLecXh/ydnr7P39Ki4zaHB4YWp0ssrlyOD7/f39/f39eoGIJy42YIOzgLz9ebH9OVN6DxIbQ2WWPFqGHCk9vv39vv39/f39/f39/f39Mz1KdIqjlae8/f39X2Zu3ff9i6G8XnKKo8v9iKvYOENRICQpOEFNQFFoNkdceZnBa4SkMTtIMD1OTm6bXovNJTZPIjJKDxUfmuX9VoC/JzdO5f39zvr9y/39zP39xf39R1drZH+hKTRDGR8mXWx9SVdnSFx1UXKhHSxBHStADw8PIycsDxEVDw8PDw8PDw8RDxEZDxIaHys7Dw8VDw8PGSQ0FiExNlB44v39v/392P39/f39/f39lMj9PVuHOVV+';
function toned(c) {
  const W = 32, H = 18, raw = TONE ? Uint8Array.from(atob(TONE), (q) => q.charCodeAt(0)) : new Uint8Array(W * H * 3).fill(128), px = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) px.set([raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2], 255], i * 4);
  const tex = new T.DataTexture(px, W, H); tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true; const made = new Map(), stone = new Set([propMat('lamps'), paving()]);
  const flags = broken(), plain = dressed(); c.w.g.addEventListener('removed', () => { for (const m of [flags, plain]) { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); } });
  const dim = new Map(), own = (first, k = 1, waxy = false) => { const m = tint(first === paving() ? flags : first, waxy); if (k === 1) return m; if (!dim.has(m)) { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.color.multiply(new T.Color(k, k * 1.01, k * 1.02)); dim.set(m, q); } return dim.get(m); }, tint = (base, waxy = false) => { const id = waxy ? base.uuid : base; if (!made.has(id)) { const m = base.clone(); m.onBeforeCompile = (s, r) => { base.onBeforeCompile.call(base, s, r); s.uniforms.toneMap2 = { value: tex }; const soft = base === propMat('lamps') ? s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ vec3 q = texture2D(map, vMapUv).rgb, a = texture2D(map, vMapUv, 3.5).rgb; diffuseColor.rgb *= mix(vec3(1.), (a + .02) / (q + .02), .55); }') : s.fragmentShader; s.fragmentShader = 'uniform sampler2D toneMap2;\n' + soft.replace(/#include <opaque_fragment>(?![\s\S]*#include <opaque_fragment>)/, `{ vec3 e = vCandle - vec3(-.05, 7.2, 31.8); float d = max(4., -e.z); vec2 q = vec2(1288. + 1210. * e.x / d, 596. - 1210. * e.y / d) / vec2(2576., 1449.), o = abs(q - .5) - .5; vec3 tn = 2. * mix(texture2D(toneMap2, q).rgb, vec3(.6, .53, .46), smoothstep(.03, .3, max(max(o.x, o.y), e.z > -8. ? .3 : 0.))); ${waxy ? 'tn = mix(vec3(dot(tn, vec3(.35, .45, .2))), tn, .15);' : ''} outgoingLight *= tn; ${waxy ? 'float wl = dot(outgoingLight, vec3(.35, .5, .15)); outgoingLight = mix(wl * mix(vec3(1.05, 1.0, .82), vec3(1.22, .97, .6), smoothstep(.03, .25, wl)), outgoingLight, .34); float mc = (1. - smoothstep(.75, 1.3, distance(vCandle.xz, vec2(.05, 4.7)))) * step(2.6, vCandle.y); outgoingLight *= mix(vec3(1.), mix(vec3(1.02, .74, .4), vec3(1.14, .98, .72), smoothstep(5.2, 7.4, vCandle.y)), mc * .85);' : ''} }\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => base.customProgramCacheKey() + ' toned' + (waxy ? ' wax' : ''); if (waxy) m.roughness = min(m.roughness, 0.42); made.set(id, m); } return made.get(id); };
  c.w.g.addEventListener('childadded', ({ child }) => { const still = /^hall(Taper(Pier|Bay|Door|Vault|Spire|Court)|Snuff|Edge|Stub|Keep)/.test(child.name); child.traverse((o) => { if (still) o.castShadow = false; if (o.isMesh && (stone.has(o.material) || o.name === 'rings')) o.material = own(o.name === 'flags' && o.userData.plain ? plain : o.material, /^hallRail(Fine)?$/.test(child.name) ? 0.66 : 1, o.name === 'wax' || o.userData.part === 'wax'); }); });
  c.w.g.addEventListener('removed', () => { tex.dispose(); for (const m of [...made.values(), ...dim.values()]) m.dispose(); });
}

// A broken piece of rock that hangs in the sky: flat on top, ragged below
function boulder(c, x, y, z, k, seed, C = [0x56606e, 0x9aa1ad]) {
  const g = new T.IcosahedronGeometry(1, 3), P = g.attributes.position, n = (a, b, d) => { const q = sin(a * 12.9 + b * 78.2 + d * 37.7 + seed * 9.1) * 43758.5; return q - Math.floor(q); };
  for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), d = P.getZ(i), f = 0.72 + 0.5 * n(round(a * 9), round(b * 9), round(d * 9)); let Y = b * f; Y = Y > 0.3 ? 0.3 + (Y - 0.3) * 0.12 : Y * 1.15; const t = 1 - 0.55 * clamp(-Y); P.setXYZ(i, a * f * t + (Y < 0 ? Y * 0.12 : 0), Y, d * f * t); }
  c.kit.add(g, C, { p: [x, y, z], r: [0, seed * 7, seed * 0.25], s: k * 1.05, flat: true });
}

// A bank of cloud behind everything, at a painted place
function cloud(c, at, u, v, w, h, much, seed, off = 170, light = 1) {
  const k = off / at.f, m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE, a: { value: much }, s: { value: seed }, wh: { value: new T.Vector2(w / 900, h / 900) } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float t; uniform float a; uniform float s; uniform sampler2D N; uniform vec2 wh; void main(){ vec2 q=u*wh+s;
      float x=texture2D(N,q*.7+vec2(t*.0012,0.)).r, y=texture2D(N,q*1.9+x*.25+vec2(t*.002,0.)).r, z=texture2D(N,q*4.6+y*.2).r, n=x*.5+y*.33+z*.17;
      vec2 e=abs(u*2.-1.); float edge=(1.-smoothstep(.35,1.,e.x))*(1.-smoothstep(.3,1.,e.y)), d=smoothstep(.36,.62,n+.16*edge-.04+max(0.,a-1.)*.3)*edge;
      gl_FragColor=vec4(mix(vec3(.12,.142,.17),vec3(.24,.275,.31),smoothstep(.4,.75,y*.6+z*.4+u.y*.2))*${light.toFixed(2)},min(1.,d*a));
      #include <colorspace_fragment>
    }` });
  const p = new T.Mesh(new T.PlaneGeometry(w * k, h * k), m), [x, z] = at.away(u, off); p.position.set(x, at.height(x, z, v), z); p.renderOrder = 9.5; c.w.g.add(p); c.w.g.addEventListener('removed', () => m.dispose());
}

// The banks of cloud and the clear sky between them, as they are painted, without anything that stands before them
const SKY = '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';
function heaven(c, at) {
  const off = 400, k = off / at.f, tex = new T.Texture(), img = new Image(); tex.colorSpace = T.SRGBColorSpace; tex.wrapS = tex.wrapT = T.MirroredRepeatWrapping; tex.generateMipmaps = false; tex.minFilter = tex.magFilter = T.LinearFilter; img.onload = () => { tex.image = img; tex.needsUpdate = true; }; img.src = 'data:image/webp;base64,' + SKY;
  const m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE, S: { value: tex } }, transparent: true, depthWrite: false, fog: false,
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float t; uniform sampler2D N; uniform sampler2D S; void main(){ vec2 q=u*1.8-.4, w=vec2(t*.0009,0.); vec2 p=q*vec2(1.8,1.);
      float a=texture2D(N,p*1.3+w).r, b=texture2D(N,p*3.1+a*.3+w*2.).r, d=texture2D(N,p*8.+b*.25).r, n=a*.4+b*.35+d*.25; vec3 s=texture2D(S,q+(vec2(b,a)-.5)*.004).rgb;
      float l=dot(s,vec3(.3,.5,.2)); s+=vec3(.0075,.0135,.021)*(1.-smoothstep(.02,.07,l)); { float e=q.y; s*=mix(vec3(1.),mix(vec3(1.12,.86,.73),vec3(1.5,1.18,1.02),smoothstep(.72,.88,e)),smoothstep(.56,.64,e))*(1.-.36*exp(-pow((e-.586)/.05,2.))*step(.55,q.x)); } s*=mix(1.,.42,(1.-smoothstep(.275,.3,q.x))*smoothstep(.7,.76,q.y)); s*=mix(1.,.72,smoothstep(.29,.3,q.x)*(1.-smoothstep(.43,.45,q.x))*(1.-smoothstep(.6,.68,q.y))); s*=GAIN*(1.+(n-.5)*mix(.25,.7,smoothstep(.01,.06,l))); vec2 e=abs(u*2.-1.); float edge=(1.-smoothstep(.8,1.,e.x))*(1.-smoothstep(.85,1.,e.y));
      gl_FragColor=vec4(s,edge);
      #include <colorspace_fragment>
    }`.replace('GAIN', 'vec3(1.9,1.75,1.55)') });
  const p = new T.Mesh(new T.PlaneGeometry(2576 * 1.8 * k, 1449 * 1.8 * k), m), [x, z] = at.away(1288, off); p.position.set(x, at.height(x, z, 724), z); p.renderOrder = 5.7; p.frustumCulled = false; c.w.g.add(p);
  { let g0 = 0; const Q = rng(4242), pos = [], col = []; for (let i = 0; i < 520; i++) { const u = Q(2576), v = 560 * Q() ** 1.2, b = (Q() ** 6 * 1.0 + 0.1) * clamp((600 - v) / 260); if (b < 0.05) continue; const [X, Z] = at.away(u, off - 2); pos.push(X, at.height(X, Z, v), Z); col.push(b, b, b * 1.06); }
    g0 = pos.length / 3; for (let i = 0; i < 5200; i++) { const t = Q(), a = (Q() + Q() + Q() - 1.5) * 1.9, u = 1880 + 640 * t + a * 40, v = 350 - 290 * t + a * (62 + 40 * sin(t * 9)); if (v < 2) continue; const k = (0.018 + 0.09 * Q() ** 5) * (0.5 + 0.5 * sin(t * 13 + 1)) + 0.03, rust = hypot(u - 2075, v - 252) < 52 ? 1.5 : 1, [X, Z] = at.away(u, off - 2); pos.push(X, at.height(X, Z, v), Z); col.push(k * rust, k * (rust > 1 ? 0.75 : 1), k * (rust > 1 ? 0.7 : 1.12)); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const sm = new T.PointsMaterial({ size: 0.8, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), P = new T.Points(g, sm), g2 = g.clone(), s2 = sm.clone(), P2 = new T.Points(g2, s2); s2.size = 0.42; g.setDrawRange(0, g0); g2.setDrawRange(g0, 1e6); P.renderOrder = P2.renderOrder = 5.72; c.w.g.add(P, P2); c.w.g.addEventListener('removed', () => { g2.dispose(); s2.dispose(); }); c.w.g.addEventListener('removed', () => { g.dispose(); sm.dispose(); m.dispose(); tex.dispose(); }); }
}

/* ---------- plain stone, wax and iron made here ---------- */
// Blocks in the stone of the floor, which takes the light of the candles. tone: how pale
function mason(c) {
  const pos = [], nor = [], uv = [], col = [], ix = [], M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), one = new T.Vector3(1, 1, 1), v = new T.Vector3();
  const put = (g, x, y, z, tone, yaw, pitch = 0, riser = 1, tile = 8) => {
    const P = g.attributes.position, N = g.attributes.normal, n0 = pos.length / 3, a = c.R(1), b = c.R(1); M.compose(v.set(x, y + c.base, z).clone(), Q.setFromEuler(E.set(pitch, yaw, 0, 'YXZ')), one);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = [N.getX(i), N.getY(i), N.getZ(i)], [s, t] = abs(n[1]) > 0.5 ? [v.x, v.z] : abs(n[0]) > 0.5 ? [v.z, v.y] : [v.x, v.y]; uv.push(s / tile + a, t / tile + b); v.applyMatrix4(M); pos.push(v.x, v.y, v.z); v.set(...n).applyQuaternion(Q); nor.push(v.x, v.y, v.z); const q = abs(n[1]) > 0.5 ? tone : tone * riser; col.push(q, q * 0.97, q * 0.92); }
    for (const i of g.index.array) ix.push(n0 + i);
  };
  return {
    block: (x, y, z, w, h, d, tone = 1, yaw = 0, riser = 1, tile = 8) => put(box(w, h, d), x, y, z, tone, yaw, 0, riser, tile), slope: (x, y, z, w, h, d, a, tone = 1, yaw = 0) => put(box(w, h, d), x, y, z, tone, yaw, -a, 0.8),
    mesh() { const g = new T.BufferGeometry(); for (const [k, A] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new T.Float32BufferAttribute(A, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = new T.Mesh(g, paving()); m.receiveShadow = true; m.name = 'flags'; m.userData.plain = true; c.w.g.add(m); },
  };
}
// One candle of the size it is painted, burning. All of them are one mesh
const WAX = [0x84522f, 0xf6c48c];
const candles = (c) => (x, z, y, h, r, on = true) => {
  const { R, w } = c, a = R(TAU), t = (r *= 0.9) * R(0.86, 0.98), kit = (c.lit ??= new Kit()); kit.add(cyl(t, r * 1.04, h, 10), on ? WAX : [0x2e2822, 0x6a6256], { p: [x, y + h / 2, z], r: [R(-0.03, 0.03), a, R(-0.03, 0.03)] }); kit.add(cyl(r * 1.06, r * 1.4, h * 0.16, 9), on ? [0x6b5136, 0x9a7c54] : [0x2a241e, 0x5a5246], { p: [x, y + h * 0.05, z], r: [0, a, 0] });
  for (let i = 0; i < 3; i++) { const b = a + i * 2.1 + R(0.8), l = h * R(0.25, 0.7); kit.add(cyl(r * 0.16, r * 0.24, l, 5), on ? [0x9c7448, 0xf2cc96] : [0x2e2822, 0x746b5e], { p: [x + sin(b) * r * 0.98, y + h - l / 2, z + cos(b) * r * 0.98] }); }
  kit.add(cyl(0.014, 0.018, 0.12, 4), 0x120d0a, { p: [x, y + h + 0.05, z] }); if (!on) return;
  const k = min(1.5, 0.55 + r * 3.2); (w.wicks ??= []).push([x, y + h + 0.06, z, 0.21 * k]); w.halos.push([x, y + h + 0.2, z, 0.95 * k, 0xffb05a]);
};
