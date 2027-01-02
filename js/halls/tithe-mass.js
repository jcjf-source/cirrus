// What makes the great floors of The Tithe Door smaller from their edges: bays of the vault that came down against the rim, benches thrown in a heap, shrines
// under their own wax, and what the pilgrims paid with. High at the back, low towards the floor. Each fills a solid zone of the plan, as js/halls/tithe-ruins.js
// has it: u along the zone, v across it with +v towards the fight, h up from the floor.
import { T, TAU, cyl } from '../gfx.js';
import { H, SIDES } from './mason.js';
import { turned } from './stone.js';
import { bank } from './wax.js';
import { arch, broken, pier, rise, wall, within } from './gothic.js';
import { statue } from './ruins.js';
import { length, springer } from './tithe-ruins.js';
import { warmths } from './trodden.js';

const { sin, cos, PI, max, min, round, abs } = Math;
const PALE = [0.6, 0.62, 0.66], OAK = [0.36, 0.26, 0.17], IRON = [0.25, 0.235, 0.23], GOLD = [0.72, 0.52, 0.22], LINEN = [0.46, 0.4, 0.31];
const mul = (t, k) => t.map((v) => v * k);

// Something rigid that leans: every block of it is given in its own measures, from its own middle
const E = new T.Euler(), M = new T.Matrix4(), V = new T.Vector3();
function rigid(f, u, h, v, turn = 0, pitch = 0, roll = 0) {
  return (a, b, d, w, t, l, tone, more = {}) => { V.set(a, b, d).applyMatrix4(M.makeRotationFromEuler(E.set(pitch, turn, roll, 'YXZ'))); f.block(u + V.x, h + V.y, v + V.z, w, t, l, turn, tone, { pitch, roll, ...more }); };
}
// candles on something whose top is known, and the light that they give to the floor before it
const glow = (f, u, v, power, wide = 9) => { f.light(u, 2.2, v, power, 11); if (wide) warmths(f.c.w, f.y, [[...f.at(u, f.D / 2 + 1.2), wide, wide * 0.7, 0.8]]); };

/* ---------- a bay of the vault ---------- */
// A piece of a wall that came down whole: courses that still hold each other, leaning
function slab(f, u, h, v, w, t, turn, pitch, roll, tone) {
  const p = rigid(f, u, h, v, turn, pitch, roll), rows = max(2, round(t / 0.52)), q = t / rows;
  f.S.part('fallen', () => { for (let i = 0; i < rows; i++) { const n = max(2, round(w / 1.05)) + (i % 2), cut = i === rows - 1 ? 0.7 : 1; for (let j = 0; j < n * cut; j++) p(((j + 0.5) / n - 0.5) * w, (i + 0.5) * q - t / 2, 0, w / n - 0.015, q - 0.015, 0.72, mul(tone, f.R(0.86, 1.1)), { b: 0.05, jit: 0.12 }); } });
}
export function fall(f) {
  const { S, L, D, R, q } = f, back = -D / 2 + 0.75, tall = q.height, hi = q.x < -20 || q.x > 60 ? 1 : -1, r = 0.72, U = hi * (L / 2 - 1.15), e = f.edge(-L / 2, L / 2, back), crest = broken(-0.35, 0.45, q.x, 1.3);
  // what still stands at the back: a pier, the first stones of its arch, and the wall beside it, lower and lower
  const stands = tall - 0.9; pier(S, ...f.at(U, back), { y: f.y, h: stands, r, yaw: f.yaw, tone: mul(PALE, 1.12) }); springer(f, U, stands, -hi, 2.4, 3, 1.05, back);
  const top = (u) => { const k = (hi * u + L / 2) / L; return f.y + max(0.8, tall * (0.34 + 0.42 * k) + (k < 0.3 ? 0.5 : 0) + crest(u)); }; wall(S, e, { y: f.y, from: hi > 0 ? -L / 2 + 0.2 : U + 1, to: hi > 0 ? U - 1 : L / 2 - 0.2, d: 1.05, h: 0.5, w: 1.15, tone: mul(PALE, 0.86), top });
  // what it dropped: great pieces of it lean on what stands, big stones before them, and lengths of the shafts
  const n = max(2, round(L / 3.1)); for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * (L - 1.2) - hi * 0.3, w = R(1.9, 2.5), t = 1.7 + 0.35 * ((i * 2 + 1) % 3), a = -[0.55, 0.85, 0.68, 1.0][i % 4]; slab(f, u, 0.2 + (t / 2) * cos(a), back + 1.0 - (t / 2) * sin(a) * 0.9, w, t, [0.1, -0.2, 0.16][i % 3], a, [0.05, -0.08, 0.04][i % 3], mul(PALE, R(0.92, 1.12))); }
  f.heap(0, 0.1, L * 0.86, D * 0.5, 1.5, { n: round(L * 1.5), chips: false, tone: 0.62 }); f.heap(-hi * L * 0.16, D * 0.24, L * 0.56, D * 0.36, 0.7, { n: round(L * 0.9), chips: false, tone: 0.68 });
  length(f, hi * L * 0.22, D / 2 - 0.85, 2.0, 0.5, 0.22 * hi, mul(PALE, 1.08)); length(f, -hi * (L / 2 - 1.3), D / 2 - 1.0, 1.5, 0.5, -0.5 * hi, mul(PALE, 1.0));
  for (let i = 0; i < n * 2; i++) f.block(((i + 0.5) / n / 2 - 0.5) * (L - 0.8), 0.22, D / 2 - R(0.25, 0.5), R(0.6, 1.0), R(0.4, 0.6), R(0.5, 0.7), R(-0.7, 0.7), mul(PALE, R(0.85, 1.1)), { roll: R(-0.2, 0.2), b: 0.07 });
  // and somebody set candles among it
  f.cluster(hi * L * 0.02, D / 2 - 0.15, 7, 1.15); f.cluster(-hi * L * 0.33, D / 2 - 0.1, 4, 1); f.block(hi * L * 0.3, 0.5, 0.25, 1.5, 1.0, 1.0, 0.1, mul(PALE, 1.05), { b: 0.05 }); f.cluster(hi * L * 0.3, 0.25, 6, 0.8, 1.0); f.run(hi * L * 0.3, 1.01, 0.72, 1.1, 0.7); glow(f, 0, D / 2 + 0.3, 1.9, 9); f.light(hi * L * 0.3, 2.3, 0.8, 1.1, 8);
  f.mark('grit', 0, D * 0.55, L * 0.7); f.mark('crack', hi * 2, D * 0.6, 8);
}

/* ---------- benches in a heap ---------- */
function bench(f, u, h, v, l, turn, pitch, roll) {
  const p = rigid(f, u, h, v, turn, pitch, roll), R = f.R, k = R(1.05, 1.5); f.S.part('bench', () => {
    for (const s of SIDES) { p(s * (l / 2 - 0.09), 0.56, 0, 0.18, 1.12, 0.98, mul(OAK, k * 0.85), { b: 0.05 }); p(s * (l / 2 - 0.09), 1.16, -0.3, 0.24, 0.16, 0.34, mul(OAK, k * 1.1), { b: 0.05 }); }
    for (const z of [-0.12, 0.2]) p(0, 0.5, z, l - 0.2, 0.09, 0.29, mul(OAK, k * R(0.95, 1.1)), { b: 0.02 }); for (const y of [0.72, 0.98]) p(0, y, -0.38, l - 0.2, 0.22, 0.08, mul(OAK, k * R(0.9, 1.1)), { b: 0.02 }); p(0, 0.25, -0.05, 0.14, 0.5, 0.5, mul(OAK, k * 0.7)); });
}
export function pile(f) {
  const { L, D, R, q } = f, n = max(2, round((L - 0.4) / 2.9)), l = (L - 0.3) / n, rows = D > 3.3 ? 3 : 2, step = (D - 1.1) / (rows - 1), three = q.height > 2.3;
  // the lowest still stand in their rows, as they were pushed together
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) bench(f, (i - (n - 1) / 2) * l, 0, D / 2 - 0.55 - j * step, l - 0.15, R(-0.05, 0.05), 0, 0);
  // on them lie others, this way and that; against the back they go up highest
  for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * l + R(-0.3, 0.3), v = -D / 2 + 1.1; bench(f, u, 0.95, v + 0.1, 2.5, [0.3, -0.45, 0.15, -0.2][i % 4], [0.1, PI * 0.5, -0.15, PI * 0.96][i % 4] * (i % 4 === 3 ? 0 : 1), [0.1, -0.06, -0.16, 0.12][i % 4]); if (i < n - 1) bench(f, u + l / 2, 0.86, v + 1.0, 2.3, [-0.6, 0.35, 0.7][i % 3], 0.2, [0.16, -0.14, 0.1][i % 3]); if (three && i < n - 1) bench(f, u + l * 0.5, 1.72, v - 0.15, 2.3, [0.5, -0.3, 0.2][i % 3], [-0.2, 0.3, 0.12][i % 3], [-0.14, 0.18, -0.1][i % 3]); }
  // one stands on its end, and a door leans against them all
  { const u = L / 2 - 0.9; f.S.part('bench', () => { for (const z of [-0.2, 0.14]) f.block(u, 1.5, -D / 2 + 1.5 + z, 0.1, 3.0, 0.3, 0.3, mul(OAK, 1.5), { roll: 0.12, b: 0.02 }); f.block(u - 0.26, 1.45, -D / 2 + 1.1, 0.5, 2.8, 0.08, 0.3, mul(OAK, 1.2), { roll: 0.12, b: 0.02 }); }); }
  f.S.part('bench', () => { const p = rigid(f, -L * 0.2, 1.15, D / 2 - 0.62, 0.06, -0.5, 0.05); for (let i = 0; i < 5; i++) p((i - 2) * 0.34, 0, 0, 0.32, 2.4 - 0.1 * abs(i - 2), 0.1, mul(OAK, 1.1 + 0.1 * (i % 2)), { b: 0.02 }); for (const y of [-0.75, 0.7]) p(0, y, 0.07, 1.66, 0.12, 0.04, mul(IRON, 1.2), { b: 0.01 }); });
  f.heap(L * 0.18, D / 2 - 0.35, 2.2, 0.7, 0.4, { n: 5, chips: false }); f.cluster(L * 0.3, D / 2 - 0.05, 7, 1.1); f.cluster(-L * 0.38, D / 2 - 0.05, 5, 1); for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * l + 0.5; f.candle(u, 0.545, D / 2 - 0.5, 0.09, 0.34); f.candle(u + 0.22, 0.545, D / 2 - 0.42, 0.07, 0.2); }
  glow(f, L * 0.24, D / 2 + 0.3, 1.9, 9); f.light(-L * 0.34, 1.8, D / 2 + 0.4, 1.1, 8); f.mark('dust', 0, D * 0.5, L * 0.6); f.mark('drops', L * 0.3, D * 0.6, 3.4);
}

/* ---------- what the pilgrims paid with ---------- */
function coffer(f, u, h, v, k, turn, open) {
  const p = rigid(f, u, h, v, turn), w = 1.5 * k, t = 0.56 * k, d = 0.9 * k, oak = mul(OAK, f.R(0.95, 1.5)); f.S.part('coffer', () => {
    p(0, t / 2 + 0.03, 0, w, t, d, oak, { b: 0.03 }); for (const s of [-0.34, 0.34]) p(s * w, t / 2 + 0.03, 0, 0.1, t + 0.03, d + 0.05, IRON, { b: 0.01 }); for (const s of SIDES) p(s * (w / 2 - 0.02), 0.06, 0, 0.1, 0.12, d + 0.06, mul(IRON, 1.1), { b: 0.01 });
    if (open) { const q = rigid(f, u + sin(turn) * -d * 0.5, h + t + 0.24 * k, v - cos(turn) * d * 0.5, turn, -0.3); q(0, 0, 0, w, 0.6 * k, 0.16, mul(oak, 0.9), { b: 0.03 }); for (const s of [-0.34, 0.34]) q(s * w, 0, 0.02, 0.1, 0.62 * k, 0.18, IRON, { b: 0.01 }); f.add(turned([[0.62 * k, 0], [0.5 * k, 0.1], [0.22 * k, 0.24], [0, 0.28]], 12).scale(1, 1, 0.62), u, h + t, v, { r: [0, turn, 0], tone: GOLD }); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = (0.16 + 0.3 * f.R()) * k; f.add(cyl(0.07, 0.07, 0.025, 8), u + sin(a) * r, h + t + 0.27 - r * 0.42, v + cos(a) * r * 0.6, { r: [f.R(-0.5, 0.5), 0, f.R(-0.5, 0.5)], tone: mul(GOLD, 1.5) }); } }
    else { f.add(new T.CylinderGeometry(d / 2, d / 2, w, 10, 1, false, 0, PI).rotateZ(H).rotateX(-H).scale(1, 0.62, 1), u, h + t + 0.03, v, { r: [0, turn, 0], tone: mul(oak, 1.1) }); for (const s of [-0.34, 0.34]) f.add(new T.CylinderGeometry(d / 2 + 0.03, d / 2 + 0.03, 0.1, 10, 1, false, 0, PI).rotateZ(H).rotateX(-H).scale(1, 0.62, 1), u + cos(turn) * s * w, h + t + 0.03, v - sin(turn) * s * w, { r: [0, turn, 0], tone: IRON }); }
    p(0, t * 0.86, d / 2 + 0.03, 0.18, 0.2, 0.06, GOLD, { b: 0.01 }); });
  return t + 0.03 + (open ? 0 : d * 0.31);
}
const sack = (f, u, h, v, k) => f.S.part('sack', () => { const t = mul(LINEN, f.R(0.8, 1.25)), a = f.R(TAU); f.add(turned([[0, 0], [0.4, 0], [0.5, 0.14], [0.5, 0.36], [0.36, 0.6], [0.13, 0.74], [0.11, 0.8], [0.22, 0.95], [0.14, 0.93], [0, 0.84]].map(([r, y]) => [r * k, y * k]), 11).scale(1, 1, 0.84), u, h, v, { r: [0, a, f.R(-0.06, 0.06)], tone: t, jit: 0.12 }); f.add(new T.TorusGeometry(0.12 * k, 0.03 * k, 5, 9).rotateX(H), u, h + 0.77 * k, v, { tone: mul(OAK, 1.2) }); });
export function hoard(f) {
  const { L, D, R, S, q } = f, back = -D / 2 + 0.65, n = round((L - 0.6) / 1.75), w = (L - 0.6) / n;
  S.part('coffer', () => { f.block(0, 0.08, back + 0.15, L - 0.1, 0.16, 1.5, 0, mul(OAK, 0.8), { b: 0.03 }); for (const s of [-0.46, -0.16, 0.16, 0.46]) f.block(s * L, q.height / 2, -D / 2 + 0.14, 0.18, q.height, 0.18, 0, mul(OAK, 0.95), { b: 0.03 }); for (const h of [q.height * 0.52, q.height - 0.12]) f.block(0, h, -D / 2 + 0.14, L - 0.2, 0.16, 0.12, 0, mul(OAK, 1.1), { b: 0.03 }); });
  // at the back in stacks, as the keepers counted them
  for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * w, rows = [3, 2, 3, 2, 1, 3][(i + round(abs(q.x))) % 6]; let h = 0.16; for (let j = 0; j < rows && h < q.height - 0.3; j++) { const last = j === rows - 1; h += coffer(f, u + R(-0.08, 0.08) * j, h - (j ? 0.03 : 0), back + 0.12, 1.08 - j * 0.07, R(-0.07, 0.07) * (j + 1), last && i % 3 === 1); } if (rows < 2) { sack(f, u - 0.35, h - 0.06, back + 0.1, 0.8); sack(f, u + 0.35, h - 0.06, back + 0.1, 0.7); } }
  // before them what came later: sacks, a chest that somebody broke open, casks
  const v = back + 1.5, m = round(L / 1.05); for (let i = 0; i < m; i++) { const u = ((i + 0.5) / m - 0.5) * (L - 0.9), k = (i * 5 + round(abs(q.y))) % 7; if (k === 0) coffer(f, u, 0, v + 0.1, 0.9, 0.25, true); else if (k === 3) { S.part('cask', () => { f.add(turned([[0, 0], [0.34, 0], [0.43, 0.3], [0.45, 0.5], [0.43, 0.7], [0.34, 1.0], [0.3, 0.96], [0, 0.96]], 12), u, 0, v, { tone: mul(OAK, 1.3) }); for (const [h, r] of [[0.16, 0.405], [0.34, 0.45], [0.68, 0.45], [0.86, 0.405]]) f.add(new T.TorusGeometry(r, 0.03, 4, 14).rotateX(H), u, h, v, { tone: IRON }); }); } else if (k !== 1) { sack(f, u, 0, v + R(-0.1, 0.1), R(0.85, 1.05)); if (k > 4) sack(f, u + 0.3, 0.5, v - 0.35, 0.75); } }
  for (let i = 0; i < m - 2; i += 2) { const u = ((i + 1) / m - 0.5) * (L - 1.4); if (i % 4) { const k = D > 3.5 ? 1 : 0.8; S.part('coin', () => { f.add(turned([[0.52, 0], [0.34, 0.1], [0.12, 0.2], [0, 0.22]], 11), u, 0, D / 2 - 0.5, { tone: mul(GOLD, 0.9) }); for (let j = 0; j < 9; j++) { const a = j * 2.4, r = 0.14 + 0.05 * j; f.add(cyl(0.075, 0.075, 0.03, 8), u + sin(a) * r, max(0.02, 0.2 - r * 0.38), D / 2 - 0.5 + cos(a) * r * k, { r: [R(-0.4, 0.4), 0, R(-0.4, 0.4)], tone: mul(GOLD, 1.5) }); } }); } else sack(f, u, 0, D / 2 - 0.55, R(0.7, 0.9)); }
  f.cluster(-L * 0.24, D / 2 - 0.05, 6, 1.1); f.cluster(L * 0.36, D / 2 - 0.05, 6, 1.1); glow(f, -L * 0.24, D / 2 + 0.4, 1.8, 8); f.light(L * 0.34, 2, D / 2 + 0.3, 1.5, 9); f.mark('dust', 0, D * 0.5, L * 0.6);
}

/* ---------- a shrine that has gone under in its own wax ---------- */
export function drowned(f) {
  const { c, S, X, L, D, R, q } = f, back = -D / 2 + 0.5, e = f.edge(-L / 2, L / 2, back), big = L > 7.5, tall = q.height, niches = big ? [-L * 0.34, 0, L * 0.34] : [0], crest = broken(-0.3, 0.35, q.y, 1.2), A = big ? 1.5 : 1.3, low = q.id === 'nave-drowned-east'; // the nave has a bank of candles there already
  wall(S, e, { y: f.y, from: -L / 2 + 0.1, to: L / 2 - 0.1, d: 0.85, h: 0.48, w: 1.1, tone: mul(PALE, 0.84), top: (u) => f.y + max(1.4, tall - (abs(u) < A + 0.3 ? 0 : 0.9 + 0.1 * abs(u)) + crest(u)) });
  // three steps, each of its own stones, and the table on them
  S.part('steps', () => { for (const [h, d, in_] of [[0, D - 1.0, 0.1], [0.3, D - 1.75, 0.6], [0.6, D - 2.4, big ? L * 0.2 : 0.9]]) { const n = round((L - 2 * in_) / 1.3); if (d < 0.5) continue; for (let i = 0; i < n; i++) f.block(((i + 0.5) / n - 0.5) * (L - 2 * in_), h + 0.15, back + 0.4 + d / 2, (L - 2 * in_) / n - 0.02, 0.3, d, 0, mul(PALE, R(0.9, 1.12)), { b: 0.05 }); } });
  const v = back + 0.95, deck = D > 2.9 ? 0.9 : 0.6; S.part('table', () => { f.block(0, deck + 0.4, v, A * 1.9, 0.8, 0.86, 0, mul(PALE, 0.96)); for (let i = -2; i <= 2; i++) f.block(i * A * 0.44, deck + 0.4, v + 0.45, 0.14, 0.76, 0.1, 0, mul(PALE, 1.2), { b: 0.02 }); f.block(0, deck + 0.88, v, A * 2.1, 0.18, 1.06, 0, mul(PALE, 1.2), { b: 0.05 }); });
  // an arch on the wall for each of those that stand there
  for (const u of niches) { const w = u ? 1.5 : A * 1.35, s = u ? 1.25 : 2.0; arch(S, e, { u, y: f.y + 0.6, w, spring: s, q: 0.8, orders: 1, t: 0.24, deep: 0.5, v: -0.45, tone: mul(PALE, 1.15), hood: false }); for (const k of SIDES) { f.block(u + k * (w / 2 + 0.12), 0.3 + (s + 0.3) / 2, back + 0.42, 0.24, s + 0.3, 0.5, 0, mul(PALE, 1.05)); f.block(u + k * (w / 2 + 0.12), 0.6 + s - 0.06, back + 0.44, 0.34, 0.16, 0.6, 0, mul(PALE, 1.2)); } }
  const top = deck + 0.97, [x, z] = f.at(0, v); bank(X, x, f.y + top - 0.02, z, A * 1.7, 0.8, 0.3, 9, { yaw: f.yaw, size: 0.13 }); f.run(0, top + 0.01, v + 0.54, A * 1.7, 0.9); c.put('hallSoulSaint', ...f.at(0, back + 0.32), f.yaw, 0.85, f.y + top - c.base);
  for (const u of niches) if (u) { statue(c, S, 'hallSoulSaint', ...f.at(u, back + 0.85), f.y, f.yaw, { k: 0.95, plinth: 1.1, wide: 1.1, tone: 0.62 }); bank(X, ...((p) => [p[0], f.y + 0.3, p[1]])(f.at(u, D / 2 - 1.35)), 2.2, 0.9, 0.4, 7, { yaw: f.yaw, size: 0.13 }); }
  // and the wax that has run down the steps and out over the floor
  for (const u of big ? [-L * 0.17, L * 0.17] : [-L * 0.34, L * 0.34]) { bank(X, ...((p) => [p[0], f.y + 0.3, p[1]])(f.at(u, D / 2 - 1.3)), 1.7, 1, 0.5, 8, { yaw: f.yaw, size: 0.14 }); f.run(u, 0.31, D / 2 - 0.55, 1.9, 0.28); f.cluster(u * 1.2, D / 2 - 0.05, 6, 1.1); }
  f.run(0, 0.31, D / 2 - 0.55, 1.6, 0.28); f.cluster(-L * 0.4, D / 2 - 0.1, 5, 1.1); f.cluster(L * 0.42, D / 2 - 0.1, 4, 1); glow(f, 0, D / 2 + 0.6, low ? 0.7 : 1.5, low ? 0 : 9); if (big && !low) for (const s of SIDES) f.light(s * L * 0.34, 2.2, D / 2 + 0.3, 0.7, 7); f.mark('drops', 0, D * 0.6, 5); f.mark('soot', 0, D * 0.5, L * 0.5);
}

/* ---------- what still stands across the floor ---------- */
// Three piers of an arcade. Between two of them the arch is whole, and a wall fills it to the breast; between the others it is down
export function colonnade(f) {
  const { S, L, D, q } = f, r = min(0.8, D / 3.05), U = L / 2 - r * 1.52, lo = q.y < -230 ? -1 : 1, h = [4.3, 4.3, 2.9], at = [-U, L > 9 ? 0.3 : 0.9, U].map((u) => u * lo), w = abs(at[1] - at[0]), o = { u: (at[0] + at[1]) / 2, y: f.y, w: w - 2 * r - 0.1, spring: 4.1, q: 0.72 }, e = f.edge(-L / 2, L / 2), up = o.spring + rise(o.w, o.q), open = within(o.w, o.spring, o.q, 0.5), crest = broken(-0.1, 1.0, q.x, 1.1);
  at.forEach((u, i) => pier(S, ...f.at(u, 0), { y: f.y, h: h[i], r, yaw: f.yaw, tone: mul(PALE, 1.12), snapped: i === 2, capital: i < 2 }));
  arch(S, e, { ...o, orders: 2, t: 0.34, deep: 1.3, tone: mul(PALE, 1.1) }); wall(S, e, { y: f.y + 4.3, from: min(at[0], at[1]) - 0.7, to: max(at[0], at[1]) + 0.7, d: 1.0, h: 0.46, w: 1.0, tone: mul(PALE, 0.92), top: (u) => f.y + up + 0.35 + 0.5 * crest(u) - 0.25 * abs(u - o.u), hole: (u, y) => open(u - o.u, y - f.y) });
  const low = broken(1.15, 1.75, q.y, 1.5); for (const [a, b] of [[at[0], at[1]], [at[1], at[2]]]) { const u0 = min(a, b) + r * 1.1, u1 = max(a, b) - r * 1.1; wall(S, e, { y: f.y, from: u0, to: u1, d: min(1.5, D - 0.7), h: 0.42, w: 0.95, tone: mul(PALE, 0.9), top: (u) => f.y + low(u) + 0.5 * max(0, 1 - abs(u - at[2]) / 2) }); f.block((u0 + u1) / 2, 0.12, 0, u1 - u0, 0.24, D - 0.3, 0, PALE); }
  const m = (at[1] + at[2]) / 2; for (const s of SIDES) { f.heap(m, s * (D / 2 - 0.45), 2.6, 0.9, 0.7, { n: 7, chips: false }); f.cluster(o.u + s * 0.5, s * (D / 2 - 0.05), 6, 1.1); f.light(o.u + s * 0.4, 1.9, s * (D / 2 + 0.7), 1.8, 10); warmths(f.c.w, f.y, [[...f.at(o.u, s * (D / 2 + 1.5)), 8, 6, 0.9]]); }
  f.mark('crack', 1, D * 0.6, 8); f.mark('grit', m, -D * 0.6, 6);
}
// One tall pier with a piece of the wall that it carried, going down in steps
export function spur(f) {
  const { S, L, D, q } = f, r = min(0.8, D / 3.05), U = -L / 2 + r * 1.52, h = q.height - 1.1, e = f.edge(-L / 2, L / 2), g = broken(-0.3, 0.3, q.y, 1.1); pier(S, ...f.at(U, 0), { y: f.y, h, r, yaw: f.yaw, tone: mul(PALE, 1.12) }); springer(f, U, h, 1, 2.3, 4);
  wall(S, e, { y: f.y, from: U + r * 1.1, to: L / 2 - 0.1, d: 1.2, h: 0.46, w: 1.0, tone: mul(PALE, 0.92), top: (u) => f.y + max(1.1, h * 0.8 - (u - U) * 0.75 + g(u)) }); f.block((U + L / 2) / 2, 0.14, 0, L / 2 - U, 0.28, D - 0.3, 0, PALE); for (const s of SIDES) f.heap(L / 2 - 1.1, s * (D / 2 - 0.5), 1.8, 0.9, 0.8, { n: 5, chips: false }); f.cluster(0.3, D / 2, 6, 1.1); f.light(0.3, 1.8, D / 2 + 0.7, 1.7, 9); f.mark('grit', 0, D * 0.5, 5);
}
// A wall that broke off at a man's breast or over his head, as thick as he is tall. Whoever came here to pray has used the top of it: wax lies over it from end to end
export function breast(f) {
  const { S, X, L, D, R, q } = f, e = f.edge(-L / 2, L / 2), d = D - 0.5, far = q.id.startsWith('porch-b'), g = far ? ((n) => (u) => 1.3 + 1.9 * max(0, (u + L / 2) / L - 0.15) + n(u))(broken(-0.25, 0.3, q.y, 1.5)) : ((n) => (u) => 0.95 + n(u))(broken(-0.3, 0.3, q.x, 1.7)), n = round(L / 2.1);
  f.block(0, 0.13, 0, L, 0.26, D, 0, mul(PALE, 0.95), { b: 0.06 }); wall(S, e, { y: f.y + 0.2, from: -L / 2 + 0.12, to: L / 2 - 0.12, d, h: 0.42, w: 1.0, tone: mul(PALE, 0.94), top: (u) => f.y + g(u) });
  // here and there a flat stone of its coping is left, and it is those that carry the candles
  for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * (L - 0.8), rows = max(1, round((g(u) - 0.2) / 0.42)), h = 0.2 + rows * 0.42; S.part('coping', () => f.block(u, (h + 0.3) / 2, 0, 1.25, h + 0.1, d + 0.06, R(-0.04, 0.04), mul(PALE, 1.0), { b: 0.05 })); S.part('coping', () => f.block(u, h + 0.3, 0, 1.5, 0.2, d + 0.24, R(-0.05, 0.05), mul(PALE, 1.2), { b: 0.06 }));
    if (i % 3 === 1 && n > 3) continue; bank(X, ...((p) => [p[0], f.y + h + 0.38, p[1]])(f.at(u, 0)), 1.1, d * 0.7, 0.16, 5, { yaw: f.yaw, size: 0.11 }); f.run(u, h + 0.41, d / 2 + 0.13, 1.2, 0.8); f.light(u, h + 1.3, 0.7, 0.9, 7); }
  for (const s of SIDES) { f.heap(s * L * 0.28, -s * (D / 2 - 0.25), 1.8, 0.7, 0.5, { n: 4, chips: false }); f.cluster(-s * L * 0.3, s * (D / 2 + 0.1), 5, 1); }
  f.mark('grit', 0, D * 0.6, L * 0.6); f.mark('crack', L * 0.2, -D * 0.6, 6);
}
