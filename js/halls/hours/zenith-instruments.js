// Masonry and instrument mounts shared along the upper minute track.
import { H, at, angle, lerp, polar, rad, solid, hoop, orb, column, arch } from './kit.js';

export function luminous(k,draw) {
  const layer=k.layer;
  k.layer='light';
  draw();
  k.layer=layer;
}

// An arcade with shared imposts. Each bay can carry its own hanging
// instrument. The spandrels fill the space between arch and cornice.
export function arcade(k,p,a,count,span,h,y=0,shaded=false) {
  const spanAll=count*span, r=span*.5, spring=h-r-1, foot=Math.min(.99,r*.2);
  const bays=[];
  for(let i=0;i<=count;i++){
    const x=-spanAll/2+i*span, post=at(p,a,x);
    column(k,post,spring,foot,y,a);
    k.box(post,foot*1.74,foot*1.68,y+spring,r+.3,H.pale,a);
    if(i===count) continue;
    const mid=at(p,a,x+r);
    bays.push(mid);
    for(let j=0;j<12;j++){
      const pt=t=>[r*Math.sin(t),y+spring+r*Math.cos(t)];
      const u=pt(rad(15*j-90)), v=pt(rad(15*j-75));
      k.section(mid,a,[u,v,[v[0],y+h-.87],[u[0],y+h-.87]],foot*1.8,shaded?H.stone:H.pale);
    }
    hoop(k,mid,y+spring,r+.08,.55*foot,2.08*foot,H.marble,a,-90,90,16);
    hoop(k,mid,y+spring,r-.38*foot,.15*foot,2.16*foot,H.base,a,-90,90,16);
    k.section(mid,a,[[-.36,y+h-1.47],[.36,y+h-1.47],[.51,y+h-.84],[-.51,y+h-.84]],foot*2.28,H.white);
    // A flat rear wall is confined to the recess, leaving the jambs exposed.
    if(shaded){
      const q=at(mid,a,0,-foot*1.02);
      k.box(q,span,.32,y,h-.53,H.shade,a);
      if(!y)solid(k,q,span,.32,a);
    }
  }
  for(const [dy,depth,w,c] of [[-.93,1.82,.56,H.stone],[-.49,2.15,.07,H.brass],[-.4,2.25,.4,H.marble]])
    k.box(p,spanAll+depth*foot,depth*foot,y+h+dy,w,c,a);
  return bays;
}

// A deep, framed end pier. Its outline is also the contact footprint.
export function pier(k,p,a,w,d,h,y=0,tone=H.marble) {
  k.box(p,w,d,y,.59,H.base,a);
  k.box(p,w*.92,d*.92,y+.59,.36,tone,a);
  k.box(p,w*.79,d*.79,y+.95,h-1.97,H.stone,a);
  for(const i of [-1,1])for(const j of [-1,1]){
    const q=at(p,a,i*.365*w,j*.365*d);
    k.box(q,w*.16,d*.16,y+.92,h-1.91,tone,a);
    k.box(q,w*.19,d*.19,y+h-1.47,.5,H.pale,a);
  }
  k.box(p,w*.95,d*.95,y+h-1.02,.25,H.brass,a);
  k.box(p,w,d,y+h-.77,.77,tone,a);
  if(!y)solid(k,p,w,d,a);
}

// Turned and fluted base for the portable instruments as well as the
// three witnesses. For the latter, the plan already has the exact foot.
export function mount(k,p,r,h,a=0,blocked=false) {
  if(!blocked)k.stop(Array.from({length:16},(_,i)=>polar(p,r,22.5*i)));
  for(const [lo,hi,b,t,c] of [
    [0,.12,1,1,H.stone],[.12,.2,.9,.87,H.marble],[.2,.27,.74,.74,H.bronze],
    [.27,.63,.68,.38,H.brass],[.63,.68,.45,.45,H.gold],[.68,.9,.32,.32,H.bronze],
    [.9,1,.4,.53,H.brass],
  ])k.drum(p,r*b,h*lo,h*(hi-lo),c,16,r*t,a);
  for(let i=0;i<8;i++){
    const ang=a+rad(i*45);
    k.section(p,ang,[[.59*r,.27*h],[.74*r,.27*h],[.42*r,.63*h],[.32*r,.63*h]],.12*r,H.gold);
  }
}

// Inlaid compass points. Only a few millimetres above the dial, including
// the hands, so that telegraphs and actors retain the flat play surface.
export function compass(k,p,r,n=8,y=.029,color=H.brass) {
  for(let i=0;i<n;i++){
    const a=i*360/n, q=polar(p,r*.33,a), t=polar(p,r*.95,a), w=r*(i%2?.018:.026);
    for(const s of [-1,1]) k.slab([q,t,at(q,rad(a),s*w)],y,.007,s===1?color:H.bronze);
  }
  for(const [size,w] of [[1,.012],[.34,.017],[.19,.012]])k.ring(p,r*size,r*w,y,.008,color,0,360,48);
}

// Establish a single local frame from the compiled crossing. Positive
// local Z points back into the room. The stone threshold sits a few
// metres inside the clipped platform edge, even on a diagonal stair.
export function threshold(k,id,inset) {
  const route=k.c.lay.road(id), a=angle(route.A,route.C)+Math.PI/2;
  return {route,p:at(route.A,a,0,inset-route.s0),a};
}

// The last gate frames the exit marker along the radius from the room
// centre. The platform extends a little beyond the playable exit.
export function terminal(k,offset) {
  const e=k.c.lay.plan.items.find(i=>i.type==='exit');
  const A=[k.part.x,k.part.z],C=[e.x,e.y],a=angle(A,C)+Math.PI/2;
  return {route:{id:e.id,A,C},p:at(C,a,0,-offset),a};
}

export function opening(k,route,p,a,span) {
  if(!k.fit)return;
  const {id,A,C}=route, heading=angle(A,C);
  // Extend the original centreline across the landing independently
  // of the measured jambs. The route sockets may end inside the gate.
  k.fit.openings.push({what:id,a:at(A,heading,-20),b:at(C,heading,20),
    left:at(p,a,-span/2),right:at(p,a,span/2)});
}

export function gateway(k,{route,p,a},span,h,d,w) {
  arch(k,p,span,h,d,a,0,w);
  opening(k,route,p,a,span);
}

export function station(b,t) {
  const s=b.s0+(b.s1-b.s0)*t, [l,r,h,j]=b.parts.find(([u,v])=>s>=u-.01&&s<=v+.01);
  return {p:lerp(b.A,b.C,s/b.L),a:angle(b.A,b.C)+Math.PI/2,y:h+(j-h)*(s-l)/(r-l)};
}

// Free of the deck edge. Built into the cheek of the crossing; its
// supports can drop below the platform without narrowing the road.
export function stanchion(k,p,a,y,w,d=w) {
  k.footing(p,w,d,6,a);
  if(y>0)k.box(p,w,d,0,y,H.base,a);
  k.box(p,w*1.14,d*1.14,y-.44,.44,H.stone,a);
  k.box(p,w*.77,d*.77,-8.5,2.53,H.stone,a);
}

export function crown(k,b,t,sign) {
  const {p,a,y}=station(b,t),r=b.w+1.16;
  opening(k,b,p,a,2*r);
  for(const s of [-1,1]){
    const q=at(p,a,r*s);
    stanchion(k,q,a,y,1.92);
    k.drum(q,.84,y,.43,H.stone,8);
    k.drum(q,.63,y+.43,1.7,H.pale,8,.45);
    k.drum(q,.43,y+2.13,.36,H.bronze,8);
    k.drum(q,.24,y+2.49,4.23,H.brass,8,.14);
    k.drum(q,.27,y+6.72,1.11,H.gold,8,.01);
    orb(k,q,y+6.68,.34,a,H.brass);
  }
  for(const [R,w,c] of [[r+.06,.31,H.brass],[r-.57,.12,H.bronze]])
    hoop(k,p,y+4.98,R,w,.38,c,a,-90,90,24);
  for(let i=-8;i<=8;i++){
    const ang=rad(i*10), v=(l,w)=>[l*Math.sin(ang)+w,y+4.98+l*Math.cos(ang)];
    k.section(p,a,[v(r-.64,-.08),v(r-.64,.08),v(r,.08),v(r,-.08)],.13,H.gold);
  }
  const cy=y+4.98+r;
  hoop(k,p,cy,1.55,.22,.6,H.bronze,a);
  if(sign)sign(k,p,cy,a);
  else orb(k,p,cy,.76,a,H.gold);
}
