// Shapes that both heroes of ../arrival.js are cut from.
const { sin, cos, PI } = Math;
// A band round the head of an arch, standing out of a wall from z0 to z1. stones: cut into that many blocks, each a little proud, or 0
export function sweepBand(k, f, x, y, r, w, z0, z1, c, stones = 0, a0 = -90, a1 = 90) {
  const { V } = f, N = stones || 18, P = (t, q, z) => V(x + sin(t) * q, y + cos(t) * q, z);
  if (!stones) { const T = Array.from({ length: N + 1 }, (_, i) => ((a0 + ((a1 - a0) * i) / N) * PI) / 180); for (const [q0, y0, q1, y1] of [[r, z0, r, z1], [r, z1, r - w, z1], [r - w, z1, r - w, z0]]) k.sheet(T.map((t) => [P(t, q0, y0), P(t, q1, y1)]), c, { flip: true, along: true }); return; }
  for (let i = 0; i < N; i++) {
    const g = 0.006 / r, t0 = ((a0 + ((a1 - a0) * i) / N) * PI) / 180 + g, t1 = ((a0 + ((a1 - a0) * (i + 1)) / N) * PI) / 180 - g, key = i === (N - 1) / 2, o = key ? 0.12 : 0.02 * ((i * 7) % 3), e = key ? 0.05 : 0;
    k.prism([P(t0, r - w - e, z0), P(t1, r - w - e, z0), P(t1, r + o, z0), P(t0, r + o, z0)], [P(t0, r - w - e, z1 + o * 0.4), P(t1, r - w - e, z1 + o * 0.4), P(t1, r + o, z1 + o * 0.4), P(t0, r + o, z1 + o * 0.4)], c, { b: 0.025 });
  }
}

// The vaulting between two brackets. o: { wall: where the wall stands, lip: how far the eaves hang out, cap: where the brackets spring, eave: how high they reach }
// cove: how far out and how high it has come at t, from a springing at y0
export const cove = (o, t, y0 = o.cap) => [o.wall + (o.lip - o.wall) * (1 - cos((t * PI) / 2)), y0 + (o.eave - y0) * sin((t * PI) / 2)];
// One bay from x0 to x1 with an arch of radius r in the wall, sprung from y0: the wall over it leans out into the straight edge of the eaves
export function vault(k, f, o, x0, x1, r, y0, { wall, stone, iron, stones = 13, n = 18 }) {
  const { V } = f, c = (x0 + x1) / 2, h = (x1 - x0) / 2, arch = (s) => { const u = s * h; return Math.abs(u) < r ? y0 + Math.sqrt(r * r - u * u) : y0; };
  // its courses are counted down from the eaves along the curve of every column, so that they lie level and are nowhere drawn out
  const foot = Array.from({ length: n + 1 }, (_, j) => Math.max(o.cap - 0.05, arch(-1 + (2 * j) / n) + 0.34)), down = foot.map((y) => { const d = Array(9).fill(0); for (let i = 7; i >= 0; i--) { const [a, b] = cove(o, i / 8, y), [e, g] = cove(o, (i + 1) / 8, y); d[i] = d[i + 1] + Math.hypot(e - a, g - b); } return d; });
  k.sheet(Array.from({ length: 9 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { const s = -1 + (2 * j) / n, [z, y] = cove(o, i / 8, Math.max(o.cap - 0.05, arch(s) + 0.34)); return V(c + s * h, y, z); })), wall, { flip: true, tone: (t) => 1 - 0.36 * t, uv: (i, j) => [(-1 + (2 * j) / n) * h, -down[j][i]] });
  sweepBand(k, f, c, y0, r + 0.36, 0.36, o.wall - 0.1, o.wall + 0.16, stone, stones); if (iron) sweepBand(k, f, c, y0, r + 0.06, 0.16, o.wall, o.wall + 0.26, iron, 0);
}
// the side of an end bracket, closed with stone up to its curve. s: which way it looks
export function cheek(k, f, o, x, s, c, face) { const { V } = f, P = Array.from({ length: 11 }, (_, i) => { const [z, y] = cove(o, i / 10); return V(x, y - 0.05, z + 0.5 - 0.5 * (i / 10)); }), hub = V(x, o.eave, o.wall - 0.1); P.push(V(x, o.eave, o.lip)); P.unshift(V(x, o.cap - 0.3, o.wall - 0.1)); for (let i = 1; i < P.length; i++) for (const e of [1, -1]) face(k, [hub, P[i - 1], P[i]], [f.u[0] * s * e, 0, f.u[2] * s * e], c, e > 0 ? 0.8 : 0.55); }
