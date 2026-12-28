import { tableWidth, windfallRadius } from './arena_plans.js';
import { inLane } from './shelf.js';

// Mechanics shared by the floor effects, the bosses and the playtests.
const { sin, cos, hypot, atan2, PI, sqrt, abs } = Math;
const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v));
const fruit = ['thorn', 'honey', 'frost'];

// Give the player a head start on the first fruit. Rotate the whole trail
// clear of the Gleaner, then send both contestants around the same arc.
export function windfalls(B, start, target, phase, round) {
  const count = phase === 2 ? 3 : 2, r = windfallRadius(B.r);
  const yaw = atan2(target.x - B.x, target.z - B.z), sign = round % 2 ? -1 : 1;
  let route;
  for (let j = 0; j < 12; j++) {
    const turn = Math.ceil(j / 2) * (j % 2 ? 1 : -1) * PI / 6;
    route = Array.from({ length: count }, (_, i) => {
      const a = yaw + turn + i * 1.25 * sign;
      return { x: B.x + sin(a) * r, z: B.z + cos(a) * r, skin: fruit[(i + round) % 3] };
    });
    if (route.every(p => hypot(start.x - p.x, start.z - p.z) >= 5)) break;
  }
  return route;
}

// A table can run either across or up the room. Use the widest chord hit by
// the strip so neither a corner nor the lip of the arena escapes the warning.
export function servingRow(B, p, vertical = false) {
  const axis = vertical ? 'z' : 'x', normal = vertical ? 'x' : 'z';
  const w = tableWidth, pocket = 2.25;
  const y = clamp(p[normal] - B[normal], B.r - w / 2);
  const reach = sqrt(B.r ** 2 - Math.max(0, abs(y) - w / 2) ** 2);
  const limit = Math.min(reach - pocket - 1.25, sqrt((B.r - 1.6) ** 2 - y ** 2));
  // Give the player time to run to a lid, but make them step into the
  // gap. A lid aimed at their feet let a stationary swing win the course.
  const start = p[axis] - B[axis];
  const cover = clamp(start + (start < 0 ? 3.2 : -3.2), limit);
  const at = (x) => ({ [axis]: B[axis] + x, [normal]: B[normal] + y });
  const edges = [-reach, cover - pocket, cover + pocket, reach];
  const parts = edges.slice(1).map((end, i) => ({
    ...at(edges[i]), len: end - edges[i], w, yaw: vertical ? 0 : PI / 2,
  }));
  return { parts, bell: { ...at(cover), r: 0.82 }, vertical, open: false };
}

export function swallowed(row, x, z, open = row.open) {
  return row.parts.some((part, i) => !(open && i === 1) && inLane(part, x, z));
}
