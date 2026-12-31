// The Citadel and The Warrant, finished. One builder owns this file and ../press.js. How it works: README.md.
import { sealPress } from './press-machine.js';
import { sealFloor, courtWalls } from './press-court.js';
import { crossedQuills } from './press-quills.js';
import { heap, props } from './press-dress.js';

export const stages = {
  'the-citadel': { pieces: { press: sealPress, sealFloor, courtWalls, props }, rooms: {}, roads: {}, back: null },
  'the-warrant': { pieces: { press: sealPress, crossedQuills, heap, props }, rooms: {}, roads: {}, back: null },
};
