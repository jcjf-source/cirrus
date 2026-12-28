// What the Lamps and the Stair are built with, over tools/propkit.mjs: cooled wax (a distance field, meshed and thinned), dressed and broken stone, ribs of
// tracery, chain, candles, and the places where the game is to light something. Used by tools/props_lamps*.mjs and tools/props_stair*.mjs.
import fs from 'fs';
import { MeshoptSimplifier } from 'meshoptimizer';
import { PI, TAU, abs, add, cos, cross, curve, dot, hypot, max, min, mix, rng, sin, sub, unit } from './propkit.mjs';

await MeshoptSimplifier.ready;
const { floor, ceil, exp, sqrt, atan2 } = Math;
export const both = (f) => { f(-1); f(1); };
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
export const fold = (v) => { const f = ((v % 2) + 2) % 2; return f > 1 ? 2 - f : f; };
export const ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// where a point of the piece being built lies in the whole prop
export const world = (g, p) => [0, 1, 2].map((i) => g.m[i * 4] * p[0] + g.m[i * 4 + 1] * p[1] + g.m[i * 4 + 2] * p[2] + g.m[i * 4 + 3]);
// a place the game may light, smoke or hang something from: written to tools/propsockets_<realm>.json, never drawn
export const socket = (g, kind, p, more = {}) => { (g.sockets ??= []).push({ kind, at: world(g, p).map((v) => +v.toFixed(3)), ...more }); };

/* ---------- surfaces ---------- */
// For a lathe that goes from one piece of the sheet to another on its way up: where it changes, the row is said twice, so that nothing is stretched between two pieces
export const joined = (tile, rows) => rows.flatMap((r, i) => { const was = rows[i - 1]; return i && (was[2] || tile) !== (r[2] || tile) ? [[r[0], r[1], was[2], r[3] ?? 1, r[4]], r] : [r]; });
// A skin over a grid of places. out(p): roughly which way it faces. sharp: every face has a light of its own
export function skin(g, rows, cols, at, { tile = 'wax', T = 1, uv, out, c = 1, thin = 0, sharp = false } = {}) {
  const Q = times(rows, (i) => times(cols, (j) => at(i, j))), u0 = g.R(2), v0 = g.R(2),
    L = Q.map((r) => r.reduce((o, p, j) => (o.push(j ? o[j - 1] + hypot(...sub(p, r[j - 1])) : 0), o), [])),
    H = times(cols, (j) => Q.reduce((o, r, i) => (o.push(i ? o[i - 1] + hypot(...sub(r[j], Q[i - 1][j])) : 0), o), [])),
    UV = uv ?? ((i, j) => g.uv(tile, fold(u0 + (L[i][j] - L[i][cols >> 1]) / T), fold(v0 + H[j][i] / T))), C = typeof c === 'function' ? c : () => c,
    face = (n, p, i, j) => { const o = out ? out(p, i, j) : n; if (hypot(...n) < 1e-9) return o; return dot(n, o) < 0 ? n.map((v) => -v) : n; };
  if (sharp) {
    for (let i = 1; i < rows; i++) for (let j = 1; j < cols; j++) {
      const P = [[i - 1, j - 1], [i - 1, j], [i, j], [i, j - 1]], p = P.map(([a, b]) => Q[a][b]), n = face(unit(add(cross(sub(p[1], p[0]), sub(p[2], p[0])), cross(sub(p[2], p[0]), sub(p[3], p[0])))), p[0], i, j),
        id = P.map(([a, b], k) => g.v(p[k], n, UV(a, b), { c: C(a, b), thin }));
      g.tri(id[0], id[1], id[2]); g.tri(id[0], id[2], id[3]);
    }
    return;
  }
  const id = Q.map((r, i) => r.map((p, j) => g.v(p, face(cross(sub(r[min(cols - 1, j + 1)], r[max(0, j - 1)]), sub(Q[min(rows - 1, i + 1)][j], Q[max(0, i - 1)][j])), p, i, j), UV(i, j), { c: C(i, j), thin })));
  for (let i = 1; i < rows; i++) for (let j = 1; j < cols; j++) { g.tri(id[i - 1][j - 1], id[i - 1][j], id[i][j]); g.tri(id[i - 1][j - 1], id[i][j], id[i][j - 1]); }
}
const area2 = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
// clip the ears off any simple outline
export function ears(P) {
  const I = P.map((_, i) => i), out = [], turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (area2(P) < 0) I.reverse();
  for (let guard = 0; I.length > 3 && guard < 5000; guard++) {
    let cut = false;
    for (let k = 0; k < I.length; k++) {
      const [a, b, c] = [I.at(k - 1), I[k], I[(k + 1) % I.length]];
      if (turn(P[a], P[b], P[c]) <= 1e-10) continue;
      if (I.some((q) => q !== a && q !== b && q !== c && turn(P[a], P[b], P[q]) >= -1e-10 && turn(P[b], P[c], P[q]) >= -1e-10 && turn(P[c], P[a], P[q]) >= -1e-10)) continue;
      out.push([a, b, c]); I.splice(k, 1); cut = true; break;
    }
    if (!cut) { I.splice(0, 1); }
  }
  out.push([I[0], I[1], I[2]]);
  return out;
}
// An outline in x and y with thickness: its two faces, chamfered, and its sides. One stone, one board, one plate.
// open: the edges (by their first corner) that nobody sees. front, back: another piece of the sheet for that face
export function plate(g, P, z0, z1, { tile = 'stone', T = 1.6, bevel = 0.018, c = 1, open = [], front, back, side, noBack = false } = {}) {
  if (area2(P) < 0) P = [...P].reverse();
  const n = P.length, u0 = g.R(2), v0 = g.R(2), uv = (key) => (x, y) => g.uv(key, fold(u0 + x / T), fold(v0 - y / T)),
    N = P.map((p, i) => { const q = P[(i + 1) % n], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; }),
    I = P.map((p, i) => { const a = N.at(i - 1), b = N[i], k = max(0.35, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] - ((a[0] + b[0]) * bevel) / k, p[1] - ((a[1] + b[1]) * bevel) / k]; }), E = ears(I);
  for (const s of [1, -1]) {
    if (s < 0 && noBack) continue;
    const z = s > 0 ? z1 : z0, at = uv((s > 0 ? front : back) ?? tile), id = I.map((p) => g.v([p[0], p[1], z], [0, 0, s], at(...p), { c }));
    for (const t of E) g.tri(id[t[0]], id[t[1]], id[t[2]]);
    if (bevel) P.forEach((p, i) => { if (open.includes(i)) return; const j = (i + 1) % n, q = P[j], m = [N[i][0], N[i][1], s], w = uv(side ?? tile);
      g.quad([[...I[i], z], [...I[j], z], [...q, z - s * bevel], [...p, z - s * bevel]], [w(...I[i]), w(...I[j]), w(...q), w(...p)], { n: unit(m), c: c * 1.1 }); });
  }
  P.forEach((p, i) => { if (open.includes(i)) return; const q = P[(i + 1) % n], l = hypot(q[0] - p[0], q[1] - p[1]), a = z0 + (noBack ? 0 : bevel), b = z1 - bevel, m = ceil(l / T - 0.01), at = (k) => [mix(p[0], q[0], k / m), mix(p[1], q[1], k / m)]; for (let k = 0; k < m; k++) g.quad([[...at(k), b], [...at(k), a], [...at(k + 1), a], [...at(k + 1), b]], g.patch(side ?? tile, min(T, b - a), l / m, T), { n: [N[i][0], N[i][1], 0], c }); });
}
// Stones set along a line: way(t) => [x, y, nx, ny], from their inner to their outer edge. The joints are dark and sit back
export function voussoirs(g, way, n, thick, z0, z1, { tile = 'stone', alt, T = 1.4, bevel = 0.022, gap = 0.012, wild = 0.03, skip = [], c = 1, segs = 2, step = 0, tone = () => 1 } = {}) {
  for (let k = 0; k < n; k++) {
    if (skip.includes(k)) continue;
    const a = k / n, b = (k + 1) / n, d = g.R(-wild, wild), e = step * (k % 2), row = times(segs + 1, (i) => way(mix(a, b, i / segs))), L = hypot(row.at(-1)[0] - row[0][0], row.at(-1)[1] - row[0][1]) || 1, q = min(0.3, gap / L), R = times(segs + 1, (i) => way(mix(mix(a, b, q), mix(b, a, q), i / segs))), th = thick * (1 + d) + e;
    plate(g, [...R.map(([x, y]) => [x, y]), ...[...R].reverse().map(([x, y, u, v]) => [x + u * th, y + v * th])], z0 - d * 0.35, z1 + d * 0.35, { tile: alt && g.R() < 0.22 ? alt : tile, T, bevel, c: c * g.R(0.9, 1.06) * tone(k) });
  }
  const lo = min(...times(n, (k) => k).filter((k) => !skip.includes(k))) / n, hi = (max(...times(n, (k) => k).filter((k) => !skip.includes(k))) + 1) / n;
  if (!skip.length) for (let k = 0; k < n * segs; k++) { const [A, B] = [way(mix(lo, hi, k / (n * segs))), way(mix(lo, hi, (k + 1) / (n * segs)))], o = 0.02, P = [[A[0] + A[2] * o, A[1] + A[3] * o], [B[0] + B[2] * o, B[1] + B[3] * o], [B[0] + B[2] * (thick - o), B[1] + B[3] * (thick - o)], [A[0] + A[2] * (thick - o), A[1] + A[3] * (thick - o)]];
    for (const [z, s] of [[z1 - 0.03, 1], [z0 + 0.03, -1]]) g.quad(P.map((p) => [...p, z]), g.patch(tile, 0.1, 0.1), { n: [0, 0, s], c: 0.34 });
    g.quad([[...P[0], z0 + 0.03], [...P[1], z0 + 0.03], [...P[1], z1 - 0.03], [...P[0], z1 - 0.03]], g.patch(tile, 0.1, 0.1), { n: [-A[2], -A[3], 0], c: 0.34 });
    g.quad([[...P[3], z0 + 0.03], [...P[2], z0 + 0.03], [...P[2], z1 - 0.03], [...P[3], z1 - 0.03]], g.patch(tile, 0.1, 0.1), { n: [A[2], A[3], 0], c: 0.34 });
  }
}
export const round = (r, cy = 0, a0 = 0, a1 = PI, cx = 0) => (t) => { const a = PI - mix(a0, a1, t); return [cx + cos(a) * r, cy + sin(a) * r, cos(a), sin(a)]; };
// two arcs that meet in a point: half the span, and how far past the middle the centres stand (0 is a round arch, half is the common pointed one)
export const pointed = (half, cy = 0, lean = 0.5, cx = 0) => { const d = half * lean, R = half + d, top = Math.acos(d / R); return (t) => { const s = t < 0.5 ? -1 : 1, a = (s < 0 ? t : 1 - t) * 2 * top, x = cos(a) * R - d; return [cx + s * x, cy + sin(a) * R, s * cos(a), sin(a)]; }; };
export const rise = (half, lean = 0.5) => sqrt((half + half * lean) ** 2 - (half * lean) ** 2);

// A bar that follows a line, with an outline of its own: [[across, along `up`], ...]. Its facets are flat, its corners mitred
export const RIB = (w, d, k = 0.2) => [[-w * k, d / 2], [w * k, d / 2], [w / 2, 0], [w * k, -d / 2], [-w * k, -d / 2], [-w / 2, 0]];
export const SQUARE = (w, d = w) => [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]];
export function sweep(g, pts, prof, { tile = 'stone', T = 1.2, up = [0, 0, 1], closed = false, cap = true, c = 1, size, smooth = false } = {}) {
  const m = pts.length, n = prof.length, D = pts.map((_, i) => unit(sub(pts[closed ? (i + 1) % m : min(m - 1, i + 1)], pts[closed ? (i + m - 1) % m : max(0, i - 1)]))), cu = area2(prof) > 0 ? -1 : 1;
  let run = 0;
  const F = pts.map((p, i) => {
    if (i) run += hypot(...sub(p, pts[i - 1]));
    let N = typeof up === 'function' ? up(i) : up; N = unit(add(N, D[i], -dot(N, D[i]))); const X = cross(D[i], N), a = i || closed ? unit(sub(p, pts[(i + m - 1) % m])) : D[i], k = min(1.7, 1 / max(0.4, abs(dot(a, D[i])))), s = size ? size(i / (m - 1)) : 1;
    return { p, N, X, k, run, s, q: prof.map(([x, y]) => add(add(p, X, x * k * s), N, y * s)) };
  });
  const f0 = g.R(2), u0 = g.R(1), per = prof.map((p, i) => { const q = prof[(i + 1) % n]; return hypot(q[0] - p[0], q[1] - p[1]); }), last = closed ? run + hypot(...sub(pts[0], pts[m - 1])) : run; let across = 0;
  for (let j = 0; j < n; j++) {
    const a = prof[j], b = prof[(j + 1) % n], w = per[j], l = w || 1, nn = [((b[1] - a[1]) / l) * -cu, (-(b[0] - a[0]) / l) * -cu], UV = (i, e, r) => g.uv(tile, fold(u0 + (across + e * w) / T), fold(f0 + r / T)),
      ro = (i, e, r) => { const f = F[i], q = prof[(j + e) % n], pn = smooth ? unit(add(f.X.map((v) => v * q[0]), f.N, q[1])) : unit(add(f.X.map((v) => v * nn[0]), f.N, nn[1])); return g.v(f.q[(j + e) % n], pn, UV(i, e, r), { c }); };
    const A = F.map((f, i) => [ro(i, 0, f.run), ro(i, 1, f.run)]); if (closed) A.push([ro(0, 0, last), ro(0, 1, last)]);
    for (let i = 1; i < A.length; i++) { g.tri(A[i - 1][0], A[i - 1][1], A[i][1]); g.tri(A[i - 1][0], A[i][1], A[i][0]); }
    across += w;
  }
  if (cap && !closed) for (const [i, s] of [[0, -1], [m - 1, 1]]) { const f = F[i], E = ears(prof), nn = D[i].map((v) => v * s), id = f.q.map((p, k) => g.v(p, nn, g.uv(tile, fold(u0 + prof[k][0] / T), fold(f0 + prof[k][1] / T)), { c })); for (const t of E) g.tri(id[t[0]], id[t[1]], id[t[2]]); }
}
const LINK = times(8, (i) => { const a = (i / 8) * TAU + PI / 8; return [cos(a), sin(a)]; });
// real links, each at right angles to the last. L: how long one is, r: how thick its wire
export function chain(g, P, { L = 0.17, r = 0.018, tile = 'iron', n = 3, c = 1, fat = 0.36, from = 0, upto = 1 } = {}) {
  const run = P.reduce((o, p, i) => (o.push(i ? o[i - 1] + hypot(...sub(p, P[i - 1])) : 0), o), []), full = run.at(-1), pitch = L - r * 2.6, N = max(1, Math.round(full / pitch)), at = (d) => { let i = 1; while (i < P.length - 1 && run[i] < d) i++; const t = (d - run[i - 1]) / (run[i] - run[i - 1] || 1); return P[i].map((v, k) => mix(P[i - 1][k], v, t)); };
  for (let k = floor(from * N); k < N * upto; k++) {
    const a = at((full * k) / N), b = at((full * (k + 1)) / N), D = unit(sub(b, a)), o = [0, 1, 2].map((i) => (a[i] + b[i]) / 2), X0 = unit(cross(abs(D[1]) > 0.94 ? [0, 0, 1] : [0, 1, 0], D)), Y0 = cross(D, X0), X = k % 2 ? X0 : Y0, l = hypot(...sub(b, a)) / 2 + r * 1.3;
    ring(g, LINK.map(([x, y]) => add(add(o, D, y * l * (abs(y) > 0.8 ? 1 : 1.5)), X, x * L * fat * (abs(x) > 0.8 ? 0.9 : 1.6))), r, { n, tile, c });
  }
}
// a closed wire
export function ring(g, P, r, { n = 4, tile = 'iron', c = 1, T = 0.5 } = {}) {
  const m = P.length, D = P.map((_, i) => unit(sub(P[(i + 1) % m], P[(i + m - 1) % m]))), mid = [0, 1, 2].map((k) => P.reduce((s, p) => s + p[k], 0) / m), u0 = g.R(1), v0 = g.R(1),
    Q = times(m + 1, (i) => { const j = i % m, N = unit(add(sub(P[j], mid), D[j], -dot(sub(P[j], mid), D[j]))), B = cross(D[j], N); return times(n + 1, (k) => { const a = (k / n) * TAU + PI / n, d = add(N.map((v) => v * cos(a)), B, sin(a)); return g.v(add(P[j], d, r), d, g.uv(tile, fold(u0 + (k / n) * 0.3), fold(v0 + (i / m) * 0.8)), { c }); }); });
  for (let i = 1; i <= m; i++) for (let k = 0; k < n; k++) { g.tri(Q[i - 1][k], Q[i][k + 1], Q[i - 1][k + 1]); g.tri(Q[i - 1][k], Q[i][k], Q[i][k + 1]); }
}
export const hoop = (r, y = 0, n = 16, axis = 'y') => times(n, (i) => { const a = (i / n) * TAU, x = cos(a) * r, z = sin(a) * r; return axis === 'y' ? [x, y, z] : axis === 'x' ? [y, x, z] : [x, z, y]; });
export const sag = (a, b, drop, n = 8) => times(n + 1, (i) => { const t = i / n, p = [0, 1, 2].map((k) => mix(a[k], b[k], t)); p[1] -= drop * 4 * t * (1 - t); return p; });
export const rivet = (g, p, n, r = 0.03, tile = 'bronze') => { const N = unit(n), X = unit(cross(abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], N)), Y = cross(N, X), o = g.v(add(p, N, r * 0.7), N, g.uv(tile, 0.5, 0.5), { c: 1.15 }), q = times(6, (i) => { const a = (i / 6) * TAU, d = add(X.map((v) => v * cos(a)), Y, sin(a)); return g.v(add(p, d, r), add(d, N, 0.4), g.uv(tile, 0.5 + 0.2 * cos(a), 0.5 + 0.2 * sin(a)), { c: 0.95 }); }); q.forEach((v, i) => g.tri(o, v, q[(i + 1) % 6])); };

/* ---------- what has melted, and what has broken ---------- */
const melt = (a, b, k) => { if (k <= 0) return min(a, b); const h = max(k - abs(a - b), 0) / k; return min(a, b) - (h * h * k) / 4; };
export class Lump {
  constructor(seed = 1) { this.P = []; this.R = rng(seed); }
  put(d, lo, hi, k = 0.06, sub = false) { this.P.push({ d, lo: lo.map((v, i) => min(v, hi[i])), hi: hi.map((v, i) => max(v, lo[i])), k, sub }); return this; }
  blob([x, y, z], r, k = 0.08, sub) { const [a, b, c] = typeof r === 'number' ? [r, r, r] : r, m = min(a, b, c); return this.put((X, Y, Z) => { const u = (X - x) / a, v = (Y - y) / b, w = (Z - z) / c, q = hypot(u, v, w), h = hypot(u / a, v / b, w / c); return h < 1e-6 ? -m : (q * (q - 1)) / h; }, [x - a, y - b, z - c], [x + a, y + b, z + c], k, sub); }
  slab([x, y, z], [w, h, d], r = 0.04, k = 0.06, sub) { const e = [w / 2 - r, h / 2 - r, d / 2 - r]; return this.put((X, Y, Z) => { const a = abs(X - x) - e[0], b = abs(Y - y) - e[1], c = abs(Z - z) - e[2]; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; }, [x - w / 2, y - h / 2, z - d / 2], [x + w / 2, y + h / 2, z + d / 2], k, sub); }
  // along a line, r(t) thick
  run(pts, r, k = 0.05, sub) {
    const rad = typeof r === 'function' ? r : () => r, S = pts.slice(1).map((b, i) => { const a = pts[i], d = sub3(b, a); return { a, d, l: d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-9, i }; }), n = S.length, big = max(...times(9, (i) => rad(i / 8)));
    return this.put((X, Y, Z) => { let best = 9e9; for (const { a, d, l, i } of S) { const x = X - a[0], y = Y - a[1], z = Z - a[2], t = clamp((x * d[0] + y * d[1] + z * d[2]) / l), q = hypot(x - d[0] * t, y - d[1] * t, z - d[2] * t) - rad((i + t) / n); if (q < best) best = q; } return best; }, [0, 1, 2].map((q) => min(...pts.map((p) => p[q])) - big), [0, 1, 2].map((q) => max(...pts.map((p) => p[q])) + big), k, sub);
  }
  // wax that ran down from here and stopped: thin half way, a drop at its end
  drip([x, y, z], len, r = 0.05, k = 0.06) { const a = this.R(TAU), w = r * 0.5; return this.run([[x, y, z], [x + w * cos(a) * 0.4, y - len * 0.4, z + w * sin(a) * 0.4], [x + w * cos(a), y - len * 0.8, z + w * sin(a)], [x + w * cos(a), y - len + r * 0.8, z + w * sin(a)]], (t) => r * (t < 0.72 ? mix(1, 0.5, (t / 0.72) ** 0.7) : mix(0.5, 0.8, ease(0.72, 0.96, t))), k); }
  stump([x, y, z], r, h, { k = 0.05, crater = 0.4, lean = [0, 0] } = {}) { this.put((X, Y, Z) => { const t = clamp((Y - y) / h), q = hypot(X - x - lean[0] * t, Z - z - lean[1] * t) - r * mix(1.14, 0.94, t), v = abs(Y - y - h / 2) - h / 2, e = 0.02; return hypot(max(q + e, 0), max(v + e, 0)) + min(max(q, v) + e, 0) - e; }, [x - r * 1.2 - abs(lean[0]), y, z - r * 1.2 - abs(lean[1])], [x + r * 1.2 + abs(lean[0]), y + h, z + r * 1.2 + abs(lean[1])], k); if (crater) this.blob([x + lean[0], y + h + r * 0.1, z + lean[1]], [r * 0.7, r * crater * 1.2, r * 0.7], 0.02, true); return this; }
  // everything beyond this plane is gone: n points away from what stays
  cut(p, n, k = 0) { const N = unit(n), d = dot(N, p); (this.C ??= []).push({ N, d, k }); return this; }
  // a rough stone round p: what is left between so many planes
  rock(p, r, faces = 11, k = 0) { const N = times(faces, () => { const y = this.R(-1, 1), a = this.R(TAU), s = sqrt(1 - y * y); return [[s * cos(a), y, s * sin(a)], this.R(0.72, 1)]; }), e = typeof r === 'number' ? [r, r, r] : r, m = min(...e); return this.put((x, y, z) => { const q = [(x - p[0]) / e[0], (y - p[1]) / e[1], (z - p[2]) / e[2]]; let d = -9; for (const [n, o] of N) d = max(d, dot(n, q) - o); return d * m; }, p.map((v, i) => v - e[i] * 1.5), p.map((v, i) => v + e[i] * 1.5), k); }
  at(x, y, z, L = this.P) { let d = 9; for (const q of L) { const e = q.d(x, y, z); d = q.sub ? -melt(-d, e, q.k) : melt(d, e, q.k); } if (this.warp) d += this.warp(x, y, z); if (this.C) for (const q of this.C) d = -melt(-d, -(q.N[0] * x + q.N[1] * y + q.N[2] * z - q.d), q.k); return d; }
  // Cast it into the prop. cell: how fine; tris: about how many of them to keep; look(p, n) => its tint
  cast(g, { cell: c = 0.05, tris = 1200, tile = 'wax', T = 0.9, look = WAX, sharp = false, flat = [] } = {}) {
    const lo = [0, 1, 2].map((k) => min(...this.P.filter((q) => !q.sub).map((q) => q.lo[k])) - c * 2), hi = [0, 1, 2].map((k) => max(...this.P.filter((q) => !q.sub).map((q) => q.hi[k])) + c * 2), n = lo.map((v, k) => ceil((hi[k] - v) / c) + 1), B = 6, V = new Float32Array(n[0] * n[1] * n[2]).fill(1), at = (i, j, k) => i + n[0] * (j + n[1] * k);
    for (let a = 0; a < n[0]; a += B) for (let b = 0; b < n[1]; b += B) for (let d = 0; d < n[2]; d += B) {
      const l = [a, b, d].map((v, k) => lo[k] + v * c), L = this.P.filter((q) => [0, 1, 2].every((k) => q.lo[k] - q.k - 2 * c < l[k] + B * c && q.hi[k] + q.k + 2 * c > l[k])); if (!L.some((q) => !q.sub)) continue;
      for (let k = d; k < min(n[2], d + B); k++) for (let j = b; j < min(n[1], b + B); j++) for (let i = a; i < min(n[0], a + B); i++) V[at(i, j, k)] = this.at(lo[0] + i * c, lo[1] + j * c, lo[2] + k * c, L);
    }
    const id = new Map(), pos = [], I = [], vert = (i, j, k) => {
      const q = at(i, j, k); if (id.has(q)) return id.get(q); let s = [0, 0, 0], m = 0;
      for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) if (!(a & bit)) { const e = a | bit, u = V[at(i + (a & 1), j + ((a >> 1) & 1), k + (a >> 2))], v = V[at(i + (e & 1), j + ((e >> 1) & 1), k + (e >> 2))]; if (u < 0 !== v < 0) { const t = u / (u - v); s[0] += (a & 1) + (bit === 1 ? t : 0); s[1] += ((a >> 1) & 1) + (bit === 2 ? t : 0); s[2] += (a >> 2) + (bit === 4 ? t : 0); m++; } }
      id.set(q, pos.length / 3); pos.push(lo[0] + (i + s[0] / m) * c, lo[1] + (j + s[1] / m) * c, lo[2] + (k + s[2] / m) * c); return id.get(q);
    }, quad = (v, a, b, d, e) => { const q = [a, b, d, e].map((p) => vert(...p)); v ? I.push(q[0], q[1], q[2], q[0], q[2], q[3]) : I.push(q[0], q[2], q[1], q[0], q[3], q[2]); };
    for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const v = V[at(i, j, k)] < 0;
      if (v !== V[at(i + 1, j, k)] < 0) quad(v, [i, j - 1, k - 1], [i, j, k - 1], [i, j, k], [i, j - 1, k]);
      if (v !== V[at(i, j + 1, k)] < 0) quad(v, [i - 1, j, k - 1], [i - 1, j, k], [i, j, k], [i, j, k - 1]);
      if (v !== V[at(i, j, k + 1)] < 0) quad(v, [i - 1, j - 1, k], [i, j - 1, k], [i, j, k], [i - 1, j, k]); }
    if (!I.length) throw new Error('nothing was cast');
    const P = new Float32Array(pos), N = new Float32Array(pos.length), bins = new Map(), W = B * c, near = (x, y, z) => { const l = [x, y, z].map((v) => Math.floor(v / W) * W), key = l.join(); if (!bins.has(key)) bins.set(key, this.P.filter((q) => [0, 1, 2].every((k) => q.lo[k] - q.k - 3 * c < l[k] + W && q.hi[k] + q.k + 3 * c > l[k]))); return bins.get(key); },
      slope = (x, y, z, e = c * 0.6, L = near(x, y, z)) => unit([this.at(x + e, y, z, L) - this.at(x - e, y, z, L), this.at(x, y + e, z, L) - this.at(x, y - e, z, L), this.at(x, y, z + e, L) - this.at(x, y, z - e, L)]);
    for (let i = 0; i < P.length; i += 3) { const s = slope(P[i], P[i + 1], P[i + 2]), d = clamp(this.at(P[i], P[i + 1], P[i + 2], near(P[i], P[i + 1], P[i + 2])), -c, c); for (let k = 0; k < 3; k++) P[i + k] -= s[k] * d * 0.9; N.set(slope(P[i], P[i + 1], P[i + 2]), i); }
    for (const [k, v] of flat) for (let i = k; i < P.length; i += 3) if (abs(P[i] - v) < c * 0.7) P[i] = v; // the ends that meet the next piece
    const J = I.length / 3 > tris ? MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(I), P, 3, N, 3, [0.3, 0.3, 0.3], null, tris * 3, 0.25, [])[0] : I, to = new Map(), u0 = g.R(2), v0 = g.R(2),
      uv = ([x, y, z]) => g.uv(tile, fold(u0 + (x + z * 0.62 + y * 0.12) / T), fold(v0 + (y - z * 0.55 + x * 0.09) / T));
    for (let t = 0; t < J.length; t += 3) {
      const p = [0, 1, 2].map((k) => [P[J[t + k] * 3], P[J[t + k] * 3 + 1], P[J[t + k] * 3 + 2]]);
      if (sharp) { const f = cross(sub(p[1], p[0]), sub(p[2], p[0])), m = unit(f); if (hypot(...f) < 1e-10) continue; g.i.push(...p.map((q) => g.v(q, m, uv(q), { c: look(q, m) }))); continue; }
      g.i.push(...[0, 1, 2].map((k) => { const v = J[t + k]; if (!to.has(v)) { const m = [N[v * 3], N[v * 3 + 1], N[v * 3 + 2]]; to.set(v, g.v(p[k], m, uv(p[k]), { c: look(p[k], m) })); } return to.get(v); }));
    }
    return this;
  }
}
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
// pale where light falls on it, honey where it hangs, dirty where it has lain longest
export const WAX = (p, n) => { const k = 0.5 + 0.5 * n[1]; return [mix(0.95, 1.13, k), mix(0.86, 1.1, k), mix(0.74, 1.04, k)]; };
export const waxed = (lo, hi, dirt = 0.25) => (p, n) => { const c = WAX(p, n), d = 1 - dirt * (1 - clamp((p[1] - lo) / (hi - lo))); return [c[0] * d, c[1] * d * mix(0.97, 1, d), c[2] * d * mix(0.92, 1, d)]; };

/* ---------- candles ---------- */
// One candle, its foot at p. It burns down hollow, so its collar is uneven. lit: the game may set a flame on its wick. Returns the tip of the wick
export function candle(g, [x, y, z], { r = 0.06, h = 0.3, lean = [0, 0], n = 7, lit, dead = false, tile = 'wax', runs = 1, c = 1 } = {}) {
  const a0 = g.R(TAU), deep = r * g.R(0.5, 1.1), lip = r * g.R(0.35, 0.8), rim = times(n, (k) => 0.5 + 0.5 * cos(((k / n) * TAU - a0))), k0 = g.R(0.94, 1.06) * c, u0 = g.R(2),
    row = (rad, at, nn, col) => times(n + 1, (k) => { const a = (k / n) * TAU, f = rim[k % n], Y = at(f), t = Y / h, q = rad * (1 + 0.07 * sin(a * 2 + a0)); return g.v([x + lean[0] * t + cos(a) * q, y + Y, z + lean[1] * t + sin(a) * q], [cos(a) * nn[0], nn[1], sin(a) * nn[0]], g.uv(tile, fold(u0 + (k / n) * 0.5), fold(u0 * 1.7 + Y / 0.9)), { c: col.map((v) => v * k0) }); }),
    R = [row(r * 1.12, () => 0, [1, 0.1], [0.9, 0.84, 0.74]), row(r, (f) => h * 0.5, [1, 0.1], [1.02, 0.98, 0.9]), row(r * 1.02, (f) => h - lip * f, [0.8, 0.6], [1.16, 1.13, 1.06]), row(r * 0.76, (f) => h - lip * f - r * 0.05, [-0.4, 0.9], [1.18, 1.13, 1.02]), row(r * 0.42, () => h - lip * 0.6 - deep * 0.55, [-0.6, 0.8], [0.98, 0.84, 0.66])];
  for (let i = 1; i < R.length; i++) for (let k = 0; k < n; k++) { g.tri(R[i - 1][k], R[i - 1][k + 1], R[i][k + 1]); g.tri(R[i - 1][k], R[i][k + 1], R[i][k]); }
  const Y = h - lip * 0.6 - deep * 0.55, o = g.v([x + lean[0], y + Y, z + lean[1]], [0, 1, 0], g.uv(tile, fold(u0), 0.4), { c: [0.86 * k0, 0.72 * k0, 0.55 * k0] }); for (let k = 0; k < n; k++) g.tri(o, R[4][k], R[4][k + 1]);
  const top = [x + lean[0] + r * 0.12, y + h + r * (dead ? 0.1 : 0.75), z + lean[1] + r * 0.1], w = max(0.007, r * 0.13);
  g.tube(dead ? [[x + lean[0], y + Y, z + lean[1]], [x + lean[0] + r * 0.1, y + Y + r * 0.7, z + lean[1]], [x + lean[0] + r * 0.55, y + Y + r * 0.9, z + lean[1] + r * 0.2]] : [[x + lean[0], y + Y, z + lean[1]], [x + lean[0] - r * 0.03, y + h, z + lean[1]], top], (t) => w * (1 - 0.35 * t), { n: 3, tile: 'char' });
  // where it ran over, on the side where the collar is lowest
  for (let i = 0; i < runs; i++) { const a = a0 + (i ? g.R(-1.6, 1.6) : 0), l = min(h * 0.9, g.R(0.35, 0.85) * h), q = r * 1.02, d = (t) => [x + lean[0] * (1 - (t * l) / h) + cos(a + 0.12 * sin(t * 5)) * q, y + h - lip * (0.5 + 0.5 * cos(a - a0)) - t * l + r * 0.05, z + lean[1] * (1 - (t * l) / h) + sin(a + 0.12 * sin(t * 5)) * q]; g.tube([d(0), d(0.45), d(0.86), d(1)], (t) => r * (t < 0.7 ? 0.24 - 0.1 * t : t < 0.99 ? 0.3 : 0.02), { n: 4, tile, T: 0.5, c: [1.1 * k0, 1.05 * k0, 0.96 * k0] }); }
  if (lit) socket(g, 'wick', top, typeof lit === 'object' ? lit : {});
  return top;
}
// many of them standing about together, never two in one place. where(i) => [x, y, z, how big]
export function crowd(g, spots, { r = [0.045, 0.08], h = [0.14, 0.42], lit = () => false, dead = 0.25, n = 6, runs = 1 } = {}) {
  spots.forEach(([x, y, z, k = 1], i) => candle(g, [x, y, z], { r: g.R(...r) * k, h: g.R(...h) * k, lean: [g.R(-0.03, 0.03), g.R(-0.03, 0.03)], n, lit: lit(i), dead: !lit(i) && g.R() < dead, runs: i % 2 ? 0 : runs }));
}
// What the game needs to know besides the mesh: tools/propsockets_<realm>.json. Metres; a socket is measured from the hinge of the part it is on
export function note(realm, set, out, some) {
  const file = new URL(`./propsockets_${realm}.json`, import.meta.url), r3 = (v) => +v.toFixed(3), all = some ? JSON.parse(fs.readFileSync(file)) : {};
  Object.assign(all, Object.fromEntries(Object.entries(set).map(([name, parts]) => {
    const lo = [99, 99, 99], hi = [-99, -99, -99], moving = {}, sockets = []; let tris = 0;
    for (const [part, { g, at, axis, range, slide }] of Object.entries(parts)) { const o = out[name][part], p = at ?? [0, 0, 0]; for (let k = 0; k < 3; k++) { lo[k] = min(lo[k], o.lo[k] + p[k]); hi[k] = max(hi[k], o.hi[k] + p[k]); } tris += Buffer.from(o.i, 'base64').length / 6; if (at) moving[part] = { at: at.map(r3), axis, range, ...(slide ? { slide } : {}) }; for (const s of g.sockets ?? []) sockets.push({ ...s, part }); }
    return [name, { origin: parts.main.origin, size: hi.map((v, k) => +(v - lo[k]).toFixed(2)), lo: lo.map(r3), hi: hi.map(r3), tris, ...(Object.keys(moving).length ? { moving } : {}), ...(sockets.length ? { sockets } : {}) }];
  })));
  fs.writeFileSync(file, '{\n' + Object.entries(all).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n');
}
