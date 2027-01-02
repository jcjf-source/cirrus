// The Bell Walk: level 5 of the Choir Stair (greybox/bell-walk.js)
import spec from '../../../greybox/bell-walk.js';
import { stairHall } from '../stair.js';
import { bellcrafts } from '../choir/bellgates.js';
import { cloud } from '../air.js';

const hall = stairHall(spec, { floor: 'bells', craft: bellcrafts });
export const { fitPlan, view, workshop, room, road, look } = hall;
// a pale bank of mist hangs behind the arches of the bell bridge, so that its piers stand dark before it
export function beyond(c) {
  hall.beyond(c); if (c.w.fit) return; for (const [x, y, z, w, h] of [[38, 3, -66, 46, 20], [42, 9, -73, 38, 22], [54, 6, -84, 40, 18], [26, 0, -58, 34, 16]]) cloud(c, x, y, z, w, h, 0xc8b6ea, 0.72, 405);
}
