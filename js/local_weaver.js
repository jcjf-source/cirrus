// How the Halo Weaver moves in her newer body (tools/weaver.mjs): the poses, blows and timings are those she always had (KINDS.weaver in js/host.js).
// Only her four arms are led from here, because each pair has a length of its own, and rests as it is painted.
import { hostKind } from './host.js';
import { V, glide, smooth } from './limbs.js';
import { rigOf } from './localrig.js';

const { sin, abs } = Math, old = hostKind('weaver'), rig = rigOf('weaver'), { BONES, FRAMES, SIZE } = rig,
  place = (n) => FRAMES[BONES[n]].o.map((v, i) => v - (i === 1 ? FRAMES[BONES.torso].o[1] : 0)),
  [X, Y, Z] = place('haL'), [X2, Y2, Z2] = place('haL2'),
  // out of the line between shoulder and hand, to where the elbow is painted
  poleOf = (A) => { const [a, b, c] = A.map(([x, y, z]) => V(x, -y, z)), l = c.clone().sub(a), k = b.sub(a); return k.addScaledVector(l, -k.dot(l) / l.lengthSq()).normalize(); },
  UP = poleOf(rig.arm), LOW = poleOf(rig.low), H = V(), F = V(), P = V(), HILT = V(0, 1, 0),
  hold = { px: -X, py: Y, pz: Z, fx: X, fy: Y, fz: Z }, rest = { ...old.rest, ...hold, hd: 0.04 },
  // her arms are a little shorter than they were, and her shoulders lower
  held = (p) => ({ ...p, py: p.py - 0.06, fy: p.fy - 0.06 }), move = (m) => ({ ...m, wind: held(m.wind), hit: held(m.hit) }),
  // the shoulders give towards the hand (js/limbs.js): they start from as far back as brings them, at rest, to where they are painted
  back = (s, h) => { const q = s.map((v, i) => (v - 0.09 * h[i]) / 0.91), y = h[1] - q[1], t = Math.min(1, Math.max(0, (y + 0.25) / 0.7)); q[1] -= 0.05 * t * t * (3 - 2 * t); return q; };

export default {
  ...old, size: 1.07, legs: [(rig.leg[2][1] - rig.hips) * rig.K, (rig.leg[2][2] - rig.side) * rig.K], rest, walk: { ...old.walk, ...hold, hd: 0.04 },
  moves: Object.fromEntries(Object.entries(old.moves).map(([k, m]) => [k, move(m)])),
  start(h) {
    for (const [n, s] of [['R', -1], ['L', 1]]) for (const [k, p] of [['', [X, Y, Z]], ['2', [X2, Y2, Z2]]]) h.sh[n + k] = V(...back(SIZE['sh' + n + k], [s * p[0], p[1], p[2]]));
    h.low = { ...h.size, ...SIZE.low };
  },
  extra(h, t, dt, a, busy) {
    const { f, p, size } = h, w = smooth(0, 1, busy);
    for (const [n, q, x, y, z] of [['R', -1, p.px, p.py, p.pz], ['L', 1, p.fx, p.fy, p.fz]]) {
      H.set(x + q * 0.012 * sin(t * 1.2 + q), y + h.breath + 0.018 * sin(t * 1.5 + q * 0.9), z);
      P.copy(UP).lerp(F.set(0.8, -0.6, 0), w).setX(P.x * q);
      h.arm(n, H, F.copy(H), 0, P, HILT);
    }
    // the lower pair follows the upper, a little late, and never quite still; her elbows stay out from her sides
    glide((f.lowx ??= { x: X2, v: 0 }), Math.max(0.36, 0.8 * abs(p.fx) + X2 - 0.8 * X - 0.1 * busy), 7, dt);
    glide((f.lowy ??= { x: Y2, v: 0 }), p.fy * 0.55 + Y2 - 0.55 * Y + 0.1 * busy, 7, dt);
    glide((f.lowz ??= { x: Z2, v: 0 }), p.fz + Z2 - Z, 7, dt);
    h.size = h.low;
    for (const [n, q] of [['R2', -1], ['L2', 1]]) {
      H.set(q * (f.lowx.x + 0.02 * sin(t * 1.1 + q)), f.lowy.x + 0.024 * sin(t * 1.4 + q * 0.7), f.lowz.x);
      // held no nearer than her elbow can fold without going behind her back
      const o = h.sh[n], near = 0.19 - (H.x - o.x) ** 2 - (H.y - o.y) ** 2;
      if (near > 0) H.z = Math.max(H.z, o.z + Math.sqrt(near));
      P.copy(LOW).lerp(F.set(1, -0.3, 0.1), w).setX(P.x * q);
      h.arm(n, H, F.copy(H), 0, P, HILT);
    }
    h.size = size;
  },
  last(h, t) {
    const { j: J, go, p, s, f } = h;
    // her feet hang as they were painted, toes down
    J.ftR.rotation.set(0.06 * sin(t * 1.1) + 0.2 * go, 0, 0);
    J.ftL.rotation.set(0.06 * sin(t * 1.1 + 1.4) + 0.2 * go, 0, 0);
    // skirts and cloak drift; the stoles stream out behind when she goes, and open with her arms
    J.front.rotation.x = J.front.rotation.x * 0.5 + 0.02 * sin(t * 1.3);
    J.cape.rotation.x = Math.min(0.3, J.cape.rotation.x);
    for (const [n, q] of [['R', -1], ['L', 1]]) {
      J['wi' + n].rotation.set(0.03 * sin(t * 1.2 + q) + 0.1 * go, q * -0.12 * p.w, q * (0.03 * sin(t * 0.9 + q) + 0.14 * p.w - s.w.v * 0.004) - f.sway.x * 0.3);
      J['wj' + n].rotation.set(0.05 * sin(t * 1.2 - 0.9 + q) + 0.22 * go, 0, q * (0.05 * sin(t * 0.9 - 0.9 + q) + 0.16 * p.w - s.w.v * 0.01) - f.sway.x * 0.4);
    }
  },
};
