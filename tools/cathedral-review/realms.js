import { registers } from '../../js/halls/realms/stages.js';

const marks={
  ivory:['The Ivory Throne','M4 13l5 20h22l5-20-10 10-6-16-6 16zM9 38h22M12 43h16M20 15v12'],
  foundry:['The Foundry of Wings','M19 40L14 13 2 7l2 12 10 7M5 24l2 7 9 5M21 40l5-27 12-6-2 12-10 7m9-2-2 7-9 5M20 28l-2-17 2-5 2 5z'],
  archive:['The Archive of Names','M4 10q10-2 16 5 6-7 16-5v29q-10-2-16 5-6-7-16-5zM20 15v29M8 17l8 2m-8 4 8 2m-8 4 8 2m8-12 8-2m-8 8 8-2m-8 8 8-2'],
  winter:['The Winter Basilica','M20 4v42M3 15l34 20m0-20L3 35M14 9l6 6 6-6m-12 32 6-6 6 6M4 22l8-2-2-8m26 16-8 2 2 8M4 28l8 2-2 8m26-16-8-2 2-8'],
  garden:['The Garden of Eclipses','M23 18a10 10 0 1 1-20 0 10 10 0 1 1 20 0m14 0a10 10 0 1 1-20 0 10 10 0 1 1 20 0M20 26v20M7 32q11 0 13 10Q9 42 7 32zm26 0q-11 0-13 10 11 0 13-10z'],
  unsetting:['The Unsetting','M34 25a14 14 0 1 1-28 0 14 14 0 1 1 28 0M20 2v6m0 34v6M4 9l5 5m22 22 5 5M1 25h38M4 41l5-5m22-22 5-5M11 25a9 9 0 0 1 18 0'],
};

export function catalogue(id,documents,hall){
  const [title,mark]=marks[id];
  const levels=registers[id].map(({slug,number,main},i)=>{
    const doc=documents[i],rooms=doc.items.filter(q=>q.type==='room');
    const start=rooms.findIndex(q=>q.id===main);
    if(start<0)throw Error('Missing view '+main);
    const door=doc.items.find(q=>q.type==='door');
    return {doc,number,hash:slug,start,rooms,prompt:'Open '+door.name.toLowerCase()};
  });
  return {id,title,mark,hall,levels};
}
