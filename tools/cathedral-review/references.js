// Use the plan to identify references. Different realms reuse both level
// slugs and painting filenames, so the asset key includes the entire path.
import { registers } from '../../js/halls/realms/stages.js';
const roots={hours:'06-court-of-hours',sea:'05-silent-sea',lamps:'03-thousand-lamps',
  ...Object.fromEntries(Object.entries(registers).map(([realm,stages])=>[realm,stages[0].plan.split('/')[1]]))};
const labels=['Key view','Mood','Arena','Detail'];
const words=s=>s.charAt(0).toUpperCase()+s.slice(1).replaceAll('_',' ');

export function levelPaintings({doc,rooms}){
  const root=roots[doc.site.split('.')[0]];
  if(!root||!/^[a-z0-9-]+$/.test(doc.id))return [];
  const files=new Set(rooms.flatMap(q=>q.refs?.map(r=>r.file)??[]));
  return [...files].filter(f=>/^0[1-4]_[a-z0-9_]+\.(jpg|png)$/.test(f)).sort().map(file=>{
    const slot=Number(file[1])-1;
    const name=file.slice(3,-4).replace(doc.id.replaceAll('-','_')+'_','');
    const titles=[doc.name,name==='mood'?'Mood study':words(name),
      name==='arena'?'Arena study':words(name.replace(/_arena$/,'')),
      name==='props_turnaround'?'Prop studies':words(name)];
    const linked=rooms.flatMap((r,i)=>r.refs?.some(a=>a.file===file)?[i]:[]);
    return {file,src:'plans/'+root+'/'+doc.id+'/'+file,label:labels[slot],title:titles[slot],linked};
  });
}

const studies={
  hours:['astrolabe_plaza','pendulum_galleria','sundial_courtyard'],
  ivory:['dueling_ring','verdict_court','shattered_dais'],
  foundry:['gilded_crucible','launch_rails','quench_cathedral'],
  archive:['endless_stacks','ink_scriptorium','redacted_rotunda'],
  winter:['frozen_nave','glacier_crypt','ember_cloister'],
  garden:['twin_sun_botanical','sundial_labyrinth','inverted_canopy'],
  unsetting:['blinding_horizon','celadon_citadel','eternal_noon_ring'],
};
export function realmPaintings({doc}){
  const realm=doc.site.split('.')[0];
  if(!Object.hasOwn(studies,realm))return [];
  const dir=roots[realm].replaceAll('-','_');
  return studies[realm].map((name,i)=>{
    const file='option_'+'abc'[i]+'_'+name+'.jpg';
    const label=realm==='hours'?['Astrolabe','Pendulum','Sundial'][i]:words(name.split('_').at(-1));
    return {file,src:'concept-art/realms/'+dir+'/'+file,title:words(name),label,linked:[]};
  });
}

// Honour the order within the selected room, even if the sheet has a
// lower number. Older plans sometimes have no reference for a landing.
export function roomPainting(level,room,entries){
  for(const {file} of level.rooms[room]?.refs??[]){
    const i=entries.findIndex(q=>q.file===file);
    if(i>=0)return i;
  }
  return 0;
}
