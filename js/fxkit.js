// The brushes behind the effects: a few shared shaders, each drawn as one instanced batch that is refilled every frame.
import { T, DAY, Geo, TAU, rand, rng, tor, cone, cyl } from './gfx.js';
import { STOREYS, floorAt } from './lift.js';
const COL = '\n#include <colorspace_fragment>\n';
// reads the noise wound round a centre. Where the angle jumps from one end to the other the hardware thinks the picture is
// very far away and leaves a pale tick, so there the slope is taken half a turn on
const WOUND = `vec4 wound(vec2 u){ vec2 w=fract(u+.25), gx=dFdx(u), gy=dFdy(u), wx=dFdx(w), wy=dFdy(w); return textureGrad(N,u,mix(gx,wx,step(abs(wx),abs(gx))),mix(gy,wy,step(abs(wy),abs(gy)))); }
      `;

const colours = new Map();
export const tint = (c) => {
  if (c.isColor) return c;
  let k = colours.get(c);
  if (!k) colours.set(c, (k = new T.Color(c)));
  return k;
};

/* ---------- textures ---------- */
// r: cloudy noise, g: long streaks along x, b: edges of broken plates, a: stars. Tiles both ways.
// even: g has no direction to it, for ground and open water seen from every side
function noiseTexture(even) {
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
    s = even ? [grid(9, 9), grid(21, 21)] : [grid(3, 17), grid(6, 37)],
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
  const x = cv.getContext('2d', { willReadFrequently: true }),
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
export const EVEN = { value: noiseTexture(true) };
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
    this.m.userData.still = true; // each of its strokes finds its own floor
    scene.add(this.m);
  }
  slot() {
    return this.i < this.n ? this.i++ : -1;
  }
  end() {
    this.g.instanceCount = this.i;
    this.m.visible = this.i > 0; // an idle batch costs no draw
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
  M.compose(P.set(x, y + floorAt(x, z), z), Q.setFromEuler(E.set(tilt, yaw, roll)), S.set(sx, sy, sz)).toArray(a.array, i * 16);
};
const strip = (n, rows = 1) => {
  const g = new T.PlaneGeometry(1, 1, n, rows);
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
      `attribute mat4 iM; attribute vec4 iG,iY,iA,iB; varying vec2 v; flat varying vec4 A,B,k; varying vec2 fg;
      void main(){ float a=(position.x-.5)*iG.x, R=mix(iG.y,iG.z,position.y); vec4 w=iM*vec4(sin(a)*R,mix(iY.x,iY.y,position.y),cos(a)*R,1.);
        vec2 n=normalize((iM*vec4(sin(a),0.,cos(a),0.)).xz+1e-5), c=normalize(cameraPosition.xz-w.xz); fg=vec2(abs(dot(n,c)),position.y*(iY.y-iY.x)); // how squarely it faces you, and metres above its own foot
        v=position.xy; A=iA; B=iB; k=vec4(iG.w,iY.z,iY.w,iG.x); gl_Position=projectionMatrix*viewMatrix*w; }`,
      `varying vec2 v; flat varying vec4 A,B,k; varying vec2 fg; uniform sampler2D N; uniform float day;
      const vec3 gold=vec3(1.,.62,.2);
      void main(){ float fc=fg.x, m=k.x, t=k.y, al=0.; vec3 c=A.rgb, hot=mix(B.rgb,vec3(1.,.6,.3),.7);
        if(m<.5){ // a cut: pointed at the front, fat behind it, eaten away from the tail
          float u=k.z>0.?v.x:1.-v.x, h=(1.-pow(1.-min(t*2.3,1.),2.4))*1.04, s=h-u; if(s<0.) discard;
          float q=min(s/.86,1.), W=pow(min(min(s,min(1.02-u,u*1.2+.012))/.2,1.),.6)*pow(1.-q,.62)*.94, x=(v.y-1.+W)/max(W,.001); if(x<0.) discard;
          float n=texture2D(N,vec2(u*.75-t*.5+B.a,v.y*.8+B.a)).g, e=max(0.,t*1.75-.55)+q*.4-.12, r=n*.72+x*.34-e;
          float st=smoothstep(.5,.64,texture2D(N,vec2(u*.5+B.a,v.y*1.25)).g);
          c=mix(A.rgb,mix(A.rgb,B.rgb,.5),st*smoothstep(.15,.7,x)); c=mix(c,vec3(1.,.2,.04)*2.2,smoothstep(.66,.74,texture2D(N,vec2(u*.5+B.a,v.y*1.25)).g)*smoothstep(.3,.7,x)*(1.-q)); c=mix(c,B.rgb*1.2,smoothstep(.76,.88,x)*.8);
          c=mix(c,gold*1.7,smoothstep(.70,.735,x)*smoothstep(.79,.755,x)*(1.-q)); c=mix(c,hot*2.7,smoothstep(.88,.94,x)*(1.-q*.75));
          c=mix(B.rgb*2.,c,smoothstep(.0,.1,r)); al=smoothstep(.0,.035,r)*smoothstep(0.,.1,x+st*.1)*(.62+.38*smoothstep(.1,.6,x)); }
        else if(m<1.5){ // a shock front: hard outside, torn inside
          float n=texture2D(N,vec2(v.x*6.,v.y*.35-t*.25+B.a)).r, e=v.y*v.y*1.15-n*.62-t*.62+.12;
          float gap=texture2D(N,vec2(v.x*3.+B.a,B.a)).r, whole=smoothstep(t*.75+.12,t*.75+.26,gap), thin=mix(.8,.93,min(1.,t*1.6+(.6-gap)*.5)); // it thins as it goes, and breaks
          c=mix(A.rgb,B.rgb*1.5,smoothstep(.72,.95,v.y)); al=max(smoothstep(0.,.16,e)*.75,smoothstep(thin,thin+.05,v.y)*(1.-t))*smoothstep(1.,.965,v.y)*min(1.,(1.-t)*3.)*whole; }
        else if(m<2.5){ // a spin: two blades of ink that follow the sword around
          float s=fract(t-v.x), s2=fract(s+.5), arm=max(pow(1.-s,2.2)*smoothstep(0.,.13,s),.62*pow(1.-s2,3.)*smoothstep(0.,.13,s2));
          float n=texture2D(N,vec2(v.x*2.-t*2.,v.y*.9+B.a)).g, st=smoothstep(.42,.6,n), ed=smoothstep(.86,.95,v.y);
          float x=smoothstep(1.-arm*1.1,1.-arm*1.1+.3,v.y); c=mix(A.rgb,B.rgb*.8,st*.4*arm); c=mix(c,vec3(1.,.2,.04)*2.6,smoothstep(.6,.68,n)*smoothstep(.25,.7,arm)*x); c=mix(c,hot*2.4,ed*smoothstep(.45,1.,arm)); c=mix(c,B.rgb*1.2,ed*(1.-smoothstep(.45,1.,arm)));
          al=max(x*mix(.68,1.,st)*smoothstep(.03,.3,arm), ed*.25*st)*smoothstep(1.,.985,v.y)*smoothstep(0.,.12,v.y); }
        else if(m<3.5){ // a shaft of light, soft at its sides
          float n=texture2D(N,vec2(v.y*.35-t*1.3+B.a,v.x*2.)).g, f=fc*fc; float core=smoothstep(.8,1.,fc);
          float th=texture2D(N,vec2(v.x*3.+B.a,v.y*.5-t*.4)).r; al=pow(max(1.-v.y,0.),1.25)*f*(.5+.75*smoothstep(.35,.7,n)); c=mix(A.rgb,B.rgb,core*.7*(1.-v.y)+.15); c*=1.+core*.9*(1.-v.y);
          al*=smoothstep(0.,1.1,fg.y+(th-.5)*.9); // it thins out before it meets the floor, so the end of it is never seen
          if(day>.5){ vec3 own=A.rgb/max(max(A.r,A.g),max(A.b,.01)); c=mix(own*.62,own*1.1+.08,core*core); al=min(1.,al*1.4); } } // against white, light needs its own colour, a shade deeper
        else if(m<4.5){ // a ring of pennants, the crowd on its feet
          float q=k.z, x=fract(v.x*q), tr=abs(x-.5)*2., y=v.y, cut=tr*.62; float d=y-cut;
          if(d<0.||tr>.93) discard; float n=texture2D(N,vec2(v.x*3.,y*.5+B.a)).r;
          float g=max(smoothstep(.13,.08,d),smoothstep(.9,.93,y)); g=max(g,smoothstep(.05,.02,abs(length(vec2((x-.5)*1.3,(y-.62)))-.13)));
          c=mix(A.rgb*(.7+.6*y),B.rgb*1.7,g); al=smoothstep(t-.12,t,n*.75+.25*y+(1.-t)*.4)*.94; }
        else if(m>5.5){ // a column of ink
          float sm, em; ${INKED('v.x', 'v.y', 't', 'B.a', 'fc').replace('float al=', 'al=').replace('vec3 c=', 'c=')} c=mix(c,A.rgb*1.6,sm); c=mix(c,B.rgb*3.,em); al*=smoothstep(.0,.75,fg.y+(n0-.5)*2.2); }
        else { // a flying crescent
          float w=sqrt(max(0.,sin(v.x*3.14159)))*.92, x=(v.y-1.+w)/max(w,.001); if(x<0.) discard;
          c=mix(A.rgb,B.rgb*1.3,smoothstep(.45,.8,x)); c=mix(c,hot*2.5,smoothstep(.82,.93,x)); al=smoothstep(0.,.25,x)*smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x); }
        al*=A.a; if(al<.012) discard; gl_FragColor=vec4(c,min(al,1.));${COL}}`,
      { uniforms: { N: NOISE, day: DAY } },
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

/* ---------- strokes: what a ruler leaves in the air and on the stone when a blow lands. One batch, laid out either around a centre or along a lane ---------- */
export const ARC = 0,
  CREST = 1,
  GUST = 2,
  LANCE = 3,
  BEAM = 4,
  CLAW = 5,
  BLAST = 6,
  SPLAT = 7,
  FROST = 8,
  ORB = 9,
  BOLT = 10,
  GROOVE = 11,
  MIRROR = 12;
export class Strokes extends Batch {
  constructor(scene) {
    super(
      scene,
      strip(48),
      [
        ['iM', 16],
        ['iG', 4],
        ['iY', 4],
        ['iA', 4],
        ['iB', 4],
      ],
      72,
      4,
      // iG: angle (or, below nought, the width of a lane), inner and outer radius (or where the lane starts and ends), mode. iY: foot, top, time, direction
      `attribute mat4 iM; attribute vec4 iG,iY,iA,iB; varying vec2 v; flat varying vec2 sz; flat varying vec4 A,B; flat varying vec3 k;
      void main(){ vec3 q; if(iG.x>0.){ float a=(position.x-.5)*iG.x, R=mix(iG.y,iG.z,position.y); q=vec3(sin(a)*R,mix(iY.x,iY.y,position.y),cos(a)*R); sz=vec2(iG.x,iG.z); }
        else { q=vec3((position.x-.5)*-iG.x,mix(iY.x,iY.y,position.y),mix(iG.y,iG.z,position.y)); sz=vec2(-iG.x,iG.z-iG.y); }
        v=position.xy; A=iA; B=iB; k=vec3(iG.w,iY.z,iY.w); gl_Position=projectionMatrix*viewMatrix*iM*vec4(q,1.); }`,
      `varying vec2 v; flat varying vec2 sz; flat varying vec4 A,B; flat varying vec3 k; uniform sampler2D N; uniform float day;
      ${WOUND}void main(){ float m=k.x, t=k.y, al=0., s=B.a; vec3 c=A.rgb;
        if(m<.5){ // a sweep: many thin edges chasing one bright one
          float u=k.z>0.?v.x:1.-v.x, h=(1.-pow(1.-min(t*2.5,1.),2.2))*1.06, d=h-u, V=v.y; if(d<0.) discard;
          if(abs(k.z)>1.5){ float f=fract(u*11.+V*1.3), i=floor(u*11.+V*1.3); V/=1.-(.1+.16*fract(sin(i*7.7)*91.3))*pow(f,2.2); if(abs(k.z)>2.5) V=v.y/(1.-.09*abs(sin(u*19.+s*6.))-.05*fract(sin(floor(u*19.+s*6.)*7.7)*91.)); if(V>1.) discard; } // a wing: each quill ends where it likes. Past 2.5 it is a hem on ribs
          float q=min(d/.95,1.), W=pow(min(min(d,min(1.03-u,u*1.15+.012))/.18,1.),.55)*(1.-q*.55), x=(V-1.+W)/max(W,.001); if(x<0.) discard;
          float st=texture2D(N,vec2(u*.32+s-t*.12,v.y*1.7+s)).g, th=smoothstep(.44,.66,st+x*.16), wear=st*.6+x*.5-q*.55-max(0.,t-.28)*1.35;
          float rim=smoothstep(.9,.955,x)*smoothstep(1.,.985,x), head=exp(-d*8.)*(1.-t);
          float band=smoothstep(.52,.72,x)*smoothstep(.9,.84,x), burn=1.45+1.3*smoothstep(.2,.05,t); al=max(max(max(th*x*.95,band*.9),smoothstep(.1,.75,x)*.42),max(rim,head*.6*x))*smoothstep(-.08,.1,wear+rim*.12); c=mix(A.rgb,B.rgb,(th*x*x*.6+head*.45)*(1.-band*.75)); c=mix(c,B.rgb*burn,max(rim*(1.-q*.6),head*head*x));
          if(abs(k.z)>2.5){ float g=abs(sin(u*19.+s*6.)), rib=smoothstep(.16,.04,g)*smoothstep(.05,.3,x); c=c*(.6+.7*g); al=max(al,.9*smoothstep(.1,.5,x)*(1.-.35*q)*smoothstep(-.05,.1,wear+.25)); c=mix(c,vec3(1.,.72,.3)*1.3,rib*.85*(1.-t)); } }
        else if(m<1.5){ // something thrown up in a wall: water, light, earth. Torn along the top
          // the whole part of the seed says what it is made of: 0 water, 1 light, 2 stone and earth, 3 cloth and shadow
          float of=floor(s), z=floor(fract(s)*61.+.5)/61., /* stepped: a hash magnifies what interpolation does to a constant */ seam=6.*max(1.,floor(sz.y*.22+.5)), top, y;
          if(of<.5){ float X=v.x*floor(seam*2.6*(sz.x<6.2?sz.x*.16:1.)+.5), i=floor(X), f=fract(X)-.5, j=fract(sin(i*41.3+z*9.)*4375.5), wv=texture2D(N,vec2(v.x*seam*.3,t*.5+z)).r;
            // round tongues of it, each its own height, and what comes off the top of them
            float hump=sqrt(max(0.,1.-f*f*3.4)); top=.22+wv*.75+(.04+.3*j)*(hump-.45)+(texture2D(N,vec2(v.x*seam*1.3,t*.8+z)).g-.5)*.3; top=max(top,.12); y=v.y/top;
            float fall=texture2D(N,vec2(v.y*.3-t*.8+z,v.x*seam*.8)).g, drop=texture2D(N,vec2(v.x*seam*1.9,v.y*1.6-t*1.1+z)).g;
            if(y>1.){ al=smoothstep(.66,.7,drop)*smoothstep(1.7,1.15,y); if(al<.02) discard; c=mix(A.rgb*1.3,B.rgb*1.3,smoothstep(.7,.78,drop)); }
            else { float lip=smoothstep(.72+.2*fall,.99,y)*smoothstep(.36,.62,texture2D(N,vec2(v.x*seam*.9+z,v.y*.6-t*.5)).g); al=max((.38+.3*smoothstep(.35,.65,fall))*(1.-y*.25),max(lip*.95,smoothstep(.07,.0,v.y)*.7)); c=A.rgb*(.55+.85*y); c=mix(c,B.rgb*.85,smoothstep(.56,.7,fall)*.28); c=mix(c,B.rgb*1.35,lip); } }
          else if(of<1.5){ float j=texture2D(N,vec2(v.x*seam*1.1,z+t*.16)).g, j2=texture2D(N,vec2(v.x*seam*2.7,z+.5)).r; top=.25+smoothstep(.35,.75,j)*.8; y=v.y/top; if(y>1.) discard;
            float ray=smoothstep(.42,.66,j)*(.4+.6*smoothstep(.35,.65,j2)), up=1.-y, gp=texture2D(N,vec2(v.x*seam*.42+z,z*3.)).r, on=smoothstep(.3,.46,gp); al=max((.18+.82*ray)*pow(up,.8)*.95,smoothstep(.04+.3*gp,.02,v.y)*.85)*(.12+.88*on); c=mix(A.rgb*1.1,B.rgb*1.6,ray*(.25+.75*up)+smoothstep(.12,.0,v.y)*.5); }
          else if(of<2.5){ float cell=v.x*floor(seam*3.4*(sz.x<6.2?sz.x*.16:1.)+.5), i=floor(cell), f=fract(cell), h1=fract(sin(i*12.99+z*78.2)*43758.5), h2=fract(h1*37.7), n=texture2D(N,vec2(cell*.23+z,v.y*.5+z)).r; top=(.35+.65*h1)*(1.-smoothstep(.4,1.,t)); y=v.y/max(top,.01);
            float ridge=(h2-.5)*.5, tip=1.-.55*abs(f-.5-ridge*.6)-.2*h2, tooth=f-.5+ridge*(1.-y), W=.52*(1.-y*(.3+.3*h2))+(n-.5)*.12, fw=fwidth(cell)*1.5+.01, body=smoothstep(W+fw,W-fw,abs(tooth))*smoothstep(tip+.05,tip-.02,y); if(body<.02) discard;
            float lit=smoothstep(-fw,fw,tooth+(n-.5)*.2); al=.98*body; c=A.rgb*(.3+.55*y+.55*lit)*(.6+.8*n); c=mix(c,B.rgb,smoothstep(tip-.12,tip-.03,y)*.7*lit+smoothstep(.12,.0,v.y)*.25); }
          else if(of>4.5){ al=0.; for(int j=0;j<2;j++){ float g=float(j), cell=v.x*floor(seam*2.6*(sz.x<6.2?sz.x*.16:1.)+.5)+g*.5, i=floor(cell), f=fract(cell)-.5, h1=fract(sin(i*31.7+g*5.+z*9.)*4375.5); top=(.6+.4*h1)*(1.-g*.28); y=v.y/top; if(y>1.) continue; // two rows of petals, the near one shorter
              float W=.62*pow(sin(3.1416*pow(y*.94+.03,.7)),.6), fw=fwidth(cell)*1.5+.01, a=smoothstep(W+fw,W-fw,abs(f+(h1-.5)*.35*y)); if(a<.02) continue; float vein=texture2D(N,vec2(f*.5+h1,y*.12)).g; c=mix(c,mix(A.rgb*(.7+.5*y),B.rgb,smoothstep(.25,1.,y+(vein-.5)*.5))*(.85+.3*smoothstep(-.4,.4,f)),a); al=max(al,a*.96); }
            al*=smoothstep(t*1.4-.5,t*1.4-.4,texture2D(N,vec2(v.x*seam*.5,v.y*.4+z)).r); if(al<.02) discard; }
          else if(of>3.5){ float X=v.x*sz.x*sz.y*.21, u=k.z>0.?v.x:1.-v.x, n=texture2D(N,vec2(X*.9+z,v.y*.42-t*1.5)).g, n2=texture2D(N,vec2(X*2.3,v.y*.8-t*2.3+z)).r, tongue=texture2D(N,vec2(X*1.25+z,.3+t*.45)).r; // tongues, eaten from the top
            top=smoothstep(.32,.66,tongue)*.72+.28; y=v.y/top; float fire=1.12-y+(n-.5)*1.25+(n2-.5)*.55-max(0.,t-.45)*1.7; fire*=smoothstep(0.,.12,t*8.-u); if(y>1.25||fire<.06) discard;
            al=smoothstep(.06,.2,fire)*smoothstep(0.,.04,v.y+.02); c=mix(A.rgb,B.rgb*1.25,smoothstep(.14,.42,fire)); c=mix(c,vec3(1.9,1.25,.55),smoothstep(.55,.95,fire)); }
          else { float w=texture2D(N,vec2(v.x*seam*.22,z+t*.2)).r, w2=texture2D(N,vec2(v.x*seam*.71+z,.3)).g, fold=.5+.5*sin(v.x*seam*17.+w*21.+w2*13.+v.y*2.); top=.3+.75*smoothstep(.3,.7,w)*(.65+.35*w2)+.06*fold-.45*smoothstep(.63,.72,w2); y=v.y/max(top,.05); if(y>1.) discard;
            float hem=smoothstep(.86+.1*w2,.985,y)*smoothstep(.3,.6,w2+fold*.25), tear=texture2D(N,vec2(v.x*seam*.9,v.y*.6+z)).g; al=max((.58+.24*fold)*smoothstep(t*1.35-.5,t*1.35-.35,tear),hem*.95)*smoothstep(0.,.3,v.y); c=mix(A.rgb*(.4+.9*fold*y),B.rgb,hem*.9); c+=B.rgb*hem*.5; }
          if(sz.x<6.2) al*=smoothstep(0.,.03,v.x)*smoothstep(1.,.97,v.x); al*=min(1.,(1.-t)*2.6); }
        else if(m<2.5){ // air on the move, seen by what it carries
          float wob=texture2D(N,vec2(v.y*.5+s,v.x*sz.x*.4)).r-.5, l=texture2D(N,vec2(v.y*.95-t*1.3+s,(v.x*sz.x+wob*.55)*.5+s)).g*.7+texture2D(N,vec2(v.y*1.9-t*2.1,(v.x*sz.x+wob*.4)*1.1+s)).g*.3, f=.35+.7*(1.-exp(-t*11.))+t*.35, line=smoothstep(.5,.72,l), band=smoothstep(f+.02,f-.1,v.y)*smoothstep(f-1.05+t*.5,f-.45+t*.5,v.y), front=smoothstep(f-.2,f-.04,v.y)*(1.-smoothstep(.12,.5,t));
          al=(max(line*.72,front*(.42+.5*smoothstep(.42,.62,l)))+.2)*band*smoothstep(0.,.12,v.y)*smoothstep(1.,.93,v.y)*(1.-t*t); if(sz.x<6.2) al*=smoothstep(0.,.22,v.x+wob*.12)*smoothstep(1.,.78,v.x+wob*.12); c=mix(A.rgb,B.rgb*1.1,max(line*line*.8,front*.4)); }
        else if(m<3.5){ // a thrust: it is there and gone, and the air closes behind it in threads
          float h=1.-pow(1.-min(t*3.4,1.),2.), d=h-v.y; if(d<0.) discard; float x=v.x*2.-1., n=texture2D(N,vec2(v.y*sz.y*.055-t*.7+s,x*.42+s)).g;
          float w=pow(min(d/.4,1.),.85)*pow(1.-t,.55)*pow(min(1.,v.y*3.6),.7)*.96, e=abs(x+(n-.5)*.3)/max(w,.001), core=smoothstep(.15,.02,e)*smoothstep(.0,.25,d)*(1.-t);
          float th=smoothstep(1.,.55,e)*smoothstep(.46,.62,n+(1.-e)*.12); al=max(core,th*.92)*smoothstep(t*1.25-.45,t*1.25-.2,n); float edge=smoothstep(.9,.72,e)*smoothstep(.5,.68,e); c=mix(A.rgb*.8,B.rgb,th*(smoothstep(.55,.12,e)*.45+edge*.55)); c=mix(c,B.rgb*(1.1+.9*smoothstep(.22,.05,t)),core); }
        else if(m<4.5){ // light that stays open
          float x=abs(v.x*2.-1.), L=v.y*sz.y, n=texture2D(N,vec2(L*.07-t*2.1,v.x*.55+s)).g, n2=texture2D(N,vec2(L*.11-t*3.2,v.x*1.3+.4)).g, q=x+(n-.5)*.42;
          float core=smoothstep(.2,.02,q), sheath=smoothstep(.72,.24,q)*(.4+.6*n2), fil=smoothstep(.56,.68,n2)*smoothstep(1.,.55,x); al=max(core,max(sheath*.8,fil*.75))*smoothstep(0.,.9,L)*smoothstep(0.,1.6,sz.y-L);
          c=mix(A.rgb,B.rgb*1.5,sheath*.7+fil*.3); c=mix(c,mix(B.rgb,vec3(1.),.45)*2.3,core); al*=.92; }
        else if(m<5.5){ // three talons dragged through marble
          float i=floor(v.x*3.), x=fract(v.x*3.)*2.-1., y=(v.y-(abs(i-1.)*.09))/(1.-abs(i-1.)*.16); if(y<0.||y>1.) discard; float h=min(1.,t*9.); if(y>h) discard;
          float n=texture2D(N,vec2(y*.9+i*.37+s,x*.1)).r, w=pow(sin(3.1416*pow(y,.7)),.8)*(.38+n*.4), e=abs(x+(n-.5)*.5)/max(w,.001), heat=max(0.,1.-t*2.2);
          al=smoothstep(1.,.82,e)*min(1.,(1.-t)*3.); c=mix(A.rgb,B.rgb*(.5+2.*heat),smoothstep(.55,.95,e)*step(0.,x)*(.25+.75*heat)); c=mix(c,B.rgb*2.4*heat,smoothstep(.4,.0,e)*heat*heat); }
        else if(m<6.5){ // the print of an impact: everything points away from it
          vec2 p=v*2.-1.; float r=length(p), a=atan(p.x,p.y)/6.2832, g=1.-pow(1.-min(1.,t*3.2),3.); float ray=wound(vec2(r*.26-t*.22+s,a*2.)).g, ray2=wound(vec2(r*.5+s,a*5.)).g;
          float R=g*(.62+.38*smoothstep(.35,.65,ray)); al=smoothstep(R,R-.2,r)*smoothstep(.44,.62,ray2*.6+ray*.5+(1.-r)*.2-t*.22)*(1.-t); float hot=smoothstep(.62,.0,r)*pow(1.-t,3.);
          al=max(al*.82,hot*.85); c=mix(A.rgb,B.rgb,smoothstep(.55,.75,ray2)*.6*(1.-t)); c=mix(c,B.rgb*2.4,hot); }
        else if(m<7.5){ // something thick, spilt
          vec2 p=v*2.-1.; float r=length(p), a=atan(p.x,p.y), n=texture2D(N,p*.23+s).r, e=(.72+.07*sin(a*3.+s*19.)+.05*sin(a*7.+s*7.)+(n-.5)*.26)*(1.-pow(1.-min(1.,t*7.),3.)), h=smoothstep(e,e-.3,r), n3=texture2D(N,p*.61+s*1.7).g; al=smoothstep(e,e-.03,r)*mix(.95,.74,smoothstep(e-.05,e-.6,r))*min(1.,(1.-t)*3.);
          // thick at the lip, deep in the middle; the light only catches it here and there, and it slides
          vec2 g=normalize(p+1e-4)*(1.-h)+vec2(n-.5,texture2D(N,p*.23+s+.31).r-.5)*1.4; float deep=smoothstep(e,e-.75,r), sp=smoothstep(.72,1.05,dot(g,vec2(-.6,-.8)))*smoothstep(e-.02,e-.07,r)*smoothstep(.4,.62,n3);
          float lip=smoothstep(.014,.0,abs(r-e+.035))*smoothstep(.38,.66,n3), glint=smoothstep(.68,.8,texture2D(N,vec2(p.x*.9+p.y*.35+t*.18,p.y*.32-p.x*.1+s)).g)*smoothstep(e-.12,e-.3,r)*step(p.y+p.x*.5,.1);
          c=A.rgb*(1.15-.7*deep)*(.8+.4*n3); c=mix(c,B.rgb*1.7,clamp(sp*.5+lip*.45+glint*.28,0.,1.)); }
        else if(m<8.5){ // frost running through the paving
          vec2 q=(v-.5)*sz; float d=min(sz.x*.5-abs(q.x),sz.y*.5-abs(q.y)), n=texture2D(N,q*.085+s).r, b=texture2D(N,q*.21+s).b, b2=texture2D(N,q*.47+s).b, f=min(1.,t*7.)*length(sz)*.55; float in_=smoothstep(0.,.35,d-(n-.4)*.55)*smoothstep(f,f-1.2,length(q)); if(in_<=0.) discard;
          float vein=max(smoothstep(.14,.03,b),smoothstep(.12,.03,b2)*.55), sheet=.34+.4*smoothstep(.35,.7,n); al=max(vein,sheet)*in_*min(1.,(1.-t)*2.4)*.92; c=mix(A.rgb,B.rgb,sheet*.6); c=mix(c,B.rgb*(1.25+1.3*(1.-t)),vein); }
        else if(m>11.5){ // still water with the sky in it. t runs on; two rings leave the middle and are a long time going
          vec2 p=v*2.-1.; float r=length(p), n=texture2D(N,p*.3+vec2(t*.02,s)).r, e=.93+(n-.5)*.1, in_=smoothstep(e,e-.03,r); if(in_<=0.) discard; float w=0.;
          for(int i=0;i<2;i++){ float R=fract(t*.42+float(i)*.5); w+=smoothstep(.045,.0,abs(r-R*.95))*(1.-R)*smoothstep(0.,.12,R); }
          float st=texture2D(N,p*.33+s+w*.02).a+texture2D(N,p*.7+.4).a*.5, moon=smoothstep(.19,.17,length(p-vec2(-.34,-.3)+w*.03))*smoothstep(.12,.17,length(p-vec2(-.27,-.35)));
          c=mix(A.rgb,B.rgb*.35,smoothstep(.2,1.,r)*.55*n*2.)+vec3(.85,.78,1.)*st*st*1.8; c=mix(c,B.rgb*1.6,clamp(w*.8+moon,0.,1.)); c+=B.rgb*smoothstep(e-.07,e-.02,r)*.7; al=in_*.88; }
        else if(m>10.5){ // scored along its length: a ploughed row, or a sheet of threads. iY.w is how many
          vec2 q=v*vec2(1.,sz.y); float n=texture2D(N,vec2(q.y*.09+s,v.x*.5)).r, x=(v.x+(n-.5)*.17)*k.z, i=floor(x), f=abs(fract(x)-.5)*2., h1=fract(sin(i*17.3+s*9.)*4375.5), grow=min(1.,t*5.);
          float open_=smoothstep(grow+.02,grow-.05,v.y)*smoothstep(.12*h1,.12*h1+.09,v.y+(n-.5)*.08)*smoothstep(1.-.14*h1,.9-.14*h1,v.y+(n-.5)*.08), cut=smoothstep(.62,.25,f+(n-.5)*1.1+(h1-.5)*.3)*(.62+.3*n), lip=smoothstep(.55,.8,f)*smoothstep(1.,.86,f); float side=min(v.x,1.-v.x);
          al=max(cut*.92,lip*.75)*open_*smoothstep(0.,.05,side)*min(1.,(1.-t)*2.6); c=mix(A.rgb*(.5+n),B.rgb*(1.+.8*max(0.,1.-t*3.)),lip); }
        else if(m>9.5){ // lightning, one frame of it and then another
          float j=floor(t*3.), h=v.y, n=texture2D(N,vec2(h*.55+s+j*.37,s*3.+j*.21)).r-.5, n2=texture2D(N,vec2(h*2.1+j*.13,s+.6)).r-.5, x=(v.x-.5)*2.2-(n*1.5+n2*.45)*smoothstep(0.,.25,h); float core=smoothstep(.06,.015,abs(x)), halo=smoothstep(.5,0.,abs(x));
          al=max(core,halo*halo*.55)*smoothstep(1.,.8,h)*(1.-t*t); c=mix(A.rgb,B.rgb*2.8,core);
          if(day>.5){ c=mix(A.rgb*.8,A.rgb*A.rgb*.12,core); al*=mix(.7,1.,core); } } // a stroke of ink where light would not show
        else { // a black sun on a string: hung facing the camera
          vec2 p=v*2.-1.; float r=length(p), a=atan(p.y,p.x)/6.2832, D=.5, n=wound(vec2(a*3.,r*.2-t*.16)).r, ray=smoothstep(.46,.0,(r-D)/(.16+n*.7)), in_=smoothstep(D+.02,D-.02,r), rim=smoothstep(.09,.0,abs(r-D));
          float lit=smoothstep(.62,1.,dot(p/D,vec2(cos(s),sin(s)))*.8+r*.35)*in_; c=mix(B.rgb*1.2,A.rgb,in_); float cr=texture2D(N,p*.42+vec2(t*.03,.2)).r; c+=in_*B.rgb*(.05+.22*smoothstep(.48,.62,cr))*(1.-r*1.2); c=mix(c,B.rgb*2.3,max(rim*(.25+.6*smoothstep(-.4,.9,dot(p/max(r,.01),vec2(cos(s),sin(s))))),lit*(.6+.6*cr))); al=max(max(ray*ray*.7,rim),in_)*smoothstep(1.,.86,r); }
        al*=A.a; if(al<.012) discard;
        if(day>.5){ // on white ground whatever is pale is drawn a few shades deeper and richer, and everything covers more
          float top=max(max(c.r,max(c.g,c.b)),.001), pale=smoothstep(.12,.55,min(c.r,min(c.g,c.b))/top)*smoothstep(.3,.9,top); vec3 own=c/top; own=max(vec3(0.),mix(vec3(dot(own,vec3(.333))),own,1.8));
          c=mix(c,own*min(top,1.)*.5,pale); al=1.-(1.-min(al,1.))*(1.-min(al,1.)*.85); }
        gl_FragColor=vec4(c,min(al,1.));${COL}}`,
      { polygonOffset: true, polygonOffsetFactor: -3, uniforms: { N: NOISE, day: DAY } },
    );
  }
  // around x, y, z. arc in radians
  add(mode, x, y, z, yaw, arc, r0, r1, y0, y1, t, dir, A, al, B, seed = 0, tilt = 0, pitch = 0) {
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
  MOON = 8,
  GLOW = 9;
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
      `attribute mat4 iM; attribute vec4 iG,iA,iB; varying vec2 p,par; flat varying vec4 k,A,B; flat varying vec2 sz;
      void main(){ vec4 w=iM*vec4(position,1.); p=position.xz; k=iG; A=iA; B=iB; sz=vec2(length(iM[0].xyz),length(iM[2].xyz)); vec3 d=w.xyz-cameraPosition; par=w.xz-d.xz/min(d.y,-1.)*2.2;
        if(k.x>7.5&&k.x<8.5) w.xyz=cameraPosition+d*max(1.,min(1.+7./length(d),(cameraPosition.y-.12)/max(cameraPosition.y-w.y,.1))); // the moon is behind everybody, down to the floor: moved away along the line of sight, it looks the same
        gl_Position=projectionMatrix*viewMatrix*w; }`,
      `varying vec2 p,par; flat varying vec2 sz; flat varying vec4 k,A,B; uniform sampler2D N,K; uniform float day;
      const vec3 gold=vec3(1.,.66,.24);
      vec3 night(vec2 q,float g){ vec3 c=mix(vec3(.006,.003,.01),vec3(.05,.008,.055),smoothstep(.35,.8,g*texture2D(N,q*.05).r)); float s=texture2D(N,q*.17).a+texture2D(N,q*.31+.4).a*.6; return c+vec3(.9,.8,1.)*s*s*3.2; }
      float line(float d,float w){ float f=fwidth(d); return smoothstep(w+f,w,abs(d)); }
      ${WOUND}void main(){ float m=k.x, t=k.y, g=k.z, s=k.w, r=length(p), al=0.; vec3 c=A.rgb;
        if(m<.5){ // broken ground. g is how much it caves
          vec4 q=texture2D(K,p*.5+.5); float open=smoothstep(1.02,.9,r/min(1.,.25+t*22.)), pl=texture2D(N,p*.55+s).b, ed=smoothstep(.16,.05,pl);
          float bowl=g*smoothstep(.86,.2,r), lip=g*smoothstep(.12,.0,abs(r-.72+ed*.03)); al=max(q.r*.92,max(bowl*(.34+ed*.5),lip*ed*.6))*open;
          // the fire goes out from the ends inwards, through red to black; the far side of every crack catches the light
          float heat=max(0.,1.-t*1.7), near=clamp((heat*1.25-r*(1.35-heat*.6))*2.4,0.,1.), chip=max(0.,texture2D(K,p*.5+.5+vec2(.005,.008)).r-q.r)*open*(1.-g*.5);
          c=mix(A.rgb,mix(B.rgb*B.rgb*.9,B.rgb*(1.1+2.6*heat*heat),near),q.g*smoothstep(0.,.35,near)); c=mix(c,B.rgb*.5,bowl*(1.-ed)*.35*(1.-q.r)); al=mix(al,1.,q.g*near*open*.8);
          c=mix(c,vec3(.86,.82,.76),chip*.75*(1.-day)); al=max(al,chip*.42*(1.-day)); al*=min(1.,(1.-t)*3.); }
        else if(m<1.5){ // darkness poured out, turning slowly
          float a=atan(p.y,p.x)/6.2832, n=wound(vec2(a*2.,r*.35-t*.12)).r, e=.86+(n-.5)*.24, q=e-r; if(q<-.14) discard;
          // it is wound up round its middle: long threads of colour drawn into it, and far down a few stars
          float w=texture2D(N,vec2(r*.42+t*.05,a*3.+r*.9-t*.09)).g, w2=texture2D(N,vec2(r*.8-t*.04,a*5.+r*1.7-t*.16)).g, th=smoothstep(.52,.74,w)*.75+smoothstep(.6,.76,w2)*.45, lip=smoothstep(.1,.0,q), st=texture2D(N,par*.2+.13).a;
          al=smoothstep(0.,.022,q)*.985; c=mix(A.rgb*.55,B.rgb*.85,th*smoothstep(.12,.85,r)*.55); c+=vec3(.85,.78,1.)*st*st*1.3*smoothstep(.75,.2,r); c=mix(c,B.rgb*1.9,lip*lip*(.35+.65*smoothstep(.35,.62,n)));
          float run=smoothstep(-.14,0.,q)*(1.-al); c=mix(A.rgb,c,al); al=max(al,run*run*.5); }
        else if(m<2.5){ // a hole with the night in it
          float n=texture2D(N,p*.42+s).r, e=.78+(n-.5)*.5, q=e-r-max(0.,t-.45)*1.5+(n-.5)*max(0.,t-.3)*.8; 
          al=smoothstep(0.,.02,q); float rim=smoothstep(.1,.0,q); c=night(par+s*9.,1.); c=mix(c,B.rgb*(2.2-t*1.4),rim); c=mix(c,gold*1.8,smoothstep(.03,.0,q)*(1.-t)); float gl=smoothstep(-.22,0.,q)*(1.-al)*.4*(1.-t); c=mix(B.rgb,c,al); al=max(al*.97,gl); }
        else if(m<3.5){ // the eclipse
          float a=atan(p.y,p.x)/6.2832, D=.56, n=wound(vec2(a*4.,r*.12-t*.1)).r, ray=smoothstep(.42,.0,(r-D)/(.25+n*.75)); float in_=smoothstep(D+.012,D-.012,r);
          float ring=smoothstep(.055,.0,abs(r-D)); float bead=smoothstep(.2,0.,length(p-vec2(.40,-.40))); c=mix(B.rgb*1.1,gold*1.9,ring); c=mix(c,vec3(2.6,2.3,1.9),bead); al=max(ray*ray*.75,max(ring,bead)); c=mix(c,A.rgb,in_*(1.-ring*.6)*(1.-bead)); al=max(al,in_)*smoothstep(1.,.85,r); }
        else if(m<4.5){ // a rip in the sky
          float n=texture2D(N,vec2(p.x*.6+s,.2)).r-.5, n2=texture2D(N,vec2(p.x*2.+s,.7)).r-.5; float b=max(0.,1.-p.x*p.x), w=g*b*(1.-.3*abs(p.x))*.6, q=w-abs(p.y+(.16-n*.3)*g*b)+n2*.75*w; 
          al=smoothstep(0.,.02,q); c=night(p*vec2(5.,3.)+s*7.,1.3); float rim=smoothstep(.16,.0,q); c=mix(c,B.rgb*1.1,rim*rim); c=mix(c,vec3(2.4,.55,.13),smoothstep(.04,.008,q)*smoothstep(.35,.6,n+.55+.3*sin(p.x*17.+s*20.))); float gl=smoothstep(-.3*g,0.,q)*(1.-al)*step(.001,w); c=mix(B.rgb*1.2,c,al); al=max(al,gl*gl*.55*smoothstep(1.,.86,abs(p.x))*smoothstep(1.,.86,abs(p.y))); }
        else if(m<5.5){ // the moon seal: eight phases around a double ring
          float cs=cos(g),sn=sin(g); vec2 q=mat2(cs,-sn,sn,cs)*p; float a=atan(q.x,q.y), i=floor(a/.7854+.5), b=i*.7854; vec2 l=(mat2(cos(b),sin(b),-sin(b),cos(b))*q-vec2(0.,.76))/.092; float d=length(l);
          float ph=mod(i,8.)*.7854, x=cos(ph)*sqrt(max(0.,1.-l.y*l.y)), lit=step(d,1.)*(sin(ph+.001)>=0.?smoothstep(x-.12,x+.12,l.x):smoothstep(-x+.12,-x-.12,l.x)); if(mod(i,8.)<.5) lit=0.; 
          float ln=max(line(r-.975,.012),max(line(r-.60,.008),line(r-.915,.004))); ln=max(ln,line(d-1.,.1)); float tk=step(.93,r)*step(r,.965)*step(.8,cos(a*48.)); ln=max(ln,tk*.8); 
          float n=texture2D(N,p*.5+s).r, band=step(.6,r)*step(r,.975), er=smoothstep(t*1.3-.42,t*1.3-.3,n); float v=max(ln,lit); c=mix(A.rgb,B.rgb*(1.8-t),v); al=max(v,band*.5)*er*smoothstep(.995,.98,r); al=max(al,(1.-smoothstep(.0,.6,r))*.0); }
        else if(m<6.5){ // the line Earthsplitter opens, z runs along it
          float z=p.y*.5+.5, L=z*sz.y*2.; if(z>g) discard; float o=(texture2D(N,vec2(L*.09+s,.3)).r-.5)*.9+(abs(fract(L*.55+s)-.5)-.25)*.36, x=p.x-o, pl=texture2D(N,vec2(x*.34,L*.2)+s).b, w=((.34*pow(max(0.,1.-z),.4)+.04)*smoothstep(0.,.06,z)*(.75+texture2D(N,vec2(L*.31,s)).r*.7)+(pl-.3)*.1*(1.-z*.5))*min(1.,g*8.-z*8.);
          float d=abs(x)-w, deep=clamp(-d/max(w,.02),0.,1.), heat=pow(max(0.,1.-t*1.05),1.4);
          // looking down into it: broken walls, and at the bottom something that glows, crusts over and goes dark
          float wx=x+(par.x-par.y)*.02, m1=texture2D(N,vec2(L*.17+s,wx*.42+t*.22)).r, m2=texture2D(N,vec2(L*.46-t*.2,wx*.9+s)).r, melt=clamp((m1*.65+m2*.55-.6)*2.6+heat*1.35-.45,0.,1.)*smoothstep(.12,.62,deep), seam=smoothstep(.075,.0,abs(m1-.5+(m2-.5)*.45))*smoothstep(.15,.5,deep);
          float ember=max(melt*heat,seam*smoothstep(.0,.3,heat)*(.35+.65*heat));
          c=mix(A.rgb,vec3(.075,.05,.07),smoothstep(.5,.05,deep)*(.35+pl)); c=mix(c,B.rgb*1.5,smoothstep(.0,.3,ember)*.8); c=mix(c,vec3(1.5,.16,.05),smoothstep(.22,.5,ember)); c=mix(c,vec3(2.9,1.05,.26),smoothstep(.5,.85,ember));
          al=smoothstep(.025,-.02,d);
          // cracks run off it into the paving, and its light lies on the stone either side
          float run=smoothstep(.07,.02,pl)*smoothstep(.42,.03,d)*step(0.,d), gl=smoothstep(.55,0.,d)*heat*heat*.5; vec3 cg=mix(B.rgb*1.3,vec3(1.5,.3,.08),heat*.6);
          c=mix(mix(cg,A.rgb,run),c,al); al=max(al,max(run*.8,gl))*min(1.,(1.-t)*4.); }
        else if(m<7.5){ // the glow under a drop, g more rays for better things
          float a=atan(p.y,p.x), ray=pow(abs(cos(a*(g+1.)+t*.6)),7.)*smoothstep(1.,.25,r)*smoothstep(.2,.35,r); float ln=line(r-.34,.022)+line(r-.42,.008)*step(1.5,g); al=max(min(ln,1.),max(ray*.42*step(1.5,g),smoothstep(.36,.0,r)*.38)); c=mix(A.rgb,B.rgb*1.5,min(1.,ln)); if(day>.5){ c=A.rgb*mix(.85,.5,min(1.,ln)); al=min(1.,al*1.5); } }
        else if(m>8.5){ // light where it lands: brightest under the shaft, and thrown outwards in streaks
          if(r>1.) discard; float n=wound(vec2(atan(p.y,p.x)/6.2832*3.+s,r*.22-t*.3)).g, f=1.-r; al=f*f*(.45+.75*smoothstep(.38,.7,n)*smoothstep(.1,.45,r)); al=max(al,smoothstep(.42,.2,r)*.75); c=mix(A.rgb,B.rgb*1.3,smoothstep(.5,.1,r)*.8); if(day>.5){ c=A.rgb*mix(.7,1.05,smoothstep(.6,.1,r)); al=min(1.,al*1.3); } }
        else { // the full moon behind the sword
          float q=r/.79, z=sqrt(max(0.,1.-q*q)); vec2 u=p/(.55+.45*z); float n=texture2D(N,u*.33+.2).r, n2=texture2D(N,u*.9+.6).r, sea=smoothstep(.48,.58,n+(n2-.5)*.25), pit=texture2D(N,u*.55+.35).b, rim=smoothstep(.12,.06,abs(pit-.16))*smoothstep(.45,.6,n2);
          al=smoothstep(1.,.985,q); c=mix(vec3(1.02,.95,1.12),vec3(.5,.42,.78),sea*.8); c*=(.72+.42*z)*(.88+.3*n2); c+=rim*.16*(1.-sea); c=mix(c,B.rgb*.9+.25,smoothstep(.35,.0,z)*.5);
          float gl=smoothstep(1.,.78,r); c=mix(B.rgb,c,al); al=max(al,gl*gl*.6); }
        al*=A.a; if(al<.01) discard; if(day>.5&&(m<2.5||m==6.)) al=1.-pow(1.-min(al,1.),m<.5?1.7:2.8); // white ground is so bright that a twentieth of it turns ink to grey
        gl_FragColor=vec4(c,al);${COL}}`,
      { polygonOffset: true, polygonOffsetFactor: -1, uniforms: { N: NOISE, K: CRACK, day: DAY } },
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
    .setPosition(x, y + floorAt(x, z), z);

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
      `attribute vec4 iP,iS,iA,iB; varying vec2 p; flat varying vec4 A,B; flat varying vec2 k; void main(){ p=position.xy; A=iA; B=iB; k=iS.zw; vec4 m=viewMatrix*vec4(iP.xyz,1.); float c=cos(iP.w),s=sin(iP.w); vec2 q=position.xy*iS.xy; m.xy+=vec2(c*q.x-s*q.y,s*q.x+c*q.y); gl_Position=projectionMatrix*m; }`,
      `varying vec2 p; flat varying vec4 A,B; flat varying vec2 k; uniform sampler2D N;
      void main(){ float t=k.y, al, r=length(p); vec3 c;
        if(k.x<.5){ float x=p.x*.5+.5, w=pow(max(0.,1.-abs(p.x)),.8)*(1.-t*t)*step(x,min(1.,t*5.+.35)), d=(abs(p.y)+(texture2D(N,vec2(x*.8+t*.4,p.y*.12)).g-.5)*.7*(1.-x))/max(w,.001); al=smoothstep(1.,.8,d); c=mix(A.rgb,B.rgb*1.5,smoothstep(.98,.7,d)); c=mix(c,vec3(1.8),smoothstep(.62,.5,d)*smoothstep(.16,.34,d)); c=mix(c,A.rgb,smoothstep(.3,.12,d)*smoothstep(.95,.5,x)); }
        else if(k.x<1.5){ vec2 q=abs(p); float s=1.-t*.7, d=min(q.x*7.+q.y,q.y*7.+q.x)/s, e=(max(q.x,q.y)*1.5+min(q.x,q.y)*4.)/s*.9; d=min(d,(q.x+q.y)*2.1/s); float ring=smoothstep(.05,.02,abs(r-.3-t*.6))*(1.-t); al=max(smoothstep(1.,.88,d),ring); c=mix(A.rgb,B.rgb*1.4,smoothstep(.96,.78,d)); c=mix(c,vec3(1.9),smoothstep(.55,.32,d)); c=mix(c,B.rgb*1.4,ring*step(1.,d)); }
        else if(k.x<2.5){ float R=.78*(1.-pow(1.-min(t*3.,1.),3.)), n=texture2D(N,p*.4+.3).r; float d=R-r; vec2 o=vec2(.17,.12)*(1.-t); float lit=smoothstep(0.,.03,length(p-o)-R*.9); float er=smoothstep(t*1.4-.5,t*1.4-.38,n); al=smoothstep(0.,.02,d)*er*max(lit,1.-smoothstep(.08,.36,t)); c=mix(A.rgb,B.rgb*1.35,lit); }
        else { // heat: a small hard heart, and round it a glow with a torn edge that is gone before the heart is
          float n=texture2D(N,p*.36+A.r+t*.3).r, q=max(0.,1.-r*(1.+t*.5)-(n-.5)*.5*smoothstep(0.,.5,r)); al=q*q*(1.-t); float hot=smoothstep(.62-.25*(1.-t),.95,q); c=mix(A.rgb*(.7+.9*q),B.rgb*1.9,hot); al=max(al,hot*(1.-t)); }
        al*=A.a*(1.-t*t*t); if(al<.01) discard; gl_FragColor=vec4(c,al);${COL}}`,
      { depthTest: false },
    );
  }
  add(mode, x, y, z, rot, w, h, t, A, al, B) {
    const i = this.slot(),
      a = this.a;
    if (i < 0) return;
    put(a[0], i, x, y + floorAt(x, z), z, rot);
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
      // A single triangle running the length of a lane can cross the
      // camera plane. Keep depth precision near the stone on close views.
      // The longer axis follows the line, or the arc on a circular mark.
      strip(56, 4),
      [
        ['iT', 4],
        ['iD', 4],
        ['iA', 4],
        ['iB', 4],
      ],
      48,
      2,
      `attribute vec4 iT,iD,iA,iB; varying vec2 m; flat varying vec4 D,A,B; uniform sampler2D storeys; uniform vec4 box;
      // on a level with storeys a warning lies on the stairs as well
      float ground(vec2 p){ if(box.w<.5) return 0.; vec2 u=(p-box.xy)*box.z-.5; ivec2 n=textureSize(storeys,0)-2, i=clamp(ivec2(floor(u)),ivec2(0),n); vec2 f=clamp(u-vec2(i),0.,1.);
        return .03+mix(mix(texelFetch(storeys,i,0).r,texelFetch(storeys,i+ivec2(1,0),0).r,f.x),mix(texelFetch(storeys,i+ivec2(0,1),0).r,texelFetch(storeys,i+1,0).r,f.x),f.y); }
      void main(){ float e=.34; vec2 q; if(iB.x>.5) q=vec2((.5-position.y)*(iD.x+e*2.),mix(-e,iD.y+e,position.x)); else { float h=min(3.14159,iD.z+.6*step(iD.z,3.1)), a=(position.x-.5)*2.*h, R=position.y*(iD.x+e)/cos(h/56.); q=vec2(sin(a),cos(a))*R; }
        m=q; D=iD; A=iA; B=iB; float c=cos(iT.z),s=sin(iT.z); vec2 w=vec2(iT.x+q.x*c+q.y*s,iT.y-q.x*s+q.y*c); gl_Position=projectionMatrix*viewMatrix*vec4(w.x,iT.w+ground(w),w.y,1.); }`,
      `varying vec2 m; flat varying vec4 D,A,B; uniform sampler2D N; uniform float day;
      float bar(float d,float w,float f){ return smoothstep(w+f,w,abs(d)); }
      // a letter nobody can read: a stave, and two of six strokes. f: how wide a pixel is there
      float rune(vec2 q,float id,float f){ float h=fract(sin(id*78.233+1.7)*43758.5), g=fract(h*17.3), o=bar(q.x,.05,f)*step(abs(q.y),.42);
        float y=(h-.5)*.4; o=max(o,bar((q.y-y)-(g<.5?1.:-1.)*abs(q.x)*.9,.05,f)*step(abs(q.x),.3)); o=max(o,h<.4?bar(length(q-vec2(0.,.2))-.17,.045,f):h<.7?bar(q.y+.28,.045,f)*step(abs(q.x),.24):bar(abs(q.x)-.24,.04,f)*step(abs(q.y+.1),.28)); return o; }
      void main(){ float d,e,sz,s,r=length(m); // d: metres inside the edge, e: how far along the timer runs, s: metres along the edge
        if(B.x>.5){ float a=D.x*.5-abs(m.x), b=min(m.y,D.y-m.y); d=min(a,b); s=a<b?m.y:m.x; e=m.y; sz=D.y; } else { float an=atan(m.x,m.y); d=D.x-r; s=an*D.x; e=r; sz=D.x; if(B.z>0.){ d=min(d,r-B.z); e=D.x-r; sz=D.x-B.z; } if(D.z<3.1){ float q=D.z-abs(an), b=q<1.57?r*sin(q):r; if(b<d){ d=b; s=r; } } }
        if(d<-.32) discard;
        // crimson at heart, amber where it burns; a warning in another ink keeps to its own
        float foe=step(.6,A.r)*step(A.g,.2), k=D.w, late=smoothstep(.72,1.,k)*B.y, w=length(fwidth(m))*.75+.004, in_=smoothstep(-w,w,d), n=texture2D(N,m*.11+vec2(0.,-k*.35)).r;
        vec3 gold=mix(A.rgb*1.25+.06,vec3(1.,.5,.13),foe), deep=mix(A.rgb,vec3(.82,.03,.025),foe);
        float f=smoothstep(.22,-.22,e-k*sz), front=exp(-abs(e-k*sz)*7.)*B.y*in_, chev=B.x>.5?smoothstep(.2,.0,abs(fract((m.y-abs(m.x)*.6)*.5-k*2.)-.5)-.08):0.;
        float wide=1.-.35*step(B.x,.5)*smoothstep(7.,15.,sz);
        // light lying on stone: strongest along the edge, thin and smoky in the middle, and it spills a little over
        float body=(.2+f*(.3+chev*.12))*(.72+.56*n)*wide+exp(-max(d,0.)*2.6)*.3; body*=in_; float spill=(1.-in_)*exp(min(d,.32)*11.)*.4;
        float thread=bar(d-.035,.022,w)*(.62+.38*late), inner=bar(d-.47,.012,w)*.42, cell=s/.4, rn=0.; if(d>.09&&d<.42&&sz>1.59) rn=rune(vec2(fract(cell)-.5,(d-.255)/.3),floor(cell)+floor(D.x*7.+.01),w*2.9)*(.4+.4*f);
        vec3 c=mix(deep,gold,clamp(exp(-max(d,0.)*3.2)*.5+front*.8+spill,0.,1.)); float lines=max(thread,max(inner,rn)*in_); c=mix(c,gold*(1.15+.9*late),lines); c+=gold*front*.6;
        float al=max(max(body,spill),max(front*.72,lines*.9))+late*.1*in_;
        // violet that does not run is shelter: a piece of night, laid on the floor
        float safe=(1.-foe)*(1.-B.y)*step(A.g*1.4,A.b)*step(A.r,A.b*.9); if(safe>.5){ float q=1.-smoothstep(0.,.9,d), st=texture2D(N,m*.16).a+texture2D(N,m*.31+.4).a*.6; vec3 nt=mix(vec3(.018,.008,.05),A.rgb*.5,q*.6+n*.16)+vec3(.85,.78,1.)*st*st*2.2; vec3 lip=mix(A.rgb,vec3(.85,.72,1.),.55)*1.5; c=mix(nt,lip,max(lines,exp(-max(d,0.)*9.)*.5)); al=max(in_*.84,max(lines,spill));
          if(day>.5){ float rim=smoothstep(-.1-w,-.1+w,d)*(1.-in_); c=mix(c,A.rgb*.1,rim); al=max(al*in_,rim*.95); } }
        else if(day>.5){
          // on white ground light does not show. The shape is filled with solid ink, and a dark line runs round the outside of where it hurts
          vec3 pure=mix(pow(A.rgb,vec3(1.7))*.62,vec3(.7,.01,.018),foe), dark=mix(pure*.13,vec3(.1,.0,.006),foe);
          float rim=smoothstep(-.1-w,-.1+w,d)*(1.-in_), fill=in_*(mix(.36,.42,foe)+f*mix(.12,.28,foe)+chev*.1+exp(-max(d,0.)*2.6)*.3)*(.82+.36*n)*wide;
          c=mix(pure,mix(pure*1.5,vec3(1.,.3,.04),foe),front*.8); c=mix(c,mix(dark,vec3(1.,.8,.55),foe),max(inner,rn)*in_*.8); c=mix(c,dark,rim);
          al=max(max(fill,front*.7),max(rim*.95,lines*.9*in_))+late*.12*in_; }
        al*=A.a; if(al<.01) discard; gl_FragColor=vec4(c,min(al,.95));${COL}}`,
      { polygonOffset: true, polygonOffsetFactor: -2, uniforms: { N: NOISE, day: DAY, storeys: STOREYS.map, box: STOREYS.box } },
    );
  }
  // kind line{w,len} or fan{r,half}; timer 0 hides the running front (for things that already burn)
  add(line, x, z, yaw, y, a, len, half, k, c, al, timer, inner = 0) {
    const i = this.slot(),
      A = this.a;
    if (i < 0) return;
    put(A[0], i, x, z, yaw, y);
    put(A[1], i, a, len, half, k);
    putC(A[2], i, tint(c), al);
    put(A[3], i, line ? 1 : 0, timer, inner, 0);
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
