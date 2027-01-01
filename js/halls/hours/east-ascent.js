// The two clock towers stand on the shoulders of the last riser.
// The stairs, the arch spring lines and the upper colonnade all take
// their levels from the built flight.
import { H, angle, lerp, box2, hoop, rod, weight, motion, clock, wheel } from './kit.js';
import { axes, both, course, pier, archTop, arc, arcade, pinnacle } from './east-frame.js';
import { rail } from './west-arcades.js';

function wings(k,f,s,h){
  // The inner springer is tenoned into the tower. Every upper pier
  // stands over a lower one, down to the corbels on the cloud side.
  const pts=Array.from({length:5},(_,i)=>{
    const t=.204*i;
    return f(s*(3.04+39*Math.sin(t)),39*(Math.cos(t)-1)-.68);
  });
  for(let i=1;i<pts.length;i++){
    const l=pts[i-1],r=pts[i],p=lerp(l,r,.5),a=angle(l,r);
    k.box(p,8.12,3.66,h-2.06,1.56,H.stone,a);
    course(k,p,a,h-.55,8.09,3.98,.55);
    rail(k,l,r,h+15.55,.91);
    const d=i===4?4.01:2.62;
    k.slab(box2(r,d*.7,2.78,a),h-22,20.62,H.base,box2(r,d,3.82,a));
    k.record(r,d,3.82,h-22,20.62,a,H.base,'gallery pier');
    k.box(r,d+.31,4.19,h-4.41,1.19,H.stone,a);
    pinnacle(k,r,h+15.55,i===4?.87:.44,a);
  }
  arcade(k,pts,8.98,1.82,2.34,h);
  arcade(k,pts,6.58,1.58,1.84,h+8.98);
}

// These are slimmer than the domed bastions at the gate. Stepped
// marble crowns leave the split sun as the high point of the vista.
function ward(k,p,a,h,s){
  const f=axes(p,a);
  wings(k,f,s,h);
  k.slab(box2(p,5.4,5.6,a),h-26,24.6,H.base,box2(p,8.31,7.12,a));
  k.record(p,8.31,7.12,h-26,24.6,a,H.base,'tower pier');
  k.box(p,8.66,7.44,h-3.31,.83,H.stone,a);
  k.box(p,8.91,7.59,h-1.59,1.62,H.stone,a);
  course(k,p,a,h,8.47,7.28,.84);
  // A stepped flying buttress joins the tower to the stair cheek.
  const inner=f(-s*8.36);
  k.box(f(-s*6.02),5.1,4.2,h-2.06,1.83,H.stone,a);
  course(k,f(-s*5.84),a,h-.46,4.36,4.42,.59);
  for(const i of both)
    rod(k,f(-s*3.41,i*1.35),f(-s*8.36,i*1.35),h-8,h-1.71,1.49,H.stone,1.38);
  k.box(inner,.91,4.14,h-2.54,1.84,H.base,a);
  k.box(f(0,-1.31),7.27,3.81,h+.8,18.97,H.marble,a);
  k.box(f(0,.63),4.93,.14,h+.82,10.65,H.shade,a);
  for(const i of both){
    const q=f(i*3.04,1.97);
    pier(k,q,a,7.62,1.76,3.1,h+.8);
    k.box(q,1.42,2.97,h+8.4,11.42,H.pale,a);
    k.box(f(i*3.02,3.42),.52,.29,h+8.41,11.31,H.white,a);
    for(const y of [10.55,13.18,19.25])course(k,q,a,h+y,1.81,3.34,.46);
  }
  archTop(k,f(0,1.97),a,6.11,h+11.15,2.5,2.35,2.07);
  arc(k,f(0,3.24),a,h+8.08,2.51,2.48,.23,.29,H.brass);
  // The weight swings in front of two chain runs. Recess the brass
  // scale far enough behind the largest excursion of its folded rim.
  for(const i of both){
    const cord=f(i*1.29,.82);
    rod(k,cord,cord,h+1.11,h+9.39,.098,H.brass);
    wheel(k,f(i*1.29,.94),h+8.66,.67,a,12,H.brass);
    rod(k,f(i*1.29,.41),f(i*1.29,1.13),h+8.66,h+8.66,.22,H.bronze);
    k.box(f(i*1.39,.92),1.16,.37,h+1.02,.39,H.brass,a);
  }
  for(let i=-4;i<=4;i++)
    k.box(f(.36*i,.96),.098,.3,h+1.49,i%2?.33:.65,H.gold,a);
  k.box(f(0,.79),4.13,.28,h+1.42,.13,H.bronze,a);
  const pin=f(0,2.06);
  rod(k,f(0),pin,h+9.43,h+9.43,.52,H.bronze);
  motion(k,pin,h+9.43,a,'swing',1.48,()=>{
    weight(k,pin,h+9.43,5.78,1.04,a);
  },s*.72,.146);
  k.box(f(0,1.78),5.17,2.37,h+11.07,8.78,H.slate,a);
  for(const i of both){
    const q=f(i*1.27,3.31);
    rod(k,f(i*1.27,2.76),q,h+12.33,h+12.33,.35,H.iron);
    wheel(k,q,h+12.33,1.18,a,14,H.brass);
  }
  clock(k,f(0,3.18),h+16.65,2.84,a);
  // Inward returns are visible from the stair. Keep the gallery face
  // clear on the other side where the two arcades meet the wall.
  const u=a+s*Math.PI/2,face=f(-3.69*s,0),t=axes(face,u);
  for(const j of both){
    const jamb=t(j*2.76);
    k.box(jamb,.77,.65,h+.83,19,H.pale,u);
    for(const y of [1.02,7.22,12.51,18.78])course(k,jamb,u,h+y,1.06,.87,.53);
  }
  k.box(face,4.92,.26,h+1.51,17.61,H.stone,u);
  k.box(t(0,.139),3.81,.24,h+2.15,10.19,H.slate,u);
  for(const j of both)k.box(t(j*1.68,.25),.14,.16,h+2.31,9.89,H.brass,u);
  for(let j=0;j<3;j++){
    const y=h+4.16+j*3.04,q=t(0,.69);
    rod(k,t(0,.12),q,y,y,.41,H.iron);
    wheel(k,q,y,1.51,u,16,H.brass);
  }
  course(k,face,u,h+12.37,5.84,.89,.64);
  clock(k,t(0,.36),h+16.09,2.31,u);
  // The back of the chase is panelled too, for the return crossing.
  k.box(f(0,-3.28),5.76,.26,h+1.41,17.89,H.stone,a);
  for(const j of both)k.box(f(j*2.91,-3.42),.62,.41,h+1.13,18.46,H.white,a);
  for(const y of [2.1,7.66,13.22]){
    const q=f(0,-3.44);
    k.box(q,4.79,.15,h+y,5.02,H.slate,a);
    hoop(k,f(0,-3.56),h+y+2.52,1.84,.19,.18,H.brass,a);
  }
  course(k,p,a,h+19.72,8.31,7.36,.81);
  k.box(p,4.32,4.47,h+20.52,.81,H.pale,a);
  k.section(p,a,[[-2.16,h+21.33],[2.16,h+21.33],[0,h+23.08]],4.47,H.marble);
  for(const i of both){
    rod(k,f(0,2.22),f(i*2.33,2.22),h+23.08,h+21.26,.21,H.brass,.32);
    pinnacle(k,f(i*3.28,2.91),h+20.5,.64,a);
  }
}

export function ascent(k,b){
  const [,end,,h]=b.parts.find(([,,y,z])=>y<z),a=angle(b.A,b.C);
  const pos=axes(b.A,a);
  for(const s of both)ward(k,pos(end+3.58,s*(b.w+9.38)),a+Math.PI/2,h,s);
}
