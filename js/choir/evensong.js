// 09. Evensong. The only complete view of the instrument's broken rose.
// Its support is hollow: turn the corner and walk behind the wheel.
import { T, TAU, tor } from '../gfx.js';
import { BOTH, LEAD, INK, SLATE, PALE, BRASS, GOLD, stone, rod, rib, arch } from './stone.js';
import { cap, shaft, ogive } from './architecture.js';
import { jewel, plinth, rank, foil, COBALT, RUBY, TIN } from './carving.js';
import { thurible } from './casing.js';

const { sin, cos, PI } = Math;
const seat = 1.36;
const hub = seat + 2 * 5.06;

// Follow the old carving, including the broken upper right sector. The
// pieces of blue glass sit inside the individual leaded petals. A bare
// tooth on each fractured edge is visible against the sky.
function tracery(k, g) {
  const at = (a, r, d, z = 0.41) => [r * sin(a) + d * cos(a), hub + r * cos(a) - d * sin(a), z];
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    const bead = (r, d) => at(a, r, d);
    const petal = [
      [1.43, 0],
      [2.08, -0.31],
      [2.74, -0.3],
      [3.18, 0],
      [2.74, 0.3],
      [2.08, 0.31],
    ].map(([r, d]) => bead(r, d));
    jewel(g, petal, i % 3 === 0 ? 0x4269cd : 0x5336a3);
    rib(k, [...petal, petal[0]], 0.045, BRASS, 0.071, 5);
    for (const s of BOTH) {
      const leaf = [
        [2.79, 0.43],
        [3.27, 0.52],
        [3.71, 0.41],
        [3.82, 0.12],
        [3.18, 0.28],
      ].map(([r, d]) => bead(r, d * s));
      jewel(g, leaf, i % 3 === 1 ? 0x992277 : 0xbe2546);
    }
    k.add(new T.OctahedronGeometry(0.118), GOLD, { p: at(a + PI / 12, 4.24, 0, 0.89) });
    if (i === 1 || i === 2) continue;
    for (let j = 0; j < 4; j++) {
      const u = (j * PI) / 2;
      const path = [
        [0.11, 0],
        [0.33, -0.17],
        [0.57, 0],
        [0.33, 0.17],
      ].map(([r, d]) => at(a, 5.3 + r * cos(u) - d * sin(u), r * sin(u) + d * cos(u), 0.4));
      rib(k, [...path, path[0]], 0.049, LEAD, 0.066, 4);
      jewel(g, path, j === 1 ? 0xe03c4c : 0xad233f);
    }
    k.add(new T.OctahedronGeometry(0.112), GOLD, { p: bead(5.3, 0) });
  }
  for (const s of BOTH) {
    // Return the edge beads on both faces, stopping short of the break.
    const path = Array.from({ length: 61 }, (_, i) => at(1.245 + ((TAU - 0.78) * i) / 60, 6.42, 0, s * 0.81));
    rib(k, path, 0.059, GOLD, 0.067);
    k.add(tor(4.23, 0.057, 56), BRASS, { p: [0, hub, s * 0.895] });
    k.add(tor(1.18, 0.092, 24), GOLD, { p: [0, hub, s * 1.04] });
  }
  foil(k, g, 0, hub, 0.63, 0.82, RUBY, 6);
  g.add(new T.OctahedronGeometry(0.37), 0xffdf98, { p: [0, hub, 0.91] });
}

// Two levels of flying arches carry the thrust down to the outer piers.
// The middle is left open all the way from the sky to the underside.
function brace(c, x, y, z, s) {
  c.mount(x, y, z, 0, 1, (K, G) => {
    for (const [a, h, r] of [
      [6.18, 8.8, 0.62],
      [9.21, 6.47, 0.52],
      [13.04, 5.14, 0.47],
    ]) {
      const u = a * s;
      stone(K, u, -4.43, 0, 2.08 * r, 9.17, 3.1 * r, INK, 0, 'blocks');
      shaft(K, u, 0, 0, h, r);
      cap(K, u, h, 0, r);
      for (const v of [-h * 0.7, -1.3]) {
        stone(K, u, v, 0, r * 2.6, 0.34, r * 3.4, SLATE);
        stone(K, u, v + 0.16, 0, r * 2.73, 0.076, r * 3.62, GOLD);
      }
    }
    for (let j = 0; j < 2; j++) {
      const off = j * 0.48;
      const lower = [
        [13, 1],
        [12.71, 2.12],
        [12.03, 3.17],
        [10.96, 4.32],
        [9.21, 5.45],
        [8.65, 6.18],
        [7.61, 6.81],
        [6.23, 7.19],
      ];
      const upper = [
        [13, 4],
        [12.33, 5.46],
        [11.44, 6.68],
        [9.93, 7.93],
        [8.16, 9.36],
        [6.38, 10.44],
      ];
      for (const points of [upper, lower]) {
        const curve = points.map(([u, v]) => [s * u, v + off, 0]);
        rib(K, curve, j ? 0.095 : 0.284, j ? PALE : SLATE, j ? 0.24 : 0.43, 8);
        if (!j)
          for (const t of BOTH)
            rib(
              K,
              curve.map(([u, v]) => [u, v + 0.032, t * 0.434]),
              0.064,
              GOLD,
              0.04,
              4
            );
      }
    }
    for (const t of BOTH) {
      const u = s * (10.81 + t * 0.58);
      rod(K, [u, 5.91, 0], [u, 7.63 - t * 0.59, 0], 0.071, GOLD);
      rod(K, [u, 5.19, 0], [u, 4.42 - t * 0.44, 0], 0.083, BRASS);
    }
    // Crane arms and a stay for the two hanging lamps.
    rod(K, [s * 9.17, 7.48, -0.13], [s * 9.17, 7.48, 1.18], 0.092, BRASS);
    rod(K, [s * 9.17, 6.41, 0.11], [s * 9.17, 7.48, 1.06], 0.064, GOLD);
    foil(K, G, s * 10.81, 5.55, 0, 0.68, COBALT, 5);
    arch(K, s * 9.33, -5.98, 0, 3.44, 4.91, 0.29, SLATE, 0.74);
    rod(K, [13.01 * s, -1.25, 0.04], [8.8 * s, -5.8, -0.03], 0.24, BRASS, 0.17);
  });
  c.put('Spire', x + s * 9.22, y + 2.93, z - 0.28, 0);
  c.put('Spire', x + s * 13.05, y + 2.11, z - 0.32, 0);
  c.put('Flowers', x + s * 9.17, y + 1.56, z + 0.81, 0, 1.33);
}

// An aisle flanks either end of the speaking pipes. On the opposite
// side of the screen the galleries are joined by a service rail.
function cradle(c, { x, y, z }) {
  c.put('Rose', x, y + seat, z, 0, 2);
  c.mount(x, y, z, 0, 1, (K, G) => {
    tracery(K, G);
    for (const s of BOTH) {
      const u = 5.33 * s;
      for (const [h, H, w, d, t] of [
        [0, 0.32, 4.21, 3.42, SLATE],
        [0.32, 0.81, 3.83, 3.12, INK],
        [1.13, 0.14, 4.04, 3.32, PALE],
        [1.27, 0.09, 4.05, 3.36, GOLD],
      ])
        plinth(K, u, h, 0, w, H, d, 0.34, t);
      rank(K, s * 5.45, 1.48, 1.21, 2.26, 7, t => 2.54 + (1 + t * s) * 1.64, TIN);
      // The chancel arches and the narrow gallery at the back.
      for (const u of [2.45, 6.38]) shaft(K, s * u, 0, -1.38, 3.19, 0.38);
      ogive(K, s * 4.42, 2.91, -1.38, 1.96, 2.74, 0.23);
      stone(K, s * 4.22, 5.43, -1.4, 4.48, 0.27, 1.22, SLATE, 0, 'aged');
      stone(K, s * 4.22, 5.61, -1.4, 4.58, 0.12, 1.24, GOLD);
      for (let i = -4; i <= 4; i++) stone(K, s * 4.22 + i * 0.47, 6.14, -1.94, 0.11, 1.1, 0.17, PALE);
      stone(K, s * 4.22, 6.65, -1.94, 4.53, 0.13, 0.2, BRASS);
    }
    ogive(K, 0, 2.81, -1.44, 2.45, 3.65, 0.31);
  });
  for (const s of BOTH) {
    brace(c, x, y, z, s);
    for (const i of [4.48, 6.31]) for (const d of [-0.63, 0.63]) c.solid(x + i * s, y, z + d, 1.17);
    for (const u of [2.45, 6.38]) c.solid(x + u * s, y, z - 1.38, 0.55);
    c.solid(x + 9.21 * s, y, z, 0.77);
    c.solid(x + 9.17 * s, y, z + 0.81, 0.68);
    thurible(c, x + s * 9.17, y + 7.48, z + 1.13, 3.68, 0.85);
  }
  c.furniture('Voices', x, y, z + 1.86, 0, 1.3);
  c.furniture('Thrones', x, y, z + 3.78, 0, 1.1);
  c.light.window([x, y + hub, z + 0.54], [x - 2.8, y - 1.44, z + 24], 5.13, 1.3);
  c.w.halos.push([x, y + hub, z + 1.12, 15.3, 0xdf3759]);
  c.w.halos.push([x, y + hub, z + 1.21, 4.6, 0xffb356]);
}

export function evensong(c, p) {
  if (!p.boss) return cradle(c, p);
  const { x, y, z } = p;
  c.medallion(p, 13.43, 'rose');
  for (const s of BOTH) {
    for (const [a, d] of [
      [9.52, 14.91],
      [14.81, 9.51],
    ])
      c.furniture('Censer', x + s * a, y, z - d, 0);
    c.put('Lancet', x + s * 15.11, y, z - 10.12, -s * 0.98, 1);
    c.put('Lancet', x + s * 12.08, y, z - 13.1, -s * 0.78, 1);
    c.put('Pipes', x + s * 10.17, y, z - 16.16, -s * 0.57, 1.5);
    c.lantern(x + s * 7.24, y, z - 16.39, 0.93);
  }
}
