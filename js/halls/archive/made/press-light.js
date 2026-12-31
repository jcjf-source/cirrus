// What the great press throws on the floor of the court, so that it is felt where it cannot be seen: the light of the fires behind it
// comes through the gap under the platen and shuts at every strike, and the spokes of its wheels go round over the boards on both sides.
import { T } from '../../../gfx.js';
import { own } from '../../stone.js';
import { sector, spoke } from './press-court.js';
import { at } from '../craft.js';
import { INK } from './materials.js';
import { pick } from './bench.js';
import { rise, turned, SIZE } from './press-machine.js';
import { loose } from './press-dress.js';

const { sin, cos, PI, round } = Math, S2 = [-1, 1], U = { gap: { value: 0 }, turn: { value: 0 } };
let glow; const shine = () => (glow ??= own(new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.DstColorFactor, blendDst: T.OneFactor, uniforms: U,
  vertexShader: 'varying vec3 w; varying float far; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; vec4 v=viewMatrix*p; far=-v.z; gl_Position=projectionMatrix*v; }',
  // every ray is followed from the fire to the floor: s is how far along it the casting stands
  fragmentShader: `uniform float gap, turn; varying vec3 w; varying float far;
float under(vec2 f){ float d=21.5-f.x; if(d<8.) return 0.; float s=7.5/d, y=9.*(1.-s), z=(f.y+72.)*s, e=.10+.012*d; return smoothstep(4.3-e,4.3+e,y)*(1.-smoothstep(4.4+gap-e,4.4+gap+e,y))*(1.-smoothstep(3.5-e*2.,3.5+e*2.,abs(z)))*smoothstep(.05,.5,gap)*(1.-smoothstep(14.,34.,d)*.8); }
float wheels(vec2 f){ float d=abs(f.y+72.); if(d<8.5) return 0.; float s=8.24/d, y=10.*(1.-s)-4.73, x=24.+(f.x-24.)*s-16.78, r=length(vec2(x,y))/3.1, a=atan(y,x)-turn*sign(f.y+72.), e=.02+.0022*d; float rim=smoothstep(.79+e,.79-e,r)*smoothstep(.36-e,.36+e,r), arm=abs(sin(a*3.))*r, open=smoothstep(.16-e*2.,.16+e*2.,arm)*rim; float edge=1.02+.035*sign(sin(a*40.)); open+=.7*smoothstep(edge-e,edge+e,r)*(1.-smoothstep(1.2,1.6,r)); return open*(1.-smoothstep(16.,36.,d)); }
void main(){ float in_=1.-smoothstep(33.,35.4,length(w.xz-vec2(-16.,-68.))); float k=(under(w.xz)*.75+wheels(w.xz)*1.4)*in_*(1.-smoothstep(70.,120.,far)); if(k<.01) discard; gl_FragColor=vec4(vec3(1.,.72,.42)*k,1.); }` })));
export function pressLight(k) {
  const g = new T.PlaneGeometry(44, 72); g.rotateX(-PI / 2); const m = new T.Mesh(g, shine()); m.position.set(0, k.y + 0.0565, -68); m.name = 'Light of the press'; m.userData.layer = 'light'; m.renderOrder = -2; m.onBeforeRender = () => { const t = k.c.w.time?.value ?? 0; U.gap.value = rise(t) * SIZE; U.turn.value = turned(t); }; k.c.w.g.add(m);
}
// Rails let into the floor. They leave the foot of the press for the seal and, on a wide curve, for the roads that come in on both sides
const IRONWAY = ['press-cast', [0.3, 0.27, 0.235]], TIE = ['walnut', INK.umber.map((v) => v * 1.1)];
export function rails(k) {
  const o = [-16, -68], r0 = 24.2, g = 0.62, arcs = [[27, 166]];
  for (const [a, b] of arcs) { const A = (a - 90) * PI / 180, B = (b - 90) * PI / 180; for (const s of S2) { sector(k, o, r0 + s * g - 0.1, r0 + s * g + 0.1, A, B, 0.05, IRONWAY, 0.9); sector(k, o, r0 + s * g - 0.2, r0 + s * g + 0.2, A, B, 0.036, ['iron', [0.05, 0.046, 0.043]]); } const n = round(((B - A) * r0) / 1.15); for (let i = 0; i < n; i++) { const t = A + ((i + 0.5) / n) * (B - A); k.box(spoke(o, r0, t), 2.0, 0.34, 0, 0.034, TIE, t); } }
  for (const z of [-75.1, -68.9]) { k.box([5.0, z], 7.9, 0.15, 0, 0.05, IRONWAY); k.box([5.0, z], 7.9, 0.36, 0, 0.036, ['iron', [0.05, 0.046, 0.043]]); }
  // what has come off the press lies in a broad track before it, and has blown along the rails to where the roads come in
  for (let i = 0; i < 30; i++) { const u = pick(i, 71), v = pick(i, 72); loose(k, [8.4 - 7.6 * u, -72 + (v - 0.5) * (5.2 + 3 * u)], PI / 2 + (pick(i, 73) - 0.5) * 1.5, 0.034 + 0.002 * (i % 6), 1.0 + 0.7 * pick(i, 74), { kind: 'struck', flat: true, tone: 0.62 }); }
  for (let i = 0; i < 46; i++) { const s = i % 2, t = ((s ? 104 + 66 * pick(i, 5) ** 1.2 : 58 - 36 * pick(i, 5) ** 1.2) - 90) * PI / 180, r = r0 + (pick(i, 6) - 0.5) * 3.4, q = spoke(o, r, t); loose(k, q, pick(i, 7) * 6.28, 0.036 + 0.002 * (i % 6), 0.75 + 0.5 * pick(i, 8), { kind: i % 5 ? 'struck' : 'blank', flat: true }); }
  void at; void sin; void cos;
}
