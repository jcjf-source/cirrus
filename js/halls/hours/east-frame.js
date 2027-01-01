// A bay is measured between the pin centres on its two piers. This way
// both a straight gallery and one following an arc use the same stones.
import {
  H,at,angle,polar,hoop,box2,rad,len,lerp,solid,rod,clock,wheel,weight,motion,numeral,
} from './kit.js';

export const both=[-1,1];
export const axes=(p,a)=>(x,z=0)=>at(p,a,x,z);

// A jamb belongs to its approach, including the short run on the
// landing before the exposed span. Positive inset steps into the room.
export function threshold(k,id,inset,end=false) {
  const b=k.c.lay.road(id), along=angle(b.A,b.C);
  const p=at(b.A,along,end?b.s1+inset:b.s0-inset), a=along+Math.PI/2;
  return {p,a,t:axes(p,a)};
}

export function opening(k,id,left,right) {
  if(!k.fit) return;
  const {lay}=k.c, road=lay.road(id), bearing=angle(road.A,road.C);
  const a=at(road.A,bearing,-lay.P[road.a].bound);
  const b=at(road.C,bearing,lay.P[road.b].bound);
  k.fit.openings.push({what:k.part.id+' / '+id,a,b,left,right});
}

export function course(k,p,a,y,w,d,h=.66) {
  k.box(p,w*.98,d*.98,y,h*.37,H.stone,a,'course');
  k.box(p,w*.99,d*.99,y+h*.365,h*.21,H.brass,a,'string');
  k.box(p,w,d,y+h*.57,h*.43,H.marble,a,'course');
}

// Elliptical archivolt. In a blind opening the inner arris meets the
// shadow panel, in a through opening the arch shows its full depth.
export function arc(k,p,a,y,rx,ry,b,d,c,start=-90,end=90,n=12) {
  const pt=(u,t)=>[(rx-t)*Math.sin(rad(u)),y+(ry-t)*Math.cos(rad(u))];
  for(let i=0;i<n;i++){
    const lo=start+(end-start)*i/n, hi=start+(end-start)*(i+1)/n;
    const A=pt(lo,0),B=pt(hi,0),C=pt(hi,b),D=pt(lo,b);
    k.section(p,a,[A,B,C,D],d,c);
    const [x0,h0]=lerp(A,D,.5),[x1,h1]=lerp(B,C,.5);
    k.record(at(p,a,(x0+x1)/2),Math.hypot(x1-x0,h1-h0)+.03,d,
      (h0+h1-b)/2,b,a,c,'arch',Math.atan2(h1-h0,x1-x0));
  }
}

export function pier(k,p,a,h,w=2,d=w,y=0) {
  const f=axes(p,a);
  k.box(p,w,d,y,w*.28,H.stone,a,'pier');
  k.box(p,w*.89,d*.91,y+w*.275,w*.145,H.white,a);
  k.box(p,w*.75,d*.78,y+w*.41,h-w*.8,H.pale,a);
  for(const s of both) k.box(f(s*w*.299),w*.121,d*.89,y+w*.4,h-w*.73,H.marble,a);
  course(k,p,a,y+h-w*.4,w,d,w*.4);
  if(!y) solid(k,p,w,d,a);
}

export function archTop(k,p,a,span,top,d=1.6,rise=span*.42,w=1.3) {
  const R=(span-w*.66)*.5, y=top-rise-.72;
  const atR=i=>[-R*Math.cos(i*Math.PI/10),y+rise*Math.sin(i*Math.PI/10)];
  for(let i=0;i<10;i++) {
    const A=atR(i),B=atR(i+1);
    k.section(p,a,[A,B,[B[0],top],[A[0],top]],d,H.pale);
  }
  for(const s of both) k.box(at(p,a,s*(span*.5-w*.165)),w*.332,d,y,top-y,H.pale,a);
  arc(k,p,a,y,R+.049,rise+.03,.22,d+.16,H.white,-90,90,10);
  k.section(p,a,[[-.27,top-.91],[.27,top-.91],[.43,top],[-.43,top]],d+.35,H.brass);
  k.record(p,span,d,top-.68,.68,a,H.pale,'arch head');
}

export function arcade(k,pts,h,w=1.7,d=1.95,y=0) {
  const last=pts.length-1;
  pts.forEach((p,i)=>{
    const a=angle(pts[Math.max(0,i-1)],pts[Math.min(i+1,last)]);
    const L=len(p,pts[i<last?i+1:i-1]);
    pier(k,p,a,h-L*.407-.98,w,d,y);
    if(!i)return;
    const q=pts[i-1],mid=lerp(p,q,.5),A=angle(q,p),span=len(q,p);
    archTop(k,mid,A,span,h+y-.46,d*.78,span*.407,w);
    course(k,mid,A,h+y-.47,span+.19,d+.11,.47);
  });
}

// Let sunlight pass below the raised galleries as well as between the
// columns. Their lower piers share the pitch of the upper arcade.
export function viaduct(k,p,a,n,w,d,y,h,b) {
  const t=axes(p,a),pts=row(t(-w/2),t(w/2),n);
  k.box(p,w+2.1,d,y-2.39,1.63,H.stone,a);
  course(k,p,a,y-.8,w+2.2,d+.21,.8);
  k.fit?.decks.push({P:box2(p,w+2.2,d+.21,a),y});
  for(const q of pts) {
    k.box(q,b*1.47,d*.86,y-33,31.13,H.base,a,'pier');
    k.box(q,b*1.82,d*.92,y-5.9,.88,H.pale,a);
    k.box(q,b*1.63,d*.98,y-3.93,1.68,H.stone,a);
  }
  arcade(k,pts,h,b,d*.373,y);
}

export function row(p,q,n) {
  return Array.from({length:n+1},(_,i)=>lerp(p,q,i/n));
}

export function dome(k,p,y,r,a=0) {
  k.drum(p,r,y,.17*r,H.bronze,12,.88*r,a);
  k.drum(p,r*.87,y+.16*r,r*.4,H.copper,12,.75*r,a);
  k.drum(p,r*.75,y+.56*r,r*.29,H.copper,12,.49*r,a);
  k.drum(p,r*.49,y+.85*r,r*.16,H.brass,12,.2*r,a);
  k.drum(p,.17*r,y+r,.64*r,H.gold,8,.016*r,a);
}

export function pinnacle(k,p,y,w=.7,a=0) {
  k.box(p,w,w,y,w*.61,H.white,a);
  k.drum(p,w*.62,y+w*.59,w*1.86,H.brass,6,.045*w,a);
}

// A stopped regulator in a marble case. The lower recess is open in
// front of the weight and the two gilded sleeves run up past the dial.
export function regulator(k,p,a,s=1,{missing=false,works=false,swing=false}={}) {
  const t=axes(p,a),pt=(x,z=0)=>t(x*s,z*s);
  const b=(x,z,w,d,y,h,c)=>k.box(pt(x,z),w*s,d*s,y*s,h*s,c,a);
  b(0,0,6.4,5.4,0,.44,H.stone);
  solid(k,p,6.4*s,5.4*s,a);
  b(0,0,5.86,4.93,.43,.53,H.marble);
  b(0,-.91,5.46,2.79,.92,14,H.stone);
  b(0,.51,3.84,.15,.95,8.68,H.shade);
  for(const i of both) {
    b(i*2.39,1.29,1.01,2.07,.89,14,H.marble);
    b(i*2.39,2.35,.39,.14,1.6,5.35,H.stone);
    b(i*2.39,2.34,1.18,.54,6.86,.31,H.brass);
    pinnacle(k,pt(i*2.47,1.71),15.44*s,.54*s,a);
  }
  const crown=pt(0,1.31);
  archTop(k,crown,a,4.71*s,9.27*s,1.72*s,1.59*s,1.33*s);
  arc(k,pt(0,2.15),a,6.97*s,1.97*s,1.6*s,.13*s,.33*s,H.brass);
  const pin=pt(0,1.43);
  const bob=()=>weight(k,pin,8.56*s,5.35*s,1.07*s,a);
  if(swing) motion(k,pin,8.56*s,a,'swing',1.4,bob,1.35,.128);
  else bob();
  course(k,p,a,9.11*s,6.02*s,5.06*s,.43*s);
  b(0,1.13,4.97,2.04,9.53,5.42,H.slate);
  clock(k,pt(0,2.26),12.25*s,2.22*s,a,missing);
  course(k,p,a,14.83*s,6.22*s,5.21*s,.63*s);
  dome(k,p,15.45*s,2.39*s,a);
  if(works)for(const i of both)wheel(k,pt(2.66*i,-.39),7.69*s,2.85*s,a,18,H.bronze);
}

// Built-up girders, viewed in elevation. A run of diagonal struts
// leaves a row of openings all the way up to the axle bearing.
export function girder(k,p,a,y,w,h,d,n) {
  const pt=axes(p,a);
  for(const b of [y,y+h*.78]) {
    k.box(p,w,d,b,.22*h,H.bronze,a);
    k.box(p,w,d+.13,b+.07*h,.084*h,H.brass,a);
  }
  for(let i=0;i<n;i++) {
    const left=pt(-w*.5+w*i/n),right=pt(-w*.5+w*(i+1)/n);
    rod(k,left,right,y+.19*h,y+.81*h,.11*h,H.brass,d*.67);
    rod(k,left,right,y+.81*h,y+.19*h,.11*h,H.copper,d*.58);
  }
}

export function planet(k,p,r,y=.03,withHours=false,hand=62) {
  for(const [R,w,c] of [[1,.064,H.bronze],[.9,.025,H.brass],[.595,.047,H.stone]])
    hoop(k,p,y+.0045,r*R,r*w,.009,c,0,0,360,r<4?20:28,Math.PI/2);
  if(withHours)for(let i=1;i<=12;i++)numeral(k,polar(p,r*.745,i*30),i,r*.176,rad(i*30),y+.002,H.bronze);
  const v=polar(p,r*.89,hand),u=polar(p,r*.41,hand+180);
  k.bar(u,v,r*.06,y+.008,.007,H.brass);
  k.drum(p,r*.132,y,.017,H.bronze,12);
}

export function hours(k,p,r,size,a=0) {
  for(let i=1;i<=12;i++)numeral(k,polar(p,r,i*30+a),i,size,rad(i*30+a),.032,H.bronze);
}

// The bronze counterpoises and stand read as a single hanging mass
// on the skyline. Put their anchors on the ends of the axle.
export function drop(k,p,y,l,r=.84) {
  k.drum(p,r*.13,y-l,r*.28+l,H.iron,6);
  k.drum(p,r*.38,y-l-2.22*r,2.3*r,H.bronze,10,r*.89);
  k.drum(p,r*.94,y-l-1.76*r,r*1.59,H.brass,10);
  k.drum(p,r*.97,y-l-.34*r,.22*r,H.bronze,10);
}

export function pad(k,p,w,d,a=0) {
  k.box(p,w,d,-.63,.63,H.stone,a,'footing');
  k.box(p,w*.94,d*.95,-1.26,.64,H.base,a,'footing');
}
