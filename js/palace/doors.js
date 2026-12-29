// 08 · The approach is from the north. In the modeller's +Z frame the
// repaired door is the left leaf. Turning the entire portal through 180°
// puts that same piece of bronze on the east when viewed from the seal.
import { T, cyl, tor } from '../gfx.js';
import { Kit, place } from '../props.js';
import {
  BOTH,
  INK,
  LEAD,
  SLATE,
  ASH,
  PALE,
  WOOD,
  BRASS,
  GOLD,
  stone,
  arch,
  needle,
  lintel,
  bevel,
  foil,
  rod,
  surface,
} from './stone.js';
import { GATE } from './route.js';
import { hinge, doorAngle, LEAF, THICK } from './hinge.js';
import { arcade, tracery } from './bays.js';
import { light, banner } from './heraldry.js';
import { pair } from './guard.js';

const { PI, sqrt } = Math;
const spring = 8.1;
const peak = u => spring + (15 - spring) * sqrt(1 - (1 - u / 7) ** 2) * (1 - 0.3 * (1 - u / 7));

function repair(k, d, f) {
  const a = [d * 0.38, 2.678, f * 0.16],
    b = [d * 6.522, 7.726, f * 0.16];
  lintel(k, a, b, 0.557, 0.055, BRASS);
  for (const side of BOTH) {
    const pt = t => [a[0] + d * (t * 6.142 - 0.149 * side), a[1] + 5.047 * t + 0.163 * side, f * 0.182];
    rod(k, pt(0), pt(1), 0.013, GOLD);
    for (let i = 0; i < 10; i++) {
      k.add(cyl(0.052, 0.066, 0.036, 7), GOLD, { p: pt(i / 9), r: [PI * 0.5, 0, 0] });
    }
  }
}
export function leaf(d) {
  const k = new Kit();
  // Rounded meeting stile. The axis is inset by its radius, so even the
  // first fraction of a degree cannot make the leaves intersect.
  k.add(cyl(0.185, 0.185, 14.826, 12), BRASS, { p: [d * 6.806, 7.457, 0] });
  const n = 14;
  for (let i = 0; i < n; i++) {
    const u = 0.147 + i * 0.476,
      h = peak(u);
    stone(
      k,
      (u + 0.235) * d,
      (h + 0.048) / 2,
      0,
      0.472,
      h - 0.048,
      0.261,
      i % 2 ? [0x28191a, 0x634430] : WOOD,
      0,
      'plank'
    );
    for (const f of BOTH) stone(k, (u + 0.02) * d, h * 0.5, f * 0.127, 0.052, h - 0.071, 0.048, LEAD);
  }
  for (const f of BOTH) {
    for (const y of [0.22, 2.383, 8.15]) {
      stone(k, d * 3.397, y, 0, 6.695, 0.288, 0.344, BRASS);
      for (let j = 0; j < 9; j++)
        k.add(cyl(0.052, 0.045, 0.021, 8), GOLD, { p: [d * (0.342 + j * 0.768), y, 0.183 * f], r: [PI * 0.5, 0, 0] });
    }
    for (let j = 0; j < 3; j++) {
      const x = d * (1.24 + j * 2.081);
      arch(k, x, 1.27, f * 0.141, 0.931, 0.978, 0.061, BRASS, 0.046, 7);
      for (const q of BOTH) stone(k, x + q * 0.936, 0.77, f * 0.143, 0.13, 1.133, 0.107, BRASS);
      foil(k, x, 1.211, f * 0.156, 0.483, BRASS, 4, 0.031);
    }
    for (let i = 1; i <= 3; i++) {
      const u = 0.294 + 1.037 * (2 * i - 1);
      const h = peak(u - 1) - 0.07;
      arch(k, d * u, h - 1.71, f * 0.149, 0.987, 1.7, 0.082, BRASS, 0.039);
      arch(k, d * u, h - 1.71, f * 0.144, 0.822, 1.394, 0.045, GOLD, 0.025);
      for (const q of BOTH) {
        const x = d * u + q * 0.996;
        if (h > 9.88) stone(k, x, (h + 6.44) * 0.5, 0.147 * f, 0.14, h - 9.859, 0.086, BRASS);
        if (h > 10.86) arch(k, d * u + q * 0.438, h - 2.22, f * 0.156, 0.425, 0.756, 0.034, GOLD, 0.027, 6);
      }
      if (i > 1) foil(k, d * u, h - 1.06, 0.156 * f, 0.397, BRASS, 5, 0.044);
    }
    for (const y of [2.418, 8.222, 10.197]) {
      k.add(cyl(0.13, 0.15, 0.81, 9), LEAD, { p: [0, y, 0] });
      if (y < 9) {
        stone(k, d * 0.793, y, f * 0.133, 1.579, 0.339, 0.103, LEAD);
        k.add(cyl(0.123, 0.136, 0.074, 6), BRASS, { p: [d * 1.522, y, f * 0.161], r: [PI / 2, 0, 0] });
      }
    }
    k.add(cyl(0.281, 0.281, 0.07, 10), BRASS, { p: [d * 6.012, 3.653, f * 0.152], r: [PI * 0.5, 0, 0] });
    k.add(tor(0.231, 0.044, 17), GOLD, { p: [d * 6.012, 3.431, f * 0.156] });
    // The gilding here is attached to the face the walker discovers
    // through the portal. The other face still shows the rough boards.
    if (f < 0) for (let j = 1; j <= 7; j++) stone(k, d * (0.51 + j * 0.778), 5.268, -0.141, 0.091, 5.496, 0.071, BRASS);
    if (d > 0) repair(k, d, f);
  }
  return k;
}

function lancetWindow(k, x, y, z, half, h) {
  const head = half * 1.65,
    leg = h - head;
  const points = [
    [-half, 0],
    [half, 0],
    [half, leg],
    [half * 0.79, leg + 0.45 * head],
    [0, h],
    [-half * 0.79, leg + 0.45 * head],
    [-half, leg],
  ];
  const g = surface(
    points.flatMap(([u, v]) => [u, v, 0]),
    [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6],
    points.flatMap(([u, v]) => [0.5 + u / (half * 2), v / h])
  );
  k.add(g, INK, { p: [x, y, z], tex: ['worn'] });
  arch(k, x, y + leg, z + 0.05, half, head, 0.12, PALE, 0.19);
  arch(k, x, y + leg, z + 0.069, half - 0.21, head - 0.275, 0.062, BRASS, 0.082);
  for (const d of BOTH) {
    const u = x + half * d;
    stone(k, u, y + leg * 0.5, z + 0.06, 0.239, leg, 0.316, ASH);
    arch(k, x + half * 0.386 * d, y + leg - 0.334, z + 0.125, half * 0.38, half * 0.8, 0.055, ASH);
  }
  foil(k, x, y + leg + 0.661 * half, z + 0.093, 0.293 * half, BRASS, 4, 0.042);
  stone(k, x, y + leg * 0.5, z + 0.067, 0.116, leg, 0.104, ASH);
  stone(k, x, y, z, 2 * half + 0.53, 0.2, 0.63, PALE);
}

function gateTower() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 8, 0.561, 10, 1.085, SLATE);
  bevel(k, 0, 0.553, 0, 7.79, 0.332, 9.827, 1.01, PALE);
  bevel(k, 0, 0.88, 0, 7.51, 11.856, 9.33, 0.921, SLATE, 0.062);
  bevel(k, 0, 12.83, 0, 7.063, 6.175, 8.627, 0.736, ASH);
  for (const [y, w, c] of [
    [1.296, 7.83, ASH],
    [3.457, 7.741, PALE],
    [10.729, 7.788, ASH],
    [12.621, 7.886, PALE],
    [12.962, 7.878, BRASS],
    [18.768, 7.557, PALE],
    [19.116, 7.502, BRASS],
  ]) {
    bevel(k, 0, y, 0, w, 0.26, w + 1.88, 0.93, c);
  }
  for (const d of BOTH) {
    for (const t of BOTH) {
      const x = d * 2.843,
        z = t * 3.659;
      stone(k, x, 7.656, z, 1.051, 13.882, 1.293, SLATE, 0, 'blocks');
      k.add(cyl(0.311, 0.432, 17.665, 8), ASH, { p: [x, 10.185, t * 4.383], tex: ['vein'] });
      for (const y of [3.463, 10.732, 12.751, 18.925])
        k.add(cyl(0.537, 0.483, 0.226, 9), PALE, { p: [x, y, t * 4.366] });
      needle(k, x, 19, t * 3.863, 0.658, 3);
      needle(k, x, 10.864, t * 4.325, 0.494, 4.892, SLATE);
    }
    const face = new Kit();
    lancetWindow(face, 0, 3.812, 4.7, 1.641, 6.094);
    lancetWindow(face, 0, 13.399, 4.352, 1.531, 5.106);
    for (let i = -2; i <= 2; i++) {
      const u = i * 0.921;
      arch(face, u, 11.536, 4.65, 0.45, 0.77, 0.068, ASH, 0.121, 7);
      arch(face, u, 2.19, 4.68, 0.444, 0.945, 0.061, PALE, 0.14, 6);
      arch(face, u, 19.391, 4.085, 0.429, 0.831, 0.069, ASH, 0.105, 6);
      stone(face, u + 0.431, 2.154, 4.663, 0.136, 1.138, 0.223, ASH);
    }
    k.put(face, place(0, 0, 0, d > 0 ? 0 : PI));
    k.put(face, place(0, 0, 0, (d * PI) / 2, [1.066, 1, 0.807]));
  }
  return k;
}

export function portal() {
  const k = new Kit();
  for (const d of BOTH) {
    const face = new Kit();
    // Thick stepped returns into the recess and a hollow pointed arch.
    for (let i = 0; i < 4; i++) {
      const half = 7.231 + i * 0.324;
      const z = 3.134 + i * 0.446;
      const col = [LEAD, ASH, SLATE, PALE][i];
      arch(face, 0, spring, z, half, 7.155 + i * 0.389, 0.231, col, 0.374, 18);
      for (const u of BOTH) {
        face.add(cyl(0.217, 0.291, spring, 9), col, { p: [u * half, spring / 2, z], tex: ['vein'] });
        face.add(cyl(0.328, 0.391, 1.631, 8), col, { p: [u * half, 0.818, z] });
        face.add(cyl(0.348, 0.271, 0.442, 8), BRASS, { p: [u * half, 7.795, z] });
      }
    }
    for (const e of BOTH) {
      lintel(face, [e * 7.292, 12.383, 4.122], [0, 18.71, 4.122], 0.39, 0.45, ASH);
      rod(face, [e * 7.292, 12.522, 4.372], [0, 18.774, 4.372], 0.059, PALE);
      for (let i = 0; i < 8; i++) {
        const x = e * (i + 0.51) * 0.929;
        const y = peak(7 - Math.min(7, Math.abs(x))) + 0.64;
        if (y < 15.57) stone(face, x, (15.63 + y) / 2, 1.6, 0.95, 15.63 - y, 3.16, SLATE, 0, 'ashlar');
        if (i > 2) needle(face, x, 15.62, 3, 0.271, 1.414);
      }
    }
    foil(face, 0, 17.69, 4.146, 0.669, BRASS, 6, 0.084);
    tracery(face, 0, 17.65, 4.277, 0.554, 0.052, PALE);
    k.put(face, place(0, 0, 0, d === 1 ? 0 : PI));
  }
  return k;
}

export function greatDoors(s, p) {
  const z = GATE - p.z + 3;
  for (const side of BOTH) {
    const x = 11 * side;
    s.repeat('08 · gate tower', gateTower, place(p.x + x, p.y, p.z + z), { cut: 0.213 });
    s.block(p, x, z, 8, 10, 0, 21);
    light(s, p, x, 0, z - 6.516, 1.136);
    banner(s, p, side * 14.019, 10.178, z - 4.995, PI, 0.913);
    arcade(s, p, side * 20.9, side > 0 ? 27.513 : z, PI, 1, { chains: 1 });
    arcade(s, p, side * 27.3, 3, (-side * PI) / 2, 2, { flags: 2, chains: 2 });
    for (const z of [-21.434, -4.523, 1.414, 7.388, 13.692]) pair(s, p, side * 22.55, z, 0, { fine: z === 1.414 });
  }
  s.model(p, '08 · portal', portal(), 0, 0, z, PI);
  for (const side of BOTH) {
    const x = side * LEAF,
      dir = side;
    const panel = s.model(p, side > 0 ? 'east leaf · bronze splice' : 'west leaf', leaf(dir), x, 0, GATE - p.z, PI);
    const pivot = new T.Group();
    s.w.g.add(pivot);
    pivot.add(panel);
    const body = hinge(x, GATE, LEAF, THICK, dir, PI);
    s.w.solids.push(body);
    let angle;
    s.motion.push(hero => {
      const next = doorAngle(hero.z);
      if (next === angle) return;
      angle = next;
      panel.rotation.y = PI + side * angle;
      panel.updateMatrixWorld();
      body.turn(panel.rotation.y);
    });
  }
}
