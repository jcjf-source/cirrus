// The Vigil: a long walk between lanterns to the tower of candles, with an arcade over the drop on either hand. Stairs go up under its arches to
// the terraces behind them. Everything stands in the frame of the walk, which runs a little to the right of north: a metres to the right of its
// middle, n metres along it from the middle of the ring.
import { H, SIDES, ASH, PALE } from '../hall_mason.js';
import { T, TAU } from '../gfx.js';
import { NOISE } from '../fxkit.js';
import { rng } from '../gfx.js';
import { paint, stone } from '../terrace_parts.js';
import { lit } from '../hall_floor.js';

const { sin, cos, abs, PI, round, max, hypot } = Math;
const TH = (9.5 * PI) / 180, C = cos(TH), S = sin(TH), UP = 2.6667;
const W = (a, n) => [a * C + n * S, a * S - n * C], back = (x, z) => [x * C + z * S, x * S - z * C];
const EAST = H - TH, WEST = -H - TH, SOUTH = -TH, NORTH = PI - TH; // what a model's front looks at
const xz = (a, n) => { const [x, z] = W(a, n); return { x, z }; };
const FRONT = [-13.4, 14.2], PIERS = [[-7.2, 6.75, 21.7, 36.9, 51.9], [4.5, 21.9, 37.5, 53]]; // the arcades, left and right
const STAIR = [[-5.85, 0.25], [-5.75, 30.4], [5.65, 29.9]]; // the feet of the three flights at the side

export function plan(o) {
  const t = { turn: -9.5 }, rect = (name, a, n, w, d, cut, more) => o.rect(name, ...W(a, n), w, d, cut, { ...t, ...more });
  rect('The first lamp', 0, -33, 14, 13, 3);
  const walk = o.poly('The lantern walk', 0, 0, [[-9.5, 14], [80.5, 5.55], [170.5, 60.5], [-99.96, 5.83], [-95.3, 6.02]], { boss: true, enter: W(0, -3.4) });
  const west = rect('The weeping saint', -18.4, -4, 12.4, 20.4, 1.2), names = o.poly('The unspoken names', ...W(-18.4, 26.2), [[-9.5, 9.3], [80.5, 6], [170.5, 9.1], [-99.5, 6.2], [-60.8, 4.03]]), east = rect('The wax chapel', 18.9, 28.2, 13.4, 22, 0);
  const foot = rect('The thousand flames', 0, 74.4, 27, 16.8, 3);
  for (const [i, room] of [west, names, east].entries()) {
    const [a, n] = STAIR[i]; o.stairs(walk, room, 2.5, 2, { from: xz(0, n), to: xz(a < 0 ? -18 : 18, n) });
    // these are longer than the common stairs, and climb all the way from one floor to the other
    const b = o.B.at(-1); Object.defineProperty(b, 'parts', { get: () => [[b.s0, b.s1, 0, UP]], set() {} });
  }
  o.stairs(walk, foot, 2.5, 2, { from: xz(0, 40), to: xz(0, 74) });
  o.path(0, walk, 3.2);
  o.start = walk;
  o.view = { room: walk, pitch: 0.3, radius: 22, shot: { yh: 603, f: 1625, h: 7.6, at: [1265, 1186], yaw: -19 } };
}

export function build(c) {
  const panes = [], { R, at, w } = c, P = Object.fromEntries(['first', 'walk', 'west', 'names', 'east', 'foot'].map((k, i) => [k, c.P[i]]));
  const put = (kind, a, n, yaw = SOUTH, k = 1, y = 0, wide = k) => c.put(kind, ...W(a, n), yaw, k, y, wide), solid = (a, n, r, h) => c.solid(...W(a, n), r, h);
  const p3 = (a, n, y) => { const [x, z] = W(a, n); return [x, y, z]; };
  // where the sight through a column of pixels meets a plane along the walk (a) or across it (n)
  const hit = (u, k, v) => { const A = back(...at.away(u, 0)), B = back(...at.away(u, 100)), f = (v - A[k]) / (B[k] - A[k]); return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]; };
  const tall = (a, n, v) => at.height(...W(a, n), v), off = (a, n) => at.depth(...W(a, n));

  /* ---- the floors and what goes round them ---- */
  const place = w.night.place, add = c.kit.add, aside = (x, z) => { const [a, n] = back(x, z); return abs(a) > 5 && n < 45; };
  w.night.place = function (kind, x, z, ...more) { if (kind === 'hallSteps' && aside(x, z)) return; return place.call(this, kind, x, z, ...more); };
  c.kit.add = function (g, col, q) { { const [a, n] = back(q.p[0], q.p[2]); if (col?.[0] === 0x0b0d11 && a > 12 && a < 27 && n > 14 && n < 20) return; } if (col?.[0] === 0x1c1a19 || (col?.[0] === 0x12100f && aside(q.p[0], q.p[2]))) return; return add.call(this, g, col, q); };
  const verge = (x, z, Y, L, deep = 0.5) => { // Y: what it looks at
    const o = (v) => [x + sin(Y) * v, z + cos(Y) * v], bar = (v, y, h, d, col, more) => { const [X, Z] = o(v - d / 2), all = L + more, m = max(1, round(all / 1.25)), l = all / m; for (let i = 0; i < m; i++) { const u = (i + 0.5) * l - all / 2; c.block(X + cos(Y) * u, y + R(-0.012, 0.012), Z - sin(Y) * u, l - 0.03, h, d + R(-0.03, 0.03), col.map((q) => { const k = 0.78 + 0.06 * sin(i * 2.4 + y * 9); return ((q >> 16) * k << 16) | (((q >> 8) & 255) * k << 8) | ((q & 255) * k); }), Y, 'plain'); } };
    bar(0.42, -0.13, 0.24, 1.2, [0x8a7a68, 0xe0d0b8], 0.8); bar(0.24, -0.5, 0.58, 1.0, [0x6a5e50, 0xb8a894], 0.44); bar(0.36, -0.88, 0.2, 1.1, [0x7a6c5c, 0xccbca6], 0.68);
    if (deep > 2.5) return; const m = max(1, round(L / 8)); for (let i = 0; i < m; i++) { const u = ((i + 0.5) / m - 0.5) * L, k = Math.min(1, (L / m + 0.6) / 10.6) * (deep > 1 ? 0.74 : 1), [X, Z] = o(-deep - 0.9 * k); c.put('hallVigilCliff', X + cos(Y) * u, Z - sin(Y) * u, Y, max(0.42, k * 0.85), -0.95, k); }
  }, fascia = (e) => { const [x, z] = e.at(0, 0); verge(x, z, e.yaw + PI, e.L); };
  c.ground((e, q, way) => {
    const [a, n] = back(e.x, e.z);
    if (e.bridge) return c.rail(e, { wax: 0.5 });
    if (q === P.walk) { if (n < -12.5) c.rail(e, { wax: 0.4 }); else if (n > 59) { c.skirt(e); for (const s of SIDES) rails(s * 5.4, 60.2, s * 3.2, 60.2, 1); } return; }
    if (q === P.foot) return way === 'south' ? c.skirt(e) : c.rail(e, { wax: 0.7, heaps: 0.9 });
    if (q === P.first) return c.rail(e, { wax: 0.5 });
    if (abs(a) < 13.4) return fascia(e); // over the walk: only what is painted
    if (q === P.west && (way === 'west' || n > 3)) return fascia(e);
    if (q === P.names && n < 27) return fascia(e);
    if (q === P.west && n < -12) return c.wall(e, ['hallTall'], { size: 5, wax: 0.8 });
    if (q === P.east && (way === 'east')) return c.wall(e, ['hallBay', 'hallTall'], { size: 6.6, wax: 0.5 });
    if (q === P.names && way === 'west') { fascia(e); const f = (u) => back(...e.at(u, 0)); return rails(...f(-e.L / 2 + 0.3), ...f(e.L / 2 - 0.3), 1.05, 0); }
    c.rail(e, { wax: 0.5 });
  });
  w.night.place = place; c.kit.add = add;

  // a balustrade between two places, in lengths of about two metres. wax: which of them have candles on them
  function rails(a0, n0, a1, n1, k = 1.1, y = 0, wax = () => R() < 0.3) {
    const L = hypot(a1 - a0, n1 - n0), m = max(1, round(L / (2 * k))), [x0, z0] = W(a0, n0), [x1, z1] = W(a1, n1), yaw = -Math.atan2(z1 - z0, x1 - x0);
    for (let i = 0; i < m; i++) { const f = (i + 0.5) / m; c.put(wax(i, m) ? 'hallRailWax' : 'hallRail', x0 + (x1 - x0) * f, z0 + (z1 - z0) * f, yaw, k, y, L / m / 2); }
  }
  const post = (a, n, k = 1.1, y = 0, wax) => put(wax ? 'hallPostWax' : 'hallPost', a, n, SOUTH, k, y);
  // candles by their pixels: column, row of the foot, row of the top; y: what they stand on
  const candles = (y, list) => { for (const [u, v, top] of list) { const [x, z] = at.floor(u, v, y); c.put('hallVigilCandle', x, z, R(TAU), (at.height(x, z, top) - y), y); } };

  // wax that has gone over an edge, with candles on top of it, by the same pixels
  const drip = (u, v0, v1, a, facing = a < 0 ? EAST : WEST, fat = 1) => { const [, n] = hit(u, 0, a), y = tall(a, n, v0), k = (y - tall(a, n, v1)) / 2.9; put('hallVigilWax', a, n, facing, k, y, k * fat); };

  /* ---- the walk ---- */
  c.medal(0, 0, 3.62, 'runes', -TH); for (const [n, r] of [[18.9, 3.15], [36.9, 3], [53, 2.6]]) c.medal(...W(-0.35, n), r, 'runes', n);
  // carved bands let into the floor
  { const Q = [], U = [], I = []; for (const [n0, n1] of [[-13.5, -3.1], [3.1, 15.6], [22.2, 33.7], [40.1, 50.2]]) for (const a of [-2.75, 2.65]) { const k = Q.length / 3; for (const [da, n] of [[-0.24, n0], [0.24, n0], [0.24, n1], [-0.24, n1]]) { Q.push(...p3(a + da, n, 0.012)); U.push(n / 1.9, da > 0 ? 1 : 0); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(Q.map(() => 0.96), 3)); g.setIndex(I); g.computeVertexNormals(); const m = c.add(new T.Mesh(g, bands())); if (m) { m.name = 'bands'; m.receiveShadow = true; } }
  function ins(a, n) { const [x, z] = W(a, n); return [x, 0.0, z]; }
  const left = [[-5.05, -13.7], [-5.35, -9.3], [-6.05, -2.75], null, [-5.85, 3.15], [-5.6, 8.6], [-5.55, 13.6], [-5.5, 18.6], [-5.45, 23], [-5.45, 27.3], null, [-5.4, 33.5], [-5.4, 39], [-5.4, 44.4], [-5.4, 49.8], [-5.35, 55], [-5.3, 60.2]],
    right = [[5.62, -13.7], [5.62, -6.4], [5.6, -0.7], [5.55, 5], [5.55, 10.3], [5.55, 15.3], [5.6, 20.6], [5.7, 26.8], null, [5.6, 33.1], [5.6, 39], [5.6, 44.4], [5.6, 49.8], [5.6, 55], [5.6, 60.2]];
  for (const L of [left, right]) L.forEach((p, i) => { if (!p) return; const q = L[i + 1]; post(...p, 0.95); if (q) rails(p[0], p[1], q[0], q[1], 1.1, 0, () => p[1] > 32 && R() < 0.5); });
  // what carries it over the drop
  for (const s of SIDES) for (let n = -13; n < 62; n += 5.4) put('hallVigilFlank', s * 5.75, n + 1.3, s < 0 ? WEST : EAST, 1, -0.02);
  for (const [i, n] of [[0, 5.8], [1, 16.6], [2, 27.3], [3, 37.8], [4, 48.5]].map(([, n], i) => [i, n])) for (const s of SIDES) lantern(s < 0 ? [-5.12, -4.5][i] ?? -4.9 : 4.4, n);
  // its panes are lit from within
  function lantern(a, n, y = 0) { put('hallVigilLantern', a, n, SOUTH, 0.97, y); solid(a, n, 0.55); panes.push(p3(a, n, y)); c.lamp(...p3(a, n, y + 1.5), 0.5, 0xffa850); c.halo(...p3(a, n, y + 5.0), 3.4, 0xff9a3c); }

  /* ---- the arcades ---- */
  c.base = UP;
  for (const i of [0, 1]) {
    const s = i ? 1 : -1, f = FRONT[i], yaw = i ? WEST : EAST, N = PIERS[i];
    N.forEach((n, j) => {
      put('hallVigilPier', f, n, yaw);
      for (const q of [0.6, 2.2, 3.6]) solid(f + s * q, n, 1.85, 14);
      if (N[j + 1] !== undefined) { const L = N[j + 1] - n; put('hallVigilArch', f, n + L / 2, yaw, 1, 0, L / 15); }
      // the chandelier under its rib, and its chains
      const a = f - s * 4.95, hook = UP + 15.7, ring = (i ? [0, 13.65, 13.3, 13] : [0, 13.1, 12.75, 12.45, 12.35])[j]; if (!j || (i && j === 3)) return;
      c.base = 0; put('lampChandelier', a, n, R(TAU), i ? 1.14 : 1.04, ring); c.slack(p3(a, n, ring), p3(a, n, hook), 0, 0.1); c.slack(p3(a, n, hook), p3(f - s * 0.95, n + 0.3, UP + 12.2), 5.4, 0.1); c.base = UP;
    });
    put('hallVigilArch', f, N[0] - 7.5, yaw); put('hallVigilPier', f, N[0] - 15, yaw);
  }
  // the candles at the feet of the saints
  for (const [i, f] of FRONT.entries()) for (const [j, n] of PIERS[i].entries()) {
    const s = i ? 1 : -1, g = f - s * 0.6; if (j > 3) continue;
    for (const [q, d, h, y] of [[-1.4, 0.02, 0.5, 1.17], [-0.95, 0.06, 0.4, 1.17], [-0.4, 0, 0.32, 1.17], [0.3, 0.05, 0.44, 1.17], [0.8, 0, 0.36, 1.17], [1.35, -0.05, 0.8, 1.17], [0.05, -0.05, 0.3, 1.83], [0.35, -0.02, 0.22, 1.83]]) put('hallVigilCandle', g - s * d, n + q + R(-0.08, 0.08), R(TAU), h * R(0.9, 1.1), y);
    put('hallVigilWax', f - s * 0.76, n - 0.2, i ? WEST : EAST, 0.3, 1.04, 1.15); put('hallVigilWax', f - s * 0.62, n + 0.1, i ? WEST : EAST, 0.2, 1.84, 0.45);
  }
  c.base = 0;
  // a ledge under a pier: paving on a cornice, on the rock. Its corners along and across the walk
  function ledge(a0, a1, n0, n1, sides = 'wsne', deep) {
    c.base = UP; c.deck(0.015, W(a0, n1), W(a1, n1), W(a1, n0), W(a0, n0));
    const A = (a0 + a1) / 2, N = (n0 + n1) / 2; for (const [side, a, n, Y, L] of [['s', A, n0, SOUTH, a1 - a0], ['n', A, n1, NORTH, a1 - a0], ['w', a0, N, WEST, n1 - n0], ['e', a1, N, EAST, n1 - n0]]) if (sides.includes(side)) verge(...W(a, n), Y, L - 0.8, deep);
    c.base = 0;
  }
  ledge(-18.6, -12.1, -25.4, -19); ledge(12.1, 20, -13.7, -7.3);
  ledge(-18.6, -12.1, 3.4, 9.6, 'wne'); ledge(-14, -12.1, 11.9, 17.3, 'wse', 2.6); ledge(-18.6, -12.1, 33, 40.4, 'wne'); ledge(-18.6, -12.1, 48, 56);
  ledge(11.8, 19.6, 15.6, 17.4, 'sw', 2.6); ledge(12.1, 20, -0.9, 8.6, 'wsne', 1.9); ledge(12.1, 20, 33.5, 41, 'wne'); ledge(12.1, 20, 49, 57);

  /* ---- the stairs at the side ---- */
  for (const [i, [a, n]] of STAIR.entries()) {
    const s = a < 0 ? -1 : 1; put('hallVigilStairs', a + s * 0.05, n, s < 0 ? EAST : WEST);
    for (const [q, y] of [[-1.7, 0.45], [-2, 1.1]]) c.spill(...W(a + s * (y * 2.4), n + (s < 0 ? -1 : 1) * q), 0.5, y + 0.03); for (const q of [-2.72, 2.72]) { post(s * 12.55, n + q, 0.95, UP); solid(s * 12.55, n + q, 0.5); }
  }

  /* ---- candles, wax and chains where they are painted ---- */
  candles(0, [[425, 1345, 1272], [463, 1322, 1285], [495, 1318, 1285], [340, 1375, 1322], [378, 1375, 1325], [702, 1222, 1182], [726, 1224, 1203], [741, 1202, 1187], [752, 1197, 1155], [776, 1198, 1178], [812, 1178, 1143], [830, 1165, 1148],
    [1079, 1067, 1042], [1096, 1057, 1022], [1114, 1058, 1020], [1128, 1055, 1036], [1238, 995, 966], [1252, 998, 978], [1268, 990, 973], [1274, 988, 974], [1357, 950, 935], [1367, 948, 915], [1380, 950, 932], [1403, 935, 922], [1411, 930, 920], [1515, 884, 870], [1525, 884, 872], [1537, 880, 855], [1551, 876, 866],
    [1641, 832, 817], [1655, 830, 818], [1668, 824, 812], [1783, 784, 775], [1790, 780, 772], [1443, 1412, 1345], [1387, 1449, 1392], [1490, 1364, 1330], [1527, 1335, 1296], [1552, 1318, 1275], [1609, 1240, 1213], [1632, 1218, 1196], [1745, 1080, 1060], [1751, 1075, 1064], [1773, 1036, 1010], [1801, 1003, 975], [1791, 1018, 1008], [1825, 978, 966], [1864, 940, 926], [1884, 912, 900], [1901, 895, 885]]);
  candles(1.3, [[342, 1232, 1172], [383, 1216, 1190], [675, 1116, 1094], [702, 1104, 1070], [1092, 974, 948], [1247, 922, 905], [1289, 912, 888], [1296, 914, 900], [1357, 888, 870], [1367, 885, 867], [1473, 850, 836], [1486, 848, 836], [1505, 840, 828], [1522, 834, 822], [1532, 832, 820], [1930, 872, 855], [1945, 862, 846], [1970, 832, 818], [1920, 880, 866], [1984, 806, 795], [1998, 796, 780]]);
  candles(1.52, [[775, 1072, 1040], [1045, 977, 950], [1683, 1165, 1128], [1698, 1158, 1124], [1810, 1002, 996], [1843, 975, 950], [1855, 972, 952]]);
  candles(UP, [[43, 980, 950], [83, 976, 945], [120, 969, 950], [142, 969, 955], [161, 958, 930], [193, 952, 910], [523, 832, 818], [540, 832, 812], [555, 830, 808], [548, 818, 798], [578, 828, 805], [642, 850, 822], [665, 856, 835], [687, 852, 832], [712, 836, 790], [262, 846, 826], [2372, 990, 950], [2390, 1010, 992], [2388, 1030, 1005], [2428, 1065, 1010], [2510, 1095, 1045], [2278, 836, 812], [2292, 832, 815], [2303, 834, 822], [2340, 852, 830], [2368, 856, 790], [2411, 866, 838]]);
  candles(UP + 1.1, [[793, 798, 770], [335, 852, 838]]);
  const G = FRONT[0], D = FRONT[1];
  for (const q of [[105, 285, 500, G + 0.55, 1.05], [872, 408, 572, G + 0.5], [1243, 482, 580, G + 0.5], [1445, 517, 592, G + 0.5], [1575, 547, 620, G + 0.5], [705, 40, 215, G + 0.5, 1.15], [950, 135, 190, G + 0.4, 1.8], [1143, 212, 335, G + 0.5, 1.1], [1290, 278, 320, G + 0.4, 1.4], [1392, 318, 415, G + 0.5], [1488, 362, 405, G + 0.4, 1.3], [1536, 382, 440, G + 0.5]]) drip(q[0], q[1], q[2], q[3], EAST, q[4]);
  for (const q of [[2508, 170, 410, D - 0.5], [2350, 385, 500, D - 0.5], [2283, 478, 560, 13.35], [2413, 0, 145, D - 0.4], [2330, 215, 300, D - 0.4]]) drip(q[0], q[1], q[2], q[3], WEST, q[4]);
  drip(572, 150, 345, -15.4, EAST, 0.55); drip(1300, 372, 475, -15.4, EAST, 0.6);
  // under the arches, over the edges of the ledges and down the sides of the walk
  for (const q of [[60, 985, 1100, -11.62, 1.3], [175, 985, 1240, -11.62, 1], [345, 930, 1078, -11.62, 1.1], [905, 838, 920, -11.62, 1.3], [965, 838, 935, -11.62, 1.1], [1085, 790, 925, -11.62, 0.9], [1130, 790, 890, -11.62, 1.1], [1235, 782, 850, -11.62, 1.1], [1278, 782, 905, -11.62, 0.9], [1345, 768, 830, -11.62, 1.2]]) drip(q[0], q[1], q[2], q[3], EAST, q[4]);
  for (const q of [[2262, 838, 1012, 12, 0.7], [2325, 1012, 1340, 12, 0.95], [2372, 1040, 1250, 12, 1.1], [2306, 1000, 1140, 12, 1]]) drip(q[0], q[1], q[2], q[3], WEST, q[4]);
  { const n = 15.8, [a] = hit(2345, 1, n), y = tall(a, n, 850), k = (y - tall(a, n, 965)) / 2.9; put('hallVigilWax', a, n, SOUTH, k, y, k * 1.3); }
  for (const q of [[1690, 1262, 1440, 5.95, 1.2], [1822, 1105, 1250, 5.95, 0.8], [1885, 1000, 1180, 5.95, 0.8], [1942, 920, 1040, 5.95, 0.8]]) drip(q[0], q[1], q[2], q[3], EAST, q[4]);
  { const n = STAIR[2][1] - 3.05, [a] = hit(2130, 1, n), y = tall(a, n, 822), k = (y - tall(a, n, 985)) / 2.9; put('hallVigilWax', a, n, SOUTH, k, y, k * 0.6); }
  { const n = STAIR[0][1] - 3.05, [a] = hit(605, 1, n), y = tall(a, n, 1030); put('hallVigilWax', a, n, SOUTH, (y - tall(a, n, 1130)) / 2.9, y); }
  for (const q of [[380, 1196, 1295, -4.98, 0.8], [692, 1098, 1170, -5.2, 0.9], [1066, 962, 1010, -5.25, 1], [1300, 906, 940, -5.2, 1]]) drip(q[0], q[1], q[2], q[3], EAST, q[4]);
  const spill = (u, v, k, y = 0) => { c.base = y; c.spill(...at.floor(u, v, y), k); c.base = 0; };
  for (const q of [[450, 1370, 0.8], [520, 1330, 0.7], [760, 1210, 0.8], [850, 1170, 0.7], [960, 1040, 0.7], [1000, 1075, 0.6], [1125, 1062, 0.7], [1270, 1000, 0.8], [1385, 952, 0.8], [1540, 885, 0.9], [1655, 830, 0.9], [1640, 1110, 0.7], [1400, 1420, 0.9], [1330, 1400, 0.7], [1440, 1385, 0.7], [980, 1072, 0.8], [1010, 1092, 0.7], [390, 1395, 0.9], [560, 1310, 0.6], [1600, 1235, 0.6], [1780, 990, 0.7]]) spill(...q);
  for (const q of [[690, 858, 0.8, UP], [550, 834, 0.9, UP], [2420, 1070, 0.8, UP]]) spill(...q);

  const chain = (P, sag, r = 0.12) => c.slack(p3(...P[0]), p3(...P[1]), sag * 2, r);
  chain([[-14.5, -3.82, 17.2], [-14.5, -3.82, 10.2]], 0, 0.15); chain([[-14, -5.2, 12.4], [-14, -1.4, 15]], 1.9, 0.13);
  for (const [n, y0, y1] of [[9.8, 17.6, 9.1], [24.8, 17.4, 8.6], [39.6, 16.4, 7.9]]) chain([[-13.2, n, y0], [-13.2, n, y1]], 0, 0.12);
  chain([[14, 47, 14], [14, 47, 7.8]], 0, 0.12);
  chain([[-8, 21.7, 19.4], [9, 21.9, 20]], 3.5, 0.15); chain([[-8, 36.9, 19.2], [9, 37.5, 19.6]], 3.8, 0.14);
  chain([[-12.1, 9.5, 0.6], [-12.3, 11.7, 1.6]], 1.1, 0.12); chain([[-12, 39.5, 1], [-5.6, 41, 1]], 1, 0.1);
  { const [, n] = hit(1803, 0, 5.9), m = 8.75, [b] = hit(2372, 1, m); chain([[5.9, n, tall(5.9, n, 1080)], [b, m, tall(b, m, 922)]], 2.0, 0.1); }

  /* ---- beyond ---- */
  c.spire(1955, 700, 255, 112);
  for (const [u, v, top, f] of [[1840, 690, 585, 0], [2110, 690, 590, PI]]) c.afar('hallFly', u, v, 108, { top, yaw: -at.yaw + f });
  const isle = (kind, u, top, low, Z, yaw, H0, lo, wide = 1) => { const [x, z] = at.away(u, Z), y = at.height(x, z, low), k = (at.height(x, z, top) - y) / H0; c.put(kind, x, z, yaw, k, y - lo * k, k * wide); };
  // two islands with what is left of a chapel on each
  for (const [u0, u1, top, low, Z, bits] of [[330, 537, 560, 740, 110, [['hallTurret', 400, 408], ['hallStub', 352, 505], ['hallStub', 373, 503], ['hallLow', 438, 488], ['hallStub', 478, 488], ['hallStub', 508, 505]]], [940, 1042, 668, 760, 150, [['hallTurret', 996, 588], ['hallStub', 1012, 605], ['hallLow', 975, 635], ['hallStub', 1026, 650]]]]) {
    const [x, z] = at.away((u0 + u1) / 2, Z), y = at.height(x, z, top), k = ((u1 - u0) * at.metre(x, z)) / 12.6, h = (y - at.height(x, z, low)) / 11.7; c.put('hallVigilCliff', x, z, at.yaw * -1, h, y, k);
    for (const [kind, u, t] of bits) { const [X, Z2] = at.away(u, Z + 1.5 * k), Y = at.height(X, Z2, top + 6); c.put(kind, X, Z2, -at.yaw + (kind === 'hallLow' ? 0.3 : 0.6), (at.height(X, Z2, t) - Y) / c.size(kind)[1], Y); }
  }
  for (const [u, t, l, Z, g] of [[576, 624, 700, 80, 0.62], [343, 655, 688, 70], [281, 621, 648, 80], [591, 594, 609, 90], [2028, 1186, 1254, 30], [2167, 1017, 1042, 60]]) isle('hallVigilCliff', u, t, l, Z, u, 11.7, -11.7, g);
  isle('hallVigilCliff', 2305, 1318, 1800, 30, 0.33, 11.7, -11.7); isle('hallVigilCliff', 2138, 1062, 1208, 62, 0.4, 11.7, -11.7);
  for (const [kind, u, v, Z, top, yaw, k] of [['hallSpanRuin', 1690, 700, 118, 568, 0.3, 1.15], ['hallStub', 1775, 690, 112, 550, 0.2, 0.45], ['hallStub', 1792, 690, 113, 580, 1.4, 0.3], ['hallStub', 2175, 700, 108, 556, 0.4, 0.8], ['hallStub', 2205, 700, 110, 545, 1.9, 0.5]]) { c.afar(kind, u, v, Z, { top, yaw }); const [x, z] = at.away(u, Z - 2 * k); c.put('hallVigilCliff', x, z, -at.yaw, k, at.height(x, z, v) + 0.1); }

  /* ---- the weeping saint: behind the first arch ---- */
  c.base = UP;
  c.medal(...W(-17.3, 2.4), 2.3); for (const [u, v, top] of [[292, 852, 708], [617, 847, 697]]) { c.stand('lampCandelabra', u, v, { top, yaw: EAST, solid: 0.3 }); }
  rails(-24.45, -13, -24.45, 2.6, 1.05, 0); rails(-24.45, 4.4, -24.45, 5, 1.05, 0); post(-24.45, 5.6, 1.1); rails(-24.3, 6.1, -18.2, 6.1, 1.05, 0, () => false); post(-21.8, 6.1, 1.12);
  rails(-12.35, -5.5, -12.35, -2.9, 1.05, 0, () => false); post(-12.35, -5.6, 1.12);
  put('lampNiche', -22.9, -7.2, EAST, 1.25); solid(-23.2, -7.2, 3); put('lampWeep', -21.6, -7.2, EAST, 1.6, 1.5); for (const q of [-2.6, 2.6]) { put('hallHeapBig', -22.4, -7.2 + q, R(TAU), 1.2); solid(-22.4, -7.2 + q, 0.9); } put('hallAltar', -18.4, -11.8, NORTH, 1.1); solid(-18.4, -11.8, 2.6); for (const s of SIDES) { put('hallWaxfall', -18.4 + s * 4.1, -12.1, NORTH, 0.7); solid(-18.4 + s * 4.1, -12.1, 1.2); put('hallAltar', -18.4 + s * 3.2, -8.2, NORTH + s * 0.5, 0.7); solid(-18.4 + s * 3.2, -8.2, 1.1); }
  c.corona(...W(-20.4, -8.6), 9.4, 1.1, 0.2); for (const [a, n] of [[-20.2, -4.4], [-20.2, -10]]) { put('lampCandelabra', a, n, EAST, 1.15); solid(a, n, 0.4); } for (const [a, n, k] of [[-23.6, -1.4, 1.2], [-23.7, 1.6, 0.8], [-15.2, -11.6, 1], [-14, -10.6, 0.7]]) { put('hallHeapBig', a, n, R(TAU), k); solid(a, n, 0.8 * k); }

  /* ---- the unspoken names ---- */
  c.medal(...W(-16.9, 30.4), 2.2); put('hallShrine', -20.4, 29.2, EAST, 0.72); solid(-20.4, 29.2, 2.6);
  for (const [a, n] of [[-15.6, 18.1], [-17.5, 34.2]]) { put('lampCandelabra', a, n, EAST, 1.1); solid(a, n, 0.4); }
  rails(-12.35, 23.8, -12.35, 27.2, 1.05, 0, () => true);
  for (const [a, n] of [[-22, 34.2], [-23.4, 32.6]]) { put('hallRack', a, n, a < -23 ? EAST : SOUTH, 1.1); solid(a, n, 1.1); }
  rails(-16.4, 17.1, -14.2, 17.1, 1.05, 0, () => false);

  /* ---- the wax chapel ---- */
  c.medal(...W(17.2, 30), 2.4); put('hallAltar', 21.6, 30, WEST, 1.15); solid(21.6, 30, 1.8); put('lampNiche', 23.9, 30, WEST, 0.95); solid(23.9, 30, 2.4);
  for (const s of SIDES) { put('lampCandelabra', 21.2, 30 + s * 3.4, WEST, 1.1); solid(21.2, 30 + s * 3.4, 0.4); put('hallHeapBig', 23.2, 30 + s * 6, WEST, 1.5); put('hallWaxfall', 24.4, 30 + s * 6, WEST, 0.6); solid(23.2, 30 + s * 6, 1.3); }
  c.corona(...W(18.6, 24), 9.6, 1.2, 0.2);

  /* ---- the thousand flames: the foot of the tower ---- */
  for (const n of [67.6, 69, 71.5, 74.5, 78, 81]) for (let a = -12.4; a <= 12.4; a += R(0.8, 1.3)) { if (abs(a) < (n < 72 ? 3.1 : 5) && n < 77) continue; if (sin(a * 0.9 + n * 1.7) + sin(a * 2.1 - n) < 0.25) continue; c.put(R() < 0.35 ? 'hallHeapBig' : 'hallHeap', ...W(a, n + R(-0.5, 0.5)), R(TAU), R(0.6, 1.25), 0); }
  c.halo(...p3(0.4, 77.6, 1.6), 5, 0xffa040); c.lamp(...p3(0.4, 76.6, 1.2), 1.2, 0xffa24c); put('lampShrine', 0.4, 79.4, SOUTH, 0.95); solid(0.4, 79.4, 2.6);
  for (const s of SIDES) { put('hallWinch', s * 8.6, 77.4, SOUTH, 0.28); solid(s * 8.6, 77.4, 1.4); for (const [a, n] of [[5.4, 73], [10, 72.4]]) { put('lampWheel', s * a, n + 7, SOUTH, 0.75); solid(s * a, n + 7, 1); } }
  for (const a of [-11.6, -9.5, -7.4, -5.2, 5.0, 6.6, 8.4, 10, 11.8]) put('hallVigilWax', a, 65.8, SOUTH, R(0.7, 1.5), 0.05, R(0.8, 1.1));
  c.medal(...W(0, 71), 2.6); c.base = 0;

  // what the south looks out on: more of the drowned city
  for (const [a, n, k, kind] of [[-34, -78, 1.5, 'hallTurret'], [26, -92, 1.9, 'hallSpanRuin'], [-6, -120, 1.3, 'hallTurret']]) { put('hallVigilCliff', a, n, NORTH, k * 1.5, -4); put(kind, a, n - 3 * k, NORTH, k * 0.9, -4.2); }

  /* ---- the first lamp ---- */
  c.medal(...W(0, -33), 4.2); put('hallLotus', 0, -37.2, NORTH, 1.1); solid(0, -37.2, 1.7); for (const s of SIDES) { put('lampNiche', s * 6.2, -33, s < 0 ? EAST : WEST, 0.8); solid(s * 6.4, -33, 2); put('hallHeapBig', s * 3.2, -37.6, R(TAU), 1.1); solid(s * 3.2, -37.6, 0.9); } for (const s of SIDES) { lantern(s * 5, -36); lantern(s * 5, -30); }

  // the great candles on its ledges
  for (const [v, half, n, lo, hi] of [[520, 74, 4, 14, 26], [462, 60, 3, 12, 22], [402, 46, 3, 10, 18]]) for (let i = 0; i < n; i++) { const du = (((i + 0.5) / n) * 2 - 1) * half + R(-4, 4), m = 112 / 1625, Z = 112 - Math.sqrt(max(0, half * half - du * du)) * m * 0.96, [x, z] = at.away(1955 + du, Z), y = at.height(x, z, v); c.put('hallVigilCandle', x, z, R(TAU), at.height(x, z, v - R(lo, hi)) - y, y, 1.5); }
  for (const [v, half, n, h] of [[572, 84, 6, 34], [622, 104, 8, 40], [656, 122, 9, 34]]) for (let i = 0; i < n; i++) { const du = (((i + 0.5) / n) * 2 - 1) * half + R(-5, 5), Z = 112 - Math.sqrt(max(0, half * half - du * du)) * (112 / 1625) - 0.4, [x, z] = at.away(1955 + du, Z), y = at.height(x, z, v + R(-5, 5)), k = (y - at.height(x, z, v + h * R(0.8, 1.3))) / 2.9; c.put('hallVigilWax', x, z, -at.yaw + (du / half) * 0.9, k, y, k * 1.9); for (let j = 0; j < 2; j++) { const e = R(-10, 10), [X, Z2] = at.away(1955 + du + e, Z + 0.3); c.put('hallVigilCandle', X, Z2, R(TAU), R(0.8, 1.7), y, 1.4); } }
  // smoke and the glow of all those flames round the tower
  { for (const [u, v, k] of [[1955, 300, 5], [1955, 420, 8], [1955, 540, 13], [1860, 620, 11], [2050, 620, 11]]) { const [X, Z] = at.away(u, 106); c.halo(X, at.height(X, Z, v), Z, k * 2, 0xa0601e); } for (const [u, v, k] of [[1990, 235, 5], [2020, 180, 5], [2040, 120, 5],]) { const [X, Z] = at.away(u, 118); c.halo(X, at.height(X, Z, v), Z, k * 2, 0x8a7668); } }
  looks(c);
  /* ---- the glass of the lanterns ---- */
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const x = cv.getContext('2d'), g = x.createRadialGradient(32, 78, 3, 32, 72, 74);
  for (const [k, col] of [[0, '#fffbe0'], [0.18, '#ffe392'], [0.4, '#ffb850'], [0.72, '#d87a26'], [1, '#8a4414']]) g.addColorStop(k, col); x.fillStyle = g; x.fillRect(0, 0, 64, 128);
  const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace;
  const G6 = new T.CylinderGeometry(0.4, 0.365, 0.86, 6, 1, true).translate(0, 5.16, 0), uv = G6.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 6); map.wrapS = T.RepeatWrapping;
  const m = new T.InstancedMesh(G6, new T.MeshBasicMaterial({ map, transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false }), panes.length), M = new T.Matrix4(), Q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), SOUTH), K = new T.Vector3(0.97, 0.97, 0.97);
  panes.forEach((p, i) => m.setMatrixAt(i, M.compose(new T.Vector3(...p), Q, K))); m.name = 'glow'; m.frustumCulled = false; c.add(m);
}

/* ---------- the light of the painting ---------- */
// How much of its light each thing keeps, and how much of the wider candlelight it takes: [red, green, blue, wide, how soon it stops getting brighter]
const LOOK = {
  hallVigilPier: [1.72, 1.72, 1.82, 1.5, 1.7], hallVigilArch: [1.85, 1.86, 1.94, 1.1, 1.1], hallVigilStairs: [2.2, 2.1, 2.05, 0, 2.0], hallVigilFlank: [0.7, 0.75, 0.84, 0, 1.5],
  hallVigilCliff: [1.2, 1.24, 1.32, 0, 1, 0.9], hallVigilWax: [1.4, 1.36, 1.3, 0, 1.3, 0.8, -0.35], hallEdge: [1.2, 1.17, 1.16, 0, 1.2], hallRail: [1.3, 1.25, 1.24, 0, 1.9], hallRailWax: [1, 0.96, 0.92, 0, 1.1], hallPost: [1.3, 1.25, 1.24, 0, 1.9],
  hallVigilLantern: [1.6, 1.36, 0.95, 0, 1.2, 1, 0.45], hallVigilCandle: [2.3, 1.8, 1.25, 0, 0.6, 0.1, 0.5], lampChandelier: [1.9, 1.45, 0.95, 0, 0.6], hallTurret: [0.8, 0.8, 0.8, 0, 1], hallStub: [1.1, 0.95, 0.8, 0, 1, 0.55], hallLow: [1, 1, 1, 0, 1], hallSpanRuin: [1.0, 0.88, 0.75, 0, 1, 0.55], hallFly: [0.8, 0.8, 0.8, 0, 1, 0.8, 0.3],
  lampTower: [0.72, 0.6, 0.47, 0, 0.9, 0, 0.15], hallHeap: [0.85, 0.75, 0.6, 0, 0.7, 0.2, 0.6], hallHeapBig: [0.85, 0.75, 0.6, 0, 0.7, 0.2, 0.6],
  kit: [1, 1, 1, 0, 0.6],
  flags: [2.35, 2.06, 1.78, 0, 3.4], bands: [2.4, 2.08, 1.8, 0, 3.4], rings: [2.85, 2.46, 2.1, 0, 3.2], spill: [1.05, 1.0, 0.92, 0, 1.8, 1, -0.8],
};
const skins = {};
function skin(base, key) {
  if (skins[key]) return skins[key];
  const [r, g, b, wide, k, mist = 1, warm = 0] = LOOK[key], m = (skins[key] = base.clone()), was = base.customProgramCacheKey?.() ?? '', gain = { value: new T.Vector4(r, g, b, k) }, air = { value: new T.Vector2(mist, warm) }; m.userData.keep = true;
  // candlelight on old stone is brown, not orange, and what is far away stands in the mist
  if (m.normalScale) m.normalScale = m.normalScale.clone().multiplyScalar(1.7); if (warm < 0) m.roughness = 0.42;
  m.onBeforeCompile = (s, R) => { if (wide) s.wide = wide; base.onBeforeCompile.call(base, s, R); s.uniforms.vigilGain = gain; s.uniforms.vigilAir = air; s.fragmentShader = 'uniform vec4 vigilGain; uniform vec2 vigilAir;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 vp = cameraPosition - vViewPosition * mat3(viewMatrix); float dist = distance(vp, cameraPosition); outgoingLight *= vigilGain.rgb;
    // candlelight on old stone is brown, not orange
    float vl = dot(outgoingLight, vec3(.3, .59, .11)), hot = smoothstep(1.5, 4., outgoingLight.r / max(outgoingLight.b, .001)); outgoingLight = mix(outgoingLight, vl * vec3(1.17, .97, .78), .68 * hot * (1. - .5 * smoothstep(.12, .5, vl))) / (1. + vigilGain.a * vl);
    outgoingLight = mix(outgoingLight, dot(outgoingLight, vec3(.3, .59, .11)) * (vigilAir.y > 0. ? vec3(1.62, .94, .52) : vec3(1.2, .97, .74)), abs(vigilAir.y));
    // the moon stands behind the first arch, and finds the edges that look towards it
    outgoingLight += diffuseColor.rgb * vec3(.10, .145, .215) * pow(max(dot(normal, mat3(viewMatrix) * vec3(-.72, .30, -.62)), 0.), 1.4) * step(0., vigilAir.y);
    // what is far away, or down in the drop, stands in the mist
    float far = vigilAir.x * smoothstep(30., 112., dist); outgoingLight = mix(outgoingLight * (1. + 2.2 * far * smoothstep(72., 105., dist)), vec3(.046, .058, .078), .74 * far);
    outgoingLight = mix(outgoingLight, vec3(.20, .235, .28), .85 * vigilAir.x * smoothstep(-1.5, -12., vp.y) * smoothstep(14., 42., dist)); }
#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => was + ' vigil' + wide; return m;
}
// Flags of every shape in rough courses across the walk, chipped, cracked and sunk, and the carved band beside them
const S1 = 2048, TILES = 12, once = {};
function paving() {
  if (once.flags) return once.flags;
  const c = paint(S1), R = rng(5150), M = S1 / TILES; c.fillStyle = '#3a312a'; c.fillRect(0, 0, S1, S1);
  // corners of the courses, moved about; the same at the right edge as at the left, and at the foot as at the top
  const rows = 13, H0 = S1 / rows, wob = (x, j) => sin((x / S1) * TAU * 2 + (j % rows) * 2.1) * 0.1 * H0 + sin((x / S1) * TAU * 5 + (j % rows) * 4.7) * 0.07 * H0;
  const tilt = (n) => R(-n, n), grey = (k, a = 1) => { const v = R(-8, 8); return `rgba(${(140 * k + v) | 0},${(130 * k + v) | 0},${(120 * k + v * 0.7) | 0},${a})`; };
  const flag = (Q) => {
    const X = Q.map((p) => p[0]), Y = Q.map((p) => p[1]), x0 = Math.min(...X), x1 = max(...X), y0 = Math.min(...Y), y1 = max(...Y), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, tone = R(0.76, 1.06), col = grey(tone), P = [];
    Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], d = hypot(q[0] - p[0], q[1] - p[1]), m = max(1, round(d / 34)), cut = R() < 0.4 ? R(0.06, 0.2) : 0.03; for (let k = 0; k < m; k++) { const f = max(cut, k / m); P.push([p[0] + (q[0] - p[0]) * f + tilt(4), p[1] + (q[1] - p[1]) * f + tilt(4)]); } P.push([p[0] + (q[0] - p[0]) * (1 - cut), p[1] + (q[1] - p[1]) * (1 - cut)]); });
    const E = P.map(([x, y]) => { const d = hypot(x - mx, y - my), g = 1 - R(0.8, 2.6) / max(d, 8); return [mx + (x - mx) * g, my + (y - my) * g]; }), a = R(TAU), dark = R(0.12, 0.34), split = R() < 0.2, A = E[(R(E.length)) | 0], B = E[(E.length / 2 + R(-3, 3)) | 0], mid = [mx + tilt(18), my + tilt(18)];
    for (const u of [-S1, 0, S1]) for (const v of [-S1, 0, S1]) {
      if (x1 + u < 0 || x0 + u > S1 || y1 + v < 0 || y0 + v > S1) continue;
      c.save(); c.translate(u, v); c.beginPath(); E.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fillStyle = col; c.fill(); c.clip();
      const g = c.createLinearGradient(mx - cos(a) * 90, my - sin(a) * 90, mx + cos(a) * 90, my + sin(a) * 90); g.addColorStop(0, `rgba(214,196,168,${dark * 0.5})`); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(12,9,8,${dark})`); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      c.lineWidth = 9; c.strokeStyle = 'rgba(16,12,10,.26)'; c.stroke(); c.lineWidth = 4; c.strokeStyle = 'rgba(206,188,158,.26)'; c.stroke();
      if (split && B) { c.lineWidth = 3; c.strokeStyle = 'rgba(14,10,9,.85)'; c.beginPath(); c.moveTo(...A); for (let k = 1; k < 7; k++) { const f = k / 7; c.lineTo(A[0] + (B[0] - A[0]) * f + tilt(9), A[1] + (B[1] - A[1]) * f + tilt(9)); } c.lineTo(...B); c.stroke(); }
      c.restore();
    }
  };
  for (let j = 0; j < rows; j++) {
    const cuts = []; let x = R(0, 60); const x0 = x; while (x < x0 + S1 - 0.55 * M) { cuts.push([x, x + tilt(26)]); x += R(0.62, 1.75) * M; } cuts.push([x0 + S1, cuts[0][1] + S1]);
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [a, b] = cuts[i], [d, e] = cuts[i + 1], t = (q) => j * H0 + wob(q, j), l = (q) => (j + 1) * H0 + wob(q, j + 1), Q = [[a, t(a)], [(a + d) / 2, t((a + d) / 2)], [d, t(d)], [e, l(e)], [(b + e) / 2, l((b + e) / 2)], [b, l(b)]];
      if (d - a > 1.15 * M && R() < 0.55) { const f = R(0.35, 0.65), g = f + tilt(0.14), m1 = [a + (d - a) * f, 0], m2 = [b + (e - b) * g, 0]; m1[1] = t(m1[0]); m2[1] = l(m2[0]); flag([Q[0], m1, m2, Q[5]]); flag([m1, Q[2], Q[3], m2]); } else flag(Q);
    }
  }
  for (let i = 0; i < 420; i++) { const x = R(S1), y = R(S1), r = R(0.02, 0.12) * S1, d = R() < 0.66, a = d ? R(0.08, 0.26) : R(0.03, 0.08); for (const u of [-S1, 0, S1]) for (const v of [-S1, 0, S1]) { if (x + u + r < 0 || x + u - r > S1 || y + v + r < 0 || y + v - r > S1) continue; const g = c.createRadialGradient(x + u, y + v, 0, x + u, y + v, r); g.addColorStop(0, d ? `rgba(18,13,10,${a * 0.6})` : `rgba(200,178,146,${a})`); g.addColorStop(1, d ? 'rgba(18,13,10,0)' : 'rgba(200,178,146,0)'); c.fillStyle = g; c.fillRect(x + u - r, y + v - r, 2 * r, 2 * r); } }
  for (let i = 0; i < 70000; i++) { c.fillStyle = R() < 0.6 ? `rgba(22,17,14,${R(0.05, 0.25)})` : `rgba(210,190,160,${R(0.03, 0.13)})`; c.fillRect(R(S1), R(S1), R(1, 4), R(1, 3)); }
  const m = lit(stone(c, 2.6), 'vigil flags'); m.userData.keep = true; m.roughness = 0.58; m.color.setScalar(1.3);
  // the courses lie across the walk, and one painting covers less than the common one does
  for (const t of [m.map, m.normalMap, m.roughnessMap, m.bumpMap]) if (t) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.setScalar(15 / TILES); t.rotation = TH; t.needsUpdate = true; }
  return (once.flags = m);
}
// The ring in the floor: narrow courses between fine grooves, and two rings of writing
function medal() {
  if (once.medal) return once.medal;
  const c = paint(1024), R = rng(404), arc = (r) => { c.beginPath(); c.arc(0, 0, r, 0, TAU); }; c.translate(512, 512); c.scale(512, 512); c.fillStyle = '#6b5f53'; arc(0.995); c.fill();
  for (const [r0, r1, n] of [[0.885, 0.985, 30], [0.66, 0.865, 20]]) for (let i = 0, a = R(TAU); i < n; i++) { const b = a + (TAU / n) * 0.985, v = R(0.9, 1.08) * (r0 > 0.8 ? 1.12 : 0.94); c.beginPath(); c.arc(0, 0, r1, a, b); c.arc(0, 0, r0, b, a, true); c.closePath(); c.fillStyle = `rgb(${(128 * v) | 0},${(115 * v) | 0},${(101 * v) | 0})`; c.fill(); c.lineWidth = 0.005; c.strokeStyle = 'rgba(20,15,12,.6)'; c.stroke(); a += TAU / n; }
  c.fillStyle = 'rgb(118,106,93)'; arc(0.44); c.fill(); c.fillStyle = 'rgb(130,117,102)'; arc(0.33); c.fill();
  for (const [r, w] of [[0.99, 0.012], [0.875, 0.017], [0.652, 0.01], [0.635, 0.006], [0.462, 0.006], [0.445, 0.012], [0.34, 0.01], [0.2, 0.005]]) { c.lineWidth = w; c.strokeStyle = 'rgba(17,12,10,.85)'; arc(r); c.stroke(); c.lineWidth = w * 0.6; c.strokeStyle = 'rgba(214,190,150,.42)'; arc(r + w * 0.75); c.stroke(); arc(r - w * 0.75); c.strokeStyle = 'rgba(214,190,150,.2)'; c.stroke(); }
  for (const [r, n, h] of [[0.548, 60, 0.045], [0.392, 40, 0.024]]) for (let i = 0; i < n; i++) { const w = h * 0.55, L = []; for (let k = 0; k < 3; k++) L.push([R(-h, h), R(-w, w), R(-h, h), R(-w, w)]); L.push([-h, 0, h, 0]); for (const [col, o] of [['rgba(16,12,9,.8)', 0], ['rgba(210,180,136,.35)', 0.004]]) { c.save(); c.rotate((i / n) * TAU); c.translate(r + o, o); c.lineWidth = 0.0065; c.strokeStyle = col; c.beginPath(); for (const [x, y, X, Y] of L) { c.moveTo(x, y); c.lineTo(X, Y); } c.stroke(); c.restore(); } }
  c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 12; i++) { let a = R(TAU), r = R(0.2, 0.9); c.lineWidth = 0.005; c.strokeStyle = 'rgba(15,11,9,.8)'; c.beginPath(); c.moveTo(cos(a) * r, sin(a) * r); for (let k = 0; k < 4; k++) { a += R(-0.12, 0.12); r += R(0, 0.09); c.lineTo(cos(a) * r, sin(a) * r); } c.stroke(); }
  for (let i = 0; i < 90; i++) { const x = R(-1, 1), y = R(-1, 1), r = R(0.04, 0.16), g = c.createRadialGradient(x, y, 0, x, y, r), a = R(0.05, 0.2); g.addColorStop(0, `rgba(18,13,10,${a})`); g.addColorStop(1, 'rgba(18,13,10,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 16000; i++) { c.fillStyle = R() < 0.6 ? `rgba(22,17,14,${R(0.05, 0.28)})` : `rgba(210,190,160,${R(0.03, 0.13)})`; c.fillRect(R(-1, 1), R(-1, 1), R(0.002, 0.007), 0.003); }
  const m = lit(stone(c, 4.2, true), 'hall rings'); m.userData.keep = true; m.color.setScalar(1.12); return (once.medal = skin(m, 'rings'));
}
function bands() {
  if (once.bands) return once.bands;
  const c = paint(512), R = rng(77); c.fillStyle = '#6e6255'; c.fillRect(0, 0, 512, 512); c.scale(1, 512 / 128);
  for (const [col, d, w] of [['rgba(16,12,10,.9)', 0, 7], ['rgba(196,172,134,.5)', 3, 2]]) { c.strokeStyle = col; c.lineWidth = w; for (const y of [8, 22, 106, 120]) { c.beginPath(); c.moveTo(0, y + d); c.lineTo(512, y + d); c.stroke(); }
    c.lineWidth = w * 0.7; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 64, 64 + d); c.quadraticCurveTo(i * 64 + 32, 28 + d, i * 64 + 64, 64 + d); c.quadraticCurveTo(i * 64 + 32, 100 + d, i * 64, 64 + d); c.moveTo(i * 64 + 42, 64 + d); c.arc(i * 64 + 32, 64 + d, 10, 0, TAU); c.stroke(); } }
  for (let i = 0; i < 6000; i++) { c.fillStyle = R() < 0.65 ? `rgba(20,15,12,${R(0.05, 0.3)})` : `rgba(210,190,160,${R(0.03, 0.12)})`; c.fillRect(R(512), R(128), R(1, 5), 1); }
  const m = lit(stone(c, 1.4), 'vigil bands'); m.userData.keep = true; for (const t of [m.map, m.normalMap]) if (t) { t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; } return (once.bands = m);
}

function looks({ w }) {
  // a flame here is large for the light it gives to the floor
  let near = (q) => q; Object.defineProperty(w, 'near', { configurable: true, get: () => near, set(f) { near = (q) => f(q).map(([x, y, z, s]) => [x, y, z, s * 0.42]); } });
  let left = 3; // the models are put up after the stage has been
  w.anim.push(() => {
    if (left-- <= 0) return;
    w.g.traverse((m) => {
      if (!m.isMesh || m.userData.vigil) return;
      const vs = m.material?.isShaderMaterial && m.material.vertexShader;
      if (vs && vs.includes('v.z+=.5')) { // the glow stays on its flame wherever it is in the picture, and small ones are wider
        m.material.vertexShader = vs.replace('v.xy+=position.xy*at.w*2.; v.z+=.5;', 'v.xyz*=1.+.5/min(v.z,-1.); v.xy+=position.xy*at.w*mix(3.6,2.,smoothstep(.3,1.4,at.w)); c*=mix(.72,1.,smoothstep(.3,1.4,at.w))*mix(1.,.45,smoothstep(40.,75.,-v.z)*step(at.w,2.));'); m.material.needsUpdate = true; m.userData.vigil = true; return;
      }
      if (vs && m.material.fragmentShader.includes('(.62+k*.52)')) { m.material.fragmentShader = m.material.fragmentShader.replace('(.62+k*.52)', '(.62+k*.52)*.5'); m.material.needsUpdate = true; m.userData.vigil = true; return; }
      if (vs && vs.includes('float k=at.w*max(1.')) { m.material.vertexShader = vs.replace('float k=at.w*max(1.', 'float k=mix(1.45,.62,smoothstep(22.,70.,-p.z))*(1.+1.5*smoothstep(88.,104.,-p.z))*mix(at.w,min(at.w,.15),smoothstep(60.,90.,-p.z))*max(1.'); m.material.needsUpdate = true; m.userData.vigil = true; return; }
      if (m.name === 'flags' || m.material?.customProgramCacheKey?.() === 'hall flags') { m.name = 'flags'; m.material = paving(); }
      const key = m.name === 'flags' || m.name === 'bands' ? m.name : m.material?.customProgramCacheKey?.() === 'hall rings' ? (m.isInstancedMesh ? 'spill' : 'rings') : m.material?.customProgramCacheKey?.() === 'hall flags' ? 'flags' : m.parent?.name || (!m.isInstancedMesh && m.material?.isMeshStandardMaterial && m.geometry.attributes.color && !m.material.transparent ? 'kit' + m.material.uuid : '');
      if (key.startsWith('kit')) { LOOK[key] ??= LOOK.kit; m.material = anew(m.material, key); m.userData.vigil = true; delete LOOK[key]; }
      else if (LOOK[key]) { m.material = key === 'rings' ? medal() : key === 'spill' ? anew(m.material, key) : skin(m.material, key); m.userData.vigil = true; }
    });
  });
  // those are painted anew for every visit
  function anew(base, key) { delete skins[key]; const m = skin(base, key); delete skins[key]; m.userData.keep = false; return m; }
  sky(w);
  // the common sea of cloud lies too high for this drop: it is out of sight for as long as this place stands
  const sea = []; w.anim.push(() => { if (!sea.length && w.g.parent) { let top = w.g; while (top.parent) top = top.parent; top.traverse((m) => { if (m.isMesh && m.material?.isShaderMaterial && m.renderOrder >= 5 && m.renderOrder < 5.65 && /uniform vec3 hor/.test(m.material.fragmentShader)) sea.push([m, m.visible]); }); } for (const [m] of sea) m.visible = false; });
  w.g.addEventListener('removed', () => { for (const [m, was] of sea) m.visible = was; sea.length = 0; });
}
// Moonlit cloud all round, and mist lying in the drop
function sky(w) {
  const more = { transparent: true, depthWrite: false, fog: false }, moon = new T.Vector3(-0.72, 0.21, -0.66).normalize();
  const dome = new T.Mesh(new T.SphereGeometry(1, 48, 32), new T.ShaderMaterial({ ...more, side: T.BackSide, uniforms: { N: NOISE, t: w.time, M: { value: moon } },
    vertexShader: 'varying vec3 v; void main(){ v=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=vec4(p.xy,p.w*.99999,p.w); }',
    fragmentShader: `varying vec3 v; uniform sampler2D N; uniform float t; uniform vec3 M;
    float g(vec2 q){ return textureLod(N,q,0.).r; } float p(vec2 q){ return 1.-abs(2.*g(q)-1.); }
    // q.x goes round once in 1, so every layer meets itself behind him
    float f(vec2 q){ vec2 w=vec2(0.,.02*(g(q*vec2(5.,4.))-.5)); q+=w; return g(q*vec2(2.,1.6)+.13)*.50+g(q*vec2(5.,4.4)+.41)*.27+p(q*vec2(9.,9.)+.2)*.14+p(q*vec2(21.,20.)+.6)*.06+p(q*vec2(47.,40.))*.03; }
    void main(){ vec3 d=normalize(v); float h=d.y; vec2 q=vec2(atan(d.x,-d.z)/6.2831853+t*.00006,h*.27/(.8+.4*abs(h)));
      float moon=max(dot(d,M),0.), side=smoothstep(.62,.97,moon), low=1.-smoothstep(-.02,.36,h), n=f(q), lit=clamp((n-f(q+vec2(-.006,.010)))*6.+.42,0.,1.);
      vec3 c=mix(vec3(.0075,.0125,.0245),vec3(.056,.078,.110),clamp(low*.72+.32*side,0.,1.));
      // soft heaps of it, with the moon on their shoulders; hardly any overhead
      float cloud=smoothstep(.50-.10*side,.80-.12*side,n)*mix(.05,.85,max(side,low*low*.4)), day=.16+.66*side+.22*low; c=mix(c,max(c*.86,mix(vec3(.040,.055,.080),vec3(.20,.25,.31),lit*smoothstep(.44,.66,n))*day),cloud*.8);
      // the sea of it, that begins at the horizon
      vec2 u=q*vec2(1.3,2.1)+vec2(.37,.2); float b=f(u), edge=clamp((b-f(u+vec2(-.005,.012)))*7.+.42,0.,1.), bank=smoothstep(.000,-.060,h-.24*(b-.50));
      vec3 sea=mix(vec3(.085,.104,.134),vec3(.23,.275,.34),edge*smoothstep(.36,.66,b)); sea=mix(sea,vec3(.10,.118,.146),smoothstep(-.14,-.4,h)); c=mix(c,sea,bank*.94);
      c+=vec3(.13,.18,.22)*pow(moon,80.)*(.2+cloud);
      gl_FragColor=vec4(c,clamp(low*1.15+.75*side+cloud*.5,0.,1.));
      #include <colorspace_fragment>
    }` }));
  dome.frustumCulled = false; dome.renderOrder = 5.7; dome.name = 'glow'; w.g.add(dome);
  const G = new T.PlaneGeometry(420, 420).rotateX(-H);
  for (const [y, k, s] of [[-13.5, 0.7, 0.021], [-17.5, 1.0, 0.016], [-24, 1.6, 0.012]]) {
    const m = new T.Mesh(G, new T.ShaderMaterial({ ...more, uniforms: { N: NOISE, t: w.time, k: { value: new T.Vector3(k, s, y) } }, vertexShader: 'varying vec3 p; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
      fragmentShader: `varying vec3 p; uniform sampler2D N; uniform float t; uniform vec3 k; void main(){ vec2 q=p.xz*k.y+k.z; float a=texture2D(N,q+t*.0015).r, b=texture2D(N,q*2.7+a*.4-t*.002).r, n=smoothstep(.3,.75,a*.6+b*.4), r=length(p.xz-cameraPosition.xz);
        gl_FragColor=vec4(mix(vec3(.12,.142,.175),vec3(.34,.375,.43),n),min(.97,k.x*(.3+.7*n))*smoothstep(95.,52.,r));
        #include <colorspace_fragment>
      }` })); m.position.y = y; m.renderOrder = 5.8 + 0.005 * (26 + y); m.name = 'glow'; w.g.add(m);
  }
}
