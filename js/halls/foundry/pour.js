// 05. The east line is built around a clear procession road. The
// molten returns run down its two banks and pour out over the eastern lip.
import { made } from './made/made.js';
import {
  F,angle,at,axis,frame,light,plinth,rod,routeGate,sides,solid,
} from './works.js';
import {channel,grille,rails,run,tram} from './deck.js';
import {fall,furnace,ladle,plume,stock} from './forge.js';
import {manifold} from './pipes.js';
import {gallery,hook,reserve,slotted,trestle,walkway,works} from './yards.js';

const stream=made('stream',function stream(k,p,lip,w){
  light(k,()=>{
    for(const [x,y,c] of [[1,.94,F.ember],[.78,.978,F.fire],[.32,1.012,F.hot]])
      k.rake(p,lip,x*w,y,y-.16,.32,c);
  });
});

// Overflow from a ladle to the air. The outlet rises just enough to
// bridge the curb. Its support returns to the underside of the deck.
const overflow=made('overflow',function overflow(k,p,q,w,bearing=8.5,skew=0){
  const a=angle(p,q),t=axis(q,a);
  const lip=t(0),throat=t(-.6*bearing);
  k.bar(p,throat,w+.65,.01,.92,F.black);
  k.rake(throat,lip,w+.65,.78,.76,.17,F.black);
  solid(k,[(p[0]+q[0])/2,(p[1]+q[1])/2],Math.hypot(p[0]-q[0],p[1]-q[1]),w+.65,a);
  for(const s of sides){
    const v=s*(w/2+.13);
    k.rake(at(p,a,0,v),t(0,v),.39,.84,.76,.61,F.slate);
    // At this depth the foundation has tapered to 87.3% of the deck.
    // Stagger the footings along its face where the lip crosses a chamfer.
    rod(k,t(-bearing-v*skew,v),t(-1.39,v),-4.22,.78,.4,F.copper);
  }
  stream(k,p,lip,w);
  fall(k,lip,a-Math.PI/2,1.16,-26,w,.67);
  plume(k,t(0),1.24,1.31,5,true);
});

function avenue(k){
  for(const s of sides){
    const z=-22+28.51*s,bank=z-3.65*s;
    ladle(k,[114,z],s<0?0:Math.PI,1,{depth:1.5});
    // The octagon's 37 by 31 m radii set the cheek angle. Carry the
    // entire stream past the coping, clear of the exit viaduct.
    overflow(k,[116.9,bank],[139.04,bank],1.64,10.9,s*37/31);
    grille(k,[98,-22+s*11.47],0,11.72,4.04);
    grille(k,[130,-22+s*11.47],0,11.72,4.04);
    const u=-22+s*6;
    k.bar([80,u],[148,u],.71,.024,.007,F.iron);
    k.bar([80,u],[148,u],.28,.031,.007,F.bronze);
  }
  rails(k,[90,-22],[134,-22],5.91);
  run(k,'p-pa-exit',12);
  // A broad crossing grate breaks the monotony of the carriageway.
  for(const x of [91,137])grille(k,[x,-22],Math.PI/2,10,3.11);
}

export const pour={
  folder:'hot-metal',
  rooms:{
    'crucible-wharf'(k){
      routeGate(k,'p-cw-sr',6.17,false,14,true);
      run(k,'p-cw-sr',34.42);
      gallery(k,[-201,-64],0,3,11.21,18);
      for(const s of sides){
        const z=-48+s*7.9;
        channel(k,[-219,z],[-184,z],1.72);
        grille(k,[-198,z],0,8.34,3.87,true);
      }
      stock(k,[-207,-35],0,4.73,'ingots');
      hook(k,[-201,-64],0,18.17,6.3);
    },
    'slag-runway'(k){
      for(const s of sides){
        const z=-42+s*15.01;
        channel(k,[-134,z],[-90,z],2.41);
        for(const x of [-124,-100])grille(k,[x,z],0,7.4,4,true);
        k.bar([-137,-42+s*7],[-76,-42+s*7],.42,.026,.009,F.iron);
      }
      run(k,'p-cw-sr',21.68,true);
      run(k,'p-sr-pa',23.5);
      gallery(k,[-114,-60.64],0,3,12.68,17.51,true);
      grille(k,[-106,-42],0,19,6.84);
      stock(k,[-126,-24],0,5.03);
    },
    'trough-ledge'(k){
      ladle(k,[-12,-137],0,1,{depth:1.5});
      overflow(k,[-14.92,-133.35],[-43.8,-133.35],2.23);
      frame(k,[-12,-109],0,18.31,12.6);
      hook(k,[-12,-109],0,10.97,5.74);
      grille(k,[-14,-123],0,27,8);
      stock(k,[4,-127],0,5.43);
    },
    'pour-terrace'(k){
      furnace(k,[-35,52],0,.92,{depth:1.64});
      overflow(k,[-35,59.41],[-35,81.6],2.67);
      for(const x of [-21.34,-6.66])plinth(k,[x,74.41],0,6.17,3.66,1.04,F.black);
      for(const x of [-21.34,-6.66])k.box([x,74.41],5.29,2.74,1.04,.16,F.coal);
      gallery(k,[-11,37],0,3,11,15.2);
      grille(k,[-9,43],0,13,4.79,true);
      stock(k,[6,59],0,6.1,'ingots');
      channel(k,[-28,45],[-28,62],1.28);
    },
    'crucible-vault'(k){
      reserve(k,[-14,130],0,'ingots');
      for(const x of [-23,-5])stock(k,[x,121],Math.PI/2,4.02,'feathers');
      grille(k,[-14,119],0,8.24,6.17);
    },
    'pouring-avenue':avenue,
    'quench-gate-exit'(k){
      routeGate(k,'p-pa-exit',13,true,14.03,true);
      run(k,'p-pa-exit',19,true);
      manifold(k,[228,36],0,{n:4});
      for(const x of [211,221]){
        grille(k,[x,58],0,6.24,4);
        plume(k,[x,58],0,2.07,7.47);
      }
      channel(k,[204,58],[207,58]);
      channel(k,[224,58],[232,58],1.18,false);
    },
  },
  roads:{
    'p-cw-sr'(k,b){tram(k,b);slotted(k,b);},
    'p-sr-tl':walkway,
    'p-sr-pt'(k,b){walkway(k,b);trestle(k,b,.54,14,true);},
    'p-sr-pa'(k,b){
      tram(k,b);slotted(k,b);
      for(const f of [.22,.78])trestle(k,b,f,12.5);
    },
    'p-tl-pa':walkway,
    'p-pt-pa':slotted,
    'p-pa-exit':tram,
  },
  views:{
    'crucible-wharf':[[-8,0,-80,10,10],[-62,25,[-200,4,-48],43,52]],
    'slag-runway':[[-10,3,-75,9,10],[-39,25,[-108,4,-42],52,53]],
    'trough-ledge':[[-3,6,-13,8,10],[27,22,[-14,9,-125],45,52]],
    'pour-terrace':[[7,4,73,9,11],[48,23,[-14,4,55],56,52]],
    'crucible-vault':[[0,-6,180,10,9],[156,22,[-14,2,122],26,51]],
    'pouring-avenue':[[-8,6,-46,4,12],[81,26,[115,3,-22],64,54]],
    'quench-gate-exit':[[-2,2,-59,9,10],[22,21,[216,4,48],41,51]],
  },
  back(k){
    works(k,[-202,-100],0,{bays:4,h:37,y:12,stacks:3});
    works(k,[-117,-106],0,{bays:4,h:32,y:2,kind:'pours'});
    works(k,[-11,-180],0,{bays:4,h:27,y:-4,kind:'stacks'});
    works(k,[-78,82],-Math.PI/2,{bays:4,h:34,y:-6,kind:'pours'});
    works(k,[134,-92],0,{bays:5,h:35,y:-4,kind:'forge',stacks:3});
    works(k,[206,-16],Math.PI/2,{bays:3,h:27,y:-6,kind:'loft'});
  },
};
