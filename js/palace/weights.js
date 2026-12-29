// These fittings sit in the local coordinates of the existing scales.
// The spindle stays fixed. A pan, its three chains and the rings they hang
// from move together as a plumb line, independent of the tilt of the beam.
import { TAU, cyl, tor, sph } from '../gfx.js';
import { Kit, place } from '../props.js';
import { BOTH, BRASS, SLATE, GOLD, ASH, LEAD, PALE, stone, rod, rib, lancet } from './stone.js';

const { PI, atan2, sin, cos } = Math;

function suspension(pan) {
  const k = new Kit();
  const count = 17;
  const angle = -atan2(1.11, 3.088);
  for (let i = 0; i < count; i++) {
    const f = (i + 0.5) / count;
    k.add(tor(0.069, 0.018, 8), i % 4 ? SLATE : BRASS, {
      p: [0, 0.132 + f * 3.088, 1.11 * (1 - f)],
      r: [angle, i % 2 ? PI / 2 : 0, 0],
      s: [1, 1.738, 1],
    });
  }
  k.add(tor(0.082, 0.022, 10), GOLD, { p: [0, 0.181, 1.113] });
  k.add(cyl(0.069, 0.095, 0.157, 9), BRASS, { p: [0, 0.097, 1.092] });
  for (let j = 0; j < 3; j++) pan.put(k, place(0, 0, 0, (TAU * j) / 3));

  for (const [r, y, t, col] of [
    [1.079, 0.038, 0.021, LEAD],
    [0.859, -0.13, 0.019, GOLD],
    [0.73, -0.173, 0.026, BRASS],
  ]) {
    pan.add(tor(r, t, 18), col, { p: [0, y, 0], r: [PI / 2, 0, 0] });
  }
  // Join the eighteen rim facets to the central reinforcement below.
  for (let j = 0; j < 18; j++) {
    const a = (j * TAU) / 18;
    const at = (r, y) => [r * sin(a), y, r * cos(a)];
    rod(pan, at(0.271, -0.254), at(0.83, -0.157), 0.021, BRASS, 0.036, 4);
    rod(pan, at(0.825, -0.155), at(1.107, 0.062), 0.036, BRASS, 0.021, 4);
    pan.add(sph(0.03, 6), GOLD, { p: at(0.944, -0.06) });
  }
  pan.add(tor(0.249, 0.023, 14), BRASS, { p: [0, -0.255, 0], r: [PI / 2, 0, 0] });
  pan.add(cyl(0.143, 0.164, 0.124, 10), SLATE, { p: [0, 3.11, 0] });
  pan.add(tor(0.122, 0.03, 12), GOLD, { p: [0, 3.166, 0] });
}

export function fittings(base, beam, pan) {
  suspension(pan);
  for (const [y, r, h, col] of [
    [0.414, 0.623, 0.112, ASH],
    [0.622, 0.35, 0.117, GOLD],
    [1.668, 0.286, 0.101, BRASS],
    [2.177, 0.247, 0.019, GOLD],
    [5.189, 0.278, 0.201, LEAD],
    [5.298, 0.302, 0.054, BRASS],
  ]) {
    base.add(cyl(r, r * 1.06, h, 12), col, { p: [0, y, 0] });
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    rod(base, [0.357 * sin(a), 0.461, 0.357 * cos(a)], [0.19 * sin(a), 5.63, 0.19 * cos(a)], 0.038, BRASS, 0.019);
    lancet(base, 0.342 * sin(a), 0.484, 0.342 * cos(a), 0.057, 0.397, i % 3 ? BRASS : PALE);
  }
  for (const d of BOTH) {
    // A scalloped brace rises into the original diagonal strut.
    rib(
      beam,
      [
        [0.32 * d, 0.356, 0.294],
        [0.645 * d, 0.211, 0.294],
        [1.179 * d, 0.203, 0.294],
        [1.552 * d, 0.068, 0.294],
        [1.871 * d, 0.182, 0.294],
        [2.331 * d, 0.081, 0.294],
      ],
      0.028,
      BRASS
    );
    rod(beam, [0.248 * d, -0.098, 0.326], [2.971 * d, -0.098, 0.326], 0.046, LEAD, 0.031);
    for (let i = 1; i < 8; i++) {
      const x = (0.302 + 0.346 * i) * d;
      beam.add(sph(0.031, 6), GOLD, { p: [x, 0.003, 0.383] });
      if (i % 3 === 1) stone(beam, x, 0, 0.235, 0.087, 0.197, 0.316, BRASS);
    }
    beam.add(tor(0.133, 0.024, 12), ASH, { p: [3.13 * d, 0, 0.366] });
    rod(beam, [3.13 * d, 0, 0.14], [3.13 * d, 0, 0.436], 0.072, BRASS);
    beam.add(sph(0.098, 9), GOLD, { p: [3.13 * d, 0, 0.422] });
  }
  beam.add(tor(0.23, 0.037, 16), LEAD, { p: [0, 0, 0.513] });
  beam.add(tor(0.137, 0.024, 12), BRASS, { p: [0, 0, 0.603] });
  beam.add(sph(0.079, 9), SLATE, { p: [0, 0, 0.607] });
}
