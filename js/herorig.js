// The gladiator's bones in the pose they were sculpted in. Shared by js/hero.js and tools/hero.mjs.
const { sin, cos, hypot } = Math;
const unit = (v) => {
  const l = hypot(...v) || 1;
  return v.map((q) => q / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const SIZE = {
  hip: 0.98,
  waist: 0.08,
  neck: 0.69,
  shR: [-0.295, 0.5, -0.01],
  shL: [0.3, 0.5, -0.01],
  arm: 0.3,
  fore: 0.28,
  palm: 0.082,
  thigh: 0.45,
  shin: 0.45,
  hipX: 0.105,
  ankle: 0.085,
};
const flat = (o) => ({ o, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }),
  add = (a, d, k) => a.map((v, i) => v + d[i] * k);

// an arm hangs along its own -Y and folds towards its own +Z
function arm(s) {
  const q = s < 0 ? SIZE.shR : SIZE.shL,
    o = [q[0], SIZE.hip + SIZE.waist + q[1], q[2]],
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
    y = SIZE.hip - 0.05;
  return [flat([x, y, 0]), flat([x, y - SIZE.thigh, 0]), flat([x, y - SIZE.thigh - SIZE.shin, 0])];
}
const H = SIZE.hip;
export const BONES = {};
export const FRAMES = [];
const put = (names, frames) => names.forEach((n, i) => ((BONES[n] = FRAMES.length), FRAMES.push(frames[i])));
put(['hips', 'torso', 'head'], [flat([0, H, 0]), flat([0, H + SIZE.waist, 0]), flat([0, H + SIZE.waist + SIZE.neck, 0])]);
put(['shR', 'uaR', 'laR', 'haR'], arm(-1));
put(['shL', 'uaL', 'laL', 'haL'], arm(1));
put(['thR', 'snR', 'ftR'], leg(-1));
put(['thL', 'snL', 'ftL'], leg(1));
put(['skR', 'skL'], [leg(-1)[0], leg(1)[0]]);
put(['front', 'back'], [flat([0, H - 0.02, 0.15]), flat([0, H - 0.02, -0.14])]);
// the ponytail hangs straight down from its tie
export const TAIL = { at: [0, 0.205, -0.15], n: 5, len: 0.15 };
const t0 = [0, H + SIZE.waist + SIZE.neck + TAIL.at[1], TAIL.at[2]];
for (let i = 0; i < TAIL.n; i++) put(['t' + i], [flat([t0[0], t0[1] - i * TAIL.len, t0[2]])]);
