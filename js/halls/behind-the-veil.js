// Behind the Veil: the archive that nobody admits to. Stores of lamps without a number, reading aisles as high as a nave, a yard where the shelves
// were hoisted up, and a round court of galleries with one lantern in it. Its plan and its fights are those of the approved grey level
// (cathedral/archive.js).
import { T } from '../gfx.js';
import { box2, polar, rad } from './cathedral/blocks.js';
import { archiveRooms } from './cathedral/archive.js';
import { candleRow } from './cathedral/carver.js';
import { adrift, clouds, distant, finished } from './cathedral/finished.js';
import { bracketLamp, waxed } from './cathedral/ironwork.js';
import { greatLantern, lamp, lampOnFloor as floorLamp, lampRack, shelves } from './cathedral/library.js';
import { beam, spot } from './cathedral/light.js';
import { surroundings, walk } from './cathedral/precinct.js';
import { runner } from './ground.js';
import { cluster, shelfOf } from './vigil/candles.js';
import { SIDES, line, masonry, parapet } from './vigil/masonry.js';
import { chandelier, crate, oak, pine, saintIn, standard, sun } from './vigil/props.js';
import { lampFloor } from './roundel.js';
import { INLAY, courtRings, instrument, rings } from './processional/building.js';
import { brazier } from './processional/engines.js';
import { papers, stack as books } from './processional/furnishings.js';

const { PI, sin, cos } = Math, H = PI / 2;
const look = { 'uncounted-door': 'cool', 'unnamed-lamps': 'cool', 'reading-aisles': 'cool', 'hoisting-loft': 'warm', 'crane-yard': 'pale', 'uncounted-rotunda': 'cool', 'quiet-rooms': 'pale' };
const stands = (k, list) => { for (const [x, z] of list) { k.stop(box2([x, z], 0.9, 0.9)); standard(k.q, x, z, k.y, true, x); } };
// the shelves of the grey level, with something on them. kind: by turns, what each one keeps
const filled = (k, kinds, opt = {}) => ({ stack(p, a, w, y, h, { seed, lamps, depth }) {
  const kind = lamps ? kinds[1] ?? kinds[0] : kinds[0], far = y > 14;
  if (k.layer === 'panel') { k.doorwork = (q) => shelves(q, p[0], p[1], q.y + y, -a, w, h, { depth, kind, burn: 0, plinth: 0.5 }); return; }
  shelves(k.q, p[0], p[1], k.y + y, -a, w, h, { depth, kind: seed % 3 === 1 && !lamps ? 'jars' : kind, far, plinth: y ? 0.4 : 0.86, burn: far ? 0.25 : 0.5, ...opt });
} });
// lamps that wait to be counted, on a low table and round it
function uncounted(k, x, z, yaw) {
  const { q, y } = k, F = q.M.child([x, y, z], yaw), R = q.S.R; k.stop(box2([x, z], 2.9, 1.4, -yaw)); for (let i = 0; i < 4; i++) F.box([0, 0.66, (i - 1.5) * 0.28], [2.3 + 0.06 * (i % 2), 0.09, 0.27], i % 2 ? oak : pine, 0, 0.015); for (const s of SIDES) { F.box([s * 0.9, 0.31, 0], [0.14, 0.62, 0.95], oak, 0, 0.02); } F.box([0, 0.28, 0], [1.7, 0.12, 0.12], oak, 0, 0.02);
  for (const [u, v, h] of [[-0.85, 0.1, 0.62], [-0.35, -0.15, 0.85], [0.15, 0.2, 0.58], [0.9, -0.05, 0.7]]) lamp(F, [u, 0.71, v], h, R(1)); for (const [u, v, h] of [[-1.35, 0.35, 0.9], [-1.2, -0.3, 0.62], [1.42, 0.25, 0.8], [0.4, 0.72, 0.5], [-0.35, 0.75, 0.6]]) lamp(F, [u, 0, v], h, R(1)); books(q, F, 0.52, 0.1, 0.71, 3); papers(q, F, [[-0.05, 0.95], [1.1, 0.9], [-0.9, 0.95]]);
}

const lampOnFloor = (k, x, z, h) => { k.stop(box2([x, z], 0.9, 0.9)); floorLamp(k.q, x, z, k.y, h); };
const O = [-92, -64];
function store(k, q, c, p) {
  k.own = filled(k, ['books', 'lamps']); archiveRooms['unnamed-lamps'](k); k.own = undefined; instrument(q, 43, 127, p.y, 10.1);
  // what is left of the vaults still carries the racks
  const at = (i) => [15 + 11.2 * i, 100], to = (i) => [15 + 11.2 * i, 154], opt = { band: 1.54, depth: 2.14 }; for (const [i, s, f] of [[0, 0, 0.3], [2, 0, 0.36], [4, 0, 0.42], [4, 1, 0.4], [5, 0, 0.42]]) { const [x, Y, z] = k.tip(at(i), to(i), 14.1, 29, opt, s, f); lampRack(q, x, z, p.y + 11.5 + (i % 3), s ? 0.2 : -0.15 * i, Y + 0.3); }
  for (const [x, z] of [[21, 107.5], [64.5, 107.5], [20.5, 146], [66, 146.4]]) { k.stop(box2([x, z], 2.2, 2.2)); brazier(q, x, z, p.y, { r: 1.05, h: 1.5 }); }
  uncounted(k, 49, 103.2, 0.05); uncounted(k, 77.6, 140, -H); uncounted(k, 11, 105.5, 0.8); lampOnFloor(k, 52.8, 104.4); lampOnFloor(k, 7.4, 134.6, 1); c.mark('dust', 30, 112, 8); c.mark('crack', 58, 142, 7);
}
function aisles(k, q, c, p) {
  k.own = filled(k, ['books']); archiveRooms['reading-aisles'](k); k.own = undefined; const W = [[-14, 9], [-6, 32]], E = [[35, 0], [35, 25]], mix = (P, f) => P[0].map((v, i) => v + (P[1][i] - v) * f), opt = { depth: 1.49, band: 1.21 };
  for (const [i, s, f] of [[0, 0, 0.5], [0, 1, 0.42], [1, 1, 0.3], [2, 0, 0.24], [3, 0, 0.42], [3, 1, 0.5]]) { const [x, Y, z] = k.tip(mix(W, i / 3), mix(E, i / 3), 12.1, 22.2, opt, s, f); lampRack(q, x, z, p.y + 9.4 + (i % 2) * 1.2, 1.2 + i * 0.13, Y + 0.3, { lit: i === 2 ? 5 : -1 }); }
  // the light somebody left on the floor, and the long way through
  lampOnFloor(k, 30.4, 3.6, 1.3); lampOnFloor(k, -8.4, 24.8, 1.1); runner(q.S, [14, -1], [6, 29], 3.4, p.y + 0.012, { tone: 0.5 }); const F = q.M.child([0, p.y, 0], 0); papers(q, F, [[28.6, 5.4], [29.6, 2.6], [12, 8], [3, 14], [-3, 27], [21, 22]]); books(q, F, 32.2, 4.6, 0, 4, 1.2); books(q, F, -9.4, 22.8, 0, 3, 1.2); stands(k, [[2.6, -5.6]]); c.mark('dust', 10, 14, 10);
}
function rotunda(k, q, c, p) {
  const bearings = [-146, -124, -103, -82, -62, -43, -13, 8, 30, 51, 72, 92, 110, 143];
  const kept = filled(k, ['jars']); k.own = {
    // some of the bays keep no shelves: a saint stands there in the dark
    stack(p, a, w, y, h, o) {
      const floor = y < 5 ? 0 : y < 14 ? 1 : 2, i = o.seed - 3 * floor; if (k.layer === 'panel' || ![[1, 4, 9], [2, 5, 8, 11], [3, 7, 10]][floor].includes(i)) return kept.stack(p, a, w, y, h, o);
      const n = [sin(-a), cos(-a)]; masonry(q, p[0] - n[0] * 0.5, k.y + y, p[1] - n[1] * 0.5, w + 0.9, h, 0.5, -a, 0.2, { row: 0.72, long: 1.5 }); saintIn(q, p[0] + n[0] * 0.2, p[1] + n[1] * 0.2, k.y + y, -a, { seed: i * 2.3 + floor });
    },
    rail([x, z], a, w, y) { const u = [cos(a), sin(a)], n = [-sin(a), cos(a)], e = line(c, { x: x - (u[0] * w) / 2, y: z - (u[1] * w) / 2 }, { x: x + (u[0] * w) / 2, y: z + (u[1] * w) / 2 }, { x: n[0], y: n[1] }, k.y + y), high = y > 20; parapet(q, e, { v: 0, wax: high ? 0.2 : 0.6, gone: 0.08, tone: 0.56 }); shelfOf(q, (i, v) => e.at(i, 0.3 + v), e.y + 0.05, n, w - 1.6, { v: 0, each: high ? 5.4 : 3.1, k: 1.25, drop: 3, light: 1, wax: 0.9 }); },
    dais([x, z]) { for (let i = 0; i < 4; i++) rings(q, x, z, k.y + i * 0.025 - 0.02, 4.5 - i * 0.63, i < 3 ? [[0.8, 1], [1, 34 - i * 6]] : [[0.3, 1], [0.62, 12], [1, 20]], { tone: 0.66 + i * 0.05 }); },
    lantern([x, z], y, s) { // it stands on three steps of its own, so that it is seen over every head
      k.stop(box2([x, z], 5.2, 5.2)); let Y = k.y + y; for (const [r, h, t] of [[2.6, 0.5, 0.56], [2.27, 0.5, 0.66], [2.17, 0.66, 0.76]]) { q.S.add(new T.CylinderGeometry(r, r + 0.04, h, 8).rotateY(PI / 8), [x, Y + h / 2, z], { tone: t }); q.S.add(new T.CylinderGeometry(r + 0.05, r + 0.05, 0.1, 8).rotateY(PI / 8), [x, Y + h - 0.06, z], { tone: t * 1.25 }); Y += h; }
      greatLantern(q, x, z, Y, s * 1.42); for (let i = 0; i < 8; i++) { const [u, v] = polar([x, z], 2.4, i * 45 + 22.5); cluster(q, u, k.y + y + 0.5, v, { r: 0.3, n: 5, k: 0.9, light: 0.6 }); } },
  }; archiveRooms['uncounted-rotunda'](k); k.own = undefined; courtRings(q, ...O, p.y, [16.6, 13.2, 7, 3.4]); lampFloor(c, O[0], p.y + 0.03, O[1], 12.3, 'index', 1.5);
  bearings.forEach((d, i) => { const n = [-sin(rad(d)), cos(rad(d))], [x, z] = polar(O, 28.86 - 1.05, d); if (i % 2 === 0) waxed(q, x, z, p.y, 0, n, 1.9, { burn: i % 4 === 0, high: 3.2 }); else bracketLamp(q, x, p.y + 4.6, z, n, 1.3, { light: 1.5 }); if (i % 3 === 1) bracketLamp(q, x, p.y + 11.78 + 4.2, z, n, 1.2, { light: 1.2 }); });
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
