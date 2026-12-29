// Sorrel, the First to Kneel. Once the best the dark arena ever had. He looks as he is painted in
// concept-art/bosses/turnaround_sorrel_cracked_champion.png (tools/boss_duel.mjs). A skinned body moved the way the gladiator is (see hero.js):
// the sword leads, arms and legs find their own bend, and the feet stay where they were put down until they have to step.
import { T, TAU, clamp, lerp, damp, angDiff, rand, pick, box, charMat, glowMat } from './gfx.js';
import { unpack } from './mesh.js';
import { Trail } from './fx.js';
import { BRILLIANT, ECLIPSE } from './fxkit.js';
import { sfx, setMood } from './audio.js';
import { segmentGap } from './orchard.js';
import { Cape } from './cloth.js';
import { CLIPS, prepareClip } from './hero.js';
import { ART, BONES, BOX as BOXES, FLOOR, FRAMES, K as PX, MID, PLUME, SIZE } from './duelrig.js';
import { mended } from './filigree.js';
import { sheet } from './painted.js';
import mesh from './mesh/boss_duel.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  PI = Math.PI,
  U = 1.62, // how much bigger than you. Poses are written in the gladiator's own measure
  HOT = 0xffa348,
  COLD = 0x0f9fb4, // the one colour here that means: do nothing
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
  wait: {
    a: -2.75,
    p: -0.22,
    r: 1.4,
    px: -0.44,
    py: 0.02,
    pz: -0.05,
    lh: 0,
    tw: -0.5,
    cr: 0.24,
    ln: 0.2,
    st: 0.34,
    fx: 0.02,
    fy: 0.44,
    fz: 0.62,
    nod: -0.05,
  },
  spent: { a: 0.05, p: -1.2, r: 0, px: -0.02, py: 0.34, pz: 0.5, tw: 0, ln: 0.5, cr: 0.2, st: 0.16, nod: 0.4 },
  reel: {
    a: -2.0,
    p: 0.7,
    r: 0.6,
    px: -0.55,
    py: 0.35,
    pz: 0.05,
    lh: 0,
    tw: -0.4,
    ln: -0.36,
    cr: 0.12,
    st: 0.24,
    ld: -1,
    fx: 0.62,
    fy: 0.42,
    fz: 0.2,
    nod: -0.35,
    hz: -0.1,
  },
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

// the turnaround he is made from (tools/sorrel.py). It has to be here before he is
const SKIN = 'art/boss/sorrel.webp';
export const painted = () => sheet(SKIN);
const f4 = (v) => v.toFixed(6),
  // a line of GLSL: where a point of the painting lies on the sheet
  spot = (box, x, y) => {
    const [l, t, a, b] = BOXES[box];
    return `vec2((${x}-${f4(l)})*${f4(ART)}+${f4(a / 2048)},(${y}-${f4(t)})*${f4(ART)}+${f4(b / 2048)})`;
  },
  BIG = 1.25, // the sword is this much larger than it is drawn beside him. As in tools/boss_duel.mjs
  LOOK = { trim: 0xc8923a, vein: 0, hone: 0.42 },
  // the stone under the gilding: how light it is, how near a crack, how much of it burns
  ROCK = `vec3 rockAt(vec2 q){ return textureGrad(uArt,(fract(q)*508.+vec2(1138.,1234.))/2048.,dFdx(q)*.248,dFdy(q)*.248).rgb; }\n`;
// Lays the painting over the armour from the front, the side and the back at once, each where the plate faces it. \`paint\`: how much each
// of the three may show, and which picture of his side. uHot: how hard the cracks burn. uCrack: new ones. uDark: how far the stone has spread
function dress(mat, sword) {
  const u = mat.userData.u,
    base = mat.onBeforeCompile;
  Object.assign(u, { uArt: { value: sheet.now(SKIN) }, uHot: { value: 1 }, uCrack: { value: 0 }, uDark: { value: 0 } });
  mat.onBeforeCompile = (s) => {
    base(s);
    s.vertexShader = 'attribute vec4 paint; varying vec4 vPaint; varying vec3 vB; varying vec3 vBn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vB=position; vBn=normal; vPaint=paint;');
    s.fragmentShader =
      'varying vec4 vPaint; varying vec3 vB; varying vec3 vBn; uniform sampler2D uArt; uniform float uHot,uCrack,uDark;\n' +
      ROCK +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `float hot=0., gilt=0., soft=0.; vec3 skin;
          { vec3 n=normalize(vBn), a=abs(n), w=a*a*a; float py=${f4(FLOOR)}-vB.y*${f4(1 / PX)}; ${
            sword
              ? `vec3 art=texture2D(uArt,${spot('sword', `(${f4(MID.sword)}+vB.x*${f4(1 / PX / BIG)})`, `(796.7-(vB.y+.07)*${f4(1 / PX / BIG)})`)}).rgb; float laid=1.;`
              : `w*=vec3(vPaint.y,1.,n.z>0.?vPaint.x:vPaint.z); // half his helm has lost its white: his left, down to the jaw but not the collar behind it
          float bald=step(0.,vB.x)*step(vPaint.w,.1)*max(smoothstep(2.88,2.92,vB.y),smoothstep(.13,.17,vB.z)*smoothstep(2.74,2.78,vB.y)); w.x*=mix(1.,smoothstep(.45,.1,n.z),bald); float t=w.x+w.z, pz=${f4(MID.side)}+vB.z*${f4(1 / PX)};
          vec2 su=${spot('side', 'pz', 'py')};
          if(vPaint.w>.75) su=${spot('plume', 'pz', 'py')}; else if(vPaint.w>.25) su=${spot('hip', 'pz', 'py')};
          vec3 art=texture2D(uArt,su).rgb;
          float dim=w.x/max(t,.0001)*bald;
          art=mix(texture2D(uArt,n.z>0.?${spot('front', `(${f4(MID.front)}+vB.x*${f4(1 / PX)})`, 'py')}:${spot('back', `(${f4(MID.back)}-vB.x*${f4(1 / PX)})`, 'py')}).rgb,art,w.x/max(t,.0001));
          float laid=smoothstep(.02,.16,t);`
          }
            float high=dot(art,vec3(.3,.59,.11)), warm=(art.r-art.b)/max(art.r,.001);
            hot=max(smoothstep(.86,.95,warm)*smoothstep(.3,.75,art.r),smoothstep(.6,.75,warm)*smoothstep(.9,.98,art.r))*laid${sword ? '' : '*step(vPaint.w,.75)'};
            vec3 c=mix(diffuseColor.rgb,art,laid);
            gilt=smoothstep(.6,.8,warm)*smoothstep(.04,.14,high)*laid*(1.-hot)*step(.5,plate); soft=1.-plate*smoothstep(.02,.12,dot(c,vec3(.3,.59,.11)));
            // the stone that was always under it, and how far it has come
            vec3 q=vB*.9, r=rockAt(q.xy*vec2(1.,1.)+.11)*a.z+rockAt(q.zy+.37)*a.x+rockAt(q.xz+.61)*a.y; r/=a.x+a.y+a.z;
            float far=${
              sword
                ? '9.'
                : `min(min(distance(vB,vec3(.17,2.4,.3)),distance(vB,vec3(.52,2.68,0.))),min(distance(vB,vec3(.1,3.1,.1)),min(distance(vB,vec3(.3,1.3,.15)),distance(vB,vec3(-.27,.93,.18)))))`
            };
            float come=2.5*pow(uDark,2.4)-far-.34*r.b+.12*r.g, stone=smoothstep(0.,.02,come)*step(.001,uDark), rim=.8*smoothstep(-.016,0.,come)*(1.-stone)*step(.001,uDark)*step(uDark,.98);
            ${sword ? '' : 'float hair=step(.75,vPaint.w); stone*=1.-hair; rim*=1.-hair; c*=1.-.8*hair*smoothstep(.6,1.,uDark);'}
            vec3 bare=vec3(.105,.1,.108)*(.12+2.6*r.r*r.r)*(1.-.9*smoothstep(.35,.8,r.g));
            ${sword ? '' : 'c=mix(c,vec3(.15,.15,.165)*(.45+1.1*r.r),dim); gilt*=1.-dim;'}
            c=mix(c,bare,stone*(1.-.75*gilt)*(1.-hot)); soft=mix(soft,.85,stone); gilt*=1.-stone;
            float vein=smoothstep(.45,.9,r.g)*smoothstep(.45,.62,r.b+.25*uCrack-.12+${sword ? '0.' : '.22*stone'});
            hot=max(hot,max(rim,vein*uCrack*(${sword ? '0.' : '(.35+.65*stone)*(1.-hair)'})));
            c=mix(c,vec3(.5,.15,.02),hot*step(.001,uCrack)*.8);
            diffuseColor.rgb=c; skin=c; }
          #include <roughnessmap_fragment>`,
        )
        // the painter has already said how it shines: white plate a little, gold more, hide and stone hardly at all
        .replace(
          '#include <lights_physical_fragment>',
          `diffuseColor.rgb=skin*mix(1.3,1.55,gilt); metalnessFactor=mix(mix(.12,.66,gilt),0.,soft); roughnessFactor=mix(mix(.46,.36,gilt),.82,soft)+.1*gP;
          #include <lights_physical_fragment>`,
        )
        // white plate lets a little light through, or he would be a brown shape with the sun behind him
        .replace('#include <opaque_fragment>', `outgoingLight+=skin*skin*.3*(1.-hot); outgoingLight=mix(outgoingLight,diffuseColor.rgb*.6+vec3(1.5,.52,.07)*dot(diffuseColor.rgb,vec3(.6,.5,.1))*1.7,hot*min(1.,uHot))*(1.+.55*hot*max(0.,uHot-1.));\n#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => (sword ? 'duelsword' : 'duel');
  return u;
}
// the mantle, from the same sheet: its torn edge is a picture of its own
function mantle(mat) {
  const base = mat.onBeforeCompile,
    u = mat.userData.u;
  Object.assign(u, { uArt: { value: sheet.now(SKIN) }, uDark: { value: 0 } });
  mat.onBeforeCompile = (s) => {
    base(s);
    s.vertexShader = 'attribute vec2 weave; varying vec2 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW=weave;');
    s.fragmentShader =
      'varying vec2 vW; uniform sampler2D uArt; uniform float uDark;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `vec2 on=vec2(2.,1234.)+vW*vec2(556.,808.); if(texture2D(uArt,(on+vec2(568.,0.))/2048.).r<.5) discard;
        diffuseColor.rgb=texture2D(uArt,on/2048.).rgb; bool lining=gl_FrontFacing;
        if(lining) diffuseColor.rgb=mix(vec3(.12,.075,.048),diffuseColor.rgb,.14)*(1.-.45*vW.y);
        diffuseColor.rgb*=1.-uDark*.7*smoothstep(.25,1.,vW.y);`,
      )
        .replace('#include <metalnessmap_fragment>', 'vec3 wool=diffuseColor.rgb;\n#include <metalnessmap_fragment>\ndiffuseColor.rgb=wool; metalnessFactor=0.; roughnessFactor=max(roughnessFactor,.85);');
  };
  mat.customProgramCacheKey = () => 'duelmantle';
  return u;
}

// from the hand to the point of the greatsword
const LONG = 2.75;
const NOWHERE = { add() {} };

/* ---------- the body ---------- */
function model({ M, body, add }) {
  const u = dress(M.mat),
    geo = unpack(mesh.main);
  // things without bones have materials of their own, so nothing switches between two shaders in one frame
  const steel = charMat(0xffd9a0, 0.2, { cut: mended(), ...LOOK }),
    wool = charMat(0xffd9a0, 0.12),
    flesh = charMat(0xffe6c8, 0.2), // the face stays a face, whatever the plate does
    su = dress(steel, true),
    wu = mantle(wool);
  for (const m of [steel, wool, flesh]) Object.assign(m.userData.u, { uFlash: M.mat.userData.u.uFlash, uFlashC: M.mat.userData.u.uFlashC });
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
  helm.add(J.plume);
  J.plume.add(J.plume2);
  J.plume2.add(J.plume3);
  PLUME.forEach((p, i) => J[['plume', 'plume2', 'plume3'][i]].position.set(...p.map((v, k) => v - (i ? PLUME[i - 1][k] : FRAMES[BONES.helm].o[k]))));
  body.add(hips, helm, J.thR, J.snR, J.ftR, J.thL, J.snL, J.ftL, J.skR, J.skL);
  const rest = {
    R: frame(new T.Quaternion(), V(...FRAMES[BONES.uaR].y), V(...FRAMES[BONES.uaR].z)),
    L: frame(new T.Quaternion(), V(...FRAMES[BONES.uaL].y), V(...FRAMES[BONES.uaL].z)),
  };
  const sk = new T.Skeleton(list, inv),
    skin = (g, m) => {
      const s = new T.SkinnedMesh(g, m);
      s.bind(sk, new T.Matrix4());
      s.frustumCulled = false;
      body.add(s);
      return s;
    };
  const main = skin(geo, M.mat),
    face = skin(unpack(mesh.face), flesh);
  main.castShadow = true;
  face.visible = false;
  // the sword travels: in the hand, through the air, or standing in the floor
  const sword = new T.Group(),
    blade = new T.Mesh(unpack(mesh.sword), steel);
  blade.castShadow = true;
  sword.add(blade);
  torso.add(sword);
  // cloth: the gladiator's own cape, cut larger
  const cape = new Cape(NOWHERE, wool, { len: 1.5, wide: 0.42, flare: 0.44 }),
    capeAt = { matrixWorld: new T.Matrix4() },
    capeOn = { scale: { x: U }, rotation: { y: 0 }, position: M.root.position },
    trail = new Trail(NOWHERE, 12);
  trail.m.material.fragmentShader = trail.m.material.fragmentShader
    .replace('vec3(.022,.012,.028)', 'b*vec3(1.,.42,.2)')
    .replace('c=mix(b*2.,c', 'c=mix(b*1.6,c');
  trail.u.b.value.set(0xffa03a);
  cape.off = 0;
  cape.spread = 9;
  {
    const at = [];
    for (const r of cape.R) for (const c of cape.U) at.push(c, r);
    cape.g.setAttribute('weave', new T.Float32BufferAttribute(at, 2));
    cape.g.attributes.color.array.fill(1);
  }
  const D3 = new T.Color();

  const P = { ...POSES.rest },
    from = { ...P },
    s0 = (x = 0) => ({ x, v: 0 }),
    s = {
      yaw: s0(),
      lean: s0(),
      roll: s0(),
      hip: s0(SIZE.hip),
      hx: s0(),
      hz: s0(),
      head: s0(),
      nod: s0(),
      push: s0(),
      side: s0(),
      front: s0(),
      front2: s0(),
      back: s0(),
      drag: s0(),
      plume: s0(),
      plumeS: s0(),
    },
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
    cold = 0,
    act = 0,
    off = null;
  Object.assign(M, {
    h: 3.4,
    look: 0,
    crack: 0,
    dark: 0,
    spin: 0,
    lift: 0,
    slide: 0,
    helmOff: 0,
    swing: 0,
    shiver: 0,
    blaze: 1,
    sword,
    cape,
    trail,
    tip: V(),
    hilt: V(),
    hand: V(),
  });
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
  // straight down from wherever the sword is
  M.fall = (name, t) => {
    M.strike(name, t);
    clip = [{ ...P }, clip[1], clip[2]];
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
    S.set(sd * SIZE.shX, SIZE.shY, SIZE.shZ);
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
        k = clamp((ct - go) / 0.11, 0, 1) ** 1.7;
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
    cold = damp(cold, M.still || 0, 10, dt);
    u.uRim.value
      .set(0xffc27a)
      .lerp(D3.set(0x22d0e8), cold)
      .multiplyScalar(0.5 + cold * 1.6);
    face.visible = M.helmOff > 0;
    u.uCrack.value = damp(u.uCrack.value, M.crack, 3, dt);
    u.uDark.value = M.dark;
    wu.uDark.value = M.dark;
    // embers breathe
    const breath = 0.9 + 0.12 * Math.sin(t * 2.3) + 0.06 * Math.sin(t * 7.1);
    u.uHot.value = breath + M.crack * 1.2;
    su.uHot.value = M.blaze * (breath + 0.5 + M.crack * 0.8 + M.swing * 0.8);
    // the plume follows his head late
    spring(s.plume, clamp(fwd * 0.55 - s.lean.x * 0.35 + s.push.x, -0.5, 0.7) + Math.sin(t * 1.9) * 0.05, 70, 7, dt);
    spring(s.plumeS, clamp(-turn * 0.09 - sideways * 0.4 - whip * 0.012, -0.7, 0.7) + 0.16 + Math.sin(t * 1.3) * 0.07, 60, 6, dt);
    J.plume.rotation.set(s.plume.x * 0.4, 0, s.plumeS.x * 0.35);
    J.plume2.rotation.set(s.plume.x * 0.7, 0, s.plumeS.x * 0.7);
    J.plume3.rotation.set(s.plume.x * 0.6 + Math.sin(t * 2.6) * 0.06, 0, s.plumeS.x * 0.8);

    // cloth and the ribbon behind the blade live in the world, not on the body
    const scene = M.root.parent;
    if (!scene) return;
    if (cape.m.parent !== scene) scene.add(cape.m, trail.m);
    cape.m.visible = M.root.visible;
    M.root.updateMatrixWorld(true);
    capeAt.matrixWorld.copy(torso.matrixWorld).scale(W.set(U * 1.12, U, U));
    capeOn.rotation.y = f + M.spin;
    cape.update(dt, capeAt, capeOn, Math.min(6, v * 0.7));
    M.toWorld(M.tip, LONG + 0.35);
    M.toWorld(M.hilt, 0.5);
    trail.update(dt, !!M.swing || M.spin !== 0, M.hilt, M.tip, R);
  };
  M.drop = () => {
    for (const m of [cape.m, trail.m]) {
      m.removeFromParent();
      m.geometry.dispose();
    }
    trail.m.material.dispose();
    steel.dispose();
    wool.dispose();
    flesh.dispose();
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
      [main, face].map((m) => {
        const g = m.geometry.clone(),
          A = g.attributes.position,
          C = g.attributes.color,
          v = V();
        for (let i = 0; i < A.count; i++) {
          m.applyBoneTransform(i, v.fromBufferAttribute(A, i));
          A.setXYZ(i, v.x, v.y, v.z);
          const l = (C.getX(i) + C.getY(i) + C.getZ(i)) / 3;
          if (m === main && C.getX(i) - C.getZ(i) < 0.35) C.setXYZ(i, 0.02 + l * 0.22, 0.018 + l * 0.2, 0.02 + l * 0.22);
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

/* ---------- the fight ---------- */
// how your gladiator stands when the blades are locked
const mine = {
  t: 0.2,
  a: -0.32,
  p: 0.98,
  r: 0.5,
  tw: -0.05,
  ln: 0.36,
  cr: 0.2,
  rc: 0.5,
  lh: 1,
  rs: 1,
  px: -0.02,
  py: 0.34,
  pz: 0.4,
  hx: 0,
  hz: 0.13,
  sd: 0,
};
const BOX = box(1, 1, 1).translate(0, 0.5, 0.5);
BOX.userData.keep = 1;

const inCone = (o, r, half) => (x, z) =>
    Math.hypot(x - o.x, z - o.z) < r && Math.abs(angDiff(o.f, Math.atan2(x - o.x, z - o.z))) < half,
  inLine = (x0, z0, f, len, w) => (x, z) => {
    const X = x - x0,
      Z = z - z0,
      l = X * Math.sin(f) + Z * Math.cos(f);
    return l >= 0 && l <= len && Math.abs(X * Math.cos(f) - Z * Math.sin(f)) < w / 2;
  },
  inRound = (X, Z, r) => (x, z) => Math.hypot(x - X, z - Z) < r;
const toYou = (g, x, z) => Math.atan2(g.p.x - x, g.p.z - z);
// keep a spot on the floor
function onFloor(g, x, z, pad = 1.3) {
  const L = g.world.lock || g.boss.B,
    dx = x - L.x,
    dz = z - L.z,
    d = Math.hypot(dx, dz),
    k = d > L.r - pad ? (L.r - pad) / d : 1;
  return { x: L.x + dx * k, z: L.z + dz * k };
}
// a wall of light standing on a line, gone in a blink
function flare(g, x, z, f, len, w, h = 2.6, dur = 0.34) {
  const m = new T.Mesh(BOX, new T.MeshBasicMaterial({ color: new T.Color(0xffc478).multiplyScalar(1.7) }));
  m.position.set(x, 0, z);
  m.rotation.y = f;
  for (let i = 0; i < len; i += 1.6) {
    const X = x + Math.sin(f) * (i + 0.6),
      Z = z + Math.cos(f) * (i + 0.6);
    g.fx.sparks(X, 0.6, Z, 3, [HOT, 0xffffff], 11);
    g.fx.shards(X, 0.3, Z, 1, [0xffffff, 0xffd98a], 4);
  }
  return g.fx.add(m, dur, (t) => m.scale.set(w * 0.55 * (1 - t) ** 1.5 + 0.02, h * (0.35 + 0.65 * Math.min(1, t * 6)) * (1 - t * t), len));
}
function glide(g, e, live, x, z, dur, then) {
  const x0 = e.x,
    z0 = e.z;
  let k = 0;
  g.tasks.push((s) => {
    if (!live()) return false;
    k = Math.min(1, k + s / dur);
    const u = 1 - (1 - k) ** 2;
    e.x = lerp(x0, x, u);
    e.z = lerp(z0, z, u);
    if (k < 1) return true;
    then?.();
    return false;
  });
}
// stop whatever was going on, and take all of it off the ground
function drop(g, e) {
  g.bossDrop(e);
  e.era = (e.era || 0) + 1;
  e.ward = null;
  e.aim = undefined;
  const M = e.m;
  M.take();
  M.spin = M.lift = M.slide = M.shiver = M.still = 0;
  unlock(g, e);
}
function unlock(g, e) {
  e.lock = null;
  if (g.p.act?.id === 'lock') {
    g.p.act = null;
    g.hero.stop();
  }
}

/* The tools of a blow. c is what every boss move gets (see bossTurn); `hits` lands them one after another.
   Each: { b: which blow, at: when it lands, w: how long the ground warns, cone|line: its shape, near, far: how much floor it may cover first } */
function hits(g, e, c, list) {
  const M = e.m,
    p = g.p,
    o = { x: e.x, z: e.z };
  let was = -1;
  e.fix = true;
  for (const h of list) {
    const w = h.w ?? 0.95,
      t0 = Math.max(0, h.at - w),
      t1 = Math.max(t0, was + 0.12),
      s = {};
    was = h.at;
    c.at(t0, () => {
      const f = (s.f = toYou(g, o.x, o.z) + (h.off || 0)),
        d = Math.hypot(p.x - o.x, p.z - o.z),
        step = clamp(d - (h.want ?? 2.5), h.near ?? 0.3, h.far ?? 2),
        q = onFloor(g, o.x + Math.sin(f) * step, o.z + Math.cos(f) * step);
      Object.assign(s, q);
      o.x = q.x;
      o.z = q.z;
      const dur = h.at - t0;
      if (h.line) for (const a of h.fan ?? [0]) c.mark('line', q.x, q.z, { len: h.line, w: h.wide, yaw: f + a, dur });
      else c.mark('cone', q.x, q.z, { r: h.cone, half: h.half ?? 1.1, yaw: f, dur });
      sfx('warn', dur * c.q);
    });
    c.at(t1, () => {
      e.aim = s.f;
      M.strike(h.b, (h.at - t1) * c.q);
    });
    // the glint always comes the same moment before the blow, however long the sword hangs there
    c.at(h.at - 0.32, () => glint(g, M));
    c.at(Math.max(t1, h.at - 0.24), () => glide(g, e, c.live, s.x, s.z, 0.24 * c.q));
    c.at(h.at, () => {
      const f = s.f,
        fx = g.fx,
        S = Math.sin(f),
        C = Math.cos(f),
        kind = h.b;
      if (h.line) {
        fx.crack(s.x + S * h.line * 0.55, s.z + C * h.line * 0.55, kind === 'over' ? 2.5 : 1.2, 1.6, 0, HOT);
        fx.dust(s.x + S * 3, s.z + C * 3, 8, 1.6, 0xfff0d8);
        fx.sparks(s.x + S * 3.2, kind === 'over' ? 0.3 : 1.7, s.z + C * 3.2, 12, [HOT, 0xffffff], 15, S * 0.6, C * 0.6);
        if (kind === 'thrust') flare(g, s.x + S * 1.6, s.z + C * 1.6, f, h.line - 1.6, 0.5, 0.5, 0.2).mesh.position.y = 1.4;
      } else
        fx.slash(s.x, kind === 'rise' ? 1.6 : 1.25, s.z, f, h.cone, 2.6, kind === 'left' ? 1 : -1, {
          c: 0xff7a30,
          c2: PALE,
          dur: 0.26,
          tilt: kind === 'rise' ? 0.5 : kind === 'left' ? 0.1 : -0.1,
        });
      sfx(kind === 'over' ? 'heavy' : 'swing', kind === 'left' ? 1 : 0);
      if (kind === 'over') sfx('boom');
      g.shake(kind === 'over' ? 0.5 : 0.22);
      const under = h.line ? inLine(s.x, s.z, f, h.line, h.wide) : inCone(s, h.cone, h.half ?? 1.1);
      if (h.meet?.(under, s)) return;
      g.blow(e, under, c.dm * (h.k ?? 0.85));
      if (h.after) ember(g, e, s.x + S * 0.6, s.z + C * 0.6, f, h.line - 0.6, h.wide + 0.5);
    });
  }
  return o;
}
const glint = (g, M) => {
  M.toWorld(M.tip, LONG * 0.8);
  g.fx.flash(BRILLIANT, M.tip.x, M.tip.y, M.tip.z, 0.4, 1.5, 1.5, 0.24, 0x7a2400, 0xffe2a0);
};
// a line of light left on the floor, that goes off a beat later
function ember(g, e, x, z, f, len, w, t = 0.92) {
  const era = e.era,
    k = t / e.sp,
    m = new T.Mesh(BOX, new T.MeshBasicMaterial({ color: new T.Color(0xffdc9a).multiplyScalar(1.5) }));
  m.position.set(x, 0.05, z);
  m.rotation.y = f;
  e.marks.push(
    g.fx.decal('line', x, z, { len, w, yaw: f, dur: k }),
    g.fx.add(m, k, (u) => m.scale.set(0.1 + 0.05 * Math.sin(u * 40) + u * 0.12, 0.05, len)),
  );
  g.after(k, () => {
    if (g.boss !== e || e.dead || e.era !== era) return;
    flare(g, x, z, f, len, w);
    sfx('boom');
    g.shake(0.25);
    g.blow(e, inLine(x, z, f, len, w), e.dmg * 0.8);
  });
}
// the sword in the air, or standing where it fell
const fly = (s, x, y, z, yaw) => {
  s.position.set(x, y, z);
  s.rotation.set(PI / 2, yaw, 0, 'YXZ');
};
const plant = (s, x, z, f) => {
  s.position.set(x, LONG * 0.74, z);
  s.rotation.set(PI - 0.3, f, 0, 'YXZ');
};

const MOVES = {
  // the classics. Each string has one blow that comes late
  tide(g, e, c) {
    hits(g, e, c, [
      { b: 'right', at: 0.98, cone: 4.7, far: 5 },
      { b: 'left', at: 1.6, w: 0.85, cone: 4.7 },
      { b: 'thrust', at: 2.35, w: 0.9, line: 7.5, wide: 1.7, k: 1, near: 0.4 },
      ...(c.two ? [{ b: 'over', at: 3.45, w: 1.1, line: 6, wide: 2.5, k: 1.2, after: 1 }] : []),
    ]);
    c.end(c.two ? 3.7 : 2.6, 1.25);
  },
  bell(g, e, c) {
    hits(g, e, c, [
      { b: 'left', at: 0.98, cone: 4.7, far: 5 },
      { b: 'over', at: 2.25, w: 1.25, line: 6, wide: 2.5, k: 1.2, after: c.two },
      { b: 'rise', at: 3.0, w: 0.85, cone: 4.9, half: 0.8, near: 0.6 },
    ]);
    c.end(3.25, 1.3);
  },
  four(g, e, c) {
    hits(g, e, c, [
      { b: 'right', at: 0.95, cone: 4.7, far: 5 },
      { b: 'left', at: 1.48, w: 0.85, cone: 4.7 },
      { b: 'right', at: 2.01, w: 0.85, cone: 4.7 },
      { b: 'over', at: 3.3, w: 1.2, line: 6, wide: 2.5, k: 1.3, after: c.two },
    ]);
    c.end(3.55, 1.35);
  },
  // behind the blade. Heavy blows wear it down; behind the back there is no guard at all
  guard(g, e, c) {
    const M = e.m,
      p = g.p;
    let left = 6.5;
    e.fix = true;
    e.slow = 2.1;
    M.pose('guard');
    sfx('equip');
    g.tip('duelguard', g.quiver ? 'Shoot past the guard, then Recall from behind' : 'Heavy blows break a guard. So does walking round it');
    e.ward = (mult, o) => {
      if (o.dot) return mult;
      const from = o.launch || p, a = Math.atan2(from.x - e.x, from.z - e.z);
      if (o.src !== 'night' && Math.abs(angDiff(e.face, a)) > 1.15) return mult * 1.25;
      left -= o.src === 'night' ? 9 : mult * (o.chainGuard ? o.guard : 1);
      M.jab(Math.min(1.4, mult * 0.7));
      const x = e.x + Math.sin(a) * 1.1,
        z = e.z + Math.cos(a) * 1.1;
      g.fx.star(x, 2.1, z, 1.6, PALE);
      g.fx.sparks(x, 2, z, 9, [HOT, 0xffffff], 14, -Math.sin(a) * 0.3, -Math.cos(a) * 0.3);
      sfx('clang', Math.min(1, 0.45 + mult * 0.25));
      if (left <= 0) {
        g.num(e, 'Guard broken', 'crit');
        stagger(g, e, 2.7);
        return mult;
      }
      return mult * 0.15;
    };
    const hold = c.two ? 2.2 : 2.7;
    let t = 0;
    g.tasks.push((s) => {
      if (!c.live() || t > hold) return false;
      t += s;
      const a = toYou(g, e.x, e.z);
      e.aim = a;
      if (Math.hypot(p.x - e.x, p.z - e.z) > 3) {
        e.x += Math.sin(a) * 2.2 * s;
        e.z += Math.cos(a) * 2.2 * s;
      }
      return true;
    });
    // and then, from behind it
    c.at(hold, () => {
      e.slow = 0;
      hits(g, e, c, [{ b: 'thrust', at: 1, w: 1, line: 8.5, wide: 1.8, k: 1.1, near: 0.6, far: 3 }]);
      c.at(0.75, () => (e.ward = null));
    });
    c.end(hold + 1.2, 1.2);
  },
  // Nothing moves. Neither should you
  wait(g, e, c) {
    const M = e.m,
      t = 0.65,
      hold = c.two ? 1.5 : 1.8;
    e.fix = true;
    e.slow = 3;
    M.pose('wait');
    sfx('sheath');
    g.tip('duelwait', 'When Sorrel goes still, do not strike');
    c.at(t, () => {
      c.mark('circle', e.x, e.z, { r: 2.9, dur: hold, c: COLD, a: 1 });
      g.fx.ring(e.x, e.z, 3.6, COLD, 0.5);
      M.still = 1;
      sfx('ready');
      e.ward = (mult, o) => {
        if (o.dot || o.proc) return mult; // only a blow you chose to strike is answered
        if (o.src === 'night') {
          stagger(g, e, 2.4);
          return mult;
        }
        riposte(g, e);
        return 0;
      };
    });
    let k = 0;
    g.tasks.push((s) => {
      if (!c.live() || (k += s) > t + hold) return false;
      e.aim = toYou(g, e.x, e.z);
      if (k > t && Math.random() < s * 26) {
        const a = rand(TAU);
        g.fx.mote(e.x + Math.sin(a) * 3, rand(0.3, 2.4), e.z + Math.cos(a) * 3, {
          vx: -Math.sin(a) * 5,
          vz: -Math.cos(a) * 5,
          c: k % 0.2 < 0.1 ? 0xd8fbff : 0x2cc4d8,
          s: 0.26,
          l: 0.5,
          drag: 1,
        });
      }
      return true;
    });
    c.at(t + hold, () => {
      e.ward = null;
      M.still = 0;
      e.slow = 0;
      e.vuln = 2.2;
      if (!e.praised) g.ui.say('Patience. Nobody has shown me that in years.');
      e.praised = 1;
      g.num(e, 'Open', 'crit');
    });
    c.end(t + hold, 2);
  },
  // through you, and the line stays behind
  dash(g, e, c) {
    const M = e.m,
      p = g.p,
      n = c.two ? 4 : 3,
      w = 0.9,
      beat = 1.14,
      o = { x: e.x, z: e.z };
    e.fix = true;
    for (let k = 0; k < n; k++) {
      const s = {};
      c.at(k * beat, () => {
        const f = toYou(g, o.x, o.z),
          d = Math.hypot(p.x - o.x, p.z - o.z),
          L = clamp(d + 3.6, 6, 12),
          q = onFloor(g, o.x + Math.sin(f) * L, o.z + Math.cos(f) * L);
        Object.assign(s, { f: Math.atan2(q.x - o.x, q.z - o.z), x: o.x, z: o.z, X: q.x, Z: q.z, len: Math.hypot(q.x - o.x, q.z - o.z) });
        o.x = q.x;
        o.z = q.z;
        e.aim = s.f;
        M.strike('dash', w * c.q);
        c.mark('line', s.x, s.z, { len: s.len, w: 2, yaw: s.f, dur: w });
        sfx('warn', w * c.q);
      });
      c.at(k * beat + w - 0.32, () => glint(g, M));
      c.at(k * beat + w, () => {
        M.slide = 1;
        glide(g, e, c.live, s.X, s.Z, 0.13 * c.q, () => (M.slide = 0));
        sfx('dodge');
        sfx('heavy');
        g.shake(0.3);
        g.fx.dust(s.x, s.z, 7, 1.5, 0xfff0d8);
        g.fx.sparks(s.x, 1.2, s.z, 10, [HOT, 0xffffff], 18, Math.sin(s.f), Math.cos(s.f), 1.5);
        g.blow(e, inLine(s.x, s.z, s.f, s.len, 2), c.dm * 0.9);
        ember(g, e, s.x, s.z, s.f, s.len, 2.4);
      });
    }
    c.end((n - 1) * beat + w + 0.45, 1.3);
  },
  // the greatsword leaves the hand, and is asked to come back
  toss(g, e, c) {
    const M = e.m,
      p = g.p,
      n = c.two ? 2 : 1,
      radius = 1.25,
      // Finish the second throw before the next sidestep changes its launch point.
      beat = 3.4,
      at = { x: 0, z: 0, f: 0 };
    const warn = (from, to, dur) => {
      const yaw = Math.atan2(to.x - from.x, to.z - from.z),
        len = Math.hypot(to.x - from.x, to.z - from.z) + 2 * radius;
      c.mark('line', from.x - Math.sin(yaw) * radius, from.z - Math.cos(yaw) * radius, { len, w: 2 * radius, yaw, dur });
    };
    // carries the sword from one place to another; whoever is under it is cut
    const send = (x0, z0, x1, z1, dur, then) => {
      const f = Math.atan2(x1 - x0, z1 - z0),
        length = Math.hypot(x1 - x0, z1 - z0),
        stride = { x: x0, z: z0, yaw: f, len: 0 },
        inside = (x, z) => segmentGap(stride, { x, z }) < radius;
      let k = 0,
        done = false;
      sfx('whirl');
      g.tasks.push((s) => {
        if (!c.live()) return false;
        const last = k;
        k = Math.min(1, k + s / dur);
        stride.x = lerp(x0, x1, last);
        stride.z = lerp(z0, z1, last);
        stride.len = length * (k - last);
        const x = lerp(x0, x1, k),
          z = lerp(z0, z1, k);
        fly(M.sword, x, 1.25, z, f + k * 19);
        g.fx.mote(x, 1.2, z, { c: 0xffb050, s: 0.7, l: 0.3 });
        if (!done && g.hero.lift < 1) {
          done = inside(p.x, p.z);
          if (done || p.act?.id === 'dodge') g.blow(e, inside, c.dm);
        }
        if (k < 1) return true;
        then(f);
        return false;
      });
    };
    e.fix = true;
    const w = 1.02;
    c.at(0, () => {
      const f = (at.f = toYou(g, e.x, e.z)),
        d = Math.hypot(p.x - e.x, p.z - e.z),
        q = onFloor(g, e.x + Math.sin(f) * (d + 5), e.z + Math.cos(f) * (d + 5), 1.6);
      Object.assign(at, { x: q.x, z: q.z });
      e.aim = f;
      M.strike('toss', w * c.q);
      warn(e, at, w);
      sfx('warn', w * c.q);
    });
    c.at(w - 0.32, () => glint(g, M));
    c.at(w, () => {
      M.letGo();
      sfx('heavy');
      send(e.x, e.z, at.x, at.z, 0.34 * c.q, (f) => {
        plant(M.sword, at.x, at.z, f);
        g.fx.crack(at.x, at.z, 2, 2.4, 0, HOT);
        g.fx.dust(at.x, at.z, 9, 1.8, 0xfff0d8);
        g.shake(0.35);
        sfx('land');
      });
    });
    c.at(w + 0.4, () => M.pose('bare'));
    for (let k = 0; k < n; k++) {
      const t = w + 1.5 + k * beat;
      // walk round until you stand between the hand and the sword
      c.at(t - 0.75, () => {
        const a = Math.atan2(p.x - at.x, p.z - at.z),
          q = onFloor(g, p.x + Math.sin(a) * 3.6, p.z + Math.cos(a) * 3.6),
          dx = q.x - e.x,
          dz = q.z - e.z,
          l = Math.min(1, 4.5 / (Math.hypot(dx, dz) || 1));
        glide(g, e, c.live, e.x + dx * l, e.z + dz * l, 0.7 * c.q);
        e.aim = Math.atan2(at.x - e.x, at.z - e.z);
      });
      c.at(t, () => {
        M.pose('call');
        const f = Math.atan2(e.x - at.x, e.z - at.z);
        e.aim = f + PI;
        warn(at, e, 0.95);
        sfx('warn', c.q);
      });
      c.at(t + 0.7, () => g.fx.star(at.x, 2.5, at.z, 3, 0xffe6a8));
      c.at(t + 0.95, () =>
        send(at.x, at.z, e.x, e.z, 0.32 * c.q, () => {
          M.take();
          M.pose('reel', 0, 16);
          sfx('clang', 0.7);
          g.fx.star(e.x, 2, e.z, 2.4, PALE);
          if (k === n - 1) return;
          // and straight out again
          const f = toYou(g, e.x, e.z),
            q = onFloor(g, e.x + Math.sin(f) * 14, e.z + Math.cos(f) * 14, 1.6);
          Object.assign(at, { x: q.x, z: q.z, f });
          e.aim = f;
          M.strike('toss', 0.9 * c.q);
          warn(e, at, 0.9);
          sfx('warn', 0.9 * c.q);
          c.at(0.9, () => {
            M.letGo();
            send(e.x, e.z, at.x, at.z, 0.34 * c.q, (a) => {
              plant(M.sword, at.x, at.z, a);
              g.fx.crack(at.x, at.z, 2, 2.4, 0, HOT);
              g.shake(0.3);
              sfx('land');
              M.pose('bare');
            });
          });
        }),
      );
    }
    c.end(w + 1.5 + (n - 1) * beat + 1.4, 1.1);
  },
  // you will know this one
  leap(g, e, c) {
    const M = e.m,
      p = g.p,
      n = c.two ? 2 : 1,
      beat = 1.75;
    e.fix = true;
    for (let k = 0; k < n; k++) {
      const s = {},
        t = k * beat,
        r = 3.8;
      c.at(t, () => {
        Object.assign(s, onFloor(g, p.x + p.mx * 0.25, p.z + p.mz * 0.25));
        s.x0 = e.x;
        s.z0 = e.z;
        e.aim = Math.atan2(s.x - e.x, s.z - e.z);
        M.strike('leap', 9);
        c.mark('circle', s.x, s.z, { r, dur: 1.3 });
        sfx('warn', 1.3 * c.q);
      });
      c.at(t + 0.42, () => {
        M.strike('air', 9);
        sfx('leap');
        g.fx.dust(e.x, e.z, 9, 1.8, 0xfff0d8);
        dawn(g, e, s.x, s.z, 0.88 * c.q);
        let u = 0;
        g.tasks.push((dt) => {
          if (!c.live()) return false;
          u = Math.min(1, u + dt / (0.88 * c.q));
          e.x = lerp(s.x0, s.x, smooth(u));
          e.z = lerp(s.z0, s.z, smooth(u));
          M.lift = u < 1 ? 4.6 * Math.sin(PI * u ** 0.9) : 0;
          return u < 1;
        });
      });
      c.at(t + 0.98, () => glint(g, M));
      c.at(t + 1.17, () => M.fall('leap', 0.13 * c.q));
      c.at(t + 1.3, () => {
        M.lift = 0;
        g.fx.ring(s.x, s.z, r + 1, HOT, 0.4, 0.12, 0.3);
        g.fx.crack(s.x, s.z, r, 2.4, 0.6, HOT);
        g.fx.dust(s.x, s.z, 12, r * 0.8, 0xfff0d8);
        g.fx.shards(s.x, 0.3, s.z, 14, [0xffffff, 0xffd98a], 8);
        g.post.wave(s.x, 0.5, s.z, 1.3, g.cam);
        g.shake(0.75);
        g.buzz(30);
        sfx('land');
        sfx('boom');
        g.blow(e, inRound(s.x, s.z, r), c.dm * 1.2);
      });
    }
    c.end((n - 1) * beat + 1.55, 1.25);
  },
  // one honest blow. Meet it, and it becomes a question of who wants it more
  clash(g, e, c) {
    const p = g.p,
      i = g.in;
    g.tip('duelclash', g.quiver ? 'Hold attack in the path of the blow to brace with your bow' :
      g.bell ? 'Swing the bell into the great blow, then hold attack' : 'Swing into the great blow to lock blades');
    hits(g, e, c, [
      {
        b: 'over',
        at: 1.45,
        w: 1.45,
        line: 6.4,
        wide: 3,
        want: 2.7,
        far: 5,
        k: 1.5,
        meet: (under) => {
          if (!under(p.x, p.z) || p.dead || p.inv > 0 || !(i.attack || p.act?.id === 'attack') || (p.act && p.act.id !== 'attack')) return false;
          bind(g, e);
          return true;
        },
      },
    ]);
    c.end(1.75, 1.45);
  },
  // the ring gets smaller
  close(g, e, c) {
    const M = e.m;
    e.fix = true;
    c.home(0.7);
    c.at(0.7, () => {
      M.pose('drag');
      sfx('whirl');
      if (!e.drawn) g.ui.say('Closer. You were never shy.');
      e.drawn = 1;
      let k = 0;
      g.tasks.push((s) => {
        if (!c.live()) return false;
        k = Math.min(1, k + s / (1.1 * c.q));
        M.spin = smooth(k) * TAU;
        const a = e.face + M.spin - 1.5;
        g.fx.sparks(e.x + Math.sin(a) * 4, 0.15, e.z + Math.cos(a) * 4, 2, [HOT, 0xffffff], 8);
        if (k < 1) return true;
        M.spin = 0;
        return false;
      });
    });
    c.at(1.2, () => {
      e.ringTo = 7.8;
      e.ringT = 16;
      g.fx.ring(e.B.x, e.B.z, 8, HOT, 0.7);
      g.shake(0.4);
      sfx('choir');
    });
    c.end(2.1);
  },
  // Earthsplitter, in light
  split(g, e, c) {
    const fan = [-0.46, 0, 0.46];
    hits(g, e, c, [
      {
        b: 'over',
        at: 1.15,
        w: 1.15,
        line: 11,
        wide: 2,
        fan,
        want: 4,
        near: 0,
        far: 2.5,
        meet: (_, s) => {
          for (const a of fan) {
            const f = s.f + a;
            flare(g, s.x + Math.sin(f), s.z + Math.cos(f), f, 10, 1.7, 2.2, 0.42);
            g.fx.crack(s.x + Math.sin(f) * 7, s.z + Math.cos(f) * 7, 1.8, 1.6, 0, HOT);
          }
          sfx('fissure');
          g.shake(0.6);
          g.blow(e, (x, z) => fan.some((a) => inLine(s.x, s.z, s.f + a, 11, 2)(x, z)), c.dm * 1.1);
          return true;
        },
      },
    ]);
    c.end(1.4, 1.2);
  },
  // Umbral Storm, in light
  storm(g, e, c) {
    const M = e.m,
      p = g.p,
      r = 3.6,
      t = 1.05,
      hold = 2.7;
    e.fix = true;
    M.strike('spin', 99);
    c.mark('circle', e.x, e.z, { r, dur: t });
    sfx('warn', t * c.q);
    c.at(t, () => {
      c.mark('circle', e.x, e.z, { r, dur: hold, solid: 1, a: 0.62, track: (o) => o.position.set(e.x, 0.06, e.z) });
      let l = hold * c.q,
        tk = 0,
        hum = 0;
      g.tasks.push((s) => {
        if (!c.live()) return false;
        l -= s;
        tk -= s;
        hum -= s;
        M.spin += s * 13;
        const a = toYou(g, e.x, e.z);
        if (Math.hypot(p.x - e.x, p.z - e.z) > 1.9) {
          e.x += Math.sin(a) * 3.9 * e.sp * s;
          e.z += Math.cos(a) * 3.9 * e.sp * s;
        }
        if (hum <= 0) {
          hum = 0.24;
          sfx('whirl');
          g.fx.slash(e.x, 1.2, e.z, e.face + M.spin, r, 4.6, 1, { c: 0xff7a30, c2: PALE, dur: 0.24 });
        }
        if (tk <= 0 && g.blow(e, inRound(e.x, e.z, r), c.dm * 0.55)) tk = 0.5;
        if (l > 0) return true;
        M.spin = 0;
        return false;
      });
    });
    c.end(t + hold + 0.05, 1.5);
  },
  // Nightfall, at noon
  noon(g, e, c) {
    const M = e.m,
      p = g.p,
      fall = (t, r, size, w, k) => {
        c.at(t, () => {
          const q = onFloor(g, p.x + p.mx * 0.3, p.z + p.mz * 0.3, 0.5);
          c.mark('circle', q.x, q.z, { r, dur: w });
          sfx('warn', w * c.q);
          c.at(w - 0.4, () => skyfall(g, q.x, q.z, size, 0.4 * c.q));
          c.at(w, () => {
            g.fx.ring(q.x, q.z, r + 1, HOT, 0.45, 0.12, 0.3);
            g.fx.crack(q.x, q.z, r, 2.4, 0.5, HOT);
            g.fx.dust(q.x, q.z, 12, r * 0.8, 0xfff0d8);
            g.fx.sparks(q.x, 0.8, q.z, 18, [HOT, 0xffffff], 18);
            g.post.wave(q.x, 0.4, q.z, 1.4, g.cam);
            g.shake(0.8);
            sfx('big');
            g.blow(e, inRound(q.x, q.z, r), c.dm * k);
          });
        });
      };
    e.fix = true;
    M.pose('aloft');
    sfx('night');
    fall(0.35, 4.6, 2.4, 1.5, 1.4);
    fall(1.45, 3, 1.5, 1.05, 1);
    fall(1.95, 3, 1.5, 1.05, 1);
    fall(2.45, 3, 1.5, 1.05, 1);
    c.end(3.6, 1.35);
  },
};
// the eclipse the other way round: a white sun that comes down with whoever jumped
function dawn(g, e, x, z, air) {
  const x0 = e.x,
    z0 = e.z;
  g.fx.add(null, air, (t) => {
    const k = clamp(t / 0.62, 0, 1),
      d = clamp((t - 0.72) / 0.28, 0, 1) ** 2,
      R = 3.3 * (1 - (1 - k) ** 3) * (1 - d * 0.75);
    g.fx.marks.add(
      ECLIPSE,
      lerp(x0, x, 0.6),
      lerp(7, 0.6, d),
      lerp(z0, z, 0.6) - 1.8 * (1 - d),
      0,
      R,
      R,
      g.fx.now * 3,
      0,
      0,
      0xfffbe6,
      Math.min(1, k * 7) * Math.min(1, (1 - d) * 5) * 0.9,
      0xff8a2a,
      0.67,
    );
  });
}
function skyfall(g, x, z, size, dur) {
  const o = new T.Group(),
    y = rand(TAU);
  const m = glowMat(1);
  m.color.set(0xffa040).multiplyScalar(3.2);
  o.add(new T.Mesh(unpack(mesh.sword), m));
  o.rotation.set(PI, y, 0.12);
  g.fx.add(o, dur + 0.7, (t) => {
    const s = t * (dur + 0.7),
      k = Math.min(1, s / dur) ** 2,
      out = clamp((s - dur - 0.3) / 0.4, 0, 1);
    o.position.set(x, lerp(17, LONG * 0.8 * size, k), z - (1 - k) * 3);
    o.scale.set(size * (1 - out), size, size * (1 - out));
  });
}
export const SEQ = [
  ['tide', 'dash', 'wait', 'bell', 'toss', 'guard', 'leap', 'clash', 'four', 'dash', 'wait'],
  ['close', 'split', 'four', 'storm', 'wait', 'dash', 'clash', 'toss', 'noon', 'bell', 'leap', 'guard', 'tide'],
];

// knocked wide open
function stagger(g, e, t) {
  const M = e.m;
  drop(g, e);
  e.turnId++;
  e.fix = true;
  e.vuln = Math.max(e.vuln, t);
  e.next = t + 0.5;
  M.pose('reel', 0, 14);
  M.jab(1.6);
  const era = e.era,
    ok = () => g.boss === e && !e.dead && e.era === era;
  g.fx.shards(e.x, 2, e.z, 14, [0xffffff, 0xffd98a], 8);
  g.fx.ring(e.x, e.z, 3.6, 0xb0406f, 0.5);
  g.post.wave(e.x, 1.4, e.z, 0.8, g.cam);
  g.freeze = Math.max(g.freeze, 0.1);
  g.punch(0.7);
  g.shake(0.5);
  sfx('shatter');
  sfx('heavy');
  g.after(0.45, () => ok() && M.pose('spent'));
  g.after(t, () => {
    if (!ok()) return;
    M.pose('rest');
    e.fix = false;
  });
}
// you hit the one thing you should not have
function riposte(g, e) {
  const M = e.m,
    p = g.p,
    a = toYou(g, e.x, e.z),
    S = Math.sin(a),
    C = Math.cos(a);
  drop(g, e);
  const c = g.bossTurn(e);
  e.fix = true;
  g.num(e, 'Parried', 'dot');
  g.fx.star(e.x + S * 1.4, 1.8, e.z + C * 1.4, 2.4, PALE);
  g.fx.sparks(e.x + S * 1.4, 1.8, e.z + C * 1.4, 22, [HOT, 0xffffff], 18);
  g.fx.ring(e.x, e.z, 3.4, PALE, 0.35);
  g.freeze = Math.max(g.freeze, 0.12);
  g.shake(0.45);
  sfx('parry');
  if (p.act && /attack|whirl/.test(p.act.id)) {
    p.act = null;
    g.hero.stop();
    g.hero.spin = 0;
  }
  p.vx += S * 11;
  p.vz += C * 11;
  g.hero.flinch(S, C, 1.6);
  M.pose('guard', 0, 22);
  c.at(0.12, () => {
    const s = { x: e.x, z: e.z },
      f = toYou(g, e.x, e.z),
      L = clamp(Math.hypot(p.x - e.x, p.z - e.z) + 3.5, 6, 10),
      q = onFloor(g, e.x + Math.sin(f) * L, e.z + Math.cos(f) * L),
      F = Math.atan2(q.x - s.x, q.z - s.z),
      len = Math.hypot(q.x - s.x, q.z - s.z),
      w = 0.85;
    e.aim = F;
    M.strike('dash', w * c.q);
    c.mark('line', s.x, s.z, { len, w: 2.3, yaw: F, dur: w });
    sfx('warn', w * c.q);
    c.at(w - 0.32, () => glint(g, M));
    c.at(w, () => {
      M.slide = 1;
      glide(g, e, c.live, q.x, q.z, 0.13 * c.q, () => (M.slide = 0));
      sfx('heavy');
      g.shake(0.4);
      g.fx.sparks(s.x, 1.2, s.z, 12, [HOT, 0xffffff], 18, Math.sin(F), Math.cos(F), 1.5);
      g.blow(e, inLine(s.x, s.z, F, len, 2.3), c.dm * 1.15);
    });
  });
  c.end(1.25, 0.9);
}
// blades locked. Hold or hammer the attack button; there is nothing else to read but which way the two of you are sliding
function bind(g, e) {
  const M = e.m,
    p = g.p,
    h = g.hero,
    L = { v: 0 },
    a0 = toYou(g, e.x, e.z),
    side = a0 >= 0 ? PI / 2 : -PI / 2; // they wheel round until the camera sees them both
  let a = a0,
    S = Math.sin(a),
    C = Math.cos(a);
  drop(g, e);
  const c = g.bossTurn(e);
  e.lock = L;
  e.fix = e.immune = true;
  e.aim = a;
  e.next = 9;
  CLIPS.lock ??= prepareClip([mine]);
  p.act = { id: 'lock', t: 0, dur: 1e9 };
  p.buf = null;
  h.face = a + PI;
  h.spin = h.tumble = 0;
  h.play('lock', 1e9);
  M.pose('bind', 0, 20);
  g.ui.toast('Hold attack and push', 1800);
  g.freeze = Math.max(g.freeze, 0.12);
  g.fx.star(e.x + S * 1.4, 2, e.z + C * 1.4, 2.6, PALE);
  g.post.wave(e.x + S * 1.4, 1.6, e.z + C * 1.4, 0.9, g.cam);
  g.shake(0.6);
  g.buzz(30);
  sfx('clang');
  sfx('heavy');
  // where the blades cross, before either gives ground
  const cx = e.x + S * 1.45,
    cz = e.z + C * 1.45;
  let t = 0,
    was = g.in.attack,
    spark = 0;
  g.tasks.push((s) => {
    if (e.lock !== L || g.boss !== e) return false;
    if (p.act?.id !== 'lock') {
      // slipped out of it
      e.lock = null;
      e.immune = false;
      if (!p.dead) {
        M.pose('spent');
        c.end(0, 0.8);
      }
      return false;
    }
    t += s;
    const on = g.in.attack;
    if (on && !was) L.v += 0.075;
    was = on;
    L.v += ((on ? 0.74 : 0) - (c.two ? 0.38 : 0.31) - 0.16 * Math.sin(t * 6) - (on ? 0 : 0.3)) * s;
    a += angDiff(a, side) * (1 - Math.exp(-2.6 * s));
    S = Math.sin(a);
    C = Math.cos(a);
    e.aim = a;
    const out = clamp(L.v, -1, 1) * -2.8 + Math.sin(t * 6) * 0.16,
      E1 = onFloor(g, cx + S * (out - 1.45), cz + C * (out - 1.45)),
      P1 = onFloor(g, cx + S * (out + 1.2), cz + C * (out + 1.2), 0.6);
    e.x = damp(e.x, E1.x, 14, s);
    e.z = damp(e.z, E1.z, 14, s);
    p.x = damp(p.x, P1.x, 14, s);
    p.z = damp(p.z, P1.z, 14, s);
    p.inv = Math.max(p.inv, 0.1);
    p.mx = p.mz = p.vx = p.vz = 0;
    h.face = a + PI;
    g.closeT = 0.25;
    M.shiver = 0.5 + Math.abs(L.v);
    if ((spark -= s) <= 0) {
      spark = 0.07;
      const X = (e.x + p.x) / 2,
        Z = (e.z + p.z) / 2,
        ours = L.v > 0;
      g.fx.sparks(X, 2, Z, 4, ours ? [0xb0406f, 0xffffff] : [HOT, 0xffffff], 11 + Math.abs(L.v) * 8);
      if (Math.random() < 0.35) g.fx.star(X, 2, Z, 1.3 + Math.abs(L.v) * 1.4, ours ? 0xd9b8ff : PALE);
      g.shake(0.16 + Math.abs(L.v) * 0.1);
      if (Math.random() < 0.3) sfx('clang', 0.35);
    }
    if (Math.abs(L.v) < 1) return true;
    const won = L.v > 0,
      X = (e.x + p.x) / 2,
      Z = (e.z + p.z) / 2;
    M.shiver = 0;
    e.immune = false;
    unlock(g, e);
    g.fx.star(X, 1.8, Z, 3.2, won ? 0xffe6c4 : PALE);
    g.fx.ring(X, Z, 5, won ? 0x9a6bff : HOT, 0.45);
    g.fx.sparks(X, 1.8, Z, 30, won ? [0xb0406f, 0xffffff] : [HOT, 0xffffff], 20);
    g.post.wave(X, 1.6, Z, 1.5, g.cam);
    g.post.kick = 1;
    g.buzz(50);
    sfx('big');
    if (won) {
      sfx('parry');
      const q = onFloor(g, e.x - S * 3.6, e.z - C * 3.6);
      stagger(g, e, 3);
      const id = e.era;
      glide(g, e, () => g.boss === e && !e.dead && e.era === id, q.x, q.z, 0.35);
      g.num(e, 'Overpowered', 'crit');
      p.um = Math.min(100, p.um + 25);
      g.hit(e, 3.2, { crit: true, knock: 0 });
      if (!e.yielded && !e.dead) g.ui.say('Good. Again.');
      e.yielded = 1;
    } else {
      p.inv = 0;
      M.strike('rise', 0.14);
      g.bossHit(c.dm * 1.1, e);
      p.vx += S * 15;
      p.vz += C * 15;
      c.end(0.5, 0.9);
    }
    return false;
  });
}

function start(g, B) {
  const e = g.bossEnter(B, 5.1, B.x, B.z),
    M = e.m,
    q = g.cam.aspect < 1 ? 1.32 : 1.4;
  e.fix = true;
  e.era = 0;
  e.ringR = e.ringTo = B.r;
  e.line = new T.Mesh(
    new T.RingGeometry(B.r - 0.1, B.r + 0.45, 60).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: new T.Color(0xff8a3a).multiplyScalar(1.5) }),
  );
  e.line.position.y = -1.63;
  e.line.visible = false;
  g.wall.add(e.line);
  e.face = e.aim = toYou(g, e.x, e.z);
  M.root.position.set(e.x, 0, e.z);
  M.root.rotation.y = e.face;
  M.pose('kneel', 0, 1);
  M.blaze = 0.0;
  const a = e.face + 0.62;
  g.film(
    4.9,
    (k) => {
      const u = smooth(clamp(k / 0.42, 0, 1)),
        v = smooth(clamp((k - 0.4) / 0.6, 0, 1)),
        r = (lerp(6.6, 4.3, u) + v * 3) * q,
        b = a - 0.5 + u * 0.55 + v * 0.2;
      return [e.x + Math.sin(b) * r, lerp(3.4, 1.0, u) + v * 0.7, e.z + Math.cos(b) * r, e.x, lerp(1.1, 1.35, u) + v * 0.95, e.z];
    },
    0.5,
    0.8,
  );
  g.cine.lock = true;
  const at = (t, f) => g.after(t, () => g.boss === e && !e.dead && f());
  at(0.7, () => g.ui.say('I sent the others home. They would only clap.'));
  at(1.9, () => {
    M.pose('salute', 0, 3.2);
    sfx('sheath');
  });
  at(2.35, () => {
    sfx('ready');
    sfx('heavy');
    g.fx.ring(e.x, e.z, 5, HOT, 0.7);
    let k = 0;
    g.tasks.push((s) => {
      k = Math.min(1, k + s * 2.6);
      M.blaze = k;
      M.toWorld(M.tip, LONG * k);
      g.fx.sparks(M.tip.x, M.tip.y, M.tip.z, 2, [HOT, 0xffffff], 7);
      return k < 1;
    });
  });
  at(3.9, () => {
    M.pose('drag', 0, 12);
    M.swing = 1;
    sfx('swing', 0);
    g.fx.dust(e.x, e.z, 10, 2.4, 0xfff0d8);
  });
  at(4.35, () => M.pose('rest'));
  at(4.9, () => {
    e.immune = e.fix = false;
    e.aim = undefined;
  });
}

function think(g, e, dt, d, ang, go) {
  const p = g.p,
    M = e.m,
    f = e.hp / e.max;
  M.look = damp(M.look, p.dead ? 0 : clamp(angDiff(e.face, ang), -1, 1), 8, dt);
  M.foot = (x, z, v) => v > 2 && g.fx.dust(x, z, 2, 0.5, 0xfff0d8);
  if (e.aim !== undefined && e.fix) e.face += angDiff(e.face, e.aim) * (1 - Math.exp(-(e.slow || 15) * dt));
  // the ring, drawn in and let out again
  if (e.ringT > 0 && (e.ringT -= dt) <= 0) e.ringTo = e.B.r;
  if (e.ringR !== e.ringTo && g.world.lock) {
    const s = 6.5 * dt;
    e.ringR = Math.abs(e.ringTo - e.ringR) < s ? e.ringTo : e.ringR + Math.sign(e.ringTo - e.ringR) * s;
    g.world.lock.r = e.ringR;
    e.line.visible = e.ringR < e.B.r;
    g.wall.material.uniforms.a.value = e.line.visible ? 0.85 : 0.5;
    g.wall.scale.x = g.wall.scale.z = (e.ringR + 0.4) / (e.B.r + 0.4);
  }
  if (p.act?.id === 'lock' && !e.lock) unlock(g, e);
  e.next -= dt;
  if (p.dead) {
    e.ward = null;
    return;
  }
  if (e.phase === 1 && f < 0.5 && !e.lock) return remember(g, e);
  if (!e.fix) {
    // the measure: just out of reach, always going round
    e.side ??= 1;
    if ((e.sideT = (e.sideT ?? 2) - dt) < 0) {
      e.sideT = rand(1.4, 3);
      e.side *= -1;
    }
    if (d > 6.2) go(ang, e.d.spd * e.sp * (e.phase > 1 ? 1.35 : 1.1));
    else if (d < 3.4) go(ang + PI + e.side * 0.7, e.d.spd * 0.75);
    else go(ang + e.side * 1.45, e.d.spd * 0.5);
  }
  if (e.next > 0) return;
  const c = g.bossTurn(e),
    L = SEQ[e.phase - 1];
  e.slow = 0;
  MOVES[L[e.i++ % L.length]](g, e, c);
}

/* ---------- the dark underneath ---------- */
function remember(g, e) {
  const M = e.m,
    q = g.cam.aspect < 1 ? 1.32 : 1.65;
  drop(g, e);
  e.phase = 2;
  e.immune = e.fix = true;
  e.next = 4.5;
  e.i = 0;
  e.vuln = 0;
  g.bolts = [];
  e.face = toYou(g, e.x, e.z);
  const a = e.face - 0.75;
  g.film(
    4.2,
    (k) => {
      const u = smooth(clamp((k - 0.3) / 0.45, 0, 1)),
        r = lerp(3.9, 7, u) * q,
        b = a - 0.1 + k * 0.5;
      return [e.x + Math.sin(b) * r, lerp(1.3, 1.5, u), e.z + Math.cos(b) * r, e.x, lerp(1.45, 2.3, u), e.z];
    },
    0.3,
    0.7,
  );
  g.cine.lock = true;
  M.pose('clutch', 0, 11);
  M.crack = 0.35;
  M.shiver = 1;
  sfx('shatter');
  g.shake(0.5);
  g.freeze = 0.12;
  const at = (t, f) => g.after(t, () => g.boss === e && !e.dead && f());
  for (let k = 0; k < 4; k++)
    at(0.2 + k * 0.24, () => {
      g.fx.shards(e.x, 1.8, e.z, 5, [0xffffff, 0xffd98a], 4);
      g.shake(0.25);
      sfx('hit', 0.6);
    });
  at(0.5, () => g.ui.say('Ah. So that is where I buried it.'));
  at(1.35, () => {
    setMood(2, { phase: 2 });
    M.shiver = 0;
    M.crack = 0.8;
    M.pose('aloft', 0, 5);
    let k = 0;
    g.tasks.push((s) => {
      k = Math.min(1, k + s * 0.9);
      M.dark = 0.44 * k;
      return k < 1 && g.boss === e;
    });
    sfx('shatter');
    sfx('big');
    g.freeze = 0.12;
    g.shake(1);
    g.post.kick = 1;
    g.post.wave(e.x, 2, e.z, 2, g.cam);
    g.fx.shards(e.x, 2.4, e.z, 34, [0xffffff, 0xffd98a, 0xfff1e0], 9);
    g.fx.burst(e.x, 1.8, e.z, 20, [0x2a0f66, 0x9a6bff], 7);
    g.fx.ring(e.x, e.z, 10, 0x6b2468, 0.8);
    g.fx.crack(e.x, e.z, 4.5, 30);
  });
  at(2.9, () => {
    M.pose('rest', 0, 10);
    g.fx.ring(e.x, e.z, 6, HOT, 0.5);
    sfx('swing', 0);
  });
  at(3.7, () => {
    e.immune = e.fix = false;
  });
}

/* ---------- on their feet ---------- */
function die(g, e) {
  const M = e.m,
    END = 3.35, // on the slowed clock, so twice that
    q = g.cam.aspect < 1 ? 1.3 : 1.25;
  drop(g, e);
  g.bossFell(e);
  g.slow = 0.5;
  g.freeze = 0.2;
  g.post.kick = 1;
  g.buzz(100);
  e.face = toYou(g, e.x, e.z);
  const a = e.face + 0.7;
  g.film(
    8,
    (k) => {
      const t = (k * 8) / 2, // the slowed clock
        u = smooth(clamp((t - 0.3) / 1, 0, 1)),
        v = smooth(clamp((t - 1.55) / 0.95, 0, 1)),
        out = smooth(clamp((t - 3.25) / 0.6, 0, 1)),
        r = (lerp(6, 3.7, u) - v * 0.75 + out * 5) * q,
        b = a - t * 0.13;
      return [
        e.x + Math.sin(b) * r,
        lerp(2.2, 1.25, u) + v * 1.55 + out * 1.6,
        e.z + Math.cos(b) * r,
        e.x,
        lerp(1.9, 1.5, u) + v * 1.35 - out * 1.2,
        e.z,
      ];
    },
    0.25,
    0.9,
  );
  g.cine.lock = true;
  setMood(0);
  sfx('big');
  sfx('shatter');
  g.shake(1);
  g.fx.shards(e.x, 2.2, e.z, 30, [0xffffff, 0xffd98a], 8);
  M.crack = 1;
  M.pose('reel', 0, 14);
  M.jab(2);
  e.kx = e.kz = e.sqv = 0;
  let t = 0;
  g.tasks.push((dt) => {
    if (t >= END) return false;
    t += dt;
    M.look = damp(M.look, 0, 4, dt);
    M.dark = Math.max(M.dark, ease(1.35, 2.3, t));
    M.helmOff = t > 1.5 ? (t - 1.5) * 1.25 : 0;
    M.blaze = 1 - 0.45 * ease(1.2, 2.4, t);
    M.root.position.set(e.x, 0, e.z);
    M.root.rotation.set(0, e.face, 0);
    M.root.scale.setScalar(1);
    const w = clamp((t - END + 0.35) / 0.35, 0, 1);
    M.mat.userData.u.uFlashC.value.set(0xffe2b0).multiplyScalar(1.6);
    M.mat.userData.u.uFlash.value = w * w * 0.85;
    M.update(g.time + e.ph, dt, 0);
    if (t > 1.3 && Math.random() < 0.6)
      g.fx.mote(e.x + rand(-0.7, 0.7), rand(0.4, 3), e.z + rand(-0.7, 0.7), {
        c: pick([0xffc45a, 0xffeec0, 0x9a6bff]),
        vy: rand(0.8, 2.2),
        s: rand(0.1, 0.24),
        l: 0.9,
        drag: 1,
      });
    return true;
  });
  g.after(0.42, () => {
    // out of habit
    M.pose('kneel', 0, 7);
    sfx('land');
  });
  g.after(0.75, () => g.ui.say('I only ever meant to kneel the once.'));
  g.after(1.5, () => {
    sfx('shatter');
    g.fx.shards(e.x, 1.9, e.z, 10, [0xffffff, 0xffd98a], 4);
  });
  // and then not
  g.after(1.75, () => M.pose('salute', 0, 3.6));
  g.after(2.35, () => sfx('ready'));
  g.after(END, () => {
    g.slow = 1;
    g.freeze = 0.1;
    g.fx.shatter('boss:duel', M.root, 0, 0, 1.4);
    g.fx.sparks(e.x, 2, e.z, 50, [0xffc45a, 0xfff0c0, 0xb0406f], 20);
    g.fx.crack(e.x, e.z, 5, 9);
    g.fx.burst(e.x, 1.8, e.z, 24, [0x2a0f66, 0x9a6bff, 0xb0406f], 8);
    g.post.wave(e.x, 2, e.z, 2.2, g.cam);
    g.post.kick = 1;
    g.shake(1);
    g.buzz(100);
    g.fx.beam(e.x, e.z, 2.4, 0x6b2468, 1.4, 24);
    g.fx.ring(e.x, e.z, 12, 0x6b2468, 1);
    left(g, e.x, e.z, e.face);
    g.bossSpoils(e);
  });
}
// the sword stands where its owner stood, and what held it together goes out
function left(g, x, z, f) {
  const o = new T.Group(),
    m = charMat(0xffd9a0, 0.2, { cut: mended(), ...LOOK }),
    u = dress(m, true);
  o.add(new T.Mesh(unpack(mesh.sword), m));
  plant(o, x, z, f);
  g.fx.add(o, 14, (t) => {
    const s = t * 14,
      k = 1 - ease(1.5, 5, s);
    u.uHot.value = 1.6 * k;
    o.position.y = LONG * 0.74 - ease(12, 14, s) * 3.6;
  });
}

export const duel = {
  name: 'Sorrel, the First to Kneel',
  title: 'the First to Kneel',
  hp: 10000,
  spd: 3.7,
  r: 1.05,
  dmg: 46,
  model,
  start,
  think,
  die,
  warm: (g) => [new T.Mesh(g.waits.trail.m.geometry, g.waits.trail.m.material)], // the ribbon behind the blade
};
