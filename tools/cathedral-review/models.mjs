// Export the same static, vertex-coloured geometry to glTF 2.0 binary,
// in metres, without the viewer, sky, lights or scale figure. Each room
// has its own local origin at floor level. No extra dependencies.
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { courtMaterials } from './court-materials.mjs';
import { glbWriter } from './glb.mjs';
import { inner, finale } from './levels.js';
import { build } from './scene.js';
import { sea } from './sea-levels.js';
import { WATER } from '../../js/halls/sea/kit.js';
import { hours } from './hours-levels.js';
import { selected, requestedLevels } from './selection.mjs';
import { halls } from '../../js/halls/realms/stages.js';

const maritime=process.argv.includes('--sea'),clockwork=process.argv.includes('--hours');
const chosen=selected();
const levels=chosen?.levels??(clockwork?hours:maritime?sea:process.argv.includes('--finale')?finale:inner);
// A different realm's renderer can install game shaders or allocate a
// canvas at import time. Keep the headless geometry path independent.
const hall=chosen?await halls[chosen.id]():
  clockwork?await import('../../js/halls/hours.js'):
  maritime?await import('../../js/halls/sea/survey.js'):undefined;
const out=resolve(process.argv.slice(2).find(a=>!a.startsWith('--'))??(chosen?'handover/'+chosen.id:clockwork?'handover/court-of-hours':maritime?'handover/silent-sea':'handover/greyboxes'));
mkdirSync(out,{recursive:true});
function binary({g,lay,work}){
  const writer=glbWriter(),{stream,accessors,finish}=writer;
  const nodes=[],meshes=[];
  const node=n=>nodes.push(n)-1;
  const parts=new Map();
  const categories=['Rooms','Connections',chosen?'Surroundings':clockwork?'Distant city':maritime?'Distant fleet':'Distant cathedral'].map(name=>node({name,children:[]}));
  const materials=[{name:'Greybox',pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.96}}];
  const art=clockwork&&work.dressed?courtMaterials(writer,materials):null;
  if(art)materials[0]={name:'Light',emissiveFactor:[.47,.39,.19],pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.8}};
  const unlit='KHR_materials_unlit';
  const materialFor=m=>{
    if(!(chosen||clockwork)||!m.material.transparent)return 0;
    const old=materials.findIndex(q=>q.name===m.material.name);
    if(old>=0)return old;
    const light=m.material.isMeshBasicMaterial&&m.geometry.attributes.color.itemSize===4;
    return materials.push({name:m.material.name,alphaMode:'BLEND',doubleSided:true,
      ...(light?{extensions:{[unlit]:{}}}:{}),
      pbrMetallicRoughness:{baseColorFactor:[1,1,1,m.material.opacity],metallicFactor:0,roughnessFactor:art?m.material.roughness:1}})-1;
  };
  const add=(name,kind,label,origin,extras={})=>{
    const id=node({name:label,translation:origin,children:[],extras:{...extras,part:name}});
    parts.set(name,id);nodes[categories[kind]].children.push(id);
    return id;
  };
  for(const [i,p] of lay.P.entries())add(p.id,0,String(i+1).padStart(2,'0')+'  '+p.called,[p.x,p.y,p.z],
    {clearDiameter:lay.items.get(p.id).clear,walkIn:p.enter,
      clearCentres:lay.items.get(p.id).clearAt?.map(([x,z])=>[x-p.x,z-p.z])});
  for(const b of lay.B)add(b.id,1,b.called,[(b.A[0]+b.C[0])/2,b.parts[0][2],(b.A[1]+b.C[1])/2],{route:b.way,width:2*b.w});

  let triangles=0;
  for(const m of g.children) {
    const {layer,part}=m.userData,geo=m.geometry,attr=geo.attributes;
    const root=parts.get(part)??add(part,2,part,[0,0,0]);
    // Keep the correct pivot for each pendulum, gear and sphere when a
    // static greybox is opened in a modeller. The axis is in world space.
    const motion=work.motions?.find(q=>q.mesh===m);
    const base=nodes[root].translation,origin=motion?.pivot??base;
    const local=attr.position.array.map((n,i)=>n-origin[i%3]);
    const attributes={POSITION:stream(local,true),NORMAL:stream(attr.normal.array), COLOR_0:stream(attr.color.array,false,attr.color.itemSize)};
    const primitives=art&&attr.finish?art.groups(attributes,geo):
      [{attributes,indices:stream(geo.index.array),material:materialFor(m)}];
    const mesh=meshes.push({name:m.name,primitives})-1;
    const child={mesh,name:m.name,extras:{layer,part}};
    if(motion) {
      const {kind,axis,speed,phase,amplitude}=motion;
      child.translation=origin.map((n,i)=>n-base[i]);
      child.extras.motion={kind,axis:axis.toArray(),speed,phase,amplitude,offset:motion.offset};
    }
    nodes[root].children.push(node(child));
    triangles+=geo.index.count/3;
  }
  if(maritime) {
    // A separate, removable water datum. No game shader, reflections
    // or collision meshes are baked into the exported room groups.
    const d=540,rgb=[.055,.16,.183];
    const attributes={
      POSITION:stream(new Float32Array([-d,0,-d,d,0,-d,d,0,d,-d,0,d]),true),
      NORMAL:stream(new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0])),
      COLOR_0:stream(new Float32Array([...rgb,...rgb,...rgb,...rgb])),
    };
    const indices=stream(new Uint16Array([0,2,1,0,3,2]));
    const mesh=meshes.push({name:'Water',primitives:[{attributes,indices,material:0}]})-1;
    categories.push(node({name:'Water',mesh,translation:[0,WATER,0],extras:{layer:'water',height:WATER}}));
    triangles+=2;
  }
  const generator='Cirrus · '+(chosen?.title??(clockwork?'Court of Hours':maritime?'Silent Sea':'Thousand Lamps'))+' geometry review';
  const gltf={asset:{version:'2.0',generator},...art?.assets,
    scene:0,scenes:[{name:lay.name,nodes:categories}],materials,nodes,meshes,accessors};
  if(materials.some(m=>m.extensions?.[unlit]))gltf.extensionsUsed=[...(gltf.extensionsUsed??[]),unlit];
  console.log(lay.name,meshes.length,'mesh layers,',triangles,'triangles');
  return finish(gltf);
}
for(const {doc,number} of levels.filter(requestedLevels(levels))){
  const file=number+'-'+doc.name.replaceAll(' ','-')+'.glb';
  const model=build(doc,true,hall);
  writeFileSync(resolve(out,file),binary(model));
  model.dispose();
}
