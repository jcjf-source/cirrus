// The low route runs through successive glasshouses. The 104 m wooden
// floor is a single old root; the long iron braces straddle it just
// beyond the coping. The lighter house uses the piers of the corridor.
import { angle, at, hoop, len, lerp } from '../../hours/kit.js';
import { roadFrame } from '../../hours/west-arcades.js';
import { C, S, cut, origin, sprays } from '../flora.js';
import { path, upright } from './metalwork.js';
import { roof } from './ironhouse.js';
import { pierLight, sash } from './wings.js';

const {PI,sin,cos,min,max}=Math;

// A white runner has grown across the metalwork. Its weight is carried
// by the piers at both ends. Feeders and blossom hang off the aisle.
function runner(k,p,a,r,h,arc,seed) {
  const U=upright(k,p,a),peak=t=>h+arc*sin(t*PI);
  const offset=t=>.123*r*sin(PI*t)*sin(9*t+seed);
  const spine=(t,u=0,v=0)=>U(r*(2*t-1),peak(t)+u,offset(t)+v);
  const size=r*.091;
  for(let j=0;j<5;j++) {
    const branch=path(38,t=>{
      const theta=j*PI*.4+t*11+seed,y=.56*size*cos(theta),z=.74*size*sin(theta);
      return spine(t,y,z);
    });
    k.tube(branch,t=>size*(.38+.31*(1-t)+.091*sin(15*t+seed+j)),
      k.paint('bark',[C.bark,C.white,0xcac4b7,C.shadow,C.white][j]),{n:9});
  }
  for(const s of S) {
    const u=s<0?.22:.82;
    const side=path(19,t=>{
      const v=u+.18*s*t;
      return spine(v,-.41*size-2.19*t+.34*sin(t*9),size*1.15*sin(t*17));
    });
    k.tube(side,t=>(.43-.398*t)*size,k.coat(C.bark),{n:6});
    const [x,y,z]=spine(u);
    sprays(k,[x,z],y-k.y,.38*r,a,s<0?C.pearl:C.lilac);
  }
}

// Propagating bells are set on the counter beyond the walking width.
function bell(k,p,a,y,s,c) {
  const rim=(profile,col)=>k.lathe(p,y,profile.map(([r,v])=>[r*s,v*s]),k.coat(col),{n:14,a});
  rim([[.92,0],[.94,.14],[.86,.26],[.77,.31],[0,.31]],C.copper);
  rim([[.844,.211],[.81,1.42],[.76,1.63],[.57,1.95],[.21,2.12],[.01,2.14]],k.paint('glass',C.ice));
  rim([[.17,2.1],[.18,2.29],[.09,2.34],[.005,2.39]],C.brass);
  cut(k,p,y+.3*s,.76*s,c,a);
  k.lustre(p,y+1.07*s,2.33*s,c,.36);
}

function mouth(k,p,q) {
  const {lay}=k.c,near=u=>lay.B.some(b=>{
    const a=angle(b.A,b.C),d=(u[0]-b.A[0])*cos(a)+(u[1]-b.A[1])*sin(a);
    return len(u,at(b.A,a,min(len(b.A,b.C),max(0,d))))<b.w+1.47;
  });
  return path(8,t=>lerp(p,q,t)).some(near);
}

export function rootHouse(k) {
  const p=origin(k),r=14.41,b=10.47,a=-PI/2,n=10,L=102;
  const pt=(j,d=0)=>at(p,0,L*(j/n-.5),d);
  const glass=k.paint('glass',0xa0c1c4);
  for(let i=0;i<=n;i++){
    const q=pt(i);
    hoop(k,q,b,r,.49,.67,C.iron,a,-90,90,32);
    hoop(k,q,b,r-.173,.119,.742,C.brass,a,-90,90,32);
    for(const s of S){
      const x=pt(i,s*r),next=pt(i+1,s*r);
      if(!mouth(k,x,x)){
        k.box(x,3.23,5.13,-5.65,5.69,C.base);
        pierLight(k,x,0,0,b);
      }
      if(i===n)continue;
      if(mouth(k,x,next)){
        k.bar(x,next,1.46,b-.83,.93,C.iron);
        k.bar(x,next,1.55,b-.49,.19,C.brass);
        continue;
      }
      const q=lerp(x,next,.5);
      k.box(q,L/n+.2,5.21,-1.97,2.06,C.stone);
      sash(k,x,next,0,b,glass);
      if((i+s)%3===0) {
        const v=at(q,0,0,-s*1.03);
        k.box(v,6.66,2.39,.08,1.36,C.stone);
        k.box(v,6.93,2.43,1.44,.23,C.bronze);
        for(const j of S)bell(k,at(v,0,j*1.46),0,1.67,1.29+.14*j,j<0?C.pearl:C.lilac);
      }else{
        sprays(k,q,b-.41,3.54+.34*sin(i),0,i%2?C.lilac:C.cream);
      }
    }
    if(i===n)break;
    roof(k,q,pt(i+1),a,r,b,1.71,C.ice,i);
    if(i===5||i===8)runner(k,q,a,r,b,6.1,i);
  }
}

function passageBells(k,b) {
  // The shared roof leaves eleven metres clear at each abutment.
  // Continue its radius exactly, carrying the glass all the way to
  // the bank. The new shoes are outside either edge of the bridge.
  const {a,L,pt}=roadFrame(b),r=b.w+.79,h=12-r,axis=a-PI/2;
  const stations=[2.54,11,L/2,L-11,L-2.54];
  const glass=k.paint('glass',C.ice);
  for(const [i,u] of stations.entries()){
    const end=i===0||i===stations.length-1,q=pt(u);
    if(end) {
      hoop(k,q,h,r,.41,.46,C.iron,axis,-90,90,24);
      hoop(k,q,h,r-.161,.109,.53,C.brass,axis,-90,90,24);
    }
    for(const s of S) {
      const x=pt(u,s*r);
      if(end) {
        k.box(x,2.31,3.37,-1.21,1.28,C.lime,a);
        pierLight(k,x,a,0,h,.73);
      }
      if(i===0)continue;
      const start=pt(stations[i-1],s*r);
      const q=lerp(start,x,.5),m=at(q,a,0,.284*s);
      sash(k,start,x,.12,h,glass);
      k.box(m,6.18,2.04,-1.14,2.07,C.stone,a);
      k.box(m,6.41,2.16,.93,.19,C.bronze,a);
      for(const j of [-1,0,1])bell(k,at(m,a,1.86*j),a,1.12,j?.729:.98,s<0?C.lilac:C.cream);
    }
    if(i===1||i===4)roof(k,pt(stations[i-1]),q,axis,r,h,1.39,C.ice,i);
  }
  runner(k,pt(L/2),axis,r,h,4.31,.58);
}

export function flowerHouse(k,p) {
  const a=-PI/2,r=9.5,b=17.1-r-.23*1.95;
  // The two planted arches at either end of the landing take a
  // continuous pair of trusses. No feet are needed on the clear disc.
  for(const s of S){
    const u=at(p,0,0,s*r);
    k.box(u,34,.73,b-.923,1.02,C.iron);
    k.box(u,34,.84,b-.691,.19,C.brass);
    k.box(u,34,.82,b-.141,.17,C.bronze);
    for(let j=-3;j<=3;j++) {
      const v=at(u,0,j*4.25);
      k.box(v,.67,.91,b-.979,1.18,C.copper);
    }
  }
  for(let j=-2;j<2;j++){
    const q=at(p,0,j*8.5);
    if(j!==-2) {
      hoop(k,q,b,r,.369,.498,C.iron,a,-90,90,24);
      hoop(k,q,b,r-.136,.106,.55,C.bronze,a,-90,90,24);
    }
    roof(k,q,at(q,0,8.5),a,r,b,1.95,C.ice,j+2);
  }
  const road=k.c.lay.B.find(b=>b.id==='p-g5-5');
  if(road)passageBells(k,road);
}
