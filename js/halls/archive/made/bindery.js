// The Bindery and The Margins, finished. One builder owns this file, ../bindery.js and the files bindery-*.js. How it works: README.md.
import { ready } from './bindery-stuff.js';
import { codex, volumes } from './bindery-books.js';
import { rollers } from './bindery-rollers.js';
import { prop, bobbin, cordage, drip, trough, proofs, shutter, tiles, bindery, margins, bindingWays, printingWays, fields, overhead, behind } from './bindery-rooms.js';

// every way in lets the bench know the materials of these two levels
const own = (list) => Object.fromEntries(Object.entries(list).map(([key, f]) => [key, (k, ...a) => { ready(k); return f(k, ...a); }]));
export const stages = {
  'the-bindery': { pieces: own({ ...overhead, codex, volumes, prop, tiles, cords: cordage, bobbin: bobbin(['bobbin-quay', 'cord-loft']) }), rooms: own(bindery), roads: own(bindingWays), floors: fields['the-bindery'], back: null },
  'the-margins': { pieces: own({ ...overhead, rollers, prop, tiles, trough, drip, proofs, shutter }), rooms: own(margins), roads: own(printingWays), floors: fields['the-margins'], back: own({ behind }).behind },
};
