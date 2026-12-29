// 10 · Sweep each nosing around a common ellipse. Cut the inside end
// square for the central stair, the outside end straight across the room,
// leaving a live section through the three vaults at either hand.
import { cyl, sph, tor } from '../gfx.js';
import { Kit, place, sheet } from '../props.js';
import {
  BOTH,
  ASH,
  INK,
  PALE,
  BRASS,
  GOLD,
  SLATE,
  LEAD,
  WOOD,
  stone,
  bevel,
  rod,
  arch,
  archSide,
  needle,
  lancet,
} from './stone.js';
const { sin, cos, asin, acos, hypot, atan2, PI } = Math;

const nose = 2.938,
  aisle = 1.514,
  cut = 1.858,
  ratio = 0.727;
function point(radius, u, y) {
  const a = asin(aisle / radius),
    b = acos((nose - cut) / (radius * ratio));
  const t = (1 - u) * a + u * b;
  return [radius * sin(t), y, nose - ratio * radius * cos(t)];
}

// Inner wall, horizontal planes, back and two end caps. The caps really
// stop at the cut, so the space below remains hollow in the section.
function band(k, r, width, h, depth, colour, texture = 'vein') {
  const a = r + width,
    b = h + depth;
  const p = (u, t, y) => point(r + t * width, u, y);
  const side = f => k.add(sheet(18, 1, f), colour, { tex: [texture, 1.56] });
  side((u, v) => point(r, u, h + depth * v));
  side((u, v) => point(a, 1 - u, h + depth * v));
  side((u, v) => p(u, v, b));
  side((u, v) => p(1 - u, v, h));
  for (const i of [0, 1])
    k.add(
      sheet(1, 1, (u, v) => p(i, i ? u : 1 - u, h + depth * v)),
      colour,
      { tex: [texture] }
    );
}
function panel(r, from, to) {
  const [x, , z] = point(r, from, 0),
    [u, , v] = point(r, to, 0);
  return { wide: hypot(u - x, v - z), locate: place((u + x) / 2, 0, (z + v) / 2, -atan2(v - z, u - x)) };
}

// Stone spandrels over a genuine opening. The underside is visible
// through the haunch from both sides of the cut.
function niche(k, x, z, r, to, colour, depth, tall) {
  const rise = Math.min(r * 1.751, to * 0.72, tall),
    spring = to - rise;
  const sides = archSide(r, rise, 9);
  for (const d of BOTH) {
    const sample = u => sides[Math.round((d > 0 ? 1 - u : u) * (sides.length - 1))];
    k.add(
      sheet(9, 1, (u, v) => {
        const [dx, dy] = sample(u);
        return [x + d * dx, spring + dy + (rise - dy + 0.024) * v, z];
      }),
      colour,
      { tex: ['ashlar'] }
    );
    k.add(
      sheet(9, 1, (u, v) => {
        const [dx, dy] = sample(u);
        return [x + d * dx, spring + dy, z - (1 - v) * depth];
      }),
      LEAD,
      { tex: ['worn'] }
    );
    stone(k, x + d * (r + 0.065), to / 2, z - depth / 2, 0.144, to, depth, colour, 0, 'blocks');
    stone(k, x + d * r, spring / 2, z + 0.037, 0.086, spring, 0.105, ASH);
    stone(k, x + d * r, spring - 0.004, z + 0.018, 0.173, 0.105, 0.208, PALE);
  }
  arch(k, x, spring, z + 0.046, r, rise, 0.054, ASH, 0.081, 9);
}

function tier(k, i) {
  const r = 2.976 + i * 1.337,
    seat = 1.103 + i * 1.139;
  band(k, r, 0.196, 0, seat - 0.193, SLATE, 'blocks');
  band(k, r - 0.054, 1.427, seat - 0.213, 0.221, ASH);
  band(k, r - 0.082, 0.126, seat - 0.138, 0.081, PALE);
  band(k, r + 0.097, 0.821, seat, 0.102, [0x481926, 0x722032], 'worn');
  band(k, r + 0.913, 0.271, seat - 0.029, 0.959, WOOD, 'plank');
  band(k, r + 0.863, 0.362, seat + 0.881, 0.116, BRASS);
  const count = [3, 5, 8][i];
  for (let j = 0; j < count; j++) {
    const { wide, locate } = panel(r + 0.921, j / count, (j + 1) / count);
    const v = new Kit();
    bevel(v, 0, seat + 0.143, 0.059, wide - 0.048, 0.694, 0.102, 0.035, WOOD);
    for (const d of BOTH) {
      const x = d * wide * 0.218;
      stone(v, x, seat + 0.47, 0.111, wide * 0.295, 0.463, 0.029, 0x331f1f);
      arch(v, x, seat + 0.553, 0.131, wide * 0.17, 0.196, 0.026, BRASS, 0.029, 4);
    }
    stone(v, wide * 0.5, seat + 0.454, 0.087, 0.048, 0.884, 0.136, BRASS);
    k.put(v, locate);
  }
  const [start] = point(r, 1, 0),
    [end] = point(r + 1.337, 1, 0);
  const x = (start + end) / 2;
  niche(k, x, cut, (end - start) * 0.5 - 0.152, seat - 0.203, SLATE, 0.459, 0.984);
  bevel(k, x, seat - 0.042, cut - 0.067, end - start, 0.145, 0.337, 0.052, PALE);
  stone(k, x, seat + 0.188, cut - 0.127, end - start - 0.169, 0.256, 0.266, ASH);
  bevel(k, x, seat + 0.29, cut - 0.131, end - start - 0.132, 0.101, 0.346, 0.072, PALE);
  const [px, , pz] = point(r, 0, seat);
  stone(k, px + 0.029, seat + 0.179, pz - 0.493, 0.185, 0.301, 1.006, ASH);
  stone(k, px + 0.017, seat + 0.326, pz - 0.492, 0.243, 0.098, 1.082, PALE);
}

// A galleried drum behind the stalls. Thin Gothic subdivisions follow a
// handful of straight chords while the sills continue around the curve.
function returns(k) {
  band(k, 6.962, 0.828, 0, 4.354, SLATE, 'blocks');
  band(k, 6.899, 0.973, 4.206, 0.237, ASH);
  band(k, 6.865, 0.956, 7.333, 0.317, SLATE);
  band(k, 6.897, 0.966, 7.612, 0.124, ASH);
  const bays = 4;
  for (let i = 0; i < bays; i++) {
    const { wide, locate } = panel(7.412, i / bays, (i + 1) / bays);
    const v = new Kit();
    stone(v, 0, 5.894, 0, wide + 0.083, 3.109, 0.586, LEAD, 0, 'blocks');
    stone(v, 0, 5.458, 0.278, wide - 0.252, 1.926, 0.119, INK);
    arch(v, 0, 5.946, 0.428, wide * 0.412, 1.253, 0.105, PALE, 0.142, 9);
    arch(v, 0, 5.946, 0.413, wide * 0.338, 1.066, 0.048, BRASS, 0.069, 8);
    for (const d of BOTH) {
      const x = d * wide * 0.226;
      arch(v, x, 5.688, 0.391, wide * 0.192, 0.612, 0.052, ASH, 0.087, 6);
      for (const t of BOTH) {
        const u = x + t * wide * 0.192;
        stone(v, u, 5.004, 0.383, 0.071, 1.455, 0.119, SLATE);
        stone(v, u, 5.69, 0.383, 0.124, 0.07, 0.168, PALE);
      }
    }
    v.add(tor(0.224, 0.057, 10), ASH, { p: [0, 6.516, 0.391] });
    lancet(v, 0, 6.215, 0.434, 0.086, 0.632, BRASS);
    arch(v, 0, 1.908, -0.407, wide * 0.398, 1.416, 0.111, ASH, 0.207, 7);
    arch(v, 0, 5.931, -0.368, wide * 0.388, 1.283, 0.091, ASH, 0.122, 7);
    k.put(v, locate);
  }
  for (let j = 0; j <= bays; j++) {
    const [x, , z] = point(7.323, j / bays, 0);
    const yaw = -atan2(x * ratio * ratio, nose - z);
    const post = new Kit();
    stone(post, 0, 3.792, 0, 0.363, 7.577, 0.961, SLATE, 0, 'blocks');
    for (const y of [3.846, 4.287, 7.225, 7.527]) bevel(post, 0, y, 0, 0.57, 0.198, 1.173, 0.069, ASH);
    post.add(cyl(0.134, 0.154, 3.153, 8), ASH, { p: [0, 5.879, 0.485] });
    for (const y of [4.701, 6.974]) post.add(cyl(0.159, 0.192, 0.099, 8), BRASS, { p: [0, y, 0.485] });
    k.put(post, place(x, 0, z, yaw));
  }
}

// A balance small enough to carry in a hand, repeated at either end of
// the stalls. It does not turn with the great gauge on the side pier.
function scale() {
  const k = new Kit();
  k.add(cyl(0.129, 0.257, 0.201, 9), BRASS, { p: [0, 0.102, 0] });
  k.add(cyl(0.056, 0.084, 1.378, 9), BRASS, { p: [0, 0.799, 0] });
  for (const y of [0.193, 0.29, 1.274, 1.412]) k.add(cyl(0.117, 0.118, 0.054, 9), GOLD, { p: [0, y, 0] });
  k.add(tor(0.132, 0.029, 14), GOLD, { p: [0, 1.499, 0] });
  lancet(k, 0, 1.521, 0, 0.105, 0.467);
  for (const d of BOTH) {
    const h = 1.374 + d * 0.076,
      x = 0.711 * d;
    rod(k, [0, 1.397, 0], [x, h, 0], 0.062, BRASS, 0.045);
    k.add(sph(0.081, 7), GOLD, { p: [x, h, 0] });
    for (let i = 0; i < 3; i++) {
      const a = (PI * i * 2) / 3;
      rod(k, [x, h, 0], [x + 0.281 * sin(a), h - 0.778, 0.281 * cos(a)], 0.014, GOLD, 0.014, 4);
    }
    k.add(cyl(0.296, 0.067, 0.127, 12), BRASS, { p: [x, h - 0.815, 0] });
    k.add(tor(0.276, 0.033, 12), GOLD, { p: [x, h - 0.751, 0], r: [PI / 2, 0, 0] });
  }
  return k;
}

function flight(k) {
  const height = 3.264,
    run = 3.081,
    n = 13;
  for (let j = 0; j < n; j++) {
    const top = (height * (1 + j)) / n,
      z = 3 - ((0.5 + j) * run) / n;
    stone(k, 0, top / 2 - 0.015, z, 3.109, top - 0.03, run / n, SLATE, 0, 'ashlar');
    stone(k, 0, top - 0.033, z - 0.003, 3.099, 0.066, run / n - 0.006, ASH, 0, 'vein');
    stone(k, 0, top - 0.061, z + 0.093, 3.11, 0.051, 0.048, PALE);
    for (const d of BOTH) stone(k, d * 1.292, top - 0.004, z, 0.089, 0.015, run / n - 0.019, BRASS);
  }
  stone(k, 0, 1.588, -1.534, 3.157, 3.176, 2.907, SLATE, 0, 'blocks');
  bevel(k, 0, 3.096, -1.518, 3.274, 0.168, 2.964, 0.111, PALE);
  // Back of the highest bay. Carry the crown with a buttress the
  // width of the seat, still recessed at the foot of the drum.
  stone(k, 0, 5.349, -2.691, 3.424, 4.419, 0.549, SLATE, 0, 'blocks');
  stone(k, 0, 7.536, -2.631, 3.505, 0.186, 0.659, ASH);
  for (const d of BOTH) {
    const x = d * 1.376;
    stone(k, x, 5.339, -2.494, 0.342, 4.454, 0.66, LEAD, 0, 'vein');
    needle(k, x, 7.36, -2.544, 0.194, 1.124);
  }
}

export function bench() {
  const k = new Kit(),
    side = new Kit();
  for (let i = 0; i < 3; i++) tier(side, i);
  returns(side);
  const end = 7.439;
  for (const y of [0, 0.311, 3.198, 3.482, 3.891]) bevel(side, end, y, 1.993, 1.122, 0.285, 1.421, 0.164, ASH);
  stone(side, end, 1.931, 1.985, 0.985, 3.843, 1.292, SLATE, 0, 'blocks');
  stone(side, end, 1.955, 2.633, 0.64, 2.691, 0.108, LEAD);
  arch(side, end, 2.396, 2.701, 0.311, 0.522, 0.042, ASH);
  lancet(side, end, 0.97, 2.709, 0.107, 1.612, BRASS);
  side.put(scale(), place(7.354, 4.167, 2.304, -1.025, 0.717));
  flight(k);
  for (const d of BOTH) k.put(side, place(0, 0, 0, 0, [d, 1, 1]));
  return k;
}
