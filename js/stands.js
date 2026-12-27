// What stands about and was sculpted to a painting of its own (concept-art/props, tools/statue_kit.py): the saint, the angel, the haetae, the hart,
// the elder tree and the altar of the old dark. Each is one mesh with its own colour sheet and slopes, fetched before the island that shows it.
//   await fetchStands(['saint', 'elder'])     true once they are all here
//   standHere('saint')                        until then, whatever stood in for it
//   stand('altar', 'gem', bright)             a mesh of one part of it; geometry and material are shared: dispose of neither
//   standAt('altar', 'gem')                   where that part is hung
//   kit.stand('saint', matrix)                puts one where a Kit is being built (js/props.js); raiseStands(kit, mesh, group, bright) brings
//                                             them all into the world once that kit has become a mesh
import { T, pbr } from './gfx.js';
import { unpack } from './mesh.js';
import { sheet } from './painted.js';
import { sceneryBundle } from './scenery_load.js';
import { seeThrough } from './props.js';

const MESH = {
  saint: () => import('./mesh/stand_saint.js'),
  angel: () => import('./mesh/stand_angel.js'),
  haetae: () => import('./mesh/stand_haetae.js'),
  hart: () => import('./mesh/stand_hart.js'),
  elder: () => import('./mesh/stand_elder.js'),
  altar: () => import('./mesh/stand_altar.js'),
};
export const STANDS = Object.keys(MESH);
// warm: how much of the painting's colour glows by itself where it is bright and orange (candles, embers)
const LOOK = { elder: { warm: 1.6, rough: 0.12 } };
const asked = {}, here = {};
const one = (k) =>
  (asked[k] ??= sceneryBundle([MESH[k](), sheet(`art/prop/stand_${k}.webp`), sheet(`art/prop/stand_${k}_n.webp`)],
    ([m, skin, slope]) => {
      slope.colorSpace = T.NoColorSpace;
      here[k] = { parts: m.default, skin, slope, mats: {} };
      return true;
    },
    (e) => {
      delete asked[k]; // so that it can be asked for again
      console.warn(e);
      return false;
    },
  ));
export const fetchStands = (kinds) => sceneryBundle(kinds.map(one), (a) => a.every(Boolean));
export const standHere = (k) => !!here[k];
export const standAt = (k, part) => here[k].parts[part].at ?? [0, 0, 0];

// `paint`: a place on the sheet, and whether its slope is on the second sheet too. The alpha of the sheet says how much is metal.
function skin(k, bright) {
  const H = here[k], key = bright ? 'day' : 'dusk', { warm = 0, rough = 0 } = LOOK[k] || {};
  if (H.mats[key]) return H.mats[key];
  const m = (H.mats[key] = pbr({ roughness: 0.5 }, 'soft'));
  m.userData.keep = true;
  m.color.setScalar(bright ? 1.18 : 1);
  m.onBeforeCompile = (s) => {
    seeThrough(s);
    s.uniforms.uArt = { value: H.skin };
    s.uniforms.uSlope = { value: H.slope };
    // slopes are kept as they lie on the statue, so they turn with it
    s.vertexShader =
      'attribute vec4 paint; varying vec4 vPaint; varying mat3 vTurn;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vPaint=paint; vTurn=normalMatrix;`,
      );
    s.fragmentShader =
      'varying vec4 vPaint; varying mat3 vTurn; uniform sampler2D uArt; uniform sampler2D uSlope; float gilt=0., ore=0.;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `{ vec4 a=texture2D(uArt,vPaint.xy); ore=smoothstep(.62,.92,a.a); vec3 c=a.rgb; float l=dot(c,vec3(.3,.59,.11));
            gilt=ore*smoothstep(.3,.55,(c.r-c.b)/max(c.r,.001));
            c=mix(c,mix(c*2.1,vec3(2.9,1.9,.7)*l,.4),gilt); c=mix(c,c*1.3+.012,ore-gilt); diffuseColor.rgb*=c*mix(vec3(1.),vColor,.7); }`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>\n{ float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)); roughnessFactor=mix(mix(.8,.56,smoothstep(.12,.55,l))+${rough.toFixed(2)},mix(.42,.27,gilt),ore); }`,
        )
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(.6*ore,.82,gilt);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(vPaint.z>.5) normal=normalize(vTurn*(texture2D(uSlope,vPaint.xy).xyz*2.-1.));')
        // Light sinks a little way into marble, and gold never quite goes out. The sun stands in the north and the camera in the south: what it
        // sees of a statue is mostly the side turned from the sun, which the pale floor lights from below, most of all where all is white
        .replace(
          '#include <opaque_fragment>',
          `outgoingLight+=diffuseColor.rgb*(1.-ore)*${bright ? 'vec3(.62,.62,.64)' : 'vec3(.21,.195,.18)'}+diffuseColor.rgb*gilt*(vPaint.z>.5?.3:.09);
          ${warm ? `{ vec3 c=texture2D(uArt,vPaint.xy).rgb; outgoingLight+=c*smoothstep(.45,.9,c.r)*smoothstep(.35,.7,(c.r-c.b)/max(c.r,.001))*${warm.toFixed(2)}; }` : ''}
#include <opaque_fragment>`,
        );
  };
  m.customProgramCacheKey = () => 'stand' + warm + rough + key;
  return m;
}
export function stand(k, part = 'main', bright = false) {
  const m = new T.Mesh(unpack(here[k].parts[part]), skin(k, bright));
  m.name = k;
  m.castShadow = m.receiveShadow = true;
  return m;
}
const FIT = { saint: 1.06, angel: 1.08 }; // as tall as those whose places they took
export function raiseStands(kit, mesh, group, bright = false) {
  mesh.updateMatrix();
  for (const [k, m] of kit.stands) {
    const o = stand(k, 'main', bright);
    m.clone().premultiply(mesh.matrix).decompose(o.position, o.quaternion, o.scale);
    o.scale.multiplyScalar(FIT[k] ?? 1);
    group.add(o);
  }
}
