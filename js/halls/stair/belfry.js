// The Belfry: level 7 of the Choir Stair (greybox/belfry.js)
import spec from '../../../greybox/belfry.js';
import { stairHall } from '../stair.js';
import { cast } from '../choir/floorwork.js';
import { bellLight, splinter, yard } from '../choir/foundry.js';
import { socle } from '../choir/mountings.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, {
  floor: 'ringing',
  craft: (c, k) => ({ shard: splinter(c, k), foundry: yard(c, k), socle: (...a) => socle(c, ...a) }),
  // the great bell hangs too high to be seen from the floor: its shadow lies there instead
  dress: { 'ringing-floor': (c) => cast(c, 'bell', bellLight, { at: [54, -113.6], to: [-0.06, 1], w: 16, l: 25, wider: 0.12, light: 0.2, dark: 0.6 }) },
});
