// 03 · A restrained window palette. A multitude of warm leaded lozenges
// behind cool stone, with an amber border and a single pearl roundel.
import { T, cyl, tor, rng, pbr } from '../gfx.js';
import { Kit, model, place, seeThrough, hero, sheet } from '../props.js';
import { shafts } from '../sky.js';
import {
  BOTH,
  SLATE,
  LEAD,
  ASH,
  PALE,
  BONE,
  BRASS,
  GOLD,
  BLOOD,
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
import { light, banner } from './heraldry.js';
import { spandrel, triforium, vault, lunette, tympanum } from './vault.js';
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
      outgoingLight=diffuseColor.rgb*(1.37+.09*bright)+.13*outgoingLight;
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
  const col = [0x9aabb7, 0xe3d5be, 0xb7bbb7, 0xf0dbc3, 0xd5be80, 0xb8afa3];
  for (let i = 0; i < 10; i++) {
    const x = -1.994 + 0.399 * i;
    for (let j = 0; j <= 16; j++) {
      const y = 4.023 + 0.73 * j;
      if (y > h(x + 0.19)) break;
      const upper = q => max(y, min(y + 0.706, h(q)));
      const u = x + 0.371;
      const g = surface(
        [x, y, 0, u, y, 0, u, upper(u), 0, x, upper(x), 0],
        [0, 1, 2, 0, 2, 3],
        [0, 0, 1, 0, 1, 1, 0, 1]
      );
      const centre = Math.abs(i - 4.5);
      const edge = centre > 4;
      const border = j === 0 || j === 8 || j === 11;
      const tint = edge
        ? j % 2
          ? 0x9b6837
          : 0xc9ad62
        : border
          ? centre < 1
            ? 0xc28b45
            : 0x978368
          : col[Math.floor(R(6))];
      k.add(g, tint);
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
      if (d === 1) arch(k, 0, 12.4, z, 2.289, 3.592, 0.127, PALE, 0.151, 11);
      if (d === 1) arch(k, 0, 12.4, z * 1.147, 2.57, 4.02, 0.08, BRASS, 0.145);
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
      // Set the rib on the face of the deep return. An inner rib that
      // runs through the masonry would leave two floating ends above the glass.
      if (x > 6)
        rib(
          k,
          [
            [X, 11.792, z],
            [X * 0.95, 14.585, z + 0.1],
            [X * 0.68, 16.594, 1.577],
            [0, 18.5, 1.587],
          ],
          0.236,
          PALE,
          0.262,
          7
        );
    }
    k.put(effigy(), place(3.216 * d, 0.044, 0.082, -d * 0.339));
  }
  tracery(k, 0, 17.382, 1.699, 1.076, 0.098, BRASS);
  for (const d of BOTH) foil(k, d * 1.659, 16.841, 1.493, 0.521, ASH, 4, 0.071);
  arch(k, 0, 10.524, 1.324, 7.888, 7.894, 0.414, SLATE, 0.512, 16);
  arch(k, 0, 10.524, 1.788, 7.48, 7.542, 0.117, PALE, 0.174, 16);
  return k;
}
// Project the actual pattern of leaded glass onto the flagstones. Each
// window uses its own frame and the same incident light direction. The
// projected colours fade where the light reaches the middle of the room.
export function projection() {
  return new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    opacity: 0.207,
  });
}
function reflection(s, p, panel) {
  const g = panel.geometry.clone();
  panel.updateMatrix();
  g.applyMatrix4(panel.matrix);
  const { position: pos, color: rgb } = g.attributes;
  for (let j = 0; j < pos.count; j++) {
    const y = pos.getY(j) - p.y;
    const gain = Math.max(0.037, 1 - (0.62 * Math.abs(y - 8.1)) / 7.7);
    pos.setXYZ(j, pos.getX(j) + 0.387 * y, p.y + 0.055, pos.getZ(j) - 1.738 * y);
    rgb.setXYZ(j, rgb.getX(j) * gain, rgb.getY(j) * gain * 0.864, rgb.getZ(j) * gain * 0.652);
  }
  g.computeVertexNormals();
  const image = new T.Mesh(g, s.projection);
  image.name = p.stop + ' · light through the lead';
  s.w.g.add(image);
}

// The outer reliquary opens into a covered passage around the high
// windows. The two side arches keep the exit at +13.35 completely open.
function chantryWing() {
  const k = new Kit();
  for (const d of BOTH) {
    const x = d * 4.449;
    bevel(k, x, 0, 0, 1.265, 0.42, 1.845, 0.275, ASH);
    stone(k, x, 7.47, 0, 1.107, 14.94, 1.354, SLATE, 0, 'blocks');
    for (const u of [-0.424, 0, 0.424]) {
      const z = u === 0 ? 0.914 : 0.68;
      k.add(cyl(0.181, 0.19, 7.08, 8), ASH, { p: [x + u, 3.713, z], tex: ['vein'] });
      for (const y of [0.724, 6.794, 6.988]) k.add(cyl(0.218, 0.254, 0.123, 8), BRASS, { p: [x + u, y, z] });
    }
    for (const h of [0.51, 7.106, 14.71]) bevel(k, x, h, 0, 1.338, 0.237, 2.067, 0.138, PALE);
    arch(k, 0, 7.26, d * 0.77, 4.213, 5.752, 0.319, ASH, 0.291, 11);
    k.add(cyl(0.189, 0.211, 8.005, 8), SLATE, { p: [x, 11.12, 0.69], tex: ['vein'] });
    arch(k, 0, 7.26, 0.951 * d, 3.913, 5.52, 0.082, PALE, 0.117, 11);
    arch(k, 0, 7.26, 1.036 * d, 4.57, 6.17, 0.069, BRASS, 0.112, 11);
    foil(k, d * 2.648, 13.678, 0.929, 0.715, ASH, 5, 0.091);
    needle(k, x, 14.948, 0, 0.518, 3.912, ASH);
  }
  spandrel(k, 0, 7.26, 0, 4.237, 5.781, 14.459, 1.724, SLATE);
  stone(k, 0, 14.697, 0, 8.94, 0.537, 1.959, ASH, 0, 'ashlar');
  return k;
}
function shrine(k, x, z) {
  // Two storeys of statuary, the upper one looking over the screen.
  stone(k, x, 7.536, z, 5.16, 15.074, 1.499, SLATE, 0, 'blocks');
  for (const y of [0, 7.379]) {
    arch(k, x, y + 4.191, z + 0.893, 1.817, 2.784, 0.289, LEAD, 0.294, 10);
    arch(k, x, y + 4.191, z + 1.147, 1.899, 2.911, 0.087, ASH, 0.085, 10);
    for (const d of BOTH)
      k.add(cyl(0.154, 0.213, 4.16, 8), ASH, { p: [x + d * 1.819, y + 2.103, z + 0.913], tex: ['vein'] });
    bevel(k, x, y, z + 0.441, 4.65, 0.487, 2.59, 0.454, PALE);
    k.put(effigy(), place(x, y + 0.273, z + 1.047, 0, 0.767));
  }
}
// Twelve petals, two concentric courses of glass and a brass sun in
// the centre. These are actual wedges between the carved mullions.
function rose(s, p, k) {
  const glass = new Kit(),
    count = 12,
    y = 22.383;
  const ray = (t, r) => [Math.sin(t) * r, y + Math.cos(t) * r, -0.734];
  for (let i = 0; i < count; i++) {
    const a = (2 * PI * i) / count,
      b = (2 * PI * (i + 1)) / count,
      c = (a + b) * 0.5;
    for (const [lo, hi, col] of [
      [0.056, 0.681, 0xe5bf72],
      [0.714, 1.717, i % 2 ? 0x8c9baf : 0x743738],
      [1.746, 2.19, 0xd6b16d],
    ]) {
      const vertices = [ray(a, lo), ray(a, hi), ray(c, hi), ray(b, hi), ray(b, lo)];
      glass.add(surface(vertices.flat(), [0, 1, 2, 0, 2, 4, 4, 2, 3], [0, 0, 0, 1, 0.5, 1, 1, 1, 1, 0]), col);
    }
    const x = Math.sin(c) * 1.647,
      h = y + Math.cos(c) * 1.647;
    k.add(tor(0.438, 0.081, 12), ASH, { p: [x, h, -0.593] });
    rod(k, ray(a, 0.704), ray(a, 2.024), 0.044, LEAD, 0.085, 5);
    const r0 = ray(c, 0.636),
      r1 = ray(c, 1.324);
    r0[2] = r1[2] = -0.587;
    rod(k, r0, r1, 0.048, BRASS, 0.021, 6);
  }
  for (const [r, w, z, c] of [
    [2.403, 0.232, -0.684, SLATE],
    [2.231, 0.121, -0.512, PALE],
    [2.606, 0.051, -0.513, BRASS],
    [0.697, 0.105, -0.487, BRASS],
  ]) {
    k.add(tor(r, w, 32), c, { p: [0, y, z] });
  }
  foil(k, 0, y, -0.447, 0.513, ASH, 5, 0.068);
  s.model(p, 'rose lights', glass, 0, 0, 21.14, PI, false, s.glass);
}

// The altar is parked within the rail. Four copper wheels and handles
// distinguish this from the permanent church furniture.
function altar(s, p) {
  const k = new Kit(),
    glow = new Kit();
  for (const d of BOTH) {
    for (const f of BOTH) {
      k.add(cyl(0.197, 0.197, 0.116, 12), BRASS, { p: [d * 1.251, 0.197, f * 0.524], r: [PI / 2, 0, 0] });
      k.add(cyl(0.063, 0.069, 0.156, 7), GOLD, { p: [d * 1.251, 0.197, f * 0.529], r: [PI / 2, 0, 0] });
    }
    for (const y of [0.841, 1.134]) rod(k, [d * 1.54, y, -0.212], [d * 1.723, y, -0.212], 0.063, BRASS);
    rod(k, [d * 1.71, 0.841, -0.212], [d * 1.71, 1.134, -0.212], 0.05, GOLD);
  }
  bevel(k, 0, 0.286, 0, 3.252, 0.197, 1.363, 0.09, BRASS);
  bevel(k, 0, 0.435, 0, 2.902, 0.711, 1.169, 0.117, SLATE);
  for (let j = -2; j <= 2; j++) arch(k, j * 0.542, 0.751, 0.613, 0.262, 0.319, 0.044, PALE, 0.079, 6);
  bevel(k, 0, 1.134, 0, 3.452, 0.185, 1.627, 0.125, BONE);
  const cloth = (u, v) => [
    (u - 0.5) * 1.123,
    0.19 + v * 1.142 + 0.047 * Math.cos(9 * u) * (1 - v),
    0.895 + 0.035 * Math.cos(19 * u) - v * 0.044,
  ];
  k.add(sheet(12, 6, cloth), BLOOD, { two: true, tex: ['vein'] });
  stone(k, 0, 1.335, 0.035, 1.135, 0.03, 1.684, BLOOD);
  for (const u of [0.082, 0.918]) rod(k, cloth(u, 0.043), cloth(u, 1), 0.022, GOLD);
  foil(k, 0, 0.779, 0.98, 0.302, GOLD, 5, 0.025);
  for (const d of BOTH)
    for (let j = 0; j < 3; j++) {
      const x = d * (0.891 + 0.291 * j),
        h = 0.412 + j * 0.193;
      k.add(cyl(0.086, 0.14, 0.196, 8), BRASS, { p: [x, 1.43, -0.13] });
      k.add(cyl(0.062, 0.071, h, 8), BONE, { p: [x, 1.497 + h * 0.5, -0.13] });
      lancet(glow, x, 1.493 + h, -0.13, 0.072, 0.301, 0xffd17b, 0.781, 8);
    }
  s.model(p, 'travelling altar', k, 0, 0, 21.563, PI);
  s.model(p, 'altar flames', glow, 0, 0, 21.563, PI, false, s.w.glow);
  s.block(p, 0, 21.563, 3.516, 1.811, 0, 1.633);
}

function enclosure(s, p) {
  const k = new Kit();
  k.put(chantryWing(), place(13.35, 0, 0));
  k.put(chantryWing(), place(-13.35, 0, 0));
  for (const d of BOTH) {
    shrine(k, d * 20.373, 0);
    s.block(p, d * 20.373, 20.614, 4.958, 3.248, 0, 15.1);
    for (const x of [8.901, 17.799]) s.block(p, d * x, 21.14, 1.299, 1.999, 0, 15);
    banner(s, p, d * 17.814, 12.806, 19.956, PI, 1.033);
    // A narrow walk crosses the pier heads. Its arches frame the
    // approach and hold up the gallery above the outer oratory.
    const x = d * 22.903;
    triforium(s, p, [x, -5.14], [x, 5.14], { floor: 15, spring: 9, depth: 1.768, upper: false });
    for (const end of BOTH) {
      const z = end * 13.14;
      for (const t of BOTH) {
        const z0 = z + t * 8;
        triforium(s, p, [x, z0], [x, z], { floor: 7.957, spring: 3.967, depth: 1.282 });
      }
    }
    lunette(s, p, x, 0, -PI * d * 0.5, 21.14, 15, 12.6);
    banner(s, p, d * 22.05, 7.66, 9.14, -PI * d * 0.5, 0.644, true);
    banner(s, p, d * 22.05, 7.66, -17.14, -PI * d * 0.5, 0.644, true);
  }
  // Pointed hood over the apse, with slate filling in the reveal
  // behind the crown. The rim follows the roof's eastern and western ribs.
  for (const d of BOTH) {
    const side = new Kit();
    spandrel(side, 0, 10.91, 0, 8.286, 7.637, 19.315, 0.709, LEAD, 13);
    arch(side, 0, 10.91, 0.348, 8.35, 7.759, 0.244, ASH, 0.29, 13);
    arch(side, 0, 10.91, 0.547, 8.795, 8.105, 0.096, BRASS, 0.119, 13);
    stone(side, 0, 19.397, 0, 16.544, 0.229, 1.093, ASH);
    k.put(side, place(0, 0, d * 0.426));
    for (const x of [9.033, 12.011, 14.989, 17.967]) {
      const y = 22.994 - (x - 9.033) * 0.427;
      k.add(cyl(0.163, 0.245, y - 14.876, 8), ASH, { p: [d * x, (y + 14.876) * 0.5, -0.764], tex: ['vein'] });
      k.add(tor(0.284, 0.055, 9), BRASS, { p: [d * x, 15.25, -0.764], r: [PI / 2, 0, 0] });
      if (x < 17) {
        const start = 19.322 - (x - 9.033) * 0.369;
        arch(k, d * (x + 1.489), start, -0.762, 1.472, 2.057, 0.174, ASH, 0.196, 8);
        foil(k, d * (x + 1.489), start + 0.847, -0.678, 0.558, BRASS, 4, 0.059);
        stone(k, d * (x + 1.489), start + 1.692, -0.716, 0.101, 0.629, 0.114, BRASS);
      }
    }
  }
  tympanum(k, 14.911, -0.928, 22.903, 10.7352);
  // Over the opening in the hood, only the rose and its two branches
  // break the slate. Keep the remainder still behind the action.
  for (const d of BOTH) {
    for (const sign of BOTH)
      rib(
        k,
        [
          [d * 2.593, 19.403, -0.691],
          [d * 4.322, 20.806, -0.673],
          [d * 6.037, 22.2 + sign * 1.235, -0.682],
          [d * 8.964, 22.978, -0.723],
        ],
        0.162,
        ASH,
        0.246,
        7
      );
    foil(k, d * 6.266, 22.147, -0.631, 0.738, PALE, 5, 0.075);
  }
  rose(s, p, k);
  altar(s, p);
  s.model(p, 'apse and passages', k, 0, 0, 21.14, PI);
  vault(s, p, 0, 0, 22.903, 21.14, 15, 12.6);
  // Clusters of votive candles on the broken rail. The centre remains
  // empty for the movable altar in the campaign version of the room.
  const gold = new Kit(),
    flames = new Kit();
  for (const d of BOTH)
    for (let i = 0; i < 5; i++) {
      const x = d * (3.644 + i * 0.753),
        y = 1.452;
      const h = 0.41 + 0.2 * Math.cos(2.45 * i);
      for (const [r, t, v, c] of [
        [0.144, 0.089, 0, BRASS],
        [0.057, h, 0.079, BONE],
        [0.093, 0.067, h + 0.089, BRASS],
      ]) {
        gold.add(cyl(r, 0.93 * r, t, 7), c, { p: [x, y + v + t / 2, 0] });
      }
      lancet(flames, x, y + h + 0.147, 0, 0.067, 0.28, 0xffbd56, 0.806, 7);
      if (i % 2 === 0) s.w.halos.push([p.x + x, p.y + y + h + 0.26, p.z + 20.08, 0.894, 0xffac4b]);
    }
  s.model(p, 'offering lights', gold, 0, 0, 20.08);
  s.model(p, 'votive flames', flames, 0, 0, 20.08, 0, false, s.w.glow);
}

export function chapel(s, p) {
  enclosure(s, p);
  const stonework = tracer(),
    panes = glazing(),
    beams = [];
  for (let j = -1; j <= 1; j++) {
    const x = j * 5.391,
      z = 22.5 + (j ? 1.107 : 2.443),
      a = PI + j * 0.597;
    s.model(p, '03 · lancet', stonework, x, 0, z, a);
    reflection(s, p, s.model(p, '03 · glass', panes, x, 0, z, a, false, s.glass));
    for (let n = -1; n <= 1; n++)
      beams.push([
        p.x + x + n * 1.43 + 4.969,
        p.y - 0.36,
        p.z + z - 22.464,
        2.51,
        p.x + x + n * 1.43,
        p.y + 12.9,
        p.z + z - 0.371,
        0.157,
      ]);
    s.w.halos.push([p.x + x, p.y + 8.631, p.z + z - 0.399, 6.178, 0xffe5bb]);
  }
  s.w.g.add(shafts(beams, new T.Color(0xffefc8), s.w.time, hero));
  s.model(p, '03 · reliquary', sanctuary(), 0, 0, 22.5, PI);
  s.block(p, 0, 23.6, 17.392, 4.55, 0, 18.95);
  for (const d of BOTH) {
    s.block(p, 5.697 * d, 20.12, 6.119, 1.218, 0, 1.58);
    arcade(s, p, d * 22.903, -13.14, (-d * PI) / 2, 2, { flags: 0, chains: 0, tops: 0 });
    arcade(s, p, d * 22.903, 13.14, (-d * PI) / 2, 2, { flags: 0, chains: 0, tops: 0 });
    pair(s, p, d * 19.56, -12.016, (-d * PI) / 2, { fine: true });
    pair(s, p, d * 19.56, -20.016, (-d * PI) / 2, { fine: false });
    // The north pier overlaps the back of this plinth. Close the two
    // shallow recesses against the bevelled rail as a single base. Keep
    // the original shadows and camera bounds of the visible stone.
    s.block(p, d * 22.88, -20.016, 2.24, 8, 0, 0, 0);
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
