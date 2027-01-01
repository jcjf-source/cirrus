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
// The final byte is a tile tint from 0 to 253. The last two values
// distinguish timber and paper without an extra vertex attribute.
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
  [H.sand,  [0xf3b967,0,.62,.18]],
]);
const chalk=[0,0,.65,.47];
const a=new T.Vector3(),b=new T.Vector3(),normal=new T.Vector3();
const v=new T.Vector3(),e=new T.Vector3(),side=new T.Vector3();

// Lathed surfaces keep one slope per course. Globes use their exact
// centre, so their highlights pass continuously over the pole.
function polish(normals,i,v,centre){
  const [x,y,z,slope]=centre;
  e.set(v.x-x,v.y-y,v.z-z);
  if(slope!=null)e.y=Math.hypot(e.x,e.z)*slope;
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
      for(let i=start;i<start+n;i++)polish(normal,i,v.fromBufferAttribute(position,i),centre);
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
    const cut=cuts.get(color)??chalk;
    this.faces.push(points.length,cut,color===H.sand?'smooth':shape,centre);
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
      const shape=this.faces[j+2],centre=this.faces[j+3];
      const flag=level&&!metal&&!fibre&&normal.y>0&&shape==='cut';
      const seed=flag||fibre?(a.x*19.41+a.z*31.37+a.y*2.1):0;
      const shift=seed-Math.floor(seed);
      const u=shift>.5?1:-1,scale=metal?.19:.083;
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
        finish[l*4+2]=255*stain;
        finish[l*4+3]=fibre??(flag?253*shift:128);
      }
      if(count<=4&&shape!=='smooth'){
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
    g.setAttribute('uv',new T.BufferAttribute(uv,2));
    g.setAttribute('finish',new T.BufferAttribute(finish,4,true));
    g.setAttribute('arris',new T.BufferAttribute(edge,4,true));
    return mesh;
  }
}

export class CourtMason extends Mason {
  get batch(){
    if(this.c.dressed&&!this.batches.has(this.layer)){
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
  if(!w.lay.hour.art)return c;
  Object.assign(c,{dressed:true,balustrade,archivolt,keel,ashlar});
  const stone=c.material(),dispose=c.dispose;
  const glass=c.material('crystal');
  glass.defines.COURT_GLASS=1;
  glass.roughness=.15;
  glass.onBeforeCompile=s=>{
    seeThrough?.(s);
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
      diffuseColor.a*=.56+2.9*rim;
      outgoingLight+=vec3(.47,.79,.95)*rim;
      #include <opaque_fragment>`);
  };
  let map;
  stone.name='Court of Hours · veined marble and chased brass';
  stone.defines.COURT_STONE=1;
  stone.onBeforeCompile=s=>{
    seeThrough?.(s);
    s.uniforms.uQuarry={value:map??=quarry()};
    s.vertexShader=vary+'attribute vec4 finish, arris;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vSlab=uv; vFinish=finish; vArris=arris*127.998;`);
    s.fragmentShader=vary+'uniform sampler2D uQuarry;\n'+s.fragmentShader;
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
