// The floor of a painted stage: rooms, the bridges and stairs between them, how high each lies, and the camera it was painted from.
// Every room is a polygon with straight sides. The painted room has the middle of its ring at (0, 0); north (-z) is up the hall.
import { footprint, lip, onFloor } from './footprint.js';

const { PI, SQRT2, tan, atan, min, max, abs, hypot, sin, cos, round } = Math;

// One bay of wall takes 6.7 metres. A round room has as many sides as it has bays.
export const BAY = 6.7;
export const span = (n, side = BAY) => side / 2 / tan(PI / n);
export const ROUND = span(16);
export const STACK = 5, ROTUNDA = span(22, STACK);
// One flight of hallSteps: six metres between its balustrades, 1.6 up over 3.2 forward. Wider flights are the same model made larger.
export const FLIGHT = { wide: 6, rise: 1.6, run: 3.2 };

/* ---------- the camera of a painting ---------- */
// The paintings are drawn with a level camera and a lens that is shifted up or down, so that every pillar stands straight.
// All of it is in pixels of a picture 2576 x 1449. yh: the row of the horizon. f: focal length. h: how high the eye is, in metres.
// at: the pixel on which the middle of the ring lies. yaw: degrees it looks to the right of north.
export const W = 2576, HH = 1449;
export function painted({ yh, f, h, at: [cx, cy], yaw = 0, origin: [ox, oy, oz] = [0, 0, 0] }) {
  const a = (yaw * PI) / 180, s = sin(a), k = cos(a), Z0 = (f * h) / (cy - yh), X0 = ((cx - W / 2) * Z0) / f;
  const eye = { x: ox - X0 * k - Z0 * s, y: h + oy, z: oz - X0 * s + Z0 * k };
  const depth = (x, z) => Z0 + (x - ox) * s - (z - oz) * k;
  return {
    yh, f, h, yaw: a, eye, fov: (atan(HH / 2 / f) * 360) / PI, shift: 1 - (2 * yh) / HH,
    depth,
    // the pixel a point is seen at, and how far off it is
    see(x, y, z) { const Z = depth(x, z); return [W / 2 + (f * (X0 + (x - ox) * k + (z - oz) * s)) / Z, yh + (f * (eye.y - y)) / Z, Z]; },
    // where a pixel lies on a floor of height y
    floor(u, v, y = 0) { return this.away(u, (f * (eye.y - y)) / (v - yh)); },
    // where a pixel lies at a distance Z in front of the eye
    away(u, Z) { const X = ((u - W / 2) * Z) / f - X0, D = Z - Z0; return [ox + X * k + D * s, oz + X * s - D * k]; },
    // where the line of sight through a column of pixels crosses the plane z = c, or x = c
    onZ(u, c) { const [x0, z0] = this.away(u, 0), [x1, z1] = this.away(u, 100), t = (c - z0) / (z1 - z0); return [x0 + (x1 - x0) * t, c]; },
    onX(u, c) { const [x0, z0] = this.away(u, 0), [x1, z1] = this.away(u, 100), t = (c - x0) / (x1 - x0); return [c, z0 + (z1 - z0) * t]; },
    // how high above the floor row v is, over the point (x, z)
    height(x, z, v) { return eye.y - ((v - yh) * depth(x, z)) / f; },
    // metres that one pixel covers there
    metre(x, z) { return depth(x, z) / f; },
  };
}

/* ---------- the plan ---------- */
export function planner() {
  const P = [], B = [];
  const room = (stop, x, z, r, walls, more) => {
    const p = { stop, x, z, y: 0, axis: 0, a: 0, r, kind: !P.length ? 'dock' : more?.boss ? 'sanctum' : 'ruins', paved: true, ...more };
    footprint(p, walls, []);
    P.push(p);
    return P.length - 1;
  };
  const o = {
    P, B,
    // cut: metres taken off each corner. turn: degrees it is turned
    rect(stop, x, z, w, d, cut = 0, more) {
      const t = ((more?.turn ?? 0) * PI) / 180, walls = [d, w, d, w].map((n, j) => ({ a: (j * PI) / 2 + t, distance: n / 2 }));
      if (cut) for (let j = 0; j < 4; j++) walls.push({ a: PI / 4 + (j * PI) / 2 + t, distance: ((w + d) / 2 - cut) / SQRT2 });
      return room(stop, x, z, min(w, d) / 2 - (more?.boss ? 1.9 : lip), walls, more);
    },
    // n sides, d from the middle to each of them
    round(stop, x, z, n, d, more) {
      const t = ((more?.turn ?? 0) * PI) / 180;
      return room(stop, x, z, d - (more?.boss ? 1.9 : lip), Array.from({ length: n }, (_, j) => ({ a: (j * 2 * PI) / n + t, distance: d })), more);
    },
    // any convex shape: [degrees the side faces, metres from the middle], ... 0 faces south (+z), 90 east (+x)
    poly(stop, x, z, sides, more) {
      return room(stop, x, z, min(...sides.map((s) => s[1])) - (more?.boss ? 1.9 : lip), sides.map(([a, distance]) => ({ a: (a * PI) / 180, distance })), more);
    },
    // A straight way, 2w wide, from the middle of room a to the middle of room b. from, to: other points inside them, for a way
    // that does not run through the middles. Where the rooms lie at different heights it holds the stairs between them.
    path(a, b, w, more) { B.push({ a, b, w, flat: true, ...more }); },
    // The same, and room b takes its height from the flights: n of them up, or down where n is less than nought.
    stairs(a, b, w, n = 1, more) { P[b].y = P[a].y + (n * FLIGHT.rise * w * 2) / FLIGHT.wide; o.path(a, b, w, { n, ...more }); },
  };
  return o;
}

// where a line from inside a room leaves it, in metres from the point it starts at
function leaves(p, [x, z], dx, dz) {
  let t = Infinity;
  for (const s of p.hull) { const c = s.nx * dx + s.nz * dz; if (c > 1e-6) t = min(t, (s.d - s.nx * (x - p.x) - s.nz * (z - p.z)) / c); }
  return t;
}
// What each bridge is made of: [from, to, height at its start, height at its end], in metres along it. lead: flat metres before the stairs
export function ways({ P, B }) {
  for (const b of B) {
    const a = P[b.a], c = P[b.b], A = b.from ? [b.from.x, b.from.z] : [a.x, a.z], C = b.to ? [b.to.x, b.to.z] : [c.x, c.z];
    const L = hypot(C[0] - A[0], C[1] - A[1]), d = [(C[0] - A[0]) / L, (C[1] - A[1]) / L];
    const s0 = leaves(a, A, ...d), s1 = L - leaves(c, C, -d[0], -d[1]), run = b.run ?? (abs(c.y - a.y) * FLIGHT.run) / FLIGHT.rise;
    Object.assign(b, { A, C, L, d, s0, s1, parts: [] });
    if (run < 0.01) { b.parts.push([s0, s1, a.y, a.y]); continue; }
    if (run > s1 - s0 + 0.05) console.warn(`Stairs from ${a.stop} to ${c.stop} need ${run.toFixed(1)} m and have ${(s1 - s0).toFixed(1)}`);
    const lead = max(0, min(b.lead ?? (c.y > a.y ? 0 : s1 - s0 - run), s1 - s0 - run)), t0 = s0 + lead, t1 = t0 + run;
    if (lead > 0.02) b.parts.push([s0, t0, a.y, a.y]);
    b.parts.push([t0, t1, a.y, c.y]);
    if (s1 - t1 > 0.02) b.parts.push([t1, s1, c.y, c.y]);
  }
}
// how high the floor is at a place
export const grounds = ({ P, B }) => (x, z) => {
  for (const p of P) if (onFloor(p, x, z, -lip)) return p.y;
  let best = 1e9, y = 0;
  for (const b of B) {
    const along = (x - b.A[0]) * b.d[0] + (z - b.A[1]) * b.d[1];
    const across = abs((x - b.A[0]) * b.d[1] - (z - b.A[1]) * b.d[0]);
    const out = max(across - (b.width ? b.width(along) : b.w), b.s0 - along, along - b.s1);
    if (out > best) continue;
    best = out;
    const t = b.unbow ? b.unbow(across, along) : along;
    y = P[t < b.s0 ? b.a : b.b].y;
    for (const [from, to, y0, y1] of b.parts) if (t >= from && t < to) y = y0 + ((y1 - y0) * (t - from)) / (to - from);
  }
  if (best > 0.5) for (const p of P) { const out = max(...p.hull.map((s) => s.nx * (x - p.x) + s.nz * (z - p.z) - s.d)); if (out < best) { best = out; y = p.y; } }
  return y;
};
