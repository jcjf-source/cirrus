// The Open Book: the third level of the Choir Stair (greybox/open-book.js)
import spec from '../../../greybox/open-book.js';
import { stairHall } from '../stair.js';
import { folio, ruinedVault, spineRunner, terraces, tome } from '../choir/galleries.js';
import { towerFront } from '../choir/windowtower.js';

export const { fitPlan, view, workshop, room, road, beyond, look } = stairHall(spec, {
  floor: 'book',
  solids: [{ parent: 'reading-floor', x: 0, y: -86.6, w: 4.6, h: 2.4 }], // the lectern
  dress: { 'reading-floor': (c, p) => { for (const s of [-1.6, 1.6]) c.fires.push([s, p.y + 4.5, -81.4, 0.75, 8]); } }, // the open pages catch the light of the hall
  craft: (c, k) => ({ spine: spineRunner(c, k), terraces: terraces(c), tome: tome(c, k), towerFront: towerFront(c) }),
  kit: (k, over, c) => ({ vault: ruinedVault(c, k) }),
  hand: { folio },
});
