// The roller gate (sheet 04 of the Margins): a bank of great inked cylinders in cast frames, geared to one another, with the web of proofs
// that runs through them. It is struck in the nip under the second roller and comes out over a brass guide, where it turns a right angle.
import { INK, CORD, TAR, POOL, WEB, CLOCK, TAU, m, frame, cog, meshed, face, pin, pick, moving, hang, rope } from './bindery-stuff.js';
import { DARK, KIT, moulded, round4 } from './kit.js';
import { tapers } from './bindery-books.js';
import { at, box2, sides, motion } from '../craft.js';

const { sin, cos, min, max, abs, sqrt, asin, PI } = Math, S = DARK, E = PI / 2;
const STEEL = m('iron', 'steel'), IRON = m('iron', 'iron'), BRASS = S.brass, OLD = S.fine, PALE = m('iron', [0.36, 0.35, 0.33]);
const R = 2.09, GAP = 4.37, LOW = 3.43, TEETH = 20, PITCH = GAP / 2, TURN = 0.26, HALF = 7.3, SPEED = TURN * R;

// Ink that hangs from an edge: threads of it, thick where they are about to fall
export function drips(k, F, list) { for (const [x, y, z, l, r = 0.035] of list) { k.tube([F.P(x, y + 0.03, z), F.P(x, y - l * 0.35, z), F.P(x, y - l * 0.8, z), F.P(x, y - l, z)], (t) => r * (t < 0.5 ? 1.5 - 1.6 * t : 0.7 + 1.5 * (t - 0.5) ** 2 * 4), TAR, { n: 6 }); if (l > 0.3) k.spindle(F.P(x, y - l + r, z), F.P(x, y - l - r * 3.2, z), [[r * 0.8, 0], [r * 1.9, 0.45], [r * 1.5, 0.8], [0, 1]], TAR, { n: 7 }); } }

// The way of the paper, in the plane across the rollers: points [x, y], and how far along each one lies
function path(n, h) {
  const P = [], y = (i) => LOW + GAP * i, arc = (i, a, b, r = R + 0.04, c = 26) => { for (let j = 0; j <= c; j++) { const t = a + ((b - a) * j) / c; P.push([sin(t) * r, y(i) + cos(t) * r]); } };
  if (n === 3) { P.push([-3.3, h - 2.6], [-2.2, y(2) + 1.85], [-1.1, y(2) + 2.07]); arc(2, 0, PI); arc(1, 0, -PI); } else { P.push([2.9, h - 2.0], [1.5, y(1) + 1.98]); arc(1, 0, -PI); }
  P.push([1.4, LOW + R + 0.1], [2.8, LOW + R + 0.1]); for (let j = 0; j <= 5; j++) { const t = (j / 5) * E; P.push([4.0 + sin(t) * 0.24, LOW + R - 0.14 + cos(t) * 0.24]); } P.push([4.25, 4.3], [4.22, 3.0], [4.26, 1.3]);
  let s = 0; const L = P.map((p, i) => (s += i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0)); return { P, L };
}
export function rollers(k, p, a, n = 3) {
  const f = n === 3 && p[0] > k.part.x ? -1 : 1, draw = () => bank(k, p, a, n, f); if (n === 3 && f > 0) k.hero('roller-gate', E, draw); else draw();
}
function bank(k, p, a, n, f) {
  const F = frame(k, p, a), h = LOW + (n - 1) * GAP + 3.83, X = (x) => f * x, y = (i) => LOW + GAP * i, seed = pick(p[0], p[1]);
  /* bed and tray */
  const base = F.q(0, 0); k.box(base, 9.8, 21.8, 0, 0.5, S.wall, a); round4(k, base, 9.8, 21.8, a, 0, [[0.12, 0], [0.12, 0.2], [0.04, 0.3], [0.04, 0.42], [0.1, 0.46], [0.1, 0.6], [0, 0.6]], S.foot); F.box(0, 0, 9.4, 21.4, 0.5, 0.12, m('stone', 'pale'));
  for (const [x, w] of [[-3.05, 0.24], [4.78, 0.24]]) { F.box(X(x), 0, w, 14.7, 0.6, 1.12, IRON); F.box(X(x), 0, w + 0.14, 14.8, 1.68, 0.1, STEEL); } for (const s of sides) { F.box(X(0.86), s * 7.32, 7.8, 0.22, 0.6, 1.12, IRON); F.box(X(0.86), s * 7.32, 7.9, 0.34, 1.68, 0.1, STEEL); }
  for (let i = 0; i < 8; i++) F.box(X(4.93), -6.3 + i * 1.8, 0.1, 0.16, 0.62, 1.04, STEEL); { const q = [[-2.95, -7.2], [4.68, -7.2], [4.68, 7.2], [-2.95, 7.2]].map(([x, z]) => F.q(X(x), z)); k.floor(q, 1.42, POOL); }
  /* the two cast frames */
  for (const s of sides) {
    const z = s * 8.2, Y = (t) => t * h, leg = [[4.1, 0.045], [3.75, 0.12], [3.35, 0.26], [3.12, 0.52], [2.82, 0.72], [1.95, 0.87], [0.75, 0.965], [0, 0.985]];
    for (const e of sides) { F.beam(leg.map(([x, t]) => [e * x, Y(t), z]), 0.62, 0.95, STEEL, [0, 0, 1]); F.beam(leg.slice(0, 7).map(([x, t]) => [e * (x + 0.02), Y(t), z + s * 0.46]), 0.3, 0.1, IRON, [0, 0, 1]); F.box(e * 4.0, z, 1.7, 1.7, 0.6, 0.2, IRON); for (const u of sides) for (const v of sides) { const c = [e * 4.0 + u * 0.62, 0.8, z + v * 0.6]; k.spindle(F.P(...c), F.P(c[0], 0.98, c[2]), [[0, 0], [0.14, 0], [0.14, 0.7], [0.07, 0.72], [0.07, 1], [0, 1]], PALE, { n: 6 }); } }
    for (let i = 0; i < n; i++) { // a girder under every axle, and the bearing that is bolted to it
      const Q = 3.35 - 0.3 * i, c = y(i); F.bar([-Q, c, z], [Q, c, z], 0.7, 0.8, STEEL); for (const e of sides) { F.bar([e * (Q - 0.2), c - 1.9, z], [e * 0.7, c - 0.35, z], 0.3, 0.34, STEEL); if (i < n - 1) F.bar([e * (Q - 0.3), c + 2.2, z], [e * 0.7, c + 0.4, z], 0.3, 0.34, STEEL); }
      for (const [q, r0] of [[0.2, 1.24], [0.62, 0.98]]) F.turned([0, c, z - s * 0.2], [0, c, z + s * (0.3 + q)], [[0, 0], [r0, 0], [r0, 0.8], [r0 - 0.08, 0.92], [r0 - 0.2, 1], [0, 1]], q < 0.3 ? STEEL : OLD, 24); F.turned([0, c, z - s * 1.0], [0, c, z], [[0, 0], [0.86, 0], [0.92, 0.2], [0.92, 1], [0, 1]], OLD, 20);
      for (let j = 0; j < 8; j++) { const t = (j / 8 + 0.06) * TAU; const v = [cos(t) * 1.1, c + sin(t) * 1.1, z + s * 0.5]; F.rivet(v, [0, 0, s], 0.085, PALE); }
      if (i < n - 1) { F.box(0, z, 0.7, 0.5, c + 1.0, GAP - 2.0, STEEL); F.box(0, z + s * 0.28, 0.24, 0.1, c + 1.15, GAP - 2.3, IRON); }
    }
    F.turned([0, h - 0.34, z - 0.55], [0, h - 0.34, z + 0.55], [[0, 0], [0.55, 0], [0.62, 0.1], [0.62, 0.9], [0.55, 1], [0, 1]], STEEL, 18);
  }
  const span = 8.7; pin(k, F.P(0, h - 0.34, -span), F.P(0, h - 0.34, span), 0.25, IRON, 14); for (const z of [-7.4, -0.2, 7.0]) F.turned([0, h - 0.34, z], [0, h - 0.34, z + 0.4], [[0.25, 0], [0.36, 0.1], [0.36, 0.9], [0.25, 1]], OLD); for (const [x, t] of [[-3.4, 0.2], [-3.05, 0.6]]) pin(k, F.P(X(x), t * h, -8.2), F.P(X(x), t * h, 8.2), 0.17, IRON, 10);
  /* the cylinders. The top one turns so that its front goes down with the paper, the next against it */
  const D = F.dir(0, 0, 1), sign = (i) => (((n - 1 - i) % 2 ? 1 : -1) * (n === 3 ? 1 : -1)) * f; let off = 0;
  for (let i = 0; i < n; i++) {
    const c = y(i); if (i) off = meshed(off, TEETH, 0, TEETH); const o = off;
    motion(k, p, c, a, 'spin', sign(i) * TURN, () => {
      const N = 44, Z = [-HALF, -HALF + 0.05, 0, HALF - 0.05, HALF]; k.sheet(Z.map((z, r) => Array.from({ length: N + 1 }, (_, j) => { const t = (j / N) * TAU, q = r === 0 || r === 4 ? R - 0.05 : R; return F.P(cos(t) * q, c + sin(t) * q, z); })), m('inked', [0.52, 0.52, 0.53]), { flip: true, uv: (r, j) => [(Z[r] / HALF + 1) / 2 + i * 0.37, j / N + i * 0.31] });
      for (const s of sides) { F.turned([0, c, s * (HALF - 0.26)], [0, c, s * (HALF + 0.16)], [[R - 0.02, 0], [R + 0.07, 0.1], [R + 0.07, 0.6], [R - 0.02, 0.8], [R - 0.3, 1], [R - 0.42, 0.7], [0.75, 0.55], [0.62, 1], [0, 1]], i % 2 ? IRON : OLD, 40); for (let j = 0; j < 6; j++) { const t = (j / 6) * TAU + 0.2; k.bar3(F.P(cos(t) * 0.6, c + sin(t) * 0.6, s * (HALF + 0.05)), F.P(cos(t) * (R - 0.36), c + sin(t) * (R - 0.36), s * (HALF + 0.05)), 0.24, 0.14, STEEL); } }
      pin(k, F.P(0, c, -10.25), F.P(0, c, 10.25), 0.42, STEEL, 14); cog(k, F.P(0, c, 9.55), D, PITCH, TEETH, 0.46, i % 2 ? OLD : IRON, { off: o, spokes: 6, pinc: OLD });
      // the far end drives nothing: a plain wheel with a crank pin
      F.turned([0, c, -9.4], [0, c, -9.75], [[0, 0], [1.75, 0], [1.75, 0.3], [1.55, 0.4], [1.45, 1], [0.5, 1], [0, 1]], i % 2 ? IRON : OLD, 30); pin(k, F.P(1.0, c, -9.7), F.P(1.0, c, -10.1), 0.16, BRASS, 10); for (let j = 0; j < 5; j++) { const t = (j / 5) * TAU + 0.5; F.rivet([cos(t) * 1.62, c + sin(t) * 1.62, -9.52], [0, 0, -1], 0.07, PALE); }
    });
  }
  // the pinion of the drive, half the teeth and twice as fast, and the hand wheel on its shaft
  { const r = PITCH / 2, x = PITCH + r, c = LOW, o = meshed(0, TEETH, -E * 1, TEETH / 2); motion(k, F.q(x * 1, 0), c, a, 'spin', -2 * sign(0) * TURN, () => { cog(k, F.P(x, c, 9.55), D, r, TEETH / 2, 0.5, BRASS, { off: o, spokes: 0, solid: true }); pin(k, F.P(x, c, 7.7), F.P(x, c, 10.75), 0.2, STEEL, 10); cog(k, F.P(x, c, 10.45), D, 1.32, 40, 0.16, IRON, { spokes: 5 }); }); F.box(x, 8.4, 0.9, 0.7, 0.6, c - 0.6 + 0.35, STEEL); F.box(x, 8.4, 1.1, 0.9, c + 0.3, 0.16, OLD); }
  /* a small roller that lays the ink on, turning against the second cylinder by touch alone */
  const top = min(n - 1, 1), r1 = 0.5, t1 = n === 3 ? 0.62 : 0.35, cx = cos(t1) * (R + r1 + 0.02), cy = y(top) + sin(t1) * (R + r1 + 0.02); motion(k, F.q(X(cx), 0), cy, a, 'spin', (-sign(top) * TURN * R) / r1, () => { const N = 18, Z = [-6.9, 6.9]; k.sheet(Z.map((z) => Array.from({ length: N + 1 }, (_, j) => { const t = (j / N) * TAU; return F.P(X(cx) + cos(t) * r1, cy + sin(t) * r1, z); })), m('inked', [0.4, 0.4, 0.42]), { flip: true, uv: (r, j) => [r * 0.95, (j / N) * 0.24 + 0.4] }); for (const s of sides) F.turned([X(cx), cy, s * 6.7], [X(cx), cy, s * 7.0], [[r1, 0], [r1 + 0.05, 0.3], [r1, 1], [0, 1]], BRASS, 18); pin(k, F.P(X(cx), cy, -7.9), F.P(X(cx), cy, 7.9), 0.15, STEEL, 10); });
  for (const s of sides) { F.bar([X(cx), cy, s * 7.75], [X(1.9), y(top) + 0.2, s * 7.95], 0.34, 0.3, STEEL); F.turned([X(cx), cy, s * 7.5], [X(cx), cy, s * 8.0], [[0, 0], [0.34, 0], [0.34, 1], [0, 1]], OLD); }
  /* cleaning blades: a steel edge laid against the front of a cylinder, and the ink that hangs from it */
  for (const i of n === 3 ? [1, 0] : [1]) { const t = i ? -0.5 : -0.95, A = [cos(t) * (R + 0.015), y(i) + sin(t) * (R + 0.015)], B = [A[0] + 0.62, A[1] - 0.22], C = [A[0] + 0.58, A[1] - 0.42]; const put = (P) => P.map(([x, q, z]) => F.P(X(x), q, z)); k.prism(put([[...C, -7.0], [C[0], C[1], 7.0], [B[0], B[1], 7.0], [B[0], B[1], -7.0]]), put([[A[0], A[1] - 0.05, -7.0], [A[0], A[1] - 0.05, 7.0], [A[0], A[1], 7.0], [A[0], A[1], -7.0]]), PALE, { b: 0.012 }); if (i === 0) continue; F.box(X(B[0] + 0.12), 0, 0.3, 15.2, B[1] - 0.24, 0.3, STEEL); for (let q = 0; q < 9; q++) F.rivet([X(B[0] + 0.27), B[1] - 0.09, -6.6 + q * 1.65], [f, 0, 0], 0.08, OLD); for (const s of sides) F.bar([X(B[0] + 0.1), B[1] - 0.1, s * 7.7], [X(2.9), B[1] - 0.1, s * 8.1], 0.3, 0.3, STEEL);
    const L = []; for (let q = 0; q < 17; q++) { const z = -6.8 + 13.6 * pick(q, seed); if (abs(z) < 4.9 && q % 3) continue; L.push([X(B[0] + 0.1), B[1] - 0.22, z, 0.25 + 1.9 * pick(seed, q) ** 2, 0.03 + 0.03 * pick(q, 5)]); } for (const z of [-6.1, 5.7]) L.push([X(B[0] + 0.12), B[1] - 0.22, z, B[1] - 1.7, 0.055]); drips(k, F, L); }
  /* the web, its brass guide and the reel it comes from */
  const { P, L } = path(n, h), W = 5.5, C = 8, nip = n === 3 ? 30 : 2, strip = (i0, i1, half) => k.sheet(P.slice(i0, i1 + 1).map(([x, q]) => Array.from({ length: C + 1 }, (_, j) => F.P(X(x), q, f * (W - (2 * W * j) / C)))), m('web', INK.paper.map((v) => v * 1.05)), { flip: false, uv: (i, j) => [half / 2 + ((j / C) * 0.996 + 0.002) / 2, L[i0 + i] / WEB + seed] }); strip(0, nip, 0); strip(nip, P.length - 1, 1);
  pin(k, F.P(X(4.0), LOW + R - 0.14, -8.3), F.P(X(4.0), LOW + R - 0.14, 8.3), 0.2, BRASS, 16); for (const s of sides) { F.turned([X(4.0), LOW + R - 0.14, s * 7.6], [X(4.0), LOW + R - 0.14, s * 8.5], [[0, 0], [0.36, 0], [0.42, 0.1], [0.42, 0.55], [0.3, 0.65], [0.3, 0.9], [0.2, 1], [0, 1]], BRASS, 16); F.beam([[X(3.95), LOW + R - 0.2, s * 8.1], [X(3.6), LOW + 1.4, s * 8.15], [X(3.3), LOW + 0.9, s * 8.2]], 0.34, 0.4, STEEL, [0, 0, 1]); for (const z of [5.75, 6.1]) F.turned([X(4.0), LOW + R - 0.14, s * z], [X(4.0), LOW + R - 0.14, s * (z + 0.12)], [[0.2, 0], [0.31, 0.1], [0.31, 0.9], [0.2, 1]], OLD); }
  { const c = n === 3 ? [-3.55, h - 3.55] : [3.0, h - 2.95]; F.turned([X(c[0]), c[1], -W], [X(c[0]), c[1], W], [[0, 0], [0.3, 0], [0.9, 0.004], [0.93, 0.01], [0.93, 0.99], [0.9, 0.996], [0.3, 1], [0, 1]], m('paper', 'cream'), 24); pin(k, F.P(X(c[0]), c[1], -8.2), F.P(X(c[0]), c[1], 8.2), 0.18, OLD, 10); for (const s of sides) F.bar([X(c[0]), c[1], s * 8.1], [X(c[0] * 0.62), c[1], s * 8.2], 0.4, 0.36, STEEL); }
  if (!k.c.webbed) { k.c.webbed = true; k.c.motions.push({ id: 'web', mesh: {}, animate: (_, t) => { CLOCK.value = (t * SPEED) % (WEB * 50); } }); }
  // where it has run over: on the bed, down the plinth, and a pool of it on the floor
  const spill = (x, z, rx, rz, q, c = 16) => { const O = Array.from({ length: c }, (_, j) => { const t = (j / c) * TAU, e = 1 + 0.22 * sin(t * 3 + z) + 0.13 * sin(t * 7 + x * 3); return F.q(X(x + cos(t) * rx * e), z + sin(t) * rz * e); }); k.floor(O.reverse(), q, POOL); }; spill(3.9, 8.9, 0.5, 0.7, 0.632); spill(4.1, -8.2, 0.55, 1.1, 0.632); spill(5.35, -3.2, 0.34, 1.2, 0.026); spill(5.3, 4.9, 0.3, 0.7, 0.026);
  drips(k, F, [[X(4.94), 1.6, -3.4, 1.0, 0.06], [X(4.94), 1.6, -2.9, 0.7, 0.045], [X(4.94), 1.6, 4.7, 0.95, 0.05]]);
  for (const s of sides) tapers(k, F.q(X(4.1), s * 9.95), s, 0.62, 5, 0.9, seed * 9 + s);
}

/* ---------- the stone behind them ---------- */
// Two bays of pointed arches, a dark recess in each, timber under the eaves. x: how far behind p, z0 to z1 along the bank
export function arcade(k, p, a, z0, z1, h, n = 2, shelves = false, foot = h * 0.5) {
  const L = z1 - z0, s = L / n, F = frame(k, at(p, a, 0, (z0 + z1) / 2), a), w = s / 2 - 1.15, r = w * 1.32, d = r - w, spring = foot, rise = sqrt(r * r - d * d), crown = spring + rise, wall = m('ashlar', INK.ashlar.map((v) => v * 1.12));
  KIT.foot(k, F.q(-0.75, 0), 3.2, L + 1, a); F.box(-1.55, 0, 0.5, L, 0, h, wall); F.box(-0.2, 0, 1.9, L + 0.5, 0, 0.7, S.foot); F.box(-0.3, 0, 2.2, L + 0.7, h, 0.7, S.foot); F.box(-0.2, 0, 1.9, L + 0.6, h + 0.7, 0.5, S.wall); F.box(0.9, 0, 0.5, L + 0.4, h - 0.6, 0.6, S.cap);
  for (let i = 0; i <= n; i++) { const z = -L / 2 + i * s, q = F.q(-0.1, z); moulded(k, q, 1.9, 2.2, a, 0.7, [[0, 0.14], [0.5, 0.14], [0.7, 0]], S.foot); k.box(q, 1.7, 1.9, 1.4, h - 1.4, wall, a); for (const e of sides) F.turned([0.75, 1.4, z + e * 0.62], [0.75, spring, z + e * 0.62], [[0.32, 0], [0.32, 0.02], [0.22, 0.04], [0.22, 0.955], [0.34, 0.985], [0.36, 1]], S.foot, 10); moulded(k, q, 1.9, 2.1, a, spring - 0.1, [[0, 0], [0.3, 0.18], [0.5, 0.2], [0.7, 0.2]], S.foot);
    F.beam([[0.9, h - 3.4, z], [1.35, h - 3.0, z], [2.1, h - 1.9, z], [2.9, h - 1.1, z]], 0.36, 0.5, S.cap, [0, 0, 1]); F.bar([-0.2, h - 0.85, z], [3.5, h - 0.85, z], 0.5, 0.55, S.post); F.box(1.05, z, 0.3, 0.6, h - 3.7, 0.6, IRON); }
  if (shelves) for (let i = 0; i < n; i++) KIT.contents(k, F.q(-1.22, -L / 2 + (i + 0.5) * s), a - E, s - 2.5, 0.9, crown - 1.4, 'books', i + 3);
  for (let i = 0; i < n; i++) {
    const z = -L / 2 + (i + 0.5) * s, c = 9, th = asin(d / r), Q = (e, j) => { const t = th + ((E - th) * j) / c; return [e * (r * sin(t) - d), spring + r * cos(t)]; };
    for (const e of sides) { const arc = Array.from({ length: c + 1 }, (_, j) => Q(e, j)); for (const [o, x, wd, hg, ink] of [[0.16, 0.66, 0.34, 0.5, S.foot], [0.52, 0.8, 0.26, 0.3, m('stone', 'pale')]]) F.beam(arc.map(([v, y]) => [x - (o > 0.3 ? 0 : 0.1), y + o * 0.8 * ((y - spring) / rise) + 0.02, z + v + e * o * (1 - (y - spring) / rise)]), wd, hg, ink, [1, 0, 0]); for (let j = 0; j < c; j++) { const [A, B] = [arc[j], arc[j + 1]]; face(k, [F.P(0.45, A[1], z + A[0]), F.P(0.45, B[1], z + B[0]), F.P(0.45, h, z + B[0]), F.P(0.45, h, z + A[0])], F.dir(1, 0, 0), wall); face(k, [F.P(0.45, A[1], z + A[0]), F.P(0.45, B[1], z + B[0]), F.P(-1.3, B[1], z + B[0]), F.P(-1.3, A[1], z + A[0])], F.dir(0, -1, 0), S.foot, 0.7); } }
    F.box(0.6, z, 0.9, 0.7, crown - 0.1, 0.95, m('stone', 'pale'));
  }
}
void CORD; void hang; void rope; void moving; void box2; void max;
