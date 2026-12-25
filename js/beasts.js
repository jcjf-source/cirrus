// The Dawnhart and the Candlemother: skeletons and movement. Their shapes are sculpted in tools/beasts.mjs.
import { T, TAU, GLOW, clamp, damp, lerp } from './gfx.js';
import { unpack } from './mesh.js';
import SHAPES from './mesh/beasts.js';

const { sin, cos, atan2, acos, hypot, max, abs, PI } = Math;
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/* ---------- one skeleton, three draws: body, outline, and whatever burns ---------- */
// bones: [parent, x, y, z] as sculpted
const outlines = {};
function outlineGeo(key, g) {
  // the outline leaves out small parts that sit inside the silhouette anyway: same vertices, shorter index
  return (outlines[key] ??= (() => {
    const o = new T.BufferGeometry();
    for (const k in g.attributes) o.setAttribute(k, g.attributes[k]);
    o.setIndex(new T.BufferAttribute(g.index.array.slice(0, (SHAPES[key].edge ?? Infinity) * 3), 1));
    o.userData.keep = 1;
    return o;
  })());
}
function rig({ M, body, mat, ol, glow }, key, bones, height) {
  const B = bones.map(() => new T.Bone());
  bones.forEach(([p, x, y, z], i) => {
    const q = p < 0 ? [0, 0, 0, 0] : bones[p];
    B[i].position.set(x - q[1], y - q[2], z - q[3]);
    B[i].userData.y = B[i].position.y;
    (p < 0 ? body : B[p]).add(B[i]);
  });
  const sk = new T.Skeleton(
      B,
      bones.map(([, x, y, z]) => new T.Matrix4().makeTranslation(-x, -y, -z)),
    ),
    reach = new T.Sphere(new T.Vector3(0, height / 2, 0), height * 0.85),
    here = new T.Matrix4(),
    mesh = (geo, m, parent) => {
      const s = new T.SkinnedMesh(geo, m);
      s.bind(sk, here);
      s.boundingSphere = reach;
      parent.add(s);
      return s;
    },
    geo = unpack(SHAPES[key]),
    skin = mesh(geo, mat, body);
  skin.castShadow = true;
  mesh(outlineGeo(key, geo), ol, skin);
  mesh(unpack(SHAPES[key + 'Glow']), glow, body);
  M.drop = () => sk.dispose();
  return B;
}

/* ---------- Dawnhart ---------- */
const HART = [
  [-1, 0, 1.42, -0.5], // 0 pelvis
  [0, 0, 1.42, -0.1], // 1 loin
  [1, 0, 1.42, 0.28], // 2 chest
  [2, 0, 1.42, 0.52], // 3-6 neck
  [3, 0, 1.72, 0.74],
  [4, 0, 2.02, 0.89],
  [5, 0, 2.31, 0.98],
  [6, 0, 2.58, 1.03], // 7 head
  [7, 0, 2.7, 1.02], // 8, 9 the two halves of the face
  [7, 0, 2.7, 1.02],
  [2, 0.2, 1.25, 0.4], // 10-12, 13-15 forelegs: shoulder, knee, fetlock
  [10, 0.2, 0.58, 0.445],
  [11, 0.2, 0.17, 0.43],
  [2, -0.2, 1.25, 0.4],
  [13, -0.2, 0.58, 0.445],
  [14, -0.2, 0.17, 0.43],
  [0, 0.19, 1.32, -0.55], // 16-18, 19-21 hind legs: hip, stifle, hock
  [16, 0.21, 0.9, -0.5],
  [17, 0.2, 0.6, -0.85],
  [0, -0.19, 1.32, -0.55],
  [19, -0.21, 0.9, -0.5],
  [20, -0.2, 0.6, -0.85],
  [0, 0, 1.5, -0.86], // 22 tail
  [7, 0.72, 3.1, 0.72], // 23, 24 what hangs from the antlers
  [7, -0.72, 3.1, 0.72],
];
// legs are solved in the side plane. angle of a bone pointing from a to b, measured from straight down
const lean = (y, z) => atan2(-z, -y);
const seg = (a, b) => {
  const y = HART[b][2] - HART[a][2],
    z = HART[b][3] - HART[a][3];
  return [hypot(y, z), lean(y, z)];
};
const FORE = [seg(10, 11), seg(11, 12)],
  HIND = [seg(16, 17), seg(17, 18)];
const CANNON = [0.17 - 0.6, -0.77 + 0.85]; // hock to fetlock
// bends a two-bone leg from a joint to a target, the middle joint always pointing forwards
const bent = [0, 0];
function reachFor(y, z, L) {
  const [[l1, r1], [l2, r2]] = L,
    d = clamp(hypot(y, z), 0.1, (l1 + l2) * 0.998),
    up = lean(y, z) - acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)),
    k = d / (hypot(y, z) || 1);
  bent[0] = up - r1;
  bent[1] = lean(y * k + l1 * cos(up), z * k + l1 * sin(up)) - r2;
}
// where a hoof is in its stride: on the ground sliding back, or swinging forward through the air
const step = { z: 0, y: 0, fold: 0, push: 0 };
function stride(p, duty, reach, lift) {
  p -= Math.floor(p);
  if (p < duty) {
    const s = p / duty;
    step.z = reach * (1 - 2 * s);
    step.y = 0;
    step.fold = 0;
    step.push = s;
  } else {
    const s = (p - duty) / (1 - duty);
    step.z = reach * (2 * smooth(0, 1, s) - 1);
    step.y = lift * sin(PI * s);
    step.fold = sin(PI * s ** 0.7);
    step.push = 1 - s;
  }
}
const WALK = [0.25, 0.75, 0.5, 0], // right fore, left fore, right hind, left hind
  RUN = [0.5, 0.62, 0, 0.11];

export function hartModel(k) {
  const { M, glow } = k,
    { root } = M,
    B = rig(k, 'hart', HART, 3.9),
    pel = B[0];
  M.h = 3;
  let ph = 0,
    v = 0,
    g = 0,
    acc = 0,
    px,
    pz;
  M.update = (t, dt, mv) => {
    // it paces its legs by the ground it really covers, so hooves do not skate
    const S = root.scale.x || 1;
    let now = 0;
    if (dt > 0 && px !== undefined) {
      const X = root.position.x - px,
        Z = root.position.z - pz;
      if (X * X + Z * Z < 4) now = (X * sin(root.rotation.y) + Z * cos(root.rotation.y)) / dt / S;
    }
    px = root.position.x;
    pz = root.position.z;
    if (abs(now) < mv) now = mv; // walking on the spot against an edge
    const v0 = v;
    v = damp(v, clamp(now, -5, 26), 14, dt);
    if (dt > 0) acc = damp(acc, clamp((v - v0) / dt, -60, 60), 9, dt);
    g = damp(g, smooth(5, 11, v), 10, dt);
    const go = smooth(0.1, 1.2, abs(v)),
      w = M.atk * (1 - g),
      breath = sin(t * 1.9);
    ph = (ph + (v / lerp(1.75, 5.6, g)) * dt) % 1;
    if (ph < 0) ph++;

    // trunk: gathers and stretches in the gallop, crouches back before a charge, pitches when it stops short
    const a = ph * TAU,
      gather = cos(a - 5.8) * g,
      load = smooth(0.25, 0.75, w),
      spring = smooth(0.82, 0.98, w),
      pitch = -sin(a + 0.1) * 0.13 * g + load * 0.16 - spring * 0.1 - clamp(acc * 0.006, -0.25, 0.25) + sin(a * 2) * 0.015 * go * (1 - g),
      rp = pitch - gather * 0.24,
      rm = gather * 0.22 + breath * 0.008,
      rc = gather * 0.2 + load * 0.05;
    pel.position.y = 1.42 + g * (0.06 + 0.1 * cos(2 * a - 5.3)) - load * 0.1 + sin(a * 2 + 0.6) * 0.022 * go * (1 - g);
    pel.position.z = -0.5 - load * 0.26 + spring * 0.34;
    pel.rotation.x = rp;
    pel.rotation.z = sin(a) * 0.035 * go * (1 - g);
    B[1].rotation.x = rm;
    B[2].rotation.x = rc;
    B[2].rotation.z = -pel.rotation.z * 1.6;
    B[22].rotation.x = -0.25 - g * 0.5 + sin(a * 2 - 1) * 0.2 * go + max(0, sin(t * 2.3)) ** 12 * sin(t * 30) * 0.4;

    // where the chest has ended up, for the forelegs
    const m = rp + rm,
      cz = m + rc,
      cy0 = pel.position.y - 0.4 * sin(rp) - 0.38 * sin(m),
      cz0 = pel.position.z + 0.4 * cos(rp) + 0.38 * cos(m);
    const duty = lerp(0.62, 0.24, g),
      reach = lerp(0.52, 0.78, g) * go;
    for (let i = 0; i < 2; i++) {
      stride(ph + 1 - lerp(WALK[i], RUN[i], g), duty, reach, lerp(0.16, 0.42, g) * go);
      let fz = 0.43 + step.z + 0.22 * g,
        fy = 0.17 + step.y,
        fold = step.fold * go;
      if (!i && load > 0) {
        // the scrape: lift, reach, rake
        const q = clamp((w - 0.34) / 0.56, 0, 1) * 2,
          s = q % 1,
          on = smooth(0, 0.1, q) * (1 - smooth(1.9, 2, q)),
          up = s < 0.45 ? s / 0.45 : 1 - (s - 0.45) / 0.55;
        fz += on * lerp(-0.42, 0.34, smooth(0, 1, up));
        fy += on * (s < 0.45 ? sin((s / 0.45) * PI) * 0.36 : 0);
        fold += on * (s < 0.45 ? sin((s / 0.45) * PI) : 0.25);
      }
      // shoulder: (y -0.17, z 0.12) from the chest bone
      const sy = cy0 - 0.17 * cos(cz) - 0.12 * sin(cz),
        sz = cz0 - 0.17 * sin(cz) + 0.12 * cos(cz),
        j = 10 + i * 3;
      reachFor(fy - sy, fz - sz, FORE);
      B[j].rotation.x = bent[0] - cz;
      B[j + 1].rotation.x = bent[1] - bent[0];
      B[j + 2].rotation.x = fold * 1.1 - bent[1] * 0.8;
    }
    for (let i = 0; i < 2; i++) {
      stride(ph + 1 - lerp(WALK[i + 2], RUN[i + 2], g), duty, reach * 1.05, lerp(0.14, 0.34, g) * go);
      const tilt = (lerp(-0.22, 0.5, step.push) + step.fold * 0.55) * go * lerp(0.7, 1.1, g) + load * 0.12,
        c = cos(tilt),
        s = sin(tilt),
        hy = 0.17 + step.y - (CANNON[0] * c - CANNON[1] * s),
        hz = -0.77 + step.z + 0.16 * g - (CANNON[0] * s + CANNON[1] * c),
        sy = pel.position.y - 0.1 * cos(rp) + 0.05 * sin(rp),
        sz = pel.position.z - 0.1 * sin(rp) - 0.05 * cos(rp),
        j = 16 + i * 3;
      reachFor(hy - sy, hz - sz, HIND);
      B[j].rotation.x = bent[0] - rp;
      B[j + 1].rotation.x = bent[1] - bent[0];
      B[j + 2].rotation.x = tilt - bent[1];
    }

    // neck and head: a toss, then the antlers come down and stay down
    const toss = sin(PI * clamp(w / 0.32, 0, 1)) * 0.2,
      low = max(smooth(0.22, 0.62, w), g * 0.86),
      nod = sin(a * 2 + 1) * 0.045 * go * (1 - g) + sin(a - 0.6) * 0.09 * g,
      calm = (1 - low) * (1 - go * 0.75),
      look = sin(t * 0.43) * sin(t * 0.17 + 1) * calm;
    // now and then the neck finds an angle it should not have, one joint at a time
    const c = (t * 0.17) % 1,
      wrong = (i) => calm * smooth(0.02 + i * 0.022, 0.03 + i * 0.022, c) * (1 - smooth(0.2 + i * 0.008, 0.212 + i * 0.008, c));
    B[3].rotation.x = -cz * 0.7 + low * 0.62 - toss + nod;
    B[4].rotation.x = low * 0.46 - toss * 0.8 + breath * 0.012;
    B[5].rotation.x = low * 0.3 - toss * 0.4 + nod;
    B[6].rotation.x = low * 0.1 + toss * 0.4;
    B[7].rotation.x = low * 0.22 - toss - nod + breath * 0.02;
    for (let i = 0; i < 4; i++) {
      const q = wrong(i);
      B[3 + i].rotation.y = look * 0.28 + q * (i % 2 ? 0.1 : 0.2);
      B[3 + i].rotation.z = q * [0.42, -0.6, 0.5, 0.45][i];
    }
    B[7].rotation.y = look * 0.4;
    B[7].rotation.z = wrong(4) * 0.55 + sin(t * 31) * 0.02 * w;

    // bells and chains hang straight down, more or less, however the head is held
    let tip = cz;
    for (let i = 3; i < 8; i++) tip += B[i].rotation.x;
    for (let i = 0; i < 2; i++)
      B[23 + i].rotation.set(
        clamp(-tip * 0.9 - acc * 0.012, -1.5, 1.5) + sin(t * 2.1 + i) * 0.05 + sin(a * 2 - 1 + i) * 0.14 * go,
        0,
        sin(t * 1.7 + i * 2) * 0.06 - B[7].rotation.z * 0.8,
      );

    // the face parts as it gathers itself, and the seams burn
    const open = smooth(0.45, 0.9, M.atk) * 0.4;
    B[8].rotation.y = open;
    B[9].rotation.y = -open;
    glow.color.setScalar(GLOW * (0.72 + 0.1 * breath + M.atk * 0.65));
  };
}

/* ---------- Candlemother ---------- */
const CANDLE = [
  [-1, 0, 0, 0], // 0 skirts
  [0, 0, 1.1, -0.15], // 1 train
  [0, 0, 1.5, 0], // 2 waist
  [2, 0, 1.78, 0], // 3 chest
  [3, 0, 2.12, 0.02], // 4 head
  [3, 0.26, 1.94, 0], // 5, 6 the arm with the staff; 7, 8 the open hand
  [5, 0.44, 1.62, 0.08],
  [3, -0.26, 1.94, 0],
  [7, -0.44, 1.62, 0.08],
  [3, 0, 1.95, -0.12], // 9, 10 cloak
  [9, 0, 1.25, -0.3],
  [6, 0.52, 1.74, 0.42], // 11 the staff, held here
  [4, 0, 3.05, -0.12], // 12 flames on the wheel
  [11, 0.52, 2.8, 0.42], // 13 flames on the staff
  [3, 0, 2.2, 0.05], // 14 flames on her shoulders
];
const Q = (a, b) => new T.Quaternion().setFromUnitVectors(new T.Vector3(...a).normalize(), new T.Vector3(...b).normalize());
const REST = new T.Quaternion(),
  _q = new T.Quaternion(),
  _tilt = new T.Quaternion(),
  _e = new T.Euler();
// upper arm and forearm once raised: the staff goes up over her head, the other hand comes up empty beside it
const ARMS = [
  [
    [0.18, -0.32, 0.08],
    [0.4, 0.24, 0.3],
    [0.08, 0.12, 0.32],
    [0.02, 0.9, 0.16],
  ],
  [
    [-0.18, -0.32, 0.08],
    [-0.9, 0.12, 0.3],
    [-0.2, -0.3, 0.18],
    [-0.3, 0.8, 0.45],
  ],
].map(([u0, u1, f0, f1]) => {
  const up = Q(u0, u1);
  return [up, up.clone().invert().multiply(Q(f0, f1))];
});

export function candleModel(k) {
  const { M, glow } = k,
    { root } = M,
    B = rig(k, 'candle', CANDLE, 3.6);
  M.h = 3.3;
  let lag = 0,
    turn = 0,
    yaw,
    cast = 0;
  M.update = (t, dt, mv) => {
    // cloth and wax arrive a little after she does
    const dy = yaw === undefined || !dt ? 0 : clamp(atan2(sin(root.rotation.y - yaw), cos(root.rotation.y - yaw)) / dt, -4, 4);
    yaw = root.rotation.y;
    turn = damp(turn, dy, 4, dt);
    lag = damp(lag, mv, 3, dt);
    cast = dt ? damp(cast, M.atk, 16, dt) : M.atk;
    const lift = smooth(0.08, 0.72, cast),
      breath = sin(t * 1.5),
      sway = sin(t * 1.1) * (1 - lift);
    // she hangs a hand's breadth off the floor, and rises to cast
    B[0].position.y = 0.08 + sin(t * 1.5 - 0.5) * 0.045 + lift * 0.2;
    B[0].rotation.set(lag * 0.13, 0, sway * 0.03);
    B[1].rotation.set(0.05 * breath + lag * 0.24 + lift * 0.1, -turn * 0.1, sin(t * 1.3) * 0.05 - turn * 0.07);
    B[2].rotation.set(0.04 + lag * 0.05 - lift * 0.14, 0, sway * 0.04);
    B[3].rotation.set(breath * 0.02 - lift * 0.1, sway * 0.06, sway * 0.03);
    // the face is bent down and a little aside, listening, until she lifts it to the light
    B[4].rotation.set(0.14 - lift * 0.34 + lag * 0.05, sin(t * 0.6) * 0.16 * (1 - lift) + turn * 0.04, -0.1 * (1 - lift) + sway * 0.05);
    const shiver = lift * sin(t * 23) * 0.02;
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1;
      B[5 + i * 2].quaternion.slerpQuaternions(REST, ARMS[i][0], lift);
      B[6 + i * 2].quaternion.slerpQuaternions(REST, ARMS[i][1], lift);
      B[5 + i * 2].rotation.z += s * (shiver + breath * 0.015);
    }
    B[7].rotation.x -= sin(t * 0.8) * 0.09 * (1 - lift);
    // whatever the arm does the staff stays nearly upright: undo every joint above it, then lean it
    _q.identity();
    for (const i of [0, 2, 3, 5, 6]) _q.multiply(B[i].quaternion);
    _tilt.setFromEuler(_e.set(lag * 0.16 + lift * 0.16 + breath * 0.012, 0, -0.05 + sway * 0.04 + lift * 0.1));
    B[11].quaternion.copy(_q.invert().multiply(_tilt));
    B[9].rotation.set(0.04 * breath + lag * 0.2 + lift * 0.16, -turn * 0.06, sin(t * 1.3 + 0.6) * 0.03 - turn * 0.04);
    B[10].rotation.set(0.08 * sin(t * 1.5 - 1) + lag * 0.34 + lift * 0.34, -turn * 0.08, sin(t * 1.3 - 0.5) * 0.07 - turn * 0.1);
    // the flames lean behind her, and stand up tall for the cast
    [12, 13, 14].forEach((b, i) => {
      const q = B[b],
        w = i === 1 ? 0.42 : 0.12;
      q.scale.set(1, 1 + sin(t * (9 + i * 2.6) + i * 2) * 0.04 + lift * w, 1);
      q.rotation.set(-lag * 0.04, 0, sin(t * 3.1 + i) * 0.01 - turn * 0.012);
    });
    glow.color.setScalar(GLOW * (0.85 + 0.06 * breath + 0.05 * sin(t * 13) + lift * 0.45));
  };
}
