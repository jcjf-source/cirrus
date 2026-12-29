// 07. Leave the stairBell's cracked mouth and torn shackle open to
// the sky. Its retired tongue is on trestles, off to the right.
import { T, tor } from '../gfx.js';
import { Kit, propMat } from '../props.js';
import { BOTH, INK, SLATE, PALE, GOLD, BRASS, LEAD, WOOD, frame, stone, arch, rib, rod } from './stone.js';
import { shaft, cap, ogive } from './architecture.js';
import { rank, foil, plinth, SEA, TIN, RUBY } from './carving.js';
import { thurible } from './casing.js';
import { chain } from './mechanism.js';
import { BELL_BAY as yaw } from './route.js';

const { PI } = Math;
const axle = 8.2,
  size = 1.5;

function clevis(K, G) {
  // The piers step past each other, so each presents a leading edge
  // to the wind. Two wide ledges seat the old belfry, clear of the path.
  for (const s of BOTH) {
    const u = s * 3.19,
      d = 0.46 * s;
    plinth(K, u, 0, d, 2.37, 0.34, 3.19, 0.44, SLATE);
    plinth(K, u, 0.34, d, 2.29, 0.13, 3.02, 0.39, GOLD);
    stone(K, u, 5.38, d, 1.26, 9.94, 2.24, SLATE, 0, 'blocks');
    plinth(K, s * 2.56, 0, 0, 1.97, 2.36, 2.41, 0.36, INK);
    plinth(K, s * 2.56, 2.36, 0, 2.22, axle - 3.72 * size - 2.36, 2.66, 0.31, PALE);
    for (const t of BOTH) {
      shaft(K, u + 0.65 * s * t, 0, d + 1.03, 10.46, 0.216, 6);
      shaft(K, u, 0, d + 0.97 * t, 10.43, 0.368);
      cap(K, u + 0.65 * s * t, 10.46, d + 1.03, 0.237);
    }
    cap(K, u, 10.42, d, 0.56);
    stone(K, u, 10.33, d, 1.93, 0.36, 2.77, PALE);
    stone(K, u, 10.59, d, 1.86, 0.111, 2.67, GOLD);
    // A little open rank hangs from the outer face of each tower.
    const face = d + 1.46;
    plinth(K, u, 4.08, face, 1.49, 0.31, 1.06, 0.22, BRASS);
    rank(K, u, 4.37, face, 1.26, 4, v => 2.42 - v * v * 0.7, TIN);
    arch(K, u, 6.29, face, 0.67, 1.17, 0.139, GOLD, 0.24);
    for (const t of BOTH) stone(K, u + 0.67 * t, 5.31, face, 0.13, 2.08, 0.48, BRASS);
    // Both sides are pinned through the axle. The oak stays clear of
    // the moving cup, including the two lengths of chain still on it.
    rod(K, [s * 1.66, axle, 0], [s * 4.11, axle, 0], 0.231, SEA, 0.213, 12);
    stone(K, s * 2.42, axle, 0, 1.94, 0.82, 0.78, WOOD, 0, 'plank');
    for (const a of [2.49, 2.85]) stone(K, s * a, axle, 0, 0.103, 0.92, 0.91, BRASS);
    for (const q of [0, 1]) {
      const band = [
        [3.53, 7.81],
        [4.03, 7.13],
        [5.16, 6.33],
        [6.97, 5.27],
        [8.01, 4.02],
        [8.33, 2.32],
      ];
      const curve = band.map(([x, y]) => [x * s, y + q * 1.79, 0.3 * s]);
      rib(K, curve, 0.209, SLATE, 0.5, 8);
      rib(
        K,
        curve.map(([x, y, z]) => [x, y, z + 0.44]),
        0.058,
        GOLD
      );
    }
    shaft(K, s * 8.26, 0, 0.31 * s, 5.27, 0.49);
    cap(K, s * 8.26, 5.28, 0.31 * s, 0.45);
  }
  for (const z of [-0.81, 0.81]) {
    ogive(K, 0, 9.49, z, 3.21, 3.61, 0.364);
    arch(K, 0, 9.26, z, 3.19, 1.89, 0.158, BRASS, 0.23);
    foil(K, G, 0, 11.63, z, 0.715, RUBY, 6);
    for (const s of BOTH) {
      foil(K, G, s * 1.34, 11.03, z, 0.409, RUBY, 4);
      // Three cusps follow the rim of the arch. Their broken points
      // sit well above the rocking crossbar of the bell.
      const points = [
        [0, 10.59],
        [0.19, 10.86],
        [0.47, 10.91],
        [0.84, 10.66],
        [1.09, 10.22],
        [1.31, 10.43],
        [1.57, 10.37],
        [1.91, 10.01],
        [2.05, 9.59],
        [2.28, 9.79],
        [2.58, 9.63],
        [2.96, 9.21],
      ];
      rib(
        K,
        points.map(([u, h]) => [s * u, h, z]),
        0.056,
        GOLD,
        0.074
      );
      for (const [u, h] of [
        [1.09, 10.22],
        [2.05, 9.59],
      ])
        rod(K, [s * u, h, z], [s * u, h - 0.23, z], 0.097, BRASS, 0.015, 5);
    }
  }
  stone(K, 0, 13.15, 0, 0.56, 0.23, 2.27, PALE);
  cap(K, 0, 13.24, 0, 0.19);
}

function brokenLinks(c, body) {
  // A short chain on either side of the split lip. The cup carries
  // their anchor with it; no chain drops down the middle of the throat.
  const bell = body.getObjectByName('bell');
  for (const s of BOTH) {
    const K = new Kit(),
      count = s < 0 ? 4 : 6;
    for (let i = 0; i < count; i++) {
      K.add(tor(0.074, 0.019, 9), i === 0 ? BRASS : LEAD, { p: [0, -0.101 * i, 0], s: [0.77, 1.28, 1], r: [0, (PI * i) / 2, 0] });
    }
    const shackle = new T.Mesh(K.build(), propMat());
    shackle.position.set(0.61 * s, -1.922, 0.419);
    bell.add(shackle);
    c.w.anim.push((t, steady) => {
      if (!steady) shackle.rotation.x = -bell.rotation.x + 0.104 * Math.sin(3.4 * t + s);
    });
  }
}

function tower(c, { x, y, z }) {
  const at = frame(x, y, z, yaw);
  const body = c.put('Bell', x, y + axle - 3.72 * size, z, yaw, size);
  brokenLinks(c, body);
  c.mount(x, y, z, yaw, 1, clevis);
  for (const s of BOTH) {
    for (const u of [2.37, 3.44]) for (const v of [-0.59, 0.61]) c.solid(...at(u * s, 0, v + s * 0.32), 0.86);
    c.solid(...at(s * 8.26, 0, 0.31 * s), 0.72);
    c.solid(...at(3.03 * s, 0, 1.57 + 0.43 * s), 0.64);
    c.solid(...at(5.96 * s, 0, 0.68 * s), 0.35);
    c.put('Flowers', ...at(3.03 * s, 2.39, 1.57 + 0.43 * s), yaw, 1.24);
    c.put('Spire', ...at(8.72 * s, 0, -1.1), yaw);
    c.solid(...at(8.72 * s, 0, -1.1), 0.59);
    c.mount(...at(5.74 * s, 0, 0.68 * s), yaw, 1, K => chain(K, [-s * 2.21, 6.17, 0], [s * 2.46, 4.53, 0], 1.18));
    thurible(c, ...at(s * 5.96, 4.09, 0.68 * s), 1.91, 0.92);
  }
  c.furniture('Tongue', ...at(5.29, 0, 3.26), yaw - 0.69, 1.3);
  c.put('Tools', ...at(4.48, 0.02, 2.49), yaw - 0.74);
  c.lantern(...at(-5.63, 0, 3.17), 0.9);
  c.furniture('Wreck', ...at(-6.97, 0, -2.53), yaw + 0.77);
}

export function belfry(c, p) {
  if (!p.boss) return tower(c, p);
  const at = frame(p.x, p.y, p.z, yaw);
  c.medallion(p, 12.18, 'bell');
  for (const s of BOTH) {
    for (const [u, d] of [
      [8.64, 16.38],
      [11.94, 14.25],
    ])
      c.put('Lancet', ...at(s * u, 0, -d), yaw - s * 0.59, 1);
    c.lantern(...at(s * 6.21, 0, -16.79), 1.04);
    c.lantern(...at(s * 15.8, 0, -8.39), 0.72);
    c.furniture('Censer', ...at(s * 13.46, 0, -11.44), yaw);
    c.put('Buttress', ...at(s * 18.84, -4.12, -8.28), yaw - s * 0.96);
  }
}
