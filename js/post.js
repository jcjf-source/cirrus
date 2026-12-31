// The camera's film: HDR scene, contact shade, bloom, shockwave distortion, ACES tone curve and a clean grade: ivory lights, misty slate
// shadows that never close up to black. The print is made in three steps. `fin` grades the scene into ten bits a colour, still at the
// size the scene was drawn. `aa` looks for the stairs that are left along bright edges (multisampling is averaged before the tone curve,
// so gold on black still has them) and smooths only those. `big` enlarges the print to the size of the canvas along its edges, when the
// scene was drawn smaller to keep a slower machine quick. The one that writes to the canvas adds the dither.
import { rel } from './lift.js';
import { T, clamp } from './gfx.js';
const VS = 'varying vec2 v; void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const mat = (fs, u) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });

// slate in the shadows, warm ivory in the lights, corners a little darker. A sky may ask for something else
const GRADE = { low: [0.96, 0.98, 1.04], high: [1.03, 1.0, 0.925], vig: [0.58, 0.58, 0.62], sat: 0.88, expo: 0.88, con: 1.14, air: 1 }; // air: how much light the darkest dark still holds

export class Post {
  constructor(r) {
    this.r = r;
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.tri = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)));
    this.tri.frustumCulled = false;
    this.sc = new T.Scene();
    this.sc.add(this.tri);
    this.hdr = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float');
    this.fine = r.extensions.has('EXT_color_buffer_float');
    this.tier = 2;
    this.waves = [];
    this.kick = 0;
    this.wash = 0;
    this.dark = 0;
    // the light that spills: every pixel of the scene is in it four times over, in soft overlapping squares, so a glint one pixel wide
    // does not blink as it crosses from one square to the next
    this.pre = mat(
      `varying vec2 v; uniform sampler2D t; uniform vec2 px;
      void main(){ vec3 c=vec3(0.); for(int i=0;i<16;i++){ vec2 o=vec2(i%4,i/4)*2.-3., k=(4.-abs(o))/8.; vec3 s=texture2D(t,v+o*px).rgb; if(!(dot(s,s)<1e7)) s=vec3(0.); /* one broken pixel would bloom into a square */
          s=clamp(s,0.,3.5); c+=s*smoothstep(1.3,2.4,max(s.r,max(s.g,s.b)))*k.x*k.y; } gl_FragColor=vec4(c,1.); }`,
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
      `varying vec2 v; uniform sampler2D t,b,oc,dz; uniform vec4 om; uniform vec2 nf; uniform float glow,asp,kick,dark,wash; uniform vec4 w[3]; uniform vec3 low,high,vig; uniform float sat,expo,con,air;
      // ACES Filmic, Stephen Hill's fit
      vec3 film(vec3 x){ x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x*(expo/.6); x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);
        return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*x,0.,1.); }
      void main(){ vec2 u=v; for(int i=0;i<3;i++){ if(w[i].w>0.){ vec2 d=(v-w[i].xy)*vec2(asp,1.); float l=length(d), e=(l-w[i].z)/.055; u-=normalize(d+1e-5)*exp(-e*e)*w[i].w*(e<0.?-1.:1.)*.5; } }
        vec2 q=v-.5; vec3 c; if(kick>.05){ vec2 o=q*kick*.009; c=vec3(texture2D(t,u-o).r,texture2D(t,u).g,texture2D(t,u+o).b); } else c=texture2D(t,u).rgb;
        if(om.z>0.){ // of the four nearest, only those that lie as deep as this pixel have a say: no pale rim round a figure
          vec2 g=u*om.xy-.5, f=fract(g); ivec2 e=ivec2(om.xy)-1, i=ivec2(floor(g)); float z=textureLod(dz,u,0.).r*2.-1.; z=2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));
          vec2 a=texelFetch(oc,clamp(i,ivec2(0),e),0).rg, h=texelFetch(oc,clamp(i+ivec2(1,0),ivec2(0),e),0).rg, j=texelFetch(oc,clamp(i+ivec2(0,1),ivec2(0),e),0).rg, k=texelFetch(oc,clamp(i+1,ivec2(0),e),0).rg;
          vec4 y=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y)*(clamp(1.-abs(vec4(a.g,h.g,j.g,k.g)-z)/(z*.025),0.,1.)+.002);
          float o=dot(y,vec4(a.r,h.r,j.r,k.r))/dot(y,vec4(1.));
          o=mix(o,1.,smoothstep(1.,2.6,max(c.r,max(c.g,c.b)))); /* fire and glory give light, they take no shade */ c*=mix(vec3(1.),mix(vec3(.32,.33,.41),vec3(1.),o),om.z); }
        vec3 h=texture2D(b,u).rgb*glow; h=mix(h,dot(h,vec3(.3,.59,.11))*vec3(1.25,.98,.6),.35); /* light spills out warm */ c+=h/(1.+dot(h,vec3(.3))); /* a crowd of lights must not add up to white */ c=film(clamp(c,0.,90.)); c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));
        float l=dot(c,vec3(.3,.59,.11)), hue=max(c.r,max(c.g,c.b)); hue=(hue-min(c.r,min(c.g,c.b)))/max(hue,.001);
        // the world is muted; what is painted in one pure colour is a sign of something, and stays as loud as it was
        c=mix(vec3(l),c,mix(sat,1.06,smoothstep(.68,.84,hue)*smoothstep(.25,.5,l+hue*.2)));
        c=max((c-.42)*con+.42,c*.8); /* the darkest dark is still air */ c+=air*vec3(.024,.026,.035)*pow(1.-clamp(dot(c,vec3(.3,.59,.11)),0.,1.),5.); l=clamp(dot(c,vec3(.3,.59,.11)),0.,1.); c*=mix(low,high,smoothstep(.08,.72,l));
        float r=dot(q*vec2(min(asp,1.25),1.),q*vec2(min(asp,1.25),1.)); c*=mix(vec3(1.),vig,smoothstep(.07,.56,r)*(.85+dark*.8)); c=mix(c,vec3(dot(c,vec3(.33))),dark*.55); c=mix(c,vec3(1.,.97,.88),wash);
        gl_FragColor=vec4(c,1.); }`,
      {
        t: { value: null },
        b: { value: null },
        oc: { value: null },
        dz: { value: null },
        om: { value: new T.Vector4() },
        nf: { value: new T.Vector2() },
        glow: { value: 0.55 },
        asp: { value: 1 },
        kick: { value: 0 },
        dark: { value: 0 },
        wash: { value: 0 },
        w: { value: [w(), w(), w()] },
        low: { value: new T.Color(...GRADE.low) },
        high: { value: new T.Color(...GRADE.high) },
        vig: { value: new T.Color(...GRADE.vig) },
        sat: { value: GRADE.sat },
        expo: { value: GRADE.expo },
        con: { value: GRADE.con },
        air: { value: GRADE.air },
      },
    );
    // where things meet, less of the sky gets in. The depth is first copied out at half size, so that the wide search reads a small
    // texture; the answer keeps its depth beside it, and the blur never crosses from a figure to the floor behind it
    this.zed = mat(
      `uniform sampler2D d; uniform vec2 nf; void main(){ float q=texelFetch(d,ivec2(gl_FragCoord.xy)*2,0).r*2.-1.; gl_FragColor=vec4(2.*nf.x*nf.y/(nf.y+nf.x-q*(nf.y-nf.x)),0.,0.,1.); }`,
      { d: { value: null }, nf: { value: new T.Vector2() } },
    );
    this.occ = mat(
      `varying vec2 v; uniform sampler2D d; uniform vec2 px,pr;
      vec3 P(vec2 u){ u=(floor(u/px)+.5)*px; /* a texel is where its middle is, or a flat floor comes out dimpled */ float z=textureLod(d,u,0.).r; return vec3((u*2.-1.)*pr*z,-z); }
      void main(){ vec3 p=P(v); if(-p.z>70.){ gl_FragColor=vec4(1.,-p.z,0.,1.); return; }
        vec3 l=p-P(v-vec2(px.x,0.)), r=P(v+vec2(px.x,0.))-p, b=p-P(v-vec2(0.,px.y)), t=P(v+vec2(0.,px.y))-p;
        vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t)); float o=0., g=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
        for(int i=0;i<TAPS;i++){ float f=(float(i)+fract(g*7.+.5))/float(TAPS), a=g*6.283+float(i)*2.4; vec3 q=P(v+vec2(cos(a),sin(a))*f*1.25/(pr*-p.z*2.))-p; float m=length(q); o+=max(0.,dot(q,n)/(m+1e-4)-.14)*smoothstep(2.1,.5,m); }
        gl_FragColor=vec4(mix(clamp(1.-o/float(TAPS)*2.7,0.,1.),1.,smoothstep(45.,70.,-p.z)),-p.z,0.,1.); }`,
      { d: { value: null }, px: { value: new T.Vector2() }, pr: { value: new T.Vector2() } },
    );
    this.occ.defines = { TAPS: 8 };
    this.soft = mat(
      `uniform sampler2D t; uniform ivec2 way; void main(){ ivec2 p=ivec2(gl_FragCoord.xy), e=textureSize(t,0)-1; vec2 m=texelFetch(t,p,0).rg; float s=m.r, w=1.;
        for(int i=-2;i<=2;i++){ if(i==0) continue; vec2 q=texelFetch(t,clamp(p+way*i,ivec2(0),e),0).rg; float k=clamp(1.-abs(q.g-m.g)/(m.g*.02),0.,1.); s+=q.r*k; w+=k; } gl_FragColor=vec4(s/w,m.g,0.,1.); }`,
      { t: { value: null }, way: { value: new T.Vector2() } },
    );
    // triangular noise one step of the screen high: a dark sky fades without a single band
    const DITHER = `uniform float roll; vec3 dither(vec3 c){ if(roll<0.) return c; vec3 n=fract(52.9829189*fract(dot(gl_FragCoord.xy+roll*5.588238,vec2(.06711056,.00583715)))+vec3(0.,.37,.71))*2.-1.; return c+sign(n)*(1.-sqrt(1.-abs(n)))/255.; }`;
    // After FXAA 3.11 (Timothy Lottes), for the stairs, and the sharpening half of AMD's FSR 1, for the rest
    this.aa = mat(
      `varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float clear; uniform vec3 set; /* faintest edge, share of single pixels, crispness */ ${DITHER}
      vec3 S(vec2 o){ return textureLod(t,v+o*px,0.).rgb; } float L(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
      void main(){ vec3 m=S(vec2(0.)), n=S(vec2(0.,1.)), s=S(vec2(0.,-1.)), e=S(vec2(1.,0.)), w=S(vec2(-1.,0.)); float M=L(m),N=L(n),Z=L(s),E=L(e),W=L(w);
        float hi=max(M,max(max(N,Z),max(E,W))), lo=min(M,min(min(N,Z),min(E,W))), range=hi-lo; vec3 c=m;
        if(range<max(set.x*.45,hi*set.x)){
          if(set.z>0.){ vec3 a=min(min(n,s),min(e,w)), b=max(max(n,s),max(e,w)), k=max(-a/(4.*b+1e-4),(1.-b)/(4.*a-4.-1e-4)); float g=max(-.1875,min(max(k.r,max(k.g,k.b)),0.))*set.z; c=(g*(n+s+e+w)+m)/(4.*g+1.); }
        } else {
          float a=L(S(vec2(-1.,1.))), b=L(S(vec2(1.,1.))), d=L(S(vec2(-1.,-1.))), f=L(S(vec2(1.,-1.)));
          bool h=abs(a+d-2.*W)+2.*abs(N+Z-2.*M)+abs(b+f-2.*E)>=abs(a+b-2.*N)+2.*abs(W+E-2.*M)+abs(d+f-2.*Z);
          float A=h?N:E, B=h?Z:W, ga=abs(A-M), gb=abs(B-M), grad=max(ga,gb)*.25, side=ga>=gb?1.:-1., mid=(M+(ga>=gb?A:B))*.5;
          vec2 along=h?vec2(px.x,0.):vec2(0.,px.y), over=h?vec2(0.,px.y):vec2(px.x,0.), u=v+over*side*.5, p=u, q=u; float x=0.,y=0.; bool P=false,Q=false;
          for(int i=0;i<8;i++){ float st=i<3?1.:i<5?2.:i<7?4.:8.; if(!P){ p+=along*st; x=L(textureLod(t,p,0.).rgb)-mid; P=abs(x)>=grad; } if(!Q){ q-=along*st; y=L(textureLod(t,q,0.).rgb)-mid; Q=abs(y)>=grad; } if(P&&Q) break; }
          float dp=h?p.x-v.x:p.y-v.y, dq=h?v.x-q.x:v.y-q.y, end=dp<dq?x:y, k=((end<0.)!=(M-mid<0.))?.5-min(dp,dq)/(dp+dq):0.;
          float sub=clamp(abs((2.*(N+Z+E+W)+a+b+d+f)/12.-M)/range,0.,1.); sub=sub*sub*(3.-2.*sub); k=max(k,sub*sub*set.y); c=textureLod(t,v+over*side*k,0.).rgb; }
        if(clear>0.){ // what is a little lighter or darker than the stones round it, more so: carved work reads as it does in a painting. Flames are left alone
          float k=1./(900.*px.y), l=L(m), o=0.; for(int i=0;i<12;i++){ float r=(i<6?2.:5.)*k, a=float(i)*1.0472+(i<6?0.:.52); o+=L(S(vec2(cos(a),sin(a))*r)); }
          c*=1.+clamp((l-o/12.)*clear/(l+.05),-.4,.5)*(1.-smoothstep(.55,.85,l)); c=min(c,1.); }
        gl_FragColor=vec4(dither(c),1.); }`,
      { t: { value: null }, px: { value: new T.Vector2() }, clear: { value: 0 }, set: { value: new T.Vector3() }, roll: { value: 0 } },
    );
    // After the enlarging half of FSR 1: twelve pixels, weighed along the edge they lie on and not across it
    this.big = mat(
      `varying vec2 v; uniform sampler2D t; uniform vec2 full; ${DITHER} ivec2 at,lim; vec3 S(int x,int y){ return texelFetch(t,clamp(at+ivec2(x,y),ivec2(0),lim),0).rgb; } float L(vec3 c){ return c.g+.5*(c.r+c.b); }
      vec2 dir=vec2(0.),len=vec2(0.); vec4 sum=vec4(0.); vec2 pp; float lob,clp;
      void E(float w,float a,float b,float c,float d,float e){ vec2 g=vec2(d-b,e-a); dir+=g*w; vec2 l=clamp(abs(g)/max(max(abs(vec2(d,e)-c),abs(c-vec2(b,a))),1e-5),0.,1.); len+=l*l*w; }
      void W(float x,float y,vec3 c){ vec2 o=vec2(x,y)-pp; o=vec2(dot(o,dir),dot(o,vec2(-dir.y,dir.x)))*len; float d=min(dot(o,o),clp), b=.4*d-1., a=lob*d-1.; b=1.5625*b*b-.5625; sum+=vec4(c,1.)*(b*a*a); }
      void main(){ pp=v*full-.5; at=ivec2(floor(pp)); pp=fract(pp); lim=ivec2(full)-1;
        vec3 f=S(0,0),g=S(1,0),j=S(0,1),k=S(1,1); float F=L(f),G=L(g),J=L(j),K=L(k);
        if(max(max(F,G),max(J,K))-min(min(F,G),min(J,K))<EVEN){ gl_FragColor=vec4(dither(mix(mix(f,g,pp.x),mix(j,k,pp.x),pp.y)),1.); return; } // nothing here to sharpen: most of a floor
        vec3 b=S(0,-1),c=S(1,-1),e=S(-1,0),h=S(2,0),i=S(-1,1),l=S(2,1),n=S(0,2),o=S(1,2);
        float B=L(b),C=L(c),D=L(e),H=L(h),I=L(i),M=L(l),N=L(n),O=L(o);
        E((1.-pp.x)*(1.-pp.y),B,D,F,G,J); E(pp.x*(1.-pp.y),C,F,G,H,K); E((1.-pp.x)*pp.y,F,I,J,K,N); E(pp.x*pp.y,G,J,K,M,O);
        float r=dot(dir,dir); dir=r<3e-5?vec2(1.,0.):dir/sqrt(r); float q=(len.x+len.y)*.5; q*=q; len=vec2(1.+(1./max(abs(dir.x),abs(dir.y))-1.)*q,1.-.5*q); lob=.5-.29*q; clp=1./lob;
        W(0.,-1.,b); W(1.,-1.,c); W(-1.,0.,e); W(0.,0.,f); W(1.,0.,g); W(2.,0.,h); W(-1.,1.,i); W(0.,1.,j); W(1.,1.,k); W(2.,1.,l); W(0.,2.,n); W(1.,2.,o);
        gl_FragColor=vec4(dither(clamp(sum.rgb/sum.w,min(min(f,g),min(j,k)),max(max(f,g),max(j,k)))),1.); }`,
      { t: { value: null }, full: { value: new T.Vector2() }, roll: { value: 0 } },
    );
    this.big.defines = { EVEN: 0.12 };
    this.big.defines = { EVEN: 0.12 };
    this.black = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    this.black.needsUpdate = true;
  }
  // each sky may have its own tint in the shadows and the lights, its own corners, exposure, contrast and strength of colour
  grade(g = {}) {
    const u = this.fin.uniforms;
    for (const k of ['low', 'high', 'vig']) u[k].value.setRGB(...(g[k] || GRADE[k]));
    for (const k of ['sat', 'expo', 'con', 'air']) u[k].value = g[k] ?? GRADE[k];
    u.glow.value = g.glow ?? 0.55;
    this.aa.uniforms.clear.value = g.clear ?? 0;
    this.bare = u.expo.value;
    this.lift = g.lift ?? 1; // the soft shade in the corners darkens a painted hall: this gives the light back
    const had = !!this.ao;
    this.ao = this.fine ? (g.ao ?? 0) : 0;
    if (had !== !!this.ao && this.rt && this.tier === 2) this.size(this.rt.width, this.rt.height);
  }
  releaseTargets() {
    for (const q of [this.rt, this.print, this.even, this.z, this.shut, this.shut2, ...(this.m || [])]) q?.dispose();
  }
  // w, h: how large the scene is drawn. W, H: how large the canvas is, if that is larger
  size(w, h, tier = this.tier, W = this.W || w, H = this.H || h) {
    if (Math.abs(W - w) < 2 && Math.abs(H - h) < 2) [w, h] = [W, H]; // the same size, but for rounding
    this.tier = tier;
    this.W = W;
    this.H = H;
    this.releaseTargets();
    this.z = this.shut = this.shut2 = this.even = null;
    const type = this.hdr ? T.HalfFloatType : T.UnsignedByteType;
    this.rt = new T.WebGLRenderTarget(w, h, { type, samples: tier === 2 ? 4 : tier === 1 ? 2 : 0 });
    this.rt.resolveDepthBuffer = false; // nobody reads it, so nobody need copy it
    if (this.ao && tier === 2) {
      this.rt.resolveDepthBuffer = true;
      this.rt.depthTexture = new T.DepthTexture(w, h);
      const half = (format, type) => new T.WebGLRenderTarget(w >> 1, h >> 1, { format, type, depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter });
      this.z = half(T.RedFormat, T.FloatType);
      this.shut = half(T.RGFormat, T.HalfFloatType);
      this.shut2 = half(T.RGFormat, T.HalfFloatType);
    }
    // ten bits a colour in the four bytes that eight would take
    const print = () => {
      const q = new T.WebGLRenderTarget(w, h, { depthBuffer: false, type: 'UNSIGNED_INT_2_10_10_10_REV' });
      q.texture.internalFormat = 'RGB10_A2';
      return q;
    };
    this.print = print();
    if (W > w || H > h) this.even = print();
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
    if (this.steady || this.tier < 1) return;
    const p = new T.Vector3(x, y + rel(x, z), z).project(cam);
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
  render(scene, cam) {
    const r = this.r,
      a = r.autoClear;
    r.setRenderTarget(this.rt);
    r.render(scene, cam);
    r.autoClear = false;
    const u = this.fin.uniforms;
    u.om.value.z = 0;
    u.expo.value = (this.bare ?? GRADE.expo) * (this.shut ? (this.lift ?? 1) : 1);
    if (this.shut) {
      const o = this.occ.uniforms,
        k = Math.tan((cam.fov * Math.PI) / 360),
        q = this.soft.uniforms;
      this.zed.uniforms.d.value = u.dz.value = this.rt.depthTexture;
      this.zed.uniforms.nf.value.set(cam.near, cam.far);
      u.nf.value.set(cam.near, cam.far);
      this.pass(this.zed, this.z);
      o.d.value = this.z.texture;
      o.px.value.set(1 / this.shut.width, 1 / this.shut.height);
      o.pr.value.set(k * cam.aspect, k);
      this.pass(this.occ, this.shut);
      q.t.value = this.shut.texture;
      q.way.value.set(1, 0);
      this.pass(this.soft, this.shut2);
      q.t.value = this.shut2.texture;
      q.way.value.set(0, 1);
      this.pass(this.soft, this.shut);
      u.oc.value = this.shut.texture;
      u.om.value.set(this.shut.width, this.shut.height, this.ao, 0);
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
    u.kick.value = this.steady ? 0 : this.kick;
    u.wash.value = this.dim ? Math.min(this.wash * 0.2, 0.1) : this.wash;
    u.dark.value = clamp(this.dark, 0, 1);
    for (let i = 0; i < 3; i++) {
      const w = this.waves[i],
        q = u.w.value[i];
      if (w) {
        const k = w.t / 0.5;
        q.set(w.x, w.y, 0.03 + k * 0.55, w.p * (1 - k) ** 2 * 0.05);
      } else q.w = 0;
    }
    this.pass(this.fin, this.print);
    const s = this.aa.uniforms,
      roll = (this.roll = ((this.roll || 0) + 1) % 64);
    s.t.value = this.print.texture;
    s.px.value.set(1 / this.print.width, 1 / this.print.height);
    // without multisampling there are stairs everywhere; with it only the brightest edges have any. A small print is sharpened before it grows
    s.set.value.set(this.rt.samples ? 0.22 : 0.125, this.rt.samples ? 0.1 : 0.6, this.even ? 0.25 : 0);
    s.roll.value = this.even ? -1 : roll;
    this.pass(this.aa, this.even);
    if (this.even) {
      const b = this.big.uniforms;
      b.t.value = this.even.texture;
      b.full.value.set(this.even.width, this.even.height);
      b.roll.value = roll;
      this.pass(this.big, null);
    }
    r.autoClear = a;
  }
}
