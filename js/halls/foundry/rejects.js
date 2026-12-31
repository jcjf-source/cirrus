// 12. The scrap return below the line. Only low-contrast metal runs
// through the middle of the last floor. All fires face the outside lanes.
import { made } from './made/made.js';
import {
  F,apron,at,axis,chain,frame,lamp,plinth,
  rod,routeGate,sides,truss,
} from './works.js';
import {channel,grille,hub,pocket} from './deck.js';
import {anvil,furnace,stock} from './forge.js';
import {feather,mould,wing} from './wing.js';
import {cache,gallery,hook,slotted,trestle,walkway,works} from './yards.js';

function overhead(k){
  const p=[-176,-124];
  // The same 14 by 6 metre grate seen from below. Four legs carry the
  // inspection floor and the conveyor guide rails land on its side beams.
  for(const s of sides){
    frame(k,[-176,-124+s*4.73],0,18.22,12.94,1.89,2.14);
    k.box([-176+s*8,-124],2.11,11.2,12.64,.64,F.iron);
    k.box([-176,-124+s*4.41],16.07,2.82,12.63,.68,F.black);
    k.box([-176,-124+s*2.34],17,.24,12.43,.29,F.copper);
  }
  for(let i=-16;i<=16;i++)k.box(at(p,0,i*.43),.14,6.08,12.71,.21,F.steel);
  stock(k,[-191,-124],Math.PI/2,6.92,'scrap');
  grille(k,p,0,14,6);
  channel(k,[-181,-132],[-167,-132],.66);
}

function belt(k,p,a,w=24,d=8) {
  const t=axis(p,a);
  pocket(k,p,a,w,d,2.32);
  k.box(p,w,d-.42,-1.47,.26,F.black,a);
  for(let j=-w/2+1;j<w/2;j+=1.23)k.box(t(j),.98,d-.34,-1.24,.14,F.iron,a);
  for(const v of sides){
    k.box(t(0,v*(d/2-.41)),w,.24,-1.28,.37,F.bronze,a);
    feather(k,t(v*w*.25),a,-1.1,w*.36,'split',true,F.lead);
  }
  grille(k,p,a,w,d,false,true);
}

const inlay=made('inlay',function inlay(k,p){
  const t=axis(p);
  // A split on one shoulder and an uninterrupted quill through the
  // middle, flush enough not to obscure the projectile silhouettes.
  const q=[[-13,.18,.18],[-9,2.86,2.49],[-2,3.64,3.41],[2.41,3.31,3.06],
    [4.62,2.71,-.64],[6.86,2.19,2.13],[11.24,1.07,1.12],[14,.043,.043]];
  const edge=([z,l,r],s)=>t(-.93+.073*z+(s<0?-l:r),-z);
  for(let j=1;j<q.length;j++){
    const l=q[j-1],r=q[j];
    k.slab([edge(l,-1),edge(l,1),edge(r,1),edge(r,-1)],.025,.007,F.iron);
    for(const s of sides)k.bar(edge(l,s),edge(r,s),.161,.031,.008,F.steel);
    if(j<6){
      const mid=(l[0]+r[0])/2,c=t(-.93+.073*mid,-mid);
      for(const s of sides)k.bar(c,edge(r,s),.103,.032,.008,F.lead);
    }
  }
  k.bar(t(-1.95,14),t(-.87,1),.23,.04,.008,F.bronze);
  k.bar(t(-.87,1),t(.06,-13.82),.16,.04,.008,F.bronze);
});

const firstWing=made('firstWing',function firstWing(k,p){
  const t=axis(p);
  const x=-7.97,y=8.94,w=16.28;
  wing(k,t(x),0,y,w,{state:'split',metal:F.black,edge:F.iron,dark:F.coal});
  for(const [u,v] of [[.121,.159],[.59,.42]]){
    const b=t(x+w*u,-3.88),q=t(x+w*u);
    k.bar(b,q,.71,17.26,.69,F.black);
    rod(k,b,q,14.92,17.33,.29,F.bronze);
    chain(k,q,17.34,y+w*v,.163);
    k.box(q,.71,1.49,y+w*v-.31,.64,F.copper);
  }
});

function firstFeather(k){
  const p=[66,-112],t=axis(p);
  k.y-=.036;apron(k,p,0,22.38,11.73,9);k.y+=.036;
  plinth(k,p,0,19.96,9.73,.57,F.slate);
  plinth(k,p,0,16.08,8.24,.63,F.iron,.57);
  plinth(k,p,0,12.83,6.94,.52,F.slate,1.2);
  anvil(k,p,0,1.39,1.72);
  // The hanging wing is in front of the top chord. Its cantilever
  // brackets are the same length as the offset to the lift chains.
  const rear=t(0,-3.88);
  frame(k,rear,0,17.47,16.28,2.24,2.16,.57);
  truss(k,rear,0,19.56,16.24,1.76);
  firstWing(k,p);
  inlay(k,[66,-84]);
  for(const r of [17.8,19.5])k.ring([66,-84],r,.21,.027,.007,F.iron,0,360,64);
  for(const s of sides){
    grille(k,[66+s*25,-84],Math.PI/2,17,4.65);
    grille(k,[66+s*4.34,-60],0,7.94,3.28);
  }
}

export const rejects={
  folder:'behind-the-veil',
  rooms:{
    'scrap-conveyor-head':overhead,
    'reject-bin-hall'(k){
      gallery(k,[-130,26.18],0,3,11.84,11.23,true);
      for(const x of [-141.84,-130,-118.16])stock(k,[x,24.78],0,6.79,'scrap');
      for(const x of [-126,-113])stock(k,[x,-8],0,6.38,'scrap');
      belt(k,[-132,8],0,19.8,6.86);
      furnace(k,[-158,10],-Math.PI/2,.78,{h:14.85});
    },
    'split-notch-pit'(k){
      furnace(k,[-44,120],-Math.PI/2,.93);
      cache(k,'p-sn-vault','scrap',4.78);
      frame(k,[-22,101],0,22.5,14.34);
      for(const x of [-27,-17])chain(k,[x,101],12.34,5.83,.164);
      feather(k,[-22,101],0,5.88,18.96,'split',false,F.steel);
      grille(k,[-22,101],0,14,6,true);
      hub(k,11.18,{steel:true,core:false});
      stock(k,[2,123],0,6.78,'scrap');
    },
    'remelt-vault'(k){
      furnace(k,[-20,192],Math.PI,.81,{pour:false,h:14.51});
      for(const s of sides)stock(k,[-20+s*9,184],Math.PI/2,4.81,'scrap');
      grille(k,[-20,180],0,6.44,5.36);
    },
    'slag-conveyor-ledge'(k){
      belt(k,[100,46],0,34.3,9.43);
      gallery(k,[106.65,62.84],0,2,14.93,12,true);
      for(const x of [99.185,114.115])hook(k,[x,62.84],0,12.22,5.59);
      stock(k,[117,33],0,6.84,'scrap');
    },
    'first-feather-court':firstFeather,
    'cooled-mould-exit'(k){
      routeGate(k,'p-ff-exit',10.42,true,14.27);
      mould(k,[182,-163],0,1.13);
      for(const x of [179,191])lamp(k,[x,-141],0,5.56);
      gallery(k,[196,-152],Math.PI/2,2,12.54,14);
      grille(k,[177,-148],0,11.44,4.76);
    },
  },
  roads:{
    'p-sc-rb':walkway,
    'p-rb-sn'(k,b){slotted(k,b);trestle(k,b,.52,10.77);},
    'p-sn-cl':walkway,
    'p-rb-ff'(k,b){
      walkway(k,b);
      for(const f of [.23,.73])trestle(k,b,f,11.06,true);
    },
    'p-cl-ff':walkway,
    'p-sn-ff'(k,b){
      walkway(k,b);
      for(const f of [.28,.54,.8])trestle(k,b,f,10.81,f===.54);
    },
    'p-ff-exit':walkway,
  },
  views:{
    'scrap-conveyor-head':[[-6,-4,-142,7,10],[-132,17,[-176,5,-124],38,53]],
    'reject-bin-hall':[[-5,-3,-144,11,11],[152,23,[-132,0,10],51,52]],
    'split-notch-pit':[[3,6,17,8,11],[39,22,[-22,-4,117],53,52]],
    'remelt-vault':[[0,-6,180,10,9],[155,21,[-20,-5,184],25,51]],
    'slag-conveyor-ledge':[[5,7,67,14,11],[32,25,[100,-1,46],44,52]],
    'first-feather-court':[[0,7,0,4,12],[17,23,[66,-2,-89],61,51]],
    'cooled-mould-exit':[[0,3,-24,12,10],[12,23,[178,-5,-152],42,52]],
  },
  back(k){
    works(k,[-182,-173],0,{bays:4,h:30,y:2,kind:'loft'});
    works(k,[-217,20],-Math.PI/2,{bays:4,h:27,y:-9,kind:'pours'});
    works(k,[-53,170],Math.PI,{bays:2,h:27,y:-15,kind:'stacks'});
    works(k,[107,108],Math.PI,{bays:4,h:28,y:-9,kind:'loft'});
    works(k,[66,-155],0,{bays:5,h:35,y:-12,kind:'loft'});
    works(k,[181,-206],0,{bays:3,h:26,y:-14,kind:'stacks'});
  },
};
