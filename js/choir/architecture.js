// Pointed arches, a spine of cut blue stone framed in worn brass. Everything
// is modelled on both faces, including the gallery behind the rose.
import { TAU, cyl } from '../gfx.js';
import { lathe } from '../props.js';
import { BOTH, GOLD, BRASS, PALE, SLATE, LEAD, rod, arch } from './stone.js';

const { sin, cos, PI } = Math;

// Neck rings, carved bases and the separate attached shafts of a compound pier.
export function shaft(k, x, y, z, h, r, sides = 8) {
  const bands = [
    [1.46, 0],
    [1.46, 0.32],
    [1.24, 0.44],
    [1.12, 0.7],
    [0.97, 0.73],
    [0.97, 0.93],
    [0.79, 1.08],
  ].map(([a, b]) => [a * r, b * r]);
  for (const [a, b] of [
    [0.74, 1.09],
    [0.86, 0.95],
    [0.92, 0.68],
    [1.23, 0.54],
    [1.33, 0.2],
    [1.33, 0],
  ])
    bands.push([a * r, h - b * r]);
  k.add(lathe(bands, sides), SLATE, { p: [x, y, z], tex: ['ashlar', 2] });
  for (let i = 0; i < sides; i++) {
    const a = (TAU * i) / sides;
    k.add(cyl(r * 0.12, r * 0.16, h - r * 1.76, 5, true), i % 2 ? PALE : BRASS, {
      p: [x + r * 0.76 * sin(a), y + h * 0.5, z + r * 0.76 * cos(a)],
    });
  }
  for (const [offset, u] of [
    [r * 0.39, 1.37],
    [r * 0.71, 1.14],
    [h * 0.29, 0.99],
    [h - r, 0.98],
    [h - r * 0.33, 1.37],
  ]) {
    k.add(cyl(u * r, u * r, r * 0.13, sides), GOLD, { p: [x, y + offset, z] });
  }
}

export function cap(k, x, y, z, r) {
  k.add(
    lathe(
      [
        [r * 1.42, 0],
        [r * 1.42, r * 0.33],
        [r * 1.18, r * 0.45],
        [r, r * 1.4],
        [r * 0.84, r * 1.47],
        [0.08 * r, r * 6.46],
        [0, r * 6.8],
      ],
      8
    ),
    [0x202332, 0x59617b],
    { p: [x, y, z], tex: ['tile'] }
  );
  for (let i = 0; i < 8; i++) {
    const a = i * PI * 0.25;
    rod(k, [x + r * sin(a), y + r * 1.18, z + r * cos(a)], [x, y + r * 6.9, z], r * 0.071, BRASS, r * 0.023, 4);
  }
  k.add(cyl(0, 0.22 * r, 2.1 * r, 6), GOLD, { p: [x, y + 6.81 * r, z] });
}

export function ogive(k, x, y, z, half, rise, width) {
  arch(k, x, y, z, half, rise, width, SLATE, width * 1.3, 14);
  for (const s of BOTH) {
    arch(k, x, y, z + width * 1.08 * s, half, rise, width * 0.33, PALE, width * 0.37);
    arch(k, x, y, z + width * s * 0.72, half - width * 0.62, rise - width * 0.62, width * 0.13, GOLD);
  }
}

export function architecture(c) {
  const { w, k, mount, solid } = c;
  function pier(x, y, z, h, r, spire = true) {
    shaft(k, x, y, z, h, r);
    if (spire) cap(k, x, y + h, z, r);
    solid(x, y, z, r * 1.33);
  }
  function lantern(x, y, z, scale = 1, foot = true) {
    mount(x, y, z, 0, scale, (K, G) => {
      K.add(
        lathe(
          [
            [0.31, 0],
            [0.31, 0.13],
            [0.23, 0.18],
            [0.18, 0.3],
            [0.1, 0.38],
            [0.094, 1.08],
            [0.15, 1.28],
            [0.27, 1.38],
            [0.29, 1.47],
            [0, 1.47],
          ],
          8
        ),
        BRASS
      );
      for (const [a, b, h, at] of [
        [0.23, 0.23, 0.044, 0.23],
        [0.15, 0.15, 0.06, 0.99],
        [0.295, 0.295, 0.062, 1.43],
        [0.33, 0.31, 0.09, 2.1],
        [0.031, 0.15, 0.35, 2.57],
      ])
        K.add(cyl(a, b, h, 6), GOLD, { p: [0, at, 0] });
      K.add(cyl(0.052, 0.38, 0.41, 6), [0x231b21, 0x836441], { p: [0, 2.31, 0] });
      for (let j = 0; j < 6; j++) {
        const a = (j * TAU) / 6;
        const v = (r, Y) => [sin(a) * r, Y, cos(a) * r];
        rod(K, v(0.22, 1.43), v(0.28, 2.08), 0.031, LEAD);
        rod(K, v(0.26, 1.88), v(0.34, 2.18), 0.03, GOLD, 0.009);
      }
      G.add(cyl(0.238, 0.176, 0.62, 6), [0xff852f, 0xffdf8e], { p: [0, 1.77, 0] });
    });
    const h = y + scale * 1.78;
    w.halos.push([x, h, z, scale * 3.65, 0xffab53]);
    w.lamps.push([x, h, z, 0.89 * scale, y, 0xffae5a, 4.1 * scale]);
    if (foot) solid(x, y, z, 0.26 * scale);
  }
  return { pier, lantern };
}
