// Borrowed Time: a dial with its works laid bare, the great gate with a pendulum in it, and an arcade of hourglasses that have run over.
import { T, TAU, pbr, rng } from '../../gfx.js';
import { NOISE } from '../../fxkit.js';
import { Kit, place, block, slab, plate, turned, ball, sweep, arc, plan as along, hoop, torus, rod, bar, circle, cog, strip, scroll, vine, both, times, tint, mat, leaf } from '../../hours/carve.js';
import { MOULD, collar, arched, panel, column } from '../../hours/parts.js';
import { H, SIDES, S } from '../yard.js';
import { polar, GILT } from '../floor.js';

const { PI, sin, cos, abs, max, min, hypot, atan2, round } = Math, rad = (d) => (d * PI) / 180;
const BRASS = '#77643f'; // what is let into these floors has gone dull
const UP = 1.2, LOW = -1.2, AXIS = -PI / 4;
// the right-hand arcade runs along here: s metres from the gate, n metres to the back
const EAST = (s, n = 0) => [20.1 + 0.478 * s + 0.878 * n, -3.7 + 0.878 * s - 0.478 * n];
// under the gate: a metres out along its way, l metres to the right
const GATE = (a, l) => [(a + l) * Math.SQRT1_2, (l - a) * Math.SQRT1_2];

export function plan(o) {
  const dial = o.round('Borrowed Time', 0, 0, 24, 15.25, { enter: [1.5, 7.2] }), ring = [];
  for (const [q, h, r0, r1 = 26.3] of [[-83, 9.8, 17.6, 24.7], [-65, 13, 17.7], [-46, 13, 17.75], [-28, 13, 17.8], [-10, 13, 17.85], [8, 11.5, 17.9]]) { const a = rad(q); ring.push(o.poly('The gallery of glasses', sin(a) * 22, -cos(a) * 22, [[180 - q, r1 - 22], [-q, 22 - r0], [90 - q - h, 22 * sin(rad(h))], [270 - q + h, 22 * sin(rad(h))]], { y: UP })); }
  const [gx, gz] = GATE(24.3, 0), gate = o.rect('Under the gate', gx, gz, 19.6, 14.2, 0, { y: UP, turn: 135 });
  const [fx, fz] = GATE(39.5, 0); o.rect('The way out', fx, fz, 8.8, 23, 0, { y: UP, turn: 135 });
  const [ex, ez] = EAST(7.5, 4.3); o.rect('The sanded gallery', ex, ez, 28, 10.6, 0, { y: UP, turn: 118.6 });
  const s = o.rect('The terrace of sand', -21.4, 20.2, 16.5, 12.6, 0, { y: LOW, turn: -45 }), e = o.rect('The last hour', 18.4, 22.6, 12.4, 13.4, 0, { turn: 45 });
  const at = (x, z) => ({ x, z });
  o.path(dial, ring[2], 2.65, { run: 2.4, lead: 0, to: at(-15.5, -15.5) }); o.path(dial, gate, 2.75, { run: 1.8, lead: 0 });
  o.path(dial, s, 2.55, { run: 2.4, lead: 0.05, to: at(-20.8, 20.8) }); o.path(dial, e, 2.7, { to: at(20.5, 20.5) });
  o.start = dial;
  o.view = { room: dial, rise: 0, radius: 26, pitch: 0.42, shot: { yh: -140, f: 2295, h: 24, at: [1318, 829] } };
}

/* ---------- the floor ---------- */
// a panel between two angles and two radii, its corners rounded. r: how much, [inner left, inner right, outer left, outer right]
const petal = (r0, r1, a0, a1, r = [1.4, 1.4, 0.2, 0.2]) => {
  const L = ((a1 - a0) * (r0 + r1)) / 2, D = r1 - r0, P = [], q = (cu, cv, k, from) => { for (let i = 0; i <= 6; i++) { const a = from + (i / 6) * H; P.push([cu + cos(a) * k, cv + sin(a) * k]); } }, edge = (u0, u1, v) => { for (let i = 1; i < 10; i++) P.push([u0 + ((u1 - u0) * i) / 10, v]); };
  q(r[0], r[0], r[0], PI); edge(r[0], L - r[1], 0); q(L - r[1], r[1], r[1], -H); q(L - r[3], D - r[3], r[3], 0); edge(L - r[3], r[2], D); q(r[2], D - r[2], r[2], H);
  return P.map(([u, v]) => polar(r0 + v, a0 + (u / L) * (a1 - a0)));
};
export { petal };
// a sheet of sand on the floor, thin at its edge
export const spill = (s, P, w) => { const { R } = s; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], n = max(2, round(hypot(b[0] - a[0], b[1] - a[1]) / (w * 0.22))); for (let j = 0; j < n; j++) { const k = j / n, x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k; for (let m = 0; m < 3; m++) s.blot(x + R(-0.4, 0.4) * w, z + R(-0.4, 0.4) * w, w * R(0.4, 0.85), m ? '184,150,94' : '205,174,116', R(0.25, 0.5)); } } };
// Paving in courses with fine joints. w: how wide a course is, turn: how the courses lie
export function paving(s, P, w = 0.95, turn = 0, k = 1) {
  const X = P.map((p) => p[0]), Z = P.map((p) => p[1]), mx = (min(...X) + max(...X)) / 2, mz = (min(...Z) + max(...Z)) / 2, r = hypot(max(...X) - min(...X), max(...Z) - min(...Z)) / 2 + w, S0 = sin(turn), C0 = cos(turn), { c, R } = s, at = (x, z) => [mx + x * C0 - z * S0, mz + x * S0 + z * C0];
  s.inside(P, () => { c.fillStyle = '#6f6759'; c.fillRect(mx - r, mz - r, 2 * r, 2 * r);
    for (let z = -r; z < r; z += w) for (let x = -r - R(w); x < r;) { const l = w * R(0.95, 1.6), t = R(0.88, 1.06) * k, v = R(-5, 5), Q = [at(x, z), at(x + l, z), at(x + l, z + w), at(x, z + w)], F = s.slab(Q, `rgb(${(201 * t + v) | 0},${(192 * t + v) | 0},${(174 * t) | 0})`, { gap: 0.02, lip: 0.035 }); if (R() < 0.2) { const a = R(0.2, 0.8), b = R(0.2, 0.8), g = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; s.crack(...g(F[0], F[1], a), ...g(F[3], F[2], b), 0.035, 0.14); } x += l; }
    s.veins([mx - r, mz - r, mx + r, mz + r], r * r * 0.35); });
}
const wheelwork = [[-3.3, -2.5, 1.5, 22, 0.3], [3.0, -2.6, 1.85, 30, 0], [-3.1, 1.6, 1.05, 16, 0.1], [-2.3, 3.2, 1.0, 15, 0], [2.6, 3.0, 1.15, 18, 0.2], [3.9, 1.1, 0.8, 12, 0]];
function floorOf(s) {
  const { c } = s, q = 11.4 * (PI / 180), all = [[-32, -32], [32, -32], [32, 32], [-32, 32]];
  paving(s, all, 1.0); for (const q of [[[-32, 32], [-32, 4], [-8, 6], [-4, 32]], [[32, 32], [6, 32], [6, 8], [15, 8], [32, 20]]]) paving(s, q, 0.95, PI / 4, 1.02); paving(s, [GATE(17, -10), GATE(17, 10), GATE(44, 10), GATE(44, -10)], 1.05, PI / 4, 0.96); s.dirt(260, 31, 0.2); s.faults(60, 31, 0.05);
  // the border: dark marble with gold in it
  s.inside(s.sector(0, 15.6, 0, TAU), () => { s.marble(all.map(([x, z]) => [x / 2, z / 2]), { col: '#4d4c48', cracks: 0 }); for (let i = 0; i < 90; i++) { const a = s.R(TAU), r = s.R(12.6, 15.3), [x, z] = polar(r, a), [u, v] = polar(r + s.R(-1, 1), a + s.R(-0.16, 0.16)); c.lineWidth = s.R(0.015, 0.05); c.strokeStyle = `rgba(${s.R() < 0.5 ? '176,150,104' : '160,166,170'},${s.R(0.2, 0.55)})`; c.beginPath(); c.moveTo(x, z); c.quadraticCurveTo((x + u) / 2 + s.R(-0.4, 0.4), (z + v) / 2 + s.R(-0.4, 0.4), u, v); c.stroke(); } });
  const light = () => `rgb(${s.R(206, 220) | 0},${s.R(193, 205) | 0},${s.R(170, 183) | 0})`, stone = (P, col, joints = []) => { s.marble(P, { col, cracks: 5 }); s.inside(P, () => { for (let i = 0; i < 5; i++) { const m = P[(s.R(P.length)) | 0]; s.blot(m[0] * 0.95, m[1] * 0.95, s.R(0.8, 2.2), '196,150,84', s.R(0.12, 0.3)); } for (const [a, b] of joints) { c.lineWidth = 0.045; c.strokeStyle = 'rgba(70,60,48,.75)'; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }); s.line(P, 0.13, true, BRASS); };
  for (let i = 0; i < 4; i++) {
    const n = i * H, d = n + PI / 4; // n: a quarter, with its stem and its little wheel; d: a way to the stairs
    s.inside(petal(8.8, 15.8, n - 0.5, n + 0.5, [0.01, 0.01, 0.01, 0.01]), () => {});
    { const P = petal(9.35, 15.8, d - q + 0.02, d + q - 0.02, [0.75, 0.75, 0.05, 0.05]); stone(P, light(), [[polar(9.3, d), polar(15.6, d)], [polar(11.6, d - q), polar(11.6, d + q)], [polar(13.7, d - q), polar(13.7, d + q)]]); }
    for (const g of [-1, 1]) { const a = [n + g * 0.045, n + g * (PI / 4 - q - 0.01)], P = petal(9.35, 12.3, min(...a), max(...a), g > 0 ? [1.35, 0.35, 0.8, 0.06] : [0.35, 1.35, 0.06, 0.8]), m = (a[0] + a[1]) / 2; stone(P, light(), [[polar(9.3, m - 0.05), polar(12.3, m)], [polar(10.9, m), polar(10.8, a[1])]]); s.line([polar(9, d + g * q), polar(15.6, d + g * q)], 0.17, false, BRASS); }
    // leafwork where the panels part, and the stem that runs out to the wheel
    s.line([polar(9, n), polar(11.4, n)], 0.12); for (const [r, a] of [[9.5, n], [9.35, d - q], [9.35, d + q]]) { const [x, z] = polar(r, a); s.scrolls(x, z, 0.55, 3, 0.06); s.blot(x, z, 0.5, '150,112,52', 0.5); }
    { const [x, z] = polar(12.75, n); for (const g of [-1, 1]) { const [u, v] = polar(12.75, n + g * 0.13); s.medal(u, v, 0.7, { face: '#4a4234', hub: 0, rings: 2, marks: 0 }); } s.medal(x, z, 1.55, { face: '#3a3832', hub: 0, rings: 3, marks: 24 }); s.gear(x, z, 1.0, 26, { spokes: 12 }); s.rose(x, z, 0.4, 8); }
  }
  for (let i = 0; i < 4; i++) { const n = i * H; const A = s.sector(12.28, 12.42, n + 0.13, n + H - 0.13); c.fillStyle = BRASS; s.inside(A, () => c.fillRect(-16, -16, 32, 32)); for (const r of [12.27, 12.43]) { c.beginPath(); c.arc(0, 0, r, n - H + 0.13, n - 0.13); c.lineWidth = 0.04; c.strokeStyle = GILT; c.stroke(); } }
  // the hours
  s.band(7.95, 8.95, '#4a4945'); s.stones(5.95, 7.95, 24, () => light(), PI / 24); for (const [q, w] of [[8.95, 0.24], [8.72, 0.07], [7.98, 0.16]]) s.ring(q, w, 0, 0, BRASS); s.ticks(60, 8.02, 8.65, 0.045, 5); s.spokes(12, 8, 8.7, 0.09, PI / 12);
  s.numerals(7.0, 1.5, { ink: '#6a5230' }); s.numerals(8.36, 0.55, { ink: '#a98444', skip: (i) => i % 3 });
  for (let i = 0; i < 12; i++) s.rose(...polar(6.95, ((i + 0.5) / 12) * TAU), 0.3, 4, 0.3);
  s.band(5.0, 5.95, '#363532'); for (const [q, w] of [[5.92, 0.2], [5.6, 0.1], [5.1, 0.2]]) s.ring(q, w, 0, 0, BRASS); s.ticks(48, 5.15, 5.55, 0.05, 4);
  // the works
  s.inside(s.sector(0, 5.05, 0, TAU), () => { s.marble([[-5.2, -5.2], [5.2, -5.2], [5.2, 5.2], [-5.2, 5.2]], { col: '#24211d', cracks: 0 }); for (const [x, z, r, n] of [[0.9, 3.9, 1.4, 20], [-4.2, 0, 1.3, 18], [4.2, -0.4, 1.4, 20], [0.4, -4.2, 1.2, 18]]) s.gear(x, z, r, n, { col: '#4a3a20' }); for (const [x, z, r] of [[-1.2, -0.8, 3.7], [1.6, 0.9, 3.3], [-0.6, 1.4, 3.6]]) s.ring(r, 0.13, x, z); s.spokes(4, 2.6, 5.1, 0.24); });
  for (const [x, z, r, n] of wheelwork) s.gear(x, z, r, n, { spokes: 6, col: BRASS });
  c.beginPath(); c.arc(0, 0, 2.75, 0, TAU); c.fillStyle = '#4b4636'; c.fill(); s.ring(2.72, 0.16); s.ring(1.62, 0.1); s.ring(1.2, 0.07); s.numerals(2.15, 0.62, { ink: '#b08a48' }); s.ticks(60, 2.45, 2.65, 0.03);
  // rings in the floor of the terraces
  for (const [[x, z], r] of [[[-14.1, -14.4], 1.95], [GATE(22.4, 0), 2.7]]) { for (const [k, w] of [[1, 0.1], [0.86, 0.05], [0.5, 0.09], [0.26, 0.07]]) s.ring(r * k, w, x, z); c.save(); c.translate(x, z); s.spokes(16, r * 0.52, r * 0.84, 0.035); s.rose(0, 0, r * 0.24, 8); c.restore(); }
  for (const g of SIDES) s.line([GATE(18.5, g * 5.2), GATE(31, g * 5.2)], 0.12); s.line([GATE(26.5, -5.2), GATE(26.5, 5.2)], 0.12);
  // sand, where a glass has run over
  spill(s, [[-19.2, -4.6], [-18.6, -6.4], [-17.6, -7.2], [-16.8, -6.2]], 1.3); spill(s, [[-19, -9], [-18.4, -7.4]], 0.9);
  spill(s, [[-5.0, -21.5], [-6.6, -20.8], [-6.2, -19.4], [-6, -18], [-5.9, -17]], 1.25); spill(s, [[4.4, -22], [4.6, -20], [4.3, -18]], 1.5);
  spill(s, [EAST(4, 5), EAST(2.6, 2), EAST(2.2, 0), EAST(2.2, -1)], 1.7); spill(s, [EAST(9, 7), EAST(8.6, 3), EAST(7.8, 0.6), EAST(7.6, -1)], 1.9); spill(s, [EAST(6, 5), EAST(9, 5)], 2);
  spill(s, [[-20.5, 17.4], [-19.6, 19.4]], 1.7); spill(s, [[18.5, 21], [18.9, 22.4]], 1.6); spill(s, [[17.5, 15.6], [20, 18]], 0.9);
  s.edges(times(24, (i) => polar(15.3, (i / 24) * TAU)), 0.9, 0.24); s.faults(26, 15, 0.045); s.chips(300, 31); s.dirt(60, 15, 0.12);
}

/* ---------- glass and sand ---------- */
const SAND = mat(0xffffff, 0xffffff, 'plain'), LID = mat(0x5e4524, 0xa8844a, 'plain'), WORN = mat(0x54401f, 0x9a7842, 'plain'), ROCK = mat(0x2b2521, 0x8d7a68, 'aged', 7), PALE = mat(0xb59f72, 0xf0deb0, 'plain'), TURF = mat(0x2b2a13, 0x545029, 'plain');
let pane, stream, grains;
// sand that lies still
export const sandMat = () => { if (!grains) { grains = pbr({ color: 0xbda27a }, 'soft'); grains.userData.keep = true; } return grains; };
// Glass shows at its rim, and where the sky stands in it
export function glass() {
  if (!pane) { pane = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { sky: { value: new T.Vector3(-0.5, 0.62, 0.6).normalize() } },
    vertexShader: 'varying vec3 n,w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; n=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec3 n,w; uniform vec3 sky; void main(){ vec3 N=normalize(n), V=normalize(cameraPosition-w); if(dot(N,V)<0.) N=-N; float f=1.-dot(N,V), rim=pow(f,2.6);
      vec3 r=reflect(-V,N); float pane=smoothstep(.93,.96,dot(r,sky)), soft=smoothstep(.55,1.,dot(r,sky)); vec3 c=mix(vec3(.42,.47,.5),vec3(.86,.9,.9),clamp(rim*1.2+soft*.5,0.,1.)); c=mix(c,vec3(1.15,1.12,1.05),pane);
      gl_FragColor=vec4(c,.045+.6*rim+.1*soft+.6*pane); #include <colorspace_fragment>
      }`.replace(' #include', '\n#include') }); pane.userData.keep = true; }
  return pane;
}
// The painted air. The horizon of these paintings lies above their upper edge, so all their sky is under it: here it hangs as far off as one sees,
// in the painting's own colours. G: rows of sRGB colours at the columns U and rows V of the painting. sun: the pixel that the rays come from. rise: how high over the horizon it reaches. vivid: how much stronger its colours are laid on, for the picture's finish takes some away again
export function airscape(c, { U, V, G, sun = [0, -300], rays = 0.1, k = 1, rise = 0.06, vivid = 1.5 }) {
  const w = U.length, h = V.length, t = new T.DataTexture(new Uint8Array(G.flat().flatMap((q) => [q >> 16, (q >> 8) & 255, q & 255, 255])), w, h, T.RGBAFormat); t.minFilter = t.magFilter = T.LinearFilter; t.colorSpace = T.NoColorSpace; t.needsUpdate = true;
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: T.BackSide, uniforms: { N: NOISE, G: { value: t }, t: c.w.time, cam: { value: new T.Vector4(c.at.yh, c.at.f, sin(c.at.yaw), cos(c.at.yaw)) }, sun: { value: new T.Vector2(...sun) }, o: { value: new T.Vector3(rays, k, V[h - 1]) } }, defines: { W: w, HH: h },
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=viewMatrix*vec4(cameraPosition+position*205.,1.); gl_Position=projectionMatrix*p; }',
    fragmentShader: `varying vec3 d; uniform sampler2D N,G; uniform float t; uniform vec4 cam; uniform vec2 sun; uniform vec3 o;
    const float U[W]=float[W](${U.map((v) => v.toFixed(1))}), V[HH]=float[HH](${V.map((v) => v.toFixed(1))});
    float fb(vec2 q){ return texture2D(N,q).r*.5+texture2D(N,q*2.13+.37).r*.27+texture2D(N,q*4.7+.11).r*.15+texture2D(N,q*10.3+.7).r*.08; }
    void main(){ vec3 e=normalize(d); float X=e.x*cam.w+e.z*cam.z, Z=e.x*cam.z-e.z*cam.w, l=length(vec2(X,Z)), az=atan(X,Z); az=abs(az)>1.5708?sign(az)*(3.1416-abs(az)):az;
      float u=1288.+cam.y*(abs(az)<.7?tan(az):sign(az)*(.842+(abs(az)-.7)*1.7)), v=cam.x-cam.y*e.y/l*(abs(az)<.7?1./cos(az):1.3);
      float i=0.,j=0.; for(int a=0;a<W-1;a++) i+=clamp((u-U[a])/(U[a+1]-U[a]),0.,1.); for(int a=0;a<HH-1;a++) j+=clamp((v-V[a])/(V[a+1]-V[a]),0.,1.);
      vec2 f=fract(vec2(i,j)); f=f*f*(3.-2.*f); vec3 c=texture2D(G,(floor(vec2(i,j))+f+.5)/vec2(float(W),float(HH))).rgb;
      // heaps of cloud, lit from where the sun is; higher up only streaks
      float big=smoothstep(60.,330.,v); vec2 q=vec2(u,v*mix(3.4,1.5,big))/mix(2300.,1500.,big)+vec2(t*.0005,0.), s=normalize(sun-vec2(u,v))*.012; float n=fb(q), n2=fb(q+s), heap=smoothstep(.44,.62,n), light=clamp((n-n2)*9.,-1.,1.);
      c*=1.+(heap-.55)*.34*mix(.6,1.,big)+light*.26*(.35+.65*heap); c=mix(c,c*vec3(1.05,1.03,.98)+.02,heap*.6);
      float a=atan(u-sun.x,v-sun.y), r=length(vec2(u,v)-sun), ray=smoothstep(.42,.66,texture2D(N,vec2(a*.42,.31)).r*.6+texture2D(N,vec2(a*1.3,.7)).r*.4); c+=vec3(1.,.93,.72)*ray*o.x*smoothstep(1500.,300.,r);
      c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,${vivid.toFixed(2)}); c=pow(max(c,0.),vec3(2.2))*o.y; gl_FragColor=vec4(c,smoothstep(o.z,o.z-190.+90.*(n-.5),v)*smoothstep(${rise.toFixed(3)},${(rise - 0.08).toFixed(3)},e.y));
      #include <colorspace_fragment>
    }` });
  const g = new T.SphereGeometry(1, 48, 32), S0 = new T.Mesh(g, m); S0.frustumCulled = false; S0.renderOrder = 5.4; c.w.g.add(S0);
  for (const p of c.P) p.foot = -17; // the kit's own white collar of cloud lies too near for these paintings
}
// The world lays white clouds round every island after the stage is built, and shafts of light over its floors. The painted air stands in their
// place: k is what is left of the clouds that lie in the painting's own view. sea: the flat sea of cloud goes too
export function clearAir(c, { k = 0, far = 90, sea = false } = {}) {
  let n = 0; c.w.anim.push(() => { if (n++ > 2) return; c.w.g.traverse((o) => { const A = o.geometry?.attributes; const m = o.material?.uniforms; if ((A?.foot && A.top) || (sea && m?.I && m.L && m.n)) o.visible = false; if (!A?.at || !A.look || !A.at.count || o.userData.mine || o.userData.cleared) return; o.userData.cleared = true;
    for (let i = 0; i < A.at.count; i++) { const [u, v, Z] = c.at.see(A.at.getX(i), A.at.getY(i), A.at.getZ(i)); if (o.material.defines?.PULL || (Z > 0 && Z < far && u > -400 && u < 3000 && v < 2000)) A.look.setW(i, A.look.getW(i) * k); } (A.look.data ?? A.look).needsUpdate = true; }); });
}
// Mist: soft, torn, of any colour. [u, v, across in pixels, metres before the eye, colour, how thick 0..1, height to width]
export function mist(c, L) {
  const pos = [], at = [], col = [], idx = []; for (const [u, v, px, off, hue, a = 0.6, tall = 0.5] of L) { const [x, z] = c.at.away(u, off), y = c.at.height(x, z, v), w = px * c.at.metre(x, z), b = pos.length / 3, q = new T.Color(hue); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, z); at.push((i * w) / 2, (j * w * tall) / 2, u * 0.013 + v * 0.007); col.push(q.r, q.g, q.b, a); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('at', new T.Float32BufferAttribute(at, 3)); g.setAttribute('hue', new T.Float32BufferAttribute(col, 4)); g.setIndex(idx);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { N: NOISE, t: c.w.time }, vertexShader: 'attribute vec3 at; attribute vec4 hue; varying vec3 q; varying vec4 h; varying float near; void main(){ h=hue; q=vec3(sign(at.xy),at.z); vec4 p=viewMatrix*vec4(position,1.); near=smoothstep(4.,14.,-p.z); p.xy+=at.xy; gl_Position=projectionMatrix*p; }',
    fragmentShader: `varying vec3 q; varying vec4 h; varying float near; uniform sampler2D N; uniform float t; void main(){ vec2 e=q.xy*.21+q.z; e.x+=t*.0035; float n=texture2D(N,e).r*.55+texture2D(N,e*2.6+.3).r*.3+texture2D(N,e*6.).r*.15, r=1.-dot(q.xy,q.xy); float a=smoothstep(.0,.75,r*1.15-(1.-n)*.75)*h.a*near; if(a<.004) discard; gl_FragColor=vec4(h.rgb*(.78+.5*n),a);
      #include <colorspace_fragment>
    }` }); const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6.5; c.w.g.add(o);
}
// Sand as it falls: streaks that thin out on the way down
function falling(time) { stream ??= new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { N: NOISE, t: { value: 0 } },
  vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 u; uniform sampler2D N; uniform float t; void main(){ float d=u.y, a=texture2D(N,vec2(u.x*.55,d*.16-t*.24)).r, b=texture2D(N,vec2(u.x*1.9+.3,d*.45-t*.42)).r, g=texture2D(N,vec2(u.x*5.,d*3.2-t*1.4)).r, e=smoothstep(0.,.16,u.x)*smoothstep(1.,.84,u.x);
    float k=smoothstep(.2+.3*d,.55+.3*d,a*.5+b*.5), s=smoothstep(.6,.75,g)*.5; float o=clamp(k*1.1+s*.6,0.,1.)*e*smoothstep(1.,.45,d); vec3 c=mix(vec3(.17,.11,.05),vec3(.6,.45,.25),smoothstep(.25,.8,a*.6+b*.4+s*.4)); gl_FragColor=vec4(c,o);
    #include <colorspace_fragment>
  }` }); stream.userData.keep = true; stream.uniforms.t = time; return stream; }
// from the lip a..b, thrown out along (dx, dz), `drop` metres down
export function sandfall(c, a, b, y, [dx, dz], drop) {
  const pos = [], uv = [], idx = [], m = 6, n = 16; for (let L = 0; L < 2; L++) { const base = pos.length / 3; for (let j = 0; j <= n; j++) { const d = j / n, out = 0.5 * Math.min(1, Math.sqrt(d * 7)) * (1 - L * 0.4), f = 0.5 + 0.5 * (1 - 0.32 * Math.sqrt(d)); for (let i = 0; i <= m; i++) { const u = i / m, q = 0.5 + (u - 0.5) * f, bow = 0.16 * sin(u * PI); pos.push(a[0] + (b[0] - a[0]) * q + dx * (out + bow), y + 0.05 - drop * d * d * 0.55 - drop * d * 0.45 + (j ? 0 : 0.02), a[1] + (b[1] - a[1]) * q + dz * (out + bow)); uv.push(u, d); if (i && j) { const e = base + j * (m + 1) + i; idx.push(e, e - 1, e - m - 2, e, e - m - 2, e - m - 1); } } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const o = new T.Mesh(g, falling(c.w.time)); o.renderOrder = 7; c.w.g.add(o);
}
// An hourglass as tall as a house, h over all. What is solid, and the glass
export function sandglass(h = 7.2, level = 0.5, posts = 4) {
  const K = new Kit(), G = new Kit(), D = new Kit(), R = h * 0.242, y0 = h * 0.115, y1 = h * 0.9, r = R * 0.74, n = (30);
  turned(K, [[R, 0], [R * 1.03, h * 0.006], [R * 1.03, h * 0.03], [R * 0.97, h * 0.036], [R * 0.95, h * 0.066], [R * 1.0, h * 0.072], [R * 0.99, h * 0.08], [R * 0.84, h * 0.084], [R * 0.82, h * 0.108], [R * 0.76, h * 0.115], [0, h * 0.116]], LID, { n }); torus(K, R * 1.0, h * 0.005, S.gilt, { p: [0, 0, 0], n: 8, k: 3 });
  turned(K, [[0, -h * 0.1], [R * 0.78, -h * 0.1], [R * 0.84, -h * 0.088], [R * 0.86, -h * 0.076], [R * 0.96, -h * 0.07], [R * 0.95, -h * 0.034], [R, -h * 0.028], [R * 1.03, -h * 0.022], [R * 1.03, -h * 0.004], [R * 1.0, 0], [R * 0.72, h * 0.001], [R * 0.7, h * 0.004], [R * 0.66, h * 0.004], [R * 0.64, 0], [R * 0.32, 0], [R * 0.31, h * 0.003], [0, h * 0.004]], LID, { n, p: [0, h, 0] });
  // the bands of cut leafwork round both, and the hours on the lid
  for (const [y, q, l] of [[0.052, 0.96, 0.024], [0.949, 0.955, 0.03]]) for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, P = new Kit(); block(P, [0, 0, 0], [l * h * 0.8, l * h * 0.24, 0.04], i % 2 ? S.bronze : S.gilt, { b: 0.008 }); K.put(P, place(sin(a) * R * q, h * y, cos(a) * R * q, a, 1, 0, i % 2 ? 0.75 : -0.75)); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, l = R * 0.2; for (const u of i % 3 ? [0] : [-1, 1]) { const P = new Kit(); block(P, [u * R * 0.035, 0, 0], [R * 0.028, 0.02, l], S.dark, { b: 0 }); K.put(P, place(sin(a) * R * 0.49, h * 1.0015, cos(a) * R * 0.49, a)); } }
  for (let i = 0; i < posts; i++) { const a = PI / 4 + (i / posts) * TAU, x = sin(a) * R * 0.87, z = cos(a) * R * 0.87, q = h * 0.0135, b = h * 0.075, t = h * 0.93, at = (f) => b + (t - b) * f; turned(K, [[q * 1.7, b], [q * 1.75, at(0.012)], [q * 1.1, at(0.03)], [q * 1.5, at(0.045)], [q * 1.05, at(0.07)], [q * 1.3, at(0.2)], [q * 0.95, at(0.4)], [q * 1.5, at(0.43)], [q * 1.0, at(0.46)], [q * 1.95, at(0.5)], [q * 1.0, at(0.54)], [q * 1.5, at(0.57)], [q * 0.95, at(0.6)], [q * 1.3, at(0.8)], [q * 1.05, at(0.93)], [q * 1.6, at(0.955)], [q * 1.1, at(0.97)], [q * 1.7, at(1)]], LID, { n: 9, p: [x, 0, z] }); ball(K, [x, h * 1.006, z], h * 0.013, S.brass, 9); }
  const wall = (t) => { const u = abs(t * 2 - 1); const q = min(1, u / 0.6); return r * (0.07 + 0.93 * (1.45 * q - 0.45 * q ** 3) * (u > 0.6 ? Math.sqrt(max(0, 1 - ((u - 0.6) / 0.52) ** 2)) : 1)); }, at = (t) => y0 + (y1 - y0) * t, N = (26);
  turned(G, times(N + 1, (i) => [wall(i / N), at(i / N)]), S.face, { n: (26) });
  const top = 0.55 + 0.27 * level, low = 0.12 + 0.2 * (1 - level), P = (a, b, k) => times(k + 1, (i) => { const t = a + ((b - a) * i) / k; return [wall(t) * 0.95, at(t)]; });
  turned(D, [...P(0.5, top, 8), [wall(top) * 0.72, at(top) - h * 0.004], [wall(top) * 0.3, at(top) - h * 0.035], [0, at(top) - h * 0.05]], SAND, { n: 20 }); turned(D, [...P(0.004, low, 7), [wall(low) * 0.6, at(low) + h * 0.03], [wall(low) * 0.2, at(low) + h * 0.085], [0, at(low) + h * 0.1]], SAND, { n: 20 }); rod(D, [0, at(low), 0], [0, at(0.52), 0], h * 0.004, SAND, 5);
  return { K, G, D };
}
// a low heap, a metre to its edge and a metre high
export function heap(seed = 1) { const K = new Kit(); turned(K, [[1, 0], [0.9, 0.05], [0.72, 0.17], [0.5, 0.42], [0.3, 0.72], [0.14, 0.93], [0, 1]], SAND, { n: 22 }); for (let i = 0; i < K.pos.length; i += 3) { const a = atan2(K.pos[i], K.pos[i + 2]), k = 1 + 0.16 * sin(a * 3 + seed) + 0.09 * sin(a * 5 + seed * 2); K.pos[i] *= k; K.pos[i + 2] *= k; } return K; }
// Sets hourglasses where they stand: [[x, y, z, height, yaw, k], ...]; one drawing for their metal and one for their glass
export function glasses(c, L, level = [0.62, 0.45, 0.3]) {
  const all = new Kit(), run = new Kit(); L.forEach(([x, y, z, h, yaw = 0, r = h * 0.24], i) => { const l = level[i % level.length], M = sandglass(7.2, l), k = h / 7.2; c.def('sandglass' + l * 100, () => M.K); c.put('sandglass' + l * 100, x, y, z, yaw, k); all.put(M.G, place(x, y, z, yaw, k)); run.put(M.D, place(x, y, z, yaw, k)); if (r) c.solid(x, z, r, h); c.shadeAt(x, y, z, h * 0.36, 0.65); });
  const o = new T.Mesh(all.build(), glass()); o.renderOrder = 8; c.w.g.add(o); sandy(c, run);
}
export const sandy = (c, K) => { const o = new T.Mesh(K.build(), sandMat()); o.castShadow = o.receiveShadow = true; c.w.g.add(o); };

/* ---------- stone ---------- */
// the posts of these balustrades: broad, with a sunk panel and a low pyramid on top
export function stoutPost(tall = 0) { const K = new Kit(), w = 0.66, h = 1.16 + tall; slab(K, 0, 0, 0, w, h, w, S.stone, { b: 0.04 }); collar(K, 0, 0, 0, w, w, MOULD.foot(0.2, 0.07), S.pale); for (const a of [0, H, PI, -H]) { const P = new Kit(); panel(P, 0, 0.28, w / 2, w * 0.66, h - 0.54, { m: S.pale, ground: S.stone, t: 0.06, out: 0.035 }); K.put(P, place(0, 0, 0, a)); } slab(K, 0, h - 0.12, 0, w + 0.14, 0.1, w + 0.14, S.pale, { b: 0.03 }); slab(K, 0, h - 0.02, 0, w + 0.24, 0.13, w + 0.24, S.pale, { b: 0.05 }); turned(K, [[w * 0.76, 0], [w * 0.2, 0.13], [0, 0.135]], S.pale, { n: 4, from: PI / 4, p: [0, h + 0.1, 0] }); return K; }
// Rock split into tall blocks, its face towards +z, its head at 0; two metres and a half across and about seven high
export function crag(seed = 1) {
  const K = new Kit(), R = rng(seed * 311 + 7);
  for (let i = 0; i < 4; i++) { const n = 5 + (R(2) | 0), a0 = R(TAU), r = R(0.75, 1.25), h = R(4.5, 8), cx = (i % 2 ? 0.85 : -0.85) + R(-0.3, 0.3), cz = (i < 2 ? 0.2 : -1.0) + R(-0.3, 0.3), top = (i < 2 ? -R(0.1, 1.6) : R(-0.3, 0.3)), lean = R(0.05, 0.16), Q = times(n, (j) => { const a = a0 - ((j + R(-0.28, 0.28)) / n) * TAU; return [cos(a) * r * R(0.85, 1.1), sin(a) * r * R(0.85, 1.1), R(-0.22, 0.22)]; });
    const lv = [[0, 0.86, 0], [-0.16, 1, 0], [-h * R(0.3, 0.55), 1.0, R(-0.12, 0.12)], [-h, 0.72, 0]], at = (j, k) => { const [x, z, t] = Q[j % n], [y, f, dx] = lv[k]; return [cx + x * f + dx, top + y + (k < 2 ? t : t * 2), cz + z * f - lean * -y]; };
    const mid = [cx, top + 0.05, cz], core = [cx, top - h / 2, cz], face = (a, b, d, e, m, tone) => { const u = b.map((v, q) => v - a[q]), w = e.map((v, q) => v - a[q]), N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; leaf(K, N[0] * (a[0] - core[0]) + N[1] * (a[1] - core[1]) + N[2] * (a[2] - core[2]) > 0 ? [a, b, d, e] : [b, a, e, d], m, tone); };
    for (let j = 0; j < n; j++) { const tone = R(0.72, 1.18); for (let k = 0; k < 3; k++) face(at(j, k + 1), at(j + 1, k + 1), at(j + 1, k), at(j, k), ROCK, tone * [1.25, 1, 0.6][k]); } const green = R() < 0.55; for (let j = 0; j < n; j++) { const a = at(j, 0), b = at(j + 1, 0); face(mid, a, b, b.map((v, q) => (v + mid[q]) / 2), green ? TURF : ROCK, green ? 0.9 : 1.2); } }
  return K;
}
// Such rock all along a line of points [x, z], in tiers from y down. The drop lies on the left as one walks. every: metres from one to the next
export function crags(c, P, y, { every = 2.3, tiers = 3, step = 4.2, closed = false, k = 1, out = 0, draw = 0.5 } = {}) {
  c.def('crag', crag); const R = c.R; for (let i = 0; i + (closed ? 0 : 1) < P.length; i++) { const e = c.line(P[i], P[(i + 1) % P.length], y), n = max(1, round(e.L / (every * k))); for (let j = 0; j < n; j++) for (let t = 0; t < tiers; t++) { const [x, z] = e.at(((j + 0.5 + R(-0.25, 0.25)) / n - 0.5) * e.L, out - t * draw + R(-0.35, 0.35)), q = k * R(0.8, 1.2) * (1 + t * 0.18); c.put('crag:' + (1 + (R(6) | 0)), x, y - t * step * k - R(0, 0.8), z, atan2(e.n[0], e.n[1]) + R(-0.5, 0.5), q); } }
}
// a wheel gone brown with age
export function oldGear(teeth = 18, r = 1, d = 0, spokes = 6) { const K = new Kit(); cog(K, r, teeth, d || max(0.12, r * 0.13), WORN, { spokes, trim: LID, back: true }); return K; }
// a dark line under the edge of every step, as a painter draws it
export function risers(c) {
  for (const b of c.B) for (const [t0, t1, y0, y1] of b.parts) { if (abs(y1 - y0) < 0.01) continue; const n = max(2, round(abs(y0 - y1) / 0.17)), L = t1 - t0, up = y1 > y0, h = abs(y1 - y0) / n; for (let i = 0; i < n; i++) { const t = up ? t1 - (i * L) / n : t0 + (i * L) / n, top = max(y0, y1) - i * h, d = up ? -1 : 1, x = b.A[0] + b.d[0] * (t + d * 0.04), z = b.A[1] + b.d[1] * (t + d * 0.04), Q = new Kit(); block(Q, [0, top - 0.05 - (h - 0.05) / 2, 0], [2 * b.w - 0.05, h - 0.06, 0.05], S.shade, { b: 0 }); c.K.put(Q, place(x, 0, z, atan2(b.d[0], b.d[1]))); } }
}
const crossed = (K, w, h, z, m) => { const n = max(2, round(w / h / 0.95)), l = w / n; for (let i = 0; i < n; i++) for (const s of SIDES) { const x = -w / 2 + (i + 0.5) * l; rod(K, [x - (s * l) / 2, 0.03, z], [x + (s * l) / 2, h - 0.03, z], bar(0.07, 0.07, 0.015), m); } };
const TOP = { spring: 7.45, wall: 10.0, frieze: 10.95, head: 12.0 };
const run = (w, z) => [[-w / 2, z], [w / 2, z]];
// a pier of the arcade, and the console and block that stand over it. col: a column on its face
export function sandpier(col = 0, w = 1.3) {
  const K = new Kit(), { spring, wall, head } = TOP; slab(K, 0, 0, 0, w * 1.36, 0.62, w * 1.36, S.stone, { b: 0.05 }); collar(K, 0, 0.62, 0, w * 1.02, w * 1.02, MOULD.foot(0.42, 0.22), S.pale); slab(K, 0, 0.6, 0, w, spring - 0.6, w, S.stone, { b: 0.05 });
  collar(K, 0, spring - 1.12, 0, w, w, [[0, 0], [0.06, 0], [0.09, 0.05], [0.05, 0.1], [0, 0.1]], S.pale); block(K, [0, spring - 0.78, 0], [w + 0.05, 0.5, w + 0.05], WORN, { b: 0.01 }); for (const a of [0, H, PI, -H]) { const V = new Kit(); vine(V, -w / 2, w / 2, 0, w / 2 + 0.03, 0.46, S.gilt, 2); K.put(V, place(0, spring - 0.78, 0, a)); } collar(K, 0, spring - 0.52, 0, w, w, MOULD.cap(0.52, 0.3), S.pale);
  if (col) { for (const x of col > 1 ? [-0.42, 0.42] : [0]) { slab(K, x, 0, w / 2 + 0.36, 0.86, 0.9, 0.8, S.stone, { b: 0.04 }); column(K, x, 0.9, w / 2 + 0.36, spring - 1.5, 0.3, { m: S.pale, g: S.bronze, leaf: S.brass }); } slab(K, 0, spring - 0.6, w / 2 + 0.3, w * 0.9, 0.6, 0.9, S.pale, { b: 0.05 }); }
  slab(K, 0, spring, 0, w * 0.98, wall - spring, 1.06, S.stone, { b: 0.02 });
  for (const s of SIDES) { const P = new Kit(), z = 0.52; for (const [y, h, d, q] of [[8.75, 0.3, 0.22, 0.5], [9.05, 0.32, 0.4, 0.62], [9.37, 0.3, 0.3, 0.66], [9.67, 0.33, 0.62, 0.74]]) slab(P, 0, y, z + d / 2 - 0.05, q, h, d + 0.1, S.pale, { b: 0.07 }); slab(P, 0, wall - 0.02, z, 0.98, 1.36, 1.0, S.stone, { b: 0.05 }); panel(P, 0, wall + 0.2, z + 0.5, 0.66, 0.92, { m: S.pale, ground: S.stone, t: 0.08 }); K.put(P, place(0, 0, 0, s > 0 ? 0 : PI)); }
  slab(K, 0, wall + 1.3, 0, 1.2, 0.2, 2.4, S.pale, { b: 0.05 }); slab(K, 0, wall + 1.5, 0, 1.6, 0.66, 2.75, S.pale, { b: 0.09 });
  return K;
}
// one arch between two of them, w from pier to pier. look: 1 something has torn a hole in its cornice, 2 it broke off short on its left
export function sandbay(w = 5.2, look = 0, half = 0.65) {
  const K = new Kit(), { spring, wall, frieze, head } = TOP, r = w / 2 - half - 0.02, n = 16, d = 0.5, A = times(n + 1, (i) => { const a = (PI * i) / n; return [cos(a) * r, spring + sin(a) * r]; }).filter(([x]) => look !== 2 || x > -0.1);
  const x0 = look === 2 ? 0.1 : -w / 2; plate(K, [[x0, wall], ...(look === 2 ? [[x0, spring + r]] : [[x0, spring]]), ...A.reverse().filter((q) => look !== 2 || q[0] > 0.1), [w / 2, spring], [w / 2, wall]], -d, d, S.wall, { b: 0.02, edge: S.stone });
  for (const z of SIDES) { sweep(K, arc(r + 0.22, 0, look === 2 ? H - 0.05 : PI, n, [0, spring, z * d]), [[-0.22, -0.02 * z], [0.24, -0.02 * z], [0.24, 0.14 * z], [0.14, 0.18 * z], [0.08, 0.08 * z], [-0.12, 0.08 * z], [-0.22, 0.05 * z]], S.pale); if (look !== 2) plate(K, [[-0.24, spring + r - 0.12], [0.24, spring + r - 0.12], [0.36, wall - 0.05], [-0.36, wall - 0.05]], z > 0 ? 0.3 : -0.76, z > 0 ? 0.76 : -0.3, S.pale, { b: 0.05 }); }
  const l = w / 2 - x0, m = (w / 2 + x0) / 2, course = (y, h, dd, mt, b = 0.03) => { if (look !== 1) return slab(K, m, y, 0, l, h, dd, mt, { b }); slab(K, -w / 2 + w * 0.22, y, 0, w * 0.44, h, dd, mt, { b }); slab(K, w / 2 - w * 0.17, y, 0, w * 0.34, h, dd, mt, { b }); };
  course(wall, 0.12, 1.3, S.pale); course(wall + 0.12, frieze - wall - 0.12, 0.98, S.under, 0.01); course(frieze, 0.14, 1.3, S.pale); course(frieze + 0.14, 0.5, 1.55, S.stone, 0.05); course(frieze + 0.64, head - frieze - 0.64, 1.95, S.pale, 0.08);
  for (const s of SIDES) { const P = new Kit(), f = l - 1.1; for (const k of [0, 1]) { const Q = new Kit(); crossed(Q, f / 2 - 0.1, frieze - wall - 0.12, 0.5, S.pale); P.put(Q, place((k ? 1 : -1) * (f / 4), 0, 0)); } if (look !== 1) K.put(P, place(m, wall + 0.12, 0, s > 0 ? 0 : PI)); }
  if (look === 1) { const R = [0.3, 0.8, 0.5, 0.65, 0.4, 0.9]; R.forEach((q, i) => block(K, [0.08 + (i % 3 - 1) * 0.36, wall + 0.1 + i * 0.12, (i % 2 ? 0.2 : -0.25)], [0.4 + q * 0.3, 0.3, 0.7], tint(S.stone, 0.75 + q * 0.3), { b: 0.09 })); for (const x of [-0.55, 0.75]) for (let i = 0; i < 4; i++) block(K, [x, wall + 0.2 + i * 0.42, 0], [0.36 + 0.2 * R[i], 0.4, 1.0 + 0.3 * R[i + 1]], S.stone, { b: 0.08 }); }
  if (look === 2) { let q = 3; const R = () => ((q = (q * 16807) % 2147483647) % 1000) / 1000; for (let i = 0; i < 26; i++) { const y = spring + r - 0.3 + (i / 26) * (head - spring - r + 0.2); const P = new Kit(); block(P, [0, 0, 0], [0.5 + R() * 0.5, 0.45 + R() * 0.3, 0.5 + R() * 0.4], tint(S.stone, 0.8 + R() * 0.3), { b: 0.14 }); K.put(P, place(-0.05 - R() * 0.25, y, (R() - 0.5) * 1.0, R() * 0.8 - 0.4, 1, R() * 0.5 - 0.25, R() * 0.6 - 0.3)); } }
  return K;
}
const gilded = (K, r0, r1, z, y, n = 26) => { const q = (r0 + r1) / 2; hoop(K, r0, r1, 0.06, S.bronze, { p: [0, y, z], a0: 0, a1: PI, n: 40, b: 0.02 }); for (const r of [r0 + 0.06, r1 - 0.06]) sweep(K, arc(r, 0, PI, 30, [0, y, z + 0.05]), [[-0.05, 0], [0.05, 0], [0.04, 0.07], [-0.04, 0.07]], S.gilt); for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * PI, P = new Kit(), s = i % 2 ? 1 : -1; strip(P, times(8, (j) => { const t = (j / 7) * TAU * 1.05, l = (r1 - r0) * 0.34 * (1 - (0.6 * j) / 7); return [cos(t) * l * s, sin(t) * l, 0]; }), 0.09, 0.06, S.gilt, [0, 0, 1]); K.put(P, place(cos(a) * q, y + sin(a) * q, z + 0.05, 0, 1, 0, a)); } };
export { gilded };
// a band of bronze with leafwork, facing +z
const goldband = (K, x0, x1, y, h, z) => { block(K, [(x0 + x1) / 2, y + h / 2, z - 0.05], [x1 - x0, h, 0.14], S.bronze, { b: 0.02 }); vine(K, x0 + 0.05, x1 - 0.05, y + h / 2, z + 0.02, h * 0.8, S.gilt, max(1, round((x1 - x0) / h / 0.9))); for (const v of [0.06, 0.94]) block(K, [(x0 + x1) / 2, y + h * v, z + 0.04], [x1 - x0, 0.06, 0.08], S.gilt, { b: 0.015 }); };
export { goldband };
// The great gate: two pylons with paired columns, a vault of coffers seven metres deep, and what is left of its tower. x to the right, z towards the dial
function sandgate() {
  const K = new Kit(), y0 = 0.95, y1 = 9.4, y2 = 10.95, y3 = 12.3, r = 5.95, Z = 0.4, pillar = (x, z, h = y1 - y0, q = 0.4) => column(K, x, y0, z, h, q, { m: S.pale, g: S.bronze, leaf: S.brass });
  both((s) => {
    const X = s * 8.05; slab(K, X, -5, -0.45, 4.3, 5 + y0 - 0.12, 4.3, S.stone, { b: 0.06 }); slab(K, X, y0 - 0.2, -0.45, 4.5, 0.2, 4.5, S.pale, { b: 0.06 }); slab(K, X, -0.35, -0.45, 4.6, 0.3, 4.6, S.pale, { b: 0.08 });
    slab(K, X + s * 0.25, y0, -0.75, 2.9, y1 - y0, 3.1, S.stone, { b: 0.04 }); for (const x of [-0.75, 0.95]) pillar(X + s * x, 1.25); for (const z of [0.05, -1.35]) pillar(s * 6.3, z);
    // the entablature breaks forward over the columns
    for (const [w, d, x, z] of [[4.1, 4.0, X, -0.42]]) { slab(K, x, y1, z, w, 0.3, d, S.pale, { b: 0.04 }); slab(K, x, y1 + 0.3, z, w - 0.1, y2 - y1 - 0.3, d - 0.1, S.stone, { b: 0.02 }); collar(K, x, y2, z, w - 0.1, d - 0.1, MOULD.crown(0.7, 0.5), S.pale); slab(K, x, y2 + 0.7, z, w + 0.8, 0.35, d + 0.8, S.pale, { b: 0.08 }); for (const a of [0, H, -H]) { const P = new Kit(); goldband(P, -w / 2 + 0.05, w / 2 - 0.05, y1 + 0.36, 0.95, d / 2 - 0.02); for (const u of [-1.2, 0, 1.2]) hoop(P, 0.2, 0.32, 0.06, S.gilt, { p: [u, y1 + 0.84, d / 2 + 0.06], n: 14, b: 0.02 }); K.put(P, place(x, 0, z, a)); } }
    // the shaft over it, with a long pointed niche
    slab(K, X + s * 0.05, y3 - 0.35, -0.5, 3.4, 0.9, 3.4, S.pale, { b: 0.08 }); slab(K, X + s * 0.1, y3 + 0.5, -0.6, 2.9, 11.5, 3.0, S.stone, { b: 0.05 }); { const P = [[-0.8, 0], [0.8, 0], [0.8, 5.4], [0.5, 6.2], [0, 6.9], [-0.5, 6.2], [-0.8, 5.4]].map(([x, y]) => [x + X + s * 0.1, y + y3 + 1.1]); plate(K, [[-1.2, 0], [1.2, 0], [1.2, 5.6], [0.75, 6.7], [0, 7.6], [-0.75, 6.7], [-1.2, 5.6]].map(([x, y]) => [x + X + s * 0.1, y + y3 + 0.8]), 0.86, 1.1, S.pale, { holes: [P], back: false, b: 0.05 }); plate(K, P, 0.86, 0.92, S.stone, { back: false }); } collar(K, X + s * 0.1, y3 + 6.4, -0.6, 2.9, 3.0, MOULD.cap(0.4, 0.25), S.pale); collar(K, X + s * 0.1, y3 + 11.4, -0.6, 2.9, 3.0, MOULD.crown(0.8, 0.6), S.pale); slab(K, X + s * 0.1, y3 + 12.1, -0.6, 3.6, 0.5, 3.7, S.pale, { b: 0.1 });
    // behind: a second pier with columns, and between the two a side arch in shadow
    slab(K, X, -5, -6.4, 4.2, 5.6, 3.4, S.stone, { b: 0.06 }); slab(K, X + s * 0.3, 0.5, -6.4, 3.0, y1 - 0.5, 2.7, S.stone, { b: 0.04 }); collar(K, X + s * 0.3, 0.6, -6.4, 3.0, 2.7, MOULD.foot(0.7, 0.3), S.pale); for (const z of [-7.35, -8.1]) column(K, s * 6.35, 0.4, z, y1 - 0.4, 0.3, { m: S.pale, g: S.bronze, leaf: S.brass }); slab(K, X, y1, -6.5, 4.1, y3 - y1, 3.8, S.stone, { b: 0.05 }); collar(K, X, y2, -6.5, 4.1, 3.8, MOULD.crown(0.7, 0.4), S.pale);
    { const P = new Kit(); plate(P, [[-1.8, -0.5], [1.8, -0.5], [1.8, y1], [-1.8, y1]], -0.35, 0.35, S.stone, { holes: [arched(2.1, 7.4, 10)], b: 0.03 }); for (const z of [0.35]) sweep(P, arc(1.2, 0, PI, 12, [0, 6.35, z]), [[-0.16, -0.02], [0.18, -0.02], [0.18, 0.12], [-0.16, 0.08]], S.pale); block(P, [0, 7.6, 0.4], [0.4, 0.7, 0.24], S.pale, { b: 0.05 }); slab(P, 0, 0, -1.6, 2.6, 7.6, 0.2, S.ink, { b: 0 }); K.put(P, place(s * 7.1, 0, -3.65, -s * H)); } slab(K, s * 7.3, y1, -3.6, 2.4, y3 - y1, 3.4, S.stone, { b: 0.02 }); { const P = new Kit(); goldband(P, -4.0, 4.0, y1 + 0.36, 0.95, 0); K.put(P, place(s * 6.02, 0, -4.4, -s * H)); } slab(K, s * 6.5, y2 + 0.3, -3.8, 1.3, 0.5, 9.6, S.pale, { b: 0.08 });
    // spandrels: gold leaf on bronze, a roundel in each
    const F = times(12, (i) => { const a = (i / 11) * 1.42; return [s * cos(a) * (r + 1.45), y3 + sin(a) * (r + 1.45)]; }); plate(K, [[s * 6.75, y3], ...(s > 0 ? F : F).filter((q) => abs(q[0]) < 6.7), [0, y3 + r + 2.6], [s * 6.75, y3 + r + 2.6]], 0.2, 0.62, S.bronze, { back: false, b: 0.02 }); for (const [x, y, q] of [[5.7, y3 + 6.9, 0.85], [3.4, y3 + 8.0, 0.4], [6.25, y3 + 5.0, 0.36]]) { hoop(K, q * 0.72, q, 0.1, S.gilt, { p: [s * x, y, 0.68], n: 20, b: 0.03 }); hoop(K, q * 0.3, q * 0.45, 0.1, S.gilt, { p: [s * x, y, 0.66], n: 14, b: 0.02 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; rod(K, [s * x + cos(a) * q * 0.4, y + sin(a) * q * 0.4, 0.66], [s * x + cos(a) * q * 0.75, y + sin(a) * q * 0.75, 0.66], 0.035, S.gilt, 4); } } for (const [x, y, q, t] of [[4.6, y3 + 7.9, 0.5, 1], [6.3, y3 + 6.0, 0.4, 3], [2.4, y3 + 8.1, 0.45, 2], [5.0, y3 + 6.2, 0.4, 4]]) scroll(K, [s * x, y, 0.64], q, 1.4, t, S.gilt, { s, w: 0.1, d: 0.08 });
  });
  // the arch: its gilded face, the stone about it, the key
  gilded(K, r + 0.35, r + 1.15, 0.72, y3); sweep(K, arc(r + 0.18, 0, PI, 40, [0, y3, 0.3]), [[-0.18, -0.5], [0.18, -0.5], [0.18, 0.56], [0.02, 0.62], [-0.18, 0.4]], S.pale); sweep(K, arc(r + 1.32, 0, PI, 40, [0, y3, 0.3]), [[-0.18, -0.5], [0.18, -0.5], [0.2, 0.5], [0.08, 0.66], [-0.18, 0.56]], S.pale); plate(K, [[-0.45, y3 + r - 0.25], [0.45, y3 + r - 0.25], [0.66, y3 + r + 1.75], [-0.66, y3 + r + 1.75]], 0.2, 1.25, S.pale, { b: 0.08 });
  // the vault: dark coffers between ribs
  { const n = 36, L = 8.6, C = arc(r + 0.35, 0, PI, n, [0, y3, -L / 2 - 0.1]); sweep(K, C, [[0, -L / 2], [0.4, -L / 2], [0.4, L / 2], [0, L / 2]], S.shade); for (let i = 0; i <= 5; i++) sweep(K, arc(r + 0.2, 0, PI, n, [0, y3, -0.15 - (i * (L - 0.3)) / 5]), [[-0.14, -0.17], [0.2, -0.17], [0.2, 0.17], [-0.14, 0.17]], S.stone); for (let i = 0; i <= 12; i++) { const a = (i / 12) * PI; rod(K, [cos(a) * (r + 0.2), y3 + sin(a) * (r + 0.2), 0], [cos(a) * (r + 0.2), y3 + sin(a) * (r + 0.2), -L], bar(0.3, 0.3, 0.05), S.stone); } }
  // the wall over the arch, out of the painting: a frieze, a cornice and a broken parapet
  slab(K, 0, y3 + r + 1.6, -1, 13.4, 3.6, 2.6, S.stone, { b: 0.04 }); goldband(K, -6.6, 6.6, y3 + r + 2.6, 1.0, 0.36); slab(K, 0, y3 + r + 5.0, -1, 13.6, 0.4, 3.4, S.pale, { b: 0.08 }); for (let i = 0; i < 9; i++) slab(K, -5.6 + i * 1.4, y3 + r + 5.4, -1, 1.2, 0.5 + 0.7 * abs(sin(i * 2.3)), 1.4, S.stone, { b: 0.08 }); slab(K, 0, y3 + r + 0.7, -5.4, 16, 0.7, 6.6, S.stone, { b: 0.08 });
  return K;
}
// Three rods between two collars, a dished bob and its point. Hangs from (0, 0, 0): L to the middle of the bob, r its radius
export function gridiron(L = 9, r = 1.1) {
  const K = new Kit(), b = -L + r * 1.35, t = -r * 1.15; torus(K, r * 0.3, r * 0.09, S.bronze, { p: [0, -r * 0.25, 0], n: 18 }); turned(K, [[r * 0.1, -r * 0.5], [r * 0.24, -r * 0.62], [r * 0.16, -r * 0.8], [r * 0.4, -r * 1.05], [r * 0.42, -r * 1.25], [r * 0.2, -r * 1.3]].reverse(), S.bronze, { n: 10 });
  for (const x of [-1, 0, 1]) { rod(K, [x * r * 0.2, t, 0], [x * r * 0.24, b, 0], r * 0.075, S.brass, 8); rod(K, [x * r * 0.24, b, 0], [x * r * 0.5, -L + r * 0.75, 0], r * 0.09, S.bronze, 8); } for (const f of [0.08, 0.5, 0.97]) block(K, [0, t + (b - t) * f, 0], [r * 0.78, r * 0.16, r * 0.3], S.brass, { b: 0.03 });
  const q = [0, -L, 0]; turned(K, [[0, -r * 0.3], [r * 0.4, -r * 0.26], [r * 0.62, -r * 0.2], [r * 0.66, -r * 0.24], [r * 0.72, -r * 0.2], [r * 0.94, -r * 0.1], [r, 0], [r * 0.94, r * 0.1], [r * 0.72, r * 0.2], [r * 0.66, r * 0.24], [r * 0.62, r * 0.2], [r * 0.4, r * 0.28], [r * 0.12, r * 0.33], [r * 0.08, r * 0.4], [0, r * 0.41]], S.brass, { axis: 'z', n: 36, p: q }); hoop(K, r * 0.92, r * 1.03, r * 0.14, S.bronze, { p: q, n: 40, b: 0.03 }); for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; ball(K, [cos(a) * r * 0.83, -L + sin(a) * r * 0.83, r * 0.16], r * 0.045, S.gilt, 6); }
  turned(K, [[0, -r * 1.6], [r * 0.09, -r * 1.35], [r * 0.05, -r * 1.2], [r * 0.14, -r * 1.12], [r * 0.12, -r * 1.0]], S.brass, { n: 8, p: q }); return K;
}

/* ---------- the stage ---------- */
export function build(c) {
  const { put, at, K } = c; c.def('post', stoutPost); c.def('gear', oldGear); const main = c.painted(64, floorOf, { px: c.w.rich ? 3072 : 1536 });
  for (const b of c.B) b.paper = main;
  sky(c);
  // where the sand runs over an edge: [x, z, half its width]
  const lips = [[-16.9, -5.7, 1.1], [-5.7, -17.2, 1.15], [4.2, -17.4, 1.3]], gaps = (e, more = 0.25) => lips.flatMap(([x, z, w]) => { const u = (x - e.x) * e.t[0] + (z - e.z) * e.t[1], v = (x - e.x) * e.n[0] + (z - e.z) * e.n[1]; return abs(v) < 1.2 && abs(u) < e.L / 2 + w ? [[u - w - more, u + w + more]] : []; });
  c.ground({
    paper: () => main,
    rock: (i) => [{ deep: 26, skirt: 3, big: 2.8, point: 0.5 }, { deep: 17, skirt: 3.4, big: 2.6, point: 0.6 }, { deep: 15, skirt: 6 }, { deep: 15, skirt: 6 }, { deep: 15, skirt: 6 }, { deep: 15, skirt: 6 }, 0, { deep: 24, skirt: 7, point: 0.5 }, 0, 0, { deep: 18, skirt: 2.4 }, { deep: 18, skirt: 2.4 }][i],
    under: (i) => (i === 0 ? { deep: 2.6 } : i === 1 ? { deep: 3.4 } : i > 0 && i < 7 ? { deep: 6.4 } : i === 7 ? { deep: 7 } : i === 8 || i === 9 ? { deep: 1.4 } : { deep: 2.6, bronze: true }),
    bridge: (b) => false,
    steps: { deep: 1.1 },
    edge(e, i, b) {
      if (b) return c.rail(e, { torn: b.b === 10 ? 0.22 : 0.05, every: 3.6 });
      const m = hypot(e.x, e.z), inner = e.n[0] * e.x + e.n[1] * e.z < 0;
      if (i === 0) return c.rail(e, { every: 4.2, torn: e.z > 13 && e.x > 1 ? 0.4 : 0.03 });
      if (i < 7 && inner) { const q = atan2(e.x, -e.z); return q > -0.09 ? undefined : c.rail(e, { every: 3.2, torn: 0.02, gaps: gaps(e) }); }
      if (i === 9 && e.n[0] < -0.5) return; // here the arcade stands
      if (i === 7 && inner) { for (const s of SIDES) { const A = GATE(17.5, s * 3.25), B = GATE(17.5, s * 5.75); if (hypot(e.x - (A[0] + B[0]) / 2, e.z - (A[1] + B[1]) / 2) < 3) c.rail(c.line(...(s > 0 ? [B, A] : [A, B]).map((p) => p), UP), { every: 3, torn: 0 }); } return; }
      c.rail(e, { every: 3.8, torn: i === 5 ? 0.3 : 0.06 });
    },
  });
  risers(c);
  crags(c, c.ngon(16, 15.2).reverse(), -1.9, { closed: true, out: 0.25, tiers: 4, k: 1.25 }); { const q = c.onArc(1, -96, -70, 4), o = (k) => q.map(([x, z]) => [x * k, z * k]); crags(c, [...o(25)].reverse(), -1.6, { out: 0.5, k: 1.2 }); crags(c, [o(17.3)[0], o(22)[0], o(25)[0]].reverse(), -1.4, { out: 0.9, k: 1.2 }); crags(c, o(17.4), -2.2, { out: 0.2, k: 1.2 }); }
  { const P = c.roomP[10], Q = c.roomP[11]; crags(c, P, LOW - 2.6, { closed: true, tiers: 2 }); crags(c, Q, -2.7, { closed: true, tiers: 2 }); }
  // the arches that carry the two ways out, and pilasters round the dial
  c.viaduct([-10.6, 10.6], [-17.6, 17.6], 2.75, LOW, { span: 10, deep: 30, crown: 1.35, ends: [false, true] }); c.viaduct([10.6, 10.6], [17.0, 17.0], 2.85, 0, { span: 10, deep: 30, crown: 1.5, ends: [false, true] });
  c.def('pilaster', () => { const Q = new Kit(); slab(Q, 0, -2.9, 0, 0.86, 2.6, 0.7, S.stone, { b: 0.05 }); slab(Q, 0, -0.42, 0, 1.12, 0.36, 0.95, S.pale, { b: 0.06 }); panel(Q, 0, -2.5, 0.35, 0.56, 1.8, { m: S.pale, ground: S.stone, t: 0.08 }); slab(Q, 0, -3.2, 0, 1.06, 0.34, 0.86, S.pale, { b: 0.07 }); slab(Q, 0, -3.9, -0.08, 0.7, 0.72, 0.6, S.stone, { b: 0.12 }); return Q; });
  for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * TAU, q = 15.55; put('pilaster', sin(a) * q, 0, cos(a) * q, a); }
  // the wall that carries the right-hand arcade
  c.viaduct(EAST(-1, 4.3), EAST(20.6, 4.3), 5.3, UP, { span: 5.4, crown: 2.1, pier: 1.7, deep: 30, ends: [true, true] });

  // the arcades. Every pier has its bay to the right of it
  c.def('sandpier', sandpier); c.def('sandbay', sandbay); c.def('sandgate', sandgate); c.def('gridiron', gridiron);
  const N = 8, A = c.onArc(23.35, -89.5, 13.4, N), bay = (p, q, look) => { const e = c.line(p, q, UP), [x, z] = e.at(0); put(`sandbay:${round(e.L * 100) / 100}:${look}`, x, UP, z, e.yaw); c.shadeLine(e.at(-e.L / 2), e.at(e.L / 2), UP, 1.5, 0.35); };
  A.forEach(([x, z], i) => { if (i < N) { put('sandpier', x, UP, z, -rad(-89.5 + (i * 102.9) / N)); c.solid(x, z, 0.95, 11); c.shadeAt(x, UP, z, 1.7, 0.6); } if (i) bay(A[i - 1], A[i], i === 4 ? 1 : 0); });
  { const [p, q] = c.onArc(23.35, -102.4, -89.5, 1); bay(p, q, 2); }
  const E = [-0.6, 4.7, 10, 15.3, 20.6].map((s) => EAST(s)); E.forEach(([x, z], i) => { if (i) { put('sandpier:1', x, UP, z, -c.line(EAST(0), EAST(1)).yaw * 0 + c.line(E[1], E[0]).yaw + PI); c.solid(x, z, 1.1, 11); c.shadeAt(x, UP, z, 1.8, 0.6); const e = c.line(E[i - 1], E[i], UP), [u, v] = e.at(0); put(`sandbay:${round(e.L * 100) / 100}:0`, u, UP, v, e.yaw); c.shadeLine(e.at(-e.L / 2), e.at(e.L / 2), UP, 1.5, 0.35); } });

  // the gate and what swings in it
  const [gx, gz] = GATE(20.2, 0); put('sandgate', gx, UP, gz, AXIS); for (const s of SIDES) { for (const a of [18.9, 21.6, 25.6, 27.6]) c.solid(...GATE(a, s * 8.1), 1.9, 12); for (const a of [19, 22, 26]) c.shadeAt(...((q) => [q[0], UP, q[1]])(GATE(a, s * 7.4)), 3.2, 0.6); }
  const swing = (kind, x, y, z, yaw, L, rest, a) => c.moving(kind, x, y, z, yaw, 1, (m, t) => { m.rotation.z = rest + a * cos(t * Math.sqrt(9.81 / L) * 0.8 - 0.5); });
  { const [x] = [0], p = GATE(20.4, 0.6); swing('gridiron:14.3:1.42', p[0], UP + 17.6, p[1], AXIS, 14.3, -0.05, 0.05); c.hang([p[0], UP + 18.4, p[1]], [p[0], UP + 17.4, p[1]], { r: 0.2, m: S.bronze }); }
  { const [p, q] = [A[3], A[4]], e = c.line(p, q, UP), [x, z] = e.at(-0.6, -0.4); swing('gridiron:6.6:0.95', x, UP + 9.4, z, e.yaw, 6.6, 0.24, 0.04); put('gear:9:0.55', x, UP + 9.4, z, e.yaw); }

  glasses(c, [[-20.6, UP, -2.1, 7.35, 0.2], [-19.7, UP, -12.6, 4.45, 0.7], [-11.9, UP, -19.0, 4.45, 0.3], [0, UP, -18.9, 7.4, 0.1], [-21.7, LOW, 16.0, 9.0, 0.12], [19.4, 0, 19.3, 9.0, 0.5]]);

  // wheels: [u, v, how wide in pixels, teeth, metres in front of the eye, yaw, way]
  const wheel = (u, v, px, teeth, off, yaw = 0, way = 1) => { const [x, z] = at.away(u, off), y = at.height(x, z, v), r = (px / 2) * at.metre(x, z); c.spin(`gear:${teeth}:${r.toFixed(1)}:${(r * 0.16).toFixed(2)}`, x, y, z, yaw, 1, (0.5 / teeth) * 4 * way, u); };
  // the same on an upright plane, `off` metres behind the edge e
  const onEdge = (e, off) => (u, v, px, teeth, way = 1) => { const [a, b] = [at.away(u, 0), at.away(u, 100)], f = (p) => (p[0] - e.x) * e.n[0] + (p[1] - e.z) * e.n[1], t = (off - f(a)) / (f(b) - f(a)), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, r = (px / 2) * at.metre(x, z); c.spin(`gear:${teeth}:${r.toFixed(1)}:${(r * 0.16).toFixed(2)}`, x, at.height(x, z, v), z, e.yaw, 1, (2 / teeth) * way, u); };
  for (const g of [[2378, 190, 250, 40, 66, 0], [2303, 235, 128, 26, 64.5, 0, -1], [2172, 218, 150, 24, 63, 0.1], [2195, 118, 130, 22, 64, 0.1, -1], [1398, 125, 125, 26, 82, 0.1], [1470, 100, 160, 30, 80, 0.1, -1], [1480, 135, 80, 18, 79, 0.1], [1425, 262, 74, 16, 81, 0], [1455, 332, 124, 24, 80, 0, -1], [1432, 450, 116, 24, 79, 0], [1440, 520, 110, 22, 77, 0, -1],
    [296, 830, 190, 32, 57.5, 0.1], [330, 800, 100, 22, 56.5, 0.1, -1]]) wheel(...g);
  { const e = c.line(E[0], E[1], UP), a = onEdge(e, 1.0), b = onEdge(e, 1.35), d = onEdge(c.line(E[1], E[2], UP), 2.6); for (const g of [[2165, 640, 165, 26], [2145, 480, 160, 26, -1], [2093, 700, 110, 20, -1]]) a(...g); for (const g of [[2218, 440, 90, 18], [2228, 545, 110, 22, -1], [2100, 570, 90, 18], [2200, 690, 120, 22]]) b(...g); for (const g of [[2355, 578, 150, 24], [2385, 465, 90, 18, -1], [2325, 730, 120, 18]]) d(...g);
    const [x, z] = e.at(0, 1.9), Q = new Kit(); slab(Q, 0, 0, 0, 5.2, 10, 0.3, S.ink, { b: 0 }); slab(Q, 0, 0, 0.42, 5.3, 10.1, 0.5, S.wall, { b: 0.04 }); slab(Q, 0, 0, 0.7, 5.5, 0.6, 0.5, S.stone, { b: 0.05 }); slab(Q, 0, 9.5, 0.7, 5.5, 0.5, 0.5, S.pale, { b: 0.06 }); for (const s of SIDES) slab(Q, s * 2.35, 0.6, 0.66, 0.7, 8.9, 0.36, S.stone, { b: 0.05 }); plate(Q, [[-1.7, 0.6], [1.7, 0.6], [1.7, 8], [-1.7, 8]], 0.66, 0.84, S.stone, { holes: [arched(2.4, 6, 10).map(([x, y]) => [x, y + 1.1])], back: false }); K.put(Q, place(x, UP, z, e.yaw)); for (const u of [-1.6, 0, 1.6]) c.solid(...e.at(u, 0.9), 1.2, 9); }

  // sand going over the edges
  const fall = (x, z, w, drop) => { const l = hypot(x, z), n = [-x / l, -z / l]; sandfall(c, [x + n[1] * w, z - n[0] * w], [x - n[1] * w, z + n[0] * w], UP, n, drop); }, heaps = new Kit();
  fall(-16.75, -5.85, 1.0, 12); fall(-5.7, -16.95, 1.0, 9); fall(4.2, -17.15, 1.15, 9); const W = [-0.878, 0.478];
  sandfall(c, EAST(1.3, -1.05), EAST(3.1, -1.05), UP, W, 13); sandfall(c, EAST(6.6, -1.05), EAST(9.0, -1.05), UP, W, 15);
  for (const [x, y, z, k, h] of [[-17.8, UP, -6.4, 1.5, 0.5], [...((q) => [q[0], UP, q[1]])(EAST(2.4, 1.2)), 1.9, 1.2], [...((q) => [q[0], UP, q[1]])(EAST(8, 2)), 2.3, 1.3], [-19.9, LOW, 18.2, 1.1, 0.9], [19.6, 0, 21.7, 1.1, 1.1], [4.4, UP, -19, 1.5, 0.8]]) heaps.put(heap(x), place(x, y, z, x, [k, h * 0.2, k]));
  sandy(c, heaps);

  // the works stand a hand's breadth out of the floor
  c.def('works', () => { const Q = new Kit(), flat = new Kit(); for (const [x, z, r, n, a] of wheelwork) cog(flat, r, n, 0.07, S.bronze, { spokes: 6, trim: S.brass, p: [x, -z, 0.02], turn: a }); hoop(flat, 2.62, 2.84, 0.07, S.brass, { n: 40, p: [0, 0, 0.04] }); plate(flat, circle(2.64, 36), 0, 0.06, S.dark, { back: false }); hoop(flat, 1.55, 1.66, 0.03, S.brass, { n: 30, p: [0, 0, 0.07] }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; rod(flat, [sin(a) * 1.85, cos(a) * 1.85, 0.075], [sin(a) * 2.42, cos(a) * 2.42, 0.075], bar(i % 3 ? 0.09 : 0.2, 0.03, 0.005), S.gilt); } for (const [a, l, w] of [[-0.98, 4.6, 0.14], [0.98 + PI / 2 + 0.55, 4.9, 0.16], [0.72, 3.6, 0.14], [PI + 0.8, 3.2, 0.12]]) { const e = [sin(a) * l, cos(a) * l, 0.12]; rod(flat, [0, 0, 0.12], e, bar(w, 0.05, 0.01), S.brass); const P = new Kit(); plate(P, [[-w * 1.6, 0], [w * 1.6, 0], [0, 0.7]], 0, 0.06, S.brass, { back: false }); flat.put(P, place(e[0], e[1], 0.1, 0, 1, 0, -a)); } turned(flat, [[0.42, 0], [0.42, 0.1], [0.3, 0.16], [0.14, 0.16], [0.1, 0.24], [0, 0.25]], S.gilt, { n: 18, axis: 'z' }); Q.put(flat, place(0, 0, 0, 0, 1, -H)); return Q; }); put('works', 0, 0.005, 0);

  for (const [u, v, k, n, y] of [[655, 1135, 1, 1, LOW], [700, 1165, 0.6, 2, LOW], [390, 1395, 0.9, 5, LOW], [640, 640, 0.35, 3, UP], [1440, 1170, 0.7, 4, 0]]) { const [x, z] = c.pix(u, v, y); put(`rubble:1.2:${n}`, x, y, z, 0, k * 0.8); }
  // the ruined tower that leans on the gate from behind
  { const [x, z] = GATE(25.5, 11.5); c.def('stump', () => { const Q = new Kit(); slab(Q, 0, -6, 0, 5.2, 26, 5.2, S.wall, { b: 0.05 }); for (const s of SIDES) slab(Q, s * 2.3, 0, 2.3, 1.1, 20, 1.1, S.stone, { b: 0.06 }); for (let i = 0; i < 7; i++) block(Q, [-2.2 + i * 0.75, 20 + 1.3 * abs(sin(i * 1.7)), 0], [0.8, 2.6 * abs(sin(i * 1.7)) + 0.4, 4.6], S.stone, { b: 0.1 }); plate(Q, arched(2.4, 6, 8).map(([x, y]) => [x + 0.3, y + 11.5]), 2.58, 2.66, S.ink, { back: false }); collar(Q, 0, 10.4, 0, 5.2, 5.2, MOULD.cap(0.7, 0.4), S.pale); return Q; }); put('stump', x, UP, z, AXIS); c.solid(x, z, 3.2, 14); }

  // far away
  c.def('rings', () => { const Q = new Kit(), one = (r, w, a, b, m = PALE) => { const P = new Kit(); hoop(P, r - w, r, w * 0.32, m, { n: 72, b: 0.04 }); for (const s of SIDES) torus(P, r - w * 0.5, w * 0.09, S.gilt, { p: [0, 0, s * w * 0.33], n: 60, k: 4 }); Q.put(P, place(0, 0, 0, a, 1, b)); }; one(20, 1.5, 0.35, 0); one(18.6, 1.4, -0.85, 0.1); { const P = new Kit(); hoop(P, 20.4, 21.9, 0.5, PALE, { n: 72, b: 0.04 }); const W = new Kit(); W.put(P, place(0, 0, 0, 0, 1, H - 0.32)); Q.put(W, place(0, 0, 0, 0, 1, 0, -0.3)); } one(13, 1.0, 1.2, 0.25); const P = new Kit(); rod(P, [0, -19, 0], [0, 19, 0], 0.4, PALE, 8); Q.put(P, place(0, 0, 0, 0.4, 1, 0.5, 0.62)); return Q; });
  { const off = 168, [x, z] = at.away(665, off); c.moving('rings', x, at.height(x, z, 170), z, 0, 1.02, (m, t) => { m.rotation.y = 0.05 * sin(t * 0.05); }); }
  { const i = c.isleAt(58, 478, 78, 270, { deep: 7, big: 2.2 }); c.afar('ruin:2.4:5:1.1:0.1:4', 76, 474, 78, { top: 322, yaw: 0.35 }); wheel(150, 412, 62, 18, 77.5, 0.3); c.isleAt(-10, 415, 82, 120, { deep: 7 }); }
  { c.isleAt(1912, 325, 96, 128, { deep: 6.5 }); c.afar('ruin:3.2:5.6:1:0.2:7', 1938, 300, 96, { top: 212, yaw: -0.2 }); for (const [u, t] of [[1878, 245], [1892, 258], [1905, 252]]) c.afar('pier:0.7:3:2', u, 300, 96, { top: t }); const [x, z] = at.away(1912, 96); put('ringGear:3.4:30:0.4', x, at.height(x, z, 250), z, 0, 1, 0.35, 0.25); }
  for (const [u, v, off, px] of [[232, 548, 66, 36], [1872, 395, 80, 12], [300, 1030, 46, 22], [350, 1050, 45, 22]]) c.isleAt(u, v, off, px, { grass: false });
  { const F = (u, v, off) => { const [x, z] = at.away(u, off); return [x, at.height(x, z, v), z]; }; c.roots(...F(1925, 1245, 43), 6, 3.2, 1.2); c.roots(...F(2175, 1270, 40), 6, 2.2, 0.4); c.roots(...F(190, 520, 74), 4, 4); }
}
// The air as it is painted: gold on the left, a cold blue on the right, and mist round the feet of everything
function sky(c) {
  clearAir(c);
  airscape(c, { U: [0, 430, 860, 1290, 1720, 2150, 2576], V: [0, 150, 300, 450, 640], sun: [40, -260], rays: 0.16, k: 1.2, G: [[0xfbe9bb, 0xeedbb0, 0xc9c3b2, 0xc8c4b7, 0x8d9597, 0x76848c, 0x728087], [0xf3dcaa, 0xe6cf9c, 0xcdc0a6, 0xc8c2b0, 0x9e9e96, 0x8c9292, 0x9b9e99], [0xd2bb92, 0xdcc9a2, 0xdccba8, 0xc3bdad, 0xbebaac, 0xa5a59d, 0x8f8e84], [0xd9cdb4, 0xd5c8ac, 0xd2cab6, 0xc8c1b0, 0xc8c3b4, 0xa5a296, 0x96948a], [0xbaaf9c, 0xbeb8a8, 0xbeb8a8, 0xbeb8a8, 0xb8b4a6, 0xa09e93, 0xa09e93]] });
  for (const [u, v, px, off, o] of [[250, 235, 430, 230, { look: 0.05 }], [90, 340, 520, 210, { look: 0.3 }], [1330, 110, 420, 260, { look: 0.18 }], [1000, 430, 520, 200, { look: 0.42, solid: 0.8 }], [2480, 210, 460, 230, { look: 0.8, solid: 0.7 }]]) c.cloud(u, v, px, off, o);
  mist(c, [[300, 640, 420, 60, 0xb9b3a4, 0.7], [110, 760, 420, 62, 0xb4b1a6, 0.75], [250, 1010, 380, 48, 0xa9a89f, 0.7], [480, 1060, 360, 46, 0x8f918d, 0.5], [600, 1440, 420, 38, 0x9a9e9b, 0.5], [690, 1400, 520, 37, 0x93a5b2, 0.7], [1960, 1350, 520, 37, 0x93a5b2, 0.7], [780, 1330, 360, 38, 0x8798a4, 0.5], [1880, 1270, 360, 38, 0x8798a4, 0.5], [1050, 1470, 560, 36, 0x7f8582, 0.5], [1560, 1470, 560, 36, 0x7b8280, 0.55], [2000, 1440, 480, 36, 0x99a09d, 0.6], [2080, 930, 400, 58, 0x8e9290, 0.8], [2240, 1010, 400, 54, 0x8e9290, 0.8], [2000, 1010, 260, 52, 0x878c8a, 0.7], [1900, 410, 240, 100, 0xc4bfb0, 0.6]]);
}
