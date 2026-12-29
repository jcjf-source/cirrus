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
// candles: [x, z, thickness, height]. pools: [x, z, how wide, how much wider than deep] what lies on top. runs: [u, how long, half width at the edge, how far
// it strays sideways, which candle it comes from, how far out of the wall]: what was poured, one over another, from the foot of its candle over the edge and
// down to a round drop. From each run to the next goes a thin torn skin, `web` of their length, with holes in it; not over the breaks. creeks: lines on a floor
function flow(g, { seed = 1, on = LEDGE, candles = [], pools = [], runs = [], breaks = [], web = 0.92, creeks = [], thick = 0.028, top = 0.042, pale = 1, skirt = 0, cell = [0.022, 0.036, 0.022], tris = 2000, sides = 12 }) {
  const R = rng(seed);
  const I = runs.map(([u, len, w, stray = 0, from, out = 0], i) => { const [x, z] = on.foot(u), c = candles[from], tip = 0.012 + w * 0.1; return { u, len, w, stray, out, x, z, tip, i, T: 0.026 + 0.34 * w, back: on === LEDGE ? (c ? c[1] - FACE : -0.2) : -0.12, to: c && on === LEDGE ? c[0] : u, lobes: w > 0.07 ? R(1.6, 2.3) : 0, a: R(TAU), bend: R(0.008, 0.02) }; });
  // where the middle of a run is, on top and on its way down
  const path = (q, s) => { const v = max(0, s); return s < 0 ? mix(q.u, q.to, clamp(s / q.back)) : q.u + q.stray * ease(0.1, 0.95, s / q.len) + q.bend * sin(v * 4.5 + q.a) * min(1, v * 3); };
  const row = [...I].sort((a, b) => a.u - b.u), webs = []; for (let i = 1; i < row.length; i++) { const a = row[i - 1], b = row[i]; if (breaks.some((u) => u > a.u && u < b.u)) continue; const d = mix(min(a.len, b.len), max(a.len, b.len), 0.22) * web * R(0.85, 1.15); webs.push({ a, b, d, i, holes: times(d > 0.3 ? 2 : 1, (k) => [R(0.3, 0.7), d * (k ? R(0.38, 0.55) : R(0.68, 0.85)), R(0.022, 0.04), min(d * 0.16, R(0.06, 0.13))]) }); }
  // the skin between them: how thick it is at a place, less than nothing where there is none
  const veil = (u, s) => {
    let t = -0.06; for (const q of I) { const e = abs(u - q.u) / (q.w * 1.2 + 0.05); if (e < 1) t = max(t, min(thick, (min(q.len * 0.3, 0.04 + q.w * 0.6) * (1 - e) ** 0.8 - s) * 0.6)); }
    for (const { a, b, d, i, holes } of webs) {
      const l = path(a, s), w = path(b, s) - l; if (w < 0.02) continue; const k = (u - l) / w; if (k < 0 || k > 1) continue;
      const e = d * (1 - 0.3 * sin(k * PI) + 0.26 * wave(k * 2.6 + i * 5, seed) + 0.13 * wave(k * w * 34 + i * 3, seed + 9)); let q = min(thick * (1 + 0.4 * wave(u * 14, seed + 2, s * 2.5)), (e - s) * 0.5);
      for (const [x, y, rx, ry] of holes) q = min(q, (hypot(((k - x) * w - (s - y) * 0.1) / rx, (s - y) / ry) - 1) * rx * 1.6); t = max(t, q);
    }
    return t;
  };
  // it lies round the foot of every candle, and has gathered on the lip above every run
  pools = [...pools, ...candles.map(([x, z, r]) => [x, z, r * 2.1])];
  if (on === LEDGE) pools = [...pools, ...I.map((q) => [q.u, FACE - 0.05, 0.07 + q.w * 1.1, 1.1])];
  const lies = (x, z) => { let f = -9; for (const [a, b, r, l = 1] of pools) { const q = 1 - hypot((x - a) / l, z - b) / r; f = f < -8 ? q : -melt(-f, -q, 0.35); } for (const { P, w } of creeks) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], X = b[0] - a[0], Z = b[1] - a[1], t = clamp(((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z)), q = 1 - hypot(x - a[0] - X * t, z - a[1] - Z * t) / w((i - 1 + t) / (P.length - 1)); f = f < -8 ? q : -melt(-f, -q, 0.35); } return f + (on === FLOOR ? 0.5 : 0.46) * wave(x * 5, seed + 5, z * (on === FLOOR ? 5 : 3.5)) + (on === FLOOR ? 0.14 : 0.24) * wave(x * 12, seed + 6, z * 9); };
  // lumps where it has cooled over what was there before, highest by the candles
  const mound = (x, z) => { let m = 0; for (const [a, b, r, h] of candles) m = max(m, exp(-(((x - a) ** 2 + (z - b) ** 2) / (r * (on === FLOOR ? 2.4 : 2)) ** 2)) * min(1, 0.4 + h)); return m; };
  const skin = (x, z, u, s) => {
    let a = -1, b = -1;
    if (s < 0.04) { const l = lies(x, z); a = l > 0 ? on === FLOOR ? top * (1 - exp(-l * 6)) * (0.7 + 0.9 * exp(-(((l - 0.2) / 0.16) ** 2)) + 0.3 * wave(x * 3, seed + 7, z * 3)) + 0.075 * mound(x, z) * min(1, l * 3) : top * (1 - exp(-l * 4)) * max(0.35, 0.8 + 0.75 * wave(x * 4.5, seed + 7, z * 5) + 0.3 * wave(x * 11, seed + 12, z * 8)) + 0.06 * mound(x, z) * min(1, l * 3) : l * 0.4; }
    if (s > -0.05) b = veil(u, s);
    if (on.hung) b = min(b, 0.02 + 0.012 * wave(u * 6, seed + 7) + max(0, s) * 0.2);
    return s <= -0.05 ? a : s >= 0.04 ? b : mix(a, b, ease(-0.05, 0.04, s));
  };
  // how far it is to one run. Broad and flat at the edge, with a few round ridges down its back; narrow and round further down; a drop at its end
  const run = (q, u, s, n) => {
    const k = clamp(s / q.len), v = max(0, s), up = s < 0 ? clamp(s / q.back) : 0, end = s > q.len - q.tip * 2.2 ? (s - q.len) / 2.2 + q.tip : s < q.back ? q.back - s : 0;
    const du = u - path(q, s); if (abs(du) > q.w * 1.6 + 0.12) return 9;
    let w = (q.tip + (q.w - q.tip) * (1 - k) ** 1.1 + q.w * (on.hung ? 0.1 : 0.35) * exp(-v / 0.07)) * (1 + 0.17 * wave(v * 6 + q.i * 7, seed + 4) * (1 - k * 0.5)) * (1 - 0.35 * up); if (skirt) w *= 1 + skirt * ease(0.25, 1, k) * min(1, q.w * 7); w += q.tip * 0.45 * exp(-(((q.len - v) / q.tip / 1.5 - 1.5) ** 2));
    let t = w * q.T / hypot(w, q.T) * (s < 0 ? mix(1, 0.75, up) : mix(0.75, 1, ease(0.3, 0.7, k))); if (q.lobes) t *= 1 + 0.3 * cos(PI * q.lobes * (du / w) + 2.4 * wave(v * 1.7 + q.i, seed + 8) + q.a) * clamp(0.55 + 0.8 * wave(v * 2.3 + q.i * 3, seed + 13)) * clamp((w - 0.035) / 0.05);
    const c = on.hung ? 0 : t * mix(0.15, 0.65, ease(0.35, 0.9, k)) * (s < 0 ? 0 : 1), X = du / w, N = (n - c) / t, E = end / q.tip, l = hypot(X, N, E); return l < 0.35 ? -0.65 * min(w, t) : ((l - 1) * l) / hypot(X / w, N / t, E / q.tip);
  };
  const C = candles.map(([x, z, r, h]) => ({ x, z, r, h, a: R(TAU), b: R(TAU), runs: times(5, (k) => [((k + R(0.8)) / 5) * TAU, h * R(0.35, 0.92), R(0.16, 0.3)]) }));
  const field = (x, y, z) => {
    const [u, s, n] = on.at(x, y, z); let d;
    const t = skin(x, z, u, s); d = on.hung ? n - t : max(n - t, -n - 0.035);
    if (s > -0.6 && n < 0.32) { let r = 9; for (const q of I) if (s < q.len + 0.12 && s > q.back - 0.1) r = melt(r, run(q, u, s, on.hung ? z - q.out : n - q.out * min(1, max(0, s) * 4)), 0.02); d = melt(d, on.hung ? r : max(r, -n - 0.035), 0.05); }
    if (on.hung) d = max(d, y - 0.03 + 0.07 * max(0, wave(u * 5.3, seed + 14)));
    for (const c of C) {
      const X = x - c.x, Z = z - c.z, q = hypot(X, Z); if (q > c.r * 4.5 || y > c.h) continue; const a = atan2(X, Z), foot = exp(-max(0, y) / min(c.r * 0.7, c.h * 0.2));
      let r = c.r * SLIM * (0.97 + 0.03 * ease(c.h * 0.7, c.h * 0.1, y) + foot * (0.75 + 0.26 * sin(3 * a + c.a) + 0.2 * sin(5 * a + c.b))); for (const [w, h, m] of c.runs) { const e = abs(((a - w + PI * 5) % TAU) - PI) / 0.42; if (e < 1) r += c.r * SLIM * (m * 0.7 + 0.05) * (1 - e * e) ** 1.5 * ease(h + 0.03, h - 0.06, y); }
      d = melt(d, max((q - r) * 0.85, y - c.h * 0.94, -y - 0.03), 0.085);
    }
    return d;
  };
  // where to look for it
  const wide = (q) => q.w * (1.3 + skirt) + 0.06, xs = [...I.flatMap((q) => [q.x - wide(q) + min(0, q.stray), q.x + wide(q) + max(0, q.stray)]), ...pools.flatMap(([x, , r, l = 1]) => [x - r * l * 1.4, x + r * l * 1.4]), ...creeks.flatMap(({ P, w }) => P.flatMap(([x], i) => [x - w(i / (P.length - 1)) * 1.4, x + w(i / (P.length - 1)) * 1.4]))],
    zs = [...I.flatMap((q) => [q.z - 0.14, q.z + 0.2 + abs(q.out)]), ...pools.flatMap(([, z, r]) => [z - r * 1.4, z + r * 1.4]), ...creeks.flatMap(({ P, w }) => P.flatMap(([, z], i) => [z - w(i / (P.length - 1)) * 1.4, z + w(i / (P.length - 1)) * 1.4]))],
    lo = [min(...xs), min(-0.08, ...I.map((q) => -q.len - 0.12)), min(...zs)], hi = [max(...xs), max(0.16, ...C.map((q) => q.h + 0.03)), max(...zs)];
  // near a flame the wax is warm and lets its light through
  const warm = (p) => { let k = 0; for (const c of C) k = max(k, exp(-((p[0] - c.x) ** 2 + (p[2] - c.z) ** 2) / (c.r * 2.1) ** 2 - (max(0, c.h * 0.85 - p[1]) / (0.12 + c.h * 0.5)) ** 2)); return [1 + 0.75 * k, 1 + 0.36 * k, 1 - 0.12 * k]; };
  // where one run lies against the next there is a line of shade, deeper than the light in the game would make it
  const hollow = (x, y, z) => { if (on === FLOOR) return 0; const [u, s, n] = on.at(x, y, z); let a = 9, b = 9; for (const q of I) if (s < q.len && s > q.back) { const d = run(q, u, s, on.hung ? z - q.out : n); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b > 1 ? 0 : 0.95 * exp(-(((b - a) / 0.02) ** 2)) * ease(-0.2, 0.05, s); };
  // the backs of the runs shine, most of all where they turn over the edge
  const sheen = (x, y, z) => { const [u, s, n] = on.at(x, y, z); if (on === FLOOR) return 0.35 * clamp(wave(x * 6, seed + 8, z * 6)); let a = 9; for (const q of I) if (s < q.len && s > q.back) a = min(a, run(q, u, s, n + q.T * 0.3)); return clamp(-a / 0.02) * (0.4 + 0.3 * exp(-(((s - 0.05) / 0.2) ** 2))) * ease(-0.5, 0.5, wave(u * 6, seed + 11, s * 3)); };
  // what is thin lets the dark behind it through: the skin between the runs, and the rim of what lies on top
  const lean = (x, y, z) => { if (on === FLOOR) return 0; const [u, s, n] = on.at(x, y, z); let a = 9; for (const q of I) if (s < q.len + 0.05 && s > q.back - 0.05) a = min(a, run(q, u, s, on.hung ? z - q.out : n)); let k = ease(-0.002, 0.014, a); if (s < 0.02) { let c = 9; for (const q of C) c = min(c, (hypot(x - q.x, z - q.z) - q.r) / (q.r * 1.6)); k *= mix(ease(0.055, 0.012, skin(x, z, u, s)), 1, ease(-0.06, 0.02, s)) * ease(0.1, 1, c); } return on.hung ? max(k, 0.9 * ease(0.16, 0, s)) : k; };
  cast(g, field, lo, hi, cell, tris, on, warm, hollow, sheen, pale, candles, lean);
  for (const c of C) taper(g, c, sides, warm);
}

// a candle is slimmer than the size its flame and its wick go by
const SLIM = 0.82;
// The candle itself, round and smooth, from where the wax that ran down it has left it bare. Its rim is burnt lower on one side; the runs are in the skin
function taper(g, { x, z, r, h, a: a0 }, n, warm) {
  const dip = min(0.25 * h, r * 0.7), rim = (a) => 0.5 + 0.38 * cos(a - a0) + 0.12 * cos(2 * a + a0),
    rows = [[1.01, 0.22, 0, 1, 0.05, 0.9], [1, 0.62, 0, 1, 0.03, 1], [0.985, 1, -0.32, 1, 0.1, 1.08], [0.95, 1, -0.1, 0.75, 0.7, 1.16], [0.84, 1, 0, 0, 1, 1.18], [0.7, 1, -0.12, -0.6, 0.8, 1.08], [0.45, 1, -0.5, -0.3, 0.95, 0.95]],
    Q = rows.map(([k, f, d, o, up, c]) => times(n + 1, (i) => { const a = (i / n) * TAU, q = r * SLIM * k * (1 + 0.025 * sin(2 * a + a0)), p = [x + sin(a) * q, f < 1 ? h * f : h - dip * rim(a) + d * r, z + cos(a) * q], w = warm(p); return g.v(p, unit([sin(a) * o, up, cos(a) * o]), SPOT(g), { c: ivory([0.67 * c * w[0], 0.655 * c * w[1], 0.67 * c * w[2]]) }); }));
  for (let i = 1; i < Q.length; i++) for (let k = 0; k < n; k++) { g.tri(Q[i - 1][k], Q[i - 1][k + 1], Q[i][k + 1]); g.tri(Q[i - 1][k], Q[i][k + 1], Q[i][k]); }
  const y = h - dip * 0.5 - r * 0.55, o = g.v([x, y, z], [0, 1, 0], SPOT(g), { c: ivory([1.24, 1.05, 0.96]) }), top = [x + r * 0.1, h - dip * 0.5 + r * 0.5, z + r * 0.06], t = max(0.007, r * 0.09); for (let k = 0; k < n; k++) g.tri(o, Q.at(-1)[k], Q.at(-1)[k + 1]);
  g.tube([[x, y, z], [x - r * 0.03, mix(y, top[1], 0.6), z], top], (k) => t * (1 - 0.35 * k), { n: 3, tile: 'char' });
  socket(g, 'wick', top, { size: +clamp(0.55 + r * 3.2, 0.6, 1.1).toFixed(2) });
}

// A field into triangles, in cells that may be longer than they are wide (what hangs is long), thinned, with the shade of its own folds
function cast(g, f, lo, hi, c, tris, on, warm, hollow, sheen, pale, candles, lean) {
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
  for (let k = 0; k < 3; k++) { const was = A.slice(); for (const [v, L] of near) { const m = [0, 0, 0, 0]; for (const q of L) for (let h = 0; h < 4; h++) m[h] += was[q * 4 + h] / L.size; const n = unit([0, 1, 2].map((h) => was[v * 4 + h] * 0.5 + m[h] * 0.5)); A.set([...n, was[v * 4 + 3] * 0.85 + m[3] * 0.15], v * 4); } }
  // on a floor the wax gets thinner the further it has crept, and the dark stone shows through it
  const spread = (p) => { if (on !== FLOOR) return [1, 1, 1]; const d = Math.min(...candles.map(([x, z, r]) => hypot(p[0] - x, p[2] - z) - r)), t = clamp(d / 0.85) ** 0.7 * clamp((0.12 - p[1]) / 0.08); return [mix(1, 0.4, t), mix(1, 0.37, t), mix(1, 0.32, t)]; };
  for (const v of J) {
    if (!to.has(v)) {
      const p = [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], m = [A[v * 4], A[v * 4 + 1], A[v * 4 + 2]], shut = A[v * 4 + 3] * (1 - 0.6 * clamp((warm(p)[0] - 1) / 0.6)), thin = clamp((f(p[0] - m[0] * 0.035, p[1] - m[1] * 0.035, p[2] - m[2] * 0.035) + 0.022) / 0.03);
      const k = lean(...p); to.set(v, g.v(p, m, SPOT(g), { c: ivory(tint(p, m, shut * (1 - 0.65 * k), thin, sheen(...p) * (1 - k)).map((v, i) => v * mix(1, [0.55, 0.565, 0.56][i] * (1 + 0.22 * wave(p[0] * 9 + p[2] * 5, 21, p[1] * 5)), k) * pale * spread(p)[i] * warm(p)[i] * (1 + 0.09 * wave((p[0] - p[2]) * 19, 5, p[1] * 1.6 + p[2] * 2)))) }));
    }
  }
  for (let t = 0; t < J.length; t += 3) g.i.push(to.get(J[t]), to.get(J[t + 1]), to.get(J[t + 2]));
}
// cool old ivory; the folds are darker and a little warmer, what is thin lets the light through, and what hangs far down gets less of it
// The game takes a warm bright brown for gilding (js/gfx.js, METAL), so no wax may be redder than this
const ivory = ([r, g, b]) => [r, max(g, r * 0.84), max(b, r * 0.77)];
const tint = (p, m, shut, thin, sheen) => {
  const low = clamp(-p[1] / 1.6) ** 0.7, w = clamp(shut * 1.3), k = mix(1, 0.32, w) * (1 + 0.06 * max(0, m[1] * 0.5 + m[2] * 0.7)) * mix(1, 0.84, low) * (1 + 0.12 * thin) + 0.06 * max(0, m[1] * 0.6 + m[2] * 0.8) ** 8 * (1 - w) * (1 - low) + 0.34 * sheen * (1 - w);
  return [0.68 * k * mix(1, 0.94, low), 0.665 * k * mix(1, 0.85, w), 0.72 * k * mix(1, 0.62, w) * mix(1, 1.1, low)];
};

/* ---------- the pieces ---------- */
const o = { part: 'main', origin: 'base', deep: 0, ground: false };

export const HALLS = [(make) => {
  const flowing = (name, spec) => make('halls', name, (g) => flow(g, spec), o);
  // one great fall a little left of the middle, under the tallest candle; what came from the others is short beside it
  flowing('hallFlowRailA', { seed: 11, tris: 2550,
    candles: [[-0.18, 0.02, 0.125, 0.66], [0.24, 0.06, 0.1, 0.3], [-0.62, -0.02, 0.075, 0.26], [0.62, -0.04, 0.07, 0.2]],
    pools: [[-0.2, 0.02, 0.34, 1.6], [0.4, 0.03, 0.22, 1.5], [-0.7, 0.03, 0.2, 1.4], [0.85, 0.1, 0.15, 1.6]],
    runs: [[-0.86, 0.3, 0.045, 0.05, 2], [-0.6, 0.85, 0.06, 0.1, 2], [-0.22, 2.1, 0.1, 0.02, 0], [0.1, 1.35, 0.065, -0.07, 0], [0.36, 0.6, 0.05, -0.06, 1], [0.64, 0.35, 0.05, 0.03, 3], [0.82, 0.86, 0.06, -0.02, 3]], breaks: [0.5] });
  // two falls with the bare stone between them, the right one the longer; the candles crowd over the right one
  flowing('hallFlowRailB', { seed: 23, tris: 2500,
    candles: [[0.5, 0.0, 0.13, 0.5], [0.24, -0.06, 0.085, 0.34], [0.78, 0.05, 0.08, 0.24], [-0.5, 0.0, 0.1, 0.42], [-0.76, 0.04, 0.075, 0.17]],
    pools: [[0.5, 0.0, 0.34, 1.25], [-0.6, 0.03, 0.27, 1.35], [0.0, 0.0, 0.14, 1.7], [0.95, 0.1, 0.12, 1.3]],
    runs: [[-0.86, 0.42, 0.045, 0.06, 4], [-0.58, 0.98, 0.085, 0, 3], [-0.32, 0.5, 0.05, -0.06, 3], [0.12, 0.4, 0.045, 0.07, 1], [0.36, 0.85, 0.06, 0.08, 0], [0.6, 1.5, 0.095, -0.01, 0], [0.86, 0.7, 0.055, -0.07, 2], [1.04, 0.2, 0.035, -0.02]], breaks: [-0.1] });
  // short runs side by side, hardly two of a size, that gather into one long fall at the right end
  flowing('hallFlowRailC', { seed: 37, tris: 2750,
    candles: [[-0.92, 0.0, 0.08, 0.3], [-0.6, 0.05, 0.095, 0.5], [-0.3, -0.04, 0.07, 0.18], [0.1, 0.02, 0.08, 0.27], [0.55, -0.02, 0.12, 0.58], [0.82, 0.06, 0.08, 0.22]],
    pools: [[-0.75, 0.03, 0.27, 1.5], [-0.05, 0.0, 0.2, 1.9], [0.65, 0.02, 0.32, 1.4], [1.1, 0.1, 0.13, 1.3]],
    runs: [[-1.06, 0.3, 0.045, 0.06, 0], [-0.84, 0.66, 0.06, 0.06, 0], [-0.55, 0.9, 0.085, 0, 1], [-0.28, 0.35, 0.045, -0.05, 2], [0.1, 0.42, 0.06, 0.02, 3], [0.42, 0.65, 0.055, 0.1, 4], [0.68, 1.83, 0.1, 0.02, 4], [0.94, 1.1, 0.065, -0.1, 5], [1.14, 0.35, 0.04, -0.05, 5]], breaks: [-0.1, 0.25] });
  // under the rim of a terrace: two great falls, each to a point as long as two men, with a scalloped rim between them
  flowing('hallFlowLongA', { seed: 41, tris: 2650, cell: [0.026, 0.045, 0.026], sides: 10,
    candles: [[-1.45, 0.0, 0.1, 0.34], [-1.1, 0.03, 0.14, 0.7], [-0.75, -0.08, 0.09, 0.28], [-0.2, 0.04, 0.08, 0.2], [0.5, -0.03, 0.1, 0.42], [0.85, 0.05, 0.13, 0.55], [1.25, -0.02, 0.085, 0.24]],
    pools: [[-1.15, 0.0, 0.38, 1.6], [-0.2, 0.02, 0.2, 1.8], [0.85, 0.0, 0.36, 1.6], [-1.8, 0.1, 0.13, 1.3], [1.7, 0.08, 0.15, 1.4]],
    runs: [[-1.85, 0.4, 0.055, 0.08, 0], [-1.52, 1.3, 0.08, 0.13, 0], [-1.05, 3.35, 0.13, 0, 1], [-0.7, 1.7, 0.085, -0.12, 2], [-0.42, 0.55, 0.055, -0.07, 2], [-0.12, 0.6, 0.08, 0, 3], [0.36, 0.7, 0.06, 0.1, 4], [0.64, 1.5, 0.085, 0.12, 4], [0.95, 2.5, 0.12, 0, 5], [1.28, 1.15, 0.075, -0.12, 6], [1.54, 0.45, 0.05, -0.06, 6], [1.78, 0.28, 0.05]], breaks: [-0.3, 0.1, 1.65] });
  // and one whose two falls are of very different weight, with next to nothing at its right
  flowing('hallFlowLongB', { seed: 59, tris: 2600, cell: [0.026, 0.045, 0.026], sides: 10,
    candles: [[-1.5, 0.02, 0.12, 0.48], [-1.2, -0.06, 0.085, 0.26], [-0.4, 0.0, 0.14, 0.62], [-0.05, 0.05, 0.09, 0.32], [0.6, -0.02, 0.08, 0.2], [1.3, 0.02, 0.1, 0.38]],
    pools: [[-1.38, 0.0, 0.34, 1.5], [-0.25, 0.02, 0.38, 1.5], [0.65, 0.04, 0.2, 1.8], [1.4, 0.03, 0.26, 1.5]],
    runs: [[-1.86, 0.55, 0.055, 0.08, 0], [-1.5, 2.1, 0.11, 0.02, 0], [-1.16, 0.95, 0.07, -0.1, 1], [-0.82, 0.75, 0.06, 0.1, 2], [-0.56, 1.8, 0.085, 0.1, 2], [-0.22, 3.0, 0.13, 0, 2], [0.12, 1.4, 0.085, -0.14, 3], [0.36, 0.45, 0.05, -0.06, 3], [0.66, 0.35, 0.08, 0, 4], [1.12, 0.42, 0.055, 0.05, 5], [1.42, 1.12, 0.09, -0.02, 5], [1.7, 0.35, 0.05, -0.06]], breaks: [-0.97, 0.48, 0.95] });
  // the same without a candle, for a ledge below: what came down from above has run together on it, and gone on over the edge
  flowing('hallFlowSheetA', { seed: 97, tris: 2500, top: 0.03,
    pools: [[-0.1, 0.1, 0.27, 1.9], [0.45, 0.12, 0.17, 1.6], [-0.55, 0.14, 0.16, 1.5], [0.08, -0.12, 0.14, 1.5]],
    runs: [[-0.7, 0.4, 0.04, 0.06], [-0.46, 0.85, 0.06, 0.1], [-0.14, 1.7, 0.1, 0.02], [0.18, 1.1, 0.065, -0.1], [0.42, 0.45, 0.045, -0.04], [0.66, 0.9, 0.05, -0.03]], breaks: [0.54] });
  flowing('hallFlowSheetB', { seed: 113, tris: 3500, top: 0.03, cell: [0.026, 0.042, 0.026],
    pools: [[-0.75, 0.08, 0.32, 1.9], [0.1, 0.13, 0.15, 1.8], [0.95, 0.12, 0.23, 1.7], [-0.5, -0.14, 0.16, 1.5], [-1.3, 0.15, 0.12, 1.4]],
    runs: [[-1.38, 0.35, 0.045, 0.06], [-1.12, 0.95, 0.07, 0.14], [-0.76, 2.3, 0.12, 0.03], [-0.42, 1.35, 0.08, -0.13], [-0.16, 0.45, 0.05, -0.06], [0.12, 0.3, 0.06], [0.34, 0.65, 0.045, -0.02], [0.66, 0.6, 0.055, 0.1], [0.98, 1.4, 0.095, 0], [1.26, 0.65, 0.06, -0.08], [1.42, 0.22, 0.03]], breaks: [-0.03, 0.48] });
  // from a soffit: a torn sheet and what hangs from it. It goes 0.03 up into the stone
  flowing('hallFlowIcicles', { seed: 61, on: SOFFIT, pale: 1.15, tris: 1850, cell: [0.02, 0.045, 0.02], thick: 0.03, web: 1.1,
    runs: [[-0.66, 0.5, 0.05, 0.06], [-0.42, 0.95, 0.07, 0.1], [-0.12, 1.7, 0.11, 0.01], [0.16, 1.15, 0.075, -0.1], [0.38, 0.5, 0.05, -0.06], [0.53, 0.7, 0.07, 0.01], [0.69, 0.2, 0.025]], breaks: [0.46] });
  // over a square pedestal: runs that cling to its front and sides and broaden into a skirt on their way down
  flowing('hallFlowPost', { seed: 71, on: POST(0.4), tris: 2400, skirt: 0.75,
    candles: [[-0.08, 0.02, 0.13, 0.6], [0.2, 0.14, 0.095, 0.32], [-0.22, 0.24, 0.075, 0.18]],
    pools: [[0, 0.02, 0.4], [-0.26, 0.26, 0.24], [0.28, 0.25, 0.22], [-0.3, -0.12, 0.17], [0.3, -0.1, 0.17]],
    runs: [[-0.1, 1.5, 0.14, 0], [-0.25, 1.12, 0.11, -0.02], [0.05, 1.28, 0.1, 0.03], [0.24, 0.42, 0.07], [0.47, 1.2, 0.1, 0.04], [0.66, 0.9, 0.11, 0.03], [0.86, 0.38, 0.07], [-0.46, 0.4, 0.06], [-0.68, 0.95, 0.1, -0.03], [-0.86, 0.45, 0.08]], breaks: [-0.36] });
  // on a floor: they have run together at the back, and it has crept out from them
  flowing('hallFlowFloor', { seed: 83, on: FLOOR, tris: 2600, cell: [0.032, 0.016, 0.032], top: 0.017, sides: 10,
    candles: [[0.0, 0.0, 0.14, 0.78], [0.3, 0.08, 0.105, 0.42], [-0.32, 0.06, 0.115, 0.52], [0.12, 0.34, 0.09, 0.26], [-0.2, 0.38, 0.08, 0.17], [0.62, 0.2, 0.085, 0.24], [-0.68, 0.16, 0.08, 0.3]],
    pools: [[0, 0.14, 0.46, 1.5], [0.5, 0.26, 0.3], [-0.55, 0.24, 0.32], [0.78, 0.8, 0.13, 1.6], [-0.98, 0.7, 0.17, 1.8], [0.14, 0.95, 0.16, 1.2], [1.4, 0.42, 0.12, 1.7], [0.42, 1.5, 0.11, 1.6], [-1.52, 0.98, 0.08, 1.6], [-0.3, 1.4, 0.08, 1.4], [1.0, 1.32, 0.07, 1.5]],
    creeks: [{ P: [[0.1, 0.3], [0.25, 0.75], [0.12, 1.1], [0.36, 1.45], [0.62, 1.62]], w: (t) => 0.27 * (1 - t) ** 0.8 + 0.05 }, { P: [[-0.3, 0.3], [-0.7, 0.55], [-1.0, 0.72], [-1.4, 0.74], [-1.68, 0.6]], w: (t) => 0.28 * (1 - t) ** 0.9 + 0.045 }, { P: [[0.45, 0.25], [0.85, 0.45], [1.2, 0.36], [1.64, 0.48]], w: (t) => 0.24 * (1 - t) ** 0.9 + 0.045 }, { P: [[0.5, 0.5], [0.8, 0.85], [1.12, 1.02]], w: (t) => 0.15 * (1 - t) + 0.045 }, { P: [[-0.35, 0.4], [-0.5, 0.9], [-0.76, 1.16]], w: (t) => 0.15 * (1 - t) + 0.045 }] });
}];
