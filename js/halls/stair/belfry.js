// The Belfry: level 7 of the Choir Stair (greybox/belfry.js)
import spec from '../../../greybox/belfry.js';
import { stairHall } from '../stair.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, { floor: 'ringing' });
