// The Open Book: the third level of the Choir Stair (greybox/open-book.js)
import spec from '../../../greybox/open-book.js';
import { stairHall } from '../stair.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, {
  solids: [{ parent: 'reading-floor', x: 0, y: -86.6, w: 4.6, h: 2.4 }], // the lectern
});
