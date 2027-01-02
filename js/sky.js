// Everything that is not ground: the sky, the sun or moon, the sea of cloud, and the banks that drift between the islands.
// The clouds themselves are painted once, by js/cloudscape.js. Here they are only coloured, moved and laid over one another.
import { NOLIFT } from './lift.js';
import { T, TAU, rng, angDiff } from './gfx.js';
import { NOISE } from './fxkit.js';
import { PANO, HIGH, seaTile, puffSheet, skyPicture, bakeSea, bakePuffs, bakeSky } from './cloudscape.js';

// a bright sky is a good deal brighter than white paper
const col = (h, k = 1) => ({ value: new T.Color(h).multiplyScalar(k) });
export const GAIN = 1.45;
const orbOf = (pal) => new T.Vector3(...pal.orb.dir).normalize();
// what every sheet of cloud is coloured with
const paints = (pal) => {
  const k = pal.bright ? GAIN : 1;
  return { lit: col(pal.cloud[0], k), shade: col(pal.cloud[1], k), deep: col(pal.cloud[2], k), hor: col(pal.sky[1], k), sun: col(pal.sun), G: { value: orbOf(pal) } };
};
// billows: over a painted hall the clouds stand in heaps to the horizon, instead of one soft bank of mist
const misty = (pal) => pal.style === 'hall' && !pal.billows;
const flags = (pal) => ({ ...(pal.style && !pal.bright && { STORM: 1 }), ...(pal.style && pal.plain && !pal.billows && { NIGHT: 1 }), ...(pal.stars && { STARS: 1 }), ...(pal.milky && { MILKY: 1 }), ...(pal.bright && { BRIGHT: 1 }), ...(pal.orb.moon && { MOON: 1 }), ...(pal.thin && !pal.overcast && { DUSK: 1 }), ...(pal.overcast && { OVERCAST: 1 }) });
// Water, ink and clouds all fade into the same sunlit air as the dome.
export const AIR = `uniform vec3 hor,sun,G;
vec3 airAt(vec3 V){ float n=max(dot(V,G),0.), m=n*n; m*=m*m*n; return hor+sun*(m*.16+pow(n,60.)*.2); }`;
export function horizonLight(dome) {
  const { hor, sun, G } = dome.material.uniforms;
  return { hor, sun, G };
}
const PAINT = `${AIR}
uniform vec3 lit,shade,deep;
vec3 cloudAt(float S,float A){
  #ifdef BRIGHT
    S=S*S*(1.5-.5*S)*.95; A*=A; // white can only be seen against what is not quite white
  #elif defined(NIGHT)
    S=smoothstep(.1,1.35,S)*.54; A*=mix(.4,1.,A)*1.1; // dark in the body, and only what stands highest still catches the light
  #elif defined(STORM)
    A*=A*.95;
  #endif
  #ifdef MILKY
    S*=.72; A*=.8; // soft and grey, with no hard edge between what is lit and what is not
  #endif
  return mix(mix(deep,shade,A),lit*1.12,min(S,1.))+lit*max(S-1.,0.)*.8; }
// over the storm there is gold only where the sun gets under it, which is always up and to the right
float openAt(vec3 V,vec3 w,float t){
  #ifdef STORM
    return smoothstep(.05,1.05,dot(V.xz,vec2(.62,-.5))*1.05+.6*sin(w.x*.031+t*.02+sin(w.z*.023)*1.6)*sin(w.z*.029-1.)+
      #ifdef NIGHT
        .1
      #else
        .2
      #endif
    );
  #else
    return 1.;
  #endif
}
`;

export function skyDome(pal, time, rich) {
  const G = orbOf(pal),
    pic = skyPicture(rich),
    k = pal.bright ? GAIN : 1,
    m = new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { ...paints(pal), pic: { value: pic.texture }, ...((pal.milky || pal.overcast) && { N: NOISE }), ...(pal.orb.moon && { tile: { value: seaTile(rich).texture } }), t: time, zen: col(pal.sky[0], k), mid: col(pal.sky[2], k), size: { value: pal.orb.size } },
      // the painted halls have a quieter sky: half as many stars, smaller, over a greyer blue
      defines: { ...flags(pal), ...(pal.style === 'salt' && pal.overcast && { BRINE: 1 }), ...(pal.style === 'hall' ? { FEW: '.1', DIM: '.58', FINE: '.72', ...(misty(pal) && { HALL: 1 }) } : { FEW: '0.', DIM: '1.', FINE: '1.' }) },
      vertexShader: NOLIFT + 'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
      fragmentShader: `varying vec3 v; uniform sampler2D pic,tile,N; uniform float t,size; uniform vec3 zen,mid; ${PAINT}${PANO}
      #if defined(MOON) || defined(STARS)
        float cell(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
        vec3 stars(vec3 d){ vec2 g=d.xz/(max(d.y,0.)+.35)*34., id=floor(g); float k=cell(id); vec2 o=fract(g)-.5-.35*vec2(sin(k*40.),cos(k*70.)); return vec3(1.3,1.22,1.5)*smoothstep(.09,0.,length(o))*step(.85,k)*smoothstep(.05,.3,d.y)*(.55+.45*sin(t*2.+k*60.)); }
      #endif
      #ifdef OVERCAST
        // A lid of storm cloud over an open sea: torn rolls, dark underneath, and one pale strip along the horizon where the day gets in
        vec3 lid(vec3 d){ float h=max(d.y,0.); vec2 q=d.xz/(h+.24), w=vec2(t*.0009,t*.0003);
          float a=texture2D(N,q*.021+w+.31).r, b=texture2D(N,q*vec2(.052,.043)+w*1.7+a*.05).r, e=texture2D(N,q*.13+w*2.4+b*.05).r;
          float n=a*.5+b*.34+e*.16; vec3 c=mix(deep,shade,smoothstep(.34,.6,n)); c=mix(c,lit,smoothstep(.53,.76,n)*.7);
          // the rolls that hang out of it, painted
          vec2 u=panoOf(normalize(vec3(d.x,max(h*.8,.0),d.z))); u.x+=t*.0002; vec4 p=textureLod(pic,u,0.); float S=p.r*p.r*2., A=p.g*p.g;
          vec3 roll=mix(mix(deep,shade,A*1.1),lit,min(1.,S*.62)); c=mix(c,roll*(.86+.28*a),p.a*smoothstep(.62,.2,h)*.85);
          #ifdef BRINE
            // A ragged lower edge to the banks of cloud. The gap under
            // them dissolves into exactly the air reflected by the sea.
            float edge=.023+.046*smoothstep(.26,.68,b*.73+e*.27)+.032*(a-.5);
            vec3 air=airAt(d);
            c+=sun*pow(max(dot(d,G),0.),7.)*.12*smoothstep(.45,.65,n);
            float openSky=smoothstep(.0,edge,h);
            return mix(air,c,openSky*(1.-.23*exp(-h*18.)));
          #else
          float low=exp(-h*12.), way=.5+.5*dot(normalize(d.xz),normalize(G.xz)); c=mix(c,hor*(.82+.2*way),clamp(low*(1.05-.55*p.a)+.1*low,0.,1.));
          c+=sun*pow(max(dot(d,G),0.),7.)*.12*smoothstep(.45,.65,n); return mix(hor*(.84+.18*way),c,smoothstep(-.01,.045,d.y));
          #endif
        }
      #endif
      void main(){
        vec3 d=normalize(v); float h=d.y, near=max(dot(d,G),0.);
        #ifdef OVERCAST
          gl_FragColor=vec4(lid(d),1.);
          #include <colorspace_fragment>
          return;
        #endif
        // it drifts to and fro, so slowly that one only notices having looked away
        vec2 u=panoOf(d); u.x+=sin(t*.012)*.01; vec4 p=textureLod(pic,u,0.); float S=p.r*p.r*2., A=p.g*p.g;
        vec3 c=mix(hor,mid,smoothstep(.02,.3,h)); c=mix(c,zen,smoothstep(.2,.8,h));
        #ifdef DUSK
          // the last of the evening lies rose along the edge of the cloud, wider in some places than in others
          c=mix(c,vec3(.235,.135,.215),exp(-max(h-.02,0.)*(4.6+1.8*sin(d.x*3.1+d.z*2.3+.8)))*.8);
        #endif
        #ifndef MILKY
          c+=sun*(pow(near,7.)*.16+pow(near,60.)*.2)*(1.-max(h,0.)*.6);
        #endif
        vec3 X=normalize(cross(vec3(0.,1.,0.),G)), Y=cross(G,X); vec2 q=vec2(dot(d,X),dot(d,Y))/size; float r=length(q)+step(dot(d,G),0.)*99.;
        #ifdef MOON
          float sea=1.-textureLod(tile,q*.11+vec2(.71,.62),4.5).a*.7-textureLod(tile,q*.23+.2,3.5).a*.3, limb=sqrt(max(0.,1.-r*r)), disc=smoothstep(1.,.985,r);
          c+=stars(d)*(1.-disc); c+=vec3(.75,.55,1.)*exp(-max(r-1.,0.)*2.4)*.26*(1.-disc);
          c=mix(c,mix(vec3(.6,.46,.86),vec3(1.12,1.,1.16),smoothstep(.15,.7,1.-sea))*(.7+.36*limb)*(.8+.3*smoothstep(-.9,.7,dot(q,vec2(-.6,.7)))),disc);
        #else
          #ifdef STARS
            #ifndef MILKY
              c+=stars(d);
            #else
              // a river of small stars that climbs to the right from behind the tower, with dark in the middle of it
              { vec3 B=normalize(vec3(0.479,-0.877,-0.041)); float b=dot(d,B)+.03*sin(d.x*5.+d.y*7.);
                float way=exp(-b*b*75.)*smoothstep(.05,.24,h);
                vec2 m=vec2(d.x,d.y*1.3); float dust=smoothstep(.46,.62,texture2D(N,m*1.9+.83).r*.6+texture2D(N,m*5.1+.2).r*.4)*exp(-b*b*160.); float glow=smoothstep(.38,.72,texture2D(N,m*1.3+.27).r*.6+texture2D(N,m*3.7).r*.4), rose=smoothstep(.45,.7,texture2D(N,m*2.1+.61).r);
                c+=(vec3(.056,.078,.098)*way*(.3+1.9*glow)+vec3(.2,.1,.1)*way*way*glow*rose)*(1.-.75*dust);
                // laid out so that a star is as round at the horizon as overhead
                vec2 sky=d.xz/(1.+max(d.y,0.)), g=sky*118., id=floor(g); float k=cell(id+7.); vec2 o=fract(g)-.5-.35*vec2(sin(k*40.),cos(k*70.)); c+=vec3(.75,.8,1.)*smoothstep(.13,0.,length(o))*step(.8+FEW-.1*way,k)*DIM*(.14+.5*way*pow(fract(k*23.),3.))*smoothstep(.05,.25,h);
                // the river itself is too fine to count
                g=sky*215.; id=floor(g); k=cell(id+11.); o=fract(g)-.5-.35*vec2(sin(k*40.),cos(k*70.)); c+=vec3(.8,.85,1.)*smoothstep(.17,0.,length(o))*step(.62,k)*DIM*way*(.08+.5*pow(fract(k*29.),3.))*(.35+glow)*(1.-.7*dust);
                // and a few that stand out, no two of them alike
                g=sky*27.; id=floor(g); k=cell(id+3.); o=fract(g)-.5-.35*vec2(sin(k*40.),cos(k*70.)); float big=fract(k*17.); c+=mix(vec3(1.25,1.05,.85),vec3(.95,1.05,1.35),fract(k*31.))*smoothstep((.026+.018*big*big)*FINE,0.,length(o))*step(.72+1.3*FEW,k)*DIM*smoothstep(.05,.3,h)*(.35+1.1*big*big)*(.75+.25*sin(t*1.6+k*60.)); }
            #endif
          #endif
          #ifdef BRIGHT
            c=mix(c,sun*2.2+.2,exp(-r*r*.7)*.85);
          #else
            // a clean disc in a bright mist of its own
            #ifdef DUSK
              c+=sun*(exp(-max(r-1.,0.)*1.5)*.14+exp(-max(r-1.,0.)*.45)*.06); // it stands behind a veil
            #else
              c+=sun*(exp(-max(r-1.,0.)*1.5)*.6+exp(-max(r-1.,0.)*.45)*.12); c=mix(c,sun*3.+.4,smoothstep(1.03,.96,r));
            #endif
          #endif
        #endif
        #ifdef MILKY
          float ray=0.; // the moon sends none
        #else
          float ray=smoothstep(.2,.95,p.b)*pow(near,6.)*smoothstep(0.,.1,h)*smoothstep(1.,5.,r);
        #endif
        #ifdef BRIGHT
          c*=mix(vec3(1.),mix(vec3(.7,.76,.83),vec3(1.14,1.05,.9),smoothstep(.5,.95,p.b)),pow(near,2.)*smoothstep(1.,6.,r)*smoothstep(-.02,.12,h));
        #else
          c+=mix(hor,sun,.35)*ray*.24;
        #endif
        // far cloud stands in more air than near cloud, and all of it stands in the light that falls through the gaps
        vec3 k=cloudAt(S,A); k=mix(k,airAt(d),.06+.42*smoothstep(.16,0.,h));
        #ifndef BRIGHT
          k+=mix(hor,sun,.35)*ray*.08;
        #endif
        #ifdef MILKY
          // the banks are torn, most of all to the north, where the tower stands against clear night
          vec2 e=vec2(d.x,d.y*1.7)+vec2(t*.0006,0.); float n=texture2D(N,e*.8+.13).r*.52+texture2D(N,e*2.1+.4).r*.32+texture2D(N,e*5.3).r*.16,
            north=smoothstep(.62,.12,abs(d.x+.02))*smoothstep(0.,-.4,d.z)*smoothstep(.03,.13,h), hole=mix(.42,.69,north);
          float cover=p.a*smoothstep(hole-.07,hole+.1,n+.16*p.a);
          c=mix(c,k,cover*mix(1.,.3,smoothstep(.12,.55,h))); // the banks lie low. Overhead they are a veil the stars show through
        #else
          c=mix(c,k,p.a);
        #endif
        #ifdef HALL
          c=mix(c,dot(c,vec3(.3,.59,.11))*vec3(.84,.98,1.22),.3);
        #endif
        #ifdef HALL
          c=mix(airAt(normalize(vec3(d.x,max(h,.03),d.z))),c,smoothstep(.0,.088,h)); // the same mist that the sea ends in
        #else
          c=mix(airAt(d),c,smoothstep(.0,.088,h));
        #endif
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
    }),
    d = new T.Mesh(new T.SphereGeometry(395, 32, 20), m);
  // drawn after the solid world, so nothing hidden is ever shaded
  d.renderOrder = 6;
  d.frustumCulled = false;
  // every place has a sky of its own, and keeps it
  const seed = (((pal.sky[0] ^ pal.sun ^ pal.fog) >>> 0) % 97) * 0.37;
  d.onBeforeRender = (r) => {
    bakeSea(r);
    bakeSky(r, pic, G, { seed, open: pal.orb.moon ? 1.4 : 1 });
  };
  d.free = () => pic.dispose();
  return d;
}

// The sea of cloud: one opaque sheet that pretends to have height, and through its gaps another, further down.
// The islands' shade is worked out per vertex.
export const SEA = -30;
const TILE = 118, // metres of sea in one picture
  FLOOR = 26; // how much further down the second sheet lies
export function cloudSea(pal, time, isles, rich) {
  // always eight, so that every world shares one program; the spare ones cast their shade far away
  const n = 8,
    I = Array.from({ length: n }, (_, i) => (isles[i] ? new T.Vector3(isles[i].x, isles[i].z, isles[i].r) : new T.Vector3(9999, 9999, 1))),
    m = new T.ShaderMaterial({
      fog: false,
      defines: { ...flags(pal), ...(misty(pal) && { HALL: 1 }) },
      uniforms: { ...paints(pal), n: { value: seaTile(rich).texture }, t: time, I: { value: I }, L: { value: HIGH } },
      vertexShader: `${NOLIFT}varying vec3 w; varying float dk; uniform vec3 I[${n}]; uniform vec3 L;
      void main(){ w=(modelMatrix*vec4(position,1.)).xyz; w.xz+=cameraPosition.xz; dk=1.; vec2 s=w.xz+L.xz/L.y*24.; for(int i=0;i<${n};i++) dk*=1.-.55*smoothstep(I[i].z*1.35,I[i].z*.45,distance(s,I[i].xy)); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `varying vec3 w; varying float dk; uniform sampler2D n; uniform float t; ${PAINT}
      void main(){
        vec3 V=w-cameraPosition; float D=length(V); V/=D; vec2 par=V.xz/max(-V.y,.3), p=w.xz, wind=t*vec2(.16,.05);
        // what stands high leans towards us
        vec2 k=(p+wind)/${TILE}.; float up=texture2D(n,k,3.).b; vec4 a=texture2D(n,k-par*(up-.35)*.035); vec4 f=texture2D(n,k.yx*3.7+.17,1.7);
        // the lower sheet is seen where it really is, so it slides behind the upper one as he walks
        vec2 q=(p+par*${FLOOR}.+wind*.6).yx/${(TILE * 1.7).toFixed(1)}+.31; vec4 b=texture2D(n,q);
        float open=openAt(V,w,t), near=max(dot(V,G),0.), far=smoothstep(80.,370.,D), S=a.r*a.r*(.12+.95*open)*(.66+.52*mix(.55,f.r,smoothstep(.1,.95,f.a)))*(1.+.7*near*near*near), A=a.g*a.g;
        // and where that one parts too, a third lies in the dark: a gap is never one flat colour
        vec4 e=texture2D(n,(p+par*70.+wind*.35)/${(TILE * 1.25).toFixed(1)}+.63,.8);
        vec3 low=mix(mix(mix(deep,shade,.08),cloudAt(e.r*e.r*.3*open,e.g*e.g*.62),.25+.5*e.a),cloudAt(b.r*b.r*.5*open,b.g*b.g*.7),b.a*.8);
        #ifdef STARS
          // where the cloud parts there is only night under it
          { vec2 g=p*.42, id=floor(g); float f=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5); vec2 o=fract(g)-.5-.35*vec2(sin(f*40.),cos(f*70.)); low+=vec3(1.1,1.05,1.25)*smoothstep(.1,.02,length(o))*step(.93,f)*(1.-b.a)*(1.-far)*(.6+.4*sin(t*2.+f*60.)); }
        #endif
        #ifdef BRIGHT
          low=mix(low,shade,.35);
        #endif
        #ifdef MILKY
          S=S*.75+A*.22; far=smoothstep(130.,380.,D); // the moon picks out the tops
        #endif
        #ifdef HALL
          // under the painted halls lies one soft bank of mist: no dark water between the clouds, and no line where it meets the sky
          vec3 mist=airAt(normalize(vec3(V.x,.03,V.z))); low=mix(low,mist*.8,.5+.3*b.a); far=smoothstep(35.,210.,D);
        #endif
        vec3 c=mix(low,cloudAt(S*mix(.3,1.,dk),A*mix(.7,1.,dk)),a.a);
        #ifdef HALL
          c=mix(c,mist,max(far,smoothstep(.3,.04,-V.y)));
        #else
          c=mix(c,airAt(V),max(far,smoothstep(.2,.02,-V.y)));
        #endif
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
  s.onBeforeRender = bakeSea;
  return s;
}

/* ---------- single clouds ---------- */
const HIGHT = 0.8; // a cloud's picture, height to width
// many upright squares in one drawing. put(i) gives [x, y, z, width] and [which, height to width, turn, strength]
const quads = (n, put, m, order) => {
    const g = new T.InstancedBufferGeometry(),
      q = new T.PlaneGeometry(1, 1),
      L = [];
    for (let i = 0; i < n; i++) {
      const p = put(i);
      if (p) L.push(p);
    }
    L.sort((a, b) => a[0][2] - b[0][2]); // the camera looks north, so the furthest are drawn first
    g.index = q.index;
    g.setAttribute('position', q.attributes.position);
    g.setAttribute('uv', q.attributes.uv);
    g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(L.flatMap((p) => p[0])), 4));
    g.setAttribute('look', new T.InstancedBufferAttribute(new Float32Array(L.flatMap((p) => p[1])), 4));
    g.instanceCount = L.length;
    const o = new T.Mesh(g, m);
    o.frustumCulled = false;
    o.renderOrder = order;
    return o;
  },
  // k: which of the eight, whether it is turned round, and how solid
  UPRIGHT = `attribute vec4 at,look; varying vec2 u,o; varying vec3 k; varying vec3 w; uniform float t;
    void main(){ o=uv; float i=floor(look.x*8.), f=step(.5,fract(look.x*37.)); u=(vec2(mod(i,4.),floor(i/4.))+vec2(mix(uv.x,1.-uv.x,f),uv.y)*.98+.01)*vec2(.25,.5); vec3 c=at.xyz; c.x+=sin(t*.05+look.x*40.)*2.5; vec4 p=viewMatrix*vec4(c,1.);
      vec2 q=position.xy*vec2(at.w,at.w*look.y); float s=sin(look.z), e=cos(look.z); p.xy+=mat2(e,s,-s,e)*q; w=transpose(mat3(viewMatrix))*(p.xyz-viewMatrix[3].xyz); k=vec3(look.x,look.w,smoothstep(9.,26.,-p.z));
    #ifdef PULL
      p.xyz*=1.-PULL/length(p.xyz); // where it was on the screen, but nearer: it lies over the rock it hangs from and is not cut by it
    #endif
    gl_Position=projectionMatrix*p; }`,
  soft = (o) => new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, vertexShader: UPRIGHT, ...o }),
  clouds = (pal, time, rich, more) =>
    soft({
      vertexShader: NOLIFT + UPRIGHT,
      defines: { ...flags(pal), ...more, ...(misty(pal) && { WISP: 1 }) },
      uniforms: { ...paints(pal), N: NOISE, n: { value: puffSheet(rich).texture }, t: time },
      fragmentShader: `varying vec2 u; varying vec3 k,w; uniform sampler2D n,N; uniform float t; ${PAINT}
      void main(){ vec4 d=texture2D(n,u);
        #ifdef WISP
          // torn by the wind: no scalloped edge, long rags that thin out into the night
          { vec2 q=vec2(w.x+w.z*.7,w.y*1.2)*.0062+k.x*7.; q.x+=t*.0004; float z=texture2D(N,q).r*.6+texture2D(N,q*2.7+.3).r*.32+.04; vec2 m=u*vec2(4.,2.); m=abs(fract(m)*2.-1.); m*=m*m; d.a=smoothstep(.34,1.15,d.a*.62+z*.72)*d.a*(1.-m.x)*(1.-m.y)*.85; d.g=mix(d.g,z*1.2,.55); d.r*=.5+z*.6; }
        #endif
        float a=d.a*k.y*k.z*smoothstep(${SEA.toFixed(1)},${(SEA + 7).toFixed(1)},w.y); if(a<.006) discard; vec3 V=w-cameraPosition; float D=length(V); V/=D; float near=max(dot(V,G),0.), open=openAt(V,w,t);
        // thin at its edge, where the sun behind it comes through
        float S=d.r*d.r*(.16+1.1*open)+(1.-d.a)*near*near*.8*open; vec3 c=cloudAt(S,d.g*d.g);
        #ifdef HEAP
          c=mix(c,shade,.35)*1.3+lit*.16*smoothstep(0.,1.,d.g)*smoothstep(.2,.9,d.a); c=mix(c,airAt(V),.2); a*=.95;
        #else
          c=mix(c,airAt(V),smoothstep(50.,300.,D)*.85);
        #endif
        gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }`,
    }),
  baked = (o) => ((o.onBeforeRender = bakePuffs), o);

// A collar of cloud that laps over the foot of every island, so that the rock goes down into the sea and has no cut edge against it.
// Only round the sides that can be seen: the camera always looks north. It has the colours of the sea and hangs on its island (lift.js)
// Called once the islands stand, for it follows their outline and hangs from the foot of their masonry
export function collar(pal, time, R, isles, rich) {
  const L = [];
  for (const p of isles)
    for (const [gap, out, y, s, a] of [
      [rich ? 2.7 : 4.5, 1.8, -0.1, 13, 1], // close under the masonry
      [rich ? 7 : 10, 1.5, -5, 22, 1], // and heavier below, where the rock ends
    ]) {
      const n = Math.ceil((3.7 * (p.r + out)) / gap);
      for (let i = 0; i < n; i++) {
        const b = ((i + R(-0.3, 0.3)) / n - 0.5) * 3.7,
          // round the side gardens, not over them
          bay = p.bays?.some((q) => Math.abs(angDiff((q.a0 + q.a1) / 2, b)) < (q.a1 - q.a0) / 2 + 0.12),
          d = (bay ? p.bays[0].r : (p.out?.rad?.(b) ?? p.r)) + out + R(-0.8, 1.8),
          w = s * R(0.9, 1.25),
          x = p.x + Math.sin(b) * d,
          z = p.z + Math.cos(b) * d;
        // nor in front of the walls of an island further north
        if (isles.some((q) => q.z < p.z && Math.hypot(q.x - x, q.z - z) < q.r + 6)) continue;
        L.push([
          [x, Math.min(p.foot ?? 0, -5.4) + y - R(1.6), z, w], // low enough not to drift over a side garden
          [R(), R(0.5, 0.66), R(-0.1, 0.1), a * R(0.85, 1)],
        ]);
      }
    }
  return baked(
    quads(
      L.length,
      (i) => L[i],
      soft({
        defines: { ...flags(pal), PULL: '4.' },
        uniforms: { ...paints(pal), n: { value: puffSheet(rich).texture }, t: time },
        // the same clouds a little out of focus, in the half shade of what stands over them
        fragmentShader: `varying vec2 u,o; varying vec3 k,w; uniform sampler2D n; uniform float t; ${PAINT}
        void main(){ vec4 d=texture2D(n,u,2.); vec2 e=smoothstep(.5,.26,abs(o-.5)); float a=smoothstep(.03,.7,d.a)*e.x*e.y*k.y*k.z*(.88+.12*sin(t*.23+k.x*30.)); if(a<.006) discard;
          vec3 V=w-cameraPosition; float D=length(V); V/=D; vec3 c=cloudAt(d.r*d.r*(.16+.72*openAt(V,w,t)),d.g*d.g*.9); c=mix(c,airAt(V),smoothstep(50.,300.,D)*.85); gl_FragColor=vec4(c,a);
          #include <colorspace_fragment>
        }`,
      }),
      5.6,
    ),
  );
}

// fair weather: white heaps standing in the sea, near and far
export function cumulus(pal, time, R, B, isles, rich) {
  const n = rich ? 44 : 28,
    cx = (B.x0 + B.x1) / 2,
    cz = (B.z0 + B.z1) / 2;
  return baked(
    quads(
      n,
      (i) => {
        for (let guard = 0; guard < 30; guard++) {
          const far = i < n * 0.45,
            a = R(TAU),
            d = far ? R(110, 230) : R(26, 105),
            x = cx + Math.sin(a) * d,
            z = cz + Math.cos(a) * d * 1.2,
            s = (far ? R(46, 84) : R(15, 34)) * (pal.bright ? 1.2 : 1);
          if (isles.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + s * 0.55 + 2)) continue;
          return [
            [x, far ? SEA + s * 0.24 : R(-25, -16), z, s],
            [R(), HIGHT * R(0.8, 1), 0, far ? 1 : R(0.8, 1)],
          ];
        }
      },
      clouds(pal, time, rich),
      5.5,
    ),
  );
}

// a storm below: banks of cloud that drift between and under the islands, and shafts of light that fall through them
export function storm(pal, time, R, isles, rich, outerClouds = false) {
  const spot = (gap, reach) => {
      for (let k = 0; ; k++) {
        const p = isles[(R() * isles.length) | 0],
          a = R(TAU),
          d = p.r + gap + R(reach),
          x = p.x + Math.sin(a) * d,
          z = p.z + Math.cos(a) * d;
        if (k > 30 || isles.every((q) => Math.hypot(q.x - x, q.z - z) > q.r + gap)) return [x, z];
      }
    },
    banks = quads(
      rich ? 30 : 20,
      (i) => {
        const low = i % 3 > 0,
          s = low ? R(26, 48) : R(13, 22),
          [x, z] = spot(low ? 4 : 2 + s * 0.5, low ? 44 : 26);
        return [
          [x, low ? R(-27, -19) : R(-18, -10), z, s],
          [R(), HIGHT * R(0.75, 1), R(-0.08, 0.08), low ? R(0.9, 1) : R(0.75, 0.95)],
        ];
      },
      clouds(pal, time, rich),
      5.5,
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
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        fog: false,
        blending: T.AdditiveBlending,
        uniforms: { t: time, sun: { value: new T.Color(pal.cloud[0]).lerp(new T.Color(pal.sun), 0.4) } },
        vertexShader: `attribute vec4 at,look; varying vec2 u; varying vec2 k; uniform float t;
        void main(){ u=uv; vec4 p=viewMatrix*vec4(at.xyz,1.); vec2 q=position.xy*vec2(at.w,at.w*look.y); float s=sin(look.z), e=cos(look.z); p.xy+=mat2(e,s,-s,e)*q; k=vec2(look.x,look.w*(.8+.2*sin(t*.3+look.x*30.))*smoothstep(9.,26.,-p.z)); gl_Position=projectionMatrix*p; }`,
        fragmentShader: `varying vec2 u; varying vec2 k; uniform float t; uniform vec3 sun;
        void main(){ float y=u.y*2.-1., e=1.-y*y, s=.78+.22*sin(u.y*13.+k.x*50.)*sin(u.y*6.+t*.13+k.x*20.); gl_FragColor=vec4(sun*e*e*s*smoothstep(0.,.35,u.x)*smoothstep(1.,.5,u.x)*k.y*.22,1.);
          #include <colorspace_fragment>
        }`,
      }),
      7,
    );
  if (!pal.milky) return [baked(banks), beams];
  // Great heaps of it stand all round the edge of a clear night, with dice of their own.
  const Q = rng(613), mid = isles.reduce((o, p) => [o[0] + p.x / isles.length, o[1] + p.z / isles.length], [0, 0]), n = rich ? 34 : 24;
  // Long halls can extend beyond the usual ring. Keep the entire cloud
  // outside the last island in this direction, including when it turns.
  const heaps = quads(n, (i) => {
    const a = (i + Q(-0.3, 0.3)) / n * TAU, radius = Q(165, 235), s = Q(64, 128);
    let d = radius;
    if (outerClouds) for (const p of isles) {
      const x = p.x - mid[0], z = p.z - mid[1];
      d = Math.max(d, x * Math.sin(a) + z * Math.cos(a) + (p.bound ?? p.r) + s * .68);
    }
    return [[mid[0] + Math.sin(a) * d, Q(-20, 0) + (i % 4 ? 0 : 15), mid[1] + Math.cos(a) * d, s], [Q(), HIGHT * Q(0.55, 0.85), Q(-0.06, 0.06), Q(0.7, 1)]];
  }, clouds(pal, time, rich, { HEAP: 1 }), 5.4);
  return [baked(heaps), baked(banks)]; // and no shafts of light, for there is no sun to send them
}

/* ---------- in the air ---------- */
// Slanted shafts of sun, and the water that falls from far islands: strips turned to the camera, all in one drawing.
// shafts: [foot x y z, half its width, top x y z, strength]; strength below nought is water. hero: where he stands. A shaft that passes
// between him and the camera opens round him, or it would wash his black armour brown.
export function shafts(list, colour, time, hero) {
  const g = new T.InstancedBufferGeometry(),
    q = new T.PlaneGeometry(1, 1);
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  g.setAttribute('foot', new T.InstancedBufferAttribute(new Float32Array(list.flatMap((p) => p.slice(0, 4))), 4));
  g.setAttribute('top', new T.InstancedBufferAttribute(new Float32Array(list.flatMap((p) => p.slice(4))), 4));
  g.instanceCount = list.length;
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      uniforms: { c: { value: colour }, t: time, hp: hero },
      vertexShader: `attribute vec4 foot,top; varying vec4 k; varying vec3 w; void main(){ float y=position.y+.5; w=mix(foot.xyz,top.xyz,y); vec3 a=cross(top.xyz-foot.xyz,cameraPosition-w); w+=a/max(length(a),.001)*position.x*2.*foot.w*(top.w<0.?1.8-.8*y:1.-.25*y);
        k=vec4(position.x*2.,y,top.w,foot.x*1.7+foot.z); if(top.w>0.) k.z*=smoothstep(7.,17.,distance(w,cameraPosition)); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `varying vec4 k; varying vec3 w; uniform vec3 c,hp; uniform float t; void main(){ float s=1.-k.x*k.x; s*=s; if(abs(k.z)*s*(1.-k.y)<.0015&&k.z>=0.) discard;
        if(k.z<0.){ float f=fract(k.y*3.+t*.35+sin(k.x*9.)*.35); gl_FragColor=vec4(c,s*(.22+.3*smoothstep(.5,1.,f))*smoothstep(0.,.35,k.y)); return; }
        vec3 d=w-cameraPosition, h=vec3(hp.x,hp.y+1.1,hp.z)-cameraPosition; float D=length(d), clear=1.; if(dot(d,h)>0.&&D<length(h)+1.6){ d/=D; float z=dot(h,d); vec3 o=h-d*z; o.y*=.75; clear=max(smoothstep(.8,2.4,length(o)),smoothstep(-.4,1.5,D-z)); }
        // thinner and thicker strands, and dust going slowly through them
        float n=.72+.28*sin(k.x*5.+k.w)*sin(k.x*9.-k.w*2.+t*.11); n*=.86+.14*sin(k.y*21.-t*.35+k.x*4.+k.w); float a=1.-k.y;
        gl_FragColor=vec4(c,s*n*clear*smoothstep(0.,.3,k.y)*a*sqrt(a)*k.z); }`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 7;
  return m;
}

// Rain, and the brief glint of a ring that a drop leaves where the floor is wet: on its far side only, or it would look like a sign. Both hang on the same number, so nothing is sent while it falls
export function rain(p, time, rich) {
  const N = rich ? 260 : 110,
    R = rng(5),
    g = new T.InstancedBufferGeometry(),
    P = [];
  for (const kind of [0, 1]) for (const [x, y] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) P.push(x, y, kind);
  g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('sd', new T.InstancedBufferAttribute(new Float32Array(N * 4).map(() => R()), 4));
  g.instanceCount = N;
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { t: time, r: { value: p.r - 0.6 } },
      vertexShader: `attribute vec4 sd; uniform float t,r; varying vec4 k;
      // every fall comes down somewhere else
      vec2 spot(float n){ return (fract(sin(vec2(n*7.13+sd.x*91.7,n*3.71+sd.z*57.3))*4375.85)-.5)*52.; }
      void main(){ float c=sd.y+t*(1.15+sd.w*.35)*1.1, n=floor(c), f=c-n;
        if(position.z<.5){ vec2 q=spot(n); float low=length(q)<r?0.:-6.; vec3 o=vec3(q.x,mix(17.,low,f),q.y); vec4 a=modelViewMatrix*vec4(o,1.), e=modelViewMatrix*vec4(o+vec3(.16,1.25+sd.w*.8,.05),1.);
          vec4 v=mix(a,e,position.y+.5); vec2 d=normalize((e.xy/e.z-a.xy/a.z)+1e-5); v.xy+=vec2(-d.y,d.x)*position.x*.02*max(1.,-v.z*.05); k=vec4(position.xy*2.,0.,smoothstep(7.,14.,-v.z)*(1.-smoothstep(38.,58.,-v.z))*.32); gl_Position=projectionMatrix*v; }
        else { vec2 q=spot(n-1.); float a=f*2.9, wet=smoothstep(.1,.8,sin(q.x*.9+sin(q.y*.7)*2.)*sin(q.y*.8+1.)); k=vec4(position.xy*2.,1.,length(q)<r&&a<1.?(1.-a)*(1.-a)*.26*wet:0.); gl_Position=k.w>0.?projectionMatrix*modelViewMatrix*vec4(q.x+position.x*(.06+.24*sqrt(a)),.052,q.y+position.y*(.06+.24*sqrt(a)),1.):vec4(2.,2.,2.,1.); } }`,
      fragmentShader: `varying vec4 k; void main(){ float a=k.w; if(k.z<.5) a*=(1.-k.x*k.x)*(.45-.55*k.y)*2.; else { float l=length(k.xy), e=(l-.72)/.22; a*=exp(-e*e)*(.3+.7*smoothstep(.4,-.8,k.y)); } if(a<.004) discard; gl_FragColor=vec4(k.z<.5?vec3(.86,.88,.9):vec3(.95,.8,.6),min(a,1.));
        #include <colorspace_fragment>
      }`,
    }),
  );
  m.position.set(p.x, 0, p.z);
  m.frustumCulled = false;
  m.renderOrder = 9;
  return m;
}
