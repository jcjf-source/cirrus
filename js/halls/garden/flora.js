// The two glass paths share the same cut stone, root sections and lilies.
// Local botanical sections are [along, height, across, radius], in metres.
import { at,angle,len,lerp,polar,rad,solid,rod } from '../hours/kit.js';
import { leaf as blade } from './made/leaves.js';
import { lily as waterlily, cutting, basin } from './made/blooms.js';
import { sprays as wisteria } from './made/plants.js';
import { root as bough, tree as orchard } from './made/trees.js';

export const S=[-1,1];
export const C={
  deep:0x172732,pool:0x294553,ink:0x25363e,slate:0x455150,base:0x7a8077,stone:0xa7a28e,
  lime:0xd7cead,chalk:0xffebc8,bark:0xe6dfcd,white:0xfff8e7,shadow:0xb7ac9e,
  iron:0x524639,copper:0x926038,bronze:0xba8546,brass:0xe6b863,gold:0xffce5e,
  glass:0x82c8c5,ice:0xb2d4e9,honey:0xffb950,amber:0xffd581,cream:0xffefbc,
  lilac:0xb096eb,violet:0x8565ba,plum:0x5a527a,pearl:0xf4e6ff,
  jade:0x34594e,leaf:0x547f59,sage:0x85aa7a,sea:0x4f7d7e,
};
export const origin=k=>[k.part.x,k.part.z];
export function layer(k,name,fn) {
  const old=k.layer;
  k.layer=name;
  try {fn();} finally {k.layer=old;}
}
export const glow=(k,draw)=>k.layer==='surrounds'?draw():layer(k,'light',draw);
export const vec=(p,y)=>[p[0],y,p[1]];

// One thin sheet with a front and back, including when a pane is viewed
// from below. Avoids coplanar pairs of solid glass boxes.
export function sheet(k,Q,col) {
  const P=Q.map(([x,y,z])=>[x,k.y+y,z]);
  if(k.finished) {
    const coat=k.coat(col);
    k.polygon(P,coat);
    if(!['glass','glazing','bloom','leaf','cloth','glow'].includes(coat[0])) k.polygon(P.reverse(),coat);
    return;
  }
  k.batch.face(P,col);
  k.batch.face(P.reverse(),col);
}
export function pane(k,Q,col) {
  layer(k,'steam',()=>sheet(k,Q,col));
}
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const norm=v=>{const L=Math.hypot(...v);return v.map(t=>t/L);};

// Transport the section from one bend to the next. No caps at internal
// joints, even on the interwoven taproots.
export function root(k,p,a,points,col=C.bark,n=7) {
  if(k.finished)return bough(k,p,a,points,col,n);
  const path=points.map(([x,y,z])=>vec(at(p,a,x,z),y+k.y));
  let previous,u;
  for(let j=0;j<path.length;j++){
    const q=path[j],pr=path[j-1]??q,next=path[j+1]??q;
    const t=norm(next.map((v,i)=>v-pr[i]));
    if(!u||Math.abs(u[0]*t[0]+u[1]*t[1]+u[2]*t[2])>.98)
      u=Math.abs(t[0])<.81?[1,0,0]:[0,0,1];
    const v=norm(cross(t,u));u=cross(v,t);
    const R=points[j][3],end=Array.from({length:n},(_,i)=>{
      const r=2*Math.PI*i/n;
      return q.map((z,m)=>z+R*(u[m]*Math.cos(r)+v[m]*Math.sin(r)));
    });
    if(!previous) k.batch.face(end.slice().reverse(),col);
    else {
      for(let i=0;i<n;i++) {
        const l=(i+1)%n;
        k.batch.face([previous[i],previous[l],end[l],end[i]],col,i%3?.94:1);
      }
      if(k.fit) {
        const b=[pr[0],pr[2]],e=[q[0],q[2]],r=Math.max(R,points[j-1][3]),d=len(b,e);
        k.record(lerp(b,e,.5),Math.hypot(d,q[1]-pr[1]),2*r,(q[1]+pr[1])/2-k.y-r,
          2*r,angle(b,e),col,'bough',Math.atan2(q[1]-pr[1],d));
      }
    }
    previous=end;
  }
  k.batch.face(previous,col);
}

export function plinth(k,p,w,d,h,a=0,c=C.lime,y=0) {
  if(k.finished)return k.made.base(k,p,w,d,h,a,c,y);
  k.box(p,w,d,y,.23*h,C.base,a);
  k.box(p,w*.93,d*.93,y+.23*h,.62*h,c,a);
  k.box(p,w*.967,d*.967,y+.85*h,.055*h,C.bronze,a);
  k.box(p,w*.99,d*.99,y+.905*h,.095*h,C.chalk,a);
  if(!y)solid(k,p,w,d,a);
}

// A folded blade with a midrib. The two faces take light independently.
export function leaf(k,p,a,y,l,w,h,c,c2=c) {
  if(k.finished)return blade(k,p,a,y,l,w,h,c,c2,c===C.gold?'metal':'leaf');
  const pt=(u,t,v=0)=>vec(at(p,a,u*l,v*w),y+t*h);
  const foot=pt(0,0),tip=pt(1,1),ridge=pt(.56,.58);
  for(const s of S) {
    const edge=pt(.42,.18,.49*s),shoulder=pt(.77,.51,.34*s);
    sheet(k,[foot,ridge,edge],c2);
    sheet(k,[edge,ridge,shoulder],c);
    sheet(k,[ridge,tip,shoulder],c);
  }
}
export function lily(k,p,y,r,c=C.pearl,n=7,phase=0) {
  if(k.finished)return waterlily(k,p,y,r,c,n,phase);
  const b=c===C.lilac?C.violet:c===C.gold?C.copper:c===C.honey?C.brass:C.lilac;
  for(let j=0;j<n;j++) {
    const a=j*2*Math.PI/n+phase;
    leaf(k,p,a,y,r,r*.69,r*.49,c,b);
    if(r>.72) leaf(k,p,a+Math.PI/n,y+.02,r*.69,r*.51,r*.79,c,c);
  }
  glow(k,()=>k.drum(p,r*.197,y,r*.39,C.amber,7,r*.142));
}
export function cut(k,p,y,r,c=C.pearl,a=0) {
  if(k.finished)return cutting(k,p,y,r,c,a);
  for(let j=0;j<7;j++){
    const t=a+j*2*Math.PI/7;
    leaf(k,p,t,y,.91*r,.54*r,r*(j%2?.65:1.06),j%2?C.sage:C.leaf,C.jade);
  }
  const q=at(p,a,r*.21);
  rod(k,p,q,y,y+r*1.05,.12*r,C.jade);
  lily(k,q,y+r*1.05,r*.78,c);
}

// Stone rim, water and pads. The rim and the vessel occupy a single
// square foot. Only the pads float.
export function bowl(k,p,r,c=C.pearl,h=1.23,a=0,y=0) {
  plinth(k,p,r*2,r*2,.33*h,a,C.stone,y);
  if(k.finished)return basin(k,p,r,c,h,a,y);
  k.drum(p,.75*r,y+.33*h,.47*h,C.lime,16,.96*r,a);
  k.drum(p,.97*r,y+.80*h,.1*h,C.bronze,16,.99*r,a);
  k.drum(p,r,y+.90*h,.073*h,C.chalk,16,r,a);
  k.ring(p,r,.11*r,y+.97*h,.105*h,C.chalk,0,360,32);
  layer(k,'water',()=>k.drum(p,.89*r,y+.965*h,.03*h,C.deep,32));
  for(let j=0;j<5;j++){
    const t=a+rad(72*j),v=at(p,t,r*.57);
    k.drum(v,r*.185,y+h-.01,.046,j%2?C.leaf:C.jade,8);
    if(j===2)lily(k,v,y+h+.032,r*.22,C.cream,5);
  }
  lily(k,p,y+h-.02,r*.57,c);
}

export function sprays(k,p,y,l,a=0,c=C.lilac) {
  if(k.finished)return wisteria(k,p,y,l,a,c,c===C.leaf);
  for(let i=-2;i<=2;i++) {
    const r=l*(.78+.19*Math.cos(i*2.12)),q=at(p,a,l*.176*i),u=at(q,a+.37,l*.075);
    rod(k,p,q,y,y-l*.12,l*.061,C.jade);
    rod(k,q,u,y-l*.12,y-r*.70,l*.034,C.leaf);
    k.drum(q,l*.108,y-l*.39,l*.29,C.leaf,5,l*.061);
    k.drum(u,l*.024,y-r,r-l*.315,c,6,l*.123);
  }
}

// Twist upward from a bounded rootstock. The upper scaffold starts
// above head height, where the crown can reach out over an aisle.
export function tree(k,p,h=18,a=0,w=7,season=C.lilac,y=0) {
  const h0=w*.146;
  plinth(k,p,w,w,h0,a,C.base,y);
  if(k.finished)return orchard(k,p,h,a,w,season,y);
  const trunk=pts=>pts.map(([x,t,z,r])=>[x*w,y+h0+(h-h0)*t,z*w,r*w]);
  root(k,p,a,trunk([[0,0,0,.31],[-.056,.19,.026,.24],[.107,.33,-.03,.22],
    [.06,.48,-.085,.182],[-.088,.58,0,.164],[.05,.73,.098,.121],[.4,.91,.116,.066],[.16,1,.187,.021]]),C.bark,9);
  if(k.layer!=='surrounds')for(let i=0;i<5;i++) {
    const t=i*2*Math.PI/5,x=Math.cos(t),z=Math.sin(t);
    root(k,p,a,trunk([[.39*x,0,.39*z,.082],[.26*x,.1,.24*z,.099],
      [.16*Math.cos(t+.96),.24,.17*Math.sin(t+.96),.079],
      [.1+.131*Math.cos(t+1.4),.36,.13*Math.sin(t+1.4)-.056,.047],[.046,.51,-.03,.019]]),
      i%2?C.shadow:C.white,5);
  }
  const b=h*.49;
  for(let i=0;i<6;i++) {
    const t=a+i*2.4,s=.57+.42*(i%3)/2,top=y+h*(.64+.13*(i%3));
    const point=(d,t0=0)=>at(p,t,d*b*s,t0*b);
    const q=point(1,.145);
    root(k,p,t,[[0,y+h*.54,0,.095*w],[.38*b*s,top-h*.086,-.064*b,.068*w],
      [.64*b*s,top-h*.036,.115*b,.052*w],[.76*b*s,top+h*.017,.065*b,.037*w],
      [b*s,top,.145*b,.009*w]],i%2?C.white:C.bark,6);
    const twig=point(.78,-.144);
    root(k,p,t,[[.64*b*s,top-h*.036,.115*b,.042*w],[.59*b*s,top+h*.038,-.02*b,.03*w],
      [.78*b*s,top+h*.114,-.144*b,.007*w]],C.bark,5);
    if(!season)continue;
    for(const [v,h1] of [[q,top],[twig,top+h*.114]]) {
      const R=(i%3===2?.139:.093)*h;
      k.drum(v,.24*R,h1-R*.39,.6*R,C.jade,7,R,t);
      k.drum(v,R,h1+R*.21,.63*R,i%2?C.sage:season,7,.41*R,t);
    }
    if(i%2&&k.layer!=='surrounds')sprays(k,q,top,h*.226,t,season);
  }
}

export function roundel(k,p,r,degs=0,petals=12) {
  if(k.finished)return k.made.roundel(k,p,r,degs,petals);
  const d=360/petals;
  for(const [s,w,c] of [[1,.025,C.bronze],[.923,.009,C.copper],[.514,.018,C.bronze],[.385,.009,C.base]])
    k.ring(p,s*r,w*r,.025,.006,c,0,360,48);
  for(let i=0;i<petals;i++) {
    const t=i*d+degs;
    for(const s of S) k.slab([polar(p,r*.39,t),polar(p,r*.688,t+s*.39*d),polar(p,r*.93,t)],
      .033,.005,s<0?C.lime:C.stone);
  }
}

export function lantern(k,p,y,h,c,a=0) {
  if(k.finished)return k.made.lantern(k,p,y,h,c,a);
  const r=h*.31;
  k.drum(p,r,y,h*.13,C.iron,6,r,a);
  glow(k,()=>k.drum(p,r*.74,y+h*.13,h*.56,c,6,r*.96,a));
  for(let j=0;j<6;j++) {
    const t=a+j*Math.PI/3;
    rod(k,at(p,t,r*.76),at(p,t,.98*r),y+h*.12,y+h*.7,h*.046,C.bronze);
  }
  k.drum(p,r*1.08,y+h*.69,h*.31,C.bronze,6,.065*h,a);
}
