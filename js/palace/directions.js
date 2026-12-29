// An optional compass for Explore. Build the walking surface only when
// somebody picks a destination. Its reverse distance field serves every
// position in the palace, including detours and both ends of each bridge.
import { onFloor } from '../footprint.js';

const CELL = 0.625,
  PAD = 1;
const { min, max, ceil, floor, round, abs, hypot } = Math;

// Rasterise the same terraces, crossing widths and collision bodies used
// for movement. Leave a little more than a player's radius at a corner.
function surface({ lay: { P, B }, solids }) {
  const limit = (key, side) => ceil(max(...P.map(p => side * p[key] + p.bound)) / CELL) + 3;
  const ox = limit('x', -1),
    oz = limit('z', -1);
  const width = ox + limit('x', 1),
    height = oz + limit('z', 1);
  const cost = new Uint8Array(width * height);
  function draw(x, z, rx, rz, inside, paint) {
    const x0 = max(1, ceil((x - rx) / CELL) + ox),
      x1 = min(width - 2, floor((x + rx) / CELL) + ox);
    const z0 = max(1, ceil((z - rz) / CELL) + oz),
      z1 = min(height - 2, floor((z + rz) / CELL) + oz);
    for (let j = z0; j <= z1; j++)
      for (let i = x0; i <= x1; i++) {
        const k = j * width + i;
        if (cost[k] !== paint && inside((i - ox) * CELL, (j - oz) * CELL)) cost[k] = paint;
      }
  }
  for (const p of P) draw(p.x, p.z, p.width / 2, p.depth / 2, (x, z) => onFloor(p, x, z, PAD), 1);
  for (const b of B) {
    const [dx, dz] = b.d;
    const half = (b.s1 - b.s0) / 2 + 2 * PAD,
      along = (b.s0 + b.s1) / 2;
    // Every street in this layout is parallel to one of the two aisles.
    draw(
      b.A[0] + along * dx,
      b.A[1] + along * dz,
      dx ? half : b.w - PAD,
      dz ? half : b.w - PAD,
      () => true,
      1
    );
  }
  for (const body of solids) {
    const s = body.openBounds || body;
    const radius = s.r + PAD;
    draw(
      s.x,
      s.z,
      radius,
      radius,
      (x, z) => (s.distance ? s.distance(x, z) < PAD : (x - s.x) ** 2 + (z - s.z) ** 2 < radius ** 2),
      0
    );
  }
  // Prefer the middle of a passage when two routes are nearly equal.
  for (let k = width; k < cost.length - width; k++)
    if (cost[k] && !(cost[k - 1] && cost[k + 1] && cost[k - width] && cost[k + width])) cost[k] = 3;
  const cell = ({ x, z }) => (round(z / CELL) + oz) * width + round(x / CELL) + ox;
  const point = k => ({ x: ((k % width) - ox) * CELL, z: (floor(k / width) - oz) * CELL });
  return { cost, width, cell, point };
}

// Between a rail and a row of shields there can be space for a
// character but no centreline with our usual extra clearance. Walk
// out at the character's real size. The nearest cell by distance
// alone can be on the other side of a wall.
function approach(world, grid, prev, p) {
  const step = 0.25;
  // Use real, projected steps. At an acute corner the only way out
  // may involve sliding along the bevel rather than clearing it.
  const move = (x, z) => world.clampPos({ x, z }, 0.5);
  // Track projected positions within 16 m at 1/6 m resolution.
  const cell = (x, z) => round((x - p.x) * 6) + 256 * round((z - p.z) * 6);
  function sight(a, b) {
    const n = ceil(hypot(b.x - a.x, b.z - a.z) / 0.12);
    for (let i = 1; i < n; i++) {
      const x = a.x + ((b.x - a.x) * i) / n,
        z = a.z + ((b.z - a.z) * i) / n;
      const q = move(x, z);
      if (abs(q.x - x) + abs(q.z - z) > 0.001) return false;
    }
    return true;
  }
  // A single step off the charted line should require just one short
  // visibility test. Save the wider search for recesses and dead ends.
  const at = grid.cell(p);
  let nearest,
    distance = Infinity;
  for (let x = -1; x <= 1; x++)
    for (let z = -1; z <= 1; z++) {
      const k = at + x + z * grid.width;
      if (!(prev[k] >= 0)) continue;
      const q = grid.point(k),
        d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2;
      if (d < distance) {
        nearest = k;
        distance = d;
      }
    }
  if (nearest !== undefined && sight(p, grid.point(nearest))) return { start: nearest, lead: [] };
  // Prefer a route where each turn can be taken at any walking
  // speed. Already wedged against an edge? The first few moves
  // may have to slide until they reach stable ground.
  return search(false) ?? search(true);
  function search(slide) {
    const queue = [{ x: p.x, z: p.z }];
    const seen = new Set([0]);
    for (let head = 0; head < queue.length && head < 4096; head++) {
      const q = queue[head];
      const start = grid.cell(q);
      if (prev[start] >= 0 && sight(q, grid.point(start))) {
        if (sight(p, grid.point(start))) return { start, lead: [] };
        const back = [grid.point(start)];
        for (let j = q; j.parent; j = j.parent) back.push({ x: j.x, z: j.z });
        const lead = [];
        for (let a = p, k = back.length - 1; k >= 0; k--) {
          while (k > 0 && sight(a, back[k - 1])) k--;
          a = back[k];
          if (k) lead.push(a);
        }
        return { start, lead };
      }
      for (let x = -1; x <= 1; x++)
        for (let z = -1; z <= 1; z++) {
          if (!x && !z) continue;
          const u = q.x + x * step,
            v = q.z + z * step;
          if (seen.has(cell(u, v))) continue;
          const next = move(u, v);
          const key = cell(next.x, next.z);
          if (seen.has(key) || max(abs(next.x - p.x), abs(next.z - p.z)) > 16) continue;
          // Between a finial and a bevel the floor can push a projected
          // step back into the stone. A second step there would slide
          // away again, so the position is no use as a turn.
          if (!slide && (next.x !== u || next.z !== v)) {
            const rest = move(next.x, next.z);
            if (hypot(rest.x - next.x, rest.z - next.z) > 0.001) continue;
          }
          seen.add(key);
          next.parent = q;
          queue.push(next);
        }
    }
  }
}

// Integer edge costs (5 straight, 7 diagonal, plus a margin by a wall)
// let ten small queues replace a heap. Never cross a blocked diagonal.
function field({ cost, width }, goal) {
  const prev = new Int32Array(cost.length).fill(-1);
  const distance = new Uint16Array(cost.length).fill(65535);
  const queue = Array.from({ length: 10 }, () => []);
  const ways = [1, -1, width, -width, width + 1, width - 1, 1 - width, -1 - width];
  distance[goal] = 0;
  prev[goal] = goal;
  queue[0].push(goal);
  for (let d = 0, pending = 1; pending; d++) {
    const bucket = queue[d % 10];
    while (bucket.length) {
      const j = bucket.pop();
      pending--;
      if (distance[j] !== d) continue;
      for (let n = 0; n < ways.length; n++) {
        const i = j + ways[n];
        if (!cost[i]) continue;
        const v = d + cost[i] + (n < 4 ? 4 : 6);
        if (distance[i] <= v) continue;
        if (n >= 4 && (!cost[j + ways[n % 2]] || !cost[j + ways[n >> 1]])) continue;
        distance[i] = v;
        prev[i] = j;
        queue[v % 10].push(i);
        pending++;
      }
    }
  }
  return prev;
}

// Pull the line taut across each open floor. Check both grid axes
// at an exact corner, so a short cut cannot cut through a pedestal.
function clear({ cost, width }, a, b) {
  const x = (b % width) - (a % width),
    z = floor(b / width) - floor(a / width);
  const sx = x < 0 ? -1 : 1,
    sz = z < 0 ? -width : width;
  const dx = abs(x),
    dz = abs(z);
  for (let u = 0, v = 0; a !== b; ) {
    const side = (1 + 2 * u) * dz - (1 + 2 * v) * dx;
    if (!side && (!cost[a + sx] || !cost[a + sz])) return false;
    if (side <= 0) {
      a += sx;
      u++;
    }
    if (side >= 0) {
      a += sz;
      v++;
    }
    if (!cost[a]) return false;
  }
  return true;
}

function corners(grid, prev, start) {
  const path = [start];
  while (prev[path.at(-1)] !== path.at(-1)) path.push(prev[path.at(-1)]);
  const turns = [start];
  for (let i = 0; i < path.length - 1; ) {
    let end = i + 1;
    while (end + 1 < path.length && clear(grid, path[i], path[end + 1])) end++;
    turns.push(path[end]);
    i = end;
  }
  // Two bends along the same join can hide a much longer straight
  // run. Try the few remaining corners from the far end as well.
  const out = [grid.point(start)];
  for (let i = 0; i < turns.length - 1; ) {
    let j = turns.length - 1;
    while (j > i + 1 && !clear(grid, turns[i], turns[j])) j--;
    out.push(grid.point(turns[j]));
    i = j;
  }
  return out;
}

// Keep the needle steady as the player follows the first segment
// of a route. A sidestep or a turn past the waypoint replans it.
function following({ x, z, next }, p) {
  const u = next.x - x,
    v = next.z - z;
  const dx = p.x - x,
    dz = p.z - z;
  const along = u * dx + v * dz;
  const length = u * u + v * v;
  if (!dx && !dz) return true;
  // A diagonal keyboard step may drift sideways by 10 cm. Keep a
  // half-cell of leeway on long runs to avoid pointing back at a
  // corner we just rounded. Stay precise in the small recesses.
  const margin = length > (2 * CELL) ** 2 ? CELL / 2 : 0.08;
  return (
    along >= 0 && along + 0.32 * Math.sqrt(length) < length && (dx * v - dz * u) ** 2 < margin ** 2 * length
  );
}

export function footpaths(world) {
  const grid = surface(world);
  return function guide(target) {
    const room = world.lay.P[target];
    if (!room) return;
    const goal = grid.cell({ x: room.x + room.enter[0], z: room.z + room.enter[1] });
    if (!grid.cost[goal]) return;
    const prev = field(grid, goal);
    let last, path, leg;
    function route(p) {
      let start = grid.cell(p),
        lead;
      if (!(prev[start] >= 0)) {
        const exit = approach(world, grid, prev, p);
        if (!exit) return;
        ({ start, lead } = exit);
      }
      if (start !== last) {
        path = corners(grid, prev, start);
        last = start;
      }
      return lead ? lead.concat(path) : path.length > 1 ? path.slice(1) : path;
    }
    function from(p) {
      if (!leg || !following(leg, p)) {
        // When a turn has been reached, retain the already checked
        // continuation. Equivalent choices on the grid can otherwise
        // make the remaining distance jump as we take that corner.
        const k = grid.cell(p);
        const turned = leg?.points.length > 1 && prev[k] >= 0 && grid.cell(leg.next) === k;
        const points = turned ? leg.points.slice(1) : route(p);
        if (!points) return;
        leg = { x: p.x, z: p.z, next: points[0], points };
      }
      const { points } = leg;
      let a = p,
        metres = 0;
      for (const b of points) {
        metres += hypot(b.x - a.x, b.z - a.z);
        a = b;
      }
      return { points, metres };
    }
    return { target, from };
  };
}
