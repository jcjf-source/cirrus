// The Warrant: level 10 of the Choir Stair (greybox/choir-warrant.js)
import spec from '../../../greybox/choir-warrant.js';
import { stairHall } from '../stair.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, { floor: 'compass' });
