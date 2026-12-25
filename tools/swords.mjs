// Sculpts the furniture of the greatswords: guards, grip, pommels and the ornaments of the better ones. js/sword.js forges the blades.
// The blade runs along +Y from y = 0, its edges along X.
import { sculpt, ell, cap, box, cyl, field } from './sculpt.mjs';
const { sin, cos, max, min, abs, hypot, atan2, PI } = Math;
const BRONZE = { color: [0x5c482a, 0x9a7c4e], metal: 1 },
  IRON = { color: [0x2b2a30, 0x55535a], metal: 1 },
  BLACK = { color: [0x23222b, 0x5a5864], metal: 1 },
  HIDE = { color: [0x30161a, 0x5a2a30] },
  CORD = { color: [0x2a1f18, 0x4d3b2b] };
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
  // Arena Slab: a plain bronze cross whose arms droop a little and end in points, and a nut for a pommel
  guard0: [
    part(
      [
        ell(0.078, 0.07, 0.054, { p: [0, 0, 0], ...BRONZE }),
        cap([0.04, 0.004, 0], [0.23, -0.012, 0], 0.034, 0.024, { ...BRONZE, k: 0.025, mirror: true }),
        field((x, y, z) => (abs(abs(x) - 0.262) * 0.8 + abs(y + 0.016) + abs(z) * 1.15 - 0.05) * 0.6, [-0.07, 0.04], { ...BRONZE, k: 0.008 }),
        ...[1, -1].map((s) => cap([0, 0.0, s * 0.045], [0, 0.0, s * 0.07], 0.022, 0.004, IRON)),
      ],
      300,
      0.0085,
      { wear: 0.7 },
    ),
    part(
      [
        field((x, y, z) => max(max(abs(x), abs(x) * 0.5 + abs(y + 0.72) * 0.866) - 0.056, abs(z) - 0.034), [-0.79, -0.65], BRONZE),
        cyl(0.024, 0.024, 0.2, 0.004, { p: [0, -0.72, 0], r: [PI / 2, 0, 0], sub: true }),
      ],
      100,
      0.008,
      { wear: 0.7 },
    ),
  ],
  // Crescent Reaver: two moons, one large and one small
  guard1: [
    part(
      [
        field(
          (x, y, z) =>
            max(hypot(hypot(x + 0.01, y - 0.15) - 0.205, max(0, abs(z) - 0.02)) - 0.027 * max(0.12, 1 - ((y + 0.055) / 0.3) ** 2), y - 0.225),
          [-0.1, 0.22],
          BRONZE,
        ),
        ell(0.09, 0.06, 0.056, { p: [0, -0.02, 0], ...BRONZE, k: 0.03 }),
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
            [0.036, 0.14, 0.033 * s],
            [0.012, 0.25, 0.035 * s],
            [0.042, 0.36, 0.035 * s],
            [0.014, 0.52, 0.034 * s],
            [0.0, 0.76, 0.032 * s],
          ],
          0.0105,
          BRONZE,
        ),
        ...curl(
          [
            [0.022, 0.19, 0.033 * s],
            [0.052, 0.225, 0.031 * s],
            [0.05, 0.3, 0.03 * s],
          ],
          0.008,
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
