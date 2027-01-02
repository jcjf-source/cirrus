// What only the archive behind the veil has: the flight that climbs to its first gallery inside a bay, the ladder that runs on a rail along the
// shelves, and the crown over the great lantern. Each keeps to the foot of something that was solid before.
import { T, TAU } from '../../gfx.js';
import { arch, jambs } from '../gothic.js';
import { cluster, fall, glow, taper } from '../vigil/candles.js';
import { SIDES, line, masonry } from '../vigil/masonry.js';
import { brass, bronze, gold, iron, oak, old, pine } from '../vigil/props.js';
import { uplight } from '../trodden.js';
import { at as over } from './blocks.js';
import { lamp } from './library.js';

const { sin, cos, PI, max, min, round, hypot, atan2 } = Math, H = PI / 2;

// A flight of stone against the back of a bay, w wide and h high, that goes up to a door in its wall. p: the middle of the bay, a: its angle on
// the plan, y: its floor. It keeps to the 1.65 m that the shelves had
export function flight(q, p, a, y, w, h, { way = 1 } = {}) {
  const { S, c, M } = q, yaw = -a, n = [sin(yaw), cos(yaw)], at = (u, v) => over(p, a, u * way, v), B = (u, v, Y, W, hh, D, tone, o) => { const [x, z] = at(u, v); S.block(x, y + Y + hh / 2, z, W, hh, D, yaw, tone, { b: 0.03, ...o }); };
  const N = 16, up = 0.345, run = (w - 3) / N, u0 = -w / 2 + 0.5, u1 = u0 + N * run, top = N * up, D = 1.16, v0 = 0.2;
  const wallAt = (v) => { const A = over(p, a, -w / 2, v), C = over(p, a, w / 2, v); return line(c, { x: A[0], y: A[1] }, { x: C[0], y: C[1] }, { x: n[0], y: n[1] }, y); };
  masonry(q, ...((m) => [m[0], y, m[1]])(at(0, -0.62)), w + 0.9, h, 0.46, yaw, 0.34, { row: 0.72, long: 1.5 });
  // its body in courses, each as long as the flight is at that height
  for (let r = 0; r * 2 < N; r++) { const from = u0 + r * 2 * run + run, m = (from + w / 2) / 2; if (w / 2 - from < 0.3) break; const [x, z] = at(m, v0); masonry(q, x, y + r * 2 * up - 0.02, z, w / 2 - from, 2 * up + 0.02, D - 0.1, yaw, 0.68 + 0.05 * (r % 2), { row: 0.69, long: 1.2 }); }
  for (let i = 0; i < N; i++) { const u = u0 + (i + 0.5) * run; B(u, v0, i * up, run, up - 0.07, D - 0.06, 0.5); B(u - 0.03, v0 + 0.02, (i + 1) * up - 0.085, run + 0.07, 0.085, D + 0.06, S.R(1, 1.16)); }
  B((u1 + w / 2) / 2, v0 + 0.02, top - 0.1, w / 2 - u1, 0.14, D + 0.1, 1.05);
  // the balustrade on its open side: a post on every third step and a rail that climbs with them
  const f = v0 + D / 2 - 0.1; for (let i = 0; i <= N; i += 2) { const u = u0 + (i + 0.5) * run, Y = min(N, i + 1) * up; if (i % 4 === 0) { B(u, f, Y, 0.3, 1.12, 0.3, 0.6); B(u, f, Y + 1.12, 0.4, 0.12, 0.4, 0.78); } else { B(u, f, Y, 0.13, 0.86, 0.13, 0.62); } if (i < N) B(u + run, f, Y + up, 0.13, 0.86, 0.13, 0.62); }
  { const [x, z] = at((u0 + u1) / 2, f), l = hypot(N * run, top); S.block(x, y + top / 2 + up + 0.94, z, l, 0.15, 0.24, yaw, 0.98, { roll: way * atan2(top, N * run), b: 0.03 }); B((u1 + w / 2) / 2, f, top + 0.86, w / 2 - u1, 0.15, 0.24, 0.98); for (const t of [0.3, 0.7]) B(u1 + (w / 2 - u1) * t, f, top, 0.13, 0.88, 0.13, 0.62); }
  // the door it leads to, with a light behind it, and a store under it with another
  const e = wallAt(-0.36), side = (u) => { const m = at(u, 0), o = e.at(0); return (m[0] - o[0]) * e.t[0] + (m[1] - o[1]) * e.t[1]; }, dark = (u, Y, W, hh, tone) => B(u, -0.4, Y, W, hh, 0.06, tone, { b: 0 });
  const d = { y: y + top, u: side(u1 + 0.72), w: 1.3, spring: 1.9, q: 0.8, orders: 2, t: 0.22, deep: 0.5, back: 0.1, tone: 0.66, piece: 0.5, hood: false }; dark(u1 + 0.72, top, 1.34, 2.5, [0.62, 0.3, 0.09]); dark(u1 + 0.72, top + 2.5, 0.7, 0.45, [0.62, 0.3, 0.09]); arch(S, e, d); jambs(S, e, d);
  const g = wallAt(v0 + D / 2 - 0.06), m = { y, u: ((o) => { const b = at(u1 - 0.5, 0), r = g.at(0); return (b[0] - r[0]) * o.t[0] + (b[1] - r[1]) * o.t[1]; })(g), w: 1.5, spring: 1.8, q: 0.8, orders: 2, t: 0.22, deep: 0.3, back: 0.06, tone: 0.66, piece: 0.5, hood: false };
  for (const [Y, hh, W] of [[0, 1.8, 1.5], [1.8, 0.6, 1.24], [2.4, 0.42, 0.7]]) B(u1 - 0.5, v0 + D / 2 - 0.05, Y, W, hh, 0.05, [0.3, 0.13, 0.045], { b: 0 }); arch(S, g, m); jambs(S, g, m); { const [x, z] = at(u1 - 0.5, v0 + D / 2 + 0.16); lamp(M.child([x, y, z], yaw), [0, 0.01, 0], 0.85, 0.3); c.w.wicks.push([x, y + 0.42, z, 0.16]); c.w.halos.push([x, y + 0.4, z, 1.5, 0xffa848]); }
  { const [a, b] = at(-0.6, 1.7); glow(q, a, y + 3.2, b, 1.7, 8); } const [dx, dz] = at(u1 + 0.5, 0.3); glow(q, dx, y + top + 1.5, dz, 1.6, 7, 2.2); uplight(c.w, ...((b) => [b[0], y, b[1]])(at(0.4, v0 + D / 2 + 0.14)), w * 1.2, h * 0.95, yaw, { power: 4 });
  for (const [i, k] of [[1, 0.7], [5, 0.85], [6, 0.6], [11, 0.8], [14, 0.6]]) { const [x, z] = at(u0 + (i + 0.5) * run, v0 - 0.34); cluster(q, x, y + (i + 1) * up, z, { r: 0.17, n: 4, k: 0.62 * k, light: i === 5 ? 1 : 0, heap: 0.1 }); }
  for (const [u, l] of [[u0 + 6 * run, 0.9], [u1 + 0.6, 1.4]]) { const [x, z] = at(u, v0 + D / 2 + 0.02); fall(q, x, y + (u < u1 ? 7 * up : top) + 0.02, z, n, 1.3, { drop: l, out: 0.05, deep: 0.25 }); }
}

// A ladder on wheels: it hangs by two hooks from a rail of brass along the whole bay, h up, and somebody left it half way
export function railed(q, p, a, y, w, depth, h, u) {
  const F = q.M.child([p[0], y, p[1]], -a), z = depth / 2 + 0.14, z0 = depth / 2 + 0.44; F.rod([-w / 2 + 0.2, h, z], [w / 2 - 0.2, h, z], 0.045, brass, 8); for (let i = 0, n = max(3, round(w / 2)); i <= n; i++) { const t = -w / 2 + 0.3 + ((w - 0.6) * i) / n; F.beam([t, h, z - 0.2], [t, h, z], 0.07, 0.09, bronze, 0.01); F.ring([t, h, z], 0.07, 0.02, bronze, [0, H, 0], 10, 4); }
  for (const s of SIDES) { F.beam([u + s * 0.3, 0.12, z0], [u + s * 0.27, h + 0.5, z + 0.04], 0.085, 0.12, pine, 0.014); F.ring([u + s * 0.3, h + 0.02, z + 0.02], 0.12, 0.028, brass, [0, H, 0], 14, 5); F.rod([u + s * 0.3 - 0.04, 0.12, z0], [u + s * 0.3 + 0.04, 0.12, z0], 0.12, iron, 12); }
  for (let i = 1, n = round(h / 0.36); i <= n; i++) { const t = i / (n + 1), Z = z0 + (z + 0.04 - z0) * t; F.beam([u - 0.28, (h + 0.5) * t, Z], [u + 0.28, (h + 0.5) * t, Z], 0.06, 0.06, i % 5 ? pine : oak, 0.01); } F.ring([u + 0.42, 1.7, z + 0.34], 0.09, 0.02, brass, [0, 0, 0], 12, 4);
}

// The steps of the great lantern: eight-sided, each with a worn pale nose over a dark riser. Returns how high they go
export function steps(q, x, z, y, L) {
  let Y = y; for (const [r, h, tone] of L) { const side = 2 * r * sin(PI / 8), ap = r * cos(PI / 8); q.S.add(new T.CylinderGeometry(r - 0.07, r - 0.05, h, 8).rotateY(PI / 8), [x, Y + h / 2, z], { tone: tone * 0.62 }); q.S.part('steps', () => { for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; for (const s of SIDES) { const u = (s * side) / 4, v = ap - 0.24; q.S.block(x + sin(a) * v + cos(a) * u, Y + h - 0.055, z + cos(a) * v - sin(a) * u, side / 2 - 0.014, 0.11, 0.5, a, tone * q.S.R(0.92, 1.1), { b: 0.03 }); } } }); Y += h; } return Y - y;
}

// A crown over the great lantern: a gable on each of its sides, and eight ribs that leave the corners, meet high over the dome and carry a spire.
// (x, y, z) and s are those of the lantern
export function crowned(q, x, z, y, s, { spire = true } = {}) {
  const { M, c } = q, N = 8, F = M.child([x, y, z], PI / N), P = (i, r, Y) => { const a = (i / N) * TAU; return [sin(a) * r * s, Y * s, cos(a) * r * s]; }, on = (t) => [0.34 + 1.54 * cos(t * H) ** 0.9, 3.95 + 3.0 * sin(t * H)];
  const L = (Y, prof, m, n = 8) => F.lathe([0, Y * s, 0], prof.map((v) => v.map((t) => t * s)), m, n, n === 8 ? PI / 8 : 0);
  for (let i = 0; i < N; i++) {
    // a pinnacle on the corner, and the rib that springs from it with leaves along its back
    F.lathe(P(i, 1.88, 3.5), [[0.16, 0], [0.18, 0.06], [0.11, 0.12], [0.11, 0.5], [0.17, 0.56], [0.15, 0.64], [0.05, 1.0], [0.08, 1.06], [0, 1.22]].map((v) => v.map((t) => t * s)), gold, 8);
    let was = P(i, ...on(0)); for (let j = 1; j <= 10; j++) { const b = P(i, ...on(j / 10)); F.beam(was, b, 0.13 * s, 0.15 * s, brass, 0.02 * s); was = b; if (j < 10) { const [r, Y] = on(j / 10), t = (j / 10) * H; F.lathe(P(i, r + 0.1 * cos(t), Y + 0.1 * sin(t)), [[0.03, 0], [0.085, 0.05], [0.03, 0.1], [0, 0.17]].map((v) => v.map((k) => k * s)), gold, 6); } }
    const a = ((i + 0.5) / N) * TAU, G = F.child([sin(a) * 1.84 * s, 0, cos(a) * 1.84 * s], a), W = 0.6, y0 = 3.5, y1 = 4.62; // the gable over an open side
    for (const v of SIDES) { G.beam([v * W * s, y0 * s, 0], [0, y1 * s, 0], 0.11 * s, 0.13 * s, gold, 0.015 * s); for (const t of [0.25, 0.5, 0.75]) G.box([v * W * (1 - t) * s + v * 0.06 * s, (y0 + (y1 - y0) * t + 0.07) * s, 0], [0.1 * s, 0.1 * s, 0.09 * s], brass, [0, 0, PI / 4], 0.01); }
    G.ring([0, 3.92 * s, 0], 0.2 * s, 0.035 * s, brass, 0, 18, 5); for (let j = 0; j < 4; j++) G.ring([sin(j * H) * 0.09 * s, (3.92 + cos(j * H) * 0.09) * s, 0], 0.075 * s, 0.02 * s, old, 0, 10, 4); G.lathe([0, (y1 - 0.04) * s, 0], [[0.05, 0], [0.11, 0.09], [0.04, 0.17], [0.07, 0.24], [0, 0.38]].map((v) => v.map((t) => t * s)), gold, 7);
  }
  // a gallery where the ribs meet, a small open lantern on it, and the spire
  L(6.78, [[0.2, 0], [0.42, 0.06], [0.5, 0.16], [0.62, 0.2], [0.62, 0.3], [0.5, 0.34], [0, 0.34]], brass); if (spire) for (let i = 0; i < N; i++) { F.rod(P(i, 0.42, 7.1), P(i, 0.4, 7.9), 0.045 * s, gold, 6); F.lathe(P(i, 0.58, 7.08), [[0.05, 0], [0.06, 0.05], [0.03, 0.12], [0.05, 0.2], [0, 0.34]].map((v) => v.map((t) => t * s)), gold, 6); }
  if (!spire) { L(7.1, [[0.5, 0], [0.4, 0.12], [0.24, 0.24], [0.16, 0.4], [0, 0.44]], bronze, 12); F.ring([0, 7.66 * s, 0], 0.2 * s, 0.065 * s, brass, 0, 18, 7); return; } // where a chain takes hold of it
  L(7.86, [[0.4, 0], [0.54, 0.05], [0.54, 0.14], [0.4, 0.2], [0.27, 0.5], [0.17, 0.95], [0.1, 1.4], [0.06, 1.7], [0, 1.72]], bronze); for (let i = 0; i < N; i++) F.beam(P(i, 0.42, 8.06), P(i, 0.07, 9.5), 0.05 * s, 0.05 * s, gold, 0.006); L(9.46, [[0.06, 0], [0.17, 0.08], [0.17, 0.14], [0.05, 0.22], [0.13, 0.36], [0.03, 0.5], [0, 0.85]], gold, 10);
  taper(q, x, y + 7.1 * s, z, 0.16, 0.62 * s, { halo: true, size: 1.3, floor: null }); c.w.halos.push([x, y + 7.5 * s, z, 3.4, 0xffa648]);
}
