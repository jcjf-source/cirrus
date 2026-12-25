// The camera's film: HDR scene, bloom, shockwave distortion, tone curve and colour grade.
import { T, clamp } from './gfx.js';
const VS = 'varying vec2 v; void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const mat = (fs, u) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });

export class Post {
  constructor(r) {
    this.r = r;
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.tri = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)));
    this.tri.frustumCulled = false;
    this.sc = new T.Scene();
    this.sc.add(this.tri);
    this.hdr = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float');
    this.tier = 2;
    this.waves = [];
    this.kick = 0;
    this.wash = 0;
    this.dark = 0;
    this.pre = mat(
      `varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); vec3 s=min(texture2D(t,v+o*px).rgb,vec3(3.5)); c+=s*smoothstep(1.3,2.4,max(s.r,max(s.g,s.b))); } gl_FragColor=vec4(c*.25,1.); }`,
      { t: { value: null }, px: { value: new T.Vector2() } },
    );
    this.dn = mat(
      `varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=texture2D(t,v).rgb*4.; c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb; gl_FragColor=vec4(c/8.,1.); }`,
      { t: { value: null }, px: { value: new T.Vector2() } },
    );
    this.up = mat(
      `varying vec2 v; uniform sampler2D t,b; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); c+=texture2D(t,v+o*px).rgb; } gl_FragColor=vec4(c*.25*.95+texture2D(b,v).rgb,1.); }`,
      { t: { value: null }, b: { value: null }, px: { value: new T.Vector2() } },
    );
    const w = () => new T.Vector4(0, 0, 0, 0);
    this.fin = mat(
      `varying vec2 v; uniform sampler2D t,b,oc; uniform vec3 om; uniform float glow,asp,kick,time,dark,wash; uniform vec4 w[3]; uniform vec3 tint,high,vig; uniform float sat;
      vec3 film(vec3 x){ return mix(x,.72+.28*(1.-exp((.72-x)/.36)),step(.72,x)); }
      void main(){ vec2 u=v; for(int i=0;i<3;i++){ if(w[i].w>0.){ vec2 d=(v-w[i].xy)*vec2(asp,1.); float l=length(d), e=(l-w[i].z)/.055; u-=normalize(d+1e-5)*exp(-e*e)*w[i].w*(e<0.?-1.:1.)*.5; } }
        vec2 q=v-.5; vec3 c; if(kick>.05){ vec2 o=q*kick*.009; c=vec3(texture2D(t,u-o).r,texture2D(t,u).g,texture2D(t,u+o).b); } else c=texture2D(t,u).rgb;
        if(om.z>0.){ float o=0.; for(int i=0;i<4;i++) o+=texture2D(oc,u+vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*om.xy).r; o*=.25; c*=mix(vec3(1.),mix(vec3(.2,.21,.27),vec3(1.),o),om.z); }
        vec3 h=texture2D(b,u).rgb*glow; c+=h/(1.+dot(h,vec3(.3))); /* a crowd of lights must not add up to white */ c=film(max(c,0.)); c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));
        float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,sat); c=mix(c,c*c*(3.-2.*c),.24); c+=tint*(1.-l)*(1.-l)*.16; c*=mix(vec3(.985,.985,1.02),high,l);
        float r=dot(q*vec2(min(asp,1.25),1.),q*vec2(min(asp,1.25),1.)); c*=mix(vec3(1.),vig,smoothstep(.13,.62,r)*(.8+dark)); c=mix(c,vec3(dot(c,vec3(.33))),dark*.55); c=mix(c,vec3(1.,.97,.88),wash);
        c+=(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)/160.; gl_FragColor=vec4(c,1.); }`,
      {
        t: { value: null },
        b: { value: null },
        oc: { value: null },
        om: { value: new T.Vector3() },
        glow: { value: 0.55 },
        asp: { value: 1 },
        kick: { value: 0 },
        time: { value: 0 },
        dark: { value: 0 },
        wash: { value: 0 },
        w: { value: [w(), w(), w()] },
        tint: { value: new T.Color(0.32, 0.16, 0.62) },
        high: { value: new T.Color(1.02, 1.005, 0.975) },
        vig: { value: new T.Color(0.6, 0.54, 0.78) },
        sat: { value: 1.12 },
      },
    );
    // where things meet, less of the sky gets in: half-size, from the depth of the picture alone
    this.occ = mat(
      `varying vec2 v; uniform sampler2D d; uniform vec2 px,pr,nf; float Z(vec2 u){ float q=textureLod(d,u,0.).r*2.-1.; return 2.*nf.x*nf.y/(nf.y+nf.x-q*(nf.y-nf.x)); }
      vec3 P(vec2 u){ float z=Z(u); return vec3((u*2.-1.)*pr*z,-z); }
      void main(){ vec3 p=P(v); if(-p.z>70.){ gl_FragColor=vec4(1.); return; }
        vec3 l=p-P(v-vec2(px.x,0.)), r=P(v+vec2(px.x,0.))-p, b=p-P(v-vec2(0.,px.y)), t=P(v+vec2(0.,px.y))-p;
        vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t)); float o=0., g=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*6.283;
        for(int i=0;i<12;i++){ float f=(float(i)+.5)/12., a=g+float(i)*2.4; vec3 q=P(v+vec2(cos(a),sin(a))*f*1.25/(pr*-p.z*2.))-p; float m=length(q); o+=max(0.,dot(q,n)/(m+1e-4)-.14)*smoothstep(2.1,.5,m); }
        gl_FragColor=vec4(vec3(mix(clamp(1.-o/12.*2.7,0.,1.),1.,smoothstep(45.,70.,-p.z))),1.); }`,
      { d: { value: null }, px: { value: new T.Vector2() }, pr: { value: new T.Vector2() }, nf: { value: new T.Vector2() } },
    );
    this.black = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    this.black.needsUpdate = true;
  }
  // each sky has its own shadow and highlight tint, and may have its own corners and strength of colour
  grade(g) {
    this.fin.uniforms.vig.value.setRGB(...(g.vig || [0.6, 0.54, 0.78]));
    this.fin.uniforms.sat.value = g.sat ?? 1.12;
    this.fin.uniforms.tint.value.setRGB(...g.low);
    this.fin.uniforms.high.value.setRGB(...g.high);
    if (this.ao !== (this.ao = g.ao || 0) && this.rt && this.tier === 2) this.size(this.rt.width, this.rt.height);
  }
  size(w, h, tier = this.tier) {
    this.tier = tier;
    for (const q of [this.rt, ...(this.m || [])]) q?.dispose();
    const type = this.hdr ? T.HalfFloatType : T.UnsignedByteType;
    this.rt = new T.WebGLRenderTarget(w, h, { type, samples: tier === 2 ? 4 : tier === 1 ? 2 : 0 });
    this.shut?.dispose();
    this.shut = null;
    if (this.ao && tier === 2) {
      this.rt.depthTexture = new T.DepthTexture(w, h);
      this.shut = new T.WebGLRenderTarget(w >> 1, h >> 1, { depthBuffer: false });
    }
    this.m = [];
    this.bloom = tier > 0 && this.hdr;
    if (this.bloom) {
      let x = w >> 2,
        y = h >> 2;
      for (let i = 0; i < 5 && Math.min(x, y) > 6; i++, x >>= 1, y >>= 1) this.m.push(new T.WebGLRenderTarget(x, y, { type, depthBuffer: false }));
    }
  }
  pass(m, out) {
    this.tri.material = m;
    this.r.setRenderTarget(out);
    this.r.render(this.sc, this.cam);
  }
  // a ripple through the picture, starting at a point in the world
  wave(x, y, z, power, cam) {
    if (this.tier < 1) return;
    const p = new T.Vector3(x, y, z).project(cam);
    if (Math.abs(p.x) > 1.4 || Math.abs(p.y) > 1.4) return;
    this.waves.push({ x: p.x / 2 + 0.5, y: p.y / 2 + 0.5, p: power, t: 0 });
    if (this.waves.length > 3) this.waves.shift();
  }
  tick(dt) {
    for (const w of this.waves) w.t += dt;
    this.waves = this.waves.filter((w) => w.t < 0.5);
    this.kick = Math.max(0, this.kick - dt * 7.5);
    this.wash = Math.max(0, this.wash - dt * 1.8);
  }
  render(scene, cam, time) {
    const r = this.r,
      a = r.autoClear;
    r.setRenderTarget(this.rt);
    r.render(scene, cam);
    r.autoClear = false;
    const u = this.fin.uniforms;
    u.om.value.z = 0;
    if (this.shut) {
      const o = this.occ.uniforms,
        k = Math.tan((cam.fov * Math.PI) / 360);
      o.d.value = this.rt.depthTexture;
      o.px.value.set(1 / this.shut.width, 1 / this.shut.height);
      o.pr.value.set(k * cam.aspect, k);
      o.nf.value.set(cam.near, cam.far);
      this.pass(this.occ, this.shut);
      u.oc.value = this.shut.texture;
      u.om.value.set(1 / this.shut.width, 1 / this.shut.height, this.ao);
    }
    const m = this.m;
    if (this.bloom && m.length > 1) {
      this.pre.uniforms.t.value = this.rt.texture;
      this.pre.uniforms.px.value.set(1 / this.rt.width, 1 / this.rt.height);
      this.pass(this.pre, m[0]);
      for (let i = 1; i < m.length; i++) {
        this.dn.uniforms.t.value = m[i - 1].texture;
        this.dn.uniforms.px.value.set(1 / m[i - 1].width, 1 / m[i - 1].height);
        this.pass(this.dn, m[i]);
      }
      if (!this.m2) this.m2 = [];
      for (let i = m.length - 2; i >= 0; i--) {
        const k = (this.m2[i] ||= new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }));
        if (k.width !== m[i].width || k.height !== m[i].height) k.setSize(m[i].width, m[i].height);
        const src = i === m.length - 2 ? m[i + 1] : this.m2[i + 1];
        this.up.uniforms.t.value = src.texture;
        this.up.uniforms.b.value = m[i].texture;
        this.up.uniforms.px.value.set(0.75 / src.width, 0.75 / src.height);
        this.pass(this.up, k);
      }
    }
    u.t.value = this.rt.texture;
    u.b.value = this.bloom && this.m2 ? this.m2[0].texture : this.black;
    u.asp.value = cam.aspect;
    u.time.value = time % 10;
    u.kick.value = this.kick;
    u.wash.value = this.wash;
    u.dark.value = clamp(this.dark, 0, 1);
    for (let i = 0; i < 3; i++) {
      const w = this.waves[i],
        q = u.w.value[i];
      if (w) {
        const k = w.t / 0.5;
        q.set(w.x, w.y, 0.03 + k * 0.55, w.p * (1 - k) ** 2 * 0.05);
      } else q.w = 0;
    }
    this.pass(this.fin, null);
    r.autoClear = a;
  }
}
