// Shared rendering helpers: seeded random, noise, a geometry merger and the materials.
import * as T from './three.js';
import { NOLIFT } from './lift.js';
export { T };

// Every lit surface shares this: drifting cloud shadows, and a haze that swallows whatever hangs below the islands.
// scene.fog.near carries the clock, so no material needs its own time uniform.
const K = T.ShaderChunk;
// A standalone review can share the game materials while still using Three's colour shadow maps.
export const stockShadow = K.shadowmap_pars_fragment;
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
    gl_FragColor.rgb*=mix(vec3(1.),fract(fogFar)>.85?vec3(.9,.91,.93):fract(fogFar)>.25?vec3(.7,.72,.8):vec3(.66,.68,.90),cloudShade(vFP.xz)*smoothstep(-4.,0.,vFP.y)*(abs(fract(fogFar)-.6)<.02?.25:1.));
  #endif
  // nothing on the island he stands on is touched, and beyond it every ten metres count. Over the Choir Stair the air is thin, and never closes
  float air=abs(fract(fogFar)-.8)<.02?min(.62,1.-exp(-max(vFogDepth-55.,0.)*.0044)):1.-exp(-max(vFogDepth-50.,0.)*.0095), ff=max(air,smoothstep(-3.,-26.,vFP.y)*(fract(fogFar)>.85?.4:.72)); vec3 fc=fogColor;
  // over the storm: pale gold mist rising round the cliffs, slate blue below it
  if(fract(fogFar)>.25&&fract(fogFar)<.85){ float fy=vFP.y+1.6*sin(vFP.x*.16+fogNear*.21+sin(vFP.z*.13)*1.7); fc=mix(fogColor,mix(fogColor*.6,fract(fogFar)>.7?vec3(.045,.04,.085):vec3(.055,.06,.08),.75),smoothstep(-9.,-22.,fy)); ff=max(air,smoothstep(-5.,-20.,fy)*.55+smoothstep(-15.,-27.,fy)*.25); }
  // over the Choir Stair whatever goes down ends in white mist before it meets the sheet of cloud
  if(abs(fract(fogFar)-.8)<.02){ float fy=vFP.y+2.2*sin(vFP.x*.11+fogNear*.17+sin(vFP.z*.09)*1.7), m=smoothstep(-7.,-21.,fy); fc=mix(fogColor,vec3(.175,.15,.27),m); ff=max(air,m); }
  // Leave one more crossing legible in the Silent Sea. Mist still lies thickest at the waterline
  // and closes before the camera stops drawing (420 m). Spars break the skyline further out.
  bool harbour=abs(fract(fogFar)-.84)<.015;
  if(harbour){
    vec3 V=normalize(vFP-cameraPosition); float over=V.y;
    float low=1.-smoothstep(-1.,16.,vFP.y);
    ff=1.-exp(-max(vFogDepth-41.,0.)*(.0065+.0033*low));
    ff=max(ff,smoothstep(176.,273.,vFogDepth));
    // brine.sky[1], sun and orb.dir. At the waterline the last
    // headland must vanish into the same light as the water itself.
    float n=max(0.,dot(V,normalize(vec3(-.5,.3,-.81))));
    vec3 horizon=vec3(.2423,.3140,.3278)+vec3(1.,.956,.871)*(.16*pow(n,7.)+.2*pow(n,60.));
    vec3 storm=mix(horizon,vec3(.1,.145,.16),smoothstep(.006,.064,over));
    fc=mix(fogColor,storm,smoothstep(45.,222.,vFogDepth));
    // and what is furthest off goes grain by grain, so that nothing is ever cut off or lights up against the clouds
    if(smoothstep(285.,330.,vFogDepth)+smoothstep(.02,.07,over)*smoothstep(202.,236.,vFogDepth)>fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*.98+.01) discard; }
  // whole metres past 215 say how far below the sky's own floor a level goes (The Winter Basilica).
  // round The Ivory Throne lies cold mist: it starts past the fight, thickens downwards, fills everything under the floors, and has closed before the camera stops drawing
  if(abs(fract(fogFar)-.88)<.008){ float vy=vFP.y+floor(fogFar)-215., fy=vy+2.4*sin(vFP.x*.09+fogNear*.17+sin(vFP.z*.08)*1.7), low=1.-smoothstep(-6.,26.,vy), m=smoothstep(-3.5,-22.,fy); ff=1.-exp(-max(vFogDepth-34.,0.)*(.0052+.0068*low)); ff=max(ff*.94,smoothstep(290.,420.,vFogDepth)); fc=mix(fogColor*.66,fogColor*.98,smoothstep(40.,260.,vFogDepth)); fc=mix(fc,fogColor*1.02,m); ff=max(ff,m*.94); { float bank=1.-smoothstep(-30.,34.,vy+5.*sin(vFP.x*.05+vFP.z*.04)); bank*=smoothstep(60.,170.,vFogDepth); float g=max(dot(normalize(vFP-cameraPosition),vec3(-.623,.362,-.694)),0.); g=g*g*g*g*g*g*g; fc=mix(fc,fogColor*1.36+vec3(1.,.87,.68)*.16*g,bank); ff=max(ff,bank*bank*.97); } fc=mix(fc,fogColor*1.2,smoothstep(250.,390.,vFogDepth));
    if(fract(fogFar)>.883){ float d=smoothstep(-9.,-27.,fy); fc=mix(fc,fogColor*1.25+vec3(.15,.14,.122),d); ff=max(ff,d); } // over the Foundry the cloud is pale: whatever goes down into it takes its colour, so that no foot shows against it
    if(smoothstep(396.,415.,vFogDepth)>fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*.98+.01) discard; }
  // the air is brighter and warmer on the side where the sun stands (orb.dir in data.js: ahead, and to the right)
  if(!harbour){ float fs=max(dot(normalize(vFP-cameraPosition),vec3(.36,.2,-.91)),0.); fs*=fs; fc*=1.+vec3(.42,.32,.14)*fs*fs*fs; }
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);
#endif`;
// a shadow falls where the thing is drawn, not where it stands (lift.js)
K.shadowmap_vertex = K.shadowmap_vertex.replace(/(vDirectionalShadowCoord\[ i \] = directionalShadowMatrix\[ i \] \* shadowWorldPosition;)/, '#ifdef LIFT\n shadowWorldPosition.y+=liftAt(worldPosition.xz);\n#endif\n$1');
// Shadows with a wide, soft edge. Four looks at the rim of the blur and one in the middle first: where all five agree, and
// that is nearly everywhere, there is no edge to soften. Only the edge itself pays for twelve more, turned at every pixel.
// The picture is a depth the card compares by itself, smoothly between four points (js/shadow.js). At its rim the shadows fade out,
// or into the picture of the whole level where there is one (js/shadow_far.js).
// Every material is handed these same two, by reference: a copy of the uniforms leaves alone what is no array and no texture.
export const FARSHADE = { map: { length: 1, 0: null }, fit: new Float32Array(12) };
{
  const s = K.shadowmap_pars_fragment,
    a = s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),
    b = s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', a);
  if (a > 0 && b > a)
    K.shadowmap_pars_fragment =
      s.slice(0, a) +
      `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
      shadow=soften(shadowMap,shadowCoord.xyz,shadowRadius/shadowMapSize);
      vec2 rim=min(shadowCoord.xy,1.-shadowCoord.xy); nigh=smoothstep(0.,.03,min(rim.x,rim.y));
    ` +
      s.slice(b);
  K.shadowmap_pars_fragment = K.shadowmap_pars_fragment.replace('uniform sampler2D directionalShadowMap', 'uniform sampler2DShadow directionalShadowMap').replace(
    /float getShadow\( sampler2D ([\s\S]*?)float shadow = 1\.0;([\s\S]*?)return mix\( 1\.0, shadow, shadowIntensity \);/,
    (_, head, body) => `uniform sampler2DShadow farShadow[1]; uniform vec4 farFit[3];
    float soften(sampler2DShadow map,vec3 at,vec2 sr){
      #define LOOK(o) textureLod(map,vec3(at.xy+(o)*sr,at.z),0.)
      float s=LOOK(vec2(0.))+LOOK(vec2(.38,.92))+LOOK(vec2(-.92,.38))+LOOK(vec2(-.38,-.92))+LOOK(vec2(.92,-.38));
      if(s>.02&&s<4.98){
        float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
        for(int i=0;i<12;i++){ float f=float(i)+.5, q=f*2.39996+g; s+=LOOK(vec2(cos(q),sin(q))*sqrt(f/12.)); }
        s/=17.;
      } else s*=.2;
      return s;
    }
    float farShade(vec3 c){
      vec3 p=vec3(dot(farFit[0].xyz,vec3(c.xy,1.)),dot(farFit[1].xyz,vec3(c.xy,1.)),c.z*farFit[2].x+farFit[2].y);
      vec2 rim=min(p.xy,1.-p.xy); float s=1., k=p.z>1.?0.:farFit[0].w*smoothstep(0.,.01,min(rim.x,rim.y));
      if(k>0.) s=mix(1.,soften(farShadow[0],p,farFit[2].zw),k);
      return s;
    }
    float getShadow( sampler2DShadow ${head}float shadow = 1.0; float nigh = 0.0;${body}if(nigh<1.) shadow=mix(farShade(shadowCoord.xyz),shadow,nigh);
    return mix( 1.0, shadow, shadowIntensity );`,
  );
  for (const { uniforms: u } of Object.values(T.ShaderLib)) if (u.directionalShadowMap) Object.assign(u, { farShadow: { value: FARSHADE.map }, farFit: { value: FARSHADE.fit } });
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
import { rng } from './random.js';
export { rand, pick, rng } from './random.js';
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
// x: 1 while a picture is drawn that is only ever seen blurred in a floor. Grain, soot and lamplight are then left out, by the
// same programs, so nothing has to be compiled twice
export const EASY = new T.Vector2();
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
  EASY.clone = () => EASY;
  Object.assign(T.ShaderLib.physical.uniforms, { uGrain: { value: tex }, uShade: { value: SHADE }, uEasy: { value: EASY } });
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
K.roughnessmap_pars_fragment += pars + 'uniform sampler2D uGrain; uniform vec2 uEasy; vec2 gH=vec2(0.); vec4 gA=vec4(.5,.5,1.,.5); float gP=.5, wetness=0.;\n';
K.roughnessmap_fragment += `
#if defined( FLAT ) && defined( USE_NORMALMAP_TANGENTSPACE )
  vec4 laid=texture2D(normalMap,vNormalMapUv); // see relief(): how a floor lies, and how much of its polish it has kept
#endif
#if defined( STANDARD ) && defined( GRAIN )
  if(uEasy.x<.5){
    // from whichever side the surface faces most. All four pixels of a block ask for the middle of the block and so agree on it,
    // or the ones along the seam would read the picture at a wrong size; that is cheaper than telling the card the size
    vec2 mid=.5-step(.5,fract(gl_FragCoord.xy*.5)); vec3 a=abs(vGn+dFdx(vGn)*mid.x+dFdy(vGn)*mid.y);
    vec2 q=a.y>max(a.x,a.z)?vGp.xz:a.x>a.z?vGp.zy:vGp.xy, x=dFdx(q), y=dFdy(q);
    gA=texture2D(uGrain,q*GRAIN); vec4 b=texture2D(uGrain,q.yx*GRAIN*.23+.37); gP=b.a;
    vec2 s=(gA.rg*2.-1.)*BUMP, w=(b.gr*2.-1.)*BUMP*.8; gH=vec2(dot(s+w,x),dot(s+w,y));
    float pit=1.-gA.b; roughnessFactor=mix(.65,.92,clamp(gP*.8+pit*.6-.1,0.,1.))*roughness;
    #if defined( FLAT ) && defined( USE_NORMALMAP_TANGENTSPACE )
      // polished in the middle of a slab, worn dull along its joints and breaks
      roughnessFactor=mix(.4,.95,clamp((1.-laid.a)*1.15+pit*.35+gP*.5-.2,0.,1.))*roughness;
    #endif
    diffuseColor.rgb*=mix(vec3(.9,.905,.93),vec3(1.1,1.085,1.05),smoothstep(.25,.75,gP))*(1.04-.3*pit);
    #ifndef FLAT
    // how the surface bends: soot gathers where it folds in, and what stands out is rubbed pale
    vec3 px=dFdx(vViewPosition), py=dFdy(vViewPosition); float cv=-dot(dFdx(vNormal),px)/max(dot(px,px),1e-7)-dot(dFdy(vNormal),py)/max(dot(py,py),1e-7);
    diffuseColor.rgb*=1.-.42*smoothstep(1.,14.,-cv)+.16*smoothstep(5.,22.,cv);
    #endif
  }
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
      float pool=smoothstep(.585,.655,texture2D(uGrain,vGp.xz*.021+.13).a*.68+gP*.26+.05*gA.a+.06*(1.-laid.a));
      diffuseColor.rgb*=1.-.45*pool; roughnessFactor=mix(roughnessFactor*.72,.1,pool); gH*=1.-.93*pool; wetness=pool;
    #endif
  }
#endif`;
K.normal_fragment_maps += `
#ifdef WET
  normal=normalize(mix(normal,nonPerturbedNormal,wetness*.92)); // water lies level over whatever is laid under it
#endif
#if defined( STANDARD ) && defined( GRAIN )
  { vec3 sx=dFdx(vViewPosition), sy=dFdy(vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float d=dot(sx,r1);
    normal=normalize(abs(d)*normal-sign(d)*(gH.x*r1+gH.y*r2)+normal*1e-9); }
#endif`;
// A lamp that does not reach this far has nothing to add
K.lights_fragment_begin = K.lights_fragment_begin.replace(
  /(getPointLightInfo\([\s\S]*?)(RE_Direct\([^;]*;)/,
  '$1\n#ifdef STANDARD\n if(directLight.visible&&uEasy.x<.5)\n#endif\n $2\n#ifdef WET\n if(directLight.visible&&wetness>.01) reflectedLight.directSpecular+=pointLight.color*wetness*smoothstep(1.,.55,pointLight.distance>0.?length(pointLight.position-geometryPosition)/pointLight.distance:0.)*flame(pointLight.position,geometryPosition,reflect(-geometryViewDir,geometryNormal));\n#endif\n',
);
// Gold in a floor used to sparkle as he walked: where the relief turns faster than the pixels can follow, one pixel in ten meets the
// light by chance. What a pixel cannot show of the slope is counted as roughness instead, both what was lost between it and the
// next (Tokuyoshi and Kaplanyan) and what was lost when the relief was made small (Toksvig: normals that disagree average short)
K.lights_physical_fragment = K.lights_physical_fragment.replace(
  /vec3 dxy = [\s\S]*?material\.roughness = min\( material\.roughness, 1\.0 \);/,
  `vec3 nX=dFdx(normal), nY=dFdy(normal); float vary=.25*(dot(nX,nX)+dot(nY,nY)), geometryRoughness=0.;
  #ifdef USE_NORMALMAP_TANGENTSPACE
    vary+=.5*(1.-wetness)*max(0.,1./max(slope,.3)-1.01); // water hides the relief under it
  #endif
  material.roughness=max(roughnessFactor,.0525); material.roughness=sqrt(sqrt(min(1.,pow4(material.roughness)+min(2.*vary,.18))));`,
);
K.normal_fragment_maps = K.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz', '#ifndef FLAT\n vec4 laid=texture2D(normalMap,vNormalMapUv);\n#endif\n vec3 mapN = laid.xyz').replace(
  'mapN.xy *= normalScale;',
  'float slope=length(mapN); mapN.xy *= normalScale;',
);
// the sky is mirrored, but the hemisphere light already fills the shade, so nothing is lit by the sky twice
K.lights_fragment_maps = K.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '');
K.lights_physical_pars_fragment =
  `uniform vec3 uShade;
  #ifdef WET
    // A fire is no point: it stands a metre high, and that is how standing water shows it. How near does the way the eye goes on from the water come to it?
    float flame(vec3 at, vec3 p, vec3 r){ vec3 up=viewMatrix[1].xyz, w=p-at; float b=dot(r,up), d=dot(r,w), e=dot(up,w), s=clamp((e-b*d)/max(1.-b*b,.01),-.15,1.1);
      vec3 to=w-up*s; float t=max(-dot(to,r),0.), l=length(to+r*t)/((.3-.13*s)+.035*t); return .1*exp(-l*l); }
  #endif
` +
  K.lights_physical_pars_fragment.replace(
    'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}',
    `reflectedLight.directDiffuse += directLight.color*mix(uShade,vec3(1.),smoothstep(-.3,.86,dot(geometryNormal,directLight.direction)))*BRDF_Lambert(material.diffuseColor);\n}`,
  );

// a painter gives standing water more sky than physics would, or from above it is only a stain
K.lights_fragment_end += '\n#ifdef WET\n reflectedLight.indirectSpecular*=1.+10.*wetness*(1.-metalnessFactor)*(.3+.7*smoothstep(.01,.14,diffuseColor.g));\n#endif\n';

// kind: 'stone' for what is built, 'metal' for what may be gilded, 'inlay' for gold in a floor, 'wet' for one it has rained on, 'figure' for what lives
// (finer grain), 'soft' for leaves, grass and cloth, which have none
const KIND = {
  stone: { GRAIN: '.4', BUMP: '.36' },
  metal: { GRAIN: '.4', BUMP: '.36', METAL: 1 },
  inlay: { GRAIN: '.4', BUMP: '.24', METAL: 2, FLAT: 1 },
  wet: { GRAIN: '.4', BUMP: '.24', METAL: 2, FLAT: 1, WET: 1 },
  figure: { GRAIN: '1.1', BUMP: '.32', METAL: 1 },
  soft: {},
};
export const pbr = (o = {}, kind = 'stone') => {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, ...o });
  Object.assign(m.defines, KIND[kind]);
  return m;
};
// A normal map read off a painting: what is dark lies deep, what is bright stands proud. Its fourth channel says how much polish is
// left, all of it on an even slab and none along an edge. soft: thin lines are rounded first, or slanting ones look like rope
export function relief(pic, k = 1, w = pic.width / 2, h = pic.height / 2, soft = false) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(pic, 0, 0, w, h);
  const s = x.getImageData(0, 0, w, h).data,
    L = new Float32Array(w * h),
    out = new Uint8Array(w * h * 4);
  for (let i = 0, o = 0; i < L.length; i++, o += 4) L[i] = ((s[o] * 0.35 + s[o + 1] * 0.5 + s[o + 2] * 0.15) * s[o + 3]) / 255;
  if (soft) {
    const up = L.slice(0, w);
    for (let j = 0, i = 0; j < h; j++) {
      let was = L[i];
      for (let q = 0; q < w; q++, i++) {
        const v = L[i],
          down = j < h - 1 ? L[i + w] : v;
        // the row above has been done already, so what it was is kept
        L[i] = (up[q] + was + 2 * v + (q < w - 1 ? L[i + 1] : v) + down) / 6;
        up[q] = was = v;
      }
    }
  }
  // how broken the ground is, over blocks of eight
  const B = 8,
    gw = Math.ceil(w / B),
    gh = Math.ceil(h / B),
    rough = new Float32Array(gw * gh);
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
      rough[(j >> 3) * gw + (q >> 3)] += Math.min(1, Math.abs(a) + Math.abs(b));
      out[i * 4] = 128 + a * n;
      out[i * 4 + 1] = 128 + b * n;
      out[i * 4 + 2] = 128 + n;
    }
  }
  for (let j = 0, o = 3; j < h; j++) {
    const y = (j + 0.5) / B - 0.5,
      y0 = Math.max(0, Math.floor(y)),
      y1 = Math.min(gh - 1, y0 + 1) * gw,
      v = Math.max(0, y - y0);
    for (let q = 0; q < w; q++, o += 4) {
      const e = (q + 0.5) / B - 0.5,
        x0 = e < 0 ? 0 : e | 0,
        x1 = x0 < gw - 1 ? x0 + 1 : x0,
        u = e < 0 ? 0 : e - x0,
        p = rough[y0 * gw + x0],
        r = rough[y1 + x0];
      out[o] = 255 * Math.max(0, 1 - (0.05 * ((p + (rough[y0 * gw + x1] - p) * u) * (1 - v) + (r + (rough[y1 + x1] - r) * u) * v)));
    }
  }
  const t = new T.DataTexture(out, w, h);
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = t.flipY = t.needsUpdate = true;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
// a smudge without an edge, to be drawn at any size; making a new gradient for every cloud in a stone takes far longer
const puffs = {};
export const puff = (col) =>
  (puffs[col] ??= (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d', { willReadFrequently: true }),
      g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, `rgba(${col},1)`);
    g.addColorStop(0.5, `rgba(${col},.5)`);
    g.addColorStop(1, `rgba(${col},0)`);
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return c;
  })());
// The island and the portrait studio share a generator and its blur targets.
// Each call still owns a separate reflection map.
const generators = new WeakMap();
export function reflections(r, scene, blur) {
  if (!generators.has(r)) {
    const generator = new T.PMREMGenerator(r);
    generators.set(r, generator);
    r.domElement.addEventListener('webglcontextlost', () => {
      generator.dispose();
      generators.delete(r);
    }, { once: true });
  }
  return generators.get(r).fromScene(scene, blur);
}

// The sky as metal sees it: a wide warm light on one side, a pale band low down, dark cloud above and stone below.
let dome;
export function mirror(r, { top = 0x262b3a, low = 0xe2c184, ground = 0x6b5a4c, sun = 0xfff6e6, dir = [-22, 19, 13] } = {}) {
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
          fragmentShader: `varying vec3 v; uniform vec3 top,low,gr,sun,d;
            float h(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
            float N(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
            float fbm(vec3 p){ return N(p)*.5+N(p*2.1+3.)*.27+N(p*4.3+7.)*.15+N(p*8.9+1.)*.08; }
            void main(){ vec3 n=normalize(v); float s=max(0.,dot(n,d)), side=smoothstep(-.9,.9,dot(n,d));
            vec3 c=mix(low*.95,top*1.5+.06,smoothstep(.04,.62,n.y));
            // banks of cloud: gaps of light between them, their undersides dark, their edges lit on the side of the sun
            vec3 p=vec3(n.x,n.y*1.7,n.z)*2.3; p+=.7*vec3(N(p+5.),N(p+9.),N(p+13.)); float q=fbm(p), lit=fbm(p+d*.35), up=smoothstep(.02,.3,n.y);
            c*=mix(1.,.5+1.05*smoothstep(.34,.66,q),up); c+=(low*.55+sun*.12)*up*smoothstep(.02,.16,q-lit)*(.35+.65*side);
            c=mix(gr*.32,c,smoothstep(-.22,.1,n.y)); c*=.62+.5*side;
            // a hard bright line along the horizon is what tells the eye that a thing is metal
            c+=low*.55*exp(-pow(abs(n.y-.03)*17.,2.));
            // The clouds part once more over the far rim, where the eye goes on to from any floor he walks on: gold in the paving and
            // rain standing on it have something to show
            float night=1.-smoothstep(.06,.3,dot(top,vec3(.3,.6,.1))); c+=(low*.5+sun*.5)*mix(.3,1.,night)*(.03+.6*smoothstep(.42,.58,q))*pow(max(0.,dot(n,normalize(vec3(.24,.74,-.63)))),7.);
            // and under a dark sky fires burn all round, low down
            float a=atan(n.z,n.x); c+=night*vec3(1.5,.52,.12)*pow(.5+.5*sin(a*5.+1.+1.3*sin(a*2.)),7.)*exp(-pow((n.y+.09)*8.5,2.));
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
  return reflections(r, dome, 0.02);
}
// Real armour, for the hero alone. `mark` says where: x y a place in the engravings, z how much of it is metal (half: mail).
const PLATE = {
    vs: 'attribute vec3 mark; attribute float wear; varying vec3 vMark; varying vec3 vBind; varying float vWear;\n',
    fs: 'varying vec3 vMark; varying vec3 vBind; varying float vWear; uniform sampler2D uCut; uniform vec3 uTrim; uniform vec3 uVein; uniform float uHone; uniform float uMail;\n',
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
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*1.8+vec3(.152,.149,.163),diffuseColor.rgb*2.,br),plate+mail*.6); gH*=1.-.7*plate;
        // the soot is rubbed off wherever a plate stands out, and there it is bright steel
        float bare=vWear*plate*(1.-br)*(.4+.6*smoothstep(.3,.7,gP))*.7;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.42,.445),bare); roughnessFactor=mix(roughnessFactor,.33,bare); }`,
  };
// What everybody who fights has besides: `edge` is how far a place turns away from whoever is looking, `lit` how much of the sun gets there.
const LIT = {
  fs: `uniform float uFlash; uniform vec3 uFlashC; uniform vec3 uRim;
  // a blow whitens him, but as a lamp would: he keeps his planes and his outline
  #define FLASH (uFlashC*(low+.8*pow2(saturate(dot(normal,vec3(-.36,.72,.6))))+.7*edge*edge))
`,
  // An engraved plate a few pixels wide holds more slopes than one pixel can show, and glitters as he moves. How much the normal turns from
  // one pixel to the next goes into the roughness instead (Tokuyoshi and Kaplanyan), which also keeps the plates crisper than three's own guess.
  // Only where there is a sky: the portrait (js/darkroom.js) has none, and all the exposures it wants
  smooth: `#include <lights_physical_fragment>
  float steady=1.;
  #if NUM_HEMI_LIGHTS > 0
    { vec3 nx=dFdx(nonPerturbedNormal), ny=dFdy(nonPerturbedNormal); steady=1./(1.+40.*(dot(nx,nx)+dot(ny,ny))); nx=dFdx(normal); ny=dFdy(normal); float a=max(roughnessFactor,.0525); a*=a; material.roughness=sqrt(sqrt(min(1.,a*a+min((dot(nx,nx)+dot(ny,ny)),.35)))); }
  #endif`,
  // His outline takes its light from the place he stands in: the sky from above, the floor from below, the sun on its own side and
  // whatever burns nearby. uRim is how much of it he gives back
  rim: `float low=.32;
  #ifdef USE_FOG
    if(fract(fogFar)>.85) low=.05; // on white ground white alone would hide him: there it is his shading that jumps
  #endif
  vec3 about=vec3(1.); float edge=1.-saturate(dot(normal,geometryViewDir)), rim=1.-saturate(dot(nonPerturbedNormal,geometryViewDir));
  #if NUM_HEMI_LIGHTS > 0
    { vec3 sun=directionalLights[0].color, by=directLight.color; float nl=dot(normal,directionalLights[0].direction), lit=by.g/max(sun.g,1e-4);
      about=mix(hemisphereLights[0].groundColor*.5,hemisphereLights[0].skyColor,.5+.5*dot(normal,hemisphereLights[0].direction))*2.6/(.4+hemisphereLights[0].skyColor.g)+by*smoothstep(-.1,.75,nl)*1.1;
      #if NUM_POINT_LIGHTS > 0
        for(int i=0;i<NUM_POINT_LIGHTS;i++){ getPointLightInfo(pointLights[i],geometryPosition,directLight); about+=directLight.color*smoothstep(-.2,.7,dot(normal,directLight.direction))*.5; }
      #endif
      // wax, petals and thin porcelain: where the sun leaves them it comes through in their own colour
      vec3 pc=diffuseColor.rgb; outgoingLight+=pc*pc*sun*(.25+.75*lit)*(1.-metalnessFactor)*smoothstep(.12,.5,dot(pc,vec3(.3,.59,.11)))*smoothstep(-.55,-.05,nl)*smoothstep(.5,.05,nl)*.1; }
  #endif
`,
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
      s.vertexShader = PLATE.vs + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMark=mark; vWear=wear; vBind=position;');
      s.fragmentShader = PLATE.fs + s.fragmentShader.replace('#include <color_fragment>', PLATE.paint).replace('#include <metalnessmap_fragment>', PLATE.metal);
    }
    s.fragmentShader =
      LIT.fs +
      s.fragmentShader.replace('#include <lights_physical_fragment>', LIT.smooth).replace(
        '#include <opaque_fragment>',
        `${LIT.rim}${armour ? 'float seen=(1.-cut.g)*smoothstep(0.,.0008,vColor.r+vColor.g+vColor.b); outgoingLight=outgoingLight*seen+uVein*cut.b; { vec3 pc=diffuseColor.rgb; outgoingLight+=pc*.16*smoothstep(.35,.7,dot(pc,vec3(.3,.59,.11)))*(1.-metalnessFactor)*(1.-plate); }' : '{ vec3 pc=diffuseColor.rgb; float pl=dot(pc,vec3(.3,.59,.11)); outgoingLight+=pc*.16*smoothstep(.35,.7,pl)*smoothstep(.45,.2,(pc.r-pc.b)/max(pc.r,.001)); } // porcelain lets a little light through'}
       outgoingLight+=uRim*${armour ? 'seen*' : ''}about*rim*rim*rim*steady;
       outgoingLight=mix(outgoingLight,FLASH,uFlash);\n#include <opaque_fragment>`,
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
// or a skinned one. A material for each sort keeps that, and the garbage it makes, out of the frame. Only the depth is kept (js/shadow.js).
{
  const d = () => Object.assign(new T.MeshDepthMaterial(), { colorWrite: false }),
    sorts = [d(), d(), d(), d()], // plain, many, many in their own colours, boned
    cut = sorts.map(() => new WeakMap()), // leaves and railings are cut out by their own picture
    sort = (m) => (m.isSkinnedMesh ? 3 : m.isInstancedMesh ? (m.instanceColor ? 2 : 1) : 0);
  Object.defineProperty(T.Mesh.prototype, 'customDepthMaterial', {
    configurable: true,
    get() {
      const k = sort(this),
        m = this.material;
      if (!(m.alphaTest > 0 && (m.map || m.alphaMap))) return sorts[k];
      let q = cut[k].get(m);
      if (!q) cut[k].set(m, (q = d()));
      return q;
    },
    set(value) {
      Object.defineProperty(this, 'customDepthMaterial', { value, writable: true, configurable: true });
    },
  });
}
// Layer 1 is for the sun alone: plain figures that cast the shadows of finer ones and are never seen themselves.
export const CASTER = 1;
// A repeated object can have a simpler silhouette in a blurred reflection.
// Ordinary meshes on layer zero stay visible in both cameras.
export const DIRECT = 2, REFLECTED = 3;
export function part(geo, mat) {
  const m = new T.Mesh(geo, mat);
  m.castShadow = true;
  return m;
}
// On context loss the CPU models stay intact. Let Three drop the old GPU
// handles and their disposal callbacks now, before the restored renderer
// uploads the same geometry. Shared pieces are released only once.
export function releaseMeshes(...roots) {
  const resources = new Set();
  const add = m => {
    if (!m) return;
    resources.add(m);
    if (m.map && !m.map.isRenderTargetTexture) resources.add(m.map);
  };
  for (const root of roots) root?.traverse(o => {
    if (o.geometry) resources.add(o.geometry);
    if (o.isInstancedMesh) resources.add(o);
    if (o.skeleton?.boneTexture) resources.add(o.skeleton.boneTexture);
    if (Array.isArray(o.material)) o.material.forEach(add);
    else add(o.material);
  });
  for (const resource of resources) resource.dispose();
}

export function disposeTree(o) {
  o.traverse((m) => {
    if (m.geometry && !m.geometry.userData.keep) m.geometry.dispose();
    if (m.isInstancedMesh) m.dispose(); // its matrices are buffers of their own
  });
  o.removeFromParent();
}
