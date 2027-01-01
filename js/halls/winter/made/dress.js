// What stands round a hall beyond its rail: arcades in every stage of ruin, buttresses, walls of ice. And what lies about on the floor.
import { bays, block, rubble } from '../../ivory/made/dress.js';
import { flyer } from '../../ivory/made/vista.js';
import { toEdge } from '../../ivory/made/ground.js';
import { C } from '../../ivory/stone.js';
import { WORKS } from './made.js';
import { add, angle, at, c, len, lerp, pick, polar } from './bench.js';
import { capital, chandelier, chain, FROST, GOLD, ICE, IRON, P3, PALE, SNOW, STONE, WALL } from './parts.js';
import { landOf, mouthsOf } from './ground.js';
import { figure } from './relics.js';

const { min, max, round, floor, abs, cos, sin, PI, hypot } = Math, TAU = 2 * PI, S = [-1, 1], near = (p, q) => len(p, q) < 0.6;
// bays that stand side by side, as rows of piers from left to right
function rows(k) { const all = bays(k).filter((b) => !b.low), out = []; for (const b of all) { const last = out.at(-1); if (last && near(last.at(-1).B, b.A)) last.push(b); else out.push([b]); } if (out.length > 1 && near(out.at(-1).at(-1).B, out[0][0].A)) out[0].unshift(...out.pop()); return out; }
// a pier that has lost its head
function stump(k, q, a, w, h) { WORKS.pier(k, q, a, h * 1.35, w); void h; }
function broken(k, q, a, w, h) { const t = pick(q[0], q[1]); k.box(q, w, w, -9, 9 + 0.5, C.ash, a); k.box(q, w * 0.9, w * 0.9, 0.5, 0.4, C.chalk, a); for (let i = 0; i < 4; i++) { const e = a + PI / 4 + (i * PI) / 2, r = at(q, e, w * 0.36), l = h * (0.6 + 0.4 * pick(i, q[0])); k.lathe(r, 0.8, [[w * 0.2, 0], [w * 0.17, 0.3], [w * 0.17, l]], WALL, { n: 9 }); k.lump(P3(k, r, 0.8 + l), [w * 0.18, 0.3, w * 0.18], i + t, c('wall', 'worn'), { detail: 4, base: -1, flat: 0.6 }); } k.box(q, w * 0.5, w * 0.5, 0.8, h * 0.85, C.stone, a); k.cap(q, w * 0.95, w * 0.95, h * 0.72 + 0.8, a, 0.5); k.mound(q, a, w * 2.1, w * 1.9, 0.7); }
export const iceWall = (k, A, B, h, n, seed = A[0]) => { const L = len(A, B), m = max(2, round(L / 1.5)); for (let i = 0; i < m; i++) { const q = lerp(A, B, (i + 0.5) / m), s = pick(i, seed), e = [q[0] + n[0] * (0.6 + 1.2 * s), q[1] + n[1] * (0.6 + 1.2 * s)]; k.spar(P3(k, e, -3), [0.16 * (s - 0.5), 1, 0.16 * (pick(seed, i) - 0.5)], 0.9 + 0.7 * s, 3 + h * (0.45 + 0.6 * pick(i, seed, 2)), i % 3 ? ICE : c('ice', 'abyss', 1.7), i + seed, 0.25); k.spar(P3(k, [q[0] + n[0] * 0.5, q[1] + n[1] * 0.5], -0.5), [0.2 * (s - 0.5), 1, 0], 0.5, 0.6 + 2.4 * s, FROST, i + 3, 0.3); } };
export function enclose(k) {
  const p = k.part, land = landOf(k), big = p.main || p.boss, { shelf, cave } = k.c.land; k.layer = 'structure'; if (land.bare) return; const H = land.high ?? (big ? 17 : 12.5), w = big ? 2.3 : 1.9;
  for (const [ri, run] of rows(k).entries()) {
    const pts = [run[0].A, ...run.map((b) => b.B)], n = pts.length, s = pick(pts[0][0], pts.at(-1)[1], 7), L = run.reduce((t, b) => t + len(b.A, b.B), 0), yaw = (b) => Math.atan2(-b.n[1], -b.n[0]) - PI / 2, mid = (b) => lerp(b.A, b.B, 0.5);
    if (shelf) { for (const b of run) if (pick(b.A[0], b.B[1], 3) < 0.5) iceWall(k, b.A, b.B, 3 + 6 * pick(b.A[1], 2) * (big ? 0.5 : 1), b.n); continue; }
    if (L < 5) continue;
    const kind = land.around ?? (cave ? (s < 0.4 ? 'ice' : s < 0.8 ? 'windows' : 'ruin') : big ? (s < 0.6 ? 'windows' : 'ruin') : s < 0.3 ? 'windows' : s < 0.68 ? 'ruin' : s < 0.84 ? 'stumps' : 'ice');
    if (kind === 'ice') { for (const b of run) iceWall(k, b.A, b.B, cave ? 13 : 8, b.n); for (const q of pts) if (pick(q[0], q[1], 4) < 0.5) WORKS.pier(k, q, angle(pts[0], pts.at(-1)), H * 0.7, w); continue; }
    if (kind === 'stumps') { for (const q of pts) { const a = angle(run[0].A, run[0].B); pick(q[0], q[1], 9) < 0.35 ? stump(k, q, a, w, 4) : broken(k, q, a, w, 2 + 4.5 * pick(q[1], q[0])); } continue; }
    // an arcade, whole at one end and fallen at the other. It may carry a second one
    const whole = kind === 'windows', gone = whole ? -1 : floor(s * 97) % max(1, n - 1), parts = []; if (gone < 0 || n < 3) parts.push(pts); else parts.push(pts.slice(0, gone + 1), pts.slice(gone + 1)); for (const [i, P] of parts.entries()) { const h = H * (whole ? 1 : i ? 0.82 : 1), a = angle(run[0].A, run[0].B); if (P.length < 2) { if (P.length) broken(k, P[0], a, w, h * 0.42); continue; } WORKS.arcade(k, P, h, { w, glass: whole, spires: big || i === 0 }); if (big && land.storey) { const y = h + 0.42 * w * 1.3 + 0.75 + 0.05 * w; WORKS.arcade(k, P, land.storey, { w: w * 0.8, y, glass: true, spires: true }); } }
    for (const [i, b] of run.entries()) {
      const a = angle(b.A, b.B), y0 = yaw(b), m = mid(b), t = pick(m[0], m[1], 2), LL = len(b.A, b.B), lost = i === gone;
      k.box([m[0], m[1]], LL, 1, -1.2, 1.2, C.ash, a); // the sill it stands on
      if (!lost && !whole && t < 0.5) { const drop = H * (0.3 + 0.16 * t), top = H * 0.93; chain(k, P3(k, m, top - drop + 1.5), P3(k, m, top), 0.34, IRON); chandelier(k, m, top - drop, big ? 1.15 : 0.95, 8); } else if (!lost && t > 0.72 && LL > 4.5) figure(k, t > 0.86 ? 'angel' : 'singer', at(m, y0, 0, whole ? 1.0 : 0), y0, 3.4 + (big ? 0.9 : 0), 0);
      // flying buttresses on the outer side, if nothing is there
      if (i && (big || t < 0.55) && !lost) { const q = b.A, o = [q[0] + b.n[0] * 6.4, q[1] + b.n[1] * 6.4]; if (free(k, o, 2.4) && free(k, lerp(q, o, 0.5), 2)) { k.box(o, 1.5, 2.2, -14, 14 + H * 0.5, C.stone, y0); k.box(o, 1.7, 2.4, H * 0.5, 0.25, C.chalk, y0); WORKS.finial(k, o, y0, H * 0.5 + 0.2, 5, 1.2); flyer(k, o, [q[0] + b.n[0] * w * 0.3, q[1] + b.n[1] * w * 0.3], H * 0.16, H * 0.56, 0.9); k.ledge([P3(k, o, H * 0.16 + 3.7), P3(k, q, H * 0.56 + 2.1)], 1.2, 0.24); k.hang(P3(k, o, H * 0.16 + 2.9), P3(k, q, H * 0.56 + 1.0), 1.6, { gap: 0.5 }); } } }
  }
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
