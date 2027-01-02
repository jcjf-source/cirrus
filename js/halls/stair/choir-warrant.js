// The Warrant: level 10 of the Choir Stair (greybox/choir-warrant.js)
import spec from '../../../greybox/choir-warrant.js';
import { stairHall } from '../stair.js';
import { glasscrafts } from '../choir/glassworks.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, { floor: 'compass', craft: glasscrafts });
