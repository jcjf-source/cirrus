// Snow in the air, and the green light in the north.
import * as T from '../../../three.js';
const pick = (x, y = 0) => { const a = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return a - Math.floor(a); };
// One cloud of flakes that goes wherever the camera goes
export function snowfall(time, n = 2400, { wind = [2.2, 0.5], box = [64, 34, 64], light = 0xe4ecf4 } = {}) {
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), A = new Float32Array(n * 4); for (let i = 0; i < n; i++) A.set([pick(i, 1), pick(i, 2), pick(i, 3), pick(i, 4)], i * 4); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('at', new T.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: time, B: { value: new T.Vector3(...box) }, wd: { value: new T.Vector2(...wind) }, tint: { value: new T.Color(light) } }, vertexShader: `attribute vec4 at; uniform float t; uniform vec3 B; uniform vec2 wd; varying vec2 u; varying float a; void main(){ float s=.5+at.w; vec3 f=at.xyz*B+vec3(wd.x*t*s+sin(t*.7+at.w*40.)*.6,-t*(1.1+1.5*at.w),wd.y*t*s+cos(t*.6+at.x*40.)*.6), o=cameraPosition+normalize(vec3(-viewMatrix[0][2],-viewMatrix[1][2],-viewMatrix[2][2]))*B.x*.42; vec3 p=o+mod(f-o,B)-B*.5; vec4 e=viewMatrix*vec4(p,1.); float d=-e.z, r=.02+.032*at.w*at.w; r=max(r,d*.0010); u=position.xy*2.; a=smoothstep(6.,13.,d)*(1.-smoothstep(B.x*.6,B.x*.95,d))*(.45+.5*at.w); e.xy+=position.xy*2.*r*vec2(1.,1.25); gl_Position=projectionMatrix*e; }`, fragmentShader: 'varying vec2 u; varying float a; uniform vec3 tint; void main(){ float d=dot(u,u); if(d>1.) discard; gl_FragColor=vec4(tint,a*(1.-d));\n#include <colorspace_fragment>\n}' });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 8; o.name = 'mist'; o.castShadow = false; return o;
}
// curtains of it, over the cloud
export function aurora(dome, much = 1) {
  const m = dome?.material; if (!m?.fragmentShader?.includes('gl_FragColor=vec4(c,1.);') || m.userData.aurora) return; m.userData.aurora = true;
  m.fragmentShader = m.fragmentShader.replace('gl_FragColor=vec4(c,1.);', `{ vec3 a=d; float az=atan(a.x,-a.z), el=a.y, s=0.; for(int i=0;i<2;i++){ float f=float(i), lift=.16+.11*f+.05*sin(az*3.1+t*.05+f*2.)+.03*sin(az*7.3-t*.08+f), e=(el-lift)/(.2+.05*sin(az*5.+f)); float rays=.55+.45*sin(az*(61.+17.*f)+sin(az*13.+t*.1)*2.+t*.22); float patchy=smoothstep(.1,.9,.5+.5*sin(az*2.3+f*1.7+t*.02)); s+=smoothstep(0.,.07,e)*exp(-max(0.,e)*3.2)*rays*patchy*(1.-.35*f); } c+=mix(vec3(.05,.55,.34),vec3(.12,.4,.62),smoothstep(.2,.6,el))*s*${(0.5 * much).toFixed(2)}; }
        gl_FragColor=vec4(c,1.);`); m.needsUpdate = true;
}
