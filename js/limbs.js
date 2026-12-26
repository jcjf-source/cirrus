// What everything on two legs has in common (js/hero.js, js/host.js): bones, arms and legs that find their own way to a hand or a
// foothold, a gait, and springs.
import { T, clamp, lerp } from './gfx.js';
import { SIZE } from './herorig.js';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
// all of these work in place
export const spring = (s, target, k, c, dt) => {
  s.v = (s.v + k * (target - s.x) * dt) / (1 + c * dt + k * dt * dt);
  s.x += s.v * dt;
  return s.x;
};
// arrives without overshooting and keeps the speed it had, however often the goal moves: w is how fast, about 4 / w seconds in all
export const glide = (s, target, w, dt) => {
  const d = s.x - target,
    e = Math.exp(-w * dt),
    q = (s.v + w * d) * dt;
  s.v = (s.v - w * q) * e;
  s.x = target + (d + q) * e;
  return s.x;
};
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const M = new T.Matrix4(),
  X = V(),
  Z = V(),
  D = V(),
  E = V(),
  Q = V(),
  Wr = V(),
  S = V(),
  G2 = V(),
  H = V(),
  U = V(),
  q1 = new T.Quaternion(),
  q2 = new T.Quaternion();
// a rotation whose Y is y and whose Z is as near z as it can be
export const frame = (q, y, z) => {
  X.crossVectors(y, z).normalize();
  Z.crossVectors(X, y);
  return q.setFromRotationMatrix(M.makeBasis(X, y, Z));
};
// two bones from S towards Wr: leaves the elbow in E, the bend direction in Q, and Wr where the limb really ends
function bend(a, b, pole) {
  D.subVectors(Wr, S);
  const L = clamp(D.length(), 0.08, a + b - 0.003);
  D.normalize();
  const x = (a * a - b * b + L * L) / (2 * L),
    h = Math.sqrt(Math.max(0, a * a - x * x));
  Q.copy(pole).addScaledVector(D, -pole.dot(D)).normalize();
  E.copy(S).addScaledVector(D, x).addScaledVector(Q, h);
  Wr.copy(S).addScaledVector(D, L);
}
// One foot in its stride, u 0..1: on the ground sliding back from +half to -half for the first `stance`, then swinging forward.
export const foot = { z: 0, y: 0, pitch: 0 };
export function stride(u, stance, half, lift = 0.36) {
  if (u < stance) {
    const q = u / stance;
    foot.z = half * (1 - 2 * q);
    foot.pitch = q < 0.25 ? -0.3 * (1 - q * 4) : 0.75 * smooth(0.55, 1, q);
    foot.y = 0.13 * Math.max(0, Math.sin(foot.pitch));
  } else {
    const q = (u - stance) / (1 - stance),
      e = q * q * (3 - 2 * q);
    foot.z = -half + 2 * half * e + 0.1 * Math.sin(Math.PI * q) * q;
    foot.y = lift * Math.sin(Math.PI * q ** 0.75) * (1 - q * 0.25) + 0.088 * (1 - q) ** 3;
    foot.pitch = lerp(0.75 + 0.55 * Math.sin(Math.PI * Math.min(1, q * 1.6)), -0.3, smooth(0.25, 0.95, q));
  }
  return foot;
}

// a row of numbers, evenly spaced over 0..1, read at u
export const row = (v, u) => {
  const q = clamp(u, 0, 1) * (v.length - 1),
    i = Math.min(v.length - 2, q | 0);
  return v[i] + (v[i + 1] - v[i]) * (q - i);
};

export class Limbs {
  size = SIZE; // how long everything is; whoever is built differently brings their own
  // the skeleton: names and rest frames as in js/herorig.js; anything after the gladiator's own bones hangs where `on` says
  // used: the numbers of the bones that move any of the shape, in the order it counts them. The rest are there to be posed, and cost nothing
  bones(body, names, frames, on = {}, used = null) {
    const J = (this.j = {}),
      list = frames.map((_, i) => {
        const b = new T.Bone();
        b.name = Object.keys(names)[i];
        J[b.name] = b;
        return b;
      }),
      inv = frames.map((f) =>
        new T.Matrix4()
          .makeBasis(V(...f.x), V(...f.y), V(...f.z))
          .setPosition(...f.o)
          .invert(),
      );
    this.hips = J.hips;
    this.torso = J.torso;
    this.head = J.head;
    J.torso.position.y = this.size.waist;
    J.head.position.y = this.size.neck;
    J.hips.add(J.torso, J.front, J.back);
    for (const k of ['front', 'back']) J[k].position.set(...frames[names[k]].o.map((v, i) => v - frames[names.hips].o[i]));
    J.torso.add(J.head, J.shR, J.uaR, J.laR, J.haR, J.shL, J.uaL, J.laL, J.haL);
    body.add(J.hips, J.thR, J.snR, J.ftR, J.thL, J.snL, J.ftL, J.skR, J.skL);
    for (const [k, p] of Object.entries(on)) {
      const a = frames[names[k]].o,
        b = frames[names[p]].o;
      J[p].add(J[k]);
      J[k].position.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    }
    const as = (n) => frame(new T.Quaternion(), V(...frames[names[n]].y), V(...frames[names[n]].z));
    this.rest = { R: as('uaR'), L: as('uaL') };
    this.sh = { R: V(...this.size.shR), L: V(...this.size.shL) };
    this.breath = 0;
    if (!used) return new T.Skeleton(list, inv);
    const moves = (b) => used.includes(list.indexOf(b)) || b.children.some(moves);
    for (const b of list) if (!moves(b)) b.removeFromParent();
    return new T.Skeleton(
      used.map((i) => list[i]),
      used.map((i) => inv[i]),
    );
  }
  // reach for the hilt (grip, along `hilt`) with weight `on`, or hang loose at `free`. All in the torso's space
  arm(n, grip, free, on, pole, hilt) {
    const J = this.j,
      q0 = this.rest[n];
    H.lerpVectors(free, grip, on);
    S.copy(this.sh[n]);
    // the collarbone gives a little towards the reach
    U.subVectors(H, S);
    S.addScaledVector(U, 0.09);
    S.y += 0.05 * smooth(-0.25, 0.45, U.y) + this.breath * 0.6;
    Wr.copy(H);
    bend(this.size.arm, this.size.fore + this.size.palm * 0.6, pole);
    // the fist turns around the hilt until the wrist is straight
    U.subVectors(H, E).normalize();
    G2.copy(U);
    if (on > 0) G2.addScaledVector(hilt, -U.dot(hilt) * on).normalize();
    Wr.copy(H).addScaledVector(G2, -this.size.palm);
    bend(this.size.arm, this.size.fore, pole);
    U.subVectors(S, E).normalize();
    frame(J['ua' + n].quaternion, U, Q.negate());
    J['ua' + n].position.copy(S);
    if (q0) {
      J['sh' + n].position.copy(S);
      J['sh' + n].quaternion.copy(q0).slerp(J['ua' + n].quaternion, this.size.give ?? 0.42);
    }
    U.subVectors(E, Wr).normalize();
    frame(J['la' + n].quaternion, U, Q);
    J['la' + n].position.copy(E);
    // hand: thumb to the blade when it grips, thumb to the elbow's fold when it hangs
    const h = J['ha' + n];
    U.negate(); // along the forearm
    D.copy(Q).addScaledVector(U, -Q.dot(U)).normalize();
    frame(q1, D, U);
    if (on > 0) {
      frame(q2, hilt, G2);
      q1.slerp(q2, on);
    }
    h.quaternion.copy(q1);
    h.position.copy(Wr).addScaledVector(U.set(0, 0, 1).applyQuaternion(q1), this.size.palm);
  }
  // a leg from the hip to a foothold in the body's space; tells how far the thigh is raised
  leg(n, s, at, pitch, turn = 0) {
    const J = this.j;
    S.set(s * this.size.hipX, this.size.hipY ?? -0.05, 0)
      .applyQuaternion(this.hips.quaternion)
      .add(this.hips.position);
    Wr.copy(at);
    G2.set(s * 0.14 + turn, 0, 1);
    bend(this.size.thigh, this.size.shin, G2);
    const th = J['th' + n];
    U.subVectors(S, E).normalize();
    th.position.copy(S);
    frame(th.quaternion, U, Q);
    const phi = Math.atan2(E.z - S.z, S.y - E.y);
    J['sk' + n].position.copy(S);
    J['sk' + n].quaternion.copy(this.hips.quaternion).slerp(th.quaternion, 0.72);
    U.subVectors(E, Wr).normalize();
    J['sn' + n].position.copy(E);
    frame(J['sn' + n].quaternion, U, Q);
    J['ft' + n].position.copy(Wr);
    J['ft' + n].rotation.set(pitch, s * (this.size.toe ?? 0.16) + turn, 0, 'YXZ');
    return phi;
  }
}

/* ---------- feet that stay where they are put ---------- */
// Each foot is planted in the world and stays there until it is lifted: by the stride when he walks, or because he has turned or
// shifted too far from it. So nothing slides, whichever way he goes. home: where each foot would like to be, in his own space.
export class Feet {
  constructor() {
    this.f = [0, 1].map(() => ({ s: 1, dur: 0.3, x: 0, z: 0, x0: 0, z0: 0, y: 0, pitch: 0, high: 0.1, done: false, lx: 0, lz: 0, g: 0 }));
    this.on = false;
    this.need = 0; // how far the furthest planted foot is from under the hips
  }
  // step: a stride out of js/moves.js, instead of the plain one
  // o: { dt, x, z, yaw, k (scale), vx, vz (of the ground covered, in metres a second), c (stride 0..1), stance, period, go 0..1, lift, loose, quick, slack }
  update(o, home) {
    const cs = Math.cos(o.yaw),
      sn = Math.sin(o.yaw),
      k = o.k,
      moving = o.go > 0.14;
    this.landed = -1;
    this.need = 0;
    for (let i = 0; i < 2; i++) {
      const f = this.f[i],
        g = this.f[1 - i],
        [hx, hz] = home[i];
      if (!this.on || o.loose || Math.hypot(f.x - o.x, f.z - o.z) > 2.4 * k) {
        // in the air, or carried off: they come with him, and find their places on the way
        const e = this.on && o.loose ? 1 - Math.exp(-16 * o.dt) : 1;
        f.lx += (hx - f.lx) * e;
        f.lz += (hz - f.lz) * e;
        f.x = o.x + (f.lx * cs + f.lz * sn) * k;
        f.z = o.z + (f.lz * cs - f.lx * sn) * k;
        f.s = 1;
        f.y += (0 - f.y) * e;
        f.pitch += (0 - f.pitch) * e;
        continue;
      }
      const u = (o.c + i * 0.5) % 1,
        // how much of a run it is; a stride broken off is let down, not dropped
        G = (f.g += (o.go - f.g) * (1 - Math.exp(-(o.go < f.g ? 13 : 40) * o.dt)));
      if (u < o.stance) f.done = false;
      let lx = f.x - o.x,
        lz = f.z - o.z,
        X = (lx * cs - lz * sn) / k,
        Z = (lx * sn + lz * cs) / k;
      const ex = X - hx,
        ez = Z - hz,
        far = Math.hypot(ex, ez);
      if (f.s >= 1) {
        const lift = moving ? (u >= o.stance && u < o.stance + 0.3 && !f.done) || (far > 0.72 && g.s >= 1) : far > (o.slack ?? 0.1) && (g.s >= 1 || (o.quick && g.s > 0.45)) && far >= Math.hypot(g.lx - home[1 - i][0], g.lz - home[1 - i][1]) - (g.s < 1 ? 9 : 0.001);
        if (lift) {
          f.s = 0;
          f.x0 = f.x;
          f.z0 = f.z;
          f.done = moving;
          f.dur = moving ? Math.max(0.16, (1 - (u < o.stance ? o.stance : u)) * o.period) : o.quick ? 0.15 : 0.3;
          f.high = moving ? o.lift : Math.min(0.13, 0.05 + far * 0.18);
          f.p0 = f.pitch;
          f.y0 = f.y;
          f.run = moving;
        }
      }
      if (f.s < 1) {
        f.s = Math.min(1, f.s + o.dt / f.dur);
        if (f.s === 1 && moving && f.run) this.landed = i;
        const q = f.s,
          left = (1 - q) * f.dur,
          // where it will come down, if nothing changes
          ahead = left + (f.run ? (o.stance * o.period) / 2 : 0.05),
          tx = o.x + (hx * cs + hz * sn) * k + o.vx * ahead,
          tz = o.z + (hz * cs - hx * sn) * k + o.vz * ahead,
          own = f.run && o.step,
          e = own ? row(own.we, q) : f.run ? q * q * (3 - 2 * q) : smooth(0, 1, q);
        f.x = lerp(f.x0, tx, e);
        f.z = lerp(f.z0, tz, e);
        if (own) {
          // it starts from however it stood
          const from = (1 - q) ** 3;
          f.y = row(own.wy, q) * G + (f.y0 - own.wy[0] * G) * from;
          f.pitch = row(own.wp, q) * G + (f.p0 - own.wp[0] * G) * from;
        } else {
          f.y = f.high * Math.sin(Math.PI * q ** 0.75) * (1 - q * 0.25) + 0.13 * Math.max(0, Math.sin(f.p0)) * (1 - q) ** 3;
          f.pitch = f.run ? lerp(f.p0 + 0.55 * Math.sin(Math.PI * Math.min(1, q * 1.6)) * o.go, -0.3 * o.go, smooth(0.25, 0.95, q)) : f.p0 * (1 - q) + 0.35 * f.high * 8 * Math.sin(Math.PI * q) * (1 - q);
        }
        lx = f.x - o.x;
        lz = f.z - o.z;
        X = (lx * cs - lz * sn) / k;
        Z = (lx * sn + lz * cs) / k;
      } else {
        // heel, sole, toe
        const q = moving ? clamp(u / o.stance, 0, 1) : 0.4,
          back = clamp((-Z - 0.2) * 1.9, 0, 0.6),
          want = moving && u < o.stance + 0.3 ? (o.step ? row(o.step.sp, q) * G : q < 0.25 ? -0.3 * (1 - q * 4) * o.go : 0.75 * smooth(0.55, 1, q) * o.go) : back;
        f.pitch += (want - f.pitch) * (1 - Math.exp(-(moving ? 40 : 16) * o.dt));
        f.y = o.step && moving ? row(o.step.sy, q) * G : 0.13 * Math.max(0, Math.sin(f.pitch));
        this.need = Math.max(this.need, Math.hypot(X - hx * 0.55, Z));
      }
      f.lx = X;
      f.lz = Z;
    }
    this.on = true;
    return this.f;
  }
}
