// The Foundry of Wings. Scope the later returns to the same machinery
// by stage, since the two lines legitimately reuse room and road IDs.
import { layout } from './realms/core.js';
import { deck,crossing } from './realms/ground.js';
import { receiving } from './foundry/apron.js';
import { dry } from './foundry/hammer.js';
import { casting } from './foundry/casting.js';
import { riveter } from './foundry/rivet.js';
import { pour } from './foundry/pour.js';
import { baths } from './foundry/baths.js';
import { quench } from './foundry/quench.js';
import { sky } from './foundry/sky.js';
import { oria } from './foundry/oria.js';
import { trial } from './foundry/trial.js';
import { loads } from './foundry/loads.js';
import { rejects } from './foundry/rejects.js';
import { workshop as smelter,room as hall,road as way,horizon } from './foundry/made/rooms.js';

const plans=[receiving,dry,casting,riveter,pour,baths,quench,sky,oria,trial,loads,rejects];
// The return belt runs under the whole casting line. Dark plates give
// the First Feather's projectiles the necessary contrast at floor level.
function floor(k) {
  if(k.folder===rejects.folder)k.palette={...k.palette,
    tiles:[0x514b4c,0x49464a,0x554e4e,0x4c4a4b],treads:[0x4a4446,0x4c4849],
    stone:0x4c4141,pale:0x756662,marble:0x918279,brass:0x936135,
    bronze:0x734b32,shade:0x211f23};
}
const style={
  finished:{workshop:smelter,room:hall,road:way,horizon:c=>horizon(c,style)},
  rooms:{},roads:{},back:{},views:{},edits:{},
  deck(k){floor(k);deck(k);},
  crossing(k,b){floor(k);crossing(k,b);},
};
for(const plan of plans){
  for(const key of ['rooms','roads','views','edits']){
    for(const [id,fn] of Object.entries(plan[key]??{}))style[key][plan.folder+'/'+id]=fn;
  }
  style.back[plan.folder]=plan.back;
}

export const {fitPlan,view,workshop,room,road,beyond,setting}=layout('foundry',style);
