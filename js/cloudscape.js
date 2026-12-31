// Real clouds, painted once. A small block of tiling noise is made on the graphics chip, light is followed through a sky full of it,
// and what comes out is kept as three pictures: a tile of the cloud sea seen from above, a sheet of single clouds seen from the side,
// and the whole sky round the island. Every frame after that is one look into a picture where it used to be ten into noise.
// All three speak the same language, so any palette can be laid over them: R sun, G light of the open sky (both as square roots), A how solid.
import * as T from './three.js';

const VS = 'varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
const tri = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)));
tri.frustumCulled = false;
const set = new T.Scene(),
  cam = new T.Camera();
set.add(tri);
const paint = (fragmentShader, uniforms, defines = {}) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, defines, depthTest: false, depthWrite: false });

/* ---------- noise ---------- */
// R: billows with gaps between them, G: round cells, large to small, B: smaller cells, A: broad slow swells. It tiles every way.
const NOISE = `varying vec2 v; uniform float z; precision highp int;
uvec3 h3(uvec3 p){ p=p*1664525u+1013904223u; p.x+=p.y*p.z; p.y+=p.z*p.x; p.z+=p.x*p.y; p^=p>>16u; p.x+=p.y*p.z; p.y+=p.z*p.x; p.z+=p.x*p.y; return p; }
vec3 rnd(vec3 i,float n){ return vec3(h3(uvec3(mod(i,n))+uvec3(uint(n)*7u))&65535u)/65535.; }
float cells(vec3 p,float n){ p*=n; vec3 i=floor(p), f=p-i; float m=1.; for(int a=-1;a<2;a++) for(int b=-1;b<2;b++) for(int c=-1;c<2;c++){ vec3 g=vec3(a,b,c), o=g+rnd(i+g,n)-f; m=min(m,dot(o,o)); } return 1.-sqrt(m); }
float grad(vec3 p,float n){ p*=n; vec3 i=floor(p), f=p-i, u=f*f*f*(f*(f*6.-15.)+10.); float s=0.;
  for(int a=0;a<2;a++) for(int b=0;b<2;b++) for(int c=0;c<2;c++){ vec3 g=vec3(a,b,c), k=mix(1.-u,u,g); s+=k.x*k.y*k.z*dot(rnd(i+g,n)*2.-1.,f-g); } return s; }
void main(){ vec3 p=vec3(v,z);
  float g=.5+.62*(grad(p,4.)+.5*grad(p,8.)+.25*grad(p,16.)), a=cells(p,4.), b=cells(p,8.), c=cells(p,16.), w=a*.625+b*.25+c*.125;
  gl_FragColor=clamp(vec4((g-(w-1.))/(2.-w)*.9+w*.25-.12,w,b*.6+cells(p,14.)*.4,.5+1.1*(grad(p,2.)+.5*grad(p,4.)+.2*grad(p,9.))),0.,1.); }`;
const N3 = 64;
let noise;

/* ---------- light through cloud ---------- */
const MARCH = `varying vec2 v; precision highp sampler3D; uniform sampler3D N; uniform vec3 L;
float dens(vec3 p);
// how much sun is left at p, and a second, much softer look for the light that has been scattered about inside
vec2 sunAt(vec3 p,float s){ float o=0.; for(int i=0;i<6;i++){ p+=L*s; o+=dens(p)*s; s*=1.6; } return vec2(exp(-o),exp(-o*.22)); }
float hg(float c,float g){ return (1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.25; }`;

// the cloud sea from straight above, one tile of it. B: how high the first cloud stands
const TILE = MARCH + `
float dens(vec3 p){ if(p.y<0.||p.y>.3) return 0.;
  // banks, heaps standing on them, and the small heads that make a heap
  float c=textureLod(N,vec3(p.x,.37,p.z),0.).a*.6+textureLod(N,vec3(p.z,.71,p.x)*2.,0.).a*.4, g=textureLod(N,vec3(p.x*2.,.2,p.z*2.),0.).g;
  float top=.3*smoothstep(.3,.8,c*.55+g*.55), y=p.y/max(top,.02); if(y>1.25) return 0.;
  float b=textureLod(N,p*vec3(3.,4.,3.),0.).g*.62+textureLod(N,p*vec3(7.,8.,7.)+.3,0.).g*.38, d=b-.22-.54*y*y-.34*smoothstep(.47,.33,c); if(d<=0.) return 0.;
  d-=(1.-textureLod(N,p*15.,0.).g*.6-textureLod(N,p*31.,0.).g*.4)*.2*(1.-smoothstep(0.,.3,d)*.6); return max(d,0.)*420.; }
void main(){ float t=1., S=0., A=0., H=0., ds=.3/80.; vec3 p=vec3(v.x,.3,v.y);
  for(int i=0;i<80;i++){ p.y-=ds; float d=dens(p); if(d>0.){ float a=1.-exp(-d*ds); vec2 s=sunAt(p,.0045); float k=t*a; S+=k*(s.x*.85+s.y*.2); A+=k*(.2+.8*smoothstep(0.,.24,p.y)); H+=k*p.y; t*=1.-a; if(t<.01) break; } }
  float o=1.-t; gl_FragColor=vec4(sqrt(clamp(S/max(o,.02),0.,1.)),sqrt(clamp(A/max(o,.02),0.,1.)),H/max(o,.02)/.3,o); }`;

// eight clouds, each alone, as they are seen from the side
const PUFFS = MARCH + `uniform vec2 id;
float heap(vec3 p,vec3 c,float r){ return 1.-length((p-c)/vec3(r*1.25,r,r)); }
float dens(vec3 p){ float k=id.x+id.y*4.; if(abs(p.x)>.79||p.y>.5||p.y<-.74) return 0.;
  // a broad foot, and heads that grow out of it and out of one another
  float m=-1.; vec3 c=vec3(.16*sin(k*2.3),-.42,0.); float r=.44+.05*sin(k*3.1);
  for(int i=0;i<7;i++){ float f=float(i); m=max(m,heap(p,c,r)); if(i==2) c=vec3(.16*sin(k*2.3),-.3,.05); vec2 e=vec2(sin(k*3.7+f*2.4),cos(k*1.9+f*1.7)); c+=vec3(e.x*r*1.05,(.32+.34*e.y)*r*(i<2?.1:1.),-e.y*r*.35); r*=.84+.05*e.y; }
  float foot=smoothstep(-.73,-.56,p.y); vec3 o=p*.46+k*vec3(.37,.11,.53); float b=textureLod(N,o*1.5,0.).g*.55+textureLod(N,o*3.7,0.).g*.45, d=m*1.25+(b-.6)*1.3-(1.-foot)*1.4; if(d<=0.) return 0.;
  d-=(1.-textureLod(N,o*7.,0.).g*.55-textureLod(N,o*15.,0.).g*.45)*.55*(1.-smoothstep(0.,.6,d)*.55); return max(d,0.)*40.*smoothstep(.79,.7,abs(p.x)); }
void main(){ vec3 p=vec3((fract(v*vec2(4.,2.))*2.-1.)*vec2(.8,.64)-vec2(0.,.13),.75); float t=1., S=0., A=0., ds=1.5/72.;
  for(int i=0;i<72;i++){ p.z-=ds; float d=dens(p); if(d>0.){ float a=1.-exp(-d*ds); vec2 s=sunAt(p,.014); float k=t*a; S+=k*(s.x*.95+s.y*.22); A+=k*(.25+.75*smoothstep(-.7,.5,p.y)); t*=1.-a; if(t<.01) break; } }
  float o=1.-t; gl_FragColor=vec4(sqrt(clamp(S/max(o,.02),0.,1.)),sqrt(clamp(A/max(o,.02),0.,1.)),1.,o*smoothstep(-.735,-.67,p.y)); }`;

// where a direction lies in the picture of the sky: finest straight ahead, where the camera looks, and near the horizon
export const PANO = `
vec2 panoOf(vec3 d){ float a=atan(d.x,-d.z)/3.14159265, m=abs(a), h=max(d.y+.02,0.); return vec2(.5+.5*sign(a)*m*(1.6-.6*m),h/(h+1.2)*2.2); }
vec3 dirOf(vec2 u){ float s=u.x*2.-1., m=(1.6-sqrt(2.56-2.4*abs(s)))/1.2, a=sign(s)*m*3.14159265, k=u.y/2.2, h=min(1.2*k/(1.-k)-.02,1.), r=sqrt(max(0.,1.-h*h)); return vec3(sin(a)*r,h,-cos(a)*r); }`;
const SKY = MARCH + PANO + `uniform float seed,open;
float dens(vec3 p){ float r=length(p.xz); if(p.y>4.6) return 0.; vec3 q=p+vec3(seed,0.,seed*1.7);
  float c=textureLod(N,vec3(q.x*.045,.4,q.z*.045),0.).a*.78+textureLod(N,vec3(q.z*.12,.8,q.x*.12),0.).a*.22, near=max(0.,dot(p.xz/r,normalize(L.xz)));
  c-=.1*pow(near,10.)*open; float top=.12+4.3*smoothstep(.4,.7,c)*smoothstep(3.,10.,r), y=(p.y+.2)/(top+.2); if(y>1.15) return 0.;
  float b=textureLod(N,q*.11,0.).g*.6+textureLod(N,q*.31+.3,0.).g*.4, d=b-.24-.46*y*y; if(d<=0.) return 0.;
  d-=(1.-textureLod(N,q*.95,0.).g*.55-textureLod(N,q*2.3,0.).g*.45)*.27*(1.-smoothstep(0.,.32,d)*.65); return max(d,0.)*22.; }
void main(){ vec3 d=dirOf(v); float c=dot(d,L), ph=hg(c,.72)*.9+hg(c,-.15)*1.5+.2, t=1., S=0., A=0., x=2.6;
  for(int i=0;i<190;i++){ float ds=.0115*x+.008; x+=ds; vec3 p=d*x; if(p.y>4.6||x>22.) break; float q=dens(p); if(q>0.){ float a=1.-exp(-q*ds); vec2 s=sunAt(p,.05); float k=t*a; S+=k*(s.x*ph+s.y*.2*(.5+.5*ph)); A+=k*(.2+.8*smoothstep(-.2,2.6,p.y)); t*=1.-a; if(t<.01) break; } }
  // long torn streaks high above, thin enough for the sun to come through
  float h=max(d.y,0.); vec2 s=d.xz/(h+.2); s+=(vec2(textureLod(N,vec3(s*.07,.2),0.).a,textureLod(N,vec3(s*.07,.7),0.).a)-.5)*1.6;
  float f=textureLod(N,vec3(s*vec2(.05,.13),.6),0.).a*.62+textureLod(N,vec3(s*vec2(.12,.42),.15),0.).a*.38, e=textureLod(N,vec3(s*vec2(.3,1.3),.8),0.).g*.55+textureLod(N,vec3(s*vec2(.8,3.1),.3),0.).g*.45;
  float w=smoothstep(0.,.2,f-.41-(1.-e)*.17)*smoothstep(.03,.2,h)*.8, k=t*w; S+=k*(.16+ph*.42)*(1.-w*.55); A+=k*.75; t*=1.-w;
  float o=1.-t; gl_FragColor=vec4(sqrt(clamp(S/max(o,.02)*.5,0.,1.)),sqrt(clamp(A/max(o,.02),0.,1.)),0.,o); }`;
// B: shafts that fan out from the sun wherever the cloud in front of it is thin
const RAYS = PANO + `varying vec2 v; uniform sampler2D src; uniform vec3 L;
void main(){ vec4 c=texture2D(src,v); vec3 d=dirOf(v); float o=0., w=0.; for(int i=1;i<=48;i++){ float f=float(i)/48., k=f*f; o+=k*(1.-textureLod(src,panoOf(normalize(mix(d,L,f*.97))),0.).a); w+=k; }
  // and some are only the sky's own
  vec3 X=normalize(cross(vec3(0.,1.,0.),L)), Y=cross(L,X); float a=atan(dot(d,Y),dot(d,X)), g=.5+.5*sin(a*9.+sin(a*4.)*2.6+sin(a*17.)*.7); g=mix(g,.5+.5*sin(a*23.+sin(a*7.)*3.),.3); gl_FragColor=vec4(c.rg,clamp(o/w*(.62+.42*g),0.,1.),c.a); }`;

const target = (w, h, o = {}) => {
  const t = new T.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 4, ...o });
  return t;
};
// is there something in it? After the graphics have been taken away and given back there is not
const blank = (r, t) => !t.done || !r.properties.get(t.texture).__webglTexture;
const shoot = (r, m, to, layer = 0) => {
  tri.material = m;
  r.setRenderTarget(to, layer);
  r.render(set, cam);
};
// in strips, so that a slow chip is never held by one drawing for longer than the system allows
const strips = (r, m, to, n) => {
  to.scissorTest = true;
  for (let i = 0; i < n; i++) {
    const a = Math.floor((to.width * i) / n);
    to.scissor.set(a, 0, Math.floor((to.width * (i + 1)) / n) - a, to.height);
    shoot(r, m, to);
  }
  to.scissorTest = false;
  to.scissor.set(0, 0, to.width, to.height);
};
const quietly = (r, f) => {
  const on = r.getRenderTarget(),
    layer = r.getActiveCubeFace(),
    clear = r.autoClear;
  r.autoClear = false;
  try {
    f();
  } finally {
    r.autoClear = clear;
    r.setRenderTarget(on, layer);
  }
};
// Keep one material for each pass, like the shared triangle. Releasing a
// program while its draw is still queued can race parallel shader compilation.
// A new island changes the sky uniforms, never the underlying shaders.
const density = paint(NOISE, { z: { value: 0 } });
function noiseTex(r) {
  if (noise && !blank(r, noise)) return noise.texture;
  noise ??= new T.WebGL3DRenderTarget(N3, N3, N3, { depthBuffer: false });
  Object.assign(noise.texture, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, wrapR: T.RepeatWrapping, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  for (let i = 0; i < N3; i++) {
    density.uniforms.z.value = (i + 0.5) / N3;
    shoot(r, density, noise, i);
  }
  noise.done = true;
  return noise.texture;
}

/* ---------- the three pictures ---------- */
// where the sun stands over the cloud sea: ahead of the camera, up and to the right, as in every painting of these islands
export const HIGH = new T.Vector3(0.52, 0.62, -0.62).normalize();
const sea = paint(TILE, { N: { value: null }, L: { value: HIGH } });
const puff = paint(PUFFS, { N: { value: null }, L: { value: HIGH }, id: { value: new T.Vector2() } });
const light = { value: new T.Vector3() };
const sky = paint(SKY, { N: { value: null }, L: light, seed: { value: 0 }, open: { value: 1 } });
const rays = paint(RAYS, { src: { value: null }, L: light });
let tile, puffs;
export const seaTile = (rich) => (tile ??= target(rich ? 2048 : 1024, rich ? 2048 : 1024));
export const puffSheet = (rich) => (puffs ??= target(rich ? 2048 : 1024, rich ? 1024 : 512, { wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping }));
export const skyPicture = (rich) => target(rich ? 4096 : 2048, rich ? 768 : 384, { generateMipmaps: false, minFilter: T.LinearFilter, wrapT: T.ClampToEdgeWrapping });

export function bakeSea(r) {
  if (!tile || !blank(r, tile)) return;
  quietly(r, () => {
    sea.uniforms.N.value = noiseTex(r);
    strips(r, sea, tile, 8);
    tile.done = true;
  });
}
export function bakePuffs(r) {
  if (!puffs || !blank(r, puffs)) return;
  quietly(r, () => {
    puff.uniforms.N.value = noiseTex(r);
    puffs.scissorTest = true;
    for (let i = 0; i < 8; i++) {
      puff.uniforms.id.value.set(i % 4, i >> 2);
      puffs.scissor.set(((i % 4) * puffs.width) / 4, ((i >> 2) * puffs.height) / 2, puffs.width / 4, puffs.height / 2);
      shoot(r, puff, puffs);
    }
    puffs.scissorTest = false;
    puffs.done = true;
  });
}
export function bakeSky(r, pic, dir, { seed = 0, open = 1 } = {}) {
  if (!blank(r, pic)) return;
  quietly(r, () => {
    const raw = target(pic.width, pic.height, { generateMipmaps: false, minFilter: T.LinearFilter, wrapT: T.ClampToEdgeWrapping });
    try {
      light.value.copy(dir);
      sky.uniforms.N.value = noiseTex(r);
      sky.uniforms.seed.value = seed;
      sky.uniforms.open.value = open;
      rays.uniforms.src.value = raw.texture;
      strips(r, sky, raw, 16);
      strips(r, rays, pic, 4);
      pic.done = true;
    } finally {
      rays.uniforms.src.value = null;
      raw.dispose();
    }
  });
}
