// The Bell Walk: level 5 of the Choir Stair (greybox/bell-walk.js)
import spec from '../../../greybox/bell-walk.js';
import { stairHall } from '../stair.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, { floor: 'bells' });
