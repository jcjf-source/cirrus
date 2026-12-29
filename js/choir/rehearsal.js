// 02. The singers face one another, but the two ranks start at different
// points in the aisle. Beyond the nearer bank the path turns left and climbs.
import { cyl } from '../gfx.js';
import { BOTH, INK, SLATE, PALE, BRASS, GOLD, WOOD, frame, arch, stone, rod } from './stone.js';
import { cap, shaft, ogive } from './architecture.js';
import { caseRow, thurible, windowBay } from './casing.js';
import { lightBay, panels, rank, plinth, TIN, COBALT } from './carving.js';

const { PI } = Math;

// A pair of four-metre bays. All six pews in a bay sit on *level*
// shelves, with open Gothic vaults beneath the taller two rows.
function stalls(c, x, y, z, yaw) {
  const at = frame(x, y, z, yaw);
  c.mount(x, y, z, yaw, 1, (K, G) => {
    for (let i = 0; i < 3; i++) {
      const depth = -0.68 - 1.1 * i,
        h = 0.5 + i;
      stone(K, 0, h - 0.181, depth, 8.24, 0.36, 1.14, SLATE, 0, 'ashlar');
      stone(K, 0, h - 0.072, depth, 8.33, 0.086, 1.19, GOLD);
      stone(K, 0, h - 0.036, depth, 8.22, 0.072, 1.15, WOOD, 0, 'plank');
      for (const u of [-3, -1, 1, 3]) {
        c.put('Pew', ...at(u, h, depth), yaw);
        // An occasional book left on the lowered half of a paired stall.
        if ((u + 5) / 2 === (yaw > 0 ? i + 1 : 4 - i))
          c.put('Folio', ...at(u - 0.46, h + 0.536, depth + 0.081), yaw - 0.22 + 0.18 * i, 0.56);
        stone(K, u, h + 1.486, depth - 0.224, 1.81, 0.045, 0.087, GOLD);
        stone(K, u - 0.46, h + 0.489, depth + 0.265, 0.724, 0.057, 0.053, BRASS);
        for (const s of BOTH) arch(K, u + 0.46 * s, h + 0.985, depth - 0.119, 0.305, 0.397, 0.019, BRASS, 0.023, 4);
      }
      // Reading lights march up the two aisle ends at the shelf heights.
      for (const s of BOTH) {
        const u = 3.96 * s,
          d = depth + 0.32,
          b = h + 1.18;
        stone(K, u, h + 0.65, d, 0.102, 1.28, 0.103, BRASS);
        K.add(cyl(0.161, 0.052, 0.123, 8), GOLD, { p: [u, b, d] });
        K.add(cyl(0.067, 0.07, 0.24, 6), PALE, { p: [u, b + 0.18, d] });
        G.add(cyl(0.008, 0.057, 0.167, 6), [0xffc47d, 0xfff0ab], { p: [u, b + 0.361, d] });
        c.w.halos.push([...at(u, b + 0.361, d), 1.14, 0xffa041]);
        if (i === 1) c.w.lamps.push([...at(u, b + 0.29, d), 0.61, h + y, 0xffbd78, 2.73]);
      }
      for (const u of [-4, 0, 4]) {
        stone(K, u, h / 2, depth, 0.28, h, 1.12, INK, 0, 'blocks');
        shaft(K, u, h, depth - 0.44, 1.61, 0.116, 6);
        cap(K, u, h + 1.59, depth - 0.44, 0.139);
      }
      if (i === 0) {
        stone(K, 0, 0.14, -0.23, 8.29, 0.28, 0.48, INK);
        continue;
      }
      for (const u of [-2, 2]) {
        arch(K, u, 0.06, depth, 1.91, h - 0.37, 0.17, SLATE, 0.48, 7);
        arch(K, u, 0.03, depth + 0.4, 1.91, h - 0.38, 0.045, BRASS, 0.08, 7);
      }
    }
    for (const s of BOTH) {
      // The aisle end follows the three steps; the high arched return
      // behind the seats leaves a slit of daylight in the undercroft.
      const u = 4.11 * s;
      for (let j = 0; j < 3; j++) {
        const h = j + 1.17,
          d = -0.73 - j * 1.1;
        stone(K, u, h * 0.5, d, 0.19, h, 0.94, WOOD, 0, 'plank');
        stone(K, u, h, d, 0.26, 0.12, 1.02, BRASS);
        rod(K, [u, 0.69 + j, d + 0.52], [u, 1.68 + j, d - 0.45], 0.057, GOLD, 0.069);
        for (const t of BOTH) stone(K, u + s * 0.11, h * 0.49, d + 0.411 * t, 0.041, h * 0.94, 0.051, BRASS);
        // Recessed linenfold on the outer end. Each frame follows the
        // stair profile, including its little two-centred crown.
        const point = (a, b) => [u + s * 0.123, b, d + a];
        for (const t of BOTH) {
          const path = [
            [0.32, 0.13],
            [0.32, h - 0.53],
            [0.27, h - 0.37],
            [0, h - 0.19],
          ];
          for (let q = 1; q < path.length; q++) {
            const [a, b] = path[q - 1],
              [next, top] = path[q];
            rod(K, point(t * a, b), point(t * next, top), 0.031, GOLD, 0.028, 5);
          }
          rod(K, point(0.181 * t, 0.23), point(0.091 * t, h - 0.41), 0.047, BRASS, 0.021, 6);
        }
        rod(K, point(-0.32, 0.13), point(0.32, 0.13), 0.034, GOLD);
        rod(K, point(0, 0.11), point(0, h - 0.26), 0.035, BRASS, 0.062, 6);
      }
      shaft(K, u, 0, -3.88, 4.38, 0.22);
      cap(K, u, 4.38, -3.88, 0.22);
      ogive(K, s * 2, 1.74, -3.88, 1.94, 2.51, 0.2);
    }
    shaft(K, 0, 0, -3.88, 4.61, 0.24);
    stone(K, 0, 3.68, -3.92, 8.1, 0.43, 0.88, SLATE, 0, 'aged');
    panels(K, 0, 3.85, -3.9, 8, 1.1, 10);
  });
  for (let i = -3; i <= 3; i++) for (const z of [-0.92, -2.36, -3.54]) c.solid(...at(i * 1.15, 0, z), 0.91);
  c.shade(x, y, z, 6.07, 0.45, 2.12, yaw);
}

function choirDoor(c, { x, y, z }) {
  // A glimpse of the carved ends and the singers' tools at the turn.
  caseRow(c, x - 5.27, y, z - 0.31, PI / 2, 2, { solid: true, open: 1 });
  c.put('Lancet', x - 2.9, y, z + 5.48, PI, 1);
  c.put('Folio', x - 2.02, y, z + 3.14, -0.49);
  c.furniture('Pew', x - 2.13, y, z + 4.21, PI - 0.16, 1);
  c.tree(x + 4.62, y, z - 3.74, 0.88);
  c.lantern(x + 3.02, y, z - 4.63);
  c.lantern(x - 3.44, y, z - 4.51);
}

function upper(c, { x, y, z }) {
  for (const s of BOTH) {
    c.put('Lancet', x + s * 7.53, y, z - 1.83, (-s * PI) / 2);
    c.put('Lancet', x + s * 7.53, y, z + 2.17, (-s * PI) / 2);
    c.lantern(x + s * 5.03, y, z - 4.18, 0.75);
    c.furniture('Censer', x + s * 6.65, y, z + 2.62);
    c.put('Flowers', x + s * 8.21, y + 0.073, z + 0.5, (s * PI) / 2);
  }
  c.furniture('Bellows', x + 5.44, y, z + 0.44, -1.04);
  c.furniture('Pew', x - 5.66, y, z + 1.55, 1.5);
  c.furniture('Pew', x - 5.66, y, z - 0.45, 1.5);
  c.put('Folio', x - 4.48, y, z + 0.96, 0.3);
}

export function rehearsal(c, p) {
  if (p.role === 'west') return choirDoor(c, p);
  if (p.role === 'choir') return upper(c, p);
  const { x, y, z } = p;
  stalls(c, x - 4.38, y, z + 2.74, PI / 2);
  stalls(c, x + 4.38, y, z - 0.62, -PI / 2);
  // A nave with two clerestories. The cross ribs are open to moonlight.
  for (const s of BOTH) {
    const X = x + s * 10.06;
    const mid = z + (s < 0 ? 2.74 : -0.62);
    caseRow(c, X, y, mid, (-s * PI) / 2, 2, { solid: true });
    for (let i = -1; i <= 1; i++) {
      const Z = mid + i * 4;
      if (i !== 0) c.pier(X, y, Z, 8.94, 0.47);
      if (i === 0) {
        c.mount(X, y + 7.54, Z, (-s * PI) / 2, 1, (K, G) => {
          rank(K, 0, 0, -0.51, 7.72, 15, u => 4.9 - 2.52 * Math.abs(u), TIN);
          lightBay(K, G, 0, 0.23, 0.13, 2.31, 4.49, COBALT);
        });
      }
    }
    for (const i of [-1, 1]) thurible(c, X - s * 1.39, y + 7.86, mid + i * 3.52, 2.91, 0.8);
    c.furniture('Censer', x + s * 4.69, y, z + (s < 0 ? 7.87 : 4.63));
    c.lantern(x + s * 4.41, y, z + (s < 0 ? -2.92 : -5.69), 0.89);
    c.put('Folio', x + s * 3.66, y + 0.018, z + s * 1.28, -0.64 * s);
  }
  for (const Z of [z - 4.81, z + 5.23]) {
    ogive(c.k, x, y + 6.81, Z, 10.74, 6.61, 0.39);
    arch(c.k, x, y + 6.41, Z, 10.66, 6.52, 0.089, GOLD);
    for (const s of BOTH) c.pier(x + 10.74 * s, y, Z, 6.84, 0.45, false);
  }
  // Split the high window into three deep hoods. Face it down the nave,
  // keeping the passage to the left clear at the head of the turn.
  const panes = windowBay(c, x + 1.1, y, z - 9.31, 0, 1.42);
  c.light.window([x + 1.1, y + 7.7, z - 9.1], [x - 1.29, y, z + 1.11], 3.24, 0.94, panes);
  for (const s of BOTH) {
    const X = x + 1.1 + s * 4.63;
    c.put('Pipes', X, y + 2.15, z - 9.28, 0, 1);
    plinth(c.k, X, y, z - 9.28, 3.12, 2.15, 1.58, 0.22, SLATE);
    c.solid(X, y, z - 9.32, 1.29);
    c.solid(x + 1.1 + 1.57 * s, y, z - 9.19, 1.73);
  }
  // A single strike bell in the elbow of the dogleg. The player can
  // reach the whole width of the bell from the flat turn.
  plinth(c.k, x + 1.92, y, z - 6.74, 4.29, 0.16, 1.84, 0.36, PALE);
  c.furniture('Bell', x + 1.92, y + 0.16, z - 6.74, -0.12);
  c.put('Lancet', x - 10.91, y, z - 7.03, PI / 2, 1);
  c.put('Lancet', x + 8.26, y, z - 8.38, -0.58, 1);
  c.put('Lancet', x + 9.18, y, z + 7.53, -2.53, 1);
  c.tree(x - 10.37, y, z - 5.19, 0.97);
  c.tree(x + 8.81, y, z + 6.54, 0.86);
}
