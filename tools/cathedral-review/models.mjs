// Export the same static, vertex-coloured geometry to glTF 2.0 binary,
// in metres, without the viewer, sky, lights or scale figure. Each room
// has its own local origin at floor level. No extra dependencies.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { build } from './scene.js';

const out=resolve(process.argv[2]??'handover/greyboxes');
mkdirSync(out,{recursive:true});
const round=x=>(x+3)&~3;
function binary({g,lay}){
  const nodes=[],meshes=[],accessors=[],bufferViews=[],chunks=[];
  let size=0;
  const node=n=>nodes.push(n)-1;
  const parts=new Map();
  const categories=['Rooms','Connections','Distant cathedral'].map(name=>node({name,children:[]}));
  const add=(name,kind,label,origin,extras={})=>{
    const id=node({name:label,translation:origin,children:[],extras:{...extras,part:name}});
    parts.set(name,id);nodes[categories[kind]].children.push(id);
    return id;
  };
  for(const [i,p] of lay.P.entries())add(p.id,0,String(i+1).padStart(2,'0')+'  '+p.called,[p.x,p.y,p.z],
    {clearDiameter:lay.items.get(p.id).clear,walkIn:p.enter});
  for(const b of lay.B)add(b.id,1,b.called,[(b.A[0]+b.C[0])/2,b.parts[0][2],(b.A[1]+b.C[1])/2],{route:b.way,width:2*b.w});

  function stream(data,position=false){
    const index=!(data instanceof Float32Array);
    const componentType=index?(data.BYTES_PER_ELEMENT===2?5123:5125):5126;
    const view=bufferViews.push({buffer:0,byteOffset:size,byteLength:data.byteLength,target:index?34963:34962})-1;
    const def={bufferView:view,componentType,count:index?data.length:data.length/3,type:index?'SCALAR':'VEC3'};
    if(position){
      const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x);
      data.forEach((n,i)=>{const j=i%3;min[j]=Math.min(n,min[j]);max[j]=Math.max(n,max[j]);});
      def.min=min;def.max=max;
    }
    const raw=Buffer.from(data.buffer,data.byteOffset,data.byteLength);
    chunks.push(raw,Buffer.alloc(round(raw.length)-raw.length));
    size+=round(raw.length);
    return accessors.push(def)-1;
  }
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
  const gltf={asset:{version:'2.0',generator:'Cirrus · Thousand Lamps geometry review'},
    scene:0,scenes:[{name:lay.name,nodes:categories}],materials:[{name:'Greybox',
      pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.96}}],nodes,meshes,accessors,bufferViews,buffers:[{byteLength:size}]};
  const doc=Buffer.from(JSON.stringify(gltf));
  const text=Buffer.alloc(round(doc.length),32);doc.copy(text);
  const header=Buffer.alloc(20),bin=Buffer.alloc(8);
  header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+text.length+size,8);
  header.writeUInt32LE(text.length,12);header.write('JSON',16);
  bin.writeUInt32LE(size);bin.write('BIN\0',4);
  console.log(lay.name,meshes.length,'mesh layers,',triangles,'triangles');
  return Buffer.concat([header,text,bin,...chunks]);
}
for(const [name,file] of [['the-unlit-nave','08-The-Unlit-Nave.glb'],['the-citadel','09-The-Citadel.glb']]){
  const url=new URL('../../plans/03-thousand-lamps/'+name+'/'+name+'.cirrus.json',import.meta.url);
  writeFileSync(resolve(out,file),binary(build(JSON.parse(readFileSync(url,'utf8')))));
}
