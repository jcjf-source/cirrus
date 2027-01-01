// Standing ice, drifts and cracks
import { W } from '../stone.js';
import { WORKS } from './made.js';
import { add, angle, at, c, len, lerp, pick, polar } from './bench.js';
import { FROST, ICE, P3, quiet } from './parts.js';

const { sin, cos, PI, max, min, round, ceil, hypot, abs } = Math, TAU = 2 * PI, S = [-1, 1];
const ABYSS = c('ice', 'abyss', 1.6);
// A serac: a few great crystals that lean the same way out of one foot, smaller ones thrown up round them
WORKS.shard = (k, p, a, w, d, h, y = 0, rake = 0, tone = W.blue, snow = true) => {
  const seed = p[0] * 0.7 + p[1], stone = tone === W.granite || tone === W.ash, far = quiet(k); void snow;
  if (k.layer === 'steam') { k.lump([p[0], k.y + y + h * 0.5, p[1]], [w * 0.5, h * 0.56, d * 0.5], seed, c('clear', 'frost'), { detail: 5, a, base: -0.9, flat: 0.8, rough: 0.09 }); return; }
  if (stone) { k.lump([p[0], k.y + y + h * 0.1, p[1]], [w * 0.62, h * 0.95, d * 0.62], seed, c('rock', 'rock', 1.1), { detail: far ? 3 : 5, a, base: -0.3, flat: 0.95, rough: 0.14 }); return; }
  const coat = tone === W.deep ? ABYSS : tone === W.frost || tone === W.clear ? FROST : ICE, R = min(w, d), n = far ? 3 : max(4, min(9, 3 + round((w * d) / 9))); void R;
  for (let i = 0; i < n; i++) { const t = a + i * 2.4 + seed, r = i ? 0.34 + 0.12 * pick(i, seed) : 0.06, q = at(p, a, cos(t - a) * r * w, sin(t - a) * r * d), g = i ? (0.3 + 0.55 * pick(i, seed, 2)) * h : h * 1.02, lean = at([0, 0], a, rake / max(1, h) + (i ? cos(t - a) * 0.22 : 0), i ? sin(t - a) * 0.22 : 0); k.spar([q[0], k.y + y - 0.2, q[1]], [lean[0], 1, lean[1]], min(w, d) * (i ? 0.16 + 0.1 * pick(seed, i) : 0.36), g + 0.2, i % 3 === 2 ? FROST : coat, seed + i, i ? 0.3 : 0.22); }
  if (far) return; k.lump([p[0], k.y + y, p[1]], [w * 0.5, min(h * 0.3, w * 0.3), d * 0.5], seed, coat, { detail: 4, a, base: -0.2, flat: 0.8, rough: 0.1 }); if (!y) { k.mound(at(p, a, -0.1 * w, d * 0.28), a, w * 1.1, d * 0.8, 0.14 * min(w, d)); for (let i = 0; i < 4; i++) { const q = polar(p, max(w, d) * (0.5 + 0.14 * pick(i, seed)), i * 90 + 60 * pick(seed, i)); k.lump([q[0], k.floor(...q), q[1]], [0.2 + 0.24 * pick(i, seed), 0.16, 0.22], i + seed, FROST, { detail: 1, base: -0.3 }); } }
};
WORKS.drift = (k, p, a, w, d, h = 0.45, y = 0) => k.mound(p, a, w * 1.05, d * 1.05, h * (y ? 1 : 0.85), y);
// a crack in the floor: it never runs straight, it has a white rim, and it throws out branches
WORKS.fracture = (k, pts, w = 0.22, y = 0.022) => {
  const ribbon = (P, wide, y, coat) => { const Q = []; for (let i = 1; i < P.length; i++) { const n = max(1, k.c.uneven(P[i], 1.5) ? ceil(len(P[i - 1], P[i]) / 0.3) : 1); for (let j = i > 1 ? 1 : 0; j <= n; j++) Q.push([lerp(P[i - 1], P[i], j / n), i - 1 + j / n]); } k.sheet(Q.map(([q, t], i) => { const a = angle(Q[max(0, i - 1)][0], Q[min(Q.length - 1, i + 1)][0]), g = wide(t / (P.length - 1)); return S.map((s) => { const e = at(q, a, 0, (s * g) / 2); return [e[0], k.y + (k.sunk ? 0 : k.slope(...e)) + y, e[1]]; }); }), coat, { flip: true, uv: (i, j, e) => [e[0], e[2]] }); };
  const line = (P, W0, W1, deep) => { ribbon(P, (t) => (W0 + (W1 - W0) * t) * 3.4 + 0.12, 0.012, c('rime', 'lit', 0.85)); if (deep) ribbon(P, (t) => (W0 + (W1 - W0) * t) * 0.8, 0.02, c('inset', 'deep', 0.7)); };
  const P = []; for (let j = 1; j < pts.length; j++) { const l = pts[j - 1], q = pts[j], a = angle(l, q), L = len(l, q), n = max(2, round(L / 0.9)); for (let i = j > 1 ? 1 : 0; i <= n; i++) P.push(at(lerp(l, q, i / n), a, 0, i % n ? 0.5 * (pick(i, l[0], q[1]) - 0.5) : 0)); }
  line(P, w, w * 0.3, true); for (let i = 2; i < P.length - 1; i += 2) { const a = angle(P[i - 1], P[i]) + (pick(i, P[i][0]) < 0.5 ? 1 : -1) * (0.6 + 0.5 * pick(i, 8)), B = [P[i]]; for (let j = 1; j < 4; j++) B.push(at(B[j - 1], a + 0.5 * (pick(j, i) - 0.5), 0.5 + 0.8 * pick(i, j, 2))); if (B.every((q) => k.c.lay.shapeOf(...q))) line(B, w * 0.3, 0.02, false); } void y;
};
void P3; void add; void TAU; void S; void ceil; void hypot; void abs;
