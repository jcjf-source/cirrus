// three storeys of shelves for those nobody counted, and all of their lights in one lantern
import { ROTUNDA } from '../hall_plan.js';
import { TAU } from '../gfx.js';
import { blocksSight } from '../realm_stone.js';
import { SIDES, H, PALE, porch } from '../hall_mason.js';

const { abs, round } = Math;

export function plan(o) {
  o.rect('Behind the shelves', 0, 0, 10, 9, 1.5);
  o.round('The Uncounted Soul', 0, -(6.5 + ROTUNDA), 22, ROTUNDA, { boss: true, enter: [0, 7.6] });
  o.path(0, 1, 2.1);
  o.view = { pitch: 0.27, radius: 19 };
}

export function build(c) {
  const p = c.P[1];
  c.ground((e, q, way) => {
    if (porch(c, e, q)) return;
    const a = abs(e.way); if (e.L < 3 || a < 0.75) return c.rail(e, { wax: 0.7 });
    const [x, z] = e.at(0, 1.0); c.put('hallStack', x, z, e.yaw, 1, 0, e.L / 4.86); c.skirt(e, 1.6, 0); { const [X, Z] = e.at(0, 0.8); c.block(X, -0.17, Z, e.L + 0.5, 0.36, 2.6, PALE, e.yaw); } blocksSight(c.w, x, z, 2.4, 15);
    const i = round(a / (TAU / 22)); if (i % 2) { const [X, Z] = e.at(-e.L / 2, 0.4); c.put('hallRib', X, Z, e.yaw, 1.05, 3.6); }
    for (const s of SIDES) if (c.R() < 0.75) c.heap(...e.at(s * 1.9, -0.5)); if (i % 3 === 1) { const [X, Z] = e.at(0, -3.4); c.put('lampChandelier', X, Z, 0, 1.2, 10.6); const [u, v] = e.at(0, 0.3); c.put('lampArm', u, v, e.yaw - H, 0.9, 10.6); }
  });
  c.medal(p.x, p.z, 13, 'runes'); c.put('hallShrine', p.x, p.z, 0, 1.15); c.solid(p.x, p.z, 4.4); c.w.lamps.push([p.x, 4.6, p.z + 1, 2.8, 0, 0xffbd66]); c.w.halos.push([p.x, 4.6, p.z, 11, 0xffb050]);
  for (const s of SIDES) { c.put('lampCandelabra', p.x + s * 12, p.z + 8, 0, 1.15); c.solid(p.x + s * 12, p.z + 8, 0.35); c.spill(p.x + s * 6.4, p.z + 5.4, 1.2); } c.put('lampCrane', p.x + 9, p.z - 19, 2.4, 0.9, 15.8);
}
