// Machine parts for The Citadel and The Warrant: castings with openings, gears that mesh, screws, chains and what turns them.
// Everything is drawn through a rig, the axes of the thing itself: x across its front, y up, z out of its front.
import { T, TAU } from '../../../gfx.js';
import { at, motion } from '../craft.js';
import { INK } from './materials.js';
import { pick, sub, dot, cross, unit } from './bench.js';

const { min, max, abs, sin, cos, hypot, round, ceil, PI } = Math;
export const IRON = ['press-cast', [0.135, 0.128, 0.122]], STEEL = ['press-cast', [0.24, 0.228, 0.212]], BRIGHT = ['press-cast', [0.46, 0.44, 0.4]], RUSTY = ['press-cast', [0.21, 0.112, 0.07]], BLACK = ['press-cast', [0.05, 0.048, 0.048]], BRASS = ['brass', INK.brass], BRONZE = ['brass', INK.bronze], GILT = ['brass', INK.gilt], WET = ['ink', INK.ink], TALLOW = ['wax', INK.tallow], SEAL = ['wax', INK.seal];

// m: its scale, y0: where its zero stands over the floor of the room
export function rig(k, p, a, m = 1, y0 = 0) {
  const ca = cos(a), sa = sin(a), q = (x, z = 0) => at(p, a, x * m, z * m), V = (x, y, z) => { const v = q(x, z); return [v[0], k.y + y0 + y * m, v[1]]; }, D = (x, y, z) => [x * ca - z * sa, y, x * sa + z * ca];
  const R = { k, p, a, m, y0, q, V, D, Y: (y) => y0 + y * m,
    box: (x, z, w, d, y, h, c) => k.box(q(x, z), w * m, d * m, y0 + y * m, h * m, c, a),
    lathe: (x, z, y, prof, c, o) => k.lathe(q(x, z), y0 + y * m, prof.map(([r, h]) => [r * m, h * m]), c, o),
    // turned along a line between two points
    pin: (A, B, r, c, o) => k.spindle(V(...A), V(...B), typeof r === 'number' ? [[0, 0], [r * 0.9 * m, 0], [r * m, 0.012], [r * m, 0.988], [r * 0.9 * m, 1], [0, 1]] : r.map(([e, t]) => [e * m, t]), c, { n: 14, ...o }),
    bar: (A, B, w, h, c, o) => k.bar3(V(...A), V(...B), w * m, h * m, c, o), tube: (P, r, c, o) => k.tube(P.map((v) => V(...v)), typeof r === 'function' ? (t) => r(t) * m : r * m, c, o),
    rivet: (P, N, r, c = STEEL) => k.rivet(V(...P), D(...N), r * m, c), flame: (x, y, z, s = 0.3, w = 1) => k.flame(q(x, z), y0 + y * m, s * m, w),
    // planes to cut castings in: front faces us, side is seen from the left hand end (u runs to the front), flat lies down
    front: (z, x0 = 0, y1 = 0) => (u, v, w) => V(x0 + u, y1 + v, z + w), side: (x, z0 = 0, y1 = 0) => (u, v, w) => V(x - w, y1 + v, z0 + u), flat: (y, x0 = 0, z0 = 0) => (u, v, w) => V(x0 + u, y + w, z0 + v),
  };
  return R;
}
const area = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return s; };
const left = (p, q) => { const d = [q[0] - p[0], q[1] - p[1]], l = hypot(...d) || 1; return [-d[1] / l, d[0] / l]; };
export const arc = (x, y, r, from, to, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = ((from + ((to - from) * i) / n) * PI) / 180; return [x + r * cos(t), y + r * sin(t)]; });
export const mirrored = (P) => [...P, ...P.slice().reverse().map(([x, y]) => [-x, y])].filter((p, i, Q) => { const o = Q[(i + 1) % Q.length]; return hypot(p[0] - o[0], p[1] - o[1]) > 1e-3; });
export const inward = (P, b) => P.map((p, i) => { const a = left(P[(i + P.length - 1) % P.length], p), c = left(p, P[(i + 1) % P.length]), s = b / max(0.35, 1 + a[0] * c[0] + a[1] * c[1]); return [p[0] + (a[0] + c[0]) * s, p[1] + (a[1] + c[1]) * s]; });
const axes = (F) => { const o = F(0, 0, 0), u = sub(F(1, 0, 0), o), v = sub(F(0, 1, 0), o), w = sub(F(0, 0, 1), o); return { u: unit(u), v: unit(v), w: unit(w), m: hypot(...u) }; };
const into = (A, [u, v, w]) => unit([0, 1, 2].map((e) => A.u[e] * u + A.v[e] * v + A.w[e] * w));

// A flat casting of any outline with openings, its edges bevelled. F gives the place of (u, v) on it and of w through it; d: how thick
export function plate(k, F, outline, holes, d, [mat, ink], { bevel = 0.05, tone = 1, back = true, uv } = {}) {
  if (k.muted) return; const L = k.lot(mat), A = axes(F), worn = k.worn[mat] ?? 1.1, s0 = pick(...F(0, 0, 0)) * 5, out = area(outline) > 0 ? outline : outline.slice().reverse(), loops = [out, ...holes.map((h) => (area(h) < 0 ? h : h.slice().reverse()))], inner = loops.map((P) => inward(P, bevel)), flip = dot(cross(A.u, A.v), A.w) < 0;
  const T3 = (a, b, c, up) => (up !== flip ? L.t(a, b, c) : L.t(a, c, b)), U = uv ?? ((u, v) => [u * A.m + s0, v * A.m + s0]);
  const V2 = (P) => P.map(([x, y]) => new T.Vector2(x, y)), I = T.ShapeUtils.triangulateShape(V2(inner[0]), inner.slice(1).map(V2)), all = inner.flat();
  for (const s of back ? [1, -1] : [1]) {
    const N = into(A, [0, 0, s]), id = all.map(([u, v]) => L.v(F(u, v, (s * d) / 2), N, ink, tone, ...U(u, v))); for (const [a, b, c] of I) { const [p, q, r] = [all[a], all[b], all[c]], ccw = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0; T3(id[a], id[b], id[c], ccw === s > 0); }
    loops.forEach((P, h) => { const Q = inner[h], n = P.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n, o = left(P[i], P[j]), N2 = into(A, [-o[0], -o[1], s]), [a, b, c, e] = [[Q[i], d / 2], [Q[j], d / 2], [P[j], d / 2 - bevel], [P[i], d / 2 - bevel]].map(([p, w]) => L.v(F(p[0], p[1], s * w), N2, ink, tone * worn, ...U(p[0] + w, p[1]))); T3(a, e, c, s > 0); T3(a, c, b, s > 0); } });
  }
  for (const P of loops) { let run = s0; const n = P.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n, o = left(P[i], P[j]), l = hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]) * A.m, near = (e, f) => { const q = left(P[e], P[f]), c = q[0] * o[0] + q[1] * o[1]; return c > 0.75 ? [-(q[0] + o[0]), -(q[1] + o[1])] : [-o[0], -o[1]]; }, Na = into(A, [...near((i + n - 1) % n, i), 0]), Nb = into(A, [...near(j, (j + 1) % n), 0]), w = d / 2 - bevel; const a = L.v(F(P[i][0], P[i][1], w), Na, ink, tone * 0.92, run, 0), b = L.v(F(P[i][0], P[i][1], -w), Na, ink, tone * 0.92, run, d * A.m), c = L.v(F(P[j][0], P[j][1], -w), Nb, ink, tone * 0.92, run + l, d * A.m), e = L.v(F(P[j][0], P[j][1], w), Nb, ink, tone * 0.92, run + l, 0); T3(a, b, c, true); T3(a, c, e, true); run += l; } }
}
// bolts round a circle on a casting, out: which way along w they look
export function bolts(k, F, r, n, w, size, c = STEEL, turn = 0) { const A = axes(F), s = w < 0 ? -1 : 1, N = A.w.map((v) => v * s); for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * TAU + turn; k.rivet(F(r * cos(t), r * sin(t), w), N, size * A.m, c); } }

/* ---------- gears ---------- */
// r: its pitch circle, w: how broad, turn: where its first tooth stands. Two gears mesh when r / n is the same for both (see meshing)
export function gear(k, F, { r, n, w, c = IRON, hub = 0.2, spokes = 6, turn = 0, boss = BRONZE, rim = 2.6, dish = 0.55, lip = true }) {
  if (k.muted) return; const [mat, ink] = c, L = k.lot(mat), A = axes(F), flip = dot(cross(A.u, A.v), A.w) < 0, mo = (2 * r) / n, top = r + mo * 0.95, low = r - mo * 1.15, ri = low - mo * rim, step = TAU / n, P = [], G = [], h = w / 2;
  for (let i = 0; i < n; i++) for (const [t, R, g] of [[-0.31, low, 0.62], [-0.225, r, 1.1], [-0.125, top, 1.7], [0.125, top, 1.7], [0.225, r, 1.1], [0.31, low, 0.62]]) { const u = turn + (i + t) * step; P.push([R * cos(u), R * sin(u)]); G.push(g); }
  const T3 = (a, b, d, up) => (up !== flip ? L.t(a, b, d) : L.t(a, d, b)), m = P.length, U = (u, v) => [u * A.m + r, v * A.m];
  for (const s of [1, -1]) { const N = into(A, [0, 0, s]), o = P.map((p, i) => L.v(F(p[0], p[1], s * h), N, ink, G[i], ...U(...p))), q = P.map((p) => { const l = ri / hypot(...p); return L.v(F(p[0] * l, p[1] * l, s * h), N, ink, 0.9, ...U(p[0] * l, p[1] * l)); }); for (let i = 0; i < m; i++) { const j = (i + 1) % m; T3(o[i], o[j], q[j], s > 0); T3(o[i], q[j], q[i], s > 0); } }
  const wall = (Q, s, g) => { for (let i = 0; i < Q.length; i++) { const j = (i + 1) % Q.length, e = left(Q[i], Q[j]), N = into(A, [-e[0] * s, -e[1] * s, 0]), id = [[i, h], [i, -h], [j, -h], [j, h]].map(([a, v]) => L.v(F(Q[a][0], Q[a][1], v), N, ink, g ? g[a] : 0.75, Q[a][0] * A.m + Q[a][1] * A.m, v * A.m)); T3(id[0], id[1], id[2], s > 0); T3(id[0], id[2], id[3], s > 0); } };
  wall(P, 1, G); const N = max(20, n), C = Array.from({ length: N }, (_, i) => [ri * cos((i / N) * TAU), ri * sin((i / N) * TAU)]); wall(C, -1, null);
  const ring = (R, e, thick, col) => k.tube(Array.from({ length: max(20, n) }, (_, i) => { const t = (i / max(20, n)) * TAU; return F(R * cos(t), R * sin(t), e); }), thick * A.m, col, { n: 5, closed: true });
  if (lip) for (const s of [1, -1]) ring((low + ri) / 2, s * h, mo * 0.42, c);
  const H = hub * r, z = A.m;
  k.spindle(F(0, 0, -h * 1.5), F(0, 0, h * 1.5), [[0, 0], [H * 0.62 * z, 0], [H * 0.7 * z, 0.03], [H * 0.7 * z, 0.16], [H * z, 0.18], [H * 1.04 * z, 0.24], [H * 1.04 * z, 0.76], [H * z, 0.82], [H * 0.7 * z, 0.84], [H * 0.7 * z, 0.97], [H * 0.62 * z, 1], [0, 1]], boss, { n: 18 });
  for (let i = 0; i < spokes; i++) { const t = turn + ((i + 0.5) / spokes) * TAU, S = (u, v, e) => F(u * cos(t) - v * sin(t), u * sin(t) + v * cos(t), e), a = H * 0.55, b = ri + mo * 0.3, y0 = H * 0.42, y1 = r * 0.055 + mo * 0.12, f = r * 0.09; plate(k, S, [[a, -y0], [a + f, -y0 * 0.72], [b - f * 1.4, -y1], [b, -y1 - f], [b, y1 + f], [b - f * 1.4, y1], [a + f, y0 * 0.72], [a, y0]], [], w * dish, c, { bevel: min(0.03, w * 0.12) }); }
}
// Where the first tooth of a second gear must stand to mesh with the first: phi is the direction from the first to the second
export const meshing = (phi, nA, turnA, nB) => phi + PI + ((((phi - turnA) * nA) / TAU - 0.5) * TAU) / nB;
// a smooth wheel for a belt, or a flywheel
export function wheel(k, F, { r, w, c = IRON, spokes = 6, boss = BRONZE, rim = 0.12, turn = 0 }) { const N = max(24, round(r * 20)), A = axes(F), S = (R, e) => Array.from({ length: N }, (_, i) => { const t = (i / N) * TAU; return F(R * cos(t), R * sin(t), e); }), prof = [[1 - rim, -0.5], [0.985, -0.5], [1, -0.42], [1, -0.2], [0.985, -0.1], [0.985, 0.1], [1, 0.2], [1, 0.42], [0.985, 0.5], [1 - rim, 0.5], [1 - rim, -0.5]]; if (k.muted) return;
  for (let i = 1; i < prof.length; i++) k.sheet([prof[i - 1], prof[i]].map(([R, e]) => S(R * r, e * w)), c, { around: true, flip: dot(cross(A.u, A.v), A.w) > 0, tone: () => (i > 1 && i < 9 ? 1.25 : 0.9) }); const H = 0.16 * r; k.spindle(F(0, 0, -w * 0.8), F(0, 0, w * 0.8), [[0, 0], [H * 0.6, 0], [H * 0.65, 0.12], [H, 0.16], [H, 0.84], [H * 0.65, 0.88], [H * 0.6, 1], [0, 1]].map(([q, t]) => [q * A.m, t]), boss, { n: 16 });
  for (let i = 0; i < spokes; i++) { const t = turn + (i / spokes) * TAU, P = Array.from({ length: 5 }, (_, j) => { const u = H * 0.7 + ((r * (1 - rim * 0.6) - H * 0.7) * j) / 4, v = 0.1 * r * sin((PI * j) / 4) * (i % 1 ? -1 : 1); return F(u * cos(t) - v * sin(t), u * sin(t) + v * cos(t), 0); }); k.tube(P, (e) => A.m * r * (0.052 - 0.02 * sin(PI * e)), c, { n: 6, cap: false }); } }

/* ---------- screws, rods, chains ---------- */
// A square thread, cut from y0 to y1. lead: how far one turn carries it. starts: how many threads run side by side
export function thread(R, x, z, y0, y1, r, { depth = 0.12, lead = 0.8, starts = 2, c = BRASS } = {}) {
  const pitch = lead / starts, n = 26, rows = ceil(((y1 - y0) / pitch) * 9), put = []; for (let i = 0; i <= rows; i++) { const y = y0 + ((y1 - y0) * i) / rows; put.push(Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, f = (((t / TAU) * starts - y / pitch) % 1 + 1) % 1, s = f < 0.44 ? 1 : f < 0.52 ? 1 - (f - 0.44) / 0.08 : f < 0.92 ? 0 : (f - 0.92) / 0.08, e = r - depth * (1 - s) * min(1, i / 4, (rows - i) / 4); return R.V(x + e * cos(t), y, z + e * sin(t)); })); }
  const at0 = R.V(x, 0, z); R.k.sheet(put, c, { around: true, along: true, flip: false, tone: (v, u, P) => { const q = hypot(P[0] - at0[0], P[2] - at0[2]) / R.m; return q > r - depth * 0.5 ? 1.35 : 0.5; } });
}
// a rod with an eye at both ends, in the plane of the side
export function link(R, A, B, r, w, c = STEEL, eye = BRASS) {
  const l = hypot(...sub(B, A)), u = unit(sub(B, A)), n = r * 0.42, F = (a, b, e) => R.V(A[0] + e, A[1] + u[1] * a + u[2] * b, A[2] + u[2] * a - u[1] * b);
  plate(R.k, F, [[r * 1.6, -n], [l - r * 1.6, -n], ...arc(l, 0, r, -155, 155, 12), [l - r * 1.6, n], [r * 1.6, n], ...arc(0, 0, r, 25, 335, 12)], [], w, c, { bevel: 0.03 });
  for (const e of [0, l]) R.k.spindle(F(e, 0, -w * 0.8), F(e, 0, w * 0.8), [[0, 0], [r * 0.6 * R.m, 0], [r * 0.6 * R.m, 1], [0, 1]], eye, { n: 12 });
}
// a chain between two points that sags
export function chain(R, A, B, { sag = 0, s = 0.34, thick = 0.03, c = STEEL } = {}) {
  const k = R.k; if (k.muted) return; const l = hypot(...sub(B, A)) + sag * sag * 0.6, n = max(2, round(l / (s * 0.74))), P = (t) => R.V(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - sag * 4 * t * (1 - t), A[2] + (B[2] - A[2]) * t);
  for (let i = 0; i < n; i++) { const a = P(i / n), b = P((i + 1) / n), d = unit(sub(b, a)), o = [0, 1, 2].map((e) => (a[e] + b[e]) / 2), h = unit(cross(d, abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), f = i % 2 ? h : cross(d, h), L = hypot(...sub(b, a)) * 0.66; k.tube(Array.from({ length: 6 }, (_, j) => { const t = (j / 6) * TAU; return [0, 1, 2].map((e) => o[e] + d[e] * sin(t) * L + f[e] * cos(t) * s * 0.21 * R.m); }), thick * R.m, c, { n: 4, closed: true }); }
}
// lattice girder in a plane: two chords that may run together, with struts between and plates at the joints
export function lattice(R, A0, A1, B0, B1, n, z, d, c = IRON) { const P = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (const [a, b] of [[A0, B0], [A1, B1]]) R.bar([a[0], a[1], z], [b[0], b[1], z], d, 0.24, c); for (let i = 0; i < n; i++) { const a = P(A0, B0, i / n), b = P(A1, B1, i / n), e = P(i % 2 ? A0 : A1, i % 2 ? B0 : B1, (i + 1) / n), f = i % 2 ? b : a; R.bar([f[0], f[1], z], [e[0], e[1], z], d * 0.5, 0.13, RUSTY); if (i) R.bar([a[0], a[1], z], [b[0], b[1], z], d * 0.4, 0.1, c); for (const q of [f, e]) for (const s of [1, -1]) R.rivet([q[0], q[1], z + (s * d) / 2], [0, 0, s], 0.055); } }

/* ---------- what moves ---------- */
const Q = new T.Quaternion(), O = new T.Vector3(), axisOf = new T.Vector3();
// Turn about a point and an axis and slide along a direction. angle and shift are functions of the time
export function moving(R, pivot, axis, { angle = () => 0, slide = [0, 1, 0], shift = () => 0 }, draw) {
  const k = R.k, list = k.c.motions, n = list.length, o = R.V(...pivot), d = R.D(...axis), e = R.D(...slide); motion(k, [o[0], o[2]], 0, 0, 'spin', 0, draw);
  const M = list[n]; if (M) k.c.watching?.push(({ cam }) => { if (M.mesh) M.mesh.visible = hypot(cam.position.x - o[0], cam.position.z - o[2]) < 185; }); // from another end of the level the haze has taken it
  if (list[n]) list[n].animate = (m, t) => { Q.setFromAxisAngle(axisOf.set(...d), angle(t)); m.mesh.quaternion.copy(Q); O.set(...o).applyQuaternion(Q); const s = shift(t) * R.m; m.mesh.position.set(o[0] - O.x + e[0] * s, o[1] - O.y + e[1] * s, o[2] - O.z + e[2] * s); };
}
