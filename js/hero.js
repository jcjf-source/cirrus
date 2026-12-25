// The gladiator: one skinned body, inverse-kinematic limbs led by the sword, springs for everything that lags, and a cloth cape.
import { T, glowMat, charMat, outlineMat, clamp, lerp, damp, angDiff, TAU } from './gfx.js';
import { EDGE, FLAME, swordGeo } from './sword.js';
import { unpack } from './mesh.js';
import { filigree } from './filigree.js';
import { BONES, FRAMES, SIZE } from './herorig.js';
import mesh from './mesh/hero.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  SCALE = 1.16;
// the light along his edges: moonlight, warm where the crowd is with him
export const RIM = 0xa89c92;

/* ---------- pose ----------
   a yaw, p pitch, r roll of blade, tw twist, ln lean, cr crouch, lh left hand on hilt, rc reach,
   rs how far the sword is carried at px py pz instead of swung, hx hz weight shifted sideways and forwards, sd lean to the side */
const PK = ['a', 'p', 'r', 'tw', 'ln', 'cr', 'lh', 'rc', 'rs', 'px', 'py', 'pz', 'hx', 'hz', 'sd'];
// at rest the sword lies across his right shoulder and points up behind his head
const REST = { a: -3.93, p: 0.6, r: 1.2, tw: -0.12, ln: 0.0, cr: 0.02, lh: 0, rc: 0.24, rs: 1, px: -0.47, py: 0.57, pz: 0.2, hx: 0, hz: 0, sd: 0 };
const RUN = {
  a: -2.72,
  p: -0.1,
  r: 1.2,
  tw: -0.16,
  ln: 0.36,
  cr: 0.05,
  lh: 0,
  rc: 0.3,
  rs: 1,
  px: -0.42,
  py: 0.0,
  pz: -0.08,
  hx: 0,
  hz: 0.03,
  sd: 0,
};
const LOW = { rs: 1, px: -0.36, py: 0.05, pz: 0.12 };
const UP = { rs: 1, px: -0.36, py: 1.0, pz: 0.1, hz: 0.04, sd: -0.08 },
  HIGH = { rs: 1, px: -0.04, py: 1.06, pz: 0.16, hz: 0.03 };
const K = (t, a, p, r, tw, ln, cr, rc = 0.48, lh = 1, o) => ({
  t,
  a,
  p,
  r,
  tw,
  ln,
  cr,
  rc,
  lh,
  rs: 0,
  px: -0.25,
  py: 0.17,
  pz: 0.33,
  hx: 0,
  hz: 0,
  sd: 0,
  ...o,
});
export const CLIPS = {
  // times are fractions of the action
  swing0: [
    K(0.28, -2.5, 0.35, 0, -0.75, 0.04, 0.12, 0.42, 1, { hz: -0.1, hx: -0.06, sd: -0.1 }),
    K(0.52, 1.5, -0.12, 0, 0.65, 0.3, 0.18, 0.56, 1, { hz: 0.13, hx: 0.05, sd: 0.12 }),
    K(0.72, 2.1, 0.0, 0, 0.88, 0.22, 0.15, 0.48, 1, { hz: 0.15, hx: 0.06, sd: 0.08 }),
  ],
  swing1: [
    K(0.26, 2.5, 0.3, 0, 0.85, 0.04, 0.12, 0.42, 1, { hz: -0.08, hx: 0.06, sd: 0.1 }),
    K(0.5, -1.5, -0.15, 0, -0.65, 0.3, 0.18, 0.56, 1, { hz: 0.13, hx: -0.05, sd: -0.12 }),
    K(0.72, -2.1, 0.05, 0, -0.82, 0.2, 0.13, 0.48, 1, { hz: 0.15, hx: -0.06, sd: -0.08 }),
  ],
  swing2: [
    K(0.38, 0, 2.35, 1.57, 0, -0.26, -0.03, 0.5, 1, { hz: -0.12 }),
    K(0.55, 0, -0.42, 1.57, 0, 0.62, 0.32, 0.56, 1, { hz: 0.16 }),
    K(0.8, 0, -0.45, 1.57, 0, 0.55, 0.32, 0.54, 1, { hz: 0.17 }),
  ],
  slam: [
    K(0.4, -0.2, 2.5, 1.57, -0.16, -0.3, -0.06, 0.5, 1, { hz: -0.13, hx: -0.03 }),
    K(0.54, 0, -0.5, 1.57, 0, 0.72, 0.4, 0.55, 1, { hz: 0.17 }),
    K(0.85, 0, -0.52, 1.57, 0, 0.66, 0.38, 0.52, 1, { hz: 0.18 }),
  ],
  leap: [
    K(0.18, -0.4, 1.2, 1.57, -0.2, 0.1, 0.25, 0.45),
    K(0.55, -0.1, 2.7, 1.57, 0, -0.4, -0.05, 0.5),
    K(0.8, 0, -0.5, 1.57, 0, 0.75, 0.42, 0.55, 1, { hz: 0.12 }),
    K(1, 0, -0.5, 1.57, 0, 0.7, 0.4, 0.55, 1, { hz: 0.12 }),
  ],
  throw: [
    K(0.3, -2.3, 0.4, 1.2, -0.85, -0.04, 0.12, 0.3, 0, { ...LOW, hz: -0.1, sd: -0.08 }),
    K(0.5, -2.5, 0.3, 1.2, 0.75, 0.32, 0.17, 0.3, 0, { ...LOW, hz: 0.15, sd: 0.08 }),
    K(0.85, -2.5, 0.4, 1.2, -0.4, -0.12, 0.12, 0.3, 0, { ...LOW, hz: -0.06 }),
  ],
  roar: [
    K(0.25, -0.5, -0.6, 1.5, -0.3, 0.45, 0.32, 0.4),
    K(0.5, -0.9, 1.3, 1.5, 0.25, -0.34, -0.04, 0.62, 0, UP),
    K(0.85, -0.9, 1.34, 1.5, 0.22, -0.3, -0.04, 0.62, 0, UP),
  ],
  night: [
    K(0.3, 0, -0.8, 1.57, 0, 0.4, 0.28, 0.35),
    K(0.55, 0, 1.62, 1.57, 0, -0.24, -0.05, 0.75, 1, HIGH),
    K(0.9, 0, 1.58, 1.57, 0, -0.2, -0.05, 0.75, 1, HIGH),
  ],
  spin: [K(0.2, -1.45, 0.0, 0, -0.35, 0.18, 0.2, 0.58, 1, { sd: -0.12 }), K(1, -1.45, 0, 0, -0.35, 0.18, 0.2, 0.58, 1, { sd: -0.12 })],
  roll: [
    K(0.2, -2.4, 0.1, 1.3, 0, 0.9, 0.45, 0.25, 0, LOW),
    K(0.7, -2.4, 0.1, 1.3, 0, 0.8, 0.45, 0.25, 0, LOW),
    K(1, -2.6, 0.5, 1.3, 0, 0.2, 0.1, 0.24, 0, LOW),
  ],
};
// which foot leads, and how far: each swing steps through onto the other leg
const LEAD = { swing1: -1, swing2: 1.7, slam: 1.7, throw: -1.2, night: 0.4 };

// What he wears comes in four pieces, each a sculpture of its own; put on together they are one body, drawn at once.
const SLOTS = ['helm', 'chest', 'gloves', 'boots'],
  LOOKS = [
    { trim: 0x6b635b, vein: 0x000000, cape: null },
    { trim: 0xc09a58, vein: 0x000000, cape: { dark: 0x24221f, light: 0x5f5951, trim: 0x57504a } },
    { trim: 0xe8bb52, vein: 0xffa32e, cape: { dark: 0x120e1a, light: 0x4b3d60, trim: 0xb98a38 } },
  ];
// a look with nothing that glows still needs a mesh to draw: one triangle without size
const NOTHING = new T.BufferGeometry();
for (const [k, w] of Object.entries({ position: 3, normal: 3, color: 3, skinIndex: 4, skinWeight: 4 }))
  NOTHING.setAttribute(k, new T.BufferAttribute(new Float32Array(3 * w), w));
NOTHING.userData.keep = 1;
const dress = (look, key) => {
  const G = SLOTS.map((s) => mesh[s + (look[s] ?? 0)][key]).filter(Boolean),
    U = G.map(unpack),
    n = U.reduce((a, g) => a + g.attributes.position.count, 0),
    out = new T.BufferGeometry();
  if (!n) return NOTHING;
  for (const [k, w, C, norm] of [
    ['position', 3, Float32Array],
    ['normal', 3, Float32Array],
    ['color', 3, Float32Array],
    ['mark', 3, Uint8Array, true],
    ['skinIndex', 4, Uint8Array],
    ['skinWeight', 4, Uint8Array, true],
  ]) {
    const a = new C(n * w);
    let o = 0;
    for (const g of U) {
      if (g.attributes[k]) a.set(g.attributes[k].array, o);
      o += g.attributes.position.count * w;
    }
    out.setAttribute(k, new T.BufferAttribute(a, w, !!norm));
  }
  // everything with an outline first, then what has none
  const I = [];
  let line = 0;
  for (const part of [0, 1]) {
    let o = 0;
    U.forEach((g, i) => {
      const x = g.index.array,
        cut = G[i].line ?? x.length;
      for (let j = part ? cut : 0; j < (part ? x.length : cut); j++) I.push(x[j] + o);
      o += g.attributes.position.count;
    });
    if (!part) line = I.length;
  }
  out.setIndex(I);
  out.userData = { keep: 1, line };
  return out;
};

/* ---------- small maths, all in place ---------- */
const spring = (s, target, k, c, dt) => {
  s.v = (s.v + k * (target - s.x) * dt) / (1 + c * dt + k * dt * dt);
  s.x += s.v * dt;
  return s.x;
};
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const M = new T.Matrix4(),
  X = V(),
  Y = V(),
  Z = V(),
  D = V(),
  E = V(),
  Q = V(),
  Wr = V(),
  S = V(),
  G = V(),
  G2 = V(),
  H = V(),
  U = V(),
  q1 = new T.Quaternion(),
  q2 = new T.Quaternion(),
  POLE_R = V(-0.8, -0.62, -0.35),
  POLE_L = V(0.8, -0.62, -0.35);
// a rotation whose Y is y and whose Z is as near z as it can be
const frame = (q, y, z) => {
  X.crossVectors(y, z).normalize();
  Z.crossVectors(X, y);
  return q.setFromRotationMatrix(M.makeBasis(X, y, Z));
};
// two bones from S towards W: leaves the elbow in E, the bend direction in Q, and W where the limb really ends
function bend(a, b, pole) {
  D.subVectors(Wr, S);
  const L = clamp(D.length(), 0.08, a + b - 0.003);
  D.normalize();
  const x = (a * a - b * b + L * L) / (2 * L),
    h = Math.sqrt(Math.max(0, a * a - x * x));
  Q.copy(pole).addScaledVector(D, -pole.dot(D)).normalize();
  E.copy(S).addScaledVector(D, x).addScaledVector(Q, h);
  Wr.copy(S).addScaledVector(D, L);
}

export class Hero {
  constructor(scene) {
    this.root = new T.Group();
    this.body = new T.Group();
    this.root.add(this.body);
    scene.add(this.root);
    const cut = filigree(),
      mat = (this.mat = charMat(RIM, 0.32, { cut, trim: LOOKS[1].trim, vein: 0 })),
      // the sword has its own material, so nothing switches between skinned and plain shaders; it flashes and glows with the body
      blade = (this.bladeMat = charMat(RIM, 0.32, { cut, trim: LOOKS[1].trim, vein: 0 })),
      silhouette = () => {
        const m = new T.MeshBasicMaterial({ color: 0x7a2a52, depthFunc: T.GreaterDepth, depthWrite: false, side: T.DoubleSide });
        m.onBeforeCompile = (s) => {
          s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', 'if(vFP.y<.55) discard;');
        };
        return m;
      };
    for (const k of ['uFlash', 'uFlashC', 'uRim']) blade.userData.u[k] = mat.userData.u[k];
    this.sil = silhouette();
    this.bladeSil = silhouette();
    this.gems = glowMat(1.5);

    // the skeleton
    const J = (this.j = {}),
      list = FRAMES.map((f, i) => {
        const b = new T.Bone();
        b.name = Object.keys(BONES)[i];
        J[b.name] = b;
        return b;
      }),
      inv = FRAMES.map((f) =>
        new T.Matrix4()
          .makeBasis(V(...f.x), V(...f.y), V(...f.z))
          .setPosition(...f.o)
          .invert(),
      );
    this.hips = J.hips;
    this.torso = J.torso;
    this.head = J.head;
    this.torso.position.y = SIZE.waist;
    this.head.position.y = SIZE.neck;
    this.hips.add(J.torso, J.front, J.back);
    J.front.position.set(0, -0.02, 0.15);
    J.back.position.set(0, -0.02, -0.14);
    this.torso.add(J.head, J.shR, J.uaR, J.laR, J.haR, J.shL, J.uaL, J.laL, J.haL);
    this.body.add(J.hips, J.thR, J.snR, J.ftR, J.thL, J.snL, J.ftL, J.skR, J.skL);
    this.rest = {
      R: frame(new T.Quaternion(), V(...FRAMES[BONES.uaR].y), V(...FRAMES[BONES.uaR].z)),
      L: frame(new T.Quaternion(), V(...FRAMES[BONES.uaL].y), V(...FRAMES[BONES.uaL].z)),
    };

    // drawn after the world, with a flat silhouette wherever something hides it. The plain figure also casts the shadow.
    const sk = new T.Skeleton(list, inv),
      skin = (m, order) => {
        const s = new T.SkinnedMesh(new T.BufferGeometry(), m);
        s.bind(sk, new T.Matrix4());
        s.frustumCulled = false;
        s.renderOrder = order;
        this.body.add(s);
        return s;
      };
    // a pale contour outside the dark one, so the gladiator never sinks into a crowd
    const halo = (this.halo = outlineMat(0xe9dfd2, 0.026, true)),
      far = skin(this.sil, 1);
    far.castShadow = true;
    this.skins = { far, body: skin(mat, 2), line: skin(outlineMat(0x08070a, 0.009), 2), glow: skin(this.gems, 2), halo: skin(halo, 2) };
    far.userData.sil = this.skins.halo.userData.sil = 1;

    this.cape = new Cape(scene, rags(charMat(RIM, 0.2)), { len: 1.46, wide: 0.56, flare: 0.78, torn: 1 });
    this.wear({});
    this.root.scale.setScalar(SCALE);
    this.sword = new T.Group();
    this.torso.add(this.sword);
    this.setSword(0, 0);
    this.pose = { ...REST };
    this.from = { ...REST };
    this.clip = null;
    this.ct = 0;
    this.cd = 1;
    this.ph = 0;
    this.face = 0;
    this.spin = 0;
    this.lift = 0;
    this.tumble = 0;
    this.b = V();
    this.t = V();
    this.wide = 0;
    this.st = 1;
    this.sv = 0;
    this.go = 0;
    this.lastFace = 0;
    this.lastA = REST.a;
    this.px = this.pz = 0;
    const s = (x = 0) => ({ x, v: 0 });
    this.s = {
      yaw: s(),
      lean: s(),
      roll: s(),
      hip: s(SIZE.hip),
      hx: s(),
      hz: s(),
      head: s(),
      nod: s(),
      push: s(),
      side: s(),
      front: s(),
      back: s(),
      paul: s(),
      drag: s(),
    };
  }
  // look: { helm, chest, gloves, boots }, each 0 the pit gladiator, 1 the Duskborn champion or 2 the eclipse sovereign
  wear(look) {
    const key = SLOTS.map((s) => look[s] ?? 0).join('');
    if (key === this.worn) return;
    this.worn = key;
    const S = this.skins,
      body = dress(look, 'main'),
      low = dress(look, 'low'),
      glow = dress(look, 'glow'),
      line = new T.BufferGeometry(),
      L = LOOKS[look.chest ?? 0],
      u = this.mat.userData.u;
    for (const k in body.attributes) line.setAttribute(k, body.attributes[k]);
    line.setIndex(new T.BufferAttribute(body.index.array.subarray(0, body.userData.line), 1));
    line.userData.keep = 1;
    for (const s of Object.values(S)) if (s.geometry !== NOTHING) s.geometry.dispose();
    S.body.geometry = body;
    S.line.geometry = line;
    S.far.geometry = low;
    // the contour leaves the skirts out: between the rags it would only show as white splinters
    const rim = new T.BufferGeometry(),
      B = low.attributes.skinIndex.array,
      loose = [BONES.front, BONES.back, BONES.skR, BONES.skL],
      I = low.index.array,
      keep = [];
    for (let i = 0; i < I.length; i += 3) if (![0, 1, 2].some((k) => loose.includes(B[I[i + k] * 4]))) keep.push(I[i], I[i + 1], I[i + 2]);
    for (const k in low.attributes) rim.setAttribute(k, low.attributes[k]);
    rim.setIndex(keep);
    rim.userData.keep = 1;
    S.halo.geometry = rim;
    S.glow.geometry = glow;
    S.glow.visible = glow !== NOTHING;
    u.uTrim.value.set(LOOKS[Math.max(look.helm ?? 0, look.chest ?? 0, 1)].trim);
    u.uVein.value.set(L.vein).multiplyScalar(1.6);
    this.cape.m.visible = !!L.cape;
    if (L.cape) this.cape.dye(L.cape);
  }
  setSword(base, rarity) {
    const g = swordGeo(base, rarity);
    this.sword.clear();
    const b = new T.Mesh(g.s, this.bladeMat),
      e = new T.Mesh(g.g, (this.edgeMat ??= glowMat())),
      far = new T.Mesh(g.o, this.bladeSil);
    b.castShadow = true;
    b.renderOrder = e.renderOrder = 2;
    far.renderOrder = 1;
    far.userData.sil = 1;
    b.add(far);
    this.sword.add(b, e);
    this.edge = FLAME[rarity];
    this.smoke = rarity > 0;
    this.bladeMat.userData.u.uVein.value.set(EDGE[rarity]).multiplyScalar(1.5);
  }
  play(name, dur) {
    const c = (this.clip = CLIPS[name]),
      F = this.from;
    this.cname = name;
    this.ct = 0;
    this.cd = dur;
    Object.assign(F, this.pose);
    F.t = 0;
    // wind up by the shorter way round
    F.a = c[0].a + angDiff(c[0].a, F.a);
  }
  stop() {
    this.clip = null;
  }
  // A blow lands: rock back along (dirX, dirZ), the world direction the blow travels. power 1 is an ordinary hit, 2 a heavy one.
  // Purely visual, works on top of any action, never changes a clip's timing.
  flinch(dirX = 0, dirZ = 0, power = 1) {
    const l = Math.hypot(dirX, dirZ) || 1,
      f = this.face + this.spin,
      c = Math.cos(f),
      n = Math.sin(f),
      x = (dirX * c - dirZ * n) / l,
      z = (dirX * n + dirZ * c) / l,
      s = this.s,
      k = Math.min(power, 2.5);
    s.push.v += z * 6.5 * k;
    s.side.v -= x * 6.5 * k;
    s.nod.v += (Math.abs(z) > 0.2 ? z : 0.5) * 7 * k;
    s.hx.v += x * 1.1 * k;
    s.hz.v += z * 1.1 * k;
    s.hip.v -= 1.1 * k;
  }
  // the clip at f, for one channel
  key(k, f) {
    let A = this.from,
      B = this.clip[this.clip.length - 1];
    for (const c of this.clip) {
      if (f <= c.t) {
        B = c;
        break;
      }
      A = c;
    }
    const u = B.t > A.t ? clamp((f - A.t) / (B.t - A.t), 0, 1) : 1,
      e = A === this.from ? 1 - (1 - u) ** 2.4 : B === this.clip[1] && this.clip.length > 2 ? u * u * u * 0.6 + u * u * 0.4 : 1 - (1 - u) ** 3;
    return lerp(A[k], B[k], e);
  }
  arm(n, grip, free, on, pole) {
    // reach for the hilt (grip, along Y) with weight `on`, or hang loose at `free`
    const J = this.j,
      side = n === 'R' ? SIZE.shR : SIZE.shL,
      q0 = this.rest[n];
    H.lerpVectors(free, grip, on);
    S.set(...side);
    // the collarbone gives a little towards the reach
    U.subVectors(H, S);
    S.addScaledVector(U, 0.09);
    S.y += 0.05 * smooth(-0.25, 0.45, U.y) + this.breath * 0.6;
    Wr.copy(H);
    bend(SIZE.arm, SIZE.fore + SIZE.palm * 0.6, pole);
    // the fist turns around the hilt until the wrist is straight
    U.subVectors(H, E).normalize();
    G2.copy(U)
      .addScaledVector(Y, -U.dot(Y) * on)
      .normalize();
    Wr.copy(H).addScaledVector(G2, -SIZE.palm);
    bend(SIZE.arm, SIZE.fore, pole);
    U.subVectors(S, E).normalize();
    frame(J['ua' + n].quaternion, U, Q.negate());
    J['ua' + n].position.copy(S);
    J['sh' + n].position.copy(S);
    J['sh' + n].quaternion.copy(q0).slerp(J['ua' + n].quaternion, 0.42);
    U.subVectors(E, Wr).normalize();
    frame(J['la' + n].quaternion, U, Q);
    J['la' + n].position.copy(E);
    // hand: thumb to the blade when it grips, thumb to the elbow's fold when it hangs
    const h = J['ha' + n];
    U.negate(); // along the forearm
    D.copy(Q).addScaledVector(U, -Q.dot(U)).normalize();
    frame(q1, D, U);
    if (on > 0) {
      frame(q2, Y, G2);
      q1.slerp(q2, on);
    }
    h.quaternion.copy(q1);
    h.position.copy(Wr).addScaledVector(U.set(0, 0, 1).applyQuaternion(q1), SIZE.palm);
  }
  leg(n, s, foot, pitch, turn) {
    const J = this.j;
    S.set(s * SIZE.hipX, -0.05, 0)
      .applyQuaternion(this.hips.quaternion)
      .add(this.hips.position);
    Wr.copy(foot);
    G2.set(s * 0.14 + turn, 0, 1);
    bend(SIZE.thigh, SIZE.shin, G2);
    const th = J['th' + n];
    U.subVectors(S, E).normalize();
    th.position.copy(S);
    frame(th.quaternion, U, Q);
    const phi = Math.atan2(E.z - S.z, S.y - E.y);
    J['sk' + n].position.copy(S);
    J['sk' + n].quaternion.copy(this.hips.quaternion).slerp(th.quaternion, 0.72);
    U.subVectors(E, Wr).normalize();
    J['sn' + n].position.copy(E);
    frame(J['sn' + n].quaternion, U, Q);
    J['ft' + n].position.copy(Wr);
    J['ft' + n].rotation.set(pitch, s * 0.16 + turn, 0, 'YXZ');
    return phi;
  }
  update(dt, t, spd, run) {
    // spd 0..1; run = local move direction {x,z}
    const P = this.pose,
      s = this.s,
      f = this.clip ? clamp((this.ct + dt) / Math.min(this.cd, 1), 0, 1) : 0; // the whirl is held for as long as he likes
    let ahead;
    if (this.clip) {
      this.ct += dt;
      for (const k of PK) P[k] = this.key(k, f);
      ahead = this.key('tw', Math.min(1, f + 0.09)); // the hips lead
      if (this.ct > this.cd) this.clip = null;
    } else {
      const want = lerp(REST.a, RUN.a, spd);
      P.a = want + angDiff(want, P.a);
      for (const k of PK) P[k] = damp(P[k], lerp(REST[k], RUN[k], spd), k === 'cr' || k === 'ln' ? 12 : 9, dt);
      // bring the blade home over the top rather than through his own knees
      if (Math.abs(P.a - want) > 0.8) P.p = damp(P.p, 1.25, 9, dt);
      ahead = P.tw;
    }
    const act = this.clip ? 1 : 0,
      idle = (1 - spd) * (1 - this.wide);
    this.wide = damp(this.wide, act, 12, dt);
    this.root.rotation.y = this.face + this.spin;

    // the gait is timed by the ground really covered, so planted feet stay planted
    const X0 = this.root.position.x - this.px,
      Z0 = this.root.position.z - this.pz,
      v = dt > 1e-4 ? Math.min(9, Math.hypot(X0, Z0) / dt / SCALE) : this.go;
    this.px = this.root.position.x;
    this.pz = this.root.position.z;
    this.go = damp(this.go, v, 12, dt);
    const rate = (6 + spd * 6.6 + Math.max(0, this.go - 5.3) * 0.9) * (spd > 0.05 ? 1 : 0);
    this.ph = (this.ph + dt * rate) % TAU;
    const c = this.ph / TAU,
      STANCE = 0.36,
      half = clamp((this.go * STANCE * (TAU / Math.max(rate, 5))) / 2, 0.1, 0.6),
      beat = Math.cos(TAU * (c - 0.18)), // +1 as he stands on the left foot
      two = Math.cos(TAU * 2 * (c - 0.18)),
      swing = Math.cos(TAU * c); // +1 with the left foot forward
    const slow = Math.sin(t * 0.62),
      br = Math.sin(t * 1.9);
    this.breath = br * 0.012 * (1 - spd * 0.6);

    // turning at a run banks him into the corner
    const turn = dt > 1e-4 ? clamp(angDiff(this.lastFace, this.face) / dt, -9, 9) : 0,
      whip = dt > 1e-4 ? clamp((P.a - this.lastA) / dt, -30, 30) : 0;
    this.lastFace = this.face;
    this.lastA = P.a;
    const k = act ? 900 : 190,
      cc = act ? 44 : 15;
    // soft weight, stiffer in a swing; the overshoot when he stops running is the settle
    spring(s.push, 0, 210, 17, dt);
    spring(s.side, 0, 210, 17, dt);
    spring(s.nod, 0, 260, 17, dt);
    spring(s.lean, P.ln, k, cc, dt);
    spring(s.roll, P.sd - clamp(turn * spd * 0.045, -0.24, 0.24), act ? 300 : 110, act ? 24 : 15, dt);
    spring(s.yaw, P.tw, act ? 1500 : 200, act ? 58 : 20, dt);
    spring(s.drag, act ? clamp(whip * 0.012, -0.24, 0.24) : 0, 260, 20, dt); // the sword's weight pulls the shoulders after it
    spring(s.hx, P.hx + slow * 0.03 * idle + beat * 0.03 * spd, 420, 34, dt);
    spring(s.hz, P.hz, 420, 34, dt);
    spring(s.hip, SIZE.hip - P.cr - spd * 0.045 - this.wide * 0.05 + br * 0.006 * idle, act ? 700 : 240, act ? 46 : 19, dt);
    const hy = clamp(s.hip.x, 0.3, 1.06) - two * 0.04 * spd,
      hipYaw = ahead * 0.42 - swing * 0.24 * spd + slow * 0.05 * idle;
    this.hips.position.set(s.hx.x, hy, s.hz.x);
    this.hips.rotation.set(s.lean.x * 0.22 + s.push.x * 0.3, hipYaw, beat * 0.075 * spd - slow * 0.035 * idle + s.side.x * 0.3, 'YXZ');
    this.body.position.set(0, this.lift + 0.62 - 0.62 * Math.cos(this.tumble), -0.62 * Math.sin(this.tumble));
    this.body.rotation.x = this.tumble;
    const chest = s.yaw.x + s.drag.x + swing * 0.2 * spd;
    this.torso.rotation.set(
      s.lean.x * 0.82 + s.push.x + br * 0.014 * idle + two * 0.03 * spd,
      chest - hipYaw,
      s.roll.x + s.side.x + slow * 0.05 * idle - beat * 0.05 * spd,
      'YXZ',
    );
    // the head keeps looking where he is going, a moment late
    const look = idle * (0.3 * smooth(0.35, 0.9, Math.sin(t * 0.41)) - 0.24 * smooth(0.45, 0.95, Math.sin(t * 0.29 + 2)));
    spring(s.head, -chest * 0.8 + look, 150, 21, dt);
    this.head.rotation.set(
      -s.lean.x * 0.72 + s.nod.x - s.push.x * 0.4 - two * 0.02 * spd - br * 0.01 * idle,
      s.head.x,
      -(s.roll.x + s.side.x) * 0.6,
      'YXZ',
    );

    // blade frame
    const ya = P.a,
      pp = P.p + (act ? 0 : two * 0.05 * spd + br * 0.012 * idle - s.push.x * 0.4),
      ca = Math.cos(ya),
      sa = Math.sin(ya),
      cp = Math.cos(pp),
      sp = Math.sin(pp),
      cr = Math.cos(P.r),
      sr = Math.sin(P.r);
    Y.set(sa * cp, sp, ca * cp);
    X.set(ca * cr - sa * sp * sr, cp * sr, -sa * cr - ca * sp * sr).normalize();
    Z.crossVectors(X, Y);
    this.sword.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z));
    this.sword.position.set(
      lerp(sa * P.rc * cp, P.px, P.rs),
      lerp(0.36 + sp * P.rc * 0.8, P.py + this.breath, P.rs),
      lerp(ca * P.rc * cp + 0.1, P.pz - swing * 0.07 * spd, P.rs),
    );
    this.arm('R', G.copy(this.sword.position).addScaledVector(Y, -0.12), G, 1, POLE_R);
    // the free hand pumps against the leading leg
    const pump = -swing * spd;
    H.set(0.4 - Math.max(0, pump) * 0.16, -0.03 + spd * 0.15 + pump * 0.13 + this.breath, 0.1 + pump * 0.33 - this.wide * 0.1);
    this.arm('L', G.copy(this.sword.position).addScaledVector(Y, -0.5), G2.copy(H), P.lh, POLE_L);

    // feet
    const lead = !this.clip ? 1 : (LEAD[this.cname] ?? 1),
      was = this.st,
      rx = run?.x || 0,
      rz = run?.z ?? 1,
      air = clamp(this.lift, 0, 1);
    this.st = damp(this.st, lead, 15, dt);
    this.sv = damp(this.sv, dt > 1e-4 ? Math.min(1, Math.abs(this.st - was) / dt / 12) : 0, 25, dt);
    const step = act && this.cname === 'spin' ? 0.13 * (1 - spd) : 0; // he walks the whirl around
    let fore = 0,
      aft = 0;
    for (let i = 0; i < 2; i++) {
      const sd = i ? -1 : 1,
        u = (c + i * 0.5) % 1,
        front = sd * this.st > 0;
      let z,
        y = 0,
        pitch;
      if (u < STANCE) {
        const q = u / STANCE;
        z = half * (1 - 2 * q);
        pitch = q < 0.25 ? -0.3 * (1 - q * 4) : 0.75 * smooth(0.55, 1, q);
        y = 0.13 * Math.max(0, Math.sin(pitch));
      } else {
        const q = (u - STANCE) / (1 - STANCE),
          e = q * q * (3 - 2 * q);
        z = -half + 2 * half * e + 0.1 * Math.sin(Math.PI * q) * q;
        y = 0.36 * Math.sin(Math.PI * q ** 0.75) * (1 - q * 0.25) + 0.088 * (1 - q) ** 3;
        pitch = lerp(0.75 + 0.55 * Math.sin(Math.PI * Math.min(1, q * 1.6)), -0.3, smooth(0.25, 0.95, q));
      }
      // how he stands: lead foot forward, rear heel lifting as his weight goes through
      const w = 0.125 + this.wide * 0.1 * (1 - spd * 0.5),
        sz = sd * (0.085 + this.wide * 0.2) * this.st,
        heel = front ? 0 : clamp(s.hz.x * 3.2, 0, 0.55) * this.wide,
        gait = spd;
      H.set(
        lerp(sd * w, sd * 0.075, gait) + rx * z * gait,
        SIZE.ankle +
          y * gait +
          (sd * lead > 0 ? this.sv * 0.2 : 0) +
          step * Math.max(0, sd * Math.sin(this.spin)) +
          Math.sin(heel) * 0.13 +
          air * 0.26 * (i ? 0.4 : 1.6),
        lerp(sz, rz * z, gait),
      );
      const phi = this.leg(i ? 'R' : 'L', sd, H, pitch * gait * rz + heel + air * 0.7, 0);
      fore = Math.max(fore, phi);
      aft = Math.max(aft, -phi);
    }
    // the hanging cloth rides ahead of the thighs
    const fl = Math.sin(t * 9) * 0.06 * spd;
    this.j.front.rotation.x = -Math.max(fore * 0.72, spring(s.front, fore * 0.9 - spd * 0.05, 230, 15, dt)) + fl;
    this.j.back.rotation.x = Math.max(aft * 0.6, spring(s.back, aft * 0.7 + spd * 0.22, 200, 14, dt)) + fl;

    this.root.updateMatrixWorld(true);
    if (this.cape.m.visible) this.cape.update(dt, this.torso, this.root, spd * 5);
    this.b.set(0, 0.45, 0).applyMatrix4(this.sword.matrixWorld);
    this.t.set(0, 2.2, 0).applyMatrix4(this.sword.matrixWorld);
  }
}

/* ---------- a cape that is actually cloth ---------- */
// Old wool: the hem is torn into tongues, the sides are frayed, and here and there the light comes through.
function rags(m) {
  const was = m.onBeforeCompile;
  m.onBeforeCompile = (s) => {
    was(s);
    s.vertexShader = 'attribute vec2 weave; varying vec2 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=weave;');
    s.fragmentShader =
      `varying vec2 vW;
      float hs(float n){ return fract(sin(n*91.7)*4375.5); }
      float tear(float u){ float i=floor(u), f=fract(u), h=hs(i); return abs(f-(.25+.5*h))*(1.+h); }\n` +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `{ float u=vW.x, v=vW.y, w=u+.012*sin(v*31.)+.006*sin(v*83.);
          float hem=.965-.17*hs(floor(w*7.))*step(.25,hs(floor(w*7.)+3.))-.2*tear(w*7.)-.07*tear(w*23.+4.);
          if(v>hem) discard;
          if(min(u,1.-u)<.02*v*(tear(v*17.+u*2.)*1.4+.1)) discard;
          vec2 g=vec2(u*9.,v*10.), c=floor(g), p=fract(g)-.5; float h=hs(c.x*7.+c.y*13.);
          if(c.y>5.&&h>.8&&length(p*vec2(1.9,1.)+.12*sin(p.yx*9.))<.2+.16*(h-.8)*5.) discard; }
        #include <color_fragment>
        { float t=sin(vW.x*420.)*sin(vW.y*520.); diffuseColor.rgb*=.94+.1*t*smoothstep(1.2,.3,fwidth(vW.x)*420.);
          diffuseColor.rgb*=.86+.2*sin(vW.x*9.+vW.y*5.)*sin(vW.y*13.+2.); }`,
      );
  };
  m.customProgramCacheKey = () => 'rags';
  return m;
}
export class Cape {
  constructor(scene, mat, { len = 1.36, wide = 0.52, flare = 0.52, torn = 0 } = {}) {
    // columns and rows crowd towards the border, so the gold trim stays narrow
    const U = (this.U = [0, 0.055, 0.2, 0.35, 0.5, 0.65, 0.8, 0.945, 1]),
      R = (this.R = [0, 0.11, 0.22, 0.33, 0.44, 0.55, 0.66, 0.77, 0.87, 0.965, 1]),
      W = (this.W = U.length),
      H = (this.H = R.length),
      n = W * H;
    this.p = new Float32Array(n * 3);
    this.v = new Float32Array(n * 3);
    this.o = new Float32Array(n * 3);
    this.acc = 0;
    this.t = 0;
    const g = (this.g = new T.BufferGeometry()),
      col = [],
      ix = [],
      weave = [];
    this.wide = wide;
    this.flare = flare;
    this.back = torn ? -0.18 : -0.2; // the hero's hangs from under a mantle
    g.setAttribute('position', new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage));
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        col.push(0, 0, 0);
        weave.push(U[i], R[j]);
        if (i < W - 1 && j < H - 1) {
          const k = j * W + i;
          ix.push(k, k + W, k + 1, k + 1, k + W, k + W + 1);
        }
      }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    if (torn) g.setAttribute('weave', new T.Float32BufferAttribute(weave, 2));
    g.setIndex(ix);
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3));
    this.m = new T.Mesh(g, mat);
    this.m.castShadow = true;
    this.m.frustumCulled = false;
    this.m.renderOrder = 2;
    scene.add(this.m);
    this.a = V();
    this.len = len;
    this.pin = new Float32Array(W * 3);
    this.dye({ dark: 0x2c1470, light: 0x7b3fe0, trim: 0xffd98a });
  }
  dye({ dark, light, trim }) {
    const { U, R, W, H } = this,
      C = this.g.attributes.color,
      c = new T.Color(),
      a = new T.Color(dark),
      b = new T.Color(light),
      au = new T.Color(trim);
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        c.copy(a).lerp(b, R[j] ** 1.4 * (1 - 0.25 * Math.abs(Math.sin(U[i] * 12.6))));
        if (i === 0 || i === W - 1 || j === H - 1) c.copy(au);
        C.setXYZ(j * W + i, c.r, c.g, c.b);
      }
    C.needsUpdate = true;
  }
  update(dt, torso, root, wind) {
    const { W, H, U, R, p, v, o, a, pin } = this,
      s = root.scale.x,
      full = this.len * s;
    for (let i = 0; i < W; i++) {
      const u = U[i] - 0.5;
      // gathered in soft pleats across the shoulders
      a.set(0.03 + u * this.wide, 0.575 - u * u * 0.2, this.back + u * u * 0.22 - 0.012 * Math.cos(U[i] * 25)).applyMatrix4(torso.matrixWorld);
      pin[i * 3] = a.x;
      pin[i * 3 + 1] = a.y;
      pin[i * 3 + 2] = a.z;
    }
    if (!this.on || Math.hypot(pin[0] - p[0], pin[2] - p[2]) > 1.6) {
      this.on = true;
      for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++) {
          const k = (j * W + i) * 3;
          p[k] = pin[i * 3];
          p[k + 1] = pin[i * 3 + 1] - R[j] * full;
          p[k + 2] = pin[i * 3 + 2];
          v[k] = v[k + 1] = v[k + 2] = 0;
        }
    }
    this.acc = Math.min(0.05, this.acc + dt);
    const h = 1 / 100,
      f = root.rotation.y,
      bx = -Math.sin(f),
      bz = -Math.cos(f),
      X = root.position.x,
      Z = root.position.z,
      y0 = root.position.y;
    while (this.acc >= h) {
      this.acc -= h;
      this.t += h;
      o.set(p);
      const t = this.t;
      for (let k = W * 3, i = W; k < p.length; k += 3, i++) {
        const j = (i / W) | 0,
          w = Math.sin(t * 3.1 + i * 0.7) * 0.5 + Math.sin(t * 7.3 + j) * 0.5;
        v[k] += (bx * (1.6 + wind * 0.8) + w * 2.2 + 1.2) * h;
        v[k + 1] += (wind - 18 + w) * h;
        v[k + 2] += (bz * (1.6 + wind * 0.8) + w * 1.4) * h;
        const d = 0.976;
        v[k] *= d;
        v[k + 1] *= d;
        v[k + 2] *= d;
        p[k] += v[k] * h;
        p[k + 1] += v[k + 1] * h;
        p[k + 2] += v[k + 2] * h;
      }
      for (let q = 0; q < 5; q++) {
        p.set(pin);
        const tie = (A, B, L, sA) => {
          const dx = p[B] - p[A],
            dy = p[B + 1] - p[A + 1],
            dz = p[B + 2] - p[A + 2],
            d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-4,
            e = (d - L) / d;
          const wa = sA ? 0 : 0.5,
            wb = sA ? 1 : 0.5;
          p[A] += dx * e * wa;
          p[A + 1] += dy * e * wa;
          p[A + 2] += dz * e * wa;
          p[B] -= dx * e * wb;
          p[B + 1] -= dy * e * wb;
          p[B + 2] -= dz * e * wb;
        };
        for (let j = 0; j < H; j++) {
          const wd = (this.wide + R[j] * this.flare) * s,
            len = j ? (R[j] - R[j - 1]) * full : 0;
          for (let i = 0; i < W; i++) {
            const k = (j * W + i) * 3;
            if (j) tie(k - W * 3, k, len, j === 1);
            if (j && i) tie(k - 3, k, wd * (U[i] - U[i - 1]));
          }
        }
        for (let k = W * 3; k < p.length; k += 3) {
          const dx = p[k] - X,
            dz = p[k + 2] - Z,
            d = Math.hypot(dx, dz),
            y = p[k + 1] - y0,
            r = (y > 1.62 * s ? 0.12 : y > 1.1 * s ? 0.2 : y > 0.62 * s ? 0.27 : 0.19) * s;
          if (d < r && y < 1.75 * s) {
            const l = d || 1;
            p[k] = X + (dx / l) * r;
            p[k + 2] = Z + (dz / l) * r;
          }
          if (p[k + 1] < 0.05) p[k + 1] = 0.05;
          // it may billow, but never folds up over his head
          const roof = pin[1] + 0.3 * s * R[(k / 3 / W) | 0];
          if (p[k + 1] > roof) p[k + 1] = roof;
          const fw = -(dx * bx + dz * bz) + (y > 1.1 * s ? 0.17 : 0.14) * s;
          if (fw > 0) {
            p[k] += bx * fw * 0.6;
            p[k + 2] += bz * fw * 0.6;
          }
        }
      }
      for (let k = 0; k < p.length; k++) {
        v[k] = (p[k] - o[k]) / h;
        if (v[k] > 26) v[k] = 26;
        else if (v[k] < -26) v[k] = -26;
      }
    }
    p.set(pin);
    this.g.attributes.position.needsUpdate = true;
    this.normals();
  }
  // what computeVertexNormals does, without the hundreds of small objects a frame it leaves behind
  normals() {
    const p = this.p,
      I = this.g.index.array,
      A = this.g.attributes.normal,
      n = A.array;
    n.fill(0);
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i] * 3,
        b = I[i + 1] * 3,
        c = I[i + 2] * 3,
        ux = p[c] - p[b],
        uy = p[c + 1] - p[b + 1],
        uz = p[c + 2] - p[b + 2],
        vx = p[a] - p[b],
        vy = p[a + 1] - p[b + 1],
        vz = p[a + 2] - p[b + 2],
        x = uy * vz - uz * vy,
        y = uz * vx - ux * vz,
        z = ux * vy - uy * vx;
      n[a] += x;
      n[a + 1] += y;
      n[a + 2] += z;
      n[b] += x;
      n[b + 1] += y;
      n[b + 2] += z;
      n[c] += x;
      n[c + 1] += y;
      n[c + 2] += z;
    }
    for (let i = 0; i < n.length; i += 3) {
      const l = Math.sqrt(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2]) || 1;
      n[i] /= l;
      n[i + 1] /= l;
      n[i + 2] /= l;
    }
    A.needsUpdate = true;
  }
}
