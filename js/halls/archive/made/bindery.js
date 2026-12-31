// The Bindery and The Margins, finished. One builder owns this file, ../bindery.js and the files bindery-*.js. How it works: README.md.
import { KIT } from './kit.js';
import { horizon } from './bindery-stuff.js';
import { codex, volumes } from './bindery-books.js';
import { rollers } from './bindery-rollers.js';
import { prop, bobbin, cordage, drip, trough, proofs, shutter, tiles, bindery, margins, bindingWays, printingWays, fields, overhead, behind, pile, ways, openings } from './bindery-rooms.js';

// One machine, one case, one row of books: before the camera it goes away as one thing, with its candles
const one = (list) => Object.fromEntries(Object.entries(list).map(([key, f]) => [key, (k, ...a) => k.whole(() => f(k, ...a))]));
export const stages = {
  'the-bindery': { pieces: { ...overhead, ...one({ codex, volumes, prop, bobbin: bobbin(['bobbin-quay', 'cord-loft']) }), stack: (k, p, a, w = 2.3, h = 2.8, paper = false, y = 0) => (paper || w < 3 ? KIT.stack(k, p, a, w, h, paper, y) : pile(k, p, a, w, h)), tiles, cords: cordage }, rooms: bindery, roads: bindingWays, floors: fields['the-bindery'], back: horizon, ...ways['the-bindery'] },
  'the-margins': { pieces: { ...overhead, ...one({ rollers, prop, shutter }), tiles, trough, drip, proofs }, rooms: margins, roads: printingWays, floors: fields['the-margins'], openings, back: (k) => { behind(k); horizon(k); }, ...ways['the-margins'] },
};
