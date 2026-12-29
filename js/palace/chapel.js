// 03 · A restrained window palette. A multitude of warm leaded lozenges
// behind cool stone, with an amber border and a single pearl roundel.
import { T, cyl, tor, rng, pbr } from '../gfx.js';
import { Kit, model, place, seeThrough, hero } from '../props.js';
import { shafts } from '../sky.js';
import {
  BOTH,
  SLATE,
  LEAD,
  ASH,
  PALE,
  BONE,
  BRASS,
  surface,
  rib,
  arch,
  bevel,
  lancet,
  needle,
  stone,
  rod,
  foil,
} from './stone.js';
import { arcade, tracery } from './bays.js';
import { light } from './heraldry.js';
import { pair } from './guard.js';
const { PI, max, min, abs, sqrt } = Math;

function lightGlass() {
  const m = pbr({ side: T.DoubleSide }, 'soft');
  m.onBeforeCompile = q => {
    seeThrough(q);
    q.fragmentShader = q.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float bright=sin(dot(vFP,vec3(19.2,8.13,22.6))+sin(vFP.y*23.))+sin(vFP.x*16.28+vFP.y*7.);
      outgoingLight=diffuseColor.rgb*(2.48+.1*bright)+.21*outgoingLight;
      #include <opaque_fragment>`
    );
  };
  m.customProgramCacheKey = () => 'ivory-glass';
  return m;
}

function glazing() {
  const k = new Kit(),
    R = rng(731);
  // Clip each panel to the same two-centre arch used by its reveals.
  const h = x => 12.4 + sqrt(max(0, 3.5625 ** 2 - (abs(x) + 1.5625) ** 2));
  const col = [0xc8d0cd, 0xf1e7cf, 0xc4cbcc, 0xeae3d0, 0xded0aa, 0xc3bfae];
  for (let i = 0; i < 10; i++) {
    const x = -1.994 + 0.399 * i;
    for (let j = 0; j <= 16; j++) {
      const y = 4.023 + 0.73 * j;
      if (y > h(x + 0.19)) break;
      const upper = q => max(y, min(y + 0.706, h(q)));
      const u = x + 0.381;
      const g = surface(
        [x, y, 0, u, y, 0, u, upper(u), 0, x, upper(x), 0],
        [0, 1, 2, 0, 2, 3],
        [0, 0, 1, 0, 1, 1, 0, 1]
      );
      k.add(g, i === 0 || i === 9 ? 0xb08a50 : col[Math.floor(R(6))]);
    }
  }
  return k;
}
function tracer() {
  const k = new Kit();
  stone(k, 0, 2, 0, 6, 4, 0.937, SLATE, 0, 'blocks');
  for (const y of [0.382, 1.03, 3.881]) stone(k, 0, y, 0, 6.042, 0.208, 1.649, PALE);
  for (let i = -2; i <= 2; i++) {
    const x = i * 1.054;
    arch(k, x, 2.217, 0.578, 0.499, 1.067, 0.082, ASH, 0.124, 7);
    for (const d of BOTH) stone(k, x + 0.493 * d, 1.642, 0.572, 0.114, 1.267, 0.242, ASH);
  }
  for (const d of BOTH) {
    const x = d * 2.624;
    stone(k, x, 9.206, 0, 1.159, 15.874, 1.534, SLATE, 0, 'ashlar');
    for (const z of [-0.67, 0.71]) {
      k.add(cyl(0.163, 0.193, 8.391, 8), ASH, { p: [d * 2.169, 8.2, z], tex: ['vein'] });
      arch(k, 0, 12.4, z, 2.289, 3.592, 0.127, PALE, 0.151, 11);
      arch(k, 0, 12.4, z * 1.147, 2.57, 4.02, 0.08, BRASS, 0.145);
      rod(k, [x, 3.74, z], [x, 15.55, z], 0.094, PALE, 0.082);
      for (const y of [3.98, 12.245, 15.589]) k.add(cyl(0.281, 0.308, 0.171, 7), BRASS, { p: [x, y, z] });
    }
    arch(k, 0.962 * d, 10.987, 0.116, 0.944, 1.892, 0.117, ASH, 0.158);
    for (const t of BOTH) {
      arch(k, 0.962 * d + 0.446 * t, 10.673, 0.171, 0.446, 0.964, 0.058, BRASS);
      stone(k, 0.962 * d + 0.446 * t, 7.571, 0.166, 0.031, 7.389, 0.069, LEAD);
    }
    stone(k, 0.962 * d, 7.542, 0.151, 0.091, 7.121, 0.177, LEAD);
    foil(k, d * 0.961, 11.892, 0.178, 0.367, ASH, 4, 0.054);
  }
  for (const y of [6.119, 8.318, 10.537]) stone(k, 0, y, 0.061, 4.031, 0.082, 0.064, LEAD);
  stone(k, 0, 8.441, 0.104, 0.159, 8.837, 0.192, ASH);
  arch(k, 0, 12.401, 0, 2.408, 3.861, 0.372, SLATE, 0.742, 12);
  foil(k, 0, 13.38, 0.138, 0.854, LEAD, 6, 0.092);
  foil(k, 0, 13.38, 0.247, 0.654, BRASS, 5, 0.037);
  stone(k, 0, 16.969, 0, 6.019, 1.496, 1.68, SLATE, 0, 'blocks');
  stone(k, 0, 17.82, 0, 6.231, 0.226, 1.922, PALE);
  for (let i = -2; i <= 2; i++) arch(k, i * 1.042, 16.437, 0.868, 0.514, 0.822, 0.076, ASH, 0.104, 6);
  return k;
}

function effigy() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 1.816, 0.389, 1.832, 0.282, ASH);
  k.add(cyl(0.542, 0.791, 2.196, 9), SLATE, { p: [0, 1.436, 0], tex: ['vein'] });
  for (const y of [0.63, 2.243, 2.44]) k.add(cyl(0.733, 0.795, 0.12, 10), BRASS, { p: [0, y, 0] });
  k.put(model('saint'), place(0, 2.441, 0, 0, 1.418), (_, y, c) => {
    const l = 0.31 + 0.23 * y + 0.21 * (c.r + c.g + c.b);
    c.setRGB(l, l * 0.879, l * 0.689);
  });
  k.add(tor(0.638, 0.052, 19), BRASS, { p: [0, 5.463, -0.434] });
  for (const d of BOTH) rod(k, [0.717 * d, 0.383, -0.51], [0.717 * d, 6.017, -0.49], 0.12, ASH, 0.14);
  arch(k, 0, 5.916, -0.435, 0.737, 1.28, 0.172, PALE, 0.937);
  needle(k, 0, 7.063, -0.381, 0.281, 1.543);
  return k;
}

function sanctuary() {
  const k = new Kit();
  for (const d of BOTH) {
    const x = d * 5.713;
    bevel(k, x, 0, 2.42, 6.039, 0.219, 0.89, 0.114, SLATE);
    stone(k, x, 1.374, 2.42, 5.987, 0.151, 0.546, PALE);
    for (let i = -4; i <= 4; i++) {
      const u = x + 0.681 * i;
      stone(k, u, 0.765, 2.412, 0.106, 1.09, 0.328, ASH);
      if (i < 4) arch(k, u + 0.34, 0.834, 2.445, 0.315, 0.457, 0.071, PALE, 0.133, 5);
    }
    for (const u of [x - 2.847, x + 2.847]) {
      stone(k, u, 0.915, 2.404, 0.441, 1.567, 0.566, SLATE);
      bevel(k, u, 1.598, 2.404, 0.66, 0.223, 0.673, 0.11, BRASS);
      lancet(k, u, 1.769, 2.404, 0.173, 0.542, BONE);
    }
    for (const x of [2.713, 7.845]) {
      const X = x * d,
        z = x > 6 ? 1.564 : -1.624;
      stone(k, X, 9.109, z, 0.97, 17.384, 1.189, LEAD, 0, 'blocks');
      for (const y of [0.111, 6.295, 12.063, 17.127]) bevel(k, X, y, z, 1.393, 0.379, 1.624, 0.149, ASH);
      k.add(cyl(0.213, 0.256, 11.222, 8), PALE, { p: [X, 11.392, z + 0.58], tex: ['vein'] });
      needle(k, X, 16.652, z, 0.548, 2.348);
      rib(
        k,
        [
          [X, 11.792, z],
          [X * 0.95, 14.585, z + 0.1],
          [X * 0.68, 16.594, 1.018],
          [0, 18.5, 1.001],
        ],
        0.236,
        PALE,
        0.262,
        7
      );
    }
    k.put(effigy(), place(3.216 * d, 0.044, 0.082, -d * 0.339));
  }
  tracery(k, 0, 17.493, 1.039, 0.984, 0.112, BRASS);
  arch(k, 0, 10.524, 1.324, 7.888, 7.894, 0.414, SLATE, 0.512, 16);
  arch(k, 0, 10.524, 1.788, 7.48, 7.542, 0.117, PALE, 0.174, 16);
  return k;
}
export function chapel(s, p) {
  const stonework = tracer(),
    panes = glazing(),
    beams = [];
  for (let j = -1; j <= 1; j++) {
    const x = j * 5.391,
      z = 22.5 + (j ? 1.107 : 2.443),
      a = PI + j * 0.597;
    s.model(p, '03 · lancet', stonework, x, 0, z, a);
    s.model(p, '03 · glass', panes, x, 0, z, a, false, s.glass);
    for (let n = -1; n <= 1; n++)
      beams.push([
        p.x + x * 0.397 + n * 2,
        p.y - 0.36,
        p.z + 5 + n * 1.94,
        2.51,
        p.x + x + n * 1.43,
        p.y + 12.9,
        p.z + z - 0.371,
        0.298,
      ]);
    s.w.halos.push([p.x + x, p.y + 8.631, p.z + z - 0.399, 8.971, 0xffeccc]);
  }
  s.w.g.add(shafts(beams, new T.Color(0xffefc8), s.w.time, hero));
  s.model(p, '03 · reliquary', sanctuary(), 0, 0, 22.5, PI);
  s.block(p, 0, 23.6, 17.392, 4.55, 0, 18.95);
  for (const d of BOTH) {
    s.block(p, 5.697 * d, 20.12, 6.119, 1.218, 0, 1.58);
    arcade(s, p, d * 22.903, -13.14, (-d * PI) / 2, 2, { flags: 2, chains: 1 });
    arcade(s, p, d * 22.903, 13.14, (-d * PI) / 2, 2, { flags: 2, chains: 1 });
    pair(s, p, d * 19.56, -12.016, (-d * PI) / 2, { fine: true });
    light(s, p, d * 8.506, 0, 18.81, 0.751);
    light(s, p, d * 18.441, 0, 6.248, 0.94);
  }
}

export function chantry(s, p) {
  const a = PI / 2;
  for (const [kit, glass] of [
    [tracer(), false],
    [glazing(), true],
  ]) {
    s.model(p, 'Oratory', kit, -7.4, 0, 0, a, !glass, glass ? s.glass : undefined).scale.setScalar(0.71);
  }
  s.block(p, -7.4, 0, 4.392, 1.621, a, 12.771);
  for (const d of BOTH) {
    s.model(p, 'Effigy', effigy(), -5.68, 0, d * 4.33, a - d * 0.374);
    s.block(p, -5.68, d * 4.33, 1.799, 1.799, a, 8.612);
    light(s, p, -3.33, 0, d * 2.339, 0.736);
  }
}
export { lightGlass };
