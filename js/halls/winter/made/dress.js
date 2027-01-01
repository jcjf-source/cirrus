// What stands round a hall beyond its rail: arcades in every stage of ruin, buttresses, walls of ice. And what lies about on the floor.
import { bays, block, rubble } from '../../ivory/made/dress.js';
import { toEdge } from '../../ivory/made/ground.js';
import { C } from '../../ivory/stone.js';
import { WORKS } from './made.js';
import { add, angle, at, c, len, lerp, pick, polar } from './bench.js';
import { capital, chandelier, chain, FROST, GOLD, ICE, IRON, P3, PALE, SNOW, STONE, WALL } from './parts.js';
import { landOf, mouthsOf } from './ground.js';
import { RINGS } from './own.js';

const { min, max, round, floor, abs, cos, sin, PI, hypot } = Math, TAU = 2 * PI, S = [-1, 1], near = (p, q) => len(p, q) < 0.6;
// bays that stand side by side, as rows of piers from left to right
function rows(k) { const all = bays(k).filter((b) => !b.low), out = []; for (const b of all) { const last = out.at(-1); if (last && near(last.at(-1).B, b.A)) last.push(b); else out.push([b]); } if (out.length > 1 && near(out.at(-1).at(-1).B, out[0][0].A)) out[0].unshift(...out.pop()); return out; }
// every level has its own (own.js), and a room may ask for another
export function enclose(k) {
  const p = k.part, land = landOf(k), big = p.main || p.boss, name = land.ring ?? k.c.land.ring; k.layer = 'structure'; if (land.bare || !name) return;
  for (const run of rows(k)) { if (run.reduce((t, b) => t + len(b.A, b.B), 0) < 3.6) continue; const pts = [run[0].A, ...run.map((b) => b.B)]; if (run.length > 2 && near(pts[0], pts.at(-1))) pts.pop(); RINGS[name](k, pts, run, big); }
}
const free = (k, q, r) => { for (let i = 0; i < 8; i++) { const e = polar(q, r, i * 45); if (k.c.lay.shapeOf(...e)) return false; } return !k.c.lay.shapeOf(...q) && k.c.lay.B.every((b) => { const u = b.C[0] - b.A[0], v = b.C[1] - b.A[1], t = max(0, min(1, ((q[0] - b.A[0]) * u + (q[1] - b.A[1]) * v) / (u * u + v * v))); return hypot(q[0] - b.A[0] - u * t, q[1] - b.A[1] - v * t) > b.w + r; }); };
export { free };

/* ---------- what lies about ---------- */
const planks = (k, p, a, seed) => { for (let i = 0; i < 5; i++) { const q = at(p, a, 1.1 * (pick(i, seed) - 0.5), 1.3 * (pick(seed, i) - 0.5)), e = a + 1.3 * (pick(i, seed, 2) - 0.5), y = k.floor(...q) - k.y + 0.05 + 0.09 * i, l = 0.7 + 1.1 * pick(i, 3, seed), A = at(q, e, -l / 2), B = at(q, e, l / 2); k.beam([P3(k, A, y), P3(k, B, y + 0.22 * pick(seed, i, 4))], 0.24, 0.07, c('wood', i % 2 ? 'oak' : 'hide', 1.1), { plain: true }); } };
export const candelabrum = (k, p, a, h = 2.6) => k.low(p, () => { k.lathe(p, 0, [[0.34, 0], [0.36, 0.06], [0.1, 0.24], [0.06, 0.5], [0.05, h * 0.5], [0.12, h * 0.53], [0.05, h * 0.57], [0.045, h * 0.9], [0.1, h * 0.93], [0.03, h]], IRON, { n: 8 }); for (let i = 0; i < 3; i++) { const t = a + (i * TAU) / 3, e = polar(p, 0.1, 0); void e; k.tube([P3(k, at(p, t, 0.06), 0.3), P3(k, at(p, t, 0.34), 0.24), P3(k, at(p, t, 0.44), 0.02)], 0.04, IRON, { n: 5 }); } for (let i = 0; i < 7; i++) { const t = a + (i / 6) * TAU, d = i === 6 ? 0 : 0.52, q = at(p, t, d), y = h + (i === 6 ? 0.34 : i % 2 ? 0.16 : 0); if (d) k.tube([P3(k, p, h * 0.9), P3(k, at(p, t, d * 0.5), h * 0.86), P3(k, at(p, t, d), y - 0.05)], 0.032, IRON, { n: 5 }); k.lathe(q, y - 0.04, [[0.02, 0], [0.11, 0.04], [0.11, 0.07], [0.05, 0.08], [0.045, 0.36], [0, 0.37]], c('figure', 'marble'), { n: 6 }); k.c.flames?.push([q[0], k.y + y + 0.35, q[1], 0.15]); if (d) k.drip(P3(k, q, y - 0.05), 0.04, 0.3 + 0.3 * pick(i, p[0])); } k.burn(P3(k, p, h + 0.5), 0.75); });
const chest = (k, p, a) => { WORKS.plinth(k, p, 2.7, 1.3, a, 0.5); k.box(p, 2.2, 0.95, 0.5, 0.62, C.stone, a); for (const s of S) for (let i = 0; i < 4; i++) k.trace(at(p, a, (i - 1.5) * 0.52, s * 0.48), a, [[-0.17, 0.56], [-0.17, 0.8], [0, 1.0], [0.17, 0.8], [0.17, 0.56]], 0.05, 0.06, GOLD, 0, true); k.box(p, 2.5, 1.2, 1.12, 0.16, C.chalk, a); k.cap(p, 2.5, 1.2, 1.27, a, 0.2); k.hang(k.up(p, a, -1.2, 1.14, 0.6), k.up(p, a, 1.2, 1.14, 0.6), 0.35, { gap: 0.2, r: 0.045 }); };
export function litter(k) {
  const p = k.part, { lay } = k.c, P = p.outline, land = landOf(k), { shelf } = k.c.land, big = p.main || p.boss, cur = (lay.items.get(p.id).clear ?? 0) / 2, X = P.map((q) => q[0]), Z = P.map((q) => q[1]), x0 = min(...X), x1 = max(...X), z0 = min(...Z), z1 = max(...Z), n = round((((x1 - x0) * (z1 - z0)) / 62) * (land.debris ?? 1)), taken = [], M = mouthsOf(k); k.layer = 'debris';
  for (let i = 0, got = 0; i < n * 8 && got < n; i++) {
    const q = [x0 + (x1 - x0) * pick(i, p.x, 1), z0 + (z1 - z0) * pick(i, p.z, 2)]; if (lay.shapeOf(...q) !== p) continue; const e = toEdge(P, ...q); if (e > (big ? 3.4 : 4.4) || e < 1) continue; const R = min(0.8 + 0.9 * pick(i, 3), e * 0.95); if (cur && hypot(q[0] - p.x, q[1] - p.z) < cur + 0.6) continue;
    if (M.some((m) => len(m.p, q) < m.w + 3) || k.heavy.some(([a, b, h]) => hypot(a - q[0], b - q[1]) < h + R * 0.6) || taken.some(([t, h]) => len(t, q) < h + R + 0.4) || k.flats.some(([t, h]) => len(t, q) < h + R)) continue; taken.push([q, R]); got++;
    let t = pick(i, p.x, 5); const a = pick(i, 8) * TAU, along = Math.atan2(q[1] - p.z, q[0] - p.x) + PI / 2; if (shelf) t = t < 0.6 ? 0.5 : 0.3; k.mound(q, along, R * 3.1, R * 2, 0.26 * R + 0.1);
    if (t < 0.26) { rubble(k, q, R, i + p.x, { most: 7 }); k.cap(q, R, R * 0.8, 0.3, a, 0.16); } else if (t < 0.38) { k.mound(at(q, along, 0.6, 0.2), along, R * 3.6, R * 2.4, 0.5 * R); } else if (t < 0.6) { if (e > 1.4 && !shelf && t < 0.46) planks(k, q, a, i); else for (let g = 0; g < 4; g++) k.spar(P3(k, polar(q, 0.34 * g, g * 130), -0.1), [0.5 * (pick(g, i) - 0.5), 1, 0.5 * (pick(i, g) - 0.5)], 0.24 + 0.12 * pick(g, i), (g ? 0.6 : 1.4) + 0.8 * pick(i, g, 3), g % 2 ? FROST : ICE, g + i, 0.3); } else if (t < 0.74) candelabrum(k, q, a); else if (t < 0.88 && e < 2.6 && !big) chest(k, q, along); else { block(k, q, 0, [1.3, 0.6, 0.9], a, 0.12, 0.07, C.ash); block(k, at(q, a, 1.1, 0.4), 0, [0.8, 0.5, 0.6], a + 1, -0.1, 0.1, C.stone); k.cap(q, 1.2, 0.8, 0.62, a, 0.16); }
  }
}
void add; void abs; void capital; void PALE; void SNOW; void STONE; void TAU;
