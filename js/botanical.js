import { T, TAU, box, cyl, tor, sph, rng } from './gfx.js';
import { Kit, sheet, place, lathe } from './props.js';
import { spar } from './rigging.js';
import { flat } from './realm_stone.js';

const { sin, cos, PI, max } = Math;
export const limestone = [0x817668, 0xf7ead1], shade = [0x35313c, 0x7a746b], bronze = [0x65442c, 0xe8b967],
  patina = [0x254240, 0x6b967e], gold = [0xa86e36, 0xffde82];
const stem = [0x24372a, 0x798047], bark = [0x3a2c29, 0x948368], leaf = [0x152f2c, 0x76934a];

// The radius changes along the spline and on either side of a root.
export function twist(K, points, bottom, top, colour, segments = 14, n = 7, tex = 'aged') {
  const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
  const g = new T.TubeGeometry(path, segments, 1, n, false);
  const pos = g.attributes.position, v = new T.Vector3();
  for (let j = 0; j <= segments; j++) {
    const t = j / segments, c = path.getPointAt(t);
    for (let i = 0; i <= n; i++) {
      const k = j * (n + 1) + i, r = (bottom + (top - bottom) * t) * (1 + .14 * cos(i * 6 * PI / n + t * 8));
      v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c);
      pos.setXYZ(k, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  K.add(g, colour, { tex: [tex, 1.41] });
}

function blade(l, w, arch, lift, twist, across = 4, along = 7) {
  return sheet(across, along, (u, v) => {
    const flare = w * (.063 + .937 * max(0, sin(PI * v)) ** .71);
    const x = (2 * u - 1) * flare;
    return [x + twist * v ** 2, lift * v + arch * sin(PI * v) + .41 * Math.abs(x) - .069 * cos(PI * 2 * u) * v, l * v];
  });
}

export function rosette(seed, flower, reflected = false) {
  const K = new Kit(), R = rng(seed);
  for (let i = 0; i < 11; i++) {
    const a = i * TAU / 11, l = R(1.1, 2.69);
    K.add(blade(l, R(.218, .52), R(.278, .764), R(.058, .75), R(-.515, .515), 2, reflected ? 2 : 6), i % 3 ? leaf : patina,
      { r: [0, a, 0], two: true, tex: ['leaf'], sway: v => v * .14 });
  }
  if (!flower) return K;
  const petal = seed % 2 ? [0x9562b5, 0xffe7e0] : [0x955f9d, 0xfff6cd], h = 2.37;
  if (reflected) {
    K.add(cyl(.161, .193, h, 6), stem, { p: [0, h / 2, 0] });
    K.add(sph(1, 8), petal, { p: [0, h + .643, 0], s: [2.191, .857, 2.176] });
    return K;
  }
  twist(K, [[0, 0, 0], [-.23, .68, .11], [.079, 1.24, .09], [0, h, 0]], .187, .169, stem);
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2;
    K.add(blade(1.74, .53, .542, .817, .154), leaf, { p: [0, .549 + i * .27, 0], r: [0, a, 0], two: true, tex: ['leaf'] });
  }
  for (let layer = 0; layer < 2; layer++) {
    const n = layer ? 6 : 8;
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + layer * .32, l = layer ? R(1.42, 1.66) : R(1.981, 2.481);
      const rise = layer ? R(1.16, 1.59) : R(.333, .938);
      K.add(blade(l, layer ? .563 : .707, -.044, rise, R(-.204, .204)), i % 3 ? petal : [0xad769f, 0xfce1cf],
        { p: [0, h + layer * .078, 0], r: [0, a, 0], two: true, tex: ['leaf', .494] });
    }
  }
  K.add(sph(.423, 10), gold, { p: [0, h + .331, 0], s: [1, .764, 1] });
  for (let j = 0; j < 11; j++) {
    const a = TAU * j / 11, y = h + R(.748, 1.208);
    const x = .493 * sin(a), z = .493 * cos(a);
    spar(K, [.24 * x, h + .218, z * .24], [x, y, z], .028, bronze, .021, 5);
    K.add(sph(.116, 6), gold, { p: [x, y, z], s: [.794, 1.41, .781] });
  }
  return K;
}

export function vase() {
  const K = new Kit();
  K.add(lathe([[.887, 0], [.911, .162], [.51, .327], [.381, .506], [.753, .763], [1.038, 1.151],
    [1.07, 1.418], [1.15, 1.517], [1.141, 1.66], [.964, 1.677], [.942, 1.473], [0, 1.479]], 16), shade, { tex: ['vein'] });
  for (const [r, y] of [[.824, .16], [.582, .396], [1.062, 1.374], [1.126, 1.625]])
    K.add(tor(r, .049, 16), bronze, { p: [0, y, 0], r: flat });
  for (let j = 0; j < 12; j++) {
    const a = TAU * j / 12;
    K.add(sph(.132, 6), bronze, { p: [.889 * sin(a), .933, .889 * cos(a)], r: [0, a, -.053], s: [.76, 1.93, .77] });
  }
  return K;
}

export function topiary() {
  const K = vase();
  const foliage = blade(.956, .218, .174, .337, .126, 2, 4);
  for (let j = 0; j < 2; j++) {
    const points = [];
    for (let i = 0; i <= 25; i++) {
      const a = j * PI + i * .566, r = .53 * (1 - i / 36), x = r * sin(a), z = r * cos(a), y = 1.381 + i * .219;
      points.push([x, y, z]);
      K.add(foliage, j ? leaf : patina, { p: [x, y, z], r: [0, a + .36, 0], two: true, tex: ['leaf'], s: 1.076 - i / 38 });
    }
    twist(K, points, j ? .472 : .324, .068, j ? stem : gold, 32, 7);
  }
  return K;
}

export function wisteria(seed, reflected = false) {
  const K = new Kit(), R = rng(seed);
  const blossom = [0x7c5189, 0xe3a2db], petal = new T.OctahedronGeometry(1);
  for (let j = 0; j < 11; j++) {
    const x = R(-2.643, 2.643), z = R(-.614, .614), h = R(1.146, 3.675);
    if (reflected) {
      K.add(cyl(.253, .082, h, 5), blossom, { p: [x, -h / 2, z] });
      continue;
    }
    spar(K, [x, 0, z], [x, -h, z], .035, stem, .011, 4);
    for (let i = 0; i < 21; i++) {
      const a = i * 2.399, r = .221 - i * .0086, y = -h * i / 20;
      K.add(petal, j % 3 ? blossom : [0x875885, 0xffdfdf], { p: [x + r * sin(a), y, z + r * cos(a)], r: [.58, a, .18],
        s: [r + .039, r + .143, .176], sway: .15 + i * .011 });
    }
  }
  return K;
}

export function tree(seed) {
  const K = new Kit(), R = rng(seed), axis = [[0, 0, 0], [-.58, 3, 0], [.295, 5.11, -.419], [1.33, 7.57, .36], [.79, 9.08, 0]];
  twist(K, axis, 1.197, .476, bark, 19, 11);
  for (let j = 0; j < 10; j++) {
    const a = TAU * j / 10, x = sin(a), z = cos(a);
    twist(K, [[0, 2, 0], [x * .96, .654, z * .96], [x * 2.57, .224, z * 2.57], [x * 3.776, -.014, z * 3.776]], .619, .067, bark, 10);
    const l = R(3.74, 6.691), h = R(8.714, 13.91);
    const arm = [axis[2], [1.2 + x, 7.04, z], [2.91 * x, h - 2, 2.381 * z], [l * x, h, l * z]];
    twist(K, arm, .671, .141, j % 3 ? bark : limestone, 14);
    twist(K, [arm[2], [x * l, h - .282, z * l - 1.14], [(x + .18) * l, h + .69, z * l - 1.07]], .219, .017, bark, 8, 5);
    if (j % 3 === 0) K.put(wisteria(seed + j), place(x * l, h + .351, z * l, a));
  }
  return K;
}
