// Final Refrain: level 8 of the Choir Stair (greybox/final-refrain.js)
import spec from '../../../greybox/final-refrain.js';
import { stairHall } from '../stair.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, { floor: 'refrain' });
