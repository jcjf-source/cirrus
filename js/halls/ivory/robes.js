// Behind the throne, the same ivory plates seen in the long avenue
// are stored upright on oak lasts. No weapon is built into this floor.
import { made } from './made/made.js';
import { C,at,angle,len,loc,lerp,pi,polar,signs,base,arcade,line,curve,rod,gate,roadFrame,
  runner,carpetBridge,grate } from './stone.js';
import { rank,clasp } from './regalia.js';
import { niche,viaduct } from './avenue.js';
import { curb } from './standards.js';

const harness=made('harness',function harness(k,p,a,y=0,s=1,cloth=false) {
  const pt=(u,v=0)=>at(p,a,u*s,v*s),Y=b=>y+b*s;
  const bone=cloth?C.red:C.bone;
  const ring=(q,b,h,r,R,c)=>k.drum(q,r*s,Y(b),h*s,c,8,R*s,a);
  for(const u of signs) {
    const foot=pt(u*.42);
    k.box(pt(u*.42,.13),.54*s,.91*s,y,.26*s,C.iron,a);
    ring(foot,.19,1.23,.24,.34,bone);
    ring(foot,1.42,.28,.36,.31,C.bronze);
    ring(foot,1.68,.86,.3,.42,C.steel);
    ring(pt(u*1.07),2.06,1.19,.21,.37,bone);
    ring(pt(u*1.07),3.24,.49,.49,.33,bone);
    ring(pt(u*1.07),3.17,.12,.53,.51,C.gold);
  }
  for(const [b,h,r,R,c] of [[2.18,.34,.95,.77,bone],[2.51,.21,.8,.71,C.bronze],
      [2.71,.87,.69,1.09,bone],[3.56,.26,1.1,.52,bone],[3.79,.26,.48,.48,C.iron]])
    ring(p,b,h,r,R,c);
  if(!cloth) {
    ring(p,3.9,.38,.46,.59,C.bone);
    ring(pt(0,.03),4.27,.141,.59,.61,C.ink);
    ring(p,4.4,.42,.63,.34,C.bone);
    ring(p,4.82,.11,.31,.16,C.gold);
    k.box(pt(0,.57),.094*s,.081*s,Y(4.15),.36*s,C.gold,a);
  }
});

const lining=made('lining',function lining(k,l,r,h,missing=false,cloth=false) {
  const q=lerp(l,r,.5),w=len(l,r),a=angle(l,r),pt=loc(q,a);
  base(k,q,a,w,4.2,1.16,0,C.hide);
  k.box(pt(0,-1.77),w+.12,.55,1.12,h-1.21,C.oak,a);
  k.box(pt(0,-1.48),w-.31,.21,1.33,h-2.17,missing?C.ash:C.hide,a);
  for(const u of signs)k.box(pt((w/2-.18)*u),.29,3.87,1.12,h-1.12,C.bronze,a);
  for(const y of [h-.6,h-.21])k.box(q,w+.09,4.18,y,.25,C.oak,a);
  k.box(q,w,.21,5.99,.22,C.bronze,a);
  rod(k,pt(0,-1.48),q,5.65,6.04,.18,C.iron);
  if(!missing) {
    harness(k,q,a,1.16,.89,cloth);
    k.box(q,.29,.28,4.44,1.58,C.oak,a);
    if(h>8){
      k.box(q,w,3.54,6.82,.22,C.hide,a);
      for(const u of signs)k.drum(pt(.713*u),.56,7,.96,C.steel,8,.41,a);
    }
  } else {
    // Dust on the back board preserves a single empty outline.
    const half=[[0,1.72],[.84,2.08],[.97,3.14],[1.26,3.89],[1.14,4.39],[.53,4.61],
      [.48,5.21],[0,5.68]];
    for(const u of signs)k.section(pt(0,-1.298),a,half.map(([x,b])=>[u*x,b]),.074,C.slate);
    clasp(k,q,a,1.16,.91);
  }
});

const rack=made('robes rack',function rack(k,pts,h=7.2,missing=-1,cloth=false) {
  for(let i=1;i<pts.length;i++)lining(k,pts[i-1],pts[i],h,i-1===missing,cloth);
});

const bench=made('robes bench',function bench(k,p,a) {
  base(k,p,a,4.59,2.63,1.4,0,C.oak);
  for(let i=-2;i<=2;i++) {
    const v=at(p,a,i*.787,(i%2)*.21);
    k.drum(v,.32,1.39,i%2?.54:.25,i%2?C.iron:C.bronze,8);
    k.drum(v,.36,i%2?1.87:1.59,.13,C.gold,8);
  }
});

function vestibule(k) {
  rack(k,line([-193.71,120],[-193.71,136],4),7.49,-1,true);
  rack(k,line([-158.64,136],[-158.64,120],4));
  for(const s of signs)bench(k,[-176+s*4.66,142],pi);
  gate(k,'p-serv-arm',false,6.77,{span:16.33,spring:8,rise:5.77,w:2.42});
}

function arming(k) {
  rack(k,line([-158,-21.63],[-122,-21.63],8),7.64,-1,true);
  rack(k,line([-110.67,13],[-132.87,13],5));
  const side=line([-160,10],[-160,-13],2);
  arcade(k,side,{spring:9.77,rise:8.37,flags:1,lights:true});
  for(const z of [-9.41,1.41])bench(k,[-155.42,z],-pi/2);
  grate(k,[-112,-4],0,5,5);
}

function storage(k) {
  rack(k,line([-43,-135.44],[-26.77,-135.44],4),8.86);
  rack(k,line([-9.23,-135.44],[7,-135.44],4),8.86);
  gate(k,'p-harn-vault',false,5.71,{span:13.27,spring:8.14,rise:6.63,w:2.36});
  bench(k,[-40,-113],-pi/2);
  bench(k,[-26,-101.44],pi);
  bench(k,[6,-119],pi/2);
  grate(k,[-1,-109],pi/2);
}

function balcony(k) {
  rack(k,line([94.3,-61.81],[124.86,-61.81],7));
  for(const z of [-52,-41]){
    bench(k,[82,z],-pi/2);
    bench(k,[122,z],pi/2);
  }
  grate(k,[104,-46],0,6.36,4.55);
  const p=[114,-31];
  rank(k,p,pi,4);
}

// The gilded roof over the empty hook
const shrine=made('shrine',function shrine(k,p,r,deg) {
  for(const u of signs)rod(k,polar(p,r,u*deg),polar(p,r,0),11.79,14.1,.48,C.gold,1.14);
});

function chamber(k) {
  const p=[68,86];
  // Five deep lockers span exactly the north arc of the room. The empty
  // hook falls on its centreline. The middle forty metres stay clean.
  const hook=curve(p,27.48,-19,19,5);
  rack(k,hook,11.83,2);
  shrine(k,p,27.48,19);
  for(const start of [57,87,224]) {
    const row=curve(p,28.6,start,start+25,3);
    rack(k,row,7.24,-1,start===87);
    arcade(k,[row[0],row.at(-1)],{y:7.28,spring:5.14,rise:8.1,w:1.88,fret:true});
  }
  // The ink line is an inlay, with no central sword or raised plinth.
  for(const r of [7.3,15.92,17.23,20.63])k.ring(p,r,.172,.027,.005,C.bronze,0,360,56);
  curb(k,[68,116.83],0,19.36);
}

function unarmed(k) {
  // At the far edge the empty suits stand, in two facing files.
  for(const s of signs){
    const x=186.6,z=154+11.8*s;
    base(k,[x,z],0,24.68,4.31,.73);
    for(let i=-2.5;i<=2.5;i++)harness(k,[x+i*4.17,z],s<0?0:pi,.73,1.03);
  }
  const b=roadFrame(k.c.lay.road('p-rot-unarm'));
  runner(k,b.pt(b.L),[188,158]);
}

export const rooms={
  'service-vestibule':vestibule,'arming-gallery':arming,'harness-store':storage,
  'tailors-vault':k=>niche(k,[-18,-184],0,{trophy:bench}),'fitting-balcony':balcony,
  'robing-rotunda':chamber,'unarmed-balcony':unarmed,
};
export const roads={
  'p-arm-harn':(k,b)=>viaduct(k,b,{red:false,n:3,setback:10}),
  'p-harn-rot':(k,b)=>viaduct(k,b,{red:false,n:4,setback:11}),
  'p-arm-rot':(k,b)=>viaduct(k,b,{red:false,n:4,setback:11}),
  'p-rot-unarm':carpetBridge,
};
export const edits={
  // The two northern passages flank the wardrobe. The inside corners
  // of the full-width stairs then clear its open end two metres away.
  'p-fit-rot':{b:{room:'robing-rotunda',x:18.4/70,y:-21/66}},
  'p-harn-rot':{b:{room:'robing-rotunda',x:-17.2/70,y:-21/66}},
  'p-rot-unarm':{b:{room:'unarmed-balcony',x:8/44,y:4/34}},
};
export const views={
  'service-vestibule':[[-6,4,-10,9,9],[-14,18,[-176,4,127],34,53]],
  'arming-gallery':[[-8,7,-17,9,10],[14,16,[-134,8,-6],47,53]],
  'harness-store':[[7,6,12,8,10],[5,17,[-18,8,-119],44,54]],
  'tailors-vault':[[0,6,0,9,7],[12,15,[-18,7,-186],17,55]],
  'fitting-balcony':[[1,5,-5,9,8],[-12,15,[102,11,-47],39,54]],
  'robing-rotunda':[[4,11,5,9,11],[17,21,[68,8,84],59,51]],
  'unarmed-balcony':[[-9,-3,-116,9,10],[-79,16,[181,7,154],38,55]],
};
