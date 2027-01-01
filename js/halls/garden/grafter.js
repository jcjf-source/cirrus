// 07 · Grafting Beds. Small shears in the anterooms rehearse the
// outline of two whole trees clamped together on the north lip.
import { at,rad,rod,hoop } from '../hours/kit.js';
import { C,S,origin,plinth,root,leaf,roundel,bowl,sprays } from './flora.js';
import { pier,arch,departure,screen,lath } from './glass.js';
import { bench } from './cuttings.js';
import { race } from './tide.js';
import { secateurs, yoke } from './made/propagation.js';
import { roof } from './made/ironhouse.js';
import { graftRoots } from './made/trees.js';
import { pruning, sundial } from './made/stockyard.js';

export function shears(k,p,a=0,m=1) {
  plinth(k,p,5.63*m,4.29*m,1.58*m,a);
  if(k.finished)return secateurs(k,p,a,m);
  for(const s of S) {
    const y=2.92*m,q=at(p,a,1.42*s*m);
    hoop(k,q,y,1.36*m,.36*m,.47*m,C.copper,a,0,360,21);
    rod(k,at(q,a,0,s*.19*m),at(p,a,-s*.45*m,s*.19*m),3.98*m,6.71*m,.46*m,C.bronze);
    k.section(at(p,a,0,s*.19*m),a,
      [[0,5.96],[-s*1.19,6.71],[-s*1.84,8.75],[-s*1.42,10.64],[-s*.41,7.68]]
        .map(([x,y])=>[x*m,y*m]),.34*m,C.iron);
    rod(k,at(p,a,-s*.41*m,s*.19*m),at(p,a,-s*1.42*m,s*.19*m),7.68*m,10.64*m,.075*m,C.chalk,.36*m);
    rod(k,p,at(p,a,-s*.41*m,s*.19*m),6.34*m,7.68*m,.23*m,C.bronze);
  }
  hoop(k,p,6.26*m,.71*m,.709*m,1.23*m,C.brass,a,0,360,18);
}

function splice(k,p) {
  for(const s of S){
    const q=at(p,0,s*12.49);
    plinth(k,q,8.19,8.13,1.28);
    if(k.finished)graftRoots(k,q,s);
    root(k,p,0,[[12.49*s,1.21,0,2.81],[11.23*s,5.19,-.86,2.17],[7.08*s,8.32,.086,1.89],
      [s*5.37,11.31,s*.14,1.44],[s*4.83,13.1,-s*.09,1.39],[s*2.12,16.63,s*.91,1.1],
      [-s*1.96,18.81,s*1.62,.81],[-s*5.72,22,s*.33,.2]],C.white,10);
    for(const e of S) {
      root(k,p,0,[[s*12.49+2*e,1.2,e*2.39,1.16],[s*11.27+e*1.49,4.04,e*1.65,.86],
        [s*9.75-e,6.43,e*1.05,.74],[s*6.82-e*.88,9.22,e*.88,.48],[s*5.37,11.41,0,.26]],C.bark);
      root(k,p,0,[[s*4.83,13.1,0,1.11],[s*8.38,16.2,e*3.41,.89],[s*12.97,15.92,e*4.19,.61],
        [s*16.75,18.25,e*6.49,.43],[s*20.61,18.42,e*7.41,.09]],C.bark);
      root(k,p,0,[[s*12.97,15.92,e*4.19,.53],[s*13.68,19.74,e*3.46,.37],[s*15.36,21.36,e*3.18,.1]]);
      root(k,p,0,[[s*2.12,16.63,s*.91,.63],[s*4.68,18.54,2.83*e,.49],[s*5.67,21.28,e*4.36,.113]],C.white);
    }
    for(const [r,w,h,c] of [[2.14,.44,11.43,C.iron],[2.13,.31,13.17,C.bronze]])
      k.ring(at(p,0,s*(h<12?5.37:4.83)),r,w,h,h<12?1.78:.17,c,0,360,16);
    const handle=at(p,0,s*9.79);
    k.box(handle,.51,1.14,10.1,4.64,C.iron);
    for(const t of S)k.drum(handle,.56,12.17+t*2.21,.43,C.brass,8);
    k.box(at(p,0,s*5),1.2,4.68,11.6,1.58,C.copper);
  }
  k.box(p,19.69,1.25,11.76,1.17,C.iron);
  k.box(at(p,0,0,1.66),10.61,.53,11.76,1.17,C.iron);
  if(k.finished)yoke(k,p);
}

// A tree trained flat on a frame, tier over tier, until it has forgotten how
// to grow any other way. Two posts carry it, and nothing leans over the lane.
function espalier(k,p,s,r=17) {
  const h=r*.98;
  for(const z of [-2,2])pier(k,at(p,0,0,z),h*.62,1.92);
  const foot=k.finished?[-s*.53,1.26,2,.366]:[0,1.2,0,.62];
  const elbow=k.finished?[[-.61*s,2.56,1.68,.32]]:[];
  root(k,p,0,[foot,...elbow,[s*.3,h*.3,.2,.5],[-s*.2,h*.62,-.1,.4],[0,h*.98,0,.16]],C.white);
  if(k.finished) {
    root(k,p,0,[[-s*.56,1.34,-2,.364],[-s*.62,2.68,-1.91,.326],
      [-s*.34,h*.278,-.64,.382],[s*.23,h*.36,.08,.29]],C.bark);
    // Above the stone posts a pair of bent copper wires train the crown.
    for(const e of S) {
      const base=at(p,0,0,1.94*e),fork=at(p,0,0,3.74*e);
      rod(k,base,fork,h*.61,h*.775,.163,C.copper);
      rod(k,fork,p,h*.775,h*.94,.142,C.bronze);
    }
  }
  for(let i=0;i<5;i++) {
    const y=h*(.3+.16*i),l=2.9+r*.16*(1-Math.abs(i-1.6)*.24);
    k.box(at(p,0,0),.3,2*l,y-.12,.24,C.bronze);
    for(const e of S) {
      root(k,p,Math.PI/2,[[0,y-.7,0,.3],[e*l*.35,y+.1,0,.24],[e*l,y+.34,0,.1]],C.bark);
      for(const t of [.5,.92])sprays(k,at(p,0,0,e*l*t),y+.3,1.5,Math.PI/2,i%2?C.cream:C.lilac);
    }
  }
}

export const rooms={
  'shears-entry-se'(k) {
    const p=origin(k);
    for(const s of S)shears(k,at(p,0,s*13,-10),rad(s*19));
    roundel(k,p,8);
  },
  'graft-row-e'(k) {
    const p=origin(k);
    lath(k,p,0,34,39,25,3,C.cream);
    for(const z of [-17,0,17]) {
      const q=at(p,0,19,z);
      plinth(k,at(q,0,4),2.19,2.19,1.01);
      root(k,q,0,[[4,1,0,.61],[3,5,1,.46],[-2,7,.64,.38],[-3,11,0,.19]],C.bark);
      leaf(k,at(q,0,-2),Math.PI,8,6,1.51,3,C.gold,C.copper);
    }
    roundel(k,p,11.8);
  },
  'pruning-spur-s'(k) {
    const p=origin(k);
    race(k,p,21,219,326,5.82,1.26,C.lilac);
    bench(k,at(p,0,15,-13),0,C.cream);
    shears(k,at(p,0,9,14),Math.PI,.83);
    if(k.finished)pruning(k,p);
  },
  'shears-vault'(k) {
    const p=origin(k);
    arch(k,at(p,0,0,-9),0,17,13.81,1.77);
    for(const s of S) {
      screen(k,at(p,0,10*s),Math.PI/2,18,10,3,C.glass);
      bench(k,at(p,0,s*7,-2),Math.PI/2,C.cream);
      shears(k,at(p,0,s*6,8),Math.PI,.78);
    }
  },
  'arch-vest-mid'(k) {
    const p=origin(k);
    for(const s of S)espalier(k,at(p,0,s*18,7),s,13);
    if(k.finished) {
      // The four espalier posts are also the springing of the last
      // intact bay. The player sees the clamp through it on the way in.
      const u=at(p,0,0,5),v=at(p,0,0,9),b=13*.98*.62;
      roof(k,u,v,0,18,b,1.92,C.ice,0);
      for(const q of [u,v]) {
        hoop(k,q,b,18.38,.67,.87,C.iron,0,-90,90,46);
        hoop(k,q,b,17.87,.142,.95,C.brass,0,-90,90,46);
      }
    }
    roundel(k,p,12);
  },
  'grafter-court'(k) {
    const p=origin(k);
    splice(k,at(p,0,0,-30.81));
    for(const s of S) {
      shears(k,at(p,0,25.67*s,3.67),rad(s*27));
      espalier(k,at(p,0,s*25.82,-18.18),s);
    }
    k.ring(p,22.2,.27,.025,.012,C.stone,0,360,56);
  },
  'sundial-nw-exit'(k) {
    const p=origin(k);
    departure(k,4,25,19,2.6,C.lilac);
    for(const s of S)bowl(k,at(p,0,3,12*s),4.66,s<0?C.cream:C.lilac);
    if(k.finished)sundial(k,p);
  }
};
export const views={
  'shears-entry-se':[[0,0,35,8,10],[27,19,[178,8,152],42,54]],
  'graft-row-e':[[-6,13,13,7,9],[17,13,[148,10,28],44,58]],
  'pruning-spur-s':[[5,-8,111,1,10],[114,28,[28,3,108],53,53]],
  'shears-vault':[[0,-7,180,9,7],[180,14,[28,3,176],29,54]],
  'arch-vest-mid':[[4,9,46,7,10],[16,17,[22,6,-26],47,57]],
  'grafter-court':[[0,11,0,-3,10],[0,7,[-100,9,-119],51,56]],
  'sundial-nw-exit':[[7,0,90,7,9],[88,12,[-206,5,-124],32,58]],
};
