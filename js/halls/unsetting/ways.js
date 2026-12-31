import {C,E,sides,at,angle,polar,box2,hoop,lit,
  plinth,spear,column,cauldron,aureole,chain} from './sun.js';

export function shot(x,z,direction,yaw,pitch,radius,height=6,dx=0,dz=0,fov=53,tilt=8) {
  return p=>[[x,z,direction,tilt,Math.min(11,.74*p.r)],
    [yaw,pitch,[p.x+dx,p.y+height,p.z+dz],radius,fov]];
}

export function threshold(k,id,inset) {
  const b=k.c.lay.road(id),a=angle(b.A,b.C),start=k.c.lay.P[b.a]===k.part;
  return {p:at(b.A,a,start?b.s0-inset:b.s1+inset),a:a+E,b};
}
export function exit(k,step=4) {
  const q=k.c.lay.plan.items.find(t=>t.type==='exit');
  const A=[k.part.x,k.part.z],B=[q.x,q.y],a=angle(A,B);
  return {p:at(B,a,step),a:a+E,b:{A,C:B,id:q.id}};
}
export function jambs(k,{p,a,b},span) {
  const d=angle(b.A,b.C),left=at(p,a,-span/2),right=at(p,a,span/2);
  k.fit?.openings.push({what:b.id,a:at(b.A,d,-24),b:at(b.C,d,24),left,right});
  return [left,right];
}
export function rib(k,p,a,y,span,w,broken=0,c=C.pale) {
  const r=(span+w)/2;
  const arcs=broken?[[-90,-broken],[broken,90]]:[[-90,90]];
  for(const [l,u] of arcs) {
    const n=Math.ceil((u-l)/7.5);
    for(const [v,t,d,m] of [[0,1,1.13,c],[.04,.133,1.25,C.brass],[.72,.21,1.22,C.cream]])
      hoop(k,p,y,r-v*w,w*t,w*d,m,a,l,u,n);
    const key=broken?[l<0?u-3:l+3]:[-78,-45,0,45,78];
    for(const t of key)hoop(k,p,y,r+.096*w,1.25*w,w*1.35,C.bronze,a,t-3,t+3,3);
  }
}
export function gate(k,bay,span=15,height=16,w=2.51,breakAt=0,c=C.pale) {
  const {p,a}=bay,post=height-(span+w)/2;
  for(const q of jambs(k,bay,span)) {
    column(k,q,post,1.39*w,a,false,0,c);
    spear(k,q,w*1.98,1.05*w,a,post,c===C.pale?C.coal:C.ash);
  }
  rib(k,p,a,post,span,w,breakAt,c);
  if(!breakAt)aureole(k,p,height-w*.46,w*.93,a,0,1.69*w,true);
  const s=span/2-w;
  for(const dz of [-.76,.76])k.bar(at(p,a,-s,dz),at(p,a,s,dz),.18,.021,.011,C.brass);
}
export function stars(k,p,r,n=12,c=C.pale,a=0,ink=C.bronze) {
  const point=(u,t)=>polar(p,u*r,t+a);
  for(const [v,w,y,m] of [[1,.019,.009,ink],[.952,.013,.009,C.brass],
    [.838,.04,.012,ink],[.731,.18,.013,c],[.335,.049,.017,C.brass],[.25,.144,.018,ink]])
    k.ring(p,v*r,w*r,y,.005,m,a,a+360,n*4);
  const d=360/n;
  for(let j=0;j<n;j++) {
    const t=j*d,h=j%2?.716:.941;
    for(const s of sides)k.slab([point(.279,t-.39*d*s),point(h,t),point(.29,t)],
      .023,.007,s>0?ink:C.brass);
    k.slab([point(.338,t-d*.23),point(h*.904,t),point(.338,t+d*.23)],.031,.005,c);
    k.slab([point(.752,t+d*.48),point(.86,t+d*.36),point(.89,t+d*.48),point(.86,t+d*.6)],
      .026,.004,C.gold);
  }
  k.drum(p,.174*r,.021,.016,C.gold,24);
  k.drum(p,.117*r,.037,.006,c,24);
}
// Radiating cracks fork rather than crossing. A narrow line of fire
// follows the centre of each dark joint in the paving.
export function crack(k,p,r,n=5,from=.18,offset=0) {
  for(let j=0;j<n;j++){
    const t=360*j/n+offset,d=Math.min(39,160/n);
    let l=polar(p,r*from,t);
    for(let i=1;i<=7;i++){
      const q=polar(p,r*(from+(1-from)*i/7),t+d*(.13*Math.sin(j+1.82*i)+.48*Math.cos(3.61*j)));
      const v=r*.0063*(1.15+.36*Math.sin(i*4+j));
      k.bar(l,q,v*2.78,.037,.004,C.coal);
      lit(k,()=>k.bar(l,q,v,.041,.006,i%3?C.fire:C.light));
      if(i===3||i===5) {
        const u=polar(q,.17*r,t+d*.88);
        k.bar(q,u,v*2,.037,.004,C.iron);
        lit(k,()=>k.bar(q,u,v*.56,.041,.005,C.fire));
      }
      l=q;
    }
  }
}
export function base(k,p,w,d,a,y) {
  k.box(p,w,d,y-9,9,C.rock,a,'footing');
  k.fit?.decks.push({P:box2(p,w,d,a),y:k.y+y});
  k.slab(box2(p,w*.51,d*.52,a),y-18,9,C.ash,box2(p,w,d,a));
  k.box(p,w*1.08,d*1.05,y-1.27,.42,C.bronze,a);
  k.box(p,w*1.12,d*1.09,y-.85,.85,C.cream,a);
}
// Side bay pinned to a level section rather than to a moving tread.
// Keep the whole base outside forks, including the inside of oblique Ys.
function pair(k,b,f,kind) {
  const t=b.s0+(b.s1-b.s0)*f,a=angle(b.A,b.C)+E;
  const stops=b.parts.filter(([l,r,y,z])=>y===z&&r-l>4)
    .map(([l,r,y])=>[Math.max(l+2,Math.min(t,r-2)),y]).sort(([u],[v])=>Math.abs(u-t)-Math.abs(v-t));
  if(!stops.length||Math.abs(stops[0][0]-t)>9)return;
  const [v,y]=stops[0],p=at(b.A,a,0,-v),span=b.w*2+2.6;
  const ends=sides.map(s=>at(p,a,s*span/2));
  if(ends.some(q=>[q,...box2(q,2.4,2.4,a)].some(x=>k.c.lay.shapeOf(...x))))return;
  jambs(k,{p,a,b},span);
  for(const q of ends) {
    base(k,q,2.66,2.68,a,y);
    if(kind==='f')cauldron(k,q,a,.92,y);
    if(kind==='o')spear(k,q,8.54,2.39,a,y);
    if(kind==='s')column(k,q,8.6,2.54,a,false,y);
    if(kind==='p')column(k,q,3.46,2.29,a,true,y);
    if(kind==='c')plinth(k,q,2.36,2.36,4.85,a,y,C.iron);
  }
  if(kind==='s')rib(k,p,a,y+8.6,span,1.81);
  if(kind==='c')for(const s of sides) {
    const u=at(p,a,s*span/2),q=at(u,a,s*13.71);
    chain(k,u,q,y+3.49,y-8,4.84,1.19);
    k.box(q,2.52,2.52,y-11,3.76,C.ash,a,'adrift');
  }
}
export function passages(n,profile,plain=false) {
  return Object.fromEntries(Array.from(profile,(type,i)=>['p-u'+n+'-'+(i+1),(k,b)=>{
    const d=b.s1-b.s0,steps=Math.max(1,Math.round(d/26));
    for(const s of sides)k.run(b,s*(b.w-1.64),plain?.105:.238,plain?C.ash:C.bronze,.039);
    if(b.way==='main')k.run(b,0,.24,plain?C.cream:C.gold,.041);
    for(let j=0;j<steps;j++){
      if(type!=='-')pair(k,b,(j+.5)/steps,j%2&&steps>2?'f':type);
    }
  }]));
}

export function rock(k,p,w,y,a=0) {
  k.slab(box2(p,w*.35,w*.42,a),y-2.4*w,w*1.5,C.rock,box2(p,w*.88,w*.9,a));
  k.box(p,w,w,y-.9*w,.9*w,C.ash,a,'footing');
  k.box(p,1.06*w,1.06*w,y-.151*w,.107*w,C.stone,a);
  k.box(p,1.095*w,1.095*w,y-.044*w,.044*w,C.cream,a);
  k.fit?.decks.push({P:box2(p,w,w,a),y});
}
export function ruin(k,p,a,h=35,span=26,y=0,broken=24) {
  const w=.28*span;
  for(const s of sides){
    const q=at(p,a,s*span/2);
    rock(k,q,w*1.35,y,a);
    column(k,q,h,w,a,false,y);
    spear(k,q,w*2.17,w*.72,a,y+h);
  }
  rib(k,p,a,h+y,span,w*.67,broken);
}
// Outer sky ring. Two shoulder sockets take the weight of the inner
// track. The bottom sector sits in a bronze saddle on a distant rock.
export function great(k,p,y,r,a=0,gap=42) {
  const bottom=y-r;
  rock(k,p,.79*r,bottom,a);
  k.drum(p,.31*r,bottom,.094*r,C.bronze,16,.24*r);
  aureole(k,p,y,r,a,gap);
  const g=gap/2;
  hoop(k,p,y,r*.65,.042*r,.11*r,C.cream,a,g,360-g,64);
  hoop(k,p,y,r*.634,.021*r,.12*r,C.gold,a,g,360-g,64);
  for(let i=60;i<340;i+=60)
    hoop(k,p,y,r*.83,.214*r,.094*r,C.brass,a,i-1.34,i+1.34,3);
}
