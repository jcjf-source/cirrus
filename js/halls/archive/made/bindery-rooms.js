// What makes each room of the Bindery and the Margins its own: the floor, what lies on it, what hangs over it.
import { aloft, blot, CORD, FLAX, HIDE, TAR, POOL, TAU, m, frame, cog, meshed, rope, face, pin, pick } from './bindery-stuff.js';
import { DARK, KIT, round4, inkwell } from './kit.js';
import { balustrade, WATER } from './ground.js';
import { tapers, tome, pile } from './bindery-books.js';
export { pile };
import { drips, arcade } from './bindery-rollers.js';
import { IRON, STEEL, BRASS, OLD, OAK, BURL, DEEP, PALE, Y, tower, reel, cords, press, crate, barrel, awl, bench, awls, bend, pipe, basin, washing, chandelier, mast, slabs, rosette, band, bars, within, area, box as extent } from './bindery-tools.js';
import { place, away, free, ironway, threadway, folioway, perch, gearing, landing } from './bindery-ways.js';
import { hanging } from '../hall.js';
import { at, angle, box2, sides, lerp, motion } from '../craft.js';
import { inset } from './ground.js';

const { sin, cos, min, max, abs, sqrt, floor, round, PI } = Math, S = DARK, E = PI / 2, W = -E, N = PI;
const DRESSED = m('paving', [0.054, 0.0415, 0.0275]), LIGHT = m('paving', [0.125, 0.105, 0.08]), SLATE = m('slate', [0.2, 0.21, 0.216]);

/* ---------- what stands along the rims ---------- */
export function prop(k, kind, p, a, w, d, h) {
  const F = frame(k, p, a), s = pick(p[0], p[1]), low = kind.endsWith('-low'); kind = kind.replace('-low', '');
  if (kind === 'press') { press(k, p, a, low ? 0.6 : 1); if (!low) for (const e of sides) tapers(k, F.q(e * 2.15, 1.55), a, 0.3, 4, 0.8, s + e); return; }
  if (kind === 'awls') return awls(k, p, a, w, 7);
  if (kind === 'sewing' || kind === 'leather' || kind === 'ink') return bench(k, p, a, w, d, kind);
  if (kind === 'reel') return reel(k, p, a, { R: 0.86, L: 1.7, high: 1.02, ink: FLAX });
  if (kind === 'spools') { for (const [x, r, ink] of [[-1.35, 0.7, CORD], [0.1, 0.62, FLAX], [1.45, 0.74, [0.09, 0.1, 0.12]]]) { const q = F.q(x, 0.1 * sin(x * 4)); k.lathe(q, 0, [[r, 0], [r, 0.12], [r * 0.6, 0.2]], OAK, { n: 20 }); k.sheet(Array.from({ length: 7 }, (_, i) => Array.from({ length: 21 }, (_, j) => { const t = (j / 20) * TAU, R = r * (0.78 + 0.05 * sin(i * 1.4)), v = at(q, t, R); return [v[0], k.y + 0.2 + (i / 6) * 0.98, v[1]]; })), m('cord', ink), { flip: false, uv: (i, j) => [(j / 20) * TAU * r, i * 0.17] }); k.lathe(q, 1.16, [[r * 0.6, 0], [r, 0.08], [r, 0.2], [0, 0.201]], OAK, { n: 20 }); k.lathe(q, 1.36, [[r * 0.24, 0], [r * 0.24, 0.08], [r * 0.1, 0.12], [0, 0.12]], OLD, { n: 12 }); } return; }
  if (kind === 'crates') { crate(k, F.q(-w * 0.16, -d * 0.18), a, 0, w * 0.64, d * 0.6, h * 0.62, {}); crate(k, F.q(-w * 0.2, -d * 0.2), a + 0.16, h * 0.62 + 0.03, w * 0.5, d * 0.44, h * 0.44, { open: true }); crate(k, F.q(w * 0.31, d * 0.24), a - 0.2, 0, w * 0.36, d * 0.36, h * 0.4, { open: true }); KIT.stack(k, F.q(-w * 0.16, d * 0.32), a + 0.2, min(1.3, w * 0.36), h * 0.36); KIT.book(k, F.q(w * 0.32, -d * 0.26), a + 0.7, 0.02, 1.0, 0.3); return; }
  if (kind === 'barrels') { const q = [[-0.28, -0.14], [0.14, -0.22], [0.32, 0.2], [-0.12, 0.26]]; q.forEach(([x, z], i) => barrel(k, F.q(x * w, z * d), 0, 0.6 + 0.08 * pick(i, s), 1.42 + 0.16 * pick(s, i), { ink: i % 2 === 0, seed: pick(i, s, 3) })); if (!low) barrel(k, F.q(-0.06 * w, -0.19 * d), 1.54, 0.56, 1.3, { ink: false, seed: 0.3 }); spill(k, F.q(0.1 * w, d * 0.5), 1.3, 0.6, s * 9); tapers(k, F.q(0.14 * w, -0.22 * d), a, 1.58, 3, 0.7, s * 5); return; }
  if (kind === 'bales') { for (let i = 0; i < 3; i++) { const x = (i - 1) * w * 0.32; KIT.stack(k, F.q(x, 0.06 * (i - 1)), a + 0.05 * (i - 1), w * 0.29, h * (0.62 + 0.38 * pick(i, s)), true); } for (let i = 0; i < 3; i++) F.turned([-w * 0.3 + i * 0.1, 0.2 + 0.0 * i, d * 0.42 + i * 0.05], [w * (0.1 + 0.08 * i), 0.2, d * 0.45], [[0, 0], [0.16, 0], [0.17, 0.03], [0.17, 0.97], [0.16, 1], [0.05, 0.99], [0, 0.98]], m('paper', 'cream'), 12); return; }
  if (kind === 'gears') { // a train that turns: the great wheel drives a pinion, the pinion the wheel over it
    F.box(0, 0, w, d, 0, 0.36, S.deep); round4(k, p, w, d, a, 0, [[0.05, 0], [0.05, 0.14], [0, 0.18]], IRON); const up = 1.18, A = [-0.95, 1.74], r = [1.28, 0.64, 0.8], n = [24, 12, 15], B = [A[0] + r[0] + r[1], A[1]], C = [B[0] + (r[1] + r[2]) * cos(up + 0.25), B[1] + (r[1] + r[2]) * sin(up + 0.25)], o1 = meshed(0, n[0], -E, n[1]), t = E - (up + 0.25), o2 = meshed(o1, n[1], -t, n[2]), sp = 0.42;
    for (const [q, R, N, off, ink, v] of [[A, r[0], n[0], 0, OLD, sp], [B, r[1], n[1], o1, BRASS, -sp * 2], [C, r[2], n[2], o2, OLD, (sp * n[0]) / n[2]]]) { motion(k, F.q(q[0], 0), q[1], a, 'spin', v, () => { cog(k, F.P(q[0], q[1], 0.2), F.dir(0, 0, 1), R, N, 0.3, ink, { off, spokes: N === 12 ? 0 : 6, solid: N === 12 }); pin(k, F.P(q[0], q[1], -0.95), F.P(q[0], q[1], 0.72), 0.12, PALE, 12); }); for (const z of [-0.72, 0.56]) { F.bar([q[0], 0.36, z], [q[0], q[1] - 0.12, z], 0.24, 0.2, STEEL); F.box(q[0], z, 0.46, 0.24, q[1] - 0.2, 0.4, IRON); } }
    tapers(k, F.q(w / 2 - 0.5, d / 2 - 0.4), a, 0.37, 4, 0.8, 3); return; }
}
export const bobbin = (up) => (k, p, r = 2.52, h = 9) => { if (up.includes(k.part.id)) return tower(k, p, r, h); const R = r * 0.74, a = { 'awl-vault': p[0] > 28 ? 2.4 : -2.4 + PI * 2 }[k.part.id] ?? (pick(p[0], p[1]) - 0.5) * 0.5; reel(k, p, a, { R, L: 2 * sqrt((r * 0.94) ** 2 - R * R), ink: pick(p[1], p[0]) > 0.45 ? CORD : FLAX, high: R + 0.55 }); };

/* ---------- small things that lie about ---------- */
export function spill(k, p, rx, rz, seed, y = 0.031) { blot(k, p, rx, rz, y, seed); for (let i = 0; i < 4; i++) { const t = seed * 7 + i * 1.9, r = 0.16 + 0.2 * pick(i, seed), q = [p[0] + cos(t) * rx * (1.35 + 0.5 * pick(seed, i)), p[1] + sin(t) * rz * (1.35 + 0.6 * pick(i, seed))]; blot(k, q, r, r * 0.8, y, t); } }
const litter = (k, p, n, r, seed = pick(...p), kind) => { for (let i = 0; i < n; i++) { const t = i * 2.4 + seed * 9, q = at(p, t, r * sqrt((i + 0.4) / n)); k.lying(q, t * 3, 0.03 + i * 0.002, 0.5 + 0.4 * pick(i, seed), kind ?? (pick(seed, i) < 0.7 ? 'struck' : 'blank'), i * 3 + seed * 40); } };
const heap = (k, p, seed = pick(...p)) => { KIT.stack(k, p, seed * 6, 1.25, 0.5 + 0.6 * pick(seed, 1)); const q = at(p, seed * 9, 1.25); KIT.book(k, q, seed * 20, Y, 1.0, 0.26); };
// candles against the balustrade of a room
const rim = (k, list, n = 6, s = 1.05) => { for (const [x, z] of list) tapers(k, [x, z], x + z, Y - 0.002, n, s, pick(x, z) * 9); };

/* ---------- floors ---------- */
// Gratings over the ink where the way is wet; in the presses' and the cord-makers' rooms only boards, and slate in the court of the rollers
const DRY = new Set(['trestle-east', 'cord-loft', 'galley-south', 'spine-landing', 'slit-lookout']);
export function tiles(k, ...a) { if (k.part.id === 'roller-gauntlet') return gauntlet(k, area(k)); if (!DRY.has(k.part.id)) KIT.tiles(k, ...a); }
export const fields = { 'the-bindery': { 'bobbin-quay': 'long', 'trestle-east': 'quarters', 'cord-loft': 'chevron', 'awl-vault': 'plain', 'spine-landing': 'flags', 'bookbinder-court': 'plain', 'margins-nw-exit': 'aisle' }, 'the-margins': { 'margin-entry': 'channel', 'brayer-yard': 'aisle', 'galley-south': 'flags', 'ink-vat-vault': 'stone', 'slit-lookout': 'cross', 'roller-gauntlet': 'plain', 'press-room-door': 'flags' } };
// The Margins, painting 03: wet slate between beams. Painting 01: a paler walk through the middle, with two small gratings and carved slabs
function gauntlet(k, P) {
  const [x0, x1, z0, z1] = extent(P), cx = 92, w = 4.3; k.floor(within(P, x0, cx - w, z0, z1), Y, SLATE); k.floor(within(P, cx + w, x1, z0, z1), Y, SLATE);
  const L = within(P, cx - w + 0.42, cx + w - 0.42, z0, z1); slabs(k, L, [2.5, 2.9], LIGHT, { tone: 0.9, spread: 0.24 });
  for (const s of sides) { const x = cx + s * (w - 0.18); k.slab(box2([x, (z0 + z1) / 2], 0.52, z1 - z0, 0), -0.03, 0.058, m('stone', [0.15, 0.135, 0.112])); k.slab(box2([cx + s * (w + 0.17), (z0 + z1) / 2], 0.09, z1 - z0, 0), -0.03, 0.056, BRASS); for (const x of [cx + s * 12.2, cx + s * 20.3]) k.slab(box2([x, (z0 + z1) / 2], 0.5, z1 - z0, 0), -0.03, 0.055, S.cap); for (let i = 1; i < 7; i++) { const z = z0 + ((z1 - z0) * i) / 7, a = cx + s * (w + 0.25), b = s > 0 ? x1 : x0; k.slab(box2([(a + b) / 2, z], abs(b - a), 0.42, 0), -0.03, 0.05, S.cap); } }
  for (const z of [z0 + 6.4, z1 - 6.4]) { const q = [cx, z]; k.slab(box2(q, 3.1, 3.1, 0), -0.03, 0.05, S.foot); const V = (x, e) => [q[0] + x, k.y + 0.0265, q[1] + e]; k.card([V(-1.3, 1.3), V(1.3, 1.3), V(1.3, -1.3), V(-1.3, -1.3)], [0, 0, 1, 1], m('grate', 'grate'), 0.9); for (const s of sides) { k.slab(box2([cx + s * 1.36, z], 0.12, 2.84, 0), -0.03, 0.06, OLD); k.slab(box2([cx, z + s * 1.36], 2.84, 0.12, 0), -0.03, 0.06, OLD); } }
  spill(k, [74.2, -78.4], 1.5, 2.1, 1); spill(k, [73.6, -93], 0.9, 1.3, 4); spill(k, [110, -88], 1.4, 1.8, 7); spill(k, [84.2, -106], 1.1, 0.7, 5); litter(k, [103, -111], 5, 2, 0.4); litter(k, [81, -111], 4, 1.8, 0.7);
}
// Flags darker than the kit's, in fields between beams, as its own 'stone' floor: three rooms were too pale from play
function flagged(k, tone) { const P = inset(area(k), 0.56), [x0, x1, z0, z1] = extent(P), nx = max(1, round((x1 - x0) / 9.5)), nz = max(1, round((z1 - z0) / 9.5)), X = (i) => x0 + ((x1 - x0) * i) / nx, Z = (j) => z0 + ((z1 - z0) * j) / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const Q = within(P, X(i), X(i + 1), Z(j), Z(j + 1)); if (Q.length > 2) k.floor(Q, 0.013, m('flag', 'flag'), { turn: pick(i, j, x0) > 0.5, tone: tone * (0.86 + 0.28 * pick(j, i, z0)) }); }
  for (let i = 1; i < nx; i++) k.floor(within(P, X(i) - 0.17, X(i) + 0.17, z0, z1), 0.0165, DARK.cap, { turn: true, tone: 0.8 }); for (let j = 1; j < nz; j++) k.floor(within(P, x0, x1, Z(j) - 0.17, Z(j) + 0.17), 0.0165, DARK.cap, { tone: 0.8 }); }
/* ---------- pieces of the rooms ---------- */
const tied = (k, list, h) => { for (const [A, p] of list) { const tie = mast(k, p, angle([A[0], A[2]], p) + E, WATER - 0.6 - k.y, h + 2 * pick(...p)); if (tie) cords(k, [[A, tie(1), 1.8], [A, tie(-1), 1.3]], 0.07); } };
// Two posts and three long beams beside the loft, to which its lines are made fast
function gallows(k, x, posts, [z0, z1]) { k.whole(() => { for (const z of posts) if (!k.c.lay.shapeOf(x, z)) k.box([x, z], 0.7, 0.7, WATER - 0.6 - k.y, 18.4 + 0.6 - (WATER - k.y) - 0, DARK.post); for (let i = 0; i < 3; i++) { k.box([x, (z0 + z1) / 2], 0.4, z1 - z0, 11 + 3 * i - 0.25, 0.42, DARK.cap); for (const z of posts) for (const e of sides) k.bar3([x, k.y + 11 + 3 * i, z + e * 1.7], [x, k.y + 9.6 + 3 * i, z], 0.2, 0.22, DARK.cap); } }); return x; }
export function cordage(k, t) { // from the tower to the middle of the loft and on, and a great many more overhead
  const y = k.y; for (const d of [-0.5, 0, 0.5]) aloft(k, () => rope(k, [[t[0], y + 8.3 + d, t[1] + d], [(t[0] + 28) / 2, y + 7.9 + d * 1.2, t[1] + d * 0.6], [28, y + 8.4 + d, 111 + d]], 0.1, CORD, { n: 7 })); if (t[0] > 28) return;
  const L = [], W0 = gallows(k, -5, [98, 126], [92, 130]), E0 = gallows(k, 61, [101, 111], [93, 128]); for (let i = 0; i < 15; i++) { const a = pick(i, 3), b = pick(i, 7), z = 87 + 40 * pick(i, 11); L.push([[W0, y + 11.1 + 3 * floor(a * 3), max(93, z)], [E0, y + 11.1 + 3 * floor(b * 3), 94 + 33 * b], 1 + 2 * pick(i, 5)]); } cords(k, L, 0.06);
}
const CAST = m('iron', [0.24, 0.225, 0.2]);
export function drip(k, s) { // two cast pipes bring the ink up out of the dark and let it fall into the basin
  for (const x of [-207, -197]) k.whole(() => { const south = s > 0, H = south ? 2.2 : 7.43, z = 92 + s * 16.43, F = frame(k, [x, z], 0); KIT.pier(k, [x, z], 0, south ? 1.5 : 6.2, 1.97); const e = -s, L = bend([[0, south ? 1.4 : 6.1, 0], [0, H, 0], [0, H, e * 3.62], [0, H - 1.0, e * 3.62]], 0.72); pipe(k, F, L, 0.4, [0.1, 0.5, 1], CAST); F.turned([0, H - 1.5, e * 3.62], [0, H - 0.98, e * 3.62], [[0.6, 0], [0.52, 0.4], [0.46, 1]], STEEL, 18); k.floor(Array.from({ length: 16 }, (_, i) => at(F.q(0, e * 3.62), (i / 16) * TAU, 0.42)).reverse(), H - 1.46, POOL);
    F.tube([[0, H - 1.2, e * 3.62], [0.02, H * 0.6, e * 3.62], [-0.02, H * 0.3, e * 3.62], [0, -0.76, e * 3.62]], (t) => 0.13 - 0.05 * sin(t * 3), TAR, { n: 9 }); for (let i = 0; i < 4; i++) { const a = i * 1.7, l = 0.4 + 0.9 * pick(i, x); drips(k, F, [[cos(a) * 0.52, H - 1.46, e * 3.62 + sin(a) * 0.52, min(l, H - 1.9), 0.035]]); } if (!south) { F.turned([0.5, 6.7, 0], [0.86, 6.7, 0], [[0.1, 0], [0.1, 1], [0, 1]], OLD, 8); k.tube(Array.from({ length: 18 }, (_, i) => F.P(0.86, 6.7 + 0.46 * sin((i / 18) * TAU), 0.46 * cos((i / 18) * TAU))), 0.05, BRASS, { n: 6, closed: true }); } });
}
// The beams over a fight throw no bars of shadow on it
export const overhead = { truss: (k, ...a) => k.overhead(() => KIT.truss(k, ...a)) };
export const trough = (k, p, a, w, d) => basin(k, p, a, w, d, { grate: 0.42 });
// where the basins stand the floor is open, down to ink that lies still
const sunk = (list) => list.map(([p, w, d]) => ({ p, w: w - 0.9, d: d - 0.9, depth: 0.8, rim: 0 }));
export const openings = { 'margin-entry': sunk([[[-202, 79], 14.76, 4.21], [[-202, 105], 14.76, 4.21]]), 'galley-south': sunk([[[-30, 144], 6.82, 4.63], [[6, 144], 6.82, 4.63]]), 'ink-vat-vault': sunk([[[-17.27, 213], 4.34, 6.48], [[-6.73, 213], 4.34, 6.48]]), 'slit-lookout': sunk([[[6, 4], 6.41, 5.62]]) };
export function proofs(k) { // strings of small wet pages, bank to bank, over the upper half of the court
  const y = k.y; for (const [z, h, s, n] of [[-88, 13.8, 2.6, 17], [-97, 14.8, 3.1, 18], [-106, 14.2, 2.4, 17]]) washing(k, [67 + 3, y + h, z], [117 - 3, y + h + 0.7, z + 1.5], s, n, 1.25, -z);
}
const PLATE = m('iron', [0.31, 0.295, 0.27]);
export function shutter(k) { // two leaves of riveted plate in an iron frame. They stopped a pace apart
  const p = [-24, -27], F = frame(k, p, 0); for (const s of sides) {
    for (let i = 0; i < 4; i++) { F.box(s * 4.18, 0, 6.7, 0.5, 0.8 + i * 2.66, 2.62, i % 2 ? PLATE : m('iron', [0.25, 0.235, 0.215])); for (const f of sides) { F.box(s * 4.18, f * 0.32, 6.84, 0.2, 0.72 + i * 2.66, 0.34, STEEL); for (let j = 0; j < 9; j++) F.rivet([s * (1.0 + j * 0.79), 0.89 + i * 2.66, f * 0.42], [0, 0, f], 0.075, PALE); } }
    for (const x of [1.1, 4.2, 7.3]) for (const f of sides) F.box(s * x, f * 0.36, 0.42, 0.24, 0.7, 10.8, x === 4.2 ? IRON : STEEL); for (const f of sides) { F.bar([s * 1.2, 1.2, f * 0.34], [s * 7.2, 6.0, f * 0.34], 0.26, 0.12, IRON); F.bar([s * 1.2, 11.0, f * 0.34], [s * 7.2, 6.3, f * 0.34], 0.26, 0.12, IRON); }
    F.box(s * 1.0, 0, 0.46, 1.5, 0, 13.2, STEEL); F.box(s * 0.76, 0, 0.1, 1.2, 0.5, 11.2, PALE); F.box(s * 7.6, 0, 1.0, 2.9, 0, 13.2, S.wall); for (const y of [0, 6.2, 12.4]) round4(k, F.q(s * 7.6, 0), 1.0, 2.9, 0, y, [[0, 0], [0.12, 0], [0.12, 0.5], [0, 0.6]], S.foot);
    for (const y of [2.1, 7.4]) { F.turned([s * 1.9, y, 0.5], [s * 1.9, y, 0.95], [[0.1, 0], [0.1, 1], [0, 1]], OLD, 10); k.tube(Array.from({ length: 24 }, (_, i) => F.P(s * 1.9 + 0.62 * cos((i / 24) * TAU), y, 0.92).map((v, e) => (e === 1 ? v + 0.62 * sin((i / 24) * TAU) : v))), 0.06, OLD, { n: 7, closed: true }); for (let i = 0; i < 3; i++) { const t = (i / 3) * PI; F.bar([s * 1.9 - 0.6 * cos(t), y - 0.6 * sin(t), 0.92], [s * 1.9 + 0.6 * cos(t), y + 0.6 * sin(t), 0.92], 0.07, 0.07, IRON); } }
    F.box(s * 4.2, 0.5, 6.4, 0.18, 9.6, 0.3, BRASS); for (let i = 0; i < 20; i++) F.box(s * (1.2 + i * 0.32), 0.62, 0.14, 0.12, 9.64, 0.22, OLD); cog(k, F.P(s * 5.2, 10.42, 0.62), F.dir(0, 0, 1), 0.62, 14, 0.2, BRASS, { spokes: 0, solid: true }); tapers(k, F.q(s * 2.4, 1.1), 0, 0.82, 5, 0.9, s + 4); tapers(k, F.q(s * 6, 1.1), 0, 0.82, 4, 0.8, s + 7);
  }
  F.box(0, 0, 15.6, 3.4, 11.5, 0.5, IRON); F.box(0, 0, 15.2, 3.0, 12.0, 1.1, STEEL); round4(k, p, 15.2, 3.0, 0, 13.0, [[0, 0], [0.3, 0.1], [0.3, 0.4], [0, 0.42]], S.foot); for (const s of sides) { F.box(s * 4.3, 0, 7.1, 3.4, 0, 0.72, S.foot); F.box(s * 4.3, 1.1, 7.0, 1.0, 0.72, 0.1, IRON); } for (let i = 0; i < 15; i++) F.rivet([-7 + i, 12.55, 1.52], [0, 0, 1], 0.1, PALE);
}

/* ---------- what each room has besides ---------- */
const lantern = (k, p, y, top) => chandelier(k, p, y, 1.35, top);
export const bindery = {
  'bobbin-quay'(k) { litter(k, [163, 156], 5, 1.9); heap(k, [172, 135.6]); rim(k, [[158.2, 136], [198, 169], [158.6, 169.2]]); cords(k, [[[195, k.y + 9.2, 141], [195, k.y + 9.2, 161], 2.4]], 0.08); tied(k, [[[194, k.y + 9.6, 141], [152, 129]], [[193, k.y + 8, 161], [184, 126]], [[195, k.y + 9.4, 161], [209, 131]]], 13); lantern(k, [178, 146], 10.4, 24); },
  'trestle-east'(k) { litter(k, [127, 33], 4, 1.7); heap(k, [126, 4.6]); rim(k, [[121.8, 13], [122, 52.6], [160.4, 3.6], [150, 3.4]]); for (const s of sides) hanging(k, [148 + s * 20, -3.4], 0, 21, 4.6, 9.5, 'struck', 1.4); lantern(k, [136, 14], 10.2, 24); tied(k, [[[136, k.y + 4.2, 5], [127, -6]], [[154, k.y + 4.2, 5], [164, -6.6]], [[136.4, k.y + 4.2, 5], [146, -7]]], 14); },
  'cord-loft'(k) { litter(k, [8, 90], 5, 2); heap(k, [50.6, 88.4]); rim(k, [[2.4, 87.4], [54, 125], [42, 87]]); const F = frame(k, [44, 87.6], 0); void F; lantern(k, [18, 96], 10.4, 24); },
  'awl-vault'(k) {
    const P = area(k); slabs(k, P, [2.3, 2.3], m('leather', [0.082, 0.054, 0.043]), { shift: 0, tone: 1, spread: 0.3 }); band(k, P, 0, 0.12, -0.02, 0.046, BRASS); const [x0, x1, z0, z1] = extent(P); for (let x = x0 + (x1 - x0) / 11; x < x1 - 0.5; x += (x1 - x0) / 11) for (let z = z0 + (z1 - z0) / 11; z < z1 - 0.5; z += (z1 - z0) / 11) k.rivet([x, k.y + Y, z], [0, 1, 0], 0.07, OLD);
    for (const s of sides) { const F = frame(k, [28 + s * 8.35, 177.74], s > 0 ? E : W), w = 13.6; F.box(0, 0.06, w, 0.12, 0.7, 6.6, m('walnut', 'recess')); for (const [y, h] of [[0.5, 0.24], [3.9, 0.22], [7.2, 0.3]]) F.box(0, 0.16, w + 0.2, 0.3, y, h, OAK); for (const x of [-w / 2, 0, w / 2]) F.box(x, 0.14, 0.26, 0.28, 0.5, 7.0, S.cap); for (const [y, l, n] of [[7.0, 2.7, 13], [3.7, 2.5, 11]]) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * ((w - 1) / (n - 1)); if (abs(x) < 0.3) continue; const q = l * (0.75 + 0.3 * pick(i, y)); F.box(x, 0.24, 0.2, 0.18, y - 0.3, 0.08, OLD); awl(k, F.P(x, y - 0.08, 0.3), F.dir(0, -1, 0), q, { wood: [BURL, OAK, DEEP][i % 3], steel: i % 4 ? PALE : BRASS }); } }
    heap(k, [18.5, 168.4]); heap(k, [37, 169]); rim(k, [[23.6, 183.4], [32.4, 183.4], [17.6, 165], [38.4, 165.4]], 7); litter(k, [31, 175.6], 4, 1.6);
  },
  'spine-landing'(k) { k.firm(() => flagged(k, 0.76)); litter(k, [6, -14], 5, 2); heap(k, [36.4, -8]); rim(k, [[1.6, -45.4], [34, -45], [2, -8]]); for (const x of [19]) hanging(k, [x, -48.6], 0, 21, 4.4, 10.5, 'struck', 1.4); lantern(k, [19, -36], 10.6, 24); tied(k, [[[43.4, k.y + 13.8, -37], [-4, -50]], [[43.4, k.y + 13.8, -28], [-5.5, -46]]], 14); },
  'bookbinder-court'(k) { court(k); },
  'margins-nw-exit'(k) {
    litter(k, [-199, -118], 5, 2); heap(k, [-198.4, -139.6]); heap(k, [-180, -138.4]); rim(k, [[-177, -108], [-214.6, -141], [-199, -108]]); cords(k, [[[-207, k.y + 3, -137], [-188, k.y + 9, -138], 1.2]], 0.07); lantern(k, [-192, -133], 10.4, 24);
  },
};
// The court of the Bookbinder, painting 01: a round floor of wedges, ring in ring
function court(k) {
  const c = [-100, -108], y = k.y; rosette(k, c, [2.6, 5.2, 8.8, 12.8, 17.2, 18.7, 22, 25.6], DRESSED, { each: 3.4, tone: 0.98, spread: 0.36, tones: [1, 0.82, 1.08, 1, 1.05, 0.62, 1, 0.9] }); for (const [r, w, i] of [[2.6, 0.1, BRASS], [8.8, 0.12, BRASS], [9.15, 0.05, BRASS], [17.2, 0.12, BRASS], [25.6, 0.2, OLD]]) ringline(k, c, r, w, i);
  const q = 16; for (let i = 0; i < q; i++) { const a = (i / q) * TAU, l = i % 4 === 0 ? 2.3 : i % 2 ? 1.0 : 1.6; const A = at(c, a, 0.25), B = at(c, a + PI / q, i % 4 === 0 ? 0.62 : 0.5), D = at(c, a, l), G = at(c, a - PI / q, i % 4 === 0 ? 0.62 : 0.5); k.slab([A, B, D, G], -0.02, 0.05, i % 4 === 0 ? BRASS : OLD); }
  for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * TAU, p = at(c, a, 17.95); k.lathe(p, 0, [[0.56, 0.012], [0.56, 0.026], [0.46, 0.028], [0.42, 0.022], [0, 0.022]], i % 3 ? m('stone', [0.11, 0.098, 0.082]) : OLD, { n: 20 }); }
  spill(k, [-88.5, -120.4], 1.3, 0.8, 3); spill(k, [-113, -119], 0.8, 1.2, 6); litter(k, [-96, -128.4], 6, 2.6, 0.2); litter(k, [-108.6, -129.6], 4, 1.8, 0.8); litter(k, [-79, -92], 5, 2, 0.5); litter(k, [-120, -92], 3, 1.4, 0.3);
  for (const [a, r] of [[-2.5, 28.4], [2.55, 28.6], [1.25, 28.8], [-1.2, 28.6], [0.42, 29], [-0.2, 29]]) { const p = at(c, a, r); tapers(k, p, a, 0.012, 7, 1.1, a); } heap(k, at(c, 2.2, 27.4)); heap(k, at(c, -2.02, 27.6));
  // struck leaves between the arches behind the book, as in painting 03, and the red lines that hold the hall together
  for (const x of [-118.4, -81.6]) for (const e of [-1, 0, 1]) hanging(k, [x + e * 2.9, -140.9 + 0.4 * abs(e)], 0, 23, 2.3, 8.6 + (e ? 0 : 1.6), e ? 'struck' : 'blank', 1.2);
  cords(k, [[[-138.2, y + 15, -128], [-100, y + 18.6, -144], 4], [[-138.2, y + 18, -135], [-61.8, y + 17, -112], 4.4], [[-122, y + 20, -144], [-61.8, y + 14, -124], 3.6], [[-138.2, y + 17, -131], [-88, y + 19, -144], 5], [[-112, y + 19, -144], [-61.8, y + 19, -106], 4.5], [[-104, y + 20, -144], [-138.2, y + 16, -128], 4]], 0.07); for (const s of sides) lantern(k, [-100 + s * 17.5, -128], 11.6, 25);
}
function ringline(k, c, r, w, i) { const n = 72, P = (R) => Array.from({ length: n + 1 }, (_, j) => { const q = at(c, (j / n) * TAU, R); return [q[0], k.y + 0.026, q[1]]; }), D = (R) => P(R).map(([x, y, z]) => [x, y - 0.02, z]); k.sheet([D(r - w / 2), P(r - w / 2 + 0.01), P(r + w / 2 - 0.01), D(r + w / 2)], i, { flip: false }); }

// Ink in glass and stone jars, shelf over shelf
function jars(k, p, a, w, y0, rows) { const F = frame(k, p, a); F.box(0, 0.05, w, 0.1, y0 - 0.2, rows * 1.55 + 0.5, m('walnut', 'recess')); for (const x of [-w / 2, 0, w / 2]) F.box(x, 0.3, 0.26, 0.6, y0 - 0.3, rows * 1.55 + 0.6, S.cap); for (let j = 0; j <= rows; j++) F.box(0, 0.32, w, 0.62, y0 + j * 1.55 - 0.12, 0.14, OAK); for (let j = 0; j < rows; j++) for (let i = 0, x = -w / 2 + 0.5; x < w / 2 - 0.4; i++) { const u = pick(i, j, w), r = 0.17 + 0.13 * u, h = 0.5 + 0.55 * pick(j, i, 2); if (abs(x) > 0.42 && pick(i, j, 8) > 0.14) { const q = F.q(x, 0.32 + 0.08 * (u - 0.5)); k.lathe(q, y0 + 0.02 + j * 1.55, [[r * 0.9, 0], [r, 0.05], [r, h * 0.62], [r * 0.5, h * 0.8], [r * 0.42, h * 0.93], [r * 0.56, h], [0, h]], u < 0.45 ? TAR : u < 0.75 ? OLD : m('stone', [0.2, 0.17, 0.13]), { n: 9 }); } x += 2 * r + 0.14; } }
export function behind(k) { const was = k.layer; k.layer = 'structure'; for (const [x, y, z, w] of [[-4.6, 1.6, 5.5, 2.4], [4.6, 1.6, 5.5, 2.4], [-3.4, 7.5, 4.4, 2], [3.4, 7.5, 4.4, 2], [-1.5, 3.4, 7, 1.6], [2.2, 12, 3, 2]]) { const p = [-24 + x, -72 + z]; k.lathe(p, y - 0.16, [[0, 0], [0.34, 0.03], [0.36, 0.09], [0, 0.09]], OLD, { n: 10 }); k.lathe(p, y - 0.08, [[0.13, 0], [0.12, 0.5], [0, 0.5]], m('wax', 'tallow'), { n: 8 }); k.flame(p, y + 0.5, 0.6, w, true); } k.layer = was; }
export const margins = {
  'margin-entry'(k) { spill(k, [-196, 83.4], 1.4, 0.7, 2); spill(k, [-207.6, 100.8], 1.2, 0.6, 5); litter(k, [-187, 82], 5, 2); heap(k, [-219, 84.6]); rim(k, [[-219.4, 100], [-181, 76], [-181.4, 108]]); hanging(k, [-206.4, 72.2], 0, 20, 4.6, 10.4, 'struck', 1.4); hanging(k, [-193.8, 72.2], 0, 20, 4.6, 9, 'struck', 1.4); lantern(k, [-194, 80], 10.8, 24); },
  'brayer-yard'(k) { litter(k, [-120, 88], 5, 2); heap(k, [-84, 71.4]); rim(k, [[-128, 113], [-88.4, 70.8], [-76, 113.4]]); spill(k, [-99.5, 81.6], 1.0, 0.6, 6); washing(k, [-131, k.y + 9.4, 78], [-117, k.y + 10.4, 69], 1.2, 6, 1.1, 3); washing(k, [-90, k.y + 10.6, 69], [-74, k.y + 9.4, 80], 1.2, 7, 1.1, 8); lantern(k, [-88, 78], 10.6, 24); },
  'galley-south'(k) { k.firm(() => flagged(k, 0.82));
    const y = k.y; for (const [z, h, s] of [[128, 10.4, 1.6], [132.5, 11.2, 1.9], [137, 10.2, 1.5]]) washing(k, [-37, y + h, z], [13, y + h + 0.5, z + 1], s, 19, 1.15, z); spill(k, [-28.6, 141.2], 1.3, 0.8, 1); spill(k, [5, 140.4], 1.0, 0.7, 4); spill(k, [-14, 131], 0.9, 0.6, 7); litter(k, [-22, 129.6], 6, 2.4); heap(k, [-33.6, 127.6]); rim(k, [[-37, 165.4], [11, 127], [-37, 140]]); lantern(k, [-12, 134], 11.4, 24);
    const F = frame(k, [-19.4, 165.3], 0.3); F.turned([-1.4, 0.95, 0], [1.4, 0.95, 0], [[0, 0], [0.9, 0], [0.96, 0.03], [0.9, 0.08], [0.9, 0.92], [0.96, 0.97], [0.9, 1], [0.8, 0.99], [0, 0.96]], OLD, 24); for (const x of [-0.8, 0.8]) for (const s of sides) F.bar([x, 0, s * 0.8], [x, 0.3, s * 0.3], 0.18, 0.18, OAK); // the drum that is said to hide a way
  },
  'ink-vat-vault'(k) {
    for (const s of sides) jars(k, [-12 + s * 8.3, 213.74], s > 0 ? E : W, 13.6, 1.0, 4);
    for (const s of sides) k.whole(() => { const x = -12 + s * 5.27, F = frame(k, [x, 213], 0); for (const z of [-1.7, 1.7]) { for (const e of sides) { F.bar([e * 1.5, 0.5, z], [e * 1.36, 3.2, z], 0.2, 0.2, IRON); } F.bar([-1.4, 3.0, z], [1.4, 3.0, z], 0.16, 0.22, IRON); } for (const e of sides) F.bar([e * 1.38, 3.1, -1.7], [e * 1.38, 3.1, 1.7], 0.16, 0.2, IRON); const q = F.q(0, 0); k.lathe(q, 1.9, [[0.16, 0], [0.7, 0.1], [1.15, 0.45], [1.34, 1.0], [1.3, 1.6], [1.18, 1.86], [1.3, 1.96], [1.24, 2.0], [1.08, 1.8]], OLD, { n: 28 }); k.floor(Array.from({ length: 20 }, (_, i) => at(q, (i / 20) * TAU, 1.12)).reverse(), 3.72, POOL); k.tube([[q[0], k.y + 1.96, q[1]], [q[0], k.y + 1.2, q[1] + 0.02], [q[0], k.y - 0.76, q[1]]], (t) => 0.09 - 0.02 * t, TAR, { n: 8 }); for (let i = 0; i < 10; i++) { const t = (i / 10) * TAU, v = at(q, t, 1.31); k.rivet([v[0], k.y + 3.4, v[1]], [cos(t), 0, sin(t)], 0.06, BRASS); } for (let i = 0; i < 4; i++) drips(k, frame(k, q, i * 1.5), [[1.2, 3.75, 0, 0.6 + 0.8 * pick(i, x), 0.04]]); });
    barrel(k, [-23, 201.6], 0, 0.64, 1.5, {}); barrel(k, [-21.5, 201], 0, 0.6, 1.4, { ink: false }); barrel(k, [-1.6, 201.4], 0, 0.66, 1.5, {}); for (let i = 0; i < 7; i++) inkwell(k, [-13.6 + i * 0.55, 219.6 + 0.12 * sin(i * 3)], Y, i, 1.9 + pick(i, 2)); spill(k, [-9, 206.4], 1.2, 0.8, 3); litter(k, [-15, 205], 4, 1.5); rim(k, [[-15.4, 218.8], [-8.4, 218.8], [-23.4, 206], [-0.8, 206]], 7);
  },
  'slit-lookout'(k) { litter(k, [-17, -21], 5, 1.9); litter(k, [2, -24], 4, 1.7); spill(k, [2, -0.6], 1.1, 0.6, 2); rim(k, [[-38, 12.4], [-37, -29], [9.4, -28.4]]); washing(k, [-15, k.y + 11, -29], [11, k.y + 9.6, -22], 1.6, 10, 1.1, 5); lantern(k, [-33, -24], 10.6, 24); heap(k, [-12.6, -28.2]); },
  'roller-gauntlet'(k) {
    arcade(k, [59.6, -86], 0, -9.4, 12.4, 24.5, 1, false, 10); arcade(k, [124.4, -82], PI, -11, 11, 24.5, 1, false, 10); for (const x of [-17.4, -5.8, 5.8, 17.4]) KIT.sconce(k, [92 + x, -116.8], 0, 5.2, 2); arcade(k, [92, -117.8], E, -17.4, 17.4, 14.6, 3, true);
    for (const x of [-11.6, 11.6]) hanging(k, [92 + x, -118.3], 0, 11.8, 4.4, 8.4, 'struck', 1.2); rim(k, [[70, -112.6], [114, -112.8], [86.8, -112.8], [97.4, -112.8], [64, -112.4]], 8, 1.15); rim(k, [[63.6, -56], [74.6, -55.6], [110, -55.6], [120.6, -56]], 7, 1.1); heap(k, [76.4, -111.8]); heap(k, [120, -99.6]); for (const x of [80, 104]) lantern(k, [x, -108], 12.4, 26);
  },
  'press-room-door'(k) { k.firm(() => flagged(k, 0.74)); litter(k, [165, -166], 5, 2); heap(k, [157.6, -143.6]); rim(k, [[157, -143], [194.6, -142], [168, -174]]); washing(k, [155, k.y + 12, -170], [171, k.y + 13.4, -176], 1.4, 6, 1.2, 4); lantern(k, [172, -150], 10.6, 24); },
};

/* ---------- on and beside the bridges ---------- */
// Books as high as houses stand in the ink beside the way (painting 02 of the Bindery)
const standing = (list, w = 2.5) => (k, b) => { const s = away(b); for (const t of list) k.whole(() => { for (let i = 0; i < 3; i++) { const seed = pick(t, i, b.A[0]), th = w * (0.8 + 0.35 * seed), g = place(b, t), q = at(g.p, g.a, (i - 1) * w * 1.08, s * (b.w + 4.4 + 0.5 * seed)); if (!free(k, q, 2.7)) continue; tome(k, q, g.a + (s > 0 ? PI : 0), WATER - 0.6 - k.y, th, 4.4 + 0.7 * seed, g.y + 6 + 6.5 * pick(i, t) - WATER, { ink: Object.keys(HIDE)[floor(pick(t, i, 3) * 7)], style: i % 2, clasps: i === 1, ribbon: seed > 0.6, turn: 0.1 * (seed - 0.5) }); } }); };
const red = (n, h) => (k, b) => { // from mast to mast, down the side the camera does not look from
  const s = away(b), T = Array.from({ length: n + 1 }, (_, i) => { const g = place(b, (i + 0.35 + 0.3 * pick(i, n)) / (n + 1)); return mast(k, at(g.p, g.a, 0, s * (b.w + 6.5 + 3 * pick(i, 2))), g.a + E, WATER - 0.6 - k.y, g.y + h + 3.5 * pick(i, 7)); }).filter(Boolean);
  for (let i = 1; i < T.length; i++) cords(k, [[T[i - 1](1), T[i](1), 1.6], [T[i - 1](-1), T[i](-1), 1.1], [T[i - 1](1, 0.7), T[i](-1, 0.7), 2.1]], 0.055);
};
// and along the rail, drawn tight from post to post, under the hand
const taut = (k, b) => { const s = away(b); for (const e of [s, -s]) for (const [i, h] of (e === s ? [1.5, 1.95, 2.4] : [0.5, 0.85]).entries()) { const n = max(2, round((b.s1 - b.s0) / 7)); for (let j = 0; j < n; j++) { const A = place(b, (j + 0.02) / n, e * (b.w + 0.34)), B = place(b, (j + 0.98) / n, e * (b.w + 0.34)); if (!i) k.box(A.p, 0.2, 0.2, A.y - 0.6, (e === s ? 3.2 : 1.5), IRON, A.a); rope(k, [[A.p[0], k.y + A.y + h, A.p[1]], [(A.p[0] + B.p[0]) / 2, k.y + (A.y + B.y) / 2 + h - 0.06, (A.p[1] + B.p[1]) / 2], [B.p[0], k.y + B.y + h, B.p[1]]], 0.05, i === 1 ? FLAX : CORD, { n: 5 }); } } };
const galleys = (list, h) => (k, b) => { for (const [i, t] of list.entries()) aloft(k, () => { const A = place(b, t, -b.w - 1.4), B = place(b, t, b.w + 1.4), y = k.y + A.y; for (const q of [A, B]) { k.box(q.p, 0.26, 0.26, q.y - 2.2, h + 2.5, OAK, q.a); k.bar3([q.p[0], y + h, q.p[1]], [...at(q.p, q.a, 0.9)].reduce((o, v, e) => (e ? [o[0], y + h, v] : [v]), []), 0.12, 0.12, IRON); } washing(k, [A.p[0], y + h, A.p[1]], [B.p[0], y + h, B.p[1]], 0.7, round(b.w * 1.6), 1.05, i * 7 + b.A[0]); }); };
const mains = (k, b) => { const s = away(b), g = place(b, 0.5); if (!g.flat) return; const F = frame(k, at(g.p, g.a, 0, s * (b.w + 1.5)), g.a, g.y), l = (b.s1 - b.s0) * 0.36; pipe(k, F, [[-l, -6, 0], [-l, -1.6, 0], [-l + 0.2, -0.9, 0], [-l + 0.9, -0.7, 0], [0, -0.7, 0], [l - 0.9, -0.7, 0], [l - 0.2, -0.9, 0], [l, -1.6, 0], [l, -6, 0]], 0.42, [0.14, 0.4, 0.5, 0.6, 0.86]); for (const x of [-l * 0.5, l * 0.5]) { F.box(x, 0, 0.3, 0.3, -0.4, 0.44, OLD); k.tube(Array.from({ length: 16 }, (_, i) => F.P(x + 0.5 * cos((i / 16) * TAU), -0.02, 0.5 * sin((i / 16) * TAU))), 0.065, STEEL, { n: 6, closed: true }); for (const t of [0.3, 1.35, 2.4]) F.bar([x - 0.48 * cos(t), -0.02, -0.48 * sin(t)], [x + 0.48 * cos(t), -0.02, 0.48 * sin(t)], 0.07, 0.07, IRON); drips(k, F, [[x + 0.6, -1.1, 0, 2.2, 0.05]]); } };
const both = (...f) => (k, b) => { for (const q of f) q(k, b); };
const paper = (n) => (k, b) => { for (let i = 0; i < n; i++) { const g = place(b, pick(i, b.A[0]), (pick(b.A[1], i) - 0.5) * 1.6 * b.w); if (g.flat) k.lying(g.p, i * 2, g.y + 0.024, 0.55, 'struck', i * 5 + b.A[0]); } };
export const bindingWays = { 'p-a7-1': both(standing([0.25, 0.62]), paper(5)), 'p-a7-2': perch([0.24, 0.8]), 'p-a7-3': both(threadway, standing([0.3, 0.75]), perch([0.52])), 'p-a7-4': standing([0.5]), 'p-a7-5': both(taut, red(2, 9), paper(4)), 'p-a7-6': standing([0.2, 0.8]), 'p-a7-7': both(folioway, standing([0.12, 0.36, 0.6, 0.88]), perch([0.24, 0.48, 0.74])), 'p-a7-8': both(standing([0.3, 0.7]), paper(5)) };
export const ways = { 'the-bindery': { decks: { 'p-a7-3': 'iron', 'p-a7-7': 'wood' }, plain: ['p-a7-3', 'p-a7-7'] }, 'the-margins': { decks: { 'p-a8-1': 'iron', 'p-a8-2': 'iron', 'p-a8-6': 'iron', 'p-a8-8': 'stone' }, plain: ['p-a8-6'] } };
export const printingWays = { 'p-a8-1': both(mains, paper(4)), 'p-a8-2': galleys([0.12, 0.88], 7.4), 'p-a8-3': galleys([0.1, 0.9], 7.4), 'p-a8-4': both(galleys([0.14, 0.32, 0.68, 0.86], 7), paper(6)), 'p-a8-5': both(mains, paper(5)), 'p-a8-6': both(ironway({ open: 4, side: 2.6, stretches: ['plate', 'forme', 'timber', 'grid', 'setts', 'plate', 'forme', 'setts', 'timber', 'plate', 'forme', 'grid'] }), mains, galleys([0.2, 0.5, 0.8], 7.2), gearing([0.32, 0.66]), landing([0.12, 0.42, 0.57, 0.88])), 'p-a8-7': both(mains, paper(5)), 'p-a8-8': paper(3) };
void face; void meshed; void balustrade; void lerp; void motion; void W; void N; void round;
