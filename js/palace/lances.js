// 07 · A matched pair laid head to tail, the scale of the brass ruler
// translated into two actual weapons. A recessed ferrule, turned vamplate
// and spiral slip of gilt run the length of each wooden shaft.
import { TAU, cyl, tor, sph } from '../gfx.js';
import { Kit, place, sheet, lathe } from '../props.js';
import {
  BOTH,
  SLATE,
  LEAD,
  ASH,
  PALE,
  BRASS,
  GOLD,
  WOOD,
  BONE,
  BLOOD,
  STEEL,
  bevel,
  lancet,
  stone,
  rod,
  rib,
  foil,
} from './stone.js';
import { buckler, light } from './heraldry.js';

const { PI, sin, cos } = Math;

function lance(red) {
  const k = new Kit();
  const paint = red ? BLOOD : [0x454142, 0xc9bda9];
  const turn = (path, col) => k.add(lathe(path, 16), col, { r: [0, 0, -PI / 2], tex: ['worn'] });
  const band = (x, r, length, c) => k.add(cyl(r, r, length, 13), c, { p: [x, 0, 0], r: [0, 0, -PI / 2] });
  turn(
    [
      [0.03, -4.33],
      [0.112, -4.293],
      [0.162, -4.161],
      [0.108, -4.024],
      [0.107, -3.394],
      [0.184, -3.036],
      [0.184, -2.921],
      [0.096, -2.834],
      [0.079, -2.293],
      [0.168, -2.139],
      [0.153, -1.552],
    ],
    WOOD
  );
  turn(
    [
      [0, -4.42],
      [0.127, -4.302],
      [0.152, -4.133],
      [0.136, -4.022],
    ],
    BRASS
  );
  turn(
    [
      [0.106, -4.011],
      [0.126, -3.926],
      [0.189, -3.051],
      [0.186, -2.968],
    ],
    paint
  );
  for (let j = 0; j < 11; j++) band(-2.836 + 0.054 * j, 0.097, 0.043, j % 5 ? LEAD : BRASS);
  turn(
    [
      [0.161, -2.306],
      [0.517, -2.176],
      [0.495, -2.071],
      [0.383, -2.01],
      [0.288, -1.883],
      [0.251, -1.774],
      [0.196, -1.598],
    ],
    BRASS
  );
  for (const [x, r] of [
    [-4.047, 0.151],
    [-3.947, 0.139],
    [-3.092, 0.196],
    [-2.971, 0.191],
    [-2.182, 0.514],
    [-2.117, 0.511],
    [-2.019, 0.404],
    [-1.711, 0.242],
    [-1.55, 0.193],
    [3.174, 0.104],
    [3.329, 0.133],
  ])
    band(x, r, 0.043, GOLD);
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    k.add(sph(0.039, 7), PALE, { p: [-2.044, 0.444 * sin(a), 0.444 * cos(a)] });
    rod(k, [-2.019, 0.412 * sin(a), 0.412 * cos(a)], [-1.739, 0.227 * sin(a), 0.227 * cos(a)], 0.023, LEAD, 0.018, 4);
  }
  // Cut the bands out of a single winding surface. The two sides of
  // each seam share a radius, sample positions and analytic normals.
  let angle = -0.427;
  for (const [end, n, col] of [
    [-0.189, 1, GOLD],
    [0, 1, paint],
    [1.162, 3, red ? BONE : BLOOD],
    [1.407, 1, paint],
    [1.676, 1, GOLD],
    [TAU - 0.427, 12, paint],
  ]) {
    const g = sheet(152, n, (u, v) => {
      const t = (red ? 1 : -1) * u * 7.839 * TAU + angle + v * (end - angle);
      const radius = 0.196 - u * 0.107;
      return [-1.608 + 4.779 * u, radius * sin(t), radius * cos(t)];
    });
    const { position, normal } = g.attributes;
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i),
        z = position.getZ(i),
        r = Math.hypot(y, z);
      normal.setXYZ(i, 0.0224, y / r, z / r);
    }
    k.add(g, col, { tex: ['worn', 2] });
    angle = end;
  }
  turn(
    [
      [0.104, 3.126],
      [0.108, 3.34],
      [0.127, 3.405],
      [0.077, 3.477],
    ],
    BRASS
  );
  const point = new Kit();
  lancet(point, 0, 0, 0, 0.184, 1.177, STEEL, 0.781, 4);
  k.put(point, place(3.29, 0, 0, 0, 1, 0, -PI / 2));
  for (const d of BOTH) rod(k, [3.424, 0, d * 0.104], [4.364, 0, d * 0.021], 0.025, GOLD, 0.009, 4);
  return k;
}

function rest() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 9.456, 0.187, 1.992, 0.181, SLATE);
  bevel(k, 0, 0.168, 0, 9.277, 0.099, 1.881, 0.142, BRASS);
  bevel(k, 0, 0.251, 0, 9.239, 0.152, 1.826, 0.115, LEAD);
  for (const d of BOTH) {
    const x = 2.79 * d;
    bevel(k, x, 0.379, 0, 0.873, 0.222, 1.509, 0.094, ASH);
    for (const f of BOTH) {
      const z = f * 0.533;
      rod(k, [x, 0.523, z], [x, 3.182, z], 0.104, WOOD, 0.082);
      for (const y of [0.649, 1.506, 2.007, 2.944]) k.add(cyl(0.138, 0.144, 0.102, 9), BRASS, { p: [x, y, z] });
      lancet(k, x, 3.082, z, 0.13, 0.52, GOLD);
      rod(k, [x, 0.751, z], [x - d * 0.865, 1.354, z], 0.065, BRASS);
      rod(k, [x, 0.781, z], [x + d * 0.723, 0.379, z], 0.069, WOOD, 0.097);
    }
    for (const y of [1.567, 2.634]) {
      stone(k, x, y, 0, 0.197, 0.153, 1.186, BRASS);
      const wide = d * (y < 2 ? 1 : -1) > 0;
      const h = y + (wide ? 0.166 : 0.238);
      k.add(tor(wide ? 0.124 : 0.213, 0.038, 16), GOLD, { p: [x, h, 0], r: [0, PI / 2, 0] });
    }
    rod(k, [x, 0.493, 0], [d * 1.153, 1.322, 0], 0.083, BRASS);
    foil(k, d * 1.412, 0.892, 0.212, 0.331, ASH, 4, 0.033);
    rib(
      k,
      [
        [x, 1.243, 0],
        [d * 1.613, 1.214, 0],
        [d * 0.589, 1.026, 0],
        [0, 0.418, 0],
      ],
      0.081,
      ASH
    );
    stone(k, d * 0.728, 0.864, 0.341, 0.093, 0.966, 0.158, WOOD);
  }
  for (const t of BOTH) stone(k, 0, 1.34, t * 0.518, 5.732, 0.101, 0.083, WOOD, 0, 'plank');
  stone(k, 0, 1.279, 0, 5.684, 0.128, 0.578, SLATE);
  stone(k, 0, 0.778, 0, 5.484, 0.078, 0.296, BRASS);
  k.put(buckler(), place(0, 0.907, 0.574, 0, 1.064));
  k.put(lance(true), place(0, 1.772, 0));
  k.put(lance(false), place(0, 2.837, 0, PI));
  return k;
}
export function lances(s, p) {
  s.model(p, 'The matched lances', rest(), 0.284, 0, 5.649, PI, true, s.sheen);
  s.block(p, 0.284, 5.649, 9.456, 1.992, 0, 3.602);
  for (const d of BOTH) light(s, p, d * 5.873 + 0.216, 0, 5.471, 0.779);
  // Close the strip behind the rest between the outer edges of
  // the braziers. It has no entrance wide enough for the player.
  s.join(p, 0.216, 8, 12.69, 6);
}
