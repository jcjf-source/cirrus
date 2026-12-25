// Sculpts the furniture of the greatswords: guards, grip, pommels and the ornaments of the better ones. js/sword.js forges the blades.
// The blade runs along +Y from y = 0, its edges along X.
import { sculpt, sphere, ell, cap, box, tor, cyl, poly, field } from './sculpt.mjs';
const { sin, cos, max, min, abs, hypot, atan2, PI } = Math;
const GOLD = [0xb87a2e, 0xffe39a],
  STEEL = [0x4a4478, 0xb9b2ec],
  DARK = [0x1f1840, 0x4a3d86],
  WRAP = [0x5e1f45, 0xb04a78];
// a tapered curl through points
const curl = (P, r, o) =>
  P.slice(1).map((q, i) =>
    cap(P[i], q, r * (1 - i / (P.length - 1)) + 0.004, r * (1 - (i + 1) / (P.length - 1)) + 0.004, { k: 0.008, mirror: true, ...o }),
  );
const arc = (cx, cy, R, a0, a1, n = 6, z = 0) =>
  Array.from({ length: n + 1 }, (_, i) => [cx + R * cos(a0 + ((a1 - a0) * i) / n), cy + R * sin(a0 + ((a1 - a0) * i) / n), z]);
const part = (prims, tris, cell = 0.011, o = {}) => ({ prims, tris, cell, span: 0.75, ao: 0.9, ...o });

const grip = [
  part(
    [
      field(
        (x, y, z) => max(hypot(x, z) - 0.037 - 0.0065 * abs(sin(y * 42 + atan2(x, z) * 0.5)) - 0.005 * cos((y + 0.36) * 9), abs(y + 0.36) - 0.3),
        [-0.66, -0.06],
        { color: WRAP },
      ),
    ],
    150,
    0.0085,
  ),
  part(
    [
      cyl(0.052, 0.06, 0.06, 0.012, { p: [0, -0.085, 0], color: GOLD }),
      tor(0.046, 0.013, { p: [0, -0.31, 0], color: GOLD }),
      tor(0.046, 0.013, { p: [0, -0.645, 0], color: GOLD }),
    ],
    110,
    0.008,
  ),
];
sculpt('sword', {
  grip,
  // Arena Slab: a hewn crossbar with bevelled ends
  guard0: [
    part(
      [
        box(0.42, 0.1, 0.115, 0.02, { p: [0, 0.0, 0], color: STEEL }),
        box(0.13, 0.15, 0.13, 0.018, { p: [0.235, 0.03, 0], r: [0, 0, 0.42], color: STEEL, mirror: true }),
        box(0.32, 0.03, 0.3, 0.004, { p: [0, 0.0, 0.0], sub: true, k: 0.01 }),
      ],
      150,
    ),
    part(
      [
        box(0.16, 0.16, 0.19, 0.03, { p: [0, 0.02, 0], r: [0, 0, PI / 4], color: GOLD }),
        sphere(0.055, { p: [0, 0.02, 0.1], sub: true }),
        sphere(0.055, { p: [0, 0.02, -0.1], sub: true }),
        box(0.035, 0.21, 0.14, 0.01, { p: [0.3, 0.065, 0], r: [0, 0, 0.42], color: GOLD, mirror: true }),
      ],
      170,
    ),
    part([cyl(0.07, 0.05, 0.1, 0.012, { p: [0, -0.71, 0], color: STEEL }), sphere(0.042, { p: [0, -0.77, 0], color: GOLD, k: 0.01 })], 60),
  ],
  // Crescent Reaver: two moons, one large and one small
  guard1: [
    part(
      [
        field(
          (x, y, z) =>
            max(hypot(hypot(x + 0.02, y - 0.17) - 0.25, max(0, abs(z) - 0.03)) - 0.032 * max(0.12, 1 - ((y + 0.08) / 0.36) ** 2), y - 0.27),
          [-0.1, 0.26],
          { color: GOLD },
        ),
        ell(0.12, 0.07, 0.085, { p: [0, -0.02, 0], color: GOLD, k: 0.03 }),
      ],
      230,
    ),
    part(
      [
        ...arc(0, 0.05, 0.13, -PI * 0.92, -PI * 0.08, 6)
          .slice(1)
          .map((q, i, a) => cap(i ? a[i - 1] : arc(0, 0.05, 0.13, -PI * 0.92, -PI * 0.08, 6)[0], q, 0.03, 0.03, { color: STEEL, k: 0.01 })),
      ],
      90,
    ),
    part([field((x, y, z) => hypot(hypot(x, y + 0.75) - 0.055, max(0, abs(z) - 0.008)) - 0.02, [-0.82, -0.68], { color: GOLD })], 90, 0.009),
  ],
  // Thorned Flamberge: a bramble that has grown around the hilt
  guard2: [
    part(
      [
        ell(0.13, 0.075, 0.09, { p: [0, 0, 0], color: DARK }),
        ...curl(
          [
            [0.06, -0.01, 0.02],
            [0.2, -0.05, 0.03],
            [0.33, 0.0, 0],
            [0.38, 0.1, -0.02],
            [0.33, 0.19, 0],
          ],
          0.05,
          { color: [0x2c2360, 0x7f70d0] },
        ),
        ...curl(
          [
            [0.05, 0.03, -0.02],
            [0.15, 0.09, -0.03],
            [0.2, 0.2, 0],
            [0.16, 0.31, 0.02],
          ],
          0.04,
          { color: [0x2c2360, 0x7f70d0] },
        ),
      ],
      230,
    ),
    part(
      [
        [0.19, -0.05, 0.02, 0.22, -0.17, 0.05],
        [0.33, -0.01, 0, 0.44, -0.06, 0.02],
        [0.38, 0.1, -0.01, 0.49, 0.14, -0.03],
        [0.18, 0.15, -0.01, 0.29, 0.2, 0.03],
      ].map((q) => cap(q.slice(0, 3), q.slice(3), 0.026, 0.002, { color: GOLD, mirror: true })),
      130,
      0.0085,
    ),
    part(
      [
        ell(0.05, 0.075, 0.05, { p: [0, -0.72, 0], color: GOLD, disp: (x, y, z) => 0.008 * cos(atan2(x, z) * 5) }),
        cap([0, -0.77, 0], [0, -0.86, 0], 0.025, 0.002, { color: GOLD, k: 0.02 }),
      ],
      80,
      0.009,
    ),
  ],
  // rarity 1: a collar of prongs around the blade's root
  fine: [
    part(
      [0.0, 1].flatMap((i) => [
        cap([0.07 + i * 0.07, 0.03, 0.05], [0.05 + i * 0.075, 0.24 - i * 0.07, 0.062], 0.02, 0.004, { color: STEEL, mirror: true }),
        cap([0.07 + i * 0.07, 0.03, -0.05], [0.05 + i * 0.075, 0.24 - i * 0.07, -0.062], 0.02, 0.004, { color: STEEL, mirror: true }),
      ]),
      130,
      0.0085,
    ),
  ],
  // rarity 2: gilded wings folded along the guard
  wings: [
    part(
      [0, 1, 2].map((i) =>
        poly(
          [
            [0.08, 0.0],
            [0.3 + i * 0.07, 0.06 + i * -0.0],
            [0.5 - i * 0.03, 0.26 - i * 0.13],
            [0.33 - i * 0.01, 0.2 - i * 0.12],
            [0.1, 0.12 - i * 0.05],
          ],
          0.075 - i * 0.012,
          0.004,
          0.03,
          { p: [0, 0.01 + i * 0.012, 0], color: GOLD, mirror: true, k: 0 },
        ),
      ),
      240,
      0.0095,
    ),
  ],
  // rarity 3: a broken halo and a crown of long horns
  crown: [
    part(
      [
        ...curl(
          [
            [0.1, 0.02, 0],
            [0.3, 0.0, 0],
            [0.47, 0.1, 0],
            [0.55, 0.27, 0],
            [0.52, 0.46, 0],
          ],
          0.05,
          { color: GOLD },
        ),
        ...curl(
          [
            [0.14, 0.05, 0],
            [0.28, 0.12, 0],
            [0.36, 0.25, 0],
            [0.33, 0.42, 0],
          ],
          0.036,
          { color: GOLD },
        ),
        ...curl(
          [
            [0.12, -0.02, 0],
            [0.24, -0.1, 0],
            [0.38, -0.11, 0],
            [0.48, -0.04, 0],
          ],
          0.034,
          { color: GOLD },
        ),
      ],
      330,
      0.0095,
    ),
  ],
});
