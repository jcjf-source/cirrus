// The stage and the library share the same lifting gear. These are
// scale silhouettes for the greybox. Only the feet occupy the floor.
import { C, at, angle, len, lerp, box2, rad } from './blocks.js';
import { portal } from './vault.js';

// Short horizontal cylinder, axis parallel to the local depth.
export function spool(k,p,a,y,r,d,color) {
  const disc=Array.from({length:12},(_,i)=>[r*Math.cos(rad(30*i)),y+r*Math.sin(rad(30*i))]);
  k.section(p,a,disc,d,color);
  k.record(p,2*r,d,y-r,2*r,a,color,'drum');
}

// The same iron doorway seen from both sides of the transition.
export function seal(k,p,a) {
  portal(k,p,a,6.7,6.8,{depth:2,width:1.7,rise:4.55});
  k.box(p,7,.94,0,6.85,C.recess,a,'gate');
  k.stop(box2(p,7,.94,a));
  for(let i=-5;i<=5;i++) k.box(at(p,a,i*.606),.55,1.08,0,6.65,C.iron,a);
  for(const y of [.56,3.34,6.18]) k.box(p,6.96,1.14,y,.24,C.course,a);
  k.box(p,.14,1.24,0,6.86,C.brass,a);
  k.section(p,a,[[-3.48,6.75],[-2.78,8.64],[0,11.42],[2.78,8.64],[3.48,6.75]],.85,C.recess);
  k.record(p,3,.85,6.75,3.3,a,C.recess,'gate');
  spool(k,p,a,8.39,.95,.95,C.brass);
  spool(k,p,a,8.39,.68,1.1,C.recess);
}

// Wide, short winch on a timber trestle. Positive depth is the front.
export function winch(k,p,a,y=0) {
  if(k.carve) { if(!y) k.stop(box2(p,3.35,1.7,a)); return k.winch(p,a,y); }
  k.box(p,3.35,1.7,y,.28,C.base,a);
  if(!y) k.stop(box2(p,3.35,1.7,a));
  for(const s of [-1,1]) {
    const q=at(p,a,s*1.29);
    k.box(q,.32,.47,y+.26,3.66,C.iron,a);
    for(const d of [-1,1]) k.rake(at(q,a,0,d*.7),q,.23,y+.25,y+1.8,.21,C.course);
    spool(k,at(p,a,s*.99),a+Math.PI/2,y+1.32,.73,.17,C.brass);
  }
  spool(k,p,a+Math.PI/2,y+1.32,.55,1.94,C.course);
  spool(k,p,a+Math.PI/2,y+1.32,.13,3.18,C.iron);
  k.box(p,3.39,.54,y+3.86,.39,C.iron,a);
  spool(k,p,a,y+3.63,.4,.41,C.brass);
  for(const s of [-1,1]) k.box(at(p,a,s*.28),.065,.08,y+1.67,2.08,C.recess,a);
}

// Hand crane with an offset boom and a suspended block. The tackle
// stops above head height even when the crane stands at floor level.
export function crane(k,p,a,y=0,reach=8.5) {
  if(k.carve) return k.crane(p,a,y,reach);
  const pos=(u,v=0)=>at(p,a,u,v);
  k.box(p,3.2,3.2,y,.42,C.base,a);
  k.box(p,.87,.88,y+.4,7.1,C.iron,a);
  for(const s of [-1,1]) {
    k.rake(pos(s*1.26),p,.39,y+.38,y+2.73,.38,C.ash);
    k.rake(pos(0,s*1.25),p,.39,y+.38,y+2.73,.38,C.ash);
  }
  k.bar(pos(-1.33),pos(reach+.32),.67,y+6.22,.6,C.iron);
  k.rake(pos(.1),pos(reach*.58),.48,y+3.04,y+6.23,.48,C.course);
  k.rake(p,pos(reach),.16,y+7.33,y+6.55,.16,C.brass);
  spool(k,p,a,y+2.6,1.04,1.16,C.course);
  spool(k,p,a,y+2.6,.71,1.27,C.iron);
  spool(k,pos(reach),a,y+6.37,.49,.78,C.brass);
  for(const s of [-1,1]) k.box(pos(reach+s*.26),.076,.09,y+3.71,2.64,C.recess,a);
  spool(k,pos(reach),a,y+3.82,.34,.35,C.iron);
  k.drum(pos(reach),.26,y+3.17,.51,C.brass,6,.13);
}

// A lowered lighting hoop reads from the floor and through the opening
// in the roof. Three ties carry its weight back to a single suspension.
export function hoop(k,p,anchor,height,r) {
  if(k.carve) return k.hoop(p,anchor,height,r);
  k.fit?.hung.push({what:'hoop',p:[p[0],k.y+anchor,p[1]],of:k.part.id+'-'+k.fit.stones.length});
  k.drum(p,.095,height+r*1.57,anchor-height-r*1.57,C.iron,6);
  k.drum(p,.32,height+r*1.48,r*.23,C.brass,8,.16);
  k.ring(p,r,.26,height,.29,C.brass,0,360,24);
  for(let i=0;i<12;i++){
    const q=at(p,rad(30*i),r-.13);
    if(i%4===0) k.rake(q,p,.108,height+.07,height+r*1.59,.12,C.iron);
    k.drum(q,.095,height+.25,.32+.12*(i%2),C.wax,6);
    // Record the seat of the candle on the polygonal rim.
    for(let j=0;j<2;j++) {
      const l=at(p,rad(30*i+15*j),r-.13), t=at(p,rad(30*i+15*(j+1)),r-.13);
      k.record(lerp(l,t,.5),len(l,t),.26,height,.29,angle(l,t),C.brass,'hoop');
    }
  }
}

export function cable(k,p,q,h1,h2,drop) {
  if(k.carve) return k.cable(p,q,h1,h2,drop);
  const pos=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  const h=t=>h1+(h2-h1)*t-4*drop*t*(1-t);
  for(let j=0;j<12;j++) k.rake(pos(j/12),pos((j+1)/12),.17,h(j/12),h((j+1)/12),.18,C.iron);
}

// The curtain bows under its own weight. Every panel has a closed
// reverse face so looking back through the scaffold also reads as cloth.
export function linen(k,p,a,w,low,high,color=C.chalk) {
  if(k.carve) return k.linen(p,a,w,low,high);
  const N=24, sag=Math.min(.75,w*.075);
  const edge=(i,v,top)=>{
    const u=i*2/N-1;
    const fold=.055*Math.sin(i*2.2)+.045*Math.cos(i*1.3);
    const [x,z]=at(p,a,u*w/2,v+fold);
    const y=top?high-sag*(1-u*u):low+.14*u*u+.06*Math.sin(i*1.2);
    return [x,k.y+y,z];
  };
  for(let i=0;i<N;i++) {
    const quad=v=>[edge(i,v,false),edge(i,v,true),edge(i+1,v,true),edge(i+1,v,false)];
    k.shell(quad(-.043),quad(.043),color);
  }
}
