// The air over the Thousand Lamps: tallow smoke lit from below round the foot of
// the tower, thin wisps along the walk, and embers climbing from the candles at its
// edges. One drawing for all of it. None of it hangs over the floor of a fight.
import { T, TAU, rng } from './gfx.js';
import { NOISE } from './fxkit.js';

const { sin, cos, hypot } = Math;

export function nightAir(w, court, tower) {
  const R = rng(311), at = [], look = [], rich = w.rich;
  // [place, width, height, what it is: 0 warm haze, 1 smoke, 2 ember, how thick or how high]
  const add = (x, y, z, width, height, kind, much) => { at.push(x, y, z, width); look.push(R(), kind, much, height); };
  if (court) {
    // Behind the tower and its arches, so their stone stays clear, brightest where most of the candles are.
    for (let i = 0; i < (rich ? 15 : 9); i++) {
      const s = i / (rich ? 14 : 8) * 2 - 1;
      add(court.x + s * 19 + R(-2, 2), court.y + 3 + 5 * (1 - s * s) + R(-2, 3), tower.z - 17 + R(-3, 5), R(10, 15), R(7, 12), 0, .125 * (1.1 - .2 * s * s));
    }
    // Tallow smoke rolls off both sides of its foot, and the wind takes most of it to the right, greyer as it climbs.
    for (const s of [-1, 1]) for (let i = 0; i < (rich ? 7 : 4) - (s < 0 ? 2 : 0); i++) { const up = R(); add(court.x + s * R(8, 13) + up * (s < 0 ? -1 : 6), court.y + 7 + up * (s < 0 ? 13 : 20), tower.z + R(10, 14), R(5, 8), R(6, 10), 0, s < 0 ? .115 : .14 - .068 * up); }
    // and a little of it low across the foot of the tower itself
    for (let i = 0; i < (rich ? 5 : 3); i++) add(court.x + (i - 2) * 6 + R(-2, 2), court.y + R(1, 4), tower.z + 17, R(9, 13), R(4, 7), 0, .07);
    for (let i = 0; i < (rich ? 7 : 4); i++) add(court.x + R(-9, 9), court.y + R(9, 21), tower.z - 17, R(8, 13), R(8, 13), 0, .2);
  }
  // Off the greatest candles of the tower it rises in long threads.
  if (court) for (const [x, y, much] of [[0, 56, .5], [4.6, 40, .5], [-5.4, 34, .4], [6.6, 30, .55], [-8.6, 24, .45], [10.5, 21.5, .6], [-12.4, 14.5, .4], [12.4, 14.5, .5]]) {
    const h = R(8, 12);
    add(court.x + x, y, tower.z + 9, h * R(.55, .8), h, 1, .75 * much * (rich ? 1 : .8));
  }
  // Every cluster beside the walk gives off a wisp, and now and then a spark.
  const halls = w.lay.P.filter(p => !p.boss);
  for (const l of w.lamps) {
    const p = halls.find(o => hypot(o.x - l[0], o.z - l[2]) < (o.bound ?? o.r) + 6);
    if (!p || (court && hypot(court.x - l[0], court.z - l[2]) < court.r + 3)) continue;
    if (R() < .5) add(l[0], l[1] + .5, l[2], R(.9, 1.7), R(1.5, 2.9), 1, .26);
    for (let i = 0; i < (rich ? 3 : 1); i++) add(l[0] + R(-.6, .6), l[1], l[2] + R(-.6, .6), R(.018, .036), R(3, 6.5), 2, 1);
  }
  // Slow banks of it lie out over the drop, on either side.
  for (const p of halls) for (const s of [-1, 1]) {
    const a = p.axis ?? 0, out = (p.bound ?? p.r) + 5.5, t = R(-7, 7);
    add(p.x + s * out * cos(a) - t * sin(a), R(-3.4, -1), p.z + s * out * sin(a) + t * cos(a), R(6, 9), R(2.4, 3.8), 0, .05);
  }
  if (!at.length) return;
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(2, 2);
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(at), 4));
  g.setAttribute('look', new T.InstancedBufferAttribute(new Float32Array(look), 4));
  g.instanceCount = at.length / 4;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: { t: w.time, N: NOISE },
    vertexShader: `attribute vec4 at, look; uniform float t; varying vec2 u; varying vec4 k;
      void main(){ u=position.xy; float s=look.x*${TAU.toFixed(4)}; vec3 p=at.xyz; vec2 size=vec2(at.w,look.w); float f=0.;
        if(look.y>1.5){ f=fract(t*.11+look.x*7.); p.y+=f*look.w; p.x+=sin(t*.9+s*5.)*.35*f+f*f*1.3; p.z+=cos(t*.7+s*3.)*.3*f; size=vec2(at.w*(1.-.5*f)); }
        else if(look.y>.5) p.y+=look.w;
        else p.x+=sin(t*.05+s)*2.2;
        vec4 v=viewMatrix*vec4(p,1.); if(look.y>1.5) size=max(size,vec2(-v.z*.0009)); v.xy+=position.xy*size;
        k=vec4(f,look.x,look.y,look.z); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec2 u; varying vec4 k; uniform sampler2D N; uniform float t;
      void main(){ float d=dot(u,u), s=k.y*23.;
        if(k.z>1.5){ if(d>1.) discard; float a=(1.-d)*(1.-d)*smoothstep(0.,.08,k.x)*(1.-k.x)*(.65+.35*sin(t*8.+s*9.)); gl_FragColor=vec4(vec3(2.1,.92,.24)*a,0.); }
        else if(k.z>.5){ float y=clamp(u.y*.5+.5,0.,1.), a=0.; // a thread that parts in two as it rises, and curls
          for(int i=0;i<2;i++){ float j=float(i), n=texture2D(N,vec2(y*.3+s+j*.4,s*.7-t*.018)).r-.5, x=.62*y*sin(y*5.2-t*.5+s+j*2.1)+.24*y*sin(y*11.-t*.8+s*1.7+j)+n*1.1*y+.15*y, w=(u.x-x)/(.045+.22*y); a+=exp(-w*w)*(.62-.2*j); }
          a*=smoothstep(0.,.12,y)*pow(1.-y,1.4)*(1.-smoothstep(.7,1.,abs(u.x)))*(.55+.9*texture2D(N,vec2(u.x*.25+s,y*.4-t*.05)).r)*k.w;
          gl_FragColor=vec4(mix(vec3(.44,.29,.17),vec3(.17,.18,.215),smoothstep(0.,.22,y))*a,a*.7); }
        else { if(d>1.) discard; vec2 q=u*vec2(.3,.19)+vec2(s,s*.7); float n=texture2D(N,q+vec2(t*.006,-t*.004)).r*.62+texture2D(N,q*2.1-vec2(t*.009,0.)).r*.38;
          float warm=smoothstep(.0,.05,k.w-.05), a=smoothstep(.22+.16*warm,.8,n+.22*(1.-d))*(1.-d)*(1.-d*(1.-.4*warm))*(k.w<.051?.13:k.w)*(1.6+.6*warm);
          gl_FragColor=vec4(mix(vec3(.10,.125,.18),vec3(.4,.27,.17),warm)*a,a*.62); }
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 7.2;
  w.g.add(m);
}
