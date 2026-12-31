// What The Ivory Throne is made of: weathered limestone in courses, carved stone, slate, veined marble, worn flags, ivory plate, bronze, oak, torn
// velvet and snow. Each picture is worked out once (synth.js) and shared by all twelve levels. Colours come from the vertices, linear.
import { T, TAU, pbr } from '../../../gfx.js';
import { seeThrough } from '../../../props.js';
import { EVEN } from '../../../fxkit.js';
import { reflection } from '../../../polish.js';
import { own } from '../../stone.js';
import { glowing } from '../../choir/light.js';
import { at, bake, clamp, cloud, courses, mix, noise, step } from './synth.js';

const { abs, floor, max, min, sin, cos, hypot, pow } = Math;

/* ---------- colours, linear, as they multiply a picture that is nearly white ---------- */
export const INK = {
  wall: [0.4, 0.36, 0.305], pale: [0.58, 0.525, 0.44], carved: [0.46, 0.415, 0.35], worn: [0.34, 0.31, 0.265], slate: [0.16, 0.155, 0.15], deep: [0.05, 0.052, 0.06], marble: [0.8, 0.74, 0.63], ivory: [0.8, 0.71, 0.55],
  plate: [0.66, 0.585, 0.46], steel: [0.6, 0.62, 0.65], iron: [0.085, 0.083, 0.085], bronze: [0.32, 0.2, 0.1], brass: [0.6, 0.41, 0.18], gold: [0.86, 0.6, 0.25], oak: [0.2, 0.115, 0.066], hide: [0.1, 0.066, 0.046],
  velvet: [0.36, 0.024, 0.028], cape: [0.36, 0.31, 0.24], blood: [0.24, 0.016, 0.024], snow: [0.7, 0.74, 0.8], rock: [0.16, 0.165, 0.175], ember: [3.2, 1.15, 0.24], pane: [0.82, 0.92, 1.05], soot: [0.03, 0.028, 0.03], wax: [0.85, 0.76, 0.58],
};

/* ---------- the pictures ---------- */
// four metres of wall: blocks with worn edges, chips, damp under the joints and a little lichen
function ashlar() {
  const W = 1024, S = 4, big = cloud(W, 3, 11, 4), fine = cloud(W, 24, 23, 4, 0.65), run = cloud(W, 40, 31, 3, 0.5, 3), chip = cloud(W, 14, 47, 3), block = courses(W, S, [0.5, 0.42, 0.56, 0.47, 0.53, 0.45, 0.57, 0.5], [0.55, 1.25], 5), q = {};
  return bake(W, S, (x, y, o, i) => {
    block(x + (chip[i] - 0.5) * 7, y + (fine[i] - 0.5) * 7, q); const e = q.edge - 0.016 * step(0.6, 0.82, chip[i]) * step(0.05, 0, q.edge), joint = step(0.012, 0.0, e), round = step(0, 0.045, e), damp = step(0.52, 0.75, run[i]) * step(0, q.h, q.h - q.v + 0.1) * 0.8, tone = 0.72 + 0.2 * q.a + 0.26 * (big[i] - 0.5) + 0.3 * (fine[i] - 0.5) - 0.16 * damp + 0.05 * (1 - round), warm = 0.05 * (q.b - 0.5) + 0.05 * (big[i] - 0.5), lichen = step(0.62, 0.74, big[i] * 0.6 + fine[i] * 0.4) * 0.5;
    const k = mix(tone, 0.34, joint * 0.8); o[0] = k * (1 + warm) - lichen * 0.05; o[1] = k * 0.992; o[2] = k * (0.975 - warm) - lichen * 0.1; o[3] = mix(0.86, 0.96, joint) - 0.1 * damp; o[4] = 0.016 * round - 0.012 * joint + 0.012 * (fine[i] - 0.5) + 0.006 * q.a - 0.01 * step(0.66, 0.8, chip[i]);
  }, { bump: 1.15 });
}
// stone without joints, for mouldings and figures: pits, stains and hair cracks
function carved() {
  const W = 1024, big = cloud(W, 3, 61, 4), fine = cloud(W, 40, 67, 4, 0.7), web = cloud(W, 5, 71, 4), pit = noise(W, 128, 73);
  return bake(W, 2.6, (x, y, o, i) => { const crack = step(0.006, 0, abs(web[i] - 0.5)) * step(0.5, 0.62, big[i]), hole = step(0.86, 0.96, pit[i]), k = 0.8 + 0.42 * (big[i] - 0.5) + 0.3 * (fine[i] - 0.5) - 0.3 * crack - 0.16 * hole; o[0] = k * (1.01 + 0.05 * (big[i] - 0.5)); o[1] = k; o[2] = k * (0.975 - 0.05 * (big[i] - 0.5)); o[3] = 0.84 + 0.1 * (fine[i] - 0.5); o[4] = 0.009 * (fine[i] - 0.5) - 0.006 * crack - 0.005 * hole; });
}
// veins: where a warped cloud passes through its middle it is thin and dark
const vein = (v, w) => pow(max(0, 1 - abs(v - 0.5) / w), 2);
function marble() {
  const W = 1024, a = cloud(W, 3, 83, 5), b = cloud(W, 5, 89, 5), big = cloud(W, 2, 97, 3), fine = noise(W, 200, 101);
  return bake(W, 3.2, (x, y, o, i) => { const wx = (a[i] - 0.5) * 240, v = max(vein(at(b, W, x + wx, y + wx * 0.7), 0.022), 0.55 * vein(at(a, W, x * 2 + 300, y * 2 + wx), 0.02)), k = 0.9 + 0.2 * (big[i] - 0.5) + 0.05 * (fine[i] - 0.5) - 0.42 * v; o[0] = k; o[1] = k * 0.985 + 0.012 * v; o[2] = k * 0.95 + 0.04 * v; o[3] = 0.34 + 0.25 * (a[i] - 0.4); o[4] = 0.0012 * (fine[i] - 0.5) - 0.001 * v; }, { bump: 0.8 });
}
// Eight by eight squares of polished marble, white and black by turns. Each is cut from a stone of its own; some have cracked, some have lost a corner
export const TILE = 1.25, TILES = 8;
function chequer() {
  const W = 2048, n = TILES, D = W / n, S = TILE * n, a = cloud(W, 6, 131, 5), b = cloud(W, 9, 137, 5), big = cloud(W, 4, 139, 3), fine = cloud(W, 60, 149, 3, 0.7), own_ = noise(64, 8, 151), hash = (i, j, s) => { const v = sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - floor(v); };
  void own_;
  return bake(W, S, (x, y, o, i) => {
    const ti = floor(x / D), tj = floor(y / D), u = x - ti * D, v = y - tj * D, white = (ti + tj) % 2 === 0, h = hash(ti, tj, 1), g = hash(ti, tj, 2), r = hash(ti, tj, 3), X = x + h * 1700, Y = y + g * 1900, w = (at(a, W, X, Y) - 0.5) * 420, V = max(vein(at(b, W, X + w, Y + w * 0.8), 0.024), 0.5 * vein(at(a, W, X * 1.7, Y * 1.7 + w * 0.5), 0.022)), cloudy = at(big, W, X * 1.3, Y * 1.3);
    // the crack goes in at one side and out at another
    let crack = 0; if (r < 0.2) { const t = r * 5 * TAU, d = (u - D / 2) * cos(t) + (v - D / 2) * sin(t) + (a[i] - 0.5) * 200; crack = step(2.6, 0.6, abs(d)); } const cu = min(u, D - u), cv = min(v, D - v), chip = hash(ti, tj, 4 + (u > D / 2 ? 1 : 0) + (v > D / 2 ? 2 : 0)) < 0.13 ? step(6, 0, cu + cv - 22 - (fine[i] - 0.5) * 40) : 0, edge = min(cu, cv) + (fine[i] - 0.5) * 2.4, joint = step(2.6, 1.0, edge), worn = step(0.52, 0.7, big[i]);
    let k; if (white) { k = 0.7 + 0.1 * (h - 0.5) + 0.16 * (cloudy - 0.5) - 0.34 * V; o[0] = k; o[1] = k * 0.98; o[2] = k * (0.935 + 0.05 * V); } else { k = 0.12 + 0.04 * (h - 0.5) + 0.09 * (cloudy - 0.5) + 0.36 * V; o[0] = k * 0.96 + 0.03 * V; o[1] = k * 0.99; o[2] = k * 1.08 - 0.01 * V; }
    const dirt = 0.09 * step(9, 0, edge) + 0.1 * worn * fine[i]; for (let q = 0; q < 3; q++) { o[q] = mix(o[q], [0.36, 0.34, 0.31][q], dirt); o[q] = mix(o[q], [0.17, 0.155, 0.14][q], max(joint, crack * 0.85)); o[q] = mix(o[q], [0.3, 0.29, 0.27][q] * (0.8 + 0.5 * fine[i]), chip); }
    o[3] = min(0.95, 0.16 + 0.1 * cloudy + 0.24 * worn + 0.6 * max(joint, crack, chip)); o[4] = 0.003 * step(0, 5, edge) - 0.004 * joint - 0.003 * crack - 0.012 * chip * (0.6 + fine[i]) + 0.0006 * (fine[i] - 0.5);
  });
}
// Eight metres of flags, long walked on: no two alike, some broken across, their corners sunk
function flags() {
  const W = 2048, S = 8, big = cloud(W, 4, 163, 4), fine = cloud(W, 40, 167, 4, 0.65), warp = cloud(W, 12, 173, 3), web = cloud(W, 6, 179, 4), slab = courses(W, S, [0.95, 0.7, 1.15, 0.8, 1.05, 0.75, 0.9, 1.1, 0.7], [0.6, 1.7], 77), q = {};
  return bake(W, S, (x, y, o, i) => {
    slab(x + (warp[i] - 0.5) * 34, y + (warp[(i + 700) % warp.length] - 0.5) * 34, q); let e = q.edge; if (q.a < 0.36) { const t = q.b * 3.1, l = (q.u - q.w * (0.3 + 0.4 * q.b)) * cos(t) + (q.v - q.h / 2) * sin(t) + (web[i] - 0.5) * 0.5 + (warp[i] - 0.5) * 0.12; e = min(e, abs(l) * 0.8 + 0.008); } // broken across
    const joint = step(0.016, 0.004, e), round = step(0, 0.07, e), k0 = 0.66 + 0.15 * (q.b - 0.5) + 0.26 * (big[i] - 0.5) + 0.3 * (fine[i] - 0.5), k = mix(k0, 0.27, joint * 0.8) - 0.08 * (1 - round), warm = 0.045 * (q.a - 0.35) + 0.07 * (big[i] - 0.5);
    o[0] = k * (1.03 + warm); o[1] = k; o[2] = k * (0.94 - warm); o[3] = 0.62 + 0.3 * (fine[i] - 0.3) + 0.2 * joint; o[4] = 0.02 * round + 0.012 * (q.b - 0.5) * round - 0.012 * joint + 0.012 * (fine[i] - 0.5);
  });
}
function wood() { // its grain along u, a board every quarter of a metre
  const W = 1024, S = 2, g = cloud(W, 2, 191, 3, 0.75, 110), big = cloud(W, 3, 193, 3), knot = noise(W, 13, 197); return bake(W, S, (x, y, o, i) => { const b = floor((y / W) * 8), v = ((y / W) * 8 - b) * 0.25, e = min(v, 0.25 - v), t = at(g, W, x + b * 317, y), k = 0.62 + 0.75 * (t - 0.5) + 0.3 * (big[i] - 0.5) + 0.12 * sin(b * 7.3), gap = step(0.008, 0.002, e), n = step(0.9, 0.98, knot[i]); o[0] = mix(k, 0.12, gap) - 0.2 * n; o[1] = o[0] * 0.96; o[2] = o[0] * 0.9; o[3] = 0.72 + 0.2 * (t - 0.5); o[4] = 0.006 * (t - 0.5) + 0.006 * step(0, 0.02, e); });
}
function metal() { const W = 1024, big = cloud(W, 5, 211, 4), fine = cloud(W, 50, 223, 4, 0.7), dent = cloud(W, 12, 227, 2), scr = cloud(W, 90, 229, 2, 0.6, 14), sc2 = cloud(W, 12, 233, 2, 0.6, 120); return bake(W, 1.6, (x, y, o, i) => { const rub = step(0.6, 0.74, big[i]), dark = step(0.44, 0.28, big[i] * 0.6 + fine[i] * 0.4), k = 0.82 + 0.3 * (fine[i] - 0.5) + 0.12 * rub - 0.42 * dark - 0.1 * step(0.66, 0.76, scr[i]) - 0.1 * step(0.66, 0.76, sc2[i]); o[0] = k; o[1] = k * (1 + 0.02 * dark); o[2] = k * (0.98 + 0.05 * dark); o[3] = 0.36 + 0.4 * dark + 0.22 * (fine[i] - 0.5) - 0.1 * rub; o[4] = 0.003 * (dent[i] - 0.5) + 0.0016 * (fine[i] - 0.5) - 0.0008 * dark; }); }
function enamel() { const W = 1024, big = cloud(W, 5, 331, 4), fine = cloud(W, 50, 337, 4, 0.7), scr = cloud(W, 90, 347, 2, 0.6, 14), chip = cloud(W, 26, 349, 2); return bake(W, 1.2, (x, y, o, i) => { const c = step(0.8, 0.85, chip[i] * 0.7 + big[i] * 0.3), d = step(0.46, 0.3, big[i] * 0.55 + fine[i] * 0.45), k = 0.92 + 0.16 * (fine[i] - 0.5) + 0.1 * (big[i] - 0.5) - 0.26 * d - 0.1 * step(0.68, 0.76, scr[i]); o[0] = mix(k, 0.36, c); o[1] = mix(k * (0.985 - 0.03 * d), 0.31, c); o[2] = mix(k * (0.95 - 0.08 * d), 0.26, c); o[3] = 0.42 + 0.3 * d + 0.18 * (fine[i] - 0.5) - 0.1 * c; o[4] = 0.0016 * (fine[i] - 0.5) - 0.0014 * c - 0.0006 * d; }); }
function weave() { const W = 512, big = cloud(W, 4, 241, 4), pile = noise(W, 170, 251), fold = cloud(W, 6, 257, 3); return bake(W, 1.6, (x, y, o, i) => { const k = 0.74 + 0.6 * (big[i] - 0.5) + 0.34 * (pile[i] - 0.5) + 0.05 * sin(y * 1.57); o[0] = k; o[1] = k * 0.98; o[2] = k; o[3] = 0.93; o[4] = 0.0012 * pile[i] + 0.0016 * fold[i]; }); }
function snowfield() { const W = 512, big = cloud(W, 4, 263, 5), fine = noise(W, 256, 269); return bake(W, 5, (x, y, o, i) => { const k = 0.93 + 0.16 * (big[i] - 0.5) + 0.05 * (fine[i] - 0.5); o[0] = k * 0.985; o[1] = k * 0.995; o[2] = k * 1.02; o[3] = 0.78; o[4] = 0.09 * big[i] + 0.002 * fine[i]; }); }
function crags() { const W = 1024, a = cloud(W, 4, 271, 6, 0.55), b = cloud(W, 9, 277, 5, 0.6), s = cloud(W, 2, 281, 4, 0.6, 14); return bake(W, 14, (x, y, o, i) => { const r = 1 - abs(b[i] - 0.5) * 6, k = 0.62 + 0.6 * (a[i] - 0.5) + 0.3 * (s[i] - 0.5) - 0.12 * max(0, r); o[0] = k; o[1] = k * 0.99; o[2] = k * 0.985; o[3] = 0.92; o[4] = 0.5 * a[i] + 0.2 * s[i] - 0.06 * max(0, r); }); }

/* ---------- how they are put on ---------- */
const COVER = `float nz(vec2 p){ return texture2D(evenN,p).r; }
float bayer(){ return fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))); }\n`;
// Every surface: opens round the hero, takes the light of the small fires, and a larger pattern of damp, soot and snow lies over its own picture
export const open = (m, key, { share = 1, frost = 0, damp = 0, head = '', colour = '', rough = '', normal, light = '', floor: ground = false, packed = true } = {}) => {
  const before = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    before.call(m, s, r); seeThrough(s); s.vertexShader = s.vertexShader.replace('vTall=(modelMatrix*stands).y-hole.z;', ground ? 'vTall=-1.;' : 'vTall=(modelMatrix*stands).y-hole.z-.9;'); glowing(s, share);
    s.uniforms.evenN = EVEN; Object.assign(s.uniforms, reflection);
    s.vertexShader = 'varying vec3 vAt, vUp;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vAt=(modelMatrix*vec4(transformed,1.)).xyz; vUp=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader = 'varying vec3 vAt, vUp; uniform sampler2D evenN;\nfloat packedR=1., drift=0.;\n' + COVER + head + s.fragmentShader
      .replace('#include <map_fragment>', (packed ? 'vec4 pic=texture2D(map,vMapUv); packedR=pic.a; diffuseColor.rgb*=pic.rgb;\n' : '#include <map_fragment>\n'))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (damp ? `{ float n=nz(vAt.xz*.031+vAt.y*.017)*.6+nz(vAt.zx*.11+vAt.y*.07)*.4; diffuseColor.rgb*=mix(1.,mix(1.16,.66,smoothstep(.36,.66,n)),${damp.toFixed(2)}); }` : '')
        + (frost ? `{ float n=nz(vAt.xz*.045+.3)*.55+nz(vAt.xz*.19)*.3+nz(vAt.xz*.8)*.15; drift=smoothstep(.62,.93,vUp.y)*smoothstep(${(0.78 - frost).toFixed(3)},${(0.9 - frost).toFixed(3)},n); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.82,.88),drift); }` : '') + colour)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor*=packedR; roughnessFactor=mix(roughnessFactor,.8,drift);' + rough);
    if (normal) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', normal);
    if (light) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', light + '\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'ivory throne ' + key; m.name = 'Ivory ' + key; return own(m);
};
const laid = {}; export const pic = (key, f) => (laid[key] ??= f());
export const std = (p, kind = 'soft', o = {}) => pbr({ map: p.map, normalMap: p.normalMap, ...o }, kind);

// Two by two squares are picked from the sixteen in the picture by where they lie, so that a floor of any size never repeats. They meet along joints
const PICKED = `vec2 tuv, tdx, tdy;
void pickTile(vec2 uv){ tdx=dFdx(uv); tdy=dFdy(uv); vec2 b=floor(uv*4.), h=fract(sin(vec2(dot(b,vec2(12.9898,78.233)),dot(b,vec2(39.346,11.135))))*43758.5453); tuv=uv+floor(h*4.)*.25; }\n`;
// what the polished stone gives back: the bright sky ahead, and on the best picture the hall itself
export const POLISH = (much, base) => `{ vec3 E=normalize(vViewPosition), up=inverseTransformDirection(normal,viewMatrix), look=normalize(cameraPosition-vAt); up.xz*=1.3; up=normalize(up); vec3 to=reflect(-look,up); float away=1.-max(dot(up,look),0.), F=(${base.toFixed(3)}+${much.toFixed(2)}*away*away*away)*smoothstep(.75,.2,roughnessFactor)*(1.-drift);
  vec3 sky=mix(vec3(.42,.46,.52),vec3(.74,.79,.86),smoothstep(.15,.9,to.y)); float bars=smoothstep(.35,.65,nz(vAt.xz*.02+to.xz*.35)); sky*=.42+.9*bars;
  outgoingLight+=sky*F; }`;
export const MAKE = {
  wall: () => open(std(pic('ashlar', ashlar)), 'wall', { damp: 0.9, frost: 0.12 }),
  carved: () => open(std(pic('carved', carved)), 'carved', { damp: 0.6, frost: 0.1 }),
  figure: () => open(std(pic('carved', carved), 'soft', { roughness: 0.72 }), 'figure', { damp: 0.15, light: 'outgoingLight+=diffuseColor.rgb*vec3(.2,.19,.17);' }),
  slate: () => open(std(pic('carved', carved), 'soft', { roughness: 0.62 }), 'slate', { damp: 0.5, frost: 0.08 }),
  marble: () => open(std(pic('marble', marble)), 'marble', { damp: 0.25, light: POLISH(0.35, 0.02) }),
  wood: () => open(std(pic('wood', wood)), 'wood', { damp: 0.4 }),
  plate: () => open(std(pic('plate', enamel), 'soft', { metalness: 0.16, roughness: 1, envMapIntensity: 1.1 }), 'plate', { damp: 0.35 }),
  metal: () => open(std(pic('metal', metal), 'soft', { metalness: 0.8, roughness: 1.1, envMapIntensity: 1.3 }), 'metal', { damp: 0.4 }),
  cloth: () => open(std(pic('weave', weave), 'soft', { side: T.DoubleSide }), 'cloth', { damp: 0.35 }),
  snow: () => open(std(pic('snow', snowfield)), 'snow', { packed: true, light: 'outgoingLight+=diffuseColor.rgb*vec3(.05,.07,.1);' }),
  rock: () => open(std(pic('rock', crags)), 'rock', { colour: '{ float n=nz(vAt.xz*.02)*.6+nz(vAt.xz*.09+vAt.y*.02)*.4, s=smoothstep(.42,.72,vUp.y+(n-.5)*.9+(packedR-.9)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.51,.58)*(.7+.5*n),s*.85); drift=s; }' }),
  // the floors. vColor.r: how much of a border's shade lies on it, vColor.g: how much snow the wind has left here
  chequer: () => paved('chequer', pic('chequer', chequer), 0.8, { much: 0.7, base: 0.06, picked: true, tint: [0.66, 0.615, 0.55] }),
  grand: () => paved('grand', pic('chequer', chequer), 0.5, { much: 0.62, base: 0.05, picked: true, tint: [0.66, 0.615, 0.55] }),
  flags: () => paved('flags', pic('flags', flags), 0.62, { much: 0.4, base: 0.02, tint: [0.45, 0.43, 0.395], share: 1.35 }),
  black: () => paved('black', pic('black', () => blackMarble()), 1, { much: 0.7, base: 0.03, tint: [1, 1, 1] }),
  ring: () => paved('ring', pic('flags', flags), 0.75, { much: 0.2, base: 0.01, tint: [0.5, 0.45, 0.385], share: 1.2 }),
  // u across the cloth, 0 to 1, v along it in metres. vColor: r tone, g its width in metres, b how torn
  carpet: () => woven('carpet', CARPET), banner: () => woven('banner', BANNER),
  // glass in lead, with the pale day behind it: u, v in metres
  pane: () => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, side: T.DoubleSide }); m.defines.USE_UV = ''; return open(m, 'pane', { packed: false, share: 0.3, colour: PANE, light: 'outgoingLight=paneLight*.62+outgoingLight*.3;', head: 'vec3 paneLight=vec3(0.);\n' }); },
  ember: () => { const m = new T.MeshBasicMaterial({ vertexColors: true }); m.name = 'Ivory ember'; m.onBeforeCompile = (s) => { seeThrough(s); s.vertexShader = 'varying vec3 vViewPosition;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vViewPosition=-mvPosition.xyz;'); s.fragmentShader = 'varying vec3 vViewPosition;\n' + s.fragmentShader; }; m.customProgramCacheKey = () => 'ivory ember'; return own(m); },
  // a line of gold let into a floor
  inlaid: () => open(std(pic('metal', metal), 'soft', { metalness: 0.72, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 'inlaid', { floor: true, light: 'outgoingLight+=diffuseColor.rgb*.07;' }),
  // stone let into a floor
  inset: () => open(std(pic('marble', marble), 'soft', { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 'inset', { floor: true, damp: 0.5, light: POLISH(0.3, 0.02) }),
};
function blackMarble() { const W = 1024, a = cloud(W, 3, 293, 5), b = cloud(W, 5, 307, 5), fine = cloud(W, 40, 311, 3), slab = courses(W, 6, [2, 2, 2], [2, 2], 9), q = {}; return bake(W, 6, (x, y, o, i) => { slab(x, y, q); const X = x + q.a * 900, Y = y + q.b * 700, w = (at(a, W, X, Y) - 0.5) * 300, v = 0.5 * vein(at(a, W, X + w * 0.5, Y + w * 0.4), 0.012) + 0.22 * vein(at(b, W, X + w * 0.3, Y), 0.01), joint = step(0.012, 0.004, q.edge), k = 0.12 + 0.05 * (q.a - 0.5) + 0.07 * (a[i] - 0.5) + 0.4 * v; o[0] = mix(k, 0.05, joint); o[1] = mix(k * 0.99, 0.05, joint); o[2] = mix(k * 1.04, 0.05, joint); o[3] = 0.17 + 0.2 * fine[i] * (a[i] + 0.2) + 0.5 * joint; o[4] = -0.003 * joint + 0.0004 * fine[i]; }); }
function paved(key, p, scale, { much, base, tint = [1, 1, 1], share = 1, picked = false }) {
  const m = std(p, 'soft'), from = T.ShaderChunk.normal_fragment_maps; m.color.setRGB(...tint);
  open(m, key, { floor: true, share, head: picked ? PICKED : '',
    colour: `{ ${picked ? 'pickTile(vMapUv); vec4 pk=textureGrad(map,tuv,tdx,tdy); packedR=pk.a; diffuseColor.rgb=diffuse*pk.rgb; vec2 id=floor(vMapUv*' + TILES + '.); diffuseColor.rgb*=.8+.4*fract(sin(dot(id,vec2(41.3,17.7)))*4375.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.235,.22,.19),.24);' : 'diffuseColor.rgb=diffuse*pic.rgb;'}
      // stains wider than a man is tall, a path walked bright along the middle, dust and snow where the wind drops it
      float n=nz(vAt.xz*.021+.13)*.62+nz(vAt.xz*.083+.5)*.38, e=nz(vAt.xz*.33)*.6+nz(vAt.zx*.91)*.4; diffuseColor.rgb*=mix(1.08,.68,smoothstep(.36,.7,n)*.85); packedR=mix(packedR,min(1.,packedR+.42),smoothstep(.5,.66,n*.6+e*.4)); diffuseColor.rgb*=1.-.55*vColor.r;
      float s=smoothstep(.98,.6,n*.35+e*.35+(1.-vColor.g)*.62); drift=s*smoothstep(.02,.2,vColor.g); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.79,.86)*(.86+.24*e),drift*.94); }`,
    normal: (picked ? from.replace('texture2D(normalMap,vNormalMapUv)', 'textureGrad(normalMap,tuv,tdx,tdy)') : from) + '\n normal=normalize(mix(normal,nonPerturbedNormal,drift*.8));', light: POLISH(much, base) });
  // the same picture, cut into larger stones
  const before = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { before.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vMapUv*=${scale.toFixed(3)}; vNormalMapUv*=${scale.toFixed(3)};`); }; return m;
}
// lines of thread, laid on by distance: gold along both sides, a running scroll, and a sun every few metres
const THREAD = `float line_(float d,float w){ return smoothstep(w,w*.45,abs(d)); }
float suns(vec2 p,float r){ float l=length(p), a=atan(p.y,p.x), ray=r*(.72+.28*cos(a*8.))*.98; return max(max(line_(l-r*.34,r*.05),line_(l-r*.22,r*.03)),smoothstep(.02,0.,l-ray)*smoothstep(r*.38,r*.44,l)*step(.35,abs(sin(a*8.)))); }\n`;
const CARPET = `float W=vColor.g*10., x=(vUv.x-.5)*W, side=W*.5-abs(x), y=vUv.y, torn=vColor.b, n=nz(vec2(x,y)*.13+vAt.xz*.02)*.55+nz(vec2(x,y)*.47)*.3+nz(vec2(x,y)*1.7)*.15, rag=side-torn*(max(0.,n-.45)*.7+2.1*smoothstep(.6,.78,nz(vec2(y*.09+.3,sign(x)*.37+.2))*.75+n*.25))-.03; if(rag<0.) discard;
  float hole=smoothstep(.215,.2,nz(vec2(x,y)*.16+.37)*.8+nz(vec2(x,y)*1.1)*.2); if(hole*torn>.5) discard;
  float per=floor(y/16.), motif=suns(vec2(x,y-per*16.-8.),1.05), s=y*2.6, scroll=line_(side-.46-.1*sin(s*2.),.035)+line_(side-.46+.1*sin(s*2.),.035), gold=max(max(line_(side-.17,.045),line_(side-.24,.02)),max(line_(side-.72,.035),max(scroll*.8,motif))); gold*=smoothstep(.3,.6,n+.12)*(.55+.6*nz(vec2(x,y)*2.3));
  pic.rgb=mix(vec3(.72),pic.rgb,.4); float fade=smoothstep(.42,.7,nz(vAt.xz*.05+.3)*.7+n*.3); diffuseColor.rgb=mix(vec3(.225,.027,.026),vec3(.2,.062,.05),fade*.7)*pic.rgb*vColor.r*(.6+.8*n); float wear=smoothstep(.5,.68,nz(vec2(x*.12,y*.05)+.71)*.6+n*.4); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.05,.045)*pic.rgb,wear*.55); diffuseColor.rgb*=1.-.45*smoothstep(.09,0.,rag); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.3,.1)*pic.rgb,gold*.8); packedR=mix(.95,.6,gold*.7);`;
// u across, v down from the bar, in metres; the longer it has hung the more is gone from its foot
const BANNER = `float W=vColor.g*10., x=(vUv.x-.5)*W, side=W*.5-abs(x), y=vUv.y, H=vColor.b*20., n=nz(vec2(x,y)*.17+vAt.xz*.31)*.6+nz(vec2(x,y)*.8)*.4, tail=H-y-abs(x)*.35/W-H*.42*max(0.,nz(vec2(x*.38/W+vAt.x*.07,.5+vAt.z*.05))-.25)-.5*n; if(tail<0.||side<.16*(n-.3)*step(H*.3,y)) discard; if(nz(vec2(x,y)*.33+vAt.zx*.11)<.27&&y>H*.35) discard;
  float gold=max(max(line_(side-.13,.05),line_(side-.24,.02)),max(suns(vec2(x,y-H*.36),W*.33),line_(y-.18,.04))); gold*=smoothstep(.24,.5,n+.1);
  diffuseColor.rgb=vec3(.3,.014,.02)*pic.rgb*vColor.r*(.55+.95*n); diffuseColor.rgb*=1.-.4*smoothstep(H*.5,H,y); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.38,.12)*pic.rgb,gold*.85); packedR=mix(.95,.55,gold*.6);`;
function woven(key, code) { const m = std(pic('weave', weave), 'soft', { side: T.DoubleSide }); m.defines.USE_UV = ''; if (key === 'carpet') { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; } return open(m, key, { floor: key === 'carpet', head: THREAD, colour: `{ ${code} }`, light: key === 'banner' ? 'outgoingLight+=diffuseColor.rgb*vec3(.12,.11,.1);' : '' }); }
const PANE = `{ vec2 p=vUv; vec2 g=vec2(p.x+p.y*.62,p.x-p.y*.62)*1.5, f=abs(fract(g)-.5), id=floor(g); float wide=max(fwidth(g.x),fwidth(g.y)), lead=mix(smoothstep(.455-wide,.455+wide,max(f.x,f.y)),.17,smoothstep(.35,.8,wide)), h=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5), n=nz(p*.06+vAt.xz*.01)*.6+nz(p*.31)*.4; vec3 day=mix(vec3(.38,.46,.56),vec3(.95,1.02,1.08),smoothstep(.3,.75,n*.75+h*.25)); day*=.75+.3*smoothstep(0.,9.,p.y); if(h>.95) day*=mix(.45,1.,smoothstep(.2,.6,wide)); paneLight=mix(day,vec3(.012),lead)*vColor; diffuseColor.rgb=mix(vec3(.2,.24,.28),vec3(.03),lead); }`;

// the pictures, for whoever builds with the same stone
export const PICTURES = { ashlar, carved, marble, flags, wood, metal, enamel, weave, rock: crags };
const made = {};
export const material = (key) => (made[key] ??= MAKE[key]());
void hypot; void clamp;
