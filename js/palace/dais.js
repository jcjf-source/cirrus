// Dress the tall end of the processional hall. The service gate, the
// cross-braces and the eastern gallery share one wall. No second throne
// is necessary, even from the far side of the great doors.
import { cyl, sph, tor } from '../gfx.js';
import { Kit, place, sheet } from '../props.js';
import {
  BOTH,
  LEAD,
  INK,
  SLATE,
  PALE,
  ASH,
  BRASS,
  BONE,
  GOLD,
  BLOOD,
  stone,
  arch,
  rod,
  rib,
  lancet,
  bevel,
  foil,
} from './stone.js';
import { arcade, tracery } from './bays.js';
import { lunette, vault, tympanum, triforium, spandrel } from './vault.js';
import { banner } from './heraldry.js';

const { PI, sin, cos } = Math;

// Each pricket is set at a different height. Model the short wax tails
// and the collars separately from the tips that feed the game's glow.
function candles(s, p) {
  const wax = new Kit(),
    flame = new Kit();
  for (const d of BOTH) {
    const x = d * 4.764,
      z = -21.876;
    wax.add(cyl(0.163, 0.226, 0.263, 9), LEAD, { p: [x, 0.619, z] });
    wax.add(cyl(0.074, 0.116, 2.57, 9), BRASS, { p: [x, 1.812, z] });
    for (const h of [0.786, 1.116, 1.988, 2.167, 2.712, 3.096])
      wax.add(cyl(0.138, 0.163, 0.128, 9), GOLD, { p: [x, h, z] });
    for (const f of BOTH) {
      const points = [
        [0.008, 0.991],
        [0.082, 0.855],
        [0.305, 0.663],
        [0.546, 0.535],
      ];
      for (const q of BOTH)
        rib(
          wax,
          points.map(([u, v]) => [x + u * 0.254 * f, v - 0.041, z + q * u]),
          0.054,
          BRASS
        );
      const scroll = [
        [0, 2.209],
        [0.349, 2.311],
        [0.527, 2.271],
        [0.614, 2.374],
        [0.588, 2.551],
        [0.422, 2.638],
        [0.321, 2.562],
      ];
      rib(
        wax,
        scroll.map(([u, v]) => [x + f * u, v, z]),
        0.039,
        GOLD
      );
    }
    for (let j = -3; j <= 3; j++) {
      const t = Math.abs(j);
      const a = x + 0.31 * j,
        b = 3.736 - 0.301 * t,
        c = z - 0.117 * cos(j * 2);
      if (j) {
        const bracket = [
          [x, 1.977 + 0.135 * (3 - t), z],
          [x + 0.131 * j, 2.474 + 0.066 * (3 - t), z],
          [a, 2.687 + 0.208 * (3 - t), c],
          [a, b, c],
        ];
        rib(wax, bracket, 0.046, BRASS, 0.051, 6);
      } else rod(wax, [x, 3.04, z], [a, b, c], 0.067, BRASS);
      wax.add(cyl(0.146, 0.078, 0.126, 8), BRASS, { p: [a, b, c] });
      wax.add(tor(0.134, 0.026, 10), GOLD, { p: [a, b + 0.059, c], r: [PI / 2, 0, 0] });
      const h = 0.487 + 0.197 * cos(13 * j + d * 0.684);
      wax.add(cyl(0.077, 0.085, h, 8), BONE, { p: [a, b + 0.047 + h / 2, c] });
      wax.add(cyl(0.021, 0.034, h * 0.39, 6), PALE, { p: [a + 0.034, b + h * 0.78, c + 0.065] });
      const he = b + h + 0.143;
      rod(wax, [a, he - 0.112, c], [a, he, c], 0.016, INK, 0.009);
      lancet(flame, a, he - 0.073, c, 0.07, 0.265, 0xffd78e, 0.714, 7);
      s.w.halos.push([p.x + a, p.y + he + 0.071, p.z + c, t % 2 ? 0.728 : 0.948, 0xffaa57]);
    }
  }
  s.model(p, 'Tallow and chased brass', wax, 0, 0, 0, 0, true, s.sheen);
  s.model(p, 'Pricket flames', flame, 0, 0, 0, 0, false, s.w.glow);
}

function silk(far = false) {
  const k = new Kit();
  const at = (u, v, d = 0) => {
    const x = 6.203 * (u - 0.5);
    const t = 4 * u * (1 - u);
    const f = sin(12 * u + 4 * v) + 0.54 * cos(27 * u - 6 * v);
    return [x, -0.599 * v - t * (1.051 + 1.007 * v) - 0.195 * f, 0.376 * sin(PI * u) + 0.103 * f + d];
  };
  k.add(sheet(far ? 9 : 19, far ? 2 : 6, at), BLOOD, { tex: ['worn'], two: true });
  for (const d of BOTH) rod(k, [3.01 * d, -0.16, 0.13], [3.85 * d, -0.02, -0.166], 0.047, BRASS);
  if (far) return k;
  for (const v of [0.079, 0.886, 0.993])
    rib(
      k,
      Array.from({ length: 20 }, (_, i) => at(i / 19, v, 0.039)),
      0.026,
      BRASS
    );
  for (const d of BOTH) {
    const x = 2.972 * d;
    k.add(sph(0.171, 8), GOLD, { p: [x, -0.139, 0.176] });
    rod(k, [x, -0.191, 0.177], [x, -1.027, 0.242], 0.035, BRASS);
    k.add(cyl(0.092, 0.161, 0.441, 9), GOLD, { p: [x, -1.178, 0.242] });
  }
  return k;
}

function rear() {
  const k = new Kit();
  tympanum(k, 15, -1.231, 25.34, 13.224);
  // This panel starts above the braces on the outside. Seen from the
  // stair they are still visible through the service opening.
  stone(k, 0, 14.614, -1.04, 21.37, 1.268, 0.952, LEAD, 0, 'ashlar');
  for (const d of BOTH) {
    const u = d * 10.166;
    stone(k, u, 7.334, -0.283, 0.665, 14.648, 2.736, SLATE, 0, 'blocks');
    for (const f of BOTH) {
      k.add(cyl(0.234, 0.267, 14.89, 9), ASH, { p: [u + 0.223 * f, 7.467, 1.052], tex: ['vein'] });
      for (const y of [1.397, 6.149, 8.911, 10.813, 12.398])
        k.add(cyl(0.317, 0.368, 0.199, 9), BRASS, { p: [u + 0.223 * f, y, 1.051] });
    }
    for (const h of [0.12, 0.6, 2.018, 9.221, 11.805, 13.497]) bevel(k, u, h, 0.091, 1.242, 0.297, 2.868, 0.145, PALE);
    for (let i = 1; i <= 4; i++) {
      const x = d * (1.121 + 1.917 * i);
      const y = 12.184 + 10.813 * Math.sqrt(1 - (x / 10.643) ** 2);
      foil(k, x, y, -0.051, i < 4 ? 0.639 : 0.482, BRASS, 5, 0.066);
      rod(k, [x, y - 0.386, -0.039], [x, 15.021, -0.091], 0.054, ASH);
    }
  }
  arch(k, 0, 11.627, 1.003, 10.17, 10.806, 0.565, SLATE, 1.118, 16);
  arch(k, 0, 11.753, 2.121, 9.843, 10.365, 0.191, PALE, 0.221, 15);
  arch(k, 0, 11.753, 2.328, 9.609, 10.138, 0.069, BRASS, 0.097, 15);
  // The pilasters stop at the two jambs. Give the little gate its own
  // stone reveal and tuck its upper edge below a shuttered lancet.
  const a = 14;
  spandrel(k, a, 4.301, 1.065, 2.368, 2.54, 8.226, 1.139, SLATE, 10);
  stone(k, a, 11.582, 0.894, 7.172, 6.814, 1.276, LEAD, 0, 'blocks');
  for (const d of BOTH) {
    const x = a + 3.081 * d;
    stone(k, x, 4.14, 1.036, 1.395, 8.235, 1.116, SLATE, 0, 'ashlar');
    for (const y of [0.63, 1.87, 4.069, 7.638]) stone(k, x, y, 1.065, 1.358, 0.171, 1.47, ASH);
    stone(k, x, 11.289, 1.428, 0.286, 6.806, 0.526, ASH, 0, 'ashlar');
    const u = a + d * 1.259;
    for (const f of BOTH) {
      const q = 1.239 * f + 1.121;
      arch(k, u, 10.67, q, 1.197, 2.153, 0.122, ASH, 0.18, 9);
      for (const t of BOTH) k.add(cyl(0.096, 0.137, 2.899, 7), ASH, { p: [u + t * 1.145, 9.274, q], tex: ['vein'] });
      tracery(k, u, 11.613, q, 0.574, 0.067, BRASS);
    }
  }
  arch(k, a, 10.01, 2.068, 2.711, 3.886, 0.224, ASH, 0.274, 11);
  foil(k, a, 7.751, 1.767, 0.699, GOLD, 5, 0.073);
  for (const h of [8.414, 14.663]) stone(k, a, h, 1.094, 7.458, 0.183, 2.193, PALE);
  return k;
}

export function dais(s, p) {
  candles(s, p);
  const side = 24.883,
    deep = 28.659;
  s.model(p, 'Service gallery and high choir', rear(), 0, 0, -27.625);
  for (const x of [-10.166, 10.166]) s.block(p, x, -27.517, 1.286, 2.988, 0, 14.83);
  for (const x of [10.934, 17.066]) s.block(p, x, -26.579, 1.448, 1.641, 0, 14.93);
  // Extend the backing from the west pilaster to the service door.
  // Otherwise sliding along the lip fits through the 9 cm gap behind
  // the last pier. The door and the passage at x = 14 remain clear.
  s.join(p, 0.47, -31, 22.56, 4.8);
  for (const d of BOTH) {
    const x = side * d;
    const yaw = (-d * PI) / 2;
    const n = d < 0 ? 4 : 3;
    const low = -deep + n * 8,
      high = deep - (5 - n) * 8;
    arcade(s, p, x, low - 4 * n, yaw, n, { flags: 2, chains: 2, tops: 0 });
    arcade(s, p, x, high + 4 * (5 - n), yaw, 5 - n, { flags: 2, tops: 0 });
    triforium(s, p, [x, low], [x, high], { floor: 15, spring: 9, depth: 2.13, upper: false });
    lunette(s, p, x, 0, yaw, deep, 15, 15.52);
    arcade(s, p, d * 16.883, deep, PI, 2, { flags: 2, tops: 0, skip: [d < 0 ? 2 : 0] });
    if (d < 0) arcade(s, p, -16.883, -deep, 0, 2, { skip: [0], chains: 1, tops: 0 });
    else arcade(s, p, 20.883, -deep, 0, 1, { skip: [1], chains: 1, tops: 0 });
    const keys = d < 0 ? [-20.883, -12.883] : [20.883];
    for (const key of keys) {
      s.repeat('Crimson festoon', silk, place(p.x + key, p.y + 10.309, p.z - deep + 1.167), {
        cut: 0.104,
        far: () => silk(true),
      });
    }
    banner(s, p, 10.34 * d, 12.448, -25.887, 0, 0.689, true);
    // Cornice across the mitre where the last end bay meets the wall.
    const c = new Kit();
    stone(c, 0, 14.477, 0, 2.113, 0.817, 2.333, SLATE, 0, 'ashlar');
    stone(c, 0, 14.912, 0, 2.311, 0.195, 2.557, PALE);
    s.model(p, 'Mitred cornice', c, x, 0, deep);
  }
  triforium(s, p, [8.883, deep], [-8.883, deep], {
    floor: 14.999,
    spring: 9.325,
    depth: 2.014,
    upper: false,
    lift: true,
  });
  for (const d of BOTH) lunette(s, p, 0, deep * d, d > 0 ? PI : 0, side, 15, 15.52);
  vault(s, p, 0, 0, side, deep, 15, 15.52);
}
