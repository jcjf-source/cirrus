// Keep It Dark and The Catalogue, finished. One builder owns this file, its neighbours catalogue-*.js and ../catalogue.js. The tools these
// two levels share are in catalogue-tools.js, the heroes in catalogue-drum.js and catalogue-type.js. How it works: README.md.
import * as M from './catalogue-tools.js';
import { drum, altar } from './catalogue-drum.js';
import { gallery, rails, sort } from './catalogue-type.js';
const { KIT, INK, E, S, sides, at, polar } = M;

const shared = { contents: M.contents, cabinet: KIT.cabinet, desk: KIT.desk, prop: M.prop, pool: M.pool, sort };
const level = (o) => ({ ...o, pieces: M.benched({ ...shared, ...o.pieces }), rooms: M.benched(o.rooms), roads: M.benched(o.roads) });

/* ---------- Keep It Dark: a hall that lives on its candles, everything in it filed ---------- */
const FLAG = ['flag', INK.flag];
// A round floor: boards in squares, a red line between two of brass along its edge, and rings of cast type round the altar
function rings(k, p, P, w) {
  M.parquet(k, M.inset(P, w - 0.1)); M.hem(k, P, w - 0.1, w + 0.06, 0.02, M.OLD, 0.02); M.hem(k, P, w + 0.5, w + 0.56, 0.019, M.OLD); M.hem(k, P, w + 0.56, w + 0.7, 0.018, ['lacquer', INK.red]); M.hem(k, P, w + 0.7, w + 0.76, 0.019, M.OLD);
  const o = [120, -34], ring = (r, d, y = 0.022) => k.ring(o, r, d, y - 0.02, 0.02, M.OLD); k.floor(M.ringed(o, 10, 64), 0.0155, FLAG); for (const [r, d] of [[10.06, 0.12], [8.5, 0.07], [5.86, 0.07], [3.2, 0.05]]) ring(r, d);
  for (let i = 0; i < 16; i++) { const a = i * 22.5, b = a + 22.5; if (i % 4 === 0) { M.sector(k, o, 5.92, 8.4, a + 1.2, b - 1.2, 0.018, [0, 0, 2, 1], ['grate', INK.grate], 0.95); } else if (i % 2) for (const [r0, r1, v] of [[5.92, 7.12, 0], [7.16, 8.4, 1]]) M.sector(k, o, r0, r1, a + 1.2, b - 1.2, 0.018, [((i * 3) % 4) / 4, ((i + v) % 4) / 4, ((i * 3) % 4) / 4 + 0.5, ((i + v) % 4) / 4 + 0.25], ['dies', [0.26, 0.225, 0.17]]); const A = polar(o, 5.86, a), Z = polar(o, 8.46, a); k.bar(A, Z, 0.07, 0.004, 0.018, M.OLD); }
}
const dark = {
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
function plain(k, P, seed, n = 90) { k.floor(P, 0.013, ['plank', INK.plank]); const x = P.map((q) => q[0]), z = P.map((q) => q[1]), X = Math.min(...x), Z = Math.min(...z), dx = Math.max(...x) - X, dz = Math.max(...z) - Z; for (let i = 0; i < n; i++) { const u = X + dx * M.pick(i, seed), v = 0.3 * Math.round((Z + dz * M.pick(seed, i)) / 0.3), Q = M.clip(P, [u, v + 0.006], [u + 2.4 + 2 * M.pick(i, 7), v + 0.294]); if (Q.length > 2) k.floor(Q, 0.0145, ['plank', INK.plank], { tone: 0.72 + 0.5 * M.pick(i, 3, seed) }); } }
const file = {
  'index-court'(k, p) {
    const w = M.rim(k), P = p.outline; k.floor(P, 0.012, FLAG, { holes: [M.inset(P, w + 1.9).reverse()] }); plain(k, M.inset(P, w + 1.9), 5, 130); M.hem(k, P, w + 1.8, w + 2.02, 0.02, ['walnut', INK.umber], 0.02); M.hem(k, P, w + 1.74, w + 1.8, 0.02, M.OLD, 0.02);
    for (const s of sides) M.lights(k, [-112 + s * 44, -40], s * E, 2, 12, 4.6, { h: 26, pages: [s < 0 ? 0 : 1] });
    for (const [x, z, n] of [[-133.4, -34, 5], [-90.6, -34.4, 5], [-140.6, 0.6, 5], [-84.6, 4.6, 4], [-132, 9.4, 4], [-104, 16.4, 5], [-119.6, 16.2, 4], [-142.6, -29, 3]]) M.candles(k, [x, z], n);
  },
};

export const stages = {
  'keep-it-dark': level({ pieces: { drum, altar }, rooms: dark, roads: {} }),
  'the-catalogue': level({ pieces: { gallery, rails }, rooms: file, roads: {} }),
};
