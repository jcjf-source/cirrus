// The Rehearsal: level 2 of the Choir Stair (greybox/rehearsal.js)
import spec from '../../../greybox/rehearsal.js';
import { stairHall } from '../stair.js';
import { ruinedVault, stallBank } from '../choir/galleries.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, {
  floor: 'staves',
  craft: (c, k) => ({ bank: stallBank(c, k) }),
  kit: (k, over, c) => ({ vault: ruinedVault(c, k) }),
});
