// Steam, smoke and sparks. Every puff is a card that faces whoever looks; one mesh carries all of a level's.
import * as T from '../../../three.js';
import { EVEN } from '../../../fxkit.js';
import { hero } from '../../../props.js';

const { sin, max, round } = Math, pick = (x, y = 0) => { const a = sin(x * 12.9898 + y * 78.233) * 43758.5453; return a - Math.floor(a); };
const board = (data, n, m, order, w = 1, h = 1) => { const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(w, h), b = new T.InstancedInterleavedBuffer(new Float32Array(data), 8); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('at', new T.InterleavedBufferAttribute(b, 4, 0)); g.setAttribute('way', new T.InterleavedBufferAttribute(b, 4, 4)); g.instanceCount = n; const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; o.name = 'mist'; o.castShadow = false; return o; };
// list: [x, y, z, how wide, how high it climbs, kind]. kind 0 steam, 1 smoke lit from below, 2 the black smoke of a chimney
export function steam(list, time, fog, tint = new T.Color(.42,.45,.46)) {
  const D = []; let n = 0; for (const [i, [x, y, z, r, h, kind]] of list.entries()) { const m = kind === 3 ? 4 : kind === 2 ? 7 : max(3, Math.min(7, round(h / r) + 2)); for (let j = 0; j < m; j++, n++) D.push(x, y, z, r, h, kind, (j + 0.6 * pick(i, j)) / m, pick(j, i)); }
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: time, N: EVEN, fogc: { value: new T.Color(fog) }, steamc: { value: new T.Color(tint) }, hp: hero }, vertexShader: `attribute vec4 at, way; uniform float t; uniform vec3 hp; varying vec2 u; varying vec3 q; varying float life, far, wy; void main(){
      float big=step(1.5,way.y), v=fract(way.z+t*(big>.5?.035:.085+.03*way.w)); life=v; float r=at.w*(big>.5?.8+3.2*v:.55+1.75*v), s=way.w*6.283; if(way.y>2.5){ v=.5; life=.3; r=at.w*(.75+.5*way.w); s+=t*.02*(way.w-.5); } vec3 p=at.xyz+(way.y>2.5?vec3(cos(s)*at.w*.8,way.x*(way.w-.3),sin(s)*at.w*.8):vec3(0.)); if(way.y<2.5) p=at.xyz+vec3(v*way.x*(.2+.25*big)+sin(v*5.+s)*at.w*.35,way.x*v+r*.4,cos(v*4.+s)*at.w*.3);
      u=position.xy*2.; q=vec3(way.w*7.+at.x*.13,way.z*3.-t*.05,way.y); vec4 e=viewMatrix*vec4(p,1.); far=-e.z; float a=s+t*.12*(way.w-.5); e.xy+=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy*2.*r*(way.y>2.5?vec2(1.,.55):vec2(1.)); { vec2 o=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy*2.*r*(way.y>2.5?vec2(1.,.55):vec2(1.)); wy=p.y+(vec4(o,0.,0.)*viewMatrix).y; } gl_Position=projectionMatrix*e; }`,
    fragmentShader: `uniform sampler2D N; uniform vec3 fogc,steamc; varying vec2 u; varying vec3 q; varying float life, far, wy; void main(){ float d=length(u); if(d>1.) discard; float n=texture2D(N,u*.17+q.xy).r*.62+texture2D(N,u*.43-q.yx*1.3).r*.38; float a=smoothstep(1.,.15,d)*smoothstep(.3,.66,n+.18*(1.-d))*smoothstep(0.,.12,life)*pow(1.-life,1.15); a*=q.z>2.5?1.25:q.z>1.5?.62:q.z>.5?.3:.42; a*=smoothstep(5.,17.,far)*smoothstep(-30.,-22.,wy)*(q.z>2.5?smoothstep(-4.,-13.,wy):1.); if(a<.004) discard;
      vec3 c=q.z>2.5?mix(fogc*.62,fogc*1.5,n):q.z>1.5?mix(vec3(.028,.028,.031),vec3(.13,.137,.147),life):q.z>.5?mix(vec3(.5,.2,.07),vec3(.17,.165,.165),smoothstep(0.,.32,life)):steamc; c*=.72+.55*n; c=mix(c,fogc,smoothstep(50.,260.,far)*.8); gl_FragColor=vec4(c,a*(1.-smoothstep(300.,400.,far)));
      #include <colorspace_fragment>
    }` }); return board(D, n, m, 7.2);
}
// list: [x, y, z, how wide they fly, how high, how many]
export function sparks(list, time) {
  const D = []; let n = 0; for (const [i, [x, y, z, r, h, many]] of list.entries()) for (let j = 0; j < many; j++, n++) D.push(x, y, z, r, h, pick(i, j) * 6.283, pick(j, i), pick(i + j, 7));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: time }, vertexShader: `attribute vec4 at, way; uniform float t; varying float life; void main(){ float v=fract(way.w+t*(.25+.4*way.z)); life=1.-v; float r=at.w*(.15+v*(.4+way.z)); vec3 p=at.xyz+vec3(cos(way.y)*r+sin(v*7.+way.y)*.2,way.x*(v*(1.5+way.z)-1.1*v*v),sin(way.y)*r); vec4 e=viewMatrix*vec4(p,1.); e.xy+=position.xy*vec2(.42,1.5)*(.3+.75*way.z)*(1.+max(0.,-e.z-20.)*.02); gl_Position=projectionMatrix*e; }`, fragmentShader: 'varying float life; void main(){ gl_FragColor=vec4(vec3(3.,1.1+.8*life,.2)*life,1.);\n#include <colorspace_fragment>\n}' }); return board(D, n, m, 7.4, 0.07, 0.11);
}
// Light let through a rent in the storm: tall soft blades that lean the way the sun does. list: [x, z, how wide, how strong]
export function shafts(list, dir, time) {
  const D = []; for (const [x, z, w, s] of list) D.push(x, -40, z, w, 190, s, pick(x, z), 0); const l = Math.hypot(...dir), g = new T.Vector3(dir[0] / l, dir[1] / l, dir[2] / l);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { t: time, N: EVEN, g: { value: g } }, vertexShader: `attribute vec4 at, way; uniform vec3 g; varying vec2 u; varying vec2 s; varying float far; void main(){ float h=position.y+.5; vec3 p=at.xyz+g*(way.x*h/max(.3,g.y)), side=normalize(cross(g,p-cameraPosition)); p+=side*position.x*at.w*(1.15-.5*h); u=vec2(position.x*2.,h); s=way.yz; vec4 e=viewMatrix*vec4(p,1.); far=-e.z; gl_Position=projectionMatrix*e; }`,
    fragmentShader: `uniform sampler2D N; uniform float t; varying vec2 u; varying vec2 s; varying float far; void main(){ float n=texture2D(N,vec2(u.x*.16+s.y+t*.003,s.y*3.)).r, a=pow(max(0.,1.-u.x*u.x),1.4)*smoothstep(.16,.42,u.y)*smoothstep(1.,.62,u.y)*smoothstep(.3,.75,n+.12); a*=s.x*smoothstep(22.,70.,far)*(1.-smoothstep(250.,360.,far)); gl_FragColor=vec4(vec3(1.,.9,.74)*a*.17,1.);
    #include <colorspace_fragment>
    }` }); return board(D, list.length, m, 6.6);
}
