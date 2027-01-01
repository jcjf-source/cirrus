import { edge } from './castle.js';
// The floors of the throne: a court let down into the middle of a hall by a few steps, polished squares or worn flags, a balustrade along every
// open side, and under it all walls and piers that go down into the mist.
import { C, solid } from '../stone.js';
import { chequered, LAND, landOf } from './plan.js';
import { arcs, balustrade, blind, c, quad } from './parts.js';
import { add, angle, at, len, lerp, pick, polar } from './bench.js';

const { min, max, round, ceil, floor, abs, cos, sin, PI, hypot, SQRT2 } = Math, TAU = 2 * PI, S = [-1, 1], rad = (a) => (a * PI) / 180;
const STONE = c('carved'), PALE = c('carved', 'pale'), WALL = c('wall'), WORN = c('carved', 'worn'), GOLD = c('inlaid', 'gold', 0.9), KERB = c('inset', 'pale', 0.86), DEPTH = -27;
export const smooth = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const toEdge = (P, x, z) => { let best = Infinity; for (let i = 0; i < P.length; i++) { const [a, b] = P[i], [e, d] = P[(i + 1) % P.length], u = e - a, v = d - b, t = max(0, min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); best = min(best, hypot(x - a - u * t, z - b - v * t)); } return best; };
export const value = (x, z, s) => { const i = floor(x), j = floor(z), u = x - i, v = z - j, e = u * u * (3 - 2 * u), f = v * v * (3 - 2 * v), h = (a, b) => pick(a, b, s); return (h(i, j) * (1 - e) + h(i + 1, j) * e) * (1 - f) + (h(i, j + 1) * (1 - e) + h(i + 1, j + 1) * e) * f; };

/* ---------- the courts ---------- */
// as far in as (x, z) lies from the rim of the court, in metres
export const inside = (q, x, z) => { let m = Infinity; for (const [nx, nz, r] of q.sides) m = min(m, r - (x - q.o[0]) * nx - (z - q.o[1]) * nz); return m; };
export function court(k) {
  const p = k.part, { lay } = k.c, land = landOf(k, p), item = lay.items.get(p.id), clear = (item.clear ?? 0) / 2, H = k.heavy; if (land.sink === 0) return null;
  let best0 = null; const mouths = lay.B.filter((b) => lay.P[b.a] === p || lay.P[b.b] === p).map((b) => (lay.P[b.a] === p ? at(b.A, angle(b.A, b.C), b.s0) : at(b.A, angle(b.A, b.C), b.s1)));
  if (land.at && land.reach) { best0 = { o: [p.x + land.at[0], p.z + land.at[1]], r: land.reach }; }
  const room = (x, z) => { let r = toEdge(p.outline, x, z) - 2.6; for (const [a, b, q] of H) r = min(r, hypot(x - a, z - b) - q - 0.7); for (const q of mouths) r = min(r, len(q, [x, z]) - 4.4); for (const [q, d] of k.flats) r = min(r, len(q, [x, z]) - d - 0.6); return r; };
  let best = null; const most = land.reach ?? (p.boss ? 17 : 11.5), reach = land.at ? 0 : min(9, p.bound * 0.3); for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const [x, z] = land.at ? [p.x + land.at[0], p.z + land.at[1]] : [p.x + (i / 4) * reach, p.z + (j / 4) * reach], r = min(most, room(x, z)), v = r - 0.35 * hypot(x - p.x, z - p.z); if (!best || v > best.v) best = { v, r, o: [x, z] }; }
  if (best0) best = best0; if (!best || best.r < 4.2) return null;
  const n = land.steps ?? (p.boss ? 5 : best.r > 8 ? 4 : 3), D = land.sink ?? n * 0.17, luck = pick(p.x, p.z, 3), round_ = land.round ?? (p.outline.length > 12 || (!land.at && luck < 0.36)), square = land.square ?? (!round_ && !land.at && luck > 0.76), N = square ? 4 : round_ ? 40 : 8, a = rad(item.angle || 0), R = round_ || best0 ? best.r : best.r * (square ? 0.8 : 0.96); void clear;
  const q = { o: best.o, R, N, n, D, tread: 0.42, a, sides: Array.from({ length: N }, (_, i) => { const t = a + ((i + (N <= 8 ? 0 : 0.5)) * TAU) / N; return [cos(t), sin(t), R]; }), part: p, round: round_, points: 6 + 2 * floor(pick(p.z, p.x) * 3) }; q.medal = land.medal; q.plain = !!land.medal || !best0 && R > 5.4 && pick(p.x, 3, p.z) < 0.75 && !k.flats.some(([s, d]) => len(s, q.o) < d + R) && !k.carpets.some(([u, v, w]) => { const g = len(u, v) || 1, t = max(0, min(1, ((q.o[0] - u[0]) * (v[0] - u[0]) + (q.o[1] - u[1]) * (v[1] - u[1])) / (g * g))); return len(lerp(u, v, t), q.o) < w / 2 + R; });
  q.loop = (r) => Array.from({ length: N }, (_, i) => { const t = a + ((i + (N <= 8 ? 0.5 : 1)) * TAU) / N, e = r / cos(PI / N); return [q.o[0] + cos(t) * e, q.o[1] + sin(t) * e]; }); return q;
}
export const stepAt = (q, x, z) => { const m = inside(q, x, z); return m <= 0 ? 0 : -(min(q.n, floor(m / q.tread) + 1) / q.n) * q.D; };
export const rampAt = (q, x, z) => { const m = inside(q, x, z); return m <= -0.2 ? 0 : -max(0, min(1, (m + 0.2) / (q.n * q.tread))) * q.D; };
export const nearRim = (q, x, z, r) => { const m = inside(q, x, z); return m > -r && m < q.n * q.tread + r; };

/* ---------- floors ---------- */
export const cutBy = (P, nx, nz, d, keepIn) => { const out = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], a = (p[0] * nx + p[1] * nz - d) * (keepIn ? 1 : -1), b = (q[0] * nx + q[1] * nz - d) * (keepIn ? 1 : -1); if (a <= 0) out.push(p); if ((a < 0 && b > 0) || (a > 0 && b < 0)) out.push(lerp(p, q, a / (a - b))); } return out; };
// The part of a convex outline outside the court (or inside it), in pieces no wider than a few metres, so that shade and snow can change across it
function field(k, P, mat, { hole, y = 0, a = 0, o, only, shade = () => 0, snow = () => 0, size = 2.6 }) {
  let turn = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; turn += p[0] * q[1] - q[0] * p[1]; } if (turn < 0) P = P.slice().reverse(); const E = P.map((p, i) => { const q = P[(i + 1) % P.length], l = len(p, q) || 1, nx = (q[1] - p[1]) / l, nz = -(q[0] - p[0]) / l; return [nx, nz, p[0] * nx + p[1] * nz]; }), L = k.lot(mat), Y = k.y + y;
  const loc = ([x, z]) => { const u = x - o[0], v = z - o[1]; return [u * cos(a) + v * sin(a), -u * sin(a) + v * cos(a)]; }, put = (Q) => { if (Q.length < 3) return; const id = Q.map((p) => { const [u, v] = loc(p); return L.v([p[0], Y, p[1]], [0, 1, 0], [shade(p), snow(p), 0], 1, u, v); }); for (let j = 2; j < id.length; j++) L.t(id[0], id[j], id[j - 1]); };
  const x0 = min(...P.map((p) => p[0])), x1 = max(...P.map((p) => p[0])), z0 = min(...P.map((p) => p[1])), z1 = max(...P.map((p) => p[1])), nx = ceil((x1 - x0) / size), nz = ceil((z1 - z0) / size); void only;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { let Q = [[x0 + ((x1 - x0) * i) / nx, z0 + ((z1 - z0) * j) / nz], [x0 + ((x1 - x0) * (i + 1)) / nx, z0 + ((z1 - z0) * j) / nz], [x0 + ((x1 - x0) * (i + 1)) / nx, z0 + ((z1 - z0) * (j + 1)) / nz], [x0 + ((x1 - x0) * i) / nx, z0 + ((z1 - z0) * (j + 1)) / nz]]; for (const [u, v, d] of E) { Q = cutBy(Q, u, v, d, true); if (Q.length < 3) break; } if (Q.length < 3) continue;
    if (!hole) { put(Q); continue; } if (Q.every(([x, z]) => inside(hole, x, z) < -0.01) && inside(hole, (Q[0][0] + Q[2][0]) / 2, (Q[0][1] + Q[2][1]) / 2) < -size) { put(Q); continue; }
    let rest = Q; for (const [u, v, r] of hole.sides) { const d = r + hole.o[0] * u + hole.o[1] * v; put(cutBy(rest, u, v, d, false)); rest = cutBy(rest, u, v, d, true); if (rest.length < 3) break; } }
}
export const windOf = (k) => { const s = LAND[k.folder]?.snow ?? 0.14; return ([x, z]) => { const e = toEdge(k.part.outline ?? [[1e4, 1e4], [1e4, 1e5]], x, z); return max(0, min(1, s * (smooth(7.5, 0.5, e) * 0.95 + 0.35 * smooth(0.62, 0.9, value(x / 9, z / 9, 5))))); }; };
export function floorOf(k) { const p = k.part, land = LAND[k.folder]?.[p.id]; return land?.floor ?? (chequered(k.folder, p) ? 'chequer' : p.outline.length > 12 ? 'ring' : pick(p.x, p.z, 21) < 0.45 ? 'chequer' : 'flags'); }

export function deck(k) {
  const p = k.part, { lay } = k.c, item = lay.items.get(p.id), o = [p.x, p.z], P = p.outline, q = k.c.courts.get(p.id), a = rad(item.angle || 0), kind = floorOf(k), wind = windOf(k); k.layer = 'deck'; p.surface = 'marble';
  const inset = (d) => { const n = P.length; return P.map((r, i) => { const A = P[(i + n - 1) % n], B = P[(i + 1) % n], u = norm(A, r), v = norm(r, B), s = [u[0] + v[0], u[1] + v[1]], l = 1 / max(0.3, (s[0] * u[0] + s[1] * u[1]) / 1); return [r[0] + s[0] * d * l, r[1] + s[1] * d * l]; }); }, sign = (() => { let t = 0; for (let i = 0; i < P.length; i++) { const u = P[i], v = P[(i + 1) % P.length]; t += u[0] * v[1] - v[0] * u[1]; } return t > 0 ? 1 : -1; })(), norm = (u, v) => { const l = len(u, v) || 1; return [(-(v[1] - u[1]) / l) * sign, ((v[0] - u[0]) / l) * sign]; };
  // a kerb of paler stone, a line of brass, then the floor
  const K = 1.15, I = inset(K), border = kind === 'flags' ? 'flags' : kind; for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length, n = max(1, ceil(len(P[i], P[j]) / 2.4)); for (let e = 0; e < n; e++) { const Q = [lerp(P[i], P[j], e / n), lerp(P[i], P[j], (e + 1) / n), lerp(I[i], I[j], (e + 1) / n), lerp(I[i], I[j], e / n)].map((r) => [r[0], k.y, r[1]]); k.fan(Q, c('carved', 'worn', 0.62 + 0.2 * pick(e, i, p.x))); } strip(k, I[i], I[j], 0.07, 0.012, c('inlaid', 'gold', 0.4)); }
  const wear = ([x, z]) => 0.55 * smooth(5.5, 1.2, toEdge(P, x, z)) * (0.6 + 0.6 * value(x / 4, z / 4, 9));
  field(k, I, border, { hole: q, a, o, shade: wear, snow: wind });
  if (q) {
    const steps = q.n, h = q.D / steps; // the rim, the steps and the floor of the court
    ringOf(k, q.loop(q.R), q.loop(q.R + 0.62), 0.008, KERB); strips(k, q.loop(q.R + 0.72), 0.06, 0.014, GOLD);
    for (let i = 0; i < steps; i++) { const L = q.loop(q.R - i * q.tread), M = q.loop(q.R - (i + 1) * q.tread), y0 = -i * h, y1 = -(i + 1) * h; for (let j = 0; j < L.length; j++) { const u = L[j], v = L[(j + 1) % L.length]; quad(k, [[u[0], k.y + y1, u[1]], [v[0], k.y + y1, v[1]], [v[0], k.y + y0 - 0.035, v[1]], [u[0], k.y + y0 - 0.035, u[1]]], STONE, 0.85); } nose(k, L, y0, PALE); if (i < steps - 1) ringOf(k, M, L, y1, c('inset', 'pale', 0.7)); }
    const inner = q.loop(q.R - (steps - 1) * q.tread), top = LAND[k.folder]?.[p.id]?.court ?? kind; field(k, inner, top, { y: -q.D, a, o, shade: ([x, z]) => 0.5 * smooth(1.8, 0, inside(q, x, z) - (steps - 1) * q.tread), snow: () => 0 });
    if (q.R > 7) { const r = q.R - steps * q.tread - 0.7; strips(k, q.loop(r), 0.07, -q.D + 0.01, GOLD); strips(k, q.loop(r - 0.35), 0.03, -q.D + 0.01, GOLD); }
  }
  foundation(k);
  if (!LAND[k.folder]?.[p.id]?.open) for (const e of lay.edges) if (e.source.item?.id === p.id) { const l = [e.a.x, e.a.y], r = [e.b.x, e.b.y]; if (!lay.B.some((b) => b.way === 'secret' && 0)) { k.fine = LAND[k.folder]?.[p.id]?.fine ?? (p.boss || pick(p.x, p.z, 31) < 0.3); edge(k, l, r, () => k.y, { gone: 0.13 }); }; }
}
export const strip = (k, u, v, w, y, coat) => { const a = angle(u, v), P = [[u, -1], [u, 1], [v, 1], [v, -1]].map(([q, s]) => { const e = at(q, a, 0, (s * w) / 2); return [e[0], k.y + y, e[1]]; }); k.fan(P, coat); };
export const strips = (k, L, w, y, coat) => L.forEach((u, i) => strip(k, u, L[(i + 1) % L.length], w, y, coat));
export const ringOf = (k, A, B, y, coat) => A.forEach((u, i) => { const j = (i + 1) % A.length; k.fan([u, A[j], B[j], B[i]].map((q) => [q[0], k.y + y, q[1]]), coat); });
export const nose = (k, L, y, coat) => L.forEach((u, i) => { const v = L[(i + 1) % L.length], a = angle(u, v); k.beam([[u[0], k.y + y - 0.03, u[1]], [v[0], k.y + y - 0.03, v[1]]], 0.13, 0.07, coat); void a; });

/* ---------- what holds them up ---------- */
// A wall that goes down from l to r, seen from the side its normal n points to: cornice, brackets, and a tall blind arch between two buttresses
function cliff(k, l, r, out, y0, y1, seed) {
  const L = len(l, r), n = max(1, round(L / 5.4)), a = angle(l, r), fl = -sin(a) * out[0] + cos(a) * out[1] < 0, face = fl ? a + PI : a, A = fl ? r : l, B = fl ? l : r, P = (u, h, v) => { const q = at(lerp(A, B, 0.5), face, u, v); return [q[0], k.y + h, q[1]]; };
  // now +v points out
  const w = L / n; for (const [v, h0, h1, t] of [[0.34, y0 - 0.3, y0, PALE], [0.22, y0 - 0.52, y0 - 0.3, STONE], [0.1, y0 - 0.8, y0 - 0.52, STONE]]) { quad(k, [P(-L / 2, h0, v), P(L / 2, h0, v), P(L / 2, h1, v), P(-L / 2, h1, v)], t); quad(k, [P(-L / 2, h0, 0), P(L / 2, h0, 0), P(L / 2, h0, v), P(-L / 2, h0, v)], t, 0.6); } quad(k, [P(-L / 2, y0, 0.34), P(L / 2, y0, 0.34), P(L / 2, y0, 0), P(-L / 2, y0, 0)], PALE);
  const m = max(1, round(L / 0.8)); for (let i = 0; i < m; i++) { const u = ((i + 0.5) / m - 0.5) * L; k.box(at(lerp(A, B, 0.5), face, u, 0.13), 0.24, 0.3, y0 - 1.1, 0.34, C.ash, face); }
  quad(k, [P(-L / 2, y1, 0), P(L / 2, y1, 0), P(L / 2, y0 - 0.8, 0), P(-L / 2, y0 - 0.8, 0)], WALL, 0.9);
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n - 0.5) * L, half = w * 0.3, spring = y0 - 7 - 2 * pick(seed, i), pt = arcs(half, half * 1.7, spring, 0); if (w < 2.2) continue;
    const top = [...Array.from({ length: 7 }, (_, j) => pt(-1, j / 6, 0)), ...Array.from({ length: 6 }, (_, j) => pt(1, 1 - (j + 1) / 6, 0))]; const poly = [[-half, y1 + 2], ...top, [half, y1 + 2]]; k.polygon(poly.map(([e, h]) => P(u + e, h, 0.02)).reverse(), c('slate', 'deep', 1.4)); k.beam(poly.map(([e, h]) => P(u + e, h, 0.1)), 0.42, 0.26, STONE, { up: [-sin(face), 0, cos(face)], plain: true }); k.beam([P(u, y1 + 2, 0.06), P(u, pt(1, 1, 0)[1], 0.06)], 0.16, 0.18, STONE, { up: [-sin(face), 0, cos(face)], plain: true });
  }
  for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * L, q = at(lerp(A, B, 0.5), face, u, 0.3), o = (g) => at(lerp(A, B, 0.5), face, u, g); k.box(q, 0.9, 1.1, y0 - 4.4, 3.2, C.stone, face); k.box(o(0.34), 1.02, 1.24, y0 - 1.34, 0.18, C.ash, face); k.box(o(0.5), 1.04, 1.7, y1 + 6, y0 - 10.6 - y1, C.stone, face); k.section(o(0.5), face + PI / 2, [[-0.85, y0 - 4.6], [0.85, y0 - 4.6], [-0.3, y0 - 3.5], [-0.85, y0 - 3.5]].map(([e, h]) => [e, h]), 1.1, C.ash); }
}
export function foundation(k) { const p = k.part, P = p.outline, o = [p.x, p.z]; for (let i = 0; i < P.length; i++) { const l = P[i], r = P[(i + 1) % P.length], m = lerp(l, r, 0.5); if (len(l, r) < 0.4) continue; const a = angle(l, r); let n = [-sin(a), cos(a)]; if (n[0] * (m[0] - o[0]) + n[1] * (m[1] - o[1]) < 0) n = [-n[0], -n[1]]; cliff(k, l, r, n, -0.004, DEPTH - k.y, i + p.x); }
  // round bastions where the wall turns a corner
  if (P.length <= 12) for (let i = 0; i < P.length; i++) { const l = P[(i + P.length - 1) % P.length], q = P[i], r = P[(i + 1) % P.length]; if (Math.min(len(l, q), len(q, r)) < 6) continue; const u = angle(l, q), v = angle(q, r); if (abs(sin(v - u)) < 0.35 || k.c.lay.B.some((b) => (k.c.lay.P[b.a] === p || k.c.lay.P[b.b] === p) && min(len(q, at(b.A, angle(b.A, b.C), b.s0)), len(q, at(b.A, angle(b.A, b.C), b.s1))) < b.w + 2.4)) continue; k.lathe(q, DEPTH - k.y, [[2.3, 0], [1.95, 9], [1.8, -DEPTH + k.y - 1.7], [2.1, -DEPTH + k.y - 1.1], [2.1, -DEPTH + k.y - 0.42], [1.7, -DEPTH + k.y - 0.4], [1.7, -DEPTH + k.y - 0.75], [0, -DEPTH + k.y - 0.75]], WALL, { n: 20 }); } }

/* ---------- ways across ---------- */
export function crossing(k, b) {
  const { lay } = k.c, r = lay.floor.roads.find((q) => q.item.id === b.id), a = angle(b.A, b.C), pos = (t, v = 0) => at(b.A, a, t, v), w = b.w; k.layer = 'deck'; b.surface = 'marble';
  const P = (t, v, h) => { const q = pos(t, v); return [q[0], k.y + h, q[1]]; }, L = k.lot('flags'), lay4 = (t0, t1, v0, v1, h, sh = 0.1) => { const id = [[t0, v0], [t0, v1], [t1, v1], [t1, v0]].map(([t, v]) => L.v(P(t, v, h), [0, 1, 0], [sh + 0.25 * pick(t, v), 0.45 * smooth(0.45, 0.85, value(t / 5, v / 5, w)), 0], 1, t + b.A[0], v)); L.t(id[0], id[1], id[2]); L.t(id[0], id[2], id[3]); };
  for (const [i, [t0, t1, y, h]] of b.parts.entries()) {
    const l = i === 0 ? max(0, b.s0 - 1.3) : t0, u = i === b.parts.length - 1 ? min(b.L, b.s1 + 1.3) : t1;
    if (abs(y - h) < 0.01) { const n = max(1, ceil((u - l) / 3)); for (let j = 0; j < n; j++) lay4(l + ((u - l) * j) / n, l + ((u - l) * (j + 1)) / n, -w + 0.55, w - 0.55, y - 0.012); for (const s of S) { k.fan([P(l, s * w, y - 0.012), P(u, s * w, y - 0.012), P(u, s * (w - 0.55), y - 0.012), P(l, s * (w - 0.55), y - 0.012)], KERB); k.fan([P(l, s * (w - 0.6), y - 0.004), P(u, s * (w - 0.6), y - 0.004), P(u, s * (w - 0.66), y - 0.004), P(l, s * (w - 0.66), y - 0.004)], GOLD); } }
    else for (let j = 0; j < b.steps; j++) { const e = l + ((u - l) * j) / b.steps, f = l + ((u - l) * (j + 1)) / b.steps, top = y + ((h - y) * (j + 0.5)) / b.steps, was = j ? y + ((h - y) * (j - 0.5)) / b.steps : y; lay4(e, f, -w, w, top - 0.002, 0.2); const lo = min(top, was), hi = max(top, was); if (hi - lo > 0.01) { quad(k, h > y ? [P(e, -w, lo), P(e, w, lo), P(e, w, hi - 0.03), P(e, -w, hi - 0.03)] : [P(e, w, lo), P(e, -w, lo), P(e, -w, hi - 0.03), P(e, w, hi - 0.03)], STONE, 0.8); k.beam([P(e, -w, hi - 0.03), P(e, w, hi - 0.03)], 0.12, 0.07, PALE); } }
  }
  under(k, b, pos, a);
  const Y = (p) => k.y + r.heightAt({ x: p[0], y: p[1] }), T = (p) => (p[0] - b.A[0]) * b.d[0] + (p[1] - b.A[1]) * b.d[1];
  for (const e of lay.edges) { if (e.source !== r) continue; const l = [e.a.x, e.a.y], q = [e.b.x, e.b.y], d = T(q) - T(l); if (abs(d) < 0.01) continue; const stops = [0, ...b.parts.slice(1).map(([u]) => (u - T(l)) / d).filter((s) => s > 0.01 && s < 0.99), 1].sort((x, z) => x - z); for (let i = 1; i < stops.length; i++) { k.fine = pick(b.A[0], b.C[1], 5) < 0.4; edge(k, lerp(l, q, stops[i - 1]), lerp(l, q, stops[i]), Y, { gone: 0.12 }); }; }
}
// pointed arches that spring from pier to pier
export function under(k, b, pos, a) {
  const w = b.w + 0.12, t0 = b.s0, t1 = b.s1, L = t1 - t0; if (L < 1.5) return; const n = max(1, round(L / 15)), s = L / n, H = (t) => { for (const [u, v, y, h] of b.parts) if (t <= v + 1e-6) return y + (h - y) * max(0, min(1, (t - u) / (v - u || 1))); return b.parts.at(-1)[3]; }, P = (t, v, h) => { const q = pos(t, v); return [q[0], k.y + h, q[1]]; }, up = [-sin(a), 0, cos(a)];
  for (const v of S) for (const [u0, u1, y, h] of b.parts) { const A = max(u0, t0), B = min(u1, t1); if (B - A < 0.05) continue; for (const [d, dy, hh, coat] of [[0.2, -0.14, 0.28, PALE], [0.08, -0.4, 0.26, STONE]]) k.beam([P(A, v * (w + d - 0.1), H(A) + dy), P(B, v * (w + d - 0.1), H(B) + dy)], 0.4, hh, coat); void y; void h; }
  for (let i = 0; i < n; i++) {
    const m = t0 + (i + 0.5) * s, half = s / 2 - 0.9, rise = min(9, half * 1.35), base = min(H(m - half), H(m + half), H(m)) - 1.5 - rise, pt = arcs(half, rise, base, 0), N = 7; const line = [...Array.from({ length: N + 1 }, (_, j) => pt(-1, j / N, 0)), ...Array.from({ length: N }, (_, j) => pt(1, 1 - (j + 1) / N, 0))];
    for (const v of S) { for (let j = 0; j < line.length - 1; j++) { const [p, q] = [line[j], line[j + 1]], Q = [P(m + p[0], v * w, p[1]), P(m + q[0], v * w, q[1]), P(m + q[0], v * w, H(m + q[0]) - 0.1), P(m + p[0], v * w, H(m + p[0]) - 0.1)]; quad(k, v > 0 ? Q : Q.reverse(), WALL); } k.beam(line.map(([u, h]) => P(m + u, v * (w + 0.06), h + 0.24)), 0.34, 0.5, STONE, { up, plain: true }); }
    k.sheet(line.map(([u, h]) => [P(m + u, -w, h), P(m + u, w, h)]), WALL, { both: true, tone: () => 0.7 });
  }
  for (let i = 0; i <= n; i++) { const t = t0 + i * s, y = H(max(t0, min(t1, t))), edge = i === 0 || i === n, g = edge ? 0.95 : 0; const q = pos(t + (i === 0 ? g : i === n ? -g : 0)); k.box(q, 1.9, 2 * w + 0.02, DEPTH - k.y, y - 0.3 - DEPTH + k.y, C.stone, a); for (const v of S) { const e = at(q, a, 0, v * (w + 0.4)); k.box(e, 1.3, 0.9, DEPTH - k.y, y - 4 - DEPTH + k.y, C.stone, a); k.section(e, a + PI / 2, [[-0.45, y - 4], [0.45, y - 4], [-v * 0.45, y - 2.4]], 1.3, C.ash); } }
}

/* ---------- the hidden door ---------- */
export function seal(k, b) {
  const { lay } = k.c, d = lay.plan.items.find((q) => q.type === 'door'), p = [d.x, d.y], a = angle(b.A, b.C) + PI / 2, y = lay.ground(...p) - k.y, gap = d.w / 2; k.c.panel = { parts: [], set visible(v) { for (const m of this.parts) m.visible = v; } }; k.layer = 'structure';
  for (const s of S) { const q = at(p, a, s * (gap + 0.62)); k.box(q, 1.25, 1.5, y - 0.3, 5.2, C.stone, a); k.box(q, 1.42, 1.66, y, 0.5, C.ash, a); k.box(q, 1.42, 1.66, y + 4.1, 0.3, C.ash, a); k.spindle([at(p, a, s * (gap + 0.05), 0.8)[0], k.y + y + 0.5, at(p, a, s * (gap + 0.05), 0.8)[1]], [at(p, a, s * (gap + 0.05), 0.8)[0], k.y + y + 4.1, at(p, a, s * (gap + 0.05), 0.8)[1]], [[0.13, 0], [0.13, 1]], PALE, { n: 10 }); k.box(q, 0.9, 0.9, y + 4.9, 0.4, C.ash, a); k.drum(q, 0.5, y + 5.3, 1.7, C.ash, 4, 0.03, a + PI / 4); }
  k.section(p, a, [[-gap - 0.1, y + 4.05], [gap + 0.1, y + 4.05], [gap + 0.1, y + 4.7], [0, y + 4.7 + gap * 1.1], [-gap - 0.1, y + 4.7]], 1.2, C.stone); for (const s of S) k.trace(p, a, [[s * (gap + 0.4), y + 4.72], [0, y + 4.95 + gap * 1.15]], 0.3, 1.5, PALE);
  k.layer = 'panel'; const n = max(4, round(d.w / 0.42)); for (let i = 0; i < n; i++) k.box(at(p, a, ((i + 0.5) / n - 0.5) * d.w), d.w / n - 0.02, 0.34, y, 4.1, i % 3 ? C.oak : C.hide, a); for (const h of [0.45, 1.75, 3.35]) for (const s of S) { k.box(at(p, a, 0, s * 0.2), d.w - 0.1, 0.07, y + h, 0.2, C.iron, a); for (let i = 0; i < n; i++) k.lump(k.up(p, a, ((i + 0.5) / n - 0.5) * d.w, y + h + 0.1, s * 0.25), [0.055, 0.055, 0.04], i, c('metal', 'brass'), { detail: 1, base: -2 }); } k.layer = 'structure'; void solid;
}
// the coffer of a hidden room
export function coffer(k, p, a = 0) { k.box(p, 1.6, 1, 0, 0.14, C.oak, a); k.box(p, 1.5, 0.92, 0.12, 0.56, C.hide, a); k.sheet(Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * PI; return [-0.77, 0.77].map((u) => k.up(p, a, u, 0.68 + sin(t) * 0.3, cos(t) * 0.48)); }), c('wood', 'oak'), { flip: true, along: false }); for (const s of S) k.section(at(p, a, s * 0.76), a + PI / 2, Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * PI; return [cos(t) * 0.47, 0.67 + sin(t) * 0.29]; }), 0.04, C.oak); for (const u of [-0.62, 0, 0.62]) { k.trace(at(p, a, u), a + PI / 2, Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * PI; return [cos(t) * 0.49, 0.68 + sin(t) * 0.31]; }), 0.03, 0.13, c('metal', 'brass')); for (const s of S) k.box(at(p, a, u, s * 0.47), 0.13, 0.04, 0.02, 0.66, C.brass, a); } k.box(at(p, a, 0, 0.51), 0.24, 0.05, 0.5, 0.28, C.gold, a); }
void add; void polar; void blind; void SQRT2; void WORN;
