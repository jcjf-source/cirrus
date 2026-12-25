// Shared rendering helpers: seeded random, noise, a geometry merger and the toon materials.
import * as T from './three.js';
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
  #ifdef TOON
    // a sky that is not violet gives half a metre more to its fog, and gets grey shadows from its clouds
    gl_FragColor.rgb*=mix(vec3(1.),fract(fogFar)>.25?vec3(.56,.59,.64):vec3(.66,.68,.90),cloudShade(vFP.xz)*smoothstep(-4.,0.,vFP.y));
  #endif
  float ff=max(smoothstep(52.,fogFar,vFogDepth),smoothstep(-3.,-26.,vFP.y)*.72); gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff);
#endif`;
// The soft edge of a shadow from five looks at the shadow map instead of seventeen: at this size the eye cannot tell,
// and on a phone it was a quarter of the work of every frame.
{
  const b = ') * ( 1.0 / 17.0 );',
    s = K.shadowmap_pars_fragment,
    i = s.indexOf('texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 )'),
    from = s.lastIndexOf('shadow = (', i),
    to = s.indexOf(b, i);
  const look = (x, y) => `texture2DCompare( shadowMap, shadowCoord.xy + vec2( ${x}, ${y} ) * vec2( dx1, dy1 ), shadowCoord.z )`;
  if (i > 0 && to > 0)
    K.shadowmap_pars_fragment =
      s.slice(0, from) +
      `shadow = ( ${look('0.', '0.')} + ${look('.38', '.92')} + ${look('-.92', '.38')} + ${look('-.38', '-.92')} + ${look('.92', '-.38')} ) * .2;` +
      s.slice(to + b.length);
}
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
export const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = (a) => a[Math.floor(Math.random() * a.length)];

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

// The toon ramp: cool shade, a warm blush where the light turns away, then two soft steps up to full sun.
const RAMP = [
    [0, 0.38, 0.4, 0.52],
    [0.4, 0.4, 0.42, 0.55],
    [0.47, 0.72, 0.58, 0.62],
    [0.6, 0.78, 0.68, 0.7],
    [0.68, 0.95, 0.92, 0.9],
    [0.82, 0.97, 0.95, 0.93],
    [0.9, 1, 1, 1],
    [1.01, 1, 1, 1],
  ],
  ramp = new T.DataTexture(new Uint8Array(64 * 4), 64, 1);
ramp.minFilter = ramp.magFilter = T.LinearFilter;
// Every material shares the one ramp, so a sky that wants shadows of another colour repaints it when it comes up.
export function setRamp(st) {
  st ||= RAMP;
  if (ramp.userData.st === st) return;
  ramp.userData.st = st;
  const d = ramp.image.data;
  for (let i = 0; i < 64; i++) {
    const u = i / 63,
      k = st.findIndex((q) => q[0] > u),
      a = st[k - 1],
      b = st[k];
    for (let c = 0; c < 4; c++) d[i * 4 + c] = c < 3 ? 255 * lerp(a[c + 1], b[c + 1], (u - a[0]) / (b[0] - a[0])) : 255;
  }
  ramp.needsUpdate = true;
}
setRamp();
K.gradientmap_pars_fragment = K.gradientmap_pars_fragment.replace('vec3( texture2D( gradientMap, coord ).r )', 'texture2D( gradientMap, coord ).rgb');

export const toon = (o = {}) => new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, ...o });

// Gilding and glaze. There is only the vertex colour to go by: what is bright, yellow and strong in hue is gold, what is
// bright and pale is porcelain, what is nearly black is steel. Gold gets a dark and a bright side like a painted highlight.
export const GLEAM = `
  { vec3 gc=diffuseColor.rgb; float gl=dot(gc,vec3(.3,.59,.11)), gs=(gc.r-gc.b)/max(gc.r,.001),
      gold=smoothstep(.07,.2,gl)*smoothstep(.5,.72,gs)*smoothstep(.36,.46,gc.g/max(gc.r,.001))*step(gc.g,gc.r),
      glaze=smoothstep(.5,.8,gl)*smoothstep(.4,.2,gs), steel=smoothstep(.05,.015,gl),
      gk=normal.y*.62+normal.x*-.3+normal.z*.12, gh=max(0.,dot(normal,vec3(-.36,.74,.57)));
    outgoingLight=mix(outgoingLight,outgoingLight*(.5+.85*smoothstep(-.1,.55,gk)),gold);
    outgoingLight+=vec3(1.,.86,.56)*pow(gh,14.)*.75*gold+vec3(1.,.97,.9)*(pow(gh,42.)*.42*glaze+pow(gh,9.)*.07*steel); }`;
// Real armour, for the hero alone. `mark` says where: x y a place in the engravings, z how much of it is metal (half: mail).
const PLATE = {
    vs: 'attribute vec3 mark; varying vec3 vMark; varying vec3 vBind;\n',
    fs: 'varying vec3 vMark; varying vec3 vBind; uniform sampler2D uCut; uniform vec3 uTrim; uniform vec3 uVein;\n',
    // bronze laid into the plate, a dark line round it, and rings where there is mail
    paint: `#include <color_fragment>
      float plate=smoothstep(.62,.9,vMark.z), mail=smoothstep(.3,.45,vMark.z)*(1.-plate); vec3 cut=texture2D(uCut,vMark.xy).rgb;
      diffuseColor.rgb*=1.-.8*cut.g; diffuseColor.rgb=mix(diffuseColor.rgb,uTrim,smoothstep(.3,.7,cut.r));
      { vec2 q=vec2(vBind.x+vBind.z,vBind.y)*150.; float f=smoothstep(1.4,.35,max(fwidth(q.x),fwidth(q.y)));
        diffuseColor.rgb*=mix(1.,.55+.9*smoothstep(-.2,.7,sin(q.x+3.14159*step(0.,sin(q.y*.5)))*sin(q.y)),mail*f); }`,
    // a painted sky for it to mirror: bright above, a hard dark horizon, warm ground
    shine: `{ vec3 w=normalize((vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz); float h=w.y+.1*w.x;
        vec3 env=mix(vec3(.62,.5,.4),vec3(.3,.29,.34),smoothstep(-.7,-.05,h)); env=mix(env,vec3(1.5,1.46,1.42),smoothstep(.12,.5,h));
        float on=plate*.8+mail*.35; outgoingLight=mix(outgoingLight,outgoingLight*(.35+env),on);
        outgoingLight+=vec3(1.,.95,.86)*pow(max(0.,dot(w,normalize(vec3(-.45,.8,.4)))),26.)*.34*on*(.35+diffuseColor.r); outgoingLight+=uVein*cut.b; }`,
  };
// Toon with a rim light and a hit-flash uniform, for anything that fights. armour: { cut, trim, vein } turns on the plate above.
export function charMat(rim = 0xffffff, strength = 0.5, armour = null) {
  const m = toon();
  m.side = T.DoubleSide;
  const u = (m.userData.u = {
    uFlash: { value: 0 },
    uFlashC: { value: new T.Color(0xffffff) },
    uRim: { value: new T.Color(rim).multiplyScalar(strength) },
  });
  if (armour) Object.assign(u, { uCut: { value: armour.cut }, uTrim: { value: new T.Color(armour.trim) }, uVein: { value: new T.Color(armour.vein) } });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    if (armour) {
      s.vertexShader = PLATE.vs + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMark=mark; vBind=position;');
      s.fragmentShader = PLATE.fs + s.fragmentShader.replace('#include <color_fragment>', PLATE.paint);
    }
    s.fragmentShader =
      'uniform float uFlash; uniform vec3 uFlashC; uniform vec3 uRim;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `${armour ? PLATE.shine : GLEAM}
       float rm=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6); outgoingLight+=uRim*smoothstep(.25,.6,rm);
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
// thin: only where the shape turns away from you, so that nothing shows through its gaps (skinned shapes only)
export function outlineMat(color, w = 0.025, thin = false) {
  const m = new T.MeshBasicMaterial({ color, side: T.BackSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position+normalize(normal)*${w.toFixed(4)};`);
    if (!thin) return;
    s.vertexShader = 'varying float vTurn;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvTurn=dot(normalize(transformedNormal),normalize(mvPosition.xyz));');
    s.fragmentShader = 'varying float vTurn;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif(vTurn>.62) discard;');
  };
  m.customProgramCacheKey = () => 'ol' + w + thin;
  return m;
}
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
export function part(geo, mat, ol) {
  const m = new T.Mesh(geo, mat);
  m.castShadow = true;
  if (ol) m.add(new T.Mesh(geo, ol));
  return m;
}
export function disposeTree(o) {
  o.traverse((m) => {
    if (m.geometry && !m.geometry.userData.keep) m.geometry.dispose();
    if (m.isInstancedMesh) m.dispose(); // its matrices are buffers of their own
  });
  o.removeFromParent();
}
