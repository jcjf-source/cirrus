// 01 · Two Shadows. The intact and shattered wings are paired across
// the approach. The divided gate stands on the north lip of the court.
import { at,rad,hoop } from '../hours/kit.js';
import { C,S,origin,plinth,root,roundel,sprays,lantern,tree,bowl } from './flora.js';
import { pier,arch,opening,screen,barrel,passage,track,lamps,veil } from './glass.js';
import { orangery,orchard,pads } from './horizon.js';
import { twin,dialFlower } from './flowers.js';

function divided(k,p) {
  for(const s of S) {
    const q=at(p,0,12*s);
    plinth(k,q,12,6.12,1.57);
    const u=at(q,0,-4.53*s),v=at(q,0,4.56*s);
    pier(k,u,11.16,2.91,0,1.57);
    pier(k,v,8.12,2.23,0,1.57);
    k.box(q,9.82,3.52,1.57,8.25,C.stone);
    k.box(q,9.82,3.87,9.82,.65,C.chalk);
    for(const j of S){
      const b=at(q,0,0,j*1.84);
      screen(k,b,0,6.22,7.99,2,s<0?C.honey:C.lilac,false,1.57);
      hoop(k,b,9.61,3.62,.43,.53,C.bronze,0,-90,90,10);
    }
    k.section(q,0,[[-4.62,10.47],[4.62,10.47],[0,14.52]],3.85,C.lime);
    k.record(q,9.24,3.85,10.47,4.05,0,C.lime,'gable');
    k.drum(q,1.06,14.18,2.71,C.bronze,6,.042);
    k.drum(v,1.16,9.69,3.04,C.lime,6,.075);
    // Planted in the reveal, growing on the inside of the hoop.
    root(k,p,0,[[s*7.54,1.53,2.61,.65],[s*6.84,4.45,2.24,.6],[s*7.97,7.81,1.61,.58],
      [s*6.95,10.6,1.83,.51],[s*3.82,12.02,1.49,.48],[s*2.03,11.47,1.14,.44],
      [0,11.96,1.17,.403],[-s*2.88,13.97,1.22,.301],[-s*4.07,16.88,.99,.096]],C.white);
    root(k,p,0,[[s*7.97,7.81,1.61,.39],[s*6.34,9.86,1.43,.33],[s*3.16,10.02,1.31,.24],
      [s*1.82,10.92,1.38,.102]],C.bark);
    sprays(k,at(p,0,s*5.99,1.67),10.37,2.81,0,s<0?C.gold:C.lilac);
  }
  const y=12.73;
  for(const [r,w,d,c] of [[7.69,1.67,2.73,C.lime],[7.77,.41,3.14,C.bronze],[6.12,.34,3.07,C.chalk]])
    hoop(k,p,y,r,w,d,c,0,-90,90,24);
  k.box(p,1.62,3.32,18.14,2.59,C.chalk);
  k.box(p,.93,1.96,15.54,3.67,C.bronze);
  dialFlower(k,at(p,0,0,1.46),15.57,0,3.16);
  twin(k,p);
}

export const edits={
  'p-g1-2':{b:{room:'whole-glass-n',x:-10.5/56,y:18/44}},
};

export const rooms={
  'eclipse-quay'(k) {
    const p=origin(k);
    for(const s of S){
      const q=at(p,0,10,11*s);
      pier(k,q,6.28,2.84);
      lantern(k,q,6.28,2.72,s<0?C.honey:C.pearl);
      bowl(k,at(p,0,-10,12*s),3.93,s<0?C.honey:C.lilac);
      k.bar(at(p,0,-20,s*5),at(p,0,21,s*5),.28,.03,.013,C.bronze);
    }
    roundel(k,p,6.67);
  },
  'lily-parterre'(k) {
    const p=origin(k);
    for(const s of S) {
      const q=at(p,0,-6,s*19);
      screen(k,q,0,31,10.65,4,s<0?C.honey:C.lilac);
      for(const u of [-17,4]) {
        bowl(k,at(p,0,u,s*17.14),3.02,s<0?C.honey:C.pearl,1.23);
        sprays(k,at(p,0,u,s*19),10.48,4.8);
      }
    }
    roundel(k,p,10.24);
  },
  'whole-glass-n'(k) {
    const p=origin(k);
    barrel(k,p,Math.PI/2,36,42,31,2,C.honey,0,0,2.24,true);
    for(const x of [-10,10])bowl(k,at(p,0,x,-16),3.32,C.honey);
    roundel(k,p,13);
  },
  'broken-glass-s'(k) {
    const p=origin(k);
    barrel(k,at(p,0,0,-3),0,32,30,27,3,C.lilac,1,0,2.23,true);
    tree(k,at(p,0,-22,14),18,rad(27),7.42);
    roundel(k,p,13,15);
  },
  'seed-vault'(k) {
    const p=origin(k);
    for(const s of S) {
      screen(k,at(p,0,s*11),Math.PI/2,22,10,3,C.lilac);
      for(const v of [-6,0,6])bowl(k,at(p,0,s*7,v),2.13,v?C.lilac:C.pearl);
    }
    screen(k,at(p,0,0,11),0,20,10,3,C.lilac);
    arch(k,at(p,0,0,7),0,10,9.8,1.42,0,C.lilac);
  },
  'forked-landing'(k) {
    const p=origin(k);
    for(const s of S){
      const u=at(p,0,0,s*16);
      bowl(k,u,3.93,s<0?C.gold:C.lilac);
      k.slab([at(p,0,-3,16*s),at(p,0,3,16*s),p],.033,.007,s<0?C.bronze:C.plum);
    }
    k.ring(p,9,.31,.025,.007,C.bronze);
  },
  'two-shadows-court'(k) {
    const p=origin(k);
    divided(k,at(p,0,0,-20.11));
    roundel(k,p,16.76);
    k.ring(p,22,.36,.025,.006,C.bronze,0,360,56);
    for(const s of S) bowl(k,at(p,0,23*s,-10),3.12,s<0?C.honey:C.lilac);
  },
  'garden-split'(k) {
    const p=origin(k);
    for(const s of S) {
      const q=at(p,0,13,10*s);
      opening(k,p,q,11,15.2,1.88,s<0?C.amber:C.lilac);
      k.bar(p,q,.54,.025,.007,s<0?C.bronze:C.plum);
      if(s<0)screen(k,at(p,0,-4,-15),0,23,8,3,C.honey);
      else for(const dx of [-12,-1])bowl(k,at(p,0,dx,13),4.27,C.lilac);
    }
  }
};

export const roads={
  'p-g1-1':(k,b)=>lamps(k,b,C.amber,3),
  'p-g1-2':(k,b)=>track(k,b,C.honey),
  'p-g1-3':(k,b)=>track(k,b,C.lilac),
  'p-g1-sec':veil,
  'p-g1-4':(k,b)=>passage(k,b,C.honey,{flowers:true}),
  'p-g1-5':(k,b)=>lamps(k,b,C.lilac,4),
  'p-g1-6':(k,b)=>track(k,b,C.sage),
  'p-g1-7':(k,b)=>lamps(k,b,C.cream),
  'p-g1-8':(k,b)=>lamps(k,b,C.lilac,5),
  'p-g1-9':(k,b)=>passage(k,b,C.ice,{count:2}),
};

export const back={
  'two-shadows'(k) {
    k.y=6;
    for(const s of S){
      orangery(k,[158+41*s,-37],rad(s*23),14,32,34,s===1,s===1?C.lilac:C.honey);
      const axis=rad(s*23),facade=at([158+41*s,-37],axis,0,7);
      screen(k,facade,axis,25,18.24,3,s<0?C.honey:C.lilac,s===1);
      for(const dx of [-8,5])sprays(k,at(facade,axis,dx),18.43,8,axis,s<0?C.cream:C.lilac);
      pads(k,[158+s*31,-14],10,s<0?C.cream:C.lilac);
      orchard(k,[158+s*68,-52],11,31,s<0?C.cream:C.lilac);
    }
    orchard(k,[-147,-49],11,31,C.cream);
    orchard(k,[-144,53],12,32);
    orangery(k,[302,-29],Math.PI/2,11,32,26,false,C.amber);
    k.y=0;
    orchard(k,[300,31],9,27);
  }
};
export const views={
  'eclipse-quay':[[0,0,-90,9,10],[-77,17,[-205,6,0],42,53]],
  'lily-parterre':[[-13,0,-90,9,10],[-113,29,[-109,4,0],60,52]],
  'whole-glass-n':[[-12,6,-57,7,10],[-90,15,[-19,14,-96],49,58]],
  'broken-glass-s':[[1,-9,169,8,9],[166,18,[-18,14,97],52,55]],
  'seed-vault':[[0,-7,180,9,8],[180,16,[-18,9,162],29,53]],
  'forked-landing':[[-10,0,-90,9,10],[-94,36,[64,7,0],48,49]],
  'two-shadows-court':[[0,12,0,6,10],[0,7,[158,15,-4],50,58]],
  'garden-split':[[-9,0,-90,9,10],[-76,20,[247,10,0],44,56]],
};
