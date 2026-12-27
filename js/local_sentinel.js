// The Weeping Sentinel (tools/sentinel.mjs). His poses are those of js/host.js but for how he carries the column when nothing is happening: it is as tall as he
// is and trails behind him on the ground, clear of his wing. What is his own here: chains that hang from his back to his wrists, and lie about his feet, and
// a wing of fire that burns up as he draws back.
import { T, clamp, damp } from './gfx.js';
import { hostKind } from './host.js';
import { V } from './limbs.js';
import { rigOf } from './localrig.js';

const { sin, cos } = Math, A = V(), B = V(), P = V(), D = V(), UP = V(), DOWN = V(0, -1, 0), Q = new T.Quaternion();
const old = hostKind('sentinel'),
  rest = { ...old.rest, px: -0.62, py: -0.12, pz: 0.12, a: -2.3, p: -0.67 },
  walk = { ...old.walk, px: -0.6, py: -0.1, pz: 0.04, a: -2.55, p: -0.7 };

export default {
  ...old,
  size: 1.32,
  rest, walk,
  start(h) {
    const { K, FRAMES, BONES, SIZE } = rigOf('sentinel'), J = h.j;
    h.irons = { long: 400 * K, link: 100 * K, fore: SIZE.fore, heat: 0, from: Object.fromEntries(['R', 'L'].map((n) => [n, J[`c${n}1`].position.clone()])), foot: {}, lag: { x: 0, z: 0 } };
    for (const n of ['R', 'L']) {
      const at = (b) => V(...FRAMES[BONES[b]].o), F = FRAMES[BONES['sn' + n]], d = at('tr' + n).sub(at('sn' + n));
      // where the eye is on his shin; and how far from it the rest of the chain lies
      h.irons.foot[n] = { eye: V(d.dot(V(...F.x)), d.dot(V(...F.y)), d.dot(V(...F.z))), out: at('fl' + n).sub(at('tr' + n)), y: at('fl' + n).y };
      h.body.add(J['tr' + n], J['fl' + n]);
    }
    // the sheets of fire have a light of their own
    const mat = h.main.material, base = mat.onBeforeCompile, u = mat.userData.u;
    u.uFire = h.irons.fire = { value: 1 };
    mat.onBeforeCompile = (s) => {
      base(s);
      s.fragmentShader = 'uniform float uFire;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'if(vArt2.z<.85&&vArt2.w>.5) outgoingLight=mix(skin*(.75+skin*vec3(1.7,1.35,1.))*uFire,outgoingLight,.12);\n#include <opaque_fragment>');
    };
    mat.customProgramCacheKey = () => 'sentinel';
  },
  last(h, t, dt, a, busy) {
    const { j: J, f, irons: I, at } = h;
    // his skirts are stone, or near it
    J.front.rotation.x *= 0.3 + 0.4 * h.go;
    // wings as heavy as these open sideways, not round before him
    for (const n of ['R', 'L']) (J['wi' + n].rotation.y *= 0.35), (J['wj' + n].rotation.y *= 0.4);
    I.heat = damp(I.heat, busy, 6, dt);
    I.fire.value = 1 + 0.5 * I.heat + 0.07 * sin(t * 9.1) + 0.05 * sin(t * 14.7 + 1);
    // which way is up, to his chest
    UP.set(0, 1, 0).applyQuaternion(Q.copy(h.hips.quaternion).multiply(h.torso.quaternion).invert());
    for (const n of ['R', 'L']) {
      const q = n === 'R' ? -1 : 1, arm = J['la' + n];
      A.copy(I.from[n]);
      B.set(-0.055 * q, -I.fore, 0).applyQuaternion(arm.quaternion).add(arm.position);
      // it is always as long as it is: it sags by what is over
      let lo = 0, hi = I.long;
      const run = (sag, put) => {
        let sum = 0;
        for (let i = 0; i < 4; i++) {
          for (const [k, v] of [[i / 4, P], [(i + 1) / 4, D]]) v.lerpVectors(A, B, k).addScaledVector(UP, -4 * sag * k * (1 - k)).setX(v.x + (q * 0.05 + 0.35 * f.sway.x) * 4 * k * (1 - k));
          const l = D.sub(P).length();
          sum += l;
          if (put) {
            const c = J[`c${n}${i + 1}`];
            c.position.copy(P);
            c.quaternion.setFromUnitVectors(DOWN, D.divideScalar(l || 1));
            c.scale.set(1, clamp(l / I.link, 0.5, 1.8), 1);
          }
        }
        return sum;
      };
      for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (run(m) < I.long) lo = m; else hi = m; }
      run(lo, true);
      if (q > 0) {
        J.dg.position.copy(B);
        J.dg.quaternion.setFromUnitVectors(DOWN, D.copy(UP).negate().addScaledVector(P.set(1, 0, 0), 0.6 * f.sway.x - 0.06 * sin(t * 1.7)).normalize());
      }
    }
    // the ends at his feet drag after him
    const cs = cos(at.yaw), sn = sin(at.yaw);
    I.lag.x = damp(I.lag.x, clamp(-0.05 * (at.vx * cs - at.vz * sn), -0.16, 0.16), 7, dt);
    I.lag.z = damp(I.lag.z, clamp(-0.05 * (at.vx * sn + at.vz * cs), -0.16, 0.16), 7, dt);
    for (const n of ['R', 'L']) {
      const F = I.foot[n], s = J['sn' + n], tr = J['tr' + n], fl = J['fl' + n];
      tr.position.copy(F.eye).applyQuaternion(s.quaternion).add(s.position);
      fl.position.copy(tr.position).add(F.out).setY(F.y);
      fl.position.x += I.lag.x;
      fl.position.z += I.lag.z;
    }
  },
};
