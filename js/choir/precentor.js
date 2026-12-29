// 04. The conductor's balcony. The ribs open like an outsized brass
// fan on one pivot, higher on the treble side. The beat has its own slot.
import { T, cyl } from '../gfx.js';
import { BOTH, INK, SLATE, BRASS, GOLD, WOOD, stone, rib, arch, rod } from './stone.js';
import { cap, shaft, ogive } from './architecture.js';
import { lightBay, rank, plinth, panels, COBALT, TIN, COPPER } from './carving.js';
import { chain, gear } from './mechanism.js';
import { thurible } from './casing.js';

const { sin, cos } = Math;

function crown(K, G) {
  const p = (a, r, z = 0) => [sin(a) * r, 1.9 + cos(a) * r, z];
  for (const [r, a, b] of [
    [5.29, -1.54, 1.54],
    [7.73, -1.43, 1.51],
    [9.81, -0.64, 1.44],
  ]) {
    const path = Array.from({ length: 44 }, (_, i) => p(a + ((b - a) * i) / 43, r, -0.22));
    rib(K, path, 0.156, BRASS, 0.18);
    rib(
      K,
      path.map(([x, y, z]) => [x, y + 0.051, z + 0.136]),
      0.054,
      GOLD
    );
  }
  for (let i = -10; i <= 10; i++) {
    const a = i * 0.148,
      l = (i < 0 ? 9.17 : 11.02) + (i % 3 === 0 ? 1.67 : i % 2 === 0 ? 0.67 : 0);
    const r = i % 3 === 0 ? 0.16 : 0.098;
    rod(K, p(a, 1.2), p(a, l - 0.34), r + 0.049, BRASS, r, 8);
    rod(K, p(a, 3.76, r), p(a, l - 0.48, r), 0.056, GOLD, 0.027, 5);
    for (const d of [5.27, 7.77, l - 0.91]) K.add(cyl(r * 1.39, r * 1.45, 0.139, 8), GOLD, { p: p(a, d), r: [0, 0, -a] });
    K.add(new T.OctahedronGeometry(1), GOLD, { p: p(a, l - 0.07), r: [0, 0, -a], s: [r * 1.47, 0.97, r * 1.42] });
  }
  // The narrow light is set back between two ranks. Its lower panels
  // are dark behind the conductor and the tip of the moving baton.
  plinth(K, 0, 0, 0.44, 4.37, 0.46, 2.18, 0.59, SLATE);
  stone(K, 0, 2.61, 0.41, 3.85, 4.49, 0.63, INK, 0, 'ashlar');
  lightBay(K, G, 0, 4.31, 0.53, 2.87, 4.34, COBALT);
  for (const s of BOTH) {
    const u = s * 1.93;
    shaft(K, u, 0, 0.77, 6.55, 0.25);
    cap(K, u, 6.49, 0.77, 0.29);
    // The shorter, darker pipes in front act as the teeth of the fan.
    rank(K, 3.29 * s, 1.23, 1.42, 2.48, 8, t => 3.88 + s * t * 1.07, TIN);
    panels(K, 3.36 * s, 0.17, 1.64, 2.66, 1.61, 4);
    plinth(K, s * 5.91, 0, 0.03, 7.01, 0.69, 1.78, 0.17, WOOD);
    plinth(K, s * 5.91, 0.69, 0.03, 7.13, 0.119, 1.81, 0.18, GOLD);
  }
  ogive(K, 0, 6.49, 0.74, 1.94, 2.67, 0.23);
  arch(K, 0, 2.03, 0.78, 1.59, 2.1, 0.092, BRASS);
  for (const s of BOTH) stone(K, s * 1.59, 1.21, 0.79, 0.16, 1.89, 0.2, BRASS);
  gear(K, 0, 2.11, 0.89, 1.17, 24);
}

function loft(c, { x, y, z }) {
  c.mount(x, y, z - 1.22, 0, 1, crown);
  for (const s of BOTH) {
    for (const i of [0, 1]) {
      const u = (3.47 + i * 3.65) * s;
      c.put('Pipes', x + u, y + 0.78, z - 1.08, 0, 1.3, 1.21);
      c.solid(x + u - 0.72, y, z - 1.14, 0.99);
      c.solid(x + u + 0.72, y, z - 1.14, 0.99);
    }
    c.solid(x + 3.34 * s, y, z + 0.37, 1.36);
    c.solid(x + 1.45 * s, y, z - 0.61, 1.15);
    c.put('Spire', x + 9.22 * s, y, z + 0.41, 0);
    c.solid(x + 9.22 * s, y, z + 0.41, 0.63);
    c.put('Bellows', x + 6.58 * s, y, z + 1.13, -s * 0.02, 1.34);
    c.solid(x + 6.58 * s, y, z + 1.12, 1.13);
    c.solid(x + 5.09 * s, y, z + 1.13, 0.38);
    c.solid(x + 8.31 * s, y, z + 1.37, 0.65);
    c.put('Balcony', x + 5.76 * s, y - 0.25, z + 5.05, 0, 1.2, 1.21);
    c.mount(x + s * 6.7, y, z + 1.13, 0, 1, K => {
      for (const u of BOTH) {
        stone(K, u * 1.61, 0.98, 0, 0.41, 1.96, 0.55, WOOD, 0, 'plank');
        rod(K, [u * 1.61, 1.83, 0.03], [u * 1.61, 3.39, 0.03], 0.07, BRASS);
      }
      chain(K, [-1.61, 3.37, 0.03], [1.61, 3.37, 0.03], 0.49);
      gear(K, s * 1.62, 1.61, 0.46, 0.87, 16, COPPER);
    });
    thurible(c, x + 6.7 * s, y + 2.87, z + 1.16, 0.75, 0.62);
  }
  c.solid(x, y, z - 0.44, 1.2);
  c.furniture('Lectern', x - 2.78, y, z + 3.14, 0.19, 1.1);
  c.furniture('Beat', x + 2.65, y, z + 3.04, -0.08, 1.2);
  c.lantern(x - 6.49, y, z + 3.97, 0.72);
  c.lantern(x + 6.49, y, z + 3.97, 0.72);
}

export function precentor(c, p) {
  if (!p.boss) return loft(c, p);
  const { x, y, z } = p;
  c.medallion(p, 12.58, 'beat');
  for (const s of BOTH) {
    // Low choir screens recede in an arc behind the playing field.
    for (let i = 0; i < 3; i++) {
      const a = s * (0.55 + i * 0.23);
      c.put('Lancet', x + 18.96 * sin(a), y - 0.21, z - 18.96 * cos(a), -a, 0.96 + i * 0.12, 1.08);
    }
    c.furniture('Censer', x + s * 11.41, y, z - 13.7);
    c.furniture('Pew', x + s * 13.85, y, z - 11.14, -s * 0.86);
    c.put('Flowers', x + s * 13.63, y + 0.53, z - 13.94, -s * 0.78);
    c.lantern(x + s * 7.02, y, z - 16.5, 0.84);
    c.put('Folio', x + s * 10.84, y, z - 12.93, -s * 0.56);
  }
}
