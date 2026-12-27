// What fell off the biggest saint in the Hall of Thank-Yous: a colossal marble head that weeps gold, after concept-art/props/turnaround_fallen_weeping_head.jpg.
// Sculpted by tools/weeper.py, painted by tools/skin_weeper.py. Fetched only for a voyage that passes her (js/game.js), one mesh and one draw.
//   weeper(x, z, turn, bright)   the mesh, already lying on the floor among what broke off with her; empty until she has arrived
import { T, pbr } from './gfx.js';
import { unpack } from './mesh.js';
import { sheet } from './painted.js';
import { sceneryBundle } from './scenery_load.js';
import { seeThrough } from './props.js';

const SKIN = 'art/prop/weeper.webp', SLOPE = 'art/prop/weeper_n.webp';
let asked, here;
export const fetchWeeper = () =>
  (asked ??= sceneryBundle([import('./mesh/weeper.js'), sheet(SKIN), sheet(SLOPE)],
    ([m, skin, slope]) => {
      slope.colorSpace = T.NoColorSpace;
      here = { head: m.default.head, skin, slope, mats: {} };
      return true;
    },
    (e) => {
      asked = null; // so that she can be asked for again
      console.warn(e);
      return false;
    },
  ));

// `paint`: a place on the sheet, and whether its slope is on the second sheet too (the marble) or only in the corners (the metal).
// The alpha of the sheet says how much is metal: the crown, the iron through it, her tears and the gold that mends her.
function skin(bright) {
  const key = bright ? 'day' : 'dusk';
  if (here.mats[key]) return here.mats[key];
  const m = (here.mats[key] = pbr({ roughness: 0.5 }, 'soft'));
  m.userData.keep = true;
  m.color.setScalar(bright ? 1.18 : 1);
  m.onBeforeCompile = (s) => {
    seeThrough(s);
    s.uniforms.uArt = { value: here.skin };
    s.uniforms.uSlope = { value: here.slope };
    s.vertexShader = 'attribute vec4 paint; varying vec4 vPaint;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaint=paint;');
    s.fragmentShader =
      'varying vec4 vPaint; uniform sampler2D uArt; uniform sampler2D uSlope; uniform mat3 normalMatrix; float gilt=0., ore=0.;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `{ vec4 a=texture2D(uArt,vPaint.xy); ore=smoothstep(.62,.92,a.a); vec3 c=a.rgb; float l=dot(c,vec3(.3,.59,.11));
            gilt=ore*smoothstep(.3,.55,(c.r-c.b)/max(c.r,.001));
            c=mix(c,mix(c*2.1,vec3(2.9,1.9,.7)*l,.4),gilt); c=mix(c,c*1.3+.012,ore-gilt); diffuseColor.rgb*=c*vColor; }`,
        )
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n{ float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)); roughnessFactor=mix(mix(.72,.4,smoothstep(.12,.55,l)),mix(.42,.27,gilt),ore); }')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(.6*ore,.82,gilt);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(vPaint.z>.5) normal=normalize(normalMatrix*(texture2D(uSlope,vPaint.xy).xyz*2.-1.));')
        // light sinks a little way into marble; what she weeps has not quite gone out
        .replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*(1.-ore)*vec3(.05,.045,.04)+diffuseColor.rgb*gilt*(vPaint.z>.5?.34:.09);\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'weeper';
  return m;
}

export function weeper(x, z, turn, bright = false) {
  const m = new T.Mesh();
  m.name = 'weeper';
  m.position.set(x, 0, z);
  m.rotation.y = turn;
  m.castShadow = m.receiveShadow = true;
  const dress = () => {
    m.geometry = unpack(here.head);
    m.material = skin(bright);
    m.visible = true;
  };
  if (here) dress();
  else {
    m.visible = false;
    fetchWeeper().then((ok) => ok && dress());
  }
  return m;
}
