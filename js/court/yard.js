// Builds a painted stage of the Court of Hours from its plan. Every stage has a file of its own in js/court/stages: plan(o) says where its
// floors lie and what camera it was painted with, build(c) puts things on them with what is here. Heights are metres in the world everywhere.
// Things are placed either in the world, or by the pixel of the painting at which they are seen (2576 x 1449): see stand, afar and pix.
import { T, TAU, rng } from '../gfx.js';
import { blocksSight } from '../realm_stone.js';
import { boundary, outlines } from '../hall_edges.js';
import { ways } from '../hall_plan.js';
import { Kit, place, block, slab, sweep, plan, plate, arc, tube, bar, leaf, chain, soot, tint, cutting, times, strip } from '../hours/carve.js';
import { MOULD, collar } from '../hours/parts.js';
import { S, yardMat, rockMat } from './stone.js';
import * as parts from './parts.js';
import { shrink, depthIn, ngon, boxOf, cut } from './plan.js';
import { banks } from '../sky.js';
import { flagstones, lay, sheets, scribe, material, FLAG } from './floor.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, round, sqrt } = Math;
export const H = PI / 2, SIDES = [-1, 1];
export { S, scribe, FLAG };

export { shrink, depthIn, ngon, boxOf, cut } from './plan.js';

export function yard(w) {
  cutting(w.rich);
  const { P, B, seed } = w.lay, at = w.lay.view?.shot, R = rng(seed * 97), K = new Kit(), rock = new Kit(), mat = yardMat(), stony = rockMat(), shapes = new Map(), spots = new Map(), floors = [], own = [], dim = [];

  /* ---------- models ---------- */
  const custom = {};
  // def: a model that only this stage has. name:a:b calls it with numbers
  const def = (name, fn) => { custom[name] = fn; };
  function shape(kind) {
    let s = shapes.get(kind); if (s) return s;
    const [name, ...a] = kind.split(':'), fn = custom[name] ?? parts[name]; if (!fn) throw Error('No such model: ' + kind);
    const Q = fn(...a.map((v) => (v === '' || isNaN(v) ? v || undefined : +v))); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < Q.pos.length; i++) { const k = i % 3; lo[k] = min(lo[k], Q.pos[i]); hi[k] = max(hi[k], Q.pos[i]); }
    const size = hi.map((v, i) => v - lo[i]), big = max(...size); soot(Q, { cell: max(0.1, min(0.4, big / 40)), ground: lo[1] < -0.3 ? -99 : 0 });
    shapes.set(kind, (s = { g: Q.build(), size, lo, hi, tris: Q.idx.length / 3 })); return s;
  }
  // k: a number for all three directions, or [x, y, z]
  function put(kind, x, y, z, yaw = 0, k = 1, rx = 0, rz = 0) { shape(kind); if (!spots.has(kind)) spots.set(kind, []); spots.get(kind).push(place(x, y, z, yaw, k, rx, rz)); }
  // Something that moves: f(mesh, t) is called on every frame; it stands at x, y, z to begin with
  function moving(kind, x, y, z, yaw, k, f) { const m = new T.Mesh(shape(kind).g, mat), G = new T.Group(); m.castShadow = m.receiveShadow = true; G.add(m); G.position.set(x, y, z); G.rotation.y = yaw; G.scale.setScalar(k); w.g.add(G); w.anim.push((t) => f(m, t)); return G; }
  // a wheel upright on its axle, turning. speed: radians a second
  const spin = (kind, x, y, z, yaw = 0, k = 1, speed = 0.12, phase = 0) => moving(kind, x, y, z, yaw, k, (m, t) => { m.rotation.z = phase + t * speed; });
  const solid = (x, z, r, h = 0) => { if (r) w.solids.push({ x, z, r }); if (h) blocksSight(w, x, z, max(r, 0.6), h); };
  const shadeAt = (x, y, z, r, a = 0.5) => dim.push([x, y, z, r, a]);

  /* ---------- by the painting ---------- */
  const pix = (u, v, y = 0) => at.floor(u, v, y);
  const facing = (x, z) => atan2(at.eye.x - x, at.eye.z - z);
  // a thing with its foot at pixel (u, v) on a floor y high, and its top at row `top`. yaw: 0 towards the south of the plan; 'eye' turns it to the painter
  function stand(kind, u, v, { y = 0, top, k = 1, yaw = 0, solid: r = 0, sink = 0, shade = 0.55 } = {}) {
    const [x, z] = pix(u, v, y), s = shape(kind); if (top !== undefined) k = (at.height(x, z, top) - y) / s.hi[1]; if (yaw === 'eye') yaw = facing(x, z);
    put(kind, x, y - sink, z, yaw, k); const f = max(s.size[0], s.size[2]) * k; if (r) solid(x, z, r === true ? f * 0.42 : r, s.hi[1] * k); if (shade) shadeAt(x, y, z, f * 0.75, shade); return { x, y, z, k, yaw };
  }
  // the same past the floor: `off` metres in front of the eye, its foot at row v
  function afar(kind, u, v, off, { top, k = 1, yaw = 0 } = {}) { const [x, z] = at.away(u, off), y = at.height(x, z, v), s = shape(kind); if (top !== undefined) k = (at.height(x, z, top) - y) / s.hi[1]; if (yaw === 'eye') yaw = facing(x, z); put(kind, x, y, z, yaw, k); return { x, y, z, k, yaw }; }

  /* ---------- edges ---------- */
  const seen = [], once = (x, y, z, d = 0.7) => { if (seen.some((s) => hypot(s[0] - x, s[1] - y, s[2] - z) < d)) return false; seen.push([x, y, z]); return true; };
  // An edge from a to b, [x, z] each, with the floor on its right hand as one looks along it on the plan: at(u, v), u from its middle, v out over the drop
  function line(a, b, y = 0) { const dx = b[0] - a[0], dz = b[1] - a[1], L = hypot(dx, dz) || 1e-6, t = [dx / L, dz / L], n = [t[1], -t[0]], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; return { a, b, y, L, t, n, x: mx, z: mz, yaw: -atan2(dz, dx), at: (u, v = 0) => [mx + t[0] * u + n[0] * v, mz + t[1] * u + n[1] * v] }; }
  const part = (e, from, to, v = 0) => line(e.at(from, v), e.at(to, v), e.y);
  // A balustrade along an edge. torn: how much of it is broken, 0..1. every: metres between its posts. gaps: [[from, to], ...] in metres from the edge's middle
  function rail(e, { torn = 0.12, every = 5.5, v = -0.32, ends = true, k = 1, gaps = [], posts = 'post' } = {}) {
    const cut = [...gaps].sort((p, q) => p[0] - q[0]), runs = []; let u = -e.L / 2; for (const [p, q] of [...cut, [e.L / 2, e.L / 2]]) { if (p - u > 0.7) runs.push([u, min(p, e.L / 2)]); u = max(u, q); }
    for (const [p, q] of runs) {
      const n = max(1, round((q - p) / every)); for (let i = 0; i <= n; i++) { if (!ends && (i === 0 || i === n)) continue; const [x, z] = e.at(p + ((q - p) * i) / n, v); if (once(x, e.y, z)) put(posts, x, e.y, z, e.yaw, k); }
      for (let i = 0; i < n; i++) { const a = p + ((q - p) * i) / n + 0.26 * k, l = (q - p) / n - 0.52 * k, m = max(1, round(l / (2 * k))); if (l < 0.4) continue; for (let j = 0; j < m; j++) { const s = R() < torn ? (R() < 0.6 ? ':1' : ':2') : '', [x, z] = e.at(a + ((j + 0.5) * l) / m, v); put('rail' + s, x, e.y, z, e.yaw + (R() < 0.5 ? PI : 0), [l / m / 2, k, k]); } }
      const [x, z] = e.at((p + q) / 2, v); shadeLine(e.at(p, v - 0.25), e.at(q, v - 0.25), e.y);
    }
  }
  const strips = []; const shadeLine = (a, b, y, r = 0.9, d = 0.5) => strips.push([a, b, y, r, d]);
  // a balustrade that goes down beside a flight: from [x, z] at height ya to another at yb
  function slope(a, b, ya, yb, { posts = true, k = 1 } = {}) {
    const L = hypot(b[0] - a[0], b[1] - a[1]), yaw = -atan2(b[1] - a[1], b[0] - a[0]), n = max(1, round(L / 0.42)), p = (t, h) => [a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t + h * k, a[1] + (b[1] - a[1]) * t], one = parts.oneBaluster();
    for (let i = 0; i < n; i++) K.put(one, place(...p((i + 0.5) / n, 0.18), yaw, k)); for (const [h, wide, tall, m] of [[0.09, 0.36, 0.19, S.stone], [0.92, 0.36, 0.08, S.stone], [0.99, 0.46, 0.11, S.pale]]) sweep(K, [p(0, h), p(1, h)].map((o) => ({ o, x: [sin(yaw), 0, cos(yaw)], y: [0, 1, 0] })), bar(wide * k, tall * k, 0.03), m);
    if (posts) for (const [q, y] of [[a, ya], [b, yb]]) if (once(q[0], y, q[1])) put('post', q[0], y, q[1], yaw, k);
  }
  const profile = (d) => [[-0.5, 0], [d + 0.16, 0], [d + 0.16, -0.16], [d + 0.06, -0.26], [d + 0.02, -0.44], [d - 0.12, -0.52], [d - 0.12, -1.0], [d, -1.06], [d, -1.2], [d - 0.14, -1.32], [-0.5, -1.32]];
  // what is seen under an edge: a cornice, a frieze and so many metres of wall. bronze: a frieze of leafwork
  function skirt(e, { deep = 3, d = 0.24, bronze = false, buttress = 0, m = S.wall } = {}) {
    const F = [e.at(e.L / 2 + 0.05), e.at(-e.L / 2 - 0.05)], run = [0, 1].map((i) => ({ o: [F[i][0], e.y - 0.015, F[i][1]], x: [e.n[0], 0, e.n[1]], y: [0, 1, 0] })); sweep(K, run, profile(d), S.stone);
    if (deep > 1.3) { const [x, z] = e.at(0, -0.35), Q = new Kit(); block(Q, [0, -(deep - 1.3) / 2 - 1.3, 0], [e.L + 0.1, deep - 1.3, 0.9], m, { b: 0.02 }); K.put(Q, place(x, e.y, z, e.yaw)); }
    if (bronze) for (let i = 0, n = max(1, round(e.L / 1.1)); i < n; i++) { const [x, z] = e.at(((i + 0.5) / n - 0.5) * e.L, d - 0.1); put('frieze', x, e.y - 0.76, z, e.yaw + PI, [e.L / n, 1, 1]); }
    if (buttress) for (let i = 0, n = max(1, round(e.L / buttress)); i <= n; i++) { const [x, z] = e.at((i / n - 0.5) * e.L, 0.1); if (once(x, e.y - 3, z, 0.9)) put('buttress:' + max(2, round(deep)), x, e.y - 1.0, z, e.yaw + PI); }
  }
  def('frieze', () => { const Q = new Kit(); block(Q, [0, 0, 0], [0.98, 0.4, 0.06], S.dark, { b: 0.01 }); for (const s of SIDES) strip(Q, times(9, (i) => { const a = (i / 8) * TAU * 1.05; return [s * (0.24 - 0.17 * (1 - i / 11) * cos(a)), 0.15 * (1 - i / 11) * sin(a), 0.03]; }), 0.05, 0.03, S.brass, [0, 0, 1]); block(Q, [0, 0, 0.04], [0.09, 0.3, 0.04], S.brass, { b: 0.01 }); return Q; });
  def('buttress', (h) => { const Q = new Kit(); slab(Q, 0, -h, 0, 0.95, h, 0.9, S.stone, { b: 0.05 }); collar(Q, 0, -0.3, 0, 0.95, 0.9, MOULD.cap(0.3, 0.14), S.pale); slab(Q, 0, -h, 0.1, 1.25, h * 0.4, 1.0, S.stone, { b: 0.1 }); return Q; });
  // Arches from bay to bay along a line of points (a wall of them stands where the points are). bays: how many. look(i, n), fill(i, n): see bay in parts.js
  function arcade(pts, y, { h = 6.4, look = () => 0, fill = () => 1, face = 1, solid: s = true } = {}) {
    for (let i = 0; i + 1 < pts.length; i++) { const e = line(pts[i], pts[i + 1], y), [x, z] = e.at(0); put(`bay:3:${h}:${look(i, pts.length - 1)}:${fill(i, pts.length - 1)}`, x, y, z, e.yaw + (face > 0 ? 0 : PI), [e.L / 3, 1, 1]); shadeLine(e.at(-e.L / 2, -0.4), e.at(e.L / 2, -0.4), y, 1.4); if (s) for (const u of [-0.5, 0, 0.5]) solid(...e.at(u * e.L), 0.55, h); }
  }
  // n + 1 points on an arc round (x, z), from angle a0 to a1, clockwise from north, in degrees
  const onArc = (r, a0, a1, n, x = 0, z = 0) => times(n + 1, (i) => { const a = ((a0 + ((a1 - a0) * i) / n) * PI) / 180; return [x + sin(a) * r, z - cos(a) * r]; });

  /* ---------- floors ---------- */
  const roomP = P.map((p) => p.hull.map((h) => [p.x + h.nx * h.d + h.nz * h.lo, p.z + h.nz * h.d - h.nx * h.lo]).reverse());
  const pieces = new Map(), piece = (m, l) => { if (!pieces.has(m)) pieces.set(m, []); pieces.get(m).push(l); };
  // A floor of the common flags, or of a painting: paper = { m, size, at, turn }
  const floor = (Q, y, paper) => piece(paper?.m ?? flagstones(), lay(Q, y, paper));
  // f(scribe) paints it. px: how fine
  function painted(size, f, { seed: s = seed, px = w.rich ? 2560 : 1280, at: a = [0, 0], turn = 0 } = {}) { const q = scribe(size, s, px); f(q); const m = material(q.c.canvas, 'main' + own.length); own.push(m); return { m, size, at: a, turn }; }
  // steps down all round into a sunk floor: from the outline Q, height y0, to y1, over run metres
  function stepsIn(Q, y0, y1, run, n = 3) {
    const N = Q.length; for (let i = 0; i < n; i++) { const t = run / n, A = shrink(Q, i * t), C = shrink(Q, (i + 1) * t + 0.03), y = y0 - ((y0 - y1) * (i + 1)) / n, h = (y0 - y1) / n;
      if (i < n) for (let j = 0; j < N; j++) { const k = (j + 1) % N, l = hypot(A[k][0] - A[j][0], A[k][1] - A[j][1]), m = max(1, round(l / 2.1)); leaf(K, [[A[j][0], y - 0.012, A[j][1]], [A[k][0], y - 0.012, A[k][1]], [C[k][0], y - 0.012, C[k][1]], [C[j][0], y - 0.012, C[j][1]]].reverse(), S.shade, 0.6); leaf(K, [[A[j][0], y + h, A[j][1]], [A[k][0], y + h, A[k][1]], [A[k][0], y - 0.02, A[k][1]], [A[j][0], y - 0.02, A[j][1]]].reverse(), S.shade, 0.6); for (let q = 0; q < m; q++) { const f = (p, s, b) => [p[0] + (s[0] - p[0]) * b, p[1] + (s[1] - p[1]) * b], g = 0.011 / l, a0 = f(A[j], A[k], q / m + g), a1 = f(A[j], A[k], (q + 1) / m - g), c0 = f(C[j], C[k], q / m + g), c1 = f(C[j], C[k], (q + 1) / m - g), tone = R(0.92, 1.06); leaf(K, [[a0[0], y + 0.002, a0[1]], [a1[0], y + 0.002, a1[1]], [c1[0], y + 0.002, c1[1]], [c0[0], y + 0.002, c0[1]]].reverse(), S.pale, tone); leaf(K, [[a0[0], y + h, a0[1]], [a1[0], y + h, a1[1]], [a1[0], y, a1[1]], [a0[0], y, a0[1]]].reverse(), S.shade, tone); } } }
  }
  // a straight flight between two edges of floor: from the middle of its head to the middle of its foot, 2 * half wide
  function flight(a, b, ya, yb, half, { rails = true, n = max(2, round(abs(ya - yb) / 0.17)), deep = 3, k = 1 } = {}) {
    const [hi, lo, y1, y0] = ya > yb ? [a, b, ya, yb] : [b, a, yb, ya], L = hypot(lo[0] - hi[0], lo[1] - hi[1]), d = [(lo[0] - hi[0]) / L, (lo[1] - hi[1]) / L], yaw = atan2(d[0], d[1]), t = L / n, h = (y1 - y0) / n;
    for (let i = 0; i < n; i++) { const top = y1 - (i + 1) * h, s = (i + 0.5) * t, m = max(1, round(half / 1.3)); if (i === n - 1) continue; for (let j = 0; j < m; j++) { const Q = new Kit(); block(Q, [-half + ((j + 0.5) * 2 * half) / m, top - 0.3, 0.02], [(2 * half) / m - 0.012, 0.6, t + 0.05], S.pale, { b: 0.025, tone: R(0.92, 1.05) }); K.put(Q, place(hi[0] + d[0] * s, 0, hi[1] + d[1] * s, yaw)); } }
    { const Q = new Kit(); block(Q, [0, y1 - 0.304, -0.14], [2 * half, 0.6, 0.34], S.pale, { b: 0.03 }); K.put(Q, place(hi[0], 0, hi[1], yaw)); }
    const Q = new Kit(); plate(Q, [[0, y1 - 0.3], [L, y0 - 0.3], [L, y0 - deep], [0, y0 - deep]], -half - 0.32, half + 0.32, S.wall, { b: 0.03 }); K.put(Q, place(hi[0], 0, hi[1], yaw - H));
    if (rails) for (const s of SIDES) { const o = [d[1] * s * (half - 0.1 + 0.32), -d[0] * s * (half - 0.1 + 0.32)], A = [hi[0] + o[0], hi[1] + o[1]], C = [lo[0] + o[0], lo[1] + o[1]]; const G = new Kit(); plate(G, [[0, y1], [L, y0], [L, y0 - 0.7], [0, y1 - 0.7]], -0.3, 0.3, S.stone, { b: 0.04 }); K.put(G, place(A[0], 0, A[1], yaw - H)); slope(A, C, y1, y0, { k }); }
  }

  /* ---------- rock ---------- */
  const tri3 = (Q, a, b, c, n, col) => { for (const p of [a, b, c]) { Q.pos.push(...p); Q.nor.push(...n); Q.col.push(...col); Q.uv.push(0.5, 0.5); Q.sw.push(0); } const i = Q.n - 3; Q.idx.push(i, i + 1, i + 2); };
  function facet(Q, a, b, c, out, col) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = hypot(...n) || 1; n = n.map((q) => q / l); const m = [(a[0] + b[0] + c[0]) / 3 - out[0], (a[1] + b[1] + c[1]) / 3 - out[1], (a[2] + b[2] + c[2]) / 3 - out[2]]; if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) tri3(Q, a, c, b, n.map((q) => -q), col); else tri3(Q, a, b, c, n, col); }
  // one split piece: r wide, h high, its head at y; it leans in as it goes down
  function shard(x, y, z, r, h, tone, foot = 0.45, inx = 0, inz = 0) {
    const n = 6, a0 = R(TAU), rows = [[0, 0.82, R(-0.12, 0.12)], [-0.12 - R(0.1), 1, 0], [-R(0.45, 0.65), R(0.78, 0.98), 0], [-1, foot, 0]].map(([t, k], i) => times(n, (j) => { const a = a0 + (j / n) * TAU, q = r * k * (1 + 0.24 * sin(j * 2.4 + a0 * 7)) ; return [x + sin(a) * q - inx * t * h, y + t * h + (i === 0 ? R(-0.1, 0.1) * r : i === 3 ? R(-0.25, 0.25) * h : R(-0.05, 0.05) * h), z + cos(a) * q - inz * t * h]; })), mid = [x + inx * h * 0.5, y - h * 0.5, z + inz * h * 0.5], c = (k) => [0.37 * tone * k, 0.325 * tone * k, 0.27 * tone * k];
    for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, q = c([1.1, 1, 0.8][i]); facet(rock, rows[i][j], rows[i][k], rows[i + 1][k], mid, q); facet(rock, rows[i][j], rows[i + 1][k], rows[i + 1][j], mid, q); }
    for (let j = 1; j < n - 1; j++) { facet(rock, rows[0][0], rows[0][j], rows[0][j + 1], mid, c(1.25)); facet(rock, rows[3][0], rows[3][j], rows[3][j + 1], mid, c(0.5)); }
  }
  // The cliff under an outline: split columns of rock that draw together as they go down. point: 0 as wide at its foot as above, 1 it ends in a point
  function cliff(Q, y, depth, { big = 2.4, point = 0.8, out = 0, top = 0.2 } = {}) {
    const n = Q.length, m = Q.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]), rows = max(2, round(depth / (big * 1.5))), f = (t) => 1 - point * t ** 1.5;
    const ring = []; for (let i = 0; i < n; i++) { const [x, z] = Q[i], [u, v] = Q[(i + 1) % n], l = hypot(u - x, v - z), k = max(1, round(l / (big * 0.85))); for (let j = 0; j < k; j++) ring.push([x + ((u - x) * (j + 0.5)) / k, z + ((v - z) * (j + 0.5)) / k]); }
    for (let j = 0; j < rows; j++) { const t = j / rows, q = f(t), step = max(1, round(1 / max(0.35, q))); ring.forEach(([x, z], i) => { if (i % step) return; const d = hypot(x - m[0], z - m[1]) || 1, inn = max(0, (q * d - big * 0.55 + out + R(-0.35, 0.3) * big) / d), r = big * R(0.55, 0.95) * (0.6 + 0.4 * q), g = [(x - m[0]) / d, (z - m[1]) / d], lean = -(point * 0.75 * d * max(0.2, t)) / depth; shard(m[0] + (x - m[0]) * inn, y - top - t * depth + R(-0.25, 0.2) * big * (j > 0), m[1] + (z - m[1]) * inn, r, (depth / rows) * R(1.1, 1.75), R(0.6, 1.25) * (1 - 0.22 * t), R(0.4, 0.75), g[0] * lean, g[1] * lean); }); }
    const N = 7, c = [0.1, 0.09, 0.08], lv = times(N + 1, (i) => { const t = i / N, q = max(0.03, f(t)); return Q.map(([x, z]) => { const d = hypot(x - m[0], z - m[1]) || 1, k = max(0.02, (q * d - big * 0.75 + out) / d); return [m[0] + (x - m[0]) * k, y - top - 0.3 - t * depth, m[1] + (z - m[1]) * k]; }); });
    for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, o = [m[0], lv[i][0][1], m[1]]; facet(rock, lv[i][j], lv[i][k], lv[i + 1][k], o, c); facet(rock, lv[i][j], lv[i + 1][k], lv[i + 1][j], o, c); }
    if (point > 0.7) shard(m[0], y - depth * 0.82, m[1], big * 0.9, depth * 0.42, 0.7, 0.12);
  }
  // a rock that hangs in the air by itself, with grass on it. r: across its head / 2
  function isle(x, y, z, r, { deep = r * 2, squash = 1, yaw = 0, big = max(0.5, r * 0.3), grass = true } = {}) { const Q = times(11, (i) => { const a = (i / 11) * TAU, q = r * R(0.82, 1.1), u = sin(a) * q, v = -cos(a) * q * squash; return [x + u * cos(yaw) + v * sin(yaw), z - u * sin(yaw) + v * cos(yaw)]; }); cliff(Q, y, deep, { big, point: 0.92, out: big * 0.3, top: 0 }); for (let i = 0; i < 11; i++) { const a = Q[i], b = Q[(i + 1) % 11]; tri3(rock, [x, y + 0.12 * big, z], [b[0], y - big * 0.1, b[1]], [a[0], y - big * 0.1, a[1]], [0, 1, 0], grass ? [0.2, 0.2, 0.1] : [0.3, 0.27, 0.23]); } }
  const isleAt = (u, v, off, across, o) => { const [x, z] = at.away(u, off), y = at.height(x, z, v), r = (across * at.metre(x, z)) / 2; isle(x, y, z, r, o); return { x, y, z, r }; }; // by the painting: its head at pixel (u, v), `across` pixels wide
  // roots that hang out of the rock
  function roots(x, y, z, n = 5, l = 4, yaw = 0) { for (let i = 0; i < n; i++) { const a = yaw + R(-1, 1), L = l * R(0.5, 1.2), q = R(-1, 1), P = [[x, y, z]]; for (let j = 1; j <= 7; j++) { const t = j / 7; P.push([x + sin(a) * (t * 1.2 + sin(t * 5 + q) * 0.25) * (L * 0.3), y - L * t ** 1.3 + (j < 2 ? 0.2 : 0), z + cos(a) * (t * 1.2 + cos(t * 6 + q) * 0.2) * (L * 0.3)]); } tube(K, P, 0.1 * l * 0.3, S.root, { n: 5, size: (t) => 1.1 - t }); } }
  // a chain between two places. r: half as long as one of its links
  const hang = (a, b, { r = 0.3, sag = 0, m = S.rust } = {}) => chain(K, a, b, m, { r, t: r * 0.27, sag });
  // a weight on its chain, from a point downwards. swing: radians either way
  function bob(x, y, z, drop, k = 1, { ball = 0, yaw = 0, swing = 0, r = 0.26 } = {}) { if (!swing) { hang([x, y, z], [x, y - drop, z], { r }); put('bob:1:' + ball, x, y - drop, z, yaw, k); return; } const G = new Kit(); chain(G, [0, 0, 0], [0, -drop, 0], S.rust, { r, t: r * 0.27 }); G.put(parts.bob(1, ball), place(0, -drop, 0, 0, k)); const key = 'bob' + x + z; def(key, () => G); moving(key, x, y, z, yaw, 1, (m, t) => { m.rotation.z = swing * sin(t * sqrt(9.81 / drop) + x); }); }

  /* ---------- arches that carry a bridge ---------- */
  // from a to b, half its width w, its floor y high. span: metres from pier to pier. crown: how thick it is over the arch. deep: how far down the piers go
  function viaduct(a, b, w, y, { span = 9, crown = 1.9, pier = 1.5, deep = 34, ends = [false, false], m = S.wall } = {}) {
    const L = hypot(b[0] - a[0], b[1] - a[1]), yaw = -atan2(b[1] - a[1], b[0] - a[0]), n = max(1, round(L / span)), s = L / n, r = s / 2 - pier / 2, Q = new Kit(), k = 16, f = w - 0.12, foot_ = -crown - r;
    for (let i = 0; i < n; i++) { const c = (i + 0.5) * s, A = times(k + 1, (j) => { const q = (PI * j) / k; return [c + cos(q) * r, foot_ + sin(q) * r]; }); plate(Q, [[c - s / 2, foot_], ...A.reverse(), [c + s / 2, foot_], [c + s / 2, -1.3], [c - s / 2, -1.3]], -f, f, m, { b: 0.02, edge: S.under });
      for (const z of SIDES) { sweep(Q, arc(r + 0.3, 0, PI, k, [c, foot_, z * f]), [[-0.3, -0.03 * z], [0.3, -0.03 * z], [0.3, 0.1 * z], [0.2, 0.16 * z], [-0.3, 0.12 * z]], S.stone); block(Q, [c, -crown + 0.3, z * f], [0.6, 1.1, 0.4], S.pale, { b: 0.06 }); } }
    for (let i = 0; i <= n; i++) { if ((i === 0 && !ends[0]) || (i === n && !ends[1])) continue; const x = i * s; slab(Q, x, foot_ - deep, 0, pier, deep + 0.02, f * 2, S.under, { b: 0.03 }); collar(Q, x, foot_ - 0.4, 0, pier, f * 2, MOULD.cap(0.5, 0.25), S.stone); for (const z of SIDES) { slab(Q, x, foot_ - deep, z * (f + 0.2), pier * 0.62, deep - foot_ - 1.35, 0.5, S.stone, { b: 0.05 }); const G = new Kit(); block(G, [0, 0, 0], [pier * 0.36, 1.5, 0.1], S.shade, { b: 0.02 }); block(G, [0, 0, 0.06], [pier * 0.2, 1.1, 0.06], S.bronze, { b: 0.03 }); Q.put(G, place(x, foot_ + 1.6, z * (f + 0.46), z > 0 ? 0 : PI)); } }
    K.put(Q, place(a[0], y, a[1], yaw));
  }

  // A cloud by the painting: its middle at pixel (u, v), so many pixels wide, `off` metres in front of the eye. solid: 0..1
  const cards = []; function cloud(u, v, px, off = 160, { solid: a = 1, look = R(), turn = 0, tall = 0.8 } = {}) { const [x, z] = at.away(u, off); cards.push([x, at.height(x, z, v), z, px * at.metre(x, z), a, look, turn, tall]); }

  /* ---------- the whole floor ---------- */
  // edge(e, room, bridge): dresses one straight edge of the outline. room i has its floor from paper(i), a cliff if rock(i) gives one's depth.
  // bridge(b): how its arches are: { span, crown, deep } or false for none
  function ground({ edge = (e) => rail(e), paper = () => undefined, rock: under = () => 0, bridge: arches = () => ({}), under: skirts = () => ({}), steps = {} } = {}) {
    ways(w.lay); const sink = w.lay.sink ?? [], loops = outlines(w.lay), { edges } = boundary(loops);
    P.forEach((p, i) => { const q = paper(i); if (q === false) return; let Q = roomP[i], hole = sink.find((s) => s.room === i); if (!hole) return floor(Q, p.y, q); // round a sunk floor: a ring of paving, the steps, and the floor below
      const N = hole.P.length, near = (x) => { let k = 0, d = 1e9; hole.P.forEach((h, j) => { const g = hypot(h[0] - x[0], h[1] - x[1]); if (g < d) { d = g; k = j; } }); return k; }; const shapeV = T.ShapeUtils.triangulateShape(Q.map((v) => new T.Vector2(...v)).reverse(), [hole.P.map((v) => new T.Vector2(...v))]), all = [...[...Q].reverse(), ...hole.P]; for (const t of shapeV) floor(t.map((j) => all[j]), p.y, q);
      stepsIn(hole.P, p.y, hole.y, hole.run, hole.n ?? 3); floor(shrink(hole.P, hole.run), hole.y, q); });
    P.forEach((p, i) => { const d = under(i); if (d) cliff(roomP[i], p.y - (d.skirt ?? 2.6), d.deep ?? d, d); });
    for (const b of B) { const side = (t, f) => [b.A[0] + b.d[0] * t + b.d[1] * f, b.A[1] + b.d[1] * t - b.d[0] * f], o = arches(b); for (const [t0, t1, y0, y1] of b.parts) { if (abs(y1 - y0) > 0.01) { flight(side(t0, 0), side(t1, 0), y0, y1, b.w, steps); continue; } floor([side(t0, b.w), side(t1, b.w), side(t1, -b.w), side(t0, -b.w)], y0, b.paper); if (o && t1 - t0 > 3) viaduct(side(t0, 0), side(t1, 0), b.w, y0, o); }
      // A way ends square where its middle meets the room; where the room's edge slants away from it, a corner is left open, and is paved here
      for (const [room, s, y, to] of [[b.a, b.s0, b.parts[0][2], -1], [b.b, b.s1, b.parts.at(-1)[3], 1]]) for (const f of [b.w, -b.w]) { let g = 0; while (g < 5 && !(depthIn(roomP[room], ...side(s + to * g, f)) > 0)) g += 0.05; if (g < 0.1 || g >= 5) continue;
        const near = side(s, f), far = side(s + to * g, f), mid = side(s, 0); floor(f * to > 0 ? [near, far, mid] : [far, near, mid], y - 0.006, b.paper); } }
    for (const q of edges) { const b = q.owner >= P.length ? B[q.owner - P.length] : null; if (!b) { const e = line(q.a, q.b, P[q.owner].y); e.room = q.owner; const s = skirts(q.owner, e); if (s) skirt(e, { deep: 3, ...s }); edge(e, q.owner, null); continue; }
      const along = ([x, z]) => (x - b.A[0]) * b.d[0] + (z - b.A[1]) * b.d[1], ta = along(q.a), tb = along(q.b), on = (t) => { const f = (t - ta) / (tb - ta); return [q.a[0] + (q.b[0] - q.a[0]) * f, q.a[1] + (q.b[1] - q.a[1]) * f]; };
      for (const [t0, t1, y0, y1] of b.parts) { const lo = max(t0, min(ta, tb)), hi = min(t1, max(ta, tb)); if (abs(y1 - y0) > 0.01 || hi - lo < 0.5) continue; const e = line(on(ta < tb ? lo : hi), on(ta < tb ? hi : lo), y0); e.bridge = b; skirt(e, { deep: 1.35 }); edge(e, null, b); } }
  }
  function finish() {
    if (cards.length) w.g.add(banks(w.pal, w.time, cards, w.rich));
    const mesh = (Q, m) => { if (!Q.n) return; const o = new T.Mesh(Q.build(), m); o.castShadow = o.receiveShadow = true; w.g.add(o); return o; }; mesh(K, mat); mesh(rock, stony);
    w.census = [...spots].map(([kind, L]) => [kind, L.length, round(shape(kind).tris * L.length)]).concat([['walls', 1, K.idx.length / 3], ['rock', 1, rock.idx.length / 3]]).sort((a, b) => b[2] - a[2]);
    for (const [kind, L] of spots) { const { g } = shape(kind); if (L.length === 1) { const o = new T.Mesh(g, mat); o.matrixAutoUpdate = false; o.matrix.copy(L[0]); o.matrix.decompose(o.position, o.quaternion, o.scale); o.castShadow = o.receiveShadow = true; w.g.add(o); continue; } const o = new T.InstancedMesh(g, mat, L.length); L.forEach((q, i) => o.setMatrixAt(i, q)); o.castShadow = o.receiveShadow = true; o.computeBoundingSphere?.(); w.g.add(o); }
    for (const [m, L] of pieces) { const o = new T.Mesh(sheets(L), m); o.receiveShadow = true; o.renderOrder = -1; o.name = 'flags'; w.g.add(o); }
    // the shade in which things stand
    const pos = [], col = [], c = w.pal.shade ?? [0, 0, 0]; let q = 0; const tri = (...v) => { for (const [x, y, z, a] of v) { pos.push(x, y + 0.02 + (q % 7) * 0.001, z); col.push(...c, a); } q++; };
    for (const [x, y, z, r, a] of dim) for (let i = 0; i < 16; i++) { const p = (i / 16) * TAU, s = ((i + 1) / 16) * TAU; tri([x, y, z, a], [x + sin(p) * r, y, z + cos(p) * r, 0], [x + sin(s) * r, y, z + cos(s) * r, 0]); }
    for (const [a, b, y, r, d] of strips) { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; for (const s of SIDES) { const o = [n[0] * r * s, n[1] * r * s], A = [a[0], y, a[1], d], Q = [b[0], y, b[1], d], A1 = [a[0] + o[0], y, a[1] + o[1], 0], B1 = [b[0] + o[0], y, b[1] + o[1], 0]; if (s > 0) { tri(A, A1, B1); tri(A, B1, Q); } else { tri(A, B1, A1); tri(A, Q, B1); } } }
    if (pos.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, side: T.DoubleSide }); w.g.add(new T.Mesh(g, m)); }
  }
  return { ngon, boxOf, cut, shrink, w, P, B, R, at, K, rock, S, roomP, def, shape, put, moving, spin, solid, shadeAt, shadeLine, pix, facing, stand, afar, line, part, rail, slope, skirt, arcade, onArc, floor, painted, stepsIn, flight, cliff, shard, isle, isleAt, roots, hang, bob, cloud, viaduct, ground, finish,
    halo: (x, y, z, s, c = 0xffd590) => w.halos.push([x, y, z, s, c]), smoke: (x, y, z, k = 2, c = 0xd8d2c8) => w.smokes.push([x, y, z, k, c]),
    dispose() { for (const m of own) { m.map?.dispose(); m.normalMap?.dispose(); m.dispose(); }
      // the pictures that a stage painted for itself: its sky, its stains and lights
      w.g.traverse((o) => { for (const m of [o.material].flat()) if (m && !m.userData.keep) for (const x of [m.map, m.emissiveMap, m.uniforms?.G?.value]) if (x?.isCanvasTexture || x?.isDataTexture) x.dispose(); }); } };
}
