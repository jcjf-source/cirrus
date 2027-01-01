// The causeways funnel into the altar from all sides. Uprights and lintels
// stand round it in pairs, and at the horizon they turn into two open fans.
import {C,E,S,sides,at,angle,polar,lerp,len,solid,motion,lit,chain,plinth,column,spear,
  cauldron} from './sun.js';
import {shot,gate,threshold,exit,lintel,stars,crack} from './ways.js';

function bolt(k,p,w=3.5) {
  plinth(k,p,w,w,w*.57,0,0,C.iron);
  k.drum(p,w*.28,w*.57,w*.39,C.bronze,12,w*.32);
  k.drum(p,w*.39,w*.96,.11*w,C.brass,12);
  k.drum(p,w*.29,w*1.07,.12*w,C.iron,12,.19*w);
}
function drape(k,l,r,h=11,w=3.42) {
  const a=angle(l,r);
  column(k,l,h,w,a);
  column(k,r,h,w,a);
  chain(k,l,r,h-1.56,h-1.56,Math.min(.16*len(l,r),h*.34),1.13);
}
function fragment(k,p,u,v,h=8,r=26.2) {
  const A=polar(p,r,u),B=polar(p,r,v),a=angle(A,B);
  const span=len(A,B);
  for(const q of [A,B])column(k,q,h,3.41,a);
  lintel(k,lerp(A,B,.5),a,h,span,2.42);
}
function altar(k) {
  const p=[120,-34];
  // Every bay is two uprights and one stone across them. The roads come in
  // through the gaps between the bays.
  const q=[146,-34];
  for(const z of [-5.42,5.42])column(k,at(q,E,z),7.53,3.17,E);
  lintel(k,q,E,7.53,10.84,2.1);
  fragment(k,p,34,62,8.12);
  fragment(k,p,119,147,6.41);
  gate(k,threshold(k,'p-u3-8',6.03),17.1,15.14,2.22,true);
  gate(k,threshold(k,'p-u3-6',6.03),17.1,15.14,2.22,true);
  for(const t of [214,246,279,318])column(k,polar(p,26,t),t===279?7.54:4.84,3.16,t*S/180,true);
  for(const t of [43,137,239,319])cauldron(k,polar(p,21.21,t),t*S/180);
  stars(k,p,19.65,16,C.white);
  for(const r of [6.54,20.83,21.54])k.ring(p,r,.32,.016,.008,C.gold,0,360,64);
  crack(k,p,25.4,7,.41);
  plinth(k,p,5,5,2.2,0,0,C.iron);
  k.drum(p,1.92,2.2,.12,C.bronze,20);
  lit(k,()=>{
    k.drum(p,1.63,2.32,.11,C.light,20);
    // Cinders spiral round the live coals. The stone face and the
    // burner stay fixed. No part of the moving column touches the lane.
    motion(k,p,2.43,0,'turn',.57,()=>{
      k.drum(p,.68,2.43,3.28,C.light,9,.067);
      for(let i=0;i<6;i++)k.drum(polar(p,.98,i*60),.46,2.43,1.7+.52*Math.cos(i*2.74),C.fire,7,.05);
      for(let i=0;i<28;i++) {
        const u=polar(p,.9+.49*Math.cos(i*2.76),i*137);
        const trace=r=>Array.from({length:5},(_,n)=>polar(u,r,72*n));
        k.slab(trace(.092),2.52+i*.266,.183+i%4*.124,i%3?C.fire:C.light,trace(.018));
      }
    });
  });
}

// Half a sunrise on each side: five blades opening outwards like a fan, the
// tallest next to the gap where the sun comes up.
function rise(k,p,a,s) {
  const foot=at(p,a,20*s);
  k.footing(foot,9.34,11.5,17,a);
  plinth(k,foot,8,10,3.87,a,0,C.ash);
  for(const [i,h] of [29,25,20.4,15.2,10].entries()) {
    const x=s*(-3.2+i*1.5),t=s*(-3.6+i*4.3),w=1.5-.1*i;
    for(const [d,v,c] of [[5.4-.5*i,1,C.bronze],[6-.5*i,.5,C.gold]])
      k.section(foot,a,[[x-w*v,3.7],[x+w*v,3.7],[t,h-(1-v)*.8]],d,c);
    k.record(at(foot,a,(x+t)/2),Math.hypot(t-x,h-3.7),5,(h+3.7)/2-.5,1,a,C.bronze,'blade',Math.atan2(h-3.7,t-x));
  }
}

function skyFloor(k,p) {
  // The clear 44 m circle is readable from the entire circumference.
  // Four broad fields, fine inlaid brass at their leading edges, no
  // raised ribs, scorches or standing lights across the dodge lanes.
  for(const [r,d,c] of [[32,.72,C.ash],[30,2.22,C.coal],[25.12,.61,C.iron],
    [21.58,3.2,C.coal],[17.16,.41,C.bronze],[13.72,1.6,C.coal],[9.9,.71,C.iron]])
    k.ring(p,r,d,.012,.006,c,0,360,96);
  for(const t of [0,90,180,270]){
    const u=polar(p,27,t);
    k.ring(u,10.15,1.74,.021,.005,C.iron,t+90,t+270,48);
    k.ring(u,10.33,.14,.027,.005,C.brass,t+90,t+270,48);
  }
  stars(k,p,12.3,8,C.pale,0,C.iron);
  for(const r of [31.1,25.56,21.63,18.32,14.1])k.ring(p,r,.164,.034,.005,C.brass,0,360,96);
}
function fallen(k,p,a,l) {
  // The column has come to rest between its two square collars.
  const q=d=>at(p,a,d);
  solid(k,p,l,3.41,a);
  for(const s of sides) {
    k.box(q(s*(l-1.01)/2),1.01,3.41,0,3.41,C.cream,a);
    k.box(q(s*(l-2.31)/2),.32,3.24,.08,3.19,C.brass,a);
  }
  const r=1.5;
  for(let i=0;i<12;i++) {
    const u=i*S/6,v=u+S/6;
    const V=(d,t)=>[d*Math.sin(t),1.705+d*Math.cos(t)];
    k.section(p,a+E,[V(.043,u),V(r,u),V(r,v),V(.043,v)],l-1.95,i%2?C.pale:C.cream);
  }
  k.record(p,l-1.95,3,.205,3,a,C.pale,'shaft');
}
export const rooms={
  'crown-rim-nw'(k) {
    drape(k,[-177,-150],[-177,-125],10.4);
    drape(k,[-164,-152],[-143,-152],6.6);
    cauldron(k,[-149,-127]);
    stars(k,[-160,-138],9.1);
    crack(k,[-160,-138],16,3,.47);
  },
  'chain-arcade-w'(k) {
    for(const x of [-177,-131]) {
      for(const z of [-5,17,37])if(!(x===-131&&z===37))column(k,[x,z],z===17?13:10.37,4.32,0,z===37);
      chain(k,[x,-5],[x,17],8.25,10.66,3.73,1.47);
    }
    chain(k,[-177,17],[-177,37],10.66,8.38,3.4,1.47);
    for(const s of sides)bolt(k,[-154+12*s,-6]);
    stars(k,[-154,16],16.4);
    crack(k,[-154,16],22.4,5,.42);
  },
  'arch-turn-s'(k) {
    gate(k,threshold(k,'p-u3-3',6.88),16.72,16,2.43,true);
    for(const x of [-64,-51,-33])bolt(k,[x,152]);
    chain(k,[-64,152],[-51,152],3.38,3.38,.91,.94);
    cauldron(k,[-44,117],0,1.4);
    stars(k,[-42,134],12.47,8,C.white);
    crack(k,[-42,134],19.63,6,.3,17);
  },
  'arch-vault'(k) {
    drape(k,[-50,210],[-34,210],10.83);
    for(const x of [-50,-34]) {
      bolt(k,[x,196],4.05);
      chain(k,[x,196],[x,210],3.68,8.18,1.54);
    }
    stars(k,[-42,204],5.34,8);
  },
  'ring-overlook-se'(k) {
    gate(k,threshold(k,'p-u3-6',5.78),16.6,17.9,2.64,true);
    drape(k,[132,105],[132,129],9.18);
    fallen(k,[104,128],0,11.43);
    cauldron(k,[93,101]);
    stars(k,[112,112],10.72);
    crack(k,[112,112],17.54,3,.42);
  },
  'fire-ring-court':altar,
  'skyline-exit-n'(k) {
    gate(k,exit(k,5),17.1,18,2.61);
    for(const s of sides){
      drape(k,[120+17*s,-170],[120+17*s,-144],11.26);
      cauldron(k,[120+8.55*s,-150]);
    }
    stars(k,[120,-158],10.4);
  },

  'horizon-entry-e'(k) {
    drape(k,[219,28],[219,56],10.86);
    for(const z of [28,56])cauldron(k,[202,z],0,1.12);
    stars(k,[202,42],11.93,8,C.white);
  },
  'arcade-fold-s'(k) {
    for(const x of [88,111,132])column(k,[x,113],x===132?9.28:4.47,4.1,0,true);
    fallen(k,[99.5,113],0,15.28);
    fallen(k,[122,113],0,14.25);
    fallen(k,[131,97],E,13.47);
    cauldron(k,[89,97]);
    spear(k,[117,79]);
    stars(k,[110,96],12.1,8);
    crack(k,[110,96],19.03,4,.31);
  },
  'glare-ledge-n'(k) {
    for(const x of [82,102]) {
      column(k,[x,-80],9,3.92,0,x===82);
      cauldron(k,[x,-75]);
    }
    drape(k,[114,-77],[114,-59],11.35);
    fallen(k,[80,-45],0,9.14);
    stars(k,[92,-62],11.91);
  },
  'skyline-vault'(k) {
    for(const s of sides){
      const x=92+s*8;
      column(k,[x,-138],8.76,3.23);
      cauldron(k,[x,-125]);
    }
    lintel(k,[92,-138],0,8.76,16,2.25);
    stars(k,[92,-134],6.74,8);
  },
  'seam-ante'(k) {
    gate(k,threshold(k,'p-u4-6',7.11),18,18,2.62,true);
    for(const x of [2,14])column(k,[x,35],x===2?7.83:4.36,3.13,0,true);
    cauldron(k,[5,1],0,1.21);
    stars(k,[6,18],11.42,8);
  },
  'horizon-court'(k) {
    const p=[-112,-16];
    for(const s of sides) {
      rise(k,[-112,-45],0,s);
      fragment(k,p,s<0?208:121,s<0?239:152,7.81,29.48);
      for(const t of [25,109])cauldron(k,polar(p,27.2,t*s));
    }
    skyFloor(k,p);
  },
  'bell-west-exit'(k) {
    gate(k,exit(k,5.38),17,18.1,2.71);
    for(const s of sides) {
      drape(k,[-230,-16+s*14.5],[-204,-16+s*14.5],10.14);
      cauldron(k,[-217,-16+s*10]);
    }
    stars(k,[-218,-16],9.43,8);
  },
};
export const views={
  'crown-rim-nw':shot(0,-8,169,153,18,25,4),
  'chain-arcade-w':shot(-5,-8,-144,-149,18,36,5),
  'arch-turn-s':shot(-8,0,-82,-66,19,34,5),
  'arch-vault':shot(0,-6,180,170,16,19,3),
  'ring-overlook-se':shot(0,7,-11,-17,15,34,6),
  'fire-ring-court':shot(-6,8,-5,-7,25,32,5),
  'skyline-exit-n':shot(0,7,0,12,14,30,5),
  'horizon-entry-e':shot(8,0,73,68,19,28,4),
  'arcade-fold-s':shot(8,-2,77,46,23,34,4),
  'glare-ledge-n':shot(7,7,27,21,17,34,5),
  'skyline-vault':shot(0,5,0,14,15,20,4),
  'seam-ante':shot(7,3,71,61,17,32,4),
  'horizon-court':shot(0,9,0,-2,14,51,8,0,-5),
  'bell-west-exit':shot(7,0,90,78,15,29,5),
};
