// One floor for the plan, navigation checks and walk test. Clip shared
// boundaries before testing the player's radius, so even two flush rooms
// admit a full-sized character without an invisible seam between them.
import {
  EPS,
  add,
  atEdge,
  bounds,
  clamp,
  contains,
  cuts,
  dist,
  dot,
  edges,
  hits,
  inside,
  interior,
  mix,
  mul,
  nearest,
  overlap,
  perp,
  polygon,
  strip,
  sub,
  unit,
} from './geometry.js';
import { byId, endpoints, isPath, origin } from './plan.js';

const cell = (item, poly) => ({ item, poly, box: bounds(poly), edges: edges(poly) });
export const covers = (floor, p) => hits(floor.box, p, EPS) && contains(floor.poly, p);
const cellInside = (floor, p) => hits(floor.box, p) && inside(floor.poly, p);

// Find how much of the centre line is already covered by the connecting
// room. Travel only on the exposed part should count towards a flight.
function trim(c, a, b) {
  if (!c || !covers(c, a)) return 0;
  const ts = c.edges.flatMap(([p, q]) => cuts(a, b, p, q)).sort((x, y) => x - y);
  for (const t of ts) if (!covers(c, mix(a, b, t + 0.0001))) return t * dist(a, b);
  return dist(a, b);
}

function crossing(item, index, rooms) {
  const [a, b] = endpoints(item, index),
    span = dist(a, b);
  if (span < 0.01) return null;
  const start = rooms.find(r => r.item.id === item.a.room) ?? rooms.find(r => covers(r, a));
  const end = rooms.find(r => r.item.id === item.b.room) ?? rooms.find(r => covers(r, b));
  const low = start?.item.level ?? item.level,
    high = end?.item.level ?? item.end;
  const entry = trim(start, a, b),
    leave = span - trim(end, b, a);
  const clear = Math.max(0, leave - entry);
  const rise = high - low,
    steps = Math.max(1, Math.round(Math.abs(rise) / 0.17));
  const flight = item.type === 'stairs' ? Math.min(clear, steps * 0.36) : clear;
  // A stair may sit near either landing. Share its position between
  // the drawn treads, the nav surface and the walking height.
  const position = Number.isFinite(item.flightPosition) ? clamp(item.flightPosition, 0, 1) : 0.5;
  const s0 = entry + (clear - flight) * position;
  const forward = unit(sub(b, a));
  return {
    ...cell(item, strip(a, b, item.width)),
    a,
    b,
    span,
    forward,
    side: perp(forward),
    low,
    high,
    entry,
    leave,
    rise,
    steps,
    flight,
    s0,
    start,
    end,
    heightAt: p => low + rise * clamp((dot(sub(p, a), forward) - s0) / (flight || 0.01), 0, 1),
  };
}

export const onPath = (road, s, offset = 0) => add(road.a, add(mul(road.forward, s), mul(road.side, offset)));

function sections(a, b, polys, visit) {
  if (dist(a, b) < EPS) return;
  const lineBox = bounds([a, b]),
    split = [0, 1];
  for (const c of polys)
    if (overlap(lineBox, c.box, EPS)) {
      for (const [x, y] of c.edges) split.push(...cuts(a, b, x, y));
    }
  split.sort((x, y) => x - y);
  for (let k = 1; k < split.length; k++) {
    if (split[k] - split[k - 1] < EPS) continue;
    const u = mix(a, b, split[k - 1]),
      v = mix(a, b, split[k]);
    visit(u, v, mix(u, v));
  }
}

const segment = (a, b, source, thick = 0, cliff = false) => ({
  a,
  b,
  source,
  thick,
  cliff,
  box: bounds([a, b]),
  n: perp(unit(sub(b, a))),
});
function boundary(cells) {
  const result = [];
  for (const c of cells) {
    const others = cells.filter(f => f !== c && overlap(c.box, f.box, EPS));
    for (const [a, b] of c.edges) {
      const n = mul(perp(unit(sub(b, a))), 0.0001);
      sections(a, b, others, (p, q, m) => {
        const outside = cellInside(c, add(m, n)) ? sub(m, n) : add(m, n);
        let cliff = false;
        for (const d of others)
          if (cellInside(d, outside)) {
            if (Math.abs(c.heightAt(m) - d.heightAt(m)) < 0.35) return;
            cliff = true;
          }
        result.push(segment(p, q, c, 0, cliff));
      });
    }
  }
  return result;
}

function barriers(doc, index) {
  const doors = doc.items.filter(p => p.type === 'door').map(p => cell(p, polygon(p)));
  const blocks = doc.items.filter(p => p.type === 'zone' && p.solid).map(p => cell(p, polygon(p)));
  const walls = [];
  for (const item of doc.items)
    if (item.type === 'wall') {
      const [a, b] = endpoints(item, index);
      sections(a, b, doors, (u, v, m) => {
        if (!doors.some(d => covers(d, m))) walls.push(segment(u, v, { item }, item.width / 2));
      });
    }
  return { doors, blocks, walls };
}

export function compile(doc) {
  const index = byId(doc);
  const rooms = doc.items
    .filter(p => p.type === 'room')
    .map(r => ({
      ...cell(r, polygon(r)),
      center: origin(r),
      heightAt: () => r.level,
    }));
  const roads = doc.items
    .filter(isPath)
    .map(p => crossing(p, index, rooms))
    .filter(Boolean);
  const cells = rooms.concat(roads);
  const outer = boundary(cells);
  const { doors, blocks, walls } = barriers(doc, index);
  const solids = [...outer, ...walls];
  for (const block of blocks) for (const [a, b] of block.edges) solids.push(segment(a, b, block));
  return {
    index,
    cells,
    rooms,
    roads,
    doors,
    outer,
    blocks,
    walls,
    solids,
    shapes: new Map(cells.map(c => [c.item.id, c])),
    bounds: bounds(cells.flatMap(f => f.poly)),
  };
}

export function surface(floor, at) {
  return floor.cells.find(c => cellInside(c, at)) || floor.cells.find(c => covers(c, at));
}
export const height = (floor, p) => surface(floor, p)?.heightAt(p) ?? 0;
// A drawn partition ends flush with the jamb. A capsule around its
// centreline would steal half a wall thickness from each side of a door.
export function closestSolid(s, p) {
  const q = nearest(p, s.a, s.b);
  return s.thick ? add(q, mul(s.n, clamp(dot(sub(p, q), s.n), -s.thick, s.thick))) : q;
}
function nearWall(s, p, radius) {
  if (!hits(s.box, p, radius + s.thick)) return false;
  const q = closestSolid(s, p);
  return (p.x - q.x) ** 2 + (p.y - q.y) ** 2 < radius * radius - EPS * EPS;
}

export function walkable(floor, p, radius = 0.48) {
  if (!hits(floor.bounds, p) || !floor.cells.some(c => cellInside(c, p) || covers(c, p))) return false;
  if (floor.blocks.some(c => covers(c, p))) return false;
  return !floor.solids.some(s => nearWall(s, p, radius));
}

export function clearance(floor, room) {
  const p = room.center;
  if (!walkable(floor, p, 0.001)) return 0;
  let r = atEdge(room.poly, p).d;
  for (const s of floor.solids) {
    if (hits(s.box, p, r + s.thick)) r = Math.min(r, dist(p, closestSolid(s, p)));
  }
  return 2 * Math.max(0, r);
}

// Substeps prevent a sprint or roll tunnelling through a narrow wall.
// Slide along the blocking edge, including diagonals and rounded corners.
export function move(floor, point, delta, radius = 0.48) {
  const count = Math.max(1, Math.ceil(Math.hypot(delta.x, delta.y) / 0.22));
  const step = mul(delta, 1 / count);
  let p = point;
  for (let i = 0; i < count; i++) {
    const q = add(p, step);
    if (walkable(floor, q, radius)) {
      p = q;
      continue;
    }
    const wall = floor.solids.find(s => nearWall(s, q, radius));
    if (!wall) break;
    const n = unit(sub(p, closestSolid(wall, p)));
    const slide = add(p, sub(step, mul(n, dot(step, n))));
    if (!walkable(floor, slide, radius)) break;
    p = slide;
  }
  return p;
}

export function clearLine(floor, from, to, radius = 0.48) {
  const n = Math.max(1, Math.ceil(dist(from, to) / 0.45));
  for (let k = 0; k <= n; k++) if (!walkable(floor, mix(from, to, k / n), radius)) return false;
  return true;
}

// For a click in a tight or partially blocked room, find a nearby valid
// spawn on that particular floor. Never drop a character into empty space.
export function spawn(floor, at, restrict, radius = 0.48) {
  const valid = p => (!restrict || covers(restrict, p)) && walkable(floor, p, radius);
  if (valid(at)) return { x: at.x, y: at.y };
  const options = restrict ? [restrict] : floor.cells;
  for (const c of options) {
    const centre = c.center ?? interior(c.poly);
    if (!restrict && !covers(c, at)) continue;
    if (valid(centre)) return centre;
    for (let i = 1; i <= 28; i++) {
      for (let j = 0; j < 24; j++) {
        const a = (j * Math.PI) / 12,
          d = (i / 28) * Math.max(c.box.w, c.box.h);
        const p = { x: centre.x + Math.sin(a) * d, y: centre.y + Math.cos(a) * d };
        if (valid(p)) return p;
      }
    }
  }
  if (!restrict)
    for (const c of options) {
      const p = spawn(floor, c.center ?? mix(c.a, c.b), c, radius);
      if (p) return p;
    }
  return null;
}
