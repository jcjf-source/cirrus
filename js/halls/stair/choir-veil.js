// Behind the Veil: level 12 of the Choir Stair (greybox/choir-veil.js)
import spec from '../../../greybox/choir-veil.js';
import { stairHall } from '../stair.js';
import { cast } from '../choir/floorwork.js';
import { dressed } from '../choir/dress.js';
import { drumCheeks, socle, springCage, steelComb, timberFrame, wheelLight } from '../choir/mountings.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, {
  floor: 'drum',
  dress: { 'music-box': (c) => cast(c, 'wheels', wheelLight, { at: [-83, -115.6], to: [0.1, 1], w: 26, l: 24, wider: 0.1, light: 0.2, dark: 0.55, size: [768, 704] }) }, // the works of the box stand too high to be seen from its floor: their shadow lies there
  craft: (c, k) => ({ spring: springCage(c, k), socle: (...a) => socle(c, ...a) }),
  hand: { 'timber frame': timberFrame, 'steel comb': (q, p) => steelComb(q, p, dressed), 'music cylinder': (q, p) => drumCheeks(q, p, dressed) },
});
