// 11. The working side of the instrument. The wind chests are joined
// with oak and copper. Players can walk right behind all three manuals.
import { cyl, tor } from '../gfx.js';
import { BOTH, INK, PALE, SLATE, PEARL, WOOD, GOLD, BRASS, LEAD, frame, lintel, stone, rod, rib, arch } from './stone.js';
import { cap, shaft, ogive } from './architecture.js';
import { panels, plinth, pipe, rank, COPPER, SEA } from './carving.js';
import { gear, chain } from './mechanism.js';

import { caseRow, thurible } from './casing.js';

const { PI, abs } = Math;

// Repetition of two and three dark keys, with individual bone caps and
// a strip of red felt. The actual moving lever lives on stairKeys.
function manual(K, x, y, z, n, pitch) {
  const width = n * pitch;
  stone(K, x, y - 0.063, z, width + 0.17, 0.162, 0.83, WOOD, 0, 'plank');
  for (let i = 0; i < n; i++) {
    const u = x + pitch * (i - (n - 1) * 0.5);
    stone(K, u, y + 0.045, z, pitch * 0.947, 0.076, 0.71, i % 7 === 1 ? PALE : PEARL);
    if (i < n - 1 && i % 7 !== 2 && i % 7 !== 6) stone(K, u + 0.5 * pitch, y + 0.119, z - 0.109, pitch * 0.53, 0.112, 0.42, INK);
  }
  stone(K, x, y + 0.092, z - 0.353, width, 0.079, 0.073, [0x371224, 0x901d3b]);
  stone(K, x, y - 0.06, z + 0.413, width + 0.13, 0.035, 0.041, GOLD);
}

function station(c, x, y, z, yaw) {
  c.mount(x, y, z, yaw, 1, K => {
    plinth(K, 0, 0, -0.19, 3.45, 0.12, 1.92, 0.24, WOOD);
    plinth(K, 0, 0.12, -0.19, 3.36, 0.08, 1.86, 0.19, BRASS);
    for (const s of BOTH) {
      const u = 1.45 * s;
      const flank = [
        [0.49, 0.22],
        [0.51, 0.78],
        [0.23, 1.05],
        [-0.19, 1.31],
        [-0.64, 1.79],
        [-1, 2.03],
      ];
      const path = flank.map(([v, h]) => [v, h, u]);
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1],
          b = path[i];
        lintel(K, [u, a[1], a[0]], [u, b[1], b[0]], 0.21, 0.19, WOOD);
        rod(K, [u, a[1] + 0.087, a[0]], [u, b[1] + 0.087, b[0]], 0.036, GOLD);
      }
      for (const v of [0.28, -0.74]) shaft(K, u, 0.19, v, v > 0 ? 0.64 : 1.54, 0.123, 6);
      stone(K, u, 1.14, -0.49, 0.23, 0.22, 0.98, WOOD);
    }
    manual(K, 0, 1.33, -0.59, 21, 0.127);
    manual(K, 0, 1.71, -0.96, 21, 0.127);
    stone(K, 0, 1.95, -1.32, 3.1, 0.13, 0.18, BRASS);
    // Expose the trackers and brass hinge shaft through the unpanelled
    // back. All the stationary woodwork clears the rear pivot of the key.
    for (let i = -5; i <= 5; i++) {
      const u = 0.212 * i;
      const a = [u, 0.46, -0.74],
        b = [u, 0.73 + 0.033 * i, -0.61];
      rod(K, a, b, 0.027, BRASS);
      rod(K, a, [u * 1.18, 1.61, -1.21], 0.018, PEARL);
      K.add(cyl(0.069, 0.069, 0.046, 8), GOLD, { p: a, r: [0, 0, PI / 2] });
    }
    rod(K, [-1.47, 0.46, -0.74], [1.47, 0.46, -0.74], 0.038, LEAD);
    stone(K, 0, 1.07, -0.88, 3.08, 0.072, 0.089, BRASS);
  });
  c.furniture('Keys', x, y + 0.21, z, yaw);
  const at = frame(x, y, z, yaw);
  for (const u of [-1.16, 0, 1.16]) c.solid(...at(u, 0, -0.53), 0.79);
}

// The four open backs lean toward the central passage. The high rank is
// fed from above the arch. Shorter return runs duck under the two wind boxes.
function rack(c, x, y, z, s) {
  const at = frame(x, y, z, 0.24 * -s);
  c.mount(x, y, z, -s * 0.24, 1, K => {
    plinth(K, 0, 0, 0, 6.88, 0.32, 2.26, 0.23, INK);
    panels(K, 0, 0.33, 0.74, 6.65, 1.25, 7);
    stone(K, 0, 1.58, 0, 6.82, 0.18, 2.08, BRASS);
    for (const i of [-1, 0, 1]) {
      const h = 6.57 - i * s * 0.92;
      stone(K, i * 3.24, 0.33 + h / 2, 0.85, 0.33, h, 0.42, WOOD, 0, 'plank');
      shaft(K, i * 3.24, 1.54, 1.12, h - 1.31, 0.163, 6);
      stone(K, i * 3.24, 0.27 + h, 0.87, 0.55, 0.19, 0.67, GOLD);
    }
    for (const i of BOTH) {
      const u = i * 1.62;
      lintel(K, [u - 1.61, 6.81 - (i - 1) * 0.45 * s, 0.8], [u + 1.61, 6.81 - (i + 1) * 0.45 * s, 0.8], 0.28, 0.34, WOOD);
      lintel(K, [u + 1.53 * s, 2.22, 0.8], [u - 1.53 * s, 5.49, 0.8], 0.23, 0.33, WOOD);
      for (let j = -3; j <= 3; j++) {
        const a = u + j * 0.37;
        rod(K, [a, 1.63, 0.73], [a, 6.76 - a * s * 0.28, 0.73], 0.026, j % 2 ? GOLD : COPPER);
        stone(K, a, 3.25, 0.74, 0.11, 0.22, 0.12, BRASS);
      }
    }
    for (const h of [2.31, 4.71]) {
      stone(K, 0, h, 0.94, 6.48, 0.19, 0.29, WOOD);
      stone(K, 0, h + 0.069, 1.092, 6.48, 0.028, 0.026, GOLD);
    }
    for (const i of BOTH)
      pipe(
        K,
        [
          [i * 2.83, 1.6, 1.22],
          [i * 2.83, 2.14, 1.33],
          [i * 2.45, 2.54, 1.33],
          [i * 1.1, 2.54, 1.33],
          [i * 0.87, 1.23, 1.33],
        ],
        0.14
      );
    gear(K, s * 2.1, 3.69, 1.21, 0.82, 20);
    gear(K, s * 1.24, 2.89, 1.21, 0.42, 12, GOLD);
  });
  for (const j of BOTH) c.put('Pipes', ...at(j * 1.6, 1.67, -0.17), PI - 0.24 * s, 1.2);
  c.furniture('Bellows', ...at(0, 0.28, 1.53), -0.24 * s);
  for (let i = -1; i <= 1; i++) c.solid(...at(i * 2.26, 0, 0), 1.42);
  c.lantern(...at(s * 2.69, 0, 1.69), 0.73);
}

function bed(c, { x, y, z }) {
  const rear = z - 5.75;
  c.mount(x, y, rear, 0, 1, K => {
    for (const s of BOTH) {
      shaft(K, s * 3.19, 0, 0, 7.53, 0.46);
      cap(K, s * 3.19, 7.52, 0, 0.49);
      rod(K, [s * 3.19, 7.5, 0], [s * 1.31, 4.91, 0], 0.12, BRASS);
      stone(K, s * 3.19, 1.16, 0.43, 0.46, 2.32, 0.34, WOOD);
    }
    ogive(K, 0, 6.81, 0, 3.19, 4.71, 0.37);
    arch(K, 0, 6.89, -0.98, 3.19, 4.71, 0.21, SLATE, 0.25);
    stone(K, 0, 4.84, 0, 6.44, 0.31, 1.65, WOOD, 0, 'plank');
    stone(K, 0, 4.98, 0, 6.44, 0.087, 1.69, GOLD);
    rank(K, 0, 5.07, 0, 5.63, 17, v => 5.41 - 3.18 * abs(v));
    for (const s of BOTH) {
      const edge = [
        [0, 8.49],
        [0.82, 8.06],
        [1.57, 7.53],
        [2.32, 7.42],
        [3.19, 7.73],
      ].map(([u, h]) => [s * u, h, 0.51]);
      rib(K, edge, 0.145, WOOD, 0.19);
      rib(
        K,
        edge.map(([u, h, v]) => [u, h + 0.135, v]),
        0.051,
        GOLD,
        0.078
      );
    }
  });
  for (const s of BOTH) {
    rack(c, x + 6.54 * s, y, z - 4.37, s);
    c.put('Lancet', x + 10.46 * s, y, z + 0.13, (-s * PI) / 2);
    c.solid(x + 3.19 * s, y, rear, 0.62);
    c.put('Flowers', x + s * 7.99, y + 0.62, z + 6.77, 0.39 * s);
    c.lantern(x + s * 6.34, y, z + 5.86, 0.89);
  }
  for (const i of [-1, 0, 1]) station(c, x + i * 4.8, y, z + (i ? -1.29 : 0.91), -i * 0.27);
}

// The last case of the organ is a cutaway seen from the maintenance
// side. Its open ladder is at eye level on the way down from the rose.
// Four returns feed an overhead manifold, with the outer wall cut away.
function maintenance(c, { x, y, z }) {
  const cx = x - 22.2,
    level = y + 2,
    north = z - 5.12;
  caseRow(c, cx, level, north, PI, 4, { reverse: true, open: 1 });
  c.mount(cx, level, z, 0, 1, K => {
    stone(K, 0, -0.37, -4.2, 16.73, 0.68, 3.54, INK, 0, 'ashlar');
    stone(K, 0, -0.63, -5.9, 16.71, 0.17, 0.64, BRASS);
    for (const h of [4.62, 5.07]) {
      rod(K, [-8.3, h, 2.97], [8.26, h, 2.97], 0.193, SEA, 0.193, 10);
      for (let i = -4; i <= 4; i++) rod(K, [2 * i - 0.066, h, 2.97], [2 * i + 0.066, h, 2.97], 0.23, GOLD, 0.23, 10);
    }
    for (const i of [-1, 0, 1]) {
      const u = i * 8;
      shaft(K, u, -0.65, 2.97, 5.25, 0.31);
      shaft(K, u, -0.72, -2.96, 5.81, 0.31);
      cap(K, u, 4.59, 2.97, 0.36);
      stone(K, u, -0.45, 0.05, 0.73, 0.63, 6.59, SLATE);
      for (const v of [2.97, -2.96]) {
        stone(K, u, -2.27, v, 0.59, 3.56, 0.77, SLATE, 0, 'ashlar');
        stone(K, u, -3.81, v, 0.81, 0.17, 0.92, GOLD);
        rod(K, [u, -5.72, v], [u, -3.98, v], 0.016, LEAD, 0.4, 6);
      }
      for (const s of BOTH) lintel(K, [u, -3.86, 2.97 * s], [u, -0.67, 0.09 * s], 0.34, 0.34, BRASS);
      // Bent feed, squared hanging brackets, and a drain tap facing south.
      pipe(
        K,
        [
          [u, 6.96, -4.39],
          [u, 6.74, -2.83],
          [u, 6.03, -2.12],
          [u, 5.91, 2.11],
          [u, 5.72, 2.79],
          [u, 5.07, 2.97],
        ],
        0.242
      );
      for (const s of BOTH) {
        const v = 2.99 * s;
        rod(K, [u, 3.18, v], [u, 5.84, v * 0.48], 0.154, BRASS, 0.11);
      }
      stone(K, u, 5.63, 0.04, 0.24, 0.26, 5.98, WOOD, 0, 'plank');
      rod(K, [u, 4.62, 2.97], [u, 4.62, 3.67], 0.107, BRASS);
      K.add(tor(0.32, 0.056, 14), COPPER, { p: [u, 4.62, 3.67] });
      for (const s of BOTH) rod(K, [u - 0.23, 4.62 - 0.23 * s, 3.67], [u + 0.23, 4.62 + 0.23 * s, 3.67], 0.036, GOLD);
    }
    for (const s of BOTH) {
      arch(K, s * 4, 1.74, 2.97, 4, 2.74, 0.174, SLATE, 0.26);
      arch(K, s * 4, 1.69, 3.17, 4, 2.64, 0.044, GOLD);
    }
  });
  for (const i of [-1, 0, 1]) {
    thurible(c, cx + i * 8, level + 5.56, z - 1.77, 2.18, 0.73);
    c.put('Flowers', cx + i * 8, level + 0.09, z + 3.36, 0.1 * i, 0.86);
  }
}

function service(c, p) {
  maintenance(c, p);
  const { x, y, z } = p;
  // Cross the maintenance gallery under the tracker run to reach the
  // steps of ivory. The front of this organ is only visible from below.
  c.mount(x, y, z + 8.78, 0, 1, K => {
    for (let i = -1; i <= 1; i++) {
      const u = i * 4;
      panels(K, u, 0, -0.86, 3.95, 2.56, 4);
      stone(K, u, 1.23, 0, 3.91, 2.51, 1.58, INK, 0, 'ashlar');
      if (i) rank(K, u, 2.51, 0.21, 3.72, 9, v => 3.22 + v * i * 1.36);
      ogive(K, u, -5.77, 0, 2, 4.42, 0.31);
      for (const s of BOTH) {
        stone(K, u + s * 1.82, -6.57, 0, 0.32, 10.62, 1.5, SLATE, 0, 'blocks');
        stone(K, u + s * 1.82, -3.39, 0.83, 0.11, 5.32, 0.24, GOLD);
      }
    }
  });
  for (let i = -3; i <= 3; i++) c.solid(x + i * 1.73, y, z + 8.78, 1.18);
  c.mount(x, y, z - 6.31, 0, 1, K => {
    for (const s of BOTH) {
      shaft(K, s * 5.67, 0, 0, 5.17, 0.45);
      cap(K, s * 5.67, 5.16, 0, 0.41);
      chain(K, [0, 5.17, 0.66], [s * 5.69, 5.17, 0.66], 0.62);
    }
    for (const h of [4.81, 5.47]) stone(K, 0, h, 0, 11.57, 0.28, 1.42, WOOD, 0, 'plank');
    for (let i = -16; i <= 16; i++) rod(K, [i * 0.33, 4.81, 0], [i * 0.33, 5.48, 0], 0.031, GOLD);
    for (const s of BOTH) {
      // At the transfer beam the trackers turn through ninety degrees.
      // The leather-covered wind trunk travels below the keyboard stair.
      const u = 4.53 * s;
      for (let i = 0; i < 7; i++) {
        const a = s * (3.41 + i * 0.31);
        rod(K, [a, 5.44, 0], [a, 4.62, -0.71], 0.038, BRASS);
        rod(K, [a, 4.62, -0.71], [a, 0.19, -0.71], 0.035, i % 2 ? COPPER : BRASS);
      }
      for (const h of [0.26, 2.31, 4.59]) stone(K, u, h, -0.71, 2.56, 0.16, 0.22, WOOD);
      for (const i of BOTH) {
        const a = u + i * 0.51;
        pipe(
          K,
          [
            [a, 1.68, -0.27],
            [a, 1.33, -1.93],
            [a, 0.56, -2.83],
            [a, -1.14, -3.62],
            [a, -1.54, -4.38],
            [a, -1.54, -9.83],
            [a, 0.18, -12.36],
            [a, 1.58, -13.24],
          ],
          0.309,
          i < 0 ? COPPER : SEA
        );
        for (const d of [-4.61, -6.91, -9.73]) rod(K, [a, -1.54, d], [a, -1.54, d + 0.184], 0.361, BRASS, 0.361, 10);
        rod(K, [a, 1.09, -0.69], [a, 4.68, -0.69], 0.176, SEA);
      }
      stone(K, u, 0.56, -0.61, 2.54, 1.13, 1.48, INK, 0, 'ashlar');
      stone(K, u, 1.17, -0.61, 2.69, 0.11, 1.52, BRASS);
      gear(K, u, 2.71, -0.28, 0.73, 20);
      rod(K, [u, 2.71, -0.81], [u, 2.71, -0.1], 0.142, GOLD);
      for (const d of [-4.69, -9.81]) {
        stone(K, u, -1.94, d, 2.53, 0.25, 0.69, SLATE);
        lintel(K, [u, -1.94, d], [s * 2.73, d < -6 ? 0.52 : -0.51, d], 0.28, 0.49, BRASS);
      }
    }
  });
  for (const s of BOTH) {
    c.solid(x + s * 5.67, y, z - 6.31, 0.71);
    for (const u of [3.89, 4.97]) c.solid(x + s * u, y, z - 6.92, 0.77);
    for (const u of [4.02, 5.04]) c.solid(x + s * u, y, z - 8.46, 0.59);
    c.shade(x + s * 4.57, y, z - 6.92, 1.89, 0.63, 1.27);
    c.lantern(x + s * 4.01, y, z - 8.73, 0.81);
    c.furniture('Pew', x + s * 4.13, y, z + 6.79, PI + s * 0.17);
  }
  c.furniture('Wreck', x + 6.9, y, z + 0.52, 1.52, 1.32);
  c.put('Tools', x + 6.46, y + 0.04, z + 2.47, -0.36);
  c.furniture('Censer', x + 7.62, y, z - 4.02);
  c.lantern(x - 7.81, y, z - 4.02, 0.78);
}

export function silentKeys(c, p) {
  if (p.role === 'service') service(c, p);
  else bed(c, p);
}
