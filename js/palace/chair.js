// The original six treads, seat and arm sockets. The high chair in
// Explore has a second back: a fret of ivory struts like the branching
// points of an antler. Slivers of the dark recess show between them.
import { T, TAU, sph, cyl, tor } from '../gfx.js';
import { sheet } from '../props.js';
import { seat } from '../ivory_models.js';
import {
  BOTH,
  BONE,
  PALE,
  BRASS,
  GOLD,
  BLOOD,
  LEAD,
  INK,
  rod,
  rib,
  foil,
  lancet,
  surface,
  stone,
  bevel,
} from './stone.js';
const { PI, cos, sin } = Math;

// A tine has an oval, faintly fluted section normal to its centreline.
// Interleave the ends in depth instead of crossing flat ribbons in space.
function tine(k, d, points, colour, aspect = 0.86, n = 17, sides = 8) {
  const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x * d, y, z)));
  const { normals, binormals } = path.computeFrenetFrames(n, false);
  const P = [],
    I = [],
    UV = [],
    pt = new T.Vector3();
  for (let j = 0; j <= n; j++) {
    const t = j / n,
      at = path.getPointAt(t);
    const u = path.getUtoTmapping(t) * (points.length - 1),
      q = Math.min(points.length - 2, Math.floor(u));
    const r = points[q][3] + (points[q + 1][3] - points[q][3]) * (u - q);
    for (let i = 0; i < sides; i++) {
      const a = (i * TAU) / sides;
      const h = r * (i % 2 ? 0.941 : 1.025);
      pt.copy(at)
        .addScaledVector(normals[j], h * cos(a))
        .addScaledVector(binormals[j], h * aspect * sin(a));
      P.push(pt.x, pt.y, pt.z);
      UV.push((1 - cos(a)) / 2, t);
      if (!j) continue;
      const v = (j - 1) * sides + i,
        w = (j - 1) * sides + ((i + 1) % sides);
      I.push(v, w, v + sides, v + sides, w, w + sides);
    }
  }
  k.add(surface(P, I, UV), colour, { tex: ['vein'] });
}

function crest(k, d) {
  const stalk = [
    [1.947, 3.652, -1.189, 0.419],
    [1.967, 5.16, -1.352, 0.387],
    [2.238, 6.827, -1.519, 0.309],
    [2.103, 8.469, -1.634, 0.236],
    [1.556, 9.506, -1.721, 0.192],
    [0.48, 10.683, -1.664, 0.147],
    [-0.396, 11.645, -1.417, 0.081],
    [-0.483, 12.483, -1.085, 0.01],
  ];
  tine(k, d, stalk, [0x8d7c65, 0xfff7d6], 0.919, 27, 10);
  tine(
    k,
    d,
    stalk.map(([x, y, z, r]) => [x + 0.104 * r, y, z + 0.821 * r, 0.188 * r]),
    GOLD,
    0.729,
    19,
    6
  );
  for (let j = 0; j < 7; j++) {
    const f = j / 6,
      y = 3.968 + 4.96 * f;
    const x = 4.207 - 2.441 * f * f + 0.326 * sin(4.654 * f),
      turn = y + 3.156 - 0.334 * f;
    const z = -1.21 - 0.316 * f;
    const over = d * (j % 2 ? -0.197 : 0.197);
    const bow = [
      [-1.946 + 0.213 * f, y, -1.422, 0.142],
      [-0.657 + 0.072 * f, y + 0.827, z - 0.157 + over, 0.177],
      [0.477, y + 1.306, z - 0.136 + over, 0.214],
      [x * 0.671, turn - 0.996, z + 0.129, 0.199 - 0.039 * f],
      [x * 0.9, turn - 0.576, z + 0.246, 0.131],
      [x, turn - 0.041, z + 0.235, 0.069],
      [x - 0.056, turn + 0.659 - 0.137 * f, z + 0.458, 0.007],
    ];
    // The first two ties run behind the upholstery. Both pass back
    // through the side uprights before dividing into the visible forks.
    if (j < 2) for (let i = 0; i <= 2; i++) bow[i][2] -= j === 0 ? 0.655 : 0.39;
    tine(k, d, bow, j === 3 || j === 6 ? [0xc7b699, 0xfff6dc] : BONE, 0.931, 22);
    // A second, chased edge catches light at the split.
    tine(
      k,
      d,
      bow.slice(1).map(([u, v, w, r]) => [u - 0.393 * r, v + 0.433 * r, w + 0.707 * r, r * 0.227]),
      GOLD,
      0.887,
      13,
      5
    );
    const [u, v, w] = bow[3];
    tine(
      k,
      d,
      [
        [u, v, w, 0.139],
        [u + 0.216, v + 0.42, w + 0.064, 0.087],
        [u + 0.204, v + 0.795, w + 0.067, 0.034],
        [u + 0.088, v + 1.04, w + 0.072, 0.008],
      ],
      PALE,
      0.84,
      9,
      6
    );
  }
  for (const [y, x] of [
    [3.661, 3.578],
    [4.145, 4.014],
  ]) {
    tine(
      k,
      d,
      [
        [1.893, y, -1.211, 0.296],
        [2.682, y + 0.599, -0.855, 0.184],
        [x - 0.16, y + 0.726, -0.59, 0.086],
        [x, y + 1.246, -0.465, 0.011],
      ],
      BONE
    );
  }
}

function couchant(k, d) {
  // The arm terminates in a small, watchful carved head. Mask and tusks
  // are picked out against open space between the tips and the seat.
  const x = 1.931 * d;
  k.add(sph(0.467, 11), BONE, { p: [x, 4.456, 1.175], s: [1, 0.846, 1.117], tex: ['vein'] });
  k.add(sph(0.28, 8), PALE, { p: [x, 4.251, 1.482], s: [1.161, 0.841, 0.672], tex: ['vein'] });
  for (const f of BOTH) {
    const eye = x + f * 0.205;
    k.add(sph(0.114, 8), INK, { p: [eye, 4.491, 1.607], s: [1.122, 0.869, 0.781], r: [0, f * 0.46, f * 0.33] });
    k.add(sph(0.042, 7), GOLD, { p: [eye + 0.028 * f, 4.472, 1.678] });
    rib(
      k,
      [
        [x, 4.528, 1.631],
        [eye, 4.627, 1.593],
        [x + 0.378 * f, 4.706, 1.457],
      ],
      0.065,
      PALE,
      0.09,
      6
    );
    tine(
      k,
      1,
      [
        [x + f * 0.302, 4.568, 1.264, 0.159],
        [x + f * 0.561, 4.89, 1.118, 0.105],
        [x + f * 0.59, 5.284, 0.784, 0.004],
      ],
      BONE,
      0.86,
      8,
      7
    );
    tine(
      k,
      1,
      [
        [x + 0.211 * f, 4.197, 1.593, 0.088],
        [x + 0.247 * f, 3.992, 1.667, 0.065],
        [x + 0.322 * f, 3.841, 1.627, 0.004],
      ],
      GOLD,
      0.85,
      7,
      6
    );
    // Spread the weight over the corners of the top stair.
    for (let i = 0; i < 3; i++) {
      const a = 0.428 + 0.214 * i,
        b = 1.324 - 0.411 * i;
      tine(
        k,
        1,
        [
          [x + 0.14 * f, 4.359, 1.209, 0.147],
          [x + 0.321 * f, 3.145, 1.251, 0.114],
          [x + 0.38 * f, 2.037, b, 0.149],
          [x + a * f, 1.671, b + 0.14, 0.162],
          [x + f * (a + 0.193), 1.489, b + 0.271, 0.018],
        ],
        i === 0 ? BONE : PALE,
        0.83,
        12,
        6
      );
    }
  }
  lancet(k, x, 4.207, 1.701, 0.101, 0.447, GOLD, 0.185);
  for (let j = 0; j < 4; j++) {
    const z = 1.011 - 0.497 * j;
    tine(
      k,
      d,
      [
        [1.99, 3.996, z, 0.18],
        [2.361, 4.183, z - 0.33, 0.137],
        [2.523, 4.517, z - 0.49, 0.068],
        [2.739, 4.771, z - 0.513, 0.011],
      ],
      j % 2 ? PALE : BONE,
      0.811,
      10,
      7
    );
  }
}

function garniture(k) {
  // Round over the upholstered seat. A lower back pad leaves the
  // woven part of the chair open all the way through.
  k.add(
    sheet(18, 12, (u, v) => [
      (u - 0.5) * 3.791,
      3.613 + 0.174 * (sin(PI * u) * sin(PI * v)) ** 0.53,
      1.311 - 2.469 * v,
    ]),
    BLOOD,
    { tex: ['worn'] }
  );
  k.add(
    sheet(15, 14, (u, v) => [
      (u - 0.5) * (3.26 - 0.437 * v * v),
      3.481 + 1.983 * v + 0.336 * sin(PI * u) * v,
      -1.171 + 0.116 * sin(PI * u) * sin(PI * v),
    ]),
    BLOOD,
    { tex: ['worn'], two: true }
  );
  const top = Array.from({ length: 16 }, (_, j) => [
    (j / 15 - 0.5) * 2.823,
    5.464 + 0.336 * sin((j * PI) / 15),
    -1.149,
  ]);
  rib(k, top, 0.043, BRASS);
  for (let q = -2; q <= 2; q++)
    for (let j = 0; j < 3; j++) {
      const u = (q + 0.494 * (j % 2)) * 0.487;
      k.add(sph(0.045, 6), GOLD, { p: [u, 3.95 + j * 0.511, -1.115 + 0.1 * cos(u * 1.075)] });
    }
  bevel(k, 0, 1.545, 0.047, 4.007, 0.181, 2.747, 0.226, BRASS);
  stone(k, 0, 2.397, 1.235, 3.407, 1.336, 0.164, LEAD, 0, 'plank');
  for (const d of BOTH) {
    crest(k, d);
    couchant(k, d);
    for (const j of [-1, 1]) {
      const edge = 3.098 + j * 0.042;
      tine(
        k,
        d,
        [
          [0, edge, 1.296, 0.073],
          [0.667, edge - 0.214, 1.321, 0.059],
          [1.116, edge - 0.427, 1.356, 0.043],
          [1.506, edge - 0.068, 1.326, 0.01],
        ],
        j === 1 ? GOLD : BRASS,
        0.879,
        10,
        6
      );
    }
    for (const f of BOTH)
      tine(
        k,
        d,
        [
          [0.069, 3.016, 1.384, 0.099],
          [0.426, 2.612, 1.433, 0.079],
          [0.977, 2.292 + 0.274 * f, 1.479, 0.088],
          [1.489, 1.54, 1.476, 0.017],
        ],
        BONE,
        0.951,
        14,
        7
      );
    for (let j = 0; j < 6; j++) {
      const x = d * 1.47,
        z = 3.323 - j * 0.3199,
        y = 0.117 + 0.249 * j;
      k.add(cyl(0.068, 0.063, 0.194, 6), BRASS, { p: [x, y, z - 0.028] });
      rod(k, [x, y + 0.069, z + 0.016], [x + d * (3.68 - 0.443 * j), y + 0.069, z + 0.016], 0.023, PALE);
    }
    for (let j = 0; j < 5; j++) {
      const a = (j * PI) / 5;
      k.add(tor(0.114, 0.024, 9), BRASS, { p: [1.411 * d, 2.261 + 0.641 * sin(a), 1.313 - 0.169 * j] });
    }
  }
  foil(k, 0, 2.638, 1.428, 0.423, GOLD, 5, 0.047);
  // The last crossing is bound into a single, empty eye.
  k.add(tor(0.393, 0.063, 17), GOLD, { p: [0, 10.698, -1.429] });
  lancet(k, 0, 10.303, -1.419, 0.154, 0.743, BONE);
}

export const chair = () => seat(garniture);
