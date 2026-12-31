// The Reading Room and High Water, finished. One builder owns this file, reading-*.js and ../reading.js. How it works: README.md.
import { table } from './reading-table.js';
import { frame } from './reading-frame.js';

export const stages = {
  'the-reading-room': {
    // one table of the great nave is the one the bench photographs. The turntable takes its angle in radians, counted the other way
    pieces: { table: (k, p, a) => (k.part.id === 'great-reading-nave' && p[0] === 101.5 && a ? k.hero('reading-table', -a, () => table(k, p, a)) : table(k, p, a)) },
    rooms: {}, roads: {}, back: null,
  },
  'high-water': { pieces: { sewingFrame: (k, p, a) => (k.part.id === 'sewing-frame-court' && a ? k.hero('sewing-frame', -a, () => frame(k, p, a)) : frame(k, p, a)) }, rooms: {}, roads: {}, back: null },
};
