import { T, TAU, cyl, tor, box, ico, cone, sph, rng } from './gfx.js';
import { Kit, place, lathe, sheet, seeThrough } from './props.js';
import { pierced, lancet } from './gothic.js';
import { spar } from './rigging.js';
import { flat, fabric } from './realm_stone.js';

const { PI, cos, sin } = Math;
export const granite = [0x394968, 0x8895a5], pale = [0x778da3, 0xeee7db],
  snow = [0xadbed2, 0xf9fcff], bronze = [0x634c36, 0xd4b171], blue = [0x243756, 0x6689a6];
const sides = [-1, 1];

export function icicles(K, R, x, y, z, width, h, n) {
  for (let i = 0; i < n; i++) {
    const a = R(.08, .18) * h, l = R(.26, 1.64) * h;
    K.add(cyl(a, .019, l, 5), [0x6496b9, 0xf1faff], { p: [x + width * ((i + R()) / n - .5), y - l * .48, z + R(-.065, .087)], flat: true });
  }
}

// The centre of the apse is just beyond the parapet. Everything here
// stands outside the ice and is reflected in it.
export function apse(K, court) {
  const R = rng(11430), brass = [0xad733a, 0xf5d798];
  if (court === 'sexton') {
    // A matching pair of doors above and below the ice.
    const door = lancet(T.Shape, 3.23, -.14, 7.11, 5.39);
    const oak = [0x0c1424, 0x31384b], z = -20.82;
    K.add(new T.ShapeGeometry(door), oak, { p: [0, 0, z], two: true });
    const frame = door.getPoints();
    for (let i = 1; i < frame.length; i++) {
      const a = frame[i - 1], b = frame[i];
      if (a.distanceTo(b) > .001) spar(K, [a.x, a.y, z], [b.x, b.y, z], .19, brass);
    }
    K.add(box(.17, 12.35, .27), bronze, { p: [0, 6.16, z + .11] });
    for (const s of sides) {
      for (let i = 1; i <= 5; i++) {
        const h = 12.5 - .4 * i - .115 * i * i;
        K.add(box(.06, h, .058), granite, { p: [s * i * .54, h / 2, z + .04] });
      }
      for (const y of [2.11, 6.34, 8.29]) {
        K.add(box(2.99, .275, .13), bronze, { p: [s * 1.81, y, z + .18] });
        for (let i = 1; i < 6; i++) K.add(sph(.112, 6), brass, { p: [s * .54 * i, y, z + .27] });
      }
      K.add(tor(.72, .15, 22), brass, { p: [s * 1.26, 4.41, z + .38] })
        .add(sph(.32, 8), bronze, { p: [s * 1.26, 5.15, z + .19] });
    }
    icicles(K, R, 0, 8.32, z + .31, 5.98, 1.01, 14);
  } else if (court === 'bear') {
    // A fractured glacier wedges through the broken bays behind the shrines.
    for (let i = -14; i <= 14; i++) {
      const a = i * .047, d = R(23.36, 26.4), x = d * sin(a), z = -d * cos(a);
      const h = R(5, 10) + 7 * Math.abs(sin(6 * a)), r = R(1.17, 2.11);
      const shard = new Kit(), cap = h * .74;
      shard.add(cyl(r * .89, r, cap + 8, 6), [0x1c3965, 0x7bb8cf], { p: [0, (cap - 8) * .5, 0], flat: true })
        .add(cone(r * .89, h - cap, 6), [0x709dbf, 0xfbffff], { p: [0, (h + cap) / 2, 0], flat: true });
      K.put(shard, place(x, 0, z, R(-.54, .54), 1, R(-.13, .06), R(-.32, .32)));
    }
  } else if (court === 'yselle' || court === 'stranger') {
    const cold = court === 'yselle', y = cold ? 8.83 : 7.4, z = -20.47;
    const spokes = cold ? 6 : 18;
    for (const r of [3.63, 4.09]) K.add(tor(r, .127, 48), bronze, { p: [0, y, z] });
    for (let j = 0; j < spokes; j++) {
      const a = j * TAU / spokes;
      const at = (x, h) => [x * cos(a) - h * sin(a), y + x * sin(a) + h * cos(a), z];
      if (cold) {
        spar(K, at(0, .48), at(0, 5.63), .141, snow);
        for (const k of [2.23, 2.89, 4.39]) for (const s of sides)
          spar(K, at(0, k), at(.71 * s, k + .732), .107, snow, .056);
        K.add(tor(.911, .097, 12), brass, { p: at(0, 1.57) });
      } else spar(K, at(0, 3.31), at(.45, j % 3 ? 4.79 : 5.62), .26, brass, .022);
      K.add(sph(.276, 7), brass, { p: at(0, 3.85) });
    }
    for (const x of [-2.51, 2.51]) spar(K, [x, y + 3.14, z], [x, 14.44, -22.05], .074, bronze);
    if (cold) K.add(ico(.832, 1), [0x488eb4, 0xefffff], { p: [0, y, z], flat: true });
  }
}

export function steeple(reflected = false) {
  const K = new Kit();
  K.add(cyl(1.547, 2.63, 28, 8), granite, { p: [0, -3, 0], tex: ['ashlar', 1.3], flat: true });
  for (const [r, y] of [[2.41, .272], [2.09, 6.739], [2.04, 10.88]]) {
    K.add(cyl(r, r - .11, .657, 8), pale, { p: [0, y, 0], tex: ['vein'] });
    K.add(cyl(r + .17, r + .063, .14, 8), bronze, { p: [0, y + .28, 0] });
    K.add(cyl(r * .86, r + .224, .298, 8), snow, { p: [0, y + .47, 0] });
  }
  K.add(cone(2.238, 9.53, 8), blue, { p: [0, 15.946, 0], tex: ['tile', 1.382], flat: true });
  if (reflected) return K;
  for (let j = 0; j < 8; j++) {
    const a = j * PI / 4, x = sin(a), z = cos(a);
    K.add(cyl(.137, .276, 11.23, 7), pale, { p: [1.81 * x, 5.62, 1.81 * z], tex: ['vein'] });
    K.add(cone(.357, 3.74, 5), pale, { p: [1.81 * x, 13, 1.81 * z] });
    K.add(sph(.108, 7), bronze, { p: [1.81 * x, 14.91, 1.81 * z] });
    spar(K, [x * 2.2, 11.34, z * 2.2], [x * .077, 20.24, z * .077], .119, snow, .041);
  }
  K.add(cyl(.054, .247, 2.593, 6), bronze, { p: [0, 21.127, 0] });
  K.add(sph(.23, 9), bronze, { p: [0, 20.627, 0] });
  return K;
}

// A single set of tracery fitted to the same quadratic arch as the stone.
const pane = { w: 2.412, y0: 1.086, spring: 7.569, rise: 4.41 };
export function glazing(image) {
  const mat = fabric(image, 0x9ec5d9, { emissive: 0x9adfff, emissiveIntensity: .34 });
  if (mat.map) mat.emissiveMap = mat.map;
  mat.onBeforeCompile = seeThrough;
  mat.customProgramCacheKey = () => 'winter-glass';
  return mat;
}
export function windowPane() {
  const { w, y0, spring, rise } = pane;
  const g = new T.ShapeGeometry(lancet(T.Shape, w + .025, y0 - .03, spring, rise + .043));
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++)
    uv.setXY(i, .5 + .496 * p.getX(i) / w, (p.getY(i) - y0) / (spring + rise - y0));
  g.setAttribute('sway', new T.BufferAttribute(new Float32Array(p.count), 1));
  return g;
}

export function arcade(reflected = false) {
  const K = new Kit(), R = rng(519);
  pierced(K, 7.52, 14.54, { ...pane, d: 1.39, col: pale, mould: !reflected });
  K.add(box(7.579, 9.82, 2.109), granite, { p: [0, -4.91, 0], tex: ['ashlar'] });
  for (const y of [.319, 13.72, 14.54]) {
    K.add(box(7.619, .371, 1.922), granite, { p: [0, y, 0], tex: ['vein'] });
    K.add(box(7.63, .101, 2.088), bronze, { p: [0, y + .168, 0] });
    K.add(box(7.689, .237, 2.117), snow, { p: [0, y + .283, 0] });
  }
  for (const s of sides) {
    const x = 3.317 * s;
    K.add(cyl(.311, .571, 14, 9), pale, { p: [x, 6.949, .694], tex: ['vein'] });
    if (reflected) continue;
    for (const y of [.64, 1.22, 6.96, 7.431, 13.536]) {
      K.add(cyl(.638, .548, .251, 9), bronze, { p: [x, y, .694] });
      K.add(cyl(.589, .603, .214, 9), snow, { p: [x, y + .174, .694] });
    }
    K.add(cone(.526, 4.23, 5), pale, { p: [x, 16.871, .43] });
    spar(K, [s * .83, .941, .341], [s * .83, 8.21, .341], .063, bronze);
    K.add(tor(.857, .071, 14), pale, { p: [s * .851, 8.15, .311] });
  }
  if (reflected) return K;
  K.add(tor(1.377, .093, 21), pale, { p: [0, 8.291, .364] });
  icicles(K, R, 0, 14.81, 1.043, 7.3, 1.4, 17);
  return K;
}

export function reliquary() {
  const K = new Kit();
  K.add(cyl(1.43, 1.681, .417, 8), pale, { p: [0, .208, 0], tex: ['ashlar'] });
  K.add(cyl(1.137, 1.54, .736, 8), blue, { p: [0, .707, 0], tex: ['vein'] });
  K.add(cyl(.528, .743, 2.71, 6), [0x236a87, 0xb7efff], { p: [0, 2.481, 0], flat: true });
  K.add(cone(.551, 1.103, 6), [0x78aabe, 0xe5ffff], { p: [0, 4.383, 0], flat: true });
  for (const [r, y] of [[1.376, 1.02], [1.247, 4.42]]) {
    K.add(cyl(r, r, .24, 8), granite, { p: [0, y, 0] });
    K.add(tor(r, .102, 8), bronze, { p: [0, y + .092, 0], r: flat });
  }
  for (let j = 0; j < 6; j++) {
    const a = TAU * j / 6, x = 1.123 * sin(a), z = 1.123 * cos(a);
    K.add(cyl(.083, .138, 3.64, 7), bronze, { p: [x, 2.693, z] });
    K.add(cone(.234, 2.118, 5), pale, { p: [x, 5.376, z] });
    spar(K, [x, 4.508, z], [0, 7.351, 0], .096, bronze);
  }
  K.add(cone(1.168, 2.96, 6), blue, { p: [0, 5.987, 0], tex: ['tile'] });
  K.add(sph(.166, 8), bronze, { p: [0, 7.348, 0] });
  K.add(cone(.082, 1.21, 7), bronze, { p: [0, 7.792, 0] });
  return K;
}

// A bowed stone singer with a book, carved into a ribbed block of ice.
export function cantor() {
  const K = new Kit();
  K.add(lathe([[1.056, 0], [1.048, .327], [.86, .462], [.767, 1.043], [.943, 1.167], [0, 1.167]], 8), blue, { tex: ['ashlar'] });
  K.add(tor(.87, .081, 8), bronze, { p: [0, 1.173, 0], r: flat });
  K.add(sheet(30, 8, (u, v) => {
    const r = .728 - v * .38 + .26 * v ** 5 + .096 * cos(30 * PI * u) * (1 - .57 * v);
    return [r * sin(TAU * u), 1.194 + 2.59 * v, r * cos(TAU * u) * .816];
  }), pale, { tex: ['vein'] });
  for (const s of sides) {
    spar(K, [s * .425, 3.541, 0], [s * .607, 2.876, .27], .248, pale, .265, 10);
    spar(K, [s * .607, 2.876, .27], [s * .412, 3.087, .698], .26, pale, .169, 9);
    K.add(box(.498, .141, .741), bronze, { p: [s * .242, 3.226, .707], r: [.517, 0, .221 * s] });
    K.add(box(.471, .117, .718), snow, { p: [s * .232, 3.309, .747], r: [.517, 0, .221 * s] });
    for (let j = 0; j < 6; j++) {
      const x = s * (.67 + j * .112), y = 2.838 + j * .284;
      K.add(ico(1, 1), snow, { p: [x, y, -.398 - j * .07], r: [-.35, 0, -s * (.391 + j * .036)], s: [.208, .944, .17], tex: ['worn'] });
    }
  }
  K.add(sph(.432, 12), snow, { p: [0, 4.037, .061], s: [1, 1.29, 1.08], r: [.65, 0, 0] });
  K.add(sph(.324, 10), granite, { p: [0, 3.941, .267], s: [1, 1.19, .879], r: [.53, 0, 0] });
  K.add(tor(.623, .069, 22), bronze, { p: [0, 4.029, -.281], r: [.14, 0, 0] });
  return K;
}
