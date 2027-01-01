// The long walks, small stops and odd corners between the painted rooms. Each
// is dressed along its own edge, so the middle stays open for running.
import { at,polar,hoop } from '../hours/kit.js';
import { C,S,origin,root,roundel,bowl,lily,plinth,lantern,cut,sprays } from './flora.js';
import { pier,barrel } from './glass.js';
import { palm } from './kew.js';
import { border } from '../realms/siting.js';
import { bench } from './cuttings.js';
import { petal } from './flowers.js';
import { mirror } from './collector.js';

const pots=(k,c,step=13)=>border(k,{inset:2.9,step,size:3.4},(q,a,i)=>bowl(k,q,3.1,c[i%c.length],1.23));
const posts=(k,c,step=15)=>border(k,{inset:2.7,step,size:2.4},(q,a,i)=>{
  pier(k,q,i%2?6.4:8.2,2.1,a);
  lantern(k,q,i%2?6.4:8.2,2.6,c[i%c.length],a);
});

export const rooms={
  'wet-walk'(k){pots(k,[C.pearl,C.lilac]);},
  'sun-walk'(k){posts(k,[C.honey,C.pearl]);},
  // The Palm House from the inside. Its piers stand on brackets outside the
  // coping and keep out of the mouths of the side roads.
  'long-house'(k) {
    const p=origin(k),{lay}=k.c,L=206,span=36.6;
    const doors=lay.B.filter(b=>lay.P[b.a]===k.part||lay.P[b.b]===k.part);
    const door=q=>doors.some(b=>Math.min(Math.hypot(q[0]-b.A[0],q[1]-b.A[1]),Math.hypot(q[0]-b.C[0],q[1]-b.C[1]))<b.w+4);
    const n=14;
    for(let j=0;j<=n;j++)for(const s of S) {
      const q=at(p,0,s*span/2,L*(j/n-.5));
      if(!door(q))k.box(q,3.4,2.6,-1.6,1.6,C.lime);
    }
    barrel(k,p,0,span,L,33,n,C.ice,0,1.9,false,door);
    border(k,{inset:2.6,step:9.5,size:6},(q,a,i)=>{
      plinth(k,q,3,2.6,1,a);
      if(i%2)return palm(k,q,i%4===1?17:13,i,9,.9);
      for(const s of S)k.drum(at(q,a,s*.7),.42,1,4.2,C.copper,10);
      k.box(q,2.9,.9,4.8,.5,C.brass,a);
    });
    for(let z=-90;z<=90;z+=12)k.bar(at(p,0,-11,z),at(p,0,11,z),.3,.024,.012,C.bronze);
  },
  'leaf-terrace'(k) {
    const p=k.part.outline,o=origin(k);
    k.bar(p[0],p[3],.5,.024,.014,C.bronze);
    border(k,{inset:3.4,step:22,size:4.6},(q,a)=>mirror(k,q,a,C.gold,2.4));
    k.ring(o,7,.3,.025,.012,C.copper);
  },
  'fallen-petal'(k) {
    border(k,{inset:3.2,step:17,size:4},(q,a,i)=>{
      plinth(k,q,4,3,.8,a);
      petal(k,q,.6,a,i%2?.3:-.3,7,3.6,C.brass);
    });
    roundel(k,origin(k),8.5);
  },
  'upper-lens'(k){border(k,{inset:3,step:19,size:4.2},(q,a,i)=>mirror(k,q,a+Math.PI,i%2?C.ice:C.honey,2.3));},
  'lower-lens'(k){border(k,{inset:3,step:19,size:4.2},(q,a,i)=>mirror(k,q,a+Math.PI,i%2?C.lilac:C.honey,2.3));},
  'potting-pit'(k) {
    border(k,{inset:3.6,step:20,size:6},(q,a,i)=>bench(k,q,a,i%2?C.cream:null));
    k.ring(origin(k),9,.5,.024,.012,C.jade,0,360,32);
  },
  'root-walk'(k) {
    border(k,{inset:2.2,step:17,size:2.6},(q,a,i)=>{
      plinth(k,q,2.4,2.4,1,a);
      root(k,q,a,[[0,.8,0,.7],[.9,3,-.5,.6],[-.6,5.6,-.2,.45],[.4,i%2?9:7,0,.1]],C.bark);
    });
  },
  'seedling-step'(k) {
    border(k,{inset:3.8,step:19,size:5},(q,a,i)=>{
      plinth(k,q,4.4,2.6,1.1,a);
      for(const s of S)cut(k,at(q,a,s*1.1),1.1,1,s*(i%2||-1)>0?C.cream:C.lilac,a);
    });
    roundel(k,origin(k),8);
  },
  'spill-step'(k){pots(k,[C.pearl,C.lilac],15);},
  'second-blade'(k) {
    const P=k.part.outline;
    for(let i=0;i<P.length;i++)k.bar(P[i],P[(i+1)%P.length],.9,.02,.014,C.iron);
    border(k,{inset:2.8,step:25,size:3},(q,a,i)=>{
      plinth(k,q,3,2.6,1,a);
      hoop(k,q,2.9,2,.4,.5,i%2?C.copper:C.brass,a,0,360,24);
    });
  },
  'four-oclock'(k){hour(k,4);},
  'eight-oclock'(k){hour(k,8);},
  'iris-blade'(k) {
    border(k,{inset:2.8,step:18,size:3.2},(q,a,i)=>{
      plinth(k,q,3.2,2.8,1.1,a);
      k.section(q,a,[[-1.3,1.1],[1.3,1.1],[i%2?1.1:-1.1,i%2?7:9]],.6,C.brass);
    });
  },
  'the-stem'(k) {
    border(k,{inset:2.5,step:14,size:2.6},(q,a,i)=>{
      plinth(k,q,2.5,2.5,1,a,C.lime);
      root(k,q,a,[[0,.9,0,.4],[.3,3,-.2,.34],[-.1,5.4,0,.2]],C.jade);
      lily(k,q,5.2,1.5,i%2?C.pearl:C.cream,6);
    });
  },
  'west-fringe'(k){pots(k,[C.pearl,C.ice]);},
  'lamp-hall'(k){posts(k,[C.sage,C.honey,C.lilac],18);},
  'first-prong'(k) {
    const p=origin(k);
    border(k,{inset:2.8,step:16,size:3.4},(q,a,i)=>bowl(k,q,3.1,C.sage));
    for(const z of [-22,0,22])k.ring(at(p,0,0,z),5,.28,.025,.012,C.bronze);
  },
  'drip-cell'(k){well(k,C.ice);},
  'still-cell'(k){well(k,C.plum);},
  'root-cell'(k) {
    well(k,C.amber);
    border(k,{inset:2.6,step:15,size:2.4},(q,a,i)=>{
      plinth(k,q,2.2,2.2,.9,a);
      root(k,q,a,[[0,.8,0,.8],[.7,5,-.4,.6],[-.6,10,0,.7],[.4,17,-.3,1]],i%2?C.bark:C.shadow);
    });
  },
};

// One stone of the clock face, with its strokes cut towards the edge
function hour(k,n) {
  const p=origin(k);
  k.ring(p,11,.3,.025,.012,C.copper);
  for(let i=0;i<n;i++)k.bar(polar(p,7.4,i*360/n),polar(p,10.4,i*360/n),.5,.026,.012,C.brass);
  posts(k,[C.honey,C.pearl],23);
}
function well(k,c) {
  const p=origin(k);
  k.ring(p,8.4,.7,.02,.03,C.bronze,0,360,48);
  k.ring(p,10.2,.2,.02,.016,C.copper,0,360,48);
  border(k,{inset:2.9,step:21,size:3},(q,a)=>{
    pier(k,q,6.6,2.3,a);
    lantern(k,q,6.6,2.5,c,a);
  });
}
