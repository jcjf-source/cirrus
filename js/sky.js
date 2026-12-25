// Everything that is not ground: the painted sky, the sun or moon, the sea of cloud, and heaps of cumulus.
import { T, TAU, rng } from './gfx.js';
import { unpack } from './mesh.js';
import cloudMesh from './mesh/cloud.js';

// One small tiling texture feeds every cloud. R: billow height, GB: its slope, A: long soft streaks.
let billow;
export function billowTex() {
  if (billow) return billow;
  const N = 256,
    H = new Float32Array(N * N),
    R = rng(21),
    wrap = (d) => d - Math.round(d);
  // domes packed side by side, big ones carrying smaller ones
  for (const [n, amp, r0] of [
    [5, 0.6, 0.2],
    [12, 0.26, 0.082],
    [27, 0.14, 0.036],
  ]) {
    const pts = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) pts.push([(i + R(0.1, 0.9)) / n, (j + R(0.1, 0.9)) / n, r0 * R(0.6, 1.15)]);
    const L = new Float32Array(N * N);
    for (const [px, py, r] of pts) {
      const w = Math.ceil(r * N),
        cx = Math.floor(px * N),
        cy = Math.floor(py * N);
      for (let y = -w; y <= w; y++)
        for (let x = -w; x <= w; x++) {
          const i = (cx + x + N) % N,
            j = (cy + y + N) % N,
            q = 1 - (wrap(i / N - px) ** 2 + wrap(j / N - py) ** 2) / (r * r);
          if (q > 0) L[j * N + i] = Math.max(L[j * N + i], Math.sqrt(q) * Math.min(1, r / r0));
        }
    }
    for (let i = 0; i < L.length; i++) H[i] += L[i] * amp * (n > 5 ? 0.35 + H[i] : 1);
  }
  let hi = 0;
  for (const h of H) if (h > hi) hi = h;
  const d = new Uint8Array(N * N * 4),
    ph = [R(TAU), R(TAU), R(TAU), R(TAU), R(TAU)];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x,
        at = (a, b) => H[((y + b + N) % N) * N + ((x + a + N) % N)] / hi,
        u = (x / N) * TAU,
        v = (y / N) * TAU,
        warp = Math.sin(u * 2 + ph[0]) * 0.8 + Math.sin(u + v + ph[1]) * 0.9;
      let s =
        Math.sin(v * 3 + warp + ph[2]) * 0.5 + Math.sin(v * 7 + warp * 2.3 + u + ph[3]) * 0.3 + Math.sin(v * 15 - warp * 3 + u * 2 + ph[4]) * 0.2;
      s = Math.max(0, s * 0.5 + 0.5) ** 1.6;
      d[i * 4] = at(0, 0) * 255;
      d[i * 4 + 1] = Math.max(0, Math.min(255, 128 + (at(2, 0) - at(-2, 0)) * 1000));
      d[i * 4 + 2] = Math.max(0, Math.min(255, 128 + (at(0, 2) - at(0, -2)) * 1000));
      d[i * 4 + 3] = s * 255;
    }
  const t = (billow = new T.DataTexture(d, N, N));
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

const col = (h) => ({ value: new T.Color(h) });

export function skyDome(pal, time) {
  const o = pal.orb,
    m = new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        n: { value: billowTex() },
        t: time,
        zen: col(pal.sky[0]),
        hor: col(pal.sky[1]),
        mid: col(pal.sky[2]),
        sun: col(pal.sun),
        lit: col(pal.cloud[0]),
        shade: col(pal.cloud[1]),
        dir: { value: new T.Vector3(...o.dir).normalize() },
        size: { value: o.size },
      },
      defines: o.moon ? { MOON: 1 } : {},
      vertexShader: 'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
      fragmentShader: `varying vec3 v; uniform sampler2D n; uniform float t,size; uniform vec3 zen,hor,mid,sun,lit,shade,dir;
      void main(){
        vec3 d=normalize(v); float h=d.y; vec3 c=mix(hor,mid,smoothstep(.02,.3,h)); c=mix(c,zen,smoothstep(.2,.8,h));
        vec3 X=normalize(cross(vec3(0.,1.,0.),dir)), Y=cross(dir,X); vec2 q=vec2(dot(d,X),dot(d,Y))/size; float r=length(q), f=step(0.,dot(d,dir)), near=max(dot(d,dir),0.);
        // warmth pooling round the light
        c+=sun*(pow(near,7.)*.16+pow(near,60.)*.22)*(1.-h*.6);
        // high streaks, thinner towards the zenith
        vec2 s=d.xz/(max(h,0.)+.22); vec4 a=textureLod(n,s*vec2(.16,.34)+vec2(t*.0011,0.),0.), b=textureLod(n,s*vec2(.37,.8)-vec2(t*.0017,.3),1.);
        float w=smoothstep(.42,.95,a.a*.75+b.a*.4)*smoothstep(.04,.24,h);
        #ifdef MOON
          vec2 u=q*.17; float e=textureLod(n,u+.12,2.5).r*.65+textureLod(n,u*2.3+.4,1.).r*.35;
          float disc=smoothstep(1.,.985,r)*f, limb=sqrt(max(0.,1.-r*r));
          vec3 mo=mix(vec3(.46,.3,.76),vec3(1.08,.96,1.12),smoothstep(.5,.78,e))*(.72+.32*limb)*(.8+.3*smoothstep(-.9,.7,dot(q,vec2(-.6,.7))));
          c=mix(c,mo,disc); c+=vec3(.75,.55,1.)*exp(-max(r-1.,0.)*4.)*.28*(1.-disc)*f;
          vec2 g=d.xz/(h+.35)*34.; vec2 id=floor(g); float k=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5); vec2 o=fract(g)-.5-.35*vec2(sin(k*40.),cos(k*70.));
          c+=vec3(1.3,1.2,1.6)*smoothstep(.09,.0,length(o))*step(.86,k)*smoothstep(.12,.4,h)*(1.-disc)*(.55+.45*sin(t*2.+k*60.));
          w*=.55*(1.-disc*.7);
        #else
          // a brushed disc: hard core, two loose rings of pigment
          float br=(a.r-.4)*.12; c=mix(c,sun*vec3(1.5,1.42,1.3)+.25,smoothstep(2.35+br*4.,2.1,r)*f*.22); c=mix(c,sun*1.6+.2,smoothstep(1.55+br*3.,1.42,r)*f*.35); c=mix(c,sun*3.+.4,smoothstep(1.,.95,r)*f);
        #endif
        c=mix(c,mix(shade,lit*1.08,.55+.45*near),w*.55);
        // cumulus standing on the horizon, two ranges deep
        float az=dot(d.xz,vec2(dir.z,-dir.x))/(length(d.xz)+.4)*2.; if(dot(d.xz,dir.xz)<0.) az=3.-az;
        for(int i=0;i<2;i++){ float g=float(i); vec4 k=textureLod(n,vec2(az*(.55+g*.3)+g*.37+t*.0006*(1.+g),h*1.9+.08+g*.4),0.); float top=(.0+.15*textureLod(n,vec2(az*.21+g*.4+t*.0004,.3+g*.33),3.).r)*(1.15-g*.5)+(k.r-.45)*.09;
          float m=smoothstep(top,top-.012,h); vec2 sl=k.gb*2.-1.; float l=smoothstep(-.35,.5,-sl.y*.4+(h/top-.55)*.9+(near-.6)*.5);
          vec3 cc=mix(mix(shade,hor,.35),lit*1.06,l); cc=mix(cc,hor,(.55-g*.32)*(1.-h/max(top,.01)*.55)); c=mix(c,cc,m*step(0.,h+.05)); }
        c=mix(c,hor,smoothstep(.035,-.03,h));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
    }),
    d = new T.Mesh(new T.SphereGeometry(395, 32, 20), m);
  // drawn after the solid world, so nothing hidden is ever shaded
  d.renderOrder = 6;
  d.frustumCulled = false;
  return d;
}

// The sea of cloud: one opaque sheet that pretends to have height. The islands' shade is worked out per vertex.
export const SEA = -30;
export function cloudSea(pal, time, isles) {
  // always eight, so that every world shares one program; the spare ones cast their shade far away
  const n = 8,
    I = Array.from({ length: n }, (_, i) => (isles[i] ? new T.Vector3(isles[i].x, isles[i].z, isles[i].r) : new T.Vector3(9999, 9999, 1))),
    L = new T.Vector3(...pal.light.dir).normalize(),
    m = new T.ShaderMaterial({
      fog: false,
      uniforms: {
        n: { value: billowTex() },
        t: time,
        lit: col(pal.cloud[0]),
        shade: col(pal.cloud[1]),
        deep: col(pal.cloud[2]),
        hor: col(pal.sky[1]),
        I: { value: I },
        L: { value: L },
      },
      vertexShader: `varying vec3 w; varying float dk; uniform vec3 I[${n}]; uniform vec3 L;
      void main(){ w=(modelMatrix*vec4(position,1.)).xyz; w.xz+=cameraPosition.xz; dk=1.; vec2 s=w.xz+L.xz/L.y*24.; for(int i=0;i<${n};i++) dk*=1.-.62*smoothstep(I[i].z*1.35,I[i].z*.45,distance(s,I[i].xy)); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `varying vec3 w; varying float dk; uniform sampler2D n; uniform float t; uniform vec3 lit,shade,deep,hor,L;
      void main(){
        vec3 V=w-cameraPosition; float D=length(V); V/=D; vec2 par=V.xz/max(-V.y,.62), p=w.xz;
        // broad banks carry the smaller heaps; each lookup leans along the view by its height, which gives them bulk
        vec4 v=texture2D(n,p*.0052+t*vec2(.0011,.0005)); vec2 k=(p-par*(v.r-.6)*9.)*.0165+t*vec2(.0021,.0008); float h0=texture2D(n,k).r; vec4 a=texture2D(n,k-par*(h0-.7)*.05);
        float H=a.r*.75+(v.r-.7)*.9+.1;
        vec2 sl=(a.gb*2.-1.)+(v.gb*2.-1.)*.8; float l=dot(sl,-normalize(L.xz))*.62+(H-.55)*.9;
        float cl=.5+.5*sin(p.x*.05+t*.12+sin(p.y*.04)*1.7)*sin(p.y*.043-t*.07);
        // three flat washes with soft seams: the deep, the shaded flank, the lit crown
        vec3 c=mix(deep*(.75+.4*v.r),shade,smoothstep(.3,.56,H)); c=mix(c,lit*.94,smoothstep(-.12,.5,l)*smoothstep(.4,.62,H)); c+=lit*smoothstep(.45,.9,l)*.14;
        c*=mix(vec3(.76,.76,.92),vec3(1.),smoothstep(.1,.45,cl)); c=mix(c*mix(shade,deep,.4)*.95,c,dk);
        c=mix(c,hor,smoothstep(90.,360.,D)*.95);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
    }),
    g = new T.RingGeometry(1, 390, 48, 14).rotateX(-Math.PI / 2),
    P = g.attributes.position;
  // rings crowd towards the middle, where the shadows are
  for (let i = 0; i < P.count; i++) {
    const r = Math.hypot(P.getX(i), P.getZ(i)),
      q = (r / 390) ** 1.6 * (390 / r);
    P.setXYZ(i, P.getX(i) * q, 0, P.getZ(i) * q);
  }
  const s = new T.Mesh(g, m);
  s.position.y = SEA;
  s.renderOrder = 5;
  s.frustumCulled = false;
  return s;
}

export function cumulus(pal, R, B, isles, rich) {
  const n = rich ? 46 : 30,
    M = new T.Matrix4(),
    im = new T.InstancedMesh(
      unpack(cloudMesh.heap),
      new T.ShaderMaterial({
        fog: false,
        uniforms: {
          n: { value: billowTex() },
          lit: col(pal.cloud[0]),
          shade: col(pal.cloud[1]),
          sea: col(pal.sea),
          hor: col(pal.sky[1]),
          L: { value: new T.Vector3(...pal.light.dir).normalize() },
          G: { value: new T.Vector3(...pal.orb.dir).normalize() },
        },
        vertexShader: `varying vec3 N,w; varying float y,o; void main(){ vec4 p=instanceMatrix*vec4(position,1.); N=normalize((instanceMatrix*vec4(normal,0.)).xyz); w=(modelMatrix*p).xyz; y=position.y; o=color.r; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
        fragmentShader: `varying vec3 N,w; varying float y,o; uniform sampler2D n; uniform vec3 lit,shade,sea,hor,L,G; void main(){ vec3 V=cameraPosition-w; float D=length(V); V/=D; vec3 q=normalize(N); vec4 d=texture2D(n,vec2(w.x+w.z*.6,w.y*1.4-w.z*.7)*.05);
          float l=smoothstep(.1,.8,dot(q,L)*.5+.3+y*.16+(d.r-.65)*.75+(d.b-d.g)*.12)*smoothstep(.35,1.,o); vec3 c=mix(shade*.92,lit*1.06,l); c=mix(mix(shade,sea,.5),c,smoothstep(-.25,.5,y));
          c+=lit*pow(1.-max(dot(q,V),0.),3.)*(.12+.5*pow(max(dot(-V,G),0.),4.)); c=mix(c,hor,smoothstep(60.,330.,D)*.8); gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`,
        vertexColors: true,
      }),
      n,
    ),
    cx = (B.x0 + B.x1) / 2,
    cz = (B.z0 + B.z1) / 2,
    q = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0),
    v = new T.Vector3(),
    S = new T.Vector3();
  for (let i = 0, guard = 0; i < n && guard++ < 900;) {
    const far = i < n * 0.4,
      a = R(TAU),
      d = far ? R(120, 230) : R(24, 110),
      x = cx + Math.sin(a) * d,
      z = cz + Math.cos(a) * d * 1.2,
      s = far ? R(13, 26) : R(4, 9),
      y = far ? SEA + s * 0.1 : R(-25, -13);
    if (isles.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + s * 1.5 + 2)) continue;
    M.compose(v.set(x, y, z), q.setFromAxisAngle(up, R(-0.6, 0.6) + (R() < 0.5 ? Math.PI : 0)), S.set(s, s * R(0.6, 0.95), s));
    im.setMatrixAt(i++, M);
    im.count = i;
  }
  im.frustumCulled = false;
  im.renderOrder = 4;
  return im;
}
