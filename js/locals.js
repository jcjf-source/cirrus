// The locals: enemies who belong to one realm, each sculpted to a turnaround in concept-art/enemies/turnarounds (tools/locals.mjs) and fetched when
// their realm is; and the older ones, made the same way (concept-art/mobs/turnarounds), who belong to none and are fetched for all of them. They stand, walk and strike as everybody with hands does (js/host.js); what differs is in KINDS.
//   await fetchRealm('shelf.gate')      before anybody there asks for one: which of them are here now
//   bodyOf('keeper', D.FOES.keeper)     'keeper' once he is here, and until then whoever stands in for him
//   localModel(M, mat, glow, 'keeper')  wherever a host's body would be built
import { T, GLOW, charMat, clamp, damp } from './gfx.js';
import { laid } from './gear.js';
import { Creature } from './creature.js';
import { REST, hostModel } from './host.js';
import { V, smooth, spring } from './limbs.js';
import { rigOf } from './localrig.js';
import { sheet } from './painted.js';

const { sin, cos, max, min, abs } = Math;
const night = (shape) => Promise.all([shape, import('./locals_night.js')]);
const FETCH = {
  votary: () => import('./mesh/foe_votary.js'),
  solarius: () => Promise.all([import('./mesh/foe_solarius.js'), import('./local_solarius.js')]),
  sentinel: () => Promise.all([import('./mesh/foe_sentinel.js'), import('./local_sentinel.js')]),
  weaver: () => Promise.all([import('./mesh/foe_weaver.js'), import('./local_weaver.js')]),
  choir: () => Promise.all([import('./mesh/foe_choir.js'), import('./local_choir.js')]),
  candle: () => Promise.all([import('./mesh/foe_candle.js'), import('./local_candle.js')]),
  bellbearer: () => Promise.all([import('./mesh/foe_bellbearer.js'), import('./local_bellbearer.js')]),
  seraph: () => Promise.all([import('./mesh/foe_seraph.js'), import('./local_seraph.js')]),
  hart: () => Promise.all([import('./mesh/foe_hart.js'), import('./local_hart.js')]),
  keeper: () => import('./mesh/foe_keeper.js'),
  mason: () => import('./mesh/foe_mason.js'),
  usher: () => import('./mesh/foe_usher.js'),
  runner: () => import('./mesh/foe_runner.js'),
  gardener: () => import('./mesh/foe_gardener.js'),
  // these bring their own ways of moving with them
  maw: () => Promise.all([import('./mesh/foe_maw.js'), import('./local_maw.js')]),
  cherub: () => Promise.all([import('./mesh/foe_cherub.js'), import('./local_cherub.js')]),
  graft: () => Promise.all([import('./mesh/foe_graft.js'), import('./local_graft.js')]),
  // the Thousand Lamps and the Choir Stair: how these move is written together
  porter: () => night(import('./mesh/foe_porter.js')),
  wickrunner: () => night(import('./mesh/foe_wickrunner.js')),
  waxknight: () => night(import('./mesh/foe_waxknight.js')),
  lampthief: () => night(import('./mesh/foe_lampthief.js')),
  prefect: () => night(import('./mesh/foe_prefect.js')),
  page: () => night(import('./mesh/foe_page.js')),
  imp: () => night(import('./mesh/foe_imp.js')),
  stall: () => night(import('./mesh/foe_stall.js')),
};
// whom any voyage may meet, and then whoever belongs to its realm
const EVERYWHERE = ['votary', 'choir', 'hart', 'candle', 'sentinel', 'weaver', 'solarius', 'seraph', 'bellbearer'];
const REALMS = { shelf: ['keeper', 'mason', 'usher', 'runner'], orchards: ['gardener', 'maw', 'cherub', 'graft'], lamps: ['porter', 'wickrunner', 'waxknight', 'lampthief'], stair: ['prefect', 'page', 'imp', 'stall'] };
const got = {}, asked = {}, skinOf = (kind) => `art/foe/${kind}.webp`;
export const localHere = (kind) => !!got[kind];
export const fetchLocal = (kind) =>
  (asked[kind] ??= Promise.all([FETCH[kind](), sheet(skinOf(kind))]).then(
    ([m]) => {
      const [shape, own] = [m].flat();
      if (own) KINDS[kind] = own.default[kind] ?? { ...own.default, loosePear: own.loosePear };
      return (got[kind] = shapeOf(shape.default));
    },
    (e) => {
      delete asked[kind]; // so that it can be asked for again
      throw e;
    },
  ));
// nobody has every bone there is: the vertices are renumbered to count only those that move any
export function shapeOf(o) {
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
// skin: where the sheet is, for those who are not kept with the rest (js/boss_banquet.js)
export function dress(mat, kind, skin = skinOf(kind)) {
  const base = mat.onBeforeCompile, u = mat.userData.u;
  u.uArt = { value: sheet.now(skin) };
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

export const pose = (o, from = REST) => ({ ...from, ...o });
const QB = new T.Quaternion(), QG = new T.Quaternion(), E = new T.Euler(), A = V(), B = V(), Y = V(), POLE = V(), FREE = V();
// from the space he stands in to that of his chest
export const chestward = (h, v) => v.applyQuaternion(QG.copy(h.hips.quaternion).invert()).sub(h.torso.position).applyQuaternion(QG.copy(h.torso.quaternion).invert());

const KINDS = {
  votary: (() => {
    // the axe of his halberd looks ahead of him, clear of his halo
    const rest = pose({ st: 0.09, a: -1.5 }), walk = pose({ ln: 0.1, pz: 0.28, p: 1.4, fy: -0.1, a: -1.5 });
    return {
      size: 0.96, h: 2.75, odd: 1, look: { trim: 0xc08d38, vein: 0, hone: 0.42 }, rest, walk,
      moves: {
        blow: { wind: pose({ px: -0.34, py: 0.3, pz: 0.12, a: -2.15, p: 0.34, lo: -0.44, lh: 1, tw: -0.85, ln: 0.02, sd: -0.1, cr: 0.13, hz: -0.11, hx: -0.05, st: 0.27, w: 0.75, hd: 0.08 }), hit: pose({ px: 0.02, py: 0.2, pz: 0.46, a: 1.25, p: -0.16, lo: -0.4, lh: 1, tw: 0.72, ln: 0.34, sd: 0.1, cr: 0.2, hz: 0.18, hx: 0.05, st: 0.3, w: -0.25 }), t: 0.14, hold: 0.42 },
        thrust: { wind: pose({ px: -0.34, py: 0.2, pz: -0.1, a: 0.12, p: 0.02, lo: 0.5, lh: 1, tw: -0.6, ln: 0.06, cr: 0.15, hz: -0.13, st: 0.28, w: 0.6 }), hit: pose({ px: -0.16, py: 0.22, pz: 0.44, a: 0.02, p: -0.02, lo: 0.32, lh: 1, tw: 0.32, ln: 0.38, cr: 0.21, hz: 0.2, st: 0.34, w: -0.2 }), t: 0.11, hold: 0.34 },
      },
      // his tabard is long and heavy: it hangs straight while he stands
      last({ j: J, go }) {
        J.front.rotation.x *= 0.3 + 0.7 * go;
      },
    };
  })(),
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
      size: 1.08, h: 3.15, odd: 0.7, look: { trim: 0xb98f45, vein: 0, hone: 0.5 }, rest, walk,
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
        // heavy stoles: they hang straight down his back when he bows, and lift a little when he hurries
        J.cape.rotation.set(0.02 * f.cape.x, 0, 0);
        J.train.rotation.set(clamp(f.train.x * 0.35 + 0.02 * sin(t * 1.9 - 1), 0, 0.2) - p.ln * 0.75, 0, -p.sd - f.sway.x * 0.3 + 0.02 * sin(t * 1.4));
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
  // the crown is light: it is only there when he calls, or while M.crowned says that they have come
  runner: (() => {
    const rest = pose({ px: -0.4, py: -0.2, pz: 0.2, fx: 0.4, fy: -0.2, fz: 0.2, ln: 0.16, cr: 0.06, st: 0.12, hd: -0.02 }),
      walk = pose({ ln: 0.36, cr: 0.11, py: -0.02, fy: -0.02, pz: 0.24, fz: 0.24 }, rest);
    return {
      size: 1.02, h: 2.75, odd: 0.6, empty: true, look: { trim: 0xb98f45, vein: 0, hone: 0.5 }, rest, walk,
      moves: {
        // he holds it up, and they come
        crown: { wind: pose({ fx: 0.6, fy: 1.1, fz: 0.34, px: -0.5, py: 0.02, pz: -0.12, tw: -0.3, ln: -0.04, sd: 0.06, cr: 0.08, st: 0.26, hd: -0.3 }, rest), hit: pose({ fx: 0.44, fy: 1.24, fz: 0.2, px: -0.54, py: 0.12, pz: 0, tw: -0.16, ln: -0.12, cr: 0.02, st: 0.24, hd: -0.36 }, rest), t: 0.16, hold: 0.8 },
        // two of them, let go from his hand
        blow: { wind: pose({ px: -0.34, py: 0.46, pz: -0.16, fx: 0.36, fy: 0.24, fz: 0.42, tw: -0.6, ln: 0.02, cr: 0.14, hz: -0.1, st: 0.3 }, rest), hit: pose({ px: -0.16, py: 0.44, pz: 0.6, fx: 0.46, fy: -0.02, fz: -0.06, tw: 0.42, ln: 0.34, cr: 0.17, hz: 0.14, st: 0.32 }, rest), t: 0.12, hold: 0.42 },
      },
      start(h) {
        h.crown = { k: 0, up: 0, spin: 0 };
        h.perch = h.j.bird.position.y;
        // where each rag is tied, as that part of his arm sees it
        const F = rigOf('runner').FRAMES, N = rigOf('runner').BONES;
        h.rags = Object.fromEntries([['ragL', 'uaL'], ['ragR', 'laR']].map(([k, n]) => {
          const f = F[N[n]], d = V(...F[N[k]].o).sub(V(...f.o));
          return [k, V(d.dot(V(...f.x)), d.dot(V(...f.y)), d.dot(V(...f.z)))];
        }));
      },
      last(h, t, dt, a) {
        const { j: J, f, p, M, crown: c } = h, two = sin(h.ph * 12.566) * h.go;
        // the house is roped on: it knocks about a little, and the doves in it more
        J.cage.rotation.set(-0.03 * p.ln - 0.02 * two, 0, -0.05 * f.sway.x + 0.012 * sin(h.ph * 6.283) * h.go);
        J.bird.position.y = h.perch + 0.012 * abs(sin(t * 3.1)) * h.calm + 0.03 * abs(two);
        J.bird.rotation.set(0.05 * two, 0.1 * sin(t * 0.9) + 0.12 * sin(t * 2.3) * h.calm, 0.04 * sin(t * 1.7));
        // rags hang straight down from his arms, and stream behind him
        QB.copy(h.hips.quaternion).multiply(h.torso.quaternion).invert();
        for (const [k, from, k2] of [['ragL', 'uaL', 1], ['ragR', 'laR', 1.25]]) {
          const g = J[k];
          g.position.copy(h.rags[k]).applyQuaternion(J[from].quaternion).add(J[from].position);
          g.quaternion.copy(QB).multiply(QG.setFromEuler(E.set(f.train.x * 1.5 * k2 + 0.07 * sin(t * 1.9 + k2), 0, -f.sway.x * 0.8 + 0.06 * sin(t * 1.4 + k2 * 2))));
        }
        J.tail.rotation.set(f.train.x * 0.9 + 0.05 * sin(t * 1.7), 0, -0.25 * f.train.x - f.sway.x * 0.5 + 0.05 * sin(t * 1.3));
        J.cape.rotation.set(0, 0, 0);
        // over his palm while he calls, and then over his head
        const calls = M.move === 'crown' && (a > 0.02 || h.since < 1), on = calls || !!M.crowned;
        c.k = damp(c.k, on ? 1 : 0, on ? 7 : 5, dt || 1);
        c.up = damp(c.up, calls ? 0 : 1, 5, dt || 1);
        c.spin += dt * (0.5 + 2.2 * a);
        const g = J.crown;
        g.visible = c.k > 0.01;
        g.scale.setScalar(max(1e-4, c.k * (1 + 0.02 * sin(t * 5))));
        Y.set(0, 1, 0).applyQuaternion(QB);
        A.copy(J.haL.position).addScaledVector(Y, 0.2);
        B.copy(h.head.position).addScaledVector(Y, 0.62 + 0.02 * sin(t * 2.1));
        g.position.lerpVectors(A, B, smooth(0, 1, c.up));
        g.quaternion.copy(QB).multiply(QG.setFromEuler(E.set(0.05 * sin(t * 1.3), c.spin, 0.05 * sin(t * 1.7))));
        h.glow.color.setScalar(GLOW * (0.75 + 0.06 * sin(t * 4.3) + 0.5 * a * calls + (calls && h.since < 0.4 ? 0.6 * (1 - h.since / 0.4) : 0)));
      },
    };
  })(),
  // two dibbers, points down. lo: how far the point of the left one is raised; lh: how far it is turned in
  gardener: (() => {
    const rest = pose({ px: -0.46, py: -0.16, pz: 0.36, a: 0.12, p: -0.72, r: 0, fx: 0.48, fy: -0.14, fz: 0.34, lo: -0.8, lh: 0.1, ln: 0.26, cr: 0.09, st: 0.16, hd: 0.0 }),
      walk = pose({ ln: 0.34, cr: 0.12, py: -0.1, fy: -0.08, p: -0.6, lo: -0.66 }, rest);
    return {
      size: 1.12, h: 2.9, odd: 0.5, look: { trim: 0xb98f45, vein: 0, hone: 0.5 }, rest, walk,
      moves: {
        // both of them over his head, and into the ground: the hedge comes up between
        halo: { wind: pose({ px: -0.34, py: 0.92, pz: 0.12, a: 0, p: -0.9, fx: 0.34, fy: 0.92, fz: 0.12, lo: -0.9, lh: 0, ln: -0.2, cr: 0.0, hz: -0.1, st: 0.2, hd: -0.1 }, rest), hit: pose({ px: -0.4, py: -0.02, pz: 0.8, a: 0.1, p: -1.2, fx: 0.4, fy: -0.02, fz: 0.8, lo: -1.2, lh: 0.1, ln: 0.6, cr: 0.3, hz: 0.04, st: 0.26, hd: 0 }, rest), t: 0.14, hold: 1 },
        // a fan of thorns off the end of one
        blow: { wind: pose({ px: -0.42, py: 0.3, pz: -0.08, a: -1.7, p: 0.2, fx: 0.4, fy: 0.1, fz: 0.42, lo: -0.3, lh: 0.5, tw: -0.7, ln: 0.1, cr: 0.15, hz: -0.1, st: 0.3 }, rest), hit: pose({ px: 0.02, py: 0.2, pz: 0.6, a: 1.0, p: -0.02, fx: 0.5, fy: -0.1, fz: 0.0, lo: -0.6, lh: -0.5, tw: 0.62, ln: 0.34, cr: 0.18, hz: 0.14, st: 0.34 }, rest), t: 0.13, hold: 0.45 },
      },
      extra(h) {
        const { p } = h;
        // how he holds the left one is his own: it is no second hand on a hilt
        A.set(p.fx, p.fy + h.breath, p.fz - 0.05 * sin(h.ph * 6.283) * h.go);
        Y.set(-sin(p.lh) * cos(p.lo), sin(p.lo), cos(p.lh) * cos(p.lo));
        h.arm('L', A, A, 1, POLE.set(0.9, -0.3, -0.5), Y);
      },
      last({ j: J, f }, t) {
        J.cape.rotation.set(0, 0, 0);
        // his skirts are heavy: they go where his legs push them, and no higher
        for (const n of ['R', 'L']) J['sk' + n].quaternion.slerp(J['th' + n].quaternion, 0.75);
        J.back.rotation.x = min(0.34, J.back.rotation.x);
        J.front.rotation.x = max(-0.95, J.front.rotation.x);
        J.hoop.rotation.set(0.02 * sin(t * 1.3) - 0.3 * f.sway.x, 0, 0.035 * sin(t * 0.9) - 0.25 * f.sway.x);
      },
    };
  })(),
};
export const LOCALS = Object.keys(FETCH);
export const bodyOf = (kind, d) => (got[kind] ? kind : d?.body || kind);
// one that cannot be fetched leaves its stand-in; the next landing asks again
// only: just these, where it is known who will be met
export const fetchRealm = async (node = '', only) => {
  const all = only ?? [...EVERYWHERE, ...(REALMS[node.split('.')[0]] ?? [])];
  await Promise.all(all.map((k) => fetchLocal(k).catch(console.error)));
  return all.filter(localHere);
};
// the rest of those who are met everywhere, for later
export const absent = () => EVERYWHERE.filter((k) => !got[k]);
export const localLook = (kind) => KINDS[kind].look;
export function localModel(M, mat, glow, kind = M.kind) {
  const k = KINDS[kind], rig = rigOf(kind), shape = got[kind];
  if (!shape) throw new Error(kind + ' was not fetched');
  dress(mat, kind);
  if (k.rim) mat.userData.u.uRim.value.multiplyScalar(k.rim); // less of an edge of light, on wide dark cloth
  if (rig.bones) {
    new Creature(M, mat, glow, k, shape, rig);
    // FX disposes its materials. The projectile can share geometry and the
    // painting, but the Cherub still needs its own material after impact.
    if (k.loosePear) M.throwPear = () => {
      const skin = charMat(0xffe6c0, 0.22, { cut: mat.userData.u.uCut.value, ...k.look });
      dress(skin, kind);
      return k.loosePear(M, skin);
    };
    return;
  }
  // set up before he is first moved
  hostModel(M, mat, glow, kind, { k, shape, bones: rig.BONES, frames: rig.FRAMES, size: rig.SIZE, hang: rig.hang });
  k.start?.(M.host);
}
