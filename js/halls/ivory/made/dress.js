// What stands round a hall beyond its balustrade, and what the years have left lying in it.
import { C } from '../stone.js';
import { chief, LAND, landOf } from './plan.js';
import { arcs, c, chain, crest, quad } from './parts.js';
import { stepAt, toEdge, value } from './ground.js';
import { WORKS } from './made.js';
import { arms, curtain, drumTower, torch } from './castle.js';
import { blade, egg, MAN } from './knights.js';
import { stamp } from './stamp.js';
import { add, angle, at, len, lerp, pick, polar } from './bench.js';

const { min, max, round, ceil, floor, abs, cos, sin, PI, hypot } = Math, TAU = 2 * PI, S = [-1, 1];
const STONE = c('carved'), PALE = c('carved', 'pale'), WALL = c('wall'), IRON = c('metal', 'iron');

// the open sides of a room, joined into runs and broken again at its corners
function runs(k) {
  const E = k.c.lay.edges.filter((e) => e.source.item?.id === k.part.id).map((e) => ({ a: [e.a.x, e.a.y], b: [e.b.x, e.b.y], n: [-e.n.x, -e.n.y] })), out = [], next = new Map(E.map((e) => [e.a.map((v) => v.toFixed(2)).join(), e])), used = new Set(), prev = new Set(E.map((e) => e.b.map((v) => v.toFixed(2)).join()));
  const walk = (e) => { const r = [e]; used.add(e); for (;;) { const f = next.get(r.at(-1).b.map((v) => v.toFixed(2)).join()); if (!f || used.has(f)) break; used.add(f); r.push(f); } return r; };
  for (const e of E) if (!used.has(e) && !prev.has(e.a.map((v) => v.toFixed(2)).join())) out.push(walk(e)); for (const e of E) if (!used.has(e)) out.push(walk(e));
  const parts = []; for (const r of out) { let q = [r[0]]; for (let i = 1; i < r.length; i++) { const u = r[i - 1].n, v = r[i].n; if (u[0] * v[0] + u[1] * v[1] < 0.86) { parts.push(q); q = []; } q.push(r[i]); } parts.push(q); } return parts;
}
// piers with arches between them on the far side of the balustrade: [x, z, out] for each pier
export function bays(k) {
  const p = k.part, { lay } = k.c, land = landOf(k), eye = p.focus?.yaw ?? 0, cam = [sin(eye), cos(eye)], kind = land.round ?? (chief(p) ? 'cloister' : 'cloister'), list = [], wide = land.bay ?? (chief(p) ? 8.8 : 7), off = 1.15; if (land.bare) return list; void kind;
  for (const r of runs(k)) {
    const L = r.reduce((s, e) => s + len(e.a, e.b), 0); if (L < 4.2) continue; const n = max(1, round(L / wide)), on = (d) => { for (const e of r) { const l = len(e.a, e.b); if (d <= l + 1e-6 || e === r.at(-1)) { const q = lerp(e.a, e.b, min(1, d / l)); return { p: [q[0] + e.n[0] * off, q[1] + e.n[1] * off], n: e.n }; } d -= l; } };
    const P = Array.from({ length: n + 1 }, (_, i) => on((L * i) / n)); for (let i = 0; i < n; i++) { const A = P[i], B = P[i + 1], m = lerp(A.p, B.p, 0.5), N = on((L * (i + 0.5)) / n).n, near = N[0] * cam[0] + N[1] * cam[1]; if (near > 0.3) { list.push({ A: A.p, B: B.p, n: N, low: true }); continue; }
      let free = true; for (const q of [A.p, m, B.p]) for (const d of [0.4, 2, 4]) if (lay.shapeOf(q[0] + N[0] * d, q[1] + N[1] * d)) free = false; for (const [x, z, R] of k.heavy) if (hypot(x - m[0], z - m[1]) < R + 2.6 || hypot(x - A.p[0], z - A.p[1]) < R + 1.6 || hypot(x - B.p[0], z - B.p[1]) < R + 1.6) free = false; if (free) list.push({ A: A.p, B: B.p, n: N }); }
  }
  return list;
}
const near = (p, q) => len(p, q) < 0.6;
export function enclose(k) {
  const p = k.part, land = LAND[k.folder]?.[p.id] ?? {}, big = chief(p), all = bays(k), W = big ? 2.5 : 2, spring = land.spring ?? (big ? 12 : 8.4), rise = land.rise ?? (big ? 7 : 5.2), hall = land.walls, done = [], ribbed = []; k.layer = 'structure'; const H = spring + rise + W * 0.62;
  for (const [i, b] of all.entries()) {
    const a = angle(b.A, b.B), L = len(b.A, b.B), yaw = Math.atan2(-b.n[1], -b.n[0]) - PI / 2; // turned to look into the room
    if (b.low) { if (big && pick(b.A[0], b.A[1]) < 0.5 && !done.some((q) => near(q, b.A))) { done.push(b.A); corbel(k, b.A, a, W * 0.9, b.n); k.box(b.A, W * 0.72, W * 0.72, -0.4, 1.4 + 0.5 * pick(b.A[0], 3), C.stone, a); k.box(b.A, W * 0.86, W * 0.86, 0.95, 0.2, C.ash, a); if (pick(b.A[1], 7) < 0.4) WORKS.bowl(k, b.A, 2.35, 0.62); } continue; }
    if (keeps(k, b, i, big)) { bastion(k, b, a, yaw, spring, rise, W, done); continue; }
    for (const q of [b.A, b.B]) if (!done.some((r) => near(r, q))) { done.push(q); if (turret(k, q, b.n, H, W, all)) continue; corbel(k, q, a, W, b.n); WORKS.post(k, q, a, spring, W); if (pick(q[0], q[1]) < 0.62) WORKS.banner(k, at(q, yaw, 0, W * 0.5), yaw, spring - 0.5 - pick(q[1], 3), (big ? 6 : 4.4) + 2 * pick(q[0], 5), W * 0.78); else if (big) sconce(k, at(q, yaw, 0, W * 0.5), yaw, 3.3); if (!hall && pick(q[1], q[0]) < 0.7) k.box(q, W * 0.84, W * 0.84, spring - 0.05, H - spring + 0.4, C.stone, a), WORKS.spike(k, q, H + 0.3, big ? 7 : 5.2, W * 0.62, a); }
    WORKS.arc(k, b.A, b.B, spring, rise, W * 0.36, W * 0.72); crest(k, b.A, b.B, { y: spring, rise, w: W * 0.36, d: W * 0.62, top: H, whole: hall }); const m = lerp(b.A, b.B, 0.5), s = pick(m[0], m[1], 2);
    if (hall) window_(k, b, a, spring, rise, W, H); else if (s < 0.5) WORKS.tracery(k, b.A, b.B, spring, rise, 0.34, -0.1);
    if (land.ribs) for (const q of [b.A, b.B]) if (!ribbed.some((r) => near(r, q))) { ribbed.push(q); rib(k, q, yaw, spring, H, W, land.storey ? 8 : 0); }
    if (land.storey) storey(k, b, a, yaw, H, W, land.storey);
    if (land.statues && i % land.statues === 0) statue(k, at(m, yaw, 0, -0.3), yaw);
    if (s > 0.38 || hall) { const q = at(m, yaw, 0, 1.5), y = spring + rise * 0.72, d = (big ? 7.4 : 5) + 1.8 * s; bracket(k, m, yaw, y, 1.5); if (s > 0.8 && !hall) scale(k, q, y - 0.1, d, yaw); else WORKS.lamp(k, q, y - 0.1, d, big ? 0.92 : 0.8); }
    if (L > 3 && i % 2 === 0) k.box(lerp(b.A, b.B, 0.5), L - W * 0.7, 0.5, -0.9, 0.5, C.ash, a);
  }
}
// what is left of a vault: a rib that springs from a pier, bows over the hall and breaks off
function rib(k, q, yaw, spring, H, W, more) { const from = spring + 1 + more, up = H - spring + 4, out = 5.5 + 4 * pick(q[0], q[1], 6), P = Array.from({ length: 8 }, (_, i) => { const t = (i / 7) * (0.62 + 0.3 * pick(q[1], q[0], 6)); return k.up(q, yaw, 0, from + up * sin(t * 1.35), W * 0.45 + out * (1 - cos(t * 1.45)) * 1.25); }); k.beam(P, 0.85, 1.05, STONE); k.beam(P.map((v) => [v[0], v[1] - 0.45, v[2]]), 0.4, 0.4, PALE); k.lump(P.at(-1), [0.6, 0.55, 0.6], q[0], c('wall', 'worn'), { detail: 2, base: -2 }); for (const s of S) { const e = P.slice(0, 5).map((v, i) => add(v, [cos(yaw) * s * i * 0.55, 0.1 * i, sin(yaw) * s * i * 0.55])); k.beam(e, 0.5, 0.6, STONE); } }
// a gallery over the arches, with a row of tall windows in its wall
export function storey(k, b, a, yaw, y, W, h) { const L = len(b.A, b.B), m = lerp(b.A, b.B, 0.5), n = 2, d = W * 0.62; k.box(m, L + 0.2, d + 1, y - 0.2, 0.5, C.ash, a); WORKS.rail(k, at(b.A, yaw, 0, d * 0.75), at(b.B, yaw, 0, d * 0.75), y + 0.3, 1.1); k.box(m, L + 0.1, d, y + 0.3, h, C.stone, a); k.box(m, L + 0.3, d + 0.5, y + h + 0.3, 0.45, C.ash, a); for (let i = 0; i < n; i++) { const q = at(m, a, ((i + 0.5) / n - 0.5) * L), half = (L / n) * 0.3, rise = half * 1.7, pt = arcs(half, rise, y + h - 0.6 - rise, 0), up = Array.from({ length: 6 }, (_, j) => pt(1, j / 5, 0)), O = [[half, y + 1.3], ...up, ...up.slice(0, 5).reverse().map(([u, v]) => [-u, v]), [-half, y + 1.3]]; for (const z of S) { const g = z > 0 ? a : a + PI, r = at(q, a, 0, z * d * 0.5); k.polygon(O.map(([u, v]) => { const w = k.up(r, g, u, v, 0.03); return Object.assign(w, {}); }), ['pane', [0.8, 0.8, 0.8]]); k.trace(r, g, [...O, O[0]], 0.26, 0.34, PALE, 0.08); k.trace(r, g, [[0, y + 1.3], [0, y + h - 0.7]], 0.14, 0.24, PALE, 0.05); } } for (const q of [b.A, b.B]) { k.box(q, W * 0.8, W * 0.9, y, h + 1, C.stone, a); WORKS.spike(k, q, y + h + 1, 6, W * 0.6, a); } }
// a stone knight, twice a man's height, in the opening between two piers
const statue = (k, q, yaw) => { corbel(k, q, yaw, 2, [sin(yaw), -cos(yaw)]); WORKS.base(k, q, yaw, 2, 2, 1.7, -0.1, C.stone); stamp(k, 'knight stood', MAN.stood, [q[0], k.y + 1.6, q[1]], yaw, 3.1, { tint: () => 0.8 }); };
// Some of the ways round a hall are walled up against the enemy: a curtain wall with slits, a torch and somebody's arms
const keeps = (k, b, i, big) => { const land = LAND[k.folder]?.[k.part.id] ?? {}; return !land.walls && !land.storey && pick(b.A[0], b.B[1], 17) < (land.castle ?? (big ? 0.2 : 0.46)); };
function bastion(k, b, a, yaw, spring, rise, W, done) { const h = spring + rise * 0.3, m = lerp(b.A, b.B, 0.5), s = pick(m[0], m[1], 8); curtain(k, b.A, b.B, -4.5, h, { d: W * 0.8 }); const f = at(m, yaw, 0, W * 0.42); if (s < 0.4) { arms(k, f, yaw, h * 0.66, 1.25); for (const u of S) torch(k, at(f, yaw, u * 1.9), yaw, 3.1); } else if (s < 0.75) { WORKS.banner(k, at(f, yaw, 0, 0.12), yaw, h - 1.6, h * 0.55, 2.3); torch(k, at(f, yaw, 2.2), yaw, 3.1); } else { torch(k, f, yaw, 3.2); arms(k, at(f, yaw, 2), yaw, h * 0.6, 0.9); arms(k, at(f, yaw, -2), yaw, h * 0.6, 0.9); } for (const q of [b.A, b.B]) if (!done.some((r) => near(r, q)) && turret(k, q, b.n, h + 3.4, W, null)) done.push(q); }
// a round tower in place of a pier, at the end of a row or where it turns
function turret(k, q, n, H, W, all) { const { lay } = k.c, r = W * 0.98; if (all) { const mine = all.filter((b) => !b.low && (near(b.A, q) || near(b.B, q))); if (mine.length > 1 && mine[0].n[0] * mine[1].n[0] + mine[0].n[1] * mine[1].n[1] > 0.9) return false; } if (pick(q[0], q[1], 13) < (all ? 0.3 : 0.45)) return false; const o = [q[0] + n[0] * r * 0.55, q[1] + n[1] * r * 0.55]; for (let i = 0; i < 12; i++) { const e = polar(o, r * 1.25, i * 30), on = lay.shapeOf(...e); if (on && (on !== k.part || toEdge(k.part.outline, ...e) > 0.7)) return false; } for (const [x, z, R] of k.heavy) if (hypot(x - o[0], z - o[1]) < R + r + 0.8) return false; const s = pick(q[1], q[0], 14); drumTower(k, o, r, -9, H + 1.5 + 4 * s, { roof: s > 0.45 ? 5 + 4 * s : 0, flag: s > 0.3, a: s * 6 }); return true; }
// a pier outside the floor stands on a stone that grows out of the wall
export const corbel = (k, q, a, w, n) => { for (const [e, y, h] of [[1.16, -0.5, 0.5], [1.02, -0.95, 0.45], [0.82, -1.5, 0.55]]) k.box([q[0] - n[0] * 0.05, q[1] - n[1] * 0.05], w * e, w * e, y, h, C.ash, a); k.slab(sq([q[0] - n[0] * w * 0.5, q[1] - n[1] * w * 0.5], w * 0.3, a), -5.2, 3.7, C.stone, sq(q, w * 0.86, a)); };
const sq = (p, w, a) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => at(p, a, (u * w) / 2, (v * w) / 2));
// an iron arm that reaches out of the wall, with a scroll under it
const bracket = (k, p, a, y, l) => { k.tube([k.up(p, a, 0, y, 0), k.up(p, a, 0, y + 0.03, l * 0.6), k.up(p, a, 0, y - 0.02, l + 0.05)], 0.055, IRON, { n: 6 }); k.tube(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return k.up(p, a, 0, y - 1 + 0.95 * t ** 0.7, 0.1 + l * 0.75 * t * t); }), 0.036, IRON, { n: 5 }); };
const sconce = (k, p, a, y) => { bracket(k, p, a, y, 0.75); WORKS.bowl(k, at(p, a, 0, 0.8), y + 0.25, 0.42); };
// a pair of scales that weigh nothing any more
export function scale(k, p, top, drop, a, r = 0.62) { const y = k.y + top - drop, B = [p[0], y + 2.6, p[1]], tilt = 0.14 * (pick(p[0], p[1]) - 0.5), br = c('metal', 'bronze'), w = 1.35; chain(k, [B[0], B[1] + 0.2, B[2]], [p[0], k.y + top, p[1]], 0.36); k.lump(B, [0.13, 0.17, 0.13], 3, c('metal', 'brass'), { detail: 2, base: -2 }); const e = (s) => [p[0] + cos(a) * s * w, B[1] - 0.05 + s * tilt, p[1] + sin(a) * s * w]; k.tube([e(-1), add(e(-0.5), [0, 0.1, 0]), B, add(e(0.5), [0, 0.1, 0]), e(1)], (t) => 0.03 + 0.05 * (1 - abs(t * 2 - 1)), br, { n: 7 }); for (const s of S) { const q = e(s), f = q[1] - 1.7; for (let i = 0; i < 3; i++) { const t = a + (i * TAU) / 3; k.tube([q, [q[0] + cos(t) * r * 0.95, f, q[2] + sin(t) * r * 0.95]], 0.012, br, { n: 4 }); } k.lathe([q[0], q[2]], f - k.y - 0.22, [[0.02, 0], [0.3 * r, 0.02], [0.75 * r, 0.1], [r, 0.22], [1.04 * r, 0.24], [0.96 * r, 0.22], [0.7 * r, 0.13], [0, 0.07]], br, { n: 16 }); } }
// a wall between two piers, open in the middle in a tall window of leaded glass
function window_(k, b, a, spring, rise, W, H) { const m = lerp(b.A, b.B, 0.5), L = len(b.A, b.B) / 2 - W * 0.3, sill = 2.5, q = at(m, a, 0, 0); k.box(m, L * 2, W * 0.5, -0.4, sill + 0.4, C.stone, a); k.box(m, L * 2, W * 0.66, sill, 0.22, C.ash, a); WORKS.tracery(k, b.A, b.B, spring, rise, 0.36, 2.5); k.box(m, 0.3, 0.42, sill + 0.2, spring - sill + rise * 0.06, C.ash, a); const pt = arcs(L, rise, spring, 0), P = [[-L, sill], [L, sill], ...Array.from({ length: 7 }, (_, i) => pt(1, i / 6, 0)), ...Array.from({ length: 6 }, (_, i) => pt(-1, 1 - (i + 1) / 6, 0))]; k.sheet([0, 1].map((s) => (s ? P.slice(1, 9) : [P[0], ...P.slice(9).reverse(), P[8]]).slice(0, 8).map(([u, h]) => k.up(q, a, u, h, 0)).reverse()), ['pane', [1, 1, 1]], { both: true, uv: (i, j, v) => [v[0] * cos(a) + v[2] * sin(a), v[1] - k.y] }); void H; }

/* ---------- what lies about ---------- */
export const block = (k, p, y, s, a, tilt, roll, coat = C.stone) => { const w = k.warp({ o: [p[0], k.y + y, p[1]], a: 0, turn: a, pitch: tilt, roll }); const o = Object.create(w); o.y = 0; o.sunk = true; o.box(p, s[0], s[2], -0.05, s[1], coat, 0); };
export function rubble(k, p, r, seed, { most = 9, coat = 'wall' } = {}) { for (let i = 0; i < most; i++) { const t = pick(seed, i) * TAU, d = r * Math.sqrt(pick(i, seed)) * 1.0, q = [p[0] + cos(t) * d, p[1] + sin(t) * d], s = (0.16 + 0.34 * pick(i, seed, 2)) * (1.2 - 0.6 * (d / r)) * min(1.3, r); if (k.c.lay.shapeOf(...q) !== k.part) continue; const y = k.c.sink(...q); if (pick(i, seed, 4) < 0.45) block(k, q, y, [s * 1.9, s * 1.1, s * 1.35], pick(i, 9) * 6, 0.3 * (pick(i, 3) - 0.5), 0.3 * (pick(i, 4) - 0.5)); else k.lump([q[0], k.y + y, q[1]], [s, s * 0.75, s * 0.85], seed + i, c(coat, pick(i, 7) < 0.5 ? 'wall' : 'worn'), { detail: 2, a: t, base: -0.3 }); } k.lump([p[0], k.y + k.c.sink(...p) - 0.06, p[1]], [r * 0.85, 0.2, r * 0.7], seed, c('wall', 'worn', 0.8), { detail: 3, base: -0.1, flat: 0.7 }); }
const drum = (k, p, a, r, l) => { const y = k.y + k.c.sink(...p) + r * 0.92, A = at(p, a, -l / 2), B = at(p, a, l / 2); k.spindle([A[0], y, A[1]], [B[0], y + 0.05, B[1]], [[0, 0], [r * 0.9, 0], [r, 0.03], [r, 0.97], [r * 0.9, 1], [0, 1]], STONE, { n: 14, flute: 0.09, lobes: 14 }); };
const drift = (k, p, r, a, seed) => k.sheet(Array.from({ length: 7 }, (_, i) => Array.from({ length: 18 }, (_, j) => { const t = (j / 18) * TAU, s = i / 6, e = r * s * (1 + 0.18 * sin(t * 2 + seed) + 0.1 * sin(t * 5 + seed * 3)), q = at(p, a, cos(t) * e * 1.7, sin(t) * e); return [q[0], k.y + 0.02 + (0.2 * r * (1 - s) ** 1.6 * (1 + 0.3 * sin(t * 3 + seed))), q[1]]; })), c('snow'), { around: true, flip: true });
const rags = (k, p, a, w, l, seed) => k.sheet(Array.from({ length: 10 }, (_, i) => Array.from({ length: 9 }, (_, j) => { const u = j / 8, v = i / 9, q = at(p, a, (u - 0.5) * w + 0.12 * sin(v * 6 + seed), (v - 0.5) * l), h = 0.03 + 0.09 * abs(sin(u * 5 + v * 7 + seed) * sin(v * 4 + seed)); return Object.assign([q[0], k.y + k.c.sink(...q) + h, q[1]], { uv: [u, v * l] }); })), ['banner', [0.5, w / 10, l / 20]], { uv: (i, j, q) => q.uv });
const helmet = (k, p, a) => egg(k, [p[0], k.y + k.c.sink(...p) + 0.12, p[1]], [0.15, 0.19, 0.16], [cos(a), 0.35, sin(a)], 0, 0.72, c('plate'), { n: 12, m: 6 });
const candles = (k, p, seed) => { for (let i = 0; i < 6; i++) { const q = polar(p, 0.1 + 0.32 * pick(i, seed), i * 71), h = 0.12 + 0.34 * pick(seed, i, 2); k.drum(q, 0.045 + 0.03 * pick(i, 1), 0, h, C.bone, 8); if (pick(i, seed, 4) < 0.6) { k.c.fires.push([q[0], k.y + h + 0.05, q[1], 0.12, 3]); k.c.flames?.push([q[0], k.y + h, q[1], 0.16]); } } };
export function litter(k) {
  const p = k.part, { lay } = k.c, P = p.outline, land = LAND[k.folder] ?? {}, much = (land[p.id]?.debris ?? land.debris ?? 1) * (chief(p) ? 1 : 0.9), cur = (lay.items.get(p.id).clear ?? 0) / 2, x0 = min(...P.map((q) => q[0])), x1 = max(...P.map((q) => q[0])), z0 = min(...P.map((q) => q[1])), z1 = max(...P.map((q) => q[1])), n = round(((x1 - x0) * (z1 - z0) * much) / 46), taken = []; k.layer = 'debris';
  const mouths = lay.B.filter((b) => lay.P[b.a] === p || lay.P[b.b] === p).map((b) => ({ p: lay.P[b.a] === p ? at(b.A, angle(b.A, b.C), b.s0) : at(b.A, angle(b.A, b.C), b.s1), w: b.w }));
  for (let i = 0, got = 0; i < n * 7 && got < n; i++) {
    const q = [x0 + (x1 - x0) * pick(i, p.x, 1), z0 + (z1 - z0) * pick(i, p.z, 2)]; if (lay.shapeOf(...q) !== p) continue; const e = toEdge(P, ...q); if (e > (chief(p) ? 3.2 : 4) || e < 0.8) continue; const r = 0.7 + 0.8 * pick(i, 3), R = min(r, e * 0.95);
    if (cur && hypot(q[0] - p.x, q[1] - p.z) < cur + 0.4) continue; if (mouths.some((m) => len(m.p, q) < m.w + 3.2) || k.heavy.some(([a, b, h]) => hypot(a - q[0], b - q[1]) < h + R * 0.7) || taken.some(([t, h]) => len(t, q) < h + R + 0.3) || k.carpets?.some(([a, b, w]) => away(q, a, b) < w / 2 + 0.6)) continue; taken.push([q, R]); got++;
    const t = pick(i, p.x, 5), a = pick(i, 8) * TAU; if (t < 0.36 || (t >= 0.46 && t < 0.7)) rubble(k, q, R, i + p.x, { most: 6 + floor(5 * R) }); else if (t < 0.46) { drum(k, q, a, 0.42, 0.9 + pick(i, 2)); rubble(k, at(q, a, 0.9, 0.5), 0.5, i, { most: 4 }); } else if (t < 0.7) drift(k, q, R * 1.1, Math.atan2(q[1] - p.z, q[0] - p.x) + PI / 2, i); else if (t < 0.78) rags(k, q, a, 1.1, 2.1, i); else if (t < 0.86) { helmet(k, q, a); blade(k, [q[0] + 0.5, k.y + 0.05, q[1]], [q[0] + 0.5 + cos(a), k.y + 0.03, q[1] + sin(a)], 0.85); } else if (t < 0.94) candles(k, q, i); else { block(k, q, 0, [1.1, 0.5, 0.8], a, 0.1, 0.06, C.ash); rubble(k, at(q, a, 0.7, 0.6), 0.45, i, { most: 4 }); }
  }
}
const away = (p, a, b) => { const u = b[0] - a[0], v = b[1] - a[1], t = max(0, min(1, ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / (u * u + v * v || 1))); return hypot(p[0] - a[0] - u * t, p[1] - a[1] - v * t); };
void PALE; void WALL; void quad; void ceil; void stepAt; void value;
