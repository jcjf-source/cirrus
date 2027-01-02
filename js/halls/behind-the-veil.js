// Behind the Veil: the archive that nobody admits to. Stores of lamps without a number, reading aisles as high as a nave, a yard where the shelves
// were hoisted up, and a round court of galleries with one lantern in it. Its plan and its fights are those of the approved grey level
// (cathedral/archive.js).
import { T } from '../gfx.js';
import { at as over, box2, polar, rad } from './cathedral/blocks.js';
import { archiveRooms } from './cathedral/archive.js';
import { candleRow } from './cathedral/carver.js';
import { adrift, clouds, distant, finished } from './cathedral/finished.js';
import { bracketLamp, waxed } from './cathedral/ironwork.js';
import { greatLantern, lamp, lampOnFloor as floorLamp, lampRack, shelves } from './cathedral/library.js';
import { crowned, flight, railed, steps } from './cathedral/hidden.js';
import { beam, spot } from './cathedral/light.js';
import { surroundings, walk } from './cathedral/precinct.js';
import { runner } from './ground.js';
import { cluster, fall, shelfOf } from './vigil/candles.js';
import { SIDES, line, masonry, parapet } from './vigil/masonry.js';
import { woods } from './waxworks/forge.js';
import { chandelier, crate, oak, pine, saintIn, standard, sun } from './vigil/props.js';
import { lampFloor } from './roundel.js';
import { arch, pier } from './cathedral/vault.js';
import { cast, rings as bands, shades, uplight, warmths } from './trodden.js';
import { INLAY, courtRings, instrument, rings } from './processional/building.js';
import { brazier } from './processional/engines.js';
import { book, papers, stack as books } from './processional/furnishings.js';

const { PI, sin, cos, min, max, abs, round, hypot } = Math, H = PI / 2;
const parchment = [0.52, 0.43, 0.3], trodden = [0.39, 0.33, 0.23]; woods.add(parchment); woods.add(trodden); // trodden: what has lain on the floor for years, hardly paler than the flags
const look = { 'uncounted-door': 'cool', 'unnamed-lamps': 'warm', 'reading-aisles': 'cool', 'hoisting-loft': 'warm', 'crane-yard': 'pale', 'uncounted-rotunda': 'pale', 'quiet-rooms': 'pale' };
const stands = (k, list) => { for (const [x, z] of list) { k.stop(box2([x, z], 0.9, 0.9)); standard(k.q, x, z, k.y, true, x); } };
// the shelves of the grey level, with something on them. kind: by turns, what each one keeps. opt.state(p, y, seed) tells the bays apart: 'lit' from
// within, [parts] that have come down, or 'rail', with a ladder that runs along it
const filled = (k, kinds, opt = {}) => ({ stack(p, a, w, y, h, { seed, lamps, depth }) {
  const kind = lamps ? kinds[1] ?? kinds[0] : kinds[0], far = y > 14;
  const dim = opt.dim?.(p, y); if (k.layer === 'panel') { k.doorwork = (q) => shelves(q, p[0], p[1], q.y + y, -a, w, h, { depth, kind, burn: 0, plinth: 0.5 }); return; }
  const state = opt.state?.(p, y, seed), broken_ = Array.isArray(state) ? state : undefined, lit = state === 'lit';
  shelves(k.q, p[0], p[1], k.y + y, -a, w, h, { depth, inner: lit, wreck: broken_, kind: lit || broken_ ? 'books' : seed % 3 === 1 && !lamps ? 'jars' : kind, far, plinth: y ? 0.4 : 0.86, burn: lit ? 0.5 : broken_ || seed % 3 === 1 ? 0 : far ? 0.2 : 0.35, bare: seed % 4 === 2 && !dim && !lit ? 0.55 : undefined, full: true, ...(dim && { dim, tone: 0.2, burn: 0 }) });
  if (state === 'rail') { railed(k.q, p, a, k.y + y, w, depth, min(h - 1.3, 6.2), w * 0.17); return; } if (broken_ || lit) return;
  if (!y && (lamps ? seed % 4 === 2 : seed % 3 === 0) && w > 5) ladder(k, p, a, depth, min(h - 0.5, 6.4), (seed % 2 ? 1 : -1) * w * 0.24);
} });
// a ladder that leans on the shelves, and the books somebody took down and never put back
function ladder(k, p, a, depth, h, u) {
  const { q, y } = k, F = q.M.child([p[0], y, p[1]], -a), z0 = depth / 2 + 0.52, z1 = depth / 2 + 0.06; for (const s of SIDES) F.beam([u + s * 0.27, 0, z0], [u + s * 0.24, h, z1], 0.075, 0.1, oak, 0.012); for (let i = 1, n = round(h / 0.36); i < n; i++) { const t = i / n, z = z0 + (z1 - z0) * t; F.beam([u - 0.26, h * t, z], [u + 0.26, h * t, z], 0.05, 0.05, pine, 0.008); }
  books(q, F, u + 0.85, depth / 2 + 0.3, 0, 5, 1.1); books(q, F, u + 1.5, depth / 2 + 0.26, 0, 3, 1.1); books(q, F, u - 0.95, depth / 2 + 0.28, 0, 4, 1.15);
}
// A shelf has come down here: a slope of books and scrolls with broken stone in it, highest against the wall behind. It faces yaw
function fallen(k, x, z, yaw, { w = 4.4, d = 2, h = 1.1 } = {}) {
  const { q, y } = k, F = q.M.child([x, y, z], yaw), R = q.S.R; k.stop(box2([x, z], w, d, -yaw)); const on = (u, v) => h * max(0, 1 - (2 * abs(u) / w) ** 1.8) * max(0, 0.62 - v / d);
  for (let i = 0; i < 9; i++) { const u = R(-0.42, 0.42) * w, v = R(-0.4, 0.2) * d, H0 = max(0.3, on(u, v)), [a, b] = [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v]; q.S.block(a, y + H0 / 2, b, R(0.5, 1.1), H0, R(0.45, 0.8), yaw + R(-0.5, 0.5), 0.5 * R(0.85, 1.15), { b: 0.05 }); }
  for (const [f, g, e] of [[0.86, 0.3, 0.9], [0.6, 0.52, 0.66], [0.34, 0.74, 0.44]]) q.S.block(x - sin(yaw) * d * (0.5 - e / 2), y + h * g / 2, z - cos(yaw) * d * (0.5 - e / 2), w * f, h * g, d * e, yaw, 0.4, { b: 0.06 });
  for (let i = 0; i < 46; i++) { const u = R(-0.5, 0.5) * w, v = R(-0.5, 0.5) * d; book(F.child([u, on(u, v) * 0.8 + R(0, 0.05), v], [R(-0.3, 0.3), R(6.28), R(-0.3, 0.3)]), [0, 0, 0], R(0.46, 0.66), R(0.1, 0.17), R(0.34, 0.46), R(9)); }
  for (let i = 0; i < 20; i++) { const u = R(-0.45, 0.45) * w, v = R(0.34, 0.8) * d, a = R(3.1), Y = 0.09; F.rod([u - cos(a) * 0.34, Y, v - sin(a) * 0.34], [u + cos(a) * 0.34, Y, v + sin(a) * 0.34], 0.085, parchment, 6); } cluster(q, x + cos(yaw) * w * 0.36 + sin(yaw) * d * 0.4, y, z - sin(yaw) * w * 0.36 + cos(yaw) * d * 0.4, { r: 0.5, n: 7, k: 1.1, light: 1.2 }); warmths(k.c.w, y + 0.01, [[x + sin(yaw) * 2, z + cos(yaw) * 2, 10, 9, 1.5]]); papers(q, F, Array.from({ length: 20 }, () => [R(-0.6, 0.6) * w, R(0.45, 1.05) * d]));
}
// lamps that wait to be counted, on a low table and round it
function uncounted(k, x, z, yaw) {
  const { q, y } = k, F = q.M.child([x, y, z], yaw), R = q.S.R; k.stop(box2([x, z], 2.9, 1.4, -yaw)); for (let i = 0; i < 4; i++) F.box([0, 0.66, (i - 1.5) * 0.28], [2.3 + 0.06 * (i % 2), 0.09, 0.27], i % 2 ? oak : pine, 0, 0.015); for (const s of SIDES) { F.box([s * 0.9, 0.31, 0], [0.14, 0.62, 0.95], oak, 0, 0.02); } F.box([0, 0.28, 0], [1.7, 0.12, 0.12], oak, 0, 0.02);
  for (const [u, v, h] of [[-0.85, 0.1, 0.62], [-0.35, -0.15, 0.85], [0.15, 0.2, 0.58], [0.9, -0.05, 0.7]]) lamp(F, [u, 0.71, v], h, R(1)); for (const [u, v, h] of [[-1.35, 0.35, 0.9], [-1.2, -0.3, 0.62], [1.42, 0.25, 0.8], [0.4, 0.72, 0.5], [-0.35, 0.75, 0.6]]) lamp(F, [u, 0, v], h, R(1)); books(q, F, 0.52, 0.1, 0.71, 3); papers(q, F, [[-0.05, 0.95], [1.1, 0.9], [-0.9, 0.95]]);
}

// Pages that were let fall, and lists that came unrolled, in a few drifts: thin, flat and dull. L: [x, z, how wide, how many]
function strewn(k, L) {
  const { q, y } = k, R = q.S.R; for (const [x, z, r, n] of L) { const P = Array.from({ length: n }, () => { const a = R(6.28), d = r * R() ** 0.7; return [x + cos(a) * d * 1.3, z + sin(a) * d]; }).filter(([u, v]) => k.c.lay.shapeOf(u, v)); for (const [u, v] of P) { const k = R(0.55, 0.8), g = new T.PlaneGeometry(k * 0.72, k, 3, 3).rotateX(-H), V = g.attributes.position; for (let j = 0; j < V.count; j++) V.setY(j, 0.014 + 0.05 * max(0, V.getX(j) + V.getZ(j) - 0.3)); g.computeVertexNormals(); q.M.child([u, y + R(0.008), v], R(6.28)).put(g, [0, 0, 0], trodden); }
    for (let i = 0; i < 2; i++) { const a = R(3.1), l = R(1.5, 2.3), u = x + R(-0.7, 0.7) * r, v = z + R(-0.6, 0.6) * r, g = new T.PlaneGeometry(0.42, l, 1, 12).rotateX(-H), V = g.attributes.position; for (let j = 0; j < V.count; j++) { const t = V.getZ(j); V.setX(j, V.getX(j) + 0.1 * sin(t * 2.2 + i)); V.setY(j, 0.016 + 0.012 * sin(t * 7) ** 2); } g.computeVertexNormals(); q.M.child([u, y, v], a).put(g, [0, 0, 0], trodden); } }
}

const lampOnFloor = (k, x, z, h) => { k.stop(box2([x, z], 0.9, 0.9)); floorLamp(k.q, x, z, k.y, h); };
const O = [-92, -64];
function store(k, q, c, p) {
  const north = { 21: ['lit', undefined], 43: ['rail', 'lit'], 54: ['lit', [1]], 65: [[2, 3], undefined], 77: [undefined, 'lit'] };
  k.own = filled(k, ['books', 'lamps'], { state: (at, y) => (at[1] < 108 ? north[round(at[0])]?.[y > 3 ? 1 : 0] : undefined) }); archiveRooms['unnamed-lamps'](k); k.own = undefined; instrument(q, 43, 127, p.y, 10.1);
  // what is left of the vaults still carries the racks
  const at = (i) => [15 + 11.2 * i, 100], to = (i) => [15 + 11.2 * i, 154], opt = { band: 1.54, depth: 2.14 }; for (const [i, s, f] of [[0, 0, 0.3], [2, 0, 0.36], [4, 0, 0.42], [4, 1, 0.4], [5, 0, 0.42]]) { const [x, Y, z] = k.tip(at(i), to(i), 14.1, 29, opt, s, f); lampRack(q, x, z, p.y + 11.5 + (i % 3), s ? 0.2 : -0.15 * i, Y + 0.3); }
  for (const [x, z] of [[21, 107.5], [64.5, 107.5], [20.5, 146], [66, 146.4]]) { k.stop(box2([x, z], 2.2, 2.2)); brazier(q, x, z, p.y, { r: 1.05, h: 1.5 }); }
  uncounted(k, 49, 103.2, 0.05); uncounted(k, 77.6, 140, -H); uncounted(k, 11, 105.5, 0.8); lampOnFloor(k, 52.8, 104.4); lampOnFloor(k, 7.4, 134.6, 1); c.mark('dust', 30, 112, 8); c.mark('crack', 58, 142, 7);
  // round the instrument a band of long stones, and from it a way to every door; dust and damp on the rest, and the light of the braziers
  const y = p.y + 0.01, S = q.S; bands(S, 43, 127, y, [[11.2, 0.3, 0.3, 1.8], [12.9, 1.7, 0.66, 2.1], [13.2, 0.3, 0.3, 1.8]], { gone: 0.08 }); bands(S, 43, 127, y, [[19.2, 0.3, 0.3, 2], [20.3, 1.1, 0.56, 1.7], [20.6, 0.3, 0.3, 2]], { gone: 0.1, keep: (x, z) => c.lay.shapeOf(x, z)?.id === p.id && abs(x - 36.4) > 2.6 && abs(z - 127) > 2.6 });
  for (const [a, b] of [[[36.4, 115.2], [35.4, 99.4]], [[56.6, 127], [82.4, 127]], [[29.4, 127], [3.6, 127]]]) runner(S, a, b, 4.4, y, { tone: 0.54 });
  shades(c.w, y, [[67, 133, 15, 14, 0.6], [16, 119, 15, 14, 0.6], [46, 105.5, 16, 8, 0.7, 0]], 0x40434e);
  warmths(c.w, y, [[24, 112, 27, 22, 1.9], [62, 112, 27, 22, 1.9], [24, 143, 17, 15, 1.5], [63, 143.4, 17, 15, 1.5], [49, 106.5, 13, 9, 1.3], [76, 138, 12, 14, 1]]);
  // the moon stands in the broken bays of the south wall, and lies over the instrument from there
  for (const [u, v, wide, long, power] of [[46.5, 131, 24, 58, 2.1], [24, 140, 17, 44, 1.9], [66, 134, 15, 42, 1.7]]) cast(c.w, 'moon', u, y, v, wide, long, { yaw: PI + 0.95, colour: 0x9fb4d8, power }); warmths(c.w, y, [[43, 140, 44, 30, 0.8], [18, 134, 26, 26, 0.7], [66, 124, 24, 24, 0.7]], 0x8c9fc4);
  warmths(c.w, y, [[52.8, 105, 8.5, 8.5, 1.1]]); strewn(k, [[29, 139, 3.4, 22], [58, 135.5, 3, 18], [26, 122.5, 2.6, 12], [60.5, 117, 3, 14], [45, 146, 2.6, 12]]);
  fallen(k, 56.6, 101.9, 0, { w: 5, d: 2 }); fallen(k, 9.2, 107.8, 0.82, { w: 4.6 }); fallen(k, 77.4, 148.4, -2.35, { w: 5 }); fallen(k, 80.2, 117.6, -H, { w: 4.4 }); fallen(k, 29.6, 101.7, 0, { w: 3.4, d: 1.7, h: 0.8 });
}
function aisles(k, q, c, p) {
  k.own = filled(k, ['books']); archiveRooms['reading-aisles'](k); k.own = undefined; const W = [[-14, 9], [-6, 32]], E = [[35, 0], [35, 25]], mix = (P, f) => P[0].map((v, i) => v + (P[1][i] - v) * f), opt = { depth: 1.49, band: 1.21 };
  for (const [i, s, f] of [[0, 0, 0.5], [0, 1, 0.42], [1, 1, 0.3], [2, 0, 0.24], [3, 0, 0.42], [3, 1, 0.5]]) { const [x, Y, z] = k.tip(mix(W, i / 3), mix(E, i / 3), 12.1, 22.2, opt, s, f); lampRack(q, x, z, p.y + 9.4 + (i % 2) * 1.2, 1.2 + i * 0.13, Y + 0.3, { lit: i === 2 ? 5 : -1 }); }
  // the light somebody left on the floor, and the long way through
  lampOnFloor(k, 30.4, 3.6, 1.3); lampOnFloor(k, -8.4, 24.8, 1.1); runner(q.S, [14, -1], [6, 29], 3.4, p.y + 0.012, { tone: 0.5 }); const F = q.M.child([0, p.y, 0], 0); papers(q, F, [[28.6, 5.4], [29.6, 2.6], [12, 8], [3, 14], [-3, 27], [21, 22]]); books(q, F, 32.2, 4.6, 0, 4, 1.2); books(q, F, -9.4, 22.8, 0, 3, 1.2); stands(k, [[2.6, -5.6]]); c.mark('dust', 10, 14, 10);
  // behind the row of shelves in the north goes an aisle with an outer wall of its own, half of it fallen. It stands past the edge of the floor
  { const P = [[-3, -5], [6.25, -4.25], [15.5, -3.5], [24.75, -2.75], [34, -2]], z = -10.1; k.ruin([-10, z], [37, z], [4, 8.6, 11.5, 12.6, 11.6, 9.6, 7.2, 4.8, 8.2, 11.8, 12.4, 7], 2.4); P.forEach(([x, n], i) => { pier(k, [x, z + 0.5], 9.7, 1.5); arch(k, [x, n], [x, z + 0.5], 9.7, 3.4, { band: 0.6, depth: 1.1, trim: true, spandrel: i === 3 ? undefined : 13.6, cut: i === 3 ? [0.5, 0.36] : undefined }); }); }
  for (const [x, z, a] of [[-5, 20, rad(-22)], [23, 6, rad(19)]]) { // the two runs in the middle: an end with a blind window in it, a cornice, and what was left lying on top
    const G = q.M.child([x, p.y, z], -a), B = (u, h0, v, w, h, d, t) => { const [X, Z] = over([x, z], a, u, v); q.S.block(X, p.y + h0 + h / 2, Z, w, h, d, -a, t, { b: 0.04 }); };
    for (const s of SIDES) { B(s * 4.98, 0, 0, 0.5, 0.5, 3.06, 0.46); B(s * 4.96, 0.5, 0, 0.36, 3.3, 2.94, 0.5); for (const v of [-1.34, 0, 1.34]) B(s * 5.16, 0.5, v, 0.16, 3.2, 0.22, 0.64); for (const v of [-0.67, 0.67]) { B(s * 5.15, 2.7, v, 0.1, 0.16, 1.3, 0.64); for (const t of SIDES) { const [X, Z] = over([x, z], a, s * 5.16, v + t * 0.3); q.S.block(X, p.y + 3.1, Z, 0.12, 0.86, 0.14, -a, 0.64, { pitch: -t * 0.72, b: 0.02 }); } B(s * 5.15, 0.62, v, 0.06, 0.2, 1.2, 0.6); } for (const v of [-1.5, 1.5]) { B(s * 5.1, 4.24, v, 0.5, 0.5, 0.5, 0.62); const [X, Z] = over([x, z], a, s * 5.1, v); q.S.add(new T.ConeGeometry(0.34, 0.8, 4).rotateY(PI / 4), [X, p.y + 5.12, Z], { r: [0, -a, 0], tone: 0.66 }); } }
    for (const [h0, h, o, t] of [[3.78, 0.16, 0.22, 0.56], [3.94, 0.18, 0.36, 0.68], [4.12, 0.12, 0.24, 0.58]]) for (const s of SIDES) for (let i = 0; i < 6; i++) B((i - 2.5) * 1.76, h0, s * (1.42 + o / 2), 1.74, h, 0.3 + o, t);
    for (const [u, v, n, e] of [[-4, 0.3, 6, 1.3], [-3.3, -0.5, 3, 1.2], [-1.6, 0.1, 8, 1.3], [-0.9, 0.6, 3, 1.2], [1.2, -0.4, 5, 1.3], [1.9, 0.3, 2, 1.3], [3.6, 0, 7, 1.35], [4.2, 0.5, 3, 1.2]]) books(q, G, u, v, 4.0, n, e); papers(q, G, [[0.2, 0.3, 4.02], [2.8, -0.5, 4.02], [-2.5, 0.6, 4.02]]);
  }
  shades(c.w, p.y + 0.01, [[14, 24, 22, 13, 0.8], [-2, 3, 17, 15, 0.8], [27, 16, 14, 14, 0.7]], 0x40434e); warmths(c.w, p.y + 0.01, [[29, 4.6, 13, 12, 1.5], [-7.4, 25, 12, 12, 1.5], [12, -1, 16, 9, 1.2, 0]]);
}
function rotunda(k, q, c, p) {
  const bearings = [-146, -124, -103, -82, -62, -43, -13, 8, 30, 51, 72, 92, 110, 143];
  const lamp = c.lay.items.get('rotunda-bronze-lantern'), states = [{ 2: 'lit', 3: 'rail', 5: [1, 2], 7: 'lit', 8: 'rail', 11: 'lit', 12: [0] }, { 3: 'lit', 4: [1], 6: 'lit', 9: 'lit', 12: 'lit' }, { 4: 'lit', 6: 'lit', 9: 'lit' }], kept = filled(k, ['jars'], { state: (p, y, seed) => { const f = y < 5 ? 0 : y < 14 ? 1 : 2; return states[f][seed - 3 * f]; }, dim: (p, y) => y < 14 && hypot(p[0] - lamp.x, p[1] - lamp.y) < 13 }); // what stands behind the lantern stays dark, so that it is seen against it
  k.own = {
    // some of the bays keep no shelves: a saint stands there in the dark
    stack(p, a, w, y, h, o) {
      const floor = y < 5 ? 0 : y < 14 ? 1 : 2, i = o.seed - 3 * floor; if (k.layer === 'panel' || ![[1, 4, 9], [2, 5, 8, 11], [3, 7, 10]][floor].includes(i)) return kept.stack(p, a, w, y, h, o);
      if (!floor && i === 4) { flight(q, p, a, k.y, w, h); return; } // and in one a flight goes up to the gallery
      const n = [sin(-a), cos(-a)]; masonry(q, p[0] - n[0] * 0.5, k.y + y, p[1] - n[1] * 0.5, w + 0.9, h, 0.5, -a, 0.2, { row: 0.72, long: 1.5 }); saintIn(q, p[0] + n[0] * 0.2, p[1] + n[1] * 0.2, k.y + y, -a, { seed: i * 2.3 + floor });
    },
    rail([x, z], a, w, y) { const u = [cos(a), sin(a)], n = [-sin(a), cos(a)], e = line(c, { x: x - (u[0] * w) / 2, y: z - (u[1] * w) / 2 }, { x: x + (u[0] * w) / 2, y: z + (u[1] * w) / 2 }, { x: n[0], y: n[1] }, k.y + y), high = y > 20, turn = round(a * 9 + y) % 3; parapet(q, e, { v: 0, wax: high ? 0.1 : turn ? 0.3 : 0.8, gone: 0.08, tone: 0.56 });
      // wax has come over it at some bays only: it clings to the two steps of the ledge, and thin runs of it go on down. Elsewhere a few candles, or none
      const f = e.y + 0.05, deg = (Math.atan2(x - O[0], O[1] - z) * 180) / PI, i = bearings.findIndex((b) => b > deg), tier = high ? 1 : 0, wax = [{ 2: [0.3, 3.4, 3.4], 5: [-0.3, 4.6, 4.8], 8: [0.34, 2.2, 2], 10: [0.3, 3.8, 4.2], 12: [-0.2, 4.4, 3.6] }, { 3: [0.3, 3, 2.6], 6: [-0.28, 4, 3.8], 9: [0.1, 3, 2.4], 11: [-0.3, 3.4, 3.2] }][tier][i], way = e.t[0] * u[0] + e.t[1] * u[1] > 0 ? 1 : -1;
      const row = (from, L, o) => shelfOf(q, (s, v) => e.at(from + s, 0.2 + v), f, n, L, { v: 0, light: 1, wax: 0, ...o }); if (!wax) { if (i % 2) row(0, w * 0.5, { each: 3.2, k: 1, lit: 0.7 }); return; }
      const [g, L, drop] = wax, m = way * g * w, [X, Z] = e.at(m, 0.37); row(m, L * 0.72, { each: 0.6, k: 1.5 }); fall(q, X, f - 0.06, Z, n, L, { drop, deep: 0.55, face: [[0, 0], [0, -0.26], [-0.18, -0.3], [-0.18, -0.9]], fine: high ? 0.08 : 0.05 }); const [A, B] = e.at(m - way * L * 0.62, 0.37); fall(q, A, f - 0.06, B, n, L * 0.34, { drop: drop * 0.4, deep: 0.3, face: [[0, 0], [0, -0.26], [-0.18, -0.3], [-0.18, -0.9]], fine: 0.07 }); },
    // three broad steps, so low that one walks over them: each has a pale worn nose, and a dark line lies at its foot
    dais([x, z]) { const flat = (r0, r1, y, tone) => q.S.add(new T.RingGeometry(r0, r1, 72).rotateX(-H), [x, y, z], { tone, jit: 0.04, size: 9 });
      [4.6, 4.0, 3.4].forEach((r, i) => { const y = k.y + 0.06 + i * 0.04; flat(r - 0.1, r + 0.2, y - 0.028, 0.1); rings(q, x, z, y - 0.03, r, [[0.8, 1], [1, 26 - i * 4]], { tone: 0.56 }); flat(r - 0.13, r, y + 0.008, 1.15); }); },
    lantern([x, z], y) { // it stands on steps of its own under a crown with a spire, so that it is seen over every head
      k.stop(box2([x, z], 5.2, 5.2)); const Y = k.y + y, up = steps(q, x, z, Y, [[3.45, 0.3, 0.66], [3.24, 0.3, 0.72], [3.03, 0.3, 0.78], [2.82, 0.3, 0.84], [2.5, 0.62, 0.6], [2.78, 0.2, 0.86]]); greatLantern(q, x, z, Y + up, 1.3); crowned(q, x, z, Y + up, 1.3);
      for (let i = 0; i < 8; i++) { const [u, v] = polar([x, z], 2.66, i * 45); cluster(q, u, Y + 1.2, v, { r: 0.14, n: 4, k: 0.62, light: i % 2 ? 0 : 0.8, heap: 0.1 }); if (i % 2) { const [a, b] = polar([x, z], 3.5, i * 45); cluster(q, a, k.y + 0.1, b, { r: 0.26, n: 5, k: 0.8, light: 0.6 }); } } },
  }; c.sparse = 0; archiveRooms['uncounted-rotunda'](k); c.sparse = undefined; k.own = undefined; // no wax over the capitals: they carry the gallery, and that is to be seen
  courtRings(q, ...O, p.y, [16.6, 13.2, 7, 3.4]); lampFloor(c, O[0], p.y + 0.03, O[1], 12.3, 'index', 1.5);
  // outside the ring of the fight the floor is laid in long stones and worn in patches, and over all of it lies what the great lantern throws through its eight sides
  const L = c.lay.items.get('rotunda-bronze-lantern'), y = p.y + 0.01; bands(q.S, ...[O[0], O[1]], y, [[19.0, 0.3, 0.3, 2], [20.6, 1.6, 0.64, 2.3], [20.9, 0.3, 0.3, 2], [24.9, 1.0, 0.54, 1.7]], { gone: 0.08, keep: (x, z) => c.lay.shapeOf(x, z)?.id === p.id && hypot(x - L.x, z - L.y) > 5 });
  for (let i = 0; i < 12; i++) { const d = i * 30 + 15, [x0, z0] = polar(O, 21.2, d), [x1, z1] = polar(O, 23.6, d); if (hypot(x1 - L.x, z1 - L.y) > 6) q.S.part('paving', () => q.S.block((x0 + x1) / 2, y - 0.04, (z0 + z1) / 2, 0.7, 0.12, 2.3, -rad(d), 0.6, { b: 0.02 })); }
  shades(c.w, y, [[-112, -74, 20, 17, 0.9], [-106, -44, 22, 16, 0.9], [-78, -46, 17, 17, 0.8], [-96, -87, 16, 11, 0.7]], 0x3e4250); cast(c.w, 'lattice', L.x, y, L.y, 48, 48, { yaw: PI / 8, colour: 0xffb45a, power: 4.6 }); warmths(c.w, y, [[L.x - 2, L.y + 2, 26, 26, 2], [L.x - 9, L.y + 9, 30, 24, 1.2, 0.8], [-113, -52, 13, 12, 1], [-112.5, -82, 17, 11, 2, 0.8], [-95, -88.6, 20, 9, 1, 0]]);
  bearings.forEach((d, i) => { const n = [-sin(rad(d)), cos(rad(d))], [x, z] = polar(O, 28.86 - 1.05, d); if (i % 2 === 0) { if (i === 4) cluster(q, x + n[0] * 0.95, p.y, z + n[1] * 0.95, { r: 0.55, n: 8, k: 1, deep: 0.6, yaw: -rad(d), light: 1.3 }); else waxed(q, x, z, p.y, 0, n, 1.5, { burn: i % 4 === 0, high: 2.1 }); uplight(c.w, x - sin(rad(d)) * 1.3, p.y, z + cos(rad(d)) * 1.3, 8, 11, -rad(d), { power: i === 4 ? 2 : 0.6 }); } else bracketLamp(q, x, p.y + 4.6, z, n, 1.3, { light: 1.5 }); if (i % 3 === 1) bracketLamp(q, x, p.y + 11.78 + 4.2, z, n, 1.2, { light: 1.2 }); });
  // hoops of candles from the ribs of the dome that are left
  for (const [i, j] of [[4, 4.6], [6, 5.4], [8, 5.2], [10, 4.4]]) { const t = rad(9 * j), [x, z] = polar(O, 6.8 + 22.06 * cos(t), bearings[i]); chandelier(q, x, z, p.y + 13.5 + (i % 4) * 1.2, 4.2, p.y + 34.95 + 18.8 * sin(t) - 0.1); }
  stands(k, [[-113.4, -46.6], [-70.6, -45.6]]); for (const d of [40, 62, -52, -72]) { const [x, z] = polar(O, 25.6, d); if (c.lay.shapeOf(x, z)?.id === p.id) cluster(q, x, p.y, z, { r: 0.6, n: 9, k: 1.1, light: 1.2 }); }
}

const rooms = {
  'uncounted-door'(k, q, c, p) { k.own = filled(k, ['books', 'lamps']); archiveRooms['uncounted-door'](k); k.own = undefined; sun(q, 140, 128, p.y, 5, 16, { bed: true, inks: INLAY }); for (const z of [121.2, 134.8]) candleRow(k, [134, z], [143, z]); uncounted(k, 129.4, 121, 0.7); },
  'unnamed-lamps': store, 'reading-aisles': aisles, 'uncounted-rotunda': rotunda,
  'hoisting-loft'(k, q, c, p) {
    k.own = { ...filled(k, ['books']), lantern([x, z], y, s) { greatLantern(q, x, z, k.y + y, s, { shutters: true }); } }; archiveRooms['hoisting-loft'](k); k.own = undefined; sun(q, 83, 14, p.y, 3.6, 12, { bed: true, inks: INLAY });
    beam(c, [90.3, p.y + 1.6, 14], [91, p.y + 1.8, 14], { r1: 1.3, k: 0.8 }); spot(c, [90.92, p.y + 1.9, 14], [-1, 0], 4.4, 4.4, { k: 0.8 }); for (const d of [20, 150, 215, 320]) { const [x, z] = polar([84, 14], 8.7, d); cluster(q, x, p.y, z, { r: 0.6, n: 9, k: 1, light: 1.2 }); } uncounted(k, 78.6, 6.4, 0.7);
  },
  'crane-yard'(k, q, c, p) {
    archiveRooms['crane-yard'](k); sun(q, -74, 84, p.y, 5, 12, { bed: true, inks: INLAY }); const F = q.M.child([0, p.y, 0], 0); k.stop(box2([-86.4, 91.6], 3.4, 2.2)); for (const [x, y, z, a, s] of [[-87.2, 0.55, 91.8, 0.2, 1.1], [-85.6, 0.5, 91.2, -0.3, 1], [-86.6, 1.5, 91.6, 0.5, 0.8]]) crate(F.child([x, y, z], a), s, s, s); uncounted(k, -80.6, 97.4, 0.4); stands(k, [[-66, 98.6], [-88.4, 77.6]]);
  },
  'quiet-rooms'(k, q, c, p) { archiveRooms['quiet-rooms'](k); sun(q, -132, -158, p.y, 5, 12, { bed: true, inks: INLAY }); lampOnFloor(k, -128.6, -164.4, 1.1); for (const [x, z] of [[-141.6, -161.4], [-141.6, -155], [-122.4, -161]]) cluster(q, x, p.y, z, { r: 0.55, n: 8, k: 1, light: 1.2 }); },
};
const ADRIFT = [[170, 90, -6, 12, 12], [110, 60, -8, 11, 12], [-20, 70, -8, 12, 12], [-120, 60, -6, 12, 13], [-40, 130, -8, 12, 12], [-150, -20, -5, 12, 13], [-40, -110, -6, 12, 12], [60, -40, -8, 12, 12], [-20, -50, -12, 9, 10], [-180, -130, 0, 13, 13], [-90, -180, -3, 12, 13]];
function beyond(c) {
  for (const [name, pts, pattern, opt] of surroundings(c)) distant(c, name, (far) => walk(far, pts, pattern, opt)); adrift(c, ADRIFT, [0, 0]);
  clouds(c, [[140, 90, 130], [90, 160, 130], [43, 70, 120], [10, 60, 120], [84, -30, 120], [-10, -50, 130], [-74, 130, 130], [-120, 90, 130], [-40, -20, 120], [-92, -10, 120], [-140, -60, 140], [-60, -120, 130], [-132, -200, 140], [-180, -150, 120], [130, 30, 120]], { x: 0, z0: 200, z1: -260, tint: [0x66768e, 0x74839c], near: 0x7a8ca6, haze: 0x55647c, high: [[-160, -250, 20, 170], [40, -280, 30, 170], [190, -200, 16, 150], [-250, 0, 20, 150]] });
}
export const { fitPlan, view, workshop, room, road, beyond: around } = finished({ rooms, look, beyond, tone: { expo: 1.16, sat: 1 } });
export { around as beyond, look };
