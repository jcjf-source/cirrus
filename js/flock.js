// The Runner borrows nearby Wisps. The Nine Doves supply their own eight guards.
import { guarding, releaseFlock } from './shelf.js';

export function gather(g, leader, birds) {
  if (leader.flock) releaseFlock(leader);
  leader.flock = birds;
  birds.forEach((f, i) => {
    if (f.st === 'wind') g.cancel(f);
    f.leader = leader;
    f.orbit = 2 * Math.PI * i / birds.length - g.time;
  });
}

export function wheel(g, f, dt, go) {
  const leader = f.leader;
  if (leader.dead || leader.st === 'idle') {
    f.leader = null;
    return false;
  }
  if (f.flight) {
    const target = f.flight.aim;
    if (target) {
      const dx = target.x - f.x, dz = target.z - f.z;
      go(Math.atan2(dx, dz), Math.min(f.d.spd * 2, Math.hypot(dx, dz) * 7));
    }
    return true;
  }
  // Move normally so knockback, pulling and obstacles can break the guard.
  const a = f.orbit + g.time, r = leader.kind === 'boss' ? 4.2 : 1.85,
    dx = leader.x + r * Math.sin(a) - f.x, dz = leader.z + r * Math.cos(a) - f.z;
  go(Math.atan2(dx, dz), Math.min(f.d.spd * 1.5, Math.hypot(dx, dz) * 6));
  if (guarding(f, leader) && Math.random() < 7 * dt) {
    const k = Math.random();
    g.fx.mote(f.x + k * (leader.x - f.x), 1.4, f.z + k * (leader.z - f.z),
      { c: 0xffd369, s: 0.18, l: 0.32, vy: 0.5 });
  }
  return true;
}
