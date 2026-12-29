// 04 · The standards break ranks to flank the roundel.
import { cyl, tor, sph } from '../gfx.js';
import { Kit, place } from '../props.js';
import {
  BOTH,
  ASH,
  PALE,
  LEAD,
  SLATE,
  WOOD,
  BRASS,
  GOLD,
  stone,
  rod,
  bevel,
  arch,
  rib,
  lancet,
  needle,
  foil,
} from './stone.js';
import { RAD } from './route.js';
import { pair } from './guard.js';
import { arcade } from './bays.js';
import { light, banner } from './heraldry.js';
import { pennon } from './pennon.js';
const { PI, atan2, sin, cos } = Math;
const length = 12.869,
  lean = atan2(6.11, 11.719);

// The heel is a sliding cassette. Rails run out of the front of the
// plinth. Two pawls and one ring pin hold each foot against the rear stop.
function shoe(k, x, z, d) {
  bevel(k, x, 1.278, z, 1.466, 0.163, 2.298, 0.112, LEAD);
  stone(k, x, 1.456, z - 0.052, 1.034, 0.111, 1.897, WOOD, 0, 'plank');
  stone(k, x, 1.547, z - 0.921, 1.26, 0.244, 0.123, BRASS);
  for (const q of BOTH) {
    const u = x + 0.553 * q;
    stone(k, u, 1.477, z + 0.526, 0.108, 0.124, 2.932, BRASS);
    stone(k, u, 1.519, z + 0.526, 0.173, 0.048, 2.922, ASH);
    for (const h of [-0.714, 0.807, 1.764]) k.add(cyl(0.05, 0.056, 0.057, 6), GOLD, { p: [u, 1.562, z + h] });
    const v = z + q * 0.374;
    stone(k, x, 1.717, v, 0.725, 0.405, 0.107, LEAD);
    rod(k, [x + 0.402 * d, 1.49, v], [x - 0.097 * d, 1.854, v], 0.102, BRASS, 0.072);
    k.add(cyl(0.092, 0.119, 0.136, 7), GOLD, { p: [x, 1.775, v + q * 0.078], r: [PI / 2, 0, 0] });
  }
  rod(k, [x - 0.266, 1.527, z + 0.935], [x + 0.266, 1.527, z + 0.935], 0.077, BRASS);
  k.add(tor(0.147, 0.036, 14), GOLD, { p: [x, 1.42, z + 1.118], r: [-0.592, 0, 0] });
}

function sun(k, d, z, far) {
  const x = d * (1.952 - 12.631 * sin(lean)),
    y = 1.426 + 12.631 * cos(lean);
  k.add(tor(0.531, 0.061, 18), GOLD, { p: [x, y, z] });
  if (!far) {
    k.add(tor(0.447, 0.029, 18), BRASS, { p: [x, y, z] });
    k.add(sph(0.218, 9), BRASS, { p: [x, y, z] });
    k.add(tor(0.184, 0.045, 11), GOLD, { p: [x, y, z + 0.101] });
  }
  for (let j = 0; j < 8; j++) {
    const a = (PI * j) / 4;
    const tip = j % 4 === 2 ? 1.11 : j % 2 ? 0.804 : 0.716;
    const on = r => [x + r * sin(a), y + r * cos(a), z];
    rod(k, on(0), on(0.503), 0.063, BRASS, 0.04);
    rod(k, on(0.496), on(0.649), 0.061, BRASS, 0.098);
    rod(k, on(0.633), on(tip), 0.102, GOLD, 0.009);
  }
}
function staff(k, d, far) {
  const x = 1.952 * d,
    z = d * 0.167;
  const pole = new Kit();
  pole.add(cyl(0.109, 0.172, length, 10), [0x341f1a, 0x966142], { p: [0, length / 2, 0], tex: ['plank'] });
  pole.add(cyl(0.22, 0.332, 1.193, 10), LEAD, { p: [0, 0.551, 0], tex: ['worn'] });
  lancet(pole, 0, length - 0.045, 0, 0.249, 1.344, GOLD, 0.772, 7);
  if (!far) {
    shoe(k, x, z, d);
    for (const y of [0.364, 0.917, 1.097, 1.24]) {
      const r = 0.357 - y * 0.079;
      pole.add(cyl(r, r + 0.008, 0.104, 10), y > 1 ? BRASS : ASH, { p: [0, y, 0] });
    }
    for (const y of [1.643, 1.743, 3.554, 4.783, 8.945, 9.039, 9.424, 10.974, 12.362, 12.893]) {
      const r = 0.208 - y * 0.0035;
      pole.add(cyl(r, r + 0.011, 0.088, 10), BRASS, { p: [0, y, 0] });
    }
    for (const h of [1.192, 3.643]) {
      rod(pole, [-0.249, h, 0.283], [0.249, h, 0.283], 0.054, BRASS);
      rod(pole, [0, h, 0.078], [0, h, 0.323], 0.079, LEAD);
      pole.add(tor(0.121, 0.032, 10), GOLD, { p: [0, h - 0.104, 0.294] });
    }
  }
  k.put(pole, place(x, 1.426, z, 0, 1, 0, d * lean));
  sun(k, d, z, far);
  pennon(k, -d, z, far);
}
// Alternate the orientation of each link along the fall of the keeper
// chain. Its ends share the two tenons just above the shoes.
function keeper(k) {
  const count = 19;
  const on = t => [1.411 * t, 1.611 + 0.782 * t * t, 0.284 + 0.167 * t];
  for (let j = 0; j < count; j++) {
    const t = (2 * j) / (count - 1) - 1;
    const link = new Kit();
    link.add(tor(0.073, 0.023, 9), j % 2 ? BRASS : ASH, {
      r: [j % 2 ? 0 : PI / 2, 0, 0],
      s: [1.519 + 0.767 * t * t, 1, 1],
    });
    k.put(link, place(...on(t), 0, 1, 0, atan2(1.564 * t, 1.411)));
  }
  for (let j = -3; j <= 3; j++) {
    k.add(tor(0.374, 0.073, 14), j % 3 ? WOOD : BRASS, {
      p: [0, 5.167 + j * 0.114, 0],
      r: [PI * 0.5, 0, 0.124],
      s: [0.947, 1.246, 1],
    });
  }
  for (const d of BOTH) {
    rib(
      k,
      [
        [d * 0.297, 5.513, 0.266],
        [-d * 0.303, 4.929, 0.286],
        [-d * 0.32, 4.791, 0],
        [d * 0.325, 5.51, -0.291],
      ],
      0.049,
      BRASS
    );
    for (let j = 0; j < 4 + (d > 0 ? 2 : 0); j++)
      k.add(tor(0.072, 0.022, 9), j % 2 ? BRASS : GOLD, {
        p: [d * (0.263 + 0.02 * j), 4.932 - 0.164 * j, 0.21],
        r: [0, j % 2 ? PI / 2 : 0, 0],
        s: [1, 1.479, 1],
      });
  }
  k.add(tor(0.182, 0.049, 14), GOLD, { p: [0, 5.121, 0.532] });
  lancet(k, 0, 4.346, 0.532, 0.101, 0.631, BRASS, 0.29);
}

export function standardFan(far = false) {
  const k = new Kit();
  bevel(k, 0, 0, 0, 5.739, 0.332, 4.996, 0.481, SLATE);
  bevel(k, 0, 0.33, 0, 5.416, 0.834, 4.196, 0.282, ASH);
  bevel(k, 0, 1.131, 0, 5.541, 0.193, 4.496, 0.389, PALE);
  for (const d of BOTH) staff(k, d, far);
  if (far) return k;
  for (const f of BOTH) {
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.526;
      stone(k, x, 0.702, f * 2.075, 0.356, 0.622, 0.068, LEAD);
      arch(k, x, 0.782, f * 2.126, 0.194, 0.284, 0.042, BRASS, 0.039, 6);
      for (const d of BOTH) rod(k, [x + d * 0.187, 0.415, f * 2.126], [x + d * 0.19, 0.786, f * 2.126], 0.039, PALE);
      lancet(k, x, 0.439, f * 2.131, 0.066, 0.417, i % 3 ? BRASS : PALE);
    }
    stone(k, 0, 0.385, f * 2.104, 4.971, 0.091, 0.142, BRASS);
    stone(k, 0, 1.147, f * 2.208, 4.839, 0.064, 0.139, BRASS);
  }
  keeper(k);
  return k;
}

// The drum is open to weather on all eight sides. Each long span springs
// from the same nine metre cornice as the short bays. Its two cusps echo
// the swallowtails below, leaving a clear field behind the crossed poles.
function longBow(far = false) {
  const k = new Kit();
  arch(k, 0, 9, 0, 7.642, 10.137, 0.579, SLATE, 0.827, far ? 7 : 18);
  arch(k, 0, 9, 0, 7.021, 9.578, 0.182, PALE, 0.542, far ? 6 : 16);
  for (const d of BOTH) {
    bevel(k, 7.549 * d, 8.848, 0, 2.116, 0.211, 1.917, 0.214, PALE);
    rod(k, [7.942 * d, 8.113, 0], [6.806 * d, 8.901, 0], 0.322, SLATE, 0.217);
    const cusp = [
      [6.842, 10.084],
      [6.41, 11.232],
      [5.821, 12.296],
      [4.846, 13.337],
      [4.185, 13.615],
      [3.663, 13.573],
      [3.184, 13.234],
      [3.271, 14.26],
      [3.124, 15.375],
      [2.638, 16.426],
      [1.678, 17.446],
      [0, 18.537],
    ];
    rib(
      k,
      cusp.map(([x, y]) => [x * d, y, 0]),
      0.136,
      LEAD,
      0.382
    );
    if (far) continue;
    bevel(k, 7.599 * d, 8.794, 0, 1.858, 0.076, 1.748, 0.171, BRASS);
    lancet(k, d * 3.182, 12.773, 0, 0.186, 0.883, GOLD, 0.28);
    for (const f of BOTH) {
      rib(
        k,
        cusp.map(([x, y]) => [x * d, y, 0.354 * f]),
        0.069,
        BRASS
      );
      rod(k, [4.212 * d, 13.69, 0.191 * f], [5.468 * d, 15.466, 0.191 * f], 0.146, SLATE);
      rod(k, [3.205 * d, 14.131, 0.116 * f], [4.175 * d, 16.511, 0.116 * f], 0.136, SLATE);
      k.add(tor(0.617, 0.085, 17), ASH, { p: [4.114 * d, 14.896, 0.251 * f] });
    }
    arch(k, 0, 9, d * 0.683, 7.516, 10.041, 0.161, ASH, 0.216, 17);
    arch(k, 0, 9, d * 0.554, 7.139, 9.662, 0.092, GOLD, 0.132, 16);
    arch(k, 0, 9, d * 0.54, 8.002, 10.533, 0.147, LEAD, 0.115, 15);
    arch(k, 0, 9, d * 0.294, 8.091, 10.683, 0.077, GOLD, 0.169, 15);
    for (const t of BOTH) {
      const u = d * 3.993,
        v = t * 0.657;
      foil(k, u, 15.445, v * 0.517, 0.782, PALE, 3, 0.077);
      rod(k, [d * 6.961, 12.44, v], [d * 7.646, 15.837, v], 0.172, SLATE);
    }
    lancet(k, 0, 18.062, 0.773 * d, 0.257, 1.449, BRASS, 0.26);
  }
  bevel(k, 0, 18.629, 0, 0.841, 1.167, 1.548, 0.164, SLATE);
  needle(k, 0, 19.782, 0, 0.563, 3.131, LEAD);
  return k;
}

function ambulatory(s, p) {
  const edge = 24.524,
    back = 24.608;
  const span = (a, b, c, d) => {
    const dx = c - a,
      dz = d - b;
    const m = place(p.x + (a + c) / 2, p.y, p.z + (b + d) / 2, atan2(-dz, dx), [Math.hypot(dx, dz) / 16, 1, 1]);
    s.repeat('04 · cusped arch', longBow, m, { far: () => longBow(true), detail: 0.683, cut: 0.194 });
  };
  const rear = 0.784;
  arcade(s, p, 0, back, PI, 3, { scale: rear, chains: 2 });
  span(-7.467, -back, 7.467, -back);
  for (const d of BOTH) {
    // The north-east bridge joins the chapel off-axis. Only the air above it is spanned.
    arcade(s, p, d * 7.467, -back, 0, 0);
    for (const f of BOTH) arcade(s, p, d * edge, f * 12.236, (-d * PI) / 2, 1, { chains: 1 });
    span(d * edge, 8.236, d * edge, -8.236);
    span(d * 12 * rear, back, d * edge, 16.236);
    span(d * 7.467, -back, d * edge, -16.236);
    banner(s, p, d * 4 * rear, 8.086 * rear, back - 1.483 * rear, PI, 0.771 * rear, true);
    banner(s, p, d * (edge - 1.49), 8.086, -8.236, (-d * PI) / 2, 0.754, true);
  }
}

export function standards(s, p) {
  ambulatory(s, p);
  for (const d of BOTH) {
    const a = PI + d * 38 * RAD,
      x = d * 14,
      z = 18;
    s.repeat('04 · standard fan', standardFan, place(p.x + x, p.y, p.z + z, a), {
      cut: 0.122,
      far: () => standardFan(true),
      detail: 0.913,
    });
    s.block(p, x, z, 5.739, 4.996, a, 13.987);
    light(s, p, d * 18.957, 0, 7.836, 1.093);
    light(s, p, d * 18.957, 0, -7.836, 0.967);
    pair(s, p, d * 20.445, -13.324, (-d * PI) / 2, { fine: false });
    // The guard plinth backs onto the two piers of the north bay.
    // Its 48 cm joints should not admit someone sliding along a pier.
    s.join(p, d * 26, -12.236, 6.92, 8);
  }
}
