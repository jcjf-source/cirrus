// a forecourt before the bronze gate, with a bowl of fire in the middle and the tower behind
import { STEP, SIDES, H, BRASS, porch } from '../hall_mason.js';

const { abs } = Math;

export function plan(o) {
  o.rect('The landing', 0, 0, 11, 9, 1.5);
  o.rect('The offering floor', 0, -22, 34, 27, 6, { boss: true, enter: [0, 9] });
  o.path(0, 1, 2.9);
  o.view = { pitch: 0.3, radius: 25 };
}

export function build(c) {
  const p = c.P[1];
  c.ground((e, q, way) => {
    if (porch(c, e, q)) return;
    if (way === 'north' && e.L > 12) return c.raised(e, null, { deep: 6, k: 1.15 });
    if (way === 'south' || e.L < 6) return c.rail(e);
    if (abs(e.n[1]) > 0.3) return c.raised(e, [e.x < 0 ? 'hallRuin' : 'hallLow'], { k: 0.62 });
    c.raised(e, e.x < 0 ? ['hallBay', 'hallRuin'] : ['hallRuin', 'hallBay'], { flights: [0], arms: (i) => i === 1 });
  });
  const z = p.z - 13.5 - 5.4; c.put('hallGate', 0, z, 0, 1.12, STEP); c.w.lamps.push([0, 3.2, z + 2, 0.9, 0, 0xffb765]);
  for (const s of SIDES) { for (const i of [0, 1]) c.put('hallScreen', s * (6.05 + i * 4.05), z, 0, 1, STEP); c.pier(s * 14.9, z - 0.2, 0, STEP); c.put('hallRib', s * 14.9, z, s * -H, 0.9, STEP); c.put('lampCandle', s * 4.7, z + 1.9, 0, 0.8, STEP); c.put('lampCandelabra', s * 9.6, z + 1.5, 0, 1, STEP); }
  c.medal(p.x, p.z, 5.6); c.fire(p.x, p.z, 1.5);
  // a line of brass from the entry to the door
  for (const [a, b] of [[3.4, p.z + 5.6], [p.z - 5.6, p.z - 13.4]]) c.block(0, 0.012, (a + b) / 2, 0.12, 0.02, abs(a - b), BRASS, 0, 'vein');
  c.tower(0, p.z - 60, 1.75, 5); c.ruin(-44, p.z - 24, 0.5, 0.9); c.ruin(46, p.z - 30, -0.6, 0.9);
}
