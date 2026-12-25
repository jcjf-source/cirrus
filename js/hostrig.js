// The bones of the armoured creatures of light: the gladiator's (js/herorig.js), and what they have that he does not.
// Shared by js/host.js and tools/host.mjs.
import { BONES as HERO, FRAMES as BASE, SIZE, arm, flat } from './herorig.js';

export { SIZE };
export const BONES = { ...HERO },
  FRAMES = [...BASE];
const put = (names, frames) => names.forEach((n, i) => ((BONES[n] = FRAMES.length), FRAMES.push(frames[i])));
export const TORSO = SIZE.hip + SIZE.waist;
// each wing has two joints: at the shoulder blade, and where it folds. R is -x
export const WING = { root: [0.1, 0.4, -0.17], fold: [0.4, 0.62, -0.3] };
for (const [n, s] of [
  ['R', -1],
  ['L', 1],
])
  put(['wi' + n, 'wj' + n], [WING.root, WING.fold].map(([x, y, z]) => flat([s * x, TORSO + y, z])));
// the cloak in two halves; what the right hand holds; what the left arm carries
put(['cape', 'train'], [flat([0, TORSO + 0.5, -0.19]), flat([0, TORSO - 0.2, -0.3])]);
export const GEAR = [-0.72, 1.1, 0.6],
  SHIELD = [0.95, 1.1, 0.5];
put(['gear', 'shield'], [flat(GEAR), flat(SHIELD)]);
// a second pair of arms, lower down, held further out
export const LOW = { R: [-0.215, 0.27, -0.0], L: [0.215, 0.27, -0.0] };
for (const [n, s] of [
  ['R', -1],
  ['L', 1],
]) {
  const [, ua, la, ha] = arm(s, LOW[n], 1.05);
  put(['ua' + n + '2', 'la' + n + '2', 'ha' + n + '2'], [ua, la, ha]);
}
// and a second pair of wings under the first, for the Choirling
export const WING2 = { root: [0.085, 0.24, -0.165], fold: [0.42, 0.16, -0.3] };
for (const [n, s] of [
  ['R', -1],
  ['L', 1],
])
  put(['wk' + n, 'wl' + n], [WING2.root, WING2.fold].map(([x, y, z]) => flat([s * x, TORSO + y, z])));
// and a third above, for the Stained Seraph
export const WING3 = { root: [0.095, 0.52, -0.17], fold: [0.3, 0.8, -0.27] };
for (const [n, s] of [
  ['R', -1],
  ['L', 1],
])
  put(['wm' + n, 'wn' + n], [WING3.root, WING3.fold].map(([x, y, z]) => flat([s * x, TORSO + y, z])));
