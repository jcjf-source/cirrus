// What the Archive is made of. A material is a key and an ink, ['walnut', INK.walnut]: the key picks the picture, how it shines and how it
// takes the light, the ink is linear and multiplies the picture. All twelve levels share the same materials.
import { T, pbr, relief } from '../../../gfx.js';
import { seeThrough, wind } from '../../../props.js';
import { EVEN, NOISE } from '../../../fxkit.js';
import { own } from '../../stone.js';
import { glowing } from '../../choir/light.js';
import { C } from '../craft.js';
import { palettes } from '../../realms/palettes.js';
import * as P from './pictures.js';
import { SEEN, INK_LOOK, WATER } from './ink.js';

/* ---------- light and wear that every surface shares ---------- */
// cavity: what lies deep in the picture gets less light from the room. worn: broad stains so that no picture is seen to repeat.
const SURFACE = `{ float deep=dot(texture2D(map,vMapUv).rgb,vec3(.33)); cavity=mix(1.,smoothstep(.04,.52,deep),.62);
  vec2 q=vPlace.xz*.043+vPlace.y*vec2(.031,.053); float a=texture2D(evenN,q).r*.6+texture2D(evenN,q*3.1+.4).g*.4;
  diffuseColor.rgb*=mix(1.,.62+.76*a,STAIN); }`;
const RUST = `{ float r=texture2D(map,vMapUv).r-texture2D(map,vMapUv).b, d=texture2D(evenN,vPlace.xz*.31+vPlace.y*.37).r; rust=smoothstep(.1,.34,r+.16*(d-.5)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.047,.02)*(.6+.9*d),rust*.8); }`;
export const make = (key, m, { lift = 1, share = 1, stain = 0.5, tile, rust = false, more } = {}) => {
  m.onBeforeCompile = (s) => {
    seeThrough(s); glowing(s, share); s.uniforms.evenN = EVEN;
    s.vertexShader = 'varying vec3 vPlace;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vPlace=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = `varying vec3 vPlace; uniform sampler2D evenN; float cavity=1., rust=0.;\n#define STAIN ${stain.toFixed(2)}\n#define LIFT ${lift.toFixed(2)}\n` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>\n${m.map ? SURFACE : ''}${rust ? RUST : ''}`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor*=1.-.9*rust; roughnessFactor=mix(roughnessFactor,.92,rust);')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.indirectDiffuse*=cavity*LIFT; reflectedLight.indirectSpecular*=cavity*cavity;');
    // what the camera looks through goes away altogether, with a narrow fringe instead of a field of dots
    s.fragmentShader = s.fragmentShader.replace('if(hideAt(vHp,-vViewPosition,vTall)>fract', 'if(smoothstep(.22,.66,hideAt(vHp,-vViewPosition,vTall))>.004+.992*fract');
    // candlelight is softer here than on the Choir Stair: amber on wood, not red
    s.fragmentShader = s.fragmentShader.replace('vec3(2.5,1.25,.46)', 'vec3(1.95,1.3,.74)');
    more?.(s);
  };
  m.customProgramCacheKey = () => 'archive ' + key; m.name = 'Archive ' + key; m.userData.tile = tile;
  return own(m);
};
const picture = (image, size, flip = false) => {
  const t = new T.Texture(image.canvas ?? image); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.flipY = flip; t.needsUpdate = true;
  if (size) t.repeat.setScalar(1 / size); return own(t);
};
// c: a painting. size: metres across, or 0 when the model brings its own coordinates from 0 to 1. bump: how strong its relief is
export const laid = (key, c, size, bump, set, o = {}) => {
  const map = picture(c, size), n = relief(c.canvas ?? c, bump); n.wrapS = n.wrapT = T.RepeatWrapping; n.flipY = false; if (size) n.repeat.setScalar(1 / size); own(n);
  const m = pbr({ map, normalMap: n, ...set }, 'soft'); Object.assign(m.defines, { FLAT: 1, GRAIN: '.4', BUMP: '.1' }); return make(key, m, { tile: size, ...o });
};
// Paper and cloth let some of the light behind them through
const THIN = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vec3(.055,.05,.044);\n#include <opaque_fragment>'); };
const VEIL = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vec3(.2,.205,.215);\n#include <opaque_fragment>'); };
const MELT = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vec3(1.05,.44,.12)*max(0.,vColor.r-.62)*1.6;\n#include <opaque_fragment>'); };

// Boards and flags are damp here and there: darker, and the flames stand in them. Every board has a tone of its own
const last = (s, code) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', code + '\n#include <opaque_fragment>'); };
const DAMP = (much) => (s) => {
  s.fragmentShader = s.fragmentShader.replace('void main() {', SEEN + 'void main() {');
  last(s, `{ float damp=smoothstep(.52,.74,texture2D(evenN,vPlace.xz*.031+.3).r+.3*(texture2D(evenN,vPlace.zx*.21).g-.5))*${much.toFixed(2)};
    vec3 e=normalize(vPlace-cameraPosition), n=normalize(vec3(0.,1.,0.)+.3*inverseTransformDirection(normal,viewMatrix)), r=reflect(e,n); r.y=max(r.y,.08);
    float f=.04+.96*pow(1.-max(0.,dot(-e,n)),4.); outgoingLight*=1.-.3*damp;
    outgoingLight+=(seen(vPlace,r,1.4)+seen(vPlace,r,4.))*(.05+.9*f)*(.22+1.3*damp)+vec3(.03,.036,.04)*f*damp; }`);
};
const BOARDS = (s) => { DAMP(0.8)(s); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { float row=floor(vMapUv.y*14.), run=texture2D(evenN,vec2(row*.137+.05,vMapUv.x*.17+row*.31)).r; diffuseColor.rgb*=.82+.38*run; }'); };
// a front of drawers or pigeonholes: no two of one tone, whole cases darker than others. n: how many across and up the picture
const CELLS = (x, y) => (s) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n { vec2 cell=floor(vMapUv*vec2(${x}.,${y}.))+.5; float a=texture2D(evenN,cell*vec2(.173,.119)).r, b=texture2D(evenN,vPlace.xz*.06+vPlace.y*.05).g; diffuseColor.rgb*=(.74+.56*a)*(.8+.5*b); }`); };
// between the bars of a grating stands the ink, five metres down or more
const GRATED = (s) => {
  Object.assign(s.uniforms, { grain: NOISE, clock: wind }); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D grain; uniform float clock; const vec3 dusk=vec3(.026,.033,.036);\n' + INK_LOOK + 'void main() {');
  last(s, `{ float gap=1.-smoothstep(.012,.05,dot(texture2D(map,vMapUv).rgb,vec3(.33))); vec3 e=normalize(vPlace-cameraPosition); float down=(vPlace.y-(${WATER.toFixed(1)}))/max(.12,-e.y); vec3 P=vPlace+e*down; outgoingLight=mix(outgoingLight,inkLook(P,e,distance(cameraPosition,P),clock)*1.5+vec3(.002,.003,.0035),gap); }`);
};
// Paper and linen that hang before the camera go away as a whole sheet: hung is the middle of the sheet a point belongs to (see flush in bench.js)
const HUNG = (s) => {
  s.vertexShader = 'attribute vec3 heart; varying vec3 vHung; varying float vHigh;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n { vec4 h=modelMatrix*vec4(heart,1.); vHigh=h.y-hole.z; vHung=(viewMatrix*h).xyz; }');
  s.fragmentShader = 'varying vec3 vHung; varying float vHigh;\n' + s.fragmentShader.replace('hideAt(vHp,-vViewPosition,vTall)', 'hideAt(vHp,vHung,vHigh)');
};
const both = (...f) => (s) => { for (const g of f) g(s); };

const MAKE = {
  plank: () => laid('plank', P.planks(), P.PLANK, 1.2, { roughness: 0.92 }, { stain: 0.62, share: 1.1, more: BOARDS }),
  walnut: () => laid('walnut', P.walnut(), P.GRAIN, 1, { roughness: 0.78 }, { lift: 1.6, stain: 0.35, share: 1.15 }),
  ashlar: () => laid('ashlar', P.ashlar(), P.ASHLAR, 1.5, { roughness: 1 }, { lift: 1.5, stain: 0.6, share: 1.1 }),
  flag: () => laid('flag', P.flags(), P.FLAGS, 1.35, { roughness: 0.9 }, { stain: 0.7, share: 1.1, more: DAMP(1) }),
  stone: () => laid('stone', P.dressed(), 2.4, 1.1, { roughness: 0.98 }, { stain: 0.45, share: 1.1 }),
  lime: () => laid('lime', P.flags(true), P.FLAGS, 0.8, { roughness: 0.92 }, { stain: 0.22, share: 0.8 }),
  pave: () => laid('pave', P.flags(true), 2.5, 0.7, { roughness: 0.92 }, { stain: 0.2, share: 0.8 }),
  iron: () => laid('iron', P.iron(), 2, 1, { roughness: 0.62, metalness: 0.5, envMapIntensity: 1.5 }, { stain: 0.3, rust: true, share: 1.4 }),
  grate: () => laid('grate', P.grate(), 0, 1.3, { roughness: 0.66, metalness: 0.42 }, { stain: 0.3, rust: true, share: 1.2, more: GRATED }),
  brass: () => laid('brass', P.brass(), 1.3, 0.6, { roughness: 0.44, metalness: 0.92, envMapIntensity: 1.5 }, { stain: 0.4, share: 1.5 }),
  leather: () => laid('leather', P.hide(), 0.9, 0.9, { roughness: 0.72 }, { stain: 0.3 }),
  lacquer: () => laid('lacquer', P.hide(), 1.4, 0.35, { roughness: 0.5 }, { stain: 0.35 }),
  wax: () => laid('wax', P.tallow(), 0.7, 0.5, { roughness: 0.42 }, { stain: 0, share: 0.9, more: MELT }),
  paper: () => laid('paper', P.fibre(), 1.1, 0.5, { roughness: 1 }, { stain: 0.2, share: 0.75, more: THIN }),
  linen: () => laid('linen', P.linen(), 1.2, 0.5, { roughness: 1, side: T.DoubleSide }, { stain: 0.1, share: 0.7, more: both(VEIL, HUNG) }),
  // 0 to 1 over the whole picture: see SHEETS, SPINES and CASE in pictures.js
  sheet: () => laid('sheet', P.sheets(), 0, 0.35, { roughness: 1, alphaTest: 0.5, side: T.DoubleSide }, { stain: 0.12, share: 0.75, more: both(THIN, HUNG) }),
  spines: () => laid('spines', P.spines(), 0, 1.1, { roughness: 0.8 }, { lift: 1.8, stain: 0.3, share: 1.15 }),
  holes: () => laid('holes', P.holes(), 0, 1.2, { roughness: 0.9 }, { lift: 2.1, stain: 0.45, share: 1.15, more: CELLS(5, 5) }),
  drawers: () => laid('drawers', P.drawers(), 0, 1.2, { roughness: 0.75 }, { lift: 2.2, stain: 0.45, share: 1.15, more: CELLS(3, 4) }),
  ink: () => { const m = pbr({ roughness: 0.09, metalness: 0, envMapIntensity: 1.6 }, 'soft'); return make('ink', m, { stain: 0, share: 1.2 }); },
  // whatever gives light of its own: the ink is the light, 1 is white paper by day
  glow: () => { const m = new T.MeshStandardMaterial({ color: 0x080706, emissive: 0xffffff, vertexColors: true, roughness: 0.4 }); return make('glow', m, { share: 0, stain: 0, more: (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance*=vColor;'); } }); },
};
const kept = {};
export const material = (key) => (kept[key] ??= MAKE[key]());
export const KEYS = Object.keys(MAKE);

/* ---------- inks, linear ---------- */
export const INK = {
  walnut: [0.25, 0.146, 0.092], oak: [0.27, 0.165, 0.106], burl: [0.33, 0.2, 0.125], umber: [0.17, 0.103, 0.068], black: [0.035, 0.027, 0.024], recess: [0.045, 0.03, 0.023],
  plank: [0.32, 0.222, 0.155], deck: [0.27, 0.186, 0.13],
  ashlar: [0.235, 0.224, 0.206], stone: [0.255, 0.245, 0.225], pale: [0.36, 0.34, 0.305], flag: [0.33, 0.295, 0.245], dark: [0.1, 0.1, 0.104],
  iron: [0.15, 0.14, 0.13], steel: [0.27, 0.255, 0.235], brass: [0.66, 0.42, 0.16], bronze: [0.32, 0.195, 0.092], gilt: [0.86, 0.6, 0.27],
  paper: [0.56, 0.5, 0.4], cream: [0.5, 0.42, 0.295], leather: [0.17, 0.062, 0.042], oxblood: [0.12, 0.03, 0.028], print: [0.05, 0.035, 0.03],
  red: [0.42, 0.028, 0.022], cord: [0.2, 0.022, 0.02], seal: [0.46, 0.04, 0.03], tallow: [0.62, 0.52, 0.36], ink: [0.006, 0.007, 0.011],
  lime: [0.62, 0.585, 0.52], porcelain: [0.72, 0.71, 0.68], grate: [0.3, 0.27, 0.235], bone: [0.5, 0.46, 0.39], linen: [0.9, 0.89, 0.86], shadow: [0.26, 0.255, 0.25],
  flame: [5.5, 2.9, 0.95], coal: [3.2, 1.05, 0.25], pane: [0.34, 0.4, 0.5], gold: [2.6, 1.62, 0.5], one: [1, 1, 1], spine: [1.5, 1.42, 1.32],
};
const I = INK, H = palettes.archive;
// which colour of the grey model is made of what. A colour that stands here twice is the same thing in both lists
const LIST = [
  [H.stone, 'walnut', I.oak], [H.pale, 'walnut', I.burl], [H.marble, 'walnut', I.burl], [H.base, 'ashlar', I.ashlar], [H.shade, 'walnut', I.umber], [H.brass, 'brass', I.brass], [H.bronze, 'iron', I.iron], [H.iron, 'iron', I.iron], [H.gold, 'brass', I.gilt], [H.ink, 'ink', I.ink], [H.dark, 'iron', I.iron],
  ...H.tiles.map((t) => [t, 'plank', I.plank]), ...H.treads.map((t) => [t, 'walnut', I.oak]),
  [C.bone, 'lime', I.bone], [C.stone, 'stone', I.pale], [C.ash, 'stone', I.pale], [C.edge, 'stone', I.stone], [C.shale, 'ashlar', I.ashlar], [C.dark, 'iron', I.iron],
  [C.oak, 'walnut', I.walnut], [C.wood, 'walnut', I.oak], [C.burl, 'walnut', I.burl], [C.leather, 'leather', I.leather], [C.umber, 'walnut', I.umber], [C.recess, 'walnut', I.recess],
  [C.iron, 'iron', I.iron], [C.steel, 'iron', I.steel], [C.bronze, 'brass', I.bronze], [C.brass, 'brass', I.brass], [C.lightBrass, 'brass', I.gilt],
  [C.cream, 'paper', I.cream], [C.paper, 'paper', I.paper], [C.linen, 'lime', I.lime], [C.bleached, 'lime', I.porcelain], [C.pale, 'lime', I.bone],
  [C.print, 'leather', I.print], [C.black, 'leather', I.black], [C.ink, 'ink', I.ink], [C.red, 'lacquer', I.red], [C.cord, 'lacquer', I.cord], [C.wax, 'wax', I.seal],
  [C.coal, 'glow', I.coal], [C.flame, 'glow', I.flame], [C.window, 'glow', I.pane], [C.gold, 'glow', I.gold],
  // the bleached bay (see blank() in archive.js)
  [0xe7e1d5, 'lime', I.lime], [0xdedacf, 'lime', I.lime], [0xeae6db, 'lime', I.lime], [0x8c8982, 'lime', I.shadow], [0xc9c4b8, 'lime', I.bone], [0xe9e3d6, 'lime', I.lime], [0xdcd7c9, 'lime', I.porcelain], [0xb0a99d, 'lime', I.bone],
  [0x817d76, 'lime', I.shadow], [0x676667, 'lime', I.shadow], [0x74716f, 'lime', I.shadow], [0x5f5c57, 'lime', I.shadow], [0xe7dec9, 'lime', I.porcelain],
];
const byHex = new Map(LIST.map(([hex, key, ink]) => [hex, [key, ink]])), rgb = new T.Color();
export function coat(hex) {
  if (Array.isArray(hex)) return hex;
  let v = byHex.get(hex); if (v) return v;
  rgb.setHex(hex); const warm = rgb.r - rgb.b > 0.03; // a colour nobody listed: by its warmth, wood or stone
  v = [warm ? 'walnut' : 'stone', [rgb.r * 0.8, rgb.g * 0.8, rgb.b * 0.8]]; byHex.set(hex, v); return v;
}
