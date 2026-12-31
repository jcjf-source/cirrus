// Candles against the dark: every flame of the level lights what stands near it, the nearest give real light, and the ink shows them again.
import { T } from '../../../gfx.js';
import { wicks } from '../../../firelight.js';
import { halos } from '../../../gothic.js';
import { layGlow, fireField } from '../../choir/light.js';
import { VEIL, GONE } from './veil.js';
import { SHUT } from './materials.js';
import { WATER, INK_LOOK } from './ink.js';
import { NOISE } from '../../../fxkit.js';

const { min, max, abs, sqrt, hypot } = Math;
// The sky has the colour of the fog: the eye sees 420 m, and where the far wall ends there must be nothing else to see.
// The dark of the hall: a dim cool light from above, blue-black where it ends. The last level is bleached and cold.
const DARK = { sky: [0x3b4244, 0x3b4244, 0x3b4244], fog: 0x3b4244, mist: 26, orb: { dir: [0, -1, 0.1], size: 0.01 }, sea: 0x05070a, sun: 0xd6d2c8, hemi: [0xa09d98, 0x625c55], light: { dir: [-14, 30, -9], sun: 4.4, sky: 4.6 }, mote: [0x4a4234, 0x6e6450], cloud: [0x3c4548, 0x3a4346, 0x384144] };
const COLD = { pale: true, sky: [0x666e77, 0x666e77, 0x666e77], fog: 0x666e77, mist: 30, orb: { dir: [0, -1, 0.1], size: 0.01 }, sea: 0x05070a, sun: 0xeef1f4, hemi: [0xd2d8de, 0xaaa69e], light: { dir: [-14, 30, -9], sun: 2.1, sky: 2.0 }, mote: [0x5c5e60, 0x787b7e], cloud: [0x687079, 0x666e77, 0x646c75] };
export const lightOf = (folder, own) => (base) => { const L = { ...(folder === 'behind-the-veil' ? COLD : DARK), ...own }; return { ...base, ...L, light: { ...base.light, ...L.light }, grade: { ...base.grade, ...L.grade } }; };
export const toneOf = (folder) => (folder === 'behind-the-veil' ? { expo: 1, sat: 0.82, glow: 0.06, low: [0.95, 0.99, 1.06], high: [1.01, 1.0, 0.97] } : { expo: 1, sat: 0.92, glow: 0.085, ...(folder === 'the-margins' ? { low: [0.97, 1.0, 1.04], high: [1.03, 1.03, 0.98] } : { low: [0.995, 1.03, 1.015], high: [1.065, 1.05, 0.945] }), con: 1.08, air: 0.4 }); // old gold, not rose; the Margins are cooler

// A flame and its halo go out where the thing they burn on is seen through: on the same narrow fringe as the stone (make in materials.js),
// or with the piece it stands on (veil.js). Far off they go out before the haze closes, or one would shine out where a case is left out
function leaving(mesh, flames, name) {
  const m = mesh.material; mesh.geometry.setAttribute('stand', new T.InstancedBufferAttribute(new Float32Array(flames.flatMap((f) => f[8] ?? f.slice(0, 3))), 3));
  mesh.geometry.setAttribute('whole', new T.InstancedBufferAttribute(new Float32Array(flames.map((f) => f[9] ?? 0)), 1)); m.uniforms.veil = VEIL; m.uniforms.shut = SHUT;
  m.vertexShader = 'attribute vec3 stand; attribute float whole; uniform float shut;\n' + GONE + m.vertexShader.replace('opening(at.xyz)', '((whole>.5?1.-gone(whole):1.-smoothstep(.12,.5,1.-opening(stand)))*(1.-shut*smoothstep(250.,315.,distance(stand,cameraPosition))))'); mesh.name = name; return mesh;
}
export function lightUp(c) {
  const { w, flames } = c; if (!flames.length) return; const near = flames.filter((f) => f[6] !== 'surrounds'), fires = [], groups = [], round = [];
  for (const [x, y, z, size, weight, floor, layer] of flames) { round.push([x, y + size * 0.3, z, size * (layer === 'surrounds' ? 4 : weight > 0.5 ? 2.5 : 1.6), 0xffab60]); if (weight && layer !== 'surrounds') fires.push([x, y, z, 0.27 * weight * (0.6 + size), 6.5]); }
  // where many burn close together each gives less, or a small vault with two watchfires is as bright as day
  const full = fires.map((f) => { let s = 0; for (const g of fires) if (abs(g[0] - f[0]) < 8 && abs(g[2] - f[2]) < 8) s += g[3] * max(0, 1 - hypot(g[0] - f[0], g[2] - f[2]) / 8); return s; }); fires.forEach((f, i) => (f[3] *= min(1, 1.5 / full[i]) ** 0.75));
  for (const f of near) { if (!f[4] || f[7]) continue; // f[7]: down by the ink, no real light
    const g = groups.find((q) => q.floor === f[5] && hypot(q.x / q.k - f[0], q.z / q.k - f[2]) < 3.2); if (g) { g.x += f[0] * f[4]; g.z += f[2] * f[4]; g.y = max(g.y, f[1]); g.k += f[4]; } else groups.push({ x: f[0] * f[4], y: f[1], z: f[2] * f[4], k: f[4], floor: f[5] }); }
  for (const g of groups) g.s = min(1.5, 0.34 + 0.2 * sqrt(g.k) * 1.3);
  for (const g of groups) { const all = groups.reduce((t, q) => t + (q.floor === g.floor ? q.s * max(0, 1 - hypot(q.x / q.k - g.x / g.k, q.z / q.k - g.z / g.k) / 13) : 0), 0), s = g.s * min(1, 1.7 / all) ** 0.8; w.lamps.push([g.x / g.k, g.y + 0.3, g.z / g.k, s, g.floor, 0xffcc9a, 3.2 + 2.6 * s]); }
  const span = max(...[0, 2].map((i) => max(...fires.map((f) => f[i])) - min(...fires.map((f) => f[i])))) + 16; layGlow(w, { ruby: [], fire: fires, cell: max(0.5, span / 1020) });
  w.g.add(leaving(wicks(flames.map((f) => [f[0], f[1], f[2], f[3]]), w.time, true), flames, 'Archive flames'), leaving(halos(round, w.time, true), flames, 'Archive halos'));
}

// Black ink. It is a mirror for the flames and for nothing else: the way the eye goes on from the ink is followed up to the heights candles
// stand at, and the picture of all the fires is read there: see ink.js, which the gratings share.
export function inkSea(c) {
  const { w } = c, P = w.lay.P, lo = [min(...P.map((p) => p.x - p.bound)), min(...P.map((p) => p.z - p.bound))], hi = [max(...P.map((p) => p.x + p.bound)), max(...P.map((p) => p.z + p.bound))], fog = w.fog;
  const m = new T.ShaderMaterial({
    uniforms: { ...fireField(), t: w.time, grain: NOISE, haze: { value: fog.color }, reach: { value: new T.Vector2(fog.near, fog.far) }, dusk: { value: new T.Color(w.pal.sky[1]) } },
    vertexShader: 'varying vec3 P; void main(){ P=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }',
    fragmentShader: `uniform sampler2D fireGlow, grain; uniform vec4 fireGlowBox; uniform float t; uniform vec3 haze, dusk; uniform vec2 reach; varying vec3 P;
      ${INK_LOOK}
      void main(){ float d=distance(cameraPosition,P); vec3 col=mix(inkLook(P,(P-cameraPosition)/d,d,t),haze,smoothstep(reach.x,reach.y,d)); gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(hi[0] - lo[0] + 520, hi[1] - lo[1] + 520), m); mesh.rotation.x = -Math.PI / 2; mesh.position.set((lo[0] + hi[0]) / 2, WATER, (lo[1] + hi[1]) / 2); mesh.name = 'Black ink'; mesh.userData.layer = 'water'; w.g.add(mesh);
  return m;
}
