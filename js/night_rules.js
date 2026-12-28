// Three projectors and three consoles share the same court coordinates.
// All timing belongs to the encounter clock, including off-screen turns.
const { sin, cos, hypot, atan2, max, min, PI } = Math;
export const KEY_NAMES = ['Left', 'Middle', 'Right'];

// Each rehearsal visits every stop and returns to the first or second.
// No adjacent repeats. Pressing a key always requires a new entry.
export function keyOrder(seed) {
  const n = Math.abs(seed | 0);
  const first = n % 3, second = (first + 1 + Math.floor(n / 3) % 2) % 3;
  return [first, second, 3 - first - second, Math.floor(n / 6) % 2 ? first : second];
}

// The lens sweeps along the line of the screen. Count a hit only where
// the actual beam lands between the gilded uprights, even from the side.
export function focus(q, screen, offset) {
  const x = screen.x + offset;
  const dx = x - q.x, dz = screen.z - q.z;
  return { x, z: screen.z, yaw: atan2(dx, dz), length: hypot(dx, dz), aligned: Math.abs(offset) <= screen.width / 2 };
}

// Alternate the swing direction. The weight crosses the whole bright
// strip at the end of the warning. The warning and the impact share this box.
export function bellLine(p, turn) {
  const yaw = PI / 2 * (turn % 4), len = 7.2;
  return { x: p.x - sin(yaw) * len / 2, z: p.z - cos(yaw) * len / 2, yaw, len, w: 3 };
}
export const swingAngle = u => -0.48 + 0.96 * min(1, max(0, (u - 0.9) * 10)) ** 2;
