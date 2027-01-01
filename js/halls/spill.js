// The light that a fire, a channel of hot wax or a great lamp gives to the floor beside it. It lies a hair over the stones and multiplies what
// is drawn there, so joints, grain and inlay all stay in it, and a whole channel costs one quad.
import { T } from '../gfx.js';

const made = new Map();
function material(colour, core, power) {
  const key = [colour, core, power].join(); if (made.has(key)) return made.get(key);
  const m = new T.ShaderMaterial({
    uniforms: { hue: { value: new T.Color(colour).multiplyScalar(power) }, core: { value: new T.Vector3(...core) } }, transparent: true, depthWrite: false,
    blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.DstColorFactor, blendDst: T.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'varying vec2 at; void main(){ at=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    // core: half the length of what shines along x and z, and how far its light goes. What shines is not lit by itself
    fragmentShader: 'uniform vec3 hue, core; varying vec2 at; void main(){ float d=length(max(abs(at)-core.xy,0.))/core.z, k=max(0.,1.-d), own=core.x>0.&&core.y>0.?step(1e-4,d):1.; gl_FragColor=vec4(hue*k*k*(1.+k)*own,1.); }',
  });
  m.userData.keep = true; made.set(key, m); return m;
}
// (x, z): its middle, y: the floor; far: metres; size: [half width, half length] of the thing itself
export function spill(w, x, y, z, far, { size = [0, 0], yaw = 0, colour = 0xffb45c, power = 1 } = {}) {
  if (w.fit) return; const g = new T.PlaneGeometry((size[0] + far) * 2, (size[1] + far) * 2).rotateX(-Math.PI / 2), m = new T.Mesh(g, material(colour, [...size, far], power)); m.position.set(x, y + 0.045, z); m.rotation.y = yaw; m.renderOrder = 2; m.name = 'spilled light'; w.g.add(m);
}
