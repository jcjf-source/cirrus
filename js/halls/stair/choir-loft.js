// Choir Loft: level 4 of the Choir Stair (greybox/choir-loft.js)
import spec from '../../../greybox/choir-loft.js';
import { stairHall } from '../stair.js';
import { tapers } from '../choir/edges.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, {
  floor: 'rays',
  dress: { 'baton-loft': (c, p, q) => tapers(c, p, q), 'metronome-stairhead': (c, p, q) => tapers(c, p, q, { every: 9 }) }, // candles burn all round both floors, as painted
});
