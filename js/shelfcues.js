// How those who wait on the Halcyon Shelf are told what to act (js/boss_shelf.js). The fight says which cue and how far through it is:
//   M.court = { move: 'slam', progress: 0..1, phase: 1, crowned }
// and the body poses for it. A cue nobody knows, 'idle', or no M.court at all, and it goes by M.move and M.atk as everybody else does.
// Whatever strikes in a cue arrives at progress HIT.
import { T, angDiff, clamp, lerp } from './gfx.js';
import { glide, smooth } from './limbs.js';

export const HIT = 0.6;
const { max, min, atan2, exp } = Math;
const EASE = {
  soft: (q) => q * q * (3 - 2 * q),
  // gathering speed, as a blow does and anything that falls
  fall: (q) => q * q,
  // at once, and then settling
  land: (q) => 1 - (1 - q) ** 3,
  even: (q) => q,
};

// Reads a score. A cue is { keys: [[progress, pose, ease]], w (how closely he follows it), snap (begin there at once), busy, tick(x, t, u) }.
// A pose names every channel. It sets out from wherever he is, unless the first key is at 0
export class Player {
  constructor(M) {
    Object.assign(this, { M, cue: null, name: null, u: 0, t: 0, rate: 0, from: {}, fresh: false });
  }
  // now: { channel: value }, how he stands
  read(cues, now, dt) {
    const c = this.M.court,
      cue = (c && cues[c.move]) || null,
      u = clamp(c?.progress ?? 0, 0, 1);
    this.fresh = !!cue && (c.move !== this.name || cue !== this.cue || u < this.u - 0.35);
    if (this.fresh) {
      Object.assign(this.from, now);
      this.t = 0;
      const first = cue.keys[0][1];
      if ('a' in first) this.from.a = first.a + angDiff(first.a, this.from.a); // the shorter way round
    } else this.t += dt;
    this.was = this.fresh ? 0 : this.u;
    this.rate = this.fresh || !cue || dt <= 0 ? 0 : clamp((u - this.u) / dt, 0, 5);
    this.cue = cue;
    this.name = cue ? c.move : null;
    this.u = u;
    return cue;
  }
  // has it just gone past here? True as well when it was begun beyond it
  past(u) {
    return this.cue && this.u >= u && (this.was < u || this.fresh);
  }
  // He follows a pose a little late, so the pose is read a little ahead: what lands at HIT is there at HIT
  at(out) {
    const { keys, w = 28 } = this.cue,
      u = min(1, this.u + (this.rate * 1.7) / w);
    let A = this.from, a = 0, i = 0;
    while (i < keys.length && keys[i][0] <= u) ((A = keys[i][1]), (a = keys[i][0]), i++);
    if (i >= keys.length) return Object.assign(out, A);
    const [b, B, ease = 'soft'] = keys[i],
      q = EASE[ease]((u - a) / (b - a || 1));
    for (const c in B) out[c] = lerp(A[c] ?? B[c], B[c], q);
    return out;
  }
}
// a set of channels, each on a spring of its own
export class Channels {
  constructor(rest) {
    this.s = Object.fromEntries(Object.entries(rest).map(([c, x]) => [c, { x, v: 0 }]));
    this.x = { ...rest };
  }
  go(want, w, dt) {
    for (const c in this.x) this.x[c] = dt > 0 ? glide(this.s[c], want[c], w, dt) : (this.s[c].x = want[c]);
    return this.x;
  }
  set(want) {
    for (const c in this.x) ((this.x[c] = this.s[c].x = want[c]), (this.s[c].v = 0));
  }
}

// how far the fight itself has tipped him forward, so that nobody falls twice as far as he should
const U = new T.Vector3();
export function pitched(root) {
  U.set(0, 1, 0).applyQuaternion(root.quaternion);
  const y = root.rotation.y;
  return atan2(U.x * Math.sin(y) + U.z * Math.cos(y), U.y);
}
export const rest = (want, had) => (want > 0 ? max(0, want - max(0, had)) : min(0, want - min(0, had)));

/* ---------- what comes off ---------- */
const P = new T.Vector3(),
  S = new T.Vector3(),
  N = new T.Vector3(),
  Q = new T.Quaternion(),
  Q2 = new T.Quaternion(),
  W = new T.Matrix4(),
  I = new T.Matrix4();
// A bone that has let go of the rest of him. It falls in the world, not in his arms; update() last of all, once everything else is posed.
//   floor: where it comes to rest. flat: which way it lies there (its own axis, or null). thick: how high over the floor
//   wet: it is let down slowly through the floor instead. life: seconds, and then it is gone. blow(v, t, dt): anything else that moves it
export class Loose {
  constructor(bone) {
    Object.assign(this, { bone, on: false, p: new T.Vector3(), q: new T.Quaternion(), s: new T.Vector3(1, 1, 1), v: new T.Vector3(), w: new T.Vector3(), t: 0 });
  }
  drop({ v = [0, 0, 0], spin = [0, 0, 0], floor = 0, flat = null, thick = 0.1, wet = false, life = 9, heavy = 1, bounce = 0.28, blow = null }) {
    this.bone.updateWorldMatrix(true, false);
    this.bone.matrixWorld.decompose(this.p, this.q, this.s);
    const k = (this.k = this.s.y || 1);
    this.v.fromArray(v).multiplyScalar(k);
    this.w.fromArray(spin);
    Object.assign(this, { on: true, t: 0, floor, flat: flat && new T.Vector3(...flat), thick: thick * k, wet, life, heavy, bounce, blow, met: false, size: 1, since: 0 });
    return this;
  }
  back() {
    this.on = false;
    this.bone.scale.setScalar(1);
  }
  update(dt) {
    if (!this.on) return;
    const { p, q, v, w, k } = this;
    dt = min(dt, 0.05);
    this.t += dt;
    if (this.blow) this.blow(this, dt);
    else if (this.wet && p.y < this.floor + this.thick) {
      if (!this.met) ((this.met = true), (v.y *= 0.25));
      // it bobs, fills, and goes under
      const under = this.floor + this.thick - p.y;
      v.y += ((-0.62 * k - v.y) * 3.2 + max(0, 0.45 - this.since) * under * 26) * dt;
      v.x *= exp(-3 * dt);
      v.z *= exp(-3 * dt);
      w.multiplyScalar(exp(-1.6 * dt));
      this.since += dt;
    } else {
      v.y -= 13 * this.heavy * k * dt;
      if (p.y + v.y * dt < this.floor + this.thick && v.y < 0) {
        p.y = this.floor + this.thick;
        v.y = v.y < -1.2 * k ? -v.y * this.bounce : 0;
        v.x *= 0.6;
        v.z *= 0.6;
        w.multiplyScalar(0.5);
        this.met = true;
      }
      if (this.met && this.flat) {
        // slabs lie down
        N.copy(this.flat).applyQuaternion(q);
        const up = N.y < 0 ? -1 : 1;
        Q2.setFromUnitVectors(N, U.set(0, up, 0));
        q.slerp(Q.copy(Q2).multiply(q), 1 - exp(-9 * dt));
      }
    }
    p.addScaledVector(v, dt);
    const a = w.length() * dt;
    if (a > 1e-5) q.premultiply(Q.setFromAxisAngle(N.copy(w).normalize(), a));
    this.size = 1 - smooth(this.life - 0.7, this.life, this.t);
    this.put();
  }
  put() {
    const b = this.bone;
    b.parent.updateWorldMatrix(true, false);
    W.compose(this.p, this.q, S.copy(this.s).multiplyScalar(max(1e-4, this.size))).premultiply(I.copy(b.parent.matrixWorld).invert());
    W.decompose(b.position, b.quaternion, b.scale);
  }
}
// carries a bone from where it hangs (0) to somewhere in the world (1)
export function toward(bone, p, q, s, k) {
  if (k <= 0) return;
  bone.parent.updateWorldMatrix(true, false);
  W.compose(p, q, S.setScalar(s)).premultiply(I.copy(bone.parent.matrixWorld).invert());
  W.decompose(P, Q, S);
  bone.position.lerp(P, k);
  bone.quaternion.slerp(Q, k);
  bone.scale.lerp(S, k);
}
