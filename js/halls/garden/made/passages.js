// The walks between the big instruments. The glass follows the remaining
// lengths of parapet. The lamps follow the outgoing roads.
import { angle,at,hoop,len,lerp,rod } from '../../hours/kit.js';
import { C,S,lantern } from '../flora.js';
import { path,stud,finial } from './metalwork.js';
import { pick } from '../../sea/made/bench.js';

const {PI,sin,cos,abs,ceil}=Math;

export function lensGlass(k,l,r) {
  const outer=k.part.outline.slice(0,k.part.outline.length/2),mid=lerp(l,r,.5);
  if(!outer.some((q,i)=>i&&abs(len(q,mid)+len(mid,outer[i-1])-len(q,outer[i-1]))<.01))return;
  const d=len(l,r),n=ceil(d/4.4),a=angle(l,r);
  const pane=k.paint('glass',0x9bb3d4);
  for(let j=0;j<=n;j++) {
    const x=lerp(l,r,j/n),U=(t,y)=>k.v(lerp(l,r,(j+t)/n),y);
    k.box(x,.179,.25,.91,4.57,C.copper,a);
    if(j<n) {
      const arch=t=>U(t,4.6+.88*sin(t*PI));
      const glass=path(10,t=>[U(t,.91),arch(t)]);
      k.sheet(glass,pane);
      k.tube(path(10,arch),.096,k.coat(C.brass));
      for(const s of S) {
        k.tube([U(.5,1.09),U(.5+s*.31,2.67),U(.5,4.33)],.039,k.coat(C.bronze),{n:5});
      }
      stud(k,U(.5,4.33),.164,k.coat(C.brass));
    }
    finial(k,x,5.47,.96);
  }
}

// The bronze feed from the left basin spills back into the lower garden.
// Its surface begins under the water and folds down over the stone lip.
export function spill(k,q,a) {
  const pathXZ=(u,v)=>at(q,a,1.47*u*(1-.17*v),v);
  const strip=(z,y)=>path(22,t=>{
    const u=2*t-1;
    return k.v(pathXZ(u,z),y+.01*cos(47*u));
  });
  const lip=at(q,a,0,3.14);
  k.box(lip,1.73,.76,1.09,.256,C.lime,a);
  k.box(lip,1.86,.91,1.318,.047,C.bronze,a);
  const flow=[strip(1.56,1.18),strip(2.46,1.363),strip(3.47,1.403),
    ...path(8,t=>strip(3.57+t*.476,1.391-t*t*1.363))];
  k.sheet(flow,k.paint('fall',C.ice),{flip:true,both:true});
  const foot=at(q,a,0,4.01);
  for(let j=0;j<9;j++){
    const p=at(foot,a,1.29*(pick(j)-.5),pick(j,9)*1.27-.33);
    const r=.36+.73*pick(j,4);
    k.drum(p,r,.011,.008+.001*j,k.paint('water',C.pool),26);
    if(j%2)k.ring(p,r*.83,.035,.03,.004,0xc0d7de,67*j,67*j+153,15);
  }
  k.mist(foot,.08,.74,.33);
}

export function doors(k) {
  const {lay}=k.c;
  const paths=lay.B.filter(b=>lay.P[b.a]===k.part).sort((a,b)=>a.A[0]-b.A[0]);
  for(const [i,b] of paths.entries()){
    const a=angle(b.A,b.C)+PI/2,r=b.w+1.26,p=at(b.A,a,0,-5.19);
    const brass=k.coat(C.brass),y=6.41,h=y+r;
    for(const s of S) {
      const q=at(p,a,s*r);
      k.lathe(q,-2.28,[[.49,0],[.61,2.1],[.506,2.89],[.47,3.31],[.28,3.59],
        [.32,7.82],[.54,8.14],[.44,8.37],[.41,8.91]],k.coat(C.iron),{n:12,a,flute:.12,lobes:6});
      k.bar(q,at(p,a,s*b.w),.39,-.68,.45,C.copper);
      for(const v of [.61,1.21,5.61,6.25])k.drum(q,.54,v,.15,C.brass,12);
      finial(k,q,y,1.91,a);
      const u=at(p,a,s*r*.54);
      hoop(k,u,y+.04,.455*r,.185,.356,C.bronze,a,-90,90,16);
      rod(k,u,u,y+.46*r,y+.86*r,.118,C.brass);
    }
    hoop(k,p,y,r,.54,.68,C.copper,a,-90,90,24);
    hoop(k,p,y,r+.065,.19,.79,C.brass,a,-90,90,24);
    const brassKey=at(p,a,0,.298);
    stud(k,k.v(brassKey,h-.21),.62,brass,10);
    finial(k,p,h,2.16,a);
    k.tube([k.v(p,h-.41),k.v(p,h-2.46)],.073,brass);
    lantern(k,p,h-5.77,3.56,[0x8ad987,C.honey,0xb091fc][i],a);
  }
}

// Hairline fractures on the outer arc of the Warrant. The lit seam
// widens towards the edge, well away from the unmarked fighting floor.
export function fissures(k) {
  const P=k.part.outline,pale=k.paint('glow',0xffeedd,.575);
  for(let i=1;i<P.length/2;i++){
    const q=lerp(P[i-1],P[i],.32+.33*pick(i));
    const a=angle(P[i-1],P[i])+PI*.5+(pick(i,4)-.5)*.96;
    const d=6.2+pick(i,6)*15.17;
    const line=path(14,t=>at(q,a,1+t*d,1.47*sin(5*t)+1.91*(pick(t,i)-.5)));
    const crack=(P,w)=>{
      const path=P.map((u,j)=>k.v(u,.013+j*.0004));
      const options={n:5,up:[0,1,0]};
      k.tube(path,t=>w*(1-.95*t)*.62,k.paint('mosaic',0x54433a),{...options,wide:6.1});
      k.tube(path,t=>w*(1.04-t),pale,{...options,wide:1.83});
    };
    crack(line,.044);
    for(const n of [3,8]) {
      const l=line[n],T=a+(n===3?.85:-.76);
      crack(path(7,t=>at(l,T,t*d*.36,sin(13*t)*.42)),.022);
    }
  }
}
