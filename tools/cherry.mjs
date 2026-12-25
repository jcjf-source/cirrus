// The boughs of the cherry trees; their blossom is hung on them in js/cherry.js: node cherry.mjs  -> js/mesh/cherry.js
import { sculpt, cap } from './sculpt.mjs';
import { CHERRIES } from '../js/mesh/placetrees.js';

const { sin, cos, atan2 } = Math,
  BARK = [0x2c1b14, 0x6b4a38];
sculpt(
  'cherry',
  Object.fromEntries(
    CHERRIES.map(({ limbs }, i) => [
      'c' + i,
      [
        {
          cell: 0.036,
          tris: 760,
          span: 2.8,
          center: [0, 1.6, 0],
          prims: [
            // the bark winds round the trunk as it goes up
            ...limbs.map(([a, b, r0, r1]) =>
              cap(a, b, r0, r1, { k: r0 * 0.5, color: BARK, disp: (x, y, z) => sin(atan2(x - a[0], z - a[2]) * 5 + y * 7) * r1 * 0.14 }),
            ),
            ...[0, 1, 2, 3, 4].map((j) => cap([0, 0.2, 0], [sin(j * 1.3 + i) * 0.46, -0.1, cos(j * 1.3 + i) * 0.46], 0.13, 0.04, { k: 0.1, color: BARK })),
          ],
        },
      ],
    ]),
  ),
);
