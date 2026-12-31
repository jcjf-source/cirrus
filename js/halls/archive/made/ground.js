// Floors, bridges and the stone under them. The grey deck has already run, silently: what is walked on comes from the plan alone.
import { INK } from './materials.js';
import { WATER } from './ink.js';
import { at, angle, len, lerp, box2, sides } from '../craft.js';
import { wood, moulded } from './kit.js';
import { pick } from './bench.js';

const { min, max, abs, round, floor, sin, cos, PI } = Math;
export { WATER };
const point = (q) => [q.x, q.y];

// a convex outline drawn in by d on every side
export function inset(P, d) {
  const n = P.length, o = [0, 1].map((i) => P.reduce((s, p) => s + p[i], 0) / n), L = P.map((p, i) => { const q = P[(i + 1) % n], l = len(p, q) || 1; let N = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; if ((o[0] - p[0]) * N[0] + (o[1] - p[1]) * N[1] < 0) N = [-N[0], -N[1]]; return { p: [p[0] + N[0] * d, p[1] + N[1] * d], u: [(q[0] - p[0]) / l, (q[1] - p[1]) / l] }; });
  return L.map((b, i) => { const a = L[(i + n - 1) % n], D = a.u[0] * b.u[1] - a.u[1] * b.u[0]; if (abs(D) < 1e-4) return b.p; const t = ((b.p[0] - a.p[0]) * b.u[1] - (b.p[1] - a.p[1]) * b.u[0]) / D; return [a.p[0] + a.u[0] * t, a.p[1] + a.u[1] * t]; });
}
// the strip between an outline and the same drawn in, mitred at its corners
function border(k, P, d0, d1, y, c, h = 0.012) { const A = inset(P, d0), B = inset(P, d1); for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; k.slab([A[i], A[j], B[j], B[i]], y, h, c); } }
// Everything along the edges of a floor stands out from its middle
const outward = (o, p, q) => { const a = angle(p, q), m = lerp(p, q, 0.5), v = at(m, a, 0, 1); return (v[0] - m[0]) * (m[0] - o[0]) + (v[1] - m[1]) * (m[1] - o[1]) > 0 ? [p, q] : [q, p]; };

const TURNED = [[0.05, 0], [0.028, 0.1], [0.058, 0.27], [0.026, 0.5], [0.042, 0.57], [0.03, 0.66], [0.046, 0.76]];
// A turned balustrade from p to q. y: the height of the floor at a place. The posts stand at both its ends
export function balustrade(k, p, q, { y = () => 0, h = 1.05, w = 1 } = {}) {
  const S = wood(k), d = len(p, q), a = angle(p, q); if (d < 0.16) return; const n = max(1, round(d / 3.6)), Y = (t) => y(lerp(p, q, t)), w3 = (t, e) => { const s = lerp(p, q, t); return [s[0], k.y + Y(t) + e, s[1]]; };
  const line = (e, W, H, c) => k.bar3(w3(0, e), w3(1, e), W, H, c); line(0.1, 0.2, 0.09, S.cap); line(h - 0.13, 0.13, 0.06, S.cap); line(h - 0.06, 0.22, 0.08, S.trim);
  for (let i = 0; i <= n; i++) { const s = lerp(p, q, min(1 - 0.08 / d, max(0.08 / d, i / n))), e = Y(i / n); k.box(s, 0.3 * w, 0.3 * w, e, h + 0.02, S.post, a); moulded(k, s, 0.3 * w, 0.3 * w, a, e, [[0, 0.05], [0.16, 0.05], [0.2, 0.01]], S.foot); moulded(k, s, 0.3 * w, 0.3 * w, a, e + h, [[0, 0.05], [0.07, 0.06], [0.16, -0.07]], S.cap); }
  const c = max(1, round((d - 0.3) / 0.44)); for (let i = 0; i < c; i++) { const t = (0.15 + ((i + 0.5) * (d - 0.3)) / c) / d; if (abs(t * n - round(t * n)) * d / n < 0.2) continue; const H = h - 0.3; k.lathe(lerp(p, q, t), Y(t) + 0.14, TURNED.map(([r, e]) => [r * 1.12, (e / 0.76) * H]), S.post, { n: 6 }); }
}
// from the edge of the floor down into the ink. tl, tr: how far a moulding runs on at either corner to meet the next
function wall(k, l, r, o, tl = 0, tr = 0) {
  const S = wood(k), [p, q] = outward(o, l, r), mitre = p === l ? [-tl, tr] : [-tr, tl], d = len(p, q), a = angle(p, q); if (d < 0.05) return; const drop = k.y - WATER + 0.3, A = (u, v) => at(p, a, u, v), P = (u, v, e) => { const [x, z] = A(u, v); return [x, k.y + e, z]; };
  k.polygon([P(0, -0.35, -drop), P(d, -0.35, -drop), P(d, -0.35, -0.5), P(0, -0.35, -0.5)], S.wall, 0.95); // the stone
  k.mould(p, q, -1.22, [[-0.35, 0], [-0.12, 0.06], [-0.12, 0.3], [-0.2, 0.36], [-0.2, 0.42], [0.02, 0.5], [0.05, 0.62], [0.05, 0.8]], S.foot, { caps: false }); // a corbel table
  k.mould(p, q, -0.42, [[0.05, 0], [0.12, 0.02], [0.12, 0.34], [0.17, 0.36], [0.17, 0.42], [-0.2, 0.44]], S.cap, { caps: false }); // the timber edge of the floor
  k.mould(p, q, -0.26, [[0.12, 0], [0.135, 0], [0.135, 0.07], [0.12, 0.07]], S.brass, { caps: false });
  const ledge = WATER - k.y; k.mould(p, q, ledge - 0.4, [[-0.35, 0], [1.15, 0], [1.15, 0.58], [1.06, 0.66], [0.1, 0.72], [-0.35, 0.74]], S.foot, { caps: false, cut: mitre }); // a landing just over the ink, and candles somebody left there
  if (!k.white && d > 6) for (let i = 0, m = max(1, round(d / 13)); i < m; i++) { const u = (d * (i + 0.25 + 0.5 * pick(i, p[0], q[1]))) / m, N = 2 + round(2 * pick(i, q[0])); for (let j = 0; j < N; j++) { const g = A(u + 0.34 * j + 0.1 * pick(j, u), 0.52 + 0.3 * (pick(u, j) - 0.5)), h = 0.3 + 0.5 * pick(j, u, 3), r = 0.1; k.lathe(g, ledge + 0.29, [[r * 1.9, 0], [r * 1.1, 0.06], [r, h], [0, h]], ['wax', INK.tallow], { n: 6, tone: (t) => 0.7 + 0.75 * t * t }); k.flame(g, ledge + 0.32 + h, 0.34, j ? 0 : 2.2, true); } }
  if (k.part.outline.length > 20 && d < 6) return; const n = max(1, round(d / 7.5)); for (let i = 0; i < n; i++) { const c = A((d * (i + 0.5)) / n, -0.1); k.slab(box2(c, 1.5, 1.7, a), -drop, drop - 1.3, S.wall, box2(A((d * (i + 0.5)) / n, -0.25), 1.15, 0.8, a)); moulded(k, A((d * (i + 0.5)) / n, -0.2), 1.3, 0.9, a, -1.3, [[0, 0], [0.16, 0.08], [0.3, 0.08]], S.foot); }
}
// what is left of a convex outline between two lines
const cut = (P, e, v, s) => { const Q = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = (p[e] - v) * s, b = (q[e] - v) * s; if (a >= 0) Q.push(p); if (a > 0 !== b > 0 && a !== b) Q.push(lerp(p, q, a / (a - b))); }); return Q.filter((p, i) => len(p, Q[(i + 1) % Q.length]) > 0.004); };
const within = (P, x0, x1, z0, z1) => [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]].reduce((Q, [e, v, s]) => (Q.length > 2 ? cut(Q, e, v, s) : Q), P);
/* ---------- how a floor is set out ---------- */
// Long boards in one field, a broad margin of flags round it, brass and red let in where the two meet. What the field holds differs from
// room to room. A level's own file may say so: floors: { 'intake-quay': 'aisle' }, with any name of FIELDS
const FLOORS = {
  'admissions': 'aisle long stone hearth plain cross quarters channel', 'the-stacks': 'aisle channel long plain quarters cross hearth long', 'keep-it-dark': 'aisle long stone plain channel hearth cross',
  'the-catalogue': 'long channel stone plain aisle long cross', 'the-reading-room': 'aisle hearth quarters plain cross aisle long', 'high-water': 'stone long stone plain channel long aisle', 'the-bindery': 'long stone channel plain aisle quarters hearth',
  'the-margins': 'stone hearth aisle plain stone stone cross', 'the-citadel': 'aisle channel stone plain quarters long cross', 'the-warrant': 'long hearth aisle plain channel long stone', 'three-signs': 'aisle long hearth plain stone chevron cross',
};
const FLAG = ['flag', INK.flag], BOARD = ['plank', INK.plank], RED = ['lacquer', INK.red];
// R: { x: [from, to], z: [from, to] } of the field, ew: it is longer from west to east, r(n): the chance of this room
const strip = (R, ew, v0, v1) => (ew ? [R.x[0], R.x[1], v0, v1] : [v0, v1, R.z[0], R.z[1]]);
const FIELDS = {
  plain(k, I, R, S, ew) { boards(k, I, ew); },
  // boards right through, with two headers across them
  long(k, I, R, S, ew) { boards(k, I, ew); const [a, b] = ew ? R.x : R.z; for (const t of [0.3, 0.7]) { const v = a + (b - a) * (t + 0.05 * (R.r(1) - 0.5)); line(k, within(I, ...strip(R, !ew, v - 0.12, v + 0.12)), S.cap); } },
  // a way of flags leads through the middle
  aisle(k, I, R, S, ew) {
    const m = (ew ? R.z : R.x).reduce((s, v) => s + v / 2, 0), w = 2.7, [a, b] = ew ? R.z : R.x, put = (v0, v1, c, turn) => { const Q = within(I, ...strip(R, ew, v0, v1)); if (Q.length > 2) k.floor(Q, 0, c, { turn, tone: 0.94 + 0.12 * R.r(v0) }); };
    put(a, m - w, BOARD, !ew); put(m + w, b, BOARD, !ew); put(m - w, m + w, FLAG, !ew); for (const s of sides) { line(k, within(I, ...strip(R, ew, m + s * w - 0.16, m + s * w + 0.16)), S.cap); line(k, within(I, ...strip(R, ew, m + s * (w + 0.26) - 0.045, m + s * (w + 0.26) + 0.045)), S.brass); }
  },
  // two such ways, and boards in the four corners
  cross(k, I, R, S, ew) {
    const c = [R.x, R.z].map(([a, b]) => (a + b) / 2), w = 2.5, X = [R.x[0], c[0] - w, c[0] + w, R.x[1]], Z = [R.z[0], c[1] - w, c[1] + w, R.z[1]];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const Q = within(I, X[i], X[i + 1], Z[j], Z[j + 1]), stone = i === 1 || j === 1; if (Q.length < 3) continue; k.floor(Q, 0, stone ? FLAG : BOARD, { turn: stone ? j === 1 : (i + j) % 4 === 0 === ew, tone: stone ? 1 : 0.92 + 0.14 * R.r(i * 3 + j) }); if (!stone) for (const [e, v, a, b] of [[0, i ? X[2] : X[1], Z[j], Z[j + 1]], [1, j ? Z[2] : Z[1], X[i], X[i + 1]]]) for (const [o, h, m] of [[0, 0.15, S.cap], [0.3, 0.045, S.brass]]) { const u = v + (e ? (j ? o : -o) : i ? o : -o); line(k, e ? within(I, a, b, u - h, u + h) : within(I, u - h, u + h, a, b), m); } }
  },
  // the boards in the middle had worn through: flags were laid instead, as far as they were needed
  hearth(k, I, R, S, ew) {
    const c = [R.x, R.z].map(([a, b], i) => (a + b) / 2 + (R.r(i + 2) - 0.5) * 3), u = 1.1, X = [-7, -5, -2, 3, 6, 8].map((v) => c[0] + (v - 0.5) * u * 0.8), Z = [-5, -3, 2, 5].map((v) => c[1] + v * u * 0.8);
    const H = [[X[1], Z[0]], [X[3], Z[0]], [X[3], Z[1]], [X[5], Z[1]], [X[5], Z[2]], [X[4], Z[2]], [X[4], Z[3]], [X[2], Z[3]], [X[2], Z[2]], [X[0], Z[2]], [X[0], Z[1]], [X[1], Z[1]]]; if (min(R.x[1] - R.x[0], R.z[1] - R.z[0]) < 18) return boards(k, I, ew);
    boards(k, I, ew, [H.slice().reverse()]); k.floor(H, 0, FLAG, { tone: 1.12 });
  },
  // four great fields between sleepers
  quarters(k, I, R, S, ew) { const n = [R.x, R.z].map(([a, b]) => max(2, round((b - a) / 17))), X = Array.from({ length: n[0] + 1 }, (_, i) => lerp([R.x[0], 0], [R.x[1], 0], i / n[0])[0]), Z = Array.from({ length: n[1] + 1 }, (_, i) => lerp([R.z[0], 0], [R.z[1], 0], i / n[1])[0]); for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) { const Q = within(I, X[i], X[i + 1], Z[j], Z[j + 1]); if (Q.length > 2) k.floor(Q, 0, BOARD, { turn: !ew, tone: 0.93 + 0.14 * R.r(i + 5 * j) }); } for (const x of X.slice(1, -1)) line(k, within(I, x - 0.13, x + 0.13, ...R.z), S.cap); for (const z of Z.slice(1, -1)) line(k, within(I, ...R.x, z - 0.13, z + 0.13), S.cap); },
  // flags throughout, held by timbers, with brass along every other one
  stone(k, I, R, S) {
    const n = [R.x, R.z].map(([a, b]) => max(1, round((b - a) / 9.5))), at2 = ([a, b], i, m) => a + ((b - a) * i) / m; for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) { const Q = within(I, at2(R.x, i, n[0]), at2(R.x, i + 1, n[0]), at2(R.z, j, n[1]), at2(R.z, j + 1, n[1])); if (Q.length > 2) k.floor(Q, 0, FLAG, { turn: R.r(i * 7 + j) > 0.5, tone: 0.84 + 0.3 * R.r(i + 9 * j) }); }
    for (const e of [0, 1]) for (let i = 1; i < n[e]; i++) { const v = at2(e ? R.z : R.x, i, n[e]), cutTo = (a, b) => (e ? within(I, ...R.x, a, b) : within(I, a, b, ...R.z)); line(k, cutTo(v - 0.17, v + 0.17), S.cap); if (i % 2) line(k, cutTo(v + 0.27, v + 0.33), S.brass); }
  },
  // an open drain along two sides of the boards, under iron: the ink shines in it
  channel(k, I, R, S, ew) {
    const [a, b] = ew ? R.z : R.x, [l0, l1] = ew ? R.x : R.z, o = min(3.2, (b - a) * 0.12), w = 1.42, Q = within(I, ...strip(R, ew, a + o + w, b - o - w)); k.floor(Q, 0, BOARD, { turn: !ew });
    for (const s of sides) {
      const v = s < 0 ? a + o : b - o - w, side = within(I, ...strip(R, ew, s < 0 ? a : b - o, s < 0 ? a + o : b)); if (side.length > 2) k.floor(side, 0, FLAG, { turn: ew }); const bed = within(I, ...strip(R, ew, v, v + w)); if (bed.length < 3) continue; k.floor(bed, -0.02, ['walnut', INK.recess]);
      const e = bed.map((q) => q[ew ? 0 : 1]), u0 = max(l0, min(...e)) + 0.1, u1 = min(l1, max(...e)) - 0.1, n = max(1, round((u1 - u0) / 2.83)), d = (u1 - u0) / n;
      for (let i = 0; i < n; i++) { const V = (u, t) => { const q = [u0 + u * d, v + t * w]; return ew ? [q[0], k.y + 0.004, q[1]] : [q[1], k.y + 0.004, q[0]]; }, C = ew ? [V(i + 0.01, 1), V(i + 0.99, 1), V(i + 0.99, 0), V(i + 0.01, 0)] : [V(i + 0.99, 0), V(i + 0.99, 1), V(i + 0.01, 1), V(i + 0.01, 0)]; k.card(C, ew ? [0, 0, 1, 0.5] : [0, 0, 0.5, 1], ['grate', INK.grate], 0.9 + 0.25 * R.r(i)); }
      for (const t of [v, v + w]) line(k, within(I, ...strip(R, ew, t - 0.1, t + 0.1)), S.fine);
    }
  },
  // boards set slantwise, one bay against the next
  chevron(k, I, R, S, ew) { const [a, b] = ew ? R.x : R.z, n = max(2, 2 * round((b - a) / 11)), d = (b - a) / n; for (let i = 0; i < n; i++) { const Q = within(I, ...strip(R, !ew, a + i * d, a + (i + 1) * d)); if (Q.length > 2) k.floor(Q, 0, BOARD, { turn: ((i % 2 ? 1 : -1) * PI) / 4, tone: i % 2 ? 1.04 : 0.93 }); if (i) line(k, within(I, ...strip(R, !ew, a + i * d - 0.09, a + i * d + 0.09)), S.cap); } },
};
const line = (k, Q, c) => { if (Q.length > 2) k.slab(Q, -0.03, 0.042, c); };
const boards = (k, I, ew, holes) => k.floor(I, 0, BOARD, { turn: !ew, holes });

export function deck(k) {
  const S = wood(k), p = k.part, lay = k.c.lay, P = p.outline, o = [p.x, p.z], R = min(...P.map((q, i) => { const r = P[(i + 1) % P.length], a = angle(q, r); return abs((o[0] - q[0]) * -sin(a) + (o[1] - q[1]) * cos(a)); }));
  k.layer = 'deck'; const small = p.kind === 'vault', K = 0.72, w = small ? 2.1 : min(5.2, max(2.4, R * 0.19));
  if (k.white) { k.floor(P, 0, ['pave', INK.lime]); border(k, P, 2, 2.1, -0.006, S.brass); }
  else {
    const I = inset(P, w), x = I.map((q) => q[0]), z = I.map((q) => q[1]), E = { x: [min(...x), max(...x)], z: [min(...z), max(...z)], r: (n) => pick(p.x * 0.7, n, p.z * 0.3) }, ew = E.x[1] - E.x[0] > E.z[1] - E.z[0] === E.r(17) > 0.25;
    const name = k.c.stage?.floors?.[p.id] ?? (FLOORS[k.folder] ?? '').split(' ')[lay.P.indexOf(p)] ?? 'long';
    if (P.length > 20 && name === 'hearth') { const C = inset(P, w + (R - w) * 0.42); k.floor(I, 0, BOARD, { turn: ew, holes: [C.slice().reverse()] }); k.floor(C, 0, FLAG, { tone: 1.05 }); border(k, C, -0.14, 0.14, -0.006, S.cap); border(k, C, -0.3, -0.22, -0.006, S.brass); } // a round room has its flags in a round
    else (FIELDS[name] ?? FIELDS.long)(k, I, E, S, ew);
    k.floor(P, 0, FLAG, { holes: [I.slice().reverse()], turn: E.r(3) > 0.5 });
    border(k, P, w - 0.17, w + 0.13, -0.006, S.cap, 0.018); border(k, P, w - 0.34, w - 0.26, -0.006, S.brass, 0.018); if (!small) border(k, P, w - 0.62, w - 0.54, -0.006, RED, 0.018); border(k, P, w + 0.34, w + 0.4, -0.006, S.fine, 0.018);
  }
  // the kerb: long worn stones, no two of one tone
  if (P.length > 20) border(k, P, 0.02, K, -0.05, S.foot, 0.062);
  else { const Q = inset(P, 0.02), J = inset(P, K); for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length, n = max(1, round(len(P[i], P[j]) / 2.7)); for (let b = 0; b < n; b++) { const [s, t] = [b / n, (b + 1) / n].map((v, e) => v + (e ? (b === n - 1 ? 0 : -0.012 / len(P[i], P[j])) : 0)); k.slab([lerp(Q[i], Q[j], s), lerp(Q[i], Q[j], t), lerp(J[i], J[j], t), lerp(J[i], J[j], s)], -0.05, 0.062, [S.foot[0], S.foot[1].map((v) => v * (0.82 + 0.36 * pick(b, i, p.x)))]); } } }
  const N = P.length, bend = (i) => { const a = P[(i + N - 1) % N], b = P[i % N], c = P[(i + 1) % N], t = angle(b, c) - angle(a, b); return Math.tan(abs(Math.atan2(sin(t), cos(t))) / 2); }; for (let i = 0; i < N; i++) wall(k, P[i], P[(i + 1) % N], o, bend(i), bend(i + 1));
  for (const e of lay.edges) if (e.source.item.id === p.id) balustrade(k, point(e.a), point(e.b), { h: p.boss ? 0.82 : 1.05 });
  if (k.white) return; // leaves that came down and were never picked up lie along the edges
  const n = min(34, round(p.bound * 0.8)); for (let i = 0; i < n; i++) { const e = floor(pick(i, p.x) * P.length), q = lerp(P[e], P[(e + 1) % P.length], pick(p.z, i)), s = lerp(q, o, (0.9 + 2.6 * pick(i, 3, p.x) ** 2) / (len(q, o) || 1)); k.lying(s, pick(i, 9) * 7, 0.016, 0.36 + 0.3 * pick(i, 4), pick(i, 8) < 0.7 ? 'struck' : 'blank', i * 7 + p.x); }
}

// The arches a bridge stands on, down to the ink
function vault(k, pos, a, t, u, y, w) {
  const S = wood(k), L = u - t, n = max(1, round(L / 18)), s = L / n, top = -0.62, base = WATER - y - 0.4, R = s / 2 - 0.9, rise = min(R, max(1.2, -base - 2.6)), y0 = top - 0.5 - rise;
  const N = 14, arc = Array.from({ length: N + 1 }, (_, i) => { const q = -PI / 2 + (PI * i) / N; return [R * sin(q), y0 + rise * cos(q)]; });
  for (let i = 0; i < n; i++) {
    const c = pos(t + (i + 0.5) * s), V = (x, e, v) => { const q = at(c, a, x, v); return [q[0], k.y + y + e, q[1]]; };
    for (const f of sides) { const W = f * (w - 0.16); for (let j = 0; j < N; j++) { const [A, B] = [arc[j], arc[j + 1]], Q = [V(A[0], A[1], W), V(B[0], B[1], W), V(B[0], top, W), V(A[0], top, W)]; k.polygon(f > 0 ? Q : Q.reverse(), S.wall); const o = 1.06, C = [A, B, [B[0] * o, y0 + (B[1] - y0) * o + 0.42], [A[0] * o, y0 + (A[1] - y0) * o + 0.42]].map(([x, e]) => V(x, e, W + f * 0.12)); k.polygon(f > 0 ? C : C.reverse(), S.foot, 0.92 + 0.2 * (j % 2)); const D = [V(A[0], A[1], W + f * 0.12), V(B[0], B[1], W + f * 0.12), V(B[0], B[1], W), V(A[0], A[1], W)]; k.polygon(f > 0 ? D.reverse() : D, S.foot, 0.7); } }
    k.sheet(arc.map(([x, e]) => [V(x, e, -w + 0.16), V(x, e, w - 0.16)]), S.wall, { tone: () => 0.72 });
  }
  for (let i = 0; i <= n; i++) { const c = pos(t + i * s), h = top - base; k.slab(box2(c, 2.4, 2 * w + 1.3, a), base, h - 0.35, S.wall, box2(c, 1.8, 2 * w + 0.1, a)); moulded(k, c, 1.8, 2 * w + 0.1, a, top - 0.36, [[0, 0], [0.14, 0.1], [0.36, 0.1]], S.foot); }
}
export function crossing(k, b) {
  const S = wood(k), lay = k.c.lay, r = lay.floor.roads.find((q) => q.item.id === b.id), a = angle(b.A, b.C), pos = (t, v = 0) => at(b.A, a, t, v), w = b.w; k.layer = 'deck'; const board = k.white ? ['lime', INK.lime] : ['plank', INK.deck];
  for (const [i, [t0, t1, y, h]] of b.parts.entries()) {
    const l = i === 0 ? 0 : t0, u = i === b.parts.length - 1 ? b.L : t1, slope = abs(y - h) > 0.01;
    k.rake(pos(l), pos(u), 2 * w - 0.1, y - 0.62, h - 0.62, 0.3, k.white ? S.wall : S.deep); for (const s of sides) k.rake(pos(l, s * (w - 0.02)), pos(u, s * (w - 0.02)), 0.26, y - 0.46, h - 0.46, 0.44, S.cap);
    if (!slope) {
      const Q = [pos(l, -w), pos(u, -w), pos(u, w), pos(l, w)]; k.floor(Q, y - 0.012, board, { turn: abs(cos(a)) > 0.7 }); // boards laid across the way
      const f = max(l, b.s0 - 0.2), g = min(u, b.s1 + 0.2); if (!k.white && g - f > 0.3) for (const s of sides) { k.floor([pos(f, s * w), pos(g, s * w), pos(g, s * (w - 0.55)), pos(f, s * (w - 0.55))], y - 0.004, ['flag', INK.flag]); k.bar(pos(f, s * (w - 0.6)), pos(g, s * (w - 0.6)), 0.1, y - 0.03, 0.034, S.brass); }
      if (u - l > 5) vault(k, pos, a, l, u, y, w); continue;
    }
    const n = b.steps; for (let j = 0; j < n; j++) { const s = l + ((u - l) * j) / n, e = l + ((u - l) * (j + 1)) / n, top = y + ((h - y) * (j + 0.5)) / n; k.bar(pos(s - 0.03), pos(e + 0.03), 2 * w - 0.2, top - 0.3, 0.3, k.white ? S.cap : j % 2 ? ['walnut', INK.oak] : ['walnut', INK.burl]); const t = y < h ? s + 0.03 : e - 0.03; k.bar(pos(t, -w + 0.12), pos(t, w - 0.12), 0.07, top - 0.03, 0.042, S.brass); }
    const d = u - l, m = max(1, round(d / 6)); for (let j = 0; j <= m; j++) { const t = l + (d * j) / m, e = y + ((h - y) * j) / m - 0.6; k.box(pos(t), 1.3, 2 * w * 0.8, WATER - 0.4, e - WATER + 0.4, S.wall, a); }
  }
  const Y = (p) => r.heightAt({ x: p[0], y: p[1] }), t = (p) => (p[0] - b.A[0]) * b.d[0] + (p[1] - b.A[1]) * b.d[1];
  for (const e of lay.edges) { if (e.source !== r) continue; const l = point(e.a), q = point(e.b), d = t(q) - t(l); if (abs(d) < 0.01) continue; const stops = [0, ...b.parts.slice(1).map(([u]) => (u - t(l)) / d).filter((s) => s > 0 && s < 1), 1].sort((x, z) => x - z); for (let i = 1; i < stops.length; i++) balustrade(k, lerp(l, q, stops[i - 1]), lerp(l, q, stops[i]), { y: Y, w: 0.9 }); }
}
