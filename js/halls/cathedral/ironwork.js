// What hangs, burns and drips in the inner cathedral: lanterns on chains and brackets, the pipes the wax comes down, fires under the floor,
// and the wax itself where it has climbed the piers. Sizes are those of the props sheets.
import { T, TAU } from '../../gfx.js';
import { blaze } from '../waxworks/molten.js';
import { cluster, drip, glow, mound, puddle, taper } from '../vigil/candles.js';
import { SIDES, masonry } from '../vigil/masonry.js';
import { brass, bronze, iron, linen, old, steel } from '../vigil/props.js';
import { arch, within } from '../gothic.js';
import { chain } from '../processional/engines.js';

const { sin, cos, PI, abs, atan2, max, min, round, sqrt } = Math, H = PI / 2;
const rust = [0.2, 0.1, 0.055], ember = [1.7, 0.42, 0.06];

/* ---------- lanterns ---------- */
// a lantern with six sides of glass. p: its middle in the world. k 1: 1.3 m high
export function glass(q, p, k = 1, { metal = brass, halo = 1 } = {}) {
  const { M, S, c } = q, F = M.child(p, 0.3), on = (i, r, Y) => { const a = (i / 6) * TAU; return [sin(a) * r * k, Y * k, cos(a) * r * k]; };
  F.lathe([0, -0.62 * k, 0], [[0, -0.14], [0.05, -0.1], [0.02, -0.04], [0.1, 0], [0.24, 0.1], [0.27, 0.15], [0, 0.15]].map((v) => v.map((t) => t * k)), metal, 6); F.lathe([0, 0.36 * k, 0], [[0.32, -0.04], [0.32, 0], [0.24, 0.06], [0.2, 0.2], [0.07, 0.28], [0.05, 0.34], [0, 0.36]].map((v) => v.map((t) => t * k)), metal, 6);
  for (let i = 0; i < 6; i++) { F.rod(on(i, 0.25, -0.5), on(i, 0.29, 0.36), 0.022 * k, metal, 5); F.rod(on(i, 0.25, -0.2), on(i + 1, 0.25, -0.2), 0.012 * k, metal, 4); } F.ring([0, 0.76 * k, 0], 0.07 * k, 0.018 * k, iron, [0, 0, 0], 12, 5);
  S.add(new T.CylinderGeometry(0.25 * k, 0.21 * k, 0.8 * k, 6, 1, true).rotateY(PI / 6), [p[0], p[1] - 0.08 * k, p[2]], { tone: [1.32, 0.66, 0.2], glow: true, jit: 0 }); c.w.wicks.push([p[0], p[1] - 0.1 * k, p[2], 0.42 * k]); if (halo) c.w.halos.push([...p, 2.6 * k * halo, 0xffb04e]);
}
// one on a chain that hangs from `top`
export function pendant(q, x, z, top, y, k = 1.2, { light = 1.6 } = {}) { chain(q, [x, y + 0.8 * k, z], [x, top, z], 0.1 + 0.03 * k); glass(q, [x, y, z], k); if (light) glow(q, x, y, z, light, 8.5); }
// one on a scrolled bracket. p: the wall behind it, n: out of the wall
export function bracketLamp(q, x, y, z, n, k = 1, { light = 1.2 } = {}) {
  const F = q.M.child([x, y, z], atan2(n[0], n[1])), r = 0.95 * k; F.box([0, 0, 0.03], [0.14 * k, 0.9 * k, 0.06], iron, 0, 0.02); F.beam([0, 0.3 * k, 0], [0, 0.34 * k, r], 0.06 * k, 0.05 * k, iron, 0.01); let was = [0, -0.36 * k, 0.03]; for (let i = 1; i <= 9; i++) { const a = (i / 9) * 1.5, b = [0, (-0.36 + 0.66 * sin(a)) * k, 0.03 + r * 0.8 * (1 - cos(a))]; F.beam(was, b, 0.045 * k, 0.04 * k, iron, 0.008); was = b; } F.ring([0, 0.1 * k, 0.24 * k], 0.13 * k, 0.018 * k, iron, [0, H, 0], 16, 5);
  const o = F.world([0, -0.72 * k, r]); chain(q, [o[0], o[1] + 0.6 * k, o[2]], F.world([0, 0.32 * k, r]), 0.085); glass(q, o, 0.8 * k); if (light) glow(q, o[0], o[1], o[2], light, 6.5);
}
// a bowl of fire on three chains
export function firebowl(q, x, z, top, y, r = 0.8) {
  const F = q.M.child([x, y, z], 0.2); F.lathe([0, -0.5 * r, 0], [[0, -0.1], [0.08, 0], [0.4, 0.06], [0.8, 0.26], [1, 0.5], [1.05, 0.54], [0.98, 0.56], [0.7, 0.36], [0, 0.26]].map((v) => v.map((t) => t * r)), bronze, 24); F.ring([0, 0, 0], r, 0.04 * r, brass, [H, 0, 0], 28, 5); const knot = [x, y + 2.4 * r, z];
  for (let i = 0; i < 3; i++) chain(q, F.world([sin((i / 3) * TAU) * r, 0, cos((i / 3) * TAU) * r]), knot, 0.08); chain(q, knot, [x, top, z], 0.13); blaze(q.c, x, y + 0.28 * r, z, 0.42 * r);
}
// Ignace's halo: a pierced band 6.6 m wide with a lantern below each of its twelve posts, on six chains
export function halo(q, x, z, y, top, r = 3.05) {
  const F = q.M.child([x, y, z], 0.13), n = 12, hub = y + 5.2;
  for (const [Y, d, w] of [[0.34, 0.07, 0.16], [-0.34, 0.07, 0.16]]) for (let i = 0; i < 48; i++) { const a = ((i + 0.5) / 48) * TAU; F.child([sin(a) * r, Y, cos(a) * r], a).box([0, 0, 0], [(TAU * r) / 48 + 0.02, w, d + 0.06], brass, 0, 0.015); }
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, G = F.child([sin(a) * r, 0, cos(a) * r], a); G.box([0, 0.04, 0.02], [0.2, 0.98, 0.17], brass, 0, 0.03); G.lathe([0, 0.52, 0.02], [[0.09, 0], [0.12, 0.05], [0.04, 0.12], [0.1, 0.24], [0.03, 0.36], [0, 0.46]], brass, 8); const o = G.world([0, -1.42, 0.06]); chain(q, [o[0], o[1] + 0.72, o[2]], G.world([0, -0.44, 0.06]), 0.09); glass(q, o, 0.95, { halo: 0.8 });
    for (let j = 0; j < 3; j++) { const b = a + ((j + 0.7) / 3.4) * (TAU / n), W = F.child([sin(b) * r, 0, cos(b) * r], b); W.ring([0, 0, 0], 0.2, 0.028, bronze, 0, 16, 5); W.ring([0.02, 0.05, 0], 0.09, 0.022, brass, 0, 12, 5); }
    if (i % 2 === 0) chain(q, F.world([sin(a) * r, 0.5, cos(a) * r]), [x, hub, z], 0.15);
  }
  F.ring([0, 5.2, 0], 0.3, 0.06, iron, [H, 0, 0], 18, 6); F.lathe([0, 5.05, 0], [[0, 0], [0.12, 0.04], [0.08, 0.2], [0.14, 0.3], [0, 0.4]], iron, 10); chain(q, [x, hub + 0.2, z], [x, top, z], 0.3);
  q.c.w.halos.push([x, y + 0.6, z, 13, 0x9a6a30]);
}

/* ---------- fire and wax ---------- */
const smooth = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, OLD = 2; // a heat of OLD and more: thick wax that has long set (wax.js)
// bars over a pit of embers in the floor
export function firegrate(q, x, z, y, yaw, w = 2.2, d = 1.3) {
  const { M, S, c } = q, F = M.child([x, y, z], yaw); S.add(new T.PlaneGeometry(w - 0.1, d - 0.1).rotateX(-H), [x, y + 0.014, z], { r: [0, yaw, 0], tone: ember, glow: true, jit: 0.2 }); for (const s of SIDES) { F.box([(s * w) / 2, 0.05, 0], [0.16, 0.1, d + 0.16], iron, 0, 0.02); F.box([0, 0.05, (s * d) / 2], [w, 0.1, 0.16], iron, 0, 0.02); } const n = round(w / 0.2); for (let i = 1; i < n; i++) F.box([(i / n - 0.5) * w, 0.05, 0], [0.07, 0.06, d], steel, 0, 0.01);
  c.w.halos.push([x, y + 0.3, z, w * 1.25, 0xd8561c]); c.w.lamps.push([x, y + 0.7, z, 1.9, y, 0xff7a2a, 4.6]);
}
// The furnace of spent ash: a round door of bars, 2.2 m across, in an arch of stone. n: which way it looks
export function furnaceMouth(q, x, z, y, n, { w = 3.6, d = 3.6, h = 4.4 } = {}) {
  const { S, M, c } = q, yaw = atan2(n[0], n[1]), e = c.edge([x + (n[0] * d) / 2 - (n[1] * w) / 2, z + (n[1] * d) / 2 + (n[0] * w) / 2], [x + (n[0] * d) / 2 + (n[1] * w) / 2, z + (n[1] * d) / 2 - (n[0] * w) / 2], [-n[0], -n[1]], { y }), r = 1.1, my = 1.72;
  masonry(q, x - n[0] * 0.5, y, z - n[1] * 0.5, w, h, d - 1, yaw, 0.34, { row: 0.6, long: 1.2 }); const F = M.child([x + (n[0] * d) / 2, y, z + (n[1] * d) / 2], yaw), bricks = 9;
  for (let j = 0; j < bricks; j++) { const Y = ((j + 0.5) / bricks) * h, half = abs(Y - my) < r + 0.12 ? Math.sqrt(max(0, (r + 0.12) ** 2 - (Y - my) ** 2)) : 0; for (const s of SIDES) { const l = w / 2 - half; for (const f of l > 1 ? [0.25, 0.75] : [0.5]) { const [a, , b] = F.world([s * (half + l * f), 0, -0.42]); S.block(a, y + Y, b, l * (l > 1 ? 0.5 : 1) - 0.014, h / bricks - 0.014, 0.84, yaw, 0.44 * S.R(0.85, 1.15), { b: 0.04 }); } } }
  arch(S, e, { u: 0, y: y, w: 2.86, spring: 2.05, q: 0.52, orders: 1, t: 0.5, deep: 0.5, v: -0.2, tone: 0.62, piece: 0.62, hood: false }); for (const s of SIDES) { const at = (Y, W, H0, D, t) => { const [a, , b] = F.world([s * 1.68, 0, 0.22]); S.block(a, y + Y, b, W, H0, D, yaw, t, { b: 0.05 }); }; at(0.3, 0.72, 0.6, 0.62, 0.52); at(1.2, 0.5, 1.2, 0.46, 0.6); at(1.92, 0.7, 0.26, 0.6, 0.7); }
  for (const [a, t] of [[r + 0.06, 0.12], [r - 0.12, 0.05]]) F.ring([0, my, 0.06], a, t, rust, 0, 40, 8); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; F.rod([cos(a) * (r + 0.06), my + sin(a) * (r + 0.06), 0.14], [cos(a) * (r + 0.06), my + sin(a) * (r + 0.06), 0.21], 0.045, steel, 7); } for (let i = -3; i <= 3; i++) { const u = i * 0.3, l = Math.sqrt(r * r - u * u); F.rod([u, my - l, 0.05], [u, my + l, 0.05], 0.035, iron, 6); if (abs(i) < 3) F.rod([-Math.sqrt(r * r - u * u * 1.7), my + u * 1.3, 0.09], [Math.sqrt(r * r - u * u * 1.7), my + u * 1.3, 0.09], 0.035, iron, 6); } for (const v of [-0.4, 0.4]) F.rod([-r - 0.16, my + v - 0.14, 0.12], [-r - 0.16, my + v + 0.14, 0.12], 0.08, iron, 8);
  const [a, , b] = F.world([0, 0, -0.62]); S.add(new T.CircleGeometry(r, 24), [a, y + my, b], { r: [0, yaw, 0], tone: [0.5, 0.11, 0.02], glow: true, jit: 0 }); for (let i = 0; i < 14; i++) { const u = (S.R() - 0.5) * 1.6, [p, , o] = F.world([u, 0, -0.35 + S.R(-0.15, 0.15)]); S.block(p, y + my - 0.92 + 0.3 * u * u + S.R(0.16), o, 0.34, 0.2, 0.26, S.R(3), i % 3 ? 0.12 : [1.5, 0.34, 0.05], { glow: i % 3 === 0, roll: S.R(-0.4, 0.4) }); }
  const [p, , o] = F.world([0, 0, -0.32]); blaze(c, p, y + my - 0.5, o, 0.5); const [u, , v] = F.world([0, 0, 1.9]); c.w.lamps.push([u, y + 1.5, v, 5, y, 0xff7a30, 11]); c.w.halos.push([u, y + 1.8, v, 5, 0xa04a18]); mound(q, u - n[0] * 1.2, y, v - n[1] * 1.2, 2.2, 1.3, 0.12, { yaw, heat: 0.03 }); void within; void min;
}
// an iron pipe that brings wax down a pier. n: out of the pier
export function pipe(q, x, z, y, n, top, { r = 0.3, end = 2.3 } = {}) {
  const F = q.M.child([x, y, z], atan2(n[0], n[1])), o = r * 1.25; F.rod([0, end + 0.8, o], [0, top, o], r, rust, 14); for (let Y = end + 1.2; Y < top; Y += 2.2) { F.lathe([0, Y, o], [[r, 0], [r * 1.22, 0.02], [r * 1.22, 0.16], [r, 0.18]], iron, 14); F.box([0, Y + 0.09, o * 0.3], [r * 2.7, 0.1, 0.12], iron, 0, 0.02); }
  let was = [0, end + 0.8, o]; for (let i = 1; i <= 4; i++) { const a = (i / 4) * 1.15, b = [0, end + 0.8 - sin(a) * 0.75, o + (1 - cos(a)) * 0.9]; F.rod(was, b, r * (1 + i * 0.02), rust, 14); was = b; } const t = [0, was[1] - 0.1, was[2] + 0.12]; F.rod(was, t, r * 1.18, iron, 14);
  const m = F.world(t); q.c.w.wicks.push([m[0], m[1], m[2], 0.3]); q.X.strand([0, 0.25, 0.5, 0.75, 1].map((f) => [m[0], m[1] - f * (m[1] - y), m[2]]), (f) => 0.09 * (1 - f * 0.3), 0.2, 6); mound(q, m[0], y, m[2], 1.5, 1.3, 0.26, { heat: 0.2 }); puddle(q, m[0], y, m[2], 1.3); glow(q, m[0], y + 1.6, m[2], 0.8, 4.5);
}
// Wax that ran out over the flags in round lobes that have grown together: dull where it is cold, with a thicker rim, and no higher than a finger, so
// nobody has to walk round it
export function sprawl(q, x, y, z, r) {
  const { X, c } = q, R = X.R, on = (a, d) => c.lay.shapeOf(x + cos(a) * d, z + sin(a) * d), arms = Array.from({ length: 7 }, (_, i) => [((i + R(0.1, 0.9)) / 7) * TAU, R(0.1, 0.42), R(0.26, 0.5)]), s = R(TAU); if (!on(0, 0)) return;
  const edge = (a) => { let e = 0.34 + 0.05 * sin(a * 2 + s) + 0.02 * sin(a * 5 + s * 2); for (const [b, l, w] of arms) { const d = Math.atan2(sin(a - b), cos(a - b)) / w; e += l * Math.exp(-d * d); } return e * r; }, M = 64, far = Array.from({ length: M }, (_, i) => { const a = (i / M) * TAU; let e = edge(a); while (e > 0.15 && !on(a, e + 0.15)) e *= 0.8; return e; });
  for (let n = 0; n < 5; n++) for (let i = 0; i < M; i++) far[i] = Math.min(far[i], (far[(i + 1) % M] + far[(i + M - 1) % M]) / 2 + 0.02 * r); // where it was held back at an edge it is round too
  X.grid(4, M, (_, u, i, j) => { const a = u * TAU, e = far[j % M], t = [0, 0.6, 0.88, 0.97, 1][i], h = [0.022, 0.024, 0.046, 0.032, -0.01][i]; return [x + cos(a) * e * t, y + 0.012 + h, z + sin(a) * e * t, OLD + 0.4 + (i === 2 ? 0.2 : 0) - (i > 3 ? 0.2 : 0) + 0.06 * sin(a * 5 + s)]; });
}
// Wax that has run down a pier for years: thick runs that cling to its shafts, each swollen where it stopped for a while, heaped over the steps of
// its base and spread in round lobes on the floor. (x, z) lies `back` before the middle of the pier; y0: the floor, y1: the ledge it came over.
// No two are alike: some are all runs, some a stepped heap, some a low bank with the stubs of great candles
export function waxed(q, x, z, y0, y1, n, w, { fall = 4, burn = true, high = 2.3, back = 1.05, light = 1.6, room = 9, proud = 0 } = {}) {
  const { X, c } = q, R = X.R, yaw = atan2(n[0], n[1]), seed = R(6), C = [x - n[0] * back, z - n[1] * back], r = 0.5 + 0.25 * w, kind = Math.floor(R(3)), way = (a) => [sin(yaw + a), cos(yaw + a)];
  // the stone under it: the shafts, and below them the two square steps of the base with their corners worn
  const stone = (a, y) => { const k = (abs(cos(a)) ** 12 + abs(sin(a)) ** 12) ** (-1 / 12), s = smooth(0.5, 0.64, y / r), t = smooth(0.26, 0.4, y / r); return (r * 1.3 * k * (1 - t) + r * 1.16 * k * t) * (1 - s) + r * s; };
  // each run: where it lies, how high it began, how wide and how thick it is, how far its foot went
  const N = [5, 4, 4][kind], lean = R(-0.3, 0.3), runs = Array.from({ length: N }, (_, i) => { const main = i === 1 || (N > 4 && i === 3), f = [1.75, 1.4, 1.05][kind]; return { a: ((i + 0.5) / N - 0.5) * 2.5 + lean + R(-0.16, 0.16), h: high * f * (main ? R(0.95, 1.25) : R(0.42, 0.8)), b: R(0.17, 0.26) * (main ? 1.4 : 1), t: R(0.19, 0.26) * (main ? 1.35 : 1), s: R(6), l: R(0.8, 1.5), out: R(0.35, 0.75) * (main ? 1.5 : 1) }; });
  // it swelled towards its foot, and set in steps: each hangs a little over the next
  const thick = (a, y) => {
    let m = 0; for (const o of runs) {
      if (y > o.h) continue; const d = (a - o.a - 0.07 * sin(y * 1.7 + o.s)) / (o.b * (1 + 1.1 * Math.exp(-y / 0.55))); if (d * d > 9) continue;
      const g = ((y + 0.3 * sin(y * 1.3 + o.s * 2) + 0.14 * sin(a * 5 + o.s) + o.s + 1) / o.l) % 1, step = 0.84 + 0.3 * (1 - g) ** 2 * smooth(0, 0.16, g); m += (o.t * smooth(0, 0.5, o.h - y) * (0.62 + 0.38 * (1 - y / o.h)) * step * (1 + 0.07 * sin(y * 7 + o.s)) * Math.exp(-d * d)) ** 2; }
    const heap = [0.14, 0.3, 0.24][kind] * Math.exp(-((y / (kind === 1 ? 0.75 : 0.5)) ** 2)) * Math.exp(-((a / 1.25) ** 4)) * (0.8 + 0.2 * sin(a * 6 + seed)), T = sqrt(m) + heap; return T - 0.05 + proud * smooth(0.02, 0.12, T); }; // proud: how far other stone stands out before the shafts
  const lobe = (a) => { let e = 0.12; for (const o of runs) e = max(e, o.out * Math.exp(-(((a - o.a) / 0.3) ** 2))) + 0.22 * o.out * Math.exp(-(((a - o.a) / 0.5) ** 2)); return e * (1 - smooth(1.45, 1.85, abs(a))) * [1, 1.15, 1.3][kind]; };
  const M = 62, A = 1.95, low = 0.2, top = max(...runs.map((o) => o.h)), far = Array.from({ length: M + 1 }, (_, j) => { const a = (j / M - 0.5) * 2 * A, [u, v] = way(a), s = stone(a, low) + thick(a, low); let e = min(lobe(a), max(0.03, room - s)); while (e > 0.04 && !c.lay.shapeOf(C[0] + u * (s + e + 0.12), C[1] + v * (s + e + 0.12))) e *= 0.8; return e; });
  for (let k = 0; k < 2; k++) for (let j = 1; j < M; j++) far[j] = (far[j - 1] + far[j] * 2 + far[j + 1]) / 4;
  const up = max(12, round(top / 0.14)), out = [0.12, 0.3, 0.55, 0.8, 0.94, 1], tall = [0.15, 0.115, 0.088, 0.082, 0.05, -0.02];
  X.grid(up + out.length, M, (_, v, i, j) => {
    const a = (v - 0.5) * 2 * A, [s, t] = way(a), y = i <= up ? low + (top - low) * (1 - i / up) ** 1.25 : 0, T = thick(a, max(low, y)), e = i <= up ? 0 : out[i - up - 1] * far[j], d = stone(a, max(low, y)) + T + e, Y = i <= up ? y : tall[i - up - 1] * (0.82 + 0.18 * sin(a * 7 + e * 5 + seed));
    return [C[0] + s * d, y0 + Y, C[1] + t * d, OLD + max(0.02, min(0.98, i <= up ? 0.16 + 3.1 * max(0, T - proud) + 0.1 * smooth(0.3, 1.4, y) : 0.6 - 0.16 * (i - up === 6) + 0.1 * sin(a * 9 + e * 6)))];
  });
  // what hangs from the lips of its steps
  for (const o of runs) if (o.h > 1.4) for (let k = 0; k < 2; k++) { const a = o.a + R(-0.8, 0.8) * o.b, y = R(0.35, 0.8) * o.h, [s, t] = way(a), d = stone(a, y) + max(0.03, thick(a, y)) * 0.9, l = R(0.16, 0.42); X.strand([0, 0.4, 0.8, 0.95, 1].map((f) => [C[0] + s * d, y0 + y - f * l, C[1] + t * d]), (f) => 0.05 * (1 - 0.5 * f) * (f > 0.97 ? 0.3 : 1), OLD + 0.75, 6); }
  // a flow of its own further out, older and thinner
  if (room > 3) sprawl(q, ...((a, d) => [C[0] + way(a)[0] * d, y0, C[1] + way(a)[1] * d])(R(-0.7, 0.7), r * 1.5 + 0.8), w * R(0.55, 0.8));
  // candles that stand in it: stubs in the heap on the step, more on the lobes before it
  if (burn) {
    const big = [0.8, 1, 1.5][kind]; let lit = 0; for (const [i, o] of runs.entries()) for (let k = 0; k < [2, 3, 3][kind]; k++) {
      const a = o.a + (k - 1) * 0.17 + R(-0.06, 0.06), on = k % 2 === 0, y = on ? 0.06 : r * 0.62, [s, t] = way(a), d = on ? stone(a, low) + max(0, thick(a, low)) + 0.1 + lobe(a) * R(0.15, 0.7) * (room > 3 ? 1 : 0.5) : stone(a, y + 0.1) + 0.11, p = [C[0] + s * d, C[1] + t * d]; if (abs(a) > 1.35 || !c.lay.shapeOf(...p)) continue;
      taper(q, p[0], y0 + y, p[1], R(0.06, 0.11) * big, R(0.22, 0.75) * (kind === 2 ? 1.1 : 1), { lit: R() < 0.85, halo: !(i % 2) && k === 0, floor: on ? y0 : null }); lit++; }
    if (lit) { const [s, t] = way(lean); glow(q, C[0] + s * (r + 0.9), y0 + 0.75, C[1] + t * (r + 0.9), light, 5.2, 1.9); }
  }
  if (!y1) return;
  // the fall: it came over the ledge in a few thick tongues, round all the way, that hang from one root
  const t = [n[1], -n[0]], at = (d, u = 0) => [x + n[0] * d + t[0] * u, z + n[1] * d + t[1] * u], m = 3 + round(w * 0.8);
  for (let i = 0; i < m; i++) { const u = ((i + R(0.2, 0.8)) / m - 0.5) * w * 1.25, l = fall * (0.2 + 0.8 * R() ** 1.5) * (1 - 0.5 * ((2 * u) / (w * 1.5)) ** 2), g = R(0.1, 0.17) * (0.7 + 0.3 * l / fall), s = R(6), K = 11; X.strand(Array.from({ length: K + 1 }, (_, k) => { const f = k / K, [a, b] = at(0.42 - 0.2 * f + 0.02 * sin(f * 9 + s), u + 0.05 * sin(f * 4 + s)); return [a, y1 + 0.05 - l * f, b]; }), (f) => g * (0.28 + 0.95 * (1 - f) ** 0.75 + 0.14 * sin(f * 17 + s) * (1 - f) + (f > 0.86 && f < 0.99 ? 0.12 : 0)) * (f > 0.99 ? 0.2 : 1), (f) => OLD + 0.55 + 0.3 * sin(f * 17 + s), 8); }
  const [p, o] = at(0.42); drip(q, p, y1 + 0.02, o, n, w * 1.7, { drop: fall * 0.42, warm: 0.16, near: true, out: 0.12, deep: 0.5, crest: true });
}

/* ---------- cloth and brass ---------- */
// a sheet of linen on a pole. The foot of the cloth is torn. yaw 0: it faces +z
export function sheetOf(q, x, z, y, yaw, w, h, { colour = linen, sag = 0.16, torn = 0.2, folds = 5, k = 1 } = {}) {
  const n = max(16, round(w * 9)), m = 14, g = new T.PlaneGeometry(1, 1, n, m), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = 0.5 - p.getY(i), a = u * PI * folds * 0.5, s = 0.4 + v * 0.6; p.setXYZ(i, u * (w / 2) * (1 - 0.03 * v), -v * h - sag * (1 - u * u) * (1 - v) + v ** 6 * torn * (sin(u * 9 + x) * 0.5 + sin(u * 23 + z) * 0.5), (sin(a) * 0.09 + sin(a * 2.3 + 1) * 0.04) * s * k); } g.computeVertexNormals();
  const back = g.clone(), I = back.index.array; for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; back.computeVertexNormals(); const F = q.M.child([x, y + h, z], yaw); F.put(g, [0, 0, 0.008], colour); F.put(back, [0, 0, -0.008], colour);
}
export function hanging(q, x, z, y, yaw, w, h) { const F = q.M.child([x, y, z], yaw); for (const s of SIDES) { F.box([s * (w / 2 + 0.14), 0.05, 0], [0.5, 0.1, 0.9], iron, 0, 0.02); F.rod([s * (w / 2 + 0.14), 0, 0], [s * (w / 2 + 0.14), h + 0.42, 0], 0.05, bronze, 8); F.lathe([s * (w / 2 + 0.14), h + 0.4, 0], [[0.05, 0], [0.11, 0.08], [0, 0.26]], brass, 8); } F.rod([-w / 2 - 0.3, h + 0.2, 0], [w / 2 + 0.3, h + 0.2, 0], 0.045, bronze, 8); for (let i = 0; i <= 8; i++) F.ring([(i / 8 - 0.5) * w * 0.98, h + 0.13, 0], 0.08, 0.014, brass, [0, H, 0], 12, 5); sheetOf(q, x, z, y + 0.14, yaw, w, h - 0.06); }
export function prism(q, x, z, y, h = 0.9) { const F = q.M.child([x, y, z], x + z); F.lathe([0, 0, 0], [[0, 0], [0.2, 0.05], [0.09, 0.1], [0.05, 0.3], [0, 0.3]], bronze, 8); F.lathe([0, 0.28, 0], [[0, 0], [0.17 * h, h * 0.22], [0.17 * h, h * 0.78], [0, h]], brass, 6); q.c.w.halos.push([x, y + 0.28 + h / 2, z, 0.8, 0x8a6020]); }
void taper; void old;
