// Fittings for the palace guard. The two sockets, pose and scale belong
// to swornKnight. Only one of these shields is cut through the rim.
import { tor, sph, cyl } from '../gfx.js';
import { Kit, place, sheet } from '../props.js';
import { swornKnight } from '../ivory_models.js';
import { BOTH, BRASS, GOLD, ASH, INK, LEAD, BONE, COPPER, bevel, surface, rod, rib } from './stone.js';

const { PI, cos, sin } = Math;
// The long ranks sit on the same dark stone and narrow gilt band as
// the large carved guards. Leave the light court figure's box intact.
function shoe(k) {
  bevel(k, 0, -0.0015, -0.095, 1.53, 0.092, 1.92, 0.087, LEAD, 0.016);
  bevel(k, 0, 0.085, -0.095, 1.487, 0.025, 1.89, 0.081, BRASS, 0.007);
  bevel(k, 0, 0.106, -0.095, 1.438, 0.064, 1.827, 0.079, [0x272528, 0x514d48], 0.018);
  for (const d of BOTH) {
    for (const end of [-0.909, 0.717]) {
      k.add(cyl(0.031, 0.036, 0.012, 8), BRASS, { p: [d * 0.623, 0.175, end] });
    }
  }
}

// Curl four separate finger plates over the bowed lip. The ridges meet
// at the knuckle and narrow at both joints before turning under the rim.
function gauntlet(k, d) {
  for (let i = 0; i < 4; i++) {
    const x = d * (0.054 + 0.0575 * i);
    const drop = (0.072 * i) / 4 - [0, 0.012, 0.014, 0.009][i];
    const depth = 0.396 * x * x;
    const tip = [1.443, 1.422, 1.428, 1.453][i];
    // height, depth, angle of the normal in the YZ plane, radius
    const sections = [
      [1.59, 0.769, 0.02, 0.03],
      [1.584, 0.849, 0.138, 0.031],
      [1.58, 0.875, 0.243, 0.024],
      [1.574, 0.893, 0.442, 0.029],
      [1.548, 0.933, 0.947, 0.029],
      [1.527, 0.943, 1.304, 0.022],
      [1.514, 0.949, 1.46, 0.027],
      [1.482, 0.949, 1.674, 0.026],
      [1.472, 0.947, 1.864, 0.019],
      [tip + 0.013, 0.941, 1.982, 0.022],
      [tip, 0.927, 2.41, 0.012],
      [tip + 0.003, 0.923, 2.598, 0.002],
    ];
    k.add(
      sheet(6, sections.length - 1, (u, v) => {
        const [y, z, a, r] = sections[Math.round(v * (sections.length - 1))];
        const t = (u - 0.5) * 2 * PI;
        const h = cos(t) * r;
        return [x - r * sin(t), y - drop + h * cos(a), z - depth + h * sin(a)];
      }),
      i === 3 ? ASH : [0x887e6b, 0xded0b4],
      { tex: ['worn'] }
    );
    k.add(cyl(0.009, 0.012, 0.008, 6), GOLD, { p: [x, 1.611 - drop, 0.842 - depth], r: [0.128, 0, 0] });
  }
  // A lapped cuff under the thumb and two bands around the vambrace.
  rod(k, [d * 0.232, 1.47, 0.791], [d * 0.281, 1.549, 0.791], 0.041, BRASS, 0.033, 6);
  const forearm = f => [d * (0.506 - 0.325 * f), 1.281 + 0.262 * f, 0.372 + 0.363 * f];
  for (const f of [0.23, 0.743, 0.825]) {
    const r = 0.153 - 0.03 * f;
    rod(k, forearm(f), forearm(f + 0.058), r, f === 0.743 ? LEAD : BRASS, r - 0.006, 9);
  }
}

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
      [0.353, 1.201],
      [0.302, 1.161],
      [0.261, 1.175],
      [0.231, 1.132],
      [0.165, 1.111],
    ];
    for (const [offset, r, c] of [
      [-0.005, 0.006, BONE],
      [0.006, 0.009, INK],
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
      [0.314, 1.198],
      [0.294, 1.157],
      [0.23, 1.131],
    ])
      rod(k, [x, y, depth(x, y) + 0.016], [x + 0.029, y - 0.021, depth(x + 0.029, y) + 0.012], 0.008, COPPER, 0.003, 4);
  }
}

function mantle(k, fold) {
  // Lay the gold thread against the actual pleats. Sampling the smooth
  // function between folds lets thin embroidery sink through the cloth.
  const hem = (u, v) => {
    const i = Math.min(12, Math.floor(u * 13)),
      j = Math.min(3, Math.floor(v * 4));
    const x = u * 13 - i,
      y = v * 4 - j;
    const a = fold(i / 13, j / 4),
      b = fold((i + 1) / 13, (j + 1) / 4);
    const c = x > y ? fold((i + 1) / 13, j / 4) : fold(i / 13, (j + 1) / 4);
    const p = a.map((val, l) => val * (1 - Math.max(x, y)) + b[l] * Math.min(x, y) + c[l] * Math.abs(x - y));
    p[2] -= 0.0055;
    return p;
  };
  // The same feathered crown as the wall standards, worked in gold
  // rather than raised metal. Turn each feather at the crest of a fold.
  for (const d of BOTH) {
    for (let i = 0; i < 4; i++) {
      const span = [4, 4, 3, 2][i];
      k.add(
        sheet(1, span, (u, v) => {
          const t = Math.max(0.274, v * span - 0.5) / (span - 0.5);
          return hem(
            0.5 + (d * t * (span - 0.5)) / 13,
            0.389 + 0.081 * i + 0.084 * t + 0.029 * t ** 3 + u * 0.026 * (1 - 0.68 * t ** 3)
          );
        }),
        i % 2 ? GOLD : BRASS,
        { two: true }
      );
    }
  }
  k.add(
    sheet(1, 8, (u, v) => hem(0.5 + (u - 0.5) * (0.013 + 0.028 * Math.abs(2 * v - 1) ** 4), 0.25 + 0.5 * v)),
    GOLD,
    { two: true }
  );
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
    gauntlet(k, d);
  }
}

export function dressedGuard(nick = false) {
  return swornKnight((k, fold) => {
    shoe(k);
    heater(k, nick);
    mantle(k, fold);
  });
}
