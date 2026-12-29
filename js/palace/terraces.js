// Flat courts are a chain of little viaducts, with their own foundations.
// The rails stop at the same offsets as the walkable bridge mouths.
import { T, cyl } from '../gfx.js';
import { Kit, lathe, place } from '../props.js';
import { floor } from '../terrace_parts.js';
import { runs } from './bounds.js';
import { BOTH, LEAD, SLATE, ASH, PALE, BRASS, GOLD, stone, arch, frame, rod, bevel, surface, lancet } from './stone.js';

const { PI, abs, ceil, round, min, max } = Math;

function smallRail() {
  const k = new Kit();
  for (const x of [-0.75, 0, 0.75]) {
    k.add(
      lathe(
        [
          [0.132, 0.025],
          [0.138, 0.124],
          [0.067, 0.18],
          [0.098, 0.257],
          [0.058, 0.367],
          [0.075, 0.446],
          [0.123, 0.484],
          [0.123, 0.54],
        ],
        6
      ),
      ASH,
      { p: [x, 0, 0], tex: ['vein'] }
    );
    k.add(cyl(0.09, 0.1, 0.057, 6), BRASS, { p: [x, 0.369, 0] });
    for (const t of BOTH) rod(k, [x, 0.176, 0], [x + t * 0.22, 0.492, 0], 0.029, SLATE, 0.062, 4);
  }
  stone(k, 0, 0.044, 0, 2.25, 0.088, 0.295, LEAD);
  stone(k, 0, 0.555, 0, 2.25, 0.105, 0.277, ASH);
  stone(k, 0, 0.63, 0, 2.25, 0.046, 0.312, BRASS);
  return k;
}
function distantRail() {
  const k = new Kit();
  for (const x of [-0.74, 0, 0.74]) stone(k, x, 0.3, 0, 0.16, 0.57, 0.17, SLATE);
  stone(k, 0, 0.57, 0, 2.25, 0.14, 0.25, ASH);
  return k;
}
function farPost() {
  const k = new Kit();
  stone(k, 0, 0.34, 0, 0.46, 0.68, 0.46, ASH);
  return k;
}
function railPost() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 0.49, 0.16, 0.49, 0.082, SLATE);
  stone(k, 0, 0.38, 0, 0.398, 0.45, 0.398, ASH);
  bevel(k, 0, 0.57, 0, 0.56, 0.11, 0.56, 0.105, BRASS);
  return k;
}
function rail(s, at, a, length) {
  if (length < 0.32) return;
  const n = max(1, round(length / 2.25));
  const span = length / n;
  for (let j = 0; j < n; j++)
    s.repeat('Balusters', smallRail, place(...at(span * (j + 0.5), 0, 0), a, [span / 2.25, 1, 1]), {
      far: distantRail,
      reach: 151,
      cut: 0.122,
      detail: 0.456,
    });
  for (let i = 0; i <= n; i += 3)
    s.repeat('Rail cap', railPost, place(...at(i * span, 0, 0), a), { far: farPost, reach: 155, detail: 0.531 });
  if (n % 3) s.repeat('Rail cap', railPost, place(...at(length, 0, 0), a), { far: farPost, reach: 155, detail: 0.531 });
}

function plainSupport() {
  const k = new Kit();
  stone(k, 0, -23.25, -0.712, 2.12, 40.5, 2.37, SLATE, 0, 'blocks');
  stone(k, 0, -4.991, -0.721, 2.977, 3.196, 2.554, ASH);
  return k;
}
function distantArcade() {
  const k = new Kit();
  arch(k, 0, -13, -0.4, 4, 9, 1.059, SLATE, 1.371, 4);
  return k;
}
function buttress() {
  const k = new Kit();
  for (const [w, h, y] of [
    [2.83, 24, -19.5],
    [1.954, 8.201, -11.56],
    [2.17, 5.829, -6.047],
    [2.9, 2.771, -3.533],
  ]) {
    stone(k, 0, y - h / 2, -0.72, w, h, 2.35, SLATE, 0, 'blocks');
    stone(k, 0, y - h + 0.22, -0.64, w + 0.26, 0.44, 2.8, LEAD);
    stone(k, 0, y - 0.22, -0.675, w + 0.32, 0.33, 2.86, ASH);
  }
  for (const d of BOTH) {
    k.add(cyl(0.24, 0.17, 16, 7, true), ASH, { p: [0.64 * d, -13, 0.53], tex: ['vein'] });
    k.add(cyl(0.31, 0.18, 4.4, 7, true), PALE, { p: [0.64 * d, -5.25, 0.62] });
    for (const y of [-6.48, -11.8, -18]) k.add(cyl(0.32, 0.28, 0.2, 7), BRASS, { p: [0.64 * d, y, 0.545] });
  }
  lancet(k, 0, -9.2, 0.5, 0.35, 4, LEAD, 0.25);
  return k;
}
function arcade() {
  const k = new Kit();
  arch(k, 0, -13, -0.4, 4, 9, 0.9, SLATE, 1.32, 8);
  arch(k, 0, -13, 0.81, 4, 9, 0.237, ASH, 0.24, 7);
  arch(k, 0, -13, 0.89, 3.63, 8.5, 0.119, PALE, 0.13, 7);
  for (const d of BOTH) {
    rod(k, [0, -4, 0.13], [4.96 * d, -10, 0.11], 0.53, LEAD, 0.7, 5);
    rod(k, [0, -4, 0.45], [4.96 * d, -10, 0.49], 0.25, PALE, 0.27, 5);
  }
  return k;
}

// All floors share the world UV grid. A return journey crosses the same
// chipped mortar courses, even where the carpet turns through a right angle.
export function deck(s, p) {
  const { w } = s;
  const rings = [1, 0.988, 0.83].reverse().map(f =>
    p.hull.map(q => {
      const { nx, nz, lo, d } = q;
      return [
        (nx * d + nz * lo) * f,
        (nz * d - nx * lo) * f,
        p.y,
        f > 0.99 ? [0.41, 0.34, 0.32] : f > 0.9 ? [0.84, 0.8, 0.76] : [1.25, 1.22, 1.13],
      ];
    })
  );
  const floorMesh = floor(w, p, s.paving, rings, 11.4, p.y);
  floorMesh.name = p.stop + ' · flagstones';
  const k = new Kit();
  for (const q of p.hull) {
    const { nx, nz, lo, hi, d, angle: a } = q;
    const len = hi - lo;
    const at = (u, y, z) => [nx * (d + z) + nz * u, y, nz * (d + z) - nx * u];
    const world = (u, y, z) => [p.x + nx * (d + z) + nz * u, p.y + y, p.z + nz * (d + z) - nx * u];
    for (const [y, h, t, z, col, band] of [
      [-1.94, 3.65, 2.36, -1.214, SLATE, 'blocks'],
      [-0.26, 0.51, 0.83, -0.22, ASH, 'ashlar'],
      [-0.604, 0.09, 0.51, -0.08, BRASS, 'worn'],
      [-1, 0.21, 0.43, -0.04, LEAD, 'vein'],
      [-2.85, 0.39, 0.68, -0.11, LEAD, 'block'],
      [-3.18, 0.14, 0.81, -0.09, ASH, 'worn'],
      [-3.67, 0.44, 0.84, -0.05, SLATE, 'ashlar'],
    ])
      stone(k, ...at((lo + hi) * 0.5, y, z), len + 0.28, h, t, col, a, band);
    const count = max(1, round(len / 10));
    for (let i = 0; i < count; i++) {
      const pitch = len / count;
      s.repeat('Vault pier', buttress, place(...world(lo + pitch * i, 0, -0.88), a, [min(pitch / 7, 1), 1, 1]), {
        mat: s.piers,
        reach: 221,
        cut: 0.37,
        far: plainSupport,
        detail: 0.453,
        cast: false,
      });
      if (pitch > 5.4)
        s.repeat('Undercroft', arcade, place(...world(lo + pitch * (i + 0.5), 0, -0.8), a, [pitch / 10, 1, 1]), {
          reach: 216,
          far: distantArcade,
          detail: 0.476,
          cast: false,
        });
    }
    for (const [from, to] of runs(p, q, w.lay.B)) {
      const mid = (from + to) * 0.5,
        L = to - from;
      for (const [z, width, c] of [
        [-0.45, 0.84, ASH],
        [-1, 0.19, LEAD],
        [-1.24, 0.065, BRASS],
      ])
        stone(k, ...at(mid, -0.098, z), L, 0.207, width, c, a);
      const start = world(from + 0.11, 0.009, -0.27);
      rail(s, frame(...start, a), a, L - 0.22);
    }
  }
  // The dark underside spans the entire court, including cut corners.
  const plate = surface(
    [0, -3.32, 0, ...rings[2].flatMap(([x, z]) => [x, -3.32, z])],
    p.hull.flatMap((q, i) => [0, ((i + 1) % p.hull.length) + 1, i + 1]),
    [0, 0, ...rings[2].flatMap(([x, z]) => [x / 5, z / 5])]
  );
  k.add(plate, LEAD, { tex: ['ashlar'] });
  s.model(p, 'string courses', k);
}

function spanFloor(s, b, p, k, at, from, to, y, tilt) {
  if (to - from < 0.016) return;
  const dx = b.d[0],
    dz = b.d[1],
    a = Math.atan2(dx, dz);
  const color = [1.28, 1.21, 1.15];
  const V = [],
    U = [],
    C = [];
  const half = b.w;
  for (const d of [from, to])
    for (const i of BOTH) {
      const [x, , z] = at(i * half, y, d);
      V.push(x, y, z);
      U.push(x / 11.4, -z / 11.4);
      C.push(...color);
    }
  const g = surface(V, [0, 2, 1, 2, 3, 1], U);
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  const m = new T.Mesh(g, s.paving);
  m.receiveShadow = true;
  m.name = p.stop + ' · road';
  s.w.g.add(m);
  for (const i of BOTH) {
    const x = half * i;
    if (tilt) {
      // Fill the flat approach with two 8 m runs on each coping. Keep
      // the descending flight and the full riding lane free.
      const count = max(1, round((to - from) / 8)),
        span = (to - from) / count;
      for (let j = 0; j < count; j++) {
        const middle = from + (j + 0.5) * span;
        s.repeat(
          '06 · rail and drapes',
          tilt,
          place(...at(x + i * 0.028, y, middle), a - (i * PI) / 2, [span / 8, 1, 1]),
          { cut: 0.098 }
        );
      }
      stone(k, ...at(x + i * 0.058, y - 0.221, (from + to) / 2), 1.055, 0.414, to - from, ASH, a, 'ashlar');
    } else rail(s, frame(...at(x - i * 0.16, y, from + 0.1), a - PI / 2), a - PI / 2, to - from - 0.2);
    for (const [u, v, w, h, col] of [
      [0.31, -0.053, 0.68, 0.142, ASH],
      [0.89, -0.07, 0.092, 0.174, BRASS],
      [0, -0.374, 0.34, 0.365, LEAD],
      [0.05, -0.642, 0.57, 0.126, BRASS],
    ])
      stone(k, ...at(x - u * i, y + v, (from + to) * 0.5), w, h, to - from, col, a);
  }
  stone(k, ...at(0, y - 1.159, (from + to) * 0.5), 2 * half - 0.03, 2.3, to - from, SLATE, a, 'blocks');
}

// Hold the runner just proud of the stone lips on every stair. The two
// extra bends at a nose are visible when looking up the long central flight.
function fold(path, b, k, at) {
  const start = b.parts[0][2],
    end = b.parts.at(-1)[3];
  if (path[0][1] !== start) path.unshift([0, start - 0.013]);
  if (path.at(-1)[1] !== end) path.push([b.s1 - b.s0, end - 0.013]);
  const silk = [];
  for (let j = 0; j < path.length; j++) {
    const [d, y] = path[j];
    const next = path[j + 1];
    if (!next || Math.abs(next[0] - d) > 1e-5 || next[1] === y) {
      silk.push(path[j]);
      continue;
    }
    const dir = Math.sign(next[1] - y);
    const low = min(y, next[1]),
      top = max(y, next[1]);
    const bend = [
      [d - dir * 0.046, low],
      [d - dir * 0.041, top - 0.033],
      [d - dir * 0.027, top - 0.01],
      [d + dir * 0.008, top],
    ];
    silk.push(...(dir === 1 ? bend : bend.reverse()));
    j++;
    if (top - low < 0.1) continue;
    const z = b.s0 + d - dir * 0.082;
    const pos = x => at(x, low + 0.07, z);
    const half = b.carpet * 0.5;
    rod(k, pos(-half - 0.17), pos(half + 0.17), 0.023, BRASS, 0.023, 7);
    for (const side of BOTH) {
      const tip = side * (half + 0.09);
      rod(k, pos(tip - 0.042), pos(tip + 0.042), 0.046, GOLD, 0.047, 8);
      rod(k, at(tip, low, z), pos(tip), 0.041, BRASS);
    }
  }
  return silk;
}

export function bridge(s, b, tilt) {
  const [dx, dz] = b.d,
    a = Math.atan2(dx, dz);
  const at = frame(b.A[0], 0, b.A[1], a);
  const half = b.w,
    k = new Kit(),
    path = [];
  const from = s.w.lay.P[b.a],
    to = s.w.lay.P[b.b];
  const p = { stop: from.stop + ' – ' + to.stop, x: 0, y: 0, z: 0 };
  for (const [start, end, y0, y1] of b.parts) {
    const dy = y1 - y0;
    if (abs(dy) < 0.01) {
      spanFloor(s, b, p, k, at, start, end, y0, tilt);
      const n = ceil((end - start) * 2.45);
      for (let j = 0; j <= n; j++) path.push([start - b.s0 + ((end - start) * j) / n, y0]);
    } else {
      const steps = round(abs(dy) / 0.16),
        rise = dy / steps,
        pitch = (end - start) / steps;
      for (let i = 0; i < steps; i++) {
        const d = start + pitch * (i + 0.5),
          top = y0 + rise * (i + 0.5),
          h = top - min(y0, y1) + 2;
        stone(k, ...at(0, top - h / 2, d), half * 2, h, pitch + 0.008, ASH, a, 'ashlar');
        stone(k, ...at(0, top - 0.038, d - Math.sign(dy) * pitch * 0.42), half * 2 + 0.016, 0.074, 0.07, PALE, a);
        for (const t of BOTH) {
          stone(k, ...at(t * (half - 0.29), top + 0.093, d), 0.53, 0.19, pitch, SLATE, a);
          stone(k, ...at(t * (half - 0.77), top + 0.003, d), 0.088, 0.018, pitch, GOLD, a);
        }
        path.push([start - b.s0 + pitch * i, top], [start - b.s0 + pitch * (i + 1), top]);
      }
    }
  }
  if (b.carpet) {
    const [x, , z] = at(0, 0, b.s0),
      [u, , v] = at(0, 0, b.s1);
    s.weave(p, x, z, u, v, b.carpet, { path: fold(path, b, k, at), fray: path.length > 12 ? 0.35 : 0 });
  }
  const length = b.s1 - b.s0;
  if (length > 5.5)
    for (const side of BOTH) {
      // Spring both ends from the abutments. A long flight may meet
      // another arch in the wall instead of landing over a pier.
      for (const end of BOTH) {
        const pos = at(side * (b.w - 0.98), min(from.y, to.y), (b.s0 + b.s1) / 2 + end * length * 0.431);
        s.repeat('Vault pier', buttress, place(...pos, a + (side * PI) / 2, [min(1.27, length / 10), 1, 1]));
      }
      s.repeat(
        'Undercroft',
        arcade,
        place(...at(side * (b.w - 0.98), min(from.y, to.y) + 1.78, (b.s0 + b.s1) / 2), a + (side * PI) / 2, [
          length / 9.9,
          1,
          1,
        ]),
        { reach: 216, cast: false, far: distantArcade, detail: 0.476 }
      );
    }
  s.model(p, 'crossing', k);
}
