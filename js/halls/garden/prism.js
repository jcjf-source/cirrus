// 04 · The Sun Trap. Brass seams stay in the glass fans. The only
// permanent accent inside the fighting disc is the small root socket.
import { at,rad,rod,hoop } from '../hours/kit.js';
import { C,S,origin,plinth,root,roundel,bowl,pane,vec } from './flora.js';
import { pier,departure,screen,passage,track,lamps } from './glass.js';
import { orangery,orchard,pads } from './horizon.js';
import { mirror } from './collector.js';

function blade(k,p,a,y,L,t,w,c,snapped=false) {
  const q=(d,u=0)=>[at(p,a,L*d*Math.sin(t)+Math.cos(t)*u*w),y+L*d*Math.cos(t)-Math.sin(t)*u*w];
  const edge=(l,v,d,col)=>rod(k,l[0],v[0],l[1],v[1],d,col);
  const b=q(0),f=snapped?.661:1,tip=q(f);
  edge(b,tip,.112,C.bronze);
  for(const s of S){
    const q1=q(.22,.29*s),q2=q(.57,.5*s),j=q(snapped?.682:.765,s*(snapped?.49:.36));
    const pts=[b,q1,q2,j,tip];
    for(let i=1;i<pts.length;i++)edge(pts[i-1],pts[i],.171,C.iron);
    edge(q2,q(.66),.071,C.brass);
    pane(k,pts.map(([u,h])=>vec(u,h)),c);
  }
}
function fan(k,p,s) {
  plinth(k,p,7,7,1.63);
  const a=-s*.138;
  for(let j=0;j<7;j++) blade(k,p,a,1.88,18.13-j*.42,s*rad(1.6+j*12.2),3.55,
    s<0?C.amber:C.lilac,s>0&&j===3);
  for(const [r,w,d,c] of [[4.7,.632,1.72,C.iron],[4.39,.13,1.84,C.brass],
      [3.67,.45,1.65,C.bronze],[2.99,2.98,1.36,C.iron],[2.32,.216,1.54,C.brass],
      [1.34,1.33,1.65,C.copper]])hoop(k,p,1.65,r,w,d,c,a,-90,90,18);
}

export const rooms={
  'prism-entry-e'(k) {
    const p=origin(k);
    for(const s of S) {
      const q=at(p,0,2,s*13);
      plinth(k,q,6,7,1.49);
      for(let i=-1;i<=1;i++)blade(k,q,Math.PI/2,1.47,i?11.6:14.8,rad(i*17),3.41,s<0?C.amber:C.ice);
    }
    roundel(k,p,7.25);
  },
  'lens-walk-s'(k){
    const p=origin(k);
    for(const s of S) {
      for(const v of [-4,8])mirror(k,at(p,0,s*22,v),s*Math.PI/2,s>0?C.lilac:C.honey);
      mirror(k,at(p,0,s*10,17),Math.PI,C.amber,3.64);
    }
    k.ring(p,13,.32,.025,.012,C.bronze);
  },
  'crown-loft-n'(k) {
    const p=origin(k),q=at(p,0,-16,-11);
    plinth(k,q,10,7,1.78);
    blade(k,q,0,1.78,22,-.12,6.8,C.ice,true);
    for(const t of [-1,1])mirror(k,at(p,0,t*8,-17),t*.58,C.glass,2.48);
    roundel(k,p,11.53);
  },
  'lens-vault'(k) {
    const p=origin(k);
    screen(k,at(p,0,0,-11),0,22,11,3,C.ice);
    for(const s of S){
      mirror(k,at(p,0,s*8,-3),s*1.02,C.ice);
      const q=at(p,0,s*8,6);
      plinth(k,q,5.7,5.7,1);
      k.drum(q,2.4,1,.8,C.copper);
      k.drum(q,2.62,1.78,.36,C.glass,20);
      k.ring(q,2.68,.206,2.08,.179,C.brass,0,360,24);
    }
  },
  'focus-vest'(k) {
    const p=origin(k);
    for(const s of S) {
      const q=at(p,0,0,s*16);
      pier(k,q,8,3.6);
      hoop(k,q,11.18,3.36,.57,.84,C.bronze,Math.PI/2,0,360,32);
      hoop(k,q,11.18,2.93,.463,.54,s<0?C.honey:C.lilac,Math.PI/2,0,360,32);
    }
    for(const r of [9,12]) k.ring(p,r,.24,.027,.012,C.copper);
  },
  'heliotrope-court'(k) {
    const p=origin(k);
    for(const s of S)fan(k,at(p,0,5.14*s,-26.07),s);
    const q=at(p,0,0,2);
    k.ring(q,2,.28,.025,.012,C.brass,0,360,28);
    k.ring(q,1.73,.083,.027,.009,C.copper,0,360,28);
  },
  'sundial-west-exit'(k) {
    const p=origin(k);
    departure(k,6,23,17.6,2.34);
    for(const s of S)bowl(k,at(p,0,-2,s*12),4.8,s<0?C.honey:C.lilac);
  }
};
export const roads={
  'p-g4-1':(k,b)=>passage(k,b,C.ice,{count:2}),
  'p-g4-2':(k,b)=>track(k,b,C.ice),
  'p-g4-3':(k,b)=>track(k,b,C.honey),
  'p-g4-4':(k,b)=>track(k,b,C.copper),
  'p-g4-5':(k,b)=>lamps(k,b,C.lilac),
  'p-g4-6':(k,b)=>track(k,b,C.copper),
  'p-g4-7':(k,b)=>lamps(k,b,C.cream,5),
  'p-g4-8':(k,b)=>passage(k,b,C.ice,{count:2}),
};
export const back={
  'the-sun-trap'(k) {
    k.y=12;
    orangery(k,[-164,-69],-.63,13,42,32,false,C.amber);
    orangery(k,[-66,-88],.39,11,38,28,true,C.lilac);
    orchard(k,[-166,27],10,33,C.cream);
    orchard(k,[-10,-90],11,30,C.lilac);
    pads(k,[-124,26],11,C.honey);
  }
};
export const views={
  'prism-entry-e':[[0,0,88,8,9],[104,19,[202,14,42],43,56]],
  'lens-walk-s':[[7,0,47,8,10],[0,25,[110,12,96],53,53]],
  'crown-loft-n':[[9,7,46,8,9],[27,22,[90,17,-62],51,53]],
  'lens-vault':[[0,8,0,9,8],[0,16,[92,15,-130],29,56]],
  'focus-vest':[[9,0,72,7,9],[75,17,[6,15,18],46,53]],
  'heliotrope-court':[[0,12,0,5,10],[0,1,[-112,21,-22],38,63]],
  'sundial-west-exit':[[9,0,90,8,10],[90,12,[-218,17,-16],35,57]],
};
