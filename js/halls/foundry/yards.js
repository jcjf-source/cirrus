// The backs of the casting shops face the galleries. Smaller raised
// galleries, cradles and cranes share the same sections as the big halls.
import { made } from './made/made.js';
import {
  F,angle,apron,arcade,at,axis,chain,course,frame,hoop,len,
  lerp,light,line,opening,pier,pinnacle,rod,sides,truss,
} from './works.js';
import {fall,furnace,stack,stock} from './forge.js';

// A common bay spacing lets a return gallery pick up the end of the
// preceding one. Finish the end posts in stone pinnacles.
export const gallery=made('gallery',function gallery(k,p,a,bays=3,w=12,h=15,iron=false) {
  const t=axis(p,a),posts=line(t(-w*bays/2),t(w*bays/2),bays),d=h>19?3.51:2.61;
  arcade(k,posts,h,d,iron);
  for(const [i,q] of posts.entries()){
    course(k,q,a,d*1.046,d*1.13,h+1,.68,iron?F.steel:F.pale);
    if(!i||i===bays)pinnacle(k,q,a,h+1.67,d*.75,h*.33);
    else k.drum(q,d*.38,h+1.67,.59,F.bronze,8);
  }
});

// One bay deep, on its own masonry raft with a tapering keel.
// All service masses beyond the coping also have a landing surface.
export const works=made('works',function works(k,p,a,{bays=3,w=18,h=29,y=-5,kind='forge',stacks=0}={}){
  const old=k.y,t=axis(p,a),W=bays*w+7;
  k.y=y;
  apron(k,p,a,W,24,19);
  gallery(k,t(0,-5),a,bays,w,h);
  const wall=kind==='loft'?h*.18:h*.57;
  k.box(t(0,-8.18),W-3,4.27,0,wall,F.slate,a);
  for(let i=0;i<=bays;i++){
    const x=(i-bays*.5)*w;
    k.box(t(x,11.63),3.54,1.52,-2.22,2.22,F.iron,a);
    rod(k,t(x*.79,7.8),t(x,11.63),-12.4,-2.03,1.49,F.stone,2.47);
  }
  const n=kind==='loft'?0:bays;
  for(let j=0;j<n;j++){
    const x=w*(j-(bays-1)*.5);
    if(kind==='pours'||(kind==='forge'&&j%2===0)){
      const s=Math.min(1.35,w/13);
      furnace(k,t(x,-.4),a,s,{h:h/s-2});
      fall(k,t(x,12.22),a,.4,-18,2.2,1.45);
      k.box(t(x,9.85),2.11,4.97,.06,.31,F.ember,a);
    }else {
      const u=(j%2?.95:.81);
      stack(k,t(x,1.15),a,h*u,3.43);
      for(const v of sides)stack(k,t(x+v*w*.33,1.15),a,h*u*.69,1.39);
    }
  }
  for(let i=0;i<stacks;i++){
    const q=t((i-(stacks-1)/2)*Math.min(12,(W-8)/stacks),-8.18);
    stack(k,q,a,h*(i%2?.92:.69),2.76,wall);
  }
  if(bays>1)truss(k,t(0,8.31),a,W-1,h*.75,2.56,1.5);
  if(bays>1)for(const v of sides) {
    const q=t(v*bays*w/2,8.31),b=t(v*bays*w/2,-5);
    pier(k,q,a,h*.75+.24,2.71,2.71,true);
    truss(k,lerp(q,b,.5),angle(q,b),len(q,b),h*.75,2.56,1.5);
  }
  k.y=old;
});

export const hook=made('hook',function hook(k,p,a,top,bottom){
  chain(k,p,top,bottom+1,.11,a);
  k.box(p,.85,.89,bottom+.77,.89,F.bronze,a);
  hoop(k,p,bottom,.81,.254,.33,F.iron,a,0,261,19);
});

export function reserve(k,p,a,load='ingots') {
  const t=axis(p,a);
  frame(k,p,a,12,9,1.58,2.61);
  for(const v of sides){
    stock(k,t(v*3.27),a,3.96,load);
    hook(k,t(v*3.27),a,7.82,4.28);
  }
}

// Match the hidden gate, leaving an uninterrupted walkway through it.
export function cache(k,id,load='scrap',w=3.6,depth=4.65) {
  const b=k.c.lay.road(id), a=angle(b.A,b.C),p=at(b.A,a,b.s0-depth);
  for(const s of sides)stock(k,at(p,a,0,s*(b.w+.53+w/2)),a+Math.PI/2,w,load);
}

// Seat the entire tie on one landing. Even if the centre is over a
// level tread, the low corner can otherwise project through the flight.
const tieDepth=3.15;
export function trestleLine(b,f){
  const length=b.s1-b.s0,d=b.s0+length*f;
  for(const [l,r,y,z] of b.parts){
    if(y===z||d<=l-tieDepth/2||d>=r+tieDepth/2)continue;
    const atEnd=d>=(l+r)/2;
    return ((atEnd?r+tieDepth/2:l-tieDepth/2)-b.s0)/length;
  }
  return f;
}

// Iron crossing frames stand on a single, level cross-section. Wider
// stone shoes wrap beneath the deck and carry the posts at the outside.
export function trestle(k,b,f=.5,h=11,pendant=false){
  const a=angle(b.A,b.C),d=b.s0+(b.s1-b.s0)*trestleLine(b,f),p=at(b.A,a,d);
  const y=k.c.lay.ground(...p),t=axis(p,a+Math.PI/2);
  const w=1.46,span=2*b.w+w+.24,old=k.y;
  k.y=y;
  k.box(p,span+w+.33,tieDepth,-1.58,1.22,F.iron,a+Math.PI/2);
  for(const s of sides)k.box(t(s*span/2),w+.22,2.66,-.53,.53,F.bronze,a+Math.PI/2);
  const posts=frame(k,p,a+Math.PI/2,span,h,w,2.28);
  opening(k,b.id,...posts);
  if(pendant)hook(k,p,a+Math.PI/2,h*.88,h*.53);
  k.y=old;
}

export const slotted=made('slotted',function slotted(k,b){
  for(const s of sides){
    const o=s*(b.w-1.32);
    k.run(b,o,.76,F.black,.023);
    light(k,()=>k.run(b,o,.36,F.fire,.034));
  }
});

export const walkway=made('walkway',function walkway(k,b){
  for(const s of sides){
    const o=s*(b.w-1.43);
    k.run(b,o,.66,F.black,.024);
    k.run(b,o,.23,F.bronze,.031);
  }
});
