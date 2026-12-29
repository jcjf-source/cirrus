// A changing hinge must be indexed by its whole sweep. The narrow test
// follows the timber, including at 90 degrees and on a reverse approach.
import { obstacle } from './bounds.js';
import { GATE } from './route.js';
const { sin, cos, PI, min, max } = Math;
export const LEAF = 7,
  THICK = 0.4;
export function doorAngle(z) {
  const t = min(1, max(0, (z - (GATE - 19)) / 13));
  return PI * 0.5 * t * t * (3 - 2 * t);
}
export function hinge(x, z, length, depth, dir, yaw) {
  let body;
  const bounds = {
    x,
    z,
    r: Math.hypot(length, depth * 0.5),
    constrain(player, pad) {
      body.constrain(player, pad);
    },
    distance(u, v) {
      return body.distance(u, v);
    },
    turn(a) {
      body = obstacle(x + cos(a) * length * 0.5 * dir, z - sin(a) * length * 0.5 * dir, length, depth, a);
    },
  };
  bounds.turn(yaw);
  return bounds;
}
