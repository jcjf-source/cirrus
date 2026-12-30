// Where the furnishings of sets.js go, after docs/BUILDING_LEVELS.md: outside the clear circle of a fight, 3 m free in front of every way in,
// and between two things either room to walk (1.75 m) or nothing. Each becomes a solid zone of the plan's copy, so that the hero stops at it.
import { compile, onPath } from '../js/editor/floor.js';
import { add, atEdge, contains, degrees, dist, edges, mix, mul, nearest, polygon, sub, unit } from '../js/editor/geometry.js';
import { chance, sunk } from './kit.js';
import { SETS } from './sets.js';

const { abs, min, max, round } = Math, GAP = 1.75;
const cross = (a, b, c, d) => { const s = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
const toLine = (p, a, b) => dist(p, nearest(p, a, b));
// how far two outlines are apart, 0 when they touch or overlap
export function apart(P, Q) {
  if (P.some((p) => contains(Q, p)) || Q.some((p) => contains(P, p))) return 0; const E = edges(P), F = edges(Q); let d = Infinity;
  for (const [a, b] of E) for (const [c, e] of F) { if (cross(a, b, c, e)) return 0; d = min(d, toLine(a, c, e), toLine(b, c, e), toLine(c, a, b), toLine(e, a, b)); } return d;
}
// the angle between two walls
const bend = ([a, b], [c, d]) => { const u = unit(sub(b, a)), v = unit(sub(d, c)); return (Math.acos(max(-1, min(1, u.x * v.x + u.y * v.y))) * 180) / Math.PI; };
const flush = (d) => d < 0.5 || d >= GAP;

export function dress(plan, spec) {
  const open_ = (o) => o.clear || 2 * (spec.hold?.[o.id] ?? 0); // `hold`: a room that is to stay open this far from its middle, though its plan gives no ring
  const ringed = (o, c, P) => !open_(o) || (!contains(P, c.center) && atEdge(P, c.center).d >= open_(o) / 2 + 0.2);
  const floor = compile(plan), put = [], left = [], solid = (i) => i.type === 'zone' && i.solid, blocks = plan.items.filter(solid).map((i) => ({ poly: polygon(i), what: i.id, lamp: i.kind === 'objective' }));
  const spots = plan.items.filter((i) => i.x !== undefined && /^(start|exit|treasure|enemy|boss|door)$/.test(i.type)).map((i) => ({ p: i, r: { exit: 3, door: 3.4, enemy: 1.4 }[i.type] ?? 2.2 }));
  const ways = floor.roads.map((r) => ({ a: onPath(r, r.entry - 3.4), b: onPath(r, r.leave + 3.4), w: r.item.width / 2 + 0.2, r }));
  const tight = (P, name) => { for (const b of blocks) { const d = apart(P, b.poly); if (d < GAP || (b.lamp && SETS[name].fire && d < 4)) return b.what; } return spots.some((s) => contains(P, s.p) || atEdge(P, s.p).d < s.r) && 'spot'; };
  const zone = (room, name, at) => { const s = SETS[name], z = { id: `set-${room.id}-${put.length}`, parent: room.id, x: at.x, y: at.y, w: s.w, h: s.d, angle: at.angle, height: s.h, set: name }; put.push(z); blocks.push({ poly: polygon({ ...z, shape: 'rect' }), what: z.id }); };

  for (const [id, list] of Object.entries(spec.sets ?? {})) {
    const c = floor.shapes.get(id), o = c.item, pit = spec.pits?.[id], hole = pit?.half && sunk(pit, o).hole, mouths = floor.roads.filter((r) => r.start === c || r.end === c).map((r) => (r.start === c ? onPath(r, r.entry) : onPath(r, r.leave)));
    const fits = (P, name, own) => P.every((p) => contains(c.poly, p)) && ringed(o, c, P) && (!pit || (hole ? apart(P, hole) >= GAP : atEdge(P, c.center).d >= pit.outer + 0.9))
      && c.edges.every((e) => e === own || (own && bend(e, own) < 40) || flush(apart(P, [e[0], e[1], e[1]]))) && ways.every((w) => apart(P, [w.a, w.b, w.b]) >= w.w) && (open_(o) || mouths.every((m) => apart(P, [m, c.center, c.center]) >= 1.6)) && !tight(P, name);
    // all the way round the room, a metre at a time
    const walls = c.edges.flatMap((e) => { const L = dist(...e), t = unit(sub(e[1], e[0])), n0 = { x: -t.y, y: t.x }, n = contains(c.poly, add(mix(...e), mul(n0, 0.1))) ? n0 : mul(n0, -1); return Array.from({ length: Math.floor(L / 0.7) }, (_, i) => ({ e, p: add(e[0], mul(t, (i + 0.5) * 0.7)), n })); }), wallList = list.filter((q) => typeof q === 'string');
    for (const q of list) if (typeof q !== 'string') { const [name, u, v, angle = 0] = q, at = { x: o.x + u, y: o.y + v, angle }, P = polygon({ ...at, w: SETS[name].w, h: SETS[name].d, shape: 'rect' }); if (fits(P, name)) zone(o, name, at); else left.push(`${id}: ${name} at ${u}, ${v} (${tight(P, name) || (ways.every((w) => apart(P, [w.a, w.b, w.b]) >= w.w) ? (mouths.every((m) => apart(P, [m, c.center, c.center]) >= 1.6) ? 'edge' : 'route') : 'mouth')})`); }
    wallList.forEach((name, i) => {
      const s = SETS[name], from = (i / wallList.length) * walls.length, near = walls.map((w, j) => [min(abs(j - from), walls.length - abs(j - from)), w]).sort((a, b) => a[0] - b[0]);
      for (const [, w] of near) {
        if (s.h > 1.8 && w.n.y < -0.35) continue; // nothing tall on the side of the camera
        const at = { ...add(w.p, mul(w.n, s.d / 2 + 0.34)), angle: round((degrees(w.n) - 90) * 10) / 10 }, P = polygon({ ...at, w: s.w, h: s.d, shape: 'rect' });
        if (fits(P, name, w.e)) { zone(o, name, at); return; }
      }
      left.push(`${id}: ${name}`);
    });
  }
  // Then things that stand free, wherever the rules leave a place for them. What is in `heart` stays close to the middle of its room
  for (const [id, list, near] of [...Object.entries(spec.heart ?? {}).map((e) => [...e, 1]), ...Object.entries(spec.fill ?? {})]) {
    const c = floor.shapes.get(id), o = c.item, pit = spec.pits?.[id], hole = pit?.half && sunk(pit, o).hole, mouths = floor.roads.filter((r) => r.start === c || r.end === c).map((r) => (r.start === c ? onPath(r, r.entry) : onPath(r, r.leave)));
    list.forEach((name, i) => { const s = SETS[name]; for (let j = 0; j < 260; j++) {
      const at = { x: o.x + (chance(o.x, o.y, i * 300 + j) - 0.5) * (near ? 21 : o.w - 6), y: o.y + (chance(o.x, o.y, i * 300 + j + 0.5) - 0.5) * (near ? 13 : o.h - 6) }, across = abs(at.x - c.center.x) / o.w > abs(at.y - c.center.y) / o.h; at.angle = (across ? (at.x < c.center.x ? -90 : 90) : at.y < c.center.y ? 0 : 180) + round((chance(at.x, at.y) - 0.5) * 16);
      if (s.h > 1.8 && at.y > c.center.y) continue; const P = polygon({ ...at, w: s.w, h: s.d, shape: 'rect' });
      if (P.every((p) => contains(c.poly, p)) && c.edges.every((e) => apart(P, [e[0], e[1], e[1]]) >= GAP) && ringed(o, c, P) && (!pit || (hole ? apart(P, hole) >= GAP : atEdge(P, c.center).d >= pit.outer + 0.9)) && ways.every((w) => apart(P, [w.a, w.b, w.b]) >= w.w) && (open_(o) || mouths.every((m) => apart(P, [m, c.center, c.center]) >= 1.7)) && !tight(P, name)) { zone(o, name, at); return; }
    } });
  }
  // Along the ways between rooms, now on one side and now on the other. A stair stays free
  let n = 0; for (const r of floor.roads) {
    const small = spec.ways, W = r.item.width; if (!small || W < 7) continue;
    for (let s = r.entry + 4.5; s < r.leave - 4; s += 1) {
      const k = n % 2 ? 1 : -1, name = small.map((_, i) => small[(n + i) % small.length]).find((e) => W / 2 - SETS[e].d - 0.34 >= 1.65), q = SETS[name]; if (!q) break; const d = (W / 2 - q.d / 2 - 0.34) * k, mid = onPath(r, s, d); if (r.rise && s + q.w / 2 > r.s0 - 1.2 && s - q.w / 2 < r.s0 + r.flight + 1.2) continue;
      const at = { ...mid, angle: round((degrees(r.forward) + (k > 0 ? 180 : 0)) * 10) / 10 }, P = polygon({ ...at, w: q.w, h: q.d, shape: 'rect' });
      if (floor.rooms.some((c) => apart(P, c.poly) < 2.4) || floor.roads.some((e) => e !== r && apart(P, e.poly) < 2) || tight(P, name)) continue;
      zone({ id: r.item.id }, name, at); n++; s += 7.5;
    }
  }
  return { put, left };
}
