// The ironwork and masonry that the whole Foundry is put together from: riveted posts, lattice girders, stone piers with iron lashed to them,
// pointed arches, chains, lamps, rails and pipes.
import { F } from '../works.js';
import { WORKS as IVORY } from '../../ivory/made/made.js';
import { arcs, quad } from '../../ivory/made/parts.js';
import { C } from '../../ivory/stone.js';
import '../../ivory/made/castle.js';
import { stamp } from '../../ivory/made/stamp.js';
import { WORKS } from './made.js';
import { add, angle, at, c, cross, len, lerp, pick, polar, sub, unit } from './bench.js';

const { sin, cos, PI, max, min, round, ceil, floor, hypot, abs } = Math, TAU = 2 * PI, S = [-1, 1];
export const far = (k) => k.layer === 'surrounds';
export const IRON = c('iron'), BLACK = c('iron', 'black'), STEEL = c('iron', 'steel'), LEAD = c('iron', 'lead'), RIVET = c('riveted', 'iron', 1.25), PLATE = c('riveted', 'lead', 0.9), COPPER = c('copper'), GREEN = c('green', 'teal'), BRASS = c('metal', 'brass'), BRONZE = c('metal', 'bronze'), GOLD = c('metal', 'gold'), STONE = c('carved'), PALE = c('carved', 'pale'), WORN = c('carved', 'worn'), WALL = c('wall'), SOOT = c('slate', 'soot');
export { arcs, quad };
export const loop = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * TAU, i));
export const P3 = (k, p, y) => [p[0], k.y + y, p[1]];

/* ---------- rivets ---------- */
const EIGHT = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, 1, 0], [0, -1, 0]];
export const stud = (k, o, r = 0.06, coat = LEAD) => { if (r > 0.12) return k.lump(o, [r, r, r], 1, coat, { detail: 1, base: -2 }); const e = k.moved?.(o) ?? o, L = k.lot(coat[0]), id = EIGHT.map((n) => L.v([e[0] + n[0] * r, e[1] + n[1] * r, e[2] + n[2] * r], n, coat[1], 1, e[0], e[1])); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; L.t(id[i], id[4], id[j]); L.t(id[i], id[j], id[5]); } };
// a row of them along a line, in the plane that looks along +v at angle a
export const studs = (k, A, B, step = 0.4, r = 0.05, coat) => { if (far(k)) return; const n = max(1, round(hypot(...sub(B, A)) / step)); for (let i = 0; i <= n; i++) stud(k, add(A, sub(B, A), i / n), r, coat); };

/* ---------- piers ---------- */
WORKS.pier = (k, p, a, h, w = 2.5, d = w, iron = false, y = 0) => {
  if (!iron) { const t = k.warp({ o: [p[0], 0, p[1]], scale: [1, 1, d / w], a }); IVORY.post(t, p, a, h, w, y); if (!far(k) && h > 7 && w > 1.7) lash(k, p, a, w, d, y + h * 0.3, y + h * 0.78); return; }
  // four angle irons and the plates between them, on a cast shoe bolted to a block of stone
  const f = min(0.5, h * 0.05), X = w * 0.4, Z = d * 0.4, foot = min(1.5, h * 0.14); k.box(p, w, d, y, f, C.stone, a); k.box(p, w * 0.94, d * 0.94, y + f, f * 0.5, F.black, a); k.slab(sq(p, w * 0.88, d * 0.88, a), y + f * 1.5, foot, RIVET, sq(p, w * 0.72, d * 0.72, a));
  const y0 = y + f * 1.5 + foot * 0.6, y1 = y + h - 0.5; k.box(p, w * 0.62, d * 0.62, y0, y1 - y0, RIVET, a); for (const s of S) for (const v of S) k.box(at(p, a, s * X * 0.86, v * Z * 0.86), w * 0.15, d * 0.15, y0, y1 - y0, F.black, a);
  // lattice on its four faces
  const n = max(2, round((y1 - y0) / (w * 0.95))); if (!far(k)) for (let i = 0; i < n; i++) { const e = y0 + ((y1 - y0) * i) / n, g = y0 + ((y1 - y0) * (i + 1)) / n; for (const v of S) { const z = v * Z * 0.92; k.trace(p, a, [[-X * 0.8, e], [X * 0.8, g]], 0.13, 0.07, LEAD, z, true); k.trace(p, a, [[X * 0.8, e], [-X * 0.8, g]], 0.13, 0.07, IRON, z, true); const q = at(p, a, 0, 0), x = v * X * 0.92; k.trace(q, a + PI / 2, [[-Z * 0.8, e], [Z * 0.8, g]], 0.13, 0.07, LEAD, -x, true); k.box(at(p, a, 0, z), w * 0.7, 0.1, g - 0.12, 0.24, F.lead, a); } }
  for (const [e, g, t] of [[0, 0.24, F.steel], [0.26, 0.16, F.black]]) k.box(p, w * (0.92 - e * 0.2), d * (0.92 - e * 0.2), y1 + e, g, t, a); k.box(p, w * 0.86, d * 0.86, y0 + (y1 - y0) * 0.34, 0.26, F.bronze, a); if (!far(k)) for (const s of S) for (const v of S) stud(k, P3(k, at(p, a, s * w * 0.4, v * d * 0.4), y + f * 1.55), 0.1);
};
const sq = (p, w, d, a) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => at(p, a, (x * w) / 2, (z * d) / 2));
export { sq };
// iron straps round a stone pier, with a down pipe between them
function lash(k, p, a, w, d, y0, y1) { for (const y of [y0, y1]) { k.box(p, w * 0.95, d * 0.95, y, 0.34, F.black, a); for (const v of S) for (const u of [-0.32, 0, 0.32]) stud(k, P3(k, at(p, a, u * w, v * d * 0.48), y + 0.17), 0.07, LEAD); } const s = pick(p[0], p[1]) < 0.5 ? 1 : -1, q = at(p, a, s * w * 0.5, d * 0.36); if (pick(p[1], p[0], 2) < 0.6) { k.tube([P3(k, q, y0 - 2.4), P3(k, q, y1 + 1.4)], 0.17, COPPER, { n: 8 }); for (const y of [y0 - 0.6, (y0 + y1) / 2, y1 + 0.6]) k.drum(q, 0.24, y, 0.22, F.brass, 10); } }
WORKS.course = (k, p, a, w, d, y, h = 0.64) => { k.box(p, w * 0.95, d * 0.95, y, h * 0.4, C.ash, a); k.box(p, w, d, y + h * 0.4, h * 0.6, C.chalk, a); };
WORKS.pinnacle = (k, p, a, y, w = 1.5, h = 4) => { if (pick(p[0], p[1], 9) < 0.16 && !far(k)) { k.box(p, w, w, y, h * 0.2, C.stone, a); k.lump(P3(k, p, y + h * 0.22), [w * 0.5, w * 0.4, w * 0.5], p[0], WALL, { detail: 2, base: -1 }); return; } IVORY.spike(k, p, y, h * 1.25, w * 0.86, a); };

/* ---------- arches ---------- */
// Stone, with a rib of black iron under it, held off by struts; or all of iron, a lattice bent to the curve
WORKS.lancet = (k, p, a, span, h, rise, d, col = F.stone) => {
  const l = at(p, a, -span / 2), r = at(p, a, span / 2), y = h - rise, w = min(0.95, span * 0.1), top = h + min(span * 0.1, 1.23) + w * 0.4, iron = col === F.black, pt = arcs(span / 2, rise, y, w), n = far(k) ? 6 : span > 7 ? 11 : 7;
  if (!iron) { IVORY.arc(k, l, r, y, rise, w, d * 1.05, top + 0.3); if (!far(k)) { for (const s of S) { k.trace(p, a, Array.from({ length: n + 1 }, (_, i) => pt(s, i / n, -0.24)), 0.2, d * 0.42, BLACK, 0, true); for (let i = 1; i < n; i += 2) { const [u, v] = pt(s, i / n, -0.1); stud(k, k.up(p, a, u, v, d * 0.24), 0.08); stud(k, k.up(p, a, u, v, -d * 0.24), 0.08); } } } }
  else for (const s of S) { const A = Array.from({ length: n + 1 }, (_, i) => pt(s, i / n, 0)), B = Array.from({ length: n + 1 }, (_, i) => pt(s, i / n, w * 1.05)); for (const v of S) { k.trace(p, a, A, 0.24, d * 0.3, BLACK, v * d * 0.32, true); k.trace(p, a, B, 0.2, d * 0.3, IRON, v * d * 0.32, true); for (let i = 0; i < n; i++) { k.trace(p, a, [A[i], B[i + 1]], 0.1, 0.09, LEAD, v * d * 0.32, true); k.trace(p, a, [B[i], A[i + 1]], 0.1, 0.09, LEAD, v * d * 0.32, true); } } for (let i = 1; i < n; i++) if (B[i][1] < top - 0.5) k.trace(p, a, [B[i], [B[i][0], top]], 0.14, d * 0.5, i % 2 ? IRON : LEAD, 0, true); }
  k.box(p, span + 0.1, d + 0.24, top + 0.1, 0.42, iron ? RIVET : C.ash, a); k.box(p, span + 0.1, d + 0.55, top + 0.52, 0.24, iron ? F.black : C.chalk, a); if (iron && !far(k)) for (const v of S) studs(k, k.up(p, a, -span / 2, top + 0.31, v * (d / 2 + 0.13)), k.up(p, a, span / 2, top + 0.31, v * (d / 2 + 0.13)), 0.55, 0.06);
  if (!iron && !far(k)) { const m = max(2, round(span / 1.5)); if (pick(k.part.x ?? 0, k.part.z ?? 0, 3) < 0.45) for (let i = 0; i < m; i++) { if (pick(i, p[0], p[1]) < 0.24) continue; k.box(at(p, a, ((i + 0.5) / m - 0.5) * span), (span / m) * 0.6, d * 0.66, top + 0.74, pick(i, p[1]) < 0.2 ? 0.4 : 0.95, C.stone, a); } if (span > 8 && pick(p[0], p[1], 4) < 0.5) IVORY.tracery(k, l, r, y, rise, 0.36, -30 + 30); }
};

/* ---------- girders ---------- */
WORKS.truss = (k, p, a, w, y, h = 1.8, d = 1.2) => {
  const n = max(2, round(w / (h * 1.1))), q = far(k), D = d * 0.42, t = min(0.3, h * 0.15); for (const v of S) { for (const e of [0, 1]) { k.box(at(p, a, 0, v * D), w, d * 0.16, y + e * (h - t), t, F.black, a); k.box(at(p, a, 0, v * D * 0.86), w, d * 0.3, y + (e ? h - 0.06 : 0), 0.07, F.lead, a); }
    for (let i = 0; i < n; i++) { const u = (i / n - 0.5) * w, e = ((i + 1) / n - 0.5) * w; k.trace(p, a, i % 2 ? [[u, y + t], [e, y + h - t]] : [[u, y + h - t], [e, y + t]], h * 0.1, 0.08, IRON, v * D, true); if (!q) { k.trace(p, a, i % 2 ? [[u, y + h - t], [e, y + t]] : [[u, y + t], [e, y + h - t]], h * 0.06, 0.05, c('iron', 'rust'), v * D, true); k.box(at(p, a, u, v * D), h * 0.1, 0.1, y, h, F.iron, a); const g = v * (D + d * 0.09); for (const z of [y + t / 2, y + h - t / 2]) stud(k, k.up(p, a, u, z, g), 0.07); } } }
  if (!q) for (let i = 0; i <= n; i++) k.box(at(p, a, (i / n - 0.5) * w), 0.14, d * 0.84, y + h - 0.2, 0.14, F.lead, a);
};
WORKS.plinth = (k, p, a, w, d, h = 1.15, col = F.iron, y = 0) => {
  if (far(k)) { k.box(p, w, d, y, h, col, a); return; } const m = k.coat(col)[0], iron = m === 'iron' || m === 'metal'; k.box(p, w, d, y, h * 0.26, C.stone, a); k.box(p, w * 0.95, d * 0.95, y + h * 0.26, h * 0.56, iron ? RIVET : C.stone, a); k.box(p, w * 0.98, d * 0.98, y + h * 0.82, h * 0.18, iron ? F.black : C.ash, a);
  if (h > 0.5) for (const s of S) { for (const [A, B] of [[[-w * 0.44, s * d * 0.485], [w * 0.44, s * d * 0.485]], [[s * w * 0.485, -d * 0.44], [s * w * 0.485, d * 0.44]]]) studs(k, P3(k, at(p, a, ...A), y + h * 0.91), P3(k, at(p, a, ...B), y + h * 0.91), 0.7, 0.055); }
};
// a ledge outside the hall: in the hall's own stone, on a rock that grows out of the cliff
WORKS.apron = (k, p, a, w, d, h = 5) => {
  k.box(p, w, d, -0.5, 0.5, C.ash, a); k.box(p, w * 0.97, d * 0.97, -1.7, 1.2, C.stone, a); k.box(p, w, d, -2.1, 0.4, F.iron, a);
  if (!far(k)) { k.slab(sq(p, w * 0.22, d * 0.22, a), -h - 24, h + 22, C.stone, sq(p, w * 0.95, d * 0.95, a)); return; }
  const n = 26, m = 7, R = (t) => { const cx = cos(t), sx = sin(t), e = (abs(cx) ** 5 + abs(sx) ** 5) ** -0.2; return [cx * e * w * 0.5, sx * e * d * 0.5]; }; k.sheet(Array.from({ length: m + 1 }, (_, i) => { const v = i / m; return loop(n, (t, j) => { const [u, z] = R(t), s = (1 - v) ** 0.7 * (0.86 + 0.28 * pick(i, j, p[0])) + 0.02, q = at(p, a, u * s, z * s); return [q[0], k.y - 2 - v * (h + 16) * (0.8 + 0.4 * pick(j, p[1])), q[1]]; }); }), c('rock'), { around: true, flip: true, uv: (i, j, q) => [q[0] + q[2], q[1]] });
};

/* ---------- chains, hooks, lamps ---------- */
const LINK = (k) => k.tube(loop(6, (t) => [cos(t + 0.52) * 0.36, sin(t + 0.52) * 0.66, 0]), 0.13, c('iron', 'lead', 1.05), { n: 3, closed: true });
WORKS.chain = (k, p, top, bottom, r = 0.12, a = 0) => { const L = top - bottom; if (L < 0.05) return; if (far(k)) { k.box(p, r * 1.6, r * 1.6, bottom, L, F.black, a); return; } const s = r * 2.1, n = max(1, round(L / s)), h = L / n; for (let i = 0; i < n; i++) stamp(k, 'foundry link', LINK, P3(k, p, bottom + (i + 0.5) * h), a + (i % 2) * (PI / 2), [r * 2, h / 0.98, r * 2]); };
export const run = (k, A, B, r = 0.12) => { const D = sub(B, A), L = hypot(...D), n = max(1, round(L / (r * 2.1))), a = Math.atan2(D[2], D[0]), t = Math.acos(max(-1, min(1, D[1] / L))); for (let i = 0; i < n; i++) stamp(k, 'foundry link', LINK, add(A, D, (i + 0.5) / n), a, [r * 2, L / n / 0.98, r * 2], { roll: -t }); };
WORKS.hook = (k, p, a, top, bottom) => {
  WORKS.chain(k, p, top, bottom + 1.7, 0.15, a); if (far(k)) return; const y = bottom + 0.75; for (const s of S) k.box(at(p, a, 0, s * 0.24), 0.8, 0.09, y, 1.15, F.black, a); k.spindle(k.up(p, a, 0, y + 0.62, -0.17), k.up(p, a, 0, y + 0.62, 0.17), [[0, 0], [0.42, 0], [0.34, 0.3], [0.34, 0.7], [0.42, 1], [0, 1]], BRONZE, { n: 14 }); k.box(p, 0.2, 0.5, y + 1.1, 0.3, F.brass, a);
  k.tube(Array.from({ length: 15 }, (_, i) => { const t = -0.5 + (i / 14) * 4.4; return k.up(p, a, -cos(t) * 0.5 + 0.0, bottom - sin(t) * 0.55, 0); }).reverse().concat([k.up(p, a, 0, y - 0.05, 0)]).map((q) => q), (t) => 0.06 + 0.1 * sin(PI * min(1, t * 1.15)), c('iron', 'lead', 1.2), { n: 7 });
};
WORKS.lamp = (k, p, a = 0, h = 5.5, base = 0) => {
  const r = min(h * 0.09, 0.62), y = base; k.box(p, r * 2.7, r * 2.7, y, 0.05 * h, C.ash, a); k.lathe(p, y + 0.05 * h, [[r * 1.15, 0], [r * 1.1, 0.03 * h], [r * 0.6, 0.07 * h], [r * 0.42, 0.13 * h], [r * 0.34, 0.5 * h], [r * 0.55, 0.52 * h], [r * 0.3, 0.55 * h], [r * 0.9, 0.61 * h], [r * 1.02, 0.63 * h]], BLACK, { n: 12, flute: 0.12, lobes: 12 });
  for (let i = 0; i < 6; i++) { const e = a + (i * TAU) / 6; k.beam([P3(k, at(p, e, r * 0.95), y + 0.66 * h), P3(k, at(p, e, r * 1.08), y + 0.87 * h)], 0.07, 0.07, BRASS, { plain: true }); }
  k.lathe(p, y + 0.68 * h, [[r * 0.7, 0], [r * 0.82, 0.17 * h]], c('ember', 'fire', 0.85), { n: 6, a }); k.lathe(p, y + 0.86 * h, [[r * 1.25, 0], [r * 1.2, 0.02 * h], [r * 0.7, 0.06 * h], [r * 0.3, 0.09 * h], [r * 0.12, 0.13 * h], [r * 0.02, 0.17 * h]], BLACK, { n: 6, a }); if (!far(k)) k.burn(P3(k, p, y + 0.77 * h), 0.95);
};
// one that hangs: an iron cage round a fire
export const lantern = (k, p, top, y, r = 0.55) => { WORKS.chain(k, p, top, y + r * 2.5, 0.09); k.lathe(p, y, [[0.05, 0], [r * 0.7, 0.08], [r * 0.86, r * 0.25], [r * 0.9, r * 0.35]], BLACK, { n: 6 }); k.lathe(p, y + r * 0.35, [[r * 0.66, 0], [r * 0.76, r * 1.2]], c('ember', 'fire', 0.85), { n: 6 }); for (let i = 0; i < 6; i++) { const q = polar(p, r * 0.9, i * 60 + 30); k.beam([P3(k, q, y + r * 0.3), P3(k, q, y + r * 1.6)], 0.06, 0.06, BRASS, { plain: true }); } k.lathe(p, y + r * 1.55, [[r * 1.12, 0], [r * 0.5, r * 0.6], [r * 0.1, r], [0.02, r * 1.05]], BLACK, { n: 6 }); if (!far(k)) k.burn(P3(k, p, y + r), 0.9); };
// the rail round a pit, or along a gangway
WORKS.rail = (k, p, q, y = 0, h = 1.16, a = angle(p, q)) => { const L = len(p, q), n = max(1, ceil(L / 1.9)); if (far(k)) { k.bar(p, q, 0.2, y + h - 0.2, 0.2, F.black); return; } k.bar(p, q, 0.26, y, 0.14, F.black); k.bar(p, q, 0.13, y + h * 0.55, 0.1, F.iron); k.bar(p, q, 0.22, y + h - 0.1, 0.13, F.lead); for (let i = 0; i <= n; i++) { const e = lerp(p, q, i / n); k.box(e, 0.2, 0.2, y, h + 0.06, F.black, a); k.lump(P3(k, e, y + h + 0.14), [0.13, 0.13, 0.13], 1, BRASS, { detail: 1, base: -2 }); } const m = ceil(L / 0.34); for (let i = 0; i < m; i++) k.box(lerp(p, q, (i + 0.5) / m), 0.055, 0.055, y + 0.12, h - 0.2, F.iron, a); };

/* ---------- plain shapes ---------- */
WORKS.rod = (k, p, q, y0, y1, w = 0.14, tone = F.bronze, d = w) => { const m = k.coat(tone); if (m[0] === 'ember' || max(w, d) > 0.9 || d > w * 1.7) return k.beam([P3(k, p, y0), P3(k, q, y1)], len(p, q) < 0.01 ? w : d, w, m, { up: len(p, q) < 0.01 ? [1, 0, 0] : [0, 1, 0], plain: far(k) }); k.tube([P3(k, p, y0), P3(k, q, y1)], max(w, d) / 2, m, { n: far(k) ? 5 : 8 }); };
WORKS.hoop = (k, p, y, r, w, d, tone = F.brass, a = 0, start = 0, end = 360, n = 40, lean = 0) => {
  const N = max(8, min(44, ceil(((end - start) / 360) * (12 + r * 8)))), closed = end - start > 359.9, R = r - w / 2, cl = cos(lean), sl = sin(lean); void n; if (r - w < 0.05 && !lean) { const O = Array.from({ length: closed ? N : N + 1 }, (_, i) => { const t = ((start + ((end - start) * i) / N) * PI) / 180; return [r * sin(t), y + r * cos(t)]; }); k.section(p, a, O, d, tone); return; }
  // a flat band keeps its square edges
  if (d > w * 1.5 && !lean) { const row = (rr, z) => Array.from({ length: N + 1 }, (_, i) => { const t = ((start + ((end - start) * i) / N) * PI) / 180; return k.up(p, a, rr * sin(t), y + rr * cos(t), z); }), A = row(r, d / 2), B = row(r, -d / 2), E = row(r - w, -d / 2), G = row(r - w, d / 2), m = k.coat(tone); for (const [u, v] of [[A, B], [B, E], [E, G], [G, A]]) k.sheet(u.map((q, i) => [q, v[i]]), m, { along: true, both: false, flip: false }); if (!closed) for (const i of [0, N]) k.polygon([A[i], B[i], E[i], G[i]], m), k.polygon([G[i], E[i], B[i], A[i]], m); return; }
  k.tube(Array.from({ length: closed ? N : N + 1 }, (_, i) => { const t = ((start + ((end - start) * i) / N) * PI) / 180, q = at(p, a, R * sin(t), R * cos(t) * sl); return [q[0], k.y + y + R * cos(t) * cl, q[1]]; }), w / 2, k.coat(tone), { n: 7, closed, wide: d > w * 1.6 ? min(3, d / w) : 1, face: lean ? undefined : [-sin(a), 0, cos(a)] });
};
WORKS.orb = (k, p, y, r, a = 0, tone = F.gold) => k.lathe(p, y - r, Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * PI; return [max(0.004, r * sin(t)), r - r * cos(t)]; }), k.coat(tone), { n: 14 });
// a spoked wheel with teeth
WORKS.wheel = (k, p, y, r, a = 0, teeth = 20, tone = F.brass) => { const m = k.coat(tone), P = (R, t, v) => k.up(p, a, R * cos(t), y + R * sin(t), v), d = r * 0.1; for (const R of [0.84, 0.2]) k.tube(loop(28, (t) => P(r * R, t, 0)), r * 0.075, m, { n: 6, closed: true, wide: 1.5, face: [-sin(a), 0, cos(a)] }); for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU; k.beam([P(r * 0.2, t, 0), P(r * 0.82, t, 0)], r * 0.08, d, m, { up: [-sin(a), 0, cos(a)], plain: true }); } for (let i = 0; i < teeth; i++) { const t = (i / teeth) * TAU; k.beam([P(r * 0.88, t, 0), P(r, t, 0)], r * 0.13, d * 1.6, m, { up: [-sin(a), 0, cos(a)], plain: true }); } k.spindle(P(0, 0, -d * 1.6), P(0, 0, d * 1.6), [[0, 0], [r * 0.13, 0], [r * 0.13, 1], [0, 1]], LEAD, { n: 12 }); };
// a pipe through points, with a collar at every joint
export const pipe = (k, P, r = 0.35, coat = COPPER, collar = BRASS) => { const Q = []; for (let i = 0; i < P.length; i++) { if (!i || i === P.length - 1) { Q.push(P[i]); continue; } const u = sub(P[i - 1], P[i]), v = sub(P[i + 1], P[i]), lu = hypot(...u), lv = hypot(...v), g = min(r * 2.6, lu * 0.45, lv * 0.45), A = add(P[i], u, g / lu), B = add(P[i], v, g / lv); for (let j = 0; j <= 4; j++) { const t = j / 4; Q.push([0, 1, 2].map((e) => A[e] * (1 - t) ** 2 + P[i][e] * 2 * t * (1 - t) + B[e] * t * t)); } } k.tube(Q, r, coat, { n: far(k) ? 6 : 10 }); if (far(k)) return; for (let i = 0; i < P.length - 1; i++) { const D = sub(P[i + 1], P[i]), L = hypot(...D), m = max(1, round(L / 3)); if (L < r * 6) continue; for (let j = 0; j < m; j++) { const o = add(P[i], D, (j + 0.5) / m), d = unit(D); k.spindle(add(o, d, -r * 0.35), add(o, d, r * 0.35), [[r, 0], [r * 1.32, 0], [r * 1.32, 1], [r, 1]], collar, { n: 10 }); } } };
void floor; void cross; void quad;
