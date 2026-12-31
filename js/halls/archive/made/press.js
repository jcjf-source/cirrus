// The Citadel and The Warrant, finished. One builder owns this file and ../press.js. How it works: README.md.
import { sealPress } from './press-machine.js';
import { sealFloor, courtWalls, errataFloor, errataWalls } from './press-court.js';
import { crossedQuills } from './press-quills.js';
import { heap, pile, props } from './press-dress.js';
import { citadel, warrant, road, turnFloor } from './press-rooms.js';

const roads = (n) => Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`p-a${n}-${i + 1}`, road]));
export const stages = {
  'the-citadel': { pieces: { press: sealPress, sealFloor, courtWalls, props, stack: pile, tiles: turnFloor }, rooms: citadel, roads: roads(9), floors: { 'turn-ne': 'long', 'redactor-court': 'stone' } },
  'the-warrant': { pieces: { press: sealPress, crossedQuills, heap, props, errataFloor, errataWalls }, rooms: warrant, roads: roads(10), floors: { 'errata-court': 'stone', 'warrant-exit-e': 'cross' } },
};
