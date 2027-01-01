// Floors that only one level has: the Footpath's run of ice, the slabs over the dead, the pilgrims' maze, the chequer of the Ice House, and what has
// melted near the last fire. Each is laid on the flags of a room whose middle has not been let down.
import { cutBy, smooth, toEdge, value } from '../../ivory/made/ground.js';
import { angle, at, c, len, lerp, pick, polar } from './bench.js';
import { compass, field, inset, mouthsOf, panel } from './ground.js';

const { min, max, round, ceil, floor, abs, cos, sin, PI, hypot } = Math, TAU = 2 * PI, S = [-1, 1];
const GOLD = c('inlaid', 'gold', 0.85), THIN = c('inlaid', 'brass', 0.8), KERB = c('inset', 'pale', 0.8);
const free = (k, q, r) => k.flats.every(([s, d]) => len(s, q) > d + r) && k.heavy.every(([x, z, h]) => hypot(x - q[0], z - q[1]) > h + r);
const dirs = (k, o) => mouthsOf(k).map((m) => ({ t: Math.atan2(m.p[1] - o[1], m.p[0] - o[0]), l: len(m.p, o), w: m.w, p: m.p })).sort((a, b) => a.t - b.t);
// how far a place is from the nearest way across the room
const offPath = (M, o, q) => min(99, ...M.map((m) => { const u = (q[0] - o[0]) * cos(m.t) + (q[1] - o[1]) * sin(m.t), t = max(0, min(m.l, u)); return hypot(q[0] - o[0] - cos(m.t) * t, q[1] - o[1] - sin(m.t) * t); }));

// one frozen stream from every bridge to the middle
function way(k, I, wind) {
  const o = [k.part.x, k.part.z], M = dirs(k, o), R = 5.4, blocked = k.flats.some(([s, d]) => len(s, o) < d + 2);
  for (let i = 0; i < M.length; i++) {
    const m = M[i], w = min(3, m.w - 1.9), q = (u, v) => at(o, m.t, u, v), B = inset(I, 0.5); let Q = [q(R + 0.5, -w), q(m.l + 3, -w), q(m.l + 3, w), q(R + 0.5, w)];
    for (const g of [1, -1]) { const n = M[(i + g + M.length) % M.length], gap = (((g * (n.t - m.t)) % TAU) + TAU) % TAU; if (M.length > 1 && gap < 2.4) { const e = m.t + (g * gap) / 2, nn = [-sin(e) * g, cos(e) * g]; Q = cutBy(Q, nn[0], nn[1], nn[0] * o[0] + nn[1] * o[1] - 0.3, true); } if (Q.length < 3) break; }
    if (Q.length < 3) continue; const s = B.reduce((t, a, j) => { const b = B[(j + 1) % B.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1; for (let j = 0; j < B.length && Q.length > 2; j++) { const a = B[j], b = B[(j + 1) % B.length], l = len(a, b) || 1, nx = ((b[1] - a[1]) / l) * s, nz = (-(b[0] - a[0]) / l) * s; Q = cutBy(Q, nx, nz, nx * a[0] + nz * a[1], true); }
    Q = Q.filter((r, j) => len(r, Q[(j + 1) % Q.length]) > 0.3); // a cut can leave the same corner twice
    if (Q.length > 2) { panel(k, Q, wind); for (let u = R + 5; u < m.l - 3; u += 7.5) if (free(k, q(u, 0), 1.4)) compass(k, q(u, 0), min(1.9, w - 0.7), { n: 8, rich: false, a: m.t * 57.3 }); }
  }
  if (!blocked) { panel(k, Array.from({ length: 8 }, (_, i) => polar(o, R, i * 45 + 22.5)), wind); compass(k, o, R * 0.72, { n: 8 }); }
}
// one worn sheet from end to end of the hall, along its length or across it, with a narrow strip of gilt stone on either hand
function runner(k, I, wind) {
  const o = [k.part.x, k.part.z], land = k.c.land[k.part.id] ?? {}, a = ((land.along ?? 0) * PI) / 180, w = land.wide ?? 3.6, R = k.part.bound, on = (u) => [-w - 1.2, 0, w + 1.2].every((v) => { const q = at(o, a, u, v); return k.c.lay.shapeOf(...q) === k.part && toEdge(I, ...q) > 0.9; }) && k.flats.every(([s, d]) => len(s, at(o, a, u)) > d + w); let u0 = 0, u1 = 0; while (u0 > -R && on(u0 - 0.5)) u0 -= 0.5; while (u1 < R && on(u1 + 0.5)) u1 += 0.5; if (u1 - u0 < 14) return way(k, I, wind);
  const q = (u, v) => at(o, a, u, v), L = u1 - u0, n = max(1, 2 * round((L / 15 - 1) / 2) + 1); for (let i = 0; i < n; i++) { const a0 = u0 + (L * i) / n + (i ? 0.3 : 0), a1 = u0 + (L * (i + 1)) / n - (i < n - 1 ? 0.3 : 0); panel(k, [q(a0, -w), q(a1, -w), q(a1, w), q(a0, w)], wind); }
  for (const s of S) { k.bar(q(u0, s * (w + 1)), q(u1, s * (w + 1)), 0.5, 0.012, 0.004, KERB); k.bar(q(u0, s * (w + 1.5)), q(u1, s * (w + 1.5)), 0.08, 0.014, 0.004, GOLD); for (let u = u0 + 3; u < u1 - 2; u += 6) if (free(k, q(u, s * (w + 3)), 1)) k.ring(q(u, s * (w + 2.7)), 0.7, 0.08, 0.012, 0.003, GOLD, 0, 360, 24); }
  compass(k, o, w * 0.86, { n: 8, a: a * 57.3 }); for (let u = 9; u < max(-u0, u1) - 3; u += 9) for (const s of S) if (s * u > u0 + 3 && s * u < u1 - 3 && free(k, q(s * u, 0), 2)) compass(k, q(s * u, 0), w * 0.5, { n: 6, rich: false, a: a * 57.3 });
}
// rows of slabs over the dead, worn, cracked across, a few gone under the snow. The ways over them are kept clear
function graves(k, I, wind) {
  const o = [k.part.x, k.part.z], M = dirs(k, o); let best = [0, 0]; for (let i = 0; i < I.length; i++) { const l = len(I[i], I[(i + 1) % I.length]); if (l > best[0] + 0.5) best = [l, angle(I[i], I[(i + 1) % I.length])]; } const a = best[1], R = k.part.bound;
  for (let u = -R; u < R; u += 2.35) for (let v = -R; v < R; v += 3.9) {
    const s = pick(u, v, o[0]), q = at(o, a, u + 0.3 * (s - 0.5), v + 0.4 * (pick(v, u) - 0.5)); if (toEdge(I, ...q) < 2 || !k.c.lay.shapeOf(...q) || offPath(M, o, q) < 2.7 || len(q, o) < 5.4 || !free(k, q, 0.9) || s < 0.13) continue;
    const e = a + 0.07 * (s - 0.5), w = 1.25 + 0.25 * pick(u, 2), l = 2.7 + 0.4 * pick(v, 3), P = (x, y) => at(q, e, x, y), tone = 0.5 + 0.55 * pick(s, 4), coat = c('inset', s > 0.6 ? 'pale' : 'worn', tone), y = 0.028, top = (x0, x1, y0, y1, dx = 0) => k.fan([P(x0 + dx, y0), P(x1 + dx, y0), P(x1 + dx, y1), P(x0 + dx, y1)].map((r) => [r[0], k.y + y, r[1]]), coat), split = pick(s, 9) < 0.3, h = (pick(s, 5) - 0.5) * 0.9;
    k.fan([P(-w / 2 - 0.07, -l / 2 - 0.07), P(w / 2 + 0.07, -l / 2 - 0.07), P(w / 2 + 0.07, l / 2 + 0.07), P(-w / 2 - 0.07, l / 2 + 0.07)].map((r) => [r[0], k.y + 0.012, r[1]]), c('inset', 'deep', 0.8)); if (split) { top(-w / 2, w / 2, -l / 2, h - 0.05); top(-w / 2, w / 2, h + 0.06, l / 2, 0.07); } else top(-w / 2, w / 2, -l / 2, l / 2);
    const line = (x0, y0, x1, y1, t = 0.05, m = THIN) => k.beam([[...P(x0, y0)].toSpliced(1, 0, k.y + y + 0.006), [...P(x1, y1)].toSpliced(1, 0, k.y + y + 0.006)], t, 0.01, m, { plain: true }), b = w / 2 - 0.15, d = l / 2 - 0.15, kind = floor(pick(s, 7) * 3);
    for (const g of S) { line(g * b, -d, g * b, d, 0.03); line(-b, g * d, b, g * d, 0.03); } if (kind === 2) k.ring(P(0, -d * 0.45), 0.34, 0.06, y + 0.002, 0.004, GOLD); const G1 = pick(s, 11) < 0.3 ? GOLD : c('inset', 'deep'); if (pick(s, 12) < 0.25) continue; line(0, -d * 0.82, 0, kind ? d * 0.1 : d * 0.55, 0.09, G1); line(-b * 0.62, -d * 0.45, b * 0.62, -d * 0.45, 0.09, G1); if (kind) for (let j = 0; j < 4; j++) line(-b * 0.7, d * (0.3 + 0.15 * j), b * (0.7 - 0.4 * pick(j, s)), d * (0.3 + 0.15 * j), 0.035, c('inset', 'deep'));
  }
  if (free(k, o, 4)) { k.ring(o, 4.5, 0.42, 0.01, 0.004, KERB); k.ring(o, 4.0, 0.07, 0.014, 0.004, GOLD); compass(k, o, 3.6, { n: 8 }); } void wind;
}
// the maze that is walked instead of the long road: eleven rings with one way in, and the last turn in its middle
function maze(k, I, wind) {
  const o = [k.part.x, k.part.z]; let R = min(17, toEdge(I, ...o) - 1.6); for (const [x, z, h] of k.heavy) R = min(R, hypot(x - o[0], z - o[1]) - h - 0.3); for (const [s, d] of k.flats) R = min(R, len(s, o) - d); if (R < 7) return way(k, I, wind);
  const n = max(5, min(10, round(R / 1.55))), g = R / (n + 2.6), r0 = 2.6 * g, W = min(0.34, g * 0.24);
  panel(k, Array.from({ length: 16 }, (_, i) => polar(o, r0 - W, i * 22.5)), wind); compass(k, o, r0 * 0.78, { n: 8 });
  for (let i = 0; i <= n; i++) { const r = r0 + i * g, t = [90, 270, 0, 180, 90, 0, 270, 180][(i * 3) % 8] + (i % 2 ? 14 : -14), d = ((g * 0.95) / r) * 57.3; if (i < n && i % 3 === 0) k.ring(o, r + g / 2, g - W * 1.6, 0.008, 0.004, ['pool', [0.15, 0.04, 0]], 0, 360, 72); if (i === n) k.ring(o, r, W * 1.5, 0.012, 0.004, KERB, 90 + d * 0.6, 450 - d * 0.6, 96); else k.ring(o, r, W, 0.012, 0.004, KERB, t + d / 2, t + 360 - d / 2, 72); k.ring(o, r - g / 2, 0.035, 0.01, 0.003, THIN, 0, 360, 72);
    if (i < n) for (const e of [t + d / 2 + 1, t + 180 + 30 * (pick(i, 3) - 0.5)]) { const A = polar(o, r, e), B = polar(o, r + g, e); k.bar(A, B, W, 0.012, 0.004, KERB); } }
  for (let i = 0; i < 72; i++) { const A = polar(o, R + 0.1, i * 5), q = polar(o, R + 0.5, i * 5); if (i % 2) k.ring(q, 0.22, 0.07, 0.012, 0.003, GOLD, 0, 360, 10); void A; } k.ring(o, R + 1, 0.09, 0.012, 0.003, GOLD, 0, 360, 96);
}
// a chequer of ice and stone, laid corner to corner
function tiles(k, I, wind) {
  const o = [k.part.x, k.part.z]; let best = [0, 0]; for (let i = 0; i < I.length; i++) { const l = len(I[i], I[(i + 1) % I.length]); if (l > best[0] + 0.5) best = [l, angle(I[i], I[(i + 1) % I.length])]; } const a = best[1] + PI / 4, g = 3.5, N = ceil(k.part.bound / g), big = free(k, o, 5) ? 1 : 0;
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
    const q = at(o, a, i * g, j * g), e = g / 2 - 0.1, P = [[-e, -e], [e, -e], [e, e], [-e, e]].map(([u, v]) => at(q, a, u, v)); if (P.some((r) => toEdge(I, ...r) < 0.9 || k.c.lay.shapeOf(...r) !== k.part) || !free(k, q, 0.6) || (big && max(abs(i), abs(j)) < 2)) continue;
    if ((i + j) % 2 === 0) { field(k, P, 'pool', { y: 0.012, size: 1.8, shade: (r) => 0.55 * smooth(0.7, 0, toEdge(P, ...r)), snow: (r) => max(0.8 * wind(r), 0.5 * smooth(0.5, 0, toEdge(P, ...r)) * value(r[0] / 2, r[1] / 2, 3)) }); } else { k.ring(q, 0.5, 0.05, 0.012, 0.003, GOLD, 0, 360, 20); for (let s = 0; s < 4; s++) k.bar(at(q, a + (s * PI) / 2, 0.5), at(q, a + (s * PI) / 2, 1.25), 0.05, 0.012, 0.003, THIN); }
    for (let s = 0; s < 4; s++) k.bar(P[s], P[(s + 1) % 4], 0.1, 0.014, 0.003, (i + j) % 2 ? KERB : THIN);
  }
  if (big) { const e = g * 1.5 - 0.1; panel(k, [[-e, -e], [e, -e], [e, e], [-e, e]].map(([u, v]) => at(o, a, u, v)), wind); compass(k, o, e * 0.82, { n: 8 }); }
}
// what came down out of the pipes ran together over the floor and froze as it ran: one sheet with tongues, and the lines it left as it fell back
function flood(k, I, wind) {
  const o = [k.part.x, k.part.z], L = k.lot('pool'), n = 120, m = 12, R = toEdge(I, ...o), free1 = (q) => k.flats.every(([s, d]) => len(s, q) > d + 0.4) && k.heavy.every(([x, z, h]) => hypot(x - q[0], z - q[1]) > h + 0.3), reach = Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, want = R * (0.56 + 0.1 * sin(t * 3 + 1) + 0.34 * max(0, sin(t * 7 + 0.6)) ** 3 + 0.05 * sin(t * 13)); let r = 6; while (r < min(want, R - 1.6) && free1([o[0] + cos(t) * r, o[1] + sin(t) * r])) r += 0.4; return r; }), edge = reach.map((r, j) => (reach[(j + n - 1) % n] + 2 * r + reach[(j + 1) % n]) / 4), spot = (f, j) => { const t = (j / n) * TAU, g = edge[j % n] * f; return [o[0] + cos(t) * g, o[1] + sin(t) * g]; };
  const id = Array.from({ length: m + 1 }, (_, e) => Array.from({ length: n }, (_, j) => { const f = e / m, p = spot(f, j); return L.v([p[0], k.y + 0.012, p[1]], [0, 1, 0], [0.7 * smooth(0.8, 1, f), 0.55 * wind(p) * smooth(0.3, 0.9, f), 0], 1, ...p); })); for (let e = 0; e < m; e++) for (let j = 0; j < n; j++) { const g = (j + 1) % n; L.t(id[e][j], id[e + 1][g], id[e + 1][j]); L.t(id[e][j], id[e][g], id[e + 1][g]); }
  for (const [f, w, coat] of [[1.02, 0.6, c('rime', 'lit', 0.9)], [1.0, 0.12, c('inset', 'deep', 0.7)], [0.9, 0.16, c('rime', 'lit', 0.6)], [0.78, 0.1, c('rime', 'lit', 0.5)]]) k.sheet(Array.from({ length: n + 1 }, (_, j) => S.map((s) => { const p = spot(f + (s * w * (0.5 + pick(j % n, f))) / (2 * edge[j % n]), j); return [p[0], k.y + 0.018, p[1]]; })), coat, { both: true, uv: (x, y, e) => [e[0], e[2]] });
  for (let i = 0; i < 40; i++) { const j = floor(pick(i, 3) * n), p = spot(1.01, j); if (free1([p[0], p[1]]) && dirs(k, o).every((d) => len(d.p, p) > d.w + 2)) k.lump([p[0], k.y, p[1]], [0.4 + 0.5 * pick(i, 5), 0.16 + 0.24 * pick(i, 6), 0.4 + 0.3 * pick(i, 7)], i, c('ice', 'frost'), { detail: 2, base: -0.3, rough: 0.1 }); }
  compass(k, o, 8.5, { n: 12 }); if (!k.c.lay.ice && (k.part.main || k.part.boss)) k.c.lay.ice = { level: k.y + 0.013 };
}
// pools with no edge cut for them: the floor has thawed there, and frozen again, and thawed
function melt(k, I, wind) {
  const o = [k.part.x, k.part.z], L = k.lot('pool'), got = []; for (let i = 0; i < 90 && got.length < 14; i++) {
    const q = polar(o, k.part.bound * 0.8 * pick(i, o[0]) ** 0.7, 360 * pick(i, o[1], 2)); let r = min(i < 12 ? 8 : 5, (i < 12 ? 5 : 2.2) + 5 * pick(i, 5), toEdge(I, ...q) - 1); if (k.c.lay.shapeOf(...q) !== k.part) continue; for (const [s, d] of k.flats) r = min(r, len(s, q) - d); for (const [e, d] of got) r = min(r, len(e, q) - d - 0.6); if (r < 1.9) continue; got.push([q, r]);
    const n = 44, m = 6, edge = (t) => r * (0.74 + 0.14 * sin(t * 2 + i) + 0.07 * sin(t * 3 + i * 2) + 0.05 * sin(t * 7 + i)), at2 = (f, j) => { const t = (j / n) * TAU, g = edge(t) * f; return [q[0] + cos(t) * g, q[1] + sin(t) * g]; }, id = Array.from({ length: m + 1 }, (_, e) => Array.from({ length: n }, (_, j) => { const f = e / m, p = at2(f, j); return L.v([p[0], k.y + 0.012, p[1]], [0, 1, 0], [0.9 * smooth(0.72, 1, f), 0.5 * wind(p) * (1 - f), 0], 1, ...p); }));
    for (let e = 0; e < m; e++) for (let j = 0; j < n; j++) { const g = (j + 1) % n; L.t(id[e][j], id[e + 1][g], id[e + 1][j]); L.t(id[e][j], id[e][g], id[e + 1][g]); }
    for (const [f, w, coat] of [[1.03, 0.34, c('rime', 'lit', 0.7)], [1.0, 0.1, c('inset', 'deep', 0.7)]]) k.sheet(Array.from({ length: n + 1 }, (_, j) => S.map((s) => { const p = at2(f + (s * w * (0.6 + 0.8 * pick(j % n, i))) / (2 * r), j); return [p[0], k.y + 0.018, p[1]]; })), coat, { both: true, uv: (x, y, e) => [e[0], e[2]] });
    if (r > 3) compass(k, q, r * 0.44, { n: 6, rich: r > 4.5 });
  }
}
export const PATHS = { way, runner, flood, graves, maze, tiles, melt };
void ceil; void lerp;
