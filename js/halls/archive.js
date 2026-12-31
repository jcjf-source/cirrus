// The Archive of Names. The same floor and fittings serve Explore,
// the route review and the static geometry export.
import {layout} from './realms/core.js';
import {seal} from './archive/ways.js';
import {deck as paving,crossing as bridge} from './realms/ground.js';
import * as arrival from './archive/arrival.js';
import * as catalogue from './archive/catalogue.js';
import * as reading from './archive/reading.js';
import * as bindery from './archive/bindery.js';
import * as press from './archive/press.js';
import * as unwritten from './archive/unwritten.js';
const stages=[arrival,catalogue,reading,bindery,press,unwritten];

function blank(k) {
  if(k.folder==='behind-the-veil')k.palette={...k.palette,
    surface:'marble',dx:3.7,dz:4.51,tiles:[0xe7e1d5,0xdedacf,0xeae6db],treads:[0xe7e1d5,0xeae6db],
    base:0x8c8982,stone:0xc9c4b8,marble:0xf6f1e1,pale:0xe9e3d6,brass:0xdcd7c9,bronze:0xb0a99d,
    seam:0x817d76,slate:0x676667,shade:0x74716f,iron:0x5f5c57,gold:0xe7dec9};
}
const collect=key=>Object.assign({},...stages.map(s=>s[key]));
export const {fitPlan,view,workshop,room,road,beyond,setting}=layout('archive',{
  rooms:collect('rooms'),roads:collect('roads'),back:collect('back'),
  edits:collect('edits'),views:collect('views'),seal,
  deck(k){blank(k);paving(k);},
  crossing(k,b){blank(k);bridge(k,b);},
});
