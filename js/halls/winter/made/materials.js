// What The Winter Basilica is made of: the limestone of the Ivory Throne with snow on every ledge, gilding, ice that the light goes into, the black
// lake that has frozen over its floors, and blue glass. The pictures are worked out once (ivory/made/synth.js). Vertex colours are linear.
import { T } from '../../../gfx.js';
import { EVEN as NOISE } from '../../../fxkit.js';
import { seeThrough } from '../../../props.js';
import { own } from '../../stone.js';
import { INK as STONES, open, pic, PICTURES, std } from '../../ivory/made/materials.js';
import { bake, cloud, noise, step } from '../../ivory/made/synth.js';

const { abs, floor, max, min, hypot, sin } = Math;
export const tints = { ice: { value: new T.Color(1, 1, 1) }, flag: { value: new T.Color(1, 1, 1) } };
export const flow = { value: 0 }, lake = { value: -999 }; // the time, and how high the ice lies that the best picture mirrors the hall in

export const INK = {
  ...STONES, wall: [0.455, 0.43, 0.39], pale: [0.64, 0.61, 0.555], carved: [0.52, 0.492, 0.445], worn: [0.385, 0.37, 0.345], slate: [0.19, 0.2, 0.21], deep: [0.035, 0.055, 0.07], marble: [0.72, 0.74, 0.75], iron: [0.07, 0.072, 0.08],
  bronze: [0.33, 0.2, 0.095], brass: [0.6, 0.4, 0.17], gold: [0.9, 0.6, 0.22], oak: [0.13, 0.085, 0.06], hide: [0.06, 0.046, 0.04], black: [0.034, 0.03, 0.03], rock: [0.21, 0.225, 0.245], snow: [0.78, 0.83, 0.9],
  ice: [0.38, 0.6, 0.68], frost: [0.66, 0.82, 0.88], abyss: [0.09, 0.27, 0.36], ember: [1.9, 0.42, 0.06], fire: [2.5, 0.85, 0.14], flame: [3, 1.6, 0.45], lit: [1, 1, 1],
};

/* ---------- the pictures ---------- */
// Lake ice, nine metres of it. Red: the white cracks at its face, with the hair cracks that branch off them. Green: the milk in it. Blue: bubbles and
// scratches. The height is what the wind has left standing
function lakeice() {
  const W = 1024, S = 9, wx = cloud(W, 4, 611, 4), wy = cloud(W, 4, 613, 4), milk = cloud(W, 3, 617, 5), fine = cloud(W, 40, 619, 3, 0.6), far = noise(W, 5, 631), hash = (i, j, s) => { const v = sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - floor(v); };
  // how far it is to the nearest border between two cells
  const border = (u, v, n, s) => { const i = floor(u), j = floor(v); let a = 9, b = 9, ax = 0, ay = 0, bx = 0, by = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const I = (((i + x) % n) + n) % n, J = (((j + y) % n) + n) % n, px = i + x + 0.1 + 0.8 * hash(I, J, s), py = j + y + 0.1 + 0.8 * hash(I, J, s + 1), d = (px - u) ** 2 + (py - v) ** 2; if (d < a) { b = a; bx = ax; by = ay; a = d; ax = px; ay = py; } else if (d < b) { b = d; bx = px; by = py; } } const l = hypot(bx - ax, by - ay) || 1; return ((u - (ax + bx) / 2) * (ax - bx) + (v - (ay + by) / 2) * (ay - by)) / l; };
  return bake(W, S, (x, y, o, i) => {
    const X = x / W + (wx[i] - 0.5) * 0.11, Y = y / W + (wy[i] - 0.5) * 0.11, big = abs(border(X * 4, Y * 4, 4, 3)) / 4, mid = abs(border(X * 9, Y * 9, 9, 7)) / 9, thin = abs(border(X * 23, Y * 23, 23, 11)) / 23, k = step(0.3, 0.75, far[i]), near = step(0.05, 0.0, big);
    const open = step(0.36, 0.66, far[i]), c = max(step(0.0038 * (0.25 + 1.1 * k), 0.0004, big) * (0.3 + 0.7 * open), 0.5 * step(0.0018, 0.0003, mid) * step(0.5, 0.72, milk[i]), 0.4 * step(0.0013, 0.0002, thin) * max(near * open, step(0.66, 0.8, milk[i]))), halo = 0.3 * step(0.026, 0, big) * open + 0.14 * step(0.012, 0, mid) * step(0.5, 0.72, milk[i]);
    o[0] = min(1, c + halo * (0.5 + fine[i])); o[1] = milk[i]; o[2] = step(0.66, 0.8, fine[i]); o[3] = min(1, 0.07 + 0.55 * c + 0.3 * step(0.55, 0.8, milk[i]) * fine[i]); o[4] = 0.004 * (wx[i] - 0.5) + 0.0012 * fine[i] - 0.004 * c;
  }, { bump: 0.8 });
}
// old ice that stands: fluted by the melt, with white planes of fracture in it
function standing() { const W = 512, big = cloud(W, 4, 641, 4), fl = cloud(W, 18, 643, 3, 0.5, 2), web = cloud(W, 5, 647, 4), fine = cloud(W, 30, 653, 3, 0.6); return bake(W, 3, (x, y, o, i) => { const crack = step(0.02, 0, abs(web[i] - 0.5)) * step(0.45, 0.6, big[i]); o[0] = crack; o[1] = big[i]; o[2] = fine[i]; o[3] = 0.2 + 0.3 * crack + 0.25 * fine[i] * big[i]; o[4] = 0.05 * fl[i] + 0.02 * big[i] + 0.006 * fine[i]; }); }

/* ---------- how they are put on ---------- */
const key = (s) => 'winter ' + s, hold = { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 };
// Snow on whatever looks up, thinner where the wind gets at it, and rime blown against the upright faces. much: 0 to 1
const SNOW = (much, rime = 0.3) => `{ float a=nz(vAt.xz*.047+.3)*.5+nz(vAt.xz*.21+vAt.y*.03)*.32+nz(vAt.xz*.9+vAt.y*.4)*.18, lies=smoothstep(.42,.8,vUp.y+(a-.5)*.9); drift=lies*smoothstep(${(0.72 - 0.5 * much).toFixed(3)},${(0.86 - 0.5 * much).toFixed(3)},a+.07*vUp.y);
  float side=nz(vec2(vAt.x+vAt.z,vAt.y*.7)*.16)*.55+nz(vec2(vAt.x-vAt.z,vAt.y)*.9)*.45; float r=smoothstep(.56,.8,side+.16*vUp.y)*${rime.toFixed(2)}*(1.-drift); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.68,.76),r); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.85,.93)*(.86+.28*a),drift); }`;
const STILL = '#include <normal_fragment_maps>\n normal=normalize(mix(normal,nonPerturbedNormal,drift*.8));';
// stone: damp under the ledges has frozen blue
const DAMP = `{ float s=nz(vec2(vAt.x+vAt.z,vAt.y*.11)*.19)*.6+nz(vec2(vAt.x-vAt.z,vAt.y*.3)*.7)*.4; diffuseColor.rgb*=mix(vec3(1.1,1.07,1.02),vec3(.56,.62,.68),smoothstep(.42,.74,s)*(1.-.6*abs(vUp.y))); }`;
const SKY = (much) => `{ vec3 look=normalize(cameraPosition-vAt), up=normalize(inverseTransformDirection(normal,viewMatrix)), to=reflect(-look,up); float away=1.-max(dot(up,look),0.); vec3 sky=mix(vec3(.16,.27,.34),vec3(.78,.9,1.),smoothstep(-.2,.75,to.y+.25*(nz(to.xz*.3+vAt.xz*.02)-.5))); outgoingLight+=sky*(.05+${much.toFixed(2)}*away*away*away)*(1.-drift); }`;
// ice that stands up: dark where it is thick, bright along its rims and where the day comes through
const ICE = `vec3 iceglow=vec3(0.);\n`;
const ICED = `{ vec3 look=normalize(cameraPosition-vAt); float rim=1.-abs(dot(normalize(vUp),look)), n=nz(vec2(vAt.x+vAt.z*.6,vAt.y*.35)*.09)*.6+pic.g*.4, deepn=smoothstep(.3,.7,n); vec3 thick=vColor*vec3(.34,.5,.58), thin=mix(vColor,vec3(.76,.88,.93),.55);
  vec3 body=mix(thick,thin,clamp(.3+.7*rim*rim+.9*(deepn-.35),0.,1.)); body=mix(body,vec3(.8,.93,.98),pic.r*.55); diffuseColor.rgb=body; iceglow=body*(.1+.26*rim+.16*deepn); float frostd=smoothstep(.5,.72,nz(vec2(vAt.x+vAt.z,vAt.y*.6)*.33)*.55+pic.b*.45); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.78,.84),frostd*.6);
  float top=smoothstep(.5,.86,vUp.y+(pic.b-.5)*.7); drift=top*vSnow; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.85,.93),drift); iceglow*=1.-drift; }`;
const basic = (name, code, o = {}) => { const m = new T.MeshBasicMaterial({ vertexColors: true, ...o }); m.name = 'Winter ' + name; m.defines = { USE_UV: '' }; m.onBeforeCompile = (s) => { seeThrough(s); s.uniforms.flowT = flow; s.uniforms.evenN = NOISE; s.vertexShader = 'varying vec3 vViewPosition, vAt;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vViewPosition=-mvPosition.xyz; vAt=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = 'varying vec3 vViewPosition, vAt; uniform float flowT; uniform sampler2D evenN;\n' + s.fragmentShader.replace('#include <color_fragment>', code); }; m.customProgramCacheKey = () => key(name); return own(m); };
const iced = (name, snow, o = {}) => { const m = std(pic('standing', standing), 'soft', { roughness: 0.75, envMapIntensity: 1.25, ...o }); open(m, key(name), { head: ICE + `const float vSnow=${snow.toFixed(1)};\n`, colour: ICED, share: 0.9, normal: STILL, light: 'outgoingLight+=iceglow;' + SKY(0.55) }); return m; };

export const MAKE = {
  wall: () => open(std(pic('ashlar', PICTURES.ashlar)), key('wall'), { damp: 0.55, colour: DAMP + SNOW(0.72, 0.42), normal: STILL }),
  carved: () => open(std(pic('carved', PICTURES.carved)), key('carved'), { damp: 0.45, colour: DAMP + SNOW(0.7, 0.34), normal: STILL }),
  figure: () => open(std(pic('marble', PICTURES.marble), 'soft', { roughness: 1.5 }), key('figure'), { damp: 0.4, colour: 'diffuseColor.rgb*=vec3(.74,.77,.8);' + SNOW(0.62, 0.2), normal: STILL, light: 'outgoingLight+=diffuseColor.rgb*vec3(.06,.075,.09);' }),
  slate: () => open(std(pic('carved', PICTURES.carved), 'soft', { roughness: 0.7 }), key('slate'), { damp: 0.4, colour: SNOW(0.7, 0.4), normal: STILL }),
  marble: () => open(std(pic('marble', PICTURES.marble)), key('marble'), { damp: 0.3, colour: SNOW(0.6, 0.2), normal: STILL }),
  wood: () => open(std(pic('wood', PICTURES.wood)), key('wood'), { damp: 0.4, colour: SNOW(0.62, 0.3), normal: STILL }),
  cloth: () => open(std(pic('weave', PICTURES.weave), 'soft', { side: T.DoubleSide }), key('cloth'), { damp: 0.4, colour: SNOW(0.4, 0.3) }),
  metal: () => open(std(pic('metal', PICTURES.metal), 'soft', { metalness: 0.7, roughness: 1.1, envMapIntensity: 1.3 }), key('metal'), { damp: 0.35, colour: SNOW(0.5, 0.16), light: 'outgoingLight+=diffuseColor.rgb*.07;' }),
  iron: () => open(std(pic('metal', PICTURES.metal), 'soft', { metalness: 0.5, roughness: 1.3, envMapIntensity: 1.2 }), key('iron'), { colour: SNOW(0.55, 0.3) }),
  plate: () => open(std(pic('metal', PICTURES.metal), 'soft', { metalness: 0.5, roughness: 1.2 }), key('plate'), { colour: SNOW(0.5, 0.3) }),
  snow: () => open(std(pic('snow', () => snowfield())), key('snow'), { light: 'outgoingLight+=diffuseColor.rgb*vec3(.045,.07,.11);', colour: '{ float n=nz(vAt.xz*.13)*.6+nz(vAt.xz*.6)*.4; diffuseColor.rgb*=mix(vec3(.8,.88,1.),vec3(1.05,1.03,1.),smoothstep(.3,.66,n)); }' }),
  // the undersides: blocks of dark rock, snow on their shelves, ice run down between them
  rock: () => open(std(pic('rock', PICTURES.rock)), key('rock'), { light: 'outgoingLight+=diffuseColor.rgb*vec3(.07,.09,.115);', colour: '{ float n=nz(vAt.xz*.02)*.6+nz(vAt.xz*.09+vAt.y*.02)*.4, v=nz(vec2(vAt.x+vAt.z,vAt.y*.16)*.07)*.6+nz(vec2(vAt.x-vAt.z,vAt.y*.2)*.23)*.4; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.45,.55)*(.55+.8*pic.g),smoothstep(.5,.66,v)*(1.-smoothstep(.2,.6,vUp.y))*.85); float s=smoothstep(.34,.62,vUp.y+(n-.5)*.9+(pic.g-.6)*.3); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.8,.89)*(.8+.4*n),s); drift=s; }', normal: STILL }),
  ice: () => iced('ice', 1), fang: () => iced('fang', 0),
  // ice with something in it
  clear: () => { const m = iced('clear', 0, { transparent: true, opacity: 0.999, depthWrite: false }), was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { was.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n { float rim=1.-abs(dot(normalize(vUp),normalize(cameraPosition-vAt))); gl_FragColor.a=clamp(.2+.55*rim*rim+.5*pic.r+.28*smoothstep(.45,.7,pic.g),0.,.94); }'); }; return m; },
  // the floors. vColor.r: how much of a border's shade lies on it, vColor.g: how much snow the wind has left here
  flags: () => paved('flags', 0.62, 1), path: () => paved('path', 0.7, 0.25),
  lake: () => frozen('lake', 1), shelf: () => frozen('shelf', 2.3), pool: () => frozen('pool', 1.25, hold),
  inlaid: () => open(std(pic('metal', PICTURES.metal), 'soft', { metalness: 0.72, roughness: 0.85, ...hold }), key('inlaid'), { floor: true, damp: 0.3, colour: '{ float n=nz(vAt.xz*.07)*.6+nz(vAt.xz*.5)*.4; drift=smoothstep(.6,.72,n); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.76,.85),drift*.75); }', light: 'outgoingLight+=diffuseColor.rgb*.16;' }),
  inset: () => open(std(pic('carved', PICTURES.carved), 'soft', { roughness: 0.85, ...hold }), key('inset'), { floor: true, damp: 0.6, colour: '{ float n=nz(vAt.xz*.06+.2)*.55+nz(vAt.xz*.4)*.45; drift=smoothstep(.5,.66,n); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.84,.92),drift*.9); }' }),
  rime: () => basic('rime', '{ float n=texture2D(evenN,vAt.xz*.21).r*.6+texture2D(evenN,vAt.xz*1.1).r*.4; diffuseColor.rgb=vec3(.42,.66,.76)*vColor*(.7+.6*n); diffuseColor.a=vColor.r*smoothstep(.28,.55,n); }', { transparent: true, depthWrite: false, ...hold }),
  ember: () => basic('ember', '#include <color_fragment>', hold),
  glow: () => basic('glow', '{ float n=texture2D(evenN,vAt.xz*.07+flowT*.004).r*.6+texture2D(evenN,vAt.xz*.31-flowT*.009).r*.4; diffuseColor.rgb=vColor*(.4+1.3*smoothstep(.3,.7,n))*(.94+.06*sin(flowT*2.1+vAt.x)); }', hold),
  // blue glass in lead with the day behind it: u, v in metres. vColor.r how bright, g how much of the fire it has caught
  pane: () => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, side: T.DoubleSide }); m.defines.USE_UV = ''; return open(m, key('pane'), { packed: false, share: 0.5, colour: PANE, light: 'outgoingLight=paneLight+outgoingLight*.3;', head: 'vec3 paneLight=vec3(0.);\n' }); },
};
function snowfield() { const W = 512, big = cloud(W, 4, 263, 5), fine = noise(W, 256, 269); return bake(W, 5, (x, y, o, i) => { const k = 0.95 + 0.12 * (big[i] - 0.5) + 0.05 * (fine[i] - 0.5); o[0] = k * 0.985; o[1] = k * 0.995; o[2] = k * 1.015; o[3] = 0.82; o[4] = 0.07 * big[i] + 0.002 * fine[i]; }); }
const PANE = `{ vec2 p=vUv, g=vec2(p.x*1.25+p.y*.76,p.x*1.25-p.y*.76), f=abs(fract(g)-.5), id=floor(g); float wide=max(fwidth(g.x),fwidth(g.y)), lead=mix(smoothstep(.445-wide,.445+wide,max(f.x,f.y)),.16,smoothstep(.35,.8,wide)), h=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5), h2=fract(h*71.7), n=nz(p*.055+vAt.xz*.01)*.65+nz(p*.3)*.35;
  vec3 day=mix(vec3(.03,.15,.36),vec3(.2,.58,.98),smoothstep(.3,.68,n*.82+h*.18)); day=mix(day,vec3(.6,.86,1.05),smoothstep(.8,1.,h)*.45); day*=.84+.32*fract(h*13.3); day=mix(day,vec3(.16,.2,.5),step(.9,h2)*.7); day*=.62+.5*smoothstep(0.,12.,p.y);
  { vec2 c=vec2(p.x/2.7,(p.y+.4)/3.1); c.x+=.5*mod(floor(c.y),2.); vec2 i2=floor(c), f2=(fract(c)-.5)*vec2(2.7,3.1); float rr=length(f2), an=atan(f2.y,f2.x), w2=fwidth(p.x)*1.2+.02, on=step(.3,fract(sin(dot(i2,vec2(3.7,9.1)))*917.)); float seg=mod(an,1.0472)-.5236; vec2 arm=vec2(cos(seg),abs(sin(seg)))*rr; float barb=min(abs(arm.y-(arm.x-.34)*.9)+step(.26,arm.y)+step(arm.x,.34),abs(arm.y-(arm.x-.58)*.9)+step(.2,arm.y)+step(arm.x,.58)); float star=max(smoothstep(w2*.8+.014,.012,abs(rr-.98)),smoothstep(w2*.8+.022,.014,min(arm.y,barb))*step(rr,.9))*.8; day=mix(day,mix(day*1.25,vec3(.78,.9,1.),.62*smoothstep(1.,.1,rr)),on*step(rr,.98)); lead=mix(lead,max(lead*step(.98,rr),star),on*(1.-smoothstep(.05,.16,w2))); }
  day=mix(vec3(dot(day,vec3(.3,.5,.2))),day,.82)*(.6+.75*smoothstep(.3,.7,nz(p*.09+vAt.xz*.02))); day*=1.-.85*step(.965,h2)*step(.5,h);
  float rime=smoothstep(.52,.74,nz(p*.22+vAt.zx*.05)*.6+nz(p*1.1)*.4); day=mix(day,vec3(.58,.74,.84)*.8,rime*.3); day=mix(day,vec3(1.5,.62,.16),vColor.g*smoothstep(.35,.65,n)*smoothstep(11.,2.,p.y)); paneLight=mix(day,vec3(.015,.02,.028),lead)*vColor.r; diffuseColor.rgb=mix(vec3(.12,.18,.24),vec3(.03),lead); }`;
// What a level sheet of ice gives back: the bright sky in long streaks, and on the best picture the hall itself
const MIRROR = `vec3 thrown(vec3 up,vec3 look,out float F){ float away=1.-max(dot(up,look),0.); F=.1+.75*away*away*away; vec3 to=reflect(-look,up), sky=mix(vec3(.16,.26,.33),vec3(.72,.86,.96),smoothstep(.1,.85,to.y)); float bars=smoothstep(.34,.66,nz(vAt.xz*.018+to.xz*.4)*.7+nz(vAt.xz*.09)*.3); sky*=.3+.85*bars;
  float on=uMirrorOn*smoothstep(.2,.1,abs(vAt.y-lakeY)); if(on>0.){ vec4 q=uMirrorM*vec4(vAt,1.); vec2 uv=q.xy/q.w; float edge=smoothstep(0.,.15,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y))); sky=mix(sky,min((textureLod(uMirror,uv+up.xz*.1,.3).rgb+textureLod(uMirror,uv+up.xz*.1+vec2(.0022,.0031),.3).rgb+textureLod(uMirror,uv+up.xz*.1+vec2(-.0027,.0012),.3).rgb+textureLod(uMirror,uv+up.xz*.1+vec2(.0008,-.0029),.3).rgb)*.25,vec3(2.2))*vec3(.8,.95,1.),on*edge); F=mix(F,.3+.5*away*away,on*edge); } return sky; }`;
const GLASS = 'uniform vec3 iceT, flagT; uniform sampler2D uMirror; uniform mat4 uMirrorM; uniform float uMirrorOn, lakeY;\n' + MIRROR;
// Three depths of cracks slide over each other as he walks, because the ice is as deep as he is tall
const LAKE = `vec3 lakeIn(sampler2D m,vec2 P,vec3 look,float k,out float white){ vec2 par=look.xz/max(look.y,.3); vec3 a=texture2D(m,P/9.).rgb, b=texture2D(m,(P-par*.45).yx/13.+.37).rgb, c=texture2D(m,(P-par*1.3)/21.+.71).rgb; white=a.r; if(k>1.8){ float big=max(texture2D(m,P/33.+.21).r*.7,texture2D(m,P.yx/19.+.57).r*.35); a.r=max(a.r*smoothstep(.36,.62,nz(P*.045+.4)),big); white=a.r; }
  float n=nz(P*.016+.1)*.6+nz(P*.06+.6)*.4; vec3 deep=mix(vec3(.006,.03,.046),vec3(.028,.125,.165),smoothstep(.3,.72,n*.6+c.g*.4)); deep=mix(deep,vec3(.085,.27,.33),smoothstep(.5,.75,b.g*.5+n*.5)*.6*k); deep+=vec3(.03,.1,.125)*c.r*c.r*.6+vec3(.07,.19,.22)*b.r*b.r*.4; deep=mix(deep,vec3(.5,.7,.78),a.r*(k>1.8?.42:.36)); deep+=vec3(.14,.2,.22)*a.b*.35*smoothstep(.45,.7,n); return deep*(.72+.28*k)*iceT; }\n`;
const uses = (m) => { const was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { was.call(m, s, r); s.uniforms.lakeY = lake; s.uniforms.iceT = tints.ice; s.uniforms.flagT = tints.flag; }; return m; };
function frozen(name, k, o = {}) {
  const m = std(pic('lakeice', lakeice), 'soft', { roughness: 1, envMapIntensity: 1.2, ...o }); m.normalScale?.set(0.5, 0.5);
  return uses(open(m, key(name), { floor: true, share: 1.15, head: GLASS + LAKE, packed: true, normal: STILL,
    colour: `{ vec3 look=normalize(cameraPosition-vAt); float w; vec3 c=lakeIn(map,vAt.xz,look,${k.toFixed(2)},w); diffuseColor.rgb=c; packedR=mix(.1,.62,w*.8);
      float a=nz(vAt.xz*.05+.2)*.5+nz(vAt.xz*.23)*.3+nz(vAt.xz*1.1)*.2; float lay=a*.62+(1.-vColor.g)*.78+(nz(vAt.xz*1.3+.3)-.5)*.1; drift=smoothstep(.855,.775,lay)*smoothstep(.01,.12,vColor.g)*(.86+.14*smoothstep(.78,.6,lay)); float lip=smoothstep(.9,.85,lay)*(1.-drift)*smoothstep(.01,.12,vColor.g); float dust=smoothstep(.56,.72,nz(vAt.xz*vec2(.06,.021)+.5)*.6+a*.4)*.26; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.72,.8),dust); diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.45*lip),vec3(.68,.75,.84)*(.8+.24*a+.2*smoothstep(.86,.66,lay))*mix(.82,1.,smoothstep(.83,.77,lay)),drift); diffuseColor.rgb*=1.-.35*vColor.r; packedR=mix(packedR,.6,dust); }`,
    light: `{ vec3 look=normalize(cameraPosition-vAt), up=normalize(inverseTransformDirection(normal,viewMatrix)); up=normalize(vec3(up.x*.8,up.y,up.z*.8)); float F; vec3 s=thrown(up,look,F); F*=(1.-drift)*smoothstep(.75,.15,packedR); outgoingLight=mix(outgoingLight,s,F); }` }));
}
// Worn flags with snow trodden into their joints, and pools on them that have frozen. ponds: how many
function paved(name, scale, ponds) {
  const m = std(pic('flags', PICTURES.flags), 'soft'); m.color.setRGB(0.455, 0.475, 0.49); uses(open(m, key(name), { floor: true, share: 1.5, head: 'float pond=0.;\n' + GLASS,
    colour: `{ diffuseColor.rgb=diffuse*pic.rgb; float n=nz(vAt.xz*.021+.13)*.62+nz(vAt.xz*.083+.5)*.38, e=nz(vAt.xz*.33)*.6+nz(vAt.zx*.91)*.4, l=nz(vAt.xz*.026+.57)*.62+nz(vAt.xz*.11+.3)*.28+e*.035; diffuseColor.rgb*=mix(1.14,.66,smoothstep(.36,.7,n)*.85); diffuseColor.rgb*=1.-.42*vColor.r;
      pond=smoothstep(.6,.66,l)*${ponds.toFixed(2)}; vec3 blue=mix(vec3(.02,.075,.1),vec3(.16,.27,.32),smoothstep(.62,.74,l)*.5+.22*e*e); float cr=smoothstep(.018,.002,abs(nz(vAt.xz*.19+.2)-.5))+.6*smoothstep(.014,.002,abs(nz(vAt.zx*.41+.7)-.5)); blue=mix(blue,vec3(.5,.62,.68),min(1.,cr)*.22)*iceT; diffuseColor.rgb=mix(diffuseColor.rgb*flagT,blue,pond*.8); packedR=mix(packedR,.14,pond);
      float a=nz(vAt.xz*.05+.2)*.5+nz(vAt.xz*.23)*.3+nz(vAt.xz*1.1)*.2, joint=smoothstep(.34,.2,pic.g)*.55*smoothstep(.4,.6,n*.5+e*.5); float lay=a*.66+(1.-vColor.g)*.72+(nz(vAt.xz*1.3+.3)-.5)*.055; float lip=smoothstep(.86,.81,lay)*smoothstep(.01,.12,vColor.g); drift=max(joint*(1.-pond),smoothstep(.845,.7,lay)*smoothstep(.01,.12,vColor.g)); drift=max(drift,smoothstep(.63,.68,a*.7+n*.3+(nz(vAt.xz*1.3)-.5)*.06)*.82*(1.-pond*.5)); diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.35*lip*(1.-drift)),mix(vec3(.5,.6,.76),vec3(.66,.74,.85),smoothstep(.34,.6,nz(vAt.xz*vec2(.13,.34)+.6)*.6+a*.4))*(.84+.26*a),drift); }`,
    normal: '#include <normal_fragment_maps>\n normal=normalize(mix(normal,nonPerturbedNormal,max(drift*.8,pond*.92)));',
    light: '{ vec3 look=normalize(cameraPosition-vAt), up=normalize(inverseTransformDirection(normal,viewMatrix)); float F; vec3 s=thrown(up,look,F); F*=(1.-drift)*pond*.8; outgoingLight=mix(outgoingLight,s,F); }' }));
  const before = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { before.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vMapUv*=${scale.toFixed(3)}; vNormalMapUv*=${scale.toFixed(3)};`); }; return m;
}
const done = {};
export const material = (k) => (done[k] ??= (MAKE[k] ?? MAKE.carved)());
