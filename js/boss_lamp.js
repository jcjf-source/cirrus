// Ignace, the Lamplighter: far too tall, too many joints, a bunch of lanterns where a face should be.
// There are two of him, one for each painting in concept-art/bosses (tools/boss_lamp.mjs): the melting coat he tends his lamps in, and
// what stands in it once he opens. Both hang on one set of bones. The feet, and later the hands, are planted in the world and really step.
// The fight is about light: what it lights burns you, and what you put out is yours.
import { T, Geo, TAU, clamp, lerp, damp, angDiff, rand, sph, cyl, cone, pbr, glowMat } from './gfx.js';
import { unpack } from './mesh.js';
import { standIn } from './standin.js';
import { PAINT, sheet } from './painted.js';
import { DANGER } from './fx.js';
import { chainCast, snuffRush } from './lamp_attacks.js';
import { echoShape } from './court_rules.js';
import { inLane } from './shelf.js';
import { syncWarning } from './attack_shapes.js';
import { sfx, setMood, step } from './audio.js';
import mesh from './mesh/boss_lamp.js';

const PI = Math.PI,
  smooth = (k) => k * k * (3 - 2 * k),
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

/* ---------- bones ---------- */
const UPPER = 1.65, // shoulder to elbow
  FORE = 1.6,
  LEG = 1.82, // hip to knee, and knee to ankle
  SHOULDER = [0.78, 6.05],
  ELBOW = SHOULDER[0] + UPPER,
  WRIST = ELBOW + FORE,
  HIPS = [0.3, 4.0],
  POLE = 7.2;
// the middle of the big lantern, and of the six round it: on their arms, and once they crowd round to look
const FACE = [0, 8.08, 0.05],
  ROUND = [[-0.7, 8.02, 0.32], [0.72, 8.04, 0.26], [-1.0, 7.52, 0.2], [1.06, 7.55, 0.16], [-0.46, 7.5, -0.42], [0.46, 7.5, -0.46]],
  CROWD = [[-0.74, 8.12, 0.3], [0.74, 8.62, -0.15], [-0.86, 7.52, 0.34], [0.9, 7.86, 0.08], [-0.3, 7.22, 0.5], [0.42, 7.26, 0.36]],
  LEAN = [0.14, -0.1, 0.22, -0.12, 0.12, -0.08]; // prettier-ignore
const REST_AT = [
  [0, 4.1, 0], [0, 4.75, 0], [0, 5.5, 0], [0, 6.5, 0], [0, 6.88, 0], [0, 7.25, 0], [0, 8.86, 0.02], ...ROUND, // pelvis, spine, chest, neck, neck, head, hat, six lanterns
]; // prettier-ignore
for (const [x, y, z] of [
  [...SHOULDER, 0],
  [ELBOW, SHOULDER[1], 0],
  [WRIST, SHOULDER[1], 0],
  [WRIST + 0.42, SHOULDER[1] + 0.02, 0], // three fingers together, then their claws
  [WRIST + 0.71, SHOULDER[1] + 0.04, 0],
  [WRIST + 0.42, SHOULDER[1] + 0.02, 0.14], // the finger it points with
  [WRIST + 0.73, SHOULDER[1] + 0.04, 0.18],
  [...HIPS, 0],
  [HIPS[0], HIPS[1] - LEG, 0],
  [HIPS[0], 0.36, 0],
])
  REST_AT.push([x, y, z], [-x, y, z]);
const HIP = [[0.3, 4.3, 0.2], [-0.3, 4.3, 0.2], [0.3, 4.3, -0.2], [-0.3, 4.3, -0.2]]; // prettier-ignore
REST_AT.push(...HIP, ...HIP.map(([x, , z]) => [x * 1.9, 2.3, z * 2]), [0, 0, -4], [0, POLE + 0.36, -3.34], [...SHOULDER, 0], [-SHOULDER[0], SHOULDER[1], 0]);
const [HEAD, HAT, LAMP, UP, HAND, FINGER, POINT, THIGH, COAT, TAIL, ROD, HOOK, CAPE] = [5, 6, 7, 13, 17, 19, 23, 27, 33, 37, 41, 42, 43];

/* ---------- poses ----------
   pel   hips: height, forward      bend  hips, waist, chest pitch     neck  two joints of it, then the head
   L R   a hand: where (left, up, forward), where the fingers point, where the palm faces; c curls the fingers
   el    which way the elbows bulge (out, up, forward)
   P az el pg   the pole: a point on it, the way it points, and how far up the pole that point is
   gR gL        how much each hand holds on to it, sL how far up from the point the left one holds
   ft    feet: apart, one ahead of the other    fp  1 = feet walk, 0 = feet go to F
   hp    1 = hands walk, set H apart and ahead of the hips
   ix    1 = the first finger of its left hand stays straight    cant  the neck, leaning to its right
   level its face stays upright, and turned to whoever it looks at
   sp    which way the crook of the pole opens: 0 ahead, 1 out to its right   */
const REST = {
  // as in concept-art/bosses/ignace_option_a_tending.jpg
  pel: [3.92, -0.05],
  bend: [0.0, 0.03, 0.04],
  neck: [0.06, -0.06, -0.02],
  cant: 0.22,
  level: 1, // it keeps its face upright whatever the neck does
  twist: 0,
  roll: 0,
  L: [2.0, 3.25, 0.75],
  Lf: [0.12, -0.98, 0.18],
  Lp: [-0.75, 0, -0.65],
  R: [-1.4, 3, 0.9],
  Rf: [0.4, 0.1, 0.9],
  Rp: [0.9, 0, -0.2],
  c: 0.32,
  ix: 0,
  el: [0.55, -0.7, -0.45],
  P: [-2.4, 4.8, 1.0],
  az: -1.5,
  tilt: 1.44,
  pg: 4.75,
  sp: 1,
  gR: 1,
  gL: 0,
  sL: 1.4,
  ft: [0.62, 0.12],
  fp: 1,
  F: [0.5, 0.35, 0],
  hp: 0,
  H: [1.7, 1.7],
  flare: 0, // the coat held open
  bloom: 0, // lanterns drawn apart
  hat: 0,
  lit: 1,
  shiver: 0,
  k: 4.5,
};
const POSES = {
  rest: {},
  // the same, once it is open: ignace_option_b_open.jpg. Low, wide, its face pushed out at you and one finger up
  leer: { pel: [3.5, -0.3], bend: [0.14, 0.22, 0.2], neck: [0.75, 0.25, -1.3], cant: 0.62, twist: -0.5, L: [-0.35, 4.6, 2.0], Lf: [-0.5, 0.85, 0.15], Lp: [-0.6, -0.3, -0.75], c: 1.35, ix: 1, el: [1, -0.75, 0.1], P: [-2.1, 4.6, 1.25], az: -1.5, tilt: 1.42, pg: 4.65, ft: [0.98, 0.28], flare: 0.45, k: 4.5 },
  // a heap of cloth with something in it
  heap: { level: 0.45, pel: [1.15, -0.2], bend: [0.5, 0.75, 0.6], neck: [0.7, 0.5, 0.3], L: [0.75, 0.5, 1.2], Lf: [-0.6, 0, 0.8], Lp: [0, -1, 0], P: [-1.3, 0.9, 0.7], tilt: 1.45, pg: 0.95, ft: [0.75, 0.2], lit: 0.12, hat: 0.35, k: 3 },
  // drawn up to its whole height
  tall: { pel: [4.0, 0], bend: [-0.03, -0.04, 0], neck: [-0.05, 0.1, 0.32], L: [0.9, 3.4, 0.5], P: [-1.35, 4.6, 0.8], tilt: 1.52, pg: 4.6, ft: [0.3, 0.1], el: [1, 0, -0.3], lit: 1.15, k: 2.4 },
  cockR: { pel: [3.0, -0.5], bend: [0.15, 0.3, 0.25], twist: -0.85, P: [-1.15, 3.1, 0.35], az: -2.35, tilt: 0.12, pg: 2.7, gL: 1, sL: 1.2, neck: [0.2, -0.35, -1.05], ft: [0.85, 0.5], c: 1.1, k: 6 },
  cockL: { pel: [3.0, -0.5], bend: [0.15, 0.3, 0.25], twist: 0.85, P: [1.05, 3.0, 0.4], az: 2.35, tilt: 0.12, pg: 3.6, gL: 1, sL: -1.2, neck: [0.2, -0.35, -1.05], ft: [0.85, -0.5], c: 1.1, k: 6 },
  passL: { pel: [2.7, 0.1], bend: [0.25, 0.4, 0.3], twist: 0.9, P: [0.75, 2.5, 1.2], az: 1.75, tilt: -0.16, pg: 2.7, gL: 1, sL: 1.2, neck: [0.1, -0.55, -1.0], ft: [0.95, -0.4], c: 1.1, k: 13 },
  passR: { pel: [2.7, 0.1], bend: [0.25, 0.4, 0.3], twist: -0.9, P: [-0.75, 2.5, 1.2], az: -1.75, tilt: -0.16, pg: 3.6, gL: 1, sL: -1.2, neck: [0.1, -0.55, -1.0], ft: [0.95, 0.4], c: 1.1, k: 13 },
  // the butt of the pole, lifted and brought down
  heave: { pel: [4.0, -0.2], bend: [-0.05, -0.1, -0.1], P: [-0.35, 5.2, 1.0], az: 0, tilt: 1.5, pg: 3.2, gL: 1, sL: 1.0, neck: [0.1, 0.3, 0.3], c: 1.1, k: 7 },
  thud: { pel: [2.5, -0.1], bend: [0.35, 0.5, 0.3], P: [-0.35, 3.1, 1.1], az: 0, tilt: 1.52, pg: 3.1, gL: 1, sL: 1.0, neck: [0, -0.6, -1.1], ft: [0.9, 0.2], c: 1.1, k: 18 },
  // a lantern swung back, and let go
  toss0: { pel: [3.2, -0.6], bend: [-0.1, -0.1, -0.2], twist: 0.7, L: [1.9, 5.2, -1.6], Lf: [0.2, 0.6, -0.7], Lp: [0, 0.6, 0.7], c: 0.7, neck: [0.2, -0.3, -0.5], k: 7 },
  toss1: { pel: [3.2, 0.1], bend: [0.25, 0.4, 0.3], twist: -0.5, L: [0.7, 4.2, 3.4], Lf: [0, 0.35, 0.95], Lp: [0, -0.6, 0.6], c: -0.1, neck: [0.2, -0.6, -1.05], k: 15 },
  // one long finger to where the mouth would be
  hush: { pel: [3.5, -0.1], bend: [0.25, 0.45, 0.45], neck: [0.35, -0.6, -1.05], L: [0.35, 4.5, 3.3], Lf: [-0.12, 1, -0.2], Lp: [-0.4, 0, -0.9], c: 0.05, el: [1, -0.1, 0], hat: 0.25, lit: 0.6, k: 4.5 },
  pour: { pel: [4.0, 0], bend: [-0.1, -0.12, -0.12], neck: [0.15, 0.15, -0.3], P: [-0.6, 6.6, 1.0], az: 0, tilt: 0.25, pg: 3.4, gL: 1, sL: 1.7, c: 1.1, flare: 0.5, ft: [0.6, 0], lit: 1.4, k: 5 },
  // like a man fishing
  back: { pel: [3.2, -0.6], bend: [-0.1, -0.1, -0.15], P: [-0.3, 4.6, 0.4], az: 0, tilt: 2.35, pg: 1.6, gL: 1, sL: -1.1, c: 1.1, neck: [0.2, -0.1, -0.6], ft: [0.5, 0.8], k: 6 },
  cast: { pel: [3.0, 0.3], bend: [0.3, 0.4, 0.25], P: [-0.2, 3.3, 1.9], az: 0, tilt: 0.12, pg: 1.6, gL: 1, sL: -1.1, c: 1.1, neck: [0, -0.6, -1.0], ft: [0.5, 0.9], k: 16 },
  yank: { pel: [3.0, -0.9], bend: [-0.1, -0.2, -0.2], P: [-0.4, 3.7, 0.6], az: 0, tilt: 0.75, pg: 1.6, gL: 1, sL: -1.1, c: 1.1, neck: [0.3, -0.1, -0.5], ft: [0.5, 0.9], k: 15 },
  // folded over, walking on its hands, the feet holding the pole above its back
  crawl: { pel: [3.5, -1.15], bend: [1.25, 0.45, 0.35], neck: [0.1, -0.75, -1.5], hp: 1, H: [1.75, 1.7], fp: 0, F: [0.3, 5.6, -1.3], el: [0.75, 0.9, -0.35], P: [0, 5.35, -1.3], az: 0, tilt: 0.45, pg: 3.4, gR: 0, gL: 0, c: -0.15, k: 6 },
  rear: { pel: [3.7, -1.4], bend: [1.15, 0.4, 0.25], neck: [0, -0.7, -1.5], hp: 1, H: [1.9, 1.6], fp: 0, F: [0.3, 6.1, -1.9], el: [0.75, 0.9, -0.35], P: [0, 5.75, -1.9], az: 0, tilt: 1.15, pg: 3.4, gR: 0, gL: 0, c: -0.15, lit: 1.3, k: 7 },
  sting: { pel: [4.0, -0.4], bend: [1.45, 0.45, 0.3], neck: [0.1, -0.8, -1.5], hp: 1, H: [1.9, 1.5], fp: 0, F: [0.3, 5.3, 0.6], el: [0.75, 0.9, -0.35], P: [0, 5.1, 0.3], az: 0, tilt: -0.62, pg: 3.4, gR: 0, gL: 0, c: -0.15, k: 18 },
  // reaching down for something, then lifting it by the scruff
  lift0: { pel: [2.2, 0], bend: [0.6, 0.6, 0.3], neck: [0, -0.6, -0.8], L: [0.7, 0.45, 3.1], Lf: [0, -0.5, 0.85], Lp: [0, -0.9, -0.4], c: 0.1, ft: [0.8, 0.5], k: 4 },
  lift1: { pel: [3.9, -0.2], bend: [-0.05, -0.1, -0.1], neck: [0.2, 0, -0.35], L: [1.3, 5.9, 2.2], Lf: [0, 0.9, 0.4], Lp: [0, 0.6, 0.7], c: 0.9, flare: 0.4, lit: 1.3, k: 4 },
  // as wide and as tall as it goes, so there is a shadow worth standing in
  cross: { pel: [4.1, 0], bend: [-0.05, -0.08, -0.05], neck: [0.05, 0.1, -0.1], L: [3.5, 5.7, 0.4], Lf: [0.9, 0.35, 0.1], Lp: [0, -0.5, 0.8], P: [-2.9, 5.2, 0.4], az: 0, tilt: 1.5, pg: 5.2, c: -0.05, el: [0, 1, -0.2], flare: 1.3, ft: [0.7, 0], lit: 1.3, k: 3.5 },
  // spent: this is when to hit it
  spent: { level: 0.45, pel: [2.15, -0.45], bend: [0.5, 0.65, 0.45], neck: [0.4, 0.0, -0.8], P: [-0.5, 2.7, 1.5], az: 0, tilt: 1.42, pg: 2.75, gL: 1, sL: 0.7, c: 1.1, ft: [0.85, 0.35], hat: 0.3, lit: 0.42, k: 5 },
  down: { level: 0.45, pel: [1.9, -1.4], bend: [1.0, 0.45, 0.35], neck: [0.3, -0.1, -0.7], hp: 1, H: [1.5, 2.3], P: [2.0, 0.25, 0.9], az: 0.5, tilt: 0.0, pg: 3, gR: 0, gL: 0, c: 0, ft: [0.7, 0.2], fp: 1, el: [0.9, 0.5, -0.2], hat: 0.35, lit: 0.42, k: 6 },
  clutch: { level: 0.7, pel: [2.9, -0.3], bend: [0.2, 0.35, 0.3], neck: [0.25, -0.2, -0.45], L: [0.95, 5.0, 1.75], Lf: [-0.4, 0.9, 0.1], Lp: [-0.9, 0, -0.3], R: [-0.95, 5.0, 1.75], Rf: [0.4, 0.9, 0.1], Rp: [0.9, 0, -0.3], gR: 0, P: [-2.2, 3, 0.6], c: 0.4, shiver: 1, lit: 0.9, hat: 0.3, k: 6 },
  burst: { pel: [4.05, 0], bend: [-0.15, -0.2, -0.2], neck: [0.2, 0.1, 0.45], L: [2.9, 5.9, 0.5], Lf: [0.7, 0.6, 0.2], Lp: [0, 0, 1], P: [-2.6, 4.6, 0.6], tilt: 1.4, pg: 4.6, c: -0.15, el: [0.2, 1, -0.3], bloom: 0.55, flare: 1, lit: 0.95, k: 15 },
  // on its knees, coat open, holding out the last lantern of the seven: its own head
  kneel: { level: 0.45, pel: [1.55, -0.9], bend: [0.35, 0.5, 0.45], neck: [0.75, 0.35, -1.6], cant: 0.1, L: [0.75, 1.9, 2.5], Lf: [-0.4, 0.5, 0.75], Lp: [-0.4, 0.8, -0.2], R: [-0.75, 1.9, 2.5], Rf: [0.4, 0.5, 0.75], Rp: [0.4, 0.8, -0.2], gR: 0, P: [-2.4, 0.2, 0.4], az: -0.6, tilt: 0.01, pg: 3, c: 0.35, ft: [0.7, 0.5], flare: 1.4, hat: 0.9, shiver: 0.4, lit: 0.55, k: 3 },
}; // prettier-ignore
// what is not resting has the crook turned ahead of it, unless it says so
for (const n in POSES) if (!['rest', 'leer', 'tall', 'hush'].includes(n)) POSES[n].sp ??= 0;
const KEYS = Object.keys(REST).filter((k) => k !== 'k'),
  AT = {};
let size = 0;
for (const k of KEYS) {
  AT[k] = size;
  size += Array.isArray(REST[k]) ? REST[k].length : 1;
}
const POSE = Object.fromEntries(
  Object.entries(POSES).map(([k, o]) => {
    const q = { ...REST, ...o };
    return [k, { v: Float32Array.from(KEYS.flatMap((n) => q[n])), k: q.k }];
  }),
);

/* ---------- the thing in the last lantern ---------- */
function keptOne() {
  // small, dark, sitting with its arms round its knees. You have seen that shape in puddles
  const g = new Geo(),
    D = [0x160a33, 0x3a1f7c],
    v = 0xc9a0ff;
  g.add(sph(0.17, 10), D, { p: [0, 0.3, 0.02], s: [1, 1.05, 0.95] })
    .add(cone(0.06, 0.24, 5), D, { p: [0.1, 0.49, -0.03], r: [-0.4, 0, -0.45] })
    .add(cone(0.06, 0.24, 5), D, { p: [-0.1, 0.49, -0.03], r: [-0.4, 0, 0.45] })
    .add(sph(0.18, 9), D, { p: [0, 0.03, 0], s: [0.95, 1.05, 0.85] })
    .add(sph(0.08, 7), D, { p: [0.09, 0.02, 0.15], s: [0.8, 1.3, 0.9] })
    .add(sph(0.08, 7), D, { p: [-0.09, 0.02, 0.15], s: [0.8, 1.3, 0.9] })
    .add(sph(0.036, 6), v, { p: [0.065, 0.31, 0.17], s: [0.8, 1.35, 0.5] })
    .add(sph(0.036, 6), v, { p: [-0.065, 0.31, 0.17], s: [0.8, 1.35, 0.5] });
  return g.build();
}

/* ---------- the model ---------- */
const X = V(), Y = V(), Z = V(), A = V(), H = V(), J = V(), D = V(), W = V(), Q = V(),
  m4 = new T.Matrix4(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), eu = new T.Euler(), DOWN = V(0, -1, 0); // prettier-ignore

// the paintings he is made from (tools/ignace.py). They have to be here before he is
const SKIN = 'art/boss/ignace.webp';
export const painted = () => sheet(SKIN);
// drips hang straight down and flames stand straight up, whichever way he leans. `mark` says how far along one a point is
const PLUMB = `#include <skinning_vertex>
  { vec3 up=(bindMatrixInverse*(skinMatrix*(bindMatrix*vec4(0.,1.,0.,0.)))).xyz; transformed+=(vec3(0.,1.,0.)-up)*(mark.y-mark.x); }`;
// lays the paintings on. `paint` holds a place on the sheet, how much of it shows, and how deep in shadow it lies
function skinned(mat) {
  const u = mat.userData.u,
    base = mat.onBeforeCompile;
  u.uArt = { value: sheet.now(SKIN) };
  u.uFace = { value: new T.Vector4() }; // where the bunch of lanterns is, and how bright
  u.uTip = { value: new T.Vector4() }; // the one on the pole
  mat.onBeforeCompile = (s) => {
    base(s);
    s.vertexShader =
      'varying vec3 vAt; varying vec3 vTo;\n' +
      PAINT.vs +
      s.vertexShader.replace('#include <begin_vertex>', PAINT.vsMain).replace('#include <skinning_vertex>', PLUMB + ' vMark.xy=vec2(0.); vAt=transformed; vTo=objectNormal;');
    s.fragmentShader =
      'varying vec3 vAt; varying vec3 vTo; uniform vec4 uFace, uTip;\n' +
      PAINT.fs +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `float high; { vec3 art=texture2D(uArt,vPaint.xy).rgb; high=dot(art,vec3(.3,.59,.11));
            diffuseColor.rgb=mix(diffuseColor.rgb,art*ART,vPaint.z)*(1.-.8*vPaint.w);
            br=plate*smoothstep(.55,.75,(art.r-art.b)/max(art.r,.001)); }
          #include <roughnessmap_fragment>
          gH+=vec2(dFdx(high),dFdy(high))*.025;`,
        )
        // what he carries lights him, wherever the sun has gone
        .replace(
          '#include <opaque_fragment>',
          `{ vec3 n=normalize(vTo)*(gl_FrontFacing?1.:-1.), a=uFace.xyz-vAt, b=uTip.xyz-vAt; float la=length(a), lb=length(b);
            float k=uFace.w*max(0.,dot(n,a)/la*.6+.4)/(1.+la*la*.09)+uTip.w*max(0.,dot(n,b)/lb*.6+.4)/(1.+lb*lb*.2);
            outgoingLight+=diffuseColor.rgb*(1.-.5*metalnessFactor)*(vec3(.8,.5,.26)*k+vec3(.07,.06,.05)); }
          #include <opaque_fragment>`,
        );
  };
  mat.customProgramCacheKey = () => 'lamp';
}
// lantern glass and flames: lit from inside, so nothing else lights them
function glassMat() {
  const m = glowMat(1.7);
  m.side = T.DoubleSide;
  m.onBeforeCompile = (s) => {
    s.uniforms.uArt = { value: sheet.now(SKIN) };
    s.vertexShader = 'attribute vec4 paint; attribute vec3 mark; varying vec4 vPaint;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPaint=paint;').replace('#include <skinning_vertex>', PLUMB);
    s.fragmentShader =
      'varying vec4 vPaint; uniform sampler2D uArt;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=mix(vColor,texture2D(uArt,vPaint.xy).rgb,vPaint.z);');
  };
  m.customProgramCacheKey = () => 'lampglass';
  return m;
}
// what stands up out of him where the hat was: one picture of a fire, always turned to whoever is looking
function blaze() {
  const m = new T.Mesh(
    new T.PlaneGeometry(3, 3).translate(0.15, 1.15, 0),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { t: { value: 0 }, k: { value: 0 } },
      vertexShader: 'varying vec2 p; void main(){ p=vec2(uv.x*2.-1.,uv.y); vec4 o=modelViewMatrix*vec4(0.,0.,0.,1.); o.xy+=position.xy*length(modelMatrix[0].xyz); gl_Position=projectionMatrix*o; }',
      fragmentShader: `varying vec2 p; uniform float t,k;
        float h(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
        float n(vec2 q){ vec2 i=floor(q), f=fract(q); f*=f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        float f(vec2 q){ return n(q)*.55+n(q*2.1+3.)*.3+n(q*4.3+7.)*.15; }
        void main(){ float y=p.y, x=p.x-.42*y*y-.16*sin(y*6.-t*3.2)*y;
          vec2 q=vec2(x*3.4,y*2.6-t*1.9); q.x+=(f(q*.7+t*.15)-.5)*2.2*y;
          float w=mix(.66,.3,smoothstep(.05,1.,y))*smoothstep(-.1,.16,y), n0=f(q+vec2(0.,4.)), body=1.-abs(x)/w;
          float d=min(body,.75)*.8+(n0-.5)*(1.4+2.2*y)+.06-y*.4; d*=smoothstep(1.,.75,y)*smoothstep(1.,.75,abs(p.x));
          vec3 c=mix(vec3(.5,.07,.005),vec3(1.,.3,.03),smoothstep(.03,.3,d)); c=mix(c,vec3(1.25,.72,.2),smoothstep(.4,.85,d));
          gl_FragColor=vec4(c*smoothstep(0.,.4,d)*k,1.); }`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 1;
  return m;
}

export function lampModel({ M, body }) {
  // every bone hangs straight off the body; the arithmetic below says where each one is
  const bones = REST_AT.map((p) => {
    const b = new T.Bone();
    b.position.set(...p);
    body.add(b);
    return b;
  });
  body.updateMatrixWorld(true);
  skinned(M.mat);
  const skel = new T.Skeleton(bones),
    glass = glassMat(),
    skin = (g, m) => {
      const s = new T.SkinnedMesh(g, m);
      s.frustumCulled = false;
      body.add(s);
      s.bind(skel, s.matrixWorld);
      return s;
    },
    // the two of him. Only one is ever seen
    tending = [skin(unpack(mesh.tend), M.mat), skin(unpack(mesh.tendGlow), glass)],
    opened = [skin(unpack(mesh.open), M.mat), skin(unpack(mesh.openGlow), glass)],
    fire = blaze();
  standIn(tending[0]);
  standIn(opened[0]);
  body.add(fire);
  const wear = (o) => {
    for (const m of tending) m.visible = !o;
    for (const m of opened) m.visible = !!o;
    fire.visible = !!o;
  };
  wear(0);
  const kept = new T.Mesh(keptOne(), new T.MeshBasicMaterial({ vertexColors: true }));
  kept.visible = false;
  body.add(kept);

  M.h = 6.2;
  M.tall = 1.6; // asks the camera for more room above it
  M.eye = opened[1];
  M.look = 0;
  M.open = 0; // 0 to 1: it stops pretending the lanterns are a face
  M.wane = 0; // 0 to 7: how many lanterns have dropped off, at the end
  M.show = 0; // 0 to 1: the one that never lit
  M.kept = kept;
  M.steps = null; // called with (x, z, hand) as each foot lands
  M.tip = V(); // the lantern on the pole, in the body's space
  const cur = POSE.rest.v.slice();
  let want = POSE.rest,
    name = 'rest',
    open = 0,
    tick = 2,
    twitch = 0,
    lit = 1,
    was = null; // where the body stood a moment ago
  M.pose = (n, _, snap) => {
    name = n;
    want = POSE[n === 'rest' && M.open ? 'leer' : n]; // it does not stand up straight again
    if (snap) {
      cur.set(want.v);
      was = null;
    }
  };
  M.is = () => name;
  const g = (k, i = 0) => cur[AT[k] + i];

  // a torso joint: position from the parent's, orientation from pitch, yaw, roll
  const chain = (i, from, x, y, z, long = 1) => {
    const b = bones[i],
      p = bones[from];
    b.quaternion.copy(p.quaternion).multiply(q0.setFromEuler(eu.set(x, y, z)));
    b.position
      .set(REST_AT[i][0] - REST_AT[from][0], REST_AT[i][1] - REST_AT[from][1], REST_AT[i][2] - REST_AT[from][2])
      .multiplyScalar(long)
      .applyQuaternion(p.quaternion)
      .add(p.position);
  };
  const on = (out, i, x, y, z) => {
    // a point of the sculpture as bone i carries it
    const r = REST_AT[i];
    return out
      .set(x - r[0], y - r[1], z - r[2])
      .applyQuaternion(bones[i].quaternion)
      .add(bones[i].position);
  };
  // two lengths from A to H, the joint between them pushed out along Y
  const bow = (a, b) => {
    X.copy(H).sub(A);
    const d = clamp(X.length(), 0.3, (a + b) * 0.995);
    X.normalize();
    H.copy(A).addScaledVector(X, d);
    Y.addScaledVector(X, -Y.dot(X)).normalize();
    const c = (a * a - b * b + d * d) / (2 * d);
    J.copy(A)
      .addScaledVector(X, c)
      .addScaledVector(Y, Math.sqrt(Math.max(0, a * a - c * c)));
  };
  // turns bone b so that its modelled axis (s along x, or straight down) runs along dir, `up` staying as near as it can
  const alongX = (b, dir, up, s) => {
    X.copy(dir).normalize().multiplyScalar(s);
    Y.copy(up).addScaledVector(X, -up.dot(X));
    if (Y.lengthSq() < 1e-4) Y.set(0, 0, 1).addScaledVector(X, -X.z);
    Y.normalize();
    b.quaternion.setFromRotationMatrix(m4.makeBasis(X, Y, Z.crossVectors(X, Y)));
  };
  // a joint of a finger, from the one before it
  const bend = (i, from, a) => {
    on(bones[i].position, from, ...REST_AT[i]);
    bones[i].quaternion.copy(bones[from].quaternion).multiply(q0.setFromAxisAngle(D3.set(0, 0, 1), a));
  };
  const alongDown = (b, dir, fwd) => {
    Y.copy(dir).normalize().negate();
    Z.copy(fwd).addScaledVector(Y, -fwd.dot(Y)).normalize();
    b.quaternion.setFromRotationMatrix(m4.makeBasis(X.crossVectors(Y, Z), Y, Z));
  };

  // feet and hands that stand on the floor until they are left behind
  const paws = [0, 1, 2, 3].map(() => ({ x: 0, z: 0, y: 0, fx: 0, fz: 0, t: 1, d: 0.3, hop: 0.5 }));
  const walk = (i, hx, hz, dt, gait, snap) => {
    const p = paws[i],
      r = M.root.position,
      f = M.root.rotation.y,
      s = Math.sin(f),
      c = Math.cos(f),
      ax = r.x + hx * c + hz * s + gait.vx * 0.22,
      az = r.z - hx * s + hz * c + gait.vz * 0.22;
    if (snap) {
      p.x = p.fx = ax;
      p.z = p.fz = az;
      p.t = 1;
    }
    const mate = paws[i ^ 1];
    if (p.t >= 1) {
      p.y = 0;
      const far = Math.hypot(ax - p.x, az - p.z);
      if (far > gait.stride && (mate.t > 0.6 || far > gait.stride * 2.4)) {
        p.fx = p.x;
        p.fz = p.z;
        p.t = 0;
        p.d = gait.time / Math.max(1, far / (gait.stride * 1.6));
        p.hop = Math.min(0.9, 0.3 + far * 0.18);
      }
    }
    if (p.t < 1) {
      p.t = Math.min(1, p.t + dt / p.d);
      const k = smooth(p.t);
      p.x = lerp(p.fx, ax, k);
      p.z = lerp(p.fz, az, k);
      p.y = Math.sin(PI * Math.min(1, p.t * 1.05)) * p.hop;
      if (p.t >= 1) M.steps?.(p.x, p.z, i > 1);
    }
    // back into the body's space
    const X0 = p.x - r.x,
      Z0 = p.z - r.z;
    return W.set(X0 * c - Z0 * s, p.y, X0 * s + Z0 * c);
  };
  const gait = { vx: 0, vz: 0, stride: 0.8, time: 0.34 },
    lag = V(), // cloth trails behind whatever the body does
    swing = V(),
    sv = V(),
    last = V();
  const panel = COATS.map(() => V(0, -1, 0)),
    low = COATS.map(() => V(0, -1, 0)),
    knee = [V(), V()];

  M.update = (t, dt, mv) => {
    const snap = !was || dt > 0.5,
      k = 1 - Math.exp(-want.k * dt),
      v = want.v;
    for (let i = 0; i < size; i++) cur[i] += (v[i] - cur[i]) * k;
    const h = Math.min(0.05, Math.max(dt, 1e-4)),
      r = M.root.position,
      f = M.root.rotation.y;
    was ??= V().copy(r);
    if (snap) was.copy(r);
    const ks = 1 - Math.exp(-9 * dt);
    if (dt > 0) {
      gait.vx += (clamp((r.x - was.x) / h, -14, 14) - gait.vx) * ks;
      gait.vz += (clamp((r.z - was.z) / h, -14, 14) - gait.vz) * ks;
      was.copy(r);
    }
    const speed = Math.hypot(gait.vx, gait.vz),
      c = Math.cos(f),
      s = Math.sin(f),
      vx = gait.vx * c - gait.vz * s, // velocity as the body feels it
      vz = gait.vx * s + gait.vz * c;
    gait.stride = 0.55 + Math.min(1, speed * 0.12);
    gait.time = speed > 5 ? 0.17 : 0.36;

    // once in a while the head simply is somewhere else
    if ((tick -= dt) < 0) {
      tick = rand(0.7, 2.6);
      twitch = Math.random() < 0.35 ? 0 : rand(-0.42, 0.42);
    }
    const sh = g('shiver') * Math.sin(t * 57) * 0.05,
      br = Math.sin(t * 1.15),
      hp = g('hp'),
      fp = g('fp');

    /* spine and neck */
    const pel = bones[0];
    pel.position.set(Math.sin(t * 0.6) * 0.06, g('pel') + br * 0.06 - (1 - hp) * Math.min(0.25, speed * 0.03), g('pel', 1));
    pel.quaternion.setFromEuler(eu.set(g('bend'), g('twist') * 0.35, g('roll')));
    chain(1, 0, g('bend', 1) + mv * 0.06, g('twist') * 0.35, Math.sin(t * 0.6 + 1) * 0.03);
    chain(2, 1, g('bend', 2) + br * 0.03, g('twist') * 0.4, sh * 0.5);
    const look = clamp(M.look, -1.1, 1.1) - g('twist') * 0.75;
    lag.x = snap ? 0 : damp(lag.x, twitch, 26, dt);
    const cant = g('cant');
    chain(3, 2, g('neck'), look * 0.3, cant * 0.6 + Math.sin(t * 0.83) * 0.04);
    chain(4, 3, g('neck', 1) - br * 0.03, look * 0.35, cant * 0.4 + sh, 1 + open * 0.9);
    chain(HEAD, 4, g('neck', 2) + Math.sin(t * 0.7 + 2) * 0.04, look * 0.35, lag.x * 0.6 + sh - cant * 0.9, 1 + open * 0.9);
    bones[HEAD].quaternion.slerp(q0.setFromEuler(eu.set(0.05 + Math.sin(t * 0.7 + 2) * 0.03, M.look * 0.85, lag.x * 0.5 + sh - 0.04)), g('level') * 0.92);
    chain(HAT, HEAD, -g('hat') * (1 - open) - Math.max(0, vz) * 0.015, 0, Math.sin(t * 1.3) * 0.03);
    if (open > 0.01) {
      // the heat holds it up
      const hat = bones[HAT];
      on(D1, HEAD, -0.42 + Math.sin(t * 1.1) * 0.05, 9.2 + Math.sin(t * 2.3) * 0.06, 0.05);
      hat.position.lerp(D1, open);
      if (M.wane > 0) hat.position.lerp(Q.set(-1.6, 0.3, g('pel', 1) + 1.2), clamp(M.wane - 0.5, 0, 1) ** 2);
      hat.quaternion.multiply(q0.setFromEuler(eu.set(Math.sin(t * 1.7) * 0.06, 0, open * (0.5 + Math.sin(t * 1.4) * 0.05) + clamp(M.wane - 0.5, 0, 1) * 1.1)));
    }

    /* the bunch of lanterns. Each hangs from the head and swings a little by itself */
    const bl = Math.min(1.25, g('bloom'));
    for (let i = 0; i < 6; i++) {
      const b = bones[LAMP + i],
        q = ROUND[i],
        c = CROWD[i],
        e = 1 + bl * (0.85 + 0.12 * Math.sin(t * 1.7 + i * 2)) + open * 0.03 * Math.sin(t * 2.1 + i * 1.7);
      on(b.position, HEAD, lerp(q[0], c[0], open) * e, FACE[1] + (lerp(q[1], c[1], open) - FACE[1]) * e, lerp(q[2], c[2], open) - bl * 0.45);
      const a = t * (1.1 + i * 0.13) + i * 1.9,
        sway = 0.35 + 0.65 * open; // held by their arms until then
      b.quaternion.copy(bones[HEAD].quaternion).multiply(q0.setFromEuler(eu.set((Math.sin(a) * 0.09 - lag.z * 0.05) * sway, bl * -0.25 * Math.sign(q[0]), Math.cos(a) * 0.1 * sway + bl * q[0] * -0.55 + LEAN[i] * open))); // prettier-ignore
      const gone = clamp(M.wane - i, 0, 1);
      if (gone > 0) {
        // it lets go, drops and lies where it fell
        b.position.lerp(Q.set(q[0] * 2, 0.35, g('pel', 1) + 2.0 + Math.abs(q[0]) * 0.5 - i * 0.12), gone * gone);
        b.position.y = Math.max(0.35, lerp(b.position.y, 0.35, gone * gone));
        b.quaternion.slerp(q0.setFromEuler(eu.set(1.35, i * 1.3, 0.4)), gone);
      }
    }

    /* the pole */
    const rod = bones[ROD],
      az = g('az'),
      el = g('tilt') + Math.sin(t * 0.9) * 0.015;
    D.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    A.set(g('P'), g('P', 1) + br * 0.05, g('P', 2));
    const pg = g('pg');
    rod.position.copy(A).addScaledVector(D, -pg);
    // its hook looks forward when the pole stands (or out to the side), and up when it lies
    Z.set(-g('sp'), Math.max(0, 0.9 - Math.abs(D.y)) * 1.5, 1 - g('sp')).addScaledVector(D, -Z.dot(D));
    if (Z.lengthSq() < 0.02) Z.set(0, 1, 0);
    Z.normalize();
    rod.quaternion.setFromRotationMatrix(m4.makeBasis(X.crossVectors(D, Z), D, Z));
    const hk = bones[HOOK];
    hk.position
      .set(0, POLE + 0.36, 0.66)
      .applyQuaternion(rod.quaternion)
      .add(rod.position);
    if (dt > 0) {
      // the lantern on the end is a pendulum
      Q.copy(hk.position).sub(last).divideScalar(h);
      Q.clampLength(0, 16);
      if (snap) Q.setScalar(0);
      sv.x += (-34 * swing.x - 3.2 * sv.x + (Q.x + vx) * 2.4) * h;
      sv.z += (-34 * swing.z - 3.2 * sv.z + (Q.z + vz) * 2.4) * h;
      swing.x = clamp(swing.x + sv.x * h, -1.1, 1.1);
      swing.z = clamp(swing.z + sv.z * h, -1.1, 1.1);
    }
    last.copy(hk.position);
    hk.quaternion.setFromEuler(eu.set(swing.z, 0, -swing.x));
    M.tip.set(0, -1.42, 0).applyQuaternion(hk.quaternion).add(hk.position);
    const grip = (out, off) => out.copy(A).addScaledVector(D, off),
      GA = grip(V1a, 0),
      GB = grip(V1b, g('sL')),
      gf = 1 - fp; // while the feet are off the floor they hold it instead

    /* arms */
    for (let i = 0; i < 2; i++) {
      const sd = i ? -1 : 1,
        K = i ? 'R' : 'L',
        w = g(i ? 'gR' : 'gL');
      H.set(g(K) + sd * Math.sin(t * 43) * g('shiver') * 0.03, g(K, 1) + Math.sin(t * 1.4 + i) * 0.06, g(K, 2));
      on(A, 2, sd * SHOULDER[0], SHOULDER[1], 0);
      // the hand itself: flat on the floor, as posed, or shut round the pole with the thumb towards its top
      F.set(g(K + 'f'), g(K + 'f', 1), g(K + 'f', 2)).lerp(D2.set(sd * 0.35, -0.12, 0.95), hp);
      N.set(-g(K + 'p'), -g(K + 'p', 1), -g(K + 'p', 2)).lerp(D3.set(0, 1, 0.1), hp);
      if (w > 0.01) {
        const G = i ? GA : GB;
        D1.copy(G).sub(A).setY(0).normalize().add(D2.set(-sd * 0.25, 0, 0.55));
        D1.addScaledVector(D, -D1.dot(D)).normalize(); // the way the fingers reach past it
        D2.crossVectors(D, D1).multiplyScalar(sd); // the back of the hand
        F.lerp(D1, w).normalize();
        N.lerp(D2, w).normalize();
        H.lerp(D3.copy(G).addScaledVector(D1, -0.4).addScaledVector(D2, 0.15), w);
      }
      if (hp > 0.01) {
        const q = walk(2 + i, sd * g('H'), g('pel', 1) + g('H', 1) + (i ? 0.25 : -0.25), dt, gait, snap || hp < 0.3);
        H.lerp(q.setY(q.y + 0.22), smooth(hp));
      }
      Y.set(sd * g('el'), g('el', 1), g('el', 2));
      bow(UPPER, FORE);
      const U = UP + i,
        U2 = U + 2;
      bones[U].position.copy(A);
      bones[U2].position.copy(J);
      alongX(bones[U], D1.copy(J).sub(A), UPW, sd);
      alongX(bones[U2], D1.copy(H).sub(J), UPW, sd);
      // the cape gives way to an arm that is lifted
      const cape = bones[CAPE + i],
        up = D1.copy(J).sub(A).normalize().applyQuaternion(q0.copy(bones[2].quaternion).invert()).y;
      cape.position.copy(A);
      cape.quaternion.copy(bones[2].quaternion).multiply(q1.setFromAxisAngle(D2.set(0, 0, 1), sd * clamp((Math.asin(clamp(up, -1, 1)) + 0.75) * 0.55, 0, 0.9)));

      const hand = bones[HAND + i],
        curl = Math.max(g('c'), w * 1.15) + Math.sin(t * 1.9 + i * 2) * 0.07 * (1 - w);
      hand.position.copy(H);
      alongX(hand, F, N, sd);
      for (const [b, c1, c2] of [
        [FINGER + i, curl, curl * 1.35],
        [POINT + i, i ? curl : curl * (1 - g('ix')), i ? curl * 1.35 : curl * (1 - g('ix')) * 1.35],
      ]) {
        bend(b, HAND + i, -sd * c1);
        bend(b + 2, b, -sd * c2);
      }
    }

    /* legs */
    for (let i = 0; i < 2; i++) {
      const sd = i ? -1 : 1,
        U = THIGH + i;
      walk(i, sd * g('ft'), g('ft', 1) * (i ? 1 : -1), dt, gait, snap || fp < 0.3);
      H.copy(W).setY(W.y + 0.35);
      if (gf > 0.01) {
        D1.set(sd * g('F'), g('F', 1), g('F', 2)).lerp(grip(D2, i ? 0 : -0.7).setX(D2.x + sd * 0.12), 0.85);
        H.lerp(D1, smooth(gf));
      }
      on(A, 0, sd * HIPS[0], HIPS[1], 0);
      Y.set(sd * 0.32, 0.1, 1).lerp(D3.set(sd * 0.5, 0.2, -1), gf);
      bow(LEG, LEG);
      bones[U].position.copy(A);
      bones[U + 2].position.copy(J);
      bones[U + 4].position.copy(H);
      D3.copy(Y);
      alongDown(bones[U], D1.copy(J).sub(A), D3);
      alongDown(bones[U + 2], D1.copy(H).sub(J), D3);
      eu.set(gf * 1.2 + (paws[i].t < 1 ? paws[i].y * 0.7 : 0), sd * 0.45, 0);
      bones[U + 4].quaternion.setFromEuler(eu);
      knee[i].copy(J).sub(A);
    }

    /* the coat falls straight down whatever the hips are doing, and lets the knees through */
    lag.z = damp(lag.z, clamp(vz, -9, 9) * 0.05, 5, dt);
    lag.y = damp(lag.y, clamp(vx, -9, 9) * 0.05, 5, dt);
    const fl = g('flare') + open * 0.1;
    for (let i = 0; i < 4; i++) {
      const sd = i & 1 ? -1 : 1,
        fr = i < 2 ? 1 : -1,
        kn = knee[i & 1],
        ky = Math.max(0.5, -kn.y),
        ph = t * 1.3 + i * 1.7;
      D1.set(sd * (0.0 + fl * 0.42) - lag.y + Math.sin(ph) * 0.03, -1, fr * (0.03 + fl * (fr > 0 ? 0.1 : 0.28)) - lag.z + Math.cos(ph) * 0.03);
      if (fr > 0 && gf < 0.5) {
        D1.z = Math.max(D1.z, (kn.z / ky) * 0.8);
        D1.x += (kn.x / ky) * 0.12;
      } else if (gf < 0.5) D1.z = Math.min(D1.z, 0.02);
      D1.normalize();
      panel[i].lerp(D1, snap ? 1 : 1 - Math.exp(-11 * dt)).normalize();
      D1.y = -1.15;
      D1.normalize();
      low[i].lerp(D1, snap ? 1 : 1 - Math.exp(-5.5 * dt)).normalize();
      const b = bones[COAT + i],
        e = bones[TAIL + i],
        q = REST_AT[COAT + i],
        y2 = REST_AT[TAIL + i];
      on(b.position, 0, q[0], q[1], q[2]);
      b.quaternion.setFromUnitVectors(DOWN, panel[i]);
      if (g('twist')) b.quaternion.multiply(q1.setFromAxisAngle(DOWN, -g('twist') * 0.3));
      e.position
        .set(y2[0] - q[0], y2[1] - q[1], y2[2] - q[2])
        .applyQuaternion(b.quaternion)
        .add(b.position);
      // never through the floor
      e.quaternion.setFromUnitVectors(DOWN, low[i]);
      const over = 1.55 - e.position.y;
      if (over > 0) e.quaternion.premultiply(q1.setFromAxisAngle(D2.set(-fr, 0, sd * 0.6).normalize(), Math.min(1.35, over * 0.95)));
    }

    /* light */
    if (M.open) {
      open = snap ? 1 : damp(open, M.open, 5, dt);
      if (!opened[0].visible) wear(1);
    }
    const flick = 1 + Math.sin(t * 11) * 0.035 + Math.sin(t * 23.7) * 0.035;
    lit = damp(lit, g('lit') * (1 - Math.min(0.92, M.wane * 0.14)), 9, dt);
    glass.color.setScalar(1.25 * lit * flick);
    const U = M.mat.userData.u;
    on(D1, HEAD, 0, 7.7, 0.9);
    U.uFace.value.set(D1.x, D1.y, D1.z, lit * flick * 1.5);
    U.uTip.value.set(M.tip.x, M.tip.y, M.tip.z, flick * 0.9);
    if (fire.visible) {
      on(fire.position, HEAD, 0.04, 8.5, 0.05);
      fire.scale.setScalar(0.55 + 0.3 * open);
      fire.material.uniforms.t.value = t;
      fire.material.uniforms.k.value = open * Math.min(1.2, lit) * clamp(1.5 - M.wane * 0.4, 0, 1);
    }
    kept.visible = M.show > 0;
    if (kept.visible && M.show <= 1) {
      on(kept.position, HEAD, 0, 7.95, 0.6);
      kept.quaternion.copy(bones[HEAD].quaternion);
      kept.scale.setScalar(1.2 * M.show);
    }
  };
  // frozen on its knees, for the pieces it falls into
  M.bake = () => {
    M.open = 1;
    M.wane = 6;
    M.pose('kneel', 0, 1);
    for (let i = 0; i < 3; i++) M.update(0, 1, 0);
  };
  M.drop = () => {
    skel.dispose();
    glass.dispose();
    fire.geometry.dispose();
    fire.material.dispose();
    kept.material.dispose();
    M.undo?.(); // gives the island its daylight back
  };
  M.update(0, 0, 0);
}
const V1a = V(), V1b = V(), F = V(), N = V(), D1 = V(), D2 = V(), D3 = V(), UPW = V(0, 1, 0), COATS = [0, 1, 2, 3]; // prettier-ignore

/* ================================================================ the fight */
const O = new T.Object3D(),
  AMBER = 0xffb040,
  DARK = 0x2a1270,
  far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
  bearing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const SEQ = [
  ['sweep', 'plant', 'cast', 'crawl', 'snuff', 'sweep', 'wax'],
  ['eclipse', 'sweep', 'shadow', 'crawl', 'wax', 'cast', 'snuff', 'plant'],
];

export function lampStart(g, B) {
  const e = g.bossEnter(B, 5),
    M = e.m,
    L = (e.L = {
      gloom: 1,
      want: 1,
      lamps: [], // standing lanterns, each also a creature you can strike
      loose: [], // lanterns in the air: { x, y, z, s, r }
      dark: [], // spots where the light has been put out
      echo: null,
      wax: null,
      base: { h: g.hemi.intensity, s: g.sun.intensity, hc: g.hemi.color.clone(), sky: skyInks(g) },
      burn: 0,
    });
  // every lantern that is not on the body is drawn from these two
  const N = 12;
  L.pool = [new T.InstancedMesh(unpack(mesh.lamp), pbr({}, 'metal'), N), new T.InstancedMesh(unpack(mesh.lampGlow), glowMat(1.5), N)];
  for (const m of L.pool) {
    m.frustumCulled = false;
    m.count = 0;
    g.scene.add(m);
  }
  M.undo = () => {
    g.hemi.intensity = L.base.h;
    g.sun.intensity = L.base.s;
    g.hemi.color.copy(L.base.hc);
    for (const [c, day] of L.base.sky) c.copy(day);
    for (const m of L.pool) {
      m.removeFromParent();
      m.material.dispose();
      m.dispose();
    }
    L.echo?.free();
    L.wax?.free();
    M.undo = null;
  };
  M.steps = (x, z, hand) => {
    step('stone', 1);
    g.fx.dust(x, z, hand ? 4 : 2, 0.5);
    if (hand) g.shake(0.12);
  };
  e.phaseFloor = e.max / 2;
  e.timed = true;
  daylight(g, e, 10);
  g.tasks.push((dt) => {
    if (g.boss !== e) return false;
    tend(g, e, dt);
    return true;
  });

  // a heap of old coat in the middle of a dark floor. Then it stands up, and goes on standing up
  M.pose('heap', 0, 1);
  e.face = bearing(e, g.p) + 0.25;
  const q = g.cam.aspect < 1 ? 1.32 : 1.75,
    a0 = e.face;
  g.film(
    5.2,
    (k) => {
      const u = smooth(clamp((k - 0.21) / 0.36, 0, 1)),
        v = smooth(clamp((k - 0.68) / 0.3, 0, 1)),
        r = (lerp(5.4, 8.6, u) + v * 1.6) * q,
        a = a0 - 0.5 + k * 0.55;
      return [e.x + Math.sin(a) * r, lerp(1.7, 1.1, u) + v * 2.6, e.z + Math.cos(a) * r, e.x, lerp(0.9, 6.0, u) - v * 0.7, e.z];
    },
    0.45,
    0.8,
  );
  g.cine.lock = true;
  sfx('choir');
  const at = (t, f) => g.after(t, () => g.boss === e && !e.dead && f());
  at(0.5, () => g.ui.say('One flame for every soul I saved. I do them all by hand.'));
  at(1.25, () => {
    M.pose('tall');
    sfx('warn', 1.6);
  });
  for (let k = 0; k < 6; k++)
    at(1.6 + k * 0.24, () => {
      // round the edge of the floor, one after another
      const a = e.face + (k & 1 ? 1 : -1) * (0.5 + k * 0.42);
      g.fx.beam(B.x + Math.sin(a) * (B.r - 1.5), B.z + Math.cos(a) * (B.r - 1.5), 0.5, 0xffc870, 1.6, 7);
      sfx('lampon');
    });
  at(2.5, () => (L.want = 0.12));
  at(3.5, () => {
    M.pose('hush');
    g.fx.ring(e.x, e.z, 7, 0xffd98a, 0.8);
    sfx('land');
    g.shake(0.4);
  });
  at(4.6, () => {
    e.immune = false;
    M.pose('rest');
  });
}

/* ---------- what goes on between the moves ---------- */
// the sun and the sky go down with the lamps. Warnings and flames are not lit by either, so they only get clearer
function daylight(g, e, dt) {
  const L = e.L,
    b = L.base;
  L.gloom = damp(L.gloom, L.want, 3.4, dt);
  const k = L.gloom;
  g.hemi.intensity = b.h * (1 - 0.56 * k);
  g.sun.intensity = b.s * (1 - 0.86 * k);
  g.hemi.color.copy(b.hc).lerp(NIGHT, k * 0.75);
  g.post.dark = Math.max(g.post.dark, k * 0.35);
  for (const [c, day] of b.sky) c.setRGB(day.r * (1 - 0.86 * k), day.g * (1 - 0.88 * k), day.b * (1 - 0.68 * k));
}
const NIGHT = new T.Color(0x7f74f0),
  // the colours the sky, the clouds and the haze are painted from
  skyInks = (g) => {
    const out = [g.scene.fog.color];
    g.world.g.traverse((o) => {
      const u = o.material?.uniforms;
      if (u?.hor) for (const k of ['zen', 'mid', 'hor', 'sun', 'lit', 'shade', 'deep', 'sea']) if (u[k]) out.push(u[k].value);
    });
    return out.map((c) => [c, c.clone()]);
  };
const inDark = (L, x, z) => L.dark.some((d) => Math.hypot(d.x - x, d.z - z) < d.r);

function tend(g, e, dt) {
  const L = e.L,
    p = g.p;
  daylight(g, e, dt);
  L.burn -= dt;
  for (const d of L.dark) d.t -= dt;
  if (L.dark.some((d) => d.t <= 0)) L.dark = L.dark.filter((d) => d.t > 0);
  const safe = inDark(L, p.x, p.z);
  if (safe && !p.dead) {
    p.um = Math.min(100, p.um + dt * 7);
    if (Math.random() < dt * 14) g.fx.mote(p.x + rand(-1, 1), 0.2, p.z + rand(-1, 1), { c: 0x9a6bff, vy: 2.2, s: 0.28, l: 0.7 });
  }
  let n = 0;
  const [shell, fire] = L.pool,
    put = (x, y, z, s, rx, ry, rz) => {
      if (n >= 12) return;
      O.position.set(x, y, z);
      O.rotation.set(rx, ry, rz);
      O.scale.setScalar(s);
      O.updateMatrix();
      shell.setMatrixAt(n, O.matrix);
      fire.setMatrixAt(n++, O.matrix);
    };
  for (const l of L.lamps) {
    const f = l.foe;
    l.t += dt;
    if (!l.out && (f.dead || l.t > l.life)) snuffLamp(g, e, l, f.dead);
    if (l.out) continue;
    f.x = l.x;
    f.z = l.z;
    f.vx = f.vz = f.kb = 0;
    l.o.r = l.r * smooth(clamp(l.t / 1.3, 0, 1));
    put(l.x, 0, l.z, 1.05 * Math.min(1, l.t * 6), 0, l.x, Math.sin(g.time * 3 + l.x) * 0.04);
    if (Math.random() < dt * 5) g.fx.mote(l.x + rand(-0.3, 0.3), 1.5, l.z, { c: AMBER, vy: 1.8, s: 0.2, l: 0.8 });
    if (!safe && L.burn <= 0 && !p.dead && Math.hypot(p.x - l.x, p.z - l.z) < l.o.r && g.hero.lift < 1.2 && l.t > 0.8) {
      L.burn = 0.7;
      g.bossHit(e.dmg * 0.36, l, 'lamplight');
    }
  }
  if (L.lamps.some((l) => l.out)) L.lamps = L.lamps.filter((l) => !l.out);
  for (const q of L.loose) put(q.x, q.y, q.z, q.s ?? 1, q.r || 0, q.r || 0, 0);
  shell.count = fire.count = n;
  if (n) shell.instanceMatrix.needsUpdate = fire.instanceMatrix.needsUpdate = true;
  L.wax?.update(dt);
  L.echo?.update(dt);
}

// a lantern stands where it landed. Its light grows to r and stays until somebody puts it out
function setLamp(g, e, x, z, r, life) {
  const L = e.L;
  if (L.lamps.length >= 6) return;
  const o = { r: 0.01, solid: 1, a: 0.95, dur: life },
    u = { uFlash: { value: 0 }, uFlashC: { value: new T.Color() }, uRim: { value: new T.Color() } },
    root = new T.Group(),
    foe = {
      kind: 'lamp',
      name: 'A lantern',
      d: { xp: 0, spd: 1, r: 0.55, hp: 1, name: 'A lantern' },
      m: { root, body: root, mat: { userData: { u } }, atk: 0, h: 1.8, update() {}, free() {} },
      pack: 'boss',
      plat: g.bossAt,
      st: 'lit',
      fell: true, // it goes out rather than to pieces
      weak: true,
      stun: Infinity,
      elite: null,
      hp: 1,
      max: 1,
      r: 0.55,
      dmg: 0,
      face: 0,
      sp: 1,
      size: 1,
      ph: 0,
      x,
      z,
      hx: x,
      hz: z,
    };
  for (const k of ['vx', 'vz', 't', 'cd', 'vuln', 'bleed', 'shield', 'flash', 'mv', 'kb', 'pz', 'guard', 'broke', 'fear', 'emp', 'pd']) foe[k] = 0;
  g.foes.push(foe);
  const lamp = { x, z, r, life, t: 0, foe, o };
  lamp.mark = g.fx.decal('circle', x, z, o);
  lamp.warm = g.fx.add(null, life, () => g.fx.warnings.add(false, x, z, 0, 0.07, o.r * 0.97, 0, 4, 1, 0xffd060, 0.8, 0));
  L.lamps.push(lamp);
  return lamp;
}
function snuffLamp(g, e, l, struck) {
  l.out = true;
  g.fx.kill(l.mark);
  g.fx.kill(l.warm);
  l.foe.dead = true;
  g.foes = g.foes.filter((f) => f !== l.foe);
  if (!struck) return g.fx.burst(l.x, 1, l.z, 6, [0x2a1a4a, AMBER], 3);
  // yours now
  const r = 3.1,
    t = 6.5;
  g.fx.pool(l.x, l.z, r, t);
  e.L.dark.push({ x: l.x, z: l.z, r, t });
  g.fx.shards(l.x, 1, l.z, 9, [0x3b7a6a, 0xffd98a, 0x9fdcc0], 6);
  g.fx.ring(l.x, l.z, l.r, 0x9a6bff, 0.5);
  g.fx.burst(l.x, 0.8, l.z, 14, [0x160a33, 0x9a6bff], 5);
  g.num(l.foe, 'Out', 'dot');
  sfx('lampout', 1, g.pan(l.x));
  g.tip('snuffed', 'Put out, a lantern leaves a patch of dark. No light can hurt you there');
}
const clearLamps = (g, e) => {
  for (const l of e.L.lamps) if (!l.out) snuffLamp(g, e, l, false);
  e.L.lamps = [];
  e.L.loose = [];
};

export function lampThink(g, e, dt, d, ang, go) {
  const p = g.p,
    M = e.m,
    f = e.hp / e.max;
  e.next -= dt;
  M.look = damp(M.look, p.dead || g.cine ? 0 : clamp(angDiff(e.face, ang), -1.1, 1.1), 5, dt);
  if (p.dead) return;
  if (e.phase === 1 && f <= 0.5 && !e.immune) return lampOpen(g, e);
  // it never hurries, until it does
  if (!e.fix && d > 4.6 && !e.immune) go(ang, e.d.spd * 0.72 * e.sp * (e.phase > 1 ? 1.25 : 1));
  if (e.next > 0) return;
  const seq = SEQ[e.phase - 1],
    c = tools(g, e);
  e.L.want = c.two ? 0.3 : 0.1;
  MOVES[seq[e.i++ % seq.length]](g, e, c);
}
// the shared kit, and a few things only this one needs
function tools(g, e) {
  const c = g.bossTurn(e),
    { p, live, q } = c;
  // turn to face the player over `dur` seconds, leading by `lead` metres of their run
  c.aim = (dur, off = 0) => {
    let t = dur * q;
    g.tasks.push((s) => {
      if (!live()) return false;
      t -= s;
      e.face += angDiff(e.face, bearing(e, p) + off) * (1 - Math.exp(-14 * s));
      return t > 0;
    });
  };
  c.tip = (out) => {
    // where the lantern on the pole hangs, in the world
    const v = e.m.tip,
      s = Math.sin(e.face),
      k = Math.cos(e.face);
    return out.set(e.x + v.x * k + v.z * s, v.y, e.z - v.x * s + v.z * k);
  };
  c.dash = (x, z, t, trail) => {
    const x0 = e.x,
      z0 = e.z;
    let k = 0;
    g.tasks.push((s) => {
      if (!live()) return false;
      k = Math.min(1, k + s / (t * q));
      e.x = lerp(x0, x, smooth(k));
      e.z = lerp(z0, z, smooth(k));
      if (trail) g.fx.mote(e.x + rand(-1, 1), rand(1, 4), e.z + rand(-1, 1), { c: trail, s: 0.3, l: 0.6, vy: 0.4 });
      return k < 1;
    });
  };
  c.spent = (t, open, pose = 'spent') => {
    c.at(t, () => {
      c.pose(pose);
      sfx('land');
    });
    c.at(t + open, () => {
      c.pose('rest');
      e.fix = false;
    });
    e.next = (t + open + 0.6) * q;
  };
  return c;
}

/* ---------- moves ---------- */
const MOVES = {
  // The pole goes round at the full length of it. Close in, under its arms, there is nothing. So then it stamps.
  sweep(g, e, { at, aim, mark, pose, spent, p, dm, two, q, live }) {
    e.fix = true;
    const R = 10.2,
      IN = 3,
      stamp = 4.3, lead = 1.62,
      swing = (t0, side, half, t) => {
        let f = 0;
        at(t0, () => {
          pose(side ? 'cockL' : 'cockR');
          aim(0.22);
        });
        at(t0 + 0.24, () => {
          f = e.face = bearing(e, p);
          mark('cone', e.x, e.z, { r: R, half, yaw: f, dur: t, attack: 'pole' });
          mark('circle', e.x, e.z, { r: IN, dur: t, c: DARK, solid: 1, a: 0.85 });
          sfx('warn', t * q);
        });
        at(t0 + 0.24 + t - 0.13, () => pose(side ? 'passR' : 'passL'));
        at(t0 + 0.24 + t, () => {
          g.fx.slash(e.x, 1.1, e.z, f, R, half * 2, side ? -1 : 1, { c: 0xff6a4a, c2: 0xfff0b0, dur: 0.32 });
          sfx('heavy');
          g.shake(0.45);
          g.blow(
            e,
            (x, z) => {
              const d = Math.hypot(x - e.x, z - e.z);
              return d < R && d > IN && (half > 3 || Math.abs(angDiff(f, Math.atan2(x - e.x, z - e.z))) < half);
            },
            dm * 1.2, 'boss', 'pole',
          );
        });
      };
    swing(0, 0, 1.15, 0.9);
    swing(1.32, 1, 1.15, 0.85);
    let T0 = 2.6;
    if (two) {
      // all the way round, and quick
      swing(T0, 0, 4, 1);
      at(T0 + 1.12, () => {
        const f0 = e.face;
        let k = 0;
        g.tasks.push((s) => {
          if (!live()) return false;
          k = Math.min(1, k + s / (0.42 * q));
          e.face = f0 + smooth(k) * TAU;
          return k < 1 && !e.dead;
        });
      });
      T0 += 1.75;
    }
    at(T0, () => {
      pose('heave');
      mark('circle', e.x, e.z, { r: stamp, dur: lead, attack: 'lampStamp' });
      g.bossHum(e, 'court', lead * q);
    });
    at(T0 + lead - 0.12, () => pose('thud'));
    at(T0 + lead, () => {
      g.fx.crack(e.x, e.z, 3.6, 2.4);
      g.fx.ring(e.x, e.z, 4.6, DANGER, 0.4);
      g.fx.dust(e.x, e.z, 14, 3.4);
      g.post.wave(e.x, 0.5, e.z, 1, g.cam);
      g.shake(0.7);
      sfx('big');
      g.blow(e, (x, z) => Math.hypot(x - e.x, z - e.z) < stamp, dm * 1.25, 'boss', 'lampStamp');
    });
    spent(T0 + lead + 0.4, 1.35);
  },

  // lanterns, thrown underarm like a man feeding ducks
  plant(g, e, { at, aim, mark, pose, spent, B, p, dm, two, live, q: clock }) {
    e.fix = true;
    const n = two ? 4 : 3,
      a0 = rand(TAU);
    g.ui.say(two ? 'Room for one more. There is always room.' : 'Let us have a little light on you.');
    for (let k = 0; k < n; k++) {
      const t0 = k * 0.5,
        fly = 1,
        r = 1.7;
      at(t0, () => {
        pose('toss0');
        aim(0.2);
      });
      at(t0 + 0.26, () => {
        pose('toss1');
        sfx('chain');
        const a = a0 + (k / Math.max(1, n - 1)) * TAU,
          to = { x: p.x + (k ? Math.sin(a) * 5 : 0), z: p.z + (k ? Math.cos(a) * 5 : 0) },
          b = Math.hypot(to.x - B.x, to.z - B.z),
          m = B.r - 2;
        if (b > m) {
          to.x = B.x + ((to.x - B.x) / b) * m;
          to.z = B.z + ((to.z - B.z) / b) * m;
        }
        const x0 = e.x + Math.sin(e.face) * 2,
          z0 = e.z + Math.cos(e.face) * 2,
          q = { x: x0, y: 4, z: z0, s: 0.9, r: 0 };
        e.L.loose.push(q);
        mark('circle', to.x, to.z, { r, dur: fly, attack: 'throwLamp' });
        let left = fly * clock;
        g.tasks.push((s) => {
          if (!live()) return false;
          left -= s;
          const u = 1 - Math.max(0, left) / (fly * clock);
          q.x = lerp(x0, to.x, u);
          q.z = lerp(z0, to.z, u);
          q.y = lerp(4, 0, u) + Math.sin(u * PI) * 3.4;
          q.r = u * 9;
          if (left > 0) return true;
          e.L.loose = e.L.loose.filter((v) => v !== q);
          g.fx.sparks(to.x, 0.6, to.z, 14, [0xffc45a, 0xffffff], 10);
          g.fx.dust(to.x, to.z, 6, 1.2);
          g.shake(0.2);
          sfx('boom', 0.6);
          sfx('lampon', 1, g.pan(to.x));
          g.blow(null, (x, z) => Math.hypot(x - to.x, z - to.z) < r, dm * 0.8, 'boss', 'throwLamp');
          if (!live()) return false;
          setLamp(g, e, to.x, to.z, two ? 4.5 : 4.1, two ? 15 : 13);
          return false;
        });
      });
    }
    g.tip('lamps', 'Its lanterns burn whoever stands in their light. Strike them out');
    at(n * 0.5 + 0.35, () => pose('rest'));
    spent(n * 0.5 + 0.75, 1);
  },

  // The lantern on the hook goes out on its chain, bites, and comes home by the shortest way
  cast(g, e, { at, aim, mark, pose, tip, live, spent, p, dm, two, q }) {
    e.fix = true;
    const n = two ? 3 : 2,
      beat = 2.05;
    for (let k = 0; k < n; k++) {
      const t0 = k * beat;
      let chain = null,
        head = null;
      at(t0, () => {
        pose('back');
        aim(0.3);
        sfx('chain');
      });
      at(t0 + 0.28, () => {
        const f = (e.face = bearing(e, p)),
          len = clamp(far(e, p) + 0.6, 5, 14);
        chain = chainCast(e, f, len);
        const { out, tip: to } = chain;
        mark('line', out.x, out.z, { ...out, dur: 0.85, attack: 'chainCast' });
        mark('circle', to.x, to.z, { r: to.r, dur: 0.85 });
        sfx('warn', 0.85 * q);
      });
      at(t0 + 1.0, () => pose('cast'));
      at(t0 + 1.13, () => {
        const { tip: to, back } = chain,
          F = V(),
          a = V(),
          b = V();
        head = { x: to.x, y: 0.2, z: to.z, s: 0.85, r: 0, u: 0, home: 0 };
        e.L.loose.push(head);
        // the chain, drawn with the same links your own hook uses
        e.marks.push(
          g.fx.add(null, 1.25 * q, () => {
            if (!live()) return;
            head.u = Math.min(1, head.u + 0.13);
            tip(F);
            const u = head.home ? 1 - head.home : head.u,
              m = Math.min(46, Math.ceil(Math.hypot(to.x - F.x, to.z - F.z) / 0.3) + 4),
              sag = head.home ? 0 : Math.sin(u * PI) * 1.4 + 0.5 * (1 - u);
            head.x = lerp(F.x, to.x, u);
            head.y = lerp(F.y, 0.15, u);
            head.z = lerp(F.z, to.z, u);
            a.copy(F);
            const fx = g.fx;
            for (let i = 1; i <= m && fx.lkm.count < 280; i++) {
              const w = i / m;
              b.set(lerp(F.x, head.x, w), lerp(F.y, head.y + 1.4, w) - Math.sin(w * PI) * sag, lerp(F.z, head.z, w));
              O.position.copy(a).lerp(b, 0.5);
              O.scale.set(1.2, 1.2, Math.max(0.6, a.distanceTo(b) / 0.27));
              O.lookAt(b);
              if (i % 2) O.rotateZ(1.57);
              O.updateMatrix();
              fx.lkm.setMatrixAt(fx.lkm.count++, O.matrix);
              a.copy(b);
            }
          }),
        );
        g.fx.sparks(to.x, 0.6, to.z, 16, [0xffc45a, 0xffffff], 12);
        g.fx.ring(to.x, to.z, 2.8, DANGER, 0.35);
        g.shake(0.35);
        sfx('boom');
        g.blow(e, chain.strikes, dm, 'boss', 'chainCast');
        if (!live()) return;
        // and back again, if you stayed near it
        mark('line', back.x, back.z, { ...back, dur: 0.8, attack: 'yank' });
      });
      at(t0 + 1.84, () => pose('yank'));
      at(t0 + 1.93, () => {
        sfx('heavy');
        g.shake(0.4);
        const f = chain.back.yaw;
        if (g.blow(e, chain.pulls, dm * 0.9, 'boss', 'yank') && live()) {
          p.vx -= Math.sin(f) * 16;
          p.vz -= Math.cos(f) * 16;
        }
        g.tasks.push((s) => {
          head.home = Math.min(1, head.home + s / 0.2);
          return head.home < 1 && live();
        });
      });
      at(t0 + 2.2, () => (e.L.loose = e.L.loose.filter((v) => v !== head)));
    }
    spent(n * beat + 0.35, 1.25);
  },

  // It folds in half, puts its hands on the floor and takes up the pole with its feet
  crawl(g, e, { at, aim, mark, pose, live, spent, p, dm, two }) {
    e.fix = true;
    pose('crawl');
    sfx('warn', 0.7);
    const n = two ? 6 : 4,
      beat = two ? 0.98 : 1.12,
      T0 = 0.85,
      REACH = 4.7;
    let goal = null; // the spot it means to sting; it scuttles until the hook hangs over it
    g.tasks.push((s) => {
      if (!live() || goal === 0) return false;
      const a = goal ?? p,
        f = bearing(e, a),
        d = far(e, a),
        v = clamp((d - REACH) * 5, -7, 11) * e.sp;
      e.face += angDiff(e.face, f) * (1 - Math.exp(-11 * s));
      if (Math.abs(d - REACH) > 0.15) {
        e.x += Math.sin(f) * v * s;
        e.z += Math.cos(f) * v * s;
      }
      return true;
    });
    for (let k = 0; k < n; k++) {
      const t0 = T0 + k * beat,
        t = 0.82,
        big = k === n - 1,
        r = big ? 3.1 : 2.2;
      at(t0, () => {
        pose('rear');
        goal = { x: p.x + p.mx * 0.32, z: p.z + p.mz * 0.32 };
        mark('circle', goal.x, goal.z, { r, dur: t, attack: 'sting' });
      });
      at(t0 + t - 0.1, () => pose('sting'));
      at(t0 + t, () => {
        const { x, z } = goal;
        g.fx.sparks(x, 0.4, z, 14, [0xffc45a, 0xffffff], 11);
        g.fx.crack(x, z, r * 0.8, 1.6, 0, 0xffa040);
        g.shake(big ? 0.6 : 0.3);
        sfx(big ? 'big' : 'hit');
        g.blow(e, (X, Z) => Math.hypot(X - x, Z - z) < r, dm * (big ? 1.2 : 0.9), 'boss', 'sting');
        goal = null;
      });
    }
    at(T0 + n * beat, () => (goal = 0));
    spent(T0 + n * beat, 1.5, 'down');
  },

  // Lights out. All you can see of it is its face, which is the wrong way round for a warning but will have to do
  snuff(g, e, { at, mark, pose, live, dash, spent, B, p, dm, two, q }) {
    e.fix = true;
    pose('hush');
    g.ui.say('Hush now. Eyes shut.');
    const n = two ? 4 : 3,
      beat = 1.72,
      T0 = 1.15;
    at(0.55, () => {
      e.L.want = 1.12;
      sfx('lampout');
      g.fx.ring(e.x, e.z, B.r, 0x2a1270, 0.9);
      g.tip('snuff', 'Watch for its lanterns in the dark');
    });
    for (let k = 0; k < n; k++) {
      const t0 = T0 + k * beat;
      let rush = null;
      at(t0, () => {
        // somewhere else, at a run
        pose('crawl');
        const a = PI + (k % 2 ? 1 : -1) * rand(0.35, 1.05), // up the screen, where a tall phone can see it
          to = { x: p.x + Math.sin(a) * 8.5, z: p.z + Math.cos(a) * 8.5 },
          b = Math.hypot(to.x - B.x, to.z - B.z),
          m = B.r - 1.8;
        if (b > m) {
          to.x = B.x + ((to.x - B.x) / b) * m;
          to.z = B.z + ((to.z - B.z) / b) * m;
        }
        dash(to.x, to.z, 0.5, 0xffc060);
        g.tasks.push((s) => {
          if (!live() || rush) return false;
          e.face += angDiff(e.face, bearing(e, p)) * (1 - Math.exp(-12 * s));
          return true;
        });
      });
      at(t0 + 0.52, () => {
        pose('rear');
        e.face = bearing(e, p);
        rush = snuffRush(e, e.face);
        const { lane } = rush;
        mark('line', lane.x, lane.z, { ...lane, dur: 0.88, attack: 'darkRush' });
        sfx('warn', 0.88 * q);
      });
      at(t0 + 1.32, () => pose('sting'));
      at(t0 + 1.4, () => {
        sfx('heavy');
        g.shake(0.3);
        g.tasks.push((s) => {
          if (!live()) return false;
          const moving = rush.advance(g, s / q, dm * 1.15);
          g.fx.mote(e.x, 1.4, e.z, { c: 0xffd98a, s: 1.2, l: 0.4 });
          return moving;
        });
      });
    }
    at(T0 + n * beat, () => {
      e.L.want = two ? 0.3 : 0.1;
      sfx('lampon');
    });
    spent(T0 + n * beat + 0.1, 1.45, 'down');
  },

  // A ring of burning wax, poured round the rim, that comes in. For a while the floor is half the size
  wax(g, e, { at, pose, home, spent, B, dm, two }) {
    e.fix = true;
    home(0.8);
    pose('pour');
    sfx('choir');
    g.ui.say('Mind the wax.');
    at(0.75, () => {
      e.L.wax?.free();
      e.L.wax = waxRing(g, e, B, two ? 7.6 : 8.6, two ? 9 : 7.5, dm);
      sfx('wax');
    });
    let k = 0;
    at(0.75, () => {
      // it turns on the spot, pouring
      const f0 = e.face;
      g.tasks.push((s) => {
        k = Math.min(1, k + s / 1.5);
        e.face = f0 + smooth(k) * TAU;
        const a = e.face;
        for (let j = 0; j < 2; j++) g.fx.mote(B.x + Math.sin(a) * (B.r - 1) + rand(-1, 1), rand(1, 4), B.z + Math.cos(a) * (B.r - 1) + rand(-1, 1), { c: 0xff9a3a, vy: -2, s: 0.6, l: 0.7 }); // prettier-ignore
        return k < 1 && !e.dead && g.boss === e && e.fix;
      });
    });
    spent(2.35, 0.9);
  },

  // It picks your shadow up off the floor by the neck. The shadow remembers everything you did, a little late
  shadow(g, e, { at, aim, pose, spent, p, dm }) {
    e.fix = true;
    aim(0.5);
    pose('lift0');
    g.fx.ring(p.x, p.z, 2.6, 0xff5a70, 0.6);
    sfx('night');
    at(0.75, () => {
      pose('lift1');
      g.ui.say('Yours, I think. It wanted to get up.');
      e.L.echo?.free();
      e.L.echo = echo(g, e, 9, dm);
      g.tip('echo', g.quiver ? 'Your shadow repeats your shots a second later. Step out of the red lines.' :
        'Your shadow repeats your blows, a second late. Do not stand where you just fought');
    });
    at(1.7, () => pose('rest'));
    spent(1.9, 0.8);
  },

  // The whole floor is lit, but for the long shadow of the thing that lit it
  eclipse(g, e, { at, mark, pose, home, live, spent, B, p, dm, q }) {
    e.fix = true;
    home(0.7);
    pose('lift1');
    g.ui.toast('Stand in its shadow', 2600);
    const warn = 2.3,
      burn = 4.8,
      W = 5,
      dir = Math.random() < 0.5 ? 1 : -1;
    let a = 0, // where the light is, seen from it
      turned = 0,
      sun = null;
    at(0.7, () => {
      a = bearing(B, p) + PI + dir * 0.9;
      sun = { x: e.x, y: 4, z: e.z, s: 1.9, r: 0 };
      e.L.loose.push(sun);
      e.L.want = 0.75;
      pose('cross');
      sfx('choir');
      const track = (m) => {
        m.position.x = e.x;
        m.position.z = e.z;
        m.rotation.y = a + PI;
      };
      mark('circle', B.x, B.z, { r: B.r, dur: warn, a: 0.8, attack: 'eclipse' });
      const floor = { r: B.r, solid: 1, a: 0, dur: (warn + burn) * q };
      e.marks.push(g.fx.decal('circle', B.x, B.z, floor));
      for (let k = 0; k < 2; k++) mark('line', e.x, e.z, { len: B.r, w: W, yaw: a + PI, dur: warn + burn, c: 0x1c0c54, solid: 1, track });
      let t = 0,
        tk = 0;
      g.tasks.push((s) => {
        if (!live()) return false;
        t += s;
        const u = clamp(t / 1.1, 0, 1),
          on = t > warn * q;
        if (on) {
          turned = Math.min(1, turned + s * 1.5);
          a += dir * 0.45 * turned * s * e.sp;
          floor.a = 0.85;
        }
        sun.x = lerp(e.x, B.x + Math.sin(a) * (B.r - 0.5), smooth(u));
        sun.z = lerp(e.z, B.z + Math.cos(a) * (B.r - 0.5), smooth(u));
        sun.y = lerp(4, 5.2, u) + Math.sin(t * 2) * 0.2;
        e.face += angDiff(e.face, a + PI) * (1 - Math.exp(-5 * s));
        if (Math.random() < s * 30) g.fx.mote(sun.x + rand(-0.8, 0.8), sun.y + rand(0, 2.6), sun.z, { c: 0xffd070, s: 0.6, l: 0.6, vy: 1.4 });
        tk -= s;
        if (on && tk <= 0 && !p.dead && g.hero.lift < 1.2) {
          const cover = onLine(e, a + PI, B.r * 2, W / 2 + 0.15, p.x, p.z) || far(e, p) < 2.2 || inDark(e.L, p.x, p.z);
          if (!cover && g.bossHit(dm * 0.62, null, 'eclipse')) tk = 0.55;
        }
        if (t < (warn + burn) * q) return true;
        e.L.loose = e.L.loose.filter((v) => v !== sun);
        g.fx.burst(sun.x, sun.y + 1, sun.z, 22, [AMBER, 0xffffff], 9);
        g.fx.shards(sun.x, sun.y, sun.z, 12, [0x3b7a6a, 0xffd98a], 7);
        sfx('shatter');
        return false;
      });
      at(warn, () => {
        g.ui.flash();
        g.shake(0.8);
        g.fx.ring(B.x, B.z, B.r, 0xffe0a0, 0.6);
        sfx('big');
      });
    });
    spent(0.7 + warn + burn + 0.1, 1.5);
  },
};
const onLine = (e, f, len, half, x, z) => {
  const X0 = x - e.x,
    Z0 = z - e.z,
    al = X0 * Math.sin(f) + Z0 * Math.cos(f);
  return al > -0.3 && al < len && Math.abs(X0 * Math.cos(f) - Z0 * Math.sin(f)) < half;
};

/* ---------- the wax ---------- */
function waxRing(g, e, B, R1, hold, dm) {
  const n = 72,
    R0 = B.r + 0.7,
    prof = [[0, 0.05], [0.1, 0.24], [0.55, 0.36], [1.6, 0.3]], // prettier-ignore
    rows = prof.length + 1,
    P = new Float32Array((n + 1) * rows * 3),
    C = new Float32Array(P.length),
    hot = [0xfff0a8, 0xff6a3a, 0xff3d55, 0xf08a3a, 0xc9622c].map((c) => new T.Color(c)),
    set = [0xe9d6b0, 0xf6e9cc, 0xf0dfba, 0xe6cfa0, 0xcdae7e].map((c) => new T.Color(c)),
    c = new T.Color(),
    ix = [];
  for (let r = 0; r < rows - 1; r++)
    for (let i = 0; i < n; i++) {
      const a = r * (n + 1) + i;
      ix.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1);
    }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage));
  G.setAttribute('color', new T.BufferAttribute(C, 3).setUsage(T.DynamicDrawUsage));
  G.setIndex(ix);
  const m = new T.Mesh(G, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  m.frustumCulled = false;
  m.position.set(B.x, 0, B.z);
  g.scene.add(m);
  const sh = Array.from({ length: n + 1 }, (_, i) => Math.sin((i % n) * 1.7) * Math.sin((i % n) * 0.61));
  let t = 0,
    tk = 0,
    slop = 0.6,
    cooled = false;
  const paint = (k) => {
    for (let r = 0; r < rows; r++)
      for (let i = 0; i <= n; i++) {
        c.copy(hot[r]).lerp(set[r], k);
        const s = 1 + sh[i] * 0.09,
          o = (r * (n + 1) + i) * 3;
        C[o] = c.r * s;
        C[o + 1] = c.g * s;
        C[o + 2] = c.b * s;
      }
    G.attributes.color.needsUpdate = true;
  };
  paint(0);
  const CLOSE = 4.6,
    it = {
      free() {
        m.removeFromParent();
        G.dispose();
        m.material.dispose();
        if (e.L.wax === it) e.L.wax = null;
      },
      update(dt) {
        t += dt;
        const u = clamp(t / CLOSE, 0, 1),
          r = lerp(R0, R1, u),
          cool = clamp((t - CLOSE - hold) / 0.7, 0, 1),
          p = g.p;
        for (let q = 0; q < rows; q++)
          for (let i = 0; i <= n; i++) {
            const a = ((i % n) / n) * TAU,
              last = q === rows - 1,
              rr = last ? R0 + 1.2 : r + prof[q][0] * (1 + sh[i] * 0.35) * (q ? 1 : 0),
              o = (q * (n + 1) + i) * 3;
            P[o] = Math.sin(a) * Math.min(rr, R0 + 1.2);
            P[o + 1] = (last ? 0.22 : prof[q][1]) * (1 + sh[i] * 0.3 + Math.sin(t * 4 + i) * 0.08 * (1 - cool));
            P[o + 2] = Math.cos(a) * Math.min(rr, R0 + 1.2);
          }
        G.attributes.position.needsUpdate = true;
        if (cool <= 0 && Math.random() < dt * 26) {
          const a = rand(TAU);
          g.fx.mote(B.x + Math.sin(a) * (r + 0.4), 0.3, B.z + Math.cos(a) * (r + 0.4), { c: pickOne([0xffc45a, 0xff7a4a]), vy: 1.6, s: 0.3, l: 0.7 });
        }
        if (cool <= 0 && (slop -= dt) < 0) {
          slop = t < CLOSE ? rand(0.3, 0.55) : rand(0.8, 1.6);
          sfx('wax', t < CLOSE ? 0.7 : 0.35, rand(-0.8, 0.8));
        }
        tk -= dt;
        if (cool <= 0 && tk <= 0 && !p.dead && g.hero.lift < 1) {
          const dx = p.x - B.x,
            dz = p.z - B.z,
            d = Math.hypot(dx, dz);
          if (d > r + 0.25 && g.bossHit(dm * 0.5, null, 'waxRing')) {
            tk = 0.7;
            p.vx -= (dx / d) * 9;
            p.vz -= (dz / d) * 9;
          }
        }
        if (cool > 0) {
          if (!cooled) {
            cooled = true;
            sfx('land');
          }
          paint(cool);
        }
        if (t > CLOSE + hold + 1.1) {
          m.position.y = -(t - CLOSE - hold - 1.1) * 0.8;
          if (m.position.y < -0.5) {
            for (let k = 0; k < 14; k++)
              g.fx.shards(B.x + Math.sin(k * 0.45) * (r + 2), 0.2, B.z + Math.cos(k * 0.45) * (r + 2), 3, [0xf6e9cc, 0xe6cfa0], 2.5);
            it.free();
          }
        }
      },
    };
  return it;
}
const pickOne = (a) => a[(Math.random() * a.length) | 0];

/* ---------- your shadow ---------- */
// It wears your own skeleton as it was a moment ago: the last second of bone matrices is kept, and played back late.
const LATE = 1.15,
  KEEP = 150;
function echo(g, e, life, dm) {
  const hero = g.hero;
  let src = null;
  hero.root.traverse((o) => {
    if (!src && o.isSkinnedMesh && o.castShadow) src = o;
  });
  const blade = hero.sword.children[0],
    sk = src.skeleton,
    size = sk.bones.length * 16,
    log = new Float32Array(KEEP * size),
    steel = new Float32Array(KEEP * 16),
    when = new Float32Array(KEEP).fill(-1),
    copy = new T.Skeleton(sk.bones, sk.boneInverses),
    mat = new T.ShaderMaterial({
      vertexShader: `varying vec3 n,v;
#include <common>
#include <skinning_pars_vertex>
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
 n=transformedNormal; v=-mvPosition.xyz; }`,
      fragmentShader: `varying vec3 n,v; void main(){ float r=1.-abs(dot(normalize(n),normalize(v))); gl_FragColor=vec4(vec3(.022,.012,.022)+vec3(1.1,.1,.16)*r*r*r,1.); }`,
    }),
    group = new T.Group(),
    I = new T.Matrix4(),
    sword = new T.Mesh(blade.geometry, mat);
  const s = new T.SkinnedMesh(src.geometry, mat);
  s.bindMode = T.DetachedBindMode;
  s.bind(copy, I);
  s.frustumCulled = false;
  s.renderOrder = 2;
  group.add(s);
  sword.matrixAutoUpdate = false;
  sword.frustumCulled = false;
  group.add(sword);
  g.scene.add(group);
  let t = 0,
    w = 0, // next slot to write
    act = null,
    quiet = 0,
    spin = 0;
  const write = () => {
    log.set(sk.boneMatrices.subarray(0, size), w * size);
    blade.updateWorldMatrix(true, false);
    blade.matrixWorld.toArray(steel, w * 16);
    when[w] = t;
    w = (w + 1) % KEEP;
  };
  let row = 0;
  copy.update = () => {
    copy.boneMatrices.set(log.subarray(row * size, row * size + size));
    if (copy.boneTexture) copy.boneTexture.needsUpdate = true;
  };
  sk.update();
  write();
  const mark = (kind, x, z, o) => {
    const m = g.fx.decal(kind, x, z, { ...o, dur: LATE, a: 0.9 });
    m.attack = 'double';
    e.marks.push(m);
    return m;
  };
  const swing = (kind, x, z, o, mul) => {
    syncWarning(g.tasks, mark(kind, x, z, o), () => {
      if (g.boss !== e || e.L.echo !== it || it.gone) return;
      g.fx.slash(x, 1.1, z, o.yaw || 0, o.r, kind === 'cone' ? 2.2 : 6, 1, { c: 0x1a0b3d, c2: 0xff5a70, dur: 0.26 });
      sfx('whirl');
      const inside = (X, Z) => Math.hypot(X - x, Z - z) < o.r &&
        (kind !== 'cone' || Math.abs(angDiff(o.yaw, Math.atan2(X - x, Z - z))) < o.half);
      g.blow(null, inside, dm * mul, 'boss', 'double');
    });
  };
  const shoot = a => {
    if (!a.paths) return; // arrow released before the shadow rose
    const shape = echoShape({ ...a, to: a.impact, area: g.st.area });
    if (!shape) return;
    if (shape.kind === 'circle') return swing('circle', shape.at.x, shape.at.z, { r: shape.r }, .75);
    // A single volley has one impact, even where ten royal arrows converge.
    const { lanes } = shape;
    const markers = lanes.map(({ x,z,yaw,len,w }) => mark('line', x, z, { yaw, len, w }));
    markers.forEach((m, i) => syncWarning(g.tasks, m, i ? null : () => {
      if (g.boss !== e || e.L.echo !== it || it.gone) return;
      for (const { x,z,yaw,len,w } of lanes)
        g.fx.lance(x, z, yaw, len, w, 0x2a0b3d, 0xff5a70, { dur: .32, y: 1 });
      sfx('bow', a.id === 'fissure' ? 3 : 0, g.pan(lanes[0].x));
      g.blow(null, (x,z) => lanes.some(line => inLane(line,x,z)), dm * (a.id === 'attack' ? .6 : .75), 'boss', 'double');
    }));
  };
  const it = {
    gone: false,
    free() {
      it.gone = true;
      group.removeFromParent();
      copy.dispose();
      mat.dispose();
      if (e.L.echo === it) e.L.echo = null;
    },
    update(dt) {
      t += dt;
      quiet -= dt;
      const p = g.p,
        a = p.act;
      write();
      // the newest frame that is old enough
      let best = -1;
      for (let i = 0; i < KEEP; i++)
        if (when[i] >= 0 && when[i] <= t - LATE && when[i] > best) {
          best = when[i];
          row = i;
        }
      if (best < 0) row = 0;
      sword.matrix.fromArray(steel, row * 16);
      // peeled off the floor at first, let go again at the end
      const up = smooth(clamp(t / 0.7, 0, 1)) * smooth(clamp((life - t) / 0.4, 0, 1));
      group.scale.set(1, Math.max(0.015, up), 1);
      group.position.y = 0.05 * (1 - up);
      if (t > life) {
        g.fx.ring(p.x, p.z, 2.2, 0x9a6bff, 0.5);
        return it.free();
      }
      if (t > life - LATE - 0.4) return;
      // whatever you do now, it will do on the same spot
      if (a?.bell) {
        if (a !== act && a.fired && !a.cancelled && a.radius && quiet <= 0) {
          act = a;
          quiet = .42;
          const at = a.impact || p;
          swing('circle', at.x, at.z, { r: a.radius }, .75);
        }
        return;
      }
      if (a?.bow) {
        if (a !== act && a.fired && quiet <= 0) {
          act = a;
          quiet = .42;
          shoot(a);
        }
        return;
      }
      if (a && a !== act && a.fired && quiet <= 0 && a.id !== 'whirl') {
        act = a;
        quiet = 0.42;
        const x = p.x,
          z = p.z,
          f = hero.face;
        if (a.id === 'attack') swing('cone', x, z, { r: 3.5, half: 1.05, yaw: f }, 0.6);
        else swing('circle', x, z, { r: 3.3 }, 0.75);
      }
      if (a?.id === 'whirl' && (spin -= dt) <= 0) {
        spin = 0.75;
        const x = p.x,
          z = p.z;
        swing('circle', x, z, { r: 3.1 }, 0.6);
      }
    },
  };
  return it;
}

/* ---------- the lanterns open ---------- */
function lampOpen(g, e) {
  const M = e.m,
    L = e.L;
  g.bossDrop(e);
  clearLamps(g, e);
  L.wax?.free();
  e.phase = 2;
  e.phaseFloor = 0;
  e.immune = e.fix = true;
  e.next = 4.5;
  e.i = 0;
  e.vuln = 0;
  g.bolts = [];
  L.want = 1.1;
  const q = g.cam.aspect < 1 ? 1.4 : 1.3,
    s = g.faceLens(e);
  g.film(
    4.1,
    (k) => {
      const u = smooth(clamp((k - 0.3) / 0.6, 0, 1)),
        v = smooth(clamp((k - 0.52) / 0.36, 0, 1)), // back in, until they can see you
        r = (lerp(8.2, 11.2, u) - v * 3.6) * q,
        a = s + 0.4 - k * 0.45;
      return [e.x + Math.sin(a) * r, lerp(4.6, 2.6, u) + v * 3.6, e.z + Math.cos(a) * r, e.x, lerp(5.2, 6.2, u) + v * 0.6, e.z];
    },
    0.3,
    0.7,
  );
  g.cine.lock = true;
  M.pose('clutch');
  sfx('shatter');
  g.shake(0.5);
  g.freeze = 0.12;
  const at = (t, f) => g.after(t, () => g.boss === e && !e.dead && f());
  for (let k = 0; k < 4; k++)
    at(0.25 + k * 0.25, () => {
      g.fx.sparks(e.x + Math.sin(e.face) * 1.5, 5, e.z + Math.cos(e.face) * 1.5, 10, [0xffc45a, 0xffffff], 9);
      g.shake(0.22);
      sfx('hit', 0.6);
    });
  at(1.3, () => {
    setMood(2, { phase: 2 });
    M.open = 1;
    L.want = 0.3;
    M.pose('burst');
    g.ui.say('They are all still in here, you know. Say good evening.');
    sfx('shatter');
    sfx('big');
    g.freeze = 0.14;
    g.shake(1.1);
    g.post.kick = 1;
    g.post.wash = 0.35;
    g.post.wave(e.x, 5, e.z, 2.2, g.cam);
    g.fx.shards(e.x, 6, e.z, 34, [0x3b7a6a, 0xffd98a, 0x6fae98], 9);
    g.fx.ring(e.x, e.z, 13, 0xffd98a, 0.9);
    g.fx.beam(e.x, e.z, 0.8, 0xfff0a8, 0.5, 20);
    g.fx.crack(e.x, e.z, 4.5, 30);
  });
  at(3.4, () => {
    e.immune = e.fix = false;
    M.pose('rest');
  });
}

/* ---------- the last lamp ---------- */
export function lampDie(g, e) {
  const M = e.m,
    L = e.L;
  clearLamps(g, e);
  L.wax?.free();
  L.echo?.free();
  for (const m of L.pool) m.count = 0;
  g.bossFell(e);
  M.steps = null;
  g.slow = 0.5;
  g.freeze = 0.2;
  g.post.kick = 1;
  g.post.wash = 0.35;
  g.buzz(120);
  L.want = 0.55;
  const q = g.cam.aspect < 1 ? 1.42 : 1.35,
    a = g.faceLens(e) + 0.5,
    y0 = e.y || 0,
    END = 3.05; // on the slowed clock
  g.film(
    7.6,
    (k) => {
      // from far off, down to its hands, and away again as it comes apart
      const u = smooth(clamp(k / 0.52, 0, 1)),
        out = smooth(clamp((k - 0.76) / 0.18, 0, 1)),
        r = (lerp(10.6, 6.4, u) + out * 5) * q,
        b = a - u * 0.55;
      return [
        e.x + Math.sin(b) * r,
        lerp(4.4, 2.5, u) + out * 2.6,
        e.z + Math.cos(b) * r,
        e.x + Math.sin(e.face) * 1.2 * u,
        lerp(5, 2.9, u) - out * 0.8,
        e.z + Math.cos(e.face) * 1.2 * u,
      ];
    },
    0.25,
    0.9,
  );
  g.cine.lock = true;
  sfx('big');
  sfx('shatter');
  setMood(0);
  g.shake(1);
  g.fx.shards(e.x, 5, e.z, 34, [0x3b7a6a, 0xffd98a, 0xf6e4b8], 9);
  M.open = 1;
  M.pose('clutch');
  e.kx = e.kz = e.sqv = 0;
  let t = 0,
    dropped = 0;
  const kept = M.kept,
    from = V();
  g.tasks.push((dt) => {
    if (t >= END) return false;
    t += dt;
    daylight(g, e, dt);
    M.look = damp(M.look, 0, 4, dt);
    // one after another the lanterns let go
    M.wane = clamp((t - 0.45) / 0.17, 0, 7);
    if ((M.wane | 0) > dropped && dropped < 6) {
      dropped++;
      sfx('chain');
      g.shake(0.25);
      g.fx.burst(e.x + rand(-1.5, 1.5), 0.5, e.z + rand(-1.5, 1.5), 7, [AMBER, 0x2a1a4a], 4);
    }
    M.root.position.set(e.x, y0 * Math.max(0, 1 - t * 2), e.z);
    M.root.rotation.set(0, e.face, 0);
    M.root.scale.setScalar(1);
    const go = clamp((t - 2.35) / 0.55, 0, 1);
    M.show = go > 0 ? 2 : smooth(clamp((t - 1.35) / 0.35, 0, 1));
    const w = clamp((t - END + 0.35) / 0.35, 0, 1);
    M.mat.userData.u.uFlashC.value.set(0x9a6bff).multiplyScalar(1.4);
    M.mat.userData.u.uFlash.value = w * w * 0.85;
    M.update(g.time + e.ph, dt, 0);
    if (go > 0) {
      // it hops down, and goes home into the dark
      if (!from.y) from.copy(kept.position);
      const u = smooth(go);
      kept.position.set(from.x * (1 - u), lerp(from.y, 0.1, u * u) + Math.sin(u * PI) * 0.7, from.z + u * 1.3);
      kept.quaternion.identity();
      kept.scale.setScalar(1.2 + u * 0.5);
    }
    if (Math.random() < 0.4)
      g.fx.mote(e.x + rand(-1.5, 1.5), rand(0.5, 4), e.z + rand(-1.5, 1.5), {
        c: t < 1.3 ? 0xffc45a : 0x9a6bff,
        vy: rand(0.6, 2),
        s: rand(0.12, 0.3),
        l: 0.9,
        drag: 1,
      });
    return true;
  });
  g.after(0.5, () => {
    M.pose('kneel');
    sfx('choir');
  });
  g.after(1.45, () => {
    g.ui.say('And this one… This one never would light.');
    sfx('ready');
  });
  g.after(2.85, () => {
    const x = e.x + Math.sin(e.face) * 2.8,
      z = e.z + Math.cos(e.face) * 2.8;
    g.fx.pool(x, z, 3.4, 3.2);
    g.fx.ring(x, z, 5, 0x9a6bff, 0.6);
    sfx('night');
  });
  g.after(END, () => {
    g.slow = 1;
    g.freeze = 0.1;
    g.fx.shatter('boss:lamp', M.root, 0, 0, 1.7);
    g.fx.sparks(e.x, 2.5, e.z, 60, [0xffc45a, 0xfff0c0, 0xb0406f], 22);
    g.fx.crack(e.x, e.z, 6, 9);
    g.post.wave(e.x, 2, e.z, 2.4, g.cam);
    g.post.wash = 0.4;
    g.post.kick = 1;
    g.shake(1.1);
    g.buzz(120);
    g.fx.beam(e.x, e.z, 3, 0x6b2468, 1.4, 26);
    g.fx.ring(e.x, e.z, 14, 0x6b2468, 1);
    g.bossSpoils(e);
  });
}
// for the workshop: play one move now
export const force = (g, e, name) => MOVES[name](g, e, tools(g, e));

// your shadow, before it stands up: his own bones in one flat colour
let early;
export function lampWarm(g) {
  if (early) return early;
  let src = null;
  g.hero.root.traverse((o) => {
    if (!src && o.isSkinnedMesh && o.castShadow) src = o;
  });
  const m = new T.SkinnedMesh(src.geometry, new T.MeshBasicMaterial());
  m.bindMode = T.DetachedBindMode;
  m.bind(src.skeleton, new T.Matrix4());
  return (early = [m]);
}
