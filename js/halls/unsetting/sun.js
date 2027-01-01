// A common module in the foundries of the sun. Widths are across the
// whole plinth. The same bay dimensions set the foot, crown and collision.
import {at,angle,lerp,len,polar,rad,box2,solid,hoop,rod,orb,motion} from '../hours/kit.js';
export {at,angle,lerp,len,polar,rad,box2,solid,hoop,rod,orb,motion};
export const E=Math.PI/2,W=-E,S=Math.PI,sides=[-1,1];
export const C={
  dark:0x29242b,coal:0x40373d,iron:0x544950,black:0x37333b,ash:0x756967,
  rock:0x705345,stone:0xa7886e,white:0xffebc4,pale:0xe1c9a6,cream:0xc4a483,
  brass:0xc98b39,bronze:0x86522a,gold:0xffbf4e,light:0xffdf82,
  red:0x922f21,velvet:0x5c1c21,wood:0x78482b,rope:0xb68253,
  flame:0xff781e,fire:0xffb52b,blue:0x8d98b1,night:0x3d4265,
};
export function lit(k,fn) {
  const layer=k.layer;
  k.layer='light';try{fn();}finally{k.layer=layer;}
}
export function plinth(k,p,w,d,h,a=0,y=0,c=C.stone) {
  if(y===0)solid(k,p,w,d,a);
  for(const [v,u,l,m] of [[0,.2,1,c],[.2,.3,.94,C.cream],[.3,.76,.84,c],
    [.76,.83,.87,C.bronze],[.83,.92,.95,C.brass],[.92,1,.99,C.pale]])
    k.box(p,w*l,d*l,y+h*v,h*(u-v),m,a);
}
export function column(k,p,h,w=3,a=0,finial=false,y=0,c=C.pale) {
  const r=w*.34,f=Math.min(w*.56,h*.21),post=h-f;
  plinth(k,p,w,w,f,a,y,C.stone);
  k.drum(p,r*1.09,y+f,.23*f,C.bronze,16);
  k.drum(p,r,y+f*1.23,post-f*1.23,c,16,r*.874);
  if(k.layer!=='surrounds')for(let i=0;i<12;i++) {
    const t=a+rad(i*30);
    rod(k,at(p,t,.978*r),at(p,t,.865*r),y+f*1.23,y+post,.078*r,
      c===C.pale?C.cream:C.iron,.171*r);
  }
  k.drum(p,r*.995,y+post,.18*f,C.brass,16);
  if(finial==='jagged'){
    const cap=y+post+.18*f;
    const low=Array.from({length:16},(_,i)=>{
      const [x,z]=at(p,a+i*S/8,r*.871);
      return [x,k.y+cap,z];
    });
    const top=low.map(([x,Y,z],i)=>[x,Y+f*(.89+.51*Math.sin(i*S/8+a*3)+.17*Math.cos(i*5)),z]);
    k.shell(low,top,c);
    k.record(p,1.75*r,1.75*r,cap,f*1.56,a,c,'shaft');
  }else if(finial){
    // A bead of the sun on a short neck, where nothing else has to be carried
    k.drum(p,r*.872,y+post+.18*f,.3*f,c,16,r*1.05);
    k.drum(p,r*.6,y+post+.46*f,.3*f,C.bronze,12);
    orb(k,p,y+post+.7*f+r*.74,r*.78,a,C.gold);
  }else{
    k.drum(p,r*.96,y+post+.18*f,.58*f,c,16,1.27*r);
    k.box(p,w*.975,w*.975,y+h-.24*f,f*.24,C.cream,a);
  }
}
export function spear(k,p,h=9,w=2.85,a=0,y=0,c=C.coal) {
  const f=Math.min(h*.24,w*.73),to=y+h-f*.76;
  plinth(k,p,w,w,f,a,y);
  const taper=(v,u,l,m)=> {
    k.slab(box2(p,v,v,a),l,m-l,c,box2(p,u,u,a));
    k.record(p,v,v,l,m-l,a,c,'shaft');
  };
  taper(w*.69,w*.38,y+f,to);
  for(const [v,d] of [[y+f,.75],[to-f*.18,.45]])k.box(p,d*w,d*w,v,f*.18,C.brass,a);
  for(let i=0;i<4;i++) {
    const t=a+E*i;
    rod(k,at(p,t,0,w*.345),at(p,t,0,w*.19),y+f,to,.039*w,C.bronze,w*.07);
  }
  k.slab(box2(p,w*.38,w*.38,a),to,y+h-to,C.gold,box2(p,.02,.02,a));
  k.record(p,w*.38,w*.38,to,y+h-to,a,C.gold,'point');
}
export function cauldron(k,p,a=0,size=1,y=0) {
  const r=size;
  plinth(k,p,2.46*r,2.46*r,1.62*r,a,y,C.ash);
  k.drum(p,.68*r,y+1.62*r,.61*r,C.bronze,12,1.22*r);
  k.drum(p,1.26*r,y+2.23*r,.19*r,C.brass,12);
  for(let j=0;j<8;j++) {
    const t=a+j*Math.PI/4;
    rod(k,at(p,t,.71*r),at(p,t,1.31*r),y+1.62*r,y+2.51*r,.12*r,C.dark);
  }
  lit(k,()=>{
    k.drum(p,1.09*r,y+2.42*r,.16*r,C.flame,12);
    for(let j=0;j<6;j++){
      const t=a+j*Math.PI*.4,u=at(p,t,j?.65*r:0);
      k.drum(u,(j?.33:.56)*r,y+2.58*r,r*(j?.91+.24*Math.sin(t):1.83),
        j?C.fire:C.light,6,.031*r);
    }
  });
}
export function round(k,p,y,r,d,c,a=0) {
  k.section(p,a,Array.from({length:24},(_,j)=>[r*Math.sin(j*S/12),y+r*Math.cos(j*S/12)]),d,c);
  k.record(p,2*r,d,y-r,2*r,a,c,'disc');
}
export function point(k,p,y,a,t,r,h,w,d,c) {
  const l=rad(t),atY=(u,v)=>[u*Math.sin(l)+v*Math.cos(l),y+u*Math.cos(l)-v*Math.sin(l)];
  k.section(p,a,[atY(r,-w/2),atY(h,0),atY(r,w/2)],d,c);
  const [x,b]=atY((r+h)/2,0);
  k.record(at(p,a,x),h-r,d,b-w/2,w,a,c,'ray',E-l);
}
// Four raised rims catch the backlight independently. Rays have real
// depth. A break removes the same sector of each rim and its teeth.
export function aureole(k,p,y,r,a=0,gap=0,depth=r*.23,core=false,start=gap/2) {
  const end=start+360-gap,n=Math.ceil((end-start)/7.5);
  for(const [u,w,d,c] of [[1,.187,.74,C.bronze],[1,.033,1,C.gold],[.948,.068,.91,C.brass],
    [.835,.048,1,C.gold]])
    hoop(k,p,y,r*u,r*w,d*depth,c,a,start,end,n);
  for(let i=0;i<16;i++) {
    const t=i*22.5,offset=(t-start+360)%360;
    if(gap&&(offset<5||offset>end-start-5))continue;
    const tip=i%2?1.145:1.313;
    point(k,p,y,a,t,.983*r,r*tip,r*.127,.57*depth,C.brass);
    point(k,p,y,a,t,.994*r,r*(tip-.012),r*.042,.66*depth,C.gold);
    if(core)point(k,p,y,a,t,.42*r,.856*r,r*.143,.44*depth,C.gold);
  }
  if(core){
    round(k,p,y,r*.56,depth*.7,C.brass,a);
    round(k,p,y,r*.506,depth*.88,C.gold,a);
    lit(k,()=>round(k,p,y,r*.382,depth,C.light,a));
  }
}
export function tower(k,p,a=0,h=20,w=6.4,y=0) {
  const r=.171*h,d=h-r*2.313;
  plinth(k,p,w,w,h*.107,a,y,C.ash);
  k.box(p,w*.63,w*.63,y+.107*h,d-.107*h,C.coal,a);
  for(const u of sides)for(const v of sides)
    column(k,at(p,a,w*.336*u,w*.336*v),d-.107*h,w*.25,a,false,y+.107*h);
  k.box(p,w*.89,w*.89,y+d*.57,d*.032,C.stone,a);
  k.box(p,w*.91,w*.91,y+d*.602,d*.021,C.brass,a);
  k.box(p,w*.963,w*.963,y+d-h*.027,h*.027,C.cream,a);
  k.drum(p,w*.401,y+d,h*.046,C.bronze,12,w*.262);
  k.drum(p,w*.294,y+d+h*.046,h*.014,C.brass,12);
  aureole(k,p,y+d+r,r,a,0,r*.43,true);
}
// An anchor cable is made of interlocking elliptical links. Adjacent
// centres are sampled on the same sag curve. End eyes pierce both pins.
export function chain(k,l,r,y0,y1,sag=1.4,pitch=1.28) {
  const n=Math.max(2,Math.ceil(Math.hypot(len(l,r),y1-y0)/pitch));
  const a=angle(l,r),pt=t=>lerp(l,r,t),height=t=>y0+(y1-y0)*t-4*t*(1-t)*sag;
  for(let i=0;i<n;i++){
    const lo=i/n,hi=(i+1)/n,p=pt(lo),q=pt(hi),rise=height(hi)-height(lo),run=len(p,q);
    const L=Math.hypot(run,rise),w=Math.min(L,pitch)*.132,h=height((lo+hi)/2)+sag/(n*n);
    const link=lerp(p,q,.5),m=run/L,s=rise/L;
    const corner=(t,v,u)=>{
      const x=(L*.5+w*v)*Math.cos(t),z=(w*(2.27+v))*Math.sin(t);
      const cross=i%2?z:u*w,side=i%2?u*w:z;
      const [X,Z]=at(link,a,x*m-cross*s,side);
      return [X,k.y+h+x*s+cross*m,Z];
    };
    const edge=t=>[[1,1],[1,-1],[0,-1],[0,1]].map(([v,u])=>corner(t,v,u*.54));
    let prev=edge(0);
    for(let j=1;j<=10;j++){
      const next=edge(j*S/5);
      for(let u=0;u<4;u++){
        const v=(u+1)%4,face=[prev[u],prev[v],next[v],next[u]];
        k.batch.face(i%2?face:face.reverse(),i%2?C.bronze:C.iron);
      }
      prev=next;
    }
    k.record(link,L+2*w,w*(i%2?1.08:6.54),h-w*(i%2?3.27:.54),w*(i%2?6.54:1.08),
      a,C.iron,'link',Math.atan2(rise,run));
  }
}
