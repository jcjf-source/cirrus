// 03. Core boxes arrive from the sand floor, the two lift chains run
// over the hoist drums, and a hot impression shows in both mould halves.
import {
  F,at,box2,frame,hoop,light,motion,pier,plinth,
  polar,rad,rod,routeGate,sides,wheel,
} from './works.js';
import {channel,grille,hub,pit,run,tram} from './deck.js';
import {furnace,plume,stock} from './forge.js';
import {mould} from './wing.js';
import {cache,gallery,hook,slotted,trestle,walkway,works} from './yards.js';

function sandBox(k,p,a) {
  plinth(k,p,a,6.98,4.26,.82,F.rust);
  k.slab(box2(p,6.28,3.8,a),.81,1.02,F.coal,box2(p,3.82,2.36,a));
  for(const s of sides)for(const v of sides)k.drum(at(p,a,s*3.18,v*1.78),.21,.76,2.03,F.copper,8);
}

function winch(k) {
  const p=[-52,-90];
  frame(k,p,0,30,18,2.51,4.38);
  rod(k,[-68,-90],[-36,-90],13,13,1.24,F.iron);
  for(const s of sides){
    const x=-52+s*9,q=[x,-90];
    hoop(k,q,13,2.29,1.81,7.63,F.black,Math.PI/2,0,360,19);
    for(const j of sides)hoop(k,[x+j*3.85,-90],13,2.61,.62,.41,F.copper,Math.PI/2,0,360,20);
    for(let j=-5;j<=5;j++)hoop(k,[x+j*.62,-90],13,2.38,.29,.38,F.lead,Math.PI/2,0,360,12);
    hook(k,[x,-87.74],0,13,5.34);
    grille(k,[x,-87.74],0,6,4,true);
    k.box([-52+s*15,-90],1.76,4.55,12,2.07,F.bronze);
  }
  // The freewheel turns on the near end of the fixed winding shaft.
  const hub=[-67.96,-90];
  motion(k,hub,13,Math.PI/2,'spin',.22,()=>wheel(k,hub,13,3.17,Math.PI/2,22,F.copper));
  stock(k,[-78,-71],0,5.74,'scrap');
}

function altar(k){
  const p=[92,-48];
  hub(k,12.81,{steel:true});
  k.drum(p,1.75,0,.41,F.slate);
  k.drum(p,1.53,.4,.22,F.bronze);
  k.drum(p,1.22,.62,2.03,F.iron,8,.96);
  k.drum(p,1.1,2.64,.33,F.copper,8,1.35);
  k.drum(p,1.39,2.97,.32,F.black,8);
  light(k,()=>{
    k.drum(p,1.07,3.29,.21,F.hot,8);
    for(let a=0;a<360;a+=45)rod(k,polar(p,1.17,a),polar(p,.964,a),.59,2.67,.136,F.fire);
  });
  k.stop(Array.from({length:16},(_,i)=>polar(p,1.75,i*22.5)));
  // The lid clears all ritual routes. The open wells start beyond
  // the 22 m radius needed for the complete run around the altar.
  mould(k,[92,-76],0,1,{raised:true,lit:true});
  for(const a of [45,135,225,315]){
    const q=polar(p,28.5,a);
    pit(k,q,rad(a),10.81,6.54,false,3.18,.28);
    plume(k,q,-2.98,2.13,6.84,true);
    channel(k,polar(p,18,a),polar(p,25.26,a),1.13);
    grille(k,polar(p,16.74,a),rad(a),5.23,2.44,true);
  }
  for(const s of sides){
    const q=[92+12*s,-76];
    pier(k,q,0,15.8,3.21,4.18);
    k.drum(q,1.78,15.8,.57,F.copper);
    channel(k,[92+s*4.72,-72],[92+s*4.72,-66.2],1.33);
    channel(k,[92+s*4.72,-66.2],[92+s*12.62,-66.2],1.33);
  }
  run(k,'p-mould-exit',21.28);
}

export const casting={
  folder:'keep-it-dark',
  rooms:{
    'sand-cast-entry'(k){
      routeGate(k,'p-sc-pat',12,false,13.56);
      gallery(k,[-186,134],Math.PI/2,2,14,14.66);
      for(const z of [124,134])sandBox(k,[-179,z],0);
      mould(k,[-164,146],0,.77);
      grille(k,[-169,129],Math.PI/2,14,6);
    },
    'pattern-floor'(k){
      cache(k,'p-pat-vault','ingots',4.6);
      mould(k,[-100,33],0,.94);
      mould(k,[-66,64],0,.88);
      gallery(k,[-102,27.76],0,2,12.22,16);
      for(const s of sides){
        const x=-86+12*s;
        channel(k,[x,37],[x,59],.86);
        grille(k,[x,48],Math.PI/2,9,2.48,true);
      }
      hub(k,10.26,{steel:true,core:false});
    },
    'pattern-vault'(k){
      furnace(k,[-164,48],-Math.PI/2,.68,{pour:false,h:16});
      for(const s of sides)sandBox(k,[-156,48+s*9],0);
      grille(k,[-153,48],Math.PI/2,8,6);
    },
    'chain-hoist-loft':winch,
    'slag-balcony'(k){
      pit(k,[43,66],0,28,8,false,3.4);
      for(const x of [34,52])plume(k,[x,66],-3.26,2.16,8.8,true);
      frame(k,[43,66],0,34,13.97);
      for(const x of [34,52])hook(k,[x,66],0,12,4.96);
      channel(k,[26,60],[60,60],1.18);
      channel(k,[60,60],[60,45],1.18);
      grille(k,[43,60],0,9.61,3.51,true);
      stock(k,[65,42],0,4.58,'scrap');
    },
    'wing-mould-court':altar,
    'die-approach-exit'(k){
      run(k,'p-mould-exit',34,true);
      routeGate(k,'p-mould-exit',5,true,14);
      mould(k,[198,-57],0,.96,{lit:true});
      stock(k,[205,-39],0,5.38);
      gallery(k,[192,-34],0,2,13.5,14,true);
    },
  },
  roads:{
    'p-sc-pat':walkway,
    'p-pat-hoist'(k,b){walkway(k,b);trestle(k,b,.63,11,true);},
    'p-pat-slag':slotted,
    'p-hoist-slag'(k,b){slotted(k,b);trestle(k,b,.48,11.3,true);},
    'p-hoist-mould':walkway,
    'p-slag-mould':slotted,
    'p-mould-exit':tram,
  },
  views:{
    'sand-cast-entry':[[-6,6,-43,9,10],[-22,24,[-168,4,134],42,53]],
    'pattern-floor':[[-3,7,20,12,10],[26,24,[-86,4,48],52,54]],
    'pattern-vault':[[6,0,90,8,9],[63,23,[-156,3,48],25,54]],
    'chain-hoist-loft':[[-4,7,-11,6,11],[17,18,[-52,11,-79],49,51]],
    'slag-balcony':[[2,-8,168,13,11],[152,24,[44,8,55],47,52]],
    'wing-mould-court':[[6,1,11,6,11],[13,16,[92,12,-63],36,52]],
    'die-approach-exit':[[-7,0,-55,11,10],[77,24,[194,11,-48],41,52]],
  },
  back(k){
    works(k,[-184,90],0,{bays:3,h:27,y:-4,kind:'stacks'});
    works(k,[-123,-2],0,{bays:3,h:28,stacks:2});
    works(k,[-55,-133],0,{bays:4,h:31,y:1,kind:'loft'});
    works(k,[51,104],Math.PI,{bays:4,h:32,kind:'pours'});
    works(k,[93,-116],0,{bays:5,h:40,y:3,kind:'stacks',stacks:3});
    works(k,[197,-96],0,{bays:3,h:29,y:2});
  },
};
