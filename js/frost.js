// Wind scours the centre of the nave down to blue ice. The snow field is
// built from the same exposed wall segments and open doors as the walk.
import { T, rng } from './gfx.js';
import { NOISE } from './fxkit.js';
import { reflection } from './polish.js';
import { paving, release } from './terrace_parts.js';

export function ice(w, image) {
  const { P } = w.lay;
  const min = key => Math.min(...P.map(p => p[key])) - 30;
  const x0 = min('x'), z0 = min('z');
  const dx = Math.max(...P.map(p => p.x)) + 30 - x0, dz = Math.max(...P.map(p => p.z)) + 30 - z0;
  const c = document.createElement('canvas');
  c.width = Math.ceil(dx * 5); c.height = Math.ceil(dz * 5);
  const ctx = c.getContext('2d', { alpha: false });
  ctx.scale(c.width / dx, c.height / dz);
  ctx.translate(-x0, -z0);
  ctx.lineCap = 'round';
  ctx.globalCompositeOperation = 'lighten';
  const frost = new T.CanvasTexture(c);
  frost.flipY = false;
  const mat = paving(image, 0x345576, .36);
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, reflection, {
      dust: { value: frost }, flake: NOISE, region: { value: new T.Vector4(x0, z0, 1 / dx, 1 / dz) },
    });
    s.fragmentShader = `
      uniform sampler2D dust, flake, uMirror;
      uniform mat4 uMirrorM;
      uniform float uMirrorOn;
      uniform vec4 region;
      ` + s.fragmentShader
      .replace('#include <roughnessmap_fragment>', `
        vec2 ground=vFP.xz;
        vec4 n=texture2D(flake,ground*.046);
        vec4 small=texture2D(flake,ground*.231+n.r*.083);
        vec4 grain=texture2D(flake,ground*.79+small.rg*.057);
        vec2 chartUV=(ground-region.xy+(n.rg-.5)*1.27+(small.rg-.5)*.44)*region.zw;
        vec2 bed=texture2D(dust,chartUV).rg;
        float depth=bed.r;
        float windfall=depth+.38*(n.r-.5)+.42*(small.r-.47)+.26*(grain.r-.5);
        float mass=smoothstep(.153,.41,windfall)*.36+smoothstep(.384,.56,windfall)*.64;
        vec3 powder=mix(vec3(.44,.51,.61),vec3(.82,.875,.93),.6*small.r+.4*grain.r);
        // The old stone paths show through where the ice has broken.
        // Use world coordinates so the courses line up at each door.
        vec2 slab=ground*vec2(.68,.92)+.014*(grain.rg-.5);
        slab.x+=.5*mod(floor(slab.y),2.);
        vec2 edgeUV=abs(fract(slab)-.5);
        float joint=max(edgeUV.x,edgeUV.y);
        float aa=min(.09,fwidth(joint)*.61);
        float block=.48+.52*(1.-smoothstep(.482-aa,.497+aa,joint));
        float weather=texture2D(flake,floor(slab)*vec2(.146,.213)).r;
        vec3 stone=vec3(.31,.319,.33)*block*(.39+.46*weather+.36*grain.r+.58*small.r);
        float pavement=smoothstep(.38,.71,bed.g+.57*(n.g-.5)+.32*(small.r-.5)+.46*(grain.b-.5));
        diffuseColor.rgb=mix(mix(diffuseColor.rgb*(1.17+.44*n.r),stone,pavement),powder,mass);
        #include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor,.8,pavement*.84);`)
      .replace('#include <opaque_fragment>', `
        vec3 eye=normalize(cameraPosition-vFP);
        vec3 up=inverseTransformDirection(normal,viewMatrix);
        vec3 direction=reflect(-eye,up);
        vec3 sky=mix(vec3(.54,.68,.81),vec3(.103,.174,.262),smoothstep(.0,.91,direction.y));
        if(uMirrorOn>.5){
          vec4 q=uMirrorM*vec4(vFP,1.);
          vec2 at=q.xy/q.w+up.xz*.089+(small.rg-.5)*.0031;
          float edge=min(min(at.x,at.y),min(1.-at.x,1.-at.y));
          vec3 seen=min(textureLod(uMirror,at,.34+grain.r*.88).rgb,vec3(1.73));
          sky=mix(sky,seen,smoothstep(.01,.065,edge));
        }
        float gloss=.275+.42*pow(clamp(1.-dot(eye,up),0.,1.),2.7);
        outgoingLight=mix(outgoingLight,sky,gloss*(1.-mass*.997)*(1.-.91*pavement));
        float sun=clamp(dot(direction,normalize(vec3(-.371,.58,-.79))),0.,1.);
        outgoingLight+=(pow(sun,41.)*.162+pow(sun,438.)*.56)*(1.-mass)*(1.-.91*pavement);
        outgoingLight+=vec3(.41,.52,.58)*grain.a*mass*.37;
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'glacier';
  return {
    mat,
    freeze() {
      for (const [i, p] of P.entries()) {
        // The crossing retains all four arms. Wind has stripped most of
        // the transept and left the north aisle buried under snow.
        if (p.stop && !p.boss) {
          const d = p.bound, y = p.z;
          const path = (across, width, shade) => {
            // Taper the edge over several courses. A warm spell exposes
            // individual pavers before it clears a continuous way.
            for (let k = 5; k >= 0; k--) {
              const half = width + .54 * k;
              ctx.fillStyle = 'rgb(0,' + (shade - k * 25) + ',0)';
              if (across) ctx.fillRect(p.x - d, y - half, d * 2, half * 2);
              else ctx.fillRect(p.x - half, y - d, half * 2, d * 2);
            }
          };
          if (i === 2 || i === 3) {
            path(true, 3.217, i === 2 ? 212 : 151);
          }
          if (i === 0 || i === 2 || i === 5 || p.kind === 'vault') {
            path(false, 3.932, i === 2 ? 212 : 173);
          }
          if (i === 5 || p.kind === 'vault') {
            ctx.beginPath(); ctx.arc(p.x, y, 8.663, 0, 2 * Math.PI); ctx.fill();
          }
        }
        ctx.beginPath();
        for (const { A, B, way } of p.out.E) {
          if (way) continue;
          ctx.moveTo(A.x + p.x, A.z + p.z); ctx.lineTo(B.x + p.x, B.z + p.z);
        }
        for (const [d, shade] of [[14, '#210000'], [9.6, '#3f0000'], [7.2, '#640000'], [4.35, '#b60000'], [2.81, '#f00']]) {
          ctx.lineWidth = d * (p.boss ? .68 : p.kind === 'dock' ? 1.16 : 1);
          ctx.strokeStyle = shade; ctx.stroke();
        }
      }
      frost.needsUpdate = true;
    },
    dispose() { release(mat); frost.dispose(); },
  };
}

// Billboards wrap in world space around the traveller. Pausing movement
// never makes the snow move with the camera.
export function flurry(w) {
  const n = w.rich ? 1693 : 636, R = rng(10210), data = new Float32Array(n * 4);
  for (let i = 0; i < data.length; i++) data[i] = R();
  const g = new T.InstancedBufferGeometry(), tile = new T.PlaneGeometry(.104, .116);
  g.index = tile.index;
  g.setAttribute('position', tile.attributes.position);
  g.setAttribute('uv', tile.attributes.uv);
  g.setAttribute('seed', new T.InstancedBufferAttribute(data, 4));
  g.instanceCount = n;
  const time = { value: 0 }, centre = { value: new T.Vector3() };
  const material = new T.ShaderMaterial({
    uniforms: { t: time, centre }, transparent: true, depthWrite: false,
    vertexShader: `
      attribute vec4 seed;
      uniform float t;
      uniform vec3 centre;
      varying vec2 coord;
      varying float weight;
      void main(){
        vec3 size=vec3(46.,17.,45.);
        float a=t*(.49+seed.w*.76)+seed.x*84.;
        vec3 p=seed.xyz*size;
        p+=vec3(.72,-1.72,.183)*t*(.63+seed.w*.69);
        p.xz+=vec2(cos(a),sin(a*1.13))*(.22+.43*seed.w);
        p.xz=mod(p.xz-centre.xz,size.xz)-.5*size.xz+centre.xz;
        p.y=mod(p.y,size.y)-.18;
        vec2 margin=abs(p.xz-centre.xz);
        weight=(1.-smoothstep(18.,22.,max(margin.x,margin.y)))*smoothstep(.01,.65,p.y);
        weight*=smoothstep(4.,13.,distance(cameraPosition,p))*(1.-smoothstep(14.5,16.8,p.y));
        vec4 v=viewMatrix*vec4(p,1.);
        v.xy+=vec2(position.x-position.y*.29,position.y)*(.38+seed.w*.95);
        coord=uv*2.-1.;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader: `
      varying vec2 coord;
      varying float weight;
      void main(){
        float a=1.-smoothstep(.03,1.,dot(coord,coord));
        gl_FragColor=vec4(1.06,1.13,1.24,weight*a*.84);
        #include <colorspace_fragment>
      }`,
  });
  const m = new T.Mesh(g, material);
  m.frustumCulled = false;
  w.g.add(m);
  w.anim.push((t, steady) => {
    centre.value.copy(w.push.value);
    time.value = steady ? 0 : t;
    m.visible = !steady;
  });
  return material;
}
