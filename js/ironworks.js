// The foundry casts a wing in two layers. Rows of overlapping vanes sit
// on a wrought spar with the fixing bolts and the hinge still showing.
import { TAU, box, cyl, tor, sph, cone } from './gfx.js';
import { Kit, place, lathe, sheet } from './props.js';
import { pierced, pinnacle } from './gothic.js';
import { spar, timber, chain } from './rigging.js';
import { pivot } from './terrace_parts.js';
import { flat } from './realm_stone.js';

const { sin, cos, PI, ceil, max, pow } = Math;
export const iron = [0x1a181d, 0x574d4c], steel = [0x403735, 0x94877d], copper = [0x552e24, 0xc77742];
export const gilt = [0x915021, 0xffcf74], rim = [0x301e1a, 0x99704a];

export function wing(blank = false) {
  const K = new Kit();
  for (let row = 0; row < (blank ? 1 : 2); row++) {
    const n = row ? 10 : 8;
    for (let i = n - 1; i >= 0; i--) {
      const t = i / (n - 1), l = (row ? 1.97 : 4.07) * (.67 + t * .34);
      const x = t * 3.07, y = .063 + 2.94 * t - .89 * t * t, a = 1.044 - t * 1.99 + row * .36;
      const at = (u, v, h = 0) => {
        const w = .483 * (1 - .38 * t) * pow(max(0, sin(v * PI)), .54);
        const dx = v * l, dy = (u * 2 - 1) * w + v * v * .405 - .73 * v * (1 - v);
        return [x + dx * cos(a) + dy * sin(a), y - dx * sin(a) + dy * cos(a),
          .43 - t * .43 + row * .34 + w * .37 * sin(PI * u) - v * .27 + h];
      };
      if (!blank || i % 2 === 1)
        K.add(sheet(4, 8, (u, v) => at(u, v)), blank ? steel : i % 3 ? gilt : [0x855127, 0xffdd99], { tex: ['worn'], two: true });
      for (let j = 0; j < 3; j++)
        spar(K, at(.5, j * .316, .023), at(.5, (j + 1) * .316, .023), blank ? .107 : .046 - .011 * j, blank ? copper : rim, blank ? .077 : .033 - .011 * j, 5);
    }
  }
  for (let i = 0; i < 6; i++) {
    const point = t => [3.17 * t, 2.95 * t - .847 * t * t, .84 - .43 * t];
    spar(K, point(i / 6), point((i + 1) / 6), .23 - .018 * i, copper, .21 - .018 * i);
    const p = point(i / 6);
    K.add(sph(.146, 7), gilt, { p: [p[0], p[1], p[2] + .129] });
  }
  K.add(tor(.483, .104, 16), gilt, { p: [0, 0, .875] });
  K.add(cyl(.44, .454, .574, 12), iron, { p: [0, 0, .601], r: flat });
  return K;
}

export function panoply(vane) {
  const K = new Kit();
  for (const s of [-1, 1]) {
    if (vane) {
      K.put(vane, place(.56 * s, .52, 0, -.144 * s, [s, 1, 1]));
      chain(K, [s * 3.5, 2.74, .46], [s * 3.5, 7.23, .04], .15, .081);
    } else {
      // The travelling block bears the weight on the hinge itself.
      chain(K, [s * .67, 1.39, .21], [s * 1.83, 7.23, 0], .039, .091);
      K.add(cyl(.36, .36, 1.22, 10), copper, { p: [s * .62, .52, .37], r: flat });
    }
  }
  K.add(lathe([[0, -3.34], [.71, -1.35], [.965, .93], [.71, 1.68], [.376, 1.87], [0, 1.81]], 9), iron, { s: [1, 1, .71], tex: ['aged'] });
  K.add(cone(.418, 3.94, 5), gilt, { p: [0, -.952, .661], r: [PI, 0, 0] });
  K.add(tor(1.24, .09, 24), gilt, { p: [0, .99, .19] });
  K.add(tor(.83, .11, 19), copper, { p: [0, .98, .43] });
  for (const y of [.47, 1.46]) K.add(cyl(1.04, 1, .165, 9), gilt, { p: [0, y, 0], s: [1, 1, .72] });
  chain(K, [0, 1.91, 0], [0, 7.23, 0], .08, .113);
  return K;
}

// Both wings rotate around their fixing pins. Roll the trial pair through
// a long upstroke and a shorter power stroke before the finished casting.
export function flightRig(w, vane, x, y, z, scale) {
  for (const side of [-1, 1]) {
    const k = new Kit();
    k.put(vane, place(0, 0, 0, 0, [side, 1, 1]));
    const hinge = pivot(w, k, x + .62 * side * scale, y + .52 * scale, z, -.144 * side, (m, t) => {
      const a = t * 1.26;
      m.rotation.z = side * (.036 + .307 * sin(a - .37 * cos(a)));
    });
    hinge.scale.setScalar(scale);
  }
}

export function truss(K, width, y, z, h = 1.35) {
  for (const dy of [0, h]) K.add(box(width + .36, .24, .51), iron, { p: [0, y + dy, z] });
  const n = ceil(width / (h * 1.57));
  for (let i = 0; i < n; i++) {
    const x = width * (i / n - .5);
    for (const s of [0, 1]) timber(K, [x, y + s * h, z], [x + width / n, y + (1 - s) * h, z], .141, .178, steel);
    K.add(cyl(.164, .167, .669, 6), copper, { p: [x, y + h, z], r: flat });
  }
}

export function arch() {
  const K = new Kit();
  pierced(K, 10.5, 18.43, { w: 4.1, spring: 9.97, rise: 7.08, col: [0x211c22, 0x716058], open: true });
  K.add(box(10.54, 1.3, 2.86), iron, { p: [0, 18.29, 0], tex: ['ashlar'] });
  K.add(box(10.57, .2, 2.9), rim, { p: [0, 18.84, 0] });
  for (const s of [-1, 1]) {
    const x = s * 4.81;
    K.add(box(1.05, 31.79, 2.4), iron, { p: [x, -5.09, 0], tex: ['ashlar', .58] });
    K.add(cyl(.44, .631, 28, 10), steel, { p: [x, -3.94, 1.25], tex: ['vein'] });
    for (const y of [-.24, 1.14, 8.98, 9.63, 10.15]) K.add(cyl(.77, .731, .324, 9), rim, { p: [x, y, 1.16] });
  }
  pinnacle(K, 4.82, 18.96, 0, 2.31, 6.37);
  return K;
}

// An open crucible, chimney bands, tuyères and the flanged mouth of the
// tap. The moving stream starts in the throat of the tap at (0, 3, 2.9).
export function furnace() {
  const K = new Kit();
  K.add(lathe([[2.77, -.12], [2.81, .58], [2.42, 1.04], [2.28, 4.2], [1.68, 5.81],
    [1.68, 8.93], [2.06, 9.68], [2.06, 10.12], [1.75, 10.12], [1.36, 9.04], [0, 9.04]], 22), iron, { tex: ['ashlar', 1.15] });
  for (const [r, y] of [[2.79, .51], [2.44, 1.28], [2.33, 4.11], [1.73, 5.81], [1.74, 6.39], [1.74, 8.71], [2.04, 9.89]]) {
    K.add(cyl(r + .065, r + .069, .281, 24, true), rim, { p: [0, y, 0] });
    K.add(tor(r + .061, .069, 24), copper, { p: [0, y + .132, 0], r: flat });
  }
  for (let j = 0; j < 12; j++) {
    const a = j * TAU / 12;
    K.add(box(.13, 2.32, .23), steel, { p: [1.7 * sin(a), 7.55, 1.7 * cos(a)], r: [0, a, 0] });
    K.add(box(.219, 1.19, .071), [0xff7421, 0xc23f0d], { p: [1.67 * sin(a + .238), 7.43, 1.67 * cos(a + .238)], r: [0, a + .238, 0] });
    if (j < 2 || j > 10) continue;
    spar(K, [2.63 * sin(a), .6, 2.63 * cos(a)], [2.33 * sin(a), 4.22, 2.33 * cos(a)], .163, steel);
  }
  for (const s of [-1, 1]) {
    spar(K, [s * 2.05, 3.72, .06], [s * 2.89, 4.58, .06], .38, copper);
    spar(K, [s * 2.89, 4.58, .06], [s * 2.89, 6.62, .06], .38, copper);
    spar(K, [s * 2.89, 6.62, .06], [s * 1.63, 7.09, .06], .38, copper);
    for (const y of [4.53, 4.86, 6.32, 6.57]) K.add(cyl(.49, .48, .171), iron, { p: [s * 2.89, y, .06] });
  }
  K.add(cyl(1.275, 1.424, 1.084, 18, true), rim, { p: [0, 3, 2.37], r: flat, two: true });
  for (const [r, t] of [[1.282, .181], [.942, .193]]) K.add(tor(r, t), copper, { p: [0, 3, 2.91] });
  for (let j = 0; j < 12; j++) K.add(cyl(.103, .103, .248, 6), steel, { p: [1.26 * sin(j * PI / 6), 3 + 1.26 * cos(j * PI / 6), 3.008], r: flat });
  return K;
}

export function press(w, x, z, yaw, phase) {
  const K = new Kit(), hammer = new Kit();
  K.add(box(5.24, .84, 3.25), iron, { p: [0, .398, 0], tex: ['vein'] });
  K.add(box(3.4, .55, 2.51), copper, { p: [0, 1.05, 0] });
  K.add(box(2.74, .28, 2.21), [0xb52409, 0xffab32], { p: [0, 1.46, 0] });
  K.add(box(5.61, 1.07, 2.419), steel, { p: [0, 7.03, 0], tex: ['vein'] });
  for (const s of [-1, 1]) {
    K.add(cyl(.318, .46, 7.55, 9), steel, { p: [s * 2.25, 3.775, 0] });
    for (const y of [.91, 6.31, 7.57]) K.add(cyl(.592, .6, .34, 9), rim, { p: [s * 2.25, y, 0] });
    K.add(cone(.426, 1.31, 5), copper, { p: [s * 2.25, 8.37, 0] });
    hammer.add(box(.281, 1.45, 2.51), copper, { p: [s * 1.32, .93, 0] });
  }
  K.add(cyl(1.21, 1.31, 2.71, 12), iron, { p: [0, 8.43, 0] });
  K.add(cyl(1.26, 1.33, .394, 12), copper, { p: [0, 9.74, 0] });
  hammer.add(box(3.65, 1.67, 2.42), iron, { p: [0, 1.04, 0], tex: ['block'] });
  hammer.add(box(2.8, .34, 2.1), steel, { p: [0, .17, 0] });
  hammer.add(cyl(.68, .83, 5.43, 11), steel, { p: [0, 4.49, 0] });
  pivot(w, hammer, x, 0, z, yaw, (m, t) => {
    const f = (t * .29 + phase) % 1;
    const rise = f < .14 ? (1 - (f / .14) ** 2) : .5 - .5 * cos(PI * max(0, (f - .28) / .72));
    m.position.y = 1.589 + rise * 2.63;
  });
  w.lamps.push([x + sin(yaw) * 1.7, 1.68, z + cos(yaw) * 1.7, .93, 0, 0xff6921]);
  return K;
}
