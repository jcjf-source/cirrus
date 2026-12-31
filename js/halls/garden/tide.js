// 06 · High Water. All the high lips face the wet side. Even the
// white graft between the two bowls stays outside the fighting circle.
import { at,polar,rod,hoop } from '../hours/kit.js';
import { C,S,origin,layer,root,plinth,roundel,bowl,lily,leaf,tree } from './flora.js';
import { departure,dome,passage,track,lamps,veil } from './glass.js';
import { orangery,orchard,pads,waterline } from './horizon.js';

// The wet bed and both of its curved retaining walls follow the same
// segments. Join the collision to those walls, including the two ends.
export function race(k,p,r,start,end,w,h,c) {
  const far=k.layer==='surrounds',n=Math.ceil((end-start)/8);
  const base=far?waterline(k)-k.y-2:0;
  k.ring(p,r,w,base,h-base,C.stone,start,end,n);
  layer(k,'water',()=>k.ring(p,r-.35,w-.7,h-.028,.081,C.pool,start,end,n));
  for(const R of [r,r-w+.41]){
    k.ring(p,R,.41,h-.03,.23,C.chalk,start,end,n);
    k.ring(p,R,.47,h+.2,.083,C.bronze,start,end,n);
  }
  for(const t of [start,end])k.bar(polar(p,r-w,t),polar(p,r,t),.44,h-.06,.33,C.lime);
  for(let j=0;j<n;j++){
    const a=start+j*(end-start)/n,b=a+(end-start)/n;
    const P=[polar(p,r,a),polar(p,r,b),polar(p,r-w,b),polar(p,r-w,a)];
    if(!far)k.stop(P);
    k.fit?.decks.push({P,y:k.y+h});
    if(j%2===0)lily(k,polar(p,r-w/2,(a+b)/2),h+.05,w*.324,c,6);
  }
}
function joined(k,p,a) {
  for(const s of S){
    const q=at(p,a,s*5.06);
    bowl(k,q,3.91,s<0?C.pearl:C.lilac,2.6,a);
    root(k,p,a,[[s*4.96,2.53,0,.43],[s*3.75,4.36,-.51,.358],
      [s*2.36,4.89,-.48,.341],[s*.71,5.08,.057,.249],[0,5.02,0,.19]],C.white);
    lily(k,q,3.45,2.45,s<0?C.pearl:C.lilac);
    leaf(k,p,a+s*Math.PI/2,5,1.68,.64,.91,C.sage,C.jade);
  }
  for(const d of [-.4,0,.4])hoop(k,at(p,a,d),5.03,.42,.14,.22,C.brass,a+Math.PI/2,0,360,14);
}

function sluice(k,p,a) {
  plinth(k,p,13,3.12,.93,a);
  for(const s of S) {
    const q=at(p,a,s*5.14);
    k.box(q,1.22,1.8,.93,7.33,C.iron,a);
    k.box(q,1.52,2,7.86,.58,C.bronze,a);
  }
  k.box(p,12.61,1.92,8.39,.87,C.lime,a);
  for(let i=-4;i<=4;i++)k.box(at(p,a,i),.63,.59,.93,7.5,C.bronze,a);
  const u=at(p,a,0,1.2);
  hoop(k,u,4.89,2.32,.237,.41,C.bronze,a,0,360,24);
  for(let j=0;j<6;j++)rod(k,u,at(u,a,2.21*Math.cos(j*Math.PI/3)),4.89,
    4.89+2.21*Math.sin(j*Math.PI/3),.19,C.copper);
  k.box(p,.66,3.07,4.56,.66,C.brass,a);
}

export const rooms={
  'basin-entry-n'(k) {
    const p=origin(k);
    for(const s of S)race(k,p,17.62,s*90-47,s*90+47,5.82,1.19,s<0?C.pearl:C.lilac);
    k.ring(p,7,.27,.027,.012,C.bronze);
  },
  'pale-bed-w'(k) {
    const p=origin(k);
    race(k,p,23.37,210,304,5.2,2.16,C.cream);
    race(k,p,18,210,304,4.1,1.03,C.pearl);
    tree(k,at(p,0,17,-14),21,0,8.51,C.cream);
    roundel(k,p,11.46);
  },
  'violet-bed-e'(k) {
    const p=origin(k);
    race(k,p,23.48,94,140,6.28,1.46,C.lilac);
    race(k,p,24.46,12,71,6.42,2.29,C.pearl);
    roundel(k,p,12.7);
  },
  'basin-vault'(k) {
    const p=origin(k);
    sluice(k,at(p,0,10),Math.PI/2);
    for(const s of S)race(k,p,12.61,s*90+49,s*90+131,4.17,1.47,s>0?C.pearl:C.lilac);
  },
  'graft-pool-hub'(k) {
    const p=origin(k);
    for(const s of S) {
      race(k,p,21,s*90-27,s*90+27,5.34,1.05,s<0?C.pearl:C.lilac);
      root(k,p,s*Math.PI/2,[[0,1,-17,.31],[-2.6,3,-18,.25],[1.77,4,-18,.196],[4.31,1.12,-19,.112]]);
    }
    roundel(k,p,12.15);
  },
  'twin-basin-court'(k) {
    const p=origin(k);
    joined(k,at(p,0,-24),-Math.PI/2);
    race(k,p,28.6,78,147,4.04,1.63,C.lilac);
    race(k,p,24.33,78,147,3.14,.83,C.pearl);
    k.ring(p,17.96,.31,.027,.011,C.bronze,0,360,48);
    k.ring(p,15.83,.14,.028,.01,C.stone,0,360,48);
  },
  'grafter-exit-s'(k) {
    const p=origin(k);
    departure(k,3,21,16.35,2.61,C.pearl);
    for(const s of S)bowl(k,at(p,0,14*s,-4),5.34,s<0?C.pearl:C.lilac);
  }
};
export const roads={
  'p-g6-1':(k,b)=>lamps(k,b,C.cream,3),
  'p-g6-2':(k,b)=>track(k,b,C.lilac),
  'p-g6-sec':(k,b)=>veil(k,b,C.jade),
  'p-g6-3':(k,b)=>track(k,b,C.glass),
  'p-g6-4':(k,b)=>track(k,b,C.honey),
  'p-g6-5':(k,b)=>lamps(k,b,C.lilac,3),
  'p-g6-6':(k,b)=>track(k,b,C.copper),
  'p-g6-7':(k,b)=>passage(k,b,C.ice,{count:8,h:15,crack:5}),
  'p-g6-8':(k,b)=>lamps(k,b,C.cream),
};
export const back={
  'high-water'(k){
    const p=[0,118];
    for(let i=0;i<3;i++) {
      race(k,p,35.51+6.31*i,85,151,6.12,2.44+i*1.47,i%2?C.pearl:C.lilac);
      race(k,p,35.51+6.31*i,211,275,6.12,1.21+i*1.21,i%2?C.lilac:C.pearl);
    }
    const q=[-69,136];
    k.footing(q,39,39,8);
    dome(k,q,17,15,12,C.ice,{crack:[0,2,3,4,9]});
    orchard(k,[-55,91],9,31,C.cream);
    orchard(k,[49,164],9,29,C.lilac);
    orangery(k,[-6,-145],0,13,34,33,true,C.lilac);
    pads(k,[29,114],8);
  }
};
export const views={
  'basin-entry-n':[[0,0,180,8,10],[180,18,[0,7,-205],43,52]],
  'pale-bed-w':[[4,-10,137,9,9],[-126,27,[-92,7,-102],53,54]],
  'violet-bed-e':[[0,-9,-138,9,10],[-145,32,[92,3,-87],51,54]],
  'basin-vault':[[-8,0,-90,8,8],[-90,16,[164,3,-88],28,53]],
  'graft-pool-hub':[[0,-11,180,8,10],[164,29,[0,3,2],48,52]],
  'twin-basin-court':[[10,-4,99,7,10],[113,10,[-7,4,119],45,52]],
  'grafter-exit-s':[[0,-9,180,7,9],[168,14,[0,5,206],39,55]],
};
