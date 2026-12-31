// Admissions and The Stacks, finished. One builder owns this file, its neighbours arrival-*.js and ../arrival.js. How it works: README.md.
import { slot } from './arrival-slot.js';
import { KIT } from './kit.js';
import { rollingShelves } from './arrival-stacks.js';
import { admissions, stacks, pool, prop, vigil, tiles, road } from './arrival-rooms.js';
import { gallery, span } from './arrival-ways.js';
import { openings } from './arrival-wells.js';
import { bookwall, cabinet } from './arrival-shelves.js';

const both = { bookwall, cabinet, pool, prop, vigil, tiles };
// the same few things on every bridge, never two alike
const crossing = (n, last) => Object.fromEntries(Array.from({ length: last }, (_, i) => [`p-a${n}-${i + 1}`, road]));
// The air over the ink is darker in the paintings of both levels: what is far away sinks into it, the boards keep their light
const DUSK = 0x2d3437, AIR = { sky: [DUSK, DUSK, DUSK], fog: DUSK, cloud: [0x2e3639, 0x2c3437, 0x2b3235], light: { dir: [-14, 30, -9], sun: 4.7, sky: 4.8 } };
export const stages = {
  'admissions': { light: AIR,
    pieces: { ...both, intake(k, p) { slot(k, p); for (const x of [-5.78, 5.78]) KIT.watchfire(k, [p[0] + x, p[1] + 5.21], 0, 0, 0.84); } },
    floors: { 'pigeon-north': 'chevron', 'stamp-south': 'hearth', 'admissions-court': 'stone' }, rooms: admissions, roads: { ...crossing(1, 9), 'p-a1-7': gallery }, back: null, openings, decks: { 'p-a1-1': 'stone' },
  },
  'the-stacks': { light: AIR, pieces: { ...both, rollingShelves, truss(k, ...a) { if (k.part.id === 'stacks-crossing') k.overhead(() => KIT.truss(k, ...a)); else KIT.truss(k, ...a); } }, // no bar of shade across the fight
    floors: { 'stacks-crossing': 'plain', 'catalogue-approach': 'aisle', 'folio-entry': 'aisle', 'ladder-vault': 'chevron' }, rooms: stacks, roads: { ...crossing(2, 9), 'p-a2-4': span, 'p-a2-6': span }, back: null, openings, decks: { 'p-a2-4': 'iron', 'p-a2-6': 'iron' }, bare: ['p-a2-4', 'p-a2-6'] },
};
