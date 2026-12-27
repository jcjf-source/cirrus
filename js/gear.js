// What the gladiator carries and wears that was sculpted to a painting of its own (tools/gear.mjs): fetching it, laying the painting on, and
// whatever hangs from it. Everything else he has is in js/sword.js and js/hero.js.
import { T } from './gfx.js';
import { unpack } from './mesh.js';
import { sheet } from './painted.js';

const FETCH = {
  bellringer: () => import('./mesh/blade_bellringer.js'),
  pit: () => import('./mesh/pit.js'),
  duskborn: () => import('./mesh/duskborn.js'),
  sovereign: () => import('./mesh/sovereign.js'),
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
// The oil that wells up out of his armour (js/stain.js). It comes from under the plates: visor, collar, breast, belt and knees. From each it
// hangs in fingers that lengthen and draw back, never quite as anything wet should, and what he stands in climbs his boots. How thick it lies, 0..1.
const OOZE = `
float lot(float i){ return fract(sin(i*127.1)*43758.5453); }
float reach(float x,float k){ float i=floor(x), f=x-i; f=f*f*(3.-2.*f); float a=lot(i+k), b=lot(i+1.+k); return mix(a,b,f)+.22*mix(sin(oozeT*.5+a*40.),sin(oozeT*.5+b*40.),f); }
// one run: a thread that ends in a heavy bead
float finger(float u,float below,float many,float k,float most,float r){
  float i=floor(u*many), a=lot(i+k), b=lot(i+k+.5); if(a<.25) return 0.;
  float l=most*(a-.25)/.75*(.8+.2*sin(oozeT*(.2+.3*b)+b*40.)), x=u-(i+.5+(b-.5)*.3)/many+.005*sin(below*38.+b*20.);
  float d=length(vec2(x,below-clamp(below,0.,l)))/(r*(.6+.6*b)*mix(.6,1.,smoothstep(-.07,0.,below-l))); return d<1.?sqrt(1.-d*d):0.; }
float seam(float u,float y,float s,float k,float most){
  s+=.13*(reach(u*6.,k+3.)-.6); float below=s-y; if(below<-.01||below>most+.12) return 0.;
  float sheet=.02+.09*reach(u*12.,k)-below;
  return smoothstep(-.01,.006,below)*max(sheet>0.?sqrt(min(sheet*45.,1.)):0.,max(finger(u,below,9.,k,most,.034),finger(u,below,21.,k+7.,most*.7,.014))); }
float oozing(vec2 q,float k){
  return max(max(seam(q.x,q.y,1.99,k,.16),seam(q.x,q.y,1.76,k+17.,.42)),max(max(seam(q.x,q.y,1.4,k+31.,.34),seam(q.x,q.y,1.1,k+47.,.5)),max(seam(q.x,q.y,.6,k+61.,.4),seam(q.x,-q.y,.02,k+83.,.3)))); }
`;
let blank;
export function paints(mat) {
  const base = mat.onBeforeCompile,
    u = mat.userData.u;
  u.uArt = { value: (blank ??= new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1)) };
  for (const k of PAINTINGS.slice(1)) u[k] = { value: blank }; // for whoever wears pieces of several suits
  u.uWet = { value: 0 }; // black, and running down him: see js/stain.js. On a blade (uCoat) it gathers towards the tip
  u.uCoat = { value: 0 };
  blank.needsUpdate = true;
  mat.onBeforeCompile = (s) => {
    base(s);
    s.vertexShader =
      'attribute vec4 paint, paint2; varying vec4 vArt, vArt2; varying vec3 vFace;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvArt=paint; vArt2=paint2; vFace=normal;');
    s.fragmentShader =
      'varying vec4 vArt, vArt2; varying vec3 vFace; uniform sampler2D uArt, uArt2, uArt3, uArt4; uniform float uWet, uCoat; float oozeT=0., ooze=0., thick=0.;\n' +
      OOZE +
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
        .replace('#include <normal_fragment_begin>', `gH*=1.-.9*laid;
          if(uWet>0.){
            #ifdef USE_FOG
              oozeT=fogNear;
            #endif
            if(uCoat>.5){ float a=texture2D(uGrain,vec2((vBind.x+vBind.z*.7)*1.3,vBind.y*.16+oozeT*.012)).a; ooze=uWet*smoothstep(.75,1.7,vBind.y+(a-.5)*1.8); }
            else { vec3 f=abs(vFace)+1e-4; float side=f.x/(f.x+f.z);
              thick=uWet*max(side<.62?oozing(vec2(vBind.x,vBind.y),vFace.z>0.?0.:200.)*smoothstep(.62,.5,side):0.,side>.38?oozing(vec2(vBind.z,vBind.y),vFace.x>0.?400.:600.)*smoothstep(.38,.5,side):0.);
              ooze=smoothstep(.12,.45,thick); gH=mix(gH,clamp(vec2(dFdx(thick),dFdy(thick)),-.3,.3)*.006,ooze); } }
          #include <normal_fragment_begin>`)
        // the painter has put in the shine already: it only answers to the light a little more than stone would
        .replace(
          '#include <lights_physical_fragment>',
          `float cloth=0.; if(laid>.5){ diffuseColor.rgb=skin*mix(vec3(1.36,1.5,1.72),vec3(1.62,1.62,1.62),gilt); cloth=(1.-step(.015,abs(vColor.r-.2)+abs(vColor.g-.2)))*(1.-clamp(vColor.b*5.05,0.,1.)); metalnessFactor=mix(mix(.22,.5,gilt),.9,vArt2.w)*(1.-dull)*(1.-cloth); roughnessFactor=mix(mix(mix(.46,.38,gilt),.85,dull),.95,cloth)+.1*gP; diffuseColor.rgb*=mix(vec3(1.),vec3(1.16,1.04,.9),cloth); }
          // where he drips he is black himself, lacquered, and only what is gold on him stays gold
          float gold=laid>.5?gilt:br, ink=uWet*(1.-uCoat)*(laid>.5?1.:max(plate,mail))*(1.-gold);
          if(uWet>0.){ diffuseColor.rgb=mix(diffuseColor.rgb*(1.+.25*uWet*(1.-uCoat)*gold),diffuseColor.rgb*.1+.003,ink); metalnessFactor*=1.-ink; roughnessFactor=mix(roughnessFactor,.17+.1*gP,ink); }
          if(ooze>0.){ diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.03+.002,ooze); metalnessFactor*=1.-ooze; roughnessFactor=mix(roughnessFactor,.12,ooze); }
          #include <lights_physical_fragment>
          material.specularColor*=1.-cloth; material.specularF90*=1.-cloth;`,
        )
        // and the edges are lit in the painting
        .replace('outgoingLight+=uRim*', 'outgoingLight+=uRim*(1.-.75*laid)*(1.-ooze)*(1.-.6*ink)*')
        .replace('#include <opaque_fragment>', `outgoingLight+=(1.-ooze)*(1.-ink)*laid*skin*skin*vec3(.3,.34,.4);
          if(ink>0.){ float gz=1.-saturate(dot(normal,normalize(vViewPosition))), lit=dot(outgoingLight,vec3(.3,.59,.11)); // the shine stays, the grey goes
            outgoingLight*=mix(1.,.34+.66*smoothstep(.3,1.1,lit),ink); outgoingLight+=ink*(1.-ooze)*gz*gz*gz*vec3(.2,.21,.24); }
          if(ooze>0.){ // black, whatever the sky is doing: only the sun is let through, and a little of the colour of oil at the edges
            float gz=1.-saturate(dot(normal,normalize(vViewPosition))), lit=dot(outgoingLight,vec3(.3,.59,.11));
            outgoingLight*=mix(1.,.16+.84*smoothstep(.55,1.6,lit),ooze); outgoingLight+=ooze*gz*gz*(vec3(.02,.02,.026)+.018*cos(6.283*(gz*1.6+thick*.4)+vec3(0.,2.1,4.2))); }
#include <opaque_fragment>`);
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
