// Where the way across the water goes through a wreck, or over one. A hull that lies along a road has lost both her ends and stands round
// it as a hall of ribs. One that lies across it is stove in amidships, and the boards are laid over her deck between the bow and the
// stern. Neither narrows the road, so the plan, the review models and what can be walked into stay as they are.
import { angle, at, len } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { mix3, pick, unit } from './bench.js';
import { B, Ch, F, OLD, ROPE, W, curve, lantern, place, shade } from './parts.js';
import { drift } from './shore.js';
import { INK } from './materials.js';

const { sin, cos, min, max, abs, floor, round, PI } = Math;
// road: [which of the two, how far along it her middle lies, how she is turned (degrees) or how long she is, which way her bow points]
export const ABOARD = {
  'p-dock-fairway': ['over', 0.5, 9, 1], 'p-bar-bed': ['through', 0.5, 32, 1], 'p-ferry-bed': ['through', 0.35, 40, -1],
  'p-yard-shingle': ['through', 0.5, 44, 1], 'p-shoal-warp': ['over', 0.5, -8, 1], 'p-torn-shoal': ['over', 0.55, -10, -1],
  'p-tow-stores': ['over', 0.5, -8, -1], 'p-fluke-lantern': ['through', 0.5, 38, 1], 'p-capes-keeper': ['over', 0.5, 6, 1],
  'p-flood-haul': ['through', 0.5, 46, -1], 'p-ratchet-court': ['over', 0.5, 10, 1], 'p-flood-shoal': ['over', 0.5, -8, 1],
  'p-stern-port': ['through', 0.5, 50, 1], 'p-stbd-shell': ['over', 0.5, 7, -1], 'p-port-stbd': ['over', 0.5, -9, 1],
  'p-wreck-outfall': ['over', 0.5, -7, -1], 'p-inner-wreck': ['through', 0.5, 46, 1],
  'p-bank-saddle': ['over', 0.5, 9, 1], 'p-valves-nacre': ['through', 0.62, 44, -1], 'p-coral-nacre': ['over', 0.28, 8, -1],
  'p-twin-mag': ['through', 0.5, 46, 1], 'p-twin-prize': ['over', 0.5, -7, 1], 'p-mag-prize': ['through', 0.5, 58, -1],
  'p-offing-wharf': ['through', 0.5, 38, 1], 'p-port-lighter': ['over', 0.5, 6, -1],
  'p-outer-frigate': ['over', 0.5, -8, 1], 'p-eddy-basin': ['through', 0.45, 46, 1], 'p-basin-rail': ['over', 0.62, -9, -1],
  'p-first-last': ['over', 0.5, 8, 1], 'p-last-table': ['through', 0.45, 48, 1], 'p-field-table': ['over', 0.5, -9, -1],
  'p-service-lens': ['through', 0.5, 48, 1], 'p-lens-reef': ['over', 0.5, 8, -1], 'p-reef-raft': ['over', 0.28, -9, 1],
};
const scaleOf = (y) => (y > 6 ? 0.8 : y > 2 ? 0.66 : 0.56);
const lie = (b) => { const [kind, t, turn, way] = ABOARD[b.id], u = b.s0 + (b.s1 - b.s0) * t, a = angle(b.A, b.C), part = b.parts.find((q) => u >= q[0] && u <= q[1]) ?? b.parts[0]; return { kind, turn, way, a, p: at(b.A, a, u), y: part[2], flat: abs(part[2] - part[3]) < 0.01 }; };
// the ground she covers, for the tests: [length along her, half her beam, heading]
export const berthOf = (b) => { if (!ABOARD[b.id]) return null; const { kind, turn, way, a, p, y, flat } = lie(b), s = scaleOf(y); return kind === 'over' ? { p, a: a + ((90 * way + turn) * PI) / 180, from: -44 * s, to: 55 * s, half: 13.4 * s, y, flat, kind } : { p, a, from: -turn / 2, to: turn / 2, half: b.w + 3, y, flat, kind }; };

export function aboard(k, b) {
  if (!ABOARD[b.id]) return; const was = k.still, layer = k.layer; k.still = true; k.layer = 'structure';
  const q = lie(b); q.up = k.c.relief?.deck(b.id) ?? 0; q.base = q.y; q.y += q.up; try { (q.kind === 'over' ? over : through)(k, b, q); } finally { k.still = was; k.layer = layer; }
}

/* ---------- a ship across the road ---------- */
function over(k0, b, { p, y, base, a: road, turn, way }) {
  const s = scaleOf(base), a = road + ((90 * way + turn) * PI) / 180, k = Object.create(k0), lift = max(0, y - 0.1 - 4.6 * s); k.y = k0.y + lift;
  const h = (y - 0.3 - lift) / s, G = (b.w + 0.9) / s / cos((turn * PI) / 180), seed = pick(p[0], p[1]), P = place(k, p, a), S = (u, Y, v) => P(u * s, Y * s, v * s);
  const L = [[-44, 0.7, h + 9.4], [-38, 6.8, h + 7.4], [-30, 11, h + 5.6], [-G - 9, 12.9, h + 3.4], [-G - 3.2, 13.2, h + 2.5], [-G - 1.4, 13.2, h], [-G, 13.3, h], [G, 13.3, h], [G + 1.4, 13.2, h], [G + 3.2, 13.2, h + 2.5], [G + 9, 13, h + 3.2], [33, 12.8, 9.2], [45, 12.2, 10], [54, 11.6, 10.6]]; L.gap = [-G - 2, G + 2]; L.floor = h;
  const deckY = (u) => { let i = 1; while (i < L.length - 2 && L[i][0] < u) i++; const t = (u - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); return L[i - 1][2] + (L[i][2] - L[i - 1][2]) * max(0, min(1, t)); };
  WORKS.loft(k, p, a, s, true, L); WORKS.castle(k, p, a, s);
  // the torn ends of her side stand up at both hands of the road
  for (const e of [-1, 1]) for (const v of [-1, 1]) {
    for (let i = 0; i < 4; i++) { const u = e * (G + 0.7 + i * 1.5), H = h + 0.4 + (1.2 + 3.4 * pick(i, e, v + seed)) * (0.5 + i * 0.2) / s * 0.8, z = v * (13.1 - 0.1 * i), l = 0.6 * (pick(i, v, seed) - 0.5); k.beam([S(u, h - 0.6, z), S(u + l * 0.4, (h + H) / 2, z + v * 0.12), S(u + l, H, z - v * 0.25)], 0.3, 0.34, shade(W('bone'), 0.55 + 0.35 * pick(i, seed, v)), { up: [cos(a), 0, sin(a)], taper: (t) => 1 - 0.4 * t }); }
    for (let i = 0; i < 4; i++) { const Y = h + 0.8 + i * 0.95, u = e * (G + 0.4 + 2.2 * pick(i, e, v)), l = 5.5; k.beam([S(u, Y, v * 13.25), S(u + e * l, Y + 0.55, v * 13.2)], 0.12, 0.46, shade(W(i % 2 ? 'tar' : 'timber'), i % 2 ? 1.7 : 0.8)); }
  }
  // her deck ends short of the road: the beams under it, and the broken ends of the boards, no two the same length
  for (const e of [-1, 1]) { const Y = deckY(e * (G + 3.4)); for (let i = 0; i < 27; i++) { const v = (i - 13) * 0.94, d = 0.3 + 1.9 * pick(i, e, seed), hang = pick(i, 9, seed) < 0.2 ? 1.2 : 0.12; k.beam([S(e * (G + 5.5), Y + 0.28, v), S(e * (G + 3.2), Y + 0.22, v), S(e * (G + 3.2 - d), Y + 0.2 - hang * d * 0.5, v)], 0.9 * s, 0.2 * s, shade(W('oak'), 0.5 + 0.3 * pick(i, seed, e))); } k.beam([S(e * (G + 2.9), Y - 0.45, -12.6), S(e * (G + 2.9), Y - 0.35, 0), S(e * (G + 2.9), Y - 0.45, 12.6)], 0.85 * s, 0.95 * s, shade(W('timber'), 0.6)); for (let i = 0; i < 7; i++) { const v = (i - 3) * 3.7; k.beam([S(e * (G + 2.6), h - 0.4, v), S(e * (G + 2.7), Y - 0.5, v)], 0.6 * s, 0.6 * s, shade(W('bone'), 0.5 + 0.25 * pick(i, e)), { up: [cos(a), 0, sin(a)] }); } }
  // she has settled: salt and sand lie banked against her on both sides
  { const wide = (u) => { let i = 1; while (i < L.length - 1 && L[i][0] < u) i++; const t = (u - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); return L[i - 1][1] + (L[i][1] - L[i - 1][1]) * t; }, Pw = place(k0, p, a), ink = ['crust', INK.salt.map((v, i) => (v + INK.chalk[i]) / 2)], rim = [[], []];
    [-1, 1].forEach((side, q) => [[-46, -G - 1.5], [G + 1.5, 56]].forEach(([from, to]) => { const rows = []; for (let i = 0; i <= 30; i++) { const u = from + ((to - from) * i) / 30, w = u < -44 ? 0.2 : u > 54 ? 0 : wide(u), n = drift(u * 0.09, side * 4 + seed * 9, 13), m = drift(u * 0.31, side, 23), end = min(1, (abs(u) - G - 1.5) / 7) * min(1, i / 3, (30 - i) / 3), top = -0.75 + (1.5 + 1.5 * n + 0.35 * m) * end, out = 0.3 + (2 + 5.5 * n) * (0.1 + 0.9 * end); rows.push([[-1.6, top + 0.12], [0.25, top], [0.35 + out * 0.3, top * 0.6 - 0.25], [0.4 + out * 0.65, -0.62 + (0.38 + 0.08 * m) * end], [0.6 + out, -0.85]].map(([d, Y]) => Pw(u * s, Y, side * (w * 0.94 * s + d)))); const o = rows.at(-1)[3]; rim[q].push([o[0], o[2]]); } k0.sheet(rows, ink, { both: true, along: true, uv: (i, j, q) => [q[0], -q[2]], tone: (t, v) => 0.78 + 0.25 * v * (1 - v) * 2 + 0.2 * drift(t * 30, v * 3, 7) }); }));
    k0.c.sea?.shore({ x: 0, z: 0 }, [...rim[0], ...rim[1].reverse()]); }
  // boards sprung out of the deck beside the way, a coaming, cargo that slid down to it
  for (let i = 0; i < 12; i++) { const e = i % 2 ? 1 : -1, u = e * (G + 0.6 + 4.2 * pick(i, seed)), v = (pick(i, 2, seed) - 0.5) * 20, l = (2 + 3 * pick(i, 3)) * 0.5, t = pick(i, 5) * 3; const o = S(u, (abs(u) < G + 2.4 ? h : deckY(u)) + 0.35, v); k.beam([[o[0] - cos(t) * l, o[1], o[2] - sin(t) * l], [o[0] + cos(t) * l, o[1] + 0.2 + 0.5 * pick(i, 7), o[2] + sin(t) * l]], 0.3, 0.08, shade(W('oak'), 0.6 + 0.5 * pick(i, 8))); }
  for (let i = 0; i < 6; i++) { const e = i % 2 ? 1 : -1, u = e * (G + 6 + 3 * pick(i, 11, seed)), v = (i < 3 ? 1 : -1) * (5 + 5 * pick(i, 12, seed)), c = at(p, a, u * s, v * s), d = at(c, a + 1.57 + 0.5 * pick(i, 13), 1.1), Y = (deckY(u) + 0.75) * s; WORKS.barrel?.(k, c, d, Y, Y, 0.4, false); }
  // a hatch on either side with its grating, a gun that broke loose, and the bulkhead under the after deck
  for (const [u, w, d] of [[-24, 4.2, 3], [26, 3.4, 3.2]]) { const D = (e, v, z = 0) => S(u + e, deckY(u + e) + z, v); for (const v of [-d, d]) k.beam([D(-w, v, 0.35), D(w, v, 0.35)], 0.32, 0.55, shade(W('timber'), 0.85)); for (const e of [-w, w]) k.beam([D(e, -d - 0.2, 0.35), D(e, d + 0.2, 0.35)], 0.32, 0.55, shade(W('timber'), 0.95)); k.polygon([D(-w, -d, 0.12), D(-w, d, 0.12), D(w, d, 0.12), D(w, -d, 0.12)], shade(W('tar'), 0.25)); for (let e = -w + 0.6; e < w; e += 0.62) k.beam([D(e, -d, 0.5), D(e, d, 0.5)], 0.13, 0.12, shade(W('oak'), 0.75)); for (let v = -d + 0.6; v < d; v += 0.62) k.beam([D(-w, v, 0.56), D(w, v, 0.56)], 0.13, 0.1, shade(W('oak'), 0.9)); }
  { const x = 33.7, y0 = 9.2, y1 = 15.6, z = 11.6, put = (v, Y, w, H, c, o = 0.12) => k.prism([S(x, Y, v - w / 2), S(x, Y, v + w / 2), S(x - o / s, Y, v + w / 2), S(x - o / s, Y, v - w / 2)], [S(x, Y + H, v - w / 2), S(x, Y + H, v + w / 2), S(x - o / s, Y + H, v + w / 2), S(x - o / s, Y + H, v - w / 2)], c);
    for (let i = 0; i <= 8; i++) put(-z + (2 * z * i) / 8, y0, 0.5, y1 - y0, shade(W('oak'), 0.7), 0.2); for (const Y of [y0, 12.9, y1 - 0.2]) put(0, Y, z * 2, 0.42, Y > 13 ? B('aged') : shade(W('oak'), 0.6), 0.32); put(0, y0, 3.4, 3.6, shade(W('tar'), 0.5), 0.16); for (const v of [-1.8, 1.8]) put(v, y0, 0.45, 3.9, B('aged'), 0.3);
    for (const v of [-7.2, -4.4, 4.4, 7.2]) { const lit = pick(v, seed) < 0.6; put(v, y0 + 1.4, 1.7, 1.9, lit ? ['ember', [1.1, 0.46, 0.11]] : shade(W('tar'), 0.4), 0.14); put(v, y0 + 1.4, 0.14, 1.9, W('tar'), 0.24); put(v, y0 + 2.3, 1.7, 0.14, W('tar'), 0.24); }
    for (const v of [-10, 10]) { for (const e of [-1, 1]) k.beam([S(x - 7, y0 - 0.6, v + e), S(x, y1 + 0.2, v + e)], 0.12, 0.34, shade(W('timber'), 0.8)); for (let i = 1; i < 11; i++) { const t = i / 11, Y = y0 - 0.6 + (y1 + 0.8 - y0) * t; k.beam([S(x - 7 + 7 * t, Y, v - 1), S(x - 7 + 7 * t, Y, v + 1)], 0.32, 0.07, shade(W('oak'), 0.85)); } }
    for (let i = 0; i <= 12; i++) { const v = -z + (2 * z * i) / 12; k.beam([S(x + 0.3, y1, v), S(x + 0.3, y1 + 1.7, v)], 0.13, 0.13, shade(W('oak'), 0.8), { up: [1, 0, 0] }); } k.beam([S(x + 0.3, y1 + 1.75, -z), S(x + 0.3, y1 + 1.75, z)], 0.26, 0.15, shade(W('oak'), 0.9)); }
  // what still stands of her rig
  const e = floor(seed * 97) % 3 === 0 ? -1 : 1, tall = e * (G + 8.5), stub = [-e * (G + 9), -e * (G + 10.5)]; WORKS.mast(k, at(p, a, tall * s, 0), a, (h + 3.2) * s, (36 + 8 * pick(seed, 4)) * s, s * 0.98); { const m = S(stub[0], h + 3, 0); k.spindle(m, S(stub[1], h + 15, 1.2), [[0.95 * s, 0], [0.8 * s, 0.9], [0.45 * s, 0.97], [0.1 * s, 1]], shade(W('timber'), 0.85), { n: 12 }); for (const f of [0.25, 0.6]) k.spindle(mix3(m, S(stub[1], h + 15, 1.2), f), mix3(m, S(stub[1], h + 15, 1.2), f + 0.03), [[0.98 * s, 0], [0.98 * s, 1]], F('rust'), { n: 12 }); }
  const spar = [S(-39, h + 8.6, 0), S(-58, h + 15.5, 0)]; k.spindle(...spar, [[0.72 * s, 0], [0.6 * s, 0.6], [0.3 * s, 1], [0, 1.003]], shade(W('timber'), 0.9), { n: 12 }); const head = S(tall, h + 3.2 + 23, 0);
  for (const [A, Z, d] of [[head, spar[1], 2.4], [head, S(stub[1], h + 15, 1.2), 1.2], [head, S(50, 16.8, 6), 1]]) k.tube(Array.from({ length: 11 }, (_, i) => { const t = i / 10, q = mix3(A, Z, t); return [q[0], q[1] - 4 * d * t * (1 - t), q[2]]; }), 0.055, OLD, { n: 5, cap: false });
  for (const [e, v] of [[1, 1], [-1, -1]]) { const o = S(e * (G + 1), h, v * 11.6), t = [o[0], o[1] + 3.2, o[2]]; k.beam([o, t], 0.26, 0.26, W('tar'), { up: [1, 0, 0] }); lantern(k, [t[0], t[1] + 0.15, t[2]], 1.05, { strength: 1, reach: 8, real: e > 0 }); }
}

/* ---------- a ship along the road ---------- */
function through(k, b, { p, y, a, turn: l, way }) {
  const seed = pick(p[1], p[0]), P = place(k, p, a), half = b.w + 2.4, H = 10.5, C = [[0.62, -2.6], [0.9, -1], [1, 1], [1.04, 3.4], [1, 6.2], [0.9, 8.6], [0.8, 10.4]], frame = curve(C, 6), N = frame.length - 1;
  // w: +1 at her bow, -1 at her stern. She narrows forward, but never closer than the road
  const env = (u) => { const w = (u * way * 2) / l; return w > 0 ? 1 - 0.13 * w ** 2 : 1 - 0.05 * w ** 2; }, sheer = (u) => 1 + 0.16 * ((u * 2) / l) ** 2;
  const on = (u, f, side, o = 0) => { const i = min(N - 1, floor(f * N)), [m, Y] = mix3([...frame[i], 0], [...frame[i + 1], 0], f * N - i); return P(u, y + (Y > 0 ? Y * sheer(u) : Y), side * max(b.w + 0.75, half * m * env(u) + o)); };
  const up = [cos(a), 0, sin(a)], ends = (u) => 1 - max(0, (abs(u) * 2) / l - 0.62) / 0.38, top = (u, side) => min(1, 0.3 + 0.95 * ends(u) + 0.22 * (drift(u * 0.2 + seed * 20, side * 3, 5) - 0.5)) * (pick(round(u * 3), side, seed) < 0.1 ? 0.62 : 1);
  const n = round(l / 1.75), U = (i) => -l / 2 + (l * i) / n;
  for (const side of [-1, 1]) {
    for (let i = 0; i <= n; i++) { const u = U(i) + 0.3 * (pick(i, side, seed) - 0.5), T = max(0.3, top(u, side)), lean = 0.5 * (pick(i, seed, side + 2) - 0.5); k.beam(Array.from({ length: 13 }, (_, j) => { const o = on(u, (T * j) / 12, side, -0.2); return [o[0] + cos(a) * lean * (j / 12), o[1], o[2] + sin(a) * lean * (j / 12)]; }), 0.46, 0.52, shade(W('bone'), 0.42 + 0.34 * pick(i, side, 3)), { up, taper: (t) => 1.12 - 0.42 * t }); }
    // strakes, whole along the bilge and mostly gone above
    const rows = 15, F0 = 0.1, F1 = 0.97; for (let j = 0; j < rows; j++) { const f0 = F0 + ((F1 - F0) * j) / rows, f1 = F0 + ((F1 - F0) * (j + 0.965)) / rows, wale = j === 7 || j === 12; let u = -l / 2 + 2.6 * pick(j, side, seed), i = 0;
      while (u < l / 2 - 1.5) { const d = min(l / 2 - u, 4.5 + 5 * pick(j, i, side)), m = u + d / 2, gone = (j > 3 && drift(m * 0.075 + seed * 30, f0 * 4 + side * 7, 41) > (wale ? 0.72 : 0.7 - 0.018 * j)) || f1 > top(m, side) + 0.04; i++; if (!gone) { const q = max(2, round(d / 1.1)), c = shade(W(j < 5 ? 'tar' : 'timber'), (j < 5 ? 1.35 : wale ? 0.45 : 0.82) * (0.72 + 0.55 * pick(j, i, seed))), o = wale ? 0.42 : 0.24; k.sheet(Array.from({ length: q + 1 }, (_, e) => { const x = u + 0.04 + ((d - 0.08) * e) / q; return [on(x, f0, side, o - 0.16), on(x, f0 + 0.002, side, o), on(x, f1 - 0.002, side, o), on(x, f1, side, o - 0.16), on(x, f0, side, o - 0.16)]; }), c, { along: true, both: true, tone: (t, v, r) => 0.8 + 0.4 * drift(r[0] * 0.3 + r[2] * 0.3, r[1] * 0.14, 9) }); } u += d; } }
    // the clamp the deck beams lay on, and what is left of the gun deck along the wall
    k.beam(Array.from({ length: n + 1 }, (_, i) => on(U(i) * 0.8, 0.72, side, -0.62)), 0.34, 0.5, shade(W('oak'), 0.55));
    // inside: the ceiling between the road and the frames, with salt drifted over it
    const m = 5; k.sheet(Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => { const o = on(U(i), 0.24, side, -0.1), q = P(U(i), y, side * (b.w - 0.3)); return mix3(q, o, j / m).map((v, e) => (e === 1 ? k.y + y - 0.14 + 0.5 * (j / m) ** 2 : v)); })), shade(W('oak'), 0.5), { along: true, both: true, tone: (t, v) => 0.7 + 0.5 * pick(round(v * m), round(t * 9), seed) });
  }
  // deck beams overhead on their knees: a few whole, some hanging broken from one side
  const M = floor(l / 5.6); for (let i = 0; i < M; i++) { const u = (i + 0.5 - M / 2) * 5.6 * 0.86, r = pick(i, seed, 31), A = on(u, 0.74, -1, -0.5), Z = on(u, 0.74, 1, -0.5), mid = mix3(A, Z, 0.5); mid[1] += 0.45; if (top(u, 1) < 0.74 || top(u, -1) < 0.74) continue;
    if (r < 0.62) k.beam(curve([A, mid, Z], 5), 0.44, 0.46, shade(W('oak'), 0.5 + 0.2 * r)); else for (const [E, O, t] of [[A, Z, 0.16 + 0.12 * r], [Z, A, 0.1 + 0.2 * pick(i, 33)]]) k.beam([E, mix3(E, O, t).map((v, e) => (e === 1 ? v - 0.1 : v))], 0.44, 0.46, shade(W('oak'), 0.55), { taper: (e) => 1 - 0.35 * e });
    for (const side of [-1, 1]) k.beam(curve([on(u, 0.55, side, -0.55), mix3(on(u, 0.72, side, -0.7), [0, 0, 0], 0), mix3(on(u, 0.74, side, -0.5), on(u, 0.74, -side, -0.5), 0.12)], 4), 0.28, 0.3, shade(W('bone'), 0.6)); 
    if (r > 0.35 && r < 0.62) { const q = mix3(A, Z, 0.24 + 0.5 * pick(i, 35)); k.tube(Array.from({ length: 7 }, (_, j) => [q[0] + 0.1 * sin(j + i), q[1] - 0.2 - j * 0.42, q[2] + 0.12 * cos(j * 1.3)]), 0.045, ROPE, { n: 5 }); } }
  // boards of the gun deck still lying on the beams, close along both sides
  for (const side of [-1, 1]) for (let j = 0; j < 4; j++) for (let i = 0; i < l / 7; i++) { if (drift(i * 0.7 + seed * 7, side + j * 0.16, 77) > 0.52) continue; const u0 = -l * 0.38 + i * 6.2 + 1.5 * pick(i, j), u1 = min(l * 0.4, u0 + 4 + 2 * pick(j, i)); if (u1 - u0 < 1 || top(u0, side) < 0.76 || top(u1, side) < 0.76) continue; const f = (u) => { const o = on(u, 0.74, side, -0.6 - 0.44 * j); return [o[0], o[1] + 0.3, o[2]]; }; k.beam([f(u0), f((u0 + u1) / 2), f(u1)], 0.4, 0.09, shade(W('oak'), 0.55 + 0.35 * pick(i, j, side))); }
  // her stem still stands beside the way out, thrown down on one side; the sternpost lies at the other end
  { const e = way * (l / 2 + 1.5), v = b.w + 2.8; k.beam(curve([P(e, -1.4, v), P(e + way * 0.8, y + 2, v + 0.3), P(e + way * 2.6, y + 5.4, v + 0.7), P(e + way * 5.4, y + 8.6, v + 1.3)], 6), 0.72, 0.95, shade(W('bone'), 0.55), { up: unit([cos(a), 0.2, sin(a)]), taper: (t) => 1.1 - 0.4 * t }); }
  for (const [u, side] of [[-l * 0.27, 1], [l * 0.2, -1]]) { const o = on(u, 0.6, side, -0.75); k.tube([[o[0], o[1] + 1.1, o[2]], o], 0.035, F('black'), { n: 4 }); lantern(k, [o[0], o[1] - 1, o[2]], 1.05, { strength: 1.1, reach: 9, real: true }); }
}
void B; void len; void unit;
