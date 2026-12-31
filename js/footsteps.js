import { avenueWidth, floorAt, onCrossing } from './footprint.js';

// Keep the same order as the mono recordings in sfx/boots.wav. Each take
// contains the impact and the short rattle of the plates settling over it.
export const BOOTS = { marble: 0.19, grass: 0.145, stone: 0.17, wood: 0.18, water: 0.155 };
export const TAKES = 6;
export const bootNames = Object.keys(BOOTS).flatMap(kind =>
  Array.from({ length: TAKES }, (_, i) => 'boot_' + kind + i));

// The paving builder clips each flag to a convex polygon. Include the edge
// of the sole so the narrow joints between adjacent stones don't sound grassy.
function onFlag(points, x, z) {
  let a = points[points.length - 1];
  for (const b of points) {
    const dx = b[0] - a[0], dz = b[1] - a[1];
    if (dx * (z - a[1]) - dz * (x - a[0]) < -0.09 * Math.hypot(dx, dz)) return false;
    a = b;
  }
  return true;
}

// Query the planted foot, in world space. A bridge can join two islands
// with the same kind of floor and still be built out of different material.
export function footing(world, { x, z }, pools) {
  if (pools?.some(q => Math.hypot(x - q.x, z - q.z) < q.r)) return 'water';
  if (world.pools?.some(q => {
    const dx = x - q.x, dz = z - q.z;
    return ((dx * q.cos - dz * q.sin) / q.rx) ** 2 + ((dx * q.sin + dz * q.cos) / q.rz) ** 2 < 1;
  })) return 'water';
  // The ends of planned piers can be offset from both room centres.
  // Query their actual outline before the radial bridge approximation.
  const surface = world.lay.planned && (world.lay.realm === 'sea' || world.lay.visit) && world.lay.shapeOf?.(x, z)?.surface;
  if (surface) return surface;
  const { P, B } = world.lay;
  for (const b of B) {
    if (!b.planks) continue;
    const { dx, dz, start, end, width } = b.planks;
    const u = x - P[b.a].x, v = z - P[b.a].z, along = u * dx + v * dz;
    if (along >= start && along <= end && Math.abs(u * dz - v * dx) <= width) return 'wood';
  }
  const p = P[world.platformAt(x, z)];
  if (p?.surface) return p.surface;
  if (!p || p.paved) return 'marble';
  const u = x - p.x, v = z - p.z, r = Math.hypot(u, v);
  if (p.floorRadius && r < p.floorRadius) return 'marble';
  if (p.avenues) {
    const { roads, radius, width } = p.avenues;
    if (r < radius || roads.some(d => {
      const t = u * d[0] + v * d[1];
      return t > 0 && Math.abs(u * d[1] - v * d[0]) <= avenueWidth(d, t, width);
    })) return 'marble';
  }
  if (p.flags?.some(poly => onFlag(poly, u, v))) return 'stone';
  return 'grass';
}

// is there anything to drip on? A little in from the rim, so that no puddle hangs over it
export function grounded({ lay }, x, z, pad = 0.2) {
  if (lay.shapeOf) return !!lay.shapeOf(x, z);
  return floorAt(lay.P, x, z, pad) >= 0 || onCrossing(lay, x, z, pad);
}
