// The Reading Room and High Water, finished. One builder owns this file, reading-*.js and ../reading.js. How it works: README.md.
import { E, S, sides } from '../craft.js';
import { KIT } from './kit.js';
import { table } from './reading-table.js';
import { frame } from './reading-frame.js';
import { middle, ground, nave, windows, rugs, wet, dusk } from './reading-floors.js';
import { PROPS, readers, workbench, cauldron, candles, litter, pile, wayside } from './reading-props.js';
import { vault, roof } from './reading-vault.js';
import { gallery } from './reading-gallery.js';
import { terrace } from './reading-water.js';
import { well, bars, gap, OPEN } from './reading-pools.js';
import { aloft, plain, beyond } from './reading-tools.js';

const here = (k, room) => k.part?.id === room;
// the nave draws its beams with its roof
const overhead = (name) => (k, ...a) => { if (k.layer === 'surrounds') KIT[name](k, ...a); else if (!here(k, 'great-reading-nave')) aloft(k, () => KIT[name](plain(k), ...a)); };
// before the camera one table, one trolley, one copper goes away as a whole
const one = (draw) => (k, ...a) => k.whole(() => draw(k, ...a));
const holes = (...rooms) => Object.fromEntries(rooms.map((r) => [r, OPEN[r]]));
// what both levels share. Nothing that hangs overhead throws a shadow on ground people fight on
const both = {
  well, enclosure: (k, white) => KIT.enclosure(plain(k), white), tiles: (k, p) => middle[k.part.id]?.(k, p), truss: overhead('truss'),
  facade: { after(k, p, a, n, span = 12, h = 23, kind = 'books') { KIT.facade.after(here(k, 'great-reading-nave') ? plain(k) : k, p, a, n, span, h, kind); if (kind === 'window' && k.layer !== 'surrounds') windows(k, p, a, n, span, h); } },
  prop: one((k, p, a, name) => { const [w, d] = { globe: [1.6, 1.6], heap: [1.9, 1.5], crates: [2.4, 1.5], barrels: [2, 1.7], candelabra: [0.9, 0.9], lectern: [1.2, 1.1], cart: [2.2, 1.3], reels: [2.6, 1.7], rack: [3, 1.4], bench: [4, 1], tub: [1.1, 1.1], line: [13, 1] }[name]; PROPS[name](k, p, a, w, d); }),
};
// floor by floor: wax that has burned down on the boards, and paper nobody has picked up
const wax = (k, list) => list.forEach(([x, z, n = 5], i) => candles(k, [x, z], i + x, n, 1.05)), paper = (k, list) => list.forEach(([x, z, r = 1.6, n = 5, kinds], i) => litter(k, [x, z], r, n, i * 3 + 1, kinds)), BLANK = ['blank', 'print', 'blank'];
const books = (k, list) => list.forEach(([x, z, n], i) => pile(k, [x, z], i * 1.7, 0, n, 0.7, i + x));

// the walls round the nave, clockwise from the gate in the north-west: from, to, what the upper bay holds, height
const ENCLOSED = [[[64, 49], [78.3, 38], 'gate', 25], [[104.6, 38], [124.6, 38], 'gate', 25], [[124.6, 38], [133.6, 38], 'books', 25], [[133.6, 38], [139, 43.2], 'window', 25], [[139, 80.8], [139, 89.6], 'books', 25], [[139, 89.6], [139, 108.4], 'gate', 25],
  [[139, 109], [130.4, 109], 'window', 25], [[130.4, 109], [122.4, 109], 'books', 25], [[81.6, 109], [72.8, 105], 'window', 25], [[72.8, 105], [64, 101], 'books', 25], [[64, 101], [64, 89.6], 'window', 25], [[64, 89.6], [64, 72], 'gate', 25], [[64, 72], [64, 60.5], 'books', 25], [[64, 60.5], [64, 49], 'window', 25]];
const roads = (n, wet) => Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [`p-a${n}-${i}`, (k, b) => wayside(k, b, wet)]));

// both paintings are a good deal darker between the candles than the common light of the hall
const gloom = (sun, sky) => ({ light: { light: { dir: [-14, 30, -9], sun, sky } }, tone: { con: 1.2 } });

export const stages = {
  'the-reading-room': {
    // one table of the great nave is the one the bench photographs. The turntable takes its angle in radians, counted the other way
    pieces: { ...both, vault, desk: one(readers), table: one((k, p, a) => (here(k, 'great-reading-nave') && p[0] === 101.5 && a ? k.hero('reading-table', -a, () => table(k, p, a, true)) : table(here(k, 'great-reading-nave') ? plain(k) : k, p, a))) },
    floors: { 'west-sight-bay': 'plain', 'clerestory-balcony': 'quarters', 'lamp-crossing': 'cross', 'great-reading-nave': 'plain', 'bindery-arch': 'plain' },
    openings: holes('lamp-crossing', 'great-reading-nave'),
    rooms: {
      'quiet-porch'(k) { dusk(k, 0.4); ground['quiet-porch'](k); wax(k, [[-211.5, -110.5], [-173.6, -141.6], [-172.4, -109.6, 4]]); paper(k, [[-190, -135.6], [-205, -128, 1.4, 4]]); books(k, [[-173.4, -143.6, 3]]); },
      'west-sight-bay'(k) { dusk(k, 0.25); rugs(k, [[-110, -61.5, 12.4, 5.6], [-110, -22.5, 12.4, 5.6]]); wax(k, [[-130.6, -47.6], [-130.6, -31, 4], [-82, -65], [-81.6, -19], [-87.2, -57.8]]); paper(k, [[-119, -39, 1.8, 6], [-98, -58], [-88, -20]]); books(k, [[-120.4, -49.6, 4], [-83.6, -65.6, 2]]); },
      'clerestory-balcony'(k) { dusk(k, 1); for (const s of sides) KIT.sconce(k, [-48 + s * 14.91, -143], 0, 3, 1.3); wax(k, [[-68, -156.6], [-27.4, -156.6], [-73.5, -119.6], [-22.6, -119.6]]); paper(k, [[-63, -148.6], [-30, -134, 2, 6]]); books(k, [[-30, -156.8, 5], [-22.4, -136, 3]]); },
      'scroll-vault'(k) { ground['scroll-vault'](k); wax(k, [[-59.8, -192.4], [-36.2, -192.4], [-48, -209.6, 4]]); paper(k, [[-54, -203.4, 1.5, 6], [-42, -202, 1.4, 5]]); },
      'lamp-crossing'(k) { dusk(k, 0.4); wax(k, [[-9.8, -16.6], [-9.6, -29.6], [37.4, -3], [20, -39, 4]]); paper(k, [[3, -30], [27, -12, 2, 6]]); books(k, [[33.4, -34.6, 3]]); },
      'great-reading-nave'(k) { beyond(k, [64, 38, 139, 109]); dusk(k, 0.75); nave(k); roof(k, [85, 96, 107]); gallery(k, ENCLOSED); for (const s of sides) for (const x of [85, 96, 107]) KIT.sconce(k, [x, 74 + s * 25.58], s > 0 ? S : 0, 3.1, 1.3); rugs(k, sides.flatMap((s) => [90.5, 101.5, 112.5].map((x) => [x, 74 + s * 19.38, 10, 4.6, 0.8]))); wax(k, [[85.4, 53.4], [96, 53.6, 4], [107, 53.6], [96, 94.4, 4], [107, 94.4], [85.4, 94.4], [131, 101], [118.4, 96.2]]); paper(k, [[89, 58.4], [110, 89, 1.7, 6], [122, 56], [78, 80, 1.4, 4]]); books(k, [[118.2, 49.6, 4], [96, 51.4, 3], [107, 51, 5], [96, 97, 5], [107, 97.4, 3]]); },
      'bindery-arch'(k) { dusk(k); ground['bindery-arch'](k); wax(k, [[174.4, 142.4], [194.4, 150.6], [213.6, 118], [193.6, 117.8, 4]]); paper(k, [[184, 128, 1.8, 6], [204, 140]]); books(k, [[176.6, 136.4, 3]]); },
    },
    roads: roads(5, false), back: null, ...gloom(5.4, 4.1),
  },
  'high-water': {
    pieces: { ...both, vats: one(cauldron), desk: one(workbench), sewingFrame: one((k, p, a) => (here(k, 'sewing-frame-court') && a ? k.hero('sewing-frame', -a, () => frame(k, p, a)) : frame(k, p, a))) },
    floors: { 'folio-pier': 'quarters', 'thread-west': 'channel', 'glue-east': 'stone', 'thread-vault': 'stone', 'signature-hub': 'long', 'sewing-frame-court': 'plain', 'bindery-court-exit': 'plain' },
    openings: holes('folio-pier', 'thread-west', 'glue-east', 'signature-hub', 'sewing-frame-court'),
    rooms: {
      'folio-pier'(k) { dusk(k); bars(k); for (const s of sides) KIT.sconce(k, [s * 14.55, -205], -s * E, 3, 1.3); wax(k, [[-20.4, -223], [20.4, -223], [-20.8, -205.6, 4]]); paper(k, [[-6, -219, 1.8, 6, BLANK], [6, -200, 1.5, 4, BLANK], [17.6, -207, 1.4, 4, BLANK]]); },
      'thread-west'(k) { dusk(k, 0.75); bars(k); terrace(k, [-101, -128.4], Math.PI, 15, 8); gap(k, [-101, -128], 14.4); wet(k, [[-107, -64.4, -127.6, -84.4, 0.8]], 0.0245); wax(k, [[-107.4, -110.6], [-107.4, -93], [-66.4, -126], [-66, -86.4]]); paper(k, [[-104, -112, 1.6, 5, BLANK], [-98, -86, 1.6, 5, BLANK]]); books(k, [[-119, -87.6, 4]]); },
      'glue-east'(k) { dusk(k, 0.4); bars(k); terrace(k, [103, -114.4], Math.PI, 16, 4); gap(k, [103, -114], 15.4); terrace(k, [63.6, -104.6], E, 11, 6); gap(k, [64, -104.6], 10.4); wet(k, [[64.4, 119.6, -113.6, -62.4]], 0.0245); wax(k, [[100, -108.4], [100, -67.6], [66.6, -111.6], [66.4, -65]]); paper(k, [[78, -98, 1.7, 5, BLANK], [90, -74, 1.4, 4, BLANK]]); },
      'thread-vault'(k) { dusk(k, 0.9); wax(k, [[172, -88, 4]]); paper(k, [[166, -87, 1.5, 6, BLANK]]); },
      'signature-hub'(k) { dusk(k, 0.35); bars(k); terrace(k, [0, -21.4], Math.PI, 16, 2); gap(k, [0, -21], 15.4); wet(k, [[-10.4, 10.4, -20.6, 24.6], [-25.6, -10.4, -7, 11], [10.4, 25.6, -7, 11]], 0.0245); wax(k, [[23.6, -6.6], [-23.6, -6.6], [23.4, 10.6], [-23.4, 10.6]]); paper(k, [[-14, 6, 1.8, 6, BLANK], [13, -6, 1.6, 5, BLANK]]); books(k, [[12.4, 21, 3]]); },
      'sewing-frame-court'(k) { dusk(k, 0.8); bars(k); for (const s of sides) gap(k, [s * 15.9, 89], 16.6, false); terrace(k, [31.4, 119.4], -E, 18, 5); gap(k, [31, 119.4], 17); wax(k, [[-29.4, 96.6], [29.2, 96.4], [-6.8, 95.6, 4], [6.8, 95.6, 4], [-6.6, 145.2, 4], [6.6, 145.2, 4], [28.6, 110, 5], [-28.8, 108.2]]); paper(k, [[-17.4, 124, 1.8, 6, BLANK], [16, 105, 1.4, 4, BLANK], [-6.9, 98.4, 1.2, 4, BLANK]]); books(k, [[26.6, 142.4, 3], [25.6, 95.4, 4]]); },
      'bindery-court-exit'(k) { dusk(k); for (const s of sides) { terrace(k, [s * 15, 186.6], Math.PI, 11, s + 9); gap(k, [s * 15, 187], 10.4); } ground['bindery-court-exit'](k); wax(k, [[-19.6, 189.6], [19.6, 189.6], [-13, 216], [13, 216]]); paper(k, [[-9, 214, 1.6, 5, BLANK]]); },
    },
    roads: roads(6, true), back: null, ...gloom(5.8, 4.7),
  },
};
