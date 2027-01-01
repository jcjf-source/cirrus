// Pieces of a cathedral that several rooms of a level share: flying buttresses and the spires they lean on, stalls, saints in their niches,
// braziers on three legs, racks full of tapers. Stone comes from S (js/halls/stone.js), wax from X (wax.js), and bronze, timber and rope from
// B (craft.js). A place round a room is given in degrees from north, clockwise, like on a compass.
import { spill } from './spill.js';
import { T, TAU, cyl } from '../gfx.js';
import { arch, bars, broken, jambs, pier, rib, rise, wall, within } from './gothic.js';
import { boulder, cut, turned } from './stone.js';
import { sheet, strand } from './taper.js';
import { glass } from './craft.js';
import { links } from './wax.js';
import { cluster } from './tithe-court.js';
import { wisp } from './air.js';
import { saint } from './saint.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round, sqrt, floor } = Math;
const H = PI / 2, SIDES = [-1, 1], IRON = 0.17;
const times = (t, k) => (typeof t === 'number' ? t * k : t.map((v) => v * k));

export const compass = (p, deg, r) => [p.x + sin((deg * PI) / 180) * r, p.z - cos((deg * PI) / 180) * r];
// a straight piece from one bearing to another, that looks at the middle of the room
export function chord(c, p, d0, d1, r, more) { const m = ((d0 + d1) / 2 / 180) * PI; return c.edge(compass(p, d0, r), compass(p, d1, r), [-sin(m), cos(m)], { y: p.y, room: p, ...more }); }
// the floor of a round room goes on under what stands round it
export function apronOf(c, S, p, d0, d1, r0, r1, { down = 6, tone = 0.46, look } = {}) {
  const n = max(1, round(abs(d1 - d0) / 8)); for (let i = 0; i < n; i++) { const a = d0 + ((d1 - d0) * i) / n, b = d0 + ((d1 - d0) * (i + 1)) / n; c.deck([compass(p, a, r0), compass(p, b, r0), compass(p, b, r1), compass(p, a, r1)].map(([x, z]) => [x, p.y - 0.004, z]), look ?? c.look[p.id] ?? 'warm'); const e = chord(c, p, a, b, r1); S.along(e, -0.3, p.y - 0.32, 0.3, 0.8, { L: e.L + 0.15, tone: tone * 1.2, piece: 2.1 }); S.under(e, { L: e.L + 0.1, y: p.y - 0.3, v: 0, down, tone, h: 0.86, w: 1.6 }); }
}

// Candles that have gone out. smoke: a thread of it still rises
export function dead(c, X, x, z, y, { n = 4, size = 1, smoke = 0, ...more } = {}) { cluster(c, X, x, z, y, { n, size, burn: false, ...more }); if (smoke) wisp(c, x + 0.4, y + 2.6 * smoke, z, 3.2 * smoke, 5.4 * smoke, 0.34, X.R(-0.15, 0.15)); }

/* ---------- outside ---------- */
// Half an arch that leans on a wall, with a straight back over it: from its pier at a, up to the wall at b. Not whole: only its foot is left
export function flyer(S, a, b, { w = 1.1, d = 0.9, tone = 0.5, whole = true, back = 2.3 } = {}) {
  const L = hypot(b[0] - a[0], b[2] - a[2]), yaw = atan2(-(b[2] - a[2]), b[0] - a[0]), up = b[1] - a[1], on = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + up * sin(t * H) ** 0.85, a[2] + (b[2] - a[2]) * t], ridge = (t) => a[1] + back + (up + d * 0.2) * t, n = max(8, round(L / 0.95)), end = whole ? n : round(n * 0.38);
  S.part('flyer', (of) => {
    if (S.fit) { S.fit.feet.push({ what: 'flyer', of, p: on(0), snapped: false, reach: 0.5 }); if (whole) S.fit.feet.push({ what: 'flyer', of, p: on(1), snapped: false, reach: 0.5 }); }
    for (let i = 0; i < end; i++) { const p = on(i / n), q = on((i + 1) / n), l = hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); S.block((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, l + 0.06, d, w, yaw, times(tone, S.R(0.9, 1.1)), { roll: atan2(q[1] - p[1], L / n), b: 0.06 });
      const t = (i + 0.5) / n, m = on(t), y0 = m[1] + d * 0.3, y1 = ridge(t); if (y1 - y0 > 0.12 && (whole || i < end - 1)) S.block(m[0], (y0 + y1) / 2, m[2], L / n + 0.01, y1 - y0, w * 0.72, yaw, times(tone, S.R(0.8, 0.98)), { b: 0.03 });
      if (whole || i < end - 1) { const s = hypot(L, up) / n; S.block(m[0], y1 + 0.14, m[2], s + 0.05, 0.34, w * 1.25, yaw, times(tone, S.R(1.05, 1.25)), { roll: atan2(up + d * 0.2, L), b: 0.06 }); } }
  });
}
// What it leans on: a square pier in steps, a gable on each of its sides, and a spire with leaves up its corners
export function spire(S, x, z, { y0, top, w = 2.4, yaw = 0, tone = 0.5, tall = w * 2.6, snapped = false } = {}) {
  const at = (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v]; S.part('pier', () => {
    let y = y0, i = 0; while (y < top - 0.05) { const h = min(top - y, 0.72 * S.R(0.9, 1.1)), f = (y - y0) / (top - y0), W = w * (f < 0.3 ? 1.28 : f < 0.62 ? 1.12 : 1); for (const s of SIDES) { const [p, q] = i % 2 ? at(0, (s * W) / 4) : at((s * W) / 4, 0); S.block(p, y + h / 2, q, i % 2 ? W : W / 2 - 0.012, h - 0.012, i % 2 ? W / 2 - 0.012 : W, yaw, times(tone, S.R(0.86, 1.12)), { b: 0.05, jit: 0.12 }); } y += h; i++; }
    for (const f of [0.3, 0.62]) S.block(x, y0 + (top - y0) * f, z, w * 1.42 - f * 0.3, 0.3, w * 1.42 - f * 0.3, yaw, times(tone, 1.2), { b: 0.09 });
    if (snapped) { for (let k = 0; k < 6; k++) { const [p, q] = at(S.R(-0.3, 0.3) * w, S.R(-0.3, 0.3) * w); S.block(p, top + 0.2, q, w * 0.45, S.R(0.4, 1.1), w * 0.4, yaw + S.R(-0.2, 0.2), tone, { roll: S.R(-0.1, 0.1), b: 0.07 }); } return; }
    for (const [h, k] of [[0.12, 1.18], [0.34, 1.3], [0.56, 1.12]]) S.block(x, top + h, z, w * k, 0.24, w * k, yaw, times(tone, 1.15), { b: 0.06 });
    for (let q = 0; q < 4; q++) { const a = yaw + q * H; for (const s of SIDES) S.block(x + sin(a) * w * 0.53 + cos(a) * s * w * 0.235, top + 0.62 + w * 0.32, z + cos(a) * w * 0.53 - sin(a) * s * w * 0.235, w * 0.72, 0.24, 0.42, a, times(tone, 1.2), { roll: -s * 0.95, b: 0.04 }); S.block(x + sin(a) * w * 0.42, top + 0.62 + w * 0.2, z + cos(a) * w * 0.42, w * 0.5, w * 0.42, w * 0.2, a, times(tone, 0.8)); S.block(x + sin(a) * w * 0.53, top + 0.74 + w * 0.56, z + cos(a) * w * 0.53, 0.2, 0.5, 0.2, a + PI / 4, times(tone, 1.2)); }
    S.add(new T.CylinderGeometry(0.05, w * 0.6, tall, 4, 1).rotateY(PI / 4), [x, top + 0.6 + tall / 2, z], { r: [0, yaw, 0], tone, jit: 0.04 }); for (let k = 1; k < 7; k++) for (let q = 0; q < 4; q++) { const f = k / 7, a = yaw + PI / 4 + q * H, r = w * 0.6 * (1 - f) + 0.1; S.block(x + sin(a) * r, top + 0.6 + tall * f, z + cos(a) * r, 0.2 * (1.3 - f * 0.6), 0.24, 0.26 * (1.3 - f * 0.6), a, times(tone, 1.2), { pitch: -0.5, b: 0.05 }); }
    S.add(turned([[0, 0], [0.12, 0.06], [0.08, 0.2], [0.3, 0.34], [0.12, 0.5], [0.06, 0.62], [0.16, 0.74], [0, 0.95]], 8), [x, top + 0.5 + tall, z], { tone: times(tone, 1.2) });
  }); S.solid(x, z, w * 0.6, w * 0.6, yaw, { y: y0, h: top - y0 });
}
// A cathedral far out in the clouds, on a rock of its own
export function minster(S, x, y, z, k, seed, tone = [0.3, 0.33, 0.4]) { S.part('adrift', () => {
  boulder(S, [x, y - 13 * k, z], [17 * k, 15 * k, 12 * k], seed, times(tone, 0.8), { detail: 8 }); boulder(S, [x + 11 * k, y - 11 * k, z + 3 * k], [9 * k, 13 * k, 8 * k], seed + 1, times(tone, 0.8), { detail: 7 }); const box = (a, b, d, w, h, l, t = 1) => S.block(x + a * k, y + (b + h / 2) * k, z + d * k, w * k, h * k, l * k, 0, times(tone, t), { b: 0.06 * k }), needle = (a, b, d, r, h) => S.add(new T.CylinderGeometry(0.04 * k, r * k, h * k, 4, 1).rotateY(PI / 4), [x + a * k, y + (b + h / 2) * k, z + d * k], { tone: times(tone, 0.95) });
  box(0, -4, 0, 18, 11, 6); S.add(new T.CylinderGeometry(0.01, 4.4 * k, 4.4 * k, 4, 1).rotateY(PI / 4).scale(2.9, 1, 0.98), [x, y + 9.2 * k, z], { tone: times(tone, 0.8) }); box(-1, 5, 0, 4.6, 9, 4.6); needle(-1, 14, 0, 3.6, 11); for (const s of SIDES) for (const q of SIDES) needle(-1 + s * 2, 13, q * 2, 0.8, 4);
  for (const [a, h] of [[-10, 13], [10, 9]]) { box(a, -4, 0, 3.4, h + 4, 3.6); needle(a, h, 0, 2.6, 7); for (const s of SIDES) needle(a + s * 1.4, h - 1, 1.6, 0.6, 3.4); }
  for (let i = 0; i < 6; i++) { const a = -7.6 + i * 3; if (abs(a + 1) < 1.6) continue; box(a, -5, 5.6, 0.8, 9, 1.4, 1.1); needle(a, 4, 5.6, 0.7, 3); S.block(x + a * k, y + 4.6 * k, z + 4.2 * k, 0.5 * k, 0.5 * k, 3.6 * k, 0, tone, { pitch: 0.7 }); }
}); }

/* ---------- inside ---------- */
// One bay of a vault between four piers, seen from below: thin stone over ribs that cross. B: its corners, one after the other
export function vaultBay(S, B, Y, peak, { K = 0.96, tone = 0.72, w = 0.5, ribs = true, outer = [true, true, true, true], gone = () => false, coursed = false } = {}) {
  const norm = (q) => (t) => { const u = abs(t - 0.5); return sqrt(max(0, q * q - (u + q - 0.5) ** 2)) / sqrt(q * q - (q - 0.5) ** 2); }, f = norm(0.88), g = norm(0.8), n = coursed ? 26 : 14, m = 8, pos = [], P3 = ([x, z]) => [x, Y, z];
  const P = (a, b) => [(B[0][0] * (1 - a) + B[1][0] * a) * (1 - b) + (B[3][0] * (1 - a) + B[2][0] * a) * b, Y + max(f(a), g(b) * K) * peak, (B[0][1] * (1 - a) + B[1][1] * a) * (1 - b) + (B[3][1] * (1 - a) + B[2][1] * a) * b];
  for (let j = 0; j < n; j++) for (let q = 0; q < m; q++) { if (gone((j + 0.5) / n, (q + 0.5) / m)) continue; const [A, Q, C, D] = [P(j / n, q / m), P((j + 1) / n, q / m), P((j + 1) / n, (q + 1) / m), P(j / n, (q + 1) / m)]; pos.push(...A, ...C, ...Q, ...A, ...D, ...C); }
  // seen from near by, the web shows the courses it was laid in
  if (coursed) for (let i = 0, was = -1, run = []; i <= pos.length; i += 18) { const j = i < pos.length ? floor(i / 18 / m) : -2; if (j !== was && run.length) { web(S, run, tone * (0.62 + 0.8 * S.R())); run = []; } was = j; run.push(...pos.slice(i, i + 18)); }
  else web(S, pos, tone); if (!ribs) return; const o = { q: 0.88, n: 20, tone: tone * 1.2 }; rib(S, P3(B[0]), P3(B[2]), { ...o, peak: Y + peak - 0.06, w: w * 0.7, d: 0.44 }); rib(S, P3(B[3]), P3(B[1]), { ...o, peak: Y + peak - 0.06, w: w * 0.7, d: 0.44 });
  for (const [i, a, b, h, q] of [[0, 0, 1, 1, 0.88], [1, 1, 2, K, 0.8], [2, 3, 2, 1, 0.88], [3, 0, 3, K, 0.8]]) if (outer[i]) rib(S, P3(B[a]), P3(B[b]), { ...o, q, peak: Y + peak * h - 0.08, w, d: 0.6 });
}
// a thin shell: triangles, turned so that it is seen from below
export function web(S, pos, tone) { if (!pos.length) return; const G = new T.BufferGeometry(), set = () => { G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.computeVertexNormals(); }; set(); const N = G.attributes.normal; let down = 0; for (let j = 1; j < N.array.length; j += 3) down += N.array[j]; if (down > 0) { for (let t = 0; t < pos.length; t += 9) for (let q = 0; q < 3; q++) [pos[t + q], pos[t + 3 + q]] = [pos[t + 3 + q], pos[t + q]]; set(); } S.part('web', () => S.add(G, [0, 0, 0], { tone, jit: 0 })); }

// A bench of the choir: a seat, and behind it a high back of blind arches, with a shelf on it for candles. e: where its back stands
export function stall(c, S, X, e, { y = e.y, v = 0, from = -e.L / 2, to = e.L / 2, tone = 0.58, burn = false, high = 2.0, both = false } = {}) {
  const W = to - from, u0 = (from + to) / 2, f = { ...e, miter: undefined, L: W, at: (u, q = 0) => e.at(u + u0, q + v) }, n = max(1, round(W / 1.0)), w = W / n;
  S.along(f, 0, y, 0.24, 1.0, { tone: tone * 0.9, piece: 1.6 }); S.along(f, 0, y + 0.24, high - 0.44, 0.44, { tone: tone * 0.86, piece: 1.2 }); S.along(f, 0, y + high - 0.2, 0.2, 0.86, { tone: tone * 1.15, piece: 1.7, b: 0.05 }); S.along(f, 0, y + high - 0.32, 0.12, 0.66, { tone, piece: 1.7 });
  S.part('stall', () => { for (const s of both ? SIDES : [-1]) { S.along(f, s * 0.66, y + 0.5, 0.18, 0.74, { tone: tone * 1.1, piece: 1.9, b: 0.05 }); S.along(f, s * 0.52, y, 0.5, 0.34, { tone: tone * 0.7, piece: 1.5 }); for (let i = 0; i <= n; i++) { const [x, z] = f.at(-W / 2 + i * w, s * 0.29); S.block(x, y + 0.68 + (high - 1.1) / 2, z, 0.14, high - 1.1, 0.18, e.yaw, tone * 1.15, { b: 0.03 }); }
    for (let i = 0; i < n; i++) { const m = -W / 2 + (i + 0.5) * w, q = w - 0.2, h = high - 0.46 - rise(q, 0.8), P = []; for (let k = -6; k <= 6; k++) { const a = k / 6; P.push([m + (a * q) / 2, h + rise(q, 0.8) * (1 - abs(a) ** 1.7)]); } bars(S, f, P, { y, w: 0.1, d: 0.16, v: s * 0.27, tone: tone * 1.15 }); } } });
  const [x, z] = f.at(0, both ? 0 : -0.35); S.solid(x, z, W / 2, both ? 1.05 : 0.72, e.yaw, { y, h: high });
  for (let u = -W / 2 + X.R(0.3, 0.8); u < W / 2 - 0.2; u += X.R(0.5, 1.5)) { const k = 1 + X.R(3); for (let i = 0; i < k; i++) { const [p, q] = f.at(u + X.R(-0.2, 0.2), X.R(-0.2, 0.2)), r = X.R(0.06, 0.12); X.candle(p, y + high, q, r, r * X.R(2.2, 5), { burn, flow: X.R() < 0.5 }); } if (X.R() < 0.6) { const [p, q] = f.at(u, -0.42); X.run(p, y + high + 0.005, q, [-e.n[0], -e.n[1]], X.R(0.5, 1.1), Array.from({ length: 5 }, (_, i) => [(i - 2) * 0.18, X.R(0.15, 0.7), X.R(0.03, 0.06)]), { h: burn ? 0.16 : 0.07, deep: 0.3, out: 0.05, skin: 0.04, wide: 0.08, join: 0.62, cap: 0.5 }); } }
  for (let u = -W / 2 + X.R(0.5, 1.6); u < W / 2 - 0.4; u += X.R(1.6, 3.4)) { const [p, q] = f.at(u, -0.7); dead(c, X, p, q, y + 0.68, { n: 2, size: 0.8, wide: 0.24, pool: 0.4 }); }
}

// A niche in a wall that is `deep` thick: hole() for the wall, then the niche itself with whoever stands in it. dish: he holds one out
export const nicheHole = (u0, o) => { const f = within(o.w, o.spring, o.q ?? 0.5, 0.3); return (u, y) => f(u - u0, y); };
export function niche(c, S, X, B, e, { u = 0, y = e.y, v = 0, w = 2.5, spring = 5.6, q = 0.5, who = 'pray', k = 1.2, plinth = 1.35, burn = true, tone = 0.56, turn = 0 } = {}) {
  arch(S, e, { u, y, w, spring, q, orders: 2, t: 0.3, back: 0.2, deep: 1.5, v, tone: tone * 1.12 }); jambs(S, e, { u, y, w, spring, orders: 2, t: 0.3, back: 0.2, deep: 1.5, v, tone: tone * 1.08 }); const [bx, bz] = e.at(u, v + 1.0), top = spring + rise(w, q) + 0.5; for (let h = 0; h < top; h += 0.72) S.block(bx, y + h + 0.36, bz, w + 1.1, 0.71, 0.62, e.yaw, tone * S.R(0.68, 0.86), { b: 0.03 });
  const [x, z] = e.at(u, v - 0.55), wide = min(w * 0.82, 1.9); S.part('plinth', () => { for (const [h, t, a] of [[0, 0.3, 1.2], [0.3, plinth - 0.52, 1], [plinth - 0.22, 0.22, 1.14]]) S.block(x, y + h + t / 2, z, wide * a, t, 1.5 * a, e.yaw, tone * (a > 1.1 ? 1.1 : 0.95), { b: 0.05 }); }); S.solid(x, z, wide * 0.6, 0.9, e.yaw, { y, h: 3 });
  if (who) { const [m, n] = e.at(u, v - 0.35); saint(S, m, y + plinth - 0.01, n, e.yaw + turn, { k, pose: who, tone: tone * 1.9 }); } if (burn === null) return;
  for (let i = 0; i < 6; i++) { const [p, l] = e.at(u + X.R(-0.42, 0.42) * wide, v - 1.08 + X.R(-0.16, 0.1)), r = X.R(0.07, 0.12); X.candle(p, y + plinth, l, r, r * X.R(2.4, 6), { burn, on: 'wax' }); } const [p, l] = e.at(u, v - 1.38); X.run(p, y + plinth + 0.01, l, [-e.n[0], -e.n[1]], wide * 0.9, Array.from({ length: 7 }, (_, i) => [((i - 3) / 7) * wide * 0.85, X.R() < 0.4 ? X.R(0.6, 1.1) : X.R(0.2, 0.5), X.R(0.04, 0.075)]), { h: burn ? 0.17 : 0.07, deep: 0.5, out: 0.08, skin: 0.06, wide: 0.1, join: 0.62, cap: 0.9 });
}

/* ---------- bronze and iron ---------- */
// A brazier on three legs: a beaten bowl with rings on it, a hoop that holds the legs together, coals. 2.2 m wide and 1.6 m high
export function brazier(c, B, x, z, y, { k = 1, lit = true, yaw = 0 } = {}) {
  const R = B.R, put = (g, tone = 0.8, r = [0, yaw, 0], what = 'brazier') => B.add('bronze', g.scale(k, k, k), [x, y, z], { r, tone, what }); B.part(() => {
    put(turned([[0, 1.02], [0.34, 1.03], [0.66, 1.12], [0.9, 1.29], [1.02, 1.49], [1.04, 1.56], [1.1, 1.58], [1.1, 1.64], [1.02, 1.66], [0.94, 1.58], [0.8, 1.36], [0.5, 1.2], [0, 1.16]], 48), 0.75); for (const h of [1.5, 1.3]) put(new T.TorusGeometry(h > 1.4 ? 1.045 : 0.93, 0.024, 6, 48).rotateX(H).translate(0, h, 0), 1); put(new T.TorusGeometry(0.62, 0.04, 8, 40).rotateX(H).translate(0, 0.56, 0), 0.6);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU, P = [[1.0, 1.5], [1.0, 1.34], [0.86, 1.1], [0.7, 0.82], [0.64, 0.56], [0.68, 0.32], [0.82, 0.1], [0.98, 0.03]].map(([r, h]) => [sin(a) * r, h, cos(a) * r]); put(strand(P, (v) => 0.062 + 0.02 * sin(v * PI) + (v > 0.93 ? 0.03 : 0), 0, 8), 0.65); put(new T.SphereGeometry(0.1, 10, 8).scale(1, 0.55, 1.3).translate(sin(a) * 1.0, 0.045, cos(a) * 1.0), 0.7); }
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.5; put(new T.SphereGeometry(0.085, 10, 8).translate(sin(a) * 1.06, 1.44, cos(a) * 1.06), 1); put(new T.TorusGeometry(0.13, 0.022, 6, 20).rotateY(a).translate(sin(a) * 1.12, 1.31, cos(a) * 1.12), 0.9); }
    for (let i = 0; i < 34; i++) { const a = R(TAU), d = 0.78 * sqrt(R()), r = R(0.09, 0.17); put(new T.IcosahedronGeometry(r, 0).translate(sin(a) * d, 1.46 + 0.1 * (1 - d) + R(-0.04, 0.05), cos(a) * d), 0.1); }
  }); c.solid(x, z, 0.85 * k, 0.85 * k, 0, { y, h: 1.6 }); if (!lit) return;
  for (const [a, b, h, f] of [[0, 0, 0, 1.15], [0.34, 0.12, -0.04, 0.85], [-0.34, 0.14, -0.04, 0.85], [0.06, -0.36, -0.03, 0.8], [0.12, 0.4, -0.06, 0.7]]) (c.w.flames ??= []).push([x + a * k, y + (1.56 + h) * k, z + b * k, f * k]); const b = c.base; c.base = 0; c.lamp(x, y + 2.7 * k, z, 1.35, 0xffb060, 10); c.halo(x, y + 2.0 * k, z, 2.4 * k, 0xffb860); c.halo(x, y + 1.9 * k, z, 1.3 * k, 0xffe2ac); c.base = b; c.mark('soot', x, z, 5, { y }); spill(c.w, x, y, z, 9 * k, { power: 1.1 });
}
// A bowl of oil on three chains, from an iron arm on a wall. e and u: where on the wall, y: how high the arm is
export function oilLamp(c, S, B, e, { u = 0, v = 0, y, out = 1.5, drop = 2.2, lit = true, k = 1 }) {
  const [x, z] = e.at(u, v - out), [x0, z0] = e.at(u, v + 0.1), d = [e.n[0], e.n[1]]; B.part(() => { const arm = (P, r) => B.add('bronze', strand(P, r, 0, 7), [0, 0, 0], { tone: IRON }); arm([[x0, y, z0], [x, y, z]], () => 0.045 * k); arm(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [x0 - d[0] * out * 0.8 * t, y - 0.95 * k * (1 - sin(t * H)), z0 - d[1] * out * 0.8 * t]; }), () => 0.034 * k); const [p, q] = e.at(u, v - 0.02); B.beam(p, y - 0.4 * k, q, 0.2, 1.3 * k, 0.08, e.yaw, { kind: 'bronze', tone: IRON }); B.add('bronze', new T.TorusGeometry(0.09, 0.025, 6, 14), [x, y - 0.1, z], { tone: IRON }); });
  B.part(() => { B.add('bronze', turned([[0, -0.34], [0.05, -0.3], [0.09, -0.22], [0.04, -0.18], [0.16, -0.12], [0.36, 0], [0.45, 0.16], [0.47, 0.2], [0.42, 0.21], [0.32, 0.08], [0, 0.03]].map(([r, h]) => [r * k, h * k]), 30), [x, y - drop, z], { tone: 0.8 }); }); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.4; links(S, [x + sin(a) * 0.43 * k, y - drop + 0.2 * k, z + cos(a) * 0.43 * k], [x, y - 0.08, z], 0, 0.1 * k, [0.3, 0.24, 0.17]); }
  if (!lit) return; for (const [a, b, h] of [[0, 0, 0.12], [0.13, 0.06, 0.08], [-0.12, 0.08, 0.08]]) (c.w.wicks ??= []).push([x + a * k, y - drop + h * k + 0.04, z + b * k, 0.34 * k]); c.w.halos.push([x, y - drop + 0.3, z, 1.7 * k, 0xffb765]); c.w.lamps.push([x, y - drop + 0.5, z, 0.7, c.lay.ground(x, z), 0xffb060, 7]);
}

/* ---------- timber and rope ---------- */
// coils of rope, one on the other
export function coil(B, x, y, z, { r = 0.42, n = 3, k = 0.075, tone = 1, yaw = 0 } = {}) { B.part(() => { for (let i = 0; i < n; i++) { const g = new T.TorusGeometry(r * (1 - 0.05 * ((i * 7) % 3)), k, 8, 30).rotateX(H); B.add('rope', g, [x + B.R(-0.02, 0.02), y + k + i * k * 1.7, z + B.R(-0.02, 0.02)], { r: [0, yaw + i, 0], tone, size: 6, uv: true }); if (r > 0.3) B.add('rope', new T.TorusGeometry(r * 0.76, k, 8, 26).rotateX(H), [x, y + k + i * k * 1.7, z], { r: [0, i * 2, 0], tone, size: 6, uv: true }); } }); }
// A rack of oak with four boards: tapers that nobody has lit on two of them, and below them rolls of dipped candles and coils of wick
export function rack(c, B, x, z, y, yaw, { w = 3.2, h = 2.8, d = 0.95, full = 0.9 } = {}) {
  const R = B.R, at = (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v], bar = (u, q, v, a, b, l, tone = 1) => { const [p, m] = at(u, v); B.beam(p, y + q, m, a, b, l, yaw, { tone: tone * R(0.85, 1.12) }); }, L = [0.22, 0.95, 1.68, 2.42].map((q) => (q * h) / 2.8);
  B.part(() => { for (const s of SIDES) { for (const q of SIDES) bar(s * (w / 2 - 0.08), h / 2 + 0.06, q * (d / 2 - 0.07), 0.15, h + 0.12, 0.14); bar(s * (w / 2 - 0.08), h * 0.5, 0, 0.09, 0.12, d - 0.2); } for (const q of L) { for (let i = 0; i < 3; i++) bar(0, q, (i - 1) * (d / 3), w - 0.12, 0.055, d / 3 - 0.012); bar(0, q - 0.09, d / 2 - 0.05, w - 0.2, 0.13, 0.05, 0.9); } bar(0, h * 0.52, -d / 2 + 0.03, hypot(w - 0.3, h - 0.5), 0.1, 0.04, 0.8); });
  const stick = (u, v, q, r, l) => { const [p, m] = at(u, v); B.add('wax', turned([[r * 1.04, 0], [r, l * 0.06], [r * 0.96, l * 0.94], [r * 0.7, l], [r * 0.16, l * 1.01], [r * 0.14, l * 1.01 + r], [0, l * 1.01 + r]], 8), [p, y + q, m], { heat: 0.03, size: 1, tone: R(0.82, 1) }); };
  for (const [i, q] of [[2, L[2]], [3, L[3]]]) for (let v = -d / 2 + 0.17; v < d / 2 - 0.1; v += 0.23) for (let u = -w / 2 + 0.24; u < w / 2 - 0.2; u += R(0.13, 0.2)) if (R() < full) stick(u, v + R(-0.03, 0.03), q + 0.03, R(0.032, 0.05), R(0.34, i === 3 ? 0.62 : 0.52));
  { const q = L[1] + 0.03, n = round(w * 1.3); for (let row = 0; row < 3; row++) for (let i = 0; i < n - row; i++) { const r = 0.1, u = -w / 2 + 0.3 + (i + row / 2) * 0.21, [p, m] = at(u, 0); if (u > 0.12 * w) continue; B.add('wax', cyl(r, r, d * 0.82, 10).rotateX(H), [p, y + q + r + row * 0.175, m], { r: [0, yaw, 0], heat: 0.03, tone: R(0.8, 1), size: 1 }); } for (let i = 0; i < 2; i++) { const [p, m] = at(w * (0.23 + 0.19 * i), 0); coil(B, p, y + q, m, { r: 0.27, n: 3 + i, k: 0.05, tone: 1.35 }); } }
  for (let u = -w / 2 + 0.55; u < w / 2 - 0.3; u += 0.78) { const [p, m] = at(u, 0); coil(B, p, y + L[0] + 0.03, m, { r: 0.33, n: 2 + (R(4) | 0), k: 0.055, tone: R(1, 1.5) }); } c.solid(x, z, w / 2, d / 2, yaw, { y, h });
}
// The drum that the fuse is wound on: two posts with braces, a drum between flanges, a toothed wheel with a crank
export function windlass(c, S, B, x, z, y, yaw, { k = 1 } = {}) {
  const at = (u, v) => [x + (cos(yaw) * u + sin(yaw) * v) * k, z + (-sin(yaw) * u + cos(yaw) * v) * k], beam = (u, q, v, w, h, d, more = {}) => { const [p, m] = at(u, v); B.beam(p, y + q * k, m, w * k, h * k, d * k, yaw + (more.turn ?? 0), more); }, spin = (kind, g, u, q, v, more) => { const [p, m] = at(u, v); B.add(kind, g.scale(k, k, k), [p, y + q * k, m], { r: [0, yaw, 0], ...more }); }; B.part(() => {
    for (const s of SIDES) { beam(s * 1.35, 0.13, 0, 0.32, 0.26, 2.5); beam(s * 1.35, 1.75, 0, 0.3, 3.1, 0.32); for (const q of SIDES) beam(s * 1.35, 0.85, q * 0.62, 0.2, 1.7, 0.2, { pitch: -q * 0.62 }); beam(s * 1.0, 2.95, 0, 0.2, 1.05, 0.2, { roll: s * 0.78 }); for (const [h, d] of [[1.7, 0.13], [0.3, 0.1], [3.1, 0.1]]) spin('bronze', cyl(0.07, 0.07, 0.42, 8).rotateX(H), s * 1.35, h, 0, { tone: IRON + d }); }
    beam(0, 3.36, 0, 3.4, 0.3, 0.36); beam(0, 0.3, 0.9, 2.5, 0.2, 0.2); beam(0, 0.3, -0.9, 2.5, 0.2, 0.2); spin('wood', cyl(0.24, 0.24, 2.6, 14).rotateZ(H), 0, 1.7, 0); for (const s of SIDES) spin('wood', cyl(0.72, 0.72, 0.13, 26).rotateZ(H), s * 0.98, 1.7, 0); spin('bronze', cyl(0.06, 0.06, 3.5, 10).rotateZ(H), 0.1, 1.7, 0, { tone: IRON });
    for (let i = 0; i < 15; i++) for (const r of i % 4 === 1 ? [0.44] : [0.44, 0.54]) spin('rope', new T.TorusGeometry(r, 0.058, 8, 28).rotateY(H), -0.84 + i * 0.12, 1.7, 0, { size: 7, uv: true, tone: 0.3 }); spin('bronze', new T.TorusGeometry(0.5, 0.055, 6, 32).rotateY(H), 1.72, 1.7, 0, { tone: 0.3 }); for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; spin('bronze', new T.BoxGeometry(0.09, 0.12, 0.07).translate(0, 0.58, 0).rotateX(a), 1.72, 1.7, 0, { tone: 0.3 }); } for (let i = 0; i < 4; i++) spin('bronze', new T.BoxGeometry(0.06, 1.0, 0.07).rotateX((i * PI) / 4), 1.72, 1.7, 0, { tone: 0.3 }); spin('bronze', cyl(0.035, 0.035, 0.5, 8).rotateZ(H), 1.98, 1.36, 0.36, { tone: 0.3 });
    const rope = strand([[0.05, 3.62, 0.0], [0.05, 3.52, 0.24], [0.05, 3.2, 0.26], [0.04, 2.7, 0.3], [0.02, 2.24, 0.48], [0, 1.7, 0.56], [0, 1.1, 0.5], [0.03, 0.5, 0.52]], () => 0.055, 0, 8); spin('rope', rope, 0, 0, 0, { size: 5, uv: true, tone: 0.3 }); for (let i = 0; i < 3; i++) spin('rope', new T.TorusGeometry(0.25, 0.055, 8, 20).rotateY(H), -0.05 + i * 0.12, 3.36, 0, { size: 5, uv: true, tone: 0.3 }); }); c.solid(x, z, 1.7 * k, 1.2 * k, yaw, { y, h: 3 }); void S;
}
// A flame under a bell of glass, on eight-sided stone with a rim of brass
export function jar(c, S, B, X, x, z, y, { k = 1 } = {}) {
  S.part('plinth', () => { for (const [h, t, r] of [[0, 0.2, 1.0], [0.2, 0.12, 0.92], [0.32, 0.52, 0.82], [0.84, 0.1, 0.9], [0.94, 0.14, 1.0]]) S.add(new T.CylinderGeometry(r * k, (r + (h ? 0 : 0.03)) * k, t * k, 8, 1).rotateY(PI / 8).toNonIndexed(), [x, y + (h + t / 2) * k, z], { tone: h === 0.32 ? 0.6 : 0.74, jit: 0.02 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = 0.765 * k; for (let q = 0; q < 4; q++) { const b = (q * PI) / 2 + PI / 4; S.add(new T.TorusGeometry(0.082 * k, 0.02 * k, 5, 14, PI * 1.35).rotateZ(b - PI * 0.675).translate(cos(b) * 0.1 * k, sin(b) * 0.1 * k, 0), [x + sin(a) * r, y + 0.58 * k, z + cos(a) * r], { r: [0, a, 0], tone: 0.82, jit: 0 }); } for (const s of SIDES) S.block(x + sin(a) * r + cos(a) * s * 0.27 * k, y + 0.58 * k, z + cos(a) * r - sin(a) * s * 0.27 * k, 0.05 * k, 0.46 * k, 0.07 * k, a, 0.8, { b: 0.012 }); } });
  const Y = y + 1.08 * k, R0 = 0.82 * k; B.part(() => { B.add('bronze', turned([[0.72, 0], [0.93, 0], [0.95, 0.03], [0.95, 0.09], [0.9, 0.12], [0.88, 0.17], [0.8, 0.18], [0.78, 0.06]].map(([r, h]) => [r * k, h * k]), 56), [x, Y, z], { tone: 1.2 }); B.add('bronze', turned([[0, 0.0], [0.16, 0.0], [0.17, 0.04], [0.07, 0.09], [0.06, 0.14], [0.14, 0.2], [0.17, 0.29], [0.12, 0.39], [0, 0.42]].map(([r, h]) => [r * k, h * k]), 22), [x, Y + 1.86 * k, z], { tone: 1.2, what: 'adrift' }); for (const a of [0.7, 0.7 + PI]) B.add('bronze', cut(0.16 * k, 0.24 * k, 0.09 * k, 0.02), [x + sin(a) * 0.93 * k, Y + 0.14 * k, z + cos(a) * 0.93 * k], { r: [0, a, 0], tone: 1.3 }); });
  if (!c.w.fit) { const g = turned([[R0, 0.1 * k], [R0, 0.9 * k], [R0 * 0.985, 1.12 * k], [R0 * 0.92, 1.36 * k], [R0 * 0.78, 1.58 * k], [R0 * 0.55, 1.75 * k], [R0 * 0.28, 1.85 * k], [0.02, 1.88 * k]], 48), m = new T.Mesh(g, glass()); m.position.set(x, Y, z); m.renderOrder = 8; m.name = 'glass'; c.w.g.add(m); }
  B.add('wax', turned([[0, 0.02], [0.66, 0.02], [0.7, 0.05], [0.6, 0.08], [0.3, 0.1], [0, 0.1]].map(([r, h]) => [r * k, h * k]), 30), [x, Y, z], { heat: 0.2, size: 1 }); X.candle(x, Y + 0.08 * k, z, 0.17 * k, 0.5 * k, { cool: 0.4, on: 'wax' }); (c.w.wicks ??= []).push([x, Y + 0.64 * k, z, 0.72 * k]); c.w.halos.push([x, Y + 0.95 * k, z, 2.8 * k, 0xffc070], [x, Y + 0.9 * k, z, 1.2 * k, 0xfff0c4]); c.w.lamps.push([x, Y + 1.1 * k, z, 1.5, y, 0xffb765, 12]); c.solid(x, z, 1.0 * k, 1.0 * k, 0, { y, h: 3 });
}
// Where tapers hang to dry: two posts on feet with braces, three rails between them, and on each rail pairs of candles by one wick
export function drier(c, B, x, z, y, yaw, { w = 4.2, h = 2.9, full = 0.85 } = {}) {
  const R = B.R, at = (u, v) => [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v], beam = (u, q, v, a, b, l, more = {}) => { const [p, m] = at(u, v); B.beam(p, y + q, m, a, b, l, yaw, { tone: R(0.8, 1.1), ...more }); }; B.part(() => {
    for (const s of SIDES) { beam(s * w / 2, 0.09, 0, 0.2, 0.18, 1.5); beam(s * w / 2, h / 2 + 0.05, 0, 0.17, h - 0.1, 0.17); for (const q of SIDES) beam(s * w / 2, 0.52, q * 0.33, 0.1, 1.0, 0.1, { pitch: -q * 0.6 }); beam(s * w / 2, h - 0.12, 0, 0.14, 0.14, 1.0); } for (const v of [-0.4, 0, 0.4]) beam(0, h, v, w + 0.5, 0.1, 0.1); beam(0, 0.5, 0, w, 0.12, 0.09);
    for (const v of [-0.4, 0, 0.4]) for (let u = -w / 2 + 0.28; u < w / 2 - 0.2; u += R(0.17, 0.24)) { if (R() > full) continue; const l = R(0.62, 1.05), r = R(0.032, 0.05), [p, m] = at(u, v + 0.06); B.add('wax', turned([[0, 0], [r * 0.8, 0.02], [r * 1.12, 0.1], [r, l * 0.5], [r * 0.8, l * 0.97], [r * 0.2, l], [r * 0.16, l + 0.2], [0, l + 0.2]], 8), [p, y + h - l - 0.17, m], { heat: 0.03, size: 1, tone: R(0.8, 1), r: [R(-0.03, 0.03), 0, R(-0.03, 0.03)] }); } }); c.solid(x, z, w / 2 + 0.2, 0.6, yaw, { y, h });
}
// The piece of wall that a flying buttress leans on, with the pier in its middle: all that is left of a clerestory. It runs from north to south
export function braced(c, S, x, z, y, h, { w = 4.6, tone = 0.54, seed = 1, room, face = -1 } = {}) {
  const e = c.edge([x, z - w / 2], [x, z + w / 2], [face, 0], { y, room }), q = broken(-0.9, 0.9, seed, 0.9); pier(S, ...e.at(0, -0.35), { y, h: h + 0.6, r: 0.8, yaw: e.yaw, tone: tone * 1.12, snapped: true, capital: false }); wall(S, e, { y, v: 0.3, d: 1.2, tone, top: (u) => y + h - 0.2 - max(0, abs(u) - 0.7) ** 1.5 * 2.2 + q(u) }); c.solid(...e.at(0, 0.25), w / 2, 0.8, e.yaw, { y, h: 4 });
}
// Lines of bronze let into a floor. L: strokes, each a list of [x, z]
export function inlay(B, y, L, { w = 0.11, tone = 0.42 } = {}) { for (const P of L) B.add('bronze', sheet(1, P.length - 1, (u, _, __, j) => { const p = P[j], q = P[min(P.length - 1, j + 1)], o = P[max(0, j - 1)], shut = hypot(P[0][0] - P.at(-1)[0], P[0][1] - P.at(-1)[1]) < 0.01, a = shut && j === 0 ? P.at(-2) : o, b = shut && j === P.length - 1 ? P[1] : q, l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - ((b[1] - a[1]) / l) * (u - 0.5) * w, 0.014, p[1] + ((b[0] - a[0]) / l) * (u - 0.5) * w]; }), [0, y, 0], { tone, size: 2 }); }
export const ring = (x, z, r, a0 = 0, a1 = TAU, n = Math.ceil(abs(a1 - a0) * r / 0.35)) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [x + sin(a) * r, z + cos(a) * r]; });
// Where tapers are dipped: a copper on a ring of stones, the wax in it gone hard, and over it the frame that lets them down
export function vat(c, S, B, x, z, y, yaw = 0) {
  S.part('hearth', () => { for (let i = 0; i < 11; i++) { const a = ((i + 0.5) / 11) * TAU; if (i === 3) continue; S.block(x + sin(a) * 1.32, y + 0.24, z + cos(a) * 1.32, 0.72, 0.48, 0.5, a, 0.42 * S.R(0.85, 1.15), { b: 0.06 }); } });
  B.add('bronze', turned([[0, 0.3], [0.7, 0.32], [1.06, 0.5], [1.18, 0.8], [1.2, 1.25], [1.3, 1.32], [1.3, 1.38], [1.16, 1.36], [1.12, 1.1]], 44), [x, y, z], { tone: [0.62, 0.42, 0.34] }); B.add('wax', turned([[0, 1.19], [0.5, 1.2], [0.95, 1.18], [1.13, 1.23]], 30), [x, y, z], { heat: 0.03, tone: 0.8, size: 2 }); for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3; B.add('wax', strand([[sin(a) * 1.3, 1.36, cos(a) * 1.3], [sin(a) * 1.34, 1.2, cos(a) * 1.34], [sin(a) * 1.25, 1.36 - B.R(0.4, 0.8), cos(a) * 1.25]], (v) => 0.06 * (1 - 0.4 * v), 0.03, 7), [x, y, z], { size: 2 }); }
  c.solid(x, z, 1.5, 1.5, 0, { y, h: 1.4 }); drier(c, B, x, z, y, yaw, { w: 3.4, h: 3.2, full: 0.6 });
}
// a buttress on the outside of a wall, in two steps with sloped tops
export function prop(S, e, u, v, { y, h = 6, down = 4, tone = 0.42 } = {}) { S.part('pier', () => { for (const [k, d, top] of [[1.5, 1.7, h * 0.62], [1.2, 1.1, h]]) { for (let q = -down; q < top - 0.1; q += 0.74) S.block(...((o) => [o[0], y + q + 0.37, o[1]])(e.at(u, v + d / 2)), k, 0.73, d, e.yaw, tone * S.R(0.86, 1.12), { b: 0.05 }); S.block(...((o) => [o[0], y + top + 0.1, o[1]])(e.at(u, v + d / 2)), k + 0.16, 0.3, d + 0.3, e.yaw, tone * 1.25, { pitch: 0.42 * (e.n ? 1 : 1), b: 0.05 }); } }); }
