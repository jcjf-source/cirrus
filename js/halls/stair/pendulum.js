// The Pendulum: level 6 of the Choir Stair (greybox/pendulum.js)
import spec from '../../../greybox/pendulum.js';
import { stairHall } from '../stair.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, { floor: 'hours' });
