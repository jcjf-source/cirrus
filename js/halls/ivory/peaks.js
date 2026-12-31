// Above the cloud line. Each ridge is an irregular section of ice and
// slate tapering to a small summit. No flat horizon painted behind it.
import { C,at,polar,pi,len,lerp,signs,post,lancet,spike,rail,banner } from './stone.js';

function crag(k,p,a,h,r) {
  const n=9, tip=at(p,a,-r*.24,r*.17), bank=[0x707989,0x959fa6,0xaebac1,0xd4dcd9];
  function ring(u,scale) {
    return Array.from({length:n},(_,i)=>{
      const b=a+2*pi*i/n,R=scale*r*(.8+.2*Math.sin(i*9+a));
      const [x,z]=at(lerp(p,tip,u),b,R);
      return [x,h*(u+.15*scale*Math.cos(i*17+a)),z];
    });
  }
  let toe=ring(-.5,1.19);
  for(const [i,[t,s]] of [[.23,.87],[.67,.41],[.87,.18],[1,.034]].entries()) {
    const head=ring(t,s);
    for(let j=0;j<n;j++){
      const f=(j+1)%n;
      k.batch.face([toe[j],head[j],toe[f]],bank[i]);
      k.batch.face([toe[f],head[j],head[f]],bank[i],.86);
    }
    toe=head;
  }
  k.batch.face(toe.reverse(),bank[3]);
}

// The towers and their flying braces stand on a second line of rock.
function spires(k,p,a,count,span,h) {
  const pts=Array.from({length:count},(_,i)=>at(p,a,(i-(count-1)/2)*span));
  for(const [i,v] of pts.entries()) {
    const height=h+7*(i%2);
    k.footing(v,12.4,12.4,47,a);
    k.drum(v,15,-44,42,C.slate,7,8.73,a);
    post(k,v,a,height,9.8);
    spike(k,v,height-.07,19.53,8.3,a);
    for(const s of signs) {
      const pin=at(v,a,4.83*s);
      k.box(pin,2.26,3.93,0,height+2.1,C.ash,a);
      spike(k,pin,height+2,9.72,2.28,a);
    }
    if(i%2)banner(k,at(v,a,0,3.33),a,h*.69,13,4.61);
    if(!i)continue;
    const u=pts[i-1];
    lancet(k,u,v,0,17,2.87,6.21,23,C.slate);
    k.bar(u,v,6.34,22.83,.91,C.ash);
    if(h>31)lancet(k,u,v,h-10,15,2.26,3.67,0,C.ash);
    rail(k,u,v,23.72,2);
  }
}

export function mountains(k) {
  const {P}=k.c.lay;
  const free=(q,r)=>P.every(p=>len(q,[p.x,p.z])>p.bound+r);
  const compass=k.c.lay.visit.number||1;
  for(let i=0;i<33;i++) {
    const a=(i+.17*compass)*360/33, h=70+51*(1+Math.sin(4*i+compass));
    const o=polar([0,0],356+(i%3)*44,a);
    crag(k,o,i*.4,h,86);
    crag(k,at(o,a*pi/180,21,-10),i*.31,h*.71,64);
  }
  // Frame the playable nave on its two long flanks. Always leave clear
  // sky between the skyline and the crest of the court's landmark.
  const end=P.at(-2),along=Math.abs(end.x)<Math.abs(end.z);
  const a=along?pi/2:0;
  for(const s of signs) {
    const outside=P.map(q=>s*(along?q.x:q.z)+q.bound);
    const offset=(Math.max(...outside)+56)*s;
    const q=along?[offset,end.z]:[end.x,offset];
    spires(k,q,s===1?a:a+pi,5,34,35+(s===1?0:8));
  }
  for(let i=0;i<8;i++){
    const q=polar([0,0],244,45*i);
    if(free(q,59))spires(k,q,i*pi/4,3,29,23+(i%3)*7);
  }
}
