// A curved avenue has a straight approach at either end, tangent to a
// circular arc. The floor, balustrades, map and feet all use that arc.
// The entrances can still cut a straight doorway across each terrace.
const { cos, sin, hypot, atan2, min, max } = Math;

export function promenade(a, b, run, turn) {
  const d = hypot(b.x - a.x, b.z - a.z);
  const dx = (b.x - a.x) / d, dz = (b.z - a.z) / d;
  const alpha = Math.abs(turn), s = Math.sign(turn);
  const radius = (d / 2 - run * cos(alpha)) / sin(alpha);
  const off = s * (run * sin(alpha) - radius * cos(alpha));
  const x = (a.x + b.x) / 2 + off * dz, z = (a.z + b.z) / 2 - off * dx;
  const heading = atan2(dx, dz);
  return { x, z, s, radius, alpha, dx, dz, run, heading };
}

export function bendAt(bend, t, across = 0) {
  const { x, z, s, radius, alpha, heading } = bend;
  const a = heading + (1 - 2 * t) * s * alpha;
  return { x: x + (s * radius + across) * cos(a), z: z - (s * radius + across) * sin(a), a };
}

export function exitDirection(P, b, i) {
  const start = i === b.a;
  if (b.bend) {
    const { heading, alpha, s } = b.bend;
    const a = start ? heading + s * alpha : heading - s * alpha + Math.PI;
    return { x: sin(a), z: cos(a) };
  }
  const p = P[i], q = P[start ? b.b : b.a], d = hypot(q.x - p.x, q.z - p.z);
  return { x: (q.x - p.x) / d, z: (q.z - p.z) / d };
}

export function bendOffset(b, x, z) {
  const { dx, dz, alpha, s, radius, run } = b;
  const u = x - b.x, v = z - b.z;
  const angle = atan2(dx * u + dz * v, s * (dz * u - dx * v));
  if (Math.abs(angle) <= alpha) {
    const r = hypot(u, v);
    if (r < 1e-8) return { dx: -s * dz * radius, dz: s * dx * radius };
    return { dx: u * (1 - radius / r), dz: v * (1 - radius / r) };
  }
  const end = angle > 0, q = bendAt(b, end ? 1 : 0);
  const tx = sin(q.a), tz = cos(q.a);
  const along = (x - q.x) * tx + (z - q.z) * tz;
  const t = end ? min(run, max(0, along)) : min(0, max(-run, along));
  return { dx: x - q.x - tx * t, dz: z - q.z - tz * t };
}
