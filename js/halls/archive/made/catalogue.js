// Keep It Dark and The Catalogue, finished. One builder owns this file, its neighbours catalogue-*.js and ../catalogue.js. The tools these
// two levels share are in catalogue-tools.js, the heroes in catalogue-drum.js and catalogue-type.js. How it works: README.md.
import { hanging } from '../hall.js';
import * as M from './catalogue-tools.js';
import { drum, altar } from './catalogue-drum.js';
import { gallery, rails, sort } from './catalogue-type.js';
const { KIT, INK, E, S, sides, at, polar } = M;

// the cards that hang over the wells are written on: a file, not a bed sheet
const page = (k, p, a, y, w, h, kind) => KIT.page(k, p, a, y, w, h, kind === 'blank' ? 'print' : kind);
// a hidden room of these two levels holds drawers on all three sides, and somebody was in a hurry
function cupboard(k, p, a, kind = 'drawers', h = 9.53) {
  const host = { host: true }; k.whole(() => KIT.cabinet(k, p, a, 23.48, h, 3.56, 'drawers', 3), host); const beam = at(p, a, 0, 9.26), W = 14.72;
  for (const s of sides) { const q = at(p, a, 10.2 * s, 9.26), b = a + s * E, face = at(q, b, 0, 3.05 / 2 + 0.16); k.whole(() => { KIT.cabinet(k, q, b, W, h * 0.83, 3.05, 'drawers', 2); for (let i = 0; i < 7; i++) M.pulled(k, face, b, (i - 3) * 1.9 + 0.8 * M.pick(i, s, 3) - 0.4, 0.95 + 0.62 * Math.floor(4 * M.pick(s, i)), 0.92, 0.5, 0.3 + 0.55 * M.pick(i, 6, s), i * 11 + s, i % 2 === 0); }, host); for (const t of [-1, 1]) M.sconce(k, at(q, b, t * (W / 2 - 0.24), 3.05 / 2 + 0.1), b, 3.1, 2); }
  for (const t of [-0.5, 0.5]) M.sconce(k, at(p, a, (t * 23.48) / 3, 3.56 / 2 + 0.1), a, 3.4, 2);
  KIT.truss(k, beam, a, 21.5, h * 0.83, 1.06); for (const s of sides) hanging(k, at(beam, a, s * 5.4), a, h * 0.83, 3.8, h * 0.37, 'struck', 0.81); k.whole(() => { k.chain(beam, h * 0.83, 6.5); KIT.lamp(k, beam, 4.4, 2.2, a, true); });
}
// what the grey model calls tiles is laid out here by the room it lies in
function tiles(k, p, a, n, m, d) {
  const id = k.part?.id; if (id === 'index-loft-n') return bedded(k, p); if (id === 'drum-overlook') return sighted(k, p); KIT.tiles(k, p, a, n, m, d);
}
// The loft: two trays of type let into the boards, with a gutter of iron between them
function bedded(k, p) {
  for (const s of sides) { const q = [p[0] + s * 4.1, p[1]]; k.floor(M.box2(q, 6.96, 9.16, 0), 0.0052, ['walnut', INK.recess]); plates(k, M.box2(q, 6.6, 8.8, 0), 2.2, () => true); for (const t of sides) { k.box([q[0], q[1] + t * 4.5], 7.0, 0.16, 0, 0.0122, M.OLD); k.box([q[0] + t * 3.42, q[1]], 0.16, 9.16, 0, 0.0122, M.OLD); } }
}
// The overlook: the drum drawn in the floor, eight sides and its ring of plates, with its front set towards the thing itself
function sighted(k, o) {
  const turn = 180 - (Math.atan2(142 - o[0], -34 - o[1]) * 180) / Math.PI, oct = (r, n = 8) => M.ringed(o, r, n, turn + 180 / n), ring = (r, d) => k.ring(o, r, d, 0, 0.0122, M.OLD);
  k.floor(M.ringed(o, 11.4, 64), 0.0072, ['flag', INK.flag.map((v) => v * 1.16)], { tone: 1.05 }); k.floor(oct(5.6), 0.0092, ['flag', INK.flag.map((v) => v * 0.4)]); for (const [r, d] of [[11.5, 0.16], [9.8, 0.08], [6.9, 0.08]]) ring(r, d);
  for (let i = 0; i < 16; i++) { const a = turn + i * 22.5 - 11.25, b = a + 22.5; if (i % 2) for (const [r0, r1, v] of [[6.98, 8.36, 0], [8.4, 9.74, 1]]) M.sector(k, o, r0, r1, a + 1, b - 1, 0.0114, [((i * 3) % 4) / 4, ((i + v) % 4) / 4, ((i * 3) % 4) / 4 + 0.5, ((i + v) % 4) / 4 + 0.25], ['index-dies', [0.27, 0.235, 0.175]]); else if (i % 4 === 0) M.sector(k, o, 6.98, 9.74, a + 1, b - 1, 0.0114, [0, 0, 2, 1], ['grate', INK.grate], 0.95); k.bar(polar(o, 6.9, a), polar(o, 9.8, a), 0.07, 0, 0.0122, M.OLD); }
  const P = oct(5.6), Q = oct(3.1); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; k.bar(P[i], P[j], 0.12, 0, 0.0122, M.OLD); k.bar(Q[i], Q[j], 0.08, 0, 0.0122, M.OLD); k.bar(P[i], Q[i], 0.08, 0, 0.0122, M.OLD); }
  k.floor(oct(3.0), 0.0112, ['flag', INK.flag.map((v) => v * 1.1)]); k.bar(polar(o, 9.8, turn), polar(o, 13.6, turn), 0.3, 0, 0.0122, M.OLD);
}
// the hole of a pool: what M.pool() leaves open between its kerbs
const well = (x, z, w, d, a = 0) => ({ p: [x, z], w: w - 2 * M.KERB, d: d - 2 * M.KERB, a, depth: M.DOWN, rim: 0 });
const shared = { page, tiles, cupboard, contents: M.contents, cabinet: KIT.cabinet, desk: KIT.desk, prop: M.prop, pool: M.pool, sort };
const level = (o) => ({ ...o, pieces: M.benched({ ...shared, ...o.pieces }), rooms: M.benched(o.rooms), roads: M.benched(o.roads) });

/* ---------- floors: no two rooms of a level share one ---------- */
const FLAG = ['flag', INK.flag];
const cells = (P, s, f) => { const x = P.map((q) => q[0]), z = P.map((q) => q[1]), X = Math.min(...x), Z = Math.min(...z), nx = Math.ceil((Math.max(...x) - X) / s), nz = Math.ceil((Math.max(...z) - Z) / s); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const Q = M.clip(P, [X + i * s, Z + j * s], [X + (i + 1) * s, Z + (j + 1) * s]); if (Q.length > 2) f(Q, i, j, [X + (i + 0.5) * s, Z + (j + 0.5) * s]); } };
const inside = (P, [x, z]) => { let c = false; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if (p[1] > z !== q[1] > z && x < ((q[0] - p[0]) * (z - p[1])) / (q[1] - p[1]) + p[0]) c = !c; }); return c; };
// worn flags of two stones, laid like the squares of a board
const chequer = (k, P, s = 2.2) => cells(P, s, (Q, i, j) => k.floor(Q, 0.006, ['flag', INK.flag.map((v) => v * ((i + j) % 2 ? 0.74 : 0.46))], { tone: 0.94 + 0.14 * M.pick(i, j) }));
// Plates of cast type let into a floor, where W says so. Their picture is four by four
function plates(k, P, s, want) { cells(P, s, (Q, i, j, m) => { if (Q.length !== 4 || !want(i, j, m)) return; const g = s / 2 - 0.05, u = (Math.floor(M.pick(i, j, 3) * 3) * 1) / 4, v = (Math.floor(M.pick(j, i, 5) * 3) * 1) / 4, at0 = (x, z) => [m[0] + x, k.y + 0.0118, m[1] + z]; k.card([at0(-g, g), at0(g, g), at0(g, -g), at0(-g, -g)], [u, v, u + 0.5, v + 0.5], ['index-dies', [0.3, 0.26, 0.195]], 0.9 + 0.2 * M.pick(i, j)); for (const [x, z, w, d] of [[0, g + 0.05, s, 0.1], [g + 0.05, 0, 0.1, s]]) k.box([m[0] + x, m[1] + z], w, d, 0, 0.0122, M.OLD); }); }
// The track of the moving shelves, sunk flush in a floor: a bed of dark ballast stone, ties of oak across it, two iron rails in their grooves. It bends about o
function track(k, P, o, r, from, to, gauge = 2.6) {
  const n = Math.ceil(((to - from) * Math.PI * r) / 180 / 1.3), R = M.inset(P, 0.5), wide = gauge / 2 + 0.95, bit = (r0, r1, a, b, y, c, tone) => k.floor([polar(o, r0, a), polar(o, r1, a), polar(o, r1, b), polar(o, r0, b)], y, c, { tone });
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * i) / n, b = from + ((to - from) * (i + 1)) / n, u = M.pick(i, r); if (![a, b].every((t) => [-1, 0, 1].every((s) => inside(R, polar(o, r + s * wide, t))))) continue;
    bit(r - wide, r + wide, a, b, 0.0046, ['flag', INK.flag.map((v) => v * 0.34)], 0.85 + 0.3 * u); bit(r - wide + 0.16 + 0.12 * u, r + wide - 0.16 - 0.1 * M.pick(r, i), a + (b - a) * 0.2, a + (b - a) * 0.62, 0.0066, ['walnut', u < 0.3 ? INK.oak : INK.walnut], 0.7 + 0.4 * u);
    for (const s of sides) { const e = r + (s * gauge) / 2; bit(e - 0.2, e + 0.2, a, b, 0.0092, ['walnut', INK.black], 0.6); bit(e - 0.085, e + 0.085, a, b, 0.0119, ['iron', INK.steel], 0.9 + 0.3 * u); k.floor([polar(o, r + s * wide - 0.05, a), polar(o, r + s * wide + 0.05, a), polar(o, r + s * wide + 0.05, b), polar(o, r + s * wide - 0.05, b)], 0.0092, M.IRON); }
  }
}
// standing ink where the stone has sunk
function puddle(k, p, r) { const o = M.pick(...p) * 9, edge = (q, n) => Array.from({ length: n }, (_, i) => { const t = (i / n) * M.TAU; return polar(p, r * q * (1 + 0.2 * Math.sin(2 * t + o) + 0.11 * Math.sin(3 * t + o * 2) + 0.05 * Math.sin(5 * t + o)), (i / n) * 360); }); r *= 0.74; for (const [q, y, v] of [[1.6, 0.0035, 0.78], [1.4, 0.005, 0.6], [1.2, 0.0065, 0.42], [1.07, 0.0085, 0.25]]) k.floor(edge(q, 40), y, ['flag', INK.flag], { tone: v }); k.floor(edge(0.94, 44), 0.0105, ['flag', INK.flag], { tone: 0.17 }); } // wet stone round it, darker towards the ink
// what the day left: candles [x, z, how many], sheets [x, z, how many, how far], books [x, z, how many]
function strew(k, { wax = [], sheets = [], books = [] }) { for (const [x, z, n] of wax) M.candles(k, [x, z], n); for (const [x, z, n, r] of sheets) M.litter(k, [x, z], n, r ?? 1.4); for (const [x, z, n] of books) M.dropped(k, [x, z], n ?? 4); }
// The bridges: a sheet or two the draught left, a few books (the kit sets the candles)
const road = (k, b) => { const a = M.angle(b.A, b.C) + E; let j = Math.floor(M.pick(...b.A) * 9); for (const [l, h, y, z] of b.parts) if (y === z && h - l > 5) for (let s = l + 3; s < h - 2; s += 11.5, j++) { const e = j % 2 ? 1 : -1, q = at(b.A, a, e * (b.w - 0.62), -s); if (j % 3 === 1) M.litter(k, at(b.A, a, -e * b.w * 0.4, -s - 4), 3, 1.1, j, y + 0.03); if (j % 4 === 2) M.dropped(k, at(b.A, a, -e * (b.w - 0.95), -s - 1.6), 3, j, y); } };
// The stepped iron bridge over the well of the tracks: every tread a frame of iron with a grating down its middle and worn boards either side
const treads = (k, b) => {
  const a = M.angle(b.A, b.C), pos = (t, v = 0) => at(b.A, a, t, v), w = b.w - 0.36; let j = 0;
  for (const [i, [t0, t1, y, h]] of b.parts.entries()) {
    const l = i ? t0 : 0, u = i === b.parts.length - 1 ? b.L : t1, slope = Math.abs(y - h) > 0.01, n = slope ? b.steps : Math.max(1, Math.round((u - l) / 2.6)), g = 1.25;
    for (let q = 0; q < n; q++, j++) {
      const s = l + ((u - l) * q) / n + 0.1, e = l + ((u - l) * (q + 1)) / n - 0.1, top = (slope ? y + ((h - y) * (q + 0.5)) / n : y) + 0.004, r = M.pick(j, b.w, b.A[0]), V = (t, v) => { const c = pos(t, v); return [c[0], k.y + top + 0.004, c[1]]; }; if (e - s < 0.3) continue;
      for (const f of sides) { const Q = [pos(s, f * w), pos(e, f * w), pos(e, f * (g + 0.12)), pos(s, f * (g + 0.12))]; k.floor(Q, top, ['plank', INK.deck], { turn: Math.abs(Math.cos(a)) > 0.7 === (j % 7 !== 3), tone: (0.72 + 0.5 * M.pick(j, f)) * (M.pick(f, j, 4) < 0.12 ? 0.55 : 1) }); k.bar(pos(s, f * (g + 0.06)), pos(e, f * (g + 0.06)), 0.14, top - 0.02, 0.035, M.IRON); k.bar(pos(s, f * w), pos(e, f * w), 0.16, top - 0.02, 0.03, M.IRON); }
      const m = Math.max(1, Math.round((e - s) / 2.6)); for (let c = 0; c < m; c++) { const p0 = s + ((e - s) * c) / m, p1 = s + ((e - s) * (c + 1)) / m; k.card([V(p0, g), V(p1, g), V(p1, -g), V(p0, -g)], [0, 0, Math.min(1, (p1 - p0) / 2.6), 0.94], ['grate', INK.grate], 0.82 + 0.36 * r); }
      k.bar(pos(s - 0.02, -w), pos(s - 0.02, w), 0.12, top - 0.05, 0.062, M.IRON); if (j % 2) for (const f of sides) k.rivet((() => { const c = pos(s + 0.02, f * (g + 0.4)); return [c[0], k.y + top + 0.012, c[1]]; })(), [0, 1, 0], 0.05, M.STEEL);
      const f = j % 4 < 2 ? 1 : -1; if (j % 4 === 1) M.candles(k, pos((s + e) / 2, f * (w - 0.3)), 3 + (j % 3), j, top); if (j % 5 === 2) M.litter(k, pos((s + e) / 2, -f * w * 0.62), 3, Math.min(0.5, (e - s) * 0.34), j, top + 0.03); if (j % 9 === 5) M.dropped(k, pos((s + e) / 2, -f * (w - 0.5)), 3, j, top);
    }
  }
};
// A case beside a bridge goes away before the camera, its bronze plinth does not: its top is then a bare sheet of gold. Here it gets a dark
// one. Where the cases stand is what station() in ../ways.js says
function plinths(k, b, type) {
  if (type !== 'b' && type !== 'd') return; const l = b.s1 - b.s0, n = Math.max(1, Math.round(l / 29)), a = M.angle(b.A, b.C) + E, inset = 5.24;
  for (let j = 0; j < n; j++) {
    if (j % 2 && n > 2) continue; const goal = b.s0 + ((j + 0.5) / n) * l, bays = b.parts.filter(([u, v, y, z]) => y === z && v - u >= 2 * inset).map(([u, v, y]) => [Math.max(u + inset, Math.min(v - inset, goal)), y]).sort(([u], [v]) => Math.abs(u - goal) - Math.abs(v - goal));
    if (!bays.length || Math.abs(bays[0][0] - goal) > Math.min(10, l * 0.36)) continue; const [t, y] = bays[0], p = at(b.A, a, 0, -t), Q = sides.map((s) => at(p, a, (b.w + 1.75) * s)); if (Q.some((q) => [q, ...M.box2(q, 3.42, 9.34, a)].some((v) => k.c.lay.shapeOf(...v)))) continue;
    k.firm(() => { for (const q of Q) k.box(q, 3.3, 9.1, y + 0.5, 0.045, ['walnut', INK.umber], a); });
  }
}
// The red rule of the grey model runs straight down a stair and dives into every second tread. Here it steps down with them
function rule(k, b) {
  if (b.way !== 'main') return; const a = M.angle(b.A, b.C), pos = (t) => at(b.A, a, t); k.firm(() => { for (const [l, u, y, h] of b.parts) if (Math.abs(y - h) > 0.01) for (let j = 0; j < b.steps; j++) { const s = l + ((u - l) * j) / b.steps, e = l + ((u - l) * (j + 1)) / b.steps, top = y + ((h - y) * (j + 0.5)) / b.steps; for (const [w, d, c] of [[0.68, 0.03, M.OLD], [0.42, 0.04, ['lacquer', INK.red]]]) k.floor([at(pos(s), a + E, -w / 2), at(pos(e), a + E, -w / 2), at(pos(e), a + E, w / 2), at(pos(s), a + E, w / 2)], top + d - 0.012, c); } });
}
const ways = (n, profile) => Object.fromEntries(Array.from(profile, (type, i) => [`p-a${n}-${i + 1}`, (k, b) => { plinths(k, b, type.toLowerCase()); rule(k, b); (n === 4 && i === 2 ? treads : road)(k, b); }]));

/* ---------- Keep It Dark: a hall that lives on its candles, everything in it filed ---------- */
// A round floor: boards in squares, a red line between two of brass along its edge, and rings of cast type round the altar
function rings(k, p, P, w) {
  M.parquet(k, M.inset(P, w + 0.42)); const o = [120, -34], ring = (r, d) => k.ring(o, r, d, 0, 0.0122, M.OLD); k.floor(M.ringed(o, 10, 64), 0.0078, FLAG); for (const [r, d] of [[10.06, 0.12], [8.5, 0.07], [5.86, 0.07], [3.2, 0.05]]) ring(r, d);
  for (let i = 0; i < 16; i++) { const a = i * 22.5, b = a + 22.5; if (i % 4 === 0) { M.sector(k, o, 5.92, 8.4, a + 1.2, b - 1.2, 0.0112, [0, 0, 2, 1], ['grate', INK.grate], 0.95); } else if (i % 2) for (const [r0, r1, v] of [[5.92, 7.12, 0], [7.16, 8.4, 1]]) M.sector(k, o, r0, r1, a + 1.2, b - 1.2, 0.0112, [((i * 3) % 4) / 4, ((i + v) % 4) / 4, ((i * 3) % 4) / 4 + 0.5, ((i + v) % 4) / 4 + 0.25], ['index-dies', [0.26, 0.225, 0.17]]); const A = polar(o, 5.86, a), Z = polar(o, 8.46, a); k.bar(A, Z, 0.07, 0, 0.0122, M.OLD); }
}
const dark = {
  'drawer-entry'(k, p) { // a quay of wet flags; the water stands in it
    for (const [x, z, r] of [[-146.4, -127.6, 1.7], [-164.8, -127.8, 1.5], [-146.6, -138.4, 1.2], [-173.4, -138, 1.2]]) puddle(k, [x, z], r);
    M.lights(k, [-160, -163], 0, 3, 13, 5.2, { h: 23, pages: [0, 2] }); for (const z of [-149, -138, -127]) M.sconce(k, [-175.9, z], E, 4.4, 2);
    strew(k, { wax: [[-179.6, -121.4, 5], [-141, -155, 6], [-146.4, -121, 4], [-175.4, -153.8, 5], [-154.4, -155.2, 3], [-165.6, -155, 4]], sheets: [[-156.4, -141, 4], [-164.6, -133, 5, 1.8], [-150.6, -146, 4], [-157, -152.6, 4]], books: [[-151.4, -152.8], [-174.4, -124, 3]] });
  },
  'slip-sorting-hall'(k, p) { // small squares of oak, a stone path round the pools
    const P = p.outline, w = M.rim(k); M.parquet(k, M.inset(P, w + 0.42), 1.45); M.proofs(k, [-181, k.y + 6.2, -9], [-166, k.y + 6.2, -9.4], 1.3, 7); for (const x of [-181, -166]) { k.box([x, -9.2], 0.24, 0.24, 0, 6.5, M.IRON); k.box([x, -9.2], 0.7, 0.7, 0, 0.2, M.STEEL); }
    strew(k, { wax: [[-181, 40.6, 6], [-155.4, 38, 6], [-143.4, 41, 5], [-167.6, 41, 4], [-128, 18, 5], [-139, 41, 5], [-180.6, 6.4, 4], [-127.6, -8.6, 4], [-137, 33.4, 3]], sheets: [[-170, 9, 6, 2], [-170.4, 25, 6, 1.8], [-149, 12, 3, 2], [-155.6, 33, 4], [-137.6, 24, 5], [-158, 21, 3, 2]], books: [[-170.6, 1.6, 5], [-172, 21.6, 4], [-136.8, 18.6, 4], [-144, -7.8, 4]] });
  },
  'card-bridge-deck'(k, p) { // long boards over the wells, iron between them
    M.lights(k, [-38, 105], 0, 1, 12, 4.6, { h: 19 });
    strew(k, { wax: [[-67, 124.4, 6], [-16.6, 113.6, 5], [-49.4, 149.6, 4], [-34.8, 149.6, 4], [-16.8, 142.4, 4], [-67.4, 142, 5], [-51.5, 112.8, 3]], sheets: [[-47, 139.4, 5, 2], [-30, 129, 4, 2], [-56, 126.4, 4, 2], [-40, 121.6, 4, 2]], books: [[-59, 113.6], [-22.6, 124, 4], [-43.4, 147.4, 5]] });
  },
  'tab-vault'(k, p) { // the closet flooded once, and the ink never quite left
    k.floor(M.inset(p.outline, 2.4), 0.003, ['flag', INK.flag.map((v) => v * 0.5)]); for (const [x, z, r] of [[-46.4, 206.4, 1.5], [-37, 203.4, 1.3], [-39, 192, 1.7], [-48, 193, 1.1]]) puddle(k, [x, z], r);
    strew(k, { wax: [[-52.4, 190, 5], [-31.6, 190.4, 5], [-47.4, 208.2, 4], [-36.4, 208, 4]], sheets: [[-44.4, 201.6, 7, 2], [-37.6, 197, 6, 1.8]], books: [[-49, 200, 6], [-35.4, 206, 5], [-46, 189.6, 4]] });
  },
  'drum-overlook'(k, p) { // two stones by turns: from here the drum is first seen
    chequer(k, M.inset(p.outline, M.rim(k) + 0.42), 2.6); for (const z of [98, 107, 116, 125]) M.sconce(k, [131.9, z], E, 4.6, 2);
    strew(k, { wax: [[88.4, 91.4, 6], [88.6, 132.4, 5], [106.4, 131.8, 4], [122, 132, 5], [129.8, 91.6, 5], [88.4, 104, 4], [130, 121.4, 4], [98, 91, 3]], sheets: [[99.6, 125.4, 6, 1.8], [115, 125.4, 5, 1.8], [104, 103, 3, 2], [124.6, 104, 4], [120, 118, 3, 2]], books: [[92.6, 125.6, 5], [121.8, 127.4, 4], [128, 112.6, 4], [92, 96.6, 4]] });
  },
  'index-exit'(k, p) { // a path of flags between boards, up to the gate
    plates(k, M.box2([120, -153], 4.4, 6.6, 0), 2.2, () => true); for (const s of sides) for (const z of [-166, -156, -146]) M.sconce(k, [120 + s * 14.9, z], s * E, 4.4, 2);
    strew(k, { wax: [[104.6, -141.4, 5], [135.4, -141.4, 5], [104.8, -172, 5], [135, -172, 6], [128, -175, 3], [112, -175, 3]], sheets: [[126.6, -160.4, 6, 1.8], [113.6, -147, 5, 1.6], [128, -147, 4], [120, -164.6, 3]], books: [[107.4, -161, 5], [132.4, -159, 4], [131, -144.6, 3]] });
  },
  'altar-rotunda'(k, p) {
    const w = M.rim(k); rings(k, p, p.outline, w);
    M.lights(k, [156, -34], E, 5, 12.64, 4.4, { h: 30, pages: [0, 1, 3, 4] }); for (const s of sides) M.lights(k, [s > 0 ? 147 : 139, -34 + s * 39], s > 0 ? S : 0, 1, 13.5, 4.6, { h: 27, pages: s < 0 ? [0] : [] });
    for (const i of [0, 4]) for (const j of [0, 1]) KIT.contents(k, at([156, -34], E, (i - 2) * 12.64, -1.2), E, 10.2, 1 + j * 12, 11.4, 'drawers', i + j * 5); // files at both ends; behind the drum dark arches, so that it stands clear
    for (const i of [1, 2, 3]) { const q = at([156, -34], E, (i - 2) * 12.64, -1.25); k.sweep(q, E, 4.6, 2.5, [[0, -0.1], [0, 0.4], [0.5, 0.4], [0.6, 0.2], [0.6, -0.1]], ['stone', INK.stone.map((v) => v * 0.7)], { n: 14 }); for (const s of sides) k.box(at(q, E, s * 2.8, 0.1), 0.62, 0.6, 0.83, 3.8, ['stone', INK.stone.map((v) => v * 0.7)], E); k.section(at(q, E, 0, 0.12), E, [[-2.5, 0.83], [2.5, 0.83], [2.5, 4.6], ...Array.from({ length: 9 }, (_, t) => [2.5 * Math.cos(((t + 1) / 10) * Math.PI), 4.6 + 2.5 * Math.sin(((t + 1) / 10) * Math.PI)]), [-2.5, 4.6]], 0.16, M.BLACK); }
    // cranes over the north rim: a page on one, a fire on the other
    for (const [x, a, l] of [[132.25, -0.5, 7]]) { const q = M.jib(k, at([x, -73], 0, 0, 1.6), a, 17.6, l, 1.5, 0.6); M.firepan(k, q, 17.9, 7.6, 0.9, 1.8); }
    M.crane(k, [80.6, -45], 0.62, 12, { page: [4.6, 8.8], turn: 0.5 }); M.crane(k, [98.4, -74.6], -1.2, 13, { page: [5, 9], turn: -0.3, fire: 7.4 }); // both stand in the ink outside the rail
    for (const [x, z, a, w, h, y] of [[82, -62, 0.55, 4.4, 8, 8.6], [109.4, -78, 0.16, 5, 9.2, 9.6], [83, -22, 1.1, 4.4, 8.2, 9], [146, -76, -0.3, 4.6, 8.6, 11]]) M.hung(k, [x, z], a, 40, y, w, h, 'struck');
    for (const [x, z, n] of [[134.6, -46.6, 6], [135.2, -21.2, 5], [98.6, -57.6, 4], [93.4, -34.6, 6], [92.6, -40.4, 4], [106.5, -5.6, 5], [131.5, -5.2, 4], [146.8, -20, 4], [110, -61.2, 4], [149.2, -42, 5], [94.5, -18, 5]]) M.candles(k, [x, z], n);
    const keep = [[92, -48.3, 7.5], [89.8, -26.8, 7.5], [99.1, -9, 8], [122.8, -0.2, 8.5], [120, -68, 8.5], [142, -34, 9.4], [139, -51, 6.4], [139, -17, 6.4], [107, -57, 3], [133, -57, 3], [107, -11, 3], [133, -11, 3], [101.5, -54.5, 3.4], [145.3, -47.6, 2.4], [146, -23.4, 2], [111.2, -62.4, 1.6], [128.8, -62.4, 1.6]];
    for (let i = 0; i < 32; i++) { const t = (i / 32) * M.TAU, f = 0.9 + 0.04 * M.pick(i, 5), q = [120 + Math.sin(t) * 31 * f, -34 - Math.cos(t) * 34 * f]; if (keep.every(([x, z, r]) => Math.hypot(q[0] - x, q[1] - z) > r)) M.candles(k, q, 3 + (i * 5) % 4, i * 3.7); } // they stand all along the edge, a few to a post
    M.dropped(k, [98.8, -39.2], 4); M.dropped(k, [147.6, -26], 3); M.litter(k, [131, -33.4], 5, 2.2); M.litter(k, [103.6, -51.6], 5, 1.4); M.litter(k, [96, -22.6], 4, 1.3); M.litter(k, [133.6, -24], 3, 1.4);
  },
};

// the back of a tall shelf front, where another room looks at it: boards, posts and rails, braced with iron
function back(k, p, a, n, span, h) {
  const b = a + 2 * E, q = at(p, b, 0, 3.54), W = n * span, m = Math.round(W / 1.2), y = 0.83, H = h - 0.44;
  for (let i = 0; i < m; i++) { const r = M.pick(i, n, h); k.box(at(q, b, ((i + 0.5) / m - 0.5) * W, 0.1), W / m - 0.06, 0.2 + 0.12 * r, y, H, r < 0.5 ? M.NUT : M.OAK, b); }
  for (let i = 0; i <= n; i++) k.box(at(q, b, (i - n / 2) * span * 0.97, 0.4), 1.1, 0.9, y, H + 0.3, M.OAK, b);
  for (const t of [0.02, 0.34, 0.67, 0.98]) k.box(at(q, b, 0, 0.35), W, 0.7, y + t * H - 0.25, 0.5, M.NUT, b);
  for (let i = 0; i < n; i++) for (const t of [0.34, 0.67]) KIT.sconce(k, at(q, b, (i + 0.5 - n / 2) * span, 0.72), b, y + t * H - 5, 1.6);
}

/* ---------- The Catalogue: shelves on rails under the floor, and an alphabet of brass ---------- */
const file = {
  'alpha-entry'(k, p) { // the tracks of the moving shelves come up here, and vanish under the far wall
    const P = p.outline, w = M.rim(k); for (const r of [34, 49]) track(k, M.inset(P, w + 0.2), [216, 78], r, -80, 40);
    for (const z of [32, 42, 52]) M.sconce(k, [216.9, z], E, 4.6, 2);
    strew(k, { wax: [[182.6, 33.4, 5], [182.6, 46.4, 5], [214, 25.4, 6], [213.4, 58.8, 5], [199, 25, 3]], sheets: [[204, 47, 5, 1.8], [195, 34, 4, 2], [209, 33, 4], [191, 52, 3]], books: [[213, 36.6, 5], [207.6, 26.4, 4], [213.6, 49, 3]] });
  },
  'filing-gallery-s'(k, p) { // a yard of worn flags, and two tracks straight through it
    k.floor(M.inset(p.outline, M.rim(k) + 0.42), 0.0026, ['flag', INK.flag.map((v) => v * 0.8)], { turn: true });
    for (const z of [85, 104]) track(k, M.inset(p.outline, M.rim(k) + 0.2), [110, z + 900], 900, -2.4, 2.4, 3); for (const x of [91, 100, 110, 120, 129]) M.sconce(k, [x, 111.9], S, 4.6, 2);
    strew(k, { wax: [[89.4, 75.2, 5], [136.4, 76, 6], [97.4, 75.4, 4], [115.4, 75.2, 5], [84, 112, 5], [83.4, 85.6, 4], [122.6, 75.6, 3], [129.4, 109.6, 4]], sheets: [[117, 89, 5, 2.2], [101, 99, 4, 2.2], [96, 81, 5, 1.6], [126, 104, 4], [108, 109, 5, 1.6]], books: [[105, 78.6, 5], [95.4, 109.4, 5], [117.6, 109.6, 4], [130.4, 82, 4]] });
  },
  'index-loft-n'(k, p) { // boards set slantwise, two trays of type in the middle
    back(k, [126, -69], E, 2, 12, 21);
    M.lights(k, [126, -69], E, 2, 12, 4.4, { h: 21, pages: [0] }); for (const s of sides) for (const x of [12.6, 21]) M.sconce(k, [92 + s * x, -77.9], 0, 4.4, 2);
    strew(k, { wax: [[67, -82, 5], [117, -50, 6], [82, -82, 4], [102, -82, 4], [84.6, -41.4, 4], [66.8, -58, 5], [117, -80, 4], [107, -41.4, 3]], sheets: [[81, -73.6, 5, 1.5], [103, -73.6, 6, 1.5], [88, -57, 3, 2.4], [98, -65, 3, 2]], books: [[82.6, -76.4, 5], [102.4, -77, 4], [112.6, -63, 4], [72, -63.6, 4]] });
  },
  'card-vault'(k, p) { // a strongroom: plates of type from wall to wall
    k.floor(M.inset(p.outline, 2.4), 0.003, ['flag', INK.flag.map((v) => v * 0.42)]); plates(k, M.box2([92, -128.4], 13.2, 17.6, 0), 2.2, () => true);
    for (const [s, y0, y1] of [[-1, 3.1, 7.4], [1, 3.1, 7.4]]) { const V = M.local(k, [92, -138.2], 0); M.slack(k, V(s * 5.4, y1), V(-s * 5.4, y0), 0.9, M.B, 0.62); for (const [x, y] of [[s * 5.4, y1], [-s * 5.4, y0]]) k.spindle(V(x, y, -0.5), V(x, y, 0.14), [[0.26, 0], [0.26, 0.4], [0.12, 0.6], [0.16, 1], [0, 1]], M.B, { n: 12 }); }
    { const V = M.local(k, [92, -138], 0); k.box([92, -137.95], 1.1, 0.34, 3.5, 1.2, M.CAST(INK.brass)); k.box([92, -137.76], 0.9, 0.05, 3.6, 1.0, M.OLD); k.spindle(V(0, 4.1, 0.2), V(0, 4.1, 0.3), [[0.17, 0], [0.17, 0.6], [0.1, 1], [0, 1]], M.GILT, { n: 14 }); k.tube(Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * Math.PI; return V(Math.cos(t) * 0.36, 4.68 + Math.sin(t) * 0.5, 0.05); }), 0.09, M.STEEL, { n: 8 }); }
    strew(k, { wax: [[82.6, -119.6, 5], [101.4, -119.6, 5], [86.4, -138, 5], [97.6, -138, 5], [80.4, -129, 3], [103.6, -129, 3]], sheets: [[90, -131, 5, 1.8], [96, -124.6, 5, 1.6]], books: [[87.4, -125.6, 4], [97.6, -133.4, 4]] });
  },
  'tab-vestibule'(k, p) { // brass type in a cross, for whoever waits here to read
    k.floor(M.inset(p.outline, M.rim(k) + 0.42), 0.003, ['flag', INK.flag.map((v) => v * 0.6)]); plates(k, M.box2([6, 18], 22, 22, 0), 2.2, (i, j) => (Math.abs(i - 4.5) < 3 && Math.abs(j - 4.5) < 3 && (i + j) % 2 === 0)); k.ring([6, 18], 9.4, 0.12, 0, 0.0122, M.OLD);
    for (const x of [0.4, 6, 11.6]) M.sconce(k, [x, 1.9], 0, 4.4, 2);
    strew(k, { wax: [[-15, 20.6, 5], [26.6, 8, 5], [27, 17.6, 5], [-13.8, 28, 4], [15.8, 1.6, 3], [-4.6, 0.6, 3]], sheets: [[0, 9, 5, 1.8], [14.6, 26, 5, 1.8], [18, 12, 4]], books: [[14.4, 5.4, 4], [-9, 22.6, 4], [24, 20.4, 4]] });
  },
  'index-court'(k, p) {
    k.floor(M.inset(p.outline, M.rim(k) + 0.42), 0.006, ['plank', INK.plank], { turn: 0.52 }); // the boards lie askew to every wall: nothing on them may pass for a lane
    for (const s of sides) back(k, [-112 + s * 44, -40], s * E, 2, 12, 26);
    for (const s of sides) M.lights(k, [-112 + s * 44, -40], s * E, 2, 12, 4.6, { h: 26, pages: [s < 0 ? 0 : 1] });
    for (const s of sides) { M.lights(k, [-112 + s * 29, -51], 0, 1, 13, 4.6, { h: 25 }); const q = M.jib(k, [-112 + s * 34.6, -49.5], -s * 0.35, 15.4, 6.4, 1.5, 0.6); s < 0 ? M.firepan(k, q, 15.6, 7.2, 0.9, 1.8) : M.hook(k, q, 15.6, 7.4); }
    strew(k, { sheets: [[-125, -27, 4, 2], [-97, -24, 4, 2], [-134, 1, 4], [-91, 8, 4], [-112, 14.6, 4]], books: [[-136, -22, 4], [-88.4, -20, 4]] });
    for (const [x, z, n] of [[-133.4, -34, 5], [-90.6, -34.4, 5], [-140.6, 0.6, 5], [-84.6, 4.6, 4], [-132, 9.4, 4], [-104, 16.4, 5], [-119.6, 16.2, 4], [-142.6, -29, 3]]) M.candles(k, [x, z], n);
  },
  'margins-west-exit'(k, p) { // the last room is filed and shut: bare squares, one path of plates to the arch
    plates(k, M.box2([-216, -16], 26.4, 4.4, 0), 2.2, (i) => i % 4 < 2); for (const s of sides) for (const x of [-228, -218, -208]) M.sconce(k, [x, -16 + s * 13.2], s > 0 ? S : 0, 4.4, 2);
    strew(k, { wax: [[-196.8, -31, 5], [-196.8, -1, 5], [-234.6, -26, 5], [-234.6, -6, 5], [-212, -28.4, 4], [-222, -3.4, 4]], sheets: [[-207, -21, 5, 1.6], [-222, -10.6, 5, 1.6], [-213, -8, 4]], books: [[-226, -27, 4], [-212.6, -4, 4], [-198.4, -21, 3]] });
  },
};

// the far hall lies deeper in the dark than elsewhere, as in the paintings
const DUSK = { fog: 0x323a3b, sky: [0x323a3b, 0x323a3b, 0x323a3b], cloud: [0x333d3e, 0x313a3b, 0x2f3839], mist: 28 };
export const stages = {
  'keep-it-dark': level({ light: DUSK, tone: { con: 1.18, expo: 1.07 }, pieces: { drum, altar }, rooms: dark, roads: ways(3, 'DPCBVCDV'), openings: { 'slip-sorting-hall': [well(-162, 38, 8, 4.36), well(-149, 38, 8, 4.36)], 'card-bridge-deck': [well(-57.4, 151, 9.64, 5.72), well(-26.6, 151, 9.64, 5.72)], 'altar-rotunda': [well(139, -51, 7.26, 5.58, E), well(139, -17, 7.26, 5.58, E)] }, floors: { 'drawer-entry': 'stone', 'slip-sorting-hall': 'plain', 'card-bridge-deck': 'channel', 'tab-vault': 'plain', 'drum-overlook': 'plain', 'altar-rotunda': 'plain', 'index-exit': 'aisle' } }),
  'the-catalogue': level({ light: DUSK, tone: { con: 1.18, expo: 1.13 }, pieces: { gallery, rails }, rooms: file, roads: ways(4, 'DDBDPLCV'), decks: { 'p-a4-3': 'iron' }, floors: { 'alpha-entry': 'plain', 'filing-gallery-s': 'plain', 'index-loft-n': 'chevron', 'card-vault': 'plain', 'tab-vestibule': 'plain', 'index-court': 'plain', 'margins-west-exit': 'aisle' } }),
};
