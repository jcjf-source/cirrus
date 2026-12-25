// Haemuri's body: one skinned serpent, bent along a curve every frame.
// He slithers along a track laid ahead of his head. On top of that the fight can bend the track (warp), replace it with a figure (shape),
// or lift the front of him off the ground (neck). Every joint chases its place on a spring, so whatever he does runs down the length of him.
import { T, Geo, TAU, clamp, lerp, damp, sph, cone } from './gfx.js';
import { unpack } from './mesh.js';
import boss from './mesh/boss_dragon.js';
import {
  LONG,
  SPINE,
  STEP,
  GIRTH,
  girth,
  HEAD,
  JAW,
  HORN,
  HAIR,
  LOCKS,
  LEG,
  BONES,
  JAW_AT,
  HORN_AT,
  STRANDS,
  STRAND_UP,
  LEG_S,
  LEG_X,
  LEG_Y,
  THIGH,
  SHIN,
} from './mesh/dragonrig.js';

export { LONG, STEP, girth };
export const NECK = 16, // metres of him that can rear up
  G = Float32Array.from({ length: SPINE }, (_, i) => girth(i * STEP));
const CELL = 0.5, // between two points of the track
  ROOM = 1100,
  FINE = 40,
  smooth = (a, b, v) => ((v = clamp((v - a) / (b - a), 0, 1)), v * v * (3 - 2 * v));

// scales, belly plates, gold in the cracks, and the sun that shows through the ribs
function hide(mat) {
  const u = mat.userData.u;
  u.uSun = { value: 6 }; // how far behind the neck it is
  u.uGlow = { value: 1 };
  u.uHeat = { value: 0 }; // 0 porcelain, 1 the sun has burnt through
  u.uCrack = { value: 0 };
  u.uClock = { value: 0 };
  const base = mat.onBeforeCompile;
  mat.onBeforeCompile = (s) => {
    base(s);
    s.vertexShader = 'varying vec3 vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vB=position;');
    s.fragmentShader =
      `varying vec3 vB; uniform float uSun,uGlow,uHeat,uCrack,uClock; float tw(float x){return abs(fract(x)-.5);} ${GIRTH}\n` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
         float S=-vB.z, g=girth(S), rr=length(vB.xy), an=abs(atan(vB.x,vB.y)), body=step(.0,S)*step(rr,g*1.075+.02), px=fwidth(S)+.0001, gold=0., rib=0.;
         if(body>.5){
           float belly=smoothstep(1.95,2.05,an);
           // overlapping scales, each row shifted by half a scale
           vec2 p=vec2(atan(vB.x,vB.y)*2.8648,S/.46); float r=floor(p.y); p.x+=.5*mod(r,2.);
           vec2 f=vec2(fract(p.x)-.5,fract(p.y)); float e=f.y-1.55*(.5-sqrt(max(0.,.25-f.x*f.x)))-.12, w=clamp(px*1.6,.05,.5), far=smoothstep(.34,.1,px);
           float ln=(1.-smoothstep(w*.6,w*1.5,abs(e)))*far, up=e<0.?1.+e:e;
           float plate=1.-smoothstep(.04+px,.09+px*2.,tw(S/.72));
           diffuseColor.rgb*=mix(mix(1.,mix(.72,1.16,smoothstep(0.,.9,up)),far),1.-.28*plate,belly);
           gold=ln*(1.-belly)*.8+plate*belly*.35;
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.55,.13),gold);
         }`,
        )
        .replace(
          'outgoingLight=mix(outgoingLight,uFlashC,uFlash);',
          `{ vec3 q=vB*vec3(.62,.5,.42); float a=tw(q.x+.9*tw(q.y*1.3+q.z*.7)+.3*tw(q.z*3.3+q.x*2.3)), b=tw(q.z*.8+1.1*tw(q.x*1.5-q.y*.9)+.28*tw(q.z*3.7+q.y*2.1)), n=min(a,b);
           // mended with gold; when the sun burns through, the gold is alight
           float w=.008+.02*uCrack, k=1.-smoothstep(w,w+.012+min(px*.35,.012),n), beat=.65+.35*sin(uClock*3.-S*.35);
           outgoingLight=mix(outgoingLight,mix(vec3(.95,.6,.18),vec3(2.6,.85,.16)*beat,max(uHeat,uCrack*.7)),k*clamp(.35+uCrack+uHeat,0.,1.)*step(rr,mix(9.,g*1.075+.02,step(0.,S))));
           if(uHeat>0.){ float fl=smoothstep(g*1.02,g+.9,rr)*step(0.,S)*max(step(S,6.4),max(step(72.,S),step(abs(vB.x),.16))); outgoingLight=mix(outgoingLight,mix(vec3(.95,.2,.08),vec3(1.75,.8,.22),smoothstep(.15,.95,fl))*(.8+.2*sin(uClock*7.-S*1.7)),fl*uHeat*.85); outgoingLight*=mix(vec3(1.),vec3(1.22,.98,.8),uHeat*.6); }
           // ribs, dark against the light they hold
           float d=(S-uSun)/2.1, L=exp(-d*d)*uGlow, rb=smoothstep(.1,.22,tw((S+.35*cos(an))/.62))*(.35+.65*smoothstep(3.1,1.2,abs(an-1.75)*1.9));
           vec3 fire=mix(vec3(1.5,.3,.05),vec3(3.4,2.2,.9),clamp(L*1.1-.15,0.,1.));
           outgoingLight=mix(outgoingLight,fire,clamp(L*1.7,0.,1.)*rb*body); outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.35,.95,.7)+vec3(.25,.08,.0),clamp(L*2.,0.,1.)*(1.-rb)*body); }
         outgoingLight=mix(outgoingLight,uFlashC,uFlash);`,
        );
  };
  mat.customProgramCacheKey = () => 'dragon';
  return u;
}

const V = () => new T.Vector3(),
  X = V(),
  Y = V(),
  Z = V(),
  A = V(),
  B = V(),
  C = V(),
  F = V(),
  U = V(),
  UP = V().set(0, 1, 0),
  m4 = new T.Matrix4();

export function dragonModel({ M, body, add, lit }) {
  const geo = unpack(boss.body),
    probe = add(geo),
    ink = probe.children[0].material,
    u = hide(M.mat);
  body.remove(probe);
  ink.color.set(0x3a2a3c);
  /* ---------- bones: all of them loose in the world, placed by hand ---------- */
  const rest = [];
  for (let i = 0; i < SPINE; i++) rest.push([0, 0, -i * STEP]);
  rest.push([0, 0, 0], JAW_AT);
  for (const s of [1, -1]) rest.push([HORN_AT[0] * s, HORN_AT[1], HORN_AT[2]]);
  for (const [x, y, z, l] of STRANDS) for (const s of [1, -1]) for (let i = 0; i < LOCKS; i++) rest.push([x * s, y + STRAND_UP, z - i * l]);
  for (const z of LEG_S)
    for (const s of [1, -1]) for (const x of [0, THIGH, THIGH + SHIN, THIGH + SHIN + 0.55]) rest.push([(LEG_X + x) * s, LEG_Y, -z]);
  const bones = rest.map(() => {
      const b = new T.Bone();
      b.matrixAutoUpdate = false;
      body.add(b);
      return b;
    }),
    skel = new T.Skeleton(
      bones,
      rest.map(([x, y, z]) => new T.Matrix4().makeTranslation(-x, -y, -z)),
    ),
    skin = new T.SkinnedMesh(geo, M.mat),
    line = new T.SkinnedMesh(geo, ink);
  if (bones.length !== BONES) throw new Error('dragon bones');
  for (const m of [skin, line]) {
    m.frustumCulled = false;
    body.add(m);
    m.bind(skel, new T.Matrix4());
  }
  skin.castShadow = true;
  body.matrixAutoUpdate = false;

  /* ---------- what burns in his head ---------- */
  const eyes = new Geo(),
    maw = new Geo();
  for (const s of [1, -1]) {
    const at = (x, y, z) => ({ p: [s * x, y, z], r: [0.1, s * 0.95, 0] });
    eyes.add(sph(0.2, 12), [0xff9a2a, 0xffe08a], { ...at(0.74, 0.5, 1.66), s: [1.7, 1.15, 0.75] });
    eyes.add(sph(0.12, 8), 0x2a0806, { ...at(0.83, 0.52, 1.74), s: [0.42, 1.55, 0.75] });
  }
  eyes.add(sph(0.1, 8), [0xe8561e, 0xffd070], { p: [0, 1.06, 1.23], r: [0.35, 0, 0], s: [1, 0.7, 1.5] });
  maw.add(sph(0.5, 10), [0xffe09a, 0xd8380e], { p: [0, -0.32, 1.3], s: [0.9, 0.42, 1.2] });
  maw.add(cone(0.24, 1.9, 6), [0xff7a50, 0xffc070], { p: [0, -0.38, 2.1], r: [Math.PI / 2 - 0.06, 0, 0], s: [1, 1, 0.35] });
  const eyeM = lit(eyes.build(), bones[HEAD]),
    mawM = lit(maw.build(), bones[HEAD]);

  /* ---------- state ---------- */
  const P = (M.P = new Float32Array(SPINE * 3)), // where every joint is
    W = new Float32Array(SPINE * 3), // where it was meant to be last frame
    D = new Float32Array(SPINE * 3), // how fast it goes
    N = new Float32Array(SPINE * 3), // which way his back points there
    Q = new Float32Array(SPINE * 3), // where it is meant to be
    tr = new Float32Array(ROOM * 3), // the track
    fine = new Float32Array((FINE + 1) * 4),
    hair = new Float32Array(6 * (LOCKS + 1) * 6),
    legs = Array.from({ length: 4 }, () => ({ w: 0, on: 0, x: 0, y: 0, z: 0, p: V(), n: V() }));
  for (let i = 0; i < SPINE; i++) N[i * 3 + 1] = 1;
  let count = 0,
    head = 0, // how far along the track he is, in metres from its start
    fresh = true,
    kick = 0,
    kickAt = 0;
  Object.assign(M, {
    h: 3.2,
    v: 0, // pace now
    pace: 0, // pace wanted
    neck: 0, // 0 to 1: the front of him is reared up
    neckTo: 0,
    neckK: 4,
    hx: 0, // where the head should be when it is
    hy: 5,
    hz: 0,
    hk: 4, // how fast it gets there
    fx: 0, // where he faces
    fy: 0,
    fz: 1,
    fk: 6,
    roll: 0,
    shape: null, // (s, out) => a place, instead of the track
    shapeW: 0,
    shapeTo: 0,
    shapeK: 3,
    warp: null, // (p, s) bends what the track gave
    jaw: 0,
    jawTo: 0,
    sunTo: 6,
    sunK: 1.5,
    glow: 1,
    horn: 0.34,
    hornTo: 0.34,
    heat: 0,
    heatTo: 0,
    crack: 0,
    legW: 0,
    legTo: 0,
    still: 0,
    claws: legs,
    gone: 0,
  });
  const cur = V(),
    dir = V().set(0, 0, 1);

  /* ---------- the track ---------- */
  const trackAt = (d, o) => {
    const f = clamp(d / CELL, 0, count - 1.001),
      i = f | 0,
      k = f - i,
      a = i * 3;
    o.set(lerp(tr[a], tr[a + 3], k), lerp(tr[a + 1], tr[a + 4], k), lerp(tr[a + 2], tr[a + 5], k));
    if (d < 0) o.y += d * 0.6; // beyond its beginning he hangs into the cloud
    return o;
  };
  M.left = () => Math.max(0, (count - 1) * CELL - head);
  // makes the way he lies now into the track, so that whatever comes next starts from here
  M.settle = () => {
    let n = 0;
    const last = V().set(1e9, 0, 0);
    // from the tail forward, evenly
    let carry = 0;
    for (let i = SPINE - 1; i > 0; i--) {
      A.fromArray(P, i * 3);
      B.fromArray(P, i * 3 - 3);
      A.y -= G[i] * 0.92;
      B.y -= G[i - 1] * 0.92;
      const l = A.distanceTo(B) || 0.001;
      let d = carry;
      for (; d < l && n < ROOM - 4; d += CELL) {
        last
          .copy(A)
          .lerp(B, d / l)
          .toArray(tr, n * 3);
        n++;
      }
      carry = d - l;
    }
    B.toArray(tr, n * 3);
    count = n + 1;
    head = n * CELL;
    M.neck = M.neckTo = 0;
    M.shape = M.warp = null;
    M.shapeW = M.shapeTo = 0;
    fresh = 'track';
  };
  // lay more track: he will follow these points [x, height of his belly, z]. Returns how long the way is
  M.go = (pts, pace) => {
    let n = Math.min(count, Math.floor(head / CELL) + 2);
    // forget what is far behind him
    const cut = Math.max(0, n - Math.ceil((LONG + 14) / CELL));
    if (cut) {
      tr.copyWithin(0, cut * 3, n * 3);
      n -= cut;
      head -= cut * CELL;
    }
    const a = Math.max(0, n - 7) * 3,
      e = (n - 1) * 3,
      c = new T.CatmullRomCurve3([V().fromArray(tr, a), V().fromArray(tr, e), ...pts.map((q) => V().set(...q))], false, 'centripetal'),
      m = pts.length + 1,
      from = V().fromArray(tr, e);
    let need = CELL;
    for (let i = 1; i <= m * 24; i++) {
      if (i <= 24) continue;
      c.getPoint(i / (m * 24), A);
      let l = A.distanceTo(from);
      while (l >= need && n < ROOM) {
        from.lerp(A, need / l).toArray(tr, n * 3);
        n++;
        l -= need;
      }
    }
    count = n;
    M.pace = pace;
    return M.left();
  };
  // put him somewhere at once: points from tail to head
  M.lay = (pts) => {
    V()
      .set(...pts[0])
      .toArray(tr, 0);
    V()
      .set(...pts[1])
      .toArray(tr, 3);
    tr[3] = lerp(tr[0], tr[3], 0.02);
    tr[4] = lerp(tr[1], tr[4], 0.02);
    tr[5] = lerp(tr[2], tr[5], 0.02);
    count = 2;
    head = CELL;
    M.go(pts.slice(1), 0);
    head = (count - 1) * CELL;
    M.v = 0;
    M.warp = M.shape = null;
    M.neck = M.neckTo = M.shapeW = M.shapeTo = 0;
    fresh = true;
  };
  M.trackHead = (o) => trackAt(head, o);
  M.snap = () => (fresh = true);
  M.at = (s, o = V()) => {
    const f = clamp(s / STEP, 0, SPINE - 1.001),
      i = f | 0,
      k = f - i,
      a = i * 3;
    return o.set(lerp(P[a], P[a + 3], k), lerp(P[a + 1], P[a + 4], k), lerp(P[a + 2], P[a + 5], k));
  };
  M.head = cur;
  M.dir = dir;
  M.mouth = (o) => o.copy(cur).addScaledVector(dir, 3.1);
  // a blow runs through him from where it landed
  M.struck = (x, z, v) => {
    let b = 1e9;
    for (let i = 0; i < SPINE; i++) {
      const d = (P[i * 3] - x) ** 2 + (P[i * 3 + 2] - z) ** 2 + P[i * 3 + 1] * 2;
      if (d < b) {
        b = d;
        kickAt = i;
      }
    }
    kick = v;
  };
  M.pose = (n) => M.onPose?.(n);

  /* ---------- every frame ---------- */
  // where each joint is meant to be
  const plan = (t) => {
    for (let i = 0; i < SPINE; i++) {
      const s = i * STEP;
      trackAt(head - s, A);
      M.warp?.(A, s);
      if (M.shapeW > 0 && M.shape) {
        M.shape(s, B);
        A.lerp(B, M.shapeW);
      }
      A.y += G[i] * 0.92;
      A.toArray(Q, i * 3);
    }
    // idle life: a slow wave down the length of him, strongest where he hangs free
    if (!M.still)
      for (let i = 1; i < SPINE - 1; i++) {
        const a = i * 3,
          x = Q[a + 3] - Q[a - 3],
          z = Q[a + 5] - Q[a - 1],
          l = Math.hypot(x, z) || 1,
          w = Math.sin(t * 1.5 - i * 0.62) * (Q[a + 1] < 2 && Q[a + 1] > 0 ? 0.16 : 0.42);
        Q[a] += (z / l) * w;
        Q[a + 2] -= (x / l) * w;
      }
    if (M.neck <= 0.001) return;
    // the front: from where he leaves the ground up to the head, with the slack thrown into an S
    const f = NECK / STEP,
      i0 = Math.ceil(f),
      b = i0 * 3,
      far = i0 * STEP;
    A.fromArray(Q, b);
    X.set(Q[b - 3] - Q[b + 3], Q[b - 2] - Q[b + 4], Q[b - 1] - Q[b + 5]).normalize();
    const d = Math.hypot(neckAt.x - A.x, neckAt.y - A.y, neckAt.z - A.z),
      k0 = Math.min(d * 0.42 + 1.5, 7),
      k1 = Math.min(d * 0.32 + 1, 5),
      slack = Math.sqrt(Math.max(0, 4 * d * (far - d - 0.8 - neckAt.y * 0.12))) / 6.6;
    B.copy(A).addScaledVector(X, k0);
    C.copy(neckAt).addScaledVector(dir, -k1);
    C.y += 0.5 + slack * 0.25;
    U.set(neckAt.z - A.z, 0, A.x - neckAt.x).normalize();
    let len = 0;
    for (let j = 0; j <= FINE; j++) {
      const v = j / FINE,
        w = 1 - v,
        c0 = w * w * w,
        c1 = 3 * w * w * v,
        c2 = 3 * w * v * v,
        c3 = v * v * v,
        wave = Math.sin(v * TAU + Math.sin(t * 0.8) * 0.5 * v * w * 4) * slack * smooth(0, 0.15, v) * smooth(1, 0.8, v),
        o = j * 4;
      fine[o] = A.x * c0 + B.x * c1 + C.x * c2 + neckAt.x * c3 + U.x * wave;
      fine[o + 1] = Math.max(0.75, A.y * c0 + B.y * c1 + C.y * c2 + neckAt.y * c3);
      fine[o + 2] = A.z * c0 + B.z * c1 + C.z * c2 + neckAt.z * c3 + U.z * wave;
      if (A.y < 0.5) fine[o + 1] = A.y * c0 + B.y * c1 + C.y * c2 + neckAt.y * c3;
      if (j) len += Math.hypot(fine[o] - fine[o - 4], fine[o + 1] - fine[o - 3], fine[o + 2] - fine[o - 2]);
      fine[o + 3] = len;
    }
    let j = FINE;
    for (let i = 0; i < i0; i++) {
      const want = len * (1 - i / i0);
      while (j > 1 && fine[(j - 1) * 4 + 3] > want) j--;
      const o = j * 4,
        k = clamp((want - fine[o - 1]) / (fine[o + 3] - fine[o - 1] || 1), 0, 1);
      for (let a = 0; a < 3; a++) Q[i * 3 + a] = lerp(Q[i * 3 + a], lerp(fine[o - 4 + a], fine[o + a], k), M.neck);
    }
  };
  const neckAt = V(),
    neckV = V();

  const put = (i, x, y, z, o, sx = 1, sy = sx, sz = 1) => {
    m4.makeBasis(x, y, z);
    m4.elements[12] = o.x;
    m4.elements[13] = o.y;
    m4.elements[14] = o.z;
    const e = m4.elements;
    e[0] *= sx;
    e[1] *= sx;
    e[2] *= sx;
    e[4] *= sy;
    e[5] *= sy;
    e[6] *= sy;
    e[8] *= sz;
    e[9] *= sz;
    e[10] *= sz;
    bones[i].matrix.copy(m4);
    bones[i].matrixWorldNeedsUpdate = true;
  };

  M.update = (t, dt) => {
    // he lives in the world, wherever the game has put his root
    M.root.updateMatrix();
    body.matrix.copy(M.root.matrix).invert();
    body.matrixWorldNeedsUpdate = true;
    dt = Math.min(dt, 0.05);
    M.neck = M.neckTo > M.neck ? Math.min(1, M.neck + dt * M.neckK * 0.5) : Math.max(0, M.neck - dt * M.neckK * 0.5);
    M.shapeW = M.shapeTo > M.shapeW ? Math.min(1, M.shapeW + dt * M.shapeK) : Math.max(0, M.shapeW - dt * M.shapeK);
    M.jaw = damp(M.jaw, M.jawTo, 14, dt);
    M.horn = damp(M.horn, M.hornTo, 2.6, dt);
    M.heat = damp(M.heat, M.heatTo, 2.2, dt);
    M.legW = damp(M.legW, M.legTo, 2.6, dt);
    u.uSun.value = damp(u.uSun.value, M.sunTo, M.sunK, dt);
    u.uGlow.value = damp(u.uGlow.value, M.glow * (0.9 + 0.1 * Math.sin(t * 5)), 6, dt);
    u.uHeat.value = M.heat;
    u.uCrack.value = damp(u.uCrack.value, M.crack, 4, dt);
    u.uClock.value = t;
    // along the track, braking at the end of it
    const left = M.left();
    M.v = damp(M.v, M.pace, 3.5, dt);
    head += Math.min(left, Math.min(M.v, Math.sqrt(left * 70) + 0.4) * dt);
    if (left < 0.01) M.v = Math.min(M.v, 1);

    // the head has a spring of its own
    const steps = dt > 0.02 ? 2 : 1,
      h = dt / steps;
    if (fresh === true || M.neck <= 0) {
      neckAt.fromArray(fresh === true ? Q : P, 0);
      if (fresh !== true) neckV.fromArray(D, 0);
      else neckV.set(0, 0, 0);
    }
    F.set(M.fx, M.fy, M.fz).normalize();
    dir.lerp(F, 1 - Math.exp(-M.fk * dt * (M.neck > 0 ? M.neck : 0))).normalize();
    if (M.neck > 0)
      for (let q = 0; q < steps; q++) {
        const k = M.hk * M.hk,
          c = 1.75 * M.hk;
        neckV.x += (k * (M.hx - neckAt.x) - c * neckV.x) * h;
        neckV.y += (k * (M.hy - neckAt.y) - c * neckV.y) * h;
        neckV.z += (k * (M.hz - neckAt.z) - c * neckV.z) * h;
        neckAt.addScaledVector(neckV, h);
      }
    plan(t);
    if (fresh === true) {
      P.set(Q);
      W.set(Q);
      D.fill(0);
      neckAt.fromArray(Q, 0);
    } else if (fresh === 'track') W.set(Q);
    const wasFresh = fresh === true;
    fresh = false;
    if (dt > 1e-5)
      for (let i = 0; i < SPINE; i++) {
        const w = lerp(26, 9.5, smooth(0, 22, i)) + (M.shapeW > 0.5 ? 2 : 0),
          k = w * w,
          c = 1.25 * w;
        for (let a = i * 3; a < i * 3 + 3; a++) {
          const tv = clamp((Q[a] - W[a]) / dt, -70, 70);
          let v = D[a],
            p = P[a];
          for (let q = 0; q < steps; q++) {
            v += (k * (lerp(W[a], Q[a], (q + 1) / steps) - p) + c * (tv * 0.92 - v)) * h;
            p += v * h;
          }
          D[a] = v;
          P[a] = p;
          W[a] = Q[a];
        }
      }
    if (kick > 0.01) {
      // a shudder that leaves the wound in both directions
      for (let i = Math.max(1, kickAt - 5); i < Math.min(SPINE, kickAt + 6); i++)
        D[i * 3 + 1] += kick * 5 * Math.cos((i - kickAt) * 1.1) * Math.exp(-Math.abs(i - kickAt) * 0.35);
      kick = 0;
    }

    /* ---------- bones of the spine ---------- */
    const passes = wasFresh ? 14 : 1;
    for (let q = 0; q < passes; q++)
      for (let i = SPINE - 1; i >= 0; i--) {
        const a = i * 3,
          f = Math.max(0, i - 1) * 3,
          b = Math.min(SPINE - 1, i + 1) * 3;
        Z.set(P[f] - P[b], P[f + 1] - P[b + 1], P[f + 2] - P[b + 2]).normalize();
        Y.set(N[a] * 2 + N[f] + N[b], N[a + 1] * 2 + N[f + 1] + N[b + 1], N[a + 2] * 2 + N[f + 2] + N[b + 2]).multiplyScalar(0.25);
        Y.y += 0.25 * (1 - Z.y * Z.y) * (wasFresh ? 1 : Math.min(1, dt * 30));
        if (i < 9 && M.neck > 0) Y.addScaledVector(U.copy(UP).addScaledVector(dir, -0.4), 0.12 * M.neck);
        Y.addScaledVector(Z, -Y.dot(Z)).normalize();
        Y.toArray(N, a);
        if (q < passes - 1) continue;
        X.crossVectors(Y, Z);
        const s = i * STEP,
          e = (s - u.uSun.value) / 1.7,
          fat = 1 + 0.025 * Math.sin(t * 2.1 - i * 0.5) + 0.24 * Math.exp(-e * e) * Math.min(1.2, u.uGlow.value);
        A.fromArray(P, a);
        // stretch each joint over the gap it has to cover
        put(i, X, Y, Z, A, fat, fat, 1);
      }

    /* ---------- the head ---------- */
    cur.fromArray(P, 0);
    Z.set(P[0] - P[3], P[1] - P[4], P[2] - P[5]).normalize();
    if (M.neck > 0) Z.lerp(dir, M.neck).normalize();
    else dir.lerp(Z, 1 - Math.exp(-12 * dt)).normalize();
    if (wasFresh) dir.copy(Z);
    Z.copy(dir);
    Y.fromArray(N, 0).lerp(UP, 0.7);
    Y.addScaledVector(Z, -Y.dot(Z)).normalize();
    X.crossVectors(Y, Z);
    if (M.roll) {
      const c = Math.cos(M.roll),
        s = Math.sin(M.roll);
      F.copy(X);
      X.multiplyScalar(c).addScaledVector(Y, s);
      Y.multiplyScalar(c).addScaledVector(F, -s);
    }
    put(HEAD, X, Y, Z, cur);
    const local = (x, y, z, o) => o.copy(cur).addScaledVector(X, x).addScaledVector(Y, y).addScaledVector(Z, z);
    {
      const j = M.jaw * 0.62 + 0.03 * Math.sin(t * 2.1),
        c = Math.cos(j),
        s = Math.sin(j);
      local(...JAW_AT, A);
      B.copy(Y).multiplyScalar(c).addScaledVector(Z, s);
      C.copy(Z).multiplyScalar(c).addScaledVector(Y, -s);
      put(JAW, X, B, C, A);
      mawM.scale.setScalar(0.3 + 0.7 * smooth(0.05, 0.4, M.jaw));
      const q = clamp(M.horn, 0.02, 1.15);
      for (let i = 0; i < 2; i++) put(HORN + i, X, Y, Z, local(HORN_AT[0] * (i ? -1 : 1), HORN_AT[1], HORN_AT[2], A), q, q, q);
      const blink = Math.sin(t * 0.7) > 0.992 ? 0.1 : 1;
      eyeM.scale.y = blink;
      eyeM.position.y = (1 - blink) * 0.45;
    }
    // whiskers and long locks: little ropes in the wind of his own passing
    for (let k = 0; k < 6; k++) {
      const S = STRANDS[k >> 1],
        side = k & 1 ? -1 : 1,
        w = k < 2,
        o = k * (LOCKS + 1) * 6;
      local(S[0] * side, S[1], S[2], A);
      F.copy(X).multiplyScalar(side * (w ? 0.9 : 0.35)).addScaledVector(Y, w ? 0.28 : 0.3).addScaledVector(Z, w ? -0.25 : -0.9).normalize(); // prettier-ignore
      const jump = wasFresh || dt < 1e-5 || Math.abs(A.x - hair[o]) + Math.abs(A.y - hair[o + 1]) + Math.abs(A.z - hair[o + 2]) > 9,
        drag = jump ? 0 : 0.05 / dt;
      // the air it is dragged through
      C.set(hair[o] - A.x, hair[o + 1] - A.y, hair[o + 2] - A.z)
        .multiplyScalar(drag)
        .clampLength(0, 1.6);
      A.toArray(hair, o);
      for (let i = 1; i <= LOCKS; i++) {
        const q = o + i * 6,
          sw = Math.sin(t * 2 - i * 0.8 + k * 1.7) * 0.16;
        // each link carries on the way the one before it goes, drooping a little, and is slower to turn
        F.addScaledVector(C, 0.35 * i);
        F.y -= (w ? 0.14 : 0.1) - sw;
        F.x += sw * 0.7;
        F.normalize();
        B.fromArray(hair, q + 3);
        if (jump) B.copy(F);
        else B.lerp(F, 1 - Math.exp(-(15 / i + 2) * dt)).normalize();
        B.toArray(hair, q + 3);
        for (let a = 0; a < 3; a++) hair[q + a] = hair[q - 6 + a] + B.getComponent(a) * S[3];
        F.copy(B);
      }
      for (let i = 0; i < LOCKS; i++) {
        const q = o + i * 6;
        C.set(hair[q] - hair[q + 6], hair[q + 1] - hair[q + 7], hair[q + 2] - hair[q + 8]).normalize();
        B.copy(Y).addScaledVector(C, -Y.dot(C)).normalize();
        U.crossVectors(B, C);
        A.set(hair[q], hair[q + 1], hair[q + 2]);
        put(HAIR + k * LOCKS + i, U, B, C, A);
      }
    }
    walk(t, dt);
    body.updateMatrixWorld?.(true);
  };

  /* ---------- legs: shoulder to claw, the elbow finds itself ---------- */
  const T1 = V(),
    T2 = V(),
    T3 = V(),
    PX = V(),
    PY = V(),
    PZ = V(),
    E = V(),
    limb = (i, a, b, side, len, hint, sc) => {
      // modelled along +x on his left, -x on his right
      X.subVectors(b, a);
      const l = X.length() || 1;
      X.multiplyScalar(side / l);
      Y.copy(hint).addScaledVector(X, -hint.dot(X)).normalize();
      Z.crossVectors(X, Y);
      put(i, X, Y, Z, a, (l / len) * 1, sc, sc);
    };
  const walk = (t, dt) => {
    for (let q = 0; q < 4; q++) {
      const L = legs[q],
        side = q & 1 ? -1 : 1,
        s = LEG_S[q >> 1],
        b = LEG + q * 4,
        sc = M.legW;
      if (sc < 0.02) {
        for (let i = 0; i < 4; i++) {
          bones[b + i].matrix.makeScale(0, 0, 0).setPosition(M.at(s, T1));
          bones[b + i].matrixWorldNeedsUpdate = true;
        }
        continue;
      }
      const n = Math.round(s / STEP) * 3;
      M.at(s, T1);
      PZ.set(P[n - 3] - P[n + 3], P[n - 2] - P[n + 4], P[n - 1] - P[n + 5]).normalize();
      PY.fromArray(N, n);
      PX.crossVectors(PY, PZ);
      T1.addScaledVector(PX, side * LEG_X * 0.9).addScaledVector(PY, LEG_Y);
      // swimming through the air, unless it has something to hold
      const w = t * 2.4 + q * 1.9;
      T3.copy(T1)
        .addScaledVector(PX, side * (1.7 + Math.sin(w) * 0.4))
        .addScaledVector(PZ, -1.6 + Math.cos(w) * 1.0)
        .addScaledVector(PY, -1.4 + Math.sin(w + 1) * 0.5);
      if (T1.y > 0 && Math.hypot(T3.x, T3.z) >= 0) T3.y = Math.max(T3.y, T1.y > 0.5 && T1.y < 4 ? 0.35 : -99);
      L.w = damp(L.w, L.on, L.on ? 16 : 7, dt);
      T2.set(L.x, L.y, L.z);
      T3.lerp(T2, L.w);
      if (jumpy) L.p.copy(T3);
      else L.p.lerp(T3, 1 - Math.exp(-(L.on ? 30 : 9) * dt));
      const reach = (THIGH + SHIN) * sc;
      T2.subVectors(L.p, T1);
      const d = Math.max(0.6, T2.length()),
        st = Math.max(1, d / (reach * 0.97)), // he can stretch, a little
        a = THIGH * sc * st,
        c = SHIN * sc * st,
        co = clamp((a * a + d * d - c * c) / (2 * a * d), -1, 1);
      T2.divideScalar(d);
      E.set(0, 0.9, 0)
        .addScaledVector(PX, side * 0.6)
        .addScaledVector(PZ, -0.7);
      E.addScaledVector(T2, -E.dot(T2)).normalize();
      E.multiplyScalar(Math.sqrt(1 - co * co) * a)
        .addScaledVector(T2, co * a)
        .add(T1);
      L.n.copy(UP).addScaledVector(PZ, -0.2);
      limb(b, T1, E, side, THIGH, L.n, sc);
      limb(b + 1, E, L.p, side, SHIN, L.n, sc);
      // the hand lies along the ground, pointing the way the arm goes
      T2.subVectors(L.p, E).setY(0).addScaledVector(PZ, 0.8);
      T2.y = -0.25 * L.w - (1 - L.w) * 0.9;
      T3.copy(L.p).add(T2.normalize());
      limb(b + 2, L.p, T3, side, 1 / Math.max(0.05, sc * 1.25), UP, sc * 1.25);
      A.copy(L.p).addScaledVector(T2, 0.55 * sc * 1.25);
      T2.y -= 0.35 * (1 - L.w);
      T3.copy(A).add(T2.normalize());
      limb(b + 3, A, T3, side, 1 / Math.max(0.05, sc * 1.25), UP, sc * 1.25);
    }
    jumpy = false;
  };
  let jumpy = true;

  /* ---------- the end: a dragon, for a moment, straight up ---------- */
  M.ascend = (x, z, lift) => (s, o) => {
    const y = 15 + lift - s * 0.62,
      a = s * 0.21 + 0.4,
      r = 1 + smooth(4, 30, s) * 3.4;
    o.set(x + Math.sin(a) * r - 0.4, y, z + Math.cos(a) * r);
    if (y < -1) o.y = y * 1.6;
    if (s < 7) {
      // he looks down at you
      const k = (7 - s) ** 2;
      o.z += k * 0.085;
      o.y -= k * 0.11;
    }
    return o;
  };
  // the shape that shatters
  M.bake = () => {
    M.lay([[0, -60, 0], [0, -30, 0], [0, 10, 0]]); // prettier-ignore
    M.still = 1;
    M.shape = M.ascend(0, 0, 0);
    M.shapeW = M.shapeTo = 1;
    M.hornTo = M.legTo = 1;
    M.heatTo = 1;
    M.crack = 1;
    for (let i = 0; i < 90; i++) {
      if (i < 2) fresh = true;
      M.update(i * 0.05, 0.05);
    }
    M.root.updateMatrixWorld(true);
    skel.update();
    const g = geo.clone(),
      p = g.attributes.position,
      v = V();
    for (let i = 0; i < p.count; i++) {
      skin.applyBoneTransform(i, v.fromBufferAttribute(p, i));
      p.setXYZ(i, v.x, v.y, v.z);
    }
    const o = g.toNonIndexed();
    o.computeVertexNormals();
    // only what stands above the floor
    const keep = [],
      y = o.attributes.position;
    for (let i = 0; i < y.count; i += 3) if (y.getY(i) > -0.6) keep.push(i, i + 1, i + 2);
    o.setIndex(keep);
    return new Map([[skin, o]]);
  };
  M.pieces = 60;
  M.drop = () => skel.dispose();
  M.lay([[0, -60, 0], [0, -30, 0], [0, 0, 0]]); // prettier-ignore
  M.update(0, 0);
}
