// The cloud that the piers of the Choir Stair stand in: three thin sheets that lie one over the other, torn here and there, so that whatever goes down
// through them is lost by degrees and has no edge.
import { T, TAU, rng } from '../../gfx.js';
import { own } from '../stone.js';

let map;
const rags = () => { if (map) return map; const S = 512, q = document.createElement('canvas'); q.width = q.height = S; const c = q.getContext('2d'), R = rng(611); for (let i = 0; i < 340; i++) { const x = R(S), y = R(S), r = R(18, 92) * (0.6 + 0.4 * Math.sin(R(TAU))), a = R(0.05, 0.22), k = (190 + R(65)) | 0; for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) { const X = x + u, Y = y + v; if (X + r < 0 || X - r > S || Y + r < 0 || Y - r > S) continue; const g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${k},${k},${k},${a})`); g.addColorStop(1, `rgba(${k},${k},${k},0)`); c.fillStyle = g; c.fillRect(X - r, Y - r, 2 * r, 2 * r); } } map = new T.CanvasTexture(q); map.wrapS = map.wrapT = T.RepeatWrapping; map.userData.keep = true; return map; };
const sheets = new Map();
// at: the middle of the level, seen from above; r: how far the sheets reach; y: where the highest of them lies
export function low(c, [x, z], r, y) {
  [[0, 0.5, 61], [-4.2, 0.62, 83], [-8.6, 0.72, 109]].forEach(([d, much, size], i) => {
    const key = [i, r.toFixed(1)].join(); if (!sheets.has(key)) sheets.set(key, own(new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, uniforms: { n: { value: rags() } }, vertexShader: 'varying vec3 w; varying vec2 o; void main(){ o=position.xz; w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
      // from the side a sheet would be a line: there it is not drawn
      fragmentShader: `varying vec3 w; varying vec2 o; uniform sampler2D n; void main(){ vec3 v=normalize(w-cameraPosition); vec4 a=texture2D(n,w.xz/${size.toFixed(1)}), b=texture2D(n,w.zx/${(size * 2.7).toFixed(1)}+.37); float k=smoothstep(.12,.9,a.a*.6+b.a*.6)*${much.toFixed(2)}*smoothstep(.03,.3,abs(v.y))*(1.-smoothstep(${(r * 0.55).toFixed(1)},${r.toFixed(1)},length(o))); if(k<.01) discard; gl_FragColor=vec4(mix(vec3(.17,.13,.3),vec3(.42,.34,.56),a.r*a.a*b.a*1.25),k);\n#include <colorspace_fragment>\n}` })));
    const m = new T.Mesh(new T.PlaneGeometry(2 * r, 2 * r).rotateX(-Math.PI / 2), sheets.get(key)); m.position.set(x, y + d - c.base, z); m.renderOrder = 5.7 - i * 0.02; m.name = 'mist'; c.add(m);
  });
}
