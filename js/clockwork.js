// Mechanisms are built in the XY plane, with the axle along Z. A whole
// wheel turns as a single mesh. Tooth counts also set the angular speeds.
import { T, TAU, box, cyl, cone, sph, tor } from './gfx.js';
import { Kit, place, lathe } from './props.js';
import { pivot, put } from './terrace_parts.js';

const { PI, sin, cos, sqrt } = Math;
export const cast = [0x3a302d, 0x746354], bronze = [0x82502b, 0xc18c44],
  gilt = [0xb77a30, 0xf2c771], gold = [0xe2ac56, 0xffde91], slate = [0x252732, 0x454653];
const face = [PI / 2, 0, 0];

// An open annulus with two bevels. The inner edge catches the light as
// well as the outer one. Each bearing has a bright cap and a dark seat.
function rim(K, r, b, h, colour, n = 40) {
  const q = r - b;
  K.add(lathe([[q, -h * .62], [q + b * .11, -h], [r - b * .13, -h], [r, -h * .56],
    [r, h * .56], [r - b * .13, h], [q + b * .11, h], [q, h * .62], [q, -h * .62]], n),
    colour, { r: face, tex: ['worn', 3] });
}

function bearing(K, x, y, z, radius) {
  for (const [r, h, colour] of [[1, .64, cast], [.86, .86, gilt], [.58, 1.05, bronze], [.31, 1.17, gold]])
    K.add(cyl(radius * r, radius * r, radius * h, 14), colour, { p: [x, y, z], r: face });
}

export function gear(teeth, metal = gilt) {
  const K = new Kit(), n = teeth > 32 ? 8 : 6;
  const pitch = TAU / teeth;
  rim(K, .946, .162, .051, metal, Math.max(24, teeth));
  K.add(tor(.819, .018, 32), gold, { p: [0, 0, .045] });
  K.add(tor(.921, .014, 32), cast, { p: [0, 0, .053] });
  for (let i = 0; i < teeth; i++) {
    const a = i * pitch;
    K.add(box(.143, pitch * .48, .112), metal, { p: [cos(a) * .958, sin(a) * .958, 0], r: [0, 0, a] });
  }
  for (let i = 0; i < n; i++) {
    const a = TAU * i / n;
    K.add(box(.724, .105, .092), metal, { p: [cos(a) * .46, sin(a) * .46, 0], r: [0, 0, a], tex: ['worn'] });
    K.add(box(.515, .025, .014), bronze, { p: [cos(a) * .47, sin(a) * .47, .047], r: [0, 0, a] });
    K.add(cyl(.031, .034, .028, 6), cast, { p: [cos(a) * .86, sin(a) * .86, .067], r: face });
  }
  bearing(K, 0, 0, 0, .222);
  return K;
}

export function wheel(w, K, x, y, z, r, speed, a = 0, flat = false, phase = 0) {
  return pivot(w, K, x, y, z, a, (m, t) => {
    m.scale.setScalar(r);
    m.rotation.set(flat ? -PI / 2 : 0, 0, phase + t * speed);
  });
}

function hand(length, thick, k) {
  const K = new Kit(), r = length;
  K.add(box(r * 1.12, thick, .026), slate, { p: [r * .278, 0, 0] });
  K.add(box(r * .90, thick * .38, .034), gold, { p: [r * .373, 0, .003] });
  K.add(tor(thick * 1.13, thick * .29, 16), gilt, { p: [-r * .28, 0, 0], s: [1, 1, .41] });
  K.add(tor(thick * 1.45, thick * .29, 16), bronze, { p: [r * .63, 0, 0], s: [1, 1, .36] });
  K.add(cone(thick * 1.39, r * .25, 4), k ? bronze : gold, { p: [r * .871, 0, .023], r: [0, 0, -PI / 2], s: [1, 1, .18] });
  K.add(cyl(thick * 1.29, thick * 1.29, .049, 18), gilt, { r: face });
  return K;
}

export function clock(w, p, r, gears) {
  const well = r * .52, rate = .23;
  const skirt = new Kit();
  skirt.add(tor(well, .071, 64), gilt, { r: face });
  skirt.add(tor(well * .971, .061, 64), bronze, { r: face, p: [0, -.16, 0] });
  put(w, skirt, p.x, -.009, p.z);
  // 30 teeth in the centre and five 20-tooth wheels around it. The
  // circumferences mesh, the smaller gears counter-rotate 1.5x as fast.
  wheel(w, gears.main, p.x, -.249, p.z, well * .419, rate, 0, true);
  for (let i = 0; i < 5; i++) {
    const a = TAU * i / 5;
    wheel(w, gears.small, p.x + cos(a) * well * .681, -.249, p.z - sin(a) * well * .681,
      well * .279, -rate * 1.5, 0, true, PI / 20);
  }
  wheel(w, hand(r * .866, r * .018, 0), p.x, .082, p.z, 1, -TAU / 74, 0, true, .86);
  wheel(w, hand(r * .621, r * .028, 1), p.x, .145, p.z, 1, -TAU / (74 * 12), 0, true, 2.64);
  const pin = new Kit();
  pin.add(cyl(.22, .31, .12, 16), cast, { p: [0, .163, 0] });
  pin.add(cyl(.185, .2, .087, 16), gold, { p: [0, .237, 0] });
  put(w, pin, p.x, 0, p.z);
}

export function pendulum(w, x, y, z, a, length, phase, size = 1) {
  const K = new Kit(), r = 1.39 * size;
  K.add(cyl(.091, .14, length, 9), bronze, { p: [0, -length / 2, 0] });
  for (const s of [-1, 1]) {
    K.add(cyl(.047, .04, length * .87, 6), gold, { p: [s * .16, -length * .52, 0] });
    K.add(box(.45, .22, .32), cast, { p: [0, -(s > 0 ? .16 : .72) * length, 0] });
  }
  const head = new Kit();
  head.add(sph(1, 24), bronze, { s: [1, 1, .36], tex: ['aged', 2] });
  for (const [r, b] of [[1, .071], [.86, .042], [.75, .036]])
    head.add(tor(r, b, 28), gold, { p: [0, 0, (1 - r) * 1.1] });
  for (let i = 0; i < 16; i++) {
    const t = i * TAU / 16;
    head.add(cone(i % 2 ? .052 : .083, i % 2 ? .26 : .49, 4), gilt,
      { p: [.49 * cos(t), .49 * sin(t), .292], r: [0, 0, t - PI / 2] });
  }
  bearing(head, 0, 0, .319, .253);
  K.put(head, place(0, -length, 0, 0, r));
  K.add(cone(.19, .73, 6), gilt, { p: [0, -length - r - .31, 0], r: [PI, 0, 0] });
  const anchor = new Kit();
  bearing(anchor, 0, 0, 0, .71 * size);
  put(w, anchor, x, y, z, a);
  pivot(w, K, x, y, z, a, (m, t) => { m.rotation.z = .48 * sin(t * sqrt(9.81 / length) + phase); });
}

// Three independently inclined orbital planes with small bronze planets.
// The outer section is studded, so slow precession is visible from above.
export function armillary(w, x, y, z, size) {
  for (let i = 0; i < 3; i++) {
    const K = new Kit(), r = 1 - i * .176;
    rim(K, r, .056, .021, i === 1 ? bronze : gilt, 60);
    K.add(tor(r - .012, .011, 54), gold, { p: [0, 0, .019] });
    for (let k = 0; k < 48; k++) {
      const a = TAU * k / 48;
      K.add(box(k % 4 ? .034 : .069, .012, .051), k % 4 ? cast : gold,
        { p: [(r - .029) * cos(a), (r - .029) * sin(a), 0], r: [0, 0, a] });
    }
    K.add(sph(.118, 14), i === 1 ? slate : gilt, { p: [0, r, 0], tex: ['vein'] });
    K.add(tor(.122, .012, 16), gold, { p: [0, r, 0], r: [1.14, .18, .43] });
    K.add(sph(.059, 10), gold, { p: [0, -r, 0] });
    pivot(w, K, x, y, z, 0, (m, t) => {
      m.scale.setScalar(size);
      m.rotation.set(.69 + i * .89, (i % 2 ? -.087 : .067) * t + i * 1.1, i * 2.72 + t * .137);
    });
  }
  const sun = new Kit();
  sun.add(sph(.247, 22), gold, { tex: ['vein'] });
  for (let i = 0; i < 10; i++) sun.add(tor(.251, .009, 24), bronze, { r: [0, i * PI / 10, 0] });
  for (let i = -2; i <= 2; i++) sun.add(tor(sqrt(.251 ** 2 - (.081 * i) ** 2), .011, 22), bronze, { r: face, p: [0, .081 * i, 0] });
  put(w, sun, x, y, z).scale.setScalar(size);
  w.halos.push([x, y, z, size * 1.22, 0xffc164]);
}
