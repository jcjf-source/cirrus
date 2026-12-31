// Candles against the dark: every flame of the level lights what stands near it, the nearest give real light, and the ink shows them again.
import { T } from '../../../gfx.js';
import { wicks } from '../../../firelight.js';
import { layGlow, fireField } from '../../choir/light.js';
import { NOISE } from '../../../fxkit.js';
import { WATER } from './ground.js';

const { min, max, sqrt, hypot } = Math;
// The sky has the colour of the fog: the eye sees 420 m, and where the far wall ends there must be nothing else to see.
// The dark of the hall: a dim cool light from above, blue-black where it ends. The last level is bleached and cold.
const DARK = { sky: [0x2c3335, 0x2c3335, 0x2c3335], fog: 0x2c3335, mist: 18, orb: { dir: [0, -1, 0.1], size: 0.01 }, sea: 0x05070a, sun: 0xd6d2c8, hemi: [0xa09d98, 0x6b5644], light: { dir: [-14, 30, -9], sun: 4.4, sky: 4.6 }, mote: [0x4a4234, 0x6e6450], cloud: [0x2e3537, 0x2c3335, 0x2a3133] };
const COLD = { sky: [0x666e77, 0x666e77, 0x666e77], fog: 0x666e77, mist: 30, orb: { dir: [0, -1, 0.1], size: 0.01 }, sea: 0x05070a, sun: 0xeef1f4, hemi: [0xd2d8de, 0xaaa69e], light: { dir: [-14, 30, -9], sun: 2.1, sky: 2.0 }, mote: [0x5c5e60, 0x787b7e], cloud: [0x687079, 0x666e77, 0x646c75] };
export const lightOf = (folder, own) => (base) => { const L = { ...(folder === 'behind-the-veil' ? COLD : DARK), ...own }; return { ...base, ...L, light: { ...base.light, ...L.light }, grade: { ...base.grade, ...L.grade } }; };
export const toneOf = (folder) => (folder === 'behind-the-veil' ? { expo: 1, sat: 0.82, glow: 0.06, low: [0.95, 0.99, 1.06], high: [1.01, 1.0, 0.97] } : { expo: 1, sat: 0.92, glow: 0.085, low: [0.98, 0.99, 1.02], high: [1.04, 1.0, 0.94], con: 1.08 });

export function lightUp(c) {
  const { w, flames } = c; if (!flames.length) return; const near = flames.filter((f) => f[6] !== 'surrounds'), fires = [], groups = [];
  for (const [x, y, z, size, weight, floor, layer] of flames) { w.halos.push([x, y + size * 0.3, z, size * (layer === 'surrounds' ? 4 : weight > 0.5 ? 2.5 : 1.6), 0xff9c48]); if (weight && layer !== 'surrounds') fires.push([x, y, z, 0.27 * weight * (0.6 + size), 6.5]); }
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
      vec3 seen(vec3 p, vec3 r, float h){ vec2 q=p.xz+r.xz*(h/r.y); vec4 f=texture2D(fireGlow,(q-fireGlowBox.xy)*fireGlowBox.zw); if(f.z<.01) return vec3(0.); float y=f.w/f.z-p.y, k=smoothstep(.015,.55,f.z); return vec3(1.,.47,.15)*k*k*exp(-pow((y-h)/2.6,2.)); }
      void main(){
        float d=distance(cameraPosition,P); vec3 e=(P-cameraPosition)/d; float calm=1./(1.+d*.018);
        vec2 p=P.xz, a=texture2D(grain,p*.043+vec2(.011,.007)*t).rg-.5, b=texture2D(grain,p*.13-vec2(.017,.013)*t+a*.2).gr-.5, f=texture2D(grain,p*.41+vec2(-.02,.03)*t).rg-.5;
        vec2 s=(a*.22+b*.2+f*.13*calm)*.62; vec3 n=normalize(vec3(s.x,1.,s.y)), r=reflect(e,n); r.y=max(r.y,.07); r=normalize(r);
        float fres=.03+.97*pow(1.-max(0.,dot(-e,n)),5.);
        float crest=smoothstep(.02,.3,a.x*.5+b.y*.8+f.x*.7*calm), line=smoothstep(.1,.34,b.x*.6+f.y*.8*calm);
        vec3 col=vec3(.0028,.0042,.0056)+dusk*(.13+.55*fres)*(.4+1.7*crest)+dusk*line*.3;
        vec3 fire=seen(P,r,4.)+seen(P,r,8.)+seen(P,r,13.); col+=fire*(.16+1.1*fres)*(.1+1.5*smoothstep(-.05,.3,f.y+b.x*.7));
        col=mix(col,haze,smoothstep(reach.x,reach.y,d)); gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(hi[0] - lo[0] + 520, hi[1] - lo[1] + 520), m); mesh.rotation.x = -Math.PI / 2; mesh.position.set((lo[0] + hi[0]) / 2, WATER, (lo[1] + hi[1]) / 2); mesh.name = 'Black ink'; mesh.userData.layer = 'water'; w.g.add(mesh);
  return m;
}
