// Behind the Veil: level 12 of the Choir Stair (greybox/choir-veil.js)
import spec from '../../../greybox/choir-veil.js';
import { stairHall } from '../stair.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, { floor: 'drum' });
