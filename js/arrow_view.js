// Persistent batches shared by every point of the quiver and its crown.
import { T, Geo, box, cyl, cone, tor } from './gfx.js';
import { along, bearing, gap } from './arrow_paths.js';
import { SWEEP_TIME } from './chain_rules.js';
import { ChainView } from './chain_view.js';
const salt = 0xfff3c1, sun = 0xffc04c, jade = 0x69ffe1, white = 0xebffff;
const up = new T.Vector3(0, 1, 0), front = new T.Vector3(0, 0, 1), axis = new T.Vector3();
const m = new T.Matrix4(), rot = new T.Quaternion(), size = new T.Vector3(), at = new T.Vector3(), tint = new T.Color();

// The tip sits at the origin. In flight +Y points forward.
export function shaft() {
  const a = new Geo();
  a.add(cone(.105, .31, 5), [0x98ffd5, 0xffffff], { p: [0, -.155, 0] });
  a.add(cyl(.032, .024, 1.13, 6), [0xfff3c7, 0x885028], { p: [0, -.76, 0] });
  for (const y of [-.32,-.99,-1.28]) a.add(cyl(.043, .043, .06, 6), salt, {p:[0,y,0]});
  for (let i = 0; i < 3; i++) {
    const yaw = i * Math.PI * 2 / 3;
    a.add(box(.022, .32, .128), [0x83c9c8, 0xffffff], { p:[Math.sin(yaw)*.063,-1.16,Math.cos(yaw)*.063], r:[0,yaw,0] });
  }
  return a.build();
}

function batch(scene, geometry, max, opacity = 1) {
  const mat = new T.MeshBasicMaterial({ vertexColors: !!geometry.attributes.color, transparent: opacity < 1,
    opacity, depthWrite: opacity === 1, fog: false, toneMapped: false });
  const mesh = new T.InstancedMesh(geometry, mat, max);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.count = 0;
  scene.add(mesh);
  return mesh;
}
function put(mesh, colour, k) {
  if (mesh.count >= mesh.instanceMatrix.count) return;
  mesh.setMatrixAt(mesh.count, m.compose(at, rot, size));
  mesh.setColorAt(mesh.count++, tint.set(colour).multiplyScalar(k));
}
function segment(mesh, from, to, height, width, colour, k, trim = 0) {
  const length = gap(from, to);
  if (length < trim + .06) return;
  at.set((from.x + to.x) * .5, height, (from.z + to.z) * .5);
  rot.setFromAxisAngle(up, bearing(from, to));
  size.set(width, width * .54, length - trim);
  put(mesh, colour, k);
}
function featherShape() {
  const q = new Geo();
  for (let i = 0; i < 9; i++) {
    const w = .19 * Math.sin((i + .5) / 9 * Math.PI);
    for (const s of [-1, 1]) {
      q.add(box(w, .055, .035), i < 7 ? 0x193c39 : salt, {p:[w * .52*s, i*.069, 0], r:[0, 0, s*.52]});
    }
  }
  q.add(cyl(.011, .02, 1.04), salt, {p:[0,.18,0]});
  return q.build();
}

export class ArrowView {
  constructor(scene) {
    this.shafts = batch(scene, shaft(), 96);
    this.halos = batch(scene, tor(.42, .035, 20).rotateX(-Math.PI / 2), 56, .88);
    this.threads = batch(scene, box(1,1,1), 232, .59);
    this.feather = batch(scene, featherShape(), 1);
    this.chains = new ChainView(scene, batch);
    this.meshes = [this.shafts, this.halos, this.threads, this.feather, ...this.chains.meshes];
  }
  clear() {
    for (const mesh of this.meshes) { mesh.count = 0; mesh.visible = false; }
  }
  ring(p, colour, scale, power, height = .085) {
    at.set(p.x, height, p.z);
    rot.identity();
    size.setScalar(scale);
    put(this.halos, colour, power);
  }
  // An arc on the same plane as the spinning tips conveys reach and
  // direction even when a frame skips most of the angular movement.
  sweepTrail(f) {
    const { radius, approach } = f.sweep, yaw = bearing(f.to,f.pos);
    const length = Math.min(1.54, Math.PI*2*(f.age-approach)/SWEEP_TIME);
    let last = f.pos;
    for (let i=1; i<=9; i++) {
      const t = i/9, end = along(f.to,yaw-t*length,radius);
      segment(this.threads,last,end,.9,.13-.1*t,jade,2.5-2.25*t);
      last = end;
    }
  }
  draw(q) {
    this.clear();
    const { time, st, feedback } = q.g;
    this.chains.begin(q);
    const hook = q.g.s.mods.leap === 'grapnel' && q.g.s.lvl >= 2 && !(q.g.p.cds.leap > 0) && q.chains.hook;
    const crown = [];
    for (const pin of q.pins) {
      if (time < pin.ready) continue;
      const royal = pin.type === 'royal', ghost = pin.type === 'ghost';
      const colour = royal || pin.hook ? sun : ghost ? 0xc5a7ff : jade;
      const landed = Math.min(1, (time - pin.ready) * 5);
      const k = feedback.steady ? 1 : 1 + .11 * Math.sin(4*time + pin.x);
      at.set(pin.x, -.04, pin.z);
      rot.setFromUnitVectors(up, axis.set(.18, -1, .29).normalize());
      size.setScalar(pin.hook ? 1.61 : royal ? .95 : 1.12);
      put(this.shafts, colour, k * 1.8);
      if (pin.hook || pin.net) this.chains.hook(at,rot,pin.hook ? 1.05 : .71);
      if (hook === pin) this.ring(pin, sun, 1.55, 2.5);
      this.ring(pin, colour, k * (.87 + .62 * (1-landed)), 1.55);
      if (royal) crown.push(pin);
      else if (!ghost) this.chains.planted(q,pin);
      if (pin.locked || pin.mod === 'greathunt' && pin.order%3) continue;
      // Two fine strokes read on pale marble as well as dark paths. Keep
      // them low and narrow so a red enemy warning always dominates.
      const home = q.home;
      segment(this.threads, pin, home, .104, royal ? .076 : .082, royal ? 0x5e3214 : 0x063632, .66, .75);
      segment(this.threads, pin, home, .121, royal ? .038 : .048, colour, pin.taut ? 2 : .92, .74);
      // A short travelling highlight shows the direction of Recall. Omit
      // it on the crown so ten converging threads stay legible.
      if (pin.taut && !feedback.steady && gap(pin, home) > 2.5) {
        const f = .12 + ((time * .63) % 1) * .76;
        at.set(pin.x + (home.x-pin.x)*f, .14, pin.z + (home.z-pin.z)*f);
        size.set(.096, .048, .42);
        put(this.threads, 0xeafff9, 2.3 * Math.sin(f * Math.PI));
      }
    }
    crown.forEach((pin,i) => {
      const closed = pin.mod === 'maiden' || pin.mod === 'ring';
      this.chains.royal(q, pin, crown[i+1] || (closed && crown.length>1 ? crown[0] : null));
    });
    this.chains.effects(q);
    if (q.feather && st.falseHome) {
      const left = q.feather.until - time;
      at.set(q.feather.x, .61 + Math.sin(time*6)*.053, q.feather.z);
      rot.setFromAxisAngle(axis.set(0, 0, 1), -.5);
      size.setScalar(1.3);
      put(this.feather, salt, 2);
      this.ring(q.feather, sun, 1.12 + .7 * left, 1.7);
    }
    const { nest, mark, slam } = q.mastery;
    if (nest) {
      const k = (nest.until - time) / 6;
      this.ring(nest, 0x87cbff, 2.6, 1.2);
      this.ring(nest, white, 1.1 + 1.5 * k, 1.75);
      for (let i = 0; i < 3; i++) this.ring(along(nest, i * 2 * Math.PI / 3 + (feedback.steady ? 0 : time), .62), sun, .5, 1.65);
    }
    if (mark) {
      const { foe } = mark, k = (mark.until - time) / 5;
      this.ring(foe, mark.perfect ? sun : white, 2 * foe.r + 1.4, 2.2);
      this.ring(foe, white, 2 * foe.r + 1.4 * k, 1.4);
      for (let i = 0; i < 4; i++) {
        const yaw = (i + (mark.perfect ? .5 : 0)) * Math.PI / 2;
        segment(this.threads, along(foe, yaw, foe.r + .15), along(foe, yaw, foe.r + .65), .15, .1, sun, 2);
      }
    }
    if (slam) this.ring(slam, sun, 2 * slam.r * Math.min(1, (slam.at - time) * 2), 2.2);
    const w = q.wire;
    if (w && time >= w.ready) {
      segment(this.threads, w.a, w.b, .26, .12, 0xffbb68, 2.35);
      segment(this.threads, w.a, w.b, .085, .15, 0x522222, 1);
    }
    for (const f of q.flights) {
      if (f.age < 0) continue;
      const { from, to, pos, t } = f;
      const c = f.spectral ? 0x8fdcff : f.echo ? 0xca9bff : f.falling || f.rising || f.royal || f.hitInfo?.heavy ? sun : f.returning ? jade : white;
      const y = f.rising ? 1.35 + 8.65*t : f.falling ? 10 * (1 - t*t) : f.bird ? 1.45 + Math.sin(t*Math.PI)*(f.via ? 1.34 : .65) :
        f.spinning ? .89 : f.returning ?
        1.18 * (1 - (1-t)**4) : 1.37 + Math.sin(Math.PI*t)*.36 - 1.31*t**5;
      at.set(pos.x, y, pos.z);
      if (f.bird && f.heading !== undefined) axis.set(Math.sin(f.heading),0,Math.cos(f.heading));
      else if (f.spinning) axis.set(pos.z-to.z,0,to.x-pos.x);
      else axis.set(to.x - from.x, f.rising ? 8.65 : f.falling ? -1 : f.returning ? 3 * (1-t)**3 :
        f.bird ? 0 : 1.12*Math.cos(Math.PI*t) - 6.55*t**4, to.z-from.z);
      if (!axis.lengthSq()) axis.z = .1;
      rot.setFromUnitVectors(up, axis.normalize());
      const hook = f.hitInfo?.hook || f.hook;
      size.setScalar(f.verdict ? 3.1 : hook ? 1.63 : f.hitInfo?.heavy ? 1.38 : 1.04);
      put(this.shafts, c, 2.2);
      if (hook || f.net || f.pin?.net) this.chains.hook(at,rot,hook ? 1.06 : .67);
      this.chains.flying(f,pos,y,axis,size.x);
      if (f.bird) this.chains.falcon(f,y);
      if (f.spinning) {
        if (!feedback.steady) this.sweepTrail(f);
        continue;
      }
      const l = Math.min(f.bird ? 1.75 : 3.7, gap(from, pos) + .3);
      at.addScaledVector(axis, -l * .5);
      rot.setFromUnitVectors(front, axis);
      size.set(.082, .082, l);
      put(this.threads, c, 1.85);
    }
    this.chains.captives(q, this);
    for (const mesh of this.meshes) if (mesh.count) {
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = mesh.visible = true;
    }
  }
}
