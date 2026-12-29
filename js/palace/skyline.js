// The outer city is seen at the ends of the cross streets, especially
// behind the trumpets and over the judges' shoulders. Keep the piers
// down in the storm even on the smallest spire in the far ring.
import { cyl, cone, rng } from '../gfx.js';
import { cloudBanks } from '../sky.js';
import { Kit, place, sheet } from '../props.js';
import { BOTH, LEAD, INK, ASH, SLATE, PALE, BRASS, arch, needle, stone, rod, lancet } from './stone.js';
import { spandrel } from './vault.js';

const { PI, sin, cos } = Math;
const SHINGLE = [0x141820, 0x3b3a3b],
  LIGHT = [0x79412a, 0xf6c887];

function steeple(rank = 0) {
  const k = new Kit();
  k.add(cyl(4.244, 9.985, 81, 8, true), LEAD, { p: [0, -40.12, 0], tex: ['blocks', 3] });
  k.add(cyl(4.23, 4.4, 18, 8, true), SLATE, { p: [0, 8.718, 0], tex: ['blocks', 3] });
  k.add(cyl(4.797, 4.26, 0.77, 8), ASH, { p: [0, 17.76, 0] });
  k.add(cone(4.76, 12, 8), SHINGLE, { p: [0, 24.106, 0], tex: ['tile'] });
  if (rank === 2) {
    k.add(cone(0.469, 5, 6), LEAD, { p: [0, 30.75, 0] });
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      k.add(cone(0.827, 6.69, 5), ASH, { p: [4.016 * sin(a), 19.111, 4.016 * cos(a)] });
      rod(k, [4.039 * sin(a), 15.21, 4.039 * cos(a)], [4.565 * sin(a), -4.17, 4.565 * cos(a)], 0.329, SLATE, 0.681, 4);
    }
    return k;
  }
  for (const y of [-4.136, -0.51, 1.217, 9.84]) k.add(cyl(4.75, 4.56, 0.411, 8), ASH, { p: [0, y, 0] });
  needle(k, 0, 28.17, 0, 0.626, 5.14);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    const at = (u, y) => [u * sin(a), y, u * cos(a)];
    const b = a + PI / 8;
    stone(k, sin(b) * 3.965, 13.41, cos(b) * 3.965, 1.754, 5.71, 0.16, INK, b);
    if (i % 3 === 0) stone(k, sin(b) * 4.067, 13.09, cos(b) * 4.067, 0.439, 4.841, 0.063, LIGHT, b);
    k.add(cyl(0.434, 0.812, 28.27, 6, true), SLATE, { p: at(4.264, 1.837), tex: ['ashlar'] });
    k.add(cyl(0.713, 1.593, 22, 5, true), LEAD, { p: at(6.96, -8.177), tex: ['blocks'] });
    rod(k, at(4.131, 12.49), at(6.961, 2.453), 0.287, ASH, 0.764, 6);
    rod(k, at(6.96, -18.963), at(4.243, -27.22), 1.563, LEAD, 1.192, 5);
    if (rank === 1) {
      k.add(cone(0.823, 7.468, 5), ASH, { p: at(4.137, 18.687) });
      continue;
    }
    needle(k, ...at(4.234, 15.26), 0.763, 7.842, ASH);
    for (const y of [-0.55, 2.614]) k.add(cyl(0.962, 0.789, 0.317, 8), ASH, { p: at(6.97, y) });
    needle(k, ...at(6.96, 2.61), 0.39, 3.166, LEAD);
    stone(k, sin(b) * 4.102, 13.21, cos(b) * 4.102, 0.131, 5.629, 0.154, BRASS, b);
    for (const d of BOTH) {
      const e = b + d * 0.231;
      rod(k, [sin(e) * 4.137, 15.882, cos(e) * 4.137], [sin(b) * 4.121, 17.129, cos(b) * 4.121], 0.112, ASH);
    }
    rod(k, at(4.792, 18.133), at(0.517, 28.941), 0.103, BRASS, 0.046);
    lancet(k, ...at(4.784, 8.027), 0.353, 2.094, BRASS);
  }
  return k;
}

function aqueduct(simple = false) {
  const k = new Kit();
  spandrel(k, 0, -14.423, 0, 10.397, 11.926, -0.528, 3.951, SLATE, simple ? 5 : 12);
  stone(k, 0, -0.36, 0, 24, 0.822, 4.521, ASH, 0, 'ashlar');
  for (const d of BOTH) {
    stone(k, d * 11.193, -29.702, 0, 1.627, 58.429, 4.36, LEAD, 0, 'blocks');
    stone(k, 0, 0.476, d * 1.876, 24, 1.023, 0.643, SLATE, 0, 'blocks');
    if (simple) continue;
    stone(k, 0, 1.027, d * 1.876, 24, 0.209, 0.799, ASH);
    arch(k, 0, -14.397, d * 1.984, 10.434, 11.964, 0.252, PALE, 0.308, 10);
    arch(k, 0, -14.19, d * 1.983, 10.913, 12.331, 0.091, BRASS, 0.159, 9);
    for (let j = -5; j <= 5; j++) stone(k, j * 2.162, 0.678, d * 1.866, 0.338, 1.382, 0.959, LEAD);
    for (const h of [-14.193, -2.615]) stone(k, d * 11.078, h, 0, 1.746, 0.894, 5.37, ASH);
    for (const t of BOTH) {
      stone(k, d * 11.416, -10.081, t * 2.333, 1.048, 22.874, 0.917, SLATE, 0, 'blocks');
      rod(k, [d * 11.416, -21.43, t * 2.361], [d * 11.416, -25.46, 0], 0.633, SLATE, 0.913);
    }
  }
  return k;
}

function guildhall(simple = false) {
  const k = new Kit();
  stone(k, 0, -4.557, 0, 22.537, 12.21, 8.376, SLATE, 0, 'blocks');
  stone(k, 0, 5.153, 0, 22.638, 8.083, 7.578, LEAD, 0, 'blocks');
  stone(k, 0, 9.214, 0, 23.38, 0.483, 8.124, ASH, 0, 'ashlar');
  for (const d of BOTH) {
    k.add(
      sheet(1, 1, (u, v) => [(u - 0.5) * d * (23.672 - 9.524 * v), 9.332 + v * 6.682, 4.307 * d * (1 - v)]),
      SHINGLE,
      { tex: ['tile', 3] }
    );
    k.add(
      sheet(1, 1, (u, v) => [d * (11.836 - 4.762 * v), 9.332 + v * 6.682, (0.5 - u) * 8.614 * d * (1 - v)]),
      SHINGLE,
      { tex: ['tile'] }
    );
    rod(k, [7.074 * d, 16.011, 0], [11.839 * d, 9.331, 4.307], 0.127, ASH);
    rod(k, [7.074 * d, 16.011, 0], [11.839 * d, 9.331, -4.307], 0.127, ASH);
  }
  stone(k, 0, 16.054, 0, 14.375, 0.201, 0.364, BRASS);
  for (const d of BOTH) {
    const x = 9.966 * d;
    stone(k, x, -29, 0, 2.607, 41, 7.88, LEAD, 0, 'blocks');
    k.add(cyl(1.852, 2.219, 18.029, 6, true), SLATE, { p: [x, 4.193, 0], tex: ['ashlar'] });
    k.add(cone(2.213, 7.322, 6), SHINGLE, { p: [x, 16.782, 0] });
    if (simple) {
      for (let j = -3; j <= 3; j++) stone(k, j * 2.821, 5.212, d * 3.869, 1.247, 5.542, 0.181, j === d ? LIGHT : INK);
      continue;
    }
    for (const y of [8.667, 13.21]) k.add(cyl(2.263, 2.131, 0.443, 6), ASH, { p: [x, y, 0] });
    needle(k, x, 18.833, 0, 0.386, 3.716, BRASS);
    for (let j = -3; j <= 3; j++) {
      const u = j * 2.821;
      stone(k, u, 5.211, d * 3.837, 1.653, 5.607, 0.173, INK);
      stone(k, u, 5.13, d * 3.968, 0.128, 5.612, 0.151, ASH);
      for (const t of BOTH)
        if ((j + t + d + 5) % 3 === 0) stone(k, u + 0.33 * t, 5.033, d * 3.945, 0.332, 5.42, 0.073, LIGHT);
      stone(k, u + 1.424, 4.826, d * 4.12, 0.301, 10.46, 0.789, SLATE);
    }
    arch(k, 0, -15.276, d * 3.77, 8.716, 3.912, 0.792, ASH, 0.806, 7);
    needle(k, d * 5.127, 12.442, d * 2.297, 0.676, 5.338, SLATE);
  }
  return k;
}

export function city(s, R) {
  let street = 0;
  const { w } = s;
  // Lower than the banks attached to playable terraces. A separate
  // seed keeps the towers fixed across both detail levels.
  const wisps = [],
    roll = rng(9107);
  function cloud(x, z, span) {
    for (let j = 0; j < (w.rich ? 2 : 1); j++) {
      const r = span * (j ? 0.913 : 1.32);
      wisps.push([
        [x + roll(-4, 4), roll(-25.3, -22) + j * 4.776, z + roll(-4, 4), r],
        [roll(), roll(0.417, 0.584), roll(-0.21, 0.21), j ? 0.757 : 1.15],
      ]);
    }
  }
  function peak(x, y, z, a, scale) {
    cloud(x, z, 32);
    s.repeat('Praetorian spires', steeple, place(x, y, z, a, scale), {
      cast: false,
      mat: s.piers,
      cut: 0.35,
      detail: 1.317,
      middleModel: () => steeple(1),
      far: () => steeple(2),
    });
  }
  const row = (x, z, a, count, h, scale) => {
    const at = t => [x + cos(a) * t * scale, h, z - sin(a) * t * scale];
    for (let i = 0; i <= count; i++) {
      const t = (i - count / 2) * 24;
      if (i < count) {
        const pose = place(...at(t + 12), a, scale);
        s.repeat('Old aqueduct', aqueduct, pose, {
          mat: s.piers,
          cast: false,
          cut: 0.321,
          far: () => aqueduct(true),
          detail: 0.86,
        });
        if (i === (street === 2 ? 1 : 1 + (street % 3)))
          s.repeat('Civic halls', guildhall, pose, {
            cast: false,
            mat: s.piers,
            cut: 0.348,
            far: () => guildhall(true),
            detail: 1.288,
          });
      }
      const [u, , v] = at(t);
      if (i === 0 || i === count || R() < 0.38) peak(u, h - 4, v, a, scale * R(0.61, 1.27));
      else cloud(u, v, 26);
    }
    street++;
  };
  for (const side of BOTH) {
    for (const z of [-177, -67, 39, 158]) row(side * R(147, 164), z, (PI * side) / 2, 4, R(-14, 1), R(0.77, 1.1));
    for (const d of BOTH) row(side * 71, d * R(228, 242), 0, 5, R(-9, 2), R(0.85, 1.2));
    for (const z of [-121, -45, 37, 122, 185]) peak(R(106, 136) * side, R(-18, -5), z, R(PI), R(0.57, 1.312));
  }
  const bank = cloudBanks(w.pal, w.time, w.rich, wisps);
  bank.name = 'Mist under the aqueducts';
  w.g.add(bank);
}
