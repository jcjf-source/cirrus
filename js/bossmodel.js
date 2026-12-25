// Aurelienne, the Kindly Light. One skinned porcelain body (tools/boss.mjs) that is posed rather than animated:
// the fight names a pose, the arms find their own elbows, and everything eases there.
import { T, Geo, TAU, clamp, lerp, damp, sph, cone, box } from './gfx.js';
import { unpack } from './mesh.js';
import boss from './mesh/boss.js';

// name, parent, where it sits in the sculpture (her left; the right is mirrored)
const BONES = [
  ['root', -1, 0, 0, 0],
  ['hem', 0, 0, 2.1, 0],
  ['chest', 0, 0, 2.75, 0],
  ['head', 2, 0, 4.12, -0.02],
  ['hair', 3, 0, 4.1, -0.35],
];
const pairs = (n, p, x, y, z) => {
  BONES.push([n + 'L', p, x, y, z], [n + 'R', p < 5 ? p : p + 1, -x, y, z]);
};
pairs('mask', 3, 0, 4.64, 0.1); // 5
pairs('upper', 2, 0.44, 3.62, 0); // 7
pairs('fore', 7, 1.3, 3.62, 0); // 9
pairs('hand', 9, 2.12, 3.62, 0); // 11
pairs('finger', 11, 2.42, 3.62, 0); // 13
pairs('robe', 0, 0.62, 1.4, 0.72); // 15
const WING = [
  [0.2, 2.75, -0.42, 0.92],
  [0.22, 3.4, -0.46, 1.22],
  [0.18, 3.8, -0.4, 0.88],
];
WING.forEach(([x, y, z], i) => pairs('wing' + i, 2, x, y, z)); // 17
WING.forEach(([x, y, z, s], i) => pairs('tip' + i, 17 + i * 2, x + 1.1 * s, y + 0.4 * s, z)); // 23

/* ---------- poses ----------
   For each hand: where it goes (out, up, forward), where the fingers point, where the palm faces, how far the fingers curl.
   For each wing, lowest first: lift, reach forward, bend. Then the body. */
const REST = {
  h: [1.45, 2.75, 0.85],
  f: [0.45, -0.35, 0.8],
  p: [-0.1, 0.75, 0.55],
  c: 0.25,
  w: [
    [-0.62, 0.1, 0.15],
    [-0.02, 0.16, 0.2],
    [0.62, 0.05, 0.1],
  ],
  side: 0, // one flank of wings up and back, the other low
  lean: 0,
  twist: 0,
  y: 0,
  nod: 0.12,
  tilt: 0,
  robe: 0,
  halo: 1,
  open: 0, // halos drift apart
  shiver: 0,
  k: 5, // how fast she gets there
};
const POSES = {
  rest: {},
  // wings shut around her like a bud
  cocoon: {
    h: [0.2, 3.0, 0.6],
    f: [-0.5, 0.75, 0.2],
    p: [0, 0, -1],
    w: [
      [-0.15, 1.2, 1.05],
      [0.16, 1.22, 1.15],
      [0.5, 1.12, 1.05],
    ],
    lean: 0.1,
    nod: 0.5,
    y: 0.25,
    halo: 0.7,
    k: 6,
  },
  burst: {
    h: [2.3, 3.5, 0.3],
    f: [0.9, 0.35, 0.2],
    p: [0, 0, 1],
    c: -0.1,
    w: [
      [-0.35, -0.35, -0.2],
      [0.2, -0.4, -0.2],
      [0.8, -0.35, -0.15],
    ],
    lean: -0.16,
    nod: -0.25,
    y: 0.5,
    halo: 1.35,
    k: 16,
  },
  // a hand up to call them down
  bless: {
    h: [0.85, 4.7, 0.7],
    f: [0.05, 1, 0.1],
    p: [0, 0, 1],
    c: 0.1,
    r: { h: [1.2, 2.6, 1.1], f: [0.3, -0.1, 0.95], p: [0, 1, 0.1], c: 0.3 },
    w: [
      [-0.5, 0.2, 0.2],
      [0.3, 0.1, 0.1],
      [1.0, 0.1, 0.0],
    ],
    nod: -0.2,
    k: 7,
  },
  spread: {
    h: [2.45, 3.5, 0.15],
    f: [0.75, 0.35, 0.5],
    p: [-0.6, 0, 0.8],
    c: -0.05,
    w: [
      [-0.55, -0.5, -0.1],
      [0.12, -0.6, -0.15],
      [0.85, -0.5, -0.1],
    ],
    lean: -0.2,
    nod: -0.1,
    y: 0.35,
    halo: 1.2,
    k: 6,
  },
  clap: {
    h: [0.1, 2.95, 1.75],
    f: [0, 0.35, 0.93],
    p: [-1, 0, 0],
    c: 0,
    w: [
      [-0.4, 0.95, 0.35],
      [0.05, 1.0, 0.4],
      [0.5, 0.9, 0.35],
    ],
    lean: 0.22,
    nod: 0.2,
    k: 22,
  },
  // left or right wings cocked; the blow goes across to the other side
  cock: {
    h: [1.7, 3.3, -0.3],
    f: [0.8, 0.4, 0],
    p: [0, 0, 1],
    r: { h: [0.6, 2.7, 1.2], f: [-0.4, 0, 0.9], p: [0, -1, 0], c: 0.2 },
    side: 1,
    twist: 0.65,
    lean: -0.05,
    k: 7,
  },
  strike: {
    h: [0.2, 2.7, 1.7],
    f: [-0.6, -0.2, 0.8],
    p: [-0.8, 0, -0.5],
    r: { h: [1.8, 3.2, -0.2], f: [0.9, 0.2, 0], p: [0, -1, 0], c: 0.2 },
    side: -1,
    twist: -0.75,
    lean: 0.18,
    k: 18,
  },
  // hands to her lips, then away
  sing: {
    h: [0.75, 3.55, 1.05],
    f: [0.3, 0.8, 0.5],
    p: [-0.4, 0.4, 0.8],
    c: 0.35,
    w: [
      [-0.45, 0.35, 0.3],
      [0.25, 0.3, 0.25],
      [0.95, 0.2, 0.2],
    ],
    nod: -0.25,
    halo: 1.2,
    k: 5,
  },
  stoop: {
    h: [0.95, 2.6, -0.7],
    f: [0.3, -0.5, -0.8],
    p: [0, 0, -1],
    c: 0.5,
    w: [
      [-0.15, -0.75, -0.55],
      [0.45, -0.85, -0.6],
      [0.95, -0.75, -0.5],
    ],
    lean: -0.28,
    nod: 0.35,
    y: 0.7,
    k: 6,
  },
  dive: {
    h: [0.5, 4.5, 1.25],
    f: [0, 0.75, 0.65],
    p: [0, -1, 0],
    c: 0.4,
    w: [
      [-0.6, -1.05, -0.35],
      [-0.1, -1.15, -0.4],
      [0.3, -1.05, -0.35],
    ],
    lean: 0.62,
    nod: -0.45,
    y: 0.1,
    k: 16,
  },
  pray: {
    h: [0.06, 3.35, 0.85],
    f: [0, 0.98, 0.2],
    p: [-1, 0, 0],
    c: 0,
    w: [
      [-0.55, 0.75, 0.6],
      [0.35, 0.7, 0.55],
      [1.15, 0.45, 0.4],
    ],
    lean: 0.1,
    nod: 0.5,
    y: 0.85,
    halo: 0.85,
    k: 5,
  },
  // robes drawn wide, for what is inside to look out
  reveal: {
    h: [1.5, 2.3, 0.75],
    f: [0.5, -0.5, 0.6],
    p: [0.3, 0.3, 0.9],
    c: 0.45,
    w: [
      [-0.25, -0.25, 0.15],
      [0.45, -0.2, 0.3],
      [1.1, -0.1, 0.3],
    ],
    lean: -0.24,
    nod: 0.2,
    y: 0.3,
    robe: 1.5,
    halo: 1.15,
    k: 7,
  },
  judge: {
    h: [1.45, 4.95, 0.35],
    f: [0.25, 0.95, 0.1],
    p: [-0.5, 0, 0.85],
    c: 0,
    w: [
      [0.1, 0, -0.1],
      [0.65, 0, -0.1],
      [1.25, 0, 0],
    ],
    lean: -0.12,
    nod: -0.4,
    y: 0.9,
    halo: 1.6,
    k: 3.5,
  },
  // spent: this is when to hit her
  spent: {
    h: [0.85, 2.15, 0.85],
    f: [0.1, -0.95, 0.2],
    p: [-0.2, 0, -1],
    c: 0.5,
    w: [
      [-1.05, 0.25, 0.35],
      [-0.75, 0.3, 0.45],
      [-0.35, 0.3, 0.4],
    ],
    lean: 0.3,
    nod: 0.55,
    y: -0.3,
    halo: 0.85,
    k: 5,
  },
  // hands to the breaking mask
  clutch: {
    h: [0.36, 4.35, 0.62],
    f: [-0.25, 0.95, -0.05],
    p: [-0.3, 0, -1],
    c: 0.35,
    w: [
      [-0.8, 0.5, 0.5],
      [-0.3, 0.6, 0.6],
      [0.3, 0.5, 0.5],
    ],
    lean: 0.24,
    nod: 0.42,
    shiver: 1,
    halo: 0.8,
    k: 7,
  },
  reach: {
    h: [0.75, 2.9, 1.95],
    f: [0, 0.05, 1],
    p: [-0.2, 0.9, 0.1],
    c: 0.25,
    r: { h: [0.3, 3.9, 0.62], f: [-0.3, 0.9, 0.1], p: [-0.2, 0, -1], c: 0.4 },
    w: [
      [-1.1, 0.3, 0.3],
      [-0.8, 0.35, 0.4],
      [-0.45, 0.3, 0.35],
    ],
    lean: 0.34,
    nod: 0.05,
    tilt: 0.2,
    y: -0.45,
    robe: 1.1,
    shiver: 0.35,
    halo: 0.5,
    k: 2.6,
  },
};
// flatten to numbers so blending is one loop
const TAIL = ['side', 'lean', 'twist', 'y', 'nod', 'tilt', 'robe', 'halo', 'open', 'shiver'],
  AT = Object.fromEntries(TAIL.map((k, i) => [k, 29 + i]));
const flat = (o, flip) => {
  const q = { ...REST, ...o },
    a = [q.h, q.f, q.p, q.c],
    b = q.r ? [q.r.h, q.r.f, q.r.p, q.r.c ?? 0.2] : a,
    v = [...(flip ? b : a), ...(flip ? a : b), ...q.w, ...TAIL.map((k) => q[k] * (flip && /side|twist|tilt/.test(k) ? -1 : 1))].flat();
  return { v: Float32Array.from(v), k: q.k };
};
const POSE = Object.fromEntries(Object.entries(POSES).map(([k, o]) => [k, [flat(o), flat(o, 1)]]));

// carries the cracks and the embers into the shared toon material
function crackle(mat) {
  const u = mat.userData.u;
  u.uCrack = { value: 0 };
  u.uEmber = { value: 0 };
  const base = mat.onBeforeCompile;
  mat.onBeforeCompile = (s) => {
    base(s);
    s.vertexShader = 'varying vec3 vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vB=position;');
    s.fragmentShader =
      `varying vec3 vB; uniform float uCrack,uEmber; float tw(float x){return abs(fract(x)-.5);}\n` +
      s.fragmentShader.replace(
        'outgoingLight=mix(outgoingLight,uFlashC,uFlash);',
        `if(uEmber>0.) outgoingLight*=mix(vec3(1.),vec3(1.2,.58,.42),uEmber*smoothstep(1.3,3.3,abs(vB.x)));
         if(uCrack>0.){ vec3 q=vB*vec3(.85,.62,.85);
           float a=tw(q.x+.95*tw(q.y*1.3+q.z*.7)+.3*tw(q.y*4.3+q.x*2.3)), b=tw(q.y*.8+1.1*tw(q.x*1.5-q.z*.9)+.28*tw(q.x*4.7+q.y*2.1));
           float n=min(a,b), rv=smoothstep(0.,.5,uCrack*4.6-length((vB-vec3(0.,4.3,.2))*vec3(1.,.95,1.)))*(1.-.92*smoothstep(1.1,1.9,abs(vB.x))*step(vB.z,-.3)), w=.01+.032*rv;
           outgoingLight+=vec3(.3,.05,.0)*(1.-smoothstep(w,w*4.,n))*rv;
           outgoingLight=mix(outgoingLight,vec3(2.1,.62,.1),(1.-smoothstep(w*.45,w,n))*rv); }
         outgoingLight=mix(outgoingLight,uFlashC,uFlash);`,
      );
  };
  mat.customProgramCacheKey = () => 'boss';
  return u;
}

function lamps() {
  // everything that burns: the eye, what the robes hide, the heart and the halos
  const eye = new Geo(),
    pupil = new Geo(),
    inner = new Geo(),
    sun = new Geo(),
    ring = new Geo(),
    beads = new Geo();
  eye.add(sph(0.27, 14), [0x8a1204, 0xe8741c], { s: [1.12, 1, 0.62] });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    eye.add(cone(0.05, i % 2 ? 0.2 : 0.34, 3), 0xe06a14, { p: [Math.sin(a) * 0.36, Math.cos(a) * 0.34, -0.03], r: [0, 0, -a] });
  }
  pupil
    .add(sph(0.15, 12), 0xffc23a, { s: [1, 1, 0.4] })
    .add(sph(0.12, 10), 0x1c0208, { p: [0, 0, 0.03], s: [0.4, 1.2, 0.5] })
    .add(sph(0.025, 5), 0xffffff, { p: [0.05, 0.07, 0.085] });
  // inside the robes: a column of eyes
  for (const [x, y, z, s] of [
    [0, 1.72, 0.44, 0.8],
    [-0.13, 1.32, 0.52, 0.62],
    [0.17, 1.1, 0.56, 0.9],
    [-0.16, 0.72, 0.62, 1.05],
    [0.22, 0.45, 0.7, 0.7],
  ])
    inner
      .add(sph(0.17, 8), [0x8a1204, 0xe8741c], { p: [x, y, z], s: [s * 1.3, s * 0.75, s * 0.5] })
      .add(sph(0.09, 6), 0xffc23a, { p: [x, y, z + 0.045 * s], s: [s, s, s * 0.5] })
      .add(sph(0.07, 5), 0x1c0208, { p: [x, y, z + 0.07 * s], s: [s * 0.4, s * 1.2, s * 0.5] });
  const rim = (r, w, n) => new T.TorusGeometry(r, w, 3, n);
  sun.add(rim(1.03, 0.016, 40), 0xffb030).add(rim(0.55, 0.012, 28), 0xffb030);
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU;
    sun.add(cone(0.028, 0.34, 3), [0xe08a1c, 0xffe3a0], { p: [Math.sin(a) * 1.33, Math.cos(a) * 1.33, 0], r: [0, 0, -a], s: [1, 1, 0.5] });
  }
  // the wheel itself: beaten gold, spoked, with two more hoops standing through it like an astrolabe
  const G = [0x8a5c1c, 0xf2c468],
    wheel = new Geo().add(rim(1.1, 0.045, 40), G).add(rim(0.95, 0.028, 36), G).add(rim(0.62, 0.036, 30), G).add(rim(0.3, 0.024, 18), G);
  wheel.add(new T.TorusGeometry(0.98, 0.026, 3, 36), G, { r: [0.46, 0.1, 0] }).add(new T.TorusGeometry(0.86, 0.024, 3, 34), G, { r: [-0.08, 0.5, 0] });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU,
      at = (r, z = 0) => [Math.sin(a) * r, Math.cos(a) * r, z];
    if (i % 2 === 0) wheel.add(box(0.026, 0.8, 0.026), G, { p: at(0.7), r: [0, 0, -a] });
    else wheel.add(sph(0.034, 5), G, { p: at(1.025) });
    if (i % 6 === 0) wheel.add(cone(0.075, i ? 0.55 : 0.95, 4), G, { p: at(i ? 1.4 : 1.6), r: [0, 0, -a], s: [1, 1, 0.5] });
    else if (i % 3 === 0)
      wheel
        .add(sph(0.095, 8), G, { p: at(1.2) })
        .add(new T.TorusGeometry(0.15, 0.022, 3, 14), G, { p: at(1.2) })
        .add(cone(0.05, 0.4, 4), G, { p: at(1.52), r: [0, 0, -a], s: [1, 1, 0.5] });
    else if (i % 2 === 0) wheel.add(cone(0.05, 0.24, 4), G, { p: at(1.24), r: [0, 0, -a], s: [1, 1, 0.5] });
  }
  ring.add(rim(0.7, 0.02, 28), 0xd99a44);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ring.add(sph(i % 3 ? 0.03 : 0.06, 5), 0xffe9c0, { p: [Math.sin(a) * 0.7, Math.cos(a) * 0.7, 0] });
    ring.add(box(0.014, 0.16, 0.014), 0xc06a12, { p: [Math.sin(a) * 0.6, Math.cos(a) * 0.6, 0], r: [0, 0, -a] });
  }
  beads.add(rim(1.5, 0.018, 40), 0xc06a12);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    beads.add(cone(0.07, 0.26, 3), 0xe8a03a, { p: [Math.sin(a) * 1.5, Math.cos(a) * 1.5, 0], r: [0, 0, -a], s: [1, 1, 0.4] });
    beads.add(cone(0.07, 0.2, 3), 0xe8a03a, { p: [Math.sin(a) * 1.36, Math.cos(a) * 1.36, 0], r: [0, 0, Math.PI - a], s: [1, 1, 0.4] });
  }
  return { eye, pupil, inner, sun, ring, beads, wheel };
}

const X = new T.Vector3(),
  Y = new T.Vector3(),
  Z = new T.Vector3(),
  A = new T.Vector3(),
  E = new T.Vector3(),
  H = new T.Vector3(),
  m4 = new T.Matrix4(),
  q0 = new T.Quaternion(),
  UPPER = 0.86,
  FORE = 0.82;

export function bossModel({ M, body, add, lit }) {
  const geo = unpack(boss.body),
    probe = add(geo),
    ink = probe.children[0].material,
    u = crackle(M.mat);
  body.remove(probe);
  const bones = BONES.map(([, up, x, y, z]) => {
    const b = new T.Bone(),
      p = up < 0 ? [0, 0, 0] : BONES[up].slice(2);
    b.position.set(x - p[0], y - p[1], z - p[2]);
    b.userData.p = b.position.clone();
    return b;
  });
  BONES.forEach(([, up], i) => (up < 0 ? body : bones[up]).add(bones[i]));
  body.updateMatrixWorld(true);
  const skel = new T.Skeleton(bones),
    skin = new T.SkinnedMesh(geo, M.mat),
    line = new T.SkinnedMesh(geo, ink),
    trim = new T.SkinnedMesh(unpack(boss.trim), M.mat);
  for (const m of [skin, line, trim]) {
    m.frustumCulled = false;
    body.add(m);
    m.bind(skel, skin.matrixWorld);
  }
  skin.castShadow = true;
  const [root, hem, chest, head, hair, mL, mR] = bones,
    L = lamps(),
    lamp = (k, on, x, y, z) => {
      const m = lit(L[k].build(), on);
      m.position.set(x, y, z);
      return m;
    },
    eye = lamp('eye', head, 0, 0.52, 0.2),
    pupil = lamp('pupil', eye, 0, 0, 0.14),
    inner = lamp('inner', root, 0, 0, 0),
    halos = new T.Group();
  head.add(halos);
  halos.position.set(0, 0.62, -0.5);
  const sun = lamp('sun', halos, 0, 0, 0),
    ring = lamp('ring', halos, 0, 0, 0.06),
    beads = lamp('beads', halos, 0, 0, -0.08),
    wheel = add(L.wheel.build(), halos);
  eye.visible = inner.visible = false;

  const cur = POSE.rest[0].v.slice();
  let want = POSE.rest[0],
    crack = 0,
    ember = 0,
    lid = 0,
    sway = 0;
  M.h = 6;
  M.eye = eye;
  M.broken = 0; // raised above 0 when the mask gives way
  M.crack = 0; // how far the cracks have run, 0 to 1
  M.fall = 0; // 0 to 1: the halos come down
  M.look = 0; // where her head turns, relative to her body
  M.pose = (name, flip = 0, snap) => {
    want = POSE[name][flip ? 1 : 0];
    if (snap) cur.set(want.v);
  };

  // shoulder to hand with the elbow out and down
  const arm = (i, t, tm) => {
    const s = i ? -1 : 1,
      o = i * 10,
      up = bones[7 + i],
      lo = bones[9 + i],
      ha = bones[11 + i],
      sh = cur[AT.shiver] * 0.02;
    A.set(s * 0.44, 3.62, 0);
    H.set(s * cur[o] + Math.sin(tm * 47 + i) * sh, cur[o + 1] + Math.sin(tm * 1.7 + i) * 0.05 + Math.sin(tm * 53) * sh, cur[o + 2]);
    X.copy(H).sub(A);
    const d = clamp(X.length(), 0.3, UPPER + FORE - 0.01);
    X.normalize();
    H.copy(A).addScaledVector(X, d);
    const c = clamp((UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d), -1, 1);
    Y.set(s * 0.75, -0.65, -0.35);
    Y.addScaledVector(X, -Y.dot(X)).normalize();
    E.copy(A)
      .addScaledVector(X, c * UPPER)
      .addScaledVector(Y, Math.sqrt(1 - c * c) * UPPER);
    limb(up, X.copy(E).sub(A), s, null);
    limb(lo, X.copy(H).sub(E), s, up);
    // the hand: x along the fingers, y away from the palm
    X.set(s * cur[o + 3], cur[o + 4], cur[o + 5]).normalize();
    Y.set(-s * cur[o + 6], -cur[o + 7], -cur[o + 8]);
    basis(ha, s, null);
    q0.copy(up.quaternion).multiply(lo.quaternion).invert();
    ha.quaternion.premultiply(q0);
    bones[13 + i].rotation.z = -s * (cur[o + 9] + Math.sin(tm * 1.9 + i * 2) * 0.06);
  };
  const basis = (b, s) => {
    // modelled along +x for the left and -x for the right
    X.multiplyScalar(s);
    Y.addScaledVector(X, -Y.dot(X)).normalize();
    Z.crossVectors(X, Y);
    b.quaternion.setFromRotationMatrix(m4.makeBasis(X, Y, Z));
  };
  const limb = (b, dir, s, up) => {
    X.copy(dir).normalize();
    Y.set(0, 1, 0);
    if (Math.abs(X.y) > 0.9) Y.set(-s * Math.sign(X.y) * 0.8, 0.2, -0.5 * Math.sign(X.y)); // straight up or down: keep the sleeve behind the arm
    basis(b, s);
    if (up) b.quaternion.premultiply(q0.copy(up.quaternion).invert());
  };

  M.update = (t, dt, mv) => {
    const k = 1 - Math.exp(-want.k * dt),
      W = want.v;
    for (let i = 0; i < cur.length; i++) cur[i] += (W[i] - cur[i]) * k;
    const sh = cur[AT.shiver] * Math.sin(t * 61) * 0.02,
      br = M.broken ? 1 : 0,
      lean = cur[AT.lean] + mv * 0.1;
    body.position.y = 0.42 + Math.sin(t * 1.3) * 0.13 + cur[AT.y];
    body.rotation.set(lean * 0.45, 0, 0);
    chest.rotation.set(lean * 0.6 + sh, cur[AT.twist], sh);
    head.rotation.set(cur[AT.nod] - lean * 0.5 + Math.sin(t * 0.9) * 0.03, clamp(M.look, -0.7, 0.7) - cur[AT.twist] * 0.6, cur[AT.tilt] + sh);
    sway = damp(sway, mv, 2.5, dt);
    hem.rotation.set(sway * 0.16 - lean * 0.3 + Math.sin(t * 1.3 - 0.8) * 0.025, 0, Math.sin(t * 0.8) * 0.02);
    hair.rotation.set(-cur[AT.nod] * 0.5 + sway * 0.12 + Math.sin(t * 1.1) * 0.03, 0, Math.sin(t * 0.7) * 0.03);
    arm(0, t, t);
    arm(1, t, t);
    // wings: after the mask they sit higher and arch forward over her
    const sd = cur[AT.side],
      mant = ember;
    for (let i = 0; i < 6; i++) {
      const n = i >> 1,
        s = i & 1 ? -1 : 1,
        o = 20 + n * 3,
        beat = Math.sin(t * 1.7 - n * 0.5) * (0.06 + mv * 0.05) + sh,
        sk = sd * s;
      bones[17 + i].rotation.set(
        0,
        -s * (cur[o + 1] + beat * 0.8 - sk * 0.75 + mant * 0.12),
        s * (cur[o] + beat + sk * 0.3 + mant * [0.1, 0.24, 0.22][n]),
      );
      bones[23 + i].rotation.set(
        0,
        -s * (cur[o + 2] - beat * 1.2 - sk * 0.35 + mant * 0.22),
        s * (Math.sin(t * 1.7 - n * 0.5 - 0.9) * 0.07 - mant * 0.16),
      );
    }
    crack = damp(crack, M.crack, 3, dt);
    u.uCrack.value = crack;
    if (M.broken) {
      M.broken = Math.min(1, M.broken + dt * 1.1);
      const q = M.broken,
        fall = q * 0.5 - q * q * 6.5;
      for (const [b, s] of [
        [mL, 1],
        [mR, -1],
      ]) {
        b.position.set(b.userData.p.x + s * q * 1.7, b.userData.p.y + fall, b.userData.p.z + q * 0.9);
        b.rotation.set(q * 2.4, s * q * 1.8, -s * q * 2.6);
        b.scale.setScalar(q >= 1 ? 0.0001 : 1);
      }
      ember = damp(ember, 1, 1.6, dt);
      lid = damp(lid, 1, 5, dt);
      eye.visible = inner.visible = true;
      const bl = lid * (Math.sin(t * 0.9) > 0.985 ? 0.15 : 1);
      eye.scale.set(0.8 + lid * 0.25, Math.max(0.03, bl * (1.05 + Math.sin(t * 6) * 0.04)), 1);
      pupil.position.x = clamp(M.look, -0.8, 0.8) * 0.1;
      pupil.position.y = -0.03;
    }
    u.uEmber.value = ember;
    const rb = cur[AT.robe] + br * ember * (0.62 + Math.sin(t * 1.4) * 0.07);
    bones[15].rotation.y = Math.min(1.9, rb);
    bones[16].rotation.y = -Math.min(1.9, rb);
    const f = M.fall,
      hs = cur[AT.halo];
    halos.position.set(0, 0.62 - f * f * 4.6, -0.5 - f * 0.5);
    halos.rotation.set(-f * 1.45 - head.rotation.x * 0.7, 0, 0);
    halos.scale.setScalar(damp(halos.scale.x, hs, 8, dt));
    sun.rotation.z = wheel.rotation.z = t * 0.12;
    ring.rotation.z = -t * 0.55;
    beads.rotation.z = t * 0.1;
    ring.scale.setScalar(1 + (hs - 1) * 0.5);
    beads.scale.setScalar(lerp(0.88, 1.12, ember) + (hs - 1) * 0.4);
  };
  // the shape that shatters: the same body, frozen as she was at the end
  M.drop = () => skel.dispose();
  M.bake = () => {
    M.broken = 1;
    M.crack = M.fall = 1;
    M.pose('reach', 0, 1);
    for (let i = 0; i < 3; i++) M.update(0, 9, 0);
    M.root.updateMatrixWorld(true);
    skel.update();
    return new Map(
      [skin, trim].map((m) => {
        const g = m.geometry.clone(),
          P = g.attributes.position,
          v = new T.Vector3();
        for (let i = 0; i < P.count; i++) {
          m.applyBoneTransform(i, v.fromBufferAttribute(P, i));
          P.setXYZ(i, v.x, v.y, v.z);
        }
        const o = g.toNonIndexed();
        o.computeVertexNormals();
        return [m, o];
      }),
    );
  };
  M.update(0, 0, 0);
}
