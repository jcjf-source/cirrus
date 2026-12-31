// The light of the ruby windows and of the small fires, laid out from above in two small pictures (compare js/candle_field.js). Stone, oak and
// silver look up how much of either falls on them and from where, so every window lights the floor in front of it at the price of one look-up.
import { T } from '../../gfx.js';

const { max, min, ceil, floor } = Math;
const blank = new T.DataTexture(new Uint16Array(4), 1, 1, T.RGBAFormat, T.HalfFloatType); blank.needsUpdate = true;
const field = () => ({ map: { value: blank }, box: { value: new T.Vector4(0, 0, 0, 0) } }), RUBY = field(), FIRE = field(), POOL = field();

// For a surface that mirrors the fires, as ink does
export const fireField = () => ({ fireGlow: FIRE.map, fireGlowBox: FIRE.box });

// L: [x, y, z, how strong, how far]
function lay(w, L, o, cell) {
  if (!L.length) { o.map.value = blank; o.box.value.set(0, 0, 0, 0); return; }
  const far = max(...L.map((l) => l[4])) + cell, x0 = min(...L.map((l) => l[0])) - far, z0 = min(...L.map((l) => l[2])) - far, W = min(1024, ceil((max(...L.map((l) => l[0])) + far - x0) / cell)), H = min(1024, ceil((max(...L.map((l) => l[2])) + far - z0) / cell)), sum = new Float32Array(W * H * 4);
  for (const [x, y, z, power, reach] of L) { const k = ceil(reach / cell), I = floor((x - x0) / cell), J = floor((z - z0) / cell); for (let j = max(0, J - k); j <= min(H - 1, J + k); j++) for (let i = max(0, I - k); i <= min(W - 1, I + k); i++) { const dx = x - (x0 + (i + 0.5) * cell), dz = z - (z0 + (j + 0.5) * cell), f = 1 - (dx * dx + dz * dz) / (reach * reach); if (f <= 0) continue; const a = power * f * f, q = (j * W + i) * 4; sum[q] += dx * a; sum[q + 1] += dz * a; sum[q + 2] += a; sum[q + 3] += y * a; } }
  const t = new T.DataTexture(Uint16Array.from(sum, T.DataUtils.toHalfFloat), W, H, T.RGBAFormat, T.HalfFloatType); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; o.map.value = t; o.box.value.set(x0, z0, 1 / (W * cell), 1 / (H * cell));
  w.g.addEventListener('removed', () => { if (o.map.value === t) { o.map.value = blank; o.box.value.set(0, 0, 0, 0); } t.dispose(); });
}
// pool: the sky's own light on the middle of a floor, so that its edges stay dark
export function layGlow(w, { ruby, fire, pool = [], cell = 0.5 }) { lay(w, ruby, RUBY, 1); lay(w, fire, FIRE, cell); lay(w, pool, POOL, 2); }

const part = (name, hue, climb, back, gloss = '.09') => `{ vec4 cf=texture2D(${name},(vGlow.xz-${name}Box.xy)*${name}Box.zw);
  if(cf.z>.002){ vec3 to=vec3(cf.x,cf.w-vGlow.y*cf.z,cf.y)/cf.z; float up=to.y/${climb}, facing=max(0.,dot(normal,normalize((viewMatrix*vec4(to,0.)).xyz+vec3(1e-4))));
    float much=cf.z/(1.+.4*cf.z)*exp(-up*up); vec3 hue=${hue};
    outgoingLight+=diffuseColor.rgb*hue*(much*(${back}+(1.-${back})*facing)*(1.-.45*metalnessFactor))*SHARE;
    vec3 half_=normalize(normalize((viewMatrix*vec4(to,0.)).xyz+vec3(1e-4))+normalize(vViewPosition)); float shine=exp2(mix(8.,3.,roughnessFactor));
    outgoingLight+=mix(vec3(.05),diffuseColor.rgb,metalnessFactor)*hue*much*(shine*${gloss})*pow(max(0.,dot(normal,half_)),shine)*SHARE; } }`;
// Called from a material's onBeforeCompile
export function glowing(s, share = 1, pool = false) {
  if (!share) return; Object.assign(s.uniforms, { rubyGlow: RUBY.map, rubyGlowBox: RUBY.box, fireGlow: FIRE.map, fireGlowBox: FIRE.box, ...(pool && { poolGlow: POOL.map, poolGlowBox: POOL.box }) });
  s.vertexShader = 'varying vec3 vGlow;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    { vec4 gw=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        gw=instanceMatrix*gw;
      #endif
      vGlow=(modelMatrix*gw).xyz; }`);
  s.fragmentShader = 'varying vec3 vGlow; uniform sampler2D rubyGlow, fireGlow; uniform vec4 rubyGlowBox, fireGlowBox;' + (pool ? 'uniform sampler2D poolGlow; uniform vec4 poolGlowBox;' : '') + '\n#define SHARE ' + share.toFixed(2) + '\n' + s.fragmentShader.replace('#include <opaque_fragment>', part('rubyGlow', 'vec3(1.75,.25,.25)', '11.', '.16') + part('fireGlow', 'vec3(2.5,1.25,.46)', '3.2', '.2') + (pool ? part('poolGlow', 'mix(vec3(.88,.93,1.),vec3(1.72,1.26,.8),smoothstep(.55,1.15,cf.z))', '40.', '.5', '.012') : '') + '\n#include <opaque_fragment>');
}
