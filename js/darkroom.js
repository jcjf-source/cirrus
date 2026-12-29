// How the portrait on the Gear screen and in the Armoury is taken. He stands still and is drawn once, so nothing here has to be fast:
// the shutter opens many times, each time with the lamp and the sky in a slightly different place, and what falls on the film adds up to
// soft shadows, dark hollows and clean edges. The game itself uses none of this.
import { T, rng, reflections } from './gfx.js';
import { sheet } from './painted.js';
import * as LIFT from './lift.js';

const K = T.ShaderChunk;

// The cloth is fully usable with or without the thread painting. Both
// panels share the same optional texture, even across a context restore.
const thread = { value: null };
export function warmThread() {
  if (!thread.value) return sheet('art/gear/gladiator-thread.webp').then(t => thread.value = t, () => null);
}

/* ---------- surfaces ---------- */
// What years of blows do to steel. red: height. green: how rubbed it is. blue: the dirt that stays in the hollows
let worn;
function steel() {
  if (worn) return worn;
  const S = 1024,
    R = rng(4711),
    sheet = (base) => {
      const c = document.createElement('canvas');
      c.width = c.height = S;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.fillStyle = base;
      x.fillRect(0, 0, S, S);
      x.lineCap = 'round';
      return x;
    },
    // whatever crosses an edge comes back in on the other side
    tile = (x, X, Y, r, f) => {
      for (const a of [-S, 0, S])
        for (const b of [-S, 0, S]) {
          if (X + a < -r || X + a > S + r || Y + b < -r || Y + b > S + r) continue;
          x.setTransform(1, 0, 0, 1, X + a, Y + b);
          f(x);
        }
      x.setTransform(1, 0, 0, 1, 0, 0);
    },
    blob = (x, r, v, a, squash = 1) => {
      const g = x.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, `rgba(${v},${v},${v},${a})`);
      g.addColorStop(0.55, `rgba(${v},${v},${v},${a * 0.55})`);
      g.addColorStop(1, `rgba(${v},${v},${v},0)`);
      x.fillStyle = g;
      x.scale(1, squash);
      x.fillRect(-r, -r, r * 2, r * 2);
    },
    high = sheet('#808080'),
    rub = sheet('#707070'),
    dirt = sheet('#303030');
  // planished: hundreds of shallow hammer marks, lapping over one another
  for (let i = 0; i < 900; i++) {
    const r = R(18, 44), v = R() < 0.72 ? 0 : 255, a = R(0.05, 0.15);
    tile(high, R(S), R(S), r, (x) => blob(x, r, v, a));
  }
  for (let i = 0; i < 130; i++) {
    const r = R(40, 150), v = i % 2 ? 255 : 0, a = R(0.1, 0.34), X = R(S), Y = R(S), k = R(0.5, 1);
    tile(rub, X, Y, r, (x) => blob(x, r, v, a, k));
    tile(dirt, R(S), R(S), r, (x) => blob(x, r, 255 - v, a * 0.8, k));
  }
  // where the smith polished it, all one way and then all the other
  for (let i = 0; i < 5200; i++) {
    const l = R(20, 120), a = (i % 3 ? 0.35 : -0.9) + R(-0.12, 0.12), v = i % 2 ? 255 : 0, o = R(0.02, 0.085), w = R(0.5, 1.3);
    tile(rub, R(S), R(S), l, (x) => {
      x.rotate(a);
      x.strokeStyle = `rgba(${v},${v},${v},${o})`;
      x.lineWidth = w;
      x.beginPath();
      x.moveTo(-l / 2, 0);
      x.lineTo(l / 2, 0);
      x.stroke();
    });
  }
  // cuts: a dark groove with a bright burr beside it
  for (let i = 0; i < 520; i++) {
    const l = R() ** 2.4 * 150 + 12, a = R(Math.PI), deep = R(0.15, 0.6) * (i % 9 ? 0.7 : 1.5), w = R(0.6, i % 9 ? 1.4 : 2.8), b = R(-0.12, 0.12) * l;
    const X = R(S), Y = R(S), cut = (x, dy, v, o, W) => {
      x.rotate(a);
      x.strokeStyle = `rgba(${v},${v},${v},${Math.min(1, o)})`;
      x.lineWidth = W;
      x.beginPath();
      x.moveTo(-l / 2, dy);
      x.quadraticCurveTo(0, b + dy, l / 2, dy);
      x.stroke();
    };
    tile(high, X, Y, l, (x) => cut(x, w, 255, deep * 0.4, w));
    tile(high, X, Y, l, (x) => cut(x, 0, 0, deep, w));
    tile(rub, X, Y, l, (x) => cut(x, 0, 255, deep * 0.9, w * 1.2));
  }
  // pits, each with its rust
  for (let i = 0; i < 420; i++) {
    const r = R() ** 4 * 7 + 1, X = R(S), Y = R(S), k = R(0.6, 1);
    tile(high, X, Y, r, (x) => blob(x, r, 0, 0.36, k));
    tile(dirt, X, Y, r * 2.4, (x) => blob(x, r * 2.4, 255, 0.45, k));
  }
  const [a, b, c] = [high, rub, dirt].map((x) => x.getImageData(0, 0, S, S).data),
    out = new Uint8Array(S * S * 4);
  for (let i = 0; i < out.length; i += 4) {
    out[i] = a[i];
    out[i + 1] = b[i];
    out[i + 2] = c[i];
    out[i + 3] = 255;
  }
  worn = new T.DataTexture(out, S, S);
  Object.assign(worn, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
  return worn;
}

const COMMON = `
  uniform sampler2D uWorn;
  // from whichever sides the surface faces, at three places at once: here, one pixel across and one pixel up
  vec3 wornAt(vec3 p, vec3 w){ return texture2D(uWorn,p.zy).rgb*w.x+texture2D(uWorn,p.xz+.31).rgb*w.y+texture2D(uWorn,p.xy+.67).rgb*w.z; }
  vec3 bent(vec3 n, vec2 dh){ vec3 sx=dFdx(vViewPosition), sy=dFdy(vViewPosition), a=cross(sy,n), b=cross(n,sx); float d=dot(sx,a);
    return normalize(abs(d)*n-sign(d)*(dh.x*a+dh.y*b)+n*1e-9); }
`,
  // the light of the sky reaches a place only from where it can see out: the second lamp stands somewhere else in every exposure
  OPEN = `
  float open=1.;
  #if NUM_DIR_LIGHT_SHADOWS > 1
  { DirectionalLightShadow q=directionalLightShadows[1]; open=getShadow(directionalShadowMap[1],q.shadowMapSize,q.shadowIntensity,q.shadowBias,q.shadowRadius,vDirectionalShadowCoord[1]);
    open*=clamp(dot(geometryNormal,directionalLights[1].direction)*4.,0.,4.); }
  #endif
  reflectedLight.indirectDiffuse*=open; reflectedLight.indirectSpecular*=mix(.12,1.,open);
`;
// light that falls away as it really does, not in the game's one long slope
const TRUE_FALL = () => K.lights_physical_pars_fragment.replace(/mix\(uShade,vec3\(1\.\),smoothstep\(-\.3,\.86,dot\(geometryNormal,directLight\.direction\)\)\)/, '(uShade+(1.-uShade)*dotNL)');

export function finish(mat, kind) {
  const was = mat.onBeforeCompile,
    key = mat.customProgramCacheKey();
  mat.onBeforeCompile = (s) => {
    was(s);
    s.uniforms.uWorn = { value: steel() };
    s.uniforms.uShade = { value: new T.Color(0, 0, 0) };
    let f = s.fragmentShader;
    const put = (a, b) => {
      if (!f.includes(a)) throw Error('darkroom: ' + a);
      f = f.replace(a, () => b);
    };
    put('void main() {', COMMON + 'void main() {');
    put('#include <lights_physical_pars_fragment>', TRUE_FALL());
    put('#include <aomap_fragment>', OPEN);
    if (kind === 'armour') {
      // The underlying rig and outfit are the same ones used in combat.
      // Carry the finish of each equipped slot into the close-up.
      s.vertexShader = 'attribute float finishTier; varying float vTier;\n' +
        s.vertexShader.replace('void main() {', 'void main() { vTier=finishTier;');
      f = '#define FITTING\nvarying float vTier;\n' + f;
    }
    if (kind === 'plate' || kind === 'armour') {
      put(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        vec3 wn=pow(abs(normalize(vFace)),vec3(5.)); wn/=wn.x+wn.y+wn.z;
        vec3 wp=vBind*2.3, w0=wornAt(wp,wn), wx=wornAt(wp+dFdx(wp),wn), wy=wornAt(wp+dFdy(wp),wn);
        float firm=max(plate,mail)*(1.-laid);
        // hammered and scored
        vec2 dh=vec2(wx.r-w0.r,wy.r-w0.r)*mix(.0007,.0062,firm)*(1.-.7*laid);
        // cloth is woven, and creased; hide is not
        float hide=smoothstep(.3,.5,(diffuseColor.r-diffuseColor.b)/max(diffuseColor.r,.001)), wool=(1.-firm)*(1.-laid)*(1.-hide);
        if(wool>.05){ vec2 q=vec2(vBind.x+vBind.z,vBind.y)*vec2(430.,500.), a=dFdx(q), b=dFdy(q); float f=smoothstep(2.4,.7,max(length(a),length(b)));
          #define WEFT(z) (sin((z).x)*sin((z).y))
          dh+=vec2(WEFT(q+a)-WEFT(q),WEFT(q+b)-WEFT(q))*.0006*f*wool;
          vec3 p=vBind*vec3(1.5,.45,1.5), h=wornAt(p,wn); dh+=vec2(wornAt(p+dFdx(p),wn).r-h.r,wornAt(p+dFdy(p),wn).r-h.r)*.016*wool; }
        // the inlay stands proud of the plate, in a groove of its own
        { vec2 ex=dFdx(vMark.xy), ey=dFdy(vMark.xy); vec3 c0=texture2D(uCut,vMark.xy).rgb, cx=texture2D(uCut,vMark.xy+ex).rgb, cy=texture2D(uCut,vMark.xy+ey).rgb;
          dh+=vec2((cx.r-cx.g*.7)-(c0.r-c0.g*.7),(cy.r-cy.g*.7)-(c0.r-c0.g*.7))*.0034*plate*(1.-laid); }
        // rings of mail, each over the next
        if(mail>.05&&laid<.5){ vec2 q=vec2(vBind.x+vBind.z,vBind.y)*uMail, a=dFdx(q), b=dFdy(q);
          #define RING(z) (sin((z).x+3.14159*step(0.,sin((z).y*.5)))*sin((z).y))
          float f=smoothstep(1.6,.4,max(length(a),length(b))); dh+=vec2(RING(q+a)-RING(q),RING(q+b)-RING(q))*.0016*mail*f; }
        // what the painter made bright stands out, and what he made dark lies deep
        if(laid>.5){ vec3 n=normalize(vFace), w=abs(n); w*=w*w; w+=1e-4; float turned=w.x/(w.x+w.z);
          vec4 L=vec4(n.z>0.?vArt.xy:vArt2.xy,vArt.zw), a=dFdx(L), b=dFdy(L); const vec3 y=vec3(.3,.59,.11);
          #define LUM(z) sqrt(dot(mix(suit((z).xy),suit((z).zw),turned),y))
          float h=LUM(L); dh+=clamp(vec2(LUM(L+a)-h,LUM(L+b)-h),-.35,.35)*.0040; }
        normal=bent(normal,dh);`,
      );
      put(
        '#include <lights_physical_fragment>',
        `{ float soil=smoothstep(.2,.85,w0.b), rubbed=w0.g;
          if(laid<.5){
            float iron=plate*(1.-br), tone=dot(diffuseColor.rgb,vec3(.3,.59,.11));
            // clean steel and cast bronze, and what has settled on them
            vec3 st=mix(vec3(.185,.19,.205),vec3(.50,.505,.52),smoothstep(.3,.8,rubbed))*clamp(.6+tone*1.5,.5,1.2);
            st=mix(st,vec3(.075,.058,.045),soil*.7);
            vec3 bz=mix(vec3(.80,.47,.18),vec3(.98,.69,.34),smoothstep(.35,.75,rubbed)); bz=mix(bz,vec3(.17,.10,.045),soil*.5);
            #ifdef FITTING
              // Soot-blackened steel and copper, blued steel and gilt,
              // black enamel with the bright high edges of a sovereign.
              float pit=1.-step(.5,vTier), crown=step(1.5,vTier);
              vec3 temper=mix(vec3(.56,.73,.86),vec3(.41,.40,.4),pit);
              temper=mix(temper,vec3(.24,.205,.33),crown);
              float edge=smoothstep(.3,.98,vWear)*(.42+.36*rubbed);
              st*=mix(temper,vec3(1.08),edge);
              bz*=mix(vec3(1.,.95,.76),vec3(.65,.54,.49),pit);
              bz*=1.+.28*crown;
            #endif
            diffuseColor.rgb=mix(diffuseColor.rgb,st,iron); diffuseColor.rgb=mix(diffuseColor.rgb,bz,plate*br);
            diffuseColor.rgb*=1.-.6*plate*cut.g*(1.-smoothstep(.2,.5,cut.r));
            metalnessFactor=mix(metalnessFactor,1.,plate); metalnessFactor*=1.-.5*soil*plate;
            roughnessFactor=mix(roughnessFactor,mix(.46,.2,smoothstep(.3,.8,rubbed))+.34*soil-.03*br,plate);
            #ifdef FITTING
              roughnessFactor+=plate*(.12*pit-.025*crown)*(1.-edge);
            #endif
            // leather and cloth: worn smooth on top, dark in the grain
            float soft=1.-max(plate,mail); diffuseColor.rgb*=mix(1.,.72+.42*smoothstep(.3,.7,w0.r),soft); roughnessFactor=mix(roughnessFactor,.72-.24*rubbed,soft);
          } else {
            float hi=max(skin.r,max(skin.g,skin.b)), lo=min(skin.r,min(skin.g,skin.b)), grey=1.-smoothstep(.22,.5,(hi-lo)/max(hi,.02));
            float ore=max(gilt,grey*(1.-dull));
            metalnessFactor=mix(metalnessFactor,.72,ore); roughnessFactor=mix(mix(.62,.36,ore),.85,dull)+.16*(w0.b-.3)-.12*(rubbed-.45);
            diffuseColor.rgb*=mix(1.,1.18,ore);
          } roughnessFactor=clamp(roughnessFactor,.14,1.); }
        #include <lights_physical_fragment>`,
      );
    } else if (kind === 'cloth') {
      s.uniforms.uThread = thread;
      f = 'uniform sampler2D uThread;\n' + f;
      put(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        { vec2 q=vW.xy*vec2(420.,520.), a=dFdx(q), b=dFdy(q); float f=smoothstep(2.2,.6,max(length(a),length(b)));
          #define WEFT(z) (sin((z).x)*sin((z).y))
          vec2 dh=vec2(WEFT(q+a)-WEFT(q),WEFT(q+b)-WEFT(q))*.0007*f;
          // creases, and the nap of old wool
          vec3 p=vec3(vW.xy*vec2(1.6,1.1),0.), px=dFdx(p), py=dFdy(p), z=vec3(0.,0.,1.); float h=wornAt(p,z).r; dh+=vec2(wornAt(p+px,z).r-h,wornAt(p+py,z).r-h)*.012;
          normal=bent(normal,dh); diffuseColor.rgb*=1.5+.5*smoothstep(.35,.7,h); }`,
      );
      put(
        '#include <lights_physical_fragment>',
        `{ // uSlung distinguishes the mantle from the three panels of the waistcloth.
           // Follow the woven coordinates so the thread wraps round the folds.
           float u=vW.z/max(vW.w,.001);
           vec2 xy=mix(vec2((u-.5)*1.04+.5,(vW.y-.458)*2.44+.5),
                       vec2((u-.5)*1.52+.5,(vW.y-.445)*1.97+.5),uSlung);
           vec4 stitch=texture2D(uThread,xy);
           // A completed path outfit already carries its own embroidery.
           float k=stitch.a*(1.-step(2.,vW.x))*.93*(1.-uBadgeOn);
           normal=bent(normal,vec2(dFdx(k),dFdy(k))*.0004);
           diffuseColor.rgb=mix(diffuseColor.rgb,stitch.rgb*.85,k);
           metalnessFactor=mix(metalnessFactor,.24,k);
           roughnessFactor=mix(roughnessFactor,.55,k);
         }
         #include <lights_physical_fragment>`,
      );
    }
    s.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => key + '-portrait-' + kind;
  mat.fog = false;
}

/* ---------- the room ---------- */
// what polished steel sees: a black room with a tall window, a cold strip on the far side, embers behind him and a pale floor
export const PANES = [
  // colour, strength, where it hangs, how wide and how high
  [0xfff1dc, 15, [-4.6, 4.2, 4.2], 2.6, 5.2],
  [0xdfe8ff, 5, [4.8, 2.6, 3.4], 0.9, 5],
  [0x9dbcff, 13, [5.4, 3, -3.4], 1.3, 6],
  [0xffa964, 9, [-5.6, 2.2, -3.2], 1.3, 5],
  [0xffffff, 4, [0, 7, 0.4], 5, 2.4],
  [0xb08a66, 0.7, [0, -4, 3], 9, 7],
];
// Keep the seven light cards for the renderer's lifetime, like the sky dome.
// The backdrop also shares a shader with the next PMREM bake. Disposing it
// between bakes can race parallel shader compilation on mobile.
let windows;
function lightCards() {
  const s = new T.Scene();
  const hall = new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ color: new T.Color(0.055, 0.058, 0.075), side: T.BackSide }));
  s.add(hall);
  for (const [c, k, at, w, h] of PANES) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
    m.position.set(...at);
    m.lookAt(0, 1.2, 0);
    s.add(m);
  }
  return s;
}

export const LIGHT = { key: 2.3, cold: 1.5, warm: 1.65, sky: 0.86, room: 0.51, soft: 1.1 };
export function room(r, L = LIGHT) {
  const s = new T.Scene(),
    lamp = (c, k, x, y, z) => {
      const l = new T.DirectionalLight(c, k);
      l.position.set(x, y, z);
      l.target.position.set(0, 1.2, 0);
      s.add(l, l.target);
      return l;
    },
    shade = (l, n, far) => {
      l.castShadow = true;
      Object.assign(l.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3.2, near: 0.5, far });
      l.shadow.mapSize.set(n, n);
      l.shadow.bias = -0.0008;
      l.shadow.normalBias = 0.01;
      l.shadow.radius = 1.5;
      return l;
    },
    key = shade(lamp(0xfff0dc, L.key, -2.6, 7, 4.6), 2048, 18),
    sky = shade(lamp(0xffffff, L.sky, 0, 9, 0), 1024, 18);
  // the edges are lit from behind, and the first two lamps are the ones the shader knows by number
  lamp(0x9db8ff, L.cold, 4.5, 3.5, -4.5);
  lamp(0xffb070, L.warm, -5, 2.4, -3.6);
  s.fog = new T.Fog(0, 0, 900); // too far off to be seen: with it what glows on him is drawn as it is in the world, by the programs already there
  s.environment = reflections(r, windows ??= lightCards(), 0.012).texture;
  s.environmentIntensity = L.room;
  const floor = new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShadowMaterial({ opacity: 0.72 }));
  // only near him, so that no shadow is cut off by the edge of the picture
  floor.material.onBeforeCompile = (o) => {
    o.vertexShader = 'varying vec2 vOut;\n' + o.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOut=position.xy;');
    o.fragmentShader = 'varying vec2 vOut;\n' + o.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.a*=1.-smoothstep(.35,1.,length((vOut-vec2(-.3,-.7))*vec2(vOut.x>-.3?.8:.55,.42)));\n#include <tonemapping_fragment>');
  };
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  s.add(floor);
  s.userData.floor = floor;
  // where the lamp and the sky stand in exposure i of n
  const up = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), at = key.position.clone(), top = new T.Color(1.25, 1.3, 1.5), low = new T.Color(0.62, 0.5, 0.42);
  s.userData.expose = (i, n) => {
    const f = i * 2.399963, d = Math.sqrt((i + 0.5) / n) * L.soft;
    up.copy(at).normalize();
    a.set(0, 1, 0).cross(up).normalize();
    b.crossVectors(up, a);
    key.position.copy(at).addScaledVector(a, Math.cos(f) * d).addScaledVector(b, Math.sin(f) * d);
    // evenly over the whole sphere, in an order that is even at every length
    const u = (i * 0.754877666 + 0.5) % 1, v = (i * 0.569840291 + 0.5) % 1, y = 1 - 2 * u, q = Math.sqrt(1 - y * y);
    sky.position.set(Math.cos(v * Math.PI * 2) * q, y, Math.sin(v * Math.PI * 2) * q).multiplyScalar(8).add(sky.target.position);
    sky.color.copy(low).lerp(top, y * 0.5 + 0.5);
    for (const l of [key, sky]) l.updateMatrixWorld();
  };
  return s;
}

/* ---------- film ---------- */
const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  sheetGeo = new T.PlaneGeometry(2, 2),
  pass = (fragmentShader, uniforms, extra) => {
    const m = new T.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader, depthTest: false, depthWrite: false, blending: T.NoBlending, ...extra }),
      s = new T.Scene();
    s.add(new T.Mesh(sheetGeo, m));
    s.children[0].frustumCulled = false;
    return { s, u: uniforms };
  };
let lab;
const kit = () =>
  (lab ??= {
    add: pass('varying vec2 u; uniform sampler2D t; uniform float k; void main(){ gl_FragColor=min(texture2D(t,u),vec4(24.))*k; }', { t: { value: null }, k: { value: 1 } }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor }),
    glow: pass(
      `varying vec2 u; uniform sampler2D t; uniform vec2 d; uniform float cut, share; void main(){ vec4 c=vec4(0.); float w=0.;
        for(int i=-12;i<=12;i++){ float q=float(i), g=exp(-q*q/50.); vec4 s=texture2D(t,u+d*q)*share; s.rgb=min(max(s.rgb-cut,0.),vec3(3.5)); c+=s*g; w+=g; } gl_FragColor=c/w; }`,
      { t: { value: null }, d: { value: new T.Vector2() }, cut: { value: 0 }, share: { value: 1 } },
    ),
    print: pass(
      `varying vec2 u; uniform sampler2D t, g; uniform float light, bloom, share; uniform vec2 px; vec2 v;
      // a film's shoulder and toe, with the colours kept clean in the highlights
      vec3 film(vec3 x){ x*=light; vec3 a=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); float l=dot(a,vec3(.2126,.7152,.0722)); return clamp(mix(vec3(l),a,1.1),0.,1.); }
      vec3 code(vec3 c){ return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)); }
      vec4 at(vec2 o){ vec4 c=texture2D(t,v+o*px)*share; return vec4(c.rgb/max(c.a,1e-4),c.a); }
      void main(){ v=vec2(u.x,1.-u.y); /* a canvas starts at the top */ vec4 c=at(vec2(0.)); vec3 b=texture2D(g,v).rgb*bloom; b=mix(b,vec3(dot(b,vec3(.33))),.45);
        vec3 p=code(film(c.rgb+b));
        // a little sharper than the lens
        vec3 n=vec3(0.); float w=0.; for(int i=0;i<4;i++){ vec4 q=at(i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.)); n+=code(film(q.rgb+b))*q.a; w+=q.a; }
        if(w>.01) p=clamp(p+(p-n/w)*.2*smoothstep(.6,1.,c.a),0.,1.);
        // the glow reaches past his outline
        vec3 h=code(film(b)); float a=clamp(c.a+(1.-c.a)*max(h.r,max(h.g,h.b))*.14,0.,1.); p=mix(h/max(max(h.r,max(h.g,h.b)),1e-3),p,clamp(c.a/max(a,1e-4),0.,1.));
        gl_FragColor=vec4(p+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,a); }`,
      { t: { value: null }, g: { value: null }, light: { value: 1 }, bloom: { value: 1 }, share: { value: 1 }, px: { value: new T.Vector2() } },
    ),
  });
export const FILM = { light: 0.93, bloom: 0.17, glare: 1.7 };
// A picture of W by H real pixels that takes n exposures, as many at a time as there is time for: shoot(k) takes the next k, print()
// develops what there is so far onto a canvas of that size, free() has to be called at the end. The renderer is left as it was found
export function sitting(r, S, cam, W, H, n) {
  const { add, glow, print } = kit(),
    type = r.extensions.has('EXT_color_buffer_float') && r.extensions.has('EXT_float_blend') ? T.FloatType : T.HalfFloatType,
    rt = (w, h, o) => new T.WebGLRenderTarget(w, h, { depthBuffer: false, magFilter: T.NearestFilter, minFilter: T.NearestFilter, ...o }),
    one = rt(W, H, { type: T.HalfFloatType, depthBuffer: true, samples: 0 }),
    film = rt(W, H, { type }),
    gw = Math.max(1, W >> 1),
    gh = Math.max(1, H >> 1),
    soft = { type: T.HalfFloatType, magFilter: T.LinearFilter, minFilter: T.LinearFilter },
    A = rt(gw, gh, soft),
    B = rt(gw, gh, soft),
    out = rt(W, H, { type: T.UnsignedByteType }),
    ink = new T.Color(),
    draw = (p, to) => {
      r.setRenderTarget(to);
      r.render(p.s, flat);
    },
    // the world goes on being drawn between one lot of exposures and the next
    alone = (f) => {
      const was = { t: r.getRenderTarget(), a: r.getClearAlpha(), clear: r.autoClear, up: r.shadowMap.autoUpdate, back: S.background };
      const stairs = LIFT.ground();
      r.getClearColor(ink);
      r.setClearColor(0, 0);
      r.shadowMap.autoUpdate = false;
      S.background = null;
      try {
        return f();
      } finally {
        r.setClearColor(ink, was.a);
        r.autoClear = was.clear;
        r.shadowMap.autoUpdate = was.up;
        S.background = was.back;
        r.setRenderTarget(was.t);
        stairs();
      }
    };
  let taken = 0;
  return {
    get left() {
      return n - taken;
    },
    shoot(k) {
      alone(() => {
        if (!taken) {
          r.setRenderTarget(film);
          r.clear();
        }
        add.u.t.value = one.texture;
        add.u.k.value = 1;
        for (; k > 0 && taken < n; k--, taken++) {
          S.userData.expose(taken, n);
          // a pixel is a little soft-edged square
          cam.setViewOffset(W, H, (((taken + 0.5) * 0.618034) % 1) * 1.3 - 0.65, ((taken + 0.5) / n) * 1.3 - 0.65, W, H);
          r.autoClear = true;
          r.shadowMap.needsUpdate = true;
          r.setRenderTarget(one);
          r.render(S, cam);
          r.autoClear = false;
          draw(add, film);
        }
        cam.clearViewOffset();
      });
    },
    async print(canvas) {
      const raw = new Uint8Array(W * H * 4);
      const read = alone(() => {
        r.autoClear = false;
        glow.u.share.value = print.u.share.value = 1 / taken;
        glow.u.cut.value = FILM.glare;
        glow.u.t.value = film.texture;
        glow.u.d.value.set(1.5 / gw, 0);
        draw(glow, A);
        glow.u.share.value = 1;
        glow.u.cut.value = 0;
        glow.u.t.value = A.texture;
        glow.u.d.value.set(0, 1.5 / gh);
        draw(glow, B);
        Object.assign(print.u.px.value, { x: 1 / W, y: 1 / H });
        print.u.t.value = film.texture;
        print.u.g.value = B.texture;
        print.u.light.value = FILM.light;
        print.u.bloom.value = FILM.bloom;
        draw(print, out);
        return r.readRenderTargetPixelsAsync(out, 0, 0, W, H, raw);
      });
      await read;
      canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(raw.buffer), W, H), 0, 0);
    },
    free() {
      for (const t of [one, film, A, B, out]) t.dispose();
    },
  };
}
