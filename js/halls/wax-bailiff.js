// the press on its platform, and the bell that calls the debt
import { ROUND } from '../hall_plan.js';
import { SIDES, porch } from '../hall_mason.js';

const { abs, sin, cos } = Math;

export function plan(o) {
  o.rect('The weighing step', 0, 0, 11, 9, 1.5);
  o.round('The Wax-Bailiff', 0, -(6.5 + ROUND), 16, ROUND, { boss: true, enter: [0, 4] });
  o.path(0, 1, 2.9);
  o.view = { pitch: 0.36, radius: 19 };
}

export function build(c) {
  const p = c.P[1];
  c.ground((e, q, way) => {
    if (porch(c, e, q)) return;
    const a = e.way; if (e.L < 3 || abs(a) < 0.9 || abs(a) > 2.5) return c.rail(e, { wax: 0.55, runs: 0.5 });
    c.wall(e, [abs(a) < 1.3 ? 'hallTall' : abs(a) < 1.7 ? 'hallBay' : a < 0 ? 'hallTall' : 'hallRuin'], { ribs: (i) => i === 0 || a < 0, arms: (i) => i === 1 && abs(a) > 1.3 && abs(a) < 1.7 });
  });
  c.medal(p.x, p.z + 2.2, 10.4, 'seals');
  c.put('hallPress', p.x + 2, p.z - 10.4, 0, 1.2); c.solid(p.x + 2, p.z - 10.4, 5.1, 6);
  c.put('hallBell', p.x - 6.2, p.z - 8.4, 0, 1.4, 4.4);
  for (const [x, z, a] of [[-10.6, -9.6, 0.75], [11.4, -6.8, -1.05]]) { c.put('hallBasin', p.x + x, p.z + z, a, 1.05); for (const s of SIDES) c.solid(p.x + x + s * cos(a) * 1, p.z + z - s * sin(a) * 1, 0.95); }
  for (const [x, z] of [[-3.6, -13.2], [8, -11.4]]) c.fire(p.x + x, p.z + z, 1.05); for (const [x, z] of [[-6.4, -13], [10, -11.6], [-13.6, 2.6], [13.6, 2.6]]) { c.put('lampCandelabra', p.x + x, p.z + z, 0, 1.15); c.solid(p.x + x, p.z + z, 0.35); }
  c.slack([p.x - 16, 12.6, p.z - 2], [p.x - 9, 13, p.z - 14], 2.6); c.slack([p.x + 16, 12.6, p.z - 2], [p.x + 9, 13, p.z - 14], 2.6);
  c.ruin(-34, p.z - 34, 0.6, 0.8, -15); c.ruin(20, p.z - 48, -0.2, 0.75, -17); c.ruin(46, p.z - 22, -0.9, 0.8, -15);
}
