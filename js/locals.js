// The locals: enemies who belong to one realm, each sculpted to a turnaround in concept-art/enemies/turnarounds (tools/locals.mjs) and fetched when
// their realm is. They stand, walk and strike as everybody with hands does (js/host.js); what differs is in KINDS.
//   await fetchRealm('shelf.gate')      before anybody there asks for one: which of them are here now
//   bodyOf('keeper', D.FOES.keeper)     'keeper' once he is here, and until then whoever stands in for him
//   localModel(M, mat, glow, 'keeper')  wherever a host's body would be built
import { T, clamp, damp } from './gfx.js';
import { laid } from './gear.js';
import { REST, hostModel } from './host.js';
import { V, smooth, spring } from './limbs.js';
import { rigOf } from './localrig.js';
import { sheet } from './painted.js';

const { sin, cos, max, min, abs } = Math;
const FETCH = {
  keeper: () => import('./mesh/foe_keeper.js'),
  mason: () => import('./mesh/foe_mason.js'),
  usher: () => import('./mesh/foe_usher.js'),
};
const REALMS = { shelf: ['keeper', 'mason', 'usher'] };
const got = {}, asked = {}, skinOf = (kind) => `art/foe/${kind}.webp`;
export const localHere = (kind) => !!got[kind];
export const fetchLocal = (kind) =>
  (asked[kind] ??= Promise.all([FETCH[kind](), sheet(skinOf(kind))]).then(
    ([m]) => (got[kind] = shapeOf(m.default)),
    (e) => {
      delete asked[kind]; // so that it can be asked for again
      throw e;
    },
  ));
// nobody has every bone there is: the vertices are renumbered to count only those that move any
function shapeOf(o) {
  const used = [], out = { used };
  for (const k of ['main', 'glow', 'low']) if (o[k]) {
    const { skinIndex: J, skinWeight: W } = (out[k] = laid(o[k])).attributes;
    for (let i = 0; i < J.array.length; i++) {
      if (!W.array[i]) J.array[i] = 0;
      else {
        let n = used.indexOf(J.array[i]);
        if (n < 0) n = used.push(J.array[i]) - 1;
        J.array[i] = n;
      }
    }
  }
  return out;
}

// Lays the turnaround on: paint and paint2 say where each point lies in it, seen from the front, the side and the back (tools/gear.mjs). What is
// dark in it lies deeper; what is gold there is gold to the light; cloth is torn where the sheet is empty
export function dress(mat, kind) {
  const base = mat.onBeforeCompile, u = mat.userData.u;
  u.uArt = { value: sheet.now(skinOf(kind)) };
  u.uRim.value.multiplyScalar(0.6);
  mat.onBeforeCompile = (s) => {
    base(s);
    s.vertexShader = 'attribute vec4 paint, paint2; varying vec4 vArt, vArt2; varying vec3 vFace;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvArt=paint; vArt2=paint2; vFace=normal;');
    s.fragmentShader =
      'varying vec4 vArt, vArt2; varying vec3 vFace; uniform sampler2D uArt;\n' +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `float gilt=0., dull=0., deep=0.; vec3 skin;
          { vec3 n=normalize(vFace), w=abs(n); w*=w*w; w+=1e-4; float k=w.x/(w.x+w.z);
            vec4 F=texture2D(uArt,n.z>0.?vArt.xy:vArt2.xy), S=texture2D(uArt,vArt.zw); bool torn=vArt2.z<.85; if(torn){ float a=S.a*w.x, b=F.a*w.z; k=a/(a+b+1e-5); if(max(F.a*step(k,.75),S.a*step(.25,k))<.5) discard; }
            skin=mix(F,S,k).rgb; deep=dot(skin,vec3(.3,.59,.11));
            gilt=max(smoothstep(.5,.74,(skin.r-skin.b)/max(skin.r,.001))*smoothstep(.04,.14,deep)*smoothstep(.36,.48,skin.g/max(skin.r,.001)),vArt2.w); dull=torn?1.:1.-smoothstep(.02,.12,deep); if(torn) gilt=0.;
            diffuseColor.rgb=skin; plate=0.; mail=0.; }
          #include <roughnessmap_fragment>`,
        )
        // the painter's own cracks and folds, felt by the light
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          { vec2 d=vec2(dFdx(deep),dFdy(deep)); vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition), r1=cross(py,normal), r2=cross(normal,px); float det=dot(px,r1);
            vec3 g=sign(det)*(d.x*r1+d.y*r2)*.022*(1.-.7*gilt); normal=normalize(max(abs(det),1e-9)*normal-g/max(1.,length(g)/(abs(det)*.7+1e-9))); }`,
        )
        .replace(
          '#include <lights_physical_fragment>',
          `diffuseColor.rgb=skin*mix(1.14,1.55,gilt); metalnessFactor=mix(.04,.66,gilt)*(1.-dull); roughnessFactor=mix(mix(.52,.36,gilt),.88,dull)+.1*gP;
          #include <lights_physical_fragment>`,
        )
        .replace('#include <opaque_fragment>', 'outgoingLight+=skin*skin*.2*(1.-gilt);\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'local';
}

const pose = (o, from = REST) => ({ ...from, ...o });
const QB = new T.Quaternion(), QG = new T.Quaternion(), E = new T.Euler(), A = V(), B = V(), Y = V(), POLE = V(), FREE = V();
// from the space he stands in to that of his chest
const chestward = (h, v) => v.applyQuaternion(QG.copy(h.hips.quaternion).invert()).sub(h.torso.position).applyQuaternion(QG.copy(h.torso.quaternion).invert());

const KINDS = {
  // px py pz: the basin, from the middle of his hips, whichever way he leans. p: how far its rim is tipped back towards him; r: to his side
  keeper: (() => {
    const base = pose({ a: 0, p: 0, r: 0, lh: 0 }),
      rest = pose({ px: 0, py: -0.2, pz: 0.76, p: 0.06, r: 0.05, fx: 0.5, fy: -0.2, fz: 0.2, ln: 0.34, cr: 0.1, hd: 0.02, st: 0.1, hz: -0.1 }, base),
      walk = pose({ ln: 0.4, cr: 0.13, py: -0.16 }, rest),
      brace = pose({ py: 0.02, pz: 0.6, p: 1.05, r: -0.1, ln: 0.5, cr: 0.34, hz: -0.26, st: 0.36, hd: -0.1, tw: 0.12 }, rest),
      ram = pose({ py: 0.06, pz: 0.86, p: 1.2, r: 0, ln: 0.66, cr: 0.24, hz: 0.16, st: 0.36, hd: -0.22 }, rest);
    return {
      size: 1.62, h: 3.75, odd: 0.2, empty: true, look: { trim: 0xb98f45, vein: 0, hone: 0.5 }, rest, walk,
      moves: {
        charge: { wind: brace, hit: ram, t: 0.12, hold: 0.85 },
        // a shove with the rim, if he is ever asked for a blow
        blow: { wind: pose({ py: 0.1, pz: 0.56, p: 0.5, ln: 0.1, hz: -0.16, cr: 0.16, st: 0.28 }, rest), hit: pose({ py: 0.02, pz: 0.98, p: 0.3, ln: 0.6, hz: 0.18, cr: 0.22, st: 0.34 }, rest), t: 0.13, hold: 0.45 },
      },
      start(h) {
        h.f.slop = { x: 0, v: 0 };
        h.f.slip = { x: 0, v: 0 };
        h.basin = { gone: false, t: 9, k: 1 };
        // it breaks on whatever it runs into, and there is another before he runs again
        h.M.shatter = () => Object.assign(h.basin, { gone: true, t: 0, k: 0 });
      },
      // heavy cloth: it lifts, and does not fly
      last({ j: J }) {
        J.cape.rotation.x = min(0.14, J.cape.rotation.x);
        J.train.rotation.x = clamp(J.train.rotation.x, 0, 0.4);
      },
      extra(h, t, dt, a, busy) {
        const { j: J, p, basin: b, f } = h, g = J.gear;
        b.t += dt;
        if (b.t > 2.2) b.gone = false;
        b.k = b.gone ? 0 : damp(b.k, 1, 9, dt || 1);
        g.scale.setScalar(max(1e-4, b.k));
        // it hangs level from his two hands, however he bends
        const step = h.go * sin(h.ph * 12.566);
        A.set(p.px + 0.02 * sin(h.ph * 6.283) * h.go, p.py + 0.012 * sin(t * 1.8) + 0.018 * step, p.pz).add(h.hips.position);
        g.position.copy(chestward(h, A.sub(h.hips.position)));
        QB.copy(h.hips.quaternion).multiply(h.torso.quaternion).invert();
        g.quaternion.copy(QB).multiply(QG.setFromEuler(E.set(-p.p, p.a + 0.4 * h.hips.rotation.y, p.r + 0.03 * sin(h.ph * 6.283) * h.go)));
        // the water keeps its own level, and is late
        spring(f.slop, clamp(p.p - 0.06 * step, -0.2, 0.2), 60, 3.2, dt);
        spring(f.slip, clamp(-p.r - 0.05 * sin(h.ph * 6.283) * h.go, -0.2, 0.2), 52, 3, dt);
        J.water.rotation.set(f.slop.x, 0, f.slip.x);
        const full = 1 - 0.9 * smooth(0.3, 0.9, p.p);
        J.water.position.y = -0.056 - 0.2 * (1 - full);
        J.water.scale.set(0.45 + 0.55 * full, 1, 0.45 + 0.55 * full);
        for (const [n, s] of [['R', -1], ['L', 1]]) {
          Y.set(0, 1, 0).applyQuaternion(g.quaternion);
          B.set(s * 0.614, 0.01, 0).applyQuaternion(g.quaternion).add(g.position);
          FREE.set(s * p.fx, p.fy, p.fz);
          h.arm(n, B, FREE, b.k, POLE.set(s * 0.85, -0.45, -0.5), Y);
        }
      },
    };
  })(),
  // his left hand stays hooked over the block, whatever the lance does
  mason: (() => {
    const hold = { fx: 0.8, fy: 1.07, fz: 0.28 },
      rest = pose({ px: -0.5, py: -0.1, pz: 0.3, a: 0.32, p: 0.42, r: 0, ...hold, ln: 0.14, sd: 0.05, cr: 0.07, st: 0.12, hd: 0.04 }),
      walk = pose({ ln: 0.2, p: 0.62, a: 0.4, cr: 0.09 }, rest),
      level = { a: 0.06 };
    return {
      size: 1.3, h: 3.3, odd: 0.3, look: { trim: 0xb98f45, vein: 0, hone: 0.5 }, rest, walk,
      moves: {
        // one bolt of water
        blow: { wind: pose({ px: -0.46, py: 0.12, pz: 0.02, ...level, p: 0.04, tw: -0.4, ln: 0.02, cr: 0.16, hz: -0.12, st: 0.3 }, rest), hit: pose({ px: -0.4, py: 0.1, pz: 0.42, ...level, p: 0.25, tw: -0.02, ln: 0.26, cr: 0.17, hz: 0.1, st: 0.32 }, rest), t: 0.1, hold: 0.4 },
        // he grounds the lance and the walls come up; then he leans into the jet
        halo: { wind: pose({ px: -0.42, py: 0.36, pz: 0.36, a: 0.1, p: 1.36, tw: -0.12, ln: -0.06, cr: 0.0, st: 0.24, hd: -0.05 }, rest), hit: pose({ px: -0.4, py: 0.06, pz: 0.36, ...level, p: 0.3, tw: -0.06, ln: 0.32, cr: 0.24, hz: 0.12, st: 0.36 }, rest), t: 0.14, hold: 1.1 },
      },
      extra(h) {
        A.set(h.p.fx, h.p.fy, h.p.fz);
        h.arm('L', A, A, 0, POLE.set(1, -0.55, 0.1), Y.set(0, 1, 0));
      },
      // the chain on the block hangs straight down, and swings
      last({ j: J, f, p }, t) {
        J.cape.rotation.set(clamp(f.cape.x * 1.6 - p.ln * 0.75, -0.6, 0.5) + 0.03 * sin(t * 1.3), 0, -p.sd - f.sway.x);
        J.train.rotation.set(f.train.x * 0.7 + 0.04 * sin(t * 1.9 - 1), 0, -f.sway.x * 0.8);
      },
    };
  })(),
  // he bows, as ushers do, and sweeps the aisle
  usher: (() => {
    const rest = pose({ px: -0.46, py: -0.05, pz: 0.3, p: 1.53, fx: 0.4, fy: -0.02, fz: 0.2, st: 0.06, cr: 0.01, hd: 0.06 }),
      walk = pose({ ln: 0.07, pz: 0.33, p: 1.46 }, rest);
    return {
      size: 1, h: 2.95, odd: 0.7, look: { trim: 0xb98f45, vein: 0, hone: 0.5 }, rest, walk,
      moves: {
        blow: {
          wind: pose({ px: -0.4, py: 0.16, pz: 0.1, a: -1.95, p: 0.12, lo: -0.5, lh: 1, tw: -0.62, ln: 0.5, sd: -0.04, cr: 0.12, hz: -0.1, st: 0.22, hd: 0.34 }, rest),
          hit: pose({ px: 0.04, py: 0.12, pz: 0.5, a: 1.35, p: -0.06, lo: -0.42, lh: 1, tw: 0.75, ln: 0.26, sd: 0.08, cr: 0.17, hz: 0.14, st: 0.26, hd: -0.05 }, rest),
          t: 0.17,
          hold: 0.5,
        },
      },
      start(h) {
        // how each sleeve lay as he was sculpted: down the forearm, and to the lowest point of its rim
        const F = rigOf('usher').FRAMES, N = rigOf('usher').BONES;
        h.sleeves = ['R', 'L'].map((n, i) => {
          const f = F[N['la' + n]], m = new T.Matrix4().makeBasis(V(...f.x), V(...f.y), V(...f.z));
          return { n, back: new T.Quaternion().setFromRotationMatrix(m).invert(), down: V(...f.y).negate(), low: V(i ? -0.49 : 0.49, -0.7, -0.53).normalize(), s: { x: 0, v: 0 } };
        });
      },
      last(h, t, dt) {
        const { j: J, f, p } = h;
        J.cape.rotation.x = clamp(J.cape.rotation.x, -0.02, 0.5);
        J.train.rotation.x = max(0, J.train.rotation.x);
        // the mouth of a wide sleeve hangs down, whichever way he holds his arm
        A.set(0, -1, 0).applyQuaternion(QG.copy(h.hips.quaternion).multiply(h.torso.quaternion).invert());
        for (const { n, back, down, low, s } of h.sleeves) {
          const la = J['la' + n], sl = J['sl' + n];
          sl.position.copy(la.position);
          sl.quaternion.copy(la.quaternion).multiply(back);
          Y.copy(down).applyQuaternion(sl.quaternion);
          B.copy(low).applyQuaternion(sl.quaternion).addScaledVector(Y, -B.dot(Y)).normalize();
          FREE.copy(A).addScaledVector(Y, -A.dot(Y));
          const level = smooth(0.2, 0.75, FREE.length());
          FREE.normalize();
          const turn = Math.atan2(POLE.crossVectors(B, FREE).dot(Y), B.dot(FREE));
          spring(s, clamp(turn, -1.9, 1.9) * level, 70, 8, dt);
          sl.quaternion.premultiply(QB.setFromAxisAngle(Y, s.x));
        }
      },
    };
  })(),
};
export const LOCALS = Object.keys(KINDS);
export const bodyOf = (kind, d) => (got[kind] ? kind : d?.body || kind);
// one that cannot be fetched leaves its stand-in; the next landing asks again
export const fetchRealm = async (node = '') => {
  const all = REALMS[node.split('.')[0]] ?? [];
  await Promise.all(all.map((k) => fetchLocal(k).catch(console.error)));
  return all.filter(localHere);
};
export const localLook = (kind) => KINDS[kind].look;
export function localModel(M, mat, glow, kind = M.kind) {
  const k = KINDS[kind], rig = rigOf(kind), shape = got[kind];
  if (!shape) throw new Error(kind + ' was not fetched');
  dress(mat, kind);
  // set up before he is first moved
  hostModel(M, mat, glow, kind, { k, shape, bones: rig.BONES, frames: rig.FRAMES, size: rig.SIZE, hang: rig.hang });
  k.start?.(M.host);
}
