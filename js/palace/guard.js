// A · A shield has a handedness. Both the stone sockets and the men who
// fit in them turn with the bank. Never reflect a suit to make its mate.
import { TAU, cyl, tor, sph, rng } from '../gfx.js';
import { Kit, place } from '../props.js';
import { propHere, propGeo, propMat } from '../realmprops.js';
import { swornKnight } from '../ivory_models.js';
import {
  BOTH,
  BONE,
  INK,
  LEAD,
  SLATE,
  ASH,
  PALE,
  GOLD,
  BRASS,
  COPPER,
  BLOOD,
  bevel,
  stone,
  frame,
  line,
  rod,
  rib,
  surface,
} from './stone.js';
import { RAD } from './route.js';

const { PI, sin, cos } = Math;
export const SPLAY = 12 * RAD,
  HEIGHT = 0.45;

function mount(k, x, y, z, angle) {
  const at = frame(x, y, z, angle);
  const points = [
    [-0.76, -0.81],
    [0.76, -0.81],
    [0.76, 0.43],
    [0, 1.05],
    [-0.76, 0.43],
  ];
  const shape = surface(
    points.flatMap(([u, v]) => [u, 0, v]),
    [0, 2, 1, 0, 3, 2, 0, 4, 3],
    points.flatMap(([u, v]) => [u * 0.5 + 0.5, v * 0.44 + 0.45])
  );
  k.add(shape, 0x27252a, { p: [x, y, z], r: [0, angle, 0], tex: ['worn'] });
  for (let j = 0; j < points.length; j++) {
    const [u, v] = points[j],
      [a, b] = points[(j + 1) % points.length];
    const [c, , d] = at(u, 0, v),
      [e, , f] = at(a, 0, b);
    line(k, c, d, e, f, y + 0.006, 0.058, BRASS);
  }
}
export function plinth() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 7.98, 0.074, 4.4, 0.286, ASH, 0.023);
  bevel(k, 0, 0.073, 0, 7.83, 0.236, 4.18, 0.217, LEAD, 0.029);
  bevel(k, 0, 0.302, 0, 7.94, 0.05, 4.31, 0.27, BRASS, 0.012);
  bevel(k, 0, 0.349, 0, 8, 0.085, 4.4, 0.295, BONE, 0.036);
  bevel(k, 0, 0.401, 0, 7.49, 0.04, 3.94, 0.213, SLATE, 0.019);
  for (const d of BOTH) {
    for (let i = -13; i <= 13; i++) {
      const x = i * 0.265;
      stone(k, x, 0.195, d * 2.096, 0.065, 0.19, 0.048, i % 5 ? ASH : PALE);
    }
    for (let i = -6; i <= 6; i++) stone(k, d * 3.93, 0.18, i * 0.268, 0.058, 0.19, 0.061, ASH);
    for (const u of BOTH) {
      k.add(cyl(0.206, 0.24, 0.295, 8), PALE, { p: [3.727 * d, 0.206, u * 1.93] });
      k.add(cyl(0.159, 0.19, 0.063, 8), BRASS, { p: [3.727 * d, 0.416, u * 1.93] });
    }
    mount(k, d * 2, 0.443, 0, d * SPLAY);
  }
  return k;
}
function plainPlinth() {
  const k = new Kit();
  stone(k, 0, 0.174, 0, 7.95, 0.35, 4.26, LEAD);
  stone(k, 0, 0.393, 0, 8, 0.112, 4.4, PALE);
  return k;
}
export function knight(s, p, x, y, z, yaw, ivory = true) {
  if (ivory && propHere('ivoryKnight')) {
    s.repeat('Ivory guard', () => propGeo('ivoryKnight'), place(x + p.x, y + p.y, z + p.z, yaw, 0.78), {
      mat: propMat('ivory'),
      cut: 0.104,
    });
  } else s.repeat('Sworn guard', swornKnight, place(x + p.x, y + p.y, z + p.z, yaw, 1.056), { cut: 0.087 });
  s.contact(p, x, z, 1.52, 0.89, 1.9, yaw, y);
}

function scar() {
  // The little break runs from the viewer's right lip, through the gold
  // edging and across the black field. It belongs to just one shield.
  const k = new Kit();
  const points = [
    [0.435, 1.307, 0.691],
    [0.363, 1.191, 0.755],
    [0.294, 1.165, 0.792],
    [0.224, 0.999, 0.818],
  ];
  rib(k, points, 0.042, INK, 0.021, 4);
  rib(
    k,
    points.map(([x, y, z]) => [x - 0.04, y + 0.015, z + 0.002]),
    0.013,
    BONE,
    0.011,
    4
  );
  return k;
}

function dust() {
  const k = new Kit(),
    R = rng(1163);
  for (let i = 0; i < 72; i++) {
    const a = TAU * R(),
      r = R(0.76, 1.85);
    k.add(cyl(R(0.045, 0.155), 0.08, 0.008, 5), R() < 0.46 ? 0x8e7860 : 0x534b45, {
      p: [0.76 * r * sin(a), 0.017, r * cos(a)],
      s: [R(0.5, 1.33), 1, R(0.4, 1.12)],
      r: [0, a, 0],
    });
  }
  for (const d of BOTH) {
    const x = d * 0.343,
      z = d * 0.249;
    k.add(cyl(0.31, 0.31, 0.016, 14), 0xb0a28b, { p: [x, 0.023, z], s: [0.82, 1, 1.37], tex: ['vein'] });
    k.add(cyl(0.248, 0.257, 0.02, 13), 0x41332b, { p: [x, 0.028, z], s: [0.81, 1, 1.42], tex: ['worn'] });
    for (let j = 0; j < 4; j++)
      line(k, x + 0.07 * j - 0.13, z - 0.2, x + 0.07 * j - 0.164, z - 0.53 - R(0.33), 0.027, 0.023, PALE);
  }
  // Two parts of the pin, each with its own bent jaw and riveted tongue.
  for (const d of BOTH) {
    const x = -0.07 + d * 0.266,
      z = 0.899 + d * 0.058;
    k.add(tor(0.22, 0.057, 13, PI * 0.89), COPPER, { p: [x, 0.091, z], r: [-PI * 0.5, 0.0, -PI * 0.461 * d] });
    k.add(tor(0.207, 0.024, 11, PI * 0.85), BONE, { p: [x, 0.144, z], r: [-PI * 0.5, 0.0, -PI * 0.461 * d] });
    stone(k, x + d * 0.2, 0.088, z, 0.211, 0.088, 0.169, BRASS, -0.19);
    k.add(sph(0.062, 7), GOLD, { p: [x + d * 0.19, 0.146, z] });
    rod(k, [x, 0.096, z], [x - d * 0.165, 0.159, z - 0.052 * d], 0.041, BONE, 0.016);
  }
  // A twisted ribbon caught on the broken end.
  const path = [
    [0.52, 0.09, 0.93],
    [0.73, 0.08, 1.11],
    [0.87, 0.168, 1.26],
    [0.962, 0.18, 1.45],
    [1.064, 0.06, 1.78],
  ];
  rib(k, path, 0.088, BLOOD, 0.042, 6);
  rib(
    k,
    path.map(([x, y, z]) => [x - 0.058, y + 0.041, z]),
    0.011,
    GOLD
  );
  return k;
}

export function pair(s, p, x, z, yaw = 0, { y = 0, fine = true, vacant = -1, nick = false, solid = true } = {}) {
  const at = frame(x, y, z, yaw);
  const pose = place(x + p.x, p.y + y, p.z + z, yaw);
  s.repeat('A · guard plinth', plinth, pose, { far: plainPlinth, cut: 0.105 });
  for (let j = 0; j < 2; j++) {
    const d = BOTH[j],
      a = yaw + d * SPLAY;
    const [u, h, v] = at(2 * d, HEIGHT, 0);
    if (j === vacant) {
      s.model(p, 'the broken clasp', dust(), u, h, v, a);
      continue;
    }
    knight(s, p, u, h, v, a, fine);
    if (nick && j === 1) s.model(p, 'the nick', scar(), u, h, v, a).scale.setScalar(1.056);
  }
  if (solid) s.block(p, x, z, 8, 4.4, yaw, 3.31);
}

export function guardOfHonour(s, p) {
  const sentries = p.role === 'sentries';
  const zs = sentries ? [-8.34, 8.34] : [-8.34, -2.78, 2.78, 8.34];
  for (const x of [-8.45, 8.45])
    for (const z of zs) {
      const nick = sentries && z < 0 && x > 0;
      pair(s, p, x, z, 0, { fine: sentries ? !nick : p.role === 'nave' && Math.abs(z) > 7, nick });
    }
}

export function vacantRank(s, p) {
  const rail = new Kit();
  bevel(rail, 0, 0, 0, 16, 0.29, 6, 0.49, SLATE);
  bevel(rail, 0, 0.29, 0, 15.87, 0.145, 5.87, 0.43, PALE);
  for (let i = 0; i <= 4; i++) {
    const x = (i - 2) * 3.86;
    rail.add(cyl(0.068, 0.093, 1.909, 7), BRASS, { p: [x, 1.33, -2.535] });
    rail.add(sph(0.135, 9), GOLD, { p: [x, 2.32, -2.535] });
    rail.add(cyl(0.18, 0.22, 0.349, 8), SLATE, { p: [x, 0.617, -2.535] });
  }
  for (const y of [1.029, 2.089, 2.22])
    rod(rail, [-7.72, y, -2.535], [7.72, y, -2.535], y > 2.2 ? 0.073 : 0.042, BRASS);
  for (const d of BOTH) {
    const a = -d * 34 * RAD,
      x = 13.5 * d,
      z = -20;
    const at = frame(x, 0, z, a);
    s.model(p, d > 0 ? 'eastern rail' : 'western rail', rail, x, 0, z, a);
    for (const side of BOTH) {
      const [u, , v] = at(side * 4, 0, 0.104);
      pair(s, p, u, v, a, { y: 0.435, vacant: d > 0 && side < 0 ? 1 : -1, solid: false });
    }
    s.block(p, x, z, 16, 6, a, 3.78);
  }
}
