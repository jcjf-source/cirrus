// Grey masses for a level that has a plan but no finished hall yet. The plan (plans/*.cirrus.json) gives the rooms, the route and
// the fights; a level's own file (vigil.js, spindle.js, processional.js) says which rooms shrink a little and what stands in them.
// The saved plan is never changed. Plan coordinates are used throughout: x east, y south (z in the world), heights in metres.
import * as T from '../js/three.js';
import { Batch, material, paving } from '../js/editor/blocks.js';
import { compile, height, onPath } from '../js/editor/floor.js';
import { add, atEdge, contains, dir, dist, edges, mix, mul, polygon, rotate, strip, sub, world } from '../js/editor/geometry.js';

const { PI, cos, sin, hypot, max, min, round, abs } = Math;
export const C = { stone: 0x8f909b, dark: 0x5d5f6c, pale: 0xb9b6b2, metal: 0x7b6a58, wood: 0x75614f, wax: 0xe6dcc6, fire: 0xffb648, wick: 0xf0402c, molten: 0xff8a2a, unlit: 0x4b4f5c, inlay: 0xb08f5e };

// The plan with a level's changes: smaller rooms, and whatever stands in them moved in by the same share
export function fitted(doc, spec) {
  const out = structuredClone(doc), was = new Map(doc.items.map((i) => [i.id, i]));
  for (const i of out.items) {
    const r = spec.shrink?.[i.id]; if (r) Object.assign(i, r);
    const p = was.get(i.parent), k = p && spec.shrink?.[p.id];
    if (k && i.x !== undefined) { i.x = p.x + (i.x - p.x) * ((k.w ?? p.w) / p.w); i.y = p.y + (i.y - p.y) * ((k.h ?? p.h) / p.h); }
    Object.assign(i, spec.change?.[i.id]);
  }
  for (const z of spec.add ?? []) out.items.push({ type: 'zone', name: z.id, notes: '', angle: 0, shape: 'rect', kind: 'architecture', solid: true, height: 1, ...z });
  return out;
}

// A floor that is stepped down in the middle. The steps go all the way round, so a fight can cross them anywhere
const drop = (q, d) => { const n = max(1, round(q.deep / 0.17)), t = (q.outer - d) / (q.outer - q.inner); return t <= 0 ? 0 : t >= 1 ? q.deep : (Math.ceil(t * n) / n) * q.deep; };
export function lay(doc, spec) {
  const plan = fitted(doc, spec), chests = plan.items.filter((i) => i.type === 'treasure').map((i) => ({ type: 'zone', id: 'solid ' + i.id, x: i.x, y: i.y, w: 1.4, h: 0.9, angle: 0, shape: 'rect', solid: true, height: 0.9 }));
  const floor = compile({ ...plan, items: [...plan.items, ...chests] });
  for (const c of floor.rooms) { const q = spec.pits?.[c.item.id]; if (q) c.heightAt = (p) => c.item.level - drop(q, dist(p, c.item)); }
  return { plan, floor };
}

const linear = new T.Color(), v3 = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), minus = (a, b) => a.map((x, i) => x - b[i]);
const unit = (a) => { const l = hypot(...a) || 1; return a.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// One thing that stands somewhere: its triangles, and where it is, so that the camera can look past it
class Piece {
  constructor(what) { this.what = what; this.batch = new Batch(); this.boxes = []; }
  face(P, tint, glow) {
    const n = unit(cross(minus(P[1], P[0]), minus(P[2], P[0]))), shade = glow ? 1 : 0.5 + 0.34 * max(0, n[1]) + 0.2 * abs(n[2]) + 0.07 * n[0];
    linear.setHex(tint).multiplyScalar(shade);
    for (let i = 2; i < P.length; i++) for (const p of [P[0], P[i - 1], P[i]]) { this.batch.positions.push(...p); this.batch.colours.push(linear.r, linear.g, linear.b); }
  }
  hull(A, B, tint, glow) { const n = A.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.face([A[i], B[i], B[j], A[j]], tint, glow); } this.face(A, tint, glow); this.face(B.toReversed(), tint, glow); this.note([...A, ...B]); }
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
    const L = dist(a, b), n = 5, half = (t) => { const e = t < 0.5 ? t * 2 : 2 - t * 2; return y + L * rise * e ** 0.62; };
    for (let i = 0; i < 2 * n; i++) { const s = i / (2 * n), t = (i + 1) / (2 * n), p = mix(a, b, s), q = mix(a, b, t); this.bar([p.x, half(s), p.y], [q.x, half(t), q.y], w, tint, w * 0.9); }
    this.crown = y + L * rise; return this;
  }
}

export function stage(doc, spec) {
  const { plan, floor } = lay(doc, spec), items = floor.index, pieces = [], flats = new Batch(), ground = new Batch(), rims = [];
  const piece = (what) => { const p = new Piece(what); pieces.push(p); return p; };
  const room = (id) => floor.shapes.get(id), at = (id, u = 0, v = 0) => { const r = items.get(id); return { x: r.x + u * r.w, y: r.y + v * r.h }; }, level = (id) => items.get(id).level;
  const xyz = (p, y) => [p.x, y, p.y];

  /* ---------- floors and their rims ---------- */
  const flat = (poly, y, tint) => { const f = T.ShapeUtils.triangulateShape(poly.map((p) => new T.Vector2(p.x, p.y)), []); for (const t of f) ground.face(t.map((i) => xyz(poly[i], y)), tint); };
  const disc = (c, r, y, tint, batch = flats, n = 56) => batch.face(Array.from({ length: n }, (_, i) => xyz(add(c, mul(dir((i * 360) / n), r)), y)), tint);
  const band = (c, r, w, y, tint = C.inlay) => flats.ring(c, r, y, w, tint, 72);
  for (const c of floor.rooms) {
    const q = spec.pits?.[c.item.id], y = c.item.level;
    if (!q) { flat(c.poly, y, 0xf1f0f6); } else {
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
  // low walls: 0.6 m, so that they never hide the hero
  for (const s of floor.outer) {
    const c = s.source, cut = [0, 1];
    if (c.flight && c.rise) { const along = (p) => (p.x - c.a.x) * c.forward.x + (p.y - c.a.y) * c.forward.y, a = along(s.a), b = along(s.b); if (abs(b - a) > 1e-3) for (const q of [c.s0, c.s0 + c.flight]) { const t = (q - a) / (b - a); if (t > 0 && t < 1) cut.push(t); } }
    cut.sort((a, b) => a - b); const b = new Batch();
    for (let i = 1; i < cut.length; i++) { const u = mix(s.a, s.b, cut[i - 1]), v = mix(s.a, s.b, cut[i]); if (dist(u, v) < 0.01) continue; const y = c.heightAt(u), k = c.heightAt(v) - y, deep = c.item.type === 'bridge' ? 1.6 : 6; b.beam(u, v, 0.5, y - deep, deep + 0.6, C.stone, k); b.beam(u, v, 0.66, y + 0.5, 0.12, C.pale, k); }
    rims.push(b);
  }

  /* ---------- where things go ---------- */
  // The rim of a room as lines, only where `faces(n)` likes the way it looks out. Ways in and out are left open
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

  /* ---------- masses ---------- */
  // Piers along the rim with pointed arches between them. broken: every so many-th arch has fallen. A tall row on the south side opens for the camera
  const arcade = (id, sides, { h = 9, every = 7.5, w = 1.5, broken = 0, hang } = {}) => {
    const y = level(id); let k = 0;
    for (const run of rim(id, side(sides))) { const P = places(run, every, w * 0.72 + 0.1).map((p) => (free(p, w * 0.72) ? p : null)); P.forEach((p, i) => {
      if (!p) return; const a = Math.atan2(p.n.x, -p.n.y) * (180 / PI), snapped = broken && ++k % broken === 0, H = snapped ? h * 0.5 : h * 0.62;
      piece('pier').box(p, w, w, y - 6, 6 + H, C.stone, a).box(p, w + 0.4, w + 0.4, y, 0.9, C.dark, a).box(p, w + 0.35, w + 0.35, y + H, 0.45, C.pale, a);
      const q = P[i + 1]; if (!q || snapped || (broken && (k + 1) % broken === 0) || dist(p, q) < 2.2) return;
      piece('arch').arch(p, q, y + H + 0.3, 1, C.stone, (h * 0.38) / dist(p, q));
      if (hang) chandelier(add(mix(p, q), mul(p.n, 0.6)), y + H - 1, 2.2, y + h - 0.4);
    }); }
  };
  const backwall = (id, sides, { h = 8, out = 0.9 } = {}) => { const y = level(id); for (const run of rim(id, side(sides))) for (const s of run) { const a = add(s.a, mul(s.n, out)), b = add(s.b, mul(s.n, out)), n = max(1, round(dist(a, b) / 9)); for (let i = 0; i < n; i++) { const p = mix(a, b, i / n), q = mix(a, b, (i + 1) / n); piece('wall').box(mix(p, q), dist(p, q) + 0.1, 1, y - 6, 6 + h, C.stone, Math.atan2(q.y - p.y, q.x - p.x) * (180 / PI)); } } };
  const chandelier = (p, y, d = 4.5, top = y + 7) => { const q = piece('chandelier'); for (let i = 0; i < 12; i++) { const a = add(p, mul(dir(i * 30), d / 2)), b = add(p, mul(dir(i * 30 + 30), d / 2)); q.bar(xyz(a, y), xyz(b, y), 0.16, C.metal); if (i % 2) q.drum(a, 0.1, y + 0.08, 0.4, C.fire, 5, 0.07, true); if (i % 4 === 0) q.bar(xyz(a, y), xyz(p, y + d * 0.45), 0.07, C.dark); } q.bar(xyz(p, y + d * 0.45), xyz(p, top), 0.1, C.dark); };
  // 4.2 m on a plinth of 1.1 m
  const lantern = (p, y, { lit = true, h = 4.2, gilt } = {}) => { const k = h / 4.2, m = gilt ? C.inlay : C.metal, q = piece('lantern'); q.box(p, 1.1 * k, 1.1 * k, y, 1.1 * k, C.pale); q.drum(p, 0.22 * k, y + 1.1 * k, 0.8 * k, m); q.drum(p, 0.4 * k, y + 1.9 * k, 1.3 * k, lit ? C.fire : C.unlit, 6, 0.52 * k, lit); q.drum(p, 0.62 * k, y + 3.2 * k, 1 * k, m, 6, 0.05); };
  const standard = (p, y, lit = true) => { const q = piece('lantern'); q.drum(p, 0.3, y, 0.3, C.metal); q.drum(p, 0.09, y + 0.3, 2.1, C.metal, 6); q.drum(p, 0.22, y + 2.4, 0.7, lit ? C.fire : C.unlit, 6, 0.3, lit); q.drum(p, 0.36, y + 3.1, 0.5, C.metal, 6, 0.04); };
  const bowl = (p, y, { r = 1, h = 1.3, lit = true } = {}) => { const q = piece('fire bowl'); q.drum(p, r * 0.75, y, h * 0.55, C.pale); q.drum(p, r * 0.45, y + h * 0.55, h * 0.45, C.metal, 10, r); if (lit) q.drum(p, r * 0.7, y + h, 0.5, C.fire, 6, 0.1, true); };
  const saint = (p, y, angle) => { const f = (u, v) => world({ ...p, angle }, { x: u, y: v }), q = piece('saint'); q.box(p, 3, 1.8, y, 1.2, C.pale, angle); for (const s of [-1, 1]) q.box(f(s * 1.25, 0), 0.5, 1.5, y + 1.2, 3.5, C.stone, angle); q.box(f(0, -0.65), 2.4, 0.4, y + 1.2, 4, C.dark, angle); q.arch(f(-1.25, 0), f(1.25, 0), y + 4.6, 0.55, C.stone, 0.75); q.drum(f(0, -0.05), 0.62, y + 1.2, 2.3, C.pale, 8, 0.34); q.drum(f(0, -0.05), 0.3, y + 3.45, 0.5, C.pale, 8, 0.16); };
  // Two towers and a pointed arch across a way, `s` metres along it. The towers stand clear of its floor
  const gate = (id, s, { h = 16, w = 3.4 } = {}) => { const c = room(id), y = c.heightAt(onPath(c, s)), k = c.item.width / 2 + w / 2 + 0.4, a = Math.atan2(c.forward.y, c.forward.x) * (180 / PI), [l, r] = [-k, k].map((d) => onPath(c, s, d)); for (const p of [l, r]) piece('gate tower').box(p, w, w, y - 8, 8 + h * 0.8, C.stone, a).box(p, w + 0.5, w + 0.5, y + h * 0.8, 0.6, C.pale, a).drum(p, w * 0.55, y + h * 0.8 + 0.6, h * 0.3, C.dark, 4, 0.05); const g = piece('gate arch').arch(l, r, y + h * 0.42, 1.8, C.stone, (h * 0.34) / (2 * k)); g.bar(xyz(l, y + h * 0.79), xyz(r, y + h * 0.79), 1.6, C.pale); };
  // posts on both sides of a way
  const beside = (id, every, fn, { out = 0.7, from = 1.5 } = {}) => { const c = room(id), L = c.leave - c.entry - 2 * from, n = max(1, round(L / every)); for (let i = 0; i <= n; i++) { const s = c.entry + from + (L * i) / n; for (const k of [-1, 1]) { const p = onPath(c, s, k * (c.item.width / 2 + out)); if (free(p, 0.6)) fn(p, c.heightAt(onPath(c, s)), i, k); } } };
  const vault = (id, { every = 7, h = 7.5 } = {}) => { const c = room(id), L = c.leave - c.entry - 5, n = max(1, round(L / every)), w = c.item.width / 2 + 1; for (let i = 0; i <= n; i++) { const s = c.entry + 2.5 + (L * i) / n, y = c.heightAt(onPath(c, s)), l = onPath(c, s, -w), r = onPath(c, s, w), a = Math.atan2(c.forward.y, c.forward.x) * (180 / PI); if (!free(l, 0.6) || !free(r, 0.6)) continue; const g = piece('vault'); for (const p of [l, r]) g.box(p, 1.1, 1.1, y - 5, 5 + h * 0.55, C.stone, a); g.arch(l, r, y + h * 0.55, 0.8, C.stone, (h * 0.45) / (2 * w)); } };
  const rope = (a, b, { tint = C.wick, w = 0.28, sag = 0 } = {}) => { const q = piece('rope'), n = sag ? 8 : 1, f = (t) => a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? sag * 4 * t * (1 - t) : 0)); for (let i = 0; i < n; i++) q.bar(f(i / n), f((i + 1) / n), w, tint, w, tint === C.wick); };
  // a barrel of wick between two wheels. len along the angle, h to the top of the wheels
  const spool = (p, y, { h = 6.2, len = 6.2, angle = 0, gear } = {}) => { const r = h * 0.44, u = dir(angle), f = (k) => add(p, mul(u, k)), q = piece('drum'); q.wheel(p, y + h - r, r * 0.7, len * 0.62, angle, C.wick); for (const s of [-1, 1]) { q.wheel(f(s * len * 0.34), y + h - r, r, len * 0.07, angle, C.metal, 20); q.box(f(s * len * 0.43), len * 0.12, h * 0.42, y, h - r + 0.3, C.dark, angle); } if (gear) q.wheel(f(-len * 0.52), y + h - r + 0.2, r * 1.12, 0.35, angle, C.metal, 12); };
  const anchor = (p, y, angle = 0) => { const q = piece('anchor'); q.box(p, 2.4, 1.8, y, 0.25, C.dark, angle); q.box(p, 1, 0.9, y + 0.25, 1.2, C.metal, angle); q.bar(xyz(p, y + 1.3), xyz(add(p, mul(dir(angle), 1.1)), y + 2.1), 0.3, C.metal); };
  const tank = (p, w, d, y, h, { angle = 0, fill = C.wax } = {}) => piece('trough').box(p, w, d, y, h, C.pale, angle).box(p, w - 0.6, d - 0.6, y + h, 0.04, fill, angle, true);
  const bell = (p, y, { h = 4.5, top = y + h + 5 } = {}) => { const r = h * 0.42, q = piece('bell'); q.drum(p, r, y, h * 0.16, C.inlay, 16, r * 0.82); q.drum(p, r * 0.82, y + h * 0.16, h * 0.54, C.inlay, 16, r * 0.55); q.drum(p, r * 0.55, y + h * 0.7, h * 0.16, C.inlay, 16, r * 0.2); q.bar(xyz(p, y + h * 0.86), xyz(p, top), 0.35, C.dark); };
  const pans = (p, y, angle = 0, k = 1) => { const u = dir(angle), q = piece('scale'); q.bar(xyz(add(p, mul(u, -1.6 * k)), y), xyz(add(p, mul(u, 1.6 * k)), y), 0.2, C.inlay); for (const s of [-1.5, 1.5]) { const e = add(p, mul(u, s * k)); q.bar(xyz(e, y), xyz(e, y - 2 * k), 0.07, C.dark); q.drum(e, 0.5 * k, y - 2.2 * k, 0.2, C.inlay, 10, 0.8 * k); } };
  const tower = (p, y, tiers, tint = C.stone) => { const q = piece('far tower'); let Y = y; for (const [r, h, lit] of tiers) { q.drum(p, r, Y, h, tint, 12, r * 0.92); if (lit) q.drum(p, r * 0.96, Y + h, 0.9, C.fire, 24, r * 0.93, true); Y += h; } };
  // flat things on the floor
  const line = (a, b, w, y, tint = C.inlay) => flats.face(strip(a, b, w).map((p) => xyz(p, y + 0.035)), tint);
  const rose = (p, r, y, { points = 8, tint = C.inlay } = {}) => { band(p, r, 0.22, y + 0.03, tint); band(p, r * 0.68, 0.16, y + 0.03, tint); band(p, r * 0.3, 0.16, y + 0.03, tint); for (let i = 0; i < points; i++) line(add(p, mul(dir((i * 360) / points), r * 0.3)), add(p, mul(dir((i * 360) / points), r)), 0.16, y, tint); };

  const k = { free, plan, floor, items, room, at, level, piece, rim, places, side, arcade, backwall, chandelier, lantern, standard, bowl, saint, gate, beside, vault, rope, spool, anchor, tank, bell, pans, tower, line, rose, band, xyz, onPath, add, mul, dir, mix, dist, world, sub, rotate };

  /* ---------- what the plan itself asks for ---------- */
  const drawn = spec.build(k) ?? {};
  for (const i of plan.items) {
    const y = i.type === 'room' ? 0 : height(floor, i);
    if (i.type === 'zone') {
      if (drawn[i.id]) { drawn[i.id](i, y); continue; }
      if (i.solid) piece(i.name).prism(polygon(i), y, i.height, C.stone);
      else flats.face(polygon(i).map((p) => xyz(p, y + 0.03)), i.kind === 'hazard' ? C.wick : C.inlay);
    } else if (i.type === 'treasure') { piece('chest').box(i, 1.4, 0.9, y, 0.9, C.wood).box(i, 1.45, 0.95, y + 0.55, 0.1, C.inlay); }
    else if (i.type === 'door') piece('hidden door').box(i, i.w, i.h, y, 3.4, 0x9a7fb0, i.angle);
    else if (i.type === 'start' || i.type === 'exit') { band(i, 1.8, 0.14, y + 0.03, i.type === 'start' ? 0x78edbf : 0x8fdcff); }
  }
  for (const w of floor.walls) { const y = height(floor, w.a); piece(w.source.item.name).box(mix(w.a, w.b), dist(w.a, w.b), w.thick * 2, y, w.source.item.height, C.stone, Math.atan2(w.b.y - w.a.y, w.b.x - w.a.x) * (180 / PI)); }
  return { ...k, pieces, flats, ground, rims };
}

// Masses that a hero would walk through: anything between his knees and his head over floor he can stand on
export function clashes({ floor, pieces }, walkable) {
  const out = new Map();
  for (const p of pieces) for (const { lo, hi, P } of p.boxes) for (let x = lo[0]; x <= hi[0]; x += 0.4) for (let z = lo[2]; z <= hi[2]; z += 0.4) {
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
  const all = new Batch(); for (const r of built.rims) { for (const v of r.positions) all.positions.push(v); for (const v of r.colours) all.colours.push(v); } put(all);
  for (const p of built.pieces) { const mesh = put(p.batch); if (!mesh) continue; const P = p.boxes.flatMap((b) => b.P), poly = outline(P); fade.push({ mesh, poly, sides: edges(poly), low: min(...P.map((q) => q[1])), top: max(...P.map((q) => q[1])) }); }
  return { group, fade };
}
