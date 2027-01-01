// What lies between the round floor of a hall and its walls: a ring of wedges about the medallion, slabs worn pale by feet from there to every way out,
// bands of long stones to the corners, and in every other field between them small dark lozenges instead of flags. Here and there stones have sunk or
// gone. All of it is flat and quiet: the medallion stays the strongest thing, and a warning on the floor of a fight stands out.
import { T, TAU, rng } from '../../gfx.js';
import { INK } from './materials.js';
import { drawnIn } from './patterns.js';

const { sin, cos, PI, abs, max, min, round, hypot, floor, ceil } = Math, SIDES = [-1, 1];
// the cells of the picture of stones (materials.js): [left, top, width, height] in quarters of it
const CELL = { plain: [[0, 0, 1, 1], [1, 0, 1, 1], [2, 0, 1, 1], [3, 0, 1, 1]], broken: [[0, 1, 1, 1], [1, 1, 1, 1], [2, 1, 1, 1], [3, 1, 1, 1]], long: [[0, 2, 2, 1], [2, 2, 2, 1]], bed: [[0, 3, 1, 1], [1, 3, 1, 1]], board: [[2, 3, 2, 0.25], [2, 3.25, 2, 0.25], [2, 3.5, 2, 0.25], [2, 3.75, 2, 0.25]] };

// a half plane [a, b, c]: inside is a x + b z + c >= 0. Corners are [x, z, u, v]
const side = (P, [a, b, c]) => { const out = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], d = a * p[0] + b * p[1] + c, e = a * q[0] + b * q[1] + c; if (d >= 0) out.push(p); if ((d > 0 && e < 0) || (d < 0 && e > 0)) { const t = d / (d - e); out.push(p.map((v, k) => v + (q[k] - v) * t)); } }); return out; };
const planes = (Q) => { const m = Q.reduce((t, p) => [t[0] + p[0] / Q.length, t[1] + p[1] / Q.length], [0, 0]); return Q.map((p, i) => { const q = Q[(i + 1) % Q.length], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; let a = -(q[1] - p[1]) / l, b = (q[0] - p[0]) / l, c = -(a * p[0] + b * p[1]); if (a * m[0] + b * m[1] + c < 0) { a = -a; b = -b; c = -c; } return [a, b, c]; }); };
const within = (P, H) => H.reduce((o, h) => (o.length > 2 ? side(o, h) : []), P);
// what is left of P outside the shape H
const without = (P, H) => { const out = []; for (const h of H) { const o = side(P, h.map((v) => -v)); if (o.length > 2) out.push(o); P = side(P, h); if (P.length < 3) break; } return out; };
const noise = (x, z, s) => { const h = (i, j) => { const v = sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - floor(v); }, i = floor(x), j = floor(z), u = x - i, v = z - j, f = u * u * (3 - 2 * u), g = v * v * (3 - 2 * v); return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g; };

// p: the hall. disc: its round floor { x, z, r, far }, or nothing. ways: the gaps in its outline, or strips of floor that are known already, [from, to, width]. from: where the ring of wedges ends
// panels: [angle, how far out its middle is, length, width] of a floor of boards, for a hall with works under it
export function pave(w, p, { disc, ways, from, coat, panels = [] }) {
  const O = p.outline, R = rng(round(abs(p.x) * 3 + abs(p.z) * 11) + 7), C = [p.x, p.z], V = [], K = [], U = [], y = p.y + 0.002, seed = R(90);
  const room = planes(drawnIn(O, 2.5, C)), rim = planes(drawnIn(O, 0, C)), cut = [], tint = (k) => INK[k];
  const put = (P, ink, k) => { for (let i = 1; i < P.length - 1; i++) { const [a, b, d] = [P[0], P[i], P[i + 1]], n = (b[1] - a[1]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[1] - a[1]); if (abs(n) < 1e-5) continue; for (const q of n > 0 ? [a, b, d] : [a, d, b]) { V.push(q[0], y, q[1]); U.push(q[2], 1 - q[3]); K.push(ink[0] * k, ink[1] * k, ink[2] * k); } } };
  // one stone, a to d its corners in order. area: what it must lie in
  const stone = (Q, kind, tone, { area = room, ink = [1, 1, 1], skip = cut, old = 1 } = {}) => {
    const mx = (Q[0][0] + Q[2][0]) / 2, mz = (Q[0][1] + Q[2][1]) / 2, a = noise(mx / 7, mz / 7, seed), b = noise(mx / 4.6 + 9, mz / 4.6, seed + 3) * old; let k = tone * R(0.86, 1.13) * (0.82 + 0.36 * a), c = kind;
    if (kind !== 'board') { if (b > 0.79 && R() < 0.6) { c = 'bed'; k = 1.05 * (0.8 + 0.4 * a); } else if (b > 0.62 || R() < 0.1) c = kind === 'long' ? 'long' : 'broken'; }
    const L = CELL[c], [u, v, s, t] = L[R(L.length) | 0], f = R() < 0.5, g = R() < 0.5, e = 0.006, at = (i, j) => [(u + e + (f ? 1 - i : i) * (s - 2 * e)) / 4, (v + e + (g ? 1 - j : j) * (t - 2 * e)) / 4], quad = Q.map((q, i) => [...q, ...at(i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0)]);
    let parts = [within(quad, area)].filter((P) => P.length > 2); for (const h of skip) parts = parts.flatMap((P) => without(P, h)); for (const P of parts) put(P, ink, k);
  };
  // rows of stones on a strip from a to b, w wide; n of them across
  const strip = (a, b, wide, n, long, kind, tone, more) => { const L = hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.4) return; const d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], at = (t, s) => [a[0] + d[0] * t - d[1] * s, a[1] + d[1] * t + d[0] * s]; for (let i = 0; i < n; i++) { const s0 = (i / n - 0.5) * wide, s1 = ((i + 1) / n - 0.5) * wide; let t = -R(long * 0.7) * (n > 1); while (t < L - 0.02) { let l = long * R(0.72, 1.3); if (L - t - l < long * 0.4) l = L - t; stone([at(max(0, t), s0), at(t + l, s0), at(t + l, s1), at(max(0, t), s1)], kind, tone * (n > 2 && i && i < n - 1 ? 1.1 : 1), more); t += l; } } };
  const box = (a, b, wide) => { const L = hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(-(b[1] - a[1]) / L) * wide * 0.5, ((b[0] - a[0]) / L) * wide * 0.5]; return planes([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]); };
  const ring = (r1, r0, n, kind, tone) => { const off = R(TAU); for (let i = 0; i < n; i++) { const a = off + (i / n) * TAU, b = off + ((i + 1) / n) * TAU, at = (r, t) => [p.x + cos(t) * r, p.z + sin(t) * r]; stone([at(r1, a), at(r1, b), at(r0, b), at(r0, a)], kind, typeof tone === 'function' ? tone(i) : tone, { skip: [], old: 0.9 }); } };
  // about the medallion: wedges, dark ones and wine-red ones by turns, in a pale course
  if (from) { const edge = from - 0.62; ring(from, edge, round(from * 2.6), 'long', 1.16); for (let r = edge; r > disc.r * 0.88; r -= 1.35) ring(r, max(r - 1.35, disc.r * 0.84), round((r * TAU) / 1.9), 'plain', (i) => (i % 2 ? 0.76 : 0.92)); }
  const start = (a, r) => { const l = hypot(a[0] - p.x, a[1] - p.z) || 1; return [p.x + ((a[0] - p.x) / l) * r, p.z + ((a[1] - p.z) / l) * r]; }, wheel = from ? (P) => { const m = P.reduce((t, q) => [t[0] + q[0] / P.length, t[1] + q[1] / P.length], [0, 0]), l = hypot(m[0] - p.x, m[1] - p.z) || 1, n = [(m[0] - p.x) / l, (m[1] - p.z) / l]; return [n[0], n[1], -(n[0] * p.x + n[1] * p.z) - from]; } : null;
  const wayOut = []; for (const e of ways) { if (Array.isArray(e)) { wayOut.push(e); continue; } if (e.L < 2.6) continue; const end = [e.x, e.z], a = from ? start(end, from - 0.02) : start(end, 0), wide = min(e.L - 0.6, 3.2); if (hypot(end[0] - a[0], end[1] - a[1]) < 1.6) continue; wayOut.push([a, end, wide]); }
  for (const [a, b, wide] of wayOut) { strip(a, b, wide, 3, 1.9, 'plain', 1.14, { area: rim }); cut.push(box(a, b, wide)); }
  for (const [deg, far, l, wide] of panels) { const d = [cos((deg * PI) / 180), sin((deg * PI) / 180)], a = [p.x + d[0] * (far - l / 2), p.z + d[1] * (far - l / 2)], b = [p.x + d[0] * (far + l / 2), p.z + d[1] * (far + l / 2)], more = { ink: [1.5, 0.86, 0.52] }; for (const s of SIDES) { const o = (q) => [q[0] - d[1] * s * (wide / 2 + 0.2), q[1] + d[0] * s * (wide / 2 + 0.2)]; strip(o(a), o(b), 0.4, 1, 2.1, 'long', 1.1); } strip(a, b, wide, round(wide / 0.42), 3.6, 'board', 0.8, more); cut.push(box(a, b, wide + 0.8)); }
  // the corners of the floor, without those that only break a long side
  const I = drawnIn(O, 2.5, C), far = I.filter((q, i) => { const a = I[(i + I.length - 1) % I.length], b = I[(i + 1) % I.length], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]]; return abs(u[0] * v[1] - u[1] * v[0]) > 0.2 * hypot(...u) * hypot(...v); });
  // a course of long pale stones along the walls, between two lines of gold
  { const A = drawnIn(O, 1.84, C), B = drawnIn(O, 2.38, C); A.forEach((a, i) => { const j = (i + 1) % A.length, q = [(a[0] + B[i][0]) / 2, (a[1] + B[i][1]) / 2], z = [(A[j][0] + B[j][0]) / 2, (A[j][1] + B[j][1]) / 2]; strip(q, z, 0.54, 1, 1.7, 'long', 1.1, { area: rim }); }); }
  if (!from || far.length > 13) { patches(); done(); return; }
  for (const q of far) { const a = start(q, from - 0.02); if (hypot(a[0] - q[0], a[1] - q[1]) < 1.5 || hypot(q[0] - p.x, q[1] - p.z) < from) continue; strip(a, q, 0.86, 2, 1.5, 'long', 1.06); cut.push(box(a, q, 0.86)); }
  // every other field, the small ones left out of the count
  let on = far.length > 4 || Math.abs(I[1][0] - I[0][0]) < 1 ? 1 : 0; far.forEach((a, i) => { const b = far[(i + 1) % far.length], l = hypot(b[0] - a[0], b[1] - a[1]), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (l < 4) return; on = 1 - on; if (on) return; const field = planes([C, a, b]), s = 1.24, t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [t[1], -t[0]], deep = abs((p.x - a[0]) * n[0] + (p.z - a[1]) * n[1]), at = (u, v) => [mid[0] + (t[0] * (u - v) + n[0] * (u + v)) * s * 0.7071, mid[1] + (t[1] * (u - v) + n[1] * (u + v)) * s * 0.7071], m = ceil((l / 2 + deep) / s * 1.5);
    for (let u = -m; u < m; u++) for (let v = -m; v < m; v++) { const Q = [at(u, v), at(u + 1, v), at(u + 1, v + 1), at(u, v + 1)], q = at(u + 0.5, v + 0.5); if (hypot(q[0] - p.x, q[1] - p.z) < from - s || !room.every((h) => h[0] * q[0] + h[1] * q[1] + h[2] > -s) || !field.every((h) => h[0] * q[0] + h[1] * q[1] + h[2] > -s)) continue; stone(Q, 'plain', (u + v) % 2 ? 0.74 : 0.96, { area: [...field, wheel([q]), ...room] }); } cut.push(field); });
  patches(); done();
  // where the flags had gone somebody has set small stones, in no order
  function patches() { const X = O.map((q) => q[0]), Z = O.map((q) => q[1]), n = round(((max(...X) - min(...X)) * (max(...Z) - min(...Z))) / 420) + 1; for (let i = 0, t = 0; i < n && t < 60; t++) { const r = R(2.1, 3.7), x = R(min(...X), max(...X)), z = R(min(...Z), max(...Z)); if (!room.every((h) => h[0] * x + h[1] * z + h[2] > r * 0.5) || (from ? hypot(x - p.x, z - p.z) < from + r * 0.7 : false)) continue; i++; const s = 0.66, a = R(TAU), d = [cos(a), sin(a)], m = ceil(r / s) + 1;
    for (let u = -m; u <= m; u++) for (let v = -m; v <= m; v++) { const q = (e, f) => { const g = (u + e) * s + sin((v + f) * 2.1 + i) * 0.1, h = (v + f) * s + sin((u + e) * 1.7 + i) * 0.1; return [x + d[0] * g - d[1] * h, z + d[1] * g + d[0] * h]; }, c = q(0.5, 0.5), e = hypot(c[0] - x, (c[1] - z) * 1.25) / r; if (e > 0.78 + 0.34 * noise(c[0] * 0.7, c[1] * 0.7, i + seed)) continue; stone([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], 'plain', 0.7 + 0.16 * R(), { old: 0.95, area: from ? [...room, wheel([c])] : room }); } } }
  function done() { if (!V.length) return; const g = new T.BufferGeometry(), N = new Float32Array(V.length); for (let i = 1; i < N.length; i += 3) N[i] = 1; g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); const m = new T.Mesh(g, coat); m.receiveShadow = true; m.name = 'paving'; w.g.add(m); }
}
