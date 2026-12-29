// 08. At the fourth landing the two branches share a threshold. Pipes
// on the left, bells on the right. Neither continues beyond the portal.
import { lathe } from '../props.js';
import { BOTH, INK, SLATE, LEAD, WOOD, PALE, BRASS, GOLD, rod, rib, arch, stone } from './stone.js';
import { cap, shaft, ogive } from './architecture.js';
import { plinth, panels, rank, foil, TIN, SEA } from './carving.js';
import { caseRow, thurible } from './casing.js';
import { chain } from './mechanism.js';

const { PI, sin, cos } = Math;

// The side cases also screen the rose from the duel courts. Slender
// high ranks show which way the next landing lies from either branch.
function caseWall(c, s, x, y, z) {
  // Carry both returns back into the sides of the stair. The glazier's
  // passage crosses above the western tie, with the east open to the sky.
  c.mount(x - s * 5.04, y, z, 0, 1, K => {
    const inside = -5.04 * s;
    shaft(K, inside, -7.36, 0, 11.11, 0.59, 8);
    stone(K, inside, -7.16, 0, 1.87, 0.49, 2.18, SLATE);
    stone(K, inside, -7.33, 0, 1.94, 0.09, 2.24, BRASS);
    rod(K, [inside, -7.29, 0], [inside, -9.31, 0], 0.59, LEAD, 0.063);
    rod(K, [inside, -5.68, 0], [-s * 8.57, 0.68, 0], 0.32, SLATE, 0.51);
    ogive(K, 0, -7.14, 0, 5.04, 6.24, 0.52);
    stone(K, 0, -0.57, 0, 10.09, 0.72, 1.36, SLATE, 0, 'ashlar');
    stone(K, 0, -0.31, 0, 10.11, 0.13, 1.45, BRASS);
    for (const t of BOTH) {
      rod(K, [3.76 * t, -4.26, 0], [4.39 * t, -0.57, 0], 0.21, LEAD, 0.33);
      rod(K, [2.51 * t, -2.44, 0], [2.51 * t, -0.56, 0], 0.087, GOLD, 0.17);
    }
  });
  const yaw = (-s * PI) / 2;
  caseRow(c, x, y, z, yaw, 4, { open: s < 0 ? 0 : 3 });
  c.mount(x, y, z, yaw, 1, K => {
    for (const i of [-3, -1, 1, 3]) {
      const u = i * 2;
      const h = 8.33 - 0.72 * Math.abs(i);
      rank(K, u, 7.49, -0.33, 3.71, 7, v => h + 0.73 * v * s, TIN);
      stone(K, u, -1.45, 0, 4, 2.96, 2.42, SLATE, 0, 'blocks');
      ogive(K, u, -6.61, 0, 2, 3.96, 0.39);
      for (const q of BOTH) {
        stone(K, u + q * 1.84, -11.54, 0, 0.32, 17.1, 1.32, INK, 0, 'blocks');
        stone(K, u + q * 1.82, -4.83, 0.66, 0.21, 6.38, 0.34, BRASS);
      }
    }
    for (const u of [-8, 0, 8]) {
      shaft(K, u, 7.51, 0, 5.53, 0.42);
      cap(K, u, 13.04, 0, 0.44);
      shaft(K, u, -21, 0, 21, 0.77);
    }
    chain(K, [-8, 13, 0.71], [0, 13, 0.71], 1.53);
    chain(K, [0, 13, 0.71], [8, 13, 0.71], 1.53);
  });
}

function pipeScreen(c, x, y, z) {
  c.mount(x, y, z, 0.23, 1, K => {
    plinth(K, 0, 0, -0.18, 5.62, 0.28, 1.92, 0.14, SLATE);
    panels(K, 0, 0.28, 0.21, 5.46, 1.48, 7);
    rank(K, 0, 1.77, -0.11, 5.31, 15, v => 5.04 - 2.98 * Math.abs(v), TIN);
    for (const s of BOTH) {
      shaft(K, s * 2.81, 0, 0, 3.59, 0.227);
      cap(K, s * 2.81, 3.59, 0, 0.28);
    }
  });
  for (let i = -2; i <= 2; i++) c.solid(x + i * 1.09, y, z - i * 0.249, 0.914);
}

function bellScreen(c, x, y, z) {
  c.mount(x, y, z, -0.23, 1, K => {
    for (const i of [-1, 0, 1]) {
      shaft(K, i * 2.85, 0, 0, 4.36, 0.28, 6);
      cap(K, i * 2.85, 4.37, 0, 0.32);
    }
    for (const s of BOTH) {
      const u = s * 1.425;
      ogive(K, u, 4.33, 0, 1.42, 1.91, 0.22);
      rod(K, [u, 5.82, 0], [u, 4.61, 0], 0.063, GOLD);
      stone(K, u, 4.29, 0, 2.78, 0.224, 0.32, WOOD);
      K.add(
        lathe(
          [
            [0.77, 0],
            [0.82, 0.07],
            [0.79, 0.16],
            [0.59, 0.36],
            [0.49, 0.82],
            [0.47, 1.18],
            [0.38, 1.36],
            [0.11, 1.42],
            [0, 1.61],
          ],
          16
        ),
        SEA,
        { p: [u, 2.89, 0], tex: ['aged'] }
      );
      rod(K, [u, 3.08, 0], [u, 3.15, 0], 0.754, BRASS, 0.702, 16);
      rod(K, [u, 3, 0], [u, 2.66, 0], 0.096, LEAD, 0.13, 8);
    }
  });
  for (const i of [-1, 0, 1]) c.solid(x + i * 2.77, y, z + i * 0.643, 0.44);
}

// A second, taller arch rises behind the crest. From the foot one
// sees the heart of the rose through it. The outer glass and broken
// shoulder only clear the two shafts as the player reaches the top.
function crown(c, x, y, z) {
  c.mount(x, y, z, 0, 1, K => {
    for (const s of BOTH) {
      const u = s * 3.13;
      shaft(K, u, 0, 0, 8.42, 0.54);
      cap(K, u, 8.42, 0, 0.48);
      for (const v of BOTH) {
        shaft(K, u + 0.46 * v, 0, 0.41, 8.61, 0.189, 6);
        cap(K, u + 0.46 * v, 8.61, 0.42, 0.21);
      }
      shaft(K, s * 8.83, 0, 0, 6.78, 0.42);
      cap(K, s * 8.83, 6.78, 0, 0.39);
      // Slender arched stays leave the skyline open between the pipes.
      const path = [
        [8.83, 5.21],
        [8.42, 6.69],
        [7.76, 7.61],
        [6.81, 8.33],
        [5.39, 8.87],
        [4.26, 9.38],
        [3.17, 10.33],
        [2.27, 11.29],
      ].map(([a, b]) => [s * a, b, 0]);
      rib(K, path, 0.24, SLATE, 0.41, 8);
      rib(
        K,
        path.map(([u, v]) => [u, v, 0.39]),
        0.053,
        GOLD,
        0.06
      );
      ogive(K, s * 5.96, 4.91, 0, 2.87, 3.34, 0.24);
      stone(K, s * 5.87, 4.16, 0, 5.62, 0.292, 1.13, SLATE);
      stone(K, s * 5.87, 4.35, 0, 5.62, 0.091, 1.26, BRASS);
      if (s < 0) {
        rank(K, s * 5.95, 4.41, 0, 4.97, 13, v => 4.21 + 1.57 * v, TIN);
        rod(K, [-8.31, 6.08, 0.31], [-3.62, 8.43, 0.31], 0.084, GOLD);
      } else {
        for (const i of BOTH) arch(K, 5.96 + i * 1.37, 4.44, 0, 1.28, 2.02, 0.13, BRASS, 0.26);
        foil(K, null, 5.96, 6.77, 0, 0.78, undefined, 5);
        rod(K, [5.96, 4.43, 0], [5.96, 6.02, 0], 0.093, PALE);
        rod(K, [5.96, 7.57, 0], [5.96, 8.55, 0], 0.063, GOLD);
      }
      chain(K, [s * 8.84, 6.69, 0], [s * 18.83, 8.83, 2.68], 2.14, 0.063);
      const reach = 3.27 + Math.sin(0.23) * (s < 0 ? 2.81 : 2.85);
      const end = s < 0 ? 3.58 : 4.31;
      const joint = [s * 8.98, end, reach];
      rod(K, [s * 8.83, end, 0], joint, 0.161, SLATE, 0.161, 8);
      rod(K, [s * 8.83, 6.64, 0], joint, 0.118, BRASS, 0.161);
      rod(K, [s * 8.83, 2.97, 0], joint, 0.09, GOLD, 0.12);
      stone(K, s * 8.98, end, reach, 0.6, 0.137, 0.6, BRASS);
    }
    for (const z of [-0.38, 0.38]) {
      ogive(K, 0, 7.77, z, 3.08, 4.56, 0.341);
      arch(K, 0, 7.64, z, 2.64, 3.51, 0.132, GOLD);
    }
    for (const s of BOTH)
      rib(
        K,
        [
          [s * 2.73, 7.52, 0.69],
          [s * 2.35, 8.36, 0.69],
          [s * 1.77, 9.31, 0.69],
          [0, 11.16, 0.69],
        ],
        0.056,
        BRASS,
        0.084
      );
    stone(K, 0, 12.39, 0, 0.82, 0.24, 1.73, PALE);
    cap(K, 0, 12.51, 0, 0.249);
  });
  for (const s of BOTH) {
    c.solid(x + s * 3.13, y, z, 0.82);
    c.solid(x + s * 8.83, y, z, 0.63);
    c.put('Flowers', x + s * 8.91, y + 4.46, z + 0.76, 0.51 * s, 1.07);
    thurible(c, x + s * 13.85, y + 5.62, z + 1.34, 1.46, 0.73);
  }
}

// A flying return high above the glazier’s walk. Passing beneath this
// last raised choir rank brings the west side of the wheel into view.
function westReturn(c, x, y, z) {
  c.mount(x, y, z, 0, 1, K => {
    const at = (u, h, d = 0) => [-u, h, d + (2.68 * (u - 8.83)) / 10.09];
    const path = [
      [8.83, 5.21],
      [9.36, 6.38],
      [10.06, 7.35],
      [11.16, 8.06],
      [12.43, 8.67],
      [13.94, 9.19],
      [15.07, 8.7],
      [16.18, 7.93],
      [17.28, 6.94],
      [18.14, 5.61],
      [18.91, 3.28],
    ];
    for (const [lift, r] of [
      [0, 0.27],
      [-0.53, 0.137],
    ]) {
      rib(
        K,
        path.map(([u, h]) => at(u, h + lift)),
        r,
        SLATE,
        r * 1.4
      );
      rib(
        K,
        path.map(([u, h]) => at(u, h + lift, 0.08 + r)),
        0.052,
        GOLD
      );
    }
    for (const [u, h] of path.slice(2, 6)) rod(K, at(u, h), at(u, 9.44), 0.086, BRASS, 0.17);
    for (const d of [-0.67, 0.67]) rod(K, at(9.98, 9.42, d), at(14.42, 9.42, d), 0.114, GOLD, 0.114);
    rod(K, at(9.95, 9.31), at(14.44, 9.31), 0.73, INK, 0.73, 8);
    rank(K, -12.15, 9.87, 0.96, 3.89, 7, v => 3.86 - 1.34 * v, TIN);
    rod(K, at(10.37, 11.42, 0.93), at(13.91, 13.12, -0.06), 0.062, BRASS, 0.062);
  });
}

function crest(c, { x, y, z }) {
  crown(c, x, y, z - 3.95);
  westReturn(c, x, y, z - 3.95);
  c.put('Portal', x, y, z - 2.78, 0);
  pipeScreen(c, x - 6.24, y, z - 0.68);
  bellScreen(c, x + 6.24, y, z - 0.68);
  for (const s of BOTH) {
    c.solid(x + 2.16 * s, y, z - 2.78, 0.69);
    c.put('Spire', x + s * 3.77, y, z + 5.1, 0);
    c.solid(x + s * 3.77, y, z + 5.1, 0.61);
    c.put('Flowers', x + s * 4.24, y + 0.53, z + 6.23, 0, 1.31);
    c.lantern(x + s * 5.34, y, z + 4.71, 0.89);
    c.mount(x + 5.69 * s, y, z + 5.91, 0, 1, K => {
      ogive(K, 0, -5.12, 0, 2.09, 3.81, 0.246);
      arch(K, 0, -5.23, 0.44, 2.02, 3.84, 0.071, GOLD);
      for (const t of BOTH) shaft(K, t * 2.08, -12.34, 0, 7.27, 0.41);
    });
    caseWall(c, s, x + s * 18.92, y - 4, z - 1.27);
  }
}

function apron(c, { x, y, z }) {
  for (const s of BOTH) {
    const u = x + 6.95 * s,
      v = z - 4.58,
      yaw = -0.36 * s;
    c.mount(u, y, v, yaw, 1, K => {
      plinth(K, 0, 0, 0, 4.23, 0.22, 2.24, 0.51, SLATE);
      plinth(K, 0, 0.22, 0, 4.16, 0.077, 2.16, 0.48, GOLD);
      ogive(K, 0, 4.84, 0, 1.92, 2.47, 0.214);
      for (const t of BOTH) {
        shaft(K, t * 1.94, 0.25, 0, 4.62, 0.202, 6);
        cap(K, t * 1.94, 4.87, 0, 0.235);
      }
    });
    c.furniture('Bell', u, y + 0.303, v, yaw);
    thurible(c, u, y + 7.23, v, 1.57, 0.68);
    c.lantern(x + s * 7.08, y, z + 4.73, 0.94);
    c.furniture('Censer', x + s * 7.58, y, z + 8.61);
    c.put('Flowers', x + s * 6.61, y + 0.23, z + 11.12, 0, 1.13);
    // The two fine lines of brass from each duel bend into the new
    // seam in the fan, without raising the flat processional floor.
    for (const d of [-0.13, 0.13])
      for (let i = 0; i < 8; i++) {
        const at = j => [x + s * (8.9 - (5.94 + d) * sin((j * PI) / 16)), y - 0.021, z - 10.96 * (1 - cos((j * PI) / 16))];
        rod(c.k, at(i), at(i + 1), 0.041, GOLD, 0.041, 6);
      }
  }
}

export function finalRefrain(c, p) {
  if (p.role === 'crest') crest(c, p);
  else apron(c, p);
}
