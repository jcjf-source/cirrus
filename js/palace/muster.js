// 02 · The inspection stands run tangent to the edge of the square.
// The two stair flights are returns of the checker sill. End panels
// meet on the outside, leaving room between the two spear lockers.
import { Kit, place, sheet } from '../props.js';
import { cyl, tor, sph, cone } from '../gfx.js';
import {
  BOTH,
  LEAD,
  SLATE,
  ASH,
  BONE,
  PALE,
  BRASS,
  GOLD,
  INK,
  BLOOD,
  WOOD,
  bevel,
  stone,
  arch,
  frame,
  needle,
  rod,
  lancet,
} from './stone.js';
import { pair } from './guard.js';
import { arcade, tracery } from './bays.js';
import { light, buckler } from './heraldry.js';
const { PI, sin, cos, abs } = Math;

function locker() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 1.933, 0.124, 1.986, 0.148, SLATE);
  bevel(k, 0, 0.099, 0, 1.816, 0.139, 1.774, 0.158, PALE);
  stone(k, 0, 1.513, -0.179, 1.732, 2.586, 1.438, SLATE, 0, 'blocks');
  stone(k, 0, 1.749, 0.505, 1.427, 2.948, 0.147, INK, 0, 'plank');
  stone(k, 0, 2.725, -0.142, 1.819, 0.205, 1.361, WOOD, 0, 'plank');
  for (const d of BOTH) {
    stone(k, d * 0.749, 1.431, 0.702, 0.169, 2.659, 0.401, ASH, 0, 'ashlar');
    k.add(cyl(0.042, 0.087, 2.449, 7), BRASS, { p: [d * 0.764, 1.418, 0.913] });
    for (const t of BOTH) {
      const x = d * 0.758,
        z = t * 0.719;
      for (const h of [0.306, 2.382]) bevel(k, x, h, z, 0.366, 0.145, 0.421, 0.048, BRASS);
      needle(k, x, 2.753, z, 0.126, 0.834, BRASS);
    }
  }
  // Each pike head stops short of the tracery. The rack catches the
  // shafts at two heights, and their lower tips sit inside brass ferrules.
  for (let j = -2; j <= 2; j++) {
    const x = 0.253 * j,
      h = 2.502 - 0.123 * abs(j);
    k.add(cyl(0.031, 0.045, h - 0.247, 9), [0x563531, 0xc89665], { p: [x, (h + 0.247) * 0.5, 0.726], tex: ['plank'] });
    k.add(cyl(0.064, 0.092, 0.368, 7), BRASS, { p: [x, 0.389, 0.726] });
    lancet(k, x, h - 0.129, 0.726, 0.093, 0.562, BONE, 0.711, 6);
    rod(k, [x, h - 0.081, 0.784], [x, h + 0.276, 0.759], 0.011, BRASS, 0.006, 4);
    k.add(cyl(0.052, 0.067, 0.081, 8), GOLD, { p: [x, h - 0.126, 0.726] });
    for (const y of [1.482, 1.53]) k.add(cyl(0.047, 0.05, 0.031, 7), BRASS, { p: [x, y, 0.726] });
  }
  for (const y of [0.516, 1.943]) {
    stone(k, 0, y, 0.827, 1.473, 0.076, 0.131, BRASS);
    for (let j = -2; j <= 2; j++) k.add(sph(0.034, 8), GOLD, { p: [0.253 * j, y, 0.903] });
  }
  arch(k, 0, 2.277, 0.708, 0.746, 1.234, 0.119, ASH, 0.197, 12);
  arch(k, 0, 2.277, 0.881, 0.747, 1.252, 0.029, BRASS, 0.05);
  bevel(k, 0, 2.808, -0.169, 1.854, 0.16, 1.4, 0.097, ASH);
  k.add(cone(1.193, 1.522, 4), LEAD, { p: [0, 3.716, -0.003], r: [0, PI / 4, 0], tex: ['tile'] });
  for (const d of BOTH) for (const f of BOTH) rod(k, [d * 0.853, 2.94, f * 0.862], [0, 4.48, 0], 0.048, PALE, 0.025);
  lancet(k, 0, 4.319, 0, 0.091, 0.331, GOLD);
  stone(k, 0, 3.361, 0.756, 0.125, 0.252, 0.29, WOOD);
  k.add(tor(0.099, 0.021, 11), GOLD, { p: [0, 3.394, 0.919] });
  for (const y of [0.918, 1.782, 2.627]) stone(k, 0, y, -0.905, 1.691, 0.044, 0.051, ASH);
  return k;
}

function checkers(k, w, x, z, y, n) {
  const pitch = w / n;
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < n; i++)
      stone(
        k,
        x - w * 0.5 + pitch * (i + 0.5),
        y - 0.004,
        z + j * pitch,
        pitch - 0.002,
        0.019,
        pitch - 0.002,
        (i + j) % 2 ? LEAD : BONE,
        0,
        'vein'
      );
}
function inspectionCloth(k) {
  stone(k, 0, 1.814, -0.206, 1.739, 0.018, 4.333, BLOOD, 0, 'worn');
  stone(k, 0, 1.573, 1.966, 1.739, 0.489, 0.029, BLOOD);
  stone(k, 0, 1.371, 2.331, 1.743, 0.02, 0.773, BLOOD);
  const pt = (u, v, r = 0) => {
    const t = 1 - v,
      rag = 0.091 * cos(u * 13) + 0.064 * sin(u * 52) - 0.164 * sin(u * PI) ** 3;
    return [
      (u - 0.5) * 1.748 + 0.031 * t * sin(4 * v + 6 * u),
      1.383 - t * 0.821 + t ** 5 * rag,
      2.744 + r + t * (0.111 + 0.083 * cos(23 * u + t) + 0.039 * sin(41 * u - t)),
    ];
  };
  k.add(
    sheet(30, 10, (u, v) => pt(u, v)),
    BLOOD,
    { tex: ['worn'], two: true, sway: v => (1 - v) ** 2 * 0.084 }
  );
  for (const a of [0.042, 0.947]) {
    for (const y of [1.826, 1.383]) {
      const length = y > 1.4 ? 4.342 : 0.797;
      stone(k, (a - 0.5) * 1.744, y, y > 1.4 ? -0.198 : 2.347, 0.03, 0.013, length, BRASS);
    }
    stone(k, (a - 0.5) * 1.744, 1.587, 1.986, 0.03, 0.49, 0.014, BRASS);
    k.add(
      sheet(1, 9, (u, v) => pt(a + u * 0.014, v, 0.009)),
      GOLD,
      { two: true, sway: v => (1 - v) ** 2 * 0.084 }
    );
  }
  for (let i = -3; i <= 3; i++) k.add(sph(0.033, 8), BRASS, { p: [i * 0.239, 1.295, 2.779] });
}

function standBody() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 11.989, 0.166, 5.996, 0.139, SLATE);
  stone(k, 0, 0.662, -0.805, 11.766, 1.001, 4.281, SLATE, 0, 'blocks');
  stone(k, 0, 0.651, 1.739, 7.854, 1.031, 1.042, INK, 0, 'plank');
  bevel(k, 0, 1.137, -0.132, 8.269, 0.213, 5.717, 0.087, PALE);
  stone(k, 0, 1.161, 2.716, 8.23, 0.079, 0.056, BRASS);
  bevel(k, 0, 1.137, -0.933, 11.987, 0.209, 3.996, 0.138, ASH);
  checkers(k, 8.113, 0, 2.181, 1.354, 24);
  const shield = buckler();
  for (let j = -4; j <= 4; j++) {
    const u = j * 0.852;
    const pose = place(u, 0.671, 2.549, 0, [0.981, 0.917, 0.943], -0.169);
    k.put(shield, pose, j % 2 ? 0xb4b2af : 0xffffff);
    for (const d of BOTH) {
      const x = u + 0.262 * d;
      rod(k, [x, 0.157, 2.371], [x, 0.96, 2.456], 0.033, WOOD);
      rod(k, [x, 0.317, 2.415], [x, 0.317, 2.697], 0.029, BRASS);
      lancet(k, x, 0.256, 2.679, 0.047, 0.204, GOLD);
    }
  }
  for (const y of [0.251, 1.031]) stone(k, 0, y, 2.387, 8.061, 0.118, 0.18, WOOD, 0, 'plank');
  const cabinet = locker();
  for (const d of BOTH) {
    const x = 4.986 * d;
    k.put(cabinet, place(x, 1.351, -0.588));
    for (let i = 1; i <= 7; i++) {
      const height = ((1.351 - 0.157) * i) / 7;
      const v = 2.997 - (i - 0.5) * 0.277;
      stone(k, x, 0.157 + height * 0.5, v, 1.778, height, 0.284, ASH, 0, 'ashlar');
      stone(k, x, 0.131 + height, v + 0.12, 1.786, 0.058, 0.04, PALE);
    }
    for (const side of BOTH) {
      const u = x + 0.901 * side;
      bevel(k, u, 0.157, 2.358, 0.205, 0.341, 0.449, 0.066, LEAD);
      stone(k, u, 0.422, 1.935, 0.181, 0.541, 1.545, ASH);
      rod(k, [u, 0.457, 2.836], [u, 1.575, 1.034], 0.094, PALE, 0.082);
      stone(k, u, 0.897, 1.124, 0.196, 1.508, 0.231, LEAD);
      lancet(k, u, 1.454, 1.122, 0.097, 0.389, GOLD);
    }
    const u = d * 3.913;
    for (const y of [0.221, 0.994]) bevel(k, u, y, 2.465, 0.365, 0.15, 0.473, 0.075, PALE);
    stone(k, u, 0.604, 2.457, 0.242, 0.718, 0.275, ASH);
  }
  // A rail low enough for an unobstructed look at the mantles.
  for (let i = -10; i <= 10; i++) {
    const x = i * 0.552;
    const y = i % 5 === 0 ? 0.888 : 0.736;
    k.add(cyl(0.075, 0.101, y, 6), ASH, { p: [x, 1.311 + y / 2, -2.681] });
    if (i % 5 === 0) k.add(sph(0.125, 8), PALE, { p: [x, 2.197, -2.681] });
  }
  stone(k, 0, 2.04, -2.682, 11.957, 0.124, 0.205, SLATE);
  stone(k, 0, 2.098, -2.682, 11.957, 0.037, 0.206, BRASS);
  inspectionCloth(k);
  return k;
}
function distantStand() {
  const k = new Kit();
  stone(k, 0, 0.632, -0.08, 11.98, 1.274, 5.729, SLATE);
  stone(k, 0, 1.237, -0.16, 11.938, 0.214, 5.841, PALE);
  stone(k, 0, 0.611, 2.779, 8.055, 0.854, 0.142, WOOD);
  stone(k, 0, 1.227, 2.865, 1.746, 1.176, 0.086, BLOOD);
  stone(k, 0, 1.817, -0.347, 1.735, 0.024, 4.722, BLOOD);
  for (const d of BOTH) {
    const x = 4.998 * d;
    stone(k, x, 2.82, -0.571, 1.826, 3.012, 1.845, SLATE, 0, 'blocks');
    stone(k, x, 2.828, 0.394, 1.332, 2.592, 0.159, INK);
    k.add(cone(1.252, 1.687, 4), LEAD, { p: [x, 5.161, -0.566], r: [0, PI / 4, 0] });
    for (let i = -1; i <= 1; i++)
      rod(k, [x + i * 0.413, 1.666, 0.479], [x + i * 0.413, 4.062, 0.479], 0.056, BRASS, 0.049, 4);
  }
  return k;
}

function stand(s, p, x, z, yaw) {
  const at = frame(x, 0, z, yaw);
  s.repeat('02 · muster stand', standBody, place(p.x + x, p.y, p.z + z, yaw), {
    cut: 0.121,
    far: distantStand,
    detail: 0.826,
  });
  const [u, h, v] = at(0, 1.35, -0.251);
  pair(s, p, u, v, yaw, { y: h, fine: z >= 0, solid: false });
  s.block(p, x, z, 11.989, 5.996, yaw, 5.86);
}
// Both ends of the muster square frame the next room in open stonework.
// Leave the sides behind the low stands entirely open to the weather.
function crossbow(far = false) {
  const k = new Kit(),
    x = 8.891;
  const y = 8.67;
  arch(k, 0, y, 0, x, 10.468, 0.61, SLATE, 0.836, far ? 7 : 15);
  arch(k, 0, y, 0, x - 0.604, 9.736, 0.146, PALE, 0.624, far ? 6 : 12);
  if (far) return k;
  for (const d of BOTH) {
    arch(k, 0, y, 0.791 * d, x, 10.371, 0.175, ASH, 0.128, 14);
    arch(k, 0, y, 0.824 * d, x - 0.41, 9.97, 0.079, BRASS, 0.079, 14);
    arch(k, 0, y, 0.656 * d, x + 0.129, 11.659, 0.132, GOLD, 0.195, 16);
    k.add(tor(0.394, 0.114, 16), BRASS, { p: [0, 19.742, d * 0.549] });
    // The rosettes occupy the changing gap between the two radii.
    const height = (u, span, rise) => {
      const r = (span * span + rise * rise) / (2 * span);
      return y + Math.sqrt(r * r - (r - span + u) ** 2);
    };
    for (const t of BOTH)
      for (const u of [1.187, 2.271, 3.273, 4.182, 5.007, 5.762, 6.448]) {
        const top = height(u, x + 0.129, 11.659);
        const bottom = height(u, x, 10.371);
        const radius = ((top - bottom) * Math.sqrt(1 - ((u + 1.612) / 10.663) ** 2)) / 2;
        k.add(tor(radius * 0.786, 0.093, 11), PALE, { p: [u * t, (top + bottom) / 2, 0.738 * d] });
      }
  }
  arch(k, 0, y, 0, x + 0.129, 11.771, 0.198, SLATE, 0.707, 16);
  stone(k, 0, 20.104, 0, 0.905, 1.87, 1.088, SLATE);
  for (const d of BOTH) {
    for (const [u, h] of [
      [6.286, 15.875],
      [4.002, 18.242],
    ]) {
      bevel(k, d * u, h - 0.418, 0, 0.606, 0.892, 1.329, 0.126, SLATE);
      needle(k, d * u, h + 0.433, 0, 0.251, 1.611, ASH);
    }
    tracery(k, 0, 20.017, d * 0.743, 0.827, 0.094, BRASS);
  }
  needle(k, 0, 20.989, 0, 0.541, 3.437, LEAD);
  return k;
}

export function muster(s, p) {
  for (const d of BOTH) {
    for (const z of [-12, 12]) stand(s, p, d * 22.5, z, (-d * PI) / 2);
    for (const t of BOTH) {
      light(s, p, d * 19.677, 0, t * 20.029, 1.12);
      arcade(s, p, d * 16.525, t * 22.352, t === 1 ? PI : 0, 2, { scale: 0.956, flags: 2, chains: 1 });
    }
    s.repeat('The inspection arch', crossbow, place(p.x, p.y, p.z + d * 22.352, d > 0 ? PI : 0), {
      cut: 0.152,
      far: () => crossbow(true),
    });
  }
  stand(s, p, -22.5, 0, PI / 2);
}
export function review(s, p) {
  for (const d of BOTH) {
    pair(s, p, d * 6.733, 0, (-d * PI) / 2, { fine: false });
    arcade(s, p, d * 9.093, 0, (-d * PI) / 2, 1, { chains: 1, flags: 2, scale: 0.659 });
  }
}
