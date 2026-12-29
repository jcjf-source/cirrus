// Fittings for the palace guard. The two sockets, pose and scale belong
// to swornKnight. Only one of these shields is cut through the rim.
import { tor, sph, cyl } from '../gfx.js';
import { Kit, place, sheet } from '../props.js';
import { swornKnight } from '../ivory_models.js';
import { BOTH, BRASS, GOLD, ASH, INK, LEAD, BONE, COPPER, surface, rod, rib } from './stone.js';

const { PI, cos, sin } = Math;
function heater(k, notched) {
  const field = [0x292128, 0x584745];
  // A bowed face over the planted knee, with a folded edge behind it.
  const depth = (x, y) => 0.923 - 0.396 * x * x - 0.038 * (1 - y / 1.5);
  const path = [
    [0, 1.519],
    [0.228, 1.5],
    [0.449, 1.436],
    [0.477, 1.378],
  ];
  if (notched) path.push([0.362, 1.209], [0.479, 1.228]);
  path.push(
    [0.478, 0.967],
    [0.459, 0.742],
    [0.381, 0.565],
    [0.251, 0.373],
    [0.087, 0.217],
    [0, 0.19],
    [-0.087, 0.217],
    [-0.251, 0.373],
    [-0.381, 0.565],
    [-0.459, 0.742],
    [-0.478, 0.967],
    [-0.477, 1.378],
    [-0.449, 1.436],
    [-0.228, 1.5]
  );
  const ring = (scale, z) => {
    const pts = path.map(([u, v]) => [u * scale, 0.904 + (v - 0.904) * scale]);
    return pts.map(([x, y]) => [x, y, depth(x, y) + z]);
  };
  const fill = (profile, z, colour, back = false) => {
    const pts = [[0, 0.904, z], ...profile];
    const ix = [];
    for (let i = 0; i < path.length; i++) ix.push(0, 1 + ((i + 1) % path.length), i + 1);
    if (back) ix.reverse();
    const g = surface(
      pts.flat(),
      ix,
      pts.flatMap(([x, y]) => [x + 0.5, (y - 0.19) / 1.334])
    );
    k.add(g, colour, { tex: ['vein'] });
  };
  const rim = (low, high, colour) => {
    const n = low.length;
    const pts = [],
      uv = [],
      ix = [];
    for (let i = 0; i <= n; i++) {
      const a = i * 2;
      pts.push(...low[i % n], ...high[i % n]);
      uv.push(i / n, 0, i / n, 1);
      if (i) ix.push(a - 2, a - 1, a + 1, a - 2, a + 1, a);
    }
    k.add(surface(pts, ix, uv), colour, { tex: ['worn'] });
  };
  const back = ring(0.984, -0.099),
    edge = ring(1, -0.045);
  const lip = ring(0.968, 0.012),
    bead = ring(0.91, 0.01),
    inner = ring(0.883, -0.009);
  fill(back, 0.834, LEAD, true);
  rim(back, edge, LEAD);
  rim(edge, lip, GOLD);
  rim(lip, bead, BRASS);
  rim(bead, inner, BONE);
  // Two intermediate profiles keep the facets clear of the knee cap.
  const mid = ring(0.628, -0.002);
  rim(inner, mid, field);
  fill(mid, 0.922, field);
  const centre = [0, 1.052, 0.936];
  k.add(tor(0.181, 0.026, 18), BRASS, { p: centre });
  k.add(tor(0.136, 0.014, 16), GOLD, { p: centre });
  k.add(sph(0.121, 10), [0xb09869, 0xffedc7], { p: centre, s: [1, 1, 0.5] });
  for (const d of BOTH) {
    const line = [
      [0.019, 1.347],
      [0.138, 1.342],
      [0.231, 1.379],
      [0.327, 1.346],
      [0.354, 1.305],
    ];
    rib(
      k,
      line.map(([x, y]) => [x * d, y, depth(x, y) + 0.004]),
      0.017,
      BRASS,
      0.014,
      5
    );
    for (const [x, y] of [
      [0.414, 1.371],
      [0.435, 0.93],
      [0.324, 0.575],
      [0.155, 0.356],
      [0.218, 1.421],
    ]) {
      k.add(cyl(0.018, 0.023, 0.026, 7), GOLD, { p: [d * x, y, depth(x, y) + 0.018], r: [PI / 2, 0, 0] });
    }
    // The stamped wing turns in on itself towards the point.
    for (let i = 0; i < 4; i++) {
      const u = 0.296 - i * 0.033,
        v = 0.839 - 0.105 * i;
      const pts = [
        [0.04, v - 0.104],
        [0.142, v - 0.034],
        [u, v + 0.069],
        [u - 0.046, v - 0.012],
        [0.154, v - 0.076],
      ];
      k.add(
        surface(
          pts.flatMap(([x, y]) => [x * d, y, depth(x, y) + 0.007]),
          [0, 1, 4, 1, 2, 3, 1, 3, 4],
          pts.flatMap(([x, y]) => [x, y])
        ),
        i === 0 ? GOLD : BRASS,
        { two: true }
      );
    }
  }
  for (const [x, y, u, v] of [
    [0, 0.304, 0, 0.908],
    [0, 1.202, 0, 1.461],
    [-0.291, 1.052, -0.173, 1.052],
    [0.173, 1.052, 0.291, 1.052],
  ]) {
    rod(k, [x, y, depth(x, y) + 0.017], [u, v, depth(u, v) + 0.016], 0.028, GOLD, 0.039, 5);
  }
  if (notched) {
    const crack = [
      [0.433, 1.287],
      [0.348, 1.197],
      [0.282, 1.105],
      [0.236, 1.104],
      [0.174, 0.976],
      [0.144, 0.946],
    ];
    for (const [offset, r, c] of [
      [-0.009, 0.014, BONE],
      [0.009, 0.011, INK],
    ]) {
      rib(
        k,
        crack.map(([x, y]) => [x + offset, y, depth(x, y) + 0.014]),
        r,
        c,
        0.008,
        4
      );
    }
    for (const [x, y] of [
      [0.306, 1.139],
      [0.281, 1.099],
      [0.235, 1.072],
    ])
      rod(k, [x, y, depth(x, y) + 0.016], [x + 0.05, y + 0.02, depth(x + 0.05, y) + 0.012], 0.008, COPPER, 0.003, 4);
  }
}

function mantle(k) {
  // Sew the hem and the crown device into the existing thirteen pleats.
  const hem = (u, v) => [
    (u - 0.5) * (1.29 - 0.33 * v),
    0.218 + 1.56 * v,
    -0.36 - 0.574 * (1 - v) ** 1.38 + 0.084 * cos(26 * u),
  ];
  for (const v of [0.067, 0.099])
    k.add(
      sheet(13, 1, (u, t) => hem(u, v + 0.011 * t)),
      BRASS,
      { two: true }
    );
  for (const d of BOTH) {
    k.add(
      sheet(1, 4, (u, v) => hem(0.5 + d * (0.463 + 0.017 * u), v)),
      GOLD,
      { two: true }
    );
    // Hand-fitted straps, metal lames and the three-banded spaulder.
    for (let i = 0; i < 3; i++) {
      const x = 0.506 * d,
        y = 1.591 + 0.116 * i,
        z = 0.17 - 0.058 * i;
      const l = new Kit();
      const path = [];
      for (let j = 0; j <= 7; j++) {
        const a = (j / 7 - 0.427) * 2.52;
        path.push([0.252 * sin(a), 0.036 * cos(a), 0.294 * cos(a)]);
      }
      // Round the lip of the shoulder by turning the strip through the
      // profile, where the next overlapping lame starts.
      for (let j = 1; j < path.length; j++) rod(l, path[j - 1], path[j], 0.014, BRASS, 0.013, 4);
      k.put(l, place(x, y + 0.008, z));
      for (const u of [-0.326, 0.108, 0.512])
        k.add(sph(0.019, 6), GOLD, { p: [x + 0.26 * sin(u) * d, y + 0.049, z + 0.283 * cos(u)] });
    }
    for (let j = 0; j < 3; j++) {
      k.add(sph(0.069, 7), j === 0 ? ASH : BONE, {
        p: [d * (0.053 + 0.073 * j), 1.512, 0.871],
        s: [0.565, 0.774, 0.61],
      });
    }
    rod(k, [d * 0.214, 1.469, 0.811], [d * 0.278, 1.547, 0.815], 0.041, BRASS, 0.033, 6);
  }
}

export function dressedGuard(nick = false) {
  return swornKnight(k => {
    heater(k, nick);
    mantle(k);
  });
}
