// Streams, crucibles and cooling baths share the same flow coordinates.
// +V follows the fall and continues along the trough underneath the grate.
import { T, TAU, rng } from './gfx.js';
import { NOISE } from './fxkit.js';
import { sheet } from './props.js';
import { panel } from './realm_stone.js';

function liquid(w, cold) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: cold ? { QUENCH: 1 } : {},
    uniforms: { t: w.time, grain: NOISE },
    vertexShader: `
      varying vec2 st;
      varying vec3 pos;
      void main(){
        st=uv;
        pos=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader: `
      uniform sampler2D grain; uniform float t;
      varying vec2 st;
      varying vec3 pos;
      void main(){
        vec2 p=st-vec2(.013,.37)*t;
        vec4 a=texture2D(grain,p*vec2(.42,.17));
        vec4 b=texture2D(grain,p*vec2(.67,.47)+a.r*.156+vec2(.003,.081)*t);
        vec4 c=texture2D(grain,p*1.17+b.rg*.057);
        float f=a.r*.57+b.r*.37+c.r*.13;
        #ifdef QUENCH
          vec3 col=mix(vec3(.012,.05,.074),vec3(.081,.26,.32),f);
          col+=vec3(.37,.53,.57)*smoothstep(.59,.84,b.g*.58+c.g*.41);
          col+=vec3(.14,.45,.53)*(1.-smoothstep(.01,.32,c.b))*.37;
        #else
          float plate=smoothstep(.04,.52,a.b)*(1.-smoothstep(.28,.55,f));
          vec3 col=mix(vec3(.98,.067,.007),vec3(2.21,.574,.017),smoothstep(.27,.63,f));
          col=mix(col,vec3(3.48,1.81,.32),smoothstep(.52,.78,f+(1.-smoothstep(.017,.15,b.b))*.111));
          col=mix(col,vec3(.261,.039,.011),plate*.87);
          col*=.93+.18*b.g+.064*sin(t*4.+pos.x*2.);
        #endif
        gl_FragColor=vec4(mix(col,vec3(.19,.125,.11),smoothstep(45.,150.,distance(pos,cameraPosition))),1.);
        #include <colorspace_fragment>
      }`,
  });
}

export function molten(w) {
  const hot = liquid(w, false), cold = liquid(w, true), fountains = [];
  let sparks;
  const mill = (geometry, x, y, z, yaw, width, len, cool) => {
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * width / 4.1, uv.getY(i) * len / 4.1);
    return panel(w, cool ? cold : hot, geometry, x, y, z, yaw);
  };
  return {
    stream(x, y, z, yaw, width, len, cool = false) {
      mill(new T.PlaneGeometry(width, len).rotateX(Math.PI / 2), x, y, z, yaw, width, len, cool);
    },
    pool(x, y, z, r, cool = false) {
      return mill(new T.CircleGeometry(r, 32).rotateX(-Math.PI / 2), x, y, z, 0, r * 2, r * 2, cool);
    },
    // A bent, open stream. The metal narrows as it accelerates, then
    // spreads into the trough. Slight corrugations catch moving light.
    pour(x, y, z, yaw, width, length, height, cool = false) {
      const g = sheet(14, 21, (u, v) => {
        const f = .97 - .36 * Math.sin(v * Math.PI) + .042 * Math.sin(v * 28 + u * 17);
        return [(u - .5) * width * f, -height * v * v + .06 * Math.sin(12 * u) * (1 - v), v * length + Math.sin(u * 41) * .037];
      });
      mill(g, x, y, z, yaw, width, height + length, cool);
    },
    heat(x, y, z, r, cool = false) {
      const c = cool ? 0x7bc6e6 : 0xff6721;
      w.halos.push([x, y + .39 * r, z, r * 3.85, c]);
      w.smokes.push([x, y + .25, z, r * (cool ? 2.23 : 1.62)]);
      if (!cool) fountains.push([x, y + .1, z, r]);
    },
    finish() {
      if (!fountains.length) return;
      const R = rng(8011), samples = [];
      for (const f of fountains) for (let i = 0; i < (w.rich ? 21 : 11); i++)
        samples.push(...f, R(TAU), R(), R(), R());
      const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(.054, .137);
      g.index = q.index; g.setAttribute('position', q.attributes.position);
      const data = new T.InstancedInterleavedBuffer(new Float32Array(samples), 8);
      g.setAttribute('source', new T.InterleavedBufferAttribute(data, 4, 0));
      g.setAttribute('seed', new T.InterleavedBufferAttribute(data, 4, 4));
      g.instanceCount = samples.length / 8;
      const m = new T.Mesh(g, new T.ShaderMaterial({
        uniforms: { t: w.time }, transparent: true, blending: T.AdditiveBlending, depthWrite: false,
        vertexShader: `
          attribute vec4 source, seed; uniform float t;
          varying float life;
          void main(){
            float v=fract(t*(.28+.38*seed.z)+seed.y);
            float r=source.w*(seed.w+v*1.22);
            vec3 p=source.xyz+vec3(cos(seed.x)*r,source.w*v*(3.9+2.1*seed.z-1.55*v),sin(seed.x)*r);
            p.x+=sin(v*6.+seed.x)*v*.32;
            life=1.-smoothstep(.05,1.,v);
            vec4 q=viewMatrix*vec4(p,1.);
            q.xy+=position.xy*(.49+.68*source.w);
            gl_Position=projectionMatrix*q;
          }`,
        fragmentShader: `
          varying float life;
          void main(){
            gl_FragColor=vec4(1.95,.37+.77*life,.054,life);
            #include <colorspace_fragment>
          }`,
      }));
      m.frustumCulled = false;
      sparks = m.material;
      w.g.add(m);
    },
    dispose() { hot.dispose(); cold.dispose(); sparks?.dispose(); },
  };
}
