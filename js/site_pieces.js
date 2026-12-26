// Movable and breakable props. Geometry is shared, while colours, warping
// and hit tests belong to the individual object on this island.
import { T, ico, cyl, sph, tor } from './gfx.js';
import { sculpture, pear, groundBand, HONEY, LEAF } from './orchard_props.js';
import { propHere, prop } from './realmprops.js';

const { PI, sin, cos } = Math;
const ivory = [0x9c7d85, 0xfff7de], gold = [0x965018, 0xffdf81], tile = [0x142454, 0x5cd3f4];
const wood = [0x422343, 0xcb8062], leaf = [0x19423a, 0x92dbc0];
export const WATER = 0x70e4ff;

export function urn() {
  if (propHere('blueUrn')) return prop('blueUrn').children[0];
  return sculpture('blue-urn', g => {
    g.add(cyl(0.47, 0.65, 0.19, 12), gold, { p: [0, 0.11, 0] })
      .add(sph(0.72), tile, { p: [0, 0.95, 0], s: [1, 1.2, 1] })
      .add(cyl(0.47, 0.33, 0.56, 16), ivory, { p: [0, 1.79, 0] })
      .add(cyl(0.42, 0.47, 0.09, 16), tile, { p: [0, 2.05, 0] });
    for (const [r, y] of [[0.48, 0.36], [0.72, 1.02], [0.55, 1.51], [0.48, 2.08]]) {
      g.add(tor(r, 0.055, 20), gold, { p: [0, y, 0], r: [PI / 2, 0, 0] });
    }
    for (const sign of [-1, 1]) g.add(tor(0.34, 0.07, 14), gold, { p: [0.61 * sign, 1.48, 0], s: [1, 1.38, 1] });
    for (let i = 0; i < 9; i++) {
      const a = i * 2 * PI / 9;
      g.add(ico(0.15, 0), ivory, { p: [sin(a) * 0.69, 0.89, cos(a) * 0.69], s: [0.72, 2, 0.75] });
    }
  });
}

export function bough() {
  if (propHere('boughFoot')) return prop('boughFoot'); // as wide and as high as this one
  const group = new T.Group();
  group.add(sculpture('bough', g => {
    g.add(cyl(0.43, 0.66, 0.58, 9), ivory, { p: [0, 0.29, 0] })
      .add(tor(0.51, 0.08, 12), gold, { p: [0, 0.55, 0], r: [PI / 2, 0, 0] })
      .add(cyl(0.1, 0.22, 1.4, 6), wood, { p: [0, 1.05, -0.25], r: [-0.24, 0, 0] });
    for (const d of [-1, 1]) {
      g.add(cyl(0.07, 0.14, 1.65, 7), wood, { p: [d * 0.5, 1.52, -0.24], r: [0, 0, -d * 0.71] });
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4;
        g.add(ico(0.26), i % 3 ? leaf : [0xdf5488, 0xffffdb], {
          p: [d * 0.85 + sin(a) * 0.35, 1.74 + i * 0.13, cos(a) * 0.41 - 0.23],
          s: [1.55, 0.57, 1], r: [0, a, d * 0.54],
        });
      }
    }
  }));
  const model = pear();
  model.position.set(0, 0.96, 0.27);
  group.add(model);
  return group;
}

export function plate(pool = false) {
  if (pool && propHere('mirrorPool')) return prop('mirrorPool'); // full size already; its water is the child called 'water'
  if (!pool && propHere('offering')) {
    const dish = prop('offering'), honey = groundBand(1.28, 1.13, HONEY);
    honey.position.y = 0.21;
    dish.add(honey);
    return dish;
  }
  const g = new T.Group();
  const bowl = sculpture('plate', geo => {
    geo.add(cyl(1.44, 1.19, 0.15, 30), ivory, { p: [0, 0.095, 0] })
      .add(tor(1.35, 0.11, 36), gold, { p: [0, 0.21, 0], r: [PI / 2, 0, 0] });
    for (let i = 0; i < 12; i++) {
      const a = i * PI / 6;
      geo.add(ico(0.108, 0), tile, { p: [sin(a) * 1.35, 0.29, cos(a) * 1.35] });
    }
  });
  const band = groundBand(1.28, pool ? 0 : 1.13, pool ? 0x145282 : HONEY);
  band.position.y = 0.21;
  g.add(bowl, band);
  if (pool) g.scale.set(1.55, 1.5, 1.55);
  return g;
}

export function breakable(g, group, at, kind, cut) {
  const model = kind === 'urn' ? urn() : bough();
  const ring = groundBand(1.13, 1.02, kind === 'urn' ? WATER : LEAF);
  const m = new T.Group();
  m.add(model, ring);
  m.position.set(at.x, 0, at.z);
  const item = { x: at.x, z: at.z, r: 0.86, kind, cut };
  item.fx = g.fx.add(m, Infinity, () => {
    ring.material.opacity = 0.64 + 0.32 * sin(4 * g.time + at.x);
  });
  group.push(item);
  return item;
}
