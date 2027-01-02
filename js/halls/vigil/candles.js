// The candles of the Vigil and all the wax that ran from them. There are thousands, so a small one is a few dozen triangles, a cluster
// shares one glow and one pool of light, and only the wax near the hero has long drips of its own.
import { TAU } from '../../gfx.js';

const { sin, cos, sqrt, max, min, round, hypot } = Math;
// Where people set their candles down: at a few places in great heaps, and between those hardly any. 0 to 1, by the place. A level asks for this with q.melts,
// and there the wax is thick and warm and does not hang in a fringe
export const heaps = (x, z) => { const at = (i, j) => { const v = sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); }, u = x / 5.2, v = z / 5.2, i = Math.floor(u), j = Math.floor(v), ease = (t) => t * t * (3 - 2 * t), a = ease(u - i), b = ease(v - j); return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; };

// One candle. Its foot is spread, its rim has melted down on one side. lit: it glows from the top down and has a flame
export function taper(q, x, y, z, r, h, { lit = true, halo = false, cool = 0.3, size = 1, floor = y } = {}) {
  const { X, c } = q, R = X.R, a0 = R(TAU), a1 = R(TAU), fine = r > 0.12 ? 11 : 7;
  if (floor !== null) c.w.fit?.rests.push({ what: 'candle', p: [x, floor, z] });
  const P = [[1.5, 0], [1.08, 0.07], [1, 0.45], [0.96, 0.93], [0.86, 1], [0, 0.94]];
  X.grid(5, fine, (_, u, i) => {
    const a = u * TAU, [w, t] = P[i], k = r * w * (1 + (i < 4 ? 0.13 * max(0, sin(a * 3 + a0)) : 0) + (i === 0 ? 0.25 * sin(a * 2 + a1) : 0)), sag = i > 2 && i < 5 ? 0.35 * r * sin(a + a1) : 0;
    return [x + cos(a) * k, y + h * t + sag, z + sin(a) * k, lit ? cool + (1 - cool) * t ** 3 : 0.1 + 0.05 * t];
  });
  // what has run down one side of the thick ones
  if (r > 0.1) for (let i = 0; i < 2; i++) { const a = a0 + i * 2.4, l = h * R(0.35, 0.9); X.strand([0, 0.5, 1].map((t) => [x + cos(a) * r, y + h * 0.97 - l * t, z + sin(a) * r]), (t) => r * (0.2 + 0.12 * t) * (t > 0.9 ? 0.3 : 1), lit ? (t) => 0.8 - 0.5 * t : 0.12, 5); }
  if (!lit) return;
  const k = min(1.9, 0.62 + r * 4.6) * size; (c.w.wicks ??= []).push([x, y + h + 0.03 + r * 0.2, z, 0.21 * k]);
  if (halo) c.w.halos.push([x, y + h + 0.16 * k, z, 1.05 * k, 0xffb05a]);
}

// Wax that has set in a low mound, with lobes that run out from it. It is what a cluster stands in
export function mound(q, x, y, z, w, d, h, { yaw = 0, heat = 0.24 } = {}) {
  const { X } = q, s = X.R(TAU), n = max(14, min(30, round((w + d) * 7)));
  X.grid(5, n, (t, u) => {
    const a = u * TAU, k = t * (1 + t * (0.16 * sin(a * 3 + s) + 0.1 * sin(a * 7 + s * 2))), A = (sin(a) * k * w) / 2, B = (cos(a) * k * d) / 2;
    return [x + cos(yaw) * A + sin(yaw) * B, y + 0.012 + h * (1 - t * t) ** 0.8 * (0.86 + 0.14 * sin(a * 4 + s + t * 5)), z - sin(yaw) * A + cos(yaw) * B, heat * (1.1 - 0.5 * t)];
  });
}

// A light that lies on the floor below it, for a whole cluster. x, y, z in the world
export function glow(q, x, y, z, power, reach, halo = 0) {
  const { c } = q, g = c.lay.shapeOf(x, z) ? c.lay.ground(x, z) : q.y;
  c.w.lamps.push([x, y + 0.25, z, power * 0.55, g, 0xffb060, reach * 1.12]);
  if (halo) c.w.halos.push([x, y, z, halo, 0xffb35c]);
}

// Candles that stand together in their own wax, the tallest in the middle. r: how wide, n: how many, k: how tall
export function cluster(q, x, y, z, { r = 0.55, n = 7, k = 1, lit = 0.84, light = 1, deep = 1, yaw = 0, spill = 0, heap = 0.16 } = {}) {
  const { X, c } = q, R = X.R; mound(q, x, y, z, r * 2.3, r * 2.3 * deep, heap * k, { yaw, heat: lit > 0.3 ? 0.27 : 0.1 });
  const put = [];
  for (let i = 0, t = 0; i < n && t < n * 6; t++) {
    const a = R(TAU), e = sqrt(i / n) * r * R(0.85, 1.05), u = cos(a) * e, v = sin(a) * e * deep, w = R(0.05, 0.1) * (i < n * 0.3 ? 1.35 : 1) * (0.7 + 0.3 * k);
    if (put.some(([m, o, l]) => hypot(m - u, o - v) < (l + w) * 0.95)) continue; put.push([u, v, w]);
    const tall = k * (R(0.13, 0.34) + (1 - i / n) ** 1.4 * R(0.28, 0.72)), px = x + cos(yaw) * u + sin(yaw) * v, pz = z - sin(yaw) * u + cos(yaw) * v;
    taper(q, px, y + heap * k * 0.45, pz, w, tall + heap * k * 0.4, { lit: R() < lit, halo: i === 0 && lit > 0.3 && !light, floor: y }); i++;
  }
  if (light && lit > 0.3) glow(q, x, y + 0.75 * k, z, light * (0.55 + 0.06 * n), 3.4 + 0.2 * n, 1.5 + r);
  if (spill) puddle(q, x, y, z, spill * 1.25, yaw);
}

// Wax that has come over the head of a pier and wrapped it: it lies on the slab, rounds its edge, clings to the bell of the capital and runs on down
// the shafts in tongues, each fuller at its end. r: the radius of the pier; face: the way most of it went, half: how far round it reaches
export function mantle(q, x, y, z, r, yaw, { drop = 1.8, face = 0, half = 2.3, warm = 0.225, slab = 1.44, shaft = 1.17, lit = 0.5, stubs = 3 } = {}) {
  if (q.melts) { // a heap of candles on one side of the slab, and what came from it: uneven runs that cling to the shaft, one of them far down
    const R = q.X.R, n = [sin(face), cos(face)], d = r * 1.18; mound(q, x + n[0] * r * 0.9, y + 0.02, z + n[1] * r * 0.9, r * 1.9, r * 1.1, 0.16 * (1 + r), { yaw: face, heat: 0.3 });
    for (let i = 0, k = 4 + round(r * 2); i < k; i++) { const u = ((i + R(0.3, 0.7)) / k - 0.5) * r * 1.9, v = r * R(0.66, 1.1); taper(q, x + n[0] * v + n[1] * u, y + 0.02, z + n[1] * v - n[0] * u, R(0.07, 0.11) * (0.7 + 0.4 * r), R(0.3, 0.8) * (1.3 - Math.abs(u) / r) * (0.7 + 0.5 * r), { lit: R() < 0.85, halo: !(i % 3) }); }
    q.c.w.halos.push([x + n[0] * r * 1.4, y + 0.5, z + n[1] * r * 1.4, 1.6 + r, 0xc87a34]); q.c.w.lamps.push([x + n[0] * r * 2, y + 0.3, z + n[1] * r * 2, 0.7, y - 4, 0xffb060, 6]);
    for (const [a, w, l] of [[0, 1.25, 1.5], [R(0.5, 0.75) * (R() < 0.5 ? -1 : 1), 0.7, R(0.5, 1)]]) { const A = face + a, m = [sin(A), cos(A)], e = min(slab, 1.1 + 0.34 * Math.abs(cos(A - yaw)) ** 6 + 0.34 * Math.abs(sin(A - yaw)) ** 6) * r; fall(q, x + m[0] * e, y + 0.01, z + m[1] * e, m, w * r, { drop: drop * l + r * 0.9, out: 0.05, deep: 0.4 * r, face: [[0, 0], [0, -0.14 * r], [d - e, -0.2 - 0.75 * r]] }); }
    return;
  }
  const { X } = q, R = X.R, s0 = R(TAU), turn = (a) => Math.atan2(sin(a), cos(a)), N = max(48, min(84, round(r * 110))), ss = (a, b, v) => { const k = max(0, min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  const edge = (a) => (slab * r) / (Math.abs(cos(a - yaw)) ** 9 + Math.abs(sin(a - yaw)) ** 9) ** (1 / 9), n = 4 + round(half * 1.7);
  const runs = Array.from({ length: n }, (_, i) => { const a = face + (((i + R(0.15, 0.85)) / n) * 2 - 1) * half * 0.92, far = 1 - 0.55 * (Math.abs(turn(a - face)) / half) ** 2; return [a, drop * far * (R() < 0.45 ? R(0.45, 1) : R(0.1, 0.4)), R(0.09, 0.21)]; }), low = R(0.1, 0.3) * r;
  const here = (a) => 1 - ss(half * 0.82, half * 1.06, Math.abs(turn(a - face)) + 0.1 * sin(a * 5 + s0)), long = (a) => { let l = low + 0.16 * r * (1 + sin(a * 3 + s0)), g = 0; for (const [b, h, w] of runs) { const k = Math.exp(-(Math.abs(turn(a - b) / w) ** 3.4)); l = max(l, h * k + low); g = max(g, k * (0.7 + 0.3 * cos((turn(a - b) / w) * 1.3))); } return [l, g]; };
  X.grid(13, N, (_, u, i) => {
    const a = u * TAU, on = here(a), e = edge(a), [l, g] = long(a), b = 0.03 * sin(a * 9 + s0) + 0.02 * sin(a * 17 + s0 * 2), put = (d, Y, h) => [x + sin(a) * d, y + Y, z + cos(a) * d, h];
    if (i < 3) return put([0.55, 0.93, 1][i] * e + (i === 2 ? 0.05 * on - 0.04 : 0), [0.07, 0.085 + b, 0.02][i] * on - 0.01, warm * 1.5);
    const t = (i - 3) / 10, Y = -0.02 - l * t ** 1.1, d = -Y / r, hug = e + (min(e, r * (shaft + 0.05 * cos((a - yaw) * 8))) - e) * ss(0.5, 1.5, d), swell = (0.03 + (0.05 + 0.07 * r) * g + b * 0.6) * (0.75 + 0.5 * ss(0.5, 0.85, t) * ss(0.7, 1.6, l / r)) * (t > 0.99 ? -0.6 : t > 0.88 ? 0.75 : 1);
    return put(hug + swell * on - (1 - on) * 0.12, Y, warm * (1.1 - 0.4 * t) * (0.8 + 0.3 * g));
  });
  // where the slab stands out over the shafts some of it hangs free
  for (let i = 0, k = round(2 + half * 1.4); i < k; i++) { const a = face + (((i + R(0.2, 0.8)) / k) * 2 - 1) * half * 0.8, d = edge(a) + 0.02, l = drop * R(0.14, 0.42) + 0.2, w = R(0.035, 0.06) * (0.6 + r * 0.6); X.strand([0, 0.35, 0.7, 0.9, 1].map((f) => [x + sin(a) * d, y - 0.05 - l * f, z + cos(a) * d]), (f) => w * (f > 0.99 ? 0.12 : f > 0.85 ? 0.8 : 1.7 - 1.1 * f), warm, 5); }
  for (let i = 0; i < stubs; i++) { const a = yaw + Math.PI / 4 + (Math.PI / 2) * round((face - yaw - Math.PI / 4) / (Math.PI / 2) + i - 1), d = edge(a) * 0.84; taper(q, x + sin(a) * d, y + 0.03, z + cos(a) * d, R(0.05, 0.085), R(0.16, 0.42), { lit: R() < lit, halo: false }); }
}

// Wax at the foot of a pier: fingers of it cling to the shafts, it lies in folds over the base and the plinth, and runs out over the flags in round lobes
// from: how high the runs begin that feed it, down the hollows between the shafts. r, yaw: those of the pier; high: how far up it reaches, out: how far over the floor, in metres from the plinth
export function boot(q, x, y, z, r, yaw, { face = 0, half = 1.9, high = 1.15, out = 1, warm = 0.27, from = 0 } = {}) {
  const { X } = q, R = X.R, s0 = R(TAU), turn = (a) => Math.atan2(sin(a), cos(a)), N = max(48, min(90, round(r * 90))), sq = (a, k) => (k * r) / (Math.abs(cos(a - yaw)) ** 9 + Math.abs(sin(a - yaw)) ** 9) ** (1 / 9);
  const some = (n, w0, w1) => Array.from({ length: n }, (_, i) => [face + (((i + R(0.2, 0.8)) / n) * 2 - 1) * half * 0.85, R(0.35, 1), R(w0, w1)]), up = some(2 + round(half * 1.3), 0.24, 0.42), flat = some(2 + round(half * 1.5), 0.22, 0.42), sum = (L, a, k) => L.reduce((t, [b, h, w]) => max(t, h * Math.exp(-(Math.abs(turn(a - b) / w) ** k))), 0);
  X.grid(18, N, (_, u, i) => {
    const a = u * TAU, e = Math.abs(turn(a - face)) + 0.12 * sin(a * 4 + s0), on = max(0, min(1, (half * 1.08 - e) / (half * 0.3))), g = sum(up, a, 5), h = r * 1.05 + (high - r * 1.05) * g * min(1, on * 1.4), far = sq(a, 1.5) + on * (0.16 + out * (0.25 + 0.75 * sum(flat, a, 2.4)));
    const P = [[r * 1.1, h], [r * 1.18 + 0.02 + 0.07 * g, r * 0.3 + h * 0.68], [r * 1.2 + 0.04 + 0.08 * g, r * 0.98], [sq(a, 1.36) + 0.06, r * 0.68], [sq(a, 1.52) + 0.07, r * 0.4], [sq(a, 1.53) + 0.16, 0.1], [far * 0.92, 0.055], [far, -0.012]], k = min(6.999, (i / 18) * 7), j = Math.floor(k), f = k - j, m = (n) => { const [o, b, d, v] = [max(0, j - 1), j, j + 1, min(7, j + 2)].map((w) => P[w][n]); return b + 0.5 * f * (d - o + f * (2 * o - 5 * b + 4 * d - v + f * (3 * (b - d) + v - o))); };
    const lump = (0.05 * sin(a * 7 + s0 + k * 1.1) + 0.035 * sin(a * 13 - k * 1.7 + s0 * 2) + 0.03 * sin(k * 4 + a * 3)) * min(1, k / 2) * (k > 6.2 ? 0.2 : 1), d = m(0) + lump - (1 - on) ** 2 * 0.7 * r;
    return [x + sin(a) * d, y + (on > 0 ? m(1) + lump * 0.4 * on : m(1) * 0.9 - 0.06), z + cos(a) * d, warm * (0.75 + 0.35 * g + 0.25 * (k > 2.5 && k < 5 ? 1 : 0))];
  });
  if (from) for (const [b, k] of up) for (let i = 0; i < 2; i++) { const a = b + R(-0.2, 0.2), top = from * R(0.45, 1), low = high * 0.5 * k, w = R(0.07, 0.13) * (0.5 + 0.5 * r), s1 = R(TAU); X.strand(Array.from({ length: 10 }, (_, j) => { const t = j / 9, A = a + 0.05 * sin(t * 9 + s1) * t, d = r * 1.15 + 0.02; return [x + sin(A) * d, y + top + (low - top) * t, z + cos(A) * d]; }), (t) => w * (t < 0.02 ? 0.15 : 0.45 + 0.75 * t + 0.14 * sin(t * 21 + s1)), (t) => warm * (0.7 + 0.2 * t), 6); }
}

// Wax over an edge: a skin on top, a ragged curtain, long drips. (x, z) lies on the edge and n points outwards. drop: how far the longest hang
export function drip(q, x, y, z, n, w, { drop = 1.2, warm = 0.2, near = false, out = 0.09, deep = 0.32, each = 0.26, crest = false } = {}) {
  const { X } = q, R = X.R, t = [n[1], -n[0]], m = max(3, round(w / each)), main = R(-0.3, 0.3) * w, seed = R(TAU);
  // on a ledge: the stubs it came from, in the heap they left
  if (crest) { const yaw = Math.atan2(n[0], n[1]), at = (u, v) => [x + t[0] * u + n[0] * v, z + t[1] * u + n[1] * v], [a, b] = at(0, -deep * 0.45); mound(q, a, y - 0.02, b, w * 0.95, deep * 1.5, R(0.1, 0.2), { yaw }); for (let i = 0, k = 2 + (R(2) | 0); i < k; i++) { const [p, o] = at(((i + R(0.25, 0.75)) / k - 0.5) * w * 0.8, -deep * R(0.3, 0.6)); taper(q, p, y, o, R(0.05, 0.09), R(0.2, 0.55), { lit: R() < 0.45, halo: false }); } }
  // where it ran most it hangs lowest, and all of it has grown together at the root
  const runs = Array.from({ length: m }, (_, i) => { const u = ((i + R(0.15, 0.85)) / m - 0.5) * w * 0.9, f = 1 - 0.6 * min(1, Math.abs(u - main) / (w * 0.6)); return [u, drop * f * R(0.25, 1) * (R() < 0.3 ? 0.4 : 1), R(0.07, 0.15)]; });
  const side = (u) => sqrt(max(0, 1 - ((2 * u) / w) ** 4)), long = (u) => { let l = 0.06 + 0.025 * sin(u * 11 + seed); for (const [a, h, b] of runs) l += min(h * 0.62, 0.8) * Math.exp(-(((u - a) / b) ** 2)); return min(l, drop * 0.8 + 0.06) * side(u); };
  X.grid(7, max(8, round(w / (near ? 0.055 : 0.085))), (_, s, i) => {
    const u = (s - 0.5) * w, l = long(u), b = 0.03 * sin(u * 13 + seed) + 0.018 * sin(u * 31 + seed * 2), [v, h] = [[-deep * side(u) * (0.8 + b * 4), 0], [-deep * 0.5, 0.035], [out * 0.35, 0.05], [out * 0.95 + b * 0.4, -0.01], [out * 1.05 + b, -l * 0.35], [out * 0.9 + b, -l * 0.75], [out * 0.62 + b * 0.5, -l], [out * 0.2, -l * 0.9]][i];
    return [x + t[0] * u + n[0] * v, y + h + (i && i < 4 ? b * 0.7 : 0), z + t[1] * u + n[1] * v, warm * (i < 4 ? 1.5 : 1.15 - 0.05 * i)];
  });
  for (const [u, h, b] of runs) { if (h < 0.24) continue; const from = long(u) * 0.55, r = b * 0.58, d = out * 0.72; X.strand([0, 0.3, 0.6, 0.8, 0.91, 0.97, 1].map((k) => [x + t[0] * (u + 0.03 * sin(k * 4 + u * 9)) + n[0] * d, y - from - (h - from * 0.5) * k, z + t[1] * (u + 0.03 * sin(k * 4 + u * 9)) + n[1] * d]), (k) => r * (1.25 * (1 - k) ** 0.8 + 0.34 + (k > 0.85 && k < 0.99 ? 0.22 : 0)) * (k > 0.99 ? 0.15 : 1), warm, 6); }
}

// The wax of years over an edge. It clings to the stone as a thin uneven skin that leaves much of it bare, gathers into narrow runs of very
// different length, thick where most of it came down, and the longest end in drips as thin as a finger. (x, z) lies on the edge, n points outwards.
// face: the stone it runs down, [how far out, how deep below y] from the top; below the last of them it hangs free
export function fall(q, x, y, z, n, w, { drop = 2, out = 0.05, deep = 0.34, face = [[0, 0], [0, -0.3]], fine = 0.05 } = {}) {
  const { X } = q, R = X.R, t = [n[1], -n[0]], main = R(-0.3, 0.3) * w, seed = R(TAU), m = max(4, round(w * 3.2)), ss = (a, b, v) => { const k = max(0, min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  const runs = Array.from({ length: m }, (_, i) => { const near = i < m * 0.62, u = near ? main + (R() - R()) * w * 0.3 : R(-0.47, 0.47) * w, f = Math.exp(-(((u - main) / (w * 0.3)) ** 2)); return [max(-w * 0.47, min(w * 0.47, u)), drop * (0.1 + 0.9 * f * R(0.15, 1) ** 1.3 + 0.25 * R() ** 3), R(0.035, 0.085) * (1 + 0.5 * f)]; }); runs[0] = [main, drop, 0.1]; runs[1] = [main + w * R(0.1, 0.2) * (R() < 0.5 ? -1 : 1), drop * R(0.55, 0.85), 0.085];
  const side = (u) => sqrt(max(0, 1 - Math.abs((2 * u) / w) ** 4)), skin = (u) => { let l = 0.04 + 0.16 * drop ** 0.5 * max(0, 0.3 + 0.5 * sin(u * 3.1 + seed) + 0.35 * sin(u * 7.7 + seed * 2)), g = 0; for (const [a, h, b] of runs) { const d = Math.exp(-(((u - a) / (b * 1.5)) ** 2)); l = max(l, min(h * 0.72, 1.5) * d); g = max(g, d * min(1, 0.35 + h / drop)); } return [l * side(u) + 0.02, g * side(u)]; };
  const on = (Y) => { let v = face[0][0]; for (let i = 1; i < face.length; i++) { const [a, b] = face[i]; if (a > v || Y > b) continue; v = a; } for (let i = 1; i < face.length; i++) if (face[i][0] !== face[i - 1][0]) { const k = ss(face[i - 1][1] + 0.02, face[i - 1][1] - 0.16, Y); v = face[i - 1][0] + (face[i][0] - face[i - 1][0]) * k; } return v; };
  X.grid(11, max(14, round(w / fine)), (_, s, i) => {
    const u = (s - 0.5) * w, [l, g] = skin(u), b = 0.5 * sin(u * 23 + seed) + 0.5 * sin(u * 41 + i * 0.7 + seed), put = (v, h, k) => [x + t[0] * u + n[0] * v, y + h, z + t[1] * u + n[1] * v, k];
    if (i < 3) return put([-deep * side(u) * (0.75 + 0.2 * b), -deep * 0.4, face[0][0] + out * 0.5][i], [0, 0.035 + 0.02 * b + 0.05 * g, 0.03 + 0.03 * g][i], 2.34 + 0.3 * g);
    const k = (i - 3) / 8, Y = -l * k ** 1.1, thick = (0.018 + 0.085 * g + 0.012 * b) * (i > 10 ? 0.1 : 0.75 + 0.35 * sin(k * 6 + u * 5)); return put(on(Y) + out * (1 - 0.5 * k) + thick, Y, 2.14 + 0.5 * g + 0.06 * b - 0.1 * k);
  });
  // what runs on below the skin, down the same stone and then through the air
  for (const [u, h, b] of runs) { if (h < 0.3) continue; const from = min(h * 0.72, 1.5) * 0.55 * side(u), s = R(TAU), K = h > 1.2 ? 11 : 7, bead = R(0.55, 0.8), v = on(-from); X.strand(Array.from({ length: K + 1 }, (_, i) => { const k = i / K, Y = -from - (h - from) * k, o = (k < 0.5 ? on(Y) : max(on(Y), v - 0.05)) + out * 0.8, a = u + 0.035 * sin(k * 6 + s) * (1 - k * 0.5); return [x + t[0] * a + n[0] * o, y + Y, z + t[1] * a + n[1] * o]; }), (k) => b * (0.24 + 0.72 * (1 - k) ** 1.5 + 0.17 * Math.exp(-(((k - bead) / 0.07) ** 2)) + 0.1 * sin(k * 15 + s) * (1 - k)) * (k > 0.97 ? 0.12 : 1), (k) => 2.5 - 0.22 * k + 0.1 * sin(k * 15 + s), 5); }
}

// Wax that ran out over the flags and set there: low, dull and thick at its rim, one flow over another
export function puddle(q, x, y, z, r, yaw = 0) {
  const { X, c } = q, R = X.R; if (c.stain && c.lay.shapeOf(x, z) && Math.abs(c.lay.ground(x, z) - y) < 0.1) { c.stain(x, z, r * 1.1, y); return; } // on the floor it is painted: thin, with no edge (wax.js)
  if (c.lay.shapeOf(x, z)) while (r > 0.3 && [0, 1, 2, 3, 4, 5, 6, 7].some((i) => !c.lay.shapeOf(x + cos((i / 8) * TAU) * r, z + sin((i / 8) * TAU) * r))) r *= 0.8;
  for (let k = 0; k < 2; k++) {
    const s = R(TAU), f = r * (k ? 0.6 : 1), dx = k * R(-0.2, 0.2) * r, dz = k * R(-0.2, 0.2) * r, edge = (a) => f * (0.68 + 0.15 * sin(a * 2 + s) + 0.11 * sin(a * 3 + s * 2) + 0.07 * sin(a * 5 + s * 3));
    X.grid(4, 40, (_, u, i) => { const a = u * TAU, [t, h] = [[0, 0.03], [0.6, 0.032], [0.88, 0.046], [0.97, 0.034], [1, -0.01]][i], e = edge(a) * t, A = cos(a) * e + dx, B = sin(a) * e * 0.8 + dz; return [x + cos(yaw) * A + sin(yaw) * B, y + 0.012 + h * (1 + k * 0.8), z - sin(yaw) * A + cos(yaw) * B, 0.12 + 0.03 * k - (i > 2 ? 0.03 : 0)]; });
  }
}

// A row of candles along a ledge with the wax they have let down over its front. at(u, v): u along it, v outwards
export function shelfOf(q, at, y, n, L, { v = 0, lit = 0.8, each = 0.9, drop = 1, k = 1, light = 0.8, wax = 0.7, full = false } = {}) { // full: what hangs from it has run together (fall)
  const { X, group = 1 } = q, R = X.R; each *= group; k *= group ** 0.4; drop *= group ** 0.5; if (q.melts) each /= 1.6; // group: fewer and larger heaps
  for (let u = -L / 2 + R(0.2, 0.6); u < L / 2 - 0.15; u += each * R(0.7, 1.5)) {
    const [x, z] = at(u, v), many = q.melts ? heaps(x, z) : 0; if (q.melts && many < 0.4 && L > 3) continue; if (q.melts) { bulk(q, at, u, v, y, n, L, many, { lit, drop, k, light }); continue; }
    const m = 2 + (R(4) | 0) + round((group - 1) * 3); mound(q, x, y, z, 0.5 + m * 0.11, 0.42, 0.09 * k, { yaw: Math.atan2(n[0], n[1]) });
    // a large heap is highest in its middle
    for (let i = 0; i < m; i++) { const [a, b] = at(max(-L / 2 + 0.12, min(L / 2 - 0.12, u + (i - (m - 1) / 2) * 0.17 + R(-0.04, 0.04))), v + R(-0.1, 0.1)), r = R(0.045, 0.085) * k; taper(q, a, y + 0.02, b, r, R(0.16, 0.58) * k * (group > 2 ? 1.6 - (1.9 * Math.abs(i - (m - 1) / 2)) / m : 1), { lit: R() < lit, halo: i === 0 && lit > 0.3 }); }
    if (R() < wax && full) { const [a, b] = at(u, v + 0.2); fall(q, a, y + 0.012, b, n, 0.7 + m * 0.2 * group, { drop: drop * R(0.5, 1) }); } else if (!full && R() < wax) { const [a, b] = at(u, v + 0.2); drip(q, a, y + 0.012, b, n, 0.55 + m * 0.16 * group, { drop: drop * R(0.5, 1.2), warm: lit > 0.3 ? 0.17 : 0.08 }); }
    if (light && R() < 0.55 && lit > 0.3) glow(q, x + n[0] * 0.3, y + 0.5, z + n[1] * 0.3, light, 4, 1.7);
  }
}
// One heap on a ledge for q.melts. many: how large it is. The large ones have let down a mass of wax over the front, the small ones next to nothing
function bulk(q, at, u, v, y, n, L, many, { lit, drop, k, light }) {
  const { X } = q, R = X.R, g = max(0, min(1, (many - 0.4) / 0.35)), m = 4 + round(10 * g), w = min(L * 0.9, 0.8 + 2 * g), yaw = Math.atan2(n[0], n[1]), c = max(-L / 2 + w * 0.45, min(L / 2 - w * 0.45, u)), [x, z] = at(c, v), K = k * (0.85 + 0.5 * g); mound(q, x, y, z, w * 1.1, 0.5, (0.08 + 0.2 * g) * k, { yaw, heat: 0.28 });
  for (let i = 0; i < m; i++) { const e = ((i + R(0.2, 0.8)) / m) * 2 - 1, [a, b] = at(c + e * w * 0.46, v + R(-0.14, 0.14)); taper(q, a, y + 0.02, b, R(0.05, 0.09) * K, (R(0.14, 0.4) + 0.5 * R() * (1 - e * e) * (0.4 + g)) * K, { lit: R() < lit, halo: i % 3 === 0 && lit > 0.3 }); }
  const [a, b] = at(c, v + 0.2); if (g > 0.45) fall(q, a, y + 0.012, b, n, w * R(0.7, 1), { drop: drop * R(0.5, 1.15) }); else if (R() < 0.45) drip(q, a, y + 0.012, b, n, w * 0.6, { drop: drop * R(0.15, 0.4), warm: 0.24 });
  if (light && lit > 0.3 && R() < 0.35 + 0.5 * g) glow(q, x + n[0] * 0.3, y + 0.5, z + n[1] * 0.3, light * (0.7 + 0.5 * g), 4.4, 1.5 + 0.6 * g);
}
