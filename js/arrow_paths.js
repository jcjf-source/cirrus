// Coordinates on the combat floor. The same endpoints drive the moving
// points, the return guides and the hits. No simulation depends on the camera.
export const BOW_RANGE = 14;
export const point = ({ x, z }) => ({ x, z });
export const along = (p, yaw, d) => ({ x: p.x + Math.sin(yaw) * d, z: p.z + Math.cos(yaw) * d });
export const between = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
export const bearing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
export const gap = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
export const capacity = st => st.quiver ? 5 : 3;

// Squared distance to the swept segment, including the ends. A low frame
// rate must never let a narrow projectile jump over a creature.
export function crosses(a, b, p, width) {
  const x = b.x - a.x, z = b.z - a.z, m = x * x + z * z;
  const t = m ? Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.z - a.z) * z) / m)) : 0;
  const dx = p.x - (a.x + x * t), dz = p.z - (a.z + z * t);
  return dx * dx + dz * dz <= width * width;
}

// Stop at the lip without bending the shot towards the closest platform.
// Walk to a supported far side when there is a target across a short gap.
export function landing(w, from, yaw, length) {
  const clamp = p => w.clampPos(point(p), .09, false);
  const end = along(from, yaw, length);
  if (gap(end, clamp(end)) < .02) return end;
  let lo = 0, hi = length;
  for (let d = length - .75; d > 0; d -= .75) {
    const q = along(from, yaw, d);
    if (gap(q, clamp(q)) < .02) { lo = d; break; }
    hi = d;
  }
  for (let i = 0; i < 6; i++) {
    const d = (lo + hi) * .5, q = along(from, yaw, d);
    if (gap(q, clamp(q)) < .02) lo = d;
    else hi = d;
  }
  return along(from, yaw, lo);
}

export function quarry(g, candidates) {
  const p = g.p, i = g.in, pointer = !i.touch && i.ground;
  const moving = Math.hypot(i.mx, i.my) > .25;
  const start = pointer ? bearing(p, pointer) : moving ? Math.atan2(i.mx, i.my) : g.hero.face;
  let best = Infinity, target = null;
  for (const e of candidates) {
    if (e.dead || e.born > 0 || e.enter || e.immune || e.fx?.dead || e.gone) continue;
    const d = gap(e, p), r = e.r || .5;
    if (d - r > BOW_RANGE - .5) continue;
    const a = Math.acos(Math.max(-1, Math.min(1, Math.cos(bearing(p, e) - start))));
    let score;
    if (pointer) {
      // Only correct a click on or very close to a body. Empty floor
      // remains a valid aim point for setting up a future Recall.
      const miss = gap(e, pointer);
      if (miss > r + .58 || (a > .68 && d > r + .5)) continue;
      score = miss / (r + .2);
    } else {
      // Moving away from a mob must still let a touch player shoot back.
      // Direction wins ties, with a small preference for a previous lock.
      score = d + a * (moving ? 2.6 : .65) - (e === p.tgt ? 1.2 : 0) -
        (e.broke > 0 ? 2.8 : e === g.boss ? 1.2 : 0) + (e.st === 'march' ? 3 : 0);
    }
    if (score < best) { best = score; target = e; }
  }
  // A boss can be visible but protected during its entrance. In that
  // window a touch player can plant shots behind it. Do not grant a lock
  // or let this override a pointer or any vulnerable target.
  const boss = g.boss;
  const facing = target || (!pointer && !g.bossDead && boss && !boss.dead &&
    gap(p, boss) <= BOW_RANGE + (boss.r || 0) ? boss : null);
  const yaw = facing ? bearing(p, facing) : start;
  const d = Math.min(BOW_RANGE, facing ? gap(p, facing) : pointer ? gap(p, pointer) : 8);
  return { target, yaw, aim: along(p, yaw, d), range: Math.min(BOW_RANGE, Math.max(5, d + 2.65 + (facing?.r || 0))) };
}

export function arcPins(world, centre, yaw, count, radius, angle) {
  return Array.from({ length: count }, (_, i) => {
    const share = angle >= Math.PI * 2 ? i / count : i / (count - 1);
    const at = along(centre, yaw + (share - .5) * angle, radius);
    return world.clampPos(at, .1, false);
  });
}

// Keep contacts per arrow, independent of the number of physics steps.
// A fresh set for the way home permits a second hit on the same target.
export function flight(from, to, options) {
  const length = gap(from, to), duration = options.time || Math.max(.055, length / (options.speed || 39));
  return { ...options, from: point(from), to: point(to), pos: point(from),
    age: -(options.delay || 0), duration, t: 0, hit: new Set() };
}
export function advance(bolt, dt) {
  bolt.age += dt;
  if (bolt.age < 0) return false;
  bolt.t = Math.min(1, bolt.age / bolt.duration);
  bolt.pos = between(bolt.from, bolt.to, bolt.t);
  return true;
}
export function freshContact(bolt, old, e, width) {
  if (e.dead || e.born > .2 || e.immune || bolt.hit.has(e) || !crosses(old, bolt.pos, e, width + e.r)) return false;
  bolt.hit.add(e);
  return true;
}
