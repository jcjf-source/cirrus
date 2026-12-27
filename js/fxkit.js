// The brushes behind the effects: a few shared shaders, each drawn as one instanced batch that is refilled every frame.
import { T, DAY, Geo, TAU, rand, rng, tor, cone, cyl } from './gfx.js';
const COL = '\n#include <colorspace_fragment>\n';

const colours = new Map();
export const tint = (c) => {
  if (c.isColor) return c;
  let k = colours.get(c);
  if (!k) colours.set(c, (k = new T.Color(c)));
  return k;
};

/* ---------- textures ---------- */
// r: cloudy noise, g: long streaks along x, b: edges of broken plates, a: stars. Tiles both ways.
function noiseTexture() {
  const N = 128,
    d = new Uint8Array(N * N * 4),
    R = rng(77);
  const grid = (w, h) => {
    const g = Array.from({ length: w * h }, () => R());
    return (x, y) => {
      x *= w;
      y *= h;
      const i = Math.floor(x),
        j = Math.floor(y),
        q = (t) => t * t * (3 - 2 * t),
        u = q(x - i),
        v = q(y - j),
        G = (a, b) => g[(((b % h) + h) % h) * w + (((a % w) + w) % w)];
      return (G(i, j) * (1 - u) + G(i + 1, j) * u) * (1 - v) + (G(i, j + 1) * (1 - u) + G(i + 1, j + 1) * u) * v;
    };
  };
  const f = [grid(5, 5), grid(11, 11), grid(23, 23)],
    s = [grid(3, 17), grid(6, 37)],
    M = 7,
    cell = Array.from({ length: M * M }, () => [R(), R()]);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = i / N,
        y = j / N,
        o = (j * N + i) * 4;
      d[o] = 255 * (f[0](x, y) * 0.5 + f[1](x, y) * 0.32 + f[2](x, y) * 0.18);
      d[o + 1] = 255 * (s[0](x, y) * 0.6 + s[1](x, y) * 0.4);
      let a = 9,
        b = 9;
      const cx = Math.floor(x * M),
        cy = Math.floor(y * M);
      for (let q = -1; q < 2; q++)
        for (let p = -1; p < 2; p++) {
          const c = cell[((cy + q + M) % M) * M + ((cx + p + M) % M)],
            e = Math.hypot(cx + p + c[0] - x * M, cy + q + c[1] - y * M);
          if (e < a) {
            b = a;
            a = e;
          } else if (e < b) b = e;
        }
      d[o + 2] = 255 * Math.min(1, b - a);
    }
  for (let k = 0; k < 46; k++) {
    const x = (R() * N) | 0,
      y = (R() * N) | 0,
      b = R() ** 2 * 0.75 + 0.25;
    for (let q = -2; q < 3; q++)
      for (let p = -2; p < 3; p++) {
        const o = (((y + q + N) % N) * N + ((x + p + N) % N)) * 4 + 3;
        d[o] = Math.max(d[o], 255 * b * Math.max(0, 1 - Math.hypot(p, q) / (1 + b * 1.2)));
      }
  }
  const t = new T.DataTexture(d, N, N);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}
// red: the crack, green: the light down inside it
function crackTexture() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const x = cv.getContext('2d'),
    R = rng(19),
    lines = [];
  for (let i = 0; i < 11; i++) {
    let a = (i / 11) * TAU + R(-0.2, 0.2),
      r = 3,
      X = 0,
      Y = 0;
    const L = R(70, 124),
      w = R(7, 14);
    while (r < L) {
      const nr = r + R(9, 22);
      a += R(-0.32, 0.32);
      const NX = Math.sin(a) * nr,
        NY = Math.cos(a) * nr,
        W = w * (1 - Math.min(0.96, nr / L));
      lines.push([X, Y, NX, NY, Math.max(1.2, W)]);
      if (R() < 0.5) lines.push([NX, NY, Math.sin(a + R(-0.8, 0.8)) * (nr + 20), Math.cos(a + 0.4) * (nr + 18), Math.max(1, W * 0.5)]);
      X = NX;
      Y = NY;
      r = nr;
    }
  }
  x.fillStyle = '#000';
  x.fillRect(0, 0, 256, 256);
  x.translate(128, 128);
  x.lineCap = 'round';
  for (const [c, k] of [
    ['#f00', 1],
    ['#ff0', 0.42],
  ]) {
    x.strokeStyle = c;
    for (const l of lines) {
      if (k < 1 && l[4] < 1.6) continue;
      x.lineWidth = l[4] * k;
      x.beginPath();
      x.moveTo(l[0], l[1]);
      x.lineTo(l[2], l[3]);
      x.stroke();
    }
  }
  const t = new T.CanvasTexture(cv);
  t.anisotropy = 4;
  return t;
}
export const NOISE = { value: noiseTexture() };
const CRACK = { value: crackTexture() };

// Ink smoke going up a column: u round it, y up it, f how squarely it faces you. Leaves c, al, sm (violet body) and em (ember seams)
export const INKED = (u, y, t, s, f) => `
  float n0=texture2D(N,vec2(${u}*2.+${s},${y}*.55-${t}*.5)).r, n1=texture2D(N,vec2(${u}*3.+${s}*2.+n0*.35,${y}*.9-${t}*.85)).g, body=n0*.6+n1*.5+smoothstep(.0,.75,${f})*.42-${y}*.62;
  float al=smoothstep(.42,.72,body)*smoothstep(0.,.35,${f})*smoothstep(1.,.7,${y})*.94, sm=smoothstep(.8,.45,body)*.55, em=smoothstep(.045,.0,abs(n1-.6-(n0-.5)*.2))*smoothstep(.42,.6,n0)*smoothstep(.95,.1,${y})*smoothstep(.3,.7,${f}); vec3 c=vec3(.012,.008,.014);`;

/* ---------- batches ---------- */
// attrs: [name, size]. Push writes one instance; nothing is allocated while playing.
class Batch {
  constructor(scene, base, attrs, n, order, vs, fs, o = {}) {
    const g = new T.InstancedBufferGeometry();
    g.index = base.index;
    g.setAttribute('position', base.attributes.position);
    this.a = attrs.map(([name, k]) => {
      const a = new T.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(T.DynamicDrawUsage);
      g.setAttribute(name, a);
      return a;
    });
    this.n = n;
    this.i = 0;
    g.instanceCount = 0;
    this.g = g;
    this.m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        uniforms: { N: NOISE, K: CRACK },
        vertexShader: vs,
        fragmentShader: fs,
        ...o,
      }),
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = order;
    scene.add(this.m);
  }
  slot() {
    return this.i < this.n ? this.i++ : -1;
  }
  end() {
    this.g.instanceCount = this.i;
    if (this.i)
      for (const a of this.a) {
        a.clearUpdateRanges();
        a.addUpdateRange(0, this.i * a.itemSize);
        a.needsUpdate = true;
      }
  }
}
const put = (a, i, x, y, z, w) => {
  const A = a.array;
  i *= 4;
  A[i] = x;
  A[i + 1] = y;
  A[i + 2] = z;
  A[i + 3] = w;
};
const putC = (a, i, c, w, k = 1) => put(a, i, c.r * k, c.g * k, c.b * k, w);
const E = new T.Euler(0, 0, 0, 'YXZ'),
  Q = new T.Quaternion(),
  P = new T.Vector3(),
  S = new T.Vector3(),
  M = new T.Matrix4();
const place = (a, i, x, y, z, yaw, tilt, roll, sx, sy, sz) => {
  M.compose(P.set(x, y, z), Q.setFromEuler(E.set(tilt, yaw, roll)), S.set(sx, sy, sz)).toArray(a.array, i * 16);
};
const strip = (n) => {
  const g = new T.PlaneGeometry(1, 1, n, 1);
  g.translate(0.5, 0.5, 0);
  return g;
};

/* ---------- sweeps: anything drawn around a centre. Slashes, rings, vortices, light shafts, banners ---------- */
export const SLASH = 0,
  RING = 1,
  VORTEX = 2,
  SHAFT = 3,
  BANNER = 4,
  CRESCENT = 5,
  SMOKE = 6;
export class Sweeps extends Batch {
  constructor(scene) {
    super(
      scene,
      strip(56),
      [
        ['iM', 16],
        ['iG', 4],
        ['iY', 4],
        ['iA', 4],
        ['iB', 4],
      ],
      72,
      5,
      `attribute mat4 iM; attribute vec4 iG,iY,iA,iB; varying vec2 v; varying vec4 A,B; varying vec4 k; varying float fc;
      void main(){ float a=(position.x-.5)*iG.x, R=mix(iG.y,iG.z,position.y); vec4 w=iM*vec4(sin(a)*R,mix(iY.x,iY.y,position.y),cos(a)*R,1.);
        vec2 n=normalize((iM*vec4(sin(a),0.,cos(a),0.)).xz+1e-5), c=normalize(cameraPosition.xz-w.xz); fc=abs(dot(n,c));
        v=position.xy; A=iA; B=iB; k=vec4(iG.w,iY.z,iY.w,iG.x); gl_Position=projectionMatrix*viewMatrix*w; }`,
      `varying vec2 v; varying vec4 A,B,k; varying float fc; uniform sampler2D N;
      const vec3 gold=vec3(1.,.62,.2);
      void main(){ float m=k.x, t=k.y, al=0.; vec3 c=A.rgb, hot=mix(B.rgb,vec3(1.,.6,.3),.7);
        if(m<.5){ // a cut: pointed at the front, fat behind it, eaten away from the tail
          float u=k.z>0.?v.x:1.-v.x, h=(1.-pow(1.-min(t*2.3,1.),2.4))*1.04, s=h-u; if(s<0.) discard;
          float q=min(s/.86,1.), W=pow(min(min(s,1.02-u)/.2,1.),.6)*pow(1.-q,.62)*.94, x=(v.y-1.+W)/max(W,.001); if(x<0.) discard;
          float n=texture2D(N,vec2(u*.75-t*.5+B.a,v.y*.8+B.a)).g, e=max(0.,t*1.75-.55)+q*.4-.12, r=n*.72+x*.34-e;
          float st=smoothstep(.5,.64,texture2D(N,vec2(u*.5+B.a,v.y*1.25)).g);
          c=mix(A.rgb,mix(A.rgb,B.rgb,.5),st*smoothstep(.15,.7,x)); c=mix(c,vec3(1.,.2,.04)*2.2,smoothstep(.66,.74,texture2D(N,vec2(u*.5+B.a,v.y*1.25)).g)*smoothstep(.3,.7,x)*(1.-q)); c=mix(c,B.rgb*1.2,smoothstep(.76,.88,x)*.8);
          c=mix(c,gold*1.7,smoothstep(.70,.735,x)*smoothstep(.79,.755,x)*(1.-q)); c=mix(c,hot*2.7,smoothstep(.88,.94,x)*(1.-q*.75));
          c=mix(B.rgb*2.,c,smoothstep(.0,.1,r)); al=smoothstep(.0,.035,r)*smoothstep(0.,.1,x+st*.1)*(.62+.38*smoothstep(.1,.6,x)); }
        else if(m<1.5){ // a shock front: hard outside, torn inside
          float n=texture2D(N,vec2(v.x*6.,v.y*.35-t*.25+B.a)).r, e=v.y*v.y*1.15-n*.62-t*.62+.12;
          c=mix(A.rgb,B.rgb*1.6,smoothstep(.72,.95,v.y)); al=max(smoothstep(0.,.16,e)*.75,smoothstep(.86,.93,v.y)*(1.-t))*smoothstep(1.,.965,v.y)*min(1.,(1.-t)*3.); }
        else if(m<2.5){ // a spin: two blades of ink that follow the sword around
          float s=fract(t-v.x), s2=fract(s+.5), arm=max(pow(1.-s,2.2)*smoothstep(0.,.13,s),.62*pow(1.-s2,3.)*smoothstep(0.,.13,s2));
          float n=texture2D(N,vec2(v.x*2.-t*2.,v.y*.9+B.a)).g, st=smoothstep(.42,.6,n), ed=smoothstep(.86,.95,v.y);
          float x=smoothstep(1.-arm*1.1,1.-arm*1.1+.3,v.y); c=mix(A.rgb,B.rgb*.8,st*.4*arm); c=mix(c,vec3(1.,.2,.04)*2.6,smoothstep(.6,.68,n)*smoothstep(.25,.7,arm)*x); c=mix(c,hot*2.4,ed*smoothstep(.45,1.,arm)); c=mix(c,B.rgb*1.2,ed*(1.-smoothstep(.45,1.,arm)));
          al=max(x*mix(.68,1.,st)*smoothstep(.03,.3,arm), ed*.25*st)*smoothstep(1.,.985,v.y)*smoothstep(0.,.12,v.y); }
        else if(m<3.5){ // a shaft of light, soft at its sides
          float n=texture2D(N,vec2(v.y*.35-t*1.3+B.a,v.x*2.)).g, f=fc*fc; float core=smoothstep(.8,1.,fc);
          al=pow(max(1.-v.y,0.),1.25)*f*(.5+.75*smoothstep(.35,.7,n)); c=mix(A.rgb,B.rgb,core*.7*(1.-v.y)+.15); c*=1.+core*.9*(1.-v.y); }
        else if(m<4.5){ // a ring of pennants, the crowd on its feet
          float q=k.z, x=fract(v.x*q), tr=abs(x-.5)*2., y=v.y, cut=tr*.62; float d=y-cut;
          if(d<0.||tr>.93) discard; float n=texture2D(N,vec2(v.x*3.,y*.5+B.a)).r;
          float g=max(smoothstep(.13,.08,d),smoothstep(.9,.93,y)); g=max(g,smoothstep(.05,.02,abs(length(vec2((x-.5)*1.3,(y-.62)))-.13)));
          c=mix(A.rgb*(.7+.6*y),B.rgb*1.7,g); al=smoothstep(t-.12,t,n*.75+.25*y+(1.-t)*.4)*.94; }
        else if(m>5.5){ // a column of ink
          float sm, em; ${INKED('v.x', 'v.y', 't', 'B.a', 'fc').replace('float al=', 'al=').replace('vec3 c=', 'c=')} c=mix(c,A.rgb*1.6,sm); c=mix(c,B.rgb*3.,em); }
        else { // a flying crescent
          float w=sqrt(max(0.,sin(v.x*3.14159)))*.92, x=(v.y-1.+w)/max(w,.001); if(x<0.) discard;
          c=mix(A.rgb,B.rgb*1.3,smoothstep(.45,.8,x)); c=mix(c,hot*2.5,smoothstep(.82,.93,x)); al=smoothstep(0.,.25,x)*smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x); }
        al*=A.a; if(al<.012) discard; gl_FragColor=vec4(c,min(al,1.));${COL}}`,
    );
  }
  // tilt leans the plane, seed varies the noise
  add(mode, x, y, z, yaw, tilt, arc, r0, r1, y0, y1, t, dir, A, al, B, seed = 0, pitch = 0) {
    const i = this.slot(),
      a = this.a;
    if (i < 0) return;
    place(a[0], i, x, y, z, yaw, pitch, tilt, 1, 1, 1);
    put(a[1], i, arc, r0, r1, mode);
    put(a[2], i, y0, y1, t, dir);
    putC(a[3], i, tint(A), al);
    putC(a[4], i, tint(B), seed);
  }
}

/* ---------- marks: painted on the ground, or hung in the sky ---------- */
export const CRACKS = 0,
  POOL = 1,
  STARS = 2,
  ECLIPSE = 3,
  TEAR = 4,
  SEAL = 5,
  RIFT = 6,
  HALO = 7,
  MOON = 8;
export class Marks extends Batch {
  constructor(scene) {
    super(
      scene,
      new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
      [
        ['iM', 16],
        ['iG', 4],
        ['iA', 4],
        ['iB', 4],
      ],
      96,
      1,
      `attribute mat4 iM; attribute vec4 iG,iA,iB; varying vec2 p,par; varying vec4 k,A,B; varying vec2 sz;
      void main(){ vec4 w=iM*vec4(position,1.); p=position.xz; k=iG; A=iA; B=iB; sz=vec2(length(iM[0].xyz),length(iM[2].xyz)); vec3 d=w.xyz-cameraPosition; par=w.xz-d.xz/min(d.y,-1.)*2.2; gl_Position=projectionMatrix*viewMatrix*w; }`,
      `varying vec2 p,par; varying vec2 sz; varying vec4 k,A,B; uniform sampler2D N,K;
      const vec3 gold=vec3(1.,.66,.24);
      vec3 night(vec2 q,float g){ vec3 c=mix(vec3(.006,.003,.01),vec3(.05,.008,.055),smoothstep(.35,.8,g*texture2D(N,q*.05).r)); float s=texture2D(N,q*.17).a+texture2D(N,q*.31+.4).a*.6; return c+vec3(.9,.8,1.)*s*s*3.2; }
      float line(float d,float w){ float f=fwidth(d); return smoothstep(w+f,w,abs(d)); }
      void main(){ float m=k.x, t=k.y, g=k.z, s=k.w, r=length(p), al=0.; vec3 c=A.rgb;
        if(m<.5){ // broken ground. g is how much it caves
          vec4 q=texture2D(K,p*.5+.5); float open=smoothstep(1.02,.9,r/min(1.,.25+t*22.)), pl=texture2D(N,p*.55+s).b, ed=smoothstep(.16,.05,pl);
          float bowl=g*smoothstep(.86,.2,r), lip=g*smoothstep(.12,.0,abs(r-.72+ed*.03)); al=max(q.r*.92,max(bowl*(.34+ed*.5),lip*ed*.6))*open;
          float heat=max(0.,1.-t*1.7); c=mix(A.rgb,B.rgb*(1.+3.*heat),q.g*heat); c=mix(c,B.rgb*.5,bowl*(1.-ed)*.35*(1.-q.r)); al=mix(al,1.,q.g*heat*open*.8); al*=min(1.,(1.-t)*3.); }
        else if(m<1.5){ // darkness poured out, turning slowly
          float a=atan(p.y,p.x), n=texture2D(N,vec2(a/6.2832*2.,r*.35-t*.12)).r, e=.9+(n-.5)*.16; float sw=sin(a*3.+t*2.6+7./(r+.35)); 
          float rim=smoothstep(e-.13,e-.03,r); al=smoothstep(e,e-.025,r)*mix(.9,.97,rim); c=mix(A.rgb,B.rgb,smoothstep(.55,1.,sw)*.4*r+rim*.9); c+=B.rgb*smoothstep(e-.045,e-.015,r)*1.4; c=mix(c,vec3(.01,.0,.03),smoothstep(.45,.1,r)); }
        else if(m<2.5){ // a hole with the night in it
          float n=texture2D(N,p*.42+s).r, e=.78+(n-.5)*.5, q=e-r-max(0.,t-.45)*1.5+(n-.5)*max(0.,t-.3)*.8; 
          al=smoothstep(0.,.02,q); float rim=smoothstep(.1,.0,q); c=night(par+s*9.,1.); c=mix(c,B.rgb*(2.2-t*1.4),rim); c=mix(c,gold*1.8,smoothstep(.03,.0,q)*(1.-t)); float gl=smoothstep(-.22,0.,q)*(1.-al)*.4*(1.-t); c=mix(B.rgb,c,al); al=max(al*.97,gl); }
        else if(m<3.5){ // the eclipse
          float a=atan(p.y,p.x)/6.2832, D=.56, n=texture2D(N,vec2(a*4.,r*.12-t*.1)).r, ray=smoothstep(.42,.0,(r-D)/(.25+n*.75)); float in_=smoothstep(D+.012,D-.012,r);
          float ring=smoothstep(.055,.0,abs(r-D)); float bead=smoothstep(.2,0.,length(p-vec2(.40,-.40))); c=mix(B.rgb*1.1,gold*1.9,ring); c=mix(c,vec3(2.6,2.3,1.9),bead); al=max(ray*ray*.75,max(ring,bead)); c=mix(c,A.rgb,in_*(1.-ring*.6)*(1.-bead)); al=max(al,in_)*smoothstep(1.,.85,r); }
        else if(m<4.5){ // a rip in the sky
          float n=texture2D(N,vec2(p.x*.6+s,.2)).r-.5, n2=texture2D(N,vec2(p.x*2.+s,.7)).r-.5; float b=max(0.,1.-p.x*p.x), w=g*b*(1.-.3*abs(p.x))*.6, q=w-abs(p.y+(.16-n*.3)*g*b)+n2*.75*w; 
          al=smoothstep(0.,.02,q); c=night(p*vec2(5.,3.)+s*7.,1.3); float rim=smoothstep(.16,.0,q); c=mix(c,B.rgb*1.1,rim*rim); c=mix(c,vec3(2.4,.55,.13),smoothstep(.04,.008,q)*smoothstep(.35,.6,n+.55+.3*sin(p.x*17.+s*20.))); float gl=smoothstep(-.3*g,0.,q)*(1.-al)*step(.001,w); c=mix(B.rgb*1.2,c,al); al=max(al,gl*gl*.55); }
        else if(m<5.5){ // the moon seal: eight phases around a double ring
          float cs=cos(g),sn=sin(g); vec2 q=mat2(cs,-sn,sn,cs)*p; float a=atan(q.x,q.y), i=floor(a/.7854+.5), b=i*.7854; vec2 l=(mat2(cos(b),sin(b),-sin(b),cos(b))*q-vec2(0.,.76))/.092; float d=length(l);
          float ph=mod(i,8.)*.7854, x=cos(ph)*sqrt(max(0.,1.-l.y*l.y)), lit=step(d,1.)*(sin(ph+.001)>=0.?smoothstep(x-.12,x+.12,l.x):smoothstep(-x+.12,-x-.12,l.x)); if(mod(i,8.)<.5) lit=0.; 
          float ln=max(line(r-.975,.012),max(line(r-.60,.008),line(r-.915,.004))); ln=max(ln,line(d-1.,.1)); float tk=step(.93,r)*step(r,.965)*step(.8,cos(a*48.)); ln=max(ln,tk*.8); 
          float n=texture2D(N,p*.5+s).r, band=step(.6,r)*step(r,.975), er=smoothstep(t*1.3-.42,t*1.3-.3,n); float v=max(ln,lit); c=mix(A.rgb,B.rgb*(1.8-t),v); al=max(v,band*.5)*er*smoothstep(.995,.98,r); al=max(al,(1.-smoothstep(.0,.6,r))*.0); }
        else if(m<6.5){ // the line Earthsplitter opens, z runs along it
          float z=p.y*.5+.5, L=z*sz.y*2.; float o=(texture2D(N,vec2(L*.09+s,.3)).r-.5)*.9+(abs(fract(L*.55+s)-.5)-.25)*.36; float w=(.34*pow(max(0.,1.-z),.4)+.04)*smoothstep(0.,.06,z)*(.75+texture2D(N,vec2(L*.31,s)).r*.7); float d=abs(p.x-o)-w*min(1.,g*8.-z*8.); if(z>g) discard;
          float heat=pow(max(0.,1.-t*1.15),1.5); al=smoothstep(.04,-.02,d); float core=smoothstep(-.02,-w*.7-.02,d); c=mix(A.rgb,B.rgb*3.4,core*heat); c=mix(c,vec3(3.2,1.,.28),core*core*heat*smoothstep(.45,.0,t)); float gl=smoothstep(.5,0.,d)*heat*.38; c=mix(B.rgb*1.2,c,al); al=max(al*min(1.,(1.-t)*4.),gl); }
        else if(m<7.5){ // the glow under a drop, g more rays for better things
          float a=atan(p.y,p.x), ray=pow(abs(cos(a*(g+1.)+t*.6)),7.)*smoothstep(1.,.25,r)*smoothstep(.2,.35,r); float ln=line(r-.34,.022)+line(r-.42,.008)*step(1.5,g); al=max(min(ln,1.),max(ray*.42*step(1.5,g),smoothstep(.36,.0,r)*.38)); c=mix(A.rgb,B.rgb*1.5,min(1.,ln)); }
        else { // the full moon behind the sword
          float n=texture2D(N,p*.35+.2).r, cr=smoothstep(.52,.6,n); al=smoothstep(.8,.785,r); c=mix(vec3(.88,.80,1.02),vec3(.56,.46,.84),cr); float gl=smoothstep(1.,.78,r); al=max(al,gl*gl*.6); c=mix(B.rgb,c,smoothstep(.8,.785,r)); }
        al*=A.a; if(al<.01) discard; gl_FragColor=vec4(c,al);${COL}}`,
      { polygonOffset: true, polygonOffsetFactor: -1 },
    );
  }
  // lean 0 lies flat; the play camera looks straight at a lean of about 0.67
  add(mode, x, y, z, yaw, sx, sz, t, g, s, A, al, B, lean = 0, roll = 0) {
    const i = this.slot(),
      a = this.a;
    if (i < 0) return;
    if (lean) {
      M.makeRotationY(roll);
      const m2 = place2(x, y, z, lean, sx, sz, M);
      m2.toArray(a[0].array, i * 16);
    } else place(a[0], i, x, y, z, yaw, 0, 0, sx, 1, sz);
    put(a[1], i, mode, t, g, s);
    putC(a[2], i, tint(A), al);
    putC(a[3], i, tint(B), 0);
  }
}
const M2 = new T.Matrix4(),
  M3 = new T.Matrix4();
const place2 = (x, y, z, lean, sx, sz, spin) =>
  M2.makeRotationX(lean)
    .multiply(spin)
    .multiply(M3.makeScale(sx, 1, sz))
    .setPosition(x, y, z);

/* ---------- flares: drawn facing you, over everything, for a few frames ---------- */
export const CUT = 0,
  BRILLIANT = 1,
  DEATH = 2,
  GLOWDOT = 3;
export class Flares extends Batch {
  constructor(scene) {
    super(
      scene,
      new T.PlaneGeometry(2, 2),
      [
        ['iP', 4],
        ['iS', 4],
        ['iA', 4],
        ['iB', 4],
      ],
      40,
      8,
      `attribute vec4 iP,iS,iA,iB; varying vec2 p; varying vec4 A,B; varying vec2 k; void main(){ p=position.xy; A=iA; B=iB; k=iS.zw; vec4 m=viewMatrix*vec4(iP.xyz,1.); float c=cos(iP.w),s=sin(iP.w); vec2 q=position.xy*iS.xy; m.xy+=vec2(c*q.x-s*q.y,s*q.x+c*q.y); gl_Position=projectionMatrix*m; }`,
      `varying vec2 p; varying vec4 A,B; varying vec2 k; uniform sampler2D N;
      void main(){ float t=k.y, al, r=length(p); vec3 c;
        if(k.x<.5){ float x=p.x*.5+.5, w=pow(max(0.,1.-abs(p.x)),.8)*(1.-t*t)*step(x,min(1.,t*5.+.35)), d=abs(p.y)/max(w,.001); al=smoothstep(1.,.86,d); c=mix(A.rgb,B.rgb*1.35,smoothstep(.9,.6,d)); c=mix(c,vec3(1.7),smoothstep(.5,.28,d)); }
        else if(k.x<1.5){ vec2 q=abs(p); float s=1.-t*.7, d=min(q.x*7.+q.y,q.y*7.+q.x)/s, e=(max(q.x,q.y)*1.5+min(q.x,q.y)*4.)/s*.9; d=min(d,(q.x+q.y)*2.1/s); float ring=smoothstep(.05,.02,abs(r-.3-t*.6))*(1.-t); al=max(smoothstep(1.,.88,d),ring); c=mix(A.rgb,B.rgb*1.4,smoothstep(.96,.78,d)); c=mix(c,vec3(1.9),smoothstep(.55,.32,d)); c=mix(c,B.rgb*1.4,ring*step(1.,d)); }
        else if(k.x<2.5){ float R=.78*(1.-pow(1.-min(t*3.,1.),3.)), n=texture2D(N,p*.4+.3).r; float d=R-r; vec2 o=vec2(.17,.12)*(1.-t); float lit=smoothstep(0.,.03,length(p-o)-R*.9); float er=smoothstep(t*1.4-.5,t*1.4-.38,n); al=smoothstep(0.,.02,d)*er*max(lit,1.-smoothstep(.08,.36,t)); c=mix(A.rgb,B.rgb*1.35,lit); }
        else { al=pow(max(0.,1.-r),2.)*(1.-t); c=mix(A.rgb,B.rgb,al); }
        al*=A.a*(1.-t*t*t); if(al<.01) discard; gl_FragColor=vec4(c,al);${COL}}`,
      { depthTest: false },
    );
  }
  add(mode, x, y, z, rot, w, h, t, A, al, B) {
    const i = this.slot(),
      a = this.a;
    if (i < 0) return;
    put(a[0], i, x, y, z, rot);
    put(a[1], i, w, h, mode, t);
    putC(a[2], i, tint(A), al);
    putC(a[3], i, tint(B), 0);
  }
}

/* ---------- warnings: light in the shape of the blow, feathered, with runes along it. The thin gold thread is exactly where it hurts ---------- */
export class Warnings extends Batch {
  constructor(scene) {
    super(
      scene,
      strip(56),
      [
        ['iT', 4],
        ['iD', 4],
        ['iA', 4],
        ['iB', 4],
      ],
      48,
      2,
      `attribute vec4 iT,iD,iA,iB; varying vec2 m; varying vec4 D,A; varying vec4 B;
      void main(){ float e=.34; vec2 q; if(iB.x>.5) q=vec2((position.x-.5)*(iD.x+e*2.),mix(-e,iD.y+e,position.y)); else { float h=min(3.14159,iD.z+.6*step(iD.z,3.1)), a=(position.x-.5)*2.*h, R=position.y*(iD.x+e)/cos(h/56.); q=vec2(sin(a),cos(a))*R; }
        m=q; D=iD; A=iA; B=iB; float c=cos(iT.z),s=sin(iT.z); gl_Position=projectionMatrix*viewMatrix*vec4(iT.x+q.x*c+q.y*s,iT.w,iT.y-q.x*s+q.y*c,1.); }`,
      `varying vec2 m; varying vec4 D,A,B; uniform sampler2D N; uniform float day;
      float bar(float d,float w){ float f=fwidth(d)+.004; return smoothstep(w+f,w,abs(d)); }
      // a letter nobody can read: a stave, and two of six strokes
      float rune(vec2 q,float id){ float h=fract(sin(id*78.233+1.7)*43758.5), g=fract(h*17.3), o=bar(q.x,.05)*step(abs(q.y),.42);
        float y=(h-.5)*.4; o=max(o,bar((q.y-y)-(g<.5?1.:-1.)*abs(q.x)*.9,.05)*step(abs(q.x),.3)); o=max(o,h<.4?bar(length(q-vec2(0.,.2))-.17,.045):h<.7?bar(q.y+.28,.045)*step(abs(q.x),.24):bar(abs(q.x)-.24,.04)*step(abs(q.y+.1),.28)); return o; }
      void main(){ float d,e,sz,s,r=length(m); // d: metres inside the edge, e: how far along the timer runs, s: metres along the edge
        if(B.x>.5){ float a=D.x*.5-abs(m.x), b=min(m.y,D.y-m.y); d=min(a,b); s=a<b?m.y:m.x; e=m.y; sz=D.y; } else { float an=atan(m.x,m.y); d=D.x-r; s=an*D.x; e=r; sz=D.x; if(D.z<3.1){ float q=D.z-abs(an), b=q<1.57?r*sin(q):r; if(b<d){ d=b; s=r; } } }
        if(d<-.32) discard;
        // crimson at heart, amber where it burns; a warning in another ink keeps to its own
        float foe=step(.6,A.r)*step(A.g,.2), k=D.w, late=smoothstep(.72,1.,k)*B.y, w=fwidth(d)+.004, in_=smoothstep(-w,w,d), n=texture2D(N,m*.11+vec2(0.,-k*.35)).r;
        vec3 gold=mix(A.rgb*1.25+.06,vec3(1.,.5,.13),foe), deep=mix(A.rgb,vec3(.82,.03,.025),foe);
        float f=smoothstep(.22,-.22,e-k*sz), front=exp(-abs(e-k*sz)*7.)*B.y*in_, chev=B.x>.5?smoothstep(.2,.0,abs(fract((m.y-abs(m.x)*.6)*.5-k*2.)-.5)-.08):0.;
        float wide=1.-.35*step(B.x,.5)*smoothstep(7.,15.,sz);
        // light lying on stone: strongest along the edge, thin and smoky in the middle, and it spills a little over
        float body=(.2+f*(.3+chev*.12))*(.72+.56*n)*wide+exp(-max(d,0.)*2.6)*.3; body*=in_; float spill=(1.-in_)*exp(d*11.)*.4;
        float thread=bar(d-.035,.022)*(.62+.38*late), inner=bar(d-.47,.012)*.42, cell=s/.4, rn=rune(vec2(fract(cell)-.5,(d-.255)/.3),floor(cell)+floor(D.x*7.))*step(.09,d)*step(d,.42)*step(1.6,sz)*(.4+.4*f);
        vec3 c=mix(deep,gold,clamp(exp(-max(d,0.)*3.2)*.5+front*.8+spill,0.,1.)); float lines=max(thread,max(inner,rn)*in_); c=mix(c,gold*(1.15+.9*late),lines); c+=gold*front*.6;
        float al=max(max(body,spill),max(front*.72,lines*.9))+late*.1*in_;
        if(day>.5){
          // on white ground light does not show. The shape is filled with solid ink, and a dark line runs round the outside of where it hurts
          vec3 pure=mix(pow(A.rgb,vec3(1.7))*.62,vec3(.7,.01,.018),foe), dark=mix(pure*.13,vec3(.1,.0,.006),foe);
          float rim=smoothstep(-.1-w,-.1+w,d)*(1.-in_), fill=in_*(mix(.36,.42,foe)+f*mix(.12,.28,foe)+chev*.1+exp(-max(d,0.)*2.6)*.3)*(.82+.36*n)*wide;
          c=mix(pure,mix(pure*1.5,vec3(1.,.3,.04),foe),front*.8); c=mix(c,mix(dark,vec3(1.,.8,.55),foe),max(inner,rn)*in_*.8); c=mix(c,dark,rim);
          al=max(max(fill,front*.7),max(rim*.95,lines*.9*in_))+late*.12*in_; }
        al*=A.a; if(al<.01) discard; gl_FragColor=vec4(c,min(al,.95));${COL}}`,
      { polygonOffset: true, polygonOffsetFactor: -2, uniforms: { N: NOISE, day: DAY } },
    );
  }
  // kind line{w,len} or fan{r,half}; timer 0 hides the running front (for things that already burn)
  add(line, x, z, yaw, y, a, len, half, k, c, al, timer) {
    const i = this.slot(),
      A = this.a;
    if (i < 0) return;
    put(A[0], i, x, z, yaw, y);
    put(A[1], i, a, len, half, k);
    putC(A[2], i, tint(c), al);
    put(A[3], i, line ? 1 : 0, timer, 0, 0);
  }
}

/* ---------- solid pieces ---------- */
// a cluster of broken black glass, and the light that shows along its seams
export function stoneGeos() {
  const R = rng(5),
    body = new Geo(),
    seam = [];
  const shard = (px, pz, r, h, lx, lz, n) => {
    const ring = (y, k, j) =>
        Array.from({ length: n }, (_, i) => {
          const a = ((i + R(-0.2, 0.2)) / n) * TAU,
            q = r * k * R(1 - j, 1 + j);
          return new T.Vector3(px + lx * y + Math.sin(a) * q, y, pz + lz * y + Math.cos(a) * q);
        }),
      a = ring(-0.25, 1, 0.1),
      b = ring(h * 0.45, 0.86, 0.22),
      c = ring(h * 0.8, 0.5, 0.2);
    c.forEach((v, i) => (v.y += Math.sin((i / n) * TAU) * h * 0.12));
    const tip = new T.Vector3(px + lx * h + r * 0.15, h, pz + lz * h),
      pos = [],
      tri = (...q) => q.forEach((v) => pos.push(v.x, v.y, v.z));
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      tri(a[i], a[j], b[i]);
      tri(a[j], b[j], b[i]);
      tri(b[i], b[j], c[i]);
      tri(b[j], c[j], c[i]);
      tri(c[i], c[j], tip);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    body.add(g, [0x08070a, 0x3a3338], { jitter: 1.1 });
    // seams: thin slivers standing just proud of two of the edges
    const mid = new T.Vector3(px, 0, pz);
    for (const i of [0, 1, 3]) {
      const o = (v, k, s) => {
          const d = v.clone().sub(mid).setY(0).normalize();
          return v
            .clone()
            .addScaledVector(d, 0.012)
            .add(new T.Vector3(d.z, 0, -d.x).multiplyScalar(s * k));
        },
        A = a[i],
        B = b[i],
        C = c[i];
      if (!A) continue;
      const w = r * 0.2;
      for (const [p, q, k0, k1] of [
        [A, B, w, w * 0.8],
        [B, C, w * 0.8, 0],
      ]) {
        const v = [o(p, k0, -1), o(p, k0, 1), o(q, k1, 1), o(q, k1, -1)];
        for (const t of [0, 1, 2, 0, 2, 3]) seam.push(v[t].x, v[t].y, v[t].z);
      }
    }
  };
  shard(0, 0, 0.36, 1.75, 0.1, 0.05, 5);
  shard(0.34, 0.12, 0.2, 0.95, 0.32, 0.1, 4);
  shard(-0.26, -0.2, 0.18, 0.7, -0.35, -0.2, 4);
  const s = new T.BufferGeometry();
  s.setAttribute('position', new T.Float32BufferAttribute(seam, 3));
  return [body.build(), s];
}
// a slab of ground that has been levered up, thick edge towards +z
export function slabGeo() {
  const s = new T.Shape();
  [
    [-0.62, 0],
    [-0.5, 0.62],
    [-0.1, 0.95],
    [0.42, 0.7],
    [0.66, 0.1],
    [0.2, -0.12],
  ].forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p)));
  s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: 0.26, bevelEnabled: false }).rotateX(-Math.PI / 2);
  return new Geo().add(g, [0x08070a, 0x352f34], { flat: true, jitter: 0.5 }).build();
}
export const linkGeo = () =>
  new Geo().add(new T.TorusGeometry(0.1, 0.034, 4, 8), [0x141216, 0x6b6460], { r: [0, 1.57, 0], s: [1, 1, 1.7], flat: true }).build();
export function hookGeo() {
  const g = new Geo().add(cyl(0.05, 0.08, 0.5, 6), [0x1a171c, 0x7d746e], { r: [1.57, 0, 0], p: [0, 0, -0.02], flat: true });
  g.add(tor(0.13, 0.035, 8), 0xf3cd84, { p: [0, 0, -0.28], r: [0, 1.57, 0] });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU;
    for (const [z, d, rx, l] of [
      [0.3, 0.17, 0.35, 0.34],
      [0.16, 0.37, -1.2, 0.46],
    ]) {
      const m = new T.Matrix4().makeRotationZ(a);
      g.merge(new Geo().add(cone(0.065, l, 4), [0x3b373c, 0xc9bfb6], { p: [0, d, z], r: [rx, 0, 0], flat: true }), m);
    }
  }
  return g.build();
}
export const splinterGeo = () => new T.TetrahedronGeometry(0.16).scale(0.8, 1.7, 0.6);
export const dash = () => new T.OctahedronGeometry(0.62).scale(1, 1, 1);
export const seed = () => rand(1);
