// Dozens of wisps for the price of one: every wisp is drawn from a single instanced copy of the model in foes.js.
import { T } from './gfx.js';
import { foeModel } from './foes.js';
import { wispHere } from './wisp.js';

const M = new T.Matrix4(),
  W = new T.Color();

export class Swarm {
  constructor(scene, kind = 'wisp', max = 64) {
    this.scene = scene;
    this.kind = kind;
    this.max = max;
    this.cast();
  }
  // makes the one that all of them are drawn from
  cast() {
    this.painted = wispHere();
    const { scene, max } = this,
      t = (this.t = foeModel(this.kind));
    t.root.updateMatrixWorld(true);
    this.parts = [];
    t.root.traverse((o) => {
      if (!o.isMesh) return;
      const im = new T.InstancedMesh(o.geometry, o.material, max);
      im.castShadow = o.castShadow;
      im.renderOrder = o.renderOrder;
      im.frustumCulled = false;
      im.count = 0;
      im.setColorAt(0, W.setScalar(1));
      im.userData.still = true;
      scene.add(im);
      this.parts.push([o, im]);
    });
  }
  // the painting has come (js/wisp.js): from now on they are drawn from that, those already about as well
  renew() {
    if (this.painted || !wispHere()) return;
    for (const [, im] of this.parts) {
      im.removeFromParent();
      im.dispose();
    }
    this.t.free();
    this.cast();
  }
  // stands in for a foeModel: same fields, nothing to draw
  model() {
    const root = new T.Group(),
      u = { uFlash: { value: 0 }, uFlashC: { value: new T.Color(0xffffff) }, uRim: { value: new T.Color(0) } };
    root.rotation.order = 'YXZ';
    const m = { root, body: root, mat: { userData: { u } }, kind: this.kind, atk: 0, h: this.t.h, swarm: true, time: 0, mv: 0 };
    m.update = (t, dt, mv) => {
      m.time = t;
      m.mv = mv;
    };
    m.free = () => root.removeFromParent();
    return m;
  }
  draw(foes) {
    const t = this.t;
    let n = 0;
    for (const e of foes) {
      const m = e.m;
      if (!m.swarm || !m.root.visible || n >= this.max) continue;
      t.root.position.copy(m.root.position);
      t.root.rotation.copy(m.root.rotation);
      t.root.scale.copy(m.root.scale);
      t.atk = m.atk;
      t.update(m.time, 0, m.mv);
      t.root.updateMatrixWorld(true);
      const u = m.mat.userData.u,
        k = u.uFlash.value,
        c = u.uFlashC.value;
      W.setRGB(1 + k * 2.4 * c.r, 1 + k * 2.4 * c.g, 1 + k * 2.4 * c.b);
      for (const [o, im] of this.parts) {
        im.setMatrixAt(n, M.copy(o.matrixWorld));
        im.setColorAt(n, W);
      }
      n++;
    }
    for (const [, im] of this.parts) {
      im.count = n;
      im.visible = n > 0;
      if (n) im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true;
    }
  }
}
