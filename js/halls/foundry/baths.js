// 06. The two wells share an overhead crane rail. Their edges are
// measured from the outside of the lip so the entire 4 m strip is free.
import {made} from './made/made.js';
import {
  F,chain,frame,lamp,opening,
  routeGate,sides,
} from './works.js';
import {channel,grille,hub,pit} from './deck.js';
import {plume} from './forge.js';
import {hood,manifold} from './pipes.js';
import {suspended,wing} from './wing.js';
import {gallery,trestle,walkway,works} from './yards.js';

const quenched=made('quenched',function quenched(k,casting){
  const z=casting[1];
  // The third primary is visible above the left bath. The lifting
  // shackles at each end meet the actual spine of the casting.
  wing(k,casting,0,-.81,8.26,{metal:F.steel,edge:F.pale,dark:F.copper});
  for(const [u,h] of [[.97,.11],[6.21,2.86]]){
    const p=[casting[0]+u,z];
    chain(k,p,15.71,h,.102);
    k.box(p,.34,.84,h-.37,.73,F.bronze);
  }
});

function tanks(k) {
  const x=-72,z=-83.72;
  for(const s of sides){
    const u=x+s*7;
    pit(k,[u,z],0,10,10,true,5.8,.27,.35);
    for(const j of sides)plume(k,[u+3.09*j,z-1.42],-.67,1.98,6.49);
    for(const v of [-3.14,-1.26,0,1.26,3.14]){
      const q=[u+v,z+1.33];
      k.ring(q,.88,.09,-.668,.023,F.mist,35,261,15);
    }
  }
  grille(k,[x,z],Math.PI/2,10,4,false);
  quenched(k,[x-11,z]);
  frame(k,[x,z],0,29.1,17.87,2.28,3.51);
  suspended(k,[x+7,z],0,15.74,5.31,{metal:F.steel,edge:F.brass});
  // A straight clear apron separates the Tide spawns from the tanks.
  for(const s of sides){
    const u=x+s*20.68;
    manifold(k,[u,z+6.2],0,{n:2});
    channel(k,[u,z+8],[u,-63],1.11,false);
    grille(k,[u,-62],0,5.68,3.72);
    grille(k,[x+s*12,-32],0,9.39,3.2);
  }
  hub(k,14.66,{steel:true,core:false});
}

export const baths={
  folder:'high-water',
  rooms:{
    'steam-sluice-in'(k){
      routeGate(k,'p-ss-bp',6.38,false,15,true);
      manifold(k,[191,111],0,{n:5});
      for(const z of [117,131]){
        grille(k,[184,z],0,22,4.08);
        for(const x of [178,190])plume(k,[x,z],0,1.74,6.89);
      }
      for(const x of [169,199])lamp(k,[x,138],0,5.18);
    },
    'brine-pipe-hall'(k){
      for(const x of [60,96])manifold(k,[x,144],Math.PI,{n:4});
      for(const x of [69,83])manifold(k,[x,144],Math.PI,{n:2});
      gallery(k,[76,148.23],0,3,19.32,14.87,true);
      opening(k,'p-bp-vault',[66.34,148.23],[85.66,148.23]);
      manifold(k,[61,111],0,{n:5});
      grille(k,[88,128],Math.PI/2,18.6,5);
      grille(k,[64,128],Math.PI/2,18.6,5);
      channel(k,[58,139],[94,139],.94,false);
    },
    'valve-pit-vault'(k){
      manifold(k,[76,203],Math.PI,{n:4,steam:false});
      for(const x of [67,85])manifold(k,[x,194],x<76?-Math.PI/2:Math.PI/2,{n:2});
      grille(k,[76,191],0,8.2,6.18);
    },
    'cistern-gantry'(k){
      frame(k,[105,-9],0,34,20.54);
      for(const x of [97,113]){
        suspended(k,[x,-9],0,18.43,6.82,{metal:F.bronze,edge:F.steel});
        pit(k,[x,-9],0,11.92,8.4,true,3.7,.22);
        plume(k,[x,-9],-.68,3.57,10.84);
      }
      grille(k,[105,3],0,30.2,6.34);
      manifold(k,[120,13],Math.PI,{n:3});
    },
    'boiler-court'(k){
      for(const x of [-62,-33.5]){
        hood(k,[x,104.2],Math.PI,.88);
        channel(k,[x,100.77],[x,95.18],1.04,false);
      }
      manifold(k,[-68,84],-Math.PI/2,{n:5,hot:true});
      gallery(k,[-30,69],0,2,9.28,14.38);
      grille(k,[-43,86],0,16,6.84);
    },
    'quench-baths-deck':tanks,
    'cooling-arch-exit'(k){
      routeGate(k,'p-baths-exit',11.14,true,14.5);
      hood(k,[-191,-123],-Math.PI/2,.86);
      for(const z of [-134,-114])grille(k,[-179,z],0,12,5.32);
      manifold(k,[-167,-135],0,{n:3});
    },
  },
  roads:{
    'p-ss-bp':walkway,
    'p-bp-cis':walkway,
    'p-bp-boil'(k,b){walkway(k,b);trestle(k,b,.51,12.27,true);},
    'p-cis-boil'(k,b){walkway(k,b);trestle(k,b,.51,10.41);},
    'p-cis-baths':walkway,
    'p-boil-baths'(k,b){
      walkway(k,b);
      for(const f of [.21,.79])trestle(k,b,f,13.2);
    },
    'p-baths-exit':walkway,
  },
  views:{
    'steam-sluice-in':[[8,0,74,8,10],[61,23,[184,4,124],41,52]],
    'brine-pipe-hall':[[8,-5,127,10,11],[144,23,[76,4,130],52,53]],
    'valve-pit-vault':[[0,-6,180,9,9],[162,21,[76,3,194],26,50]],
    'cistern-gantry':[[2,9,1,6,11],[16,18,[102,12,0],48,52]],
    'boiler-court':[[4,-7,157,9,11],[153,22,[-44,8,89],51,54]],
    'quench-baths-deck':[[-3,6,-2,7,12],[15,24,[-72,5,-63],62,51]],
    'cooling-arch-exit':[[5,0,93,8,10],[53,21,[-176,9,-124],41,51]],
  },
  back(k){
    works(k,[191,67],0,{kind:'stacks',bays:3,h:29,y:-5});
    works(k,[115,196],Math.PI/2,{bays:3,h:21,y:-6,kind:'stacks'});
    works(k,[99,-53],0,{bays:4,h:29,y:-7,kind:'loft'});
    works(k,[-53,146],Math.PI,{bays:4,h:31,y:-7,kind:'stacks'});
    works(k,[-56,-135],0,{bays:5,h:38,y:-3,kind:'loft',stacks:3});
    works(k,[-228,-121],-Math.PI/2,{bays:3,h:30,y:-7,kind:'stacks'});
  },
};
