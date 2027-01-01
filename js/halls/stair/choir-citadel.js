// The Citadel: level 9 of the Choir Stair (greybox/choir-citadel.js)
import spec from '../../../greybox/choir-citadel.js';
import { stairHall } from '../stair.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, { floor: 'rose' });
