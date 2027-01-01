// The ruler's furnace and the surviving shell of its glazed dome.
import {made} from './made/made.js';
import {
  F,apron,arcade,arch,at,axis,frame,hoop,lamp,lerp,
  light,opening,polar,rad,rod,sides,
} from './works.js';
import {fall,stack} from './forge.js';
import {suspended,wing} from './wing.js';

const furnaceHalfSpan=13.5;

function shoe(k,p,w,d,a=0){
  const y=k.y;
  k.y-=.035;
  apron(k,p,a,w,d,12);
  k.y=y;
}

export const threeFalls=made('threeFalls',function threeFalls(k) {
  // Fire is taken over the arch, then out through the three mouths.
  // The centre bay below stays dark and entirely open to the last road.
  const p=[16,-196],t=axis(p);
  for(const s of sides){
    const q=t(furnaceHalfSpan*s,3);
    shoe(k,q,10.29,23);
    k.box(q,8.41,13.64,0,14.12,F.slate);
    k.box(t(furnaceHalfSpan*s,6),7.86,8.51,14.11,7.16,F.iron);
    stack(k,t(furnaceHalfSpan*s,6),0,13.17,2.65,21.23);
  }
  const posts=arch(k,p,0,furnaceHalfSpan*2,12.41,4.42,true);
  opening(k,'p-oria-back',...posts);
  for(const s of sides)k.box(t(furnaceHalfSpan*s,-1),7.21,8.66,12.94,2.12,F.stone);
  k.box(p,31.47,14.84,14.22,.98,F.iron);
  k.box(t(0,-2.61),19.71,8.66,15.19,11.37,F.black);
  k.box(t(0,-2.61),19.9,8.81,25.48,.79,F.bronze);
  stack(k,t(0,-2.61),0,12.2,3.41,26.5);
  for(const s of sides)wing(k,t(s*3.25,-2.18),0,25.71,14.28,
    {side:s,metal:F.slate,edge:F.bronze,dark:F.iron});
  // Three sockets of graduated size. The two side pours are
  // deliberately lower and narrower than the central one.
  for(const j of [-1,0,1]){
    const q=t(j*6.44,1.93),v=t(j*6.44,5.64);
    const y=j?19.57:21.85,r=j?1.68:2.28;
    hoop(k,q,y,r,.61,1.93,F.rust,0,0,360,22);
    hoop(k,q,y,r-.28,.23,2.12,F.brass,0,0,360,22);
    light(k,()=>hoop(k,q,y,r-.6,r-.64,2.05,F.fire,0,0,360,20));
    rod(k,q,v,y-.58,y-1.77,.47,F.bronze,r*1.26);
    light(k,()=>rod(k,q,v,y-.04,y-1.35,.61,F.hot,r*.91));
    fall(k,v,0,y-1.06,15.54,r*.91,.31);
  }
  k.box(t(0,6.23),21,3.36,15.2,.36,F.black);
  light(k,()=>k.box(t(0,6.23),20.61,2.72,15.53,.235,F.fire));
  k.box(t(0,7.94),21,.4,15.27,.59,F.bronze);
});

function brokenDome(k) {
  // The south transept is gone. The remaining pier lines flank the
  // three approaches. Every broken rib starts on surviving masonry.
  const p=[16,-142],r=46,h=26.59;
  const radial=(theta,R=r)=>polar(p,R,theta);
  // Start on the furnace jambs and carry their half-angle around the
  // shell. Even the last west footing clears the entire 12 m span.
  const bay=Math.asin(furnaceHalfSpan/r)*180/Math.PI;
  const half=Array.from({length:6},(_,i)=>bay*(i+1));
  for(const s of sides) {
    const points=half.map(a=>radial(s*a));
    for(const [i,q] of points.entries()){
      if(i)shoe(k,q,7.7,9.4,rad(s*half[i]));
      else k.box(q,5.48,5.7,0,1.31,F.iron,rad(s*half[i]));
    }
    arcade(k,points,h-1.42,4.32);
    for(const q of points)k.drum(q,2.53,h-1.13,1.42,F.steel,10);
  }
  const ribs=[...half.map(a=>-a).reverse(),...half];
  const cuts=[51,22,6.2,6.2,6.2,39,6.2,6.2,23,6.2,6.2,64];
  const polarPoint=(a,b)=>[radial(a,r*Math.sin(rad(b))),h+r*Math.cos(rad(b))];
  const xyz=([p,y])=>[p[0],k.y+y,p[1]];
  const tie=(a,b,c,d,w=.27)=>{
    const [l,y]=polarPoint(a,b),[q,z]=polarPoint(c,d);
    rod(k,l,q,y,z,w,F.lead);
  };
  for(const [j,a] of ribs.entries()){
    hoop(k,p,h,r+.47,1.02,1.47,F.iron,rad(a-90),cuts[j],90,17);
    hoop(k,p,h,r-.43,.28,1.72,F.bronze,rad(a-90),cuts[j],90,17);
    if(!j)continue;
    const l=ribs[j-1],top=Math.max(cuts[j-1],cuts[j]);
    const n=Math.max(2,Math.round((90-top)/9));
    // A snapped bay stops at the last complete purlin. Only retain
    // panes between actual supports, with a thin iron glazing bar.
    for(let i=0;i<=n;i++){
      const b=top+i*(90-top)/n;
      tie(l,b,a,b,i===n?.68:.31);
      if(!i||j===half.length)continue;
      const b0=top+(i-1)*(90-top)/n;
      const mid=u=>lerp(polarPoint(l,u)[0],polarPoint(a,u)[0],.5);
      rod(k,mid(b0),mid(b),polarPoint(l,b0)[1],polarPoint(l,b)[1],.17,F.lead);
      if((j===1||j===ribs.length-1)&&i<2)continue;
      const verts=[polarPoint(l,b),polarPoint(a,b),polarPoint(a,b0),polarPoint(l,b0)].map(xyz);
      const old=k.layer;
      k.layer='steam';
      k.batch.face(verts,F.glass);k.batch.face(verts.slice().reverse(),F.glass);
      k.layer=old;
    }
  }
  k.ring(p,5.72,1.38,h+45.12,1.29,F.iron,0,360,40);
  k.record(p,11.44,11.44,h+45.12,1.29,0,F.iron,'oculus');
}

export function rulerHall(k) {
  const p=[16,-173];
  for(const s of sides)shoe(k,at(p,0,s*22),10.87,14);
  const posts=frame(k,p,0,44,26,6.62,10.83);
  opening(k,'p-oria-back',...posts);
  suspended(k,p,0,23.78,16.87,{state:'sewn',metal:F.brass,edge:F.gold,dark:F.copper});
  for(const s of sides){
    const q=at(p,0,s*22);
    k.box(q,5.78,8.14,23.62,2.41,F.bronze);
    lamp(k,q,0,5.84,26);
  }
  threeFalls(k);
  brokenDome(k);
}
