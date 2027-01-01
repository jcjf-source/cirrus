// The Heliotrope's large mirrors turn in a bronze fork. Below the axle
// a graduated quadrant and a pair of iron stays brace the feet. A
// smaller pair of concentrating lenses sits on the two end pavilions.
import { at, angle, hoop, len, lerp, rod } from '../../hours/kit.js';
import { C, S } from '../flora.js';
import { loop, upright } from './metalwork.js';

const {cos,sin,PI,min}=Math;

export function forkStand(k,p,a,r,y) {
  const bottom=y-r, u=upright(k,p,a,y,r);
  const spread=r+1.6;
  k.box(p,spread*2+.3,6.1,bottom*.29,1.47,C.iron,a);
  k.box(p,spread*2+.48,6.4,bottom*.29+1.47,.41,C.brass,a);
  k.lathe(p,0,[[.51,0],[.51,.19],[.36,.34],[.3,.69],[.46,.83],[.46,1.01]]
    .map(([R,h])=>[R*r,h*(bottom-r*.092)]), k.coat(C.iron), {n:12,a});
  hoop(k,p,y,r*1.151,.095*r,2.42,C.copper,a,86,274,40);
  hoop(k,p,y,r*1.182,.032*r,2.81,C.brass,a,87,273,40);
  for(let j=0;j<=28;j++) {
    const t=PI*(.5+j/28);
    const v=(d,z)=>u(d*sin(t),d*cos(t),z/r);
    k.tube([v(1.17,1.286),v(j%4?1.094:1.027,1.286)],j%4?.086:.17,k.coat(C.brass),{n:5,cap:false});
  }
  for(const s of S){
    const f=at(p,a,s*spread,1.81);
    rod(k,f,at(p,a,s*.41*r,1.81),y-1.23,bottom*.29+1.71,.083*r,C.iron,1.24);
    for(const d of [.17,.43,.68])k.box(at(p,a,s*spread),4.18,4.26,y*d,.46,C.bronze,a);
    k.spindle(u(s*spread/r,0,.098),u(s*spread/r,0,.225),
      [[.098*r,0],[.11*r,.64],[.084*r,.89],[.05*r,1],[0,1]],k.coat(C.copper),{n:12});
  }
}

export function solarLens(k,bays,level,east) {
  const l=bays[0](3.64),r=bays.at(-1)(3.64);
  const p=lerp(l,r,.5),a=angle(l,r),R=min(5.14,len(l,r)*.256);
  const y=level+1.44+R*1.23, lean=-.41;
  const U=upright(k,p,a,y,R), hue=east?C.lilac:C.amber;
  const v=(t,d,z=0)=>U(sin(t)*d,d*cos(t)*cos(lean)-sin(lean)*z,d*cos(t)*sin(lean)+cos(lean)*z);
  k.box(p,R*2.92,5.6,level-.09,.69,C.iron,a);
  k.box(p,R*2.98,5.74,level+.51,.208,C.copper,a);
  k.lathe(p,level+.718,[[R*.8,0],[R*.79,.32],[R*.52,.54],[R*.56,.81],[R*.64,.97]],
    k.coat(C.bronze),{n:14,a});
  hoop(k,p,y,1.26*R,.118*R,1.21,C.copper,a,80,280,36);
  hoop(k,p,y,1.264*R,.043*R,1.48,C.brass,a,80,280,36);
  for(const s of S) {
    const q=at(p,a,1.21*s*R);
    rod(k,at(p,a,s*1.39*R),q,level+.62,y,.176*R,C.iron,1.73);
    rod(k,at(p,a,.58*s*R),q,level+.62,y,.109*R,C.bronze,1.42);
    k.spindle(U(.9*s,0),U(1.43*s,0),[[.46,0],[.46,.54],[.89,.62],[.89,.86],[.69,.94],[0,1]],
      k.coat(C.brass),{n:12});
  }
  // Convex glass. The rings move with the tilted glass rather than
  // with the vertical quadrant. The two trunnions stay on the hinge.
  for(const [d,width,h,ink] of [[1,.101,.322,C.iron],[1.032,.047,.373,C.brass],
    [.924,.058,.349,C.bronze],[.582,.037,.36,C.copper],[.257,.05,.438,C.brass]])
    hoop(k,p,y,R*d,R*width,R*h,ink,a,0,360,36,lean);
  const skin=[.009,.283,.579,.897].map(d=>loop(36,t=>v(t,d,.16*(1-d*d))));
  k.sheet(skin,k.paint('glass',hue),{around:true});
  k.polygon(loop(18,t=>v(t,.229,.18)),k.paint('glow',hue,.64));
  for(let j=0;j<12;j++){
    const t=PI*j/6;
    k.tube([v(t,.226,.18),v(t,.56,.127),v(t,.946,.097)],.077,k.coat(C.bronze),{n:5,cap:false});
    if(j%3)continue;
    k.tube([v(t,.94,.19),v(t,1.114,.121)],.17,k.coat(C.brass),{n:7});
  }
}
