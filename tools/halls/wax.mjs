// The wax of the painted halls: one thick skin that lies on a ledge, turns over its edge and runs down the face in folds, webs and long points, with the
// candles it came from standing half sunk in it. The skin is a height over the ledge itself (how far along it, how far over the edge), so a fold that starts
// at the foot of a candle goes on over the lip and down. What hangs is melted into it, and all of it is meshed as one piece.
// The top of the ledge is y = 0. Its front face is at z = 0.225 (FACE), half of a balustrade's 0.45; the wax falls down the +z side.
import { MeshoptSimplifier } from 'meshoptimizer';
import { PI, TAU, abs, cos, hypot, max, min, mix, rng, sin, unit } from '../propkit.mjs';
import { clamp, ease, socket, times } from '../propkit2.mjs';

await MeshoptSimplifier.ready;
const WEIGH = [0.1, 0.1, 0.1, 0.16]; // what thinning out costs: normals, shade
// All of it is painted from one clean spot of the sheet, and coloured corner by corner. The grain that goes with the painting would lie on it like scratches,
// and break it into facets wherever a fold turns away from it; so it stays as smooth as wax.
const SPOT = (g) => g.uv('wax', 0.6, 0.45);
const { exp, floor, ceil, sqrt, atan2 } = Math;
export const FACE = 0.225;
const melt = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - (h * h * k) / 4; };
// smooth noise in one and two directions, -1 to 1
const hash = (i, j, s) => { const v = sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return (v - floor(v)) * 2 - 1; };
const wave = (x, s, y = 0) => { const i = floor(x), j = floor(y), f = x - i, h = y - j, a = f * f * (3 - 2 * f), b = h * h * (3 - 2 * h); return mix(mix(hash(i, j, s), hash(i + 1, j, s), a), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), a), b); };

/* ---------- what the wax lies on: (x, y, z) => [u along it, s over the edge (less than 0 on top), n out of it] ---------- */
const B = 0.04; // the edge is a little round
const corner = (out, y) => { const a = out + B, b = y + B, n = hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - B; return [a > 0 && b > 0 ? (atan2(a, b) / PI - 0.25) * 0.1 : a > b ? 0.025 - b : -0.025 + a, n]; };
const LEDGE = { at: (x, y, z) => { const [s, n] = corner(z - FACE, y); return [x, s, n]; }, foot: (u) => [u, FACE, 0, 1] };
// a square pedestal: u goes round it from the middle of its front
const POST = (w) => ({
  at: (x, y, z) => { const X = clamp(x, -w, w), Z = clamp(z, -w, w), out = x === X && z === Z ? max(abs(x), abs(z)) - w : hypot(x - X, z - Z), [s, n] = corner(out, y); return [Z >= w - 1e-6 || (Z > abs(X) && x === X) ? X : X > 0 ? w + (w - Z) : -w - (w - Z), s, n]; },
  foot: (u) => { const q = 0.09, a = abs(u), k = u < 0 ? -1 : 1; if (a < w - q) return [u, w, 0, 1]; if (a > w + q) return [k * w, w - (a - w), k, 0]; const t = (a - w + q) / (2 * q) * PI / 2; return [k * (w - q + sin(t) * q * 0.9), w - q + cos(t) * q * 0.9, k * sin(t), cos(t)]; },
});
const FLOOR = { at: (x, y) => [x, -9, y], foot: () => [0, 0, 0, 1] };
// hung from a soffit: the skin is a curtain, thick on both sides of z = 0
const SOFFIT = { at: (x, y, z) => [x, -y + 0.03, abs(z)], foot: (u) => [u, 0, 0, 1], hung: true };

/* ---------- the wax ---------- */
// candles: [x, z, thickness, height]. pools: [x, z, how wide] what lies on top. webs: [u, half width, how far down] the sheet between the points.
// ice: [u, how long, how thick, out] the points. ties: [u, u2, y, r] threads from one to the next. creeks: lines on a floor
function flow(g, { seed = 1, on = LEDGE, candles = [], pools = [], webs = [], ice = [], holes = [], creeks = [], thick = 0.05, top = 0.03, pale = 1, pleat = 0.11, cell = [0.022, 0.036, 0.022], tris = 2000, sides = 12 }) {
  const R = rng(seed);
  const I = ice.map(([u, len, r, out = 0], i) => { const [x, z, nx, nz] = on.foot(u); return { u, len, r, x, z, nx, nz, out, lean: R(-0.022, 0.022), w: R(TAU), i }; });
  const web = (u) => { let d = -0.02; for (const [c, w, h, p = 1.35] of webs) { const t = 1 - abs(u - c) / w; if (t > 0) d = max(d, h * t ** p); } for (const q of I) { const t = 1 - abs(u - q.u) / (q.r * 2.4 + 0.035); if (t > 0) d = max(d, min(q.len * 0.6, 0.06 + q.r * 2.6) * t ** 0.7); } return d > 0 ? d * (1 + 0.3 * wave(u * 7, seed) + 0.12 * wave(u * 17, seed + 9)) : d; };
  const body = (u) => { let b = 0; for (const [c, w, h] of webs) b = max(b, min(1, h) * ease(1, 0.1, abs(u - c) / w)); return b; };
  // holes: [u, how far down the sheet it is, half width, half height]
  const H = holes.map(([u, k, w, h]) => [u, -web(u) * k, w, h]);
  // folds: round on their backs, sharp between them; they wander and run together on the way down
  const folds = (u, s) => { const q = u + 0.13 * wave(u * 3.7, seed + 10) + 0.05 * wave(s * 1.7 + 3, seed + 1, u * 2.3) + 0.02 * wave(s * 5, seed + 2, u * 3); const a = sin((PI * q) / pleat + 1.6 * wave(q * 3.1, seed + 3)), b = sin((PI * q) / (pleat * 0.56) + 2 * wave(q * 4.3, seed + 4)); return 0.72 * sqrt(a * a + 0.04) + 0.28 * sqrt(b * b + 0.1); };
  // it lies round the foot of every candle, and has gathered on the lip above every point
  pools = [...pools, ...candles.map(([x, z, r]) => [x, z, r * 2.3])];
  if (on === LEDGE) pools = [...pools, ...I.map((q) => [q.u, FACE - 0.05, 0.09 + q.r, 1.1])];
  const lies = (x, z) => { let f = -9; for (const [a, b, r, l = 1] of pools) { const q = 1 - hypot((x - a) / l, z - b) / r; f = f < -8 ? q : -melt(-f, -q, 0.35); } for (const { P, w } of creeks) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], X = b[0] - a[0], Z = b[1] - a[1], t = clamp(((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z)), q = 1 - hypot(x - a[0] - X * t, z - a[1] - Z * t) / w((i - 1 + t) / (P.length - 1)); f = f < -8 ? q : -melt(-f, -q, 0.35); } return f + (on === FLOOR ? 0.5 : 0.34) * wave(x * 5, seed + 5, z * (on === FLOOR ? 5 : 3.5)) + 0.12 * wave(x * 12, seed + 6, z * 9); };
  const skin = (x, z, u, s) => {
    let a = -1, b = -1; const f = folds(u, s);
    if (s < 0.04) { const l = lies(x, z); a = l > 0 ? top * (1 - exp(-l * 4)) * (0.8 + 0.25 * wave(x * 4, seed + 7, z * 4) + 0.25 * (f - 0.4) * ease(-0.3, 0, s)) : l * 0.4; }
    if (s > -0.05) { const d = web(u), e = max(0, s) / max(d, 0.02); b = d > 0 && e < 1 ? (thick * mix(1.15, 0.7, min(1, s / 0.5)) + 0.05 * body(u) * (1 - e)) * (1 - e ** 3) * mix(0.8, 0.25 + 0.95 * f, ease(-0.04, 0.2, s)) : -max(0.02, (e - 1) * max(d, 0.02)) * 1.2; }
    return s <= -0.05 ? a : s >= 0.04 ? b : mix(a, b, ease(-0.05, 0.04, s));
  };
  const C = candles.map(([x, z, r, h]) => ({ x, z, r, h, a: R(TAU), b: R(TAU), runs: times(5, (k) => [((k + R(0.8)) / 5) * TAU, h * R(0.35, 0.92), R(0.16, 0.3)]) }));
  const field = (x, y, z) => {
    const [u, s, n] = on.at(x, y, z); let d;
    const t = skin(x, z, u, s); d = on.hung ? n - t * 1.5 : max(n - t, -n - 0.035);
    if (on.hung) d = max(d, y - 0.03);
    if (s > 0) for (const [c, Y, w, h] of H) d = -melt(-d, hypot((u - c - (y - Y) * 0.06) / w, (y - Y) / h) * w - w, 0.03);
    for (const q of I) {
      const v = max(-y - q.r * 0.5, 0), k = v / q.len; if (k > 1.15) continue; const X = x - q.x, Z = z - q.z, bend = q.lean * k + 0.014 * sin(v * 5 + q.w), du = X * q.nz - Z * q.nx - bend; if (abs(du) > 0.32) continue;
      const kk = min(1, k), r = q.r * (0.66 * (1 - kk) ** 0.62 + 0.55 * exp(-v / (0.05 + q.len * 0.12))) * (1 + 0.1 * sin(v * 11 + q.w * 2) * (1 - kk)) + 0.008, dn = X * q.nx + Z * q.nz - (on.hung ? q.out : r * 0.62 + q.out * min(1, v * 4) - 0.02), e = hypot(du, dn, k > 1 ? (k - 1) * q.len : 0, y > -q.r * 0.5 ? y + q.r * 0.5 : 0) - r;
      d = melt(d, e, 0.045);
    }
    for (const c of C) {
      const X = x - c.x, Z = z - c.z, q = hypot(X, Z); if (q > c.r * 4.5 || y > c.h) continue; const a = atan2(X, Z), foot = exp(-max(0, y) / (c.r * 0.95));
      let r = c.r * (0.93 + 0.12 * ease(c.h * 0.7, c.h * 0.1, y) + foot * (0.55 + 0.28 * sin(3 * a + c.a) + 0.2 * sin(6 * a + c.b))); for (const [w, h, m] of c.runs) { const e = abs(((a - w + PI * 5) % TAU) - PI) / 0.42; if (e < 1) r += c.r * (m * 0.8 + 0.1) * (1 - e * e) ** 1.5 * ease(h + 0.03, h - 0.06, y); }
      d = melt(d, max((q - r) * 0.85, y - c.h * 0.94, -y - 0.03), 0.075);
    }
    return d;
  };
  // where to look for it
  const xs = [...I.flatMap((q) => [q.x - q.r - 0.1, q.x + q.r + 0.1]), ...pools.flatMap(([x, , r, l = 1]) => [x - r * l * 1.25, x + r * l * 1.25]), ...creeks.flatMap(({ P, w }) => P.flatMap(([x], i) => [x - w(i / (P.length - 1)) * 1.4, x + w(i / (P.length - 1)) * 1.4]))],
    zs = [...I.flatMap((q) => [q.z - 0.14, q.z + 0.16 + abs(q.out)]), ...pools.flatMap(([, z, r]) => [z - r * 1.25, z + r * 1.25]), ...creeks.flatMap(({ P, w }) => P.flatMap(([, z], i) => [z - w(i / (P.length - 1)) * 1.4, z + w(i / (P.length - 1)) * 1.4]))],
    lo = [min(...xs), min(-0.08, ...I.map((q) => -q.len - 0.12)), min(...zs)], hi = [max(...xs), max(0.12, ...C.map((q) => q.h + 0.03)), max(...zs)];
  // near a flame the wax is warm and lets its light through
  const warm = (p) => { let k = 0; for (const c of C) k = max(k, exp(-((p[0] - c.x) ** 2 + (p[2] - c.z) ** 2) / (c.r * 2.1) ** 2 - (max(0, c.h * 0.85 - p[1]) / (0.12 + c.h * 0.5)) ** 2)); return [1 + 0.75 * k, 1 + 0.36 * k, 1 - 0.12 * k]; };
  // the hollow of a fold is darker than the light in the game would make it
  const hollow = (x, y, z) => { const [u, s] = on.at(x, y, z); return s < -0.25 || on === FLOOR ? 0 : clamp((0.78 - folds(u, s)) * 1.8) * mix(0.4 * ease(-0.2, 0, s), 1, ease(0, 0.3, s)) * (webs.length && s > web(u) ? 0.25 : 1); };
  cast(g, field, lo, hi, cell, tris, on, warm, hollow, (x, y, z) => { const [u, s] = on.at(x, y, z); return on === FLOOR ? 0.35 * clamp(wave(x * 6, seed + 8, z * 6)) : ease(0.55, 0.95, folds(u, s)) * ease(-0.2, 0.5, wave(u * 6, seed + 11)) * exp(-(((s - 0.02) / 0.13) ** 2)); }, pale); const from = g.p.length;
  for (const c of C) taper(g, c, sides, warm);
}

// The candle itself, round and smooth, from where the wax that ran down it has left it bare. Its rim is burnt lower on one side; the runs are in the skin
function taper(g, { x, z, r, h, a: a0 }, n, warm) {
  const dip = min(0.25 * h, r * 0.7), rim = (a) => 0.5 + 0.38 * cos(a - a0) + 0.12 * cos(2 * a + a0),
    rows = [[1.03, 0.22, 0, 1, 0.05, 0.9], [1, 0.62, 0, 1, 0.03, 1], [0.985, 1, -0.32, 1, 0.1, 1.08], [0.95, 1, -0.1, 0.75, 0.7, 1.16], [0.84, 1, 0, 0, 1, 1.18], [0.7, 1, -0.12, -0.6, 0.8, 1.08], [0.45, 1, -0.5, -0.3, 0.95, 0.95]],
    Q = rows.map(([k, f, d, o, up, c]) => times(n + 1, (i) => { const a = (i / n) * TAU, q = r * k * (1 + 0.035 * sin(2 * a + a0)), p = [x + sin(a) * q, f < 1 ? h * f : h - dip * rim(a) + d * r, z + cos(a) * q], w = warm(p); return g.v(p, unit([sin(a) * o, up, cos(a) * o]), SPOT(g), { c: ivory([0.67 * c * w[0], 0.655 * c * w[1], 0.67 * c * w[2]]) }); }));
  for (let i = 1; i < Q.length; i++) for (let k = 0; k < n; k++) { g.tri(Q[i - 1][k], Q[i - 1][k + 1], Q[i][k + 1]); g.tri(Q[i - 1][k], Q[i][k + 1], Q[i][k]); }
  const y = h - dip * 0.5 - r * 0.55, o = g.v([x, y, z], [0, 1, 0], SPOT(g), { c: ivory([1.24, 1.05, 0.96]) }), top = [x + r * 0.1, h - dip * 0.5 + r * 0.5, z + r * 0.06], t = max(0.007, r * 0.09); for (let k = 0; k < n; k++) g.tri(o, Q.at(-1)[k], Q.at(-1)[k + 1]);
  g.tube([[x, y, z], [x - r * 0.03, mix(y, top[1], 0.6), z], top], (k) => t * (1 - 0.35 * k), { n: 3, tile: 'char' });
  socket(g, 'wick', top, { size: +clamp(0.55 + r * 3.2, 0.6, 1.1).toFixed(2) });
}

// A field into triangles, in cells that may be longer than they are wide (what hangs is long), thinned, with the shade of its own folds
function cast(g, f, lo, hi, c, tris, on, warm, hollow, sheen, pale) {
  const n = lo.map((v, k) => ceil((hi[k] - v) / c[k]) + 2), o = lo.map((v, k) => v - c[k] * 0.5), V = new Float32Array(n[0] * n[1] * n[2]), at = (i, j, k) => i + n[0] * (j + n[1] * k), edge = (i, m) => i === 0 || i === m - 1;
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) V[at(i, j, k)] = edge(i, n[0]) || edge(j, n[1]) || edge(k, n[2]) ? 1 : f(o[0] + i * c[0], o[1] + j * c[1], o[2] + k * c[2]);
  const id = new Map(), pos = [], T = [], vert = (i, j, k) => {
    const q = at(i, j, k); if (id.has(q)) return id.get(q); const s = [0, 0, 0]; let m = 0;
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) { const e = a | b, u = V[at(i + (a & 1), j + ((a >> 1) & 1), k + (a >> 2))], v = V[at(i + (e & 1), j + ((e >> 1) & 1), k + (e >> 2))]; if (u < 0 !== v < 0) { const t = u / (u - v); s[0] += (a & 1) + (b === 1 ? t : 0); s[1] += ((a >> 1) & 1) + (b === 2 ? t : 0); s[2] += (a >> 2) + (b === 4 ? t : 0); m++; } }
    id.set(q, pos.length / 3); pos.push(...[i, j, k].map((v, h) => o[h] + (v + s[h] / m) * c[h])); return id.get(q);
  }, quad = (v, ...Q) => { const [a, b, d, e] = Q.map((p) => vert(...p)); v ? T.push(a, b, d, a, d, e) : T.push(a, d, b, a, e, d); };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const v = V[at(i, j, k)] < 0;
    if (v !== V[at(i + 1, j, k)] < 0) quad(v, [i, j - 1, k - 1], [i, j, k - 1], [i, j, k], [i, j - 1, k]);
    if (v !== V[at(i, j + 1, k)] < 0) quad(v, [i - 1, j, k - 1], [i - 1, j, k], [i, j, k], [i, j, k - 1]);
    if (v !== V[at(i, j, k + 1)] < 0) quad(v, [i - 1, j - 1, k], [i, j - 1, k], [i, j, k], [i - 1, j, k]); }
  const slope = (x, y, z, e = 0.009) => [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)].map((v) => v / 2 / e);
  const P = new Float32Array(pos), N = P.length / 3, A = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    let p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; for (let k = 0; k < 2; k++) { const s = slope(...p), l = max(0.25, s[0] ** 2 + s[1] ** 2 + s[2] ** 2), d = clamp(f(...p) / l, -0.015, 0.015); p = p.map((v, h) => v - s[h] * d); } P.set(p, i * 3);
    const a = slope(...p, 0.02), b = slope(...p, 0.055), m = unit(a.map((v, h) => v * 0.5 + b[h])); let shut = 0; for (const [h, w] of [[0.04, 0.3], [0.09, 0.4], [0.18, 0.3]]) shut += w * clamp(1 - f(p[0] + m[0] * h, p[1] + m[1] * h, p[2] + m[2] * h) / h); A.set([...m, max(shut, 0.4 * shut + 0.95 * hollow(...p))], i * 4);
  }
  // what lies against the stone, or looks at it, is seen by nobody
  const hidden = (t) => !on.hung && [0, 1, 2].every((k) => { const v = T[t + k], [x, y, z] = P.subarray(v * 3, v * 3 + 3), [u, , out] = on.at(x, y, z), [, , nx, nz] = on.foot(u); return (out < -0.012 && y > -0.42) || (y < -0.03 && A[v * 4] * nx + A[v * 4 + 2] * nz < -0.55); }), keep = []; for (let t = 0; t < T.length; t += 3) if (!hidden(t)) keep.push(T[t], T[t + 1], T[t + 2]);
  const J = keep.length / 3 > tris ? MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(keep), P, 3, A, 4, WEIGH, null, tris * 3, 0.2, [])[0] : keep, to = new Map();
  // The game darkens a face by how sharply its light turns inwards, all of the face alike: so the light is spread over the neighbours, and the folds stay soft
  const near = new Map(); for (let t = 0; t < J.length; t += 3) for (let k = 0; k < 3; k++) { const v = J[t + k]; if (!near.has(v)) near.set(v, new Set()); near.get(v).add(J[t + (k + 1) % 3]).add(J[t + (k + 2) % 3]); }
  for (let k = 0; k < 2; k++) { const was = A.slice(); for (const [v, L] of near) { const m = [0, 0, 0, 0]; for (const q of L) for (let h = 0; h < 4; h++) m[h] += was[q * 4 + h] / L.size; const n = unit([0, 1, 2].map((h) => was[v * 4 + h] * 0.5 + m[h] * 0.5)); A.set([...n, was[v * 4 + 3] * 0.85 + m[3] * 0.15], v * 4); } }
  for (const v of J) {
    if (!to.has(v)) {
      const p = [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], m = [A[v * 4], A[v * 4 + 1], A[v * 4 + 2]], shut = A[v * 4 + 3], thin = clamp((f(p[0] - m[0] * 0.035, p[1] - m[1] * 0.035, p[2] - m[2] * 0.035) + 0.022) / 0.03);
      to.set(v, g.v(p, m, SPOT(g), { c: ivory(tint(p, m, shut, thin, sheen(...p)).map((v, i) => v * pale * warm(p)[i] * (1 + 0.09 * wave((p[0] - p[2]) * 19, 5, p[1] * 1.6 + p[2] * 2)))) }));
    }
  }
  for (let t = 0; t < J.length; t += 3) g.i.push(to.get(J[t]), to.get(J[t + 1]), to.get(J[t + 2]));
}
// cool old ivory; the folds are darker and a little warmer, what is thin lets the light through, and what hangs far down gets less of it
// The game takes a warm bright brown for gilding (js/gfx.js, METAL), so no wax may be redder than this
const ivory = ([r, g, b]) => [r, max(g, r * 0.84), max(b, r * 0.77)];
const tint = (p, m, shut, thin, sheen) => {
  const low = clamp(-p[1] / 1.6) ** 0.7, w = clamp(shut * 1.15), k = mix(1, 0.27, w) * mix(1, 0.74, clamp(m[1])) * mix(1, 0.92, low) * (1 + 0.12 * thin) + 0.14 * max(0, m[1] * 0.6 + m[2] * 0.8) ** 8 * (1 - w) * (1 - low) + 0.34 * sheen * (1 - w);
  return [0.68 * k * mix(1, 0.94, low), 0.665 * k * mix(1, 0.94, w), 0.72 * k * mix(1, 0.78, w) * mix(1, 1.1, low)];
};

/* ---------- the pieces ---------- */
const o = { part: 'main', origin: 'base', deep: 0, ground: false };

export const HALLS = [(make) => {
  const flowing = (name, spec) => make('halls', name, (g) => flow(g, spec), o);
  // one great tongue a little left of the middle under the tallest candle
  flowing('hallFlowRailA', { seed: 11, tris: 2300,
    candles: [[-0.18, 0.02, 0.125, 0.66], [0.24, 0.06, 0.1, 0.3], [-0.62, -0.02, 0.075, 0.26], [0.62, -0.04, 0.07, 0.2]],
    pools: [[-0.2, 0.02, 0.36, 1.6], [0.45, 0.03, 0.28, 1.5], [-0.72, 0.05, 0.24, 1.3], [0.85, 0.12, 0.18, 1.6]],
    webs: [[-0.16, 0.47, 1.24, 0.88], [0.2, 0.34, 0.46, 1], [-0.62, 0.34, 0.2, 1], [0.6, 0.34, 0.19, 1]],
    ice: [[-0.2, 2.1, 0.112], [-0.05, 1.6, 0.079], [-0.34, 1.35, 0.073], [-0.45, 0.72, 0.059], [0.12, 1, 0.073], [0.27, 1.25, 0.066], [0.4, 0.5, 0.046], [0.56, 0.85, 0.055], [0.7, 0.24, 0.04], [0.88, 0.42, 0.045], [1.03, 0.16, 0.034], [-0.6, 0.4, 0.046], [-0.73, 0.95, 0.061], [-0.88, 0.3, 0.04], [-1, 0.18, 0.034]], holes: [[-0.29, 0.62, 0.03, 0.13], [0.06, 0.72, 0.028, 0.1]] });
  // two that ran down side by side with the bare stone between them, the right one the longer; the candles crowd over the right one
  flowing('hallFlowRailB', { seed: 23, tris: 2200,
    candles: [[0.5, 0.0, 0.13, 0.5], [0.24, -0.06, 0.085, 0.34], [0.78, 0.05, 0.08, 0.24], [-0.5, 0.0, 0.1, 0.42], [-0.76, 0.04, 0.075, 0.17]],
    pools: [[0.5, 0.0, 0.36, 1.25], [-0.55, 0.03, 0.3, 1.35], [0.0, 0.06, 0.16, 1.7], [0.95, 0.1, 0.14, 1.3]],
    webs: [[0.52, 0.36, 0.82, 0.8], [-0.56, 0.34, 0.38, 0.88], [0.02, 0.22, 0.09, 1]],
    ice: [[0.5, 1.5, 0.103], [0.63, 1.12, 0.073], [0.38, 0.95, 0.077], [0.76, 0.55, 0.053], [0.25, 0.46, 0.048], [0.9, 0.86, 0.053], [1.01, 0.2, 0.034], [0.1, 0.2, 0.032], [-0.1, 0.32, 0.037], [-0.3, 0.26, 0.04], [-0.44, 0.7, 0.066], [-0.57, 0.92, 0.074], [-0.7, 0.42, 0.048], [-0.83, 0.62, 0.048], [-0.94, 0.2, 0.032]], holes: [[0.44, 0.7, 0.026, 0.1], [-0.51, 0.6, 0.024, 0.07]] });
  // a low even crust with a fringe under it, that gathers into one long run at its right end
  flowing('hallFlowRailC', { seed: 37, tris: 2300,
    candles: [[-0.92, 0.0, 0.08, 0.3], [-0.6, 0.05, 0.095, 0.5], [-0.3, -0.04, 0.07, 0.18], [0.1, 0.02, 0.08, 0.27], [0.55, -0.02, 0.12, 0.58], [0.82, 0.06, 0.08, 0.22]],
    pools: [[-0.75, 0.03, 0.3, 1.6], [-0.1, 0.05, 0.25, 1.9], [0.65, 0.02, 0.34, 1.5], [1.12, 0.12, 0.14, 1.2]],
    webs: [[-0.5, 0.84, 0.19, 0.48], [0.72, 0.4, 0.78, 0.92], [0.25, 0.34, 0.13, 1]],
    ice: [[-1.12, 0.22, 0.034], [-0.99, 0.5, 0.048], [-0.86, 0.3, 0.042], [-0.72, 0.66, 0.055], [-0.6, 0.36, 0.045], [-0.47, 0.24, 0.037], [-0.33, 0.5, 0.048], [-0.17, 0.3, 0.04], [0, 0.42, 0.045], [0.15, 0.16, 0.032], [0.3, 0.36, 0.045], [0.45, 0.6, 0.055], [0.57, 0.92, 0.066], [0.7, 1.85, 0.099], [0.83, 1.25, 0.071], [0.95, 0.66, 0.055], [1.1, 0.34, 0.04]], holes: [[0.76, 0.66, 0.028, 0.11], [0.63, 0.6, 0.022, 0.07]] });
  // under the rim of a terrace: a curtain in two waves, each with a point as long as two men
  flowing('hallFlowLongA', { seed: 41, tris: 2100, cell: [0.026, 0.045, 0.026], pleat: 0.14, thick: 0.065, sides: 10,
    candles: [[-1.45, 0.0, 0.1, 0.34], [-1.1, 0.03, 0.14, 0.7], [-0.75, -0.08, 0.09, 0.28], [-0.2, 0.04, 0.08, 0.2], [0.5, -0.03, 0.1, 0.42], [0.85, 0.05, 0.13, 0.55], [1.25, -0.02, 0.085, 0.24]],
    pools: [[-1.15, 0.0, 0.4, 1.7], [-0.2, 0.05, 0.26, 2.0], [0.85, 0.0, 0.4, 1.7], [-1.8, 0.12, 0.15, 1.3], [1.7, 0.1, 0.17, 1.4]],
    webs: [[-1.05, 0.7, 1.56, 0.96], [0.85, 0.55, 1.05, 0.88], [0, 1, 0.27, 0.56], [1.45, 0.45, 0.27, 1], [-1.6, 0.45, 0.36, 1]],
    ice: [[-1.08, 3.35, 0.145], [-0.9, 2.3, 0.106], [-1.27, 2.05, 0.099], [-1.42, 1.1, 0.073], [-0.73, 1.35, 0.079], [-1.58, 1.6, 0.069], [-1.75, 0.5, 0.048], [-1.92, 0.24, 0.04], [-0.55, 0.62, 0.059], [-0.38, 1, 0.059], [-0.2, 0.4, 0.045], [0, 0.75, 0.058], [0.18, 0.34, 0.045], [0.36, 0.95, 0.066], [0.52, 0.6, 0.059], [0.68, 1.5, 0.082], [0.85, 2.5, 0.125], [1.02, 1.8, 0.092], [1.2, 0.8, 0.063], [1.38, 1.25, 0.061], [1.56, 0.4, 0.045], [1.75, 0.65, 0.048], [1.92, 0.2, 0.034]], holes: [[-1.17, 0.6, 0.04, 0.17], [-0.98, 0.78, 0.034, 0.14], [0.77, 0.7, 0.034, 0.12]] });
  // and one that hangs from its left side, shorter and shorter to the right
  flowing('hallFlowLongB', { seed: 59, tris: 2100, cell: [0.026, 0.045, 0.026], pleat: 0.14, thick: 0.065, sides: 10,
    candles: [[-1.5, 0.02, 0.12, 0.48], [-1.2, -0.06, 0.085, 0.26], [-0.4, 0.0, 0.14, 0.62], [-0.05, 0.05, 0.09, 0.32], [0.6, -0.02, 0.08, 0.2], [1.3, 0.02, 0.1, 0.38]],
    pools: [[-1.35, 0.0, 0.38, 1.6], [-0.3, 0.02, 0.4, 1.6], [0.7, 0.06, 0.25, 1.9], [1.4, 0.03, 0.3, 1.5]],
    webs: [[-0.35, 0.84, 1.37, 1.08], [-1.4, 0.55, 0.82, 1], [0.6, 0.79, 0.32, 0.64], [1.35, 0.45, 0.42, 1]],
    ice: [[-1.92, 0.3, 0.04], [-1.77, 0.75, 0.055], [-1.6, 1.25, 0.074], [-1.42, 2.2, 0.106], [-1.26, 1.45, 0.077], [-1.1, 0.7, 0.059], [-0.94, 1, 0.059], [-0.78, 0.55, 0.053], [-0.62, 1.7, 0.087], [-0.46, 2.35, 0.106], [-0.28, 3, 0.132], [-0.12, 1.75, 0.087], [0.05, 1.1, 0.073], [0.22, 1.4, 0.066], [0.4, 0.5, 0.05], [0.58, 0.85, 0.059], [0.75, 0.36, 0.042], [0.92, 0.55, 0.048], [1.1, 0.25, 0.04], [1.26, 0.8, 0.061], [1.42, 1.15, 0.069], [1.58, 0.5, 0.048], [1.75, 0.3, 0.04], [1.9, 0.5, 0.04]], holes: [[-0.37, 0.7, 0.038, 0.17], [-0.54, 0.62, 0.032, 0.11], [-1.34, 0.62, 0.03, 0.09]] });
  // from a soffit: nothing but points, and the web they come out of. It goes 0.03 up into the stone
  flowing('hallFlowIcicles', { seed: 61, on: SOFFIT, pale: 1.15, tris: 1600, cell: [0.02, 0.045, 0.02], pleat: 0.13, thick: 0.05,
    webs: [[-0.12, 0.36, 0.62, 0.88], [0.35, 0.3, 0.34, 1], [-0.55, 0.2, 0.16, 1], [0, 0.72, 0.09, 0.4]],
    ice: [[-0.7, 0.2, 0.027, 0], [-0.58, 0.52, 0.04, 0.02], [-0.46, 0.26, 0.031, -0.05], [-0.34, 0.85, 0.054, -0.02], [-0.22, 0.6, 0.047, 0.05], [-0.1, 1.76, 0.084, 0], [0.03, 1.15, 0.06, -0.04], [0.14, 0.45, 0.04, 0.05], [0.25, 0.32, 0.036, -0.03], [0.36, 0.98, 0.056, 0.01], [0.47, 0.6, 0.043, -0.05], [0.58, 0.24, 0.029, 0.03], [0.69, 0.42, 0.031, 0]], holes: [[-0.03, 0.6, 0.024, 0.07]] });
  // over a square pedestal, down its front and both sides
  flowing('hallFlowPost', { seed: 71, on: POST(0.4), tris: 2100, pleat: 0.12,
    candles: [[-0.08, 0.02, 0.13, 0.6], [0.2, 0.14, 0.095, 0.32], [-0.22, 0.24, 0.075, 0.18]],
    pools: [[0, 0.02, 0.44], [-0.26, 0.26, 0.26], [0.28, 0.25, 0.25], [-0.3, -0.12, 0.2], [0.3, -0.1, 0.2]],
    webs: [[-0.1, 0.4, 0.75, 1.1], [0.42, 0.3, 0.45], [0.75, 0.3, 0.6], [-0.7, 0.4, 0.35, 0.8]],
    ice: [[-0.12, 1.5, 0.091], [0.02, 1, 0.067], [-0.25, 0.8, 0.061], [0.16, 0.5, 0.049], [0.29, 0.3, 0.041], [0.42, 0.95, 0.067], [0.58, 0.45, 0.046], [0.72, 1.2, 0.073], [0.86, 0.7, 0.055], [1.02, 0.3, 0.039], [-0.42, 0.42, 0.051], [-0.56, 0.7, 0.055], [-0.72, 0.36, 0.044], [-0.86, 0.85, 0.056], [-1.02, 0.28, 0.037]], holes: [[-0.05, 0.62, 0.026, 0.09]] });
  // on a floor: they have run together at the back, and it has crept out from them
  flowing('hallFlowFloor', { seed: 83, on: FLOOR, tris: 2100, cell: [0.032, 0.016, 0.032], top: 0.026, sides: 10,
    candles: [[0.0, 0.0, 0.14, 0.78], [0.3, 0.08, 0.105, 0.42], [-0.32, 0.06, 0.115, 0.52], [0.12, 0.34, 0.09, 0.26], [-0.2, 0.38, 0.08, 0.17], [0.62, 0.2, 0.085, 0.24], [-0.68, 0.16, 0.08, 0.3]],
    pools: [[0, 0.14, 0.52, 1.5], [0.5, 0.26, 0.34], [-0.55, 0.24, 0.36], [0.72, 0.78, 0.22, 1.5], [-0.95, 0.66, 0.26, 1.7], [0.1, 0.9, 0.24, 1.2], [1.35, 0.42, 0.16, 1.7], [0.42, 1.5, 0.13, 1.6], [-1.52, 0.98, 0.1, 1.6], [-0.35, 1.36, 0.09, 1.3]],
    creeks: [{ P: [[0.1, 0.3], [0.25, 0.75], [0.12, 1.1], [0.36, 1.45], [0.62, 1.62]], w: (t) => 0.3 * (1 - t) ** 0.7 + 0.05 }, { P: [[-0.3, 0.3], [-0.7, 0.55], [-1.0, 0.72], [-1.4, 0.74], [-1.68, 0.6]], w: (t) => 0.32 * (1 - t) ** 0.8 + 0.045 }, { P: [[0.45, 0.25], [0.85, 0.45], [1.2, 0.36], [1.64, 0.48]], w: (t) => 0.28 * (1 - t) ** 0.8 + 0.045 }, { P: [[0.5, 0.5], [0.8, 0.85], [1.12, 1.02]], w: (t) => 0.2 * (1 - t) + 0.05 }, { P: [[-0.35, 0.4], [-0.5, 0.9], [-0.76, 1.16]], w: (t) => 0.2 * (1 - t) + 0.05 }] });
}];
