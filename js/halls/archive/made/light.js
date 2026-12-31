// Candles against the dark: every flame of the level lights what stands near it, the nearest give real light, and the ink shows them again.
import { T } from '../../../gfx.js';
import { wicks } from '../../../firelight.js';
import { layGlow, fireField } from '../../choir/light.js';
import { NOISE } from '../../../fxkit.js';
import { WATER } from './ground.js';

const { min, max, sqrt, hypot } = Math;
// The dark of the hall: a dim cool light from above, blue-black where it ends. The last level is bleached and cold.
const DARK = { sky: [0x0a0d12, 0x232a31, 0x141a20], fog: 0x20272e, mist: 26, sea: 0x05070a, sun: 0xd6d2c8, hemi: [0x8e9298, 0x4a3b2e], light: { dir: [-14, 30, -9], sun: 2.5, sky: 0.95 }, mote: [0x8a7a5c, 0xc4b08a], cloud: [0x1c2228, 0x12161b, 0x0a0d11] };
const COLD = { sky: [0x39424c, 0x828a92, 0x5d666f], fog: 0x767e87, mist: 30, sea: 0x05070a, sun: 0xeef1f4, hemi: [0xc2cad2, 0x8a8780], light: { dir: [-14, 30, -9], sun: 2.7, sky: 1.05 }, mote: [0xb8bcc0, 0xe8ecf0], cloud: [0x79818a, 0x555e67, 0x3a434d] };
export const lightOf = (folder, own) => (base) => { const L = { ...(folder === 'behind-the-veil' ? COLD : DARK), ...own }; return { ...base, ...L, light: { ...base.light, ...L.light }, grade: { ...base.grade, ...L.grade } }; };
export const toneOf = (folder) => (folder === 'behind-the-veil' ? { expo: 1, sat: 0.82, glow: 0.06, low: [0.95, 0.99, 1.06], high: [1.01, 1.0, 0.97] } : { expo: 1, sat: 0.92, glow: 0.085, low: [0.94, 0.99, 1.07], high: [1.04, 1.0, 0.93], con: 1.08 });

export function lightUp(c) {
  const { w, flames } = c; if (!flames.length) return; const near = flames.filter((f) => f[6] !== 'surrounds'), fires = [], groups = [];
  for (const [x, y, z, size, weight, floor, layer] of flames) { w.halos.push([x, y + size * 0.3, z, size * (layer === 'surrounds' ? 4 : 3), 0xff9c48]); if (weight && layer !== 'surrounds') fires.push([x, y, z, 0.34 * weight * (0.6 + size), 6.5]); }
  for (const f of near) { if (!f[4]) continue; const g = groups.find((q) => q.floor === f[5] && hypot(q.x / q.k - f[0], q.z / q.k - f[2]) < 3.2); if (g) { g.x += f[0] * f[4]; g.z += f[2] * f[4]; g.y = max(g.y, f[1]); g.k += f[4]; } else groups.push({ x: f[0] * f[4], y: f[1], z: f[2] * f[4], k: f[4], floor: f[5] }); }
  for (const g of groups) { const s = min(1.5, 0.34 + 0.2 * sqrt(g.k) * 1.3); w.lamps.push([g.x / g.k, g.y + 0.3, g.z / g.k, s, g.floor, 0xffae5e, 3.2 + 2.6 * s]); }
  const span = max(...[0, 2].map((i) => max(...fires.map((f) => f[i])) - min(...fires.map((f) => f[i])))) + 16; layGlow(w, { ruby: [], fire: fires, cell: max(0.5, span / 1020) });
  const m = wicks(flames.map((f) => [f[0], f[1], f[2], f[3]]), w.time, true); m.name = 'Archive flames'; w.g.add(m);
}

// Black ink. It is a mirror for the flames and for nothing else: the way the eye goes on from the ink is followed up to the heights candles
// stand at, and the picture of all the fires (choir/light.js) is read there.
export function inkSea(c) {
  const { w } = c, P = w.lay.P, lo = [min(...P.map((p) => p.x - p.bound)), min(...P.map((p) => p.z - p.bound))], hi = [max(...P.map((p) => p.x + p.bound)), max(...P.map((p) => p.z + p.bound))], fog = w.fog;
  const m = new T.ShaderMaterial({
    uniforms: { ...fireField(), t: w.time, grain: NOISE, haze: { value: fog.color }, reach: { value: new T.Vector2(fog.near, fog.far) }, dusk: { value: new T.Color(w.pal.sky[1]) } },
    vertexShader: 'varying vec3 P; void main(){ P=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }',
    fragmentShader: `uniform sampler2D fireGlow, grain; uniform vec4 fireGlowBox; uniform float t; uniform vec3 haze, dusk; uniform vec2 reach; varying vec3 P;
      vec3 seen(vec3 p, vec3 r, float h){ vec2 q=p.xz+r.xz*(h/r.y); vec4 f=texture2D(fireGlow,(q-fireGlowBox.xy)*fireGlowBox.zw); if(f.z<.01) return vec3(0.); float y=f.w/f.z-p.y, k=smoothstep(.12,1.5,f.z); return vec3(1.,.47,.15)*k*k*exp(-pow((y-h)/2.6,2.)); }
      void main(){
        float d=distance(cameraPosition,P); vec3 e=(P-cameraPosition)/d; float calm=1./(1.+d*.018);
        vec2 p=P.xz, a=texture2D(grain,p*.043+vec2(.011,.007)*t).rg-.5, b=texture2D(grain,p*.13-vec2(.017,.013)*t+a*.2).gr-.5, f=texture2D(grain,p*.41+vec2(-.02,.03)*t).rg-.5;
        vec2 s=(a*.22+b*.2+f*.13*calm)*.62; vec3 n=normalize(vec3(s.x,1.,s.y)), r=reflect(e,n); r.y=max(r.y,.07); r=normalize(r);
        float fres=.03+.97*pow(1.-max(0.,dot(-e,n)),5.);
        vec3 col=vec3(.0022,.003,.0048)*(.8+b.x)+dusk*(.05+.5*fres)*(.75+1.3*(b.x+f.x));
        vec3 fire=seen(P,r,4.)+seen(P,r,8.)+seen(P,r,13.); col+=fire*(.2+1.1*fres)*(.55+1.6*max(0.,.5+f.y+b.y));
        col=mix(col,haze,smoothstep(reach.x,reach.y,d)); gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(hi[0] - lo[0] + 520, hi[1] - lo[1] + 520), m); mesh.rotation.x = -Math.PI / 2; mesh.position.set((lo[0] + hi[0]) / 2, WATER, (lo[1] + hi[1]) / 2); mesh.name = 'Black ink'; mesh.userData.layer = 'water'; w.g.add(mesh);
  return m;
}
