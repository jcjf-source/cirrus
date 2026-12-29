// The Juror's chair is the only soft seat on the marble dais. The two
// faces share a sun and look past opposite shoulders of the absent judge.
import { cyl, sph, tor } from '../gfx.js';
import { Kit, place, sheet } from '../props.js';
import { BOTH, LEAD, INK, BRASS, GOLD, WOOD, stone, bevel, needle, rod, rib, lancet, arch, foil } from './stone.js';
import { mask } from './mask.js';

const { PI, sin, cos, sqrt, abs } = Math;
const damask = [0x660f24, 0xb92438];

// A rounded seat back with a pulled centre and diagonal seams. Both
// the piping and the brass studs follow the actual padded surface.
function cushion(k) {
  const crown = t => 3.375 + 0.983 * cos((t * PI) / 2) * (1 - 0.15 * abs(sin((t * PI) / 2)));
  function face(t, v, lift = 0) {
    const q = sin((t * PI) / 2),
      u = 1 - q * q;
    const x = 0.979 * q,
      y = 1.274 + (crown(t) - 1.274) * v;
    const pad = sqrt(u) * sin(PI * v) ** 0.33 * (0.184 - 0.021 * cos((y + x) * 8) * cos((y - x) * 8));
    return [x, y, -0.399 + pad + lift];
  }
  k.add(
    sheet(32, 42, (u, v) => face(2 * u - 1, v)),
    damask,
    { tex: ['worn'] }
  );
  const inset = Array.from({ length: 33 }, (_, i) => i / 16 - 1);
  rib(
    k,
    inset.map(t => face(t, 1, 0.026)),
    0.057,
    BRASS
  );
  for (const d of BOTH) {
    rod(k, face(d, 0, 0.016), face(d, 1, 0.016), 0.044, BRASS);
    for (let i = 0; i < 10; i++) k.add(sph(0.028, 7), GOLD, { p: face(d * 0.773, 0.124 + i * 0.089, 0.02) });
  }
  for (const [w, z, c] of [
    [1.051, -0.474, GOLD],
    [1.173, -0.582, BRASS],
  ]) {
    const up = 0.966 + 0.825 * (w - 0.954);
    arch(k, 0, 3.375, z, w, up, 0.047, c, 0.09, 14);
  }
  const at = (t, v) => [0.981 * sin((t * PI) / 2), crown(t) + 0.048, -0.763 + 0.372 * v];
  k.add(
    sheet(32, 1, (u, v) => at(1 - 2 * u, v)),
    WOOD,
    { tex: ['plank'] }
  );
  k.add(
    sheet(32, 1, (u, v) => [0.98 * sin((0.5 - u) * PI), 3.371 + v * (crown(2 * u - 1) - 3.327), -0.763]),
    WOOD,
    { tex: ['plank'] }
  );
  bevel(k, 0, 1.012, 0.141, 2.307, 0.322, 1.717, 0.206, damask, 0.096);
  k.add(
    sheet(24, 16, (u, v) => {
      const x = 2 * u - 1,
        z = 1 - 2 * v;
      return [x * 1.081, 1.319 + 0.111 * (1 - x ** 4) * (1 - z ** 4), 0.159 + 0.778 * z];
    }),
    [0x840e26, 0xab1e36],
    { tex: ['worn'] }
  );
  rib(
    k,
    [
      [-1.133, 1.182, 0.736],
      [-0.934, 1.182, 1.011],
      [0.934, 1.182, 1.011],
      [1.133, 1.182, 0.736],
    ],
    0.021,
    GOLD,
    0.027
  );
}

export function crimsonChair() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 2.789, 0.236, 2.094, 0.223, BRASS);
  stone(k, 0, 0.622, -0.068, 2.46, 0.942, 1.742, WOOD, 0, 'plank');
  bevel(k, 0, 0.949, 0, 2.527, 0.112, 1.935, 0.169, BRASS);
  stone(k, 0, 2.151, -0.634, 2.531, 2.483, 0.412, WOOD, 0, 'plank');
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.398;
    stone(k, x, 0.549, 0.81, 0.327, 0.482, 0.065, INK);
    arch(k, x, 0.61, 0.859, 0.157, 0.209, 0.028, BRASS, 0.04, 5);
    for (const d of BOTH) rod(k, [x + d * 0.157, 0.24, 0.856], [x + d * 0.157, 0.611, 0.856], 0.026, BRASS);
    lancet(k, x, 0.312, 0.858, 0.076, 0.357, GOLD);
  }
  cushion(k);
  for (const d of BOTH) {
    for (const t of BOTH) {
      const y = t > 0 ? 1.84 : 4.603;
      const u = d * 1.147;
      k.add(cyl(0.131, 0.164, y, 8), BRASS, { p: [u, y * 0.5, t * 0.745] });
      for (const h of [0.249, 0.343, y - 0.35, y - 0.237])
        k.add(cyl(0.182, 0.194, 0.079, 8), GOLD, { p: [u, h, t * 0.745] });
      k.add(sph(0.194, 10), GOLD, { p: [u, y, t * 0.745] });
      if (t < 0) {
        needle(k, u, y, -0.745, 0.216, 0.904, BRASS);
        bevel(k, u, 4.098, -0.713, 0.409, 0.532, 0.48, 0.052, WOOD);
        foil(k, u, 4.361, -0.437, 0.159, GOLD, 4, 0.024);
      } else k.add(tor(0.138, 0.035, 14), BRASS, { p: [u, y - 0.098, 0.947] });
    }
    bevel(k, d * 1.169, 1.761, 0, 0.373, 0.277, 1.772, 0.089, BRASS);
    bevel(k, d * 1.169, 1.992, -0.028, 0.354, 0.098, 1.395, 0.076, WOOD);
    const path = [
      [1.28, 3.39],
      [1.194, 3.699],
      [1.002, 4.032],
      [0.855, 4.317],
      [0.855, 4.572],
      [0.968, 4.643],
      [1.048, 4.58],
      [0.99, 4.464],
    ];
    rib(
      k,
      path.map(([x, y]) => [x * d, y, -0.431]),
      0.05,
      GOLD
    );
    for (const x of [0.511, 0.935]) {
      k.add(tor(0.172, 0.043, 12), BRASS, { p: [x * d, 4.603, -0.771] });
      rod(k, [x * d, 4.572, -0.779], [d * 0.147, 5.335, -0.942], 0.077, BRASS);
    }
    k.put(mask(), place(d * 0.414, 4.945, -0.507, d * 0.708, 1.156));
  }
  // Cast the two crowns into one fork at the apex of the chair back.
  // The inset cabochon caps the mitre where the two arch moulds meet.
  for (const d of BOTH) {
    rod(k, [d * 0.76, 4.092, -0.576], [d * 0.416, 4.912, -0.635], 0.115, BRASS, 0.164, 8);
    rod(k, [0, 4.293, -0.587], [d * 0.339, 4.791, -0.694], 0.149, WOOD, 0.211, 8);
  }
  k.add(sph(0.119, 14), GOLD, { p: [0, 4.371, -0.397], s: [1, 1.351, 0.818] });
  k.add(sph(0.088, 12), LEAD, { p: [0, 4.368, -0.364], s: [1, 1.399, 0.98] });
  lancet(k, 0, 4.081, -0.299, 0.034, 0.284, GOLD, 0.179);
  k.add(tor(0.623, 0.046, 28), BRASS, { p: [0, 4.99, -0.919] });
  k.add(tor(0.529, 0.029, 24), GOLD, { p: [0, 4.99, -0.959] });
  for (let i = -6; i <= 6; i++) {
    const a = (PI * i) / 12;
    const at = r => [r * sin(a), 4.99 + r * cos(a), -0.938];
    rod(k, at(0.49), at(i % 2 ? 0.817 : 0.73), 0.039, GOLD, 0.006);
    k.add(sph(0.045, 7), LEAD, { p: at(0.625) });
  }
  lancet(k, 0, 5.536, -0.927, 0.083, 0.335, GOLD);
  return k;
}
