// The shadow of the sun, for the least work. What stands still is drawn into a depth picture once and kept; every frame starts from
// a copy of that and adds only what moves. The picture hangs over the ground the camera can see, turned so that it fits it best,
// and moves in whole points of itself, so the edge of a shadow stays where it is while the hero walks past.
// What lies past its edge comes from a second picture, of the whole level, where the level has one (shadow_far.js).
// The stairs (lift.js) only ever raise or sink the whole world at once, so the kept picture is hung at its own height and stays true.
import { T, CASTER, FARSHADE, clamp } from './gfx.js';
import { FarShade, across } from './shadow_far.js';
import * as LIFT from './lift.js';

const K = T.ShaderChunk;
// a lamp that does not reach this far, or is out, costs one comparison and not a whole surface worked out for nothing
K.lights_fragment_begin = K.lights_fragment_begin.replace(
  /(getPointLightInfo[\s\S]*?)(RE_Direct\( directLight,[^;]*;)/,
  '$1if ( directLight.visible ) { $2 }',
);

const SLACK = 2, // metres the picture reaches past what is seen on each side, so that it need not move every step
  DEEP = 100, // from its near side to its far side
  SUNWARD = 55, // and how much of that lies towards the sun
  CALM = 8, // frames a thing has to stay as it is before it is taken for still
  LOOSE = 2500; // triangles that may go on being drawn every frame before it pays to make the kept picture again

// a depth picture the shader can compare against, four points at a time
function plate(w, h) {
  const t = new T.WebGLRenderTarget(w, h, { format: T.RedFormat, minFilter: T.NearestFilter, magFilter: T.NearestFilter }),
    d = (t.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType));
  d.compareFunction = T.LessEqualCompare;
  d.minFilter = d.magFilter = T.LinearFilter;
  return t;
}
// three.js hands shadow.map.texture to the materials: that has to be the depth, not the colour
const face = (t) => ({ texture: t.depthTexture, dispose: () => (t.depthTexture.dispose(), t.dispose()) });
const free = (t) => t && (t.depthTexture.dispose(), t.dispose());

const v = new T.Vector3(),
  X = new T.Vector3(),
  Y = new T.Vector3(),
  L = new T.Vector3(),
  O = new T.Vector3(),
  M = new T.Matrix4(),
  HALF = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1),
  SCREEN = [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  FAR = [36, 32, 28, 25, 22, 19];

export class Shade {
  constructor(r, sun) {
    this.r = r;
    this.sun = sun;
    this.box = null;
    this.far = new FarShade(sun, plate, free);
    this.moved = true;
    this.kept = []; // what the kept picture was made of
    this.calm = [];
    this.quick = [];
    this.notes = new WeakMap();
    this.seen = 0;
    this.poly = Array.from({ length: 4 }, () => new T.Vector3());
    this.group = { visible: true, layers: { test: () => false }, children: null };
    this.eye = { layers: new T.Layers() };
    this.count = { baked: 0 };
    const sh = sun.shadow;
    sh.updateMatrices = () => {}; // aim() has done it
    sh.camera.matrixAutoUpdate = sh.camera.matrixWorldAutoUpdate = false;
    this.hook();
    this.size(sh.mapSize.x);
    // a card that was lost and is back has forgotten the pictures, and three.js has made itself a new shadowMap
    r.domElement.addEventListener('webglcontextrestored', () => {
      this.hook();
      this.moved = true;
      this.far.open(this.far.world);
    });
  }
  // stands between three.js and its own drawing of shadows
  hook() {
    const { r, sun } = this,
      S = r.shadowMap,
      native = S.render;
    S.render = (lights, scene, cam) => {
      if (!S.enabled || !lights.length) return;
      let update = S.autoUpdate || S.needsUpdate;
      if (lights.includes(sun)) {
        // The mirror and the main view share a frame. Aim both near
        // shadows once, even when the reflection draws the scene first.
        update = this.due || !sun.shadow.map;
        this.draw(native, scene, cam);
        const { x: w, y: h } = sun.shadow.mapSize, B = this.box;
        const on = this.far.fit(B && { box: B, w, h, top: B.z + SUNWARD, deep: DEEP }, L, this.soft || 0.085);
        FARSHADE.map[0] = on ? this.far.map.depthTexture : sun.shadow.map.texture; // there must always be one to look at
        if (lights.length === 1) return;
        // The Garden has two simultaneous eclipses. The distant map
        // is in the first sun's coordinates only. Use the independent
        // near maps for the pair, with a live second shadow on the hero.
        lights = lights.filter((l) => l !== sun);
        // Thrift moves the silhouettes of larger meshes onto the
        // shadow-only layer. Both suns need to see those casters.
        this.eye.layers.mask = cam.layers.mask | (1 << CASTER);
        cam = this.eye;
      }
      FARSHADE.fit[3] = 0;
      // the lamps of the Gear screen: nothing is kept, but the shader wants the same kind of picture
      for (const l of lights) {
        const q = l.shadow;
        if (q.plate?.width === q.mapSize.x && q.plate.height === q.mapSize.y) continue;
        free(q.plate);
        q.plate = plate(q.mapSize.x, q.mapSize.y);
        q.map = null;
      }
      FARSHADE.map[0] = lights[0].shadow.plate.depthTexture;
      if (!update && lights.every((l) => l.shadow.map)) return;
      S.needsUpdate = true;
      for (const l of lights) l.shadow.map = l.shadow.plate;
      native.call(S, lights, scene, cam);
      for (const l of lights) l.shadow.map = face(l.shadow.plate);
    };
  }
  // n points wide and three quarters of that high
  size(n) {
    if (this.live?.width === n) return;
    free(this.live);
    free(this.still);
    this.sun.shadow.mapSize.set(n, n * 0.75);
    this.live = plate(n, n * 0.75);
    this.still = plate(n, n * 0.75);
    this.sun.shadow.map = null;
    this.box = null;
  }
  // a new island: fine is how many metres one point of a picture 2048 wide may cover, soft how wide the edge of a shadow is,
  // whole the level itself if its shadows are to be kept from end to end
  open(fine, soft, whole = null) {
    this.far.open(whole);
    this.fine = fine;
    this.soft = soft;
    this.box = null;
  }
  // the next picture is drawn whole, with everything in it: only to have it compiled and sent
  whole() {
    this.all = this.due = true;
  }

  /* ---------- where it hangs ---------- */
  // the four corners of the ground on the screen, no further than `far` from the place that is looked at
  ground(cam, at, far) {
    const P = this.poly;
    O.setFromMatrixPosition(cam.matrixWorld);
    SCREEN.forEach(([x, y], i) => {
      const p = P[i];
      v.set(x, y, 0.5).unproject(cam).sub(O).normalize();
      const t = v.y < -0.02 ? (this.floor - O.y) / v.y : 400;
      p.copy(O).addScaledVector(v, Math.max(0, t));
      p.y = this.floor;
    });
    let ok = Math.hypot(P[0].x - at.x, P[0].z - at.z) < 40 && Math.hypot(P[1].x - at.x, P[1].z - at.z) < 40;
    for (const i of [2, 3]) {
      const a = P[i - 2],
        b = P[i],
        d = Math.abs(b.z - at.z);
      if (d > far) b.lerpVectors(a, b, clamp((far - Math.abs(a.z - at.z)) / Math.max(1e-3, Math.abs(b.z - a.z)), 0.05, 1));
      if (!Number.isFinite(b.x + b.z)) ok = false;
    }
    // a camera that looks at the sky, in a film or on the title
    if (!ok) SCREEN.forEach(([x, y], i) => P[i].set(at.x + x * 20, this.floor, at.z - y * 20));
    return P;
  }
  // how far the corners reach along two directions
  reach(P) {
    const R = (this.span ??= { a0: 0, a1: 0, b0: 0, b1: 0 });
    R.a0 = R.b0 = Infinity;
    R.a1 = R.b1 = -Infinity;
    for (const p of P) {
      const a = p.dot(X) + this.high * X.y,
        b = p.dot(Y) + this.high * Y.y;
      R.a0 = Math.min(R.a0, a);
      R.a1 = Math.max(R.a1, a);
      R.b0 = Math.min(R.b0, b);
      R.b1 = Math.max(R.b1, b);
    }
    return R;
  }
  axes(roll) {
    across(L, roll, X, Y);
  }
  // once a frame, before anything is drawn. cam: the camera of the game, at: the ground it looks at
  aim(cam, at, floor = 0) {
    this.floor = floor;
    const sun = this.sun,
      sh = sun.shadow,
      [w, h] = [sh.mapSize.x, sh.mapSize.y];
    cam.updateMatrixWorld();
    this.due = true;
    this.high = LIFT.level();
    L.copy(sun.position).sub(sun.target.position).normalize();
    let B = this.box;
    if (B && (B.dir.dot(L) < 0.999999 || !this.fine)) B = null;
    if (B) {
      this.axes(B.roll);
      const R = this.reach(this.ground(cam, at, B.far)),
        W = B.t * w,
        H = B.t * h,
        a = R.a1 - R.a0,
        b = R.b1 - R.b0;
      if (a > W - 1 || b > H - 1 || (a + 4 * SLACK < W * 0.8 && b + 4 * SLACK < H * 0.8)) B = null; // the camera has drawn back, or come close
      else {
        // where it is overrun it moves on until its other side touches, so that it can stay there the longest
        const on = (c, size, lo, hi) => {
          const n = hi > c + size / 2 ? lo - 0.1 + size / 2 : lo < c - size / 2 ? hi + 0.1 - size / 2 : c;
          return Math.round(n / B.t) * B.t;
        };
        const cx = on(B.x, W, R.a0, R.a1),
          cy = on(B.y, H, R.b0, R.b1);
        if (cx !== B.x || cy !== B.y) {
          B.x = cx;
          B.y = cy;
          this.moved = true;
        }
      }
    }
    if (!B) {
      // the finest picture that still shows the shadows far enough off
      const fine = ((this.fine || 0.026) * 2048) / w;
      let best = null;
      for (const far of FAR) {
        const P = this.ground(cam, at, far);
        for (let i = 0; i < 36; i++) {
          this.axes((i / 36) * Math.PI);
          const R = this.reach(P),
            t = Math.max((R.a1 - R.a0 + 2 * SLACK) / w, (R.b1 - R.b0 + 2 * SLACK) / h);
          if (!best || t < best.t) best = { t, far, roll: (i / 36) * Math.PI, x: (R.a0 + R.a1) / 2, y: (R.b0 + R.b1) / 2, dir: L.clone() };
        }
        if (best.t <= fine) break;
      }
      B = this.box = best;
      B.x = Math.round(B.x / B.t) * B.t;
      B.y = Math.round(B.y / B.t) * B.t;
      this.axes(B.roll);
      const c = sh.camera;
      c.left = (-B.t * w) / 2;
      c.right = (B.t * w) / 2;
      c.bottom = (-B.t * h) / 2;
      c.top = (B.t * h) / 2;
      c.near = 0;
      c.far = DEEP;
      c.updateProjectionMatrix();
      sh.radius = (this.soft || 0.085) / B.t;
      this.moved = true;
    }
    // along the light: the ground in the middle of the picture, as it was when the picture was made
    if (this.moved) B.z = (this.high + this.floor - B.x * X.y - B.y * Y.y) / L.y;
    const c = sh.camera;
    c.matrixWorld.makeBasis(X, Y, L);
    O.set(0, 0, 0).addScaledVector(X, B.x).addScaledVector(Y, B.y).addScaledVector(L, B.z + SUNWARD);
    O.y -= this.high;
    c.matrixWorld.setPosition(O);
    c.position.copy(O);
    c.matrixWorldInverse.copy(c.matrixWorld).invert();
    M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    sh._frustum.setFromProjectionMatrix(M);
    sh.matrix.multiplyMatrices(HALF, M);
  }

  /* ---------- what is in it ---------- */
  // has it changed in any way that its shadow would show?
  same(o, n) {
    const e = o.matrixWorld.elements,
      m = n.m,
      p = o.geometry.attributes.position;
    let ok = n.g === o.geometry && n.v === (p?.version ?? 0) && n.i === (o.isInstancedMesh ? o.instanceMatrix.version : 0) && n.c === (o.count ?? 0) && n.t === o.material && n.s === o.material.visible;
    for (let i = 0; i < 16; i++)
      if (m[i] !== e[i]) {
        m[i] = e[i];
        ok = false;
      }
    if (!ok) {
      n.g = o.geometry;
      n.v = p?.version ?? 0;
      n.i = o.isInstancedMesh ? o.instanceMatrix.version : 0;
      n.c = o.count ?? 0;
      n.t = o.material;
      n.s = o.material.visible;
    }
    return ok;
  }
  walk(o) {
    if (!o.visible) return;
    const own = o.isMesh || o.isPoints || o.isLine;
    if (own && (o.children.length || o.isSkinnedMesh || !o.geometry.attributes.position)) {
      if (o.castShadow || o.children.length) this.quick.push(o);
      return;
    }
    if (own) {
      if (!o.castShadow) return;
      let n = this.notes.get(o);
      if (!n) {
        this.notes.set(o, (n = { m: new Float64Array(16), n: 0, at: 0, wait: CALM }));
        this.same(o, n);
      } else if (this.same(o, n)) n.n++;
      else {
        n.n = 0;
        if (n.kept) {
          this.moved = true;
          n.wait = Math.min(1200, n.wait * 4); // it only rests now and then: be slower to believe it next time
        }
      }
      n.at = this.seen;
      if (n.n >= n.wait) this.calm.push(o);
      else this.quick.push(o);
      return;
    }
    for (const c of o.children) this.walk(c);
  }
  draw(native, scene, cam) {
    const r = this.r,
      sh = this.sun.shadow;
    if (!this.due && sh.map) return;
    this.due = false;
    if (!this.box) this.aim(cam, this.sun.target.position);
    this.due = false;
    this.eye.layers.mask = cam.layers.mask | (1 << CASTER);
    const pass = (to, list) => {
      this.group.children = list;
      sh.map = to;
      r.shadowMap.needsUpdate = true;
      native.call(r.shadowMap, [this.sun], this.group, this.eye);
    };
    this.far.bake(pass, L, this.high);
    if (this.all) {
      this.all = false;
      this.moved = true;
      pass(this.live, [scene]);
    } else {
      this.seen++;
      this.calm.length = this.quick.length = 0;
      this.walk(scene);
      let loose = 0;
      for (const o of this.kept) if (this.notes.get(o)?.at !== this.seen) this.moved = true; // it is gone
      for (const o of this.calm)
        if (!this.notes.get(o).kept) {
          const g = o.geometry;
          loose += ((g.index ?? g.attributes.position).count / 3) * (o.count ?? 1);
        }
      if (this.moved || loose > LOOSE) {
        for (const o of this.kept) {
          const n = this.notes.get(o);
          if (n) n.kept = false;
        }
        [this.kept, this.calm] = [this.calm, this.kept];
        for (const o of this.kept) this.notes.get(o).kept = true;
        pass(this.still, this.kept);
        this.moved = false;
        this.count.baked++;
      } else for (const o of this.calm) if (!this.notes.get(o).kept) this.quick.push(o);
      const clear = r.clear;
      r.clear = this.copy ??= () => {
        const gl = r.getContext(),
          { width: w, height: h } = this.still;
        r.state.bindFramebuffer(gl.READ_FRAMEBUFFER, r.properties.get(this.still).__webglFramebuffer);
        gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
        r.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
      };
      try {
        pass(this.live, this.quick);
      } finally {
        r.clear = clear;
      }
    }
    sh.map = this.face?.texture === this.live.depthTexture ? this.face : (this.face = face(this.live));
  }
}
