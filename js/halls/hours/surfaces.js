// The Court keeps the architect's original batch per part and motion. A
// slab, its brass fillet and a clock hand can all use the same draw call.
// UVs are cut before a mechanism is hung on its bearing.
import * as T from '../../three.js';
import { pack } from '../buffers.js';
import { Batch } from '../cathedral/blocks.js';
import { Mason,workshop as build } from '../realms/workshop.js';
import { H } from './kit.js';
import { balustrade,archivolt,keel,ashlar } from './masonry.js';
import { quarry } from './quarry.js';

// Albedo, metalness, roughness and susceptibility to patina.
// The final byte stores tile tints from 0 to 252. The last three values
// distinguish sand, timber and paper without an extra vertex attribute.
const cuts=new Map([
  [H.white, [0xfff4de,0,.34,.20]],
  [H.marble,[0xe8dcc3,0,.41,.42]],
  [H.pale,  [0xcec2af,0,.52,.44]],
  [H.stone, [0xada291,0,.68,.76]],
  [H.base,  [0x736f67,0,.78,.93]],
  [H.seam,  [0x776956,0,.86,.91]],
  [H.slate, [0x4e5157,0,.84,1]],
  [H.shade, [0x2b3a47,0,.77,.9]],
  [H.dark,  [0x293240,.09,.44,.6]],
  [H.ink,   [0x181c26,.17,.36,.42]],
  [H.blue,  [0x315271,.14,.28,.24]],
  [H.iron,  [0x5b5551,.91,.57,.85]],
  [H.bronze,[0xa37142,.94,.43,.78]],
  [H.copper,[0xb36b3c,.94,.39,.68]],
  [H.brass, [0xdba558,.968,.34,.52]],
  [H.gold,  [0xffcf69,1,.27,.18]],
  [H.glass, [0x72b4bf,.32,.19,.15]],
  [H.wood,  [0x86553a,0,.47,.29,254]],
  [H.heartwood,[0x4d2b1e,0,.47,.36,254]],
  [H.paper, [0xffe7b3,0,.81,.12,255]],
  [H.silver,[0xe2eaf6,1,.209,.132]],
  [H.sand,  [0xffce81,0,.62,.18,253]],
]);
const chalk=[0,0,.65,.47];
const a=new T.Vector3(),b=new T.Vector3(),normal=new T.Vector3();
const v=new T.Vector3(),e=new T.Vector3(),side=new T.Vector3();

// Lathed surfaces keep one slope per course. Globes use their exact
// centre, so their highlights pass continuously over the pole.
function polish(normals,i,v,centre,slope=centre[3]){
  const [x,y,z]=centre;
  e.set(v.x-x,v.y-y,v.z-z);
  if(slope!=null){
    const r=Math.hypot(e.x,e.z);
    if(r<.00005)e.set(0,1,0);
    else e.y=r*slope;
  }
  e.normalize();
  normals.setXYZ(i,e.x,e.y,e.z);
}

// Crystal shares the lathe with the metalwork. It gets the same rounded
// profile but retains its own transparency and has no quarry attributes.
class Crystal extends Batch {
  profiles=[];
  face(points,color,k,shape,centre){
    if(centre)this.profiles.push([this.positions.length/3,points.length,centre]);
    super.face(points,color,k);
  }
  mesh(material){
    const mesh=super.mesh(material);
    const {normal,position}=mesh.geometry.attributes;
    for(const [start,n,centre] of this.profiles){
      for(let j=0;j<n;j++)
        polish(normal,start+j,v.fromBufferAttribute(position,start+j),centre,j===1||j===2?centre[4]:centre[3]);
    }
    return mesh;
  }
}

// The distance to each edge is linear over a planar face. Interpolating
// it gives a narrow worn arris in metres, even on mitred paving, without
// subdividing any of the large stones or cutting a line on the diagonal.
class Dressed extends Batch {
  faces=[];
  face(points,color,k=1,shape='cut',centre){
    // Join only vertices that belong to the same weathered surface.
    // Sharing the actual points preserves a hard break at a loose flake.
    if(shape==='weathered'){
      this.beds??=new Map();
      const start=this.positions.length/3;
      for(let j=0;j<points.length;j++){
        const p=points[j];
        if(!this.beds.has(p))this.beds.set(p,[]);
        this.beds.get(p).push(start+j);
      }
      shape='smooth';
    }
    const cut=cuts.get(color)??chalk;
    this.faces.push(points.length,cut,color===H.sand&&shape!=='fall'?'smooth':shape,centre);
    super.face(points,cut[0]||color,k*(cut[1]>.5?1:.875));
  }
  mesh(material){
    const mesh=super.mesh(material),g=mesh.geometry,xyz=g.attributes.position.array;
    const n=xyz.length/3,uv=new Float32Array(2*n),finish=new Uint8Array(4*n);
    const edge=new Uint16Array(4*n).fill(65535);
    const normals=g.attributes.normal;
    for(let j=0,i=0;j<this.faces.length;j+=4){
      const count=this.faces[j], [,metal,rough,stain,fibre]=this.faces[j+1];
      a.fromArray(xyz,3*i);
      b.fromArray(xyz,3*i+3).sub(a);
      normal.fromArray(xyz,3*i+6).sub(a).crossVectors(b,normal).normalize();
      const level=Math.abs(normal.y)>.7;
      // Offset and turn successive flags as a stonecutter would. Small
      // metalwork keeps a continuous grain across the planes of a wheel.
      const shape=this.faces[j+2],grain=shape==='fall';
      const payload=this.faces[j+3],centre=grain?null:payload;
      const spill=grain&&Array.isArray(payload);
      const flag=level&&!metal&&!fibre&&normal.y>0&&shape==='cut';
      const seed=flag||fibre>=254?(a.x*19.41+a.z*31.37+a.y*2.1):0;
      const shift=seed-Math.floor(seed);
      const u=shift>.5?1:-1,scale=fibre===253?.61:metal?.19:.083;
      for(let l=i;l<i+count;l++){
        v.fromArray(xyz,l*3);
        if(centre)polish(normals,l,v,centre);
        const s=centre?v.x+.61*v.z:level?v.x:v.x*normal.z-v.z*normal.x;
        const t=centre?v.y+.32*v.z:level?v.z:v.y;
        // Stretch the quarry along the direction of the drawer front.
        uv[l*2]=s*u*(fibre===254?.126:scale)+shift;
        uv[l*2+1]=t*(fibre===254?1.23:scale)+shift*2;
        finish[l*4]=255*metal;
        finish[l*4+1]=255*rough;
        // A grain has no patina. Reuse that byte for its release time.
        finish[l*4+2]=grain?128+(spill?payload[0]:payload):255*stain;
        // A free grain has no cut edge. Store the displacement from
        // one lip to the next in those three unused distance fields.
        if(spill)for(let d=0;d<3;d++)
          edge[4*l+d]=Math.round((payload[1+d]+4)*8192);
        finish[l*4+3]=fibre??(flag?253*shift:128);
      }
      if(count<=4&&shape!=='smooth'&&!grain){
        for(let l=0;l<count;l++){
          if(shape==='band'&&l%2===0)continue;
          a.fromArray(xyz,3*(i+l));
          e.fromArray(xyz,3*(i+(l+1)%count)).sub(a);
          side.crossVectors(normal,e).normalize();
          for(let h=i;h<i+count;h++){
            const distance=Math.abs(v.fromArray(xyz,3*h).sub(a).dot(side));
            edge[4*h+l]=Math.min(65535,Math.round(512*distance));
          }
        }
      }
      i+=count;
    }
    if(this.beds)for(const ids of this.beds.values()){
      e.set(0,0,0);
      for(const j of ids)e.add(v.fromBufferAttribute(normals,j));
      e.normalize();
      for(const j of ids){
        v.fromBufferAttribute(normals,j);
        // Keep the deep joints. Round the exposed shoulders without
        // erasing the change of plane between adjoining beds of stone.
        v.lerp(e,.82*Math.max(0,v.dot(e))).normalize();
        normals.setXYZ(j,v.x,v.y,v.z);
      }
    }
    g.setAttribute('uv',new T.BufferAttribute(uv,2));
    if(material.defines.NOON_FIRE){
      const heat=new Uint8Array(n);
      for(const [start,glow] of this.hearths??[])heat.set(glow,start);
      g.setAttribute('heat',new T.BufferAttribute(heat,1,true));
    }
    g.setAttribute('finish',new T.BufferAttribute(finish,4,true));
    g.setAttribute('arris',new T.BufferAttribute(edge,4,true));
    return mesh;
  }
}

export class CourtMason extends Mason {
  get batch(){
    if(!this.batches.has(this.layer)){
      const source=this.c.motions.find(m=>m.id===this.layer)?.layer??this.layer;
      if(source==='crystal')this.batches.set(this.layer,new Crystal());
      else if(this.c.material(source)===this.c.material())this.batches.set(this.layer,new Dressed());
    }
    return super.batch;
  }
}

const vary=`
varying vec2 vSlab;
varying vec4 vFinish;
varying vec4 vArris;
`;
const albedo=`
  vec4 quarry=texture2D(uQuarry,vSlab);
  vec4 grain=texture2D(uQuarry,vSlab.yx*4.71);
  float alloy=vFinish.r, exposure=vFinish.b;
  float intoCut=min(min(vArris.x,vArris.y),min(vArris.z,vArris.w));
  float bevelSize=mix(.042,.018,alloy);
  float resolvable=1.-smoothstep(.004,.055,length(fwidth(vSlab)));
  float bevel=(1.-smoothstep(0.,bevelSize*(.68+.63*grain.b),intoCut))*resolvable;
  float stain=smoothstep(.43,.92,quarry.b*.74+grain.b*.26)*exposure;
  float oxide=stain*alloy*(1.-bevel);
  float stone=1.+(quarry.r-.69)*1.028+(grain.g-.5)*.267+(vFinish.a-.5)*.12;
  vec3 mineral=mix(vec3(1.),vec3(.87,.74,.61),quarry.a);
  vec3 metal=vec3(.86+(grain.b-.5)*.48+(quarry.g-.5)*.58);
  float fibre=step(253.5/255.,vFinish.a);
  float paper=step(254.5/255.,vFinish.a);
  vec3 timber=vec3(1.+(quarry.r-.69)*.86+(grain.g-.5)*.32);
  vec3 surface=mix(mineral*stone,metal,alloy);
  diffuseColor.rgb*=mix(surface,mix(timber,vec3(.992+.08*(grain.b-.5)),paper),fibre);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.143,.127),.84*oxide);
  diffuseColor.rgb*=1.-.34*stain;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.85,.57),bevel*alloy*.49);
  float relief=(quarry.g+.32*grain.g-.27*quarry.a)*mix(.012,.0027,max(fibre,alloy))
    -bevel*bevel*bevelSize*.52;
  // Follow the same fine aggregate over the stream, banks and spill.
  // The mip chain averages the pinpoints away as the view pulls back.
  if(abs(vFinish.a-253./255.)<.5/255.){
    float fleck=clamp((grain.g-.5)*3.7,-1.,1.);
    float grit=clamp((quarry.g-.5)*3.4,-1.,1.);
    vec3 goldDust=mix(vec3(.84,.68,.51),vec3(1.19,1.25,1.4),.48+.42*grit+.3*fleck);
    diffuseColor.rgb=vColor.rgb*goldDust;
    relief=.003*grit+.0016*fleck;
  }
`;
// Gradient perturbation in the actual view plane avoids a tangent buffer,
// including on the underside of arches and every moving ring.
const work=`
  vec3 dl=-dFdx(vViewPosition),dt=-dFdy(vViewPosition);
  vec3 c1=cross(dt,normal),c2=cross(normal,dl);
  float determinant=dot(dl,c1);
  vec3 gradient=c1*dFdx(relief)+c2*dFdy(relief);
  normal=normalize(normal-sign(determinant)*gradient/max(.000001,abs(determinant)));
`;
// The city has no environment cube map. The polished parts reflect a low
// ochre horizon between a blue vault and a much darker arcade below.
const sky=`
  #ifndef USE_ENVMAP
  vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
  float horizon=1.-smoothstep(.04,.32+roughnessFactor*.29,abs(reflected.y-.09));
  vec3 vault=mix(vec3(.17,.13,.115),vec3(.47,.63,.87),smoothstep(-.28,.69,reflected.y));
  vault+=horizon*vec3(.64,.56,.39);
  float wear=1.-oxide*.63;
  float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),5.);
  reflectedLight.indirectSpecular+=vault*mix(material.specularColor,vec3(1.),fresnel*.55)
    *(.97-.67*roughnessFactor)*wear;
  #endif
  reflectedLight.indirectDiffuse*=1.-bevel*(1.-alloy)*.49-.26*stain;
`;

export function workshop(w,seeThrough){
  const c=build(w,seeThrough);
  Object.assign(c,{dressed:true,balustrade,archivolt,keel,ashlar});
  const stone=c.material(),dispose=c.dispose;
  const glass=c.material('crystal');
  glass.defines.COURT_GLASS=1;
  // A low reflection on the inspection plate leaves the pointers
  // legible when the player looks across the dial at a shallow angle.
  if(['high-water','long-swing','citadel','three-signs','behind-the-veil'].includes(w.lay.hour?.slug))glass.defines.SIGHT_GLASS=1;
  if(w.lay.hour?.slug==='long-swing')glass.defines.DIAL_COVER=1;
  glass.roughness=.15;
  glass.onBeforeCompile=s=>{
    seeThrough?.(s);
    if(glass.defines.TERRACE_GLASS){
      s.uniforms.uArcade={value:new T.Vector4(...glass.userData.arcade)};
      s.fragmentShader='uniform vec4 uArcade;\n'+s.fragmentShader;
    }
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition);
      float rim=pow(1.-clamp(abs(dot(normal,eye)),0.,1.),2.);
      // Catch a pair of tall windows and the warm horizon in the
      // turning glass. Keep the centre clear enough to see the stream.
      vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      float skyBand=1.-smoothstep(.025,.138,abs(ray.y-.08));
      float panes=abs(dot(ray.xz,vec2(.82,.572)));
      float mullion=1.-smoothstep(.014,.076,abs(panes-.31));
      float window=1.-smoothstep(.005,.049,abs(panes-.456));
      float flash=(mullion+.85*window)*smoothstep(-.33,.17,ray.y)
        *(1.-smoothstep(.71,.93,ray.y));
      #ifdef TERRACE_GLASS
        // Trace each reflected direction back to the terrace arcade.
        // The near and far witnesses see different piers through the
        // same sky. Soften the outlines as the light travels further.
        vec3 local=cameraPosition-vViewPosition*mat3(viewMatrix)-uArcade.xyz;
        float span=uArcade.w;
        if(abs(local.x)<span*4. && abs(local.z)<span*5.){
          float d=-local.z/max(ray.z,.001);
          vec2 q=local.xy+ray.xy*d;
          float dx=q.x-clamp(floor(q.x/span+.5),-1.,1.)*span;
          float arc=length(vec2(dx,max(q.y-7.77,0.)));
          float blur=.09+.016*max(d,0.);
          float w=.5*span-.67;
          float bay=1.-smoothstep(w-blur,w+blur,arc);
          float opening=step(.001,ray.z)*step(0.,d)*step(0.,q.y)
            *(1.-smoothstep(12.47,13.3,q.y))*(1.-smoothstep(1.55*span,1.61*span,abs(q.x)));
          float edge=1.-smoothstep(0.,blur+.53,abs(arc-w));
          skyBand*=.39*(1.-opening*(1.-bay));
          flash=.07*flash+opening*(.63*bay+1.12*edge);
          // The sky above the arcade reflects as one broad blue area.
          float dome=smoothstep(.04,.62,ray.y);
          outgoingLight+=dome*vec3(.12,.39,.69)*(1.-opening);
          diffuseColor.a+=opacity*dome;
          #if NUM_DIR_LIGHTS > 0
            float sun=dot(reflect(-eye,normal),directionalLights[0].direction);
            float glint=.36*smoothstep(.94,.997,sun)+smoothstep(.995,.9999,sun);
            outgoingLight+=vec3(1.,.78,.52)*glint*2.31;
            diffuseColor.a+=.54*glint;
          #endif
        }
      #endif
      // A floor pane should reveal the train below it. Keep the broad
      // window streaks on curved and upright glass, clear of the hero.
      float up=abs(inverseTransformDirection(normal,viewMatrix).y);
      flash*=1.-.91*smoothstep(.86,.997,up);
      diffuseColor.a*=.46+3.44*rim+1.72*flash+.61*skyBand;
      #ifdef SIGHT_GLASS
        diffuseColor.a*=1.-.74*smoothstep(.86,.997,up);
      #endif
      #ifdef DIAL_COVER
        // Pick up the high cloud field when looking down on the plate.
        // Keep the bronze visible at a grazing angle from the stairs.
        float clouds=smoothstep(.43,.68,abs(dot(normal,eye)))*smoothstep(.86,.997,up);
        diffuseColor.a+=opacity*.76*clouds;
        outgoingLight+=clouds*vec3(.39,.43,.51);
      #endif
      outgoingLight+=vec3(.61,.83,.98)*(rim+1.46*flash)+vec3(.81,.59,.33)*skyBand;
      #include <opaque_fragment>`);
  };
  const spill=w.lay.hour?.slug==='loan-office';
  const flow=spill||w.lay.hour?.slug==='borrowed-time';
  const fire=w.lay.hour?.slug==='noon-gate';
  const time={value:0};
  if(fire||flow){
    const update=c.update;
    c.update=t=>{time.value=t;update(t);};
  }
  if(fire){
    c.draught=time;
    stone.defines.NOON_FIRE=1;
  }
  if(flow){
    stone.defines.SAND_CHUTE=1;
    if(spill)stone.defines.BURST_GLASS=1;
  }
  let map;
  stone.name='Court of Hours · veined marble and chased brass';
  stone.defines.COURT_STONE=1;
  // Keep the dials legible across the longer approaches without
  // changing nearby materials, the cloud banks or the haze below deck.
  if(['high-water','noon-gate'].includes(w.lay.hour?.slug))stone.defines.DISTANT_DIAL=1;
  if(spill||w.lay.hour?.slug==='clock-street')stone.defines.DISTANT_DIAL=2;
  if(w.lay.hour?.slug==='citadel')stone.defines.DISTANT_DIAL=3;
  stone.onBeforeCompile=s=>{
    seeThrough?.(s);
    s.uniforms.uQuarry={value:map??=quarry()};
    if(flow)s.uniforms.uFlowTime=time;
    s.vertexShader=vary+'attribute vec4 finish, arris; uniform float uFlowTime;\n'+s.vertexShader
      .replace('#include <fog_vertex>',`#include <fog_vertex>
        #if defined(USE_FOG) && defined(DISTANT_DIAL)
          #if DISTANT_DIAL == 3
            // The two main sightlines span the long bridges. Bring
            // the far instruments forward in the sunward haze.
            vFogDepth-=.77*clamp(vFogDepth-49.,0.,240.);
          #elif DISTANT_DIAL == 2
            vFogDepth-=.61*clamp(vFogDepth-55.,0.,200.);
          #else
            vFogDepth-=.57*clamp(vFogDepth-55.,0.,145.);
          #endif
        #endif`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vSlab=uv; vFinish=finish; vArris=arris*127.998;
        #ifdef SAND_CHUTE
          if(abs(finish.a-253./255.)<.5/255. && finish.b>.49) {
            float t0=(finish.b*255.-128.)/128.;
            #ifdef BURST_GLASS
              vec3 drop=arris.xyz*(65535./8192.)-4.;
              // Height follows .28 t + .72 t². The matching flight
              // time gives each step of the cascade the same gravity.
              float rate=sqrt(9.81/(1.44*max(-drop.y,.02)));
              float t=fract(t0+uFlowTime*rate);
              transformed+=drop*(t-t0)*vec3(1.,.28+.72*(t+t0),1.);
              vArris=vec4(127.);
            #else
              float t=fract(t0+uFlowTime*1.32);
              transformed.y+=3.48*(t0-t)*(.19+.81*(t0+t));
            #endif
            vFinish.b=0.;
          }
        #endif`);
    s.fragmentShader=vary+'uniform sampler2D uQuarry;\n'+s.fragmentShader;
    if(fire){
      s.uniforms.uDraught=time;
      s.vertexShader='attribute float heat; varying float vGlow; uniform float uDraught;\n'+s.vertexShader
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          vGlow=heat*mix(.14,1.,smoothstep(-.48,.56,normal.y));
          if(heat>0.)vGlow*=1.+.096*sin(5.9*uDraught+position.z*.6)
            +.084*cos(9.1*uDraught+position.x*.8);`);
      s.fragmentShader='varying float vGlow;\n'+s.fragmentShader
        .replace('#include <opaque_fragment>',`
          outgoingLight+=vGlow*vec3(1.33,.37,.064)*(.56+.92*diffuseColor.rgb);
          #include <opaque_fragment>`);
    }
    for(const [chunk,code] of [
      ['color_fragment',albedo],
      ['roughnessmap_fragment','roughnessFactor=clamp(vFinish.g+stain*.22+.16*(grain.g-.5)-.12*bevel,.16,.95);'],
      ['metalnessmap_fragment','metalnessFactor=alloy*(1.-.70*oxide);'],
      ['normal_fragment_maps',work],
      ['aomap_fragment',sky],
    ]){
      const tag='#include <'+chunk+'>';
      s.fragmentShader=s.fragmentShader.replace(tag,tag+'\n'+code);
    }
  };
  // Keep the modeller's arrays in full precision. Only the GPU paths
  // share the compact colour and normal buffers used by the other halls.
  c.packForDisplay=()=>{
    for(const mesh of w.g.children)if(mesh.geometry?.attributes.finish)pack(mesh.geometry);
  };
  c.dispose=()=>{map?.dispose();dispose();};
  return c;
}
