// Grey masses for a level that has a plan but no finished hall yet. The plan (plans/*.cirrus.json) gives the rooms, the route and
// the fights; a level's own file (vigil.js, spindle.js, processional.js) says which rooms shrink a little and what stands in them.
// The saved plan is never changed. Plan coordinates are used throughout: x east, y south (z in the world), heights in metres.
import * as T from '../js/three.js';
import { Batch, material, paving } from '../js/editor/blocks.js';
import { compile, height, onPath } from '../js/editor/floor.js';
import { apart, dress } from './dress.js';
import { drawSet, SETS } from './sets.js';
import { add, atEdge, contains, dir, dist, edges, mix, mul, polygon, rotate, strip, sub, world } from '../js/editor/geometry.js';

const { PI, cos, sin, hypot, max, min, round, abs, sqrt } = Math;
export const C = { stone: 0x8f909b, dark: 0x5d5f6c, pale: 0xb9b6b2, metal: 0x7b6a58, wood: 0x75614f, wax: 0xe6dcc6, fire: 0xffb648, wick: 0xf0402c, molten: 0xff8a2a, unlit: 0x4b4f5c, inlay: 0xb08f5e };

// Ruin that falls the same way every time: a number from 0 to 1 that belongs to a place
export const chance = (x, y, k = 0) => { const v = sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };

// The plan with a level's changes: smaller rooms, and whatever stands in them moved in by the same share
export function fitted(doc, spec) {
  const out = structuredClone(doc), was = new Map(doc.items.map((i) => [i.id, i])); if (spec.drop) out.items = out.items.filter((i) => !spec.drop.includes(i.id));
  for (const i of out.items) {
    const r = spec.shrink?.[i.id]; if (r) Object.assign(i, r);
    const p = was.get(i.parent), k = p && spec.shrink?.[p.id];
    if (k && i.x !== undefined) { i.x = p.x + (i.x - p.x) * ((k.w ?? p.w) / p.w); i.y = p.y + (i.y - p.y) * ((k.h ?? p.h) / p.h); }
    Object.assign(i, spec.change?.[i.id]);
  }
  // Where a way meets a wall at a slant, half of its mouth stays walled up. `mouths`: carry each way that many metres on into its rooms, on the same line
  if (spec.mouths) for (const i of out.items) {
    if (!i.a?.room || !i.b?.room || !['corridor', 'bridge', 'stairs'].includes(i.type)) continue;
    const of = (e) => out.items.find((r) => r.id === e.room), at = (e) => { const r = of(e); return { x: r.x + e.x * r.w, y: r.y + e.y * r.h }; }, p = at(i.a), q = at(i.b), u = mul(sub(q, p), 1 / dist(p, q)), to = (e, m) => { const r = of(e); return { room: e.room, x: (m.x - r.x) / r.w, y: (m.y - r.y) / r.h }; };
    i.a = to(i.a, add(p, mul(u, -spec.mouths))); i.b = to(i.b, add(q, mul(u, spec.mouths)));
  }
  const zone = (z) => out.items.push({ type: 'zone', name: z.id, notes: '', angle: 0, shape: 'rect', kind: 'architecture', solid: true, height: 1, ...z });
  for (const z of spec.add ?? []) zone(z);
  const { put, left } = dress(out, spec); for (const z of put) zone(z);
  for (const z of fallen(out, spec)) zone(z);
  Object.defineProperty(out, 'left', { value: left });
  return out;
}

// Stone that has come down from the vaults lies along the walls: never in a fight's circle, a doorway, or the way of anything else
function fallen(plan, spec) {
  const floor = compile(plan), put = [];
  for (const r of floor.rooms) {
    const c = r.item, near = plan.items.filter((i) => i.x !== undefined && i.type !== 'room' && i.type !== 'trigger' && !(i.type === 'zone' && !i.solid)), roads = floor.roads.map((q) => [q.a, q.b, q.item.width / 2]), clear = c.clear ? c.clear / 2 + 1.6 : 0, pit = spec.pits?.[c.id], sunk_ = pit?.half && sunk(pit, c);
    let k = 0; const L = r.edges.reduce((t, [a, b]) => t + dist(a, b), 0), want = max(3, round(L / 26));
    for (let i = 0; i < 90 && k < want; i++) {
      const [a, b] = r.edges[Math.floor(chance(c.x, c.y, i) * r.edges.length)], t = chance(c.x, c.y, i + 200), inn = 1.7 + chance(c.x, c.y, i + 400) * 1.2, m = mix(a, b, t), u = mul(sub(b, a), 1 / dist(a, b)), n = contains(r.poly, add(m, { x: -u.y * 0.1, y: u.x * 0.1 })) ? { x: -u.y, y: u.x } : { x: u.y, y: -u.x }, p = add(m, mul(n, inn)), size = 1 + chance(c.x, c.y, i + 600) * 0.9;
      if (!contains(r.poly, p) || atEdge(r.poly, p).d < 1.3 || dist(p, c) < clear + size || (pit && !sunk_ && dist(p, c) < pit.outer + 2)) continue;
      if (sunk_ && (sunk_.depth(p) || atEdge(sunk_.hole, p).d < 2.6)) continue;
      if (roads.some(([a, b, w]) => atEdge([a, b, b], p).d < w + 3.4) || [...near, ...put].some((q) => dist(p, q) < 2.6 + max(q.w ?? 0, q.h ?? 0) / 2 + size)) continue;
      k++; const angle = round(chance(p.x, p.y) * 180), drum = chance(p.x, p.y, 3) < 0.45;
      put.push({ id: `fallen-${c.id}-${k}`, parent: c.id, x: p.x, y: p.y, w: drum ? size * 2.2 : size * 1.7, h: size * 1.1, angle, height: size * 0.8, draw: (g, z, y) => g.debris(z, y, size, angle, drum) });
    }
  }
  return put;
}

// A floor that is stepped down in the middle. The steps go all the way round, so a fight can cross them anywhere
const drop = (q, d) => { const n = max(1, round(q.deep / 0.17)), t = (q.outer - d) / (q.outer - q.inner); return t <= 0 ? 0 : t >= 1 ? q.deep : (Math.ceil(t * n) / n) * q.deep; };
// Or a sunken floor with walls round it, and stairs only where the level says. `half`: half its width and depth, `cut`: how much its
// corners lose. Each stair is on a side (0 is the north side, then clockwise), `at` metres from that side's middle, and runs back into the gallery
export function sunk(q, o) {
  const [X, Z] = q.half, k = q.cut, P = [[-X + k, -Z], [X - k, -Z], [X, -Z + k], [X, Z - k], [X - k, Z], [-X + k, Z], [-X, Z - k], [-X, -Z + k]].map(([x, y]) => ({ x: o.x + x, y: o.y + y })), hole = [], walls = [], stairs = [], n = round(q.deep / 0.17), run = n * 0.34;
  P.forEach((a, i) => {
    const b = P[(i + 1) % 8], t = mul(sub(b, a), 1 / dist(a, b)), out = { x: t.y, y: -t.x }, s = q.stairs.find((e) => e.side === i); hole.push(a); if (!s) { walls.push([a, b]); return; }
    const m = add(mix(a, b), mul(t, s.at ?? 0)), l = add(m, mul(t, -s.w / 2)), r = add(m, mul(t, s.w / 2)), L = add(l, mul(out, run)), R = add(r, mul(out, run));
    hole.push(l, L, R, r); walls.push([a, l], [r, b]); stairs.push({ l, r, L, R, out, n, run, poly: [l, r, R, L] });
  });
  const depth = (p) => { if (contains(P, p)) return q.deep; const s = stairs.find((e) => contains(e.poly, p)); if (!s) return 0; const d = (p.x - s.l.x) * s.out.x + (p.y - s.l.y) * s.out.y; return q.deep * (1 - min(n, Math.floor((d / run) * n) + 1) / n); };
  return { P, hole, walls, stairs, depth };
}
export function lay(doc, spec) {
  const plan = fitted(doc, spec), chests = plan.items.filter((i) => i.type === 'treasure').map((i) => ({ type: 'zone', id: 'solid ' + i.id, x: i.x, y: i.y, w: 1.4, h: 0.9, angle: 0, shape: 'rect', solid: true, height: 0.9 }));
  const floor = compile({ ...plan, items: [...plan.items, ...chests] });
  sink(floor, spec, (a, b, c) => { const box = { x0: min(a.x, b.x), y0: min(a.y, b.y), x1: max(a.x, b.x), y1: max(a.y, b.y) }; floor.solids.push({ a, b, source: c, thick: 0, box, n: { x: 0, y: 0 } }); });
  return { plan, floor };
}
// Lowers the floors that the level sinks. `wall` is told of every wall that comes with them
export function sink(floor, spec, wall) {
  for (const c of floor.rooms) { const q = spec.pits?.[c.item.id]; if (!q) continue;
    if (!q.half) { c.heightAt = (p) => c.item.level - drop(q, dist(p, c.item)); continue; }
    c.sunk = sunk(q, c.item); c.heightAt = (p) => c.item.level - c.sunk.depth(p);
    const block = (a, b) => wall(a, b, c);
    for (const [a, b] of c.sunk.walls) { const t = mul(sub(b, a), 0.5 / dist(a, b)), o = { x: t.y, y: -t.x }; block(a, b); block(add(a, o), add(b, o)); } for (const s of c.sunk.stairs) { const e = mul(sub(s.r, s.l), 0.5 / dist(s.l, s.r)); block(s.l, s.L); block(s.r, s.R); block(sub(s.l, e), sub(s.L, e)); block(add(s.r, e), add(s.R, e)); }
  }
}

const linear = new T.Color(), v3 = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), minus = (a, b) => a.map((x, i) => x - b[i]);
const unit = (a) => { const l = hypot(...a) || 1; return a.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// One thing that stands somewhere: its triangles, and where it is, so that the camera can look past it
class Piece {
  constructor(what) { this.what = what; this.batch = new Batch(); this.boxes = []; this.feet = []; this.hung = []; }
  face(P, tint, glow) {
    const n = unit(cross(minus(P[1], P[0]), minus(P[2], P[0]))), shade = glow ? 1 : 0.5 + 0.34 * max(0, n[1]) + 0.2 * abs(n[2]) + 0.07 * n[0];
    linear.setHex(tint).multiplyScalar(shade); if (glow) (this.batch.glows ??= []).push([this.batch.positions.length, this.batch.positions.length + (P.length - 2) * 9]);
    for (let i = 2; i < P.length; i++) for (const p of [P[0], P[i - 1], P[i]]) { this.batch.positions.push(...p); this.batch.colours.push(linear.r, linear.g, linear.b); }
  }
  hull(A, B, tint, glow) { const n = A.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.face([A[i], B[i], B[j], A[j]], tint, glow); } this.face(A, tint, glow); this.face(B.toReversed(), tint, glow); this.note([...A, ...B]); Object.assign(this.boxes.at(-1), { ends: [A, B], tint, glow }); }
  note(P) { const b = [0, 1, 2].map((k) => [min(...P.map((p) => p[k])), max(...P.map((p) => p[k]))]); this.boxes.push({ lo: b.map((x) => x[0]), hi: b.map((x) => x[1]), P }); }
  prism(poly, y, h, tint, glow) { this.hull(poly.map((p) => [p.x, y, p.y]), poly.map((p) => [p.x, y + h, p.y]), tint, glow); return this; }
  // w along the angle, d across it
  box(p, w, d, y, h, tint = C.stone, angle = 0, glow) { return this.prism(polygon({ x: p.x, y: p.y, w, h: d, angle, shape: 'rect' }), y, h, tint, glow); }
  drum(p, r, y, h, tint = C.stone, n = 8, top = r, glow) { const at = (R, Y) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * 2 * PI; return [p.x + cos(a) * R, Y, p.y + sin(a) * R]; }); this.hull(at(r, y), at(max(0.02, top), y + h), tint, glow); return this; }
  // a square beam between two places [x, y, z]
  bar(a, b, w, tint = C.stone, d = w, glow) { const t = unit(minus(b, a)), s = unit(abs(t[1]) > 0.97 ? cross(t, [0, 0, 1]) : cross(t, [0, 1, 0])), u = cross(s, t), at = (o) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([i, j]) => v3(v3(o, s, (i * w) / 2), u, (j * d) / 2)); this.hull(at(a), at(b), tint, glow); return this; }
  // a wheel or a barrel that lies on its side, its axle along the angle
  wheel(p, y, r, len, angle, tint = C.metal, n = 16, glow) { const u = dir(angle), at = (k) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI; return [p.x + u.x * k - u.y * cos(a) * r, y + sin(a) * r, p.y + u.y * k + u.x * cos(a) * r]; }); this.hull(at(-len / 2), at(len / 2), tint, glow); return this; }
  // a pointed arch from a to b that springs at y
  arch(a, b, y, w = 0.9, tint = C.stone, rise = 0.62) {
    const first = this.boxes.length, L = dist(a, b), n = 5, half = (t) => { const e = t < 0.5 ? t * 2 : 2 - t * 2; return y + L * rise * e ** 0.62; };
    for (let i = 0; i < 2 * n; i++) { const s = i / (2 * n), t = (i + 1) / (2 * n), p = mix(a, b, s), q = mix(a, b, t); this.bar([p.x, half(s), p.y], [q.x, half(t), q.y], w, tint, w * 0.9); }
    const own = {}; for (const o of this.boxes.slice(first)) o.of = own; for (const p of [a, b]) this.feet.push({ p: [p.x, y, p.y], what: 'arch', of: own });
    this.crown = y + L * rise; return this;
  }
}

// ready: a plan and its floor that are there already, as in Explore (js/halls/greybox.js)
export function stage(doc, spec, ready) {
  const { plan, floor } = ready ?? lay(doc, spec), items = floor.index, pieces = [], flats = new Batch(), ground = new Batch(), rims = [], stones = [];
  const k_ = {};
  const piece = (what) => { const p = new Piece(what); pieces.push(p); return p; };
  const room = (id) => floor.shapes.get(id), at = (id, u = 0, v = 0) => { const r = items.get(id); return { x: r.x + u * r.w, y: r.y + v * r.h }; }, level = (id) => items.get(id).level;
  const xyz = (p, y) => [p.x, y, p.y];

  /* ---------- floors and their rims ---------- */
  const flat = (poly, y, tint) => { const f = T.ShapeUtils.triangulateShape(poly.map((p) => new T.Vector2(p.x, p.y)), []); for (const t of f) ground.face(t.map((i) => xyz(poly[i], y)), tint); };
  const disc = (c, r, y, tint, batch = flats, n = 56) => batch.face(Array.from({ length: n }, (_, i) => xyz(add(c, mul(dir((i * 360) / n), r)), y)), tint);
  const band = (c, r, w, y, tint = C.inlay) => flats.ring(c, r, y, w, tint, 72);
  for (const c of floor.rooms) {
    const q = spec.pits?.[c.item.id], y = c.item.level;
    if (!q) { flat(c.poly, y, spec.tint?.[c.item.id] ?? 0xf1f0f6); } else if (c.sunk) {
      const { P, hole, walls, stairs } = c.sunk, V = (L) => L.map((p) => new T.Vector2(p.x, p.y)), all = [...c.poly, ...hole], low = y - q.deep;
      for (const t of T.ShapeUtils.triangulateShape(V(c.poly), [V(hole)])) ground.face(t.map((i) => xyz(all[i], y)), 0xf1f0f6);
      flat(P, low, 0xf1f0f6);
      for (const [a, b] of walls) { const w = new Piece('gallery wall'); flats.face([xyz(a, y), xyz(b, y), xyz(b, low), xyz(a, low)], 0x74757f); const t = mul(sub(b, a), 1 / dist(a, b)), o = { x: t.y * 0.3, y: -t.x * 0.3 }; if (-t.x > 0.35) w.box(add(mix(a, b), o), dist(a, b), 0.7, y, 0.14, C.pale, Math.atan2(t.y, t.x) * (180 / PI)); /* only a kerb on the side of the camera, or it hides the hero below */ else w.box(add(mix(a, b), o), dist(a, b), 0.6, y, 0.5, C.stone, Math.atan2(t.y, t.x) * (180 / PI)).box(add(mix(a, b), o), dist(a, b), 0.8, y + 0.5, 0.12, C.pale, Math.atan2(t.y, t.x) * (180 / PI)); pieces.push(w); }
      for (const s of stairs) { for (let i = 0; i < s.n; i++) { const at = (k, d) => add(k, mul(s.out, (d * s.run) / s.n)), h0 = low + (q.deep * i) / s.n, h1 = low + (q.deep * (i + 1)) / s.n; flats.face([xyz(at(s.l, i), h0), xyz(at(s.r, i), h0), xyz(at(s.r, i), h1), xyz(at(s.l, i), h1)], 0x5a5c69); flats.face([xyz(at(s.l, i), h1), xyz(at(s.r, i), h1), xyz(at(s.r, i + 1), h1), xyz(at(s.l, i + 1), h1)], i % 2 ? 0x9fa0aa : 0x8b8c98); }
        for (const [a, b] of [[s.l, s.L], [s.r, s.R]]) { flats.face([xyz(a, y), xyz(b, y), xyz(b, low), xyz(a, low)], 0x74757f); const w = new Piece('stair wall'), t = mul(sub(b, a), 1 / dist(a, b)), o = { x: t.y * 0.3, y: -t.x * 0.3 }, k = a === s.l ? -1 : 1; w.box(add(mix(a, b), mul(o, -k)), dist(a, b), 0.6, y, 0.5, C.pale, Math.atan2(t.y, t.x) * (180 / PI)); pieces.push(w); } }
    } else {
      // the floor round the pit, every step of it, and its bottom
      const N = 72, ring = Array.from({ length: N }, (_, i) => dir((i * 360) / N)), n = max(1, round(q.deep / 0.17)), o = c.item;
      const out = ring.map((u) => { let lo = q.outer, hi = 200; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (contains(c.poly, add(o, mul(u, m)))) lo = m; else hi = m; } return add(o, mul(u, lo)); });
      // corners of the room lie between two rays
      const all = [...out.map((p, i) => [i, p]), ...c.poly.map((p) => [(((Math.atan2(p.y - o.y, p.x - o.x) / (2 * PI)) * N) + N) % N, p])].sort((a, b) => a[0] - b[0]);
      all.forEach(([i, p], k) => { const [j, r] = all[(k + 1) % all.length], a = add(o, mul(dir((i * 360) / N), q.outer)), b = add(o, mul(dir((j * 360) / N), q.outer)); ground.face([xyz(p, y), xyz(r, y), xyz(b, y), xyz(a, y)], 0xf1f0f6); });
      for (let s = 0; s < n; s++) {
        const r0 = q.outer - ((q.outer - q.inner) * s) / n, r1 = q.outer - ((q.outer - q.inner) * (s + 1)) / n, h0 = y - (q.deep * s) / n, h1 = y - (q.deep * (s + 1)) / n;
        ring.forEach((u, i) => { const w = ring[(i + 1) % N]; flats.face([xyz(add(o, mul(u, r0)), h0), xyz(add(o, mul(w, r0)), h0), xyz(add(o, mul(w, r0)), h1), xyz(add(o, mul(u, r0)), h1)], 0x5a5c69); flats.face([xyz(add(o, mul(u, r0)), h1), xyz(add(o, mul(w, r0)), h1), xyz(add(o, mul(w, r1)), h1), xyz(add(o, mul(u, r1)), h1)], s % 2 ? 0x9fa0aa : 0x8b8c98); });
      }
      disc(o, q.inner, y - q.deep, 0xf1f0f6, ground, N);
    }
    if (c.item.clear) band(c.item, c.item.clear / 2, 0.1, height(floor, c.item) + (q && c.item.clear / 2 > q.inner ? q.deep : 0) + 0.03, 0xe8d6a8);
  }
  for (const c of floor.roads) {
    const w = c.item.width / 2, P = (s, d, y) => xyz(onPath(c, s, d), y), end = c.s0 + c.flight;
    const strip_ = (a, b, y, z, b_ = ground, tint = 0xd5deeb) => b - a > 1e-3 && b_.face([P(a, -w, y), P(b, -w, z), P(b, w, z), P(a, w, y)], tint);
    // where a slanting way meets a room its corners reach further in or stop short: run on a little below the floor of the room
    strip_(max(0, c.entry - w), c.s0, c.low - 0.012, c.low - 0.012); strip_(end, min(c.span, c.leave + w), c.high - 0.012, c.high - 0.012);
    if (c.item.type === 'stairs' && c.rise) for (let i = 0, n = c.steps; i < n; i++) { const a = c.s0 + (c.flight * i) / n, b = c.s0 + (c.flight * (i + 1)) / n, y0 = c.low + (c.rise * i) / n, y1 = c.low + (c.rise * (i + 1)) / n, t = max(y0, y1), s = c.rise > 0 ? a : b; strip_(a, b, t, t, flats, i % 2 ? 0x8b8c98 : 0x9fa0aa); flats.face([P(s, -w, y0), P(s, w, y0), P(s, w, y1), P(s, -w, y1)], 0x5a5c69); }
    else strip_(c.s0, end, c.low, c.high);
  }
  // a floor is a slab of stone, and so is a way: neither is a sheet of paper from below
  const wall_ = (a, b, w, lo, hi, k = 0) => { const t = mul(sub(b, a), w / 2 / dist(a, b)), n = { x: -t.y, y: t.x }, at = (p, z) => [[add(p, n), lo], [add(p, n), hi], [sub(p, n), hi], [sub(p, n), lo]].map(([q, y]) => xyz(q, y + z)); stones.push({ ends: [at(a, 0), at(b, k)] }); };
  for (const c of floor.rooms) { const q = spec.pits?.[c.item.id], y = c.item.level - (q?.deep ?? 0); piece('footing').prism(c.poly, y - 3.4, 3.3, C.dark); }
  for (const c of floor.roads) { const w = c.item.width / 2, cut = [c.entry, c.s0, c.s0 + c.flight, c.leave], q = piece('footing'), P = (s, d, y) => xyz(onPath(c, s, d), y); for (let i = 1; i < 4; i++) { const [a, b] = [cut[i - 1], cut[i]]; if (b - a < 0.05) continue; const ya = c.heightAt(onPath(c, a)) - 0.3, yb = c.heightAt(onPath(c, b)) - 0.3; q.hull([P(a, -w, ya - 1.5), P(a, w, ya - 1.5), P(a, w, ya), P(a, -w, ya)], [P(b, -w, yb - 1.5), P(b, w, yb - 1.5), P(b, w, yb), P(b, -w, yb)], C.dark); } }
  // The floor is laid in parts: a border along the walls, a way of larger slabs where people walked, graves near the walls. All of it pale and quiet
  const lie = (P, y, tint) => ground.face(P.map((p) => xyz(p, y + 0.018)), tint), laid = (c, P) => P.every((p) => contains(c.poly, p)) && !(c.sunk && P.some((p) => contains(c.sunk.hole, p) || atEdge(c.sunk.hole, p).d < 0.2)) && !(spec.pits?.[c.item.id]?.outer && P.some((p) => dist(p, c.item) < spec.pits[c.item.id].outer + 0.1));
  for (const c of floor.rooms) {
    const shade = spec.tint?.[c.item.id], tone = (t) => (shade === undefined ? t : [16, 8, 0].reduce((v, k) => v | (round((((t >> k) & 255) * ((shade >> k) & 255)) / 242) << k), 0)), put = [], marks = plan.items.filter((i) => i.type === 'zone' && !i.solid).map((i) => polygon(i)), clearOf = (P) => marks.every((m) => apart(P, m) > 0.3), y = c.item.level, o = c.center, pit = spec.pits?.[c.item.id], inset = (p, d) => { const v = sub(p, o), l = hypot(v.x, v.y); return add(o, mul(v, (l - d) / l)); };
    c.edges.forEach(([a, b]) => { const P = [a, b, inset(b, 1.7), inset(a, 1.7)], Q = [inset(a, 1.7), inset(b, 1.7), inset(b, 1.95), inset(a, 1.95)]; if (laid(c, Q)) { lie(P, y, tone(0xd2d2dc)); lie(Q, y, tone(0xb4b4c0)); } });
    for (const r of floor.roads) { if (r.start !== c && r.end !== c) continue; const m = r.start === c ? onPath(r, r.entry) : onPath(r, r.leave), stop = c.item.clear ? max(c.item.clear / 2 + 0.5, pit?.outer ?? 0) : 3, L = dist(m, o) - stop, t = mul(sub(o, m), 1 / dist(m, o)), n = { x: -t.y, y: t.x }, w = min(2.4, r.item.width / 2 - 1);
      for (let d = 2.1, i = 0; d + 2 < L; i++) { const l = 1.7 + chance(m.x, m.y, i) * 0.9; for (const [u0, u1] of i % 2 ? [[-w, -0.05], [0.05, w]] : [[-w, -w / 3 - 0.05], [-w / 3 + 0.05, w]]) { const P = [[d, u0], [d, u1], [d + l, u1], [d + l, u0]].map(([e, u]) => add(add(m, mul(t, e)), mul(n, u))); if (chance(P[0].x, P[0].y) < 0.1 || !laid(c, P) || !clearOf(P) || put.some(([q, e]) => e !== r && dist(q, P[0]) < 4.4)) continue; put.push([P[0], r]); lie(P, y + 0.012, tone([0xffffff, 0xe4e4ee, 0xdadae6][Math.floor(chance(P[0].x, P[0].y, 2) * 3)])); } d += l + 0.1; } }
    // grave slabs, each worn a little differently
    for (let i = 0, k = 0; i < 60 && k < (c.item.w * c.item.h) / 260; i++) { const [a, b] = c.edges[Math.floor(chance(o.x, o.y, i + 50) * c.edges.length)], p = inset(mix(a, b, 0.1 + 0.8 * chance(o.x, o.y, i + 90)), 4 + chance(o.x, o.y, i + 130) * 3), w = 1.1 + chance(p.x, p.y) * 0.4, angle = Math.atan2(b.y - a.y, b.x - a.x) * (180 / PI) + 90, P = polygon({ ...p, w: w * 1.9, h: w, angle, shape: 'rect' }), Q = polygon({ ...p, w: w * 1.9 - 0.3, h: w - 0.3, angle, shape: 'rect' }); if ((c.item.clear && dist(p, o) < c.item.clear / 2 + 1.6) || !laid(c, P) || !clearOf(P) || put.some(([q]) => dist(q, p) < 3.6)) continue; if (plan.items.some((i) => (i.type === 'start' || i.type === 'exit') && dist(i, p) < 3.6)) continue; k++; put.push([p]); lie(P, y + 0.02, tone(0xb2b2bf)); lie(Q, y + 0.032, tone(0xd3d3dd)); flats.face(polygon({ ...world({ ...p, angle }, { x: -w * 0.35, y: 0 }), w: w * 0.7, h: 0.12, angle, shape: 'rect' }).map((q) => xyz(q, y + 0.055)), 0x8d8d9b); }
  }
  // low walls: 0.6 m, so that they never hide the hero
  for (const s of floor.outer) {
    const c = s.source, cut = [0, 1];
    if (c.flight && c.rise) { const along = (p) => (p.x - c.a.x) * c.forward.x + (p.y - c.a.y) * c.forward.y, a = along(s.a), b = along(s.b); if (abs(b - a) > 1e-3) for (const q of [c.s0, c.s0 + c.flight]) { const t = (q - a) / (b - a); if (t > 0 && t < 1) cut.push(t); } }
    cut.sort((a, b) => a - b); const b = new Batch();
    for (let i = 1; i < cut.length; i++) { const u = mix(s.a, s.b, cut[i - 1]), v = mix(s.a, s.b, cut[i]); if (dist(u, v) < 0.01) continue; const y = c.heightAt(u), k = c.heightAt(v) - y, deep = c.item.type === 'bridge' ? 1.6 : 6; b.beam(u, v, 0.5, y - deep, deep + 0.18, C.stone, k); wall_(u, v, 0.5, y - deep, y + 0.18, k); const N = max(1, round(dist(u, v) / 2.4)); for (let j = 0; j < N; j++) { const g = mix(u, v, j / N), h = mix(u, v, (j + 1) / N), z = y + (k * j) / N, whole = spec.whole?.includes(c.item.id) || chance(g.x, g.y) > 0.22; b.beam(g, h, 0.5, z, whole ? 0.6 : 0.15 + 0.3 * chance(g.x, g.y, 1), C.stone, k / N); if (whole) wall_(g, h, 0.6, z, z + 0.62, k / N); if (whole) b.beam(g, h, 0.66, z + 0.5, 0.12, C.pale, k / N); } }
    rims.push(b);
  }

  /* ---------- where things go ---------- */
  // The rim of a room as lines, only where `faces(n)` likes the way it looks out. Ways in and out are left open
  const shaft = (q, p, w, y, h, a = 0, tint = C.stone) => q.box(p, w * 0.74, w * 0.74, y, h, tint, a).box(p, w, w * 0.36, y, h, tint, a).box(p, w * 0.36, w, y, h, tint, a);
  // a stump: what is left of a pier, each part of it broken off at its own height
  const stump = (q, p, w, y, h, a) => { for (const [u, v, k] of [[-1, -1, 1], [1, -1, 0.8], [1, 1, 0.55], [-1, 1, 0.7]]) q.box(world({ ...p, angle: a }, { x: (u * w) / 4, y: (v * w) / 4 }), w / 2, w / 2, y, h * k, C.stone, a); };
  const debris = (p, y, s, angle, drum) => { const q = piece('fallen stone'), f = (u, v) => world({ ...p, angle }, { x: u, y: v }); if (drum) { q.wheel(f(-s * 0.35, 0), y + s * 0.42, s * 0.42, s * 1.4, angle, C.stone, 8); q.wheel(f(s * 0.75, s * 0.1), y + s * 0.38, s * 0.38, s * 0.55, angle + 24, C.pale, 8); } else { q.box(p, s * 1.6, s, y, s * 0.55, C.stone, angle); q.box(f(s * 0.2, 0), s * 0.8, s * 0.7, y + s * 0.5, s * 0.4, C.pale, angle + 28); q.box(f(-s * 0.4, s * 0.1), s * 0.5, s * 0.5, y + s * 0.5, s * 0.2, C.dark, angle - 15); } };
  // a strut that leans on a wall from a pier of its own, out over the clouds
  const buttress = (p, n, y, h, reach = 8) => { const o = add(p, mul(n, reach)), a = Math.atan2(n.y, n.x) * (180 / PI); if (!free(o, 2.4)) return; const q = piece('flying buttress'); q.box(o, 2.6, 1.6, min(y - 30, -20), max(30, y + 20) + h * 0.62, C.stone, a).drum(o, 1.1, y + h * 0.62, h * 0.24, C.pale, 4, 0.05); const L = [[0.12, 0.6], [0.35, 0.74], [0.65, 0.88], [1, 0.95]].map(([t, k]) => xyz(mix(o, p, t), y + h * k)); L.forEach((v, i) => i && q.bar(L[i - 1], v, 0.9, C.stone, 1.3)); };
  // The west front of a church, or what is left of it: a door, a rose window, a gable of which one side has come down. It runs along `angle`
  const facade = (p, w, h, y, angle = 0, { base = 34, fall = chance(p.x, p.y) < 0.5 ? -1 : 1, lit = false } = {}) => {
    const q = piece('west front'), f = (u, v = 0) => world({ ...p, angle }, { x: u, y: v }), n = round(w / 1.5), s = w / n, R = w * 0.17, ry = h * 0.62, door = w * 0.12, dh = h * 0.34;
    for (let i = 0; i < n; i++) {
      const u = -w / 2 + (i + 0.5) * s, e = abs(u) / (w / 2), side_ = u * fall > 0, top = y + h * (e > 0.74 ? 0.98 : 1.12 - 0.5 * e) * (side_ ? 1 - 0.55 * e : 1) - chance(p.x + i, p.y, 5) * h * (side_ ? 0.14 : 0.03), holes = [];
      if (abs(u) < R) { const d = sqrt(R * R - u * u); holes.push([y + ry - d, y + ry + d]); }
      if (abs(u) < door) holes.unshift([y - 0.5, y + dh * (1 - 0.45 * (abs(u) / door) ** 1.6)]);
      for (const d of [-1, 1]) if (abs(u - d * w * 0.33) < w * 0.055) holes.push([y + h * 0.2, y + h * (0.56 - 0.9 * (abs(u - d * w * 0.33) / w))]);
      let lo = y - base; for (const [a, b] of holes) { if (a > lo) q.box(f(u), s + 0.02, 2, lo, min(a, top) - lo, C.stone, angle); lo = b; } if (top > lo + 1.6) q.box(f(u), s + 0.02, 2, lo, top - lo, C.stone, angle);
    }
    const at_ = (a, r) => { const o = f(cos(a) * r); return [o.x, y + ry + sin(a) * r, o.y]; };
    for (let i = 0; i < 24; i++) q.bar(at_((i * PI) / 12, R), at_(((i + 1) * PI) / 12, R), 1.1, C.pale, 2.6); for (let i = 0; i < 12; i++) { if (chance(p.x, p.y, i + 20) < 0.3) continue; q.bar(at_((i * PI) / 6, R * 0.3), at_((i * PI) / 6, R), 0.45, C.pale); q.bar(at_((i * PI) / 6, R * 0.3), at_(((i + 1) * PI) / 6, R * 0.3), 0.45, C.pale); q.bar(at_((i * PI) / 6, R * 0.68), at_(((i + 1) * PI) / 6, R * 0.68), 0.35, C.pale); }
    for (const u of [-0.5, -0.24, 0.24, 0.5]) { const H = h * (u * fall > 0 ? 0.62 : 0.92) * (abs(u) < 0.3 ? 0.9 : 1); q.box(f(u * w), 2.2, 4.4, y - base, base + H, C.dark, angle); if (u * fall <= 0) q.drum(f(u * w), 1.6, y + H, h * 0.2, C.pale, 4, 0.05); }
  };
  const rim = (id, faces) => {
    const c = room(id), S = floor.outer.filter((s) => s.source === c).map(({ a, b }) => { const m = mix(a, b), n = mul(strip(a, b, 2)[0] ? sub(mix(strip(a, b, 2)[0], strip(a, b, 2)[1]), m) : m, 1), o = contains(c.poly, add(m, mul(n, 0.05))) ? mul(n, -1) : n; return { a, b, n: o }; }).filter((s) => dist(s.a, s.b) > 0.05 && faces(s.n));
    const runs = []; const near = (p, q) => dist(p, q) < 0.03;
    for (const s of S) runs.push([s]);
    for (let again = true; again; ) { again = false; for (let i = 0; i < runs.length && !again; i++) for (let j = 0; j < runs.length; j++) if (i !== j && near(runs[i].at(-1).b, runs[j][0].a)) { runs[i].push(...runs[j]); runs.splice(j, 1); again = true; break; } }
    return runs;
  };
  // places along such a line, about `every` metres apart, `out` metres outside the floor
  const places = (run, every, out, inset = 0.8) => { const L = run.reduce((t, s) => t + dist(s.a, s.b), 0) - 2 * inset; if (L < 1) return []; const n = max(1, round(L / every)); return Array.from({ length: n + 1 }, (_, i) => { let d = inset + (L * i) / n; for (const s of run) { const l = dist(s.a, s.b); if (d <= l + 1e-6 || s === run.at(-1)) { const p = mix(s.a, s.b, min(1, d / l)); return { ...add(p, mul(s.n, out)), n: s.n, foot: p }; } d -= l; } }); };
  const faces = { n: (n) => n.y < -0.35, s: (n) => n.y > 0.35, w: (n) => n.x < -0.6, e: (n) => n.x > 0.6 }, side = (names) => (n) => [...names].some((k) => faces[k](n));

  // Is there no floor within r of this place?
  const free = (p, r = 0.7) => floor.cells.every((c) => !contains(c.poly, p) && atEdge(c.poly, p).d > r);

  // What stands outside the floor needs the floor carried on under it
  const corbel = (e, p, y, w = 1.6) => { const L = dist(e, p) + w / 2, t = mul(sub(p, e), 1 / dist(e, p)), a = Math.atan2(t.y, t.x) * (180 / PI), q = piece('corbel'), m = add(e, mul(t, L / 2)); q.box(m, L, w, y - 1.3, 1.29, C.stone, a); q.box(add(e, mul(t, L * 0.3)), L * 0.6, w * 0.8, y - 2.6, 1.32, C.dark, a); };
  // the same, for a place of which only the room is known
  const ledge = (id, p, y = level(id)) => { const e = atEdge(room(id).poly, p); if (!contains(room(id).poly, p)) corbel(e.q, p, y - 0.02); };
  // An aisle outside the low wall, out of reach and full of what was left there: the room goes on past its edge without taking any of the fight's
  // floor. Its outer edge has broken away, more in one place than in another
  const aisle = (id, sides, { d = 5.2, sets: things = [], every = 6.5 } = {}) => {
    const y = level(id); let n = 0;
    for (const run of rim(id, side(sides))) {
      const far = (p, m, k) => add(p, mul(m, k)), deep = (p) => d * (0.72 + 0.4 * chance(p.x, p.y, 21));
      run.forEach((s, i) => {
        const L = dist(s.a, s.b), N = max(1, round(L / 2.6)), T_ = Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x) * (180 / PI);
        for (let j = 0; j < N; j++) { const a = mix(s.a, s.b, j / N), b = mix(s.a, s.b, (j + 1) / N), k = deep(a), P = [a, b, far(b, s.n, k), far(a, s.n, k)]; if (![mix(a, b), ...P.slice(2), mix(P[2], P[3]), far(mix(a, b), s.n, k / 2)].every((p, m) => m === 0 || free(p, 0.5))) continue; const q = piece('aisle'); q.prism(P, y - 1.6, 1.59, C.stone); q.prism([a, b, far(b, s.n, k * 0.6), far(a, s.n, k * 0.6)], y - 5, 3.45, C.dark); ground.face([...P].map((p) => xyz(p, y + 0.01)), 0xdcdce6); s.kept ??= []; s.kept.push([j / N, (j + 1) / N]); }
        const m = run[i + 1]; if (!m || !s.kept?.length || s.n.x * m.n.x + s.n.y * m.n.y > 0.999) return;
        // an outer corner is filled out as well
        const e = s.b, f = mul(add(s.n, m.n), 1 / (1 + s.n.x * m.n.x + s.n.y * m.n.y)), P = [e, far(e, s.n, d * 0.8), far(e, f, d * 0.8), far(e, m.n, d * 0.8)]; if (s.n.x * m.n.y - s.n.y * m.n.x === 0 || !P.slice(1).every((p) => free(p, 0.5))) return; piece('aisle').prism(P, y - 1.6, 1.58, C.stone).prism([e, far(e, s.n, d * 0.45), far(e, f, d * 0.45), far(e, m.n, d * 0.45)], y - 5, 3.45, C.dark); ground.face(P.map((p) => xyz(p, y + 0.008)), 0xdcdce6);
      });
      if (things.length) for (const s of run) { const L = dist(s.a, s.b), k = Math.floor((L - 1) / every); for (let i = 0; i < k; i++) { const u = (i + 0.5) / k, p = far(mix(s.a, s.b, u), s.n, 0), name = things[n++ % things.length], set = SETS[name], w = set.w / 2 / L, v = 1.9 + set.d / 2; if (!s.kept || ![u - w, u, u + w].every((q) => s.kept.some(([a, b]) => q >= a - 1e-6 && q <= b + 1e-6 && deep(mix(s.a, s.b, a)) > v + set.d / 2)) || (set.h > 1.8 && s.n.y > 0.35)) continue; drawSet(k_, name, { ...far(p, s.n, v), angle: Math.atan2(-s.n.y, -s.n.x) * (180 / PI) - 90 }, y); } }
    }
  };
  /* ---------- masses ---------- */
  // Piers along the rim with pointed arches between them. broken: every so many-th arch has fallen. A tall row on the south side opens for the camera
  const arcade = (id, sides, { h = 9, every = 7.5, w = 1.5, broken = 0, hang } = {}) => {
    const y = level(id); let k = 0;
    for (const run of rim(id, side(sides))) { const P = places(run, every, w * 0.5 + 0.4).map((p) => (free(p, w * 0.5 + 0.39) ? p : null)); P.forEach((p, i) => {
      if (!p) return; const a = Math.atan2(p.n.x, -p.n.y) * (180 / PI), luck = chance(p.x, p.y), snapped = (broken && ++k % broken === 0) || luck < 0.12, H = h * 0.62, south = p.n.y > 0.35, b = piece('pier');
      if (snapped) { stump(b, p, w, y - 6, 6 + h * (0.28 + luck * 0.4), a); } else { shaft(b, p, w, y - 6, 6 + H, a); ((k_.whole ??= {})[id] ??= []).push(p); b.box(p, w + 0.25, w + 0.25, y + H, 0.45, C.pale, a); if (!south && h >= 9 && chance(p.x, p.y, 2) < 0.6) buttress(p, p.n, y, h * 1.15); }
      b.box(p, w + 0.35, w + 0.35, y, 0.9, C.dark, a).drum(p, w * 0.2, y - 9, 3.1, C.dark, 4, w * 0.62);
      const q = P[i + 1]; if (!q || dist(p, q) < 2.2) return;
      const L = dist(p, q), rise = h * 0.38, foot = y + H + 0.3, gone = (broken && (k + 1) % broken === 0) || chance(q.x, q.y) < 0.12, luck2 = chance(p.x, q.y, 7), t = Math.atan2(q.y - p.y, q.x - p.x) * (180 / PI);
      // where one side has fallen, a stub of the arch still leans out from the other
      if (snapped || gone || luck2 < 0.14) { const g = piece('broken arch'), stub = (from, to) => { const f = (e) => xyz(mix(from, to, e / 2), foot + rise * e ** 0.62); for (const [u, v] of [[0, 0.16], [0.16, 0.34], [0.34, 0.5]]) g.bar(f(u), f(v), 1, C.stone, 0.95); }; if (!snapped) stub(p, q); if (!gone) stub(q, p); return; }
      const g = piece('arch').arch(p, q, foot, 1, C.stone, rise / L);
      // the wall that the arch carried, as much of it as still stands
      if (!south && h >= 9 && luck2 < 0.8) { const n = max(4, round(L / 1.1)); for (let j = 0; j < n; j++) { const u = (j + 0.5) / n, e = u < 0.5 ? u * 2 : 2 - u * 2, lo = foot + rise * e ** 0.62 + 0.2, hi = foot + rise + h * (0.12 + 0.42 * chance(p.x + round(j / 2), q.y, 9) + 0.12 * chance(p.x + j, q.y, 11)), m = mix(p, q, u); g.box(m, L / n + 0.02, 0.9, lo, hi - lo, C.stone, t); } }
      // a torn banner, high under the crown and outside the edge
      if (!south && h >= 9 && L > 5 && luck2 > 0.62) { const m = mix(p, q), l = h * (0.2 + 0.14 * luck), T2 = piece('banner'); T2.box(m, min(1.9, L * 0.3), 0.1, foot + rise - 0.3 - l, l, 0x77596a, t).box(world({ ...m, angle: t }, { x: min(1.9, L * 0.3) * 0.22, y: 0 }), min(1.9, L * 0.3) * 0.5, 0.1, foot + rise - 0.3 - l * 1.35, l * 0.37, 0x77596a, t); }
      if (hang) chandelier(mix(p, q), y + H - 1, 2.2, foot + rise - 0.2);
    }); }
  };
  const backwall = (id, sides, { h = 8, out = 0.9 } = {}) => { const y = level(id); for (const run of rim(id, side(sides))) for (const s of run) { const a = add(s.a, mul(s.n, out)), b = add(s.b, mul(s.n, out)), n = max(1, round(dist(a, b) / 9)); for (let i = 0; i < n; i++) { const p = mix(a, b, i / n), q = mix(a, b, (i + 1) / n); const g = piece('wall'), l = dist(p, q), t = Math.atan2(q.y - p.y, q.x - p.x) * (180 / PI), N = max(2, round(l / 1.5)); for (let j = 0; j < N; j++) { const m = mix(p, q, (j + 0.5) / N); g.box(m, l / N + 0.02, 1, y - 6, 6 + h * (0.84 + 0.2 * chance(m.x, m.y, 1) + 0.3 * chance(p.x, p.y, 2)), C.stone, t); } } } };
  // a pier that stands on the floor itself. Give it a solid zone of the same size, so that nobody walks through it
  const pier = (p, y, w, h, angle = 0) => shaft(piece('column'), p, w, y, h, angle).box(p, w + 0.35, w + 0.35, y, 0.7, C.dark, angle).box(p, w + 0.35, w + 0.35, y + h - 0.4, 0.4, C.pale, angle);
  const span = (a, b, y, top, w = 0.8, sound) => { const g = piece('arch'), t = top - y; if (sound || chance(a.x, b.y, 4) > 0.24) { g.arch(a, b, y, w, C.stone, t / dist(a, b)); return; } const f = (from, to, e) => xyz(mix(from, to, e / 2), y + t * e ** 0.62), stop = 0.35 + chance(a.y, b.x) * 0.4; for (const [p, q, e] of [[a, b, stop], [b, a, 0.3]]) for (let i = 0; i < 3; i++) g.bar(f(p, q, (e * i) / 3), f(p, q, (e * (i + 1)) / 3), w, C.stone); };
  // a rock adrift in the clouds with a ruin on it
  const islet = (p, y, r, ruin = 9) => { const q = piece('islet'); q.drum(p, r * 0.15, y - r * 1.7, r * 1.7, C.dark, 7, r); for (const [u, v, h] of [[-0.45, -0.1, 1], [0.05, -0.2, 0.75], [0.5, 0.1, 0.45]]) q.box(add(p, { x: u * r, y: v * r }), r * 0.18, r * 0.18, y, ruin * h, C.stone); q.arch(add(p, { x: -0.45 * r, y: -0.1 * r }), add(p, { x: 0.05 * r, y: -0.2 * r }), y + ruin * 0.6, r * 0.1, C.stone, 0.6); };
  // what a long way stands on, going down into the clouds
  const legs = (id, every = 15, base) => { const c = room(id), L = c.leave - c.entry, n = max(1, round(L / every)), a = Math.atan2(c.forward.y, c.forward.x) * (180 / PI), w = c.item.width; let last; for (let i = 0; i <= n; i++) { const s = c.entry + (L * i) / n, p = onPath(c, s), y = c.heightAt(p) - 2; piece('leg').box(p, 2.4, w - 0.6, base ?? y - 26, y - (base ?? y - 26), C.dark, a); if (last) for (const d of [-1, 1]) piece('under arch').arch(onPath(c, last[0], (d * (w - 1)) / 2), onPath(c, s, (d * (w - 1)) / 2), min(y, last[1]) - 6, 0.9, C.dark, 5 / (s - last[0])); last = [s, y]; } };
  // Walls all round a room, high enough for the game camera to be inside with the hero. Doorways stay open to 9 m. `windows`: which
  // sides have tall pointed openings. Each side is one piece, so that a whole side steps back at once, and so is the roof
  const indoors = (id, h, { out = 2.6, windows = '', bay = 7.4, holes = [] } = {}) => {
    const c = room(id), y = level(id), O = floor.outer.filter((s) => s.source === c);
    c.edges.forEach(([a, b]) => {
      const L = dist(a, b), t = mul(sub(b, a), 1 / L), m = mix(a, b), n0 = { x: t.y, y: -t.x }, n = contains(c.poly, add(m, mul(n0, 0.05))) ? mul(n0, -1) : n0, q = piece('hall wall'), A = Math.atan2(t.y, t.x) * (180 / PI), at_ = (u) => add(add(a, mul(t, u)), mul(n, out)), open_ = windows && side(windows)(n);
      const shut = (u) => { const p = add(a, mul(t, u)); return free(at_(u), 0.9) && (u < 0.3 || u > L - 0.3 || O.some((s) => atEdge([s.a, s.b, s.b], p).d < 0.05)); };
      const step = 0.8, N = round((L + 3) / step), put = (u0, u1, lo, hi) => u1 - u0 > 0.01 && hi > lo && q.box(at_((u0 + u1) / 2), u1 - u0 + 0.02, 1.2, lo, hi - lo, C.stone, A);
      { const ends = []; for (let i = 0; i <= N; i++) { const u = max(0, min(L, -1.5 + i * step)); if (shut(u)) { const e = ends.at(-1); if (e && u - e[1] < step + 0.01) e[1] = u; else ends.push([u, u]); } } for (const [u0, u1] of ends) if (u1 - u0 > 0.3) { const P = [add(a, mul(t, u0)), add(a, mul(t, u1)), add(add(a, mul(t, u1)), mul(n, out)), add(add(a, mul(t, u0)), mul(n, out))]; piece('aisle').prism(P, y - 1.4, 1.38, C.stone); ground.face(P.map((p) => xyz(p, y + 0.01)), 0xd2d2dc); } }
      let from = -1.5, was = shut(from); for (let i = 1; i <= N + 1; i++) { const u = -1.5 + i * step, now = i <= N && shut(u); if (now === was && i <= N) continue; const to = min(u, L + 1.5);
        if (!was) put(from, to, y + 9, y + h); else if (!open_ || to - from < bay) put(from, to, y - 8, y + h);
        else { const k = round((to - from) / bay), w = (to - from) / k; for (let j = 0; j < k; j++) { const s = from + j * w, z = s + w; put(s, s + 1.1, y - 8, y + h); put(z - 1.1, z, y - 8, y + h); put(s + 1.1, z - 1.1, y - 8, y + 1); put(s + 1.1, z - 1.1, y + h * 0.72, y + h); q.arch(at_(s + 1), at_(z - 1), y + h * 0.52, 1, C.pale, 0.95); q.box(at_((s + z) / 2), 0.35, 0.5, y + 1, h * 0.72, C.pale, A); } }
        from = u; was = now; }
    });
    const grown = c.poly.map((p) => { const d = sub(p, c.item), l = hypot(d.x, d.y); return add(p, mul(d, (out + 1) / l)); }); const roof = piece('roof'), B = { x0: min(...grown.map((p) => p.x)), x1: max(...grown.map((p) => p.x)), y0: min(...grown.map((p) => p.y)), y1: max(...grown.map((p) => p.y)) }, s = 3;
    // it has fallen in at two places
    for (let x = B.x0; x < B.x1; x += s) for (let z = B.y0; z < B.y1; z += s) { const p = { x: x + s / 2, y: z + s / 2 }; if (!contains(grown, p) || holes.some(([u, v, r]) => hypot(p.x - u, p.y - v) < r + 2.4 * (chance(p.x, p.y) - 0.5))) continue; roof.box(p, s + 0.02, s + 0.02, y + h, 1.2, C.dark); }
  };

  // clusters of candles along the low wall round a room
  const candles = (id, every = 2.6) => { const q = piece('candles'), y = level(id) + 0.61; let i = 0; for (const run of rim(id, () => true)) for (const p of places(run, every, 0, 0.6)) { i++; q.box(p, 0.3, 0.3, y - 0.66, 0.65, C.wax); q.drum(p, 0.13, y, 0.35 + (i % 3) * 0.18, C.fire, 5, 0.08, true); if (i % 2) q.box(add(p, mul(p.n, 0.3)), 0.8, 0.12, y - 0.9 - (i % 3) * 0.4, 1 + (i % 3) * 0.4, C.wax, Math.atan2(p.n.x, -p.n.y) * (180 / PI)); } };

  /* ---------- far masses: they rise out of the clouds, so the game camera, which looks down, sees them past the rims ---------- */
  // a tower with buttresses, lit windows and a spire. w: its width, top: where its walls end
  const keep = (p, w, top, { angle = 0, base = -46, spire = w * 1.5 } = {}) => {
    const q = piece('great tower'), f = (u, v) => world({ ...p, angle }, { x: u, y: v }), H = top - base; q.box(p, w, w, base, H, C.stone, angle); q.box(p, w + 1.4, w + 1.4, top, 1.6, C.pale, angle).box(p, w + 1.2, w + 1.2, base + H * 0.55, 1.2, C.dark, angle);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { q.box(f((a * w) / 2, (b * w) / 2), w * 0.24, w * 0.24, base, H * 0.86, C.dark, angle); q.drum(f((a * w) / 2, (b * w) / 2), w * 0.17, base + H * 0.86, w * 0.5, C.pale, 4, 0.05); }
    for (let y = base + H * 0.3, i = 0; y < top - w * 0.4; y += w * 0.62, i++) for (const u of i % 2 ? [-0.2, 0.2] : [0]) for (const s of [-1, 1]) { q.box(f(u * w, (s * w) / 2), w * 0.1, 0.5, y, w * 0.32, i % 3 ? C.dark : C.fire, angle, i % 3 === 0); q.box(f((s * w) / 2, u * w), 0.5, w * 0.1, y, w * 0.32, i % 3 ? C.dark : C.fire, angle, i % 3 === 0); }
    if (spire && chance(p.x, p.y, 6) < 0.45) q.drum(p, w * 0.6, top + 1.6, spire, C.dark, 8, 0.1);
    else for (let i = 0; i < 5; i++) for (const [u, v] of [[(i + 0.5) / 5 - 0.5, -0.45], [(i + 0.5) / 5 - 0.5, 0.45], [-0.45, (i + 0.5) / 5 - 0.5], [0.45, (i + 0.5) / 5 - 0.5]]) q.box(f(u * w, v * w), abs(v) === 0.45 ? w / 5 : w * 0.1, abs(v) === 0.45 ? w * 0.1 : w / 5, top + 1, w * (0.08 + 0.6 * chance(p.x + u * 9, p.y + v * 9, 8)), C.stone, angle);
  };
  // two storeys of arches from a to b
  const aqueduct = (a, b, top, { base = -46, every = 15, w = 4, broken = 0 } = {}) => { const L = dist(a, b), n = max(1, round(L / every)), t = Math.atan2(b.y - a.y, b.x - a.x) * (180 / PI), mid = base + (top - base) * 0.55; for (let i = 0; i <= n; i++) { const p = mix(a, b, i / n), cut = broken && i % broken === broken - 1, q = piece('aqueduct'); q.box(p, w * 0.9, w, base, (cut ? mid - 3 : top) - base, C.stone, t); const r = i < n && mix(a, b, (i + 1) / n), next = broken && (i + 1) % broken === broken - 1; if (!r) continue; q.arch(p, r, mid - 5, 2, C.stone, 5 / dist(p, r)).box(mix(p, r), dist(p, r), w * 0.8, mid, 1.5, C.pale, t); if (!cut && !next) q.arch(p, r, top - 6, 1.8, C.stone, 5 / dist(p, r)).box(mix(p, r), dist(p, r), w, top, 1.6, C.pale, t); } };
  // a winding wheel as tall as a church, between two legs
  const mill = (p, y, r, angle = 0, base = -46) => { const u = dir(angle), n = { x: -u.y, y: u.x }, q = piece('great wheel'); q.wheel(p, y, r * 0.2, r * 0.7, angle, C.dark, 12); for (let i = 0; i < 20; i++) { const at = (k, R) => { const a = (k / 20) * 2 * PI; return [p.x + n.x * cos(a) * R, y + sin(a) * R, p.y + n.y * cos(a) * R]; }; q.bar(at(i, r), at(i + 1, r), r * 0.16, C.metal); q.bar(at(i, r * 1.06), at(i, r * 1.18), r * 0.1, C.metal); if (i % 4 === 0) q.bar(at(i, r * 0.15), at(i, r), r * 0.09, C.metal); q.bar(at(i, r * 0.8), at(i + 1, r * 0.8), r * 0.12, C.wick, r * 0.12, true); } for (const s of [-1, 1]) for (const v of [-1, 1]) { const f = add(add(p, mul(u, s * r * 0.36)), mul(n, v * r * 0.75)); q.bar([f.x, base, f.y], [p.x + u.x * s * r * 0.36, y, p.y + u.y * s * r * 0.36], r * 0.17, C.wood); } };
  // a church without its roof: gables, side walls with buttresses
  const nave = (p, w, len, top, { angle = 0, base = -46 } = {}) => { const f = (u, v) => world({ ...p, angle }, { x: u, y: v }), q = piece('nave'), n = max(2, round(len / 11)); for (const s of [-1, 1]) { const N = round(len / 2.4); for (let i = 0; i < N; i++) { const u = ((i + 0.5) / N - 0.5) * len; q.box(f(u, (s * w) / 2), len / N + 0.02, 2.4, base, top - base - 9 * chance(p.x + Math.floor(i / 3), p.y + s, 4) - 2 * chance(p.x + i, p.y + s, 5), C.stone, angle); } for (let i = 0; i <= n; i++) { q.box(f((i / n - 0.5) * len, s * (w / 2 + 2.4)), 2.2, 4, base, (top - base) * 0.86, C.dark, angle); q.drum(f((i / n - 0.5) * len, s * (w / 2 + 2)), 1.3, base + (top - base) * 0.86, 6, C.pale, 4, 0.05); if (i && i < n) q.box(f((i / n - 0.5) * len, s * w / 2), 1.8, 3, base, top - base, C.stone, angle); if (i < n) q.box(f(((i + 0.5) / n - 0.5) * len, s * (w / 2 + 1.1)), 2.6, 0.5, top - 14, 9, i % 2 ? C.fire : C.dark, angle, i % 2 === 1); } q.prism([f((s * len) / 2 - 1.2, -w / 2), f((s * len) / 2 + 1.2, -w / 2), f((s * len) / 2 + 1.2, w / 2), f((s * len) / 2 - 1.2, w / 2)], base, top - base + 2, C.stone); q.arch(f((s * len) / 2, -w / 2), f((s * len) / 2, w / 2), top + 1, 2.4, C.pale, 0.62); } for (let i = 1; i < n; i++) if (chance(p.x + i, p.y, 3) > 0.35) q.arch(f((i / n - 0.5) * len, -w / 2), f((i / n - 0.5) * len, w / 2), top, 1.4, C.stone, 0.55); };
  const chain = (a, b, sag = 6, w = 0.7) => rope(a, b, { tint: C.dark, w, sag });
  // every room stands on a great drum of masonry
  const feet = (ids) => { for (const id of ids) { const r = items.get(id), q = piece('footing'), R = min(r.w, r.h) / 2; q.drum(r, R * 0.42, r.level - 52, 40, C.dark, 12, R * 0.5); q.drum(r, R * 0.5, r.level - 12, 9 - (spec.pits?.[id]?.deep ?? 0), C.stone, 12, R * 0.92); } };
  const chandelier = (p, y, d = 4.5, top = y + 7) => { const q = piece('chandelier'); for (let i = 0; i < 12; i++) { const a = add(p, mul(dir(i * 30), d / 2)), b = add(p, mul(dir(i * 30 + 30), d / 2)); q.bar(xyz(a, y), xyz(b, y), 0.16, C.metal); if (i % 2) q.drum(a, 0.1, y + 0.08, 0.4, C.fire, 5, 0.07, true); if (i % 4 === 0) q.bar(xyz(a, y), xyz(p, y + d * 0.45), 0.07, C.dark); } q.bar(xyz(p, y + d * 0.45), xyz(p, top), 0.1, C.dark); q.hung.push({ p: xyz(p, top), what: 'chandelier', of: q }); };
  // 4.2 m on a plinth of 1.1 m
  const lantern = (p, y, { lit = true, h = 4.2, gilt } = {}) => { const k = h / 4.2, m = gilt ? C.inlay : C.metal, q = piece('lantern'); q.box(p, 1.1 * k, 1.1 * k, y, 1.1 * k, C.pale); q.drum(p, 0.22 * k, y + 1.1 * k, 0.8 * k, m); q.drum(p, 0.4 * k, y + 1.9 * k, 1.3 * k, lit ? C.fire : C.unlit, 6, 0.52 * k, lit); q.drum(p, 0.62 * k, y + 3.2 * k, 1 * k, m, 6, 0.05); };
  const standard = (p, y, lit = true) => { const q = piece('lantern'); if (lit) q.lights = [[p.x, y + 2.7, p.y]]; q.drum(p, 0.3, y, 0.3, C.metal); q.drum(p, 0.09, y + 0.3, 2.1, C.metal, 6); q.drum(p, 0.22, y + 2.4, 0.7, lit ? C.fire : C.unlit, 6, 0.3, lit); q.drum(p, 0.36, y + 3.1, 0.5, C.metal, 6, 0.04); };
  const bowl = (p, y, { r = 1, h = 1.3, lit = true } = {}) => { const q = piece('fire bowl'); q.drum(p, r * 0.75, y, h * 0.55, C.pale); q.drum(p, r * 0.45, y + h * 0.55, h * 0.45, C.metal, 10, r); if (lit) q.drum(p, r * 0.7, y + h, 0.5, C.fire, 6, 0.1, true); };
  const saint = (p, y, angle) => { const f = (u, v) => world({ ...p, angle }, { x: u, y: v }), q = piece('saint'); q.box(p, 3, 1.8, y, 1.2, C.pale, angle); for (const s of [-1, 1]) q.box(f(s * 1.25, 0), 0.5, 1.5, y + 1.2, 3.5, C.stone, angle); q.box(f(0, -0.65), 2.4, 0.4, y + 1.2, 4, C.dark, angle); q.arch(f(-1.25, 0), f(1.25, 0), y + 4.6, 0.55, C.stone, 0.75); q.drum(f(0, -0.05), 0.62, y + 1.2, 2.3, C.pale, 8, 0.34); q.drum(f(0, -0.05), 0.3, y + 3.45, 0.5, C.pale, 8, 0.16); };
  // Two towers and a pointed arch across a way, `s` metres along it. The towers stand clear of its floor
  const gate = (id, s, { h = 16, w = 3.4 } = {}) => { const c = room(id), y = c.heightAt(onPath(c, s)), k = c.item.width / 2 + w / 2 + 0.4, a = Math.atan2(c.forward.y, c.forward.x) * (180 / PI), [l, r] = [-k, k].map((d) => onPath(c, s, d)); for (const [p, e] of [[l, -1], [r, 1]]) corbel(onPath(c, s, (e * c.item.width) / 2), p, y - 0.12, w * 0.9); for (const p of [l, r]) piece('gate tower').box(p, w, w, y - 8, 8 + h * 0.8, C.stone, a).box(p, w + 0.5, w + 0.5, y + h * 0.8, 0.6, C.pale, a).drum(p, w * 0.55, y + h * 0.8 + 0.6, h * 0.3, C.dark, 4, 0.05); const g = piece('gate arch').arch(l, r, y + h * 0.42, 1.8, C.stone, (h * 0.34) / (2 * k)); g.bar(xyz(l, y + h * 0.79), xyz(r, y + h * 0.79), 1.6, C.pale); };
  // posts on both sides of a way
  const beside = (id, every, fn, { out = 0.7, from = 1.5 } = {}) => { const c = room(id), L = c.leave - c.entry - 2 * from, n = max(1, round(L / every)); for (let i = 0; i <= n; i++) { const s = c.entry + from + (L * i) / n; for (const k of [-1, 1]) { const p = onPath(c, s, k * (c.item.width / 2 + out)); if (free(p, 0.6)) { const h = c.heightAt(onPath(c, s)); corbel(onPath(c, s, (k * c.item.width) / 2), p, h - 0.02); fn(p, h, i, k); } } } };
  const vault = (id, { every = 7, h = 7.5 } = {}) => { const c = room(id), L = c.leave - c.entry - 5, n = max(1, round(L / every)), w = c.item.width / 2 + 1; for (let i = 0; i <= n; i++) { const s = c.entry + 2.5 + (L * i) / n, y = c.heightAt(onPath(c, s)), l = onPath(c, s, -w), r = onPath(c, s, w), a = Math.atan2(c.forward.y, c.forward.x) * (180 / PI); if (!free(l, 0.6) || !free(r, 0.6)) continue; for (const [p, e] of [[l, -1], [r, 1]]) corbel(onPath(c, s, (e * c.item.width) / 2), p, y - 0.12); const g = piece('vault'), luck = chance(l.x, l.y); for (const p of [l, r]) { if (p === r && luck < 0.2) stump(g, p, 1.2, y - 5, 5 + h * 0.35, a); else shaft(g, p, 1.2, y - 5, 5 + h * 0.55, a); } if (luck > 0.38) g.arch(l, r, y + h * 0.55, 0.8, C.stone, (h * 0.45) / (2 * w)); else { const f = (e) => xyz(mix(l, r, e / 2), y + h * 0.55 + h * 0.45 * e ** 0.62); g.bar(f(0), f(0.2), 0.8, C.stone); g.bar(f(0.2), f(0.5), 0.8, C.stone); } } };
  const rope = (a, b, { tint = C.wick, w = 0.28, sag = 0 } = {}) => { const q = piece('rope'), n = sag ? 8 : 1, f = (t) => a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? sag * 4 * t * (1 - t) : 0)); for (let i = 0; i < n; i++) q.bar(f(i / n), f((i + 1) / n), w, tint, w, tint === C.wick); };
  // a barrel of wick between two wheels. len along the angle, h to the top of the wheels
  const spool = (p, y, { h = 6.2, len = 6.2, angle = 0, gear } = {}) => { const r = h * 0.44, u = dir(angle), f = (k) => add(p, mul(u, k)), q = piece('drum'); q.wheel(p, y + h - r, r * 0.7, len * 0.62, angle, C.wick); for (const s of [-1, 1]) { q.wheel(f(s * len * 0.34), y + h - r, r, len * 0.07, angle, C.metal, 20); q.box(f(s * len * 0.43), len * 0.12, h * 0.42, y, h - r + 0.3, C.dark, angle); } if (gear) q.wheel(f(-len * 0.52), y + h - r + 0.2, r * 1.12, 0.35, angle, C.metal, 12); };
  const anchor = (p, y, angle = 0) => { const q = piece('anchor'); q.box(p, 2.4, 1.8, y, 0.25, C.dark, angle); q.box(p, 1, 0.9, y + 0.25, 1.2, C.metal, angle); q.bar(xyz(p, y + 1.3), xyz(add(p, mul(dir(angle), 1.1)), y + 2.1), 0.3, C.metal); };
  const tank = (p, w, d, y, h, { angle = 0, fill = C.wax } = {}) => piece('trough').box(p, w, d, y, h, C.pale, angle).box(p, w - 0.6, d - 0.6, y + h, 0.04, fill, angle, true);
  const bell = (p, y, { h = 4.5, top = y + h + 5 } = {}) => { const r = h * 0.42, q = piece('bell'); q.drum(p, r, y, h * 0.16, C.inlay, 16, r * 0.82); q.drum(p, r * 0.82, y + h * 0.16, h * 0.54, C.inlay, 16, r * 0.55); q.drum(p, r * 0.55, y + h * 0.7, h * 0.16, C.inlay, 16, r * 0.2); q.bar(xyz(p, y + h * 0.86), xyz(p, top), 0.35, C.dark); q.hung.push({ p: xyz(p, top), what: 'bell', of: q }); };
  const pans = (p, y, angle = 0, k = 1) => { const u = dir(angle), q = piece('scale'); q.bar(xyz(add(p, mul(u, -1.6 * k)), y), xyz(add(p, mul(u, 1.6 * k)), y), 0.2, C.inlay); for (const s of [-1.5, 1.5]) { const e = add(p, mul(u, s * k)); q.bar(xyz(e, y), xyz(e, y - 2.15 * k), 0.07, C.dark); q.drum(e, 0.5 * k, y - 2.2 * k, 0.2, C.inlay, 10, 0.8 * k); } };
  const tower = (p, y, tiers, tint = C.stone) => { const q = piece('far tower'); let Y = y; for (const [r, h, lit] of tiers) { q.drum(p, r, Y, h, tint, 12, r * 0.92); if (lit) q.drum(p, r * 0.96, Y + h, 0.9, C.fire, 24, r * 0.93, true); Y += h; } };
  // flat things on the floor
  // the front of a step, w wide in the middle of a way that runs from a towards b. Seen from both sides
  const riser = (a, b, w, y0, y1, tint = C.inlay) => { const [p, q] = strip(a, b, w).sort((m, n) => dist(m, a) - dist(n, a)), P = [xyz(p, y0), xyz(q, y0), xyz(q, y1), xyz(p, y1)]; flats.face(P, tint); flats.face(P.toReversed(), tint); };
  const line = (a, b, w, y, tint = C.inlay) => flats.face(strip(a, b, w).map((p) => xyz(p, y + 0.065)), tint);
  const rose = (p, r, y, { points = 8, tint = C.inlay } = {}) => { band(p, r, 0.22, y + 0.06, tint); band(p, r * 0.68, 0.16, y + 0.06, tint); band(p, r * 0.3, 0.16, y + 0.06, tint); for (let i = 0; i < points; i++) line(add(p, mul(dir((i * 360) / points), r * 0.3)), add(p, mul(dir((i * 360) / points), r)), 0.16, y, tint); };

  const k = k_; Object.assign(k_, { chance, corbel, aisle, ledge, contains, unit: (a) => mul(a, 1 / hypot(a.x, a.y)), edge: (id, p) => atEdge(room(id).poly, p).q, facade, buttress, stump, shaft, debris, candles, indoors, keep, aqueduct, mill, nave, chain, feet, pier, span, islet, legs, free, disc, plan, floor, items, room, at, level, piece, rim, places, side, arcade, backwall, chandelier, lantern, standard, bowl, saint, gate, beside, vault, rope, spool, anchor, tank, bell, pans, tower, line, riser, rose, band, xyz, onPath, add, mul, dir, mix, dist, world, sub, rotate });

  /* ---------- what the plan itself asks for ---------- */
  const drawn = spec.build(k) ?? {}; for (const [id, [sides, d, sets]] of Object.entries(spec.aisles ?? {})) aisle(id, sides, { d, sets });
  for (const i of plan.items) {
    const y = i.type === 'room' ? 0 : height(floor, i);
    if (i.type === 'zone') {
      if (i.set) { drawSet(k_, i.set, i, y); continue; }
      if (i.draw) { i.draw(k, i, y); continue; }
      if (drawn[i.id]) { drawn[i.id](i, y); continue; }
      if (i.solid) piece(i.name).prism(polygon(i), y, i.height, C.stone);
      else flats.face(polygon(i).map((p) => xyz(p, y + 0.06)), i.kind === 'hazard' ? C.wick : C.inlay);
    } else if (i.type === 'treasure') { piece('chest').box(i, 1.4, 0.9, y, 0.9, C.wood).box(i, 1.45, 0.95, y + 0.55, 0.1, C.inlay); }
    else if (i.type === 'door') piece('hidden door').box(i, i.w, i.h, y, 3.4, 0x9a7fb0, i.angle);
    else if (i.type === 'start' || i.type === 'exit') { band(i, 1.8, 0.14, y + 0.03, i.type === 'start' ? 0x78edbf : 0x8fdcff); }
  }
  // Large things have middling ones by them, and those have crumbs: chips, stubs and scraps, all below the knee and none in a fight's circle
  { const q = piece('crumbs'); for (const i of plan.items) { if (!i.set && !/^(fallen|grey)/.test(i.id)) continue; const c = floor.cells.find((e) => contains(e.poly, i)); if (!c) continue; const y = height(floor, i), wax = /votive|shrine|dipping|waxbales|cauldron|bier/.test(i.set), wood = /crates|cart|camp|beams|loom|table|scaffold|pew|bobbins|windlass|warp|music|bellows|console/.test(i.set);
    for (let j = 0; j < 5; j++) { const s = 0.14 + chance(i.x, i.y, j) * 0.24, u = (chance(i.x, i.y, j + 10) - 0.5) * (i.w + 1.4), v = i.h / 2 + 0.25 + chance(i.x, i.y, j + 20) * 1.1, p = world(i, { x: u, y: i.set || j % 2 ? v : -v }); if (!contains(c.poly, p) || atEdge(c.poly, p).d < 0.5 || Math.abs(height(floor, p) - y) > 0.01 || (c.item.clear && dist(p, c.item) < c.item.clear / 2 + 0.3) || (c.flight && c.rise) || floor.blocks.some((b) => contains(b.poly, p))) continue; q.box(p, s * (1 + chance(p.x, p.y)), s, y, s * 0.55, wax ? C.wax : wood && j % 3 ? C.wood : j % 2 ? C.stone : C.pale, chance(p.x, p.y, 2) * 180); } } }
  for (const w of floor.walls) { const y = height(floor, w.a); piece(w.source.item.name).box(mix(w.a, w.b), dist(w.a, w.b), w.thick * 2, y, w.source.item.height, C.stone, Math.atan2(w.b.y - w.a.y, w.b.x - w.a.x) * (180 / PI)); }
  return { ...k, pieces, flats, ground, rims, stones };
}

// Masses that a hero would walk through: anything between his knees and his head over floor he can stand on
export function clashes({ floor, pieces }, walkable) {
  const out = new Map();
  for (const p of pieces) if (p.what !== 'footing') for (const { lo, hi, P } of p.boxes) for (let x = lo[0]; x <= hi[0]; x += 0.4) for (let z = lo[2]; z <= hi[2]; z += 0.4) {
    const q = { x, y: z }; if (!walkable(floor, q, 0.3)) continue;
    const y = height(floor, q); if (hi[1] < y + 0.4 || lo[1] > y + 2) continue;
    const poly = outline(P); if (!contains(poly, q) || atEdge(poly, q).d < 0.1) continue;
    out.set(p.what + ' ' + round(x) + ',' + round(z), y);
  }
  return [...out.keys()];
}
function outline(P) { const S = P.map((p) => ({ x: p[0], y: p[2] })).sort((a, b) => a.x - b.x || a.y - b.y), turn = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), half = (L) => { const h = []; for (const p of L) { while (h.length > 1 && turn(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(S), ...half(S.toReversed())]; }

// Meshes for a scene, and what may have to step aside for the camera
export function meshes(built) {
  const solid = material(), floorMat = material({ map: paving() }), group = new T.Group(), fade = [];
  const put = (b, m = solid) => { const q = b.mesh(m); if (q) group.add(q); return q; };
  put(built.ground, floorMat); put(built.flats);
  const all = new Batch(); for (const r of built.rims) { for (const v of r.positions) all.positions.push(v); for (const v of r.colours) all.colours.push(v); } // what lies under the floors or far off never has to step aside: one mesh for all of it
  const still = /^(leg|under arch|footing|islet|far tower|flying buttress|gallery wall|stair wall|aisle|corbel|crumbs|candles|tomb|low wall|fallen stone|trough|desk)$/; for (const p of built.pieces) if (still.test(p.what) || p.still) { for (const v of p.batch.positions) all.positions.push(v); for (const v of p.batch.colours) all.colours.push(v); }
  put(all);
  for (const p of built.pieces) { if (still.test(p.what) || p.still) continue; const mesh = put(p.batch); if (!mesh) continue; const P = p.boxes.flatMap((b) => b.P), poly = outline(P); const X = poly.map((q) => q.x), Z = poly.map((q) => q.y), x = (min(...X) + max(...X)) / 2, y = (min(...Z) + max(...Z)) / 2; fade.push({ x, y, r: max(...poly.map((q) => hypot(q.x - x, q.y - y))), mesh, what: p.what, poly, sides: edges(poly), reach: max(...P.map((q) => q[0])) - min(...P.map((q) => q[0])) < 16, low: min(...P.map((q) => q[1])), top: max(...P.map((q) => q[1])) }); }
  return { group, fade };
}
