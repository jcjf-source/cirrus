// Pictures of stone, metal and cloth worked out point by point: a colour, how rough it is (in the picture's fourth channel) and a height, from
// which the normal map is cut. Everything tiles. No canvas is needed, so that the same code runs in the tests.
import { T, rng } from '../../../gfx.js';
import { own } from '../../stone.js';

const { floor, max, min, hypot, abs, sqrt } = Math;
export const clamp = (v) => max(0, min(1, v)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;

// smooth noise with n by m cells across a picture W wide
export function noise(W, n, seed, m = n) {
  const R = rng(seed), G = Float32Array.from({ length: n * m }, () => R()), out = new Float32Array(W * W), I = new Int32Array(W), J = new Int32Array(W), F = new Float32Array(W);
  for (let x = 0; x < W; x++) { const u = (x / W) * n, i = floor(u), f = u - i; I[x] = i % n; J[x] = (i + 1) % n; F[x] = f * f * (3 - 2 * f); }
  for (let y = 0; y < W; y++) { const v = (y / W) * m, j = floor(v), f = v - j, g = f * f * (3 - 2 * f), a = (j % m) * n, b = ((j + 1) % m) * n; for (let x = 0; x < W; x++) { const i = I[x], k = J[x], t = F[x], p = G[a + i] + (G[a + k] - G[a + i]) * t, q = G[b + i] + (G[b + k] - G[b + i]) * t; out[y * W + x] = p + (q - p) * g; } }
  return out;
}
// several of them, each finer and weaker than the last. About 0.5 on average
export function cloud(W, n, seed, octaves = 4, keep = 0.5, m = n) { const out = new Float32Array(W * W); let a = 1, sum = 0; for (let o = 0; o < octaves; o++) { const q = noise(W, n << o, seed + o * 17, m << o); for (let i = 0; i < out.length; i++) out[i] += q[i] * a; sum += a; a *= keep; } for (let i = 0; i < out.length; i++) out[i] /= sum; return out; }
export const at = (A, W, x, y) => A[(((floor(y) % W) + W) % W) * W + (((floor(x) % W) + W) % W)];

const byte = (v) => max(0, min(255, v * 255 + 0.5)) | 0;
const texture = (data, W, srgb) => { const t = new T.DataTexture(data, W, W, T.RGBAFormat); if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return own(t); };
// f(x, y, o, i) writes red, green, blue (as they look, not linear), roughness and height in metres into o. size: metres across
export function bake(W, size, f, { bump = 1 } = {}) {
  const C = new Uint8Array(W * W * 4), H = new Float32Array(W * W), o = [0, 0, 0, 1, 0, 255];
  for (let y = 0, i = 0; y < W; y++) for (let x = 0; x < W; x++, i++) { o[3] = 0.8; o[4] = 0; f(x, y, o, i); const j = i * 4; C[j] = byte(o[0]); C[j + 1] = byte(o[1]); C[j + 2] = byte(o[2]); C[j + 3] = byte(o[3]); H[i] = o[4]; }
  const N = new Uint8Array(W * W * 4), k = (bump * W) / size / 2;
  for (let y = 0, i = 0; y < W; y++) { const u = ((y + W - 1) % W) * W, d = ((y + 1) % W) * W; for (let x = 0; x < W; x++, i++) { const l = H[y * W + ((x + W - 1) % W)], r = H[y * W + ((x + 1) % W)], a = (l - r) * k, b = (H[u + x] - H[d + x]) * k, s = 1 / sqrt(a * a + b * b + 1), j = i * 4; N[j] = byte(a * s * 0.5 + 0.5); N[j + 1] = byte(b * s * 0.5 + 0.5); N[j + 2] = byte(s * 0.5 + 0.5); N[j + 3] = 255; } }
  const map = texture(C, W, true), normalMap = texture(N, W, false); for (const t of [map, normalMap]) t.repeat.setScalar(1 / size); return { map, normalMap };
}
// Rows of blocks, no two courses alike: for a point, which block it is in, how far its edge is (metres), and where in the block it lies
export function courses(W, size, heights, wide, seed) {
  const R = rng(seed), M = W / size, rows = [], total = heights.reduce((a, b) => a + b, 0); let y = 0;
  for (const h of heights) { const H = (h / total) * size, off = R() * size, cuts = []; let x = 0; while (x < size - 1e-6) { let w = R(...wide); if (size - x - w < wide[0]) w = size - x; cuts.push([x, w, R(), R()]); x += w; } rows.push({ y, H, off, cuts }); y += H; }
  const of = new Int32Array(W); for (let j = 0; j < W; j++) of[j] = max(0, rows.findIndex((r) => j / M < r.y + r.H));
  return (px, py, q) => { const r = rows[of[((floor(py) % W) + W) % W]], v = ((((py / M) % size) + size) % size) - r.y, u = ((((px / M + r.off) % size) + size) % size); let c = r.cuts[0]; for (const e of r.cuts) if (u >= e[0]) c = e; else break; const a = u - c[0]; q.a = c[2]; q.b = c[3]; q.edge = min(a, c[1] - a, v, r.H - v); q.u = a; q.v = v; q.w = c[1]; q.h = r.H; return q; };
}
void hypot; void abs;
