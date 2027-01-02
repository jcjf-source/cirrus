// What years of hot wax and of feet have done to the floors round the channels: dark and pale fields, a way that is trodden smooth, a polish that
// takes the warmth of the channels, and thin skins of wax along their edges. Nothing here has any height.
import { T } from '../../gfx.js';
import { lit } from '../floor.js';
import { own } from '../stone.js';
import { slabs } from '../floor.js';

const N = 4, M = 6;
const head = `varying vec2 at; uniform vec4 runs[${N}], ways[${M}], fields[4]; uniform vec3 eye; uniform vec2 tread;
  float grain(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float eddy(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),mix(grain(i+vec2(0.,1.)),grain(i+1.),f.x),f.y); }
  float cloudy(vec2 p){ return eddy(p)*.56+eddy(p*2.3+5.)*.28+eddy(p*5.1+9.)*.16; }
  // how far it is to the nearest channel, and where along it: runs are [x, z, half its width, half its length]
  vec2 shore(){ float d=1e3, s=0.; for(int i=0;i<${N};i++){ vec4 r=runs[i]; if(r.z<=0.) continue; vec2 a=at-r.xy, q=abs(a)-r.zw; float k=length(max(q,0.)); if(k<d){ d=k; s=(r.z<r.w?a.y+sign(a.x)*31.:a.x+sign(a.y)*57.)+float(i)*13.; } } return vec2(d,s); }`;
// out = what is there, times a colour. So joints, grain and light all stay as they are
const tint = (u) => new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2.5, polygonOffsetUnits: -2.5,
  blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.DstColorFactor, blendDst: T.SrcAlphaFactor, vertexShader: 'varying vec2 at; void main(){ at=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: head + `void main(){ vec2 sh=shore(); float big=cloudy(at*.11), mid=cloudy(at*.38+20.), R=length(at-eye.xy);
    vec3 k=vec3(1.);
    if(fields[0].w>0.){ vec2 o=at-eye.xy; vec4 f=o.y<0.?(o.x<0.?fields[0]:fields[1]):(o.x<0.?fields[2]:fields[3]); k=mix(k,f.rgb,smoothstep(eye.z,eye.z+2.5,R)); }
    k*=.88+.32*smoothstep(.25,.72,big); k*=mix(vec3(.9,.97,1.08),vec3(1.05,1.,.93),smoothstep(.3,.6,cloudy(at*.07+40.)));
    // soot that was never scrubbed, in a few large stains
    k*=1.-.34*smoothstep(.55,.72,cloudy(at*.15+70.));
    // trodden: smoother, paler, and it frays out at the sides
    float way=0.; for(int i=0;i<${M};i++){ vec4 w=ways[i]; vec2 ab=w.zw-w.xy; float l=dot(ab,ab); if(l<.01) continue; float t=clamp(dot(at-w.xy,ab)/l,0.,1.); way=max(way,1.-smoothstep(tread.x*.45,tread.x*1.15,distance(at,w.xy+ab*t)+1.5*(mid-.5))); }
    k*=mix(vec3(1.),vec3(1.34,1.27,1.16),way*tread.y*(.6+.6*mid));
    // polished by wax that was wiped up: it holds the light of the channels, in smears
    float warm=exp(-sh.x/2.1)+.5*exp(-sh.x/5.5), smear=smoothstep(.34,.66,eddy(vec2(at.x*.9+at.y*.3,at.y*.42-at.x*.16))*.6+mid*.4);
    k+=vec3(1.5,.55,.1)*warm*(.03+.3*smear)*step(.02,sh.x);
    if(eye.z>0.) k=mix(vec3(1.),k,smoothstep(eye.z-.2,eye.z+.5,R));
    k=max(k,vec3(.3)); gl_FragColor=vec4(k-.3,.3); }` });
function skin(u) {
  const m = own(lit(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.34, metalness: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 'wax skins')), before = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { before.call(m, s, r); Object.assign(s.uniforms, u);
    s.vertexShader = 'varying vec2 at;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n at=position.xz;');
    s.fragmentShader = head + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec2 sh=shore(); float patch_=smoothstep(.5,.66,eddy(vec2(sh.y*.19,3.))), reach=.02+2.1*patch_*(.25+.75*eddy(vec2(sh.y*.62,8.)))*(.55+.45*eddy(vec2(sh.y*1.9,1.)));
      float lie=1.-(sh.x-.34)/reach+(1.3*(eddy(at*.95)-.5)+.5*(eddy(at*2.3+4.)-.5))*patch_, body=smoothstep(.42,.95,lie);
      float edge=smoothstep(.1,.16,lie)*step(.25,patch_)*step(.05,sh.x), rim=smoothstep(.1,.2,lie)*(1.-smoothstep(.2,.42,lie)); // lobes with a round lip
      diffuseColor.rgb=(mix(vec3(.2,.155,.1),vec3(.31,.25,.165),body)+vec3(.07,.06,.042)*rim)*(.85+.3*eddy(at*1.3)); diffuseColor.a=edge*(.72+.2*body); if(diffuseColor.a<.01) discard;`);
  };
  m.customProgramCacheKey = () => 'wax skins'; return m;
}
// runs: [x, z, half width, half length] of the channels; fields: what colour each of the four quarters is; ways: [x, z, x, z] from a door inwards; eye: [x, z, r] of the medallion
export function glaze(c, p, { runs, ways = [], fields, eye = [p.x, p.z, 0], tread = [2.4, 1] }) {
  if (c.w.fit) return;
  const four = (L, n) => Array.from({ length: n }, (_, i) => new T.Vector4(...(L[i] ?? [0, 0, 0, 0])));
  const u = { runs: { value: four(runs, N) }, ways: { value: four(ways, M) }, fields: { value: four((fields ?? []).map((f) => [...f, 1]), 4) }, eye: { value: new T.Vector3(...eye) }, tread: { value: new T.Vector2(...tread) } };
  const g = slabs([p.outline.map(([x, z]) => [x, p.y + 0.034, z])]); for (const [m, o] of [[own(tint(u)), -8], [skin(u), -6]]) { const q = new T.Mesh(g, m); q.renderOrder = o; q.receiveShadow = true; q.name = 'glaze'; c.w.g.add(q); }
}
