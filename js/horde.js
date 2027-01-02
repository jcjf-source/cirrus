// Hundreds of small creatures for a handful of draw calls. Every one of them is posed, run and flung in the vertex shader
// from twelve numbers; the pieces they break into are instanced too. How they behave is in tide.js.
//   await fetchTide()   their painted shapes, after the turnarounds (tools/tide.mjs); until then, or if they never come, plainer ones stand in
//   horde.repaint()     whoever has a Horde already lets it change over
import { T, pbr } from './gfx.js';
import { floorAt } from './lift.js';
import { unpack } from './mesh.js';
import { sheet } from './painted.js';
import { shatterGeo, mend } from './foes.js';
import { HordeView, shardIndex } from './horde_geometry.js';
import mesh from './mesh/horde.js';

export const KINDS = Object.keys(mesh); // hound, pilgrim, fledge
const MAX = 330, // of one kind
  SPLIT = 90, // breaking at once, of one kind
  DUR = 1;

let painted = null, // { mesh, art } once they are here
  asked = null;
export const tideHere = () => !!painted;
export const fetchTide = () =>
  (asked ??= Promise.all([import('./mesh/tide.js'), sheet('art/foe/tide.webp')]).then(
    ([m, art]) => {
      painted = { mesh: m.default, art };
      KINDS.forEach(mend); // they break differently now
    },
    (e) => {
      asked = null; // so that it can be asked for again
      throw e;
    },
  ));

/* ---------- how each kind moves. B: which part (x) and how firmly it belongs to it (y). a: wind-up 0..1, then 1 + what is left of the blow ---------- */
const TURN = `
attribute vec4 iA, iB, iC; attribute vec2 aB;
void bend(inout vec3 p, inout vec3 n, vec3 o, float a){ float c=cos(a), s=sin(a); p-=o; p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c); n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c); p+=o; }
void roll(inout vec3 p, inout vec3 n, vec3 o, float a){ float c=cos(a), s=sin(a); p-=o; p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c); n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c); p+=o; }
void yaw(inout vec3 p, inout vec3 n, vec3 o, float a){ float c=cos(a), s=sin(a); p-=o; p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c); n.xz=vec2(n.x*c+n.z*s,-n.x*s+n.z*c); p+=o; }`;
// Where the joints are: J of the plain shapes, and then of the painted ones. [up, ahead]
const JOINTS = [
  { fore: '.33,.25', hind: '.33,-.42', bendF: '.42,.12', bendH: '.42,.12', hipF: '.62,.28', hipH: '.62,-.36', neck: '.78,.34', wick: '1.38' },
  { fore: '.24,.24', hind: '.29,-.44', bendF: '.32,.14', bendH: '.38,.2', hipF: '.62,.29', hipH: '.68,-.27', neck: '.86,.38', wick: '1.625' },
];
const POSE = {
  hound: (J) => `
    float cr=smoothstep(0.,.55,min(a,1.))*(1.-step(1.001,a)), lp=max(0.,a-1.);
    if(b>.5&&b<4.5){
      float hind=step(2.5,b), sd=mod(b,2.)*.6, q=f+sd+hind*2.5, kn=hind>.5?smoothstep(${J.bendH},p.y):smoothstep(${J.bendF},p.y);
      bend(p,n,hind>.5?vec3(0.,${J.hind}):vec3(0.,${J.fore}),kn*(hind>.5?-1.:1.)*(max(0.,cos(q))*1.15*r+cr*.8)*w);
      bend(p,n,hind>.5?vec3(0.,${J.hipH}):vec3(0.,${J.hipF}),(sin(q)*.95*r+(hind>.5?1.:-1.)*(lp*1.25-cr*.35))*w);
    }
    if(b>4.5&&(b<5.5||b>6.5)) bend(p,n,vec3(0.,${J.neck}),(sin(f+.7)*.16*r+cr*.55-lp*.35+(1.-r)*sin(f*.35)*.1)*w);
    if(b>5.5&&b<6.5) p.x+=sin(f*1.4+p.z*3.)*.14*w*(1.-lp);
    bend(p,n,vec3(0.,.6,0.),sin(f+.5)*.15*r+cr*.16-lp*.2);
    p.y+=abs(sin(f*.5+.6))*.16*r-cr*.14;`,
  // the painted one has legs under his skirts, and arms: a mace in the right one, which goes up before he does
  pilgrim: (J, has) => `
    float up=min(a,1.)*(1.-step(1.001,a)), hit=max(0.,a-1.), low=1.-smoothstep(0.,.75,p.y);
    ${has ? `if(b>.5&&b<2.5){
      float s=b<1.5?1.:-1., q=f+(s>0.?0.:3.1416);
      bend(p,n,vec3(0.,.3,.06),smoothstep(.42,.18,p.y)*max(0.,cos(q))*.9*r*w);
      bend(p,n,vec3(0.,.72,-.02),(sin(q)*.55*r-up*.14+hit*.12*s)*w);
    }
    if(b>2.5&&b<4.5){
      float s=b<3.5?1.:-1.;
      roll(p,n,vec3(-s*.25,1.12,.07),-s*(up*.35+(1.-r)*.03*sin(f*2.))*w);
      bend(p,n,vec3(0.,1.12,.07),(-s*sin(f)*.4*r-(s>0.?up*1.75+hit*.55:up*.5-hit*.7))*w);
    }
    if(b<.5){ p.z+=low*(sin(f*2.+p.x*5.)*.04-r*.1); p.x+=low*sin(f+1.2)*.05; }` : 'p.z+=low*(sin(f*2.+p.x*5.)*.05-r*.13); p.x+=low*sin(f+1.2)*.07;'}
    if(b>4.5) bend(p,n,vec3(0.,${has ? '1.12,.05),(sin(f*2.+1.)*.07+hit*.22' : '.86,0.),(sin(f*2.+1.)*.09+hit*.5'}-up*.3)*w);
    if(b>6.5&&p.y>1.3){ float h=p.y-${J.wick}; p.y=${J.wick}+h*(1.+.22*sin(iB.y*5.+iC.w*40.)+up*1.1+hit*.6); p.z-=h*(r*.5+hit*.5); p.x+=h*sin(iB.y*3.7)*.2; }
    p.y*=1.+up*.12;
    roll(p,n,vec3(0.),sin(f)*.12*(.3+r));
    bend(p,n,vec3(0.),r*.1-up*.28+hit*.62);
    p.y+=abs(sin(f))*.07*r;`,
  // the painted one has four wings, the lower pair a little late, and whatever hangs on it trails
  fledge: (J, has) => `
    float up=min(a,1.)*(1.-step(1.001,a)), dv=max(0.,a-1.);
    ${has ? `if(b>.5&&b<4.5){
      float s=mod(b,2.)>.5?1.:-1., low=step(2.5,b), l=max(0.,abs(p.x)-.1), g=f-low*.9; vec3 o=vec3(-s*.09,mix(.17,.1,low),-.05);
      yaw(p,n,o,-s*w*(cos(g)*.34-.04-up*.3-dv*.5));
      roll(p,n,o,-s*w*(sin(g)*mix(.5,.4,low)-cos(g)*l*.5+up*mix(.45,.1,low)-dv*mix(.7,.15,low)));
    }
    if(b>4.5&&b<5.5){ p.z-=w*(r*.2+up*.1+dv*.25)+w*sin(f*.8+p.y*7.)*.035; p.x+=w*sin(f*.6+p.y*9.+p.z*4.)*.04; p.y+=w*dv*.12; }` : `if(b>.5&&b<2.5){
      float s=b<1.5?1.:-1., l=abs(p.x)-.13;
      roll(p,n,vec3(s*.13,.02,-.03),s*w*(sin(f)*.8+.12+up*.7*(1.-l)-cos(f)*l*.9)*(1.-dv*.7));
      yaw(p,n,vec3(s*.13,.02,-.03),s*w*dv*1.05);
    }`}
    if(b>6.5) roll(p,n,vec3(0.,.1,0.),sin(f*.31+1.)*.16);
    roll(p,n,vec3(0.),sin(f*.27)*.22);
    bend(p,n,vec3(0.),r*.3-up*.6+dv*.8);
    p*=1.12+up*.22;`,
};
// one program for all of them: which kind it is, is the same for everything in a draw
const FLIES = KINDS.indexOf('fledge'),
  ALL = JOINTS.map((J, has) => `${TURN}
uniform int uKind;
void horde(inout vec3 p, inout vec3 n){
  float b=aB.x, w=aB.y, f=iB.y, r=iB.z, a=iB.w;
  ${KINDS.map((k, i) => `${i ? 'else ' : ''}if(uKind==${i}){ ${POSE[k](J, has)} }`).join('\n  ')}
  vec3 mid=vec3(0.,uKind==${FLIES}?0.:.6,0.);
  if(iC.z!=0.) roll(p,n,mid,iC.z);
  if(iC.y!=0.) bend(p,n,mid,iC.y);
  yaw(p,n,vec3(0.),iA.w);
  p=p*iB.x+iA.xyz;
}`);

// Lays the painting on. at: a place on the sheet, and whether it is something torn, that ends where the picture does
const LAID = {
  vs: 'attribute vec4 paint; varying vec3 vLie;\n',
  fs: 'varying vec3 vLie; uniform sampler2D uArt; uniform float uGilt; float gilt=0.;\n',
  lay(s, art, gilt) {
    s.uniforms.uArt = { value: art };
    s.uniforms.uGilt = { value: gilt };
    s.fragmentShader = this.fs + s.fragmentShader
      .replace('#include <color_fragment>', `vec4 skin=texture2D(uArt,vLie.xy);
        #ifdef TORN
          if(vLie.z>.5&&skin.a<.4) discard;
        #endif
        if(vH.z<.5){ float d=dot(skin.rgb,vec3(.3,.59,.11)); gilt=uGilt*smoothstep(.5,.72,(skin.r-skin.b)/max(skin.r,.001))*smoothstep(.04,.14,d); diffuseColor.rgb=skin.rgb*mix(1.12,1.6,gilt); }
        diffuseColor.rgb*=vColor;`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=gilt*.6; roughnessFactor=mix(.72,.38,gilt);');
  },
};
const TORN = { hound: 0, pilgrim: 1, fledge: 1 },
  GILT = { hound: 1, pilgrim: 0, fledge: 1 }; // sackcloth is as yellow as brass is
const skinned = (kind) => {
  const m = pbr(TORN[kind] ? { side: T.DoubleSide } : {}, 'soft');
  if (TORN[kind]) m.defines.TORN = 1;
  return m;
};

function material(kind) {
  const has = painted ? 1 : 0,
    m = has ? skinned(kind) : pbr({}, 'figure');
  m.onBeforeCompile = (s) => {
    s.uniforms.uKind = { value: KINDS.indexOf(kind) };
    s.vertexShader =
      'varying vec3 vH;\n' + (has ? LAID.vs : '') +
      s.vertexShader
        .replace('#include <common>', '#include <common>\n' + ALL[has])
        .replace(
          '#include <beginnormal_vertex>',
          `vec3 objectNormal=normal, hp=position; horde(hp,objectNormal);
          ${has ? `if(aB.x<6.5) vColor.rgb=mix(vec3(.72,.66,.62),vec3(1.),uKind==${FLIES}?smoothstep(-.8,-.1,position.y):smoothstep(-.05,.7,position.y)); vLie=paint.xyz;`
            : `vColor.rgb*=mix(vec3(.62,.52,.44),vec3(1.),uKind==${FLIES}?smoothstep(-.25,.1,position.y):smoothstep(-.05,.85,position.y));`}
          vColor.rgb*=mix(vec3(.94,.9,.85),vec3(1.05,1.02,.97),iC.w); vH=vec3(max(0.,iC.x),max(0.,-iC.x),step(6.5,aB.x));`,
        )
        .replace('#include <begin_vertex>', 'vec3 transformed=hp;');
    if (has) LAID.lay(s, painted.art, GILT[kind]);
    s.fragmentShader =
      'varying vec3 vH;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `float rm=1.-saturate(dot(normal,normalize(vViewPosition))); outgoingLight+=${has ? 'skin.rgb*skin.rgb*(1.-vH.z)*.32' : 'vColor.rgb*.3'}+vec3(.34,.27,.17)*rm*rm*rm;
        outgoingLight=mix(outgoingLight,vColor.rgb*2.2,vH.z);
        outgoingLight=mix(outgoingLight,vec3(1.,.95,1.),vH.x*.5); outgoingLight=mix(outgoingLight,vec3(1.35,.09,.13),vH.y);\n#include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => 'horde' + has;
  return m;
}

// the four bone weights boiled down to one: which part, and how much of it
function parts(kind) {
  const o = (painted?.mesh ?? mesh)[kind],
    g = unpack(o);
  if (g.attributes.aB) return g;
  if (o.b) {
    // the painted ones say it themselves
    g.setAttribute('aB', new T.BufferAttribute(Float32Array.from(atob(o.b), (c, i) => c.charCodeAt(0) / (i % 2 ? 255 : 1)), 2));
    return g;
  }
  const J = g.attributes.skinIndex,
    W = g.attributes.skinWeight,
    a = new Float32Array(J.count * 2);
  for (let i = 0; i < J.count; i++)
    for (let k = 0; k < 4; k++) {
      const w = W.getComponent(i, k);
      if (J.getComponent(i, k) && w > a[i * 2 + 1]) {
        a[i * 2] = J.getComponent(i, k);
        a[i * 2 + 1] = w;
      }
    }
  g.setAttribute('aB', new T.BufferAttribute(a, 2));
  return g;
}

// one of them standing still, as an ordinary model: for shattering, and for anyone who needs a single one
export function stillModel(M, mat, glow) {
  const g = parts(M.kind),
    I = g.index.array,
    lit = [],
    dull = [];
  if (painted) {
    // it brings its own skin; whoever frees the model frees that as well
    mat = skinned(M.kind);
    mat.onBeforeCompile = (s) => {
      s.vertexShader = LAID.vs + s.vertexShader.replace('#include <color_vertex>', 'vColor.rgb=vec3(1.); vLie=paint.xyz;');
      LAID.lay(s, painted.art, GILT[M.kind]);
      s.fragmentShader = 'const vec3 vH=vec3(0.);\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=skin.rgb*skin.rgb*.32;\n#include <opaque_fragment>');
    };
    mat.customProgramCacheKey = () => 'tide';
    M.drop = () => mat.dispose();
  }
  for (let i = 0; i < I.length; i += 3) (g.attributes.aB.getX(I[i]) > 6.5 ? lit : dull).push(I[i], I[i + 1], I[i + 2]);
  for (const [ix, m] of [
    [dull, mat],
    [lit, glow],
  ]) {
    const q = new T.BufferGeometry();
    for (const k of ['position', 'normal', 'color', 'paint']) if (g.attributes[k]) q.setAttribute(k, g.attributes[k]);
    q.setIndex(ix);
    M.body.add(new T.Mesh(q, m));
  }
  M.h = M.kind === 'pilgrim' ? 1.7 : 1.2;
  M.update = () => {
    if (M.kind === 'fledge') M.body.position.y = 1.1;
  };
}

const FLY = `attribute vec3 ctr,color,lie; varying vec3 vLie; attribute vec4 rnd,iA,iD; attribute vec2 iE; varying vec3 c,n; varying float t;
  vec3 rot(vec3 p,vec3 k,float a){float C=cos(a);return p*C+cross(k,p)*sin(a)+k*dot(k,p)*(1.-C);}
  void main(){ t=iD.w; float D=1., pw=iD.z; vec3 dir=vec3(iD.x,0.,iD.y);
    vec3 V=normalize(vec3(ctr.x,.15,ctr.z)+rnd.xyz*.8)*(1.4+rnd.w*4.2)*pw+dir*(3.+5.*rnd.w)*pw; V.y=(1.8+abs(rnd.y)*5.)*mix(1.,pw,.5);
    float hy=ctr.y+iE.x, q=max(0.,t), land=(V.y+sqrt(V.y*V.y+44.*max(hy,0.)))/22., f=min(q,land);
    vec3 o=ctr+vec3(V.x,0.,V.z)*(1.-exp(-2.2*min(q,land+.12)))/2.2; o.y=max(.06,hy+V.y*f-11.*f*f)-iE.x;
    vec3 ax=normalize(rnd.xyz+.01); float an=f*(5.+rnd.w*11.)*(rnd.x>0.?1.:-1.), s=1.-smoothstep(.5,1.,t/D+rnd.w*.14);
    vec3 p=rot(position-ctr,ax,an)*s+o, m=rot(normal,ax,an); float C=cos(iA.w), S=sin(iA.w);
    p.xz=vec2(p.x*C+p.z*S,-p.x*S+p.z*C); m.xz=vec2(m.x*C+m.z*S,-m.x*S+m.z*C);
    c=color; n=m; vLie=lie; gl_Position=projectionMatrix*viewMatrix*vec4(p*iE.y+iA.xyz,1.); }`;

export class Horde {
  constructor(scene) {
    this.view = new HordeView();
    this.L = {};
    let k = 0;
    for (const kind of KINDS) {
      const buf = new T.InstancedInterleavedBuffer(new Float32Array(MAX * 12), 12).setUsage(T.DynamicDrawUsage),
        geo = () => {
          const g = new T.InstancedBufferGeometry(),
            src = parts(kind);
          for (const a of ['position', 'normal', 'color', 'aB', 'paint']) if (src.attributes[a]) g.setAttribute(a, src.attributes[a]);
          g.setIndex(src.index);
          for (const [i, a] of ['iA', 'iB', 'iC'].entries()) g.setAttribute(a, new T.InterleavedBufferAttribute(buf, 4, i * 4));
          g.instanceCount = 0;
          return g;
        },
        put = (g, m) => {
          const o = new T.Mesh(g, m);
          o.frustumCulled = o.visible = false;
          o.matrixAutoUpdate = false;
          o.userData.still = true;
          scene.add(o);
          return o;
        };
      this.L[kind] = { k: k++, buf, a: buf.array, n: 0, body: put(geo(), material(kind)), put, bits: null, geo };
    }
    this.has = tideHere();
    this.split = []; // breaking apart right now
    this.spare = [];
    this.kept = 0;
  }
  // the painted ones have come: everybody changes over, and what is breaking this moment goes on breaking
  repaint() {
    if (this.has === tideHere()) return;
    this.has = tideHere();
    for (const kind of KINDS) {
      const L = this.L[kind];
      for (const o of [L.body, L.bits]) {
        o?.removeFromParent();
        o?.geometry.dispose();
      }
      L.body.material.dispose();
      L.body = L.put(L.geo(), material(kind));
      L.bits = null;
    }
    this.bitMat?.dispose();
    this.bitMat = null;
  }
  // the broken pieces are cut from the model the first time anyone asks (warm() does, behind the title)
  bits(kind) {
    const L = this.L[kind];
    if (L.bits) return L;
    const src = shatterGeo(kind),
      buf = new T.InstancedInterleavedBuffer(new Float32Array(SPLIT * 10), 10).setUsage(T.DynamicDrawUsage),
      g = new T.InstancedBufferGeometry();
    for (const a in src.attributes) g.setAttribute(a, src.attributes[a]);
    // its own triangles come first, in the order they were given, and keep their place in the painting; the broken edges after them have none
    const lie = new Float32Array(src.attributes.position.count * 3).fill(-1),
      own = parts(kind);
    if (this.has) {
      const { paint, aB } = own.attributes;
      own.index.array.forEach((v, i) => aB.getX(v) < 6.5 && lie.set([paint.getX(v), paint.getY(v), paint.getZ(v)], i * 3));
    }
    let skip;
    if (TORN[kind] && this.has) {
      // a torn edge is no thicker than the cloth: only what was solid shows a broken side
      const at = src.attributes.position.array,
        { position, paint } = own.attributes,
        thin = new Set(),
        lift = kind === 'fledge' ? 1.1 : 0, // as it was held up in stillModel
        key = (x, y, z) => [x, y, z].map((v) => Math.round(v * 400)).join();
      for (let i = 0; i < position.count; i++) if (paint.getZ(i) > 0.5) thin.add(key(position.getX(i), position.getY(i) + lift, position.getZ(i)));
      skip = new Uint8Array(at.length / 9);
      for (let i = own.index.count * 3; i < at.length; i += 18)
        if (thin.has(key(at[i], at[i + 1], at[i + 2])) && thin.has(key(at[i + 6], at[i + 7], at[i + 8]))) skip[i / 9] = skip[i / 9 + 1] = 1;
    }
    g.setAttribute('lie', new T.BufferAttribute(lie, 3));
    g.setIndex(shardIndex(g.attributes, skip));
    g.setAttribute('iA', new T.InterleavedBufferAttribute(buf, 4, 0));
    g.setAttribute('iD', new T.InterleavedBufferAttribute(buf, 4, 4));
    g.setAttribute('iE', new T.InterleavedBufferAttribute(buf, 2, 8));
    g.instanceCount = 0;
    this.bitMat ??= new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { uArt: { value: painted?.art ?? null } },
      vertexShader: FLY,
      fragmentShader: `varying vec3 c,n,vLie; varying float t; uniform sampler2D uArt; void main(){ vec3 q=c; vec4 skin=texture2D(uArt,vLie.xy); if(vLie.x>=0.){ if(vLie.z>.5&&skin.a<.4) discard; q=skin.rgb*1.15; } float l=dot(normalize(n)*(gl_FrontFacing?1.:-1.),normalize(vec3(-.45,.85,.24))); vec3 k=q*mix(vec3(.62,.55,.85),vec3(1.12),smoothstep(-.05,.1,l)); if(!gl_FrontFacing) k=mix(vec3(2.4,1.1,.4),k,smoothstep(.1,.7,t)); k=mix(vec3(2.,1.45,.9),k,smoothstep(.0,.13,t)); gl_FragColor=vec4(k,1.);
      #include <colorspace_fragment>
      }`,
    });
    L.bits = L.put(g, this.bitMat);
    L.bbuf = buf;
    L.bn = 0;
    return L;
  }
  warm(on) {
    for (const k of KINDS)
      for (const m of [this.bits(k).body, this.L[k].bits]) {
        m.visible = on;
        m.geometry.instanceCount = on ? 1 : 0;
      }
  }
  // breaks one apart. dx, dz: the way it was struck
  shatter(kind, x, y, z, face, size, dx, dz, pw, most) {
    if (this.split.length >= most) return false;
    const s = this.spare.pop() || {},
      C = Math.cos(face),
      S = Math.sin(face);
    s.kind = kind;
    s.x = x;
    s.y = y;
    s.z = z;
    s.f = face;
    s.s = size;
    s.dx = dx * C - dz * S;
    s.dz = dx * S + dz * C;
    s.pw = pw;
    s.t = 0;
    this.split.push(s);
    return true;
  }
  clear() {
    this.spare.push(...this.split);
    this.split.length = 0;
  }
  update(dt) {
    const L = this.split;
    let j = 0;
    for (let i = 0; i < L.length; i++) {
      const s = L[i];
      s.t += dt;
      if (s.t < DUR) L[j++] = s;
      else this.spare.push(s);
    }
    L.length = j;
  }
  begin(camera, look) {
    this.trim = !!camera;
    if (camera) this.view.set(camera, look);
    for (const k of KINDS) this.L[k].n = 0;
  }
  add(kind, x, y, z, face, size, ph, run, atk, flash, tx, tz, tint) {
    y += floorAt(x, z);
    // Includes the raised mace, flame, spread wings and tumbling husks.
    if (this.trim && !this.view.sees(x, y, z, 3 * size)) return;
    const L = this.L[kind];
    if (L.n >= MAX) return;
    const a = L.a,
      o = L.n++ * 12;
    a[o] = x;
    a[o + 1] = y;
    a[o + 2] = z;
    a[o + 3] = face;
    a[o + 4] = size;
    a[o + 5] = ph;
    a[o + 6] = run;
    a[o + 7] = atk;
    a[o + 8] = flash;
    a[o + 9] = tx;
    a[o + 10] = tz;
    a[o + 11] = tint;
  }
  end() {
    for (const k of KINDS) {
      const L = this.L[k];
      L.body.visible = L.n > 0;
      L.body.geometry.instanceCount = L.n;
      if (L.n) {
        L.buf.clearUpdateRanges();
        L.buf.addUpdateRange(0, L.n * 12);
        L.buf.needsUpdate = true;
      }
      L.bn = 0;
    }
    for (const s of this.split) {
      const L = this.bits(s.kind);
      if (L.bn >= SPLIT) continue;
      const a = L.bbuf.array,
        o = L.bn++ * 10;
      a[o] = s.x;
      a[o + 1] = s.y + floorAt(s.x, s.z);
      a[o + 2] = s.z;
      a[o + 3] = s.f;
      a[o + 4] = s.dx;
      a[o + 5] = s.dz;
      a[o + 6] = s.pw;
      a[o + 7] = s.t;
      a[o + 8] = s.y;
      a[o + 9] = s.s;
    }
    for (const k of KINDS) {
      const L = this.L[k];
      if (!L.bits) continue;
      L.bits.visible = L.bn > 0;
      L.bits.geometry.instanceCount = L.bn;
      if (!L.bn) continue;
      L.bbuf.clearUpdateRanges();
      L.bbuf.addUpdateRange(0, L.bn * 10);
      L.bbuf.needsUpdate = true;
    }
  }
}
