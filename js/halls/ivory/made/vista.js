// What lies beyond the throne: a sea of cloud, crags that come up through it, the towers of the rest of the keep, and range after range of mountains.
import { T } from '../../../gfx.js';
import { cloudSea } from '../../../sky.js';
import { cloud, mist } from '../../air.js';
import { C } from '../stone.js';
import { chief, LAND } from './plan.js';
import { curtain, drumTower, keep } from './castle.js';
import { arcs, c } from './parts.js';
import { value } from './ground.js';
import { WORKS } from './made.js';
import { add, angle, at, len, lerp, pick, polar } from './bench.js';

const { min, max, round, floor, abs, cos, sin, PI, hypot } = Math, TAU = 2 * PI, S = [-1, 1];
const fbm = (x, z, s, n = 5) => { let v = 0, a = 0.5, t = 0; for (let i = 0; i < n; i++) { v += a * (1 - abs(value(x, z, s + i) * 2 - 1)); t += a; a *= 0.5; x = x * 2.03 + 7; z = z * 2.03 + 3; } return v / t; };
// a range all the way round, with its foot in the cloud. w: how deep it is from front to back
function range(k, o, r, w, high, seed, n = 220, m = 12) {
  const rows = Array.from({ length: m + 1 }, (_, i) => { const v = i / m; return Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, R = r + (v - 0.5) * w, x = cos(t) * R, z = sin(t) * R, crest = high * (0.35 + 0.95 * fbm(x / 95 + seed, z / 95, seed, 2) ** 2.2), h = crest * (1 - abs(v * 2 - 1.1) ** 1.25) * (0.55 + 0.6 * fbm(x / 34, z / 34, seed + 5, 4)); return [o[0] + x + 9 * (value(x / 11, z / 11, seed) - 0.5), -44 + max(0, h) * 1.25, o[1] + z + 9 * (value(x / 11, z / 11, seed + 1) - 0.5)]; }); });
  k.sheet(rows, c('rock', 'rock'), { around: true, flip: true, uv: (i, j, p) => [(p[0] + p[2] * 0.4), p[1] + p[2] * 0.6], tone: (u, v, p) => 0.8 + 0.4 * value(p[0] / 20, p[2] / 20, 3) });
}
// a rock that stands up out of the cloud
const crag = (k, p, r, h, seed) => {
  // three or four blades of rock on one foot, each split by gullies that run down it
  const N = 3 + round(1.4 * pick(seed, 1)); for (let q = 0; q < N; q++) { const t0 = (q / N) * TAU + seed, off = q ? r * (0.5 + 0.35 * pick(seed, q)) : 0, o = [p[0] + cos(t0) * off, p[1] + sin(t0) * off], R = r * (q ? 0.45 + 0.25 * pick(q, seed, 2) : 0.8), H = q ? h * (0.25 + 0.6 * pick(q, seed)) - 6 : h, n = 34, m = 16, flat = 0.55 + 0.3 * pick(q, seed, 7), turn = pick(q, seed, 9) * PI;
    k.sheet(Array.from({ length: m + 1 }, (_, i) => { const v = i / m; return Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, gully = fbm(cos(t) * 2.1 + seed, sin(t) * 2.1 + v * 0.5, seed + q, 4), ledge = 0.1 * (1 - abs(((v * 5.3 + gully) % 1) * 2 - 1)), e = i === m ? 0.02 : R * ((1 - v) ** 0.62 * (0.5 + 0.75 * gully) + ledge), x = cos(t) * e, z = sin(t) * e * flat; return [o[0] + x * cos(turn) - z * sin(turn) + v * v * R * 0.25 * sin(seed * 3 + q), -46 + v * (46 + H) + (i === m ? 0 : 5 * (gully - 0.5) * v), o[1] + x * sin(turn) + z * cos(turn)]; }); }), c('rock', 'rock', 1.05), { around: true, uv: (i, j, g) => [g[0] + g[2], g[1]] }); }
};
// a tower of the keep: three storeys of blind windows, buttresses at its corners, and a spire
export function tower(k, p, a, w, h, spire = 1) {
  k.box(p, w, w, -44, 44 + h, C.stone, a); for (const [y, e] of [[h * 0.36, 1.08], [h * 0.68, 1.08], [h - 0.5, 1.16]]) { k.box(p, w * e, w * e, y, 0.55, C.ash, a); k.box(p, w * (e - 0.05), w * (e - 0.05), y - 0.4, 0.4, C.ash, a); }
  for (let i = 0; i < 4; i++) { const e = a + (i * PI) / 2, f = at(p, e, 0, w / 2); for (const [y0, y1] of [[-8, h * 0.32], [h * 0.4, h * 0.64], [h * 0.72, h * 0.95]]) for (const u of [-0.2, 0.2]) { const half = w * 0.12, rise = half * 1.6, pt = arcs(half, rise, y1 - rise, 0), L = [[-half, y0], ...Array.from({ length: 5 }, (_, j) => pt(-1, j / 4, 0)), ...Array.from({ length: 4 }, (_, j) => pt(1, 1 - (j + 1) / 4, 0)), [half, y0]]; k.polygon(L.map(([x, y]) => k.up(at(f, e, u * w), e, x, y, 0.03)).reverse(), c('slate', 'deep', 0.9)); k.trace(at(f, e, u * w), e, L, 0.28, 0.3, c('carved'), 0.1); }
    const q = at(p, e + PI / 4, 0, w * 0.68); k.box(q, w * 0.2, w * 0.2, -44, 44 + h * 0.98, C.stone, a); WORKS.spike(k, q, h * 0.98, w * 0.95, w * 0.2, a); }
  if (spire) { k.drum(p, w * 0.6, h, w * 0.5, C.ash, 8, w * 0.52, a + PI / 8); k.drum(p, w * 0.5, h + w * 0.5, w * 2.5 * spire, C.slate, 8, 0.1, a + PI / 8); for (let i = 0; i < 8; i++) { const t = a + PI / 8 + (i * PI) / 4, f = (s) => { const r = w * 0.51 * (1 - s); return [p[0] + cos(t) * r, k.y + h + w * 0.5 + w * 2.5 * spire * s, p[1] + sin(t) * r]; }; k.beam([f(0), f(0.5), f(0.98)], 0.3, 0.3, c('carved'), { up: [-sin(t), 0, cos(t)] }); } } else for (let i = 0; i < 4; i++) for (let j = -2; j <= 2; j++) k.box(at(at(p, a + (i * PI) / 2, 0, w * 0.52), a + (i * PI) / 2, (j * w) / 5), w * 0.12, 0.6, h, 1.5, C.stone, a + (i * PI) / 2);
}
// a half arch that leans against something
const flyer = (k, p, q, y0, y1, w = 1.3) => { const a = angle(p, q), L = len(p, q), N = 9; const lo = Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * PI * 0.5; return [L * (1 - cos(t)), y0 + (y1 - y0) * sin(t)]; }); for (let i = 0; i < N; i++) { const [A, B] = [lo[i], lo[i + 1]], T0 = y0 + 3 + ((y1 + 1.4 - y0 - 3) * A[0]) / L, T1 = y0 + 3 + ((y1 + 1.4 - y0 - 3) * B[0]) / L; k.section(p, a, [A, B, [B[0], max(T1, B[1] + 0.5)], [A[0], max(T0, A[1] + 0.5)]], w, C.stone); } k.beam([k.up(p, a, -0.5, y0 + 3.2), k.up(p, a, L, y1 + 1.7)], w * 1.3, 0.5, c('carved', 'pale')); };
export { flyer };
// a nave with its buttresses, seen from outside
function minster(k, p, a, n, h) { const s = 13, L = n * s; k.box(p, L, 15, -44, 44 + h, C.stone, a); k.section(p, a + PI / 2, [[-8.2, h], [8.2, h], [0, h + 11]], L + 1, C.slate); k.box(p, L + 0.8, 16.2, h - 0.7, 0.7, C.ash, a); for (let i = 0; i <= n; i++) for (const v of S) { const u = (i / n - 0.5) * L, q = at(p, a, u, v * 19), r = at(p, a, u, v * 7.6); k.box(q, 3, 3.4, -44, 44 + h * 0.62, C.stone, a); WORKS.spike(k, q, h * 0.62, 9, 2.3, a); flyer(k, q, r, h * 0.3, h * 0.78); if (i < n) { const m = at(p, a, u + s / 2, v * 7.52), e = v > 0 ? a : a + PI, half = 3.4, pt = arcs(half, 6, h - 8, 0), W = [[-half, 2], ...Array.from({ length: 6 }, (_, j) => pt(-1, j / 5, 0)), ...Array.from({ length: 5 }, (_, j) => pt(1, 1 - (j + 1) / 5, 0)), [half, 2]]; k.polygon(W.map(([x, y]) => k.up(m, e, x, y, 0.04)).reverse(), c('slate', 'deep', 0.8)); k.trace(m, e, W, 0.5, 0.6, c('carved'), 0.1); k.trace(m, e, [[0, 2], [0, h - 2.4]], 0.3, 0.4, c('carved'), 0.08); } } tower(k, at(p, a, L / 2 + 6), a, 13, h * 1.35); if (n > 2) tower(k, at(p, a, -L / 2 - 6), a, 12, h * 1.1, 0.8); }

// The ranges keep their distance from whoever looks at them, as mountains do, so that none is ever cut off by the end of sight
export function ranges(k) { const seed = Number(k.c.lay.visit.number) * 3.7, o = [0, 0]; k.layer = 'surrounds'; range(k, o, 262, 60, 46, seed + 4, 260, 12); range(k, o, 306, 56, 84, seed, 260, 12); range(k, o, 346, 40, 122, seed + 9, 240, 9); }
export function beyond(k) {
  const { c: { lay, w } } = k, { P } = lay, land = LAND[k.folder] ?? {}, seed = Number(lay.visit.number) * 3.7, x = [min(...P.map((p) => p.x - p.bound)), max(...P.map((p) => p.x + p.bound))], z = [min(...P.map((p) => p.z - p.bound)), max(...P.map((p) => p.z + p.bound))], o = [(x[0] + x[1]) / 2, (z[0] + z[1]) / 2], R = hypot(x[1] - x[0], z[1] - z[0]) / 2; k.layer = 'surrounds';
  const clear = (q, r) => P.every((p) => len(q, [p.x, p.z]) > p.bound + r) && lay.B.every((b) => { const u = b.C[0] - b.A[0], v = b.C[1] - b.A[1], t = max(0, min(1, ((q[0] - b.A[0]) * u + (q[1] - b.A[1]) * v) / (u * u + v * v))); return hypot(q[0] - b.A[0] - u * t, q[1] - b.A[1] - v * t) > b.w + r; });
  
  // near every hall something rises out of the cloud: a rock with snow on it, or another part of the keep
  const taken = [], drums = []; let n = 0;
  // the great keep stands where the eye of the chief hall falls
  { const m = P.find((p) => p.boss) ?? P.find((p) => chief(p)) ?? P[0], [az, , look] = m.preset ?? [0, 0, [m.x, 0, m.z]], back = az + 180; let put = false; for (let d = m.bound + 74; d < m.bound + 190 && !put; d += 9) for (const e of [0, 14, -14, 28, -28, 42, -42]) { const t = ((back + e) * PI) / 180, q = [look[0] + sin(t) * d, look[2] + cos(t) * d]; if (!clear(q, 46)) continue; keep(k, q, angle(q, [m.x, m.z]), 1.15); taken.push([q, 48]); put = true; break; } } for (const [i, p] of P.entries()) for (let j = 0; j < 9; j++) { const t = j * 40 + 40 * pick(i, j, seed), d = p.bound + 20 + 34 * pick(j, i, seed), q = polar([p.x, p.z], d, t), s = pick(i, j, seed + 3), kind = s < 0.16 ? 'crag' : s < 0.86 ? 'tower' : 'minster', r = kind === 'crag' ? 9 + 8 * pick(j, 5, i) : kind === 'tower' ? 6 : 34; if (!clear(q, r + (kind === 'minster' ? 6 : 8)) || taken.some(([e, f]) => len(e, q) < f + r + 5)) continue; const front = cos((t * PI) / 180) < -0.5; if (kind !== 'crag' && front) continue; taken.push([q, r]); n++; if (kind === 'crag') crag(k, q, r, (front ? -9 : 2) + 16 * pick(i, j, 8), i * 7 + j); else if (kind === 'tower') { if (pick(i, j, 6) < 0.2) tower(k, q, angle(q, [p.x, p.z]), 6.5 + 2 * pick(j, i, 2), 16 + 16 * pick(i, j, 4), 1); else { const h = 13 + 17 * pick(i, j, 4); drumTower(k, q, 3.4 + 1.6 * pick(j, i, 2), -44, h, { roof: pick(j, 2, i) < 0.6 ? 8 + 5 * pick(i, j) : 0, flag: pick(j, 9, i) < 0.6 }); drums.push([q, h]); } } else minster(k, q, angle(q, [p.x, p.z]) + PI / 2, 3, 20 + 8 * pick(i, 3)); }
  // walls from tower to tower, wherever nothing stands between them
  for (const [i, [p, h]] of drums.entries()) for (const [q, g] of drums.slice(i + 1)) { const d = len(p, q); if (d < 12 || d > 58) continue; let ok = true; for (let t = 0; t <= 1 && ok; t += 0.05) if (!clear(lerp(p, q, t), 3.4)) ok = false; if (ok) curtain(k, p, q, -44, min(h, g) - 5, { d: 2.4 }); }
  // cloud below and mist between
  const sea = cloudSea(w.pal, w.time, P, w.rich); w.g.add(sea); const air = Object.assign(w.g, {}); void air; const holder = { base: 0, add: (m) => w.g.add(m) }; const tint = land.air ?? 0x8b99a8;
  for (const [i, p] of P.entries()) for (let j = 0; j < 4; j++) { const s = pick(i, j, 11), q = [p.x + (pick(j, i, 12) - 0.5) * p.bound * 3, p.z - p.bound - 12 - 46 * s]; if (!clear(q, 10)) continue; mist(holder, q[0], p.y - 12 + 9 * pick(i, j, 13), q[1], 60 + 50 * s, 17 + 10 * s, tint, 0.3 + 0.2 * pick(j, i)); }
  for (let j = 0; j < 26; j++) { const t = (j / 26) * TAU + 0.1 * pick(j, 1), d = R + 40 + 120 * pick(j, 3, seed), q = [o[0] + cos(t) * d, o[1] + sin(t) * d]; if (clear(q, 30)) cloud(holder, q[0], -20 + 12 * pick(j, 4), q[1], 130 + 60 * pick(j, 6), 40 + 14 * pick(j, 7), tint, 0.62, 420); } void n;
}
void T; void round; void floor; void add; void lerp;
