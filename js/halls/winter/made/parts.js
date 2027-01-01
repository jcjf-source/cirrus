// Piers, pinnacles, ribs, windows, rails and fires: what the grey basilica draws with blocks, cut as a mason would cut it, gilded, and left out in
// the snow for a few hundred winters.
import { chain } from '../../ivory/made/parts.js';
import { C } from '../../ivory/stone.js';
import { W } from '../stone.js';
import { WORKS } from './made.js';
import { add, angle, at, c, cross, len, lerp, mix3, pick, polar, sub, unit } from './bench.js';

const { sin, cos, PI, max, min, round, ceil, floor, hypot, acos, abs, sqrt } = Math, TAU = 2 * PI, S = [-1, 1];
export const STONE = c('carved'), PALE = c('carved', 'pale'), WORN = c('carved', 'worn'), WALL = c('wall'), DARK = c('slate', 'deep'), IRON = c('iron'), BRONZE = c('metal', 'bronze'), BRASS = c('metal', 'brass'), GOLD = c('metal', 'gold'), SNOW = c('snow'), ICE = c('ice'), FROST = c('ice', 'frost'), WHITE = c('figure', 'marble');
export const quiet = (k) => k.layer === 'surrounds';
export const P3 = (k, p, y) => [p[0], k.y + y, p[1]];
export const loop = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * TAU, i));
export const quad = (k, Q, coat, tone = 1) => { const N = unit(cross(sub(Q[1], Q[0]), sub(Q[2], Q[0]))), g = k.grain(coat[0], N) ?? (abs(N[1]) > 0.7 ? (p) => [p[0], p[2]] : (p) => [p[0] * -N[2] + p[2] * N[0], p[1]]), L = k.lot(coat[0]), id = Q.map((p) => L.v(p, N, coat[1], tone, ...g(p))); for (let i = 2; i < id.length; i++) L.t(id[0], id[i - 1], id[i]); };
const onFloor = (k, p, a, w, d) => !k.c.lay?.shapeOf || [[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([u, v]) => k.c.lay.shapeOf(...at(p, a, u * w * 0.5, v * d * 0.5)));
// a leaf that stands up from the bell of a capital and curls over
export const leaf = (k, o, out, w, h, coat) => { const side = [-out[2], 0, out[0]]; k.sheet([[0, 0, 0.8], [0.5, 0.08, 1], [1, 0.4, 0.6], [0.84, 0.56, 0.2]].map(([u, v, s]) => [-0.5, 0, 0.5].map((e) => [0, 1, 2].map((i) => o[i] + side[i] * e * w * s + out[i] * (v * h * 0.8 - abs(e) * 0.1 * h) + (i === 1 ? u * h : 0)))), coat, { along: true, flip: true }); };

/* ---------- plinths and piers ---------- */
// what carries a thing that stands out over the edge: three courses, then a stone cut back towards the wall
const corbel = (k, p, a, w, d) => { const o = [k.part.x ?? p[0], k.part.z ?? p[1]], l = hypot(o[0] - p[0], o[1] - p[1]) || 1, t = k.part.outline ? min(0.5, 1.6 / l) : 0, q = lerp(p, o, t), sq = (r, e) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => at(r, a, (u * w * e) / 2, (v * d * e) / 2)); for (const [e, y, h] of [[1.12, -0.42, 0.42], [1, -0.85, 0.43]]) k.slab(sq(p, e), y, h, e > 1 ? C.chalk : C.ash); k.slab(sq(q, 0.34), -5.4, 4.55, C.stone, sq(p, 0.92)); k.hang(k.up(p, a, -w / 2, -0.4, d / 2), k.up(p, a, w / 2, -0.4, d / 2), 1.4); };
// a row of little pointed arches in relief along a face from A to B
const blind = (k, A, B, y, h, wide = 0.7, coat = PALE) => { const L = len(A, B), n = floor(L / wide); if (n < 1 || h < 0.3) return; const a = angle(A, B), m = lerp(A, B, 0.5), s = L / n; for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * L, e = s * 0.4; k.trace(m, a, [[u - e, y], [u - e, y + h * 0.58], [u, y + h], [u + e, y + h * 0.58], [u + e, y]], 0.08, 0.1, coat, 0.04, true); } };
WORKS.plinth = (k, p, w, d, a, h, y = 0, tone = W.granite) => {
  const P = (e) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => at(p, a, x * (w / 2 - e), z * (d / 2 - e))), t = min(0.24, h * 0.24), f = min(0.3, h * 0.3), coat = k.coat(tone); void coat;
  if (!y && !quiet(k) && w > 1.8 && !onFloor(k, p, a, w * 0.9, d * 0.9)) corbel(k, p, a, w, d);
  k.mould(P(0), y, [[0, 0], [0, f * 0.5], [-0.05, f * 0.68], [-0.09, f]], WORN, { closed: true }); const Q = P(0.09); for (let i = 0; i < 4; i++) { k.wall(Q[i], Q[(i + 1) % 4], y + f * 0.9, y + h - t, WALL, { flip: true }); if (!quiet(k) && h > 0.9) blind(k, Q[(i + 1) % 4], Q[i], y + f, h - f - t - 0.06, max(0.6, min(1.3, h * 0.6))); }
  k.mould(P(0.06), y + h - t, [[-0.02, 0], [0.05, t * 0.35], [0.07, t * 0.5], [0.07, t * 0.95], [0.04, t]], h > 1.3 && !quiet(k) ? GOLD : PALE, { closed: true }); const top = P(0.02), Y = k.y + y + h; quad(k, top.map((q) => [q[0], Y, q[1]]).reverse(), PALE); k.cap(p, w - 0.02, d - 0.02, y + h - 0.01, a, min(0.34, 0.1 + 0.035 * min(w, d)));
};
// Eight round shafts bound together round a core, stout at the corners
const RING = (() => { const P = []; for (let q = 0; q < 8; q++) { const t = (q * PI) / 4, corner = q % 2, d = corner ? 0.5 : 0.36, r = corner ? 0.14 : 0.118, n = 6; for (let i = 0; i < n; i++) { const e = t + (i / (n - 1) - 0.5) * (corner ? 3.7 : 2.8); P.push([cos(t) * d + cos(e) * r, sin(t) * d + sin(e) * r, cos(e), sin(e)]); } } return P; })(), THIN = RING.filter((_, i) => i % 2 === 0);
const cluster = (k, p, a, w, rows, coat, y = 0, uv) => { const R = quiet(k) ? THIN : RING; k.sheet(rows.map(([o, h, s = 1]) => R.map(([x, z, nx, nz]) => { const q = at(p, a, x * w * 0.92 * s + nx * o, z * w * 0.92 * s + nz * o); return [q[0], k.y + y + h, q[1]]; })), coat, uv ? { around: true, uv: (i, j, q) => [(j / R.length) * w * 3.4, q[1]], tone: (u, v) => 0.94 + 0.1 * sin(v * 50) } : { around: true, along: true, flip: false }); };
// the capital: two rows of gilt leaves on a bell, and a slab that carries snow
export function capital(k, p, a, w, y, t, coat = GOLD) {
  const m = w / 3, far = quiet(k); cluster(k, p, a, w * 0.86, [[0, -0.02], [0.1 * m, 0.05 * m], [0.04 * m, 0.14 * m], [0.03 * m, 0.24 * t], [0.14 * m, 0.52 * t], [0.3 * m, 0.72 * t]], coat, y);
  if (!far && w > 1.1) for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { const e = a + ((i + r / 2) / 12) * TAU, out = [cos(e), 0, sin(e)], d = w * (0.44 + 0.03 * r) * (1 + 0.1 * abs(sin(2 * (e - a)))); leaf(k, [p[0] + out[0] * d, k.y + y + (0.18 + 0.26 * r) * t, p[1] + out[2] * d], out, w * 0.21, t * 0.42, coat); }
  k.box(p, w * 0.98, w * 0.98, y + 0.7 * t, 0.12 * t, C.ash, a); k.box(p, w * 1.1, w * 1.1, y + 0.81 * t, 0.19 * t, C.chalk, a);
}
// ice that has crept up the foot of a pier, and the snow banked on it
const foot = (k, p, a, w, y) => { const seed = pick(p[0], p[1], 3), n = 18; if (seed < 0.3) return; k.sheet([0, 0.3, 0.6, 0.85, 1].map((s) => loop(n, (t, j) => { const g = w * (0.58 + 0.34 * (1 - s) ** 1.6 + 0.07 * sin(t * 3 + seed * 9) + 0.035 * (j % 2)), h = s * min(w, 3.4) * (0.34 + 0.5 * pick(j, seed)) * seed * 1.1, q = at(p, a, cos(t) * g * 1.02, sin(t) * g * 1.02); return [q[0], k.y + y + 0.01 + h, q[1]]; })), seed > 0.72 && w < 3.4 ? FROST : SNOW, { around: true, along: true, flip: false }); };
WORKS.pier = (k, p, a, h, w = 2.4, y = 0) => {
  const far = quiet(k), b = min(0.5 * w, h * 0.16), t = min(0.66 * w, h * 0.18), m = w / 3; if (!y && !far && w > 1.4 && !onFloor(k, p, a, w, w)) corbel(k, p, a, w * 1.1, w * 1.1);
  k.box(p, w, w, y, b * 0.5, C.ash, a); k.box(p, w * 0.94, w * 0.94, y + b * 0.5, b * 0.36, C.chalk, a); const y0 = b * 0.86;
  if (!far) cluster(k, p, a, w * 0.84, [[0.13 * m, y0], [0.17 * m, y0 + 0.07 * m], [0.15 * m, y0 + 0.16 * m], [0.04 * m, y0 + 0.24 * m], [0.1 * m, y0 + 0.34 * m], [0, y0 + 0.46 * m]], STONE, y); const s0 = far ? y0 : y0 + 0.45 * m, s1 = h - t; cluster(k, p, a, w * 0.76, [0, 0.33, 0.66, 1].map((f) => [0, s0 + (s1 - s0) * f]), WALL, y, true);
  if (!far && h > 9) { const e = s0 + (s1 - s0) * 0.5; cluster(k, p, a, w * 0.8, [[0, e], [0.09 * m, e + 0.04 * m], [0.12 * m, e + 0.1 * m], [0.09 * m, e + 0.17 * m], [0, e + 0.22 * m]], PALE, y); }
  capital(k, p, a, w, y + h - t, t); k.cap(p, w * 1.1, w * 1.1, y + h - 0.01, a, 0.16 + 0.05 * w); if (!y && !far && w > 1.3) foot(k, p, a, w, y);
  if (!far && w > 1.6) for (const s of S) if (pick(p[0], p[1], s) < 0.62) { const u = s * w * 0.55; k.hang(k.up(p, a, u, y + h - 0.19 * t, -w * 0.5), k.up(p, a, u, y + h - 0.19 * t, w * 0.5), 0.5 + 0.35 * w, { gap: 0.28 }); }
};
// a pinnacle: a panelled shaft, four little gables, and a gilt crocketed spire
WORKS.finial = (k, p, a, y, h, w) => {
  const far = quiet(k), y1 = min(0.3 * h, w * 1.6); k.box(p, w, w, y, y1, C.stone, a); k.box(p, w * 1.14, w * 1.14, y + y1 * 0.84, y1 * 0.1, C.chalk, a);
  for (let i = 0; i < 4; i++) { const e = a + (i * PI) / 2, q = at(p, e, 0, w * 0.5); k.section(q, e, [[-w * 0.52, y + y1 * 0.94], [w * 0.52, y + y1 * 0.94], [0, y + y1 * 0.94 + w * 0.95]], w * 0.16, C.ash); if (!far) { k.trace(at(p, e, 0, w * 0.52), e, [[-w * 0.26, y + y1 * 0.1], [-w * 0.26, y + y1 * 0.52], [0, y + y1 * 0.76], [w * 0.26, y + y1 * 0.52], [w * 0.26, y + y1 * 0.1]], w * 0.08, w * 0.08, PALE, 0, true); for (const s of S) k.ledge([k.up(q, e, s * w * 0.54, y + y1 * 0.96), k.up(q, e, 0, y + y1 * 0.94 + w * 0.99)], w * 0.22, w * 0.1); } }
  const s0 = y + y1 * 0.94, s1 = y + h; k.drum(p, w * 0.6, s0, s1 - s0, C.ash, 4, w * 0.04, a + PI / 4); const gilt = s0 + (s1 - s0) * 0.52; k.drum(p, w * 0.33, gilt, s1 - gilt, W.gold, 4, w * 0.05, a + PI / 4);
  const n = far ? 0 : max(3, min(7, round((s1 - s0) / (w * 0.8)))); for (let i = 1; i <= n; i++) for (let q = 0; q < 4; q++) { const t = i / (n + 1), e = a + PI / 4 + (q * PI) / 2, r = w * (0.6 - 0.56 * t), z = w * 0.24 * (1 - 0.55 * t), o = at(p, e, r, 0), Y = k.y + s0 + (s1 - s0) * t; k.beam([[o[0], Y, o[1]], [p[0] + cos(e) * (r + z * 0.8), Y + z * 0.35, p[1] + sin(e) * (r + z * 0.8)], [p[0] + cos(e) * (r + z * 0.9), Y + z, p[1] + sin(e) * (r + z * 0.9)]], z * 0.55, z * 0.45, GOLD, { taper: (v) => 1 - 0.55 * v, up: [-sin(e), 0, cos(e)], plain: true }); }
  k.drum(p, w * 0.15, s1 - w * 0.2, w * 0.2, W.gold, 8, w * 0.07); k.lump(P3(k, p, s1 + w * 0.1), [w * 0.15, w * 0.2, w * 0.15], 1, GOLD, { detail: 1, base: -2 }); if (!far) k.cap(p, w * 1.16, w * 1.16, y + y1 * 0.94, a, 0.1);
};

/* ---------- arches ---------- */
// the two arcs of the grey arch: [u, h] for a step t of one side and a distance out from its soffit
export function arcs(r, rise) { const H = max(r * 1.07, rise), scale = rise / H, R = (r * r + H * H) / (2 * r); return (s, t, pad = 0) => { const u = R + pad, a = t * acos(max(-1, min(1, (R - r) / u))); return [s * (r - R + u * cos(a)), scale * u * sin(a)]; }; }
// how high the soffit stands over a point u across
export const soffit = (pt, u, pad = 0, n = 40) => { let b = 0; for (let i = 0; i <= n; i++) { const [e, h] = pt(1, i / n, pad); if (e >= abs(u)) b = h; } return b; };
const ORDERS = [[1, -0.5], [0.66, -0.5], [0.6, -0.42], [0.44, -0.38], [0.38, -0.3], [0.24, -0.34], [0.14, -0.26], [0.1, -0.14], [0, -0.1], [0, 0.1], [0.1, 0.14], [0.14, 0.26], [0.24, 0.34], [0.38, 0.3], [0.44, 0.38], [0.6, 0.42], [0.66, 0.5], [1, 0.5]], FEW = [[1, -0.5], [0.4, -0.42], [0, -0.12], [0, 0.12], [0.4, 0.42], [1, 0.5]];
WORKS.rib = (k, p, a, r, y, rise, width = 0.77, d = 1.6, opt = {}) => {
  const far = quiet(k), pt = arcs(r, rise), grey = r >= 3 ? 10 : 6, n = far ? 6 : r > 9 ? 16 : r > 3 ? 11 : 7, coat = opt.col !== undefined && k.coat(opt.col)[0] !== 'wall' ? k.coat(opt.col) : STONE, P = (s, t, pad, v) => { const [u, h] = pt(s, t, pad); return k.up(p, a, u, y + h, v); }, orders = far || opt.simple ? FEW : ORDERS;
  for (const s of S) {
    const stop = min(1, (opt.end ?? (opt.breach ? (s < 0 ? 7 : 5) : grey)) / grey), m = max(3, round(n * stop)), T = (i) => (i / m) * stop;
    k.sheet(Array.from({ length: m + 1 }, (_, i) => orders.map(([o, v]) => P(s, T(i), o * width, v * d))), coat, { along: true, flip: s > 0, tone: (u) => 1 + 0.1 * (pick(floor(u * m * 0.99), p[0], s) - 0.5) }); k.beam(Array.from({ length: m + 1 }, (_, i) => P(s, T(i), width * 1.02, 0)), d * 1.08, width * 0.16, PALE, { up: [0, 1, 0], plain: true });
    if (!far && !opt.simple && width > 0.5) for (const z of S) k.beam(Array.from({ length: m + 1 }, (_, i) => P(s, T(i), width * 0.52, z * d * 0.44)), 0.1, 0.08, GOLD, { up: [-sin(a), 0, cos(a)], plain: true });
    // snow lies on its back from where that is no longer a wall
    { const B = []; for (let i = 0; i <= m; i++) { const e = P(s, T(i), width * 1.1, 0), q = P(s, min(stop, T(i) + 0.02), width * 1.1, 0), u = hypot(q[0] - e[0], q[2] - e[2]), g = abs(q[1] - e[1]); if (u > g * 0.55) B.push(e); } if (B.length > 1 && !opt.bare) k.ledge(B, d * 0.96, 0.12 + 0.12 * width, [-sin(a), 0, cos(a)]); }
    if (stop < 1) { const e = P(s, stop, width * 0.5, 0), g = width * 0.6; for (let i = 0; i < (far ? 1 : 4); i++) k.lump([e[0] + (pick(i, p[0]) - 0.5) * g, e[1] + (pick(p[1], i) - 0.5) * g, e[2] + (pick(i, 3) - 0.5) * d * 0.7], [g * 0.8, g * 0.62, d * 0.36], i + p[0], c('wall', i % 2 ? 'wall' : 'worn'), { detail: 2, base: -2, a }); if (!far && width > 0.6) for (let i = 0; i < 3; i++) k.drip([e[0], e[1] - width * 0.4, e[2] + (i - 1) * d * 0.3], 0.12, 0.7 + 1.3 * pick(i, p[0])); }
    // icicles along the soffit, longer towards the crown
    if (!far && !opt.simple && r > 2) { const g = max(5, round(r * 2.6)); for (let i = 0; i < g; i++) { const t = ((i + 0.5) / g) * stop; if (t < 0.2 || pick(i, p[0], s + p[1]) < 0.35) continue; const q = P(s, t, 0.04, (pick(i, p[1]) - 0.5) * d * 0.75); k.drip(q, 0.07 + 0.05 * pick(i, 4), (0.3 + 1.5 * pick(i, p[1], 2) ** 2) * min(1.5, 0.5 + r / 9) * (0.4 + 0.6 * t)); } }
  }
  if (width > 0.35 && !opt.breach && (opt.end ?? 10) >= 10) { const h = y + pt(1, 1, 0)[1]; k.section(p, a, [[0, h - 0.12 * width], [-0.34 * width, h + 0.5 * width], [-0.42 * width, h + 1.24 * width], [0.42 * width, h + 1.24 * width], [0.34 * width, h + 0.5 * width]], d + 0.22, C.chalk); if (!far) for (const z of S) k.lump(k.up(p, a, 0, h + 0.62 * width, z * (d / 2 + 0.12)), [0.3 * width, 0.34 * width, 0.16 * width], floor(p[0]) + z, GOLD, { detail: 2, a, base: -2, flat: 1 }); }
};

/* ---------- windows ---------- */
const STAR = (k, p, a, y, R, w, d, coat, n = 6) => { for (let i = 0; i < n; i++) { const t = (i / n) * TAU + PI / 2, P = (r, e = 0) => [cos(t + e) * r, y + sin(t + e) * r]; k.trace(p, a, [P(R * 0.12), P(R * 0.96)], w, d, coat, 0, true); if (R > 0.6) for (const s of S) for (const [r, l] of [[0.44, 0.28], [0.68, 0.2]]) { const o = P(R * r), g = t + s * 0.9; k.trace(p, a, [o, [o[0] + cos(g) * R * l, o[1] + sin(g) * R * l]], w * 0.8, d * 0.8, coat, 0, true); } } };
export const star = STAR;
// A window of several tall lights under a wheel. sill: where its glass begins; lit: how much fire it has caught
export function glazing(k, p, a, w, y0, spring, rise, { lit = 0, bright = 1, d = 0.5, lights, glass = true } = {}) {
  const r = w / 2, pt = arcs(r, rise), far = quiet(k), cuts = far ? 8 : 16, M = Array.from({ length: cuts + 1 }, (_, i) => { const u = (i / cuts - 0.5) * 2 * r; return [u, y0 + spring + soffit(pt, min(abs(u), r * 0.999))]; }), yaw = a; if (glass) k.sheet([0, 0.5, 1].map((t) => M.map(([u, h]) => k.up(p, yaw, u, y0 + (h - y0) * t, 0))), ['pane', [bright, lit, 1]], { both: true, uv: (i, j, v) => [v[0] * cos(a) + v[2] * sin(a), v[1] - k.y - y0] });
  const n = lights ?? (w > 11 ? 6 : w > 7 ? 4 : w > 3 ? 2 : 1), head = spring + rise * (n > 2 ? 0.06 : 0.12), bar = far ? 0.24 : min(0.34, 0.14 + w * 0.02), cell = w / n, hub = y0 + spring + rise * 0.5, R = min(r * 0.46, rise * 0.34);
  for (let i = 1; i < n; i++) { const u = (i / n - 0.5) * w, thick = n > 2 && i === n / 2 ? 1.5 : 1, top = abs(u) < R ? hub - sqrt(max(0, R * R - u * u)) : y0 + spring + soffit(pt, abs(u)); k.trace(p, yaw, [[u, y0], [u, top]], bar * thick, d * thick, PALE, 0, far); }
  if (!far) for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * w, q = arcs(cell / 2, cell * 0.72), h = min(y0 + head, y0 + spring + soffit(pt, abs(u) + cell * 0.3) - cell * 0.7); k.trace(p, yaw, [...Array.from({ length: 6 }, (_, j) => q(-1, j / 5)), ...Array.from({ length: 5 }, (_, j) => q(1, 1 - (j + 1) / 5))].map(([x, v]) => [u + x, h + v]), bar * 0.8, d * 0.8, PALE, 0, true); if (cell > 1.1) k.tube(loop(10, (t) => k.up(p, yaw, u + cos(t) * cell * 0.17, h + cell * 0.3 + sin(t) * cell * 0.17)), bar * 0.24, PALE, { n: 4, closed: true }); }
  if (n > 1) { k.tube(loop(far ? 14 : 28, (t) => k.up(p, yaw, R * cos(t), hub + R * sin(t))), bar * 0.62, PALE, { n: far ? 4 : 6, closed: true }); STAR(k, p, yaw, hub, R, bar * (far ? 0.9 : 0.5), d * 0.7, PALE); if (!far) k.tube(loop(18, (t) => k.up(p, yaw, R * 0.3 * cos(t), hub + R * 0.3 * sin(t))), bar * 0.3, PALE, { n: 5, closed: true }); }
  const rows = far ? 0 : floor(spring / 2.6); for (let i = 1; i <= rows; i++) { const h = y0 + (spring * i) / (rows + 0.4); k.trace(p, yaw, [[-r, h], [r, h]], 0.08, d * 0.5, IRON, 0, true); }
}
WORKS.windowBay = (k, p, a, w, sill, h, d = 0.46) => {
  const rise = min(w * 0.78, h * 0.45), leg = h - rise, r = w / 2, far = quiet(k), q = at(p, a, 0, -0.05); glazing(k, q, a, w, sill, leg, rise, { d: d + 0.1, lit: k.lit ?? 0 });
  for (const s of S) { const o = at(p, a, s * (r + 0.05)); if (far) k.box(o, 0.4, d + 0.5, sill, leg, C.ash, a); else for (const z of S) k.lathe(at(o, a, 0, z * (d * 0.5 + 0.16)), sill, [[0.24, 0], [0.24, 0.24], [0.15, 0.4], [0.15, leg - 0.7], [0.19, leg - 0.62], [0.26, leg - 0.12], [0.26, leg]], STONE, { n: 9 }); if (!far) { k.box(o, 0.3, d + 0.3, sill, leg, C.ash, a); k.box(o, 0.56, d + 0.86, sill + leg - 0.62, 0.2, W.gold, a); } }
  WORKS.rib(k, p, a, r, sill + leg, rise, 0.46, d + 0.4, { simple: far }); k.box(p, w + 0.9, d + 0.72, sill - 0.34, 0.34, C.chalk, a); for (const z of S) k.ledge([k.up(p, a, -r, sill, z * (d * 0.5 + 0.2)), k.up(p, a, r, sill, z * (d * 0.5 + 0.2))], 0.46, 0.2, [-sin(a), 0, cos(a)]);
  if (!far) for (const z of S) k.hang(k.up(p, a, -r, sill - 0.3, z * (d * 0.5 + 0.3)), k.up(p, a, r, sill - 0.3, z * (d * 0.5 + 0.3)), 0.9);
};

/* ---------- rows of arches ---------- */
// wall between two arches, its courses level, with what the weather has left of its top. break_: which way it has fallen
export function spandrel(k, A, B, r, y, rise, pad, top, d, { gone = 0, coat = WALL } = {}) {
  const m = lerp(A, B, 0.5), a = angle(A, B), L = len(A, B) / 2, pt = arcs(r, rise), line = (u) => (gone ? top - max(0, (u * gone) / L + 0.35) * (top - y) * 0.62 - 0.55 * floor(3 * pick(floor(u * 1.3), m[0])) : top), n = max(6, round(L * 1.6)), U = Array.from({ length: n * 2 + 1 }, (_, i) => (i / n - 1) * L), low = (u) => { const e = abs(u); return e >= r + pad * 0.9 ? y : y + soffit(pt, min(e, r + pad * 0.88), pad * 0.92, 60); };
  for (let i = 0; i < U.length - 1; i++) { const u = U[i], v = U[i + 1], t0 = max(line(u), low(u)), t1 = max(line(v), low(v)); if (t0 - low(u) + t1 - low(v) < 0.1) continue; for (const z of S) { const Q = [[u, low(u)], [v, low(v)], [v, t1], [u, t0]].map(([x, h]) => k.up(m, a, x, h, (z * d) / 2)); quad(k, z > 0 ? Q.reverse() : Q, coat); } quad(k, [k.up(m, a, u, t0, -d / 2), k.up(m, a, v, t1, -d / 2), k.up(m, a, v, t1, d / 2), k.up(m, a, u, t0, d / 2)].reverse(), coat); }
  if (gone) for (let i = 0; i < 9; i++) { const u = ((i + 0.5) / 9 - 0.5) * 2 * L, h = line(u); if (h < low(u) + 0.4) continue; k.box(at(m, a, u), 1, d * 0.98, h - 0.4, 0.3 + 0.35 * pick(i, u), C.stone, a); k.cap(at(m, a, u), 1, d, h + 0.05 + 0.3 * pick(i, u), a, 0.18); }
  return line;
}
// a frieze of gilt scrolls between two thin mouldings, on both faces
export function frieze(k, A, B, y, h, d, { faces = S, coat = GOLD } = {}) {
  const m = lerp(A, B, 0.5), a = angle(A, B), L = len(A, B), far = quiet(k); k.bar(A, B, d + 0.1, y, h, W.bronze); if (far) { k.bar(A, B, d + 0.16, y + h * 0.3, h * 0.4, W.gold); return; } for (const e of [0, h - 0.09]) k.bar(A, B, d + 0.3, y + e, 0.09, C.chalk);
  const n = max(1, round(L / (h * 1.5))), s = L / n, R = h * 0.34; for (const z of faces) for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * L, g = i % 2 ? 1 : -1; k.tube(Array.from({ length: 9 }, (_, j) => { const t = j / 8, q = R * (1 - 0.72 * t); return k.up(m, a, u + cos(t * 5.2 * g + PI) * q, y + h / 2 + sin(t * 5.2 * g + PI) * q * 0.95, z * (d / 2 + 0.08)); }), h * 0.06, coat, { n: 3, cap: false }); k.tube([k.up(m, a, u - s * 0.5, y + h / 2 - g * R * 0.4, z * (d / 2 + 0.07)), k.up(m, a, u - R, y + h / 2, z * (d / 2 + 0.08))], h * 0.05, coat, { n: 3, cap: false }); }
}
WORKS.arcade = (k, pts, h = 15, { w = 2, y = 0, glass = false, spires = false, ice = true, breach = -1 } = {}) => {
  const spring = 0.61 * h, rise = h - spring, pad = 0.42 * w, far = quiet(k), d = w * 0.62, top = y + h + pad * 1.3, wall = top + 0.2; void ice;
  for (let i = 0; i < pts.length; i++) {
    const P = pts[i], Q = pts[i + 1], axis = angle(pts[i - 1] ?? P, Q ?? P), open = (breach === i || breach === i - 1) && pts.length > 1; WORKS.pier(k, P, axis, spring, w, y);
    // the pier goes on past the springing as a buttress of the wall
    const short = open ? y + spring + rise * (0.35 + 0.4 * pick(P[0], P[1])) : wall + 0.55; k.box(P, w * 0.72, d * 1.12, y + spring - 0.02, short - y - spring, C.stone, axis); if (open) { k.lump(P3(k, P, short), [w * 0.34, 0.3, d * 0.5], P[0], c('wall'), { detail: 2, a: axis, base: -2 }); k.cap(P, w * 0.72, d * 1.1, short + 0.02, axis, 0.24); } if (!open) { k.box(P, w * 0.86, d * 1.3, short, 0.24, C.chalk, axis); if (spires || (i % 2 === 0 && pts.length > 2)) WORKS.finial(k, P, axis, short + 0.24, h * (spires ? 0.44 : 0.3), 0.62 * w); else k.cap(P, w * 0.86, d * 1.3, short + 0.24, axis, 0.2); }
    if (!Q) continue; const r = (len(P, Q) - 0.67 * w) / 2, a = angle(P, Q), v = lerp(P, Q, 0.5), split = breach === i; WORKS.rib(k, v, a, r, y + spring, rise, pad, w * 0.65, { breach: split });
    if (split) { for (const s of S) { const e = at(v, a, s * r * 0.9), u = at(v, a, s * r * 0.25); void e; void u; } continue; }
    spandrel(k, at(P, a, w * 0.3), at(Q, a, -w * 0.3), r, y + spring, rise, pad, wall, d); frieze(k, at(P, a, w * 0.36), at(Q, a, -w * 0.36), wall - 0.05, 0.34 + 0.05 * w, d * 0.98); const t = wall + 0.3 + 0.05 * w; k.bar(P, Q, d * 1.36, t, 0.2, C.chalk); const A = at(P, a, w * 0.4), B = at(Q, a, -w * 0.4);
    if (!far && h > 12) parapet(k, A, B, t + 0.2, d * 0.5); for (const z of far ? [0] : S) k.ledge([k.up(v, a, -len(A, B) / 2, t + 0.19, z * d * 0.5), k.up(v, a, len(A, B) / 2, t + 0.19, z * d * 0.5)], far ? d : d * 0.42, 0.2, [-sin(a), 0, cos(a)]); if (!far) for (const z of S) k.hang(k.up(v, a, -len(A, B) / 2, t + 0.02, z * d * 0.66), k.up(v, a, len(A, B) / 2, t + 0.02, z * d * 0.66), 1.5, { skip: 0.3, r: 0.085 });
    if (glass) { const g = WORKS.windowBay; k.lit = 0; const sill = y + spring * (len(P, Q) > 8 ? 0.16 : 0.2); glazing(k, v, a, r * 1.96, sill, y + spring - sill, rise * 0.97, { d: w * 0.24 }); k.box(v, r * 2, w * 0.3, y, sill - y, C.stone, a); k.box(v, r * 2, w * 0.48, sill - 0.22, 0.24, C.chalk, a); for (const z of S) k.ledge([k.up(v, a, -r, sill, z * w * 0.18), k.up(v, a, r, sill, z * w * 0.18)], w * 0.2, 0.16, [-sin(a), 0, cos(a)]); void g; }
  }
};
// pierced stone along the top of a wall, some of it gone
export const parapet = (k, A, B, y, d) => { const a = angle(A, B), L = len(A, B), n = max(2, round(L / 0.9)), m = lerp(A, B, 0.5); for (let i = 0; i < n; i++) { if (pick(i, m[0], m[1]) < 0.16) continue; const u = ((i + 0.5) / n - 0.5) * L, s = (L / n) * 0.46; k.trace(m, a, [[u - s, y], [u - s, y + 0.5], [u, y + 0.95], [u + s, y + 0.5], [u + s, y]], 0.13, d * 0.7, STONE, 0, true); } };

/* ---------- icicles ---------- */
// the grey cone says where a great icicle hangs. It is a bundle of them, grown together at the root. y: its tip
WORKS.fang = (k, p, y, r, h, a = 0) => {
  const root = P3(k, p, y + h), far = quiet(k), seed = p[0] * 1.7 + p[1]; if (r > 2) { giant(k, p, y, r, h); return; } const n = far ? 2 : min(9, 3 + round(r * 5)); k.drip(root, r * 0.62, h, [0, 0], far ? 5 : 7);
  for (let i = 0; i < n; i++) { const t = a + (i / n) * TAU + pick(i, seed), d = r * (0.45 + 0.4 * pick(i, seed, 2)), q = [root[0] + cos(t) * d, root[1] + 0.05, root[2] + sin(t) * d]; k.drip(q, r * (0.22 + 0.2 * pick(seed, i)), h * (0.25 + 0.6 * pick(i, seed, 3)), [0, 0], 5); } if (!far) k.lump([root[0], root[1] + r * 0.1, root[2]], [r * 1.02, r * 0.5, r * 1.02], seed, FROST, { detail: 2, base: -0.6, a });
};
// a mass of ice the size of a bell tower: tiers of spars round one that goes down the middle
export function giant(k, p, y, r, h) { const top = k.y + y + h, seed = p[0] + p[1]; for (const [tier, n, d, l, w] of [[0, 1, 0, 1, 0.5], [1, 7, 0.42, 0.78, 0.3], [2, 11, 0.8, 0.52, 0.26], [3, 15, 1.15, 0.3, 0.22]]) for (let i = 0; i < n; i++) { const t = (i / n) * TAU + tier, e = r * d * (0.85 + 0.3 * pick(i, seed, tier)), o = [p[0] + cos(t) * e, top + 0.3, p[1] + sin(t) * e]; k.spar(o, [cos(t) * 0.06 * tier, -1, sin(t) * 0.06 * tier], r * w * (0.8 + 0.5 * pick(i, seed)), h * l * (0.72 + 0.28 * pick(seed, i, tier)), tier % 2 ? FROST : ICE, i + tier * 9 + seed, 0.5); k.drip([o[0] + 0.3, top, o[2]], r * 0.07, h * l * 0.8 * pick(i, 7, tier) + 0.5); } }
WORKS.frost = (k, p, q, y, size = 1.8) => { k.hang(P3(k, p, y), P3(k, q, y), size * 1.15, { gap: quiet(k) ? 0.9 : 0.3, r: 0.1, skip: 0.12 }); };

/* ---------- fire ---------- */
const fire = (k, p, y, r) => { const q = P3(k, p, y); if (!quiet(k)) (k.c.flames ??= []).push([q[0], q[1] + r * 0.04, q[2], r * 0.95]); k.burn([q[0], q[1] + r * 0.6, q[2]], min(1.55, 0.6 + r * 0.5)); if (r > 0.5 && !quiet(k)) k.c.sparks?.push([q[0], q[1] + r * 0.4, q[2], r * 0.5, 2.6 + r, 5]); };
const coals = (k, p, y, r, n = 13) => { for (let i = 0; i < n; i++) { const q = polar(p, r * 0.66 * sqrt((i + 0.3) / n), i * 137.5), hot = pick(i, p[0]) > 0.42; k.lump([q[0], k.y + y, q[1]], [0.18 * r, 0.13 * r, 0.16 * r], i * 3, hot ? ['ember', [1.6, 0.34, 0.05]] : c('wood', 'black'), { detail: 1, base: -2 }); } for (let i = 0; i < 3; i++) { const t = i * 2.1 + p[0]; k.beam([[p[0] + cos(t) * r * 0.62, k.y + y, p[1] + sin(t) * r * 0.62], [p[0] - cos(t) * r * 0.2, k.y + y + r * 0.5, p[1] - sin(t) * r * 0.2]], r * 0.12, r * 0.12, c('wood', 'black'), { plain: true }); } };
// a gilt dish with gadroons round its rim
export const dish = (k, p, y, r) => { k.lathe(p, y - 0.5 * r, [[0.05 * r, 0], [0.2 * r, 0.03 * r], [0.24 * r, 0.1 * r], [0.48 * r, 0.16 * r], [0.78 * r, 0.32 * r], [0.97 * r, 0.54 * r], [1.05 * r, 0.62 * r], [1.05 * r, 0.7 * r], [0.94 * r, 0.7 * r], [0.84 * r, 0.54 * r], [0.5 * r, 0.44 * r], [0, 0.42 * r]], BRASS, { n: 24, flute: 0.035, lobes: 24 }); k.lathe(p, y + 0.06 * r, [[1.05 * r, 0], [1.1 * r, 0.05 * r], [1.1 * r, 0.11 * r], [1.04 * r, 0.15 * r]], GOLD, { n: 24 }); coals(k, p, y + 0.08 * r, r); fire(k, p, y + 0.14 * r, r); };
// an iron basket on three feet
export const basket = (k, p, y, r, a = 0) => { const top = y + 1.15 * r, Q = (t, d, h) => [p[0] + cos(t) * d * r, k.y + y + h * r, p[1] + sin(t) * d * r]; for (let i = 0; i < 3; i++) { const t = a + 0.5 + (i * TAU) / 3; k.beam([Q(t, 1.02, 0.02), Q(t, 0.86, 0.1), Q(t, 0.58, 0.5), Q(t, 0.72, 0.9), Q(t, 1.04, 1.28), Q(t, 1.14, 1.5)], 0.13 * r, 0.14 * r, IRON); k.lump(Q(t, 1.15, 1.55), [0.1 * r, 0.12 * r, 0.1 * r], i, IRON, { detail: 1, base: -2 }); } for (const [h, d, g] of [[0.62, 0.62, 0.05], [0.98, 0.86, 0.055], [1.34, 1.0, 0.07]]) k.tube(loop(18, (t) => Q(t, d, h)), g * r, IRON, { n: 5, closed: true }); for (let i = 0; i < 14; i++) { const t = a + (i / 14) * TAU; k.beam([Q(t, 0.3, 0.55), Q(t, 0.64, 0.64), Q(t, 0.86, 0.98), Q(t, 1, 1.36)], 0.06 * r, 0.06 * r, IRON, { plain: true }); } k.lathe(p, y + 0.5 * r, [[0, 0], [0.34 * r, 0.02], [0.62 * r, 0.14 * r], [0.5 * r, 0.16 * r], [0, 0.1 * r]], IRON, { n: 14 }); coals(k, p, top - 0.14 * r, r * 0.95); fire(k, p, top - 0.05 * r, r * 0.95); };
WORKS.bowl = (k, p, a = 0, r = 1.28, y = 0, h = 1.12) => { const grand = r >= 1.6 || h > 1.3 || y; if (grand) { WORKS.plinth(k, p, 1.52 * r, 1.52 * r, a, h * 0.72, y, W.ash); k.lathe(p, y + h * 0.72, [[0.5 * r, 0], [0.36 * r, 0.1 * r], [0.22 * r, 0.22 * r], [0.3 * r, 0.34 * r]], BRASS, { n: 14 }); dish(k, p, y + h * 0.72 + 0.72 * r, r); } else { k.box(p, 1.52 * r, 1.52 * r, y, 0.2, C.ash, a); k.box(p, 1.36 * r, 1.36 * r, y + 0.2, 0.14, C.chalk, a); basket(k, p, y + 0.34, r * 0.78, a); } };

/* ---------- pews, chandeliers ---------- */
WORKS.pew = (k, p, a, w = 5) => {
  for (const s of S) { const q = at(p, a, s * (w / 2 - 0.14)); k.section(q, a + PI / 2, [[-0.68, 0], [0.62, 0], [0.62, 0.7], [0.5, 1.02], [-0.3, 1.0], [-0.34, 1.62], [-0.5, 1.94], [-0.68, 1.62]].map(([u, v]) => [u, v]), 0.16, W.timber); k.lump(k.up(q, a, 0, 2.02, -0.5), [0.13, 0.17, 0.13], s, c('wood', 'oak', 1.3), { detail: 1, base: -2 }); }
  const n = ceil(w / 2.6); for (let i = 1; i < n; i++) k.box(at(p, a, (i / n - 0.5) * w, 0.05), 0.12, 0.9, 0, 0.64, W.coal, a); for (const v of [-0.14, 0.16, 0.46]) k.box(at(p, a, 0, v), w - 0.3, 0.28, 0.66, 0.1, W.timber, a); for (let i = 0; i < 3; i++) k.box(at(p, a, 0, -0.5 - 0.02 * i), w - 0.3, 0.08, 0.84 + i * 0.28, 0.25, i % 2 ? W.coal : W.timber, a); k.box(at(p, a, 0, -0.56), w - 0.2, 0.2, 1.7, 0.1, W.timber, a); k.ledge([k.up(p, a, -w / 2 + 0.2, 1.79, -0.56), k.up(p, a, w / 2 - 0.2, 1.79, -0.56)], 0.24, 0.16, [-sin(a), 0, cos(a)]); k.cap(at(p, a, w * 0.05, 0.16), w * 0.8, 0.86, 0.75, a, 0.2);
};
// an iron crown hung with candles and with ice
export function chandelier(k, p, y, r, n = 8) { const Y = k.y + y, Q = (t, d, h) => [p[0] + cos(t) * d, Y + h, p[1] + sin(t) * d]; for (const [d, h, g] of [[r, 0, 0.07], [r, 0.26, 0.045], [r * 0.55, 0.62, 0.05]]) k.tube(loop(24, (t) => Q(t, d, h)), g, d === r ? BRASS : IRON, { n: 5, closed: true }); for (let i = 0; i < n; i++) { const t = (i / n) * TAU; k.beam([Q(t, r, 0.1), Q(t, r * 0.55, 0.62), Q(t, 0.1, 1.5)], 0.05, 0.05, IRON, { plain: true }); const e = Q(t, r * 1.1, 0.2); k.beam([Q(t, r, 0.05), e], 0.06, 0.06, IRON, { plain: true }); k.lathe([e[0], e[2]], y + 0.2, [[0.03, 0], [0.13, 0.05], [0.13, 0.09], [0.05, 0.09], [0.05, 0.34], [0, 0.34]], i % 3 ? c('figure', 'wax') : BRASS, { n: 6 }); if (i % 3 !== 1 && !quiet(k)) k.c.flames?.push([e[0], e[1] + 0.36, e[2], 0.13]); k.drip(Q(t, r, -0.04), 0.06, 0.35 + 0.9 * pick(i, p[0])); k.drip(Q(t + PI / n, r, -0.04), 0.045, 0.2 + 0.6 * pick(i, p[1])); } for (let i = 0; i < 9; i++) k.drip(Q(i * 0.7, r * 0.4 * pick(i, 2), 0.1), 0.09, 0.7 + 1.5 * pick(i, p[0], 4)); k.lathe(p, y + 0.1, [[0.02, 0], [0.16, 0.12], [0.1, 0.4], [0.2, 0.8], [0.06, 1.4]], BRASS, { n: 9 }); if (!quiet(k)) k.burn(Q(0, 0, 0.5), 0.7); }
WORKS.censer = (k, p, a, y, drop = 5) => { const end = y - drop, r = min(1.05, 0.6 + drop * 0.07); chain(k, P3(k, p, end + 1.5), P3(k, p, y), 0.34, IRON); chandelier(k, p, end, r, 8); void a; };
export { chain };
// bars and rings of metal are round, and stone ones are beams
WORKS.rod = (k, p, q, y0, y1, w = 0.14, tone = W.bronze, d = w) => { const m = k.coat(tone), stone = m[0] === 'wall' || m[0] === 'carved'; if (stone || max(w, d) > 0.6 || m[0] === 'ember') { const up = len(p, q) < 0.01 ? [1, 0, 0] : [0, 1, 0]; k.beam([P3(k, p, y0), P3(k, q, y1)], d, w, m, { up }); if (w > 0.6 && len(p, q) > abs(y1 - y0) * 0.5) k.ledge([P3(k, p, y0 + w * 0.5), P3(k, q, y1 + w * 0.5)], d * 0.9, 0.2); return; } k.tube([P3(k, p, y0), P3(k, q, y1)], max(w, d) / 2, m, { n: 7 }); };
WORKS.hoop = (k, p, y, r, w, d, tone = W.gold, a = 0, start = 0, end = 360, n = 40, lean = 0) => { const closed = end - start > 359.9, N = max(8, min(40, ceil(((end - start) / 360) * (10 + r * 9)))), R = r - w / 2, cl = cos(lean), sl = sin(lean); void n; k.tube(Array.from({ length: closed ? N : N + 1 }, (_, i) => { const t = ((start + ((end - start) * i) / N) * PI) / 180, q = at(p, a, R * sin(t), R * cos(t) * sl); return [q[0], k.y + y + R * cos(t) * cl, q[1]]; }), w / 2, k.coat(tone), { n: 7, closed, wide: d > w * 1.6 ? min(3, d / w) : 1, face: lean ? undefined : [-sin(a), 0, cos(a)] }); };

/* ---------- rails ---------- */
const BAL = [[0.09, 0.06], [0.05, 0.15], [0.108, 0.36], [0.07, 0.62], [0.046, 0.76], [0.09, 0.92]];
// posts, turned balusters and a moulded rail with snow along it. Y(p): how high the ground lies there. Some of it has gone over the edge
export function balustrade(k, l, r, Y, { gone = 0.14, h = 1.1, out } = {}) {
  const L = len(l, r), a = angle(l, r); if (L < 0.12) return; const slope = abs(Y(l) - Y(r)) > 0.02, n = max(1, round(L / 4.7)), hp = h + (slope ? 0.1 : 0), B = (p, q, y, w, t, coat) => k.beam([[p[0], Y(p) + y, p[1]], [q[0], Y(q) + y, q[1]]], w, t, coat);
  for (let i = 0; i < n; i++) { const p = lerp(l, r, i / n), q = lerp(l, r, (i + 1) / n), s = L / n, lost = s > 2 && pick(p[0], p[1], 7) < gone, stop = lost ? 0.14 + 0.34 * pick(p[1], p[0]) : 1; B(p, q, 0.1, 0.5, 0.24, WORN); k.ledge([[p[0], Y(p) + 0.2, p[1]], [q[0], Y(q) + 0.2, q[1]]], 0.52, 0.14); const m = max(1, round(s / 0.47)); for (let j = 0; j < m; j++) { const t = (j + 0.5) / m; if (lost && t > stop && t < 0.86) continue; const e = lerp(p, q, t); k.lathe(e, Y(e) - k.y + 0.18, BAL.map(([u, v]) => [u * 1.2, v * (hp - 0.36)]), PALE, { n: 5, a }); }
    for (const [t0, t1] of lost ? [[0, stop], [0.86, 1]] : [[0, 1]]) { const u = lerp(p, q, t0), v = lerp(p, q, t1); if (len(u, v) < 0.3) continue; B(u, v, hp - 0.1, 0.34, 0.12, STONE); B(u, v, hp + 0.03, 0.5, 0.15, PALE); k.ledge([[u[0], Y(u) + hp + 0.1, u[1]], [v[0], Y(v) + hp + 0.1, v[1]]], 0.48, 0.2); k.hang([u[0], Y(u) + hp - 0.06, u[1]], [v[0], Y(v) + hp - 0.06, v[1]], 0.42, { gap: 0.42, skip: 0.5, r: 0.05 }); } if (lost) { const e = lerp(p, q, (stop + 0.86) / 2); k.lump([e[0], Y(e) + 0.2, e[1]], [0.4, 0.26, 0.3], i, c('wall'), { detail: 2, a: i, base: -0.6 }); k.mound(e, a, 1.9, 1.1, 0.36, Y(e) - k.y); } }
  for (let i = 0; i <= n; i++) { const p = lerp(l, r, max(0.12 / L, min(1 - 0.12 / L, i / n))), y = Y(p) - k.y - (slope ? 0.1 : 0); k.box(p, 0.6, 0.6, y, hp + 0.2, C.ash, a); k.box(p, 0.74, 0.74, y, 0.28, C.ash, a); k.box(p, 0.78, 0.78, y + hp + 0.2, 0.16, C.chalk, a); k.cap(p, 0.78, 0.78, y + hp + 0.35, a, 0.24); } void out;
}
void mix3; void add; void ceil;
export const ROCKS = c('rock');
