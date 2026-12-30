// The candles of the Vigil and all the wax that ran from them. There are thousands, so a small one is a few dozen triangles, a cluster
// shares one glow and one pool of light, and only the wax near the hero has long drips of its own.
import { TAU } from '../../gfx.js';

const { sin, cos, sqrt, max, min, round, hypot } = Math;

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
  if (spill) c.spill(x, z, spill, y - c.base);
}

// Wax over an edge: a skin on top, a ragged curtain, long drips. (x, z) lies on the edge and n points outwards. drop: how far the longest hang
export function drip(q, x, y, z, n, w, { drop = 1.2, warm = 0.14, near = false, out = 0.09, deep = 0.32, each = 0.26 } = {}) {
  const { X } = q, R = X.R, m = max(3, round(w / each)), main = R(-0.3, 0.3) * w;
  const spikes = Array.from({ length: m }, (_, i) => { const u = ((i + R(0.2, 0.8)) / m - 0.5) * w * 0.92, f = 1 - 0.62 * min(1, Math.abs(u - main) / (w * 0.6)); return [u, drop * f * R(0.35, 1), R(0.035, 0.085)]; });
  X.run(x, y, z, n, w, spikes, { out, deep, h: warm, skin: 0.05, wide: 0.13, join: near ? 0.62 : 0.5, cap: drop * 0.62 });
}

// A row of candles along a ledge with the wax they have let down over its front. at(u, v): u along it, v outwards
export function shelfOf(q, at, y, n, L, { v = 0, lit = 0.8, each = 0.9, drop = 1, k = 1, light = 0.8, wax = 0.7 } = {}) {
  const { X } = q, R = X.R;
  for (let u = -L / 2 + R(0.2, 0.6); u < L / 2 - 0.15; u += each * R(0.7, 1.5)) {
    const [x, z] = at(u, v), m = 2 + (R(4) | 0); mound(q, x, y, z, 0.5 + m * 0.11, 0.42, 0.09 * k, { yaw: Math.atan2(n[0], n[1]) });
    for (let i = 0; i < m; i++) { const [a, b] = at(u + (i - (m - 1) / 2) * 0.17 + R(-0.04, 0.04), v + R(-0.1, 0.1)), r = R(0.045, 0.085) * k; taper(q, a, y + 0.02, b, r, R(0.16, 0.58) * k, { lit: R() < lit, halo: i === 0 && lit > 0.3 }); }
    if (R() < wax) { const [a, b] = at(u, v + 0.2); drip(q, a, y + 0.012, b, n, 0.55 + m * 0.16, { drop: drop * R(0.5, 1.2), warm: lit > 0.3 ? 0.17 : 0.08 }); }
    if (light && R() < 0.55 && lit > 0.3) glow(q, x + n[0] * 0.3, y + 0.5, z + n[1] * 0.3, light, 4, 1.7);
  }
}
