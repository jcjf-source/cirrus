// Floors, bridges and the stone under them. The grey deck has already run, silently: what is walked on comes from the plan alone.
import { INK } from './materials.js';
import { at, angle, len, lerp, box2, sides, E } from '../craft.js';
import { wood, moulded, strap } from './kit.js';
import { pick } from './bench.js';

const { min, max, abs, round, ceil, sqrt, sin, cos, PI, hypot } = Math;
export const WATER = -5; // where the ink stands
const point = (q) => [q.x, q.y];

// a convex outline drawn in by d on every side
export function inset(P, d) {
  const n = P.length, o = [0, 1].map((i) => P.reduce((s, p) => s + p[i], 0) / n), L = P.map((p, i) => { const q = P[(i + 1) % n], l = len(p, q) || 1; let N = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; if ((o[0] - p[0]) * N[0] + (o[1] - p[1]) * N[1] < 0) N = [-N[0], -N[1]]; return { p: [p[0] + N[0] * d, p[1] + N[1] * d], u: [(q[0] - p[0]) / l, (q[1] - p[1]) / l] }; });
  return L.map((b, i) => { const a = L[(i + n - 1) % n], D = a.u[0] * b.u[1] - a.u[1] * b.u[0]; if (abs(D) < 1e-4) return b.p; const t = ((b.p[0] - a.p[0]) * b.u[1] - (b.p[1] - a.p[1]) * b.u[0]) / D; return [a.p[0] + a.u[0] * t, a.p[1] + a.u[1] * t]; });
}
// the strip between an outline and the same drawn in, mitred at its corners
function border(k, P, d0, d1, y, c, h = 0.012) { const A = inset(P, d0), B = inset(P, d1); for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; k.slab([A[i], A[j], B[j], B[i]], y, h, c); } }
// Everything along the edges of a floor stands out from its middle
const outward = (o, p, q) => { const a = angle(p, q), m = lerp(p, q, 0.5), v = at(m, a, 0, 1); return (v[0] - m[0]) * (m[0] - o[0]) + (v[1] - m[1]) * (m[1] - o[1]) > 0 ? [p, q] : [q, p]; };

const TURNED = [[0.045, 0], [0.045, 0.06], [0.026, 0.1], [0.05, 0.22], [0.056, 0.3], [0.03, 0.46], [0.024, 0.52], [0.04, 0.56], [0.024, 0.6], [0.036, 0.68], [0.045, 0.7], [0.045, 0.76]];
// A turned balustrade from p to q. y: the height of the floor at a place. The posts stand at both its ends
export function balustrade(k, p, q, { y = () => 0, h = 1.05, w = 1 } = {}) {
  const S = wood(k), d = len(p, q), a = angle(p, q); if (d < 0.16) return; const n = max(1, round(d / 3.6)), Y = (t) => y(lerp(p, q, t)), w3 = (t, e) => { const s = lerp(p, q, t); return [s[0], k.y + Y(t) + e, s[1]]; };
  const line = (e, W, H, c) => k.bar3(w3(0, e), w3(1, e), W, H, c); line(0.1, 0.2, 0.09, S.cap); line(h - 0.13, 0.13, 0.06, S.cap); line(h - 0.06, 0.22, 0.08, S.trim);
  for (let i = 0; i <= n; i++) { const s = lerp(p, q, min(1 - 0.08 / d, max(0.08 / d, i / n))), e = Y(i / n); k.box(s, 0.3 * w, 0.3 * w, e, h + 0.02, S.post, a); moulded(k, s, 0.3 * w, 0.3 * w, a, e, [[0, 0.05], [0.16, 0.05], [0.2, 0.01]], S.foot); moulded(k, s, 0.3 * w, 0.3 * w, a, e + h, [[0, 0.05], [0.07, 0.06], [0.16, -0.07]], S.cap); }
  const c = max(1, round((d - 0.3) / 0.44)); for (let i = 0; i < c; i++) { const t = (0.15 + ((i + 0.5) * (d - 0.3)) / c) / d; if (abs(t * n - round(t * n)) * d / n < 0.2) continue; const H = h - 0.3; k.lathe(lerp(p, q, t), Y(t) + 0.14, TURNED.map(([r, e]) => [r * 1.12, (e / 0.76) * H]), S.post, { n: 7 }); }
}
function wall(k, l, r, o) { // from the edge of the floor down into the ink
  const S = wood(k), [p, q] = outward(o, l, r), d = len(p, q), a = angle(p, q); if (d < 0.05) return; const drop = k.y - WATER + 0.3, A = (u, v) => at(p, a, u, v), P = (u, v, e) => { const [x, z] = A(u, v); return [x, k.y + e, z]; };
  k.polygon([P(0, -0.35, -drop), P(d, -0.35, -drop), P(d, -0.35, -0.5), P(0, -0.35, -0.5)], S.wall, 0.95); // the stone
  k.mould(p, q, -1.22, [[-0.35, 0], [-0.12, 0.06], [-0.12, 0.3], [-0.2, 0.36], [-0.2, 0.42], [0.02, 0.5], [0.05, 0.62], [0.05, 0.8]], S.foot, { caps: false }); // a corbel table
  k.mould(p, q, -0.42, [[0.05, 0], [0.12, 0.02], [0.12, 0.34], [0.17, 0.36], [0.17, 0.42], [-0.2, 0.44]], S.cap, { caps: false }); // the timber edge of the floor
  k.mould(p, q, -0.26, [[0.12, 0], [0.135, 0], [0.135, 0.07], [0.12, 0.07]], S.brass, { caps: false });
  if (k.part.outline.length > 20 && d < 6) return; const n = max(1, round(d / 7.5)); for (let i = 0; i < n; i++) { const c = A((d * (i + 0.5)) / n, -0.1); k.slab(box2(c, 1.5, 1.7, a), -drop, drop - 1.3, S.wall, box2(A((d * (i + 0.5)) / n, -0.25), 1.15, 0.8, a)); moulded(k, A((d * (i + 0.5)) / n, -0.2), 1.3, 0.9, a, -1.3, [[0, 0], [0.16, 0.08], [0.3, 0.08]], S.foot); }
}
// what is left of a convex outline between two lines
const cut = (P, e, v, s) => { const Q = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = (p[e] - v) * s, b = (q[e] - v) * s; if (a >= 0) Q.push(p); if (a > 0 !== b > 0 && a !== b) Q.push(lerp(p, q, a / (a - b))); }); return Q.filter((p, i) => len(p, Q[(i + 1) % Q.length]) > 0.004); };
const within = (P, x0, x1, z0, z1) => [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]].reduce((Q, [e, v, s]) => (Q.length > 2 ? cut(Q, e, v, s) : Q), P);
// Boards laid in fields between sleepers, one field across the next, here and there one of stone where boards had rotted
function panels(k, I, turn, S) {
  const x = I.map((p) => p[0]), z = I.map((p) => p[1]), lo = [min(...x), min(...z)], hi = [max(...x), max(...z)], n = [0, 1].map((i) => max(1, round((hi[i] - lo[i]) / 7.4))), d = [0, 1].map((i) => (hi[i] - lo[i]) / n[i]);
  for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) { const Q = within(I, lo[0] + i * d[0], lo[0] + (i + 1) * d[0], lo[1] + j * d[1], lo[1] + (j + 1) * d[1]); if (Q.length < 3) continue; const r = pick(i + k.part.x, j, k.part.z), across = (i + j) % 2 === 0; k.floor(Q, 0, r < 0.13 ? ['flag', INK.flag] : ['plank', INK.plank], { turn: across !== turn, tone: r < 0.13 ? 1 : 0.86 + 0.26 * pick(j, i, 5) }); }
  const line = (Q) => { if (Q.length > 2) k.slab(Q, -0.03, 0.036, S.cap); }; for (let i = 1; i < n[0]; i++) { const v = lo[0] + i * d[0]; line(within(I, v - 0.11, v + 0.11, lo[1], hi[1])); } for (let j = 1; j < n[1]; j++) { const v = lo[1] + j * d[1]; line(within(I, lo[0], hi[0], v - 0.11, v + 0.11)); }
}
export function deck(k) {
  const S = wood(k), p = k.part, lay = k.c.lay, P = p.outline, o = [p.x, p.z], R = min(...P.map((q, i) => { const r = P[(i + 1) % P.length], a = angle(q, r); return abs((o[0] - q[0]) * -sin(a) + (o[1] - q[1]) * cos(a)); }));
  k.layer = 'deck'; const w = min(2.1, R * 0.17), turn = pick(p.x, p.z) > 0.5;
  if (k.white) { k.floor(P, 0, ['pave', INK.lime]); border(k, P, w, w + 0.1, -0.006, S.brass); }
  else { const I = inset(P, w); panels(k, I, turn, S); k.floor(P, 0, ['flag', INK.flag], { holes: [I.slice().reverse()] }); border(k, P, w - 0.09, w + 0.09, -0.006, S.brass, 0.014); border(k, P, w + 0.55, w + 0.6, -0.006, S.brass, 0.012); }
  border(k, P, 0.02, 0.3, -0.02, S.foot, 0.05);
  for (let i = 0; i < P.length; i++) wall(k, P[i], P[(i + 1) % P.length], o);
  for (const e of lay.edges) if (e.source.item.id === p.id) balustrade(k, point(e.a), point(e.b), { h: p.boss ? 0.82 : 1.05 });
  if (k.white) return; // leaves that came down and were never picked up lie along the edges
  const n = min(34, round(p.bound * 0.8)); for (let i = 0; i < n; i++) { const e = floor2(pick(i, p.x) * P.length), q = lerp(P[e], P[(e + 1) % P.length], pick(p.z, i)), s = lerp(q, o, (0.6 + 2.6 * pick(i, 3, p.x) ** 2) / (len(q, o) || 1)); k.lying(s, pick(i, 9) * 7, 0.012, 0.36 + 0.3 * pick(i, 4), pick(i, 8) < 0.7 ? 'struck' : 'blank', i * 7 + p.x); }
}
const floor2 = (v) => Math.floor(v);

// The arches a bridge stands on, down to the ink
function vault(k, pos, a, t, u, y, w) {
  const S = wood(k), L = u - t, n = max(1, round(L / 18)), s = L / n, top = -0.62, base = WATER - y - 0.4, R = s / 2 - 0.9, rise = min(R, max(1.2, -base - 2.6)), y0 = top - 0.5 - rise;
  const N = 14, arc = Array.from({ length: N + 1 }, (_, i) => { const q = -PI / 2 + (PI * i) / N; return [R * sin(q), y0 + rise * cos(q)]; });
  for (let i = 0; i < n; i++) {
    const c = pos(t + (i + 0.5) * s), V = (x, e, v) => { const q = at(c, a, x, v); return [q[0], k.y + y + e, q[1]]; };
    for (const f of sides) { const W = f * (w - 0.16); for (let j = 0; j < N; j++) { const [A, B] = [arc[j], arc[j + 1]], Q = [V(A[0], A[1], W), V(B[0], B[1], W), V(B[0], top, W), V(A[0], top, W)]; k.polygon(f > 0 ? Q : Q.reverse(), S.wall); const o = 1.06, C = [A, B, [B[0] * o, y0 + (B[1] - y0) * o + 0.42], [A[0] * o, y0 + (A[1] - y0) * o + 0.42]].map(([x, e]) => V(x, e, W + f * 0.12)); k.polygon(f > 0 ? C : C.reverse(), S.foot, 0.92 + 0.2 * (j % 2)); const D = [V(A[0], A[1], W + f * 0.12), V(B[0], B[1], W + f * 0.12), V(B[0], B[1], W), V(A[0], A[1], W)]; k.polygon(f > 0 ? D.reverse() : D, S.foot, 0.7); } }
    k.sheet(arc.map(([x, e]) => [V(x, e, -w + 0.16), V(x, e, w - 0.16)]), S.wall, { tone: () => 0.72 });
  }
  for (let i = 0; i <= n; i++) { const c = pos(t + i * s), h = top - base; k.slab(box2(c, 2.4, 2 * w + 1.3, a), base, h - 0.35, S.wall, box2(c, 1.8, 2 * w + 0.1, a)); moulded(k, c, 1.8, 2 * w + 0.1, a, top - 0.36, [[0, 0], [0.14, 0.1], [0.36, 0.1]], S.foot); }
}
export function crossing(k, b) {
  const S = wood(k), lay = k.c.lay, r = lay.floor.roads.find((q) => q.item.id === b.id), a = angle(b.A, b.C), pos = (t, v = 0) => at(b.A, a, t, v), w = b.w; k.layer = 'deck'; const board = k.white ? ['lime', INK.lime] : ['plank', INK.deck];
  for (const [i, [t0, t1, y, h]] of b.parts.entries()) {
    const l = i === 0 ? 0 : t0, u = i === b.parts.length - 1 ? b.L : t1, slope = abs(y - h) > 0.01;
    k.rake(pos(l), pos(u), 2 * w - 0.1, y - 0.62, h - 0.62, 0.3, k.white ? S.wall : S.deep); for (const s of sides) k.rake(pos(l, s * (w - 0.02)), pos(u, s * (w - 0.02)), 0.26, y - 0.46, h - 0.46, 0.44, S.cap);
    if (!slope) {
      const Q = [pos(l, -w), pos(u, -w), pos(u, w), pos(l, w)]; k.floor(Q, y - 0.012, board, { turn: abs(cos(a)) > 0.7 }); // boards laid across the way
      const f = max(l, b.s0 - 0.2), g = min(u, b.s1 + 0.2); if (!k.white && g - f > 0.3) for (const s of sides) { k.floor([pos(f, s * w), pos(g, s * w), pos(g, s * (w - 0.55)), pos(f, s * (w - 0.55))], y - 0.004, ['flag', INK.flag]); k.bar(pos(f, s * (w - 0.6)), pos(g, s * (w - 0.6)), 0.1, y - 0.03, 0.034, S.brass); }
      if (u - l > 5) vault(k, pos, a, l, u, y, w); continue;
    }
    const n = b.steps; for (let j = 0; j < n; j++) { const s = l + ((u - l) * j) / n, e = l + ((u - l) * (j + 1)) / n, top = y + ((h - y) * (j + 0.5)) / n; k.bar(pos(s - 0.03), pos(e + 0.03), 2 * w - 0.2, top - 0.3, 0.3, k.white ? S.cap : j % 2 ? ['walnut', INK.oak] : ['walnut', INK.burl]); const t = y < h ? s + 0.03 : e - 0.03; k.bar(pos(t, -w + 0.12), pos(t, w - 0.12), 0.07, top - 0.03, 0.042, S.brass); }
    const d = u - l, m = max(1, round(d / 6)); for (let j = 0; j <= m; j++) { const t = l + (d * j) / m, e = y + ((h - y) * j) / m - 0.6; k.box(pos(t), 1.3, 2 * w * 0.8, WATER - 0.4, e - WATER + 0.4, S.wall, a); }
  }
  const Y = (p) => r.heightAt({ x: p[0], y: p[1] }), t = (p) => (p[0] - b.A[0]) * b.d[0] + (p[1] - b.A[1]) * b.d[1];
  for (const e of lay.edges) { if (e.source !== r) continue; const l = point(e.a), q = point(e.b), d = t(q) - t(l); if (abs(d) < 0.01) continue; const stops = [0, ...b.parts.slice(1).map(([u]) => (u - t(l)) / d).filter((s) => s > 0 && s < 1), 1].sort((x, z) => x - z); for (let i = 1; i < stops.length; i++) balustrade(k, lerp(l, q, stops[i - 1]), lerp(l, q, stops[i]), { y: Y, w: 0.9 }); }
}
void hypot; void ceil; void sqrt; void E; void strap;
