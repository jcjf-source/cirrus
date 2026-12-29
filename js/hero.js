// The gladiator: one skinned body, inverse-kinematic limbs led by the sword, springs for everything that lags, and real cloth.
import { T, glowMat, charMat, clamp, lerp, damp, angDiff, TAU } from './gfx.js';
import { regalia } from './regalia.js';
import { arenaRegalia } from './arena_regalia.js';
import { EDGE, FLAME, PAINTED, swordGeo } from './sword.js';
import { PAINTINGS, Pendant, SUIT, Trail, fetchGear, gear, laid, paints } from './gear.js';
import { unpack } from './mesh.js';
import { engraving } from './filigree.js';
import { BONES, FRAMES, SIZE } from './herorig.js';
import { Cape, Waistcloth, rags } from './cloth.js';
import { fitFalconer } from './falconer.js';
import { equipBow, poseBow } from './warbow.js';
import { fitVestments } from './vestments.js';
import { bellClips, equipBell, poseBell } from './funeral_bell.js';
import { Feet, Limbs, V, glide, row, smooth, spring } from './limbs.js';
import { ELBOW, RUN as GAIT, STEP, TURN } from './moves.js';
import mesh from './mesh/hero.js';

const SCALE = 1.16;
// the light along his edges: moonlight, warm where the crowd is with him
export const RIM = 0xffeed2; // warm ivory
export const RIM_K = 0.2; // a wide, faint sheen where hammered iron turns away

/* ---------- pose ----------
   a yaw, p pitch, r roll of blade, tw twist, ln lean, cr crouch, lh left hand on hilt, rc reach,
   rs how far the sword is carried at px py pz instead of swung, hx hz weight shifted sideways and forwards, sd lean to the side */
const PK = ['a', 'p', 'r', 'tw', 'ln', 'cr', 'lh', 'rc', 'rs', 'px', 'py', 'pz', 'hx', 'hz', 'sd'];
// at rest the sword lies across his right shoulder and points up behind his head
const REST = { a: -3.35, p: 0.75, r: 1.2, tw: -0.12, ln: 0.0, cr: -0.01, lh: 0, rc: 0.24, rs: 1, px: -0.39, py: 0.47, pz: 0.3, hx: 0, hz: 0, sd: 0 };
// at a run both hands have the hilt and the blade trails over his shoulder: the middle of the captured run, which plays about it
const mid = (k) => GAIT[k][0],
  RUN = {
    a: mid('a'),
    p: mid('p'),
    r: mid('r'),
    tw: mid('hY') + mid('tY'),
    ln: mid('hP') + mid('tP'),
    cr: -mid('hy'),
    lh: 1,
    rc: 0.3,
    rs: 1,
    px: mid('px'),
    py: mid('py'),
    pz: mid('pz'),
    hx: 0,
    hz: 0.03,
    sd: 0,
  };
const GAITS = Object.entries(GAIT),
  TURNING = 0.4, // seconds to turn right round at a run
  wave = (v, c) => {
    let s = v[0];
    for (let i = 1, h = 1; i < v.length; i += 2, h++) s += v[i] * Math.cos(TAU * h * c) + v[i + 1] * Math.sin(TAU * h * c);
    return s;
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
  ...bellClips(K),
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

// when in a blow the cloth is thrown out behind him, and how hard
const GUST = { swing0: [0.25, 0.7, 1], swing1: [0.25, 0.7, 1], swing2: [0.38, 0.75, 1.1], slam: [0.38, 0.8, 1.25], leap: [0.2, 0.9, 1.2], throw: [0.3, 0.6, 0.7], roar: [0.4, 0.9, 0.8], night: [0.4, 0.95, 0.9] };

// What he wears comes in four pieces, each a sculpture of its own; put on together they are one body, drawn at once.
const SLOTS = ['helm', 'chest', 'gloves', 'boots'],
  // cape: what his mantle and waistcloth are dyed. bare: painted without a mantle, so that his back shows. cloth: how much of
  // the waistcloth he wears (Waistcloth.cover): the pit's suit has rags of its own
  // the long torn mantle of the early paintings, pinned under the collar plate
  LONG = { len: 1.24, top: 0.535, back: -0.172, sag: -0.2, lie: 0.165 },
  LOOKS = [
    { trim: 0x8f7348, vein: 0x000000, bare: true, cloth: 'none', cape: { dark: 0x2a2319, light: 0x5b4c36, trim: 0x544a41 } },
    { trim: 0x8f7348, vein: 0x000000, hang: LONG, cape: { dark: 0x161517, light: 0x211f1e, trim: 0x544a41 } },
    { trim: 0xb58a45, vein: 0xffa32e, hang: LONG, cape: { dark: 0x19141f, light: 0x261f2e, trim: 0x8f7040 } },
    { trim: 0x8f7348, vein: 0x000000, cape: { dark: 0x24252a, light: 0x55534f, trim: 0x4d3b31 } },
    { trim: 0x8f7348, vein: 0x000000, cape: { dark: 0x3b3a43, light: 0x625f69, trim: 0x544a41 } },
    { trim: 0x9d95ab, vein: 0x000000, cape: { dark: 0x2b2836, light: 0x55506a, trim: 0x6a6472 } },
    { trim: 0x8f7348, vein: 0x000000, cape: { dark: 0x3b3a43, light: 0x625f69, trim: 0x544a41 } },
  ],
  // looks that were sculpted to a painting (js/gear.js), and are only fetched for whoever wears them. What there is none of is as it was
  WORN = ['pit', 'duskborn', 'sovereign', 'condemned', 'storm', 'vigil', 'butcher'],
  suitOf = (look, s) => WORN[look[s] ?? 0],
  // which paintings he has on: one for each slot at the most
  suits = (look) => [...new Set(SLOTS.map((s) => suitOf(look, s)).filter((k) => k && gear(k)))],
  piece = (s, k = 0) => (WORN[k] ? gear(WORN[k])?.mesh[s + k] : mesh[s + k]) ?? mesh[s + '0'];
// a look with nothing that glows still needs a mesh to draw: one triangle without size
const NOTHING = new T.BufferGeometry();
for (const [k, w] of Object.entries({ position: 3, normal: 3, color: 3, skinIndex: 4, skinWeight: 4 }))
  NOTHING.setAttribute(k, new T.BufferAttribute(new Float32Array(3 * w), w));
NOTHING.userData.keep = 1;
const dress = (look, key, fitting = false) => {
  const on = suits(look),
    // the whole Regalia of the Storm on him: the ring as well
    G = [...SLOTS.map((s) => [piece(s, look[s])[key], suitOf(look, s), look[s]]),
      look.set === 'storm' && [gear('storm')?.mesh.ring[key], 'storm'],
      key !== 'glow' && [arenaRegalia(look.set), null, 2]].filter((q) => q?.[0]),
    U = G.map(([m]) => m.isBufferGeometry ? m : laid(m)),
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
    ['paint', 4, Uint16Array, true],
    ['paint2', 4, Uint16Array, true],
  ]) {
    if (k.startsWith('paint') && !U.some((g) => g.attributes[k])) continue;
    const a = new C(n * w);
    let o = 0;
    U.forEach((g, i) => {
      if (g.attributes[k]) a.set(g.attributes[k].array, o);
      const end = o + g.attributes.position.count * w;
      const nth = k === 'paint2' ? on.indexOf(G[i][1]) : 0;
      if (nth > 0) for (let j = o + 2; j < end; j += w) if (a[j]) a[j] = SUIT[nth];
      o = end;
    });
    out.setAttribute(k, new T.BufferAttribute(a, w, !!norm));
  }
  const I = [];
  // A single draw may include pieces from different suits. Only the
  // close-up needs the per-piece metal finish from the Armoury.
  const finish = fitting ? new Uint8Array(n) : null;
  let o = 0;
  for (let j = 0; j < U.length; j++) {
    const g = U[j];
    if (finish) finish.fill(G[j][2] || 0, o, o + g.attributes.position.count);
    for (const i of g.index.array) I.push(i + o);
    o += g.attributes.position.count;
  }
  out.setIndex(I);
  if (finish) out.setAttribute('finishTier', new T.BufferAttribute(finish, 1));
  if (key === 'main') out.setAttribute('wear', worn(out));
  tailor(out);
  out.userData.keep = 1;
  return out;
};
// Every suit was sculpted on a broader man than the early paintings show. He is made leaner here, under all of them alike, so that any
// piece still meets any other: `lean` is how thick each bone's part of him is, across and through (its length is never touched), and
// `tailor` takes the trunk in, most at the waist. Every joint stays where it was.
const BUILD = { lean: { sh: [0.88, 0.94, 0.9], ua: 0.88, la: 0.9, th: 0.88, sn: 0.9, sk: 0.9, ft: 0.94, head: [0.94, 0.97, 0.94] } },
  TRUNK = ['hips', 'torso', 'front', 'back'].map((k) => BONES[k]);
function tailor(g) {
  const { position: P, skinIndex: I, skinWeight: W } = g.attributes;
  for (let i = 0; i < P.count; i++) {
    let w = 0;
    for (let k = 0; k < 4; k++) if (TRUNK.includes(I.getComponent(i, k))) w += W.getComponent(i, k);
    if (!w) continue;
    const y = P.getY(i),
      // how much of the waist, and how much of the chest, there is at this height
      waist = smooth(0.86, 1.14, y) * (1 - smooth(1.2, 1.52, y));
    P.setX(i, P.getX(i) * (1 - w * (0.05 + 0.07 * waist)));
    P.setZ(i, P.getZ(i) * (1 - w * 0.06 * waist));
  }
}
// How far each point of him stands out from what is round it, 0..1: where hands, straps and blows have rubbed the plates bright. Worked out here
// rather than in the picture, so that it does not crawl over him as he moves
function worn(g) {
  const P = g.attributes.position.array,
    N = g.attributes.normal.array,
    I = g.index.array,
    n = P.length / 3,
    one = new Uint32Array(n), // points in the same place count as one, whichever plate they belong to
    seen = new Map(),
    B = new Float32Array(n * 3),
    sum = new Float32Array(n),
    len = new Float32Array(n),
    out = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.round(P[i * 3] * 2000) * 4e8 + Math.round(P[i * 3 + 1] * 2000) * 2e4 + Math.round(P[i * 3 + 2] * 2000),
      j = seen.get(k) ?? (seen.set(k, i), i);
    one[i] = j;
    for (let a = 0; a < 3; a++) B[j * 3 + a] += N[i * 3 + a];
  }
  for (let i = 0; i < n; i++) {
    const l = Math.hypot(B[i * 3], B[i * 3 + 1], B[i * 3 + 2]) || 1;
    for (let a = 0; a < 3; a++) B[i * 3 + a] /= l;
  }
  const along = (i, j) => {
    const x = P[j * 3] - P[i * 3], y = P[j * 3 + 1] - P[i * 3 + 1], z = P[j * 3 + 2] - P[i * 3 + 2], d = Math.sqrt(x * x + y * y + z * z);
    if (d < 1e-5) return;
    // the slope down to its neighbour; long edges say more than short ones
    sum[i] -= x * B[i * 3] + y * B[i * 3 + 1] + z * B[i * 3 + 2];
    len[i] += d;
  };
  for (let t = 0; t < I.length; t += 3)
    for (let e = 0; e < 3; e++) {
      const i = one[I[t + e]], j = one[I[t + ((e + 1) % 3)]];
      along(i, j);
      along(j, i);
    }
  for (let i = 0; i < n; i++) out[i] = 255 * smooth(0.1, 0.42, sum[one[i]] / (len[one[i]] || 1));
  return new T.BufferAttribute(out, 1, true);
}

const M = new T.Matrix4(),
  X = V(),
  Y = V(),
  Z = V(),
  G = V(),
  G2 = V(),
  H = V(),
  q0 = new T.Quaternion(),
  EU = new T.Euler(0, 0, 0, 'YXZ'),
  RUN_R = V(...ELBOW.R),
  RUN_L = V(...ELBOW.L),
  POLE_R = V(-0.8, -0.62, -0.35),
  POLE_L = V(0.8, -0.62, -0.35),
  // when he is not fighting the elbows point down and back, close to the ribs
  TUCK_R = V(-0.22, -0.8, -0.7),
  TUCK_L = V(0.1, -0.5, -1),
  POLE = V();
// Every clip is one unbroken curve through its poses. How fast a channel passes through each: not at all where it turns back,
// otherwise as fast as the slower side of it allows without overshooting.
export function prepareClip(c) {
  c.forEach((q, i) => {
    q.m = {};
    const A = c[i - 1],
      B = c[i + 1];
    for (const k of PK) {
      const s0 = A ? (q[k] - A[k]) / (q.t - A.t) : 0,
        s1 = B ? (B[k] - q[k]) / (B.t - q.t) : 0;
      q.m[k] = A && B && s0 * s1 > 0 ? Math.sign(s0) * Math.min(2.6 * Math.abs(s0), 2.6 * Math.abs(s1), (Math.abs(s0) + Math.abs(s1)) * 0.7) : 0;
    }
  });
  return c;
}
for (const clip of Object.values(CLIPS)) prepareClip(clip);

// A live character swaps in a finished model on arrival. A portrait is
// drawn only once, so its owner also needs to know when to redraw it.
export function pendingOutfit(look, sword) {
  const keys = new Set([PAINTED[sword], ...SLOTS.map((s) => suitOf(look, s))]);
  const missing = [...keys].filter((key) => key && !gear(key));
  return missing.length ? Promise.all(missing.map(fetchGear)) : null;
}

export class Hero extends Limbs {
  constructor(scene, fitting = false, job = 'gladiator') {
    super();
    const archer = this.archer = job === 'huntsman';
    this.penitent = job === 'penitent';
    this.fitting = fitting;
    this.root = new T.Group();
    this.body = new T.Group();
    this.root.add(this.body);
    scene.add(this.root);
    const cut = engraving(),
      mat = (this.mat = paints(charMat(RIM, RIM_K, { cut, trim: LOOKS[1].trim, vein: 0, mail: 330 }))),
      // the sword has its own material, so nothing switches between skinned and plain shaders; it flashes and glows with the body
      blade = (this.bladeMat = paints(charMat(RIM, RIM_K, { cut, trim: LOOKS[1].trim, vein: 0, hone: 0.34 }))),
      silhouette = () => {
        const m = new T.MeshBasicMaterial({ color: 0x9a7be0, depthFunc: T.GreaterDepth, depthWrite: false, side: T.DoubleSide });
        m.onBeforeCompile = (s) => {
          s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', 'if(vFP.y<.55) discard;')
            // an outline and a few threads of him, not a hole in whoever is in the way
            .replace('#include <opaque_fragment>', `#include <opaque_fragment>
              #ifdef USE_SKINNING
                float edge = 1. - abs(normalize(vSil).z);
                if (edge < .62 && mod(gl_FragCoord.x + gl_FragCoord.y, 5.) > 1.) discard;
                gl_FragColor.rgb *= .45 + 1.1 * edge;
              #else
                if (mod(gl_FragCoord.x + gl_FragCoord.y, 3.) > 1.) discard;
              #endif`)
            .replace('void main() {', 'varying vec3 vSil;\nvoid main() {');
          s.vertexShader = s.vertexShader
            .replace('void main() {', 'varying vec3 vSil;\nvoid main() {')
            .replace('#include <project_vertex>', `#include <project_vertex>
              #ifdef USE_SKINNING
                vSil = transformedNormal;
              #else
                vSil = vec3(0.);
              #endif`);
        };
        return m;
      };
    for (const k of ['uFlash', 'uFlashC', 'uRim', 'uWet']) blade.userData.u[k] = mat.userData.u[k];
    blade.userData.u.uCoat.value = 1;
    this.wet = mat.userData.u.uWet;
    const iron = (this.linkMat = charMat(RIM, 0.05));
    for (const k of ['uFlash', 'uFlashC']) iron.userData.u[k] = mat.userData.u[k];
    this.sil = silhouette();
    this.bladeSil = silhouette();
    this.gems = glowMat(1.5);

    // drawn after the world, with a flat silhouette wherever something hides it. The plain figure also casts the shadow.
    const sk = this.bones(this.body, BONES, FRAMES),
      skin = (m, order) => {
        const s = new T.SkinnedMesh(new T.BufferGeometry(), m);
        s.bind(sk, new T.Matrix4());
        s.frustumCulled = false;
        s.renderOrder = order;
        this.body.add(s);
        return s;
      };
    if (!archer && !this.penitent) for (const [k, l] of Object.entries(BUILD.lean)) for (const n of this.j[k] ? [k] : [k + 'R', k + 'L']) this.j[n].scale.set(...(l.length ? l : [l, 1, l]));
    const far = skin(this.sil, 1);
    far.castShadow = true;
    this.skins = { far, body: skin(mat, 2), glow: skin(this.gems, 2) };
    if (archer || this.penitent) this.skins.glow.geometry = NOTHING; // warm-up draws even hidden effects
    far.userData.sil = 1;

    this.cape = new Cape(scene, rags(charMat(RIM, 0.07)), archer ? { len: .85, wide: .35, flare: .32, torn: 1 } : { len: 0.98, wide: 0.42, flare: 0.44, torn: 1 });
    // it hangs on the mantle's mesh, which stands still in the world, so that they are always shown together
    this.waist = new Waistcloth(charMat(RIM, 0.07), this.j, Object.fromEntries(Object.entries(BONES).map(([k, i]) => [k, FRAMES[i].o])));
    for (const cloth of [this.cape, this.waist]) cloth.m.material.userData.u.uWet = this.wet; // one tide for all of him
    this.cape.m.add(this.waist.m);
    this.gale = 0;
    this.wear({});
    this.root.scale.setScalar(SCALE);
    this.sword = new T.Group();
    this.torso.add(this.sword);
    this.setSword(0, 0);
    this.pose = { ...REST };
    this.from = { ...REST, m: {} };
    // the same pose on springs, for whenever no clip is playing
    this.loose = Object.fromEntries(PK.map((k) => [k, { x: REST[k], v: 0 }]));
    this.feet = new Feet();
    this.home = [
      [0.2, 0],
      [-0.2, 0],
    ];
    this.yaw = { x: 0, v: 0 }; // which way he is seen to face, a breath behind `face`
    this.mo = {}; // the captured pose of this moment
    this.about = null; // turning right round: { u how far through, y0 the way he faced, by how far he has to turn }
    this.clip = null;
    this.ct = 0;
    this.cd = 1;
    this.ph = 0;
    this.face = 0;
    this.spin = 0;
    this.lift = 0;
    this.tumble = 0;
    this.over = { x: 0, v: 0 }; // how far over he really is: a roll cut short is still rolled to its end
    this.b = V();
    this.t = V();
    this.wide = 0;
    this.go = 0;
    this.vx = this.vz = 0;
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
  // Each visible slot uses a mesh index. The full set also controls dye and the Storm ring.
  wear(look) {
    const key = SLOTS.map((s) => look[s] ?? 0).join('') + (look.set || '');
    if (key === this.worn && !this.retryOutfit) return;
    this.worn = key;
    this.retryOutfit = false;
    if (this.archer || this.penitent) return this.applyLook(look);
    // Each suit can finish independently. An old request cannot change a newer outfit.
    for (const suit of new Set(SLOTS.map(s => suitOf(look, s)))) {
      if (suit && !gear(suit)) fetchGear(suit).then(() => {
        if (this.worn === key) this.applyLook(look);
      }, (error) => {
        // A later visit to Inspect can retry this exact outfit.
        if (this.worn === key) this.retryOutfit = true;
        console.warn(error);
      });
    }
    this.applyLook(look);
  }
  applyLook(look) {
    if (this.penitent) return fitVestments(this, look);
    if (this.archer) return fitFalconer(this, look);
    const S = this.skins,
      body = dress(look, 'main', this.fitting),
      low = dress(look, 'low'),
      glow = dress(look, 'glow'),
      dye = regalia(look.set),
      L = dye || LOOKS[look.chest ?? 0],
      u = this.mat.userData.u;
    for (const s of Object.values(S)) if (s.geometry !== NOTHING) s.geometry.dispose();
    S.body.geometry = body;
    S.far.geometry = low;
    S.glow.geometry = glow;
    S.glow.visible = glow !== NOTHING;
    u.uTrim.value.set(dye?.trim ?? LOOKS[Math.max(look.helm ?? 0, look.chest ?? 0, 1)].trim);
    suits(look).forEach((k, i) => (u[PAINTINGS[i]].value = gear(k).art));
    // the broken ends of the shackles
    for (const c of this.trails ?? []) {
      c.removeFromParent();
      c.dispose(); // instance buffer only, shared link geometry stays cached
    }
    const { link, trails } = gear(suitOf(look, 'boots'))?.mesh ?? {};
    this.trails = (trails ?? []).map(([bone, at]) => new Trail(unpack(link), this.chrome ?? this.linkMat, this.j[bone], at));
    if (trails) this.root.add(...this.trails);
    u.uVein.value.set(L.vein).multiplyScalar(1.6);
    // The Butcher's boots include raised copper rims on both thighs.
    this.waist.fitThighs(suitOf(look, 'boots') === 'butcher' && gear('butcher') ? 0.015 : 0);
    this.waist.cover(L.cloth ?? 'all');
    this.cape.m.visible = !!L.cape;
    this.cape.m.geometry.setDrawRange(0, L.bare ? 0 : Infinity); // the waistcloth hangs from the same mesh and stays
    this.cape.hang(L.hang);
    if (L.cape) for (const cloth of [this.cape, this.waist]) cloth.dye(L.cape);
  }
  setSword(base, rarity) {
    if (this.penitent) return equipBell(this, base, rarity);
    if (this.archer) return equipBow(this, base, rarity);
    const g = swordGeo(base, rarity),
      key = (this.held = base + '_' + rarity);
    // one that has to be fetched first: a plain one until then
    if (PAINTED[base] && !gear(PAINTED[base])) fetchGear(PAINTED[base]).then(() => this.held === key && this.setSword(base, rarity), console.warn);
    this.sword.clear();
    if (g.art) this.bladeMat.userData.u.uArt.value = g.art;
    this.hung = (g.hang ?? []).map(([geo, at]) => new Pendant(geo, this.chrome ?? this.bladeMat, at));
    const b = new T.Mesh(g.s, this.chrome ?? this.bladeMat),
      e = new T.Mesh(g.g, (this.edgeMat ??= glowMat())),
      far = new T.Mesh(g.o, this.bladeSil);
    b.castShadow = true;
    b.renderOrder = e.renderOrder = 2;
    far.renderOrder = 1;
    far.userData.sil = 1;
    b.add(far);
    this.sword.add(b, e, ...this.hung);
    this.edge = FLAME[rarity];
    this.smoke = rarity > 0;
    this.bladeMat.userData.u.uVein.value.set(EDGE[rarity]).multiplyScalar(1.5);
  }
  play(name, dur) {
    this.bowAction = null;
    const c = (this.clip = CLIPS[name]),
      F = this.from;
    this.cname = name;
    this.ct = 0;
    this.cd = dur;
    for (const k of PK) F[k] = this.pose[k];
    F.t = 0;
    // wind up by the shorter way round, starting at whatever speed everything already has
    F.a = c[0].a + angDiff(c[0].a, F.a);
    const span = Math.min(dur, 1);
    for (const k of PK) {
      const most = 2 * Math.abs(c[0][k] - F[k]) + 0.12;
      F.m[k] = clamp(this.loose[k].v * span * c[0].t, -most, most) / c[0].t;
    }
  }
  stop() {
    this.clip = null;
    this.bowAction = null;
  }
  drawBow(action) {
    this.clip = null;
    this.cname = 'bow';
    this.bowAction = action;
    this.ct = 0;
    this.cd = action.dur;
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
  // 0..1: how far the black has run down him (js/stain.js)
  soak(k) {
    this.mat.userData.u.uWet.value = k;
  }
  // somewhere under the edge of a plate, for oil to hang from: writes where that is now into a vector
  seep() {
    const m = this.skins.body,
      g = m.geometry;
    if (this.under?.of !== g) {
      const P = g.attributes.position,
        N = g.attributes.normal,
        at = [];
      for (let i = 0; P && i < P.count; i++) if (N.getY(i) < -0.45 && P.getY(i) > 0.5 && P.getY(i) < 2) at.push(i);
      this.under = { of: g, at };
    }
    const { at } = this.under,
      i = at[(Math.random() * at.length) | 0];
    if (i === undefined) return null;
    return (v) => (m.geometry === g ? m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld) : v.setFromMatrixPosition(this.torso.matrixWorld));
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
    if (B.t <= A.t || f >= B.t) return B[k];
    const w = B.t - A.t,
      u = (f - A.t) / w,
      v = 1 - u;
    return (1 + 2 * u) * v * v * A[k] + u * v * v * w * A.m[k] + u * u * (3 - 2 * u) * B[k] - u * u * v * w * B.m[k];
  }
  update(dt, t, spd, run) {
    // spd 0..1; run = local move direction {x,z}
    const P = this.pose,
      s = this.s,
      f = this.clip ? clamp((this.ct + dt) / Math.min(this.cd, 1), 0, 1) : 0; // the whirl is held for as long as he likes
    let ahead;
    const L = this.loose;
    if (this.clip) {
      this.ct += dt;
      for (const k of PK) {
        P[k] = this.key(k, f);
        if (dt > 1e-4) L[k].v = clamp((P[k] - L[k].x) / dt, -60, 60);
        L[k].x = P[k];
      }
      ahead = this.key('tw', Math.min(1, f + 0.09)); // the hips lead
      if (this.ct > this.cd) this.clip = null;
    } else {
      const want = lerp(REST.a, RUN.a, spd),
        off = angDiff(L.a.x, want),
        over = smooth(0.5, 1.5, Math.abs(off)); // bring the blade home over the top rather than through his own knees
      for (const k of PK) {
        const to = k === 'a' ? L.a.x + off : lerp(REST[k], RUN[k], spd);
        P[k] = glide(L[k], k === 'p' ? lerp(to, 1.25, over) : to, k === 'cr' || k === 'ln' ? 12 : k === 'a' ? 10 : 11, dt);
      }
      ahead = P.tw;
    }
    const O = this.over;
    if (this.tumble) {
      if (dt > 1e-4) O.v = clamp((this.tumble - O.x) / dt, 0, 30);
      O.x = this.tumble;
    } else if (O.x > 0 && (glide(O, TAU, 24, dt), O.x > TAU - 0.03)) O.x = O.v = 0;
    const over = O.x;
    const act = this.clip || this.bowAction ? 1 : 0,
      idle = (1 - spd) * (1 - this.wide);
    this.wide = glide((this.s.wide ??= { x: 0, v: 0 }), act, act ? 22 : 12, dt);

    // the gait is timed by the ground really covered, so planted feet stay planted
    const X0 = this.root.position.x - this.px,
      Z0 = this.root.position.z - this.pz,
      size = this.root.scale.x,
      jump = Math.hypot(X0, Z0) > 1.5,
      v = jump ? 0 : dt > 1e-4 ? Math.min(9, Math.hypot(X0, Z0) / dt / SCALE) : this.go;
    // he is turned at once, and seen to turn
    if (jump) this.yaw.x = this.face;
    this.yaw.x = this.face + angDiff(this.face, this.yaw.x);
    const goal = this.face + (run ? Math.atan2(run.x, run.z) : 0);
    let A = this.about;
    if (!A && !act && !over && !jump && spd > 0.55 && Math.abs(angDiff(this.yaw.x, goal)) > 2.4) A = this.about = { u: 0, y0: this.yaw.x, by: 0 };
    if (A) {
      // always by his right, the way the blade is not
      A.by = -((((A.y0 - goal) % TAU) + TAU) % TAU);
      A.u += dt / TURNING;
      if (act || over || jump || spd < 0.3 || A.u >= 1 || A.by > -2 || A.by < -4.3) A = this.about = null;
    }
    if (A) {
      const y = A.y0 + (row(TURN.yaw, A.u) / -Math.PI) * -A.by;
      if (dt > 1e-4) this.yaw.v = clamp((y - this.yaw.x - TAU * Math.round((y - this.yaw.x) / TAU)) / dt, -14, 14);
      this.yaw.x = y;
    } else glide(this.yaw, this.face, act ? 42 : 30, dt);
    const round = A ? smooth(0, 0.2, A.u) * (1 - smooth(0.76, 1, A.u)) : 0;
    this.root.rotation.y = this.yaw.x + this.spin;
    if (dt > 1e-4) {
      this.vx = jump ? 0 : damp(this.vx, X0 / dt, 24, dt);
      this.vz = jump ? 0 : damp(this.vz, Z0 / dt, 24, dt);
    }
    this.px = this.root.position.x;
    this.pz = this.root.position.z;
    this.go = damp(this.go, v, 12, dt);
    const rate = (6 + spd * 6.6 + Math.max(0, this.go - 5.3) * 0.9) * (spd > 0.05 ? 1 : 0);
    // from a standstill the foot that is further back steps first
    if (!rate && !(s.gait?.x > 0.004)) this.ph = this.feet.f[1].lz <= this.feet.f[0].lz ? 0 : Math.PI;
    this.ph = (this.ph + dt * rate) % TAU;
    const c = this.ph / TAU,
      STANCE = STEP.stance,
      beat = Math.cos(TAU * (c - 0.18)), // +1 as he stands on the left foot
      two = Math.cos(TAU * 2 * (c - 0.18)),
      swing = Math.cos(TAU * c); // +1 with the left foot forward
    const slow = Math.sin(t * 0.62),
      br = Math.sin(t * 1.9);
    this.breath = br * 0.012 * (1 - spd * 0.6);

    // turning at a run banks him into the corner
    const turn = dt > 1e-4 ? clamp(angDiff(this.lastFace, this.yaw.x) / dt, -9, 9) : 0,
      whip = dt > 1e-4 ? clamp((P.a - this.lastA) / dt, -30, 30) : 0;
    this.lastFace = this.yaw.x;
    this.lastA = P.a;
    // what the captured run, or the turn, would have him do now, and how much of it he does
    const mo = this.mo,
      g = clamp(glide((s.gait ??= { x: 0, v: 0 }), act || over ? 0 : spd, act ? 24 : 20, dt), 0, 1);
    for (const [q, v] of GAITS) {
      mo[q] = wave(v, c);
      if (round && TURN[q]) mo[q] = lerp(mo[q], row(TURN[q], A.u), round);
    }
    const k = act ? 900 : 190,
      cc = act ? 44 : 15;
    // soft weight, stiffer in a swing; the overshoot when he stops running is the settle
    spring(s.push, 0, 210, 17, dt);
    spring(s.side, 0, 210, 17, dt);
    spring(s.nod, 0, 260, 17, dt);
    spring(s.lean, P.ln, k, cc, dt);
    spring(s.roll, P.sd - clamp(turn * spd * 0.045, -0.24, 0.24) * (1 - round), act ? 300 : 110, act ? 24 : 15, dt);
    spring(s.yaw, P.tw, act ? 1500 : 200, act ? 58 : 20, dt);
    spring(s.drag, act ? clamp(whip * 0.012, -0.24, 0.24) : 0, 260, 20, dt); // the sword's weight pulls the shoulders after it
    spring(s.hx, P.hx + slow * 0.03 * idle + beat * 0.03 * spd, 420, 34, dt);
    spring(s.hz, P.hz, 420, 34, dt);
    // low enough for both feet to reach the ground they stand on
    const reach = Math.sqrt(Math.max(0.25, 0.945 ** 2 - this.feet.need ** 2)) + SIZE.ankle + 0.05 + spd * 0.05;
    spring(s.hip, Math.min(SIZE.hip - P.cr - this.wide * 0.05, reach) + br * 0.006 * idle, act ? 700 : 240, act ? 46 : 19, dt);
    const hy = clamp(s.hip.x, 0.3, SIZE.hip + 0.08) + (mo.hy - GAIT.hy[0]) * g,
      hipYaw = ahead * 0.42 - swing * 0.24 * spd + slow * 0.05 * idle;
    this.hips.position.set(s.hx.x, hy, s.hz.x);
    this.hips.rotation.set(s.lean.x * 0.22 + s.push.x * 0.3, hipYaw, beat * 0.075 * spd - slow * 0.035 * idle + s.side.x * 0.3, 'YXZ');
    this.hips.quaternion.slerp(q0.setFromEuler(EU.set(mo.hP + s.push.x * 0.3, mo.hY, mo.hR + (s.roll.x + s.side.x) * 0.3)), g);
    this.body.position.set(0, this.lift + 0.62 - 0.62 * Math.cos(over), -0.62 * Math.sin(over));
    this.body.rotation.x = over;
    const chest = s.yaw.x + s.drag.x + swing * 0.2 * spd;
    this.torso.rotation.set(
      s.lean.x * 0.82 + s.push.x + br * 0.014 * idle + two * 0.03 * spd,
      chest - hipYaw,
      s.roll.x + s.side.x + slow * 0.05 * idle - beat * 0.05 * spd,
      'YXZ',
    );
    this.torso.quaternion.slerp(q0.setFromEuler(EU.set(mo.tP + s.push.x, mo.tY + s.drag.x, mo.tR + (s.roll.x + s.side.x) * 0.7)), g);
    // the head keeps looking where he is going, a moment late
    const look = idle * (0.3 * smooth(0.35, 0.9, Math.sin(t * 0.41)) - 0.24 * smooth(0.45, 0.95, Math.sin(t * 0.29 + 2)));
    spring(s.head, -chest * 0.8 + look, 150, 21, dt);
    this.head.rotation.set(
      -s.lean.x * 0.72 + s.nod.x - s.push.x * 0.4 - two * 0.02 * spd - br * 0.01 * idle,
      s.head.x,
      -(s.roll.x + s.side.x) * 0.6,
      'YXZ',
    );
    this.head.quaternion.slerp(q0.setFromEuler(EU.set(mo.nP + s.nod.x - s.push.x * 0.4, mo.nY, mo.nR - (s.roll.x + s.side.x) * 0.6)), g);

    if (this.penitent) poseBell(this, dt, t, spd, over);
    else if (this.archer) poseBow(this, dt, t, spd, over);
    else {
      // blade frame
      const own = (q) => P[q] + (mo[q] - RUN[q]) * g,
        ya = own('a'),
        pp = own('p') + (act ? 0 : br * 0.012 * idle - s.push.x * 0.4),
        ca = Math.cos(ya),
        sa = Math.sin(ya),
        cp = Math.cos(pp),
        sp = Math.sin(pp),
        cr = Math.cos(own('r')),
        sr = Math.sin(own('r'));
      Y.set(sa * cp, sp, ca * cp);
      X.set(ca * cr - sa * sp * sr, cp * sr, -sa * cr - ca * sp * sr).normalize();
      if (round) {
        Y.lerp(H.set(row(TURN.byx, A.u), row(TURN.byy, A.u), row(TURN.byz, A.u)), round * g).normalize();
        X.lerp(H.set(row(TURN.bxx, A.u), row(TURN.bxy, A.u), row(TURN.bxz, A.u)), round * g);
        X.addScaledVector(Y, -X.dot(Y)).normalize();
      }
      Z.crossVectors(X, Y);
      this.sword.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z));
      this.sword.position.set(
        lerp(sa * P.rc * cp, own('px'), P.rs),
        lerp(0.36 + sp * P.rc * 0.8, own('py') + this.breath, P.rs),
        lerp(ca * P.rc * cp + 0.1, own('pz'), P.rs),
      );
      // never further from his shoulder than his arm is long
      H.copy(this.sword.position).addScaledVector(Y, -0.12).sub(this.sh.R);
      const far = H.length(),
        most = (SIZE.arm + SIZE.fore + SIZE.palm * 0.6);
      if (far > most) this.sword.position.addScaledVector(H, most / far - 1);
      this.arm('R', G.copy(this.sword.position).addScaledVector(Y, -0.12), G, 1, POLE.lerpVectors(TUCK_R, POLE_R, this.wide).lerp(RUN_R, g), Y);
      // the free hand pumps against the leading leg
      const pump = -swing * spd;
      H.set(
        0.385 + this.wide * 0.01 - Math.max(0, pump) * 0.1,
        lerp(-0.212, -0.03, this.wide) + spd * 0.2 + pump * 0.13 + this.breath,
        0.05 + spd * 0.05 + pump * 0.33 - this.wide * 0.05,
      );
      this.arm('L', G.copy(this.sword.position).addScaledVector(Y, lerp(-0.5, mo.lo, g)), G2.copy(H), P.lh, POLE.lerpVectors(TUCK_L, POLE_L, Math.max(this.wide, P.lh)).lerp(RUN_L, g), Y);
    }

    // Feet: planted in the world, and lifted by his stride, by a new stance, or because he has turned too far over them. In the air
    // or spinning they go with him.
    const lead = !this.clip ? 1 : (LEAD[this.cname] ?? 1),
      air = clamp(this.lift, 0, 1),
      whirl = act && this.cname === 'spin',
      loose = this.lift > 0.02 || over > 0.02 || whirl,
      gait = act ? 0 : spd,
      w = 0.215 + this.wide * 0.035;
    for (let i = 0; i < 2; i++) {
      const sd = i ? -1 : 1;
      this.home[i][0] = lerp(sd * w, STEP.side[i], g);
      this.home[i][1] = lerp(sd * (0.085 + this.wide * 0.2) * lead, 0, g);
    }
    const F = this.feet.update(
      {
        dt,
        x: this.root.position.x,
        z: this.root.position.z,
        yaw: this.yaw.x + this.spin,
        k: size,
        vx: this.vx,
        vz: this.vz,
        c,
        stance: STANCE,
        step: STEP,
        period: TAU / Math.max(rate, 5),
        go: gait,
        lift: 0.36,
        loose,
        quick: act,
        slack: act ? 0.1 : 0.07,
      },
      this.home,
    );
    const step = whirl ? 0.13 * (1 - spd) : 0; // he walks the whirl around
    let fore = 0,
      aft = 0;
    for (let i = 0; i < 2; i++) {
      const sd = i ? -1 : 1,
        f = F[i];
      H.set(f.lx, SIZE.ankle + f.y + step * Math.max(0, sd * Math.sin(this.spin)) + air * 0.26 * (i ? 0.4 : 1.6), f.lz);
      const phi = this.leg(i ? 'R' : 'L', sd, H, f.pitch + air * 0.7, (STEP.toes[i] - sd * 0.16) * g);
      fore = Math.max(fore, phi);
      aft = Math.max(aft, -phi);
    }
    // the hanging cloth rides ahead of the thighs
    const fl = Math.sin(t * 9) * 0.06 * spd;
    this.j.front.rotation.x = -Math.max(fore * 0.72, spring(s.front, fore * 0.9 - spd * 0.05, 230, 15, dt)) + fl;
    this.j.back.rotation.x = Math.max(aft * 0.6, spring(s.back, aft * 0.7 + spd * 0.22, 200, 14, dt)) + fl;

    this.root.updateMatrixWorld(true);
    for (const h of this.hung) h.swing(dt);
    for (const c of this.trails) c.update(dt, this.root);
    if (this.cape.m.visible) {
      // the gust of a blow, from when the blade comes round until it has stopped
      const G0 = GUST[this.cname],
        u = this.clip && G0 ? this.ct / this.cd : 2,
        blows = G0 && u > G0[0] && u < G0[1] ? G0[2] : 0;
      this.gale = damp(this.gale, blows, blows ? 16 : 5, dt);
      this.cape.update(dt, this.torso, this.root, spd * 5, this.gale);
      this.waist.update(dt, this.root, spd * 5, this.gale * 0.8);
    }
    this.b.set(0, this.penitent ? -.52 : .45, 0).applyMatrix4(this.sword.matrixWorld);
    this.t.set(0, this.penitent ? -.94 : this.archer ? 1.02 : 2.4, 0).applyMatrix4(this.sword.matrixWorld);
  }
}
