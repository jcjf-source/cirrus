// Sorrel, the First to Kneel. Once the best the dark arena ever had. A skinned body moved the way the gladiator is (see hero.js):
// the sword leads, arms and legs find their own bend, and the feet stay where they were put down until they have to step.
import { T, TAU, clamp, lerp, damp, angDiff, rand, pick, box, charMat, glowMat } from './gfx.js';
import { unpack } from './mesh.js';
import { DANGER, Trail } from './fx.js';
import { ECLIPSE, POOL } from './fxkit.js';
import { sfx, setMood } from './audio.js';
import { Cape, CLIPS } from './hero.js';
import { BONES, FRAMES, SIZE } from './duelrig.js';
import mesh from './mesh/boss_duel.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  PI = Math.PI,
  U = 1.62, // how much bigger than you. Poses are written in the gladiator's own measure
  HOT = 0xffa348,
  PALE = 0xfff0c8,
  smooth = (k) => k * k * (3 - 2 * k),
  ease = (a, b, v) => smooth(clamp((v - a) / (b - a), 0, 1));

/* ---------- poses ----------
   a yaw, p pitch, r roll of the blade; tw twist, ln lean, cr crouch, sd lean to the side, hx hz weight moved sideways and forwards
   lh left hand on the sword, lb where along it, rc reach of a swing; rs 1 carries the sword at px py pz instead
   ld which foot leads (+ the left), st how long the stance is, kn kneeling, nod the head; fx fy fz the free hand */
const BASE = {
  a: -0.55, p: 0.62, r: 0.9, tw: -0.22, ln: 0.06, cr: 0.09, sd: 0, hx: 0, hz: 0, lh: 1, lb: -0.46, rc: 0.45, rs: 1, px: -0.2, py: 0.12, pz: 0.36,
  ld: 1, st: 0.2, kn: 0, nod: 0, fx: 0.42, fy: 0.02, fz: 0.12,
}; // prettier-ignore
const pose = (o) => ({ ...BASE, ...o });
const SW = { rs: 0, r: 0, lh: 1 };
const POSES = {
  rest: {},
  walk: { a: -0.7, p: 0.5, ln: 0.14, cr: 0.07 },
  // the blade laid across the body, one hand under it
  guard: { a: 1.22, p: 0.3, r: 1.2, px: -0.4, py: 0.4, pz: 0.36, lb: 1.02, tw: -0.12, cr: 0.17, ln: 0.12, st: 0.26, nod: 0.1 },
  // perfectly still, sword trailing, a hand held out. Do not hit this
  wait: { a: -2.75, p: -0.22, r: 1.4, px: -0.44, py: 0.02, pz: -0.05, lh: 0, tw: -0.5, cr: 0.24, ln: 0.2, st: 0.34, fx: 0.02, fy: 0.44, fz: 0.62, nod: -0.05 },
  spent: { a: 0.05, p: -1.2, r: 0, px: -0.02, py: 0.34, pz: 0.5, tw: 0, ln: 0.5, cr: 0.2, st: 0.16, nod: 0.4 },
  reel: { a: -2.0, p: 0.7, r: 0.6, px: -0.55, py: 0.35, pz: 0.05, lh: 0, tw: -0.4, ln: -0.36, cr: 0.12, st: 0.24, ld: -1, fx: 0.62, fy: 0.42, fz: 0.2, nod: -0.35, hz: -0.1 },
  kneel: { a: 0, p: -1.52, r: 0, px: 0, py: 0.4, pz: 0.44, tw: 0, ln: 0.2, kn: 1, nod: 0.5, lb: -0.26 },
  clutch: { a: 0.35, p: -1.25, r: 0, px: -0.3, py: 0.3, pz: 0.46, tw: 0.2, ln: 0.5, kn: 1, nod: 0.45, lh: 0, fx: 0.08, fy: 0.36, fz: 0.2 },
  salute: { a: 0, p: 1.5, r: 0, px: -0.02, py: 0.32, pz: 0.36, tw: 0, ln: -0.06, cr: -0.02, st: 0.08, nod: 0.04 },
  aloft: { a: 0, p: 1.56, r: 0, px: 0, py: 1.02, pz: 0.2, tw: 0, ln: -0.2, cr: -0.03, st: 0.14, nod: -0.35 },
  // empty hands
  bare: { a: 0, p: 0.2, px: -0.5, py: 0.12, pz: 0.3, lh: 0, tw: 0, ln: -0.08, cr: 0.04, fx: 0.52, fy: 0.1, fz: 0.3, st: 0.12 },
  call: { a: 0, p: 0.2, px: -0.4, py: 0.72, pz: 0.52, lh: 0, tw: 0.25, ln: -0.08, cr: 0.1, fx: 0.42, fy: -0.02, fz: -0.05, st: 0.2, nod: -0.1 },
  bind: { a: 0.42, p: 0.98, r: 0.5, px: -0.05, py: 0.3, pz: 0.5, tw: 0.05, ln: 0.34, cr: 0.17, st: 0.36, nod: 0.05, hz: 0.1 },
  drag: { a: -1.5, p: -0.36, r: 0, rs: 0, rc: 0.5, tw: -0.35, ln: 0.2, cr: 0.16, st: 0.26 },
};
for (const k in POSES) POSES[k] = pose(POSES[k]);
// a blow is three poses: wound up, the moment it lands, and where the weight of it ends
const blow = (...L) => L.map((o) => pose({ ...SW, ...o }));
const BLOWS = {
  right: blow(
    { a: -2.45, p: 0.42, tw: -0.82, ln: 0.02, cr: 0.12, rc: 0.4, hz: -0.1, hx: -0.06, sd: -0.12, ld: 1, st: 0.2 },
    { a: 0.25, p: -0.16, tw: 0.4, ln: 0.3, cr: 0.2, rc: 0.62, hz: 0.14, sd: 0.08, ld: -1, st: 0.36 },
    { a: 2.2, p: 0.02, tw: 0.9, ln: 0.24, cr: 0.17, rc: 0.5, hz: 0.14, hx: 0.05, sd: 0.1, ld: -1, st: 0.36 },
  ),
  left: blow(
    { a: 2.45, p: 0.36, tw: 0.88, ln: 0.02, cr: 0.12, rc: 0.42, hz: -0.08, hx: 0.06, sd: 0.12, ld: -1, st: 0.22 },
    { a: -0.25, p: -0.16, tw: -0.4, ln: 0.3, cr: 0.2, rc: 0.62, hz: 0.14, sd: -0.08, ld: 1, st: 0.36 },
    { a: -2.15, p: 0.05, tw: -0.86, ln: 0.22, cr: 0.16, rc: 0.5, hz: 0.14, hx: -0.05, sd: -0.1, ld: 1, st: 0.36 },
  ),
  over: blow(
    { a: 0, p: 2.4, r: 1.57, tw: 0, ln: -0.3, cr: -0.03, rc: 0.52, hz: -0.12, ld: -1, st: 0.18, nod: 0.12 },
    { a: 0, p: -0.3, r: 1.57, tw: 0, ln: 0.6, cr: 0.32, rc: 0.62, hz: 0.18, ld: 1, st: 0.42 },
    { a: 0, p: -0.44, r: 1.57, tw: 0, ln: 0.66, cr: 0.36, rc: 0.58, hz: 0.18, ld: 1, st: 0.42 },
  ),
  thrust: blow(
    { rs: 1, a: 0.0, p: 0.04, r: 1.57, px: -0.36, py: 0.34, pz: -0.18, tw: -0.75, ln: 0.12, cr: 0.2, hz: -0.14, ld: 1, st: 0.26 },
    { rs: 1, a: 0, p: -0.03, r: 1.57, px: -0.04, py: 0.38, pz: 0.7, tw: 0.42, ln: 0.42, cr: 0.27, hz: 0.18, ld: -1, st: 0.46 },
    { rs: 1, a: 0, p: -0.02, r: 1.57, px: -0.06, py: 0.36, pz: 0.64, tw: 0.34, ln: 0.38, cr: 0.25, hz: 0.16, ld: -1, st: 0.46 },
  ),
  rise: blow(
    { a: -1.5, p: -0.6, r: 1.1, tw: -0.8, ln: 0.42, cr: 0.32, rc: 0.45, hz: -0.04, sd: -0.14, ld: 1, st: 0.3 },
    { a: 0.1, p: 0.35, r: 1.2, tw: 0.2, ln: 0.06, cr: 0.06, rc: 0.62, hz: 0.12, ld: -1, st: 0.3 },
    { a: 0.7, p: 1.9, r: 1.4, tw: 0.6, ln: -0.2, cr: -0.03, rc: 0.52, hz: 0.08, sd: 0.1, ld: -1, st: 0.26 },
  ),
  // sheathed at the hip, gone before you see it
  dash: blow(
    { a: -2.75, p: -0.05, tw: -0.95, ln: 0.44, cr: 0.36, rc: 0.3, hz: -0.06, ld: 1, st: 0.46, nod: -0.25 },
    { a: -0.4, p: -0.05, tw: 0.2, ln: 0.6, cr: 0.36, rc: 0.62, hz: 0.18, ld: -1, st: 0.5, nod: -0.4 },
    { a: 2.0, p: 0.12, tw: 0.95, ln: 0.34, cr: 0.3, rc: 0.55, hz: 0.16, ld: -1, st: 0.46, nod: -0.2 },
  ),
  toss: blow(
    { a: -2.5, p: 0.3, r: 0.4, tw: -0.95, ln: -0.06, cr: 0.14, rc: 0.36, lh: 0, hz: -0.12, ld: 1, st: 0.28, fx: 0.2, fy: 0.4, fz: 0.5 },
    { a: 0.2, p: 0.0, tw: 0.6, ln: 0.36, cr: 0.2, rc: 0.7, lh: 0, hz: 0.16, ld: -1, st: 0.4, fz: -0.2 },
    { a: 0.9, p: 0.1, tw: 0.8, ln: 0.3, cr: 0.18, rc: 0.62, lh: 0, hz: 0.14, ld: -1, st: 0.38, fz: -0.25 },
  ),
  leap: blow(
    { a: -0.4, p: 1.1, r: 1.57, tw: -0.2, ln: 0.3, cr: 0.42, rc: 0.45, ld: 1, st: 0.2 },
    { a: 0, p: -0.4, r: 1.57, tw: 0, ln: 0.72, cr: 0.44, rc: 0.6, hz: 0.1, ld: 1, st: 0.36 },
    { a: 0, p: -0.48, r: 1.57, tw: 0, ln: 0.7, cr: 0.44, rc: 0.56, hz: 0.1, ld: 1, st: 0.36 },
  ),
  air: blow({ a: 0, p: 2.6, r: 1.57, ln: -0.4, cr: -0.05, rc: 0.5 }, {}, {}),
  spin: blow({ a: -1.45, p: 0.02, tw: -0.4, ln: 0.2, cr: 0.2, rc: 0.62, sd: -0.12, st: 0.2 }, {}, {}),
};
const PK = Object.keys(BASE);

/* ---------- small maths, all in place ---------- */
const spring = (s, target, k, c, dt) => {
  s.v = (s.v + k * (target - s.x) * dt) / (1 + c * dt + k * dt * dt);
  s.x += s.v * dt;
  return s.x;
};
const M4 = new T.Matrix4(),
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
  W = V(),
  q1 = new T.Quaternion(),
  q2 = new T.Quaternion(),
  POLE_R = V(-0.8, -0.62, -0.35),
  POLE_L = V(0.8, -0.62, -0.35);
const frame = (q, y, z) => {
  X.crossVectors(y, z).normalize();
  Z.crossVectors(X, y);
  return q.setFromRotationMatrix(M4.makeBasis(X, y, Z));
};
// two bones from S towards Wr: leaves the elbow in E, the bend direction in Q, and Wr where the limb really ends
function bend(a, b, pole) {
  D.subVectors(Wr, S);
  const L = clamp(D.length(), 0.12, a + b - 0.005);
  D.normalize();
  const x = (a * a - b * b + L * L) / (2 * L),
    h = Math.sqrt(Math.max(0, a * a - x * x));
  Q.copy(pole).addScaledVector(D, -pole.dot(D)).normalize();
  E.copy(S).addScaledVector(D, x).addScaledVector(Q, h);
  Wr.copy(S).addScaledVector(D, L);
}

// the gilding: cracks that let the dark show, and then the dark itself
function gild(mat) {
  const u = mat.userData.u;
  u.uCrack = { value: 0 };
  u.uDark = { value: 0 };
  const base = mat.onBeforeCompile;
  mat.onBeforeCompile = (s) => {
    base(s);
    s.vertexShader = 'varying vec3 vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vB=position;');
    s.fragmentShader =
      `varying vec3 vB; uniform float uCrack,uDark; float tw(float x){return abs(fract(x)-.5);}\n` +
      s.fragmentShader.replace(
        'outgoingLight=mix(outgoingLight,uFlashC,uFlash);',
        `if(uCrack>0.){ vec3 q=vB*vec3(1.25,1.,1.25);
           float w1=tw(q.y*1.3+q.z*.8), a=tw(q.x+.95*w1+.3*tw(q.y*4.1+q.x*2.3)), b=tw(q.y*.9+1.1*tw(q.x*1.4-q.z*.9)+.28*tw(q.x*4.7+q.y*2.1)), n=min(a,b);
           float arm=smoothstep(-.42,-1.05,vB.x)*.62, k=arm+tw(q.x*.61+q.y*.43+.3)*.55+tw(q.y*.9-q.z*.7)*.45, dk=smoothstep(.0,.045,uDark*1.12-(1.-k));
           float l=dot(outgoingLight,vec3(.33)); vec3 ink=mix(vec3(.03,.014,.1),vec3(.34,.25,.78),smoothstep(.05,1.05,l));
           float w=.012+.03*uCrack, rv=smoothstep(0.,.3,uCrack*1.2-tw(q.x*.4+q.y*.33)*1.4);
           outgoingLight=mix(outgoingLight,vec3(.16,.06,.42),(1.-smoothstep(w*.5,w,n))*rv);
           outgoingLight+=vec3(.42,.16,.95)*(1.-smoothstep(w*.12,w*.4,n))*rv*1.6;
           float ed=smoothstep(.0,.03,uDark*1.12-(1.-k)+.03)*(1.-dk);
           outgoingLight=mix(outgoingLight,ink,dk); outgoingLight=mix(outgoingLight,vec3(1.25,.75,1.9),ed*step(uDark,.985)); }
         outgoingLight=mix(outgoingLight,uFlashC,uFlash);`,
      );
  };
  mat.customProgramCacheKey = () => 'duel';
  return u;
}

// the blade: a long leaf of light, white down the middle and red hot at the edge
const LONG = 3.3;
function bladeGeo() {
  const rows = [[0.1, 0.1], [0.22, 0.2], [0.42, 0.235], [0.6, 0.2], [1.4, 0.215], [2.2, 0.25], [2.65, 0.25], [2.95, 0.19], [3.17, 0.1], [LONG, 0.004]], // prettier-ignore
    P = [],
    C = [],
    N = [],
    edge = [0.62, 0.1, 0.02],
    body = [0.86, 0.42, 0.1],
    core = [0.98, 0.86, 0.58];
  const v = (x, y, z, c) => {
      P.push(x, y, z);
      N.push(0, 0, Math.sign(z) || 1);
      C.push(...c);
    },
    quad = (x0, z0, c0, x1, z1, c1, i, s) => {
      const [y, w] = rows[i],
        [Y1, w1] = rows[i + 1],
        t = 1 - y / LONG / 1.5,
        t1 = 1 - Y1 / LONG / 1.5,
        a = [x0 * w, y, z0 * s * t, c0],
        b = [x1 * w, y, z1 * s * t, c1],
        c = [x0 * w1, Y1, z0 * s * t1, c0],
        d = [x1 * w1, Y1, z1 * s * t1, c1];
      for (const q of [a, b, d, a, d, c]) v(...q);
    };
  for (let i = 0; i < rows.length - 1; i++)
    for (const s of [1, -1])
      for (const m of [1, -1]) {
        quad(m, 0, edge, m * 0.72, 0.026, body, i, s);
        quad(m * 0.72, 0.026, body, m * 0.3, 0.05, core, i, s);
        quad(m * 0.3, 0.05, core, 0, 0.055, core, i, s);
      }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.userData.keep = 1;
  return g;
}
let BLADE;
const NOWHERE = { add() {} };

/* ---------- the body ---------- */
function model({ M, body, add, lit }) {
  const u = gild(M.mat),
    geo = unpack(mesh.main),
    probe = add(geo),
    ink = probe.children[0].material;
  body.remove(probe);
  M.mat.userData.u.uRim.value.set(0xffc27a).multiplyScalar(0.5);
  // things without bones have materials of their own, so nothing switches between two shaders in one frame
  const plain = charMat(0xffc27a, 0.4),
    lamp = glowMat();
  Object.assign(plain.userData.u, { uFlash: M.mat.userData.u.uFlash, uFlashC: M.mat.userData.u.uFlashC });
  const J = {},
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
    ),
    { hips, torso, head, helm } = J;
  torso.position.y = SIZE.waist;
  head.position.y = SIZE.neck;
  hips.add(torso, J.front, J.back);
  J.front.position.set(0, -0.04, 0.24);
  J.front.add(J.front2);
  J.front2.position.set(0, -0.46, 0.04);
  J.back.position.set(0, -0.04, -0.22);
  torso.add(head, J.shR, J.uaR, J.laR, J.haR, J.shL, J.uaL, J.laL, J.haL);
  body.add(hips, helm, J.thR, J.snR, J.ftR, J.thL, J.snL, J.ftL, J.skR, J.skL);
  const rest = {
    R: frame(new T.Quaternion(), V(...FRAMES[BONES.uaR].y), V(...FRAMES[BONES.uaR].z)),
    L: frame(new T.Quaternion(), V(...FRAMES[BONES.uaL].y), V(...FRAMES[BONES.uaL].z)),
  };
  const sk = new T.Skeleton(list, inv),
    line = new T.BufferGeometry(),
    skin = (g, m) => {
      const s = new T.SkinnedMesh(g, m);
      s.bind(sk, new T.Matrix4());
      s.frustumCulled = false;
      body.add(s);
      return s;
    };
  for (const k in geo.attributes) line.setAttribute(k, geo.attributes[k]);
  line.setIndex(new T.BufferAttribute(geo.index.array.subarray(0, mesh.main.line), 1)); // gold inlay has no outline of its own
  line.userData.keep = 1;
  const main = skin(geo, M.mat),
    face = skin(unpack(mesh.face), M.mat),
    burn = skin(unpack(mesh.glow), lamp);
  skin(line, ink);
  main.castShadow = true;
  face.visible = false;
  // the sword travels: in the hand, through the air, or standing in the floor
  const sword = new T.Group(),
    blade = lit((BLADE ??= bladeGeo()), sword),
    hilt = new T.Mesh(unpack(mesh.hilt), plain);
  hilt.castShadow = blade.castShadow = true;
  sword.add(hilt);
  torso.add(sword);
  // cloth: the gladiator's own cape, cut larger
  const cape = new Cape(NOWHERE, plain),
    capeAt = { matrixWorld: new T.Matrix4() },
    capeOn = { scale: { x: U }, rotation: { y: 0 }, position: M.root.position },
    trail = new Trail(NOWHERE, 12);
  trail.m.material.fragmentShader = trail.m.material.fragmentShader
    .replace('vec3(.02,.0,.09)', 'b*vec3(1.,.42,.2)')
    .replace('c=mix(b*2.,c', 'c=mix(b*1.6,c');
  trail.u.b.value.set(0xffa03a);
  const dye = (dark) => {
    const c = cape.g.attributes.color,
      k = new T.Color(),
      a = new T.Color(0xfff3e2),
      b = new T.Color(0xf4803a),
      au = new T.Color(0xf2b84a),
      a2 = new T.Color(0x2c1470),
      b2 = new T.Color(0x7b3fe0);
    for (let j = 0; j < cape.H; j++)
      for (let i = 0; i < cape.W; i++) {
        const r = cape.R[j],
          fold = 1 - 0.18 * Math.abs(Math.sin(cape.U[i] * 12.6));
        k.copy(a)
          .lerp(b, clamp((r - 0.35) / 0.65, 0, 1) ** 1.3)
          .multiplyScalar(fold);
        if (i === 0 || i === cape.W - 1 || j === cape.H - 1) k.copy(au);
        const d = clamp(dark * 1.6 - (1 - r) - 0.25 * Math.sin(i * 2.3 + j), 0, 1);
        k.lerp(D3.copy(a2).lerp(b2, r), d);
        c.setXYZ(j * cape.W + i, k.r, k.g, k.b);
      }
    c.needsUpdate = true;
  };
  const D3 = new T.Color();
  dye(0);

  const P = { ...POSES.rest },
    from = { ...P },
    s0 = (x = 0) => ({ x, v: 0 }),
    s = { yaw: s0(), lean: s0(), roll: s0(), hip: s0(SIZE.hip), hx: s0(), hz: s0(), head: s0(), nod: s0(), push: s0(), side: s0(), front: s0(), front2: s0(), back: s0(), drag: s0() },
    feet = [1, -1].map((sd) => ({ sd, x: 0, z: 0, y: 0, x0: 0, z0: 0, t: 1, dur: 0.2, pitch: 0 }));
  let want = POSES.rest,
    clip = null,
    ct = 0,
    land = 1,
    speed = 8,
    lastA = P.a,
    lastFace = 0,
    px = 0,
    pz = 0,
    vx = 0,
    vz = 0,
    set = false,
    dark = -1,
    act = 0,
    off = null;
  Object.assign(M, { h: 3.4, look: 0, crack: 0, dark: 0, spin: 0, lift: 0, slide: 0, helmOff: 0, swing: 0, shiver: 0, blaze: 1, sword, cape, trail, tip: V(), hilt: V(), hand: V() });
  // settle into a stance. k is how fast
  M.pose = (name, flip, snap) => {
    want = POSES[name] ?? POSES.rest;
    clip = null;
    speed = snap > 1 ? snap : name === 'rest' ? 6 : 9;
    if (snap === 1) Object.assign(P, want);
  };
  // wind up now, land in `t` seconds
  M.strike = (name, t) => {
    clip = BLOWS[name];
    ct = 0;
    land = t;
    Object.assign(from, P);
    from.a = clip[0].a + angDiff(clip[0].a, from.a);
  };
  M.jab = (v) => {
    s.push.v -= 5 * v;
    s.nod.v -= 4 * v;
  };
  M.held = true;
  M.take = () => {
    if (M.held) return;
    M.held = true;
    torso.add(sword);
    sword.scale.setScalar(1);
  };
  M.letGo = () => {
    M.held = false;
    M.root.parent?.attach(sword);
  };
  M.toWorld = (out, y) => out.set(0, y, 0).applyMatrix4(sword.matrixWorld);

  const arm = (n, grip, free, on, pole) => {
    const sd = n === 'R' ? -1 : 1;
    H.lerpVectors(free, grip, on);
    S.set(sd * SIZE.shX, SIZE.shY, 0);
    W.subVectors(H, S);
    S.addScaledVector(W, 0.09);
    S.y += 0.08 * ease(-0.4, 0.7, W.y);
    Wr.copy(H);
    bend(SIZE.arm, SIZE.fore + SIZE.palm * 0.6, pole);
    W.subVectors(H, E).normalize();
    G2.copy(W)
      .addScaledVector(Y, -W.dot(Y) * on)
      .normalize();
    Wr.copy(H).addScaledVector(G2, -SIZE.palm);
    bend(SIZE.arm, SIZE.fore, pole);
    W.subVectors(S, E).normalize();
    frame(J['ua' + n].quaternion, W, Q.negate());
    J['ua' + n].position.copy(S);
    J['sh' + n].position.copy(S);
    J['sh' + n].quaternion.copy(rest[n]).slerp(J['ua' + n].quaternion, 0.42);
    W.subVectors(E, Wr).normalize();
    frame(J['la' + n].quaternion, W, Q);
    J['la' + n].position.copy(E);
    const h = J['ha' + n];
    W.negate();
    D.copy(Q).addScaledVector(W, -Q.dot(W)).normalize();
    frame(q1, D, W);
    if (on > 0) {
      frame(q2, Y, G2);
      q1.slerp(q2, on);
    }
    h.quaternion.copy(q1);
    h.position.copy(Wr).addScaledVector(W.set(0, 0, 1).applyQuaternion(q1), SIZE.palm);
  };
  const leg = (n, sd, foot, pitch, kn) => {
    S.set(sd * SIZE.hipX, SIZE.hipY, 0)
      .applyQuaternion(hips.quaternion)
      .add(hips.position);
    Wr.copy(foot);
    G2.set(sd * 0.2, -kn * 1.4, 1 - kn * 0.5);
    bend(SIZE.thigh, SIZE.shin, G2);
    const th = J['th' + n];
    W.subVectors(S, E).normalize();
    th.position.copy(S);
    frame(th.quaternion, W, Q);
    const phi = Math.atan2(E.z - S.z, S.y - E.y);
    J['sk' + n].position.copy(S);
    J['sk' + n].quaternion.copy(hips.quaternion).slerp(th.quaternion, 0.7);
    W.subVectors(E, Wr).normalize();
    J['sn' + n].position.copy(E);
    frame(J['sn' + n].quaternion, W, Q);
    J['ft' + n].position.copy(Wr);
    J['ft' + n].rotation.set(pitch, sd * 0.24, 0, 'YXZ');
    return phi;
  };

  M.update = (t, dt, mv) => {
    // where the pose is now
    if (clip) {
      ct += dt;
      const go = land - 0.11,
        [A, B, C] = clip;
      let a, b, k;
      if (ct < go) {
        // up quickly, then it hangs there, still gathering
        const f = clamp(ct / Math.max(0.05, Math.min(go * 0.62, 0.55)), 0, 1);
        a = from;
        b = A;
        k = 1 - (1 - f) ** 2.6;
      } else if (ct < land) {
        a = A;
        b = B;
        k = (clamp((ct - go) / 0.11, 0, 1) ** 1.7);
      } else {
        a = B;
        b = C;
        k = 1 - (1 - clamp((ct - land) / 0.2, 0, 1)) ** 2.4;
      }
      for (const n of PK) P[n] = lerp(a[n], b[n], k);
      if (ct < go) {
        const hang = clamp((ct - 0.3) / Math.max(0.2, go), 0, 1) * 0.12;
        P.tw += A.tw * hang;
        P.cr += 0.05 * hang * 8 * 0.4;
        P.hz -= 0.04 * hang * 8 * 0.4;
      }
      M.swing = ct > go - 0.02 && ct < land + 0.16 ? 1 : 0;
    } else {
      const k = 1 - Math.exp(-speed * dt),
        A = want.a + angDiff(want.a, P.a);
      P.a = A;
      for (const n of PK) P[n] += (want[n] - P[n]) * k;
      if (Math.abs(P.a - want.a) > 1.1 && want.p > -0.4) P.p = damp(P.p, 1.3, 9, dt); // bring it home over the top
      M.swing = 0;
    }
    act = damp(act, clip ? 1 : 0, 12, dt);
    const f = M.root.rotation.y,
      cf = Math.cos(f),
      sf = Math.sin(f),
      R = M.root.position,
      br = Math.sin(t * 1.55),
      slow = Math.sin(t * 0.55),
      sh = M.shiver * Math.sin(t * 57) * 0.02,
      still = 1 - act;
    if (!set || Math.hypot(R.x - px, R.z - pz) > 3) {
      set = true;
      px = R.x;
      pz = R.z;
      lastFace = f;
      for (const o of feet) o.x = NaN;
    }
    if (dt > 1e-4) {
      vx = damp(vx, clamp((R.x - px) / dt, -30, 30), 20, dt);
      vz = damp(vz, clamp((R.z - pz) / dt, -30, 30), 20, dt);
    }
    px = R.x;
    pz = R.z;
    const v = Math.hypot(vx, vz),
      fwd = (vx * sf + vz * cf) / 8,
      sideways = (vx * cf - vz * sf) / 8,
      turn = dt > 1e-4 ? clamp(angDiff(lastFace, f) / dt, -9, 9) : 0,
      whip = dt > 1e-4 ? clamp((P.a - lastA) / dt, -30, 30) : 0;
    lastFace = f;
    lastA = P.a;

    const k = clip ? 900 : 150,
      cc = clip ? 44 : 14;
    spring(s.push, 0, 190, 16, dt);
    spring(s.side, 0, 190, 16, dt);
    spring(s.nod, 0, 220, 16, dt);
    spring(s.lean, P.ln + clamp(fwd, -0.4, 1) * 0.14 * still, k, cc, dt);
    spring(s.roll, P.sd - clamp(turn * 0.02 + sideways * 0.12, -0.16, 0.16) * still, clip ? 300 : 90, clip ? 24 : 14, dt);
    spring(s.yaw, P.tw, clip ? 1500 : 170, clip ? 58 : 19, dt);
    spring(s.drag, clip ? clamp(whip * 0.012, -0.24, 0.24) : 0, 260, 20, dt);
    spring(s.hx, P.hx * U + slow * 0.035 * still, 380, 32, dt);
    spring(s.hz, P.hz * U, 380, 32, dt);
    const kn = P.kn;
    let lowest = 0;
    for (const o of feet) lowest += o.t < 1 ? Math.sin(PI * o.t) : 0;
    spring(s.hip, lerp(SIZE.hip - P.cr * U - 0.05 + br * 0.008 * still - lowest * 0.025, 0.97, smooth(kn)), clip ? 700 : 200, clip ? 46 : 20, dt);
    const hipYaw = P.tw * 0.42 + slow * 0.03 * still;
    hips.position.set(s.hx.x + sh, clamp(s.hip.x, 0.55, 1.76), s.hz.x);
    hips.rotation.set(s.lean.x * 0.22 + s.push.x * 0.3, hipYaw, -slow * 0.025 * still + s.side.x * 0.3, 'YXZ');
    body.position.set(0, M.lift, 0);
    body.rotation.y = M.spin;
    const chest = s.yaw.x + s.drag.x;
    torso.rotation.set(s.lean.x * 0.82 + s.push.x + br * 0.013, chest - hipYaw, s.roll.x + s.side.x + slow * 0.02 * still + sh, 'YXZ');
    spring(s.head, clamp(M.look - chest * 0.85, -1.1, 1.1), 130, 20, dt);
    head.rotation.set(-s.lean.x * 0.7 + P.nod + s.nod.x - s.push.x * 0.4 - br * 0.01, s.head.x, -(s.roll.x + s.side.x) * 0.6 + sh, 'YXZ');

    // the sword
    const pp = P.p + br * 0.014 * still - s.push.x * 0.4,
      ca = Math.cos(P.a),
      sa = Math.sin(P.a),
      cp = Math.cos(pp),
      sp = Math.sin(pp),
      cr = Math.cos(P.r),
      sr = Math.sin(P.r);
    Y.set(sa * cp, sp, ca * cp);
    X.set(ca * cr - sa * sp * sr, cp * sr, -sa * cr - ca * sp * sr).normalize();
    Z.crossVectors(X, Y);
    q1.setFromRotationMatrix(M4.makeBasis(X, Y, Z));
    G.set(
      lerp(sa * P.rc * cp, P.px, P.rs) * U,
      lerp(0.36 + sp * P.rc * 0.8, P.py, P.rs) * U + 0.02 + br * 0.01 * still,
      lerp(ca * P.rc * cp + 0.1, P.pz, P.rs) * U,
    );
    if (M.held) {
      sword.quaternion.copy(q1);
      sword.position.copy(G);
    }
    M.hand.copy(G);
    const gx = G.x,
      gy = G.y,
      gz = G.z;
    arm('R', G.addScaledVector(Y, -0.2), G, 1, POLE_R);
    W.set(P.fx * U, P.fy * U + br * 0.012, P.fz * U);
    arm('L', G.set(gx, gy, gz).addScaledVector(Y, P.lb * U), D3v.copy(W), M.held ? P.lh : 0, POLE_L);

    // feet: planted in the world until the body has moved too far off them
    const loose = M.slide || M.lift > 0.05,
      len = P.st * U,
      wide = 0.17 * U,
      up = feet.reduce((n, o) => n + (o.t < 1), 0);
    let fore = 0,
      aft = 0;
    for (let i = 0; i < 2; i++) {
      const o = feet[i],
        sd = o.sd,
        lead = sd * P.ld,
        kr = kn * (sd < 0 ? 1 : 0);
      // where this foot would like to be, in the body's own frame and then in the world
      let lx = sd * lerp(wide, 0.24, kn),
        lz = lerp(lead * len, sd > 0 ? 0.62 : -0.78, kn);
      const wx = R.x + lx * cf + lz * sf,
        wz = R.z - lx * sf + lz * cf;
      if (!(o.x === o.x) || dt === 0) {
        o.x = wx;
        o.z = wz;
        o.t = 1;
      }
      const err = Math.hypot(wx - o.x, wz - o.z);
      if (loose) {
        const q = 1 - Math.exp(-26 * dt);
        o.x += (wx - o.x) * q + vx * dt * (1 - q);
        o.z += (wz - o.z) * q + vz * dt * (1 - q);
        o.t = 1;
        o.y = damp(o.y, 0, 14, dt);
      } else if (o.t < 1) {
        o.t = Math.min(1, o.t + dt / o.dur);
        const q = smooth(o.t);
        o.x = lerp(o.x0, wx + vx * o.dur * 0.45, q);
        o.z = lerp(o.z0, wz + vz * o.dur * 0.45, q);
        o.y = Math.sin(PI * o.t) * Math.min(0.3, 0.1 + v * 0.03);
        if (o.t >= 1) M.foot?.(o.x, o.z, v);
      } else {
        o.y = 0;
        const other = feet[1 - i];
        if (err > (clip ? 0.16 : 0.3) && (other.t >= 0.62 || err > 0.9) && (err >= Math.hypot(other.ex || 0, other.ez || 0) * 0.98 || up)) {
          o.x0 = o.x;
          o.z0 = o.z;
          o.t = 0;
          o.dur = clip ? 0.15 : clamp(0.32 - v * 0.028, 0.15, 0.3);
        }
      }
      o.ex = wx - o.x;
      o.ez = wz - o.z;
      const dx = o.x - R.x,
        dz = o.z - R.z,
        ax = lerp(dx * cf - dz * sf, lx, M.spin ? 1 : 0),
        az = lerp(dx * sf + dz * cf, lz, M.spin ? 1 : 0),
        air = clamp(M.lift, 0, 1),
        back = clamp((-az - 0.1) * 0.9 + s.hz.x * 0.8, 0, 0.75) * (o.t < 1 ? 1.3 : 1),
        heel = lerp(back, 1.25, kr);
      H.set(ax, SIZE.ankle + o.y + Math.sin(Math.min(heel, 1.3)) * 0.17 + air * (sd > 0 ? 0.75 : 0.3), az - air * (sd > 0 ? 0 : 0.35));
      const phi = leg(sd > 0 ? 'L' : 'R', sd, W2.copy(H), heel + air * 0.7, kr);
      fore = Math.max(fore, phi);
      aft = Math.max(aft, -phi);
    }
    const flap = Math.sin(t * 7) * Math.min(0.08, v * 0.012);
    J.front.rotation.x = -Math.max(fore * 0.72, spring(s.front, fore * 0.85 - fwd * 0.2, 200, 13, dt)) + flap;
    J.front2.rotation.x = clamp(spring(s.front2, fore * 0.75 + fwd * 0.5, 120, 9, dt), -0.4, 1.5) - flap;
    J.back.rotation.x = Math.max(aft * 0.6, spring(s.back, aft * 0.7 + fwd * 0.4, 180, 13, dt)) + flap;

    // the helm sits on the head until it does not
    if (M.helmOff <= 0) {
      hips.updateMatrix();
      torso.updateMatrix();
      head.updateMatrix();
      M4.multiplyMatrices(hips.matrix, torso.matrix).multiply(head.matrix);
      M4.decompose(helm.position, helm.quaternion, helm.scale);
      off = null;
    } else {
      off ??= { p: helm.position.clone(), q: helm.quaternion.clone() };
      const q = M.helmOff,
        y = off.p.y + q * 1.4 - q * q * 5;
      helm.position.set(off.p.x + Math.min(q, 1.15) * 0.75, Math.max(0.2, y), off.p.z + Math.min(q, 1.15) * 0.55);
      helm.quaternion.copy(off.q).multiply(q1.setFromAxisAngle(W.set(0.6, 0.2, -0.77), Math.min(q, 0.95) * 2.6));
    }
    face.visible = M.helmOff > 0;
    u.uCrack.value = damp(u.uCrack.value, M.crack, 3, dt);
    u.uDark.value = M.dark;
    if (Math.abs(M.dark - dark) > 0.03) dye((dark = M.dark));
    burn.visible = M.dark < 0.95;
    blade.scale.set(M.blaze > 0.02 ? 0.55 + 0.45 * M.blaze + Math.sin(t * 31) * 0.02 : 0.001, Math.max(0.03, M.blaze), 1);

    // cloth and the ribbon behind the blade live in the world, not on the body
    const scene = M.root.parent;
    if (!scene) return;
    if (cape.m.parent !== scene) scene.add(cape.m, trail.m);
    cape.m.visible = M.root.visible;
    M.root.updateMatrixWorld(true);
    capeAt.matrixWorld.copy(torso.matrixWorld).scale(W.set(U * 1.12, U, U));
    capeOn.rotation.y = f + M.spin;
    cape.update(dt, capeAt, capeOn, Math.min(6, v * 0.7));
    M.toWorld(M.tip, LONG);
    M.toWorld(M.hilt, 0.5);
    trail.update(dt, !!M.swing || M.spin !== 0, M.hilt, M.tip, R);
  };
  M.drop = () => {
    for (const m of [cape.m, trail.m]) {
      m.removeFromParent();
      m.geometry.dispose();
    }
    trail.m.material.dispose();
    plain.dispose();
    lamp.dispose();
    sword.removeFromParent();
    sk.dispose();
  };
  // what breaks at the very end: the fighter on their feet, bare-headed, gone back to the dark
  M.bake = () => {
    M.pose('salute', 0, 1);
    M.helmOff = 1.2;
    for (let i = 0; i < 40; i++) M.update(i / 60, 1 / 60, 0);
    M.root.updateMatrixWorld(true);
    sk.update();
    return new Map(
      [main, face, burn].map((m) => {
        const g = m.geometry.clone(),
          A = g.attributes.position,
          C = g.attributes.color,
          v = V();
        for (let i = 0; i < A.count; i++) {
          m.applyBoneTransform(i, v.fromBufferAttribute(A, i));
          A.setXYZ(i, v.x, v.y, v.z);
          const l = (C.getX(i) + C.getY(i) + C.getZ(i)) / 3;
          if (m === main) C.setXYZ(i, 0.03 + l * 0.3, 0.015 + l * 0.22, 0.1 + l * 0.72);
        }
        const o = g.toNonIndexed();
        o.computeVertexNormals();
        return [m, o];
      }),
    );
  };
  M.update(0, 0, 0);
}
const D3v = V(),
  W2 = V();

export const duel = { name: 'Sorrel, the First to Kneel', title: 'the First to Kneel', model };
void [TAU, rand, pick, box, DANGER, ECLIPSE, POOL, sfx, setMood, CLIPS, HOT, PALE];
