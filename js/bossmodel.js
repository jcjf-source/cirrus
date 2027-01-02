// Aurelienne, the Kindly Light. One skinned porcelain body (tools/boss.mjs) that is posed rather than animated:
// the fight names a pose, the arms find their own elbows, and everything eases there.
import { T, Geo, TAU, clamp, lerp, damp, sph, cone, box } from './gfx.js';
import { unpack } from './mesh.js';
import { PAINT, PORCELAIN, sheet } from './painted.js';
import boss from './mesh/boss.js';
import under from './mesh/boss_unmasked.js';
import { EYES, FIRST, WING } from './saint_eyes.js';

// name, parent, where it sits in the sculpture (her left; the right is mirrored)
const BONES = [
  ['root', -1, 0, 0, 0],
  ['hem', 0, 0, 2.1, 0],
  ['chest', 0, 0, 2.8, 0],
  ['head', 2, 0, 4.02, 0],
  ['hair', 3, 0, 4.1, -0.12],
];
const pairs = (n, p, x, y, z) => {
  BONES.push([n + 'L', p, x, y, z], [n + 'R', p < 5 ? p : p + 1, -x, y, z]);
};
// her arms are sculpted straight out to the sides
const SHOULDER = [0.5, 3.68],
  UPPER = 0.62,
  FORE = 0.6,
  AT_HAND = SHOULDER[0] + UPPER + FORE;
pairs('mask', 3, 0, 4.4, 0.08); // 5
pairs('upper', 2, ...SHOULDER, 0); // 7
pairs('fore', 7, SHOULDER[0] + UPPER, SHOULDER[1], 0); // 9
pairs('hand', 9, AT_HAND, SHOULDER[1], 0); // 11
pairs('finger', 11, AT_HAND + 0.2, SHOULDER[1], 0); // 13
pairs('robe', 0, 0.11, 2.4, 0.27); // 15: the panel in front, in two halves hung like doors
WING.forEach(([x, y, z], i) => pairs('wing' + i, 2, x, y, z)); // 17
WING.forEach(([x, y, z, s], i) => pairs('tip' + i, 17 + i * 2, x + 1.1 * s, y + 0.42 * s, z)); // 23
pairs('nail', 13, AT_HAND + 0.29, SHOULDER[1], 0); // 29: the fingers past the first joint
EYES.forEach(({ wing, tip, at }, i) => pairs('eye' + i, (tip ? 23 : 17) + wing * 2, ...at)); // FIRST: shut until the mask breaks

/* ---------- poses ----------
   Written for longer arms than hers; arm() fits them.
   For each hand: where it goes (out, up, forward), where the fingers point, where the palm faces, how far the fingers curl.
   For each wing, lowest first: lift, reach forward, bend. Then the body. */
const REST = {
  h: [1.4, 2.6, 0.7],
  f: [0.55, -0.5, 0.55],
  p: [-0.05, 0.5, 0.85],
  c: 0.12,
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
  // everything drawn back, for all her eyes to look out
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
    robe: 0.5,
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
    h: [0.3, 4.12, 0.55],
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
    r: { h: [0.27, 3.85, 0.55], f: [-0.3, 0.9, 0.1], p: [-0.2, 0, -1], c: 0.4 },
    w: [
      [-1.1, 0.3, 0.3],
      [-0.8, 0.35, 0.4],
      [-0.45, 0.3, 0.35],
    ],
    lean: 0.34,
    nod: 0.05,
    tilt: 0.2,
    y: -0.45,
    robe: 0.4,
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

// the painting she is made from, and porcelain that repeats (tools/saint.py). They have to be here before she is
const SKIN = 'art/boss/aurelienne.webp',
  EYE = 'art/boss/aurelienne-eye.webp',
  FIRE = 'art/boss/porcelain-fire.webp'; // the cracks in the porcelain, for the light to come through
export const painted = () => Promise.all([sheet(SKIN), sheet(PORCELAIN, 1), sheet(EYE), sheet(FIRE, 1)]);

// carries the painting, the cracks and the embers into the shared material
function crackle(mat) {
  const u = mat.userData.u;
  u.uArt = { value: sheet.now(SKIN) };
  u.uWeb = { value: sheet.now(PORCELAIN) };
  u.uFire = { value: sheet.now(FIRE) };
  u.uBeat = { value: 0 };
  u.uCrack = { value: 0 };
  u.uEmber = { value: 0 };
  const base = mat.onBeforeCompile;
  mat.onBeforeCompile = (s) => {
    base(s);
    s.vertexShader = PAINT.vs + s.vertexShader.replace('#include <begin_vertex>', PAINT.vsMain);
    s.fragmentShader =
      PAINT.fs +
      `uniform float uCrack,uEmber,uBeat; uniform sampler2D uFire;\n` +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `${PAINT.lay}
          #include <roughnessmap_fragment>
          if(vB.y>3.6&&vB.y<4.8&&abs(vB.x)<.42) roughnessFactor=mix(max(roughnessFactor,.78),roughnessFactor,max(max(laid,plate),smoothstep(.03,.08,dot(diffuseColor.rgb,vec3(.33))))); // her hair takes little of the sky
          gH+=vec2(dFdx(high),dFdy(high))*laid*.02;`,
        )
        .replace(
        'outgoingLight=mix(outgoingLight,FLASH,uFlash);',
        `if(uCrack>0.){
           // her cracks are the ones in the porcelain and in the painting. They light up from the face outwards, and breathe
           float reach=smoothstep(0.,.7,uCrack*4.6-length((vB-vec3(0.,4.35,.16))*vec3(1.,.9,1.))), beat=.72+.28*sin(uBeat*2.1-length(vB-vec3(0.,4.35,0.))*1.9);
           vec3 n=pow(abs(vBn)+.01,vec3(6.)); n/=n.x+n.y+n.z; vec3 q=vB*.78;
           float f=(texture2D(uFire,q.xy).r*n.z+texture2D(uFire,q.zy+.37).r*n.x+texture2D(uFire,q.xz+.61).r*n.y)*(1.-laid)*smoothstep(.5,1.,vPaint.w);
           float gilt=smoothstep(.4,.62,(art.r-art.b)/max(art.r,.001))*smoothstep(.05,.2,high)*laid;
           f=max(f,gilt*smoothstep(.3,.9,vPaint.w)*(1.-.75*step(4.05,vB.y)*step(abs(vB.x),.3)))*reach; // her lips and the sides of her jaw are only gilded
           vec3 hot=vec3(2.6,.62,.06)*smoothstep(.4,.9,f)+vec3(.85,.1,.006)*f*f;
           if(uEmber>0.){
             float drift=.5+.5*sin(vB.x*5.+vB.y*3.7+uBeat*.9)*sin(vB.y*6.1-vB.x*2.3-uBeat*1.3);
             // the gold leaf in her feathers smoulders, most at the tips
             float plume=step(.63,vPaint.x)*laid, far=smoothstep(.12,.35,vPaint.y-.357*step(.357,vPaint.y));
             hot+=vec3(1.9,.46,.05)*gilt*plume*far*(.25+.75*drift)*uEmber;
             // and the rags of her skirt burn upwards from the hem
             float rag=(1.-laid)*step(vPaint.w,.01)*(1.-plate), low2=vB.y+.16*sin(vB.x*11.+vB.z*7.)+.07*sin(vB.x*29.-vB.z*17.);
             float y=low2-.62; hot+=rag*uEmber*(vec3(1.5,.4,.05)*exp(-y*y*900.)*(.5+.5*drift)+vec3(.35,.05,.004)*smoothstep(.5,-.1,y)*(.4+.6*drift));
             outgoingLight*=1.-.75*rag*uEmber*smoothstep(.03,-.12,y);
           }
           outgoingLight+=hot*beat;
         }
         outgoingLight=mix(outgoingLight,FLASH,uFlash);`,
      );
  };
  mat.customProgramCacheKey = () => 'boss';
  return u;
}

// What looks out of her, and what is molten: paint is a place on the eye, which eye, and 1 for an eye or 0 for fire (tools/unmasked.mjs)
function burning(shared) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.16, metalness: 0, side: T.DoubleSide }),
    u = { uEye: { value: sheet.now(EYE) }, uGaze: { value: new T.Vector2() }, uOpen: { value: 0 }, uWide: { value: 0 }, uBeat: shared.uBeat, uFlash: shared.uFlash, uFlashC: shared.uFlashC };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec4 paint; varying vec4 vPaint;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPaint=paint;');
    s.fragmentShader =
      'varying vec4 vPaint; uniform sampler2D uEye; uniform vec2 uGaze; uniform float uOpen,uWide,uBeat,uFlash; uniform vec3 uFlashC; vec3 blaze;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `float id=floor(vPaint.z*32.+.5); vec2 e=vPaint.xy*2.-1.;
          if(vPaint.w>.5){
            // the small ones are restless, the great one only watches
            float small=step(.5,id), k=floor(uBeat*.8+id*.37), dart=fract(sin(k*12.9898+id*78.233)*43758.5453)-.5;
            vec2 d=(e-uGaze-vec2(dart*.22,0.)*small)/mix(1.02,1.16,small);
            vec3 c=texture2D(uEye,clamp(d*.5+.5,0.,1.)).rgb; float r=length(d);
            float slit=(.085+.05*uWide)*sqrt(max(0.,1.-pow2(d.y/.43))), pupil=smoothstep(slit+.02,slit-.01,abs(d.x))*step(abs(d.y),.43);
            // lids: they part as she wakes, and now and then one blinks
            float wink=fract(uBeat*.11+id*.317+.5), open=clamp(uOpen*2.2-id*.05*small,0.,1.)*(1.-.95*smoothstep(.02,0.,abs(wink-.5)-.012));
            float lid=max(e.y/(.66*open+.001),-e.y/(.56*open+.001))-sqrt(max(0.,1.-e.x*e.x*.8)), shut=smoothstep(-.02,.02,lid);
            float shade=smoothstep(.02,-.5,lid)*.75+.25;
            c*=1.-.98*pupil; diffuseColor.rgb=mix(c*shade,vec3(.17,.09,.03),shut);
            blaze=c*mix(.08,mix(2.2,1.3,small),smoothstep(.52,.44,r))*(1.-shut)*(.9+.1*sin(uBeat*3.+id));
            // shut, there is a line of light between the lids
            float seam=e.y+.12-.16*e.x*e.x; blaze+=vec3(1.7,.42,.04)*exp(-seam*seam*1600.)*shut*(1.-open)*(1.-e.x*e.x); diffuseColor.rgb*=mix(1.,1.-.6*exp(-seam*seam*90.),shut*(1.-open));
          } else { blaze=vColor*(1.05+.45*sin(uBeat*2.3+vViewPosition.y*9.)); diffuseColor.rgb=vec3(.02,.008,.004); }`,
        )
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n if(vPaint.w<.5) roughnessFactor=.7;')
        .replace('#include <opaque_fragment>', 'if(vPaint.w<.5){ float to=abs(dot(normal,normalize(vViewPosition))); blaze*=mix(vec3(.4,.16,.1),vec3(1.05),to*to); } // white-hot down the middle, red at its edges\noutgoingLight=mix(outgoingLight+blaze,uFlashC,uFlash*.7);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'boss-fire';
  m.userData.u = u;
  return m;
}

function lamps() {
  // what burns behind her head while she is whole
  const sun = new Geo(),
    ring = new Geo(),
    beads = new Geo();
  const rim = (r, w, n) => new T.TorusGeometry(r, w, 3, n);
  sun.add(rim(1.0, 0.009, 40), 0xb8701c).add(rim(0.5, 0.008, 28), 0xb8701c);
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU;
    sun.add(cone(0.028, 0.34, 3), [0x8a4c10, 0xd8a050], { p: [Math.sin(a) * 1.33, Math.cos(a) * 1.33, 0], r: [0, 0, -a], s: [1, 1, 0.5] });
  }
  ring.add(rim(0.76, 0.01, 28), 0x9a5c18);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ring.add(sph(i % 3 ? 0.022 : 0.042, 5), 0xf0c070, { p: [Math.sin(a) * 0.76, Math.cos(a) * 0.76, 0] });
    ring.add(box(0.014, 0.16, 0.014), 0xc06a12, { p: [Math.sin(a) * 0.6, Math.cos(a) * 0.6, 0], r: [0, 0, -a] });
  }
  beads.add(rim(1.5, 0.01, 40), 0x7a400c);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    beads.add(cone(0.07, 0.26, 3), 0xe8a03a, { p: [Math.sin(a) * 1.5, Math.cos(a) * 1.5, 0], r: [0, 0, -a], s: [1, 1, 0.4] });
    beads.add(cone(0.07, 0.2, 3), 0xe8a03a, { p: [Math.sin(a) * 1.36, Math.cos(a) * 1.36, 0], r: [0, 0, Math.PI - a], s: [1, 1, 0.4] });
  }
  return { sun, ring, beads };
}

// How much of each wing's eyes there is room for, 0 to 1: none where a fold of the wing lays one on her body or across her face.
// Measured from her chest, through the wing's two joints
function lidsClear(bones) {
  const v = new T.Vector3(),
    near = (a, b, x) => ((x = clamp((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x));
  return (i) => {
    const lid = bones[FIRST + i];
    v.copy(lid.position);
    for (let b = lid.parent; b !== bones[2]; b = b.parent) v.applyQuaternion(b.quaternion).add(b.position);
    const { w } = EYES[i >> 1],
      x = Math.abs(v.x) - w,
      head = v.y > 1.15;
    return 1 - near(head ? -0.3 : -0.25, head ? -0.05 : 0.05, v.z) * (1 - (head ? near(0.2, 0.34, x) : near(0.45, 0.62, x)));
  };
}

// out quickly, a little too far, and back
const grow = (v) => ((v = clamp(v, 0, 1)), Math.max(0.001, 1 + 2.4 * (v - 1) ** 3 + 1.4 * (v - 1) ** 2));

const X = new T.Vector3(),
  Y = new T.Vector3(),
  Z = new T.Vector3(),
  A = new T.Vector3(),
  E = new T.Vector3(),
  H = new T.Vector3(),
  m4 = new T.Matrix4(),
  q0 = new T.Quaternion();

export function bossModel({ M, body, add, lit }) {
  const geo = unpack(boss.body),
    u = crackle(M.mat);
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
    trim = new T.SkinnedMesh(unpack(boss.trim), M.mat);
  for (const m of [skin, trim]) {
    m.frustumCulled = false;
    body.add(m);
    m.bind(skel, skin.matrixWorld);
  }
  skin.castShadow = true; // no plain copy for her: it closes the light between her feathers
  const [root, hem, chest, head, hair, mL, mR] = bones,
    L = lamps(),
    lamp = (k, on, x, y, z) => {
      const m = lit(L[k].build(), on);
      m.position.set(x, y, z);
      return m;
    },
    halos = new T.Group();
  head.add(halos);
  halos.position.set(0, 0.52, -0.3);
  const sun = lamp('sun', halos, 0, 0, 0),
    ring = lamp('ring', halos, 0, 0, 0.06),
    beads = lamp('beads', halos, 0, 0, -0.08),
    wheel = add(unpack(boss.wheel), halos); // cast in tools/boss.mjs
  // what the mask hides: it is all here from the start, and seen once that breaks
  const fire = burning(u),
    see = fire.userData.u,
    lurk = [],
    hide = (m) => (lurk.push(m), (m.visible = false), m),
    bare = (k, mat) => {
      const m = new T.SkinnedMesh(unpack(under[k]), mat);
      m.frustumCulled = false;
      body.add(m);
      m.bind(skel, skin.matrixWorld);
      return hide(m);
    },
    pair = (gold, hot, on) => {
      const m = hide(add(unpack(under[gold]), on));
      m.add(new T.Mesh(unpack(under[hot]), fire));
      return m;
    };
  bare('face', M.mat); // no shadow of its own: it lies inside her hair's and her wings'
  bare('fire', fire);
  const watch = pair('watch', 'watchFire', wheel),
    hoopA = pair('ringA', 'fireA', halos),
    hoopB = pair('ringB', 'fireB', halos),
    clear = lidsClear(bones),
    lids = bones.slice(FIRST);
  watch.castShadow = hoopB.castShadow = false;
  for (const b of lids) b.scale.setScalar(0.001);

  const cur = POSE.rest[0].v.slice();
  let want = POSE.rest[0],
    crack = 0,
    ember = 0,
    wake = 0,
    sway = 0;
  M.h = 6;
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
    A.set(s * SHOULDER[0], SHOULDER[1], 0);
    H.set(s * cur[o] * 0.8 + Math.sin(tm * 47 + i) * sh, SHOULDER[1] + (cur[o + 1] - 3.62) * 0.8 + Math.sin(tm * 1.7 + i) * 0.04 + Math.sin(tm * 53) * sh, cur[o + 2] * 0.85); // fitted to the length of her arms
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
    bones[29 + i].rotation.z = -s * Math.max(0, cur[o + 9]) * 1.1;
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
        jerk = 1 - Math.exp(-q * 40), // they are well clear of her real face before anybody sees two
        fall = q * 0.5 - q * q * 6.5;
      for (const [b, s] of [
        [mL, 1],
        [mR, -1],
      ]) {
        b.position.set(b.userData.p.x + s * (q * 1.5 + jerk * 0.2), b.userData.p.y + fall, b.userData.p.z + q * 0.7 + jerk * 0.2);
        b.rotation.set(q * 2.4, s * q * 1.8, -s * q * 2.6);
        b.scale.setScalar(q >= 1 ? 0.0001 : 1);
      }
      ember = damp(ember, 1, 1.6, dt);
      wake = Math.min(1, wake + dt / 1.9);
      for (const m of lurk) m.visible = true;
      sun.visible = ring.visible = beads.visible = false; // the hoops take their place
      // the eyes push out between her feathers, those nearest her back first
      // and shut again wherever a wing folds them against her
      lids.forEach((b, i) => b.scale.setScalar(Math.max(0.001, grow(wake * 2.6 - 0.35 - (i >> 1) * 0.13) * clear(i))));
      watch.scale.setScalar(grow(wake * 1.9 - 0.05));
      see.uOpen.value = clamp(wake * 1.5 - 0.15, 0, 1);
      see.uWide.value = cur[AT.shiver] * 1.5 + 0.35 * Math.sin(t * 0.7);
      see.uGaze.value.set(clamp(M.look, -0.8, 0.8) * 0.28, -0.05 - cur[AT.nod] * 0.05);
      // two hoops lean and wander about the wheel, one against the other. They lean back from her face
      const s = grow(wake * 1.8 - 0.05);
      hoopA.scale.setScalar(s);
      hoopB.scale.setScalar(s);
      hoopA.rotation.set(0.3 + 0.1 * Math.sin(t * 0.5), 0.2 * Math.sin(t * 0.37), t * 0.16);
      hoopB.rotation.set(0.42 + 0.1 * Math.sin(t * 0.43 + 2), 0.34 * Math.cos(t * 0.31), -t * 0.27);
    }
    u.uBeat.value = t % 1000;
    u.uEmber.value = ember;
    const rb = cur[AT.robe] + br * ember * (0.16 + Math.sin(t * 1.4) * 0.05);
    bones[15].rotation.y = Math.min(1.9, rb);
    bones[16].rotation.y = -Math.min(1.9, rb);
    const f = M.fall,
      hs = cur[AT.halo] * 0.62;
    halos.position.set(0, 0.52 - f * f * 4.4, -0.3 - f * 0.7);
    halos.rotation.set(-f * 1.45 - head.rotation.x * 0.7, 0, 0);
    halos.scale.setScalar(damp(halos.scale.x, hs, 8, dt));
    sun.rotation.z = t * 0.12;
    wheel.rotation.z = Math.sin(t * 0.35) * 0.1; // it sways: turned right round, its hoops would cross her face
    ring.rotation.z = -t * 0.55;
    beads.rotation.z = t * 0.1;
    ring.scale.setScalar(1 + (cur[AT.halo] - 1) * 0.5);
    beads.scale.setScalar(lerp(0.88, 1.12, ember) + (cur[AT.halo] - 1) * 0.4);
  };
  // the shape that shatters: the same body, frozen as she was at the end
  M.drop = () => {
    skel.dispose();
    fire.dispose();
  };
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
