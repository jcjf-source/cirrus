// Gold let into the floors: a border that follows the walls of a hall, rings at its corners, and lines that run in from them towards the fight
import { INK } from './materials.js';
import { vec } from './bench.js';

const { hypot, abs, cos, sin, PI, max, min } = Math;

// the outline drawn in by d on every side
export function drawnIn(O, d, [cx, cz]) {
  const L = O.map((a, i) => { const b = O[(i + 1) % O.length], t = [b[0] - a[0], b[1] - a[1]], l = hypot(...t) || 1; let n = [-t[1] / l, t[0] / l]; if ((cx - a[0]) * n[0] + (cz - a[1]) * n[1] < 0) n = n.map((v) => -v); return { p: [a[0] + n[0] * d, a[1] + n[1] * d], t: [t[0] / l, t[1] / l] }; });
  return L.map((b, i) => { const a = L[(i + L.length - 1) % L.length], k = a.t[0] * b.t[1] - a.t[1] * b.t[0]; if (abs(k) < 1e-3) return b.p; const s = ((b.p[0] - a.p[0]) * b.t[1] - (b.p[1] - a.p[1]) * b.t[0]) / k; return [a.p[0] + a.t[0] * s, a.p[1] + a.t[1] * s]; });
}
// O: the corners of the floor. from: how far from the middle the lines stop. broad: a hall with a round floor in it. wheel: how large the ring of wedges
// is that lies about that (paving.js); the lines end in the ring of gold round it. ways: lines that run from there to the ways out, [from, to, how far apart]
export function goldwork(B, { O, x, z, y, from, broad, wheel, ways = [] }) {
  if (B.S.fit || O.length < 3) return; const c = [x, z], h = y + 0.03;
  const quad = (a, b, d, e, ink) => { const q = [a, b, d, e], P = q.flatMap(([u, v]) => [u, h, v]), up = vec.cross(vec.sub([b[0], 0, b[1]], [a[0], 0, a[1]]), vec.sub([d[0], 0, d[1]], [a[0], 0, a[1]]))[1] > 0; B.push('inlaid', ink, P, [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2], q.flat(), { jit: 0.12 }); };
  const line = (a, b, w, ink = INK.brass) => { const t = [b[0] - a[0], b[1] - a[1]], l = hypot(...t); if (l < 0.3) return; const n = [(-t[1] / l) * w * 0.5, (t[0] / l) * w * 0.5]; quad([a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]], ink); };
  const ring = ([u, v], r, w, ink = INK.gold, n = 18) => { for (let i = 0; i < n; i++) { const p = (k, e) => [u + cos(((i + k) / n) * 2 * PI) * e, v + sin(((i + k) / n) * 2 * PI) * e]; quad(p(0, r), p(1, r), p(1, r - w), p(0, r - w), ink); } };
  const shut = (P, w, ink) => P.forEach((p, i) => line(p, P[(i + 1) % P.length], w, ink)), far = min(...O.map(([u, v]) => hypot(u - x, v - z))); if (far < 5) return;
  shut(drawnIn(O, 1.75, c), 0.16); if (!broad) return; if (wheel) { from = wheel - 0.6; for (const [r, w] of [[wheel + 0.05, 0.16], [wheel - 0.6, 0.07]]) ring(c, r, w, r > wheel ? INK.brass : INK.gold, 120); }
  for (const [a, b, wide] of ways) { const l = hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / l) * wide * 0.5, ((b[0] - a[0]) / l) * wide * 0.5]; for (const s of [-1, 1]) line([a[0] + n[0] * s, a[1] + n[1] * s], [b[0] + n[0] * s, b[1] + n[1] * s], 0.12); }
  const I = drawnIn(O, 2.45, c), inward = (p, r) => { const t = [x - p[0], z - p[1]], l = hypot(...t); return [x - (t[0] / l) * r, z - (t[1] / l) * r]; }; shut(I, 0.07, INK.gold);
  I.forEach((p, i) => { const b = I[(i + 1) % I.length], l = hypot(b[0] - p[0], b[1] - p[1]), n = max(1, Math.round(l / 9)); if (l < 3) return; const at = (t) => [p[0] + (b[0] - p[0]) * t, p[1] + (b[1] - p[1]) * t]; if (O.length < 14) { ring(p, 0.62, 0.1); if (hypot(p[0] - x, p[1] - z) > from + 2) { const e = inward(p, from + 0.6), q = [p[0] + (x - p[0]) * (0.62 / hypot(x - p[0], z - p[1])), p[1] + (z - p[1]) * (0.62 / hypot(x - p[0], z - p[1]))]; line(q, e, 0.09); } }
    for (let j = 0; j < n; j++) { const a = at(j / n), m = at((j + 0.5) / n), e = at((j + 1) / n), k = hypot(m[0] - x, m[1] - z); if (k < from + 1.5) continue; const tip = inward(m, max(from + 0.5, k - 3.4)); // two curves that meet in a point, as in a window
      for (const s of [a, e]) { let o = s; for (let i_ = 1; i_ <= 6; i_++) { const t = i_ / 6, u = [0, 1].map((v) => (1 - t) ** 2 * s[v] + 2 * t * (1 - t) * (s[v] * 0.45 + tip[v] * 0.55 + (tip[v] - m[v]) * 0.42) + t * t * tip[v]); line(o, u, 0.08); o = u; } } ring(tip, 0.34, 0.08); } });
}
