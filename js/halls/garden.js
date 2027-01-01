// The Garden of Eclipses. One set of plan-space landmarks and routes
// for the review, greybox export and Explore.
import {layout} from './realms/core.js';
import {deck as gardenDeck} from './garden/junction.js';
import {crossing as gardenCrossing} from './realms/ground.js';
import {horizon} from './garden/horizon.js';
import {homes} from './garden/homes.js';
import * as arrival from './garden/arrival.js';
import * as heat from './garden/heat.js';
import * as collector from './garden/collector.js';
import * as prism from './garden/prism.js';
import * as cuttings from './garden/cuttings.js';
import * as tide from './garden/tide.js';
import * as grafter from './garden/grafter.js';
import * as sundial from './garden/sundial.js';
import * as gardeners from './garden/gardeners.js';
import * as umbel from './garden/umbel.js';
import * as signs from './garden/signs.js';
import * as below from './garden/below.js';
import * as walks from './garden/walks.js';
import {dress} from './garden/glass.js';
import {borders} from './garden/kew.js';
import {registers} from './realms/stages.js';
import {finish} from './garden/made/made.js';
import {light} from './garden/made/light.js';

const chapters=[arrival,heat,collector,prism,cuttings,tide,grafter,sundial,gardeners,umbel,signs,below,walks];
const merge=key=>Object.assign({},...chapters.map(group=>group[key]));
// Every room is planted along the outside of its coping
const planted=Object.fromEntries(Object.entries(merge('rooms')).map(([id,fn])=>[id,k=>{fn(k);borders(k);}]));
// The horizon and the roads follow the plan, so no level needs its own list
const back=Object.fromEntries(registers.garden.map(s=>[s.folder,horizon]));

function submerged(k) {
  if(k.folder==='behind-the-veil')k.palette={...k.palette,
    tiles:[0x59656b,0x535d66,0x465258,0x505961],pale:0x797d83,stone:0x5a6465,marble:0xb1a993,
    shade:0xc5b48d,base:0x343d45,slate:0x2e3940,brass:0xa4895f};
}
function deck(k){submerged(k);gardenDeck(k);}
function crossing(k,b){submerged(k);gardenCrossing(k,b);}

const hall=layout('garden',{homes,
  rooms:planted,roads:dress,views:merge('views'),back,deck,crossing,finish,
});
export const {fitPlan,workshop,room,road,beyond,setting}=hall;
export const view=lay=>light(hall.view(lay),lay.visit.folder);
