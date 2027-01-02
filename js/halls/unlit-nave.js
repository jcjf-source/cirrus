// The Unlit Nave: the first of the inner stages of the Thousand Lamps. A nave whose roof has come down lies between a bronze choir screen and the
// Candle Tower. Its plan, its fights and its bays are those of the approved grey level (cathedral/nave.js).
import { lampFloor } from './roundel.js';
import { cast, rings as bands, shades, warmths } from './trodden.js';
import { arcade, arch, chapel, crossing, pier, portal, radialBays, web } from './cathedral/vault.js';
import { partition } from './cathedral/decks.js';
import { box2, polar, rad } from './cathedral/blocks.js';
import { choirScreen, keptLamp, naveLamp } from './cathedral/bronze.js';
import { candleRow } from './cathedral/carver.js';
import { adrift, clouds, distant, finished } from './cathedral/finished.js';
import { forecourt, naveRooms, ruins, towerGate } from './cathedral/nave.js';
import { surroundings, walk } from './cathedral/precinct.js';
import { through } from './cathedral/light.js';
import { runner } from './ground.js';
import { boulder, turned } from './stone.js';
import { masonry } from './vigil/masonry.js';
import { closeArea } from './pack.js';
import { TALL, saint } from './saint.js';
import { cluster, drip, glow } from './vigil/candles.js';
import { model } from './vigil/distance.js';
import { chandelier, saintIn, standard, sun, tomb } from './vigil/props.js';
import { brazier } from './processional/engines.js';
import { soot } from './waxworks/forge.js';
import { INLAY } from './processional/building.js';

const { PI, sin, cos, abs, hypot } = Math, H = PI / 2, SIDES = [-1, 1];
const look = { 'sunken-porch': 'cool', 'aisle-of-unlit': 'cool', 'veiled-saint': 'warm', 'kept-light': 'warm', 'inner-gallery': 'pale', 'inner-threshold': 'warm', 'unlit-nave': 'warm', 'towers-foot': 'cool' };

// an altar that nobody has tidied, with the wax of years on it. It stands on the floor, so nobody walks through it
function altar(k, x, z, yaw, { w = 3.2, d = 1.35, h = 1.15, n = 12 } = {}) { k.stop(box2([x, z], w + 0.2, d + 0.2, -yaw)); tomb(k.q, x, z, k.y, w, d, h, yaw, { n }); }
// What has fallen through a brazier: ash and coals between its feet. They still glow when the bowl over them is cut away for the camera
function embers(q, x, z, y) {
  const R = q.S.R, F = q.M.child([x, y, z], 0); for (const [r, h] of [[0.72, 0.05], [0.5, 0.11], [0.28, 0.17]]) F.lathe([0, 0, 0], [[r + 0.08, 0], [r, h * 0.7], [r * 0.6, h], [0, h]], soot, 14);
  for (let i = 0; i < 34; i++) { const a = i * 2.4, d = 0.7 * Math.sqrt(i / 34); F.box([sin(a) * d, 0.2 - d * 0.2, cos(a) * d], [R(0.1, 0.18), R(0.07, 0.12), R(0.1, 0.16)], i % 4 ? soot : [0.8, 0.2, 0.035], [i, i * 2, i], 0.02); }
}
const stands = (k, list) => { for (const [x, z, yaw = 0] of list) { k.stop(box2([x, z], 0.9, 0.9)); standard(k.q, x, z, k.y, true, yaw); } };
// candle crowns that hang from what is left of the great arches: so far up them that they are well clear of the piers
function crowns(k, P, Q, spring, rise, opt, which) { for (const [i, s, f, y, d] of which) { const [x, top, z] = k.tip(P[i], Q[i], spring, rise, opt, s, f); chandelier(k.q, x, z, k.y + y, d, top + 0.1); } }

const rooms = {
  'sunken-porch'(k, q, c, p) { naveRooms['sunken-porch'](k); c.mark('rose', p.x, p.z, 8); stands(k, [[-187, 80.6], [-187, 99.4]]); },
  'aisle-of-unlit'(k, q, c, p) {
    const n = arcade(k, [-128, 65], [-71, 65], 3, { spring: 11, width: 3, depth: 3.2, trim: true, breaks: { 1: [0.24, 0.52] } }), s = arcade(k, [-128, 109], [-71, 109], 3, { spring: 11, width: 3, depth: 3.2, trim: true, heights: [11, 11, 4.4, 11] });
    crossing(k, n, s, 11, [[0, [0.71, 0.22]], [1, [0.46, 0.46]], [2, [0.22, 0]], [3, [1, 1]]], { rise: 22.5, band: 1.7 });
    crowns(k, n, s, 11, 22.5, { band: 1.7, depth: 1.12 }, [[0, 0, 0.43, 7.5, 4.2], [1, 0, 0.42, 8.5, 3.6], [1, 1, 0.43, 7.2, 4], [3, 0, 0.43, 8, 4.2]]);
    ruins['aisle-of-unlit'](k); for (const s of SIDES) for (const [a, b] of [[-133, -120], [-78, -65]]) candleRow(k, [a, 87 + s * 3.4], [b, 87 + s * 3.4]); lampFloor(c, p.x, p.y, p.z, 10.5, 'nave', 1.5); runner(q.S, [-134, 87], [-107, 87], 4.6, p.y + 0.012, { tone: 0.62 }); runner(q.S, [-91, 87], [-64, 87], 4.6, p.y + 0.012, { tone: 0.62 });
    stands(k, [[-120, 68.4], [-78.6, 68.4], [-111, 106], [-78.6, 105.6]]);
  },
  'veiled-saint'(k, q, c, p) {
    const l = arcade(k, [-20, 79.7], [25, 79.7], 3, { spring: 8.4, width: 2.2, trim: true }), r = arcade(k, [-20, 104], [25, 104], 3, { spring: 8.4, width: 2.2, trim: true });
    crossing(k, l, r, 8.4, [[0], [1], [2], [3]], { rise: 13 }); for (const i of [0, 1, 2]) { web(k, l, r, i, 8.4, 13, 9.9); const [x, z] = [(l[i][0] + l[i + 1][0]) / 2, 91.85]; if (i < 2) chandelier(q, x, z, p.y + 7.2, 3.6, p.y + 8.4 + 12.9); }
    k.ruin([-24, 75.7], [12.7, 75.7], [9.8, 12.4, 13, 10, 8, 8], 2.6); for (let i = 0; i < 6; i++) k.stop(box2([-24 + (i + 0.5) * 6.117, 75.7], 6.117, 2.6));
    // the veiled saint, five metres and a half high, in the niche at the end
    const w = 1.4; portal(k, [33.4, 94], rad(90), 5.3, 4.5, { width: w, rise: 3.9 }); k.box([35, 94], 1.3, 7.4, 0, 9.4, 0x858c94, 0, 'wall'); k.stop(box2([35, 94], 1.3, 7.4)); k.stop(box2([33, 94], 2.4, 3.2));
    for (const [r_, y, h, t] of [[2.6, 0, 0.34, 0.5], [2.2, 0.34, 0.5, 0.62], [2.4, 0.84, 0.2, 0.72]]) q.S.block(33.2, p.y + y + h / 2, 94, r_ * 0.86, h, r_, 0, t, { b: 0.05 });
    saint(q.S, 33.2, p.y + 1.04, 94, -H, { k: 4.7 / TALL, pose: 'pray', tone: 1.15 }); for (const s of SIDES) { cluster(q, 32.35, p.y + 1.04, 94 + s * 0.95, { r: 0.34, n: 7, k: 0.75, light: 1.1 }); drip(q, 32.16, p.y + 1.04, 94 + s * 0.9, [-1, 0], 0.9, { drop: 0.95, near: true, warm: 0.2 }); cluster(q, 31.3, p.y, 94 + s * 2, { r: 0.6, n: 10, k: 1, light: 1.2 }); }
    // round the niche a whole front of stone: a gable with its finials, and on either side a lower wing with a saint of its own
    for (let i = 0; i < 7; i++) masonry(q, 35.05, p.y + 9.4 + i * 0.52, 94, 7.8 - i * 1.08, 0.52, 1.2, -H, 0.5, { row: 0.52, long: 1.1 }); for (const s of SIDES) for (let i = 0; i < 8; i++) q.S.block(34.96, p.y + 9.62 + i * 0.5, 94 + s * (4.0 - i * 0.52), 0.86, 0.24, 1.6, -H, 0.72, { roll: -s * 0.765, b: 0.04 }); q.S.add(turned([[0.5, 0], [0.5, 0.3], [0.24, 0.42], [0.3, 0.7], [0.42, 0.86], [0.2, 1.1], [0.1, 1.9], [0, 2]], 8), [35.05, p.y + 12.9, 94], { tone: 0.7 });
    for (const s of SIDES) { const z = 94 + s * 5.5; masonry(q, 35.1, p.y, z, 3.5, 6.6, 1.1, -H, 0.46, { row: 0.6, long: 1.2 }); k.stop(box2([34.6, z], 2.4, 3.7)); for (const [h, t, d] of [[6.6, 0.3, 1.5], [6.9, 0.2, 1.3]]) q.S.block(35.1, p.y + h + t / 2, z, 3.8, t, d, -H, 0.7, { b: 0.05 }); saintIn(q, 34.5, z, p.y, -H, { seed: z }); masonry(q, 34.9, p.y, 94 + s * 7.5, 0.9, 7.6, 1.4, -H, 0.54, { row: 0.8, long: 1 }); q.S.add(turned([[0.62, 0], [0.66, 0.16], [0.44, 0.3], [0.08, 2.2], [0.16, 2.3], [0, 2.5]], 8), [34.9, p.y + 7.6, 94 + s * 7.5], { tone: 0.64 }); }
    warmths(c.w, p.y + 0.01, [[27, 94, 17, 19, 2], [9, 91.5, 24, 15, 0.9, 0]]); shades(c.w, p.y + 0.01, [[16, 101.5, 17, 11, 0.8], [-9, 82.6, 18, 10, 0.8]]);
    altar(k, 29.4, 94, H, { w: 3.4, d: 1.3, n: 14 }); glow(q, 31, p.y + 4, 94, 4.2, 12); c.w.halos.push([32, p.y + 4, 94, 6, 0x9a6428]);
    runner(q.S, [-24, 91.5], [27.6, 91.5], 4.2, p.y + 0.012, { tone: 0.64 }); for (const s of SIDES) for (const [a, b] of [[-24, -11], [-7, 6], [11, 24]]) candleRow(k, [a, 91.5 + s * 3.1], [b, 91.5 + s * 3.1]);
    partition(k, 'kept-secret-door');
  },
  'kept-light'(k, q, c, p) {
    const o = [4, 152], ring = radialBays(k, o, 10.63, 8, 6.4, 5.1, { phase: 22.5, width: 1.42, spandrel: 12.32 }); chapel(k, o, ring, 7, 12.3, 17.4); for (let j = 0; j < 4; j++) arch(k, ring[j], ring[j + 4], 6.4, 9.6, { band: 0.62, depth: 0.68 });
    k.stop(box2([4, 158.6], 1.8, 2.6)); keptLamp(q, 4, 158, p.y, [0, -1]); sun(q, o[0], o[1], p.y, 5, 12, { bed: true, inks: INLAY }); for (const a of [70, 115, 245, 290]) { const [x, z] = polar(o, 8.3, a); cluster(q, x, p.y, z, { r: 0.6, n: 9, k: 1, light: 1.1 }); }
  },
  'inner-gallery'(k, q, c, p) {
    choirScreen(q, -56, -12, p.y, 0, 4, 37); k.stop(box2([-56, -12], 37, 1.3));
    const back = arcade(k, [-75, -12], [-37, -12], 4, { spring: 12.4, width: 1.86, rise: 6.92, trim: true, solid: true }), front = arcade(k, [-75, 9], [-37, 9], 4, { spring: 12.4, width: 1.92, rise: 6.92, heights: [12.4, 5.2, 12.4, 12.4, 3.2], breaks: { 2: [0.42, 0.34] } });
    crossing(k, back, front, 12.4, [[0], [1, [0.31, 0]], [2, [0.52, 0.22]], [3, [1, 1]], [4, [0.28, 0]]]); k.rubble([-64.1, 10.7], -0.28, 0.84); k.rubble([-42.6, 17.4], -0.66, 1.18);
    for (const x of [-68, -44]) altar(k, x, -9.7, 0, { w: 2.8, d: 1.1 }); stands(k, [[-73.2, -8.6], [-38.6, -8.2]]); c.mark('rose', -56, 0.5, 8); // the night comes in through the screen
    through(c, -56, -12, p.y, [0, 1], 4, 37);
  },
  'inner-threshold'(k, q, c, p) {
    const o = [36, 4]; lampFloor(c, o[0], p.y, o[1], 13.2, 'threshold', 1.7); for (let i = 0; i < 8; i++) candleRow(k, polar(o, 13.4, i * 45 + 22.5), polar(o, 20.6, i * 45 + 22.5), { size: 1.25, light: 1.1 });
    const y = p.y + 0.01, on = (x, z) => c.lay.shapeOf(x, z)?.id === p.id; bands(q.S, ...o, y, [[16.2, 0.3, 0.34, 2], [17.8, 1.6, 0.7, 2.2], [18.1, 0.3, 0.34, 2], [23.2, 0.3, 0.34, 2.2], [24.3, 1.1, 0.54, 1.8], [24.6, 0.3, 0.34, 2.2]], { keep: on, gone: 0.08 });
    for (const [a, b] of [[[9.6, 4], [-3, 4]], [[62.4, 4], [74.6, 4]], [[40, -21.2], [43.2, -23]], [[33.2, 30.2], [32, 31.2]]]) if (hypot(a[0] - b[0], a[1] - b[1]) > 5) runner(q.S, a, b, 5, y, { tone: 0.58 });
    shades(c.w, y, [[10, -13, 21, 15, 0.9], [66, 15, 18, 20, 0.9], [61, -13, 18, 14, 0.75], [9, 22, 20, 15, 0.9], [36, -18, 22, 9, 0.6, 0], [46, 27, 20, 9, 0.8, 0]]); warmths(c.w, y, [[7, -5, 15, 15, 1.3], [64, -5, 15, 15, 1.3], [22, -16.4, 17, 12, 1.4], [56, -17, 14, 11, 1.2], [44.6, -17, 12, 15, 1.2]]); cast(c.w, 'way', 43.6, y, -8, 15, 31, { yaw: -0.1, colour: 0xffb050, power: 1 });
    // what is left of its vault: great ribs that start from the north wall and from the corners and break off over the floor. The crowns of two of them still hang
    const rib = { band: 1.1, depth: 1.5 }; for (const [a, b, h, cut, rise, lit] of [[[24.6, -21.9], [26, 32], 8.6, 0.44, 22, 0.41], [[57.4, -21.9], [56, 32], 8.6, 0.42, 22, 0.39], [[8, -17], [-1.5, -7.4], 9.9, 0.52, 6, 0], [[64, -16], [73.4, -6.8], 8.9, 0.44, 6, 0], [[73.4, -6.8], [73.4, 14.6], 5.4, 0.3, 10, 0]]) {
      if (h === 8.6) pier(k, a, h, 2); arch(k, a, b, h, rise, { ...rib, trim: true, cut: [cut, 0] }); if (!lit) continue; const [x, top, z] = k.tip(a, b, h, rise, rib, 0, lit); chandelier(q, x, z, p.y + 7.2, 4.4, top + 0.06); warmths(c.w, y, [[x, z + 2, 14, 13, 1.5]]); }
    for (const [v, h] of [[[-1.5, -7.4], 3.4], [[73.4, -6.8], 5.4]]) pier(k, v, h, 1.7);
    ruins['inner-threshold'](k); for (const [x, z] of [[6, -6], [6, 13], [65, -6], [65, 13], [21, -18], [50, 25]]) { k.stop(box2([x, z], 2.6, 2.6)); brazier(q, x, z, p.y, { r: 1.15, h: 1.55 }); }
  },
  'unlit-nave'(k, q, c, p) {
    const g = c.lay.items.get('bronze-choir-screen'); choirScreen(q, g.x, g.y, p.y, H, 8, g.h); k.stop(box2([g.x, g.y], g.h, 1.3, H));
    const west = arcade(k, [21.5, -140], [21.5, -88], 4, { width: 2.52, depth: 2.62, spring: 14.6, trim: true, spandrel: 22.7 }), east = arcade(k, [74.3, -140], [74.3, -75], 5, { width: 2.74, depth: 2.84, spring: 12.3, trim: true, spandrel: 22.7, breaks: { 2: [0.53, 0.23] } }), big = { band: 1.68, depth: 2.35 };
    ruins['unlit-nave'](k, { west, east }); crowns(k, west, east, 12.3, 23, big, [[0, 1, 0.51, 8.5, 4], [1, 0, 0.4, 9, 4.6], [1, 1, 0.51, 7.4, 4.2], [2, 0, 0.4, 9.5, 4.6], [3, 1, 0.51, 8, 4.2], [4, 0, 0.4, 8, 4.4], [4, 1, 0.51, 9.5, 4]]);
    for (const s of ['w', 'e']) { const row = c.lay.items.get('nave-candles-' + s), l = c.lay.items.get('nave-lamp-' + s); for (const [a, b] of [[-31, -12], [-9, 9], [12, 31]]) candleRow(k, [row.x, row.y + a], [row.x, row.y + b], { size: 1.15, light: 0.95 }); k.stop(box2([l.x, l.y], 1.6, 1.6)); naveLamp(q, l.x, l.y, p.y); }
    const dish = c.lay.items.get('nave-flame-dish'); k.stop(box2([dish.x, dish.y], 1.8, 1.8)); brazier(q, dish.x, dish.y, p.y, { r: 1, h: 1.35 }); embers(q, dish.x, dish.y, p.y);
    runner(q.S, [48, -68.4], [48, -96.4], 6.4, p.y + 0.012, { tone: 0.64 }); runner(q.S, [48, -115.6], [48, -144], 6.4, p.y + 0.012, { tone: 0.64 }); lampFloor(c, 48, p.y, -106, 9.4, 'nave', 1.6); for (const z of [-84, -128]) for (const x of [32, 64]) c.mark('rose', x, z, 7);
    // the Candle Tower stands out of sight in the north. Its light comes over the bridge and down the middle of the nave
    const y = p.y + 0.01; cast(c.w, 'way', 48, y, -136, 19, 96, { colour: 0xffb450, power: 1.9 }); cast(c.w, 'way', 48, y, -128, 8, 74, { colour: 0xffcc78, power: 1.3 });
    for (const x of [31.6, 64.4]) runner(q.S, [x, -69], [x, -143], 2.3, y, { tone: 0.56 }); shades(c.w, y, [[67, -128, 15, 22, 0.9], [67, -84, 15, 19, 0.9], [29.5, -76, 15, 13, 0.9], [41.5, -123, 9, 19, 0.6, 0], [55, -91, 9, 17, 0.6, 0]]); warmths(c.w, y, [[66, -106, 15, 15, 1.1], [69, -138, 12, 11, 1.2]]);
    // behind the screen the next church goes on: a row of piers and arches against the light of it
    { const S = c.area('behind the screen').S; S.part('adrift', () => { for (let i = 0; i <= 5; i++) { const z = -142 + i * 11.4; S.block(14.6, p.y + 3, z, 2, 19, 2, 0, 0.3); S.block(14.6, p.y + 7.2, z, 2.7, 0.5, 2.7, 0, 0.4); if (i < 5) for (const s of SIDES) for (let j = 0; j < 7; j++) { const a = ((j + 0.5) / 7) * 1.12, r = 8.6; S.block(14.6, p.y + 7.4 + sin(a) * r, z + 5.7 + s * (5.0 - r + cos(a) * r), 1.5, 1.44, 0.9, 0, 0.34, { pitch: -s * (a), b: 0.05 }); } } for (const h of [-4.6, 0.6]) S.block(14.6, p.y + h, -114, 1.4, 0.9, 62, 0, 0.3); }); closeArea(c, 'behind the screen'); }
    for (const z of [-99, -113, -126]) altar(k, 24.2, z, H, { w: 3.1, d: 1.2 }); stands(k, [[24.2, -106.2], [24.2, -119.5], [71.4, -122], [71.6, -88]]); through(c, 21.5, -114, p.y, [1, 0], 8, 52, { colour: 0xf0d2a0, k: 0.8, haze: [0.07, 0.26], pane: false });
    for (let i = 0; i < 8; i++) { const long = [11, 9.4, 12, 10][i % 4]; cast(c.w, 'window', 22.3 + long / 2, y, -140 + (i + 0.5) * 6.5, 6, long, { yaw: H, colour: 0xf2d6a6, power: [5, 3.2, 5.8, 4][(i * 3) % 4] }); }
  },
  'towers-foot'(k, q, c, p) { towerGate(k, [48, -204], 0); sun(q, p.x, p.z, p.y, 6.2, 12, { bed: true, inks: INLAY }); for (const s of SIDES) { candleRow(k, [48 + s * 4.6, -184], [48 + s * 4.6, -202], { size: 1.2 }); cluster(q, 48 + s * 9.4, p.y, -200, { r: 0.8, n: 14, k: 1.3, light: 1.4 }); } },
};

const ADRIFT = [[-150, 30, -8, 12, 13], [-120, -40, -4, 13, 13], [-200, 20, -10, 11, 12], [100, 60, -6, 12, 12], [120, -40, -4, 13, 14], [0, -60, -9, 10, 10], [-20, -170, -2, 12, 13], [110, -170, 0, 13, 13], [-60, 150, -12, 11, 11], [60, 150, -12, 11, 11], [-160, 150, -10, 12, 12], [110, 10, -10, 9, 9]];
function beyond(c) {
  // the Candle Tower stands right behind the last gate. The altar at its foot is on a level with the floor, and all below that is in the rock
  const x = 48, z = -234, y = c.lay.at('towers-foot').y, k = 2.4, id = 'candle tower rock', { S } = c.area(id);
  S.part('adrift', () => { boulder(S, [x, y - 8.8, z], [31, 13, 28], 47, [0.34, 0.34, 0.37], { detail: 9 }); for (const s of SIDES) boulder(S, [x + s * 25, y - 11, z - 1], [17, 11.6, 19], 51 + s, [0.33, 0.33, 0.36], { detail: 7 });
    // beds of harder stone stand out of it, each with an edge that takes the light, and footings of masonry go down in front
    for (const s of SIDES) for (const [u, h, w, d, n] of [[25, -2.2, 18.6, 20.6, 1], [24, -5.4, 17.6, 21.4, 2], [24, -8.8, 18.4, 21, 3], [25, -12.4, 15.6, 18.4, 4]]) boulder(S, [x + s * u, y + h, z - 1], [w, 1.5 + (n % 2) * 0.5, d], 60 + n * 3 + s, [0.86, 0.78, 0.74], { detail: 6 });
    for (const s of SIDES) for (const [u, deep, W] of [[11.5, 15, 3], [19, 11, 2.6], [27, 14, 3], [35.5, 8, 2.4]]) for (let h = 0, i = 0; h < deep; h += 1, i++) { const o = 0.16 * i, zz = z + 21 - abs(u - 22) * 0.12; for (const q of SIDES) S.block(x + s * u + q * (W + o) * 0.25, y - 0.9 - h, zz, (W + o) * (0.5 + (i % 2 ? 0.08 : -0.08) * q) - 0.03, 0.97, 3 + o, 0, [1.05, 0.93, 0.84].map((v) => v * (1 - i * 0.03)), { b: 0.06, jit: 0.12 }); if (i % 4 === 3) S.block(x + s * u, y - 1.3 - h, zz, W + o + 0.5, 0.3, 3.5 + o, 0, [1.4, 1.2, 1.02], { b: 0.06 }); }
    for (const s of SIDES) for (const [a, b] of [[11.5, 19], [19, 27], [27, 35.5]]) { const r = (b - a) / 2, m = (a + b) / 2; for (let j = 0; j < 9; j++) { const t = ((j + 0.5) / 9) * PI; S.block(x + s * m + cos(t) * (r - 0.9), y - 5.4 + sin(t) * (r - 0.9), z + 20.6, 0.8, (PI * (r - 0.5)) / 9, 2.2, 0, [1.15, 1, 0.9], { roll: t, b: 0.05 }); } }
    for (const s of SIDES) S.block(x + s * 23.5, y - 0.55, z + 20.8, 27, 0.7, 3.2, 0, [1.2, 1.04, 0.92], { b: 0.08 }); });
  for (const s of SIDES) c.w.halos.push([x + s * 20, y - 3, z + 23, 13, 0x4a2c16]); model(c, 'lampTower', x, y - 6.6, z, 0, k, 9); for (const s of SIDES) model(c, 'lampFlank', x + s * 4.7 * k, y - 6.6, z, s < 0 ? PI : 0, k, 9); c.far.push([x, z, 34]); closeArea(c, id);
  for (const [h, d, r] of [[27, -2, 26], [14, 4, 44]]) c.w.halos.push([x, y + h * k, z + d * k, r, 0x7a431c]);
  distant(c, 'forecourt', (far) => { far.y = c.lay.at('inner-gallery').y; forecourt(c, far); });
  for (const [name, pts, pattern, opt] of surroundings(c)) distant(c, name, (far) => walk(far, pts, pattern, opt));
  adrift(c, ADRIFT, [0, -40]);
  clouds(c, [[-140, 20, 120], [-80, -60, 130], [0, -50, 110], [100, -20, 120], [110, -110, 130], [-10, -150, 130], [40, -260, 150], [110, -230, 130], [-40, -240, 130], [-60, 140, 130], [60, 60, 100], [80, 140, 130], [-180, 40, 120], [40, 40, 90]], { x: -30, high: [[-120, -320, 18, 160], [20, -340, 30, 170], [160, -300, 14, 150], [220, -120, 22, 150], [-260, -60, 20, 150]] });
}
export const { fitPlan, view, workshop, room, road, beyond: around } = finished({ rooms, look, beyond, open: { 'towers-foot': { bare: (e) => e.n[1] < -0.8 } } });
export { around as beyond, look };
