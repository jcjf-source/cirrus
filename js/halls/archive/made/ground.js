// Floors, bridges and the stone under them. The grey deck has already run, silently: what is walked on comes from the plan alone.
import { INK } from './materials.js';
import { WATER } from './ink.js';
import { at, angle, len, lerp, box2, sides } from '../craft.js';
import { wood, moulded, cluster, within } from './kit.js';
export { within };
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
function border(k, P, d0, d1, y, c, h = 0.012) { const A = inset(P, d0), B = inset(P, d1); for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; k.inlay([A[i], A[j], B[j], B[i]], y, h, c); } }
// Everything along the edges of a floor stands out from its middle
const outward = (o, p, q) => { const a = angle(p, q), m = lerp(p, q, 0.5), v = at(m, a, 0, 1); return (v[0] - m[0]) * (m[0] - o[0]) + (v[1] - m[1]) * (m[1] - o[1]) > 0 ? [p, q] : [q, p]; };

const TURNED = [[0.05, 0], [0.028, 0.1], [0.058, 0.28], [0.026, 0.52], [0.046, 0.76]]; // there are thousands of them: five rings are enough
// A turned balustrade from p to q. y: the height of the floor at a place. The posts stand at both its ends
export function balustrade(k, p, q, { y = () => 0, h = 1.05, w = 1 } = {}) {
  const S = wood(k), d = len(p, q), a = angle(p, q); if (d < 0.16) return; const n = max(1, round(d / 3.6)), Y = (t) => y(lerp(p, q, t)), w3 = (t, e) => { const s = lerp(p, q, t); return [s[0], k.y + Y(t) + e, s[1]]; };
  const line = (e, W, H, c) => k.bar3(w3(0, e), w3(1, e), W, H, c); line(0.1, 0.2, 0.09, S.cap); line(h - 0.13, 0.13, 0.06, S.cap); line(h - 0.06, 0.22, 0.08, S.trim);
  for (let i = 0; i <= n; i++) { const s = lerp(p, q, min(1 - 0.08 / d, max(0.08 / d, i / n))), e = Y(i / n); k.box(s, 0.3 * w, 0.3 * w, e, h + 0.02, S.post, a); moulded(k, s, 0.3 * w, 0.3 * w, a, e, [[0, 0.05], [0.16, 0.05], [0.2, 0.01]], S.foot); moulded(k, s, 0.3 * w, 0.3 * w, a, e + h, [[0, 0.05], [0.07, 0.06], [0.16, -0.07]], S.cap); }
  const c = max(1, round((d - 0.3) / 0.44)); for (let i = 0; i < c; i++) { const t = (0.15 + ((i + 0.5) * (d - 0.3)) / c) / d; if (abs(t * n - round(t * n)) * d / n < 0.2) continue; const H = h - 0.3; k.lathe(lerp(p, q, t), Y(t) + 0.14, TURNED.map(([r, e]) => [r * 1.12, (e / 0.76) * H]), S.post, { n: 5 }); }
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
/* ---------- how a floor is set out ---------- */
// Long boards in one field, a broad margin of flags round it, brass and red let in where the two meet. What the field holds differs from
// room to room. A level's own file may say so: floors: { 'intake-quay': 'aisle' }, with any name of FIELDS. Behind the veil, where nothing is
// said, the paving runs from wall to wall
const FLOORS = {
  'admissions': 'aisle long stone hearth plain cross quarters channel', 'the-stacks': 'aisle channel long plain quarters cross hearth long', 'keep-it-dark': 'aisle long stone plain channel hearth cross',
  'the-catalogue': 'long channel stone plain aisle long cross', 'the-reading-room': 'aisle hearth quarters plain cross aisle long', 'high-water': 'stone long stone plain channel long aisle', 'the-bindery': 'long stone channel plain aisle quarters hearth',
  'the-margins': 'stone hearth aisle plain stone stone cross', 'the-citadel': 'aisle channel stone plain quarters long cross', 'the-warrant': 'long hearth aisle plain channel long stone', 'three-signs': 'aisle long hearth plain stone chevron cross',
};
const DARK_STUFF = [['flag', INK.flag], ['plank', INK.plank], ['lacquer', INK.red], ['grate', INK.grate]], PALE_STUFF = [['pave', INK.lime], ['lime', INK.porcelain], ['lime', INK.shadow], ['grate', INK.lime]];
let [FLAG, BOARD, RED, GRATE] = DARK_STUFF; // deck() picks one of the two sets before it lays anything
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
  // the same with nothing standing up between them, for a floor that is to be quiet
  flags(k, I, R) { const n = [R.x, R.z].map(([a, b]) => max(1, round((b - a) / 9.5))), at2 = ([a, b], i, m) => a + ((b - a) * i) / m; for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) { const Q = within(I, at2(R.x, i, n[0]), at2(R.x, i + 1, n[0]), at2(R.z, j, n[1]), at2(R.z, j + 1, n[1])); if (Q.length > 2) k.floor(Q, 0, FLAG, { tone: 0.92 + 0.14 * R.r(i + 9 * j) }); } },
  // an open drain along two sides of the boards, under iron: the ink shines in it
  channel(k, I, R, S, ew) {
    const [a, b] = ew ? R.z : R.x, [l0, l1] = ew ? R.x : R.z, o = min(3.2, (b - a) * 0.12), w = 1.42, Q = within(I, ...strip(R, ew, a + o + w, b - o - w)); k.floor(Q, 0, BOARD, { turn: !ew });
    for (const s of sides) {
      const v = s < 0 ? a + o : b - o - w, side = within(I, ...strip(R, ew, s < 0 ? a : b - o, s < 0 ? a + o : b)); if (side.length > 2) k.floor(side, 0, FLAG, { turn: ew }); const bed = within(I, ...strip(R, ew, v, v + w)); if (bed.length < 3) continue; k.floor(bed, -0.02, ['walnut', INK.recess]);
      const e = bed.map((q) => q[ew ? 0 : 1]), u0 = max(l0, min(...e)) + 0.1, u1 = min(l1, max(...e)) - 0.1, n = max(1, round((u1 - u0) / 2.83)), d = (u1 - u0) / n;
      for (let i = 0; i < n; i++) { const V = (u, t) => { const q = [u0 + u * d, v + t * w]; return ew ? [q[0], k.y + 0.004, q[1]] : [q[1], k.y + 0.004, q[0]]; }, C = ew ? [V(i + 0.01, 1), V(i + 0.99, 1), V(i + 0.99, 0), V(i + 0.01, 0)] : [V(i + 0.99, 0), V(i + 0.99, 1), V(i + 0.01, 1), V(i + 0.01, 0)]; k.card(C, ew ? [0, 0, 1, 0.5] : [0, 0, 0.5, 1], GRATE, 0.9 + 0.25 * R.r(i)); }
      for (const t of [v, v + w]) line(k, within(I, ...strip(R, ew, t - 0.1, t + 0.1)), S.fine);
    }
  },
  // boards set slantwise, one bay against the next
  chevron(k, I, R, S, ew) { const [a, b] = ew ? R.x : R.z, n = max(2, 2 * round((b - a) / 11)), d = (b - a) / n; for (let i = 0; i < n; i++) { const Q = within(I, ...strip(R, !ew, a + i * d, a + (i + 1) * d)); if (Q.length > 2) k.floor(Q, 0, BOARD, { turn: ((i % 2 ? 1 : -1) * PI) / 4, tone: i % 2 ? 1.04 : 0.93 }); if (i) line(k, within(I, ...strip(R, !ew, a + i * d - 0.09, a + i * d + 0.09)), S.cap); } },
};
const line = (k, Q, c) => { if (Q.length > 2) k.inlay(Q, -0.03, 0.042, c); };
const boards = (k, I, ew, holes) => k.floor(I, 0, BOARD, { turn: !ew, holes });

// A hole in a floor. openings: { 'room-id': [{ p: [x, z], w, d, a }, or any convex outline] } in a level's own file. Only what is seen
// changes: what blocks the way there must be in the grey piece. It goes down to the sea of ink, or depth metres to ink that lies still
export function lining(k, O, { depth = k.y - WATER, rim = 0.24, c = wood(k).wall } = {}) {
  const S = wood(k), mid = [0, 1].map((e) => O.reduce((s, q) => s + q[e], 0) / O.length), n = O.length, B = inset(O, -rim), P = ([x, z], y) => [x, k.y + y, z];
  for (let i = 0; i < n; i++) {
    let [p, q] = [O[i], O[(i + 1) % n]]; if ((q[0] - p[0]) * (mid[1] - p[1]) - (q[1] - p[1]) * (mid[0] - p[0]) > 0) [p, q] = [q, p];
    for (const [a, b, t] of [[0.012, -0.5, 1], [-0.5, -1.7, 0.7], [-1.7, -depth - 0.3, 0.36]]) if (a > -depth) k.polygon([P(p, a), P(q, a), P(q, max(b, -depth - 0.3)), P(p, max(b, -depth - 0.3))], a > 0 ? S.foot : c, t);
    if (rim) k.slab([O[i], O[(i + 1) % n], B[(i + 1) % n], B[i]], -0.05, 0.068, [S.foot[0], S.foot[1].map((v) => v * (0.85 + 0.3 * pick(i, p[0], q[1])))]);
  }
  if (depth < k.y - WATER - 0.05) k.floor(O, -depth, ['still', INK.ink]);
}

export function deck(k) {
  const S = wood(k), p = k.part, lay = k.c.lay, P = p.outline, o = [p.x, p.z], R = min(...P.map((q, i) => { const r = P[(i + 1) % P.length], a = angle(q, r); return abs((o[0] - q[0]) * -sin(a) + (o[1] - q[1]) * cos(a)); }));
  k.layer = 'deck'; k.firm(() => { // what is walked on never opens
  [FLAG, BOARD, RED, GRATE] = k.white ? PALE_STUFF : DARK_STUFF; const chosen = k.c.stage?.floors?.[p.id], open = (k.c.stage?.openings?.[p.id] ?? []).map((q) => (Array.isArray(q) ? { O: q } : { ...q, O: box2(q.p, q.w, q.d, q.a ?? 0) }));
  if (open.length) { k.openings = open.map((q) => q.O); for (const { O, depth, rim } of open) lining(k, O, { depth, rim }); } const small = p.kind === 'vault', K = 0.72, w = small ? 2.1 : min(5.2, max(2.4, R * 0.19));
  if (k.white && !chosen) { k.floor(P, 0, ['pave', INK.lime]); border(k, P, 2, 2.1, -0.006, S.brass); }
  else {
    const I = inset(P, w), x = I.map((q) => q[0]), z = I.map((q) => q[1]), E = { x: [min(...x), max(...x)], z: [min(...z), max(...z)], r: (n) => pick(p.x * 0.7, n, p.z * 0.3) }, ew = E.x[1] - E.x[0] > E.z[1] - E.z[0] === E.r(17) > 0.25;
    const name = chosen ?? (FLOORS[k.folder] ?? '').split(' ')[lay.P.indexOf(p)] ?? 'long';
    if (P.length > 20 && name === 'hearth') { const C = inset(P, w + (R - w) * 0.42); k.floor(I, 0, BOARD, { turn: ew, holes: [C.slice().reverse()] }); k.floor(C, 0, FLAG, { tone: 1.05 }); border(k, C, -0.14, 0.14, -0.006, S.cap); border(k, C, -0.3, -0.22, -0.006, S.brass); } // a round room has its flags in a round
    else (FIELDS[name] ?? FIELDS.long)(k, I, E, S, ew);
    k.floor(P, 0, FLAG, { holes: [I.slice().reverse()], turn: E.r(3) > 0.5 });
    border(k, P, w - 0.17, w + 0.13, -0.006, S.cap, 0.018); border(k, P, w - 0.34, w - 0.26, -0.006, S.brass, 0.018); if (!small) border(k, P, w - 0.62, w - 0.54, -0.006, RED, 0.018); border(k, P, w + 0.34, w + 0.4, -0.006, S.fine, 0.018);
  }
  // the kerb: long worn stones, no two of one tone
  if (P.length > 20) border(k, P, 0.02, K, -0.05, S.foot, 0.062);
  else { const Q = inset(P, 0.02), J = inset(P, K); for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length, n = max(1, round(len(P[i], P[j]) / 2.7)); for (let b = 0; b < n; b++) { const [s, t] = [b / n, (b + 1) / n].map((v, e) => v + (e ? (b === n - 1 ? 0 : -0.012 / len(P[i], P[j])) : 0)); k.slab([lerp(Q[i], Q[j], s), lerp(Q[i], Q[j], t), lerp(J[i], J[j], t), lerp(J[i], J[j], s)], -0.05, 0.062, [S.foot[0], S.foot[1].map((v) => v * (0.82 + 0.36 * pick(b, i, p.x)))]); } } }
  const N = P.length, bend = (i) => { const a = P[(i + N - 1) % N], b = P[i % N], c = P[(i + 1) % N], t = angle(b, c) - angle(a, b); return Math.tan(abs(Math.atan2(sin(t), cos(t))) / 2); }; for (let i = 0; i < N; i++) wall(k, P[i], P[(i + 1) % N], o, bend(i), bend(i + 1));
  });
  for (const e of lay.edges) if (e.source.item.id === p.id) balustrade(k, point(e.a), point(e.b), { h: p.boss ? 0.82 : 1.05 });
  if (k.white) return; // leaves that came down and were never picked up lie along the edges
  // and none over a hole in it, or on its rim
  const holes = (k.openings ?? []).map((O) => inset(O, -0.75)), over = (O, q) => { const S = O.map((v, i) => { const w = O[(i + 1) % O.length]; return (w[0] - v[0]) * (q[1] - v[1]) - (w[1] - v[1]) * (q[0] - v[0]) > 0; }); return S.every((v) => v === S[0]); };
  const n = min(34, round(p.bound * 0.8)); for (let i = 0; i < n; i++) { const e = floor(pick(i, p.x) * P.length), q = lerp(P[e], P[(e + 1) % P.length], pick(p.z, i)), s = lerp(q, o, (0.9 + 2.6 * pick(i, 3, p.x) ** 2) / (len(q, o) || 1)); if (!holes.some((O) => over(O, s))) k.lying(s, pick(i, 9) * 7, 0.016, 0.36 + 0.3 * pick(i, 4), pick(i, 8) < 0.7 ? 'struck' : 'blank', i * 7 + p.x); }
}

// The arches a bridge stands on, down to the ink
function vault(k, pos, a, t, u, y, w) {
  const S = k.white ? wood(k) : { ...wood(k), wall: ['masonry', INK.masonry] }, L = u - t, n = max(1, round(L / 18)), s = L / n, top = -0.62, base = WATER - y - 0.4, R = s / 2 - 0.9, rise = min(R, max(1.2, -base - 2.6)), y0 = top - 0.5 - rise;
  const N = 14, arc = Array.from({ length: N + 1 }, (_, i) => { const q = -PI / 2 + (PI * i) / N; return [R * sin(q), y0 + rise * cos(q)]; });
  for (let i = 0; i < n; i++) {
    const c = pos(t + (i + 0.5) * s), V = (x, e, v) => { const q = at(c, a, x, v); return [q[0], k.y + y + e, q[1]]; };
    for (const f of sides) { const W = f * (w - 0.16); for (let j = 0; j < N; j++) { const [A, B] = [arc[j], arc[j + 1]], Q = [V(A[0], A[1], W), V(B[0], B[1], W), V(B[0], top, W), V(A[0], top, W)]; k.polygon(f > 0 ? Q : Q.reverse(), S.wall); const o = 1.06, C = [A, B, [B[0] * o, y0 + (B[1] - y0) * o + 0.42], [A[0] * o, y0 + (A[1] - y0) * o + 0.42]].map(([x, e]) => V(x, e, W + f * 0.12)); k.polygon(f > 0 ? C : C.reverse(), S.foot, 0.92 + 0.2 * (j % 2)); const D = [V(A[0], A[1], W + f * 0.12), V(B[0], B[1], W + f * 0.12), V(B[0], B[1], W), V(A[0], A[1], W)]; k.polygon(f > 0 ? D.reverse() : D, S.foot, 0.7); } }
    k.sheet(arc.map(([x, e]) => [V(x, e, -w + 0.16), V(x, e, w - 0.16)]), S.wall, { tone: () => 0.72 });
  }
  for (let i = 0; i <= n; i++) { const c = pos(t + i * s), h = top - base; k.slab(box2(c, 2.4, 2 * w + 1.3, a), y + base, h - 0.35, S.wall, box2(c, 1.8, 2 * w + 0.1, a)); moulded(k, c, 1.8, 2 * w + 0.1, a, y + top - 0.36, [[0, 0], [0.14, 0.1], [0.36, 0.1]], S.foot); }
}
// The iron ones hang between lattice girders, on braced columns that stand on stone in the ink
function girders(k, pos, a, t, u, y, w) {
  const S = wood(k), L = u - t, n = max(1, round(L / 17)), s = L / n, I = S.strap, hi = -0.66, lo = -2.5, base = WATER - y - 0.4, V = (d, v, e) => { const [x, z] = pos(d, v); return [x, k.y + y + e, z]; };
  for (const f of sides) {
    const v = f * (w - 0.3); for (const [e, h] of [[hi, 0.2], [lo, 0.24]]) k.bar(pos(t, v), pos(u, v), 0.3, y + e - h, h, I);
    const m = max(2, round(L / 2.3)), d = L / m; for (let i = 0; i <= m; i++) { k.bar3(V(t + i * d, v, hi - 0.1), V(t + i * d, v, lo), 0.13, 0.16, I); if (i < m) k.bar3(V(t + (i + (i % 2)) * d, v, lo), V(t + (i + 1 - (i % 2)) * d, v, hi - 0.1), 0.09, 0.1, I); }
  }
  for (let i = 0; i < L / 3; i++) k.bar(pos(t + (i + 0.5) * 3 * (L / 3 / Math.ceil(L / 3)), -w + 0.3), pos(t + (i + 0.5) * 3 * (L / 3 / Math.ceil(L / 3)), w - 0.3), 0.16, y - 0.86, 0.2, I);
  for (let i = 0; i <= n; i++) {
    const c = t + i * s, foot = WATER - y + 0.9; k.slab(box2(pos(c), 2.2, 2 * w + 1.2, a), y + base, foot - base, ['masonry', INK.masonry], box2(pos(c), 1.9, 2 * w + 0.8, a)); if (lo - foot < 0.4) continue;
    for (const f of sides) { const q = pos(c, f * (w - 0.3)); k.lathe(q, 0, [[0.42, y + foot], [0.42, y + foot + 0.18], [0.24, y + foot + 0.34], [0.2, y + lo - 0.5], [0.36, y + lo - 0.26], [0.36, y + lo - 0.2]], I, { n: 10 }); }
    if (lo - foot > 2.5) for (const f of sides) k.bar3(V(c, f * (w - 0.3), foot + 0.4), V(c, -f * (w - 0.3), lo - 0.5), 0.09, 0.09, I);
  }
}
// What a road is made of: decks: { 'p-a1-1': 'iron' } in a level's own file. The others go by where they stand
export const WAYS = ['wood', 'stone', 'iron'];
export const wayOf = (k, b) => { const w = k.c.stage?.decks?.[b.id] ?? (k.white ? 'wood' : ['wood', 'wood', 'stone', 'wood', 'iron', 'stone'][floor(pick(b.A[0] * 0.31, b.A[1] * 0.17, b.L) * 6)]); if (!WAYS.includes(w)) throw Error(`No such deck: ${w} (${WAYS})`); return w; };
// stone: courses of flags, small setts between dressed bands, a gutter under a grating. iron: riveted plates, gratings between them
function paved(k, pos, a, f, g, y, w, seed, iron) {
  const S = wood(k), across = abs(cos(a)) > 0.7, n = max(2, round((g - f) / (iron ? 4.4 : 5.6))), d = (g - f) / n, Y = y - 0.012, R = (i, j = 0) => pick(seed * 83, i, j), rect = (s, e, v0 = -w, v1 = w) => [pos(s, v0), pos(e, v0), pos(e, v1), pos(s, v1)]; let was = -1;
  const grate = (s, e, v0, v1) => { const V = (t, v) => { const [X, Z] = pos(t, v); return [X, k.y + Y + 0.01, Z]; }; k.card([V(s, v1), V(e, v1), V(e, v0), V(s, v0)], [0, 0, (e - s) / 2.83, (v1 - v0) / 2.83], ['grate', INK.grate], 0.95); for (const v of [v0, v1]) k.bar(pos(s, v), pos(e, v), 0.1, Y - 0.03, 0.044, S.fine); };
  for (let i = 0; i < n; i++) {
    const s = f + i * d, e = s + d, tone = 0.84 + 0.3 * R(i, 1), v = w - 0.62; let q = floor(R(i, 2) * 4); if (q === was) q = (q + 1) % 4; was = q;
    if (!iron) {
      k.floor(rect(s, e), Y, ['flag', q === 1 ? INK.shale ?? INK.flag : INK.flag], { turn: q === 1 ? !across : across, tone }); k.bar(pos(e, -v), pos(e, v), 0.42, Y - 0.05, 0.064, ['stone', INK.stone]);
      if (q === 2) { const o = pos((s + e) / 2), r = min(1.7, v - 0.7, d / 2 - 0.5); if (r > 0.7) { const C = (z) => Array.from({ length: 24 }, (_, j) => at(o, 0, z * cos((j / 24) * 2 * PI), z * sin((j / 24) * 2 * PI))); border(k, C(r), 0, 0.3, Y - 0.006 + 0.012, ['stone', INK.stone]); border(k, C(r - 0.4), 0, 0.08, Y + 0.004, S.brass); } }
      if (q === 3 && v > 1.6) for (const x of sides) grate(s + 0.5, e - 0.5, ...[x * (v - 0.75), x * (v - 0.2)].sort((l, m) => l - m));
      continue;
    }
    const plates = max(2, round((2 * v) / 2.2)), b = (2 * v) / plates; k.floor(rect(s, e), Y - 0.012, S.strap, { tone: 0.5 });
    for (let j = 0; j < plates; j++) { const v0 = -v + j * b, mid = abs(j - (plates - 1) / 2) < 0.6; if (q > 1 && (q === 2 ? mid : !mid)) { grate(s + 0.12, e - 0.12, v0 + 0.05, v0 + b - 0.05); continue; }
      k.slab(rect(s + 0.02, e - 0.02, v0 + 0.02, v0 + b - 0.02), Y - 0.03, 0.036, [S.strap[0], S.strap[1].map((c) => c * (0.95 + 0.5 * R(i, j + 5)))]); for (const t of [s + 0.14, e - 0.14]) for (let r = 0; r < 4; r++) k.box(pos(t, v0 + ((r + 0.5) * b) / 4), 0.075, 0.075, Y + 0.002, 0.016, S.fine, a + 0.5); }
    k.bar(pos(e, -v), pos(e, v), 0.16, Y - 0.03, 0.05, S.fine);
  }
}
// What the way is laid with, bay by bay from f to g: a bridge this old has been mended by many hands. Nothing stands higher than the rule
const BAYS = ['boards', 'renewed', 'stone', 'nailed', 'landing', 'grating', 'worn'];
function bays(k, pos, a, f, g, y, w, seed) {
  const S = wood(k), across = abs(cos(a)) > 0.7, n = max(2, round((g - f) / 6.2)), Y = y - 0.012, R = (i, j = 0) => pick(seed * 91, i, j), tie = (t, c = S.cap) => k.bar(pos(t, -w + 0.62), pos(t, w - 0.62), 0.2, Y - 0.05, 0.062, c), rect = (s, e, v0 = -w, v1 = w) => [pos(s, v0), pos(e, v0), pos(e, v1), pos(s, v1)];
  const cuts = Array.from({ length: n + 1 }, (_, i) => f + ((g - f) * (i + (i && i < n ? 0.5 * (R(i) - 0.5) : 0))) / n); let was = -1;
  for (let i = 0; i < n; i++) {
    const [s, e] = [cuts[i], cuts[i + 1]], tone = 0.86 + 0.26 * R(i, 1); let q = floor(R(i, 2) * BAYS.length); if (q === was) q = (q + 1) % BAYS.length; was = q; const kind = BAYS[q];
    if (k.white) { const pave = q % 2; k.floor(rect(s, e), Y, pave ? ['pave', INK.lime] : ['lime', q === 2 ? INK.bone : INK.lime], { turn: q > 3 ? !across : across, tone: 0.92 + 0.12 * R(i, 1) }); if (pave) for (const t of [s, e]) tie(t, S.trim); continue; }
    if (kind === 'stone') { k.floor(rect(s, e), Y, ['flag', INK.flag], { turn: across, tone }); tie(s); tie(e); continue; }
    if (kind === 'renewed') { let t = s; for (let j = 0; t < e - 0.01; j++) { const d = min(e - t, [1.3, 0.42, 0.9, 0.28][j % 4] * (0.7 + 0.7 * R(i, j + 5))), fresh = j % 2; k.floor(rect(t, t + d), Y, ['plank', fresh ? [0.4, 0.3, 0.205] : INK.deck], { turn: across, tone: fresh ? 0.85 + 0.35 * R(i, j) : tone }); t += d; } continue; }
    if (kind === 'landing') { const m = min(0.7, (e - s) * 0.15), v = w - 1.25; k.floor(rect(s, e), Y, ['plank', INK.deck], { turn: across, tone }); k.inlay(rect(s + m, e - m, -v, v), Y - 0.04, 0.052, ['walnut', INK.umber]); k.floor(rect(s + m + 0.2, e - m - 0.2, -v + 0.2, v - 0.2), Y + 0.014, ['plank', INK.plank], { turn: !across, tone: 1.02 }); for (const x of sides) k.bar(pos(s + m + 0.1, x * (v - 0.1)), pos(e - m - 0.1, x * (v - 0.1)), 0.05, Y - 0.02, 0.036, S.fine); continue; }
    k.floor(rect(s, e), Y, kind === 'worn' ? ['plank', [0.2, 0.15, 0.115]] : ['plank', INK.deck], { turn: kind === 'worn' ? !across : across, tone }); if (kind === 'worn') { tie(s); tie(e); }
    if (kind === 'nailed') for (let j = 0, m = 2 + round(2 * R(i, 7)); j < m; j++) { const v = (R(i, j + 11) - 0.5) * (2 * w - 2.8), l = 1.1 + 1.2 * R(i, j + 21), c = pos(lerp([s, 0], [e, 0], (j + 0.5) / m)[0], v), b = a + (R(i, j + 31) - 0.5) * 0.5 + (R(i, j) > 0.6 ? PI / 2 : 0); k.box(c, l, 0.3, Y - 0.01, 0.03, ['walnut', R(j, i) > 0.5 ? INK.burl : INK.oak], b); for (const x of sides) k.box(at(c, b, x * (l / 2 - 0.1)), 0.05, 0.05, Y + 0.016, 0.01, S.strap, b); }
    if (kind === 'grating') { const m = min(0.9, (e - s) * 0.2), v0 = 0.75, v1 = min(w - 0.8, 2.4); if (v1 > v0 + 0.5) for (const x of sides) { const V = (t, v) => { const [X, Z] = pos(t, x * v); return [X, k.y + Y + 0.008, Z]; }, C = [V(s + m, v1), V(e - m, v1), V(e - m, v0), V(s + m, v0)]; k.card(x > 0 ? C : C.reverse(), [0, 0, (e - s - 2 * m) / 2.83, (v1 - v0) / 2.83], ['grate', INK.grate], 0.95); for (const v of [v0, v1]) k.bar(pos(s + m, x * v), pos(e - m, x * v), 0.12, Y - 0.03, 0.044, S.fine); } }
  }
}
// and what has been left along one side of it: candles that have run together, a coil of rope, a ledge outside the rail, a slack line
function rims(k, pos, a, f, g, y, w, s, seed) {
  const S = wood(k), n = round((g - f) / 8.5), ROPE = ['linen', [0.2, 0.15, 0.095]], up = k.y; k.y += y;
  for (let i = 0; i < n; i++) {
    const r = pick(seed * 57, i), t = f + ((g - f) * (i + 0.25 + 0.5 * pick(i, seed))) / n, p = pos(t, s * (w - 0.3)); if (t < f + 1.2 || t > g - 1.2) continue;
    if (r < 0.32) k.whole(() => cluster(k, p, a, 0, [[-0.24, 0.02, 0.34, 0.08], [0, -0.04, 0.5, 0.09], [0.22, 0.05, 0.22, 0.075]]));
    else if (r < 0.5) for (let j = 0; j < 3; j++) k.tube(Array.from({ length: 12 }, (_, q) => { const [x, z] = at(p, (q / 12) * 2 * PI, 0.23 - 0.02 * j); return [x, k.y + 0.05 + j * 0.075, z]; }), 0.042, ROPE, { n: 5, closed: true });
    else if (r < 0.76) { const o = pos(t, s * (w + 0.52)), b = a + (s > 0 ? 0 : PI); k.box(o, 1.5, 0.74, 0.02, 0.1, S.cap, a); for (const x of sides) k.bar3([...((q) => [q[0], k.y + 0.02, q[1]])(at(o, b, x * 0.55, 0.24))], [...((q) => [q[0], k.y - 0.75, q[1]])(at(o, b, x * 0.55, -0.42))], 0.1, 0.12, S.strap); k.whole(() => cluster(k, o, b, 0.12, [[-0.45, 0, 0.42, 0.1], [-0.15, 0.1, 0.24, 0.085], [0.3, -0.05, 0.6, 0.1]])); }
    else { const l = 1.8, P = Array.from({ length: 7 }, (_, q) => { const u = q / 6 - 0.5, [x, z] = pos(t + u * 2 * l, s * (w + 0.2)); return [x, k.y + 0.32 + 2.2 * u * u, z]; }); k.tube(P, 0.034, ROPE, { n: 5 }); }
  }
  k.y = up;
}
export function crossing(k, b) {
  const S = wood(k), lay = k.c.lay, r = lay.floor.roads.find((q) => q.item.id === b.id), a = angle(b.A, b.C), pos = (t, v = 0) => at(b.A, a, t, v), w = b.w; k.layer = 'deck'; const board = k.white ? ['lime', INK.lime] : ['plank', INK.deck];
  const left = [], way = wayOf(k, b), iron = way === 'iron', solid = way !== 'wood'; k.firm(() => {
  for (const [i, [t0, t1, y, h]] of b.parts.entries()) {
    const l = i === 0 ? 0 : t0, u = i === b.parts.length - 1 ? b.L : t1, slope = abs(y - h) > 0.01;
    k.rake(pos(l), pos(u), 2 * w - 0.1, y - 0.62, h - 0.62, 0.3, k.white ? S.wall : S.deep); for (const s of sides) k.rake(pos(l, s * (w - 0.02)), pos(u, s * (w - 0.02)), 0.26, y - 0.46, h - 0.46, 0.44, iron ? S.strap : solid ? ['stone', INK.stone] : S.cap);
    if (!slope) {
      const f = max(l, b.s0 - 0.2), g = min(u, b.s1 + 0.2), across = abs(cos(a)) > 0.7; if (k.c.stage?.plain?.includes(b.id) || g - f < 5) k.floor([pos(l, -w), pos(u, -w), pos(u, w), pos(l, w)], y - 0.012, board, { turn: across }); // boards laid across the way
      else { for (const [s, e] of [[l, f], [g, u]]) if (e - s > 0.02) k.floor([pos(s, -w), pos(e, -w), pos(e, w), pos(s, w)], y - 0.012, board, { turn: across }); (solid ? paved : bays)(k, pos, a, f, g, y, w, pick(b.A[0], b.A[1], i), iron); if (!k.white) sides.forEach((s) => left.push(() => rims(k, pos, a, f, g, y, w, s, pick(b.A[1], i, s)))); }
      if (!k.white && g - f > 0.3) for (const s of sides) { k.floor([pos(f, s * w), pos(g, s * w), pos(g, s * (w - 0.55)), pos(f, s * (w - 0.55))], y - 0.004, iron ? S.strap : ['flag', INK.flag]); k.bar(pos(f, s * (w - 0.6)), pos(g, s * (w - 0.6)), 0.1, y - 0.03, 0.034, S.brass); }
      if (u - l > 5) (iron ? girders : vault)(k, pos, a, l, u, y, w); continue;
    }
    const n = b.steps; for (let j = 0; j < n; j++) { const s = l + ((u - l) * j) / n, e = l + ((u - l) * (j + 1)) / n, top = y + ((h - y) * (j + 0.5)) / n; k.bar(pos(s - 0.03), pos(e + 0.03), 2 * w - 0.2, top - 0.3, 0.3, k.white ? S.cap : iron ? S.strap : solid ? ['stone', INK.stone.map((v) => v * (0.8 + 0.3 * pick(j, b.L)))] : j % 2 ? ['walnut', INK.oak] : ['walnut', INK.burl]); if (!k.white && !iron) k.floor([pos(s, -w + 0.12), pos(e, -w + 0.12), pos(e, w - 0.12), pos(s, w - 0.12)], top + 0.003, solid ? ['flag', INK.flag] : ['plank', j % 2 ? INK.plank : INK.deck], { turn: abs(cos(a)) > 0.7, tone: 0.84 + 0.3 * pick(j, b.L, i) }); const t = y < h ? s + 0.03 : e - 0.03; k.bar(pos(t, -w + 0.12), pos(t, w - 0.12), 0.07, top - 0.03, 0.042, (u - l) / n > 0.75 ? S.brass : iron ? S.steel : solid ? ['stone', INK.pale] : S.cap); }
    const d = u - l, m = max(1, round(d / 6)); for (let j = 0; j <= m; j++) { const t = l + (d * j) / m, e = y + ((h - y) * j) / m - 0.6; k.box(pos(t), 1.3, 2 * w * 0.8, WATER - 0.4, e - WATER + 0.4, k.white ? S.wall : ['masonry', INK.masonry], a); }
  }
  }); for (const f of left) f(); if (k.c.stage?.bare?.includes(b.id)) return; // a level draws its own parapets there
  const Y = (p) => r.heightAt({ x: p[0], y: p[1] }), t = (p) => (p[0] - b.A[0]) * b.d[0] + (p[1] - b.A[1]) * b.d[1];
  for (const e of lay.edges) { if (e.source !== r) continue; const l = point(e.a), q = point(e.b), d = t(q) - t(l); if (abs(d) < 0.01) continue; const stops = [0, ...b.parts.slice(1).map(([u]) => (u - t(l)) / d).filter((s) => s > 0 && s < 1), 1].sort((x, z) => x - z); for (let i = 1; i < stops.length; i++) balustrade(k, lerp(l, q, stops[i - 1]), lerp(l, q, stops[i]), { y: Y, w: 0.9 }); }
}
