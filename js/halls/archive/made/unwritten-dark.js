// Three Signs, room by room: the dark library for the last time. The red line thins, one letter has gone from its row, and at the far door the white begins.
import { at, angle, len, sides, E } from '../craft.js';
import { INK } from './materials.js';
import { KIT, cluster } from './kit.js';
import { SHELF } from './pictures.js';
import { pick, TAU } from './bench.js';
import { inset, WATER } from './ground.js';
import { claim, clock, creep } from './unwritten-stuff.js';
import { bracket } from './unwritten-portal.js';
import * as S from './unwritten-signs.js';
import * as L from './unwritten-linen.js';

const { sin, cos, max, min, abs, round, floor, PI } = Math;
const FLAG = ['flag', INK.flag], PARQUET = ['unwritten-parquet', [0.36, 0.245, 0.166]], BRASS = ['brass', INK.brass], RED = ['lacquer', INK.red], TYPES = ['unwritten-types', [0.42, 0.33, 0.25]];
// inlay trodden dull: true metal and lacquer flash white along a whole side of the court when the light falls along it
const WORN = ['stone', [0.36, 0.25, 0.105]], DYED = ['stone', [0.34, 0.03, 0.035]];
const line = (k, P, d0, d1, y, c, h = 0.012) => { const A = inset(P, d0), B = inset(P, d1); for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; k.slab([A[i], A[j], B[j], B[i]], y, h, c); } };
const octagon = ([x, z], apothem) => Array.from({ length: 8 }, (_, i) => { const t = ((i + 0.5) * PI) / 4, r = apothem / cos(PI / 8); return [x + r * sin(t), z - r * cos(t)]; });
const quad = ([x, z], w, d, a = 0) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => at([x, z], a, u, v));
// the slab under a group of letter plates, framed in brass
const plates = (k, c, w, d, y = 0.018) => { const P = quad(c, w, d); k.floor(P, y, TYPES); line(k, P, -0.14, 0.02, y - 0.004, ['iron', INK.steel], 0.018); };
// limewash that comes in from one side. f(x, z): how much of it, 0 to 1
const limewash = (k, f, n = 22) => { const O = k.part.outline, r = 0.5, X = max(...O.map((q) => abs(q[0] - k.part.x))) - r, Z = max(...O.map((q) => abs(q[1] - k.part.z))) - r, P = k.part; creep(k, Array.from({ length: n + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => { const x = P.x - X + (2 * X * i) / n, z = P.z - Z + (2 * Z * j) / n; return [x, z, max(0, min(1, f(x, z)))]; })), 0.028); };
const loose = (k, c, r, n, kind, seed) => { for (let i = 0; i < n; i++) { const t = pick(i, seed) * TAU, q = r * (0.35 + 0.65 * pick(seed, i, 2)), v = [c[0] + cos(t) * q, c[1] + sin(t) * q]; if (k.part.id === 'lectern-octagon' && abs(len(v, [112, 58]) - 18.9) < 1.9) continue; k.lying(v, pick(i, 5) * 7, 0.044, 0.42 + 0.26 * pick(i, 7), kind, i); } };

// the fronts of the cases round the octagon, as ../unwritten.js sets them out, and where pages hang on them
const RIM = [[[116, 20.4], 0, [-5.2, 5.2]], [[70.4, 53.4], -E, [0]], [[141, 28], PI / 4, [0]], [[153, 58], E, [-6.5, 6.5]], [[105, 93], PI, [0]]];
// A long wall of the stacks behind the roads to the north-west, two storeys of lit books with a gallery between them, so that the court of the signs
// stands in a ring of shelves and not on the edge of nothing. All of it far away: a few faces for each bay
function ranges(k, p, a, bays, span = 12.6, h = 27) {
  const y0 = -k.y, w = bays * span, S = { stone: ['stone', [0.1, 0.105, 0.112]], deep: ['walnut', INK.recess], wood: ['walnut', INK.walnut], trim: ['walnut', INK.oak] }, mid = h * 0.5, F = (x, y, z) => { const q = at(p, a, x, z); return [q[0], k.y + y, q[1]]; };
  k.box(p, w + 5, 7.4, y0 - 5.6, 5.6 + 1.5, S.stone, a); k.box(at(p, a, 0, -1.6), w + 1, 1.2, y0 + 1.5, h - 1.5, S.deep, a); for (const [y, d, t] of [[1.5, 5.6, 0.5], [mid, 6, 0.55], [h, 5.2, 0.9]]) k.box(at(p, a, 0, 0.2), w + 3, d, y0 + y, t, S.trim, a);
  for (let i = 0; i <= bays; i++) k.box(at(p, a, (i - bays / 2) * span, 0.3), 1.7, 3.6, y0 + 1.6, h - 1.4, S.wood, a);
  for (let i = 0; i < bays; i++) for (const up of [0, 1]) { const x = (i + 0.5 - bays / 2) * span, y = y0 + (up ? mid + 0.6 : 2.1), H = mid - 1.4, W = span - 1.9, u = pick(i, up, p[0]), v = floor(u * 9) / SHELF.rows, rows = round(H / 0.95); k.card([F(x - W / 2, y, -0.9), F(x + W / 2, y, -0.9), F(x + W / 2, y + H, -0.9), F(x - W / 2, y + H, -0.9)], [u, v, u + W / SHELF.long, v + rows / SHELF.rows], ['spines', INK.spine], 0.8 + 0.4 * u); for (let j = 1; j < rows; j++) k.bar3(F(x - W / 2, y + (j * H) / rows, -0.82), F(x + W / 2, y + (j * H) / rows, -0.82), 0.12, 0.12, S.trim); k.box(at(p, a, x, -0.75), 0.24, 0.2, y, H, S.trim, a); const g = at(p, a, x - span / 2, 2.5); k.box(g, 0.9, 1.2, y + 4.1, 0.2, ['brass', INK.bronze], a); k.lathe(g, y + 4.3, [[0.12, 0], [0.12, 0.8], [0, 0.82]], ['wax', [0.8, 0.7, 0.5]], { n: 6 }); k.flame(g, y + 5.3, 0.62, 0); }
  for (const [e, t] of [[0.12, 0.16], [1.15, 0.2]]) k.box(at(p, a, 0, 3), w + 2, 0.18, y0 + mid + 0.5 + e, t, S.trim, a); for (let i = 0; i <= w / 1.05; i++) k.bar3(F(i * 1.05 - w / 2, y0 + mid + 0.6, 3), F(i * 1.05 - w / 2, y0 + mid + 1.7, 3), 0.11, 0.11, S.wood);
}
// Books on the back of a case too, where a road leads past it
function backs(k, p, a, w, h) {
  const F = (x, y, z = 0) => { const q = at(p, a, x, z); return [q[0], k.y + y, q[1]]; }, oak = ['walnut', INK.oak], rows = round((h - 2.4) / 0.95), dy = (h - 2.4) / rows; for (const [u, x0, x1] of [[0.13, -w / 2, -0.14], [0.57, 0.14, w / 2]]) k.card([F(x0, 1.4), F(x1, 1.4), F(x1, h - 1), F(x0, h - 1)], [u, 0.25, u + (x1 - x0) / SHELF.long, 0.25 + rows / SHELF.rows], ['spines', INK.spine], 0.62);
  for (let j = 0; j <= rows; j++) k.bar3(F(-w / 2, 1.4 + j * dy, 0.1), F(w / 2, 1.4 + j * dy, 0.1), 0.3, 0.08, oak); for (const x of [-w / 2, 0, w / 2]) k.bar3(F(x, 1, 0.14), F(x, h - 0.6, 0.14), 0.34, 0.36, oak);
}
const enclosure = (k, white) => { KIT.enclosure(k, white); ranges(k, [70, -26], 0.735, 4); ranges(k, [104, -42], -0.12, 4); ranges(k, [22.4, 43.2], -1.12, 1, 12.6, 20); ranges(k, [17.6, 40.8], -1.12 + PI, 1, 12.6, 20); ranges(k, [50, 141], -2.5, 5, 12.6, 21); };
// South-west of the court the hall went under. Cases lean out of the ink there, a desk floats, candles burn on what is left: all of it lower than the floor
function drowned(k) {
  const y0 = WATER - k.y;
  const stand = (p, a, w, h, sink, roll, pitch, u) => { const b = k.warp({ o: [p[0], WATER - sink, p[1]], a, roll, pitch }); b.y = 0; const F = (x, y, z) => { const q = at(p, a, x, z); return [q[0], y, q[1]]; }, oak = ['walnut', INK.oak], n = max(1, round(w / 2)); b.box(at(p, a, 0, -0.3), w, 0.5, 0, h, ['walnut', INK.umber], a); for (let i = 0; i <= n; i++) b.box(at(p, a, (i / n - 0.5) * w, 0.1), 0.16, 1.3, 0, h, oak, a); for (let y = 0.2; y < h; y += 0.95) b.box(at(p, a, 0, 0.1), w, 1.2, y - 0.06, 0.1, oak, a); b.box(p, w + 0.4, 1.7, h, 0.24, oak, a); b.card([F(-w / 2, 0.2, 0.55), F(w / 2, 0.2, 0.55), F(w / 2, h, 0.55), F(-w / 2, h, 0.55)], [u, 0.25, u + w / SHELF.long, 0.25 + round(h / 0.95) / SHELF.rows], ['spines', INK.spine], 1.7); };
  for (const [x, z, a, w, h, sink, roll, pitch] of [[74, 96, -2.2, 7.6, 7.4, 3.1, 0.13, 0.1], [63.5, 101.5, -2.6, 9.2, 8, 3.6, -0.1, -0.12], [84, 103, -2.9, 6.4, 7, 2.7, -0.2, 0.08], [54, 112, -2.2, 10, 8.4, 3.8, 0.08, 0.1], [73, 113, -2.7, 7.4, 7.6, 3, 0.2, -0.1]]) stand([x, z], a, w, h, sink, roll, pitch, pick(x, z) * 0.8);
  for (const [x, z, h, s] of [[78.6, 91.4, 1.0, 1], [69, 98.6, 0.7, 0.8], [80, 98, 0.8, 0.9], [62, 106, 0.9, 1], [71.6, 106, 0.7, 0.8]]) { const p = [x, z]; k.box(p, 2.6 * s, 1.5 * s, y0 - 0.5, 0.5 + h * 0.4, ['walnut', INK.umber], pick(x) * 3); const y = y0 + h * 0.4; for (const [u, v, t] of [[0, 0, 0.7], [0.34, 0.1, 0.45], [-0.3, 0.16, 0.34]]) { const q = [x + u, z + v]; k.lathe(q, y, [[0.13, 0], [0.12, t], [0.03, t + 0.02], [0, t]], ['wax', INK.tallow], { n: 8 }); k.flame(q, y + t + 0.12, 0.34, u ? 0 : 1, true); } }
}
const dress = {
  'clue-west-quay'(k) { // plates of old type lie where the presses stood
    plates(k, [-207.4, -64], 9.2, 9.2); plates(k, [-184.6, -64], 9.2, 9.2); loose(k, [-207, -56], 5, 8, 'struck', 2);
  },
  'register-wing'(k) { plates(k, [-98, -112], 18.4, 13.8); for (const x of [-117.4, -78.6]) plates(k, [x, -112], 4.6, 18.4); plates(k, [-98, -95.6], 18.4, 4.6); loose(k, [-101, -124], 7, 12, 'struck', 3); loose(k, [-84, -98], 6, 7, 'struck', 9); }, // names under every step
  'card-wing'(k) { for (const [x, z] of [[-107.4, 36.2], [-76.6, 36.2], [-76.6, 55.8]]) k.floor(quad([x, z], 9.2, 9.2), 0.0175, PARQUET); loose(k, [-104, 45], 7, 14, 'blank', 5); loose(k, [-78, 34], 6, 8, 'blank', 6); },
  'blank-book-vault'(k) { // the first pale room, behind bare brackets
    limewash(k, (x, z) => 0.12 + 0.034 * (z - 104) + 0.03 * abs(x + 92)); for (let i = 0; i < 7; i++) bracket(k, at([-92, 122.9], PI, (i - 3) * 3.3), PI, 6.2, 1.15);
    loose(k, [-92, 114], 9, 14, 'white', 4); L.drift(k, [-104.4, 120], -E, 5, 1.6, 26, { y: 0.03, rise: 0.4 }); L.drift(k, [-96, 122], 0, 6, 1.4, 24, { y: 0.03, rise: 0.4 });
  },
  'trident-hub'(k) { // three slots, a trident, point the three ways on
    for (const x of [-9, -2, 5]) S.channel(k, [x, x === -2 ? -6 : -4.6], E, x === -2 ? 12 : 9, 0.86); S.channel(k, [-2, 3.2], 0, 14.9, 0.86); loose(k, [-18, 8], 5, 8, 'struck', 8);
  },
  'lectern-octagon'(k) { // parquet inside stone inside ink: the court of the three signs
    const c = [112, 58], P = k.part.outline; k.floor(P, 0.015, FLAG); line(k, P, 1.9, 2.04, 0.008, ['stone', [0.1, 0.095, 0.09]]); const O = octagon(c, 16.7); k.floor(O, 0.0185, PARQUET); for (const [d0, d1, m] of [[-0.05, 0.07, WORN], [0.16, 0.44, DYED], [0.53, 0.65, WORN]]) line(k, O, d0, d1, 0.01, m, 0.014);
    { const M = octagon(c, 6.3), L0 = k.lot('unwritten-rosette'), id = M.map(([x, z]) => L0.v([x, k.y + 0.022, z], [0, 1, 0], [0.235, 0.225, 0.2], 1, 0.5 + (x - c[0]) / 12.78, 0.5 + (z - c[1]) / 12.78)); for (let i = 1; i < 7; i++) L0.t(id[0], id[i + 1], id[i]); line(k, M, -0.16, 0.04, 0.012, WORN, 0.0145); }
    drowned(k); backs(k, at([70.4, 53.4], E, 0, 3.75), E, 10.4, 23);
    // the margin: pages hung from the fronts of the cases all round, candles in the corners of the rail
    const P2 = inset(P, 1.15); for (let i = 0; i < P2.length; i++) cluster(k, P2[i], i, 0.02, [[0, 0, 0.62, 0.12], [0.3, 0.12, 0.38, 0.1], [-0.16, 0.26, 0.26, 0.11], [0.08, -0.28, 0.46, 0.09]].slice(0, 2 + (i % 3)));
    for (const [q, a, xs] of RIM) for (const x of xs) { const h = 7 + 1.6 * pick(x, q[0]), w = 2.5 + 0.5 * pick(q[1], x), o = at(q, a, x, 2.75), y = 20.2 - h - 2.2 * pick(x, q[1], 2); k.whole(() => { KIT.page(k, o, a, y, w, h, 'struck'); k.box(o, w + 0.5, 0.16, y + h - 0.1, 0.16, ['iron', INK.iron], a); for (const s of sides) k.chain(at(o, a, s * w * 0.4), 22.4, y + h + 0.05); for (const s of sides) k.box(at(o, a, s * w * 0.4, -0.5), 0.12, 1.1, 22.3, 0.14, ['iron', INK.iron], a); }); }
    loose(k, [112, 39], 4, 7, 'struck', 1); loose(k, [128, 62], 4, 6, 'blank', 2); loose(k, [96, 62], 4, 6, 'white', 3);
    let now = 0; k.c.watching?.push((game, dt) => { clock((now += dt || 0)); });
  },
  'veil-clue-exit'(k) { // boards, and the white coming over them from the far door
    const e = k.c.lay.plan.items.find((q) => q.type === 'exit'), o = [k.part.x, k.part.z], d = [e.x - o[0], e.y - o[1]], l = Math.hypot(...d); limewash(k, (x, z) => 0.42 + (0.72 * ((x - o[0]) * d[0] + (z - o[1]) * d[1])) / (l * l)); loose(k, [e.x - d[0] * 0.25, e.y - d[1] * 0.25], 8, 26, 'white', 5); loose(k, o, 12, 10, 'white', 7);
    const a = Math.atan2(-d[0], d[1]) + PI; L.drift(k, at(o, a, -8.4, -13.4), a, 6, 1.8, 34, { y: 0.03, rise: 0.4 }); L.drift(k, at(o, a, 8.8, -12.6), a, 5, 1.6, 26, { y: 0.03, rise: 0.36 });
  },
};
// The red line of the first landing: it narrows as it goes, breaks, and is drops at the end
function thin(k, id, from, turn) {
  const q = k.thresholds?.get(id); if (!q) return; const P = [from, [turn, from[1]], [turn, q[1]], q], all = P.slice(1).reduce((s, p, i) => s + len(P[i], p), 0); let run = 0;
  for (let i = 1; i < P.length; i++) { const l = len(P[i - 1], P[i]), a = angle(P[i - 1], P[i]), n = max(1, round(l / 0.55)); for (let j = 0; j < n; j++) { const t = (run + (j * l) / n) / all, w = 0.42 * (1 - t) ** 0.8 + 0.05, m = at(P[i - 1], a, ((j + 0.5) * l) / n, 0.03 * sin((run + j) * 1.7)); if (t < 0.55) for (const s of sides) k.box(at(m, a, 0, s * (w / 2 + 0.09)), l / n + 0.01, 0.05, 0.02, 0.022, ['brass', INK.bronze], a); if (pick(j, i, 6) < t * 0.75 - 0.1) { if (pick(j, i) > 0.5) k.lathe(m, 0.03, [[0, 0.008], [w * 0.6, 0.007], [w * 0.7, 0]], RED, { n: 10 }); continue; } k.box(m, l / n + 0.012, w, 0.022, 0.014, RED, a); } run += l; }
}
const roads = Object.fromEntries(['1', '2', '3', '4', '5', '6', '7', '8', '9', 'sec'].map((i) => ['p-a11-' + i, (k, b) => { claim(k); if (i !== '9' && i !== 'sec') return; const a = angle(b.A, b.C), l = b.s1 - b.s0, n = 26; for (let j = 0; j < n; j++) { const t = b.s0 + pick(j, 4) ** (i === '9' ? 0.6 : 1) * l, part = b.parts.find(([u, v]) => t >= u && t <= v); if (part && part[2] === part[3]) k.lying(at(b.A, a, t, (pick(j, 8) - 0.5) * 2 * (b.w - 0.6)), pick(j, 6) * 7, part[2] + 0.02, 0.5, 'white', j); } }]));
export const dark = {
  pieces: { lectern: S.lectern, letters: S.letters, slots: S.slots, pool: S.pool, page: S.page, enclosure, tiles: S.tiles, heap: S.heap, thin, greatpress: S.greatpress, loom: L.loom, veil: L.veil, pier: (k, p, a, h, w, d, y, pale) => (pale ? L.pier : KIT.pier)(k, p, a, h, w, d, y, pale) },
  floors: { 'register-wing': 'aisle', 'trident-hub': 'stone', 'card-wing': 'cross', 'veil-clue-exit': 'long' },
  rooms: Object.fromEntries(Object.entries(dress).map(([id, draw]) => [id, (k) => { claim(k); draw(k); }])), roads, back: null,
  light: { pale: true }, // the limewash is as white as the last level: warnings are drawn in ink here too, which reads on the dark boards as well
};
