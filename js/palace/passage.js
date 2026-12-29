// The two guardians at the bend borrow the silhouettes of chess pieces.
// Both stand on the blind side of a parapet so neither bridge is narrowed.
import { cyl, sph, tor, TAU } from '../gfx.js';
import { Kit, place, lathe, sheet } from '../props.js';
import { BOTH, SLATE, ASH, PALE, INK, BRASS, GOLD, LEAD, WOOD, bevel, rod, lancet, line, lozenge } from './stone.js';
import { mask } from './mask.js';

const { PI, sin, cos, atan2 } = Math;

function pedestal(dark = false) {
  const k = new Kit();
  const body = dark ? LEAD : PALE,
    trim = dark ? BRASS : ASH;
  bevel(k, 0, 0, 0, 3.197, 0.263, 3.197, 0.469, SLATE);
  bevel(k, 0, 0.247, 0, 2.954, 0.18, 2.954, 0.421, BRASS);
  k.add(
    lathe(
      [
        [1.358, 0.411],
        [1.368, 0.538],
        [1.236, 0.644],
        [1.176, 0.649],
        [1.203, 0.812],
        [1.013, 0.966],
        [0.906, 1.184],
        [0.727, 1.821],
        [0.602, 2.337],
        [0.614, 2.456],
        [0.784, 2.634],
        [0.957, 2.703],
        [1.027, 2.893],
        [0.974, 3.03],
        [0.647, 3.226],
        [0.567, 3.479],
      ],
      20
    ),
    body,
    { tex: ['vein', 2] }
  );
  for (const [h, r, w] of [
    [0.521, 1.354, 0.052],
    [0.711, 1.217, 0.066],
    [0.918, 1.088, 0.041],
    [1.148, 0.94, 0.057],
    [2.339, 0.616, 0.054],
    [2.744, 0.996, 0.09],
    [2.903, 1.033, 0.033],
    [3.011, 1.007, 0.042],
  ]) {
    k.add(tor(r, w, 24), h < 1 ? trim : BRASS, { p: [0, h, 0], r: [PI / 2, 0, 0] });
  }
  for (let i = 0; i < 20; i++) {
    const a = (i * TAU) / 20;
    const ring = (r, h) => [sin(a) * r, h, cos(a) * r];
    rod(k, ring(0.925, 1.156), ring(0.719, 1.89), 0.043, trim, 0.029);
    rod(k, ring(0.719, 1.89), ring(0.603, 2.331), 0.029, trim, 0.016);
    k.add(sph(0.059, 7), i % 2 ? GOLD : body, { p: ring(1.033, 2.918) });
  }
  return k;
}
function effigy(dark) {
  const k = new Kit(),
    mantle = dark ? INK : ASH,
    col = dark ? PALE : LEAD;
  const r = 1.999;
  k.add(cyl(0.532, 0.649, 0.911, 14), mantle, { p: [0, 3.559, -0.115], tex: ['worn'] });
  k.put(mask(dark), place(0, 4.191, 0.021, 0, r, 0.047));
  // The coronets have different silhouettes even against the bright sky.
  k.add(
    lathe(
      [
        [0.679, 4.763],
        [0.746, 4.812],
        [0.732, 4.89],
        [0.697, 5.047],
        [0.736, 5.122],
        [0.738, 5.183],
        [0.56, 5.166],
        [0.542, 4.949],
      ],
      32
    ),
    mantle,
    { p: [0, 0, -0.071], tex: ['vein'] }
  );
  for (const [y, r, w] of [
    [4.819, 0.746, 0.031],
    [4.894, 0.729, 0.018],
    [5.081, 0.725, 0.017],
    [5.151, 0.74, 0.035],
  ]) {
    k.add(tor(r, w, 32), GOLD, { p: [0, y, -0.071], r: [PI / 2, 0, 0] });
  }
  const pt = (a, r, y) => [r * sin(a), y, -0.071 + r * cos(a)];
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4,
      at = (r, h) => pt(a, r, h);
    const crest = (u, v, dr = 0) => {
      const q = 2 * u - 1;
      const t = dark ? Math.min(0.75, (1 - Math.abs(q)) * 2.817) : 0.812 * (1 - Math.abs(q)) ** 1.664;
      const h = (t + 0.019) * v;
      return pt(a + (q * PI) / 8, 0.706 + dr + 0.084 * h + 0.109 * h * h, 5.155 + h);
    };
    // Hollow battlements for onyx. The pale crown has eight chased
    // ogees, each finished with a separate gold point.
    for (const f of BOTH)
      k.add(
        sheet(16, 4, (u, v) => crest(u, v, f * 0.042)),
        mantle,
        { two: true, tex: ['worn'] }
      );
    k.add(
      sheet(16, 1, (u, v) => crest(u, 1, 0.084 * (v - 0.5))),
      BRASS,
      { two: true }
    );
    for (let i = 0; i < 8; i++) {
      const p = t => crest(t / 8, 1, 0.037);
      rod(k, p(i), p(i + 1), dark ? 0.034 : 0.022, GOLD);
    }
    k.add(sph(0.071, 10), col, { p: at(0.727, 4.981) });
    k.add(tor(0.091, 0.017, 12), BRASS, { p: at(0.713, 4.983), r: [0, a, 0] });
    if (!dark) {
      const q = crest(0.5, 1);
      k.add(sph(0.079, 10), GOLD, { p: q });
      lancet(k, q[0], q[1], q[2], 0.061, 0.193, GOLD);
      rod(k, at(0.736, 5.183), q, 0.031, BRASS, 0.018);
      k.add(sph(0.048, 8), col, { p: at(0.809, 5.409) });
    } else {
      for (const d of BOTH)
        rod(k, crest(0.5 + 0.155 * d, 0, 0.046), crest(0.5 + 0.155 * d, 0.842, 0.046), 0.016, BRASS);
    }
  }
  k.add(tor(0.809, 0.03, 24), GOLD, { p: [0, 3.129, 0], r: [PI / 2, 0, 0] });
  for (const d of BOTH) {
    for (let j = 0; j < 4; j++) {
      const x = d * (0.378 + 0.142 * j);
      rod(k, [x, 4.821, -0.491], [x * 0.961, 2.916, -0.519 + 0.116 * j], 0.113, mantle, 0.167);
      lancet(k, x, 3.06, -0.284 + 0.088 * j, 0.116, 1.279, BRASS);
    }
    for (let j = 0; j < 12; j++) {
      const collar = t => [
        d * 0.987 * sin((PI * t) / 24),
        3.179 + 0.187 * sin((PI * t) / 24) ** 2,
        0.919 * cos((PI * t) / 24),
      ];
      rod(k, collar(j), collar(j + 1), 0.021, BRASS);
      if (j % 2) k.add(sph(0.053, 7), GOLD, { p: collar(j) });
    }
    rod(k, [0.987 * d, 3.366, 0], [0.643 * d, 3.699, -0.2], 0.066, mantle);
  }
  lancet(k, 0, 3.074, 0.93, 0.097, 0.297, GOLD);
  return k;
}
export function passage(s, p) {
  for (const d of BOTH) {
    const x = 4.572 * d,
      z = -d * 4.503;
    const angle = atan2(-x, -z);
    const black = d < 0;
    s.model(p, black ? 'Black marble' : 'White marble', pedestal(black), x, 0, z, angle);
    s.model(p, black ? 'Judge in onyx' : 'Judge in ivory', effigy(black), x, 0, z, angle, true, s.sheen);
    s.block(p, x, z, 3.214, 3.214, angle, 5.893);
  }
  const k = new Kit();
  for (const d of BOTH) {
    const z = 2.38 * d;
    for (let i = 0; i < 2; i++) {
      const b = z + i * 0.16 * d;
      line(k, -6.916, -2.517 + b, 6.916, 2.98 + b, 0.021, i ? 0.14 : 0.054, i ? WOOD : BRASS);
    }
    for (let i = 0; i < 11; i++) {
      const x = (i - 5) * 1.28;
      lozenge(k, x, z + 0.243 + 0.397 * x, 0.029, 0.359, 0.558, -0.381, i % 2 ? PALE : LEAD);
    }
  }
  s.model(p, 'Line of play', k, 0, 0, 0, 0, false);
}
