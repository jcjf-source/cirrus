import { seedRadius } from './arena_plans.js';

// Shared geometry for the floor and combat. z is forward at yaw zero.
export function inFan(origin, yaw, radius, half, x, z) {
  const dx = x - origin.x, dz = z - origin.z, d = Math.hypot(dx, dz);
  return d <= radius && dx * Math.sin(yaw) + dz * Math.cos(yaw) >= d * Math.cos(half) - 1e-8;
}

// The knot is at sword height inside the arch. Only a blow which can
// actually reach it can sever the span. A shockwave hits in all directions.
export function hitsKnot(knot, x, z, r, face) {
  const radius = r + knot.r;
  if (face === undefined) return Math.hypot(knot.x - x, knot.z - z) <= radius;
  return inFan({ x, z }, face, radius, 1.45, knot.x, knot.z);
}

// Clamping a distant endpoint to the rim pulls an off-centre charge away from
// its warning. Intersect the actual aim ray with the ring instead.
export function toRim(B, start, yaw, margin) {
  const dx = start.x - B.x, dz = start.z - B.z, r = B.r - margin;
  const along = dx * Math.sin(yaw) + dz * Math.cos(yaw);
  const len = Math.max(0.1, Math.sqrt(Math.max(0, along ** 2 + r ** 2 - dx ** 2 - dz ** 2)) - along);
  return { x: start.x + Math.sin(yaw) * len, z: start.z + Math.cos(yaw) * len };
}

// Project the canopy down the same sunlight vector as the shadow camera.
// Return the world-space point on the floor, never a screen coordinate.
export function groundShadow({ x, y, z }, [dx, dy, dz]) {
  const length = y / dy;
  return { x: x - length * dx, z: z - length * dz };
}

// The Guest keeps plain values, never live pointers to a target, equipment or
// the player's action. A cancelled wind-up leaves no echo. One held Whirlwind
// remains one move, no matter how many times it hits.
const clips = { dodge: 'roll', leap: 'leap', fissure: 'slam', whirl: 'spin', chain: 'throw', roar: 'roar', night: 'night', execute: 'swing2' };
export function remember(e, a, p, face, area) {
  if (!a || a.cancelled || (a.at && !a.fired)) return;
  const clip = a.bell ? a.clip : a.id === 'attack' ? 'swing' + a.n : clips[a.id];
  if (!clip) return;
  if (e.action !== a) {
    e.action = a;
    const move = {
      id: a.id, clip, face: a.a ?? face, n: a.n, power: a.pw ?? 0, area,
      x: a.x0 ?? p.x, z: a.z0 ?? p.z,
      to: a.impact ? { ...a.impact } : { x: a.x1 ?? p.x, z: a.z1 ?? p.z },
    };
    if (a.bell) {
      move.bell = true;
      move.radius = a.radius || 0;
    }
    if (a.bow) {
      move.bow = true;
      move.paths = a.paths || [];
      if (a.id === 'leap') {
        move.x = a.origin.x;
        move.z = a.origin.z;
        move.to = { ...a.exit };
      }
    }
    e.actions.push(move);
    if (e.actions.length > 3) e.actions.shift();
  } else if (a.id === 'dodge' || (a.id === 'whirl' && !a.bow && !a.bell) || (a.id === 'leap' && a.bow)) {
    e.actions.at(-1).to = { x: p.x, z: p.z };
  }
}

export function echoShape(a) {
  const ar = 1 + a.area;
  const circle = (at, r) => ({ kind: 'circle', at, r });
  const cone = (r, half) => ({ kind: 'cone', at: a, yaw: a.face, r, half });
  if (a.bell) return a.radius ? circle(a.to, a.radius) : null;
  if (a.bow) {
    if (a.id === 'night') return circle(a.to, 4.5 * Math.sqrt(ar));
    const lanes = [];
    for (const { from, to, width } of a.paths) {
      const dx = to.x - from.x, dz = to.z - from.z, len = Math.hypot(dx,dz);
      // Stacked pins are one readable lane. All lines share one impact.
      if (len < .06 || lanes.some(l => Math.hypot(l.x - from.x, l.z - from.z) < .32 &&
        Math.hypot(l.end.x - to.x, l.end.z - to.z) < .32)) continue;
      lanes.push({ ...from, end: to, yaw: Math.atan2(dx,dz), len, w: 2 * width * Math.sqrt(ar) + .5 });
    }
    return lanes.length ? { kind: 'arrows', at: a, lanes } : null;
  }
  switch (a.id) {
    case 'attack':
      if (a.n < 2) return cone(3.5 * Math.sqrt(ar) - 0.3, 1.45);
      return circle({ x: a.x + 2.1 * Math.sin(a.face), z: a.z + 2.1 * Math.cos(a.face) },
        (2.35 + a.power * 1.05) * Math.sqrt(ar));
    case 'execute': return circle(a, 3);
    case 'whirl': return circle(a.to, 3.15 * ar);
    case 'leap': return circle(a.to, 3.5 * ar);
    case 'night': return circle(a.to, 5.4 * ar);
    case 'roar': return circle(a, 8);
    case 'chain': return cone(9.5 * (1 + a.area * 0.5), 0.62);
    case 'fissure': return { kind: 'line', at: a, yaw: a.face, len: 13, w: 2.6 * ar };
    case 'dodge': return null; // a reflection of a roll is safe
  }
}

// Choose the nearer tangent when the empty fountain blocks a walk up to
// striking distance. At the rim this becomes a sidestep along the circle.
export function aroundBasin(from, target, basin, radius) {
  const x = from.x - basin.x, z = from.z - basin.z;
  const dx = target.x - from.x, dz = target.z - from.z;
  const yaw = Math.atan2(dx, dz), distance = Math.hypot(dx, dz);
  if (distance <= 3.2) return yaw;
  const along = Math.min(distance - 3.2, -(x * dx + z * dz) / distance);
  if (along <= 0 || Math.hypot(x + dx * along / distance, z + dz * along / distance) >= radius) return yaw;
  const side = z * dx - x * dz < 0 ? -1 : 1;
  return Math.atan2(x, z) + side * (Math.PI - Math.asin(Math.min(1, radius / Math.hypot(x, z))));
}

// His sword and knees clear the lip before his weight comes down. Until the
// landing the basin is still solid, but the airborne body cannot shove anyone.
export function vaultPath(u, sunk) {
  const ease = (v) => v * v * (3 - 2 * v);
  const run = Math.min(1, Math.max(0, (u - 0.24) / 0.36));
  let y;
  if (u < 0.16) y = sunk - 0.38 * ease(u / 0.16);
  else if (u < 0.41) y = sunk - 0.38 + (2.1 - sunk + 0.38) * ease((u - 0.16) / 0.25);
  else y = 2.1 * (1 - Math.min(1, (u - 0.41) / 0.19) ** 2);
  return { travel: ease(run), y };
}

// Pippin aims the first bounce towards the player's side of the ring. If
// that would hide a landing inside his husk, turn the whole route away.
// Rotating the route as a unit keeps all the strides the same length.
export function seedRoute(B, husk, player, two, side) {
  const r = seedRadius(B.r), stride = side * 0.96;
  const yaw = Math.atan2(player.x - B.x, player.z - B.z);
  let path;
  for (let j = 0; j < 14; j++) {
    path = Array.from({ length: two ? 4 : 3 }, (_, i) => {
      const a = yaw + i * stride + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 0.46;
      return { x: B.x + Math.sin(a) * r, z: B.z + Math.cos(a) * r };
    });
    if (path.every((p) => Math.hypot(p.x - husk.x, p.z - husk.z) >= 3.65)) break;
  }
  return path;
}

// Strike marker shared by the painted rigs.
export function cueProgress(elapsed, duration, hit, key = 0.6) {
  if (!duration) return 0;
  const t = Math.min(duration, Math.max(0, elapsed));
  if (!(hit > 0 && hit < duration)) return t / duration;
  return t <= hit ? key * t / hit : key + (1 - key) * (t - hit) / (duration - hit);
}
