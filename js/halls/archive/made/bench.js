// The bench the finished Archive is made on. It takes everything the grey model asks for (Mason in realms/workshop.js) and cuts it with worn
// edges out of real stuff, one mesh for each material of a room. The tools below, and those of the Silent Sea's bench, draw the finer things.
import { T, TAU } from '../../../gfx.js';
import { Finished, pick, sub, add, dot, cross, unit } from '../../sea/made/bench.js';
import { Mason } from '../../realms/workshop.js';
import { finishMesh, pack } from '../../pack.js';
import { at, angle, len, lerp } from '../craft.js';
import { INK, coat, material } from './materials.js';
import { SHEETS } from './pictures.js';

export { pick, sub, add, dot, cross, unit, TAU };
const { hypot, abs, max, min, sin, cos, round, ceil, PI } = Math;
const BEVEL = { walnut: 0.022, ashlar: 0.045, stone: 0.045, lime: 0.05, iron: 0.016, brass: 0.014, leather: 0.02, paper: 0.012, plank: 0.012, lacquer: 0.004, ink: 0.002, flag: 0.02, pave: 0.03 };
const WORN = { walnut: 1.32, plank: 1.2, ashlar: 1.24, stone: 1.25, lime: 1.1, iron: 1.7, brass: 1.45, leather: 1.4, paper: 1.05, lacquer: 1.1, ink: 1, glow: 1 };
const COURSED = new Set(['ashlar', 'lime', 'flag']);
// what is too thin, or gives light, throws no shadow
const NO_SHADOW = new Set(['glow', 'ink', 'lacquer']);
const HUNG = new Set(['sheet', 'linen']);
// Where the sheet hangs that each point belongs to. Paper goes by the middle of its leaf, linen by the height of its middle
function hearts(g, lot, linen) {
  const P = g.attributes.position.array, H = P.slice(); for (const [from, to] of lot.hung ?? []) { const m = [0, 0, 0]; for (let i = from; i < to; i++) for (let e = 0; e < 3; e++) m[e] += P[i * 3 + e] / (to - from); for (let i = from; i < to; i++) for (let e = 0; e < 3; e++) if (!linen || e === 1) H[i * 3 + e] = m[e]; }
  g.setAttribute('heart', new T.BufferAttribute(H, 3)); return g;
}

export class Bound extends Finished {
  coat = coat; material = material; bevel = BEVEL; worn = WORN; upright = COURSED;
  run = Mason.prototype.run;
  constructor(c, part, y = part.y) {
    super(c, part, y); this.folder = c.lay.visit.folder; this.palette = c.palette; this.white = this.folder === 'behind-the-veil'; this.made = c.made;
  }
  // The grey model draws, nothing shows, and what it blocks stays blocked
  quiet(draw) { const was = this.muted; this.muted = true; try { return draw(); } finally { this.muted = was; } }
  // The other way round: draw in the middle of something quiet
  loud(draw) { const was = this.muted; this.muted = false; try { return draw(); } finally { this.muted = was; } }
  lot(mat) {
    const was = this.layer; if (was === 'deck' || was === 'marks') this.layer = 'structure'; // the floor and what stands on it share their draws
    try { return super.lot((was === 'light' ? 'glow' : mat) + (this.title ? '|' + this.title : '')); } finally { this.layer = was; }
  }
  // What is drawn in here is one asset: hall-review --bench photographs it by itself from all sides. yaw: where its front looks, in degrees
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
    const { c } = this; this.closing?.();
    for (const [key, lot] of this.lots) {
      if (!lot.m) continue; const [layer, mat, title, yaw] = key.split('|'), motion = c.motions.find((m) => m.id === layer), on = motion?.layer ?? layer;
      const g = lot.geometry(), mesh = new T.Mesh(HUNG.has(mat) ? hearts(g, lot, mat === 'linen') : g, material(mat)); mesh.name = this.part.id + ' / ' + on + ' / ' + mat;
      Object.assign(mesh.userData, { part: this.part.id, layer: on }); const near = on !== 'surrounds'; if (title) mesh.userData.turnaround = { title, yaw: +yaw };
      mesh.castShadow = near && !NO_SHADOW.has(mat); mesh.receiveShadow = near;
      if (motion) {
        if (!motion.mesh) { motion.mesh = new T.Group(); motion.mesh.name = this.part.id + ' / ' + layer; motion.centre = new T.Vector3(...motion.pivot); motion.axis = motion.kind === 'turn' || motion.kind === 'slide' ? new T.Vector3(0, 1, 0) : new T.Vector3(-sin(motion.a), 0, cos(motion.a)); c.w.g.add(motion.mesh); }
        pack(mesh.geometry); motion.mesh.add(mesh); continue;
      }
      c.w.g.add(mesh); if (on === 'panel') c.panel.parts.push(mesh); else if (near) finishMesh(c, mesh); else pack(mesh.geometry);
    }
    this.lots.clear();
  }

  /* ---------- light ---------- */
  // A candle flame at a height over the floor of the room. size: 0.3 is a stout candle. weight: how much it lights, 0 for none
  // low: it stands down by the ink, and lights nothing on the floor
  flame(p, y, size = 0.3, weight = 1, low = false) { const [x, Y, z] = this.moved?.(this.v(p, y)) ?? this.v(p, y); this.c.flames.push([x, Y, z, size, weight, this.y, this.layer, low]); }
  // What draw() makes of paper or linen is one hanging sheet: before the camera it goes away as a whole
  hung(mat, draw) { const L = this.lot(mat), n = L.n; draw(); if (n !== undefined && L.n > n) (L.hung ??= []).push([n, L.n]); }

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
    const id = all.map(([x, z]) => L.v([x, this.y + y, z], [0, 1, 0], c[1], tone, (x * cs - z * sn) * long, x * sn + z * cs)); for (const [a, b, d] of I) { const [A, B, D] = [all[a], all[b], all[d]], up = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]) < 0; if (up) L.t(id[a], id[b], id[d]); else L.t(id[a], id[d], id[b]); }
  }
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
export { angle, len, lerp, at };
