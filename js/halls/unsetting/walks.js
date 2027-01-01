// The long walks and small stops between the painted rooms. Everything stands
// along the edge, so the middle stays open.
import {C,sides,at,polar,rad,hoop,chain,plinth,column,spear,cauldron} from './sun.js';
import {stars,crack} from './ways.js';
import {quiet} from './bell.js';
import {border} from '../realms/siting.js';

const middle=k=>[k.part.x,k.part.z];
const rail=(k,inset,w,c)=>{
  const P=k.part.outline,o=middle(k),f=p=>{const d=Math.hypot(p[0]-o[0],p[1]-o[1]),t=1-inset/d;return [o[0]+(p[0]-o[0])*t,o[1]+(p[1]-o[1])*t];};
  for(let i=0;i<P.length;i++)k.bar(f(P[i]),f(P[(i+1)%P.length]),w,.012,.008,c);
};
const fires=(k,step=17,size=1.2)=>border(k,{inset:2.9,step,size:3.2},(q,a)=>cauldron(k,q,a,size));
const posts=(k,step,h,w=3)=>border(k,{inset:2.9,step,size:3.2},(q,a,i)=>column(k,q,h*(i%2?.8:1),w,a,true));
const bollard=(k,q,a)=>{
  plinth(k,q,2.4,2.4,.7,a,0,C.iron);
  k.drum(q,.7,.7,1.3,C.bronze,12,.9);
  k.drum(q,1,2,.3,C.brass,12);
};
const bead=(k,n)=>{
  const p=middle(k);
  for(const r of [13.6,12.7])k.ring(p,r,r>13?.5:.16,.01,.006,r>13?C.bronze:C.gold,0,360,48);
  stars(k,p,8,n,C.cream);
  fires(k,24,1.1);
};

export const rooms={
  'long-quay'(k) {
    const {x,z}=k.part;
    for(const s of sides)k.box([x,z+s*4.6],190,.26,.006,.03,C.brass);
    for(let i=-31;i<=31;i++)k.box([x+i*3,z],.34,10,.003,.018,C.wood);
    border(k,{inset:2.2,step:12,size:2.4},(q,a)=>bollard(k,q,a));
  },
  'cargo-jetty'(k) {
    border(k,{inset:2.8,step:13,size:3.2},(q,a,i)=>{
      if(i%3===0)return bollard(k,q,a);
      plinth(k,q,3,3,2.8,a,0,C.wood);
      if(i%2)k.box(q,2.2,2.2,2.8,2.1,C.rope,a+.3);
    });
  },
  'crown-band'(k) {
    rail(k,5,.5,C.gold);
    border(k,{inset:2.6,step:15,size:2.6},(q,a,i)=>spear(k,q,i%2?5.4:8.6,2.5,a));
  },
  'west-spike'(k){spike(k,false);},
  'east-spike'(k){spike(k,true);},
  'soot-arc'(k){henge(k,C.coal);},
  'ember-arc'(k){
    fires(k,13,1.25);
    rail(k,4.6,.36,C.flame);
  },
  'shade-arc'(k){henge(k,C.ash);},
  'skyline-wall'(k) {
    const {x,z}=k.part;
    // Day on one side, night on the other
    k.box([x,z-4.6],140,8.6,.004,.005,C.cream);
    k.box([x,z+4.6],140,8.6,.004,.005,C.iron);
    k.box([x,z],142,.34,.012,.008,C.gold);
    border(k,{inset:2.1,step:14,size:2.2},(q,a,i)=>plinth(k,q,3.4,2,i%2?1.5:2.6,a,0,q[1]<z?C.cream:C.coal));
  },
  'golden-mile'(k) {
    rail(k,7,1.2,C.gold);
    rail(k,9,.3,C.bronze);
    border(k,{inset:3.2,step:20,size:4},(q,a,i)=>{
      spear(k,q,i%2?12.4:10.2,3.2,a,0,C.bronze);
    });
    for(const s of sides)k.bar(at(middle(k),rad(k.c.lay.items.get(k.part.id).angle),-58,s*3),
      at(middle(k),rad(k.c.lay.items.get(k.part.id).angle),58,s*3),.7,.01,.008,C.coal);
  },
  'first-loose-stone'(k){fires(k,21);crack(k,middle(k),14,5,.2);},
  'second-loose-stone'(k){posts(k,26,6.4);crack(k,middle(k),14,4,.3,20);},
  'the-long-table'(k) {
    const {x,z}=k.part;
    border(k,{inset:3.6,step:18,size:4.4},(q,a,i)=>i%3?column(k,q,16.4,4.1,a):cauldron(k,q,a,1.5));
    // The table ran down the middle. What is left of it is an inlay of brass.
    for(const u of [-54,0,54]) {
      k.box([x+u,z],44,7.4,.006,.006,C.wood);
      for(const s of sides)k.box([x+u,z+s*3.9],44,.3,.01,.008,C.gold);
      for(let i=-3;i<=3;i++)k.drum([x+u+i*6,z+(i%2?1.9:-1.9)],1.1,.012,.03,i%2?C.pale:C.brass,20);
    }
  },
  'scullery'(k) {
    border(k,{inset:3.2,step:17,size:4},(q,a)=>{
      plinth(k,q,3.8,2.6,1.1,a,0,C.ash);
      k.drum(q,1.1,1.1,.3,C.pale,16,1.3);
    });
    stars(k,middle(k),8,8);
  },
  'first-bead'(k){bead(k,8);},
  'second-bead'(k){bead(k,10);},
  'third-bead'(k){bead(k,6);},
  'fourth-bead'(k){bead(k,12);},
  'the-last-road':quiet,
  'ring-walk-e'(k){ringWalk(k);},
  'ring-walk-w'(k){ringWalk(k);},
  'the-beam'(k) {
    const {x,z}=k.part;
    for(const s of sides)k.box([x+s*6.4,z],.4,92,.008,.01,C.gold);
    for(let i=-7;i<=7;i++)k.slab([[x-4.6,z+i*6+2],[x,z+i*6-2],[x+4.6,z+i*6+2],[x,z+i*6]],.01,.008,i%2?C.brass:C.bronze);
  },
  'second-hand'(k) {
    border(k,{inset:2.6,step:13,size:2.6},(q,a,i)=>{
      plinth(k,q,2.6,2.2,i%5?1.2:3.4,a,0,i%5?C.ash:C.cream);
    });
    rail(k,5,.24,C.gold);
  },
  'dial-pin'(k) {
    const p=middle(k);
    k.ring(p,15.4,.5,.01,.008,C.bronze,0,360,64);
    for(let i=0;i<12;i++)k.bar(polar(p,12.2,i*30),polar(p,14.6,i*30),i%3?.3:.8,.012,.008,C.coal);
    k.drum(p,3.4,.01,.014,C.coal,32);
    k.ring(p,3.8,.4,.01,.03,C.gold,0,360,32);
    fires(k,27,1.1);
  },
  'first-shadow'(k){shade(k,1);},
  'second-shadow'(k){shade(k,2);},
  'third-shadow'(k){shade(k,3);},
  'dusk-walk'(k){posts(k,16,6.2,2.8);rail(k,5,.24,C.brass);},
  'moon-terrace'(k) {
    rail(k,6,.34,C.brass);
    border(k,{inset:3,step:21,size:3},(q,a,i)=>{
      plinth(k,q,2.8,2.8,1.1,a,0,C.blue);
      k.drum(q,.3,1.1,i%2?4.2:5.6,C.blue,10,.2);
      hoop(k,q,i%2?6.5:7.9,1.3,.34,.3,0xe9e3f9,a,40,320,24);
    });
  },
};
function spike(k,whole) {
  const p=middle(k);
  border(k,{inset:3.2,step:14,size:3},(q,a,i)=>whole||i%2?spear(k,q,whole?9.4:6.2,2.7,a):column(k,q,3.6,3,a,true));
  stars(k,p,8.6,whole?16:8,C.white);
  crack(k,p,12,whole?2:5,.5);
}
// Uprights in pairs, each with its stone across the top
function henge(k,c) {
  border(k,{inset:2.7,step:21,size:6.4},(q,a)=>{
    for(const s of sides)k.slab([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>at(q,a,s*2.2+u*.75,v*.8)),0,5.6,c,
      [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>at(q,a,s*2.2+u*.6,v*.66)));
    for(const s of sides)plinth(k,at(q,a,s*2.2),1.8,1.9,.6,a,0,C.ash);
    for(const s of sides)k.record(at(q,a,s*2.2),1.3,1.4,0,5.6,a,c,'upright');
    k.box(q,6.4,1.8,5.6,1,C.pale,a);
    k.box(q,6.5,1.9,6.1,.16,C.gold,a);
  });
}
function ringWalk(k) {
  rail(k,4.4,.5,C.gold);
  const set=border(k,{inset:2.8,step:15,size:3},(q,a,i)=>{
    plinth(k,q,2.9,2.9,4.4,a,0,C.iron);
    hoop(k,q,5,.9,.3,.5,C.gold,a,0,360,20);
  });
  for(let i=1;i<set.length;i++)if(Math.hypot(set[i][0]-set[i-1][0],set[i][1]-set[i-1][1])<18)
    chain(k,set[i-1],set[i],4.9,4.9,1.9,1.3);
}
function shade(k,n) {
  const a=rad(k.c.lay.items.get(k.part.id).angle),p=middle(k);
  k.slab([at(p,a,-7,27),at(p,a,7,27),at(p,a,2,-27),at(p,a,-2,-27)],.006,.008,C.iron);
  for(const s of sides)k.bar(at(p,a,s*7.5,27),at(p,a,s*2.5,-27),.3,.012,.008,C.gold);
  for(let i=0;i<n;i++)k.bar(at(p,a,-3,14-i*3),at(p,a,3,14-i*3),.8,.018,.008,C.light);
}
