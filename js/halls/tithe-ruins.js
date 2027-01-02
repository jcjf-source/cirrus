// What divides the great floors of The Tithe Door into smaller ones: piers that fell, stumps of an arcade, a broken buttress, benches, tombs. Each of them is a
// solid zone of the plan (plans/03-thousand-lamps/the-tithe-door) and fills just that, for the plan is what stops the hero. The camera looks north and down:
// what lies across its view stays under 1.3 m, and only what runs from north to south may stand higher.
import { T, TAU, cyl } from '../gfx.js';
import { H, SIDES } from './mason.js';
import { turned } from './stone.js';
import { bank } from './wax.js';
import { arch, broken, pier, wall, within } from './gothic.js';
import { statue } from './ruins.js';
import { cluster } from './tithe-court.js';
import { rubble } from './tithe-rooms.js';
import { warmths } from './trodden.js';
import { breast, colonnade, drowned, fall, hoard, pile, spur } from './tithe-mass.js';

const { sin, cos, PI, abs, min, max, round, asin } = Math;
const PALE = [0.6, 0.62, 0.66], OAK = [0.33, 0.24, 0.16], IRON = [0.27, 0.25, 0.24], GOLD = [0.6, 0.44, 0.2];
const mul = (t, k) => (typeof t === 'number' ? t * k : t.map((v) => v * k));

// A zone as its builder sees it: u along it, v across, h up from the floor. At an angle of 0 it runs from west to east and +v is the south, where the camera is;
// at 90 it runs from north to south, and +v is the west
function site(c, S, X, q, y) {
  const yaw = (-q.angle * PI) / 180, C = cos(yaw), D = sin(yaw), at = (u, v) => [q.x + C * u + D * v, q.y - D * u + C * v];
  const f = { c, S, X, q, y, yaw, at, L: q.w, D: q.h, R: S.R };
  f.edge = (u0, u1, v = 0) => c.edge(at(u0, v), at(u1, v), [D, C], { y });
  f.block = (u, h, v, w, t, d, turn = 0, tone = PALE, more) => { const [x, z] = at(u, v); S.block(x, y + h, z, w, t, d, yaw + turn, tone, more); };
  f.add = (g, u, h, v, { r = [0, 0, 0], ...more } = {}) => { const [x, z] = at(u, v); S.add(g, [x, y + h, z], { ...more, r: [r[0], yaw + r[1], r[2]] }); };
  f.heap = (u, v, w, d, h, more) => { const [x, z] = at(u, v); rubble(S, x, z, w, d, h, y, { yaw, tone: 0.6, ...more }); };
  f.candle = (u, h, v, r, l, more) => { const [x, z] = at(u, v); X.candle(x, y + h, z, r, l, more); };
  f.cluster = (u, v, n, size = 1, h = 0) => cluster(c, X, ...at(u, v), y + h, { n, size, pool: h ? 0 : 0.8, wide: h ? 0.4 : 0.7 });
  f.light = (u, h, v, power, reach = 9, colour = 0xffb25a) => { const [x, z] = at(u, v); c.w.lamps.push([x, y + h, z, power, y, colour, reach]); };
  f.mark = (kind, u, v, k, more) => c.mark(kind, ...at(u, v), k, { y, ...more });
  // wax over a lip that looks towards +v
  f.run = (u, h, v, w, l) => { const [x, z] = at(u, v), n = 6; X.run(x, y + h, z, [D, C], w, Array.from({ length: n }, (_, i) => [((i - (n - 1) / 2) / n) * w, l * X.R(0.35, 1), 0.06]), { h: 0.16, deep: 0.35, out: 0.08, skin: 0.06, wide: 0.1, join: 0.62, cap: 0.9 }); };
  return f;
}

/* ---------- what fell, and where the floor broke ---------- */
// The flags on one side of a break were pushed up over the other: great slabs that lean against what is left of the bed
function ledge(f) {
  const { S, L, D, R } = f, n = round(L / 1.35), w = L / n, tilts = [0.52, 0.26, 0.7, 0.4, 0.62, 0.3], longs = [0.94, 0.8, 0.6, 0.92, 0.72, 0.86], k0 = f.q.x < -7 || f.q.y < -230 ? 3 : 0;
  wall(S, f.edge(-L / 2 + 0.15, L / 2 - 0.15, -D * 0.27), { y: f.y, top: ((g) => (u) => f.y + g(u))(broken(0.62, 1.3, f.q.y, 1.1)), h: 0.32, w: 0.9, d: D * 0.42, tone: mul(PALE, 0.74) });
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * w - L / 2, j = (i + k0) % 6, tilt = tilts[j], l = D * longs[j], turn = [0.05, -0.12, 0.2, -0.04, -0.2, 0.1][j];
    S.part('slab', () => { f.block(u, 0.15 + (l / 2) * sin(tilt), D * 0.47 - (l / 2) * cos(tilt), w * (1.06 - abs(turn)), 0.3, l, turn, mul(PALE, R(0.9, 1.2)), { pitch: tilt, roll: [0.04, -0.09, 0.1, 0.02, -0.07, 0.05][j], b: 0.06, jit: 0.12 }); if (j === 1 || j === 5) f.block(u + 0.1, 0.52, D * 0.12, w * 0.8, 0.28, l * 0.62, -turn * 2, mul(PALE, R(1, 1.2)), { pitch: tilt + 0.16, roll: -0.06, b: 0.06 }); });
    f.block(u + w * 0.5, 0.2, D * R(0.3, 0.42), R(0.45, 0.8), R(0.3, 0.5), R(0.35, 0.55), R(-0.8, 0.8), mul(PALE, R(0.75, 0.95)), { roll: R(-0.25, 0.25), b: 0.08 });
  }
  for (const s of SIDES) f.heap(s * (L / 2 - 0.55), -0.1, 1.1, D * 0.8, 0.8, { n: 6, chips: false });
  f.mark('crack', -L * 0.2, 1.2, 8); f.mark('crack', L * 0.3, -1, 7); f.mark('grit', 0, D * 0.6, L * 0.7);
}
// one length of a pier that lies on its side: a core, and eight shafts round it
export function length(f, u, v, l, r, turn, tone) {
  f.S.part('drum', () => {
    f.add(new T.CylinderGeometry(r * 0.86, r * 0.86, l, 14).rotateZ(H), u, r, v, { r: [0, turn, 0], tone: mul(tone, 0.82), jit: 0.1 });
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + 0.2, t = k % 2 ? 0.25 : 0.32, d = r * (1 - t); if (sin(a) < -0.8) continue; f.add(cyl(r * t, r * t, l + 0.02, 7).rotateZ(H), u + sin(turn) * cos(a) * d, r + sin(a) * d, v + cos(turn) * cos(a) * d, { r: [0, turn, 0], tone, jit: 0.1 }); }
  });
}
function shaft(f) {
  const { L, D, R } = f, V = D / 2 - 1.0, r = 0.62, lengths = [1.7, 1.15, 1.9, 1.3, 1.5, 1.2]; let u = -L / 2 + 0.55;
  f.block(-L / 2 + 0.26, r * 1.05, V, 0.44, r * 2.1, 1.75, 0.06, mul(PALE, 0.95), { roll: 0.08, b: 0.06 }); // its foot, that came up with it
  for (let i = 0; u < L / 2 - 1.3; i++) {
    const l = min(lengths[i % 6], L / 2 - 0.9 - u); if (l < 0.5) break; length(f, u + l / 2, V + (i % 2 ? 0.14 : -0.1) * min(i, 2), l, r, (i % 2 ? 0.09 : -0.07) * min(i, 2) * 0.7, mul(PALE, R(1.0, 1.15))); u += l + 0.06;
    if (i % 2) { f.block(u, 0.16, V + 0.72, 0.5, 0.34, 0.42, 0.5, mul(PALE, 0.9), { roll: 0.2, b: 0.06 }); u += 0.28; f.block(u - 0.16, 0.3, V - 0.1, 0.42, 0.6, 0.9, 0.3, mul(PALE, 0.8), { b: 0.08 }); }
  }
  for (const [u, l, t] of [[-L * 0.27, 1.5, 0.12], [-L * 0.27 + 1.6, 1.3, -0.1], [L * 0.16, 1.9, 0.2]]) length(f, u, -V - 0.52, l, 0.5, t, mul(PALE, R(0.85, 1))); f.heap(L * 0.02, -V - 0.5, 1.2, 0.9, 0.6, { n: 5, chips: false }); f.heap(L * 0.36, -V - 0.4, 1.6, 1, 0.8, { n: 6, chips: false }); // and a slighter one that it took with it
  const e = L / 2 - 0.48; f.add(turned([[0.56, 0], [0.62, 0.1], [0.56, 0.2], [0.72, 0.5], [0.8, 0.62], [0, 0.62]].map(([a, b]) => [a * 0.84, b]), 12), e - 0.34, 0.63, V + 0.02, { r: [0, 0.05, -H], tone: mul(PALE, 1.15) }); f.block(e + 0.28, 0.64, V, 0.3, 1.28, 1.5, 0.05, mul(PALE, 1.1), { b: 0.06 });
  f.cluster(L * 0.18, V + 0.86, 3, 0.9); f.light(L * 0.18, 1.3, V + 1.1, 0.8, 7); f.mark('crack', 0, 0.8, 9); f.mark('grit', 1, 1.1, 6);
}
// One side of a great arch, flat on the floor in the curve that it stood in: three rings of wedges, broken twice
function fallenArch(f) {
  const { S, L, R } = f, rise = 1.0, half = L / 2 - 0.35, r = (half * half + rise * rise) / (2 * rise), a1 = asin(half / r), rings = [[0, 0.52, 1.12], [0.52, 0.5, 0.94], [1.02, 0.44, 1.16]];
  S.part('fallen', () => { for (const [o, t, h] of rings) { const n = round((2 * a1 * r) / 0.78); for (let i = 0; i < n; i++) { const b = ((i + 0.5) / n) * 2 * a1 - a1, k = i < n * 0.36 ? 0 : i < n * 0.7 ? 1 : 2, rr = r - o - t / 2, off = [0.03, -0.08, 0.06][k]; if (o > 0.9 && (i === 0 || i === n - 1 || i % 7 === 4)) continue;
    f.block(sin(b) * rr, h / 2 - 0.02, 0.1 + off + (cos(b) * rr - r + rise * 0.75) * 1, (2 * a1 * rr) / n - 0.02 - (k ? 0.01 : 0), h * R(0.97, 1.02), t - 0.02, b + [0.02, -0.02, 0.03][k], mul(PALE, R(0.92, 1.14) * (o > 0.9 ? 1.1 : 1)), { b: 0.045, jit: 0.1, roll: R(-0.02, 0.02) }); } } });
  f.heap(0.4, -0.75, L * 0.5, 0.7, 0.6, { n: 9, chips: false }); for (const s of SIDES) f.heap(s * (half - 0.5), 0.55, 1.1, 0.9, 0.5, { n: 4, chips: false });
  f.mark('crack', -1, 0.6, 9); f.mark('grit', 1, 1.4, 6);
}
// A gable, flat on its back, with the eye that was in it and a coping up both its sides
function gable(f) {
  const { S, L, D, R } = f, rows = 4, t = D / rows, up = (v) => (L / 2 - 0.3) * (1 - 0.8 * ((v + D / 2) / D)); // it points to the south
  S.part('fallen', () => {
    for (let i = 0; i < rows; i++) { const v = -D / 2 + (i + 0.5) * t, w = up(v) - 0.1, n = max(2, round((2 * w) / 0.95)); for (let j = 0; j < n; j++) { const u = ((j + 0.5 + (i % 2 ? 0.16 : -0.1)) / n - 0.5) * 2 * w; if (abs(u) < 0.62 && abs(v) < 0.75) { f.block(u, 0.12, v, (2 * w) / n, 0.26, t - 0.02, 0, mul(PALE, 0.3)); continue; } f.block(u, 0.37, v, (2 * w) / n - 0.02, 0.76 + R(-0.03, 0.03), t - 0.02, R(-0.02, 0.02), mul(PALE, R(0.86, 1.06)), { b: 0.04, jit: 0.1, roll: R(-0.02, 0.02) }); } }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; f.block(sin(a) * 0.84, 0.42, cos(a) * 0.7, 0.46, 0.94, 0.26, a, mul(PALE, 1.15), { b: 0.04 }); }
    for (const a of [0, 2.1, 4.2]) f.add(new T.TorusGeometry(0.24, 0.07, 6, 14).rotateX(H), sin(a) * 0.28, 0.5, cos(a) * 0.26, { tone: mul(PALE, 1.1) }); f.block(0, 0.3, 0, 1.3, 0.3, 0.16, 0, PALE); f.block(0, 0.3, 0, 0.16, 0.3, 1.1, 0, PALE);
    const A = [L / 2 - 0.25, -D / 2 + 0.15], B = [0.55, D / 2 - 0.2], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz), n = round(l / 0.85);
    for (const s of SIDES) for (let i = 0; i < n; i++) { if (s > 0 && i === 2) continue; const k = (i + 0.5) / n; f.block(s * (A[0] + dx * k), 0.46, A[1] + dz * k, l / n - 0.02, 0.98, 0.36, s * -Math.atan2(dz, dx) + (s < 0 ? 0 : 0), mul(PALE, R(1.08, 1.24)), { b: 0.06 }); if (i % 2) f.add(turned([[0.13, 0], [0.24, 0.14], [0.12, 0.3], [0, 0.34]], 7), s * (A[0] + dx * k), 0.9, A[1] + dz * k, { tone: mul(PALE, 1.1) }); }
    f.add(turned([[0.2, 0], [0.34, 0.16], [0.16, 0.34], [0.28, 0.5], [0, 0.7]], 8), 0, 0.3, D / 2 - 0.5, { r: [H, 0, 0], tone: mul(PALE, 1.2) });
  });
  for (const s of SIDES) f.heap(s * L * 0.34, D * 0.24, 1.5, 0.8, 0.5, { n: 5, chips: false });
  f.cluster(-L * 0.3, D * 0.42, 4, 0.9); f.light(-L * 0.28, 1.3, 1.2, 1.1, 8); f.mark('crack', 1, 1, 8); f.mark('grit', -1, D * 0.6, 7);
}
// A buttress in three lengths, each narrower than the last as it was when it stood, with its gabled head at the far end
function buttress(f) {
  const { S, L, D, R } = f, P = [[0.4, 0.88, 0.8, 0.03, 0.02], [0.31, 0.74, 0.64, -0.13, -0.16], [0.2, 0.6, 0.52, 0.16, 0.16]]; let u = -L / 2 + 0.08;
  S.part('fallen', () => { for (const [j, [part, kw, kh, turn, shift]] of P.entries()) {
    const l = ((L - 2.1) * part) / 0.91, w = D * kw, h = D * kh, n = max(2, round(l / 0.86)), m = u + l / 2, on = (a, v) => [m + cos(turn) * a + sin(turn) * v, shift - sin(turn) * a + cos(turn) * v];
    { const [U, V] = on(0, 0); f.block(U, h * 0.46, V, l - 0.14, h * 0.9, w - 0.24, turn, mul(PALE, 0.5)); }
    for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n - 0.5) * l, two = i % 2 ? 0.62 : 0.38, rough = (i === 0 && j) || (i === n - 1 && j < 2);
      for (const [side, k] of [[-1, two], [1, 1 - two]]) for (const [q, g] of i % 2 ? [[0, 0.55], [0.55, 0.45]] : [[0, 0.42], [0.42, 0.58]]) { if (rough && q && side === (j ? 1 : -1)) continue; const [U, V] = on(a + (rough ? R(-0.08, 0.08) : 0), side * (w / 2 - (w * k) / 2)); f.block(U, h * (q + g / 2), V, l / n - 0.02, h * g - 0.015, w * k - 0.015, turn + (rough ? R(-0.06, 0.06) : 0), mul(PALE, R(0.9, 1.08)), { b: 0.05, jit: 0.1 }); } }
    // its face looks up at us: a moulding along either side of it, and in the middle length the niche that a saint stood in
    for (const s of SIDES) { const [U, V] = on(-0.05, s * (w / 2 - 0.16)); f.block(U, h + 0.05, V, l - 0.5, 0.14, 0.2, turn, mul(PALE, 1.22), { b: 0.04 }); }
    if (j === 1) { const [U, V] = on(-0.1, 0); f.block(U, h + 0.01, V, l - 0.7, 0.05, 0.9, turn, mul(PALE, 0.42), { b: 0.01 }); for (const s of SIDES) { const [x, z] = on(l / 2 - 0.55, s * 0.25); f.block(x, h + 0.05, z, 0.2, 0.16, 0.66, turn + s * 0.75, mul(PALE, 1.2), { b: 0.04 }); } }
    if (j < 2) { const [U, V] = on(l / 2 + 0.06, 0); f.block(U - 0.05, h * 0.42, V, 0.3, h * 0.84, w * 0.72, turn + 0.05, mul(PALE, 0.78), { b: 0.1 }); }
    u += l + 0.28; for (const s of SIDES) f.heap(u - 0.14, s * D * 0.34, 1.1, D * 0.28, 0.6, { n: 3, chips: false });
  }
  // the gable that it ended in
  const g = D * 0.36, h = D * 0.5; f.add(new T.CylinderGeometry(g * 1.15, g * 1.15, h, 3).rotateY(H), u + 0.34, h / 2, 0.26, { r: [0, 0.2, 0], tone: PALE }); for (const s of SIDES) { f.block(u + 0.36 + sin(0.2) * s * 0.3, h * 0.55, 0.26 + s * g * 0.5, g * 2.0, h * 1.1, 0.2, 0.2 + s * (PI / 6), mul(PALE, 1.2), { b: 0.05 }); } });
  const o = f.q.x < 0 ? 1 : -1; f.cluster(0.4, o * (D / 2 + 0.1), 5, 1); warmths(f.c.w, f.y, [[...f.at(0.4, o * (D / 2 + 1.1)), 7, 6, 1.1]]); // somebody has lit candles on the side of the open door
  f.mark('crack', -L * 0.3, 1, 9); f.mark('crack', L * 0.25, -1.2, 8); f.mark('grit', 0, D * 0.6, 8); f.mark('grit', 2, -D * 0.6, 7);
}
// The side of a doorway: its nested shafts still stand in one piece at one end, and what was above them lies beside it
function jamb(f) {
  const { S, L, D, q } = f, h = q.x < 0 ? 2.9 : 2.3, u0 = -L / 2 + 1.2, e = f.edge(-L / 2, L / 2);
  pier(S, ...f.at(u0, 0), { y: f.y, h, r: 0.8, yaw: f.yaw, tone: mul(PALE, 1.12) }); springer(f, u0, h, 1, 2.3, 4);
  wall(S, e, { y: f.y, from: u0 + 1, to: L / 2 - 1.5, d: 1.3, h: 0.44, w: 1.0, tone: mul(PALE, 0.9), top: ((g) => (u) => f.y + max(0.5, h * 0.62 - (u - u0 - 1) * 0.3 + g(u)))(broken(-0.2, 0.3, q.x, 1)) });
  f.heap(L / 2 - 1.5, 0, 2.6, D * 0.86, 1.1, { n: 13, chips: false }); f.heap(0.2, 0.75, 2.2, 0.8, 0.6, { n: 5, chips: false });
  f.cluster(u0 + 0.9, D / 2 - 0.1, 4, 1); f.light(u0 + 1, 1.6, D / 2 + 0.6, 1.2, 8); f.mark('crack', 1, 1, 8); f.mark('grit', 1, D * 0.6, 7);
}
// The first stones of an arch on the head of a pier at u, as far as they still hold each other. to: which way along the zone it went
export function springer(f, u, h, to, r, n, deep = 1.15, v = 0) {
  h += 0.56; f.S.part('fallen', () => { f.block(u, h - 0.28, v, 1.86, 0.56, 1.8, 0, mul(PALE, 1.0), { b: 0.07 }); f.block(u - to * 0.5, h + 0.24, v + 0.06, 0.84, 0.5, deep * 1.1, 0.04, mul(PALE, 0.92), { b: 0.06 }); for (let i = 0; i < n; i++) { const a = (i + 0.5) * (0.62 / r), last = i === n - 1; for (const [o, t, d, k] of [[0, 0.5, deep, 1.05], [0.46, 0.42, deep * 0.78, 0.92]]) { if (last && o) continue; const R = r + o; f.block(u + to * (r + 0.2 - R * cos(a)), h - 0.04 + R * sin(a), v, t, 0.62 * (R / r) + 0.01, d, 0, mul(PALE, k * f.R(0.94, 1.1)), { roll: -to * a, b: 0.05 }); } } });
}

/* ---------- what still stands ---------- */
// Stumps of an arcade with the low wall that ran from one to the next. A short one is only a pier and the end of its wall
function arcade(f) {
  const { c, S, X, L, D } = f, mid = f.q.id.endsWith('middle'), short = L < 5, r = 0.8, [a, b] = mid ? [3.9, 1.7] : short ? [2.4, 0] : [1.8, 3.6], U = L / 2 - r * 1.5;
  for (const [u, h] of [[-U, a], [U, b]]) if (h) { const whole = h > 3; pier(S, ...f.at(u, 0), { y: f.y, h, r, yaw: f.yaw, tone: mul(PALE, 1.12), snapped: !whole, capital: whole }); if (whole) springer(f, u, h, u < 0 ? 1 : -1, 2.6, mid ? 5 : 4); }
  const e = f.edge(-L / 2, L / 2), g = broken(0.55, 1.25, f.q.y, 1.4), low = (from, to) => { wall(S, e, { y: f.y, from, to, d: 1.05, h: 0.36, w: 0.9, tone: mul(PALE, 0.9), top: (u) => f.y + g(u) }); f.block((from + to) / 2, 0.11, 0, to - from, 0.22, 1.5, 0, mul(PALE, 1.0)); };
  if (short) { low(-U + 1.1, L / 2 - 0.1); f.heap(L / 2 - 0.9, 0.3, 1.6, 1.6, 0.7, { n: 6, chips: false }); f.cluster(-U + 1.5, 0.95, 4, 0.9); f.light(-U + 1.6, 1.4, 1.4, 0.9, 7); }
  else if (mid) { // somebody set a saint up between them again, and it is he who gets the candles
    for (const s of SIDES) low(...(s < 0 ? [-U + 1.1, -0.95] : [0.95, U - 1.1])); statue(c, S, 'hallSoulSaint', ...f.at(0, 0), f.y, H + f.yaw + PI, { k: 1.05, plinth: 0.9, wide: 1.5, tone: 0.6 });
    bank(X, ...((p) => [p[0], f.y, p[1]])(f.at(0, -1.1)), 2.6, 1.3, 0.4, 9, { yaw: f.yaw, size: 0.14 }); f.cluster(1.3, 1.0, 4, 0.9); f.cluster(-1.2, 1.1, 3, 0.9); f.light(0.2, 2.0, -2.0, 1.9, 11); f.light(0, 1.6, 1.8, 0.9, 7);
  } else { low(-U + 1.1, U - 1.1); f.heap(-0.4, 0.55, 2.6, 1.0, 0.9, { n: 8, chips: false }); f.cluster(U - 1.6, -1.0, 4, 1); f.light(U - 1.4, 1.5, -1.5, 1.1, 8); }
  f.mark('grit', 0, D * 0.6, 7); f.mark('crack', -1, -D * 0.5, 8);
}
// One pier by itself, snapped off, with what it dropped round its foot
function stub(f) { pier(f.S, ...f.at(0, 0), { y: f.y, h: f.q.height - 0.4, r: f.D / 3, yaw: f.yaw, tone: mul(PALE, 1.12), snapped: true, capital: false }); f.cluster(0.2, f.D / 2 + 0.2, 4, 0.9); f.light(0.3, 1.5, f.D / 2 + 0.8, 1, 8); f.mark('crack', 0.5, 1, 7); }
// The lower part of a screen: panels between posts, little columns on them, and the rail that they carried where it has not come off
function screen(f) {
  const { S, L, D, q } = f, n = round(L / 1.6), w = L / n, up = q.height > 1.5;
  f.block(0, 0.11, 0, L, 0.22, D, 0, mul(PALE, 0.85)); S.part('screen', () => {
    f.block(0, 0.3, 0, L - 0.1, 0.18, 0.72, 0, PALE);
    for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * (L - 0.4), h = up ? [3.9, 3.9, 3.9, 2.4, 1.3][i % 5] : i % 3 === 2 ? 0.95 : 1.2; f.block(u, 0.2 + h / 2, 0, 0.3, h, 0.5, 0, mul(PALE, 1.06)); f.block(u, 0.2 + h, 0, 0.4, 0.13, 0.6, 0, mul(PALE, 1.18)); for (const s of SIDES) f.add(cyl(0.07, 0.07, h - 0.1, 6), u, 0.2 + h / 2, s * 0.27, { tone: mul(PALE, 1.15) }); }
    for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * (L - 0.4), gone = i === n - 2; f.block(u, 0.56, 0, w - 0.36, 0.4, 0.26, 0, mul(PALE, 0.82)); for (const s of SIDES) for (const t of SIDES) f.add(new T.TorusGeometry(0.15, 0.035, 5, 12), u + t * w * 0.18, 0.56, s * 0.13, { tone: mul(PALE, 1.15) }); if (gone) continue;
      f.block(u, 0.79, 0, w - 0.34, 0.08, 0.34, 0, mul(PALE, 1.1)); for (const t of [-1, 0, 1]) f.add(cyl(0.05, 0.06, 0.36, 6), u + t * w * 0.24, 0.98, 0, { tone: mul(PALE, 1.15) }); f.block(u, 1.2, 0, w - 0.32, 0.12, 0.4, 0, mul(PALE, 1.12)); }
  });
  if (up) for (let i = 0; i < 2; i++) { const e = f.edge(-L / 2, L / 2), u = ((i + 0.5) / n - 0.5) * (L - 0.4), o = { u, y: f.y, w: w - 0.42, spring: 3.3, q: 0.8 }; arch(S, e, { ...o, orders: 1, t: 0.2, deep: 0.5, tone: mul(PALE, 1.12), hood: false }); wall(S, e, { y: f.y + 3.9, from: u - w / 2, to: u + w / 2, d: 0.42, h: 0.3, w: 0.7, tone: mul(PALE, 0.95), top: f.y + 4.9 - i * 0.3, hole: ((g) => (a, b) => g(a - u, b - f.y))(within(o.w, o.spring, 0.8, 0.15)) }); }
  for (const [k, l] of [[-0.3, 4], [0.34, 3]]) f.cluster(k * L, D * 0.34, l, 0.75, 0.22); f.run(-L * 0.3, 1.27, 0.2, 1.1, 0.5); f.light(-L * 0.3, 1.5, 0.9, 1, 8); f.mark('grit', 0, D, 5); if (q.id === 'names-screen-north') { f.cluster(0.2, D / 2 + 0.2, 7, 1.1); f.light(0.2, 1.9, 1.4, 1.9, 11); warmths(f.c.w, f.y, [[...f.at(0, 2), 11, 8, 1]]); }
}
// Benches of oak with ends of stone, one behind the other. One of them has come apart
function pews(f) {
  const { L, D, R } = f, rows = D > 2 ? 2 : 1, n = L > 5.5 ? 2 : 1, l = L / n - 0.2;
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) * (L / n), v = rows > 1 ? (j - 0.5) * 1.3 : 0, bad = (i + j * 2 + (rows > 1 ? 0 : 1)) % 4 === 1, a = bad ? 0.05 : R(-0.02, 0.02); f.S.part('bench', () => {
      for (const s of SIDES) { const h = bad && s > 0 ? 0.62 : 1.14; f.block(u + s * (l / 2 - 0.1), h / 2, v, 0.2, h, 1.06, a, mul(PALE, 0.98), { b: 0.05 }); if (h > 1) f.add(turned([[0.1, 0], [0.16, 0.07], [0.06, 0.14], [0.11, 0.2], [0, 0.28]], 8), u + s * (l / 2 - 0.1), 1.12, v - 0.34, { tone: mul(PALE, 1.15) }); }
      const roll = bad ? -0.08 : 0; for (const [q, h, w, t] of [[0.02, 0.5, 0.28, 0.1], [0.32, 0.5, 0.28, 0.1]]) f.block(u, h + (bad ? -0.1 : 0), v + q - 0.1, l - 0.24, t, w, a, mul(OAK, R(1.15, 1.5)), { roll, b: 0.02 });
      for (const h of bad ? [0.74] : [0.72, 0.99]) f.block(u, h, v - 0.36, l - 0.24, 0.22, 0.09, a, mul(OAK, R(1.1, 1.4)), { pitch: -0.08, b: 0.02 }); f.block(u, 0.24, v - 0.1, 0.16, 0.48, 0.5, a, mul(OAK, 0.8)); f.block(u, 0.11, v + 0.5, l - 0.3, 0.1, 0.2, a, mul(OAK, 0.9), { b: 0.02 }); for (const s of SIDES) f.block(u + s * l * 0.36, 0.04, v + 0.5, 0.1, 0.09, 0.18, a, mul(OAK, 0.8));
    });
    if (!bad) { const k = R(-0.25, 0.25) * l; f.candle(u + k, 0.545, v, 0.09, 0.26); f.candle(u + k + 0.2, 0.545, v + 0.1, 0.07, 0.16); }
  }
  f.cluster(L / 2 - 0.5, D / 2, 4, 0.9); f.light(L / 2 - 0.6, 1.3, D / 2 + 0.5, 1, 8); f.light(-L * 0.25, 1.4, 0.4, 0.6, 6); f.mark('drops', L * 0.3, D * 0.5, 3); f.mark('dust', -L * 0.2, D * 0.5, 5);
}
// The desk where the line stopped to pay, and the half of its canopy that still stands over the chair behind it
function desk(f) {
  const { S, L, D } = f, k = -L / 2 + 1.5, h = 3.0, x = 1.1, z = D / 2 - 0.42;
  f.block(0, 0.1, 0, L, 0.2, D, 0, mul(PALE, 0.8)); S.part('pier', () => {
    for (const u of [k - x, k + x]) for (const s of SIDES) { f.block(u, 0.42, s * z, 0.56, 0.46, 0.56, 0, PALE); f.add(cyl(0.15, 0.17, h - 0.6, 9), u, 0.6 + (h - 0.6) / 2, s * z, { tone: mul(PALE, 1.1) }); for (const a of [0.3, 1.9, 3.4, 5]) f.add(cyl(0.055, 0.055, h - 0.62, 6), u + sin(a) * 0.18, 0.6 + (h - 0.62) / 2, s * z + cos(a) * 0.18, { tone: mul(PALE, 1.2) }); f.block(u, h + 0.08, s * z, 0.58, 0.24, 0.58, 0, mul(PALE, 1.2)); }
    for (const s of SIDES) { f.block(k, h + 0.34, s * z, 2 * x + 0.6, 0.32, 0.42, 0, mul(PALE, 1.05)); f.block(k + s * x, h + 0.34, 0, 0.42, 0.32, 2 * z + 0.3, 0, mul(PALE, 1.05)); f.block(k, h + 0.55, s * (z + 0.06), 2 * x + 0.8, 0.12, 0.5, 0, mul(PALE, 1.2)); f.block(k + s * (x + 0.06), h + 0.55, 0, 0.5, 0.12, 2 * z + 0.6, 0, mul(PALE, 1.2)); }
    f.add(turned([[1.72, 0], [1.66, 0.12], [1.2, 0.62], [1.24, 0.7], [0.62, 1.25], [0.3, 1.5], [0.34, 1.6], [0, 2.1]], 4).rotateY(PI / 4), k, h + 0.6, 0, { tone: mul(PALE, 0.95) }); for (const s of SIDES) for (const t of SIDES) f.add(turned([[0.2, 0], [0.22, 0.14], [0.14, 0.2], [0.05, 0.75], [0, 0.8]], 6), k + s * x, h + 0.58, t * z, { tone: mul(PALE, 1.2) });
  });
  S.part('desk', () => { // the desk: two cupboards, a slab, a slope for the book, a dish with what was paid
    const u = 1.0; for (const s of SIDES) f.block(u, 0.58, s * 0.72, 1.0, 0.8, 0.74, 0, mul(OAK, 1.25), { b: 0.03 }); f.block(u - 0.3, 0.6, 0, 0.1, 0.72, 0.8, 0, OAK); for (const s of SIDES) for (const t of [-0.28, 0.28]) f.block(u, 0.58, s * 0.72 + t, 1.06, 0.72, 0.05, 0, IRON, { b: 0.01 }); f.block(u, 1.04, 0, 1.3, 0.12, 2.4, 0, mul(OAK, 1.6), { b: 0.03 });
    f.block(u, 1.2, -0.25, 0.7, 0.07, 0.9, 0, mul(OAK, 1.2), { roll: -0.24 }); for (const s of SIDES) f.block(u + 0.02, 1.25, -0.25 + s * 0.2, 0.52, 0.06, 0.38, 0, [0.78, 0.7, 0.54], { roll: -0.24, pitch: s * 0.07, b: 0.01 }); f.add(turned([[0.1, 0], [0.28, 0.04], [0.33, 0.12], [0.28, 0.1], [0, 0.06]], 16), u + 0.1, 1.1, 0.6, { tone: GOLD }); for (let i = 0; i < 9; i++) f.add(cyl(0.055, 0.055, 0.02, 8), u + 0.1 + 0.15 * sin(i * 2.4), 1.17 + i * 0.006, 0.6 + 0.15 * cos(i * 2.4), { tone: mul(GOLD, 1.3) });
    for (let i = 0; i < 4; i++) f.block(u - 0.2, 1.16 + i * 0.1, 0.95 - i * 0.01, 0.42, 0.095, 0.3, 0.1 * i, [[0.3, 0.16, 0.12], [0.24, 0.24, 0.2], [0.34, 0.25, 0.14]][i % 3], { b: 0.01 });
  });
  // the other half: two stumps, and a piece of its roof that leans on them
  for (const [s, t] of [[1, 0.9], [-1, 0.55]]) { f.block(L / 2 - 0.5, 0.42, s * z, 0.56, 0.46, 0.56, 0, PALE); f.add(cyl(0.15, 0.17, t, 9), L / 2 - 0.5, 0.6 + t / 2, s * z, { tone: mul(PALE, 1.1) }); }
  S.part('fallen', () => { f.block(L / 2 - 0.85, 0.72, -0.1, 1.3, 0.2, 1.9, 0.12, mul(PALE, 1.05), { roll: -0.5, b: 0.05 }); f.block(L / 2 - 1.3, 0.4, 0.55, 0.9, 0.4, 0.5, 0.5, mul(PALE, 0.95), { b: 0.07 }); f.block(L / 2 - 0.45, 0.36, -0.2, 0.5, 0.36, 1.2, 0.1, mul(PALE, 0.9), { b: 0.07 }); });
  f.candle(1.35, 1.1, -1.0, 0.1, 0.4); f.candle(1.2, 1.1, -0.84, 0.08, 0.24); f.candle(0.75, 1.1, 0.35, 0.08, 0.3); f.candle(k, 0.2, 0.9, 0.12, 0.5); f.cluster(k + 0.2, -0.5, 4, 0.9, 0.2); f.cluster(0.2, D / 2 + 0.1, 4, 1); f.run(1.0, 1.11, 1.2, 0.8, 0.5);
  f.light(1.6, 2.2, 0.4, 1.9, 10); f.light(k, 1.6, -0.4, 1, 7); f.mark('drops', 1.6, D * 0.6, 4); f.mark('dust', 2, -D * 0.6, 6);
}
// A chest tomb with the one who lies in it on its lid. moved: the lid has been pushed aside
function tomb(f) {
  const { S, X, L, D, q } = f, moved = q.id.endsWith('kink'), l = L - 0.5, w = D - 0.5, turn = moved ? 0.09 : 0, n = 6;
  S.part('tomb', () => {
    f.block(0, 0.09, 0, L, 0.18, D, 0, mul(PALE, 0.85)); f.block(0, 0.24, 0, l + 0.16, 0.14, w + 0.2, 0, mul(PALE, 1.05)); f.block(0, 0.54, 0, l - 0.16, 0.5, w - 0.14, 0, mul(PALE, 0.6)); f.block(0, 0.84, 0, l + 0.02, 0.12, w + 0.06, 0, PALE);
    for (const s of SIDES) for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * (l - 0.14); f.block(u, 0.54, s * (w / 2 - 0.05), 0.13, 0.5, 0.16, 0, mul(PALE, 1.1), { b: 0.02 }); if (i < n) { const t = u + (l - 0.14) / n / 2; f.add(new T.TorusGeometry(0.2, 0.04, 5, 9, PI), t, 0.58, s * (w / 2 - 0.03), { tone: mul(PALE, 1.15) }); f.add(turned([[0.13, 0], [0.1, 0.16], [0.11, 0.25], [0.05, 0.3], [0.07, 0.37], [0, 0.44]], 7), t, 0.3, s * (w / 2 - 0.05), { tone: mul(PALE, 0.95) }); } }
    for (const s of SIDES) f.block(s * (l / 2 - 0.05), 0.54, 0, 0.16, 0.5, w - 0.3, 0, mul(PALE, 0.95));
    const v = moved ? 0.16 : 0; f.block(0, 0.99, v, l + 0.2, 0.18, w + 0.1, turn, mul(PALE, 1.12), { b: 0.05 });
    // he lies with his head to the west and his hands together
    const P = (g, u, h, t, tone, r = [0, 0, 0]) => f.add(g, cos(turn) * u + sin(turn) * t, 1.08 + h, v + cos(turn) * t - sin(turn) * u, { r: [r[0], turn + r[1], r[2]], tone: mul(PALE, tone) }), gown = turned([[0.3, 0], [0.36, 0.1], [0.3, 0.7], [0.25, 1.15], [0.33, 1.65], [0.3, 1.85], [0.12, 1.98], [0, 2.0]], 12); gown.scale(1, 1, 0.56).rotateX(-H).rotateY(H);
    P(gown, 1.2, 0.1, 0, 1.15); P(new T.BoxGeometry(0.5, 0.14, 0.75), -1.08, 0.06, 0, 1.0); P(new T.SphereGeometry(0.19, 12, 9), -1.0, 0.25, 0, 1.25); P(new T.ConeGeometry(0.17, 0.4, 7), -1.28, 0.22, 0, 1.15, [0, 0, H]); for (const s of SIDES) { P(new T.CylinderGeometry(0.075, 0.09, 0.62, 7).rotateZ(H), -0.42, 0.22, s * 0.25, 1.1, [0, s * 0.45, 0]); P(new T.BoxGeometry(0.16, 0.2, 0.12), 1.22, 0.1, s * 0.13, 1.05); } P(new T.ConeGeometry(0.08, 0.3, 6), -0.16, 0.34, 0, 1.25, [0, 0, 0.5]);
  });
  const top = 1.08, t = moved ? 0.16 : 0; for (const [u, v, r, h] of [[l / 2 - 0.2, 0.5, 0.1, 0.3], [l / 2 - 0.42, 0.55, 0.07, 0.18], [-l / 2 + 0.25, -0.45, 0.1, 0.34], [-l / 2 + 0.22, 0.48, 0.08, 0.2]]) { const b = v * (w / 1.7); f.candle(u, top, b + t - sin(turn) * u, r, h); }
  f.run(l / 2 - 0.5, top + 0.01, w / 2 + 0.05 + t - sin(turn) * (l / 2 - 0.5), 0.9, 0.55); f.cluster(-l * 0.2, D / 2, 4, 0.9); f.light(l * 0.25, 1.9, 0.9, 1.1, 8); f.light(-l * 0.3, 1.7, 0.9, 0.8, 7); f.mark('drops', l * 0.2, D * 0.6, 3.2); void X;
}
// The font: eight sides, two steps, and nothing in it any more but candles
function font(f) {
  const { S, X } = f, n = 8, r = f.D / 2; S.part('font', () => {
    f.add(turned([[r * 1.02, 0], [r * 1.02, 0.17], [r * 0.82, 0.18], [r * 0.82, 0.34], [0, 0.34]], n), 0, 0, 0, { tone: PALE }); f.add(turned([[0.5, 0.3], [0.42, 0.42], [0.34, 0.5], [0.34, 0.68], [0.6, 0.8], [0.84, 0.92], [0.86, 1.2], [0.92, 1.22], [0.92, 1.3], [0.74, 1.3], [0.66, 1.08], [0, 1.02]], n), 0, 0, 0, { tone: mul(PALE, 1.12) });
    for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU; f.add(new T.TorusGeometry(0.11, 0.025, 5, 10), sin(a) * 0.79, 1.06, cos(a) * 0.79, { r: [0, a, 0], tone: mul(PALE, 1.25) }); }
  });
  const [x, z] = f.at(0, 0); bank(X, x, f.y + 1.03, z, 1.15, 1.15, 0.2, 7, { size: 0.1 }); f.run(0.1, 1.31, 0.86, 0.8, 0.6); f.cluster(-1.25, 0.5, 4, 0.9); f.light(0.1, 2.1, 1.0, 1.8, 10); f.mark('drops', 0.2, 1.3, 3.4);
}

const made = [[/porch-wall|porch-buttress-east/, breast], [/-fall-/, fall], [/-pile-/, pile], [/-hoard-/, hoard], [/-drowned-/, drowned], [/porch-arcade/, spur], [/porch-buttress-west|nave-arcade-north/, colonnade], [/ledge/, ledge], [/shaft/, shaft], [/arch-/, fallenArch], [/arcade/, arcade], [/gable/, gable], [/stump/, stub], [/buttress-/, buttress], [/jamb/, jamb], [/screen|rail/, screen], [/pews/, pews], [/canopy/, desk], [/tomb/, tomb], [/font/, font]];
// everything of that kind in one room. They are in a mesh of their own, with dice of their own, so that what was there before stays as it was
export function divide(c, p) {
  const { S, X } = c.area(p.id + ' ruins'); for (const q of c.lay.items.values()) { if (q.type !== 'zone' || q.parent !== p.id || !q.solid) continue; const build = made.find(([k]) => k.test(q.id))?.[1]; if (build && !OLD.has(q.id)) build(site(c, S, X, q, p.y)); }
}
const OLD = new Set(['keystone', 'nave-pier', 'bench-east', 'bench-north', 'fallen-door', 'porch-bowl', 'porch-lamp']);
