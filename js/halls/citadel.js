// The Citadel: the inside of the Candle Tower. A hall of stairs over a furnace, two rings of lanterns and dripping pipes, and the drum where Ignace
// waits on a floor of brass. Its plan, its fights and its bays are those of the approved grey level (cathedral/citadel.js).
import { lampFloor } from './roundel.js';
import { spill } from './spill.js';
import { T } from '../gfx.js';
import { box2, polar, rad } from './cathedral/blocks.js';
import { citadelRooms } from './cathedral/citadel.js';
import { candleRow } from './cathedral/carver.js';
import { adrift, clouds, distant, finished } from './cathedral/finished.js';
import { bracketLamp, firebowl, firegrate, furnaceMouth, halo, hanging, pendant, pipe, prism, waxed } from './cathedral/ironwork.js';
import { surroundings, walk } from './cathedral/precinct.js';
import { arch as bow, jambs, rib, rise, wall, within } from './gothic.js';
import { cluster, drip, glow, shelfOf } from './vigil/candles.js';
import { SIDES, line, masonry, parapet, post } from './vigil/masonry.js';
import { iron, standard, sun, swag, tomb } from './vigil/props.js';
import { brazier } from './processional/engines.js';
import { INLAY, instrument } from './processional/building.js';

const { PI, sin, cos, atan2, hypot, max, min, sqrt } = Math, H = PI / 2;
const look = { 'tower-portal': 'cool', 'ash-vestibule': 'warm', 'west-drip-ring': 'cool', 'spent-ash-furnace': 'warm', 'east-lantern-ring': 'warm', 'inner-vestibule': 'pale', 'ignace-drum': 'warm', 'apse-door': 'cool' };
const DRUM = [0, -18];
const out = (o, p) => { const d = [o[0] - p[0], o[1] - p[1]], l = hypot(...d); return d.map((v) => v / l); };
const stands = (k, list) => { for (const [x, z] of list) { k.stop(box2([x, z], 0.9, 0.9)); standard(k.q, x, z, k.y, true, x); } };

/* ---------- the hall of stairs ---------- */
// one of the two old stairs that swept up to the gallery, before the way over them fell in. s: which side
function sweep(q, s) {
  const { S, y } = { S: q.S, y: q.y }, n = 26, X = (z) => s * (29.32 - ((z - 65) / 18.24) ** 2 * 4.3), top = (z) => 5.41 - ((z - 64) * 4.35) / 20.4, z0 = 63.85, L = 20.55, run = L / n;
  for (let i = 0; i < n; i++) { const z = z0 + (i + 0.5) * run, x = X(max(65, min(83.24, z))), h = top(z), yaw = -s * 0.42 * ((z - 65) / 18.24) * 0.9; for (let j = 0; j < 3; j++) S.block(x + (j - 1) * 1.36, y + h - 0.12, z, 1.35, 0.26, run + 0.1, 0, 0.6 * S.R(0.86, 1.1), { b: 0.03 }); void yaw; }
  for (let i = 0; i < 9; i++) { const z = 65 + i * 2.28, h = top(z + 1.14) - 0.2; masonry(q, X(z), y, z, 4.2, h, 2.3, 0, 0.42, { row: 0.62, long: 1.3 }); }
  // the cheeks, with a rail on posts, and what burns on them
  for (const v of SIDES) for (let i = 0; i < 9; i++) { const z = 65 + i * 2.28, x = X(z) + v * 2.28, h = top(z); masonry(q, x, y, z, 0.42, h + 0.25, 2.3, 0, 0.5, { row: 0.6 }); S.block(x, y + h + 0.36, z, 0.6, 0.22, 2.36, 0, 0.68, { pitch: 0.21, b: 0.05 }); if (i % 2 === 0) { post(q, x, z, y, h + 1.25, 0.56, 0, { tone: 0.6, candles: 3 }); } else { cluster(q, x, y + h + 0.44, z, { r: 0.24, n: 5, k: 0.6, deep: 1, light: 0.7 }); drip(q, x + v * 0.28, y + h + 0.42, z, [v, 0], 1.1, { drop: 1, near: true, deep: 0.3 }); } }
}
// Four arches under the gallery, no two alike. The great one still stands open, with its portcullis drawn up and the fires of the tower behind it;
// one has been broken through from inside, its bars bent and its stones on the floor; the other two were never opened again
function grille(q, x, z, y) {
  const great = x === -5.5, burst = x === 16.5, { S, M, c } = q, e = line(c, { x: x - 5, y: z + 0.68 }, { x: x + 5, y: z + 0.68 }, { x: 0, y: -1 }, y), w = great ? 5 : 3.4, spring = great ? 4.1 : burst ? 2.9 : 2.5, half = w / 2, o = { u: 0, y, w, spring, q: 0.86, orders: great ? 3 : 2, t: 0.34, deep: 0.7, v: 0, tone: great ? 0.78 : 0.62 }, top = spring + rise(w, 0.86);
  S.block(x, y + top / 2, z + 0.7, w, top, 0.08, 0, 0.13, { b: 0 }); bow(S, e, o); for (const s of SIDES) { const X = x + s * (half + 0.34), W = great ? 0.8 : 0.66; S.block(X, y + spring / 2, z + 0.86, W, spring, 0.6, 0, 0.58, { b: 0.05 }); S.block(X, y + 0.2, z + 0.92, W + 0.2, 0.4, 0.8, 0, 0.5, { b: 0.05 }); if (great) S.block(X, y + spring - 0.12, z + 0.92, W + 0.24, 0.34, 0.84, 0, [0.66, 0.5, 0.3], { b: 0.06 }); }
  const F = M.child([x, y, z + 0.92], 0), n = great ? 7 : 5, high = (u) => spring + (top - spring) * Math.sqrt(max(0, 1 - (Math.abs(u) / (half + 0.08)) ** 1.5)) - 0.1;
  if (great) { // firelight on the back of the passage, three steps, and only the teeth of the portcullis in sight
    for (let i = 0; i < 9; i++) { const Y = (i + 0.5) * (top / 9), W = Y < spring ? w : 2 * half * Math.sqrt(max(0.03, 1 - ((Y - spring) / (top - spring)) ** 2)), f = (1 - i / 11) ** 2; S.block(x, y + Y, z + 0.765, W, top / 9, 0.05, 0, [0.95 * f + 0.05, 0.5 * f + 0.02, 0.15 * f + 0.01], { glow: true, b: 0, jit: 0.1 }); }
    for (let i = -2; i <= 2; i++) S.block(x + i * 0.86, y + 1.5 + 0.3 * (i % 2), z + 0.82, 0.3, 3 + 0.6 * (i % 2), 0.05, 0, 0.1, { b: 0.02 });
    for (let j = -n; j <= n; j++) { const u = (j / n) * (half - 0.15); F.rod([u, 3.5, 0.02], [u, high(u), 0.02], 0.045, iron, 6); F.lathe([u, 3.5, 0.02], [[0.05, 0], [0.09, -0.07], [0, -0.34]].map(([r, h]) => [r, h]).reverse(), iron, 6); } for (const Y of [3.75, 4.6]) F.box([0, Y, 0.02], [w - 0.1, 0.12, 0.1], iron, 0, 0.01);
    c.w.lamps.push([x, y + 2.2, z + 3, 3.6, y, 0xffa858, 11]); c.w.halos.push([x, y + 2.4, z + 1.6, 5, 0x6a3a14]); spill(c.w, x, y, z + 2.4, 8, { size: [1.6, 0], colour: 0xffae60, power: 0.8 });
  } else for (let j = -n; j <= n; j++) { const u = j * 0.3, h = high(u), bent = burst && Math.abs(j + 1) < 3; if (bent) { F.rod([u, h, 0], [u + 0.1 * j, h - 1.1, 0.1], 0.035, iron, 6); F.rod([u + 0.1 * j, h - 1.1, 0.1], [u + 0.42 * (j + 1.4), h - 1.9, 0.55], 0.035, iron, 6); F.rod([u, 0.05, 0], [u + 0.14 * (j + 1), 0.7 + 0.2 * (j & 1), 0.3], 0.035, iron, 6); } else { F.rod([u, 0.05, 0], [u, h, 0], 0.035, iron, 6); F.lathe([u, h, 0], [[0.03, 0], [0.07, 0.07], [0, 0.2]], iron, 6); } }
  if (!great && !burst) for (const Y of [0.35, 1.7, 2.9]) F.box([0, Y, 0], [3.4, 0.09, 0.07], iron, 0, 0.01);
  if (burst) { F.box([0, 4.4, 0], [2.7, 0.09, 0.07], iron, 0, 0.01); for (const [u, l] of [[1.35, 0.7], [-1.5, 0.4]]) for (const Y of [1.7, 2.9]) F.box([u, Y, 0], [l, 0.09, 0.07], iron, 0, 0.01); for (const [u, v, a, b, d, r] of [[-1.3, 1.0, 1.0, 0.6, 0.8, 0.3], [0.1, 1.3, 1.3, 0.5, 0.9, -0.4], [1.3, 1.1, 0.9, 0.7, 0.7, 0.8], [-0.4, 1.9, 0.6, 0.34, 0.6, 1.1], [0.9, 2.1, 0.5, 0.3, 0.5, 0.2], [-0.5, 0.9, 0.9, 1.1, 0.7, 0.15]]) S.block(x + u, y + b / 2 - 0.02, z + v, a, b, d, r, 0.5 * S.R(0.85, 1.15), { b: 0.07 }); c.mark('grit', x, z + 3, 4.6, { y }); c.mark('crack', x - 0.6, z + 3.4, 5, { y }); }
  for (const s of SIDES) { const o2 = { ...o, u: s * 3.9, w: 1.5, spring: 2.2, orders: 1, deep: 0.4, tone: 0.62 }; if (!great) bow(S, e, o2); if (!great) for (const v of SIDES) S.block(x + s * 3.9 + v * 0.92, y + 1.1, z + 0.8, 0.3, 2.2, 0.4, 0, 0.6, { b: 0.04 }); bracketLamp(q, x + s * 3.9, y + 3, z + 0.7, [0, 1], great ? 0.95 : 0.72, { light: 0 }); c.w.halos.push([x + s * 3.9, y + 2.5, z + 1.5, great ? 3 : 2.2, 0x5a3a18]); }
}
function vestibule(k, q, c, p) {
  k.own = { sweep: (s) => sweep(q, s), grille: ([x, z]) => grille(q, x, z, p.y), pendant: (P, y, drop, s) => pendant(q, P[0], P[1], p.y + y, p.y + y - drop, s) }; citadelRooms['ash-vestibule'](k);
  lampFloor(c, 0, p.y, 72, 13.5, 'ash');
  for (const x of [-20.4, -13, -8.6, 8.6, 13, 20.4]) firegrate(q, x, 51.4, p.y, 0, 2.1, 1.1); for (const s of SIDES) { firegrate(q, s * 24.4, 63, p.y, H, 2.2, 1.2); firegrate(q, s * 21.8, 92, p.y, 0.4 * s, 2.4, 1.3); k.stop(box2([s * 21.6, 81.6], 2.4, 2.4)); brazier(q, s * 21.6, 81.6, p.y, { r: 1, h: 1.35 }); }
  const { S } = q;
  // the lamps under the gallery wash the whole wall, most of all over the great door
  (c.washes ??= []).push(...[-20, -14.5, -9, -5.5, -2, 3.5, 9, 14.5, 20].map((x) => [x, p.y + 5, 51.6, x === -5.5 ? 2 : 0.9]));
  // the light of a place has one height: the candles up on the gallery would pull it up between the piers, and leave crossed beams on the wall
  c.aloft = ([x, y, z]) => Math.abs(x) < 24 && y > p.y + 11 && Math.abs(z - 50.5) < 4;
  // What the desert outside has blown in through the door lies in tongues over the paving, and two stretches of balustrade still stand by the stairs
  for (const [x, z, s, a] of [[-15, 62, 9, 0.5], [-8.5, 58.5, 7, 0.1], [13, 60.5, 8, -0.4], [17.5, 71, 8, 1.3], [-18, 75, 9, 1.8], [11, 86, 9, 0.3], [-9, 88, 10, -0.2], [1.5, 57.5, 6, 0.2], [14.6, 80.5, 6, 0.8]]) c.mark('sand', x, z, s, { yaw: a, y: p.y + 0.02 });
  for (const s of SIDES) for (const [z0, z1, n] of [[66.4, 70, 1], [72.6, 75.2, 0]]) { const X = s * 21.4, L = z1 - z0, zm = (z0 + z1) / 2; k.stop(box2([X, zm], 0.9, L + 0.5)); S.block(X, p.y + 0.14, zm, 0.72, 0.28, L, 0, 0.5, { b: 0.05 }); S.block(X, p.y + 1.02, zm + (n ? 0 : 0.35), 0.62, 0.2, L - (n ? 0 : 0.7), 0, 0.66, { b: 0.05 }); for (let i = 0; i < (L - 0.3) / 0.5; i++) S.baluster(X, p.y + 0.26, z0 + 0.2 + i * 0.5, 0.68, 0.6); post(q, X, n ? z0 - 0.1 : z1 + 0.1, p.y, 1.5, 0.74, 0, { tone: 0.6, candles: 3 }); if (n) cluster(q, X, p.y + 1.12, zm, { r: 0.3, n: 6, k: 0.8, deep: 1.4, light: 1 }); for (const [u, v, a, h] of [[-0.9, z1 + 0.7, 0.6, 0.36], [0.5, z1 + 1.1, 0.5, 0.3]]) S.block(X + s * u * -1, p.y + h / 2, v, a, h, 0.5, v, 0.52, { b: 0.06 }); }
  // the gallery over the grilles, and what has run down from it
  const e = line(c, { x: -23, y: 50.6 }, { x: 23, y: 50.6 }, { x: 0, y: 1 }, p.y + 12.58); parapet(q, e, { v: 0.25, wax: 0.9, gone: 0.16, tone: 0.6, y: p.y + 12.58 }); for (const x of [-16.5, -5.5, 5.5, 16.5]) drip(q, x, p.y + 12.58, 50.75, [0, 1], 3.2, { drop: 2.6, near: true, out: 0.14, deep: 0.5, warm: 0.16 });
  for (const x of [-22, -11, 0, 11, 22]) waxed(q, x, 49.5, p.y, 0, [0, 1], 1.9, { back: 1 });
  for (const s of SIDES) for (const [z, f] of [[62.5, 0.72], [73.75, 0.9], [85, 0.72]]) { bracketLamp(q, s * 29.9, p.y + 7.2, z, [-s, 0], 1.25 * f + 0.3, { light: 1.6 }); }
  for (const [x, z] of [[-9, 90], [9, 90]]) c.spill(x, z, 1.6, 0);
}

/* ---------- the rings ---------- */
// A bay of the great vault whose web has come down: its ribs still meet at a carved boss, and a ridge ties the boss to the arches on both sides
function bare(q, B, y, up, ridge) {
  const { S } = q, P3 = ([x, z]) => [x, y, z], mix = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m = mix(mix(B[0], B[2]), mix(B[1], B[3])), o = { q: 0.88, n: 30, peak: y + up, tone: 0.58 };
  for (const [a, b] of [[0, 2], [3, 1]]) { rib(S, P3(B[a]), P3(B[b]), { ...o, w: 0.62, d: 0.9 }); rib(S, P3(B[a]), P3(B[b]), { ...o, w: 0.3, d: 0.5, peak: o.peak - 0.5, tone: 0.68 }); }
  const yaw = atan2(B[1][0] - B[0][0], B[1][1] - B[0][1]); if (ridge) for (const s of [mix(B[0], B[3]), mix(B[1], B[2])]) { const l = hypot(s[0] - m[0], s[1] - m[1]), n = 5; for (let i = 0; i < n; i++) { const f = (i + 0.5) / n; S.block(m[0] + (s[0] - m[0]) * f, y + up + 0.06, m[1] + (s[1] - m[1]) * f, 0.5, 0.7, l / n + 0.02, atan2(s[0] - m[0], s[1] - m[1]), 0.56, { b: 0.06 }); } }
  S.part('boss', () => { for (const [r, h, Y] of [[0.95, 1.1, 0], [1.15, 0.26, -0.36], [0.62, 0.5, -0.72]]) S.add(new T.CylinderGeometry(r, r * 0.82, h, 8), [m[0], y + up + Y, m[1]], { r: [0, yaw, 0], tone: 0.66 }); });
}
function dripRing(k, q, c, p) {
  const o = [-39, 4], toward = (d, s) => [s * -sin(rad(d)), s * cos(rad(d))]; k.own = { gutter: (P, d) => { const n = toward(d, -1); pipe(q, P[0] + n[0] * 1.02, P[1] + n[1] * 1.02, p.y, n, p.y + 8.6, { r: 0.34 }); } };
  k.web = (l, r, i, spring, up) => bare(q, [l[i], l[i + 1], r[i + 1], r[i]], p.y + spring, up, i > 2); citadelRooms['west-drip-ring'](k); const rays = [-113, -103, -95, -85, -76, -68];
  rays.forEach((d, i) => { for (const [r, s] of [[74, 1], [40, -1]]) { const P = polar(o, r, d), n = toward(d, s); if (c.lay.shapeOf(P[0] + n[0] * 2.4, P[1] + n[1] * 2.4)?.id !== p.id) continue; if (r === 74) { if (i % 2 === 0) waxed(q, P[0] + n[0] * 0.8, P[1] + n[1] * 0.8, p.y, p.y + 9.2, n, 2, { fall: 2.6, back: 0.8 }); else bracketLamp(q, P[0] + n[0] * 0.95, p.y + 5.6, P[1] + n[1] * 0.95, n, 1.3); } } });
  // chains in the vaults, and lanterns between the outer piers
  for (let i = 0; i < 5; i++) { const a = polar(o, 73.2, rays[i]), b = polar(o, 73.2, rays[i + 1]); swag(q, [a[0], p.y + 8.9, a[1]], [b[0], p.y + 8.9, b[1]], 2.2, 0.2); }
  for (const [r, a0, a1] of [[63, -111, -98], [63, -93, -80], [50, -100, -88]]) { const n = 5; for (let i = 0; i < n; i++) { const f = polar(o, r, a0 + ((a1 - a0) * i) / n), t = polar(o, r, a0 + ((a1 - a0) * (i + 0.86)) / n); if ([f, t].every((v) => c.lay.shapeOf(...v)?.id === p.id)) candleRow(k, f, t); } }
  c.mark('rose', p.x, p.z, 9); stands(k, [[-82, -24.5], [-113, -17]]);
}
function furnace(k, q, c, p) {
  k.own = { furnace: (f) => furnaceMouth(q, f[0], f[1], p.y, [1, 0]) }; citadelRooms['spent-ash-furnace'](k); sun(q, p.x + 1, p.z, p.y, 4.6, 12, { bed: true, inks: INLAY }); for (const [x, z] of [[-168, -4.6], [-168, 12.6], [-158, 11.6]]) cluster(q, x, p.y, z, { r: 0.65, n: 10, k: 1, light: 1.2 }); firegrate(q, -164, -4.4, p.y, 0, 2, 1); firegrate(q, -164, 12.4, p.y, 0, 2, 1);
}
function lanternRing(k, q, c, p) {
  k.own = { pendant: (P, y, drop, s) => pendant(q, P[0], P[1], p.y + y, p.y + y - drop - 0.4, s * 1.1, { light: 2 }) }; citadelRooms['east-lantern-ring'](k); lampFloor(c, 96, p.y, 4, 10.4, 'lantern', 1.6);
  [-77, -43, -7, 33, 73, 112, 148, 196].forEach((d, i) => { const P = polar([96, 4], 17.1, d), n = out([96, 4], P); if (i % 2) waxed(q, P[0] + n[0] * 0.75, P[1] + n[1] * 0.75, p.y, 0, n, 1.7, { back: 0.75 }); else bracketLamp(q, P[0] + n[0] * 0.95, p.y + 5.2, P[1] + n[1] * 0.95, n, 1.25); });
}
function lip(k, q, c, p) {
  citadelRooms['inner-vestibule'](k); const x = [-76, -65, -54, -43, -32, -21]; x.forEach((u, i) => { if (i % 2) waxed(q, u, -113, p.y, p.y + 8, [0, 1], 1.8, { fall: 2.4, back: 0.8 }); else bracketLamp(q, u, p.y + 5.2, -112.85, [0, 1], 1.25); }); for (let i = 0; i < 5; i++) if (i !== 2) tombAt(k, (x[i] + x[i + 1]) / 2, -112.6, 0);
  sun(q, -48, -100, p.y, 6.4, 12, { bed: true, inks: INLAY }); for (const s of SIDES) for (const [a, b] of [[-79, -66], [-62, -57], [-39, -26]]) candleRow(k, [a, -100 + s * 4.3], [b, -100 + s * 4.3]);
}
const tombAt = (k, x, z, yaw, w = 3, d = 1.1) => { k.stop(box2([x, z], w + 0.2, d + 0.2, -yaw)); tomb(k.q, x, z, k.y, w, d, 1.1, yaw, { n: 11 }); };

/* ---------- the drum ---------- */
function drum(k, q, c, p) {
  const { S } = q; k.own = {
    rib: () => {}, halo(mid, _, { points }) { halo(q, mid[0], mid[1], p.y + 15.5, k.tip(points[2], points[9], 23.14, 18, { band: 1.34, depth: 1.82 }, 0, 0.995)[1]); },
  }; citadelRooms['ignace-drum'](k); k.layer = 'structure';
  // a floor of brass, and the grating round it that the wax runs into
  lampFloor(c, DRUM[0], p.y + 0.03, DRUM[1], 11.5, 'crown', 1.7, 0.3); instrument(q, ...DRUM, p.y, 17.4, { tint: [1.8, 1.33, 0.76] }); const F = q.M.child([DRUM[0], p.y, DRUM[1]], 0); for (const r of [18.5, 19.72]) F.put(ringOf(r, 0.2), [0, 0.056, 0], INLAY[0]); S.add(ringOf(19.11, 1.1), [DRUM[0], p.y + 0.03, DRUM[1]], { tone: 0.09 }); for (let i = 0; i < 210; i++) { const a = (i / 210) * PI * 2; F.child([sin(a) * 19.11, 0.045, cos(a) * 19.11], a).box([0, 0, 0], [0.2, 0.03, 1.06], INLAY[1], 0, 0); }
  const deg = [-121, -102, -83, -64, -49, -4, 12, 26, 64, 81, 121], P = deg.map((d) => polar(DRUM, 22.16, d)), N = P.map((v) => out(DRUM, v)), gallery = p.y + 16.69;
  // the wax that has come down the great ribs, over the gallery and down again to the floor
  P.forEach((v, i) => { const rib = Math.abs(deg[i]) === 64, w = rib ? 3.6 : 2.5; waxed(q, v[0] + N[i][0] * (rib ? 1.3 : 0.85), v[1] + N[i][1] * (rib ? 1.3 : 0.85), p.y, i % 10 ? gallery : 0, N[i], w, { fall: rib ? 7 : 4.6, back: rib ? 1.3 : 0.85, high: rib ? 4.2 : 2.9, room: 2.36, proud: [2, 3, 6].includes(i) ? 0.17 : 0 }); if (i && i < 10) { const u = [v[0] + N[i][0] * 1.5, v[1] + N[i][1] * 1.5]; drip(q, u[0], p.y + 21.98, u[1], N[i], w, { drop: 2.6, near: true, deep: 0.5, out: 0.1 }); } });
  for (let i = 0; i < 10; i++) triforium(q, P[i], P[i + 1], out(DRUM, [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]), p.y + 17.47, i); P.forEach((v, i) => { const yaw = atan2(N[i][0], N[i][1]); for (const [Y, h, d] of [[21.16, 0.24, 2.5], [21.4, 0.56, 3.1]]) S.block(v[0], p.y + Y + h / 2, v[1], d, h, d, yaw, HIGH, { b: 0.07 }); });
  for (let i = 0; i < 10; i++) {
    const a = P[i], b = P[i + 1], L = hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = out(DRUM, m), on = (u, v) => [m[0] + t[0] * u + n[0] * v, m[1] + t[1] * u + n[1] * v];
    shelfOf(q, (u, v) => on(u, 1.3 + v), gallery, n, L - (i % 9 ? 2.6 : 5), { each: 1.1, k: 1.15, drop: 1.5, light: 1, wax: 0.8 }); if (i && i < 9 && ![2, 6].includes(i)) shelfOf(q, (u, v) => on(u, 1.25 + v), p.y + 32.83, n, L - 3, { each: 2, k: 1.3, drop: 1.8, light: 0, wax: 0.8 });
    // an altar of candles before every blind arch, and a lamp on every pier
    if (![0, 4, 7, 9].includes(i)) { recess(q, on, n, min(4.6, L - 3), p.y); const [x, z] = on(0, 1.55), yaw = atan2(n[0], n[1]); tombAt(k, x, z, yaw, min(4, L - 3.6), 1.1); }
    if (i) bracketLamp(q, a[0] + N[i][0] * 1.5, p.y + 6.6, a[1] + N[i][1] * 1.5, N[i], 1.3, { light: 2.6 });
    if (i % 2 === 1 && i !== 5) swag(q, [a[0] + N[i][0] * 1.2, gallery - 0.25, a[1] + N[i][1] * 1.7], [b[0] + N[i + 1][0] * 1.2, gallery - 0.25, b[1] + N[i + 1][1] * 1.7], 3.2, 0.26);
  }
  // bowls of fire under the broken ribs
  for (const [i, f] of [[1, 0.34], [3, 0.42], [4, 0.3], [6, 0.38], [8, 0.36]]) { const cut = 0.46 + (i % 3) * 0.095, [x, top, z] = k.tip(P[i], DRUM, 23.14, 12, { band: 1, depth: 1.6, cut: [cut, 0] }, 0, min(f, cut - 0.06)); firebowl(q, x, z, top - 0.2, p.y + 14 + (i % 3) * 1.6, 1); }
  c.w.lamps.push([0, p.y + 9, -18, 5.5, p.y, 0xffbc6c, 25]); for (const s of SIDES) glow(q, s * 9, p.y + 4, -22, 1.6, 12);
}
// The second storey: a low arcade on the parapet of the gallery, from pier to pier, and the string course on it, which carries the wax from above
const HIGH = [0.98, 0.72, 0.47];
function triforium(q, a, b, n, y, i) {
  const { S } = q, e = line(q.c, { x: a[0], y: a[1] }, { x: b[0], y: b[1] }, { x: -n[0], y: -n[1] }, y), L = e.L - 2.5, t = 0.3, m = max(1, Math.round(L / 2.7)), pitch = L / m, w = pitch - 2 * t, spring = 1.72, o = { y, w, spring, q: 0.78, orders: 1, t, deep: 0.86, tone: HIGH, piece: 0.5, hood: false }, at = Array.from({ length: m }, (_, j) => ((j + 0.5) / m - 0.5) * L), open = at.map((u) => within(w, y + spring, 0.78, t - 0.04));
  for (const u of at) { bow(S, e, { ...o, u }); jambs(S, e, { ...o, u }); }
  S.part('wall', () => wall(S, e, { from: -L / 2, to: L / 2, y: y + spring, top: y + 3.72, d: 0.6, w: 1, h: 0.5, tone: HIGH, hole: (u, Y) => open.some((f, j) => f(u - at[j], Y)) }));
  for (const [Y, h, d] of [[3.66, 0.26, 1.05], [3.92, 0.3, 1.5]]) S.along(e, 0, y + Y, h, d, { L: e.L - 1.6, tone: HIGH, piece: 1.5, b: 0.05 });
  shelfOf(q, (u, v) => e.at(u, -0.55 + v), y + 4.22, n, L - 1, { each: 1.9, k: 1.1, drop: 1.3, light: 0, wax: 0.9, lit: i % 2 ? 0.9 : 0.6 });
}
// a deep blind arch between two piers: dark at the back, with a light in it. on(u, v): a place along the wall, v before it
function recess(q, on, n, w, y) {
  const { S } = q, a = on(-w, 0.75), b = on(w, 0.75), e = line(q.c, { x: a[0], y: a[1] }, { x: b[0], y: b[1] }, { x: n[0], y: n[1] }, y), o = { y, w, spring: 4.4, q: 0.86, orders: 3, t: 0.36, deep: 1.5, back: 0.24, tone: 0.62 }, up = o.spring + rise(w, 0.86); bow(S, e, o); jambs(S, e, o);
  const [x, z] = on(0, 0.1); for (let i = 0; i < 9; i++) { const Y = (i + 0.5) * (up / 9), W = Y < o.spring ? w : w * sqrt(max(0.04, 1 - ((Y - o.spring) / (up - o.spring)) ** 2)); S.block(x, y + Y, z, W + 0.1, up / 9 - 0.01, 0.3, e.yaw, 0.17 + 0.04 * (i % 2), { b: 0.02 }); }
  const [u, v] = on(0, 1.5); glow(q, u, y + 2.2, v, 2, 7);
}
const ringOf = (r, w) => new T.RingGeometry(r - w / 2, r + w / 2, 160).rotateX(-H);

const rooms = {
  'tower-portal'(k, q, c, p) { citadelRooms['tower-portal'](k); sun(q, 0, 140, p.y, 6, 12, { bed: true, inks: INLAY }); for (const s of SIDES) candleRow(k, [s * 4, 150], [s * 4, 133], { size: 1.15 }); },
  'ash-vestibule': vestibule, 'west-drip-ring': dripRing, 'spent-ash-furnace': furnace, 'east-lantern-ring': lanternRing, 'inner-vestibule': lip, 'ignace-drum': drum,
  'apse-door'(k, q, c, p) { k.own = { banner: ([x, z]) => { hanging(q, x, z, p.y, -H, 2.4, 3.2); for (const v of [-1.6, 0, 1.6]) prism(q, x - 1.1, z + v, p.y, 0.7 + 0.2 * (v === 0)); glow(q, x + 1.4, p.y + 1.8, z, 2, 6); } }; citadelRooms['apse-door'](k); sun(q, 104, -144, p.y, 5.4, 12, { bed: true, inks: INLAY }); stands(k, [[115, -146]]); },
};
const ADRIFT = [[-60, 130, -8, 12, 12], [60, 120, -8, 11, 12], [-130, 70, -6, 12, 13], [100, 60, -6, 11, 12], [140, -60, -4, 12, 13], [60, -110, -8, 10, 10], [-110, -70, -4, 12, 13], [-200, -30, -6, 11, 11], [150, -190, 0, 12, 13], [0, -120, -4, 12, 13]];
function beyond(c) {
  for (const [name, pts, pattern, opt] of surroundings(c)) distant(c, name, (far) => walk(far, pts, pattern, opt)); adrift(c, ADRIFT, [0, -20]);
  clouds(c, [[0, 100, 130], [-60, 60, 130], [60, 70, 130], [-130, 0, 140], [120, 0, 140], [-50, -50, 120], [50, -60, 130], [-50, -130, 140], [60, -130, 130], [110, -180, 140], [0, -90, 130]], { z0: 180, z1: -240, tint: [0x7383a2, 0x8391ae], near: 0x8595b2, haze: 0x5f6d88, high: [[-160, -240, 20, 160], [0, -280, 30, 170], [170, -240, 16, 150], [220, -60, 24, 150], [-230, 20, 22, 150]] });
}
export const { fitPlan, view, workshop, room, road, beyond: around } = finished({ rooms, look, beyond, tone: { expo: 1.1, sat: 1 }, open: { 'ignace-drum': { floor: null } } });
export { around as beyond, look };
