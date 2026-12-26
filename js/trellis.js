// The trellises of the Painted Orchards and the golden strands between them, for whoever goes about on them (js/boss_widow.js) or cuts them down. Neither
// knows anything of a fight: it says when.
//   await loadTrellis()                        once, before the first of them
//   const a = new Trellis({ scale: 2 })        a.root is yours to place and turn. It is 3 of its own metres high and 1.4 wide, and stands across its own z
//   a.anchor                                   an Object3D in the gold ring on top, 2.93 up: tie a strand here. When it is cut the ring falls, and this with it
//   a.cut({ dir: [x, z] })                     it breaks and goes down, away from the blow; a.state: 'whole', 'falling', 'cut', 'mending'
//   a.shake(k)                                 struck, but not through: it quivers and sheds petals
//   a.mend(seconds)                            the pieces go back, and the gold holds them. 0: at once
//   a.clear(seconds)                           what lies about sinks away
//   a.update(t, dt); a.free()
//   const s = new Strand(a.anchor, b.anchor)   s.mesh belongs in the scene itself, not in anything that is turned or scaled
//   s.at(q, v)                                 the place q along it, 0 to 1, in the world. Give M.strand = s to the Widow, and hang M.hook there
//   s.bear(q, deep)                            it gives that many metres where somebody hangs from it; deep 0, and nobody does
//   s.cut(q)                                   it parts there, and each end falls from what it is tied to. s.mend(), s.update(t, dt, floor), s.free()
import { T, charMat, clamp, glowMat, lerp } from './gfx.js';
import { unpack } from './mesh.js';
import { smooth } from './limbs.js';
import { Loose } from './shelfcues.js';
import { Petals, Threads, V, dress, painted, skeleton, turn } from './orchardbody.js';

const { sin, cos, max, min, PI, exp, hypot } = Math;
let shape;
export const loadTrellis = () => Promise.all([import('./mesh/trellis.js'), painted('trellis')]).then(([m]) => (shape = m.default));

// what comes down, when, how thick it lies, and which way it goes besides
const FALL = { key: [0, 0.06, 0], arcL: [0.05, 0.12, 1], arcR: [0.09, 0.12, -1], colL: [0.17, 0.13, 0.7], colR: [0.24, 0.13, -0.7] },
  UP = Object.keys(FALL).reverse(); // what goes back first
const A = V(), B = V(), Q = new T.Quaternion();

export class Trellis {
  constructor({ scale = 1, floor = null } = {}) {
    const root = (this.root = new T.Group()), body = new T.Group(), mat = (this.mat = charMat(0xffe6c0, 0.22));
    root.add(body);
    root.scale.setScalar(scale);
    this.M = { root, body, mat };
    this.u = dress(mat, 'trellis'); // uFlash and uFlashC, as everybody has them
    this.J = skeleton(this.M, 'trellis', unpack(shape.main));
    body.children.at(-1).boundingSphere.set(V(0, 1.5, 0), 4.5);
    this.anchor = new T.Object3D();
    this.anchor.position.set(0, 0.112, 0);
    this.J.key.add(this.anchor);
    this.loose = Object.fromEntries(UP.map((n) => [n, new Loose(this.J[n])]));
    this.petals = new Petals(root, 56);
    Object.assign(this, { floor, state: 'whole', t: 0, quiver: 0, sunk: 0, from: {} });
  }
  get low() {
    return this.floor ?? this.root.position.y;
  }
  shed(n, name = 'key', v) {
    this.J[name].getWorldPosition(A);
    this.petals.burst(A, n, { v, wide: 2.2, floor: this.low, k: this.root.scale.y });
  }
  shake(k = 1) {
    this.quiver = max(this.quiver, k);
    if (this.state === 'whole') for (const n of ['arcL', 'arcR']) this.shed(Math.round(4 * k), n, [0, 0.4, 0]);
  }
  cut({ dir = [0, 1] } = {}) {
    if (this.state === 'falling' || this.state === 'cut') return;
    if (this.state === 'mending') this.whole();
    const l = hypot(...dir) || 1;
    Object.assign(this, { state: 'falling', t: 0, dir: [dir[0] / l, dir[1] / l] });
    this.quiver = 1.4;
    for (const n of ['arcL', 'arcR', 'key']) this.shed(12, n, [this.dir[0], 1.6, this.dir[1]]);
  }
  whole() {
    for (const n of UP) {
      this.loose[n].back();
      this.J[n].position.copy(this.J[n].at);
      this.J[n].quaternion.copy(this.J[n].rest);
    }
    Object.assign(this, { state: 'whole', sunk: 0, sinking: 0 });
    this.root.visible = true;
  }
  mend(seconds = 1.4) {
    if (this.state === 'whole') return;
    if (!seconds) return this.whole();
    this.root.visible = true;
    for (const n of UP) {
      this.loose[n].on = false;
      const b = this.J[n];
      this.from[n] = [b.position.clone(), b.quaternion.clone()];
    }
    Object.assign(this, { state: 'mending', t: 0, long: seconds, sunk: 0, sinking: 0 });
  }
  clear(seconds = 1.2) {
    this.sinking = 1 / max(0.01, seconds);
  }
  update(t, dt) {
    const { J, root, M } = this, k = root.scale.y || 1;
    this.t += dt;
    this.quiver *= exp(-3.2 * dt);
    const q = this.quiver * 0.02;
    M.body.rotation.set(q * sin(t * 43), 0, q * sin(t * 37 + 1));
    if (this.sinking) {
      this.sunk = min(1, this.sunk + dt * this.sinking);
      if (this.sunk >= 1) root.visible = false;
    }
    // what stays standing sinks as well
    J.base.position.y = J.base.at.y - 1.5 * this.sunk ** 2;
    if (this.state === 'falling' || this.state === 'cut') {
      const [x, z] = this.dir, yaw = root.rotation.y, c = cos(yaw), s = sin(yaw);
      for (const n in FALL) {
        const [when, thick, out] = FALL[n], L = this.loose[n];
        if (!L.on && this.t >= when) {
          // its own left, in the world
          const w = out * 0.8, wx = c * w, wz = -s * w, r = () => (Math.random() - 0.5) * 0.5, tall = n[0] === 'c' ? 1 : 0.7;
          L.drop({ v: [x * 1.25 * tall + wx + r(), n === 'key' ? 1.9 : 0.5, z * 1.25 * tall + wz + r()], spin: [z * 2.3 + r(), out * 0.8 + r(), -x * 2.3 + r()], floor: this.low, thick, life: 1e9, bounce: 0.2, flat: n[0] === 'c' ? [x * c - z * s, 0, x * s + z * c] : [0, 0, 1] });
        }
        const had = L.met;
        L.update(dt);
        if (L.met && !had) (this.shed(n === 'key' ? 3 : 7, n, [0, 0.8, 0]), (this.quiver = max(this.quiver, 0.5)));
        if (this.sunk && L.on) J[n].position.y -= 0.5 * this.sunk ** 2;
      }
      if (this.t > 1.7) this.state = 'cut';
    } else if (this.state === 'mending') {
      const p = this.t / this.long;
      UP.forEach((n, i) => {
        const e = smooth(i * 0.12, i * 0.12 + 0.5, p), [p0, q0] = this.from[n], b = J[n];
        b.position.lerpVectors(p0, b.at, e);
        b.position.y += 0.35 * sin(e * PI);
        b.quaternion.slerpQuaternions(q0, b.rest, e);
        b.scale.setScalar(1);
      });
      if (p >= 1) (this.whole(), (this.quiver = 0.35));
    }
    for (let i = 0; i < 4; i++) turn(J['pear' + i], 0.07 * sin(t * 1.3 + i * 2) + this.quiver * 0.4 * sin(t * 9 + i), 0, 0.06 * sin(t * 1.1 + i * 3) + this.quiver * 0.4 * sin(t * 8 + i * 2));
    this.petals.update(t, dt);
  }
  free() {
    this.root.removeFromParent();
    this.petals.free();
    this.M.drop();
    this.mat.dispose();
  }
}

const where = (o, v) => (o.isObject3D ? (o.updateWorldMatrix(true, false), v.setFromMatrixPosition(o.matrixWorld)) : v.copy(o));
const SEG = 28;
export class Strand {
  // a, b: Object3Ds or places in the world. sag: how much it hangs, beside how far it runs. r: how thick, in metres of the world
  constructor(a, b, { sag = 0.035, r = 0.016 } = {}) {
    Object.assign(this, { ends: [a, b], sag, r, a: V(), b: V(), state: 'whole', dip: 0, deep: 0, on: 0.5, to: 0.5, hum: 0, thin: 1 });
    this.t = new Threads(2, SEG, r);
    this.mat = glowMat();
    this.mesh = new T.Mesh(this.t.geo, this.mat);
    this.mesh.frustumCulled = false;
    this.half = [0, 1].map(() => Array.from({ length: SEG + 1 }, () => ({ p: V(), o: V() })));
    this.update(0, 0);
  }
  at(q, v = V()) {
    q = clamp(q, 0, 1);
    v.lerpVectors(this.a, this.b, q);
    const w = q < this.on ? q / max(0.01, this.on) : (1 - q) / max(0.01, 1 - this.on); // 1 where somebody hangs
    v.y -= this.sag * this.long * 4 * q * (1 - q) + this.dip * w ** 1.25 - this.hum * sin(this.clock * 38) * sin(q * PI) * 0.12;
    return v;
  }
  bear(q, deep = 0.3) {
    if (deep && this.dip < 0.02) this.on = q;
    this.to = q;
    this.deep = deep;
  }
  cut(q = 0.5) {
    if (this.state === 'cut') return;
    q = clamp(q, 0.03, 0.97);
    this.half.forEach((h, j) => {
      this[j ? 'l1' : 'l0'] = 0;
      h.forEach((n, i) => {
        this.at(j ? 1 - (i / SEG) * (1 - q) : (i / SEG) * q, n.p);
        // it springs back from where it parted
        n.o.copy(n.p).addScaledVector(A.subVectors(this.b, this.a).normalize(), (j ? -1 : 1) * 0.03 * (i / SEG) ** 2);
        if (i) this[j ? 'l1' : 'l0'] += n.p.distanceTo(h[i - 1].p);
      });
    });
    Object.assign(this, { state: 'cut', dip: 0, deep: 0, thin: 1, since: 0 });
  }
  mend() {
    Object.assign(this, { state: 'whole', thin: 1, hum: 1 });
  }
  // pluck it
  strum(k = 1) {
    this.hum = max(this.hum, k);
  }
  // life: how long the cut ends last
  update(t, dt, floor = 0, life = Infinity) {
    this.clock = t;
    where(this.ends[0], this.a);
    where(this.ends[1], this.b);
    this.long = this.a.distanceTo(this.b);
    if (this.state === 'whole') {
      const e = 1 - exp(-9 * dt);
      this.dip = lerp(this.dip, this.deep, e);
      this.on = lerp(this.on, this.to, 1 - exp(-20 * dt));
      this.hum *= exp(-4 * dt);
      this.t.set(0, (q, v) => this.at(q, v), this.r);
      this.t.set(1, null);
    } else {
      this.since += dt;
      const N = max(1, Math.ceil(dt / 0.012)), h = min(dt, 0.05) / N, thin = clamp((life - this.since) * 2, 0, 1);
      this.half.forEach((c, j) => {
        const l = this[j ? 'l1' : 'l0'] / SEG;
        for (let s = 0; s < N && h > 0; s++) {
          for (const n of c) {
            A.subVectors(n.p, n.o).multiplyScalar(exp(-1.5 * h));
            n.o.copy(n.p);
            n.p.add(A);
            n.p.y -= 13 * h * h;
            if (n.p.y < floor + this.r) (n.p.setY(floor + this.r), n.p.lerp(n.o, 0.5).setY(floor + this.r));
          }
          for (let i = 0; i < 14; i++) {
            c[0].p.copy(j ? this.b : this.a);
            for (let m = 1; m <= SEG; m++) {
              const p = c[m - 1].p, q = c[m].p, d = A.subVectors(q, p).length() || 1e-6, pull = (d - l) / d;
              if (pull < 0) continue;
              if (m === 1) q.addScaledVector(A, -pull);
              else (p.addScaledVector(A, pull * 0.5), q.addScaledVector(A, -pull * 0.5));
            }
          }
        }
        this.t.set(j, thin > 0 ? (q, v) => v.copy(c[Math.round(q * SEG)].p) : null, this.r * thin);
      });
    }
    this.t.done();
  }
  free() {
    this.mesh.removeFromParent();
    this.t.geo.dispose();
    this.mat.dispose();
  }
}
