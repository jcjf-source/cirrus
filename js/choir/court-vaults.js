// Below the common spring course the five court vaults separate.
// Work down from the flat soffit, in metres. The first joint of every
// hanging part passes into that stone, 7.9 m below the fighting floor.
import { T, TAU, cyl } from '../gfx.js';
import { Kit, lathe, place } from '../props.js';
import { between } from '../terrace_parts.js';
import { INK, SLATE, LEAD, PALE, BRASS, GOLD, LAPIS, BOTH, rod, stone } from './stone.js';
import { COPPER, TIN, SEA } from './carving.js';
import { gear } from './mechanism.js';

const { PI, sin, cos, abs, hypot } = Math;
// Narrow enamel bands catch the glass light even below the masonry.
const AMBER = [0x844526, 0xf6ba62];
const at = (a, r, h) => [sin(a) * r, h, cos(a) * r];
function collar(k, y, r, h, tint, bottom = r, sides = 16) {
  k.add(cyl(r, bottom, h, sides), tint, { p: [0, y, 0], tex: ['worn', 4] });
}

// Two ranks fed by one wind chest. Each outer pipe is shorter than
// its neighbour. The bronze lips return inside the open mouths.
function diapason(k, glass) {
  stone(k, 0, -0.76, 0, 18.5, 1.71, 6.84, SLATE, 0, 'ashlar');
  stone(k, 0, -1.42, 0, 18.81, 0.24, 7.17, BRASS);
  for (const s of BOTH) {
    for (let i = -4; i <= 4; i++) {
      const x = i * 2.04,
        z = s * 1.76;
      const foot = -14.91 + abs(i) * 1.84 + (s > 0 ? 0 : 2.18);
      k.add(
        lathe(
          [
            [0.69, foot + 1.32],
            [0.69, foot],
            [0.973, foot],
            [0.973, foot + 0.19],
            [0.84, foot + 0.4],
            [0.83, -2.1],
            [0.967, -1.96],
            [0.967, -1.51],
          ],
          8
        ),
        i % 2 ? TIN : COPPER,
        { p: [x, 0, z], tex: ['worn'] }
      );
      glass.add(cyl(0.872, 0.872, 0.16, 8, true), AMBER, { p: [x, foot + 0.49, z] });
      k.add(cyl(0.766, 0.766, 0.071, 8), INK, { p: [x, foot + 1.34, z] });
    }
    // Draw the two sides of a conductor's fan in the bracing itself.
    for (const x of [-7.81, -4.05, 4.05, 7.81]) {
      rod(k, [x, -1.34, s * 3.23], [0, -6.24, s * 2.48], 0.18, BRASS, 0.116);
      rod(k, [x, -1.33, s * 3.23], [x, -0.02, s * 7.27], 0.22, LEAD, 0.36);
    }
    rod(k, [-8.82, -4.76, s * 2.59], [8.82, -4.76, s * 2.59], 0.14, BRASS, 0.14);
    rod(k, [0, -1.38, s * 3.02], [0, -10.85, s * 2.57], 0.25, PALE, 0.08);
  }
}

// A hollow sound bow. Look up through its mouth to the blind bearing
// where the tongue once hung. The inner wall has its own profile.
function throat(k, glass) {
  collar(k, -0.73, 7.6, 1.71, SLATE, 5.4);
  collar(k, -1.58, 5.7, 0.32, BRASS);
  collar(k, -2.23, 4.23, 1.21, LEAD, 3.7);
  k.add(
    lathe(
      [
        [0, -2.67],
        [1.21, -2.94],
        [3.79, -4.02],
        [4.63, -8.72],
        [6.24, -11.19],
        [7.38, -12.07],
        [8.28, -12.07],
        [8.28, -11.52],
        [6.71, -10.22],
        [5.85, -8.69],
        [4.72, -3.69],
        [3.59, -2.62],
      ],
      24
    ),
    SEA,
    { tex: ['aged', 6] }
  );
  for (const [y, r] of [
    [-3.78, 4.81],
    [-8.81, 5.97],
    [-11.64, 8.34],
  ])
    (r > 8 ? glass : k).add(
      lathe(
        [
          [r - 0.24, -0.137],
          [r, -0.09],
          [r, 0.08],
          [r - 0.24, 0.145],
        ],
        24
      ),
      r > 8 ? AMBER : GOLD,
      { p: [0, y, 0] }
    );
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8;
    rod(k, at(a, 9.94, 0.08), at(a, 4.26, -2.9), 0.48, SLATE, 0.34);
    rod(k, at(a, 4.44, -3.12), at(a, 5.78, -8.91), 0.14, BRASS, 0.22);
    rod(k, at(a, 5.78, -8.91), at(a, 8.14, -11.67), 0.22, BRASS, 0.28);
  }
}

// Twelve pairs of ribs sweep down, past the empty space between them,
// to a single jewel. Crossing stays trace a second, smaller rose.
function lantern(k, glass) {
  collar(k, -0.48, 10.44, 1.22, SLATE, 9.51, 24);
  collar(k, -1.08, 9.66, 0.25, BRASS, 9.66, 24);
  const ruby = [0x72152a, 0xd73756];
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    for (const s of BOTH) {
      const path = [
        at(a, 9.52, -0.85),
        at(a + s * 0.116, 8.28, -3.46),
        at(a + s * 0.221, 5.41, -6.11),
        at(a + (s * PI) / 12, 2.42, -7.89),
        at(a + (s * PI) / 12, 1.68, -8.15),
      ];
      for (let j = 1; j < path.length; j++) rod(k, path[j - 1], path[j], j === 1 ? 0.31 : 0.22, j === 3 ? BRASS : SLATE, 0.235, 5);
      rod(k, at(a, 9.56, -0.55), at(a + s * (PI / 6 - 0.221), 5.41, -6.11), 0.061, GOLD, 0.101);
    }
    rod(k, at(a, 9.44, -0.93), at(a, 8.08, -5.25), 0.133, BRASS, 0.273);
    rod(k, at(a, 8.08, -5.25), at(a, 7.76, -6.44), 0.29, GOLD, 0.024);
  }
  collar(k, -0.93, 3.28, 2.08, LEAD, 1.31, 12);
  collar(k, -5.21, 0.47, 6.77, BRASS, 0.32, 12);
  collar(k, -7.86, 2.01, 0.64, SLATE, 2.62, 12);
  collar(k, -8.26, 2.74, 0.18, GOLD, 2.74, 12);
  collar(glass, -9.17, 1.91, 1.71, ruby, 2.14, 12);
  collar(glass, -11.98, 2.14, 3.91, ruby, 0.1, 12);
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3;
    rod(k, at(a, 2.01, -8.33), at(a, 2.19, -10.03), 0.127, GOLD, 0.13);
    rod(k, at(a, 2.19, -10.03), at(a, 0.12, -13.93), 0.13, BRASS, 0.071);
  }
  collar(k, -14.19, 0.27, 1.21, GOLD, 0.047, 8);
}

// The long half of the glass wing is balanced by a heavy, broken
// counterweight. Exposed facets change colour as the viewer turns.
function shards(k, glass) {
  collar(k, -0.72, 9.48, 1.56, LAPIS, 8.13, 10);
  collar(k, -1.47, 8.29, 0.21, BRASS, 8.29, 10);
  const tones = [LAPIS, [0x5d3257, 0xb2708d], SLATE, SEA];
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    const height = 7.73 + 3.81 * cos(a) + (i % 3) * 1.49;
    const top = at(a, 6.81, -0.18),
      low = at(a, 8.78, -height);
    low[2] += height * 0.22;
    const depth = hypot(...top.map((v, j) => v - low[j]));
    const blade = new T.OctahedronGeometry(1).scale(1.96, depth / 2, 1.68);
    between(k, blade, tones[i % 4], top, low, { flat: true, tex: ['worn'] });
    rod(glass, at(a, 8.2, -0.96), low, 0.139, i % 2 ? [0x442152, 0xcc6581] : [0x323963, 0x9995d0], 0.052, 5);
    const mid = top.map((v, j) => (v + low[j]) / 2);
    rod(k, at(a, 3.72, -1.11), mid, 0.28, LEAD, 0.19, 5);
  }
  collar(k, -4.76, 5.86, 6.47, SLATE, 4.27, 7);
  collar(k, -8.11, 4.46, 0.24, GOLD, 4.42, 7);
  collar(k, -13.63, 4.27, 10.86, LAPIS, 0.036, 7);
}

// An open gear train at rest. The spokes, bearing and windlass are
// separate from the moving cylinder on the far side of the court.
function windlass(k, glass) {
  const wheel = new Kit();
  gear(wheel, 0, 0, 0, 9.23, 32);
  k.put(wheel, place(0, -5.9, 0, 0, 1, PI / 2));
  collar(k, -1.09, 6.32, 2.41, INK, 4.27);
  collar(k, -2.31, 4.45, 0.34, BRASS);
  collar(k, -6.16, 1.54, 7.62, LEAD, 1.43, 12);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    rod(k, at(a, 9.23, 0.07), at(a, 7.42, -5.63), 0.42, SLATE, 0.25);
    rod(k, at(a, 7.42, -6.21), at(a, 4.61, -9.7), 0.25, SLATE, 0.41);
    stone(glass, ...at(a, 4.77, -10.24), 0.97, 0.77, 1.68, AMBER, a);
  }
  collar(k, -9.82, 5.17, 0.61, BRASS);
  collar(k, -10.95, 4.46, 1.82, INK, 4.46);
  collar(k, -11.64, 4.79, 0.41, BRASS);
  collar(k, -12.65, 3.01, 1.83, LEAD, 2.27);
  collar(k, -13.61, 2.38, 0.37, GOLD);
}

export const courtVault = { precentor: diapason, belfry: throat, evensong: lantern, solo: shards, rest: windlass };
