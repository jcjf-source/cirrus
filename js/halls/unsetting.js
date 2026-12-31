// The Unsetting. Dark stone on the climb, sun-bleached flags on the
// lower road and open, unguarded edges beyond the last bell.
import {layout} from './realms/core.js';
import {deck as pave,crossing as bridge} from './realms/ground.js';
import * as port from './unsetting/port.js';
import * as crown from './unsetting/crown.js';
import * as banquet from './unsetting/banquet.js';
import * as bell from './unsetting/bell.js';
import * as dragon from './unsetting/dragon.js';
import * as vespers from './unsetting/vespers.js';
const stages=[port,crown,banquet,bell,dragon,vespers];

const dark=['daybreak','keep-it-dark','the-golden-road','the-feast'];
function finish(k) {
  if(dark.includes(k.folder))k.palette={...k.palette,surface:'stone',
    tiles:[0x625757,0x685d59,0x5a5053,0x595258,0x72635e],base:0x433c41,
    stone:0x82736b,pale:0xab9078,marble:0xe8c89a,shade:0x2e2632,seam:0x373039};
  if(['the-last-bell','the-citadel','behind-the-veil'].includes(k.folder))
    k.palette={...k.palette,rails:false,vaults:false};
  if(k.folder==='behind-the-veil')k.palette={...k.palette,
    tiles:[0xc2bfd2,0xdcd5df,0xcccbdb,0xd1ccda],stone:0x92869b,
    pale:0xbcb7c5,marble:0xe4dbe5,shade:0x383c5d,seam:0x484966,brass:0xdcb780};
}
const collect=key=>Object.assign({},...stages.map(s=>s[key]));
export const {fitPlan,view,workshop,room,road,beyond,setting}=layout('unsetting',{
  rooms:collect('rooms'),roads:collect('roads'),back:collect('back'),
  edits:collect('edits'),views:collect('views'),
  deck(k){finish(k);pave(k);},
  crossing(k,b){finish(k);bridge(k,b);},
});
