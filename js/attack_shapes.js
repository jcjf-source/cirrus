// Shared by the floor warnings and the damage checks. A melee mark must
// travel with a creature that gets shoved during its wind-up.
export const follow = e => m => {
  m.position.x = e.x;
  m.position.z = e.z;
};

export const wispRadius = e => e.weak ? 1.75 : 2.1;
export const votaryReach = (thrust, scale) => (thrust ? 4.9 : 3.7 * scale) + 0.3;
export const votaryHalf = thrust => thrust ? 0.38 : 0.7;
export const dashRadius = e => e.r + (e.kind === 'hart' ? 0.8 : 0.9);
export const HOUND = { near: -0.3, far: 3.7, half: 0.85 };
export const PILGRIM = { r: 2.4, half: 0.75 };
export const DIVE = 1.4;

export function laneMark(e, near, far, half) {
  const yaw = e.face;
  const dx = Math.sin(yaw) * near, dz = Math.cos(yaw) * near;
  return {
    len: far - near, w: 2 * half, yaw,
    track(m) {
      m.position.x = e.x + dx;
      m.position.z = e.z + dz;
    },
  };
}

// The closing frame can carry a runner one final step past its travel
// limit. Cover that whole step, including the radius of the moving body.
export function dashMark(e, length, speed) {
  const r = dashRadius(e);
  return laneMark(e, -r, length + r + speed * 0.034, r);
}

export function houndHit(e, x, z) {
  const s = Math.sin(e.face), c = Math.cos(e.face);
  const dx = x - e.x, dz = z - e.z, along = dx * s + dz * c;
  return Math.abs(dx * c - dz * s) < HOUND.half && along > HOUND.near && along < HOUND.far;
}
