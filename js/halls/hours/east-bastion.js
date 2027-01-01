// The outer clock towers sight back down the sun stair. All shoulders,
// bearings and openings are in the tower frame, including its side face.
import {
  H, at, angle, box2, clock, hoop, motion, rod, solid, weight, wheel,
  rad, len, lerp, turn, armillary,
} from './kit.js';
import {
  both, axes, course, archTop, arc, arcade, row, pad, pier, pinnacle,
} from './east-frame.js';
import { boss } from './east-sun.js';
import { rail } from './west-arcades.js';
import { pendant } from './metalwork.js';

function lantern(k,p,a,y,r){
  const f=axes(p,a);
  // Four sloping hips meet at a little dome with a ring of spires.
  k.slab(box2(p,2*r,2*r,a),y,.56*r,H.slate,box2(p,r*1.43,r*1.43,a));
  const profile=[
    [.541,.731,H.bronze],[.61,.788,H.brass],[.689,.779,H.bronze],[.714,.73,H.copper],
    [.882,.716,H.copper],[1.097,.636,H.copper],[1.274,.514,H.copper],
    [1.448,.367,H.brass],[1.573,.189,H.bronze],[1.651,.193,H.brass],
    [1.746,.123,H.gold],[2.406,.021],
  ];
  turn(k,p,y,profile.map(([h,w,c])=>[r*h,r*w,c]),24,a);
  k.record(p,1.548*r,1.548*r,y,2.406*r,a,H.copper,'lantern');
  for(let i=0;i<8;i++){
    const u=a+rad(i*45);
    for(let j=3;j<8;j++){
      const [h,w]=profile[j],[H1,W]=profile[j+1];
      rod(k,at(p,u,r*w),at(p,u,r*W),y+h*r,y+H1*r,.039*r,H.brass,.049*r);
    }
  }
  for(let i=0;i<4;i++){
    const u=a+rad(i*90),m=at(p,u,r*.948);
    rod(k,m,at(p,u,r*.7),y,y+r*.573,.077*r,H.bronze,.099*r);
  }
  for(const s of both)for(const j of both){
    const q=f(s*r*.86,r*j*.86);
    pinnacle(k,q,y,r*.32,a);
  }
}

function works(k,p,a,y,r,n,speed,phase=0){
  rod(k,at(p,a,0,-1.7),at(p,a,0,.17*r),y,y,.202*r,H.iron);
  for(const [R,z,d,c] of [[.168,.131,.129,H.bronze],[.143,.194,.077,H.brass],
    [.093,.239,.048,H.iron],[.061,.268,.031,H.gold]])
    boss(k,at(p,a,0,z*r),y,R*r,d*r,c,12,a);
  motion(k,p,y,a,'spin',speed,()=>{
    wheel(k,p,y,r,a,n,H.brass);
    hoop(k,p,y,.61*r,.06*r,.092*r,H.bronze,a,0,360,32);
  },phase);
}

export function bastion(k,p,s,shoulder,rise){
  // A common vanishing point on the broad flat above the last riser.
  const a=angle(p,[0,-52])-Math.PI/2,t=axes(p,a);
  pad(k,p,8.74,7.92,a);
  k.box(p,8.21,7.43,0,.89,H.base,a);
  solid(k,p,8.21,7.43,a);
  course(k,p,a,.86,8.12,7.43,.71);
  k.box(t(0,-1.36),7.26,3.91,1.54,21.26,H.marble,a);
  k.box(t(0,.61),4.89,.26,1.55,9.07,H.shade,a);
  for(const v of both) {
    const q=t(v*3.16,1.78);
    pier(k,q,a,10.31,1.84,3.35,1.54);
    k.box(q,1.56,3.02,11.45,11.45,H.pale,a);
    k.box(t(v*3.16,3.32),.71,.32,11.34,3.34,H.marble,a);
    k.box(t(v*3.55,3.42),.57,.51,15.23,7.12,H.stone,a);
    for(const h of [4.18,9.38,14.46,21.59])
      course(k,t(v*3.2,2.22),a,h,1.84,2.82,.51);
  }
  archTop(k,t(0,1.87),a,6.36,12.03,2.51,2.65,2.04);
  arc(k,t(0,3.14),a,8.66,2.69,2.69,.36,.36,H.brass,-90,90,24);
  const bearing=t(0,2.06);
  rod(k,t(0),bearing,9.92,9.92,.7,H.iron);
  motion(k,bearing,9.92,a,'swing',1.24,()=>{
    weight(k,bearing,9.92,5.81,1.23,a);
    for(const j of both){
      const q=t(.29*j,2.06);
      rod(k,q,q,5.05,9.81,.12,H.brass);
    }
  },s*.91,.155);
  // The two equal wheels run on one line, under the stationary clock.
  k.box(t(0,1.52),6.16,2.35,11.65,3.71,H.dark,a);
  for(const v of both)
    works(k,t(v*1.51,3.96),a,13.28,1.58,16,v*.33,v>0?0:Math.PI/16);
  course(k,p,a,14.88,8.52,7.46,.53);
  k.box(t(0,1.43),6.87,3.01,15.4,7.08,H.stone,a);
  const dial=t(0,3.27);
  clock(k,dial,18.99,3.53,a,s>0);
  hoop(k,dial,18.99,3.69,.16,.93,H.bronze,a,s>0?15:0,s>0?345:360,48);
  // A second face reads from the western ledge and the return span.
  const b=a-s*Math.PI/2;
  clock(k,t(s*3.74),18.99,3.13,b,s>0);
  // The sight on the outer cheek shares the bearing of that clock,
  // beyond the moving wheels below it. The opposite cheek is ribbed.
  const sight=t(s*7.833);
  rod(k,t(s*3.61),sight,18.99,18.99,.368,H.iron);
  armillary(k,sight,18.99,2.796,b);
  for(const v of both){
    const post=t(-3.614*s,2.433*v);
    k.box(post,.263,.312,15.347,6.971,H.marble,a);
    k.box(post,.312,.487,15.472,.311,H.brass,a);
  }
  for(const h of [15.71,21.883])k.box(t(-s*3.586),.367,5.63,h,.229,H.pale,a);
  for(const h of [6.33,13.37])
    works(k,t(s*4.76),b,h,3.74,26,h>10?.21:-.21,h>10?Math.PI/26:0);
  // Counterweights are visible from the far threshold. Their shafts
  // terminate in the same masonry case as the front dial.
  const back=t(0,-3.49);
  clock(k,back,18.99,3.21,a+Math.PI,s>0);
  k.box(t(0,-3.36),4.47,.31,2.05,11.38,H.shade,a);
  for(const v of both){
    const q=t(v*2.75,-3.39);
    k.box(q,.76,.66,1.56,13.4,H.pale,a);
    for(const y of [3.14,9.12,13.21])course(k,q,a,y,1.21,1.29,.46);
    const point=t(v*.98,-4.51);
    pendant(k,point,12.32,v===s?6.46:8.56,.82,a);
  }
  k.box(t(0,-3.83),4.69,2.41,12.29,.51,H.bronze,a);
  works(k,t(0,-4.08),a+Math.PI,13.39,1.43,18,s*.24);
  course(k,p,a,22.34,8.57,7.84,.88);
  lantern(k,p,a,23.2,3.54);
  // Project the winding drum behind the side pair and out past the
  // chamfer. Its chain is tangent to the outboard rim, over the cloud.
  const root=t(2.71*s,-3.07),axle=t(7.57*s,-6.35),drum=t(7.57*s,-5.34);
  rod(k,root,axle,7.78,7.78,1.08,H.bronze);
  rod(k,root,axle,2.06,7.78,.78,H.iron);
  rod(k,axle,drum,7.78,7.78,.92,H.bronze);
  wheel(k,drum,7.78,2.56,a,20);
  pendant(k,t(9.84*s,-5.34),7.78,21.6,1.44,a);

  // A short two-bay return, pitched to the shoulder of the solar arch.
  // Set both the arcade and the raking crown on the same end points.
  const end=t(-s*3.86),pts=row(shoulder,end,2);
  arcade(k,pts,9.64,1.48,2.16);
  rail(k,shoulder,end,9.63,1.14);
  rod(k,shoulder,end,14.76+rise,9.61,1.09,H.marble,2.09);
  rod(k,shoulder,end,14.12+rise,9.28,.22,H.brass,2.24);
  // The inner opening beneath the rake lets daylight through the
  // shoulder. Follow the same chord as the arcade below.
  const u=angle(shoulder,end),L=len(shoulder,end);
  const q=lerp(shoulder,end,.339);
  arc(k,q,u,9.57,L*.346,2.487,.382,1.977,H.marble,-90,90,24);
  arc(k,q,u,9.57,L*.337,2.163,.114,2.023,H.brass,-90,90,24);
  for(const f of [.054,.187,.321,.456,.597,.779,.909]){
    const p=lerp(shoulder,end,f);
    const soffit=f<.68?2.487*Math.sqrt(1-((f-.339)/.346)**2):0;
    rod(k,p,p,9.337+soffit,14.394-5.117*f+rise*(1-f),.24,H.stone,.736);
  }
  const axis=at(pts[1],u,0,1.36*s);
  rod(k,pts[1],axis,10.6,10.6,.55,H.bronze);
  wheel(k,axis,10.6,1.82,angle(shoulder,end),18);
}
