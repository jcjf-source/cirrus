// Queue the blossom until the end of the climb to share a single batch
// of translucent leaves. A few fallen petals catch in the seams of the
// pavement. Seed them locally so a change never moves the next tree.
import { T, TAU, cyl, rng } from '../gfx.js';
import { Kit, lathe } from '../props.js';
import { put } from '../terrace_parts.js';
import { onFloor } from '../footprint.js';
import { cherryTree, bloomMat, LILAC } from '../cherry.js';
import { SLATE, GOLD, WOOD, rod } from './stone.js';

const { sin, cos } = Math;

function petals(c, x, y, z, scale) {
  const room = c.lay.P.find(p => p.y === y && onFloor(p, x, z));
  if (!room) return;
  const roll = rng(Math.round(x * 917 - z * 441 + 114835));
  for (let i = 0; i < 78; i++) {
    const a = roll(TAU),
      radius = (1.14 + roll() ** 2 * 2.26) * scale;
    const u = x + radius * sin(a) + 0.33,
      v = z + radius * cos(a) * 0.81;
    if (!onFloor(room, u, v, 0.28)) continue;
    const tone = [0xd48fbb, 0xffccce, 0xb781b3, 0xde9eac][i % 4];
    const r = roll(0.036, 0.069);
    c.k.add(new T.OctahedronGeometry(r), tone, {
      p: [u, y + 0.021, v],
      s: [0.65, 0.2, 1.18],
      r: [roll(-0.19, 0.18), roll(TAU), 0],
    });
  }
}

export function fittings(c) {
  const { R, k, solid } = c,
    blossoms = new Kit();
  function tree(x, y, z, scale = 1) {
    cherryTree(k, blossoms, R, x, y + 0.18 * scale, z, scale, LILAC);
    solid(x, y, z, 0.89 * scale);
    // Octagonal stone tub with an inset bronze lip. The roots run down
    // into the soil and stop short of the stone rim.
    c.mount(x, y, z, 0, scale, K => {
      K.add(
        lathe(
          [
            [0.94, 0],
            [0.94, 0.09],
            [0.82, 0.16],
            [0.85, 0.37],
            [0.98, 0.411],
            [0.98, 0.52],
            [0.84, 0.52],
            [0.81, 0.41],
          ],
          8
        ),
        SLATE,
        { tex: ['aged'] }
      );
      K.add(cyl(0.84, 0.84, 0.088, 8), [0x2a1d26, 0x493133], { p: [0, 0.37, 0] });
      for (const [r, h] of [
        [0.95, 0.064],
        [0.864, 0.345],
        [0.994, 0.46],
      ])
        K.add(cyl(r, r, 0.043, 8, true), GOLD, { p: [0, h, 0] });
      for (let j = 0; j < 8; j++) {
        const a = (j * TAU) / 8,
          d = R(0.43, 0.81);
        const stem = [sin(a) * d * 0.48, 0.52, cos(a) * d * 0.48];
        rod(K, [0, 0.69, 0], stem, 0.094, WOOD, 0.044);
        rod(K, stem, [sin(a + 0.24) * d, 0.393, cos(a + 0.24) * d], 0.052, WOOD, 0.016);
        rod(K, [0.85 * sin(a), 0.11, 0.85 * cos(a)], [0.87 * sin(a), 0.39, 0.87 * cos(a)], 0.036, GOLD, 0.058);
      }
    });
    petals(c, x, y, z, scale);
  }
  function finish() {
    if (blossoms.n) put(c.w, blossoms, 0, 0, 0, 0, false, bloomMat());
  }
  return { tree, finish };
}
