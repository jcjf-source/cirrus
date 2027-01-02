// Source checkout only. pack.mjs embeds the selected plans and hall in
// place of this module, so a portable review never needs to fetch them.
import { halls, registers } from '../../js/halls/realms/stages.js';
import { catalogue } from './realms.js';

async function read(id){
  if(!Object.hasOwn(registers,id))return null;
  const [hall,...plans]=await Promise.all([halls[id](),...registers[id].map(async q=>{
    const response=await fetch('../../'+q.plan,{cache:'no-cache'});
    if(!response.ok)throw Error('Missing drawing '+q.plan);
    return response.json();
  })]);
  return catalogue(id,plans,hall);
}

// Import only the selected hall. The game's other renderers can
// initialise their own canvas or extend Three's shared shader chunks.
const query=new URLSearchParams(location.search);
export const collection=await read(query.get('realm'));
export const pair=collection?.id??(query.has('hours')?'hours':query.has('sea')?'sea':query.has('finale')?'finale':'inner');
export const seaArt=pair==='sea'&&query.has('art')?(await import('./sea-art.js')).seaArt:null;
export const hall=collection?.hall??(pair==='hours'?await import('../../js/halls/hours.js'):
  seaArt?await import('../../js/halls/sea.js'):
  pair==='sea'?await import('../../js/halls/sea/survey.js'):undefined);
