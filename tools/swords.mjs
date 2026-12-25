// Sculpts the furniture of the greatswords: guards, grip, pommels and the ornaments of the better ones. js/sword.js forges the blades.
// The blade runs along +Y from y = 0, its edges along X.
import { sculpt, ell, cap, box, cyl, field } from './sculpt.mjs';
const { sin, cos, max, min, abs, hypot, atan2, PI } = Math;
const BRONZE = { color: [0x7d6033, 0xc7a263], metal: 1 },
  IRON = { color: [0x4a474a, 0x8a847e], metal: 1 },
  BLACK = { color: [0x23222b, 0x5a5864], metal: 1 },
  HIDE = { color: [0x43201f, 0x743c3a] },
  CORD = { color: [0x35261c, 0x5f4833] };
// a tapered curl through points
const curl = (P, r, o) =>
  P.slice(1).map((q, i) =>
    cap(P[i], q, r * (1 - i / (P.length - 1)) + 0.004, r * (1 - (i + 1) / (P.length - 1)) + 0.004, { k: 0.008, mirror: true, ...o }),
  );
const arc = (cx, cy, R, a0, a1, n = 6, z = 0) =>
  Array.from({ length: n + 1 }, (_, i) => [cx + R * cos(a0 + ((a1 - a0) * i) / n), cy + R * sin(a0 + ((a1 - a0) * i) / n), z]);
const part = (prims, tris, cell = 0.011, o = {}) => ({ prims, tris, cell, span: 0.75, ao: 0.9, ...o });

const grip = [
  // two hands' worth: dark red hide at the end, corded leather by the guard
  part(
    [
      field((x, y, z) => max(hypot(x, z) - 0.034 - 0.005 * abs(sin(y * 46 + atan2(x, z) * 0.5)), abs(y + 0.21) - 0.13), [-0.34, -0.08], CORD),
      field((x, y, z) => max(hypot(x, z) - 0.036 - 0.0025 * sin(y * 90 + atan2(x, z)), abs(y + 0.49) - 0.16), [-0.65, -0.33], HIDE),
    ],
    150,
    0.0085,
  ),
  part(
    [
      cyl(0.044, 0.05, 0.05, 0.01, { p: [0, -0.075, 0], ...BRONZE }),
      cyl(0.045, 0.045, 0.03, 0.01, { p: [0, -0.335, 0], ...BRONZE }),
      cyl(0.045, 0.045, 0.035, 0.01, { p: [0, -0.645, 0], ...BRONZE }),
    ],
    110,
    0.008,
    { wear: 0.6 },
  ),
];
sculpt('sword', {
  grip,
  // Arena Slab: a studded block of iron, and a nut for a pommel
  guard0: [
    part(
      [
        box(0.46, 0.13, 0.13, 0.012, { p: [0, 0.015, 0], ...IRON }),
        box(0.5, 0.03, 0.145, 0.008, { p: [0, 0.075, 0], ...IRON }),
        ...[-0.15, 0, 0.15].flatMap((x) => [1, -1].map((s) => cap([x, 0.012, s * 0.06], [x, 0.012, s * 0.1], 0.024, 0.003, IRON))),
        cap([0.22, 0.015, 0], [0.31, 0.015, 0], 0.03, 0.003, { ...IRON, mirror: true }),
      ],
      330,
      0.009,
      { wear: 1 },
    ),
    part(
      [
        field((x, y, z) => max(max(abs(x), abs(x) * 0.5 + abs(y + 0.72) * 0.866) - 0.062, abs(z) - 0.034), [-0.79, -0.65], IRON),
        cyl(0.026, 0.026, 0.2, 0.004, { p: [0, -0.72, 0], r: [PI / 2, 0, 0], sub: true }),
      ],
      100,
      0.008,
      { wear: 1 },
    ),
  ],
  // the chain that was round it when he took it down from the wall
  chains: [
    part(
      [
        field(
          (x, y, z) => {
            const lap = (y - 0.24) / 0.42,
              s = Math.floor(lap) % 2 ? -1 : 1,
              at = (Math.floor(lap) + 0.5) * 0.42 + 0.24 + s * (z > 0 ? 1 : -1) * x * 0.55,
              u = x * 42 + (z > 0 ? 0 : 1.5);
            const q = max(abs(x) - 0.262, abs(z) - 0.036); // the skin of the blade
            return max(hypot(max(0, abs(q) - 0.004), (y - at) * 0.88) - 0.011 - 0.0085 * abs(sin(u)), 0.43 - y, y - 1.17);
          },
          [0.2, 1.5],
          { color: [0x5a5654, 0xa19a92], metal: 1 },
        ),
      ],
      620,
      0.009,
      { wear: 0.5 },
    ),
  ],
  // Crescent Reaver: two moons, one large and one small
  guard1: [
    part(
      [
        field(
          (x, y, z) =>
            max(hypot(hypot(x + 0.02, y - 0.17) - 0.25, max(0, abs(z) - 0.03)) - 0.032 * max(0.12, 1 - ((y + 0.08) / 0.36) ** 2), y - 0.27),
          [-0.1, 0.26],
          BRONZE,
        ),
        ell(0.12, 0.07, 0.07, { p: [0, -0.02, 0], ...BRONZE, k: 0.03 }),
      ],
      230,
      0.011,
      { wear: 0.6 },
    ),
    part(
      [
        ...arc(0, 0.05, 0.13, -PI * 0.92, -PI * 0.08, 6)
          .slice(1)
          .map((q, i, a) => cap(i ? a[i - 1] : arc(0, 0.05, 0.13, -PI * 0.92, -PI * 0.08, 6)[0], q, 0.03, 0.03, { ...IRON, k: 0.01 })),
      ],
      90,
    ),
    part([field((x, y, z) => hypot(hypot(x, y + 0.75) - 0.055, max(0, abs(z) - 0.008)) - 0.02, [-0.82, -0.68], BRONZE)], 90, 0.009),
  ],
  // Thorned Flamberge: a cross of old bronze that opens into points, and vines that climb onto the blade
  guard2: [
    part(
      [
        ell(0.095, 0.082, 0.058, { p: [0, 0.0, 0], ...BRONZE }),
        cap([0.05, 0.0, 0], [0.24, 0.022, 0], 0.036, 0.023, { ...BRONZE, k: 0.03, mirror: true }),
        field((x, y, z) => (abs(abs(x) - 0.275) * 0.8 + abs(y - 0.028) + abs(z) * 1.15 - 0.062) * 0.6, [-0.03, 0.1], { ...BRONZE, k: 0.008 }),
        cap([0.29, 0.03, 0], [0.365, 0.05, 0], 0.018, 0.002, { ...BRONZE, k: 0.01, mirror: true }),
      ],
      330,
      0.0085,
      { wear: 0.7 },
    ),
    part(
      [1, -1].flatMap((s) => [
        ...curl(
          [
            [0.0, 0.05, 0.034 * s],
            [0.045, 0.14, 0.034 * s],
            [0.02, 0.25, 0.036 * s],
            [0.05, 0.36, 0.036 * s],
            [0.02, 0.5, 0.036 * s],
            [0.0, 0.7, 0.034 * s],
          ],
          0.013,
          BRONZE,
        ),
        ...curl(
          [
            [0.03, 0.19, 0.034 * s],
            [0.075, 0.22, 0.032 * s],
            [0.09, 0.29, 0.03 * s],
          ],
          0.0095,
          BRONZE,
        ),
      ]),
      420,
      0.0075,
    ),
    part(
      [
        field((x, y, z) => (abs(x) + abs(z) - 0.062 * (1 - abs(y + 0.735) / (y > -0.735 ? 0.085 : 0.15))) * 0.62, [-0.89, -0.65], BRONZE),
        ell(0.034, 0.02, 0.034, { p: [0, -0.672, 0], ...BRONZE, k: 0.01 }),
      ],
      80,
      0.0085,
      { wear: 0.8 },
    ),
  ],
  // rarity 2: thorns along the guard
  thorns: [
    part(
      [
        [0.1, 0.03, 0.02, 0.15, 0.135, 0.028],
        [0.17, 0.03, -0.01, 0.235, 0.12, -0.02],
        [0.1, -0.03, -0.02, 0.15, -0.12, -0.028],
        [0.18, -0.01, 0.01, 0.235, -0.09, 0.02],
      ].map((q) => cap(q.slice(0, 3), q.slice(3), 0.02, 0.002, { ...BRONZE, mirror: true })),
      150,
      0.0085,
    ),
  ],
  // rarity 3: a star of black thorns
  crown: [
    part(
      [
        ...curl(
          [
            [0.08, 0.02, 0],
            [0.24, 0.02, 0],
            [0.36, 0.09, 0],
            [0.42, 0.22, 0],
          ],
          0.042,
          BLACK,
        ),
        ...curl(
          [
            [0.08, -0.02, 0],
            [0.2, -0.07, 0],
            [0.3, -0.16, 0],
          ],
          0.034,
          BLACK,
        ),
        ...curl(
          [
            [0.09, 0.04, 0],
            [0.18, 0.13, 0],
            [0.21, 0.27, 0],
          ],
          0.034,
          BLACK,
        ),
      ],
      330,
      0.0095,
      { wear: 0.8 },
    ),
  ],
});
