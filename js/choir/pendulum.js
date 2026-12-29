// 06. The upper bearing is common to the front and back wheels and
// the arm between them. Step past the swing on either side of the lane.
import { T, tor, cyl } from '../gfx.js';
import { Kit } from '../props.js';
import { travel } from '../night_motion.js';
import { BOTH, INK, SLATE, BRASS, GOLD, LEAD, glass, stone, rib, arch, rod } from './stone.js';
import { plinth, rank, foil, TIN, SEA, OPAL } from './carving.js';
import { shaft, cap, ogive } from './architecture.js';
import { chain, gear, rotor } from './mechanism.js';
import { thurible } from './casing.js';

const { PI, sin, cos } = Math;
const pivot = 7.6,
  lane = 3.6,
  clear = lane + 2.5;

function housing(K, G) {
  for (const s of BOTH) {
    // The weight comes down *outside* the two 2.5 m side paths. Knees
    // kick in above head height, leaving the 9.2 m yoke free to ring.
    const u = s * (clear + 0.97);
    plinth(K, u, 0, 0, 1.93, 0.41, 3.97, 0.23, SLATE);
    stone(K, u, 2.48, 0, 1.12, 4.21, 2.86, INK, 0, 'blocks');
    stone(K, u, 4.71, 0, 1.32, 0.31, 2.91, SLATE);
    for (const t of BOTH) {
      shaft(K, u, 0, 1.34 * t, 5.45, 0.456);
      cap(K, u, 5.45, 1.34 * t, 0.41);
      const d = 1.02 * t;
      const sweep = [
        [7.12, 2.46],
        [6.24, 3.53],
        [5.86, 4.12],
        [5.04, 4.71],
        [4.26, 4.84],
      ].map(([x, y]) => [x * s, y, d]);
      rib(K, sweep, 0.27, SLATE, 0.28);
      rib(
        K,
        sweep.map(([x, y, z]) => [x, y, z + 0.28 * t]),
        0.074,
        GOLD
      );
      shaft(K, s * 4.31, 4.49, d, 3.97, 0.332);
      cap(K, s * 4.31, 8.48, d, 0.374);
      rod(K, [u, 4.57, d], [s * 4.29, 8.23, d], 0.123, BRASS, 0.213);
      chain(K, [u, 5.42, d], [s * 4.29, 8.29, d], 0.86);
    }
    stone(K, s * 4.32, 6.47, 0, 0.46, 3.21, 1.92, SLATE, 0, 'ashlar');
    // Brass and fluted tin on the inner face of the abutment.
    rank(K, u, 0.5, 1.92, 1.15, 4, v => 2.43 + 0.34 * v, TIN);
    arch(K, u, 3.27, 1.93, 0.69, 0.93, 0.103, GOLD);
    for (const a of BOTH) stone(K, u + a * 0.67, 1.92, 1.94, 0.13, 2.92, 0.22, BRASS);
    shaft(K, s * 10.57, 0, 0, 3.16, 0.38);
    cap(K, s * 10.57, 3.16, 0, 0.26);
    rib(
      K,
      [
        [10.57 * s, 2.34, 0],
        [10.14 * s, 3.18, 0],
        [9.44 * s, 3.9, 0],
        [8.24 * s, 4.47, 0],
        [u, 4.89, 0],
      ],
      0.252,
      SLATE,
      0.51
    );
  }
  for (const s of BOTH) {
    const z = 1.02 * s;
    stone(K, 0, 7.23, z, 8.48, 0.48, 0.54, INK, 0, 'ashlar');
    stone(K, 0, 7.44, z, 8.59, 0.11, 0.62, GOLD);
    ogive(K, 0, 4.62, z, 4.3, 2.46, 0.31);
    arch(K, 0, 4.42, z, 4.26, 2.3, 0.088, BRASS);
    ogive(K, 0, 7.52, z, 3.53, 4.46, 0.321);
    arch(K, 0, 7.48, z, 3.07, 3.97, 0.073, GOLD);
    arch(K, 0, 7.43, z, 1.64, 2.51, 0.167, BRASS, 0.217);
    foil(K, G, 0, 10.36, z, 0.798, OPAL, 5);
    for (const t of BOTH) rod(K, [0, 9.39, z], [2.08 * t, 9.99, z], 0.058, BRASS);
  }
  // The drive axle and the two counterwheel bearings run all the way
  // through the housing. Neither bearing intersects the path of the bob.
  for (const i of [-1, 0, 1]) {
    const r = i ? 0.146 : 0.233,
      y = i ? 8.11 : pivot;
    rod(K, [i * 2, y, -1.97], [i * 2, y, 1.97], r, SEA, r, 12);
    for (const s of BOTH) {
      K.add(cyl(r * 1.34, r * 1.65, 0.176, 12), GOLD, { p: [i * 2, y, s * 1.96], r: [PI / 2, 0, 0] });
      K.add(tor(r * 2.48, 0.067, 20), BRASS, { p: [i * 2, y, s * 1.89] });
    }
  }
}

// A worn brass scale hangs on the housing. Its arc shares the true
// pivot of the arm. Leave all of the stone beneath the swing unmarked.
function indexPlate(K, s) {
  const at = (a, r, d = 0) => [sin(a) * r, pivot - cos(a) * r, (0.88 + d) * s];
  const arc = r => Array.from({ length: 25 }, (_, i) => at((i - 12) * 0.052, r));
  rib(K, arc(2.21), 0.183, LEAD, 0.096);
  for (const r of [2.04, 2.38]) rib(K, arc(r), 0.036, GOLD, 0.11);
  for (let i = -10; i <= 10; i++) {
    const a = i * 0.052;
    rod(K, at(a, 2.31, 0.109), at(a, i % 5 ? 2.2 : 2.07, 0.109), 0.018, GOLD, 0.017, 4);
  }
  for (const i of BOTH) {
    for (const a of [0.36, 0.62]) rod(K, at(i * a, 2.19), at(i * a, 0.47), 0.04, BRASS);
    rod(K, at(i * 0.62, 2.19), [i * 2.18, 6.42, s * 1.02], 0.092, BRASS);
  }
}

function escapement(c, x, y, z) {
  c.mount(x, y, z, 0, 1, housing);
  // Pivot is -.42 along the scaled hanger, .06 in front of its origin.
  const body = c.put('Pendulum', x, y + pivot + 0.42 * 1.4, z - 0.06 * 1.4, 0, 1.4);
  const insert = new Kit();
  insert.add(new T.OctahedronGeometry(1), [0x6b1843, 0xf96f42], { s: [0.2, 0.29, 0.118], p: [0, -2.56, 0] });
  body.getObjectByName('arm').add(new T.Mesh(insert.build(), glass()));
  // The two 16-tooth pinions have half the pitch radius of the brass
  // wheel. Put the gap between their teeth opposite the first spoke.
  const pitch = Math.hypot(2, 0.51) / 3,
    depth = 0.186 * pitch;
  const rim = r => (r - depth * 0.53) / 0.92;
  for (const s of BOTH) {
    c.mount(x, y, z, 0, 1, K => indexPlate(K, s));
    const wheel = z + s * 1.61;
    rotor(
      c,
      x,
      y + pivot,
      wheel,
      0,
      'z',
      t => travel('arm', t),
      K => gear(K, 0, 0, 0, rim(2 * pitch), 32, BRASS, depth)
    );
    for (const i of BOTH) {
      const phase = PI / 16 - 3 * Math.atan2(2 * i, 0.51);
      rotor(
        c,
        x + 2 * i,
        y + 8.11,
        wheel,
        0,
        'z',
        t => phase - 2 * travel('arm', t),
        K => gear(K, 0, 0, 0, rim(pitch), 16, SEA, depth)
      );
    }
    for (const d of [-1.21, 0, 1.21]) c.solid(x + s * (clear + 0.97), y, z + d, 0.87);
    c.solid(x + s * 10.57, y, z, 0.44);
    c.solid(x + s * 9.39, y, z, 0.32);
    c.solid(x + s * 7.76, y, z + 1.51, 0.49);
    c.put('Flowers', x + s * 7.7, y + 1.79, z + 1.42, 0, 1.05);
    thurible(c, x + s * 9.39, y + 3.89, z, 1.58, 0.72);
    c.put('Lancet', x + s * 10.92, y, z - 4.16, (-s * PI) / 2);
  }
}

export function pendulum(c, p) {
  const { x, y, z } = p;
  if (p.role === 'tide') {
    for (const s of BOTH) {
      c.lantern(x + s * 5.03, y, z + 3.51, 0.88);
      c.put('Buttress', x + s * 7.66, y - 4.42, z, (s * PI) / 2);
      c.put('Spire', x + s * 6.91, y, z - 0.11, 0, 0.92);
      c.solid(x + s * 6.91, y, z - 0.11, 0.62);
    }
    c.furniture('Wreck', x - 4.56, y, z - 2.17, 0.76);
    c.put('Tools', x + 4.85, y, z - 0.33, 0.31);
    return;
  }
  escapement(c, x, y, z);
  c.furniture('Censer', x - 8.58, y, z + 4.83);
  c.furniture('Censer', x + 9.16, y, z + 5.56);
  c.tree(x - 8.08, y, z - 7.28, 1.04);
  c.lantern(x - 4.38, y, z - 8.46, 0.83);
  c.lantern(x + 4.38, y, z - 8.46, 0.83);
}
