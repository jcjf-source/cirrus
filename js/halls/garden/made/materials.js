// The bronze armatures and the walk share the same two reflected suns.
// Only horizontal pools at the reflection plane sample the live scene.
// High basins and low graphics settings use the two-colour sky instead.
import { T, pbr } from '../../../gfx.js';
import { EVEN } from '../../../fxkit.js';
import { reflection } from '../../../polish.js';
import { gardenSuns } from '../../realms/suns.js';
import { picture } from './textures.js';
import { cloudBank, mistColour } from './light.js';
import { shaft, shaftHead } from './shaft.js';
import { printHead, prints } from './footprints.js';
import { ceiling } from './reflections.js';

const base = `
varying vec3 vGarden;
uniform vec3 west, east;
uniform sampler2D damp;
uniform float season;
float grainAt(vec2 uv){return texture2D(damp,uv).r;}
float weather(vec3 p){
  vec2 q=p.xz+vec2(.41,.85)*p.y;
  return .58*grainAt(q*.035)+.26*grainAt(q*.14)+.16*grainAt(q.yx*.5);
}
vec3 flash(vec3 dir, float focus) {
  float a=pow(max(0.,dot(dir,west)),focus);
  float b=pow(max(0.,dot(dir,east)),focus);
  return a*vec3(1.,.63,.27)+b*vec3(.67,.72,1.);
}`;
const view = `
vec3 nGarden=inverseTransformDirection(normal,viewMatrix);
vec3 eyeGarden=normalize(cameraPosition-vGarden);
vec3 reflected=reflect(-eyeGarden,nGarden);
float fresnel=1.-abs(dot(nGarden,eyeGarden));
`;
const stain = `
float patina=weather(vGarden);
float dampness=smoothstep(.42,.735,patina);
diffuseColor.rgb*=1.12-.42*dampness;
`;
// The low chambers look into both suns. A cool reflection along wet
// wood picks out the exposed roots even on the unlit side of the arch.
const rootLight = view+`
float wax=smoothstep(.26,.79,diffuseColor.r);
outgoingLight+=diffuseColor.rgb*vec3(.78,.9,1.)*wax*(.171+.49*fresnel*fresnel);
`;
const stone = `
float lichen=smoothstep(.604,.77,patina+.104*grainAt(vGarden.xz*.43))*.61;
diffuseColor.rgb*=mix(vec3(1.),vec3(.48,.61,.4),lichen);
`;
const metal = view+`
float edge=pow(fresnel,3.);
float sky=mix(.13,.55,smoothstep(-.4,.86,reflected.y));
float band=grainAt(reflected.xz*.29+vGarden.xz*.019);
outgoingLight+=diffuseColor.rgb*(sky*(.29+.77*band)+.1*edge+flash(reflected,46.)*.99);
`;
const plant = view+`
float veil=pow(fresnel,2.);
vec3 scattered=flash(-eyeGarden,8.);
outgoingLight+=diffuseColor.rgb*(.13+.29*veil+scattered*.92);
`;
const glass = view+`
float frost=smoothstep(.57,.73,weather(vGarden));
float glint=grainAt(reflected.xz*.24+vGarden.xz*.014);
float reflectionWeight=.09+.54*pow(fresnel,2.);
vec3 silver=mix(vec3(.09,.128,.19),vec3(.7,.766,.8),glint);
vec3 glare=flash(reflected,21.)*.36+flash(reflected,198.)*1.51;
outgoingLight=mix(outgoingLight*.55+diffuseColor.rgb*.1,silver,reflectionWeight)+glare;
diffuseColor.a=clamp(.172+reflectionWeight*.62+frost*.128+glare.g*.87,0.,.85);
`;

// The large conservatories use backed glass. Under their white ribs
// every sash is divided into small leaded panes. Paint the narrow bars
// with a filtered edge so they stay quiet across a hundred metres.
const glazing = view+`
vec2 pane=vMapUv*vec2(2.09,1.57);
vec2 width=clamp(fwidth(pane)*.66,vec2(.002),vec2(.34));
vec2 dist=abs(fract(pane-.5)-.5);
vec2 lattice=1.-smoothstep(vec2(.023)-width,vec2(.023)+width,dist);
float lead=max(lattice.x,lattice.y);
float wavering=grainAt(floor(pane)*.153+vec2(.13,.26));
float overcast=grainAt(reflected.xz*.63+vGarden.y*.01);
float high=smoothstep(-.18,.61,reflected.y);
float warm=smoothstep(.43,.68,weather(vGarden)+.11*(wavering-.5));
vec3 room=mix(vec3(.012,.028,.025),vec3(.154,.079,.032),warm);
float shine=.33*high+.23*wavering+.21*pow(fresnel,2.);
vec3 skyGlass=mix(vec3(.07,.123,.15),vec3(.51,.47,.415),overcast);
vec3 panes=mix(room,skyGlass,shine)+.2*outgoingLight;
panes+=flash(reflected,44.)*.82+vec3(.087,.061,.024)*warm*wavering;
outgoingLight=mix(panes,outgoingLight*.48+vec3(.078,.07,.056),lead);
`;

// Across the pools the mullions stand in front of warm propagation
// houses and cool, north-facing galleries. Use the same divisions for
// the eaves and the glazing, with individual highlights in small panes.
const sash = view+`
vec2 cell=vMapUv*vec2(3.6,2.47);
vec2 size=clamp(fwidth(cell)*.69,vec2(.002),vec2(.4));
vec2 dist=abs(fract(cell-.5)-.5);
vec2 joint=1.-smoothstep(vec2(.023)-size,vec2(.023)+size,dist);
float lead=max(joint.x,joint.y);
float wax=grainAt(floor(cell)*.13);
float sheen=grainAt(reflected.xz*.29+wax*.24+vGarden.y*.022);
float mist=smoothstep(.41,.68,weather(vGarden)+.14*(wax-.5));
vec3 house=diffuseColor.rgb*(.048+.69*mist*mist+.247*wax);
vec3 sky=vec3(.31,.37,.52)*(.2+sheen)+flash(reflected,33.)*.61;
float silver=(.23+.28*sheen)*smoothstep(-.26,.54,reflected.y)+.24*pow(fresnel,2.);
outgoingLight=mix(mix(house,sky,silver)+outgoingLight*.12,vec3(.042,.036,.029),lead);
`;

const poolHead = `
uniform sampler2D uMirror;
uniform mat4 uMirrorM;
uniform float uMirrorOn,waterline;
`;
// A soft scatter in the film over the buried iris. Against the dark
// reflection the boots would otherwise merge with the roots above.
const scatter = `
float traceRadius=length(vGarden.xz-footfall);
float scatter=(1.-smoothstep(.83,2.18,traceRadius))*(.84+.29*slip.y);
outgoingLight+=vec3(.227,.302,.349)*scatter;
`;
const pool = (still=false,iris=false)=>view+`
${still?'vec2 slip=vec2(0.);':`
vec2 stream=vec2(.014,.018)*season;
vec2 bank=vGarden.xz*vec2(.14,.21);
vec2 slip=vec2(grainAt(bank+stream),grainAt(bank.yx*.87-stream))-.5;
slip+=.39*(texture2D(damp,bank*2.47+slip*.14+stream.yx).rg-.5);
`}
vec3 r=normalize(reflected+vec3(slip.x,0.,slip.y)*.13);
float shine=pow(fresnel,2.);
vec3 lake=mix(vec3(.006,.021,.028),vec3(.032,.07,.09),.48+slip.x);
vec3 seen=mix(vec3(.18,.21,.235),vec3(.045,.055,.105),smoothstep(.01,.63,r.y));
seen*=.48+grainAt(r.xz*.24+slip*.12);
${iris||still?`
if (uMirrorOn<.01 && cameraPosition.y>waterline){
  vec2 slope=-eyeGarden.xz/max(.015,eyeGarden.y)+slip*.044;
  seen=underGlass(seen,slope)*(.81+.32*grainAt(vGarden.xz*.137));
}`:''}
if (uMirrorOn>.01 && abs(vGarden.y-waterline)<.11 && cameraPosition.y>waterline){
  vec4 uvw=uMirrorM*vec4(vGarden,1.);
  vec2 q=uvw.xy/uvw.w+slip*${iris?'.003':'.024'};
  vec2 limit=min(q,1.-q);
  float fade=smoothstep(0.,.047,min(limit.x,limit.y));
  seen=mix(seen,min(texture2D(uMirror,q).rgb,vec3(2.)),fade*uMirrorOn);
}
vec3 sparkle=flash(r,64.)*.24+flash(r,740.)*.98;
outgoingLight=lake+seen*vec3(.63,.79,.94)*(${iris?'.73+.22':still?'.48+.48':'.24+.58'}*shine)
  +sparkle*${iris?'.09':'1.'}+outgoingLight*${iris?'.045':'.145'};
`;
const fall = `
// Two horizontal projections keep the streaks fine even on a diagonal
// sill. Motion is down the sheet, with fine water moving faster.
vec2 bank=vGarden.xz;
float drift=vGarden.y*.062+season*.41;
vec2 run=vec2(dot(bank,vec2(.71,.29)),drift);
vec2 thread=vec2(dot(bank,vec2(-.31,.79)),drift*1.37);
float crease=grainAt(bank*.34);
float white=grainAt(run)+grainAt(thread)+grainAt(run*vec2(3.6,1.8)+crease*.06);
float spray=smoothstep(1.26,1.91,white+.19*crease);
outgoingLight=mix(vec3(.047,.112,.132),vec3(.63,.749,.787),spray);
outgoingLight+=.28*smoothstep(1.76,2.12,white);
diffuseColor.a=.43+.43*spray;
`;
const walk = view+`
float wet=smoothstep(.488,.677,patina);
float reflectionWeight=.012+(.115*wet+.032)*pow(fresnel,2.);
outgoingLight+=reflectionWeight*(vec3(.29,.32,.4)+flash(reflected,19.)*.38);
`;
// Keep the stone and its inset metal legible against both low suns.
const matt='outgoingLight-=reflectedLight.directSpecular*.62;';
// Broad moving bands from the high lens cross the lower walk only.
const bars=walk+`
float slat=dot(vGarden.xz,vec2(.83,-.52))+.16*season+.075*patina;
float width=abs(fract(slat*.157)-.5);
float caustic=1.-smoothstep(.076,.118,width);
outgoingLight*=.72+.41*caustic;
outgoingLight+=vec3(1.,.79,.46)*(.071*caustic+.23*(1.-smoothstep(.001,.018,abs(width-.092))));
`;
const washed=walk+`
float puddles=smoothstep(.27,.67,patina);
outgoingLight*=1.-.29*puddles;
outgoingLight+=puddles*(vec3(.057,.073,.093)+flash(reflected,51.)*.67)*(.64+fresnel);
`;
const films = {
  stone:  {pic:'stone',colour:stain+stone},
  wall:   {pic:'wall',colour:stain+stone},
  flags:  {pic:'marble',colour:stain+stone,light:walk},
  paving: {pic:'paving',colour:stain+stone,light:walk},
  washed: {pic:'paving',colour:stain,light:washed},
  lens:   {pic:'paving',colour:stain,light:bars},
  mosaic: {pic:'marble',colour:stain,light:walk+matt},
  metal:  {pic:'metal',metalness:.84,colour:stain,light:metal},
  inlay:  {pic:'metal',metalness:.56,colour:stain,light:metal+matt},
  cloth:  {pic:'cloth',both:true,colour:stain},
  leaf:   {pic:'leaf',both:true,light:plant},
  bloom:  {pic:'bloom',both:true,light:plant+'outgoingLight+=diffuseColor.rgb*.32;'},
  bark:   {pic:'bark',colour:stain},
  soil:   {pic:'soil',colour:stain},
  glow:   {pic:'glass',both:true,light:'outgoingLight=diffuseColor.rgb*2.68;'},
  glass:  {pic:'glass',transparent:true,both:true,light:glass},
  glazing:{pic:'glass',both:true,light:glazing},
  sash:   {pic:'glass',both:true,light:sash},
  water:  {pic:'glass',light:pool(),head:poolHead},
  shallows:{pic:'glass',light:pool()+'outgoingLight+=reflectedLight.directDiffuse*(.76+.29*slip.x);',head:poolHead},
  mirror: {pic:'glass',light:pool()+'outgoingLight+=vec3(.014,.029,.042);',head:poolHead},
  iris:   {pic:'glass',light:pool(false,true)+scatter+'outgoingLight+=vec3(.005,.014,.022);',
           head:poolHead+ceiling+'uniform vec2 footfall;'},
  still:  {pic:'glass',light:pool(true),head:poolHead+ceiling},
  shaft:  {pic:'glass',light:shaft,head:shaftHead},
  fall:   {pic:'glass',transparent:true,light:fall},
};

// Diffuse light from the glass fills the deepest architectural shadows.
// Limit the bounce to the active floor. Both suns still cast their full
// silhouettes along the rim and throughout the two sundial stages.
const fillFloor = T.ShaderChunk.lights_fragment_begin.replace(
  'directionalLightShadow.shadowIntensity,',
  'directionalLightShadow.shadowIntensity * gardenShade,');
const floorMaterials=new Set(['paving','mosaic','inlay','flags']);

export function surfaces(w,open,trail) {
  const {folder,main}=w.lay.visit, court=w.lay.at(main);
  const shade=folder==='the-citadel'||folder==='grafting-beds'||folder==='keep-it-dark'||folder==='the-warrant';
  const cache = new Map(), uniforms = {
    ...reflection,
    waterline:{value:0},
    season:w.time,
    gardenMist:{value:mistColour(w)},
    courtCentre:{value:new T.Vector3(court.x,court.y,court.z)},
    damp:EVEN,
    west:{value:new T.Vector3(...gardenSuns.amber).normalize()},
    east:{value:new T.Vector3(...gardenSuns.pearl).normalize()},
  };
  if(folder==='three-signs') {
    const {x,z}=w.lay.at('root-drop-exit');
    uniforms.shaftCentre={value:new T.Vector2(x,z)};
  }
  if(folder==='behind-the-veil') {
    const centre=id=>{
      const {x,z}=w.lay.at(id);
      return {value:new T.Vector2(x,z)};
    };
    uniforms.domeCentre=centre('mirror-vest-n');
    uniforms.clusterCentre=centre('sub-water-mid');
    uniforms.stillCentre=centre('still-cell');
    uniforms.footfall={value:new T.Vector2(1e4,1e4)};
  }
  function surface(name,overhead) {
    if(name==='mirror' && folder==='behind-the-veil')name='iris';
    const fill=shade&&floorMaterials.has(name);
    const tracks=trail&&name==='washed';
    const pale=folder==='behind-the-veil'&&name==='bark';
    const key=name+(overhead?' roof':'')+(fill?' filled '+folder:'')+(tracks?' prints':'')+(pale?' pale':'');
    if (cache.has(key)) return cache.get(key);
    const {pic,metalness=0,both,transparent=false,head='',colour='',light=''}=films[name];
    const rough=light===walk||light===bars||name==='mosaic' ? 'roughnessFactor=max(.64,roughnessFactor);' :
      light===washed ? 'roughnessFactor=clamp(roughnessFactor-.27,.19,.52);' :
      name==='inlay' ? 'roughnessFactor=max(.57,roughnessFactor);' : '';
    const m=pbr({...picture(pic),metalness,transparent,depthWrite:!transparent,
      side:both?T.DoubleSide:T.FrontSide},'soft');
    m.forceSinglePass=true;
    m.name='Garden · '+name;
    m.customProgramCacheKey=()=> 'Garden of Eclipses '+key;
    m.onBeforeCompile=s=>{
      if(!overhead)open(s);
      Object.assign(s.uniforms,uniforms);
      if(tracks)s.uniforms.steps=trail;
      s.vertexShader='varying vec3 vGarden;\n'+s.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\n vGarden=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader=base+cloudBank+head+(tracks?printHead:'')+'\n'+s.fragmentShader
        .replace('#include <map_fragment>','vec4 glaze=texture2D(map,vMapUv); diffuseColor.rgb*=glaze.rgb;')
        .replace('#include <color_fragment>','#include <color_fragment>\n'+colour)
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor*=glaze.a;'+rough)
        .replace('#include <opaque_fragment>',light+(pale?rootLight:'')+(tracks?prints:'')+'\n#include <opaque_fragment>')
        .replace('#include <fog_fragment>',`#include <fog_fragment>
          #ifdef USE_FOG
          if(vFogDepth>89.) {
            vec3 farCloud=gardensInMist(normalize(vGarden-cameraPosition),damp,season);
            gl_FragColor.rgb=mix(gl_FragColor.rgb,farCloud,smoothstep(89.,285.,vFogDepth));
          }
          #endif`);
      if(fill) {
        s.fragmentShader='uniform vec3 courtCentre;\n'+s.fragmentShader.replace('#include <lights_fragment_begin>',`
          vec3 soil=vGarden-courtCentre;
          float poolOfLight=(1.-smoothstep(${folder==='the-warrant'?'15.,23.':'9.,20.'},length(soil.xz)))*(1.-smoothstep(.08,.28,abs(soil.y)));
          float gardenShade=1.-.8*poolOfLight;
          ${fillFloor}`);
      }
    };
    cache.set(key,m);
    return m;
  }
  return {surface,plane:uniforms.waterline,footfall:uniforms.footfall?.value,
    dispose(){for(const m of cache.values())m.dispose();}};
}
