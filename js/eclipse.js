// What the gladiator stands in: a ring of ink smoke with a thread of tarnished gold round it, like the sun behind the moon.
// The thread burns brightest, and runs out to a point, on the side where the way goes on.
import { T, damp } from './gfx.js';

export class Eclipse {
  constructor(scene) {
    this.u = { t: { value: 0 }, way: { value: new T.Vector2(0, 1) }, on: { value: 0 } };
    this.m = new T.Mesh(
      new T.PlaneGeometry(4.6, 4.6).rotateX(-Math.PI / 2),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        fog: false,
        uniforms: this.u,
        vertexShader: 'varying vec2 p; void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: `varying vec2 p; uniform float t,on; uniform vec2 way;
        float h(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5); }
        float n(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y); }
        void main(){ float r=length(p); if(r>2.28) discard; vec2 d=p/max(r,.001); float c=dot(d,way), s=way.x*d.y-way.y*d.x;
          // smoke: torn on the outside, thin in the middle, turning slowly
          float w=n(d*2.6+vec2(t*.22,-t*.17))*.6+n(d*6.-vec2(t*.3,r*2.))*.4, e=1.02+(w-.5)*.5;
          float ink=smoothstep(e+.46,e-.2,r)*mix(.26,.66,smoothstep(.2,.85,r));
          // the thread of gold
          float g=smoothstep(.045,.0,abs(r-.98-(w-.5)*.03)), lit=.5+.2*w+.9*on*smoothstep(.55,1.,c);
          // and the point it runs out to
          float o=r-1.0, tip=on*step(0.,c)*smoothstep(0.,.05,o)*smoothstep(.02,.0,abs(s)*r-.17*(1.-clamp(o/.62,0.,1.)))*step(o,.62)*(.8+.2*sin(t*4.));
          vec3 gold=vec3(.6,.33,.085); float k=max(g*lit,tip*.95); vec3 col=mix(vec3(.012,.01,.016),gold*(1.+.9*max(tip,on*smoothstep(.8,1.,c))),k); float a=max(ink,k);
          gl_FragColor=vec4(col,a); }`,
      }),
    );
    this.m.visible = false;
    this.m.renderOrder = 2;
    this.m.userData.still = true;
    scene.add(this.m);
  }
  // way: the angle to walk, or null when there is nowhere to be
  update(show, x, z, way, t, dt, ground) {
    this.m.visible = show;
    // A free walk can be several storeys above the original plane.
    // Tip the ink onto the slope and clear the brass nosings.
    const dx = ground ? ground(x + .5, z) - ground(x - .5, z) : 0;
    const dz = ground ? ground(x, z + .5) - ground(x, z - .5) : 0;
    this.m.rotation.set(-Math.atan(dz), 0, Math.atan(dx / Math.hypot(1, dz)));
    this.m.position.set(x, (ground?.(x, z) ?? 0) + (dx || dz ? .112 : .075), z);
    this.u.t.value = t;
    this.u.on.value = damp(this.u.on.value, way === null ? 0 : 1, 6, dt);
    if (way !== null) this.u.way.value.set(Math.sin(way), Math.cos(way));
  }
}
