// How the Candlemother moves in her newer body (tools/candle.mjs): as js/host.js has her stand, walk and strike. What is new hangs from her: the ring behind
// her hood, which only half goes with her head, wide sleeves that droop, and a cloak too heavy with wax to fly.
import { T } from './gfx.js';
import { hostKind } from './host.js';
import { spring } from './limbs.js';

const { sin, max, min } = Math, was = hostKind('candle'), DOWN = new T.Quaternion(), Q = new T.Quaternion(), E = new T.Euler();

export default {
  ...was, size: 1.36,
  last(h, t, dt) {
    const { j: J, f, go } = h, droop = (f.droop ??= { x: 0, v: 0 });
    J.halo.rotation.set(0.5 * h.head.rotation.x, 0.35 * h.head.rotation.y, 0.5 * h.head.rotation.z, 'YXZ');
    spring(droop, max(-0.3, min(0.5, f.train.x * 0.8)), 40, 5, dt);
    DOWN.copy(h.hips.quaternion).multiply(h.torso.quaternion).invert();
    for (const [n, s] of [['R', -1], ['L', 1]]) {
      // the mouth of it looks ahead, where her forearm comes out
      J['sl' + n].position.copy(J['la' + n].position);
      J['sl' + n].quaternion.copy(DOWN).multiply(Q.setFromEuler(E.set(droop.x - 0.25 + 0.025 * sin(t * 1.3 + s), -0.5 * s, -f.sway.x * 0.5)));
    }
    // a long robe hangs straight while she stands, and goes no higher than her steps push it
    J.front.rotation.x = max(-0.5, J.front.rotation.x * (0.25 + 0.6 * go));
    J.back.rotation.x = min(0.3, J.back.rotation.x);
    for (const n of ['R', 'L']) J['sk' + n].quaternion.slerp(Q.identity(), 0.4);
  },
};
