// A level of the game made from a plan of the level editor (plans/, docs/level_plans.md). The plan decides where the floor is, how high it
// lies and what stands in the way. js/plan_stages.js fetches it, and the scenery in js/halls dresses it.
// In a plan y points south and level is the height. In the world that is z and y.
import { closestSolid, compile, covers, surface } from './editor/floor.js';
import { add, bounds, contains, dist, dot, inside, mix, mul, nearest, sub } from './editor/geometry.js';
import { lip } from './footprint.js';

const { hypot, atan2, min, max, abs, floor: down } = Math;
const EDGE = 0.32; // how far a balustrade reaches in over the floor
const CELL = 6;

// The corners of the smallest convex shape around a room, anticlockwise as seen from above
function around(poly) {
  const P = [...poly].sort((p, q) => p.x - q.x || p.y - q.y), cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const half = (L) => { const H = []; for (const p of L) { while (H.length > 1 && cross(H.at(-2), H.at(-1), p) <= 1e-9) H.pop(); H.push(p); } return H.slice(0, -1); };
  return [...half(P), ...half([...P].reverse())];
}
// The walls of a room as half planes, the way js/footprint.js has them: it faces (nx, nz), d from the middle, from lo to hi along it
function hullOf(poly, c) {
  const Q = around(poly), H = [];
  Q.forEach((a, i) => {
    const b = Q[(i + 1) % Q.length], L = dist(a, b); if (L < 1e-6) return;
    let nx = (b.y - a.y) / L, nz = -(b.x - a.x) / L; const u = a.x - c.x, v = a.y - c.y; if (nx * u + nz * v < 0) (nx = -nx), (nz = -nz);
    const t = [a, b].map((p) => (p.x - c.x) * nz - (p.y - c.y) * nx);
    H.push({ nx, nz, d: nx * u + nz * v, angle: atan2(nx, nz), lo: min(...t), hi: max(...t) });
  });
  return H.sort((p, q) => p.angle - q.angle);
}
const middle = (poly) => { let A = 0, X = 0, Y = 0; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], k = p.x * q.y - q.x * p.y; A += k; X += (p.x + q.x) * k; Y += (p.y + q.y) * k; }); return { x: X / (3 * A), y: Y / (3 * A) }; };

export function levelFrom(doc, { seed = 1, title = doc.name, realm = 'lamps', court = null } = {}) {
  const floor = compile(doc), items = floor.index, first = doc.items.find((i) => i.type === 'start');
  const order = [...floor.rooms].sort((p, q) => (q.item.role === 'quay') - (p.item.role === 'quay')); // everyone arrives at the landing
  const at = new Map(), last = doc.items.find((i) => i.type === 'zone' && i.kind === 'objective' && i.id === 'bowl')?.parent;
  const P = order.map((r, i) => {
    at.set(r.item.id, i);
    const c = covers(r, r.center) ? r.center : middle(r.poly), out = r.edges.map(([a, b]) => dist(c, nearest(c, a, b)));
    const hull = hullOf(r.poly, c), boss = r.item.id === last, wall = min(...out);
    const kind = r.item.role === 'quay' ? 'dock' : r.item.role === 'vault' ? 'vault' : boss ? 'sanctum' : 'ruins';
    const p = { id: r.item.id, called: r.item.name, x: c.x, z: c.y, y: r.item.level, r: max(1, wall - (boss ? 1.9 : lip)), kind, a: 0, axis: 0, paved: true, hull, outline: r.poly.map((q) => [q.x, q.y]) };
    p.bound = max(p.r, ...r.poly.map((q) => dist(q, c)));
    if (boss) p.boss = true;
    return p;
  });
  const roads = new Map();
  const B = floor.roads.map((r) => {
    const { a, b, item, span, forward: f, low, high } = r, A = [a.x, a.y], C = [b.x, b.y], s0 = r.entry, s1 = r.leave, parts = [];
    const cut = (t0, t1, y0, y1) => t1 - t0 > 0.02 && parts.push([t0, t1, y0, y1]);
    if (abs(r.rise) < 0.02 || item.type !== 'stairs') cut(s0, s1, low, high);
    else { cut(s0, r.s0, low, low); cut(r.s0, r.s0 + r.flight, low, high); cut(r.s0 + r.flight, s1, high, high); }
    const q = { id: item.id, called: item.name, way: item.way, a: at.get(r.start?.item.id), b: at.get(r.end?.item.id), from: { x: a.x, z: a.y }, to: { x: b.x, z: b.y }, w: item.width / 2, flat: true, A, C, L: span, d: [f.x, f.y], s0, s1, parts, steps: r.steps, rise: r.rise };
    roads.set(r, q);
    return q;
  });

  /* ---------- the floor ---------- */
  // A hidden door is a wall until somebody opens it.
  const shut = new Set(doc.items.filter((i) => i.type === 'door' && i.hidden).map((i) => i.id));
  const edges = floor.outer.map((s) => { const m = mix(s.a, s.b, 0.5), q = add(m, mul(s.n, 0.001)), n = (inside(s.source.poly, q) || contains(s.source.poly, q)) ? s.n : mul(s.n, -1); return { ...s, n, edge: true, thick: 0 }; });
  const doors = floor.doors.filter((d) => shut.has(d.item.id)).map((d) => { const E = d.edges.map(([a, b]) => ({ a, b, L: dist(a, b) })).sort((p, q) => q.L - p.L).slice(0, 2), a = mix(E[0].a, E[1].b, 0.5), b = mix(E[0].b, E[1].a, 0.5), u = sub(b, a), l = hypot(u.x, u.y); return { a, b, n: { x: -u.y / l, y: u.x / l }, thick: 0.4, door: d.item.id }; });
  const solids = [...edges, ...floor.walls, ...doors];
  for (const block of floor.blocks) for (const [a, b] of block.edges) { const u = sub(b, a), l = hypot(u.x, u.y); let n = { x: -u.y / l, y: u.x / l }; const m = mix(a, b, 0.5); if (inside(block.poly, add(m, mul(n, 0.001)))) n = mul(n, -1); solids.push({ a, b, n, thick: 0, block }); }
  // sorted into squares, so that a step only looks at what is near
  const grid = new Map(), key = (i, j) => i * 4096 + j;
  const sort = (s) => { const m = 2.6 + s.thick, x0 = min(s.a.x, s.b.x) - m, x1 = max(s.a.x, s.b.x) + m, y0 = min(s.a.y, s.b.y) - m, y1 = max(s.a.y, s.b.y) + m; for (let i = down(x0 / CELL); i <= down(x1 / CELL); i++) for (let j = down(y0 / CELL); j <= down(y1 / CELL); j++) { const k = key(i, j); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s); } };
  for (const s of solids) sort(s);
  // What the scenery stands on the floor is in the way as well: P is a convex outline as [x, z]
  const edges_ = (p) => (near(p.x, p.y) ?? []).filter((s) => s.edge);
  function block(P) {
    const poly = P.map(([x, y]) => ({ x, y })), edges = poly.map((p, i) => [p, poly[(i + 1) % poly.length]]), b = { poly, edges, box: bounds(poly), scenery: true };
    for (const [p, q] of edges) { const u = sub(q, p), l = hypot(u.x, u.y); let n = { x: -u.y / l, y: u.x / l }; if (inside(poly, add(mix(p, q, 0.5), mul(n, 0.001)))) n = mul(n, -1); const s = { a: p, b: q, n, thick: 0, block: b }; solids.push(s); sort(s); }
    // no gap is left between it and the edge that he could squeeze into
    for (const p of poly) { let best = 1.75, to; for (const e of edges_(p)) { const q = nearest(p, e.a, e.b), d = dist(p, q); if (d < best) (best = d), (to = q); } if (to && best > 0.05) { const u = sub(to, p), l = hypot(u.x, u.y), s = { a: p, b: to, n: { x: -u.y / l, y: u.x / l }, thick: 0.05, scenery: true }; solids.push(s); sort(s); } }
  }
  const near = (x, z) => grid.get(key(down(x / CELL), down(z / CELL)));

  const cellAt = (x, z) => surface(floor, { x, y: z });
  const shapeOf = (x, z) => { const c = cellAt(x, z); return c && (c.center ? P[at.get(c.item.id)] : roads.get(c)); };
  // Which room is underfoot: -1 on a bridge and over the drop
  function room(x, z) { const p = { x, y: z }; for (const c of floor.rooms) if (covers(c, p)) return at.get(c.item.id); return -1; }
  function ground(x, z) {
    const p = { x, y: z }, c = surface(floor, p); if (c) return c.heightAt(p);
    let best = Infinity, y = 0; for (const s of near(x, z) ?? edges) { if (!s.edge) continue; const q = nearest(p, s.a, s.b), d = dist(p, q); if (d < best) (best = d), (y = s.source.heightAt(q)); }
    return y;
  }
  // Keeps a body of radius `pad` on the floor and out of the walls. It slides along whatever it meets.
  function keep(o, pad = 0.5) {
    let p = { x: o.x, y: o.z };
    for (let i = 0; i < 4; i++) {
      if (!cellAt(p.x, p.y)) p = back(p, pad);
      let moved = false;
      for (const s of near(p.x, p.y) ?? []) {
        if (s.block && covers(s.block, p)) { p = out(s.block, p, pad); moved = true; continue; }
        const m = pad + (s.edge ? EDGE : 0), q = closestSolid(s, p), d = dist(p, q); if (d >= m - 1e-4) continue;
        // a little past the middle of a thin wall is still on the side it came from: walls are thicker than one step is long
        const side = d > 1e-4 ? mul(sub(p, q), 1 / d) : s.thick && dot(sub(p, s.a), s.n) < 0 ? mul(s.n, -1) : s.n;
        p = add(q, mul(side, m)); moved = true;
      }
      if (!moved) break;
    }
    if (!cellAt(p.x, p.y)) p = back(p, pad);
    o.x = p.x; o.z = p.y;
    return o;
  }
  // from out over the drop to the nearest edge, and a step in from there
  function back(p, pad) { let best = Infinity, r = p; for (const s of edges) { const q = nearest(p, s.a, s.b), d = dist(p, q); if (d < best) (best = d), (r = add(q, mul(s.n, pad + EDGE))); } return r; }
  function out(c, p, pad) { let best = Infinity, r = p; for (const s of solids) { if (s.block !== c) continue; const q = nearest(p, s.a, s.b), d = dist(p, q); if (d < best) (best = d), (r = add(q, mul(s.n, pad))); } return r; }

  const open = (id) => { for (const s of [...solids]) if (s.door === id) { solids.splice(solids.indexOf(s), 1); for (const L of grid.values()) { const i = L.indexOf(s); if (i >= 0) L.splice(i, 1); } } };
  const lay = { P, B, seed, realm, court, name: title, walking: true, plan: doc, floor, items, edges, ground, keep, room, at: (id) => P[at.get(id)], road: (id) => B.find((b) => b.id === id), shapeOf, block, open, doors: () => solids.filter((s) => s.door), foes: doc.items.filter((i) => i.type === 'enemy'), chests: doc.items.filter((i) => i.type === 'treasure') };
  if (first) { const p = P[0]; lay.start = 0; p.enter = [first.x - p.x, first.y - p.z]; }
  return lay;
}
