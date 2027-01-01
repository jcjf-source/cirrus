// 01. The rail, the empty casting and the return line under the floor.
import { made } from './made/made.js';
import {
  F,axis,chain,frame,hoop,lamp,light,
  pier,rod,routeGate,sides,truss,
} from './works.js';
import { channel,grille,hub,pocket,rails,run,tram,turntable } from './deck.js';
import { furnace,ladle,pan,stock } from './forge.js';
import { feather,mould,wing } from './wing.js';
import { cache,gallery,hook,reserve,slotted,trestle,walkway,works } from './yards.js';

// The scrap line from the final stage passes under this load-bearing grate.
function conveyor(k,p) {
  const t=axis(p);
  pocket(k,p,0,14,6,2.37);
  k.box(p,14.02,5.81,-1.94,.28,F.coal);
  for(let j=-6;j<=6;j++)k.box(t(j),.25,5.88,-1.68,.18,F.rust);
  for(const s of sides){
    light(k,()=>k.box(t(0,s*2.61),13.95,.24,-1.51,.29,F.fire));
    feather(k,t(s*3.42),0,-1.49,5.96,'split',true,F.brass);
  }
  grille(k,p,0,14,6,false,true);
}

function crane(k){
  // Two parallel tracks carry the travelling beam. A single unfinished
  // wing is slung by the heel and by the middle of the leading edge.
  const x=64;
  for(const s of sides){
    frame(k,[x,s*15],0,15,19.1,2.06,2.63);
    k.box([x,s*15],15,.68,19.1,.31,F.bronze);
  }
  truss(k,[x,0],Math.PI/2,32,19.4,2.78,2.41);
  for(const v of sides)k.box([x,v*15],3.71,3.17,19.23,.89,F.iron);
  k.box([x,0],12.34,2.41,18.21,1.23,F.bronze);
  for(const [i,z] of [[-5.4,9.14],[5.4,14.88]]){
    chain(k,[x+i,0],18.4,z,.154);
    k.box([x+i,0],.73,1.27,z-.48,1.03,F.iron);
  }
  wing(k,[x-7,0],0,8.39,14,{metal:F.copper});
  grille(k,[64,0],0,18,14);
  run(k,'p-crane-apron',14.8);
  stock(k,[45,0],0,4.9,'scrap');
}

const scales=made('scales',function scales(k){
  const p=[158,-28],t=axis(p);
  // A single masonry T with two curved brackets, like the turnaround.
  // The return pan sits lower and biases the balance toward the dry line.
  pier(k,p,0,11.7,4.69,6.92);
  for(const s of sides){
    const q=t(5.72*s);
    hoop(k,q,5.61,6.86,.98,2.97,F.stone,0,s===1?-90:0,s===1?0:90,14);
    hoop(k,q,5.61,6.09,.31,3.15,F.pale,0,s===1?-90:0,s===1?0:90,14);
    k.box(t(3.44*s),7.24,3.22,12.03,.84,F.slate);
  }
  k.box(p,14.46,3.54,12.79,.38,F.pale);
  k.box(p,1.92,3.22,13.13,2.87,F.iron);
  hoop(k,p,14.61,1.11,.24,3.54,F.brass);
  rod(k,t(-10.74),t(10.74),13.91,15.31,.77,F.copper,2.54);
  for(const s of sides){
    const y=14.61+s*.55,q=t(s*8.54);
    k.box(q,.92,2.7,y-.46,1.01,F.bronze);
    pan(k,q,0,y,3.78+s*.55,s<0?'scrap':null,3.06);
  }
});

export const receiving={
  folder:'iron-apron',
  rooms:{
    'queue-gate'(k){
      routeGate(k,'p-qg-mb',6.21,false,16);
      gallery(k,[-214,0],Math.PI/2,2,13.5,17);
      rails(k,[-213,0],[-174,0]);
      mould(k,[-198,-9],0,.59);
      rails(k,[-211,-9],[-202,-9]);
      rails(k,[-194,-9],[-183,-9]);
      for(const x of [-208,-198,-188])lamp(k,[x,6]);
      stock(k,[-190,12],0,6,'ingots');
    },
    'mould-bay'(k){
      gallery(k,[-116,-19],0,3,10,18);
      for(const x of [-126,-106])hook(k,[x,-19],0,17.92,7.6);
      stock(k,[-106,-16],0,5.3,'ingots');
      furnace(k,[-130,15],Math.PI,.9);
      conveyor(k,[-104,0]);
      rails(k,[-138,0],[-115.1,0]);
      turntable(k,[-104,0],11.48,{steel:true,core:false});
      stock(k,[-118,17],0,5,'scrap');
      channel(k,[-130,9],[-130,4]);
      channel(k,[-130,4],[-118,4]);
      channel(k,[-118,4],[-118,13]);
      run(k,'p-mb-dry',21.09);
      run(k,'p-mb-wet',21.09);
    },
    'dry-line-deck'(k){
      gallery(k,[-14,-110.8],0,3,13.5,17);
      frame(k,[-14,-107],0,16.5,13,1.94,2.64);
      chain(k,[-18,-107],11.3,5.1);
      chain(k,[-10,-107],11.3,9.2);
      wing(k,[-19,-107],0,4.42,11,{blank:true});
      stock(k,[-35,-95],0,5.63);
      run(k,'p-mb-dry',11,true);
      hub(k,11.42,{core:false});
    },
    'wet-line-trough'(k){
      ladle(k,[-14,73.6],0,.84);
      channel(k,[-14,76.66],[-32,76.66],1.83);
      channel(k,[-32,76.66],[-32,109],1.83);
      channel(k,[-32,109],[-24,109],1.83);
      cache(k,'p-wet-scrap','scrap',4.39);
      for(const z of [87,97])lamp(k,[-37,z],0,6.4);
      grille(k,[-32,92],0,4,6,true);
      run(k,'p-mb-wet',10,true);
      hub(k,10.84,{steel:true,heated:true,core:false});
    },
    'scrap-chute-vault'(k){
      reserve(k,[-14,166],0,'scrap');
      for(const s of sides)stock(k,[-14+s*9,156],Math.PI/2,4.46,'ingots');
      grille(k,[-14,155],0,8,8);
    },
    'crane-span-hub':crane,
    'weighing-apron'(k){
      scales(k);
      furnace(k,[135,-13],-Math.PI/2,.83);
      channel(k,[140,-13],[140,-8]);
      channel(k,[140,-8],[132,-8]);
      furnace(k,[182,-13],Math.PI/2,.93);
      channel(k,[176,-13],[176,-6.36]);
      channel(k,[176,-6.36],[187,-6.36]);
      run(k,'p-crane-apron',22,true);
      run(k,'p-apron-split',22);
      hub(k,12);
      for(const s of sides)lamp(k,[158+s*11.22,28.8],0,5.86);
      stock(k,[181,14],0,5.22,'scrap');
      grille(k,[157,22],0,14,4);
    },
    'line-split-exit'(k){
      routeGate(k,'p-apron-split',4.78,true,14,true);
      run(k,'p-apron-split',10.52,true);
      for(const s of sides){
        rails(k,[245,3.55*s],[265,13.55*s]);
        lamp(k,[252,s*13.66],0,6.24);
      }
      hub(k,5.82,{steel:true});
      stock(k,[241,-13.19],0,5.83);
    },
  },
  roads:{
    'p-qg-mb':tram,
    'p-mb-dry':tram,
    'p-mb-wet'(k,b){tram(k,b);slotted(k,b);},
    'p-dry-crane'(k,b){walkway(k,b);trestle(k,b,.45,12,true);},
    'p-wet-crane':walkway,
    'p-dry-apron'(k,b){
      for(const f of [.25,.75])trestle(k,b,f,12.62);
      walkway(k,b);
    },
    'p-wet-apron':slotted,
    'p-crane-apron':tram,
    'p-apron-split':tram,
  },
  views:{
    'queue-gate':[[-8,0,-72,8,10],[-21,29,[-194,5,0],42,51]],
    'mould-bay':[[-11,5,-66,19,12],[31,36,[-106,3,0],54,53]],
    'dry-line-deck':[[-6,7,5,11,10],[28,26,[-14,8,-94],46,54]],
    'wet-line-trough':[[-5,4,-14,11,10],[-24,24,[-14,4,88],42,52]],
    'scrap-chute-vault':[[0,-6,180,9,9],[156,22,[-14,2,159],26,50]],
    'crane-span-hub':[[-2,6,-8,8,11],[19,17,[64,13,0],43,54]],
    'weighing-apron':[[0,8,2,4,12],[29,26,[157,5,-5],63,51]],
    'line-split-exit':[[-10,0,-90,10,9],[-108,31,[249,3,0],43,52]],
  },
  back(k){
    works(k,[-198,-57],0,{bays:4,h:31,stacks:3});
    works(k,[-15,-155],0,{bays:5,h:35,y:2,kind:'stacks'});
    works(k,[-68,94],-Math.PI/2,{kind:'pours',bays:3,h:24,y:-8});
    works(k,[70,-111],0,{kind:'loft',bays:3,y:-7,h:32});
    works(k,[113,-73],0,{kind:'forge',bays:3,h:33,stacks:2});
    works(k,[235,-53],0,{bays:3,h:26,y:-11});
  },
};
