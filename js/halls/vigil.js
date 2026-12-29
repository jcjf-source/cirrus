// The Vigil: a long walk between lanterns to the tower of candles, with an arcade over the drop on either hand. Stairs go up under its arches to
// the terraces behind them. Everything stands in the frame of the walk, which runs a little to the right of north: a metres to the right of its
// middle, n metres along it from the middle of the ring.
import { H, SIDES, ASH, PALE } from '../hall_mason.js';
import { T, TAU } from '../gfx.js';
import { NOISE } from '../fxkit.js';
import { rng } from '../gfx.js';
import { paint, stone } from '../terrace_parts.js';
import { lit, worn } from '../hall_floor.js';

const { sin, cos, abs, PI, round, max, min, hypot } = Math;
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
  const foot = rect('The thousand flames', 0, 74.4, 22, 16.8, 3);
  for (const [i, room] of [west, names, east].entries()) {
    const [a, n] = STAIR[i]; o.stairs(walk, room, 2.5, 2, { from: xz(0, n), to: xz(a < 0 ? -18 : 18, n) });
    // these are longer than the common stairs, and climb all the way from one floor to the other
    const b = o.B.at(-1); Object.defineProperty(b, 'parts', { get: () => [[b.s0, b.s1, 0, UP]], set() {} });
  }
  o.stairs(walk, foot, 2.5, 2, { from: xz(0, 40), to: xz(0, 74) });
  o.path(0, walk, 3.2);
  o.start = walk;
  o.view = { room: walk, pitch: 0.3, radius: 22, tone: { expo: 1.05 }, shot: { yh: 603, f: 1625, h: 7.6, at: [1265, 1186], yaw: -19 } };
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
  c.kit.add = function (g, col, q) { { const [a, n] = back(q.p[0], q.p[2]); if (col?.[0] === 0x0b0d11 && abs(a) > 10 && n > -22 && n < 45) return; } if (col?.[0] === 0x1c1a19 || (col?.[0] === 0x12100f && aside(q.p[0], q.p[2]))) return; return add.call(this, g, col, q); };
  const verge = (x, z, Y, L, deep = 0.5) => { // Y: what it looks at
    const o = (v) => [x + sin(Y) * v, z + cos(Y) * v], l = L + 0.5, q = max(1, round(l / 4)); for (let i = 0; i < q; i++) { const u = ((i + 0.5) / q - 0.5) * l; c.put('hallVigilLedge', x + cos(Y) * u, z - sin(Y) * u, Y, 1, 0, l / q / 4); }
    if (deep > 2.5) return; const m = max(1, round(L / 8)); for (let i = 0; i < m; i++) { const u = ((i + 0.5) / m - 0.5) * L, k = Math.min(1, (L / m + 0.6) / 10.6) * (deep > 1 ? 0.92 : 1), [X, Z] = o(-deep - 0.9 * k); c.put('hallVigilCliff', X + cos(Y) * u, Z - sin(Y) * u, Y, max(0.42, k * 0.85), -1.3, k); }
  }, fascia = (e) => { const [x, z] = e.at(0, 0); verge(x, z, e.yaw + PI, e.L); };
  c.ground((e, q, way) => {
    const [a, n] = back(e.x, e.z);
    if (e.bridge) return c.rail(e, { wax: 0.5 });
    if (q === P.walk) { if (n < -12.5) c.rail(e, { wax: 0.4 }); else if (n > 59) { c.skirt(e); for (const s of SIDES) rails(s * 5.4, 60.2, s * 3.2, 60.2, 1); } return; }
    if (q === P.foot) return way === 'south' ? c.skirt(e) : c.rail(e, { wax: 0.7, heaps: 0.9 });
    if (q === P.first) return c.rail(e, { wax: 0.5 });
    if (abs(a) < 13.4) return fascia(e); // over the walk: only what is painted
    if (q === P.west && (way === 'west' || n > 3)) return fascia(e);
    if (q === P.east && way === 'south') return fascia(e);
    if (q === P.names && n < 27) { fascia(e); if (a < -20 && n > 18) { const f = (u) => back(...e.at(u, 0)); rails(...f(-e.L / 2 + 0.2), ...f(e.L / 2 - 0.2), 1.05, 0, () => false); } return; }
    if (q === P.west && n < -12) return c.rail(e, { wax: 0.8, heaps: 0.5 });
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
  // sheets of it by pixels: column, row of the edge it goes over, row of its longest tongue. lights: how many candles stand on it
  const sheet = (a, n, facing, y, k, fat = 1) => put('hallVigilSheet', a, n, facing, k, y, k * fat), hang = (a, n, facing, v0, v1, fat, lights, seat) => {
    const y = seat ?? tall(a, n, v0), k = (y - tall(a, n, v1)) / 2, X = sin(facing + TH), Z = -cos(facing + TH); sheet(a, n, facing, y, k, fat);
    for (let i = 0; i < lights; i++) { const u = ((i + 0.5) / lights - 0.5) * 1.5 * k * fat + R(-0.06, 0.06), d = R(0.12, 0.26); if (!i) c.halo(...p3(a + X * 0.35, n + Z * 0.35, y + 0.6), 2.6, 0x8a5a2a); put('hallVigilCandle', a - X * d + Z * u, n - Z * d - X * u, R(TAU), R(0.42, 0.8), y + 0.02); } };
  // the thick wax without candles, one piece to a fall. a, n: a point of the edge's face, under which its longest run hangs; H: how long that is; fat: its width
  const FALL = { A: ['hallFlowSheetA', 1.7, 0.14], B: ['hallFlowSheetB', 2.3, 0.76] }, fall = (kind, a, n, facing, y, H, fat = 1) => {
    const [name, long, off] = FALL[kind], k = H / long, X = sin(facing + TH), Z = -cos(facing + TH), d = off * k * fat; put(name, a - X * 0.225 * k * fat - Z * d, n - Z * 0.225 * k * fat + X * d, facing, k, y, k * fat); };
  const drip = (u, v0, v1, a, facing = a < 0 ? EAST : WEST, fat = 1, lights = 3, seat) => hang(a, hit(u, 0, a)[1], facing, v0, v1, fat, lights, seat);

  /* ---- the walk ---- */
  c.medal(...W(0, 0.32), 3.62, 'runes', -TH); for (const [n, r] of [[18.9, 3.15], [36.9, 3], [53, 2.6]]) c.medal(...W(-0.35, n), r, 'runes', n);
  // carved bands let into the floor
  { const Q = [], U = [], I = []; for (const [n0, n1] of [[-13.5, -3.1], [3.1, 15.6], [22.2, 33.7], [40.1, 50.2]]) for (const a of [-2.75, 2.65]) { const k = Q.length / 3; for (const [da, n] of [[-0.24, n0], [0.24, n0], [0.24, n1], [-0.24, n1]]) { Q.push(...p3(a + da, n, 0.012)); U.push(n / 1.9, da > 0 ? 1 : 0); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(Q.map(() => 0.96), 3)); g.setIndex(I); g.computeVertexNormals(); const m = c.add(new T.Mesh(g, bands())); if (m) { m.name = 'bands'; m.receiveShadow = true; } }
  { const [a0, a1, n0, n1] = BROKEN, L = n1 - n0, X = [], V = [], I = []; for (let i = 0, n = n0; n < 60; i++, n += L) { const e = min(n + L, 60), k = X.length / 3, f = (e - n) / L; X.push(...[[a0, n], [a1, n], [a1, e], [a0, e]].flatMap(([a, m]) => p3(a, m, 0.008))); V.push(...(i % 2 ? [1, 1, 0, 1, 0, 1 - f, 1, 1 - f] : [0, 0, 1, 0, 1, f, 0, f])); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(X, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); g.setAttribute('color', new T.Float32BufferAttribute(X.map(() => 1), 3)); g.setIndex(I); g.computeVertexNormals(); const m = c.add(new T.Mesh(g, broken())); if (m) { m.name = 'broken'; m.receiveShadow = true; m.renderOrder = -2; } }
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
      const k = i ? 1.14 : 1.04, top = ring + 0.85 * k; c.base = 0; c.put('hallChandelierTall', ...W(a, n), 0, k, top); // its band hangs 0.85 lower under the crown than that of the common one
      c.slack(p3(a, n, top), p3(a, n, hook), 0, 0.1); c.slack(p3(a, n, hook), p3(f - s * 0.95, n + 0.3, UP + 12.2), 5.4, 0.1); c.base = UP;
    });
    put('hallVigilArch', f, N[0] - 7.5, yaw); put('hallVigilPier', f, N[0] - 15, yaw);
  }
  // the candles at the feet of the saints
  for (const [i, f] of FRONT.entries()) for (const [j, n] of PIERS[i].entries()) {
    const s = i ? 1 : -1, g = f - s * 0.6; if (j > 3) continue;
    for (const [q, d, h, y] of [[-1.4, 0.02, 0.5, 1.17], [-0.95, 0.06, 0.4, 1.17], [-0.4, 0, 0.32, 1.17], [0.3, 0.05, 0.44, 1.17], [0.8, 0, 0.36, 1.17], [1.35, -0.05, 0.8, 1.17], [0.05, -0.05, 0.3, 1.83], [0.35, -0.02, 0.22, 1.83]]) put('hallVigilCandle', g - s * d, n + q + R(-0.08, 0.08), R(TAU), h * R(0.9, 1.1), y);
    for (const [q, k] of [[-0.95, 0.36], [0.15, 0.27], [1.0, 0.33]]) sheet(f - s * 0.84, n + q, i ? WEST : EAST, 1.19, k, 1.7); sheet(f - s * 0.7, n + 0.05, i ? WEST : EAST, 1.84, 0.22, 2.2);
  }
  for (const [i, f] of FRONT.entries()) for (const [j, n] of PIERS[i].entries()) if (j < 4) c.halo(...p3(f + (i ? -0.9 : 0.9), n, 1.9), 4.4, 0x5c3a18);
  c.base = 0; c.lamp(...p3(-11, -8, 0.4), 1.3, 0xffd8b0, 6);
  // a ledge under a pier: paving on a cornice, on the rock. Its corners along and across the walk
  function ledge(a0, a1, n0, n1, sides = 'wsne', deep) {
    c.base = UP; c.deck(0.015, W(a0, n1), W(a1, n1), W(a1, n0), W(a0, n0));
    const A = (a0 + a1) / 2, N = (n0 + n1) / 2; for (const [side, a, n, Y, L] of [['s', A, n0, SOUTH, a1 - a0], ['n', A, n1, NORTH, a1 - a0], ['w', a0, N, WEST, n1 - n0], ['e', a1, N, EAST, n1 - n0]]) if (sides.includes(side)) verge(...W(a, n), Y, L - 0.8, deep);
    c.base = 0;
  }
  ledge(-18.6, -12.1, -25.4, -19); ledge(12.1, 20, -13.7, -7.3);
  ledge(-18.6, -12.1, 3.4, 9.6, 'wne'); ledge(-13.3, -12.1, hit(1062, 0, -11.8)[1] + 0.3, 17.6, 'wse', 2.6); put('hallVigilCliff', -13.4, 19.8, EAST, 0.9, 1.25, 0.9); ledge(-18.6, -12.1, 33, 40.4, 'wne'); ledge(-18.6, -12.1, 48, 56);
  ledge(11.8, 19.6, 15.6, 17.4, 'sw', 2.6); ledge(12.1, 20, -0.9, 8.6, 'wsne', 1.4); ledge(12.1, 20, 33.5, 41, 'wne'); ledge(12.1, 20, 49, 57);

  /* ---- the stairs at the side ---- */
  for (const [i, [a, n]] of STAIR.entries()) {
    const s = a < 0 ? -1 : 1; put('hallVigilStairs', a + s * 0.05, n, s < 0 ? EAST : WEST);
    for (const [q, y] of [[-1.7, 0.45], [-2, 1.1]]) c.spill(...W(a + s * (y * 2.4), n + (s < 0 ? -1 : 1) * q), 0.5, y + 0.03); for (const q of [-2.72, 2.72]) { post(s * 12.55, n + q, 0.95, UP); solid(s * 12.55, n + q, 0.5); }
  }

  /* ---- candles, wax and chains where they are painted ---- */
  candles(0, [[436, 1366, 1288], [463, 1322, 1285], [495, 1318, 1285], [340, 1375, 1322], [378, 1375, 1325], [702, 1222, 1182], [726, 1224, 1203], [741, 1202, 1187], [752, 1197, 1155], [776, 1198, 1178], [812, 1178, 1143], [830, 1165, 1148],
    [1079, 1067, 1042], [1096, 1057, 1022], [1114, 1058, 1020], [1128, 1055, 1036], [1238, 995, 966], [1252, 998, 978], [1268, 990, 973], [1274, 988, 974], [1357, 950, 935], [1367, 948, 915], [1380, 950, 932], [1403, 935, 922], [1411, 930, 920], [1515, 884, 870], [1525, 884, 872], [1537, 880, 855], [1551, 876, 866],
    [1641, 832, 817], [1655, 830, 818], [1668, 824, 812], [1783, 784, 775], [1790, 780, 772], [1443, 1412, 1345], [1387, 1449, 1392], [1490, 1364, 1330], [1527, 1335, 1296], [1552, 1318, 1275], [1609, 1240, 1213], [1632, 1218, 1196], [1745, 1080, 1060], [1751, 1075, 1064], [1773, 1036, 1010], [1801, 1003, 975], [1791, 1018, 1008], [1825, 978, 966], [1864, 940, 926], [1884, 912, 900], [1901, 895, 885]]);
  for (const [u, h] of [[343, 0.72], [383, 0.4]]) { let a = -5.6, n = 0; for (let i = 0; i < 4; i++) { n = hit(u, 0, a)[1]; a = -5.35 - (0.7 * (n + 9.3)) / 6.55; } put('hallVigilCandle', a, n, u, h, 1.0); }
  candles(1.3, [[675, 1116, 1094], [702, 1104, 1070], [1092, 974, 948], [1247, 922, 905], [1289, 912, 888], [1296, 914, 900], [1357, 888, 870], [1367, 885, 867], [1473, 850, 836], [1486, 848, 836], [1505, 840, 828], [1522, 834, 822], [1532, 832, 820], [1930, 872, 855], [1945, 862, 846], [1970, 832, 818], [1920, 880, 866], [1984, 806, 795], [1998, 796, 780]]);
  candles(1.52, [[775, 1072, 1040], [1045, 977, 950], [1683, 1165, 1128], [1698, 1158, 1124], [1810, 1002, 996], [1843, 975, 950], [1855, 972, 952]]);
  for (const [u, h] of [[43, 0.42], [80, 0.46], [118, 0.32], [140, 0.26], [163, 0.42], [196, 0.62], [230, 0.3]]) put('hallVigilCandle', -12.32, hit(u, 0, -12.32)[1], u, h, UP + 0.03);
  candles(UP, [ [523, 832, 818], [540, 832, 812], [555, 830, 808], [548, 818, 798], [578, 828, 805], [642, 850, 822], [665, 856, 835], [687, 852, 832], [712, 836, 790], [262, 846, 826], [2372, 990, 950], [2390, 1010, 992], [2388, 1030, 1005], [2278, 836, 812], [2292, 832, 815], [2303, 834, 822], [2340, 852, 830], [2368, 856, 790], [2411, 866, 838]]);
  candles(UP + 1.1, [[793, 798, 770], [335, 852, 838]]);
  const G = FRONT[0], D = FRONT[1];
  for (const [u, v0, v1, a, fat, lights] of [[105, 285, 500, G + 0.44, 0.8, 2], [872, 408, 572, G + 0.44, 0.8], [1243, 482, 580, G + 0.44, 1.2], [1445, 517, 592, G + 0.44, 1.2], [1575, 547, 620, G + 0.44, 1.2, 2], [705, 40, 230, G + 0.44, 1.15], [950, 135, 190, G + 0.38, 1.9], [1143, 212, 335, G + 0.44, 1.05], [1290, 278, 320, G + 0.38, 1.6, 2], [1392, 318, 415, G + 0.44, 1], [1488, 362, 405, G + 0.38, 1.4, 2], [1536, 382, 440, G + 0.44, 1, 2]]) drip(u, v0, v1, a, EAST, fat, lights);
  for (const [u, v0, v1, a, fat, lights] of [[2500, 178, 425, D - 0.44, 0.75, 2], [2350, 385, 500, D - 0.44, 0.9, 2], [2283, 478, 560, 13.4, 1, 2], [2413, 0, 145, D - 0.4, 0.9, 0], [2330, 215, 300, D - 0.4, 1, 0]]) drip(u, v0, v1, a, WEST, fat, lights);
  for (const [u, v0, v1] of [[572, 150, 345], [1300, 372, 475]]) { const [, n] = hit(u, 0, -15.4), y = tall(-15.4, n, v0), k = (y - tall(-15.4, n, v1)) / 1.74; put('hallFlowIcicles', -15.4, n, EAST, k, y, k * 0.8); }
  // under the arches, over the edges of the ledges and down the sides of the walk
  const EDGE = 11.98 - 0.2, on = UP + 0.02; // the front of the copings
  for (const [kind, u, v1, fat] of [['A', 180, 1255, 0.85], ['A', 358, 1078, 0.85], ['A', 905, 920, 1.25], ['A', 965, 945, 1.1], ['B', 1085, 925, 0.8], ['A', 1235, 850, 1.2], ['A', 1282, 905, 0.85], ['A', 1345, 830, 1.2]]) { const n = hit(u, 0, -EDGE)[1]; fall(kind, -EDGE, n, EAST, on, on - tall(-EDGE, n, v1), fat); }
  for (const [kind, u, v1, fat] of [['A', 2325, 1345, 0.8], ['A', 2300, 1140, 1]]) { const n = hit(u, 0, EDGE)[1]; fall(kind, EDGE, n, WEST, on, on - tall(EDGE, n, v1), fat); }
  // the step it has run from, on the nearest ledge
  { const n = hit(2325, 0, 11.62)[1], h = tall(11.62, n, 1010) - UP, n1 = n + 2.6; put('hallVigilCliff', 14.2, n + 1.4, WEST, 0.9, UP + h - 1.3, 0.42); c.base = UP + h; c.deck(0.01, W(12, n1), W(20, n1), W(20, n), W(12, n)); verge(...W(16, n), SOUTH, 7.5, 3); verge(...W(12, (n + n1) / 2), WEST, 2.1, 3); c.base = 0; solid(12.8, n + 0.8, 1.3);
    const f = (u, v) => at.floor(u, v, UP + h); for (const [u, v, k] of [[2507, 1092, 0.55], [2425, 1072, 0.52], [2388, 1042, 0.4], [2378, 1014, 0.3], [2368, 1000, 0.55]]) { const [x, z] = f(u, v), [a, m] = back(x, z); put('hallVigilCandle', a + 0.1, max(m, n) + 0.3, u, k, UP + h); } c.base = UP + h; c.spill(...f(2507, 1080), 0.7); c.base = 0; const N = n - 0.05; fall('A', hit(2507, 1, N - 0.12)[0], N - 0.12, SOUTH, UP + h + 0.02, 0.95, 1); fall('A', hit(2372, 1, N - 0.12)[0], N - 0.12, SOUTH, UP + h + 0.02, 1.3, 1); }
  { const n = hit(2325, 0, 11.62)[1] + 0.9, h = tall(11.62, n - 0.9, 1010) - UP, Y = UP + h + 0.6; c.base = Y; c.deck(0.01, W(13.05, n + 3), W(20, n + 3), W(20, n), W(13.05, n)); verge(...W(16.4, n), SOUTH, 6.4, 3); verge(...W(13.05, n + 1.5), WEST, 2.6, 3); c.base = 0;
    for (const [q, m, k] of [[13.25, 0.25, 0.42], [13.3, 0.7, 0.34], [13.55, 0.35, 0.5], [13.35, 1.2, 0.46], [13.8, 0.25, 0.3], [13.3, 1.8, 0.36], [13.6, 1.5, 0.62], [14.2, 0.3, 0.4]]) put('hallVigilCandle', q, n + m, q * 9, k, Y + 0.02);
    for (const [m, k] of [[0.5, 0.5], [1.4, 0.42], [2.3, 0.36]]) sheet(12.83, n + m, WEST, Y + 0.02, k, 1.15); sheet(13.4, n - 0.22, SOUTH, Y + 0.02, 0.36, 1.2);
    for (const [q, m, k] of [[12.1, -0.5, 0.36], [12.35, -0.15, 0.3], [12.2, 0.35, 0.44], [12.5, 0.6, 0.28]]) put('hallVigilCandle', q, n + m, q * 7, k, UP + h + 0.02); sheet(11.8, n - 0.35, WEST, UP + h + 0.02, 0.95, 0.75); }
  const down = (u, v0, v1, n, fat, seat) => { const a = hit(u, 1, n)[0], y = seat ?? tall(a, n, v0); fall('A', a, n, SOUTH, y, y - tall(a, n, v1), fat); };
  down(605, 1025, 1120, STAIR[0][1] - 3.12, 1); down(2352, 850, 965, 15.46, 0.8, on); down(2264, 838, 1012, 15.46, 0.75, on);
  const over = (kind, u, a, H, fat = 1) => fall(kind, a + 0.25, hit(u, 0, a + 0.25)[1], EAST, 1.03, H, fat);
  // at the right it comes down over the rail first, and then over the stone the rail stands on
  for (const [kind, u, H, fat, low] of [['B', 1690, 1.3, 1.2, 2.3], ['A', 1822, 1.2, 1.1, 1.9], ['A', 1885, 1.1, 1.1, 1.6], ['A', 1942, 1.1, 1.1, 1.3]]) { over('A', u, 5.62, H, fat); const n = hit(u, 0, 5.87)[1], q = (((n + 11.7) % 5.4) + 5.4) % 5.4; fall(kind, min(q, 5.4 - q) < 1.5 ? 6.38 : 6.2, n, EAST, 0, low, 0.9); } // further out where a pier stands under the walk
  down(2130, 822, 985, STAIR[2][1] - 3.12, 0.75);
  for (const [u, a, k] of [[366, -5.44, 0.85], [692, -5.75, 0.85], [1066, -5.5, 0.8], [1300, -5.45, 0.8]]) over('A', u, a, k, 1);
  const spill = (u, v, k, y = 0) => { c.base = y; c.spill(...at.floor(u, v, y), k); c.base = 0; };
  for (const q of [[960, 1040, 0.7], [1000, 1075, 0.6], [1125, 1062, 0.7], [1270, 1000, 0.8], [1385, 952, 0.8], [1540, 885, 0.9], [1655, 830, 0.9], [1640, 1110, 0.7], [560, 1310, 0.6], [1600, 1235, 0.6], [1780, 990, 0.7]]) spill(...q);
  for (const q of [[690, 858, 0.8, UP], [550, 834, 0.9, UP], [2420, 1070, 0.8, UP]]) spill(...q);

  { const X = [], V = [], I = []; for (const [u, v, w, d, turn] of [[440, 1372, 2.9, 2.0, 0.2], [800, 1200, 2.7, 1.7, 0.5], [1395, 1425, 2.3, 1.9, 2.9], [1130, 1062, 2.3, 1.4, 0.6], [1262, 1000, 2.4, 1.4, 0.4], [1385, 950, 2.4, 1.4, 0.7], [985, 1080, 2.2, 1.4, 3.4], [1640, 1112, 1.9, 1.5, 2.6], [985, 1092, 2.6, 1.6, 0.3], [930, 1068, 1.6, 1.2, 1.2]]) { const [x, z] = at.floor(u, v, 0), k = X.length / 3, y = 0.03 + k * 2e-4; for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const a = p * w * 0.5, b = q * d * 0.5, t = turn - TH; X.push(x + a * cos(t) - b * sin(t), y, z + a * sin(t) + b * cos(t)); V.push((p + 1) / 2, (q + 1) / 2); } I.push(k, k + 2, k + 1, k, k + 3, k + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(X, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); g.setIndex(I); g.computeVertexNormals(); const m = c.add(new T.Mesh(g, pools())); if (m) { m.name = 'pools'; m.receiveShadow = true; m.renderOrder = 1; } }
  for (const q of [[1490, 1370, 0.3], [1130, 1064, 0.42], [1262, 1002, 0.42]]) spill(...q);

  const chain = (P, sag, r = 0.12) => c.slack(p3(...P[0]), p3(...P[1]), sag * 2, r);
  chain([[-14.5, -3.82, 17.2], [-14.5, -3.82, 10.2]], 0, 0.15); chain([[-14, -5.2, 12.4], [-14, -1.4, 15]], 1.9, 0.13);
  for (const [n, y0, y1] of [[9.8, 17.6, 9.1], [24.8, 17.4, 8.6], [39.6, 16.4, 7.9]]) chain([[-13.2, n, y0], [-13.2, n, y1]], 0, 0.12);
  chain([[14, 47, 14], [14, 47, 7.8]], 0, 0.12);
  chain([[-8, 21.7, 19.4], [9, 21.9, 20]], 3.5, 0.15); chain([[-8, 36.9, 19.2], [9, 37.5, 19.6]], 3.8, 0.14);
  { const e = (u, v, a) => { const n = hit(u, 0, a)[1]; return [a, n, tall(a, n, v)]; }; chain([e(962, 812, -11.45), e(1066, 850, -11.45)], 0.75, 0.1); } chain([[-12, 39.5, 1], [-5.6, 41, 1]], 1, 0.1);
  { const [, n] = hit(1803, 0, 5.9), b = 11.76, m = max(-0.4, min(8, hit(2350, 0, b)[1])); chain([[5.9, n, tall(5.9, n, 1080)], [b, m, UP - 0.2]], 1.15, 0.065); }

  /* ---- beyond ---- */
  MISTS.length = 0;
  c.spire(1955, 700, 255, 112);
  for (const [u, v, top, f] of [[1840, 690, 585, 0], [2110, 690, 590, PI]]) c.afar('hallFly', u, v, 108, { top, yaw: -at.yaw + f });
  { const [x, z] = at.away(1955, 112), y = at.height(x, z, 712); c.put('hallVigilCliff', x, z + 5.5, SOUTH, 1.7, y, 2.1); for (const u of [1833, 2122]) { const [X, Z] = at.away(u, 108), Y = at.height(X, Z, 640); c.put('hallStub', X, Z, u, 0.6, Y - c.size('hallStub')[1] * 0.6, 0.7); c.put('hallVigilCliff', X, Z + 1.4, u > 2000 ? EAST : WEST, 0.7, Y - c.size('hallStub')[1] * 0.55, 0.6); } }
  for (const [[u, v, t, pillar]] of [[1868, 560, 532, 1], [2065, 575, 548, 1]].map((q) => [q])) { const [X, Z] = at.away(u, 108), Y = at.height(X, Z, v), k = at.height(X, Z, t) - Y; c.put('hallVigilCandle', X, Z, u, k, Y); if (pillar) c.put('hallStub', X, Z, u, 0.75, Y - c.size('hallStub')[1] * 0.75 + 0.1, 0.7); }
  const isle = (kind, u, top, low, Z, yaw, H0, lo, wide = 1) => { const [x, z] = at.away(u, Z), y = at.height(x, z, low), k = (at.height(x, z, top) - y) / H0; c.put(kind, x, z, yaw, k, y - lo * k, k * wide); };
  // two islands with what is left of a chapel on each
  for (const [u0, u1, top, low, Z, bits] of [[330, 537, 560, 740, 110, [['hallTurret', 398, 440, 0.62], ['hallStub', 396, 408, 0.75], ['hallStub', 355, 512, 0.7], ['hallLow', 436, 488], ['hallStub', 482, 476, 0.8], ['hallStub', 507, 500, 0.7]]], [940, 1042, 668, 760, 150, [['hallTurret', 996, 588], ['hallStub', 1012, 605], ['hallLow', 975, 635], ['hallStub', 1026, 650]]]]) {
    const [x, z] = at.away((u0 + u1) / 2, Z), y = at.height(x, z, top), k = ((u1 - u0) * at.metre(x, z)) / 10.8, h = (y - at.height(x, z, low)) / 11.7; c.put('hallVigilCliff', x, z, at.yaw * -1, h, y, k);
    for (const [kind, u, t, slim = 1] of bits) { const [X, Z2] = at.away(u, Z + 1.5 * k), Y = at.height(X, Z2, top + 6), K = (at.height(X, Z2, t) - Y) / c.size(kind)[1]; c.put(kind, X, Z2, -at.yaw + (kind === 'hallLow' ? 0.3 : u), K, Y, K * slim); }
    MISTS.push([...back(x, z), at.height(x, z, low - 45), k * 4, 1], [...back(...at.away(u1 + 25, Z - 6)), at.height(x, z, low - 20), k * 6, 1]);
  }
  for (const [u, t, l, Z, g] of [[576, 624, 700, 80, 0.62], [343, 655, 688, 70], [281, 621, 648, 80], [591, 594, 609, 90], [2167, 1017, 1042, 60]]) isle('hallVigilCliff', u, t, l, Z, u, 11.7, -11.7, g ?? 0.75); isle('hallRock', 2030, 1176, 1250, 34, 3, 3.4, -1.7, 0.4);
  isle('hallVigilRock', 2250, 1296, 1530, 31, 0.9, 4.2, -4, 0.72); isle('hallVigilRock', 2138, 1066, 1212, 48, 2.4, 4.2, -4, 0.45);
  for (const [kind, u, v, Z, top, yaw, k] of [['hallSpanRuin', 1690, 700, 118, 568, 0.3, 1.15], ['hallStub', 1775, 690, 112, 550, 0.2, 0.45], ['hallStub', 1792, 690, 113, 580, 1.4, 0.3], ['hallStub', 2175, 700, 108, 556, 0.4, 0.8], ['hallStub', 2205, 700, 110, 545, 1.9, 0.5]]) { c.afar(kind, u, v, Z, { top, yaw }); const [x, z] = at.away(u, Z - 2 * k); c.put('hallVigilCliff', x, z, -at.yaw, k, at.height(x, z, v) + 0.1); }

  /* ---- the weeping saint: behind the first arch ---- */
  c.base = UP;
  { const [x, z] = at.floor(512, 855, UP); c.medal(x, z, 2.2, 'runes', 0.3); } c.lamp(...p3(-13.6, 0.4, 2.6), 3.2, 0xb4c2d8, 8); for (const [u, v, top] of [[292, 852, 708], [617, 847, 697]]) { c.stand('lampCandelabra', u, v, { top, yaw: EAST, solid: 0.3 }); }
  rails(-24.45, -13, -24.45, 2.6, 1.05, 0); rails(-24.45, 4.4, -24.45, 5, 1.05, 0); post(-24.45, 5.6, 1.1); rails(-24.3, 6.1, -18.2, 6.1, 1.05, 0, () => false); post(-21.8, 6.1, 1.12);
  rails(-12.35, -5.5, -12.35, -2.9, 1.05, 0, () => false); post(-12.35, -5.6, 1.12);
  put('lampNiche', -22.9, -7.2, EAST, 1.25); solid(-23.2, -7.2, 3); put('lampWeep', -21.6, -7.2, EAST, 1.6, 1.5); for (const q of [-2.6, 2.6]) { put('hallHeapBig', -22.4, -7.2 + q, R(TAU), 1.2); solid(-22.4, -7.2 + q, 0.9); } put('hallAltar', -18.4, -11.8, NORTH, 1.1); solid(-18.4, -11.8, 2.6); for (const s of SIDES) { put('hallHeapBig', -18.4 + s * 4.1, -12.1, NORTH, 1.5); solid(-18.4 + s * 4.1, -12.1, 1.2); put('hallAltar', -18.4 + s * 3.2, -8.2, NORTH + s * 0.5, 0.7); solid(-18.4 + s * 3.2, -8.2, 1.1); }
  put('lampCandelabra', -20.6, -1.6, EAST, 1.2); solid(-20.6, -1.6, 0.4); for (const [a, n] of [[-20.2, -4.4], [-20.2, -10]]) { put('lampCandelabra', a, n, EAST, 1.15); solid(a, n, 0.4); } for (const [a, n, k] of [[-23.6, -1.4, 1.2], [-23.7, 1.6, 0.8], [-15.2, -11.6, 1], [-14, -10.6, 0.7]]) { put('hallHeapBig', a, n, R(TAU), k); solid(a, n, 0.8 * k); }

  /* ---- the unspoken names ---- */
  c.medal(...W(-16.9, 30.4), 2.2); put('hallShrine', -21.5, 28, EAST, 0.72); solid(-21.5, 28, 2.3);
  for (const [a, n] of [[-15.6, 18.1], [-17.5, 34.2]]) { put('lampCandelabra', a, n, EAST, 1.1); solid(a, n, 0.4); }
  rails(-12.35, 23.8, -12.35, 27.2, 1.05, 0, () => true);
  for (const [a, n] of [[-22, 34.2], [-23.4, 32.6]]) { put('hallRack', a, n, a < -23 ? EAST : SOUTH, 1.1); solid(a, n, 1.1); }
  for (const [a, n, k] of [[-23.7, 30.4, 1.1], [-19.4, 34.4, 1.2], [-20.6, 24.4, 0.7]]) { put('hallHeapBig', a, n, R(TAU), k); solid(a, n, 0.7 * k); c.spill(...W(a + 0.4, n), 0.6 * k); }
  rails(-16.4, 17.1, -14.2, 17.1, 1.05, 0, () => false);

  /* ---- the wax chapel ---- */
  c.medal(...W(17.2, 30), 2.4); put('hallAltar', 21.6, 30, WEST, 1.15); solid(21.6, 30, 1.8); put('lampNiche', 23.9, 30, WEST, 0.95); solid(23.9, 30, 2.4);
  for (const s of SIDES) { put('lampCandelabra', 21.2, 30 + s * 3.4, WEST, 1.1); solid(21.2, 30 + s * 3.4, 0.4); put('hallHeapBig', 23.2, 30 + s * 6, WEST, 1.5); put('hallWaxfall', 24.4, 30 + s * 6, WEST, 0.6); solid(23.2, 30 + s * 6, 1.3); }
  put('lampCandelabra', 21.2, 22.4, WEST, 1.2); solid(21.2, 22.4, 0.4);
  for (const [a, n, k] of [[23.6, 19.2, 1.5], [22, 18.6, 0.9], [24, 22.3, 1], [24.1, 26.2, 1.1], [19.6, 18.4, 0.7], [23.8, 38.2, 1.2]]) { put('hallHeapBig', a, n, R(TAU), k); solid(a, n, 0.7 * k); c.spill(...W(a - 0.4, n + 0.3), 0.6 * k); }
  put('hallRack', 24, 20.8, WEST, 1.1); solid(24, 20.8, 1.1);

  /* ---- the thousand flames: the foot of the tower ---- */
  for (const n of [67.6, 69, 71.5, 74.5, 78, 81]) for (let a = -9.8; a <= 9.8; a += R(0.7, 1.1)) { if (abs(a) < (n < 72 ? 3.1 : 5) && n < 77) continue; if (sin(a * 0.9 + n * 1.7) + sin(a * 2.1 - n) < (abs(a) > 6.4 ? -0.5 : 0.35)) continue; if (abs(a) > 6.4) c.spill(...W(a, n), 0.4); c.put(R() < 0.3 ? 'hallHeapBig' : 'hallHeap', ...W(a, n + R(-0.5, 0.5)), R(TAU), R(0.5, 0.95), 0); }
  c.halo(...p3(0.4, 77.6, 1.6), 5, 0xffa040); c.lamp(...p3(0.4, 76.6, 1.2), 1.2, 0xffa24c); put('lampShrine', 0.4, 79.4, SOUTH, 0.95); solid(0.4, 79.4, 2.6);
  for (const s of SIDES) { put('hallWinch', s * 7.8, 77.4, SOUTH, 0.36); solid(s * 7.8, 77.4, 1.4); for (const [a, n] of [[5.4, 73], [9, 72.4]]) { put('lampWheel', s * a, n + 7, SOUTH, 0.75); solid(s * a, n + 7, 1); } }
  for (const a of [-7.2, -6, -4.6, -3.7, 3.7, 4.6, 6, 7.2]) sheet(a, 65.75, SOUTH, 0.05, R(0.9, 1.4), 0.8);
  c.medal(...W(0, 71), 2.6); c.base = 0;

  for (const n of [-9.5, -4.2]) put('hallVigilCliff', -12.5, n, EAST, 0.95, 1.2, 0.9); // rock under the first terrace
  // what the south looks out on: more of the drowned city
  for (const [a, n, k, kind] of [[-34, -78, 1.5, 'hallTurret'], [26, -92, 1.9, 'hallSpanRuin'], [-6, -120, 1.3, 'hallTurret']]) { put('hallVigilCliff', a, n, NORTH, k * 1.5, -4); put(kind, a, n - 3 * k, NORTH, k * 0.9, -4.2); }

  /* ---- the first lamp ---- */
  c.medal(...W(0, -33), 4.2); put('hallLotus', -3.7, -28.7, NORTH, 1); solid(-3.7, -28.7, 1.6); for (const s of SIDES) { put('lampNiche', s * 6.2, -33, s < 0 ? EAST : WEST, 0.8); solid(s * 6.4, -33, 2); put('hallHeapBig', s * 3.2, -37.6, R(TAU), 1.1); solid(s * 3.2, -37.6, 0.9); } for (const s of SIDES) { put('lampCandelabra', s * 5, -36.6, NORTH, 1.1); solid(s * 5, -36.6, 0.4); lantern(s * 5, -30); }

  // smoke and the glow of all those flames round the tower
  { for (const [u, v, k] of [[1955, 300, 5], [1955, 420, 8], [1955, 540, 13], [1860, 620, 11], [2050, 620, 11]]) { const [X, Z] = at.away(u, 106); c.halo(X, at.height(X, Z, v), Z, k * 2, 0x7c4c10); } for (const [u, v, k] of [[1990, 235, 5], [2020, 180, 5], [2040, 120, 5],]) { const [X, Z] = at.away(u, 118); c.halo(X, at.height(X, Z, v), Z, k * 2, 0x8a7668); } }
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
// The arcades of this painting stand in more moonlight than the other stages: [red, green, blue, wide candlelight, how soon it stops getting brighter, mist, warmth]
const LOOK = {
  hallVigilPier: [2.2, 2.38, 2.62, 1, 3.4], hallVigilArch: [1.8, 1.95, 2.25, 0.6, 1], hallVigilLantern: [1.5, 1.42, 0.78, 0, 1.4], hallVigilStairs: [2.4, 2.2, 2.05, 0, 3], hallVigilFlank: [0.62, 0.66, 0.74, 0, 0.8, 0.7],
  hallVigilCliff: [1.7, 1.75, 1.85, 0, 0.8, 1], hallVigilRock: [0.56, 0.6, 0.68, 0, 4.4, 0.45], hallRock: [0.95, 0.97, 1.02, 0, 0.4, 0.5],
  hallCandelabra: [1.7, 1.4, 1.02, 0, 0.8, 0.5],
  hallTurret: [0.8, 0.8, 0.8, 0, 1], hallStub: [0.8, 0.76, 0.74, 0, 1, 0.8], hallLow: [1, 1, 1, 0, 1], hallSpanRuin: [0.7, 0.68, 0.68, 0, 1, 0.8], hallFly: [0.8, 0.8, 0.8, 0, 1, 0.8, 0.3],
  hallEdge: [0.46, 0.44, 0.43, 0, 0.9], hallHeap: [0.95, 0.64, 0.35, 0, 0.45], hallHeapBig: [0.95, 0.64, 0.35, 0, 0.45],
  kit: [1, 1, 1, 0, 0], spill: [1.05, 0.98, 0.88, 0, 4.2], hallCandleSpire: [0.92, 0.78, 0.6, 0, 0.25, 0], bands: [1.5, 1.42, 1.3, 0, 1], pools: [1.35, 1.24, 1.08, 0, 3.4], broken: [1.12, 0.98, 0.84, 0, 2.6], rings: [1.58, 1.26, 1.02, 0, 2.4], flags: [2.5, 2.1, 1.7, 0, 3.4],
  hallRailFine: [1.05, 0.93, 0.82, 0, 2.2], hallPostFine: [0.95, 0.84, 0.74, 0, 2.2], hallVigilCandle: [2.45, 1.7, 1.02, 0, 0.7, 0], hallVigilLedge: [1.7, 1.7, 1.74, 0, 1.4],
  ...Object.fromEntries(['hallVigilSheet', 'hallFlowIcicles', 'hallFlowSheetA', 'hallFlowSheetB'].map((k) => [k, k === 'hallVigilSheet' ? [1.72, 1.78, 1.86, 0, 2.2, 0.6] : k === 'hallFlowIcicles' ? [2.1, 2.1, 2.06, 0, 2.2, 0.6] : [2.1, 1.98, 1.76, 0, 2.0, 0.6]])),
};
const skins = {};
function skin(base, key) {
  if (skins[key]) return skins[key];
  const [r, g, b, wide, k, mist = 1, warm = 0] = LOOK[key], m = (skins[key] = base.clone()), was = base.customProgramCacheKey?.() ?? '', gain = { value: new T.Vector4(r, g, b, k) }, air = { value: new T.Vector2(mist, warm) }; m.userData.keep = true;
  // candlelight on old stone is brown, not orange, and what is far away stands in the mist
  const wax = /Flow|Sheet|spill|pools/.test(key), most = /Heap|Spire/.test(key) ? '1.' : /Candle/.test(key) ? '.65' : key === 'hallVigilRock' ? '.07' : key === 'pools' ? '.2' : wax ? '.3' : '.32';
  if (m.normalScale) m.normalScale = m.normalScale.clone().multiplyScalar(key === 'hallVigilPier' || key === 'hallVigilArch' ? 0.7 : 1.1);
  m.onBeforeCompile = (s, R) => { if (wide) s.wide = wide; base.onBeforeCompile.call(base, s, R); s.uniforms.vigilGain = gain; s.uniforms.vigilAir = air; s.fragmentShader = 'uniform vec4 vigilGain; uniform vec2 vigilAir;\n' + s.fragmentShader.replace('if(vTall>0.&&', `{ float D=clamp(-vHp.z,12.,22.), near=smoothstep(2.,4.,distance(cameraPosition,vec3(7.18,7.6,19.93)))*smoothstep(D*.96,D*.84,vViewPosition.z)*${key === 'hallVigilLantern' ? '0.' : wax || key === 'hallVigilCandle' ? 'step(6.5,cameraPosition.y-(vViewPosition*mat3(viewMatrix)).y)' : 'step(.5,vTall)'}; if(near>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))) discard; } // what stands right before a free camera is not drawn
${/Flank|Stairs|^kit$/.test(key) ? '{ vec3 q=cameraPosition-vViewPosition*mat3(viewMatrix); float gone=smoothstep(-3.,-6.,q.y+.7*sin(q.x*.9+q.z*.6)+.4*sin(q.z*1.7))*smoothstep(43.,49.,distance(q,cameraPosition)); if(gone>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))) discard; } // the feet of what stands far away dissolve in the mist' : ''}
    if(vTall>0.&&`).replace('#include <opaque_fragment>', `{ vec3 vp = cameraPosition - vViewPosition * mat3(viewMatrix); float dist = distance(vp, cameraPosition); outgoingLight *= vigilGain.rgb * (1. - .3 * smoothstep(8., 13., vp.x * .9863 + vp.z * .165) * step(-60., vp.z));
    // candlelight on old stone is brown, not orange
    float vl = dot(outgoingLight, vec3(.3, .59, .11)), hot = smoothstep(1.5, 4., outgoingLight.r / max(outgoingLight.b, .001)); outgoingLight = mix(outgoingLight, vl * ${wax ? 'vec3(1.05, .985, .90), .8' : 'vec3(1.17, .97, .78), .5'} * hot * (1. - .5 * smoothstep(.12, .5, vl))) / (1. + vigilGain.a * vl);
    outgoingLight /= sqrt(1. + pow(dot(outgoingLight, vec3(.3, .59, .11)) / ${most}, 2.)); // and nothing right under a flame burns out
    outgoingLight = mix(outgoingLight, dot(outgoingLight, vec3(.3, .59, .11)) * (vigilAir.y > 0. ? vec3(1.62, .94, .52) : vec3(1.2, .97, .74)), abs(vigilAir.y));${/Spire/.test(key) ? ' outgoingLight *= mix(vec3(.56, .46, .28), vec3(1.12, 1.02, .82), smoothstep(.1, .42, dot(outgoingLight, vec3(.3, .59, .11)))); // the tower is dark brown stone under pale wax' : ''}
${/^(broken|flags|rings|bands)$/.test(key) ? '{ float n = vp.x * .165 - vp.z * .986, a = abs(vp.x * .986 + vp.z * .165); outgoingLight *= mix(.9, 1., smoothstep(-10., 0., n)) + vec3(.95, .8, .62) * smoothstep(4., 20., n) * smoothstep(64., 58., n) * smoothstep(9., 6., a); }' : ''}
    // the moon stands behind the first arch, and finds the edges that look towards it
    outgoingLight += diffuseColor.rgb * vec3(.10, .145, .215) * pow(max(dot(normal, mat3(viewMatrix) * vec3(-.72, .30, -.62)), 0.), 1.4) * step(0., vigilAir.y);
    ${key === 'hallCandelabra' ? 'outgoingLight += diffuseColor.rgb * vec3(.62, .42, .22) * (.35 + .65 * max(dot(normal, mat3(viewMatrix) * vec3(.5, .8, .33)), 0.)); // a little bronze light on them' : ''}
    ${key === 'hallVigilCliff' ? 'outgoingLight += diffuseColor.rgb * vec3(.050, .052, .056);' : ''}
    // what is far away, or down in the drop, stands in the mist
    float far = vigilAir.x * smoothstep(30., 112., dist); outgoingLight = mix(outgoingLight * (1. + 2.2 * far * smoothstep(72., 105., dist)), vec3(.046, .058, .078), .74 * far);
    outgoingLight = mix(outgoingLight, vec3(.17, .205, .25), .94 * vigilAir.x * smoothstep(-1.5, -11., vp.y) * smoothstep(14., 42., dist));${/Flank|Stairs|^kit$/.test(key) ? ' outgoingLight = mix(outgoingLight, vec3(.17, .205, .25), smoothstep(-.8, -3.6, vp.y) * smoothstep(39., 46., dist));' : ''} }
#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => was + ' vigil' + wide + most + wax + (/Flank|Stairs|^kit$/.test(key) ? 'feet' : /^(broken|flags|rings|bands)$/.test(key) ? 'floor' : /Candelabra|Cliff|Lantern|Candle|Spire/.test(key) ? key : ''); return m;
}
// The near end of the walk, where frost and feet have broken the flags into pieces of every shape: a small and a great one side by side
const once = {}, BROKEN = [-5.3, 5.3, -13.9, -1.2];
function broken() {
  if (once.broken) return once.broken;
  const S = 2048, c = paint(S), R = rng(5150), [a0, a1, n0, n1] = BROKEN, LX = a1 - a0, LY = n1 - n0; c.scale(S / LX, S / LY); c.fillStyle = '#463b31'; c.fillRect(0, 0, LX, LY); c.lineJoin = 'round';
  // great flags in rough courses, and most of them cut across, once or more, by frost
  const Q = [], area = (P) => abs(P.reduce((t, p, i) => { const e = P[(i + 1) % P.length]; return t + p[0] * e[1] - e[0] * p[1]; }, 0)) / 2;
  const halve = (P) => { const mx = P.reduce((t, p) => t + p[0], 0) / P.length + R(-0.2, 0.2), my = P.reduce((t, p) => t + p[1], 0) / P.length + R(-0.2, 0.2), t = R(TAU), nx = cos(t), ny = sin(t), side = (g) => { const out = []; P.forEach((p, i) => { const e = P[(i + 1) % P.length], u = g * ((p[0] - mx) * nx + (p[1] - my) * ny), v = g * ((e[0] - mx) * nx + (e[1] - my) * ny); if (u >= 0) out.push(p); if (u * v < 0) out.push([p[0] + ((e[0] - p[0]) * u) / (u - v), p[1] + ((e[1] - p[1]) * u) / (u - v)]); }); return out; }, both = [side(1), side(-1)], [a, b] = both.map(area); return min(a, b) < 0.38 * (a + b) || both.some((q) => q.length < 4) ? null : both; };
  { const H = []; let y = -0.4; while (y < LY + 0.6) { H.push(y); y += R(0.7, 1.15); } const wave = (x, j) => H[j] + 0.13 * sin(x * 1.1 + j * 2.3) + 0.07 * sin(x * 2.7 + j);
    for (let j = 0; j + 1 < H.length; j++) { let x = -R(1), l = [x, x + R(-0.2, 0.2)]; while (x < LX + 0.5) { x += R(0.75, 1.6); const e = [x + R(-0.22, 0.22), x + R(-0.22, 0.22)], P = [[l[0], wave(l[0], j)], [e[0], wave(e[0], j)], [e[1], wave(e[1], j + 1)], [l[1], wave(l[1], j + 1)]]; l = e; let parts = [P]; for (const odds of [0.24, 0.06]) parts = parts.flatMap((p) => { if (R() < odds && area(p) > 0.3) for (let i = 0; i < 8; i++) { const h = halve(p); if (h) return h; } return [p]; }); Q.push(...parts.filter((p) => p.length > 2 && area(p) > 0.02)); } } }
  const trace = (E) => { c.beginPath(); E.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); };
  for (const raw of Q) {
    // the corners are worn round
    const P = raw.flatMap((p, i) => { const a = raw[(i + raw.length - 1) % raw.length], e = raw[(i + 1) % raw.length], cut = (q) => { const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, d = min(0.3, 0.085 / l * R(0.4, 1.8)); return [p[0] + (q[0] - p[0]) * d, p[1] + (q[1] - p[1]) * d]; }; return [cut(a), cut(e)]; });
    const mx = P.reduce((t, p) => t + p[0], 0) / P.length, my = P.reduce((t, p) => t + p[1], 0) / P.length, k = R(0.7, 1.06), E = [];
    P.forEach((p, i) => { const e = P[(i + 1) % P.length], L = hypot(e[0] - p[0], e[1] - p[1]), m = max(2, round(L / 0.13)); for (let j = 0; j < m; j++) { const f = (j + (j ? R(-0.2, 0.2) : 0)) / m, x = p[0] + (e[0] - p[0]) * f, y = p[1] + (e[1] - p[1]) * f, l = hypot(x - mx, y - my) || 1, g = R(0.006) + (j || R() < 0.7 ? 0 : R(0.02, 0.05)); E.push([x - ((x - mx) / l) * g, y - ((y - my) / l) * g]); } });
    const v = R(-7, 7), a = R(TAU), w = Math.sqrt(area(P)) * 0.75, sag = R(0.08, 0.28); trace(E); c.fillStyle = `rgb(${(128 * k + v) | 0},${(116 * k + v) | 0},${(105 * k + v * 0.7) | 0})`; c.fill(); c.save(); c.clip();
    const g = c.createLinearGradient(mx - cos(a) * w, my - sin(a) * w, mx + cos(a) * w, my + sin(a) * w); g.addColorStop(0, `rgba(222,204,176,${sag * 0.6})`); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(12,9,7,${sag})`); c.fillStyle = g; c.fillRect(mx - 3, my - 3, 6, 6);
    c.restore(); worn(c, E, R, 1, 0.03); c.save(); trace(E); c.clip();
        if (w > 0.7 && R() < 0.55) { const i = R(E.length) | 0, A = E[i], B = E[(i + (E.length >> 1) + round(R(-3, 3)) + E.length) % E.length]; c.lineWidth = R(0.012, 0.03); c.strokeStyle = 'rgba(16,12,9,.85)'; c.beginPath(); c.moveTo(...A); for (let j = 1; j < 9; j++) c.lineTo(A[0] + ((B[0] - A[0]) * j) / 9 + R(-0.05, 0.05), A[1] + ((B[1] - A[1]) * j) / 9 + R(-0.05, 0.05)); c.lineTo(...B); c.stroke(); }
    c.restore();
  }
  // ochre and slate in it, from patches as wide as a flag down to the grain
  c.save(); c.imageSmoothingEnabled = true; for (const [cell, a] of [[1.3, 0.24], [0.45, 0.15], [0.16, 0.12], [0.06, 0.12], [0.028, 0.14]]) {
    const m = round(20 / cell), q = paint(m), d = q.createImageData(m, m); for (let i = 0; i < d.data.length; i += 4) { const v = R(20, 225), w = R(-22, 26); d.data[i] = v + w; d.data[i + 1] = v; d.data[i + 2] = v - w; d.data[i + 3] = 255; } q.putImageData(d, 0, 0);
    c.save(); c.translate(LX / 2, LY / 2); c.rotate(R(TAU)); c.globalCompositeOperation = 'overlay'; c.globalAlpha = a; c.drawImage(q.canvas, -10, -10, 20, 20); c.restore(); } c.restore();
  for (let i = 0; i < 60000; i++) { c.fillStyle = R() < 0.6 ? `rgba(22,17,14,${R(0.06, 0.26)})` : `rgba(210,190,160,${R(0.03, 0.14)})`; c.fillRect(R(LX), R(LY), R(0.005, 0.022), R(0.005, 0.016)); }
  const m = lit(stone(c, 2.6), 'vigil broken'); m.userData.keep = true; m.roughness = 0.7; m.color.setRGB(1.34, 1.36, 1.38); return (once.broken = m);
}
// Wax that has run out over the flags and set: thick and pale in the middle, thin and grey where it stopped
function pools() {
  if (once.pools) return once.pools;
  const S = 384, c = paint(S), R = rng(811), B = [], blob = (x, y, r) => B.push([x, y, r * r]);
  for (let i = 0; i < 9; i++) blob(R(-0.5, 0.35), R(-0.3, 0.3), R(0.1, 0.2));
  for (const [x, y, a, l] of [[0.2, 0.1, 0.25, 0.62], [0.1, 0.25, 1.1, 0.5], [0.3, -0.1, -0.4, 0.5], [-0.4, 0.2, 2.2, 0.45], [-0.45, -0.1, 3.4, 0.35], [0, -0.25, -1.3, 0.4]]) for (let t = 0; t <= 1; t += 0.09) { const b = a + 0.7 * sin(t * 4 + a); blob(x + cos(b) * l * t, (y + sin(b) * l * t) * 0.95, 0.085 * (1 - 0.6 * t) + 0.035 * (t > 0.9)); }
  for (let i = 0; i < 6; i++) blob(R(-0.85, 0.85), R(-0.8, 0.8), R(0.02, 0.035));
  const d = c.createImageData(S, S), ease = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = (i / S) * 2 - 1, y = (j / S) * 2 - 1; let f = 0; for (const [u, v, q] of B) f += q / ((x - u) ** 2 + (y - v) ** 2 + 1e-4); f *= 1 + 0.12 * sin(x * 21 + 3 * sin(y * 9)) * sin(y * 17); const o = (j * S + i) * 4, thick = ease(1.1, 4.5, f), lip = ease(1, 1.25, f) * (1 - ease(1.25, 1.9, f)), vein = 0.93 + 0.07 * sin(f * 5 + x * 9), k = (0.66 + 0.34 * thick + 0.16 * lip) * vein; d.data[o] = 206 * k; d.data[o + 1] = 193 * k; d.data[o + 2] = 170 * k; d.data[o + 3] = 255 * ease(0.96, 1.12, f) * (0.72 + 0.28 * thick) * ease(1, 0.93, max(abs(x), abs(y))); }
  c.putImageData(d, 0, 0); const m = lit(stone(c, 1.6, true), 'vigil pools'); m.userData.keep = true; m.roughness = 0.34; m.polygonOffsetFactor = -3; return (once.pools = m);
}
// The ring in the floor: narrow courses between fine grooves, and two rings of writing
function medal() {
  if (once.medal) return once.medal;
  const c = paint(1024), R = rng(404), arc = (r) => { c.beginPath(); c.arc(0, 0, r, 0, TAU); }; c.translate(512, 512); c.scale(512, 512); c.fillStyle = '#6b5f53'; arc(0.995); c.fill();
  for (const [r0, r1, n] of [[0.885, 0.985, 30], [0.67, 0.865, 20], [0.465, 0.575, 14], [0.13, 0.325, 6]]) for (let i = 0, a = R(TAU); i < n; i++) { const b = a + (TAU / n) * 0.985, v = R(0.9, 1.08) * (r0 > 0.8 ? 1.12 : 0.94); c.beginPath(); c.arc(0, 0, r1, a, b); c.arc(0, 0, r0, b, a, true); c.closePath(); c.fillStyle = `rgb(${(128 * v) | 0},${(115 * v) | 0},${(101 * v) | 0})`; c.fill(); c.lineWidth = 0.005; c.strokeStyle = 'rgba(20,15,12,.6)'; c.stroke(); const m = round(8 + 60 / n), on = (q, l) => { const t = a + ((b - a) * l) / m, d = q + R(-0.004, 0.004); return [cos(t) * d, sin(t) * d]; }; worn(c, [...Array.from({ length: m + 1 }, (_, l) => on(r1 - 0.004, l)), ...Array.from({ length: m + 1 }, (_, l) => on(r0 + 0.004, m - l))], R, 0.276, 0.15); a += TAU / n; }
  c.save(); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgb(118,106,93)'; c.beginPath(); c.arc(0, 0, 0.45, 0, TAU); c.arc(0, 0, 0.33, 0, TAU, true); c.fill(); c.restore();
  for (const [r, w] of [[0.99, 0.012], [0.875, 0.018], [0.66, 0.016], [0.585, 0.014], [0.455, 0.012], [0.335, 0.014], [0.29, 0.008]]) { c.lineWidth = w; c.strokeStyle = 'rgba(17,12,10,.62)'; arc(r); c.stroke(); c.lineWidth = w * 0.6; c.strokeStyle = 'rgba(214,190,150,.42)'; arc(r + w * 0.75); c.stroke(); arc(r - w * 0.75); c.strokeStyle = 'rgba(214,190,150,.2)'; c.stroke(); }
  for (const [r, n, h] of [[0.395, 74, 0.032]]) for (let i = 0; i < n; i++) { const w = h * 0.55, L = []; for (let k = 0; k < 3; k++) L.push([R(-h, h), R(-w, w), R(-h, h), R(-w, w)]); L.push([-h, 0, h, 0]); for (const [col, o] of [['rgba(16,12,9,.8)', 0], ['rgba(210,180,136,.35)', 0.004]]) { c.save(); c.rotate((i / n) * TAU); c.translate(r + o, o); c.lineWidth = 0.0065; c.strokeStyle = col; c.beginPath(); for (const [x, y, X, Y] of L) { c.moveTo(x, y); c.lineTo(X, Y); } c.stroke(); c.restore(); } }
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
  // so many flames stand along this walk that each gives the floor less
  let near = (q) => q; Object.defineProperty(w, 'near', { configurable: true, get: () => near, set(f) { near = (q) => f(q).map(([x, y, z, s]) => [x, y, z, s * 0.17]); } });
  const dim = (L) => { for (const l of L) if (!l.vigil && l[5] !== 0xffa850) { l[3] *= 0.3; l.vigil = true; } }; dim(w.lamps); dim(w.glints); // each candle's own pool, too
  let left = 120; // the models are put up after the stage has been
  w.anim.push(() => {
    if (left-- <= 0) return;
    w.g.traverse((m) => {
      if (!m.isMesh || m.userData.vigil) return;
      const own = m.material?.customProgramCacheKey?.(), key = own === 'hall flags' ? 'flags' : own === 'hall rings' && !m.isInstancedMesh ? 'rings' : m.isInstancedMesh && m.geometry.type === 'PlaneGeometry' && m.material?.isMeshStandardMaterial ? 'spill' : m.name === 'bands' || m.name === 'broken' || m.name === 'pools' ? m.name : m.parent?.name;
      if (LOOK[key]) { m.material = key === 'rings' ? medal() : skin(m.material, key); if (key === 'spill') { delete skins.spill; m.material.userData.keep = false; } m.userData.vigil = true; }
      else if (!m.isInstancedMesh && m.material?.isMeshStandardMaterial && m.geometry.attributes.color && !m.material.transparent && !own?.startsWith('hall ')) { m.material = skin(m.material, 'kit'); delete skins.kit; m.material.userData.keep = false; m.userData.vigil = true; }
    });
  });
  sky(w);
  // the common sea of cloud lies too high for this drop: it is out of sight for as long as this place stands
  const sea = []; w.anim.push(() => { if (!sea.length && w.g.parent) { let top = w.g; while (top.parent) top = top.parent; top.traverse((m) => { if (m.isMesh && m.material?.isShaderMaterial && m.renderOrder >= 5 && m.renderOrder < 5.65 && /uniform vec3 hor/.test(m.material.fragmentShader)) sea.push([m, m.visible]); }); } for (const [m] of sea) m.visible = false; });
  w.g.addEventListener('removed', () => { for (const [m, was] of sea) m.visible = was; sea.length = 0; });
}
// Moonlit cloud all round, and mist lying in the drop
const MISTS = [];
function sky(w) {
  const more = { transparent: true, depthWrite: false, fog: false }, moon = new T.Vector3(-0.72, 0.21, -0.66).normalize();
  const dome = new T.Mesh(new T.SphereGeometry(1, 48, 32), new T.ShaderMaterial({ ...more, side: T.BackSide, uniforms: { N: NOISE, t: w.time, M: { value: moon } },
    vertexShader: 'varying vec3 v; void main(){ v=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=vec4(p.xy,p.w*.99999,p.w); }',
    fragmentShader: `varying vec3 v; uniform sampler2D N; uniform float t; uniform vec3 M;
    float g(vec2 q){ return textureLod(N,q,0.).r; } float p(vec2 q){ return 1.-abs(2.*g(q)-1.); }
    // the upper edge of a row of round heads, one to each unit of x, "many" of them all the way round
    float heads(float x,float many){ float i=floor(x), m=0.; for(int j=-1;j<2;j++){ float s=i+float(j), r=fract(sin(mod(s,many)*12.9898+many)*4375.85), R=.48+.42*fract(r*7.31), e=x-s-.5-.5*(r-.5); m=max(m,sqrt(max(R*R-e*e,0.))); } return m; }
    // q.x goes round once in 1, so every layer meets itself behind him
    float f(vec2 q){ vec2 w=vec2(0.,.02*(g(q*vec2(5.,4.))-.5)); q+=w; return g(q*vec2(2.,1.2)+.13)*.44+g(q*vec2(5.,3.)+.41)*.28+p(q*vec2(9.,5.5)+.2)*.16+p(q*vec2(21.,13.)+.6)*.08+p(q*vec2(47.,30.))*.04; }
    void main(){ vec3 d=normalize(v); float h=d.y; vec2 q=vec2(atan(d.x,-d.z)/6.2831853+t*.00006,h*.27/(.8+.4*abs(h)));
      float moon=max(dot(d,M),0.), side=smoothstep(.62,.97,moon), low=1.-smoothstep(-.02,.36,h), n=f(q), lit=clamp((n-f(q+vec2(-.006,.010)))*6.+.42,0.,1.);
      vec3 c=mix(vec3(.0095,.0160,.0310),vec3(.056,.078,.110),clamp(low*.72+.32*side,0.,1.));
      // soft heaps of it, with the moon on their shoulders; hardly any overhead
      float cloud=smoothstep(.50-.08*side,.80-.10*side,n)*mix(.05,.85,max(side,low*low*.4)), day=.16+.50*side+.22*low; c=mix(c,max(c*.86,mix(vec3(.040,.055,.080),vec3(.20,.25,.31),lit*smoothstep(.44,.66,n))*day),cloud*.8);
      c*=1.-.45*smoothstep(.2,.8,side)*smoothstep(-.02,.05,h);
      // and a sea of it from the horizon down: rows of round heads, each row nearer, lower and larger than the last
      for(int i=0;i<8;i++){ float k=float(i), wide=.055+.034*k, many=floor(6.2831853/wide), x=(q.x+.137*k)*many+t*.004;
        float n1=g(vec2(q.x*many*.21,h/wide*.21*1.0+k*.31)), n2=g(vec2(q.x*many*.62,h/wide*.62+k*.17));
        float top=.012-.034*k-.0105*k*k+wide*(.62*heads(x+(n1-.5)*.5,many)+.17*heads(x*3.+(n2-.5)*.6,many*3.)-.45)+wide*.16*(n2-.5), in_=(top-h)/wide;
        float light=clamp(1.02-in_*.95+(n1-.5)*1.1+(n2-.5)*1.3,0.,1.), mist=1.-k/9.;
        vec3 row=mix(mix(vec3(.038,.052,.078),vec3(.070,.092,.128),mist),vec3(.150,.190,.250)*(.75+.5*side),light*light);
        c=mix(c,row,smoothstep(-.05,.16,in_+(n2-.5)*.22)*(i==0?.8:.95)); }
      c+=vec3(.13,.18,.22)*pow(moon,80.)*(.2+cloud);
      gl_FragColor=vec4(c,clamp(low*1.15+.75*side+cloud*.5,.62,1.));
      #include <colorspace_fragment>
    }` }));
  // heaps of mist in the drop, each facing the eye and gone at its own edge: [right of the walk, along it, height, size]
  const heaps = [...MISTS, [8.6, 17, -9, 8], [11, 22, -6, 8], [15, 34, -7, 13], [12, 42, -6, 12], [18, 50, -4, 15], [-10, 20, -8, 10], [-22, 14, -6, 11], [-9, 42, -7, 12], [7.6, -4, -12.5, 5]];
  const Q = new T.InstancedBufferGeometry(); Q.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); Q.setIndex([0, 1, 2, 0, 2, 3]); Q.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(heaps.flatMap(([a, n, y, k]) => { const [x, z] = W(a, n); return [x, y, z, k]; })), 4)); Q.instanceCount = heaps.length;
  const puffs = new T.Mesh(Q, new T.ShaderMaterial({ ...more, uniforms: { N: NOISE, t: w.time }, vertexShader: 'attribute vec4 at; varying vec2 u; varying float far; varying float id; void main(){ u=position.xy; id=float(gl_InstanceID)*.37; vec4 v=viewMatrix*vec4(at.xyz,1.); v.xy+=position.xy*at.w*vec2(1.25,.8); far=-v.z; gl_Position=projectionMatrix*v; }',
    fragmentShader: `varying vec2 u; varying float far; varying float id; uniform sampler2D N; uniform float t; void main(){ vec2 q=u*.16+id; float a=texture2D(N,q+t*.002).r, b=texture2D(N,q*2.6+a*.25-t*.003).r, c=texture2D(N,q*6.+b*.2).r, n=a*.5+b*.32+c*.18, r=length(u), body=smoothstep(1.,.15,r+(.5-n)*.9);
      float s=clamp((n-texture2D(N,q+vec2(.02,-.03)).r*.5-.25)*2.4+.45+.3*u.y,0.,1.); gl_FragColor=vec4(mix(vec3(.055,.070,.095),vec3(.27,.31,.37),s),body*.62*smoothstep(5.,16.,far));
      #include <colorspace_fragment>
    }` })); puffs.frustumCulled = false; puffs.renderOrder = 5.95; puffs.name = 'glow'; w.g.add(puffs);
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
