// The robing niche has no hidden suit. The pale backing, mouldings,
// open clips and loops for the two gauntlets are all that remain.
import { cyl, tor, sph } from '../gfx.js';
import { Kit, place, sheet } from '../props.js';
import {
  PALE,
  BRASS,
  LEAD,
  BOTH,
  BONE,
  GOLD,
  ASH,
  stone,
  rod,
  rib,
  foil,
  lancet,
  bevel,
  arch,
  needle,
  lintel,
} from './stone.js';
import { tracery } from './bays.js';
const { sin, cos, PI } = Math;

function curtain(k, d) {
  // Drawn up under the outer archivolt, then allowed to hang freely
  // behind the knotted cord. The folds narrow into a rosette.
  const cloth = (u, v, front = 0) => {
    const t = 1 - v,
      a = sin((u * 4.833 + v * 0.2) * 2 * PI);
    const x = 2.302 - 2.255 * v ** 2.093 + (u - 0.027) * (0.289 + 2.56 * v ** 2.189 + 0.243 * t * t);
    const y = 4.232 + v * 7.31 - (0.094 * v ** 6 + 0.655 * t ** 2) * u + 0.042 * a;
    return [x * d, y, -0.455 + 0.641 * v + 0.17 * sin(PI * v) + a * (0.082 + 0.146 * v) + front];
  };
  k.add(sheet(31, 20, cloth), [0x380817, 0x901426], { two: true, tex: ['worn'] });
  for (const u of [1 / 31, 3 / 31, 30 / 31])
    rib(
      k,
      Array.from({ length: 21 }, (_, i) => cloth(u, i / 20, 0.051)),
      0.028,
      GOLD
    );
  for (let i = 0; i < 3; i++) {
    const y = 5.559 + 0.087 * i;
    rod(k, [d * 2.196, y, -0.071], [d * 2.726, y + 0.107, 0.213], 0.042, BRASS);
  }
  foil(k, 2.407 * d, 5.727, 0.143, 0.196, GOLD, 5, 0.027);
  for (const t of BOTH) {
    const x = d * (2.374 + 0.074 * t);
    rod(k, [d * 2.414, 5.657, 0.151], [x, 5.164, 0.186], 0.028, BRASS);
    k.add(cyl(0.055, 0.121, 0.329, 7), GOLD, { p: [x, 5.007, 0.19] });
  }
}

function crocket(k, x, y, z, d) {
  const points = [
    [0, 0],
    [0.142, 0.019],
    [0.238, 0.136],
    [0.217, 0.233],
    [0.148, 0.271],
    [0.103, 0.259],
  ];
  rib(
    k,
    points.map(([u, v]) => [x + d * u, y + v, z]),
    0.049,
    BRASS,
    0.042,
    5
  );
  k.add(sph(0.073, 6), BONE, { p: [x + 0.102 * d, y + 0.259, z] });
}
export function lining(k) {
  // Three more steps project just beyond the line of both open wings.
  for (const [y, h, w, to, c] of [
    [0, 0.169, 6.452, 3, ASH],
    [0.158, 0.165, 6.331, 2.712, BONE],
    [0.301, 0.12, 6.029, 2.437, PALE],
    [0.416, 0.155, 5.459, 2.116, BONE],
  ]) {
    bevel(k, 0, y, (to + 1.015) * 0.5, w, h, to - 1.015, 0.476, c, 0.039);
  }
  rod(k, [-2.833, 11.541, 0.188], [2.833, 11.541, 0.188], 0.082, BRASS);
  // Mark the upper clip with the impression of the lost diadem.
  for (const d of BOTH) {
    curtain(k, d);
    rod(k, [2.706 * d, 10.56, -1.954], [2.706 * d, 11.581, 0.198], 0.092, BRASS);
    for (const x of [2.12, 2.27]) {
      k.add(cyl(0.057, 0.068, 4.993, 7), PALE, { p: [d * x, 3.114, -1.693] });
    }
    for (let i = 0; i < 3; i++) {
      const t = i / 3;
      const x = d * (0.659 - 0.348 * t);
      rod(k, [0, 5.36 + 0.456 * t, -1.839], [x, 5.588 + 0.654 * t, -1.839], 0.043, PALE, 0.029, 5);
      rod(k, [x, 5.588 + 0.654 * t, -1.839], [x * 0.871, 5.83 + 0.72 * t, -1.839], 0.041, BRASS, 0.023, 5);
    }
    rod(k, [0, 5.302, -1.824], [0.439 * d, 5.126, -1.825], 0.032, BRASS);
    rod(k, [0.439 * d, 5.126, -1.825], [0.866 * d, 5.271, -1.825], 0.036, GOLD);
    k.add(tor(0.114, 0.026, 9), BRASS, { p: [0.866 * d, 5.271, -1.825] });
    // Central ogee with carved foliage and three cusps on each side.
    const points = [
      [2.363, 5.451],
      [2.264, 6.005],
      [2.098, 6.368],
      [1.84, 6.665],
      [1.358, 7.028],
      [0.802, 7.412],
      [0.289, 8.126],
      [0, 8.883],
    ];
    for (const [y, z, r, c] of [
      [0, -1.486, 0.194, PALE],
      [0.148, -1.267, 0.143, BONE],
      [0.296, -1.253, 0.042, GOLD],
    ])
      rib(
        k,
        points.map(([u, v]) => [d * u, v + y, z]),
        r,
        c,
        r * 1.9,
        7
      );
    for (const [x, y, s] of [
      [2.009, 6.467, 0.404],
      [1.364, 7.033, 0.402],
      [0.779, 7.532, 0.309],
    ]) {
      const f = new Kit();
      arch(f, 0, 0, 0, s, s * 0.863, 0.06, BONE, 0.087, 6);
      f.add(sph(0.089, 7), BRASS, { p: [d * s, -0.054, 0] });
      k.put(f, place(d * x, y - 0.261, -1.271, 0, 1, 0, -d * 0.766));
    }
    // The tall, sharply peaked stone hood is distinct from the crimson
    // curtain and from the blank polished field beneath it.
    lintel(k, [d * 2.717, 6.353, 0.597], [0, 10.471, 0.597], 0.204, 0.27, BONE);
    rod(k, [d * 2.712, 6.226, 0.762], [0, 10.255, 0.762], 0.056, GOLD);
    for (let i = 1; i <= 6; i++) crocket(k, d * (2.734 - i * 0.407), 6.62 + i * 0.617, 0.591, d);
    const j = d * 2.722;
    bevel(k, j, 0.56, 0.547, 0.662, 5.459, 0.656, 0.131, PALE, 0.051);
    for (const x of [-0.264, 0.264]) {
      k.add(cyl(0.137, 0.143, 5.271, 8), BONE, { p: [j + x, 3.341, 0.793], tex: ['vein'] });
      for (const y of [0.955, 5.626]) k.add(cyl(0.167, 0.183, 0.135, 7), BRASS, { p: [j + x, y, 0.789] });
    }
    for (const y of [0.642, 0.954, 5.649, 5.846, 7.244, 8.317])
      bevel(k, j, y, 0.512, 0.871, 0.154, 0.984, 0.132, y === 5.846 ? BRASS : BONE);
    bevel(k, j, 5.758, 0.524, 0.693, 2.696, 0.732, 0.156, PALE);
    arch(k, j, 7.333, 0.938, 0.226, 0.621, 0.069, BONE, 0.067, 7);
    for (const t of BOTH) stone(k, j + t * 0.221, 6.664, 0.948, 0.091, 1.367, 0.142, BONE);
    needle(k, j, 8.445, 0.518, 0.381, 2.799, BONE);
    // Empty glove straps, each loop fastened by five small pins.
    const u = 1.577 * d;
    k.add(tor(0.371, 0.047, 14, PI * 1.403), BRASS, { p: [u, 3.432, -1.781], r: [0, 0, 0.799 * PI] });
    for (let j = -2; j <= 2; j++) {
      const a = j * 0.431;
      k.add(cyl(0.043, 0.058, 0.177, 7), ASH, {
        p: [u + 0.359 * sin(a), 3.714 + 0.087 * cos(a), -1.805],
        r: [PI / 2, 0, 0],
      });
    }
    rod(k, [d * 1.69, 3.02, -1.751], [d * 1.814, 2.887, -1.829], 0.049, LEAD);
  }
  tracery(k, 0, 9.376, 0.846, 0.588, 0.048, BRASS);
  foil(k, 0, 9.274, 0.923, 0.424, BONE, 5, 0.055);
  needle(k, 0, 10.189, 0.614, 0.191, 1.251, PALE);
  lancet(k, 0, 11.126, 0.622, 0.127, 0.692, GOLD);
}
