// The bones of the one who knelt, standing as he is painted in concept-art/bosses/turnaround_sorrel_cracked_champion.png, and where that
// painting lies on his sheet (art/boss/sorrel.webp, tools/sorrel.py). Shared by js/boss_duel.js and tools/boss_duel.mjs.
const { sin, cos, hypot } = Math;
const unit = (v) => {
  const l = hypot(...v) || 1;
  return v.map((q) => q / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  minus = (a, b) => a.map((v, i) => v - b[i]);

export const SIZE = {
  hip: 1.68,
  waist: 0.13,
  neck: 1.03,
  shX: 0.41,
  shY: 0.8,
  shZ: -0.06,
  arm: 0.485,
  fore: 0.466,
  palm: 0.135,
  thigh: 0.67,
  shin: 0.785,
  hipX: 0.2,
  hipY: -0.08,
  ankle: 0.145,
};

// the turnaround, as if it were 2000 pixels wide: K metres to a pixel, his soles on line 1045
export const K = 0.00375,
  FLOOR = 1045,
  MID = { front: 294.5, side: 728, back: 1576.5, sword: 1876 };
// a place in the painting to a place on the sheet: x + a, y + b, both times 1.36 / 2048
export const ART = 1.36 / 2048,
  // left edge and top of each box in the painting, then on the sheet
  BOX = { front: [60, 150, 0, 0], side: [640, 150, 640, 0], back: [1355, 150, 912, 0], hip: [640, 330, 1660, 1232], sword: [1772, 190, 1524, 0], plume: [575, 100, 1796, 260] };
export const onSheet = (box, px, py) => {
  const [l, t, x, y] = BOX[box];
  return [(px - l) * ART + x / 2048, (py - t) * ART + y / 2048];
};

const flat = (o) => ({ o, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] });
// an arm hangs along its own -Y and folds towards its own +Z
function arm(s) {
  const S = [s * SIZE.shX, SIZE.hip + SIZE.waist + SIZE.shY, SIZE.shZ],
    E = [s * 0.565, 2.15, -0.07],
    W = [s * 0.745, 1.745, 0.075],
    want = [-s * 0.5, 0.1, 0.85],
    frame = (o, y) => {
      const k = want[0] * y[0] + want[1] * y[1] + want[2] * y[2],
        z = unit(want.map((v, i) => v - y[i] * k));
      return { o, x: cross(y, z), y, z };
    },
    up = frame(S, unit(minus(S, E))),
    low = frame(E, unit(minus(E, W))),
    d = low.y.map((v) => -v);
  // the hand: Y runs up the hilt, Z from the wrist to the knuckles
  return [up, up, low, { o: W.map((v, i) => v + d[i] * SIZE.palm), y: low.z, z: d, x: cross(low.z, d) }];
}
const TURN = 0.35; // how far his feet are turned out
function leg(s) {
  const y = SIZE.hip + SIZE.hipY,
    hip = [s * SIZE.hipX, y, 0],
    a = 0.062,
    d = [s * sin(a), -cos(a), 0],
    down = (l) => hip.map((v, i) => v + d[i] * l),
    f = (o) => ({ o, y: d.map((v) => -v), z: [0, 0, 1], x: cross(d.map((v) => -v), [0, 0, 1]) }), // prettier-ignore
    foot = down(SIZE.thigh + SIZE.shin);
  return [f(hip), f(down(SIZE.thigh)), { o: foot, x: [cos(TURN), 0, -s * sin(TURN)], y: [0, 1, 0], z: [s * sin(TURN), 0, cos(TURN)] }];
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
put(['skR', 'skL'], [flat([-SIZE.hipX, H + SIZE.hipY, 0]), flat([SIZE.hipX, H + SIZE.hipY, 0])]);
put(['front', 'front2', 'back'], [flat([0, H - 0.04, 0.24]), flat([0, H - 0.5, 0.28]), flat([0, H - 0.04, -0.22])]);
// the plume: from where it is tied, in three lengths. In the helm's own measure
export const PLUME = [
  [0, 3.31, -0.05],
  [0, 3.33, -0.32],
  [0, 2.98, -0.42],
];
put(['plume', 'plume2', 'plume3'], PLUME.map(flat));
