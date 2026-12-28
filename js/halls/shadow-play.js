// three lamps of brass, a cloth, and an apse to hang it in
import { silk } from '../hall_light.js';
import { SIDES, ASH, PALE, porch } from '../hall_mason.js';

const { abs, atan2, sin, cos, PI } = Math;

export function plan(o) {
  o.rect('The side stair', 0, 0, 11, 9, 1.5);
  o.rect('The Shadow Play', 0, -18, 31, 22, 5, { boss: true, enter: [0.4, 1.6] });
  o.path(0, 1, 2.9);
  o.view = { pitch: 0.3, radius: 18 };
}

export function build(c) {
  const p = c.P[1], X = p.x + 2.4, N = p.z - 11;
  c.ground((e, q, way) => {
    if (porch(c, e, q)) return;
    if (way === 'north' && e.L > 12) return; // the apse opens here
    if (way === 'south') return c.rail(e, { wax: 0.6, runs: 0.5 });
    if (e.x < p.x && way !== 'south' && e.L > 6) return c.wall(e, abs(e.n[1]) < 0.3 ? ['hallRuin', 'hallLow'] : ['hallLow'], { arms: (i, n) => n > 1 && i === 1 });
    c.rail(e, { wax: 0.5 });
  });
  // four steps the whole width of it
  for (let i = 0; i < 4; i++) c.block(p.x, i * 0.2, N - 6.4 - i * 0.42 + 0.2, 23.4 - i * 0.5, 0.2, 13.4 - i * 0.02, PALE, 0, 'ashlar');
  c.deckTop(0.71, p.x - 10.7, N - 1.5, p.x + 10.7, N - 14); c.block(p.x, -4.2, N - 6.6, 23.6, 8, 13, ASH); c.put('hallApse', X - 2.4, N - 3.6, 0, 1.02, 0.7);
  c.put('hallSilk', X - 2.4, N - 3.2, 0, 1.12, 0.7); const S = silk(9.9, 5.9, c.R); S.position.set(X - 2.4, 5.15, N - 3.2); c.add(S); c.w.lamps.push([X - 2.4, 4.6, N - 1.4, 2.6, 0, 0xffd08a]); c.w.halos.push([X - 2.4, 5, N - 2.4, 13, 0xffc878]);
  for (const [x, z, tx] of [[-9, -3.4, -2.6], [-3.4, 0.2, -0.4], [5.6, -0.8, 2.4]]) { const px = p.x + x, pz = p.z + z, yaw = atan2(X - 2.4 + tx - px, N - 3 - pz) + PI; c.put('hallBeam', px, pz, yaw, 1.12); c.solid(px, pz, 0.95); c.add(c.glow.beam([px - sin(yaw) * 1.05, 2.24, pz - cos(yaw) * 1.05], [X - 2.4 + tx, 5, N - 2.9], 0.5, 2.3)); c.w.halos.push([px - sin(yaw) * 1.1, 2.24, pz - cos(yaw) * 1.1, 2.6, 0xffd890]); }
  c.medal(p.x + 1.4, p.z - 5.4, 3);
  for (const s of SIDES) { c.put('hallHeapBig', p.x + s * 8.8, N - 1.4, s, 1.2, 0.7); c.put('lampCandle', p.x + s * 10.4, N - 0.4, 0, 1, 0.3); c.put('lampCandelabra', p.x + s * 7.6, N + 1.6, 0, 1.2); c.solid(p.x + s * 7.6, N + 1.6, 0.35); c.corona(p.x + s * 7.4, N - 5, 7, 1.1, 5); } c.corona(p.x, N - 6, 12.4, 1.5, 4); for (const x of [-4, -1, 2, 5]) { c.put('hallHeap', p.x + x, N - 0.6, x, 0.9, 0.42); c.spill(p.x + x + 0.5, N + 1.6, 1.2); }
  c.put('lampCrane', p.x + 20, N - 1, 0.2, 0.9, -2); c.ruin(38, p.z - 26, -0.6, 0.9, -13); c.ruin(-42, p.z - 30, 0.7, 0.9, -15);
}
