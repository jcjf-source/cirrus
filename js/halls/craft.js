// What is not cut stone in the halls of the lamps: bronze, timber, rope, wax that has set, and blown glass. Each is a physically based
// material with maps of its own (colour, relief, roughness and metal), painted here once and used by everything that is made of it.
import { T, TAU, pbr, relief, rng } from '../gfx.js';
import { paint } from '../terrace_parts.js';
import { lit } from './floor.js';
import { cut, opens, own } from './stone.js';
import { stone as note } from './fit.js';

const { sin, cos, PI, abs, max, min } = Math;

const texture = (c, colour) => { const t = new T.Texture(c.canvas); t.needsUpdate = true; if (colour) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
// Four sheets that are painted side by side: colour, height, and how rough and how metallic it is (green and blue of the third)
function sheets(S, bump, draw, more) {
  const [col, high, orm] = [paint(S), paint(S), paint(S)], wrap = (x, y, r, f) => { for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) if (x + u > -r && x + u < S + r && y + v > -r && y + v < S + r) f(x + u, y + v); };
  draw({ S, col, high, orm, wrap }); const map = texture(orm);
  return opens(own(lit(pbr({ map: texture(col, true), normalMap: relief(high.canvas, bump, S, S), roughnessMap: map, metalnessMap: map, roughness: 1, metalness: 1, ...more }, 'soft'), 'hall craft')));
}
const soft = (c, x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const made = {};
const painters = {
  // Old bronze: beaten, rubbed bright where hands went, brown and a little green in the hollows. Two metres of it
  bronze: () => sheets(1024, 0.9, ({ S, col, high, orm, wrap }) => {
    const R = rng(1201); col.fillStyle = '#b98a4c'; col.fillRect(0, 0, S, S); high.fillStyle = '#8a8a8a'; high.fillRect(0, 0, S, S); orm.fillStyle = 'rgb(255,112,150)'; orm.fillRect(0, 0, S, S);
    for (let i = 0; i < 950; i++) { const x = R(S), y = R(S), r = R(13, 30), up = R() < 0.5; wrap(x, y, r, (a, b) => { soft(high, a, b, r, up ? '190,190,190' : '84,84,84', R(0.12, 0.3)); }); } // the marks of the hammer
    for (let i = 0; i < 240; i++) { const x = R(S), y = R(S), r = R(26, 120), q = R(), a = R(0.08, 0.3); wrap(x, y, r, (u, v) => { soft(col, u, v, r, q < 0.5 ? '70,44,22' : q < 0.66 ? '92,104,76' : '214,166,92', a * (q < 0.66 && q > 0.5 ? 0.45 : 1)); soft(orm, u, v, r, q < 0.66 ? '255,190,130' : '255,78,255', a); }); }
    for (let i = 0; i < 2600; i++) { const x = R(S), y = R(S), r = R(0.6, 2.6); col.fillStyle = `rgba(30,20,12,${R(0.2, 0.6)})`; col.beginPath(); col.arc(x, y, r, 0, TAU); col.fill(); high.fillStyle = `rgba(30,30,30,${R(0.2, 0.6)})`; high.beginPath(); high.arc(x, y, r, 0, TAU); high.fill(); orm.fillStyle = 'rgba(255,215,90,.5)'; orm.beginPath(); orm.arc(x, y, r, 0, TAU); orm.fill(); }
    for (let i = 0; i < 260; i++) { const x = R(S), y = R(S), a = R(TAU), l = R(10, 70); for (const [c, s] of [[col, `rgba(232,190,120,${R(0.1, 0.35)})`], [high, 'rgba(60,60,60,.3)'], [orm, 'rgba(255,70,255,.4)']]) { c.strokeStyle = s; c.lineWidth = R(0.5, 1.3); c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); c.stroke(); } }
  }),
  // Dark oak, two metres along the grain and one across it, with checks and a few knots. The grain runs along u
  wood: () => sheets(1024, 1.5, ({ S, col, high, orm, wrap }) => {
    const R = rng(1307); col.fillStyle = '#6b4c33'; col.fillRect(0, 0, S, S); high.fillStyle = '#9a9a9a'; high.fillRect(0, 0, S, S); orm.fillStyle = 'rgb(255,198,0)'; orm.fillRect(0, 0, S, S);
    const line = (y, w, amp, f, dark, a) => { const p = R(TAU), k = 1 + (R(3) | 0), path = (c) => { c.beginPath(); for (let x = 0; x <= S; x += 16) c.lineTo(x, y + amp * sin((x / S) * TAU * k + p) + amp * 0.4 * sin((x / S) * TAU * (k + 2) + p * 2)); c.stroke(); }; for (const [c, s] of [[col, dark ? `rgba(36,22,13,${a})` : `rgba(156,116,78,${a})`], [high, dark ? `rgba(40,40,40,${a * f})` : `rgba(210,210,210,${a * f * 0.6})`], [orm, `rgba(255,${dark ? 235 : 165},0,${a})`]]) { c.strokeStyle = s; c.lineWidth = w; path(c); } };
    for (let i = 0; i < 620; i++) line(R(S), R(0.6, 3.4), R(2, 9), 0.8, R() < 0.6, R(0.08, 0.4)); for (let i = 0; i < 9; i++) line(R(S), R(2, 4.5), R(3, 8), 1.4, true, 0.75);
    for (let i = 0; i < 7; i++) { const x = R(S), y = R(S), r = R(10, 24); for (let q = 6; q > 0; q--) { for (const [c, s] of [[col, q % 2 ? 'rgba(38,24,14,.5)' : 'rgba(118,82,52,.5)'], [high, q % 2 ? 'rgba(60,60,60,.4)' : 'rgba(180,180,180,.4)']]) { c.fillStyle = s; c.beginPath(); c.ellipse(x, y, (r * q) / 3.2, (r * q) / 6, 0, 0, TAU); c.fill(); } } }
    for (let i = 0; i < 60; i++) { const x = R(S), y = R(S), r = R(40, 150); wrap(x, y, r, (u, v) => { soft(col, u, v, r, R() < 0.6 ? '26,17,12' : '150,120,90', R(0.05, 0.2)); }); }
  }),
  // Laid rope: three strands that turn round each other. A quarter of a metre
  rope: () => sheets(256, 2.4, ({ S, col, high, orm }) => {
    const R = rng(1409); col.fillStyle = '#7d6a4e'; col.fillRect(0, 0, S, S); orm.fillStyle = 'rgb(255,226,0)'; orm.fillRect(0, 0, S, S); const h = high.createImageData(S, S), d = col.getImageData(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, t = (((x + y) / S) * 4) % 1, up = sin(t * PI) ** 0.6, hair = 0.5 + 0.5 * sin((x - y) * 0.9 + 2 * sin(y * 0.2)), v = 40 + 190 * up + 18 * hair; h.data[i] = h.data[i + 1] = h.data[i + 2] = v; h.data[i + 3] = 255; const k = 0.45 + 0.62 * up + 0.12 * (hair - 0.5) + R(-0.06, 0.06); for (let q = 0; q < 3; q++) d.data[i + q] = min(255, d.data[i + q] * k); }
    high.putImageData(h, 0, 0); col.putImageData(d, 0, 0);
  }),
};
// Metal shows what is round it, and at night in these halls that is hundreds of flames: a little of their light lies on it from every side
const gleam = (m) => { const { onBeforeCompile: before } = m; m.onBeforeCompile = (s, r) => { before.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{ float f=clamp(dot(normal,normalize(vViewPosition)),0.,1.), up=.5+.5*normal.y; outgoingLight+=diffuseColor.rgb*vec3(1.,.86,.6)*(.05+.05*up+.2*pow(1.-f,3.)); }\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'hall bronze opens'; return m; };
export const material = (kind) => (made[kind] ??= kind === 'bronze' ? gleam(painters.bronze()) : painters[kind]());

// Wax with a body. `heat` says how much light comes up through it: 1 just under a flame, 0 where it has long been cold. Its surface is
// lit like any other; what shines through is added, most where one looks straight into it
let tallow, melt;
export function wax() {
  if (tallow) return tallow; const S = 1024;
  tallow = sheets(S, 0.7, ({ col, high, orm, wrap }) => {
    const R = rng(1511); col.fillStyle = '#cfc2a4'; col.fillRect(0, 0, S, S); high.fillStyle = '#909090'; high.fillRect(0, 0, S, S); orm.fillStyle = 'rgb(255,104,0)'; orm.fillRect(0, 0, S, S);
    for (let i = 0; i < 300; i++) { const x = R(S), y = R(S), r = R(20, 130), q = R(), a = R(0.05, 0.2); wrap(x, y, r, (u, v) => { soft(col, u, v, r, q < 0.5 ? '232,224,204' : q < 0.8 ? '164,140,104' : '126,112,92', a); soft(high, u, v, r, q < 0.5 ? '205,205,205' : '70,70,70', a * 0.8); soft(orm, u, v, r, q < 0.5 ? '255,60,0' : '255,165,0', a * 1.4); }); }
    for (let i = 0; i < 700; i++) { const x = R(S), y = R(S), r = R(1, 5); high.fillStyle = `rgba(${R() < 0.5 ? '40,40,40' : '220,220,220'},${R(0.1, 0.35)})`; high.beginPath(); high.arc(x, y, r, 0, TAU); high.fill(); if (R() < 0.12) { col.fillStyle = 'rgba(60,46,34,.35)'; col.beginPath(); col.arc(x, y, r * 0.5, 0, TAU); col.fill(); } }
    for (let i = 0; i < 150; i++) { const x = R(S), y = R(S), l = R(40, 220), w = R(2, 9); wrap(x, y, l, (u, v) => { high.strokeStyle = `rgba(214,214,214,${R(0.06, 0.2)})`; high.lineWidth = w; high.lineCap = 'round'; high.beginPath(); high.moveTo(u, v); high.lineTo(u + R(-6, 6), v + l); high.stroke(); }); }
  }, { metalness: 0, side: T.DoubleSide });
  const before = tallow.onBeforeCompile; tallow.onBeforeCompile = (s, r) => { before.call(tallow, s, r); s.vertexShader = 'attribute float heat; varying float vHeat;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vHeat=heat;');
    s.fragmentShader = 'varying float vHeat;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{ float f=clamp(dot(normal,normalize(vViewPosition)),0.,1.), k=clamp(vHeat,0.,1.); vec3 thin=mix(vec3(.62,.2,.045),vec3(1.05,.62,.27),smoothstep(.12,.62,k)); thin=mix(thin,vec3(1.35,1.02,.62),smoothstep(.55,1.,k)); outgoingLight+=thin*k*k*(.42+.58*f)*(.7+.5*diffuseColor.g); }
#include <opaque_fragment>`); };
  tallow.customProgramCacheKey = () => 'hall wax opens'; return tallow;
}
// The same wax where it lies thin on a floor. Here `heat` is how deep it lies: 0 where it would end on a smooth floor, 1 where it is thick and ivory, and below
// that the mesh goes on for a little, because the flags break its edge. It lies in three skins, one on another: a milky film that the stone shows
// through, worn off in patches; a second run; and the thick wax near where it came from
export function film() {
  if (melt) return melt; melt = own(Object.assign(wax().clone(), { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: T.FrontSide })); const { onBeforeCompile: before } = wax();
  melt.onBeforeCompile = (s, r) => { before.call(melt, s, r);
    s.vertexShader = 'varying vec3 vLies;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLies=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = `varying vec3 vLies;
float wh(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float wn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+1.),f.x),f.y); }
` + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
 vec2 wq=vLies.xz+300.; float w1=wn(wq*1.15), w2=wn(wq*2.7+7.), w3=wn(wq*6.1+3.), w4=wn(wq*11.), fray=(w1-.5)*.34+(w2-.5)*.44+(w3-.5)*.34+(w4-.5)*.1;
 float lies=vHeat+fray*(1.-.5*smoothstep(.45,1.,vHeat)), skin=smoothstep(0.,.05,lies), over=smoothstep(.24,.31,lies+.1*(w4-.5)), body=smoothstep(.46,.66,lies);
 float worn=smoothstep(.5,.62,.6*wn(wq*vec2(1.5,2.3)+40.)+.4*w4)*(1.-body), fold=wn(wq*1.9+vec2(w1,w2)*2.6+70.), late=smoothstep(.5,.56,fold)*body, high=.006*skin+.012*over+.03*body*(.7+.5*w3)+.016*late;
 diffuseColor.a=(.36*skin+.3*over+.29*body)*(1.-.72*worn); if(diffuseColor.a<.015) discard;
 diffuseColor.rgb=mix(mix(vec3(.5,.47,.41),vec3(.62,.55,.43),over),mix(vec3(.6,.47,.3),vec3(.8,.69,.5),.35*late+.65*smoothstep(.25,.75,w2*.6+w3*.4)),body)*(.86+.28*diffuseColor.g)*(.84+.3*w1);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(.62,.3,body);')
      .replace('#include <emissivemap_fragment>', `{ vec3 a=dFdx(vViewPosition), b=dFdy(vViewPosition), n=normalize(vNormal), u=cross(b,n), v=cross(n,a); float d=dot(a,u); vec3 g=sign(d)*(dFdx(high)*u+dFdy(high)*v); normal=normalize(abs(d)*n+g*1.2); }
#include <emissivemap_fragment>`)
      .replace('k=clamp(vHeat,0.,1.);', 'k=.06+.16*body;'); };
  melt.customProgramCacheKey = () => 'hall wax film lies'; return melt;
}
let bell; export function glass() {
  if (bell) return bell; bell = own(pbr({ color: 0xbfd2dc, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, vertexColors: false }, 'soft'));
  bell.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{ float f=1.-abs(dot(normal,normalize(vViewPosition))); diffuseColor.a=clamp(.05+.75*f*f*f,0.,.8); outgoingLight+=vec3(.34,.42,.48)*f*f*f*f+vec3(.5,.34,.16)*f*f*.25; }\n#include <opaque_fragment>'); }; bell.customProgramCacheKey = () => 'hall glass'; return bell;
}

// Collects everything of one kind in a part of the level, and makes one mesh of it. add(geometry, place, { r: turn, tone, size: metres that one
// painting covers }). While a test looks on, what it is given is written down like a stone (js/halls/fit.js)
let parts = 1e6;
export function craft(c) {
  const bags = {}, M = new T.Matrix4(), E = new T.Euler(), v = new T.Vector3(), R = rng(5333), { fit } = c.w; let of;
  const add = (kind, g, p = [0, 0, 0], { r = [0, 0, 0], tone = 1, size = 2, what = kind, heat, uv: keep } = {}) => {
    M.makeRotationFromEuler(E.set(r[0], r[1], r[2], 'YXZ')); if (fit) { g.computeBoundingBox(); const { min: a, max: b } = g.boundingBox; note(fit, [a.x, a.y, a.z], [b.x, b.y, b.z], M.elements, p, { what, of: of ?? ++parts, tone }); return; }
    if (g.index) g = g.toNonIndexed(); const { pos, nor, uv, col, hot } = (bags[kind] ??= { pos: [], nor: [], uv: [], col: [], hot: [] }), A = g.attributes.position, B = g.attributes.normal, K = g.attributes.tone, U = keep && g.attributes.uv, Q = g.attributes.heat, a = R(4), b = R(4), C = typeof tone === 'number' ? [tone, tone, tone] : tone;
    g.computeBoundingBox(); const s = g.boundingBox.getSize(v).toArray(), long = s.indexOf(max(...s));
    for (let i = 0; i < A.count; i += 3) { const n = [0, 1, 2].map((q) => abs(B.getComponent(i, q) + B.getComponent(i + 1, q) + B.getComponent(i + 2, q))), ax = n.indexOf(max(...n)), other = [0, 1, 2].filter((q) => q !== ax), [x, y] = kind === 'wood' && other.includes(long) ? [long, other.find((q) => q !== long)] : other;
      for (let j = i; j < i + 3; j++) { uv.push(...(U ? [U.getX(j) * size + a, U.getY(j) * size + b] : [A.getComponent(j, x) / size + a, A.getComponent(j, y) / size + b])); v.fromBufferAttribute(A, j).applyMatrix4(M); pos.push(v.x + p[0], v.y + p[1], v.z + p[2]); v.fromBufferAttribute(B, j).applyMatrix4(M); nor.push(v.x, v.y, v.z); const k = K ? K.getX(j) : 1; col.push(C[0] * k, C[1] * k, C[2] * k); hot.push(Q ? Q.getX(j) : (heat ?? 0)); } }
  };
  // a piece that belongs together, so that the test knows what hangs on what
  const part = (build) => { const was = of; of = ++parts; try { return build(of); } finally { of = was; } };
  const beam = (x, y, z, w, h, d, yaw = 0, { tone = 1, roll = 0, pitch = 0, b = 0.03, kind = 'wood', what } = {}) => add(kind, cut(w, h, d, b), [x, y, z], { r: [pitch, yaw, roll], tone, size: 2, what });
  return { R, fit, add, part, beam, mesh(calm) { for (const [kind, o] of Object.entries(bags)) { const g = new T.BufferGeometry(); for (const [k, A, n] of [['position', o.pos, 3], ['normal', o.nor, 3], ['uv', o.uv, 2], ['color', o.col, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(A, n)); if (kind === 'wax' || kind === 'film') g.setAttribute('heat', new T.Float32BufferAttribute(o.hot, 1)); const m = new T.Mesh(g, kind === 'wax' ? wax() : kind === 'film' ? film() : material(kind)); m.castShadow = !calm && kind !== 'film'; if (kind === 'film') m.renderOrder = 2; m.receiveShadow = true; m.name = kind; c.w.g.add(m); delete bags[kind]; } } };
}
