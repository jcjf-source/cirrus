// The Citadel and The Warrant, finished. One builder owns this file and ../press.js. How it works: README.md.
import { sealPress } from './press-machine.js';
import { sealFloor, courtWalls, errataFloor, errataWalls } from './press-court.js';
import { crossedQuills } from './press-quills.js';
import { heap, pile, props } from './press-dress.js';
import { citadel, warrant, road, turnFloor, basin, holesOf, vaultFire, oldDrawers } from './press-rooms.js';
import { enclosure } from './press-far.js';

// The far wall of both halls lies a little deeper in the dark than elsewhere: their paintings are nearly black beyond the lamps
const DUSK = { sky: [0x2c3235, 0x2c3235, 0x2c3235], fog: 0x2c3235 };
const roads = (n) => Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`p-a${n}-${i + 1}`, road]));
export const stages = {
  'the-citadel': { pieces: { press: sealPress, sealFloor, courtWalls, props, stack: pile, tiles: turnFloor, basin, watchfire: vaultFire, cupboard: oldDrawers, enclosure }, light: DUSK, rooms: citadel, roads: roads(9), floors: { 'turn-ne': 'long', 'redactor-court': 'stone' }, openings: holesOf('turn-se', 'turn-ne', 'inner-turn-n'), decks: { 'p-a9-5': 'wood', 'p-a9-7': 'wood' } },
  'the-warrant': { pieces: { press: sealPress, crossedQuills, heap, props, errataFloor, errataWalls, basin, enclosure }, light: DUSK, rooms: warrant, roads: roads(10), floors: { 'errata-court': 'stone', 'warrant-exit-e': 'cross' }, openings: holesOf('proof-pile-hall'), decks: { 'p-a10-6': 'wood' } },
};
