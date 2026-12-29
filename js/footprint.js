// A terrace is the intersection of half planes. Each wall faces (nx,nz),
// with u running along it. The very same lines cut the paving, the railings
// and the space available to a character of a given radius.
import { bendOffset } from './promenade.js';

const { sin, cos, atan2, hypot, abs, min, max, PI } = Math;
const EPS = 1e-6;
export const lip = 0.35;
export const rim = p => p.r + (p.boss ? 1.9 : lip);

// A paved path flares from the central round to its full opening. The
// stonework, foliage, prop clearances and footsteps all follow this line.
export function avenueWidth([, , end, length], t, start = 2.15) {
  return length ? start + (end - start) * max(0, min(1, (t - 1) / (length - 1))) : start;
}

// Clip a line at distance d from the centre against the other walls.
function span(side, sides, inset) {
  let lo = -Infinity, hi = Infinity;
  for (const q of sides) {
    if (q === side) continue;
    const k = side.nz * q.nx - side.nx * q.nz;
    const gap = q.d - inset - (side.d - inset) * (side.nx * q.nx + side.nz * q.nz);
    if (k > EPS) hi = min(hi, gap / k);
    else if (k < -EPS) lo = max(lo, gap / k);
    else if (gap < -EPS) return null;
  }
  return hi - lo > EPS ? { lo, hi } : null;
}

// Cut each mouth straight across, so opposing floors meet for the full
// width of a street. Keep the original spawn circle clear inside every plan.
export function footprint(p, walls, mouths) {
  const sides = [];
  function add(nx, nz, d, door) {
    const same = sides.find(s => nx * s.nx + nz * s.nz > 1 - 1e-10);
    if (same) {
      if (door === undefined && same.d <= d) return;
      sides.splice(sides.indexOf(same), 1);
    }
    sides.push({ nx, nz, d, door, angle: atan2(nx, nz) });
  }
  const r = rim(p);
  for (const { a, distance } of walls) {
    const nx = sin(a), nz = cos(a);
    let d = max(r, distance);
    for (const m of mouths) {
      d = max(d, r * (m.x * nx + m.z * nz) + (m.h + 0.55) * abs(m.z * nx - m.x * nz));
    }
    add(nx, nz, d);
  }
  mouths.forEach((m, i) => add(m.x, m.z, r, i));
  sides.sort((a, b) => a.angle - b.angle);
  p.hull = [];
  p.bound = p.r;
  for (const side of sides) {
    const run = span(side, sides, 0);
    if (!run) continue;
    p.hull.push(Object.assign(side, run));
    p.bound = max(p.bound, hypot(side.d, run.lo), hypot(side.d, run.hi));
  }
}

export function reachAt(p, x, z) {
  let r = Infinity;
  for (const s of p.hull) {
    const c = s.nx * x + s.nz * z;
    if (c > 0) r = min(r, s.d / c);
  }
  return r;
}

// Split long walls into bays for the existing masons, preserving a single
// uninterrupted opening on each side of a crossing.
export function perimeter(p, ways) {
  const E = [];
  for (const s of p.hull) {
    const vertex = t => ({ x: s.nx * s.d + s.nz * t, z: s.nz * s.d - s.nx * t, a: s.angle });
    const run = (a, b, way) => {
      if (b - a < EPS) return;
      const n = way ? 1 : max(1, Math.round((b - a) / 3.35));
      for (let i = 0; i < n; i++) E.push({ A: vertex(a + (b - a) * i / n), n: s.angle, way });
    };
    const way = ways[s.door];
    if (way) {
      run(s.lo, -way.h);
      run(-way.h, way.h, way);
      run(way.h, s.hi);
    } else run(s.lo, s.hi);
  }
  const V = E.map(e => e.A);
  E.forEach((e, i) => {
    const { A } = e, B = e.B = V[(i + 1) % V.length];
    e.i = i;
    e.turns = E[(i + E.length - 1) % E.length].n !== e.n;
    e.mid = atan2(A.x + B.x, A.z + B.z);
    e.a0 = atan2(A.x, A.z);
    e.a1 = atan2(B.x, B.z);
    if (e.a1 < e.a0) e.a1 += 2 * PI;
  });
  return { E, V, rad: a => reachAt(p, sin(a), cos(a)) };
}

export function onFloor(p, x, z, pad = 0) {
  const u = x - p.x, v = z - p.z, q = u * u + v * v;
  if (p.r >= pad && q <= (p.r - pad) ** 2) return true;
  if (!p.hull || pad >= 0 && q > p.bound ** 2) return false;
  for (const s of p.hull) if (s.nx * u + s.nz * v > s.d - lip - pad + EPS) return false;
  return true;
}

export function floorAt(P, x, z, pad = 0) {
  for (let i = 0; i < P.length; i++) if (onFloor(P[i], x, z, pad)) return i;
  return -1;
}

// Wide thresholds can open directly into a furnished room. For a prop
// within the room, keep a lane from the centre to every door, including
// optional vaults and the dock. Coordinates are relative to the room.
export function clearOfExits(p, x, z, margin) {
  if (x * x + z * z < margin * margin) return false;
  return p.hull.every(s => s.door === undefined || x * s.nx + z * s.nz <= 0 ||
    abs(x * s.nz - z * s.nx) >= margin);
}

// The centreline continues inside both rooms. This overlap keeps a body
// with a radius from catching on the seam between two adjacent floors.
export function onCrossing({ P, B }, x, z, pad) {
  for (const b of B) {
    if (b.bend) {
      const { dx, dz } = bendOffset(b.bend, x, z), w = b.w - pad;
      if (w >= 0 && dx * dx + dz * dz <= w * w + EPS) return true;
      continue;
    }
    const a = b.from ?? P[b.a], c = b.to ?? P[b.b], u = c.x - a.x, v = c.z - a.z;
    const t = min(1, max(0, ((x - a.x) * u + (z - a.z) * v) / (u * u + v * v)));
    const w = (b.width ? b.width(t * b.L) : b.w) - pad;
    if (w >= 0 && (x - a.x - t * u) ** 2 + (z - a.z - t * v) ** 2 <= w * w + EPS) return true;
  }
  return false;
}

// Only an out-of-bounds step needs projection. Intersect the inset lines
// at the body's actual radius, including narrow bevels that disappear.
export function clampToLand(lay, o, pad) {
  const { P, B } = lay, { x, z } = o;
  if (floorAt(P, x, z, pad) >= 0) return o;
  let best = Infinity, bx = x, bz = z;
  for (const b of B) {
    let dx, dz, width = b.w;
    if (b.bend) ({ dx, dz } = bendOffset(b.bend, x, z));
    else {
      const a = b.from ?? P[b.a], c = b.to ?? P[b.b], u = c.x - a.x, v = c.z - a.z;
      const t = min(1, max(0, ((x - a.x) * u + (z - a.z) * v) / (u * u + v * v)));
      if (b.width) width = b.width(t * b.L);
      dx = x - a.x - t * u;
      dz = z - a.z - t * v;
    }
    const d = Math.sqrt(dx * dx + dz * dz), edge = d - max(0, width - pad);
    if (edge <= EPS) return o;
    if (edge < best) {
      best = edge;
      bx = x - dx * edge / d;
      bz = z - dz * edge / d;
    }
  }
  for (const p of P) {
    const dx = x - p.x, dz = z - p.z, r = Math.sqrt(dx * dx + dz * dz);
    if (r - (p.bound ?? p.r) >= best) continue;
    if (!p.hull) {
      const edge = r - max(0, p.r - pad);
      if (edge < best) {
        best = edge;
        bx = x - dx * edge / (r || 1);
        bz = z - dz * edge / (r || 1);
      }
      continue;
    }
    const inset = lip + pad;
    for (const s of p.hull) {
      const depth = s.d - inset, outside = s.nx * dx + s.nz * dz - depth;
      if (outside <= 0 || outside >= best) continue;
      const run = span(s, p.hull, inset);
      if (!run) continue;
      const u = s.nz * dx - s.nx * dz;
      const along = min(run.hi, max(run.lo, u));
      const edge = Math.sqrt(outside ** 2 + (u - along) ** 2);
      if (edge < best) {
        best = edge;
        bx = p.x + s.nx * depth + s.nz * along;
        bz = p.z + s.nz * depth - s.nx * along;
      }
    }
  }
  o.x = bx;
  o.z = bz;
  return o;
}
