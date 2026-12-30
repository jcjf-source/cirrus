// Fire that lights what stands round it. A few real lamps follow the camera from flame to flame; every flame, near or far,
// also lays a pool of light on the floor, which brightens the stone that is there and does not paint over it.
import { T, clamp, damp } from './gfx.js';
import { NOISE } from './fxkit.js';
import { hero, hole, thin, OPENING } from './props.js';

export const EMBER = 0xffb35c;
export const CANDLE = 0xffbd6c; // paler and yellower than a brazier
const flick = (t, k) => 0.86 + 0.09 * Math.sin(t * 7.1 + k * 5.3) + 0.06 * Math.sin(t * 12.7 + k * 9.1) + 0.05 * Math.sin(t * 23 + k * 3.7);

// how many there are never changes, since every material would have to be made anew
export class FireLight {
  constructor(scene, n) {
    this.L = Array.from({ length: n }, () => {
      const l = new T.PointLight(EMBER, 0, 10, 1.5);
      l.userData = { at: null, on: 0 };
      scene.add(l);
      return l;
    });
    this.near = [];
    this.far = [];
  }
  // lamps: [x, y, z, strength, height of the floor, colour if it is not a plain flame, how far it reaches if that is not far]
  update(lamps, x, z, t, dt) {
    // the nearest few, put in order as they come: this runs every frame and may leave nothing behind to be cleared away
    const near = this.near,
      far = this.far;
    near.length = far.length = 0;
    for (const q of lamps) {
      const dx = q[0] - x,
        dz = q[2] - z,
        d = Math.sqrt(dx * dx + dz * dz) - q[3] * 5;
      if (d >= 17) continue;
      let i = near.length;
      while (i > 0 && far[i - 1] > d) i--;
      if (i >= this.L.length) continue;
      for (let k = Math.min(near.length, this.L.length - 1); k > i; k--) {
        near[k] = near[k - 1];
        far[k] = far[k - 1];
      }
      near[i] = q;
      far[i] = d;
    }
    for (const l of this.L) {
      const u = l.userData;
      // a lamp goes out before it is carried to another flame
      const stay = u.at && near.includes(u.at);
      u.on = damp(u.on, stay ? 1 : 0, stay ? 3 : 9, dt);
      if (!stay && u.on < 0.04) {
        u.at = null;
        for (const q of near) {
          let taken = false;
          for (const o of this.L) if (o.userData.at === q) taken = true;
          if (taken) continue;
          u.at = q;
          break;
        }
        u.on = 0;
        if (u.at) {
          l.position.set(u.at[0], u.at[1], u.at[2]);
          l.color.set(u.at[5] ?? EMBER);
          l.distance = u.at[6] ?? 10;
          l.decay = u.at[6] ? 2 : 1.5;
        }
      }
      l.intensity = u.at ? (u.at[6] ? 4.4 : 9.5) * u.at[3] * u.on * flick(t, u.at[0] + u.at[2]) : 0;
    }
  }
}

export function pools(lamps, time) {
  const g = new T.InstancedBufferGeometry(),
    q = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(lamps.flatMap((l) => [l[0], (l[4] || 0) + 0.06, l[2], clamp(l[3], 0.2, 1.7)])), 4));
  const c = new T.Color();
  g.setAttribute('hue', new T.InstancedBufferAttribute(new Float32Array(lamps.flatMap((l) => c.set(l[5] ?? EMBER).toArray())), 3));
  g.setAttribute('reach', new T.InstancedBufferAttribute(new Float32Array(lamps.flatMap((l) => [l[6] ?? 1.3 + clamp(l[3], 0.2, 1.7) * 2.7, l[7] ?? 1])), 2));
  g.instanceCount = lamps.length;
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      // what is there, and as much of it again as the light is strong
      blending: T.CustomBlending,
      blendSrc: T.DstColorFactor,
      blendDst: T.OneFactor,
      uniforms: { t: time },
      vertexShader: `attribute vec4 at; attribute vec3 hue; attribute vec2 reach; uniform float t; varying vec2 u; varying float k; varying vec3 c; void main(){ c=hue*reach.y; u=position.xz; k=at.w*(.88+.08*sin(t*7.1+at.x*5.3)+.06*sin(t*12.7+at.z*9.1)); gl_Position=projectionMatrix*viewMatrix*vec4(at.xyz+position*reach.x,1.); }`,
      fragmentShader: `varying vec2 u; varying float k; varying vec3 c; void main(){ float d=dot(u,u); if(d>1.) discard; float f=1.-d; gl_FragColor=vec4(c*f*f*(.35+.65*f*f)*(.62+k*.52),1.); }`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 1;
  return m;
}

/* ---------- the flames themselves ---------- */
// one quad to a flame, all of them in one draw. at: [x, y, z, size]
// open: it goes out while the thing it stands on is seen through
const boards = (list, w, h, foot, order, vs, fs, uniforms, open) => {
  const g = new T.InstancedBufferGeometry(),
    q = new T.PlaneGeometry(w, h).translate(0, h / 2 - foot, 0);
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  g.setAttribute('uv', q.attributes.uv);
  g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(list.flatMap((l) => l.slice(0, 4))), 4));
  g.instanceCount = list.length;
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      // the colour comes with its cover already in it, so a flame can hide what is behind it and glow as well
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      uniforms: open ? { ...uniforms, hp: hero, hole, thin } : uniforms,
      // it faces you but goes on burning upwards
      vertexShader: `${open ? OPENING : ''}attribute vec4 at; uniform float t; varying vec2 u; varying float s; void main(){ float size=at.w${open ? '*opening(at.xyz)' : ''}; u=vec2(uv.x*2.-1.,position.y); s=fract(at.x*.317+at.z*.731)*17.;
        vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); up=normalize(vec3(up.xy,up.z*.35)); vec4 p=viewMatrix*vec4(at.xyz,1.); ${vs} gl_Position=projectionMatrix*p; }`,
      fragmentShader: fs,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = order;
  return m;
};
// a fire in a bowl: three tongues that climb past each other, licks that let go of the tips, and embers on their way up
export const flames = (list, time, open) =>
  boards(
    list,
    1.5,
    2.3,
    0.12,
    8,
    'p.xyz+=vec3(position.x*size,0.,.12*size)+up*position.y*size;',
    `varying vec2 u; varying float s; uniform float t; uniform sampler2D N;
    void main(){ float y=u.y, T=t*.62+s; vec2 q=vec2(u.x*.75,y);
      // embers first: they fly where there is no flame, and most of the quad is that
      float sp=0.; for(int i=0;i<4;i++){ float k=float(i), a=t*(.34+.07*k)+s+k*.37, f=fract(a), n=fract(sin((floor(a)+k*7.+s)*12.99)*437.58); vec2 e=q-vec2((n-.5)*.5+sin(f*9.+n*40.)*.09*f+(n-.5)*.7*f,.3+f*1.85); sp+=smoothstep(.028*(1.-f*.5),.006,length(e*vec2(1.,.62)))*(1.-f)*step(.25,n); }
      float f=-1., gap=0., lean=0., n2=.5;
      if(abs(q.x)<.62){
        float n1=texture2D(N,vec2(q.x*.22+s,y*.24-T*.85)).r-.5; n2=texture2D(N,vec2(q.x*.62+s*1.7,y*.5-T*1.65)).r-.5; lean=(n1*1.15+n2*.34)*smoothstep(.05,1.2,y);
        float X=q.x+lean;
        for(int i=0;i<3;i++){ float k=float(i), a=i==0?0.:i==1?-1.:1., beat=texture2D(N,vec2(k*.31+s,T*.55+k*.2)).r, h=i==0?1.12+.75*beat:.42+.85*beat, v=(y+.06)/h; if(v>1.) continue;
          // wide in the bowl, drawn in above it, and away to a point
          float w=(i==0?.40:.25)*pow(1.-v,.72)*(.5+.5*smoothstep(-.02,.3,v))*(1.+.22*sin(v*7.-T*9.+k*2.)*v), x=X-a*(.17+.1*v*sin(T*2.3+k*4.))*(1.-.35*v);
          float g=1.-abs(x)/max(w,.001)-v*.12; gap=max(gap,min(f,g)); f=max(f,g); }
        // it tears as it climbs, until what is left at the top comes away
        f-=smoothstep(.45,1.4,y)*max(0.,texture2D(N,vec2(X*1.1+s,y*.8-T*2.1)).r-.4)*3.4; f=min(f,(y+.1)*7.);
      }
      float a=smoothstep(.0,.09,f); if(a+sp<.01) discard;
      // hottest low down in the heart of it; where two tongues cross there is a darker seam
      float heat=f*(1.12-y*.6)+n2*.5-smoothstep(.0,.3,gap)*smoothstep(.45,.1,gap)*.16;
      vec3 c=mix(vec3(.55,.035,.004),vec3(1.12,.2,.012),smoothstep(.0,.2,heat)); c=mix(c,vec3(1.38,.46,.035),smoothstep(.26,.36,heat)); c=mix(c,vec3(1.75,.92,.16),smoothstep(.5,.62,heat)); c=mix(c,vec3(2.3,1.6,.62),smoothstep(.76,.95,heat));
      a*=mix(.62,.95,smoothstep(.02,.3,heat))*smoothstep(-.1,.06,y); sp*=1.-a;
      gl_FragColor=vec4(c*a+vec3(3.,1.25,.28)*sp,a);
      #include <colorspace_fragment>
    }`,
    { t: time, N: NOISE },
    open,
  );
// a candle: a drop of light on a wick, blue where it is born, that leans when the air moves
export const wicks = (list, time, open) =>
  boards(
    list,
    0.62,
    1.5,
    0.16,
    7.4,
    // from far off they may not become smaller than the picture can hold
    'float k=size*max(1.,-p.z*.028); float air=sin(t*1.3+at.x*.8+at.z*.5)*.5+sin(t*2.9+s)*.3+sin(t*7.7+s*3.)*.12, q=max(0.,position.y); p.xyz+=vec3(position.x*k+air*.16*q*q*k,0.,.03)+up*(position.y*(1.+.07*sin(t*9.1+s*5.)+.05*sin(t*15.7+s)))*k;',
    `varying vec2 u; varying float s;
    void main(){ float y=u.y, v=clamp((y+.06)/1.14,0.,1.), w=.66*pow(sin(3.1416*pow(v,.62)),.85)*(1.-.3*v)+.002, d=abs(u.x)/w, a=smoothstep(1.,.62,d)*step(-.06,y)*smoothstep(1.08,.9,y);
      if(a<.01) discard;
      float core=smoothstep(.95,.15,d+max(0.,v-.55)*1.1)*smoothstep(.02,.3,v);
      vec3 c=mix(vec3(1.5,.42,.04),vec3(2.9,1.85,.72),core); c=mix(c,vec3(.22,.3,1.1),smoothstep(.2,.03,v)*.8); c=mix(c,vec3(.12,.05,.02),smoothstep(.1,.04,abs(u.x))*smoothstep(.2,.1,v)*.8);
      a*=mix(.55,.97,smoothstep(.05,.3,v)); gl_FragColor=vec4(c*a,a);
      #include <colorspace_fragment>
    }`,
    { t: time },
    open,
  );
