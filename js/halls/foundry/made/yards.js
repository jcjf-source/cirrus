// The casting houses in the background, and the vanes on their roofs.
import { F } from '../works.js';
import * as grey from '../yards.js';
import { C } from '../../ivory/stone.js';
import { WORKS } from './made.js';
import { arcs, BLACK, BRASS, far, STONE } from './iron.js';
import { at, c, lerp, pick } from './bench.js';
const S = [-1, 1], { max, PI } = Math;
// what stands about in the yard before it: plates on the ground, a rail, stacks of pig iron, tanks, a crane, and the mist that its foot goes down into
function yard(k, p, a, W) {
  const T = (u, v = 0) => at(p, a, u, v), w = W + 7; k.box(T(0, 1.5), w - 1.6, 20.5, 0, 0.06, c('riveted', 'lead', 0.62), a); for (const v of [7.2, 8.8]) k.box(T(0, v), w - 2, 0.22, 0.06, 0.18, F.lead, a); for (let i = 0; i < w / 2.4 - 1; i++) k.box(T(-w / 2 + 2 + i * 2.4, 8), 0.5, 2.6, 0.06, 0.08, F.rust, a);
  for (let i = 0; i <= w / 6; i++) k.box(T(-w / 2 + 0.4 + (i * (w - 0.8)) / Math.floor(w / 6 + 0.001), 11.6), 0.7, 0.7, 0, 1.7, C.ash, a); k.box(T(0, 11.6), w - 0.8, 0.5, 1.15, 0.25, C.stone, a); k.box(T(0, 11.6), w - 0.8, 0.14, 0.3, 0.6, F.iron, a);
  for (let i = 0; i < w / 7; i++) { const u = -w / 2 + 4 + i * 7 + 3 * pick(i, p[0]), v = 1 + 4 * pick(i, p[1]), s = pick(i, 7, p[0]); if (s < 0.3) { k.drum(T(u, v), 1.7, 0, 4.6, F.oxide, 14); k.drum(T(u, v), 1.8, 2.1, 0.3, F.black, 14); k.drum(T(u, v), 1.7, 4.6, 1, F.oxide, 14, 0.5); } else if (s < 0.62) for (let j = 0; j < 4; j++) k.box(T(u, v), 3.4 - j * 0.5, 2.2, j * 0.6, 0.5, j === 3 && s < 0.45 ? F.ember : F.steel, a + (j % 2) * 0.06); else for (let j = 0; j < 3; j++) k.box(T(u + (j % 2) * 1.9, v + 0.3 * j), 1.7, 1.7, j === 2 ? 1.6 : 0, 1.6, F.rust, a + j * 0.2); if (i % 2) { k.drum(T(u + 2.6, 10), 0.14, 0, 5, F.black, 6); k.drum(T(u + 2.6, 10), 0.42, 5, 0.9, F.ember, 6); } }
  for (let i = 0; i <= w / 11; i++) for (const v of [13, -12]) { const q = T(-w / 2 + i * 11, v); k.c.steams.push([q[0], -17, q[1], 15, 6, 3], [q[0], -26, q[1], 19, 6, 3]); }
}
WORKS.works = (k, p, a, o = {}) => {
  const { bays = 3, w = 18, h = 29, y = -5 } = o, W = bays * w; k.shops?.(p, W / 2 + 9); grey.works.grey(k, p, a, o); if (!far(k)) return; k.y = y; yard(k, p, a, W);
  // a wall behind with fire in its tall windows, a roof of green copper, and a ridge of pinnacles
  const T = (u, v = 0) => at(p, a, u, v); k.box(T(0, -9), W + 3, 3, -40, 40 + h * 0.98, C.stone, a); k.box(T(0, -9), W + 4, 4, h * 0.98, 0.8, C.ash, a); const kind = Number(k.c.lay.visit.number) % 3, roof = [F.oxide, F.slate, F.rust][kind]; if (kind === 1) for (let i = 0; i < bays; i++) k.section(T((i - (bays - 1) / 2) * w, -7), a, [[-w * 0.52, h + 1.6], [w * 0.52, h + 1.6], [0, h + w * 0.72]], 6, roof); else k.section(T(0, -9), a + PI / 2, [[-4.4, h + 1.6], [4.4, h + 1.6], [0, h + (kind ? 6 : 9)]], W + 2, roof);
  if (kind) for (let i = 0; i <= bays; i++) { const q = T((i / bays - 0.5) * W, -9), r = kind === 1 ? 2.4 : 3.4, up = 11 + 7 * pick(i, p[0]); k.drum(q, r, h, up, kind === 1 ? C.stone : F.iron, 8); k.drum(q, r * 1.16, h + up, 0.7, C.ash, 8); if (kind === 1) k.drum(q, r * 1.08, h + up + 0.7, 9, F.slate, 8, 0.1); else { k.drum(q, r * 0.8, h + up + 0.7, 6, F.rust, 8); k.c.steams.push([q[0], k.y + h + up + 7, q[1], r * 1.4, 26, 2]); } }
  for (let i = 0; i < bays; i++) { const u = (i - (bays - 1) / 2) * w, half = w * 0.13; for (const e of [-0.24, 0.24]) { const rise = half * 1.8, pt = arcs(half, rise, h * 0.86 - rise, 0), L = [[-half, h * 0.2], ...Array.from({ length: 5 }, (_, j) => pt(-1, j / 4, 0)), ...Array.from({ length: 4 }, (_, j) => pt(1, 1 - (j + 1) / 4, 0)), [half, h * 0.2]], f = T(u + e * w, -7.45), g = 0.16 + 0.4 * pick(i, e, p[0]); k.polygon(L.map(([x, v]) => k.up(f, a, x, v, 0.04)).reverse(), ['glow', [g, g * 0.28, g * 0.05]]); k.trace(f, a, L, 0.5, 0.6, STONE, 0.15); for (const x of [-0.33, 0.33]) k.trace(f, a, [[x * half, h * 0.2], [x * half, h * 0.8]], 0.22, 0.3, BLACK, 0.1); } } for (let i = 0; i <= bays; i++) { const q = T((i / bays - 0.5) * W, -7); k.box(q, 2.4, 3.6, -40, 40 + h * 0.98, C.stone, a); WORKS.pinnacle(k, q, a, h, 2.2, 9); }
};
WORKS.vane = (k, p, a, y, r = 3, cups = false) => { grey0.vane(k, p, a, y, r, cups); };
const grey0 = { vane: (k, p, a, y, r, cups) => { const h = y + 1.1; k.drum(p, 0.11 * r, y, 1.03, F.iron, 8, 0.061 * r); WORKS.orb(k, p, h, 0.117 * r, a, F.copper); if (cups) for (let i = 0; i < 3; i++) { const b = a + (i * PI * 2) / 3, q = at(p, b, r); WORKS.rod(k, p, q, h, h, 0.043 * r, F.iron); WORKS.orb(k, q, h, r * 0.19, b, F.brass); } else { WORKS.rod(k, at(p, a, -0.92 * r), at(p, a, 0.8 * r), h, h, 0.073 * r, F.brass); WORKS.wing(k, at(p, a, -0.2 * r), a, h, r * 0.9, { side: -1, metal: F.brass }); k.section(p, a, [[0.64 * r, h - 0.18 * r], [1.28 * r, h], [0.64 * r, h + 0.18 * r]], 0.097 * r, F.gold); } } };
void BRASS; void c; void lerp; void max;

// the First Feather, let into the floor in black iron with its veins in brass. Under it the fire has not gone out
WORKS.inlay = (k, p) => {
  const Q = [[-13, 0.18, 0.18], [-9, 2.86, 2.49], [-2, 3.64, 3.41], [2.41, 3.31, 3.06], [4.62, 2.71, -0.64], [6.86, 2.19, 2.13], [11.24, 1.07, 1.12], [14, 0.04, 0.04]], w = (z, e) => { let i = 1; while (i < 7 && Q[i][0] < z) i++; const [l, r] = [Q[i - 1], Q[i]], t = max(0, Math.min(1, (z - l[0]) / (r[0] - l[0]))); return l[e] + (r[e] - l[e]) * t; }, X = (z) => -0.93 + 0.073 * z, P = (z, u, y) => { const q = [p[0] + X(z) + u, p[1] - z]; return [q[0], k.floor(...q) + y, q[1]]; }, N = 54, Z = (i) => -13 + (27 * i) / N, line = (A, wide, coat) => k.beam(A, wide, 0.02, coat, { plain: true });
  k.sheet(Array.from({ length: N + 1 }, (_, i) => [-w(Z(i), 1), 0, w(Z(i), 2)].map((u) => P(Z(i), u, 0.01))), c('inlaid', 'black', 0.8), { both: true, uv: (i, j, q) => [q[0], q[2]] });
  for (let i = 0; i < N; i++) for (const s of S) { const e = s < 0 ? 1 : 2, u = s * w(Z(i), e), v = s * w(Z(i + 1), e); line([P(Z(i), u, 0.02), P(Z(i + 1), v, 0.02)], 0.15, c('inlaid', 'brass', 0.8)); const z = Z(i), g = Math.min(13.8, z + 1.5); if (i > 3) line([P(z - 1.2, 0, 0.018), P(z, s * w(z, e) * 0.96, 0.018)], i % 6 ? 0.05 : 0.11, i % 6 ? c('inlaid', 'bronze', 0.8) : ['glow', [1.5, 0.36, 0.05]]); void g; } line([P(-13.6, 0, 0.026), P(-5, 0, 0.026), P(4, 0, 0.026), P(13.8, 0, 0.026)], 0.3, c('inlaid', 'gold', 0.6)); for (let i = 0; i < 6; i++) { const q = P(-9 + i * 4, (i % 2 ? 1 : -1) * 1.6, 0.4); k.c.fires.push([...q, 0.4, 5]); }
};
