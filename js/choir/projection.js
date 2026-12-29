// Coordinates on a plane of light, in units of one window radius.
// Move along the same ray however high the stone is above the receiving
// floor. A single projection can cross a landing and climb its steps.
export function projection(from, to, radius) {
  const [x, y, z] = to;
  const a = from[0] - x,
    rise = from[1] - y,
    b = from[2] - z;
  const length = Math.hypot(a, b);
  const depth = radius * Math.hypot(length / rise, 1);
  return (u, h, v) => {
    const dx = u - x - ((h - y) * a) / rise;
    const dz = v - z - ((h - y) * b) / rise;
    return [(a * dz - b * dx) / (length * radius), (dx * a + dz * b) / (length * depth)];
  };
}

// Paving gives each tread and landing its own vertices. Check the whole
// face, since a pool of light may lie entirely between its four corners.
// Unlit faces use no texture sample. The casts here are far enough apart
// that a given stone can receive light from at most one painted window.
export function paneCoordinates(pos, ends, windows) {
  const coords = new Float32Array((pos.length / 3) * 4);
  let start = 0;
  for (const end of ends) {
    const h = pos[3 * start + 1];
    for (const [index, pane] of windows.entries()) {
      if (h < pane.low - 0.12 || h > pane.high) continue;
      let left = Infinity,
        top = Infinity,
        right = -Infinity,
        bottom = -Infinity;
      for (let j = start; j < end; j++) {
        const [u, v] = pane.project(pos[3 * j], h, pos[3 * j + 2]);
        left = Math.min(left, u);
        right = Math.max(right, u);
        top = Math.min(top, v);
        bottom = Math.max(bottom, v);
      }
      if (left > 1 || right < -1 || top > 1 || bottom < -1) continue;
      for (let j = start; j < end; j++) {
        const [u, v] = pane.project(pos[3 * j], h, pos[3 * j + 2]);
        coords.set([u, v, index, pane.strength], 4 * j);
      }
      break;
    }
    start = end;
  }
  return coords;
}
