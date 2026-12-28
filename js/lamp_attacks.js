import { inLane } from './shelf.js';
import { segmentGap } from './orchard.js';

// Lock the chain to the aim on the floor, even if Ignace is still turning.
export function chainCast({ x, z }, yaw, len) {
  const out = { x, z, yaw, len, w: 1.7 };
  const tip = { x: x + Math.sin(yaw) * len, z: z + Math.cos(yaw) * len, r: 2.6 };
  const back = { ...out, len: len + 1, w: 2.9 };
  return {
    out, tip, back,
    strikes: (x, z) => inLane(out, x, z) || Math.hypot(x - tip.x, z - tip.z) < tip.r,
    pulls: (x, z) => inLane(back, x, z),
  };
}

// The moving body reaches behind the start and beyond the end of the run.
// Sweep each stride, but never hit beyond the warning if the rim slides him sideways.
export function snuffRush(e, yaw) {
  const r = 1.8, len = 14, dx = Math.sin(yaw), dz = Math.cos(yaw);
  const origin = { x: e.x, z: e.z };
  const lane = { x: e.x - dx * r, z: e.z - dz * r, yaw, len: len + 2 * r, w: 2 * r };
  const stride = { yaw, x: 0, z: 0, len: 0 };
  const inside = (x, z) => inLane(lane, x, z) && segmentGap(stride, { x, z }) < r;
  let left = len, touched = false;
  return {
    lane,
    advance(g, dt, damage) {
      stride.x = e.x;
      stride.z = e.z;
      stride.len = Math.min(left, 46 * dt);
      left -= stride.len;
      e.x += dx * stride.len;
      e.z += dz * stride.len;
      if (!touched && g.hero.lift < 1.2) {
        // A roll through the charge spends its one contact even if the
        // invulnerability ends before Ignace is clear of the player.
        const p = g.p;
        touched = inside(p.x, p.z);
        if ((touched || p.act?.id === 'dodge') && g.blow(origin, inside, damage, 'boss', 'darkRush')) {
          p.vx += dz * 11;
          p.vz -= dx * 11;
        }
      }
      return left > 0;
    },
  };
}
