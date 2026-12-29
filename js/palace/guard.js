// A · A shield has a handedness. Both the stone sockets and the men who
// fit in them turn with the bank. Never reflect a suit to make its mate.
import { T, TAU, cyl, tor, sph, rng } from '../gfx.js';
import { Kit, place, sheet } from '../props.js';
import { propHere, propGeo, propMat } from '../realmprops.js';
import { dressedGuard } from './armour.js';
import { ivory as plate, sworn } from '../mesh/guards_ivory.js';
import {
  BOTH,
  BONE,
  LEAD,
  SLATE,
  ASH,
  PALE,
  GOLD,
  BRASS,
  COPPER,
  BLOOD,
  bevel,
  stone,
  frame,
  line,
  rod,
  arch,
  lancet,
  rib,
  surface,
} from './stone.js';
import { RAD } from './route.js';

const { PI, sin, cos } = Math;
export const SPLAY = 12 * RAD,
  HEIGHT = 0.45;

function mount(k, x, y, z, angle) {
  const at = frame(x, y, z, angle);
  const points = [
    [-0.76, -0.81],
    [0.76, -0.81],
    [0.76, 0.43],
    [0, 1.05],
    [-0.76, 0.43],
  ];
  const shape = surface(
    points.flatMap(([u, v]) => [u, 0, v]),
    [0, 2, 1, 0, 3, 2, 0, 4, 3],
    points.flatMap(([u, v]) => [u * 0.5 + 0.5, v * 0.44 + 0.45])
  );
  k.add(shape, 0x27252a, { p: [x, y, z], r: [0, angle, 0], tex: ['worn'] });
  for (let j = 0; j < points.length; j++) {
    const [u, v] = points[j],
      [a, b] = points[(j + 1) % points.length];
    const [c, , d] = at(u, 0, v),
      [e, , f] = at(a, 0, b);
    line(k, c, d, e, f, y + 0.006, 0.058, BRASS);
  }
}
export function plinth() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 7.98, 0.074, 4.4, 0.286, ASH, 0.023);
  bevel(k, 0, 0.073, 0, 7.83, 0.236, 4.18, 0.217, LEAD, 0.029);
  bevel(k, 0, 0.302, 0, 7.94, 0.05, 4.31, 0.27, BRASS, 0.012);
  bevel(k, 0, 0.349, 0, 8, 0.085, 4.4, 0.295, BONE, 0.036);
  bevel(k, 0, 0.401, 0, 7.49, 0.04, 3.94, 0.213, SLATE, 0.019);
  for (const d of BOTH) {
    for (let i = -13; i <= 13; i++) {
      const x = i * 0.265;
      stone(k, x, 0.195, d * 2.096, 0.065, 0.19, 0.048, i % 5 ? ASH : PALE);
    }
    for (let i = -6; i <= 6; i++) stone(k, d * 3.93, 0.18, i * 0.268, 0.058, 0.19, 0.061, ASH);
    for (const u of BOTH) {
      k.add(cyl(0.206, 0.24, 0.295, 8), PALE, { p: [3.727 * d, 0.206, u * 1.93] });
      k.add(cyl(0.159, 0.19, 0.063, 8), BRASS, { p: [3.727 * d, 0.416, u * 1.93] });
    }
    mount(k, d * 2, 0.443, 0, d * SPLAY);
  }
  return k;
}
function plainPlinth() {
  const k = new Kit();
  stone(k, 0, 0.174, 0, 7.95, 0.35, 4.26, LEAD);
  stone(k, 0, 0.393, 0, 8, 0.112, 4.4, PALE);
  return k;
}
// A knight's narrow black visor and ivory brow sit almost on top of
// one another. Use the sculptor's reduced triangle lists at distance.
// Every size reads the same positions, UVs and colours on the GPU.
function ranks({ vertices, indices }) {
  const reuse = data => full => {
    if (vertices !== full.attributes.position.count) return null;
    const g = new T.BufferGeometry();
    for (const [key, attr] of Object.entries(full.attributes)) g.setAttribute(key, attr);
    const bytes = Uint8Array.from(atob(data), ch => ch.charCodeAt(0));
    return g.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer), 1));
  };
  return { middleModel: reuse(indices[0]), far: reuse(indices[1]) };
}
const closeRanks = ranks(plate),
  longRanks = ranks(sworn);

export function knight(s, p, x, y, z, yaw, ivory = true, nick = false) {
  if (ivory && propHere('ivoryKnight')) {
    s.repeat('Ivory guard', () => propGeo('ivoryKnight'), place(x + p.x, y + p.y, z + p.z, yaw, 0.78), {
      mat: propMat('ivory'),
      ...closeRanks,
      detail: 0.401,
    });
  } else if (nick) s.model(p, 'the nick', dressedGuard(true), x, y, z, yaw, true, s.sheen).scale.setScalar(1.056);
  else
    s.repeat('Sworn guard', dressedGuard, place(x + p.x, y + p.y, z + p.z, yaw, 1.056), {
      ...longRanks,
      mat: s.sheen,
      detail: 0.536,
    });
  s.contact(p, x, z, 1.52, 0.89, 1.9, yaw, y);
}

// A broken pin still holds a piece of the red lining. Follow the lip of
// the plinth, then that of the rail beneath it. The guard itself is turned
// out twelve degrees, so fold the fabric in the rail's frame.
function remnant(k) {
  const toMount = frame(0, 0, 0, -SPLAY);
  // across, height, forward, half width, roll
  const path = [
    [0.573, 0.091, 0.831, 0.051, 0.029],
    [0.771, 0.138, 0.99, 0.122, -0.022],
    [0.914, 0.058, 1.167, 0.143, -0.021],
    [0.964, 0.095, 1.397, 0.126, 0.047],
    [0.921, 0.112, 1.609, 0.152, 0.054],
    [0.846, 0.054, 1.858, 0.176, -0.015],
    [0.808, 0.043, 2.117, 0.187, 0.009],
    [0.792, 0.016, 2.21, 0.193, 0.004],
    [0.761, -0.061, 2.274, 0.196, -0.008],
    [0.733, -0.231, 2.296, 0.199, 0.013],
    [0.647, -0.351, 2.394, 0.192, 0.025],
    [0.576, -0.424, 2.611, 0.209, -0.01],
    [0.536, -0.405, 2.822, 0.198, -0.012],
    [0.527, -0.446, 2.954, 0.193, 0.006],
    [0.518, -0.527, 2.986, 0.201, 0.033],
    [0.466, -0.668, 2.998, 0.207, 0.027],
  ];
  const point = (u, v, edge = 0) => {
    const i = Math.round(v * (path.length - 1));
    const [x, y, z, w, t] = path[i];
    const fall = i === path.length - 1 ? 0.109 * (u * u + 0.48 + 0.24 * cos(22 * u)) : 0;
    const fold = 0.015 * cos(13 * u + 10 * v) + u * t + edge;
    const pitch = i < 7 ? 0 : i === 7 || i === 13 ? 0.72 : i === 10 ? 0.65 : i === 11 || i === 12 ? 0 : 1.517;
    return toMount(x + w * u, y + fold * cos(pitch) - fall, z + fold * sin(pitch));
  };
  k.add(
    sheet(18, path.length - 1, (u, v) => point(2 * u - 1, v)),
    BLOOD,
    { two: true, tex: ['worn'] }
  );
  for (const d of BOTH)
    k.add(
      sheet(1, path.length - 1, (u, v) => point((d * (7 + u * 0.615)) / 9, v, 0.006)),
      GOLD,
      { two: true }
    );
  for (const i of [-8, -6, -5, -2, -1, 2, 3, 7]) {
    const [x, y, z] = point(i / 9, 1);
    rod(k, [x, y, z], [x + 0.018 * Math.sin(i), -0.863, z + 0.024], 0.007, i === 7 ? GOLD : BLOOD, 0.002, 4);
  }
}

// The snapped jaw is copper set with a single piece of cracked ivory.
// Carve the plume into it as a sequence of swept, overlapping barbs.
function plume(k) {
  const mid = t => [
    0.382 + 0.716 * t + 0.175 * sin(PI * t),
    0.123 + 0.041 * sin(2 * PI * t),
    0.958 - 0.866 * t + 0.09 * sin(PI * t),
  ];
  const pts = Array.from({ length: 12 }, (_, j) => mid(j / 11));
  rib(k, pts, 0.026, BRASS, 0.041, 6);
  for (const d of BOTH)
    for (let i = 0; i < 9; i++) {
      if (i === 4 && d > 0) continue;
      const h = 0.167 * (1 - 0.064 * i) * (i === 0 ? 0.64 : 1);
      const piece = sheet(3, 3, (u, v) => {
        const t = 0.012 + 0.088 * i + 0.078 * u + v * 0.207;
        const [x, y, z] = mid(t);
        const w = d * h * v * (1 - 0.74 * v ** 3 + 0.11 * sin(PI * u)) - 0.006;
        return [x + w, y + 0.038 * sin(PI * v) + 0.008 * u, z + w * (1 - t) * 1.77];
      });
      k.add(piece, i > 5 || d < 0 ? BONE : COPPER, { two: true, tex: ['vein'] });
    }
  k.add(tor(0.09, 0.024, 12), COPPER, { p: [0.419, 0.146, 0.927], r: [-PI / 2, 0, 0] });
}

function dust() {
  const k = new Kit(),
    R = rng(1163);
  // A feathered scatter around the polished parts of the stone.
  for (let i = 0; i < 166; i++) {
    const a = TAU * R(),
      r = R(0.86, 1.66),
      x = 0.742 * r * sin(a),
      z = r * cos(a);
    const w = R(0.014, 0.059);
    k.add(cyl(w, w * 0.92, 0.005, 5), R() < 0.5 ? 0x867768 : 0x655a50, {
      p: [x, 0.006 + R(0.004), z],
      s: [R(0.161, 0.704), 1, R(0.287, 1.569)],
      r: [0, R(-0.653, 0.463), 0],
    });
  }
  for (const d of BOTH) {
    const x = d * 0.342,
      z = d * 0.216;
    for (const [s, y, col] of [
      [1, 0.014, 0x483f39],
      [0.89, 0.017, 0x695d4d],
      [0.762, 0.02, 0x4a4138],
      [0.681, 0.023, 0x403c39],
    ]) {
      const points = [],
        uv = [],
        ix = [];
      for (let i = 0; i < 24; i++) {
        const a = (TAU * i) / 24;
        const t = s * R(0.812, 1.169);
        points.push(x + 0.283 * t * cos(a) + d * 0.038 * sin(a), y, z + 0.443 * t * sin(a));
        uv.push(0.5 + 0.496 * cos(a), 0.5 + 0.496 * sin(a));
        if (i > 1) ix.push(0, i, i - 1);
      }
      k.add(surface(points, ix, uv), col, { tex: ['worn'] });
    }
    for (let j = 0; j < 16; j++) {
      const u = x + R(-0.179, 0.179);
      line(
        k,
        u,
        z + R(-0.272, 0.193),
        u + R(-0.014, 0.09),
        z - R(0.335, 0.716),
        0.027 + j * 0.0005,
        R(0.002, 0.013),
        j % 9 ? SLATE : PALE
      );
    }
  }
  // Two parts of the pin, each with its own bent jaw and riveted tongue.
  for (const d of BOTH) {
    const x = -0.07 + d * 0.266,
      z = 0.899 + d * 0.058;
    k.add(tor(0.22, 0.057, 13, PI * 0.89), COPPER, { p: [x, 0.091, z], r: [-PI * 0.5, 0.0, -PI * 0.461 * d] });
    k.add(tor(0.207, 0.024, 11, PI * 0.85), BONE, { p: [x, 0.144, z], r: [-PI * 0.5, 0.0, -PI * 0.461 * d] });
    stone(k, x + d * 0.2, 0.088, z, 0.211, 0.088, 0.169, BRASS, -0.19);
    k.add(sph(0.062, 7), GOLD, { p: [x + d * 0.19, 0.146, z] });
    // From the rivet on the rim to the sheared end. The two halves
    // retain their own copper cores under the cracked ivory.
    const shank = [x + 0.19 * d, 0.111, z],
      knee = [x, 0.116, z],
      tip = [x - d * 0.179, 0.147, z - 0.062 * d];
    rod(k, shank, knee, 0.036, COPPER, 0.058, 8);
    rod(k, knee, tip, 0.055, BONE, 0.019, 8);
    k.add(cyl(0.069, 0.083, 0.068, 9), BRASS, { p: knee });
    k.add(cyl(0.043, 0.05, 0.037, 9), COPPER, { p: [x, 0.153, z] });
    k.add(sph(0.024, 7), LEAD, { p: [x, 0.172, z] });
    const hinge = -0.461 * d * PI;
    for (const t of [0.032, 0.135, 0.642, 0.821]) {
      const a = hinge + PI * t;
      const at = r => [x + cos(a) * r, 0.149, z - sin(a) * r];
      rod(k, at(0.17), at(0.26), 0.013, t === 0.642 ? LEAD : GOLD, 0.019, 6);
    }
    const notch = [
      [0.031, 0.001],
      [0.076, 0.029],
      [0.083, -0.006],
      [0.118, 0.017],
    ];
    rib(
      k,
      notch.map(([p, q]) => [x - d * p, 0.162, z - 0.011 * d + q]),
      0.008,
      LEAD,
      0.009,
      4
    );
  }
  remnant(k);
  plume(k);
  return k;
}

export function pair(s, p, x, z, yaw = 0, { y = 0, fine = true, vacant = -1, nick = false, solid = true } = {}) {
  const at = frame(x, y, z, yaw);
  const pose = place(x + p.x, p.y + y, p.z + z, yaw);
  s.repeat('A · guard plinth', plinth, pose, { far: plainPlinth, cut: 0.105, detail: 0.864 });
  for (let j = 0; j < 2; j++) {
    const d = BOTH[j],
      a = yaw + d * SPLAY;
    const [u, h, v] = at(2 * d, HEIGHT, 0);
    if (j === vacant) {
      s.model(p, 'the broken clasp', dust(), u, h, v, a, true, s.sheen);
      continue;
    }
    knight(s, p, u, h, v, a, fine, nick && j === 1);
  }
  if (solid) s.block(p, x, z, 8, 4.4, yaw, 3.31);
}

export function guardOfHonour(s, p) {
  const sentries = p.role === 'sentries';
  const zs = sentries ? [-8.34, 8.34] : [-8.34, -2.78, 2.78, 8.34];
  for (const x of [-8.45, 8.45])
    for (const z of zs) {
      const nick = sentries && z < 0 && x > 0;
      pair(s, p, x, z, 0, { fine: sentries ? !nick : p.role === 'nave' && Math.abs(z) > 7, nick });
    }
}

export function vacantRank(s, p) {
  const rail = new Kit();
  bevel(rail, 0, 0, 0, 16, 0.29, 6, 0.49, SLATE);
  bevel(rail, 0, 0.29, 0, 15.87, 0.145, 5.87, 0.43, PALE);
  for (let i = 0; i <= 4; i++) {
    const x = (i - 2) * 3.86;
    rail.add(cyl(0.068, 0.093, 1.909, 7), BRASS, { p: [x, 1.33, -2.535] });
    rail.add(sph(0.135, 9), GOLD, { p: [x, 2.32, -2.535] });
    rail.add(cyl(0.18, 0.22, 0.349, 8), SLATE, { p: [x, 0.617, -2.535] });
  }
  for (let j = -1; j <= 2; j++) {
    const x = (j - 0.5) * 3.86;
    for (const d of BOTH) {
      const u = x + d * 1.918;
      const bent = [
        [u, 1.871],
        [u - d * 0.24, 1.414],
        [u - d * 0.66, 1.111],
        [u - d * 1.179, 1.059],
      ];
      rib(
        rail,
        bent.map(([a, y]) => [a, y, -2.534]),
        0.037,
        BRASS
      );
      for (const y of [0.805, 1.001, 1.941, 2.113]) {
        rail.add(cyl(0.109, 0.128, 0.063, 8), GOLD, { p: [u, y, -2.535] });
      }
      for (let i = 0; i < 5; i++) {
        const a = x + d * (0.197 + i * 0.376);
        arch(rail, a, 0.123, 2.989, 0.184, 0.139, 0.026, ASH, 0.043, 4);
      }
    }
    const bent = j === 0 ? -0.086 : 0.023 * j;
    rod(rail, [x, 1.065, -2.544], [x + bent, 2.126, -2.541], 0.032, LEAD);
    rail.add(tor(0.314, 0.036, 14), BRASS, { p: [x + bent, 1.605, -2.526] });
    lancet(rail, x + bent, 1.246, -2.527, 0.091, 0.735, BRASS);
    // Short gaps in the gilding reveal the older dark rail underneath.
    for (const a of [-1.506, -1.13, 0.377, 1.591])
      rod(rail, [x + a, 2.221, -2.535], [x + a + 0.159 + 0.068 * j, 2.221, -2.535], 0.081, LEAD);
  }
  for (const y of [1.029, 2.089, 2.22])
    rod(rail, [-7.72, y, -2.535], [7.72, y, -2.535], y > 2.2 ? 0.073 : 0.042, BRASS);
  for (const d of BOTH) {
    const a = -d * 34 * RAD,
      x = 13.5 * d,
      z = -20;
    const at = frame(x, 0, z, a);
    s.model(p, d > 0 ? 'eastern rail' : 'western rail', rail, x, 0, z, a);
    for (const side of BOTH) {
      const [u, , v] = at(side * 4, 0, 0.104);
      pair(s, p, u, v, a, { y: 0.435, vacant: d > 0 && side < 0 ? 1 : -1, solid: false });
    }
    s.block(p, x, z, 16, 6, a, 3.78);
  }
}
