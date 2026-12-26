// Fire that lights what stands round it. A few real lamps follow the camera from flame to flame; every flame, near or far,
// also lays a pool of light on the floor, which brightens the stone that is there and does not paint over it.
import { T, clamp, damp } from './gfx.js';

export const EMBER = 0xff9c42;
export const CANDLE = 0xffb25a; // paler and yellower than a brazier
const flick = (t, k) => 0.86 + 0.09 * Math.sin(t * 7.1 + k * 5.3) + 0.06 * Math.sin(t * 12.7 + k * 9.1) + 0.05 * Math.sin(t * 23 + k * 3.7);

// how many there are never changes, since every material would have to be made anew
export class FireLight {
  constructor(scene, n) {
    this.L = Array.from({ length: n }, () => {
      const l = new T.PointLight(EMBER, 0, 10, 1.5);
      l.userData = { at: null, on: 0 };
      scene.add(l);
      return l;
    });
  }
  // lamps: [x, y, z, strength, height of the floor, colour if it is not a plain flame]
  update(lamps, x, z, t, dt) {
    const near = lamps
      .map((q) => [q, Math.hypot(q[0] - x, q[2] - z) - q[3] * 5])
      .filter((q) => q[1] < 17)
      .sort((a, b) => a[1] - b[1])
      .slice(0, this.L.length)
      .map((q) => q[0]);
    for (const l of this.L) {
      const u = l.userData;
      // a lamp goes out before it is carried to another flame
      const stay = u.at && near.includes(u.at);
      u.on = damp(u.on, stay ? 1 : 0, stay ? 3 : 9, dt);
      if (!stay && u.on < 0.04) {
        u.at = near.find((q) => !this.L.some((o) => o.userData.at === q)) || null;
        u.on = 0;
        if (u.at) {
          l.position.set(u.at[0], u.at[1], u.at[2]);
          l.color.set(u.at[5] ?? EMBER);
        }
      }
      l.intensity = u.at ? 9.5 * u.at[3] * u.on * flick(t, u.at[0] + u.at[2]) : 0;
    }
  }
}

export function pools(lamps, time) {
  const g = new T.InstancedBufferGeometry(),
    q = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(lamps.flatMap((l) => [l[0], (l[4] || 0) + 0.06, l[2], clamp(l[3], 0.2, 1.7)])), 4));
  const c = new T.Color();
  g.setAttribute('hue', new T.InstancedBufferAttribute(new Float32Array(lamps.flatMap((l) => c.set(l[5] ?? EMBER).toArray())), 3));
  g.instanceCount = lamps.length;
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      // what is there, and as much of it again as the light is strong
      blending: T.CustomBlending,
      blendSrc: T.DstColorFactor,
      blendDst: T.OneFactor,
      uniforms: { t: time },
      vertexShader: `attribute vec4 at; attribute vec3 hue; uniform float t; varying vec2 u; varying float k; varying vec3 c; void main(){ c=hue; u=position.xz; k=at.w*(.88+.08*sin(t*7.1+at.x*5.3)+.06*sin(t*12.7+at.z*9.1)); gl_Position=projectionMatrix*viewMatrix*vec4(at.xyz+position*(1.3+at.w*2.7),1.); }`,
      fragmentShader: `varying vec2 u; varying float k; varying vec3 c; void main(){ float d=dot(u,u); if(d>1.) discard; float f=1.-d; gl_FragColor=vec4(c*f*f*(.35+.65*f*f)*(.62+k*.52),1.); }`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 1;
  return m;
}
