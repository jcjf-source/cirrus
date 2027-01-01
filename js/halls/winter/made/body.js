// Carved beasts. A few rounded masses are run together, hair is cut into them, and a skin is drawn over the whole.
import { c, unit } from './bench.js';

const { min, max, hypot, abs, sin, floor, ceil } = Math;
export const egg = (o, r, lean = 0) => { const C = Math.cos(lean), N = sin(lean); return (x, y, z) => { const a = x - o[0], b = (y - o[1]) * C + (z - o[2]) * N, d = -(y - o[1]) * N + (z - o[2]) * C, k0 = hypot(a / r[0], b / r[1], d / r[2]), k1 = hypot(a / r[0] ** 2, b / r[1] ** 2, d / r[2] ** 2); return k1 < 1e-6 ? -min(...r) : (k0 * (k0 - 1)) / k1; }; };
export const limb = (A, B, r, q = r) => { const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return (x, y, z) => { const t = max(0, min(1, ((x - A[0]) * d[0] + (y - A[1]) * d[1] + (z - A[2]) * d[2]) / l)); return hypot(x - A[0] - d[0] * t, y - A[1] - d[1] * t, z - A[2] - d[2] * t) - r - (q - r) * t; }; };
export const join = (parts) => (x, y, z) => { let d = 9; for (const [f, k = 0.2] of parts) { const e = f(x, y, z), h = max(0, min(1, 0.5 + (0.5 * (d - e)) / k)); d = d + (e - d) * h - k * h * (1 - h); } return d; };
// the skin of f, from a net of cells s wide between lo and hi
export function skin(k, f, lo, hi, s, [mat, ink]) {
  const N = [0, 1, 2].map((q) => ceil((hi[q] - lo[q]) / s) + 1), at = (i, j, l) => i + N[0] * (j + N[1] * l), V = new Float32Array(N[0] * N[1] * N[2]), id = new Int32Array(V.length).fill(-1), L = k.lot(mat);
  for (let l = 0; l < N[2]; l++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) V[at(i, j, l)] = f(lo[0] + i * s, lo[1] + j * s, lo[2] + l * s);
  const edge = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], e = s * 0.5;
  for (let l = 0; l < N[2] - 1; l++) for (let j = 0; j < N[1] - 1; j++) for (let i = 0; i < N[0] - 1; i++) {
    const v = Array.from({ length: 8 }, (_, q) => V[at(i + (q & 1), j + ((q >> 1) & 1), l + (q >> 2))]); if (v.every((x) => x > 0) || v.every((x) => x <= 0)) continue; const p = [0, 0, 0]; let n = 0; for (const [a, b] of edge) { if (v[a] > 0 === v[b] > 0) continue; const t = v[a] / (v[a] - v[b]); for (let q = 0; q < 3; q++) { const A = (a >> q) & 1, B = (b >> q) & 1; p[q] += A + (B - A) * t; } n++; }
    const P = [lo[0] + (i + p[0] / n) * s, lo[1] + (j + p[1] / n) * s, lo[2] + (l + p[2] / n) * s], g = unit([f(P[0] + e, P[1], P[2]) - f(P[0] - e, P[1], P[2]), f(P[0], P[1] + e, P[2]) - f(P[0], P[1] - e, P[2]), f(P[0], P[1], P[2] + e) - f(P[0], P[1], P[2] - e)]), flat = abs(g[1]) > 0.75; id[at(i, j, l)] = L.v(P, g, ink, 1, flat ? P[0] : P[0] * abs(g[2]) + P[2] * abs(g[0]), flat ? P[2] : P[1]);
  }
  const quad = (a, b, d, g, turn) => { if (turn) { L.t(a, d, b); L.t(a, g, d); } else { L.t(a, b, d); L.t(a, d, g); } };
  for (let l = 1; l < N[2] - 1; l++) for (let j = 1; j < N[1] - 1; j++) for (let i = 1; i < N[0] - 1; i++) { const o = V[at(i, j, l)] <= 0;
    if (o !== V[at(i + 1, j, l)] <= 0) quad(id[at(i, j - 1, l - 1)], id[at(i, j, l - 1)], id[at(i, j, l)], id[at(i, j - 1, l)], !o); if (o !== V[at(i, j + 1, l)] <= 0) quad(id[at(i - 1, j, l - 1)], id[at(i - 1, j, l)], id[at(i, j, l)], id[at(i, j, l - 1)], !o); if (o !== V[at(i, j, l + 1)] <= 0) quad(id[at(i - 1, j - 1, l)], id[at(i, j - 1, l)], id[at(i, j, l)], id[at(i - 1, j, l)], !o); }
}
// the great bear that keeps the cold store: it sits with its fore paws between its feet, head low, looking at whoever comes
export const BEAR = (k) => {
  const S = [-1, 1], coat = c('figure', 'marble', 0.72), both = (f) => S.map(f).flat(), body = join([[egg([0, 2.35, -0.35], [1.32, 1.55, 1.2], -0.2)], [egg([0, 3.45, -0.05], [1.12, 1.05, 1.0], -0.3), 0.45], [egg([0, 4.15, -0.3], [0.86, 0.6, 0.72]), 0.4], [limb([0, 4.0, 0.1], [0, 4.55, 0.75], 0.72, 0.56), 0.35], [egg([0, 4.72, 0.95], [0.62, 0.55, 0.62]), 0.2], [limb([0, 4.5, 1.3], [0, 4.34, 1.86], 0.34, 0.24), 0.16], [egg([0, 4.22, 1.55], [0.22, 0.14, 0.4]), 0.08],
    ...both((s) => [[egg([s * 0.5, 5.18, 0.72], [0.23, 0.25, 0.13]), 0.08], [limb([s * 0.84, 3.7, 0.15], [s * 1.02, 2.5, 0.62], 0.56, 0.42), 0.24], [limb([s * 1.02, 2.5, 0.62], [s * 0.62, 1.22, 1.15], 0.42, 0.34), 0.14], [egg([s * 0.6, 1.08, 1.42], [0.38, 0.22, 0.5]), 0.12], [egg([s * 1.16, 1.62, -0.05], [0.68, 0.9, 1.02]), 0.22], [egg([s * 1.3, 1.1, 1.0], [0.38, 0.28, 0.64]), 0.12], [egg([s * 0.27, 4.98, 1.32], [0.2, 0.09, 0.14]), 0.1]])]);
  const hair = (x, y, z) => { const a = Math.atan2(x, z + 0.3), t = y * 1.5 + 0.5 * sin(a * 5), v = abs(sin(a * 13 + 2.3 * sin(t * 2.1))) * 0.6 + abs(sin(a * 29 + 3 * sin(t * 3.3) + y * 2)) * 0.4; return 0.075 * v * max(0, min(1, (5.2 - y) * 0.9)) * (z > 1.35 ? 0.25 : 1); };
  k.box([0, 0], 3.9, 4.1, 0, 0.22, coat); k.box([0, 0], 3.5, 3.7, 0.22, 0.5, c('wall')); k.box([0, 0], 3.8, 4, 0.72, 0.18, coat); skin(k, (x, y, z) => max(0.86 - y, body(x, y, z) + hair(x, y, z) - 0.02), [-2.2, 0.7, -2.1], [2.2, 5.7, 2.5], 0.105, coat);
  const dark = c('slate', 'deep', 1.4); k.lump([0, 4.43, 2.06], [0.15, 0.11, 0.09], 1, dark, { detail: 3, base: -2 }); for (const s of S) { k.lump([s * 0.26, 4.86, 1.43], [0.07, 0.07, 0.05], 2, ['ember', [0.5, 1.2, 1.6]], { detail: 2, base: -2 }); for (let i = 0; i < 4; i++) for (const [x, z] of [[0.6, 1.84], [1.3, 1.56]]) k.spar([s * x + (i - 1.5) * 0.15, 1.08, z], [0, -0.55, 1], 0.05, 0.3, dark, i, 0.8); }
  for (let i = 0; i < 9; i++) k.drip([(i - 4) * 0.42, 0.74, 2], 0.07, 0.25 + 0.5 * Math.abs(sin(i * 2.7))); k.lump([0, 4.72, -0.45], [0.62, 0.12, 0.5], 3, c('snow'), { detail: 4, base: -0.5 });
};
void floor;
