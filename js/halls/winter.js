// From the still-bright rim down to the flame under the ice.
import {layout} from './realms/core.js';
import {registers} from './realms/stages.js';
import {deck,crossing,cliffs} from './winter/ice.js';
import {shelf,edgeBridge} from './winter/things.js';
import {rooms,views,edits} from './winter/levels.js';
import {workshop as basilica,room as hall,road as way,horizon} from './winter/made/rooms.js';
const back=Object.fromEntries(registers.winter.map(({folder})=>[folder,cliffs]));

export const {fitPlan,view,workshop,room,road,beyond,setting}=layout('winter',{
  finished:{workshop:basilica,room:hall,road:way,horizon},
  deck:k=>(k.folder==='the-warrant'?shelf:deck)(k),
  crossing:(k,b)=>(k.folder==='the-warrant'?edgeBridge:crossing)(k,b),
  rooms,views,edits,back,
});
