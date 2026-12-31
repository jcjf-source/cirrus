// Admissions and The Stacks, finished. One builder owns this file, its neighbours arrival-*.js and ../arrival.js. How it works: README.md.
import { slot } from './arrival-slot.js';
import { KIT } from './kit.js';
import { rollingShelves } from './arrival-stacks.js';
import { admissions, stacks, pool, prop, vigil, tiles, road } from './arrival-rooms.js';
import { bookwall, cabinet } from './arrival-shelves.js';

const both = { bookwall, cabinet, pool, prop, vigil, tiles };
// the same few things on every bridge, never two alike
const crossing = (n, last) => Object.fromEntries(Array.from({ length: last }, (_, i) => [`p-a${n}-${i + 1}`, road]));
export const stages = {
  'admissions': {
    pieces: { ...both, intake(k, p) { slot(k, p); for (const x of [-5.78, 5.78]) KIT.watchfire(k, [p[0] + x, p[1] + 5.21], 0, 0, 0.84); } },
    floors: { 'pigeon-north': 'chevron', 'stamp-south': 'quarters', 'admissions-court': 'stone' }, rooms: admissions, roads: crossing(1, 9), back: null,
  },
  'the-stacks': { pieces: { ...both, rollingShelves }, floors: { 'stacks-crossing': 'plain', 'catalogue-approach': 'aisle', 'folio-entry': 'aisle', 'ladder-vault': 'chevron' }, rooms: stacks, roads: crossing(2, 9), back: null },
};
