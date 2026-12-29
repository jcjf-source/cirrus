// Cut the railings at the actual entrances. Only the exposed sides of rooms
// need rails. A bridge carries its own continuous sloping pair.
import { boundary, outlines } from '../hall_edges.js';

const { atan2, hypot, ceil, abs } = Math;

export function banks(lay) {
  const rooms = outlines(lay),
    n = lay.P.length;
  // The two ends of a flared flight cut different widths into their rooms.
  // The curved sides carry their own rails. Only the end widths matter here.
  for (const [i, b] of lay.B.entries())
    if (b.fan) {
      const side = (sign, t) => [b.A[0] + sign * b.width(t), b.A[1] - t];
      rooms[n + i] = [side(-1, b.s0), side(-1, b.s1), side(1, b.s1), side(1, b.s0)];
    }
  const { edges } = boundary(rooms);
  const rims = Array.from({ length: n }, () => []);
  for (const { a, b, owner } of edges) {
    if (owner >= n) continue;
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      width = hypot(dx, dz);
    const tx = dx / width,
      tz = dz / width;
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2;
    rims[owner].push({
      width,
      x,
      z,
      yaw: -atan2(tz, tx),
      // u along, v out. A prop facing +z faces inwards.
      at: (u, v = 0) => [x + tx * u + tz * v, z + tz * u - tx * v],
    });
  }
  return { rims, floors: rooms.slice(0, n) };
}

// The movement plane is a ramp. Centre the tread on it, keeping the error
// under 10 cm going up or down. Keep a flat joint at both landings.
export function treads(b) {
  const [dx, dz] = b.d,
    yaw = atan2(dx, dz);
  const at = (u, t) => {
    const d = b.bow ? b.bow(u, t) : t;
    return [b.A[0] + dx * d + dz * u, b.A[1] + dz * d - dx * u];
  };
  const steps = [];
  for (const [start, end, a, c] of b.parts) {
    const count = Math.max(1, ceil(abs(c - a) * 6 - 1e-7));
    const run = (end - start) / count,
      rise = (c - a) / count;
    for (let i = 0; i < count; i++) {
      const t = start + (i + 0.5) * run;
      steps.push({ t, run, y: a + (i + 0.5) * rise, rise });
    }
  }
  return { at, yaw, steps };
}
