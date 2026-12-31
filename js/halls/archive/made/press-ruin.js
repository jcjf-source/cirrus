// Where the round of arches ends on the open side, it has come down: a wall that steps away stone by stone, a broken arch, the stumps of two
// piers and what fell from them in the ink, and a chain that still carries proofs across the gap.
import { INK } from './materials.js';
import { pick } from './bench.js';
import { KIT, moulded, cluster } from './kit.js';
import { box2 } from '../craft.js';
import { rig, plate, chain, arc, IRON } from './press-parts.js';
import { STONE, WALL, TRIM, DARK, sconce } from './press-court.js';
import { railing } from './press-machine.js';

const { sin, cos, tan, PI, min } = Math, RAD = PI / 180;
// a broken edge in courses, from one point to another: along, then down, never the same step twice
const steps = ([x0, y0], [x1, y1], n, seed) => { const P = [[x0, y0]]; let y = y0; for (let i = 1; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * (u - (i < n ? 0.35 * pick(i, seed) / n : 0)), d = y0 + (y1 - y0) * (i < n ? min(1, u ** 1.15 + 0.16 * (pick(i, seed, 2) - 0.5)) : 1); P.push([x, y + 0.02 * (pick(i, seed, 3) - 0.5)]); if (Math.abs(d - y) > 0.12) P.push([x, d]); y = d; } return P; };
const arch = (x, y0, w, h) => [[x - w, y0], [x + w, y0], ...arc(x, y0 + h - w, w, 0, 180, 10)];

// o, r: as for rotunda(). from: the angle of its last pier, in degrees. road: a bridge passes under the first two bays
export function ruin(k, { o, r, from, road = false, step = 15, seed = 1 }) {
  const w = 2 * r * tan((step / 2) * RAD), half = w / 2, G = 8.7, Z = -1.4, bay = (t) => { const d = r * cos((step / 2) * RAD); return rig(k, [o[0] + d * sin(t * RAD), o[1] - d * cos(t * RAD)], t * RAD); }, on = (t) => rig(k, [o[0] + r * sin(t * RAD), o[1] - r * cos(t * RAD)], t * RAD);
  const wall = (R, top, foot, holes, d = 2.5) => plate(k, R.front(Z), [...foot, ...top.slice().reverse()], holes, d, WALL, { bevel: 0.07 });
  const fallen = (R, list) => { for (const [x, z, y, s, i] of list) { const a = pick(i, seed) * PI, t = 0.5 * (pick(i, seed, 1) - 0.5), l = s * (0.8 + 0.5 * pick(i, seed, 2)), A = [x - (cos(a) * l) / 2, y - t * l * 0.5, z - (sin(a) * l) / 2], B = [x + (cos(a) * l) / 2, y + t * l * 0.5, z + (sin(a) * l) / 2]; R.bar(A, B, s * 0.72, s * 0.62, i % 3 ? WALL : TRIM); } };
  const A = bay(from + step / 2);
  // the first bay: the wall comes down from the height of the books to the crown of the arch below
  k.whole(() => {
    const top = [...steps([-half, 27.6], [-1.6, 17.6], 6, seed), ...steps([-1.55, 17.5], [half - 0.2, road ? 10.4 : 11.6], 6, seed + 3)];
    if (road) { const span = 2 * half - 1.05, L = arc(0, 0, 1, 176, 97, 9).map(([x, y]) => [half + x * span, 4.6 + y * 3.1]); wall(A, top, [[-half, -5.4], [-half + 1.05, -5.4], ...L, [half - 0.9, 8.3], [half - 0.5, 9.2]], [arch(-1.7, 10.2, 1.7, 4.6)]); for (let i = 1; i < L.length; i++) A.bar([L[i - 1][0], L[i - 1][1] + 0.22, 0], [L[i][0], L[i][1] + 0.22, 0], 0.7, 0.5, TRIM); }
    else { wall(A, top, [[-half, -5.4], [half, -5.4]], [arch(0, 0.1, half - 1.05, 7.6), arch(-1.5, 10.2, 2.4, 5.2)]); for (const [p, q] of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const c = arc(0, 7.7 - (half - 1.05), half - 0.8, 0, 180, 10); return [c[i], c[i + 1]]; })) A.bar([...p, -0.02], [...q, -0.02], 0.5, 0.4, TRIM); k.box(A.q(0, -2.6), w, 4.8, -5.4, 5.36, WALL, A.a); KIT.contents(k, A.q(-half * 0.2, -4.2), A.a, w - 3, 0.2, 4.4, 'books', 3); }
    // the gallery breaks off half way, its rail hangs over the end
    const g = road ? 0.4 : 1.4; k.slab([[-half, -3.4], [g, -3.4], [g + 0.5, -1.2], [g - 0.7, 0.4], [g + 0.2, 1.45], [-half, 1.45]].map(([x, z]) => A.q(x, z)), G, 0.5, STONE); k.mould(A.q(-half, 1.45), A.q(g, 1.45), G - 0.25, [[-0.4, 0], [0, 0.3], [0.12, 0.42], [0.12, 0.72], [-0.4, 0.8]], TRIM); railing(A, [-half + 0.3, 1.25], [g - 1.0, 1.25], G + 0.5); A.bar([g - 1.0, G + 1.5, 1.25], [g + 1.0, G + 0.7, 1.4], 0.18, 0.12, ['walnut', INK.oak]); A.bar([g - 0.9, G + 0.6, 1.25], [g + 0.3, G - 0.5, 1.5], 0.12, 0.1, IRON);
    for (let i = 0; i < 3; i++) k.box(A.q(-half + 1.2 + i * 1.3, 0.2 - 0.4 * i), 0.5, 0.4, G + 0.5, 0.2 + 0.1 * i, WALL, A.a + i);
    k.slab(box2(A.q(-half + 1.4, -2.9), 3.2, 1.0, A.a), G + 0.5, 6.2, DARK); // what is left of the cases on it
  }, { host: true });
  // the stump of a pier, with a broken shaft before it. h: how much of it stands
  const stump = (t, h) => k.whole(() => { const R = on(t), u = pick(t, seed); k.slab(box2(R.q(0, -1.4), 3.5, 5.2, R.a), -5.4, 4.6, WALL, box2(R.q(0, -1.4), 3.1, 4.6, R.a)); moulded(k, R.q(0, -1.4), 3.0, 4.5, R.a, -0.85, [[0, 0], [0.3, 0.12], [0.75, 0.12], [0.85, 0]], TRIM);
    let y = 0; for (let i = 0; y < h; i++) { const e = min(h - y, 1.05 + 0.5 * pick(i, t)), s = y + e < h - 2.2 ? 0 : 1; k.box(R.q(s * 0.24 * (pick(i, t, 1) - 0.5), -1.45 - s * 0.35 * pick(i, t, 2)), 2.1 - s * 0.5 * pick(i, t, 3), 2.9 - s * 0.9 * pick(i, t, 4), y, e - 0.02, i % 2 ? STONE : WALL, R.a + s * 0.12 * (pick(i, t, 5) - 0.5)); y += e; }
    const q = min(h - 0.6, 5.4); moulded(k, R.q(0, 0.25), 1.55, 1.55, R.a, 0, [[0, 0], [0.31, 0], [0.37, -0.03]], STONE); k.lathe(R.q(0, 0.25), 0.37, [[0.76, 0], [0.78, 0.1], [0.66, 0.22], [0.58, 0.3], [0.58, q], [0.44, q + 0.1], [0.3, q - 0.14], [0, q + 0.05]], STONE, { n: 14 }); if (h > 6) sconce(R, 0, 4.3, 0.95); else cluster(k, R.q(0.2, -1.2), u, h, [[0, 0, 0.7, 0.13], [0.36, 0.1, 0.42, 0.11], [-0.32, 0.16, 0.5, 0.1]]); });
  const B = bay(from + 1.5 * step), C = bay(from + 2.5 * step);
  if (!road) { stump(from + step, 13.4);
    // the second bay: a haunch of its arch still leans out over the ink
    k.whole(() => { const L = arc(0, 7.7 - (half - 1.05), half - 1.05, 180, 118, 6); wall(B, steps([-half, 13.2], [-1.7, 8.3], 5, seed + 7), [[-half, -5.4], [-half + 1.05, -5.4], [-half + 1.05, 0], ...L, [-1.9, 7.7]], []); wall(B, steps([half - 2.3, 1.1], [half, 5.2], 3, seed + 9), [[-half + 1, -5.4], [half, -5.4]], []); }, { host: true }); }
  stump(from + 2 * step, road ? 9.6 : 5.0);
  const D = road ? C : B; fallen(D, [[-3.2, 1.4, -4.7, 1.6, 1], [-1.4, 2.4, -4.9, 1.2, 2], [0.6, 1.0, -4.6, 1.8, 3], [2.2, 2.6, -4.9, 1.1, 4], [3.4, 0.6, -4.4, 1.5, 5], [-0.4, 3.6, -5.0, 1.0, 6], [1.4, 3.9, -5.1, 0.9, 7], [-2.4, 0.2, -4.0, 1.3, 8]]);
  if (road) k.whole(() => { wall(C, steps([-half, 6.4], [half - 1.5, -4.2], 7, seed + 11), [[-half, -5.4], [half - 1, -5.4]], []); }, { host: true });
  // the chain across the gap, and what was hung on it to dry
  const P = on(from).V(0, 20.6, 1.0), Q = on(from + 2 * step).V(0, road ? 9.4 : 5.2, 0.6), n = 11, sag = road ? 2.2 : 2.6, X = (t) => [0, 1, 2].map((e) => P[e] + (Q[e] - P[e]) * t - (e === 1 ? sag * 4 * t * (1 - t) : 0)), l = Math.hypot(Q[0] - P[0], Q[2] - P[2]), u = [(Q[0] - P[0]) / l, (Q[2] - P[2]) / l], W0 = rig(k, [0, 0], 0);
  chain(W0, [P[0], P[1] - k.y, P[2]], [Q[0], Q[1] - k.y, Q[2]], { sag, s: 0.42, thick: 0.036 });
  for (let i = 0; i < n; i++) { const c = X((i + 0.7 + 0.3 * pick(i, seed)) / (n + 0.6)), g = 1.9 + 1.1 * pick(i, seed, 2), h = g * (1.5 + 0.5 * pick(i, seed, 3)), b = 0.12 + 0.2 * pick(i, seed, 4), f = i % 2 ? 1 : -1; if (c[1] - h < k.y + (road ? 5.4 : -4)) continue; k.leaf((s, t) => { const x = (s - 0.5) * g, z = f * b * g * sin(t * PI * 0.85) + 0.06 * sin(s * 7 + i), y = ((Q[1] - P[1]) / l) * x; return [c[0] + u[0] * x - u[1] * z, c[1] - 0.12 + y * (1 - t) - t * h, c[2] + u[1] * x + u[0] * z]; }, i % 3 ? 'struck' : 'print', { n: 5, m: 9, seed: i * 5 + seed }); }
}
