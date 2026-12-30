// The light of every small flame in a realm, laid out from above in one small picture.
// Each spot in it knows how much candlelight falls there and where it comes from, so
// stone, wax and bronze can be lit by all of the flames beside them for a single look-up.
import { T } from './gfx.js';

// Metres. Where he walks the light is gone three steps from its flame. The walls that
// stand out over the drop take a second, wider and weaker one, as nobody fights there.
const NEAR = [0.5, 3.1], WIDE = [1, 8.5];
const blank = new T.DataTexture(new Uint16Array(4), 1, 1, T.RGBAFormat, T.HalfFloatType);
blank.needsUpdate = true;
const maps = [NEAR, WIDE].map(([cell, reach]) => ({ cell, reach, field: { value: blank }, box: { value: new T.Vector4(0, 0, 0, 0) } }));

// How much less of it wax takes than stone does (it has enough of its own), near and far, how much duller it is
// without, and how much darker things are close to the eye. The painted halls stand full of wax and have a dark foreground.
const wax = { value: new T.Vector4(0.45, 0.75, 0, 0) };
// flames: [x, y, z, size]
export function layCandlelight(w, flames) {
  wax.value.set(...(w.hall ? [0.86, 0.95, 0.3, 0.45] : [0.45, 0.75, 0, 0]));
  const share = w.pal?.candles ?? [1, 1], reach = w.pal?.reach; // how strong the light of the candles is in this place, close by and further out, and how far it goes
  if (flames?.length) maps.forEach((m, i) => lay(w, share[i] === 1 ? flames : flames.map(([x, y, z, s]) => [x, y, z, s * share[i]]), reach ? { ...m, reach: reach[i] } : m));
}
function lay(w, flames, { cell: CELL, reach: REACH, field, box }) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, , z] of flames) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  x0 -= REACH + 1; z0 -= REACH + 1;
  const W = Math.ceil((x1 + REACH + 1 - x0) / CELL), H = Math.ceil((z1 + REACH + 1 - z0) / CELL);
  const sum = new Float32Array(W * H * 4), k = Math.ceil(REACH / CELL);
  for (const [x, y, z, size] of flames) {
    const I = Math.floor((x - x0) / CELL), J = Math.floor((z - z0) / CELL);
    for (let j = Math.max(0, J - k); j <= Math.min(H - 1, J + k); j++) for (let i = Math.max(0, I - k); i <= Math.min(W - 1, I + k); i++) {
      const dx = x - (x0 + (i + 0.5) * CELL), dz = z - (z0 + (j + 0.5) * CELL), f = 1 - (dx * dx + dz * dz) / (REACH * REACH);
      if (f <= 0) continue;
      const a = size * f * f * f, o = (j * W + i) * 4;
      sum[o] += dx * a; sum[o + 1] += dz * a; sum[o + 2] += a; sum[o + 3] += y * a;
    }
  }
  const tex = new T.DataTexture(Uint16Array.from(sum, T.DataUtils.toHalfFloat), W, H, T.RGBAFormat, T.HalfFloatType);
  tex.magFilter = tex.minFilter = T.LinearFilter;
  tex.needsUpdate = true;
  field.value = tex;
  box.value.set(x0, z0, 1 / (W * CELL), 1 / (H * CELL));
  w.g.addEventListener('removed', () => { if (field.value === tex) field.value = blank; tex.dispose(); });
}

// Called from a material's onBeforeCompile. `share`: how strongly it takes the light.
// wide: what the scenery takes of the wider light, if any.
export function candlelit(s, share = 1, hue = [1.9, 1.02, .4], wide = 0) {
  s.uniforms.candleField = maps[0].field;
  s.uniforms.candleBox = maps[0].box;
  s.uniforms.candleWax = wax;
  if (wide) {
    s.uniforms.candleWide = maps[1].field;
    s.uniforms.candleWideBox = maps[1].box;
  }
  s.vertexShader = 'varying vec3 vCandle;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    { vec4 cw = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        cw = instanceMatrix * cw;
      #endif
      vCandle = (modelMatrix * cw).xyz; }`);
  s.fragmentShader = 'varying vec3 vCandle; uniform sampler2D candleField; uniform vec4 candleBox; uniform vec4 candleWax;\n' + (wide ? 'uniform sampler2D candleWide; uniform vec4 candleWideBox;\n' : '') + s.fragmentShader.replace('#include <opaque_fragment>', `
    outgoingLight *= 1. - candleWax.z * smoothstep(.42, .75, diffuseColor.g) * vec3(1., 1., .74);
    outgoingLight *= 1. - candleWax.w * (1. - smoothstep(7., 26., vViewPosition.z));
    // Set wax is glossy and lets light through where it is thin. Only in the painted halls
    float waxen = min(candleWax.z * 3.3, 1.) * smoothstep(.4, .64, diffuseColor.g);
    vec3 waxEye = normalize(vViewPosition), waxUp = normalize((viewMatrix * vec4(.25, 1., .35, 0.)).xyz);
    float waxRim = pow(1. - clamp(dot(normal, waxEye), 0., 1.), 3.);
    outgoingLight += waxen * (vec3(.05, .055, .062) * waxRim + vec3(.16, .165, .17) * pow(max(0., dot(normal, normalize(waxUp + waxEye))), 28.));
    { vec4 cf = texture2D(candleField, (vCandle.xz - candleBox.xy) * candleBox.zw);
      if (cf.z > .002) {
        vec3 to = vec3(cf.x, cf.w - vCandle.y * cf.z, cf.y) / cf.z;
        float up = to.y / (to.y > 0. ? 1.9 : 2.7); // it climbs a wall further than it falls
        float facing = max(0., dot(normal, normalize((viewMatrix * vec4(to.x, to.y * .6, to.z, 0.)).xyz + vec3(1e-4))));
        float much = cf.z / (1. + .55 * cf.z) * exp(-up * up) * (.24 + .76 * facing);
        outgoingLight += diffuseColor.rgb * vec3(${hue.map(v => v.toFixed(2))}) * (much * ${share.toFixed(2)} * (1. - candleWax.x * smoothstep(.35, .8, diffuseColor.g)));
        outgoingLight += waxen * vec3(1., .66, .34) * min(cf.z, 1.) * exp(-up * up) * (.5 * pow(max(0., dot(normal, normalize(normalize((viewMatrix * vec4(to, 0.)).xyz + vec3(1e-4)) + waxEye))), 22.) + .1 * waxRim);
        // a candle glows amber through its own wax for a hand or two below the flame. Only in the painted halls
        float amber = min(candleWax.z * 3.3, 1.) * smoothstep(.34, .6, diffuseColor.g) * min(cf.z * 7., 1.) * exp(-to.y * to.y * 2.5);
        outgoingLight = outgoingLight * mix(vec3(1.), vec3(1.1, .78, .47), amber) + vec3(.3, .1, .012) * amber;
      }
      ${wide ? `cf = texture2D(candleWide, (vCandle.xz - candleWideBox.xy) * candleWideBox.zw);
      if (cf.z > .002) {
        vec3 to = vec3(cf.x, cf.w - vCandle.y * cf.z, cf.y) / cf.z;
        float up = to.y / (to.y > 0. ? 3.4 : 5.);
        float facing = max(0., dot(normal, normalize((viewMatrix * vec4(to, 0.)).xyz + vec3(1e-4))));
        outgoingLight += diffuseColor.rgb * vec3(1.6, 1.02, .58) * (cf.z / (1.2 + cf.z) * exp(-up * up) * (.12 + .88 * facing) * ${wide.toFixed(2)} * (1. - candleWax.y * smoothstep(.35, .8, diffuseColor.g)));
      }` : ''} }
    #include <opaque_fragment>`);
}
