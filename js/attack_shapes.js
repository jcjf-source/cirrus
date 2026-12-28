import { inLane } from './shelf.js';

// Shared by the floor warnings and the damage checks. A melee mark must
// travel with a creature that gets shoved during its wind-up.
export const follow = e => m => {
  m.position.x = e.x;
  m.position.z = e.z;
};

// A tiny positive remainder can round away when subtracted. Keep the
// last frame visible until the actual countdown reaches zero.
export const warningTime = (duration, left) =>
  left > 0 ? Math.max(0, duration - Math.max(left, 1e-9)) : duration;

// Hit pauses can slow one creature without slowing the world. Keep its
// warning on the attack clock, including marks drawn partway through a
// wind-up and props (such as the Maw's teeth) that retract after impact.
export function syncWindup(e, item) {
  if (!item || item.elapsed) return;
  const start = Math.min(e.w0, item.dur);
  item.elapsed = () => {
    if (e.dead) return item.dur;
    if (e.st === 'wind') return warningTime(start, e.w);
  };
}

// A mark raised by a delayed move appears immediately, but its impact
// timer (Game.after) first runs on the next step. Use the same queue and
// countdown as the hit so they agree even on the last fractional frame.
export function syncWarning(tasks, item, strike) {
  // A staggered volley can hand over a partially filled mark.
  let left = item.dur - (item.t || 0);
  item.elapsed = () => warningTime(item.dur, left);
  tasks.push(dt => {
    if (item.dead) return false;
    left -= dt;
    if (left > 0) return true;
    strike?.();
    return false;
  });
}

export const wispRadius = e => e.weak ? 1.75 : 2.1;
export const votaryReach = (thrust, scale) => (thrust ? 4.9 : 3.7 * scale) + 0.3;
export const votaryHalf = thrust => thrust ? 0.38 : 0.7;
export const dashRadius = e => e.r + (e.kind === 'hart' ? 0.8 : e.kind === 'stall' ? 0.7 : 0.9);
export const HOUND = { near: -0.3, far: 3.7, half: 0.85 };
export const PILGRIM = { r: 2.4, half: 0.75 };
export const DIVE = 1.4;

export function laneMark(e, near, far, half, yaw = e.face) {
  const dx = Math.sin(yaw) * near, dz = Math.cos(yaw) * near;
  const lane = {
    x: e.x + dx, z: e.z + dz, len: far - near, w: 2 * half, yaw,
    track(m) {
      lane.x = m.position.x = e.x + dx;
      lane.z = m.position.z = e.z + dz;
    },
  };
  return lane;
}

// The closing frame can carry a runner one final step past its travel
// limit. Cover that whole step, including the radius of the moving body.
export function dashMark(e, length, speed) {
  const r = dashRadius(e);
  return laneMark(e, -r, length + r + speed * 0.034, r);
}

// A crowd can push a running attacker sideways after its mark vanishes.
// Contact only hurts inside the last lane that the player actually saw.
export function dashHit(e, x, z) {
  return Math.hypot(x - e.x, z - e.z) < dashRadius(e) && inLane(e.rushLane, x, z);
}

// Florimond can still be turning to face the lane when it appears.
// The first stride can catch someone standing behind his hind feet.
const STAG = { tail: -2, nose: 3.1, r: 1.95 };
export function stagLane(e, yaw, length) {
  return laneMark(e, STAG.tail - STAG.r, length + STAG.nose + STAG.r, 2.1, yaw);
}

export function stagHit(e, x, z) {
  const s = Math.sin(e.face), c = Math.cos(e.face);
  const dx = x - e.x, dz = z - e.z;
  const along = Math.max(STAG.tail, Math.min(STAG.nose, dx * s + dz * c));
  return Math.hypot(dx - s * along, dz - c * along) < STAG.r;
}

export function houndHit(e, x, z) {
  const s = Math.sin(e.face), c = Math.cos(e.face);
  const dx = x - e.x, dz = z - e.z, along = dx * s + dz * c;
  return Math.abs(dx * c - dz * s) < HOUND.half && along > HOUND.near && along < HOUND.far;
}
