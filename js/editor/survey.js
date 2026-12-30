// Live measurements follow authored centrelines. Use a separate footprint
// search for blocked passages, where a straight line is often misleading.
import { bounds, cuts, dist, expand, overlap, round, mix } from './geometry.js';
import { laterFoe } from './foes.js';
import { isPath, wavesOf } from './plan.js';
import { clearance, closestSolid, compile, covers, spawn, surface, walkable } from './floor.js';

function metrics(floor, start, end) {
  const { cells, rooms, roads } = floor;
  const graph = new Map(cells.map(c => [c, []]));
  // A vertex belongs to every floor that shares this coordinate.
  const nodes = [];
  function vertex(point, floors) {
    const n = { ...point, distance: Infinity, next: [] };
    nodes.push(n);
    for (const c of floors.filter(Boolean)) {
      const z = c.heightAt(point);
      for (const other of graph.get(c)) {
        const rise = Math.abs(z - c.heightAt(other));
        const run = c.rise ? Math.min(dist(point, other), (c.flight * rise) / Math.abs(c.rise)) : 0;
        const cost = dist(point, other) - run + Math.hypot(run, rise);
        n.next.push([other, cost, c]);
        other.next.push([n, cost, c]);
      }
      graph.get(c).push(n);
    }
    return n;
  }
  const a = vertex(start, [surface(floor, start)]),
    b = vertex(end, [surface(floor, end)]);
  const stops = rooms.map(c => vertex(c.center, [c]));
  for (const r of roads) {
    vertex(r.a, [r, r.start]);
    vertex(r.b, [r, r.end]);
  }
  for (let i = 0; i < cells.length; i++)
    for (let j = 0; j < i; j++) {
      const c = cells[i],
        d = cells[j];
      if (!overlap(c.box, d.box) || c.start === d || c.end === d) continue;
      if (c.a && d.a && [c.start, c.end].some(o => o && (o === d.start || o === d.end))) continue;
      let joint;
      if (c.a && d.a) {
        const t = cuts(c.a, c.b, d.a, d.b)[0];
        if (t !== undefined) joint = mix(c.a, c.b, t);
      }
      if (!joint) {
        const shared = [...c.poly.filter(q => covers(d, q)), ...d.poly.filter(q => covers(c, q))];
        if (!shared.length || !c.a || !d.a) {
          for (const [u, v] of c.edges)
            for (const [x, y] of d.edges) {
              for (const t of cuts(u, v, x, y)) shared.push(mix(u, v, t));
            }
        }
        if (!shared.length) continue;
        joint = bounds(shared);
        if (!covers(c, joint) || !covers(d, joint)) joint = shared[0];
      }
      if (Math.abs(c.heightAt(joint) - d.heightAt(joint)) < 0.35) vertex(joint, [c, d]);
    }
  const search = onlyMain => {
    for (const n of nodes) n.distance = Infinity;
    a.distance = 0;
    const open = new Set([a]);
    while (open.size) {
      let u;
      for (const v of open) if (!u || v.distance < u.distance) u = v;
      open.delete(u);
      for (const [v, cost, c] of u.next) {
        if (onlyMain && c.item.way && c.item.way !== 'main') continue;
        if (u.distance + cost < v.distance) {
          v.distance = u.distance + cost;
          open.add(v);
        }
      }
    }
    return b.distance;
  };
  const main = search(true),
    shortest = search(false);
  return { main, shortest, direct: dist(start, end), unlinked: rooms.filter((_, i) => !Number.isFinite(stops[i].distance)) };
}

export function survey(doc, floor = compile(doc)) {
  const { rooms, roads, cells } = floor;
  const first = doc.items.find(p => p.type === 'start'),
    last = doc.items.find(p => p.type === 'exit');
  const start = first ?? rooms[0]?.center ?? roads[0]?.a;
  const end = last ?? rooms.find(r => r.item.role === 'boss')?.center ?? rooms.at(-1)?.center ?? roads.at(-1)?.b;
  const issues = [];
  const warn = (p, message) => issues.push({ id: p?.id, message });
  const values =
    start && end && cells.length ? metrics(floor, start, end) : { main: Infinity, shortest: Infinity, direct: 0, unlinked: [] };
  const free = new Map();
  if (!cells.length) warn(null, 'Draw a room or a path to create a playable floor.');
  else {
    if (!first) warn(null, 'Place a start. For now, playtest begins on the first floor.');
    if (!last) warn(null, 'Place an exit to set the end of the route.');
    for (const c of values.unlinked) warn(c.item, 'No continuous floor connects this room to the start.');
    for (const c of rooms) {
      const available = clearance(floor, c);
      free.set(c.item.id, available);
      if (available + 0.01 < c.item.clear)
        warn(c.item, `Only ${round(available, 10)} m of the ${c.item.clear} m combat diameter is clear.`);
    }
    for (const c of roads) {
      if (c.rise && c.flight < Math.abs(c.rise) * 1.25)
        warn(c.item, 'Too little run for this rise. Extend the stair or lower the landing.');
      if (c.item.type === 'stairs' && !c.rise) warn(c.item, 'The stair is level. Raise one end to create steps.');
      if (c.item.width < 1.8) warn(c.item, 'This passage may be too narrow for a Tallow Porter.');
    }
    for (const p of doc.items) {
      if (isPath(p) && !floor.shapes.has(p.id)) warn(p, 'The ends of this connection coincide.');
      if (p.type === 'door' && p.w < 1.68) warn(p, 'A Tallow Porter needs an opening at least 1.68 m wide.');
      if (['start', 'exit', 'enemy', 'boss', 'treasure'].includes(p.type) && !walkable(floor, p, p.type === 'boss' ? 1.15 : 0.48))
        warn(p, 'Move this marker onto clear floor.');
      if (p.type === 'enemy') {
        const later = laterFoe(p.enemy, doc.site);
        if (later) warn(p, `${later.enemy} belongs to ${later.home}, which comes after ${later.here}.`);
      }
    }
    for (const p of doc.items.filter(p => p.type === 'trigger')) {
      const waves = wavesOf(doc.items, p).map(w => w.wave);
      if (!areaPoints(p).some(q => walkable(floor, q))) warn(p, 'The player cannot step into this area. Move it onto clear floor.');
      if (!waves.length) warn(p, 'No pack comes with this trigger. Select it and add a wave.');
      const missing = Array.from({ length: waves.at(-1) ?? 0 }, (_, i) => i + 1).filter(n => !waves.includes(n));
      if (missing.length) warn(p, `Wave ${missing.join(' and ')} is empty. The next one follows straight on.`);
    }
    const cliffs = new Set(floor.outer.filter(s => s.cliff).map(s => s.source.item));
    for (const p of cliffs) warn(p, 'Neighbouring floors meet at different heights. Match the levels or use stairs.');
    if (last && first && !Number.isFinite(values.shortest)) warn(last, 'There is no connected route from start to exit.');
  }
  return { ...values, free, start, end, issues, floor, rooms: rooms.length };
}

// Spots spread over an area, to find out whether the player can stand in it
const areaPoints = p => [0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap(i => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => expand(p, { x: i / 8 - 0.5, y: k / 8 - 0.5 })));

// Optional deeper check. Rasterise open floor at human scale and flood
// from the entrance. Bounds keep this finite even on a sparse, huge plan.
export function audit(report) {
  const { floor, start } = report;
  if (!floor.cells.length) return [];
  const from = spawn(floor, start);
  if (!from) return [{ message: 'No safe place for the player. Open up the floor.' }];
  const b = floor.bounds;
  const step = Math.max(0.55, b.w / 1050, b.h / 1050, Math.sqrt((b.w * b.h) / 260000));
  const width = Math.ceil(b.w / step) + 3,
    rows = Math.ceil(b.h / step) + 3;
  const state = new Uint8Array(width * rows),
    open = new Uint32Array(state.length);
  const locate = p => Math.round((p.y - b.y0) / step + 1) * width + Math.round((p.x - b.x0) / step + 1);
  const point = i => ({ x: b.x0 + ((i % width) - 1) * step, y: b.y0 + (Math.floor(i / width) - 1) * step });
  // Fill one row at a time, alternating crossings of each individual
  // polygon. Additional barriers are then expanded by the body radius.
  function paint(c, value) {
    for (let y = Math.max(1, Math.ceil((c.box.y0 - b.y0) / step) + 1); y < rows && y <= (c.box.y1 - b.y0) / step + 1; y++) {
      const h = b.y0 + (y - 1) * step,
        xs = [];
      for (const [a, v] of c.edges)
        if (a.y > h !== v.y > h) {
          xs.push((a.x + ((v.x - a.x) * (h - a.y)) / (v.y - a.y) - b.x0) / step + 1);
        }
      xs.sort((a, b) => a - b);
      for (let j = 0; j < xs.length - 1; j += 2) {
        const left = Math.max(1, Math.ceil(xs[j])),
          right = Math.min(width - 1, Math.floor(xs[j + 1]) + 1);
        if (left < right) state.fill(value, y * width + left, y * width + right);
      }
    }
  }
  for (const c of floor.cells) paint(c, 1);
  for (const c of floor.blocks) paint(c, 0);
  for (const s of floor.solids) {
    const radius = Math.max(0.48, step * 0.51) + s.thick;
    const range = v => Math.ceil((v - radius) / step) + 1;
    const limit = v => Math.floor((v + radius) / step) + 1;
    for (let y = Math.max(1, range(s.box.y0 - b.y0)); y < rows && y <= limit(s.box.y1 - b.y0); y++) {
      for (let x = Math.max(1, range(s.box.x0 - b.x0)); x < width && x <= limit(s.box.x1 - b.x0); x++) {
        const i = y * width + x;
        if (!state[i]) continue;
        const p = point(i);
        if (dist(p, closestSolid(s, p)) < radius - s.thick) state[i] = 0;
      }
    }
  }
  const offsets = [-1, 1, -width, width];
  const near = (at, value) => [0, ...offsets].map(v => locate(at) + v).find(i => state[i] === value);
  const seed = near(from, 1);
  if (seed == null) return [{ message: 'The start is too tight for the sampled route. Check in playtest.' }];
  let head = 0,
    tail = 1;
  open[0] = seed;
  state[seed] = 2;
  while (head < tail) {
    const i = open[head++];
    for (const k of offsets)
      if (state[i + k] === 1) {
        state[i + k] = 2;
        open[tail++] = i + k;
      }
  }
  const result = [];
  for (const c of floor.rooms) {
    const at = spawn(floor, c.center, c);
    if (!at || near(at, 2) == null)
      result.push({
        id: c.item.id,
        message: 'Check access to this room. The player could not reach its interior on the sampled floor.',
      });
  }
  for (const p of floor.index.values())
    if (['exit', 'treasure', 'enemy', 'boss'].includes(p.type) && near(p, 2) == null)
      result.push({ id: p.id, message: 'This marker appears cut off from the start. Check walls, doors and clearance.' });
  for (const p of floor.index.values())
    if (p.type === 'trigger' && areaPoints(p).every(q => near(q, 2) == null))
      result.push({ id: p.id, message: 'The player cannot reach this area from the start, so its waves never come.' });
  return result;
}
