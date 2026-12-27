// The locals who have no hands to speak of (the Orchard Maw is one). Where js/host.js has one skeleton for all its people, each of these brings bones
// of its own, in js/localrig.js: { K, floor, front, side, back, bones: { name: [x, y, z in the painting's pixels, whose it is] } }. This stands
// them up, and keeps count of the blow and of the ground covered; how it moves is its own `move(h, t, dt, a)`.
import { T, CASTER, angDiff, clamp, damp } from './gfx.js';
import { standIn } from './standin.js';

const HERE = new T.Matrix4();
export class Creature {
  constructor(M, mat, glow, K, shape, rig) {
    Object.assign(this, { M, k: K, glow, root: M.root, body: M.body, rig });
    this.body.scale.setScalar(K.size);
    // j: each bone by its name. rest: where it is from its parent as it was sculpted
    const names = Object.keys(rig.BONES), all = names.map(() => new T.Bone());
    this.j = Object.fromEntries(names.map((n, i) => [n, all[i]]));
    this.rest = {};
    names.forEach((n, i) => {
      const o = rig.FRAMES[i].o, up = rig.parent[n], from = up ? rig.FRAMES[rig.BONES[up]].o : [0, 0, 0];
      (up ? this.j[up] : this.body).add(all[i]);
      all[i].rotation.order = 'YXZ';
      this.rest[n] = all[i].position.set(...o.map((v, k) => v - from[k])).clone();
    });
    const sk = new T.Skeleton(shape.used.map((i) => all[i]), shape.used.map((i) => new T.Matrix4().makeTranslation(...rig.FRAMES[i].o.map((v) => -v)))),
      reach = new T.Sphere(new T.Vector3(0, 1.2, 0), K.reach ?? 4),
      skin = (geo, m) => {
        const s = new T.SkinnedMesh(geo, m);
        s.bind(sk, HERE);
        s.boundingSphere = reach;
        this.body.add(s);
        return s;
      },
      main = (this.main = skin(shape.main, mat));
    if (shape.glow) skin(shape.glow, glow);
    // a plain figure casts the shadow
    if (shape.low) {
      const low = skin(shape.low, mat);
      low.castShadow = true;
      low.layers.set(CASTER);
    } else standIn(main);
    M.drop = () => sk.dispose();
    M.h = K.h;
    M.host = this;
    M.update = (t, dt, mv) => this.update(t, dt, mv);
    // go: 0 standing, 1 walking; ph: its stride, in turns; since: how long ago it struck; calm: 1 when nothing has happened for a while
    Object.assign(this, { go: 0, ph: Math.random(), since: 9, was: 0, hot: false, calm: 1, quiet: 9, seed: Math.random() * 6.283, at: { t: 0, x: 0, z: 0, yaw: 0, ahead: 0, aside: 0, turn: 0 } });
    K.start?.(this);
  }
  update(t, dt, mv) {
    const { M, root, at, k: K } = this, a = M.atk;
    // as js/host.js reads it: the blow starts when the wind-up lets go, or a tenth of it early
    if (a > 0.9 || (a > 0 && a < this.was && this.was > 0.82)) {
      if (!this.hot) this.since = 0;
      this.hot = true;
    } else this.since += dt;
    if (a < 0.3) this.hot = false;
    this.was = a;
    this.quiet = a > 0.02 || mv > 0.6 ? 0 : this.quiet + dt;
    this.calm = damp(this.calm, this.quiet > 1.6 ? 1 : 0, this.quiet > 1.6 ? 1.5 : 7, dt);
    // the ground really covered, forwards and to its left
    const yaw = root.rotation.y;
    if (dt > 1e-4) {
      const vx = (root.position.x - at.x) / dt, vz = (root.position.z - at.z) / dt, ok = at.t && vx * vx + vz * vz < 900, s = Math.sin(yaw), c = Math.cos(yaw);
      at.ahead = damp(at.ahead, ok ? vx * s + vz * c : 0, 14, dt);
      at.aside = damp(at.aside, ok ? vx * c - vz * s : 0, 14, dt);
      at.turn = damp(at.turn, at.t ? clamp(angDiff(at.yaw, yaw) / dt, -8, 8) : 0, 10, dt);
      Object.assign(at, { t: 1, x: root.position.x, z: root.position.z, yaw });
    }
    const pace = Math.hypot(at.ahead, at.aside);
    this.go = damp(this.go, clamp(pace / (K.pace ?? 1.6), 0, 1), 9, dt);
    this.ph = (this.ph + (dt * pace) / ((K.stride ?? 1.6) * root.scale.x)) % 1;
    K.move(this, t, dt, a, mv);
  }
}
