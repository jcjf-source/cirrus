// Light catches dust between the leaded glass and its pool. Incense
// starts at a real vent, even when viewed from behind or from above.
// Both use one batch. A negative radius selects a twisting ribbon.
import { T, TAU, rng } from '../gfx.js';
import { OPENING, hero, hole } from '../props.js';

export function air(w) {
  const at = [],
    seed = [],
    R = rng(31514);
  const clock = { value: 0 },
    moving = { value: 1 };
  let material;
  function ray(head, foot, width) {
    const n = Math.ceil(head.distanceTo(foot) * (w.rich ? 0.71 : 0.36));
    for (let i = 0; i < n; i++) {
      const p = head.clone().lerp(foot, R(0.05, 0.94));
      at.push(p.x + R(-width, width), p.y, p.z + R(-width, width), R(0.018, 0.054));
      seed.push(R(TAU), R(), R());
    }
  }
  function finish() {
    // Take over these sockets from the ordinary screen-space smoke.
    for (const [x, y, z, size] of w.smokes.splice(0)) {
      const phase = R(TAU);
      for (let j = 0; j < (w.rich ? 2 : 1); j++) {
        at.push(x, y, z, -size);
        seed.push(phase, j, R());
      }
    }
    if (!at.length) return;
    const plane = new T.PlaneGeometry(2, 2, 1, 8);
    const g = new T.InstancedBufferGeometry();
    g.index = plane.index;
    g.setAttribute('position', plane.attributes.position);
    g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(at), 4));
    g.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(seed), 3));
    g.instanceCount = at.length / 4;
    material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      uniforms: { t: clock, move: moving, hp: hero, hole },
      vertexShader: `${OPENING}
        attribute vec4 at;
        attribute vec3 seed;
        uniform float t, move;
        varying vec2 st;
        varying vec4 tint;
        void main(){
          vec3 p=at.xyz;
          float phase=seed.x;
          float d=distance(cameraPosition,p);
          float fade=smoothstep(2.,7.,d)*(1.-smoothstep(37.,65.,d));
          st=position.xy;
          vec4 v;
          if(at.w<0.){
            float y=position.y*.5+.5, h=-at.w*y;
            float wave=phase + y*6.2 - t*.85 + seed.y*1.8;
            p.x+=h*(.49*y + .17*sin(wave)+.07*sin(wave*2.1));
            p.z+=h*(.19*y + .18*cos(wave*.79));
            p.y+=h*(1.74+.48*seed.z);
            v=viewMatrix*vec4(p,1.);
            v.x+=position.x*(-at.w)*(.056+.33*y)*fade;
            float k=opening(at.xyz)*fade*(.52-.24*seed.y);
            tint=vec4(mix(vec3(1.,.47,.17),vec3(.44,.39,.58),smoothstep(.02,.39,y)),-k);
          }else{
            float a=phase+t*(.52+.33*seed.y);
            p+=vec3(sin(a),cos(a*.7),cos(a*1.28))*(.11+seed.z*.36);
            // Air parts round a passing shoulder.
            vec3 delta=p-hp-vec3(0.,1.,0.);
            p+=delta*(1.-smoothstep(.0,2.1,length(delta)))*.86*move;
            v=viewMatrix*vec4(p,1.);
            v.xy+=position.xy*max(at.w,-v.z*.00094)*fade;
            tint=vec4(mix(vec3(1.44,.44,.2),vec3(1.72,1.1,.69),seed.z),fade*(.42+.33*sin(1.63*a)));
          }
          gl_Position=projectionMatrix*v;
        }`,
      fragmentShader: `
        varying vec2 st;
        varying vec4 tint;
        void main(){
          if(tint.a<0.){
            float y=clamp(st.y*.5+.5,0.,1.);
            float k=-tint.a*smoothstep(.0,.08,y)*(1.-y)*(1.-y)*exp(-st.x*st.x*4.1);
            gl_FragColor=vec4(k*tint.rgb,k*.74);
          }else{
            float k=max(0.,1.-dot(st,st));
            gl_FragColor=vec4(tint.rgb*tint.a*k*k,0.);
          }
          #include <colorspace_fragment>
        }`,
    });
    material.forceSinglePass = true;
    const mesh = new T.Mesh(g, material);
    mesh.name = 'Incense and sunlit dust';
    mesh.frustumCulled = false;
    mesh.renderOrder = 7.6;
    w.g.add(mesh);
    w.anim.push((t, steady) => {
      if (!steady) clock.value = t;
      moving.value = steady ? 0 : 1;
    });
  }
  return { ray, finish, dispose: () => material?.dispose() };
}
