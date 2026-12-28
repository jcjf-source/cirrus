// Outside the circle, measured from the back of the arena towards the left.
// The open ends leave the southern approach and the eastern berth free.
export const TIER = { from: -1.27, to: 1.55, r: 18.5, out: 23.4, top: 1.44 };
const { from, to, out } = TIER;
const { cos, sin, hypot, atan2, ceil, PI } = Math;

// Half width of the wings, their depth, and the width and throw of the
// central projection. The galleries still stand on the inner 22 metres.
const quays = {
  shelf:      [26, 24, 10, 3],
  pascal:     [28, 22, 6, 6],
  doves:      [25, 26, 15, 2],
  parasol:    [29, 20, 12, 5],
  guest:      [24, 25, 7, 3],
  aurelienne: [27, 26, 9, 5],
};
const naves = {
  lamps:     [22, 25, 10, 6],
  wick:      [23, 21, 12, 9],
  bailiff:   [26, 24, 7, 6],
  snuffer:   [23, 26, 13, 3],
  uncounted: [22, 22, 9, 10],
  lamp:      [24, 25, 12, 8],
};
const glades = { orchards: 5, widow: 7, pippin: 5, gleaner: 6, banquet: 4, stag: 3 };
const organs = { stair: 7, precentor: 5, clapper: 7, soloist: 6, rest: 4, choir: 9 };

export function courtEdge(id) {
  const points = [], crowns = [];
  const corner = (x, north) => points.push({ x, z: -north, o: atan2(-x, north) });
  const radial = (o, r) => corner(-r * sin(o), r * cos(o));
  const shape = quays[id] || naves[id];
  if (shape) {
    const [w, back, half, depth] = shape;
    const bevel = naves[id] ? 4.5 : 1.4;
    corner(w, w / Math.tan(-from));
    corner(w, back - bevel);
    corner(w - bevel, back);
    corner(half, back);
    corner(half, back + depth);
    corner(-half, back + depth);
    corner(-half, back);
    corner(-w + bevel, back);
    corner(-w, back - bevel);
    corner(-w, w / Math.tan(to));
  } else if (glades[id]) {
    const blooms = glades[id];
    for (let i = 0; i <= blooms * 8; i++) {
      const o = from + (to - from) * i / (blooms * 8);
      const d = out + (1 - cos(i * PI / 4)) * (2.4 + 1.1 * cos(o * 4));
      radial(o, d);
      if (i % 8 === 4) crowns.push({ o, d });
    }
  } else if (organs[id]) {
    const count = organs[id], w = (to - from) / count;
    radial(from, out);
    for (let i = 0; i < count; i++) {
      const o = from + (i + 0.5) * w, d = out + (i % 2 ? 2.7 : 5.1) + 3.4 * cos(o);
      // Broad ends and narrow gaps of open sky between the projecting keys.
      radial(o - w * 0.32, d);
      radial(o + w * 0.32, d);
      radial(o + w * 0.5, out);
      crowns.push({ o, d });
    }
  } else {
    for (let i = 0; i <= 17; i++) radial(from + (to - from) * i / 17, out);
  }

  // Split long walls into masonry bays. The floor and the cliff sample
  // these exact same segments, including the deep cuts between keys.
  const wall = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], dx = b.x - a.x, dz = b.z - a.z;
    const n = Math.max(1, Math.round(hypot(dx, dz) / 3.65));
    for (let j = 0; j < n; j++) {
      const x = a.x + dx * j / n, z = a.z + dz * j / n;
      wall.push({ x, z, o: atan2(-x, -z) });
    }
  }
  wall.push(points.at(-1));
  function radius(o) {
    const i = points.findIndex(q => q.o >= o);
    const b = i < 0 ? points.at(-1) : points[i];
    if (i <= 0) return hypot(b.x, b.z);
    const a = points[i - 1];
    return (a.x * b.z - a.z * b.x) / (cos(o) * (b.x - a.x) - sin(o) * (b.z - a.z));
  }
  const angles = [from];
  for (let i = 1; i < wall.length; i++) {
    const a = wall[i - 1].o, h = wall[i].o - a, n = ceil(h / 0.066);
    for (let j = 1; j <= n; j++) angles.push(a + h * j / n);
  }
  return { id, wall, radius, angles, crowns, shape };
}
