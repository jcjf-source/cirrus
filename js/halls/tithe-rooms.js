// The way to The Tithe Door: the landing, the broken porch, the wall of names, the fallen nave, the long wait and the ledges round it.
// Everything stands on the edges of the plan's floor, or past them. What stands on the floor itself is on the plan too.
import { spill } from './spill.js';
import { lampFloor } from './roundel.js';
import { CASTER, T, TAU, cyl } from '../gfx.js';
import { paint, stone } from '../terrace_parts.js';
import { lit } from './floor.js';
import { H, SIDES } from './mason.js';
import { FRONT, boulder, opens, own, turned } from './stone.js';
import { bank, links } from './wax.js';
import { arch, broken, jambs, pier, rib, rise, tracery, wall, within } from './gothic.js';
import { mist, wisp } from './air.js';
import { age, border, hole, runner } from './ground.js';
import { bell, column, islet, lying, queue, seat, statue, vaulted } from './ruins.js';
import { prop } from '../realmprops.js';
import { chestMesh } from '../scenery.js';
import { cast, frame, rings, shades, uplight, warmths, wheel } from './trodden.js';
import { brass, cluster, moved, parapet, poured, waxed } from './tithe-court.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round, sqrt } = Math;
const NIGHT = [0.5, 0.54, 0.61], ASHLAR = 0.64, GOLD = [0.55, 0.38, 0.17];
const zone = (c, id) => c.lay.items.get(id);

// a model, at a height in the world
export const put = (c, kind, x, z, yaw, k, y) => c.put(kind, x, z, yaw, k, y - c.base);

/* ---------- what several rooms share ---------- */
// The edge of a floor that has broken off: loose flags, and nothing to hold on to
export function crumble(c, S, e, { tone = 0.52, much = 1 } = {}) {
  const R = S.R, y = e.y; for (let u = -e.L / 2; u < e.L / 2; ) {
    const w = R(0.7, 1.9), out = R(-0.15, 0.75) * much, [x, z] = e.at(u + w / 2, out / 2 - 0.35); S.block(x, y - 0.2 + R(-0.05, 0.02), z, w - 0.03, 0.36, 0.9 + out, e.yaw + R(-0.05, 0.05), tone * R(0.85, 1.15), { roll: R(-0.03, 0.03), pitch: R(-0.05, 0.02), b: 0.06, jit: 0.15 });
    if (R() < 0.8) { const [p, q] = e.at(u + w / 2, R(-0.3, 0.2)); S.block(p, y - 0.75, q, w * R(0.7, 1.2), R(0.6, 0.9), R(0.8, 1.6), e.yaw + R(-0.2, 0.2), tone * 0.7, { b: 0.08, jit: 0.2 }); } if (R() < 0.6) { const [p, q] = e.at(u + w / 2, R(-0.6, -0.1)); S.block(p, y - 1.6, q, w, R(0.8, 1.2), 1.4, e.yaw + R(-0.3, 0.3), tone * 0.5, { b: 0.1, jit: 0.2 }); }
    u += w;
  }
}
// what has come down: big stones at the bottom, small ones round them. Highest in the middle
export function rubble(S, x, z, w, d, h, y, { yaw = 0, n = round(w * d * 0.9), tone = 0.55, chips = true } = {}) {
  const R = S.R, at = (a, b) => [x + cos(yaw) * a + sin(yaw) * b, z - sin(yaw) * a + cos(yaw) * b]; if (h >= 0.4) S.solid(x, z, w * 0.5, d * 0.5, yaw, { y, h: 1 });
  for (let i = 0; i < n; i++) { const a = R(-0.5, 0.5), b = R(-0.5, 0.5), up = h * max(0, 1 - (2 * abs(a)) ** 1.7) * max(0.12, 1 - (2 * abs(b)) ** 1.5), k = R(0.45, 1.15) * (0.6 + 0.4 * min(1, h / 3)); { const [p, l] = at(a * w, b * d); if (S.floor(x, z) && !S.floor(p, l)) continue; } for (let q = R(0.04, 0.2), tall; q < up + 0.3; q += tall * 0.5 + k * 0.3) { tall = k * R(0.6, 0.95); const [p, l] = at(a * w * (1 - 0.3 * q / (h + 0.1)), b * d * (1 - 0.3 * q / (h + 0.1))); S.block(p, y + q, l, k * R(0.9, 1.9), tall, k * R(0.8, 1.3), R(TAU), tone * R(0.8, 1.15), { roll: R(-0.35, 0.35), pitch: R(-0.3, 0.3), b: 0.07, jit: 0.15 }); } }
  if (chips) for (let i = 0; i < n * 1.2; i++) { const a = R(TAU), q = R(0.42, 0.72), [p, l] = at(sin(a) * w * q, cos(a) * d * q), k = R(0.1, 0.34); if (S.floor(x, z) && !S.floor(p, l)) continue; S.block(p, y + k * 0.35, l, k * 1.4, k * 0.8, k, R(TAU), tone, { roll: R(-0.3, 0.3), b: 0.05 }); }
}
// a small lantern of gilded iron on a chain. top: where the chain is fixed
export function lantern(c, S, X, x, y, z, top, k = 1) {
  S.add(turned([[0, 1.5], [0.05, 1.42], [0.04, 1.3], [0.12, 1.22], [0.34, 0.98], [0.4, 0.92], [0.38, 0.88]].map(([a, b]) => [a * k, b * k]), 6), [x, y, z], { tone: GOLD }); S.add(turned([[0.38, 0.06], [0.4, 0], [0.24, -0.08], [0.08, -0.2], [0.1, -0.3], [0, -0.42]].map(([a, b]) => [a * k, b * k]), 6), [x, y, z], { tone: GOLD });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; S.block(x + sin(a) * 0.35 * k, y + 0.48 * k, z + cos(a) * 0.35 * k, 0.045 * k, 0.9 * k, 0.045 * k, a, GOLD, { b: 0.01 }); }
  S.add(cyl(0.3 * k, 0.3 * k, 0.84 * k, 6), [x, y + 0.47 * k, z], { tone: [1.5, 0.78, 0.26], glow: true, jit: 0 }); c.w.halos.push([x, y + 0.5 * k, z, 1.9 * k, 0xffb765]); (c.w.wicks ??= []).push([x, y + 0.4 * k, z, 0.3 * k]);
  links(S, [x, y + 1.45 * k, z], [x, top, z], 0, 0.16 * k, [0.36, 0.26, 0.15]);
}
// Two storeys of an arcade along part of an edge, from u0 to u1: piers, an arch below, a string course, and a window above it, whole or not
export function storeys(c, S, X, e, { bay = 6.6, y = e.y, v = 1.4, h1 = 8.6, h2 = 8, r = 0.85, deep = 1.5, tone = ASHLAR, from = -e.L / 2, to = e.L / 2, top, upper = () => 'window', seed = 1, wax = 0.7, rails = true, foot: based = true, statues, burn = true } = {}) {
  if (based) c.sole(S, e, v + r * 1.7, { y, down: 3.4, more: r * 1.8 }); const n = max(1, round((to - from) / bay)), w = (to - from) / n, open = w - 2 * r - 0.7, spring = h1 - rise(open, 0.8) - 1.1, U = (i) => from + i * w, peak = top ?? (() => y + h1 + h2), f = { ...e, y };
  for (let i = 0; i <= n; i++) { const [x, z] = e.at(U(i), v), t = peak(U(i)) - y; pier(S, x, z, { y, h: min(h1, max(2.5, t)), r, yaw: e.yaw, tone: tone * 1.12, capital: t > h1, snapped: t <= h1 }); if (t > h1 + 1.5) { const k = min(t - h1, h2 * 0.62); S.add(cyl(r * 0.5, r * 0.5, k, 10), ((p) => [p[0], y + h1 + k / 2, p[1]])(e.at(U(i), v - deep * 0.42)), { tone: tone * 1.15 }); } c.blocks(x, z, 1.2, y + t); if (!based) c.solid(x, z, r * 0.95, r * 0.95, 0, { y, h: 4 }); }
  for (let i = 0; i < n; i++) {
    const u = U(i) + w / 2, kind = upper(i, n), o = { u, y, w: open, spring, q: 0.8, v, deep }, big = open * 0.82, foot = h1 + 1.2, s2 = foot + h2 * 0.34, low = within(open, spring, 0.8, 0.55), high = within(big, s2, 0.86, 0.5);
    const full = peak(u) - y, lit_ = kind !== 'blank' && full > s2 + rise(big, 0.86) + 0.9; if (full > h1 - 1) { arch(S, f, { ...o, orders: 3, t: 0.34, tone: tone * 1.1 }); jambs(S, f, { ...o, orders: 3, t: 0.2, tone: tone * 1.05 }); }
    if (full > h1 - 1) wall(S, f, { from: U(i), to: U(i + 1), y, v, d: deep * 0.8, top: peak, tone, hole: (a, b) => low(a - u, b - y) || (kind !== 'blank' && b > y + foot && (high(a - u, b - y) || (!lit_ && abs(a - u) < big / 2 + 0.5))) });
    if (full > h1 + 0.8) for (const [q, h, d] of [[0.55, 0.3, 0.5], [0.85, 0.2, 0.28]]) S.along({ ...e, miter: undefined, at: (a, b) => e.at(a + u, b) }, v, y + h1 + q - 0.4, h, deep + d, { L: w, tone: tone * 1.2, piece: 1.6 });
    if (kind !== 'blank' && full > foot + 1) { S.along({ ...e, miter: undefined, at: (a, b) => e.at(a + u, b) }, v, y + foot - 0.5, 0.56, deep * 0.98, { L: big + 1.2, tone: tone * 1.1, piece: 1.6 }); jambs(S, f, { ...o, y: y + foot, w: big, spring: min(s2 - foot, full - foot - 0.4), orders: 2, t: 0.24, back: 0.18, deep: deep * 0.95, tone: tone * 1.05 }); }
    if (lit_) { arch(S, f, { ...o, w: big, spring: s2, q: 0.86, orders: 2, t: 0.24, back: 0.18, deep: deep * 0.95, tone: tone * 1.1, hood: false }); if (kind === 'window') tracery(S, f, { u, y, w: big, spring: s2, foot, v, bar: 0.17, tone: tone * 1.25, gone: (i * 3 + seed) % 4 === 0 ? 0.4 : (i + seed) % 3 === 0 ? 0.2 : 0 }); }
    if (typeof rails === 'function' ? rails(e.at(u)[1]) : rails) { const g = c.part({ ...f }, u - open / 2, u + open / 2); S.rail({ ...g, y }, { y, h: 1.25, v, tone: tone * 1.1 }); }
    if (statues?.(i)) { const [x, z] = e.at(u, v + 0.2); statue(c, S, 'hallSoulSaint', x, z, y, e.yaw, { k: 1.1, wide: 1.4, tone }); }
    if (full > h1 + 1.4 && min(peak(U(i) + 1), peak(U(i + 1) - 1)) - y > h1 + 1 && X.R() < wax) shelf(c, X, e, u, v - deep * 0.62, y + h1 + 0.65, w * 0.7, { burn });
  }
}
// candles on a ledge, with wax hanging from it: round u, v out from the edge
export function shelf(c, X, e, u, v, y, W, { n = 3 + X.R(4), size = 1, drip = 1, burn = true } = {}) {
  const R = X.R; for (let i = 0; i < n; i++) { const [x, z] = e.at(u + R(-0.4, 0.4) * W, v + R(-0.02, 0.18)), r = R(0.07, 0.13) * size; X.candle(x, y, z, r, r * R(2.6, 7), { flow: R() < 0.5, burn }); }
  const k = min(W, R(1.2, 2.2)), [x, z] = e.at(u + R(-0.2, 0.2) * W, v - 0.02); if (drip) X.run(x, y + 0.01, z, [-e.n[0], -e.n[1]], k, Array.from({ length: 7 }, (_, i) => [((i - 3) / 7) * k, (R() < 0.3 ? R(1.1, 2.0) : R(0.3, 0.9)) * drip, R(0.05, 0.09)]), { h: burn ? 0.16 : 0.07, deep: 0.4, out: 0.09, skin: 0.06, wide: 0.1, join: 0.62, cap: 1.1 });
}
export const plain = (c, S, X, e, more) => parapet(c, S, X, e, { tone: NIGHT, down: 3.4, wax: null, ...more });
export const scatter = (c, X, L, y, more) => { for (const [x, z, n = 4, k = 1] of L) cluster(c, X, x, z, y, { n, size: k, ...more }); };
export const graves = (c, y, L) => { for (const [x, z, yaw = 0, n] of L) c.mark('ledger', x, z, 2.1, { yaw: yaw + c.R(-0.03, 0.03), y, ...(n !== undefined && { n }) }); };
const north = (e) => e.n[1] < -0.85, south = (e) => e.n[1] > 0.85, west = (e) => e.n[0] < -0.85, east = (e) => e.n[0] > 0.85;

/* ---------- the landing ---------- */
export function landing(c, p) {
  const { S, X } = c.area('landing'), R = S.R;
  for (const e of c.edges(p.id)) {
    border(S, e, { y: 0, tone: 0.5 }); if (!east(e)) { plain(c, S, X, e); continue; }
    for (const [a, b] of [[-e.L / 2, -2.6], [2.6, e.L / 2]]) plain(c, S, X, c.part(e, a, b)); // the ship lies here
    const g = c.part(e, -2.6, 2.6); c.sole(S, g, 0.9, { y: 0, down: 5, tone: 0.42 }); // a plank to it, and what it is made fast to
    const [x, z] = g.at(0, 1.9); S.part('plank', () => { for (let i = -1; i <= 1; i++) S.block(x, 0.12 + 0.02 * i, z + i * 0.46, 4.2, 0.1, 0.43, 0, [0.34, 0.25, 0.17], { roll: 0.03 + 0.008 * i, b: 0.02 }); for (const q of [-1.6, 0.4]) S.block(x + q, 0.2, z, 0.16, 0.08, 1.5, 0, [0.26, 0.19, 0.13]); });
    for (const s of SIDES) { const [q, l] = g.at(s * 1.75, -0.7); S.part('post', () => S.add(turned([[0.42, 0], [0.42, 0.12], [0.28, 0.2], [0.24, 0.75], [0.4, 0.9], [0.4, 1.02], [0.2, 1.12], [0, 1.14]], 12), [q, 0, l], { tone: [0.27, 0.25, 0.25] })); S.solid(q, l, 0.4, 0.4, 0, { y: 0, h: 1.1 }); for (const h of [0.3, 0.42, 0.55]) S.add(new T.TorusGeometry(0.34, 0.07, 6, 16).rotateX(H), [q, h, l], { tone: [0.42, 0.33, 0.22] }); }
  }
  // a worn disc of brass under his feet, and the line that starts there
  for (const [r, h, t] of [[1.5, 0.02, [0.5, 0.39, 0.2]], [1.38, 0.028, [0.22, 0.18, 0.13]], [1.0, 0.036, [0.62, 0.48, 0.24]], [0.9, 0.044, [0.26, 0.21, 0.14]], [0.36, 0.052, [0.7, 0.55, 0.28]]]) S.add(cyl(r, r, h, 44), [0, h / 2, 6], { tone: t, jit: 0, size: 1.5 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; S.block(sin(a) * 0.68, 0.03, 6 + cos(a) * 0.68, 0.06, 0.04, 0.36, a, [0.7, 0.54, 0.27], { b: 0.005 }); }
  brass(S, [0, 4.5], [0, -14.6], 0, 0.6); runner(S, [0, 14.6], [0, -14.8], 5.4, 0, { tone: 0.5 });
  // hundreds of candles that nobody has lit: one long rack after another down the whole west side, in two rows
  for (const [k, x] of [[0, -12.7], [1, -10.6]]) for (let i = 0; i < 4 - k; i++) put(c, 'hallTitheRackUnlit', x, -4.7 + i * 3.14 + k * 1.57, H, 1, 0); c.solid(-12.4, 0, 2.9, 6.6, 0, { y: 0, h: 2 }); for (const s of SIDES) for (const q of [-1.6, 1.6]) put(c, 'hallTitheRackUnlit', -9.2 + q * 0.707, s * (9.3 + q * 0.707), s > 0 ? PI * 0.75 : PI / 4, 1, 0);
  for (const [k, x, z, a] of [['hallTub', 9.6, -8.4, 0.4], ['hallBarrel', 11.2, -6.4, 0.3], ['hallBarrel', 12.4, -5.4, 1.2], ['hallBarrel', 7.4, -10.4, 2], ['hallMould', 10.8, 6.6, -1.9], ['hallDip', 7.2, 11.2, 2.6]]) put(c, k, x, z, a, 1, 0);
  // bundles of candles, tied up and never opened
  for (const [x, z, a] of [[11.4, 3.9, 0.2], [12.3, 4.9, 1.1], [11.2, 5.1, 0.7], [-7.4, 11.6, 0.5], [-6.2, 12.3, 1.4], [4.8, 12.6, 0.1]]) for (let i = 0; i < 9; i++) { const u = (i % 3) * 0.2 - 0.2, h = 0.1 + ((i / 3) | 0) * 0.17; S.add(cyl(0.095, 0.095, 1.05, 7).rotateX(H), [x + cos(a) * u, h, z - sin(a) * u], { r: [0, a, 0], tone: [0.62, 0.55, 0.42], jit: 0.06 }); }
  // what is left of the gate to the bridge
  for (const s of SIDES) { S.block(s * 6.9, -3.6, -16.3, 3.2, 7.1, 3.2, 0, 0.36, { b: 0.1 }); pier(S, s * 6.9, -16.3, { y: -0.05, h: s < 0 ? 6.6 : 4.4, r: 0.85, tone: NIGHT.map((v) => v * 1.15), snapped: true, capital: false }); put(c, 'hallLantern', s * 6.3, -12.6, 0, 1, 0); }
 rubble(S, 9.4, 9.6, 3.2, 2.2, 0.9, 0, { n: 8, tone: 0.5 }); rubble(S, -4.4, -13, 2, 1.2, 0.5, 0, { n: 4, tone: 0.5 }); lying(c, S, 4.4, 9.8, 2.2, 0, { r: 6, n: 4, tone: 0.5 });
  graves(c, 0, [[-5.6, -5.4], [-5.6, 0.4], [-5.6, 6.2], [5.6, -3.4], [5.6, 2.4]]); hole(c, S, 7.6, 0.6, 1.2, 0, { tone: 0.5 }); age(c, p, { each: 45, keep: [[0, 6, 3]] });
  c.rock(S, 0, 0, 15.5, -4.5, 11, 1.1); void R;
}
export function pilgrims(c, b) {
  const { S } = c.area('landing'); c.paved(b); for (const e of c.sides(b)) { if (e.slope) { c.banister(S, e, { tone: 0.5 }); continue; } S.along(e, 0.1, e.y - 0.3, 0.36, 0.9, { tone: 0.5 }); // a low parapet, half of it gone
    wall(S, e, { y: e.y, v: 0.05, d: 0.55, h: 0.34, w: 0.95, tone: NIGHT, top: ((f) => (u) => e.y + f(u))(broken(0.15, 1.35, e.x + 3, 2.4)) }); }
  arches(c, S, b, 9); const on = (t, f) => [b.A[0] + b.d[0] * t - b.d[1] * f, b.A[1] + b.d[1] * t + b.d[0] * f], y = (x, z) => c.lay.ground(x, z);
  for (const [t, f, r] of [[0.3, 3.4, 1.4], [0.62, -3.3, 1.7]]) { const [x, z] = on(b.s0 + (b.s1 - b.s0) * t, f); if (c.lay.shapeOf(x, z)) { rubble(S, x, z, r * 1.6, r, 0.5, y(x, z), { n: 5, tone: 0.5 }); } }
}
// piers under a long bridge, with an arch between each two of them
export function arches(c, S, b, deep) { const n = max(1, round((b.s1 - b.s0) / 9)), at = Array.from({ length: n + 1 }, (_, i) => b.s0 + ((b.s1 - b.s0) * i) / n), h = (t) => { const P = b.parts.find((q) => t >= q[0] - 0.01 && t <= q[1] + 0.01) ?? b.parts[0]; return P[2] + ((P[3] - P[2]) * (t - P[0])) / (P[1] - P[0]); }; vaulted(c, S, b, { y0: h(b.s0), y1: h(b.s1), piers: at, deep }); }

/* ---------- the broken porch ---------- */
export function porch(c, p) {
  const { S, X } = c.area('porch'), y = p.y, V = X.R;
  for (const e of c.edges(p.id)) { if (north(e)) continue; border(S, e, { y, tone: 0.6 }); plain(c, S, X, e, { tone: FRONT, wax: abs(e.x) > 25 || south(e) ? { every: 7, lip: 0.62 } : { every: 9 } }); }
  // the front and its doors stand on courses of their own, from one end to the other
  { const Q = (x0, x1, z0, z1) => c.deck([[x0, y - 0.006, z0], [x1, y - 0.006, z0], [x1, y - 0.006, z1], [x0, y - 0.006, z1]], 'warm'); Q(-39.6, 38.6, -83.9, -88.9);
    for (const f of [c.edge([-39.6, -88.9], [38.6, -88.9], [0, 1], { y }), c.edge([-39.6, -88.9], [-39.6, -82.6], [1, 0], { y }), c.edge([38.6, -88.9], [38.6, -82.6], [-1, 0], { y }), c.edge([-39.6, -82.6], [-30.4, -82.6], [0, -1], { y }), c.edge([30.4, -82.6], [38.6, -82.6], [0, -1], { y })]) { S.along(f, 0, y - 0.32, 0.3, 0.8, { tone: 0.6 }); S.under(f, { y: y - 0.3, v: 0.1, down: 5.2, tone: 0.44, h: 0.86, w: 1.6 }); c.crag(S, f, y - 1.6, 0.8); } for (const s of [-1, 1]) { const f = [[s * 30.4, -83.9], [s * 38.8, -83.9], [s * 38.8, -82.5], [s * 30.4, -82.5]]; c.deck(f.map(([x, z]) => [x, y - 0.006, z]), 'warm'); } }
  const e = c.edge([-38, -86.2], [37, -86.2], [0, 1], { y }), at = (x) => x - e.x, L = { u: at(-24.4), w: 13, spring: 5.2, q: 0.72 }, M = { u: at(0), w: 9.6, spring: 6.4, q: 0.8 }, Q = { u: at(22.6), w: 11, spring: 5.2, q: 0.76 }, holes = [L, M, Q].map((o) => within(o.w, o.spring, o.q, 0.9));
  const crest = broken(-0.8, 1.6, 4), top = (u) => { const x = u + e.x; if (abs(x) < 5.6) return y + 3; if (abs(x) < 9) return y + 10 + (abs(x) - 5.6) * 1.9 + crest(u); return y + (x < 0 ? 17.4 - max(0, -x - 29) * 0.55 : 15.6 - max(0, x - 26) * 0.7) + crest(u); };
  wall(S, e, { y, top, d: 2.0, tone: 0.5, h: 0.6, w: 1.35, hole: (u, q) => [L, M, Q].some((o, i) => holes[i](u - o.u, q - y)) });
  for (const o of [L, Q]) { arch(S, e, { ...o, y, orders: 4, t: 0.4, deep: 3.0, back: 0.3, tone: 0.6, piece: 0.8 }); jambs(S, e, { ...o, y, orders: 4, t: 0.4, deep: 3.0, back: 0.3, tone: 0.58 }); }
  arch(S, e, { ...M, y, orders: 4, t: 0.4, deep: 3.0, back: 0.3, tone: 0.56, whole: [0.42, 0.25] }); jambs(S, e, { ...M, y, orders: 4, t: 0.4, deep: 3.0, back: 0.3, tone: 0.56 });
  for (const s of SIDES) for (let h = 0; h < 7.2; h += 0.72) S.block(s * 7.7, y + h + 0.36, -86.7, 3.5, 0.71, 0.9, 0, 0.5 * V(0.9, 1.1), { b: 0.04 });
  for (const [a, b] of [[-33, -9.4], [9.4, 26.4]]) { const g = c.part(e, at(a), at(b)); for (const [q, h, d] of [[13.4, 0.34, 2.5], [13.74, 0.2, 2.3]]) S.along(g, 0, y + q, h, d, { tone: 0.62, piece: 1.9 }); }
  // buttresses between the doors. In some a saint is left, in some only the block he stood on, under its wax
  for (const [x, k, who] of [[-34.4, 1.25, 1], [-13.6, 1.35, 0], [-8.4, 1.2, 2], [9.4, 1.2, 3], [13.8, 1.3, 1], [32.4, 1.2, 2]]) {
    c.blocks(x, -85.2, 1.5, y + 12); if (who === 1) { put(c, 'hallSnuffSaint', x, -85.2, 0, k, y); continue; }
    S.block(x, y + 5.6, -85.3, 2.2, 11.2, 1.7, 0, 0.54, { b: 0.08 }); for (const [h, w] of [[11.3, 2.5], [11.6, 2.1]]) S.block(x, y + h, -85.3, w, 0.3, 1.9, 0, 0.64); S.add(turned([[1.5, 0], [0.1, 3], [0, 3.1]], 4), [x, y + 11.7, -85.3], { r: [0, PI / 4, 0], tone: 0.56 });
    statue(c, S, who === 0 ? null : 'hallSoulSaint', x, -83.4, y, 0, { k: 1.15, plinth: 1.5 + who * 0.2, wide: 1.6, tone: 0.56 }); if (who !== 2) { for (let i = 0; i < 6; i++) { const r = V(0.09, 0.16); X.candle(x + V(-0.6, 0.6), y + (who ? 2.1 : 1.6) + 0.0, -83.4 + V(0.1, 0.6), r, r * V(2.4, 6), { on: 'wax' }); } X.run(x, y + (who ? 2.12 : 1.62), -82.52, [0, 1], 1.5, Array.from({ length: 6 }, (_, i) => [(i - 2.5) * 0.24, V(0.3, 1.2), 0.07]), { h: 0.16, deep: 0.6, out: 0.1, skin: 0.07, wide: 0.11, join: 0.62, cap: 1 }); }
  }
  for (const [x, w] of [[-29, 2.4], [18, 2], [24.6, 2]]) { const g = c.part(e, at(x) - w / 2, at(x) + w / 2); shelf(c, X, g, 0, -1.05, y + 13.94, w, {}); }
  // what lies in the middle door, with the brass line going in under it
  const F = zone(c, 'fallen-door'); rubble(S, F.x, F.y - 0.6, F.w - 1, F.h + 0.6, 4.6, y, { n: 74, tone: 0.56 }); c.solid(4.6, -79.2, 5.4, 3.4, 0, { y, h: 2 }); for (const [x, z, k, a] of [[-4.6, -80.4, 1.15, 0.5], [3.4, -80.2, 1.0, -0.4], [6.2, -81.6, 0.9, 1.2]]) put(c, 'hallBlocks', x, z, a, k, y);
  lying(c, S, -7.8, -77.4, 1.2, y, { r: 5, n: 6 }); lying(c, S, 3.2, -76.2, 2.2, y, { r: 4.4, n: 5 }); column(c, S, 12.4, -79.6, 0.9, y, { n: 3, r: 0.7, tone: 0.58 });
  scatter(c, X, [[-7.4, -79.0, 5], [7.8, -78.6, 4], [-28.6, -81.6, 6, 1.1], [-17, -82.4, 6, 1.1], [15.6, -82.4, 4], [28.2, -82, 5], [-28.4, -58.6, 4], [27.8, -61, 4], [-9, -43.6, 4], [9.2, -43.6, 4]], y);
  // the floor: a way up the middle over a rose, and the dead on either side of it
  brass(S, [0, -42.6], [0, -53.4], y, 0.6); brass(S, [0, -66.6], [0, -79], y, 0.6); c.mark('rose', 0, -60, 13, { y, yaw: 0 }); runner(S, [0, -42.4], [0, -53.4], 6, y, { tone: 0.6 }); runner(S, [0, -66.6], [0, -78.6], 6, y, { tone: 0.6 });
  graves(c, y, [[-9.6, -50], [-13, -50], [-9.6, -70], [-13, -70], [-16.4, -70, 0, 2], [9.6, -50], [13, -50, 0, 0], [9.8, -69], [13.2, -69], [16.6, -69, 0, 1], [-20, -56, H], [20.6, -58, H]]);
  hole(c, S, -20.6, -74.6, 1.7, y); hole(c, S, 21.4, -64, 1.5, y); hole(c, S, 8.4, -57.6, 1.1, y);
  // stumps of the vault that went from this front to the south
  for (const [x, z, h] of [[-27.4, -70.4, 4.6], [-21.4, -51.6, 3.2], [27.4, -71, 2.0], [22, -52.6, 1.5]]) { pier(S, x, z, { y, h, r: 0.85, tone: 0.62, snapped: true, capital: false }); rubble(S, x + (x < 0 ? 2 : -2), z + 1.2, 2.2, 1.6, 0.55, y, { n: 5 }); cluster(c, X, x + (x < 0 ? 1.5 : -1.5), z - 1, y, { n: 4 }); } column(c, S, -24.6, -52.8, 2.2, y, { n: 4, r: 0.72 });
  // where the collectors sit
  for (const [k, x, z, a] of [['hallTable', 17.4, -74.2, -0.5], ['hallTable', -15.9, -52.9, H + 0.12], ['hallAltar', 25.6, -76.4, -0.9], ['hallWickCandles', -11.6, -44.8, 0.4], ['hallHeapBig', 14.6, -45.6, 1]]) put(c, k, x, z, a, 1, y);
  // the first flame, and the lamp that it lit
  const B = zone(c, 'porch-bowl'), A = zone(c, 'porch-lamp'); c.base = y; put(c, 'hallTitheBowl', B.x, B.y, 0.4, 0.56, y); put(c, 'hallTitheLamp', A.x, A.y, 0.3, 1, y); c.lamp(B.x, 1.6, B.y, 1.1, 0xffb765, 7); c.halo(B.x, 1.2, B.y, 1.6, 0xffc878); c.base = 0; c.mark('soot', B.x, B.y, 7, { y });
  for (const [a, b, h, k] of [[0, 0, 0, 0.85], [0.24, 0.1, -0.05, 0.6], [-0.24, 0.12, -0.05, 0.62], [0.05, -0.25, -0.04, 0.55]]) (c.w.flames ??= []).push([B.x + a, y + 0.86 + h, B.y + b, k]);
  age(c, p, { each: 70, keep: [[0, -60, 7]] }); c.rock(S, 0, -66, 27, y - 5, 13, 0.9); c.rock(S, -20, -76, 16, y - 6, 14, 1.2); c.rock(S, 21, -72, 15, y - 6, 15, 1.2);
}

/* ---------- the wall of names ---------- */
// Everyone who has paid. Four metres of it, in two columns
const rolls = []; function names(blank = 0) {
  if (rolls[blank]) return rolls[blank]; let roll; const N = 1024, x = paint(N), R = (() => { let s = 91; return (a = 1, b) => { s = (s * 16807) % 2147483647; const f = s / 2147483647; return b === undefined ? a * f : a + (b - a) * f; }; })();
  x.fillStyle = '#6c6860'; x.fillRect(0, 0, N, N); for (let i = 0; i < 26000; i++) { x.fillStyle = R() < 0.6 ? `rgba(30,24,20,${R(0.04, 0.18).toFixed(3)})` : `rgba(214,198,170,${R(0.03, 0.12).toFixed(3)})`; x.fillRect(R(N), R(N), R(1, 4), R(1, 3)); }
  const A = 'AL BER COR DAN EL FEN GAR HAL IV JOR KER LAN MAR NEL OS PER QUIL RO SEL TAM UR VEN WIL YS'.split(' '), B = 'A AN ARD EN ET IC IN IS MUND O ON OR RIC WEN WIN WY'.split(' '), one = () => A[(R() * A.length) | 0] + B[(R() * B.length) | 0];
  x.textBaseline = 'middle'; for (const c0 of [0, N / 2]) for (let r = 0; r < 32; r++) { const y = ((r + 0.5) / 32) * N; const size = 21; x.font = `600 ${size}px Georgia, 'Times New Roman', serif`; let t = one(); while (x.measureText(t).width < N / 2 - 130) t += ' ' + one(); const k = min(1, (N / 2 - 58) / x.measureText(t).width); x.save(); x.translate(c0 + 28, y); x.scale(k, 1); if (R() < 0.04 || blank) { x.restore(); continue; } x.fillStyle = 'rgba(190,182,166,.4)'; x.fillText(t, 1.6, 1.8); x.fillStyle = `rgba(24,18,14,${R(0.5, 0.78).toFixed(2)})`; x.fillText(t, 0, 0); x.restore(); }
  for (const c0 of [0, N / 2]) { x.fillStyle = 'rgba(16,12,10,.85)'; x.fillRect(c0 - 3, 0, 6, N); x.fillStyle = 'rgba(214,196,164,.3)'; x.fillRect(c0 + 3, 0, 3, N); x.fillRect(N - 6, 0, 3, N); }
  for (let i = 0; i < 26; i++) { const a = R(N), b = R(N), r = R(60, 190), q = x.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, `rgba(20,15,12,${R(0.05, 0.14).toFixed(2)})`); q.addColorStop(1, 'rgba(20,15,12,0)'); x.fillStyle = q; x.fillRect(a - r, b - r, 2 * r, 2 * r); }
  roll = opens(own(lit(stone(x, 2.2), 'hall flags'))); roll.roughness = 0.8; roll.color.setRGB(0.92, 0.92, 0.93); roll.emissive = new T.Color(0.13, 0.105, 0.075); roll.emissiveMap = roll.map; return (rolls[blank] = roll);
}
const LEDGES = [1.15, 5.1], WALL = 9.2, SPRING = 7.6; // the two shelves of candles, how high the names go, and where the vault begins
// the lines its piers stand on, from south to north, in the two halves of the room, and where the row in the middle stands
const UP = [-101, -108.4, -115.8, -123.2, -130.6, -138], LOW = [-146, -151.8, -157.7, -163.7, -170.3, -176.3, -181.2, -186.4], MID = [-48, -55.5];
const eastAt = (z) => (z < -110 && z > -142 ? -36.35 + 0.7 : z < -152 && z > -172 ? -43.65 : undefined);
export function aisle(c, p) {
  const { S, X } = c.area('names'), y = p.y, slabs = { pos: [], nor: [], uv: [], col: [] }, R = X.R;
  const slab = (e, u0, u1, y0, y1, v) => { const [a, b] = [e.at(u0, v), e.at(u1, v)], U = 0.5 * (R(2) | 0), V = (R(32) | 0) / 32, q = [[a, y0, U, V], [b, y0, U + (u1 - u0) / 4, V], [b, y1, U + (u1 - u0) / 4, V + (y1 - y0) / 4], [a, y1, U, V + (y1 - y0) / 4]], k = R(0.82, 1.08); for (const i of [0, 1, 2, 0, 2, 3]) { const [P, h, s, t] = q[i]; slabs.pos.push(P[0], y + h, P[1]); slabs.nor.push(-e.n[0], 0, -e.n[1]); slabs.uv.push(s, t); slabs.col.push(k, k * 0.98, k * 0.95); } };
  // one bay of it, from u0 to u1 along the edge e, whose face stands v past the edge
  const bay = (e, u0, u1, v, blank) => {
    const w = u1 - u0, f = c.part({ ...e }, u0, u1); f.y = y; const g = { ...f, at: (u, q = 0) => f.at(u, q + v) };
    for (const k of blank ? [c.part(g, -w / 2, -2.12), c.part(g, 2.12, w / 2)] : [g]) { for (const [q, h, d] of [[0, 0.24, 1.0], [0.24, 0.62, 0.72], [0.86, 0.16, 0.86]]) S.along(k, 0.3 - d / 2 + 0.36, y + q, h, d, { piece: 1.7, tone: 0.5 }); S.along(k, 0.06, y + LEDGES[0] - 0.13, 0.14, 1.0, { piece: 2.1, tone: 0.6, b: 0.05 }); }
    wall(S, g, { y, top: y + WALL + 0.1, v: 0.86, d: 0.8, h: 0.7, w: 1.6, tone: 0.5, hole: blank ? (u, q) => abs(u) < 2.05 && q < y + 8.1 : undefined }); if (blank) S.block(...((q) => [q[0], y + 8.15, q[1]])(g.at(0, 0.86)), 5, 0.7, 0.86, g.yaw, 0.52, { b: 0.05 }); // its back, for whoever comes round behind it
    if (blank) { hidden(c, S, X, g, y); for (const s of SIDES) S.block(...((q) => [q[0], y + 5, q[1]])(g.at(s * (2.05 + (w - 4.1) / 4), 0.46)), (w - 4.1) / 2 - 0.02, 7.8, 0.6, e.yaw, 0.44, { b: 0.05 }); }
    else for (const [a, b] of [[LEDGES[0], LEDGES[1] - 0.2], [LEDGES[1], WALL]]) { const n = max(1, round(w / 2)); for (let i = 0; i < n; i++) slab(g, -w / 2 + (i * w) / n, -w / 2 + ((i + 1) * w) / n, a, b, 0.3); }
    if (!blank) { S.along(g, 0.12, y + LEDGES[1] - 0.24, 0.12, 0.7, { piece: 2.1, tone: 0.5 }); S.along(g, 0.06, y + LEDGES[1] - 0.13, 0.14, 0.9, { piece: 2.1, tone: 0.6, b: 0.05 }); }
    const o = { u: 0, y, w: w - 1.5, spring: SPRING, q: 0.8 }; arch(S, g, { ...o, orders: 1, t: 0.36, deep: 0.8, v: 0.3, tone: 0.76 }); const hole = within(o.w, SPRING, 0.8, 0.1); wall(S, g, { y: y + WALL, top: y + 14.6, v: 0.62, d: 0.5, tone: 0.57 }); wall(S, g, { y: y + SPRING, top: y + 12.4, v: 0.35, d: 0.6, tone: 0.59, hole: (u, q) => hole(u, q - y) });
    // a light for every name: never evenly, and thickest near the pillars
    for (const [i, h] of LEDGES.entries()) { if (blank && i) continue; for (let u = -w / 2 + 0.75; u < w / 2 - 0.7; u += R(0.16, 0.62)) { const [x, z] = g.at(u, -0.3 + R(-0.04, 0.26)), r = R(0.045, 0.095); if (blank && abs(u) < 2.35) continue; if (R() < 0.84) X.candle(x, y + h, z, r, r * R(2.4, 6.5), { flow: R() < 0.2 }); } if (!blank) for (let j = 0; j < 2; j++) { const u = R(-0.36, 0.36) * w, [x, z] = g.at(u, -0.4), W = R(0.8, 1.7); X.run(x, y + h, z, [-e.n[0], -e.n[1]], W, Array.from({ length: 6 }, (_, k) => [((k - 2.5) / 6) * W, R() < 0.3 ? R(0.7, 1.5) : R(0.2, 0.6), R(0.04, 0.07)]), { h: 0.17, deep: 0.36, out: 0.07, skin: 0.05, wide: 0.09, join: 0.62, cap: 0.8 }); } }
    if (!blank && R() < 0.75) cluster(c, X, ...g.at(R(-0.3, 0.3) * w, -1.35), y, { n: 2 + (R(4) | 0), wide: 0.45, size: 0.95 });
    const [lx, lz] = g.at(0, -1.2); c.w.glints.push([lx, y + 1.6, lz, 0.9, y, 0xffb765]);
  };
  // The lines of the vault run right across: a pier in the wall, one in the middle of the floor, and one of the arcade stand on each of them
  const west_ = (a, b, inward, cuts) => { const e = c.edge(a, b, inward, { y }), U = cuts.map((q) => { const f = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; return (f[0] - e.x) * e.t[0] + (f[1] - e.z) * e.t[1]; }).sort((m, n) => m - n); for (let i = 0; i < U.length - 1; i++) bay(e, U[i], U[i + 1], 0, false); };
  const even = (n) => Array.from({ length: n + 1 }, (_, i) => i / n), k = Math.SQRT1_2;
  const foot = ([x, z], yaw = H, r = 0.62) => pier(S, x, z, { y, h: SPRING + 0.1, r, yaw, tone: 0.76 });
  west_([-60, UP[0]], [-60, UP[5]], [1, 0], even(5)); west_([-60, -138], [-68, -146], [k, -k], even(2)); for (const z of UP) foot([-60.05, z]); foot([-64, -142], PI * 0.75); S.part('wall', () => { for (let h = 0, i = 0; h < 14.5; h += 0.7, i++) S.block(-68.05, y + h + 0.35, -146.05, 1.9 + (i % 2) * 0.12, 0.69, 1.9 + ((i + 1) % 2) * 0.12, PI / 8, 0.5 * R(0.9, 1.1), { b: 0.04 }); });
  { const e = c.edge([-66.9, LOW[0]], [-66.9, LOW[7]], [1, 0], { y }); for (let i = 0; i < 7; i++) { const u = [LOW[i], LOW[i + 1]].map((z) => (z - e.z) * e.t[1]).sort((m, n) => m - n); bay(e, u[0], u[1], 0, i === 3); } for (const z of LOW) foot([-66.95, z]); }
  // behind the names there is no floor to walk on, but for the way that the blank panel hides
  for (const [z0, z1] of [[-146.6, LOW[3]], [LOW[4], -186]]) c.lay.block([[-66.55, z0], [-66.55, z1], [-68.4, z1], [-68.4, z0]]);
  // the row in the middle. One of them fell out through the arcade, and it is the way over to the nave
  const fell = LOW[4]; for (const [x, z] of [...UP.slice(2).map((q) => [MID[0], q]), ...LOW.map((q) => [MID[1], q])]) {
    if (z === fell) { S.part('pier', () => { for (const [q, h, w] of [[0, 0.1, 2.5], [0.1, 0.07, 2.1]]) S.block(x, y + q + h / 2, z, w, h, w, H, 0.66); }); for (let i = 0; i < 7; i++) S.block(x + R(-1.3, 1.3), y + 0.16, z + R(-1.3, 1.3), R(0.2, 0.6), R(0.15, 0.3), R(0.2, 0.5), R(6), 0.62, { roll: R(-0.3, 0.3), b: 0.05 }); continue; }
    foot([x, z], H, 0.84); c.blocks(x, z, 1.1, y + SPRING); cluster(c, X, x - 1.5, z + R(-0.6, 0.6), y, { n: 3 + (R(3) | 0), size: 1.05 }); if (R() < 0.7) cluster(c, X, x + R(0.8, 1.5), z + 1.5, y, { n: 3, size: 0.9 }); c.mark('drops', x - 1.6, z + 0.3, 3.4, { y });
  }
  // the ends, and the open side
  for (const e of c.edges(p.id)) {
    if (e.x < -58.5 && e.n[0] < 0 && e.z > -186) { c.sole(S, e, 1.9, { y, look: 'cool', down: 6.5, tone: 0.36 }); continue; }
    c.sole(S, e, 1.25, { y, look: 'cool', down: 6, tone: 0.4 }); border(S, e, { y, tone: 0.56 });
    if (e.z < -186 && e.x < -50) { end(c, S, X, e, y); continue; } // the wall at the far end has cracked from top to bottom
    if (e.L < 2.4) { S.rail({ ...e }, { y, h: 1.25, tone: 0.76, loose: true }); continue; }
    if (e.n[1] > 0.5) { // whoever stands here has the camera behind him: nothing is left of this side but its foot
      const low = broken(0.5, 1.9, 61, 1.9), n = max(1, round(e.L / 6)); wall(S, e, { y, v: 0.4, d: 0.9, tone: 0.6, top: (u) => y + low(u) }); for (let i = 0; i <= n; i++) { const [x, z] = e.at((i / n - 0.5) * e.L, 0.4); if (c.once(x, z, 1.8)) pier(S, x, z, { y, h: i % 2 ? 1.7 : 2.4, r: 0.6, yaw: e.yaw, tone: 0.72, snapped: true, capital: false }); }
      for (let u = -e.L / 2 + 1.5; u < e.L / 2 - 1; u += R(2.4, 4)) cluster(c, X, ...e.at(u, -0.8), y, { n: 3 + (R(3) | 0) }); continue;
    }
    const lines = [...UP, ...LOW].map((z) => (abs(e.t[1]) > 0.9 ? (z - e.z) * e.t[1] : 99)).filter((u) => abs(u) < e.L / 2 - 2.4), U = [-e.L / 2, ...lines, e.L / 2].sort((m, n) => m - n); if (!lines.length && e.L > 9) U.splice(1, 0, 0);
    U.forEach((u) => { const [x, z] = e.at(u, 0.35); if (c.once(x, z, 1.6)) { foot([x, z], e.yaw); c.blocks(x, z, 0.8, y + SPRING); } });
    for (let i = 0; i < U.length - 1; i++) {
      const w = U[i + 1] - U[i], u = (U[i] + U[i + 1]) / 2, sp = SPRING - 0.9, o = { u, y, w: w - 1.9, spring: sp - max(0, w - 6) * 0.5, q: 0.84, v: 0.35 }, up = o.spring + rise(o.w, 0.84), hole_ = within(o.w, o.spring, 0.84, 0.3), way = (i * 3 + round(abs(e.z))) % 4, fallen_ = way === 1 && w > 5; if (w < 2.4) continue;
      jambs(S, e, { ...o, orders: 2, t: 0.26, back: 0.16, deep: 0.95, tone: 0.73 }); arch(S, e, { ...o, orders: 2, t: 0.26, back: 0.16, deep: 0.95, tone: 0.76, ...(fallen_ && { whole: [0.42, 0.3], hood: false }) });
      if (!fallen_) { // only as much wall as the arch needs: past it one sees the night
        wall(S, e, { from: u - w / 2, to: u + w / 2, y: y + o.spring + 0.1, top: ((f) => (q) => y + o.spring + (up - o.spring) * (0.55 + 0.75 * max(0, 1 - abs(q - u) / (w * 0.42))) + f(q))(broken(-0.3, 0.5, i + e.z)), v: 0.35, d: 0.8, tone: 0.62, hole: (a, b) => hole_(a - u, b - y) });
        if (w > 4.2) { tracery(S, e, { ...o, foot: 0, shaft: false, bar: 0.17, tone: 0.86, gone: way === 3 ? 0.2 : 0 }); const [x, z] = e.at(u, 0.35), t = y + o.spring - o.w * 0.05 - 0.4; lantern(c, S, X, x, t - 2.05, z, t, 0.95); }
      }
      const g = c.part(e, U[i] + 0.7, U[i + 1] - 0.7); g.y = y; if (!fallen_) S.rail(g, { y, h: 1.15, v: 0.35, tone: 0.78 }); else { S.rail(g, { y, h: 1.15, v: 0.35, tone: 0.78, from: -g.L / 2, to: -g.L * 0.14, loose: 1 }); S.rail(g, { y, h: 1.15, v: 0.35, tone: 0.78, from: g.L * 0.24, to: g.L / 2, loose: 0 }); rubble(S, ...g.at(g.L * 0.05, -1.3), 3.4, 1.8, 0.7, y, { yaw: e.yaw, n: 9, tone: 0.64 }); c.mark('grit', ...g.at(0, -2.4), 4.5, { y }); }
      if (way !== 1) cluster(c, X, ...g.at(R(-0.3, 0.3) * g.L, -0.5), y, { n: 3, size: 0.9 });
    }
  }
  vault(c, c.area('vault').S, S, y, eastAt);
  // from above one looks past it: only its shadow stays, and the first stones of its ribs on every pier
  c.watching.push(({ cam }) => { const layer = cam.position.y > y + SPRING + 1.5 ? CASTER : 0; for (const m of c.made.vault) m.layers.set(layer); });
  if (!c.w.fit) { const g = new T.BufferGeometry(); for (const [q, A, n] of [['position', slabs.pos, 3], ['normal', slabs.nor, 3], ['uv', slabs.uv, 2], ['color', slabs.col, 3]]) g.setAttribute(q, new T.Float32BufferAttribute(A, n)); const m = new T.Mesh(g, names()); m.receiveShadow = true; m.name = 'names'; c.w.g.add(m); }
  /* what stands and lies on the floor */
  runner(S, [-54.4, -101.5], [-54.4, -137.5], 3.4, y, { tone: 0.6 }); runner(S, [-61.4, -146.5], [-61.4, -191], 3.4, y, { tone: 0.6 });
  // the dead lie in rows in the part that has no roof
  for (const [x, z0, n] of [[-44.6, -119.6, 4], [-41.6, -119.6, 4], [-52.2, -154.8, 3], [-49.2, -154.8, 4]]) for (let i = 0; i < n; i++) c.mark('ledger', x + R(-0.1, 0.1), z0 - i * 5.6 + R(-0.3, 0.3), 2.1, { yaw: R(-0.03, 0.03), y });
  // the far half lies in the shadow of its own piers: candles under the two trees and beside the saint give it a floor to see by
  for (const [x, z, n, u, v] of [[-47.9, -161.8, 7, -3.4, -0.6], [-47.6, -156.6, 6, -3, -1], [-58.2, -169.2, 6, 2.6, 1]]) { cluster(c, X, x, z, y, { n, size: 1.15 }); warmths(c.w, y, [[x + u, z + v, 12, 10, 1.3]]); }
  hole(c, S, -53.4, -111.6, 1.6, y); hole(c, S, -57.6, -172.4, 1.7, y); hole(c, S, -40.4, -136.4, 1.3, y); hole(c, S, -48.6, -159.6, 1.3, y);
  rubble(S, -56.6, -107.4, 4.6, 3, 1.5, y, { n: 14, tone: 0.62, yaw: 0.4 }); rubble(S, -50.4, -103.2, 3, 2, 0.8, y, { n: 7, tone: 0.62 }); rubble(S, -62.6, -174.6, 3.6, 2.6, 1.3, y, { n: 11, tone: 0.62, yaw: 1 }); rubble(S, -47.2, -166.6, 3.2, 2.2, 0.9, y, { n: 8, tone: 0.62 });
  for (const [x, z, a] of [[-57.6, -104.8, 0.7], [-60.4, -176.6, 2.1]]) put(c, 'hallBlocks', x, z, a, 0.5, y);
  // what the living brought
  put(c, 'hallTable', -48, -127, H, 1, y); put(c, 'hallTable', -55.5, -154.8, H, 1, y); put(c, 'hallAltar', -56, -190.6, 0, 1, y); put(c, 'hallWorksTree', -38.2, -134.4, -H, 1, y); put(c, 'hallWorksTree', -46.2, -160.6, -H, 1, y); put(c, 'hallWorksTree', -63.6, -188.2, 0.6, 1, y); put(c, 'hallRack', -52.4, -189.8, -0.5, 1, y); put(c, 'hallWickCandles', -41.6, -144.4, 0.5, 1, y);
  for (const [x, z, a] of [[-38, -119.6, -H], [-46, -154.8, -H]]) { S.block(x, y + 0.5, z, 1.5, 1.0, 1.5, 0, 0.6); S.block(x, y + 1.06, z, 1.8, 0.16, 1.8, 0, 0.68); put(c, 'hallSoulSaint', x, z, a, 0.95, y + 1.13); c.solid(x, z, 0.9, 0.9, 0, { y, h: 3 }); cluster(c, X, x - 1.5, z + 0.5, y, { n: 4 }); }
  for (const [x, z, n] of [[-37.6, -112.6, 4], [-46.6, -172.2, 3], [-59.6, -150.4, 3], [-51.4, -147, 4], [-43, -148.2, 4]]) cluster(c, X, x, z, y, { n });
  for (let z = -104; z > -186; z -= 5.4) c.mark('drops', z > -138 ? -57.8 : z > -146 ? -61 : -64.6, z, R(3, 4.6), { y }); age(c, p, { each: 85, keep: [[-66, -167, 4]] });
  c.rock(S, -48, -122, 17, y - 6, 21, 1.1); c.rock(S, -56, -164, 18, y - 6, 22, 1.1); c.rock(S, -53, -143, 14, y - 8, 23, 1.3);
}
// where the walls end: blank stone under a blind arch, split from top to bottom, with a shelf of candles
function end(c, S, X, e, y) {
  const top = broken(8.6, 11.4, 53, 2.2), W = e.L; if (W < 1) return; wall(S, e, { y, v: 0.7, d: 0.8, tone: 0.5, w: 1.35, h: 0.66, from: -W / 2 - (e.miter?.[0] ?? 0) * 0.5, to: W / 2 + (e.miter?.[1] ?? 0) * 0.5, top: (u) => y + top(u), hole: (u, q) => W > 10 && q > y + 2.4 && abs(u - 1.2 - 0.5 * sin(q * 1.7) - 0.12 * (q - y)) < 0.1 + (q - y - 2.4) * 0.05 });
  if (W > 8) { const o = { u: 0, y, w: W - 3, spring: 4.4, q: 0.72, v: 0.2 }; for (const s of SIDES) { const [x, z] = e.at(s * (W / 2 - 0.9), 0.1); pier(S, x, z, { y, h: 4.5, r: 0.5, yaw: e.yaw, tone: 0.7 }); } arch(S, e, { ...o, w: W - 2.4, orders: 2, t: 0.34, deep: 0.8, tone: 0.72, whole: [1, 1] }); }
  for (const s of SIDES) { const g = c.part(e, s < 0 ? -W / 2 + 1.7 : 1.9, s < 0 ? 0.4 : W / 2 - 1.7); if (g.L < 1) continue; S.along(g, 0.12, y + 1.0, 0.16, 0.8, { tone: 0.62 }); S.along(g, 0.24, y, 1.0, 0.5, { tone: 0.5 }); shelf(c, X, g, 0, -0.1, y + 1.16, g.L, { n: 6, size: 0.9, drip: 0.6 }); }
}
// It is only there from below: from above, where the game looks down from, one sees into the aisle past it.
function vault(c, S, S0, y, eastAt) {
  const Y = y + SPRING, PEAK = 7.4, [W0, W1] = [-59.75, -66.6], K = 0.96, [M0, M1] = MID;
  // each bay from its corners: west and middle on one line, middle and west on the next
  const bays = [...UP.slice(2, 5).map((z, i) => [[W0, z], [M0, z], [M0, UP[i + 3]], [W0, UP[i + 3]]]), [[W0, UP[5]], [M0, UP[5]], [M1, LOW[0]], [W1, LOW[0]]], ...LOW.slice(0, 7).map((z, i) => [[W1, z], [M1, z], [M1, LOW[i + 1]], [W1, LOW[i + 1]]])];
  const norm = (q) => (t) => { const u = abs(t - 0.5); return sqrt(max(0, q * q - (u + q - 0.5) ** 2)) / sqrt(q * q - (q - 0.5) ** 2); }, f = norm(0.9), g = norm(0.8), P3 = ([x, z]) => [x, Y, z];
  const bow = (a, b, o) => rib(S, P3(a), P3(b), o);
  const wide = { peak: Y + PEAK - 0.1, q: 0.9, w: 0.62, d: 0.6, n: 22, tone: 0.86 }, thin = { peak: Y + PEAK - 0.06, q: 0.9, w: 0.36, d: 0.44, n: 22, tone: 0.82 }, side = { peak: Y + PEAK * K - 0.08, q: 0.8, w: 0.62, d: 0.6, n: 16, tone: 0.84 }, fell = LOW[4], stood = ([x, z]) => !(z === fell && x === M1);
  bays.forEach((B, i) => {
    const whole = B.every(stood), n = 16, m = 8, pos = [], P = (a, b) => { const x = (B[0][0] * (1 - a) + B[1][0] * a) * (1 - b) + (B[3][0] * (1 - a) + B[2][0] * a) * b, z = (B[0][1] * (1 - a) + B[1][1] * a) * (1 - b) + (B[3][1] * (1 - a) + B[2][1] * a) * b; return [x, Y + max(f(a), g(b) * K) * PEAK, z]; };
    const gone = (a, b) => (!whole ? a > 0.2 + 0.05 * sin(b * 17 + i) : i === 1 ? hypot(a - 0.83, (b - 0.5) * 0.55) < 0.13 + 0.025 * sin(a * 50 + b * 31) : i === 9 ? hypot(a - 0.8, (b - 0.5) * 0.6) < 0.12 + 0.03 * sin(b * 40) : false);
    for (let j = 0; j < n; j++) for (let q = 0; q < m; q++) { if (gone((j + 0.5) / n, (q + 0.5) / m)) continue; const [A, Q, C, D] = [P(j / n, q / m), P((j + 1) / n, q / m), P((j + 1) / n, (q + 1) / m), P(j / n, (q + 1) / m)]; pos.push(...A, ...C, ...Q, ...A, ...D, ...C); }
    const G = new T.BufferGeometry(), set = () => { G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.computeVertexNormals(); }; set(); { const N = G.attributes.normal; let down = 0; for (let j = 1; j < N.array.length; j += 3) down += N.array[j]; if (down > 0) { for (let t = 0; t < pos.length; t += 9) for (let q = 0; q < 3; q++) [pos[t + q], pos[t + 3 + q]] = [pos[t + 3 + q], pos[t + q]]; set(); } } { // its back, a foot thick, for whoever sees over it
      const up = []; for (let t = 0; t < pos.length; t += 9) for (const q of [0, 6, 3]) up.push(pos[t + q], pos[t + q + 1] + 0.3, pos[t + q + 2]); const B_ = new T.BufferGeometry(); B_.setAttribute('position', new T.Float32BufferAttribute(up, 3)); B_.computeVertexNormals(); S.part('web', () => { S.add(G, [0, 0, 0], { tone: 0.7, jit: 0 }); S.add(B_, [0, 0, 0], { tone: 0.5, jit: 0 }); }); }
    // across, once for each line, from corner to corner, and along the row in the middle
    if (stood(B[1])) bow(B[0], B[1], wide); else bow(B[0], B[1], { ...wide, to: 0.24 }); if (i === 2 || i === bays.length - 1) bow(B[3], B[2], wide);
    if (stood(B[2])) bow(B[0], B[2], thin); else bow(B[0], B[2], { ...thin, to: 0.27 }); if (stood(B[1])) bow(B[3], B[1], thin); else bow(B[3], B[1], { ...thin, to: 0.2 });
    if (whole) bow(B[1], B[2], side); else { const [a, b] = stood(B[1]) ? [B[1], B[2]] : [B[2], B[1]]; bow(a, b, { ...side, to: 0.3 }); }
  });
  { const a = [-63.8, -141.85], b = [-51.3, -142]; rib(S, P3(a), P3([2 * -57.5 - a[0], b[1]]), { ...thin, to: 0.5 }); }
  // where the vault has come down altogether, the ribs still start out from their piers on either side
  for (const z of UP.slice(0, 2)) { bow([W0, z], [M0, z], { ...wide, to: 0.2 }); bow([W0, z], [M0, z - 7.4], { ...thin, to: 0.12 }); }
  for (const [x, L] of [[M0, UP.slice(2)], [M1, LOW.filter((z) => z !== fell)]]) for (const z of L) { const e = eastAt(z); if (e === undefined) continue; bow([x, z], [e, z], { ...wide, to: 0.17 + 0.04 * sin(z) }); bow([e, z], [x, z], { ...wide, to: 0.13 + 0.04 * sin(z * 3) }); bow([x, z], [e, z - 6.4], { ...thin, to: 0.1 }); }
}
// The one panel without a name. A blow brings it down, and behind it lies a way to the chapel of candles that were paid for and never lit
function hidden(c, S, X, g, y) {
  const [x, z] = g.at(0, 0.5), parts = moved(c, S, X, { x: 0, y: 0, z: 0, k: 1 }, (S0) => { for (const [h, q] of [[1.35, 2.7], [4.05, 2.7], [6.75, 2.7]]) S0.block(x, y + h, z, 4.1, q - 0.02, 0.5, g.yaw, 0.52, { b: 0.03, jit: 0.02 }); const [a, b] = g.at(0, 0.1); S0.block(a, y + LEDGES[1] - 0.07, b, 4.1, 0.14, 0.9, g.yaw, 0.6, { b: 0.04 }); S0.block(a, y + LEDGES[1] - 0.2, b, 4.1, 0.12, 0.7, g.yaw, 0.5, { b: 0.03 }); });
  if (!c.w.fit) { const q = new T.PlaneGeometry(4.1, 6.95), U = q.attributes.uv, m = new T.Mesh(q, names(1)); for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * 1.02, U.getY(i) * 1.74); q.setAttribute('color', new T.Float32BufferAttribute(new Array(12).fill(0.95), 3)); const [a, b] = g.at(0, 0.235); q.rotateY(g.yaw).translate(a, y + LEDGES[0] + 3.475, b); m.receiveShadow = true; m.name = 'names'; c.w.g.add(m); parts.push(m); }
  for (const s of SIDES) cluster(c, X, ...g.at(s * 1.5, -1.0), y, { n: 4, wide: 0.5, size: 0.9 });
  let t = -1; c.watching.push((game, dt) => {
    const { p } = game, a = p.act; if (t < 0) { if (!a || a.id === 'dodge' || a.id === 'arrive' || a.t < 0.16 || hypot(p.x - x, p.z - z) > 4.6) return; t = 0; c.lay.open('blank'); import('../audio.js').then(({ sfx }) => sfx('fissure')); game.shake?.(0.3); }
    if (t > 2.6) return; t += dt; const f = min(1, t / 2.4), down = 8.6 * f * f * (3 - 2 * f); for (const m of parts) { m.position.y = -down; m.position.z = (1 - f) * sin(t * 47) * 0.03; if (t > 2.6) m.visible = false; }
    if (Math.random() < dt * 40) game.fx?.mote(x + 0.6 + Math.random(), y + 0.1 + Math.random() * 0.6, z + (Math.random() - 0.5) * 4, { vy: 0.5, c: 0xcabfae, s: 0.5, l: 0.8 });
  });
}

/* ---------- the fallen nave ---------- */
// The boss of the vault lies on its side with its eyes shut. No other model leans, so it is set down here
function fallenFace(c, x, z, yaw, y) {
  const g = prop('hallTitheBoss'), box = new T.Box3(); g.rotation.set(-0.82, yaw, 1.05, 'YXZ'); g.scale.setScalar(1.5);
  g.traverse((m) => { if (!m.isMesh) return; const was = m.material, q = was.clone(); q.onBeforeCompile = (s, r) => { was.onBeforeCompile.call(q, s, r); s.uniforms.thin = { value: 0 }; }; q.customProgramCacheKey = was.customProgramCacheKey; q.color.multiplyScalar(1.9); m.material = q; c.mats.push(q); m.castShadow = m.receiveShadow = true; });
  g.updateMatrixWorld(true); box.setFromObject(g); g.position.set(x, y - box.min.y - 1.35, z); c.w.g.add(g);
}
// Flags that have sunk and tipped, each a little, with long cracks from one patch to the next. Nothing of it stands up higher than a hand
function sunken(c, S, x, z, r, y, tone = 0.62) {
  const R = S.R; c.mark('crack', x, z, r * 3.4, { y }); c.mark('crack', x + r, z - r * 0.6, r * 2.6, { y }); c.mark('grit', x, z, r * 1.8, { y });
  S.part('paving', () => { for (let i = 0, n = round(r * r * 1.5); i < n; i++) { const a = R(TAU), d = r * sqrt(R()), k = 1 - d / (r * 1.3); S.block(x + cos(a) * d, y - 0.03, z + sin(a) * d * 0.8, R(0.9, 1.9), 0.15, R(0.7, 1.4), R(-0.25, 0.25) + (i % 2) * H, tone * R(0.72, 1.02), { roll: R(-0.075, 0.075) * (0.5 + k), pitch: R(-0.075, 0.075) * (0.5 + k), b: 0.04 }); } });
}
// One pier of the bridge that once went straight on from here, on the rock that it was built on. Its floor lies at y; an arm of the arch on either side is so many
// radians long before it breaks off, and as far as an arm goes the road lies on it, with its flags, its line of brass and some of its parapet
function stump(S, x, z, y, { w = 6.4, arms = [0.8, 0.8], R = 6.2, deep = 4, seed = 1, road = true } = {}) {
  const V = S.R, D = 3.2, spring = y - R - 1.15, foot = spring - deep, tone = (k = 1) => { const q = 1.25 * k * V(0.86, 1.1); return NIGHT.map((v) => v * q); };
  S.part('adrift', () => {
    boulder(S, [x, foot - 5.2, z], [w * 0.95, 7, w * 0.78], 400 + seed, [0.36, 0.38, 0.42], { detail: 8 }); boulder(S, [x + w * 0.5, foot - 3.6, z + 2.2], [3.4, 4.6, 3], 420 + seed, [0.34, 0.36, 0.4], { detail: 6 });
    for (const [h, a] of [[0.5, 1.5], [1.1, 0.8]]) S.block(x, foot + h - 0.4, z, w + a, 0.9, D + a, 0, tone(0.9), { b: 0.1 });
    const top = road ? y - 0.3 : spring + R * 0.62; // in courses, with a cutwater on either end, and a string where the arches start
    for (let h = foot + 0.9, i = 0; h < top - 0.1; h += 0.66, i++) { const t = min(0.66, top - h), end = !road && h > top - 2; for (let j = 0, n = 4 + (i % 2); j < n; j++) if (!end || V() > 0.35) S.block(x + ((j + 0.5) / n - 0.5) * w, h + t / 2, z, w / n - 0.02, t - 0.015, D + V(-0.05, 0.05), 0, tone(), { b: 0.05 }); if (h < spring + 1.4) for (const s of SIDES) S.block(x + s * w * 0.5, h + t / 2, z, 2.2, t - 0.015, 2.2, PI / 4, tone(1.05), { b: 0.05 }); }
    for (const s of SIDES) S.add(turned([[1.62, 0], [1.66, 0.2], [0.1, 1.7], [0, 1.72]], 4), [x + s * w * 0.5, spring + 1.4, z], { r: [0, 0, 0], tone: tone(1.1) }); S.block(x, spring - 0.1, z, w + 0.5, 0.3, D + 0.5, 0, tone(1.25), { b: 0.05 });
    for (const [k, s] of SIDES.entries()) { const a1 = arms[k], n = 5, out = (a) => D / 2 + R * (1 - cos(a)); if (!a1) continue;
      const ends = Array.from({ length: n }, (_, j) => a1 * (0.78 + 0.34 * ((sin((j + 1) * 12.9 + seed * 7.1 + k * 3) * 437.5) % 1 + 1) / 2)), step = 0.68 / R;
      for (let j = 0; j < n; j++) { const X = x + ((j + 0.5) / n - 0.5) * w, rim = j === 0 || j === n - 1;
        for (let a = step / 2; a < ends[j]; a += step) { const r = R + 0.36; S.block(X, spring + r * sin(a), z + s * (D / 2 + R - r * cos(a)), w / n - 0.02, 0.72, 0.66, 0, tone(rim ? 1.2 : 0.95), { pitch: s * (a - H), b: 0.05 }); } // the wedges of the arch
        if (!road) continue;
        for (let h = spring + 0.33, i = 0; h < y - 0.5; h += 0.64, i++) { const a = Math.asin(min(1, (h - spring) / (R + 0.7))), from = D / 2, to = D / 2 + R - (R + 0.7) * cos(a); if (to - from > 0.12) S.block(X, h, z + s * ((from + to) / 2), w / n - 0.02, 0.63, to - from, 0, tone(rim ? 1 : 0.8), { b: 0.04 }); } // and what lies on their backs
        const far = out(ends[j]) - 0.1 + V(-0.1, 0.35); for (let q = D / 2 + 0.05; q < far; q += 1.1) { const l = min(1.1, far - q); if (l < 0.3) continue; S.block(X, y - 0.3, z + s * (q + l / 2), w / n - 0.03, 0.34, l - 0.03, 0, tone(1.15), { b: 0.05 }); } }
      if (road) { const far = out(a1) - 0.2; for (const q of SIDES) for (let u = D / 2; u < far - 0.3; u += 0.9) { const h = u + 1.8 < far ? 1.0 : 0.56; S.block(x + q * (w / 2 - 0.28), y - 0.12 + h / 2, z + s * (u + 0.42), 0.5, h, 0.86, 0, tone(1.1), { b: 0.05 }); if (h > 0.9) S.block(x + q * (w / 2 - 0.28), y + 0.97, z + s * (u + 0.42), 0.72, 0.2, 0.88, 0, tone(1.35), { b: 0.05 }); } }
    }
    if (!road) return;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) S.block(x + ((j + 0.5) / 5 - 0.5) * w, y - 0.16, z + (i - 1) * (D / 3), w / 5 - 0.03, 0.34, D / 3 - 0.03, 0, tone(1.15), { b: 0.05 });
    for (const q of SIDES) { S.block(x + q * (w / 2 - 0.28), y + 0.5, z, 0.56, 1.1, D - 0.1, 0, tone(1.1), { b: 0.05 }); S.block(x + q * (w / 2 - 0.28), y + 1.12, z, 0.78, 0.2, D + 0.1, 0, tone(1.3), { b: 0.05 }); }
    S.block(x, y + 0.02, z, 0.8, 0.05, D + 3, 0, [0.95, 0.68, 0.28], { b: 0.01 });
  });
}
export function nave(c, p) {
  const { S, X } = c.area('nave'), y = 0, R = S.R;
  for (const e of c.edges(p.id)) {
    // the pockets between the stairs run up to the walls of the aisles, which are built with those
    if ((west(e) && e.x < -18) || (east(e) && e.x > 28 && e.z < -208) || (e.L < 4 && (e.x < -19 || e.x > 31))) { if (e.L > 5) border(S, e, { y, tone: 0.66 }); continue; }
    if (e.z < -238 || (e.n[1] < -0.5 && e.z < -236)) { // broken off
      crumble(c, S, e, { tone: 0.62, much: 1.5 }); S.under(e, { y: -1.8, v: -0.2, down: 1.6, tone: 0.42, h: 0.86, w: 1.6 }); c.crag(S, e, e.y - 0.9);
      for (let u = -e.L / 2 + 1.5; u < e.L / 2 - 1; u += R(3, 6)) { const [x, z] = e.at(u, -1.6); S.block(x, y + 0.1, z, R(1.4, 2.4), 0.3, R(1.2, 1.9), e.yaw + R(-0.3, 0.3), 0.62, { pitch: R(-0.12, 0.02), roll: R(-0.08, 0.08), b: 0.06 }); c.mark('crack', x, z, R(5, 8), { y }); } continue;
    }
    border(S, e, { y, tone: 0.66 }); if (e.L < 1.2) { S.under(e, { y: y - 0.1, v: 0, down: 4, tone: 0.42, h: 0.86, w: 1.6 }); continue; }
    parapet(c, S, X, e, { tone: FRONT, down: 6, wax: e.L < 6 ? null : { every: 6.4, big: 1.05 } });
  }
  lampFloor(c, 0, y, -222, 12, 'names', 1.15); const K0 = zone(c, 'keystone');
  // they stand in a few large groups at the steps and along the rim, where nobody fights, and what they give lies on the floor further in
  for (const [x, z, k, far, u, v] of [[-18.6, -227.2, 1.35, 11, 3, 0], [28.4, -219.2, 1.3, 11, -4, 0], [9.6, -250.6, 1.25, 9, -1, 4], [-7.6, -199.4, 1.1, 9, 1, -3], [27.6, -238.2, 1.1, 9, -3, 2]]) { for (const [a, b, n] of [[0, 0, 9], [1.9, 0.7, 5], [-1.5, 1.1, 5], [0.4, -1.5, 4]]) if (c.lay.shapeOf(x + a * k, z + b * k) === p) cluster(c, X, x + a * k, z + b * k, y, { n: n - 2, size: k * (n > 5 ? 1 : 0.8), pool: n > 5 ? 1 : 0.7 }); spill(c.w, x, y, z, far * 0.7, { colour: 0xffb45c, power: 0.5 }); warmths(c.w, y, [[x + u, z + v, far * 2.1, far * 1.7, 0.75]]); }
  spill(c.w, 0, y, -222, 15, { colour: 0xffbe70, power: 0.4 });
  // a square of long stones round the carved one, ways from it to the stairs, and the parts of the floor that feet, water and smoke have made darker
  frame(S, 0, -222, y, [[12.2, 0.34, 0.36, 2.2], [13.9, 1.5, 0.74, 2.3], [14.3, 0.34, 0.36, 2.2], [15.9, 1.5, 0.52, 1.9]], { keep: (x, z) => c.lay.shapeOf(x, z) === p && abs(x) > 1 && hypot(x - K0.x, z - K0.y) > 4.6, gone: 0.07 });
  for (const [x, z] of [[19.6, -212.4], [19.6, -225.9]]) runner(S, [16.2, z], [29.4, z], 3.4, y, { tone: 0.56 }); runner(S, [-16.2, -233.8], [-19.4, -233.8], 3.4, y, { tone: 0.56 });
  shades(c.w, y, [[21, -234, 21, 15, 0.95], [-13, -238, 17, 15, 1], [20, -203.6, 19, 15, 0.9], [-12, -204, 17, 14, 0.9], [4, -246.5, 20, 9, 0.7, 0.1]]);
  // the Tithe Door itself is far off in the north, but its light comes this far, and the shadow of its bars with it
  cast(c.w, 'gate', 0, y, -243.4, 15, 19.6, { colour: 0xffc06a, power: 2.3 }); cast(c.w, 'way', 0, y, -236, 19, 34, { colour: 0xffb45c, power: 0.5 });
  // the wheel of the west window came down on the rim. Candles stand behind it, and it lies on the floor again in light
  wheel(S, -12.0, y, -247.5, 0.855, { r: 3.5, up: 1.5 }); rubble(S, -14.6, -244.9, 2, 1.4, 0.7, y, { n: 6, tone: 0.62 }); rubble(S, -10.2, -249.2, 1.6, 1.2, 0.5, y, { n: 5, tone: 0.62 }); cluster(c, X, -14.2, -245.6, y, { n: 5, size: 0.9, pool: 0.7 }); cast(c.w, 'wheel', -8.4, y, -243.2, 7.6, 11, { yaw: 0.855, colour: 0xffbe68, power: 3 }); c.w.lamps.push([-10.6, y + 2.2, -245.6, 1.5, y, 0xffb060, 9]);
  brass(S, [0, -195.2], [0, -211.5], y, 0.86); brass(S, [0, -232.5], [0, -252.2], y, 0.86); for (const s of SIDES) for (let z = -196; z > -251; z -= 1.9) if (abs(z + 222) > 16) S.block(s * 3.6, 0.0, z, 0.5, 0.04, 1.86, 0, 0.62 * R(0.9, 1.1), { b: 0.01 });
  // the boss of the vault: a face with its eyes shut, sunk into the floor that it broke
  const K = zone(c, 'keystone'), a = PI * 0.3; if (!c.w.fit) fallenFace(c, K.x, K.y, 0.62, y); c.mark('pit', K.x + 0.4, K.y + 0.8, 9, { y }); c.mark('crack', K.x + 1, K.y + 1, 13, { y, n: 0 }); c.mark('crack', K.x + 3, K.y + 3, 10, { y, n: 2 });
  rubble(S, K.x - 1.7, K.y - 1.9, 4.6, 2.4, 2.2, y, { yaw: a, n: 14, tone: 0.66 }); rubble(S, K.x + 1.7, K.y + 1.5, 6.4, 1.8, 0.8, y, { yaw: a, n: 14, tone: 0.7 }); c.w.lamps.push([K.x + 4.4, y + 2.4, K.y + 3.2, 1.2, y, 0xffd6a8, 9]); rubble(S, K.x + 3.4, K.y - 1.6, 2, 4, 0.5, y, { n: 5, tone: 0.62 }); for (let i = 0; i < 12; i++) { const q = (i / 12) * TAU, d = R(3.1, 4.4); S.block(K.x + sin(q) * d, y + 0.1, K.y + cos(q) * d, R(0.8, 1.5), 0.24, R(0.7, 1.2), q, 0.66, { pitch: R(-0.32, -0.1), b: 0.05 }); }
  // the dead lie along the walls, and the floor between them has cracked and sunk
  graves(c, y, [[8, -201.6], [11.4, -201.6, 0, 2], [-12.8, -235.4, H, 1], [25.6, -219.4, H], [25.6, -231.6, H, 0], [9.4, -246.4, 0, 1], [12.8, -246.4]]);
  hole(c, S, 16.4, -240.4, 1.9, y); hole(c, S, -7.4, -245.4, 1.6, y); hole(c, S, 20.6, -205.6, 1.4, y);
  for (const [x, z, k, n] of [[12, -213, 9, 0], [-9, -229, 9, 1], [20, -224, 10, 2], [7, -234, 8, 3], [24, -214, 8, 1], [-6, -207, 7, 2], [6, -222, 9, 1], [-14, -227, 7, 3], [15, -200, 8, 0]]) c.mark('crack', x, z, k, { y, n });
  for (const [x, z, r] of [[8, -208, 2.6], [15, -231, 3.2], [-8, -234, 2.4], [20.6, -217, 2.4], [8.4, -242.6, 2.6], [23, -236, 2.2]]) sunken(c, S, x, z, r, y);
  // the last of the light behind the clouds, far out in the north-east. It is gone once one has come nearer
  if (!c.w.fit) mist(c, 118, 10, -430, 190, 46, 0xb8703a, 0.34, 5, -322);
  // what came down: a pier of the arcade, lengths of its ribs, and heaps in the corners
  column(c, S, 26.4, -209.6, -2.2, y, { n: 4, r: 0.9 }); lying(c, S, 21.4, -243.4, 0.9, y, { r: 7, n: 6 }); lying(c, S, -14.6, -241.4, 0.5, y, { r: 6, n: 5 });
  for (const [x, z, w, d, h] of [[31.4, -221.6, 3, 2.6, 1.3], [-21.6, -229.4, 2.6, 2.6, 1.2], [25, -242, 4, 2, 1.2], [-14.6, -244.2, 3.6, 2, 1.1], [31.6, -235, 2.6, 2.4, 1.1], [-21.8, -212.8, 2.4, 2, 0.9]]) rubble(S, x, z, w, d, h, y, { tone: 0.62, n: round(w * d * 1.3) }); for (const [x, z, a] of [[31.6, -217.4, 0.5], [22.6, -244.4, 2], [-17, -242.4, 1]]) put(c, 'hallBlocks', x, z, a, 0.7, y);
  for (let i = 0; i < 26; i++) { const [x, z] = [[26, -217], [22, -240], [-12, -241], [22, -203]][i % 4], u = x + R(-3.4, 3.4), v = z + R(-2.6, 2.6); if (c.lay.shapeOf(u, v) === p) S.block(u, y + 0.06, v, R(0.8, 1.6), 0.16, R(0.7, 1.1), R(TAU), 0.66 * R(0.85, 1.1), { roll: R(-0.09, 0.09), pitch: R(-0.09, 0.09), b: 0.05 }); }
  // few candles, and those beside the stairs and the face: the rest is moonlight
  scatter(c, X, [[K.x + 0.9, K.y + 4.1, 5, 1.1], [K.x - 1.4, K.y + 5.2, 4], [-21.6, -225.4, 5, 1.1], [31.6, -230.4, 4], [28.4, -209, 3]], y);
  put(c, 'hallCandelabra', -22.2, -216.6, 0.4, 1.25, y); put(c, 'hallAltar', 31.2, -219.4, -H, 0.95, y); put(c, 'hallTable', -22.2, -227.2, H, 0.95, y);
  age(c, p, { each: 95 }); c.rock(S, 5, -223, 24, y - 6, 25, 0.8); c.rock(S, -14, -230, 15, y - 5, 26, 1.0); c.rock(S, 26, -220, 15, y - 5, 27, 1.0);
  S.part('adrift', () => { for (const [x, h, z, r] of [[-17, 3, -292, 3.4], [13, 9, -300, 1.6], [22, -2, -276, 2.6], [16, -9, -286, 4], [-30, -6, -282, 2.2], [82, 6, -232, 5], [68, -6, -212, 3], [60, 4, -226, 1.8], [56, -3, -240, 2.6]]) boulder(S, [x, h, z], [r, r * 0.8, r * 0.8], (R(900) | 0) + 9, [0.4, 0.42, 0.46]); });
  // the way to the step went straight on from here. Of its bridge there are the first stones, and the piers one behind the other on the line of brass, each a little higher than the last
  stump(S, 0, -255.2, 0, { arms: [0.9, 0], seed: 4 }); for (const s of SIDES) { S.post(s * 3.5, -254.6, { y: y - 0.3, h: 2.5, w: 0.95, yaw: 0, tone: FRONT }); for (let i = 0; i < 4; i++) { const r = R(0.1, 0.17); X.candle(s * 3.5 + [-0.24, 0.22, 0.02, 0.2][i], y + 2.2, -254.6 + [0.1, 0.2, -0.24, -0.16][i], r, r * R(3, 6)); } X.run(s * 3.5, y + 2.22, -254.04, [0, 1], 1.1, Array.from({ length: 5 }, (_, i) => [(i - 2) * 0.22, R(0.3, 1.1), 0.07]), { h: 0.16, deep: 0.5, out: 0.1, skin: 0.07, wide: 0.11, join: 0.62, cap: 1 }); c.w.halos.push([s * 3.5, y + 2.8, -254.6, 2.4, 0xffb050]); }
  c.w.lamps.push([0, y + 3, -255, 1.5, y, 0xffb060, 11]); lying(c, S, 0.6, -251.6, 1.5, y, { r: 3, n: 4, tone: 0.62 });
  stump(S, 0, -264.6, 0.3, { arms: [1.0, 0.82], seed: 1 }); stump(S, 0, -283.4, 2, { arms: [1.12, 0.84], seed: 2 }); stump(S, 0, -303, 3.9, { arms: [0.8, 1.1], seed: 3 });
  for (const [x, h, z, q, o] of [[-24, 1, -288, 0.5, { w: 9, h: 11, seed: 6 }], [76, -3, -240, -0.8, { w: 9, h: 8, seed: 5 }], [-74, -2, -236, 1.1, { w: 12, h: 13, seed: 9 }]]) islet(c, S, x, h, z, q, o);
}
// The aisles stayed up when the nave fell. An arcade stands along the edge of each, and its stairs go down between the piers.
// s is the side: the west one still has its outer wall, of the east one little is left
export function naveAisle(c, p) {
  const s = p.x < 0 ? -1 : 1, { S, X } = c.area('nave' + s), y = p.y, x = s * 23.6 + (s > 0 ? 10 : 0), ways = c.lay.B.filter((b) => b.a === c.lay.P.indexOf(p) || b.b === c.lay.P.indexOf(p)).map((b) => b.A[1]), open = (z) => ways.some((w) => abs(w - z) < 3);
  const inner = c.edge([x, s < 0 ? -211 : -209.2], [x, s < 0 ? -237 : -236.2], [s, 0], { y, room: p }), rough = broken(-1.2, 1.6, 12 + s), at = (u) => inner.at(u)[1];
  for (const e of c.edges(p.id)) {
    border(S, e, { y, tone: 0.62, w: 0.8 });
    if (e.n[0] * s < -0.9) { S.under(e, { y: y - 0.3, v: 0.95, down: 2, tone: 0.56, h: 0.6, w: 1.4 }); S.along(e, 0.62, y - 0.32, 0.32, 1.5, { tone: 0.72, piece: 2.1 }); continue; } // the wall under the arcade
    if (s < 0 && west(e)) { c.crag(S, e, y - 1, 1.2); storeys(c, S, X, e, { bay: 6.5, h1: 9, h2: 9, v: 1.0, r: 0.7, tone: 0.66, wax: 0.4, seed: 41, top: (u) => y + 16.6 - max(0, -226 - e.at(u)[1]) * 0.7 + rough(u), upper: () => 'window' }); continue; }
    if (s < 0) { c.sole(S, e, 1.1, { y, down: 5 }); c.crag(S, e, y - 1.4, 1); if (north(e)) wall(S, e, { y, v: 0.5, d: 0.9, tone: 0.5, top: broken(1.4, 6.5, 33, 1.7) }); else S.rail(e, { y, h: 1.25, v: 0.4, tone: 0.66, loose: true }); continue; }
    if (north(e)) { crumble(c, S, e, { tone: 0.6, much: 0.8 }); c.sole(S, e, 0.9, { y, down: 4 }); wall(S, e, { y, v: 0.4, d: 0.9, tone: 0.54, top: broken(0.4, 3.4, 35, 1.5) }); c.crag(S, e, y - 1.4, 1); continue; }
    parapet(c, S, X, e, { tone: FRONT, down: 6, wax: { every: 5, big: 1.1 }, posts: 5 });
  }
  for (const u of [-inner.L / 2, inner.L / 2]) { const [a, b] = inner.at(u, 0.1); S.block(a, y - 0.5, b, 2.8, 0.98, 2.6, 0, 0.6, { b: 0.05 }); }
  if (s < 0) storeys(c, S, X, inner, { bay: 6.5, h1: 10.6, h2: 10.6, v: 0.15, foot: false, tone: 0.8, seed: 3, rails: (z) => !open(z), statues: (i) => i === 1, top: ((f) => (u) => y + 21 - max(0, -222 - at(u)) * 0.75 + f(u))(broken(-2.6, 2.8, 52, 2.2)), upper: (i, n) => (i > n - 2 ? 'open' : 'window') });
  else storeys(c, S, X, inner, { bay: 6.75, h1: 10, h2: 9.6, v: 0.15, foot: false, tone: 0.8, seed: 5, rails: (z) => !open(z), top: (u) => { const z = at(u); return y + (z < -221.5 ? 19.4 + min(3, (-z - 221.5) * 0.35) : z < -216 ? 12.4 : 3.4) + rough(u); }, upper: () => 'open' });
  if (s < 0) {
    for (const [u, k] of [[-27.4, 0], [-28.6, 1]]) S.part('tomb', () => { const z = k ? -227.4 : -214.4; for (const [h, q, w, d] of [[0.15, 0.3, 3.2, 1.7], [0.7, 0.8, 2.7, 1.25], [1.2, 0.2, 3.1, 1.6], [1.38, 0.16, 2.6, 1.1]]) S.block(u, y + h, z, w, q, d, H, 0.6, { b: 0.05 }); c.solid(u, z, 1, 1.7, 0, { y, h: 1.5 }); });
    runner(S, [-29.6, -212.4], [-29.6, -235.6], 2.6, y, { tone: 0.6 }); rubble(S, -30.4, -235.2, 3, 2, 1.1, y, { n: 9, tone: 0.56 }); rubble(S, -31, -223.6, 2, 2.6, 0.9, y, { n: 7, tone: 0.56 });
    scatter(c, X, [[-31.4, -218.2, 4], [-26, -224.2, 4], [-31.4, -230.6, 4], [-26, -236, 3]], y); put(c, 'hallCandelabra', -31.2, -212.6, 0.4, 1.2, y); put(c, 'hallCandelabra', -25.6, -230.2, 0.4, 1.2, y); c.rock(S, -29, -224, 13, y - 6, 125, 1.2);
  } else {
    const Q = zone(c, 'nave-pier'); pier(S, Q.x, Q.y, { y, h: 6.2, r: 1.4, tone: 0.6, snapped: true, capital: false }); poured(X, Q.x, Q.y, { y, h: 5.8, r: 1.52, face: -0.5, wide: 1.9, seed: 5 }); bank(X, Q.x - 0.8, y, Q.y + 2.0, 4.2, 2.4, 0.6, 9, { size: 0.16 }); for (let i = 0; i < 4; i++) { const r = X.R(0.1, 0.17); X.candle(Q.x + X.R(-0.6, 0.6), y + 6.1, Q.y + X.R(-0.4, 0.6), r, r * X.R(3, 6), { on: 'wax' }); } c.blocks(Q.x, Q.y, 2, 6);
    rubble(S, 38.6, -234.6, 3.6, 2, 1.2, y, { n: 10, tone: 0.6 }); hole(c, S, 41.4, -224.4, 1.3, y); c.mark('crack', 39, -220, 8, { y }); scatter(c, X, [[43.4, -227.4, 4, 1.1], [36.4, -230.4, 4], [36.2, -210.6, 3]], y); put(c, 'hallCandelabra', 43.8, -219.6, -0.5, 1.25, y); c.rock(S, 40, -222, 11, y - 6, 126, 1.2);
  }
  age(c, p, { each: 60 });
}

/* ---------- the long wait ---------- */
// The far side of a covered walk, behind the arcade on the edge e: a floor out to it, a second row of piers and arches as high as they still stand, and the ribs that went across
function walk(c, S, X, e, { bay, h, r, tone, back, v = 6.4, front = 1.4 }) {
  const y = e.y, n = max(1, round(e.L / bay)), w = e.L / n, half = e.L / 2 + 1.4, [a, b] = [e.at(-half, v + 1.6), e.at(half, v + 1.6)], far = c.edge(a, b, [-e.n[0], -e.n[1]], { y }), ends = SIDES.map((s) => c.edge(e.at(s * half, front), e.at(s * half, v + 1.6), [-s * e.t[0], -s * e.t[1]], { y }));
  c.deck([e.at(-half, 0.2), e.at(half, 0.2), b, a].map(([x, z]) => [x, y - 0.012, z]), 'warm'); for (const f of [far, ...ends]) { S.along(f, 0, y - 0.26, 0.3, 0.7, { tone: 0.56 }); S.under(f, { y: y - 0.3, v: 0, down: 3.4, tone: 0.42, h: 0.86, w: 1.6 }); } c.crag(S, far, y - 1.2, 1.1);
  storeys(c, S, X, e, { bay, h1: h, h2: 4, v, r, deep: 1.4, tone, top: back, upper: () => 'blank', wax: 0, rails: true, foot: false, seed: 7 });
  for (let i = 0; i <= n; i++) { const u = -e.L / 2 + i * w, whole = back(u) > y + h - 0.2, [p, q] = [e.at(u, front), e.at(u, v)]; rib(S, [p[0], y + h - 0.5, p[1]], [q[0], y + h - 0.5, q[1]], { peak: y + h + 1.9, n: 9, w: 0.62, d: 0.6, tone: tone * 1.15, to: whole ? 1 : 0.34, stub: !whole }); }
}
// The way from one bridge to the other, worn by those who waited: one band of stones through the points P, which bends with them. Kerbs, a dark line inside each, and broad stones and lozenges by turns
function course(S, P, w, y, tone = 0.58) {
  const Q = []; for (let i = 0; i < P.length - 1; i++) { const [a, b, d, e] = [P[max(0, i - 1)], P[i], P[i + 1], P[min(P.length - 1, i + 2)]]; for (let k = 0; k < 12; k++) { const t = k / 12, f = (j) => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t ** 3); Q.push([f(0), f(1)]); } } Q.push(P.at(-1));
  const far = [0]; for (let i = 1; i < Q.length; i++) far.push(far[i - 1] + hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const L = far.at(-1), n = round(L / 1.9), l = L / n;
  const on = (t) => { let i = 1; while (i < Q.length - 1 && far[i] < t) i++; const k = (t - far[i - 1]) / (far[i] - far[i - 1]); return [0, 1].map((j) => Q[i - 1][j] + (Q[i][j] - Q[i - 1][j]) * k); };
  const line = (t) => { const a = on(max(0, t - 0.8)), b = on(min(L, t + 0.8)), k = hypot(b[0] - a[0], b[1] - a[1]), o = on(t), d = [(b[0] - a[0]) / k, (b[1] - a[1]) / k]; return (u) => [o[0] + d[1] * u, o[1] - d[0] * u]; };
  // a flag between two lines across the way: its joints run square to the bend, so that no wedge is left open
  const flag = (t0, t1, u0, u1, k) => { const A = line(t0 + 0.012), B = line(t1 - 0.012), g = new T.BoxGeometry(1, 0.12, 1), v = g.attributes.position; for (let i = 0; i < v.count; i++) { const f = v.getX(i) + 0.5, q = (v.getZ(i) > 0 ? B : A)(u0 + 0.012 + (u1 - u0 - 0.024) * f); v.setXYZ(i, q[0], v.getY(i), q[1]); } g.computeVertexNormals(); S.add(g, [0, y - 0.052 + S.R(-0.006, 0.006), 0], { tone: tone * k * S.R(0.88, 1.1), jit: 0.1 }); };
  const kerb = w * 0.16, dark = kerb * 0.55, mid = w / 2 - kerb - dark; S.part('paving', () => { for (let i = 0; i < n; i++) { const a = i * l, b = a + l, h = a + l / 2; for (const s of SIDES) { const F = (t0, t1, u, v, k) => flag(t0, t1, min(s * u, s * v), max(s * u, s * v), k); F(a, h, w / 2 - kerb, w / 2, 1.32); F(h, b, w / 2 - kerb, w / 2, 1.32); F(a, b, mid, mid + dark, 0.5); F(a, b, w / 2, w / 2 + 0.22, 0.5); if (i % 2) F(a, b, 0, mid, 0.96); }
    if (i % 2) continue; flag(a, b, -mid, mid, 0.62); const [x, z] = on(h), e = on(h + 0.3), q = min(2 * mid, l) * 0.66; S.block(x, y - 0.04, z, q, 0.12, q, atan2(e[0] - x, e[1] - z) + PI / 4, tone * 1.3, { b: 0.02, jit: 0.1 }); } });
}
export function benches(c, p) {
  const { S, X } = c.area('benches'), y = p.y, R = S.R;
  for (const e of c.edges(p.id)) {
    border(S, e, { y, tone: 0.6 }); if (e.L > 5 && !(e.x > 92 && e.n[0] > 0.6)) for (const [u, x, z, h] of seat(c, S, e, { from: -e.L / 2 + 1.6, to: e.L / 2 - 1.6, v: e.n[1] > 0.6 || e.n[0] < -0.6 ? -1.25 : -1.15 })) if (X.R() < 0.6) cluster(c, X, x + X.R(-0.5, 0.5), z, h + 0.01, { n: 2, wide: 0.2, size: 0.62, pool: 0, tall: 0.6 });
    if (e.n[1] < -0.7 && e.L > 8) { // two storeys, highest at the corner, and behind them the other side of the walk that they belonged to
      c.crag(S, e, y - 0.4, 1.1); const hi = (u) => (e.at(u)[0] - e.x) / (e.L / 2), crest = broken(-1.3, 1.5, 31, 1.5), peak = (u) => y + (hi(u) > 0.18 ? 20.4 : hi(u) > -0.22 ? 17.4 : hi(u) > -0.6 ? 13.6 : 11.3) + crest(u);
      storeys(c, S, X, e, { bay: 6.4, h1: 10, h2: 9.4, v: 1.4, r: 0.75, deep: 1.9, tone: 0.48, seed: 4, top: peak, upper: () => 'window', wax: 0.8 }); walk(c, S, X, e, { bay: 6.4, h: 10, r: 0.75, tone: 0.44, back: (u) => y + (hi(u) > 0.2 ? 12.4 : hi(u) > -0.2 ? 10.6 : hi(u) > -0.6 ? 6 : 3.2) + 0.7 * crest(u + 3) });
      const n = max(1, round(e.L / 6.4)); for (let i = 0; i < n; i++) { const w = e.L / n, o = w - 2.2; tracery(S, e, { u: -e.L / 2 + (i + 0.5) * w, y, w: o, spring: 10 - rise(o, 0.8) - 1.1, q: 0.8, foot: 0, v: 1.4, bar: 0.19, tone: 0.62, gone: i % 3 === 1 ? 0.5 : i % 3 === 2 ? 0.2 : 0 }); } continue; }
    if (e.n[0] > 0.6) { c.crag(S, e, y - 0.4, 1.1); const near = e.z < -305, hi = (u) => (-e.at(u)[1] + e.z) / (e.L / 2), crest = broken(-1.5, 1.5, 33, 1.5), peak = (u) => y + (near ? (hi(u) > 0.1 ? 17.6 : hi(u) > -0.45 ? 13.4 : 10) : 9.4) + crest(u);
      storeys(c, S, X, e, { bay: 6.8, h1: 8.4, h2: 8.6, v: 1.4, r: 0.72, deep: 1.9, tone: 0.48, seed: 2, top: peak, upper: () => 'window', wax: 0.8, statues: (i) => i % 3 === 1 }); if (near) walk(c, S, X, e, { bay: 6.8, h: 8.4, r: 0.72, tone: 0.44, back: (u) => y + (hi(u) > 0 ? 9.6 : 4.4) + 0.7 * crest(u + 3) }); continue; }
    if (e.n[1] > 0.6) { c.sole(S, e, 1.3, { y }); c.crag(S, e, y - 0.4, 1.1); wall(S, e, { y, v: 0.55, d: 0.9, tone: 0.5, top: ((f) => (u) => y + f(u))(broken(0.5, 2.0, 35, 2.2)) }); for (let i = 0, n = round(e.L / 8); i <= n; i++) { const [x, z] = e.at((i / max(1, n) - 0.5) * (e.L - 0.2), 0.4); if (c.once(x, z, 2)) pier(S, x, z, { y, h: i % 2 ? 1.6 : 2.3, r: 0.62, yaw: e.yaw, tone: 0.56, snapped: true, capital: false }); } continue; }
    plain(c, S, X, e, { tone: FRONT, wax: { every: 5 } });
  }
  S.post(53.6, -317.1, { y: y - 0.02, h: 1.82, w: 0.78, yaw: 0.9, tone: FRONT });
  // benches, each with the hollow that knees have worn in it, and what is left of a candle
  for (const id of ['bench-east', 'bench-north']) { const b = zone(c, id), long = max(b.w, b.h), up = b.h > b.w, e = c.edge(up ? [b.x, b.y - long / 2] : [b.x - long / 2, b.y], up ? [b.x, b.y + long / 2] : [b.x + long / 2, b.y], up ? [-1, 0] : [0, 1], { y });
    for (const [, x, z, h] of seat(c, S, e, { v: 0.1, gone: 0, wide: 2 })) if (X.R() < 0.65) cluster(c, X, x + X.R(-0.5, 0.5), z, h + 0.01, { n: 2, wide: 0.24, size: 0.7, pool: 0.32, tall: 0.6 }); for (let i = 0; i < 4; i++) cluster(c, X, ...e.at(X.R(-0.48, 0.48) * long, -1.75), y, { n: 2 + (X.R(3) | 0), size: 0.95 }); }
  // where they stood in line, from one bridge to the other
  const way = (P, off) => P.map(([x, z], i) => { const [a, b] = [P[max(0, i - 1)], P[min(P.length - 1, i + 1)]], l = hypot(b[0] - a[0], b[1] - a[1]); return [x + ((b[1] - a[1]) / l) * off, z - ((b[0] - a[0]) / l) * off]; }), P = [[60, -279.6], [63.6, -283], [66.6, -287], [68.6, -291.4], [69, -296], [68, -300.4]];
  for (const [off, a, b] of [[3.1, 0, 2], [3.1, 4, 6]]) queue(c, S, way(P, off).slice(a, b), y, { gone: 0 }); course(S, [[55.2, -274.5], [60.6, -280.4], [64.6, -285.8], [66.7, -291], [66.9, -296.4], [65.4, -301.6], [61.2, -306.2], [51.6, -312.2]], 4.2, y);
  graves(c, y, [[77, -276.4, 0.2], [80.6, -275.8, 0.2, 0], [84.2, -275.2, 0.2, 2], [86.6, -313, -0.1], [83, -313.4, -0.1, 1], [79.4, -313.6, -0.1], [75.8, -313.8, -0.1], [90, -290, 0.1], [90, -302, 0, 3], [59.4, -298, 0.6, 0], [56.6, -302, 0.6]]);
  hole(c, S, 74.6, -306.4, 1.6, y); hole(c, S, 88.6, -282.6, 1.7, y); hole(c, S, 62.4, -311.6, 1.4, y); for (const [x, z, k] of [[76, -288, 9], [86, -304, 8], [72, -312, 8], [82, -283, 7]]) c.mark('crack', x, z, k, { y });
  column(c, S, 93.2, -312.6, -2.2, y, { n: 4, r: 0.72 }); column(c, S, 71.4, -272.4, 1.2, y, { n: 3, r: 0.7 }); lying(c, S, 86.4, -270.6, 0.9, y, { r: 6, n: 5 }); lying(c, S, 64.4, -318.6, 0.5, y, { r: 6, n: 6 });
  rubble(S, 57, -273.4, 4, 2, 0.8, y, { n: 6 }); rubble(S, 93.6, -288.4, 2.4, 4, 1.2, y, { n: 9 }); rubble(S, 75.4, -319, 3.6, 2, 1.1, y, { n: 8 }); rubble(S, 80.2, -268.8, 4, 1.8, 0.9, y, { n: 7 });
  for (const [k, x, z, a, m] of [['hallCandelabra', 92.4, -283.6, 0.2, 1.15], ['hallCandelabra', 92.6, -307.6, 0.2, 1.15], ['hallCandelabra', 69.4, -320.6, 0.2, 1.15], ['hallTable', 65.6, -270.8, 0.3, 1], ['hallWorksTree', 90.4, -273.2, -0.7, 1.1], ['hallWorksTree', 57.4, -313.8, 0.8, 1.1], ['hallAltar', 91.6, -317.2, -0.7, 1], ['hallWickCandles', 52.8, -297, 1, 1.1], ['hallHeapBig', 87.4, -318.6, 0.4, 1], ['hallBasin', 73.4, -324.2, 0, 0.9]]) if (k !== 'hallBasin') put(c, k, x, z, a, m, y);
  scatter(c, X, [[55, -277, 4], [67.4, -273, 5], [93, -275, 5], [90, -320, 6], [51.4, -303, 5], [90.2, -292, 4]], y); void R;
  // what the line of those who waited comes from and goes to: the landings of both bridges, as wide as these are, and the carved floor beside it
  { const on = (x, z) => c.lay.shapeOf(x, z) === p; for (const [x, z, a] of [[55.4, -274.6, -0.751], [52.6, -312.8, 0.508 + PI]]) S.part('paving', () => { const d = [-sin(a), -cos(a)], t = [d[1], -d[0]]; for (const [v, long, k, n, W] of [[0.3, 0.9, 0.82, 7, 11], [1.02, 0.32, 0.34, 6, 11], [1.95, 1.3, 0.62, 6, 10.4], [2.8, 0.32, 0.34, 5, 9.6]]) for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * W, X0 = x - d[0] * v + t[0] * u, Z0 = z - d[1] * v + t[1] * u; if (on(X0, Z0)) S.block(X0, y - 0.03, Z0, W / n - 0.03, 0.12, long - 0.03, a, k * R(0.88, 1.1), { b: 0.02, jit: 0.1 }); } }); }
  rings(S, 79, -294, y, [[10.1, 0.34, 0.34, 1.8], [11.8, 1.6, 0.7, 1.9], [12.2, 0.34, 0.34, 1.8]], { keep: (x, z) => c.lay.shapeOf(x, z) === p && hypot(x - 64, z + 294) > 5, gone: 0.07 }); runner(S, [88.9 + 2.5, -294], [94.6, -294], 3.6, y, { tone: 0.56 }); runner(S, [79, -306.4], [79, -318.6], 3.6, y, { tone: 0.56 }); runner(S, [79, -281.6], [79, -269.2], 3.6, y, { tone: 0.56 });
  shades(c.w, y, [[89, -311, 20, 15, 1], [90, -279, 17, 14, 0.95], [64, -312, 17, 13, 0.9], [57.5, -290, 15, 17, 0.85], [70, -273.4, 14, 9, 0.8]]); warmths(c.w, y, [[86, -317, 22, 9, 1.3, 0.25], [91, -286, 11, 16, 1.1], [57, -277, 13, 10, 1.2], [56, -309, 13, 10, 1.2]]);
  for (const [x, z, a, w, h, k] of [[66.6, -325.6, 0.123, 7, 11, 2.4], [82.6, -323.7, 0.123, 8, 15, 3], [94.9, -318.2, -1.27, 7, 10, 2.2], [98.9, -305.4, -1.27, 7, 9, 2.6]]) uplight(c.w, x, y, z, w, h, a, { power: k });
  // light from below on some of the piers of the arcade; the bays between them stay dark
  for (const [x, z] of [[67, -322.6], [83, -321], [93.4, -309]]) { c.w.lamps.push([x, y + 1.6, z, 2.1, y, 0xffa850, 10]); cluster(c, X, x, z - 0.2, y, { n: 8, size: 1.2, pool: 1.1 }); }
  lampFloor(c, 79, y, -294, 9, 'alms', 1.15); age(c, p, { each: 85, keep: [[79, -294, 9]] }); c.rock(S, 74, -296, 27, y - 6, 28, 0.9); c.rock(S, 88, -304, 15, y - 6, 29, 1.2); islet(c, S, 112, -4, -322, -0.7, { w: 11, h: 12, seed: 8, kind: 3 }); islet(c, S, 78, -6, -346, 0.1, { w: 10, h: 10, seed: 13 });
}

/* ---------- the ledges outside, and the way that costs nothing ---------- */
export function buttress(c, p) {
  const { S, X } = c.area('ledge'), y = p.y, tone = NIGHT.map((v) => v * 1.1); for (const e of c.edges(p.id)) { border(S, e, { y, tone: 0.54, w: 0.8 }); plain(c, S, X, e, { posts: 5 }); }
  // What the arches overhead hold up: a wall of the cathedral with its windows, on the rock that it was built on, and a pier for each of them
  const e = c.edge([-66.5, -250], [-66.5, -294], [1, 0], { y: y - 3 }), Y = y - 3, rough = broken(-3.4, 1.6, 29, 2.4); c.deck([[-56.6, Y, -248], [-68.8, Y, -248], [-68.8, Y, -296.4], [-56.6, Y, -296.4]], 'dim');
  for (const f of [c.edge([-56.6, -248], [-56.6, -296.4], [-1, 0], { y: Y }), c.edge([-68.8, -248], [-68.8, -296.4], [1, 0], { y: Y }), c.edge([-56.6, -248], [-68.8, -248], [0, -1], { y: Y }), c.edge([-56.6, -296.4], [-68.8, -296.4], [0, 1], { y: Y })]) { S.under(f, { y: Y - 0.02, v: 0.1, down: 3.4, tone: 0.42, h: 0.86, w: 1.6 }); c.crag(S, f, Y - 0.6, 1.2); }
  storeys(c, S, X, { ...e, room: p }, { bay: 11, h1: 13, h2: 9, v: 0.2, r: 1.0, deep: 1.7, tone: 0.44, wax: 0.4, rails: false, seed: 2, top: (u) => Y + 21.5 - abs(u) * 0.2 + rough(u), upper: () => 'window' });
  for (const [z, whole] of [[-261, true], [-272, true], [-283, false]]) { const x = -58.6, h = 11.5; pier(S, x, z, { y: Y, h, r: 1.25, tone, n: 8 }); S.block(x, Y + h + 1.1, z, 3.2, 2.2, 3, 0, NIGHT); S.add(turned([[1.8, 0], [0.12, 4.4], [0, 4.5]], 4), [x, Y + h + 2.2, z], { r: [0, PI / 4, 0], tone: NIGHT }); // each arch leans from its pier up against the wall
    for (const [k, w] of [[0, 1.1], [3.4, 0.7]]) flying(S, [x - 0.9, Y + h - 0.4 - k, z], [-65.6, Y + h + 4.4 - k, z], { w, d: 1.0, tone, whole }); if (!whole) rubble(S, x - 3.6, z + 0.6, 4, 2.4, 1.6, Y, { n: 12, tone: 0.5 }); }
  put(c, 'hallLantern', -51, -274, 0, 1, y); put(c, 'hallTitheRackUnlit', -46, -277.2, PI, 1, y); statue(c, S, 'hallSoulCherub', -50.6, -269.6, y, 0.9, { k: 1.2, plinth: 0.9, wide: 1.1, tone: 0.5 }); rubble(S, -41.6, -268.6, 2.2, 1.6, 0.7, y, { n: 6, tone: 0.5 }); column(c, S, -42.6, -276.2, -1.2, y, { n: 2, r: 0.55, tone: 0.5, head: false });
  hole(c, S, -47.6, -268.2, 1.0, y, { tone: 0.5 }); graves(c, y, [[-46, -272.2, 0.3]]); age(c, p, { each: 40 }); c.rock(S, -46, -272, 8.4, y - 4.6, 71, 1.5); c.rock(S, -62.6, -272, 14, Y - 5, 72, 1.2); c.rock(S, -62.6, -258, 9, Y - 4, 74, 1.4); c.rock(S, -62.6, -287, 9, Y - 4, 76, 1.4);
}
// Half an arch that leans against a wall: from its pier at a, up to b. It carries a sloping back. Not whole: it has snapped a little way out
export function flying(S, a, b, { w, d, tone, whole = true }) {
  const L = b[0] - a[0], n = 9, at = (t) => [a[0] + L * t, a[1] + (b[1] - a[1]) * sin((t * PI) / 2) ** 0.8, a[2]]; S.part('flyer', (of) => { if (S.fit) { S.fit.feet.push({ what: 'flyer', of, p: at(0), snapped: false, reach: 0.4 }); if (whole) S.fit.feet.push({ what: 'flyer', of, p: at(1), snapped: false, reach: 0.4 }); }
    for (let i = 0; i < n * (whole ? 1 : 0.4); i++) { const p = at(i / n), q = at((i + 1) / n), l = hypot(q[0] - p[0], q[1] - p[1]); S.block((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, a[2], l + 0.05, d, w, 0, tone, { roll: atan2(q[1] - p[1], q[0] - p[0]), b: 0.07 }); } });
}
export function perch(c, p) {
  const { S, X } = c.area('ledge'), y = p.y, WOOD = [0.3, 0.24, 0.19]; for (const e of c.edges(p.id)) if (e.L > 0.5) { c.sole(S, e, 0.7, { y, down: 5, tone: 0.42 }); S.rail(e, { y, h: 1.2, tone: NIGHT, loose: true }); }
  // a seat that follows the rail, and what is left of the frame that the bell hung in
  for (let i = 0; i < 7; i++) { const a = -H - 0.62 + i * 0.21, q = p.r + 0.35, x = p.x + sin(a) * q, z = p.z + cos(a) * q; S.block(x, y + 0.28, z, q * 0.21 - 0.04, 0.56, 0.9, a, 0.5, { b: 0.05 }); S.block(x, y + 0.64, z, q * 0.21 - 0.02, 0.18, 1.15, a, 0.6, { b: 0.05 }); S.solid(x, z, q * 0.105, 0.55, a, { y, h: 0.8 }); }
  const fx = p.x + 0.6, fz = p.z - 6.2, post = (x, h, lean) => { S.part('frame', () => { S.block(x, y + 0.2, fz, 1.5, 0.4, 1.5, 0, 0.5); S.block(x, y + 0.4 + h / 2, fz, 0.55, h, 0.55, 0.05, WOOD, { b: 0.05 }); for (const s of SIDES) S.block(x, y + 1.05, fz + s * 0.72, 0.28, 1.9, 0.28, 0, WOOD, { pitch: -s * 0.72, b: 0.04 }); void lean; }); S.solid(x, fz, 0.7, 0.9, 0, { y, h: 2 }); };
  post(fx - 2.4, 5.4); post(fx + 2.4, 2.6); S.part('frame', () => { S.block(fx - 1.7, y + 5.95, fz, 3.4, 0.5, 0.5, 0, WOOD, { roll: -0.05, b: 0.05 }); S.block(fx - 1.6, y + 5.1, fz, 1.6, 0.26, 0.26, 0, WOOD, { roll: 0.8 }); S.block(fx + 2.9, y + 0.3, fz + 2.2, 3.0, 0.48, 0.5, 0.5, WOOD, { b: 0.05 }); });
  S.part('rope', () => { S.add(cyl(0.05, 0.05, 2.5, 6), [fx - 0.7, y + 4.5, fz], { tone: [0.42, 0.34, 0.23] }); S.add(new T.SphereGeometry(0.1, 7, 6), [fx - 0.7, y + 3.2, fz], { tone: [0.42, 0.34, 0.23] }); }); for (const [r, h] of [[0.52, 0.08], [0.46, 0.2], [0.5, 0.32], [0.34, 0.4]]) S.add(new T.TorusGeometry(r, 0.075, 6, 18).rotateX(H), [fx - 3.9, y + h, fz + 1.4], { tone: [0.42, 0.34, 0.23] });
  bell(S, fx + 0.5, fz + 1.5, y, 0.6, 1.35); c.mark('crack', fx + 0.4, fz + 1.6, 6, { y, n: 0 });
  put(c, 'hallLantern', p.x + 7.4, p.z + 3.4, 0, 1, y); cluster(c, X, p.x - 5.6, p.z + 5.4, y, { n: 4 }); cluster(c, X, p.x - 6.4, p.z - 1.6, y, { n: 3 }); put(c, 'hallBarrel', p.x + 7.2, p.z - 3.4, 0.4, 1, y); rubble(S, p.x + 5, p.z + 6, 2, 1.4, 0.6, y, { n: 5, tone: 0.5 });
  c.mark('rose', p.x, p.z + 1.4, 7, { y, yaw: 0.3 }); age(c, p, { each: 45 }); c.rock(S, p.x, p.z, 10.4, y - 4.6, 73, 1.6); islet(c, S, -66, -2, -322, 0.9, { w: 9, h: 9, seed: 10 });
}
export function step(c, p) {
  const { S, X } = c.area('step'), y = p.y; for (const e of c.edges(p.id)) { border(S, e, { y, tone: 0.62 }); parapet(c, S, X, e, { down: 6, wax: { every: 3.8, big: 1.1 } }); } brass(S, [0, -326], [0, -350.8], y, 0.6); runner(S, [0, -325.6], [0, -350.8], 8, y, { tone: 0.6 });
  // two long rows of dips, worn by knees
  for (const s of SIDES) for (let i = 0; i < 9; i++) for (const q of SIDES) S.add(new T.CircleGeometry(0.24, 14).rotateX(-H).scale(0.8, 1, 1.35), [s * 2.3 + q * 0.29, y + 0.03, -329 - i * 2.2], { tone: 0.44, jit: 0.04 });
  for (const s of SIDES) { put(c, 'hallCandelabra', s * 6.8, -348.2, 0, 1.2, y); pier(S, s * 12.2, -331.6, { y, h: s < 0 ? 3.4 : 1.6, r: 0.8, tone: 0.62, snapped: true, capital: false }); pier(S, s * 12.4, -344.6, { y, h: 2.6, r: 0.8, tone: 0.62, snapped: true, capital: false }); put(c, s < 0 ? 'hallAltar' : 'hallTable', s * 12.2, -338, -s * H, 1, y); } column(c, S, 10.4, -331.4, -2.0, y, { n: 2, r: 0.65, head: false });
  scatter(c, X, [[-8.4, -347, 6, 1.1], [8.4, -347, 6, 1.1], [-10.4, -335, 4], [10.6, -341, 4], [-6.6, -328.6, 4], [7, -327.6, 4]], y); graves(c, y, [[-6.6, -333], [6.6, -334], [-6.6, -341.6], [6.6, -342.4]]); hole(c, S, -9.8, -342.8, 1.2, y); age(c, p, { each: 60 });
  c.rock(S, p.x, p.z, 14.5, y - 5.4, 75, 1.2); islet(c, S, 40, -2, -352, -0.5, { w: 10, h: 12, seed: 11 }); islet(c, S, -44, 0, -356, 0.5, { w: 11, h: 11, seed: 16, kind: 1 });
}
export function paupers(c, p) {
  const { S, X } = c.area('paupers'), y = p.y, R = S.R;
  for (const e of c.edges(p.id)) {
    border(S, e, { y, tone: 0.42 });
    if (e.n[0] > 0.3 || (e.n[1] > 0.6 && e.x > 40)) {
      c.crag(S, e, y - 1.6, 1.0);
      if (e.n[1] > 0.6) { c.sole(S, e, 1.7, { y, tone: 0.36 }); wall(S, e, { y, v: 0.9, d: 1, tone: NIGHT, top: ((f) => (u) => y + f(u))(broken(0.6, 2.2, 43, 2)) }); ends(c, X, e, y); continue; }
      storeys(c, S, X, e, { bay: 6, h1: 6.8, h2: 2, v: 1.3, r: 0.66, tone: 0.4, top: ((f) => (u) => y + 6.2 + f(u))(broken(-3.6, 1.6, 41)), upper: () => 'blank', wax: 0, rails: false }); // low walls between the piers, with a ledge that is full of ends of candles
      const n = max(1, round(e.L / 6)); for (let i = 0; i < n; i++) { const w = e.L / n, u = -e.L / 2 + (i + 0.5) * w, g = c.part(e, u - w / 2 + 0.7, u + w / 2 - 0.7), h = 1.2 + ((i * 7) % 3) * 0.5; wall(S, g, { y, v: 1.3, d: 0.9, tone: 0.42, top: y + h }); const q = 0.52 * round(h / 0.52 - 0.05); S.along(g, 0.95, y + 0.62, 0.16, 0.9, { tone: 0.5 }); for (let a = -g.L / 2 + 0.3; a < g.L / 2 - 0.2; a += X.R(0.1, 0.42)) { const [x, z] = g.at(a, 0.66 + X.R(-0.1, 0.14)); X.candle(x, y + 0.78, z, X.R(0.035, 0.06), X.R(0.05, 0.16), { flow: false, burn: X.R() < 0.45, on: 'wax' }); } void q; } ends(c, X, e, y); continue;
    }
    crumble(c, S, e, { tone: 0.42, much: 1.3 }); S.under(e, { y: y - 1.8, v: -0.1, down: 3.6, tone: 0.32, h: 0.86, w: 1.6 }); c.crag(S, e, y - 2, 1); if (e.L > 6 && e.n[0] < -0.3) for (let i = 0, n = round(e.L / 6); i < n; i++) { const [x, z] = e.at(((i + 0.5) / n - 0.5) * e.L, -1.4); pier(S, x, z, { y, h: R(1.2, 3.6), r: 0.75, yaw: e.yaw, tone: 0.44, snapped: true, capital: false }); rubble(S, ...e.at(((i + 0.5) / n - 0.5) * e.L + 2.4, -1.5), 2.4, 1.6, 0.7, y, { yaw: e.yaw, n: 6, tone: 0.42 }); }
  }
  for (const [x, z, h] of [[38.6, -113.4, 5.4], [38.6, -127.6, 3.4], [49, -120.6, 1.6]]) { pier(S, x, z, { y, h, r: 0.85, tone: 0.46, snapped: true, capital: false }); c.blocks(x, z, 1, y + h); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + X.R(0.3), k = 1.13 / max(abs(sin(a)), abs(cos(a))); X.candle(x + sin(a) * k, y + 0.45, z + cos(a) * k, X.R(0.04, 0.06), X.R(0.05, 0.14), { flow: false, burn: X.R() < 0.4, on: 'wax' }); } c.mark('drops', x, z, 4, { y }); }
  column(c, S, 47.6, -123.8, 0.9, y, { n: 4, r: 0.78, tone: 0.46 }); column(c, S, 37.6, -105.6, 2.4, y, { n: 3, r: 0.7, tone: 0.44 }); lying(c, S, 33.4, -119, 0.4, y, { r: 6, n: 7, tone: 0.48 }); lying(c, S, 43.6, -133.4, 1.1, y, { r: 5, n: 6, tone: 0.48 }); lying(c, S, 45, -107.4, 2.6, y, { r: 5, n: 4, tone: 0.48 });
  hole(c, S, 33.6, -127, 1.9, y, { tone: 0.44 }); hole(c, S, 45.4, -114.6, 1.4, y, { tone: 0.44 }); hole(c, S, 50.4, -130.4, 1.6, y, { tone: 0.44 }); hole(c, S, 40.6, -134.6, 1.2, y, { tone: 0.44 });
  // nobody was laid here under a slab of his own: names scratched side by side
  graves(c, y, [[43.6, -122, 0.1, 2], [43.4, -127.8, 0.1, 2], [54, -124, -0.2, 2], [35, -112.6, 0.1, 2]]);
  // a dark niche behind the chest
  { const q = c.lay.chests.find((k) => k.parent === 'paupers'), e = c.edge([q.x + 0.2, q.y - 2.2], [q.x + 3.4, q.y + 1.8], [-0.78, 0.62], { y }); void e; for (const [a, b, h] of [[-0.6, -2.0, 2.2], [1.6, -1.4, 2.8]]) { S.block(q.x + a, y + h / 2, q.y + b, 1.1, h, 0.9, 0.3, 0.42, { b: 0.08 }); S.solid(q.x + a, q.y + b, 0.55, 0.45, 0.3, { y, h }); } S.block(q.x + 0.5, y + 2.36, q.y - 1.7, 3.2, 0.42, 1.2, 0.3 - 0.26, 0.46, { roll: 0.24, b: 0.08 }); }
  for (const [k, x, z, a, m] of [['hallRack', 55.0, -120, -H, 1], ['hallRack', 35.4, -133, 2.6, 1], ['hallTub', 46.8, -103.6, 0.2, 0.8], ['hallHeap', 41.6, -117.6, 1, 0.8], ['hallHeap', 52.4, -126.6, 2, 0.8], ['hallTitheRackUnlit', 49.6, -105.8, 0.2, 1]]) put(c, k, x, z, a, m, y);
  // bowls for alms
  for (const [x, z] of [[41, -112], [41.8, -112.6], [36.2, -123.4], [51.6, -117.4], [46.6, -129.6], [47.4, -129.2]]) S.add(turned([[0.12, 0], [0.24, 0.04], [0.36, 0.2], [0.34, 0.22], [0.2, 0.1], [0, 0.08]], 12), [x, y, z], { tone: [0.42, 0.28, 0.16] });
  rubble(S, 36, -136, 4, 2.4, 1.1, y, { n: 9, tone: 0.42 }); rubble(S, 47, -101.8, 3, 1.8, 0.8, y, { n: 7, tone: 0.42 }); rubble(S, 53, -132, 2.6, 2, 0.9, y, { n: 7, tone: 0.42 }); age(c, p, { each: 50 });
  c.rock(S, 44, -120, 18, y - 5, 81, 1.0); islet(c, S, 78, -3, -112, -1.1, { w: 11, h: 9, seed: 17 }); islet(c, S, 70, -6, -148, -0.8, { w: 9, h: 8, seed: 19 });
}
// ends of candles no larger than a thumb, in clumps along the foot of a wall
function ends(c, X, e, y) { for (let u = -e.L / 2 + 0.6; u < e.L / 2 - 0.4; u += X.R(1.2, 2.8)) { for (let i = 0, n = 2 + X.R(7); i < n; i++) { const [x, z] = e.at(u + X.R(-0.4, 0.4), -0.2 + X.R(-0.35, 0.2)); X.candle(x, y + 0.02, z, X.R(0.035, 0.055), X.R(0.05, 0.14), { flow: false, burn: X.R() < 0.6 }); } c.mark('drops', ...e.at(u, -0.4), 1.8, { y }); } }
export function fragment(c, p) {
  const { S, X } = c.area('paupers'), y = p.y; for (const e of c.edges(p.id)) { S.under(e, { y: y - 0.3, v: -0.25, down: 1.8, tone: 0.4, h: 0.86, w: 1.6 }); crumble(c, S, e, { tone: 0.46, much: 1.2 }); c.crag(S, e, y - 0.6, 0.8); }
  pier(S, 50.2, -163.4, { y, h: 3.2, r: 0.8, tone: 0.46, snapped: true, capital: false }); column(c, S, 48.8, -163.8, -2.4, y, { n: 4, r: 0.72, tone: 0.46 }); lying(c, S, 46.6, -174.6, -1.2, y, { r: 5, n: 5, tone: 0.48 }); hole(c, S, 41.2, -167.4, 1.3, y, { tone: 0.46 }); rubble(S, 49.6, -171.4, 2.4, 2, 0.9, y, { n: 7, tone: 0.46 }); put(c, 'hallHeap', 45, -161, 1, 0.8, y);
  scatter(c, X, [[48, -161.6, 3, 0.8], [38.6, -170.6, 3, 0.8], [51, -168.6, 3, 0.8]], y); graves(c, y, [[45, -168.4, 0.3, 2]]); age(c, p, { each: 45 }); c.rock(S, p.x, p.z, 9.2, y - 1.6, 83, 1.2);
  S.part('adrift', () => { for (const [x, h, z, r] of [[60, -1.6, -170, 1.6], [62, 1.4, -178, 0.9], [31, -3, -176, 1.4], [57.4, -4, -184, 2.2]]) boulder(S, [x, h, z], [r, r * 0.6, r * 0.8], round(x * 7), [0.4, 0.41, 0.44], { detail: 5 }); for (const [x, h, z, a] of [[59, 0.6, -166, 0.4], [30.6, -0.8, -170.4, 1.1]]) S.block(x, h, z, 1.8, 0.34, 1.4, a, 0.46, { roll: 0.2, pitch: 0.12, b: 0.07 }); });
}
export function spare(c, p) {
  const { S, X } = c.area('spare'), y = p.y, R = X.R;
  for (const e of c.edges(p.id)) {
    c.sole(S, e, 1.5, { y, down: 6, tone: 0.42 }); border(S, e, { y, tone: 0.56 }); const low = e.n[1] > 0.35, gate = e.n[0] > 0.8; wall(S, e, { y, v: 0.75, d: 0.9, tone: 0.46, top: gate ? ((u) => { const z = abs(e.at(u, 0.75)[1] + 167); return y + 7 - max(0, z - 3.4) * (e.at(u, 0.75)[1] > -167 ? 1.6 : 0.4); }) : low ? y + 1.3 : y + 7.2 + sin(e.x * 3) * 0.5, from: -e.L / 2 - 0.75 * (e.miter?.[0] ?? 0), to: e.L / 2 + 0.75 * (e.miter?.[1] ?? 0), w: 1.05 });
    if (!low && !gate) { S.along(e, 0.1, y + 1.2, 0.18, 1.1, { tone: 0.6 }); S.along(e, 0.3, y, 1.2, 0.5, { tone: 0.44 }); if (R() < 0.85) shelf(c, X, e, 0, -0.1, y + 1.38, e.L, { n: 5, size: 0.9, drip: 0.6 }); }
  }
  { const e = c.edge([p.x + 12.6, -164], [p.x + 12.6, -170], [-1, 0], { y }), o = { u: 0, y, w: 4.3, spring: 3.4, q: 0.8, v: 0.6 }; jambs(S, e, { ...o, orders: 2, t: 0.34, deep: 1.4, tone: 0.56 }); arch(S, e, { ...o, orders: 2, t: 0.34, deep: 1.4, tone: 0.6 }); }
  // more flames than there are names
  for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, q = R(8.6, 10.6), x = p.x + sin(a) * q, z = p.z + cos(a) * q; if (x > p.x + 6 && abs(z - p.z) < 3.2) continue; cluster(c, X, x, z, y, { n: 6 + (R(5) | 0), wide: 1.0, size: 0.95, tall: 1.2 }); }
  for (const [x, z, w] of [[-111.6, -171, 3.4], [-111, -162.6, 3.4], [-104, -157.4, 4]]) bank(X, x, y, z, w, 2, 0.9, 16, { size: 0.13 }); c.w.lamps.push([p.x, y + 2.6, p.z, 1.2, y, 0xffb765, 12]); wisp(c, p.x, y + 13, p.z - 6, 8, 14, 0.2, 0.1);
  c.mark('rose', p.x, p.z, 9, { y, yaw: 0 }); for (let i = 0; i < 7; i++) c.mark(i % 2 ? 'soot' : 'drops', p.x + R(-8, 8), p.z + R(-8, 8), R(4, 7), { y }); c.rock(S, p.x, p.z, 13, y - 5.4, 85, 1.2);
}
export function lookout(c, p) {
  const s = p.x < 0 ? -1 : 1, { S, X } = c.area('arcade' + s), y = p.y; for (const e of c.edges(p.id)) { border(S, e, { y, tone: 0.6, w: 0.8 }); parapet(c, S, X, e, { down: 9, wax: { every: 5 } }); if (e.n[0] * s > 0.95) { const w = e.L; seat(c, S, e, { from: -w / 2 + 0.8, to: w / 2 - 0.8, gone: 0 }); } }
  put(c, 'hallCandelabra', p.x + s * 5, p.z - 4.4, 0, 1.15, y); for (const [a, b, h] of [[5.0, 4.0, s < 0 ? 4.6 : 1.8], [-4.8, 4.2, 1.6]]) pier(S, p.x + s * a, p.z + b, { y, h, r: 0.7, tone: 0.6, snapped: true, capital: false }); rubble(S, p.x - s * 3.4, p.z + 5, 2, 1.4, 0.6, y, { n: 5 }); scatter(c, X, [[p.x - s * 5.2, p.z - 4.4, 5], [p.x + s * 4.4, p.z + 5, 4]], y); graves(c, y, [[p.x, p.z + 0.4, 0]]); age(c, p, { each: 45 }); c.rock(S, p.x, p.z, 8.6, y - 8, 87 + s, 1.6);
}
// where the two ways on begin: furnace light from below on one side, a row of lanterns on the other
export function door(c, p) {
  const s = p.x < 0 ? -1 : 1, { S, X } = c.area('door' + s), y = p.y, tone = 0.56;
  for (const e of c.edges(p.id)) {
    border(S, e, { y, tone: 0.56, w: 0.8 }); if (!(e.n[0] * s > 0.5)) { parapet(c, S, X, e, { down: 6, wax: { every: 5 } }); continue; }
    // a wall with the way out in its middle, and a wing on either side
    c.sole(S, e, 2.1, { y, down: 6, tone: 0.42 }); const mid = e.n[0] * s > 0.95, o = { u: 0, y, w: 4.6, spring: 4.2, q: 0.8, v: 0.95 }, hole_ = within(o.w, o.spring, o.q, 0.9), low = broken(-0.7, 0.9, 61 + s + round(e.z), 1.8), side = e.n[1] > 0;
    wall(S, e, { y, v: 1.0, d: 1.2, tone: 0.48, from: -e.L / 2 - (e.miter?.[0] ?? 0), to: e.L / 2 + (e.miter?.[1] ?? 0), top: (u) => y + (mid ? 10.2 : side ? 1.7 : 6.4) + low(u), hole: mid ? (u, q) => hole_(u, q - y) : undefined });
    if (mid) { arch(S, e, { ...o, orders: 3, t: 0.36, deep: 1.7, tone }); jambs(S, e, { ...o, orders: 3, t: 0.36, deep: 1.7, tone }); }
    else if (!side) statue(c, S, 'hallSoulSaint', ...e.at(0, -1.2), y, e.yaw, { k: 1.05, tone: 0.5 }); else cluster(c, X, ...e.at(0, -1), y, { n: 5 });
  }
  // the way on: down into the light on one side, level on the other, step after step on the rock that carries them
  for (let i = 0; i < 8; i++) { const x = p.x + s * (10.7 + i * 1.75), q = s < 0 ? y - 0.35 - i * 0.6 : y - 0.12, w = 4.6; S.block(x, q - 0.6, p.z, 1.8, 1.2, w, 0, 0.5, { b: 0.07 }); S.block(x, q - 1.9, p.z, 1.9, 1.6, w - 0.8, 0, 0.36, { b: 0.1 }); if (s > 0 && i % 2 === 1) for (const t of SIDES) put(c, 'hallLantern', x, p.z + t * 1.8, 0, 0.9, q); if (s < 0 && i % 3 === 1) for (const t of SIDES) S.block(x, q + 0.5, p.z + t * 2.1, 0.8, 1.1, 0.5, 0, 0.5, { b: 0.06 }); }
  for (const [k, r] of [[3, 4.4], [9, 5]]) c.rock(S, p.x + s * (9 + k), p.z, r, y - (s < 0 ? 2.6 + k * 0.28 : 1.6), 95 + k + s, 1.3);
  if (s < 0) { mist(c, p.x - 15, y - 6, p.z - 3, 40, 20, 0x9a5a28, 0.42); c.w.lamps.push([p.x - 11, y - 0.4, p.z, 1.3, y - 3, 0xffa35c, 15], [p.x - 7.4, y + 1.4, p.z, 0.55, y, 0xffb070, 9]); c.w.halos.push([p.x - 19, y - 2, p.z, 10, 0xff8a3a]); wisp(c, p.x - 14, y + 8, p.z - 3, 9, 20, 0.32, 0.12); wisp(c, p.x - 18, y + 4, p.z + 2, 8, 16, 0.24, -0.1); }
  runner(S, [p.x - s * 7.6, p.z], [p.x + s * 7.6, p.z], 4, y, { tone: 0.56 }); graves(c, y, [[p.x - s * 2, p.z - 4, H], [p.x + s * 2, p.z + 4, H]]); rubble(S, p.x - s * 3, p.z + 5.4, 2.4, 1.4, 0.7, y, { n: 6 }); put(c, s < 0 ? 'hallHeapBig' : 'hallWickCandles', p.x - s * 3.6, p.z - 5.2, 0.4, 1, y); age(c, p, { each: 45 }); c.rock(S, p.x, p.z, 8.8, y - 5, 91 + s, 1.5);
}

// What there is to find. The plan says where
export function chests(c) { for (const q of c.lay.chests) { const p = c.lay.at(q.parent) ?? c.lay.P[c.lay.room(q.x, q.y)], g = chestMesh(true); g.position.set(q.x, p.y, q.y); g.rotation.y = atan2(p.x - q.x, p.z - q.y); g.scale.setScalar(1.15); c.w.g.add(g); c.solid(q.x, q.y, 0.8, 0.6, g.rotation.y, { y: p.y, h: 1.2 }); } }

/* ---------- the ways between them ---------- */
export function bridge(c, b) { const { S, X } = c.area('step'); c.paved(b); for (const e of c.sides(b)) { if (e.slope) { c.banister(S, e, { tone: 0.6 }); continue; } parapet(c, S, X, e, { down: 4.4, wax: { every: 3.9, big: 1.1 } }); } arches(c, S, b, 8); }
// A clustered pier that fell from one room to the next, foot and capital and all: one walks on its flank, over the joints of its drums
function toppled(c, S, b) {
  const yaw = atan2(b.d[0], b.d[1]), W = b.w, h = (t) => { const P = b.parts.find((q) => t >= q[0] - 0.01 && t <= q[1] + 0.01) ?? b.parts[0]; return P[2] + ((P[3] - P[2]) * (t - P[0])) / (P[1] - P[0]); }, at = (t, f) => [b.A[0] + b.d[0] * t - b.d[1] * f, b.A[1] + b.d[1] * t + b.d[0] * f];
  const cuts = [b.s0]; for (const [t0, t1] of b.parts) { const a = max(t0, b.s0), z = min(t1, b.s1), n = max(1, round((z - a) / 2.7)); if (z - a > 0.2) for (let i = 1; i <= n; i++) cuts.push(a + ((z - a) * i) / n); }
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i], z = cuts[i + 1], t = (a + z) / 2, y = h(t), flat = abs(h(z - 0.02) - h(a + 0.02)) < 0.02, k = 0.58 * S.R(0.92, 1.08), first = i === 0, last = i === cuts.length - 2;
    if (!flat) { for (const s of SIDES) for (let j = 0; j < 3; j++) { const [x, q] = at(a + ((z - a) * (j + 0.5)) / 3, s * (W + S.R(0, 0.35))); S.block(x, h(a + ((z - a) * (j + 0.5)) / 3) - 0.55, q, S.R(0.9, 1.5), S.R(1.5, 2.1), (z - a) / 3 + S.R(0.1, 0.4), yaw + S.R(-0.12, 0.12), k * S.R(0.85, 1.1), { roll: S.R(-0.1, 0.1), b: 0.12 }); } const [x, q] = at(t, 0); S.block(x, y - 2.6, q, 2 * W - 0.4, 3.6, z - a + 0.1, yaw, k * 0.7, { b: 0.15 }); continue; }
    S.part('drum', () => {
      for (let j = 0; j < 7; j++) { const f = ((j + 0.5) / 7 - 0.5) * 2 * (W - 0.05), A = first ? c.meets(b, f, 0) + 0.1 : a, Z = last ? c.meets(b, f, 1) - 0.1 : z; if (Z - A < 0.3) continue; const [x, q] = at((A + Z) / 2, f); S.block(x, y - 0.17 + (j % 2 ? 0 : 0.03), q, (2 * W) / 7 - 0.02, 0.4, Z - A - 0.03, yaw, k * (j % 2 ? 0.88 : 1.04), { b: 0.05, jit: 0.08 }); }
      const [x, q] = at(t, 0); S.add(new T.CylinderGeometry(W * 0.96, W * 0.96, z - a - 0.08, 18).rotateX(H).scale(1, 0.62, 1), [x, y - W * 0.6 - 0.3, q], { r: [0, yaw, 0], tone: k * 0.8, jit: 0.1 });
      for (const s of SIDES) for (const [f, dn, r] of [[W + 0.05, 0.12, 0.62], [W + 0.42, 1.25, 0.46], [W + 0.3, 2.3, 0.66], [W - 0.3, 3.4, 0.46]]) { const [p, l] = at(t, s * f); S.add(cyl(r, r, z - a - 0.05, 12).rotateX(H), [p, y - dn, l], { r: [0, yaw, 0], tone: k * 1.12, jit: 0.1 }); if (i % 3 === 1) S.add(cyl(r * 1.3, r * 1.3, 0.42, 12).rotateX(H), [p, y - dn, l], { r: [0, yaw, 0], tone: k * 1.25, jit: 0.05 }); }
    });
  }
  // its foot lies in the room it stood in, its capital at the other end
  S.part('drum', () => { for (const [t, w, l, dn] of [[b.s0 + 0.5, 1.7, 1.0, 0.0], [b.s0 + 1.35, 1.25, 0.7, 0.02], [b.s0 + 1.9, 1.0, 0.4, 0.03], [b.s1 - 0.5, 1.9, 0.9, 0.0], [b.s1 - 1.25, 1.5, 0.6, 0.02], [b.s1 - 1.8, 1.15, 0.5, 0.03]]) { const y = h(t); for (const s of SIDES) { const [x, z] = at(t, s * (W + w / 2 - 0.3)); S.block(x, y + 0.2 - dn - 1.9, z, w + 0.6, 4.4, l, yaw, 0.64, { b: 0.1 }); } const [x, z] = at(t, 0); S.block(x, y - 0.19, z, 2 * W, 0.4, l, yaw, 0.62, { b: 0.05 }); } });
  for (const [t, f, r] of [[0.24, W - 1.2, 1.5], [0.7, 1.4 - W, 1.7]]) { const p = b.s0 + (b.s1 - b.s0) * t, [x, z] = at(p, f); rubble(S, x, z, r, r * 0.8, 0.4, h(p), { n: 4, tone: 0.56 }); }
}
// something that fell and stayed there: a pier or a beam, with nothing to hold on to
export function fallen(c, b) {
  const { S } = c.area(b.id), narrow = b.w < 3; c.paved(b, 'dim'); if (!narrow) { toppled(c, S, b); return; } for (const e of c.sides(b)) { if (e.slope) { for (let i = 0, n = round(e.L / 1.3); i < n; i++) { const u = ((i + 0.5) / n - 0.5) * e.L, [x, z] = e.at(u, 0.05), h = e.y0 + (e.y1 - e.y0) * (u / e.L + 0.5); S.block(x, h - 0.5, z, e.L / n + 0.05, 1.3, 0.8, e.yaw, 0.5 * S.R(0.85, 1.1), { roll: atan2(e.y1 - e.y0, e.L), b: 0.1 }); } continue; } crumble(c, S, e, { tone: narrow ? 0.42 : 0.52, much: 0.35 }); }
  // the drums of the shaft, seen from the side
  const n = round((b.s1 - b.s0) / 2.6), yaw = atan2(b.d[0], b.d[1]); for (let i = 0; i < n; i++) { const t = b.s0 + ((i + 0.5) / n) * (b.s1 - b.s0), P = b.parts.find((q) => t >= q[0] && t <= q[1]) ?? b.parts[0], h = P[2] + ((P[3] - P[2]) * (t - P[0])) / (P[1] - P[0]); S.add(new T.CylinderGeometry(b.w * 0.94, b.w * 0.94, (b.s1 - b.s0) / n - 0.06, 14).rotateX(H).scale(1, narrow ? 0.7 : 0.62, 1), [b.A[0] + b.d[0] * t, h - (narrow ? 1.7 : 3.1), b.A[1] + b.d[1] * t], { r: [0, yaw, 0], tone: narrow ? 0.36 : 0.46, jit: 0.14 }); }
}
export function way(c, b) { const { S, X } = c.area(b.id); c.paved(b, b.w < 3 ? 'dim' : 'warm'); for (const e of c.sides(b)) { if (e.slope) { c.banister(S, e, { tone: 0.56 }); continue; } if (e.L > 0.8) plain(c, S, X, e, { posts: 7, wax: b.w > 4 ? { every: 7 } : null }); } }
