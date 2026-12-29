// Long thin cases, benches and rails have flat faces. The bounding circle
// indexes them on the same grid as rocks. The last test uses their real
// footprint, so a player sliding along a rank never catches between knees.
const { abs, hypot, cos, sin, max, min } = Math;
const clamp = (x, r) => max(-r, min(x, r));
export function obstacle(x, z, width, depth, yaw = 0) {
  const a = width * 0.5,
    b = depth * 0.5,
    c = cos(yaw),
    s = sin(yaw);
  function local(u, v) {
    return [c * (u - x) - s * (v - z), s * (u - x) + c * (v - z)];
  }
  return {
    x,
    z,
    r: hypot(a, b),
    width,
    depth,
    yaw,
    distance(u, v) {
      const [i, j] = local(u, v);
      const p = abs(i) - a,
        q = abs(j) - b;
      return min(max(p, q), 0) + hypot(max(0, p), max(0, q));
    },
    constrain(o, pad) {
      const [i, j] = local(o.x, o.z);
      const m = i - clamp(i, a),
        n = j - clamp(j, b),
        d = hypot(m, n);
      if (d >= pad) return;
      let dx = 0,
        dz = 0;
      if (d > 0) {
        dx = m * (pad / d - 1);
        dz = n * (pad / d - 1);
      } else if (a - abs(i) < b - abs(j)) dx = (i < 0 ? -1 : 1) * (a + pad) - i;
      else dz = (j < 0 ? -1 : 1) * (b + pad) - j;
      o.x += c * dx + s * dz;
      o.z += c * dz - s * dx;
    },
  };
}

// Openings in a wall are measured at the actual ends of the crossing,
// including side passages whose entrances are offset from a room centre.
export function runs(p, wall, bridges) {
  const { nx, nz, lo, hi } = wall;
  const gaps = [];
  for (const b of bridges) {
    const dir = b.a === p.index ? 1 : b.b === p.index ? -1 : 0;
    if (dir * (nx * b.d[0] + nz * b.d[1]) < 0.999) continue;
    const s = dir === 1 ? b.s0 : b.s1;
    const centre = (b.A[0] + b.d[0] * s - p.x) * nz - (b.A[1] + b.d[1] * s - p.z) * nx;
    gaps.push([centre - b.w, centre + b.w]);
  }
  const result = [];
  let u = lo;
  for (const [a, b] of gaps.sort((v, w) => v[0] - w[0])) {
    if (a > u + 0.02) result.push([u, a]);
    u = max(u, b);
  }
  if (u < hi - 0.02) result.push([u, hi]);
  return result;
}
