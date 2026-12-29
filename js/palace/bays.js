// B · A bay is eight metres between pier axes. Neighbours share the
// clustered shafts. Use the same spring for open arches and chapel glass.
import { cyl, tor } from '../gfx.js';
import { Kit, lathe, place } from '../props.js';
import {
  BOTH,
  LEAD,
  SLATE,
  ASH,
  PALE,
  GOLD,
  BRASS,
  arch,
  stone,
  rod,
  bevel,
  frame,
  foil,
  needle,
  lancet,
  rib,
} from './stone.js';
import { banner, light } from './heraldry.js';
import { vault, triforium } from './vault.js';
const { PI } = Math;

export function shaft(short = false) {
  const k = new Kit(),
    rise = short ? 5.62 : 9;
  bevel(k, 0, 0, 0, 2, 0.259, 3, 0.39, SLATE);
  bevel(k, 0, 0.24, 0, 1.91, 0.32, 2.83, 0.425, PALE);
  bevel(k, 0, 0.51, 0, 1.74, 0.36, 2.56, 0.39, ASH);
  stone(k, 0, 7.48, 0, 1.28, 13.92, 1.78, SLATE, 0, 'blocks');
  for (const d of BOTH) {
    for (const [x, z, r] of [
      [-0.587, 0.779, 0.241],
      [0.587, 0.779, 0.241],
      [0, 1.049, 0.341],
      [-0.769, 0.32, 0.16],
      [0.769, 0.32, 0.16],
    ]) {
      const p = [x, 0, z * d];
      const body = lathe(
        [
          [r * 1.22, 0.75],
          [r * 1.31, 0.943],
          [r, 1.084],
          [r * 0.912, rise - 0.985],
          [r * 1.128, rise - 0.865],
          [r * 1.235, rise - 0.369],
          [r * 1.31, rise - 0.22],
        ],
        8
      );
      k.add(body, ASH, { p, tex: ['vein'] });
      for (const y of [1.08, rise - 0.972, rise - 0.303])
        k.add(cyl(1.151 * r, 1.207 * r, 0.085, 8), BRASS, { p: [x, y, z * d] });
      if (z > 0.74)
        k.add(cyl(r * 0.844, r * 0.772, 14.544 - rise, 7, true), ASH, {
          p: [x, (rise + 14.544) * 0.5, z * d],
          tex: ['vein'],
        });
    }
    for (const t of BOTH)
      rod(k, [t * 0.29, rise - 1.4, 1.03 * d], [t * 0.78, rise - 0.127, 1.063 * d], 0.083, LEAD, 0.135);
    lancet(k, 0, rise - 1.14, 1.323 * d, 0.148, 1.147, BRASS);
  }
  for (const [y, h, w, c] of [
    [rise - 0.202, 0.228, 1.894, PALE],
    [rise - 0.292, 0.097, 1.741, BRASS],
    [14.612, 0.275, 1.89, SLATE],
    [14.861, 0.139, 2, PALE],
  ])
    bevel(k, 0, y, 0, w, h, w * 1.41, 0.253, c, 0.024);
  return k;
}
function farShaft() {
  const k = new Kit();
  stone(k, 0, 7.5, 0, 1.51, 15, 2, SLATE, 0, 'blocks');
  for (const y of [0.5, 8.8, 14.75]) stone(k, 0, y, 0, 2, 0.46, 2.66, ASH);
  for (const d of BOTH) stone(k, 0, 4.5, 1.02 * d, 0.57, 9, 0.569, ASH);
  return k;
}

export function pointed() {
  const k = new Kit();
  arch(k, 0, 9, 0, 3.49, 4.31, 0.51, SLATE, 1.19, 11);
  for (const d of BOTH) {
    arch(k, 0, 9, d * 1.02, 3.163, 3.913, 0.144, PALE, 0.229, 10);
    arch(k, 0, 9, d * 1.122, 3.514, 4.334, 0.165, ASH, 0.126, 10);
    arch(k, 0, 9, d * 1.068, 3.827, 4.8, 0.068, BRASS, 0.09, 10);
    for (const e of BOTH) {
      rod(k, [3.379 * e, 10.873, d * 0.69], [0.44 * e, 14.53, d * 0.69], 0.179, ASH, 0.147);
      foil(k, e * 2.202, 13.694, d * 0.973, 0.571, ASH, 4, 0.077);
      rod(k, [2.955 * e, 10.53, d * 1.151], [2.955 * e, 14.44, d * 1.151], 0.065, PALE);
      lancet(k, e * 0.88, 12.39, d * 1.064, 0.115, 0.618, BRASS, 0.29);
    }
    lancet(k, 0, 12.732, d * 1.179, 0.241, 0.869, BRASS, 0.36);
  }
  stone(k, 0, 14.363, 0, 7.63, 0.58, 1.98, SLATE, 0, 'ashlar');
  stone(k, 0, 14.704, 0, 8, 0.14, 2.35, BRASS);
  stone(k, 0, 14.873, 0, 8, 0.229, 2.517, ASH, 0, 'vein');
  return k;
}
function midPointed() {
  const k = farPointed();
  for (const d of BOTH) {
    arch(k, 0, 9, d * 1.071, 3.208, 3.979, 0.156, PALE, 0.211, 10);
    for (const e of BOTH) {
      rod(k, [3.379 * e, 10.873, d * 0.69], [0.44 * e, 14.53, d * 0.69], 0.184, ASH, 0.169);
      k.add(tor(0.582, 0.104, 9), ASH, { p: [e * 2.222, 13.694, d * 0.973] });
    }
    lancet(k, 0, 12.776, d * 1.064, 0.233, 0.868, BRASS, 0.321);
  }
  return k;
}
function farPointed() {
  const k = new Kit();
  arch(k, 0, 9, 0, 3.59, 4.22, 0.614, ASH, 1.07, 6);
  stone(k, 0, 14.454, 0, 8, 0.913, 2.07, SLATE, 0, 'ashlar');
  stone(k, 0, 14.892, 0, 8, 0.193, 2.501, ASH, 0, 'vein');
  return k;
}

function crown() {
  const k = new Kit();
  needle(k, 0, 0, 0, 0.737, 4.74, SLATE);
  for (const d of BOTH) for (const t of BOTH) needle(k, d * 0.622, 0, t * 0.81, 0.24, 2.246, ASH);
  return k;
}

// Clip a twisted lancet and three cusps inside the spandrel, leaving
// air through which the adjoining wing can still be seen.
export function tracery(k, x, y, z, r, depth = 0.082, col = BRASS) {
  const pts = [
    [0, 1],
    [0.15, 0.59],
    [0.39, 0.4],
    [0.823, 0.253],
    [0.99, 0],
    [0.92, -0.24],
    [0.68, -0.341],
    [0.18, -0.289],
    [0, -0.8],
  ];
  for (const d of BOTH)
    rib(
      k,
      pts.map(([u, v]) => [x + d * r * u, y + r * v, z]),
      depth,
      col
    );
  k.add(tor(r * 0.21, depth, 12), col, { p: [x, y, z] });
  lancet(k, x, y - r * 0.95, z, 0.131 * r, 0.729 * r, col, 0.29);
}

export function openBay(s, pose) {
  s.repeat('B · open arch', pointed, pose, {
    cut: 0.21,
    middleModel: midPointed,
    far: farPointed,
    detail: 0.581,
  });
}

// Join two existing capitals without doubling either pier. Both the
// impost and the keystone stay at the height of the adjoining arches.
export function span(s, p, a, b, c, d) {
  const length = Math.hypot(c - a, d - b);
  openBay(s, place(p.x + (c + a) / 2, p.y, p.z + (d + b) / 2, Math.atan2(b - d, c - a), [length / 8, 1, 1]));
}

export function arcade(
  s,
  p,
  x,
  z,
  a,
  n,
  { scale = 1, depth = 1, flags = 0, chains = 0, tops = 2, skip = [], pier = true } = {}
) {
  const at = frame(x, 0, z, a),
    origin = frame(p.x + x, p.y, p.z + z, a);
  const pitch = 8 * scale;
  const phase = (i, period) => period && i % period === 0;
  for (let j = 0; j <= n; j++) {
    const d = (j - n * 0.5) * pitch;
    if (pier && !skip.includes(j)) {
      s.repeat('B · clustered pier', shaft, place(...origin(d, 0, 0), a, [scale, scale, scale * depth]), {
        cut: 0.218,
        far: farShaft,
        detail: 0.583,
      });
      const [u, , v] = at(d, 0, 0);
      s.block(p, u, v, scale * 1.96, scale * 2.8 * depth, a, 15 * scale);
      if (phase(j, tops) || (j === n && tops))
        s.repeat('Finials', crown, place(...origin(d, 15 * scale, 0), a, scale), { cut: 0.21 });
      if (phase(j, flags)) banner(s, p, ...at(d, 8.06 * scale, 1.5 * scale * depth), a, 0.81 * scale);
    }
    if (j === n) break;
    openBay(s, place(...origin(d + pitch / 2, 0, 0), a, [scale, scale, scale * depth]));
    if (phase(j, chains)) light(s, p, ...at(d + pitch / 2, 6.197 * scale, 0.082), scale, true);
  }
}

// The ends of the nave roof are openwork. Both flanks of a tie spring
// from the transverse arch itself. Keep the complete inner curve even
// on the distant silhouette, including at handset resolution.
function tie(far = false) {
  const k = new Kit(),
    half = 15.42,
    h = 12.88 * 0.852;
  function height(x) {
    return h * Math.sqrt(Math.max(0, 1 - (x / half) ** 2)) * (1 - (0.3 * x) / half);
  }
  for (const d of BOTH) {
    const crown = [];
    for (let j = 0; j <= 12; j++) {
      const t = j / 12;
      crown.push([d * t * half, 11.201 - 3.799 * t ** 1.707, 0]);
    }
    rib(k, crown, 0.234, SLATE, 0.426, 6);
    for (const f of BOTH) {
      if (!far) {
        rib(
          k,
          crown.map(([x, y]) => [x, y - 0.141, 0.302 * f]),
          0.076,
          PALE,
          0.124,
          5
        );
      }
    }
    for (let j = 0; j <= 6; j++) {
      const x = 5.07 + 1.592 * j,
        y = height(x),
        top = 11.185 - 3.799 * (x / half) ** 1.707;
      if (!far || j % 2 === 0)
        rod(k, [d * x, y - 0.12, 0], [d * x, top, 0.018], 0.147, j === 6 ? SLATE : ASH, 0.091, 6);
      if (j < 3 || far) continue;
      const u = x - 0.817;
      const peak = 11.185 - 3.799 * (u / half) ** 1.707;
      const span = peak - height(u - 0.785);
      arch(k, d * u, peak - span + 0.086, 0, 0.713, span - 0.333, 0.101, ASH, 0.174, 6);
      if (span > 1.35) {
        foil(k, u * d, peak - 0.69, 0, 0.344, BRASS, 4, 0.054);
        lancet(k, u * d, peak - 1.583, 0, 0.107, 0.558, GOLD, 0.25);
      }
    }
    for (const y of [5.732, 6.169, 7.38]) bevel(k, d * 15.289, y, 0, 1.284, 0.228, 1.212, 0.14, ASH);
    needle(k, d * 15.25, 6.29, 0, 0.494, 3.475, SLATE);
  }
  if (far) {
    arch(k, 0, 0, 0, 15.341, h - 0.126, 0.443, ASH, 0.644, 12);
    lancet(k, 0, h - 1.59, 0, 0.234, 1.269, BRASS, 0.21);
  } else {
    for (const d of BOTH) {
      arch(k, 0, -0.088, 0.548 * d, 14.929, h - 0.442, 0.143, PALE, 0.152, 14);
      arch(k, 0, -0.097, 0.592 * d, 14.704, h - 0.689, 0.072, BRASS, 0.064, 14);
      tracery(k, 0, h - 0.212, 0.614 * d, 1.053, 0.077, PALE);
      k.add(tor(0.449, 0.078, 13), BRASS, { p: [0, h - 0.476, 0.651 * d] });
      for (const side of BOTH) arch(k, side * 1.579, h - 1.694, d * 0.43, 0.971, 0.796, 0.112, BRASS, 0.092, 7);
    }
    lancet(k, 0, h - 1.842, 0, 0.289, 1.261, BRASS, 0.256);
  }
  return k;
}
export function nave(s, p) {
  const high = 9;
  for (const d of BOTH) {
    const x = 15.42 * d;
    arcade(s, p, x, 0, -d * PI * 0.5, 3, { flags: 3, chains: p.role === 'sentries' ? 0 : 2, tops: 0 });
    if (p.role === 'sentries') {
      for (const t of BOTH)
        triforium(s, p, [x, t * 12], [x, t * 22], { floor: 15, spring: 9, upper: false, depth: 1.746 });
    }
  }
  vault(s, p, 0, 0, 15.42, 12, high, 12.88, { open: p.role === 'sentries' });
  for (const z of [-12, 12])
    s.repeat('Nave tie', tie, place(p.x, p.y + high, p.z + z), {
      cut: 0.129,
      far: () => tie(true),
      detail: 0.739,
      cutaway: (eye, m) => eye.y > m.elements[13] + 13 && Math.abs(eye.z - m.elements[14]) < 100,
    });
}
