// At grazing angles a uniform fog colour leaves a hard seam wherever a
// pier meets the painted cloud sea. Continue the eye ray to that sheet and
// sample the same moving cloud. Only the deep supports need this material.
import { pbr } from '../gfx.js';
import { propMat, seeThrough } from '../props.js';
import { SEA, SEA_SURFACE, seaPaint } from '../sky.js';

export function pierStone(w) {
  const { map, normalMap } = propMat();
  const m = pbr({ map, normalMap }, 'metal');
  return inCloud(w, m, seeThrough);
}

export function inCloud(w, m, prepare) {
  m.defines ??= {};
  const paints = seaPaint(w.pal, w.time, w.rich);
  m.defines.STORM = 1;
  m.defines.NIGHT = 1;
  m.onBeforeCompile = q => {
    prepare?.(q);
    Object.assign(q.uniforms, paints);
    q.fragmentShader =
      SEA_SURFACE +
      q.fragmentShader.replace(
        '#include <fog_fragment>',
        `#include <fog_fragment>
      #ifdef USE_FOG
        if(vFP.y < -1.) {
          vec3 ray = vFP - cameraPosition;
          vec3 p = cameraPosition + ray * ((cameraPosition.y - ${SEA.toFixed(1)}) / max(-ray.y,.01));
          float drift = 1.43*sin(vFP.x*.116 + t*.21 + sin(vFP.z*.13)*1.74);
          float distant = smoothstep(140.,275.,vFogDepth);
          float mist = 1. - smoothstep(${(SEA + 2).toFixed(1)}+distant*5., -10.5+distant*8., vFP.y+drift);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(seaAt(p,1.),1.)).rgb, mist);
        }
      #endif`
      );
  };
  m.customProgramCacheKey = () => (prepare ? 'ivory-pier' : 'ivory-range');
  return m;
}
