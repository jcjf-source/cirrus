import { cyl, tor } from '../gfx.js';
import { Kit, place } from '../props.js';
import { seat } from '../ivory_models.js';
import {
  BOTH,
  LEAD,
  SLATE,
  ASH,
  PALE,
  INK,
  BONE,
  BRASS,
  GOLD,
  WOOD,
  arch,
  foil,
  stone,
  bevel,
  needle,
  lancet,
  lintel,
  rod,
} from './stone.js';
import { banner, light } from './heraldry.js';
import { arcade, tracery } from './bays.js';
const { PI } = Math;

// 01 · Leave the crown silhouetted against a dark recess. The back is a
// working structure, with ties from both pylons to the service gallery.
export function canopy() {
  const k = new Kit();
  stone(k, 0, 7.43, -3.99, 13.29, 14.86, 0.77, INK, 0, 'blocks');
  arch(k, 0, 10.18, -3.96, 6.61, 4.56, 0.78, LEAD, 1, 14);
  arch(k, 0, 9.93, -3.48, 6.21, 4.333, 0.11, BRASS, 0.14, 15);
  for (const d of BOTH) {
    const x = 8.25 * d;
    bevel(k, x, 0, 0, 3.5, 0.41, 8.74, 0.42, ASH);
    bevel(k, x, 0.411, 0, 3.323, 0.225, 8.529, 0.361, PALE);
    stone(k, x, 1.468, -0.1, 3.15, 1.776, 7.92, SLATE, 0, 'ashlar');
    for (const h of [2.17, 10.644, 13.442, 14.671]) bevel(k, x, h, 0, 3.479, 0.258, 8.252, 0.23, ASH);
    for (const f of BOTH) {
      const z = f * 3.233;
      for (const t of BOTH) {
        const u = x + t * 1.381;
        stone(k, u, 7.997, 0, 0.64, 14.116, 7.316, LEAD, 0, 'blocks');
        for (const [dx, r, c] of [
          [0, 0.295, PALE],
          [0.268, 0.129, ASH],
          [-0.268, 0.129, ASH],
        ]) {
          k.add(cyl(r * 0.89, r, 12.4, 8), c, { p: [u + dx, 8.49, z + f * (dx ? 0.43 : 0.66)], tex: ['vein'] });
        }
        for (const y of [2.75, 9.94, 10.17, 13.33])
          k.add(cyl(0.36, 0.33, 0.12, 9), BRASS, { p: [u, y, z + f * 0.659] });
        needle(k, u, 14.854, z, 0.327, t * d > 0 ? 2.33 : 3.146);
        lintel(k, [x + t * 1.197, 2.44, z], [x - t * 1.197, 6.172, z], 0.246, 0.271, SLATE);
        lintel(k, [x + t * 1.197, 6.172, z], [x - t * 1.197, 9.882, z], 0.254, 0.254, SLATE);
      }
      arch(k, x, 9.768, z, 1.273, 2.721, 0.208, ASH, 0.728);
      arch(k, x, 9.768, z + f * 0.61, 1.031, 2.24, 0.069, BONE, 0.083);
      tracery(k, x, 11.739, z + f * 0.31, 0.836, 0.066);
      for (let i = -1; i <= 1; i++) {
        arch(k, x + i * 0.869, 14.67, z, 0.437, 1.036, 0.063, ASH);
        lancet(k, x + i * 0.869, 15.549, z, 0.1, 0.511, BRASS);
      }
    }
    for (const y of [2.348, 6.286, 9.957]) {
      k.add(tor(0.383, 0.071, 12), BRASS, { p: [x, y, 3.58] });
      k.add(cyl(0.295, 0.295, 0.214, 8), ASH, { p: [x, y, 3.555], r: [PI / 2, 0, 0] });
    }
    // Wooden braces on the service side of the chair.
    for (const y of [3.18, 8.115]) {
      lintel(k, [0.1 * d, y, -4.421], [6.32 * d, y + 4.85, -4.421], 0.286, 0.339, WOOD);
      lintel(k, [6.32 * d, y, -4.439], [0.1 * d, y + 4.85, -4.439], 0.288, 0.337, WOOD);
      stone(k, 3.18 * d, y, -4.456, 6.33, 0.18, 0.294, BRASS);
    }
    for (let j = 1; j <= 4; j++) {
      const q = j / 5,
        x = d * (6.523 - 6.515 * q),
        y = 10.202 + 4.829 * Math.sqrt(q * (2 - q));
      lancet(k, x, y - 0.61, 3.371, 0.21, 0.859, BRASS, 0.24);
      foil(k, x, y + 1.09, 3.241, 0.336, PALE, 4, 0.044);
    }
    for (const z of [-3.19, 3.29]) {
      lintel(k, [6.7 * d, 13.313, z], [0, 17.822, z], 0.36, 0.404, PALE);
      rod(k, [6.87 * d, 13.111, z + 0.204], [0, 17.754, z + 0.204], 0.068, BRASS);
    }
    for (let j = 0; j < 7; j++) {
      const x = d * (0.41 + j * 0.92),
        start = 10.29 + 4.755 * Math.sqrt(1 - (x / 6.99) ** 2);
      const end = 17.67 - Math.abs(x) * 0.679;
      if (end > start) stone(k, x, (end + start) / 2, 2.98, 0.907, end - start, 0.466, SLATE, 0, 'ashlar');
    }
  }
  stone(k, 0, 7.05, -4.439, 0.367, 13.88, 0.34, SLATE);
  for (const z of [-3.051, 3.186]) {
    arch(k, 0, 10.2, z, 6.95, 4.837, 0.465, SLATE, 0.65, 18);
    arch(k, 0, 10.2, z + 0.42, 6.533, 4.413, 0.143, PALE, 0.226, 18);
    arch(k, 0, 10.2, z + 0.622, 6.851, 4.75, 0.063, GOLD, 0.143, 18);
    foil(k, 0, 16.052, z + 0.22, 0.695, BRASS, 6, 0.086);
  }
  return k;
}

function postern() {
  const k = new Kit();
  for (const d of BOTH) {
    stone(k, d * 2.47, 2.5, 0, 0.701, 5, 1.277, SLATE, 0, 'ashlar');
    bevel(k, d * 2.47, 0, 0, 1.06, 0.37, 1.68, 0.179, PALE);
    needle(k, d * 2.47, 4.935, 0, 0.341, 2.33);
    for (const t of BOTH) k.add(cyl(0.111, 0.142, 4.4, 7), ASH, { p: [d * 2.234, 2.22, t * 0.689] });
  }
  arch(k, 0, 4.28, 0, 2.338, 2.544, 0.303, ASH, 0.623);
  for (const d of BOTH) arch(k, 0, 4.29, d * 0.677, 2.173, 2.33, 0.086, BRASS);
  const door = new Kit();
  for (let i = 0; i < 8; i++) {
    const h = 4.32 + 1.922 * Math.sin((PI * (i + 0.5)) / 8);
    stone(door, 0.227 + i * 0.51, h / 2, 0, 0.502, h, 0.238, WOOD, 0, 'plank');
  }
  for (const y of [0.33, 1, 3.875, 4.28]) stone(door, 2.014, y, 0, 4.15, 0.189, 0.294, LEAD);
  for (const d of BOTH) door.add(tor(0.183, 0.047, 13), BRASS, { p: [3.631, 1.543, d * 0.22] });
  k.put(door, place(-2.16, 0, 0, 1.527));
  return k;
}
export function throne(s, p) {
  s.model(p, '01 · empty chair', seat(), 0, 0, -24, 0);
  s.model(p, '01 · canopy', canopy(), 0, 0, -24);
  s.block(p, 0, -24, 10.86, 6.66, 0, 11.1, 0.86);
  s.block(p, 0, -27.995, 13.17, 1.27, 0, 14.88);
  for (const d of BOTH) {
    s.block(p, d * 8.25, -24, 3.46, 8.74, 0, 15);
    light(s, p, d * 6.422, 0, -18.31, 1.07);
    banner(s, p, d * 8.25, 10.1, -19.78, 0, 0.817, true);
    const gap = d < 0 ? 13 : 4;
    arcade(s, p, d * 25.34, gap - (d < 0 ? 19.6 : 15.6), (-d * PI) / 2, d < 0 ? 3 : 2, { flags: 2, chains: 2 });
    arcade(s, p, d * 25.34, gap + 11.65, (-d * PI) / 2, 1, { flags: 2 });
    arcade(s, p, d * 16.883, 29.4, PI, 2, { flags: 2 });
  }
  s.model(p, 'service door', postern(), 14, 0, -26.56);
  for (const d of BOTH) s.block(p, 14 + d * 2.473, -26.56, 0.94, 1.5, 0, 6.54);
  s.block(p, 11.92, -28.576, 0.34, 4.13, 0, 4.92);
  arcade(s, p, -17.9, -29.41, 0, 2, { chains: 2 });
  arcade(s, p, 20.9, -29.41, 0, 1, { chains: 1 });
}
