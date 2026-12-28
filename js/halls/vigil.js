// a long walk between lanterns, straight to the tower
import { SIDES } from '../hall_mason.js';

export function plan(o) {
  o.rect('The round of names', 0, 0, 24, 21, 5, { enter: [0, 6] });
  o.rect('The lantern walk', 0, -37, 13.4, 46.9, 0);
  o.rect('The far watch', 0, -73, 20, 18, 4, { boss: true });
  o.path(0, 1, 5.4);
  o.path(1, 2, 5.4);
  o.start = 0;
  o.view = { pitch: 0.27, radius: 20 };
}

export function build(c) {
  const [a, p, q] = c.P;
  c.ground((e, o, way) => {
    if (o === p && way === 'west') return c.wall(e, ['hallTall', 'hallChapel', 'hallTall', 'hallTall', 'hallRuin', 'hallTall', 'hallLow'], { arms: (i) => i % 2 === 1, ribs: (i) => i % 2 === 0 && i < 5 });
    if (o === p && way === 'east') return c.rail(e, { wax: 0.7, runs: 0.55 });
    if (o === a && way === 'west') return c.raised(e, ['hallTall', 'hallChapel'], { k: 0.8, ribs: () => true });
    if (o === q && way === 'west') return c.wall(e, ['hallRuin'], {});
    c.rail(e, { wax: 0.55 });
  });
  c.medal(a.x, a.z, 6.4); c.medal(p.x, p.z - 6, 3.6); c.medal(q.x, q.z, 5.4);
  for (let i = 0; i < 6; i++) for (const s of SIDES) { const x = p.x + s * 4.5, z = p.z + 20 - i * 8; c.put('hallLantern', x, z, 0, 1.15); c.solid(x, z, 0.4); } for (const s of SIDES) { c.put('hallLantern', a.x + s * 7.6, a.z - 6.6, 0, 1.25); c.solid(a.x + s * 7.6, a.z - 6.6, 0.45); }
  for (const s of SIDES) { c.put('lampCandelabra', a.x + s * 9.4, a.z + 3.4, 0, 1.1); c.solid(a.x + s * 9.4, a.z + 3.4, 0.35); }
  c.tower(q.x + 3, q.z - 52, 1.8, 4.5); c.ruin(-40, p.z - 6, 0.7, 0.8, -17); c.ruin(42, p.z - 26, -0.8, 0.9, -15); c.ruin(40, p.z + 26, -0.5, 0.7, -18);
  for (let i = 0; i < 3; i++) c.slack([-8, 13, p.z + 18 - i * 14], [-8, 13, p.z + 5 - i * 14], 3.4, 0.12);
}
