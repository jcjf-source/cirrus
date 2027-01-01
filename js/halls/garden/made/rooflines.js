// The greenhouse roofs are read in silhouette against the two suns.
// Each roof is planted on its own gallery, using that gallery's bay
// lines for the springing of the ironwork.
import { at, angle, lerp, len } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';
import { C, S, root } from '../flora.js';
import { path, finial } from './metalwork.js';
import { blade } from './leaves.js';
import { sprays } from './plants.js';

const { PI, sin, min }=Math;
const iron=C.iron, brass=C.bronze;

// A ventilating lantern sinks through the apex of the barrel.
// First the louvres, a glazed drum, then a low ogee cap.
export function vent(k,L,R,top,rise,colour) {
  const a=angle(L(0),R(0)), p=lerp(L(4.2),R(4.2),.5);
  const r=min(3.29,len(L(4.2),R(4.2))*.41),y=top+rise;
  const lathe=(profile,mat)=>k.lathe(p,y,profile.map(([d,h])=>[r*d,r*h]),mat,{n:12,a});
  // Square curb with lead flashing cut into the barrel. Its lower
  // corners meet the ribs, its upper step carries the round louvres.
  k.box(p,2*r,2*r,top,rise+.04,C.stone,a);
  k.box(p,2.13*r,2.13*r,y-.22,.34,C.lime,a);
  for(const s of S){
    const q=at(p,a,s*r*.84);
    k.box(q,.42,2.063*r,top,rise,C.bronze,a);
    for(const t of S)finial(k,at(q,a,0,t*r*.84),y+.1,r*.51,a);
  }
  lathe([[.938,0],[.94,.08],[1.037,.09],[1.037,.156],[.924,.2],[.924,.53]],k.coat(iron));
  for(const h of [.16,.285,.41,.54])
    lathe([[1.01,h],[1.01,h+.043],[.924,h+.093]],k.coat(brass));
  const ribs=[[.918,.59],[.918,1.092],[.847,1.421],[.69,1.69],[.34,1.9],[.17,2.12]];
  lathe(ribs,k.paint('sash',colour,.95));
  for(let i=0;i<12;i++){
    const t=a+i*PI/6;
    const spine=ribs.map(([d,h])=>k.v(at(p,t,r*d),y+r*h));
    k.tube(spine,i%3?.073:.147,k.coat(i%3?C.iron:C.bronze),{n:6,cap:false});
  }
  lathe([[.98,1.014],[.98,1.089],[.913,1.133]],k.coat(iron));
  lathe([[.208,2.048],[.268,2.13],[.196,2.17],[.001,2.17]],k.coat(C.brass));
  finial(k,p,y+2.16*r,r*.91,a);
}

// Above the two halves of the brass collector a pair of wider palm
// houses takes the full width of a bay. Their leaded shoulders spring
// from a ring of twelve piers instead of the curved gallery roof.
export function cupola(k,bays,top,colour) {
  const l=bays[0](3.86),r=bays.at(-1)(3.86),a=angle(l,r);
  const p=lerp(l,r,.5),R=min(6.86,len(l,r)*.39);
  const q=(t,u=1)=>at(p,a+t,u*R);
  const ring=(d,h,H,c)=>k.drum(p,d*R,h,H,c,24,d*R,a);
  ring(.996,top-.87,1.18,0x95856c);
  ring(1.043,top+.16,.44,C.lime);
  ring(.991,top+.6,.18,C.bronze);
  const contour=[[1,.7],[1,3.21],[.89,5.81],[.64,7.48],[.37,8.56],[.16,8.98]];
  const line=t=>contour.map(([d,y])=>k.v(q(t,d),top+y));
  const n=24, rib=i=>line(i*PI/12);
  for(let j=0;j<n;j++){
    const arc=rib(j);
    k.sheet([arc,rib(j+1)],k.paint('sash',colour,.83));
    k.tube(arc,j%2?.065:.133,k.coat(j%2?C.copper:C.iron),{n:5,cap:false});
    if(j%2===0)k.drum(q(j*PI/12),.224,top+.6,2.57,C.lime,7,.19);
  }
  ring(1.037,top+3.15,.23,C.copper);
  ring(.188,top+8.92,.36,C.iron);
  finial(k,p,top+9.26,3.72,a);
}

// The lower chapel roof returns to the back wall. From the west
// bridge one can see the scalloped metal ridge above the glass.
export function ridge(k,L,R,top,d) {
  const w=len(L(0),R(0));
  const line=t=>[k.v(L(t),top),k.v(lerp(L(t),R(t),.5),top+w*.64),k.v(R(t),top)];
  k.sheet([line(0),line(d)],k.paint('sash',0x746987,.63));
  for(let j=0;j<=4;j++)
    k.tube(line(d*j/4),j===4?.18:.132,k.coat(C.iron),{n:6});
  const far=line(d);
  k.polygon(far,k.paint('sash',0x8d8aa8));
  k.tube([line(0)[1],far[1]],.285,k.coat(C.bronze),{n:8});
  for(let j=0;j<4;j++){
    const P=path(8,u=>{
      const [x,y,z]=line(d*(j+u)/4)[1];
      return [x,y+.786*sin(u*PI),z];
    });
    k.tube(P,.076,k.coat(C.copper),{n:5});
  }
}

// A light trellis of crossed ribs carries the furled buds at the
// edges of the Warrant. Nothing else opens beside the central flower.
export function bower(k,L,R,y,d,last) {
  const high=4.87;
  const span=(t,u)=>k.v(lerp(L(d*t),R(d*t),u),y+.014+sin(PI*t)*high);
  for(const u of [0,.5,...(last?[1]:[])]) {
    const arc=path(16,t=>span(t,u));
    k.tube(arc,.147,k.coat(C.bronze),{n:6});
    for(const s of S)k.tube(path(11,t=>span(t,u+s*.37*sin(t*PI))),.088,k.coat(C.iron),{n:5});
  }
  for(let j=0;j<=8;j++){
    const t=j/8;
    k.tube([span(t,0),span(t,1)],j%4?.079:.18,k.coat(j%4?C.iron:C.copper),{n:6,cap:false});
  }
  const a=angle(L(0),R(0));
  for(const q of last?[L,R]:[L]){
    const p=q(0), seed=pick(...p), tilt=seed>.5?1:-1;
    root(k,p,a,[[0,y,0,.65],[.58,y+1,-.85,.57],[.44,y+3,-2.1,.42],
      [tilt*.92,y+5.13,-3.27,.38],[tilt*1.09,y+6.22,-3.02,.27]],C.jade);
    const base=at(p,a,tilt*1.09,-3.02), height=2.13+seed*1.47;
    for(let i=0;i<6;i++){
      const t=a+2.4*i;
      blade(k,base,t,y+5.91,.09,1.16,height,k.paint('bloom',i%2?C.pearl:C.cream),{
        bow:-.193,bulge:.61+.19*seed,cup:.36,curl:.29,rows:6,cols:4});
      blade(k,at(p,a,.44,-2.1),t,y+2.87,1.77+.49*seed,1.36,2.91,k.paint('leaf',0x68925f),
        {bow:1.68,cup:.68,bulge:-.48});
    }
    sprays(k,p,y+.43,5.3,a,0xede7c9);
  }
}
