// The Rotten Cherub: a cracked little statue that flies about hugging a pear far too big for it, and heaves it at people.
// It has no feet on the ground, so it is a creature of its own (js/creature.js): bones in js/localrig.js, sculpture in tools/cherub.mjs.
// For the fight:
//   M.pear        undefined: it lets go of its pear when it winds up and finds another a second after the drop. true or false: as you say
//   M.pearAt(v)   where the pear it carries stands, in the world: a flying one can start from there
//   loosePear(M)  a pear of the same make, standing on the ground at its own size, to be thrown
import { T, clamp, damp, lerp } from './gfx.js';
import { V, smooth, spring } from './limbs.js';

const { sin, cos, max, min, PI } = Math, SIDES = [['R', -1], ['L', 1]];
const Q = new T.Quaternion(), Q1 = new T.Quaternion(), Q2 = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), M4 = new T.Matrix4(), M5 = new T.Matrix4(),
  A = V(), B = V(), D = V(), H = V(), X = V(), Y = V(), Z = V(), AXIS = V(), OFF = V();
// the turn that takes one pair of directions to another
const facing = (q, m, d, n) => { Y.copy(d).normalize(); X.crossVectors(Y, n).normalize(); Z.crossVectors(X, Y); return q.setFromRotationMatrix(m.makeBasis(X, Y, Z)); };

export default {
  size: 1.3, h: 3.3, pace: 1.4, stride: 1.6, look: { trim: 0xb98f45, vein: 0, hone: 0.5 },
  start(h) {
    const s = () => ({ x: 0, v: 0 }), r = h.rest;
    Object.assign(h, { pear: { k: 1, hug: 1 }, wave: h.seed, f: { swing: s(), roll: s(), phi: { x: 1.15, v: 0 }, up: s(), slam: s(), wing: s(), nod: s() } });
    // how each arm lay as it was sculpted
    h.arms = SIDES.map(([n, s]) => {
      const a = r['ua' + n], b = r['la' + n], c = r['ha' + n], up = b.clone().sub(a), low = c.clone().sub(b);
      return { n, s, from: a, l1: up.length(), l2: low.length(), d1: up.clone().normalize(), d2: low.clone().normalize(), hand: facing(new T.Quaternion(), M4, V(s * 0.34, -0.94, 0.08), V(-s, -0.3, 0)).clone().invert() };
    });
    h.M.pearAt = (v) => h.j.pear.getWorldPosition(v);
  },
  move(h, t, dt, a) {
    const { M, j: J, f, at, rest, pear: p, since } = h, d = dt || 1;
    // is it carrying? while it winds up the pear is in the air already
    const thrown = M.move === 'blow' && (a > 0.02 || since < 1.1), has = M.pear ?? !thrown;
    p.k = has ? damp(p.k, 1, 5, dt ? dt : p.k < 1 ? 0 : 1) : 0;
    p.hug = damp(p.hug, has ? 1 : 0, has ? 5 : 16, dt);
    const c = p.hug, wind = since > 0.5 && a > 0 && a < 0.9 ? smooth(0, 0.14, a) : 0, hit = since < 0.55 ? 1 - smooth(0.25, 0.55, since) : 0,
      up = spring(f.up, wind, 90, 15, dt), slam = spring(f.slam, hit, 260, 22, dt), late = smooth(0.55, 0.85, a) * wind;

    // the harder it works the faster it beats
    h.wave = (h.wave + dt * (15 + 6 * c + 5 * h.go + 7 * wind)) % (PI * 2);
    const beat = sin(h.wave), strain = c * (0.75 + 0.25 * sin(t * 0.9 + h.seed));

    // how it leans, and where its chest is
    const phi = spring(f.phi, lerp(0.5, 1.12, c) + 0.05 * clamp(at.ahead, -3, 4) - 0.55 * wind + 0.75 * hit, 60, 11, dt);
    const roll = spring(f.roll, clamp(-at.aside * 0.07 - at.turn * 0.08, -0.45, 0.45), 40, 7, dt), swing = spring(f.swing, clamp(-at.ahead * 0.085, -0.4, 0.4), 26, 4.2, dt);
    A.set(0.05 * sin(t * 1.3 + h.seed) * (1 - 0.4 * wind), 1.86 + 0.06 * sin(t * 1.7 + h.seed) - 0.035 * beat - 0.06 * strain + 0.22 * up - 0.42 * slam, 0.12 + 0.03 * sin(t * 1.1) - 0.12 * up + 0.16 * slam);
    J.root.quaternion.setFromEuler(E.set(phi, 0.08 * sin(t * 0.8 + h.seed), roll + 0.06 * sin(t * 1.9) * strain));
    J.chest.rotation.set(-0.12 * c - 0.3 * up + 0.3 * slam + 0.03 * beat * 0.4, 0, 0.04 * sin(t * 2.3) * strain);
    J.root.position.copy(A).sub(B.copy(rest.chest).applyQuaternion(J.root.quaternion));
    // its face stays up, whatever its body does; it looks after what it threw
    const nod = spring(f.nod, 0.12 - 0.42 * wind + 0.6 * late + 0.1 * slam, 50, 11, dt);
    J.head.rotation.set(clamp(-(phi + J.chest.rotation.x) * 0.9 + nod, -1.15, 0.6), 0.14 * sin(t * 0.7 + h.seed) * h.calm, -roll * 0.6 + 0.1 * sin(t * 1.15 + h.seed) * c);

    // the pear hangs under it, leaning, and swings later than it does
    const lean = 0.72 + swing + 0.05 * sin(t * 1.6 + h.seed);
    AXIS.set(sin(-roll * 0.8 + 0.05 * sin(t * 1.35)), 0, 0);
    AXIS.y = cos(lean) * Math.sqrt(1 - AXIS.x ** 2);
    AXIS.z = sin(lean) * Math.sqrt(1 - AXIS.x ** 2);
    OFF.set(0, sin(lean), -cos(lean));
    J.pear.quaternion.setFromEuler(E.set(lean, 0, 0)).premultiply(Q1.setFromAxisAngle(Z.set(0, 0, 1), -AXIS.x));
    J.pear.position.copy(A).addScaledVector(AXIS, -0.86).addScaledVector(OFF, -0.4);
    J.pear.position.y -= 0.35 * (1 - p.k);
    J.pear.scale.setScalar(max(1e-4, p.k * (1 + 0.12 * sin(p.k * PI))));

    // arms: round the neck of the pear; thrown up after it; brought down with it
    Q.copy(J.root.quaternion).multiply(J.chest.quaternion);
    Q2.copy(Q).invert();
    for (const { n, s, from, l1, l2, d1, d2, hand } of h.arms) {
      const flail = 0.05 * sin(t * 6.1 + s) * (1 - c);
      B.copy(J.pear.position).addScaledVector(AXIS, 0.93 + 0.03 * s * sin(t * 1.7)).addScaledVector(OFF, 0.05);
      B.x += s * 0.29;
      B.sub(A).applyQuaternion(Q2); // as its chest sees it
      D.set(s * (0.34 + 0.05 * sin(t * 2.2 + s)), -0.06 + flail, 0.2).lerp(X.set(s * (0.29 - 0.08 * late), 0.52 - 0.12 * late, 0.1 + 0.2 * late), clamp(up)).lerp(X.set(s * 0.13, 0.02, 0.44), clamp(slam));
      H.lerpVectors(D, B, smooth(0, 1, c * p.k));
      A.copy(H).sub(from);
      const L = clamp(A.length(), 0.08, (l1 + l2) * 0.995), e = (l1 * l1 + L * L - l2 * l2) / (2 * L), out = Math.sqrt(max(0, l1 * l1 - e * e));
      A.normalize();
      // the elbow goes out, and back
      Y.set(s * 0.9, -0.15, -0.45).addScaledVector(A, -(s * 0.9 * A.x - 0.15 * A.y - 0.45 * A.z)).normalize();
      D.copy(from).addScaledVector(A, e).addScaledVector(Y, out);
      const ua = J['ua' + n], la = J['la' + n], ha = J['ha' + n];
      ua.quaternion.setFromUnitVectors(d1, X.copy(D).sub(from).normalize());
      la.position.copy(D);
      H.copy(from).addScaledVector(A, L);
      A.copy(H).sub(D).normalize();
      la.quaternion.setFromUnitVectors(d2, A);
      ha.position.copy(H);
      // palms on the pear, fingers round it
      B.set(-s, 0, 0.25);
      D.set(-s * 0.35, 0.2, 0.9).lerp(A, 1 - 0.7 * c);
      ha.quaternion.copy(facing(Q1, M5, D, B)).multiply(hand);
      A.copy(J.root.position).add(X.copy(rest.chest).applyQuaternion(J.root.quaternion));
    }

    // it kicks
    const kick = t * (5.2 + 2 * h.go) + h.seed;
    for (const [n, s] of SIDES) {
      const k = sin(kick + (s > 0 ? PI * 0.85 : 0)), w = 0.5 + 0.5 * strain;
      J['th' + n].rotation.set(-0.3 * c - 0.35 + (s > 0 ? 0.3 : 0) + 0.2 * k * w + 0.45 * up - 0.2 * slam, 0, s * (0.1 + 0.05 * k));
      J['sn' + n].rotation.set(0.75 + (s > 0 ? -0.15 : 0.35) * c + 0.35 * sin(kick + (s > 0 ? PI * 0.85 : 0) - 0.9) * w - 0.3 * up, 0, 0);
      J['ft' + n].rotation.set(0.45 + 0.15 * k, 0, 0);
    }

    // both wings, hard; their ends come after
    const wide = spring(f.wing, wind - 0.8 * hit, 80, 12, dt), amp = 0.42 + 0.12 * c;
    for (const [n, s] of SIDES) {
      J['wi' + n].rotation.set(0.12 * cos(h.wave), s * (0.1 + 0.08 * c + amp * beat + 0.15 * wide), s * (0.12 + 0.14 * cos(h.wave) + 0.22 * wide));
      J['wj' + n].rotation.set(0, s * (0.42 * sin(h.wave - 1) - 0.1), s * (0.1 * cos(h.wave - 0.9) + 0.1 * wide));
    }

    // flies, about the pear, or about it
    B.copy(J.pear.position).addScaledVector(AXIS, 0.45);
    B.lerpVectors(A, B, c);
    for (let i = 0; i < 5; i++) {
      const g = J['fly' + i], u = t * (1.5 + 0.23 * i) + i * 2.4 + h.seed, r = 0.6 + 0.09 * sin(t * 2.7 + i * 1.9);
      const place = (v, w) => v.set(cos(w) * r, 0.34 * sin(w * 1.7 + i) + 0.07 * sin(w * 6.3), sin(w) * r * 0.92).add(B);
      place(X, u);
      place(Y, u + 0.05);
      g.position.copy(X);
      g.rotation.set(0, Math.atan2(Y.x - X.x, Y.z - X.z), 0.5 * sin(t * 9 + i));
    }
  },
};

// one of its pears by itself. mat: another skin than its own, dressed as 'cherub' (js/locals.js)
let loose;
export function loosePear(M, mat = M.mat) {
  const { main, j, k, rig } = M.host;
  if (!loose) {
    const g = main.geometry, me = main.skeleton.bones.indexOf(j.pear), { skinIndex: S, skinWeight: W } = g.attributes, I = g.index.array, keep = [];
    const mine = (v) => W.getX(v) > 0.5 && S.getX(v) === me;
    for (let i = 0; i < I.length; i += 3) if (mine(I[i]) && mine(I[i + 1]) && mine(I[i + 2])) keep.push(I[i], I[i + 1], I[i + 2]);
    loose = new T.BufferGeometry();
    // only what is there
    const used = [...new Set(keep)], to = new Map(used.map((v, i) => [v, i]));
    for (const n in g.attributes) if (!n.startsWith('skin')) {
      const o = g.attributes[n], z = o.itemSize, out = new o.array.constructor(used.length * z);
      used.forEach((v, i) => { for (let c = 0; c < z; c++) out[i * z + c] = o.array[v * z + c]; });
      loose.setAttribute(n, new T.BufferAttribute(out, z, o.normalized));
    }
    loose.setIndex(keep.map((v) => to.get(v)));
    loose.translate(...rig.FRAMES[rig.BONES.pear].o.map((v) => -v));
    loose.userData.keep = true;
  }
  const m = new T.Mesh(loose, mat);
  m.scale.setScalar(k.size);
  m.castShadow = true;
  return m;
}
