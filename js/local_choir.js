// The Choirling after its turnaround (tools/choir.mjs): it stands, breathes in and sings as it did (KINDS.choir in js/host.js). What hangs on it is new,
// and hangs from other places: the censer from its rope, a chain from each wrist, the ends of its sash.
import { T, clamp } from './gfx.js';
import { hostKind } from './host.js';
import { rigOf } from './localrig.js';
import { V, smooth, spring } from './limbs.js';

const { sin, cos, max, min, atan2 } = Math, old = hostKind('choir'), SIDES = [['R', -1], ['L', 1]];
const Q = new T.Quaternion(), QB = new T.Quaternion(), E = new T.Euler(), A = V(), B = V(), D = V();
// its arms hang as they are painted
const hands = { px: -0.565, py: -0.185, pz: 0.14, fx: 0.565, fy: -0.185, fz: 0.14 };

export default {
  ...old,
  size: 0.84,
  legs: [0.93, -0.08],
  rest: { ...old.rest, ...hands },
  walk: { ...old.walk, ...hands, pz: 0.04, fz: 0.04 },
  start(h) {
    const { FRAMES, BONES, K } = rigOf('choir'), at = (n) => V(...FRAMES[BONES[n]].o), M4 = new T.Matrix4(),
      turn = (n) => { const f = FRAMES[BONES[n]]; return new T.Quaternion().setFromRotationMatrix(M4.makeBasis(V(...f.x), V(...f.y), V(...f.z))).invert(); };
    // how everything lay as it was sculpted. to: where on its hip each chain is made fast
    h.laid = Object.fromEntries(SIDES.map(([n, s]) => {
      const wrist = at('ch' + n), to = V(s * 184 * K, at('hips').y - 234 * K, -13 * K);
      return [n, { la: turn('la' + n), th: turn('th' + n), ha: wrist.clone().sub(at('ha' + n)).applyQuaternion(turn('ha' + n)), to: to.clone().sub(at('hips')), dir: to.clone().sub(wrist).normalize() }];
    }));
    h.hangs = h.j.gear.position.clone();
    h.crown = h.j.halo.position.clone();
  },
  extra(h, t, dt, a, busy) {
    old.extra(h, t, dt, a, busy);
    // the censer hangs true from its rope, and is kept off its shins
    const { j: J, f: F, hips } = h, g = J.gear;
    g.position.copy(h.hangs);
    g.rotation.set(min(0.12, -hips.rotation.x + F.swing.x * 0.9 + 0.05 * sin(t * 2.2)), 0, -hips.rotation.z + 0.08 * sin(t * 1.7) - F.sway.x * 0.5);
  },
  last(h, t, dt, a) {
    const { j: J, f, hips, torso, go } = h, trail = f.train.x;
    // the robe goes where the legs push it from how they hung when it was cut
    let up = 0, down = 0;
    for (const [n, s] of SIDES) {
      const l = h.laid[n], sk = J['sk' + n], st = J['st' + n];
      Q.copy(J['th' + n].quaternion).multiply(l.th);
      A.set(0, -1, 0).applyQuaternion(Q);
      const phi = atan2(A.z, -A.y);
      up = max(up, phi);
      down = max(down, -phi);
      sk.quaternion.copy(hips.quaternion).slerp(Q, 0.5).premultiply(QB.setFromEuler(E.set(0.2 * trail, 0, s * (0.03 + 0.03 * sin(t * 1.7 + s)))));
      st.rotation.set(0.7 * trail + 0.07 * sin(t * 1.9 + s), s * (0.1 * sin(t * 1.3 + 2 * s) - 0.3 * trail), s * (0.07 * sin(t * 1.5 + s) - 0.25 * trail) - f.sway.x * 0.6);
      // the mouth of a sleeve hangs down, half of it, however it holds its arm
      const la = J['la' + n], sl = J['sl' + n], ha = J['ha' + n], ch = J['ch' + n];
      sl.position.copy(la.position);
      sl.quaternion.copy(hips.quaternion).multiply(torso.quaternion).invert().slerp(QB.copy(la.quaternion).multiply(l.la), 0.55);
      // the chain points at its hip; with an arm raised it is too short to reach
      ch.position.copy(l.ha).applyQuaternion(ha.quaternion).add(ha.position);
      B.copy(l.to).sub(torso.position).applyQuaternion(QB.copy(torso.quaternion).invert());
      ch.quaternion.setFromUnitVectors(l.dir, D.subVectors(B, ch.position).normalize());
    }
    J.front.rotation.x = -0.45 * up + 0.2 * trail + 0.02 * sin(t * 2.3);
    J.back.rotation.x = 0.4 * down + 0.45 * trail + 0.025 * sin(t * 2.1 + 1);
    // its crown floats, and is a little late
    J.halo.position.copy(h.crown);
    J.halo.position.y += 0.014 * sin(t * 1.6) + 0.05 * smooth(0, 0.8, a);
    J.halo.rotation.set(0.03 * sin(t * 1.1) - clamp(h.s.hd.v * 0.03, -0.15, 0.15), 0, 0.03 * sin(t * 0.8) - 0.3 * h.head.rotation.z);
  },
};
