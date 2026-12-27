// Shared rendering helpers: seeded random, noise, a geometry merger and the materials.
import * as T from './three.js';
import { NOLIFT } from './lift.js';
export { T };

// Every lit surface shares this: drifting cloud shadows, and a haze that swallows whatever hangs below the islands.
// scene.fog.near carries the clock, so no material needs its own time uniform.
const K = T.ShaderChunk;
K.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFP;\n#endif';
K.fog_vertex = `#ifdef USE_FOG
  vFogDepth=-mvPosition.z; vec4 fp4=vec4(transformed,1.);
  #ifdef USE_INSTANCING
    fp4=instanceMatrix*fp4;
  #endif
  vFP=(modelMatrix*fp4).xyz;
#endif`;
K.fog_pars_fragment = `#ifdef USE_FOG
  uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFP; uniform float fogNear; uniform float fogFar;
  float cloudShade(vec2 p){ float t=fogNear; float n=sin(p.x*.105+t*.16+sin(p.y*.071+t*.07)*1.8)*sin(p.y*.088-t*.09+sin(p.x*.052)*2.1)+.22*sin(p.x*.33+p.y*.21+t*.2); return smoothstep(.12,.52,n); }
#endif`;
K.fog_fragment = `#ifdef USE_FOG
  #ifdef STANDARD
    // white ground gives nine tenths of a metre more to its fog, and its clouds hardly show;
    // a sky that is not violet gives half a metre more to its fog, and gets grey shadows from its clouds
    gl_FragColor.rgb*=mix(vec3(1.),fract(fogFar)>.85?vec3(.9,.91,.93):fract(fogFar)>.25?vec3(.7,.72,.8):vec3(.66,.68,.90),cloudShade(vFP.xz)*smoothstep(-4.,0.,vFP.y));
  #endif
  float ff=max(smoothstep(52.,fogFar,vFogDepth),smoothstep(-3.,-26.,vFP.y)*(fract(fogFar)>.85?.4:.72)); vec3 fc=fogColor;
  // over the storm: pale gold mist rising round the cliffs, slate blue below it
  if(fract(fogFar)>.25&&fract(fogFar)<.85){ float fy=vFP.y+1.6*sin(vFP.x*.16+fogNear*.21+sin(vFP.z*.13)*1.7); fc=mix(fogColor,fract(fogFar)>.7?vec3(.12,.1,.2):vec3(.13,.145,.19),smoothstep(-9.,-22.,fy)); ff=max(smoothstep(60.,fogFar,vFogDepth),smoothstep(-1.5,-15.,fy)*.62); }
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);
#endif`;
// a shadow falls where the thing is drawn, not where it stands (lift.js)
K.shadowmap_vertex = K.shadowmap_vertex.replace(/(vDirectionalShadowCoord\[ i \] = directionalShadowMatrix\[ i \] \* shadowWorldPosition;)/, '#ifdef LIFT\n shadowWorldPosition.y+=liftAt(worldPosition.xz);\n#endif\n$1');
// Shadows with a wide, soft edge. Four looks at the rim of the blur and one in the middle first: where all five agree, and
// that is nearly everywhere, there is no edge to soften. Only the edge itself pays for twelve more, turned at every pixel.
{
  const s = K.shadowmap_pars_fragment,
    a = s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),
    b = s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', a);
  if (a > 0 && b > a)
    K.shadowmap_pars_fragment =
      s.slice(0, a) +
      `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
      vec2 sr=shadowRadius/shadowMapSize; float z=shadowCoord.z;
      #define LOOK(o) texture2DCompare(shadowMap,shadowCoord.xy+(o)*sr,z)
      shadow=LOOK(vec2(0.))+LOOK(vec2(.38,.92))+LOOK(vec2(-.92,.38))+LOOK(vec2(-.38,-.92))+LOOK(vec2(.92,-.38));
      if(shadow>.5&&shadow<4.5){
        float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
        for(int i=0;i<12;i++){ float f=float(i)+.5, q=f*2.39996+g; shadow+=LOOK(vec2(cos(q),sin(q))*sqrt(f/12.)); }
        shadow/=17.;
      } else shadow*=.2;
    ` +
      s.slice(b);
}
// 1 where the ground is white: what is drawn on it then needs ink, not light
export const DAY = { value: 0 };
export const GLOW = 2.1; // how far past white the lamps, halos and sword edges burn
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const angDiff = (a, b) => {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};
export { rand, pick } from './random.js';

export function rng(seed) {
  let s = seed >>> 0 || 1;
  const f = (a = 1, b) => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const v = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return b === undefined ? v * a : a + v * (b - a);
  };
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  return f;
}
const hash = (x, y) => {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
};
export function noise(x, y) {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    u = x - xi,
    v = y - yi;
  const a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), a), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), a), b);
}

// Collects many simple shapes into one vertex-coloured mesh, so a whole character or island is a single draw.
export class Geo {
  constructor() {
    this.pos = [];
    this.nor = [];
    this.col = [];
  }
  // color: a hex, or [bottom, top] for a vertical gradient
  add(g, color, o = {}) {
    const { p = [0, 0, 0], r = [0, 0, 0], s = 1, flat = false, jitter = 0 } = o;
    g = g.index ? g.toNonIndexed() : g.clone();
    if (flat) g.computeVertexNormals();
    const P0 = g.attributes.position;
    let lo = Infinity,
      hi = -Infinity;
    for (let i = 0; i < P0.count; i++) {
      const y = P0.getY(i);
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    const c0 = new T.Color(Array.isArray(color) ? color[0] : color),
      c1 = new T.Color(Array.isArray(color) ? color[1] : color),
      c = new T.Color();
    for (let i = 0; i < P0.count; i++) {
      c.copy(c0).lerp(c1, hi > lo ? (P0.getY(i) - lo) / (hi - lo) : 0);
      const j = jitter ? 1 + (hash(Math.floor(i / 3), p[0] + p[2]) - 0.5) * jitter : 1;
      this.col.push(c.r * j, c.g * j, c.b * j);
    }
    const S = Array.isArray(s) ? s : [s, s, s];
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...S)));
    const P = g.attributes.position.array,
      N = g.attributes.normal.array;
    for (let i = 0; i < P.length; i++) {
      this.pos.push(P[i]);
      this.nor.push(N[i]);
    }
    g.dispose();
    return this;
  }
  merge(o, m) {
    // append another Geo through a matrix
    const v = new T.Vector3(),
      n3 = new T.Matrix3().getNormalMatrix(m);
    for (let i = 0; i < o.pos.length; i += 3) {
      v.set(o.pos[i], o.pos[i + 1], o.pos[i + 2]).applyMatrix4(m);
      this.pos.push(v.x, v.y, v.z);
      v.set(o.nor[i], o.nor[i + 1], o.nor[i + 2])
        .applyMatrix3(n3)
        .normalize();
      this.nor.push(v.x, v.y, v.z);
    }
    for (const c of o.col) this.col.push(c);
    return this;
  }
  build() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3));
    return g;
  }
}
export const at = (x, y, z, ry = 0, s = 1) =>
  new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s));

export const sph = (r = 1, d = 12) => new T.SphereGeometry(r, d, Math.max(6, (d * 0.7) | 0));
export const ico = (r = 1, d = 1) => new T.IcosahedronGeometry(r, d);
export const cyl = (a, b, h, n = 10, open = false) => new T.CylinderGeometry(a, b, h, n, 1, open);
export const cone = (r, h, n = 8) => new T.ConeGeometry(r, h, n);
export const box = (x, y, z) => new T.BoxGeometry(x, y, z);
export const tor = (r, t, n = 24, a = TAU) => new T.TorusGeometry(r, t, 6, n, a);

// Every lit surface is one physically based material, seen by a painter: grain, pits and patina laid over it in the shape's
// own space, a bump and a roughness from the same picture, metal where the colour says metal, and one sky for it all to
// mirror. Light turns away in a single long slope, without steps.
const SHADE = new T.Color(0.34, 0.36, 0.47); // what is left of a light on the side that faces away from it
export const setShade = (c = [0.34, 0.36, 0.47]) => SHADE.setRGB(...c);
// red, green: slope. blue: how clean, dark in the pits. alpha: patina, in large soft clouds
function grain() {
  const S = 512,
    R = rng(77),
    pic = (base) => {
      const c = document.createElement('canvas');
      c.width = c.height = S;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.fillStyle = base;
      x.fillRect(0, 0, S, S);
      // whatever crosses an edge comes back in on the other side
      const tile = (X, Y, r, f) => {
        for (const a of [-S, 0, S])
          for (const b of [-S, 0, S]) {
            if (X + a < -r || X + a > S + r || Y + b < -r || Y + b > S + r) continue;
            x.save();
            x.translate(X + a, Y + b);
            f(x);
            x.restore();
          }
      };
      return [x, tile];
    },
    blob = (q, r, c, a) => {
      const g = q.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, `rgba(${c},${a})`);
      g.addColorStop(1, `rgba(${c},0)`);
      q.fillStyle = g;
      q.fillRect(-r, -r, r * 2, r * 2);
    };
  const [x, on] = pic('#8c8c8c');
  for (let i = 0; i < 70; i++) {
    const r = R(40, 110),
      c = i % 2 ? '255,255,255' : '0,0,0',
      a = R(0.05, 0.16);
    on(R(S), R(S), r, (q) => blob(q, r, c, a));
  }
  // dabs of a stiff brush, each a few bristles wide, following one another round the picture
  for (let i = 0; i < 1500; i++) {
    const X = R(S),
      Y = R(S),
      l = R(10, 46),
      d = 0.7 + 0.9 * Math.sin((X / S) * TAU + 1) * Math.cos((Y / S) * TAU) + R(-0.4, 0.4),
      hair = Array.from({ length: 2 + (R(4) | 0) }, () => [R(-5, 5), R(0.8, 2.6), R() < 0.5 ? 255 : 0, R(0.05, 0.2)]);
    on(X, Y, l, (q) => {
      q.rotate(d);
      q.lineCap = 'round';
      for (const [o, w, v, a] of hair) {
        q.strokeStyle = `rgba(${v},${v},${v},${a})`;
        q.lineWidth = w;
        q.beginPath();
        q.moveTo(-l / 2, o);
        q.quadraticCurveTo(0, o + l * 0.08, l / 2, o);
        q.stroke();
      }
    });
  }
  // pits the weather has eaten, and a few old chips
  for (let i = 0; i < 230; i++) {
    const r = i % 9 ? R(1.6, 4.5) : R(6, 13),
      f = R(0.5, 1),
      a = R(TAU);
    on(R(S), R(S), r, (q) => {
      q.rotate(a);
      q.scale(1, f);
      blob(q, r, '0,0,0', 0.75);
    });
  }
  const [y, by] = pic('#808080');
  for (let i = 0; i < 150; i++) {
    const r = R(22, 90),
      c = i % 2 ? '255,255,255' : '0,0,0',
      a = R(0.12, 0.42);
    by(R(S), R(S), r, (q) => blob(q, r, c, a));
  }
  const h = x.getImageData(0, 0, S, S).data,
    p = y.getImageData(0, 0, S, S).data,
    out = new Uint8Array(S * S * 4),
    H = (i, j) => h[(((j + S) % S) * S + ((i + S) % S)) * 4];
  for (let j = 0, o = 0; j < S; j++)
    for (let i = 0; i < S; i++, o += 4) {
      out[o] = clamp(128 + (H(i + 1, j) - H(i - 1, j)) * 1.5, 0, 255);
      out[o + 1] = clamp(128 + (H(i, j + 1) - H(i, j - 1)) * 1.5, 0, 255);
      out[o + 2] = clamp((H(i, j) - 40) * 2.2, 0, 255);
      out[o + 3] = p[o];
    }
  const t = new T.DataTexture(out, S, S);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
{
  // three.js copies these for every material it compiles; handing back the same object keeps them shared
  const tex = grain();
  tex.clone = () => tex;
  SHADE.clone = () => SHADE;
  Object.assign(T.ShaderLib.physical.uniforms, { uGrain: { value: tex }, uShade: { value: SHADE } });
}
const pars = '\n#ifdef STANDARD\n varying vec3 vGp; varying vec3 vGn;\n#endif\n';
K.displacementmap_pars_vertex += pars;
K.displacementmap_vertex += `
#ifdef STANDARD
  vGp=position; vGn=normal;
  #ifdef USE_INSTANCING
    vGp=position*length(instanceMatrix[1].xyz)+instanceMatrix[3].xyz*1.7;
  #endif
#endif`;
// GRAIN: how many times the picture repeats in a metre. METAL: 1 goes by strong gold and near-black steel, 2 finds the
// thinner gold laid in a floor.
K.roughnessmap_pars_fragment += pars + 'uniform sampler2D uGrain; vec2 gH=vec2(0.); vec4 gA=vec4(.5,.5,1.,.5); float gP=.5, wetness=0.;\n';
K.roughnessmap_fragment += `
#if defined( STANDARD ) && defined( GRAIN )
  { vec3 a=abs(vGn), dx=dFdx(vGp), dy=dFdy(vGp); vec2 q,x,y;
    // from whichever side the surface faces most
    if(a.y>max(a.x,a.z)){ q=vGp.xz; x=dx.xz; y=dy.xz; } else if(a.x>a.z){ q=vGp.zy; x=dx.zy; y=dy.zy; } else { q=vGp.xy; x=dx.xy; y=dy.xy; }
    gA=textureGrad(uGrain,q*GRAIN,x*GRAIN,y*GRAIN); vec4 b=textureGrad(uGrain,q.yx*GRAIN*.23+.37,x.yx*GRAIN*.23,y.yx*GRAIN*.23); gP=b.a;
    vec2 s=(gA.rg*2.-1.)*BUMP, w=(b.gr*2.-1.)*BUMP*.8; gH=vec2(dot(s+w,x),dot(s+w,y));
    float pit=1.-gA.b; roughnessFactor=mix(.65,.92,clamp(gP*.8+pit*.6-.1,0.,1.))*roughness;
    diffuseColor.rgb*=mix(vec3(.9,.905,.93),vec3(1.1,1.085,1.05),smoothstep(.25,.75,gP))*(1.04-.3*pit);
    // how the surface bends: soot gathers where it folds in, and what stands out is rubbed pale
    vec3 px=dFdx(vViewPosition), py=dFdy(vViewPosition); float cv=-dot(dFdx(vNormal),px)/max(dot(px,px),1e-7)-dot(dFdy(vNormal),py)/max(dot(py,py),1e-7);
    diffuseColor.rgb*=1.-.42*smoothstep(1.,14.,-cv)+.16*smoothstep(5.,22.,cv); }
#endif`;
K.metalnessmap_fragment += `
#if defined( STANDARD ) && defined( METAL )
  { vec3 gc=diffuseColor.rgb; float l=dot(gc,vec3(.3,.59,.11)), s=(gc.r-gc.b)/max(gc.r,.001);
    #if METAL == 2
      float gold=smoothstep(.03,.12,l)*smoothstep(.55,.74,s), steel=0.;
    #else
      float gold=smoothstep(.05,.16,l)*smoothstep(.5,.72,s)*smoothstep(.36,.46,gc.g/max(gc.r,.001))*step(gc.g,gc.r), steel=smoothstep(.05,.015,l);
    #endif
    metalnessFactor=max(gold*.8,steel*.6); roughnessFactor=mix(roughnessFactor,.36+.2*gP+.25*(1.-gA.b),max(gold,steel));
    // gold leaf: worn thin and brown in the hollows
    diffuseColor.rgb=mix(gc+steel*.05,mix(gc*1.85,vec3(2.5,1.6,.55)*l,.25)*(.74+.4*gA.b),gold); gH*=1.-.65*gold;
    #ifdef WET
      // rain stands in the hollows, and there the stone is dark and the sky is in it
      float pool=smoothstep(.42,.6,textureGrad(uGrain,vGp.xz*.021+.13,dFdx(vGp.xz)*.021,dFdy(vGp.xz)*.021).a*.72+gP*.28);
      diffuseColor.rgb*=1.-.3*pool; roughnessFactor=mix(roughnessFactor*.72,.1,pool); gH*=1.-.93*pool; wetness=pool;
    #endif
  }
#endif`;
K.normal_fragment_maps += `
#if defined( STANDARD ) && defined( GRAIN )
  { vec3 sx=dFdx(vViewPosition), sy=dFdy(vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float d=dot(sx,r1);
    normal=normalize(abs(d)*normal-sign(d)*(gH.x*r1+gH.y*r2)+normal*1e-9); }
#endif`;
// the sky is mirrored, but the hemisphere light already fills the shade, so nothing is lit by the sky twice
K.lights_fragment_maps = K.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '');
K.lights_physical_pars_fragment =
  'uniform vec3 uShade;\n' +
  K.lights_physical_pars_fragment.replace(
    'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}',
    `reflectedLight.directDiffuse += directLight.color*mix(uShade,vec3(1.),smoothstep(-.3,.86,dot(geometryNormal,directLight.direction)))*BRDF_Lambert(material.diffuseColor);\n}`,
  );

// kind: 'stone' for what is built, 'metal' for what may be gilded, 'inlay' for gold in a floor, 'wet' for one it has rained on, 'figure' for what lives
// (finer grain), 'soft' for leaves, grass and cloth, which have none
const KIND = {
  stone: { GRAIN: '.4', BUMP: '.36' },
  metal: { GRAIN: '.4', BUMP: '.36', METAL: 1 },
  inlay: { GRAIN: '.4', BUMP: '.4', METAL: 2 },
  wet: { GRAIN: '.4', BUMP: '.4', METAL: 2, WET: 1 },
  figure: { GRAIN: '1.1', BUMP: '.32', METAL: 1 },
  soft: {},
};
export const pbr = (o = {}, kind = 'stone') => {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, ...o });
  Object.assign(m.defines, KIND[kind]);
  return m;
};
// a normal map read off a painting: what is dark lies deep, what is bright stands proud
export function relief(pic, k = 1, w = pic.width / 2, h = pic.height / 2) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(pic, 0, 0, w, h);
  const s = x.getImageData(0, 0, w, h).data,
    L = new Float32Array(w * h),
    out = new Uint8Array(w * h * 4);
  for (let i = 0, o = 0; i < L.length; i++, o += 4) L[i] = ((s[o] * 0.35 + s[o + 1] * 0.5 + s[o + 2] * 0.15) * s[o + 3]) / 255;
  for (let j = 0, i = 0; j < h; j++) {
    const up = ((j + h - 1) % h) * w,
      dn = ((j + 1) % h) * w;
    for (let q = 0; q < w; q++, i++) {
      const l = q ? q - 1 : w - 1,
        r = q < w - 1 ? q + 1 : 0,
        m = j * w,
        // over three rows and three columns, or thin slanting lines come out as steps
        a = ((2 * (L[m + l] - L[m + r]) + L[up + l] - L[up + r] + L[dn + l] - L[dn + r]) * k) / 240,
        b = ((2 * (L[dn + q] - L[up + q]) + L[dn + l] - L[up + l] + L[dn + r] - L[up + r]) * k) / 240,
        n = 127 / Math.sqrt(a * a + b * b + 1);
      out[i * 4] = 128 + a * n;
      out[i * 4 + 1] = 128 + b * n;
      out[i * 4 + 2] = 128 + n;
      out[i * 4 + 3] = 255;
    }
  }
  const t = new T.CanvasTexture(new ImageData(new Uint8ClampedArray(out.buffer), w, h));
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
// The sky as metal sees it: a wide warm light on one side, a pale band low down, dark cloud above and stone below.
let pmrem, dome;
export function mirror(r, { top = 0x262b3a, low = 0xe2c184, ground = 0x6b5a4c, sun = 0xfff6e6, dir = [-22, 19, 13] } = {}) {
  pmrem ??= new T.PMREMGenerator(r);
  if (!dome) {
    dome = new T.Scene();
    dome.add(
      new T.Mesh(
        new T.SphereGeometry(10, 32, 24),
        new T.ShaderMaterial({
          side: T.BackSide,
          depthWrite: false,
          uniforms: { top: { value: new T.Color() }, low: { value: new T.Color() }, gr: { value: new T.Color() }, sun: { value: new T.Color() }, d: { value: new T.Vector3() } },
          vertexShader: NOLIFT + 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
          fragmentShader: `varying vec3 v; uniform vec3 top,low,gr,sun,d; void main(){ vec3 n=normalize(v); float s=max(0.,dot(n,d));
            vec3 c=mix(low*.95,top*1.5+.06,smoothstep(.04,.62,n.y)); c=mix(gr*.32,c,smoothstep(-.22,.1,n.y)); c*=.62+.5*smoothstep(-.9,.9,dot(n,d));
            c+=sun*(1.5*pow(s,5.)+5.*pow(s,48.)); gl_FragColor=vec4(c,1.); }`,
        }),
      ),
    );
  }
  const u = dome.children[0].material.uniforms;
  u.top.value.set(top);
  u.low.value.set(low);
  u.gr.value.set(ground);
  u.sun.value.set(sun);
  u.d.value.set(...dir).normalize();
  return pmrem.fromScene(dome, 0.02);
}
// Real armour, for the hero alone. `mark` says where: x y a place in the engravings, z how much of it is metal (half: mail).
const PLATE = {
    vs: 'attribute vec3 mark; varying vec3 vMark; varying vec3 vBind;\n',
    fs: 'varying vec3 vMark; varying vec3 vBind; uniform sampler2D uCut; uniform vec3 uTrim; uniform vec3 uVein; uniform float uHone; uniform float uMail;\n',
    // bronze laid into the plate, a dark line round it, and rings where there is mail
    paint: `#include <color_fragment>
      float plate=smoothstep(.62,.9,vMark.z), mail=smoothstep(.3,.45,vMark.z)*(1.-plate); vec3 cut=texture2D(uCut,vMark.xy).rgb;
      // anything as warm as bronze is bronze: the inlay, and every edge cast in it
      float br=plate*max(smoothstep(.3,.7,cut.r),smoothstep(.42,.6,(diffuseColor.r-diffuseColor.b)/max(diffuseColor.r,.001)));
      diffuseColor.rgb*=1.-cut.g; diffuseColor.rgb=mix(diffuseColor.rgb,uTrim,smoothstep(.3,.7,cut.r));
      { vec2 q=vec2(vBind.x+vBind.z,vBind.y)*uMail; float f=smoothstep(1.4,.35,max(fwidth(q.x),fwidth(q.y)));
        diffuseColor.rgb*=mix(1.,.55+.9*smoothstep(-.2,.7,sin(q.x+3.14159*step(0.,sin(q.y*.5)))*sin(q.y)),mail*f); }`,
    // soot-blackened iron, hammered: the bronze is smoother than the plate, the mail rougher
    metal: `vec3 raw=diffuseColor.rgb; vec2 rawH=gH;
#include <metalnessmap_fragment>
      { diffuseColor.rgb=raw; gH=rawH; metalnessFactor=plate*mix(.85,.82,br)+mail*.6; // cloth and leather do not shine
        roughnessFactor=mix(max(roughnessFactor,.86),mix(uHone,.36,br)+.14*gP+.12*(1.-gA.b),max(plate,mail*.8));
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*1.7+vec3(.095,.093,.102),diffuseColor.rgb*2.,br),plate+mail*.6); gH*=1.-.7*plate; }`,
  };
// With a faint sheen at grazing angles and a hit-flash uniform, for anything that fights. armour: { cut, trim, vein } turns on the plate above; mail is how fine its rings are.
export function charMat(rim = 0xffffff, strength = 0.5, armour = null) {
  const m = pbr({ side: T.DoubleSide }, 'figure');
  const u = (m.userData.u = {
    uFlash: { value: 0 },
    uFlashC: { value: new T.Color(0xffffff) },
    uRim: { value: new T.Color(rim).multiplyScalar(strength) },
  });
  if (armour) Object.assign(u, { uCut: { value: armour.cut }, uTrim: { value: new T.Color(armour.trim) }, uVein: { value: new T.Color(armour.vein) }, uHone: { value: armour.hone ?? 0.45 }, uMail: { value: armour.mail ?? 150 } });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    if (armour) {
      s.vertexShader = PLATE.vs + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMark=mark; vBind=position;');
      s.fragmentShader = PLATE.fs + s.fragmentShader.replace('#include <color_fragment>', PLATE.paint).replace('#include <metalnessmap_fragment>', PLATE.metal);
    }
    s.fragmentShader =
      'uniform float uFlash; uniform vec3 uFlashC; uniform vec3 uRim;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `${armour ? 'float seen=(1.-cut.g)*smoothstep(0.,.0008,vColor.r+vColor.g+vColor.b); outgoingLight=outgoingLight*seen+uVein*cut.b; { vec3 pc=diffuseColor.rgb; outgoingLight+=pc*.16*smoothstep(.35,.7,dot(pc,vec3(.3,.59,.11)))*(1.-metalnessFactor)*(1.-plate); }' : '{ vec3 pc=diffuseColor.rgb; float pl=dot(pc,vec3(.3,.59,.11)); outgoingLight+=pc*.16*smoothstep(.35,.7,pl)*smoothstep(.45,.2,(pc.r-pc.b)/max(pc.r,.001)); } // porcelain lets a little light through'}
       { float rm=1.-saturate(dot(normal,normalize(vViewPosition))); outgoingLight+=uRim*${armour ? 'seen*' : ''}rm*rm*rm*(.5+.5*smoothstep(-.35,.45,normal.y)); }
       outgoingLight=mix(outgoingLight,uFlashC,uFlash);\n#include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => (armour ? 'plate' : 'char');
  return m;
}
export const glowMat = (k = GLOW) => {
  const m = new T.MeshBasicMaterial({ vertexColors: true });
  m.color.setScalar(k);
  return m;
};
// Three.js draws every shadow with one material and looks its program up again whenever a plain mesh follows an instanced
// or a skinned one. A material for each sort keeps that, and the garbage it makes, out of the frame.
{
  const d = () => new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }),
    many = d(),
    tinted = d(),
    boned = d();
  for (const [C, get] of [
    [T.InstancedMesh, (m) => (m.instanceColor ? tinted : many)],
    [T.SkinnedMesh, () => boned],
  ])
    Object.defineProperty(C.prototype, 'customDepthMaterial', {
      configurable: true,
      get() {
        return get(this);
      },
      set(value) {
        Object.defineProperty(this, 'customDepthMaterial', { value, writable: true, configurable: true });
      },
    });
}
// Layer 1 is for the sun alone: plain figures that cast the shadows of finer ones and are never seen themselves.
export const CASTER = 1;
export function castApart(scene, sun) {
  let cam;
  const sh = sun.shadow,
    was = sh.updateMatrices;
  scene.onBeforeRender = (r, s, c) => (cam = c).layers.disable(CASTER);
  // three.js has listed what it will draw by the time it asks for this, and asks the camera again who casts
  sh.updateMatrices = function (l, ...o) {
    cam?.layers.enable(CASTER);
    was.call(this, l, ...o);
  };
}
export function part(geo, mat) {
  const m = new T.Mesh(geo, mat);
  m.castShadow = true;
  return m;
}
export function disposeTree(o) {
  o.traverse((m) => {
    if (m.geometry && !m.geometry.userData.keep) m.geometry.dispose();
    if (m.isInstancedMesh) m.dispose(); // its matrices are buffers of their own
  });
  o.removeFromParent();
}
