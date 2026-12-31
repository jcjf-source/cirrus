// Choir Loft: level 4 of the Choir Stair (greybox/choir-loft.js)
import spec from '../../../greybox/choir-loft.js';
import { stairHall } from '../stair.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec);
