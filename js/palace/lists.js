// 06 · A formal tilting ground. Only the thin brass sighting line
// continues across the centre, so the Tide crossing remains level.
import { cyl, tor, cone } from '../gfx.js';
import { Kit, place, sheet } from '../props.js';
import {
  BOTH,
  SLATE,
  LEAD,
  BRASS,
  GOLD,
  ASH,
  PALE,
  WOOD,
  BLOOD,
  BONE,
  stone,
  bevel,
  rod,
  arch,
  lancet,
  needle,
  rib,
  frame,
} from './stone.js';
import { pair } from './guard.js';
import { triforium } from './vault.js';
import { banner, light } from './heraldry.js';
import { arcade } from './bays.js';

const { PI, sin, cos } = Math;

// A drape pinned at both corners. The braid traces the sag, including
// around the sides of the judges' canopy.
function swag(k, x, y, z, width, drop) {
  const point = (u, v) => {
    const fall = 4 * u * (1 - u);
    return [
      x + (u - 0.5) * width,
      y - drop * (0.73 * fall + v * (0.19 + 0.13 * fall)),
      z + 0.111 * fall + 0.023 * sin(23 * u + 2 * v),
    ];
  };
  k.add(sheet(16, 5, point), BLOOD, { tex: ['worn'], two: true });
  for (const v of [0.223, 0.94])
    rib(
      k,
      Array.from({ length: 17 }, (_, j) => point(j / 16, v)),
      0.021,
      GOLD,
      0.035,
      5
    );
}
export function boxSeat() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 4, 0.191, 3.99, 0.21, ASH);
  bevel(k, 0, 0.179, 0, 3.439, 1.011, 2.921, 0.243, SLATE);
  bevel(k, 0, 1.171, 0, 3.945, 0.198, 3.554, 0.241, PALE);
  for (const d of BOTH) {
    arch(k, d * 0.803, 0.549, 1.493, 0.733, 0.543, 0.109, ASH, 0.159, 7);
    for (const f of BOTH) {
      const x = d * 1.676,
        z = f * 1.498;
      k.add(cyl(0.094, 0.122, 2.433, 8), PALE, { p: [x, 2.578, z], tex: ['vein'] });
      k.add(cyl(0.157, 0.177, 0.38, 7), BRASS, { p: [x, 1.58, z] });
      needle(k, x, 3.627, z, 0.159, 1.143, ASH);
      k.add(cone(0.136, 0.63, 8), GOLD, { p: [x, 4.48, z] });
    }
    const a = new Kit();
    arch(a, 0, 3.086, 0, 1.411, 0.66, 0.139, PALE, 0.107, 8);
    swag(a, 0, 3.834, 0.146, 2.977, 0.618);
    // Gather a side curtain at the tie and let the free end fall out.
    const curtain = sheet(12, 12, (u, v) => [
      -1.428 + u * (0.217 + 1.053 * v ** 3 + 0.267 * (1 - v) ** 3),
      1.434 + 2.224 * v,
      0.082 * cos(22 * u) + 0.162 * sin(PI * v),
    ]);
    a.add(curtain, BLOOD, { two: true, tex: ['worn'] });
    rod(a, [-1.541, 2.214, 0.203], [-1.087, 2.297, 0.203], 0.042, BRASS);
    k.put(a, place(d * 1.671, 0, 0, (d * PI) / 2));
    arch(k, d * 0.811, 3.094, 1.441, 0.78, 0.639, 0.084, PALE, 0.079, 7);
    swag(k, d * 0.811, 3.766, 1.492, 1.665, 0.521);
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.462;
    stone(k, x, 1.714, 1.591, 0.085, 0.665, 0.151, PALE);
    if (i < 3) arch(k, x + 0.231, 1.797, 1.592, 0.233, 0.239, 0.044, ASH, 0.088, 5);
  }
  stone(k, 0, 2.038, 1.618, 3.448, 0.122, 0.253, BRASS);
  stone(k, 0, 1.701, 0.081, 2.651, 0.58, 1.147, WOOD, 0, 'plank');
  stone(k, 0, 1.984, 0.123, 2.637, 0.194, 1.13, BLOOD);
  stone(k, 0, 2.103, -0.443, 2.718, 1.3, 0.173, WOOD, 0, 'plank');
  for (const y of [2.218, 2.647]) stone(k, 0, y, -0.418, 2.751, 0.077, 0.25, BRASS);
  for (let j = 0; j < 8; j++) {
    const f = j / 8;
    stone(k, 0, 3.81 + 0.117 * j, 0, 3.972 - 0.937 * f, 0.153, 3.876 - 3.825 * f, SLATE, 0, 'tile');
  }
  stone(k, 0, 4.738, 0, 3.256, 0.148, 0.413, BRASS);
  for (const d of BOTH) lancet(k, d * 1.536, 4.671, 0, 0.104, 0.329, PALE);
  return k;
}

export function tilt() {
  const k = new Kit();
  for (const x of [-3.641, 0, 3.641]) {
    bevel(k, x, 0, 0, 0.717, 0.21, 0.842, 0.096, SLATE);
    bevel(k, x, 0.21, 0, 0.463, 1.301, 0.486, 0.086, ASH);
    bevel(k, x, 1.51, 0, 0.597, 0.125, 0.678, 0.094, BRASS, 0.026);
    stone(k, x, 1.236, 0, 0.584, 0.309, 0.467, LEAD);
    lancet(k, x, 1.613, 0, 0.107, 0.31, GOLD);
  }
  for (const d of BOTH) {
    stone(k, d * 1.948, 1.264, 0, 3.703, 0.194, 0.286, WOOD, 0, 'plank');
    stone(k, d * 1.928, 1.396, 0, 3.568, 0.071, 0.282, BRASS);
    for (let j = 0; j < 5; j++) {
      const x = d * (0.58 + j * 0.68);
      stone(k, x, 0.626, 0, 0.129, 1.165, 0.159, PALE);
      if (j < 4) arch(k, x + d * 0.34, 0.824, 0, 0.327, 0.338, 0.06, ASH, 0.085, 4);
    }
    swag(k, d * 1.942, 1.366, 0.153, 3.523, 0.751);
    for (const f of BOTH) k.add(tor(0.139, 0.032, 9), BRASS, { p: [d * 1.942 + f * 1.544, 1.285, 0.243] });
  }
  // Empty fork and the two bolt holes under the top rail.
  for (const x of [-3.493, -2.961]) {
    rod(k, [x, 0.17, 0.26], [x, 1.5, 0.337], 0.048, LEAD);
    for (const d of BOTH) rod(k, [x, 1.5, 0.337], [x + 0.12 * d, 1.788, 0.344], 0.036, BRASS);
  }
  return k;
}
export function lanes(s, p) {
  // Each gallery is a single long roof line. The paired arcades
  // spring above a stair to the judges on one side, the watch opposite.
  for (const d of BOTH) {
    const x = 24.475 * d,
      a = (-d * PI) / 2;
    triforium(s, p, [x, -5.427], [x, 5.427], { spring: 9, floor: 15, depth: 1.716, upper: false });
    for (const side of BOTH) {
      const z = side * 5.427;
      banner(s, p, x - 1.57 * d, 13.362, z, a, 1.09);
    }
    // Leave a through lane from the tilting ground to the balance.
    pair(s, p, d * 11.91, 21.89, PI, { fine: true });
    light(s, p, d * 6.964, 0, 21.85, 0.982);
    arcade(s, p, 12.5 * d, 24.77, PI, 1, { flags: 2, chains: 1, tops: 2 });
  }
  pair(s, p, -12.721, -22.3, 0, { fine: false });
  // The physical centre rail ends before the circle. Its answering
  // mark on the far side is set into the stone, clear of both aisles.
  s.repeat('06 · rail and drapes', tilt, place(p.x, p.y, p.z - 22.574, PI / 2), { cut: 0.098 });
  s.block(p, 0, -22.574, 8, 0.842, PI / 2, 1.923);
  light(s, p, -2.13, 0, -19.471, 0.816);
  light(s, p, 2.13, 0, -19.471, 0.816);
  for (const d of BOTH)
    for (const t of BOTH) {
      const x = d * 21,
        z = t * (d === 1 ? 10.44 : 9.717),
        a = (-d * PI) / 2;
      const at = frame(x, 0, z, a);
      const [u, , v] = at(-d * t * 2, 0, 0.813);
      const [q, , r] = at(d * t * 4, 0, 0);
      s.repeat('06 · rail and drapes', tilt, place(p.x + u, p.y, p.z + v, a), { cut: 0.098 });
      s.repeat('06 · judge box', boxSeat, place(p.x + q, p.y, p.z + r, a), { cut: 0.142 });
      s.block(p, u, v, 8, 0.842, a, 1.923);
      s.block(p, q, r, 4, 3.971, a, 5);
      light(s, p, x, 0, t * 18.91, 0.965);
      arcade(s, p, x + d * 3.475, t * 13.427, a, 2, { chains: 2, flags: 0 });
    }
}
export function judgement(s, p) {
  s.model(p, 'judges’ dais', boxSeat(), 5.61, 0, 0, -PI / 2).scale.setScalar(1.308);
  s.block(p, 5.61, 0, 5.27, 5.27, 0, 6.128);
  for (const d of BOTH) light(s, p, 1.08, 0, d * 4.681, 0.813);
}

export function lances(s, p) {
  const k = new Kit();
  for (const d of BOTH) {
    bevel(k, d * 2.122, 0, 0, 0.869, 0.216, 0.852, 0.164, SLATE);
    k.add(cyl(0.079, 0.166, 1.639, 8), BRASS, { p: [d * 2.122, 0.953, 0] });
    for (const f of BOTH) rod(k, [d * 2.122, 1.674, 0], [d * 2.122, 1.965, f * 0.24], 0.077, BRASS, 0.042);
  }
  for (const [y, c] of [
    [1.842, BLOOD],
    [2.134, ASH],
  ]) {
    rod(k, [-4.331, y, 0], [3.437, y, 0], 0.135, c, 0.054);
    rod(k, [3.436, y, 0], [4.287, y, 0], 0.121, BONE, 0.005);
    for (let j = 0; j < 6; j++) rod(k, [-3.72 + 0.23 * j, y, 0], [-3.669 + 0.23 * j, y, 0], 0.139, GOLD);
  }
  s.model(p, 'the long lance', k, 4.116, 0, 0, -PI / 2);
  s.block(p, 4.116, 0, 8.596, 0.651, -PI / 2, 2.239);
}
