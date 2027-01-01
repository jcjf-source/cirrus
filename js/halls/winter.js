// From the still-bright rim down to the flame under the ice.
import {layout} from './realms/core.js';
import {registers} from './realms/stages.js';
import {deck,crossing,cliffs} from './winter/ice.js';
import * as rim from './winter/rim.js';
import * as graves from './winter/graves.js';
import * as altar from './winter/altar.js';
import * as roof from './winter/roof.js';
import * as sexton from './winter/sexton.js';
import * as thaw from './winter/thaw.js';
import * as skater from './winter/skater.js';
import * as signs from './winter/signs.js';
import * as hearth from './winter/hearth.js';
import {workshop as basilica,room as hall,road as way,horizon} from './winter/made/rooms.js';
const chapters=[rim,graves,altar,sexton,roof,thaw,skater,signs,hearth];
const map=key=>Object.assign({},...chapters.map(group=>group[key]));
const back=Object.fromEntries(registers.winter.map(({folder})=>[folder,cliffs]));

export const {fitPlan,view,workshop,room,road,beyond,setting}=layout('winter',{
  finished:{workshop:basilica,room:hall,road:way,horizon},
  deck:k=>(k.folder==='the-warrant'?skater.shelf:deck)(k),
  crossing:(k,b)=>(k.folder==='the-warrant'?skater.edgeBridge:crossing)(k,b),
  rooms:map('rooms'),roads:map('roads'),views:map('views'),edits:map('edits'),back,
});
