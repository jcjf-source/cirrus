// Assemble the scenery once per world. The plan keeps named sockets for
// the model pass. Each stand-in is built once, then batched into the room.
import { prop, propHere, scatter } from './realmprops.js';
import { T, Geo, cyl, box, ico, cone, tor, sph } from './gfx.js';

const { PI, sin, cos } = Math;
const stone = [0x807783, 0xffefd6], salt = [0xc8c0b3, 0xfff5d9], bronze = [0x68391d, 0xffca77];
const gold = [0xb4712b, 0xffee9c], dark = [0x241923, 0x4e4a6b], blue = [0x222c4c, 0x547ca7];
const rose = [0xa73859, 0xffcfcb], leaf = [0x214344, 0x80ba99], wood = [0x594050, 0xe8d2b1];

function beam(g, a, b, radius, end, colour) {
  const p = new T.Vector3(...a), v = new T.Vector3(...b).sub(p);
  const h = v.length();
  const dir = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  const r = new T.Euler().setFromQuaternion(dir);
  g.add(cyl(end, radius, h, 7), colour, {
    p: p.addScaledVector(v, h / 2).toArray(), r: [r.x, r.y, r.z], flat: true,
  });
}
function stand(g, x, y, z, scale = 1) {
  for (const [h, height, radius, c] of [[0.12, 0.24, 0.85, stone], [0.28, 0.09, 0.76, gold], [0.82, 1, 0.65, stone],
    [1.34, 0.086, 0.69, bronze], [1.48, 0.21, 0.79, salt]]) {
    g.add(cyl(radius, h === 0.82 ? 0.7 : radius, height, 8), c, { p: [x, y + h * scale, z], s: scale, flat: true });
  }
}
function bloom(g, x, y, z, k) {
  g.add(ico(0.48 * k, 0), leaf, { p: [x, y, z], s: [1.35, 0.47, 1.05], flat: true });
  for (let i = 0; i < 6; i++) {
    const a = i * 2.38, rad = i * 0.078 * k;
    g.add(ico(0.29 * k, 0), i % 3 ? rose : salt, {
      p: [x + sin(a) * rad, y + k * (0.44 - i * 0.048), z + cos(a) * rad],
      s: [1.17, 0.88, 1.24], r: [0.2, a, 0.34], jitter: 0.12,
    });
  }
}

function fruit(g, x, y, z, k) {
  g.add(ico(0.3, 1), gold, { p: [x, y, z], s: [k, 1.2 * k, k] })
    .add(cyl(0.085, 0.26, 0.34, 9), gold, { p: [x, y + 0.31 * k, z], s: k })
    .add(cyl(0.04, 0.06, 0.16, 6), bronze, { p: [x, y + 0.51 * k, z], s: k });
}

function tree(g) {
  g.add(cyl(1.13, 0.85, 0.71, 14), salt, { p: [0, 0.38, 0] })
    .add(tor(1.1, 0.083, 16), gold, { p: [0, 0.76, 0], r: [PI / 2, 0, 0] });
  beam(g, [0, 0.53, 0], [0.28, 2, 0.14], 0.52, 0.34, wood);
  beam(g, [0.28, 2, 0.14], [-0.18, 3.3, 0.08], 0.34, 0.18, wood);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    const x = sin(a) * (1.96 - i * 0.12), z = cos(a) * 0.88, y = 3.2 + i * 0.41;
    beam(g, [0.28, 2, 0.14], [x, y, z], 0.17, 0.06, wood);
    bloom(g, x, y, z, 1.17);
    for (const d of [-1, 1]) {
      beam(g, [x * 0.76, y - 0.42, z], [x + d * 0.58, y + 0.46, z + 0.35], 0.075, 0.03, wood);
      bloom(g, x + d * 0.58, y + 0.46, z + 0.35, 0.78);
    }
    if (i % 2 === 0) {
      beam(g, [x, y, z], [x, y - 0.63, z], 0.027, 0.027, bronze);
      fruit(g, x, y - 1.06, z, 0.81);
    }
  }
}

function arch(g, kind) {
  const garden = kind === 'arbour', size = kind === 'screen' ? 1.92 : 2.35;
  for (const d of [-1, 1]) {
    const x = d * size;
    stand(g, x, 0, 0, 0.66);
    g.add(cyl(0.18, 0.31, 3.6, 9), garden ? wood : stone, { p: [x, 2.15, 0] })
      .add(cyl(0.33, 0.33, 0.16, 10), gold, { p: [x, 3.92, 0] })
      .add(cone(0.28, 0.95), bronze, { p: [x, 4.47, 0] });
  }
  for (let i = 0; i < 11; i++) {
    const x = size * (i - 5) / 5;
    const h = 3.7 + 1.42 * Math.cos(i / 10 * PI - PI / 2);
    if (garden) {
      for (const d of [-1, 1]) {
        const a = x + d * 0.78;
        if (Math.abs(a) <= size) beam(g, [x, 0, 0], [a, h, 0], 0.085, 0.04, wood);
      }
      bloom(g, x, h - 0.26, 0.1, 0.68);
      if (i % 3 === 0) bloom(g, x, 1.48, 0.2, 0.58);
    } else {
      g.add(cyl(0.078, 0.085, h, 6), dark, { p: [x, h / 2, 0] })
        .add(ico(0.14, 0), gold, { p: [x, h, 0], s: [1, 2, 1] });
    }
  }
  if (kind === 'screen') g.add(box(size * 2, 3.36, 0.1), [0x331f44, 0xa56c93], { p: [0, 2, -0.11] });
  for (const y of [0.55, 3.52]) g.add(box(size * 2, 0.11, 0.17), bronze, { p: [0, y, 0] });
}

function piece(kind) {
  const g = new Geo();
  switch (kind) {
    case 'landing':
      for (let i = 0; i < 4; i++) {
        const h = 0.14 + i * 0.19;
        g.add(box(4.52, h, 0.61), stone, { p: [0, h / 2, -0.6 * i] })
          .add(box(4.5, 0.06, 0.11), bronze, { p: [0, h, -0.6 * i + 0.24] });
      }
      for (const d of [-1, 1]) stand(g, d * 2.3, 0, -1.6, 0.71);
      break;
    case 'gate': case 'screen': case 'arbour': arch(g, kind); break;
    case 'tree': tree(g); break;
    case 'perch': case 'standard': case 'flame': {
      stand(g, 0, 0, 0);
      const standard = kind === 'standard', h = standard ? 5.7 : kind === 'perch' ? 4.2 : 2.9;
      g.add(cyl(0.15, 0.25, h - 1, 8), bronze, { p: [0, h / 2 + 0.5, 0] });
      if (standard) {
        g.add(box(2.25, 0.16, 0.18), gold, { p: [0, h - 0.28, 0] })
          .add(box(1.74, 2.84, 0.11), blue, { p: [0, h - 1.78, 0.14] })
          .add(ico(0.38, 0), gold, { p: [0, h - 1.58, 0.23], s: [1, 2, 0.31] });
        for (const d of [-1, 1]) g.add(box(0.065, 2.84, 0.13), gold, { p: [d * 0.76, h - 1.78, 0.14] });
      } else if (kind === 'perch') {
        g.add(cyl(1.02, 0.39, 0.65, 10), salt, { p: [0, h, 0] })
          .add(tor(0.97, 0.12), gold, { p: [0, h + 0.34, 0], r: [PI / 2, 0, 0] })
          .add(tor(0.81, 0.086), bronze, { p: [0, h + 1.21, 0] });
      } else {
        g.add(cyl(0.74, 0.39, 0.71), gold, { p: [0, h, 0] });
      }
      break;
    }
    case 'orrery':
      stand(g, 0, 0, 0);
      for (const d of [-1, 0, 1]) g.add(tor(2.34, 0.102, 36), gold, { p: [0, 3.28, 0], r: [d * 0.44, d * 0.81, 0] });
      g.add(sph(1.33), dark, { p: [0, 3.28, 0] });
      break;
    case 'cascade':
      for (let i = 0; i < 3; i++) {
        const r = 2.21 - i * 0.72, y = 0.55 + i * 1.19;
        g.add(cyl(r, r * 0.67, 0.55, 18), salt, { p: [0, y, 0] })
          .add(tor(r, 0.086, 24), bronze, { p: [0, y + 0.26, 0], r: [PI / 2, 0, 0] })
          .add(cyl(r * 0.92, r * 0.92, 0.08, 18), [0x146895, 0x8fe4ff], { p: [0, y + 0.28, 0] });
        if (i > 0) for (let j = 0; j < 10; j++) {
          const a = j * 0.2 * PI;
          beam(g, [sin(a) * r, y + 0.36, cos(a) * r], [sin(a) * (r + 0.29), y - 1, cos(a) * (r + 0.29)], 0.068, 0.14, [0x558ab9, 0xe8ffff]);
        }
      }
      g.add(cyl(0.17, 0.48, 3.85), stone, { p: [0, 1.92, 0] })
        .add(ico(0.27, 1), gold, { p: [0, 3.84, 0] });
      break;
    case 'seed':
      stand(g, 0, 0, 0);
      fruit(g, 0, 2.12, 0, 2.21);
      bloom(g, 0, 3.42, 0, 0.53);
      break;
    case 'table': case 'basket': {
      const table = kind === 'table';
      const length = table ? 5.54 : 3.85;
      for (const d of [-1, 1]) stand(g, d * length * 0.35, 0, 0, 0.82);
      g.add(box(length, 0.32, 1.65), salt, { p: [0, 1.4, 0] })
        .add(box(length, 0.06, 1.69), bronze, { p: [0, 1.42, 0] });
      g.add(cyl(0.91, 0.58, 0.48, 16), bronze, { p: [0, 1.78, 0] });
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4;
        fruit(g, sin(a) * i * 0.11, 2.48 - i * 0.061, cos(a) * i * 0.11, 0.99);
      }
      if (table) {
        g.add(box(1.86, 1.3, 0.12), salt, { p: [0, 0.92, 0.84] })
          .add(box(1.86, 0.07, 0.15), bronze, { p: [0, 0.44, 0.85] });
        for (const d of [-1, 1]) {
          g.add(cyl(0.18, 0.35, 0.84, 9), gold, { p: [d * 2.14, 1.96, 0] });
          bloom(g, d * 2.14, 2.48, 0, 0.94);
        }
      }
      break;
    }
    case 'antlers':
      stand(g, 0, 0, 0, 1.5);
      for (const d of [-1, 1]) {
        beam(g, [0, 1.68, 0], [d * 3.76, 6.46, 0], 0.39, 0.055, gold);
        for (let i = 0; i < 4; i++) {
          const x = (0.61 + i * 0.68) * d, y = 2.41 + i * 0.89;
          beam(g, [x, y, 0], [x - d * 0.28, y + 1.96, 0], 0.19, 0.018, bronze);
        }
      }
      break;
    default: throw Error('Unknown court prop ' + kind);
  }
  return g;
}

// What concept-art/props has painted, once it is fetched: [prop, the parts of it that stand here]
const PAINTED = {
  landing: ['landing'], gate: ['gate'], tree: ['tree'], table: ['table'], basket: ['altar'], arbour: ['trellis'],
  perch: ['perch'], screen: ['screen'], orrery: ['orrery'],
  standard: ['standard'], flame: ['brazier'], seed: ['seedPod'], antlers: ['antlers'],
  cascade: ['fountain', ['main', 'water']], // its steps are only for the middle of a court
};
export function setPieces(w, p, plan) {
  if (!plan) return;
  const placed = new Map();
  const painted = (pos, a) => {
    const [name, parts] = PAINTED[a.kind] ?? [];
    if (!name || !propHere(name)) return false;
    if (name === 'orrery') {
      // One orrery, with each tilted ring pivoting about the same sun.
      const model = prop(name);
      model.position.set(pos.x + a.x, 0, pos.z + a.z);
      model.rotation.y = a.yaw;
      model.scale.setScalar(a.scale);
      const hoops = [1, 2, 3].map(i => model.getObjectByName('hoop' + i));
      w.anim.push(t => {
        hoops[0].rotation.y = t * 0.13;
        hoops[1].rotation.y = -t * 0.21;
        hoops[2].rotation.y = t * 0.32;
      });
      w.g.add(model);
      return true;
    }
    if (!placed.has(name)) placed.set(name, { parts, at: [] });
    // The fountain basin rests on three 18 cm steps in the full model.
    const y = name === 'fountain' ? -0.54 * a.scale : 0;
    placed.get(name).at.push({ x: pos.x + a.x, y, z: pos.z + a.z, yaw: a.yaw, scale: a.scale });
    return true;
  };
  const plant = () => {
    for (const [name, { parts, at }] of placed) w.g.add(scatter(name, at, parts));
    placed.clear();
  };
  const shapes = new Map();
  const build = (group, anchor) => {
    const { kind, x, z, yaw, scale } = anchor;
    if (!shapes.has(kind)) shapes.set(kind, piece(kind));
    const transform = new T.Matrix4().makeRotationY(yaw);
    transform.scale(new T.Vector3(scale, scale, scale));
    transform.setPosition(x, 0, z);
    group.merge(shapes.get(kind), transform);
  };
  const scene = (group, pos, name) => {
    if (!group.pos.length) return;
    const m = new T.Mesh(group.build(), w.mat);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.position.set(pos.x, 0, pos.z);
    w.g.add(m);
  };
  const court = new Geo();
  for (const anchor of plan.anchors) {
    if (!painted(p, anchor)) build(court, anchor);
    if (anchor.kind === 'flame') {
      const [y, size] = propHere('brazier') ? [1.98, 1.3] : [3.24, 1];
      w.fire(p.x + anchor.x, y, p.z + anchor.z, size);
    }
  }
  scene(court, p, 'court-' + plan.id);
  plant();
  if (!plan.orchard) return;
  // Porcelain trees hang over the far lip of approach islands. Keep them
  // off every bridge and behind the actors from the normal camera angle.
  for (const [i, B] of w.lay.P.entries()) {
    if (B.boss || B.kind === 'vault') continue;
    const group = new Geo(), roads = w.roadsOf(i);
    for (const a of [-1.13, -0.61, 0.52, 1.06]) {
      const x = B.r * sin(a), z = -B.r * cos(a);
      if (roads.some(([dx, dz]) => dx * x + dz * z > 0 && Math.abs(dx * z - dz * x) < 4)) continue;
      const tree = { kind: 'tree', x, z, yaw: -a, scale: B.kind === 'dock' ? 0.58 : 0.72 };
      if (!painted(B, tree)) build(group, tree);
    }
    scene(group, B, 'blossom-' + i);
    plant(); // island by island, so that those out of sight are not drawn
  }
}
