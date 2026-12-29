// Mason's coordinates are always across the face, up, then towards the
// viewer. A single frame locates both the carving and the things it carries.
import { T, TAU, box, cyl, cone, tor } from '../gfx.js';
import { between } from '../terrace_parts.js';

const { sin, cos, PI, hypot } = Math;
export const BOTH = [-1, 1];
export const INK = [0x13171d, 0x303039],
  LEAD = [0x202025, 0x4a4642],
  SLATE = [0x3b3837, 0x726e64],
  ASH = [0x5b544d, 0x999282],
  PALE = [0x817862, 0xcfc5ad],
  BONE = [0xa69b84, 0xffefd1],
  GOLD = [0x9a6030, 0xffdb8c],
  BRASS = [0x5c3926, 0xc19050],
  COPPER = [0x723a2a, 0xd78555],
  WOOD = [0x25181a, 0x704734],
  BLOOD = [0x380917, 0x952336],
  STEEL = [0x62686c, 0xe0d6bd];

export function stone(k, x, y, z, width, height, depth, colour = SLATE, yaw = 0, band = 'worn') {
  k.add(box(width, height, depth), colour, { p: [x, y, z], r: [0, yaw, 0], tex: [band, Math.max(1, width / 4)] });
}
export function rod(k, a, b, r, colour = GOLD, tip = r, n = 6) {
  between(k, cyl(tip, r, hypot(...a.map((v, i) => v - b[i])), n, true), colour, a, b);
}
export function lintel(k, a, b, width, depth, colour = SLATE) {
  between(k, box(width, hypot(...a.map((v, i) => v - b[i])), depth), colour, a, b, { tex: ['worn'] });
}
// Follow a line with a strip of facets. No caps at bends, and both edges
// of a joint always meet at the same vertex, even in a very tight ogee.
export function rib(k, path, r, colour = GOLD, depth = r, n = 6) {
  const pts = [],
    normals = [],
    uv = [],
    ix = [];
  for (let i = 0; i < path.length; i++) {
    const [x, y, z] = path[i],
      prev = path[i - 1] || path[i],
      next = path[i + 1] || path[i];
    const dx = next[0] - prev[0],
      dy = next[1] - prev[1],
      length = hypot(dx, dy);
    const nx = -dy / length,
      ny = dx / length;
    for (let j = 0; j < n; j++) {
      const a = (j * TAU) / n,
        side = cos(a),
        front = sin(a);
      pts.push(x + nx * r * side, y + ny * r * side, z + depth * front);
      normals.push(nx * side, ny * side, front);
      uv.push(i / (path.length - 1), j / n);
      if (!i) continue;
      const u = (i - 1) * n + j,
        v = (i - 1) * n + ((j + 1) % n);
      ix.push(u, v, u + n, v, v + n, u + n);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(ix);
  k.add(geo, colour, { tex: ['worn'] });
}
// A pointed arch struck from two centres on the spring line.
export function archSide(half, rise, count) {
  const radius = (half * half + rise * rise) / (2 * half);
  const top = Math.acos(1 - half / radius);
  const path = [];
  for (let i = 0; i <= count; i++) {
    // A depressed vault needs an unbroken ascent all the way to the boss.
    if (rise < half) {
      const a = (PI * 0.5 * i) / count;
      path.push([half * cos(a), rise * sin(a) * (1 - 0.3 * cos(a))]);
    } else {
      const a = (top * i) / count;
      path.push([half - radius * (1 - cos(a)), radius * sin(a)]);
    }
  }
  return path;
}
export function arch(k, x, y, z, half, rise, r, colour = PALE, depth = r, count = 10) {
  const side = archSide(half, rise, count);
  for (const d of BOTH)
    rib(
      k,
      side.map(([u, v]) => [x + d * u, y + v, z]),
      r,
      colour,
      depth
    );
}

export function frame(x, y, z, yaw = 0, scale = 1) {
  const u = cos(yaw) * scale,
    v = sin(yaw) * scale;
  return (a, b, c) => [x + u * a + v * c, y + b * scale, z + u * c - v * a];
}

// The same chamfered silhouette is cut in successive courses. A profile
// going in or out a few cm catches sunlight on both edges of a rebate.
export function bevel(k, x, y, z, w, h, d, cut, colour = SLATE, bead = 0.055) {
  const v = [],
    uv = [],
    ix = [];
  const c = Math.min(cut, w * 0.42, d * 0.42),
    b = Math.min(bead, c * 0.55, h * 0.4);
  const a = w * 0.5,
    l = d * 0.5;
  const ring = (inset, up) => [
    [-a + c, up, l - inset],
    [a - c, up, l - inset],
    [a - inset, up, l - c],
    [a - inset, up, -l + c],
    [a - c, up, -l + inset],
    [-a + c, up, -l + inset],
    [-a + inset, up, -l + c],
    [-a + inset, up, l - c],
  ];
  const loops = [ring(b, 0), ring(0, b), ring(0, h - b), ring(b, h)];
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    for (let q = 1; q < 4; q++) {
      const base = v.length / 3;
      v.push(...loops[q - 1][i], ...loops[q - 1][j], ...loops[q][j], ...loops[q][i]);
      uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      ix.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }
  for (const q of [0, 3]) {
    const base = v.length / 3;
    for (const pt of loops[q]) {
      v.push(...pt);
      uv.push(pt[0] / w + 0.5, pt[2] / d + 0.5);
    }
    for (let j = 2; j < 8; j++) ix.push(base, base + j - (q ? 1 : 0), base + j - (q ? 0 : 1));
  }
  k.add(surface(v, ix, uv), colour, { p: [x, y, z], tex: ['vein', Math.max(1, w / 4)] });
}

export function surface(vertices, indices, uv) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Tapered finials, crocket tips and the lozenges on an escutcheon.
export function lancet(k, x, y, z, r, h, col = GOLD, f = 0.66, n = 5) {
  k.add(cone(r, h * f, n), col, { p: [x, y + h * (1 - f * 0.5), z] });
  k.add(cone(r, h * (1 - f), n), col, { p: [x, y + h * (1 - f) * 0.5, z], r: [PI, 0, 0] });
}
export function needle(k, x, y, z, r, h, colour = ASH) {
  k.add(cyl(r * 0.75, r, h * 0.28, 8), colour, { p: [x, y + h * 0.14, z], tex: ['worn'] });
  k.add(cone(r * 0.89, h * 0.61, 8), colour, { p: [x, y + h * 0.585, z], tex: ['vein'] });
  for (const t of [0.05, 0.28, 0.57])
    k.add(cyl(r * 1.09 * (1 - t), r * 1.24 * (1 - t), h * 0.031, 8), BRASS, { p: [x, y + h * t, z] });
  lancet(k, x, y + 0.805 * h, z, r * 0.27, h * 0.195);
}
export function foil(k, x, y, z, r, col = GOLD, petals = 4, width = 0.055) {
  k.add(tor(r, width, 18), col, { p: [x, y, z] });
  for (let i = 0; i < petals; i++) {
    const a = (TAU * (i + 0.5)) / petals;
    k.add(tor(r * 0.4, width * 0.68, 9), col, { p: [x + 0.6 * r * sin(a), y + 0.6 * r * cos(a), z] });
  }
}
export function disk(k, x, z, y, r, c, thick = 0.032, n = 48) {
  k.add(cyl(r, r, thick, n), c, { p: [x, y - thick * 0.5, z], tex: ['vein', Math.max(1, r / 4)] });
}
export function ring(k, x, z, y, r, w, col, n = 72, span = TAU, angle = 0) {
  k.add(new T.RingGeometry(r - w / 2, r + w / 2, n, 1, angle, span), col, {
    p: [x, y, z],
    r: [-PI / 2, 0, 0],
    tex: ['worn'],
  });
}
// Narrow hand-laid strips on a horizontal surface.
export function line(k, x, z, u, v, y, w, col) {
  const dx = u - x,
    dz = v - z;
  stone(k, (u + x) * 0.5, y - 0.012, (v + z) * 0.5, w, 0.024, hypot(dx, dz), col, Math.atan2(dx, dz));
}
export function lozenge(k, x, z, y, w, l, a, col) {
  const u = w * 0.5,
    v = l * 0.5;
  const g = surface([-u, 0, 0, 0, 0, v, u, 0, 0, 0, 0, -v], [0, 1, 2, 0, 2, 3], [0, 0.5, 0.5, 1, 1, 0.5, 0.5, 0]);
  k.add(g, col, { p: [x, y, z], r: [0, a, 0], tex: ['vein'] });
}
