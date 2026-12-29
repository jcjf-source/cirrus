// 10. A west-facing spur, turned away from the ruby window. Here the
// same lead and glass leave the wall entirely, stretching above the drop.
import { T, tor } from '../gfx.js';
import { BOTH, SLATE, INK, PALE, LEAD, BRASS, GOLD, WOOD, rod, stone, frame, arch, rib } from './stone.js';
import { shaft, cap, ogive } from './architecture.js';
import { plinth, foil, jewel, COBALT, rank } from './carving.js';
import { chain } from './mechanism.js';

const { PI, sin } = Math;
const yaw = PI / 2;

// Each flight feather has its own bend, broken planes on either side of
// the midrib and a pointed outer pane. Fan them out in depth as well as
// elevation so the wing still has a profile seen from the service side.
function quill(K, G, a, b, width, number) {
  const [dx, dy, dz] = b.map((v, i) => v - a[i]),
    length = Math.hypot(dx, dy);
  function point(t, side) {
    const v = width * side - 0.19 * sin(PI * t);
    return [
      a[0] + dx * t - (dy * v) / length,
      a[1] + dy * t + (dx * v) / length,
      a[2] + dz * t + (0.55 - 0.22 * Math.abs(side)) * sin(PI * t),
    ];
  }
  const spine = [
    [0, 0],
    [0.38, 0],
    [0.65, 0],
    [0.84, 0],
    [1, 0],
  ].map(p => point(...p));
  rib(K, spine, 0.044, BRASS, 0.064, 5);
  const tints = [0xffb769, 0xc53c59, 0xa22a59, 0x3e479d];
  for (const s of BOTH) {
    const points = [
      [0, 0],
      [0.28, 0.86],
      [0.56, 1],
      [0.75, 0.68],
      [1, 0],
    ].map(([t, v]) => point(t, v * s));
    for (let i = 0; i < 4; i++) {
      const path = [points[i], points[i + 1]];
      if (i < 3) path.push(spine[i + 1]);
      if (i > 0) path.push(spine[i]);
      const ruby = (i + number) % 3 === 0 && s < 0;
      jewel(G, path, ruby ? 0xe55568 : tints[i], 0.063);
      if (i) rod(K, points[i], spine[i], 0.04, LEAD, 0.03, 5);
    }
    rib(K, points, 0.071, LEAD, 0.079, 5);
  }
}

// Only the left pinion survives. On the right, the ragged remains expose
// the truss and the sockets which would have held its matching vanes.
function wing(K, G, s) {
  const at = (u, h, v) => [s * u, h, v];
  const rail = [
    [4.7, -1.8, 1],
    [5.58, 0.1, 1.13],
    [6.11, 1.9, 1.37],
    [6.42, 3.14, 1.66],
    [6.89, 4.37, 1.83],
    [7.77, 5.58, 2.01],
    [9.24, 6.51, 2.43],
  ];
  const bar = rail.map(p => at(...p));
  rib(K, bar, 0.297, BRASS, 0.32, 8);
  for (const t of BOTH)
    rib(
      K,
      bar.map(([u, v, z]) => [u, v, z + t * 0.297]),
      0.061,
      GOLD,
      0.07,
      5
    );
  const tips = [
    [16.42, 11.49],
    [15.68, 9.02],
    [15.44, 6.9],
    [14.38, 4.91],
    [13.42, 3.02],
    [13.53, 0.84],
    [11.92, -0.37],
    [10.56, -1.91],
    [8.92, -3.7],
    [7.12, -4.25],
  ];
  for (const [i, [x, y]] of tips.entries()) {
    const root = bar[Math.max(1, 5 - Math.floor(i / 2))],
      b = at(x, y, 2.5 + sin(i * 0.31) * 2);
    const a = root.map((v, j) => v + (j === 1 && i % 2 ? -0.54 : 0));
    if (s < 0) quill(K, G, a, b, i < 6 ? 0.77 : 0.59, i);
    else if (i === 4 || i === 7 || i === 8) {
      const d = b.map((v, j) => a[j] + (v - a[j]) * (i === 4 ? 0.71 : 0.47));
      quill(K, G, a, d, 0.52, i);
    } else {
      const end = b.map((v, j) => a[j] + (v - a[j]) * (i === 1 ? 0.38 : 0.18));
      rod(K, a, end, 0.12, BRASS, 0.056);
      jewel(G, [a, end, [end[0] - 0.21, end[1] - 0.31, end[2] + 0.19]], COBALT[i % 4]);
    }
  }
  for (const j of [2, 4, 5]) {
    const [x, y, z] = bar[j];
    K.add(tor(0.36, 0.082, 12), GOLD, { p: [x, y, z + 0.29] });
    G.add(new T.OctahedronGeometry(0.267), 0xad3f67, { p: [x, y, z + 0.32] });
    rod(K, [x, y, z], at(6.61, y * 0.71, -0.73), 0.142, BRASS, 0.23, 8);
  }
}

function triptych(c, { x, y, z }) {
  const local = frame(x, y, z, yaw);
  for (const i of [-1, 0, 1]) {
    const x0 = i * 4.4,
      h = i ? 0.67 : 1.62;
    c.mount(...local(x0, 0, -1.28), yaw, 1, (K, G) => {
      plinth(K, 0, 0, 0, 4.36, h - 0.17, 2.06, 0.21, INK);
      plinth(K, 0, h - 0.17, 0, 4.36, 0.17, 2.18, 0.2, PALE);
      stone(K, 0, h - 0.21, 0, 4.36, 0.062, 2.18, GOLD);
      for (let j = -1; j <= 1; j++) arch(K, j * 1.33, 0.16, 1.048, 0.59, h - 0.44, 0.037, BRASS);
      const shoulder = i ? 4.3 : 6.01;
      ogive(K, 0, shoulder, -0.34, 2.2, 2.97, 0.219);
      foil(K, G, 0, shoulder + 1.18, -0.32, 0.95, COBALT, 6);
      for (const s of BOTH) {
        arch(K, s * 1.055, shoulder - 0.48, -0.29, 1.06, 1.49, 0.102, BRASS);
        rod(K, [s * 2.17, shoulder, -0.31], [s * 0.93, shoulder + 1.18, -0.31], 0.056, GOLD);
      }
    });
    c.furniture('Frames', ...local(x0, h, -1.28), yaw);
    for (const d of [-1.31, 0, 1.31]) c.solid(...local(x0 + d, 0, -1.28), 1.07);
  }
  c.mount(x, y, z, yaw, 1, (K, G) => {
    for (const s of BOTH) {
      for (const u of [2.2, 6.6]) {
        const h = u > 3 ? 4.89 : 6.17;
        shaft(K, u * s, 0, -1.59, h, 0.33);
        cap(K, u * s, h, -1.59, 0.36);
      }
      rank(K, s * 5.87, 0.69, -0.59, 1.21, 5, v => 2.21 + 0.73 * v * s);
      wing(K, G, s);
      if (s < 0)
        c.light.window(local(-10.3, 6.22, 2.78), local(-4.6, -1.44, 23.44), 5.1, 1.2, {
          g: G,
          x: -11.07,
          y: 5.29,
          width: 11.71,
          height: 13.26,
        });
      ogive(K, s * 6.8, -5.14, 0, 2.16, 3.56, 0.24);
      rod(K, [s * 5.09, -3.8, 0], [s * 8.65, -0.46, 1.63], 0.19, SLATE, 0.29);
      chain(K, [s * 6.61, 4.59, -1.47], [s * 9.2, 6.49, 2.4], 0.79);
    }
  });
  for (const s of BOTH) {
    c.put('Flowers', ...local(s * 7.75, 0.61, 3.84), yaw + s * 0.72, 1.44);
    c.lantern(...local(s * 7.81, 0, 1.14), 0.94);
    c.solid(...local(s * 6.07, 0, 1.4), 0.62);
    c.solid(...local(s * 6.84, 0, 2.38), 0.41);
    c.solid(...local(s * 8.06, 0, 2.64), 0.61);
    c.furniture('Shard', ...local(s * 5.23, 0.03, 2.97), yaw - s * 0.92, 1.2);
  }
  for (const [u, v, a] of [
    [-4.11, 1.32, 0.55],
    [2.71, 2.94, -0.28],
    [4.44, 1.3, -0.58],
  ]) {
    c.put('Mirror', ...local(u, 0, v), yaw + a);
    c.solid(...local(u, 0, v), 0.89);
  }
  c.w.halos.push([...local(-9, 4.82, 3.55), 5.1, 0xe04a81]);
}

function passage(c, { x, y, z }) {
  // A low light picks out the unmarked turn under the west choir screen.
  c.lantern(x - 2.53, y, z + 15.61, 0.82);
  for (const s of BOTH) {
    c.lantern(x + s * 2.61, y, z - 6.42, 0.94);
    c.put('Flowers', x + s * 3.13, y + 0.63, z + 5.83, (-s * PI) / 2, 1.29);
  }
  c.mount(x - 2.61, y, z + 6.13, PI / 2, 1, (K, G) => {
    stone(K, 0, 0.54, 0, 3.53, 0.15, 1.08, WOOD, 0, 'plank');
    for (const s of BOTH) {
      stone(K, s * 1.37, 0.24, 0, 0.25, 0.5, 0.97, BRASS);
      const path = [
        [0, 0.61, 0],
        [s * 1.37, 0.68, -0.31],
        [s * (s < 0 ? 1.12 : 0.61), s < 0 ? 2.84 : 2.28, -0.14],
      ];
      jewel(G, path, s > 0 ? 0x663a7c : 0x424993);
      rib(K, [...path, path[0]], 0.042, LEAD);
    }
  });
  for (let i = -1; i <= 1; i++) c.solid(x - 2.61, y, z + 6.13 + i * 1.25, 0.63);
  c.put('Tools', x - 2.59, y + 0.62, z + 5.17, PI / 2);
}

export function glassSoloist(c, p) {
  if (p.role === 'passage') return passage(c, p);
  if (p.role === 'mirrors') return triptych(c, p);
  const { x, y, z } = p,
    local = frame(x, y, z, yaw);
  c.medallion(p, 11.9, 'glass');
  for (const s of BOTH) {
    for (const [u, v] of [
      [12.3, -12.93],
      [7.46, -16.29],
      [17.85, 0.04],
    ])
      c.lantern(...local(u * s, 0, v), 0.86);
    c.furniture('Censer', ...local(s * 15.54, 0, -8.45), yaw);
    c.put('Flowers', ...local(s * 9.63, 0.38, -15.95), yaw + s * 2.61);
  }
}
