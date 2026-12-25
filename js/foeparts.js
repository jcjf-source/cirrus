// Shapes and colours the creatures of light have in common.
import { T, Geo, clamp, damp, sph, ico, box } from './gfx.js';
import { unpack } from './mesh.js';
import { RIG, OUTER } from './mesh/folkrig.js';
import folk from './mesh/folk.js';

/* ---------- creatures of light: porcelain, gold leaf, something burning inside ---------- */
const PORC = [0xe9ddf2, 0xffffff],
  GOLD = [0xc98f2e, 0xffe08a],
  HOT = 0xffb43a,
  ROBE = [0xf6b9a8, 0xfff3e2],
  cache = {};
const memo = (k, f) =>
  cache[k] ||
  (cache[k] = (() => {
    const r = f();
    for (const q of Object.values(r)) {
      const g = q.build();
      g.userData.keep = 1;
      r[Object.keys(r).find((n) => r[n] === q)] = g;
    }
    return r;
  })());
const feather = (g, s, n, len, col = PORC) => {
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    g.add(sph(0.5, 8), i % 3 === 2 ? [0xffd9a0, 0xfff4da] : col, {
      p: [s * (0.1 + u * len * 0.55), 0.12 + u * len * 0.28 - (1 - u) * 0.05, -0.04 - i * 0.012],
      s: [len * 0.16, len * (0.55 + Math.sin(u * 2.6) * 0.4), 0.05],
      r: [0, 0, -s * (0.35 + u * 1.15)],
    });
  }
  return g;
};
const face = (g, y, z, s, gold = 1) => {
  g.add(sph(0.2 * s, 14), PORC, { p: [0, y, z], s: [0.88, 1.12, 0.8] });
  for (const q of [-1, 1]) {
    g.add(box(0.075 * s, 0.014 * s, 0.03 * s), 0x5a2a20, { p: [q * 0.075 * s, y + 0.01 * s, z + 0.15 * s], r: [0, q * 0.35, q * -0.15] });
    if (gold) g.add(box(0.012 * s, 0.12 * s, 0.02 * s), 0xe9a93a, { p: [q * 0.085 * s, y - 0.06 * s, z + 0.148 * s], r: [0, q * 0.4, 0] });
  }
  g.add(box(0.05 * s, 0.014 * s, 0.03 * s), 0xd8576a, { p: [0, y - 0.115 * s, z + 0.15 * s] });
  return g;
};

/* ---------- the three common creatures: one skinned sculpture each (tools/folk.mjs), and a small glowing mesh ---------- */
const { sin, cos, PI } = Math,
  REACH = { wisp: 1.1, choir: 1.7, votary: 3.4 };
const ease = (t) => t * t * (3 - 2 * t),
  part01 = (v, a, b) => ease(clamp((v - a) / (b - a), 0, 1));

// the outline skips faces, fingers and painted lines
const contour = (g, n) =>
  (g.userData.line ??= (() => {
    const o = new T.BufferGeometry();
    for (const k in g.attributes) o.setAttribute(k, g.attributes[k]);
    o.setIndex(new T.BufferAttribute(g.index.array.slice(0, n), 1));
    o.userData.keep = 1;
    return o;
  })());
function skinned(M, mat, ol) {
  const bones = RIG[M.kind].map(([, x, y, z, yaw]) => {
    const b = new T.Bone();
    b.rotation.order = 'YXZ';
    b.position.set(x, y, z);
    b.rotation.y = yaw || 0;
    return b;
  });
  RIG[M.kind].forEach(([p], i) => {
    if (p < 0) return;
    const [, x, y, z] = RIG[M.kind][p];
    bones[i].position.x -= x;
    bones[i].position.y -= y;
    bones[i].position.z -= z;
    bones[p].add(bones[i]);
  });
  const geo = unpack(folk[M.kind]),
    m = new T.SkinnedMesh(geo, mat),
    o = new T.SkinnedMesh(contour(geo, folk[M.kind].line), ol);
  m.castShadow = true;
  m.add(bones[0], o);
  m.updateMatrixWorld(true);
  const sk = new T.Skeleton(bones),
    I = new T.Matrix4();
  m.bind(sk, I);
  o.bind(sk, I);
  m.boundingSphere = o.boundingSphere = new T.Sphere(new T.Vector3(0, M.kind === 'votary' ? 1.3 : 0.2, 0), REACH[M.kind]);
  mat.addEventListener('dispose', () => sk.dispose());
  M.body.add(m);
  // where each bone rests, so poses can be written as offsets
  return { bones, rest: bones.map((b) => b.position.clone()) };
}
// glowing bits that ride on a bone; built in model space
const lamp = (bone, at, geo, glow) => {
  const m = new T.Mesh(geo, glow);
  m.position.set(-at[0], -at[1], -at[2]);
  bone.add(m);
  return m;
};
// Reads the fight from M.atk: when a wind-up lets go, M.strike jumps to 1 and fades, and M.since counts the seconds.
// M.calm rises to 1 when nothing has happened for a while.
function mood(M, dt, mv, fade) {
  const a = M.atk;
  if (a >= 1 || (a > 0 && a < M.was && M.was > 0.82)) {
    if (!M.hot) ((M.strike = 1), (M.since = 0));
    M.hot = true;
  } else {
    M.strike = Math.max(0, M.strike - dt / fade);
    M.since += dt;
  }
  if (a < 0.3 || a > M.was) M.hot = a >= 1;
  M.was = a;
  M.quiet = a > 0.02 || mv > 0.6 ? 0 : M.quiet + dt;
  M.calm = damp(M.calm, M.quiet > 1.6 ? 1 : 0, M.quiet > 1.6 ? 1.5 : 7, dt);
}
const start = (M) => Object.assign(M, { strike: 0, since: 9, was: 0, hot: false, calm: 1, quiet: 9 });

function wispModel(M, mat, ol, glow) {
  const g = memo('wisp', () => {
      const e = new Geo(),
        f = new Geo();
      e.add(sph(0.185, 12), [0xf07a1c, 0xffe2a0]);
      e.add(new T.CircleGeometry(0.115, 12), 0xb01c2c, { p: [0, 0, 0.17] });
      e.add(new T.CircleGeometry(0.1, 10), 0x14040a, { p: [0.004, 0, 0.187], s: [0.34, 0.98, 1] });
      e.add(new T.CircleGeometry(0.03, 7), 0x14040a, { p: [0.068, 0.038, 0.186] }); // the second pupil
      for (const [x, z, h, s] of [
        [0, 0, 0.4, 0.1],
        [0.06, -0.05, 0.27, 0.07],
        [-0.06, -0.03, 0.23, 0.06],
      ])
        f.add(new T.ConeGeometry(s, h, 6), [0xff6a14, 0xffb040], { p: [x, 0.06 + h / 2, z - 0.06] }).add(
          new T.ConeGeometry(s, s * 1.6, 6, 1, true),
          0xff6a14,
          { p: [x, 0.06 - s * 0.8, z - 0.06], r: [PI, 0, 0] },
        );
      return { e, f };
    }),
    { bones: B } = skinned(M, mat, ol),
    eye = lamp(B[10], [0, 0, 0], g.e, glow),
    fire = lamp(B[0], [0, 0, 0], g.f, glow),
    body = M.body;
  start(M);
  M.h = 1.3;
  let lx = 0,
    ly = 0,
    next = 0,
    seed = 0;
  M.update = (t, dt, mv) => {
    mood(M, dt, mv, 0.4);
    const a = M.atk,
      squeeze = part01(a, 0, 0.22) * (1 - part01(a, 0.22, 0.45)),
      bloom = part01(a, 0.25, 0.85),
      c = M.calm,
      shiver = sin(t * 61) * bloom * 0.05;
    body.position.y = 0.87 + sin(t * 2.7) * 0.09 + bloom * 0.2 - squeeze * 0.14;
    body.rotation.set(mv * 0.3 * (1 - bloom), sin(t * 0.9) * 0.25 * (1 - a) + shiver, sin(t * 2.1) * 0.09 + shiver);
    body.scale.set(1 + bloom * 0.42 + squeeze * 0.1, 1 + bloom * 0.35 - squeeze * 0.22, 1 + bloom * 0.42 + squeeze * 0.1);
    for (let i = 0; i < 5; i++) {
      const front = i === 0 || i === 4 ? 0.34 : 0;
      B[i + 1].rotation.x =
        0.05 + front * (1 - c * 0.35) + 0.07 * sin(t * 2.2 - i * 0.9) - squeeze * 0.2 + bloom * (1.32 + 0.1 * sin(t * 30 + i * 2)) + mv * 0.1;
      B[i + 1].rotation.y = OUTER[i] + bloom * 0.3;
    }
    for (let i = 0; i < 4; i++)
      B[i + 6].rotation.x =
        0.1 + (i === 0 || i === 3 ? 0.5 : 0) + 0.06 * sin(t * 2.2 - 1 - i) - squeeze * 0.15 + bloom * (0.75 - (i === 0 || i === 3 ? 0.1 : 0));
    // it glances about when nobody is near, and does not blink once it has seen you
    if ((next -= dt) < 0) {
      seed++;
      next = 0.5 + (sin(seed * 12.9) * 0.5 + 0.5) * 1.6;
      lx = sin(seed * 78.2) * 0.75;
      ly = sin(seed * 37.7) * 0.4;
    }
    const e = B[10].rotation;
    e.y = damp(e.y, lx * c, 22, dt);
    e.x = damp(e.x, ly * c, 22, dt);
    eye.rotation.x = -0.62;
    eye.scale.set(1 + bloom * 0.3, (1 + bloom * 0.3) * (c > 0.5 && next < 0.1 ? 0.15 : 1), 1 + bloom * 0.3);
    B[11].rotation.set(sin(t * 1.7) * 0.4 + bloom * 0.3, t * 1.4 + a * a * 5, 0.25);
    B[12].rotation.set(mv * 0.6 + sin(t * 3 - 0.8) * 0.2, 0, sin(t * 2.6) * 0.25);
    B[13].rotation.set(mv * 0.5 + sin(t * 3 - 1.8) * 0.35, 0, sin(t * 2.6 - 1) * 0.4);
    fire.position.y = 0.24 - bloom * 0.06;
    fire.scale.set(1 + bloom * 0.5, 1 + sin(t * 17) * 0.12 + sin(t * 11.3) * 0.1 + bloom * 0.5, 1 + bloom * 0.5);
  };
}

function choirModel(M, mat, ol, glow) {
  const g = memo('choir', () => ({
      l: new Geo()
        .add(new T.TorusGeometry(0.25, 0.024, 4, 22), 0xff9c1c, { p: [0, 1.1, -0.06], r: [1.32, 0, 0] })
        .add(ico(0.135, 1), [0xff6a14, 0xffa040], { p: [-0.03, 0.7, 0.0] }),
    })),
    { bones: B, rest } = skinned(M, mat, ol),
    body = M.body;
  lamp(B[1], RIG.choir[1].slice(1), g.l, glow);
  start(M);
  M.h = 2.1;
  body.scale.setScalar(1.08);
  let ph = 0,
    lean = 0;
  M.update = (t, dt, mv) => {
    mood(M, dt, mv, 0.45);
    const a = M.atk * (1 - M.strike),
      s = M.strike,
      c = M.calm,
      up = part01(a, 0, 0.7),
      snap = s * s;
    lean = damp(lean, mv, 5, dt);
    ph += dt * (6.5 + mv * 4 - c * 2.6 + up * 5);
    // wings: the wrist follows the shoulder, the tips follow the wrist
    const amp = (0.34 + mv * 0.1) * (1 - up * 0.72) * (1 - s * 0.6);
    for (let i = 0; i < 3; i++) {
      const w = sin(ph - i * 0.85) * amp * (0.75 + i * 0.3),
        z = w + 0.06 + up * (0.42 - i * 0.02) - snap * (0.34 + i * 0.1),
        y = -0.1 * cos(ph - i * 0.85) * amp * 2 + up * 0.32 - snap * (0.5 + i * 0.12);
      B[6 + i].rotation.set(0, y, z);
      B[9 + i].rotation.set(0, -y, -z);
    }
    body.position.y = 0.8 + sin(t * 1.9) * 0.06 - sin(ph) * 0.045 + up * 0.16 - snap * 0.12;
    body.rotation.set(lean * 0.2 - up * 0.3 + snap * 0.42, 0, sin(t * 1.3) * 0.06);
    // the head: lifted to sing, and when nobody is looking it tips further than a neck should allow
    const odd = c * part01(sin(t * 0.55), 0.35, 0.8),
      tick = odd * 0.12 * (sin(t * 23) > 0.9 ? 1 : 0);
    B[1].rotation.set(
      -0.5 - up * 0.2 - snap * 0.12 + sin(t * 1.9 - 0.7) * 0.05,
      sin(t * 0.8) * 0.25 * c,
      sin(t * 1.3 - 0.6) * 0.09 + odd * 1.05 + tick,
    );
    // the face is only held on, and swings open like a cupboard
    B[2].rotation.set(0, part01(a, 0.35, 1) * 0.5 + Math.min(1, s * 1.6) * 1.5 + 0.03 + 0.03 * sin(t * 7), up * sin(t * 47) * 0.03);
    B[5].rotation.x = -up * 0.55 + snap * 0.35 + sin(t * 1.9 - 0.4) * 0.05;
    B[5].position.y = rest[5].y + up * 0.05;
    B[3].rotation.set(lean * 0.5 + sin(t * 2.3) * 0.12 + up * 0.25 - snap * 0.5, 0, sin(t * 1.7) * 0.1);
    B[4].rotation.set(lean * 0.55 + sin(t * 2.3 - 1) * 0.22 + up * 0.3 - snap * 0.6, sin(t * 1.1) * 0.3, sin(t * 1.7 - 1) * 0.2);
  };
}

function votaryModel(M, mat, ol, glow) {
  const g = memo('votary', () => ({ l: new Geo().add(ico(0.075, 1), [0xff7a1e, 0xffd070], {}) })),
    { bones: B, rest } = skinned(M, mat, ol),
    body = M.body,
    heart = lamp(B[1], [0, -0.21, -0.2], g.l, glow);
  start(M);
  M.h = 2.6;
  let lean = 0,
    low = 0,
    sw = 0;
  M.update = (t, dt, mv) => {
    mood(M, dt, mv, 0.7);
    const a = M.strike > 0 ? 0 : M.atk,
      c = M.calm,
      s = M.since;
    lean = damp(lean, mv, 5, dt);
    // the spear comes down and back, waits, then crosses the whole arc in about an eighth of a second
    if (a > 0) {
      sw = -part01(a, 0.05, 0.62) - 0.12 * part01(a, 0.8, 1);
      low = Math.max(low, part01(a, 0, 0.5));
    } else if (s < 0.42) {
      const k = clamp(s / 0.13, 0, 1);
      sw = -1.12 + 2.17 * (1 - (1 - k) ** 2);
      low = 1;
    } else {
      sw = damp(sw, 0, 6, dt);
      low = damp(low, 0, 5, dt);
    }
    const hit = s < 0.42 ? 1 - part01(s, 0.2, 0.42) : 0,
      step = sin(t * 5.2) * lean;
    body.position.set(0, 0.07 + sin(t * 1.8) * 0.035 + Math.abs(step) * 0.05, -low * (1 - hit) * 0.12 + hit * 0.3);
    body.rotation.set(lean * 0.12 + hit * 0.2 - (a > 0 ? low * 0.08 : 0), 0, step * 0.045);
    B[1].rotation.set(0.02 * sin(t * 1.8), sw * 0.62, 0);
    // idle: the head goes on turning
    const odd = c * part01(sin(t * 0.42), 0.2, 0.75);
    B[2].rotation.set(-0.24 + 0.1 * low + 0.03 * sin(t * 1.8 - 0.8), -sw * 0.55 + odd * 2.5, sin(t * 0.7) * 0.07 * (1 - low));
    B[3].rotation.set(-0.2 * low, sw * 0.62 + low * 0.1, -0.25 * low * (1 - hit));
    B[4].rotation.set(-0.15 * low + hit * 0.2, sw * 0.12, 0);
    B[5].rotation.set(low * 1.62 + (1 - low) * (0.05 * sin(t * 1.8 - 0.5) - lean * 0.12), sw * 0.2, (1 - low) * (0.05 + step * 0.05));
    B[5].position.z = rest[5].z + low * 0.1 + hit * 0.45;
    B[6].rotation.set(
      -0.25 * sin(t * 0.9) * 0.4 - low * 0.55 * (1 - hit) + hit * 0.7,
      low * 0.5 * (1 - hit) + hit * 0.7,
      0.1 + 0.05 * sin(t * 1.8) + low * 0.25,
    );
    // the small hands fidget, and clap when the blow lands
    const wring = sin(t * 9) * 0.05 * (0.4 + low);
    B[11].rotation.set(wring + sin(t * 1.8) * 0.05 - low * 0.18, wring * 0.8, hit * 0.2);
    B[11].position.z = rest[11].z + hit * 0.06;
    B[7].rotation.set(lean * 0.24 + 0.05 * sin(t * 2.1) - hit * 0.22, -sw * 0.2, 0.05 * sin(t * 1.6 + 1) - step * 0.09);
    B[8].rotation.set(lean * 0.1 + 0.06 * sin(t * 2.4 - 1) - hit * 0.1, 0, 0.04 * sin(t * 1.9));
    B[9].rotation.set(lean * 0.18 + 0.04 * sin(t * 1.9) + hit * 0.12, -sw * 0.25, 0.03 * sin(t * 1.4));
    B[10].rotation.set(lean * 0.4 + 0.09 * sin(t * 1.9 - 1) + hit * 0.35, -sw * 0.35, 0.08 * sin(t * 1.4 - 1) - step * 0.1);
    heart.scale.setScalar(1 + 0.1 * sin(t * 5) + low * 0.25);
  };
}

export { wispModel, choirModel, votaryModel, PORC, GOLD, HOT, ROBE, feather, face, memo };
