// 08 · The approach is from the north. In the modeller's +Z frame the
// repaired door is the left leaf. Turning the entire portal through 180°
// puts that same piece of bronze on the east when viewed from the seal.
import { T, box, cyl, tor, rng } from '../gfx.js';
import { Kit, place } from '../props.js';
import { BOTH, LEAD, SLATE, ASH, PALE, WOOD, BRASS, GOLD, stone, arch, lintel, foil, rod, rib } from './stone.js';
import { GATE } from './route.js';
import { hinge, doorAngle, LEAF, THICK } from './hinge.js';
import { spandrel, triforium } from './vault.js';
import { arcade, span } from './bays.js';
import { portal, gateTower, towerOffset, towerScale } from './gatehouse.js';
import { light, banner } from './heraldry.js';
import { pair } from './guard.js';

const { PI, sqrt } = Math;
const spring = 8.1;
const peak = u => spring + (15 - spring) * sqrt(1 - (1 - u / 7) ** 2) * (1 - 0.3 * (1 - u / 7));

// Long planks meet a curved top rail. Only the closing stile reaches
// the centre line, its section a circle about an axis just short of 7 m.
function planks(k, d) {
  const n = 14;
  const a = 0.098,
    pitch = 6.633 / n;
  for (let i = 0; i < n; i++) {
    const u = a + i * pitch,
      x = (u + pitch / 2) * d;
    const h = peak(u + pitch / 2) - 0.064;
    const g = box(pitch - 0.011, h - 0.043, 0.257);
    const p = g.attributes.position,
      y = (0.043 + h) / 2;
    for (let j = 0; j < p.count; j++) if (p.getY(j) > 0) p.setY(j, peak(Math.abs(x + p.getX(j))) - 0.064 - y);
    g.computeVertexNormals();
    k.add(g, i % 2 ? [0x2c1a1b, 0x72442c] : WOOD, { p: [x, y, 0], tex: ['plank'] });
    for (const f of BOTH)
      stone(k, (u + 0.019) * d, (peak(u) - 0.011) / 2, 0.126 * f, 0.042, peak(u) - 0.154, 0.039, LEAD);
  }
  k.add(cyl(0.185, 0.185, 14.826, 16), BRASS, { p: [d * 6.806, 7.457, 0] });
  k.add(cyl(0.101, 0.101, 8.341, 10), LEAD, { p: [0, 4.217, 0] });
  for (const y of [0.257, 2.361, 8.175]) stone(k, 3.361 * d, y, 0, 6.607, 0.293, 0.343, BRASS);
  for (const y of [0.999, 2.374, 5.334, 8.167]) {
    k.add(cyl(0.169, 0.176, 0.612, 12), LEAD, { p: [0, y, 0] });
    for (const end of BOTH) k.add(cyl(0.182, 0.194, 0.071, 12), BRASS, { p: [0, y + end * 0.294, 0] });
  }
}

function nail(k, x, y, z, r = 0.059, c = GOLD) {
  k.add(cyl(0.808 * r, r, 0.024, 7), c, { p: [x, y, z], r: [(Math.sign(z) * PI) / 2, 0, 0] });
}
function repair(k, silhouette, d, f) {
  const a = [d * 0.38, 2.678, f * 0.161],
    b = [d * 6.522, 7.726, f * 0.161];
  lintel(silhouette, a, b, 0.607, 0.052, [0x74412a, 0xd4934e]);
  // The splice covers a torn joint. Follow the same broken edge on the
  // other side, even though the heads of the bolts turn into washers.
  const at = (t, edge, z) => [a[0] + d * (t * 6.142 - 0.158 * edge), a[1] + 5.048 * t + 0.185 * edge, f * z];
  const random = rng(318);
  for (const t of [0.062, 0.218, 0.499, 0.782, 0.938]) {
    const [x, y] = at(t, 0, 0);
    // Countersunk bosses. A thin dark washer separates each bolt from
    // the burnished copper plate, still within the 40 cm total leaf.
    silhouette.add(cyl(0.102, 0.104, 0.008, 11), LEAD, { p: [x, y, 0.188 * f], r: [PI / 2, 0, 0] });
    k.add(cyl(0.063, 0.067, 0.008, 6), GOLD, { p: [x, y, 0.195 * f], r: [PI / 2, 0, 0] });
    for (const q of BOTH) {
      rod(k, at(t + 0.018 * q, -0.445, 0.189), at(t + 0.026 * q, 0, 0.189), 0.009, BRASS);
      rod(k, at(t + 0.026 * q, 0, 0.189), at(t + 0.018 * q, 0.445, 0.189), 0.009, BRASS);
    }
  }
  for (const side of BOTH) {
    rod(k, at(0, side, 0.183), at(1, side, 0.183), 0.013, GOLD);
    for (let i = 0; i < 12; i++) {
      const t = (i + 0.36) / 11.72;
      const [x, y, z] = at(t, 0.758 * side, 0.183);
      nail(k, x, y, z, 0.053, f > 0 ? GOLD : LEAD);
      nail(k, x, y, f * 0.188, 0.029, BRASS);
    }
    const crack = [];
    for (let j = 0; j < 28; j++) crack.push(at(0.08 + j * 0.029, side * random(1.131, 1.797), 0.138));
    rib(k, crack, 0.024, LEAD, 0.016, 4);
    for (let j = 0; j < 9; j++) {
      const t = random(0.048, 0.945);
      rod(k, at(t, 0.662 * side, 0.188), at(t + 0.017, -0.163 * side, 0.188), 0.011, 0x925432, 0.004, 4);
    }
  }
}

function straps(k, d, f) {
  for (const y of [0.27, 2.348, 8.15]) {
    for (let j = 1; j <= 8; j++) nail(k, d * (0.218 + j * 0.766), y, 0.183 * f);
    for (const t of BOTH)
      rod(k, [0.097 * d, y + 0.115 * t, f * 0.171], [d * 6.77, y + 0.115 * t, f * 0.171], 0.021, GOLD);
  }
  for (const y of [1.009, 2.366, 5.318, 8.15]) {
    stone(k, d * 0.788, y, f * 0.148, 1.556, 0.252, 0.075, LEAD);
    for (const t of BOTH) {
      const path = [
        [1.182, 0],
        [1.404, 0.168],
        [1.624, 0.226],
        [1.784, 0.123],
        [1.721, 0.035],
      ];
      rib(
        k,
        path.map(([x, h]) => [x * d, y + h * t, 0.162 * f]),
        0.052,
        LEAD,
        0.028
      );
    }
    for (const x of [0.292, 0.789, 1.223, 1.477]) nail(k, d * x, y, f * 0.181, x === 1.477 ? 0.124 : 0.051, BRASS);
  }
}

function gild(k, silhouette, d) {
  // The face seen from the seal is chased with gold. Slip the shafts
  // and leaves underneath the single diagonal repair.
  for (let j = 0; j < 3; j++) {
    const x = d * (1.289 + j * 2.059);
    arch(silhouette, x, 6.273, -0.139, 0.886, 1.574, 0.079, BRASS, 0.036);
    arch(k, x, 6.273, -0.145, 0.704, 1.251, 0.036, GOLD, 0.028, 8);
    for (const t of BOTH) {
      const u = x + t * 0.882;
      stone(silhouette, u, 4.374, -0.141, 0.108, 3.824, 0.064, BRASS);
      arch(k, x + t * 0.364, 6.004, -0.131, 0.361, 0.648, 0.047, BRASS, 0.034, 7);
      for (const y of [2.721, 3.007, 5.85, 6.194]) stone(k, u, y, -0.142, 0.219, 0.131, 0.068, GOLD);
    }
    const trace = [
      [0, 2.731],
      [0.494, 3.329],
      [0.254, 3.669],
      [0, 3.539],
      [-0.184, 3.68],
      [0.051, 3.98],
      [0, 5.021],
      [-0.414, 5.586],
      [-0.211, 5.701],
      [0, 5.401],
      [0.266, 5.693],
      [0.423, 5.55],
      [0, 5.021],
    ];
    rib(
      k,
      trace.map(([u, v]) => [x + u, v, -0.135]),
      0.039,
      GOLD,
      0.029,
      5
    );
    k.add(tor(0.231, 0.039, 15), BRASS, { p: [x, 6.968, -0.144] });
  }
}
function tracery(k, silhouette, d, f) {
  for (const y of [0.146, 0.253]) {
    const arc = [];
    for (let i = 0; i <= 32; i++) {
      const u = 0.095 + 6.706 * (i / 32) ** 1.3;
      arc.push([d * u, peak(u) - y, f * 0.141]);
    }
    rib(y < 0.2 ? silhouette : k, arc, 0.062, y < 0.2 ? BRASS : LEAD, 0.052);
  }
  for (let j = 0; j < 3; j++) {
    const x = d * (1.24 + j * 2.081);
    arch(silhouette, x, 1.27, f * 0.141, 0.931, 0.978, 0.061, BRASS, 0.046, 7);
    for (const q of BOTH) stone(silhouette, x + q * 0.936, 0.77, f * 0.143, 0.13, 1.133, 0.107, BRASS);
    foil(k, x, 1.211, f * 0.156, 0.483, BRASS, 4, 0.031);
  }
  for (let i = 1; i <= 3; i++) {
    const u = 0.294 + 1.037 * (2 * i - 1);
    const h = peak(u - 0.963) - 0.077;
    arch(silhouette, d * u, h - 1.71, f * 0.149, 0.987, 1.7, 0.082, BRASS, 0.039);
    arch(silhouette, d * u, h - 1.71, f * 0.144, 0.822, 1.394, 0.045, GOLD, 0.025);
    for (const q of BOTH) {
      const x = d * u + q * 0.996;
      if (h > 9.88) stone(silhouette, x, (h + 6.44) * 0.5, 0.147 * f, 0.14, h - 9.859, 0.086, BRASS);
      if (h > 10.86) {
        const a = d * u + q * 0.438,
          y = h - 2.22;
        arch(k, a, y, f * 0.156, 0.425, 0.756, 0.034, GOLD, 0.027, 6);
        rod(k, [a, 8.202, 0.145 * f], [a, y, 0.145 * f], 0.041, BRASS, 0.041, 5);
      }
    }
    if (i > 1) foil(k, d * u, h - 1.06, 0.156 * f, 0.397, BRASS, 5, 0.041);
  }
}
// Pack all the smaller nails, leaves and carving after the main
// silhouette. Both distances use the same pivot and the same buffer.
function leaf(d) {
  const silhouette = new Kit(),
    k = new Kit();
  planks(silhouette, d);
  gild(k, silhouette, d);
  for (const f of BOTH) {
    tracery(k, silhouette, d, f);
    straps(k, d, f);
    const x = d * 6.031;
    silhouette.add(cyl(0.348, 0.348, 0.053, 12), LEAD, { p: [x, 3.721, f * 0.153], r: [PI / 2, 0, 0] });
    k.add(tor(0.257, 0.033, 15), BRASS, { p: [x, 3.721, f * 0.166] });
    nail(k, x, 3.72, 0.182 * f, 0.142, BRASS);
    silhouette.add(tor(0.291, 0.052, 21), GOLD, { p: [x, 3.457, f * 0.147], s: [1, 1.216, 1] });
    if (d > 0) repair(k, silhouette, d, f);
  }
  const count = silhouette.idx.length;
  return { model: silhouette.put(k, new T.Matrix4()), count };
}
// Both wings arrive at the cross-carpet below the high gallery. The
// east return also covers the smaller turning towards the verdict board.
function galleries(s, p, side, z) {
  const x = 27.694 * side,
    yaw = (-side * PI) / 2;
  const back = side > 0 ? 27.513 : z;
  const hip = side * 24.9;
  const end = -21.089;
  const high = { floor: 15, spring: 8.995, depth: 1.924 };
  arcade(s, p, side * 20.9, back, PI, 1, { chains: 1 });
  arcade(s, p, x, 3, yaw, 2, { flags: 2, chains: 2, depth: 0.769 });
  arcade(s, p, x, end, yaw, 0, { flags: 1, depth: 0.769 });
  arcade(s, p, side * 14.831, -28.711, 0, 1, { flags: 1, chains: 1 });
  span(s, p, x, end, side * 18.831, -28.711);
  triforium(s, p, [x, -5], [x, end], high);
  triforium(s, p, [x, 11], [hip, back], high);
  // The outer arches lean into buttresses on the gatehouse. The abutment
  // is carried past the ornamental window, never into the doorway.
  const rise = new Kit();
  const from = 14.511,
    to = 16.9;
  const width = to - from;
  for (const f of BOTH) {
    const u = f * 0.469;
    lintel(rise, [-width / 2, 16.218, u], [width / 2, 14.946, u], 0.395, 0.279, ASH);
    rod(rise, [-width / 2, 16.442, u], [width / 2, 15.169, u], 0.067, PALE);
    arch(rise, 0, 9.24, u, width / 2, 3.72, 0.158, ASH, 0.209);
  }
  spandrel(rise, 0, 9.24, 0, width / 2, 3.81, 15.112, 1.09, SLATE, 9);
  for (let i = 0; i < 3; i++) {
    const u = (i - 1) * 0.552;
    stone(rise, u, 15.358 - u * 0.216, 0, 0.117, 0.634 - u * 0.461, 0.964, SLATE);
  }
  const az = side > 0 ? 0 : PI;
  s.model(p, '08 · flying return', rise, (side * (to + from)) / 2, 0, back, az);
  for (const t of [-22.249, -4.123, 1.881, 7.941, 14.054])
    pair(s, p, side * (t < -20 ? 21.218 : 22.512), t, 0, { fine: t === 1.881 });
}

export function greatDoors(s, p) {
  const z = GATE - p.z + 3;
  for (const side of BOTH) {
    const x = towerOffset * side;
    s.repeat('08 · gate tower', gateTower, place(p.x + x, p.y, p.z + z, 0, [towerScale, 1, 1]), {
      cut: 0.183,
      detail: 1.49,
      middleModel: () => gateTower(1),
      far: () => gateTower(0),
    });
    s.block(p, 11 * side, z, 8, 10, 0, 22);
    light(s, p, x, 0, z - 6.516, 1.136);
    banner(s, p, side * 14.019, 10.178, z - 4.995, PI, 0.913);
    galleries(s, p, side, z);
  }
  const high = s.model(p, '08 · portal', portal(), 0, 0, z, PI);
  high.userData.cell = 0.207;
  for (const side of BOTH) {
    const x = side * LEAF;
    const { model, count } = leaf(side);
    const panel = s.model(
      p,
      side > 0 ? 'east leaf · bronze splice' : 'west leaf',
      model,
      x,
      0,
      GATE - p.z,
      PI,
      true,
      s.sheen
    );
    const pivot = new T.Group();
    s.w.g.add(pivot);
    pivot.add(panel);
    const g = panel.geometry;
    s.detail.push((_, eye, range) => {
      const far = Math.hypot(eye.x - x, eye.z - GATE) > Math.max(41, range * 1.33) + LEAF;
      g.setDrawRange(0, far ? count : g.index.count);
    });
    const body = hinge(x, GATE, LEAF, THICK, side, PI, PI + (side * PI) / 2);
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
