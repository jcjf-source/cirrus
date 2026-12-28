// four walks that cross, and burning thread drawn over the stones from the spools
import { STEP, SIDES, H } from '../hall_mason.js';

const { atan2, hypot, sin, cos, PI } = Math;

export function plan(o) {
  o.rect('The shuttle walk', 0, 0, 13.4, 13.4, 1.5);
  o.rect('The crossing', 0, -25, 24, 24, 5.5, { boss: true, enter: [0, 8] });
  o.rect('The great arch', -28, -25, 13.4, 16, 2);
  o.rect('The shrine of the thread', 0, -52, 16, 13.4, 2);
  o.rect('The spool walk', 28, -25, 13.4, 16, 2);
  for (const i of [0, 2, 3, 4]) o.path(1, i, 4.2);
  o.view = { pitch: 0.44, radius: 22 };
}

export function build(c) {
  const [a, p, l, t, r] = c.P;
  c.ground((e, o, way) => {
    if (o === l && way === 'west') return c.raised(e, ['hallTall', 'hallTall'], { ribs: () => true, deep: 6.5 });
    if (o === l && way === 'north') return c.wall(e, ['hallBay', 'hallRuin'], {});
    if (o === t && way === 'north') return c.raised(e, ['hallTall', 'hallChapel', 'hallTall'], { ribs: () => true, deep: 7, L: 18 });
    if (o === r && way === 'east') return c.wall(e, ['hallRuin', 'hallLow'], {});
    c.rail(e, { wax: 0.34, runs: 0.35, heaps: 0.6 });
  });
  c.medal(p.x, p.z, 4.6); c.medal(a.x, a.z, 3.2); c.medal(r.x, r.z, 3.2); c.medal(l.x, l.z, 3);
  const spool = (x, z, yaw, ends) => { c.put('hallSpool', x, z, yaw, 1.45); for (const s of SIDES) c.solid(x + s * sin(yaw) * 1.1, z + s * cos(yaw) * 1.1, 1.15); ends.forEach(([X, Z], i) => { const f = 0.7 * (i - (ends.length - 1) / 2), sx = x + sin(yaw) * f, sz = z + cos(yaw) * f, k = 1 / hypot(X - x, Z - z); c.add(c.glow.rope([[sx, 2.0, sz], [(sx + X) / 2, 1.0, (sz + Z) / 2], [X - (X - x) * k * 0.1, 0.42, Z - (Z - z) * k * 0.1]], 0.075)); c.put('hallAnchor', X, Z, atan2(X - x, Z - z) + H, 1.3); c.solid(X, Z, 0.5); }); };
  spool(p.x + 9.9, p.z + 6.6, 0.78, [[p.x + 2.6, p.z + 5.2], [p.x + 7.4, p.z - 1.2]]); spool(p.x - 9.9, p.z + 6.6, -0.78, [[p.x - 3.4, p.z + 3.2]]); spool(p.x - 9.9, p.z - 6.6, 0.78, [[p.x - 3.6, p.z - 5.2]]);
  spool(r.x + 1, r.z + 6.2, H, [[r.x - 2.6, r.z - 3.8], [r.x + 3.4, r.z - 1.8]]); spool(a.x - 5.2, a.z + 1, 0, [[a.x + 3.6, a.z - 3.2]]);
  for (const s of SIDES) { c.put('lampCandelabra', t.x + s * 6, t.z - 4.4, 0, 1.15); c.solid(t.x + s * 6, t.z - 4.4, 0.35); } c.put('lampCandle', t.x, t.z - 12.3, 0, 1.1, STEP); c.corona(l.x - 6, l.z, 9.6, 1.7); c.corona(t.x, t.z - 6, 10, 1.7);
  c.put('lampCrane', 17, p.z + 15, 0.4, 1, -5.4); c.put('lampCrane', -17, p.z + 14, PI - 0.4, 1, -5.4); c.ruin(-30, p.z - 46, 0.4, 0.9, -13); c.ruin(34, p.z - 48, -0.4, 1, -13); c.tower(-22, p.z - 98, 1.15, 9);
}
