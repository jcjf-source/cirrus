// The Snuffer's own things: the iron bell that puts out lights, the girder it hangs from, the last fire under it, a flame in two hands of brass,
// saints as tall as houses, and what a store of dead candles is full of. Sizes are those of the props sheet of the Warrant.
import { T, TAU } from '../../gfx.js';
import { saint } from '../saint.js';
import { arch, broken, jambs, rise, tracery, wall, within } from '../gothic.js';
import { soot } from '../waxworks/forge.js';
import { blaze } from '../waxworks/molten.js';
import { ropeDrum } from '../cathedral/tackle.js';
import { lamp } from '../cathedral/library.js';
import { cluster, drip, glow, mound, shelfOf, taper } from '../vigil/candles.js';
import { SIDES, column, line, masonry, parapet } from '../vigil/masonry.js';
import { brass, bronze, crate, iron, oak, old, pine, steel, turned } from '../vigil/props.js';
import { chain, gear } from '../processional/engines.js';
import { sconce } from '../processional/building.js';
import { ruinBay } from './ruin.js';

const { sin, cos, PI, abs, max, min, hypot, round, atan2 } = Math, H = PI / 2;
const rust = [0.2, 0.115, 0.07], black = [0.24, 0.165, 0.1];
const rivets = (F, r, y, n, s) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU; F.put(knob(s), [sin(a) * r, y, cos(a) * r], steel, [H, 0, 0].map((v, j) => (j === 1 ? a : v))); } };
const knobs = {}; const knob = (s) => (knobs[s] ??= turned([[0, 0], [s, 0], [s * 0.8, s * 0.5], [0, s * 0.8]], 7));

/* ---------- the bell ---------- */
// Riveted plates of iron in the shape of a snuffer, 11.6 m to its shoulder. y: its lip; top: the girder
export function snufferBell(q, x, z, y, top) {
  const { M, S, X } = q, F = M.child([x, y, z], 0.1), P = [[5.9, 0.12], [6.2, 0], [6.28, 0.3], [6.2, 0.75], [5.95, 0.95], [5.72, 1.3], [5.3, 2.2], [4.92, 3.4], [4.66, 4.6], [4.44, 6], [4.18, 7.5], [3.86, 8.9], [3.66, 9.4], [3.5, 9.8], [3.0, 10.7], [2.1, 11.3], [1.0, 11.6], [0, 11.65]]; F.lathe([0, 0, 0], P, black, 56); F.lathe([0, 0, 0], [[0, 10.6], [2.6, 10.1], [3.5, 8.6], [4.2, 5], [5, 2.2], [5.95, 0.12]], soot, 40);
  const R = (Y) => { for (let i = 3; i < P.length; i++) if (P[i][1] >= Y) { const [a, b] = [P[i - 1], P[i]]; return a[0] + ((b[0] - a[0]) * (Y - a[1])) / (b[1] - a[1]); } return 0; };
  // hoops, the straps that hold the plates, and their rivets
  for (const [Y, w, t] of [[1.75, 0.55, 0.13], [5.2, 0.42, 0.1], [9.1, 0.5, 0.12]]) { const [a, b] = [R(Y - w / 2), R(Y + w / 2)]; F.lathe([0, Y - w / 2, 0], [[a, 0], [a + t, 0.02], [b + t, w - 0.02], [b, w]], iron, 56); rivets(F, R(Y) + t - 0.02, Y, 32, 0.11); } rivets(F, 6.22, 0.42, 40, 0.13);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; for (const [y0, y1] of [[2.05, 4.95], [5.45, 8.8]]) { const n = 4; for (let j = 0; j < n; j++) { const Y0 = y0 + ((y1 - y0) * j) / n, Y1 = y0 + ((y1 - y0) * (j + 1)) / n, r0 = R(Y0) + 0.03, r1 = R(Y1) + 0.03; F.beam([sin(a) * r0, Y0, cos(a) * r0], [sin(a) * r1, Y1, cos(a) * r1], 0.42, 0.14, rust, 0.02); F.put(knob(0.1), [sin(a) * (R((Y0 + Y1) / 2) + 0.09), (Y0 + Y1) / 2, cos(a) * (R((Y0 + Y1) / 2) + 0.09)], steel, [H, a, 0]); } } }
  // clapper, and the crown by which it hangs
  F.rod([0, 10.4, 0], [0, 0.3, 0], 0.18, iron, 8); F.lathe([0, -1.5, 0], [[0, 0], [0.4, 0.12], [0.72, 0.6], [0.66, 1.1], [0.3, 1.6], [0, 1.8]], iron, 16);
  for (let i = 0; i < 4; i++) F.child([0, 11.3, 0], i * H).put(new T.TorusGeometry(0.75, 0.2, 7, 14, PI).scale(1, 1.8, 1), [0.7, 0, 0], iron); F.ring([0, 13, 0], 0.75, 0.24, iron, 0, 26, 8); F.rod([0, 11.4, 0], [0, 12.5, 0], 0.36, iron, 12);
  chain(q, [x, y + 13.5, z], [x, top, z], 0.95); for (const s of SIDES) chain(q, [x + s * 0.5, y + 12.3, z], [x + s * 0.75, top, z], 0.42);
  // two chains hold its lip to the steps of the fire, so that it cannot swing
  for (const s of SIDES) { chain(q, [x + s * 6.0, y + 0.5, z + 1.2], [x + s * 6.3, y - 9.9, z + 4.6], 0.52); F.child([s * 6.0, 0.3, 1.2], 0).ring([0, 0, 0], 0.42, 0.13, iron, [0, H, 0], 18, 6); }
  // light from the fire under it
  S.add(new T.TorusGeometry(5.8, 0.13, 6, 48).rotateX(H), [x, y + 0.1, z], { tone: [1.1, 0.42, 0.1], glow: true, jit: 0 }); q.c.w.halos.push([x, y + 0.6, z, 12, 0x7a3c14]); for (const a of [0.4, -0.7, 2.2]) { const n = [sin(a), cos(a)]; drip(q, x + n[0] * 6.2, y + 0.4, z + n[1] * 6.2, n, 2.4, { drop: 1.6, near: true, out: 0.1, deep: 0.3 }); } void X;
}
// The girder: two trusses of riveted iron between two towers of stone. W: from the middle to a tower
export function girder(q, x, z, y, W, { low = 27.6, high = 34, bell = 10.4 } = {}) {
  const { S, M } = q, F = M.child([x, y, z], 0), rod = (a, b, w, m = iron) => F.beam(a, b, w, w, m, 0.03);
  for (const s of SIDES) {
    const X = x + s * W; masonry(q, X, y - 11, z, 6.2, 13, 5.8, 0, 0.44, { row: 0.95, long: 1.7 }); masonry(q, X, y + 2, z, 5.3, high - 1.6, 4.9, 0, 0.5, { row: 0.86, long: 1.6 }); for (const [Y, h, o, t] of [[2, 0.5, 0.8, 0.6], [2.5, 0.4, 0.4, 0.66], [12, 0.5, 0.9, 0.7], [11.6, 0.4, 0.5, 0.6], [25.2, 0.5, 0.9, 0.7], [24.8, 0.4, 0.5, 0.6], [high + 0.4, 0.4, 0.5, 0.6], [high + 0.8, 0.6, 1.1, 0.72]]) masonry(q, X, y + Y, z, 5.3 + o, h, 4.9 + o, 0, t, { row: h, long: 1.7 });
    // the tower ends in a broken head
    masonry(q, X + s * 0.7, y + high + 1.4, z, 3.7, 1.7 + s * 0.6, 4.3, 0, 0.48, { row: 0.75, long: 1.3 }); S.block(X - s * 1.6, y + high + 1.72, z + 0.6, 1, 0.64, 1.6, 0.2, 0.5, { b: 0.09, roll: 0.06 });
    // pilasters on its face, with a lamp
    for (const u of SIDES) masonry(q, X + u * 1.9, y + 2.9, z + 2.56, 0.8, 8.7, 0.4, 0, 0.58, { row: 0.86 }); sconce(q, X, y + 5.6, z + 2.46, [0, 1], { torch: true, k: 1.7 }); shelfOf(q, (u, v) => [X + u, z + 2.55 + v], y + 12.5, [0, 1], 5.2, { v: 0, each: 1.9, k: 1.4, drop: 2.6, light: 1 });
    // the brace that springs from it, the winch in its corner
    let was; for (let i = 0; i <= 8; i++) { const t = (i / 8) * H, p = [s * (W - 2.7 - 9.4 * sin(t)), 15 + (low - 15) * (1 - cos(t)) ** 0.8, 0]; if (was) for (const v of [-0.9, 0.9]) { rod([was[0], was[1], v], [p[0], p[1], v], 0.62); rod([was[0], was[1] - 0.6, v], [p[0], p[1] - 0.6, v], 0.2, rust); } if (i % 2) rod([p[0], p[1], -0.9], [p[0], p[1], 0.9], 0.3, rust); was = p; } F.box([s * (W - 2.6), 15.2, 0], [0.4, 1.8, 2.9], iron, 0, 0.04);
    const G = F.child([s * (W - 4.6), 13.8, 1.1], 0); ropeDrum(G, [0, 0, 0], 0.95, 2.9); for (const e of SIDES) gear(G.child([e * 1.75, 0, 0], [0, H, 0]), 1.65, { d: 0.22, spokes: 6, tone: iron }); G.rod([-2.2, 0, 0], [2.2, 0, 0], 0.2, steel, 10); for (const e of [-1.35, 1.35]) G.beam([e, -2.2, -0.6], [e, 0.25, 0], 0.34, 0.5, oak, 0.03); G.box([s * 0.2, -2.35, -0.5], [4.6, 0.42, 1.9], oak, 0, 0.04); G.beam([-s * 1.6, -2.4, -0.6], [s * 1.9, -4.8, -0.9], 0.4, 0.4, oak, 0.03);
  }
  // chords, posts, crosses and lacing
  const n = 12, L = W - 2.3, U = (i) => -L + (2 * L * i) / n; for (const v of [-1.5, 1.5]) { for (const Y of [low, low + 5]) { F.box([0, Y, v], [2 * L + 1.2, 0.95, 0.5], iron, 0, 0.03); for (const e of SIDES) F.box([0, Y + e * 0.44, v], [2 * L + 1.2, 0.14, 0.95], iron, 0, 0.02); for (let i = 0; i < 44; i++) F.put(knob(0.09), [-L + ((i + 0.5) / 44) * 2 * L, Y, v + (v > 0 ? 0.25 : -0.25)], steel, [v > 0 ? H : -H, 0, 0]); } for (let i = 0; i <= n; i++) { rod([U(i), low, v], [U(i), low + 5, v], 0.42); F.box([U(i), low + 0.7, v + 0.02], [1.0, 0.8, 0.56], iron, 0, 0.02); F.box([U(i), low + 4.3, v + 0.02], [1.0, 0.8, 0.56], iron, 0, 0.02); if (i === n) continue; F.beam([U(i), low + 0.5, v], [U(i + 1), low + 4.5, v], 0.34, 0.14, rust, 0.01); F.beam([U(i + 1), low + 0.5, v - 0.08], [U(i), low + 4.5, v - 0.08], 0.34, 0.14, rust, 0.01); } } for (let i = 0; i <= n; i++) for (const Y of [low, low + 5]) rod([U(i), Y, -1.5], [U(i), Y, 1.5], 0.34, rust);
  for (const u of [-9.4, 0, 9.4]) { for (const v of [-2.05, 2.05]) { F.box([u, low + 2.5, v], [1.7, 6.9, 0.3], iron, 0, 0.04); for (const a of SIDES) for (let j = 0; j < 7; j++) F.put(knob(0.12), [u + a * 0.62, low - 0.4 + j, v + Math.sign(v) * 0.15], steel, [Math.sign(v) * H, 0, 0]); } for (const Y of [low - 0.95, low + 5.95]) F.box([u, Y, 0], [1.9, 0.4, 4.5], iron, 0, 0.05); }
  const at = (u, Y, v = 0) => [x + u, y + Y, z + v]; for (const s of SIDES) { chain(q, at(s * 9.4, low - 1.1), at(s * 4.6, bell + 5.4), 0.62, 0.6); chain(q, at(s * 9.4, low - 1.1), at(s * 0.7, bell + 13), 0.5, 1); chain(q, at(s * 9.4, low - 1.1, 0.6), at(s * (W - 4.6), 14.7, 1.1), 0.5, 0.4); }
}
// The last fire: a bowl on four feet of bronze, on steps that wax has run down. They are low, for there is a fight round them
export function lastFire(q, x, z, y, w, d) {
  const { S, M, c } = q; for (let i = 0; i < 3; i++) { const W = w - i * 1.7, D = d - i * 0.9, Z = z - i * 0.35; for (const [rows, off] of [[round(D / 0.95), 0]]) for (let j = 0; j < rows; j++) { const n = round(W / 1.35); for (let k = 0; k < n + (j % 2); k++) { const u0 = max(0, (k - (j % 2) * 0.5) / n), u1 = min(1, (k + 1 - (j % 2) * 0.5) / n); S.block(x + ((u0 + u1) / 2 - 0.5) * W, y + i * 0.4 + 0.2, Z + ((j + 0.5) / rows - 0.5) * D + off, (u1 - u0) * W - 0.014, 0.4, D / rows - 0.014, 0, (0.54 + i * 0.07) * S.R(0.86, 1.12), { b: 0.035 }); } } }
  const Z = z - 0.6, Y = y + 1.2, F = M.child([x, Y, Z], 0.4); F.lathe([0, 0.55, 0], [[0, 0], [0.5, 0.02], [1.1, 0.2], [1.75, 0.62], [2.1, 1.1], [2.16, 1.3], [2.3, 1.34], [2.3, 1.46], [2.05, 1.46], [1.8, 1.0], [1.1, 0.5], [0, 0.36]], bronze, 44); F.ring([0, 1.6, 0], 2.17, 0.06, brass, [H, 0, 0], 44, 6); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; F.put(knob(0.07), [sin(a) * 2.1, 1.66, cos(a) * 2.1], brass, [H, a, 0]); }
  for (let i = 0; i < 4; i++) { const G = F.child([0, 0, 0], i * H + PI / 4); G.beam([0, 0.95, 1.3], [0, 0.4, 1.6], 0.34, 0.3, bronze, 0.05); G.beam([0, 0.45, 1.6], [0, 0.12, 1.42], 0.28, 0.26, bronze, 0.04); G.box([0, 0.09, 1.55], [0.44, 0.18, 0.62], bronze, 0, 0.05); G.ring([0, 1.25, 2.2], 0.3, 0.05, old, [0, H, 0], 18, 6); }
  blaze(c, x, Y + 1.75, Z, 1.45); blaze(c, x + 0.5, Y + 1.7, Z + 0.4, 0.8); c.w.lamps.push([x, Y + 3, Z + 1, 4.6, y, 0xffa850, 24]); c.w.halos.push([x, Y + 3, Z, 12, 0xffa040]);
  for (const s of SIDES) { for (const [u, v, n] of [[5.6, 0.9, 9], [6.3, -0.5, 7], [4.4, 1.7, 6]]) cluster(q, x + s * u, y + (Math.abs(u) > 5.9 ? 0.4 : 0.4), z + min(v, d / 2 - 0.6), { r: 0.45, n, k: 1.1, light: 1 }); for (let i = 0; i < 3; i++) drip(q, x + s * (1.6 + i * 1.8), y + 0.4 * (3 - i), z + d / 2 - 0.45 * (2 - i) - 0.35 * (2 - i), [0, 1], 1.6, { drop: 0.42, near: true, deep: 0.5, crest: i > 0 }); }
}

/* ---------- the court ---------- */
export const LOW = 9.4;
// One pier of the loggia, and what is left of the pier over it. o: out of the court
export function courtPier(q, x, z, y, o, tall, seed) {
  const { S } = q, yaw = atan2(o[0], o[1]); masonry(q, x, y - 9, z, 2.5, 9, 2.5, yaw, 0.4, { row: 0.9, long: 1.3 }); S.block(x, y - 0.14, z, 3.6, 0.32, 3.6, yaw, 0.6, { b: 0.05 }); column(q, x, z, y, 2, 5, yaw, { n: 8, tone: 0.56, wax: 0.35, mouth: seed % 2 === 0 ? [-o[0], -o[1]] : undefined }); if (seed % 2) sconce(q, x - o[0] * 0.95, y + 3.4, z - o[1] * 0.95, [-o[0], -o[1]], { torch: seed % 4 === 1, k: 1.2 });
  masonry(q, x + o[0] * 0.1, y + 5, z + o[1] * 0.1, 1.5, LOW - 5, 1.7, yaw, 0.52, { row: 0.62 }); S.block(x - o[0] * 0.75, y + 5.05, z - o[1] * 0.75, 0.62, 0.5, 0.5, yaw, 0.66, { b: 0.06 }); { const n = [-o[0], -o[1]]; S.add(new T.CylinderGeometry(0.2, 0.2, LOW - 5.4, 8), [x + n[0] * 0.8, y + 5 + (LOW - 5) / 2, z + n[1] * 0.8], { tone: 0.62 }); }
  if (!tall) return; const X = x + o[0] * 1.4, Z = z + o[1] * 1.4, top = y + LOW + 0.6; masonry(q, X, top - 0.02, Z, 2.0, tall * 0.55, 2.3, yaw, 0.5, { row: 0.66, long: 1.1 }); for (const [Y, h, e] of [[0, 0.5, 0.4], [tall * 0.55, 0.4, 0.4]]) S.block(X, top + Y + h / 2, Z, 2 + e, h, 2.3 + e, yaw, 0.68, { b: 0.06 }); masonry(q, X, top + tall * 0.55 + 0.38, Z, 1.8, tall * 0.45 - 0.7, 1.9, yaw, 0.48, { row: 0.62, long: 1 }); for (let i = 0; i < 3; i++) S.block(X + S.R(-0.4, 0.4), top + tall - 0.1 + S.R(0, 0.2), Z + S.R(-0.4, 0.4), S.R(0.6, 1), 0.6, S.R(0.6, 1), yaw + S.R(-0.3, 0.3), 0.5, { b: 0.09, roll: S.R(-0.1, 0.1) });
}
// One bay between two piers a and b: a round arch, the wall and the gallery over it, a floor and a back wall. o: out of the court
export function courtBay(q, a, b, y, o, { back, deep = 6, seed = 0, saint: holy = false }) {
  const { S, c } = q, e = line(c, a, b, { x: o[0], y: o[1] }, y), L = e.L, w = L - 2.2, A = { y: y + 5, w, spring: 0, q: 0.5, orders: 2, t: 0.36, deep: 1.7, back: 0.22, tone: 0.62, piece: 0.62 }; arch(S, e, A); wall(S, e, { y: y + 5, top: () => y + LOW - 0.35, hole: within(w, y + 5, 0.5, 0.66), d: 1.25, w: 1.1, h: 0.52, tone: 0.48 }); const key = e.at(0, -0.8); S.block(key[0], y + 5 + rise(w, 0.5) + 0.42, key[1], 0.6, 1.1, 0.5, e.yaw, 0.72, { b: 0.07 });
  for (const [v, Y, h, d, t] of [[-0.1, LOW - 0.4, 0.4, 2.1, 0.6], [-0.2, LOW, 0.26, 2.5, 0.74]]) S.along(e, v, y + Y, h, d, { tone: t, piece: 1.5 }); for (let r = 0; r < 3; r++) S.along(e, 1.9 + r * 1.55, y + LOW + 0.1, 0.5, 1.54, { L: L * (1.03 + r * 0.055), tone: 0.52, piece: 1.35 }); for (let i = 0, n = round(L / 0.8); i < n; i++) { const [x, z] = e.at(((i + 0.5) / n - 0.5) * L, -1.05); S.block(x, y + LOW - 0.56, z, 0.3, 0.36, 0.5, e.yaw, 0.66, { b: 0.04 }); }
  // the rail over it, with more wax than stone
  const E = { ...e, y: y + LOW + 0.26 }; parapet(q, { ...E, at: (u, v = 0) => e.at(u, v - 0.6), n: e.n }, { v: 0, y: y + LOW + 0.26, wax: 0.9, gone: 0.1, tone: 0.6 }); shelfOf(q, (u, v) => e.at(u, -1.3 - v), y + LOW + 0.26, [-e.n[0], -e.n[1]], L - 1, { v: 0, each: 2.5, k: 1.25, drop: 2.9, light: 1.2, wax: 0.95 });
  // under it: a floor that carries on, and a wall with a niche
  let near = 0; while (near < 8 && !c.lay.shapeOf(...e.at(0, -1.4 - near * 1.6))) near++; for (let r = -near - 1; r < (deep + 0.6) / 1.6; r++) S.along(e, -0.6 + r * 1.6, y - 0.5, 0.48, 1.59, { L: L * (1 + r * 0.05), tone: 0.5 - r * 0.02, piece: 1.4 }); if (back) { const [x, z] = e.at(0, deep); masonry(q, x, y - 5, z, L * 1.24, LOW + 5.1, 1, e.yaw, 0.38, { row: 0.72, long: 1.35 }); const N = { y, u: 0, w: 2, spring: 3.2, q: 0.86, orders: 2, t: 0.26, deep: 0.5, back: 0.14, v: deep - 0.6, tone: 0.56 }; if (!holy) { arch(S, e, N); const [p, l] = e.at(0, deep - 0.52); S.block(p, y + 2.4, l, 2, 4.8, 0.06, e.yaw, 0.2, { b: 0 }); const [f, g] = e.at(0, deep - 1.05); cluster(q, f, y, g, { r: 0.55, n: 8, k: 1.1, light: 1.3, yaw: e.yaw + PI }); } else { const [f, g] = e.at(-1.9, deep - 1.2); glow(q, f, y + 2.4, g, 1.3, 7); } }
  else { parapet(q, { ...e, at: (u, v = 0) => e.at(u, v + 5) }, { v: 0, wax: 0.5, gone: 0.2 }); for (const s of SIDES) { const [x, z] = e.at(s * L * 0.4, 4.7); masonry(q, x, y - 1, z, 0.9, LOW + 1.1, 0.9, e.yaw, 0.46, { row: 0.8 }); } }
  if (back) upper(q, e, y + LOW, deep, L, seed);
}
// What still stands of the next storey: two openings over each bay of the back wall, and a top that came down in steps
function upper(q, e, y, v, L, seed) {
  const { S } = q, W = L * 1.22, o = { y: y + 0.9, w: 2.1, spring: 1.9, q: 0.8, orders: 2, t: 0.26, deep: 1.1, back: 0.12, v, tone: 0.56, piece: 0.55 }, jag = broken(-1.3, 1.3, seed + 4, 1.5), top = (u) => y + 4.6 + jag(u) + 0.5 * sin(u * 0.8 + seed), lights = [-0.25, 0.25].map((k) => k * W).filter((m) => [-1.3, -0.6, 0, 0.6, 1.3].every((k) => top(m + k) > o.y + o.spring + rise(o.w, o.q) * (1 - abs(k) * 0.5) + 0.75)), hole = within(o.w, o.y + o.spring, o.q, 0.44);
  for (const u of lights) { arch(S, e, { ...o, u }); jambs(S, e, { ...o, u }); } wall(S, e, { from: -W / 2, to: W / 2, y: y + 0.3, v, top, hole: (u, Y) => Y > o.y - 0.1 && lights.some((m) => hole(u - m, Y)), d: 0.9, w: 1.25, h: 0.56, tone: 0.44 }); S.along(e, v - 0.2, y + 0.14, 0.3, 1.3, { L: W, tone: 0.62, piece: 1.4 }); S.along(e, v - 0.44, y + 0.62, 0.24, 0.5, { L: W, tone: 0.6, piece: 1.3 });
}
// Where the ring stops: the next arch broke off over its pier, and the wall behind comes down to the floor in steps. t: along the ring, room: how far
export function courtEnd(q, p, t, y, o, { room, back, deep, seed }) {
  const { S, c } = q, far = { x: p.x + t[0] * 7.4, y: p.y + t[1] * 7.4 }, e = line(c, p, far, { x: o[0], y: o[1] }, y), first = hypot(e.a[0] - p.x, e.a[1] - p.y) < 0.1, s = first ? -1 : 1, at = (d, v) => e.at(s * (3.7 - d), v), f = min(0.62, 0.3 + room * 0.07);
  ruinBay(q, e, { y, H: 5, up: 3, w: 2, left: LOW - 4.9, right: LOW - 4.9, fallen: first ? [f, 0] : [0, f], seed, tone: 0.48, deep: 1.5, t: 0.36, orders: 2 });
  if (!back) return; const len = min(room + 0.6, 4.2), jag = broken(-0.5, 0.6, seed + 9, 1.1), d0 = (u) => 3.7 - s * u; // how far along from the pier
  wall(S, e, { from: first ? -3.7 : 3.7 - len, to: first ? len - 3.7 : 3.7, y: y - 0.02, v: deep, top: (u) => { const k = max(0, d0(u) / len); return y - 1.5 + (LOW + 2.2) * (1 - k) ** 1.15 + jag(u); }, d: 1.05, w: 1.15, h: 0.62, tone: 0.42 }); for (const [Y, k] of [[-1.3, 1], [-2.9, 0.8], [-5, 0.5]]) { const l = len * k + 0.6, [x, z] = at(l / 2 - 0.6, deep); masonry(q, x, y + Y, z, l, Y < -4 ? 2.1 : Y < -2 ? 1.6 : 1.28, 1.2, e.yaw, 0.36, { row: 0.72, long: 1.2 }); }
  for (let r = 0; r < 4; r++) { const l = len * [0.9, 0.6, 0.8, 0.5][r], [x, z] = at(l / 2, 0.2 + r * 1.55); if (c.lay.shapeOf(...at(l, 0.2 + r * 1.55))) continue; S.block(x, y - 0.3, z, l, 0.52, 1.5, e.yaw, 0.46, { b: 0.06 }); S.block(...at(l / 2 - 0.3, 0.2 + r * 1.55).toSpliced(1, 0, y - 1.1), l * 0.8, 1.1, 1.5, e.yaw, 0.38, { b: 0.1 }); }
  for (let i = 0; i < 7; i++) { const [x, z] = at(0.4 + S.R(0, len * 0.4), S.R(1.2, deep - 1)), k = S.R(0.35, 0.95); if (c.lay.shapeOf(x, z)) continue; S.block(x, y - 0.04 + k * 0.28, z, k * 1.2, k * 0.62, k * 0.8, S.R(TAU), 0.52 * S.R(0.85, 1.15), { b: 0.07, roll: S.R(-0.1, 0.1) }); }
}
// The arcade behind the last fire, with candles in racks before it
export function lastArcade(q, x, z, y, X) {
  const { S, c } = q, L = X.at(-1) - X[0]; for (let i = 0; i < 9; i++) for (let j = 0; j < 20; j++) S.block(x + ((j + 0.5 + (i % 2) * 0.25) / 20 - 0.5) * 27, y - 0.26, z + 0.8 + i * 0.96, 1.34, 0.5, 0.945, 0, 0.54 * S.R(0.86, 1.14), { b: 0.03 }); masonry(q, x, y - 3.2, z + 4.6, 27, 2.7, 7.4, 0, 0.36, { row: 0.9, long: 1.9 });
  for (const [i, u] of X.entries()) { masonry(q, x + u, y - 8, z, 1.9, 8, 1.9, 0, 0.4, { row: 0.9 }); S.block(x + u, y - 0.14, z, 3.1, 0.32, 3.1, 0, 0.6, { b: 0.05 }); column(q, x + u, z, y, 1.7, 6.2, 0, { n: 8, tone: 0.6, wax: 0.4, mouth: [0, 1] }); if (i === X.length - 1) continue; const e = line(c, { x: x + u, y: z }, { x: x + X[i + 1], y: z }, { x: 0, y: -1 }, y), w = e.L - 1.9; arch(S, e, { y: y + 6.2, w, spring: 0, q: 0.5, orders: 2, t: 0.34, deep: 1.7, back: 0.2, tone: 0.62, piece: 0.6 }); wall(S, e, { y: y + 6.2, top: () => y + 10.7, hole: within(w, y + 6.2, 0.5, 0.62), d: 1.2, w: 1.1, h: 0.52, tone: 0.48 }); if (i !== 2) { const [f, g] = [x + (u + X[i + 1]) / 2, z - 2.1]; cluster(q, f, y, g, { r: 0.6, n: 9, k: 1.2, light: 1.4 }); } }
  const e = line(c, { x: x + X[0] - 0.9, y: z }, { x: x + X.at(-1) + 0.9, y: z }, { x: 0, y: -1 }, y); for (const [v, Y, h, d, t] of [[-0.1, 10.7, 0.4, 2.1, 0.6], [-0.2, 11.1, 0.28, 2.5, 0.74], [1.7, 11.0, 0.38, 1.6, 0.52]]) S.along(e, v, y + Y, h, d, { tone: t, piece: 1.5 }); masonry(q, x, y - 6, z - 3, L + 2, 17.3, 1, 0, 0.36, { row: 0.76, long: 1.45 }); S.along(e, 1.4, y - 0.46, 0.48, 3.2, { tone: 0.46, piece: 1.5 });
  // in each bay a blind window of two lights, with a red glow low down behind its bars
  for (let i = 0; i < X.length - 1; i++) { const u = (X[i] + X[i + 1]) / 2, N = { u: u * e.t[0], y: y + 1.3, w: 3.1, spring: 2.9, q: 0.86, orders: 2, t: 0.26, deep: 0.5, back: 0.14, v: 2.3, tone: 0.66 }, [a, b] = e.at(N.u, 2.47); arch(S, e, N); jambs(S, e, N); tracery(S, e, { ...N, v: 2.34, bar: 0.19, gone: 0, tone: 0.72 }); S.block(a, y + 3.5, b, 3.1, 4.4, 0.07, e.yaw, 0.12, { b: 0 }); S.along({ ...e, at: (m, v) => e.at(N.u + m, v) }, 2.1, y + 1.06, 0.24, 0.8, { L: 3.9, tone: 0.7, piece: 1 }); shelfOf(q, (m, v) => e.at(N.u + m, 2.0 - v), y + 1.3, [0, 1], 2.9, { each: 0.8, k: 1.1, drop: 1, light: i % 2 ? 0.7 : 1.2 }); }
  parapet(q, { ...e, y: y + 11.38, at: (u, v = 0) => e.at(u, v - 0.7) }, { v: 0, y: y + 11.38, wax: 0.9, gone: 0.06, tone: 0.62 }); shelfOf(q, (u, v) => e.at(u, -1.4 - v), y + 11.38, [0, 1], L - 1, { v: 0, each: 2.7, k: 1.25, drop: 3, light: 1.2, wax: 0.95 });
}

/* ---------- saints, hands ---------- */
export function colossus(q, x, z, y, yaw, s) {
  const { S, c } = q, n = [sin(yaw), cos(yaw)], w = 5 * s, d = 3.4 * s, top = 2.6 * s; masonry(q, x, y - 9, z, w * 1.04, 9 + top * 0.12, d * 1.04, yaw, 0.4, { row: 0.95, long: 1.7 }); masonry(q, x, y + top * 0.12, z, w * 0.92, top * 0.78, d * 0.92, yaw, 0.52, { row: 0.7, long: 1.3 }); masonry(q, x, y + top * 0.9, z, w * 1.06, top * 0.1 + 0.5, d * 1.08, yaw, 0.68, { row: 1, long: 1.5 });
  const e = c.edge([x - cos(yaw) * w * 0.42 + n[0] * d * 0.46, z + sin(yaw) * w * 0.42 + n[1] * d * 0.46], [x + cos(yaw) * w * 0.42 + n[0] * d * 0.46, z - sin(yaw) * w * 0.42 + n[1] * d * 0.46], n, { y }); S.along(e, 0.06, y + top * 0.2, 0.24, 0.3, { tone: 0.66, piece: 1.2 });
  const t = y + top + 0.5; saint(S, x, t - 0.08, z, yaw, { k: 2.62 * s, pose: round(x + z) % 2 ? 'pray' : 'bowl', fine: 0.8, tone: 0.64 }); shelfOf(q, (u, v) => [x + cos(yaw) * u + n[0] * (d * 0.54 + v), z - sin(yaw) * u + n[1] * (d * 0.54 + v)], t, n, w * 0.94, { v: -0.2, each: 0.95, k: 1.5, drop: top * 0.8, light: 1.8, wax: 1 }); c.w.lamps.push([x + n[0] * d * 0.8, t + 1.6, z + n[1] * d * 0.8, 2.4, y, 0xffb060, 12]);
}
// Two hands of brass, twice as large as a man's whole height would need, round one small flame
export function hands(q, x, z, y) {
  const { S, M, c } = q, b = (Y, w, h, t) => S.block(x, y + Y + h / 2, z, w, h, w, 0, t, { b: 0.045 }); M.child([x, y, z], 0).box([0, 0.12, 0], [2, 0.24, 2], brass, 0, 0.04); b(0.24, 1.82, 0.2, 0.62); b(0.44, 1.5, 0.92, 0.6); b(1.36, 1.7, 0.14, 0.7); b(1.5, 1.94, 0.2, 0.74); for (let i = 0; i < 4; i++) { const a = i * H, p = [x + sin(a) * 0.755, z + cos(a) * 0.755]; S.block(p[0], y + 0.9, p[1], 1.14, 0.66, 0.05, a, 0.42, { b: 0.02 }); const F = M.child([p[0], y + 0.9, p[1]], a); for (const s of SIDES) { F.ring([s * 0.24, 0, 0.03], 0.15, 0.03, old, 0, 16, 5); F.ring([s * 0.42, 0.14, 0.03], 0.07, 0.022, old, 0, 12, 5); F.beam([0, -0.26, 0.03], [s * 0.2, 0.1, 0.03], 0.05, 0.04, old, 0.01); } F.lathe([0, 0.02, 0.03], [[0, 0], [0.09, 0.02], [0, 0.07]], brass, 8, [H, 0, 0]); }
  const F = M.child([x, y + 1.7, z], 0), ball = (p, r, k) => F.put(new T.SphereGeometry(1, 16, 12).scale(...r), p, k ?? brass), limb = (P, r) => { P.forEach((p, i) => { const R = r * (1 - i * 0.12); ball(p, [R, R, R]); if (i) F.rod(P[i - 1], p, r * (1 - (i - 1) * 0.12), brass, 12, R); }); };
  for (const s of SIDES) {
    F.lathe([s * 0.42, 0, 0], [[0, 0], [0.4, 0], [0.42, 0.06], [0.36, 0.12], [0.3, 0.2], [0.27, 0.42], [0.3, 0.6], [0, 0.6]], brass, 20); F.put(new T.SphereGeometry(1, 20, 14).scale(0.24, 0.52, 0.5), [s * 0.66, 0.94, 0], brass, [0, 0, -s * 0.24]); ball([s * 0.5, 0.62, 0], [0.3, 0.26, 0.34]);
    for (let i = 0; i < 4; i++) { const v = (i - 1.5) * 0.25, l = [0.86, 1, 0.98, 0.8][i]; limb([[s * 0.78, 1.26, v], [s * 0.87, 1.26 + 0.42 * l, v * 0.95], [s * 0.76, 1.26 + 0.78 * l, v * 0.88], [s * 0.54, 1.26 + 1.05 * l, v * 0.8]], 0.125); }
    limb([[s * 0.56, 0.78, 0.4], [s * 0.6, 1.12, 0.62], [s * 0.42, 1.42, 0.62]], 0.13);
  }
  F.lathe([0, 0.62, 0], [[0, 0], [0.12, 0.02], [0.34, 0.16], [0.46, 0.36], [0.42, 0.37], [0.3, 0.24], [0, 0.22]], old, 22); taper(q, x, y + 2.54, z, 0.14, 0.3, { halo: true, size: 1.6 }); c.w.halos.push([x, y + 3, z, 4.6, 0xffb850]); glow(q, x, y + 3, z + 0.9, 3, 9);
}

/* ---------- windows ---------- */
// One bay of a wall with a tall window, seen from inside: a shaft on either side that carries the ribs, a sill with old wax on it
export function windowBay(q, p, w, y, h, n, windows) {
  const { S, c } = q, t = [-n.y, n.x], P = (u) => ({ x: p.x + t[0] * u, y: p.y + t[1] * u }), e = line(c, P(-w / 2), P(w / 2), n, y), W = w * 0.52, o = { y: y + 2.7, w: W, spring: h * 0.42, q: 0.9, orders: 3, t: 0.3, deep: 1.5, back: 0.2, tone: 0.58, piece: 0.8 }, up = o.spring + rise(W, 0.9); windows(S, e, o);
  masonry(q, p.x, y - 8, p.y, w + 0.02, 8, 1.7, e.yaw, 0.38, { row: 0.95, long: 1.6 }); wall(S, e, { y: y - 0.02, top: (u) => y + min(h * 0.9, 2.7 + up + 2.4) + 0.9 * sin(u * 1.7 + p.x) + 0.5 * sin(u * 4.1 + p.y), hole: (u, Y) => Y > y + 2.66 && within(W, o.spring, 0.9, 0.7)(u, Y - y - 2.7), d: 1.3, w: 1.35, h: 0.66, tone: 0.46, rough: 0.7 }); S.along(e, -0.75, y + 2.5, 0.24, 0.62, { L: W + 1.6, tone: 0.66, piece: 1.2 }); S.along(e, -0.72, y, 0.5, 0.4, { tone: 0.55, piece: 1.6 });
  shelfOf(q, (u, v) => e.at(u, -0.8 - v), y + 2.74, [-e.n[0], -e.n[1]], W, { v: 0, each: 1.5, k: 1.2, drop: 1.7, light: 0.7, wax: 0.8 });
}
export const crane = (q, a, b, y) => { const F = q.M.child([0, y, 0], 0), P = (t, Y) => [a.x + (b.x - a.x) * t, Y, a.y + (b.y - a.y) * t]; F.beam(P(0, 0), P(0, 10.2), 0.55, 0.55, oak, 0.04); F.beam(P(-0.12, 9.5), P(1.12, 9.5), 0.42, 0.5, oak, 0.04); F.beam(P(0, 6.4), P(0.66, 9.4), 0.34, 0.34, oak, 0.03); for (const Y of [0.3, 6.3, 9.0]) F.lathe([a.x, Y, a.y], [[0.42, 0], [0.42, 0.16], [0, 0.16]], iron, 8); F.lathe([a.x, 0, a.y], [[0, 0], [0.72, 0], [0.66, 0.16], [0.42, 0.3], [0, 0.3]], iron, 8); };

/* ---------- what lies about ---------- */
// a crate without its lid, full of the ends of candles
const full = (q, F, u, v, w, h, d, yaw) => { const G = F.child([u, 0, v], yaw), R = q.X.R, n = max(2, round(h / 0.2)); for (let i = 0; i < n; i++) for (const s of SIDES) { const Y = ((i + 0.5) / n) * h; G.box([0, Y, (s * d) / 2], [w, h / n - 0.02, 0.06], i % 2 ? pine : oak, 0, 0.012); G.box([(s * w) / 2, Y, 0], [0.06, h / n - 0.02, d], i % 2 ? oak : pine, 0, 0.012); } for (const a of SIDES) for (const s of SIDES) G.box([a * (w / 2 - 0.07), h / 2, s * (d / 2 + 0.04)], [0.13, h, 0.05], oak, 0, 0.012); for (const s of SIDES) G.beam([-w / 2 + 0.14, 0.1, s * (d / 2 + 0.045)], [w / 2 - 0.14, h - 0.1, s * (d / 2 + 0.045)], 0.1, 0.04, oak, 0.01); G.box([0, h * 0.4, 0], [w - 0.08, h * 0.76, d - 0.08], soot, 0, 0); const [x, y, z] = G.world([0, h * 0.78, 0]); mound(q, x, y - 0.02, z, w * 0.86, d * 0.86, 0.12, { yaw: (F.yaw ?? 0) + yaw, heat: 0.07 }); for (let i = 0; i < 13; i++) taper(q, ...G.world([R(-0.4, 0.4) * w, h * 0.78, R(-0.38, 0.38) * d]), R(0.05, 0.09), R(0.16, 0.46), { lit: i === 0 && R() < 0.3 }); };
function birdcage(q, F, u, v, r, h) { const G = F.child([u, 0, v], u), n = 12; G.lathe([0, 0, 0], [[0, 0], [r * 1.06, 0], [r * 1.06, 0.1], [0, 0.12]], old, 18); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, p = (R, Y) => [sin(a) * R, Y, cos(a) * R]; G.rod(p(r, 0.1), p(r, h * 0.66), 0.02, old, 5); let was = p(r, h * 0.66); for (let j = 1; j <= 4; j++) { const t = (j / 4) * H, b = p(r * cos(t), h * 0.66 + h * 0.24 * sin(t)); G.rod(was, b, 0.02, old, 5); was = b; } } for (const Y of [0.36, 0.66]) G.ring([0, h * Y, 0], r, 0.026, old, [H, 0, 0], 22, 5); G.lathe([0, h * 0.88, 0], [[0, 0], [0.1, 0.02], [0.04, 0.08], [0, 0.1]], old, 8); G.ring([0, h * 0.98, 0], 0.08, 0.02, iron, 0, 12, 5); }
export const SETS = {
  stubs(q, F, at, y) { full(q, F, -0.85, -0.15, 1.5, 1.0, 1.15, 0.08); full(q, F, 0.8, -0.1, 1.4, 1.0, 1.1, -0.12); const G = F.child([0, 0.98, -0.2], 0.16); G.yaw = (F.yaw ?? 0) + 0.16; full(q, G, 0, 0, 1.35, 0.85, 1.0, 0); const [x, , z] = F.world([0.2, 0, 0.85]); cluster(q, x, y, z, { r: 0.4, n: 9, k: 0.9, lit: 0.7, light: 1.1, spill: 0.9 }); },
  crates(q, F) { crate(F.child([-0.7, 0.55, -0.15], 0.06), 1.25, 1.1, 1.1); crate(F.child([0.72, 0.5, -0.2], -0.1), 1.15, 1, 1.05); const G = F.child([0, 1.08, -0.15], 0.2); full(q, G, 0, 0, 1.15, 0.8, 0.9, 0); birdcage(q, F, 1.5, 0.45, 0.28, 0.95); },
  cage(q, F, at, y) { birdcage(q, F, -0.5, -0.1, 0.52, 1.8); birdcage(q, F, 0.55, 0.05, 0.38, 1.3); const [x, , z] = F.world([0.1, 0, 0.7]); cluster(q, x, y, z, { r: 0.24, n: 4, k: 0.5, lit: 0.3, light: 0 }); },
  chains(q, F, at, y) { const W = (u, v, Y = 0.07) => { const p = F.world([u, 0, v]); return [p[0], y + Y, p[2]]; }, pts = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return W(-1.2 + 2.3 * t + 0.35 * sin(t * 9), 0.55 * sin(t * 7 + 1) * (1 - t * 0.4), 0.07); }); for (let i = 1; i < pts.length; i++) chain(q, pts[i - 1], pts[i], 0.15); for (let l = 0; l < 3; l++) F.ring([-0.7, 0.09 + l * 0.12, -0.35], 0.5 - l * 0.08, 0.075, iron, [H + 0.05 * l, 0, 0], 20, 6); F.put(new T.SphereGeometry(0.3, 16, 12), [0.95, 0.3, -0.35], iron); F.ring([0.95, 0.62, -0.35], 0.09, 0.03, iron, 0, 12, 5); },
  coldlamp(q, F) { F.lathe([0, 0, 0], [[0, 0], [0.24, 0], [0.24, 0.05], [0.1, 0.14], [0.06, 0.4], [0.055, 1.5], [0.1, 1.56], [0.1, 1.64], [0.05, 1.7], [0.05, 2.3], [0.13, 2.4], [0.26, 2.52], [0, 2.54]], iron, 10); for (let i = 0; i < 4; i++) { const a = i * H + 0.4, P = (r, Y) => [sin(a) * r, Y, cos(a) * r]; F.rod(P(0.08, 0.62), P(0.34, 0.34), 0.03, iron, 6); F.rod(P(0.34, 0.34), P(0.58, 0.04), 0.03, iron, 6); F.ring(P(0.24, 0.6), 0.1, 0.018, iron, [0, a + H, 0], 12, 5); F.rod(P(0.06, 2.1), P(0.32, 2.5), 0.02, iron, 5); } lamp(F, [0, 2.52, 0], 1.35, 0.4); if (q.X.R() < 0.6) { const G = F.child([0.9, 0.18, 0.35], [0, 0.6, 1.35]); lamp(G, [0, 0, 0], 0.8, 0); } },
};

