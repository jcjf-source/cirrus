// Bones of the three common creatures, shared by tools/folk.mjs and js/foeparts.js. Each bone: [parent, x, y, z, yaw], in model space.
const petal = (a, r, y) => [0, Math.sin(a) * r, y, Math.cos(a) * r, a];
const wing = (s) => (p) => [p[0], p[1] * s, p[2], p[3]];
export const OUTER = [0.2, 0.4, 0.6, 0.8, 1].map((v) => (v * 2 - 0.2) * Math.PI), // the gap faces forward
  INNER = [0.25, 0.75, 1.25, 1.75].map((v) => v * Math.PI);
export const RIG = {
  // 0 core, 1-5 outer petals, 6-9 inner petals, 10 eye, 11 ring, 12-13 tail
  wisp: [
    [-1, 0, 0, 0],
    ...OUTER.map((a) => petal(a, 0.09, -0.27)),
    ...INNER.map((a) => petal(a, 0.07, -0.22)),
    [0, 0, 0.03, 0.02],
    [0, 0, 0.02, 0],
    [0, 0, -0.3, 0],
    [12, 0, -0.45, -0.06],
  ],
  // 0 torso, 1 head, 2 mask, 3-4 tail, 5 arms and book, 6-8 right wing, 9-11 left wing
  choir: [
    [-1, 0, 0.2, 0],
    [0, 0, 0.47, 0],
    [1, 0.19, 0.68, 0.07],
    [0, 0, 0.02, 0],
    [3, 0, -0.28, -0.04],
    [0, 0, 0.32, 0.04],
    ...[
      [0, 0.09, 0.36, -0.15],
      [6, 0.32, 0.55, -0.25],
      [7, 0.55, 0.6, -0.28],
    ].map(wing(1)),
    ...[
      [0, 0.09, 0.36, -0.15],
      [9, 0.32, 0.55, -0.25],
      [10, 0.55, 0.6, -0.28],
    ].map(wing(-1)),
  ],
  // 0 hips, 1 chest, 2 head, 3-4 spear arm, 5 spear, 6 other arm, 7 hem, 8 tabard, 9-10 cape, 11 the small hands
  votary: [
    [-1, 0, 1.05, 0],
    [0, 0, 1.25, 0],
    [1, 0, 1.8, 0],
    [1, -0.4, 1.6, 0],
    [3, -0.6, 1.3, 0.04],
    [4, -0.58, 1.27, 0.42],
    [1, 0.4, 1.6, 0],
    [0, 0, 0.8, 0],
    [7, 0, 0.95, 0.27],
    [1, 0, 1.64, -0.2],
    [9, 0, 0.95, -0.36],
    [1, 0, 1.36, 0.2],
  ],
};
