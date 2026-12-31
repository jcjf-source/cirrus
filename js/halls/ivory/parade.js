// The inspection stands follow a twelve-metre bay. A pair of harnesses
// occupies its two middle sockets. The outer sockets keep lances at rest.
import { made } from './made/made.js';
import { C,at,loc,pi,signs,solid,base,post,spike,arcade,line,gate,lancet,runner,
  carpetBridge,roadFrame,grate,brazier } from './stone.js';
import { rank,guard,canopy } from './regalia.js';
import { viaduct,niche } from './avenue.js';

export const locker=made('locker',function locker(k,p,a=0,w=4.8,h=6,y=0) {
  const pt=loc(p,a);
  if(!y)solid(k,p,w,1.97,a);
  k.box(p,w,1.97,y,.52,C.iron,a);
  for(const s of signs)k.box(pt(s*(w/2-.17)),.35,.8,y+.47,h*.68,C.oak,a);
  for(const z of signs)for(const b of [.2,.63])k.box(pt(0,.29*z),w,.19,y+b*h,.29,C.bronze,a);
  const count=Math.max(2,Math.floor(w/.79));
  for(let j=0;j<count;j++) {
    const q=pt((j-(count-1)/2)*(w-.6)/count);
    k.drum(q,.081,y+.51,h-.97,C.hide,6,.09,a);
    k.drum(q,.17,y+h-1.09,.18,C.gold,6,.14,a);
    k.section(q,a,[[0,y+h-1.12],[-.23,y+h-.77],[0,y+h],[.23,y+h-.77]],.114,C.silver);
  }
});

export const muster=made('muster',function muster(k,p,a=0,empty=0) {
  const pt=loc(p,a);
  base(k,p,a,11.97,5.96,.66);
  base(k,pt(0,-.36),a,11.54,5.21,.54,.66);
  for(const s of signs) {
    const v=pt(s*1.97);
    if(s!==empty) guard(k,v,a,1.2,1.12);
    else k.box(v,3.53,4.05,1.2,.11,C.slate,a);
    locker(k,pt(s*4.68),a,1.96,5.1,1.2);
  }
});

function arch(k) {
  const flight=k.c.lay.road('p-arch-visor');
  gate(k,flight.id,false,9,{span:24,spring:14,rise:11,lights:true,flags:1});
  runner(k,[171,-152],[134,-152]);
  for(const s of signs){
    const q=[159,-152+s*11.45];
    rank(k,q,-pi/2,2);
    locker(k,[171,-152+s*8.22],pi/2,6,7.14);
    grate(k,[150,-152+s*7.26],pi/2);
  }
}

function visor(k) {
  runner(k,[79,-152],[22,-152]);
  for(const s of signs){
    for(const i of [1,2])muster(k,[44+s*12*i,-165.35],0);
    if(s===1)muster(k,[44+17,-130.81],pi);
  }
  gate(k,'p-visor-crypt',false,4.73,{span:11.43,spring:9,rise:7,w:1.81});
  // The walk leads between the glassless west window and the next rank.
  arcade(k,[[12.64,-166],[12.64,-146]],{spring:13,rise:14,w:3.32,fret:true});
  grate(k,[21,-142],pi/2,5.6,5.6);
  grate(k,[63,-141],pi/2,5.6,5.6);
}

function gapWalk(k) {
  arcade(k,line([-109,-101.64],[-109,-67.66],2),{spring:14,rise:12.4,flags:-1,lights:true,peaks:true});
  // Leave a complete empty socket with the pin marks still attached.
  for(const z of [-76.55,-91.45])rank(k,[-102.65,z],-pi/2,3,{empty:z< -80?1:-1,reverse:true});
  muster(k,[-87,-101.25],0);
  grate(k,[-65,-84],pi/2,5.62,5.23);
  brazier(k,[-80,-67.97],1.3);
}

function pennants(k) {
  const L=[[27,-25],[27,-11]],R=[[57,-25],[57,-11]];
  for(const points of [L,R])arcade(k,points,{spring:10.66,rise:9.8,flags:points===L?-1:1,lights:true});
  for(const i of [0,1])lancet(k,L[i],R[i],10.66,15.21,1.39,2.4);
  for(const s of signs)grate(k,[42+7.13*s,-18],0,5.34,4.84);
}

function review(k) {
  const row=line([-136,32],[-136,60],3);
  arcade(k,row,{spring:10,rise:8,w:2.76,fret:true,balcony:true});
  for(const z of [38,54])brazier(k,[-130,z],1.73);
  rank(k,[-119,62],pi,4);
  rank(k,[-91,37],pi/2,3);
  const b=k.c.lay.road('p-review-parade'),{pt}=roadFrame(b);
  runner(k,pt(-31),pt());
}

// Look along the cloth across the square. The east stairs, approach
// aisle and two gate towers are on the very same sightline.
function parade(k) {
  const {pt,a}=roadFrame(k.c.lay.road('p-parade-exit'));
  const entry=roadFrame(k.c.lay.road('p-review-parade'));
  runner(k,entry.pt(entry.L),pt());
  gate(k,'p-parade-exit',false,8.42,{spring:12,rise:11,span:19,peaks:true,flags:1});
  for(const x of [-4,8,20])muster(k,[x,130.96],pi);
  muster(k,[1.55,82.7]);
  for(const s of signs){
    const x=8+31.5*s;
    const z=s===1?97.3:118.7;
    const q=[x,z];
    post(k,q,0,13.78,3.67);spike(k,q,13.78,8.37,3.27);
    brazier(k,[x-s*4.51,z],1.51);
  }
  const h=entry.pt(entry.L+9.11);
  for(const s of signs)brazier(k,at(h,a,0,8.38*s),1.07);
  locker(k,[34,92.6],a+pi,6.82,6.67);
}

export const chapelDoor=made('chapelDoor',function chapelDoor(k,p,a=0,w=13) {
  canopy(k,p,a,w,{spring:10.31,rise:7.14,w:2.72});
  const pt=loc(p,a);
  for(const s of signs) {
    const q=pt(s*w*.181,1.02);
    k.box(q,w*.36,1.05,0,10.08,C.hide,a);
    for(const y of [1.17,4.71,9.19])k.box(at(q,a,0,.55),w*.34,.23,y,.28,C.bronze,a);
    for(let j=0;j<4;j++)k.box(pt(s*(j+.51)*w*.091,1.58),.111,.15,.35,9.87,C.oak,a);
    solid(k,q,w*.36,1.08,a);
  }
});

function porch(k) {
  const b=roadFrame(k.c.lay.road('p-parade-exit'));
  const exit=b.pt(b.L+31*Math.sqrt(1.25));
  const p=at(exit,b.a,8.07);
  chapelDoor(k,p,b.a+pi/2,10.97);
  runner(k,b.pt(b.L),p);
  rank(k,[114.66,178],pi,3);
  brazier(k,[129.6,157.04],1.38);
}

export const rooms={
  'west-turn-arch':arch,'visor-row':visor,'locker-crypt':k=>niche(k,[44,-212],0,
    {trophy:(k,p,a)=>locker(k,p,a,4.42,5.6)}),'cloud-gap-walk':gapWalk,
  'flag-landing':pennants,'review-aisle':review,'parade-square':parade,'chapel-porch-exit':porch,
};
export const roads={
  'p-arch-visor':(k,b)=>viaduct(k,b,{guards:true,n:2}),
  'p-review-parade':(k,b)=>viaduct(k,b,{red:true,flags:false}),
  'p-cloud-review':(k,b)=>viaduct(k,b,{red:false,flags:true,n:3}),
  'p-parade-exit':carpetBridge,
};

export const edits={
  // Two approaches and the stair landing all follow the inspection aisle.
  'p-arch-visor':{b:{room:'visor-row',x:.45,y:-4/44}},
  'p-review-parade':{a:{room:'review-aisle',x:0,y:2/42},b:{room:'parade-square',x:0,y:0}},
  'p-parade-exit':{a:{room:'parade-square',x:0,y:0},b:{room:'chapel-porch-exit',x:0,y:-2/34}},
  // Reserve the missing pair of sockets where the pennant bridge comes in.
  'p-flag-parade':{b:{room:'parade-square',x:13/72,y:-.4}},
  'z-muster-stand-n':{x:1.55,y:82.7,h:11.97},
  'z-muster-stand-s':{y:130.96,h:35.97},
};
export const views={
  'west-turn-arch':[[8,0,90,8,9],[65,13,[154,8,-152],35,55]],
  'visor-row':[[12,-4,97,9,9],[37,19,[42,6,-153],52,51]],
  'locker-crypt':[[0,6,0,11,7],[-21,15,[44,7,-214],17,54]],
  'cloud-gap-walk':[[11,0,81,7,10],[51,17,[-90,4.5,-86],42,54]],
  'flag-landing':[[0,-7,167,9,8],[-23,16,[42,5.3,-18],36,56]],
  'review-aisle':[[-1,-8,-116,10,9],[57,17,[-114,4.2,46],43,51]],
  'parade-square':[[-12,-6,-116.565,8,10],[-141,23,[11,4,109],57,52]],
  'chapel-porch-exit':[[-9,-6.5,-116.565,10,8],[-137,14,[126,8,167],32,52]],
};
