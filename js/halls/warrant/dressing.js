// What a mason adds to a plain wall of small stones: long and short stones at its corners, a skin of large pale blocks of which half has come down,
// niches with saints, corbels under a ledge. And the bell that fell before this one, in the gap that it broke into the store of dead candles.
import { T, TAU } from '../../gfx.js';
import { boulder } from '../stone.js';
import { saint } from '../saint.js';
import { arch, broken, jambs, wall } from '../gothic.js';
import { blaze } from '../waxworks/molten.js';
import { cluster, drip, taper } from '../vigil/candles.js';
import { SIDES, line, masonry } from '../vigil/masonry.js';
import { brass, bronze, iron, oak, old, steel } from '../vigil/props.js';
import { chain } from '../processional/engines.js';

const { sin, cos, PI, abs, max, min, hypot, round, sqrt } = Math, H = PI / 2;
const PALE = [0.92, 0.93, 0.95], GREY = [0.74, 0.76, 0.8], shade = (t, k) => t.map((v) => v * k);
const at = (x, z, yaw) => (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v];

// Long and short stones in turn up each corner of a block that is w by d and stands at (x, z). corners: which of them, as [side, front]
export function quoins(q, x, z, y, h, w, d, yaw = 0, { corners = [[-1, 1], [1, 1], [-1, -1], [1, -1]], row = 0.62, size = 1.1, out = 0.09, tone = PALE } = {}) {
  const { S } = q, f = at(x, z, yaw), n = max(1, round(h / row)), k = h / n; for (const [a, b] of corners) for (let i = 0; i < n; i++) { const long = (i + (a * b > 0 ? 0 : 1)) % 2, u = long ? size : size * 0.58, v = long ? size * 0.58 : size, [p, l] = f(a * (w / 2 + out - u / 2), b * (d / 2 + out - v / 2)); S.block(p, y + (i + 0.5) * k, l, u, k - 0.02, v, yaw, shade(tone, S.R(0.84, 1.1)), { b: 0.05 }); }
}
// A ledge on a row of corbels round the same block
export function ledge(q, x, z, y, w, d, yaw = 0, { out = 0.5, tone = PALE, back = true } = {}) {
  const { S } = q, f = at(x, z, yaw); masonry(q, x, y, z, w + out * 2, 0.34, d + out * 2, yaw, 0.68, { row: 0.34, long: 1.5 }); masonry(q, x, y - 0.24, z, w + out * 1.1, 0.24, d + out * 1.1, yaw, 0.58, { row: 0.24, long: 1.2 });
  for (const [L, D, turn] of [[w, d, 0], [d, w, H], [w, d, PI], [d, w, -H]]) { if (turn === PI && !back) continue; const n = round(L / 0.8), g = at(x, z, yaw + turn); for (let i = 0; i < n; i++) { const [p, l] = g(((i + 0.5) / n - 0.5) * L, D / 2 + out * 0.3); S.block(p, y - 0.46, l, 0.3, 0.46, out * 0.9, yaw + turn, shade(tone, 0.9), { b: 0.07 }); } } void f;
}
// A tall niche on the face of a wall: a moulded arch on two shafts, darkness behind it, and a saint on a bracket, or the place where one stood
export function aedicule(q, e, { u = 0, y, v = 0, w = 1.9, spring = 3.2, who, tone = 0.72 } = {}) {
  const { S } = q, o = { y, u, w, spring, q: 0.86, orders: 2, t: 0.24, deep: 0.55, back: 0.12, v, tone, piece: 0.5 }, [a, b] = e.at(u, v + 0.16); arch(S, e, o); jambs(S, e, o); S.block(a, y + (spring + w * 0.6) / 2, b, w, spring + w * 0.6, 0.12, e.yaw, 0.13, { b: 0 });
  for (const [Y, h, l, d] of [[-0.24, 0.26, w + 1.3, 0.95], [-0.5, 0.26, w + 0.7, 0.7], [-0.8, 0.3, w * 0.6, 0.5]]) { const [p, z] = e.at(u, v - 0.16); S.block(p, y + Y + h / 2, z, l, h, d, e.yaw, 0.68, { b: 0.06 }); }
  const [p, l] = e.at(u, v - 0.2); if (who) saint(S, p, y + 0.02, l, e.yaw + PI, { k: (spring + w * 0.3) / 4.2, pose: who, fine: 0.7, tone: 0.78 }); else S.block(p, y + 0.3, l, w * 0.5, 0.6, 0.5, e.yaw, 0.6, { b: 0.12, roll: 0.08 });
}
// The skin of large smooth stones over a wall of small ones. What is left of it ends in steps. top: how high it goes, (u) => metres in the world
export function facing(q, e, { from = -e.L / 2, to = e.L / 2, y, top, v, hole, seed = 1, tone = GREY, d = 0.3 } = {}) { const jag = broken(-1.1, 0.9, seed, 1.9); wall(q.S, e, { from, to, y, v, top: (u) => top(u) + jag(u), hole, d, w: 1.9, h: 0.86, tone, rough: 0.5 }); }

/* ---------- the bell that fell ---------- */
// [how far up from its lip, radius]. It is as large as the one that hangs over the court was before that was made
const OUT = [[0, 5.7], [0.25, 5.86], [0.7, 5.8], [1.3, 5.4], [2.2, 4.92], [3.4, 4.34], [5, 3.84], [6.8, 3.48], [8.3, 3.26], [9.1, 3.06], [9.8, 2.56], [10.25, 1.8], [10.45, 1.0], [10.5, 0]], IN = OUT.map(([y, r], i) => [i ? y - 0.1 : 0, max(0, r - (i < 3 ? 0.5 : 0.36))]);
const along = (P, t) => { const k = min(P.length - 1.001, max(0, t) * (P.length - 1)), i = k | 0, f = k - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
const wide = (Y) => { for (let i = 1; i < OUT.length; i++) if (OUT[i][0] >= Y) { const [a, b] = [OUT[i - 1], OUT[i]]; return a[1] + ((b[1] - a[1]) * (Y - a[0])) / (b[0] - a[0]); } return 0; };
// its lip lost a great piece where it struck, and a crack goes on from there
const bite = (a) => { const d = Math.atan2(sin(a - 0.95), cos(a - 0.95)), k = max(0, 1 - abs(d) / 0.42); return 0.21 * sqrt(k) * (0.8 + 0.3 * abs(sin(a * 23)) + 0.2 * sin(a * 41)) + 0.34 * max(0, 1 - abs(d + 0.06 * sin(a * 60)) / 0.035); };
function shell(P, flip) {
  const n = 120, m = 40, pos = [], tone = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const a = (i / n) * TAU, t0 = bite(a), t = t0 + (1 - t0) * (j / m), [y, r] = along(P, t), dent = 1 - 0.035 * Math.exp(-(((t - 0.45) / 0.14) ** 2) - (((i / n) * TAU - 2.1) / 0.4) ** 2); pos.push(sin(a) * r * dent, y, cos(a) * r * dent); tone.push((j < 1 ? 1.5 : 1) * (0.86 + 0.2 * sin(a * 3 + t * 5) * sin(a * 7 - t * 3))); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(...(flip ? [a, a + 1, b, b, a + 1, b + 1] : [a, b, a + 1, b, b + 1, a + 1])); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('tone', new T.Float32BufferAttribute(tone, 1)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function rimOf() { const n = 120, pos = [], tone = [], I = []; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, t = bite(a); for (const P of [IN, OUT]) { const [y, r] = along(P, t); pos.push(sin(a) * r, y - 0.01, cos(a) * r); tone.push(1.5); } if (i < n) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('tone', new T.Float32BufferAttribute(tone, 1)); g.setIndex(I); g.computeVertexNormals(); return g; }
// (x, z): the middle of its mouth, y: what it lies on, away: the way its crown points, k: how large
export function fallenBell(q, x, z, y, away, k = 0.8) {
  const { M, S, X, c } = q, tilt = 0.28, r = 5.86 * k, F = M.child([x, y + r * cos(tilt) - 0.25, z], [H + tilt, away, 0]), gilt = [0.5, 0.29, 0.12], green = [0.2, 0.25, 0.2], s = (g) => g.scale(k, k, k);
  F.put(s(shell(OUT, true)), [0, 0, 0], [0.44, 0.235, 0.105]); if (S.fit) F.put(s(shell(IN, false)), [0, 0, 0], bronze); else S.add(s(shell(IN, false)), F.world([0, 0, 0]), { r: [H + tilt, away, 0], tone: [0.32, 0.11, 0.03], glow: true, jit: 0 }); // the fire shines on all of its inside F.put(s(rimOf()), [0, 0, 0], gilt);
  // mouldings, a band of letters, and four medallions
  for (const [Y, t, m] of [[1.62, 0.13, gilt], [2.0, 0.07, gilt], [6.6, 0.08, gilt], [7.0, 0.05, gilt], [8.0, 0.08, gilt], [8.35, 0.13, gilt], [4.0, 0.06, green]]) F.ring([0, Y * k, 0], (wide(Y) + 0.02) * k, t * k, m, [H, 0, 0], 72, 6);
  for (let i = 0; i < 44; i++) { if (i % 11 === 10) continue; const a = (i / 44) * TAU, G = F.child([0, 7.5 * k, 0], a); G.box([0, 0, (wide(7.5) + 0.03) * k], [0.24 * k * (0.6 + 0.4 * abs(sin(i * 5.3))), 0.56 * k, 0.12 * k], gilt, 0, 0.02); }
  for (let i = 0; i < 6; i++) { const G = F.child([0, 5.2 * k, 0], (i * TAU) / 6 + 0.35), R = wide(5.2) * k; G.ring([0, 0, R + 0.02], 0.95 * k, 0.1 * k, gilt, [-0.13, 0, 0], 30, 6); G.ring([0, 0, R + 0.04], 0.6 * k, 0.05 * k, gilt, [-0.13, 0, 0], 26, 5); for (let j = 0; j < 8; j++) { const a = (j / 8) * TAU; G.rod([sin(a) * 0.2 * k, cos(a) * 0.2 * k, R + 0.05], [sin(a) * 0.55 * k, cos(a) * 0.55 * k, R + 0.05], 0.05 * k, gilt, 5); } }
  // its crown: six loops, and the stump of the beam it hung from
  for (let i = 0; i < 3; i++) F.child([0, 10.1 * k, 0], (i * PI) / 3).put(new T.TorusGeometry(0.95 * k, 0.24 * k, 8, 18, PI).scale(1, 1.5, 1), [0, 0, 0], bronze); F.rod([0, 10.2 * k, 0], [0, 12.2 * k, 0], 0.34 * k, iron, 12); F.beam([-2.1 * k, 12 * k, 0], [1.5 * k, 12 * k, 0], 0.95 * k, 0.85 * k, oak, 0.06); for (const u of [-0.8, 0.8]) F.box([u * k, 12 * k, 0], [0.26 * k, 1.06 * k, 0.98 * k], iron, 0, 0.03);
  // the clapper has swung down on to the lip
  F.rod([0, 9.9 * k, 0], [0, 1.9 * k, 3.5 * k], 0.24 * k, iron, 10); F.put(new T.SphereGeometry(0.95 * k, 20, 14), [0, 1.5 * k, 3.75 * k], old); F.rod([0, 1.3 * k, 3.8 * k], [0, 0.1 * k, 4.2 * k], 0.36 * k, old, 12, 0.24 * k);
  if (S.fit) return;
  // on the bell: `a` is an angle round it, 0 on the ground and PI at the top
  const on = (a, Y, o = 0) => { const R = wide(Y) * k + o; return F.world([sin(a) * R, Y * k, cos(a) * R]); };
  // old wax lies over its back like a saddle and comes down both sides in tongues
  const long = (Y) => (0.5 + 0.34 * sin(Y * 1.7 + 1) + 0.22 * sin(Y * 4.1) + 0.14 * sin(Y * 8.3 + 2)) * (Y < 0.5 || Y > 7.4 ? 0.35 : 1); X.grid(60, 46, (v, u) => { const Y = 0.25 + v * 7.5, f = u * 2 - 1, d = f * (0.42 + long(Y * (f < 0 ? 1 : 1.13) + (f < 0 ? 0 : 3))), e = 1 - abs(f) ** 6; return [...on(PI + d, Y, -0.03 + (0.1 + 0.07 * abs(f) ** 3 + 0.03 * sin(Y * 6 + d * 9)) * e), 0.24 + 0.1 * (1 - abs(f))]; });
  for (let i = 0; i < 15; i++) { const g = i % 2 ? 1 : -1, Y = 0.6 + (i / 15) * 6.6, a0 = 0.5, a1 = a0 + X.R(0.5, 1.25), w = X.R(0.09, 0.17); X.strand(Array.from({ length: 9 }, (_, j) => on(PI + g * (a0 + ((a1 - a0) * j) / 8), Y + 0.05 * sin(j * 1.3 + i), 0.02)), (t) => w * (t > 0.97 ? 0.3 : t > 0.84 ? 1.35 : 1 - 0.35 * t), 0.24, 7); }
  for (const [Y, n, R] of [[1.0, 10, 0.8], [3.2, 7, 0.55], [5.4, 9, 0.7], [7.0, 5, 0.42]]) { const p = on(PI, Y, -0.04); cluster(q, ...p, { r: R, n, k: 1.5, light: 1.5, heap: 0.2 }); }
  for (const a of [PI - 0.35, PI + 0.3, PI + 0.72]) { const p = on(a, 0.12), d = [-sin(away), -cos(away)]; drip(q, p[0], p[1], p[2], d, 1.7, { drop: 2.3, near: true, out: 0.1, deep: 0.5, warm: 0.3 }); }
  // somebody keeps a fire in it
  const deep = F.world([0, 2.6 * k, 2.6 * k]), [fx, , fz] = deep, fy = y + 0.9; for (let i = 0; i < 9; i++) M.beam([fx + sin(i * 2.4) * 1.1, fy - 0.3, fz + cos(i * 2.4) * 1.1], [fx - sin(i * 2.4) * 0.35, fy + 0.5, fz - cos(i * 2.4) * 0.35], 0.24, 0.2, i % 3 ? oak : [1.5, 0.36, 0.06], 0.03); blaze(c, fx, fy + 0.5, fz, 1.15); blaze(c, fx + 0.9, fy + 0.3, fz + 0.3, 0.6);
  c.w.lamps.push([fx, fy + 2.2, fz, 5, y, 0xffa048, 17]); c.w.halos.push([fx, fy + 1.6, fz, 8, 0xff9038]); { const m = F.world([0, 5 * k, 0]); c.w.lamps.push([m[0], y + 5.4, m[2] + 5.4, 3.4, y, 0xffb468, 11]); }
  const front = [-sin(away), -cos(away)], side = [front[1], -front[0]]; for (const [u, v, n, R] of [[-2.8, 0.5, 9, 0.8], [2.4, 0.6, 11, 0.9], [-0.4, 1.0, 8, 0.7], [4.4, -0.6, 8, 0.7], [-4.7, -0.4, 7, 0.7]]) cluster(q, x + front[0] * v + side[0] * u, y, z + front[1] * v + side[1] * u, { r: R, n, k: 1.35, light: 1.2, lit: 0.8 });
}
// The place where it lies: a stump of the tower it hung in, paved, broken off all round, with the sheer-legs by which they tried to lift it
export function bellYard(q, x, z, y) {
  const { S, M, X } = q, W = 18.4, D = 13; masonry(q, x, y - 9.5, z, W, 9.1, D, 0, 0.42, { row: 0.95, long: 1.7 }); ledge(q, x, z, y - 1.3, W, D, 0, { out: 0.4, back: false }); quoins(q, x, z, y - 9.5, 8, W, D, 0, { corners: [[-1, 1], [1, 1]], size: 1.5, row: 0.95 }); S.part('adrift', () => boulder(S, [x, y - 12.4, z], [W * 0.56, 5.6, D * 0.6], 77, [0.36, 0.37, 0.41], { detail: 5 }));
  for (let j = 0; j < 10; j++) for (let i = 0; i < 13; i++) S.block(x + ((i + 0.5 + (j % 2) * 0.3) / 13.3 - 0.5) * W, y - 0.22 + S.R(-0.03, 0.03), z + ((j + 0.5) / 10 - 0.5) * D, W / 13.3 - 0.02, 0.46, D / 10 - 0.02, S.R(-0.012, 0.012), 0.5 * S.R(0.82, 1.14), { b: 0.045 });
  // what is left of the tower's walls at the back and the sides of it
  for (const [a, b, n, hi, seed] of [[[x - W / 2 + 0.5, z - D / 2 + 0.6], [x + W / 2 - 0.5, z - D / 2 + 0.6], { x: 0, y: -1 }, 3.4, 5], [[x - W / 2 + 0.6, z - D / 2], [x - W / 2 + 0.6, z + D / 2 - 3], { x: -1, y: 0 }, 2.2, 8], [[x + W / 2 - 0.6, z - D / 2], [x + W / 2 - 0.6, z + D / 2 - 4], { x: 1, y: 0 }, 3, 11]]) { const e = line(q.c, { x: a[0], y: a[1] }, { x: b[0], y: b[1] }, n, y), jag = broken(-0.9, 1.1, seed, 1.6); wall(S, e, { y: y - 0.02, top: (u) => y + hi * (0.35 + 0.65 * (abs(2 * u) / e.L) ** 1.5) + jag(u), d: 1, w: 1.25, h: 0.58, tone: 0.5 }); }
  for (let i = 0; i < 16; i++) { const a = S.R(TAU), k = S.R(0.5, 1.25), p = [x + sin(a) * (W / 2 - 1.9) * S.R(0.8, 1), z + cos(a) * (D / 2 - 1.3)]; if (p[1] > z + D / 2 - 2.4 && abs(p[0] - x) < 6) continue; S.block(p[0], y + k * 0.24, p[1], k * 1.3, k * 0.62, k * 0.85, S.R(TAU), 0.58 * S.R(0.85, 1.15), { b: 0.09, roll: S.R(-0.12, 0.12) }); }
  // three spars, lashed where they cross, a block, and the chain that was not strong enough
  const top = [x - 0.6, y + 17.2, z - 2.2], feet = [[x - W / 2 + 1.5, z + 2.2], [x + W / 2 - 1.5, z + 1.4], [x - 1.6, z - D / 2 + 1.3]]; feet.forEach(([a, b], i) => { const d = [top[0] - a, top[1] - y, top[2] - b], far = [0, 1, 2].map((j) => [a, y, b][j] + d[j] * 1.09); M.beam([a, y - 0.05, b], far, 0.62, 0.58, oak, 0.07); for (const t of [0.06, 0.34, 0.66]) { const P = (s) => [0, 1, 2].map((j) => [a, y, b][j] + d[j] * s); M.beam(P(t), P(t + 0.022), 0.74, 0.7, iron, 0.03); } S.block(a, y + 0.16, b, 1.5, 0.36, 1.5, i, 0.6, { b: 0.06 }); });
  for (let i = 0; i < 6; i++) M.ring([top[0], top[1] - 0.75 + i * 0.26, top[2]], 0.78 + 0.05 * sin(i * 2), 0.14, [0.34, 0.26, 0.17], [H + 0.16 * sin(i * 3), 0, 0], 22, 6);
  const b0 = [top[0], top[1] - 3.1, top[2]]; chain(q, b0, [top[0], top[1] - 0.6, top[2]], 0.42); M.box([b0[0], b0[1] - 0.5, b0[2]], [0.8, 1.3, 0.6], oak, 0.5, 0.08); M.ring([b0[0], b0[1] - 0.45, b0[2]], 0.46, 0.13, steel, [0, 0.5, 0], 22, 7); chain(q, [b0[0], b0[1] - 4.6, b0[2]], [b0[0], b0[1] - 1.1, b0[2]], 0.5); M.ring([b0[0], b0[1] - 5, b0[2]], 0.44, 0.13, brass, [0, 0.9, 0], 18, 6); void X; void taper; void hypot;
}
