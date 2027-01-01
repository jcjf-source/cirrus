// The Rehearsal: level 2 of the Choir Stair (greybox/rehearsal.js)
import spec from '../../../greybox/rehearsal.js';
import { stairHall } from '../stair.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, { floor: 'staves' });
