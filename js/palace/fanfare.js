// 04 · Two great folded trumpets above the herald's landing. Each is a
// continuous length of brass, from the little flared mouthpiece through
// two return bends to the rolled lip of the bell.
import { T, cyl, tor, sph } from '../gfx.js';
import { Kit, place, lathe } from '../props.js';
import {
  BOTH,
  GOLD,
  BRASS,
  LEAD,
  SLATE,
  ASH,
  BONE,
  WOOD,
  INK,
  PALE,
  bevel,
  stone,
  arch,
  lancet,
  needle,
  rib,
  rod,
  foil,
} from './stone.js';
import { colours, light } from './heraldry.js';
import { buckler } from './regiment.js';
import { tracery } from './bays.js';

const { PI, sin, cos } = Math;

function horn() {
  const k = new Kit();
  const path = [[0, 0, 0]];
  for (let i = 0; i <= 16; i++) {
    const a = (i * PI) / 16;
    path.push([3.133 + sin(a) * 0.342, 0.342 * (cos(a) - 1), 0]);
  }
  for (let i = 0; i <= 16; i++) {
    const a = (i * PI) / 16;
    path.push([1.092 - sin(a) * 0.342, 0.342 * (cos(a) - 3), 0]);
  }
  path.push([3.467, -1.368, 0]);
  rib(k, path, 0.094, GOLD, 0.097, 12);
  function fitting(x, y, r, l, c) {
    k.add(cyl(r, r, l, 14), c, { p: [x, y, 0], r: [0, 0, PI / 2] });
  }
  for (const y of [0, -0.684, -1.368]) {
    for (const x of [1.412, 2.691]) {
      fitting(x, y, 0.131, 0.258, BRASS);
      for (const j of BOTH) fitting(x + j * 0.118, y, 0.148, 0.037, GOLD);
    }
  }
  for (const x of [1.412, 2.691]) {
    rod(k, [x, 0, 0], [x, -1.368, 0], 0.036, BRASS);
    for (const y of [-0.342, -1.026]) {
      k.add(sph(0.094, 9), GOLD, { p: [x, y, 0] });
      k.add(tor(0.185, 0.027, 15), BRASS, { p: [x, y, 0] });
    }
  }
  k.add(
    lathe(
      [
        [0.137, -0.006],
        [0.188, 0.027],
        [0.177, 0.106],
        [0.111, 0.249],
        [0.082, 0.406],
      ],
      14
    ),
    BRASS,
    { r: [0, 0, -PI / 2] }
  );
  for (const x of [0.412, 0.536, 0.618]) fitting(x, 0, 0.127, 0.04, GOLD);
  // Hollow bell. Use different profiles for the bright turned face and
  // the very dark interior so the bore is legible from the bridge.
  function lip(profile, col) {
    k.add(lathe(profile, 32), col, { p: [0, -1.368, 0], r: [0, 0, -PI / 2], tex: ['worn'] });
  }
  lip(
    [
      [0.093, 3.421],
      [0.122, 3.919],
      [0.166, 4.325],
      [0.236, 4.58],
      [0.33, 4.816],
      [0.443, 5.012],
      [0.606, 5.18],
      [0.778, 5.304],
      [0.949, 5.383],
      [1.019, 5.427],
      [1.007, 5.456],
      [0.958, 5.487],
      [0.857, 5.427],
    ],
    GOLD
  );
  lip(
    [
      [0.857, 5.427],
      [0.712, 5.339],
      [0.519, 5.193],
      [0.374, 5.016],
      [0.266, 4.821],
      [0.165, 4.582],
      [0.109, 4.328],
    ],
    [0x281316, 0xce8138]
  );
  fitting(4.33, -1.368, 0.115, 0.01, INK);
  for (const [x, r, t] of [
    [3.453, 0.111, 0.028],
    [3.789, 0.116, 0.037],
    [4.416, 0.189, 0.041],
    [4.483, 0.211, 0.028],
    [5.04, 0.463, 0.035],
    [5.08, 0.499, 0.024],
    [5.444, 0.998, 0.076],
  ]) {
    k.add(tor(r, t, 24), BRASS, { p: [x, -1.368, 0], r: [0, PI / 2, 0] });
  }
  for (let j = 0; j < 12; j++) {
    const a = (PI * j) / 6;
    const b = (x, r) => [x, -1.368 + r * sin(a), r * cos(a)];
    rod(k, b(4.501, 0.219), b(4.816, 0.331), 0.019, BRASS, 0.044);
    rod(k, b(4.816, 0.331), b(5.016, 0.444), 0.044, BRASS, 0.021);
    k.add(sph(0.044, 8), BONE, { p: b(5.412, 0.971) });
  }
  return k;
}

function rack() {
  const k = new Kit();
  for (let j = 0; j < 3; j++)
    bevel(k, 0, j * 0.183, -0.19 * j, 11.961 - 0.38 * j, 0.187, 4.156 - 0.38 * j, 0.434, j === 2 ? ASH : SLATE);
  bevel(k, 0, 0.534, -0.68, 10.913, 0.542, 2.782, 0.215, LEAD);
  for (let i = -9; i <= 9; i++) {
    const x = i * 0.549;
    arch(k, x, 0.704, 0.744, 0.252, 0.266, 0.036, BRASS, 0.067, 6);
    lancet(k, x, 0.614, 0.732, 0.071, 0.264, PALE);
  }
  bevel(k, 0, 1.051, -0.594, 11.074, 0.164, 2.933, 0.219, PALE);
  // The canopy springs between two metal shoes sunk into the stone.
  for (const d of BOTH) {
    const x = d * 4.914;
    bevel(k, x, 1.174, -1.106, 1.401, 0.416, 1.669, 0.236, SLATE);
    for (let i = -1; i <= 1; i++) {
      const u = x + i * 0.262;
      k.add(cyl(0.138, 0.209, 4.696, 9), i ? ASH : LEAD, { p: [u, 3.781, -1.114], tex: ['ashlar'] });
      k.add(cyl(0.182, 0.15, 4.647, 9), BRASS, { p: [u, 3.774, -0.98] });
    }
    for (const h of [1.639, 2.219, 5.313, 5.608]) bevel(k, x, h, -1.069, 1.171, 0.206, 1.255, 0.222, BRASS);
    bevel(k, x, 5.802, -1.057, 1.305, 0.276, 1.396, 0.196, ASH);
    needle(k, x, 6.029, -1.046, 0.531, 4.136, LEAD);
    needle(k, x + d * 0.402, 5.98, -1.068, 0.32, 2.557, PALE);
  }
  for (const [z, r, half, rise, col] of [
    [-1.026, 0.437, 4.896, 5.763, SLATE],
    [-0.687, 0.169, 4.868, 5.791, ASH],
    [-0.549, 0.076, 4.872, 5.779, BRASS],
    [-1, 0.146, 4.261, 5.031, PALE],
    [-0.87, 0.055, 4.273, 5.044, GOLD],
  ])
    arch(k, 0, 5.932, z, half, rise, r, col, r * 1.158, 18);
  needle(k, 0, 11.41, -1.027, 0.427, 2.81, ASH);
  rod(k, [0, 10.417, -0.952], [0, 11.71, -0.952], 0.071, BRASS);
  tracery(k, 0, 9.383, -0.94, 1.374, 0.093, BRASS);
  foil(k, 0, 9.027, -0.924, 0.704, GOLD, 5, 0.062);
  return k;
}

function horns() {
  const k = new Kit();
  const stamp = buckler(),
    trumpet = horn();
  const cloth = colours(true, false);
  for (const d of BOTH) {
    // Cuffs below the two stays take the weight. The silk hangs from
    // a level bar, braced from the bore at two different heights.
    const m = place(0, 0, 0, 0, [d, 1, 1]).multiply(place(0.281, 4.697, -0.702, -0.439, 1, 0, 0.482));
    const at = (x, y, z = 0) => new T.Vector3(x, y, z).applyMatrix4(m).toArray();
    k.put(trumpet, m);
    const [x, h, z] = at(1.412, -1.368);
    bevel(k, x, 1.193, z, 0.658, 0.156, 0.653, 0.099, LEAD);
    rod(k, [x, 1.32, z], [x, h, z], 0.162, WOOD, 0.108, 10);
    for (const y of [1.44, h - 0.38, h - 0.153]) k.add(cyl(0.181, 0.218, 0.117, 10), BRASS, { p: [x, y, z] });
    rod(k, [x, 1.52, z], at(2.691, -1.368), 0.052, BRASS, 0.07);
    const silk = at(3.31, -1.368, 0.13);
    silk[1] = 4.342;
    const hook = place(...silk, -d * 0.439, [0.645, 0.495, 0.564]);
    k.put(cloth, hook);
    for (const t of BOTH) {
      const end = (x, y, z) => new T.Vector3(t * x, y, z).applyMatrix4(hook).toArray();
      // Secure the two loop ends as well as the crossbar. The outside
      // cuff is further up the diagonal, so cut each stay to length.
      rod(k, end(1.226, 0, 0), at(3.31 + d * t * 0.861, -1.368), 0.026, GOLD);
      const pin = end(0.39, 0.91, -0.11);
      rod(k, pin, at(3.31 + d * t * 0.27, -1.368), 0.021, BRASS);
      k.add(sph(0.051, 8), GOLD, { p: pin });
    }
    rod(k, [d * 0.138, 3.181, -0.707], at(0.241, 0), 0.061, BRASS);
    k.add(cyl(0.111, 0.151, 5.317, 10), WOOD, { p: [0.429 * d, 3.843, -0.913] });
    for (let j = 0; j < 3; j++)
      k.add(cyl(0.171, 0.178, 0.128, 10), BRASS, { p: [0.429 * d, 5.33 + j * 0.212, -0.911] });
    lancet(k, 0.429 * d, 6.163, -0.91, 0.24, 1.546, GOLD);
  }
  bevel(k, 0, 1.177, -0.937, 1.635, 0.261, 1.261, 0.192, BRASS);
  stone(k, 0, 2.771, -0.951, 0.92, 3.141, 0.719, LEAD, 0, 'plank');
  k.put(stamp, place(0, 3.868, -0.301, 0, 2.73));
  k.add(tor(1.226, 0.087, 32), BRASS, { p: [0, 4.034, -0.596] });
  for (let j = -3; j <= 3; j++) {
    const a = j * 0.259;
    const pt = r => [r * sin(a), 4.034 + r * cos(a), -0.628];
    rod(k, pt(1.208), pt(1.948), 0.061, GOLD, 0.014);
    k.add(sph(0.113, 10), BONE, { p: pt(1.672) });
  }
  return k;
}
export function signal(s, p) {
  const x = -5.445;
  s.model(p, 'Herald’s canopy', rack(), x, 0, 0, PI / 2);
  s.model(p, 'Ceremonial trumpets', horns(), x, 0, 0, PI / 2, true, s.sheen);
  s.block(p, x, 0, 11.985, 4.164, PI / 2, 7.846);
  for (const d of BOTH) light(s, p, -2.475, 0, d * 5.38, 0.913);
}
