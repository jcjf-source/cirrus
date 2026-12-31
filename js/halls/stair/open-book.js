// The Open Book: level 3 of the Choir Stair (greybox/open-book.js)
import spec from '../../../greybox/open-book.js';
import { stairHall } from '../stair.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec);
