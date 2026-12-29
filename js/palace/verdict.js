// 09–10 · One chair high above the jurors' empty stalls. Their verdict
// board is on the projecting terrace, a full bridge away from the court.
import { cyl, tor, sph, cone } from '../gfx.js';
import { Kit, place } from '../props.js';
import {
  BOTH,
  ASH,
  SLATE,
  PALE,
  INK,
  LEAD,
  BONE,
  BRASS,
  GOLD,
  WOOD,
  arch,
  stone,
  bevel,
  needle,
  rod,
  rib,
  lancet,
} from './stone.js';
import { arcade, tracery } from './bays.js';
import { light } from './heraldry.js';
import { vacantRank } from './guard.js';
import { balance } from './balance.js';

const { PI } = Math;
export function seal(s, p) {
  vacantRank(s, p);
  for (const d of BOTH) {
    // Inset the end bays so the step down to the Warrant stays clear.
    arcade(s, p, d * 24.37, -12.256, (-d * PI) / 2, 1, { flags: 1, chains: 1 });
    arcade(s, p, d * 24.37, 11.534, (-d * PI) / 2, 1, { flags: 1, chains: 1 });
    arcade(s, p, d * 12.296, 26.612, PI, 1, { flags: 1 });
    light(s, p, d * 19.532, 0, 16.056, 1.124);
    light(s, p, d * 7.897, 0, -25.799, 0.851);
  }
}
export function vigil(s, p) {
  for (const d of BOTH) {
    arcade(s, p, d * 10.411, 0, (-d * PI) / 2, 1, { chains: 1 });
    light(s, p, d * 6.529, 0, 5.884, 0.874);
  }
}

function mask() {
  // The profiles are independent castings. Each has a hollow eye under
  // the folded brow, a pointed chin and a small gilded tear.
  const k = new Kit();
  k.add(sph(0.384, 14), BONE, { s: [1, 1.27, 0.806] });
  k.add(cyl(0.353, 0.187, 0.452, 11), BONE, { p: [0, -0.193, 0.015], s: [1, 1, 0.832] });
  for (const d of BOTH) {
    k.add(sph(0.139, 10), INK, { p: [d * 0.148, 0.013, 0.276], s: [0.772, 0.276, 0.224], r: [0, 0.427 * d, 0.16 * d] });
    rib(
      k,
      [
        [d * 0.028, 0.052, 0.319],
        [d * 0.182, 0.124, 0.262],
        [d * 0.332, 0.109, 0.176],
      ],
      0.039,
      BRASS,
      0.042
    );
    rib(
      k,
      [
        [d * 0.171, -0.035, 0.282],
        [d * 0.151, -0.143, 0.26],
        [d * 0.145, -0.249, 0.207],
      ],
      0.018,
      GOLD
    );
    k.add(tor(0.128, 0.03, 11), GOLD, { p: [0.36 * d, -0.096, 0], r: [0, PI / 2, 0] });
    lancet(k, 0.286 * d, 0.267, -0.068, 0.097, 0.449, BRASS);
  }
  k.add(cone(0.078, 0.261, 5), BONE, { p: [0, -0.015, 0.319], r: [-0.247, 0, 0] });
  rib(
    k,
    [
      [-0.092, -0.203, 0.264],
      [0, -0.218, 0.281],
      [0.092, -0.203, 0.264],
    ],
    0.014,
    LEAD
  );
  lancet(k, 0, 0.261, 0.241, 0.094, 0.481, GOLD);
  return k;
}
function crimsonChair() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 2.789, 0.236, 2.094, 0.223, BRASS);
  stone(k, 0, 0.622, -0.068, 2.46, 0.942, 1.742, WOOD, 0, 'plank');
  bevel(k, 0, 1.013, 0, 2.553, 0.364, 1.818, 0.212, [0x660e1f, 0xd12b36], 0.086);
  stone(k, 0, 2.725, -0.699, 2.608, 3.813, 0.386, WOOD, 0, 'plank');
  bevel(k, 0, 1.364, -0.463, 2.112, 3.146, 0.336, 0.132, [0x720d21, 0xc32632], 0.085);
  for (const d of BOTH) {
    for (const t of BOTH) {
      const y = t > 0 ? 1.84 : 4.603;
      const u = d * 1.147;
      k.add(cyl(0.131, 0.164, y, 8), BRASS, { p: [u, y * 0.5, t * 0.745] });
      k.add(sph(0.194, 10), GOLD, { p: [u, y, t * 0.745] });
      if (t < 0) needle(k, u, y, -0.745, 0.216, 0.904, BRASS);
    }
    bevel(k, d * 1.169, 1.761, 0, 0.373, 0.277, 1.772, 0.089, BRASS);
    // Each head looks past a different shoulder of the absent juror.
    k.put(mask(), place(d * 0.414, 4.945, -0.507, d * 0.708, 1.156));
    rod(k, [d * 1.063, 4.239, -0.478], [0, 5.022, -0.679], 0.07, GOLD);
    for (let i = 0; i < 5; i++) k.add(sph(0.052, 7), BRASS, { p: [d * 0.81, 1.646 + i * 0.569, -0.28] });
  }
  return k;
}

function stall() {
  const k = new Kit();
  stone(k, 0, 0.533, 0, 1.512, 0.981, 1.297, SLATE, 0, 'ashlar');
  bevel(k, 0, 1.008, 0.12, 1.53, 0.172, 1.335, 0.118, ASH);
  bevel(k, 0, 1.172, 0.043, 1.321, 0.123, 1.033, 0.117, 0x551921);
  stone(k, 0, 1.427, -0.493, 1.444, 1.161, 0.247, LEAD, 0, 'vein');
  for (const d of BOTH) stone(k, d * 0.697, 1.358, 0.012, 0.124, 0.714, 1.245, PALE);
  return k;
}
export function bench() {
  const k = new Kit();
  const box = stall();
  for (const d of BOTH) {
    for (let j = 0; j < 3; j++) {
      const y = j * 0.943;
      for (let i = 0; i < 4; i++) {
        const x = (2.513 + i * 1.488) * d,
          z = 2.092 - j * 1.626 - 0.082 * (3 - i) ** 2;
        // Angle the return of each tier into the semicircle.
        if (j) stone(k, x, y * 0.5, z, 1.554, y, 1.699, SLATE, 0, 'blocks');
        k.put(box, place(x, y, z, -d * 0.046 * i));
      }
    }
    for (const t of [2.383, 4.423, 6.479]) {
      const x = t * d;
      stone(k, x, 3.821, -2.539, 2.112, 7.571, 0.659, SLATE, 0, 'blocks');
      stone(k, x, 5.662, -2.18, 1.434, 1.936, 0.1, INK);
      arch(k, x, 5.864, -2.101, 0.841, 1.499, 0.118, PALE);
      arch(k, x, 5.864, -2.032, 0.649, 1.142, 0.049, BRASS);
      for (const f of BOTH) {
        arch(k, x + f * 0.342, 5.496, -2.058, 0.336, 0.464, 0.049, ASH);
        k.add(cyl(0.082, 0.14, 3.79, 6), ASH, { p: [x + f * 0.935, 5.66, -2.093] });
      }
      stone(k, x, 7.589, -2.529, 2.179, 0.179, 1.083, PALE);
    }
    needle(k, d * 7.617, 5.633, -2.397, 0.38, 2.927, SLATE);
    for (let i = 0; i < 6; i++) {
      const y = i * 0.275 + 0.087;
      stone(k, d * 7.691, y, 2.718 - i * 0.519, 0.618, 0.189, 0.576, ASH);
    }
  }
  for (let i = 0; i < 12; i++) {
    const y = (i + 1) * 0.271;
    stone(k, 0, y * 0.5, 2.84 - i * 0.345, 3.294, y, 0.355, SLATE, 0, 'ashlar');
    stone(k, 0, y, 3.01 - i * 0.345, 3.381, 0.064, 0.052, PALE);
  }
  stone(k, 0, 1.611, -1.915, 3.68, 3.222, 2.116, SLATE, 0, 'blocks');
  k.put(crimsonChair(), place(0, 3.264, -1.21, 0, 0.977));
  return k;
}

export function jury(s, p) {
  balance(s, p, 22.35, 0, -PI / 2);
  s.model(p, '10 · the crimson chair', bench(), 0, 0, 23, PI);
  s.block(p, 0, 23, 16, 6, 0, 8.92);
  for (const d of BOTH) {
    for (const z of [-11.919, 11.811]) light(s, p, d * 17.788, 0, z, 0.892);
    arcade(s, p, d * 13.728, 24.412, PI, 1, { flags: 1, chains: 1 });
    light(s, p, d * 8.736, 0, 20.189, 0.992);
  }
  for (const d of BOTH) {
    const x = d * 21.954;
    const k = new Kit();
    for (let i = -2; i <= 2; i++) k.put(stall(), place(i * 1.528, 0, 0));
    const z = d > 0 ? -14.791 : 9.516;
    s.model(p, 'the silent jury', k, x, 0, z, (-d * PI) / 2);
    s.block(p, x, z, 7.698, 1.619, (-d * PI) / 2, 1.91);
  }
}
export function board(s, p) {
  const k = new Kit();
  for (const d of BOTH) {
    for (const t of BOTH) {
      const x = d * 10.711,
        z = t * 10.854;
      bevel(k, x, -3.52, z, 2.625, 3.72, 2.332, 0.402, SLATE);
      for (let j = 0; j < 5; j++) {
        const u = d * (10.29 - j * 0.613),
          y = -3.696 - j * 0.601;
        bevel(k, u, y, z, 2.185, 0.668, 2.592, 0.23, j % 2 ? ASH : SLATE);
      }
      rod(k, [x, -2.93, z], [x - d * 4.538, -9.506, z], 0.264, LEAD, 0.451);
      light(s, p, d * 9.584, 0, t * 9.922, 0.72);
    }
    arch(k, 0, -8.81, d * 11.117, 9.139, 5.683, 0.447, ASH, 0.732, 14);
    tracery(k, 0, -4.618, d * 11.723, 1.141, 0.078, BRASS);
  }
  s.model(p, '10 · gallery corbels', k);
}
