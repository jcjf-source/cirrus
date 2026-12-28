// Broken classical stone in the final realm. The split at the head of
// each drum is cut through both the fluted shaft and the end cap.
import { T, TAU, box, cyl, cone, tor, rng } from './gfx.js';
import { Kit, lathe, sheet } from './props.js';
import { flat } from './realm_stone.js';
import { chain } from './rigging.js';

const { PI, sin, cos, atan2, round, max, ceil } = Math;
export const white = [0xa09487, 0xefe2c9], soot = [0x322931, 0x675249], dark = [0x14121a, 0x403231],
  old = [0x665752, 0xbcae99], bronze = [0x6b3a1e, 0xd69642], gold = [0xad6021, 0xffde89];

export function pier(seed) {
  const R = rng(seed), K = new Kit(), n = 24, drops = Array.from({ length: n }, () => R(-.436, .631));
  const slope = R(-.76, .82);
  const g = cyl(1.432, 1.699, 10.98, n), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i);
    const j = (round(atan2(x, z) * n / TAU) + n) % n;
    const k = j % 2 ? 1.017 : .973;
    pos.setXYZ(i, x * k, y + (y > 0 ? drops[j] + x * slope + z * .37 : 0), z * k);
  }
  K.add(g, soot, { p: [0, 6.84, 0], tex: ['aged', 2.5], flat: true });
  K.add(lathe([[2.52, -12.6], [2.357, .127], [2.52, .242], [2.527, .631], [2.167, .863], [1.946, 1.365],
    [1.978, 1.69], [1.688, 2.176], [0, 2.176]], 12), dark, { tex: ['ashlar'] });
  for (const [y, r, h] of [[.513, 2.54, .187], [1.31, 2.09, .37], [1.71, 2.019, .142], [2.52, 1.73, .163],
    [4.171, 1.701, .513], [7.87, 1.658, .765], [10.056, 1.563, .238]]) {
    K.add(cyl(r, r + .029, h, 24), bronze, { p: [0, y, 0], tex: ['worn'] });
    K.add(tor(r, .073, 24), gold, { p: [0, y + h * .45, 0], r: flat });
  }
  for (let j = 0; j < 12; j++) {
    const a = TAU * j / 12;
    const x = sin(a), z = cos(a);
    K.add(box(.12, 2.943, .082), old, { p: [1.602 * x, 5.831, 1.602 * z], r: [0, a, 0] });
    K.add(box(.326, .326, .143), dark, { p: [1.627 * x, 7.823, 1.627 * z], r: [0, a, .785] });
    K.add(cyl(.095, .126, .156, 6), gold, { p: [1.687 * x, 7.823, 1.687 * z], r: [PI / 2, 0, -a] });
  }
  K.add(tor(.729, .178, 16), bronze, { p: [0, 8.07, 1.954], r: [0, PI / 2, 0] });
  return K;
}

export function arcade() {
  const K = new Kit();
  for (const s of [-1, 1]) {
    const x = s * 3.576;
    K.add(box(1.338, 12.74, 1.263), old, { p: [x, 1.83, 0], tex: ['ashlar'] });
    K.add(cyl(.312, .516, 8.832, 10), white, { p: [x, .881, .741], tex: ['vein'] });
    for (const y of [.183, 1.098, 4.607, 4.993]) {
      K.add(box(1.462, .293, 1.889), soot, { p: [x, y, .177], tex: ['vein'] });
      K.add(box(1.487, .093, 1.972), bronze, { p: [x, y + .172, .177] });
    }
  }
  // Each wedge ends on the lintel. Leave fine shadows at the joints.
  for (let i = 0; i < 15; i++) {
    const a = PI * (i + .019) / 15, b = PI * (i + .987) / 15;
    const X = t => 2.91 * cos(t), Y = t => 4.973 + 2.91 * sin(t);
    const profile = new T.Shape();
    profile.moveTo(X(a), Y(a)); profile.lineTo(X(b), Y(b));
    profile.lineTo(X(b), 8.183); profile.lineTo(X(a), 8.183); profile.closePath();
    K.add(new T.ExtrudeGeometry(profile, { bevelEnabled: false, depth: 1.26 }), i % 3 ? old : white, { p: [0, 0, -.63], tex: ['aged'] });
  }
  for (const [r, t] of [[2.913, .103], [3.089, .071]]) K.add(tor(r, t, 24, PI), bronze, { p: [0, 4.973, .706] });
  for (const [y, d, c] of [[8.225, .531, dark], [8.46, .136, gold], [8.696, .323, white]])
    K.add(box(8.496, d, 1.997), c, { p: [0, y, 0], tex: ['vein'] });
  K.add(box(1.184, .847, 1.734), bronze, { p: [0, 7.897, .022], r: [0, 0, PI / 4] });
  return K;
}

export function stands(K, r, a, b, rows) {
  const n = max(1, ceil((b - a) * r / 2.731));
  const face = (r0, y0, r1, y1, c) => {
    K.add(sheet(n, 1, (u, v) => {
      const angle = a + u * (b - a), d = r0 + (r1 - r0) * v;
      return [d * sin(angle), y0 + v * (y1 - y0), d * cos(angle)];
    }), c, { two: true, tex: ['vein', n * .57] });
  };
  for (let j = 0; j < rows; j++) {
    const d = r + .723 * j, y = .347 * j;
    face(d, y - .022, d, y + .327, soot);
    face(d, y + .283, d - .048, y + .381, bronze);
    face(d - .047, y + .372, d + .726, y + .371, j % 3 ? white : old);
  }
  const end = r + .723 * rows;
  face(end, rows * .347, end, -10.386, soot);
  for (const angle of [a, b]) {
    for (let j = 0; j < rows; j++) {
      const d = r + .723 * (j + .5), h = .347 * (j + 1);
      K.add(box(.286, h + 5.17, .748), old, { p: [d * sin(angle), (h - 5.17) / 2, d * cos(angle)], r: [0, angle, 0], tex: ['ashlar'] });
    }
  }
}

// A chain cannot change pitch at its midpoint. Hang the links against
// the tangent at each connection, including the long runs out to sea.
export function tie(K, a, b, sag, heavy = false) {
  chain(K, a, b, sag, heavy ? .234 : .156);
}

// The west chain is still wound round its capstan. Link by link the
// winding crosses the drum, with the free end paid out over the parapet.
export function windlass() {
  const K = new Kit(), y = 3.68;
  K.add(box(6.2, 1.49, 8.45), old, { p: [0, -.39, 0], tex: ['ashlar'] });
  K.add(cyl(1.6, 1.6, 4.91, 32), dark, { p: [0, y, 0], r: flat, tex: ['aged'] });
  for (const s of [-1, 1]) {
    const z = s * 3.63;
    K.add(box(5.85, .4, 1.33), bronze, { p: [0, .47, z] });
    K.add(cyl(1.25, 2.74, 3.93, 4), soot, { p: [0, 2.51, z], r: [0, PI / 4, 0], s: [1.29, 1, .48], tex: ['vein'] });
    K.add(cyl(.77, .77, 2.59, 16), bronze, { p: [0, y, z], r: flat });
    K.add(cyl(.35, .36, .28, 8), gold, { p: [0, y, s * 4.91], r: flat });
    for (const [r, b, colour] of [[3.26, .13, gold], [3.01, .29, soot], [2.73, .1, bronze], [1.61, .21, bronze]])
      K.add(tor(r, b, 32), colour, { p: [0, y, 2.42 * s] });
    for (let j = 0; j < 12; j++) {
      const a = TAU * j / 12;
      K.add(box(3.37, .31, .44), bronze, { p: [1.72 * cos(a), y + 1.72 * sin(a), 2.42 * s], r: [0, 0, a] });
      K.add(box(.36, .42, .57), gold, { p: [3.23 * cos(a), y + 3.23 * sin(a), 2.42 * s], r: [0, 0, a] });
    }
  }
  for (let i = 0; i < 32; i++) {
    const a = .5 * PI + TAU * i / 8;
    const link = tor(.483, .214, 12);
    link.scale(1.8, 1, 1); link.rotateX(i % 2 ? PI / 2 : 0);
    K.add(link, soot, { p: [1.937 * cos(a), y + 1.937 * sin(a), i / 8 - 1.91], r: [0, 0, a + PI / 2] });
  }
  tie(K, [0, y + 1.93, 2.1], [-52, -14.2, 2.1], 3.914, true);
  return K;
}

// Only the two ends of the broken diadem are still upright.
export function diadem(arc) {
  const K = new Kit();
  for (const [r, t, c] of [[6.7, .23, bronze], [6.93, .11, gold], [7.36, .41, soot], [7.78, .13, gold]])
    K.add(tor(r, t, 32, arc), c, { tex: ['worn', 3] });
  for (let j = 0; j < arc * 6; j++) {
    const a = (j + .25) / 6, h = j % 2 ? 1.3 : 2.51;
    K.add(cone(.56, h, 4), j % 2 ? bronze : gold, { p: [(7.67 + .5 * h) * cos(a), (7.67 + .5 * h) * sin(a), 0], r: [0, 0, a - PI / 2] });
    K.add(box(.59, .59, .97), bronze, { p: [7.37 * cos(a), 7.37 * sin(a), 0], r: [0, 0, a + PI / 4] });
    K.add(cyl(.19, .18, .22, 6), white, { p: [7.37 * cos(a), 7.37 * sin(a), .56], r: flat });
  }
  return K;
}
