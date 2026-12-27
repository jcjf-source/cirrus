import { inLane } from './shelf.js';

// Fixed warnings keep the same start, direction and endpoints at impact.
// A beam may originate at a moving head, or mark a refuge instead of a hit.
export function markedLane(mark, x, z, options) {
  const { len, w, yaw } = options;
  const lane = { x, z, len, w, yaw };
  mark('line', x, z, options);
  return (X, Z) => inLane(lane, X, Z);
}
