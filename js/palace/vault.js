// Intermediate galleries and the vaults that spring from them. Coordinates
// in each carving are local: the midpoint of the span is x = z = 0.
import { cyl, tor } from '../gfx.js';
import { Kit, place } from '../props.js';
import {
  BOTH,
  LEAD,
  SLATE,
  ASH,
  PALE,
  GOLD,
  BRASS,
  archSide,
  arch,
  stone,
  surface,
  rib,
  lancet,
  foil,
} from './stone.js';
const { PI, sin, cos, atan2, hypot, ceil, max } = Math;

// Stone over the arch has a reveal all the way through the wall. Use
// exactly the same centring for it, the archivolts and the gold fillet.
export function spandrel(k, x, y, z, half, rise, top, depth, col = SLATE, count = 12) {
  const side = archSide(half, rise, count);
  const path = side.map(([u, v]) => [-u, v]).concat(side.slice(0, -1).reverse());
  const skin = (edge, reverse) => {
    const pts = [],
      uv = [],
      ix = [];
    for (const [i, [u, v]] of path.entries()) {
      const a = pts.length / 3;
      for (const point of edge(x + u, y + v)) pts.push(...point);
      uv.push(0.5 + u / (2 * half), v / (top - y), 0.5 + u / (2 * half), 1);
      if (i) ix.push(a - 2, a, a + 1, a - 2, a + 1, a - 1);
    }
    if (reverse) ix.reverse();
    k.add(surface(pts, ix, uv), col, { tex: ['blocks', max(1, half * 0.277)] });
  };
  // Exterior, interior and intrados.
  for (const d of BOTH)
    skin(
      (u, v) => [
        [u, v, z + (d * depth) / 2],
        [u, top, z + (d * depth) / 2],
      ],
      d < 0
    );
  skin(
    (u, v) => [
      [u, v, z - depth / 2],
      [u, v, z + depth / 2],
    ],
    false
  );
}

// The shorter bays shelter the balustrade. The moulding stops at the
// casework, leaving the steel and open service grille on another layer.
function passage(k, length, base, depth, height) {
  const count = Math.max(1, Math.round(length / 4.374)),
    pitch = length / count;
  const start = base + height - Math.min(2.79, pitch * 0.57) - 0.26;
  const width = pitch * 0.5 - 0.139;
  const rise = height + base - start - 0.249;
  for (let j = 0; j <= count; j++) {
    const u = (j - count / 2) * pitch;
    for (const d of BOTH) {
      const z = d * (depth / 2 - 0.145);
      k.add(cyl(0.151, 0.199, start - base, 8), ASH, { p: [u, (start + base) / 2, z], tex: ['vein'] });
      for (const y of [start - 0.039, start - 0.241, base + 0.166])
        k.add(cyl(0.248, 0.218, 0.134, 7), y === start - 0.241 ? BRASS : PALE, { p: [u, y, z] });
      if (j < count) {
        arch(k, u + pitch * 0.5, start, z, width + 0.114, rise, 0.201, SLATE, 0.264, 8);
        arch(k, u + pitch * 0.5, start, z + 0.221 * d, width - 0.067, rise - 0.129, 0.073, PALE, 0.083, 8);
        for (const dir of BOTH)
          arch(k, u + pitch * 0.5 + dir * width * 0.456, start, z, width * 0.447, rise * 0.58, 0.054, BRASS, 0.066, 6);
      }
    }
    if (j < count) arch(k, u + pitch * 0.5, start, 0, width + 0.11, rise, 0.173, LEAD, depth * 0.654, 8);
  }
  stone(k, 0, base + height - 0.099, 0, length, 0.192, depth + 0.382, ASH, 0, 'vein');
}

// Lift away the foreground clerestory for a high survey of a room.
// Only the eye's instance list changes. The ribs continue to cast their
// shadows on the floor, and every exterior is intact in the distance.
function nearFace(eye, m) {
  const a = m.elements,
    x = eye.x - a[12],
    z = eye.z - a[14];
  return eye.y > a[13] + 2.2 && x * a[8] + z * a[10] < -1.1 && x * x + z * z < 75 * 75;
}

// Fan of tracery in the lunettes beneath a square or rectangular vault.
// The heights follow the arch surface instead of drawing a flat triangle.
export function lunette(s, p, x, z, a, half, base, rise) {
  const name = 'Clerestory · ' + [half, rise].join('/');
  function clerestory(level = 2) {
    const k = new Kit(),
      c = rise * 0.852;
    const profile = t => c * Math.sqrt(Math.max(0, 1 - t * t)) * (1 - 0.3 * t);
    const n = Math.max(3, Math.round(half / 3.447));
    const w = half / n,
      spring = c * 0.263;
    stone(k, 0, 0.147, 0, half * 2, 0.376, 1.393, SLATE, 0, 'ashlar');
    stone(k, 0, 0.439, 0, half * 2, 0.218, 1.062, PALE, 0, 'vein');
    for (let j = 1 - n; j < n; j++) {
      const u = j * w,
        h = profile(Math.abs(j) / n) - 0.166;
      stone(k, u, h * 0.5, 0, 0.172, h, 0.396, LEAD);
      if (level) k.add(cyl(0.103, 0.149, h, 7, true), ASH, { p: [u, h * 0.5, 0.241] });
      if (level === 2) for (const y of [0.49, spring - 0.161]) stone(k, u, y, 0.065, 0.458, 0.184, 0.694, BRASS);
      if (Math.abs(j) === n - 1) continue;
      const minHeight = profile((Math.abs(j) + 1) / n) - spring - 0.39;
      const t = Math.min(minHeight, w * 1.124);
      arch(k, u, spring, 0, w - 0.085, t, 0.177, SLATE, 0.251, level ? 9 : 5);
      if (level !== 2) continue;
      arch(k, u, spring, 0.229, w - 0.264, t - 0.237, 0.066, PALE, 0.08, 8);
      if (j % 2 === 0 && t > w * 0.71) foil(k, u, spring + t * 0.644, 0.069, w * 0.252, BRASS, 5, 0.068);
    }
    if (level)
      for (let j = -n + 1; j < n - 1; j++) {
        const u = (j + 0.5) * w;
        arch(k, u, spring - 0.06, 0.097, w * 0.462, w * 0.661, 0.108, PALE, 0.126, 8);
        if (level !== 2) continue;
        foil(k, u, spring + w * 0.253, 0.097, w * 0.139, ASH, 4, 0.04);
        stone(k, u, spring + w * 0.513, 0.097, 0.066, w * 0.252, 0.124, BRASS);
      }
    // The rose marks the crown, which is also the join of the vault ribs.
    const r = (c - spring) * 0.279;
    const centre = c - r - 1.126;
    k.add(tor(r + 0.227, 0.193, 24), SLATE, { p: [0, centre, 0.302] });
    if (level) foil(k, 0, centre, 0.491, r, PALE, 8, 0.121);
    if (level === 2) foil(k, 0, centre, 0.556, r * 0.455, BRASS, 5, 0.081);
    return k;
  }
  s.repeat(name, clerestory, place(p.x + x, p.y + base, p.z + z, a), {
    middleModel: () => clerestory(1),
    far: () => clerestory(0),
    detail: 0.494,
    cutaway: nearFace,
  });
}

// Back a fan of vault ribs with a closed end wall cut from the very
// same arch. Unlike a spandrel this fills the space below the curve.
export function tympanum(k, base, z, half, rise) {
  const side = archSide(half, rise, 14);
  const path = side.map(([u, v]) => [-u, v]).concat(side.slice(0, -1).reverse());
  const pts = [],
    uv = [],
    ix = [];
  for (const [u, v] of path) {
    const i = pts.length / 3;
    pts.push(u, base - 0.14, z, u, base + v, z);
    const x = 0.5 + u / (2 * half);
    uv.push(x, 0, x, (v + 0.14) / (rise + 0.14));
    if (i) ix.push(i - 2, i, i + 1, i - 2, i + 1, i - 1);
  }
  k.add(surface(pts, ix, uv), SLATE, { tex: ['blocks', half * 0.328], two: true });
  for (const d of BOTH) {
    arch(k, 0, base, z + d * 0.181, half - 0.377, rise - 0.281, 0.221, ASH, 0.292, 14);
    arch(k, 0, base, z + d * 0.244, half - 0.698, rise - 0.547, 0.084, BRASS, 0.123, 14);
  }
}

// At a distance it is the openings that must survive. A coarse grid
// can collapse a slim arch onto its neighbours, so follow the original
// centring with fewer facets, saving the tracery for closer views.
function screen(length, base, height, near) {
  const k = new Kit(),
    count = Math.max(1, Math.round(length / 4.374));
  const pitch = length / count;
  const h = height - Math.min(height * 0.57, 2.79) - 0.26;
  for (let i = 0; i <= count; i++) {
    const x = i * pitch - length / 2;
    stone(k, x, base + h / 2, 0, 0.427, h + 0.076, 0.806, ASH);
    if (i === count) continue;
    arch(k, x + pitch / 2, base + h, 0, pitch / 2 - 0.044, height - h - 0.22, 0.222, SLATE, 0.771, near ? 6 : 4);
    if (near)
      for (const d of BOTH)
        arch(k, x + pitch / 2, base + h, d * 0.736, pitch / 2 - 0.154, height - h - 0.334, 0.1, PALE, 0.165, 6);
  }
  stone(k, 0, base + height - 0.126, 0, length, 0.241, 1.846, ASH);
  return k;
}
function distantWalk(length, floor, spring, depth, upper, lights, near) {
  const k = lights ? screen(length, floor, lights, near) : new Kit();
  const half = length / 2,
    rise = floor - spring - 1.075;
  spandrel(k, 0, spring, 0, half, rise, floor - 0.519, depth, SLATE, near ? 10 : 6);
  stone(k, 0, floor - 0.263, 0, length, 0.535, depth + 0.427, ASH, 0, 'ashlar');
  if (!near) {
    arch(k, 0, spring, 0, half, rise, 0.29, ASH, depth * 0.684, 7);
    if (upper) stone(k, 0, floor + 0.49, 0, length, 0.985, depth, SLATE, 0, 'blocks');
    return k;
  }
  for (const d of BOTH) {
    const z = d * (depth / 2 + 0.056);
    arch(k, 0, spring, z, half, rise, 0.322, LEAD, 0.257, 10);
    arch(k, 0, spring, z + d * 0.129, half - 0.163, rise - 0.132, 0.124, PALE, 0.139, 10);
    if (upper) {
      const n = ceil(length / 0.578);
      stone(k, 0, floor + 1.009, z, length, 0.244, 0.314, PALE);
      for (let j = 0; j <= n; j++) stone(k, (j * length) / n - half, floor + 0.506, z, 0.167, 1.012, 0.221, ASH);
    }
  }
  return k;
}

// A walk connecting two high galleries. Its parapet sits on the same
// carved arch as the stone underneath, independent of the angle in plan.
export function triforium(
  s,
  p,
  from,
  to,
  { floor = 10, spring = 5.13, depth = 2.62, upper = true, lights = 0, lift = false } = {}
) {
  const [x, z] = from,
    [u, v] = to,
    length = hypot(x - u, z - v),
    half = length / 2;
  const name = 'Gallery · ' + [length, floor, spring, depth, Number(upper), lights, Number(lift)].join('/');
  s.repeat(
    name,
    () => {
      const k = new Kit();
      if (lights > 0) passage(k, length, floor, depth, lights);
      const t = floor - 0.575,
        rise = t - spring - 0.5;
      const n = ceil(length / 0.578),
        pitch = length / n;
      spandrel(k, 0, spring, 0, half, rise, t, depth);
      stone(k, 0, t + 0.106, 0, length, 0.276, depth + 0.23, SLATE, 0, 'ashlar');
      stone(k, 0, t + 0.276, 0, length, 0.101, depth + 0.415, BRASS);
      stone(k, 0, t + 0.437, 0, length, 0.255, depth + 0.608, ASH, 0, 'vein');
      for (const d of BOTH) {
        const f = d * (depth * 0.5 + 0.024),
          outer = f + d * 0.127;
        arch(k, 0, spring, f, half, rise, 0.33, LEAD, 0.249, 12);
        arch(k, 0, spring, outer, half - 0.164, rise - 0.123, 0.112, PALE, 0.126, 12);
        arch(k, 0, spring, outer, half + 0.26, rise + 0.25, 0.064, BRASS, 0.072, 12);
        for (const dir of BOTH) {
          const a = dir * (half - 0.065);
          foil(k, 0.888 * a, spring + rise * 0.809, outer, Math.min(0.439, length * 0.045), PALE, 4, 0.046);
          for (let i = 1; i < 4; i++) {
            const y = spring + rise * (0.124 + i * 0.218);
            const w = i * 0.106;
            stone(k, a, y, 0, 0.173 + w * 2, 0.167, depth + 0.328, ASH);
          }
        }
        if (!upper) continue;
        stone(k, 0, floor + 1.086, f, length, 0.146, 0.317, PALE);
        stone(k, 0, floor + 0.941, f, length, 0.127, 0.243, SLATE);
        for (let i = 0; i < n; i++) {
          const a = (i - n / 2) * pitch;
          stone(k, a, floor + 0.445, f, i % 5 ? 0.102 : 0.194, 0.92, i % 5 ? 0.182 : 0.252, ASH);
          arch(k, a + pitch / 2, floor + 0.468, f, pitch * 0.5, 0.438, 0.067, SLATE, 0.109, 4);
          if (i % 5 === 0) lancet(k, a, floor + 1.104, f, 0.109, 0.316, BRASS);
        }
      }
      // Five moulded transverse ribs make the underside legible from the floor.
      for (const q of [-0.777, -0.316, 0, 0.316, 0.777])
        arch(k, 0, spring, q * depth * 0.5, half - 0.128, rise - 0.177, 0.113, q === 0 ? BRASS : ASH, 0.117, 12);
      return k;
    },
    place(p.x + (x + u) * 0.5, p.y, p.z + (z + v) * 0.5, atan2(z - v, u - x)),
    {
      middleModel: () => distantWalk(length, floor, spring, depth, upper, lights, true),
      far: () => distantWalk(length, floor, spring, depth, upper, lights, false),
      detail: 0.641,
      cutaway: lift ? (eye, m) => eye.y - m.elements[13] > floor + lights + 5 && nearFace(eye, m) : null,
    }
  );
}

// Cut the web into eight gores. Each starts at the boss and ends at
// the same diagonal rib as its neighbour. A light camber lifts the
// ridge slightly higher than the arches at the four sides.
function vaultCarving(half, deep, rise, web) {
  const k = new Kit(),
    n = 11,
    m = 4;
  const height = (t, along) => (0.852 + 0.148 * (1 - along)) * (1 - 0.3 * sin(t)) * cos(t) * rise;
  const point = (dx, dz, side, t, f) => {
    const inner = sin(t),
      outer = inner + (1 - inner) * f;
    return [dx * half * (side ? inner : outer), height(t, outer), dz * deep * (side ? outer : inner)];
  };
  for (const dx of BOTH)
    for (const dz of BOTH) {
      for (const side of [true, false]) {
        if (web) {
          const pts = [],
            uv = [],
            ix = [];
          for (let i = 0; i <= n; i++) {
            const t = (PI * 0.5 * i) / n;
            for (let j = 0; j <= (i === n ? 0 : m); j++) {
              const [x, y, z] = point(dx, dz, side, t, j / m);
              const a = pts.length / 3;
              pts.push(x, y, z);
              uv.push((side ? z / deep : x / half) * 0.5 + 0.5, 1 - i / n);
              if (!i) continue;
              if (i === n) {
                for (let h = a - m - 1; h < a - 1; h++) ix.push(h, a, h + 1);
              } else if (j) ix.push(a - m - 2, a - 1, a, a - m - 2, a, a - m - 1);
            }
          }
          // Underside only. The exterior faces are open to the survey camera.
          if ((dx === dz) !== side) ix.reverse();
          k.add(surface(pts, ix, uv), side ? [0x474344, 0x706758] : [0x494447, 0x817862], { tex: ['blocks', 4] });
        }
      }
      if (!web) {
        // Work in the plane of each diagonal so a moulding keeps its
        // section on a slope. The boss hides the joins at the crown.
        const diagonal = new Kit(),
          radius = hypot(half, deep);
        const path = Array.from({ length: n + 1 }, (_, i) => {
          const t = (PI * 0.5 * i) / n;
          return [radius * sin(t), height(t, sin(t)), 0];
        });
        rib(diagonal, path, 0.402, SLATE, 0.514, 8);
        for (const d of BOTH)
          rib(
            diagonal,
            path.map(([x, y]) => [x, y - 0.19, d * 0.361]),
            0.144,
            PALE,
            0.157
          );
        rib(
          diagonal,
          path.map(([x, y]) => [x, y - 0.377, 0]),
          0.107,
          BRASS,
          0.127
        );
        k.put(diagonal, place(0, 0, 0, atan2(-dz * deep, dx * half)));
      }
    }
  if (!web) {
    for (const [r, yaw] of [
      [deep, 0],
      [half, PI / 2],
    ]) {
      const flank = new Kit();
      for (const d of BOTH) {
        const a = [0, rise - 0.119, 0],
          b = [r * d, rise * 0.852 - 0.119, 0];
        const ridge = new Kit();
        rib(ridge, [a, b], 0.176, ASH, 0.219);
        rib(
          ridge,
          [a, b].map(([x, y]) => [x, y - 0.14, 0]),
          0.081,
          BRASS
        );
        flank.put(ridge, place(0, 0, 0, -PI / 2));
      }
      k.put(flank, place(0, 0, 0, yaw));
    }
    for (const [r, dy, c] of [
      [1.84, -0.27, SLATE],
      [1.54, -0.517, ASH],
      [1.186, -0.736, BRASS],
      [0.83, -0.927, LEAD],
    ])
      k.add(cyl(r, r * 0.86, 0.334, 12), c, { p: [0, rise + dy, 0] });
    for (const d of BOTH)
      k.add(tor(1.113 + 0.506 * d, 0.093, 24), GOLD, { p: [0, rise - 0.608 + 0.24 * d, 0], r: [PI / 2, 0, 0] });
    lancet(k, 0, rise - 1.984, 0, 0.412, 1.357, BRASS, 0.25, 8);
  }
  return k;
}

export function vault(s, p, x, z, half, deep, spring, rise, { open = false } = {}) {
  for (const [width, dx, dz, yaw] of [
    [half, 0, -deep, 0],
    [half, 0, deep, PI],
    [deep, -half, 0, PI / 2],
    [deep, half, 0, -PI / 2],
  ]) {
    s.repeat(
      'Wall rib · ' + [width, rise].join('/'),
      () => {
        const k = new Kit();
        arch(k, 0, 0, 0, width, 0.852 * rise, 0.483, SLATE, 0.639, 14);
        arch(k, 0, 0, 0, width - 0.388, 0.852 * rise - 0.411, 0.171, PALE, 0.236, 14);
        arch(k, 0, 0, 0, width - 0.576, 0.852 * rise - 0.603, 0.067, BRASS, 0.131, 14);
        return k;
      },
      place(p.x + x + dx, p.y + spring, p.z + z + dz, yaw),
      { cut: 0.212, cutaway: nearFace }
    );
  }
  for (const web of open ? [false] : [true, false]) {
    const name = (web ? 'Vault web' : 'Groin ribs') + ' · ' + [half, deep, rise].join('/');
    // A solid roof would take away all the moving slants of sun on the
    // floor. Let the ribs alone cast, like an openwork lantern.
    s.repeat(name, () => vaultCarving(half, deep, rise, web), place(p.x + x, p.y + spring, p.z + z), {
      cut: 0.247,
      cast: !web,
      cutaway: (eye, m) =>
        eye.y > m.elements[13] + rise - 1 && hypot(eye.x - m.elements[12], eye.z - m.elements[14]) < 92,
    });
  }
}
