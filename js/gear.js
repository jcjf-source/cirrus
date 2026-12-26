// What the gladiator carries and wears that was sculpted to a painting of its own (tools/gear.mjs): fetching it, laying the painting on, and
// whatever hangs from it. Everything else he has is in js/sword.js and js/hero.js.
import { T } from './gfx.js';
import { unpack } from './mesh.js';
import { sheet } from './painted.js';

const FETCH = {
  bellringer: () => import('./mesh/blade_bellringer.js'),
  condemned: () => import('./mesh/condemned.js'),
  answer: () => import('./mesh/blade_answer.js'),
  headsman: () => import('./mesh/blade_headsman.js'),
  moonhook: () => import('./mesh/blade_moonhook.js'),
  storm: () => import('./mesh/storm.js'),
  vigil: () => import('./mesh/vigil.js'),
  butcher: () => import('./mesh/butcher.js'),
};
const got = {},
  asked = {};
export const gear = (k) => got[k]; // { mesh, art } once it is here
export const fetchGear = (k) =>
  (asked[k] ??= Promise.all([FETCH[k](), sheet(`art/gear/${k}.webp`)]).then(
    ([m, art]) => (got[k] = { mesh: m.default, art }),
    (e) => {
      delete asked[k]; // so that it can be asked for again
      throw e;
    },
  ));
// resolves once all of it is here, for whoever wants to draw it only once
export const allGear = () => Promise.all(Object.keys(FETCH).map(fetchGear));

// geometry with the second half of where its painting lies
export function laid(o) {
  const g = unpack(o);
  if (o.t2 && !g.attributes.paint2) g.setAttribute('paint2', new T.BufferAttribute(new Uint16Array(Uint8Array.from(atob(o.t2), (c) => c.charCodeAt(0)).buffer), 4, true));
  return g;
}

// For charMat with armour. paint: where it lies in the painting seen from the front, and from the side. paint2: seen from behind, whether
// anyone painted it at all, and how much it shines. Whatever has neither looks as it always did.
// SUIT: what paint2.z says of the second, third and fourth painting he has on. Whatever has more is on the first
export const SUIT = [0, 0.6, 0.57, 0.54].map((z) => Math.round(z * 65535)),
  PAINTINGS = ['uArt', 'uArt2', 'uArt3', 'uArt4'];
let blank;
export function paints(mat) {
  const base = mat.onBeforeCompile,
    u = mat.userData.u;
  u.uArt = { value: (blank ??= new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1)) };
  for (const k of PAINTINGS.slice(1)) u[k] = { value: blank }; // for whoever wears pieces of several suits
  blank.needsUpdate = true;
  mat.onBeforeCompile = (s) => {
    base(s);
    s.vertexShader =
      'attribute vec4 paint, paint2; varying vec4 vArt, vArt2; varying vec3 vFace;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvArt=paint; vArt2=paint2; vFace=normal;');
    s.fragmentShader =
      'varying vec4 vArt, vArt2; varying vec3 vFace; uniform sampler2D uArt, uArt2, uArt3, uArt4;\n' +
      'vec3 suit(vec2 at){ return vArt2.z>.65?texture2D(uArt,at).rgb:vArt2.z>.585?texture2D(uArt2,at).rgb:vArt2.z>.555?texture2D(uArt3,at).rgb:texture2D(uArt4,at).rgb; }\n' +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `float laid=step(.5,vArt2.z), gilt=0., dull=0.; vec3 skin=vec3(0.);
          if(laid>.5){ vec3 n=normalize(vFace), w=abs(n); w*=w*w; w+=1e-4;
            vec2 lie=n.z>0.?vArt.xy:vArt2.xy; float turned=w.x/(w.x+w.z);
            skin=mix(suit(lie),suit(vArt.zw),turned);
            float high=dot(skin,vec3(.3,.59,.11)); gilt=smoothstep(.5,.75,(skin.r-skin.b)/max(skin.r,.001))*smoothstep(.03,.13,high); dull=1.-smoothstep(.006,.05,high);
            diffuseColor.rgb=skin; plate=0.; mail=0.; }
          #include <roughnessmap_fragment>`,
        )
        // no hammer marks but the painter's
        .replace('#include <normal_fragment_begin>', 'gH*=1.-.9*laid;\n#include <normal_fragment_begin>')
        // the painter has put in the shine already: it only answers to the light a little more than stone would
        .replace(
          '#include <lights_physical_fragment>',
          `if(laid>.5){ diffuseColor.rgb=skin*mix(vec3(1.36,1.5,1.72),vec3(1.62,1.62,1.62),gilt); metalnessFactor=mix(mix(.22,.5,gilt),.9,vArt2.w)*(1.-dull); roughnessFactor=mix(mix(.46,.38,gilt),.85,dull)+.1*gP; }
          #include <lights_physical_fragment>`,
        )
        // and the edges are lit in the painting
        .replace('outgoingLight+=uRim*', 'outgoingLight+=uRim*(1.-.75*laid)*')
        .replace('#include <opaque_fragment>', 'outgoingLight+=laid*skin*skin*vec3(.3,.34,.4);\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'plate-art';
  return mat;
}

/* ---------- things on chains ---------- */
const LINKS = 13,
  STEP = 0.0224, // from one link to the next, before he is scaled
  ROLL = [0, Math.PI / 2].map((a) => new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), a)),
  ALONG = new T.Vector3(1, 0, 0);
// A broken length of chain that is dragged along the ground after him. It belongs to his root, so it is shown wherever he is
export class Trail extends T.InstancedMesh {
  constructor(geo, mat, bone, at) {
    super(geo, mat, LINKS);
    this.bone = bone;
    this.at = new T.Vector3().fromArray(at);
    this.p = Array.from({ length: LINKS + 1 }, () => new T.Vector3());
    this.o = this.p.map((v) => v.clone());
    this.live = false;
    this.frustumCulled = false;
    this.renderOrder = 2;
  }
  // after the matrices of whatever carries it are up to date
  update(dt, root) {
    const { p, o } = this,
      k = root.scale.x,
      step = STEP * k,
      ground = root.position.y + 0.012;
    A.copy(this.at).applyMatrix4(this.bone.matrixWorld);
    if (!this.live || A.distanceToSquared(p[0]) > 1.5) {
      // straight down, and what is left over behind him
      B.set(0, 0, -1).applyQuaternion(root.quaternion);
      p.forEach((v, i) => {
        const l = i * step,
          d = Math.max(0, A.y - ground);
        v.copy(A).addScaledVector(DOWN, Math.min(l, d)).addScaledVector(B, Math.max(0, l - d));
        o[i].copy(v);
      });
      this.live = true;
    }
    const n = Math.min(4, Math.ceil(dt / 0.009)),
      h = dt / (n || 1);
    for (let s = 0; s < n; s++) {
      for (let i = 1; i <= LINKS; i++) {
        const on = p[i].y < ground + 0.004;
        K.copy(p[i]).sub(o[i]).multiplyScalar(Math.exp(-(on ? 22 : 2.2) * h));
        o[i].copy(p[i]);
        p[i].add(K);
        p[i].y -= 14 * h * h;
      }
      p[0].lerp(A, 1 / (n - s));
      for (let e = 0; e < 6; e++)
        for (let i = 1; i <= LINKS; i++) {
          K.copy(p[i]).sub(p[i - 1]);
          const l = K.length() || 1e-6,
            w = (l - step) / l;
          if (i > 1) p[i - 1].addScaledVector(K, w * 0.4);
          p[i].addScaledVector(K, i > 1 ? -w * 0.6 : -w);
          if (p[i].y < ground) p[i].y = ground;
        }
    }
    // however long a frame took, no link is ever seen to stretch
    for (let i = 1; i <= LINKS; i++) {
      K.copy(p[i]).sub(p[i - 1]);
      if (K.length() > step * 1.1) p[i].copy(p[i - 1]).add(K.setLength(step * 1.1));
    }
    M.copy(root.matrixWorld).invert();
    for (let i = 0; i < LINKS; i++) {
      Q.setFromUnitVectors(ALONG, K.copy(p[i + 1]).sub(p[i]).normalize()).multiply(ROLL[i % 2]);
      this.setMatrixAt(i, N.compose(B.copy(p[i]).add(p[i + 1]).multiplyScalar(0.5), Q, K.setScalar(k)).premultiply(M));
    }
    this.instanceMatrix.needsUpdate = true;
  }
}
const DOWN = new T.Vector3(0, -1, 0),
  A = new T.Vector3(),
  B = new T.Vector3(),
  K = new T.Vector3(),
  Q = new T.Quaternion(),
  R = new T.Quaternion(),
  M = new T.Matrix4(),
  N = new T.Matrix4();
// Swings from a place on whatever carries it. Its own place in the scene stays as it was painted, so a copy of it hangs straight
export class Pendant extends T.Mesh {
  constructor(geo, mat, at, long = 0.17) {
    super(geo, mat);
    this.position.fromArray(at);
    this.long = long;
    this.tip = new T.Vector3();
    this.v = new T.Vector3();
    this.now = new T.Matrix4();
    this.live = false;
    this.renderOrder = 2;
    this.onBeforeRender = () => this.live && this.matrixWorld.copy(this.now);
  }
  // a copy, for a portrait, is a plain thing that does not swing
  clone() {
    return new T.Mesh().copy(this);
  }
  // after the matrices of whatever carries it are up to date
  swing(dt) {
    const P = this.parent.matrixWorld;
    P.decompose(A, Q, K);
    A.copy(this.position).applyMatrix4(P);
    const l = this.long * K.x;
    if (!this.live || A.distanceToSquared(this.tip) > 1.5) {
      this.tip.copy(A).addScaledVector(DOWN, l);
      this.v.set(0, 0, 0);
      this.live = true;
    } else if (dt > 1e-4) {
      const n = Math.ceil(dt / 0.009),
        h = dt / n;
      for (let i = 0; i < n; i++) {
        this.v.y -= 15 * h;
        this.v.multiplyScalar(Math.exp(-2.4 * h));
        B.copy(this.tip).addScaledVector(this.v, h).sub(A).setLength(l).add(A);
        this.v.copy(B).sub(this.tip).divideScalar(h).clampLength(0, 14);
        this.tip.copy(B);
      }
    }
    B.copy(this.tip).sub(A).normalize();
    // from the way it was painted, by the shortest turn
    R.setFromUnitVectors(K.copy(DOWN).applyQuaternion(Q), B).multiply(Q);
    this.now.compose(A, R, B.setFromMatrixScale(P));
  }
}
