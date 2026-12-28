// The outer rim of an irregular island can take small side gardens, a
// projecting chapel or a pair of beacons. Fit them to actual runs of wall.
// Their masonry stays outside the paths and the ship's two moorings.
import { onFloor, onCrossing } from './footprint.js';

const { abs, sin, cos, hypot, atan2, max, PI } = Math;
export const depth = 2.9;

export function verandas(lay, p, zone) {
  const { E, rad } = p.out;
  p.bast = [];
  p.chapel = null;
  p.bays = [];
  if (p.boss) return;
  const reservations = lay.verandas ??= [];
  function free(x, z, r) {
    x += p.x;
    z += p.z;
    if (onCrossing(lay, x, z, -r)) return false;
    if (lay.P.some(q => q !== p && onFloor(q, x, z, -r - .8))) return false;
    if (lay.P.some(q => (q.kind === 'dock' || q.boss) &&
      abs(x - q.x - q.r - 5.2) < r + 3.3 && abs(z - q.z - 1) < r + 9.8)) return false;
    return reservations.every(s => hypot(s.x - x, s.z - z) > s.r + r + .4);
  }
  const claim = (x, z, r) => reservations.push({ x: x + p.x, z: z + p.z, r });

  // Keep the span tangential to the wall. A balcony is curved, so find
  // its chord, not just the normal of the first stone in the run.
  function project(kind, half, target) {
    let best;
    for (let i = 0; i < E.length; i++) {
      const run = [], { A } = E[i];
      for (let j = 0; j < 6; j++) {
        const e = E[(i + j) % E.length];
        if (e.way) break;
        run.push(e);
        const { B } = e, dx = B.x - A.x, dz = B.z - A.z;
        const h = hypot(dx, dz) / 2;
        if (h > half * 1.14) break;
        if (h < half * .8) continue;
        const a = atan2(-dz, dx);
        if (run.some(f => cos(a - f.n) < .84) || cos(a - target) < -.12) continue;
        const off = kind === 'chapel' ? -.16 : .48;
        const x = (A.x + B.x) / 2 + off * sin(a), z = (A.z + B.z) / 2 + off * cos(a);
        const score = cos(a - target) - abs(half - h) / half - .22 * abs(x * cos(a) - z * sin(a)) / p.r;
        if (best && score <= best.score || !free(x, z, max(h, half) + .43)) continue;
        best = { x, z, h, a, score, run: run.slice() };
      }
    }
    if (!best) return;
    const { x, z, h, a, run } = best;
    for (const e of run) e.way = { kind, a, h };
    claim(x, z, max(half, h) + .26);
    return { x, z, h, a };
  }

  const size = zone?.chapel[p.kind];
  if (size) p.chapel = project('chapel', size, PI);
  if (p.kind === 'dock' || p.kind === 'ruins') {
    for (const side of [-1, 1]) {
      const tower = project('bastion', 1.95, PI + side * (p.kind === 'dock' ? .85 : 1.25));
      if (tower) p.bast.push(tower);
    }
  }
  if (zone || p.kind === 'vault') return;

  // Keep the side garden beyond the longest edge in the run, independent
  // of the radius used to distribute enemies. Leave the rail between bays.
  for (let i = 0; i < E.length && p.bays.length < 2; i++) {
    const run = [];
    for (let j = i; j < i + 3 && E[j] && !E[j].way; j++) run.push(E[j]);
    if (run.length < 2) continue;
    const a0 = run[0].a0;
    let a1 = run.at(-1).a1;
    if (a1 < a0) a1 += 2 * PI;
    const a = (a0 + a1) / 2;
    const radii = [a0, a1, a, ...run.map(e => e.mid)].map(rad);
    const extent = max(...radii);
    if (extent - Math.min(...radii) > 2 || (a1 - a0) * extent < 5) continue;
    const r = extent + depth;
    const x = (r - 1.4) * sin(a), z = (r - 1.4) * cos(a);
    const half = (a1 - a0) * r * .5;
    if (!free(x, z, half + .3)) continue;
    claim(x, z, half);
    p.bays.push({ run, a0, a1, r });
    i += run.length;
  }
}
