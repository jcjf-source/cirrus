// The scenery that belongs to one realm, built to concept-art/props (tools/props.mjs) and fetched when its realm is.
//   await fetchProps('shelf')                    before a court is raised: true once it is all here
//   propHere('gate')                             until then, whatever stood in for it
//   prop('gate')                                 a Group; its moving parts are children by name, turning about their own hinges
//   scatter('tree', [{ x, y, z, yaw, scale }])   many of one thing: a draw call for each of its parts, however many there are
//   propGeo('stake')                             the bare geometry, for whoever builds an instanced mesh of their own
// Metres, from the middle of what it stands on; +z looks at the middle of the court. Geometry and material are shared: dispose of neither.
import { T, pbr } from './gfx.js';
import { sheet } from './painted.js';
import { sceneryBundle } from './scenery_load.js';
import { seeThrough, wind } from './props.js';
import { lots } from './parcel.js';
import { candlelit } from './candle_field.js';

const FETCH = {
  shelf: () => import('./mesh/props_shelf.js'),
  orchards: () => import('./mesh/props_orchards.js'),
  lamps: () => import('./mesh/props_lamps.js'),
  halls: () => Promise.all([import('./mesh/halls/common.js'), import('./mesh/sockets_halls.js')]).then(([m, s]) => ((NIGHT_RECORDS.halls = s.default), m)), // what the eleven stages of the lamps have in common (lamp_halls.js); the rest: fetchStage
  stair: () => import('./mesh/props_stair.js'),
  sea: () => import('./mesh/props_sea.js'),
  hours: () => import('./mesh/props_hours.js'),
  ivory: () => import('./mesh/props_ivory.js'),
  foundry: () => import('./mesh/props_foundry.js'),
  archive: () => import('./mesh/props_archive.js'),
  winter: () => import('./mesh/props_winter.js'),
  garden: () => import('./mesh/props_garden.js'),
  unsetting: () => import('./mesh/props_unsetting.js'),
};
const SOCKETS = {
  lamps: () => import('./mesh/sockets_lamps.js'),
  stair: () => import('./mesh/sockets_stair.js'),
};
export const NIGHT_RECORDS = {}; // the sockets of a set that is built with another realm's stage
const PAINT = { halls: 'lamps' }; // whose painting a set is cut from, where it has none of its own
const asked = {}, here = {}, mats = {}, stages = {};
// A borrowed palette never opts a voyage into the architecture of another realm.
// Leave a failed bundle entirely on the original scenery until the next load.
const stageFiles = realm => SOCKETS[realm] ? [
  import('./night_stage.js'), SOCKETS[realm](), sheet(`art/prop/floor-${realm}.jpg`, true),
] : [];
export const nightStage = (world, realm, more) => stages[realm]?.(world, more);
export const PROP_REALMS = Object.keys(FETCH);
export const fetchProps = (realm) =>
  !FETCH[realm]
    ? Promise.resolve(false)
    : (asked[realm] ??= sceneryBundle([FETCH[realm](), sheet(`art/prop/${PAINT[realm] ?? realm}.webp`), ...stageFiles(realm)],
        ([m, , stage, sockets, floor]) => {
          take(realm, m.default);
          if (stage) stages[realm] = (world, more) => stage.nightStage(world, realm, more ? { ...sockets.default, ...more } : sockets.default, floor);
          return true;
        },
        (e) => {
          delete asked[realm]; // so that it can be asked for again
          console.warn(e);
          return false;
        },
      ));
const take = (realm, set) => { for (const [name, parts] of Object.entries(set)) here[name] ??= { realm: PAINT[realm] ?? realm, parts, geo: {} }; };
// What one of those stages has of its own (tools/halls_parts.mjs shares it out)
export const fetchStage = (slug) => (asked['halls/' + slug] ??= import(`./mesh/halls/${slug}.js`).then((m) => { take('halls', m.default); return true; }, (e) => { delete asked['halls/' + slug]; console.warn(e); return false; }));
export const propHere = (name) => !!here[name];
export const propParts = (name) => Object.keys(here[name].parts);

const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export function propGeo(name, part = 'main') {
  const { parts, geo } = here[name];
  if (geo[part]) return geo[part];
  const o = parts[part], g = new T.BufferGeometry(), P = new Uint16Array(bytes(o.p).buffer),
    set = (key, a, n, norm) => g.setAttribute(key, new T.BufferAttribute(a, n, norm));
  set('position', Float32Array.from(P, (v, i) => o.lo[i % 3] + (v / 65535) * (o.hi[i % 3] - o.lo[i % 3])), 3);
  set('normal', Float32Array.from(new Int8Array(bytes(o.n).buffer), (v) => v / 127), 3);
  set('uv', new Uint16Array(bytes(o.t).buffer), 2, true);
  set('color', bytes(o.c), 3, true);
  // how far the wind takes it; always there, so that these may be merged
  set('sway', o.s ? Float32Array.from(bytes(o.s), (v) => v / 255) : new Float32Array(P.length / 3), 1);
  g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(o.i).buffer), 1));
  g.userData.keep = true;
  return (geo[part] = g);
}

// The painting lit like the masonry round it: the same grain, the same gold, the same wind, and the hole where the hero stands behind
const TARGETS = new Set(['basin', 'masonPanel', 'blueUrn', 'cloche', 'stake', 'boughFoot', 'biteTeeth']); // these stay solid in front of the hero
export function propMat(realm, solid = false) {
  const key = realm + (solid ? ' solid' : '');
  if (mats[key]) return mats[key];
  const mat = (mats[key] = pbr({ map: sheet.now(`art/prop/${realm}.webp`), alphaTest: 0.5, side: T.DoubleSide }, 'metal'));
  mat.color.setScalar(255 / 200); // the colours are packed with room to spare above white
  mat.userData.keep = true;
  mat.onBeforeCompile = (s) => {
    if (solid) s.vertexShader = 'attribute float sway;\n' + s.vertexShader;
    else seeThrough(s);
    if (realm === 'lamps') candlelit(s, s.wide ? .7 : 1.05, s.wide ? [1.8, 1.05, .5] : [1.95, 1.06, .44], s.wide);
    // Blossom in the shade keeps its own pink: as dark as the shadow makes it, but not as blue
    s.vertexShader = 'varying float vPetal;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPetal=step(.001,sway);');
    s.fragmentShader = 'varying float vPetal;\n' + s.fragmentShader;
    // a petal is lit from the side it was told to be, whichever side it is seen from
    s.fragmentShader = s.fragmentShader
      .replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace(/float faceDirection = [^;]+;/, 'float faceDirection = 1.;'))
      .replace('#include <opaque_fragment>', `vec3 LU=vec3(.3,.59,.11); vec3 PK=diffuseColor.rgb*vec3(1.1,.99,.84); outgoingLight=mix(outgoingLight,PK*dot(outgoingLight,LU)/max(dot(PK,LU),.02),.9*step(.5,vPetal));
      outgoingLight+=diffuseColor.rgb*(vPetal>.5?vec3(.3,.25,.21):vec3(.1))*(1.-metalnessFactor);
#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'realmprop' + solid + (realm === 'lamps' ? ' candlelit' : '');
  return mat;
}

// Sample the painted tile in place. Animate highlights along the falling
// ribbons and spread ripples from the radius where each tier lands.
// The mirror pool is a flat sheet at 0.255 m. The first fountain tier
// starts at 0.93 m, so both can use one material and a single program.
let water;
function flowingWater() {
  if (water) return water;
  water = pbr({ map: propMat('shelf').map, roughness: 0.25, metalness: 0.18,
    side: T.DoubleSide, alphaTest: 0.5 }, 'soft');
  water.userData.keep = true;
  water.customProgramCacheKey = () => 'fountain-water';
  water.onBeforeCompile = s => {
    seeThrough(s);
    s.uniforms.flowTime = wind;
    s.vertexShader = 'varying vec4 vWater;\n' + s.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      float jet = max(1.0 - step(0.8, normal.y), step(3.69, position.y));
      vWater = vec4(position, jet);
      float wav = sin(10.0 * w + position.y * 17.0 + dot(position.xz, vec2(3., 5.)));
      transformed.xz += jet * 0.012 * wav * position.xz;
      transformed.y += (1.0 - jet) * 0.009 * wav;
    `);
    s.fragmentShader = 'uniform float flowTime; varying vec4 vWater;\n' +
      s.fragmentShader.replace('#include <opaque_fragment>', `
        float yWater = vWater.y;
        bool pool = yWater < 0.5;
        float landing = pool ? 0.0 : (yWater < 1.5 ? 1.376 : (yWater < 3.0 ? 0.67 : 0.27));
        float dWater = abs(length(vWater.xz) - landing);
        float wave = pool ? cos(14.0 * dWater - 3.1 * flowTime) : cos(32.0 * dWater - 6.2 * flowTime);
        float streak = sin(17.0 * yWater + 12.0 * flowTime + dot(vWater.xz, vec2(9., 7.)));
        float shine = mix((0.25 + 0.75 * smoothstep(0.48, 1., wave)) * exp(-3.8 * dWater),
                          0.3 + 0.7 * smoothstep(0., 1., streak), vWater.w);
        if (pool) shine = 0.34 * smoothstep(0.66, 1.0, wave) * (1.0 - smoothstep(0.7, 1.84, dWater));
        outgoingLight += vec3(0.23, 0.54, 0.69) * shine;
        #include <opaque_fragment>
      `);
  };
  return water;
}

// The silver spills share a painting with the pool. Move the glints up
// the inside, over the rim and down the stone without sliding the UVs.
let silver;
function quicksilver() {
  if (silver) return silver;
  const map = propMat('shelf').map;
  silver = new T.MeshStandardMaterial({
    map, vertexColors: true, alphaTest: 0.5, color: 0xfffaf2, metalness: 0.4, roughness: 0.22,
    emissive: 0xd6d4d0, emissiveMap: map, emissiveIntensity: 0.5,
  });
  silver.userData.keep = true;
  silver.customProgramCacheKey = () => 'basin-quicksilver';
  silver.onBeforeCompile = s => {
    s.uniforms.flowTime = wind;
    s.vertexShader = 'varying vec4 vSilver;\n' + s.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      float radius = length(position.xz);
      float path = radius < 2.08 ? position.y - 0.925 : radius - 1.88 + max(0., 1.106 - position.y);
      vSilver = vec4(position, abs(position.y - 0.93) < 0.001 ? -1.0 : path);
    `);
    s.fragmentShader = 'uniform float flowTime; varying vec4 vSilver;\n' +
      s.fragmentShader.replace('#include <opaque_fragment>', `
        bool pool = vSilver.w < 0.0;
        float phase = pool ? 16.0 * length(vSilver.xz) - 4.2 * flowTime : 21.0 * vSilver.w - 8.5 * flowTime;
        phase += 0.7 * sin(dot(vSilver.xz, vec2(7.0, 11.0)) + 2.0 * flowTime);
        float gleam = smoothstep(0.72, 1.0, cos(phase));
        outgoingLight += vec3(0.60, 0.80, 1.0) * gleam * (pool ? 0.20 : 0.53);
        #include <opaque_fragment>
      `);
  };
  return silver;
}

const dressed = (m, name, part) => {
  if (part === 'water') m.material = flowingWater();
  if (part === 'quicksilver') m.material = quicksilver();
  m.name = part === 'main' ? name : part;
  m.castShadow = part !== 'water' && part !== 'quicksilver';
  m.receiveShadow = true;
  return m;
};
export function prop(name) {
  const { realm, parts } = here[name], g = new T.Group();
  g.name = name;
  for (const part in parts) {
    const m = dressed(new T.Mesh(propGeo(name, part), propMat(realm, TARGETS.has(name))), name, part);
    if (parts[part].at) m.position.fromArray(parts[part].at);
    g.add(m);
  }
  return g;
}
const M = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), O = new T.Vector3(), S = new T.Vector3(), OFF = new T.Vector3();
export function scatter(name, places, only, perBatch) {
  const { realm, parts } = here[name], g = new T.Group();
  g.name = name;
  for (const part in parts) {
    if (only && !only.includes(part)) continue;
    const geo = propGeo(name, part);
    // a long rail is hung in lengths, so that the far side of an island need not be drawn
    const limit = perBatch ?? Math.max(8, 40000 / geo.index.count);
    for (const ids of lots(places.length, places.map((p) => p.x ?? 0), places.map((p) => p.z ?? 0), limit)) {
      const m = dressed(new T.InstancedMesh(geo, propMat(realm), ids.length), name, part);
      Array.from(ids, (i) => places[i]).forEach(({ x = 0, y = 0, z = 0, yaw = 0, scale = 1, scaleX = scale }, i) => {
        Q.setFromAxisAngle(UP, yaw);
        S.set(scaleX, scale, scale);
        OFF.fromArray(parts[part].at ?? [0, 0, 0]).multiply(S).applyQuaternion(Q);
        m.setMatrixAt(i, M.compose(O.set(x, y, z).add(OFF), Q, S));
      });
      m.computeBoundingSphere();
      g.add(m);
    }
  }
  return g;
}
