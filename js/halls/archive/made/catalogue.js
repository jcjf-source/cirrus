// Keep It Dark and The Catalogue, finished. One builder owns this file, its neighbours catalogue-*.js and ../catalogue.js. The tools these
// two levels share are in catalogue-tools.js, the heroes in catalogue-drum.js and catalogue-type.js. How it works: README.md.
import * as M from './catalogue-tools.js';
import { drum, altar } from './catalogue-drum.js';
import { gallery, rails, sort } from './catalogue-type.js';
const { KIT, INK, E, S, sides, at, polar } = M;

// the cards that hang over the wells are written on: a file, not a bed sheet
const page = (k, p, a, y, w, h, kind) => KIT.page(k, p, a, y, w, h, kind === 'blank' ? 'print' : kind);
const shared = { page, contents: M.contents, cabinet: KIT.cabinet, desk: KIT.desk, prop: M.prop, pool: M.pool, sort };
const level = (o) => ({ ...o, pieces: M.benched({ ...shared, ...o.pieces }), rooms: M.benched(o.rooms), roads: M.benched(o.roads) });

/* ---------- floors: no two rooms of a level share one ---------- */
const FLAG = ['flag', INK.flag], INKED = ['ink', INK.ink.map((v) => v * 0.4)];
const cells = (P, s, f) => { const x = P.map((q) => q[0]), z = P.map((q) => q[1]), X = Math.min(...x), Z = Math.min(...z), nx = Math.ceil((Math.max(...x) - X) / s), nz = Math.ceil((Math.max(...z) - Z) / s); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const Q = M.clip(P, [X + i * s, Z + j * s], [X + (i + 1) * s, Z + (j + 1) * s]); if (Q.length > 2) f(Q, i, j, [X + (i + 0.5) * s, Z + (j + 0.5) * s]); } };
const inside = (P, [x, z]) => { let c = false; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if (p[1] > z !== q[1] > z && x < ((q[0] - p[0]) * (z - p[1])) / (q[1] - p[1]) + p[0]) c = !c; }); return c; };
// worn flags of two stones, laid like the squares of a board
const chequer = (k, P, s = 2.2) => cells(P, s, (Q, i, j) => k.floor(Q, 0.0135, ['flag', (i + j) % 2 ? INK.flag : INK.flag.map((v) => v * 0.56)], { tone: 0.94 + 0.14 * M.pick(i, j) }));
// Plates of cast type let into a floor, where W says so. Their picture is four by four
function plates(k, P, s, want) { cells(P, s, (Q, i, j, m) => { if (Q.length !== 4 || !want(i, j, m)) return; const g = s / 2 - 0.05, u = (Math.floor(M.pick(i, j, 3) * 3) * 1) / 4, v = (Math.floor(M.pick(j, i, 5) * 3) * 1) / 4, at0 = (x, z) => [m[0] + x, k.y + 0.02, m[1] + z]; k.card([at0(-g, g), at0(g, g), at0(g, -g), at0(-g, -g)], [u, v, u + 0.5, v + 0.5], ['dies', [0.3, 0.26, 0.195]], 0.9 + 0.2 * M.pick(i, j)); for (const [x, z, w, d] of [[0, g + 0.05, s, 0.1], [g + 0.05, 0, 0.1, s]]) k.box([m[0] + x, m[1] + z], w, d, 0.004, 0.017, M.OLD); }); }
// The track of the moving shelves, sunk flush in a floor: two worn heads of steel in dark grooves, bent about o
function track(k, P, o, r, from, to, gauge = 2.6) { const n = Math.ceil(((to - from) * Math.PI * r) / 180 / 1.3), R = M.inset(P, 0.5); for (let i = 0; i < n; i++) { const a = from + ((to - from) * i) / n, b = from + ((to - from) * (i + 1)) / n; if (![a, b].every((t) => [-1, 0, 1].every((s) => inside(R, polar(o, r + s * (gauge / 2 + 0.2), t))))) continue; for (const s of sides) { const e = r + (s * gauge) / 2; for (const [w, y, c] of [[0.34, 0.0165, M.IRON], [0.11, 0.0205, ['iron', INK.steel.map((v) => v * 1.5)]]]) k.floor([polar(o, e - w / 2, a), polar(o, e + w / 2, a), polar(o, e + w / 2, b), polar(o, e - w / 2, b)], y, c); } if (i % 2) k.floor([polar(o, r - gauge / 2, a), polar(o, r + gauge / 2, a), polar(o, r + gauge / 2, a + (b - a) * 0.2), polar(o, r - gauge / 2, a + (b - a) * 0.2)], 0.0155, M.IRON); } }
// standing ink where the stone has sunk
function puddle(k, p, r) { const o = M.pick(...p) * 9, edge = (q, n) => Array.from({ length: n }, (_, i) => { const t = (i / n) * M.TAU; return polar(p, r * q * (1 + 0.2 * Math.sin(2 * t + o) + 0.11 * Math.sin(3 * t + o * 2) + 0.05 * Math.sin(5 * t + o)), (i / n) * 360); }); for (const [q, y, v] of [[1.24, 0.0165, 0.62], [1.14, 0.0175, 0.42], [1.05, 0.0185, 0.24]]) k.floor(edge(q, 40), y, ['flag', INK.flag], { tone: v }); k.floor(edge(0.97, 48), 0.0195, INKED); } // wet stone round it, darker towards the ink
// what the day left: candles [x, z, how many], sheets [x, z, how many, how far], books [x, z, how many]
function strew(k, { wax = [], sheets = [], books = [] }) { for (const [x, z, n] of wax) M.candles(k, [x, z], n); for (const [x, z, n, r] of sheets) M.litter(k, [x, z], n, r ?? 1.4); for (const [x, z, n] of books) M.dropped(k, [x, z], n ?? 4); }
// The bridges: candles that ran down along the kerb, a sheet or two the draught left
const road = (k, b) => { const a = M.angle(b.A, b.C) + E; let j = Math.floor(M.pick(...b.A) * 9); for (const [l, h, y, z] of b.parts) if (y === z && h - l > 5) for (let s = l + 3; s < h - 2; s += 11.5, j++) { const e = j % 2 ? 1 : -1, q = at(b.A, a, e * (b.w - 0.62), -s); M.candles(k, q, 2 + (j * 3) % 4, j, y); if (j % 3 === 1) M.litter(k, at(b.A, a, -e * b.w * 0.4, -s - 4), 3, 1.1, j, y + 0.03); if (j % 4 === 2) M.dropped(k, at(b.A, a, -e * (b.w - 0.95), -s - 1.6), 3, j, y); } };
const ways = (n) => Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`p-a${n}-${i + 1}`, road]));

/* ---------- Keep It Dark: a hall that lives on its candles, everything in it filed ---------- */
// A round floor: boards in squares, a red line between two of brass along its edge, and rings of cast type round the altar
function rings(k, p, P, w) {
  M.parquet(k, M.inset(P, w - 0.1)); M.hem(k, P, w - 0.1, w + 0.06, 0.02, M.OLD, 0.02); M.hem(k, P, w + 0.5, w + 0.56, 0.019, M.OLD); M.hem(k, P, w + 0.56, w + 0.7, 0.018, ['lacquer', INK.red]); M.hem(k, P, w + 0.7, w + 0.76, 0.019, M.OLD);
  const o = [120, -34], ring = (r, d, y = 0.022) => k.ring(o, r, d, y - 0.02, 0.02, M.OLD); k.floor(M.ringed(o, 10, 64), 0.0155, FLAG); for (const [r, d] of [[10.06, 0.12], [8.5, 0.07], [5.86, 0.07], [3.2, 0.05]]) ring(r, d);
  for (let i = 0; i < 16; i++) { const a = i * 22.5, b = a + 22.5; if (i % 4 === 0) { M.sector(k, o, 5.92, 8.4, a + 1.2, b - 1.2, 0.018, [0, 0, 2, 1], ['grate', INK.grate], 0.95); } else if (i % 2) for (const [r0, r1, v] of [[5.92, 7.12, 0], [7.16, 8.4, 1]]) M.sector(k, o, r0, r1, a + 1.2, b - 1.2, 0.018, [((i * 3) % 4) / 4, ((i + v) % 4) / 4, ((i * 3) % 4) / 4 + 0.5, ((i + v) % 4) / 4 + 0.25], ['dies', [0.26, 0.225, 0.17]]); const A = polar(o, 5.86, a), Z = polar(o, 8.46, a); k.bar(A, Z, 0.07, 0.004, 0.018, M.OLD); }
}
const dark = {
  'drawer-entry'(k, p) { // a quay of wet flags; the water stands in it
    const P = p.outline, w = M.rim(k); k.floor(P, 0.012, FLAG); M.hem(k, P, w - 0.2, w + 0.5, 0.016, ['ashlar', INK.stone]); M.hem(k, P, w + 0.5, w + 0.56, 0.02, M.OLD, 0.02); for (const [x, z, r] of [[-151, -127, 2.1], [-168.4, -128.6, 1.5], [-146.6, -138.5, 1.2], [-169, -141, 1.1]]) puddle(k, [x, z], r);
    M.lights(k, [-160, -163], 0, 3, 13, 5.2, { h: 23, pages: [0, 2] }); for (const z of [-149, -138, -127]) M.sconce(k, [-175.9, z], E, 4.4, 2);
    strew(k, { wax: [[-179.6, -121.4, 5], [-141, -155, 6], [-146.4, -121, 4], [-175.4, -153.8, 5], [-154.4, -155.2, 3], [-165.6, -155, 4]], sheets: [[-156.4, -141, 4], [-164.6, -133, 5, 1.8], [-150.6, -146, 4], [-157, -152.6, 4]], books: [[-151.4, -152.8], [-174.4, -124, 3]] });
  },
  'slip-sorting-hall'(k, p) { // small squares of oak, a stone path round the pools
    const P = p.outline, w = M.rim(k); M.parquet(k, M.inset(P, w - 0.1), 1.45, 0.013, INK.plank); k.floor(M.box2([-155.5, 38], 23.4, 7.6, 0), 0.0165, FLAG); M.hem(k, P, w, w + 0.14, 0.019, ['lacquer', INK.red]);
    M.proofs(k, [-181, k.y + 6.2, -9], [-166, k.y + 6.2, -9.4], 1.3, 7); for (const x of [-181, -166]) { k.box([x, -9.2], 0.24, 0.24, 0, 6.5, M.IRON); k.box([x, -9.2], 0.7, 0.7, 0, 0.2, M.STEEL); }
    strew(k, { wax: [[-181, 40.6, 6], [-155.4, 38, 6], [-143.4, 41, 5], [-167.6, 41, 4], [-128, 18, 5], [-139, 41, 5], [-180.6, 6.4, 4], [-127.6, -8.6, 4], [-137, 33.4, 3]], sheets: [[-170, 9, 6, 2], [-170.4, 25, 6, 1.8], [-149, 12, 3, 2], [-155.6, 33, 4], [-137.6, 24, 5], [-158, 21, 3, 2]], books: [[-170.6, 1.6, 5], [-172, 21.6, 4], [-136.8, 18.6, 4], [-144, -7.8, 4]] });
  },
  'card-bridge-deck'(k, p) { // long boards over the wells, iron between them
    const P = p.outline, w = M.rim(k); plain(k, M.inset(P, w - 0.1), 3, 70); M.hem(k, P, w - 0.15, w + 0.2, 0.019, M.IRON, 0.019); for (const s of sides) k.floor(M.box2([-42 + s * 15.4, 145.8], 9.6, 2.6, 0), 0.0165, ['grate', INK.grate]); k.floor(M.box2([-42, 118], 30, 2.2, 0), 0.0165, ['grate', INK.grate]);
    M.lights(k, [-38, 105], 0, 1, 12, 4.6, { h: 19 });
    strew(k, { wax: [[-67, 124.4, 6], [-16.6, 113.6, 5], [-42, 153.6, 6], [-49.4, 149.6, 4], [-34.8, 149.6, 4], [-16.8, 142.4, 4], [-67.4, 142, 5], [-51.5, 112.8, 3]], sheets: [[-47, 139.4, 5, 2], [-30, 129, 4, 2], [-56, 126.4, 4, 2], [-40, 121.6, 4, 2]], books: [[-59, 113.6], [-22.6, 124, 4], [-43.4, 147.4, 5]] });
  },
  'tab-vault'(k, p) { // the closet flooded once, and the ink never quite left
    const P = p.outline; k.floor(P, 0.0125, ['flag', INK.flag.map((v) => v * 0.72)]); for (const [x, z, r] of [[-42.6, 197, 2.6], [-46.4, 206.4, 1.5], [-37, 203.4, 1.3], [-39, 192, 1.7], [-48, 193, 1.1]]) puddle(k, [x, z], r);
    strew(k, { wax: [[-52.4, 190, 5], [-31.6, 190.4, 5], [-47.4, 208.2, 4], [-36.4, 208, 4]], sheets: [[-44.4, 201.6, 7, 2], [-37.6, 197, 6, 1.8]], books: [[-49, 200, 6], [-35.4, 206, 5], [-46, 189.6, 4]] });
  },
  'drum-overlook'(k, p) { // two stones by turns: from here the drum is first seen
    const P = p.outline, w = M.rim(k); chequer(k, M.inset(P, w - 0.1)); M.hem(k, P, w - 0.12, w + 0.1, 0.019, M.OLD, 0.019);
    for (const z of [98, 107, 116, 125]) M.sconce(k, [131.9, z], E, 4.6, 2);
    strew(k, { wax: [[88.4, 91.4, 6], [88.6, 132.4, 5], [106.4, 131.8, 4], [122, 132, 5], [129.8, 91.6, 5], [88.4, 104, 4], [130, 121.4, 4], [98, 91, 3]], sheets: [[99.6, 125.4, 6, 1.8], [115, 125.4, 5, 1.8], [104, 103, 3, 2], [124.6, 104, 4], [120, 118, 3, 2]], books: [[92.6, 125.6, 5], [121.8, 127.4, 4], [128, 112.6, 4], [92, 96.6, 4]] });
  },
  'index-exit'(k, p) { // a path of flags between boards, up to the gate
    const P = p.outline, w = M.rim(k); plain(k, M.inset(P, w - 0.1), 9, 40); k.floor(M.box2([120, -158], 9.4, 38, 0), 0.0165, FLAG); for (const s of sides) k.box([120 + s * 4.7, -158], 0.14, 37.6, 0, 0.02, M.OLD); plates(k, M.box2([120, -153], 8.8, 4.4, 0), 2.2, () => true);
    for (const s of sides) for (const z of [-166, -156, -146]) M.sconce(k, [120 + s * 14.9, z], s * E, 4.4, 2);
    strew(k, { wax: [[104.6, -141.4, 5], [135.4, -141.4, 5], [104.8, -172, 5], [135, -172, 6], [128, -175, 3], [112, -175, 3]], sheets: [[126.6, -160.4, 6, 1.8], [113.6, -147, 5, 1.6], [128, -147, 4], [120, -164.6, 3]], books: [[107.4, -161, 5], [132.4, -159, 4], [131, -144.6, 3]] });
  },
  'altar-rotunda'(k, p) {
    const w = M.rim(k); rings(k, p, p.outline, w);
    M.lights(k, [156, -34], E, 5, 12.64, 4.4, { h: 30, pages: [0, 4] }); for (const s of sides) M.lights(k, [139, -34 + s * 39], s > 0 ? S : 0, 1, 13.5, 4.6, { h: 27, pages: s < 0 ? [0] : [] });
    // cranes over the north rim: a page on one, a fire on the other
    for (const [x, a, l] of [[132.25, -0.5, 7]]) { const q = M.jib(k, at([x, -73], 0, 0, 1.6), a, 17.6, l, 1.5, 0.6); M.firepan(k, q, 17.9, 7.6, 0.9, 1.8); }
    for (const [x, z, n] of [[134.6, -46.6, 6], [135.2, -21.2, 5], [98.6, -57.6, 4], [93.4, -34.6, 6], [92.6, -40.4, 4], [106.5, -5.6, 5], [131.5, -5.2, 4], [146.8, -20, 4], [110, -61.2, 4], [149.2, -42, 5], [94.5, -18, 5]]) M.candles(k, [x, z], n);
    M.dropped(k, [98.8, -39.2], 4); M.dropped(k, [147.6, -26], 3); M.litter(k, [131, -33.4], 5, 2.2); M.litter(k, [103.6, -51.6], 5, 1.4); M.litter(k, [96, -22.6], 4, 1.3); M.litter(k, [133.6, -24], 3, 1.4);
  },
};

/* ---------- The Catalogue: shelves on rails under the floor, and an alphabet of brass ---------- */
// Boards all one way from wall to wall: nothing on them may pass for a lane. Here and there one was replaced
// turn, wide: they run askew, and wider than the boards of a bridge
function plain(k, P, seed, n = 90, turn = 0, wide = 1) {
  const c = Math.cos(turn), d = Math.sin(turn), to = ([x, z]) => [x * c + z * d, z * c - x * d], from = ([u, v]) => [u * c - v * d, u * d + v * c], L = k.lot('plank'), h = 0.3 * wide;
  const lay = (Q, y, tone) => { if (k.muted) return; const id = Q.map((q) => { const [u, v] = to(q); return L.v([q[0], k.y + y, q[1]], [0, 1, 0], INK.plank, tone, u / wide, v / wide); }); for (let i = 1; i < id.length - 1; i++) { const [A, B, D] = [Q[0], Q[i], Q[i + 1]]; if ((B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]) < 0) L.t(id[0], id[i], id[i + 1]); else L.t(id[0], id[i + 1], id[i]); } };
  const R = P.map(to), x = R.map((q) => q[0]), z = R.map((q) => q[1]), X = Math.min(...x), Z = Math.min(...z), dx = Math.max(...x) - X, dz = Math.max(...z) - Z; lay(P, 0.013, 1);
  for (let i = 0; i < n; i++) { const u = X + dx * M.pick(i, seed), v = h * Math.round((Z + dz * M.pick(seed, i)) / h), Q = M.clip(R, [u, v + 0.006], [u + (2.4 + 2 * M.pick(i, 7)) * wide, v + h - 0.006]); if (Q.length > 2) lay(Q.map(from), 0.0145, 0.72 + 0.5 * M.pick(i, 3, seed)); }
}
const file = {
  'alpha-entry'(k, p) { // the tracks of the moving shelves come up here, and vanish under the far wall
    const P = p.outline, w = M.rim(k); k.floor(P, 0.012, FLAG); plain(k, M.inset(P, w + 1.2), 2, 60); M.hem(k, P, w + 1.1, w + 1.24, 0.02, M.OLD, 0.02); for (const r of [34, 49]) track(k, M.inset(P, w), [216, 78], r, -80, 40);
    for (const z of [32, 42, 52]) M.sconce(k, [216.9, z], E, 4.6, 2);
    strew(k, { wax: [[182.6, 33.4, 5], [182.6, 46.4, 5], [214, 25.4, 6], [213.4, 58.8, 5], [199, 25, 3]], sheets: [[204, 47, 5, 1.8], [195, 34, 4, 2], [209, 33, 4], [191, 52, 3]], books: [[213, 36.6, 5], [207.6, 26.4, 4], [213.6, 49, 3]] });
  },
  'filing-gallery-s'(k, p) { // the aisle straddles the tracks
    const P = p.outline, w = M.rim(k); plain(k, M.inset(P, w - 0.1), 7, 80); for (const z of [85, 104]) track(k, M.inset(P, w), [110, z + 900], 900, -2.4, 2.4, 3); M.hem(k, P, w - 0.14, w + 0.08, 0.0195, M.OLD, 0.0195);
    for (const x of [91, 100, 110, 120, 129]) M.sconce(k, [x, 111.9], S, 4.6, 2);
    strew(k, { wax: [[89.4, 75.2, 5], [136.4, 76, 6], [97.4, 75.4, 4], [115.4, 75.2, 5], [84, 112, 5], [83.4, 85.6, 4], [122.6, 75.6, 3], [129.4, 109.6, 4]], sheets: [[117, 89, 5, 2.2], [101, 99, 4, 2.2], [96, 81, 5, 1.6], [126, 104, 4], [108, 109, 5, 1.6]], books: [[105, 78.6, 5], [95.4, 109.4, 5], [117.6, 109.6, 4], [130.4, 82, 4]] });
  },
  'index-loft-n'(k, p) { // boards run north; iron grates show the tracks below
    const P = p.outline, w = M.rim(k); k.floor(M.inset(P, w - 0.1), 0.013, ['plank', INK.plank], { turn: true }); for (const s of sides) k.floor(M.box2([92 + s * 21.4, -60], 4.4, 15.4, 0), 0.0165, ['grate', INK.grate]); M.hem(k, P, w - 0.14, w + 0.2, 0.0195, ['walnut', INK.umber], 0.0195);
    M.lights(k, [126, -69], E, 2, 12, 4.4, { h: 21, pages: [0] }); for (const s of sides) for (const x of [12.6, 21]) M.sconce(k, [92 + s * x, -77.9], 0, 4.4, 2);
    strew(k, { wax: [[67, -82, 5], [117, -50, 6], [82, -82, 4], [102, -82, 4], [84.6, -41.4, 4], [66.8, -58, 5], [117, -80, 4], [107, -41.4, 3]], sheets: [[81, -73.6, 5, 1.5], [103, -73.6, 6, 1.5], [88, -57, 3, 2.4], [98, -65, 3, 2]], books: [[82.6, -76.4, 5], [102.4, -77, 4], [112.6, -63, 4], [72, -63.6, 4]] });
  },
  'card-vault'(k, p) { // a strongroom: plates of type from wall to wall
    const P = p.outline, w = M.rim(k); k.floor(P, 0.0125, ['flag', INK.flag.map((v) => v * 0.8)]); plates(k, M.box2([92, -128.4], 13.2, 17.6, 0), 2.2, () => true);
    for (const [s, y0, y1] of [[-1, 3.1, 7.4], [1, 3.1, 7.4]]) { const V = M.local(k, [92, -138.2], 0); M.slack(k, V(s * 5.4, y1), V(-s * 5.4, y0), 0.9, M.B, 0.62); for (const [x, y] of [[s * 5.4, y1], [-s * 5.4, y0]]) k.spindle(V(x, y, -0.5), V(x, y, 0.14), [[0.26, 0], [0.26, 0.4], [0.12, 0.6], [0.16, 1], [0, 1]], M.B, { n: 12 }); }
    { const V = M.local(k, [92, -138], 0); k.box([92, -137.95], 1.1, 0.34, 3.5, 1.2, M.CAST(INK.brass)); k.box([92, -137.76], 0.9, 0.05, 3.6, 1.0, M.OLD); k.spindle(V(0, 4.1, 0.2), V(0, 4.1, 0.3), [[0.17, 0], [0.17, 0.6], [0.1, 1], [0, 1]], M.GILT, { n: 14 }); k.tube(Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * Math.PI; return V(Math.cos(t) * 0.36, 4.68 + Math.sin(t) * 0.5, 0.05); }), 0.09, M.STEEL, { n: 8 }); }
    strew(k, { wax: [[82.6, -119.6, 5], [101.4, -119.6, 5], [86.4, -138, 5], [97.6, -138, 5], [80.4, -129, 3], [103.6, -129, 3]], sheets: [[90, -131, 5, 1.8], [96, -124.6, 5, 1.6]], books: [[87.4, -125.6, 4], [97.6, -133.4, 4]] });
  },
  'tab-vestibule'(k, p) { // brass type in a cross, for whoever waits here to read
    const P = p.outline, w = M.rim(k); k.floor(M.inset(P, w - 0.1), 0.0125, FLAG); plates(k, M.box2([6, 18], 22, 22, 0), 2.2, (i, j) => (Math.abs(i - 4.5) < 3 && Math.abs(j - 4.5) < 3 && (i + j) % 2 === 0)); M.hem(k, P, w - 0.12, w + 0.16, 0.0195, M.OLD, 0.0195); k.ring([6, 18], 9.4, 0.12, 0, 0.0195, M.OLD);
    for (const x of [0.4, 6, 11.6]) M.sconce(k, [x, 1.9], 0, 4.4, 2);
    strew(k, { wax: [[-15, 20.6, 5], [26.6, 8, 5], [27, 17.6, 5], [-13.8, 28, 4], [15.8, 1.6, 3], [-4.6, 0.6, 3]], sheets: [[0, 9, 5, 1.8], [14.6, 26, 5, 1.8], [18, 12, 4]], books: [[14.4, 5.4, 4], [-9, 22.6, 4], [24, 20.4, 4]] });
  },
  'index-court'(k, p) {
    const w = M.rim(k), P = p.outline; k.floor(P, 0.012, FLAG, { holes: [M.inset(P, w + 1.9).reverse()] }); plain(k, M.inset(P, w + 1.9), 5, 130, 0.52, 1.45); M.hem(k, P, w + 1.8, w + 2.02, 0.02, ['walnut', INK.umber], 0.02); M.hem(k, P, w + 1.74, w + 1.8, 0.02, M.OLD, 0.02);
    for (const s of sides) M.lights(k, [-112 + s * 44, -40], s * E, 2, 12, 4.6, { h: 26, pages: [s < 0 ? 0 : 1] });
    for (const s of sides) { M.lights(k, [-112 + s * 29, -51], 0, 1, 13, 4.6, { h: 25 }); const q = M.jib(k, [-112 + s * 34.6, -49.5], -s * 0.35, 15.4, 6.4, 1.5, 0.6); s < 0 ? M.firepan(k, q, 15.6, 7.2, 0.9, 1.8) : M.hook(k, q, 15.6, 7.4); }
    strew(k, { sheets: [[-125, -27, 4, 2], [-97, -24, 4, 2], [-134, 1, 4], [-91, 8, 4], [-112, 14.6, 4]], books: [[-136, -22, 4], [-88.4, -20, 4]] });
    for (const [x, z, n] of [[-133.4, -34, 5], [-90.6, -34.4, 5], [-140.6, 0.6, 5], [-84.6, 4.6, 4], [-132, 9.4, 4], [-104, 16.4, 5], [-119.6, 16.2, 4], [-142.6, -29, 3]]) M.candles(k, [x, z], n);
  },
  'margins-west-exit'(k, p) { // the last room is filed and shut: bare squares, one path of plates to the arch
    const P = p.outline, w = M.rim(k); M.parquet(k, M.inset(P, w - 0.1), 2.9, 0.013, INK.plank); k.floor(M.box2([-216, -16], 38, 6.8, 0), 0.0165, FLAG); plates(k, M.box2([-216, -16], 35.2, 4.4, 0), 2.2, (i) => i % 4 < 2); for (const s of sides) k.box([-216, -16 + s * 3.4], 38, 0.12, 0, 0.02, M.OLD);
    for (const s of sides) for (const x of [-228, -218, -208]) M.sconce(k, [x, -16 + s * 13.2], s > 0 ? S : 0, 4.4, 2);
    strew(k, { wax: [[-196.8, -31, 5], [-196.8, -1, 5], [-234.6, -26, 5], [-234.6, -6, 5], [-212, -28.4, 4], [-222, -3.4, 4]], sheets: [[-207, -21, 5, 1.6], [-222, -10.6, 5, 1.6], [-213, -8, 4]], books: [[-226, -27, 4], [-212.6, -4, 4], [-198.4, -21, 3]] });
  },
};

export const stages = {
  'keep-it-dark': level({ pieces: { drum, altar }, rooms: dark, roads: ways(3) }),
  'the-catalogue': level({ pieces: { gallery, rails }, rooms: file, roads: ways(4) }),
};
