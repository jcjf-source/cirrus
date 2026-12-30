// A saint in stone, three and a half metres tall, from the turnarounds of the niche and of the saint (concept-art/props): a gown in deep folds, a
// cloak over it, a hood that leaves the face free, wide sleeves, and hands that pray or hold out a bowl. pose: 'pray', 'bowl', or 'broken', which
// has lost its head and its hands. It looks along yaw.
import { T, TAU, rng } from '../gfx.js';
import { turned } from './stone.js';
import { sheet as cloth, strand } from './taper.js';

const { sin, cos, PI, abs, max, min, hypot, exp, round } = Math;
// How closely a figure is woven: 1 for one that is looked in the face, less for one of a row
let weave = 1;
const sheet = (n, m, ...more) => cloth(max(6, round(n * weave)), max(5, round(m * weave)), ...more);
const smooth = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const along = (P) => (t) => { const k = min(P.length - 1.0001, max(0, t) * (P.length - 1)), i = k | 0, f = k - i, at = (j) => P[max(0, min(P.length - 1, j))]; return P[0].map((_, n) => { const [a, b, d, e] = [at(i - 1)[n], at(i)[n], at(i + 1)[n], at(i + 2)[n]]; return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))); }); };
// a fold is round where it stands out and sharp where it goes in: 0 in the hollow, 1 on the ridge
const fold = (x) => abs(cos(x)) ** 0.62;
const shade = (f) => 0.42 + 0.68 * f;
// The gown: half its width and half its depth, by height. It is seen between the two edges of the mantle
const BODY = along([[0.55, 0.45], [0.48, 0.4], [0.43, 0.36], [0.39, 0.33], [0.36, 0.3], [0.335, 0.275], [0.32, 0.26], [0.325, 0.255], [0.34, 0.255], [0.33, 0.24], [0.14, 0.15]]), TOP = 2.93;
function robe() {
  return sheet(112, 44, (u, v) => { const a = u * TAU, y = v * TOP, [rx, rz] = BODY(v), low = 1 - smooth(0.25, 0.8, v), front = max(0, cos(a));
    const long = fold(a * 8 + 0.6 * sin(y * 1.4 + a) + 0.35 * sin(y * 2.9)), hang = fold(y * 11 - 2.6 * sin(a) ** 2 + 0.5 * sin(a * 3)) * front * smooth(2.3, 2.45, y) * (1 - smooth(2.75, 2.9, y)), d = 0.1 * (long - 0.55) * (0.2 + low) + 0.02 * hang, flare = 0.05 * smooth(0.12, 0, y) * (1 + sin(a * 8));
    return [sin(a) * (rx + d + flare), y + 0.02 * smooth(0.1, 0, y) * sin(a * 7), cos(a) * (rz + d + flare), 0, shade(long * (0.35 + 0.65 * low) + (1 - low) * 0.45 + 0.25 * hang) * (0.82 + 0.18 * v)]; }, { round: true });
}
// One piece of cloth from the crown of the head to the ankles: it frames the face, lies over narrow shoulders, goes round the arms and
// hangs down in long folds. Height, half its width, half its depth, how far forward its middle is, and how wide it stands open in front
const MANTLE = along([[0.2, 0.6, 0.48, 0, 0.6], [0.6, 0.555, 0.445, 0, 0.62], [1.0, 0.525, 0.42, 0, 0.66], [1.4, 0.515, 0.41, 0, 0.7], [1.8, 0.555, 0.43, 0, 0.78], [2.15, 0.585, 0.43, 0.01, 0.86], [2.42, 0.54, 0.37, 0.01, 0.84], [2.62, 0.45, 0.31, 0.01, 0.74], [2.78, 0.33, 0.265, 0.02, 0.66], [2.9, 0.262, 0.25, 0.045, 0.72], [3.04, 0.25, 0.265, 0.075, 0.84], [3.18, 0.25, 0.275, 0.085, 0.86], [3.29, 0.235, 0.265, 0.085, 0.6], [3.375, 0.185, 0.215, 0.075, 0.08], [3.44, 0.12, 0.145, 0.07, 0], [3.462, 0.004, 0.004, 0.07, 0]]);
function mantle(broken) {
  const top = broken ? 0.575 : 1, out = (u, v, k) => { const [h, rx, rz, cz, open] = MANTLE(v * top), low = 1 - smooth(1.9, 2.75, h), w = max(0, open) + 0.07 * sin(h * 7.5 + (u < 0.5 ? 0 : 1.3)) * low * smooth(2.2, 1, h), a = PI + (u * 2 - 1) * (PI - w), side = min(u, 1 - u), edge = 1 - smooth(0, 0.07, side), arm = smooth(1.75, 2.1, h) * (1 - smooth(2.35, 2.7, h));
    const long = fold(a * 6.2 + 0.7 * sin(h * 1.2 + a * 2)), swag = fold((h + 0.5 * cos(a * 2)) * 9.5), veil = fold(a * 4 + h * 2.4), d = k + 0.1 * (long - 0.45) * low + 0.026 * (swag - 0.5) * arm + 0.016 * (veil - 0.5) * (1 - low) * smooth(3.45, 3.2, h) + 0.026 * edge * (0.6 + 0.4 * sin(h * 16)) * min(1, rx * 4), y = h + (h < 0.7 ? 0.1 * abs(sin(a * 3.1)) * (1 - h / 0.7) : 0);
    return [sin(a) * (rx + d), y, cz + cos(a) * (rz + d), 0, shade(0.12 + 0.78 * (long * low + (0.55 * swag + 0.4 * veil + 0.2) * (1 - low)) + 0.14 * edge)]; };
  return [sheet(108, 58, (u, v) => out(u, v, 0)), sheet(72, 30, (u, v) => out(u, v, -0.035), { flip: true })];
}
const HEAD = [0, 3.13, 0.095], nod = 0.2, turn = ([x, y, z]) => [x + HEAD[0], y * cos(nod) - z * sin(nod) + HEAD[1], y * sin(nod) + z * cos(nod) + HEAD[2]];
// eyes closed, a small mouth. Its points lie closer together in front
function face() {
  const g = (x, y, w, h) => exp(-((x / w) ** 2) - (y / h) ** 2);
  return sheet(76, 64, (u, v) => { const a = u * TAU - 0.62 * sin(u * TAU), b = v * PI, X = sin(b) * sin(a), Y = -cos(b), Z = sin(b) * cos(a), f = smooth(0.1, 0.6, Z), x = X * 0.172 * (1 - 0.3 * smooth(-0.1, -0.95, Y)), y = Y * 0.235, z = Z * 0.19, e = abs(x) - 0.06;
    const socket = g(e, y - 0.012, 0.042, 0.03), lid = g(e, y - 0.006, 0.03, 0.017), lash = g(e, y + 0.012 + 3 * e * e, 0.03, 0.006), nose = g(x, y + 0.03, 0.015 + 0.014 * smooth(0.02, -0.06, y), 0.05), brow = g(e, y - 0.052, 0.045, 0.012), mouth = g(x, y + 0.108, 0.03, 0.005), lips = g(x, y + 0.107, 0.028, 0.017), chin = g(x, y + 0.172, 0.045, 0.034), cheek = g(abs(x) - 0.08, y + 0.05, 0.045, 0.045);
    return [...turn([x, y, z + f * (0.052 * nose + 0.01 * brow - 0.022 * socket + 0.02 * lid - 0.004 * lash + 0.014 * lips - 0.006 * mouth + 0.014 * chin + 0.008 * cheek)]), 0, 0.96 - f * (0.16 * socket + 0.22 * lash + 0.24 * mouth - 0.16 * lid) + 0.1 * f * nose]; }, { round: true });
}
// an arm in a sleeve that is wide at the wrist and hangs down from it. s: which side
function sleeve(s, wrist) {
  const f = along([[0.3, 2.56, 0.02, 0.1], [0.4, 2.3, 0.05, 0.115], [0.42, 2.06, 0.14, 0.12], [0.3, 2.02, 0.3, 0.112], [wrist[0] + 0.04, wrist[1] - 0.04, wrist[2] - 0.04, 0.095]]);
  return sheet(30, 28, (u, w) => { const back = max(0, w - 0.84), v = back ? 1 - back * 2.4 : w / 0.84, a = u * TAU, [x, y, z, r] = f(v), p = f(min(1, v + 0.02)), o = f(max(0, v - 0.02)), d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], l = hypot(...d), t = d.map((q) => q / l), side = [t[2], 0, -t[0]], n = hypot(...side) || 1, S = side.map((q) => q / n), U = [t[1] * S[2] - t[2] * S[1], t[2] * S[0] - t[0] * S[2], t[0] * S[1] - t[1] * S[0]].map((q, i, A) => q * (A[1] < 0 ? -1 : 1));
    const up = cos(a), bag = smooth(0.42, 1, v) * max(0, -up) ** 1.5, crease = fold(v * 13 + a * 1.2 + sin(a * 2)), R = r * (back ? 0.82 : 1) + 0.028 * (crease - 0.5) * (0.4 + 0.6 * max(0, -up) + 0.4 * v), P = [0, 1, 2].map((i) => [x, y, z][i] + S[i] * sin(a) * R + U[i] * up * R); P[1] -= bag * (back ? 0.27 : 0.31); P[0] += bag * 0.03; return [s * P[0], P[1], P[2], 0, shade(0.2 + 0.7 * crease)]; }, { round: true, flip: s > 0 });
}
function hands(pose) {
  const L = [], ball = (x, y, z, a, b, c, rx = 0, rz = 0) => L.push(new T.SphereGeometry(1, 12, 9).scale(a, b, c).rotateX(rx).rotateZ(rz).translate(x, y, z)), finger = (P, r) => L.push(strand(P, (v) => r * (1 - 0.35 * v) * (v > 0.98 ? 0.2 : 1), 0, 6));
  for (const s of [-1, 1]) if (pose === 'pray') { // pressed together, and the fingers point up at his chin
    ball(s * 0.034, 2.17, 0.47, 0.032, 0.1, 0.062, -0.35); for (let i = 0; i < 4; i++) { const z = 0.52 - i * 0.034, l = [0.17, 0.2, 0.19, 0.14][i]; finger(Array.from({ length: 7 }, (_, j) => [s * (0.034 - 0.016 * (j / 6)), 2.24 + (l * j) / 6, z - 0.055 * (j / 6) + 0.012]), 0.021); } finger([[s * 0.03, 2.13, 0.43], [s * 0.034, 2.2, 0.4], [s * 0.02, 2.27, 0.385]], 0.022);
  } else { ball(s * 0.17, 2.02, 0.5, 0.06, 0.035, 0.1, 0.1, s * 0.3); for (let i = 0; i < 4; i++) finger([[s * (0.2 - i * 0.032), 2.01, 0.56], [s * (0.19 - i * 0.034), 2.0, 0.63], [s * (0.17 - i * 0.032), 2.03, 0.7], [s * (0.16 - i * 0.03), 2.07, 0.73]], 0.021); finger([[s * 0.22, 2.03, 0.48], [s * 0.25, 2.08, 0.52], [s * 0.23, 2.13, 0.56]], 0.022); }
  // the forearm, from the heel of the hand back into the sleeve
  for (const s of [-1, 1]) L.push(strand(pose === 'pray' ? [[s * 0.036, 2.13, 0.465], [s * 0.07, 2.06, 0.44], [s * 0.15, 1.98, 0.38], [s * 0.26, 1.96, 0.28]] : [[s * 0.18, 2.02, 0.45], [s * 0.21, 2.0, 0.38], [s * 0.27, 1.97, 0.3], [s * 0.34, 1.96, 0.22]], () => 0.05, 0, 9));
  if (pose === 'bowl') L.push(turned([[0, -0.06], [0.12, -0.055], [0.22, 0.0], [0.28, 0.09], [0.3, 0.12], [0.27, 0.125], [0.2, 0.05], [0, 0.02]], 30).translate(0, 2.09, 0.6)); return L;
}
const made = {};
function pieces(pose, fine = 1) {
  const key = pose + fine; if (made[key]) return made[key]; weave = fine; const L = [robe(), ...mantle(pose === 'broken')], wrist = pose === 'bowl' ? [0.18, 2.03, 0.46] : [0.055, 2.1, 0.42]; for (const s of [-1, 1]) { L.push(sleeve(s, wrist)); L.push(new T.SphereGeometry(1, 14, 10).scale(0.1, 0.06, 0.17).translate(s * 0.17, 0.05, 0.53)); }
  if (pose !== 'broken') L.push(...hands(pose).map((g) => (pose === 'pray' ? g.translate(0, -2.17, -0.45).scale(1.3, 1.3, 1.3).translate(0, 2.2, 0.48) : g)), face()); else { const R = rng(77); L.push(sheet(28, 8, (u, v) => { const a = u * TAU; return [sin(a) * (0.33 * (1 - v)), 2.74 + 0.1 * v + 0.05 * sin(a * 5 + v * 7) * (1 - v), cos(a) * 0.27 * (1 - v), 0, 0.9 + 0.2 * R()]; }, { round: true })); }
  weave = 1; return (made[key] = L);
}
export const TALL = 3.45;
export function saint(S, x, y, z, yaw, { k = 1, pose = 'pray', tone = 0.7, fine = 1, pitch = 0 } = {}) {
  S.part('saint', () => { if (S.fit) { const l = (pose === 'broken' ? 2.8 : TALL) * k, u = (l / 2) * Math.sin(pitch); S.block(x + Math.sin(yaw) * u, y + (l / 2) * Math.cos(pitch) - 0.02, z + Math.cos(yaw) * u, 1.15 * k, l, 0.95 * k, yaw, tone, { pitch }); return; } for (const g of pieces(pose, fine)) S.add(k === 1 ? g : g.clone().scale(k, k, k), [x, y, z], { r: [pitch, yaw, 0], tone, jit: 0, size: 3 }); });
}
