// Particles, warnings, slashes, stone. Ink, violet and ember are yours, crimson is always "get out of here".
// This file is the machinery; the look of each skill is composed in fxskills.js from the brushes in fxkit.js.
import { shatterGeo, propFragments } from './foes.js';
import { T, DAY, TAU, rand, clamp, lerp, pbr } from './gfx.js';
import {
  tint,
  NOISE,
  INKED,
  Sweeps,
  Marks,
  Flares,
  Warnings,
  Strokes,
  SLASH,
  RING,
  SHAFT,
  SMOKE,
  CRACKS,
  POOL,
  GLOW,
  BRILLIANT,
  stoneGeos,
  slabGeo,
  linkGeo,
  hookGeo,
  splinterGeo,
  dash,
} from './fxkit.js';
import { Skills } from './fxskills.js';
import { floorAt } from './lift.js';
import { Blows } from './fxblows.js';
import { volleyGuides } from './champion_tells.js';
export const DANGER = 0xf0302e;
const COL = '\n#include <colorspace_fragment>\n';
// only the part of a buffer that is in use goes to the graphics card
export const send = (a, n) => {
  a.clearUpdateRanges();
  a.addUpdateRange(0, n * a.itemSize);
  a.needsUpdate = true;
};
const O = new T.Object3D(),
  C = new T.Color(),
  HOT = new T.Color(0xff5a34).multiplyScalar(4),
  COLD = new T.Color(0x140d12),
  WHITE = new T.Color(0xffffff),
  glow = new T.Color();
// particle shapes
export const SOFT = 0,
  SPARK = 1,
  FLAME = 2,
  PUFF = 3,
  FEATHER = 4,
  PETAL = 5,
  DROP = 6,
  DUST = 7,
  STRAW = 8;
const INK = 0x100c14;

class Core {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
    this.beacons = [];
    this.q = 2;
    this.sweeps = new Sweeps(scene);
    this.marks = new Marks(scene);
    this.strokes = new Strokes(scene);
    this.flares = new Flares(scene);
    this.warnings = new Warnings(scene);
    this.volleys = [];
    // motes: soft lights, four-point sparks, little flames and rolling ink
    const N = (this.N = 480);
    this.pt = [];
    this.pi = 0;
    const g = new T.BufferGeometry();
    for (const [n, k] of [
      ['position', 3],
      ['col', 3],
      ['sa', 4],
    ])
      g.setAttribute(n, new T.BufferAttribute(new Float32Array(N * k), k).setUsage(T.DynamicDrawUsage));
    this.pts = new T.Points(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { h: { value: 800 }, N: NOISE, day: DAY },
        vertexShader:
          'attribute vec3 col; attribute vec4 sa; uniform float h; flat varying vec3 c; flat varying vec4 k; flat varying vec2 hg; void main(){c=col;hg=vec2(position.y,sa.x*.5*viewMatrix[1][1]);k=vec4(sa.y,floor(sa.z),fract(sa.z)*6.2832,sa.w);vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=sa.x*h/-m.z;}',
        fragmentShader: `flat varying vec3 c; flat varying vec4 k; flat varying vec2 hg; uniform sampler2D N; uniform float day; void main(){ vec2 p=gl_PointCoord*2.-1.; p.y=-p.y; float r=length(p),al; vec3 q=c; if(r>1.42) discard;
          // how far above the floor this part of it is: what is soft must not end in a line where it goes through
          float up=hg.x+p.y*hg.y, soft=smoothstep(-.02*hg.y,.55*hg.y,up);
          if(k.y<.5){ al=pow(max(0.,1.-r),1.3)*soft; q=mix(c,vec3(1.),smoothstep(.5,0.,r)*.6); if(day>.5) q=mix(c*c*.8,c,smoothstep(.6,0.,r)); }
          else if(k.y<1.5){ float s=sin(k.z),o=cos(k.z); p=abs(vec2(o*p.x-s*p.y,s*p.x+o*p.y)); float d=min(p.x*4.5+p.y,p.y*4.5+p.x); al=smoothstep(1.,.8,d); q=mix(c*1.35,vec3(2.4),smoothstep(.75,.3,d)); if(day>.5) q=mix(c*c*.6,q,smoothstep(.8,.45,d)); }
          else if(k.y<2.5){ // a lick of fire: a hot heart, colour round it, and it burns away from the outside
            float n=texture2D(N,p*.13+k.z+vec2(0.,k.w*.5)).r-.5, n2=texture2D(N,p*.42+k.z*1.7+vec2(0.,k.w*1.1)).r-.5, y=p.y*.5+.5, x=p.x+n*y*1.7, w=.47*sqrt(max(0.,y*1.15))*pow(max(0.,1.-y),.85)*1.75+.001;
            float f=1.-abs(x)/w+n2*.9*y-(1.-k.w)*.55, heat=f*(1.15-y*.55)*(.45+.7*k.w); al=smoothstep(0.,.34,f)*smoothstep(0.,.1,y)*(.6+.4*smoothstep(.1,.4,f));
            // the old dark burns red inside; every other colour burns to its own white
            float dark=step(c.g,.1); q=mix(c*mix(.55,.8,dark),mix(c*1.45,vec3(1.0,.05,.17),dark*.85),smoothstep(.08,.34,heat)); q=mix(q,mix(c*1.7+vec3(.7,.5,.25),vec3(2.4,.85,.2),dark),smoothstep(.42,.72,heat));
            if(day>.5){ q=mix(c*mix(.62,1.05,smoothstep(.12,.6,heat)),q*.6,dark); al=min(1.,al*1.35); } }
          else if(k.y>3.5){ // light things that turn over as they fall
            float a=k.z+k.w*5., s=sin(a), o=cos(a), f=.35+.65*abs(cos(k.w*8.+k.z)); vec2 u=vec2(o*p.x-s*p.y,s*p.x+o*p.y);
            if(k.y<4.5){ u.x/=f; u.x+=u.y*u.y*.16; float y=u.y*.5+.5, w=.34*pow(max(0.,sin(3.1416*pow(y,.75))),.7)*step(.12,y)+.02, d=abs(u.x)-w; al=smoothstep(.03,-.03,d)*step(abs(u.y),.98); float barb=sin((u.y*1.1+abs(u.x)*1.5)*30.); al*=1.-.5*smoothstep(.55,.95,barb)*smoothstep(-.2,-.02,d); q=c*mix(.66,1.12,smoothstep(-.3,.3,u.x)); q=mix(q,c*.5,smoothstep(.05,.02,abs(u.x))); }
            else if(k.y<5.5){ u.x/=f; float w=.56*sqrt(max(0.,1.-u.y*u.y))*(.72+.3*u.y), d=abs(u.x)-w+.16*smoothstep(.55,1.,u.y)*smoothstep(.22,.0,abs(u.x)); al=smoothstep(.03,-.05,d); q=mix(c*1.12,mix(c,vec3(1.),.45),smoothstep(.2,-.9,u.y)); q*=mix(.72,1.,smoothstep(-.35,.3,u.x)); }
            else if(k.y<6.5){ float d=r-.62; al=smoothstep(.05,-.04,d); float e=smoothstep(-.4,.0,d); q=mix(c*.55,c*1.25,e); q=mix(q,vec3(2.1),smoothstep(.2,.08,length(p-vec2(-.2,.24)))); }
            else if(k.y<7.5){ vec2 o=p*.17+k.z+vec2(0.,k.w*.12); float n=texture2D(N,o).r, n2=texture2D(N,p*.4+k.z).r, l=texture2D(N,o+vec2(-.022,.04)).r; // it thins from the edge in, and each billow is lit from above and shades the next
              al=smoothstep(.0,.62,1.02-r-(n-.5)*.95-(1.-k.w)*.42)*(.5+.6*n2)*smoothstep(1.,.8,r)*soft; q=c*mix(.6,1.12,smoothstep(-.6,.5,p.y-p.x*.4+(n-l)*4.5)); if(day>.5) q*=vec3(.5,.49,.55); }
            else { float d=max(abs(u.x)-.1*(1.-u.y*u.y),abs(u.y)-.85); al=smoothstep(.05,-.03,d); q=c*mix(.7,1.25,smoothstep(-.8,.8,u.y)); } }
          else { float n=clamp((texture2D(N,p*.3+k.z).r-.5)*1.7+.5,0.,1.), d=n*1.1+.12-r-(1.-k.w)*.6; al=smoothstep(0.,.5,d)*smoothstep(1.,.75,r)*.85*soft; q=c*mix(.84,1.12,smoothstep(-.4,.35,p.y-p.x*.5+(n-.5)*1.4)); }
          al*=k.x; if(al<.01) discard; gl_FragColor=vec4(q,al);${COL}}`,
      }),
    );
    this.pts.frustumCulled = false;
    this.pts.renderOrder = 6;
    scene.add(this.pts);
    for (let i = 0; i < N; i++) this.pt.push({ l: 0 });
    this.pts.userData.still = true;
    const pool = (n, geo, mat, coloured, shadow) => {
      const m = new T.InstancedMesh(geo, mat, n);
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      if (coloured) m.setColorAt(0, C.set(0xffffff));
      m.frustumCulled = false;
      m.castShadow = !!shadow;
      m.count = 0;
      scene.add(m);
      return m;
    };
    const stone = pbr(),
      light = new T.MeshBasicMaterial({ fog: false, side: T.DoubleSide }),
      many = (n) => Array.from({ length: n }, () => ({ l: 0 })),
      [body, seam] = stoneGeos();
    // splinters
    this.S = 260;
    this.sh = many(this.S);
    this.si = 0;
    this.shm = pool(this.S, splinterGeo(), pbr({ vertexColors: false }), true);
    // black stone, its glowing seams, and slabs levered out of the ground
    this.K = 190;
    this.sp = many(this.K);
    this.ki = 0;
    this.spm = pool(this.K, body, stone, false, true);
    this.vem = pool(this.K, seam, light, true);
    this.slm = pool(60, slabGeo(), stone, true, true);
    for (const m of [this.shm, this.spm, this.vem, this.slm]) m.userData.still = true;
    // streaking sparks
    this.Q = 150;
    this.sk = many(this.Q);
    this.qi = 0;
    this.skm = pool(this.Q, dash(), light, true);
    this.skm.userData.still = true;
    // chain links and their hooks
    this.lkm = pool(280, linkGeo(), stone);
    this.hkm = pool(24, hookGeo(), stone);
    this.wh = { a: 0, on: 0, x: 0, z: 0, r: 3, ang: 0, edge: 0xb0406f };
    this.now = 0;
  }
  mote(x, y, z, o = {}) {
    const p = this.pt[(this.pi = (this.pi + 1) % this.N)];
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = p.vy = p.vz = p.g = 0;
    p.s = 0.3;
    p.l = 0.6;
    p.drag = 2;
    p.al = 1;
    p.k = SOFT;
    Object.assign(p, o);
    p.k += Math.random() * 0.99;
    p.up = floorAt(x, z); // the floor it came from
    p.m = p.l;
    const c = tint(o.c ?? 0xffffff);
    p.r = c.r;
    p.gc = c.g;
    p.b = c.b;
    return p;
  }
  // a spray of mixed shapes: dark colours roll as ink, light ones flash as four-point sparks
  burst(x, y, z, n, c, sp = 5, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = rand(TAU),
        v = rand(0.3, 1) * sp,
        h = Array.isArray(c) ? c[i % c.length] : c,
        k = tint(h),
        dark = k.r + k.g + k.b < 0.45;
      this.mote(x, y, z, {
        vx: Math.sin(a) * v,
        vz: Math.cos(a) * v,
        vy: rand(0.1, 1) * sp * 0.7,
        s: dark ? rand(0.5, 1) : rand(0.18, 0.46),
        l: rand(0.3, 0.6),
        k: dark ? PUFF : SPARK,
        ...o,
        c: h,
      });
    }
  }
  shards(x, y, z, n, cols, sp = 6, dx = 0, dz = 0) {
    for (let i = 0; i < n; i++) {
      const p = this.sh[(this.si = (this.si + 1) % this.S)],
        a = rand(TAU),
        v = rand(0.3, 1) * sp;
      p.x = x;
      p.y = y + rand(-0.3, 0.5);
      p.up = floorAt(x, z);
      p.z = z;
      p.vx = Math.sin(a) * v + dx;
      p.vz = Math.cos(a) * v + dz;
      p.vy = rand(3, 8);
      p.rx = rand(6);
      p.ry = rand(6);
      p.w = rand(-12, 12);
      p.s = rand(0.6, 1.7);
      p.l = rand(0.7, 1.3);
      p.c = tint(cols[i % cols.length]);
    }
  }
  sparks(x, y, z, n, c, sp, dx = 0, dz = 0, len = 1) {
    const k = Math.hypot(dx, dz) ? 0.55 : 1;
    for (let i = 0; i < n; i++) {
      const p = this.sk[(this.qi = (this.qi + 1) % this.Q)],
        a = rand(TAU),
        v = rand(0.35, 1) * sp;
      p.x = x;
      p.y = y;
      p.z = z;
      p.up = floorAt(x, z);
      p.vx = Math.sin(a) * v * k + dx * v;
      p.vy = rand(-0.1, 0.8) * sp * 0.6;
      p.vz = Math.cos(a) * v * k + dz * v;
      p.m = p.l = rand(0.14, 0.36);
      p.w = rand(0.05, 0.1);
      p.len = len;
      p.c = tint(Array.isArray(c) ? c[i % c.length] : c);
    }
  }
  // the flash where steel meets porcelain
  star(x, y, z, s, c = 0xffe6c4) {
    this.flash(BRILLIANT, x, y, z, rand(-0.5, 0.5), s * 0.34, s * 0.34, 0.16, INK, c);
  }
  // one flare that plays once
  flash(mode, x, y, z, rot, w, h, dur, A, B, al = 1) {
    return this.add(null, dur, (t) => this.flares.add(mode, x, y, z, rot, w, h, t, A, al, B));
  }
  crack(x, z, r, dur = 2.2, cave = 0, B = 0xc9743a) {
    const s = rand(1),
      ember = new T.Color(B),
      yaw = rand(TAU);
    return this.add(null, dur, (t) => this.marks.add(CRACKS, x, 0.05, z, yaw, r * 1.12, r * 1.12, t, cave, s, 0x0b080f, 0.92, dur > 3 ? glow.copy(ember).multiplyScalar(Math.max(0, 1 - (t * dur) / 1.6)) : B)); // a crack may stay for half a minute; the fire in it may not
  }
  dust(x, z, n, r, c = 0xd9cdc6) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rand(0.5),
        v = rand(0.6, 1.25) * r * 2.4;
      this.mote(x + Math.sin(a) * r * 0.5, 0.35, z + Math.cos(a) * r * 0.5, {
        vx: Math.sin(a) * v,
        vz: Math.cos(a) * v,
        vy: rand(0.3, 1.7),
        s: rand(1.3, 2.3),
        l: rand(0.5, 0.95),
        c,
        k: DUST,
        drag: 4.2,
        al: 0.5,
      });
    }
  }
  // char: how burnt the pieces are
  shatter(kind, root, dx, dz, pw = 1, char = 0) {
    return this.pieces(shatterGeo(kind), root, dx, dz, pw, null, char);
  }
  breakProp(root, name) {
    const mesh = root.getObjectByName(name);
    if (!mesh?.material?.map) return false;
    return this.pieces(propFragments(mesh.geometry), root, 0, 0, 0.78, mesh.material.map);
  }
  pieces(geometry, root, dx, dz, pw, glaze = null, char = 0) {
    // One draw call. The cloche lifts during its warning, so its pieces
    // need to fall below their starting point to reach the floor.
    const duration = glaze ? 0.92 : 1.35;
    const u = {
      t: { value: 0 }, D: { value: duration }, dir: { value: new T.Vector3() }, pw: { value: pw },
      char: { value: char }, glazed: { value: !!glaze }, glaze: { value: glaze }, floorY: { value: glaze ? -root.position.y : 0 },
    };
    const m = new T.Mesh(
      geometry,
      new T.ShaderMaterial({
        side: T.DoubleSide,
        uniforms: u,
        vertexShader: `attribute vec3 ctr,color; attribute vec4 rnd; uniform float t,D,pw,floorY; uniform vec3 dir; varying vec3 c,n;
      uniform bool glazed; uniform sampler2D glaze;
      vec3 rot(vec3 p,vec3 k,float a){float C=cos(a);return p*C+cross(k,p)*sin(a)+k*dot(k,p)*(1.-C);}
      void main(){ vec3 V=normalize(vec3(ctr.x,.15,ctr.z)+rnd.xyz*.7)*(1.2+rnd.w*3.6)*pw+dir*(3.+5.*rnd.w)*pw; V.y=(1.6+abs(rnd.y)*4.6)*mix(1.,pw,.5); float q=max(0.,t-.035), land=(V.y+sqrt(V.y*V.y+44.*max(ctr.y-floorY,.0)))/22., f=min(q,land); vec3 o=ctr+vec3(V.x,0.,V.z)*(1.-exp(-2.2*min(q,land+.12)))/2.2; o.y=max(.07+floorY,ctr.y+V.y*f-11.*f*f); vec3 ax=normalize(rnd.xyz+.01); float an=f*(5.+rnd.w*11.)*(rnd.x>0.?1.:-1.); float s=1.-smoothstep(.62,1.,t/D+rnd.w*.12);
      vec3 p=rot(position-ctr,ax,an)*s*(q<=0.?1.:.97)+o; c=color;
      if(glazed && uv.x>=0.) c*=texture2D(glaze,uv).rgb;
      n=mat3(modelMatrix)*rot(normal,ax,an); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
        fragmentShader: `varying vec3 c,n; uniform float t,char; void main(){ float l=dot(normalize(n)*(gl_FrontFacing?1.:-1.),normalize(vec3(-.45,.85,.24))); vec3 k=mix(c,dot(c,vec3(.3,.5,.2))*vec3(.13,.09,.12),char)*mix(vec3(.62,.55,.85),vec3(1.12),smoothstep(-.05,.1,l)); if(!gl_FrontFacing) k=mix(vec3(2.2,1.05,.4),k,smoothstep(.1,.7,t-char*.6)); k=mix(vec3(1.7,1.25,.85),k,smoothstep(.0,.1,t+char*.07)); gl_FragColor=vec4(k,1.);${COL}}`,
      }),
    );
    m.position.copy(root.position);
    m.rotation.copy(root.rotation);
    m.rotation.x = m.rotation.z = 0;
    m.scale.copy(root.scale);
    m.frustumCulled = false;
    const f = -root.rotation.y;
    u.dir.value.set(dx * Math.cos(f) + dz * Math.sin(f), 0, -dx * Math.sin(f) + dz * Math.cos(f));
    return this.add(m, duration, (k) => {
      u.t.value = k * duration;
    });
  }
  // a cluster of black glass bursts up, stands, then sinks and crumbles
  spike(x, z, s = 1, delay = 0, o = {}) {
    const p = this.sp[(this.ki = (this.ki + 1) % this.K)];
    p.x = x;
    p.z = z;
    p.up = floorAt(x, z);
    p.s = s * rand(0.8, 1.2);
    p.t = -delay;
    p.l = 1;
    p.ry = o.yaw ?? rand(6);
    p.rx = o.lean ?? rand(-0.3, 0.3);
    p.rz = o.lean === undefined ? rand(-0.3, 0.3) : 0;
    p.hold = o.hold ?? 0.42;
    p.slab = !!o.slab;
    p.hot = o.hot ?? HOT;
    p.crumb = o.crumb ?? 0;
    p.tone = o.tone ?? null; // slabs only: lifts the black glass to the stone of the floor they came out of
  }
  // f runs every frame with t from 0 to 1. mesh may be null for effects painted through the batches
  add(mesh, dur, f) {
    if (mesh) this.scene.add(mesh);
    const it = { mesh, t: 0, dur, f, dead: false };
    f(0, mesh);
    this.items.push(it);
    return it;
  }
  kill(it) {
    if (it && !it.dead) {
      it.dead = true;
      if (!it.mesh) return;
      it.mesh.removeFromParent();
      it.mesh.traverse((m) => {
        if (m.geometry && !m.geometry.userData.keep) m.geometry.dispose();
        if (!m.material?.userData?.keep) m.material?.dispose?.();
      });
    }
  }
  clear() {
    this.volleys.length = 0;
    for (const i of this.items) this.kill(i);
    this.items = [];
    this.beacons = [];
    this.wh.a = 0;
    for (const L of [this.pt, this.sh, this.sp, this.sk]) for (const p of L) p.l = 0;
  }

  /* warnings: the fill reaches the edge at the moment it lands */
  decal(kind, x, z, o = {}) {
    // circle{r} cone{r,half,yaw} line{len,w,yaw}. inner: only the outside of a circle, from there outwards
    const m = new T.Object3D(),
      line = kind === 'line',
      c = tint(o.c ?? DANGER),
      // Match the warning shader's crimson test. Start a live attack
      // clearly on pale stone, keeping the same rise and peak times.
      start = !o.solid && c.r >= 0.6 && c.g <= 0.2 ? 0.6 : 0.25;
    m.position.set(x, 0.06, z);
    m.rotation.y = o.yaw || 0;
    return this.add(m, o.dur ?? 1, (t, q) => {
      const a = (o.a ?? 1) * lerp(start, 1, Math.min(1, t * 12)) * (o.fade ? 1 - Math.max(0, (t - 0.7) / 0.3) : 1);
      o.track?.(q, t);
      this.warnings.add(
        line,
        q.position.x,
        q.position.z,
        q.rotation.y,
        q.position.y,
        line ? o.w : o.r,
        o.len || 0,
        o.half ?? 4,
        o.solid ? 1 : clamp(t, 0, 1),
        c,
        a,
        o.solid ? 0 : 1,
        o.inner || 0,
      );
    });
  }
  // a shock front racing outwards along the ground
  ring(x, z, r, c = 0x6b2468, dur = 0.45, y = 0.12, thick = 0.25) {
    const k = tint(c),
      s = rand(1),
      hi = k.clone().lerp(C.set(0xffffff), 0.45);
    return this.add(null, dur, (t) => {
      const R = Math.max(0.05, r * (1 - (1 - t) ** 3));
      this.sweeps.add(RING, x, y, z, 0, 0, TAU, R * (1 - thick * (1.15 - t * 0.7)), R, 0, 0, t, 1, k, 0.9, hi, s);
    });
  }
  // a crescent swipe, swept from one side to the other
  slash(x, y, z, yaw, r, arc, dir, o = {}) {
    const A = o.c || INK,
      B = o.c2 || 0xb0406f,
      s = rand(1);
    return this.add(null, o.dur || 0.3, (t) => {
      this.sweeps.add(SLASH, x, y, z, yaw, o.tilt || 0, arc, r * 0.3, r, 0, 0, t, dir, A, 0.97, B, s);
    });
  }
  // lingering darkness
  pool(x, z, r, dur, c = INK) {
    return this.add(null, dur, (t) => {
      const s = t * dur,
        k = Math.min(1, s * 4.5),
        g = r * (0.55 + 0.45 * (1 - (1 - k) ** 3));
      this.marks.add(POOL, x, 0.05, z, 0, g, g, s, 0, 0, c, 0.93 * k * Math.min(1, (1 - t) * dur * 2.5), 0x6b2468);
    });
  }
  beam(x, z, r, c, dur, h = 14) {
    // light comes down as light; the old dark goes up as a column of ink with embers in it
    const s = rand(1),
      q = tint(c),
      dark = q.g < Math.max(q.r, q.b) * 0.35,
      hi = dark ? tint(0xd8452c) : q.clone().lerp(C.set(0xffffff), 0.6);
    return this.add(null, dur, (t) => {
      const k = r * 1.35 * Math.max(0.02, Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.12)));
      if (dark) {
        this.marks.add(POOL, x, 0.052, z, 0, k * 1.35, k * 1.35, s * 9 + t * dur, 0, 0, INK, 0.9 * (1 - t * t), 0x6b2468);
        return void this.sweeps.add(SMOKE, x, 0, z, 0, 0, TAU, k * 0.8, k * 1.25, 0, h * 0.62, t * dur, 1, 0x6b2468, 1 - t * t, hi, s);
      }
      this.marks.add(GLOW, x, 0.058, z, 0, k * 2.6, k * 2.6, t * dur, 0, s, c, 1 - t * t, hi); // where it lands
      this.sweeps.add(SHAFT, x, 0, z, 0, 0, TAU, k, k * 0.8, 0, h, t * dur, 1, c, 1 - t * t, hi, s);
    });
  }
  beamMat(c, a = 1) {
    return new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { c: { value: new T.Color(c) }, a: { value: a } },
      vertexShader: 'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v; uniform vec3 c; uniform float a; void main(){float k=pow(max(1.-v.y,0.),1.3);gl_FragColor=vec4(mix(c,vec3(1.),k*.35),k*a);${COL}}`,
    });
  }
  // the same column, standing still, for something that burns black for as long as it lives. Turn its t yourself
  smokeMat(a = 1) {
    return new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { t: { value: 0 }, a: { value: a }, N: NOISE },
      vertexShader:
        'varying vec2 v; varying float f; void main(){ v=uv; vec4 m=modelViewMatrix*vec4(position,1.); f=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz))); gl_Position=projectionMatrix*m; }',
      fragmentShader: `varying vec2 v; varying float f; uniform sampler2D N; uniform float t,a; void main(){ ${INKED('v.x', 'v.y', 't', '0.', 'f')}
        c=mix(c,vec3(.147,.018,.138)*1.6,sm); c=mix(c,vec3(1.,.16,.05)*3.,em); al*=a*smoothstep(0.,.07,v.y+(n0-.5)*.16); if(al<.012) discard; gl_FragColor=vec4(c,al);${COL}}`,
    });
  }
  update(dt, lowLoot = false) {
    this.now += dt;
    for (const b of [this.sweeps, this.marks, this.strokes, this.flares, this.warnings]) b.i = 0;
    this.lkm.count = this.hkm.count = 0;
    for (const i of this.items)
      if (!i.dead) {
        // Some warnings follow their attacker's clock until release.
        i.t = i.elapsed?.() ?? i.t + dt;
        if (i.t >= i.dur) this.kill(i);
        else i.f(i.t / i.dur, i.mesh);
      }
    if (this.items.some((i) => i.dead)) this.items = this.items.filter((i) => !i.dead);
    this.drawWhirl(dt);
    this.drawBeacons(dt, lowLoot);
    this.sweeps.end();
    this.marks.end();
    this.strokes.end();
    this.flares.end();
    for (const e of this.volleys) volleyGuides(this.warnings, e, DANGER);
    this.volleys.length = 0;
    this.warnings.end();
    if (this.lkm.count) send(this.lkm.instanceMatrix, this.lkm.count);
    if (this.hkm.count) send(this.hkm.instanceMatrix, this.hkm.count);
    this.moveMotes(dt);
    this.moveShards(dt);
    this.moveStones(dt);
    this.moveSparks(dt);
  }
  moveMotes(dt) {
    const g = this.pts.geometry.attributes,
      P = g.position.array,
      K = g.col.array,
      S = g.sa.array;
    let j = 0;
    for (const p of this.pt) {
      if (p.l <= 0) continue;
      p.l -= dt;
      const d = Math.exp(-p.drag * dt);
      p.vx *= d;
      p.vz *= d;
      p.vy = p.vy * d - p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const k = Math.max(0, p.l / p.m),
        puff = (p.k >= PUFF && p.k < FEATHER) || (p.k >= DUST && p.k < STRAW);
      const whole = p.k >= FEATHER && !puff;
      P[j * 3] = p.x;
      P[j * 3 + 1] = p.y + p.up;
      P[j * 3 + 2] = p.z;
      K[j * 3] = p.r;
      K[j * 3 + 1] = p.gc;
      K[j * 3 + 2] = p.b;
      S[j * 4] = p.s * (puff ? 1.5 - k * 0.6 : whole ? Math.min(1, k * 4) : 0.4 + k * 0.6);
      S[j * 4 + 1] = Math.min(1, k * 2) * p.al * (puff ? Math.min(1, 0.15 + (1 - k) * 7) : 1); // smoke gathers before it goes
      S[j * 4 + 2] = p.k;
      S[j * 4 + 3] = k;
      j++;
    }
    this.pts.geometry.setDrawRange(0, j);
    this.pts.visible = j > 0;
    if (!j) return;
    send(g.position, j);
    send(g.col, j);
    send(g.sa, j);
  }
  moveShards(dt) {
    let j = 0;
    for (const p of this.sh) {
      if (p.l <= 0) continue;
      p.l -= dt;
      if (p.l <= 0) continue;
      p.vy -= 22 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < 0.08 && p.vy < 0) {
        p.y = 0.08;
        p.vy *= -0.35;
        p.vx *= 0.6;
        p.vz *= 0.6;
        p.w *= 0.5;
      }
      p.rx += p.w * dt;
      O.position.set(p.x, p.y + p.up, p.z);
      O.rotation.set(p.rx, p.ry, 0);
      O.scale.setScalar(p.s * Math.min(1, p.l * 3));
      O.updateMatrix();
      this.shm.setMatrixAt(j, O.matrix);
      this.shm.setColorAt(j++, p.c);
    }
    this.shm.count = j;
    if (!j) return;
    send(this.shm.instanceMatrix, j);
    send(this.shm.instanceColor, j);
  }
  moveStones(dt) {
    let j = 0,
      n = 0;
    for (const p of this.sp) {
      if (p.l <= 0) continue;
      const was = p.t;
      p.t += dt;
      if (p.t < 0) continue;
      const t = p.t,
        end = t - p.hold;
      if (end > 0.42) {
        p.l = 0;
        continue;
      }
      if (was < p.hold && end >= 0 && p.crumb) this.shards(p.x, 0.5 * p.s, p.z, 2, [0x17141a, 0x5c5259], 1.6);
      // up fast, past its height, back, then it gives way
      const up = Math.min(1, t / 0.075),
        k = end > 0 ? 1 - (end / 0.42) ** 2 : up + Math.sin(Math.min(1, Math.max(0, t - 0.075) / 0.16) * Math.PI) * 0.16;
      if (p.slab) {
        if (n >= 60) continue;
        O.position.set(p.x, p.up - 0.2 - (1 - Math.min(1, k)) * 0.75 * p.s, p.z);
        O.rotation.set(-p.rx * Math.min(1.1, k), p.ry, 0, 'YXZ');
        O.scale.setScalar(p.s);
        O.updateMatrix();
        this.slm.setColorAt(n, p.tone ?? WHITE);
        this.slm.setMatrixAt(n++, O.matrix);
        continue;
      }
      O.position.set(p.x, p.up - 0.12 - (1 - Math.min(1, k)) * 1.6 * p.s, p.z);
      O.rotation.set(p.rx + Math.max(0, end) * p.rx * 0.8, p.ry, p.rz, 'YXZ');
      O.scale.set(p.s, p.s * Math.max(1, k), p.s);
      O.updateMatrix();
      this.spm.setMatrixAt(j, O.matrix);
      this.vem.setMatrixAt(j, O.matrix);
      this.vem.setColorAt(j++, C.copy(COLD).lerp(p.hot, Math.max(0, 1 - t / (p.hold + 0.12)) ** 1.4));
    }
    this.spm.count = this.vem.count = j;
    this.slm.count = n;
    if (j) {
      send(this.spm.instanceMatrix, j);
      send(this.vem.instanceMatrix, j);
      send(this.vem.instanceColor, j);
    }
    if (n) {
      send(this.slm.instanceMatrix, n);
      send(this.slm.instanceColor, n);
    }
    O.rotation.order = 'XYZ';
  }
  moveSparks(dt) {
    let j = 0;
    const d = Math.exp(-5 * dt);
    for (const p of this.sk) {
      if (p.l <= 0) continue;
      p.l -= dt;
      if (p.l <= 0) continue;
      p.vx *= d;
      p.vy = p.vy * d - 9 * dt;
      p.vz *= d;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const k = p.l / p.m;
      const y = p.y + p.up;
      O.position.set(p.x, y, p.z);
      O.lookAt(p.x + p.vx, y + p.vy, p.z + p.vz);
      O.scale.set(p.w * k, p.w * k, Math.min(1.7, Math.hypot(p.vx, p.vy, p.vz) * 0.06 * p.len));
      O.updateMatrix();
      this.skm.setMatrixAt(j, O.matrix);
      this.skm.setColorAt(j++, C.copy(p.c).multiplyScalar(DAY.value ? 0.6 : 2.4));
    }
    this.skm.count = j;
    if (!j) return;
    send(this.skm.instanceMatrix, j);
    send(this.skm.instanceColor, j);
  }
}

export class FX extends Blows(Skills(Core)) {}

// The ribbon the greatsword leaves behind it. The blade can turn a quarter circle between two frames,
// so the ribbon is bent around the wielder rather than drawn straight from one place to the next.
const SUB = 6,
  V0 = new T.Vector3(),
  V1 = new T.Vector3();
const arcTo = (P, o, a, b, k, t, px, py, pz) => {
  V0.set(a[k], a[k + 1], a[k + 2]);
  V1.set(b[k], b[k + 1], b[k + 2]);
  const l0 = V0.length() || 1,
    l1 = V1.length() || 1,
    w = Math.acos(clamp(V0.dot(V1) / (l0 * l1), -1, 1)),
    s = Math.sin(w),
    f = s > 0.02 ? Math.sin((1 - t) * w) / s : 1 - t,
    g = s > 0.02 ? Math.sin(t * w) / s : t,
    l = lerp(l0, l1, t);
  P[o] = px + ((V0.x / l0) * f + (V1.x / l1) * g) * l;
  P[o + 1] = py + ((V0.y / l0) * f + (V1.y / l1) * g) * l;
  P[o + 2] = pz + ((V0.z / l0) * f + (V1.z / l1) * g) * l;
};
export class Trail {
  constructor(scene, n = 14) {
    this.n = n;
    this.s = [];
    this.spare = [];
    const m = (this.rows = (n - 1) * SUB + 1),
      g = (this.g = new T.BufferGeometry());
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(m * 6), 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array(m * 4), 2).setUsage(T.DynamicDrawUsage));
    const ix = [];
    for (let i = 0; i < m - 1; i++) {
      const a = i * 2;
      ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    g.setIndex(ix);
    this.u = { b: { value: new T.Color(0xb0406f) }, N: NOISE };
    this.m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        uniforms: this.u,
        vertexShader: 'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 v; uniform vec3 b; uniform sampler2D N; void main(){ float k=v.x, n=texture2D(N,vec2(k*.5,v.y*.9)).g, e=n*.62+v.y*.75-(1.-k)*1.32; if(e<0.) discard;
          vec3 c=mix(vec3(.012,.008,.014),b,smoothstep(.56,.68,n)*.4*v.y+smoothstep(.84,.92,v.y)*.7); c=mix(c,vec3(1.,.24,.05)*(1.2+k*2.),smoothstep(.63,.7,n)*smoothstep(.45,.8,v.y)*k); c=mix(c,vec3(1.,.72,.42)*(1.+k*1.4),smoothstep(.95,.985,v.y)*k); c=mix(b*2.,c,smoothstep(0.,.1,e)); gl_FragColor=vec4(c,smoothstep(0.,.04,e)*smoothstep(0.,.35,v.y)*.9);${COL}}`,
      }),
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = 5;
    scene.add(this.m);
  }
  update(dt, on, base, tip, at) {
    const L = this.s;
    for (const q of L) q[9] -= dt * 6.5;
    while (L.length && L[0][9] <= 0) this.spare.push(L.shift());
    if (on) {
      while (L.length >= this.n) this.spare.push(L.shift());
      const q = this.spare.pop() || new Float32Array(10);
      const x = at.x,
        y = 1.2 + at.y,
        z = at.z;
      q[0] = base.x - x;
      q[1] = base.y - y;
      q[2] = base.z - z;
      q[3] = tip.x - x;
      q[4] = tip.y - y;
      q[5] = tip.z - z;
      q[6] = x;
      q[7] = y;
      q[8] = z;
      q[9] = 1;
      L.push(q);
    }
    const m = L.length;
    this.m.visible = m > 1;
    if (m < 2) return;
    const P = this.g.attributes.position.array,
      U = this.g.attributes.uv.array;
    const tail = Math.min(SUB * 7, (m - 1) * SUB * 0.95);
    let r = 0;
    for (let i = 0; i < m - 1; i++) {
      const a = L[i],
        b = L[i + 1];
      for (let k = 0; k < SUB + (i === m - 2 ? 1 : 0); k++, r++) {
        const t = k / SUB,
          l = Math.max(0, lerp(a[9], b[9], t)) * T.MathUtils.smoothstep(r, 0, tail), // however young it is, it starts as a point
          x = lerp(a[6], b[6], t),
          y = lerp(a[7], b[7], t),
          z = lerp(a[8], b[8], t);
        arcTo(P, r * 6, a, b, 0, t, x, y, z);
        arcTo(P, r * 6 + 3, a, b, 3, t, x, y, z);
        U[r * 4] = U[r * 4 + 2] = l;
        U[r * 4 + 1] = 0;
        U[r * 4 + 3] = 1;
      }
    }
    this.g.setDrawRange(0, (r - 1) * 6);
    send(this.g.attributes.position, r * 2);
    send(this.g.attributes.uv, r * 2);
  }
}
