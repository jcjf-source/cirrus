// 01 · Two Shadows. The whole and open wings are paired across
// the approach. The divided gate stands on the north lip of the court.
import { at,rad,hoop } from '../hours/kit.js';
import { C,S,origin,plinth,root,roundel,sprays,lantern,tree,bowl } from './flora.js';
import { pier,arch,opening,screen,barrel,lath } from './glass.js';
import { twin,dialFlower } from './flowers.js';
import { fork, pediment } from './made/phototropes.js';
import { dividedPool,shards } from './made/inlays.js';
import { beyond, forkedWalk, seedWalk } from './made/thresholds.js';
import { climber } from './made/receiver.js';
import { pool } from './made/parterres.js';
import { lilacWalk } from './made/trestles.js';

function divided(k,p) {
  for(const s of S) {
    const q=at(p,0,12*s);
    plinth(k,q,12,6.12,1.57);
    const u=at(q,0,-4.53*s),v=at(q,0,4.56*s);
    pier(k,u,11.16,2.91,0,1.57);
    pier(k,v,8.12,2.23,0,1.57);
    if(!k.finished)k.box(q,9.82,3.52,1.57,8.25,C.stone);
    k.box(q,9.82,3.87,9.82,.65,C.chalk);
    for(const j of S){
      const b=at(q,0,0,j*1.84);
      screen(k,b,0,6.22,7.99,2,s<0?C.honey:C.lilac,1.57);
      hoop(k,b,9.61,3.62,.43,.53,C.bronze,0,-90,90,10);
    }
    k.section(q,0,[[-4.62,10.47],[4.62,10.47],[0,14.52]],3.85,C.lime);
    k.record(q,9.24,3.85,10.47,4.05,0,C.lime,'gable');
    if(k.finished)pediment(k,q,s,v);
    else {
      k.drum(q,1.06,14.18,2.71,C.bronze,6,.042);
      k.drum(v,1.16,9.69,3.04,C.lime,6,.075);
    }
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
  if(k.finished)fork(k,p);
  dialFlower(k,at(p,0,0,1.46),15.57,0,3.16);
  twin(k,p);
}

export const rooms={
  'eclipse-quay'(k) {
    const p=origin(k);
    for(const s of S){
      const q=at(p,0,10,11*s);
      pier(k,q,6.28,2.84);
      lantern(k,q,6.28,2.72,s<0?C.honey:C.pearl);
      bowl(k,at(p,0,-10,12*s),3.93,s<0?C.honey:C.lilac);
      if(k.finished)for(const i of S)k.bar(at(p,0,4.61*i,s*5),at(p,0,20.5*i,s*5),.16,.011,.009,C.bronze);
      else k.bar(at(p,0,-20,s*5),at(p,0,21,s*5),.28,.03,.013,C.bronze);
    }
    roundel(k,p,6.67);
  },
  'lily-parterre'(k) {
    const p=origin(k);
    for(const s of S) {
      const q=at(p,0,-6,s*19);
      screen(k,q,0,31,10.65,4,s<0?C.honey:C.lilac);
      if(k.finished){
        pool(k,at(p,0,-6.5,s*15.53),0,13.87,4.02,s<0?C.cream:C.lilac);
        for(const e of S)climber(k,at(q,0,e*15.5),0,10.61,e+s*4.21);
      }
      for(const u of [-17,4]) {
        bowl(k,at(p,0,u,s*17.14),3.02,s<0?C.honey:C.pearl,1.23);
        sprays(k,at(p,0,u,s*19),10.48,4.8);
      }
    }
    roundel(k,p,10.24);
  },
  'whole-glass-n'(k) {
    const p=origin(k);
    barrel(k,p,Math.PI/2,36,42,31,2,C.honey,0,2.24,true);
    for(const x of [-10,10])bowl(k,at(p,0,x,-16),3.32,C.honey);
    if(k.finished){
      for(const s of S)pool(k,at(p,0,s*4.09,-16.64),0,4.08,4.28,C.honey);
      const q=at(p,0,0,-18);
      climber(k,q,0,13.1,1.31);
      for(const s of S){
        root(k,q,0,[[.19*s,6.17,.71,.29],[1.41*s,8.68,.41,.41],
          [3.71*s,10.36,.32,.339],[6.41*s,12.08,.31,.216],
          [7.59*s,12.74,.27,.119],[10.49*s,13.12,.16,.078]],C.white);
        sprays(k,at(q,0,4.48*s,.31),10.73,5.36+s*.47,0,C.cream);
      }
      k.lustre(at(q,0,0,1.94),6.9,7.26,C.honey,.79);
    }
    roundel(k,p,13);
  },
  'broken-glass-s'(k) {
    const p=origin(k);
    lath(k,at(p,0,0,-3),0,32,30,23,3,C.lilac,2.23);
    if(k.finished){
      for(const s of S)shards(k,at(p,0,14*s,2),4,6+s);
      lilacWalk(k,p);
    }
    tree(k,at(p,0,-22,14),18,rad(27),7.42);
    roundel(k,p,13,15);
  },
  'seed-vault'(k) {
    const p=origin(k);
    for(const s of S) {
      screen(k,at(p,0,s*11),Math.PI/2,22,10,3,C.lilac);
      for(const v of [-6,0,6])bowl(k,at(p,0,s*7,v),2.13,v?C.lilac:C.pearl);
      if(k.finished)seedWalk(k,p,s);
    }
    screen(k,at(p,0,0,11),0,20,10,3,C.lilac);
    arch(k,at(p,0,0,7),0,10,9.8,1.42,0,C.lilac);
  },
  'forked-landing'(k) {
    const p=origin(k);
    for(const s of S){
      const u=at(p,0,0,s*16);
      bowl(k,u,3.93,s<0?C.gold:C.lilac);
      if(!k.finished)k.slab([at(p,0,-3,16*s),at(p,0,3,16*s),p],.033,.007,s<0?C.bronze:C.plum);
    }
    if(k.finished)return dividedPool(k,p);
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
      const a=opening(k,p,q,11,15.2,1.88,s<0?C.amber:C.lilac);
      if(k.finished) {
        forkedWalk(k,p,q,a,s);
        beyond(k,p,s);
      } else k.bar(p,q,.54,.025,.007,s<0?C.bronze:C.plum);
      if(s<0)screen(k,at(p,0,-4,-15),0,23,8,3,C.honey);
      else for(const dx of [-12,-1])bowl(k,at(p,0,dx,13),4.27,C.lilac);
    }
  }
};


export const views={
  'eclipse-quay':[[0,0,-90,9,10],[-77,17,[-205,6,0],42,53]],
  'lily-parterre':[[-13,0,-90,9,10],[-113,29,[-109,4,0],60,52]],
  'whole-glass-n':[[-12,6,-57,7,10],[-90,15,[-19,14,-96],49,58]],
  'broken-glass-s':[[1,-9,169,8,9],[166,18,[-18,14,97],52,55]],
  'seed-vault':[[0,-7,180,9,8],[180,16,[-18,9,162],29,53]],
  'forked-landing':[[-10,0,-90,9,10],[-94,36,[64,7,0],48,49]],
  'two-shadows-court':[[0,12,0,1,10],[0,7,[158,15,-4],50,58]],
  'garden-split':[[-9,0,-90,9,10],[-76,20,[247,10,0],44,56]],
};
