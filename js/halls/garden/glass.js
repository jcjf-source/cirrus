// Bronze ribs spring from the same pier centres as the vertical lights.
// Separate the sheets from their frames so holes really look through.
import { at,angle,lerp,len,polar,rad,rod,hoop } from '../hours/kit.js';
import { roadFrame } from '../hours/west-arcades.js';
import { C,S,vec,pane,plinth,sprays,lantern } from './flora.js';

export function pier(k,p,h,w,a=0,y=0) {
  const f=Math.min(.2*h,w*1.25);
  plinth(k,p,w,w,f,a,C.stone,y);
  k.box(p,w*.69,w*.69,y+f,h-f*1.58,C.lime,a,'pier');
  k.box(p,w*.79,w*.79,y+f,.14*f,C.bronze,a);
  for(const s of S)k.box(at(p,a,s*w*.312),w*.116,w*.48,y+f,h-f*1.48,C.bronze,a);
  k.box(p,w*.81,w*.81,y+h-f*.58,f*.27,C.bronze,a);
  k.box(p,w,w,y+h-f*.31,f*.31,C.chalk,a);
}

export function arch(k,p,a,span,h,w=1.6,y=0,vine=false) {
  const r=span/2,s=h-r-.23*w;
  for(const i of S)pier(k,at(p,a,i*r),s,w,a,y);
  hoop(k,p,y+s,r+.27*w,.57*w,.74*w,C.iron,a,-90,90,18);
  hoop(k,p,y+s,r+.3*w,.137*w,.81*w,C.brass,a,-90,90,18);
  hoop(k,p,y+s,r-.24*w,.146*w,.83*w,C.bronze,a,-90,90,18);
  k.box(p,.61*w,.98*w,y+h-.55*w,.79*w,C.bronze,a);
  if(vine) {
    for(const s of S) for(const t of [.36,.91])sprays(k,at(p,a,s*r*Math.sin(t)),y+h-r*(1-Math.cos(t)),
      r*(.47+.19*t),a,vine===true?C.lilac:vine);
  }
}

// A ceremonial opening faces the actual last stretch of the walk.
// The landing and the exit ring fix that bearing, including on the
// three diagonal departures. On the split both arms have their own axis.
export function opening(k,start,p,span,h,w,vine=false) {
  const a=angle(start,p)+Math.PI/2;
  arch(k,p,a,span,h,w,0,vine);
  k.fit?.openings.push({what:k.part.id+' opening',a:start,b:p,
    left:at(p,a,-span/2),right:at(p,a,span/2)});
  return a;
}

export function departure(k,after,span,h,w,vine=false) {
  const lay=k.c.lay;
  const {C:start}=lay.B.find(b=>lay.P[b.b]===k.part);
  const ring=lay.plan.items.find(q=>q.parent===k.part.id&&q.type==='exit');
  const exit=[ring.x,ring.y];
  return opening(k,start,at(exit,angle(start,exit),after),span,h,w,vine);
}

// A run of glazing along one edge. There is no navigable opening
// between its panes. Single uninterrupted collision at its sill.
export function screen(k,p,a,l,h,n,col=C.ice,broken=false,y=0) {
  const w=Math.min(1.61,l/n*.19),r=l/n/2;
  plinth(k,p,l+w,w*1.21,w*.77,a,C.stone,y);
  for(let j=0;j<=n;j++){
    const x=at(p,a,j*l/n-l/2);
    k.box(x,w*.41,w*.61,y+w*.76,h-w*.76,C.iron,a);
    k.box(x,w*.18,w*.84,y+w*.76,h-w*.76,C.brass,a);
    if(j===n)continue;
    const q=at(x,a,r);
    hoop(k,q,y+h-r,r,w*.24,w*.64,C.bronze,a,-90,90,12);
    for(const t of S) {
      const u=at(q,a,t*r*.5);
      hoop(k,u,y+h-r,r*.5,w*.104,w*.31,C.copper,a,-90,90,10);
      if(!broken||(j+t)%3) pane(k,[vec(at(q,a,t*r),y+w*.77),vec(q,y+w*.77),vec(q,y+h-r),
        vec(u,y+h-r*.55),vec(at(q,a,t*r),y+h-r)],col);
    }
    k.box(q,w*.19,w*.31,y+w*.76,h-r-w*.76,C.bronze,a);
    if(!broken||j%2)hoop(k,q,y+h-r*.437,.306*r,.08*r,.263*w,C.bronze,a,0,360,12);
  }
  k.box(p,l+w*.66,w*.71,y+h-.1,w*.36,C.bronze,a);
}
function rib(k,p,a,r,h,w,col,lo=-90,hi=90,n=16) {
  hoop(k,p,h,r+w*.48,w,w*1.27,col,a,lo,hi,n);
  hoop(k,p,h,r+w*.023,.266*w,w*1.4,C.brass,a,lo,hi,n);
}

// A barrel of glass, whole or broken. A missing roof bay always has
// two torn edges and ribs still bearing on the masonry below.
export function barrel(k,p,a,span,d,h,n,col=C.ice,crack=0,y=0,w=1.65,festoon=false) {
  const r=span/2,s=h-r,b=y+s,pt=(j,x=0)=>at(p,a,x,d*(j/n-.5));
  const ring=(j,t)=>[pt(j,r*Math.sin(t)),b+r*Math.cos(t)];
  for(let j=0;j<=n;j++){
    const q=pt(j),cut=crack&&j>=crack;
    for(const e of S) {
      const u=pt(j,e*r);
      pier(k,u,s,w,a,y);
      if(j===n)continue;
      const v=pt(j+1,e*r),m=lerp(u,v,.5),R=d/n/2;
      k.bar(u,v,.63*w,b-.77*w,w*.84,C.iron);
      k.bar(u,v,.83*w,b-.24*w,w*.216,C.brass);
      if(s>R+w*1.1) hoop(k,m,b-R-.63*w,R,.236*w,w*.45,C.bronze,a+Math.PI/2,-90,90,12);
      if(k.layer==='surrounds'&&!crack) {
        pane(k,[vec(u,y),vec(u,b),vec(v,b),vec(v,y)],col);
      }
      if(festoon&&(j+e)%2) sprays(k,m,b-w*.41,s*.52,a+Math.PI/2,col===C.honey?C.cream:C.lilac);
    }
    if(cut)for(const e of S) rib(k,q,a,r,b,.32*w,C.iron,e*90,e*(j%2?39:28),7);
    else rib(k,q,a,r,b,.32*w,C.iron);
    if(j===n)continue;
    for(let i=0;i<=10;i++){
      const t=(i-5)*Math.PI/10,[u,Y]=ring(j,t),[v]=ring(j+1,t);
      if(crack&&j+1>=crack&&i>1&&i<9)continue;
      k.bar(u,v,i%5?.127:.33,Y-.107,.214,i%5?C.bronze:C.iron);
      if(i===10||crack&&j+1>=crack&&i>0&&i<9)continue;
      const [l,H]=ring(j,t+Math.PI/10),[o]=ring(j+1,t+Math.PI/10);
      pane(k,[vec(u,Y),vec(v,Y),vec(o,H),vec(l,H)],col);
    }
  }
}

export function dome(k,p,r,s,n,col=C.ice,{omit=[],crack=[],y=0,w=2.2,tall=1,eye=.23}={}) {
  const b=y+s,bays=360/n,small=k.layer==='surrounds',m=small?5:8;
  const peak=b+r*tall*Math.sqrt(1-eye*eye);
  const pt=(j,l)=>polar(p,r*l,j*bays);
  for(let j=0;j<n;j++) {
    const t=j*bays,a=rad(t),q=pt(j,1),v=pt(j+1,1),R=len(q,v)/2;
    if(!omit.includes(j))pier(k,q,s,w,a,y);
    k.bar(q,v,.9*w,b-.57*w,.64*w,C.lime);
    k.bar(q,v,1.04*w,b-.17*w,.21*w,C.bronze);
    if(!omit.includes(j)&&!omit.includes((j+1)%n)&&s>R+w)
      hoop(k,lerp(q,v,.5),b-R-.46*w,R,.35*w,.74*w,C.bronze,angle(q,v),-90,90,10);
    const f=i=>Math.acos(eye)*i/m;
    const hi=i=>b+r*tall*Math.sin(f(i)),u=(j,i)=>pt(j,Math.cos(f(i)));
    const cut=crack.includes(j);
    for(let i=0;i<(cut?Math.ceil(m*.47):m);i++) {
      const l=u(j,i),e=u(j,i+1),h=hi(i),H=hi(i+1),v=u(j+1,i);
      rod(k,l,e,h,H,.266*w,C.iron,.363*w);
      if(!small)rod(k,l,e,h,H,.092*w,C.brass,.391*w);
      if(i&&(!crack.includes((j+1)%n)||i<Math.ceil(m*.47)))k.bar(l,v,.123*w,h-.084*w,.174*w,C.bronze);
      if(!cut&&!crack.includes((j+1)%n)&&!small)pane(k,[vec(l,h),vec(e,H),vec(u(j+1,i+1),H),vec(v,h)],col);
    }
  }
  k.ring(p,r*eye+.25*w,.53*w,peak-.19*w,.444*w,C.iron,0,360,n);
  k.ring(p,r*eye+.29*w,.13*w,peak+.193*w,.139*w,C.brass,0,360,n);
}

// Lightweight brackets carry a trellis out beyond the carved coping.
// Its glazing never reduces the usable width of the route.
export function passage(k,b,col=C.ice,{count,crack=0,h=12,flowers=false}={}) {
  const {a,L,pt,y}=roadFrame(b),inset=Math.min(11,L*.31),d=L-inset*2,n=count??Math.max(1,Math.round(d/11));
  if(d<5||b.parts.some(v=>v[2]!==v[3]))return;
  const r=b.w+.79,w=1.39;
  for(let j=0;j<=n;j++) {
    const u=inset+j*d/n;
    k.fit?.openings.push({what:b.id+' trellis '+j,a:b.A,b:b.C,left:pt(u,-r),right:pt(u,r)});
    for(const s of S){
      k.box(pt(u,s*(b.w-.04)),w*1.12,3.17,y-.68,.68,C.lime,a);
      k.box(pt(u,s*(b.w-.04)),w*1.26,3.19,y-.83,.18,C.bronze,a);
    }
  }
  barrel(k,pt(L/2),a-Math.PI/2,2*r,d,h,n,col,crack,y,w,flowers);
  track(k,b,col);
}

export function track(k,b,c=C.bronze,d=1.56) {
  for(const s of S) {
    k.run(b,s*(b.w-d),.25,C.copper);
    k.run(b,s*(b.w-d-.36),.098,c);
  }
}
export function lamps(k,b,col=C.amber,n=2) {
  const {a,L,pt,y,h}=roadFrame(b);
  if(y!==h)return;
  for(let i=0;i<n;i++) {
    const inset=Math.min(12,L*.3),u=n===1?L/2:inset+i*(L-2*inset)/(n-1);
    for(const s of S) {
      const q=pt(u,s*(b.w+.24));
      k.box(q,1.25,1.55,y-.5,.57,C.lime,a);
      k.box(q,.63,.71,y,1.41,C.iron,a);
      k.box(q,.77,.78,y+1.38,.23,C.bronze,a);
      lantern(k,q,y+1.61,1.48,col,a);
    }
  }
}

export function veil(k,b,c=C.lilac) {
  const {a,pt,y}=roadFrame(b);
  const d=k.c.lay.plan.items.find(q=>q.type==='door'),p=[d.x,d.y];
  for(const s of S) {
    const q=at(p,a,0,s*b.w*.75);
    sprays(k,q,y+4.74,2.02,a+Math.PI/2,c);
  }
}
