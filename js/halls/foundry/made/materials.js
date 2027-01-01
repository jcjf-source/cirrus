// What The Foundry of Wings is made of: the pale stone of the Ivory Throne gone grey with soot, riveted plate, black iron, copper that has turned
// green, moulding sand, and metal so hot that it runs. The pictures are worked out once (ivory/made/synth.js). Colours come from the vertices, linear.
import { T } from '../../../gfx.js';
import { EVEN as NOISE_EVEN } from '../../../fxkit.js';
import { seeThrough } from '../../../props.js';
import { own } from '../../stone.js';
import { INK as STONES, open, pic, PICTURES, POLISH, std } from '../../ivory/made/materials.js';
import { bake, cloud, courses, mix, noise, step } from '../../ivory/made/synth.js';

const { abs, floor, max, min, hypot, sin } = Math;
export const flow = { value: 0 }; // the time, for whatever runs

export const INK = {
  ...STONES, wall: [0.36, 0.34, 0.31], pale: [0.6, 0.565, 0.505], carved: [0.45, 0.425, 0.385], worn: [0.32, 0.303, 0.277], slate: [0.13, 0.127, 0.125], deep: [0.035, 0.035, 0.038],
  iron: [0.15, 0.138, 0.13], black: [0.082, 0.077, 0.076], steel: [0.4, 0.385, 0.37], lead: [0.23, 0.215, 0.205], rust: [0.24, 0.105, 0.048], bronze: [0.27, 0.165, 0.08], brass: [0.56, 0.37, 0.15], gold: [0.95, 0.63, 0.24],
  copper: [0.42, 0.185, 0.085], teal: [0.125, 0.25, 0.205], oxide: [0.17, 0.3, 0.25], sand: [0.42, 0.31, 0.19], soot: [0.022, 0.021, 0.021], brick: [0.2, 0.105, 0.07], rock: [0.17, 0.16, 0.15],
  ember: [1.7, 0.27, 0.03], fire: [2.3, 0.6, 0.075], hot: [2.7, 1.02, 0.18], white: [3.1, 1.75, 0.5], water: [0.05, 0.07, 0.073],
};

/* ---------- the pictures ---------- */
// Rolled plate on a frame: sheets that overlap along rows of rivets, each stained its own way, with rust run down from every head
function plates() {
  const W = 1024, S = 4, big = cloud(W, 4, 411, 4), fine = cloud(W, 40, 419, 4, 0.65), run = cloud(W, 60, 421, 3, 0.55, 3), scr = cloud(W, 90, 431, 2, 0.6, 9), M = W / S, bw = 2, bh = 4 / 3, hash = (i, j) => { const v = sin(i * 91.7 + j * 47.3) * 43758.5; return v - floor(v); };
  return bake(W, S, (x, y, o, i) => {
    const u = x / M, v = y / M, row = floor(v / bh), sh = u + (row % 2) * 1, col = floor(sh / bw) % 2, a = ((sh % bw) + bw) % bw, b = v - row * bh, ea = min(a, bw - a), eb = min(b, bh - b), e = min(ea, eb), h = hash(col, row), seam = step(0.014, 0.003, e), lap = b < 0.13 || a < 0.13 ? 1 : 0;
    const near = (d, along) => { const t = along / 0.166; return hypot(d - 0.065, (t - floor(t) - 0.5) * 0.166); }, r = min(near(b, a), near(a, b), near(bh - b, a) + 0.03 * 0), head = step(0.031, 0.02, r), ring = step(0.047, 0.034, r) * (1 - head);
    const rust = step(0.5, 0.72, big[i] * 0.55 + run[i] * 0.3 + fine[i] * 0.2 + 0.05 * lap), pale = step(0.68, 0.78, scr[i]) * 0.14, k = 0.66 + 0.2 * (h - 0.5) + 0.3 * (fine[i] - 0.5) + pale + 0.24 * head - 0.24 * ring;
    o[0] = mix(k, 0.74 + 0.4 * (fine[i] - 0.5), rust * 0.75); o[1] = mix(k * 0.985, 0.47 + 0.3 * (fine[i] - 0.5), rust * 0.75); o[2] = mix(k * 0.97, 0.32 + 0.2 * (fine[i] - 0.5), rust * 0.75); for (let q = 0; q < 3; q++) o[q] = mix(o[q], 0.16, seam);
    o[3] = 0.44 + 0.42 * rust + 0.2 * (fine[i] - 0.5) + 0.3 * seam; o[4] = 0.012 * step(0.032, 0.006, r) + 0.004 * lap - 0.01 * seam + 0.002 * (big[i] - 0.5) + 0.0015 * rust * fine[i];
  }, { bump: 1.2 });
}
// Eight metres of an iron floor: plates of a man's length, bolted down at their corners; some with a raised pattern, all worn bright in the middle
function floorplates() {
  const W = 2048, S = 8, M = W / S, big = cloud(W, 5, 443, 4), fine = cloud(W, 60, 449, 4, 0.65), scr = cloud(W, 120, 457, 2, 0.6, 10), sc2 = cloud(W, 9, 461, 2, 0.6, 130), slab = courses(W, S, [1.6, 1.2, 1.6, 1.2, 1.2, 1.2], [1.4, 2.6], 467), q = {};
  return bake(W, S, (x, y, o, i) => {
    slab(x, y, q); const e = q.edge, joint = step(0.016, 0.005, e), cu = min(q.u, q.w - q.u), cv = min(q.v, q.h - q.v), bolt = hypot(cu - 0.09, cv - 0.09), head = step(0.036, 0.026, bolt), lip = step(0.055, 0.042, bolt) * (1 - head), tread = q.a > 0.55 && e > 0.16, u = x / M, v = y / M;
    let bar = 0; if (tread) { const s = 0.115, X = (u + v) / s, Y = (u - v) / s, i0 = floor(X), j0 = floor(Y), fx = X - i0 - 0.5, fy = Y - j0 - 0.5, w = (i0 + j0) % 2 ? [fx, fy] : [fy, fx]; bar = step(0.13, 0.07, abs(w[0])) * step(0.42, 0.34, abs(w[1])); }
    const rust = step(0.5, 0.68, big[i] * 0.62 + fine[i] * 0.38 + 0.12 * step(0.2, 0, e)), rub = step(0.55, 0.36, big[i]), scratch = max(step(0.67, 0.76, scr[i]), step(0.67, 0.76, sc2[i])), k = 0.5 + 0.16 * (q.b - 0.5) + 0.26 * (fine[i] - 0.5) + 0.1 * rub + 0.14 * scratch + 0.13 * bar + 0.2 * head - 0.2 * lip;
    o[0] = mix(k * 1.02, 0.5 + 0.4 * (fine[i] - 0.5), rust * 0.34); o[1] = mix(k * 0.98, 0.38 + 0.3 * (fine[i] - 0.5), rust * 0.34); o[2] = mix(k * 0.95, 0.3 + 0.2 * (fine[i] - 0.5), rust * 0.34); for (let c = 0; c < 3; c++) o[c] = mix(o[c], 0.12, joint);
    o[3] = 0.46 - 0.1 * rub + 0.36 * rust + 0.2 * (fine[i] - 0.5) - 0.08 * bar + 0.3 * joint; o[4] = 0.009 * head + 0.0045 * bar - 0.013 * joint + 0.004 * (q.b - 0.5) + 0.0016 * fine[i];
  }, { bump: 1.1 });
}
// copper: soft dents, and the green that rain draws down over it. The picture's darkness says where
function patina() { const W = 1024, big = cloud(W, 5, 479, 4), fine = cloud(W, 40, 487, 4, 0.7), run = cloud(W, 34, 491, 3, 0.55, 3), dent = cloud(W, 12, 499, 2); return bake(W, 2.4, (x, y, o, i) => { const k = 0.8 + 0.34 * (fine[i] - 0.5) + 0.3 * (big[i] - 0.5) - 0.24 * step(0.55, 0.72, run[i]); o[0] = k; o[1] = k; o[2] = k; o[3] = 0.42 + 0.42 * step(0.42, 0.66, big[i] * 0.6 + run[i] * 0.4) + 0.16 * (fine[i] - 0.5); o[4] = 0.006 * dent[i] + 0.0018 * fine[i]; }); }
function grit() { const W = 1024, big = cloud(W, 5, 503, 4), fine = noise(W, 256, 509), wave = cloud(W, 7, 521, 3); return bake(W, 2.4, (x, y, o, i) => { const k = 0.78 + 0.3 * (big[i] - 0.5) + 0.3 * (fine[i] - 0.5); o[0] = k; o[1] = k * 0.985; o[2] = k * 0.96; o[3] = 0.95; o[4] = 0.03 * wave[i] + 0.004 * fine[i]; }); }

/* ---------- how they are put on ---------- */
// soot gathers under every ledge and runs down whatever stands
const SOOT = `{ float s=nz(vec2(vAt.x+vAt.z,vAt.y*.13)*.21)*.6+nz(vec2(vAt.x-vAt.z,vAt.y*.3)*.7)*.4; diffuseColor.rgb*=mix(vec3(1.06,1.03,1.),vec3(.4,.385,.38),smoothstep(.46,.78,s)*(1.-.5*abs(vUp.y))); }`;
const RUSTED = `{ float s=nz(vec2(vAt.x+vAt.z,vAt.y*.2)*.17)*.55+nz(vAt.xz*.63+vAt.y*.41)*.45; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.066,.027)*(.5+pic.g),smoothstep(.54,.8,s)*.55); packedR=mix(packedR,.95,smoothstep(.5,.74,s)*.8); }`;
const GREEN = `{ float s=nz(vec2(vAt.x+vAt.z,vAt.y*.16)*.19)*.5+nz(vAt.xz*.5+vAt.y*.33)*.3+(1.-pic.g)*.35+.1*vUp.y; float g=smoothstep(.3,.58,s); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.125,.265,.215)*(.45+.75*pic.g),g*.86); packedR=mix(packedR,.92,g); }`;
const hold = { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }, F = (key) => 'foundry ' + key;
// what is thrown back by a wet floor: the day between the clouds, and every fire beyond it
const LAVA = `vec3 run(vec2 st,float speed,float crust){ vec2 p=st-vec2(0.,.62*speed)*flowT; vec4 a=texture2D(evenN,p*vec2(.42,.08)); float w=(a.r-.5)*.3; float f=texture2D(evenN,p*vec2(.72,.12)+w).r*.6+texture2D(evenN,p*vec2(1.7,.34)-w+flowT*.013).r*.4, v=abs(texture2D(evenN,p*vec2(.6,.13)+vec2(w,-w)).r-.5);
  vec3 c=mix(vec3(1.1,.1,.008),vec3(2.4,.56,.05),smoothstep(.3,.58,f)); c=mix(c,vec3(3.2,1.45,.3),smoothstep(.58,.78,f)); float k=smoothstep(.035,.16,v)*smoothstep(.62,.36,f)*crust; return mix(c,vec3(.12,.02,.008),k); }`;
const basic = (key, head, colour, o = {}) => { const m = new T.MeshBasicMaterial({ vertexColors: true, ...o }); m.name = 'Foundry ' + key; m.defines = { USE_UV: '' }; m.onBeforeCompile = (s) => { seeThrough(s); s.vertexShader = s.vertexShader.replace('vTall=(modelMatrix*stands).y-hole.z;', 'vTall=(modelMatrix*stands).y-hole.z-1.2;'); // he may stand lower than the metal runs, and it is never cut open
 s.uniforms.flowT = flow; s.uniforms.evenN = NOISE_EVEN; s.vertexShader = 'varying vec3 vViewPosition, vAt;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vViewPosition=-mvPosition.xyz; vAt=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = 'varying vec3 vViewPosition, vAt; uniform float flowT; uniform sampler2D evenN;\n' + head + s.fragmentShader.replace('#include <color_fragment>', colour); }; m.customProgramCacheKey = () => F(key); return own(m); };
export const MAKE = {
  wall: () => open(std(pic('ashlar', PICTURES.ashlar)), F('wall'), { damp: 0.9, colour: SOOT }),
  carved: () => open(std(pic('carved', PICTURES.carved)), F('carved'), { damp: 0.6, colour: SOOT }),
  figure: () => open(std(pic('carved', PICTURES.carved)), F('figure'), { damp: 0.3 }),
  slate: () => open(std(pic('carved', PICTURES.carved), 'soft', { roughness: 0.7 }), F('slate'), { damp: 0.5 }),
  marble: () => open(std(pic('marble', PICTURES.marble)), F('marble'), { damp: 0.4 }),
  wood: () => open(std(pic('wood', PICTURES.wood)), F('wood'), { damp: 0.5 }),
  cloth: () => open(std(pic('weave', PICTURES.weave), 'soft', { side: T.DoubleSide }), F('cloth'), { damp: 0.4 }),
  plate: () => open(std(pic('metal', PICTURES.metal), 'soft', { metalness: 0.7, roughness: 1.1, envMapIntensity: 1.2 }), F('plate'), { damp: 0.4 }),
  rock: () => open(std(pic('rock', PICTURES.rock)), F('rock'), { damp: 0.8 }),
  snow: () => open(std(pic('grit', grit)), F('ash'), { damp: 0.5 }),
  sand: () => open(std(pic('grit', grit)), F('sand'), { damp: 0.35 }),
  metal: () => open(std(pic('metal', PICTURES.metal), 'soft', { metalness: 0.72, roughness: 1.15, envMapIntensity: 1.35 }), F('metal'), { damp: 0.5 }),
  // black iron, which rusts
  iron: () => open(std(pic('metal', PICTURES.metal), 'soft', { metalness: 0.5, roughness: 1.3, envMapIntensity: 1.25 }), F('iron'), { colour: RUSTED }),
  riveted: () => open(std(pic('plates', plates), 'soft', { metalness: 0.5, roughness: 1.1, envMapIntensity: 1.25 }), F('riveted'), { damp: 0.4, colour: RUSTED }),
  copper: () => open(std(pic('patina', patina), 'soft', { metalness: 0.55, roughness: 1.05, envMapIntensity: 1.3 }), F('copper'), { colour: GREEN }),
  green: () => open(std(pic('patina', patina), 'soft', { metalness: 0.3, roughness: 1.15, envMapIntensity: 1.1 }), F('green'), { damp: 0.8 }),
  inlaid: () => open(std(pic('metal', PICTURES.metal), 'soft', { metalness: 0.7, roughness: 0.95, ...hold }), F('inlaid'), { floor: true, damp: 0.5, light: 'outgoingLight+=diffuseColor.rgb*.05;' }),
  inset: () => open(std(pic('carved', PICTURES.carved), 'soft', { roughness: 0.8, ...hold }), F('inset'), { floor: true, damp: 0.9, light: POLISH(0.12, 0.01) }),
  // the floors. vColor.r: how much of a border's shade lies on it
  plates: () => paved('plates', pic('floorplates', floorplates), 1, { tint: [0.3, 0.282, 0.262], metal: 0.34, wet: 0.92, share: 1.3 }),
  flags: () => paved('flags', pic('flags', PICTURES.flags), 0.62, { tint: [0.315, 0.3, 0.282], wet: 0.85, share: 1.35 }),
  ring: () => paved('ring', pic('flags', PICTURES.flags), 0.8, { tint: [0.35, 0.335, 0.31], wet: 0.7, share: 1.3 }),
  dark: () => paved('dark', pic('flags', PICTURES.flags), 0.62, { tint: [0.2, 0.195, 0.192], wet: 0.8, share: 1.3 }),
  ember: () => basic('ember', '', '#include <color_fragment>'),
  // u, v in metres, v the way it runs. vColor: r how bright, g how fast, b how much crust swims on it
  molten: () => basic('molten', LAVA, 'diffuseColor.rgb=run(vUv,vColor.g,vColor.b)*vColor.r;', hold),
  pour: () => basic('pour', LAVA, `{ vec3 c=run(vUv*vec2(1.6,.5),vColor.g,0.); float rim=abs(dot(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),normalize(vViewPosition))); diffuseColor.rgb=mix(vec3(1.7,.22,.015),c*1.1+vec3(.35,.12,.02),smoothstep(.1,.75,rim))*vColor.r; }`, { side: T.DoubleSide }),
  // the glow at the bottom of a grate or a pit seen from above
  glow: () => basic('glow', '', `{ float n=texture2D(evenN,vAt.xz*.07+flowT*.004).r*.6+texture2D(evenN,vAt.xz*.31-flowT*.009).r*.4; diffuseColor.rgb=vColor*(.35+1.5*smoothstep(.3,.7,n))*(.93+.07*sin(flowT*3.1+vAt.x)); }`, hold),
  water: () => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0 }); m.defines.USE_UV = ''; const w = open(m, F('water'), { packed: false, floor: true, share: 0.8, colour: '{ float n=nz(vAt.xz*.09+flowT*.006)*.55+nz(vAt.xz*.31-flowT*.013)*.45; diffuseColor.rgb=mix(diffuseColor.rgb*.6,diffuseColor.rgb*1.5+vec3(.03,.075,.078),smoothstep(.35,.62,n)); float fm=abs(nz(vAt.xz*.17+flowT*.01)-.5)*2.+.35*nz(vAt.xz*.9-flowT*.03); diffuseColor.rgb+=vec3(.075,.115,.11)*smoothstep(.24,.08,fm)+vec3(.045,.07,.068)*smoothstep(.56,.75,n); }', normal: '#include <normal_fragment_maps>\n { vec2 e=vec2(nz(vAt.xz*.23+flowT*.021),nz(vAt.zx*.27-flowT*.017))-.5; normal=normalize(normal+(viewMatrix*vec4(e.x,0.,e.y,0.)).xyz*.55); }', head: 'uniform float flowT;\n', light: POLISH(0.32, 0.12) }), was = w.onBeforeCompile; w.onBeforeCompile = (s, r) => { was.call(w, s, r); s.uniforms.flowT = flow; }; return w; },
  glass: () => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }); return open(m, F('glass'), { packed: false, share: 0.2 }); },
  pane: () => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, side: T.DoubleSide }); m.defines.USE_UV = ''; return open(m, F('pane'), { packed: false, share: 0.3, colour: PANE, light: 'outgoingLight=paneLight+outgoingLight*.25;', head: 'vec3 paneLight=vec3(0.);\n' }); },
};
// leaded glass with the furnaces behind it. vColor.r: how much of them shows
const PANE = `{ vec2 g=vec2(vUv.x*2.1+vUv.y*1.35,vUv.x*2.1-vUv.y*1.35), f=abs(fract(g)-.5), id=floor(g); float wide=max(fwidth(g.x),fwidth(g.y)), lead=mix(smoothstep(.45-wide,.45+wide,max(f.x,f.y)),.15,smoothstep(.35,.8,wide)), h=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5), n=nz(vUv*.05+vAt.xz*.01)*.7+nz(vUv*.3)*.3; vec3 day=mix(vec3(.13,.15,.165),vec3(.44,.46,.455),smoothstep(.3,.72,n*.8+h*.2)), fire=mix(vec3(.5,.1,.015),vec3(2.1,.72,.13),smoothstep(.34,.66,n*.8+h*.2))*smoothstep(12.,3.,vUv.y); if(h>.975) { day*=.3; fire*=.2; } paneLight=mix(mix(day,fire,smoothstep(.3,.62,vColor.r*smoothstep(12.,3.,vUv.y+4.*(n-.5)))),vec3(.01),lead); diffuseColor.rgb=mix(vec3(.12,.13,.14),vec3(.02),lead); }`;
function paved(key, p, scale, { tint, share = 1, metal = 0, wet = 0.5 }) {
  const m = std(p, 'soft', { metalness: metal, envMapIntensity: metal ? 0.7 : 1 }); m.color.setRGB(...tint);
  open(m, F(key), { floor: true, share, colour: `{ diffuseColor.rgb=diffuse*pic.rgb; float n=nz(vAt.xz*.021+.13)*.62+nz(vAt.xz*.083+.5)*.38, e=nz(vAt.xz*.33)*.6+nz(vAt.zx*.91)*.4; diffuseColor.rgb*=mix(1.12,.6,smoothstep(.36,.7,n)*.85); diffuseColor.rgb*=1.-.6*vColor.r;
      // soot trodden in, rust that has bled out of the iron, and puddles where the steam comes down again
      float s=nz(vAt.xz*.057+.77)*.6+e*.4; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.075,.04)*(.4+pic.r),smoothstep(.56,.74,s)*.4); puddle=smoothstep(${(0.72 - 0.16 * wet).toFixed(3)},${(0.8 - 0.16 * wet).toFixed(3)},nz(vAt.xz*.034+.41)*.6+nz(vAt.xz*.16+.2)*.28+e*.12-.1*(pic.a-.6)); diffuseColor.rgb*=1.-.5*puddle; packedR=mix(packedR,.13,puddle); }`,
    head: 'float puddle=0.;\n', normal: '#include <normal_fragment_maps>\n normal=normalize(mix(normal,nonPerturbedNormal,puddle*.9));', light: POLISH(metal ? 0.26 : 0.36, 0.015) });
  const before = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { before.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vMapUv*=${scale.toFixed(3)}; vNormalMapUv*=${scale.toFixed(3)};`); }; return m;
}
const done = {};
export const material = (key) => (done[key] ??= (MAKE[key] ?? MAKE.carved)());

