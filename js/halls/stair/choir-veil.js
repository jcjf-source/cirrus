// Behind the Veil: level 12 of the Choir Stair (greybox/choir-veil.js)
import spec from '../../../greybox/choir-veil.js';
import { stairHall } from '../stair.js';
import { dressed } from '../choir/dress.js';
import { drumCheeks, socle, springCage, steelComb, timberFrame } from '../choir/mountings.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, {
  floor: 'drum',
  craft: (c, k) => ({ spring: springCage(c, k), socle: (...a) => socle(c, ...a) }),
  hand: { 'timber frame': timberFrame, 'steel comb': (q, p) => steelComb(q, p, dressed), 'music cylinder': (q, p) => drumCheeks(q, p, dressed) },
});
