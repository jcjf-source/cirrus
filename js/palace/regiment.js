// The two western stages share spear sockets, not their composition.
// Muster is a measured grid. At the roundel they break ranks and cross.
import { cyl, tor, sph } from '../gfx.js';
import { Kit, place, sheet } from '../props.js';
import {
  BOTH,
  ASH,
  PALE,
  BONE,
  LEAD,
  SLATE,
  INK,
  WOOD,
  BRASS,
  GOLD,
  BLOOD,
  stone,
  rod,
  needle,
  bevel,
  arch,
  rib,
  frame,
  lancet,
  foil,
} from './stone.js';
import { RAD } from './route.js';
import { pair } from './guard.js';
import { arcade } from './bays.js';
import { colours, light } from './heraldry.js';
const { PI, atan2 } = Math;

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

function musterStand() {
  const k = new Kit();
  for (let i = 0; i < 4; i++)
    bevel(k, 0, i * 0.17, -0.149 * i, 11.98, 0.174, 5.987 - 0.291 * i, 0.222, i === 3 ? ASH : SLATE);
  stone(k, 0, 0.892, -0.312, 11.768, 0.576, 4.877, SLATE, 0, 'blocks');
  bevel(k, 0, 1.143, -0.25, 11.961, 0.207, 5.438, 0.17, PALE);
  stone(k, 0, 0.779, 2.453, 8.342, 0.832, 0.162, LEAD);
  const shield = buckler();
  for (let j = -4; j <= 4; j++) k.put(shield, place(j * 0.881, 0.792, 2.553, 0, 0.795, -0.149));
  for (const d of BOTH) {
    const x = 4.923 * d;
    bevel(k, x, 1.346, -0.185, 1.969, 0.245, 4.28, 0.211, SLATE);
    stone(k, x, 3, -1.006, 1.571, 3.021, 1.617, INK, 0, 'plank');
    for (const f of BOTH) {
      stone(k, x + f * 0.786, 3, -0.644, 0.168, 3.038, 1.71, ASH, 0, 'ashlar');
      needle(k, x + f * 0.758, 4.467, -1.037, 0.208, 1.494);
    }
    arch(k, x, 4.218, 0.136, 0.803, 1.229, 0.129, ASH, 0.35);
    foil(k, x, 4.802, 0.29, 0.318, BRASS, 4, 0.044);
    for (const y of [1.782, 3.832]) stone(k, x, y, 0.562, 1.786, 0.139, 0.17, BRASS);
    for (let i = -2; i <= 2; i++) {
      const a = x + i * 0.291,
        h = 5.186 - 0.206 * Math.abs(i);
      k.add(cyl(0.041, 0.058, h - 1.536, 7), WOOD, { p: [a, (h + 1.536) * 0.5, 0.352] });
      lancet(k, a, h - 0.051, 0.352, 0.102, 0.62, BONE);
      k.add(cyl(0.083, 0.074, 0.136, 7), GOLD, { p: [a, h - 0.119, 0.352] });
    }
    for (let i = 0; i < 2; i++) stone(k, x, 1.076 - 0.216 * i, 2.622 + i * 0.322, 1.576, 0.228, 0.337, ASH);
  }
  return k;
}

function stand(s, p, x, z, yaw) {
  const at = frame(x, 0, z, yaw);
  s.repeat('02 · muster stand', musterStand, place(p.x + x, p.y, p.z + z, yaw), { cut: 0.115 });
  const [u, h, v] = at(0, 1.35, -0.251);
  pair(s, p, u, v, yaw, { y: h, fine: z === 0 || z > 0, solid: false });
  s.block(p, x, z, 11.96, 5.87, yaw, 5.57);
}
export function muster(s, p) {
  for (const d of BOTH) {
    for (const z of [-12, 12]) stand(s, p, d * 22.5, z, (-d * PI) / 2);
    for (const t of BOTH) {
      light(s, p, d * 19.677, 0, t * 20.642, 1.12);
      arcade(s, p, d * 12.887, t * 22.825, t === 1 ? PI : 0, 1, { flags: 1, chains: 1 });
    }
  }
  stand(s, p, -22.5, 0, PI / 2);
}
export function review(s, p) {
  for (const d of BOTH) pair(s, p, d * 6.733, 0, (-d * PI) / 2, { fine: false });
}

export function standardFan() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 5.73, 0.332, 4.943, 0.481, SLATE);
  bevel(k, 0, 0.33, 0, 5.416, 0.834, 4.196, 0.282, ASH);
  bevel(k, 0, 1.131, 0, 5.541, 0.193, 4.496, 0.389, PALE);
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.504;
    stone(k, x, 0.723, 2.081, 0.181, 0.625, 0.141, LEAD);
    arch(k, x, 0.773, 2.123, 0.163, 0.223, 0.038, BRASS, 0.04, 5);
  }
  for (const d of BOTH) {
    const x = d * 1.952,
      z = d * 0.159;
    bevel(k, x, 1.278, z, 1.464, 0.169, 1.763, 0.161, SLATE);
    for (const q of BOTH) {
      stone(k, x + 0.532 * q, 1.474, z, 0.099, 0.094, 1.571, BRASS);
      lancet(k, x + 0.522 * q, 1.41, 0.63 + z, 0.067, 0.208, BRASS);
    }
    const a = d * atan2(6.11, 11.719);
    const pole = new Kit();
    const len = 12.861;
    pole.add(cyl(0.115, 0.171, len, 9), WOOD, { p: [0, len / 2, 0], tex: ['plank'] });
    for (const y of [0.511, 0.771, 1.694, 4.033, 4.741, 10.317, 11.736, 12.373])
      pole.add(cyl(0.182, 0.204, 0.119, 9), BRASS, { p: [0, y, 0] });
    pole.add(cyl(0.209, 0.324, 1.013, 9), LEAD, { p: [0, 0.535, 0] });
    lancet(pole, 0, len - 0.426, 0, 0.249, 1.564, GOLD);
    rod(pole, [-0.461, len - 1.095, 0], [0.462, len - 1.095, 0], 0.076, BRASS);
    k.put(pole, place(x, 1.426, z, 0, 1, 0, a));
    const m = colours(true, true);
    k.put(m, place(-3.396 * d, 11.71, z + 0.19, 0, [1.079, 1.261, 1], 0, 0.226 * d));
    rod(k, [-2.39 * d, 11.933, z], [-4.567 * d, 11.483, z + 0.153], 0.04, BRASS);
  }
  // Broad leather turns, two narrow copper ties and a single slack end.
  for (let j = -3; j <= 3; j++) {
    k.add(tor(0.403, 0.055, 12), j % 3 ? WOOD : BRASS, {
      p: [0, 5.221 + j * 0.101, 0],
      r: [PI * 0.5, 0, 0.127],
      s: [0.92, 1.31, 1],
    });
  }
  rib(
    k,
    [
      [0, 5.319, 0.528],
      [0.41, 5, 0.418],
      [0.54, 4.291, 0.104],
      [0.373, 3.83, 0.411],
    ],
    0.037,
    WOOD
  );
  k.add(tor(0.191, 0.051, 13), BRASS, { p: [0, 5.317, 0.551] });
  return k;
}

export function standards(s, p) {
  for (const d of BOTH) {
    const a = PI + d * 38 * RAD,
      x = d * 14,
      z = 18;
    s.repeat('04 · standard fan', standardFan, place(p.x + x, p.y, p.z + z, a), { cut: 0.154 });
    s.block(p, x, z, 5.73, 4.946, a, 12.83);
    light(s, p, d * 18.957, 0, 7.836, 1.093);
    light(s, p, d * 18.957, 0, -7.836, 0.967);
    arcade(s, p, d * 24.524, 12.236, (-d * PI) / 2, 1, { chains: 1 });
    arcade(s, p, d * 24.524, -12.236, (-d * PI) / 2, 1, { chains: 1 });
    pair(s, p, d * 20.445, -13.324, (-d * PI) / 2, { fine: false });
  }
  arcade(s, p, 0, 24.608, PI, 3, { flags: 3, chains: 2 });
}
