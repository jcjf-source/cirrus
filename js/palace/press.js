// 12 · The working face of the canopy. Leather lines the sockets and
// oak bears the ironwork. There is no seventh suit and no weapon to pick
// up in Explore. The removable sword belongs to the mission.
import { TAU, cyl, tor, sph } from '../gfx.js';
import { Kit, place, lathe } from '../props.js';
import {
  BOTH,
  INK,
  LEAD,
  ASH,
  SLATE,
  BONE,
  WOOD,
  PALE,
  BRASS,
  stone,
  arch,
  needle,
  rod,
  lancet,
  bevel,
  GOLD,
  foil,
  rib,
  surface,
} from './stone.js';
import { apartments } from './apartments.js';
import { braces, winch } from './braces.js';
import { lining } from './lining.js';
import { light } from './heraldry.js';
import { buckler } from './regiment.js';

const { PI, sin, cos, abs } = Math;

function sallet() {
  const k = new Kit();
  k.add(
    lathe(
      [
        [0.23, -0.292],
        [0.351, -0.204],
        [0.341, 0.044],
        [0.315, 0.231],
        [0.191, 0.362],
        [0, 0.397],
      ],
      11
    ),
    BONE,
    { s: [1, 1, 1.135], tex: ['vein'] }
  );
  k.add(sph(0.342, 10), INK, { p: [0, 0.038, 0.064], s: [1, 0.201, 1.16] });
  for (const d of BOTH) {
    k.add(cyl(0.097, 0.097, 0.086, 8), BRASS, { p: [0.349 * d, 0.014, 0], r: [0, 0, PI / 2] });
    k.add(tor(0.331, 0.028, 12), BRASS, { p: [0, 0.069 + d * 0.061, 0], r: [PI * 0.5, 0, 0], s: [1, 1.233, 1] });
  }
  // Hinged neck-guard, flanged visor and a beaded comb.
  k.add(tor(0.429, 0.043, 12, PI), BRASS, { r: [0, PI / 2, 0] });
  for (const d of BOTH) {
    k.add(cyl(0.03, 0.048, 0.096, 7), GOLD, { p: [d * 0.388, 0.012, 0], r: [0, 0, (-d * PI) / 2] });
    for (let i = 1; i <= 4; i++) {
      const a = 0.136 * i;
      k.add(cyl(0.016, 0.019, 0.053, 6), LEAD, {
        p: [0.329 * sin(a) * d, -0.117, 0.366 * cos(a)],
        r: [PI / 2, 0, -d * a],
      });
    }
  }
  k.add(cyl(0.246, 0.286, 0.068, 11), LEAD, { p: [0, -0.276, 0] });
  k.add(tor(0.272, 0.022, 12), BRASS, { p: [0, -0.272, 0], r: [PI / 2, 0, 0] });
  stone(k, 0, 0.015, 0.423, 0.058, 0.245, 0.066, BRASS);
  return k;
}

function breastplate() {
  const k = new Kit();
  // An open neck, flared skirt and a central flute. No body behind it.
  k.add(
    lathe(
      [
        [0.46, 0.094],
        [0.35, 0.386],
        [0.532, 0.908],
        [0.433, 1.123],
        [0.196, 1.233],
        [0.191, 1.143],
      ],
      12
    ),
    BONE,
    { s: [1, 1, 0.712], tex: ['vein'], two: true }
  );
  for (let j = 0; j < 3; j++)
    k.add(cyl(0.401 - 0.022 * j, 0.466 - 0.027 * j, 0.123, 12), j === 0 ? BRASS : PALE, {
      p: [0, 0.109 + j * 0.126, 0],
      s: [1, 1, 0.81],
    });
  for (let i = -2; i <= 2; i++) {
    const d = i * 0.125;
    rib(
      k,
      [
        [d * 0.75, 0.326, 0.287],
        [d, 0.946, 0.391 - abs(d) * 0.198],
        [d, 1.091, 0.326 - abs(d) * 0.161],
      ],
      0.02,
      i ? PALE : BRASS
    );
  }
  for (const d of BOTH) {
    for (let j = 0; j < 3; j++) {
      k.add(sph(0.223, 8), j === 1 ? BRASS : BONE, {
        p: [d * (0.589 - j * 0.067), 0.853 + j * 0.113, 0],
        s: [1.146, 0.718, 1.208],
      });
      k.add(cyl(0.118, 0.147, 0.161, 8), j === 0 ? BRASS : PALE, { p: [d * 0.674, 0.259 + j * 0.151, 0] });
    }
    k.add(sph(0.15, 9), ASH, { p: [0.637 * d, 0.712, 0] });
    // Polished cheek of the cuirass and three pointed lames.
    rib(
      k,
      [
        [0.037 * d, 0.586, 0.354],
        [0.232 * d, 0.751, 0.301],
        [0.387 * d, 0.963, 0.263],
        [0.412 * d, 1.084, 0.188],
      ],
      0.018,
      BRASS,
      0.026,
      5
    );
    for (let i = 0; i < 3; i++) {
      const h = 0.625 + 0.129 * i;
      rod(k, [d * 0.064, h, 0.363], [d * 0.241, h + 0.122, 0.324], 0.016, PALE, 0.027);
      k.add(sph(0.024, 6), GOLD, { p: [0.703 * d, 0.924 + 0.088 * i, 0.211] });
    }
    k.add(tor(0.152, 0.017, 10), GOLD, { p: [0.673 * d, 0.171, 0], r: [PI / 2, 0, 0] });
    for (let j = 0; j < 4; j++) {
      const u = (j - 1.5) * 0.052;
      rod(k, [d * 0.676 + u, 0.169, 0.054], [d * 0.664 + u, 0.049, 0.083], 0.026, PALE, 0.022, 5);
      rod(k, [d * 0.664 + u, 0.049, 0.083], [d * 0.669 + u, -0.027, 0.042], 0.023, BRASS, 0.02, 5);
    }
  }
  k.add(tor(0.197, 0.04, 11), BRASS, { p: [0, 1.226, 0], r: [PI / 2, 0, 0] });
  return k;
}

function rack() {
  const k = new Kit();
  // The helmet is held in its own padded fork above the gorget.
  rod(k, [0, 3.075, 0.034], [0, 3.075, 0.421], 0.106, WOOD);
  k.add(cyl(0.146, 0.169, 0.413, 8), ASH, { p: [0.052, 2.791, 0.615] });
  for (const d of BOTH) rod(k, [0, 3.061, 0.381], [0.116 * d, 2.995, 0.529], 0.052, BRASS);
  k.add(cyl(0.166, 0.192, 0.061, 10), GOLD, { p: [0.052, 2.861, 0.619] });
  // Each panel is two metres of the curved return.
  for (let i = -2; i <= 2; i++)
    stone(k, i * 0.402, 4.819, -0.169, 0.395, 9.566, 0.352, i % 2 ? WOOD : [0x2b1e1a, 0x5b4134], 0, 'plank');
  for (const y of [0.371, 1.082, 3.773, 5.997, 7.962, 9.623]) {
    stone(k, 0, y, 0, 2.083, 0.164, 0.471, LEAD);
    stone(k, 0, y + 0.067, 0.245, 2.072, 0.055, 0.07, BRASS);
  }
  for (const y of [1.12, 3.89, 6.142]) {
    stone(k, 0, y, 0.211, 2.058, 0.208, 1.579, WOOD, 0, 'plank');
    stone(k, 0, y - 0.09, 0.919, 2.041, 0.071, 0.132, BRASS);
  }
  for (const d of BOTH) {
    stone(k, 0.943 * d, 4.681, 0.231, 0.155, 9.229, 0.162, ASH);
    rod(k, [d * 0.843, 6.6, 0.18], [d * 0.843, 6.737, 0.587], 0.035, BRASS);
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      rod(
        k,
        [d * 0.689 + 0.133 * sin(a), 8.551 + 0.133 * cos(a), 0.099],
        [d * 0.676 + 0.246 * sin(a), 8.538 + 0.242 * cos(a), 0.099],
        0.029,
        BRASS
      );
    }
  }
  arch(k, 0, 8.256, 0.066, 0.961, 1.371, 0.104, ASH, 0.172);
  foil(k, 0, 8.726, 0.114, 0.441, BRASS, 5, 0.046);
  needle(k, 0, 9.716, -0.088, 0.262, 1.547, SLATE);
  return k;
}

function clip() {
  const k = new Kit();
  stone(k, 0, 0, 0, 0.526, 0.257, 0.072, LEAD);
  for (const d of BOTH) {
    const x = d * 0.177;
    k.add(cyl(0.052, 0.061, 0.09, 7), BRASS, { p: [x, 0, 0.036], r: [PI * 0.5, 0, 0] });
    rod(k, [x, 0, 0.047], [x, 0, 0.274], 0.039, BRASS);
    rod(k, [x, 0, 0.274], [x, 0.119, 0.391], 0.039, PALE);
    rod(k, [x, 0.119, 0.391], [x, 0.195, 0.367], 0.041, BRASS);
  }
  return k;
}
export function press() {
  const k = new Kit();
  const armour = breastplate(),
    helm = sallet(),
    panel = rack(),
    latch = clip(),
    shield = buckler();
  // The empty 5 × 8 bay is pale enough to read as a negative space from
  // the witness bridge. Each shelf in the wings carries a different load.
  bevel(k, 0, 0, 0, 6.239, 0.221, 4.673, 0.481, SLATE);
  bevel(k, 0, 0.212, 0, 5.919, 0.182, 4.127, 0.446, PALE);
  bevel(k, 0, 0.378, -0.285, 5.457, 0.194, 3.32, 0.466, BONE);
  stone(k, 0, 5.653, -2.142, 5.714, 10.691, 0.412, LEAD, 0, 'blocks');
  const profile = [
    [-2.498, 0.575],
    [-2.49, 5.55],
    [-2.23, 6.272],
    [-1.527, 7.142],
    [-0.786, 7.598],
    [0, 8.578],
    [0.786, 7.598],
    [1.527, 7.142],
    [2.23, 6.272],
    [2.49, 5.55],
    [2.498, 0.575],
  ];
  const shape = surface(
    profile.flatMap(([x, y]) => [x, y, 0]),
    Array.from({ length: 9 }, (_, i) => [0, i + 2, i + 1]).flat(),
    profile.flatMap(([x, y]) => [x / 5 + 0.5, y / 8.75])
  );
  stone(k, 0, 0.61, -1.497, 4.978, 0.117, 0.922, BONE);
  k.add(shape, [0xfff4d9, 0xb6a787], { p: [0, 0, -1.913], tex: ['vein'] });
  rib(
    k,
    profile.map(([x, y]) => [x, y, -1.741]),
    0.152,
    BRASS,
    0.184
  );
  rib(
    k,
    profile.map(([x, y]) => [x * 0.94, y * 0.948, -1.844]),
    0.04,
    PALE
  );
  braces(k, 0, 1.142, -2.355, 5.133, 4.117);
  // The drum rises just above the outer sill.
  winch(k, 0, 1.88, -2.579, 0.383);
  stone(k, 0, 1.403, -2.587, 1.263, 0.156, 0.616, WOOD);
  for (const q of BOTH) stone(k, 0.407 * q, 1.245, -2.584, 0.166, 0.478, 0.438, LEAD);
  for (const f of BOTH) {
    for (let j = 0; j < 4; j++) {
      const u = f * (3.553 + j * 1.377);
      stone(k, u, 9.562, -1.718, 1.413, 0.38, 0.864, WOOD, 0, 'plank');
    }
  }
  for (const d of BOTH) {
    const x = d * 2.815;
    // Hanging clearance, the rail socket and the take-up drum below.
    for (const h of [1.142, 5.259, 9.376]) {
      stone(k, 2.287 * d, h, -1.905, 0.968, 0.326, 0.291, WOOD, 0, 'plank');
      k.add(cyl(0.071, 0.094, 0.383, 8), GOLD, { p: [2.484 * d, h, -1.752], r: [PI / 2, 0, 0] });
    }
    for (const [z, r] of [
      [-0.873, 0.224],
      [0.032, 0.244],
      [-1.768, 0.388],
    ]) {
      k.add(cyl(r * 0.8, r, 9.549, 8), ASH, { p: [x, 4.994, z], tex: ['vein'] });
      for (const y of [0.968, 5.65, 8.855]) k.add(cyl(r * 1.29, r * 1.24, 0.146, 8), BRASS, { p: [x, y, z] });
      needle(k, x, 9.526, z, r * 1.066, 2.472, PALE);
    }
    // An iron bed behind each joint lets the panels swing in without
    // exposing a line of sky between the staves.
    for (const [u, v] of [
      [3.023, -2.067],
      [5.118, -1.894],
      [7.052, -0.922],
    ]) {
      k.add(cyl(0.369, 0.369, 9.712, 7), WOOD, { p: [u * d, 4.856, v], tex: ['plank'] });
    }
    for (let j = 0; j < 3; j++) {
      const a = -d * (0.144 + 0.281 * j);
      const u = x + d * (1.306 + 1.856 * j),
        z = -1.641 + 0.544 * j + 0.529 * j * j * 0.544;
      const bay = new Kit();
      bay.put(panel, place(0, 0, 0));
      bay.put(armour, place(0, 1.211, 0.579, 0, 1.224));
      bay.put(helm, place(0.076, 3.212, 0.561, 0.231 * d, 1.013));
      if (j === 1) bay.put(shield, place(0, 4.94, 0.389, 0, 1.681, -0.217));
      else for (const t of BOTH) bay.put(helm, place(t * 0.419, 4.393, 0.564, t * 0.203, 0.951));
      for (const t of BOTH) {
        for (const y of [6.562, 7.738]) bay.put(latch, place(t * 0.461, y, 0.137));
        for (let i = 0; i < 2; i++) bay.put(latch, place(t * 0.461, 4.787 + i * 0.722, 0.107));
      }
      // Only the clips remain on the highest rail.
      k.put(bay, place(u, 0, z, a));
    }
    for (const y of [1.65, 5.023]) k.put(latch, place(1.91 * d, y, -1.89, 0, 1.28));
    for (let i = 0; i < 4; i++) {
      const f = i / 3;
      lancet(k, d * (0.567 + 1.756 * f), 8.161 - 2.099 * f, -1.48, 0.136, 0.941, BRASS, 0.16);
    }
  }
  arch(k, 0, 6.066, -0.611, 2.858, 3.949, 0.302, ASH, 1.166, 13);
  arch(k, 0, 6.066, 0.451, 2.746, 3.781, 0.122, BONE, 0.144, 12);
  arch(k, 0, 6.066, 0.548, 2.58, 3.511, 0.051, BRASS, 0.072, 12);
  lining(k);
  return k;
}
export function harness(s, p) {
  s.model(p, '12 · the empty press', press(), -23, 0, 0, PI / 2, true, s.sheen);
  s.block(p, -23, 0, 18, 6, PI / 2, 11.989);
  apartments(s, p);
  for (const d of BOTH) {
    light(s, p, -18.902, 0, 8.197 * d, 1.087);
  }
}
export function loft(s, p) {
  for (const d of BOTH) {
    const k = new Kit();
    for (let i = -1; i <= 1; i++) {
      const z = 2.2 * i;
      k.put(rack(), place(z, 0, 0));
      k.put(breastplate(), place(z, 1.222, 0.664, 0, 1.224));
      k.put(sallet(), place(z, 3.213, 0.572, -0.23, 1.053));
    }
    s.model(p, 'open press', k, d * 6.748, 0, 0, (-d * PI) / 2, true, s.sheen).scale.setScalar(0.769);
    s.block(p, 6.74 * d, 0, 1.764, 5.106, 0, 8.629);
  }
}
