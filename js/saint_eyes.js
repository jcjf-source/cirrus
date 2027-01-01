// Where Aurelienne's other eyes open once her mask is gone: three in each wing. tools/unmasked.mjs sculpts them and js/bossmodel.js hangs
// them from her bones, so both read the same list. Her left side; the right is mirrored.
export const WING = [
  [0.2, 3.05, -0.2, 0.82],
  [0.2, 3.47, -0.22, 0.86],
  [0.17, 3.8, -0.2, 0.84],
];
export const FIRST = 31; // the first of their bones, after all of hers
// how far out and down from where a wing leaves her back, in wing lengths; half its width; how it is turned; whether the outer half carries it
const SPOTS = [
  [0.98, 0.1, 0.215, -0.2, 1],
  [1.52, 0.12, 0.155, -0.1, 1],
  [0.52, -0.04, 0.14, -0.35, 0],
];
export const EYES = WING.flatMap(([x, y, z, s], wing) => SPOTS.map(([a, b, w, turn, tip]) => ({ wing, tip, at: [x + a * s, y + b * s, z + 0.16 * s], w: w * s * (wing > 1 ? 0.82 : 0.95), turn })));
