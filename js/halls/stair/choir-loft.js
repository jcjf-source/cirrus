// Choir Loft: level 4 of the Choir Stair (greybox/choir-loft.js)
import spec from '../../../greybox/choir-loft.js';
import { stairHall } from '../stair.js';
import { tapers } from '../choir/edges.js';
import { gallery, metronome, sunburst, timberFrame } from '../choir/mountings.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, {
  floor: 'rays',
  dress: { 'baton-loft': (c, p, q) => tapers(c, p, q), 'metronome-stairhead': (c, p, q) => tapers(c, p, q, { every: 9 }) }, // candles burn all round both floors, as painted
  craft: (c, k) => ({ metronome: metronome(c, k), rays: sunburst(c, k) }),
  hand: { 'timber frame': timberFrame, 'organ loft': (q, p) => gallery(q, p, { bay: 5.1 }), 'pipe loft': (q, p) => gallery(q, p) },
  calm: [[146, -85, 24], [88, -134, 28], [58, -121, 20]], // no stone comes adrift over the chapel and the two lofts
});
