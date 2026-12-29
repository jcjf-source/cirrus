// 01. Stand on the prow of the wind chest. The two ducts disappear beneath
// the pipes on opposite sides of the same hollow case, one for each branch.
import { T, cyl, tor } from '../gfx.js';
import { BOTH, INK, SLATE, PALE, GOLD, BRASS, WOOD, stone, rod, arch, rib } from './stone.js';
import { plinth, rank, pipe, panels, COPPER, TIN, lightBay, foil, COBALT, strip } from './carving.js';
import { rotor } from './mechanism.js';
import { cap, ogive, shaft } from './architecture.js';
import { caseRow, thurible } from './casing.js';

const { PI, sin, cos } = Math;

// The two scoops turn in opposite directions on the same breath. A
// swept blade catches the light along its leading seam. The hub and the
// inside edge of the brass grille both clear the moving tips.
function intake(c, x, y, z, side) {
  const speed = t => side * (0.42 * t - 0.23 * sin(1.52 * t));
  rotor(c, x, y, z, 0, 'z', speed, K => {
    for (let i = 0; i < 7; i++) {
      const edge = (u, v, d) => {
        const a = side * ((2 * PI * i) / 7 + v);
        return [u * sin(a), u * cos(a), d];
      };
      const front = [edge(0.118, 0, 0.024), edge(0.287, 0.114, 0.041), edge(0.472, 0.305, 0.036)];
      const back = [edge(0.118, -0.23, -0.015), edge(0.29, -0.31, -0.068), edge(0.473, -0.28, -0.09)];
      strip(K, front, back, COPPER);
      for (let j = 1; j < front.length; j++) rod(K, front[j - 1], front[j], 0.026, GOLD, 0.019, 5);
    }
    K.add(cyl(0.148, 0.148, 0.13, 12), BRASS, { p: [0, 0, -0.01], r: [PI / 2, 0, 0] });
    K.add(tor(0.118, 0.022, 14), GOLD, { p: [0, 0, 0.054] });
  });
}

function chest(c, x, y, z) {
  c.mount(x, y, z, 0, 1, (K, G) => {
    plinth(K, 0, 0, -2.33, 8.4, 0.27, 4.66, 1.65, SLATE);
    plinth(K, 0, 0.27, -2.44, 8, 0.14, 4.36, 1.68, GOLD);
    plinth(K, 0, 0.41, -2.58, 7.88, 1.76, 4.48, 1.63, INK);
    plinth(K, 0, 2.17, -2.44, 8.33, 0.22, 4.74, 1.66, PALE);
    plinth(K, 0, 2.39, -2.5, 8.18, 0.1, 4.66, 1.6, BRASS);
    panels(K, 0, 0.5, -0.52, 4.38, 1.5, 6);
    stone(K, 0, 3.37, -4.01, 7.82, 1.86, 0.35, WOOD, 0, 'plank');
    stone(K, 0, 4.41, -5.19, 8.26, 0.34, 3.18, SLATE, 0, 'ashlar');
    // Inside the unboarded back are the pallets and their lifting rods.
    for (let i = -7; i <= 7; i++) {
      const x = i * 0.45;
      rod(K, [x, 0.12, -5.61], [x, 4.31, -5.61], 0.047, BRASS, 0.03);
      stone(K, x, 1.72 + (i % 2) * 0.09, -5.74, 0.31, 0.13, 1.16, WOOD, 0, 'plank');
    }
    for (const s of BOTH) {
      shaft(K, 3.7 * s, 0, -6.4, 4.34, 0.31);
      shaft(K, 3.7 * s, 2.48, -3.78, 1.95, 0.23);
      stone(K, 3.7 * s, 1.26, -4.86, 0.39, 2.48, 2.71, SLATE, 0, 'blocks');
      // The sockets lie 3.8 m off centre, at 1.1 m, 2.2 m behind the nose.
      pipe(
        K,
        [
          [s * 3.8, 1.1, -2.2],
          [s * 4.54, 1.1, -2.2],
          [s * 5.3, 1.1, -2.63],
          [s * 5.74, 1.1, -3.42],
          [s * 5.74, 1.1, -4.13],
          [s * 5.74, 1.69, -4.83],
          [s * 5.74, 2.23, -4.83],
        ],
        0.35
      );
      const u = s * 2.03;
      const face = dz => [u, 1.34, dz],
        r = [PI / 2, 0, 0];
      K.add(cyl(0.63, 0.63, 0.241, 24), INK, { p: face(-0.223), r });
      for (const rim of [0.68, 0.553]) K.add(tor(rim, rim * 0.089, 24), GOLD, { p: face(-0.016) });
      for (let i = 0; i < 12; i++) {
        const a = (PI * i) / 6;
        K.add(cyl(0.025, 0.035, 0.05, 6), COPPER, { p: [u + 0.616 * sin(a), 1.34 + 0.616 * cos(a), 0.016], r });
      }
      K.add(cyl(0.067, 0.091, 0.254, 8), GOLD, { p: face(-0.021), r });
      // A stepped rank on each side. The centre is deliberately lower
      // so the summit can be glimpsed across the open centre of the climb.
      rank(K, s * 2.54, 2.46, -3.17, 2.42, 7, u => 3.48 + (1 + u * s) * 1.8, TIN);
      shaft(K, s * 4.07, 0, -4.48, 6.84, 0.34);
      cap(K, s * 4.07, 6.83, -4.48, 0.43);
      arch(K, s * 5.84, 3.33, -4.82, 1.84, 2.97, 0.22, SLATE, 0.42);
    }
    // A smaller glowing light above the valves, in front of the flues.
    // The taller, open aperture behind it frames the real rose at the crest.
    lightBay(K, G, 0, 2.56, -1.36, 2.3, 5.64, [0x361839, 0x752345, 0xba3c48, 0x502756, 0xd67952]);
    c.light.window([x, y + 5.6, z - 1.22], [x + 1.91, y, z + 5.16], 2.18, 1.16, {
      g: G,
      x: 0,
      y: 5.38,
      width: 2.65,
      height: 5.87,
    });
    for (const s of BOTH) {
      shaft(K, s * 1.54, 2.47, -1.41, 4.53, 0.21);
      cap(K, s * 1.54, 7, -1.41, 0.22);
    }
    ogive(K, 0, 6.56, -1.42, 1.54, 2.11, 0.23);
    cap(K, 0, 8.68, -1.42, 0.14);
    for (const s of BOTH) {
      const a = 3.64 * s;
      shaft(K, a, 4.55, -5.66, 7.42, 0.49);
      cap(K, a, 11.99, -5.66, 0.49);
      shaft(K, 8.16 * s, 0, -5.71, 8.65, 0.42);
      cap(K, 8.16 * s, 8.65, -5.71, 0.43);
      // Joined soaring treble ranks and the longer sixteen-foot bass pipes.
      stone(K, s * 6, 4.82, -6.74, 4.76, 0.61, 1.92, SLATE, 0, 'ashlar');
      stone(K, s * 6, 5.17, -6.74, 4.83, 0.12, 1.99, GOLD);
      rank(K, 5.79 * s, 5.22, -6.81, 3.92, 8, u => 8.21 - 2.86 * s * u, TIN);
      for (let i = 0; i < 2; i++) {
        const path = [
          [8.2, 6.71],
          [7.94, 7.97],
          [7.49, 8.92],
          [6.8, 9.69],
          [5.93, 10.39],
          [4.94, 10.94],
          [3.65, 11.32],
        ].map(([x, y]) => [x * s, y - i * 0.94, -5.71]);
        rib(K, path, 0.18, SLATE, 0.26);
        rib(
          K,
          path.map(([x, y, z]) => [x, y + 0.06, z + 0.247]),
          0.05,
          GOLD
        );
      }
    }
    ogive(K, 0, 11.66, -5.68, 3.67, 5.64, 0.46);
    arch(K, 0, 11.66, -5, 3.55, 5.53, 0.086, GOLD);
    arch(K, 0, 11.66, -5.67, 3.09, 4.83, 0.11, BRASS, 0.12);
    foil(K, G, 0, 14.52, -5.62, 1.06, COBALT, 8);
    for (const s of BOTH)
      rib(
        K,
        [
          [s * 0.82, 15.08, -5.63],
          [s * 1.21, 14.86, -5.63],
          [s * 1.5, 14.36, -5.63],
          [s * 1.66, 13.64, -5.63],
          [s * 1.94, 13.26, -5.63],
          [s * 2.81, 13.27, -5.63],
        ],
        0.077,
        BRASS
      );
    rod(K, [0, 15.47, -5.64], [0, 16.94, -5.64], 0.091, GOLD);
    cap(K, 0, 17.29, -5.66, 0.31);
    for (const r of [0.49, 0.38]) K.add(tor(r, 0.048, 18), COPPER, { p: [0, 1.21, -0.02] });
    K.add(new T.OctahedronGeometry(0.25), GOLD, { p: [0, 1.21, 0.06] });
  });
  for (const s of BOTH) {
    intake(c, x + s * 2.03, y + 1.34, z, s);
    const X = x + s * 5.81,
      Z = z - 5.03;
    plinth(c.k, X, y, Z, 3.81, 2.04, 2.51, 0.24, INK);
    plinth(c.k, X, y + 2.04, Z, 3.92, 0.23, 2.56, 0.2, GOLD);
    c.put('Pipes', X, y + 2.27, Z, 0, 1.2);
    c.put('Bellows', X, y + 0.28, Z + 1.35, -s * 0.17, 0.92);
    for (const u of [-1, 0, 1]) c.solid(X + s * u * 1.24, y, Z, 1.31);
    c.solid(X, y, Z + 1.26, 0.87);
    c.solid(x + 4.65 * s, y, z - 2.45, 0.77);
    for (const depth of [1.85, 3.6, 5.6]) c.solid(x + 3.23 * s, y, z - depth, 1.06);
  }
  for (let i = -1; i <= 1; i++) {
    for (const d of [1.17, 3.32, 5.56]) c.solid(x + 1.9 * i, y, z - d, 1.21);
  }
  c.shade(x, y, z - 1.71, 5.35, 0.71, 3.01);
}

function strikingBell(c, x, y, z, yaw) {
  c.mount(x, y, z, yaw, 1, K => {
    plinth(K, 0, 0, 0, 4.33, 0.24, 2.39, 0.43, SLATE);
    plinth(K, 0, 0.24, 0, 4.21, 0.09, 2.28, 0.39, BRASS);
    for (const s of BOTH) {
      for (const t of BOTH) {
        rod(K, [s * 1.81, 0.32, t * 0.96], [s * 1.49, 2.19, t * 0.35], 0.11, WOOD, 0.085, 7);
        K.add(cyl(0.11, 0.24, 0.38, 6), GOLD, { p: [s * 1.82, 0.46, t * 0.94] });
      }
      shaft(K, s * 1.9, 0.29, 0, 4.38, 0.2, 6);
      cap(K, s * 1.9, 4.68, 0, 0.22);
    }
    arch(K, 0, 4.72, 0, 1.92, 2.13, 0.14, BRASS, 0.16);
  });
  c.put('Bell', x, y + 0.33, z, yaw);
  c.solid(x, y, z, 1.1);
  for (const s of BOTH) c.solid(x + s * 1.54 * cos(yaw), y, z - s * 1.54 * sin(yaw), 0.83);
}

export function firstBreath(c, p) {
  const { x, y, z } = p;
  if (p.role === 'dock') {
    c.put('Portal', x, y, z + 3.9, PI);
    for (const s of BOTH) {
      c.solid(x + 2.18 * s, y, z + 3.9, 0.58);
      c.lantern(x + s * 3.3, y, z - 3.8, 0.86);
    }
    return;
  }
  c.medallion(p, 5.08, 'breath');
  chest(c, x, y, z - 5.43);
  c.w.halos.push([x, y + 4.71, z - 6.49, 4.1, 0xe24a63]);
  for (const s of BOTH) {
    // The two cheeks of the compass stretch towards the pipes and the
    // bell. The last bit of brass narrows to the tail of each seal.
    for (const d of BOTH) {
      const at = i => {
        const t = i / 16,
          bow = sin(t * PI) ** 2;
        return [x + s * (4.84 + 5.99 * t), y - 0.021, z + d * 0.134 * (0.58 + 0.42 * bow) + bow * 0.95];
      };
      for (let i = 0; i < 16; i++) rod(c.k, at(i), at(i + 1), 0.041, GOLD);
    }
    strikingBell(c, x + s * 8.61, y, z - 5.59, -s * 0.37);
    c.furniture('Censer', x + s * 6.3, y, z - 3.98, 0, 1);
    caseRow(c, x + s * 10.42, y, z - 9.85, -s * 0.78, 1, { solid: true });
    c.put('Spire', x + s * 12.98, y, z - 5.45, -s * 0.28, 1.29);
    c.solid(x + s * 12.98, y, z - 5.45, 0.76);
    c.solid(x + s * 9.42, y, z - 8.76, 0.67);
    c.solid(x + s * 11.58, y, z - 6.69, 0.75);
    c.put('Buttress', x + s * 12.65, y + 0.42, z - 8.22, s * PI * 0.37, 1.4);
    c.lantern(x + s * 10.83, y, z + 4.67, 0.86);
    c.furniture('Pew', x + s * 7.91, y, z + 8.64, -s * 0.82, 1.09);
    c.put('Folio', x + s * 6.51, y, z + 8.24, -s * 0.31);
    thurible(c, x + s * 8.61, y + 6.79, z - 5.58, 1.44, 0.5);
  }
  c.tree(x - 11.4, y, z + 6.31, 1.12);
  c.tree(x + 11.63, y, z - 7.39, 1.26);
}
