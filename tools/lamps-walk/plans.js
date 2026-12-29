// The maps live in a throwaway Explore crew. Keep the real chart IDs so a
// site can be evaluated independently of the order in which it was entered.
import { NODES, voyage } from '../../js/atlas.js';
import { walkUrl, walkVoyage } from '../../js/explore.js';
import { footprint, lip } from '../../js/footprint.js';
const { PI, SQRT2, hypot, sin, cos } = Math;

export const stages = [
  ['arrival','tithe-door','The Tithe Door','Forecourt','Choose a door on either side of the grille.'],
  ['west','waxworks','Waxworks','West wing','Follow the pouring channels between the vats.'],
  ['watch','last-taper','The Last Taper','West wing','Visit both side fonts to kindle the altar.'],
  ['a','sister-wick','Sister Wick','West duel','Trace the plait through the winding house.'],
  ['east','vigil','The Vigil','East wing','Walk with the lights or cut across the cloister.'],
  ['tide','spindle','The Spindle','East wing','Cross the burning wicks beneath the great spools.'],
  ['b','wax-bailiff','The Wax Bailiff','East duel','Turn at the presses for the bell court.'],
  ['gate','unlit-nave','The Unlit Nave','Honour guard','Pass the two guards and return through the grille.'],
  ['ruler','ignace','Ignace','Original map','The full approach to the Lamplighter.'],
  ['hunt','snuffer','The Snuffer','Bounty','Return to the bell court after the lamps go out.'],
  ['clue','shadow-play','The Shadow Play','Riddle','Stand in the three brass circles to focus the beams.'],
  ['secret','uncounted-soul','The Uncounted Soul','Secret','Pass behind the screen and step into the light.']
].map(([id,slug,title,region,hint],i)=>({ id,slug,title,region,hint,index:i+1,node:NODES['lamps.'+id] }));

export const site = id => stages.find(s=>s.slug===id || s.id===id || s.node.id===id);
export const nextStops = {
  arrival:['west','east'], west:['watch'],watch:['a'],a:['gate','east'],east:['tide'],tide:['b'],b:['gate','west'],
  gate:['ruler'],ruler:['clue','hunt'],hunt:['clue'],clue:['secret'],secret:['arrival']
};

export function visit(account,s) {
  const v=s.id==='ruler' ? walkVoyage(account,s.node) : voyage(account.chart,account.heroes[account.active],s.node,0,false,235+s.index);
  if (!v) throw Error('Visit the prototypes from Explore');
  return {...v,hall:null,walk:true,lampWalk:true,first:false,omens:[]};
}

export function firstVisit(account,params) {
  if (params.get('explore')!=='lamps' || !params.has('stage')) return;
  return visit(account,site(params.get('stage'))||stages[0]);
}

// Reuse Explore’s class and camera links so a reload keeps the same walker.
export function visitUrl(stage,job,at,wide,look,mode) {
  const url=walkUrl('lamps',stage.node.boss,mode==='vista'?undefined:at,wide,look,job,stage.slug);
  return mode==='plan'?url+'&plan=':url;
}

export const radius=16.5;
// A room is a convex area with an optional corner cut. The links are measured
// to their centrelines. The same room hulls drive collision, paving and Map.
export function visitLayout(key) {
  const stage=site(key);
  if(!stage||stage.id==='ruler') throw Error('Use the original Explore layout for Ignace');
  const P=[], B=[], gates=[];
  function room(stop,x,z,width,depth,bevel=0) {
    const court=!width;
    const p={stop,x,z,axis:0,a:0,boss:court,court,
      r:court?radius:Math.min(width,depth)/2-lip,kind:!P.length?'dock':court?'sanctum':'ruins'};
    if (!court) {
      const walls=[depth,width,depth,width].map((n,j)=>({a:j*PI/2,distance:n/2}));
      if(bevel) for(let j=0;j<4;j++)walls.push({a:PI/4+j*PI/2,distance:((width+depth)/2-bevel)/SQRT2});
      footprint(p,walls,[]);
    }
    P.push(p);
    return P.length-1;
  }
  const path=(a,b,w,main=true)=>B.push({a,b,w,main,flat:true});
  const exit=(i,id)=>gates.push({i,id});
  let vista,spire=null;
  switch(stage.id){
    case 'arrival': {
      room('Tithe steps',0,0,17,18,2);
      room('The offering floor',0,-22,54,26,4.2);
      path(0,1,7.45);
      for(const s of [-1,1]){
        const turn=room(s<0?'West lamps':'East lamps',s*20,-30,14,14,1);
        const gate=room(s<0?'Waxworks door':'Procession door',s*20,-48,14.5,18,2);
        path(1,turn,5.2);path(turn,gate,6.7);
        exit(gate,s<0?'west':'east');
      }
      vista=[0,7.5,26, 0,6.4,-32, 50];
      spire=[0,-103,1.96];
      break;
    }
    case 'west':
      room('Tallow receiving',0,0,16,17,1.5);
      room('The first pour',0,-24,22,24,3);
      room('Moulding bench',28,-24,24,23,4.5);
      room('Upper vats',28,-53,23,26,4);
      room('The draw room',-3,-53,27,25,5);
      room('Furnace door',-3,-83,32,27,4);
      path(0,1,6.8);path(1,2,7.8);path(2,3,7.55);path(3,4,7.6);path(4,5,7.1);
      vista=[-9,10.2,24, 13,4,-38, 52];
      spire=[76,-117,1.39];
      break;
    case 'watch':
      room('Porch of offerings',0,0,16,18,2.1);
      room('The candle well',0,-36,31,34,6);
      room('Western font',-26,-36,17,20,4);
      room('Eastern font',26,-36,17,20,4);
      room('The Last Taper',0,-61,23,18.5,4.5);
      path(0,1,6.3);path(1,2,5.2);path(1,3,5.2);path(1,4,6.4);
      vista=[0,7.6,22, 0,7.5,-46, 56];
      spire=[67,-95,1.55];
      break;
    case 'a':
      room('The twisting stair',0,0,17,16,1.8);
      room('First winding',-12,-19,23,19,6);
      room('Second winding',7,-36,20,18,5.6);
      room('Sister Wick',7,-69);
      path(0,1,5.1);path(1,2,5.4);path(2,3,6.9);
      vista=[10,9.4,21, -3,5.9,-30, 55];
      spire=[65,-96,1.84];
      break;
    case 'east':
      room('First bearers',0,0,16,16,1.9);
      room('West walk',0,-28,16.8,22,2.8);
      room('The turning',0,-60,21,19,3.4);
      room('The long watch',42,-60,22,20,3.2);
      room('East walk',42,-28,17,22,2.8);
      room('Spindle door',42,0,22,19,3.2);
      for(let i=0;i<5;i++)path(i,i+1,i===2?8.2:7.65);
      path(1,4,3.4,false);
      vista=[-7,8.8,22, 14,5.6,-42, 55];
      spire=[-55,-134,1.35];
      break;
    case 'tide':
      room('Shuttle gate',0,0,17,17,1.8);
      room('The crossing',0,-33,34,32,7);
      room('Southwest spool',-25,-16,16.5,16.5,4.45);
      room('Southeast spool',25,-16,16.5,16.5,4.45);
      room('Northwest spool',-25,-50,16.5,16.5,4.45);
      room('Northeast spool',25,-50,16.5,16.5,4.45);
      room('The great spindle',0,-68,22,17,3.8);
      path(0,1,6.6);path(1,6,6.6);
      for(let i=2;i<=5;i++)path(1,i,4.6,false);
      vista=[-6,10.7,20, 3,3.2,-39, 54];
      spire=[-62,-101,1.58];
      break;
    case 'b':
      room('The weighbridge',0,0,26,17,3.2);
      room('Hall of measures',0,-24,23,21,1.6);
      room('The press',30,-24,25,20,1.8);
      room('The Wax Bailiff',30,-59);
      path(0,1,7.1);path(1,2,8.4);path(2,3,8.7);
      vista=[-8,8.9,23, 15,5.1,-40, 54];
      spire=[-46,-109,1.7];
      break;
    case 'gate':
      room('The inner threshold',0,0,26,18,3);
      room('The unlit floor',0,-28,55,28,3.5);
      room('West guard',-20,-34,14,15,1.8);
      room('East guard',20,-34,14,15,1.8);
      room('The open grille',0,-54,20,21,1.7);
      path(0,1,8.4);path(1,2,5.8);path(1,3,5.8);path(1,4,6.45);
      vista=[0,6.7,23, 0,7,-44, 51];
      spire=[0,-101,2.04];
      break;
    case 'hunt':
      room('The dead lanterns',0,0,13,15,3.2);
      room('Silent passage',16,-18,16,16,4);
      room('The Snuffer',16,-49);
      path(0,1,4.5);path(1,2,5.45);
      vista=[-12,8,20, 16,4.2,-38, 54];
      break;
    case 'clue':
      room('The side chapel',0,0,19,14,2.3);
      room('The projection booth',-15,-17,21,18,4.2);
      room('The Shadow Play',-15,-42,48,36,8);
      path(0,1,5.7);path(1,2,7);
      vista=[10,7.6,20, -15,6,-42, 52];
      break;
    case 'secret':
      room('Behind the screen',0,0,18,17,2);
      room('The Uncounted Soul',0,-36);
      path(0,1,5.9);
      vista=[0,6.2,21, 0,6.5,-42, 51];
      break;
  }
  const last=P.at(-1);
  // The regular game refers to every destination by bossAt, including
  // normal missions. Only true duels receive the full circular floor.
  if(!P.some(p=>p.boss))last.boss=true;
  if(!gates.length) exit(P.length-1,nextStops[stage.id][0]);
  return {P,B,gates,stage,vista,spire,lampWalk:true,walking:true,realm:'lamps',seed:235+stage.index,
    venue:stage.node.boss||'lamps',court:stage.node.boss,name:stage.title};
}

// Exact loops for the plan and the renderer. Edges point clockwise on
// screen. Bridges extend into the rooms, as they do for the floor clamp.
export function outlines({P,B}){
  const loops=P.map(p=>p.hull?p.hull.map(h=>[
    p.x+h.nx*h.d+h.nz*h.lo,p.z+h.nz*h.d-h.nx*h.lo
  ]).reverse():Array.from({length:96},(_,i)=>[p.x+(p.r+lip)*cos(i*PI/48),p.z+(p.r+lip)*sin(i*PI/48)]));
  for(const b of B){
    const a=P[b.a],c=P[b.b],x=c.x-a.x,z=c.z-a.z,f=b.w/hypot(x,z);
    loops.push([[a.x+z*f,a.z-x*f],[c.x+z*f,c.z-x*f],[c.x-z*f,c.z+x*f],[a.x-z*f,a.z+x*f]]);
  }
  return loops;
}
