// Shapes on the ground for the painted stages of the Court of Hours: outlines are [[x, z], ...] in metres.
import { area } from '../hall_edges.js';

const { sin, cos, PI, min, hypot } = Math, TAU = PI * 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i));

// a convex outline moved inwards by d on every side
export function shrink(P, d) {
  const n = P.length, L = P.map(([x, z], i) => { const [u, v] = P[(i + 1) % n], l = hypot(u - x, v - z), a = -(v - z) / l, b = (u - x) / l; return [a, b, a * x + b * z + d * (area(P) > 0 ? 1 : -1)]; });
  return L.map((q, i) => { const p = L[(i + n - 1) % n], k = p[0] * q[1] - p[1] * q[0]; return [(p[2] * q[1] - p[1] * q[2]) / k, (p[0] * q[2] - p[2] * q[0]) / k]; });
}
export const depthIn = (P, x, z) => { const s = area(P) > 0 ? 1 : -1; let d = Infinity; for (let i = 0; i < P.length; i++) { const [a, b] = P[i], [u, v] = P[(i + 1) % P.length], l = hypot(u - a, v - b); d = min(d, (s * ((u - a) * (z - b) - (v - b) * (x - a))) / l); } return d; };
// n sides of a round floor; d: from the middle to the sides
export const ngon = (n, d, x = 0, z = 0, turn = 0) => times(n, (i) => { const a = ((i + 0.5) / n) * TAU + turn, r = d / cos(PI / n); return [x + sin(a) * r, z - cos(a) * r]; });
export const boxOf = (x, z, w, d, yaw = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = (a * w) / 2, v = (b * d) / 2; return [x + u * cos(yaw) + v * sin(yaw), z - u * sin(yaw) + v * cos(yaw)]; });

// The floor falls inside every sunk polygon o.sink = [{ P, y, run }], by steps as wide as run / n
export const sunken = (base, sink = []) => (x, z) => { let y = base(x, z); for (const s of sink) { const d = depthIn(s.P, x, z); if (d > 0) y += (s.y - y) * min(1, d / (s.run || 0.01)); } return y; };

// The outline that several straight sides leave between them: [degrees the side faces, metres from (x, z)], 0 facing south, 90 east, as in o.poly
export function cut(sides, x = 0, z = 0) { const S = [...sides].sort((a, b) => a[0] - b[0]).map(([a, d]) => [sin((a * PI) / 180), cos((a * PI) / 180), d]); return S.map((p, i) => { const q = S[(i + 1) % S.length], k = p[0] * q[1] - p[1] * q[0]; return [x + (p[2] * q[1] - p[1] * q[2]) / k, z + (p[0] * q[2] - p[2] * q[0]) / k]; }).reverse(); }
