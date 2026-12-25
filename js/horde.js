// Hundreds of small creatures for a handful of draw calls. Every one of them is posed, run and flung in the vertex shader
// from twelve numbers; the pieces they break into are instanced too. How they behave is in tide.js.
import { T, toon, outlineMat } from './gfx.js';
import { unpack } from './mesh.js';
import { shatterGeo } from './foes.js';
import mesh from './mesh/horde.js';

export const KINDS = Object.keys(mesh); // hound, pilgrim, fledge
const MAX = 330, // of one kind
  SPLIT = 90, // breaking at once, of one kind
  DUR = 1;

/* ---------- how each kind moves. B: which part (x) and how firmly it belongs to it (y). a: wind-up 0..1, then 1 + what is left of the blow ---------- */
const TURN = `
attribute vec4 iA, iB, iC; attribute vec2 aB;
void bend(inout vec3 p, inout vec3 n, vec3 o, float a){ float c=cos(a), s=sin(a); p-=o; p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c); n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c); p+=o; }
void roll(inout vec3 p, inout vec3 n, vec3 o, float a){ float c=cos(a), s=sin(a); p-=o; p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c); n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c); p+=o; }
void yaw(inout vec3 p, inout vec3 n, vec3 o, float a){ float c=cos(a), s=sin(a); p-=o; p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c); n.xz=vec2(n.x*c+n.z*s,-n.x*s+n.z*c); p+=o; }`;
const POSE = {
  hound: `
    float cr=smoothstep(0.,.55,min(a,1.))*(1.-step(1.001,a)), lp=max(0.,a-1.);
    if(b>.5&&b<4.5){
      float hind=step(2.5,b), sd=mod(b,2.)*.6, q=f+sd+hind*2.5, kn=smoothstep(.42,.12,p.y);
      bend(p,n,vec3(0.,.33,hind>.5?-.42:.25),kn*(hind>.5?-1.:1.)*(max(0.,cos(q))*1.15*r+cr*.8)*w);
      bend(p,n,vec3(0.,.62,hind>.5?-.36:.28),(sin(q)*.95*r+(hind>.5?1.:-1.)*(lp*1.25-cr*.35))*w);
    }
    if(b>4.5&&(b<5.5||b>6.5)) bend(p,n,vec3(0.,.78,.34),(sin(f+.7)*.16*r+cr*.55-lp*.35+(1.-r)*sin(f*.35)*.1)*w);
    if(b>5.5&&b<6.5) p.x+=sin(f*1.4+p.z*3.)*.14*w*(1.-lp);
    bend(p,n,vec3(0.,.6,0.),sin(f+.5)*.15*r+cr*.16-lp*.2);
    p.y+=abs(sin(f*.5+.6))*.16*r-cr*.14;`,
  pilgrim: `
    float up=min(a,1.)*(1.-step(1.001,a)), hit=max(0.,a-1.), low=1.-smoothstep(0.,.75,p.y);
    p.z+=low*(sin(f*2.+p.x*5.)*.05-r*.13); p.x+=low*sin(f+1.2)*.07;
    if(b>4.5) bend(p,n,vec3(0.,.86,0.),(sin(f*2.+1.)*.09+hit*.5-up*.3)*w);
    if(b>6.5&&p.y>1.3){ float h=p.y-1.38; p.y=1.38+h*(1.+.22*sin(iB.y*5.+iC.w*40.)+up*1.1+hit*.6); p.z-=h*(r*.5+hit*.5); p.x+=h*sin(iB.y*3.7)*.2; }
    p.y*=1.+up*.12;
    roll(p,n,vec3(0.),sin(f)*.12*(.3+r));
    bend(p,n,vec3(0.),r*.1-up*.28+hit*.62);
    p.y+=abs(sin(f))*.07*r;`,
  fledge: `
    float up=min(a,1.)*(1.-step(1.001,a)), dv=max(0.,a-1.);
    if(b>.5&&b<2.5){
      float s=b<1.5?1.:-1., l=abs(p.x)-.13;
      roll(p,n,vec3(s*.13,.02,-.03),s*w*(sin(f)*.8+.12+up*.7*(1.-l)-cos(f)*l*.9)*(1.-dv*.7));
      yaw(p,n,vec3(s*.13,.02,-.03),s*w*dv*1.05);
    }
    if(b>6.5) roll(p,n,vec3(0.,.1,0.),sin(f*.31+1.)*.16);
    roll(p,n,vec3(0.),sin(f*.27)*.22);
    bend(p,n,vec3(0.),r*.3-up*.6+dv*.8);
    p*=1.12+up*.22;`,
};
const pose = (k) => `${TURN}
void horde(inout vec3 p, inout vec3 n){
  float b=aB.x, w=aB.y, f=iB.y, r=iB.z, a=iB.w;
  ${POSE[k]}
  vec3 mid=vec3(0.,${k === 'fledge' ? '0.' : '.6'},0.);
  if(iC.z!=0.) roll(p,n,mid,iC.z);
  if(iC.y!=0.) bend(p,n,mid,iC.y);
  yaw(p,n,vec3(0.),iA.w);
  p=p*iB.x+iA.xyz;
}`;

function mats(kind) {
  const m = toon();
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 vH;\n' +
      s.vertexShader
        .replace('#include <common>', '#include <common>\n' + pose(kind))
        .replace(
          '#include <beginnormal_vertex>',
          `vec3 objectNormal=normal, hp=position; horde(hp,objectNormal);
          vColor.rgb*=mix(vec3(.62,.52,.44),vec3(1.),smoothstep(${kind === 'fledge' ? '-.25,.1' : '-.05,.85'},position.y));
          vColor.rgb*=mix(vec3(.94,.9,.85),vec3(1.05,1.02,.97),iC.w); vH=vec3(max(0.,iC.x),max(0.,-iC.x),step(6.5,aB.x));`,
        )
        .replace('#include <begin_vertex>', 'vec3 transformed=hp;');
    s.fragmentShader =
      'varying vec3 vH;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `float rm=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6); outgoingLight+=vec3(.5,.36,.16)*smoothstep(.25,.6,rm);
        outgoingLight=mix(outgoingLight,vColor.rgb*2.2,vH.z);
        outgoingLight=mix(outgoingLight,vec3(1.,.95,1.),vH.x*.5); outgoingLight=mix(outgoingLight,vec3(1.35,.09,.13),vH.y);\n#include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => 'horde' + kind;
  const o = outlineMat(0x2a1a10, 0.018);
  o.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n' + pose(kind))
      .replace('#include <begin_vertex>', 'vec3 hn=normal, transformed=position; horde(transformed,hn); transformed+=normalize(hn)*.018;');
  };
  o.customProgramCacheKey = () => 'hordeline' + kind;
  return [m, o];
}

// the four bone weights boiled down to one: which part, and how much of it
function parts(kind) {
  const g = unpack(mesh[kind]);
  if (g.attributes.aB) return g;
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
export function stillModel(M, mat, ol, glow) {
  const g = parts(M.kind),
    I = g.index.array,
    lit = [],
    dull = [];
  for (let i = 0; i < I.length; i += 3) (g.attributes.aB.getX(I[i]) > 6.5 ? lit : dull).push(I[i], I[i + 1], I[i + 2]);
  for (const [ix, m] of [
    [dull, mat],
    [lit, glow],
  ]) {
    const q = new T.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) q.setAttribute(k, g.attributes[k]);
    q.setIndex(ix);
    const o = new T.Mesh(q, m);
    if (m === mat) o.add(new T.Mesh(q, ol));
    M.body.add(o);
  }
  M.h = M.kind === 'pilgrim' ? 1.7 : 1.2;
  M.update = () => {
    if (M.kind === 'fledge') M.body.position.y = 1.1;
  };
}

const FLY = `attribute vec3 ctr,color; attribute vec4 rnd,iA,iD; attribute vec2 iE; varying vec3 c,n; varying float t;
  vec3 rot(vec3 p,vec3 k,float a){float C=cos(a);return p*C+cross(k,p)*sin(a)+k*dot(k,p)*(1.-C);}
  void main(){ t=iD.w; float D=1., pw=iD.z; vec3 dir=vec3(iD.x,0.,iD.y);
    vec3 V=normalize(vec3(ctr.x,.15,ctr.z)+rnd.xyz*.8)*(1.4+rnd.w*4.2)*pw+dir*(3.+5.*rnd.w)*pw; V.y=(1.8+abs(rnd.y)*5.)*mix(1.,pw,.5);
    float hy=ctr.y+iE.x, q=max(0.,t), land=(V.y+sqrt(V.y*V.y+44.*max(hy,0.)))/22., f=min(q,land);
    vec3 o=ctr+vec3(V.x,0.,V.z)*(1.-exp(-2.2*min(q,land+.12)))/2.2; o.y=max(.06,hy+V.y*f-11.*f*f)-iE.x;
    vec3 ax=normalize(rnd.xyz+.01); float an=f*(5.+rnd.w*11.)*(rnd.x>0.?1.:-1.), s=1.-smoothstep(.5,1.,t/D+rnd.w*.14);
    vec3 p=rot(position-ctr,ax,an)*s+o, m=rot(normal,ax,an); float C=cos(iA.w), S=sin(iA.w);
    p.xz=vec2(p.x*C+p.z*S,-p.x*S+p.z*C); m.xz=vec2(m.x*C+m.z*S,-m.x*S+m.z*C);
    c=color; n=m; gl_Position=projectionMatrix*viewMatrix*vec4(p*iE.y+iA.xyz,1.); }`;

export class Horde {
  constructor(scene) {
    this.L = {};
    let k = 0;
    for (const kind of KINDS) {
      const src = parts(kind),
        buf = new T.InstancedInterleavedBuffer(new Float32Array(MAX * 12), 12).setUsage(T.DynamicDrawUsage),
        geo = (n) => {
          const g = new T.InstancedBufferGeometry();
          for (const a of ['position', 'normal', 'color', 'aB']) g.setAttribute(a, src.attributes[a]);
          g.setIndex(n ? new T.BufferAttribute(src.index.array.slice(0, n), 1) : src.index);
          for (const [i, a] of ['iA', 'iB', 'iC'].entries()) g.setAttribute(a, new T.InterleavedBufferAttribute(buf, 4, i * 4));
          g.instanceCount = 0;
          return g;
        },
        put = (g, m) => {
          const o = new T.Mesh(g, m);
          o.frustumCulled = o.visible = false;
          o.matrixAutoUpdate = false;
          scene.add(o);
          return o;
        },
        [m, ol] = mats(kind);
      this.L[kind] = { k: k++, buf, a: buf.array, n: 0, near: 0, body: put(geo(), m), line: put(geo(mesh[kind].line), ol), put, bits: null };
    }
    this.split = []; // breaking apart right now
    this.spare = [];
    this.kept = 0;
  }
  // the broken pieces are cut from the model the first time anyone asks (warm() does, behind the title)
  bits(kind) {
    const L = this.L[kind];
    if (L.bits) return L;
    const src = shatterGeo(kind),
      buf = new T.InstancedInterleavedBuffer(new Float32Array(SPLIT * 10), 10).setUsage(T.DynamicDrawUsage),
      g = new T.InstancedBufferGeometry();
    for (const a in src.attributes) g.setAttribute(a, src.attributes[a]);
    g.setAttribute('iA', new T.InterleavedBufferAttribute(buf, 4, 0));
    g.setAttribute('iD', new T.InterleavedBufferAttribute(buf, 4, 4));
    g.setAttribute('iE', new T.InterleavedBufferAttribute(buf, 2, 8));
    g.instanceCount = 0;
    this.bitMat ??= new T.ShaderMaterial({
      side: T.DoubleSide,
      vertexShader: FLY,
      fragmentShader: `varying vec3 c,n; varying float t; void main(){ float l=dot(normalize(n)*(gl_FrontFacing?1.:-1.),normalize(vec3(-.45,.85,.24))); vec3 k=c*mix(vec3(.62,.55,.85),vec3(1.12),smoothstep(-.05,.1,l)); if(!gl_FrontFacing) k=mix(vec3(2.4,1.1,.4),k,smoothstep(.1,.7,t)); k=mix(vec3(2.,1.45,.9),k,smoothstep(.0,.13,t)); gl_FragColor=vec4(k,1.);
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
      for (const m of [this.bits(k).body, this.L[k].line, this.L[k].bits]) {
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
  begin() {
    for (const k of KINDS) this.L[k].n = 0;
  }
  // the ones added before lines() get an outline
  add(kind, x, y, z, face, size, ph, run, atk, flash, tx, tz, tint) {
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
  lines() {
    for (const k of KINDS) this.L[k].near = this.L[k].n;
  }
  end() {
    for (const k of KINDS) {
      const L = this.L[k];
      L.body.visible = L.n > 0;
      L.line.visible = L.near > 0;
      L.body.geometry.instanceCount = L.n;
      L.line.geometry.instanceCount = L.near;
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
      a[o + 1] = s.y;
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
