// Curved winter gardens. Each side of the barrel has its own length.
// The jambs, sills and glazing meet at the same radial divisions.
import { angle, len, lerp, polar, rad, hoop } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';
import { C, S, leaf, layer } from '../flora.js';
import { path, upright } from './metalwork.js';
import { waterRoot } from './cascade.js';

const {PI,sin,cos,ceil,min}=Math;
const iron=0x403b35, copper=0x957448;

export function pierLight(k,p,a,y,h,w=1) {
  const top=h-y;
  const profile=[[.92,0],[.92,.22],[.83,.31],[.81,1.38],[.91,1.48],[.91,1.72],
    [.69,1.89],[.61,2.13],[.53,top-1.67],[.59,top-1.51],[.79,top-.78],[1.07,top-.47],[1.08,top]];
  k.lathe(p,y,profile.map(([r,v])=>[r*w,v]),k.coat(C.lime),{n:12,a,flute:.15,lobes:6});
  for(const H of [1.81,top-1.68]){
    k.lathe(p,y+H,[[.58,0],[.77,.046],[.74,.188],[.56,.266]].map(([r,v])=>[r*w,v]),
      k.coat(C.bronze),{n:10,a});
  }
  k.box(p,1.99*w,2.02*w,h-.37,.39,C.chalk,a);
}

// A wide arched fanlight between two abaci, with paired narrow lights
// directly below. The back row has dark glazing behind the open ironwork.
export function sash(k,p,q,y,h,glass,back=false) {
  const a=angle(p,q),m=lerp(p,q,.5),w=len(p,q)*.5;
  const U=upright(k,m,a),r=w-.42, spring=h-min(r,3.25)-1.14;
  const metal=k.paint('metal',iron),rib=(P,R,c=metal)=>k.tube(P,R,c,{n:5,cap:false});
  k.bar(p,q,back?.47:1.12,h-.67,.72,C.iron);
  k.bar(p,q,back?.61:1.31,h-.23,.18,C.bronze);
  k.bar(p,q,back?.57:1.24,h-.68,.16,C.lime);
  k.bar(p,q,.59,y,.44,C.lime);
  k.sheet([[U(-w,y+.34),U(w,y+.34)],[U(-w,h-.48),U(w,h-.48)]],glass);
  if(back){
    for(const v of [-.5,0,.5])rib([U(v*w,y+.38),U(v*w,h-.46)],.087);
    return;
  }
  const arch=(x,d,bottom,top,t)=>U(x-d*cos(t*PI),bottom+(top-bottom)*sin(t*PI),.067);
  const key=h-.89;
  rib(path(18,t=>arch(0,r,spring,key,t)),.205);
  rib(path(18,t=>arch(0,r-.04,spring,key-.051,t)),.096,k.coat(C.brass));
  for(const s of S) {
    const x=s*r*.5;
    rib([U(s*r,y+.38),U(s*r,spring+.08)],.19);
    rib([U(x,y+.38),U(x,spring)],.064);
    rib(path(10,t=>arch(x,r*.5,spring,(key+spring)*.5,t)),.122,k.coat(C.bronze));
    rib([U(0,spring-1),U(s*r*.48,spring),U(s*r,spring-1)],.068);
    rib([U(s*r*.48,spring),U(s*r*.48,spring+(key-spring)*.47)],.061);
  }
  rib([U(0,y+.28),U(0,spring+.07)],.143);
  hoop(k,m,spring+(key-spring)*.645,(key-spring)*.291,.127,.31,copper,a,0,360,16);
}

export function wing(k,p,r,start,end,y,h,depth,n,colour,roots=[]) {
  const atT=(u,d=0)=>polar(p,r+d,start+(end-start)*u/n);
  const glass=k.paint('glass',colour),back=k.paint('glazing',colour);
  const metal=k.paint('metal',iron),R=depth*.5;
  const roof=(u,t)=>k.v(atT(u,R*(1-cos(PI*t))),h+R*sin(PI*t));
  const roofLine=(u)=>path(16,t=>roof(u,t));
  const sides=[0,depth];
  for(let i=0;i<=n;i++){
    const a=rad(start+(end-start)*i/n);
    for(const d of sides){
      const q=atT(i,d);
      if(!d) pierLight(k,q,a,y,h,1.21);
      else k.box(q,1.22,1.12,y,h-y,C.iron,a);
      if(i<n)sash(k,q,atT(i+1,d),y,h,d?back:glass,!!d);
    }
    const first=atT(i),last=atT(i,depth);
    k.bar(first,last,.63,h-.58,.67,C.copper);
    k.tube(roofLine(i),.276,metal,{n:7,cap:false});
    if(i===0||i===n){
      sash(k,first,last,y,h,glass);
      k.sheet(path(16,t=>[k.v(atT(i,R*(1-cos(PI*t))),h-.05),roof(i,t)]),glass);
      const centre=k.v(atT(i,R),h);
      for(let j=1;j<8;j++)k.tube([centre,roof(i,j/8)],.079,metal,{n:5,cap:false});
    }
    if(i===n)break;
    const a0=atT(i,-1.43),a1=atT(i+1,-1.43);
    const footprint=[a0,a1,atT(i+1,depth+1.06),atT(i,depth+1.06)];
    k.slab(footprint,-7,y+6.7,C.base);
    k.slab(footprint,y-.38,.45,C.lime);
    k.bar(a0,a1,.36,y-.76,.33,C.bronze);
    k.bar(a0,a1,.52,y-.39,.26,C.chalk);
    const count=ceil(len(a0,a1)/2.34);
    for(let j=0;j<count;j++) {
      const u=i+j/count,v=u+1/count;
      k.sheet([roofLine(u),roofLine(v)],glass);
      if(j)k.tube(roofLine(u),.081,k.coat(C.bronze),{n:5,cap:false});
    }
    for(let j=1;j<16;j++){
      const t=j/16;
      k.tube(path(count,u=>roof(i+u,t)),j===8?.19:.059,j===8?k.coat(C.bronze):metal,{n:5,cap:false});
    }
    // Broad leaves in silhouette between the two ranks of glazing.
    const bed=atT(i+.5,depth*.44);
    for(let j=0;j<12;j++){
      leaf(k,bed,a+j*2.4,y+.02,1.83+.93*sin(i+j),1.13+cos(j*4)*.3,
        2.24+.35*j+1.63*sin(i*1.4+j),C.leaf,C.jade);
    }
  }
  layer(k,'surrounds',()=>{
    for(const i of roots) {
      const q=atT(i),s=pick(...q,h);
      waterRoot(k,q,rad(start+(end-start)*i/n),h,y*.42-.38,
        3.43+min(3.51,y*.52)+s*.64,.8+.43*s,R);
    }
  });
}
