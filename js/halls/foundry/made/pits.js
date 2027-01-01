// Changes of height inside a hall: working pits walled with block, and raised landings, each with one short flight of steps and a rail along its
// other sides. They are set where the plan leaves the floor free, outside the ring that is kept for a fight, and their rails can be walked into.
import { C } from '../../ivory/stone.js';
import { inside, rampAt, stepAt, nearRim } from '../../ivory/made/ground.js';
import { rubble } from '../../ivory/made/dress.js';
import { F } from '../works.js';
import { WORKS } from './made.js';
import { BLACK, BRASS, COPPER, IRON, P3, pipe, stud, WORN } from './iron.js';
import { at, c, len, lerp, pick } from './bench.js';

const { abs, max, min, cos, sin, PI, floor, round } = Math, S = [-1, 1];
export const TREAD = 0.42, RISE = 0.2;
// its steps come in over the side v = +hd of its own frame and run towards the middle
export function bay(o, a, hw, hd, n, up, part) {
  const R = max(hw, hd), H = (up ? 1 : -1) * n * RISE;
  return { o, a, hw, hd, n, H, R, D: -H, N: 4, tread: TREAD, run: n * TREAD, wide: 1.75, part, bay: true, sides: [hw, hd, hw, hd].map((r, i) => [cos(a + (i * PI) / 2), sin(a + (i * PI) / 2), r]) };
}
const local = (q, x, z) => { const u = x - q.o[0], v = z - q.o[1]; return [u * cos(q.a) + v * sin(q.a), -u * sin(q.a) + v * cos(q.a)]; };
// how high the floor lies there: as the eye sees it, or as the foot goes up it
export function level(q, x, z, smooth) {
  if (!q.bay) return smooth ? rampAt(q, x, z) : stepAt(q, x, z); if (inside(q, x, z) <= 0) return 0;
  const [u, v] = local(q, x, z), t = (q.hd - v) / q.run; if (abs(u) > q.wide || t >= 1) return q.H; return q.H * (smooth ? max(0, t) : min(q.n, floor(t * q.n) + 1) / q.n);
}
export const close = (q, x, z, r) => (q.bay ? inside(q, x, z) > -r : nearRim(q, x, z, r));
const box4 = (q, u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => at(q.o, q.a, u, v));
// what is floor inside it: all but the steps
export const floors = (q) => { const { hw, hd, wide, run } = q; return [box4(q, -hw, hw, -hd, hd - run), box4(q, -hw, -wide, hd - run, hd), box4(q, wide, hw, hd - run, hd)]; };
// the lines along which it cannot be crossed
function rails(q) { const { o, a, hw, hd, wide, run } = q, P = (u, v) => at(o, a, u, v), w = wide + 0.12; return [[P(-hw, hd), P(-hw, -hd)], [P(-hw, -hd), P(hw, -hd)], [P(hw, -hd), P(hw, hd)], [P(hw, hd), P(w, hd)], [P(-w, hd), P(-hw, hd)], [P(w, hd), P(w, hd - run)], [P(-w, hd - run), P(-w, hd)]]; }
export function shut(k, q) { for (const [u, v] of rails(q)) { const L = len(u, v), d = [(v[0] - u[0]) / L, (v[1] - u[1]) / L], w = 0.17, e = [-d[1] * w, d[0] * w]; k.c.lay.block([[u[0] + e[0], u[1] + e[1]], [v[0] + e[0], v[1] + e[1]], [v[0] - e[0], v[1] - e[1]], [u[0] - e[0], u[1] - e[1]]]); } if (q.kind === 'mould') k.c.lay.block(box4(q, -2.5, 2.5, 0.6 - q.hd, 3.9 - q.hd)); else if (q.kind === 'anvil' || q.kind === 'ingots') k.c.lay.block(box4(q, -1.5, 1.5, 1 - q.hd, 3 - q.hd)); }

// a row of fire-doors in a wall that faces along f
function port(k, p, f, y, w, h) {
  const P = (u, v, z) => { const e = at(p, f, u, z); return [e[0], k.y + y + v, e[1]]; }, arch = [[-0.5, 0], [-0.5, 0.62], [-0.3, 0.9], [0, 1], [0.3, 0.9], [0.5, 0.62], [0.5, 0]].map(([u, v]) => [u * w, v * h]);
  k.sheet(arch.map(([u, v]) => [P(u, 0, 0.03), P(u, v, 0.03)]), ['molten', [1.5, 0.25, 0.35]], { both: true, uv: (i, j, e) => [e[0] + e[2], e[1]] }); k.beam(arch.map(([u, v]) => P(u * 1.14, v * 1.1, 0.1)), 0.26, 0.3, WORN, { plain: true, up: [sin(f), 0, cos(f)] }); for (const u of [-0.25, 0, 0.25]) k.beam([P(u * w, 0, 0.12), P(u * w, h * (0.98 - abs(u) * 0.5), 0.12)], 0.1, 0.1, BLACK, { plain: true }); k.beam([P(-w / 2, h * 0.5, 0.12), P(w / 2, h * 0.5, 0.12)], 0.1, 0.1, IRON, { plain: true });
  k.c.fires.push([...P(0, h * 0.5, 0.9), 0.4, 5]);
}
const MASONRY = c('wall', 'worn', 0.72), COPING = c('carved', 'worn', 0.9), TREADS = c('carved', 'worn', 0.66);
export function build(k, q) {
  const { o, a, hw, hd, H, n, run, wide } = q, was = k.sunk, P = (u, v) => at(o, a, u, v), up = H > 0, lo = min(0, H), hi = max(0, H); k.sunk = true; k.layer = 'structure';
  // walls, with a coping on them
  const E = [[-hw, hd, -hw, -hd], [-hw, -hd, hw, -hd], [hw, -hd, hw, hd], [hw, hd, wide, hd], [-wide, hd, -hw, hd]]; if (up) E.push([wide, hd, wide, hd - run], [-wide, hd - run, -wide, hd]);
  for (const [u0, v0, u1, v1] of E) { const u = P(u0, v0), v = P(u1, v1); k.bar(u, v, 0.34, lo - 0.05, hi - lo - 0.1, MASONRY); k.bar(u, v, 0.62, hi - 0.16, 0.24, COPING); if (up) k.bar(u, v, 0.56, 0, 0.26, COPING); WORKS.rail(k, u, v, hi + 0.06, 1.02); const L = len(u, v), m = round(L / 3); if (up || u0 === wide) continue; for (let i = 1; i < m; i++) { const e = lerp(u, v, i / m); k.box(e, 0.7, 0.7, lo, hi - lo - 0.14, C.stone, a); } }
  // the steps, between two cheeks with a handrail
  for (let i = 0; i < n; i++) { const top = (H * (i + 1)) / n, v = hd - (i + 0.5) * TREAD, y0 = lo - 0.05; k.box(P(0, v), 2 * wide, TREAD, y0, top - y0 - 0.02, TREADS, a); k.beam([P3(k, P(-wide, v + (up ? 1 : -1) * TREAD / 2), top - 0.03), P3(k, P(wide, v + (up ? 1 : -1) * TREAD / 2), top - 0.03)], 0.1, 0.08, COPING, { plain: true }); if (!up) for (const s of S) k.box(P(s * (wide + 0.14), v), 0.3, TREAD, y0, top - y0 + 0.2, COPING, a); }
  for (const s of S) { const u = s * (wide + 0.14), G = (v, y) => P3(k, P(u, v), y); if (!up) { k.beam([G(hd, 1.04), G(hd - run, H + 1.04)], 0.2, 0.12, c('iron', 'lead'), { plain: true }); k.beam([G(hd, 0.6), G(hd - run, H + 0.6)], 0.1, 0.1, IRON, { plain: true }); for (let i = 0; i <= 3; i++) { const t = i / 3; k.beam([G(hd - run * t, H * t), G(hd - run * t, H * t + 1.02)], 0.12, 0.12, BLACK, { plain: true, up: [1, 0, 0] }); } } }
  // posts at the corners and on either side of the steps, some with a lamp on them
  for (const [i, [u, v]] of [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd], [-wide - 0.14, hd], [wide + 0.14, hd]].entries()) { const e = P(u, v); k.box(e, 0.66, 0.66, lo, hi - lo + 1.2, C.stone, a); k.box(e, 0.84, 0.84, hi + 1.2, 0.18, C.ash, a); if (i < 2 && pick(...e) < 0.75) WORKS.lamp(k, e, a, 2.3, hi + 1.38); else k.drum(e, 0.4, hi + 1.38, 0.26, C.ash, 4, 0.05, a + PI / 4); }
  // fire-doors: in the far wall of a pit, in the face of a landing
  const h = abs(H) * 0.62, y = lo + 0.12; if (up) { const g = (hw + wide) / 2; for (const s of S) if (hw - wide > 1.9) port(k, P(s * g, hd + 0.18), a, y, 1.3, h); for (const s of S) for (const t of [-0.45, 0.35]) port(k, P(s * (hw + 0.18), t * hd), a - (s * PI) / 2, y, 1.3, h); } else for (const t of hw > 5 ? [-0.56, 0, 0.56] : [-0.4, 0.4]) port(k, P(t * hw, -hd + 0.2), a, y, 1.5, h);
  // what it is for
  k.y += H; const m = -run / 2, W = hw - 1.3, V = hd - run / 2 - 1.2; let mid = P(0, m);
  if (q.pit) { const [, , w, d] = q.pit; shaft(k, mid, a, w, d, 1.7); }
  else if (q.kind === 'sump') { k.sheet(S.map((u) => S.map((v) => P3(k, P(u * (hw - 0.17), m + v * (hd - run / 2)), 0.14))), c('water', 'water', 0.9), { both: true }); k.c.steams.push([...P3(k, mid, 0.3), W * 0.5, 4, 1]); for (const s of S) pipe(k, [P3(k, P(s * (hw - 0.4), -hd + 0.6), 0), P3(k, P(s * (hw - 0.4), -hd + 0.6), -H - 0.5), P3(k, P(s * (hw - 0.4), 0.4), -H - 0.5), P3(k, P(s * (hw - 0.4), 0.4), 0.5)], 0.17, COPPER, BRASS); }
  else if (q.kind === 'mould') { mid = P(0, 2.25 - hd); WORKS.mould(k, mid, a, 0.44); WORKS.wing(k, mid, a, 0, 4, { glow: 0.9, map: (u, v, z) => { const e = at(mid, a, (u - 0.5) * 4, -v * 3.4 + 0.5); return [e[0], k.y + 0.7 + z, e[1]]; } }); k.c.steams.push([...P3(k, mid, 0.9), 0.7, 3.5, 1]); }
  else if (q.kind === 'ingots') { mid = P(0, 2 - hd); k.box(mid, 3, 2, 0, 0.24, F.black, a); for (const s of S) for (let y = 0; y < 4; y++) for (let i = -1; i <= 1; i++) { const e = at(mid, a, s * 0.75 + (y % 2 ? i * 0.4 : 0), y % 2 ? 0 : i * 0.5); if (y === 3 && pick(i, s, o[0]) < 0.4) continue; k.box(e, y % 2 ? 0.34 : 1.24, y % 2 ? 1.5 : 0.4, 0.25 + y * 0.3, 0.27, y === 3 || (y === 2 && i) ? ['molten', [0.75, 0.05, 1]] : F.steel, a); } k.burn(P3(k, mid, 1.7), 0.5); }
  else if (q.kind === 'anvil') { mid = P(0, 2 - hd); WORKS.anvil(k, mid, a, 0.46); k.burn(P3(k, mid, 1.3), 0.5); k.c.sparks.push([...P3(k, mid, 1), 0.7, 2, 8]); }
  else { k.ring(mid, min(W, V) * 0.9, 0.2, 0.012, 0.004, c('inlaid', 'black', 1.6)); k.ring(mid, min(W, V) * 0.8, 0.08, 0.018, 0.004, c('inlaid', 'brass', 0.9)); WORKS.grille(k, mid, a, W * 0.9, V * 0.9, true); }
  for (const [i, [u, v]] of [[-hw + 1, -hd + 1], [hw - 1, -hd + 1], [hw - 0.9, hd - 0.9]].entries()) if (pick(u + o[0], v + o[1], i) < 0.7) rubble(k, P(u, v), 0.7, i + o[0], { most: 7 });
  k.y -= H; k.sunk = was; void stud;
}
// a shaft: walls of block, metal at the bottom of it, bars over the top that bear a man
export function shaft(k, o, a, w, d, deep) {
  WORKS.pocket(k, o, a, w, d, deep); const P = (u, v) => { const q = at(o, a, u, v); return [q[0], k.y - deep + 0.25, q[1]]; }; k.sheet([-0.5, 0, 0.5].map((u) => [-0.5, 0, 0.5].map((v) => P(u * w, v * d))), ['molten', [1.25, 0.3, 1]], { both: true, uv: (i, j, q) => [q[0], q[2]] }); WORKS.grille(k, o, a, w, d, false, true);
  for (const s of S) k.c.fires.push([...P3(k, w > d ? at(o, a, (s * w) / 4) : at(o, a, 0, (s * d) / 4), -0.5), 0.8, 7]); k.c.steams.push([...P3(k, o, -0.6), min(w, d) * 0.3, 4.5, 1], [...P3(k, o, 0.1), min(w, d) * 0.32, 11, 0]); k.c.sparks.push([...P3(k, o, -1.5), min(w, d) * 0.3, 3, 7]);
}
