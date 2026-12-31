// The bench the finished Archive is made on. It takes everything the grey model asks for (Mason in realms/workshop.js) and cuts it with worn
// edges out of real stuff, one mesh for each material of a room. The tools below, and those of the Silent Sea's bench, draw the finer things.
import { T, TAU } from '../../../gfx.js';
import { Finished, pick, sub, add, dot, cross, unit } from '../../sea/made/bench.js';
import { Mason } from '../../realms/workshop.js';
import { finishMesh, pack } from '../../pack.js';
import { distantIndex } from '../../../thrift.js';
import { C, at, angle, len, lerp } from '../craft.js';
import { INK, coat, material, BEVEL, WORN, COURSED, NO_SHADOW, HANGS, ORDER, PLAIN, SPANS, SMALL, HAZE, NEAR } from './materials.js';
import { SHEETS } from './pictures.js';
import { Veil, settle, boxOf, FIRM } from './veil.js';
import { ring } from './far.js';

export { pick, sub, add, dot, cross, unit, TAU };
const { hypot, abs, max, min, sin, cos, round, ceil, PI } = Math;
// Where the sheet hangs that each point belongs to. Paper goes by the middle of its leaf, linen by the height of its middle
export function hearts(g, lot, linen) {
  const P = g.attributes.position.array, H = P.slice(); for (const [from, to] of lot.hung ?? []) { const m = [0, 0, 0]; for (let i = from; i < to; i++) for (let e = 0; e < 3; e++) m[e] += P[i * 3 + e] / (to - from); for (let i = from; i < to; i++) for (let e = 0; e < 3; e++) if (!linen || e === 1) H[i * 3 + e] = m[e]; }
  g.setAttribute('heart', new T.BufferAttribute(H, 3)); return g;
}
// Which piece every point belongs to (see veil.js), and 1 behind it if it hangs and throws no shadow. A batch carries this with it, whoever
// makes the mesh
function marked() {
  const g = Object.getPrototypeOf(this).geometry.call(this), W = new Int16Array(this.n * 2); if (!this.whole && !this.airy) return g;
  for (const [from, to, p] of this.whole ?? []) for (let i = from; i < to; i++) { W[i * 2] = p.id; if (p.airy) W[i * 2 + 1] = 1; } for (const [from, to] of this.airy ?? []) for (let i = from; i < to; i++) W[i * 2 + 1] = 1;
  g.setAttribute('whole', new T.BufferAttribute(W, 2)); return g;
}
// What is left of the outline P (convex) outside the outline O (convex too), in convex pieces that keep the sense of P
const half = (P, a, b, s) => { const D = P.map((p) => ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) * s), Q = []; P.forEach((p, i) => { const j = (i + 1) % P.length; if (D[i] >= 0) Q.push(p); if (D[i] > 0 !== D[j] > 0 && D[i] !== D[j]) Q.push(lerp(p, P[j], D[i] / (D[i] - D[j]))); }); return Q.filter((p, i) => len(p, Q[(i + 1) % Q.length]) > 1e-4); };
export function without(P, O) {
  let area = 0; O.forEach((p, i) => { const q = O[(i + 1) % O.length]; area += p[0] * q[1] - q[0] * p[1]; }); const s = area > 0 ? 1 : -1, out = []; let rest = P;
  for (let i = 0; i < O.length; i++) { const [a, b] = [O[i], O[(i + 1) % O.length]], o = half(rest, a, b, -s); rest = half(rest, a, b, s); if (o.length > 2) out.push(o); if (rest.length < 3) return [P]; }
  return out;
}
const less = (P, cuts) => cuts.reduce((L, O) => L.flatMap((q) => without(q, O)), [P]);

const PALE_FOOT = ['lime', INK.bone];
export class Bound extends Finished {
  coat = coat; material = material; bevel = BEVEL; worn = WORN; upright = COURSED;
  constructor(c, part, y = part.y) {
    super(c, part, y); this.folder = c.lay.visit.folder; this.palette = c.palette; this.white = this.folder === 'behind-the-veil'; this.made = c.made; c.veil ??= new Veil(); this.began = c.veil.pieces.length; this.lit0 = c.flames?.length ?? 0;
    if (this.white) this.coat = (hex) => (hex === C.shale ? PALE_FOOT : coat(hex)); // no dark brick under white piers
  }
  // The grey model draws, nothing shows, and what it blocks stays blocked
  quiet(draw) { const was = this.muted; this.muted = true; try { return draw(); } finally { this.muted = was; } }
  // The other way round: draw in the middle of something quiet
  loud(draw) { const was = this.muted; this.muted = false; try { return draw(); } finally { this.muted = was; } }
  lot(mat) {
    const was = this.layer; if (was === 'deck' || was === 'marks') this.layer = 'structure'; // the floor and what stands on it share their draws
    try { const l = super.lot((was === 'light' ? 'glow' : mat) + (this.title ? '|' + this.title : '')); if (!Object.hasOwn(l, 'geometry')) { l.geometry = marked; l.runs = []; } if (l.runs.at(-1) !== l.n) l.runs.push(l.n); return l; } finally { this.layer = was; }
  }
  // The bench itself, also from one that warp() or a module has laid over it
  get root() { let r = this; while (!Object.hasOwn(r, 'lots')) r = Object.getPrototypeOf(r); return r; }
  // what draw() adds to each batch: f(batch, from, to)
  added(draw, f) { const { lots } = this.root, had = new Map([...lots].map(([key, l]) => [key, l.n])), out = draw(); if (!this.muted) for (const [key, l] of lots) { const n = had.get(key) ?? 0; if (l.n > n) f(l, n, l.n); } return out; }
  // What is drawn in here hangs high over a floor and throws no shadow on it
  overhead(draw) { return this.added(draw, (l, a, b) => (l.airy ??= []).push([a, b])); }
  // What is drawn in here is one thing: before the camera it goes away as a whole, with its flames, and leaves no stump
  // host: a long case, which takes what is fixed to it along
  whole(draw, o) {
    const r = this.root; if (r.one || this.muted || this.layer === 'surrounds') return draw(); const f = r.c.flames.length, put = []; let out; r.one = true; try { out = this.added(draw, (...q) => put.push(q)); } finally { r.one = false; }
    if (!put.length) return out; const box = boxOf(put.map(([l, a, b]) => [l.P, a, b])), p = r.c.veil.add(box, r.y, o); for (const [l, a, b] of put) (l.whole ??= []).push([a, b, p]); for (const q of r.c.flames.slice(f)) { q[8] = [box.x, box.lo + 0.7 * (box.hi - box.lo), box.z]; q[9] = p.id; } return out;
  }
  // The other way round: a way that is walked on stays, also where it climbs towards the camera
  firm(draw) { return this.added(draw, (l, a, b) => (l.whole ??= []).push([a, b, FIRM])); }
  // What stands far off is cut with sharp edges: its bevels are thinner than a pixel, and were most of the memory of the far hall
  prism(low, high, c, o) { super.prism(low, high, c, this.layer === 'surrounds' ? { ...o, b: 0 } : o); }
  // The red rule on a road: it lies on the treads he walks on, and stays with them
  run(...q) { return this.firm(() => Mason.prototype.run.apply(this, q)); }
  // What is drawn in here is one asset: hall-review --bench photographs it by itself from all sides. yaw: where its front looks, in radians: the -a of the piece
  hero(title, yaw, draw) { const was = this.title; this.title = title + '|' + yaw; try { return draw(); } finally { this.title = was; } }
  // some of the kit writes its faces straight into the batch
  get batch() {
    const k = this;
    return { face(P, color, tone = 1) { if (k.muted || P.length < 3) return; const c = k.coat(color); k.polygon(P.filter((p, i) => hypot(...sub(p, P[(i + 1) % P.length])) > 1e-5), c, tone); } };
  }
  drum(p, r, y, h, color, n = 12, r2 = r, a = 0) {
    if (this.muted) return; const R = max(r, r2), c = this.coat(color); if (n <= 8 && R > 0.75) { const N = n; const loop = (q) => Array.from({ length: N }, (_, i) => at(p, a + (TAU * i) / N, q)); return this.slab(loop(r), y, h, color, loop(r2)); }
    const b = min(0.03, h * 0.25, R * 0.3), sides = this.layer === 'surrounds' ? 8 : round(min(44, max(n, 8 + R * 8)));
    if (R < 0.6 || r2 < 0.3) return this.lathe(p, y, [[0, 0], [max(0.001, r - b), 0], [r, b], [r2, h - b], [max(0.001, r2 - b), h], [0, h]], c, { n: sides, a });
    // a broad top is one slab: its picture lies flat instead of running round
    this.lathe(p, y, [[0, 0], [max(0.001, r - b), 0], [r, b], [r2, h - b], [r2 - b, h]], c, { n: sides, a }); this.floor(Array.from({ length: sides }, (_, i) => at(p, a + (TAU * i) / sides, r2 - b)), y + h, c);
  }
  ring(p, r, w, y, h, color, start = 0, end = 360, n) {
    if (this.muted) return; const was = this.sheet, k = this; // the same for the flat of a ring
    if (w > 0.5) this.sheet = (rows, c, o) => { const f = rows[0], flat = f.length === 2 && abs(f[0][1] - f[1][1]) < 1e-4; was.call(k, rows, c, flat ? { ...o, uv: (i, j, q) => [q[0], q[2]] } : o); };
    try { super.ring(p, r, w, y, h, color, start, end, n); } finally { if (w > 0.5) delete this.sheet; }
  }
  flush() {
    const { c } = this; settle(this, this.lots); this.closing?.(); ring(this);
    for (const [key, lot] of this.lots) {
      if (!lot.m) continue; const [layer, mat, title, yaw] = key.split('|'), motion = c.motions.find((m) => m.id === layer), on = motion?.layer ?? layer;
      const g = lot.geometry(); if (HANGS[mat]) hearts(g, lot, HANGS[mat] === 'cloth');
      if (this.part.A && SPANS.has(mat) && on === 'structure' && !motion && !title) { (c.spans ??= []).push({ g, mat, b: this.part }); continue; } // see joinSpans
      const mesh = new T.Mesh(g, material(mat)); mesh.name = this.part.id + ' / ' + on + ' / ' + mat; if (ORDER[mat]) mesh.renderOrder = ORDER[mat];
      Object.assign(mesh.userData, { part: this.part.id, layer: on }); const near = on !== 'surrounds'; if (title) mesh.userData.turnaround = { title, yaw: +yaw };
      mesh.castShadow = near && !NO_SHADOW.has(mat); mesh.receiveShadow = near;
      if (motion) {
        if (!motion.mesh) { motion.mesh = new T.Group(); motion.mesh.name = this.part.id + ' / ' + layer; motion.centre = new T.Vector3(...motion.pivot); motion.axis = motion.kind === 'turn' || motion.kind === 'slide' ? new T.Vector3(0, 1, 0) : new T.Vector3(-sin(motion.a), 0, cos(motion.a)); c.w.g.add(motion.mesh); }
        if (!PLAIN.has(mat)) pack(mesh.geometry); motion.mesh.add(mesh); continue;
      }
      c.w.g.add(mesh); if (on === 'panel') c.panel.parts.push(mesh); else if (PLAIN.has(mat)) continue; else if (near) finishMesh(c, mesh); else pack(mesh.geometry);
    }
    this.lots.clear();
  }

  /* ---------- light ---------- */
  // A candle flame at a height over the floor of the room. size: 0.3 is a stout candle. weight: how much it lights, 0 for none
  // low: it stands down by the ink, and lights nothing on the floor
  flame(p, y, size = 0.3, weight = 1, low = false) { const [x, Y, z] = this.moved?.(this.v(p, y)) ?? this.v(p, y); this.c.flames.push([x, Y, z, size, weight, this.y, this.layer, low]); }
  // What draw() makes of paper or linen is one hanging sheet: before the camera it goes away as a whole
  hung(mat, draw) { const L = this.lot(mat), n = L.n; this.whole(draw); if (n !== undefined && L.n > n) (L.hung ??= []).push([n, L.n]); }

  /* ---------- tools ---------- */
  // One flat face with a picture on it. P: four corners from the lower left, against the clock as you look at it. uv: [u0, v0, u1, v1], v downwards
  card(P, [u0, v0, u1, v1], [mat, ink], tone = 1) {
    if (this.muted) return; const L = this.lot(mat), N = unit(cross(sub(P[1], P[0]), sub(P[3], P[0]))), U = [[u0, v1], [u1, v1], [u1, v0], [u0, v0]];
    const id = P.map((p, i) => L.v(p, N, ink, typeof tone === 'number' ? tone : tone[i], ...U[i])); L.t(id[0], id[1], id[2]); L.t(id[0], id[2], id[3]);
  }
  // A level floor of any outline, with holes. Its picture lies on the world, so neighbouring floors run on. turn: the boards run north, or
  // at an angle in radians. Boards are drawn out to twice their length
  floor(P, y, c, { holes = [], turn = false, tone = 1 } = {}) {
    if (this.muted) return; const V = (q) => q.map(([x, z]) => new T.Vector2(x, z)), I = T.ShapeUtils.triangulateShape(V(P), holes.map(V)), all = [...P, ...holes.flat()], L = this.lot(c[0]), t = turn === true ? PI / 2 : +turn, [cs, sn] = [cos(t), sin(t)], long = c[0] === 'plank' ? 0.55 : 1;
    const put = ([x, z]) => L.v([x, this.y + y, z], [0, 1, 0], c[1], tone, (x * cs - z * sn) * long, x * sn + z * cs), cuts = abs(y) < 0.12 && Object.hasOwn(this, 'lots') ? this.openings : null;
    if (cuts) { for (const t of I) for (const Q of less(t.map((i) => all[i]), cuts)) { const q = Q.map(put); for (let j = 2; j < q.length; j++) { const [A, B, D] = [Q[0], Q[j - 1], Q[j]]; if ((B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]) < 0) L.t(q[0], q[j - 1], q[j]); else L.t(q[0], q[j], q[j - 1]); } } return; }
    const id = all.map(put); for (const [a, b, d] of I) { const [A, B, D] = [all[a], all[b], all[d]], up = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]) < 0; if (up) L.t(id[a], id[b], id[d]); else L.t(id[a], id[d], id[b]); }
  }
  // A flat strip let into a floor: a slab that leaves the openings of the floor open
  // The sea's own tube shows its inside; turned round here, where the sea is not touched. A bench with a tube of its own is left alone
  tube(P, r, c, o) { this.inside = true; try { super.tube(P, r, c, o); } finally { this.inside = false; } }
  sheet(rows, c, o = {}) { super.sheet(rows, c, this.inside && !o.both ? { ...o, flip: !o.flip } : o); }
  inlay(Q, y, h, c) { for (const q of this.openings ? less(Q, this.openings) : [Q]) this.slab(q, y, h, c); }
  // A moulding along a line on plan: profile [[how far out, height], ...] from the foot up. It stands out to the front of p -> q.
  // y may be a function of the place, for stairs. caps: close its two ends
  mould(p, q, y, profile, c, { caps = true, tone = 1, cut = [0, 0] } = {}) {
    if (this.muted) return; const a = angle(p, q), Y = typeof y === 'function' ? y : () => y, L = this.lot(c[0]), l = len(p, q), o = pick(p[0], p[1], q[0]) * 7;
    const end = (e, m) => profile.map(([out, h]) => { const [x, z] = at(e, a, m * out, out); return [x, this.y + Y(e) + h, z]; }), A = end(p, cut[0]), B = end(q, cut[1]); let run = o;
    for (let i = 1; i < profile.length; i++) {
      const P = [A[i - 1], B[i - 1], B[i], A[i]], s = hypot(profile[i][0] - profile[i - 1][0], profile[i][1] - profile[i - 1][1]); if (s < 1e-5) continue;
      const N = unit(cross(sub(P[1], P[0]), sub(P[3], P[0]))), k = tone * (N[1] > 0.5 ? 1.12 : N[1] < -0.3 ? 0.62 : 1), up = COURSED.has(c[0]);
      const id = P.map((v, j) => L.v(v, N, c[1], k, up ? l * (j === 1 || j === 2 ? 1 : 0) + o : (j === 1 || j === 2 ? l : 0) + o, up ? v[1] : run + (j > 1 ? s : 0))); L.t(id[0], id[1], id[2]); L.t(id[0], id[2], id[3]); run += s;
    }
    if (caps) { this.polygon(A, c, tone); this.polygon(B.slice().reverse(), c, tone); }
  }
  // A band swept round half a circle (or any part of one), standing upright: arches and ribs. Its cut is a loop of [in from the rim, depth]
  sweep(p, a, y, r, cut, c, { from = -90, to = 90, n = 0, tone } = {}) {
    if (this.muted) return; const N = n || max(8, ceil((abs(to - from) / 90) * (4 + r * 0.9))), rows = Array.from({ length: N + 1 }, (_, i) => { const t = ((from + ((to - from) * i) / N) * PI) / 180; return cut.map(([inn, d]) => { const [x, z] = at(p, a, (r - inn) * sin(t), d); return [x, this.y + y + (r - inn) * cos(t), z]; }); });
    for (let j = 0; j < cut.length; j++) { const q = (j + 1) % cut.length; this.sheet(rows.map((row) => [row[j], row[q]]), c, { along: true, tone, flip: true }); }
    if (abs(to - from) < 359) { this.polygon(rows[0], c); this.polygon(rows.at(-1).slice().reverse(), c); }
  }
  // A square bar with worn corners between two points in space
  bar3(A, B, w, h, c, o) { if (!this.muted) this.beam([A, B], w, h, c, { up: abs(unit(sub(B, A))[1]) > 0.9 ? [1, 0, 0.01] : [0, 1, 0], ...o }); }
  // The round head of a rivet or a nail. n: which way it faces
  rivet(P, N, r, c) { if (this.muted) return; const u = unit(cross(N, abs(N[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = cross(N, u), ring = (R, h, m) => Array.from({ length: m }, (_, i) => { const t = (i / m) * TAU; return [0, 1, 2].map((e) => P[e] + N[e] * h + (u[e] * cos(t) + v[e] * sin(t)) * R); }), L = this.lot(c[0]), m = 6, A = ring(r, 0, m), B = ring(r * 0.62, r * 0.55, m), top = L.v(add(P, N, r * 0.72), N, c[1], 1.5, P[0] + P[2], P[1]), ia = A.map((q) => L.v(q, unit(sub(q, P)), c[1], 0.8, q[0] + q[2], q[1])), ib = B.map((q) => L.v(q, unit(add(unit(sub(q, P)), N)), c[1], 1.4, q[0] + q[2], q[1])); for (let i = 0; i < m; i++) { const j = (i + 1) % m; L.t(ia[i], ia[j], ib[j]); L.t(ia[i], ib[j], ib[i]); L.t(ib[i], ib[j], top); } }
  // An iron chain straight down from y1 to y0
  chain(p, y1, y0, c = ['iron', INK.steel], s = 0.34, thick = 0.024) {
    if (this.muted) return; const n = max(1, round((y1 - y0) / (s * 0.74))), d = (y1 - y0) / n; for (let i = 0; i < n; i++) { const m = this.v(p, y1 - d * (i + 0.5)), side = i % 2 ? [1, 0, 0] : [0, 0, 1], P = [], l = d * 0.66, w = s * 0.2; for (let j = 0; j < 8; j++) { const t = (j / 8) * TAU, u = cos(t) * w + side[0] * 0, v = sin(t) * l; P.push([m[0] + side[0] * u, m[1] + v, m[2] + side[2] * u]); } this.tube(P, thick, c, { n: 4, closed: true }); }
  }
  // A leaf of paper: P(s, t) gives the place of a point, s across from the left, t down from the top. kind: see SHEETS. Both sides show
  leaf(P, kind = 'struck', { n = 6, m = 9, seed = 0, tone = 1, ink = kind === 'white' ? INK.porcelain : INK.paper } = {}) {
    if (this.muted) return; const set = SHEETS[kind] ?? SHEETS.struck, id = set[abs(round(seed)) % set.length], U = (id % 4) / 4, V = id > 3 ? 0.5 : 0;
    const rows = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => P(j / n, i / m))); this.hung('sheet', () => this.sheet(rows, ['sheet', ink.map((q) => q * 1.18)], { flip: false, uv: (i, j) => [U + ((j / n) * 0.998 + 0.001) / 4, V + ((i / m) * 0.998 + 0.001) / 2], tone: typeof tone === 'function' ? tone : () => tone }));
  }
  // A sheet that lies about on a floor or a table, one corner lifted
  lying(p, a, y, w = 0.62, kind = 'struck', seed = pick(...p) * 99, h = w * 1.5) { const u = pick(seed, 1), v = pick(seed, 2); this.leaf((s, t) => { const [x, z] = at(p, a, (s - 0.5) * w, (t - 0.5) * h), k = max(0, u > 0.5 ? s + t * v - 1.05 : 0.8 * t - s * v - 0.45), b = 0.012 * sin(s * 5 + u * 9) * sin(t * 6 + v * 9); return [x, this.y + y + 0.012 + b + k * k * w * 1.1, z]; }, kind, { n: 4, m: 5, seed }); }
}
// Bridges are seen from every room, each a dozen draws. All that is the same stuff on them is laid together, the bridges of one side of the
// level and those of the other. 'pave' stays out in the dark levels: a module may give it another material after it is laid down.
export function joinSpans(c) {
  const all = c.spans ?? []; if (!all.length) return; const mid = (b) => lerp(b.A, b.C, 0.5), B = [...new Set(all.map((q) => q.b))], range = (e) => max(...B.map((b) => mid(b)[e])) - min(...B.map((b) => mid(b)[e])), e = range(0) > range(1) ? 0 : 1, who = new Map(), made = [], order = B.sort((a, b) => mid(a)[e] - mid(b)[e]), lots = new Map();
  // stretches of some 22 m, and one as long as the bridge for whatever reaches further, like its red rule
  const parts = new Map(B.map((b) => { const n = max(1, round(b.L / 22)), y = b.parts.flatMap((q) => [q[2], q[3]]); return [b, Array.from({ length: n + 1 }, (_, i) => { const p = (i < n ? [i / n, (i + 1) / n] : [0, 1]).map((t) => lerp(b.A, b.C, t)), g = b.w + 6; return { shown: 4, box: new T.Box3(new T.Vector3(min(p[0][0], p[1][0]) - g, -6, min(p[0][1], p[1][1]) - g), new T.Vector3(max(p[0][0], p[1][0]) + g, max(...y) + 18, max(p[0][1], p[1][1]) + g)) }; })]; }));
  for (const q of all) { const key = [order.indexOf(q.b) < order.length / 2 ? 'near' : 'far', q.mat].join('|'); if (!lots.has(key)) { lots.set(key, []); who.set(key, []); } lots.get(key).push(q.g); who.get(key).push(q.b); }
  for (const [key, list] of lots) {
    const [side, mat] = key.split('|'), n = list.reduce((s, g) => s + g.attributes.position.count, 0), names = new Set(list.flatMap((g) => Object.keys(g.attributes))), g = new T.BufferGeometry(), I = new (n < 65535 ? Uint16Array : Uint32Array)(list.reduce((s, q) => s + q.index.count, 0));
    for (const name of names) { const a = list.find((q) => q.attributes[name]).attributes[name], A = new a.array.constructor(n * a.itemSize); let o = 0; for (const q of list) { const s = q.attributes[name]; if (s) A.set(s.array, o); o += q.attributes.position.count * a.itemSize; } g.setAttribute(name, new T.BufferAttribute(A, a.itemSize)); }
    // every stretch of a bridge keeps indices of its own, for near, middling and far; which are drawn is put together as the camera moves
    let v = 0; const runs = list.map((q, i) => { const b = who.get(key)[i], S = parts.get(b), thin = (h) => (q.index.count < 900 ? null : distantIndex(q, h, q.attributes.normal.array)?.index.array), P = q.attributes.position.array, cut = (a) => { const L = S.map(() => []); for (let k = 0; k < a.length; k += 3) { const t = [0, 1, 2].map((j) => (P[a[k + j] * 3] - b.A[0]) * b.d[0] + (P[a[k + j] * 3 + 2] - b.A[1]) * b.d[1]), n = S.length - 1, s = max(...t) - min(...t) > 8 ? n : min(n - 1, max(0, Math.floor(((t[0] + t[1] + t[2]) / 3 / b.L) * n))); L[s].push(a[k] + v, a[k + 1] + v, a[k + 2] + v); } return L.map((o) => I.constructor.from(o)); }, full = cut(q.index.array), low = thin(0.11), mid = thin(0.04), M1 = mid ? cut(mid) : full, M2 = low ? cut(low) : M1; v += q.attributes.position.count; q.dispose(); return S.map((s, j) => ({ s, full: full[j], mid: M1[j], low: M2[j] })); }).flat();
    let o = 0; for (const r of runs) { I.set(r.full, o); o += r.full.length; } g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingBox(); g.computeBoundingSphere();
    const mesh = new T.Mesh(g, material(mat)); mesh.name = 'Bridges ' + side + ' / structure / ' + mat; Object.assign(mesh.userData, { part: 'Bridges', layer: 'structure' }); mesh.castShadow = !NO_SHADOW.has(mat); mesh.receiveShadow = true; pack(g); c.w.g.add(mesh);
    made.push(() => { let n = 0; if (!runs.some((r) => r.s.turned)) return; for (const { s, full, mid, low } of runs) { const a = [null, !SMALL.has(mat) && low, low, mid, full][s.shown]; if (a) { I.set(a, n); n += a.length; } } g.index.clearUpdateRanges(); g.index.addUpdateRange(0, n); g.index.needsUpdate = true; g.setDrawRange(0, n); mesh.visible = n > 0; });
  }
  // The simpler versions set in where what they leave out is about a pixel. Beyond the haze and out of the picture a stretch is not drawn at all; its shadow is a mesh of its own (shade in materials.js)
  const view = new T.Frustum(), M = new T.Matrix4(), stretches = [...parts.values()].flat();
  c.watching.push(({ cam }) => {
    view.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const wide = 1 / Math.tan((cam.fov * PI) / 360), [end, small] = c.shut?.value ? [HAZE, NEAR] : [(c.w.fog?.far ?? 1e4) + 8, 1e4]; let turned = false;
    for (const s of stretches) { const d = s.box.distanceToPoint(cam.position), was = s.shown, over = (m, i) => d > m * wide + (was >= i ? 2 : -2), to = d > end || !view.intersectsBox(s.box) ? 0 : d > small ? 1 : over(46, 3) ? 2 : over(26, 4) ? 3 : 4; s.turned = to !== was; if (s.turned) { s.shown = to; turned = true; } }
    if (turned) for (const f of made) f();
  });
  c.spans = [];
}
export { angle, len, lerp, at };
