// The wide arches that carry the roofs of the painted halls, whole and broken.
import { abs, sin } from '../propkit.mjs';
import { clamp } from '../propkit2.mjs';
import { grime } from '../props_lamps9.mjs';
import { storeys } from '../props_halls1.mjs';

const o = { reach: 1, deep: 0.35, rays: 10, origin: 'base' };
const dirt = (g) => grime(g, ([, y]) => (y < 1 ? 0.2 : 0.25 * clamp((y - 12) / 7)));
export const HALLS = [(make) => {
  // sixteen metres from pier to pier, with the wall that stands on it
  make('halls', 'hallSpan', (g) => { storeys(g, { W: 19, Z: 0.8, h: 0.72, len: 1.25, ring: 0.62, L: [{ y: 0, half: 8, spring: 8 }], top: 19 }); dirt(g); }, o);
  // the same with a point
  make('halls', 'hallSpanTall', (g) => { storeys(g, { W: 14, Z: 0.75, h: 0.7, len: 1.2, ring: 0.58, L: [{ y: 0, half: 5.6, spring: 9.5, lean: 0.35 }], top: 19 }); dirt(g); }, o);
  // half of it has come down
  make('halls', 'hallSpanRuin', (g) => { storeys(g, { W: 19, Z: 0.8, h: 0.72, len: 1.25, ring: 0.62, L: [{ y: 0, half: 8, spring: 8 }], crest: (x) => (x < -2.4 ? 18 + 0.8 * sin(x * 2.1) - 0.5 * abs(sin(x * 5)) : x < 0.4 ? 16.9 - 0.9 * abs(sin(x * 3)) : x > 7.4 ? 9.4 + 1.2 * sin(x * 3) : 2) }); dirt(g); }, o);
}];
