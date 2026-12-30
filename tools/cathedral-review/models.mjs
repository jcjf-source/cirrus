// Export the same static, vertex-coloured geometry to glTF 2.0 binary,
// in metres, without the viewer, sky, lights or scale figure. Each room
// has its own local origin at floor level. No extra dependencies.
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { glbWriter } from './glb.mjs';
import { inner, finale } from './levels.js';
import { build } from './scene.js';
import { sea } from './sea-levels.js';
import * as fleet from '../../js/halls/sea.js';
import { WATER } from '../../js/halls/sea/kit.js';

const maritime=process.argv.includes('--sea');
const levels=maritime?sea:process.argv.includes('--finale')?finale:inner;
const out=resolve(process.argv.slice(2).find(a=>!a.startsWith('--'))??(maritime?'handover/silent-sea':'handover/greyboxes'));
mkdirSync(out,{recursive:true});
function binary({g,lay}){
  const {stream,accessors,finish}=glbWriter();
  const nodes=[],meshes=[];
  const node=n=>nodes.push(n)-1;
  const parts=new Map();
  const categories=['Rooms','Connections',maritime?'Distant fleet':'Distant cathedral'].map(name=>node({name,children:[]}));
  const add=(name,kind,label,origin,extras={})=>{
    const id=node({name:label,translation:origin,children:[],extras:{...extras,part:name}});
    parts.set(name,id);nodes[categories[kind]].children.push(id);
    return id;
  };
  for(const [i,p] of lay.P.entries())add(p.id,0,String(i+1).padStart(2,'0')+'  '+p.called,[p.x,p.y,p.z],
    {clearDiameter:lay.items.get(p.id).clear,walkIn:p.enter});
  for(const b of lay.B)add(b.id,1,b.called,[(b.A[0]+b.C[0])/2,b.parts[0][2],(b.A[1]+b.C[1])/2],{route:b.way,width:2*b.w});

  let triangles=0;
  for(const m of g.children) {
    const {layer,part}=m.userData,geo=m.geometry,attr=geo.attributes;
    const root=parts.get(part)??add(part,2,part,[0,0,0]);
    const origin=nodes[root].translation,local=attr.position.array.map((n,i)=>n-origin[i%3]);
    const attributes={POSITION:stream(local,true),NORMAL:stream(attr.normal.array), COLOR_0:stream(attr.color.array)};
    const indices=stream(geo.index.array);
    const mesh=meshes.push({name:m.name,primitives:[{attributes,indices,material:0}]})-1;
    nodes[root].children.push(node({mesh,name:m.name,extras:{layer,part}}));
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
  const generator='Cirrus · '+(maritime?'Silent Sea':'Thousand Lamps')+' geometry review';
  const gltf={asset:{version:'2.0',generator},
    scene:0,scenes:[{name:lay.name,nodes:categories}],materials:[{name:'Greybox',
      pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.96}}],nodes,meshes,accessors};
  console.log(lay.name,meshes.length,'mesh layers,',triangles,'triangles');
  return finish(gltf);
}
for(const {doc,number} of levels){
  const file=number+'-'+doc.name.replaceAll(' ','-')+'.glb';
  const model=build(doc,true,maritime?fleet:undefined);
  writeFileSync(resolve(out,file),binary(model));
  model.dispose();
}
