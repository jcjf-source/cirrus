// The winding house: a winch as high as a house, stairs to a gallery on either hand, and the tower through the broken arch beside it.
import { H, SIDES, cordage } from '../hall_mason.js';

const { sin, cos, abs, PI } = Math;
const UP = 2.4; // the galleries

export function plan(o) {
  o.rect('The stair foot', -17.5, 27.5, 11, 9, 1.2);
  const court = o.poly('Sister Wick', 0, 0, [[0, 14.4], [22.5, 15], [45, 15.8], [67.5, 16.8], [90, 17.6], [112.5, 17.4], [135, 16.8], [157.5, 15.2], [180, 14.2], [202.5, 15.2], [225, 16.8], [247.5, 17.4], [270, 17.6], [292.5, 16.8], [315, 15.8], [337.5, 15]], { boss: true, enter: [0, 7] });
  const west = o.rect('The rope gallery', -32.4, -5, 17, 32, 3), east = o.rect('The wick gallery', 32.4, -5, 17, 32, 3);
  o.stairs(court, west, 4.5, 1, { from: { x: 0, z: -5 }, to: { x: -32, z: -5 } });
  o.stairs(court, east, 4.5, 1, { from: { x: 0, z: -5 }, to: { x: 32, z: -5 } });
  const loft = o.rect('The winding loft', 4.7, -32, 13, 22, 2);
  o.stairs(court, loft, 2.6, 2, { from: { x: 4.7, z: 0 }, to: { x: 4.7, z: -30 } });
  o.path(0, court, 3.2);
  o.start = court;
  o.view = { room: court, clear: 11.6, pitch: 0.4, radius: 24, shot: { yh: 560, f: 1235, h: 9.6, at: [1288, 912] } };
}

export function build(c) {
  const [foot, p, west, east, loft] = c.P, { at } = c;
  c.ground((e, q, way) => {
    if (e.bridge) return c.rail(e, { wax: 0.5 });
    if (q === p) return c.rail(e, { wax: 0.45, runs: e.n[1] > 0 ? 0.7 : 0.3 });
    if (q === west || q === east) {
      const out = q === west ? 'west' : 'east';
      if (way === out) return c.wall(e, ['hallBay', 'hallTall'], { size: 8, wax: 0.5, ribs: () => true });
      return c.rail(e, { wax: 0.55 });
    }
    if (q === loft) return way === 'north' ? c.wall(e, ['hallTall'], { size: 9 }) : c.rail(e, { wax: 0.4 });
    c.rail(e, { wax: 0.45 });
  });
  c.medal(0, 0, 9.2);

  // the arcades that open from the stairs into the galleries
  for (const s of SIDES) {
    c.base = UP; const x = s * 27.2, a = [x, s < 0 ? 10.6 : -16.6], b = [x, s < 0 ? -16.6 : 10.6];
    c.row(['hallBay'], a, b, { want: 1.5, post: 1.1, ends: 'hallPier' }); c.base = 0;
  }
  // the wall behind: the narrow bay with the way to the loft, and the great broken arch with the tower in it
  c.base = 2.8; c.row(['hallBay'], [-0.2, -21.6], [9.6, -21.6], { want: 1.55, post: 1.1, ends: 'hallPier' }); c.base = 0;
  c.afar('hallSpan', 960, 760, 58, { top: -330 }); c.afar('hallSpanRuin', 1840, 760, 52, { top: -330, yaw: PI });
  for (const [u, off, top] of [[760, 92, 250], [1010, 96, 250], [1180, 92, 250]]) c.afar('hallBay', u, 720, off, { top });

  c.spire(1852, 745, 78, 78, { sink: 3 });
  const w = c.stand('hallWinch', 975, 812, { top: 85, yaw: 0.02 }); for (const u of [-4.6, -1.6, 1.6, 4.6]) c.solid(w.x + u * w.k, w.z, 1.1 * w.k);
}
