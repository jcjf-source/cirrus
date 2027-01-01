// A thing that stands in a level many times over is made once, at the origin, and copied from there
import { Ivory } from './bench.js';
const { cos, sin } = Math, cut = new Map(), none = { w: {}, lay: { visit: { folder: '' } }, sink: () => 0, uneven: () => false, fires: [], motions: [], watching: [] };
export function model(key, build, Bench = Ivory) { let m = cut.get(key); if (!m) { const k = new Bench(none, { id: 'model', y: 0, x: 0, z: 0 }, 0); k.still = true; build(k); m = [...k.lots].map(([name, l]) => [name.split('|')[1], l]); cut.set(key, m); } return m; }
// o: where its foot goes, a: which way its front (+z) is turned, s: how large, tint(mat): a factor on its colour
export function stamp(k, key, build, o, a = 0, s = 1, { tint, tilt = 0, roll = 0 } = {}) {
  if (k.muted) return; const S = Array.isArray(s) ? s : [s, s, s], ca = cos(a), sa = sin(a), ct = cos(tilt), st = sin(tilt), cr = cos(roll), sr = sin(roll), p = [0, 0, 0], n = [0, 0, 0], c = [0, 0, 0];
  const turn = (x, y, z, q) => { const X = x * cr - y * sr, Y0 = x * sr + y * cr, Y = Y0 * ct - z * st, Z = Y0 * st + z * ct; q[0] = X * ca - Z * sa; q[1] = Y; q[2] = X * sa + Z * ca; };
  for (const [mat, l] of model(key, build, k.constructor)) { const L = k.lot(mat), t = tint?.(mat) ?? 1, ids = new Uint32Array(l.n), T3 = typeof t === 'number' ? [t, t, t] : t; for (let i = 0; i < l.n; i++) { const j = i * 3; turn(l.P[j] * S[0], l.P[j + 1] * S[1], l.P[j + 2] * S[2], p); p[0] += o[0]; p[1] += o[1]; p[2] += o[2]; turn(l.N[j], l.N[j + 1], l.N[j + 2], n); c[0] = l.C[j] * T3[0]; c[1] = l.C[j + 1] * T3[1]; c[2] = l.C[j + 2] * T3[2]; ids[i] = L.v(p, n, c, 1, l.U[i * 2], l.U[i * 2 + 1]); } for (let i = 0; i < l.m; i += 3) L.t(ids[l.I[i]], ids[l.I[i + 1]], ids[l.I[i + 2]]); }
}
