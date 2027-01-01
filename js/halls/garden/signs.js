// 11 · Three Signs. Number from the rear case clockwise. The west
// flower, east graft and rear sprout are read in the order III, II, I.
import { at,polar,rad,rod,hoop,numeral } from '../hours/kit.js';
import { C,S,origin,plinth,root,leaf,lily,pane,glow,vec,roundel,bowl,sprays,layer } from './flora.js';
import { pier,arch,screen } from './glass.js';
import { displayRow, herbarium, specimenBadge, specimenCase, specimenSeal } from './made/specimens.js';
import { loop, path, stud, upright } from './made/metalwork.js';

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
  if(k.finished)return specimenCase(k,p,j,c);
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

// The landing looks down four metres into a second row of the same
// greenhouse. Leave each case on its own pier clear of both walks.
function lowerCases(k) {
  const row=displayRow(k.c.lay),deck=k.y;
  layer(k,'surrounds',()=>{
    try {
      k.y=deck-4;
      for(const [i,q] of row.entries()){
        k.drum(q,2.79,-k.y-1,k.y+.27,C.stone,12,2.19);
        k.drum(q,2.29,-1.91,.29,C.copper,12);
        k.drum(q,2.32,-1.62,.8,C.lime,12,3.26);
        k.box(q,6.83,6.83,-.84,.43,C.stone);
        k.box(q,6.52,6.52,-.41,.28,C.brass);
        k.box(q,6.77,6.77,-.13,.13,C.chalk);
        casework(k,q,3-i);
      }
    } finally { k.y=deck; }
  });
}

// The two stock roots act as the lintel for the old lifting tackle.
// Ropes turn over a grooved wheel with a short hook at the free end.
function hoist(k,p) {
  const a=-Math.atan2(10,14),U=upright(k,p,a),iron=k.coat(C.iron);
  for(const s of S){
    const q=at(p,a,0,s*.22);
    k.box(q,.34,.18,10.19,1.62,C.copper,a);
    hoop(k,q,10.18,.978,.169,.128,C.bronze,a,0,360,36);
    hoop(k,q,10.18,.771,.047,.109,C.brass,a,0,360,36);
    const side=at(p,a,s*.972);
    k.tube([U(.972*s,10.21),U(.972*s,7.14+.63*s)],.067,k.paint('cloth',0xb59767),{n:6});
    k.drum(side,.144,7.04+.63*s,.22,C.bronze,10);
    if(s>0){
      k.lathe(side,6.61,[[.043,0],[.231,.16],[.308,.38],[.274,.63],[.112,1.16]],
        k.coat(C.copper),{n:16,lobes:8,flute:.13});
      k.drum(side,.31,6.98,.084,C.brass,16);
    } else {
      hoop(k,side,6.22,.229,.077,.117,C.copper,a,0,360,18);
      k.tube(path(14,t=>U(-.972-.35*Math.sin(5.24*t),5.68+.377*Math.cos(5.24*t))),
        t=>.12-.094*t,iron,{n:7});
    }
  }
  k.tube([U(0,10.18,-.52),U(0,10.18,.52)],.26,k.coat(C.copper),{n:12});
  stud(k,U(0,10.18,.536),.199,k.coat(C.brass));
  for(let i=0;i<4;i++){
    const t=Math.PI*i/4,x=.903*Math.sin(t),y=.903*Math.cos(t);
    k.tube([U(x,10.18+y),U(-x,10.18-y)],.071,iron,{n:5});
  }
  k.tube(path(22,t=>U(.972*Math.cos(t*Math.PI),10.18+.972*Math.sin(t*Math.PI))),
    .067,k.paint('cloth',0xb59767),{n:6});
}

function shaftGlass(k,p) {
  k.polygon(loop(96,t=>k.v(at(p,-t,9.62),.016)),k.paint('shaft',C.pool));
  // The glass is bolted into a pair of concentric bronze frames.
  const metal=k.paint('inlay',0x996633);
  for(const d of [3.39,7.09])k.ring(p,d,.151,.031,.012,metal,0,360,96);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,d=i%3?7.02:3.27;
    k.bar(at(p,a,d),at(p,a,9.71),.133,.018,.016,metal);
    const q=at(p,a,9.49);
    k.box(q,.86,.57,.038,.021,C.copper,a);
    for(const side of S)k.drum(at(q,a,.23*side),.09,.059,.021,C.brass,8);
    if(i%3) {
      k.bar(at(p,a,3.33),at(p,a,7.03),.057,.018,.016,metal);
    } else {
      k.ring(at(p,a,.87),.932,.053,.023,.01,C.bronze,0,360,36);
      k.bar(at(p,a,1.75),at(p,a,3.31),.082,.018,.016,metal);
      k.drum(at(p,a,3.32),.131,.044,.023,C.brass,12);
    }
  }
  k.drum(p,.191,.044,.023,C.brass,12);
}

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
    if(k.finished)lowerCases(k);
    for(let j=0;j<3;j++) {
      const q=at(p,0,14*(j-1),-12);
      pier(k,q,5.61,2.61);
      const c=[C.honey,C.lilac,C.sage][j];
      hoop(k,q,7.54,2.13,.29,.42,c,0,0,360,24);
      if(k.finished){
        specimenBadge(k,q,3-j,c);
        specimenSeal(k,at(q,0,0,4),3-j,0);
      } else numeral(k,at(q,0,0,4),3-j,2.37);
    }
  },
  'lantern-riddle-court'(k) {
    const p=origin(k);
    if(k.finished)herbarium(k,p);
    for(const [j,t] of [[1,0],[2,90],[3,270]]) {
      const q=polar(p,j===1?24:22,t);
      casework(k,q,j);
      if(k.finished)specimenSeal(k,polar(p,16.67,t),j,rad(t));
      else numeral(k,polar(p,16.67,t),j,2.73,rad(t));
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
      if(k.finished) {
        k.drum(u,2.12,1.1,.19,k.paint('soil',0x4c433b),24);
        k.ring(u,2.3,.19,1.16,.24,C.copper,0,360,28);
        for(let i=0;i<7;i++){
          const t=Math.PI*2*i/7;
          root(k,u,t,[[0,4.82,0,.43],[1.21,3.17,-.58,.46],
            [1.62,1.93,-.37,.4],[1.94,1.26,.24,.214]],i%2?C.bark:C.white);
          leaf(k,at(u,t,1.68,.53),t-.87,1.27,.99,.83,.96+.39*Math.sin(i),C.sage,C.jade);
        }
        root(k,u,0,[[0,1.14,-.94,.47],[-1.73*s,5.36,-.91*s,.39],[-3.22*s,7.27,.37*s,.36],
          [-4.49*s,9.14,2.41*s,.21],[-8*s,11.32,7*s,.08]],C.shadow);
        root(k,u,0,[[-5.31*s,10.83,4.27*s,.239],[-8*s,10.37,4*s,.17],
          [-10*s,9.04,4.6*s,.12],[-11.41*s,7.34,4*s,.043]],C.bark);
        sprays(k,at(u,0,-8*s,4*s),10.51,3.47,0,s<0?C.lilac:C.cream);
      }
    }
    if(k.finished) {
      shaftGlass(k,p);
      hoist(k,p);
    }
    k.ring(p,10.11,.51,.026,.011,C.iron);
    k.ring(p,9.41,.25,.026,.011,C.bronze);
  }
};
export const views={
  'lantern-west-g':[[0,0,-83,8,9],[-76,19,[-196,14,-64],41,54]],
  'sprout-wing':[[3,9,11,8,9],[6,16,[-98,14,-112],46,54]],
  'graft-wing':[[1,-9,180,8,9],[174,19,[-92,14,46],48,55]],
  'shaft-vault':[[0,-7,180,8,7],[180,17,[-92,13,114],29,53]],
  'trident-g-hub':[[-8,-5,-115,9,9],[-125,22,[-2,13,-4],42,55]],
  'lantern-riddle-court':[[0,21,0,7,13],[0,14,[112,10,55],44,53]],
  'root-drop-exit':[[-5.8,-9,-139,-4,10],[-135,13,[194,10,144],39,55]],
};
