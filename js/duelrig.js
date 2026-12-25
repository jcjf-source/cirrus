// The bones of the one who knelt, in the pose they were sculpted in. Shared by js/boss_duel.js and tools/boss_duel.mjs.
const { sin, cos, hypot } = Math;
const unit = (v) => {
  const l = hypot(...v) || 1;
  return v.map((q) => q / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const SIZE = {
  hip: 1.68,
  waist: 0.13,
  neck: 1.03,
  shX: 0.52,
  shY: 0.8,
  arm: 0.52,
  fore: 0.48,
  palm: 0.135,
  thigh: 0.78,
  shin: 0.77,
  hipX: 0.2,
  hipY: -0.08,
  ankle: 0.145,
};
const flat = (o) => ({ o, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }),
  add = (a, d, k) => a.map((v, i) => v + d[i] * k);

// an arm hangs along its own -Y and folds towards its own +Z
function arm(s) {
  const o = [s * SIZE.shX, SIZE.hip + SIZE.waist + SIZE.shY, 0],
    d = [s * sin(0.72), -cos(0.72), 0],
    y = d.map((v) => -v),
    want = [-s * 0.5, 0.1, 0.85],
    k = want[0] * y[0] + want[1] * y[1] + want[2] * y[2],
    z = unit(want.map((v, i) => v - y[i] * k)),
    x = cross(y, z),
    at = (l) => ({ o: add(o, d, l), x, y, z }),
    grip = at(SIZE.arm + SIZE.fore + SIZE.palm);
  // the hand: Y runs up the hilt, Z from the wrist to the knuckles
  return [at(0), at(0), at(SIZE.arm), { o: grip.o, y: z, z: d, x: cross(z, d) }];
}
function leg(s) {
  const x = s * SIZE.hipX,
    y = SIZE.hip + SIZE.hipY;
  return [flat([x, y, 0]), flat([x, y - SIZE.thigh, 0]), flat([x, y - SIZE.thigh - SIZE.shin, 0])];
}
const H = SIZE.hip,
  N = H + SIZE.waist + SIZE.neck;
export const BONES = {};
export const FRAMES = [];
const put = (names, frames) => names.forEach((n, i) => ((BONES[n] = FRAMES.length), FRAMES.push(frames[i])));
put(['hips', 'torso', 'head', 'helm'], [flat([0, H, 0]), flat([0, H + SIZE.waist, 0]), flat([0, N, 0]), flat([0, N, 0])]);
put(['shR', 'uaR', 'laR', 'haR'], arm(-1));
put(['shL', 'uaL', 'laL', 'haL'], arm(1));
put(['thR', 'snR', 'ftR'], leg(-1));
put(['thL', 'snL', 'ftL'], leg(1));
put(['skR', 'skL'], [leg(-1)[0], leg(1)[0]]);
put(['front', 'front2', 'back'], [flat([0, H - 0.04, 0.24]), flat([0, H - 0.5, 0.28]), flat([0, H - 0.04, -0.22])]);
