// Everything that is not ground: the painted sky, the sun or moon, the sea of cloud, and heaps of cumulus.
import { NOLIFT } from './lift.js';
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

// a bright sky is a good deal brighter than white paper
const col = (h, k = 1) => ({ value: new T.Color(h).multiplyScalar(k) });
export const GAIN = 1.45;

export function skyDome(pal, time) {
  const o = pal.orb,
    m = new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        n: { value: billowTex() },
        t: time,
        zen: col(pal.sky[0], pal.bright ? GAIN : 1),
        hor: col(pal.sky[1], pal.bright ? GAIN : 1),
        mid: col(pal.sky[2], pal.bright ? GAIN : 1),
        sun: col(pal.sun),
        lit: col(pal.cloud[0], pal.bright ? GAIN : 1),
        shade: col(pal.cloud[1], pal.bright ? GAIN : 1),
        dir: { value: new T.Vector3(...o.dir).normalize() },
        size: { value: o.size },
      },
      defines: o.moon ? { MOON: 1 } : pal.stars ? { STARS: 1 } : pal.bright ? { BRIGHT: 1 } : {},
      vertexShader: NOLIFT + 'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
      fragmentShader: `varying vec3 v; uniform sampler2D n; uniform float t,size; uniform vec3 zen,hor,mid,sun,lit,shade,dir;
      void main(){
        vec3 d=normalize(v); float h=d.y; vec3 c=mix(hor,mid,smoothstep(.02,.3,h)); c=mix(c,zen,smoothstep(.2,.8,h));
        vec3 X=normalize(cross(vec3(0.,1.,0.),dir)), Y=cross(dir,X); vec2 q=vec2(dot(d,X),dot(d,Y))/size; float r=length(q), f=step(0.,dot(d,dir)), near=max(dot(d,dir),0.);
        // warmth pooling round the light
        c+=sun*(pow(near,7.)*.16+pow(near,60.)*.22)*(1.-h*.6);
        // high streaks, thinner towards the zenith
        vec2 s=d.xz/(max(h,0.)+.22); vec4 a=textureLod(n,s*vec2(.16,.34)+vec2(t*.0011,0.),0.), b=textureLod(n,s*vec2(.37,.8)-vec2(t*.0017,.3),1.);
        float w=smoothstep(.42,.95,a.a*.75+b.a*.4)*smoothstep(.04,.24,h);
        #ifdef BRIGHT
          float ray;
        #endif
        #ifdef MOON
          vec2 u=q*.17; float e=textureLod(n,u+.12,2.5).r*.65+textureLod(n,u*2.3+.4,1.).r*.35;
          float disc=smoothstep(1.,.985,r)*f, limb=sqrt(max(0.,1.-r*r));
          vec3 mo=mix(vec3(.46,.3,.76),vec3(1.08,.96,1.12),smoothstep(.5,.78,e))*(.72+.32*limb)*(.8+.3*smoothstep(-.9,.7,dot(q,vec2(-.6,.7))));
          c=mix(c,mo,disc); c+=vec3(.75,.55,1.)*exp(-max(r-1.,0.)*4.)*.28*(1.-disc)*f;
          vec2 g=d.xz/(h+.35)*34.; vec2 id=floor(g); float k=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5); vec2 o=fract(g)-.5-.35*vec2(sin(k*40.),cos(k*70.));
          c+=vec3(1.3,1.2,1.6)*smoothstep(.09,.0,length(o))*step(.86,k)*smoothstep(.12,.4,h)*(1.-disc)*(.55+.45*sin(t*2.+k*60.));
          w*=.55*(1.-disc*.7);
        #else
          #ifdef STARS
            vec2 g=d.xz/(h+.35)*34.; vec2 id=floor(g); float k=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5); vec2 o=fract(g)-.5-.35*vec2(sin(k*40.),cos(k*70.));
            c+=vec3(1.3,1.25,1.4)*smoothstep(.09,.0,length(o))*step(.84,k)*smoothstep(.1,.36,h)*(.55+.45*sin(t*2.+k*60.));
          #endif
          #ifdef BRIGHT
            // a sun behind thin cloud, and the shafts that fan out from it
            ray=(.5+.5*sin(textureLod(n,q/max(r,.001)*.3+vec2(.13+t*.0004,.4),2.5).r*30.))*.7+(.5+.5*sin(textureLod(n,q/max(r,.001)*.5+vec2(.6,t*.0006),2.5).r*38.))*.3;
            c=mix(c,sun*2.2+.2,exp(-r*r*.7)*f*.85);
          #else
          // a brushed disc: hard core, two loose rings of pigment
          float br=(a.r-.4)*.12; c=mix(c,sun*vec3(1.5,1.42,1.3)+.25,smoothstep(2.35+br*4.,2.1,r)*f*.22); c=mix(c,sun*1.6+.2,smoothstep(1.55+br*3.,1.42,r)*f*.35); c=mix(c,sun*3.+.4,smoothstep(1.,.95,r)*f);
          #endif
        #endif
        c=mix(c,mix(shade,lit*1.08,.55+.45*near),w*.55);
        // cumulus standing on the horizon, two ranges deep
        float az=dot(d.xz,vec2(dir.z,-dir.x))/(length(d.xz)+.4)*2.; if(dot(d.xz,dir.xz)<0.) az=sign(az)*4.*length(d.xz)/(length(d.xz)+.4)-az;
        for(int i=0;i<2;i++){ float g=float(i); vec4 k=textureLod(n,vec2(az*(.55+g*.3)+g*.37+t*.0006*(1.+g),h*1.9+.08+g*.4),0.); float top=(.0+.15*textureLod(n,vec2(az*.21+g*.4+t*.0004,.3+g*.33),3.).r)*(1.15-g*.5)+(k.r-.45)*.09;
          #ifdef BRIGHT
            top=top*2.4+.02; // great white heaps, with blue in their shade
          #endif
         
          float m=smoothstep(top,top-.012,h); vec2 sl=k.gb*2.-1.; float l=smoothstep(-.35,.5,-sl.y*.4+(h/top-.55)*.9+(near-.6)*.5);
          
          #ifdef BRIGHT
            l=smoothstep(.2,1.25,l+(k.r-.5)*1.4); vec3 cc=mix(shade*.72,lit*.94,l); cc=mix(cc,hor,(.45-g*.3)*(1.-h/max(top,.01)*.8));
          #else
            vec3 cc=mix(mix(shade,hor,.35),lit*1.06,l); cc=mix(cc,hor,(.55-g*.32)*(1.-h/max(top,.01)*.55));
          #endif
          c=mix(c,cc,m*step(0.,h+.05)); }
        #ifdef BRIGHT
          // white cannot be lit any whiter, so it is the air between the shafts that is dimmed
          c*=mix(vec3(1.),mix(vec3(.52,.57,.62),vec3(1.2,1.05,.82),smoothstep(.25,.85,ray)),pow(near,2.)*smoothstep(1.,6.,r)*smoothstep(-.02,.12,h));
        #endif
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
      defines: { ...(pal.style && !pal.bright && { STORM: 1 }), ...(pal.stars && { STARS: 1 }) },
      uniforms: {
        n: { value: billowTex() },
        t: time,
        lit: col(pal.cloud[0], pal.bright ? GAIN : 1),
        shade: col(pal.cloud[1], pal.bright ? GAIN : 1),
        deep: col(pal.cloud[2], pal.bright ? GAIN : 1),
        hor: col(pal.sky[1], pal.bright ? GAIN : 1),
        I: { value: I },
        L: { value: L },
      },
      vertexShader: `${NOLIFT}varying vec3 w; varying float dk; uniform vec3 I[${n}]; uniform vec3 L;
      void main(){ w=(modelMatrix*vec4(position,1.)).xyz; w.xz+=cameraPosition.xz; dk=1.; vec2 s=w.xz+L.xz/L.y*24.; for(int i=0;i<${n};i++) dk*=1.-.62*smoothstep(I[i].z*1.35,I[i].z*.45,distance(s,I[i].xy)); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `varying vec3 w; varying float dk; uniform sampler2D n; uniform float t; uniform vec3 lit,shade,deep,hor,L;
      void main(){
        vec3 V=w-cameraPosition; float D=length(V); V/=D; vec2 par=V.xz/max(-V.y,.62), p=w.xz;
        #ifdef STORM
          #ifdef STARS
            #define PULL vec2(1.35,.92)
          #else
            #define PULL vec2(1.)
          #endif
          // one dark weather, dragged out by the wind; gold only where the sun gets under it, which is always up and to the right
          vec4 v=texture2D(n,p*.0037+t*vec2(.0007,.0003),2.5); vec4 a=texture2D(n,(p-par*(v.r-.5)*12.)*vec2(.0085,.0125)*PULL+t*vec2(.0014,.0004),2.6), b=texture2D(n,(p-par*(a.r-.5)*6.)*vec2(.019,.029)*PULL+t*vec2(.002,.0007),1.8);
          float H=v.r*.5+a.r*.36+b.r*.2; vec2 s2=(v.gb*2.-1.)*.9+(a.gb*2.-1.)*.8+(b.gb*2.-1.)*.4; float l=dot(s2,vec2(-.78,.62));
          float open=smoothstep(.35,1.05,dot(V.xz,vec2(.62,-.5))*1.1+.42*sin(p.x*.021+t*.02+sin(p.y*.017)*1.6)*sin(p.y*.019-1.)+.36);
          vec3 c=mix(deep*.75,shade*.8,smoothstep(.36,.82,H)); c=mix(c,mix(shade,lit*.9,open),smoothstep(-.1,.9,l)*(.2+.5*open));
          c=mix(c*.72,c,dk); c=mix(c,mix(shade,hor,.6),smoothstep(90.,330.,D)*.95);
          #ifdef STARS
            c=mix(c,mix(shade,hor,.35)*.85,.16+.3*smoothstep(50.,170.,D));
            // where the cloud parts there is only night under it
            { vec2 g=p*.42, id=floor(g); float k=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5); vec2 o=fract(g)-.5-.35*vec2(sin(k*40.),cos(k*70.)); float gap=smoothstep(.56,.34,H)*(1.-open*.7);
              c=mix(c,deep*.8,gap*.7); c+=vec3(1.1,1.05,1.25)*smoothstep(.1,.02,length(o))*step(.93,k)*gap*(.6+.4*sin(t*2.+k*60.)); }
          #endif
          gl_FragColor=vec4(c,1.);
        #else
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
        #endif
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
          lit: col(pal.cloud[0], pal.bright ? GAIN : 1),
          shade: col(pal.cloud[1], pal.bright ? GAIN : 1),
          sea: col(pal.sea, pal.bright ? GAIN : 1),
          hor: col(pal.sky[1], pal.bright ? GAIN : 1),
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
      s = (far ? R(13, 26) : R(4, 9)) * (pal.bright ? 1.25 : 1),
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

/* ---------- a storm below ---------- */
// Two soft banks of cloud on one sheet. RG: which way it slopes, B: how thick it is, A: finer tufts
let bank;
function bankTex() {
  if (bank) return bank;
  const W = 256,
    H = 128,
    R = rng(63),
    F = new Float32Array(W * H * 2),
    d = new Uint8Array(W * H * 2 * 4);
  for (let v = 0; v < 2; v++)
    for (let i = 0; i < 190; i++) {
      // big heaps low in the middle, wisps trailing off to the sides
      const u = R(-1, 1),
        r = lerp(24, 7, Math.abs(u)) * (i < 60 ? R(0.8, 1.2) : R(0.25, 0.7)),
        x = W / 2 + u * (W / 2 - r - 6),
        y = H * 0.66 - R(0, 1) * (1 - u * u) * H * 0.42 + R(-6, 9),
        k = i < 60 ? R(0.2, 0.4) : R(0.12, 0.34);
      for (let b = Math.max(0, Math.floor(y - r)); b < Math.min(H, y + r); b++)
        for (let a = Math.max(0, Math.floor(x - r * 1.5)); a < Math.min(W, x + r * 1.5); a++) {
          const q = 1 - ((a - x) / 1.5) ** 2 / (r * r) - (b - y) ** 2 / (r * r);
          if (q > 0) F[(b + v * H) * W + a] += q * k;
        }
    }
  const at = (x, y, v) => F[(Math.min(H - 1, Math.max(0, y)) + v * H) * W + Math.min(W - 1, Math.max(0, x))];
  for (let v = 0; v < 2; v++)
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = ((y + v * H) * W + x) * 4,
          byte = (q) => Math.max(0, Math.min(255, q));
        d[i] = byte(128 + (at(x + 3, y, v) - at(x - 3, y, v)) * 210);
        d[i + 1] = byte(128 + (at(x, y + 3, v) - at(x, y - 3, v)) * 210);
        d[i + 2] = byte(at(x, y, v) * 100);
        d[i + 3] = 255;
      }
  bank = new T.DataTexture(d, W, H * 2);
  bank.magFilter = T.LinearFilter;
  bank.minFilter = T.LinearMipmapLinearFilter;
  bank.generateMipmaps = true;
  bank.needsUpdate = true;
  return bank;
}
const lerp = (a, b, t) => a + (b - a) * t;
// Banks of cloud that drift between and under the islands, and shafts of light that fall through them
export function storm(pal, time, R, isles, rich) {
  const quads = (n, put, m, order) => {
      const g = new T.InstancedBufferGeometry(),
        q = new T.PlaneGeometry(1, 1),
        A = new Float32Array(n * 4),
        B = new Float32Array(n * 4),
        L = [];
      for (let i = 0; i < n; i++) L.push(put(i));
      L.sort((a, b) => a[0][2] - b[0][2]); // the camera looks north, so the furthest are drawn first
      L.forEach(([a, b], i) => (A.set(a, i * 4), B.set(b, i * 4)));
      g.index = q.index;
      g.setAttribute('position', q.attributes.position);
      g.setAttribute('uv', q.attributes.uv);
      g.setAttribute('at', new T.InstancedBufferAttribute(A, 4));
      g.setAttribute('look', new T.InstancedBufferAttribute(B, 4));
      g.instanceCount = n;
      const o = new T.Mesh(g, m);
      o.frustumCulled = false;
      o.renderOrder = order;
      return o;
    },
    spot = (gap, reach) => {
      for (let k = 0; ; k++) {
        const p = isles[(R() * isles.length) | 0],
          a = R(TAU),
          d = p.r + gap + R(reach),
          x = p.x + Math.sin(a) * d,
          z = p.z + Math.cos(a) * d;
        if (k > 30 || isles.every((q) => Math.hypot(q.x - x, q.z - z) > q.r + gap)) return [x, z];
      }
    },
    vertexShader = `attribute vec4 at,look; varying vec2 u; varying vec4 k; varying vec3 w; uniform float t;
      void main(){ u=uv; k=look; vec3 c=at.xyz; c.x+=sin(t*.05+look.x*40.)*2.5; vec4 p=viewMatrix*vec4(c,1.); vec2 q=position.xy*vec2(at.w,at.w*look.y); float s=sin(look.z), e=cos(look.z); p.xy+=mat2(e,s,-s,e)*q; w=c+vec3(q.x,q.y*.7,0.); gl_Position=projectionMatrix*p; }`,
    soft = (o) => new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, vertexShader, ...o }),
    banks = quads(
      rich ? 58 : 34,
      (i) => {
        const low = i % 3 > 0,
          s = low ? R(34, 62) : R(18, 30),
          [x, z] = spot(low ? 4 : 2 + s * 0.5, low ? 40 : 24);
        return [
          [x, low ? R(-27, -18) : R(-17, -9), z, s],
          [R(), R(0.4, 0.55), R(-0.1, 0.1), low ? R(0.7, 0.95) : R(0.3, 0.55)],
        ];
      },
      soft({
        uniforms: { n: { value: bankTex() }, t: time, lit: col(pal.cloud[0], pal.bright ? GAIN : 1), shade: col(pal.cloud[1], pal.bright ? GAIN : 1), deep: col(pal.cloud[2], pal.bright ? GAIN : 1) },
        fragmentShader: `varying vec2 u; varying vec4 k; varying vec3 w; uniform sampler2D n; uniform float t; uniform vec3 lit,shade,deep;
        void main(){ vec2 q=vec2(fract(k.x*7.)>.5?u.x:1.-u.x,(1.-u.y)*.5+step(.5,k.x)*.5); q.y=clamp(q.y,step(.5,k.x)*.5+.004,step(.5,k.x)*.5+.496); vec4 d=texture2D(n,q); vec2 s=(d.rg*2.-1.)*vec2(fract(k.x*7.)>.5?1.:-1.,1.);
          float a=smoothstep(.0,.75,d.b)*k.w; if(a<.004) discard;
          // the sun stands up and to the right: slopes that fall away from it are gold there and slate everywhere else
          vec3 V=normalize(w-cameraPosition); float open=smoothstep(.1,.95,dot(V.xz,vec2(.62,-.5))*1.15+.3*sin(w.x*.05+k.x*9.)+.3), l=dot(s,vec2(-.62,.78));
          vec3 c=mix(mix(deep,shade,.3),shade*1.05,smoothstep(-.8,.25,l)); c=mix(c,mix(shade*1.6,lit*1.15,open),smoothstep(-.05,.7,l)*(.4+.55*open)); c+=lit*open*(1.-smoothstep(.1,.6,d.b))*.16;
          gl_FragColor=vec4(c,a);
          #include <colorspace_fragment>
        }`,
      }),
      5.5,
    ),
    // and mist, pale as ivory, that wells up round the foot of every island
    rims = isles.flatMap((p) => Array.from({ length: Math.round(p.r * (rich ? 1.5 : 0.8)) }, () => p)),
    mist = quads(
      rims.length,
      (i) => {
        const p = rims[i],
          a = R(TAU),
          s = R(10, 19),
          d = p.r + 2 + R(11); // the side gardens reach further out than the floor does
        return [
          [p.x + Math.sin(a) * d, -1.9 - s * 0.24 - R(3), p.z + Math.cos(a) * d, s],
          [R(), R(0.42, 0.56), R(-0.08, 0.08), R(0.5, 0.85)],
        ];
      },
      soft({
        uniforms: { n: { value: bankTex() }, t: time, lit: { value: new T.Color(pal.fog).lerp(new T.Color(pal.sun), 0.35) }, shade: { value: new T.Color(pal.fog).lerp(new T.Color(pal.cloud[1]), 0.22) } },
        fragmentShader: `varying vec2 u; varying vec4 k; uniform sampler2D n; uniform float t; uniform vec3 lit,shade;
        void main(){ bool f=fract(k.x*7.)>.5; vec2 q=vec2(f?u.x:1.-u.x,(1.-u.y)*.5+step(.5,k.x)*.5); q.y=clamp(q.y,step(.5,k.x)*.5+.004,step(.5,k.x)*.5+.496); vec4 d=texture2D(n,q); vec2 s=(d.rg*2.-1.)*vec2(f?1.:-1.,1.);
          float a=smoothstep(.0,.9,d.b)*k.w*(.78+.22*sin(t*.23+k.x*30.)); if(a<.004) discard;
          gl_FragColor=vec4(mix(shade,lit*1.3,smoothstep(-.6,.6,dot(s,vec2(-.62,.78))+.15)),a);
          #include <colorspace_fragment>
        }`,
      }),
      5.6,
    ),
    beams = quads(
      rich ? 13 : 8,
      () => {
        const [x, z] = spot(7, 26);
        return [
          [x, R(-15, -7), z, R(34, 52)],
          [R(), R(0.12, 0.28), 0.92 + R(-0.03, 0.03), R(0.5, 1)],
        ];
      },
      soft({
        blending: T.AdditiveBlending,
        uniforms: { t: time, sun: { value: new T.Color(pal.cloud[0]).lerp(new T.Color(pal.sun), 0.4) } },
        fragmentShader: `varying vec2 u; varying vec4 k; varying vec3 w; uniform float t; uniform vec3 sun;
        void main(){ float y=u.y*2.-1., s=.78+.22*sin(u.y*13.+k.x*50.)*sin(u.y*6.+t*.13+k.x*20.); float a=(1.-y*y)*s*smoothstep(0.,.35,u.x)*smoothstep(1.,.55,u.x)*k.w*(.8+.2*sin(t*.3+k.x*30.)); gl_FragColor=vec4(sun*a*.2,1.);
          #include <colorspace_fragment>
        }`,
      }),
      7,
    );
  return [banks, mist, beams];
}
