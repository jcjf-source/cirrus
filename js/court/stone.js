// What the painted stages of the Court of Hours are made of: weathered limestone, dark bronze and the rock under it all. The carving tools are
// those of js/hours/carve.js. Here every surface also takes the weather, by where it stands in the world: rain has run down the walls, dust lies
// in the corners of the floors, and the bronze has gone dark wherever nobody rubs it.
import { T, pbr } from '../gfx.js';
import { NOISE } from '../fxkit.js';
import { propMat, seeThrough } from '../props.js';
import { mat } from '../hours/carve.js';

export const S = {
  stone: mat(0x9b9488, 0xcfc8ba, 'aged'), pale: mat(0xb4aca0, 0xe4ddd0, 'aged'), wall: mat(0x8d867a, 0xc3bbac, 'blocks', 6.6), under: mat(0x716b62, 0xa39b8e, 'blocks', 6.6),
  shade: mat(0x4a4640, 0x6f695f, 'aged'), slate: mat(0x23272d, 0x4a5056, 'aged'), dome: mat(0x2c3a4a, 0x5a6d80, 'tile', 5), lead: mat(0x3a3d42, 0x6a6e74, 'tile', 5),
  bronze: mat(0x4a3417, 0x8d6833, 'plain'), brass: mat(0x64481e, 0xa37c39, 'plain'), gilt: mat(0x76561f, 0xb88f45, 'plain'), dark: mat(0x2b2012, 0x584021, 'plain'),
  iron: mat(0x1d1b1a, 0x433e39, 'plain'), rust: mat(0x33241a, 0x6e523a, 'plain'), oak: mat(0x3b2415, 0x74502f, 'plain'), sand: mat(0xb99a62, 0xe8cf98, 'plain'), root: mat(0x2f241a, 0x6a553d, 'plain'),
  face: mat(0xd8cfb8, 0xfaf3df, 'plain'), ink: mat(0x17171a, 0x2b2b30, 'plain'), leather: mat(0x3c1d12, 0x7a412a, 'plain'), paper: mat(0xb8a37c, 0xe9dcb8, 'worn', 3),
};
// one for every stage: the light that the floor and the clouds throw back [r, g, b, how much], and which way the sun comes from
export const bounce = { value: new T.Vector4(1, 0.93, 0.8, 0.3) }, sunward = { value: new T.Vector3(-0.6, 0.7, -0.3) };

const PARS = 'varying vec3 vWp; varying vec3 vWn;\n';
export function weathered(m, key, { floor = false, rock = false, holes = true } = {}) {
  m.userData.keep = true;
  m.customProgramCacheKey = () => 'court-' + key;
  const was = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    was?.call(m, s, r);
    if (holes) seeThrough(s);
    s.vertexShader = s.vertexShader.replace('if(sway>0.)', 'if(false)'); // in carved stone `sway` says what a corner is made of (hours/carve.js), not how it blows
    Object.assign(s.uniforms, { uN: NOISE, uBounce: bounce, uSunward: sunward });
    s.vertexShader = PARS + s.vertexShader.replace('#include <fog_vertex>', `#include <fog_vertex>
      { vec4 wp=vec4(transformed,1.); vec3 wn=objectNormal;
      #ifdef USE_INSTANCING
        wp=instanceMatrix*wp; wn=mat3(instanceMatrix)*wn;
      #endif
      vWp=(modelMatrix*wp).xyz; vWn=normalize(mat3(modelMatrix)*wn); }`);
    s.fragmentShader = PARS + 'uniform sampler2D uN; uniform vec4 uBounce; uniform vec3 uSunward;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 an=abs(vWn); vec2 q=an.y>max(an.x,an.z)?vWp.xz:an.x>an.z?vWp.zy:vWp.xy; vec3 k=diffuseColor.rgb;
        float big=texture2D(uN,q*.043).r, mid=texture2D(uN,q*.17+.31).r, fine=texture2D(uN,q*.61+.7).r, sat=(k.r-k.b)/max(k.r,.001), metal=smoothstep(.42,.6,sat);
        ${rock ? `
        // rock: split from top to bottom, dark in the clefts, and green where rain can stand
        float split=texture2D(uN,vec2(q.x*.21,q.y*.035)+.2).r, vein=texture2D(uN,vec2(q.x*.16+q.y*.03,q.y*.028)+.6).r;
        k*=mix(.5,1.35,smoothstep(.3,.72,split*.6+fine*.4)); k*=1.-.34*smoothstep(.035,.004,abs(vein-.5))*smoothstep(.35,.6,big); k=mix(k,k*vec3(1.16,1.,.8),smoothstep(.45,.75,mid)*.6);
        float moss=smoothstep(.35,.75,vWn.y+.5*(mid-.5))*smoothstep(-9.,-1.,vWp.y); k=mix(k,vec3(.105,.115,.038)*(.6+fine),moss*.8);
        ` : `
        vec3 st=k*mix(.74,1.13,smoothstep(.25,.75,big*.55+mid*.45));
        ${floor ? '' : `if(an.y<.6){ float run=texture2D(uN,vec2(q.x*.42,q.y*.028)+.13).r*.6+texture2D(uN,vec2(q.x*1.3,q.y*.07)).r*.4; st*=1.-.36*smoothstep(.5,.72,run); }`}
        st=mix(st,st*vec3(1.05,.87,.62),smoothstep(.5,.78,mid*.6+big*.4)*${floor ? '.42' : '.5'});
        float cr=abs(texture2D(uN,q*.052+.41).r-.5); st*=1.-.45*smoothstep(.0055,.0015,cr)*step(.5,big);
        ${floor ? '' : 'float moss=smoothstep(.55,.8,texture2D(uN,q*.12+.9).r)*smoothstep(.5,.9,vWn.y+.2)*.45; st=mix(st,vec3(.16,.165,.07),moss);'}
        vec3 br=k*mix(.66,1.12,smoothstep(.2,.76,mid*.55+fine*.45)); br=mix(br,br*vec3(.84,.94,.88),smoothstep(.62,.8,big)*.4);
        k=mix(st,br,metal);`}
        diffuseColor.rgb=k; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 wn=normalize(vWn); float back=clamp(.5-.5*dot(wn,uSunward),0.,1.), low=smoothstep(-24.,-2.,vWp.y);
        totalEmissiveRadiance+=diffuseColor.rgb*uBounce.rgb*uBounce.w*(back*(.55-.35*wn.y)+.06)*mix(.25,1.,low); }`);
  };
  return m;
}
let yard, cliff;
export function yardMat() { const { map, normalMap } = propMat(); return (yard ??= weathered(pbr({ map, normalMap }, 'metal'), 'yard')); }
export function rockMat() { return (cliff ??= weathered(pbr({}, 'stone'), 'rock', { rock: true })); }
