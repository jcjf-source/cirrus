// The playable levels occupy only a few bays of a much larger cathedral.
// This second order of structure has its own foundations below the floor.
// It never contributes collision or casts shadows over the review model.
import { Blocks, box2, angle, at, len, lerp, polar, rad } from './blocks.js';
import { forecourt, tower } from './nave.js';
import { arch } from './vault.js';

const deep=0x596473, shade=0x717c88, face=0x89929b, edge=0x9fa7ad;
const line=(p,q,count)=>Array.from({length:count+1},(_,i)=>lerp(p,q,i/count));
const arc=(p,r,degrees)=>degrees.map(d=>polar(p,r,d));

function pier(k,p,a,h,w,spire) {
  const body=(scale,d,y,height,color)=>k.box(p,w*scale,w*d,y,height,color,a,'pier');
  const footing=box2(p,w*1.86,w*2.01,a);
  k.slab(box2(p,w*1.27,w*1.62,a),-85,15,deep,footing);
  k.fit?.decks.push({y:-70,P:footing});
  body(1.56,1.77,-70,49,deep);
  body(1.69,1.89,-22,1.86,shade);
  body(1.25,1.48,-21,23,shade);
  body(1.34,1.58,1.4,1.57,face);
  body(1,1.13,2,h-2,shade);
  for(const s of [-1,1]) {
    k.box(at(p,a,0,s*w*.52),w*.56,w*.36,2,h-2,face,a,'pier');
  }
  body(1.13,1.48,h-1.35,1.46,face);
  if(spire) {
    body(.84,.84,h,5.4,shade);
    body(.94,.94,h+5,.72,edge);
    k.drum(p,w*.63,h+5.7,3*w,face,4,.18,a+rad(45));
  }
}

// A single intact or breached high wall, seen through successive orders
// of arches. The lower gallery is wide, the clerestory windows are paired.
export function walk(k,pts,pattern,{scale=1,fly=0,webs=false}={}) {
  const top=42*scale, spring=15*scale, upper=59*scale;
  const w=6.8*scale;
  const bays=Array.from(pattern);
  if(bays.length!==pts.length-1) throw Error('Misaligned upper gallery '+k.part.id);
  // I is a standing bay, W a closed backing, B a broken upper storey
  // and X a breach carried down to the lower arch.
  const tall=i=>bays[i]==='I'||bays[i]==='W';
  for(const [i,p] of pts.entries()){
    const a=angle(pts[Math.max(0,i-1)],pts[Math.min(i+1,pts.length-1)]);
    const full=tall(i-1)||tall(i);
    const h=full?(79+i%3*2)*scale:(bays[i-1]==='B'||bays[i]==='B'?63:45)*scale;
    pier(k,p,a,h,w,full && i%3!==2);
    for(const y of [spring,top,upper]) if(h>y+1) k.box(p,w*1.22,w*1.6,y-.62*scale,1.24*scale,edge,a,'pier');
    if(fly && full && (i%2 || i===0)){
      const q=at(p,a,0,fly*29*scale);
      pier(k,q,a,37*scale,w*.83,true);
      // Both toes meet shafts. A straight sloping back rides the curved soffit.
      const b=angle(q,p), L=len(p,q);
      k.rake(q,p,3.22*scale,31*scale,55*scale,2.55*scale,face,'buttress');
      for(let j=0;j<7;j++){
        const low=u=>[L*u,(18+36*Math.sqrt(u))*scale];
        const high=u=>[L*u,(32+24*u)*scale];
        k.section(q,b,[low(j/7),low((j+1)/7),high((j+1)/7),high(j/7)],2.91*scale,shade);
      }
    }
    if(webs && full && i%2===1){
      // Stumps of the great vault of the transept.
      arch(k,p,at(p,a,0,-Math.sign(fly||1)*93),upper,57,
        {band:3.3,depth:4.3,cut:[.31+.11*(i%3),0],color:face});
    }
    if(!i)continue;
    const l=pts[i-1],mid=lerp(l,p,.5),L=len(l,p),kind=bays[i-1];
    const pair=(x,y,d)=>[lerp(x,y,d/len(x,y)),lerp(y,x,d/len(x,y))];
    const lost=kind==='X',crown=kind==='I'||kind==='W';
    arch(k,...pair(l,p,w*.33),spring,22*scale,
      {band:2.74*scale,depth:5.5*scale,color:face,cut:lost?[.35,.61]:[1,1],spandrel:top,back:shade});
    if(lost) continue;
    for(const [y,h,d,c] of [[top-1.4*scale,1.8,7.1,face],[top,2.3,4.25,shade],[top+2.2*scale,.64,4.9,edge]])
      k.bar(l,p,d*scale,y,h*scale,c,'gallery');
    if(kind==='W') {
      k.bar(l,p,2.54*scale,-55,spring+55,deep,'wall');
      k.bar(l,p,3.26*scale,spring-.8*scale,1.36*scale,face);
    }
    k.box(mid,2.5*scale,3.45*scale,top,upper-top+.45*scale,face,angle(l,p),'pier');
    for(const [j,[u,v]] of [[l,mid],[mid,p]].entries()) {
      arch(k,...pair(u,v,scale*.9),upper,Math.min(15*scale,L*.39),
        {depth:3.21*scale,band:1.42*scale,color:face,cut:crown?[1,1]:j===0?[.53,.29]:[.24,.38],
          spandrel:77*scale,back:shade});
    }
    if(crown) k.bar(l,p,4.6*scale,76.75*scale,1.37*scale,edge,'gallery');
  }
}

// At the far end of a transverse aisle a rose window can be recognised
// by its open spokes. It has a solid jamb, a sill and a broken gable.
function rose(k,p,a) {
  const R=22, y=34, v=(t,r)=>[Math.cos(t)*r,y+Math.sin(t)*r];
  const left=at(p,a,-26),right=at(p,a,26);
  for(const end of [left,right]) pier(k,end,a,66,8,true);
  k.box(p,52,6.5,-68,80,deep,a,'wall');
  k.box(p,53,7.2,10,2,face,a,'coping');
  for(let i=0;i<24;i++) {
    const t=i*Math.PI/12, u=(i+1)*Math.PI/12;
    for(const [r,d,thick] of [[R,2.35,4.7],[R*.42,1.13,3.7],[R*.16,1.12,3.4]])
      k.section(p,a,[v(t,r),v(u,r),v(u,r-d),v(t,r-d)],thick,face);
    if(i%2===0) k.section(p,a,[v(t-.12,3.26),v(t-.03,20),v(t+.03,20),v(t+.12,3.26)],3.4,face);
  }
  arch(k,left,right,34,35,{depth:6.1,band:2.75,color:face,cut:[.68,.53]});
}

const nave=[
  ['East aisle',line([124,-265],[124,50],8),'IWXIIWBI',{fly:-1,webs:true}],
  ['West aisle',line([-24,-111],[-24,-265],4),'BIXI',{fly:-1,webs:true}],
  ['Lady chapel',[[124,-265],[96,-296],[63,-311],[30,-311],[-1,-296],[-24,-265]],'IXBXI',{scale:.91}],
  ['South transept',line([-224,161],[-42,161],5),'IIXBW',{fly:1,webs:true}],
  ['South choir',[[54,163],[87,131],[114,95],[124,50]],'XBI',{fly:1}],
  ['West front',line([-224,161],[-224,-39],5),'BIXII',{fly:-1}],
  ['Crossing',line([-224,-39],[-101,-39],3),'IWX',{fly:-1}],
  ['Chapel beyond the screen',line([-148,-111],[-24,-111],3),'IBI',{scale:.87}],
];
const citadel=[
  ['Outer west',line([-152,115],[-152,45],2),'IB',{fly:-1}],
  ['West transept',line([-152,-47],[-152,-158],3),'IXI',{fly:-1}],
  ['North wall',line([-152,-158],[28,-158],5),'WIIBX',{fly:-1,webs:true}],
  ['East wall',line([162,-158],[162,60],6),'XIIWBI',{fly:-1,webs:true}],
  ['Far choir',[[162,60],[134,100],[105,132],[67,157]],'XBI',{fly:-1}],
  ['West choir',[[-61,161],[-111,142],[-152,115]],'IX',{fly:-1}],
  ['Inner west',arc([0,-18],53,[-140,-103,-67]),'IB',{scale:.83}],
  ['Inner east',arc([0,-18],57,[126,158]),'I',{scale:.79}],
  ['High apse',arc([0,-18],69,[-8,15]),'I',{scale:.78}],
  ['Outer apse',[[58,-202],[93,-216],[128,-201],[162,-158]],'IXI',{}],
];

// The back of the Candle Tower is still visible across the audience
// court. Leave breaks to either side of the stage and behind the hoist.
const apse=[
  ['Choir west',line([-229,168],[-229,-34],5),'IBXIW',{fly:-1}],
  ['Broken vestry',[[-229,-34],[-214,-78],[-177,-100],[-136,-106],[-97,-106]],'BIIX',{fly:-1}],
  ['North transept',line([-97,-106],[-97,-220],3),'BIX',{webs:true,fly:-1}],
  ['High screen',line([-97,-220],[100,-220],5),'WIBII',{fly:-1}],
  ['Outer chevet',[[100,-220],[141,-189],[161,-148],[161,-106],[161,-64]],'IBXI',{fly:-1}],
  ['Lost chantries',line([161,-64],[161,89],4),'XIIB',{fly:-1,webs:true}],
  ['East choir',[[161,89],[136,128],[91,157],[51,168]],'BIX',{}],
  ['Last stalls',line([-229,185],[-128,185],3),'XBI',{scale:.85}],
  ['West of the stage',[[-73,-69],[-65,-110],[-37,-142],[4,-157],[43,-157]],'BXIB',{scale:.68}],
  ['Hoist clerestory',line([100,54],[100,-62],4),'IBXI',{scale:.74,fly:1}],
];

const library=[
  ['Archive east',line([210,-56],[210,188],6),'IIWXBI',{fly:-1}],
  ['South transept',line([210,188],[-4,188],5),'IIXBW',{fly:-1,webs:true}],
  ['Lower stacks',[[-4,188],[-48,181],[-92,165],[-129,128],[-159,87]],'IBXI',{fly:-1}],
  ['Deep stores',line([-179,87],[-179,-60],4),'IXWI',{fly:-1}],
  ['Broken ambulatory',[[-179,-60],[-201,-102],[-201,-146],[-192,-185],[-159,-216]],'BWIX',{fly:-1}],
  ['Outer stacks',line([-159,-216],[49,-216],5),'XBIIB',{fly:-1}],
  ['Scribes’ choir',[[49,-216],[91,-191],[116,-150],[116,-105],[116,-56]],'BIXI',{fly:-1}],
  ['Above the cranes',line([-132,112],[-132,12],3),'IBX',{scale:.73}],
  ['Dome beyond',arc([-92,-64],64,[-152,-119,-85,-53]),'IXI',{scale:.78}],
  ['Lost volumes',line([125,69],[49,69],2),'BI',{scale:.8}],
];

// the walls round the level that is being built
export function surroundings(c) {
  const has=id=>!!c.lay.at(id);
  return has('shadow-play')?apse:has('uncounted-rotunda')?library:has('ignace-drum')?citadel:nave;
}

export function beyond(c) {
  const plan=surroundings(c);
  if(plan===nave) forecourt(c);
  const section=name=>{
    const k=new Blocks(c,{id:name},0);
    k.layer='surrounds';
    return k;
  };
  for(const [name,pts,pattern,opt] of plan) {
    const k=section(name);
    walk(k,pts,pattern,opt); k.flush();
  }
  if(plan===apse) {
    const landmark=section('Candle Tower');
    tower(landmark,[-76,142]);
    landmark.flush();
  }
  const k=section('West rose');
  if(plan===library) rose(k,[-16,-128],rad(55));
  else if(plan===apse) rose(k,[6,209],0);
  else if(plan===citadel) rose(k,[-218,4],rad(90));
  else rose(k,[4,216],0);
  k.flush();
}
