// 08 · The two reveals are on opposite sides of the leaf sweep. The
// roof inside is higher than the moving stiles, even beside each jamb.
import { cyl, tor } from '../gfx.js';
import { Kit, place } from '../props.js';
import {
  BOTH,
  INK,
  LEAD,
  SLATE,
  ASH,
  PALE,
  BRASS,
  GOLD,
  stone,
  arch,
  needle,
  lintel,
  bevel,
  foil,
  rod,
  lancet,
  rib,
  surface,
} from './stone.js';
import { spandrel } from './vault.js';
import { tracery } from './bays.js';

const { PI, sin, cos } = Math;
export const towerOffset = 11.133;
export const towerScale = (15 - towerOffset) / 4;

// The dark glass stands behind the opening. The mullions and the
// trefoils cast their own shadows into the recess even on an oblique view.
function lancetWindow(k, base, head, half, z, ornate) {
  const spring = head - half * 1.607,
    height = spring - base;
  spandrel(k, 0, spring, z, half, head - spring, head + 0.407, 0.51, SLATE, 11);
  stone(k, 0, (base + head) / 2, z - 0.474, 2 * half + 0.265, head - base, 0.113, INK);
  const front = z + 0.311;
  arch(k, 0, spring, front, half, head - spring, 0.133, ASH, 0.24, ornate ? 10 : 7);
  if (ornate) {
    arch(k, 0, spring, front + 0.104, half + 0.199, head - spring + 0.243, 0.066, PALE, 0.109);
    arch(k, 0, spring, front - 0.177, half - 0.176, head - spring - 0.277, 0.076, BRASS, 0.127);
  }
  for (const d of BOTH) {
    const u = half * d,
      x = u * 0.435,
      y = spring - 0.13;
    arch(k, x, y, z + 0.004, half * 0.422, half * 0.803, 0.092, ASH, 0.171, ornate ? 8 : 4);
    if (!ornate) {
      stone(k, u, base + height / 2, front, 0.316, height, 0.476, ASH);
      continue;
    }
    stone(k, u, base + height / 2, z, 0.34, height, 0.734, SLATE, 0, 'blocks');
    k.add(cyl(0.129, 0.166, height, 8), PALE, { p: [u, base + height / 2, front] });
    k.add(cyl(0.196, 0.153, 0.245, 8), BRASS, { p: [u, spring - 0.073, front] });
    rod(k, [0.835 * u, base, z + 0.018], [0.835 * u, y, z + 0.018], 0.076, BRASS);
    for (const f of BOTH) {
      const a = x + f * half * 0.197;
      arch(k, a, y - 0.227, z - 0.15, half * 0.177, half * 0.337, 0.048, ASH, 0.052, 6);
      lancet(k, a, y - 0.806, z - 0.165, 0.06, 0.69, BRASS, 0.351);
    }
    rod(k, [x, base, z - 0.193], [x, y + 0.146, z - 0.193], 0.057, SLATE);
    rod(k, [0, base + 0.414, z - 0.238], [u, base + 0.414, z - 0.238], 0.044, SLATE);
  }
  if (ornate) foil(k, 0, spring + half * 0.736, z + 0.034, half * 0.331, PALE, 4, 0.067);
  stone(k, 0, base + height / 2, z + 0.035, 0.157, height, 0.256, ASH);
  stone(k, 0, base, z + 0.103, 2 * half + 0.804, 0.21, 0.904, PALE);
}

function balusters(k, width, n, y, z, h, open) {
  const pitch = width / n;
  if (!open) stone(k, 0, y + h / 2, z - 0.125, width, h, 0.21, LEAD, 0, 'blocks');
  for (let j = 0; j < n; j++) {
    const x = (j - (n - 1) / 2) * pitch;
    arch(k, x, y + h * 0.409, z, 0.467 * pitch, h * 0.559, 0.077, ASH, 0.126, 5);
    stone(k, x - pitch / 2, y + h * 0.196, z, 0.144, h * 0.511, 0.196, ASH);
  }
  stone(k, width / 2, y + h * 0.19, z, 0.157, h * 0.502, 0.194, ASH);
  stone(k, 0, y + h, z, width + 0.281, 0.144, 0.333, PALE);
}

function towerWall(fine) {
  const k = new Kit();
  const lo = 4.119,
    hi = 3.829;
  for (const d of BOTH) {
    const x = d * 2.704;
    stone(k, x, 5.978, lo, 1.756, 9.437, 0.663, SLATE, 0, 'blocks');
    stone(k, x, 16.095, hi, 2.207, 5.631, 0.707, SLATE, 0, 'blocks');
    stone(k, x, 5.97, 4.384, 0.77, 9.748, 0.526, LEAD, 0, 'ashlar');
    stone(k, x, 14.147, 4.049, 0.67, 6.8, 0.69, LEAD, 0, 'blocks');
    stone(k, x, 4.117, 4.562, 0.892, 5.836, 0.667, SLATE, 0, 'blocks');
    if (!fine) {
      for (const y of [1.73, 3.579, 6.884, 10.779, 12.959]) stone(k, x, y + 0.078, 4.355, 1.024, 0.156, 0.962, ASH);
      for (const y of [7.071, 12.898]) k.add(cyl(0, 0.412, 3.287, 5), SLATE, { p: [x, y + 1.643, 4.431] });
      continue;
    }
    for (const y of [1.73, 3.579, 6.884, 10.779, 12.959]) bevel(k, x, y, 4.355, 1.024, 0.156, 0.962, 0.139, ASH);

    for (const f of BOTH) k.add(cyl(0.091, 0.146, 3.692, 7), ASH, { p: [x + f * 0.321, 5.299, 4.754] });
    arch(k, x, 5.774, 4.871, 0.317, 0.77, 0.066, PALE, 0.081, 6);
    lancet(k, x, 4.054, 4.873, 0.114, 1.723, BRASS);
    for (const f of BOTH) rod(k, [x + f * 0.334, 13.491, 4.423], [x + f * 0.334, 16.644, 4.423], 0.083, ASH);
    arch(k, x, 16.646, 4.445, 0.341, 1.258, 0.077, ASH, 0.127, 7);
    needle(k, x, 7.071, 4.501, 0.411, 3.447, SLATE);
    needle(k, x, 12.898, 4.381, 0.379, 3.091);
  }
  lancetWindow(k, 3.727, 10.019, 1.71, lo, fine);
  lancetWindow(k, 13.396, 18.364, 1.524, hi, fine);
  if (fine) {
    balusters(k, 4.731, 5, 1.521, 4.39, 1.768, false);
    balusters(k, 5.132, 6, 11.154, 4.289, 1.293, false);
    balusters(k, 5.661, 6, 19.177, 3.986, 1.12, true);
  } else {
    for (let i = -3; i <= 3; i++) stone(k, i * 0.944, 19.737, 3.986, 0.168, 1.12, 0.196, ASH);
    stone(k, 0, 20.297, 3.986, 5.942, 0.144, 0.333, PALE);
  }
  return k;
}

export function gateTower(quality = 2) {
  const k = new Kit();
  if (quality === 0) {
    stone(k, 0, 6.42, 0, 7.771, 12.84, 9.031, SLATE, 0, 'blocks');
    stone(k, 0, 15.974, 0, 7.106, 6.452, 8.216, SLATE, 0, 'blocks');
    for (const d of BOTH) {
      for (const [y, h, z] of [
        [6.828, 6.271, 4.546],
        [15.949, 4.972, 4.15],
      ]) {
        stone(k, 0, y, d * z, 3.375, h, 0.105, LEAD);
        arch(k, 0, y + 0.817, d * z, 1.641, h / 2 - 0.742, 0.226, ASH, 0.251, 6);
      }
      for (const t of BOTH) k.add(cyl(0, 0.667, 3.351, 5), ASH, { p: [d * 2.993, 20.327, t * 3.813] });
    }
    for (const y of [0.332, 3.613, 10.938, 12.914, 19.022]) stone(k, 0, y, 0, 7.943, 0.368, 9.382, ASH);
    return k;
  }
  // The heavy parts of the two towers are separated by a recessed
  // storey. Keep the true size of the base through all four mitres.
  bevel(k, 0, 0, 0, 8, 0.561, 10, 1.079, SLATE);
  bevel(k, 0, 0.553, 0, 7.79, 0.331, 9.796, 1.012, PALE);
  bevel(k, 0, 0.834, 0, 7.217, 2.788, 8.634, 0.872, SLATE);
  stone(k, 0, 10.229, 0, 5.662, 13.981, 6.492, LEAD, 0, 'blocks');
  bevel(k, 0, 10.454, 0, 7.427, 2.732, 8.694, 1.083, SLATE);
  bevel(k, 0, 18.639, 0, 7.356, 0.548, 8.46, 0.651, SLATE);
  for (const [y, w, c] of [
    [1.306, 7.83, ASH],
    [3.417, 7.75, PALE],
    [10.684, 7.87, ASH],
    [12.576, 7.88, PALE],
    [12.904, 7.786, BRASS],
    [18.741, 7.627, PALE],
    [19.015, 7.562, BRASS],
  ])
    bevel(k, 0, y, 0, w, 0.265, w + 1.81, 0.939, c);
  // From the upper walk the crown is a leaded watch platform. A
  // weathered access hatch is laid between two standing seams.
  bevel(k, 0, 19.263, 0, 6.843, 0.106, 7.972, 0.624, LEAD);
  for (let i = -2; i <= 2; i++) {
    const x = 1.277 * i;
    stone(k, x, 19.365, 0, 1.252, 0.038, 7.403, SLATE, 0, 'vein');
    stone(k, x - 0.635, 19.388, 0, 0.042, 0.091, 7.399, LEAD);
  }
  bevel(k, 0.639, 19.38, 1.416, 2.368, 0.107, 2.814, 0.145, LEAD);
  for (let j = 0; j < 6; j++) stone(k, 0.639 + (j - 2.5) * 0.331, 19.487, 1.42, 0.311, 0.037, 2.43, ASH, 0, 'plank');
  for (const t of BOTH) stone(k, 0.639, 19.504, 1.42 + t * 0.868, 2.304, 0.069, 0.133, BRASS);
  k.add(tor(0.201, 0.043, 10), GOLD, { p: [1.283, 19.536, 1.446], r: [-PI / 2, 0, 0] });
  const wall = towerWall(quality > 1);
  for (const d of BOTH) {
    k.put(wall, place(0, 0, 0, d > 0 ? 0 : PI));
    k.put(wall, place(0, 0, 0, (d * PI) / 2, [1.173, 1, 0.8]));
    for (const f of BOTH) {
      const x = d * 3.123,
        z = f * 3.871;
      stone(k, x, 9.962, z, 0.842, 17.988, 0.965, SLATE, 0, 'ashlar');
      k.add(cyl(0.331, 0.388, 17.782, 8), ASH, { p: [x * 1.087, 10.131, z * 1.042], tex: ['vein'] });
      for (const y of [3.448, 10.745, 12.689, 18.853]) bevel(k, x, y, z, 1.133, 0.262, 1.266, 0.169, PALE);
      needle(k, x, 18.91, z, 0.613, 3.09, SLATE);
    }
  }
  return k;
}

// Above the opening, a pierced quatrefoil draws the eye up to the
// parapet. The cross on the outer gable is aligned with the carpet.
function gable(k, rich) {
  const half = 7.428,
    z = 4.469,
    summit = 19.148;
  const peak = x => summit - 1.084 * Math.abs(x);
  // Put masonry only between the pointed arch and the coping, leaving
  // the actual gate aperture clear all the way to its apex.
  for (const d of BOTH) {
    const from = [d * half, peak(half), z],
      to = [0, summit, z];
    lintel(k, from, to, 0.417, 0.512, ASH);
    rod(k, [from[0], from[1], z + 0.227], [0, summit, z + 0.227], 0.072, PALE);
    rod(k, [from[0], from[1] - 0.241, z + 0.164], [0, summit - 0.242, z + 0.164], 0.061, BRASS);
    for (let j = 1; j < 14; j++) {
      const x = 0.486 * j,
        y = peak(x);
      if (j % 3 === 2) lancet(k, d * x, y - 0.039, z, 0.134, j % 2 ? 0.946 : 0.774, PALE);
      else rod(k, [d * x, y + 0.076, z], [d * (x + 0.094), y + 0.447, z], 0.092, ASH, 0.031);
    }
    const scroll = [
      [0.234, 18.731],
      [0.217, 18.434],
      [0.492, 18.014],
      [1.281, 17.384],
      [1.554, 16.853],
      [1.189, 16.659],
      [1.002, 16.785],
      [1.191, 17.036],
      [1.286, 16.941],
    ];
    rib(
      k,
      scroll.map(([u, v]) => [d * u, v, z + 0.158]),
      0.084,
      rich ? BRASS : ASH
    );
    const tendril = [
      [0.682, 16.686],
      [1.27, 16.342],
      [1.83, 16.079],
      [2.273, 16.102],
      [2.284, 16.343],
      [2.067, 16.385],
    ];
    rib(
      k,
      tendril.map(([u, v]) => [d * u, v, z + 0.097]),
      0.063,
      PALE
    );
  }
  // Solid backing to the rose, set back behind the lace.
  const tri = surface([-2.777, 15.872, 0, 2.777, 15.872, 0, 0, 18.866, 0], [0, 1, 2], [0, 0, 1, 0, 0.5, 1]);
  k.add(tri, LEAD, { p: [0, 0, z - 0.281], tex: ['ashlar'], two: true });
  k.add(cyl(0.947, 0.934, 0.427, 24), LEAD, { p: [0, 17.339, z - 0.161], r: [PI / 2, 0, 0] });
  foil(k, 0, 17.339, z + 0.101, 0.858, rich ? GOLD : PALE, 4, 0.091);
  foil(k, 0, 17.339, z + 0.167, 0.603, rich ? BRASS : ASH, 6, 0.042);
  k.add(tor(0.196, 0.056, 15), GOLD, { p: [0, 17.339, z + 0.255] });
  for (let j = 0; j < 12; j++) {
    const a = (PI * j) / 6;
    const at = t => [t * sin(a), 17.339 + t * cos(a), z + 0.146];
    rod(k, at(0.625), at(0.888), 0.04, BRASS, 0.049);
  }
  stone(k, 0, 19.66, z, 0.178, 1.622, 0.198, PALE);
  stone(k, 0, 19.89, z, 0.813, 0.137, 0.221, PALE);
  lancet(k, 0, 20.283, z, 0.154, 0.53, GOLD);
}

function relief(rich) {
  const k = new Kit();
  // Outside the 7 m sweep on the reverse, outside the 20 cm face
  // thickness on the approach. Vary the depth, never the clear opening.
  const start = rich ? 4.161 : 3.251,
    span = 4.882 - start;
  spandrel(k, 0, 8.1, start + span * 0.342, 7.21, 7.242, 16.738, span * 0.675, SLATE, 23);
  for (let i = 0; i < 4; i++) {
    const t = i / 3,
      half = 7.158 + t * 0.851,
      z = start + span * (0.139 + 0.657 * t);
    const col = [ASH, LEAD, ASH, PALE][i],
      r = i === 2 ? 0.176 : 0.149;
    arch(k, 0, 8.1, z, half, 7.061 + 0.829 * t, r, col, Math.min(0.251, span * 0.154), 21);
    if (i % 2) arch(k, 0, 8.1, z + 0.095, half - 0.154, 6.899 + 0.829 * t, 0.055, rich ? GOLD : BRASS, 0.069, 20);
    for (const d of BOTH) {
      const x = d * half;
      k.add(cyl(r, r + 0.032, 8.101, 9), col, { p: [x, 4.053, z], tex: ['vein'] });
      k.add(cyl(0.211, 0.246, 1.636, 8), col, { p: [x, 0.823, z] });
      k.add(cyl(0.251, 0.221, 0.383, 8), ASH, { p: [x, 7.917, z] });
      for (const y of [0.271, 1.623, 1.852, 7.436, 7.717, 8.134])
        k.add(cyl(0.229, 0.244, 0.088, 8), i % 2 ? ASH : BRASS, { p: [x, y, z] });
    }
  }
  for (const d of BOTH) {
    stone(k, d * 7.579, 4.071, start + span * 0.387, 0.914, 8.129, span * 0.704, SLATE, 0, 'ashlar');
    for (let j = 0; j < 3; j++) {
      const x = d * (6.791 - 0.897 * j),
        y = 11.379 + j * 0.987,
        h = 16.374 - y;
      const z = 4.363;
      stone(k, x, y + h / 2, z, 0.842, h, 0.224, LEAD, 0, 'blocks');
      arch(k, x, 15.334, z + 0.097, 0.356, 0.861, 0.073, ASH, 0.112, 6);
      for (const e of BOTH) rod(k, [x + e * 0.354, y, z + 0.087], [x + e * 0.354, 15.411, z + 0.087], 0.061, ASH);
      if (j < 2) tracery(k, x, 14.819, z + 0.193, 0.314, 0.047);
    }
    for (const y of [1.436, 7.834, 10.772, 16.347]) bevel(k, d * 7.665, y, 4.548, 1.234, 0.213, 0.852, 0.129, ASH);
    needle(k, d * 7.411, 8.127, 4.499, 0.343, 3.588, SLATE);
  }
  stone(k, 0, 16.646, 4.136, 14.861, 0.288, 0.993, ASH, 0, 'ashlar');
  balusters(k, 14.45, 16, 16.769, 4.116, 1.18, true);
  for (const x of [-7.24, -4.525, -2.71, 2.71, 4.525, 7.24]) {
    stone(k, x, 17.314, 4.134, 0.275, 1.686, 0.494, SLATE, 0, 'blocks');
    needle(k, x, 17.941, 4.114, 0.234, 1.322, ASH);
  }
  gable(k, rich);
  return k;
}

export function portal() {
  const k = new Kit();
  stone(k, 0, 15.879, 0, 15.942, 1.482, 8.551, SLATE, 0, 'blocks');
  for (const x of [-6.287, -3.121, 0, 3.121, 6.287]) stone(k, x, 15.169, 0, 0.393, 0.126, 8.418, ASH, 0, 'ashlar');
  for (const d of BOTH) {
    // The jamb is set 25 cm back from the axis all along the sweep.
    const x = d * 7.594;
    stone(k, x, 7.602, -0.474, 0.67, 15.202, 7.893, LEAD, 0, 'blocks');
    for (const y of [0.24, 2.356, 8.14, 10.144, 14.817]) stone(k, x, y, -0.454, 0.695, 0.176, 7.954, BRASS);
    k.put(relief(d < 0), place(0, 0, 0, d > 0 ? 0 : PI));
  }
  return k;
}
