// The wax of the painted halls: one thick skin that lies on a ledge, turns over its edge and runs down the face in folds, webs and long points, with the
// candles it came from standing half sunk in it. The skin is a height over the ledge itself (how far along it, how far over the edge), so a fold that starts
// at the foot of a candle goes on over the lip and down. What hangs is melted into it, and all of it is meshed as one piece.
// The top of the ledge is y = 0. Its front face is at z = 0.225 (FACE), half of a balustrade's 0.45; the wax falls down the +z side.
import { MeshoptSimplifier } from 'meshoptimizer';
import { PI, TAU, abs, cos, hypot, max, min, mix, rng, sin, unit } from '../propkit.mjs';
import { candle, clamp, ease, fold, times } from '../propkit2.mjs';

await MeshoptSimplifier.ready;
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
function flow(g, { seed = 1, on = LEDGE, candles = [], pools = [], webs = [], ice = [], ties = [], creeks = [], thick = 0.05, top = 0.04, pleat = 0.11, cell = [0.024, 0.05, 0.024], tris = 2000, sides = 10 }) {
  const R = rng(seed);
  const I = ice.map(([u, len, r, out = 0], i) => { const [x, z, nx, nz] = on.foot(u); return { u, len, r, x, z, nx, nz, out, lean: R(-0.035, 0.035), w: R(TAU), i }; });
  const web = (u) => { let d = -0.02; for (const [c, w, h, p = 1.35] of webs) { const t = 1 - abs(u - c) / w; if (t > 0) d = max(d, h * t ** p); } for (const q of I) { const t = 1 - abs(u - q.u) / (q.r * 2.4 + 0.035); if (t > 0) d = max(d, min(q.len * 0.6, 0.06 + q.r * 2.6) * t ** 0.7); } return d > 0 ? d * (1 + 0.16 * wave(u * 9, seed)) : d; };
  // folds: round on their backs, sharp between them; they wander and run together on the way down
  const folds = (u, s) => { const q = u + 0.05 * wave(s * 1.7 + 3, seed + 1, u * 2.3) + 0.02 * wave(s * 5, seed + 2, u * 3); return 0.62 * abs(sin((PI * q) / pleat + 2.4 * wave(q * 3.1, seed + 3))) + 0.38 * abs(sin((PI * q) / (pleat * 0.43) + 3 * wave(q * 5.3, seed + 4))); };
  const lies = (x, z) => { let f = -9; for (const [a, b, r, l = 1] of pools) { const q = 1 - hypot((x - a) / l, z - b) / r; f = f < -8 ? q : -melt(-f, -q, 0.35); } for (const { P, w } of creeks) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], X = b[0] - a[0], Z = b[1] - a[1], t = clamp(((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z)), q = 1 - hypot(x - a[0] - X * t, z - a[1] - Z * t) / w((i - 1 + t) / (P.length - 1)); f = f < -8 ? q : -melt(-f, -q, 0.35); } return f + 0.2 * wave(x * 7, seed + 5, z * 7) + 0.1 * wave(x * 17, seed + 6, z * 17); };
  const skin = (x, z, u, s) => {
    let a = -1, b = -1; const f = s < 0.03 || !webs.length || s > 0.6 ? folds(u, s) : folds(u, s);
    if (s < 0.04) { const l = lies(x, z); a = l > 0 ? top * (1 - exp(-l * 5)) * (0.72 + 0.3 * wave(x * 5, seed + 7, z * 5) + 0.45 * f * ease(-0.22, 0, s)) : l * 0.4; }
    if (s > -0.05) { const d = web(u), e = max(0, s) / max(d, 0.02); b = d > 0 && e < 1 ? thick * (1 - e ** 4) * (0.42 + 0.75 * f) * mix(1.25, 0.75, min(1, s / 0.5)) : -max(0.02, (e - 1) * max(d, 0.02)) * 1.2; }
    return s <= -0.05 ? a : s >= 0.04 ? b : mix(a, b, ease(-0.05, 0.04, s));
  };
  const C = candles.map(([x, z, r, h]) => ({ x, z, r, h, a: R(TAU), b: R(TAU), runs: times(5, (k) => [((k + R(0.8)) / 5) * TAU, h * R(0.35, 0.92), R(0.16, 0.3)]) }));
  const field = (x, y, z) => {
    const [u, s, n] = on.at(x, y, z); let d;
    const t = skin(x, z, u, s); d = on.hung ? n - t * 1.5 : max(n - t, -n - 0.035);
    if (on.hung) d = max(d, y - 0.03);
    for (const q of I) {
      const v = max(-y - q.r * 0.5, 0), k = v / q.len; if (k > 1.15) continue; const X = x - q.x, Z = z - q.z, bend = q.lean * k + 0.014 * sin(v * 5 + q.w), du = X * q.nz - Z * q.nx - bend; if (abs(du) > 0.32) continue;
      const kk = min(1, k), r = q.r * (0.85 * (1 - kk) ** 0.72 + 0.4 * exp(-v / 0.1)) * (1 + 0.13 * sin(v * 13 + q.w * 2) * (1 - kk)) + 0.007, dn = X * q.nx + Z * q.nz - (on.hung ? q.out : r * 0.62 + q.out * min(1, v * 4) - 0.02), e = hypot(du, dn, k > 1 ? (k - 1) * q.len : 0, y > -q.r * 0.5 ? y + q.r * 0.5 : 0) - r;
      d = melt(d, e, 0.045);
    }
    for (const [a, b, Y, r] of ties) { const [x0, z0, nx, nz] = on.foot((a + b) / 2), h = abs(b - a) / 2, X = (x - x0) * nz - (z - z0) * nx, N = (x - x0) * nx + (z - z0) * nz - (on.hung ? 0 : 0.03), t = clamp(X / h, -1, 1); d = melt(d, hypot(X - t * h, y - Y - 0.05 * t * t, N) - r, 0.05); }
    for (const c of C) {
      const X = x - c.x, Z = z - c.z, q = hypot(X, Z); if (q > c.r * 4.5 || y > c.h) continue; const a = atan2(X, Z), foot = exp(-max(0, y) / (c.r * 1.05));
      let r = c.r * (0.9 + foot * (0.8 + 0.3 * sin(3 * a + c.a) + 0.22 * sin(7 * a + c.b))); for (const [w, h, m] of c.runs) { const e = abs(((a - w + PI * 5) % TAU) - PI) / 0.34; if (e < 1) r += c.r * m * (1 - e * e) * ease(h + 0.02, h - 0.05, y); }
      d = melt(d, max((q - r) * 0.85, y - c.h * 0.93, -y - 0.03), 0.035);
    }
    return d;
  };
  // where to look for it
  const xs = [...I.flatMap((q) => [q.x - q.r - 0.1, q.x + q.r + 0.1]), ...pools.flatMap(([x, , r, l = 1]) => [x - r * l * 1.25, x + r * l * 1.25]), ...creeks.flatMap(({ P, w }) => P.flatMap(([x], i) => [x - w(i / (P.length - 1)) * 1.4, x + w(i / (P.length - 1)) * 1.4]))],
    zs = [...I.flatMap((q) => [q.z - 0.14, q.z + 0.16 + abs(q.out)]), ...pools.flatMap(([, z, r]) => [z - r * 1.25, z + r * 1.25]), ...creeks.flatMap(({ P, w }) => P.flatMap(([, z], i) => [z - w(i / (P.length - 1)) * 1.4, z + w(i / (P.length - 1)) * 1.4]))],
    lo = [min(...xs), min(-0.08, ...I.map((q) => -q.len - 0.12)), min(...zs)], hi = [max(...xs), max(0.12, ...C.map((q) => q.h + 0.03)), max(...zs)];
  cast(g, field, lo, hi, cell, tris, on);
  for (const c of C) candle(g, [c.x, 0, c.z], { r: c.r, h: c.h, n: sides, runs: 3, lit: { size: +clamp(0.55 + c.r * 3.2, 0.6, 1.1).toFixed(2) }, c: [1.02] * 1 });
}

// A field into triangles, in cells that may be longer than they are wide (what hangs is long), thinned, with the shade of its own folds
function cast(g, f, lo, hi, c, tris, on) {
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
    const m = unit(slope(...p, 0.014)); let shut = 0; for (const [h, w] of [[0.025, 0.3], [0.06, 0.4], [0.14, 0.3]]) shut += w * clamp(1 - f(p[0] + m[0] * h, p[1] + m[1] * h, p[2] + m[2] * h) / h); A.set([...m, shut], i * 4);
  }
  // what lies against the stone is seen by nobody
  const hidden = (t) => !on.hung && [0, 1, 2].every((k) => { const v = T[t + k]; return on.at(P[v * 3], P[v * 3 + 1], P[v * 3 + 2])[2] < -0.012 && P[v * 3 + 1] > -0.42; }), keep = []; for (let t = 0; t < T.length; t += 3) if (!hidden(t)) keep.push(T[t], T[t + 1], T[t + 2]);
  const J = keep.length / 3 > tris ? MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(keep), P, 3, A, 4, [0.35, 0.35, 0.35, 0.5], null, tris * 3, 0.2, ['LockBorder'].slice(1))[0] : keep, to = new Map(), u0 = g.R(2), v0 = g.R(2);
  for (const v of J) {
    if (!to.has(v)) {
      const p = [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], m = [A[v * 4], A[v * 4 + 1], A[v * 4 + 2]], shut = A[v * 4 + 3], thin = clamp((f(p[0] - m[0] * 0.035, p[1] - m[1] * 0.035, p[2] - m[2] * 0.035) + 0.022) / 0.03);
      to.set(v, g.v(p, m, g.uv('wax', fold(u0 + (p[0] + p[2] * 0.7) / 0.9), fold(v0 + (p[1] - p[2] * 0.6) / 1.9)), { c: tint(p, m, shut, thin) }));
    }
  }
  for (let t = 0; t < J.length; t += 3) g.i.push(to.get(J[t]), to.get(J[t + 1]), to.get(J[t + 2]));
}
// cool old ivory; the folds are darker and a little warmer, what is thin lets the light through, and what hangs far down gets less of it
const tint = (p, m, shut, thin) => {
  const k = mix(1, 0.36, clamp(shut * 1.25)) * mix(0.8, 1.04, 0.5 + 0.5 * m[1]) * mix(1, 0.8, clamp(-p[1] / 3)) * (1 + 0.12 * thin), w = clamp(shut * 1.2);
  return [0.86 * k, 0.85 * k * mix(1, 0.95, w), 0.86 * k * mix(1, 0.84, w)];
};

/* ---------- the pieces ---------- */
// short ones between the long ones, never two alike
const fringe = (seed, u0, u1, step, len, r) => { const R = rng(seed), out = []; for (let u = u0; u < u1; u += R(step * 0.5, step * 1.6)) { const q = R(); out.push([u, mix(len[0], len[1], q ** 2.2), mix(r[0], r[1], 0.6 * q + 0.4 * R())]); } return out; };
const o = { part: 'main', origin: 'edge', deep: 0, ground: false };

export const HALLS = [(make) => {
  const flowing = (name, spec) => make('halls', name, (g) => flow(g, spec), o);
  // one great tongue a little left of the middle under the tallest candle
  flowing('hallFlowRailA', { seed: 11, tris: 2600,
    candles: [[-0.18, 0.02, 0.125, 0.66], [0.24, 0.06, 0.1, 0.3], [-0.62, -0.02, 0.075, 0.26], [0.62, -0.04, 0.07, 0.2]],
    pools: [[-0.2, 0.02, 0.36, 1.6], [0.45, 0.03, 0.28, 1.5], [-0.72, 0.05, 0.24, 1.3], [0.85, 0.12, 0.18, 1.6]],
    webs: [[-0.16, 0.42, 1.35, 1.1], [0.2, 0.3, 0.5], [-0.62, 0.3, 0.22], [0.6, 0.3, 0.2]],
    ice: [[-0.2, 2.1, 0.085], [-0.05, 1.6, 0.06], [-0.34, 1.35, 0.055], [-0.45, 0.72, 0.045], [0.12, 1.0, 0.055], [0.27, 1.25, 0.05], [0.4, 0.5, 0.035], [0.56, 0.85, 0.042], [0.7, 0.24, 0.03], [0.88, 0.42, 0.034], [1.03, 0.16, 0.026], [-0.6, 0.4, 0.035], [-0.73, 0.95, 0.046], [-0.88, 0.3, 0.03], [-1.0, 0.18, 0.026]], ties: [[-0.34, -0.45, -0.55, 0.014], [0.12, 0.27, -0.72, 0.016]] });
}];
