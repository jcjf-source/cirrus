// The salt flats that the level lies in: banks of white crust with channels of green water between them, out to low hills on the horizon.
// A moat of water is left round every place one can walk to, so that nobody mistakes the one for the other.
import { INK } from './materials.js';
import { drift, step } from './shore.js';
import { at, rad } from '../../cathedral/blocks.js';
import { pick } from './bench.js';

const { min, max, hypot, floor, ceil, sin, cos, abs, PI } = Math;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// cover: how much of the sea is dry. moat: how far the banks keep from the paths. wide: how broad a bank is
export function flats(k, { cover = 0.55, moat = 5, wide = 34, seed = 1, reach = 300, high = 5.5 } = {}) {
  const lay = k.c.lay, W = k.c.water, E = lay.P.flatMap((p) => p.outline), lo = [0, 1].map((i) => min(...E.map((e) => e[i])) - 34), hi = [0, 1].map((i) => max(...E.map((e) => e[i])) + 34);
  const axis = (i) => { const g = 2.3, A = []; for (let x = lo[i]; x <= hi[i]; x += g) A.push(x); let s = g, a = lo[i], b = A.at(-1); const L = [], R = []; while (b < hi[i] + reach) { s *= 1.16; s = min(s, 15); L.push((a -= s)); R.push((b += s)); } return [...L.reverse(), ...A, ...R]; }, X = axis(0), Z = axis(1), nx = X.length, nz = Z.length;
  // how far each point is from where one walks
  const D = new Float32Array(nx * nz).fill(1e3), id = (i, j) => j * nx + i; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (X[i] > lo[0] && X[i] < hi[0] && Z[j] > lo[1] && Z[j] < hi[1] && lay.shapeOf(X[i], Z[j])) D[id(i, j)] = 0;
  const pass = (I, J, di, dj) => { for (const j of J) for (const i of I) for (const [a, b] of [[di, 0], [0, dj], [di, dj], [-di, dj]]) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= nx || v >= nz) continue; const d = D[id(u, v)] + hypot(X[u] - X[i], Z[v] - Z[j]); if (d < D[id(i, j)]) D[id(i, j)] = d; } }, up = (n) => Array.from({ length: n }, (_, i) => i), dn = (n) => up(n).reverse(); pass(up(nx), up(nz), -1, -1); pass(dn(nx), dn(nz), 1, 1);
  const wet = k.c.wet ?? [], H = new Float32Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = X[i], z = Z[j], d = D[id(i, j)], warp = 9 * sin(x * 0.031 + seed) + 7 * sin(z * 0.043 - seed), n = drift((x + warp) / wide, (z * 1.25 - warp) / wide, seed + 40), fine = drift(x * 0.21, z * 0.21, 12), m = moat + 4.5 * drift(x * 0.09, z * 0.09, 31); let h = (n - (0.86 - 0.62 * cover)) * 5.5; h = W + min(0.62, h < 0 ? h * 1.4 : h * 0.62) + 0.16 * (fine - 0.5); h = min(h, W + (d - m) * 0.28 + 0.2 * fine); if (h > W + 0.2) h += high * step(W + 0.2, W + 0.62, h) * step(8, 40, d) * step(0.42, 0.78, drift(x / 47, z / 47, seed + 5)) * (0.75 + 0.5 * drift(x / 13, z / 13, seed + 6)); for (const [a, b, r] of wet) { const e = hypot(x - a, z - b); if (e < r + 5) h = min(h, W - 0.8 + max(0, e - r) * 0.24); } if (i < 1 || j < 1 || i > nx - 2 || j > nz - 2) h = W - 1; H[id(i, j)] = max(W - 1.5, h);
  }
  const L = k.lot('crust'), V = new Int32Array(nx * nz).fill(-1), put = (i, j) => { const q = id(i, j); if (V[q] >= 0) return V[q]; const x = X[i], z = Z[j], h = H[q], l = H[id(max(0, i - 1), j)], r = H[id(min(nx - 1, i + 1), j)], a = H[id(i, max(0, j - 1))], b = H[id(i, min(nz - 1, j + 1))], gx = (r - l) / (X[min(nx - 1, i + 1)] - X[max(0, i - 1)]), gz = (b - a) / (Z[min(nz - 1, j + 1)] - Z[max(0, j - 1)]), s = hypot(gx, 1, gz), t = step(W + 0.34, W + 0.02, h), p = drift(x * 0.07, z * 0.07, 3), ink = mix(mix(mix(INK.salt, INK.chalk, 0.5), [0.44, 0.375, 0.29], 0.75 * step(0.52, 0.76, p)), h < W ? [0.13, 0.17, 0.15] : [0.25, 0.225, 0.185], t); return (V[q] = L.v([x, h, z], [-gx / s, 1 / s, -gz / s], ink, 0.86 + 0.24 * drift(x * 0.03, z * 0.03, 8), x, -z)); };
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const h = max(H[id(i, j)], H[id(i + 1, j)], H[id(i, j + 1)], H[id(i + 1, j + 1)]); if (h < W - 0.7) continue; const a = put(i, j), b = put(i + 1, j), c = put(i + 1, j + 1), d = put(i, j + 1); if ((i + j) % 2) { L.t(a, d, c); L.t(a, c, b); } else { L.t(a, d, b); L.t(b, d, c); } }
  // the waterline, for the foam
  const w0 = W + 0.02, near = (i, j) => X[i] > lo[0] - 24 && X[i + 1] < hi[0] + 24 && Z[j] > lo[1] - 24 && Z[j + 1] < hi[1] + 24, next = new Map(), key = (p) => p[0].toFixed(3) + '/' + p[1].toFixed(3), cutAt = (i, j, u, v) => { const a = H[id(i, j)], b = H[id(u, v)], t = (w0 - a) / (b - a); return [X[i] + (X[u] - X[i]) * t, Z[j] + (Z[v] - Z[j]) * t]; };
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { if (!near(i, j)) continue; const C = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], S = C.map(([a, b]) => H[id(a, b)] > w0), P = []; for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; if (S[e] !== S[f]) { const A = min(e, f) === 0 && max(e, f) === 3 ? [C[0], C[3]] : [C[min(e, f)], C[max(e, f)]]; P.push([cutAt(...A[0], ...A[1]), S[e]]); } } const out = P.filter((p) => p[1]), into = P.filter((p) => !p[1]); for (let e = 0; e < out.length; e++) next.set(key(out[e][0]), [out[e][0], into[e][0]]); }
  const loops = []; while (next.size) { let [q] = next.keys(); const loop = []; while (next.has(q)) { const [p, r] = next.get(q); next.delete(q); loop.push(p); q = key(r); } if (loop.length > 5) loops.push(loop); } if (loops.length) k.c.sea?.banks?.(loops);
  k.c.dry = (x, z) => { let i = 1, j = 1; while (i < nx - 1 && X[i] < x) i++; while (j < nz - 1 && Z[j] < z) j++; const u = (x - X[i - 1]) / (X[i] - X[i - 1]), v = (z - Z[j - 1]) / (Z[j] - Z[j - 1]); return (H[id(i - 1, j - 1)] * (1 - u) + H[id(i, j - 1)] * u) * (1 - v) + (H[id(i - 1, j)] * (1 - u) + H[id(i, j)] * u) * v; };
  k.c.far = (x, z) => { let i = 1, j = 1; while (i < nx - 1 && X[i] < x) i++; while (j < nz - 1 && Z[j] < z) j++; return D[id(i, j)]; };
}
// a line of low hills all the way round, and nearer ones where the coast comes forward
export function hills(k, { high = 1, seed = 1 } = {}) {
  const E = k.c.lay.P, cx = (min(...E.map((p) => p.x)) + max(...E.map((p) => p.x))) / 2, cz = (min(...E.map((p) => p.z)) + max(...E.map((p) => p.z))) / 2, n = 120, wide = max(...E.map((p) => hypot(p.x - cx, p.z - cz) + p.bound));
  for (const [R, H, ink] of [[wide + 165, 9, [0.3, 0.33, 0.33]]]) k.sheet(Array.from({ length: 5 }, (_, i) => Array.from({ length: n }, (_, j) => { const a = (j / n) * PI * 2, ridge = max(0, drift(cos(a) * 4 + seed, sin(a) * 4, seed + R) - 0.42) * 2.6, t = i / 4, q = at([cx, cz], a, R - 26 + 40 * t); return [q[0], -1 + H * high * ridge * sin(PI * min(1, t * 1.02)) ** 0.7 * (1 + 0.16 * drift(j, i, 5)), q[1]]; })), ['stone', ink], { around: true, flip: false });
  void rad; void abs; void ceil; void floor; void pick;
}
