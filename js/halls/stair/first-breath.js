// First Breath: the first level of the Choir Stair (greybox/first-breath.js)
import spec from '../../../greybox/first-breath.js';
import { stairHall } from '../stair.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, { floor: 'pipes' });
