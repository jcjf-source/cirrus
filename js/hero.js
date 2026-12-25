// The gladiator: inverse-kinematic limbs driven by the sword, and a cloth cape.
import { T, glowMat, charMat, outlineMat, part, Geo, clamp, lerp, damp, sph, ico, cyl, cone, box, tor } from './gfx.js';
import { EDGE, swordGeo } from './sword.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  DOWN = V(0, -1, 0);

/* ---------- pose: a yaw, p pitch, r roll of blade, tw twist, ln lean, cr crouch, lh left hand on hilt, rc reach ---------- */
const PK = ['a', 'p', 'r', 'tw', 'ln', 'cr', 'lh', 'rc'];
const REST = { a: -2.62, p: 0.62, r: 1.3, tw: -0.12, ln: 0.04, cr: 0, lh: 0, rc: 0.24 };
const RUN = { a: -2.5, p: 0.3, r: 1.2, tw: -0.25, ln: 0.3, cr: 0.06, lh: 0, rc: 0.3 };
const K = (t, a, p, r, tw, ln, cr, rc = 0.48, lh = 1) => ({ t, a, p, r, tw, ln, cr, rc, lh });
export const CLIPS = {
  // times are fractions of the action
  swing0: [K(0.28, -2.5, 0.35, 0, -0.7, 0.1, 0.1, 0.42), K(0.52, 1.5, -0.12, 0, 0.6, 0.28, 0.16, 0.56), K(0.72, 2.1, 0.0, 0, 0.8, 0.22, 0.14)],
  swing1: [K(0.26, 2.5, 0.3, 0, 0.8, 0.1, 0.1, 0.42), K(0.5, -1.5, -0.15, 0, -0.6, 0.28, 0.16, 0.56), K(0.72, -2.1, 0.05, 0, -0.75, 0.2, 0.12)],
  swing2: [K(0.38, 0, 2.35, 1.57, 0, -0.2, -0.02, 0.5), K(0.55, 0, -0.42, 1.57, 0, 0.6, 0.3, 0.56), K(0.8, 0, -0.45, 1.57, 0, 0.55, 0.3, 0.54)],
  slam: [K(0.4, -0.2, 2.5, 1.57, -0.1, -0.25, -0.06, 0.5), K(0.54, 0, -0.5, 1.57, 0, 0.7, 0.38, 0.55), K(0.85, 0, -0.52, 1.57, 0, 0.66, 0.36, 0.52)],
  leap: [
    K(0.18, -0.4, 1.2, 1.57, -0.2, 0.1, 0.25, 0.45),
    K(0.55, -0.1, 2.7, 1.57, 0, -0.35, -0.05, 0.5),
    K(0.8, 0, -0.5, 1.57, 0, 0.75, 0.42, 0.55),
    K(1, 0, -0.5, 1.57, 0, 0.7, 0.4, 0.55),
  ],
  throw: [
    K(0.3, -2.3, 0.4, 1.2, -0.8, 0, 0.1, 0.3, 0),
    K(0.5, -2.5, 0.3, 1.2, 0.7, 0.3, 0.15, 0.3, 0),
    K(0.85, -2.5, 0.4, 1.2, -0.4, -0.1, 0.1, 0.3, 0),
  ],
  roar: [
    K(0.25, -0.5, -0.6, 1.5, -0.3, 0.4, 0.3, 0.4),
    K(0.5, -0.7, 1.45, 1.5, 0.1, -0.28, -0.05, 0.62, 0),
    K(0.85, -0.7, 1.45, 1.5, 0.1, -0.25, -0.05, 0.62, 0),
  ],
  night: [K(0.3, 0, -0.8, 1.57, 0, 0.35, 0.25, 0.35), K(0.55, 0, 1.5, 1.57, 0, -0.2, -0.05, 0.75), K(0.9, 0, 1.5, 1.57, 0, -0.18, -0.05, 0.75)],
  spin: [K(0.2, -1.45, 0.0, 0, -0.35, 0.18, 0.2, 0.58), K(1, -1.45, 0, 0, -0.35, 0.18, 0.2, 0.58)],
  roll: [K(0.2, -2.4, 0.1, 1.3, 0, 0.9, 0.45, 0.25, 0), K(0.7, -2.4, 0.1, 1.3, 0, 0.8, 0.45, 0.25, 0), K(1, -2.6, 0.5, 1.3, 0, 0.2, 0.1, 0.24, 0)],
};

export class Hero {
  constructor(scene) {
    this.root = new T.Group();
    this.body = new T.Group();
    this.root.add(this.body);
    scene.add(this.root);
    const mat = (this.mat = charMat(0xb9a2ff, 0.55)),
      ol = outlineMat(0x0d0820, 0.02),
      sil = (this.sil = new T.MeshBasicMaterial({ color: 0x6a45e0, depthFunc: T.GreaterDepth, depthWrite: false })),
      _ = (sil.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', 'if(vFP.y<.55) discard;');
      }),
      mk = (g) => this.front(part(g.build(), mat, ol));
    const skin = [0xe9b79c, 0xffdcc4],
      iron = [0x1f1840, 0x4b3f86],
      cloth = [0x3a1840, 0x7a2f66],
      gold = [0xb98a42, 0xffe0a0],
      hair = [0xb9b3e6, 0xffffff];
    // hips and skirt plates
    const H = new Geo();
    H.add(cyl(0.17, 0.2, 0.2, 10), 0x2a1f4a, { p: [0, 0, 0] })
      .add(tor(0.185, 0.035, 16), gold, { p: [0, 0.08, 0], r: [Math.PI / 2, 0, 0] })
      .add(ico(0.075, 0), 0xb98cff, { p: [0, 0.07, 0.19] });
    for (let i = 0; i < 7; i++) {
      const a = -2.4 + i * 0.8;
      if (i === 3) H.add(box(0.17, 0.52, 0.025), cloth, { p: [0, -0.28, 0.2], r: [-0.1, 0, 0] });
      else
        H.add(box(0.18, 0.32, 0.035), iron, { p: [Math.sin(a) * 0.23, -0.17, Math.cos(a) * 0.21], r: [-Math.cos(a) * 0.2, a, Math.sin(a) * 0.25] });
    }
    this.hips = new T.Group();
    this.hips.add(mk(H));
    this.body.add(this.hips);
    // chest, bare on the sword side with a harness across it
    const C = new Geo();
    C.add(cyl(0.2, 0.155, 0.3, 12), skin, { p: [0, 0.17, 0], s: [1, 1, 0.75] })
      .add(sph(0.26, 14), skin, { p: [0, 0.42, 0], s: [1, 0.8, 0.68] })
      .add(sph(0.2, 12), iron, { p: [0.1, 0.42, 0.05], s: [1, 0.98, 0.8] })
      .add(box(0.1, 0.62, 0.37), 0x3a2450, { p: [0.0, 0.32, 0], r: [0, 0, 0.62] })
      .add(ico(0.06, 0), gold, { p: [0, 0.36, 0.2] })
      .add(cyl(0.065, 0.08, 0.14, 8), skin, { p: [0, 0.63, 0] })
      .add(tor(0.13, 0.045, 14), 0x4a1c48, { p: [0, 0.6, 0], r: [1.45, 0, 0] });
    // the pauldron: three swept plates
    for (let i = 0; i < 3; i++)
      C.add(sph(0.2 - i * 0.02, 10), i ? iron : [0x2c2350, 0x7a66c4], {
        p: [0.33 + i * 0.05, 0.56 - i * 0.085, 0],
        s: [1.05, 0.7, 1.1],
        r: [0, 0, -0.35 - i * 0.2],
      });
    C.add(cone(0.07, 0.42, 6), gold, { p: [0.46, 0.75, 0], r: [0, 0, -0.55] })
      .add(cone(0.05, 0.28, 6), gold, { p: [0.5, 0.62, 0.12], r: [0.5, 0, -0.9] })
      .add(tor(0.19, 0.02, 14), gold, { p: [0.36, 0.53, 0], r: [1.4, 0.5, 0] });
    this.torso = new T.Group();
    this.torso.position.y = 0.08;
    this.hips.add(this.torso);
    this.torso.add(mk(C));
    // head
    const F = new Geo();
    F.add(sph(0.145, 14), skin, { p: [0, 0.1, 0.015], s: [0.92, 1.08, 0.98] }).add(cone(0.08, 0.1, 6), skin, {
      p: [0, -0.025, 0.06],
      r: [Math.PI, 0, 0],
    });
    F.add(sph(0.17, 12), hair, { p: [0, 0.16, -0.035], s: [1, 0.95, 1.02] });
    for (const [x, y, z, rx, rz, l] of [
      [-0.08, 0.2, 0.12, 0.5, 0.5, 0.2],
      [0.03, 0.22, 0.13, 0.6, -0.2, 0.2],
      [0.11, 0.18, 0.1, 0.4, -0.7, 0.2],
      [-0.15, 0.08, 0.06, 0.1, 0.15, 0.3],
      [0.15, 0.08, 0.06, 0.1, -0.15, 0.3],
      [0, 0.3, -0.02, -0.6, 0, 0.18],
      [0.09, 0.28, -0.06, -0.8, -0.5, 0.2],
      [-0.09, 0.28, -0.06, -0.8, 0.5, 0.2],
    ])
      F.add(cone(0.05, l, 5), hair, { p: [x, y, z], r: [Math.PI + rx, 0, rz] });
    F.add(tor(0.155, 0.018, 20), gold, { p: [0, 0.19, 0], r: [1.45, 0, 0] });
    for (const s of [-1, 1])
      F.add(cone(0.03, 0.24, 6), [0x2c2350, 0x8d74e6], { p: [s * 0.15, 0.29, 0.02], r: [-0.3, 0, -s * 0.45] }).add(sph(0.022, 6), 0x7a3cff, {
        p: [s * 0.052, 0.1, 0.15],
      });
    this.head = new T.Group();
    this.head.position.y = 0.7;
    this.torso.add(this.head);
    this.head.add(mk(F));
    // ponytail and cape are short chains that lag behind
    this.tail = this.chain(
      this.head,
      [0, 0.2, -0.16],
      7,
      0.125,
      (i) => new Geo().add(sph(0.082 - i * 0.008, 8), hair, { p: [0, -0.09, 0], s: [1, 1.7, 1] }),
      mk,
    );
    this.cape = new Cape(scene, charMat(0xb9a2ff, 0.35));
    this.root.scale.setScalar(1.16);
    // limbs
    const limb = (a, b) => {
      const x = mk(a),
        y = mk(b);
      return [x, y];
    };
    const arm = (armored) =>
      limb(
        new Geo().add(cyl(0.075, 0.06, 0.3, 8), armored ? iron : skin, { p: [0, -0.15, 0] }).add(sph(0.085, 8), armored ? iron : skin),
        new Geo()
          .add(cyl(0.058, 0.05, 0.3, 8), skin, { p: [0, -0.14, 0] })
          .add(cyl(0.078, 0.062, 0.19, 8), armored ? iron : 0x7b2f55, { p: [0, -0.17, 0] })
          .add(tor(0.072, 0.014, 10), gold, { p: [0, -0.09, 0], r: [1.57, 0, 0] })
          .add(sph(0.062, 8), armored ? 0x2c2350 : skin, { p: [0, -0.32, 0] }),
      );
    const leg = () =>
      limb(
        new Geo().add(cyl(0.105, 0.08, 0.46, 9), [0x2a1c44, 0x4b3566], { p: [0, -0.23, 0] }),
        new Geo()
          .add(cyl(0.08, 0.06, 0.42, 9), iron, { p: [0, -0.22, 0] })
          .add(cyl(0.095, 0.072, 0.3, 8), [0x2c2350, 0x7a66c4], { p: [0, -0.19, 0.012] })
          .add(cone(0.05, 0.16, 5), gold, { p: [0, 0.02, 0.08], r: [0.35, 0, 0] })
          .add(box(0.13, 0.1, 0.27), 0x1f1840, { p: [0, -0.46, 0.06] })
          .add(cone(0.065, 0.12, 5), 0x4b3f86, { p: [0, -0.46, 0.23], r: [1.57, 0, 0] }),
      );
    this.armR = arm(false);
    this.armL = arm(true);
    this.legR = leg();
    this.legL = leg();
    this.torso.add(...this.armR, ...this.armL);
    this.body.add(...this.legR, ...this.legL);
    this.sword = new T.Group();
    this.torso.add(this.sword);
    this.setSword(0, 0);
    this.pose = { ...REST };
    this.from = null;
    this.clip = null;
    this.ph = 0;
    this.face = 0;
    this.spin = 0;
    this.lift = 0;
    this.tumble = 0;
    this.b = V();
    this.t = V();
    this.wide = 0;
    this.eyes = null;
    this.ghost = 0;
  }
  front(m) {
    // drawn after the world, with a flat silhouette wherever something hides it
    m.renderOrder = 2;
    m.children.forEach((c) => {
      c.renderOrder = 2;
    });
    const s = new T.Mesh(m.geometry, this.sil);
    s.userData.sil = 1;
    s.renderOrder = 1;
    m.add(s);
    return m;
  }
  chain(parent, p, n, len, f, mk) {
    const out = [];
    let cur = parent;
    for (let i = 0; i < n; i++) {
      const g = new T.Group();
      g.position.set(...(i ? [0, -len, 0] : p));
      g.add(mk(f(i)));
      cur.add(g);
      out.push(g);
      cur = g;
    }
    return out;
  }
  setSword(base, rarity) {
    const g = swordGeo(base, rarity);
    this.sword.clear();
    this.sword.add(this.front(part(g.s, this.mat, null)));
    const e = new T.Mesh(g.g, glowMat());
    e.renderOrder = 2;
    this.sword.add(e);
    this.edge = EDGE[rarity];
  }
  play(name, dur) {
    this.clip = CLIPS[name];
    this.cname = name;
    this.ct = 0;
    this.cd = dur;
    this.from = { ...this.pose, t: 0 };
  }
  stop() {
    this.clip = null;
  }
  static aim(A, B, a, b, S, H, pole) {
    // two-bone reach from S to H
    const d = H.clone().sub(S),
      L = clamp(d.length(), 0.05, a + b - 0.002);
    d.normalize();
    const x = (a * a - b * b + L * L) / (2 * L),
      h = Math.sqrt(Math.max(0, a * a - x * x)),
      q = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(),
      E = S.clone().addScaledVector(d, x).addScaledVector(q, h),
      W = S.clone().addScaledVector(d, L);
    A.position.copy(S);
    A.quaternion.setFromUnitVectors(DOWN, E.clone().sub(S).normalize());
    B.position.copy(E);
    B.quaternion.setFromUnitVectors(DOWN, W.sub(E).normalize());
  }
  update(dt, t, spd, run) {
    // spd 0..1; run = local move direction {x,z}
    const P = this.pose;
    let tgt;
    if (this.clip) {
      this.ct += dt;
      const f = clamp(this.ct / this.cd, 0, 1);
      let A = this.from,
        B = this.clip[this.clip.length - 1];
      for (const k of this.clip) {
        if (f <= k.t) {
          B = k;
          break;
        }
        A = k;
      }
      const u = B.t > A.t ? clamp((f - A.t) / (B.t - A.t), 0, 1) : 1,
        e = A === this.from ? 1 - (1 - u) ** 2.4 : B === this.clip[1] && this.clip.length > 2 ? u * u * u * 0.6 + u * u * 0.4 : 1 - (1 - u) ** 3;
      for (const k of PK) P[k] = lerp(A[k], B[k], e);
      if (this.ct > this.cd) this.clip = null;
    } else
      for (const k of PK) {
        tgt = lerp(REST[k], RUN[k], spd);
        P[k] = damp(P[k], tgt, 9, dt);
      }
    this.root.rotation.y = this.face + this.spin;
    this.ph += dt * (6 + spd * 7.2) * (spd > 0.05 ? 1 : 0.0);
    const idle = 1 - spd,
      br = Math.sin(t * 2.1) * 0.012 * idle,
      act = this.clip ? 1 : 0;
    this.wide = damp(this.wide, act, 12, dt);
    const hy = 0.98 - P.cr - spd * 0.04 + Math.abs(Math.sin(this.ph)) * 0.07 * spd + br - this.wide * 0.05;
    this.hips.position.y = hy;
    this.body.position.y = this.lift;
    this.body.rotation.x = this.tumble;
    this.body.position.y += 0.62 - 0.62 * Math.cos(this.tumble);
    this.body.position.z = -0.62 * Math.sin(this.tumble);
    this.hips.rotation.y = Math.sin(this.ph) * 0.16 * spd + P.tw * 0.3;
    this.torso.rotation.set(P.ln, P.tw * 0.7 - Math.sin(this.ph) * 0.22 * spd, 0, 'YXZ');
    this.head.rotation.set(-P.ln * 0.6, -P.tw * 0.75, 0);
    // blade frame
    const ca = Math.cos(P.a),
      sa = Math.sin(P.a),
      cp = Math.cos(P.p),
      sp = Math.sin(P.p),
      Y = V(sa * cp, sp, ca * cp),
      ty = V(ca, 0, -sa),
      tp = V(-sa * sp, cp, -ca * sp),
      X = ty.multiplyScalar(Math.cos(P.r)).addScaledVector(tp, Math.sin(P.r)).normalize(),
      Z = X.clone().cross(Y),
      m = new T.Matrix4().makeBasis(X, Y, Z);
    this.sword.quaternion.setFromRotationMatrix(m);
    const rest = (clamp(-P.a - 2, 0, 0.7) / 0.7) * (P.lh < 0.5 ? 1 : 0.4);
    this.sword.position.set(sa * P.rc * cp - rest * 0.2, 0.36 + sp * P.rc * 0.8 - rest * 0.24, ca * P.rc * cp + 0.1 + rest * 0.4);
    const hR = this.sword.position.clone().addScaledVector(Y, -0.12),
      hL2 = this.sword.position.clone().addScaledVector(Y, -0.5),
      sw = Math.sin(this.ph) * 0.38 * spd,
      hL = V(0.36, 0.08 + Math.abs(sw) * 0.25, 0.1 + sw).lerp(hL2, P.lh);
    Hero.aim(...this.armR, 0.3, 0.33, V(-0.27, 0.5, 0), hR, V(-0.8, -0.6, -0.4));
    Hero.aim(...this.armL, 0.3, 0.33, V(0.29, 0.5, 0), hL, V(0.8, -0.6, -0.4));
    // feet: each swing steps through onto the other leg
    const lead = !this.clip ? 1 : ({ swing1: -1, swing2: 1.7, slam: 1.7, throw: -1.2, night: 0.4 }[this.cname] ?? 1);
    this.st = this.st ?? 1;
    const was = this.st;
    this.st = damp(this.st, lead, 15, dt);
    this.sv = damp(this.sv || 0, dt > 1e-4 ? Math.min(1, Math.abs(this.st - was) / dt / 12) : 0, 25, dt);
    const rx = run?.x || 0,
      rz = run?.z ?? 1;
    for (const [L, s] of [
      [this.legL, 1],
      [this.legR, -1],
    ]) {
      const ph = this.ph + (s > 0 ? 0 : Math.PI),
        st = Math.sin(ph) * 0.5 * spd,
        up = Math.max(0, Math.cos(ph)) * 0.3 * spd,
        w = 0.12 + this.wide * 0.1 * (1 - spd * 0.5),
        air = clamp(this.lift, 0, 1);
      const foot = V(s * w + rx * st, 0.5 - 0.0 + up + 0.0, rz * st + s * (0.07 + this.wide * 0.2) * this.st * (1 - spd));
      foot.y = 0.06 + up + (s * lead > 0 ? this.sv * 0.2 : 0) + air * 0.25 * (s > 0 ? 1.5 : 0.4);
      Hero.aim(...L, 0.46, 0.47, V(s * 0.1, hy - 0.05, 0), foot, V(s * 0.15, 0, 1));
    }

    this.tail.forEach((g, i) => {
      g.rotation.x = damp(g.rotation.x, i ? spd * 0.12 + Math.sin(t * 6 - i) * 0.06 * (1 + spd) : 0.35 + spd * 0.9 - P.ln * 0.4, 8, dt);
      g.rotation.z = Math.sin(t * 3.2 - i * 0.8) * 0.08;
    });
    this.root.updateMatrixWorld(true);
    this.cape.update(dt, this.torso, this.root, spd * 5);
    this.b.set(0, 0.45, 0).applyMatrix4(this.sword.matrixWorld);
    this.t.set(0, 2.2, 0).applyMatrix4(this.sword.matrixWorld);
  }
}

/* ---------- a cape that is actually cloth ---------- */
export class Cape {
  constructor(scene, mat) {
    const W = (this.W = 7),
      H = (this.H = 9),
      n = W * H;
    this.p = new Float32Array(n * 3);
    this.v = new Float32Array(n * 3);
    this.o = new Float32Array(n * 3);
    this.acc = 0;
    this.t = 0;
    const g = (this.g = new T.BufferGeometry()),
      col = [],
      ix = [],
      c = new T.Color(),
      a = new T.Color(0x2c1470),
      b = new T.Color(0x7b3fe0),
      au = new T.Color(0xffd98a);
    g.setAttribute('position', new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage));
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        c.copy(a).lerp(b, (j / (H - 1)) ** 1.5);
        if (i === 0 || i === W - 1 || j === H - 1) c.copy(au);
        col.push(c.r, c.g, c.b);
        if (i < W - 1 && j < H - 1) {
          const k = j * W + i;
          ix.push(k, k + W, k + 1, k + 1, k + W, k + W + 1);
        }
      }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(ix);
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3));
    this.m = new T.Mesh(g, mat);
    this.m.castShadow = true;
    this.m.frustumCulled = false;
    this.m.renderOrder = 2;
    scene.add(this.m);
    this.a = V();
    this.len = 1.32;
  }
  update(dt, torso, root, wind) {
    const { W, H, p, v, o, a } = this,
      s = root.scale.x,
      len = (this.len * s) / (H - 1),
      pin = [];
    for (let i = 0; i < W; i++) {
      const u = i / (W - 1) - 0.5;
      a.set(0.05 + u * 0.5, 0.57 - Math.abs(u) * 0.06, -0.15 - (1 - Math.abs(u) * 2) * 0.05).applyMatrix4(torso.matrixWorld);
      pin.push(a.x, a.y, a.z);
    }
    if (!this.on || Math.hypot(pin[0] - p[0], pin[2] - p[2]) > 1.6) {
      this.on = true;
      for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++) {
          const k = (j * W + i) * 3;
          p[k] = pin[i * 3];
          p[k + 1] = pin[i * 3 + 1] - j * len;
          p[k + 2] = pin[i * 3 + 2];
          v[k] = v[k + 1] = v[k + 2] = 0;
        }
    }
    this.acc = Math.min(0.05, this.acc + dt);
    const h = 1 / 100,
      f = root.rotation.y,
      bx = -Math.sin(f),
      bz = -Math.cos(f),
      X = root.position.x,
      Z = root.position.z,
      y0 = root.position.y;
    while (this.acc >= h) {
      this.acc -= h;
      this.t += h;
      o.set(p);
      const t = this.t;
      for (let k = W * 3, i = W; k < p.length; k += 3, i++) {
        const j = (i / W) | 0,
          w = Math.sin(t * 3.1 + i * 0.7) * 0.5 + Math.sin(t * 7.3 + j) * 0.5;
        v[k] += (bx * (1.6 + wind) + w * 2.2 + 1.2) * h;
        v[k + 1] += (-13 + w) * h;
        v[k + 2] += (bz * (1.6 + wind) + w * 1.4) * h;
        const d = 0.982;
        v[k] *= d;
        v[k + 1] *= d;
        v[k + 2] *= d;
        p[k] += v[k] * h;
        p[k + 1] += v[k + 1] * h;
        p[k + 2] += v[k + 2] * h;
      }
      for (let q = 0; q < 5; q++) {
        for (let i = 0; i < W * 3; i++) p[i] = pin[i];
        const tie = (A, B, L, sA) => {
          const dx = p[B] - p[A],
            dy = p[B + 1] - p[A + 1],
            dz = p[B + 2] - p[A + 2],
            d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-4,
            e = (d - L) / d;
          const wa = sA ? 0 : 0.5,
            wb = sA ? 1 : 0.5;
          p[A] += dx * e * wa;
          p[A + 1] += dy * e * wa;
          p[A + 2] += dz * e * wa;
          p[B] -= dx * e * wb;
          p[B + 1] -= dy * e * wb;
          p[B + 2] -= dz * e * wb;
        };
        for (let j = 0; j < H; j++) {
          const wd = ((0.5 + j * 0.058) * s) / (W - 1);
          for (let i = 0; i < W; i++) {
            const k = (j * W + i) * 3;
            if (j) tie(k - W * 3, k, len, j === 1);
            if (j && i) tie(k - 3, k, wd);
          }
        }
        for (let k = W * 3; k < p.length; k += 3) {
          const dx = p[k] - X,
            dz = p[k + 2] - Z,
            d = Math.hypot(dx, dz),
            y = p[k + 1] - y0,
            r = (y > 1.5 ? 0.12 : y > 0.5 ? 0.25 : 0.19) * s;
          if (d < r && y < 1.75 * s) {
            const l = d || 1;
            p[k] = X + (dx / l) * r;
            p[k + 2] = Z + (dz / l) * r;
          }
          if (p[k + 1] < 0.05) p[k + 1] = 0.05;
          const fw = -(dx * bx + dz * bz) + 0.12 * s;
          if (fw > 0) {
            p[k] += bx * fw * 0.3;
            p[k + 2] += bz * fw * 0.3;
          }
        }
      }
      for (let k = 0; k < p.length; k++) {
        v[k] = (p[k] - o[k]) / h;
        if (v[k] > 26) v[k] = 26;
        else if (v[k] < -26) v[k] = -26;
      }
    }
    for (let i = 0; i < W * 3; i++) p[i] = pin[i];
    this.g.attributes.position.needsUpdate = true;
    this.g.computeVertexNormals();
  }
}
