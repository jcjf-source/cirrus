// High Water stands in the ink: stairs of the old, lower house go down from the rims of its rooms and drown. Nobody can set foot on them.
import { at, sides } from '../craft.js';
import { cluster } from './kit.js';
import { pick } from './bench.js';
import { WATER } from './ink.js';
import { m, place, IRON, OAK, SHADE, STEEL } from './reading-tools.js';

const { round, max, min } = Math;
const wetStone = (deep, f = 1) => m('stone', [0.148 - 0.075 * deep, 0.143 - 0.066 * deep, 0.13 - 0.05 * deep], f); // the nearer the ink the darker
// p: the middle of the rim there, a: at(p, a, 0, 1) is one metre out from it. w: how broad. The stair is in the middle, a landing on each side
export function terrace(k, p, a, w, seed = 1) {
  const sea = WATER - k.y, y0 = -0.62, deep = (y) => max(0, min(1, (y - y0) / (sea - y0))), V = place(k, p, a), S = min(6, w * 0.5), rise = 0.36, n = round((y0 - sea) / rise) + 2, run = 1.02, B = (x, z, l, d, top, tone = 1) => k.box(at(p, a, x, z), l, d, sea - 1.2, top - sea + 1.2, wetStone(deep(top), tone), a);
  // the landing under the rim, of great slabs
  const m0 = max(2, round(w / 2.4)); for (let i = 0; i < m0; i++) B(((i + 0.5) / m0 - 0.5) * w, 1.75, w / m0 - 0.02, 2.5, y0 - 0.05 * pick(i, seed), 0.86 + 0.3 * pick(seed, i));
  for (let i = 0; i < n; i++) { const y = y0 - rise * (i + 1), z = 3 + run * (i + 0.5); if (y < sea - 0.9) break; for (const [e, l] of [[-0.25, 0.52], [0.26, 0.47]]) B(e * S, z, S * l - 0.01, run + 0.06, y - 0.03 * pick(i, e), 0.84 + 0.34 * pick(i, seed, e)); }
  for (const s of sides) {
    const x = s * (S / 2 + 0.32), L = (w - S) / 2 - 0.64, u = s * (S / 2 + 0.64 + L / 2);
    // a cheek beside the stair, in three blocks that step down with it
    for (let j = 0; j < 4; j++) { const l = 2.9, z = 3 + l * (j + 0.5) - 0.2, top = y0 + 0.36 - j * l * (rise / run); if (top > sea - 0.4) { B(x, z, 0.66, l, top, 0.95 + 0.06 * j); k.box(at(p, a, x, z), 0.84, l + 0.06, top, 0.17, wetStone(deep(top), 0.95), a); } }
    // a lower terrace with a pool cut in it
    const t = y0 - 1.3; if (L > 1.6) { const n1 = max(1, round(L / 1.6)); for (let j = 0; j < 3; j++) for (let i = 0; i < n1; i++) B(u + ((i + 0.5) / n1 - 0.5) * L, 3.7 + j * 1.4, L / n1 - 0.02, 1.38, t - 0.04 * pick(i, j), 0.84 + 0.34 * pick(i, j, seed)); B(u, 10.6, L, 0.8, t - 1.1, 1.08); for (const e of sides) B(u + e * (L / 2 - 0.35), 8.6, 0.7, 3.4, t - 1.1, 0.94); k.box(at(p, a, u, 10.6), L + 0.1, 0.94, t - 1.1, 0.14, wetStone(deep(t - 1.1), 1.3), a); k.box(at(p, a, u, 7.2), L + 0.06, 0.3, t, 0.12, wetStone(deep(t), 1.3), a); for (const e of [0, 1]) { const q = at(p, a, u + s * (e - 0.3) * L * 0.5, 7.75); k.lathe(q, sea - 1, [[0.16, 0], [0.15, t - sea + 1.9], [0.19, t - sea + 1.95], [0.17, t - sea + 2.15], [0, t - sea + 2.2]], SHADE, { n: 9 }); k.lathe(q, t + 0.5, [[0.175, 0], [0.2, 0.01], [0.2, 0.13], [0.175, 0.14]], STEEL, { n: 9 }); } }
    cluster(k, at(p, a, s * (w / 2 - 0.9), 1.6), a, y0, [[0, 0, 0.5, 0.09], [0.24, 0.1, 0.3, 0.08], [-0.16, 0.22, 0.2, 0.075]]); const f = at(p, a, s * (w / 2 - 0.9), 1.6); k.flame(f, y0 + 0.66, 0.12, 0.9, true); cluster(k, at(p, a, s * (w / 2 - 0.7), 6.6), a, t, [[0, 0, 0.4, 0.09], [-0.2, 0.12, 0.24, 0.08]]);
  }
  // a mooring ring, a chain of it hanging into the ink, a plank somebody left
  k.tube(Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * Math.PI * 2; return V(w * 0.36 + Math.cos(t) * 0.24, y0 - 0.5 + Math.sin(t) * 0.24, 3.06); }), 0.04, IRON, { n: 6, closed: true }); k.bar3(V(-w * 0.34, y0 + 0.05, 2.2), V(-w * 0.31, y0 - 1.42, 5), 0.42, 0.07, OAK);
}
