// The choir trees root through their plinths. Queue the blossom until
// the end of the climb to share a single batch of translucent leaves.
import { TAU } from '../gfx.js';
import { Kit } from '../props.js';
import { put } from '../terrace_parts.js';
import { cherryTree, bloomMat, LILAC } from '../cherry.js';
import { WOOD, rod } from './stone.js';

export function fittings(c) {
  const { R, k, solid } = c, blossoms = new Kit();
  function tree(x, y, z, scale = 1) {
    cherryTree(k, blossoms, R, x, y, z, scale, LILAC);
    solid(x, y, z, .46 * scale);
    for (let j = 0; j < 8; j++) {
      const a = j * TAU / 8, d = R(.7, 1.62) * scale;
      const stem = [x + Math.sin(a) * d * .48, y + .17, z + Math.cos(a) * d * .48];
      rod(k, [x, y + .46 * scale, z], stem, scale * .094, WOOD, scale * .044);
      rod(k, stem, [x + Math.sin(a + .24) * d, y - .041, z + Math.cos(a + .24) * d], scale * .052, WOOD, scale * .016);
    }
  }
  function finish() {
    if (blossoms.n) put(c.w, blossoms, 0, 0, 0, 0, false, bloomMat());
  }
  return { tree, finish };
}
