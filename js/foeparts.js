// Shapes and colours the creatures of light have in common.
import { T, Geo, clamp, damp, sph, ico, box } from './gfx.js';
import { unpack } from './mesh.js';
import { RIG } from './mesh/folkrig.js';
import folk from './mesh/folk.js';
import wisp from './mesh/wisp.js';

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

/* ---------- the three common creatures, sculpted in tools/folk.mjs, each with a small glowing mesh ---------- */
const { sin, cos, PI } = Math,
  REACH = { choir: 2, votary: 3.4 };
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

// a tongue of fire: turned on a lathe, then drawn aside as it rises
const tongue = (r, h, lean, n = 9) => {
  const g = new T.LatheGeometry(
      [
        [0, 0],
        [0.62, 0.05],
        [1, 0.2],
        [0.86, 0.38],
        [0.5, 0.6],
        [0.22, 0.8],
        [0, 1],
      ].map((q) => new T.Vector2(q[0] * r, q[1] * h)),
      n,
    ),
    P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const t = P.getY(i) / h;
    P.setX(i, P.getX(i) + sin(t * 5) * lean * t);
    P.setZ(i, P.getZ(i) + (1 - cos(t * 4)) * lean * 0.4 * t);
  }
  return g;
};
// Made of rigid pieces with no bones, because js/swarm.js draws a crowd of them from each piece's place alone
function wispModel(M, mat, ol, glow) {
  const g = memo('wisp', () => ({
      f: new Geo()
        .add(sph(0.17, 10), [0xffb648, 0xfff2c8], { p: [0, -0.06, 0], s: [1, 1.1, 1] })
        .add(tongue(0.2, 0.86, 0.13), [0xffa63a, 0xffd98a], { p: [0, -0.24, 0] })
        .add(tongue(0.1, 0.46, -0.1, 7), [0xff9a30, 0xffc868], { p: [0.12, -0.16, 0.03] })
        .add(tongue(0.09, 0.4, 0.09, 7), [0xff9a30, 0xffc868], { p: [-0.13, -0.18, -0.02] })
        .add(ico(0.02, 0), 0xffc050, { p: [0.09, 0.62, 0.02] })
        .add(ico(0.015, 0), 0xffc050, { p: [-0.05, 0.76, 0.05] })
        .add(ico(0.017, 0), 0xffc050, { p: [-0.12, 0.5, 0.06] }),
    })),
    body = M.body,
    piece = (k) => {
      const m = new T.Mesh(unpack(wisp[k]), mat);
      m.castShadow = true;
      m.add(new T.Mesh(m.geometry, ol));
      body.add(m);
      return m;
    },
    cage = piece('cage'),
    spin = piece('spin'),
    right = piece('right'),
    left = piece('left'),
    fire = new T.Mesh(g.f, glow);
  body.add(fire);
  start(M);
  M.h = 1.5;
  M.update = (t, dt, mv) => {
    mood(M, dt, mv, 0.4);
    const a = M.atk,
      squeeze = part01(a, 0, 0.22) * (1 - part01(a, 0.22, 0.45)),
      bloom = part01(a, 0.25, 0.85),
      shiver = sin(t * 61) * bloom * 0.05,
      beat = sin(t * (5 + mv * 3)) * (0.24 + mv * 0.1) * (1 - bloom * 0.7);
    body.position.y = 0.95 + sin(t * 2.7) * 0.08 - beat * 0.12 + bloom * 0.2 - squeeze * 0.14;
    body.rotation.set(mv * 0.28 * (1 - bloom), sin(t * 0.9) * 0.22 * (1 - a) + shiver, sin(t * 2.1) * 0.07 + shiver);
    body.scale.setScalar(0.92 * (1 + bloom * 0.18 - squeeze * 0.1));
    // wings beat, then lock open before it bursts
    // (they lean back, so that somebody looking down sees feathers and not edges)
    right.rotation.set(-0.5 - bloom * 0.25, bloom * 0.35 - squeeze * 0.5, beat + bloom * 0.3 - squeeze * 0.4);
    left.rotation.set(right.rotation.x, -right.rotation.y, -right.rotation.z);
    // the cage rocks, the ring inside goes round, and faster the nearer it is to letting go
    cage.rotation.set(sin(t * 0.8) * 0.12, sin(t * 0.5) * 0.3 + a * a * 1.2, sin(t * 0.66) * 0.1);
    spin.rotation.set(sin(t * 1.1) * 0.5 + bloom * 0.6, t * 1.5 + a * a * 6, 0.3);
    const lick = 1 + sin(t * 17) * 0.07 + sin(t * 11.3) * 0.06;
    fire.rotation.y = t * 2.4;
    fire.scale.set(0.92 + bloom * 0.55 - squeeze * 0.3, lick * (1 + bloom * 0.45 - squeeze * 0.35), 0.92 + bloom * 0.55 - squeeze * 0.3);
  };
}

function choirModel(M, mat, ol, glow) {
  const g = memo('choir', () => ({
      l: new Geo()
        .add(new T.TorusGeometry(0.25, 0.011, 4, 24), 0xffb84a, { p: [0, 1.115, -0.02], r: [PI / 2, 0, 0] })
        .add(ico(0.15, 1), [0xff8a24, 0xffcf78], { p: [0, 0.7, 0.03] }),
      e: new Geo().add(sph(0.06, 8), [0xff7a1c, 0xffd070], { p: [0.02, -0.04, 0.37], s: [1.1, 0.7, 1.1] }).add(tongue(0.045, 0.17, 0.05, 6), [0xff9a30, 0xffe0a0], {
        p: [0.02, -0.02, 0.37],
      }),
    })),
    { bones: B, rest } = skinned(M, mat, ol),
    body = M.body;
  lamp(B[1], RIG.choir[1].slice(1), g.l, glow);
  const ember = lamp(B[16], RIG.choir[16].slice(1), g.e, glow);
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
    // wings: the wrist follows the shoulder, the tips follow the wrist, and the lower pair follows the upper
    const amp = (0.34 + mv * 0.1) * (1 - up * 0.72) * (1 - s * 0.6);
    for (let i = 0; i < 3; i++) {
      const w = sin(ph - i * 0.85) * amp * (0.75 + i * 0.3),
        z = w + 0.06 + up * (0.42 - i * 0.02) - snap * (0.34 + i * 0.1),
        y = -0.1 * cos(ph - i * 0.85) * amp * 2 + up * 0.32 - snap * (0.5 + i * 0.12);
      const back = i ? 0 : -0.5; // leaning, so that somebody looking down sees feathers and not edges
      B[6 + i].rotation.set(back, y, z);
      B[9 + i].rotation.set(back, -y, -z);
    }
    for (let i = 0; i < 2; i++) {
      const z = sin(ph - 1.1 - i * 0.8) * amp * (0.6 + i * 0.3) - up * 0.3 + snap * 0.2;
      B[12 + i].rotation.set(i ? 0 : -0.4, up * 0.2 - snap * 0.3, z);
      B[14 + i].rotation.set(i ? 0 : -0.4, -up * 0.2 + snap * 0.3, -z);
    }
    body.position.y = 0.86 + sin(t * 1.9) * 0.06 - sin(ph) * 0.045 + up * 0.16 - snap * 0.12;
    body.rotation.set(lean * 0.2 - up * 0.3 + snap * 0.42, 0, sin(t * 1.3) * 0.06);
    // the head: lifted to sing, and when nobody is looking it tips further than a neck should allow
    const odd = c * part01(sin(t * 0.55), 0.35, 0.8),
      tick = odd * 0.12 * (sin(t * 23) > 0.9 ? 1 : 0);
    B[1].rotation.set(
      -0.34 - up * 0.3 - snap * 0.12 + sin(t * 1.9 - 0.7) * 0.05,
      sin(t * 0.8) * 0.25 * c,
      sin(t * 1.3 - 0.6) * 0.09 + odd * 0.9 + tick,
    );
    // the face is only held on, and swings open like a cupboard
    B[2].rotation.set(0, part01(a, 0.35, 1) * 0.5 + Math.min(1, s * 1.6) * 1.5 + 0.015 + 0.015 * sin(t * 7), up * sin(t * 47) * 0.03);
    B[5].rotation.x = -up * 0.4 + snap * 0.3 + sin(t * 1.9 - 0.4) * 0.05;
    B[5].position.y = rest[5].y + up * 0.05;
    // the censer hangs true whatever the hands do, and swings wide when the note is let go
    B[16].rotation.set(-B[5].rotation.x - body.rotation.x + sin(t * 2.2) * 0.16 + lean * 0.35 - snap * 0.9, 0, sin(t * 1.7) * 0.22 + up * sin(t * 9) * 0.2);
    ember.scale.setScalar(1);
    B[3].rotation.set(lean * 0.5 + sin(t * 2.3) * 0.12 + up * 0.25 - snap * 0.5, 0, sin(t * 1.7) * 0.1);
    B[4].rotation.set(lean * 0.55 + sin(t * 2.3 - 1) * 0.22 + up * 0.3 - snap * 0.6, sin(t * 1.1) * 0.3, sin(t * 1.7 - 1) * 0.2);
    for (const i of [17, 18]) B[i].rotation.set(lean * 0.45 + sin(t * 2.1 + i * 2.2) * 0.16 + up * 0.3 - snap * 0.5, 0, sin(t * 1.6 + i) * 0.05);
  };
}

function votaryModel(M, mat, ol, glow) {
  // what light there is in there shows at the visor's edge
  const g = memo('votary', () => ({ l: new Geo().add(ico(0.115, 1), [0xff8a24, 0xffcf78], { s: [1, 1.35, 0.8] }) })),
    { bones: B, rest } = skinned(M, mat, ol),
    body = M.body,
    light = lamp(B[2], [0, -0.17, -0.05], g.l, glow);
  start(M);
  M.h = 2.75;
  let lean = 0,
    low = 0,
    sw = 0,
    ph = 0;
  M.update = (t, dt, mv) => {
    mood(M, dt, mv, 0.7);
    const a = M.strike > 0 ? 0 : M.atk,
      c = M.calm,
      s = M.since;
    lean = damp(lean, mv, 5, dt);
    // the halberd comes down and back, waits, then crosses the whole arc in about an eighth of a second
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
    const hit = s < 0.42 ? 1 - part01(s, 0.2, 0.42) : 0;
    ph += dt * 6.4 * Math.max(lean, 0.001);
    const step = sin(ph) * lean,
      brace = Math.max(low, hit);
    // boots stay on the stone: the hips dip as far as the knees bend
    body.position.set(0, -0.02 - brace * 0.09 + Math.abs(cos(ph)) * lean * 0.035 + sin(t * 1.8) * 0.006, -low * (1 - hit) * 0.12 + hit * 0.3);
    body.rotation.set(lean * 0.1 + hit * 0.2 - (a > 0 ? low * 0.08 : 0), 0, step * 0.035);
    // one leg a half-turn behind the other; in a swing the left goes forward and the right drives
    for (const [i, side] of [
      [11, 1],
      [13, -1],
    ]) {
      const f = sin(ph) * side,
        lift = Math.max(0, cos(ph) * side) * lean;
      B[i].rotation.set(-f * 0.55 * lean - body.rotation.x + (side < 0 ? -0.5 : 0.42) * brace, 0, side * -0.05 * (1 + brace * 1.6));
      B[i + 1].rotation.set(lift * 0.95 + brace * (side < 0 ? 0.55 : 0.2) + 0.03, 0, 0);
    }
    B[1].rotation.set(0.02 * sin(t * 1.8), sw * 0.62, 0);
    // idle: the head goes on turning
    const odd = c * part01(sin(t * 0.42), 0.2, 0.75);
    B[2].rotation.set(-0.2 + 0.1 * low + 0.03 * sin(t * 1.8 - 0.8), -sw * 0.55 + odd * 2.5, sin(t * 0.7) * 0.07 * (1 - low));
    B[3].rotation.set(-0.2 * low, sw * 0.62 + low * 0.1, -0.25 * low * (1 - hit));
    B[4].rotation.set(-0.15 * low + hit * 0.2, sw * 0.12, 0);
    B[5].rotation.set(low * 1.62 + (1 - low) * (0.05 * sin(t * 1.8 - 0.5) - lean * 0.12), sw * 0.2, (1 - low) * (0.05 + step * 0.05));
    B[5].position.z = rest[5].z + low * 0.1 + hit * 0.45;
    B[6].rotation.set(
      -0.1 * sin(t * 0.9) - low * 0.55 * (1 - hit) + hit * 0.7,
      low * 0.5 * (1 - hit) + hit * 0.7,
      0.1 + 0.05 * sin(t * 1.8) + low * 0.25,
    );
    B[7].rotation.set(lean * 0.24 + 0.04 * sin(t * 2.1) - hit * 0.22, -sw * 0.2, 0.03 * sin(t * 1.6 + 1) - step * 0.07);
    B[8].rotation.set(-lean * 0.12 - Math.abs(step) * 0.2 + 0.05 * sin(t * 2.4 - 1) - brace * 0.3, 0, 0.04 * sin(t * 1.9));
    B[9].rotation.set(lean * 0.18 + 0.04 * sin(t * 1.9) + hit * 0.12, -sw * 0.25, 0.03 * sin(t * 1.4));
    B[10].rotation.set(lean * 0.4 + 0.09 * sin(t * 1.9 - 1) + hit * 0.35, -sw * 0.35, 0.08 * sin(t * 1.4 - 1) - step * 0.1);
    // the little wings mantle before a blow
    const w = 0.05 * sin(t * 2) + low * 0.5 - hit * 0.7;
    B[15].rotation.set(0, w * 0.6, -w);
    B[16].rotation.set(0, -w * 0.6, w);
    light.scale.setScalar(1 + 0.06 * sin(t * 5) + low * 0.12);
  };
}

export { wispModel, choirModel, votaryModel, PORC, GOLD, HOT, ROBE, feather, face, memo };
