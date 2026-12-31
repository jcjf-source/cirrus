// The Long Swing. The same three-part suspension occurs first in
// the vestibule, at the arcade pivots, and finally on the twin beam.
import { H, at, rad, rod, hoop, motion, turn } from './kit.js';
import { both } from './east-frame.js';

// A shallow lens is spun from two sheets and seamed at the rim. The
// annulus outside the boss is flat enough to take the jeweller's stamp.
function lens(k,p,a,y,r,large){
  const point=(u,R,z)=>{
    const [x,v]=at(p,a,r*R*Math.sin(u),r*z);
    return [x,k.y+y+r*R*Math.cos(u),v];
  };
  const n=large?48:24;
  const profile=large?[
    [.059,.421,H.gold],[.113,.394,H.brass],[.155,.353,H.bronze],[.196,.351,H.gold],
    [.222,.326,H.brass],[.397,.294,H.brass],[.558,.24,H.gold],[.57,.237,H.bronze],
    [.588,.192,H.brass],[.607,.203,H.gold],[.627,.225,H.brass],
    [.646,.219,H.bronze],[.667,.177,H.brass],[.857,.177,H.bronze],
    [.875,.207,H.gold],[.895,.201,H.brass],[.932,.169,H.bronze],[.949,.135,H.brass],
    [.949,-.131,H.bronze],[.914,-.169,H.gold],[.869,-.165,H.bronze],
    [.647,-.165,H.brass],[.623,-.212,H.gold],[.577,-.219,H.bronze],
    [.422,-.274,H.brass],[.243,-.311,H.brass],[.179,-.328,H.gold],[.087,-.369,H.gold],
  ]:[
    [.098,.399,H.gold],[.218,.336,H.bronze],[.299,.307,H.brass],[.618,.216,H.bronze],
    [.684,.164,H.brass],[.847,.164,H.gold],[.897,.21,H.brass],[.957,.136,H.bronze],
    [.957,-.123,H.brass],[.884,-.17,H.bronze],[.689,-.161,H.brass],
    [.467,-.254,H.brass],[.151,-.358,H.gold],
  ];
  let prev,color;
  for(const [R,z,c] of profile){
    const row=Array.from({length:n},(_,i)=>point(i*Math.PI*2/n,R,z));
    if(!prev) k.batch.face(row.slice().reverse(),H.gold);
    else {
      const axis=at(p,a,0,-Math.sign(z)*1.287*r);
      const centre=R<.568?[axis[0],k.y+y,axis[1]]:null;
      for(let j=0;j<n;j++){
        const next=(j+1)%n;
        k.batch.face([prev[next],row[next],row[j],prev[j]],color,1,centre?'smooth':'band',centre);
      }
    }
    color=c;prev=row;
  }
  k.batch.face(prev,H.gold);
  k.record(p,1.92*r,.81*r,y-.96*r,1.92*r,a,H.brass,'pendulum bob');
  if(!large)return;
  // Paired lozenges on the rim. Their centre lines catch the sun as
  // the bob swings. Two short spurs and a long drip index the axis.
  for(let i=0;i<32;i++){
    const u=rad(i*11.25),f=(v,R,z=.176)=>point(u+v,R,z);
    const edge=[f(-.087,.765),f(0,.687),f(.087,.765),f(0,.838)];
    for(let j=0;j<4;j++)
      k.batch.face([edge[j],edge[(j+1)%4],f(0,.765,.209)],j%2?H.gold:H.bronze,1,'smooth');
  }
  for(const s of both){
    const base=.936*s*r,tip=1.063*s*r;
    k.section(p,a,[[base,y+.101*r],[tip,y],[base,y-.101*r]],.135*r,H.brass);
    k.section(at(p,a,0,.071*r),a,[[base,y+.064*r],[tip,y],[base,y-.013*r]],.024*r,H.gold);
  }
}

function suspension(k,p,a,h,l,r,large){
  const y=h-l,pt=(x,z=0)=>at(p,a,x*r,z*r);
  const lower=y+1.287*r,upper=h-.844*r;
  for(const s of [-1,0,1]){
    const q=pt(s*.243);
    rod(k,q,q,lower-.061*r,upper+.042*r,.091*r,s?H.brass:H.gold,.142*r);
    rod(k,q,pt(s*.318),lower,y+.839*r,.132*r,H.bronze,.191*r);
    rod(k,q,pt(s*.139),upper,h-.293*r,.162*r,H.brass,.193*r);
  }
  k.section(p,a,[[-.151*r,h-.672*r],[.151*r,h-.672*r],[.321*r,h],[-.321*r,h]],
    .237*r,H.bronze);
  for(const H0 of [lower,(lower+upper)*.5,upper]){
    k.box(p,.782*r,.315*r,H0-.082*r,.164*r,H.bronze,a);
    k.box(p,.764*r,.357*r,H0-.047*r,.094*r,H.brass,a);
    if(large)for(const s of both)for(const v of both)
      k.box(pt(s*.265,v*.184),.061*r,.043*r,H0-.029*r,.058*r,H.gold,a);
  }
  hoop(k,p,h,.342*r,.108*r,.335*r,H.brass,a,0,360,20);
  hoop(k,p,h,.241*r,.217*r,.436*r,H.bronze,a,0,360,16);
  if(large) {
    hoop(k,p,h-.394*r,.149*r,.095*r,.383*r,H.brass,a,0,360,18);
    turn(k,p,y,[
      [-1.384*r,.017*r,H.brass],[-1.074*r,.098*r,H.bronze],[-1.053*r,.128*r,H.gold],
      [-1.011*r,.147*r,H.brass],[-.93*r,.122*r],
    ],12,a);
  } else k.drum(p,.023*r,y-1.271*r,.385*r,H.gold,8,.139*r,a);
}

export function doubleRod(k,p,h,l,r,a,phase,amp=.245,speed=.99){
  const large=r>1.5;
  motion(k,p,h,a,'swing',speed,()=>{
    lens(k,p,a,h-l,r,large);
    suspension(k,p,a,h,l,r,large);
  },phase,amp);
}
