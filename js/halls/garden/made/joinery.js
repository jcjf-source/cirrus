// Small metalwork shared by the vaults, stairs and glasshouses.
import { at, box2, hoop } from '../../hours/kit.js';
import { C, S } from '../flora.js';
import { leafDrift } from './windrow.js';

export function coffer(k,p) {
  const metal=k.paint('metal',0x956031),wood=k.paint('bark',0x5d3429);
  k.box(p,1.64,1.03,0,.13,metal);
  k.box(p,1.54,.97,.13,.53,wood);
  k.box(p,1.62,1,.6,.053,C.brass);
  const lid=[[.5,.64]];
  for (let j=1;j<=14;j++) {
    const t=Math.PI*j/14;
    lid.push([.5*Math.cos(t),.64+.38*Math.sin(t)]);
  }
  k.section(p,Math.PI/2,lid,1.59,wood);
  for(const x of [-.745,-.48,.48,.745]) {
    const q=at(p,0,x);
    k.section(q,Math.PI/2,lid.map(([z,y])=>[z*1.04,y+.023]),.094,metal);
    for(const s of S) {
      const r=at(q,0,0,s*.486);
      k.box(r,.1,.069,.106,.56,metal);
      for(const y of [.21,.49]) k.spindle(k.v(r,y),k.v(at(r,0,0,s*.079),y),
        [[.042,0],[.035,.8],[.008,1]],k.coat(C.brass),{n:7});
    }
  }
  for (const s of S) {
    const q=at(p,0,0,s*.53);
    k.box(q,.242,.064,.37,.37,C.brass);
    hoop(k,q,.54,.14,.04,.085,C.copper);
    k.box(at(p,0,0,s*.57),.052,.017,.451,.135,C.ink);
  }
  k.lustre(p,.93,1.84,C.honey,.39);
}

export function lantern(k,p,y,h,c,a) {
  const r=h*.312,far=k.layer==='surrounds',n=far?6:8;
  const brass=k.coat(C.brass), bronze=k.coat(C.copper);
  const tiers=(profile,coat,count=n)=>k.lathe(p,y,profile.map(([u,v])=>[u*r,v*h]),coat,{a,n:count});
  tiers([[0,0],[1,0],[1,.048],[.67,.08],[.7,.13],[.92,.2]],bronze);
  tiers([[.73,.103],[.88,.13],[.93,.18],[.97,.19],[.97,.215]],brass);
  tiers([[.83,.197],[.91,.35],[1.04,.67],[.85,.74]],k.paint('glow',c,1.18));
  tiers([[1.16,.685],[1.16,.718],[.97,.735],[.85,.797],[.47,.86],[.23,.896],[.1,.96]],bronze);
  tiers([[1.12,.658],[1.22,.673],[1.18,.702]],brass);
  tiers([[.22,.892],[.27,.927],[.2,.956],[.008,1.038]],brass);
  for(let i=0;i<n;i++) {
    const t=a+i*2*Math.PI/n;
    const atH=(u,v)=>k.v(at(p,t,r*u),y+v*h);
    k.tube([atH(.84,.177),atH(1.09,.69),atH(.93,.754),atH(.45,.871)],.077*r,bronze,{n:5,cap:false});
    if(far)continue;
    const l=t+Math.PI/n;
    const peak=(u,v)=>k.v(at(p,l,r*u),y+v*h);
    for(const s of S) k.tube([atH(.882,.23),peak(.865,.39),
      k.v(at(p,l+s*.117,r*.905),y+.51*h),peak(.962,.59)],r*.031,brass,{n:4,cap:false});
  }
  if(!far) k.lustre(p,y+.47*h,h*1.74,c,h*.335);
}

export function pier(k,p,h,w,a,y) {
  // The square shoe carries the same footprint as the plan. A bundle of
  // shafts carries the arch. Each one has its own neck and gilt capital.
  const far=k.layer==='surrounds', thin=w<1.45;
  const b=Math.min(.2*h,w*1.25), top=y+h, foot=y+b;
  const stone=k.coat(C.lime), golden=k.coat(C.brass),bronze=k.coat(C.copper);
  for(const [u,t,d,c] of [[1,0,.18,C.stone],[.94,.18,.1,C.chalk],[.83,.28,.51,C.lime],
    [.845,.79,.09,C.copper],[.93,.88,.12,C.chalk]]) k.box(p,u*w,u*w,y+b*t,b*d,c,a);
  if (!y && !far) k.stop(box2(p,w,w,a));
  const n=far?8:thin?12:20;
  k.lathe(p,foot,[[.43*w,0],[.436*w,b*.092],[.387*w,b*.134],[.35*w,b*.224],
    [.304*w,h-1.73*b],[.394*w,h-1.48*b],[.41*w,h-1.38*b]],stone,{n,a});
  for (const t of [foot+.1*b,top-.75*b,top-.48*b])
    k.lathe(p,t,[[w*.329,0],[w*.429,b*.032],[w*.419,b*.091],[w*.33,b*.132]],bronze,{n,a});
  k.box(p,w*.91,w*.91,top-b*.39,b*.16,C.lime,a);
  k.box(p,w*.95,w*.95,top-b*.232,b*.065,C.brass,a);
  k.box(p,w,w,top-b*.17,b*.17,C.chalk,a);
  if(far) return;
  const shafts=thin?4:8;
  for(let i=0;i<shafts;i++) {
    const t=a+Math.PI*.25+i*2*Math.PI/shafts;
    const q=at(p,t,.34*w),r=at(p,t,.307*w);
    k.tube([k.v(q,foot+.07*b),k.v(r,top-.631*b)],w*(i%2?.039:.065),i%2?bronze:stone,{n:6});
    for(const s of S) {
      const q1=at(r,t,.081*w,s*.096*w);
      k.tube([k.v(r,top-.918*b),k.v(q1,top-.581*b),k.v(at(r,t,.05*w,s*.137*w),top-.432*b)],
        u=>w*(.027+.024*u),golden,{n:5,cap:false});
    }
  }
}

export function base(k,p,w,d,h,a,c,y) {
  const faces=[[1,0,.178,C.base],[.987,.178,.082,C.chalk],[.918,.26,.489,c],
    [.947,.746,.086,C.bronze],[.969,.83,.124,C.lime],[1,.948,.052,C.chalk]];
  for(const [v,t,r,m] of faces)k.box(p,w*v,d*v,y+t*h,h*r,m,a);
  if (!y && k.layer!=='surrounds') {
    k.stop(box2(p,w,d,a));
    leafDrift(k,p,w,d,a);
  }
  if (h<.77 || k.layer==='surrounds') return;
  for (const s of S) for(const u of S) {
    const v=at(p,a,u*w*.42,s*d*.42);
    k.box(v,w*.092,d*.092,y+.23*h,.534*h,C.stone,a);
    k.box(v,w*.095,d*.095,y+.64*h,.052*h,C.brass,a);
  }
}
