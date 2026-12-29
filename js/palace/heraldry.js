// The recurring mark is a crown of feathers left open in the middle.
// The braid and devices are sewn onto the same folded, windblown surface
// as their ground, down to the V cut at each tail.
import { TAU, cyl, tor, cone, sph } from '../gfx.js';
import { Kit, place, sheet, lathe } from '../props.js';
import { burn, brazier, flat } from '../realm_stone.js';
import { BOTH, PALE, LEAD, GOLD, BRASS, BONE, BLOOD, rod, frame, lancet } from './stone.js';

const { sin, cos, abs, PI, hypot } = Math;

export function buckler() {
  const k = new Kit();
  const f = (u, v, r, z) => [
    (u - 0.5) * r * (0.173 + 0.643 * v ** 0.46),
    (0.967 * v - 0.5) * r,
    z - 0.217 * (u - 0.5) ** 2,
  ];
  for (const [r, z, c] of [
    [1, 0, BRASS],
    [0.854, 0.025, BLOOD],
  ])
    k.add(
      sheet(6, 5, (x, y) => f(x, y, r, z)),
      c,
      { two: true, tex: ['worn'] }
    );
  k.add(tor(0.13, 0.021, 11), GOLD, { p: [0, 0.09, 0.062] });
  k.add(sph(0.063, 8), PALE, { p: [0, 0.09, 0.057] });
  for (const d of BOTH) rod(k, [0.19 * d, 0.234, 0.035], [0, -0.281, 0.037], 0.021, BRASS);
  return k;
}

export function colours(short = false, muted = false, distant = false) {
  const k = new Kit(),
    w = short ? 2.45 : 2.18,
    h = short ? 5.4 : 8.55;
  const pt = (u, v, d) => {
    const t = 1 - v,
      r = u - 0.5;
    const bite = 1 - abs(2 * r);
    const torn = sin(u * 57) * 0.15 + cos(u * 43) * 0.16 + 0.11 * sin(171 * u);
    return [
      r * w * (1 - 0.046 * t) + t * t * 0.29,
      -h * t + (0.39 * bite + 1.54 * bite ** 2 + torn) * t ** 7 - 0.081 * (1 - 4 * r * r),
      d + 0.125 * sin(u * 20 + v * 0.89) + 0.048 * cos(u * 29 - t * 1.3) + t * t * (0.42 + 0.38 * cos(8 * v + 3 * u)),
    ];
  };
  const sway = v => (1 - v) ** 1.65;
  const cloth = sheet(distant ? 6 : 30, distant ? 4 : 12, (u, v) => pt(u, v, 0));
  k.add(cloth, muted ? [0x372328, 0x702832] : BLOOD, { two: true, tex: ['worn'], sway });
  if (distant) {
    rod(k, [-w * 0.59, 0, 0], [w * 0.59, 0, 0], 0.073, BRASS);
    for (const d of BOTH) rod(k, [d * 0.327, 0.77, -0.113], [d * w * 0.5, 0.08, -0.061], 0.047, BRASS);
    return k;
  }
  // Sample each embroidered strip on the garment, including its motion.
  const stitch = (a, b, r, col = BRASS) => {
    const x = b[0] - a[0],
      y = b[1] - a[1],
      l = hypot(x * w, y * h);
    const g = sheet(1, Math.ceil(l * 5), (u, v) => {
      const f = ((u - 0.5) * r) / l;
      return pt(a[0] + v * x - (f * y * h) / w, a[1] + v * y + (f * x * w) / h, 0.022);
    });
    const start = k.n;
    k.add(g, col, { two: true });
    for (let i = start; i < k.n; i++) k.sw[i] = Math.min(1, (-k.pos[3 * i + 1] / h) ** 1.65);
  };
  for (const d of BOTH) {
    for (const x of [0.417, 0.452]) stitch([0.5 + d * x, 0.016], [0.5 + d * x, 0.997], x > 0.43 ? 0.057 : 0.017, GOLD);
    for (let i = 0; i < 4; i++) {
      const t = i / 4;
      const b = 0.5 + d * (0.118 + 0.213 * (1 - t * t));
      stitch([0.5 + d * 0.024, 0.465 + t * 0.244], [b, 0.53 + t * 0.247], 0.071, PALE);
      stitch([b, 0.53 + t * 0.247], [b - d * 0.024, 0.612 + t * 0.239], 0.048, BRASS);
    }
    stitch([0.5, 0.422], [0.5 + d * 0.242, 0.54], 0.039, GOLD);
    rod(k, [d * 0.39, 0.91, -0.11], [d * (w * 0.49), 0.08, -0.06], 0.025, BRASS);
    lancet(k, d * (w * 0.5 + 0.166), -0.132, 0, 0.13, 0.26);
  }
  stitch([0.5, 0.323], [0.5, 0.86], 0.055, BONE);
  for (const y of [0.941, 0.965]) stitch([0.033, y], [0.967, y], 0.056, GOLD);
  rod(k, [-w * 0.5 - 0.19, 0, 0], [w * 0.5 + 0.19, 0, 0], 0.062, BRASS);
  for (let i = 0; i < 7; i++)
    k.add(tor(0.107, 0.027, 9), GOLD, { p: [(i - 3) * w * 0.146, -0.043, 0], r: [0, PI * 0.5, 0] });
  return k;
}
export function banner(s, p, x, y, z, yaw = 0, size = 1, muted = false) {
  s.repeat(
    muted ? 'Mourning silk' : 'Crown pennant',
    () => colours(false, muted),
    place(x + p.x, p.y + y, z + p.z, yaw, size),
    { cut: 0.12, reach: 229, far: () => colours(false, muted, true), detail: 0.624 }
  );
}

function censer() {
  const k = new Kit();
  k.add(
    lathe(
      [
        [0.08, -0.58],
        [0.25, -0.51],
        [0.93, -0.16],
        [1.06, 0.019],
        [1.047, 0.192],
        [0.91, 0.146],
        [0.78, 0.038],
        [0, 0.018],
      ],
      14
    ),
    LEAD,
    { tex: ['vein'] }
  );
  for (const [r, y] of [
    [0.23, -0.531],
    [0.905, -0.178],
    [1.064, 0.052],
    [1.05, 0.161],
  ])
    k.add(tor(r, 0.036, 16), BRASS, { p: [0, y, 0], r: flat });
  for (let j = 0; j < 12; j++) {
    const a = (j * TAU) / 12,
      x = sin(a),
      z = cos(a);
    k.add(cone(0.098, 0.52, 5), BRASS, { p: [1.018 * x, 0.364, 1.018 * z] });
    rod(k, [0.232 * x, -0.537, 0.232 * z], [x, -0.072, z], 0.052, GOLD, 0.028);
    if (j % 4 === 0) {
      rod(k, [x, 0.15, z], [0, 3.23, 0], 0.033, LEAD);
      for (let l = 0; l < 13; l++) {
        const t = l / 13;
        k.add(tor(0.082, 0.022, 7), BRASS, {
          p: [x * (1 - t), 0.22 + t * 3.032, z * (1 - t)],
          s: [1, 1.71, 1],
          r: [-0.32 * cos(a), a + PI * (l % 2) * 0.5, 0.32 * sin(a)],
        });
      }
    }
  }
  k.add(cyl(0.16, 0.28, 0.32, 8), BRASS, { p: [0, 3.23, 0] });
  k.add(tor(0.222, 0.067, 10), GOLD, { p: [0, 3.52, 0] });
  rod(k, [0, 3.71, 0], [0, 6.68, 0], 0.039, LEAD);
  for (let i = 0; i < 11; i++)
    k.add(tor(0.09, 0.026, 7), LEAD, { p: [0, 3.83 + 0.25 * i, 0], s: [1, 1.76, 1], r: [0, PI * 0.5 * (i % 2), 0] });
  lancet(k, 0, -0.99, 0, 0.122, 0.48, GOLD, 0.29);
  return k;
}

// Keep all three chains connected in silhouette. Collapsing individual
// links at this distance makes a fire appear to float over the floor.
function distantCenser() {
  const k = new Kit();
  k.add(cyl(1.038, 0.203, 0.586, 11), LEAD, { p: [0, -0.235, 0] });
  k.add(cyl(1.057, 1.031, 0.169, 11), BRASS, { p: [0, 0.111, 0] });
  lancet(k, 0, -0.972, 0, 0.154, 0.538, GOLD, 0.26);
  for (let j = 0; j < 3; j++) {
    const a = (TAU * j) / 3;
    rod(k, [sin(a), 0.104, cos(a)], [0, 3.277, 0], 0.049, LEAD, 0.052, 4);
  }
  k.add(cyl(0.146, 0.254, 0.386, 7), BRASS, { p: [0, 3.391, 0] });
  rod(k, [0, 3.544, 0], [0, 6.672, 0], 0.062, LEAD, 0.062, 4);
  return k;
}
export function light(s, p, x, y, z, size = 1, hanging = false) {
  const at = frame(p.x, p.y, p.z);
  const pos = at(x, y, z);
  const { w } = s;
  s.repeat(hanging ? 'Censer' : 'Brazier', hanging ? censer : brazier, place(...pos, 0, size), {
    reach: 234,
    cut: 0.096,
    far: hanging ? distantCenser : undefined,
    detail: hanging ? 0.536 : 0.584,
  });
  const fire = at(x, y - (hanging ? size * 1.2 : 0), z);
  burn(w, ...fire, size);
  const lamp = w.lamps.at(-1);
  lamp[4] = p.y;
  if (hanging) lamp[3] *= 0.37;
  else if (y < 0.32) {
    s.block(p, x, z, 1.21 * size, 1.21 * size, 0, 1.4 * size);
  }
}
