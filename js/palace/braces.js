// The iron fittings the court was never meant to see. A pair of
// cross-braces secured by the same wedges in both of the royal rooms.
import { cyl, tor } from '../gfx.js';
import { BOTH, BRASS, WOOD, LEAD, ASH, GOLD, rod, lintel, stone } from './stone.js';
const { PI, sin, cos } = Math;

function plate(k, x, y, z, r) {
  k.add(cyl(r * 0.94, r, 0.087, 8), ASH, { p: [x, y, z], r: [PI / 2, 0, 0] });
  k.add(tor(r * 0.81, 0.031, 12), BRASS, { p: [x, y, z - 0.041] });
  k.add(cyl(0.092, 0.116, 0.128, 6), GOLD, { p: [x, y, z - 0.105], r: [-PI / 2, 0, 0] });
  for (let i = 0; i < 4; i++) {
    const a = i * PI * 0.5 + PI / 4;
    k.add(cyl(0.022, 0.031, 0.037, 5), BRASS, {
      p: [x + 0.578 * r * cos(a), y + 0.578 * r * sin(a), z - 0.071],
      r: [-PI / 2, 0, 0],
    });
  }
}
export function braces(k, x, y, z, span, step) {
  const l = span * 0.5;
  for (const d of BOTH) {
    const u = x + d * l;
    stone(k, u, y + step, z - 0.081, 0.288, 2 * step + 0.591, 0.207, WOOD, 0, 'plank');
    stone(k, u + d * 0.072, y + step, z - 0.18, 0.076, 2 * step + 0.529, 0.067, BRASS);
    for (let i = 0; i <= 2; i++) {
      const t = y + i * step;
      // Fold the two jaws over the ends of the beam.
      stone(k, u, t, z - 0.096, 0.513, 0.539, 0.333, LEAD);
      for (const f of BOTH) stone(k, u, t + 0.213 * f, z - 0.178, 0.542, 0.051, 0.261, BRASS);
      plate(k, u, t, z - 0.248, 0.196);
    }
  }
  for (let i = 0; i < 3; i++) {
    const b = y + step * i;
    stone(k, x, b, z - 0.062, span, 0.248, 0.146, WOOD, 0, 'plank');
    for (const d of BOTH) stone(k, x, b + d * 0.083, z - 0.157, span, 0.043, 0.083, BRASS);
    if (i === 2) break;
    for (const d of BOTH) {
      const w = z - 0.131 - 0.051 * d;
      const a = x - d * l,
        c = x + d * l;
      lintel(k, [a, b, w], [c, b + step, w], 0.262, 0.15, WOOD);
      for (const t of BOTH) {
        // Flat fishplates stopping short of the meeting in the middle.
        const m = t * 0.206,
          n = t * 0.447;
        lintel(
          k,
          [x + m * span * d, b + step * (0.5 + m), w - 0.092],
          [x + n * span * d, b + step * (0.5 + n), w - 0.092],
          0.14,
          0.057,
          LEAD
        );
        for (const u of [m, n])
          k.add(cyl(0.031, 0.044, 0.046, 6), GOLD, {
            p: [x + u * span * d, b + step * (0.5 + u), w - 0.145],
            r: [-PI / 2, 0, 0],
          });
      }
    }
    stone(k, x, b + step * 0.5, z - 0.234, 0.691, 0.708, 0.17, LEAD, 0, 'worn');
    plate(k, x, b + step * 0.5, z - 0.334, 0.34);
  }
}

// A drum with a removable handle, caught between two oak cheeks.
export function winch(k, x, y, z, r) {
  const side = r * 1.08;
  for (const d of BOTH) {
    const u = x + side * d;
    stone(k, u, y - r * 0.14, z, 0.154, r * 2.29, r * 1.345, WOOD, 0, 'plank');
    for (const t of BOTH) stone(k, u, y + t * r * 0.918, z, 0.231, 0.116, r * 1.556, ASH);
    k.add(cyl(r * 0.88, r * 0.88, 0.114, 14), BRASS, { p: [x + 0.76 * r * d, y, z], r: [0, 0, PI / 2] });
  }
  k.add(cyl(0.094, 0.094, r * 3.348, 9), ASH, { p: [x, y, z], r: [0, 0, PI / 2] });
  k.add(cyl(r * 0.603, r * 0.603, r * 1.522, 12), WOOD, { p: [x, y, z], r: [0, 0, PI / 2], tex: ['plank'] });
  for (let i = -3; i <= 3; i++)
    k.add(tor(r * 0.601, r * 0.116, 11), i === -1 ? BRASS : ASH, { p: [x + 0.197 * r * i, y, z], r: [0, PI * 0.5, 0] });
  const rim = x - 1.471 * r;
  k.add(tor(r, r * 0.092, 16), BRASS, { p: [rim, y, z], r: [0, PI / 2, 0] });
  for (let j = 0; j < 5; j++) {
    const a = j * PI * 0.4;
    rod(k, [rim, y, z], [rim, y + r * sin(a), z + r * cos(a)], 0.041, BRASS);
  }
  rod(k, [rim, y + r, z], [rim - 0.372, y + r, z], 0.063, WOOD, 0.054, 8);
  for (const d of BOTH) rod(k, [rim - 0.211 + 0.143 * d, y + r, z], [rim - 0.241 + 0.139 * d, y + r, z], 0.076, GOLD);
}
