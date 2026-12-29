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
const RL = [-7.85, 22.2], RA = [-4.1, 19.4], RB = [2.0, 20.2], RC = [9.5, 15.7], RM = [12.2, 13.0], RD = [13.2, 9.8], RE = [14.6, 3.3], RF = [21.0, -1.1], RG = [28.6, -6.2];
// the way out: from the dark door through the older choir to the loft
const W = [-0.96, 0.28], N = [-0.28, -0.96], DOOR = [-13.96, 16.2], CHOIR = [-30.3, 20.96], LOFT = [-53.3, 27.7], from = (p, w, n) => [p[0] + W[0] * w + N[0] * n, p[1] + W[1] * w + N[1] * n], WEST = 1.855;

const sides = (V) => V.map(([x, z], i) => { const [u, v] = V[(i + 1) % V.length], l = hypot(u - x, v - z), n = [(v - z) / l, -(u - x) / l]; return [(atan2(n[0], n[1]) * 180) / PI, n[0] * x + n[1] * z]; });
const room = (o, name, V, more) => { const x = V.reduce((s, p) => s + p[0], 0) / V.length, z = V.reduce((s, p) => s + p[1], 0) / V.length; return o.poly(name, x, z, sides(V.map(([u, v]) => [u - x, v - z])), more); };

export function plan(o) {
  const tilt = (atan2(0.28, 0.96) * 180) / PI, xz = ([x, z]) => ({ x, z });
  const porch = o.rect('The pilgrims’ porch', ...from(CHOIR, 0.5, -18), 13, 10.5, 1.5, { turn: tilt });
  const court = o.poly('The Last Taper', 0, 0, sides([[-14.7, -3.6], [-5.0, -11.2], [8.2, -7.4], [14.0, 0], [14.2, 4.2], [12.9, 10], [9.4, 15.4], [6.2, 18.0], [2.0, 19.8], [-9.6, 19.9], [-14.7, 8.4]]), { boss: true, enter: [1.6, 15.2] });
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
  const post = (p, yaw = 0, y = 0, k = 1.38) => { put('hallPost', ...p, yaw, k, y); solid(...p, 0.75); };

  /* ---------- the floors ---------- */
  c.ground((e, q) => { if (q === porch) c.rail(e, { wax: 0.3, runs: 0.3, heaps: 0.5 }); else if (q === choir && e.n[1] > 0.6) c.rail(e, { wax: 0.25, runs: 0.2, heaps: 0.4 }); else if (q === loft && (e.n[1] > 0.3 || e.n[0] < -0.8 || abs(e.n[1]) < 0.6)) c.rail(e, { wax: 0.35, runs: 0.3, heaps: 0.5 }); });
  c.deck(-0.012, [-14, -4], [-9.4, 21.6], [-20, 24], [-20, -4]); c.deck(-0.012, [-20, -4], [-14, -2], [-4, -10], [-9, -24], [-22, -16]); c.deck(-0.012, [-5.6, -10.4], [9, -7], [12, -16], [-3, -18]);
  c.deck(-0.012, [-9.8, 19], [-9.6, 23], [-4.0, 19.8], [-3, 19]); c.deck(-0.012, [-4.6, 19.4], [-4.2, 19.9], [2.1, 20.7], [2.4, 19]); c.deck(-0.012, [1.9, 19.4], [2.1, 20.7], [4.6, 19.7], [6.7, 17.4]); c.deck(-0.012, [8.4, 15], [6.3, 17.6], [7.9, 17.2], [10, 15.4]);
  c.deck(-0.012, [9, 14], [9.8, 15.8], [12.5, 13.1], [12, 10]); c.deck(-0.012, [12, 10], [12.5, 13.1], [13.6, 9.9], [13, 6]); c.deck(-0.012, [13, 9.9], [13.6, 9.9], [15, 3.3], [13.6, 3.3]);
  c.deck(-0.012, [8, -6], [13.4, 3.8], [14.8, 3.6], [16, -10]); c.deck(-0.012, [13.4, 3.4], [14.8, 3.6], [29, -6.2], [24, -8]); c.deck(-0.012, [8, -7], [16, -4], [18, -12.4], [10, -12]); c.deck(-0.012, [16, -8], [20, -6], [24.4, -17.2], [18.6, -17]);

  /* ---------- the hall ---------- */
  put('hallTaperCourt', 0, 0, 0, 1);
  for (const p of [P1, P2, P3, P4]) { put('hallTaperPier', ...p, look(p, MID), 1); solid(...mix(p, MID, 0.05), 2.1); }
  const bay = (kind, a, b, d, wide, slide = 0) => { const m = mix(a, b, 0.5), l = far(a, b), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-t[1], t[0]], yaw = atan2(n[0], n[1]); put(kind, m[0] + n[0] * d + t[0] * slide, m[1] + n[1] * d + t[1] * slide, yaw, 1, 0, wide ?? l / 14); return { m, n, t, yaw }; };
  put('hallTaperBay', -17.4, 3.1, PI / 2, 1, 0, 0.92); put('hallTaperBay', 2.9, -12.7, -0.284, 1);
  put('hallTaperDoor', ...DOOR, WEST, 1);
  bay('hallTaperVault', P1, P2, 0); bay('hallTaperVault', P2, P3, 0); bay('hallTaperVault', P3, P4, 0);
  // the saints: a pixel in the middle of each, the rows of its head and feet, and how far off it stands
  for (const [u, top, foot, off, yaw] of [[474, 522, 806, 25.4, 1.35], [622, 520, 774, 31.4, 1.3], [1457, 528, 716, 44, -0.2], [1290, 528, 716, 45.6, -0.2]]) { const [x, z] = at.away(u, off), y = at.height(x, z, foot); put('hallSnuffSaint', x, z, yaw, (at.height(x, z, top) - y) / 9.97, y); }
  for (let i = 0; i < 9; i++) solid(-15.9, -3 + i * 1.7, 1.3); for (let i = 0; i < 9; i++) { const [x, z] = mix([-3.4, -11.9], [8.4, -8.6], i / 8); solid(x, z, 1.3); }
  // the way through the first door
  for (const s of SIDES) solid(...from(DOOR, 0, s * 3.6), 1.1);

  /* ---------- the middle ---------- */
  put('hallTaperLotus', ...C, 0.1, 1); solid(...C, 5.0);
  { const [x, z] = C; (c.w.wicks ??= []).push([x, 8.15, z, 1.5]); c.w.halos.push([x, 8.9, z, 9, 0xffc070], [x, 8.6, z, 3.6, 0xffe0a0]); c.lamp(x, 8.8, z + 1.4, 3.2, 0xffc987, 17); c.lamp(x, 3.4, z + 6.8, 1.0, 0xffb765); }
  put('hallTaperCorona', C[0], C[1], 0, 1, 18.95); c.lamp(C[0], 15, C[1], 1.3, 0xffb765, 12);

  /* ---------- the balustrades ---------- */
  { const y1 = facing(RA, RB), y0 = facing(RL, RA); fence(RL, RA, 0, 0.45); post(RA, y1 * 0.5 + y0 * 0.5); post(RB, y1 - 0.12); const q = (t) => mix(RA, RB, t); rails(q(0.1), q(0.585)); solid(...q(0.2), 0.45); solid(...q(0.35), 0.45); solid(...q(0.5), 0.45); solid(...q(0.68), 0.5); solid(...q(0.85), 0.45); rails(q(0.83), q(0.9), 0, 'hallRail', K, 1); c.slack([...q(0.59)].toSpliced(1, 0, 1.24), [...q(0.835)].toSpliced(1, 0, 1.24), 0.42, 0.09); }
  post(RC, 0.5); post(RD, 0.35); post(RE, 0.75); for (const p of [RF, RG]) post(p, 0.98, 0, 1.3); fence(RC, RM, 0, 0.3); fence(RM, RD, 0, 0.3); fence(RD, RE); fence(RE, RF); fence(RF, RG);
  { const m = mix(P2, P3, 0.5), l = far(P2, P3), t = [(P3[0] - P2[0]) / l, (P3[1] - P2[1]) / l], n = [t[1], -t[0]], q = (u, d) => [m[0] + t[0] * u + n[0] * d, m[1] + t[1] * u + n[1] * d]; for (const [a, b] of [[-6.3, -3.4], [-2.2, 2.2], [3.4, 6.3]]) rails(q(a, 5), q(b, 5)); for (let u = -6; u <= 6; u += 1.5) solid(...q(u, 4.4), 0.8); for (const s of SIDES) for (const d of [1.5, 3]) solid(...q(s * 6.6, d), 0.9); }
  { const a = [19.6, -16.4], b = [23.8, -17]; fence(a, b); post(b, 0.2, 0, 1.25); for (const [x, z] of [[24.6, -14.8], [25.2, -12.7], [26.4, -10.6], [27.5, -8.4]]) solid(x, z, 0.7); }
  for (const [x, z] of [[4.2, 19.9], [5.8, 18.8], [7.2, 17.8], [8.4, 16.9]]) solid(x, z, 0.8); for (let i = 0; i < 6; i++) solid(11 + i * 1.4, -10.8, 0.9); solid(17.3, -10.6, 1.4);

  /* ---------- iron: braziers, bowls and chains ---------- */
  const embers = (x, z, y, k, big = 0.62) => { const F = c.w.flames.at(-1), [, fy, , fs] = F; F[3] = fs * big; for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4; c.w.flames.push([x + sin(a) * 0.32 * k, fy - 0.02, z + cos(a) * 0.32 * k, fs * R(0.26, 0.38)]); } (c.lit ??= new Kit()).add(cyl(0.6 * k, 0.5 * k, 0.05 * k, 14), [0x8a3410, 0xe07a24], { p: [x, y + 0.8 * k, z] }); glow(x, y + 1.3 * k, z + 0.9 * k, 0.7); };
  for (const [u, v, w] of [[577, 1002, 132], [815, 850, 82], [1525, 815, 76]]) { const [x, z] = px(u, v), k = (w * at.metre(x, z)) / 1.73; put('hallFire', x, z, R(TAU), k); solid(x, z, 0.8 * k); embers(x, z, 0, k); c.lamp(x, 2.6, z + 0.4, 1.0, 0xff9a4a, 8); c.smoke(x, 3, z, 1.6, 0x6f665e); }
  // each hangs from an arm on a pier: the pixel of its arm's root, of its tip, and the row of the bowl's foot; and how far off that is
  for (const [u0, u1, v, foot, off, w] of [[440, 535, 498, 706, 22.9, 88], [762, 800, 520, 655, 36.2, 57], [1172, 1184, 520, 632, 43.4, 42], [1562, 1534, 520, 636, 39.6, 46]]) {
    const [x, z] = at.away(u1, off), [X, Z] = at.away(u0, off + 0.3), y = at.height(x, z, v), k = (w * at.metre(x, z)) / 1.35, y1 = at.height(x, z, foot) + 2.1 * k, l = hypot(X - x, Z - z), yaw = atan2(-(Z - z), X - x), bar = (w1, h, d, a, Y, r = 0) => c.iron.add(box(w1, h, d), [0x2a211a, 0x5e4a36], { p: [x + (X - x) * a, y + Y, z + (Z - z) * a], r: [0, yaw, r] });
    put('lampBowl', x, z, 0.4, k, y1); bar(l + 0.2, 0.1, 0.1, 0.46, 0.08); bar(0.12, 1.7, 0.16, 1, -0.55); bar(hypot(l * 0.7, 1.1), 0.08, 0.08, 0.66, -0.45, atan2(-1.1, l * 0.7) * 1); if (y - y1 > 0.1) c.slack([x, y + 0.05, z], [x, y1, z], 0.01, 0.05); glow(x, y1 - 1.6 * k, z + 0.5, 0.8); c.lamp(x, y1 - 1.2 * k, z + 0.5, 0.7, 0xff9a4a, 6);
  }
  const A = (u, v, off) => { const [x, z] = at.away(u, off); return [x, at.height(x, z, v), z]; };
  for (const [a, b, low] of [[A(430, 290, 22.8), A(700, 365, 34.6), 418], [A(770, 380, 36.4), A(1130, 405, 44), 470], [A(1215, 400, 43.2), A(1525, 395, 39.8), 458]]) { const m = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2], y = at.height(m[0], m[2], low); c.slack(a, b, (a[1] + b[1]) / 2 - y, 0.17); }
  c.slack(A(1940, 575, 49), A(2010, 692, 85), 5, 0.22); c.slack(A(2225, 880, 38), A(2342, 978, 40), 1.4, 0.16); c.slack(A(2222, 940, 38), A(2290, 1012, 39.6), 0.9, 0.16);

  /* ---------- candles, by the pixel ---------- */
  // [column, row of its top, row of its foot, how wide], on a floor of height y or `off` metres from the eye
  const row = (L, y, off, wide = 1) => { for (const [u, top, foot, w, o] of L) { const [x, z] = off ? at.away(u, o ?? off) : px(u, foot, y), m = at.metre(x, z); candle(x, z, off ? at.height(x, z, foot) : y, (foot - top) * m, (w * m * wide) / 2); if (!off && y === 0 && w > 13) solid(x, z, 0.35); } };
  row([[403, 1000, 1056, 18], [441, 1015, 1052, 14], [469, 1024, 1042, 12], [497, 1016, 1036, 12], [424, 1040, 1056, 10], [506, 950, 968, 10], [517, 955, 974, 10], [528, 962, 974, 9], [592, 852, 888, 14], [616, 874, 893, 13], [648, 888, 902, 10], [722, 832, 864, 13], [736, 852, 864, 8], [748, 854, 864, 8], [768, 853, 862, 7], [850, 818, 834, 10], [866, 822, 834, 9], [880, 826, 834, 8],
    [1142, 782, 795, 7], [1150, 778, 796, 7], [1162, 782, 797, 7], [1383, 782, 796, 7], [1396, 780, 796, 7], [1408, 783, 797, 7], [1460, 785, 798, 7], [1475, 784, 799, 7], [1493, 788, 800, 7], [1586, 802, 818, 8], [1598, 805, 818, 7], [1612, 806, 818, 7], [1634, 802, 817, 8], [1648, 800, 815, 7], [1662, 786, 812, 9], [1674, 788, 810, 9], [1688, 800, 810, 7],
    [1848, 884, 900, 10], [1862, 882, 906, 12], [1880, 884, 908, 11], [1906, 910, 930, 11], [1916, 934, 962, 12], [1932, 930, 966, 13], [1920, 952, 978, 12], [1952, 966, 994, 14], [1942, 958, 984, 11], [1906, 1088, 1118, 16], [1940, 1064, 1114, 18], [1964, 1056, 1096, 13], [1980, 1078, 1140, 22], [1950, 1118, 1148, 18],
    [940, 1205, 1246, 22], [980, 1208, 1250, 16], [1390, 1236, 1282, 22], [1544, 1208, 1286, 22], [1576, 1220, 1262, 20], [1572, 1252, 1312, 24], [1626, 1246, 1290, 24], [1602, 1290, 1312, 16], [1320, 1246, 1318, 24]], 0.02);
  row([[1092, 756, 842, 18], [1069, 804, 880, 20], [1120, 802, 844, 13], [1182, 786, 833, 14], [1423, 762, 841, 18], [1474, 802, 863, 19], [1394, 806, 830, 11], [1118, 866, 902, 12], [1132, 880, 908, 13], [1150, 878, 906, 11], [1187, 872, 924, 24], [1216, 896, 922, 13], [1230, 902, 922, 11], [1246, 906, 922, 9], [1168, 896, 918, 11], [1438, 872, 890, 11], [1452, 868, 892, 12], [1466, 876, 890, 10], [1478, 866, 892, 12], [1490, 846, 890, 14], [1500, 842, 884, 11], [1480, 852, 876, 10], [1210, 818, 829, 8], [1362, 812, 829, 8]], 0.87);
  // on the string over the niches, on the sill of the light, before the saints and on the rails
  row([[592, 274, 298, 11, 29.8], [612, 280, 301, 10, 30.4], [628, 300, 316, 9, 31], [238, 70, 98, 20, 14.4], [262, 100, 116, 16, 14.8], [1268, 360, 377, 9], [1290, 362, 377, 8], [1308, 366, 377, 7], [1444, 356, 376, 9], [1470, 345, 376, 9], [1488, 350, 376, 9]], 0, 44.4);
  row([[1428, 712, 727, 8], [1440, 716, 727, 7], [1452, 712, 727, 8], [1465, 709, 727, 8], [1478, 714, 727, 7], [1664, 690, 712, 8, 42.6], [1676, 698, 712, 8, 42.6], [1686, 692, 712, 8, 42.6], [650, 752, 779, 11, 29.4], [663, 746, 777, 12, 29.6], [676, 750, 775, 11, 29.8], [688, 758, 774, 8, 30], [500, 798, 830, 12, 23.4], [520, 786, 828, 14, 23.6], [508, 808, 832, 10, 23.2], [486, 812, 834, 9, 23.2]], 0, 42.4);
  { const on = (a, b, u) => { const [x0, z0] = at.away(u, 0), [x1, z1] = at.away(u, 60), d = [x1 - x0, z1 - z0], e = [b[0] - a[0], b[1] - a[1]], t = ((a[0] - x0) * e[1] - (a[1] - z0) * e[0]) / (d[0] * e[1] - d[1] * e[0]); return [x0 + d[0] * t, z0 + d[1] * t]; };
    for (const [a, b, L] of [[RL, RA, [[361, 1262, 1306, 27], [409, 1252, 1296, 29], [460, 1252, 1278, 22]]], [RA, RB, [[1038, 1126, 1166, 26], [1060, 1148, 1168, 14], [1089, 1146, 1172, 21]]], [RF, RG, [[2096, 772, 790, 10], [2118, 768, 788, 10], [2150, 764, 780, 10]]], [[19.6, -16.4], [23.8, -17], [[1808, 730, 742, 7], [1818, 726, 742, 8], [1830, 732, 742, 7]]]]) for (const [u, top, foot, w] of L) { const [x, z] = on(a, b, u), m = at.metre(x, z); candle(x, z, TOP, (foot - top) * m, (w * m) / 2); } }
  row([[372, 1320, 1420, 30, 12.4], [436, 1322, 1390, 24, 12.8], [462, 1326, 1376, 20, 13]], 0, 12.6);
  row([[1806, 762, 776, 8], [1818, 768, 780, 8], [1830, 766, 778, 8]], 0.02);
  // stumps in the dark of the passage
  for (const [u, top, foot, w] of [[236, 1010, 1075, 16], [250, 1000, 1078, 18], [264, 1012, 1080, 16], [276, 1030, 1080, 13]]) { const [x, z] = px(u, foot), m = at.metre(x, z); candle(x, z, 0, (foot - top) * m, (w * m) / 2, false); }
  for (const [u, v, k] of [[450, 1060, 1.3], [500, 1040, 1], [560, 990, 0.8], [600, 900, 0.8], [650, 905, 1], [740, 870, 1.1], [866, 836, 1], [1150, 800, 0.9], [1400, 800, 0.9], [1475, 802, 0.9], [1610, 822, 1.2], [1665, 818, 1.2], [1860, 912, 1.2], [1930, 980, 1.2], [1940, 1125, 1.2], [1960, 1140, 1], [960, 1250, 0.8], [1590, 1300, 0.9], [1330, 1300, 0.7], [1820, 780, 1]]) { const [x, z] = px(u, v); c.pool(x, z, k * 0.72); }

  /* ---------- the painted floor, and what has run over it ---------- */
  { const own = (m) => { c.add(m); m.receiveShadow = true; c.w.g.addEventListener('removed', () => { m.material.map.dispose(); m.material.normalMap?.dispose(); m.material.dispose(); }); return m; }, r = own(new T.Mesh(new T.CircleGeometry(13.25, 110).rotateX(-PI / 2), rings())); r.name = 'rings'; r.position.set(C[0], 0.022, C[1]); r.renderOrder = -1; const d = own(new T.Mesh(new T.CircleGeometry(4.0, 64).rotateX(-PI / 2), table())); d.name = 'rings'; d.position.set(C[0], 0.862, C[1]); const s = own(runoff(px)); s.name = 'rings'; const k = own(kerb(px)); k.name = 'rings'; }
  pools(c);

  /* ---------- the night: what stands far off ---------- */
  heaven(c, at);
  c.afar('hallKeep', 2352, 628, 175, { k: 0.74, yaw: 0.25 }); c.afar('hallKeep', 930, 640, 330, { k: 0.56, yaw: 1.1 });
  for (let i = 0; i < 3; i++) c.afar('hallSnuffUp', 2112 + i * 44, 708, 165, { k: 1.05, yaw: 0.1 });
  c.afar('hallTaperSpire', 1909, 690, 50.2, { top: 360, yaw: 0.35 }); for (const [u, v, off, k, yaw] of []) c.afar('hallTaperSpire', u, v, off, { k, yaw });
  { const spire = (u, tip, eaves, off, yaw) => { const [x, z] = at.away(u, off), t = at.height(x, z, tip), e = at.height(x, z, eaves), k = (t - e) / 7.1; put('hallTaperSpire', x, z, yaw, k, t - 26.5 * k); return k; }; c.w.night.records; spire(2031, 583, 672, 86, 0.3); spire(2383, 822, 985, 39.8, 0.3); }
  for (const [u, v, w, off, tilt] of [[2487, 716, 34, 150, 0.3], [2462, 742, 14, 150, 0.8], [2508, 752, 10, 150, 0.1]]) { const [x, z] = at.away(u, off); boulder(c, x, at.height(x, z, v), z, (w * off) / 1210 / 2, tilt); }
  for (const [u, v, w, h, a, seed, off, k] of [[2330, 730, 640, 190, 1.0, 0.1, 160, 1.1], [2140, 800, 620, 260, 0.9, 0.4, 120, 1.0], [2440, 1000, 520, 420, 1.0, 0.7, 70, 1.1], [2320, 1330, 640, 420, 1.2, 0.2, 36, 0.9], [2160, 1400, 420, 300, 1.1, 0.9, 30, 0.7], [900, 700, 420, 200, 0.9, 0.5, 90, 1.0], [2470, 350, 460, 150, 0.6, 0.55, 168, 0.9], [2060, 560, 300, 160, 0.5, 0.35, 168, 0.8]]) cloud(c, at, u, v, w, h, a, seed, off, k);
  for (const [u, v, off, k] of [[1100, 690, 33, 1.5], [1180, 700, 34, 1.4], [1385, 640, 34, 1.4], [1360, 560, 34, 1.6], [1370, 350, 40, 1.4], [600, 840, 24, 1.2], [820, 730, 33, 1.4], [1540, 720, 38, 1.3], [1850, 260, 60, 4], [1780, 300, 56, 3]]) { const [x, z] = at.away(u, off); c.smoke(x, at.height(x, z, v), z, k, 0x9a8f84); }

  /* ---------- light on the stone, where the painting has it ---------- */
  for (let x = -13; x <= 13; x += 2.2) for (let z = -10; z <= 18; z += 2.2) { const r = hypot(x - C[0], z - C[1]); if (r > 6.6 && r < 14) glow(x, 1.3, z, 0.34 + 0.4 * clamp((8 - z) / 14)); }
  for (const [u, v, off, k] of [[440, 850, 21.6, 1.1], [440, 700, 21.8, 0.8], [470, 700, 23, 0.7], [620, 620, 30, 0.8], [620, 760, 28.6, 0.7], [745, 700, 34, 1.1], [745, 560, 34, 0.6], [1160, 650, 42, 1], [1160, 500, 42, 0.6], [1290, 640, 43, 0.9], [1457, 620, 42, 1], [1560, 700, 38, 1.1], [1560, 560, 38, 0.8], [1680, 660, 42, 1], [380, 900, 19, 0.6], [330, 700, 18.6, 0.5], [1290, 330, 41, 0.8], [1460, 330, 41, 0.8], [600, 300, 28, 0.7], [470, 330, 22.4, 0.5], [750, 340, 33, 0.5], [1010, 260, 40, 0.5], [860, 480, 41, 0.4], [250, 220, 13.4, 0.3], [1700, 300, 40, 0.3]]) glow(...A(u, v, off), k);

  rooms(c, { rails, glow, block, candle, from, mix });
  mesh(); if (c.lit) { const m = new T.MeshBasicMaterial({ vertexColors: true }), o = new T.Mesh(c.lit.build(), m); o.name = 'wax'; c.w.g.add(o); c.w.g.addEventListener('removed', () => m.dispose()); }
}

// What the stage has besides the painted hall
function rooms(c, { rails, glow, block, candle }) {
  const { R, put, solid, P } = c, [porch, , choir, loft, walk] = P, N1 = WEST - PI / 2; // facing south, away from the back wall
  // the older choir. Its lotus is the first one: the candle in it went out, and nobody carried the flame back
  put('hallTaperLotus', ...CHOIR, 0.4, 0.86); solid(...CHOIR, 5.4); c.smoke(CHOIR[0], 7.6, CHOIR[1], 1.6, 0x8d8074);
  put('hallTaperBay', ...from(CHOIR, 0, 10.4), N1, 1, 0, 0.94); for (const s of SIDES) { const p = from(CHOIR, s * 8.6, 9.6); put('hallTaperPier', ...p, N1 + s * 0.785, 1); solid(...p, 1.8); }
  put('hallTaperDoor', ...from(CHOIR, 9.8, 0), WEST, 1); put('hallTaperDoor', ...from(CHOIR, -9.6, 0), WEST, 1);
  for (const w of [9.8, -9.6]) for (const s of SIDES) { solid(...from(CHOIR, w, s * 3.8), 1.2); if (s < 0) { const p = from(CHOIR, w, -6.9); put('hallStub', ...p, WEST + (w < 0 ? 0 : PI), 1.1); solid(...p, 1); } else { const p = from(CHOIR, w, 6.4); put('hallSpanRuin' && 'hallStub', ...p, WEST + (w < 0 ? 0 : PI), 1.2); solid(...p, 1); } }
  for (const s of SIDES) { const p = from(CHOIR, s * 2.95, 11.3), k = 0.72; put('hallSnuffSaint', ...p, N1, k, 2.6); } for (let i = 0; i < 9; i++) solid(...from(CHOIR, -7 + i * 1.75, 9.3), 1.2);
  for (const [w, n, a] of [[6.4, 5.4, 0.3], [-6.6, 5.2, 2], [6.9, -5.6, 1], [-6.8, -6, 2.6], [3.4, -7.2, 0.8], [7.2, 3.2, 1.7]]) { put('lampRemains', ...from(CHOIR, w, n), a, 1.15); c.pool(...from(CHOIR, w - 0.4, n - 0.5), 0.9); }
  for (const [w, n, h, r] of [[-6.4, 6.3, 0.9, 0.18], [-5.8, 6.7, 0.5, 0.15], [-6.9, 5.6, 0.35, 0.14], [6.6, 6.4, 0.7, 0.17], [6.0, 6.7, 0.4, 0.14], [-2.9, 6.9, 0.5, 0.15], [2.9, 6.9, 0.6, 0.15], [-7.4, -6.6, 0.8, 0.18], [-6.9, -7.1, 0.45, 0.14], [7.4, -6.6, 0.6, 0.16]]) candle(...((p) => [p[0], p[1]])(from(CHOIR, w, n)), 0, h, r);
  for (const [w, n] of [[-6.4, 6.2], [6.4, 6.4], [-7.2, -6.6]]) c.pool(...from(CHOIR, w, n), 1.1); { const p = from(CHOIR, -6.8, 1.2); void p; }
  for (const s of SIDES) { const p = from(CHOIR, s * 6.9, -7.0 + (s > 0 ? 1.8 : 0)); if (s > 0) c.fire(...p, 1.15); c.lamp(...((q) => [q[0], 3, q[1]])(from(CHOIR, s * 6, 5.5)), 1.4, 0xffb765, 10); }
  for (let w = -8; w <= 8; w += 2.6) for (let n = -8; n <= 8; n += 2.6) if (hypot(w, n) > 5.4) glow(...((p) => [p[0], 1.3, p[1]])(from(CHOIR, w, n)), 0.42); for (const [w, n, y, k] of [[-3, 9.2, 4, 0.9], [3, 9.2, 4, 0.9], [-7, 8, 3, 0.8], [7, 8, 3, 0.8], [0, 9, 3, 0.6], [-3, 9.4, 14, 0.5], [3, 9.4, 14, 0.5]]) glow(...((p) => [p[0], y, p[1]])(from(CHOIR, w, n)), k);
  // the passage between them
  for (const w of [2.5, 5]) glow(...((p) => [p[0], 1.6, p[1]])(from(DOOR, w, 0)), 0.3);

  // the loft, where the tapers were dipped: the copper in the middle, racks along the back
  c.base = loft.y; const L = (w, n) => from(LOFT, w, n); c.cauldron(...L(0.5, 0.6), 1.25);
  { const a = L(-6.4, 8.6), b = L(6.4, 8.6), n = 2; for (let i = 0; i < n; i++) { const p = L(-3.6 + i * 7.2, 9.2); put('hallTaperDoor', ...p, N1, 0.72); for (const s of SIDES) solid(...from(p, s * 2.7, 0), 0.9); solid(...p, 1.4); block(...((q) => [q[0], 3.2, q[1]])(from(p, 0, 0.9)), 4.2, 6.4, 0.6, 0.5, N1); } void a; void b; }
  for (const [w, n, kind, a, k, r] of [[-3.8, 7.0, 'hallRack', 0, 1.5, 1.5], [3.6, 7.0, 'hallRack', 0, 1.5, 1.5], [-6.4, 3.6, 'hallDip', 1.57, 1.45, 1.4], [6.2, 3.4, 'hallDip', 1.57, 1.45, 1.4], [5.9, -3.6, 'hallTable', -1.2, 1.25, 1.5], [-5.6, -5.6, 'hallTub', 0.4, 1.05, 1.3], [0, 7.2, 'hallMould', 0, 1.15, 1.5]]) { const p = L(w, n); put(kind, ...p, N1 + a, k); solid(...p, r); }
  for (const [w, n, a] of [[6.6, 0.2, 0], [7.2, 0.9, 1], [-7.0, -3.2, 2], [4.4, -6.4, 1]]) { const p = L(w, n); put('hallBarrel', ...p, a, 1.15); solid(...p, 0.6); } for (const [w, n, q] of [[-4.6, 5, 2], [4.2, 5, 2], [-6.6, -1.4, 2], [2.4, -6.6, 2]]) c.crowd(...L(w, n), q, 0.95); c.corona(...L(0.5, 0.6), 8.6, 1.5, 9);
  for (let w = -7; w <= 7; w += 2.6) for (let n = -7; n <= 7; n += 2.6) if (hypot(w, n) > 3) glow(...((p) => [p[0], loft.y + 1.3, p[1]])(L(w, n)), 0.45); for (const [w, y] of [[-3.6, 2.6], [3.6, 2.6], [0, 5]]) glow(...((p) => [p[0], loft.y + y, p[1]])(L(w, 7.8)), 0.9);
  c.base = 0;

  // the broken walk: what the pilgrims left before the little light, and where the way ends
  const B = (u, v) => [u, v]; for (const [x, z, k, a] of [[19.4, -13.6, 0.5, 0.4], [26, -12.6, 0.5, 2]]) { put('hallBlocks', x, z, a, k); solid(x, z, 0.7); } void B; void walk;
  for (const [x, z, a] of [[22.6, -14.6, 0.4], [18.6, -5.4, 2.2]]) put('lampRemains', x, z, a, 1); for (const [x, z] of [[17, -6], [20, -9], [22, -13], [24, -8], [19, -3], [16.4, -1], [21, -5]]) glow(x, 1.3, z, 0.4);

  // the porch: two bowls of fire and the first of the saints
  { const p = (w, n) => from([porch.x, porch.z], w, n); for (const s of SIDES) c.fire(...p(s * 4.9, 3.2), 1.05); put('hallAltar', ...p(4.2, -2.2), WEST, 0.95); solid(...p(4.2, -2.2), 1.5); put('lampRemains', ...p(-4.2, -2), 1, 1.1); c.crowd(...p(-4.4, -2.8), 3, 0.9); glow(...((q) => [q[0], 1.4, q[1]])(p(0, 0)), 0.5); }
  void R; void rails;
}

/* ---------- the floor of the hall ---------- */
// Broken flags laid in rounds between three kerbs, one of them carved, and four seals across the outer round
function rings() {
  const R = rng(9709), S = 2048, c = paint(S), M = 13.25; c.translate(S / 2, S / 2); c.scale(S / 2 / M, S / 2 / M); c.fillStyle = '#241d18'; c.beginPath(); c.arc(0, 0, M - 0.05, 0, TAU); c.fill();
  const F = stones(c, R), { course, line } = F, kerb = (r0, r1, n) => { course(r0, r1, n, 0.95, 1.14, 0.02, 0.02); for (const r of [r0, r1]) { line(r, 0.05, 'rgba(16,11,8,.75)'); line(r + (r === r0 ? 0.08 : -0.08), 0.035, 'rgba(200,180,148,.28)'); } };
  course(6.2, 7.5, 22); course(7.5, 8.35, 26); carved(c, 8.4, 8.95, 96); kerb(9.0, 9.6, 34); course(9.65, 11.1, 34); course(11.1, 12.45, 38); kerb(12.5, 13.15, 46);
  for (const [x, z, r] of [[-8.45, 12.2, 2.2], [5.8, 14.2, 2.2], [10.0, -1.2, 2.1], [-8.1, -5.4, 2.1]]) { c.save(); c.translate(x - C[0], z - C[1]); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = 'rgb(104,93,81)'; c.fill(); line(r, 0.09, 'rgba(14,10,8,.9)'); line(r - 0.08, 0.05, 'rgba(196,174,140,.3)'); carved(c, r * 0.72, r * 0.92, 40, 0.8); for (const [q, w] of [[0.7, 0.05], [0.56, 0.06], [0.5, 0.04], [0.36, 0.05], [0.18, 0.05]]) { line(r * q, w, 'rgba(16,11,8,.8)'); line(r * q - 0.05, 0.03, 'rgba(200,180,148,.24)'); } for (let i = 0; i < 16; i++) { c.save(); c.rotate((i / 16) * TAU); c.lineWidth = 0.03; c.strokeStyle = 'rgba(16,11,8,.7)'; c.strokeRect(r * 0.4, -0.07, r * 0.09, 0.14); c.restore(); } c.restore(); }
  wear(c, R, M); const m = lit(stone(c, 2, true), 'hall rings'); m.color.setScalar(0.9); return m;
}
// the top of the steps: two rounds of flags about a carved plate
function table() {
  const R = rng(311), S = 1024, c = paint(S), M = 4.05; c.translate(S / 2, S / 2); c.scale(S / 2 / M, S / 2 / M); c.fillStyle = '#241d18'; c.fillRect(-M, -M, 2 * M, 2 * M); const { course, line } = stones(c, R); course(2.35, 4.0, 15); c.beginPath(); c.arc(0, 0, 2.3, 0, TAU); c.fillStyle = 'rgb(104,93,80)'; c.fill(); carved(c, 1.72, 2.1, 44, 0.9); for (const r of [2.28, 2.14, 1.68]) { line(r, 0.05, 'rgba(14,10,8,.85)'); line(r - 0.05, 0.03, 'rgba(200,180,148,.3)'); } wear(c, R, M); const m = lit(stone(c, 2, true), 'hall rings'); m.color.setScalar(0.9); return m;
}
const stones = (c, R) => {
  const tone = (k) => { const v = R(-5, 5); return `rgb(${(120 * k + v) | 0},${(108 * k + v) | 0},${(95 * k + v * 0.8) | 0})`; }, line = (r, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); };
  const course = (r0, r1, n, lo = 0.8, hi = 1.06, gap = 0.022, rough = 0.16) => { let a = R(TAU); const end = a + TAU; while (a < end - 1e-3) { let w = (TAU / n) * R(0.55, 1.5); if (end - a - w < (TAU / n) * 0.5) w = end - a; const b = a + w, p = r0 + gap, q = r1 - gap, m = 5, j = () => R(-rough, rough) * 0.5;
    c.beginPath(); for (let k = 0; k <= m; k++) { const t = a + gap / q + ((w - (2 * gap) / q) * k) / m, r = q + (k % m ? j() * 0.5 : -Math.abs(j())); c.lineTo(cos(t) * r, sin(t) * r); } for (let k = m; k >= 0; k--) { const t = a + gap / p + ((w - (2 * gap) / p) * k) / m, r = p + (k % m ? j() * 0.5 : Math.abs(j())); c.lineTo(cos(t) * r, sin(t) * r); } c.closePath(); c.fillStyle = tone(R(lo, hi)); c.fill(); c.lineWidth = 0.03; c.strokeStyle = `rgba(206,182,148,${R(0.05, 0.2)})`; c.stroke();
    if (R() < 0.36) { let t = a + w * R(0.2, 0.8), r = p; c.lineWidth = 0.028; c.strokeStyle = 'rgba(16,11,9,.85)'; c.beginPath(); c.moveTo(cos(t) * r, sin(t) * r); while (r < q) { r += (q - p) * R(0.15, 0.4); t += R(-0.35, 0.35) / q; c.lineTo(cos(t) * min(r, q), sin(t) * min(r, q)); } c.stroke(); } a = b; } };
  return { course, line };
};
// a band of scrolls: two stems that cross, a bud in every loop
function carved(c, r0, r1, n, k = 1) {
  c.fillStyle = `rgb(${88 * k | 0},${77 * k | 0},${65 * k | 0})`; c.beginPath(); c.arc(0, 0, r1, 0, TAU); c.arc(0, 0, r0, TAU, 0, true); c.fill(); const m = (r0 + r1) / 2, h = (r1 - r0) / 2;
  for (const [col, l, d] of [['rgba(18,12,9,.9)', h * 0.24, 0], ['rgba(196,170,130,.5)', h * 0.1, h * 0.07]]) { c.strokeStyle = col; c.lineWidth = l; for (const s of SIDES) { c.beginPath(); for (let i = 0; i <= n * 8; i++) { const a = (i / n / 8) * TAU, r = m + s * h * 0.72 * sin((i / 8) * PI); c.lineTo(cos(a) * r + d, sin(a) * r + d); } c.stroke(); } for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU; c.beginPath(); c.arc(cos(a) * m + d, sin(a) * m + d, h * 0.24, 0, TAU); c.stroke(); } }
}
function wear(c, R, M) {
  c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 60000; i++) { const a = R(TAU), d = Math.sqrt(R()) * M; c.fillStyle = R() < 0.6 ? `rgba(20,14,10,${R(0.06, 0.3)})` : `rgba(210,190,160,${R(0.03, 0.12)})`; c.fillRect(cos(a) * d, sin(a) * d, R(0.006, 0.024), R(0.006, 0.02)); }
  for (let i = 0; i < 45; i++) { const a = R(TAU), d = Math.sqrt(R()) * M, x = cos(a) * d, y = sin(a) * d, r = R(0.5, 2.2) * min(1, M / 8), g = c.createRadialGradient(x, y, 0, x, y, r), k = R() < 0.7; g.addColorStop(0, k ? `rgba(18,12,9,${R(0.1, 0.3)})` : `rgba(190,160,120,${R(0.04, 0.12)})`); g.addColorStop(1, 'rgba(18,12,9,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); } c.globalCompositeOperation = 'source-over';
}
// the strip of longer stones that crosses the flags at the left
function kerb(px) {
  const S = 512, k = paint(S), Q = rng(31); k.fillStyle = '#241d18'; k.fillRect(0, 0, S, S); for (let i = 0; i < 5; i++) { const v = Q(0.95, 1.12); k.fillStyle = `rgb(${120 * v | 0},${108 * v | 0},${94 * v | 0})`; k.fillRect(8, (i * S) / 5 + 4, S - 16, S / 5 - 8); } for (let i = 0; i < 5000; i++) { k.fillStyle = Q() < 0.6 ? `rgba(20,14,10,${Q(0.06, 0.3)})` : `rgba(210,186,150,${Q(0.03, 0.12)})`; k.fillRect(Q(S), Q(S), Q(1, 5), Q(1, 2)); }
  const V = [[318, 1080], [356, 1078], [292, 1250], [232, 1250]].map(([u, v]) => px(u, v)), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V.flatMap(([x, z]) => [x, 0.028, z]), 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 2, 1, 0, 3, 2]); const m = lit(stone(k, 1.6), 'hall rings'); m.color.setScalar(0.9); return new T.Mesh(g, m);
}

// What has run out over the floor, traced from the painting in its pixels, on one sheet that lies on the flags
const RUNS = [[1078, 1000, 1140, 990, 1285, 1000, 1304, 1022, 1262, 1036, 1222, 1062, 1206, 1088, 1168, 1098, 1152, 1122, 1168, 1142, 1184, 1172, 1178, 1200, 1230, 1230, 1180, 1246, 1090, 1240, 1020, 1236, 1000, 1200, 1040, 1160, 1010, 1144, 950, 1150, 944, 1140, 1004, 1128, 1016, 1100, 1060, 1084, 1096, 1060, 1098, 1034, 1068, 1024],
  [985, 915, 940, 918, 900, 934, 850, 928, 800, 936, 740, 940, 690, 952, 636, 956, 626, 968, 690, 974, 748, 964, 800, 962, 850, 952, 900, 956, 930, 972, 990, 974, 1000, 940], [1586, 922, 1660, 938, 1700, 930, 1730, 948, 1790, 944, 1850, 962, 1900, 964, 1950, 984, 1930, 996, 1880, 984, 1820, 978, 1760, 980, 1720, 968, 1660, 976, 1590, 966],
  [1752, 1046, 1800, 1044, 1832, 1062, 1836, 1080, 1888, 1086, 1920, 1104, 1990, 1130, 1980, 1152, 1900, 1164, 1866, 1148, 1880, 1124, 1846, 1108, 1838, 1092, 1808, 1080, 1800, 1062], [372, 1070, 420, 1046, 470, 1026, 530, 1008, 592, 1020, 560, 1042, 512, 1052, 540, 1066, 470, 1078, 462, 1096, 424, 1106, 420, 1088, 380, 1090], [640, 908, 680, 884, 740, 868, 800, 872, 834, 882, 790, 894, 740, 892, 700, 908, 652, 918],
  [842, 838, 862, 828, 896, 828, 890, 838, 860, 842], [1580, 822, 1640, 814, 1704, 808, 1712, 818, 1660, 826, 1600, 830], [1764, 906, 1830, 898, 1900, 908, 1916, 922, 1850, 920, 1800, 914], [1885, 960, 1930, 964, 1968, 990, 1960, 1000, 1910, 990], [930, 1236, 1000, 1240, 990, 1262, 930, 1262], [1270, 1290, 1330, 1284, 1372, 1296, 1350, 1318, 1280, 1318], [1536, 1290, 1600, 1296, 1650, 1290, 1664, 1306, 1560, 1322], [1786, 776, 1840, 774, 1850, 784, 1796, 786], [1376, 790, 1500, 794, 1504, 804, 1380, 802], [1110, 792, 1176, 792, 1180, 802, 1112, 804]];
function runoff(F) {
  const S = 2048, X0 = -17, Z0 = -13, W = 36, D = 35, c = paint(S), R = rng(515), px = (u, v) => { const [x, z] = F(u, v); return [((x - X0) / W) * S, ((z - Z0) / D) * S]; };
  const blob = (P) => { c.beginPath(); P.forEach(([x, y], i) => { const [u, v] = P[(i + 1) % P.length]; i ? 0 : c.moveTo((x + P.at(-1)[0]) / 2, (y + P.at(-1)[1]) / 2); c.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); }); c.closePath(); };
  const all = RUNS.map((L) => Array.from({ length: L.length / 2 }, (_, i) => px(L[2 * i], L[2 * i + 1]))), big = all.length;
  for (const [u, v, n, w] of [[480, 1070, 9, 60], [700, 960, 6, 60], [1860, 1130, 6, 50], [1800, 970, 6, 60], [740, 885, 6, 50], [1060, 1180, 8, 60], [1650, 822, 5, 50], [960, 1200, 6, 40]]) for (let i = 0; i < n; i++) { const [x, y] = px(u + R(-w, w), v + R(-w, w) * 0.3), r = R(4, 13); all.push(Array.from({ length: 7 }, (_, j) => [x + cos((j / 7) * TAU) * r * R(0.6, 1.3), y + sin((j / 7) * TAU) * r * R(0.6, 1.3) * 1.3])); }
  c.filter = 'blur(3px)'; for (const P of all) { blob(P); c.fillStyle = 'rgba(16,12,9,.5)'; c.save(); c.translate(3, 6); c.fill(); c.restore(); } c.filter = 'none'; for (const P of all) { blob(P); c.fillStyle = 'rgba(178,168,148,.93)'; c.fill(); }
  c.globalCompositeOperation = 'source-atop';
  // streaks along the great stream, thick and thin
  { const L = [[1180, 1006], [1160, 1036], [1140, 1062], [1096, 1088], [1080, 1112], [1096, 1140], [1110, 1172], [1100, 1210], [1110, 1240]]; for (let k = 0; k < 26; k++) { const o = R(-1, 1), light = R() < 0.55; c.strokeStyle = light ? `rgba(238,228,206,${R(0.15, 0.45)})` : `rgba(96,82,62,${R(0.15, 0.4)})`; c.lineWidth = R(1, 5); c.beginPath(); L.forEach(([u, v], i) => { const s = [90, 74, 62, 60, 56, 50, 60, 70, 80][i], [x, y] = px(u + o * s + R(-6, 6), v + R(-3, 3)); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
    for (const [L, w] of [[[[1000, 942], [940, 946], [860, 940], [760, 950], [650, 964]], 14], [[[1590, 944], [1680, 954], [1760, 962], [1850, 972], [1940, 986]], 14]]) for (let k = 0; k < 14; k++) { const o = R(-1, 1); c.strokeStyle = R() < 0.55 ? `rgba(238,228,206,${R(0.15, 0.4)})` : `rgba(96,82,62,${R(0.15, 0.4)})`; c.lineWidth = R(1, 4); c.beginPath(); L.forEach(([u, v], i) => { const [x, y] = px(u, v + o * w * (1 - i * 0.16) + R(-1.5, 1.5)); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); } }
  for (const P of all.slice(0, big)) for (let i = 0; i < 8 + 2 * P.length; i++) { const [x, y] = P[(R() * P.length) | 0], [u, v] = P[(R() * P.length) | 0], t = R(0, 0.5), X = x + (u - x) * t, Y = y + (v - y) * t, r = R(5, 26), g = c.createRadialGradient(X, Y, 0, X, Y, r), q = R() < 0.5 ? '236,226,202' : '104,90,70'; g.addColorStop(0, `rgba(${q},.4)`); g.addColorStop(1, `rgba(${q},0)`); c.fillStyle = g; c.fillRect(X - r, Y - r, 2 * r, 2 * r); }
  c.globalCompositeOperation = 'source-over';
  const m = lit(stone(c, 1.8, true), 'hall rings'); m.roughness = 0.34; m.color.setRGB(1.2, 1.16, 1.08); m.polygonOffset = true; m.polygonOffsetFactor = -2; const o = new T.Mesh(new T.PlaneGeometry(W, D).rotateX(-PI / 2), m); o.position.set(X0 + W / 2, 0.034, Z0 + D / 2); return o;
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

// How light and how warm the stone is painted, place by place, as seen from where the painter stood: 24 by 14 soft patches,
// each a factor from 0 to 2 for red, green and blue, laid over whatever stone, wax and iron the stage puts there
const TONE = '';
function toned(c) {
  const W = 24, H = 14, raw = TONE ? Uint8Array.from(atob(TONE), (q) => q.charCodeAt(0)) : new Uint8Array(W * H * 3).fill(128), px = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) px.set([raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2], 255], i * 4);
  const tex = new T.DataTexture(px, W, H); tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true; const made = new Map(), stone = new Set([propMat('lamps'), paving()]);
  const flags = broken(), plain = dressed(); c.w.g.addEventListener('removed', () => { for (const m of [flags, plain]) { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); } });
  const dim = new Map(), own = (first, k = 1) => { const m = tint(first === paving() ? flags : first); if (k === 1) return m; if (!dim.has(m)) { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.color.multiply(new T.Color(k, k * 1.01, k * 1.02)); dim.set(m, q); } return dim.get(m); }, tint = (base) => { if (!made.has(base)) { const m = base.clone(); m.onBeforeCompile = (s, r) => { base.onBeforeCompile.call(base, s, r); s.uniforms.toneMap2 = { value: tex }; const soft = base === propMat('lamps') ? s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ vec3 q = texture2D(map, vMapUv).rgb, a = texture2D(map, vMapUv, 3.5).rgb; diffuseColor.rgb *= mix(vec3(1.), (a + .02) / (q + .02), .55); }') : s.fragmentShader; s.fragmentShader = 'uniform sampler2D toneMap2;\n' + soft.replace(/#include <opaque_fragment>(?![\s\S]*#include <opaque_fragment>)/, `{ vec3 e = vCandle - vec3(-.05, 7.2, 31.8); float d = max(4., -e.z); outgoingLight *= 2. * texture2D(toneMap2, vec2(1288. + 1210. * e.x / d, 596. - 1210. * e.y / d) / vec2(2576., 1449.)).rgb; }\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => base.customProgramCacheKey() + ' toned'; made.set(base, m); } return made.get(base); };
  c.w.g.addEventListener('childadded', ({ child }) => { const still = /^hall(Taper(Pier|Bay|Door|Vault|Spire|Court)|Snuff|Edge|Stub|Keep)/.test(child.name); child.traverse((o) => { if (still) o.castShadow = false; if (o.isMesh && (stone.has(o.material) || o.name === 'rings')) o.material = own(o.name === 'flags' && o.userData.plain ? plain : o.material, /^hall(Rail|Post)$/.test(child.name) ? 0.66 : 1); }); });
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

// The banks of cloud and the clear sky between them, as they are painted: 48 by 27 soft patches, with a grain of moving cloud in them
const SKY = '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Z3mOZ3iNaHmNanqPbH2Rb4CVc4WaeY2kgZm1kq/Sh52xZnSEkrLVi560mbTTkrLSkrLSeJi4jqzMcpCuaISmco6whqrYhqzeJioyJioyJSkyJiozJyw2KzE8MDdENj5NPUdXRVBiTlpvWGZ+ZXWPdoimkKbKjqbIkrLUpcLojKfJe5Svc4mjboOba36VaXuRaHmPaHmOaHmOanqPbH2RboCVcoSad4uifZSuhKC+lqy+fo6ehpyykqi+or3arMzuoMLmosbscJCycJCwg6TDqMrsocTopMbuKi43KS02KS02KS43KzA7LjRAMzpHOEBPPkhYRlBiTlpuV2V7YnKLb4CcfJCugZe1hZ68iqK+gZm2eI+qcoegboKZa36UaXuRaHmPZ3iNaHmNaXqOanuQbX6TcIKXc4edeI2kfZOqg5aqfo6emKq/tsritMzqj6jDhqDAfqTSkrbilLTckLLcfqDMkrTemrzkMDQ8LDA5KzA5LDE7LTM+MDdCNDtIOUFPP0hYRVBhTFhsVWJ3XmyEZ3iRcIKddYmleY+qe5CreI2nc4ihb4ObbH+WaXySaHmPZ3iNZneMZ3eMZ3iMaXmNanuPbH6Sb4GWc4Wad4mefI6hhZWoprbMhJWnVGJuWWh3Qk5cbpC0ep7IiqrUdJa+dJbAdJa8dpi+LTI6LDE6LDE6LTI8LzQ/MThDNTxJOUFPPkdWRE5fSlZoUV5yWWd8YHCGZ3iQbH6Xb4KbcISdcIOcboGZa36VaXuSZ3mPZneNZXaLZXWKZXWJZXaJZnaKZ3iLaXmNanuPbX2Rb4CTcoKUdYSWd4aYYnKCS1RiQEpQMjZAXGp4oL7imLreUlxtoMLqiKrQgqTKLDA5LDA5LDE6LTI8LzU/MThDNTxIOUBOPUZUQkxcSFJkTlpsVGF1Wmh9X2+FZHSLZ3iPaXqRaXuSaHqRZ3mPZneNZXaLZHWJY3SIY3OHY3OGY3OGY3OGZHSHZXSHZXWIZnaIZ3aIZ3aHZXSEYG5+U2BuSFReRk9ZOkBIYnSBoL7ijq7STlhmhqrQiqzSiqzQKy84Ky85LDA6LTI8LzQ+MTdCNDpGNz9MO0RRQElYRU9fSlVmT1tuVGJ1WWd8XWyBYHCFYnOIY3SJY3SKY3SJY3OIYnKHYXKGYXGFYXCEYXCDYHCCYHCCYG+CYG+BYG+BYG6AX21+XWt7WWZ2Ul5sQ05bKjI+ND5INkBKVmh4eJi6ZH2YSFRiaoisZoaoaoquKi02Ki43Ky84LDE6LjM9MDVAMjlENTxJOUFOPUZUQUtaRlBgSlZnT1ttU2FzV2V5Wml9XWyAXm6CX2+DX2+DX2+DX2+DX2+CX26BXm6BXm2AXm1/XWx+XWt9XGp8W2l6Wmh4WGV1VmJxUV1rSlVjP0lULjY+NjxGQU1YUmRySFZkQExYRFBcYHiaXHaYlLPUKCw0KCw0KS02Ki84LDE6LjM9MTZBMzpFNj5KOkJPPkZUQktaRlBgSlZmTltsUl9xVWN2WGZ5Wmh8W2p9XGt+XGx/XWx/XWx+XGt+XGt9XGp8W2l7W2l6Wmd4WWZ2V2R0VWJxU19uUFtqTFdkR1FeQEpWOEJOMjpGPkpYhJy+lLDSQ1JcRFJipsbmjq7Qrs7uJikyJikxJyozKSw1Ki84LDE6LjQ+MTdBMzpFNj5KOkJOPUZUQUtZRlBfSlVlTlprUV5vVGFzVmR2WGZ5WWd6Wmh7Wml7Wml7Wml7Wmh6WWh5WWd4WGV2V2R0VWJyU19vUVxrTllnS1VjSFJfRk9cQ0xYPkZQOkJORlhmsM7vjqzOSFpqan6QfJ7ChKTGoMDgJigwIiQsJSgwJyoyKCw0Ki43LDE6LjM9MDZAMzlENTxIOUBNPUVTQUtZRVBfSlVlTVlqUF1uU2ByVWJ0VmR2V2V3WGZ4WGZ4WGZ4WGZ3WGV2V2R1VWNzVGFwUl5tT1tqTFdlSVNgRU9bQ0xYRU5bSlNgQkpWQkxYWmx6mrrclLLSboCTkqa6krLSepa4boiqJScuIiQrJCcuJSgvJikxKCszKS42KzA4LTI7LjQ+MTdBMzpFNz9LPUVSQUtZRlFgSlVlTlpqUF1uU2BxVGJzVWN1VmR2V2R2V2R2VmR1VmN0VWJyVGBwUl5tT1tqTVhmSVNgRE1aP0ZSOkBLQkpXXWh3UFpoTlhmXm6AZICghJy6kKa6p8DYqszsmrragp6+KCowJCYuJCcvIiYsIyYsJSgvJysyKCw0KS01Ki83KzA6LDE7MjhDOEBMPkdUQ01bSFJhS1dnTlprUV1uU2BxVGFyVWJ0VWN0VWN0VWJzVWJyU2BwUl5uUFxrTVlnSlViRlBcQUlUNz5IIyUtLjQ+mKi+ipywbH6OmrDGhJy+epKwjqK0iKC+hqDCgp7AdI+wICImICImKCw0HiImICImIyYrJSguJSkwJSkwJSkvJyszICQsKzA5NDtFO0NQQUpYRlBfSlVkTVlpUFxsUl5vU2BxVGFyVWJzVWJzVGFyVGBxU19vUV1sT1tpTFdlSVNgRU9bQElUPENMPEJKSFBarsLYprnMorTIqL7UsMzqpr7ccoaacoqmZX6eZH6eYnqaHyImHiImKCoyGBogICIoIiQrIyYtJCctIiUrHiAkLDA4LDA4KCsyMjdBOUFNQElWRU9dSVRjTFhoT1trUV5uUl9wU2FxVGFyVGFyVGFxU2BwUl5uUFxsTlpoTFdkSFNgRU5aQElTPERMOEFGmqzEoLTKjJ2wfI6gkKK+uNDsqMDajqbChp68YnqaWnSSYHiW';
function heaven(c, at) {
  const W = 48, H = 27, raw = SKY ? Uint8Array.from(atob(SKY), (q) => q.charCodeAt(0)) : new Uint8Array(W * H * 3).fill(60), px = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) px.set([raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2], 255], i * 4);
  const tex = new T.DataTexture(px, W, H), off = 172, k = off / at.f, m = new T.ShaderMaterial({ uniforms: { t: c.w.time, N: NOISE, S: { value: tex } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 u; void main(){ u=vec2(uv.x,1.-uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform float t; uniform sampler2D N; uniform sampler2D S; void main(){ vec2 q=(u*1.5-.25)*vec2(1.8,1.); vec2 w=vec2(t*.0009,0.);
      float a=texture2D(N,q*.8+w).r, b=texture2D(N,q*2.1+a*.3+w*2.).r, d=texture2D(N,q*5.3+b*.25).r, n=a*.45+b*.35+d*.2;
      vec3 s=texture2D(S,u*1.5-.25+(vec2(b,a)-.5)*.035).rgb*.5; s.b=max(s.b,s.r*1.22); s.r=max(s.r,s.b*.38); float l=dot(s,vec3(.3,.5,.2)), lo=smoothstep(.07,.2,l);
      s=2.6*vec3(1.13,.92,.69)*pow(s,vec3(2.2))*(1.+(n-.5)*mix(.7,1.3,lo)); s=mix(vec3(dot(s,vec3(.3,.5,.2))),s,.8); vec2 e=abs(u*2.-1.); float edge=(1.-smoothstep(.72,1.,e.x))*(1.-smoothstep(.72,1.,e.y));
      gl_FragColor=vec4(s,edge*mix(.6,.94,lo));
      #include <colorspace_fragment>
    }` });
  tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true; const p = new T.Mesh(new T.PlaneGeometry(2576 * 1.5 * k, 1449 * 1.5 * k), m), [x, z] = at.away(1288, off); p.position.set(x, at.height(x, z, 724), z); p.renderOrder = 0.4; c.w.g.add(p);
  { const Q = rng(4242), pos = [], col = []; for (let i = 0; i < 420; i++) { const u = Q(2576), v = 520 * Q() ** 1.3, j = (min(H - 1, (v / 1449 * H) | 0) * W + min(W - 1, (u / 2576 * W) | 0)) * 3, l = (raw[j] + raw[j + 1] + raw[j + 2]) / 6, b = (Q() ** 5 * 1.0 + 0.12) * clamp(1.35 - l / 62); if (b < 0.06) continue; const [X, Z] = at.away(u, off - 2); pos.push(X, at.height(X, Z, v), Z); col.push(b, b, b * 1.06); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const sm = new T.PointsMaterial({ size: 0.34, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), S = new T.Points(g, sm); S.renderOrder = 0.45; c.w.g.add(S); c.w.g.addEventListener('removed', () => { g.dispose(); sm.dispose(); }); } c.w.g.addEventListener('removed', () => { m.dispose(); tex.dispose(); });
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
  const { R, w } = c, a = R(TAU), t = (r *= 0.9) * R(0.86, 0.98), kit = (c.lit ??= new Kit()); kit.add(cyl(t, r * 1.04, h, 10), on ? WAX : [0x4e3826, 0x96774f], { p: [x, y + h / 2, z], r: [R(-0.03, 0.03), a, R(-0.03, 0.03)] }); kit.add(cyl(r * 1.06, r * 1.4, h * 0.16, 9), on ? [0x6b5136, 0x9a7c54] : [0x3a2a1c, 0x6e563c], { p: [x, y + h * 0.05, z], r: [0, a, 0] });
  for (let i = 0; i < 3; i++) { const b = a + i * 2.1 + R(0.8), l = h * R(0.25, 0.7); kit.add(cyl(r * 0.16, r * 0.24, l, 5), on ? [0x9c7448, 0xf2cc96] : [0x4e3a26, 0xa48660], { p: [x + sin(b) * r * 0.98, y + h - l / 2, z + cos(b) * r * 0.98] }); }
  kit.add(cyl(0.014, 0.018, 0.12, 4), 0x120d0a, { p: [x, y + h + 0.05, z] }); if (!on) return;
  const k = min(1.5, 0.55 + r * 3.2); (w.wicks ??= []).push([x, y + h + 0.06, z, 0.21 * k]); w.halos.push([x, y + h + 0.2, z, 0.95 * k, 0xffb05a]);
};
