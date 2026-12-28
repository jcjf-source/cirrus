// one candle left, in a bowl of bronze, under what remains of a dome
import { ROUND } from '../hall_plan.js';
import { TAU } from '../gfx.js';
import { SIDES, porch } from '../hall_mason.js';

const { abs, sin, cos, round } = Math;

export function plan(o) {
  o.rect('The porch', 0, 0, 11, 9, 1.5);
  o.round('The Last Taper', 0, -(6.5 + ROUND), 16, ROUND, { boss: true, enter: [0, 7.4] });
  o.path(0, 1, 2.9);
  o.view = { pitch: 0.34, radius: 19 };
}

export function build(c) {
  const p = c.P[1];
  c.ground((e, q, way) => {
    if (porch(c, e, q)) return;
    const a = e.way; if (e.L < 3 || (a > 0.2 && a < 2.2) || abs(a) < 0.5) return c.rail(e, { wax: a > 0 ? 0.35 : 0.6 });
    const i = round(abs(a) / (TAU / 16)); c.wall(e, [a > 0 ? 'hallRuin' : ['hallBay', 'hallBay', 'hallBay', 'hallChapel', 'hallChapel', 'hallBay', 'hallTall', 'hallBay', 'hallChapel'][i]], { ribs: () => true, wax: 0.8 });
  });
  c.medal(p.x, p.z, 11.2); for (const s of SIDES) c.medal(p.x + s * 9.6, p.z + 6.6, 2.1);
  c.put('hallDais', p.x, p.z, 0, 1); c.put('hallLotus', p.x, p.z, 0, 1.4, 0.8); c.solid(p.x, p.z, 4.35); c.w.lamps.push([p.x, 6, p.z + 0.6, 2.4, 0, 0xffc987]); c.w.halos.push([p.x, 6.4, p.z, 9, 0xffbd6c]);
  // it has run down the steps and out over the floor
  for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU + 0.2; c.put(i % 3 ? 'hallHeap' : 'hallHeapBig', p.x + sin(a) * 2.7, p.z + cos(a) * 2.7, a, 0.85, 0.79); if (i % 2) c.spill(p.x + sin(a) * 5, p.z + cos(a) * 5, 1.1); } for (const d of [5.4, 7.4, 9]) c.spill(p.x + 0.5 * sin(d), p.z + d, 1.3 - d * 0.05);
  c.corona(p.x, p.z, 12, 2.1); for (const [x, z] of [[-11.4, 4], [-9, -9], [2.6, -13]]) c.fire(p.x + x, p.z + z, 0.95);
  for (const [x, z, a, k, y] of [[34, -8, -0.9, 0.85, -14], [48, -34, -0.5, 1, -16], [30, -46, 0.1, 0.8, -18]]) c.ruin(p.x + x, p.z + z, a, k, y);
}
