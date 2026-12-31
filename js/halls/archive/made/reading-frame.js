// The sewing frame. Eight cords run from brass pegs on the great beam down through the slotted bed to a roller under it, and against
// them the folded sections are sewn into a book. Built from sheet 04 of High Water.
import { at, sides, E, motion } from '../craft.js';
import { KIT, cluster, moulded, strap } from './kit.js';
import { pick, TAU } from './bench.js';
import { m, place, boxes, side, strip, curl, pinned, OAK, SHADE, PIT, EDGE, IRON, STEEL, BRASS, OLD, STONE, CREAM, CORD, RED, ROPE } from './reading-tools.js';

const { sin, cos, PI, abs } = Math;
const S0 = 0.46, POST = 5.78, UNDER = 11.42, OVER = 12.68, BED = 3.86, KNOT = 8.0, HIGH = 10.3, ROLL = 2.55; // heights: base, beam, bed, the two knots of a cord, the roller
const CORDS = Array.from({ length: 8 }, (_, i) => -2.45 + 0.7 * i);
const TIMBER = m('walnut', [0.31, 0.2, 0.125]), OLDOAK = m('walnut', [0.25, 0.155, 0.098]), LINE = ROPE;

function knot(k, P, r, c, tails = true) { const [x, y, z] = P; for (const d of [-1, 0, 1]) k.tube(Array.from({ length: 7 }, (_, i) => { const t = (i / 7) * TAU; return [x + cos(t) * r * 1.35, y + d * r * 1.25 + 0.35 * r * sin(t + d), z + sin(t) * r * 1.35]; }), r * 0.72, c, { n: 5, closed: true }); if (tails) for (const s of sides) k.tube([[x + s * r, y - r, z], [x + s * r * 2.6, y - r * 3.4, z + r], [x + s * r * 3.1, y - r * 6.2, z + r * 1.6]], r * 0.5, c, { n: 4 }); }
// a hand wheel in the plane across x and y, its axle along z. f: the way it faces
function handwheel(k, q, y, f, r, spokes, c = STEEL) {
  const V = place(k, q, f), n = 26; k.tube(Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU; return V(cos(t) * r, y + sin(t) * r, 0); }), 0.062 * r + 0.012, c, { n: 7, closed: true });
  k.spindle(V(0, y, -0.12), V(0, y, 0.16), [[0, 0], [0.15 * r, 0], [0.18 * r, 0.2], [0.18 * r, 0.7], [0.1 * r, 0.85], [0.1 * r, 1], [0, 1]], IRON, { n: 12 });
  for (let i = 0; i < spokes; i++) { const t = ((i + 0.5) / spokes) * TAU; k.tube([V(cos(t) * r * 0.14, y + sin(t) * r * 0.14, 0), V(cos(t) * r * 0.55, y + sin(t) * r * 0.55, 0.015), V(cos(t) * r * 0.98, y + sin(t) * r * 0.98, 0)], (u) => 0.05 * r * (1.1 - 0.6 * sin(PI * u) * 0.6), c, { n: 6, cap: false }); }
  const h = [cos(0.6) * r, y + sin(0.6) * r]; k.spindle(V(h[0], h[1], 0), V(h[0], h[1], 0.1 + 0.4 * r), [[0, 0], [0.03, 0], [0.03, 0.15], [0.055, 0.2], [0.075, 0.55], [0.055, 0.95], [0, 1]], EDGE, { n: 9 });
}
function base(k, p, a, B, id) {
  const row = (w, d, y, h, n, tone) => { for (const s of sides) { let u = -w / 2; for (let i = 0; i < n; i++) { const l = i === n - 1 ? w / 2 - u : (w / n) * (0.8 + 0.4 * pick(id + i, s, y)); B(u + l / 2, s * (d / 2 - 0.45), l - 0.014, 0.9, y, h * (0.965 + 0.035 * pick(i, id)), m(...STONE, tone * (0.84 + 0.32 * pick(i, s, id + y)))); u += l; } } for (const s of sides) for (let i = 0; i < 2; i++) B(s * (w / 2 - 0.45), (i - 0.5) * (d - 1.8) / 2, 0.9, (d - 1.8) / 2 - 0.012, y, h, m(...STONE, tone * (0.9 + 0.2 * pick(i, s, id)))); };
  row(16, 6, 0, 0.26, 7, 1); row(14.9, 5.3, 0.26, S0 - 0.26, 9, 1.12); for (let i = 0; i < 6; i++) B(-5.85 + 2.34 * i, 0, 2.32, 3.55, 0.2, S0 - 0.215, m(...STONE, 0.86 + 0.24 * pick(i, id, 4)));
}
function gallows(k, p, a, V, B, Z, id) {
  for (const s of sides) {
    const x = s * POST, W = 1.12, D = 1.0, f = [-sin(a), cos(a)];
    // a sledge, an iron shoe, the post, two raking shores
    Z(x, 0.78, [[-2.62, S0], [2.62, S0], [2.62, S0 + 0.26], [2.4, S0 + 0.42], [-2.4, S0 + 0.42], [-2.62, S0 + 0.26]], SHADE); for (const t of sides) B(x, t * 2.3, 0.86, 0.34, S0, 0.47, STEEL);
    k.box(at(p, a, x), W, D, S0 + 0.3, UNDER - S0 - 0.3, TIMBER, a); moulded(k, at(p, a, x), W, D, a, S0, [[0, 0.17], [0.62, 0.17], [0.74, 0.03]], STEEL);
    for (const t of sides) for (const u of [-0.42, 0.42]) k.rivet(V(x + u, S0 + 0.36, t * (D / 2 + 0.17)), [f[0] * t, 0, f[1] * t], 0.07, IRON);
    for (const t of sides) {
      k.bar3(V(x, 4.55, t * 0.58), V(x, S0 + 0.36, t * 2.12), 0.5, 0.3, OLDOAK); k.box(at(p, a, x, t * 0.62), 0.66, 0.34, 4.18, 0.62, STEEL, a); k.rivet(V(x, 4.5, t * 0.79), [f[0] * t, 0, f[1] * t], 0.075, IRON); k.box(at(p, a, x, t * 2.1), 0.62, 0.5, S0 + 0.4, 0.12, STEEL, a);
      // the plates that hold the beam, bolted through post and beam
      B(x, t * 0.585, 0.56, 0.075, UNDER - 1.15, OVER - UNDER + 1.2, STEEL); for (const y of [UNDER - 0.86, UNDER - 0.3, UNDER + 0.36, UNDER + 0.94]) k.rivet(V(x, y, t * 0.62), [f[0] * t, 0, f[1] * t], 0.085, IRON);
    }
    B(x, 0, 0.56, 1.22, OVER + 0.0, 0.06, STEEL);
    for (const y of [8.35, 5.3]) strap(k, at(p, a, x), W, D, a, y, y > 6 ? 0.44 : 0.26, STEEL);
    // a knee from post to beam, pegged at both its ends
    const A = V(x - s * 0.5, 8.95, 0), C = V(s * 3.1, UNDER + 0.05, 0); k.bar3(A, C, 0.46, 0.44, OLDOAK); for (const t of sides) { k.rivet(V(x - s * 0.24, 9.28, t * 0.51), [f[0] * t, 0, f[1] * t], 0.06, EDGE); k.rivet(V(s * 3.36, UNDER + 0.3, t * 0.56), [f[0] * t, 0, f[1] * t], 0.06, EDGE); }
  }
  // the beam: one trunk, checked at both its ends
  B(0, 0, 13.7, 1.1, UNDER, OVER - UNDER, m(...TIMBER, 1.06)); for (const s of sides) { B(s * 6.86, 0, 0.05, 1.0, UNDER + 0.06, OVER - UNDER - 0.12, m('walnut', [0.42, 0.29, 0.18])); for (const [y, h] of [[0.86, 0.05], [0.42, 0.035]]) for (const t of sides) B(s * 6.4, t * 0.552, 0.86, 0.01, UNDER + y, h, PIT); }
  for (let i = 0; i < 5; i++) { const x = -4 + 2.1 * i + pick(i, id), t = i % 2 ? 1 : -1; B(x, t * 0.552, 0.7 + pick(id, i), 0.008, UNDER + 0.25 + 0.6 * pick(i, 3, id), 0.02, PIT); }
}
function cords(k, V, B, id) {
  for (const [i, x] of CORDS.entries()) {
    const q = (y, z) => V(x, y, z), [px, , pz] = q(0, 0); k.lathe([px, pz], OVER - 0.02, [[0.1, 0], [0.1, 0.05], [0.066, 0.09], [0.06, 0.3], [0.085, 0.36], [0.078, 0.6], [0.105, 0.68], [0.1, 0.76], [0, 0.79]], BRASS, { n: 11 });
    k.tube(Array.from({ length: 21 }, (_, j) => { const t = (j / 20) * 2.6 * TAU; return V(x + cos(t) * 0.09, OVER + 0.13 + 0.05 * (j / 7), sin(t) * 0.09); }), 0.028, LINE, { n: 5 }); // turns round the peg
    for (const s of sides) {
      for (const e of sides) k.tube([V(x + e * 0.07, OVER + 0.16, 0.02 * s), V(x + e * 0.13, OVER + 0.03, s * 0.5), V(x + e * 0.13, OVER - 0.1, s * 0.6), V(x + e * 0.1, UNDER + 0.2, s * 0.595), V(x + e * 0.02, HIGH + 0.08, s * 0.44)], 0.03, LINE, { n: 5, cap: false });
      knot(k, V(x, HIGH, s * 0.43), 0.038, LINE); k.tube([V(x, HIGH, s * 0.43), V(x, KNOT + 0.1, s * 0.03)], 0.034, LINE, { n: 6, cap: false });
    }
    knot(k, V(x, KNOT, 0), 0.05, LINE); k.tube([V(x, KNOT, 0), V(x, 5.6, 0.002), V(x, BED, 0), V(x, ROLL + 0.12, -0.06)], 0.05, m('lacquer', [0.56, 0.036, 0.03]), { n: 7, cap: false });
    knot(k, V(x, BED + 0.34, 0), 0.06, CORD, false); knot(k, V(x, ROLL + 0.02, -0.04), 0.09, LINE, true);
  }
  // spare rope is kept wound round the beam
  for (const x of [-3.0, 3.05]) for (let j = 0; j < 5; j++) { const u = x + 0.075 * (j - 2), o = 0.02 * pick(j, x, id); k.tube([V(u, OVER + 0.03 + o, 0), V(u, OVER + 0.02, 0.52), V(u + 0.02, OVER - 0.08, 0.585), V(u, UNDER + 0.08, 0.585), V(u, UNDER - 0.03, 0.5), V(u, UNDER - 0.035, -0.5), V(u, UNDER + 0.08, -0.585), V(u + 0.02, OVER - 0.08, -0.585), V(u, OVER + 0.02, -0.52)], 0.036, LINE, { n: 5, closed: true }); }
}
function bed(k, p, a, V, B, id) {
  const X = 4.4, z0 = -1.35, z1 = 2.62, f = [-sin(a), cos(a)];
  for (const s of sides) { for (const z of [z0, z1 - 0.05]) { B(s * X, z, 0.56, 0.56, S0, BED - S0 + 0.02, OLDOAK); B(s * X, z, 0.7, 0.7, S0, 0.2, STEEL); B(s * X, z, 0.64, 0.64, BED - 0.72, 0.72, STEEL); for (const e of sides) k.rivet(V(s * X, BED - 0.36, z + e * 0.32), [f[0] * e, 0, f[1] * e], 0.075, IRON); } B(s * X, (z0 + z1) / 2, 0.36, z1 - z0 - 0.5, BED - 0.58, 0.5, TIMBER); B(s * X, (z0 + z1) / 2, 0.24, z1 - z0 - 0.4, S0 + 0.62, 0.3, OLDOAK); }
  B(0, z1 - 0.2, 8.4, 0.24, S0 + 0.62, 0.3, OLDOAK); B(0, z0, 8.4, 0.3, BED - 0.62, 0.5, TIMBER);
  // two beams are cut with a slot for every cord: the one they pass through and the front one
  const cut = [-X + 0.28, ...CORDS, X - 0.28]; for (const [z, d, h] of [[0, 0.46, 0.84], [z1 - 0.02, 0.4, 0.94]]) { B(0, z, 2 * X - 0.5, d, BED - h, h - 0.34, TIMBER); for (let i = 1; i < cut.length; i++) { const l = cut[i - 1] + (i > 1 ? 0.1 : 0), r = cut[i] - (i < cut.length - 1 ? 0.1 : 0); B((l + r) / 2, z, r - l, d, BED - 0.35, 0.35 + (z ? 0.0 : 0.035), m(...TIMBER, 0.94 + 0.16 * pick(i, id))); } for (const x of CORDS) B(x, z, 0.21, d - 0.1, BED - 0.36, 0.03, PIT); }
  // slats, a finger apart
  const n = 17; for (let i = 0; i < n; i++) { const x = -X + 0.5 + (i * (2 * X - 1)) / (n - 1); for (const [u, v] of [[z0 + 0.17, -0.25], [0.25, z1 - 0.24]]) B(x, (u + v) / 2, 0.42, v - u, BED - 0.11, 0.1, m(...OAK, 0.8 + 0.4 * pick(i, id, u))); }
  // the roller under the bed keeps the cords tight. A ratchet holds it
  k.spindle(V(-X, ROLL, -0.06), V(X + 0.25, ROLL, -0.06), [[0, 0], [0.13, 0], [0.13, 1], [0, 1]], STEEL, { n: 14 }); const q = at(p, a, X + 0.36, -0.06), g = a - E; for (let i = 0; i < 12; i++) { const t = (i / 12) * TAU; k.bar3(place(k, q, g)(cos(t) * 0.2, ROLL + sin(t) * 0.2, 0), place(k, q, g)(cos(t + 0.18) * 0.4, ROLL + sin(t + 0.18) * 0.4, 0), 0.09, 0.09, IRON); } k.spindle(V(X + 0.3, ROLL, -0.06), V(X + 0.42, ROLL, -0.06), [[0, 0], [0.31, 0], [0.31, 1], [0, 1]], STEEL, { n: 18 });
  // the screw of the front clamp
  k.spindle(V(-X, 3.25, z1 - 0.1), V(-X, 3.25, z1 + 0.42), [[0, 0], [0.085, 0], [0.085, 0.93], [0, 1]], STEEL, { n: 10 }); handwheel(k, at(p, a, -X, z1 + 0.36), 3.25, a, 0.8, 5);
}
// Behind the cords stands the sloping trough the folded sections wait in
function hopper(k, p, a, V, B, id) {
  const W = 7.5, za = -1.0, zb = -2.72, ya = 4.55, yb = 6.35, L = Math.hypot(za - zb, yb - ya), ny = (za - zb) / L, nz = (yb - ya) / L, S = (u, t, h) => V(u, (ya + yb) / 2 - (t / L) * (yb - ya) + ny * h, (za + zb) / 2 + (t / L) * (za - zb) + nz * h), H = L / 2;
  const board = (u0, u1, t0, t1, h0, h1, c) => { const P = [[u0, t0], [u1, t0], [u1, t1], [u0, t1]]; k.prism(P.map(([u, t]) => S(u, t, h0)), P.map(([u, t]) => S(u, t, h1)), c); };
  for (let i = 0; i < 4; i++) board(-W / 2, W / 2, -H + (i * L) / 4, -H + ((i + 1) * L) / 4 - 0.012, -0.1, 0, m(...OAK, 0.78 + 0.4 * pick(i, id, 6))); board(-W / 2 - 0.06, W / 2 + 0.06, H, H + 0.11, -0.12, 0.42, TIMBER); for (const s of sides) board(s * (W / 2) - 0.06, s * (W / 2) + 0.06, -H, H, -0.12, 0.2, TIMBER);
  for (const s of sides) { B(s * 2.95, zb + 0.18, 0.42, 0.42, S0, yb - S0 - 0.16, OLDOAK); B(s * 2.95, za - 0.12, 0.36, 0.36, S0, ya - S0 - 0.1, OLDOAK); B(s * 2.95, (za + zb) / 2, 0.24, 1.5, 2.2, 0.28, OLDOAK); } B(0, zb + 0.18, 5.6, 0.24, 2.2, 0.34, OLDOAK);
  // three heaps, each fanned out by the hands that took from it
  for (const [i, [u, n, w]] of [[-2.35, 6, 2.0], [0.05, 3, 1.5], [2.35, 7, 2.05]].entries()) { board(u - w * 0.46, u + w * 0.46, H - 1.72 - 0.1 * i, H - 0.03, 0.004, 0.05 * n, m(...CREAM, 0.9 + 0.1 * i)); for (let j = 0; j < 3; j++) { const T = (x, y, h) => S(x, y, h + 0.05 * n + 0.02 * j); pinned(k, T, u + 0.1 * (pick(i, j, id) - 0.5), H - 0.98 - 0.08 * j, w * (1 - 0.04 * j), 1.9 - 0.12 * j, 0.09 * (pick(j, i, id) - 0.5), j === 2 && i ? 'print' : 'blank', id + i * 3 + j, 0.12); } }
  // thread runs from the cords to the section that is next
  for (const i of [2, 5]) { const x = CORDS[i], z0 = S(x * 0.7, H - 0.25, 0.3); k.tube([V(x, KNOT - 0.12, 0), [0, 1, 2].map((e) => (V(x, KNOT - 0.12, 0)[e] + z0[e]) / 2 - (e === 1 ? 0.12 : 0)), z0], 0.012, RED, { n: 4, cap: false }); }
}
// The half of a book that is already sewn: sections against the cords, held down by two clamps
function block(k, p, a, V, B, id) {
  const w = 3.6, d = 1.62, zc = 1.0, n = 9, y0 = BED + 0.06, t = 0.115; B(0, zc, w + 0.16, d + 0.12, BED - 0.005, 0.07, m('leather', 'leather'));
  for (let i = 0; i < n; i++) { const o = 0.03 * (pick(i, id) - 0.5), y = y0 + i * t, c = m(...CREAM, 0.86 + 0.34 * pick(id, i, 8)), z = zc + o, x = o * 1.5; for (const j of [0, 1]) B(x, z + 0.03, w * (0.985 + 0.02 * pick(i, j)), d - 0.12, y + j * t * 0.5, t * 0.5 - 0.006, c); k.spindle(V(x - w / 2, y + t / 2, z - d / 2 + 0.05), V(x + w / 2, y + t / 2, z - d / 2 + 0.05), [[0, 0], [t * 0.47, 0], [t * 0.47, 1], [0, 1]], c, { n: 7 }); for (const u of CORDS) if (abs(u) < w / 2) k.tube([V(u - 0.09, y + t * 0.5, z - d / 2 - 0.0), V(u, y + t * 0.62, z - d / 2 - 0.028), V(u + 0.09, y + t * 0.5, z - d / 2 - 0.0)], 0.016, RED, { n: 4, cap: false }); }
  const top = y0 + n * t, T = (u, v, h) => V(u, top + h, zc + v); pinned(k, T, 0, 0.02, d * 0.98, w * 0.99, PI / 2, 'blank', id, 0.02); for (const x of [-1.32, 1.32]) B(x, zc, 0.07, d - 0.06, top + 0.012, 0.012, RED); pinned(k, T, -0.5, 0.1, 0.8, 1.1, 0.35, 'print', id + 2);
  for (const x of [-1.32, 1.32]) for (const e of [0, 1]) { const z = zc + (e ? d / 2 + 0.1 : d / 2 - 0.34); if (!e) { B(x, zc + d / 2 - 0.2, 0.26, 0.86, top + 0.03, 0.1, STEEL); continue; } k.spindle(V(x, BED - 0.5, z), V(x, top + 0.42, z), [[0, 0], [0.06, 0], [0.06, 1], [0, 1]], IRON, { n: 9 }); k.lathe(at(p, a, x, z), top + 0.13, [[0.06, 0], [0.13, 0], [0.13, 0.1], [0.06, 0.14]], STEEL, { n: 6 }); for (const s of sides) k.tube([V(x, top + 0.24, z), V(x + s * 0.12, top + 0.27, z), V(x + s * 0.19, top + 0.38, z), V(x + s * 0.1, top + 0.36, z), V(x, top + 0.26, z)], 0.028, STEEL, { n: 5 }); }
}
// The weight that keeps the roller tight goes up and down on the crank wheel by the right-hand post, one rope for both
function counterweight(k, p, a, V, B, id) {
  const x = POST + 0.92, R = 0.86, y = 3.3, py = 9.5, r = 0.4, swing = 0.55, speed = 0.42, f = a - E, q = at(p, a, x);
  B(POST + 0.62, 0, 0.3, 0.5, y - 0.26, 0.52, STEEL); k.spindle(V(POST + 0.5, y, 0), V(x + 0.12, y, 0), [[0, 0], [0.1, 0], [0.1, 1], [0, 1]], IRON, { n: 10 });
  // an open fork: two flat irons come down from a yoke on either side of the wheel, and a hook bolted to the post carries it
  for (const t of sides) { k.beam([V(x + t * 0.06, py + 0.62, 0), V(x + t * 0.15, py + 0.5, 0), V(x + t * 0.16, py + 0.2, 0), V(x + t * 0.16, py - 0.12, 0)], 0.13, 0.035, STEEL, { up: [cos(a), 0, sin(a)] }); k.spindle(V(x + t * 0.13, py, 0), V(x + t * 0.215, py, 0), [[0, 0], [0.12, 0], [0.12, 0.7], [0.07, 1], [0, 1]], IRON, { n: 12 }); }
  k.spindle(V(x, py + 0.56, 0), V(x, py + 0.78, 0), [[0, 0], [0.09, 0], [0.1, 0.5], [0.05, 1], [0, 1]], IRON, { n: 10 }); B(POST + 0.585, 0, 0.05, 0.36, py + 0.36, 0.86, STEEL); for (const y of [0.48, 1.1]) for (const t of sides) k.rivet(V(POST + 0.61, py + y, t * 0.11), [cos(a), 0, sin(a)], 0.04, IRON);
  k.tube([V(POST + 0.58, py + 1.02, 0), V(x - 0.16, py + 1.04, 0), V(x, py + 0.96, 0), V(x, py + 0.7, 0)], 0.06, IRON, { n: 8 }); k.bar3(V(POST + 0.58, py + 0.52, 0), V(x - 0.1, py + 0.98, 0), 0.09, 0.05, STEEL); k.spindle(V(x - 0.24, py, 0), V(x + 0.24, py, 0), [[0, 0], [0.09, 0], [0.09, 1], [0, 1]], IRON, { n: 9 });
  const sheave = (yy, rr, w) => k.spindle(V(x - w, yy, 0), V(x + w, yy, 0), [[0, 0], [rr, 0], [rr, 0.22], [rr * 0.86, 0.36], [rr * 0.86, 0.64], [rr, 0.78], [rr, 1], [0, 1]], OLD, { n: 22 });
  motion(k, q, py, f, 'swing', speed, () => { // a wheel one can see through: rim with its groove, five arms, a boss
    const n = 26, cut = [[r, -0.09], [r, -0.05], [r * 0.87, -0.02], [r * 0.87, 0.02], [r, 0.05], [r, 0.09], [r * 0.74, 0.07], [r * 0.74, -0.07]]; for (let j = 0; j < cut.length; j++) { const [A, C] = [cut[j], cut[(j + 1) % cut.length]], ring = ([q, w]) => Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU; return V(x + w, py + sin(t) * q, cos(t) * q); }); k.sheet([ring(A), ring(C)], OLD, { around: true, flip: true }); }
    for (let i = 0; i < 5; i++) { const t = (i / 5) * TAU; k.bar3(V(x, py + sin(t) * 0.08, cos(t) * 0.08), V(x, py + sin(t) * r * 0.78, cos(t) * r * 0.78), 0.075, 0.055, OLD); } k.spindle(V(x - 0.1, py, 0), V(x + 0.1, py, 0), [[0, 0], [0.1, 0], [0.1, 1], [0, 1]], OLD, { n: 12 });
  }, 0, (swing * R) / r);
  motion(k, q, y, f, 'swing', speed, () => { sheave(y, R, 0.12); handwheel(k, at(p, a, x + 0.24), y, f, R * 0.96, 6, IRON); }, 0, swing);
  // the running part passes straight up in front, the hanging part behind
  k.tube([V(x, y, R * 0.88), V(x, py, r * 0.88)], 0.034, LINE, { n: 6, cap: false }); k.tube(Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * PI; return V(x, py + sin(t) * r * 0.9, cos(t) * r * 0.9); }), 0.034, LINE, { n: 6, cap: false });
  k.tube([V(x, py, -r * 0.9), V(x, py - 1.02, -r * 0.9)], 0.0335, LINE, { n: 6, cap: false }); // what the moving rope slides along never ends above the wheel
  motion(k, q, 0, f, 'slide', speed, () => { const z = -r * 0.9; k.tube([V(x, py - 0.52, z), V(x, 6.55, z)], 0.034, LINE, { n: 6, cap: false }); k.lathe(at(p, a, x, z), 5.0, [[0, 0], [0.27, 0], [0.3, 0.06], [0.23, 1.16], [0.16, 1.28], [0, 1.28]], IRON, { n: 8 }); k.tube(Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * PI; return V(x, 6.24 + 0.2 * sin(t), z + 0.1 * cos(t)); }), 0.03, STEEL, { n: 6 }); knot(k, V(x, 6.55, z), 0.045, LINE); }, 0, swing * R);
}
// Sections tied up with twine hang from the beam until their turn comes
export function bundle(k, p, a, hook, y, w, seed = 1, kind = 'print') {
  const h = w * 1.42, d = 0.16 + 0.1 * pick(seed, 1), t = 0.16 * (pick(seed, 2) - 0.5), f = a + 0.5 * (pick(seed, 5) - 0.5), V = place(k, p, f), c = cos(t), s = sin(t), S = (u, v, e) => V(u * c - v * s, y + h / 2 - v * c - u * s, e);
  for (let i = 0; i < 4; i++) { const o = 0.03 * (pick(i, seed) - 0.5), P = [[-w / 2 + o, -h / 2], [w / 2 + o, -h / 2 + o], [w / 2 + o, h / 2 + o * 2], [-w / 2 + o, h / 2 - o]], z = -d / 2 + (i * d) / 4; k.prism(P.map(([u, v]) => S(u, v, z + d / 4 - 0.01)).reverse(), P.map(([u, v]) => S(u, v, z)).reverse(), m(...CREAM, 0.8 + 0.4 * pick(seed, i, 3))); }
  pinned(k, (u, v, e) => S(u, v, d / 2 + e), 0, 0, w * 1.02, h * 1.02, 0, kind, seed, 0.14); pinned(k, (u, v, e) => S(-u, v, -d / 2 - e), 0, 0, w * 1.02, h * 1.02, 0, 'blank', seed + 1, 0.1);
  const z = d / 2 + 0.03, loop = (P) => k.tube(P, 0.018, LINE, { n: 4, closed: true }); for (const v of [h * 0.12]) loop([S(-w / 2 - 0.02, v, 0), S(-w / 2, v, z), S(0, v + 0.02, z + 0.012), S(w / 2, v, z), S(w / 2 + 0.02, v, 0), S(w / 2, v, -z), S(-w / 2, v, -z)]); for (const u of [-w * 0.24, w * 0.24]) loop([S(u, -h / 2 - 0.02, 0), S(u, -h / 2, z), S(u * 0.9, 0, z + 0.014), S(u, h / 2, z), S(u, h / 2 + 0.02, 0), S(u, h / 2, -z), S(u, -h / 2, -z)]);
  const top = S(0, -h / 2 - w * 0.5, 0); for (const u of sides) k.tube([S(u * w * 0.24, -h / 2, 0), top], 0.018, LINE, { n: 4, cap: false }); knot(k, top, 0.028, LINE); k.tube([top, [top[0], k.y + hook, top[2]]], 0.02, LINE, { n: 5, cap: false });
}
export function frame(k, p, a) {
  const V = place(k, p, a), B = boxes(k, p, a), Z = side(k, p, a), id = Math.round(abs(p[0] * 3 + p[1] * 5)) % 97; base(k, p, a, B, id); gallows(k, p, a, V, B, Z, id); cords(k, V, B, id); bed(k, p, a, V, B, id); hopper(k, p, a, V, B, id); block(k, p, a, V, B, id); counterweight(k, p, a, V, B, id);
  // a sheet as long as the bench is wide goes over the front rail and rolls up on the step
  const x = 2.9, z = 2.93; strip(k, p, a, x, 1.55, [[0.62, BED + 0.03], [1.4, BED + 0.035], [2.1, BED + 0.03], [2.6, BED + 0.05], [z - 0.06, BED - 0.02], [z, BED - 0.3], [z - 0.03, 2.6], [z - 0.14, 1.5], [z - 0.24, S0 + 0.45], [z - 0.3, S0 + 0.12], [z - 0.42, S0 + 0.015], ...curl(z - 0.62, S0 + 0.012, 0.2, 1.7, -1)], 'blank', { m: 36, seed: id });
  for (const [i, [u, y, w]] of [[-3.95, 6.6, 0.95], [-3.35, 8.1, 0.74], [3.75, 7.1, 0.9], [4.45, 8.35, 0.72]].entries()) bundle(k, at(p, a, u, i % 2 ? -0.32 : 0.3), a, UNDER, y - 0.35 * pick(i, id), w, id + i * 7, i % 2 ? 'struck' : 'print');
  // an iron arm on each post holds three candles over the work
  for (const s of sides) { const x = s * (POST - 0.1), y = 5.7; k.tube([V(x, y - 0.5, 0.5), V(x, y - 0.42, 0.8), V(x, y - 0.1, 0.96), V(x, y, 0.98)], 0.035, IRON, { n: 7 }); k.box(at(p, a, x, 0.53), 0.2, 0.06, y - 0.66, 0.5, STEEL, a); k.bar3(V(x - 0.36, y, 0.98), V(x + 0.36, y, 0.98), 0.05, 0.05, IRON); for (const u of [-0.34, 0, 0.34]) { k.lathe(at(p, a, x + u, 0.98), y, [[0.03, 0], [0.12, 0.05], [0.13, 0.08], [0, 0.06]], OLD, { n: 10 }); KIT.candle(k, at(p, a, x + u, 0.98), y + 0.05, u ? 0.32 : 0.46, 0.062 + (u ? 0 : 0.03)); } }
  // tools on the bed: a candle, a spool, a cake of wax, shears
  cluster(k, at(p, a, -3.2, 1.7), a, BED - 0.01, [[0, 0, 0.44, 0.09], [0.22, 0.12, 0.26, 0.08], [-0.16, 0.2, 0.14, 0.075]]);
  for (const [u, v, h] of [[-2.55, 2.0, 0.34], [-2.3, 1.7, 0.28]]) { k.lathe(at(p, a, u, v), BED, [[0, 0], [0.15, 0], [0.15, 0.04], [0.07, 0.05]], EDGE, { n: 12 }); k.lathe(at(p, a, u, v), BED + 0.05, [[0.07, 0], [0.125, 0.02], [0.13, h - 0.12], [0.07, h - 0.1]], CORD, { n: 12 }); k.lathe(at(p, a, u, v), BED + h - 0.06, [[0.07, 0], [0.15, 0.01], [0.15, 0.05], [0, 0.05]], EDGE, { n: 12 }); }
  const Q = (u, v) => V(u, BED + 0.03, v); for (const s of sides) { k.beam([Q(-3.9, 0.7), Q(-3.6 + s * 0.02, 0.98), Q(-3.3 + s * 0.06, 1.24)], 0.06, 0.02, STEEL, { taper: (t) => 1.2 - 0.9 * t }); k.tube(Array.from({ length: 9 }, (_, i) => { const t = (i / 9) * TAU; return Q(-4.02 + s * 0.09 + cos(t) * 0.09, 0.56 - s * 0.05 + sin(t) * 0.12); }), 0.018, IRON, { n: 5, closed: true }); }
}
