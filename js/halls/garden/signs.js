// 11 · Three Signs. Number from the rear case clockwise. The west
// flower, east graft and rear sprout are read in the order III, II, I.
import { at,polar,rad,rod,hoop,numeral } from '../hours/kit.js';
import { C,S,origin,plinth,root,leaf,lily,pane,glow,vec,roundel,bowl } from './flora.js';
import { pier,arch,screen,passage,track,lamps,veil } from './glass.js';
import { orangery,orchard,pads } from './horizon.js';

function specimen(k,p,j) {
  if(j===1) {
    root(k,p,0,[[0,-1.72,0,.66],[.28,1.25,0,.51],[-.26,3.7,.34,.27],[.13,5.82,-.06,.16]],C.bark);
    for(const s of S)leaf(k,p,s<0?Math.PI:0,4.27,1.86,1.34,s<0?1.74:2.36,C.sage,C.leaf);
    glow(k,()=>k.drum(p,.34,5.45,.84,C.cream,8,.09));
    k.drum(p,1.37,1.48,.085,C.ink);
    k.ring(p,1.52,.2,1.54,.11,C.bronze,0,360,16);
  }else if(j===2){
    for(const s of S) {
      root(k,p,0,[[s*1.34,1.45,0,.32],[s*1.13,2.49,.25,.286],[s*.23,3.62,.16,.24],
        [s*.162,4.84,0,.186],[-s*1.23,6.53,.085,.136]],C.white);
      lily(k,at(p,0,-s*1.23,.085),6.46,.81,s<0?C.lilac:C.pearl,6);
    }
    for(let j=0;j<4;j++)k.drum(p,.61,3.72+j*.269,.171,C.copper,10);
  }else {
    root(k,p,0,[[0,1.51,0,.36],[.52,2.77,.11,.24],[0,4.63,0,.191]],C.jade);
    for(const s of S)leaf(k,p,s<0?Math.PI:0,2.33,1.73,1.06,1.7,C.sage,C.jade);
    glow(k,()=>lily(k,p,4.51,2.11,C.amber,9));
  }
}
function casework(k,p,j) {
  const c=[0,C.sage,C.lilac,C.honey][j];
  plinth(k,p,6,6,1.52,0,C.iron);
  for(let i=0;i<8;i++) {
    const l=polar(p,2.92,45*i),q=polar(p,2.92,45*(i+1));
    k.drum(l,.142,1.52,6.41,C.bronze,7);
    pane(k,[vec(l,1.52),vec(q,1.52),vec(q,7.91),vec(l,7.91)],c);
    const u=polar(p,1.38,45*i),v=polar(p,1.38,45*(i+1));
    rod(k,l,u,7.93,9.41,.162,C.bronze);
    pane(k,[vec(l,7.93),vec(q,7.93),vec(v,9.41),vec(u,9.41)],c);
  }
  k.ring(p,3,.54,7.81,.39,C.copper,0,360,8);
  glow(k,()=>k.ring(p,2.86,.16,1.62,.129,c,0,360,8));
  k.drum(p,1.42,9.39,.38,C.iron,8,.7);
  k.drum(p,.76,9.77,.23,C.brass,8,.28);
  specimen(k,p,j);
}

export const edits={
  'p-g11-6':{b:{room:'lantern-riddle-court',x:-4/58,y:-14/58}},
};
export const rooms={
  'lantern-west-g'(k){
    const p=origin(k);
    for(const s of S)casework(k,at(p,0,-9,12*s),s<0?1:3);
    roundel(k,p,8.21);
  },
  'sprout-wing'(k) {
    const p=origin(k);
    screen(k,at(p,0,0,-19),0,43,12,5,C.sage);
    for(const d of [-15,0,15])casework(k,at(p,0,d,-15.67),1);
    for(const s of S)bowl(k,at(p,0,14*s,12.77),3.22,C.cream);
  },
  'graft-wing'(k) {
    const p=origin(k);
    for(const s of S) {
      casework(k,at(p,0,14*s,11),2);
      arch(k,at(p,0,s*14,15),0,11,13,1.39,0,C.lilac);
    }
    roundel(k,p,11.82);
  },
  'shaft-vault'(k) {
    const p=origin(k);
    screen(k,at(p,0,0,10),0,22,13,3,C.ice);
    for(const s of S) {
      casework(k,at(p,0,8*s,3),s<0?2:1);
      bowl(k,at(p,0,8*s,-7),3.38,C.pearl);
    }
  },
  'trident-g-hub'(k) {
    const p=origin(k);
    for(let j=0;j<3;j++) {
      const q=at(p,0,14*(j-1),-12);
      pier(k,q,5.61,2.61);
      const c=[C.honey,C.lilac,C.sage][j];
      hoop(k,q,7.54,2.13,.29,.42,c,0,0,360,24);
      numeral(k,at(q,0,0,4),3-j,2.37);
    }
  },
  'lantern-riddle-court'(k) {
    const p=origin(k);
    for(const [j,t] of [[1,0],[2,90],[3,270]]) {
      const q=polar(p,j===1?24:22,t);
      casework(k,q,j);
      numeral(k,polar(p,16.67,t),j,2.73,rad(t));
    }
    k.ring(p,14.33,.31,.027,.012,C.bronze,0,360,48);
    k.ring(p,12.79,.116,.027,.012,C.stone,0,360,48);
  },
  'root-drop-exit'(k) {
    const p=origin(k);
    for(const s of S) {
      const u=at(p,0,s*14,-10*s);
      plinth(k,u,5.7,5.7,1.12);
      root(k,u,0,[[0,1,0,1.69],[-.89*s,6,.39,1.29],[-4*s,10,3.21*s,.97],
        [-8*s,11.52,7*s,.71],[-14*s,11.73,10*s,.39]],C.white);
    }
    k.ring(p,10.11,.51,.026,.011,C.iron);
    k.ring(p,9.41,.25,.026,.011,C.bronze);
  }
};
export const roads={
  'p-g11-1':(k,b)=>passage(k,b,C.glass,{count:3}),
  'p-g11-2':(k,b)=>passage(k,b,C.lilac,{flowers:true}),
  'p-g11-sec':(k,b)=>veil(k,b,C.cream),
  'p-g11-3':(k,b)=>lamps(k,b,C.cream,4),
  'p-g11-4':(k,b)=>lamps(k,b,C.amber,3),
  'p-g11-5':(k,b)=>track(k,b,C.honey),
  'p-g11-6':(k,b)=>track(k,b,C.sage),
  'p-g11-7':(k,b)=>track(k,b,C.lilac),
  'p-g11-9':(k,b)=>passage(k,b,C.ice,{flowers:true,crack:3}),
};
export const back={
  'three-signs'(k) {
    k.y=6;
    orangery(k,[105,-13],0,14,33,29,true,C.lilac);
    orchard(k,[160,33],9,28,C.cream);
    orchard(k,[112,118],10,31);
    pads(k,[119,28],8,C.lilac);
    pads(k,[146,60],10);
  }
};
export const views={
  'lantern-west-g':[[0,0,-83,8,9],[-76,19,[-196,14,-64],41,54]],
  'sprout-wing':[[3,9,11,8,9],[6,16,[-98,14,-112],46,54]],
  'graft-wing':[[1,-9,180,8,9],[174,19,[-92,14,46],48,55]],
  'shaft-vault':[[0,-7,180,8,7],[180,17,[-92,13,114],29,53]],
  'trident-g-hub':[[-8,-5,-115,9,9],[-125,22,[-2,13,-4],42,55]],
  'lantern-riddle-court':[[0,9,0,7,10],[0,14,[112,10,55],44,53]],
  'root-drop-exit':[[-7,-6,-131,6,10],[-135,13,[194,10,144],39,55]],
};
