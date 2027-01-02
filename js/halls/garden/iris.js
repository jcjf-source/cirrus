// One iris, viewed from opposite sides. Its plan coordinates are
// relative to the centre of each arena, including the broken SW pin.
import { at,polar,rad } from '../hours/kit.js';
import { C,S } from './flora.js';
import { hub, irisLeaf } from './made/iris.js';

const hinge=16*Math.SQRT2;
function plates(k,p,j,y,under) {
  if(k.finished)return irisLeaf(k,p,j,y,under,hinge);
  const angle=225+j*30,radii=[1.93,5.86,10.18,15.68,19.39,hinge-1.34];
  const point=(i,v)=>polar(p,radii[i],angle+v+(radii.length-1-i)*14.4);
  for(let i=0;i<radii.length-1;i++) {
    for(const [u,v,c] of [[0,2.46,C.bronze],[2.46,5.7,C.lime],[5.7,16,C.deep],
        [16,28.8,C.pool],[28.8,30,C.iron]]) {
      const P=[point(i,u),point(i+1,u),point(i+1,v),point(i,v)];
      k.slab(P,y-(under?.48:0),under?.49:.012,c);
    }
    if(under)k.bar(point(i,0),point(i+1,0),.31,y-.92,.5,C.bronze);
  }
  const t=rad(angle),q=polar(p,hinge,angle);
  for(const s of S) {
    const l=at(q,t,s*1.36);
    k.box(l,.728,2.19,y-(under?1.01:0),under?1.03:.016,C.copper,t);
    k.box(l,.37,2.25,y-(under?1.14:0),under?1.163:.021,C.brass,t);
  }
  // The shorn half-pin, dark socket and contrasting lip survive on
  // both faces. It is flush underfoot in the upper room.
  const b=j===0;
  k.box(at(q,t,b?-.99:0),b?1.62:3.84,.57,y-(under?1.11:0),under?1.133:.022,C.iron,t);
  if(b) {
    k.box(at(q,t,.61),.89,.72,y-(under?.51:0),under?.521:.014,C.ink,t);
    k.box(at(q,t,-.222),.134,.68,y-(under?1.18:0),under?1.21:.029,C.gold,t);
  }
}

export function iris(k,p,under=false) {
  const y=(under?24:0)+.022;
  if(under) {
    k.ring(p,24.61,3.6,y-.89,.913,C.slate,0,360,72);
    k.ring(p,24.74,.68,y-1.19,.51,C.bronze,0,360,72);
    k.drum(p,2.17,y-1.17,1.18,C.bronze,24);
    // Continuous annular backing for the twelve suspended hinge pins.
    for(let j=0;j<48;j++)k.bar(polar(p,hinge,j*7.5),polar(p,hinge,(j+1)*7.5),1.02,y-.84,.69,C.slate);
  } else {
    k.ring(p,24.61,3.6,y-.003,.01,C.stone,0,360,72);
    k.ring(p,24.74,.68,y,.014,C.bronze,0,360,72);
    if(k.finished)hub(k,p,y);
    else k.drum(p,2.16,y,.013,C.bronze,24);
  }
  for(let j=0;j<12;j++)plates(k,p,j,y,under);
  k.ring(p,21.67,.47,y-(under?1:0),under?1.01:.015,C.brass,0,360,72);
  if(under||!k.finished)k.ring(p,2.52,.731,y-(under?1.22:0),under?1.24:.021,C.lime,0,360,36);
}
