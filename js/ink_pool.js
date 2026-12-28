// Ink below the press reflects the banks of candles. The map stores
// the pools of light so that they still flicker on low settings.
import { T } from './gfx.js';
import { NOISE } from './fxkit.js';
import { reflection } from './polish.js';
import { AIR, horizonLight } from './sky.js';

export function inkPool(w) {
  const { P } = w.lay;
  const start = k => Math.min(...P.map(p => p[k])) - 34;
  const x0 = start('x'), z0 = start('z');
  const dx = Math.max(...P.map(p => p.x)) + 34 - x0;
  const dz = Math.max(...P.map(p => p.z)) + 34 - z0;
  const c = document.createElement('canvas');
  c.width = Math.ceil(dx * 5);
  c.height = Math.ceil(dz * 5);
  const ctx = c.getContext('2d', { alpha: false });
  ctx.scale(c.width / dx, c.height / dz);
  ctx.translate(-x0, -z0);
  ctx.globalCompositeOperation = 'lighter';
  const light = new T.CanvasTexture(c);
  light.flipY = false;
  const m = new T.ShaderMaterial({
    uniforms: { ...reflection, ...horizonLight(w.dome), t: w.time, grain: NOISE, beams: { value: light },
      extent: { value: new T.Vector4(x0, z0, 1 / dx, 1 / dz) }, fogColour: { value: w.fog.color } },
    vertexShader: `
      varying vec3 pool;
      void main(){
        pool=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(pool,1.);
      }`,
    fragmentShader: `
      ${AIR}
      uniform sampler2D beams, grain, uMirror;
      uniform mat4 uMirrorM;
      uniform float t, uMirrorOn;
      uniform vec3 fogColour;
      uniform vec4 extent;
      varying vec3 pool;
      void main(){
        vec2 p=pool.xz;
        vec4 a=texture2D(grain,p*vec2(.085,.114)+vec2(.019,-.027)*t);
        vec4 b=texture2D(grain,p*vec2(.371,.54)-vec2(.017,-.042)*t+.272*a.rg);
        vec4 c=texture2D(grain,mat2(.85,.53,-.53,.85)*p*.227+.181*b.rg+.01*t);
        vec2 bend=.73*(a.rg-.5)+.37*(b.rg-.5)+.76*(c.rg-.5);
        vec3 up=normalize(vec3(bend.x*.21,1.,bend.y*.25));
        vec3 look=normalize(cameraPosition-pool);
        vec3 dir=reflect(-look,up);
        vec3 col=vec3(.007,.012,.021)*(.73+b.g*.57);
        if(uMirrorOn>.5){
          vec4 q=uMirrorM*vec4(pool,1.);
          vec2 at=q.xy/q.w+bend*vec2(.038,.11);
          float v=min(min(at.x,1.-at.x),min(at.y,1.-at.y));
          col+=min(textureLod(uMirror,at,.68+b.r).rgb,vec3(.6))*.26*smoothstep(.01,.055,v);
        }
        float streak=texture2D(beams,(p-extent.xy+bend*vec2(1.04,3.5))*extent.zw).r;
        float f=smoothstep(.47,.72,a.g*.17+b.g*.26+c.g*.57);
        float glint=pow(max(0.,dot(dir,normalize(vec3(-.43,.62,-.75)))),42.);
        col+=vec3(.22,.19,.17)*glint*(.07+.75*f);
        col+=vec3(1.24,.527,.16)*streak*(.012+.387*f)*(.93+.07*sin(t*3.+p.x));
        float dist=distance(cameraPosition,pool);
        vec3 haze=mix(fogColour,airAt(-look),smoothstep(57.,167.,dist));
        gl_FragColor=vec4(mix(col,haze,smoothstep(35.,112.,dist)),1.);
        #include <colorspace_fragment>
      }`,
  });
  const surface = new T.Mesh(new T.PlaneGeometry(dx + 400, dz + 400), m);
  surface.rotation.x = -Math.PI / 2;
  surface.position.set(x0 + dx / 2, -3.12, z0 + dz / 2);
  w.g.add(surface);
  return {
    level: surface.position.y,
    light() {
      for (const [x, , z, s] of [...w.lamps, ...w.glints]) {
        ctx.save();
        ctx.translate(x, z + 2.68);
        ctx.scale(1.323, 5.652);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0, '#fff'); g.addColorStop(1, '#000');
        ctx.globalAlpha = Math.min(1, s);
        ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
      }
      light.needsUpdate = true;
    },
    dispose() { light.dispose(); m.dispose(); },
  };
}
