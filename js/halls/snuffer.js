// the bell that puts out the light, over the last fire it has not yet reached
import { ROUND } from '../hall_plan.js';
import { SIDES, porch } from '../hall_mason.js';

const { abs } = Math;

export function plan(o) {
  o.rect('The silent step', 0, 0, 11, 9, 1.5);
  o.round('The Snuffer', 0, -(6.5 + ROUND), 16, ROUND, { boss: true, enter: [0, 5] });
  o.path(0, 1, 2.9);
  o.view = { pitch: 0.34, radius: 20 };
}

export function build(c) {
  const p = c.P[1];
  c.ground((e, q, way) => {
    if (porch(c, e, q)) return;
    const a = e.way; if (e.L < 3 || abs(a) < 0.9) return c.rail(e, { wax: 0.6, runs: 0.5 });
    if (abs(a) > 1.8 && abs(a) < 2.2) return c.raised(e, ['hallLow'], { k: 0.8, deep: 4.6 });
    c.wall(e, [abs(a) < 1.3 ? (a < 0 ? 'hallRuin' : 'hallTall') : abs(a) < 1.7 ? 'hallLow' : abs(a) > 3 ? 'hallBay' : 'hallRuin'], { piers: abs(a) > 1.3 || a > 0, wax: 0.9 });
  });
  c.medal(p.x, p.z + 2.6, 10.6); const z = p.z - 10.4; c.put('hallGantry', p.x, z, 0, 1); for (const s of SIDES) c.solid(p.x + s * 6.4, z, 1.4, 11);
  c.put('hallDais', p.x, z, 0, 0.92); c.solid(p.x, z, 4.1); c.put('hallSnuffer', p.x, z, 0, 1.12, 4.0); c.put('hallFire', p.x, z, 0, 1.35, 0.73); c.w.lamps.push([p.x, 2.6, z + 0.8, 2.2, 0, 0xffa552]);
  for (const [y, k] of [[4.4, 4], [7.6, 5], [9, 6]]) for (const s of SIDES) c.smoke(p.x + s * 1.3, y, z, k, 0x4c4845);
  for (const s of SIDES) { c.put('hallRack', p.x + s * 5.4, z + 2.9, -s * 0.5); c.solid(p.x + s * 5.4, z + 2.9, 1.1); for (const [x, y] of [[8.4, 9.6], [12.6, -4.6]]) c.fire(p.x + s * x, p.z + y, 0.85); c.put('lampCandelabra', p.x + s * 12.4, p.z + 5.2, 0, 1.2); c.solid(p.x + s * 12.4, p.z + 5.2, 0.35); for (const k of [0, 1, 2]) c.put('hallHeap', p.x + s * (1.8 + k * 0.5), z + 2.6 - k * 0.8, k, 0.8, 0.55 - 0.18 * (k > 1)); }
  c.ruin(-42, p.z - 24, 0.7, 0.8, -14); c.ruin(40, p.z - 30, -0.6, 0.85, -14);
}
