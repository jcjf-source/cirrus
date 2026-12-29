// Stone profiles, plated flues and leaded lights. These are made in local
// coordinates, then attached in one operation to either face of a gallery.
import { T, TAU, cyl, tor } from '../gfx.js';
import { lathe } from '../props.js';
import { BOTH, LEAD, INK, SLATE, PALE, WOOD, BRASS, GOLD, stone, rod, arch, rib } from './stone.js';

const { sin, cos, PI } = Math;
export const TIN = [0x594e49, 0xd6d9e1],
  COPPER = [0x55342b, 0xbd8253];
export const SEA = [0x212e34, 0x64837e];

// A bevelled ashlar with clipped corners. Each ring keeps the silhouette
// square along the joins and takes a narrow highlight along the top.
export function plinth(k, x, y, z, w, h, d, cut = 0.12, tint = SLATE) {
  const a = w / 2,
    b = d / 2,
    q = Math.min(cut, a * 0.7, b * 0.7);
  const shape = new T.Shape();
  const points = [
    [-a + q, -b],
    [a - q, -b],
    [a, -b + q],
    [a, b - q],
    [a - q, b],
    [-a + q, b],
    [-a, b - q],
    [-a, -b + q],
  ];
  shape.moveTo(...points[0]);
  for (const p of points.slice(1)) shape.lineTo(...p);
  shape.closePath();
  const bevel = Math.min(0.043, h / 4, q * 0.35);
  const g = new T.ExtrudeGeometry(shape, { depth: h - 2 * bevel, bevelSegments: 1, bevelSize: bevel, bevelThickness: bevel, steps: 1 });
  g.rotateX(-PI / 2);
  k.add(g, tint, { p: [x, y + bevel, z], tex: ['aged', 0.42] });
}

// One pane cut to an outline. The bevel catches a different colour at
// each joint. Real gaps in the ironwork stay open when seen from behind.
export function jewel(g, outline, colour, edge = 0.017) {
  const centre = [0, 0, 0];
  for (const v of outline) for (let j = 0; j < 3; j++) centre[j] += v[j] / outline.length;
  const base = g.n,
    mid = new T.Color(colour);
  function vertex(p, value) {
    g.pos.push(...p);
    g.nor.push(0, 0, 1);
    g.col.push(mid.r * value, mid.g * value, mid.b * value);
    g.uv.push(0.5, 0.5);
    g.sw.push(0);
  }
  vertex([centre[0], centre[1], centre[2] + edge], 1);
  for (const [i, v] of outline.entries()) {
    vertex(v, i % 2 ? 0.48 : 0.67);
    g.idx.push(base, base + 1 + i, base + 1 + ((i + 1) % outline.length));
  }
}

export const RUBY = [0x891938, 0xb42841, 0xed4841, 0x73224d, 0xf98152];
export const COBALT = [0x3957b8, 0x764187, 0xbf5266, 0x395799, 0xfc9a76];
export const OPAL = [0x9a6489, 0xcf6a79, 0xd99258, 0x614d79, 0xe6b982];

// A rosette within one of the small lancets. A traceried oculus is open
// between the tips of the petals, not a solid disc.
export function foil(k, g, x, y, z, r, colours = RUBY, n = 6) {
  k.add(tor(r, r * 0.091, n * 3), BRASS, { p: [x, y, z] });
  k.add(tor(r * 0.23, r * 0.045, 12), LEAD, { p: [x, y, z] });
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n;
    const at = (u, v) => [x + r * (u * cos(a) + v * sin(a)), y + r * (v * cos(a) - u * sin(a)), z];
    const w = sin(PI / n);
    const path = [at(0, 0.23), at(-0.54 * w, 0.54), at(-0.61 * w, 0.72), at(0, 0.94), at(0.61 * w, 0.72), at(0.54 * w, 0.54)];
    if (g) jewel(g, path, colours[i % colours.length]);
    rib(k, [...path, path[0]], 0.039 * r, LEAD, 0.06 * r, 4);
  }
  if (g) g.add(new T.OctahedronGeometry(0.17 * r), 0xffb066, { p: [x, y, z] });
}

// Tall paired lancets standing on a common sill below a trefoil crown.
export function lightBay(k, g, x, y, z, width, h, colours = RUBY) {
  const r = width / 2,
    crown = 1.42 * r,
    shoulder = h - crown;
  for (const s of BOTH) {
    const a = x + s * r * 0.456;
    const top = y + shoulder;
    // Each panel is a small leaded quatrefoil. The rubies are fired
    // darker at their edges and smaller amber lozenges catch the light.
    const rows = Math.max(2, Math.round(shoulder / (0.76 * r)));
    for (let i = 0; i < rows; i++) {
      const b = y + (shoulder * i) / rows,
        height = shoulder / rows;
      const at = (u, v) => [a + u * r * 0.4, b + height * (0.5 + 0.5 * v), z];
      for (let j = 0; j < 4; j++) {
        const rot = (j % 2 === 0 ? 1 : -1) * (j < 2 ? 1 : -1);
        const point = j % 2 === 0 ? (u, v) => at(rot * u, rot * v) : (u, v) => at(rot * v, -rot * u);
        const lozenge = [point(0, 0.16), point(0.31, 0.4), point(0.29, 0.59), point(0, 0.94), point(-0.29, 0.59), point(-0.31, 0.4)];
        if (g) {
          jewel(g, lozenge, colours[(i + j) % 2 ? 2 : 1]);
          jewel(g, [point(0.38, 0.54), point(0, 1), point(1, 1), point(1, 0), point(0.52, 0.35)], colours[i % 2 ? 0 : 3]);
        }
        rib(k, [...lozenge, lozenge[0]], 0.013 * r, LEAD, 0.032, 4);
      }
      if (g) jewel(g, [at(0, -0.19), at(0.19, 0), at(0, 0.19), at(-0.19, 0)], colours[4]);
      stone(k, a, b, z, 0.853 * r, 0.031 * r, 0.11, LEAD);
    }
    stone(k, x + s * r, y + shoulder / 2, z, 0.187 * r, shoulder, 0.26, SLATE);
    stone(k, x + s * r * 0.899, y + shoulder / 2, z + 0.1, 0.048 * r, shoulder, 0.12, GOLD);
    arch(k, a, top, z, r * 0.43, r * 0.6, r * 0.061, LEAD, 0.1, 6);
    if (g)
      jewel(
        g,
        [
          [a - r * 0.39, top, z],
          [a + r * 0.39, top, z],
          [a + r * 0.26, top + 0.32 * r, z],
          [a, top + 0.54 * r, z],
          [a - r * 0.26, top + 0.32 * r, z],
        ],
        colours[2]
      );
  }
  stone(k, x, y + shoulder / 2, z, 0.091 * r, shoulder, 0.16, LEAD);
  stone(k, x, y, z, 2.38 * r, 0.13, 0.46, PALE);
  arch(k, x, y + shoulder, z, r, crown, 0.125 * r, SLATE, 0.19, 9);
  arch(k, x, y + shoulder, z + 0.132, r, crown, 0.037 * r, GOLD, 0.064, 9);
  foil(k, g, x, y + shoulder + 0.7 * r, z, 0.38 * r, colours, 4);
}

// An open, rolled lip, shadowed bore and the cut-up over the windway.
export function flue(k, x, y, z, r, h, tint = TIN, n = 10) {
  const mouth = Math.min(h * 0.28, 0.83 + r * 1.6);
  const profile = [
    [r * 0.32, 0],
    [r * 0.36, 0.09],
    [r, 0.64 * mouth],
    [r * 1.06, 0.72 * mouth],
    [r, 0.8 * mouth],
    [r, h - r * 0.34],
    [r * 1.07, h - r * 0.32],
    [r * 1.07, h],
    [r * 0.83, h],
    [r * 0.83, h - 0.81 * r],
  ];
  k.add(lathe(profile, n), tint, { p: [x, y, z], tex: ['worn'] });
  k.add(cyl(0.84 * r, 0.84 * r, 0.025, n), 0x161424, { p: [x, y + h - 0.8 * r, z] });
  k.add(cyl(1.086 * r, 1.08 * r, 0.18 * r, n, true), GOLD, { p: [x, y + h - 0.29 * r, z] });
  stone(k, x, y + mouth, z + r * 0.97, 1.23 * r, r * 0.93, 0.18 * r, INK);
  stone(k, x, y + mouth + r * 0.53, z + r, 1.34 * r, 0.17 * r, 0.29 * r, GOLD);
  stone(k, x, y + mouth - r * 0.48, z + r, 1.31 * r, 0.14 * r, 0.26 * r, BRASS);
}

export function rank(k, x, y, z, w, n, height, tint = TIN) {
  const pitch = w / n,
    r = pitch * 0.461;
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1) - 0.5) * 2;
    flue(k, x + (u * (w - pitch)) / 2, y, z, r, height(u, i), tint);
  }
  for (const t of [-1, 1]) {
    stone(k, x, y + 0.41, z + t * (r + 0.02), w + 0.14, 0.13, 0.12, BRASS);
    for (const s of BOTH) stone(k, x + s * (w / 2 + 0.08), y + 0.62, z + t * 0.08, 0.14, 1.24, 2 * r, WOOD);
  }
}

// The fluted aprons, decks and winding boxes all share the same small
// radiused return, including the bronze ferrules on each end.
export function pipe(k, points, r, colour = COPPER) {
  const curve = new T.CatmullRomCurve3(
    points.map(p => new T.Vector3(...p)),
    false,
    'centripetal'
  );
  const n = points.length * 3;
  k.add(new T.TubeGeometry(curve, n, r, 10), colour, { tex: ['worn', 2] });
  for (const t of [0.025, 0.95]) {
    const a = curve.getPointAt(t),
      b = curve.getPointAt(t + 0.025);
    rod(k, a.toArray(), b.toArray(), r * 1.17, GOLD, r * 1.17, 10);
  }
}

// A line of oak linenfold panels under the ranks.
export function panels(k, x, y, z, width, h, n) {
  stone(k, x, y + h / 2, z, width, h, 0.35, WOOD, 0, 'plank');
  const step = width / n;
  for (let i = 0; i < n; i++) {
    const a = x + (i - (n - 1) / 2) * step;
    stone(k, a, y + h * 0.4, z + 0.196, step * 0.69, h * 0.68, 0.052, [0x221618, 0x563227]);
    arch(k, a, y + h * 0.66, z + 0.229, step * 0.39, h * 0.3, step * 0.051, BRASS, 0.055, 5);
    for (const s of BOTH) stone(k, a + s * step * 0.39, y + h * 0.34, z + 0.23, step * 0.087, h * 0.66, 0.072, BRASS);
  }
  for (const f of [0.099, 0.943]) stone(k, x, y + h * f, z + 0.19, width + 0.13, 0.094, 0.23, GOLD);
}

// A strip between two sampled edges. Creases keep their own normal and
// highlights. Used for rolled paper, bevelled metal and the cheeks of gears.
export function strip(k, a, b, tint, tex = 'worn') {
  const pos = [],
    uv = [],
    ix = [];
  for (let i = 0; i < a.length; i++) {
    pos.push(...a[i], ...b[i]);
    uv.push(i / (a.length - 1), 0, i / (a.length - 1), 1);
    if (i === 0) continue;
    const d = i * 2;
    ix.push(d - 2, d, d + 1, d - 2, d + 1, d - 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  k.add(g, tint, { tex: [tex], two: true });
}
