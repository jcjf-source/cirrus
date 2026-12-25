// Particles, telegraphs, slashes, stone spikes. Violet and black are yours, coral is always "get out of here".
import { shatterGeo } from './foes.js';
import { T, Geo, TAU, rand, clamp, lerp, cone, toon, box, tor } from './gfx.js';
export const DANGER = 0xff3d55;
const COL = '\n#include <colorspace_fragment>\n';
const O = new T.Object3D(),
  C = new T.Color();

export class FX {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
    // soft round motes
    const N = (this.N = 520);
    this.pt = [];
    this.pi = 0;
    const g = new T.BufferGeometry();
    for (const [n, k] of [
      ['position', 3],
      ['col', 3],
      ['sa', 2],
    ])
      g.setAttribute(n, new T.BufferAttribute(new Float32Array(N * k), k).setUsage(T.DynamicDrawUsage));
    this.pts = new T.Points(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { h: { value: 800 } },
        vertexShader:
          'attribute vec3 col; attribute vec2 sa; uniform float h; varying vec3 c; varying float a; void main(){c=col;a=sa.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=sa.x*h/-m.z;}',
        fragmentShader:
          'varying vec3 c; varying float a; void main(){float d=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,.45,d);gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.45,0.,d)*.35),k*a);' +
          COL +
          '}',
      }),
    );
    this.pts.frustumCulled = false;
    this.pts.renderOrder = 6;
    scene.add(this.pts);
    for (let i = 0; i < N; i++) this.pt.push({ l: 0 });
    // solid shards
    const S = (this.S = 260);
    this.sh = [];
    this.si = 0;
    this.shm = new T.InstancedMesh(new T.TetrahedronGeometry(0.16), new T.MeshToonMaterial({ gradientMap: toon().gradientMap }), S);
    this.shm.frustumCulled = false;
    scene.add(this.shm);
    for (let i = 0; i < S; i++) {
      this.sh.push({ l: 0 });
      O.scale.setScalar(0);
      O.updateMatrix();
      this.shm.setMatrixAt(i, O.matrix);
      this.shm.setColorAt(i, C.set(0xffffff));
    }
    // black stone spikes
    const K = (this.K = 150);
    this.sp = [];
    this.ki = 0;
    const sg = new Geo().add(cone(0.34, 1.7, 5), [0x120a2a, 0x9a6bff], { p: [0, 0.75, 0], flat: true });
    this.spm = new T.InstancedMesh(sg.build(), toon(), K);
    this.spm.frustumCulled = false;
    this.spm.castShadow = true;
    scene.add(this.spm);
    for (let i = 0; i < K; i++) {
      this.sp.push({ l: 0 });
      O.scale.setScalar(0);
      O.updateMatrix();
      this.spm.setMatrixAt(i, O.matrix);
    }
    // streaking sparks
    const Q = (this.Q = 150);
    this.sk = [];
    this.qi = 0;
    this.skm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ fog: false }), Q);
    this.skm.frustumCulled = false;
    scene.add(this.skm);
    for (let i = 0; i < Q; i++) {
      this.sk.push({ l: 0 });
      O.scale.setScalar(0);
      O.updateMatrix();
      this.skm.setMatrixAt(i, O.matrix);
      this.skm.setColorAt(i, C.set(0xffffff));
    }
    // the star that flares for a couple of frames where steel meets porcelain
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const x = cv.getContext('2d');
    x.translate(64, 64);
    for (let i = 0; i < 10; i++) {
      x.rotate(TAU / 10);
      const L = i % 5 === 0 ? 62 : i % 2 ? 30 : 44;
      x.beginPath();
      x.moveTo(-6, 0);
      x.lineTo(0, -L);
      x.lineTo(6, 0);
      x.fillStyle = '#fff';
      x.fill();
    }
    const gr = x.createRadialGradient(0, 0, 0, 0, 0, 30);
    gr.addColorStop(0, '#fff');
    gr.addColorStop(1, '#fff0');
    x.fillStyle = gr;
    x.fillRect(-64, -64, 128, 128);
    const tx = new T.CanvasTexture(cv);
    this.st = [];
    this.ti = 0;
    for (let i = 0; i < 9; i++) {
      const q = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false }));
      q.visible = false;
      q.renderOrder = 8;
      q.l = 0;
      scene.add(q);
      this.st.push(q);
    }
    {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 256;
      const x = cv.getContext('2d');
      x.translate(128, 128);
      x.strokeStyle = '#170a33';
      x.lineCap = 'round';
      for (let i = 0; i < 13; i++) {
        let a = (i / 13) * TAU + rand(-0.2, 0.2),
          r = 4,
          X = 0,
          Y = 0,
          w = rand(5, 10);
        const L = rand(60, 122);
        while (r < L) {
          const nr = r + rand(9, 20);
          a += rand(-0.28, 0.28);
          const NX = Math.sin(a) * nr,
            NY = Math.cos(a) * nr;
          x.lineWidth = Math.max(0.8, w * (1 - nr / L));
          x.beginPath();
          x.moveTo(X, Y);
          x.lineTo(NX, NY);
          x.stroke();
          if (Math.random() < 0.4) {
            x.lineWidth *= 0.5;
            x.beginPath();
            x.moveTo(NX, NY);
            x.lineTo(Math.sin(a + rand(-0.7, 0.7)) * (nr + 22), Math.cos(a + 0.4) * (nr + 20));
            x.stroke();
          }
          X = NX;
          Y = NY;
          r = nr;
        }
      }
      this.crackT = new T.CanvasTexture(cv);
      this.crackT.anisotropy = 4;
      this.flatQ = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
      this.flatQ.userData.keep = 1;
    }
    this.disc = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
    this.disc.userData.keep = 1;
    this.quad = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5);
    this.quad.userData.keep = 1;
  }
  mote(x, y, z, o = {}) {
    const p = this.pt[(this.pi = (this.pi + 1) % this.N)];
    Object.assign(p, { x, y, z, vx: 0, vy: 0, vz: 0, g: 0, s: 0.3, l: 0.6, drag: 2, al: 1 }, o);
    p.m = p.l;
    C.set(o.c ?? 0xffffff);
    p.r = C.r;
    p.gc = C.g;
    p.b = C.b;
    return p;
  }
  burst(x, y, z, n, c, sp = 5, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = rand(TAU),
        v = rand(0.3, 1) * sp;
      this.mote(x, y, z, {
        vx: Math.sin(a) * v,
        vz: Math.cos(a) * v,
        vy: rand(0.1, 1) * sp * 0.7,
        c: Array.isArray(c) ? c[i % c.length] : c,
        s: rand(0.15, 0.4),
        l: rand(0.3, 0.7),
        ...o,
      });
    }
  }
  shards(x, y, z, n, cols, sp = 6, dx = 0, dz = 0) {
    for (let i = 0; i < n; i++) {
      const p = this.sh[(this.si = (this.si + 1) % this.S)],
        a = rand(TAU),
        v = rand(0.3, 1) * sp;
      Object.assign(p, {
        x,
        y: y + rand(-0.3, 0.5),
        z,
        vx: Math.sin(a) * v + dx,
        vz: Math.cos(a) * v + dz,
        vy: rand(3, 8),
        rx: rand(6),
        ry: rand(6),
        w: rand(-12, 12),
        s: rand(0.6, 1.7),
        l: rand(0.7, 1.3),
      });
      this.shm.setColorAt(this.si, C.set(cols[i % cols.length]));
    }
    this.shm.instanceColor.needsUpdate = true;
  }
  sparks(x, y, z, n, c, sp, dx = 0, dz = 0, len = 1) {
    for (let i = 0; i < n; i++) {
      const p = this.sk[(this.qi = (this.qi + 1) % this.Q)],
        a = rand(TAU),
        v = rand(0.35, 1) * sp,
        k = Math.hypot(dx, dz) ? 0.55 : 1;
      Object.assign(p, {
        x,
        y,
        z,
        vx: Math.sin(a) * v * k + dx * v,
        vy: rand(-0.1, 0.8) * sp * 0.6,
        vz: Math.cos(a) * v * k + dz * v,
        l: rand(0.14, 0.36),
        w: rand(0.025, 0.055),
        len,
      });
      p.m = p.l;
      this.skm.setColorAt(this.qi, C.set(Array.isArray(c) ? c[i % c.length] : c).multiplyScalar(2.6));
    }
    this.skm.instanceColor.needsUpdate = true;
  }
  star(x, y, z, s, c = 0xe6d4ff) {
    if (this.st.filter((q) => q.l > 0.5).length > 2) return;
    const q = this.st[(this.ti = (this.ti + 1) % this.st.length)];
    q.position.set(x, y, z);
    q.l = 1;
    q.s = s;
    q.visible = true;
    q.material.rotation = rand(TAU);
    q.material.color.set(c).multiplyScalar(1.7);
  }
  crack(x, z, r, dur = 2.6) {
    const m = new T.Mesh(
      this.flatQ,
      new T.MeshBasicMaterial({ map: this.crackT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
    );
    m.position.set(x, 0.055, z);
    m.rotation.y = rand(TAU);
    m.renderOrder = 1;
    return this.add(m, dur, (t) => {
      m.scale.setScalar(r * Math.min(1, 0.55 + t * 18));
      m.material.opacity = Math.min(1, (1 - t) * 1.8) * 0.85;
    });
  }
  dust(x, z, n, r, c = 0xefe4f2) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rand(0.3),
        v = rand(0.7, 1.2) * r * 2.4;
      this.mote(x + Math.sin(a) * r * 0.3, 0.25, z + Math.cos(a) * r * 0.3, {
        vx: Math.sin(a) * v,
        vz: Math.cos(a) * v,
        vy: rand(0.4, 1.6),
        s: rand(0.9, 1.7),
        l: rand(0.45, 0.85),
        c,
        drag: 4.5,
        al: 0.42,
      });
    }
  }
  shatter(kind, root, dx, dz, pw = 1) {
    // one draw call: every piece flies in the vertex shader
    const u = { t: { value: 0 }, D: { value: 1.35 }, dir: { value: new T.Vector3() }, pw: { value: pw } },
      m = new T.Mesh(
        shatterGeo(kind),
        new T.ShaderMaterial({
          side: T.DoubleSide,
          uniforms: u,
          vertexShader: `attribute vec3 ctr,color; attribute vec4 rnd; uniform float t,D,pw; uniform vec3 dir; varying vec3 c,n;
      vec3 rot(vec3 p,vec3 k,float a){float C=cos(a);return p*C+cross(k,p)*sin(a)+k*dot(k,p)*(1.-C);}
      void main(){ vec3 V=normalize(vec3(ctr.x,.15,ctr.z)+rnd.xyz*.7)*(1.2+rnd.w*3.6)*pw+dir*(3.+5.*rnd.w)*pw; V.y=(1.6+abs(rnd.y)*4.6)*mix(1.,pw,.5); float q=max(0.,t-.035), land=(V.y+sqrt(V.y*V.y+44.*max(ctr.y,.0)))/22., f=min(q,land); vec3 o=ctr+vec3(V.x,0.,V.z)*(1.-exp(-2.2*min(q,land+.12)))/2.2; o.y=max(.07,ctr.y+V.y*f-11.*f*f); vec3 ax=normalize(rnd.xyz+.01); float an=f*(5.+rnd.w*11.)*(rnd.x>0.?1.:-1.); float s=1.-smoothstep(.62,1.,t/D+rnd.w*.12);
      vec3 p=rot(position-ctr,ax,an)*s*(q<=0.?1.:.97)+o; c=color; n=mat3(modelMatrix)*rot(normal,ax,an); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
          fragmentShader: `varying vec3 c,n; uniform float t; void main(){ float l=dot(normalize(n)*(gl_FrontFacing?1.:-1.),normalize(vec3(-.45,.85,.24))); vec3 k=c*mix(vec3(.62,.55,.85),vec3(1.12),smoothstep(-.05,.1,l)); if(!gl_FrontFacing) k=mix(vec3(2.2,1.05,.4),k,smoothstep(.1,.7,t)); k=mix(vec3(1.7,1.25,.85),k,smoothstep(.0,.1,t)); gl_FragColor=vec4(k,1.);${COL}}`,
        }),
      );
    m.position.copy(root.position);
    m.rotation.copy(root.rotation);
    m.rotation.x = m.rotation.z = 0;
    m.scale.copy(root.scale);
    m.frustumCulled = false;
    const f = -root.rotation.y;
    u.dir.value.set(dx * Math.cos(f) + dz * Math.sin(f), 0, -dx * Math.sin(f) + dz * Math.cos(f));
    return this.add(m, 1.35, (k) => {
      u.t.value = k * 1.35;
    });
  }
  spike(x, z, s = 1, delay = 0) {
    const p = this.sp[(this.ki = (this.ki + 1) % this.K)];
    Object.assign(p, { x, z, s: s * rand(0.75, 1.25), t: -delay, l: 1, ry: rand(6), rx: rand(-0.35, 0.35), rz: rand(-0.35, 0.35) });
  }
  add(mesh, dur, f) {
    this.scene.add(mesh);
    const it = { mesh, t: 0, dur, f, dead: false };
    f(0, mesh);
    this.items.push(it);
    return it;
  }
  kill(it) {
    if (it && !it.dead) {
      it.dead = true;
      it.mesh.removeFromParent();
      it.mesh.traverse((m) => {
        if (m.geometry && !m.geometry.userData.keep) m.geometry.dispose();
        m.material?.dispose?.();
      });
    }
  }
  clear() {
    for (const i of this.items) this.kill(i);
    this.items = [];
    for (const p of [...this.pt, ...this.sh, ...this.sp, ...this.sk]) p.l = 0;
  }

  /* warnings: fill grows until the moment it lands */
  decal(kind, x, z, o = {}) {
    // circle{r} cone{r,half,yaw} line{len,w,yaw} dark{r}
    const u = {
      k: { value: 0 },
      c: { value: new T.Color(o.c ?? DANGER) },
      a: { value: o.a ?? 1 },
      half: { value: o.half ?? 4 },
      line: { value: kind === 'line' ? 1 : 0 },
      asp: { value: (o.len || 1) / (o.w || 1) },
    };
    const m = new T.Mesh(
      kind === 'line' ? this.quad : this.disc,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        uniforms: u,
        vertexShader:
          'varying vec2 v; uniform float line; void main(){v=line>.5?vec2(position.x*2.,position.z):position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 v; uniform float k,a,half_,line,asp; uniform vec3 c; void main(){ float e,f,o=1.;
        if(line>.5){ e=max(abs(v.x),1.-min(v.y,1.-v.y)*2.*asp); f=step(v.y,k); }
        else { float r=length(v), an=abs(atan(v.x,v.y)); if(half_<3.2){ if(an>half_) discard; o=(half_-an)*r*7.; } e=r; f=step(r,k); }
        float rim=max(smoothstep(.9,.97,e),smoothstep(1.,0.,o)*step(half_,3.2)); float al=.26+f*.3+rim*.65; gl_FragColor=vec4(mix(c,vec3(1.),rim*.25),clamp(al,0.,.95)*a);${COL}}`.replace(
          '1.-min(v.y,1.-v.y)*2.*asp',
          '1.-min(v.y,1.-v.y)*2.*asp',
        ),
      }),
    );
    m.material.uniforms.half_ = u.half;
    m.renderOrder = 2;
    m.position.set(x, 0.06, z);
    m.rotation.y = o.yaw || 0;
    if (kind === 'line') m.scale.set(o.w, 1, o.len);
    else m.scale.set(o.r, 1, o.r);
    const it = this.add(m, o.dur ?? 1, (t, mm) => {
      u.k.value = o.solid ? 1 : clamp(t, 0, 1);
      u.a.value = (o.a ?? 1) * Math.min(1, t * 10) * (o.fade ? 1 - Math.max(0, (t - 0.7) / 0.3) : 1);
      o.track?.(mm, t);
    });
    it.u = u;
    return it;
  }
  ring(x, z, r, c = 0x7a4dff, dur = 0.45, y = 0.12, thick = 0.25) {
    const m = new T.Mesh(
      new T.RingGeometry(1 - thick, 1, 48).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }),
    );
    m.position.set(x, y, z);
    m.renderOrder = 4;
    return this.add(m, dur, (t) => {
      const k = 1 - (1 - t) ** 3;
      m.scale.setScalar(Math.max(0.01, r * k));
      m.material.opacity = (1 - t) * 0.9;
    });
  }
  // crescent swipe, swept from one side to the other
  slash(x, y, z, yaw, r, arc, dir, o = {}) {
    const g = new T.RingGeometry(r * 0.34, r, 40, 1, Math.PI / 2 - arc / 2, arc).rotateX(-Math.PI / 2).rotateY(Math.PI),
      u = { t: { value: 0 }, a: { value: new T.Color(o.c || 0x2a0f66) }, b: { value: new T.Color(o.c2 || 0xc7a2ff) }, d: { value: dir } };
    const uv = g.attributes.uv,
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const X = P.getX(i),
        Z = P.getZ(i);
      uv.setXY(i, Math.atan2(X, Z) / arc + 0.5, (Math.hypot(X, Z) / r - 0.34) / 0.66);
    }
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        uniforms: u,
        vertexShader: 'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 v; uniform float t,d; uniform vec3 a,b; void main(){float u=d>0.?v.x:1.-v.x; float h=t*1.9; float tail=smoothstep(h-.95,h,u)*step(u,h); float w=mix(.95,.1,tail); float body=smoothstep(w-.12,w+.12,v.y); float al=body*tail*(1.-smoothstep(.6,1.,t)); vec3 c=mix(a,b,smoothstep(.72,1.,v.y)); c=mix(c,vec3(1.),smoothstep(.93,.99,v.y)*.8); c*=1.+smoothstep(.8,.98,v.y)*2.; gl_FragColor=vec4(c,al*.95);${COL}}`,
      }),
    );
    m.position.set(x, y, z);
    m.rotation.set(0, yaw, o.tilt || 0, 'YXZ');
    m.renderOrder = 5;
    return this.add(m, o.dur || 0.28, (t) => {
      u.t.value = t;
    });
  }
  pool(x, z, r, dur, c = 0x1a0b3d) {
    // lingering darkness
    const u = { t: { value: 0 }, f: { value: 0 }, c: { value: new T.Color(c) } },
      m = new T.Mesh(
        this.disc,
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: u,
          vertexShader: 'varying vec2 v; void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: `varying vec2 v; uniform float t,f; uniform vec3 c; void main(){float r=length(v),a=atan(v.y,v.x); float w=sin(a*3.+t*1.4-r*7.)*.5+.5; float e=.9+sin(a*7.+t*2.)*.05; float al=smoothstep(e,e-.12,r); vec3 k=mix(c,vec3(.45,.25,1.),pow(w,3.)*.55*r+smoothstep(e-.2,e-.05,r)*.6); gl_FragColor=vec4(k,al*.88*f);${COL}}`,
        }),
      );
    m.position.set(x, 0.05, z);
    m.scale.set(r, 1, r);
    m.renderOrder = 1;
    return this.add(m, dur, (t) => {
      u.t.value = t * dur;
      u.f.value = Math.min(1, t * dur * 5) * Math.min(1, (1 - t) * dur * 2.5);
    });
  }
  beam(x, z, r, c, dur, h = 14) {
    const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 16, 1, true), this.beamMat(c));
    m.position.set(x, h / 2, z);
    return this.add(m, dur, (t) => {
      const k = Math.sin(Math.PI * Math.min(1, t * 1.2 + 0.1));
      m.scale.set(Math.max(0.02, k), 1, Math.max(0.02, k));
      m.material.uniforms.a.value = 1 - t * t;
    });
  }
  beamMat(c, a = 1) {
    return new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { c: { value: new T.Color(c) }, a: { value: a } },
      vertexShader: 'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v; uniform vec3 c; uniform float a; void main(){float k=pow(1.-v.y,1.3);gl_FragColor=vec4(mix(c,vec3(1.),k*.35),k*a);${COL}}`,
    });
  }
  update(dt) {
    const g = this.pts.geometry.attributes,
      P = g.position.array,
      K = g.col.array,
      S = g.sa.array;
    for (let i = 0; i < this.N; i++) {
      const p = this.pt[i];
      if (p.l > 0) {
        p.l -= dt;
        const d = Math.exp(-p.drag * dt);
        p.vx *= d;
        p.vz *= d;
        p.vy = p.vy * d - p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        const k = Math.max(0, p.l / p.m);
        P[i * 3] = p.x;
        P[i * 3 + 1] = p.y;
        P[i * 3 + 2] = p.z;
        K[i * 3] = p.r;
        K[i * 3 + 1] = p.gc;
        K[i * 3 + 2] = p.b;
        S[i * 2] = p.s * (0.4 + k * 0.6);
        S[i * 2 + 1] = Math.min(1, k * 2) * p.al;
      } else S[i * 2] = S[i * 2 + 1] = 0;
    }
    g.position.needsUpdate = g.col.needsUpdate = g.sa.needsUpdate = true;
    for (let i = 0; i < this.S; i++) {
      const p = this.sh[i];
      if (p.l > 0) {
        p.l -= dt;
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
        O.position.set(p.x, p.y, p.z);
        O.rotation.set(p.rx, p.ry, 0);
        O.scale.setScalar(p.l > 0 ? p.s * Math.min(1, p.l * 3) : 0);
        O.updateMatrix();
        this.shm.setMatrixAt(i, O.matrix);
      }
    }
    this.shm.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this.K; i++) {
      const p = this.sp[i];
      if (p.l > 0) {
        p.t += dt;
        const k = p.t < 0 ? 0 : p.t < 0.09 ? p.t / 0.09 : p.t < 0.5 ? 1 : Math.max(0, 1 - (p.t - 0.5) / 0.25);
        if (p.t > 0.76) p.l = 0;
        O.position.set(p.x, -0.3, p.z);
        O.rotation.set(p.rx, p.ry, p.rz);
        O.scale.set(p.s, Math.max(0.001, p.s * k), p.s);
        O.updateMatrix();
        this.spm.setMatrixAt(i, O.matrix);
      }
    }
    this.spm.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this.Q; i++) {
      const p = this.sk[i];
      if (p.l > 0) {
        p.l -= dt;
        const d = Math.exp(-5 * dt);
        p.vx *= d;
        p.vy = p.vy * d - 9 * dt;
        p.vz *= d;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        const k = Math.max(0, p.l / p.m),
          v = Math.hypot(p.vx, p.vy, p.vz);
        O.position.set(p.x, p.y, p.z);
        O.lookAt(p.x + p.vx, p.y + p.vy, p.z + p.vz);
        O.scale.set(p.w * k, p.w * k, p.l > 0 ? Math.min(1.5, v * 0.055 * p.len) : 0);
        O.updateMatrix();
        this.skm.setMatrixAt(i, O.matrix);
      }
    }
    this.skm.instanceMatrix.needsUpdate = true;
    for (const q of this.st)
      if (q.l > 0) {
        q.l -= dt * 9;
        q.visible = q.l > 0;
        q.scale.setScalar(q.s * (0.55 + (1 - q.l) * 0.75));
        q.material.opacity = Math.min(1, q.l * 2);
      }
    for (const i of this.items)
      if (!i.dead) {
        i.t += dt;
        if (i.t >= i.dur) this.kill(i);
        else i.f(i.t / i.dur, i.mesh);
      }
    if (this.items.some((i) => i.dead)) this.items = this.items.filter((i) => !i.dead);
  }
}

// The ribbon the greatsword leaves behind it.
export class Trail {
  constructor(scene, n = 40) {
    this.n = n;
    this.s = [];
    const g = (this.g = new T.BufferGeometry());
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 4), 2));
    const ix = [];
    for (let i = 0; i < n - 1; i++) {
      const a = i * 2;
      ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    g.setIndex(ix);
    this.u = { b: { value: new T.Color(0xb98cff) } };
    this.m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        uniforms: this.u,
        vertexShader: 'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 v; uniform vec3 b; void main(){float k=v.x; vec3 c=mix(vec3(.03,.0,.12),b,smoothstep(.45,1.,v.y)); c=mix(c,vec3(1.),smoothstep(.9,1.,v.y)*k*.8); c*=1.+smoothstep(.75,1.,v.y)*1.8*k; gl_FragColor=vec4(c,k*k*(.15+.8*v.y));${COL}}`,
      }),
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = 5;
    scene.add(this.m);
  }
  update(dt, on, base, tip) {
    for (const q of this.s) q.l -= dt * 6.5;
    while (this.s.length && this.s[0].l <= 0) this.s.shift();
    if (on) {
      const l = this.s[this.s.length - 1],
        hx = (base.x + tip.x) / 2;
      if (l)
        for (const f of [0.33, 0.66]) {
          const c = new T.Vector3(base.x, base.y, base.z),
            t = tip.clone().sub(base),
            pt = l.t.clone().sub(l.b),
            b = l.b.clone().lerp(c, f),
            d = pt
              .clone()
              .normalize()
              .lerp(t.clone().normalize(), f)
              .normalize()
              .multiplyScalar(lerp(pt.length(), t.length(), f));
          this.s.push({ b, t: b.clone().add(d), l: 1 - dt * 6.5 * (1 - f) });
        }
      this.s.push({ b: base.clone(), t: tip.clone(), l: 1 });
      while (this.s.length > this.n) this.s.shift();
    }
    const P = this.g.attributes.position.array,
      U = this.g.attributes.uv.array,
      m = this.s.length;
    this.m.visible = m > 1;
    if (m < 2) return;
    for (let i = 0; i < this.n; i++) {
      const q = this.s[Math.min(i, m - 1)];
      P.set([q.b.x, q.b.y, q.b.z, q.t.x, q.t.y, q.t.z], i * 6);
      U.set([Math.max(0, q.l), 0, Math.max(0, q.l), 1], i * 4);
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.uv.needsUpdate = true;
  }
}
