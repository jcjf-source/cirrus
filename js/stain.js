// The Painted Orchards are too clean for him. There he drips, black, as if he had walked out of a well of it: boots, hem and blade
// leave wet marks that run together, creep outwards wherever he stands, dry from the edges in and at last fade from the stone.
// Every mark is a soft mound of nothing but height. Each frame the mounds near the camera are added up, seen from above, into one
// picture, and where the sum is high enough there is oil. So two drops that touch become one puddle with one shining edge.
// All of it is for the eye: no rule of the game looks at it.
import { T, TAU, rand, angDiff, noise, clamp } from './gfx.js';
import { NOISE } from './fxkit.js';
import { sceneryRealm } from './arena_plans.js';
import { grounded } from './footsteps.js';

const COL = '\n#include <colorspace_fragment>\n';
const SPAN = 56, // metres of ground in the picture
  AHEAD = 9, // the camera looks at more of what lies beyond him than of what lies behind
  DRY = 6, // seconds until a mark has lost its shine
  LIFE = 15, // and until it is gone
  FALL = 15,
  // a mound is only oil where it is steep enough, and that is this much of its radius
  SEEN = 0.67,
  // the stone moves an edge by no more than this
  STRAY = 0.2;
export const stained = (world) => sceneryRealm(world?.lay.venue) === 'orchards';

/* ---------- the marks ---------- */
class Ground {
  constructor(scene, n, size, hdr) {
    this.n = n;
    this.head = this.made = 0;
    this.t = 0;
    this.last = -1e9; // when the newest mark was made
    const quad = new T.PlaneGeometry(2, 2),
      g = (this.g = new T.InstancedBufferGeometry());
    g.index = quad.index;
    g.setAttribute('position', quad.attributes.position);
    this.at = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage); // x z, half its length, yaw
    this.is = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage); // born, seconds to spread, radius, seconds to dry
    g.setAttribute('at', this.at);
    g.setAttribute('is', this.is);
    g.setAttribute('no', new T.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i), 1));
    g.instanceCount = 0;
    this.lo = n;
    this.hi = 0;
    const mid = { value: new T.Vector2() },
      t = { value: 0 };
    this.u = { mid, t };
    const mounds = new T.Mesh(
      g,
      new T.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        transparent: true,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneFactor,
        uniforms: { mid, t, head: (this.uHead = { value: 0 }) },
        // the oldest make room for new ones, and must have gone by then
        vertexShader: `attribute vec4 at,is; attribute float no; uniform vec2 mid; uniform float t,head; varying vec2 q; varying vec3 k;
          void main(){ float age=t-is.x, old=mod(head-no-1.+${n}.,${n}.)/${n}., g=1.-clamp(age/is.y,0.,1.), r=is.z*(1.-.62*g*g), h=at.z*(1.-.5*g*g);
            float gone=(1.-smoothstep(${(LIFE * 0.6).toFixed(1)},${LIFE.toFixed(1)},age))*(1.-smoothstep(.82,.98,old));
            k=vec3(h/r,1.-smoothstep(is.w*.3,is.w,age),gone); q=position.xy*vec2(1.,1.+h/r);
            float c=cos(at.w), s=sin(at.w); vec2 p=q*r, w=at.xy+vec2(p.x*c+p.y*s,p.y*c-p.x*s);
            gl_Position=gone>0.?vec4((w-mid)/${SPAN / 2}.,0.,1.):vec4(2.,2.,2.,1.); }`,
        fragmentShader: `varying vec2 q; varying vec3 k; void main(){ vec2 p=vec2(q.x,max(abs(q.y)-k.x,0.)); float f=max(0.,1.-dot(p,p)); f*=f; gl_FragColor=vec4(f,f*k.y,f*k.z,1.); }`,
      }),
    );
    mounds.frustumCulled = false;
    this.set = new T.Scene();
    this.set.add(mounds);
    this.cam = new T.Camera();
    this.type = hdr ? T.HalfFloatType : T.UnsignedByteType;
    this.map = { value: null };
    this.size(size);

    // one flat sheet over the ground: no island in the Orchards stands higher than the next (js/lift.js).
    // It is laid in squares of a metre, and only where there is a mark: clean stone costs nothing
    this.cells = new Map(); // which square: when its last mark is gone
    const square = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0.5, 0, 0.5),
      sheet = (this.sheet = new T.InstancedBufferGeometry());
    sheet.index = square.index;
    sheet.setAttribute('position', square.attributes.position);
    this.cell = new T.InstancedBufferAttribute(new Float32Array((SPAN + 2) ** 2 * 2), 2).setUsage(T.DynamicDrawUsage);
    sheet.setAttribute('cell', this.cell);
    sheet.instanceCount = 0;
    this.m = new T.Mesh(
      sheet,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        uniforms: {
          mid,
          t,
          map: this.map,
          px: this.px,
          N: NOISE,
          top: { value: new T.Color() },
          low: { value: new T.Color() },
          sun: { value: new T.Color() },
          dir: { value: new T.Vector3(0, 1, 0) },
        },
        vertexShader: `attribute vec2 cell; varying vec3 w; void main(){ w=vec3(position.x+cell.x,.047,position.z+cell.y); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
        fragmentShader: `varying vec3 w; uniform vec2 mid; uniform float t,px; uniform sampler2D map,N; uniform vec3 top,low,sun,dir;
          void main(){
            // the stone has a grain, and no edge runs straight across it
            vec2 g=vec2(texture2D(N,w.xz*.19).r,texture2D(N,w.zx*.19+.4).r)-.5, f=vec2(texture2D(N,w.xz*.7+.3).r,texture2D(N,w.zx*.7+.8).r)-.5, u=(w.xz+g*.3+f*.07-mid)/${SPAN}.+.5;
            vec3 h=texture2D(map,u).rgb; if(h.r<.2) discard;
            float edge=smoothstep(.25,.34,h.r), wet=smoothstep(.22,.42,h.g), there=smoothstep(.0,.34,h.b);
            vec2 e=abs(w.xz-mid)/${SPAN / 2}.; there*=smoothstep(1.,.94,max(e.x,e.y));
            // dry, it is a shadow in the marble, darkest along the line where the edge used to be
            float rim=smoothstep(.62,.32,h.r); vec3 c=vec3(.016,.012,.016); float al=edge*mix(.68+.18*rim-.22*smoothstep(.4,.62,texture2D(N,w.xz*.7).r),.985,wet);
            if(wet>.01){
              vec4 q=vec4(texture2D(map,u+vec2(px,0.)).g,texture2D(map,u-vec2(px,0.)).g,texture2D(map,u+vec2(0.,px)).g,texture2D(map,u-vec2(0.,px)).g); q=q/(q+.45); float a=q.x-q.y, b=q.z-q.w;
              // it lies nearly flat, and only its rim is steep enough to catch the sun
              vec2 r=(texture2D(N,w.xz*.23+vec2(t*.006,-t*.004)).rg-.5)*.34; vec3 n=normalize(vec3(-a*.4+r.x,1.,-b*.4+r.y)), m=normalize(vec3(-a*1.4+r.x,1.,-b*1.4+r.y)), v=normalize(cameraPosition-w), o=reflect(-v,n);
              float F=.03+.97*pow(1.-max(dot(n,v),0.),5.); vec3 s=mix(low*.55,top*1.5+.06,smoothstep(-.05,.5,o.y)); s=mix(vec3(dot(s,vec3(.33))),s,.45);
              // violet and green, faintly, the way oil has them
              vec3 film=.5+.5*cos(6.283*(dot(n,v)*1.7+h.g*.5)+vec3(0.,2.1,4.2));
              float hot=max(dot(reflect(-v,m),dir),0.); c=mix(c,vec3(.006,.005,.008)+s*F*(.75+.5*film)+sun*(pow(hot,170.)*2.2+pow(hot,16.)*.03),wet); }
            al*=there; if(al<.01) discard; gl_FragColor=vec4(c,al);${COL}}`,
      }),
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = 2.5; // over the warnings too: red light laid over it made it look like blood, and the marks are too thin to hide one
    this.m.visible = false;
    this.m.userData.still = true;
    scene.add(this.m);
  }
  size(px) {
    if (this.rt?.width === px) return;
    this.rt?.dispose();
    this.rt = new T.WebGLRenderTarget(px, px, { type: this.type, depthBuffer: false });
    this.map.value = this.rt.texture;
    (this.px ??= { value: 0 }).value = 1.5 / px;
  }
  light(pal) {
    const u = this.m.material.uniforms;
    u.top.value.set(pal.sky[0]);
    u.low.value.set(pal.sky[1]);
    u.sun.value.set(pal.sun);
    u.dir.value.set(...pal.light.dir).normalize();
  }
  // half: how long it is, from the middle, along yaw
  add(x, z, r, { half = 0, yaw = 0, grow = 0.12, dry = DRY } = {}) {
    const i = this.head;
    this.at.setXYZW(i, x, z, half, yaw);
    this.is.setXYZW(i, this.t, grow, r / SEEN, dry * (0.7 + 0.6 * noise(x * 0.45, z * 0.45)));
    this.lo = Math.min(this.lo, i);
    this.hi = Math.max(this.hi, i + 1);
    this.head = (i + 1) % this.n;
    this.made = Math.min(this.n, this.made + 1);
    this.last = this.t;
    const R = r / SEEN + STRAY,
      ex = Math.abs(Math.sin(yaw)) * half + R,
      ez = Math.abs(Math.cos(yaw)) * half + R;
    for (let a = Math.floor(x - ex); a <= x + ex; a++) for (let b = Math.floor(z - ez); b <= z + ez; b++) this.cells.set((a + 2048) * 4096 + b + 2048, this.t + LIFE);
  }
  // the squares that are in the picture and have something on them
  lay(x, z) {
    const { cells, cell, t } = this,
      far = SPAN / 2;
    let n = 0;
    for (const [k, end] of cells) {
      if (end < t) {
        cells.delete(k);
        continue;
      }
      const a = Math.floor(k / 4096) - 2048,
        b = (k % 4096) - 2048;
      if (a + 1 > x - far && a < x + far && b + 1 > z - far && b < z + far) cell.setXY(n++, a, b);
    }
    this.sheet.instanceCount = n;
    if (!n) return;
    cell.clearUpdateRanges();
    cell.addUpdateRange(0, n * 2);
    cell.needsUpdate = true;
  }
  wipe() {
    this.cells.clear();
    this.sheet.instanceCount = 1; // so that the first frame behind the veil also readies this shader
    this.seen = null;
    this.head = this.made = 0;
    this.last = -1e9;
    this.t = 0;
  }
  draw(r, x, z) {
    const live = this.t - this.last < LIFE && this.made > 0;
    this.m.visible = live;
    if (!live) return;
    // held still (a menu, a frozen blow) the picture is already right
    const seen = `${this.t} ${this.head} ${x} ${z} ${this.rt.width}`;
    if (seen === this.seen && r.properties.get(this.rt.texture).__webglTexture) return;
    this.seen = seen;
    if (this.hi > this.lo) {
      for (const a of [this.at, this.is]) {
        a.clearUpdateRanges();
        a.addUpdateRange(this.lo * 4, (this.hi - this.lo) * 4);
        a.needsUpdate = true;
      }
      this.lo = this.n;
      this.hi = 0;
    }
    this.g.instanceCount = this.made;
    this.uHead.value = this.head;
    this.u.t.value = this.t;
    // by whole pixels, or every edge would crawl as the camera moves
    const k = SPAN / this.rt.width;
    this.u.mid.value.set(Math.round(x / k) * k, Math.round((z - AHEAD) / k) * k);
    this.lay(this.u.mid.value.x, this.u.mid.value.y);
    const was = r.getRenderTarget();
    r.setRenderTarget(this.rt);
    r.render(this.set, this.cam);
    r.setRenderTarget(was);
  }
}

/* ---------- what is still falling ---------- */
// It gathers, draws out into a string, lets go, and is a mark where it lands
const O = new T.Object3D(),
  DOWN = new T.Vector3(0, 1, 0),
  D = new T.Vector3(),
  A = new T.Vector3();
class Drops {
  constructor(scene, n) {
    this.p = Array.from({ length: n }, () => ({ on: 0 }));
    this.i = 0;
    // round below and drawn out to a thread above: one high, one wide
    const g = new T.LatheGeometry([[0, 0], [0.62, 0.05], [1, 0.17], [0.86, 0.3], [0.45, 0.46], [0.2, 0.68], [0.09, 1]].map((q) => new T.Vector2(...q)), 7);
    this.u = { sun: { value: new T.Color() }, dir: { value: new T.Vector3(0, 1, 0) } };
    this.m = new T.InstancedMesh(
      g,
      new T.ShaderMaterial({
        uniforms: this.u,
        vertexShader: `varying vec3 n,w; void main(){ mat3 m=mat3(instanceMatrix); n=m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))); vec4 q=instanceMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`,
        fragmentShader: `varying vec3 n,w; uniform vec3 sun,dir; void main(){ vec3 q=normalize(n), v=normalize(cameraPosition-w); float h=max(dot(reflect(-v,q),dir),0.); gl_FragColor=vec4(vec3(.008,.006,.01)+sun*(pow(h,40.)*1.1+.035*pow(1.-max(dot(q,v),0.),3.)),1.);${COL}}`,
      }),
      n,
    );
    this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    this.m.frustumCulled = false;
    this.m.renderOrder = 3; // after him, or he would be drawn as if a wall stood in front of him
    this.m.count = 0;
    this.m.userData.still = true;
    scene.add(this.m);
  }
  // from: writes where it hangs into a vector. Without one it is already on its way
  add(w, o) {
    const p = this.p[(this.i = (this.i + 1) % this.p.length)];
    Object.assign(p, { on: 1, w, from: null, t: 0, hold: 0.3, len: 0.2, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }, o);
    if (p.from) {
      p.from(A);
      [p.x, p.y, p.z] = [A.x, A.y, A.z];
    }
  }
  clear() {
    for (const p of this.p) p.on = 0;
    this.m.count = 0;
    this.m.visible = false;
  }
  update(dt, land) {
    let j = 0;
    for (const p of this.p) {
      if (!p.on) continue;
      let l, w = p.w;
      if (p.from) {
        const { x, y, z } = p;
        p.from(A);
        p.t += dt;
        const k = Math.min(1, p.t / p.hold);
        l = 0.05 + p.len * k * k;
        w *= 0.45 + 0.55 * k;
        [p.x, p.y, p.z] = [A.x, Math.max(0.03, A.y - l), A.z];
        D.copy(DOWN);
        if (k >= 1 || p.y <= 0.03) {
          // it keeps a little of the way he was going
          const q = dt > 1e-4 ? 0.35 / dt : 0;
          p.vx = clamp((p.x - x) * q, -3, 3);
          p.vz = clamp((p.z - z) * q, -3, 3);
          p.vy = clamp((p.y - y) * q, -2, 1);
          p.from = null;
        }
      } else {
        p.vy -= FALL * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        if (p.y <= 0.03 && land(p)) p.on = 0;
        if (p.y < -9) p.on = 0;
        if (!p.on) continue;
        const v = Math.hypot(p.vx, p.vy, p.vz);
        l = p.w * 3 + v * 0.022;
        D.set(-p.vx, -p.vy, -p.vz).divideScalar(v || 1);
      }
      O.position.set(p.x, p.y, p.z);
      O.quaternion.setFromUnitVectors(DOWN, D);
      O.scale.set(w, l, w);
      O.updateMatrix();
      this.m.setMatrixAt(j++, O.matrix);
    }
    this.m.count = j;
    this.m.visible = j > 0;
    if (j) this.m.instanceMatrix.needsUpdate = true;
  }
}

/* ---------- him ---------- */
export class Stain {
  constructor(scene, { touch = false, hdr = true } = {}) {
    this.touch = touch;
    this.ground = new Ground(scene, touch ? 1100 : 2400, touch ? 1024 : 2048, hdr);
    this.drops = new Drops(scene, touch ? 50 : 110);
    this.veins = [];
    this.on = false;
    this.wet = 0;
    this.tip = new T.Vector3();
    this.reset();
  }
  reset() {
    this.path = rand(100);
    this.still = this.fed = this.walked = this.rolled = this.due = this.dueHem = this.dueSeep = 0;
    this.high = 0;
    this.struck = null;
    this.x = this.z = null;
  }
  // a new island: clean, whichever realm it is in
  enter(world) {
    this.world = world;
    this.on = stained(world);
    this.ground.wipe();
    this.ground.m.visible = false;
    this.drops.clear();
    this.veins.length = 0;
    this.reset();
    this.ground.light(world.pal);
    this.drops.u.sun.value.copy(this.ground.m.material.uniforms.sun.value);
    this.drops.u.dir.value.copy(this.ground.m.material.uniforms.dir.value);
  }
  size(quality) {
    this.ground.size(quality > 1 ? 2048 : 1024);
    this.few = quality < 1 ? 0.5 : 1;
  }
  mark(x, z, r, o) {
    if (!grounded(this.world, x, z, 0.12 + r)) return false;
    if (this.pools?.some((q) => Math.hypot(x - q.x, z - q.z) < q.r)) return false; // the water in a basin stays clear
    this.ground.add(x, z, r, o);
    return true;
  }
  // a thin arm that feels its way outwards
  vein(x, z, a, r, left, every) {
    if (this.veins.length < 40) this.veins.push({ x, z, a, a0: a, r, left, every, wait: 0 });
  }
  creep(dt) {
    for (const v of this.veins) {
      for (v.wait -= dt; v.wait <= 0 && v.left > 0; v.wait += v.every) {
        const step = 0.085 + v.r;
        v.a += rand(-0.55, 0.55) + angDiff(v.a, v.a0) * 0.16;
        v.x += Math.sin(v.a) * step;
        v.z += Math.cos(v.a) * step;
        v.left -= step;
        v.r = Math.max(0.017, v.r * rand(0.86, 0.99));
        if (!this.mark(v.x, v.z, v.r, { half: step * 0.55, yaw: v.a, grow: v.every * 2.5 })) v.left = 0;
        if (v.left > 0.35 && Math.random() < 0.13) this.vein(v.x, v.z, v.a + (Math.random() < 0.5 ? -1 : 1) * rand(0.5, 1), v.r * 0.8, v.left * rand(0.3, 0.7), v.every);
      }
    }
    this.veins = this.veins.filter((v) => v.left > 0);
  }
  // he comes down hard, or the blade does
  splash(x, z, k = 1) {
    const n = Math.round(9 * k * this.few);
    for (let i = 0; i < 4; i++) this.mark(x + rand(-0.2, 0.2) * k, z + rand(-0.2, 0.2) * k, rand(0.16, 0.3) * k);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rand(-0.3, 0.3);
      this.vein(x + Math.sin(a) * 0.2 * k, z + Math.cos(a) * 0.2 * k, a, rand(0.04, 0.075) * k, rand(0.4, 1.3) * k, 0.022);
      this.fling(x, 0.25, z, Math.sin(a) * rand(1.5, 4.5) * k, rand(1.5, 4.5), Math.cos(a) * rand(1.5, 4.5) * k);
    }
  }
  fling(x, y, z, vx, vy, vz) {
    this.drops.add(rand(0.022, 0.05), { x, y, z, vx, vy, vz });
  }
  land(p) {
    const v = Math.hypot(p.vx, p.vz),
      r = p.w * rand(1.1, 1.9);
    // what falls beside the island goes on falling
    if (!grounded(this.world, p.x, p.z, 0.1)) return false;
    // thrown, it lands as a stroke; dropped, as a round one
    this.mark(p.x, p.z, r, { half: Math.min(0.15, v * 0.018), yaw: Math.atan2(p.vx, p.vz), grow: 0.09 });
    if (p.w > 0.034 && Math.random() < 0.6) {
      const a = v > 1 ? Math.atan2(p.vx, p.vz) + rand(-0.5, 0.5) : rand(TAU),
        d = r + rand(0.05, 0.16);
      this.mark(p.x + Math.sin(a) * d, p.z + Math.cos(a) * d, r * rand(0.22, 0.45));
    }
    return true;
  }
  // after he has moved. pools: water he may be standing in
  update(dt, h, p, pools) {
    const want = this.on ? 1 : 0;
    this.wet = want ? Math.min(1, this.wet + dt * 0.8) : 0;
    h.soak(this.wet);
    if (!this.on || !p) return;
    this.pools = pools;
    this.ground.t += dt;
    this.creep(dt);
    this.drops.update(dt, (q) => this.land(q));
    if (dt < 1e-5) return;
    const x = p.x,
      z = p.z,
      far = this.x === null ? 0 : Math.hypot(x - this.x, z - this.z),
      way = far > 1e-4 && far < 2 ? Math.atan2(x - this.x, z - this.z) : h.face,
      act = p.act?.id,
      air = h.lift > 0.05,
      few = this.few ?? 1;
    this.x = x;
    this.z = z;
    if (far > 2) this.tip.copy(h.t); // set down somewhere else
    // boots: heel and sole, as they come down
    const foot = h.feet.landed;
    if (foot >= 0 && !air && !p.dead) {
      const f = h.feet.f[foot],
        a = h.yaw.x + h.spin + (foot ? -0.14 : 0.14),
        s = Math.sin(a),
        c = Math.cos(a);
      this.mark(f.x + s * 0.13, f.z + c * 0.13, rand(0.085, 0.105), { half: 0.085, yaw: a, grow: 0.08 });
      this.mark(f.x - s * 0.12, f.z - c * 0.12, rand(0.06, 0.075), { half: 0.03, yaw: a, grow: 0.08 });
    }
    // between them the hem draws a line, thick and thin and broken, as from a brush that is never lifted for long
    if (!air && far < 2) this.walked += far;
    if (this.walked > 0.13) {
      this.path += this.walked;
      this.walked = 0;
      const q = noise(this.path * 0.9, 3.7) * 0.65 + noise(this.path * 2.6, 9.1) * 0.35,
        o = (noise(this.path * 0.8, 21.3) - 0.5) * 0.6,
        bx = x - Math.sin(way) * 0.2 + Math.cos(way) * o,
        bz = z - Math.cos(way) * 0.2 - Math.sin(way) * o;
      if (q > 0.44) this.mark(bx, bz, 0.024 + 0.42 * (q - 0.44) ** 1.25 * few, { half: 0.085, yaw: way, grow: 0.2 });
      if (q > 0.68 && Math.random() < 0.22) this.vein(bx, bz, way + Math.PI + rand(-1.4, 1.4), 0.04, rand(0.3, 0.9), 0.1);
      if (Math.random() < 0.42 * few) {
        const k = Math.random() ** 3;
        this.mark(x + rand(-0.5, 0.5), z + rand(-0.5, 0.5), 0.02 + 0.085 * k);
      }
    }
    // a roll wipes it along the floor
    if (act === 'dodge') {
      this.rolled += far;
      if (this.rolled > 0.17) {
        this.rolled = 0;
        const o = rand(-0.2, 0.2);
        this.mark(x + Math.cos(way) * o, z - Math.sin(way) * o, rand(0.05, 0.19), { half: rand(0.12, 0.3), yaw: way + rand(-0.12, 0.12) });
      }
    }
    // he lands, or the great blow does
    if (this.high > 0.6 && h.lift < 0.05) this.splash(x, z, act === 'arrive' ? 1.3 : 1.15);
    this.high = h.lift < 0.05 ? 0 : Math.max(this.high, h.lift);
    const down = (h.cname === 'swing2' || h.cname === 'slam') && h.clip ? h.clip : null;
    if (!down) this.struck = null;
    else if (h.ct / h.cd < 0.4) this.struck = down;
    else if (this.struck && h.ct / h.cd > 0.54) {
      this.struck = null;
      this.splash(h.t.x, h.t.z, 0.8);
    }
    // standing still, it gathers under him and begins to feel its way out
    this.still = far / dt < 0.25 && !air && (!p.act || p.dead) ? this.still + dt : 0;
    if (!this.still) this.fed = 0;
    else if (this.still > 0.25 + this.fed * 0.42 + Math.max(0, this.fed - (p.dead ? 26 : 15)) * 0.9) {
      const n = this.fed++,
        a = n * 2.4 + rand(0.5),
        full = n >= (p.dead ? 26 : 15), // after that it is only kept from drying
        d = full ? rand(0.05, 0.36) : 0.07 + 0.08 * Math.sqrt(n) * rand(0.6, 1.5);
      this.mark(x + Math.sin(a) * d, z + Math.cos(a) * d, full ? rand(0.24, 0.32) : rand(0.13, 0.24), { grow: 1.6 });
      if (n > 1 && n % 2 && !full) this.vein(x + Math.sin(a) * d, z + Math.cos(a) * d, a, rand(0.04, 0.06), rand(0.7, 1.7), 0.17);
    }
    if (p.dead) return;
    // the blade, from the middle to the tip
    this.due += dt * few * (this.touch ? 5 : 9);
    while (this.due > 1) {
      this.due--;
      const k = 1 - Math.random() ** 1.6 * 0.75,
        side = rand(-0.03, 0.03);
      this.drops.add(rand(0.02, 0.042), {
        hold: rand(0.25, 0.6),
        len: rand(0.08, 0.5) * (Math.random() < 0.35 ? 1 : 0.4),
        from: (v) => ((v.lerpVectors(h.b, h.t, k).y -= 0.02), (v.x += side)),
      });
    }
    // the hem of the cape, and his hands
    this.dueHem += dt * few * (this.touch ? 4 : 8);
    while (this.dueHem > 1) {
      this.dueHem--;
      const C = h.cape,
        hem = C.m.visible && Math.random() < 0.75,
        i = ((C.H - 1) * C.W + ((Math.random() * C.W) | 0)) * 3,
        hand = h.j[Math.random() < 0.5 ? 'laL' : 'haL'];
      this.drops.add(rand(0.016, 0.034), {
        hold: rand(0.15, 0.4),
        len: rand(0.05, 0.22),
        from: hem ? (v) => v.set(C.p[i], C.p[i + 1], C.p[i + 2]) : (v) => v.setFromMatrixPosition(hand.matrixWorld),
      });
    }
    // out from under the plates, slower and heavier than anything that is only wet
    this.dueSeep += dt * few * (this.touch ? 3 : 7);
    while (this.dueSeep > 1) {
      this.dueSeep--;
      const from = h.seep();
      if (from) this.drops.add(rand(0.024, 0.05), { hold: rand(1.1, 2.8), len: rand(0.2, 0.75), from });
    }
    // and whatever a swing throws off it
    const T1 = h.t,
      sx = (T1.x - this.tip.x) / dt,
      sy = (T1.y - this.tip.y) / dt,
      sz = (T1.z - this.tip.z) / dt,
      v = Math.hypot(sx, sy, sz);
    if (h.clip && v > 14 && act !== 'arrive') {
      this.flick = (this.flick || 0) + dt * few * (h.cname === 'spin' ? 18 : 40);
      const q = Math.min(1, 34 / v) * 0.16;
      while (this.flick > 1) {
        this.flick--;
        const k = rand(0.55, 1),
          g = q * k * rand(0.6, 1.3);
        A.lerpVectors(h.b, T1, k);
        this.fling(A.x, Math.max(0.06, A.y), A.z, sx * g + (A.x - x) * rand(0.4, 1.2), sy * g * 0.5 + rand(0.2, 1.6), sz * g + (A.z - z) * rand(0.4, 1.2));
      }
    }
    this.tip.copy(T1);
  }
  // before the veil lifts, so that the first step does not wait for a shader
  warm(r) {
    const { rt, set, cam } = this.ground,
      was = r.getRenderTarget();
    r.setRenderTarget(rt);
    r.render(set, cam);
    r.setRenderTarget(was);
  }
  draw(r, x, z) {
    if (this.on) this.ground.draw(r, x, z);
  }
}
