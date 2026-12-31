// Admissions and The Stacks, finished. One builder owns this file, its neighbours arrival-*.js and ../arrival.js. How it works: README.md.
import { slot } from './arrival-slot.js';
import { KIT } from './kit.js';
import { rollingShelves } from './arrival-stacks.js';
import { admissions, stacks, pool, prop, vigil, tiles } from './arrival-rooms.js';
import { bookwall, cabinet } from './arrival-shelves.js';

const both = { bookwall, cabinet, pool, prop, vigil, tiles };
export const stages = {
  'admissions': {
    pieces: { ...both, intake(k, p) { slot(k, p); for (const x of [-5.78, 5.78]) KIT.watchfire(k, [p[0] + x, p[1] + 5.21], 0, 0, 0.84); } },
    rooms: admissions, roads: {}, back: null,
  },
  'the-stacks': { pieces: { ...both, rollingShelves }, rooms: stacks, roads: {}, back: null },
};
