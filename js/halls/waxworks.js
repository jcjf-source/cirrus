// molten wax in channels down a long vaulted hall, its right side open to the sky
import { TAU } from '../gfx.js';
import { H, porch, channel } from '../hall_mason.js';

const { PI } = Math;

export function plan(o) {
  o.rect('The tallow door', 0, 0, 12, 9, 1.5);
  o.rect('The waxworks', 0, -30, 33.5, 46.9, 0, { boss: true, enter: [1.2, 5] });
  o.path(0, 1, 2.9);
  o.view = { pitch: 0.36, radius: 20 };
}

export function build(c) {
  const p = c.P[1], { glow } = c;
  c.ground((e, q, way) => {
    if (porch(c, e, q)) return;
    if (way === 'south') return c.rail(e);
    if (way === 'north') return c.raised(e, ['hallBay', 'hallChapel', 'hallTall', 'hallChapel', 'hallBay'], { deep: 7, ribs: () => true, flights: [-6.7, 6.7] });
    if (way === 'west') return c.wall(e, ['hallBay', 'hallChapel'], { ribs: (i) => i > 0, arms: (i) => i === 3 || i === 5 });
    c.wall(e, ['hallTall', 'hallBay', 'hallRuin', 'hallTall', 'hallBay'], { ribs: (i) => i < 4 });
  });
  c.cauldron(-11.2, p.z + 9, 1.1); c.cauldron(-11.4, p.z - 8.5, 0.95); c.cauldron(9.6, p.z - 14.5, 0.9);
  // two chutes on chains: one into a tub, the other straight into a pot
  c.put('hallTrough', -9.6, p.z + 0.2, 0, 1); c.put('hallTub', -6.2, p.z + 0.2, 0, 1.08); c.solid(-6.2, p.z + 0.2, 1.3); c.add(glow.disc(-6.2, 1.66, p.z + 0.2, 1.12)); c.add(glow.fall([-6.85, 3.45, p.z + 0.2], [-6.3, 1.62, p.z + 0.2], 0.17)); c.w.halos.push([-6.4, 2.4, p.z + 0.2, 3.6, 0xffb050]);
  c.put('hallTrough', 13.4, p.z - 14.5, PI, 0.95); c.add(glow.fall([10.75, 3.35, p.z - 14.5], [9.9, 2.55, p.z - 14.5], 0.15));
  for (const [x, a, b] of [[-3.9, 20, 9.5], [-3.9, 7.6, -3], [-3.9, -5, -12], [6.6, 16, 6], [6.6, 4, -6], [6.6, -8, -14]]) channel(c, x, p.z + a, p.z + b);
  c.medal(1.2, p.z + 13, 3.7); c.medal(1.2, p.z + 2, 3.4); c.medal(1.2, p.z - 9.5, 3);
  for (const [k, x, z, a] of [['hallTable', -7.4, 15.5, H], ['hallDip', -6.4, 20.6, 0.15], ['hallMould', -13, 19.4, 0.3], ['hallTable', 11, 4.5, H - 0.12], ['hallTable', 12.2, 11.4, H + 0.1], ['hallMould', 13, 17.6, -0.35], ['hallTable', -13.9, 0.4, H], ['hallTable', 12.4, -6, H], ['lampMoulds', -13.2, -15, H]]) { c.put(k, x, p.z + z, a); c.solid(x, p.z + z, 1.05); }
  for (const [x, z] of [[-14.8, 14], [-15, 15.2], [14.9, 14.3], [-14.9, -3.6], [14.8, 1.6], [-9.2, 22.2], [-14.6, 21.6]]) c.put('hallBarrel', x, p.z + z, c.R(TAU));
  for (const [x, z] of [[14.2, 21], [8.6, -19], [-8.4, -20], [9.4, 0.4], [-8.8, 12.4]]) { c.put('lampCandelabra', x, p.z + z, 0, 1.1); c.solid(x, p.z + z, 0.35); }
  for (const [x, z] of [[-1.8, 18.4], [4.6, 17], [4.4, 7.6], [-1.6, 5], [4.6, -2.4], [-2, -7], [4.4, -11], [-1.4, -16], [8.4, 9]]) c.heap(x, p.z + z, 0.95);
  for (const [x, z, y] of [[0.5, 6, 10.8], [0.5, -9, 11.4]]) c.corona(x, p.z + z, y, 1.9);
  for (const [z, d] of [[14, 3], [-1, 3.6], [-14, 3]]) c.slack([-16, 15, p.z + z], [16, 15.4, p.z + z - 4], d, 0.09);
  c.ruin(50, p.z - 10, -0.9, 0.95);
}
