// Export the placement studies in room-local metres. The room, boss and
// scale figure are separate roots so each can be hidden in a modeller.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as T from '../../../js/three.js';
import * as hall from '../../../js/halls/sea/survey.js';
import { glbWriter } from '../glb.mjs';
import { build, scaleFigure } from '../scene.js';
import { placements } from './placement.js';

function material({material:m,name}) {
  return {
    name:m.name||name,
    pbrMetallicRoughness:{
      baseColorFactor:[...m.color.toArray(),1],
      metallicFactor:m.metalness,roughnessFactor:m.roughness,
    },
    emissiveFactor:m.emissive.toArray().map(n=>Math.min(1,n*m.emissiveIntensity)),
    doubleSided:m.side===T.DoubleSide,
  };
}

function encode(scene,groups) {
  const {stream,accessors,finish}=glbWriter();
  const nodes=groups.map(({name})=>({name,children:[]})),meshes=[];
  const materials=[{name:'Original room',pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.96}}];
  const ids=new Map();
  for(const [i,root] of groups.entries()) {
    root.updateMatrixWorld(true);
    root.traverse(m=>{
      if(!m.isMesh)return;
      const g=m.geometry.clone().applyMatrix4(m.matrixWorld);
      const {position,normal,color}=g.attributes;
      assert(g.index&&normal&&position.count===normal.count,m.name);
      for(const a of [position,normal,color])if(a) {
        assert.equal(a.itemSize,3);
        assert(a.array.every(Number.isFinite),m.name);
      }
      const attributes={POSITION:stream(position.array,true),NORMAL:stream(normal.array)};
      if(color)attributes.COLOR_0=stream(color.array);
      const indices=stream(g.index.array);
      if(i>0&&!ids.has(m.material))ids.set(m.material,materials.push(material(m))-1);
      const primitive={attributes,indices,material:i===0?0:ids.get(m.material)};
      const mesh=meshes.push({name:m.name,primitives:[primitive]})-1;
      nodes[i].children.push(nodes.push({name:m.name,mesh})-1);
      g.dispose();
    });
  }
  return finish({
    asset:{version:'2.0',generator:'Cirrus • The Silent Sea • Encounter placement study'},
    scene:0,scenes:[scene],nodes,meshes,
    // Preserve the JSON field order of the reviewed GLBs for exact re-exports.
    accessors:accessors.map(({bufferView,count,type,...rest})=>({bufferView,count,type,...rest})),
    materials,
  });
}

export function studyModel({level,index,room,name,make,player}) {
  const model=build(level.doc,true,hall);
  try {
    const p=model.lay.P[index];
    assert.equal(p.id,level.rooms[index].id);
    const stage=new T.Group(),boss=make(T),figure=scaleFigure();
    stage.name=room;
    stage.position.set(-p.x,-p.y,-p.z);
    for(const m of model.g.children)if(m.userData.part===p.id)stage.add(m.clone());
    assert.equal(stage.children.length,3,room);
    boss.name=name;
    const bounds=new T.Box3().setFromObject(boss);
    assert(bounds.min.y>-.011&&bounds.max.y>19,name);
    figure.name='Player • 1.8 m';
    figure.position.set(...player);
    figure.children.forEach((m,i)=>{
      m.material.color.setHex(0x263440);
      m.material.name='Scale figure';
      m.name='Player '+(i+1);
    });
    return encode({
      name:level.doc.name+' • Placement study',nodes:[0,1,2],
      extras:{centreInLevel:[p.x,p.y,p.z],units:'metres',reservedDiameter:level.rooms[index].clear},
    },[stage,boss,figure]);
  } finally {
    model.dispose();
  }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const out=resolve(process.argv[2]??'handover/boss-studies/Models');
  mkdirSync(out,{recursive:true});
  for(const placement of Object.values(placements)) {
    const file=placement.level.number+'-'+placement.name.replaceAll(' ','-')+'.glb';
    const data=studyModel(placement);
    writeFileSync(resolve(out,file),data);
    console.log(file,data.length,'bytes');
  }
}
