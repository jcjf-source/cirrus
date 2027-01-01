// What the enemy throws. Every kind has a red skin that says "not this" and is as wide as it hurts; inside it each ruler has
// their own: a bead with an ember at the heart, a quill, a seed, a turning star, a thorn. One draw for all.
export const BEAD = 0,
  QUILL = 1,
  SEED = 2,
  STAR = 3,
  THORN = 4;
import { T, DAY } from './gfx.js';
import { DANGER, send } from './fx.js';
import { floorAt } from './lift.js';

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
        uniforms: { red: { value: new T.Color(DANGER) }, time: { value: 0 }, day: DAY },
        transparent: true,
        depthWrite: false,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
        // p counts in radii, along the flight and across it; the tail shortens as it flies towards the eye
        vertexShader: `attribute vec4 at,go; varying vec2 p; varying float up; flat varying float k,len,kind;
          void main(){ vec4 c=viewMatrix*vec4(at.xyz,1.); vec3 d=(viewMatrix*vec4(go.x,0.,go.y,0.)).xyz; float l=length(d.xy); vec2 a=l>.001?d.xy/l:vec2(1.,0.);
            len=2.+2.6*l*go.z; p=vec2(position.x>0.?2.:-len,position.y*2.); up=a.y*p.x+a.x*p.y; kind=floor(go.w/100.+.001); k=go.w-kind*100.; c.xy+=(a*p.x+vec2(-a.y,a.x)*p.y)*at.w; gl_Position=projectionMatrix*c; }`,
        fragmentShader: `varying vec2 p; varying float up; flat varying float k,len,kind; uniform vec3 red; uniform float time,day;
          void main(){ float r=length(p), t=clamp(-p.x/len,0.,1.), beat=1.+.07*sin(time*21.+k);
            float edge=r, skin=smoothstep(1.02,.9,r), rim=smoothstep(.45,.98,r)*skin, heart=smoothstep(.56*beat,.06,r);
            // the tail: two licks that part and close
            float w=(1.-t)*.86, y=p.y+.16*sin(p.x*2.6+time*17.+k)*t*2., tail=p.x<0.?smoothstep(w,w*.2,abs(y))*pow(1.-t,1.3):0.;
            float halo=pow(clamp(1.-r/2.,0.,1.),2.)*.5;
            vec3 c=red*mix(.95,.62,rim)*skin+vec3(2.2,1.15,.5)*heart;
            if(kind>.5){ float f; vec3 in_; vec2 q=p;
              if(kind<1.5){ q.y+=.2*(q.x*q.x*.4-.35)*sin(k*7.); float u=clamp((q.x+1.8)/3.75,0.,1.), wd=.7*pow(u,.95)*pow(1.-u,.55)*2.05+.015, y=abs(q.y); f=max(y/wd,(abs(q.x-.05)-.1)/1.8); float cut=smoothstep(.16,.02,abs(fract(q.x*1.15-y*1.1+k)-.5))*step(.22,y/wd); f+=cut*.16; in_=mix(vec3(.98,.84,.68),vec3(.55,.36,.24),cut*.3+smoothstep(.1,.05,y)*.8)*(1.15-.3*y/wd); }
              else if(kind<2.5){ float w2=.78*sqrt(max(0.,1.-pow((q.x-.2)/1.05,2.)))*mix(.45,1.,smoothstep(-.9,.4,q.x)); f=abs(q.y)/max(w2,.02)+smoothstep(-.85,-1.,q.x)*2.+smoothstep(1.24,1.26,q.x)*2.; in_=mix(vec3(1.9,.95,.28),vec3(2.6,2.,1.1),smoothstep(.5,.1,length(q-vec2(.35,.22)))); }
              else if(kind<3.5){ float an=time*7.+k; q=mat2(cos(an),-sin(an),sin(an),cos(an))*p; f=pow(pow(abs(q.x)/1.35,.62)+pow(abs(q.y)/1.35,.62),1.6)*.98; f=min(f,r/.52); in_=mix(vec3(1.3,.75,2.4),vec3(2.6,2.3,2.8),smoothstep(.55,.1,f)); }
              else { f=abs(q.x+.1)/1.75+abs(q.y)/.6; in_=mix(vec3(1.7,1.,.3),vec3(2.7,2.2,1.3),step(q.y,0.)); }
              edge=f; skin=smoothstep(1.05,.93,f); c=mix(in_*vec3(1.1,.8,.62),red,smoothstep(.12,.46,f))*skin; }
            // it has a body: lit from above, darker beneath, and a deep lip that holds the outline on any ground
            float skinned=smoothstep(.2,.5,edge); c*=mix(1.,(.86+.3*clamp(up,-1.,1.))*mix(1.12,mix(.5,.4,day),smoothstep(.72,.96,edge)),skinned); c*=1.-.25*day*skinned;
            float a=max(skin,tail*.85*(1.-skin)); c+=red*(tail*(1.-skin)*.8+halo*(1.-skin)*.8);
            gl_FragColor=vec4(c,a*mix(.96,1.,day)+halo*mix(.25,.8,day)*(1.-a)); if(gl_FragColor.a<.004) discard; }`,
      }),
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = 6;
    this.m.userData.still = true;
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
      A[o + 1] = y + floorAt(b.x, b.z);
      A[o + 2] = b.z;
      b.seen ??= time;
      A[o + 3] = b.r * 1.15 * Math.min(1, 0.35 + Math.abs(time - b.seen) * 5); // it opens as it leaves the hand
      B[o] = b.vx / v;
      B[o + 1] = b.vz / v;
      B[o + 2] = Math.min(1, v / 9);
      B[o + 3] = (b.look ?? 0) * 100 + b.k;
    }
    this.m.geometry.instanceCount = n;
    this.m.visible = n > 0;
    this.m.material.uniforms.time.value = time % 100;
    if (n) {
      send(this.at, n);
      send(this.go, n);
    }
  }
}
