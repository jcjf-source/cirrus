// The gladiator as the Gear screen and the Armoury show him: a figure that stands for its picture, and the little set it stands on.
// The pose is only for looking at. How he fights, runs and rests in the world is js/hero.js's business, and nothing here changes it.
import { T, mirror } from './gfx.js';
import { Hero } from './hero.js';
import { SIZE } from './herorig.js';
import { V, smooth } from './limbs.js';

/* He leans on his sword: weight on the right leg, the left one eased, the point of the blade on the floor before him.
   Everything is in his own space: x to his left, y up, z the way he faces; angles in radians, [pitch, yaw, roll].
   hip how far the pelvis is from under him, hips how it is turned; chest and head are turned against what carries them.
   grip where the right hand holds the hilt; point which way, seen from above, the blade runs down to the floor; flat how it is rolled.
   off the left hand; elbow which way each one points; foot [x, z, toes out]; wind how much the cloth is stirred */
export const STAND = {
  hip: [0.03, -0.03, 0.02], hips: [0, 0.02, -0.07],
  chest: [-0.06, 0.2, 0.13], head: [0.1, -0.42, -0.06],
  grip: [-0.42, 0.97, 0.2], point: -0.36, flat: 0.12,
  // low enough that the arms hang nearly straight, with the elbows behind him rather than out to the sides
  off: [0.37, 0.97, 0.08], elbowR: [-0.3, -0.4, -0.85], elbowL: [0.25, -0.2, -0.95],
  footR: [-0.25, 0.17, -0.3], footL: [0.27, 0.06, 0.3],
  wind: 0.6,
};
// seen from the side the blade comes round towards the viewer, or it would push him out of the picture
export const ASIDE = { point: -0.85 };
const M = new T.Matrix4(), R = new T.Matrix4(), A = V(), B = V(), C = V(), G = V(), H = V(), E = new T.Euler(0, 0, 0, 'YXZ');
const turned = (o, [x, y, z]) => o.quaternion.setFromEuler(E.set(x, y, z, 'YXZ'));

export class Mannequin extends Hero {
  constructor(scene) {
    super(scene);
    this.sil.visible = this.bladeSil.visible = false;
    // the plain figure that casts his shadow in the world is hidden with the silhouette: here he casts his own
    for (const m of [this.skins.body, this.cape.m, this.waist.m]) m.castShadow = m.receiveShadow = true;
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
  stand(P) {
    this.breath = 0;
    this.body.position.set(0, 0, 0);
    this.body.rotation.set(0, 0, 0);
    this.hips.position.set(P.hip[0], SIZE.hip + P.hip[1], P.hip[2]);
    turned(this.hips, P.hips);
    turned(this.torso, P.chest);
    turned(this.head, P.head);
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
    let long = ends[0].y + 0.12;
    for (let i = 0; i < 6; i++) {
      const down = Math.min(0.95, low / long), flat = Math.sqrt(1 - down * down);
      aim([Math.sin(P.point) * flat, -down, Math.cos(P.point) * flat], B);
      // the flat of the blade: upright, then rolled about its length
      C.set(0, 1, 0).transformDirection(M);
      A.crossVectors(B, C).normalize().applyAxisAngle(B, roll);
      C.crossVectors(A, B);
      this.sword.quaternion.setFromRotationMatrix(R.makeBasis(A, B, C));
      this.sword.position.copy(G).addScaledVector(B, 0.12);
      R.copy(M).invert();
      let y = 9;
      for (const e of ends) y = Math.min(y, H.copy(e).applyQuaternion(this.sword.quaternion).add(this.sword.position).applyMatrix4(R).y);
      if (Math.abs(y - 0.01) < 0.002) break;
      long *= (P.grip[1] - y) / low;
    }
    this.arm('R', G, G, 1, A.set(...P.elbowR).normalize(), B);
    H.set(...P.off).applyMatrix4(M);
    this.arm('L', H, H, 0, A.set(...P.elbowL).normalize(), B);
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
    const P = view === 'side' ? { ...STAND, ...ASIDE } : STAND;
    this.stand(P);
    for (let i = 0; i < steps; i++) {
      for (const h of this.hung) h.swing(0.03);
      for (const c of this.trails) c.update(0.03, this.root);
      if (this.cape.m.visible) {
        this.cape.update(0.03, this.torso, this.root, P.wind, 0);
        this.waist.update(0.03, this.root, P.wind * 0.5, 0);
      }
    }
  }
}

// A dark room with one tall window: a warm key from high on his right that casts shadows, a cold light along each edge, and little else.
export const LIGHT = { sky: 0.3, key: 3.2, cold: 3.4, warm: 2.6, fill: 0.45, room: 0.85 };
export function room(r, L = LIGHT) {
  const s = new T.Scene(),
    lamp = (c, k, x, y, z) => {
      const l = new T.DirectionalLight(c, k);
      l.position.set(x, y, z);
      l.target.position.set(0, 1.2, 0);
      s.add(l, l.target);
      return l;
    },
    key = lamp(0xfff0dc, L.key, -2.6, 7, 4.6);
  lamp(0x9db8ff, L.cold, 4.5, 3.5, -4.5);
  lamp(0xffb874, L.warm, -5, 2.4, -3.6);
  lamp(0xc9d2ff, L.fill, 4, 1.5, 5);
  s.add(new T.HemisphereLight(0xdcdde8, 0x3a3634, L.sky));
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -3, right: 2.6, top: 2.4, bottom: -3.4, near: 1, far: 16 });
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.012;
  key.shadow.radius = 2.2;
  s.fog = new T.Fog(0x1c1238, 0, 900);
  s.environment = mirror(r).texture;
  s.environmentIntensity = L.room;
  // the floor is only what falls on it
  const floor = new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShadowMaterial({ opacity: 0.55, fog: false }));
  // and only near him, so that no shadow is cut off by the edge of the picture
  floor.material.onBeforeCompile = (o) => {
    o.vertexShader = 'varying vec2 vOut;\n' + o.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOut=position.xy;');
    o.fragmentShader = 'varying vec2 vOut;\n' + o.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.a*=1.-smoothstep(.35,1.,length((vOut-vec2(-.3,-.7))*vec2(vOut.x>-.3?.8:.55,.42)));\n#include <tonemapping_fragment>');
  };
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  s.add(floor);
  return s;
}

/* ---------- the camera ---------- */
// It stands where the view wants it and steps back until he fits, sword and all; every outfit is framed alike.
export const VIEW = { gear: [-0.3, 1.25, 24], front: [-0.12, 1.35, 20], side: [-1.15, 1.3, 20], back: [2.86, 1.45, 20] };
const seen = V(), look = V();
export function frame(cam, q, w, h, view = 'gear', pad = 0.94) {
  const [yaw, high, fov] = VIEW[view], at = (o, x, y, z) => o.localToWorld(V(x, y, z)), pts = [];
  for (const e of q.shape()) pts.push(at(q.sword, e.x, e.y, e.z));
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
}
