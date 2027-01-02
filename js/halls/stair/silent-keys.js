// The Silent Keys: level 11 of the Choir Stair (greybox/silent-keys.js)
import spec from '../../../greybox/silent-keys.js';
import { stairHall } from '../stair.js';
import { keycrafts } from '../choir/keyworks.js';

// floors of boards over the works, one towards each corner of a hall: [which way, how far out, how long, how wide]
const CORNERS = [27, 153, 207, 333].map((a) => [a, 23, 9, 5.4]);
export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, { floor: 'keys', wide: { 'tracker-hall': 12 }, boards: { 'tracker-hall': CORNERS, 'warden-passage': CORNERS }, craft: keycrafts });
