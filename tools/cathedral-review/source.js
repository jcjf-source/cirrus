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

export const collection=await read(new URLSearchParams(location.search).get('realm'));
