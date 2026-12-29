// The two chambers share a vault, a pair of high galleries and the same
// diagonal stalls. The public end opens out towards the dais. The private
// end closes around the tools and the empty mount.
import { cyl } from '../gfx.js';
import { Kit, place, sheet } from '../props.js';
import {
  BOTH,
  LEAD,
  INK,
  BRASS,
  GOLD,
  ASH,
  PALE,
  SLATE,
  BLOOD,
  stone,
  bevel,
  foil,
  rib,
  arch,
  lancet,
  rod,
} from './stone.js';
import { pair } from './guard.js';
import { banner, light } from './heraldry.js';
import { arcade, tracery } from './bays.js';
import { vault, lunette, tympanum, triforium, spandrel } from './vault.js';

const { PI, sin, cos } = Math;
const top = 14.989,
  rise = 14.84,
  side = 23.5,
  end = 23;

// The rear of the guard bank carries a rail to hang the spare mantles.
// Sloped capstones lead the eye to the low end of each half-rank.
function choirStep() {
  const k = new Kit();
  for (const [y, w, h, l, c] of [
    [0, 8.679, 0.176, 5.884, SLATE],
    [0.163, 8.557, 0.217, 5.523, ASH],
    [0.369, 8.42, 0.169, 5.097, PALE],
    [0.529, 8.104, 0.234, 4.753, SLATE],
  ]) {
    bevel(k, 0, y, 0, w, h, l, 0.19, c, 0.042);
  }
  stone(k, 0, 0.783, -2.389, 8.31, 0.347, 0.642, LEAD, 0, 'blocks');
  for (const d of BOTH) {
    const x = 4.088 * d;
    bevel(k, x, 0.375, -0.077, 0.407, 0.861, 4.916, 0.103, SLATE);
    bevel(k, x, 1.194, -0.077, 0.453, 0.106, 4.976, 0.1, BRASS);
    for (const z of [-2.391, 0.12, 2.28]) {
      k.add(cyl(0.173, 0.213, 0.519, 7), ASH, { p: [x, 1.365, z] });
      lancet(k, x, 1.604, z, 0.154, 0.346, GOLD);
    }
    k.add(cyl(0.098, 0.154, 1.159, 8), BRASS, { p: [x, 2.047, -2.408] });
  }
  for (const y of [1.216, 1.818, 2.427]) {
    rod(k, [-4.084, y, -2.408], [4.084, y, -2.408], 0.068, BRASS);
  }
  for (let i = -4; i <= 4; i++) {
    const u = i * 0.861;
    stone(k, u, 1.708, -2.416, 0.109, 1.374, 0.151, ASH);
    lancet(k, u, 2.437, -2.416, 0.098, 0.306, BRASS);
    if (i < 4) arch(k, u + 0.428, 1.842, -2.421, 0.424, 0.467, 0.054, ASH, 0.068, 5);
  }
  return k;
}

function galleryRank(s, p, x, z, angle) {
  const at = place(p.x + x, p.y, p.z + z, angle);
  s.repeat('Stall for the guard', choirStep, at, { cut: 0.157 });
  pair(s, p, x, z, angle, { y: 0.763, solid: false });
  s.block(p, x, z, 8.68, 5.884, angle, 4.147);
}

function angleRanks(s, p, sign) {
  const r = 21.987,
    a = 0.591;
  for (const d of BOTH) {
    const x = d * r * sin(a),
      z = sign * r * cos(a);
    galleryRank(s, p, x, z, Math.atan2(-x, -z));
  }
}

function openEnd(s, p, d) {
  const z = d * end,
    angle = d < 0 ? 0 : PI;
  for (const q of BOTH) {
    const last = q === d;
    arcade(s, p, q * 15.5, z, angle, 2, { skip: [last ? 0 : 2], chains: 1, tops: 0 });
    banner(s, p, 15.5 * q, 10.238, d * 21.467, angle, 0.928);
  }
}

// Flatten the half-arch against the end wall. Its five narrow hanging
// panels pick up the canted shoulders of the kneeling witnesses.
function screen() {
  const k = new Kit();
  stone(k, 0, 7.5, -1.429, 15.604, 15, 0.62, INK, 0, 'blocks');
  for (const y of [0.21, 0.776, 2.252, 8.946, 14.442, 14.77])
    stone(k, 0, y, -1.113, 15.018, 0.181, 0.462, SLATE, 0, 'ashlar');
  spandrel(k, 0, 8.371, 0, 7.164, 5.672, 14.645, 1.991, LEAD, 16);
  for (const d of BOTH) {
    arch(k, 0, 8.371, d * 1.012, 7.024, 5.534, 0.333, SLATE, 0.331, 16);
    arch(k, 0, 8.371, d * 1.283, 6.773, 5.307, 0.16, PALE, 0.202, 16);
    arch(k, 0, 8.371, d * 1.318, 6.528, 5.076, 0.076, BRASS, 0.091, 16);
    for (const x of [6.41, 6.697]) {
      k.add(cyl(0.174, 0.206, 8.42, 8), ASH, { p: [x * d, 4.19, 1.183], tex: ['vein'] });
      for (const y of [0.557, 1.195, 7.922, 8.329]) k.add(cyl(0.257, 0.264, 0.147, 8), BRASS, { p: [x * d, y, 1.183] });
    }
    foil(k, d * 5.522, 13.019, 1.142, 0.847, BRASS, 5, 0.081);
    tracery(k, d * 5.487, 13.026, 1.223, 0.392, 0.047, PALE);
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * 2.344,
      y = 7.627 + 0.776 * (2 - Math.abs(i));
    const point = (u, v, up = 0) => [
      x + (u - 0.5) * 2.082,
      0.874 + v * (y - 0.831) + (1 - v) ** 7 * (0.637 * Math.abs(2 * u - 1)),
      -0.624 + 0.057 * sin(8 * u + 6 * v) + 0.116 * cos(25.13 * u + 0.59 * v) + up,
    ];
    k.add(sheet(18, 8, point), i % 2 ? [0x34101d, 0x74222d] : BLOOD, { tex: ['worn'], two: true });
    for (const d of BOTH)
      rib(
        k,
        Array.from({ length: 9 }, (_, j) => point(0.5 + d * 0.442, j / 8, 0.023)),
        0.032,
        BRASS
      );
    rod(k, [x - 1.221, y, -0.582], [x + 1.221, y, -0.582], 0.077, BRASS);
    for (const d of BOTH) {
      const u = x + 1.094 * d;
      stone(k, u, y * 0.5, -0.674, 0.147, y, 0.158, ASH);
      rod(k, [u, y, -1.29], [u, y, -0.381], 0.11, BRASS);
      arch(k, x + 0.472 * d, y + 0.085, -0.443, 0.443, 0.794, 0.067, PALE, 0.086, 6);
    }
    arch(k, x, y, -0.676, 1.089, 1.836, 0.136, ASH, 0.207, 9);
    foil(k, x, y + 1.019, -0.518, 0.333, BRASS, 4, 0.055);
    if (!i) continue;
    // Embroidered blades point to the three signs below.
    const dir = i < 0 ? -1 : 1;
    rod(k, [x, y - 3.217, -0.387], [x, y - 1.727, -0.387], 0.061, BRASS, 0.127, 5);
    for (const d of BOTH) {
      rod(k, [x, y - 2.784, -0.378], [x + 0.513 * d, y - 1.929, -0.391], 0.023, GOLD, 0.084, 5);
      lancet(k, x + 0.513 * d, y - 1.945, -0.39, 0.127, 0.412, BRASS);
    }
    tracery(k, x, y - 1.576, -0.332, 0.341, 0.042, BRASS);
    rod(k, [x, y - 3.224, -0.387], [x + dir * 0.215, y - 3.669, -0.389], 0.039, GOLD, 0.027, 5);
  }
  foil(k, 0, 11.596, 0.238, 1.036, PALE, 6, 0.077);
  tracery(k, 0, 11.609, 0.269, 0.679, 0.063, BRASS);
  return k;
}

function bay(s, p, d, robing) {
  const x = side * d,
    angle = -d * PI * 0.5;
  for (const t of BOTH) arcade(s, p, x, 19 * t, angle, 1, { chains: 1, tops: 0 });
  const cupboard = robing && d === -1;
  const set = cupboard
    ? { spring: 9.638, floor: top, depth: 1.963, upper: false }
    : { floor: 9.686, spring: 5.986, lights: top - 9.686, depth: 2.238, lift: true };
  triforium(s, p, [x, -15 * d], [x, 15 * d], set);
  if (!cupboard) for (const t of BOTH) banner(s, p, x - 1.519 * d, 10.857, 15 * t, angle, 0.87);
  lunette(s, p, x, 0, angle, end, top, rise);
  if (cupboard) {
    // The wall only starts above the press so the reverse remains
    // legible from the maintenance walk outside the west window.
    const back = new Kit();
    tympanum(back, top, -1.017, end, rise * 0.852);
    stone(back, 0, 12.067, -1.674, 23.561, 5.89, 0.441, LEAD, 0, 'blocks');
    for (const y of [9.83, 11.407, 13.815]) {
      stone(back, 0, y, -1.443, 23.562, 0.165, 0.259, ASH, 0, 'ashlar');
      stone(back, 0, y - 0.056, -1.317, 23.562, 0.084, 0.155, BRASS);
    }
    for (const d of BOTH) {
      // A spindle sits in the dark well where two returns meet.
      for (const [u, v, r] of [
        [3.11, -1.523, 0.278],
        [5.047, -1.136, 0.205],
        [6.914, -0.326, 0.453],
        [8.802, 0.414, 0.659],
      ]) {
        back.add(cyl(r, r, 10.73, 8), LEAD, { p: [d * u, 5.392, v], tex: ['worn'] });
        for (const h of [0.36, 1.124, 3.921, 6.205, 8.026, 9.758])
          back.add(cyl(r * 1.06, r * 1.082, 0.126, 8), BRASS, { p: [d * u, h, v] });
      }
      for (let j = 0; j < 4; j++) {
        const x = d * (3.978 + j * 1.868);
        arch(back, x, 9.829, -1.228, 0.869, 1.636, 0.117, ASH, 0.151, 6);
        tracery(back, x, 10.508, -1.16, 0.437, 0.056, BRASS);
      }
    }
    for (const f of BOTH) {
      // Cut the rack into the deep piers flanking the curtain.
      const a = 10.447 * f;
      stone(back, a, 5.341, -1.266, 3.266, 10.682, 0.418, SLATE, 0, 'blocks');
      stone(back, a, 11.25, -1.069, 3.266, 1.283, 0.51, LEAD, 0, 'blocks');
      for (const q of BOTH) {
        const u = a + 1.227 * q;
        shaftRing(back, u);
      }
      for (const y of [0.424, 1.419, 5.857, 10.234]) bevel(back, a, y, -0.36, 3.285, 0.244, 2.387, 0.183, ASH);
      arch(back, a, 6.22, 0.082, 1.288, 2.614, 0.263, LEAD, 0.741);
      arch(back, a, 6.22, 0.723, 1.118, 2.29, 0.095, PALE, 0.143);
      banner(s, p, x + 1.536, 11.506, -a, angle, 1.036);
      s.block(p, x, -a, 3.286, 2.44, angle, 11.979);
    }
    s.model(p, 'Upper wall of the robing room', back, x, 0, 0, angle);
  }
}

function shaftRing(k, x) {
  k.add(cyl(0.203, 0.269, 10.698, 8), ASH, { p: [x, 5.365, 0.361], tex: ['vein'] });
  for (const y of [0.971, 2.349, 6.122, 10.293]) k.add(cyl(0.316, 0.299, 0.173, 8), BRASS, { p: [x, y, 0.362] });
}

export function apartments(s, p) {
  const robing = p.role === 'harness';
  vault(s, p, 0, 0, side, end, top, rise);
  for (const d of BOTH) {
    bay(s, p, d, robing);
    lunette(s, p, 0, end * d, d > 0 ? PI : 0, side, top, rise);
  }
  angleRanks(s, p, -1);
  openEnd(s, p, -1);
  if (robing) {
    angleRanks(s, p, 1);
    openEnd(s, p, 1);
    for (const d of BOTH) {
      const z = d * end;
      triforium(s, p, [-7.5, z], [7.5, z], { floor: 10.171, spring: 5.429, lights: top - 10.171 });
      for (const t of BOTH) {
        banner(s, p, 7.5 * t, 9.893, 21.378 * d, d > 0 ? PI : 0, 0.817, true);
        light(s, p, 6.339 * t, 0, d * 18.701, 0.896);
        // The brazier base meets the angled stall. Join the two faces
        // so sliding along the rank cannot wedge a foot in the seam.
        s.join(p, 7.31 * t, 18.701 * d, 1.88, 0.92);
      }
    }
  } else {
    // Preserve the view from the narrow service door between rooms.
    triforium(s, p, [side, end], [-side, end], { floor: top, spring: 10.179, upper: false, depth: 2.177, lift: true });
    s.model(p, 'The red reredos', screen(), 0, 0, -25.104, 0, true, s.sheen);
    s.block(p, 0, -26.122, 15.627, 0.793, 0, 15);
    for (const d of BOTH) s.block(p, d * 6.561, -23.924, 0.829, 0.544, 0, 14.7);
    const back = new Kit();
    tympanum(back, top, -1.12, side, 0.852 * rise);
    s.model(p, 'Back of the witness chamber', back, 0, 0, -end);
    for (const d of BOTH) {
      light(s, p, d * 5.433, 0, -21.837, 1.015);
      light(s, p, d * 15.199, 0, 16.946, 0.899);
    }
  }
}
