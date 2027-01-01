// The Silent Keys: level 11 of the Choir Stair (greybox/silent-keys.js)
import spec from '../../../greybox/silent-keys.js';
import { stairHall } from '../stair.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, { floor: 'keys' });
