// Dressed visits leave combat positions on the plan. The only physical
// markers are an inlaid compass at each end and the coffer in the vault.
import { H,at,angle,box2,polar,rad,hoop,solid } from './kit.js';

function compass(k,p,exit){
  const c=exit?H.brass:H.iron;
  const arc=(r,w,tone,y)=>k.ring(p,r,w,y-.006,.006,tone,0,360,36);
  arc(1.68,.042,c,.053);
  arc(1.53,.111,H.bronze,.053);
  arc(1.3,.043,c,.053);
  for(let i=0;i<24;i++){
    const t=i*15;
    k.box(polar(p,1.47,t),.043,.112,.054,.005,H.brass,rad(t));
    if(i%3)continue;
    const outside=i%6===0?1.69:1.59;
    k.slab([polar(p,1.31,t-4.8),polar(p,outside,t),polar(p,1.31,t+4.8),polar(p,1.18,t)],
      .059,.004,c);
  }
}

function coffer(k,p,a){
  const atLid=(x,z=0)=>at(p,a,x,z);
  k.box(p,1.64,1.03,.017,.086,H.bronze,a);
  k.slab(box2(p,1.62,1.014,a),.103,.069,H.brass,box2(p,1.54,.93,a));
  k.box(p,1.516,.92,.172,.519,H.ink,a);
  const lid=[[0,.985],[.207,.966],[.399,.87],[.453,.706]];
  const vault=[...lid.slice(1).reverse().map(([z,y])=>[-z,y]),...lid];
  k.section(p,a+Math.PI/2,vault,1.526,H.shade);
  k.box(p,1.597,.99,.649,.08,H.brass,a);
  for(const side of [-1,1]){
    const strap=atLid(side*.574);
    k.box(strap,.099,.981,.155,.571,H.bronze,a);
    k.section(strap,a+Math.PI/2,vault.map(([z,y])=>[z*1.04,y+.027]),.103,H.brass);
    for(const x of [-.573,.573]){
      for(const y of [.244,.583])k.box(atLid(x,side*.5),.05,.037,y,.051,H.gold,a);
    }
    const hub=atLid(0,side*.477);
    k.box(hub,.24,.086,.406,.376,H.brass,a);
    hoop(k,atLid(0,side*.532),.611,.132,.031,.058,H.bronze,a,0,360,16);
    k.box(atLid(0,side*.522),.049,.035,.513,.116,H.ink,a);
    hoop(k,atLid(side*.786),.401,.161,.036,.065,H.brass,a+Math.PI/2,0,360,12);
    k.box(atLid(side*.765),.088,.133,.486,.091,H.bronze,a);
  }
  solid(k,p,1.64,1.03,a);
}

export function fittings(k){
  const {lay}=k.c;
  for(const q of lay.plan.items){
    if(q.parent!==k.part.id)continue;
    const p=[q.x,q.y];
    if(q.type==='treasure'){
      const road=lay.B.find(b=>b.way==='secret');
      k.layer='structure';
      coffer(k,p,angle(road.A,road.C)+Math.PI/2);
    }else if(q.type==='start'||q.type==='exit'){
      k.layer='deck';
      compass(k,p,q.type==='exit');
    }
  }
}

// All ironwork on the leaves belongs to the moving panel. Even the
// projecting key at the centre must go away when the passage opens.
export function keyhole(k,b){
  const {lay}=k.c,d=lay.plan.items.find(q=>q.type==='door'),p=[d.x,d.y];
  const a=angle(b.A,b.C)+Math.PI/2,y=lay.ground(...p);
  k.layer='panel';
  for(const s of [-1,1]){
    const x=s*(d.w*.5-.2);
    k.box(at(p,a,x),.112,1.012,y+.25,3.54,H.bronze,a);
    for(const h of [.46,3.33]){
      k.box(at(p,a,s*(d.w*.5-.56)),.93,.978,y+h,.15,H.brass,a);
      for(let i=0;i<3;i++)k.box(at(p,a,x-s*.28*i),.064,1.039,y+h+.032,.077,H.gold,a);
    }
  }
  if(d.id==='d-mainspring'||d.id==='d-keystone')return;
  for(const s of [-1,1]){
    const face=at(p,a,0,.538*s);
    hoop(k,face,y+2,.789,.049,.09,H.gold,a,0,360,24);
    hoop(k,face,y+2,.323,.248,.129,H.iron,a,0,360,18);
    for(let i=0;i<4;i++){
      const t=rad(45+90*i);
      k.section(face,a,[[-.053,.26],[.053,.26],[.106,.68],[0,.918],[-.106,.68]]
        .map(([v,h])=>[v*Math.cos(t)+h*Math.sin(t),y+2+h*Math.cos(t)-v*Math.sin(t)]),.101,H.brass);
    }
  }
}
