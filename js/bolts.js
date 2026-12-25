// What the enemy throws: beads of light with an ember at the heart, a red skin that says "not this", and a tail. One draw for all.
import { T } from './gfx.js';
import { DANGER } from './fx.js';

const MOST = 220;
export class Bolts {
  constructor(scene) {
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.at = new T.InstancedBufferAttribute(new Float32Array(MOST * 4), 4).setUsage(T.DynamicDrawUsage);
    this.go = new T.InstancedBufferAttribute(new Float32Array(MOST * 4), 4).setUsage(T.DynamicDrawUsage);
    g.setAttribute('at', this.at);
    g.setAttribute('go', this.go);
    g.instanceCount = 0;
    this.m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms: { red: { value: new T.Color(DANGER) }, time: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
        // p counts in radii, along the flight and across it; the tail shortens as it flies towards the eye
        vertexShader: `attribute vec4 at,go; varying vec2 p; varying float k,len;
          void main(){ vec4 c=viewMatrix*vec4(at.xyz,1.); vec3 d=(viewMatrix*vec4(go.x,0.,go.y,0.)).xyz; float l=length(d.xy); vec2 a=l>.001?d.xy/l:vec2(1.,0.);
            len=2.+2.6*l*go.z; p=vec2(position.x>0.?2.:-len,position.y*2.); k=go.w; c.xy+=(a*p.x+vec2(-a.y,a.x)*p.y)*at.w; gl_Position=projectionMatrix*c; }`,
        fragmentShader: `varying vec2 p; varying float k,len; uniform vec3 red; uniform float time;
          void main(){ float r=length(p), t=clamp(-p.x/len,0.,1.), beat=1.+.07*sin(time*21.+k);
            float skin=smoothstep(1.02,.9,r), rim=smoothstep(.45,.98,r)*skin, heart=smoothstep(.56*beat,.06,r);
            // the tail: two licks that part and close
            float w=(1.-t)*.86, y=p.y+.16*sin(p.x*2.6+time*17.+k)*t*2., tail=p.x<0.?smoothstep(w,w*.2,abs(y))*pow(1.-t,1.3):0.;
            float halo=pow(clamp(1.-r/2.,0.,1.),2.)*.5;
            vec3 c=red*mix(.95,.62,rim)*skin+vec3(2.2,1.15,.5)*heart;
            float a=max(skin,tail*.85*(1.-skin)); c+=red*(tail*(1.-skin)*.8+halo*(1.-skin)*.8);
            gl_FragColor=vec4(c,a*.96+halo*.25*(1.-a)); }`,
      }),
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = 6;
    scene.add(this.m);
  }
  draw(list, y, time) {
    const A = this.at.array,
      B = this.go.array;
    let n = 0;
    for (const b of list) {
      if (n >= MOST) break;
      const v = Math.hypot(b.vx, b.vz) || 1,
        o = n++ * 4;
      b.k ??= (this.seed = ((this.seed ?? 0) + 2.4) % 100);
      A[o] = b.x;
      A[o + 1] = y;
      A[o + 2] = b.z;
      A[o + 3] = b.r * 1.15;
      B[o] = b.vx / v;
      B[o + 1] = b.vz / v;
      B[o + 2] = Math.min(1, v / 9);
      B[o + 3] = b.k;
    }
    this.m.geometry.instanceCount = n;
    this.m.visible = n > 0;
    this.m.material.uniforms.time.value = time % 100;
    if (n) this.at.needsUpdate = this.go.needsUpdate = true;
  }
}
