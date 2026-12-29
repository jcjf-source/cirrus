// The gladiator as the Gear screen and the Armoury show him: a figure that stands for its picture, and the little set it stands on.
// The pose is only for looking at. How he fights, runs and rests in the world is js/hero.js's business, and nothing here changes it.
import { T } from './gfx.js';
import { finish } from './darkroom.js';
import { Hero } from './hero.js';
import { poseBow } from './warbow.js';
import { poseBell } from './funeral_bell.js';
import { SIZE } from './herorig.js';
import { V, smooth } from './limbs.js';

/* He leans on his sword: weight on the right leg, the left one eased, the point of the blade on the floor before him.
   Everything is in his own space: x to his left, y up, z the way he faces; angles in radians, [pitch, yaw, roll].
   hip how far the pelvis is from under him, hips how it is turned; chest and head are turned against what carries them.
   grip where the right hand holds the hilt; point which way, seen from above, the blade runs down to the floor; flat how it is rolled.
   off the left hand; elbow which way each one points; foot [x, z, toes out]; wind how much the cloth is stirred */
export const STAND = {
  hip: [-0.045, -0.004, 0.02], hips: [0.02, 0.2, 0.085],
  chest: [-0.05, 0.06, -0.12], head: [0.1, -0.4, 0.05],
  grip: [-0.47, 0.98, 0.24], point: -0.36, flat: 0.12,
  // low enough that the arms hang nearly straight, with the elbows behind him rather than out to the sides
  off: [0.37, 0.97, 0.08], elbowR: [-0.3, -0.4, -0.85], elbowL: [0.25, -0.2, -0.95],
  footR: [-0.15, -0.02, -0.12], footL: [0.17, 0.16, 0.34],
  wind: 0.6,
};
// The blade rests on the same narrow dais from every angle. From the
// side it turns towards the camera to leave a clear view of the armour.
const ANGLES = { gear: STAND.point, front: -0.16, side: -1.24, back: -0.23 };
const MANTLES = [
  { dark: 0x26151b, light: 0x6c3330, trim: 0x955a32 },
  { dark: 0x350c18, light: 0x9a2433, trim: 0xba843b },
  { dark: 0x201334, light: 0x684898, trim: 0xdfaa53 },
];
const M = new T.Matrix4(), R = new T.Matrix4(), A = V(), B = V(), C = V(), G = V(), H = V(), E = new T.Euler(0, 0, 0, 'YXZ');
const turned = (o, [x, y, z]) => o.quaternion.setFromEuler(E.set(x, y, z, 'YXZ'));

export class Mannequin extends Hero {
  constructor(scene, job) {
    super(scene, true, job);
    // nothing ever hides him here, so there is no silhouette to draw, nor to make a program for
    Object.assign(this.skins.far, { visible: false, material: this.mat });
    // the plain figure that casts his shadow in the world is hidden with the silhouette: here he casts his own
    for (const m of [this.skins.body, this.cape.m, this.waist.m]) m.castShadow = m.receiveShadow = true;
    // and his steel, his sword and his cloth are finished for the closest anyone ever sees them
    finish(this.mat, 'armour');
    finish(this.bladeMat, 'plate');
    for (const m of [this.cape.m, this.waist.m]) finish(m.material, 'cloth');
    finish(this.linkMat, 'iron');
    this.mat.userData.u.uRim.value.multiplyScalar(0);
  }
  setSword(base, rarity) {
    super.setSword(base, rarity);
    const blade = this.sword.children[0];
    blade.remove(...blade.children.filter((m) => m.userData.sil));
  }
  applyLook(look) {
    super.applyLook(look);
    if (this.archer || this.penitent) return;
    // Keep the fine lines of the Sovereign's inlay visible in the studio.
    this.mat.userData.u.uVein.value.multiplyScalar(0.55);
    const dye = !look.set && MANTLES[look.chest ?? 0];
    if (dye) for (const cloth of [this.cape, this.waist]) cloth.dye(dye);
  }
  // the outermost points of the sword he holds, all the way round; the first is the tip
  shape() {
    const { geometry: g } = this.sword.children[0];
    if (!g.userData.ends) {
      const p = g.attributes.position, far = (f) => {
        let n = 0;
        for (let i = 1; i < p.count; i++) if (f(p.getX(i), p.getY(i)) > f(p.getX(n), p.getY(n))) n = i;
        return V().fromBufferAttribute(p, n);
      };
      g.userData.ends = Array.from({ length: 24 }, (_, i) => far((x, y) => y * Math.cos((i * Math.PI) / 12) + x * Math.sin((i * Math.PI) / 12)));
      // how broad the blade is, below the guard
      g.userData.broad = 0;
      for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.5) g.userData.broad = Math.max(g.userData.broad, Math.abs(p.getX(i)));
    }
    return g.userData.ends;
  }
  stand(P, view) {
    this.breath = 0;
    this.body.position.set(0, 0, 0);
    this.body.rotation.set(0, 0, 0);
    this.hips.position.set(P.hip[0], SIZE.hip + P.hip[1], P.hip[2]);
    turned(this.hips, P.hips);
    turned(this.torso, P.chest);
    turned(this.head, P.head);
    if (this.penitent) poseBell(this, 0, 0, 0, 0, view);
    else if (this.archer) poseBow(this, 0, 0, 0, 0, view);
    else {
      // the hands are placed in the world, and the arms reckon from the chest
      this.torso.updateMatrix();
      this.hips.updateMatrix();
      M.multiplyMatrices(this.hips.matrix, this.torso.matrix).invert();
      const aim = (v, to) => to.set(...v).transformDirection(M);
      G.set(...P.grip).applyMatrix4(M);
      // whatever its length and curve, the blade comes down to the floor: first a guess, then by as much as the guess was out
      const ends = this.shape(), low = P.grip[1] - 0.01,
        // the broadest are turned a little edge on, or they would hide him
        roll = P.flat + 0.75 * smooth(0.2, 0.42, this.sword.children[0].geometry.userData.broad);
      const yaw = VIEW[view][0], cos = Math.cos(yaw), sin = Math.sin(yaw);
      const back = view === 'back', side = view === 'side';
      const target = (side ? 0.435 : back ? 0.52 : -0.50) - (P.grip[0] * cos - P.grip[2] * sin);
      let long = ends[0].y + 0.17, point = ANGLES[view];
      for (let i = 0; i < 8; i++) {
        const down = Math.min(0.95, low / long), flat = Math.sqrt(1 - down * down);
        aim([Math.sin(point) * flat, -down, Math.cos(point) * flat], B);
        // the flat of the blade: upright, then rolled about its length
        C.set(0, 1, 0).transformDirection(M);
        A.crossVectors(B, C).normalize().applyAxisAngle(B, roll);
        C.crossVectors(A, B);
        this.sword.quaternion.setFromRotationMatrix(R.makeBasis(A, B, C));
        this.sword.position.copy(G).addScaledVector(B, 0.17);
        R.copy(M).invert();
        // A crescent or a broad axe may touch the stone at its outer
        // corner. Turn about the hand using that point of contact.
        let y = 9, x = 0, z = 0;
        for (const e of ends) {
          H.copy(e).applyQuaternion(this.sword.quaternion).add(this.sword.position).applyMatrix4(R);
          if (H.y >= y) continue;
          y = H.y;
          x = H.x - P.grip[0];
          z = H.z - P.grip[2];
        }
        const radius = Math.max(0.1, Math.hypot(x, z));
        const angle = dx => Math.asin(T.MathUtils.clamp(dx / radius, -1, 1));
        const turn = (back ? -1 : 1) * (angle(target) - angle(x * cos - z * sin));
        if (Math.abs(y - 0.01) < 0.002 && Math.abs(turn) < 0.002) break;
        point += turn;
        long *= (P.grip[1] - y) / low;
      }
      this.arm('R', G, G, 1, A.set(...P.elbowR).normalize(), B);
      H.set(...P.off).applyMatrix4(M);
      this.arm('L', H, H, 0, A.set(...P.elbowL).normalize(), B);
    }
    let fore = 0, aft = 0;
    for (const [n, s] of [['R', -1], ['L', 1]]) {
      const [x, z, out] = P['foot' + n];
      const phi = this.leg(n, s, H.set(x, SIZE.ankle, z), 0, out - s * 0.16);
      fore = Math.max(fore, phi);
      aft = Math.max(aft, -phi);
    }
    this.j.front.rotation.x = -fore * 0.72;
    this.j.back.rotation.x = aft * 0.6;
    this.root.updateMatrixWorld(true);
  }
  // let everything that hangs come to rest in the pose
  settle(view, steps = 60) {
    const P = STAND;
    // The same angle should look the same when a player toggles Try on.
    // Let the wool fall from its pins, independent of the previous pose.
    for (const cloth of [this.cape, this.waist]) {
      cloth.on = false;
      cloth.t = 0;
    }
    this.stand(P, view ?? 'gear');
    for (let i = 0; i < steps; i++) {
      for (const h of this.hung) h.swing(0.03);
      for (const c of this.trails) c.update(0.03, this.root);
      if (this.cape.m.visible) {
        this.cape.update(0.03, this.torso, this.root, P.wind, 0.25);
        this.waist.update(0.03, this.root, P.wind * 0.5, 0);
      }
    }
  }
}

/* ---------- the camera ---------- */
// It stands where the view wants it and steps back until he fits, sword and all; every outfit is framed alike.
export const VIEW = { gear: [-0.37, 0.9, 9], front: [-0.09, 0.95, 9], side: [-1.37, 0.96, 9], back: [2.97, 1.13, 9] };
const seen = V(), look = V();
export function frame(cam, q, w, h, view = 'gear', pad = view === 'back' ? 0.735 : 0.775) {
  const [yaw, high, fov] = VIEW[view], at = (o, x, y, z) => o.localToWorld(V(x, y, z)), pts = [];
  for (const e of q.shape()) pts.push(at(q.sword, e.x, e.y, e.z));
  if (q.penitent) for (const mask of q.masks) pts.push(at(mask, -.15, .2, 0), at(mask, .15, .2, 0));
  for (const s of [-0.13, 0.13]) for (const z of [-0.14, 0.17]) pts.push(at(q.head, s, 0.42, z));
  for (const s of ['R', 'L']) {
    const f = q.j['ft' + s], o = s === 'R' ? -1 : 1;
    pts.push(at(f, 0, -0.1, 0.26), at(f, 0.09 * o, -0.1, -0.08), at(q.j['ha' + s], 0, 0, 0.1), at(q.j['ua' + s], 0.14 * o, 0.05, 0), at(q.j['la' + s], 0.09 * o, 0, 0));
  }
  // the mantle and the tails of the waistcloth
  for (const x of [-0.3, 0.3]) pts.push(at(q.root, x, 0.55, -0.5));
  cam.fov = fov;
  look.set(0, 1.2, 0);
  const heart = at(q.torso, 0, 0.3, 0), wide = w / h;
  let d = 7;
  for (let i = 0; i < 12; i++) {
    cam.position.set(look.x + Math.sin(yaw) * d, look.y + high - 1.2, look.z + Math.cos(yaw) * d);
    cam.lookAt(look);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
    let l = 9, r = -9, b = 9, t = -9;
    for (const p of pts) {
      seen.copy(p).project(cam);
      l = Math.min(l, seen.x); r = Math.max(r, seen.x); b = Math.min(b, seen.y); t = Math.max(t, seen.y);
    }
    const k = Math.tan((fov * Math.PI) / 360) * d,
      // where there is room beside him he stands in the middle, not he and his sword together
      spare = Math.max(0, pad - (r - l) / 2),
      mid = (l + r) / 2,
      X = (mid + Math.min(spare, Math.max(-spare, seen.copy(heart).project(cam).x - mid))) * k * wide;
    look.x += X * Math.cos(yaw);
    look.z -= X * Math.sin(yaw);
    look.y += ((b + t) / 2) * k;
    d *= Math.max((r - l) / 2, (t - b) / 2) / pad;
  }
  // Put the soles on the painted dais. Centering a box that includes
  // the tip of a greatsword would make his boots shift on every change.
  const depth = -seen.set(0, 0, 0).applyMatrix4(cam.matrixWorldInverse).z;
  const floor = seen.set(0, 0, 0).project(cam).y;
  cam.translateY((floor + 0.562) * Math.tan((fov * Math.PI) / 360) * depth);
  cam.updateMatrixWorld(true);
}
