// The shore below the walks, and the edge of the high garden seen
// from underneath. Everything uses the actual water level and stays
// outside the measured footprint of the paths.
import { at,hoop,lerp,len,rod } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';
import { gap } from '../../realms/siting.js';
import { C,S,lantern,root } from '../flora.js';
import { pad,lily } from './blooms.js';

const {PI,cos,sin,min,ceil}=Math;
const seaStone=0x394340;
const shadows=0x292830;

export function bank(k,p,w,d,a,z) {
  const h=-z-3;
  for(let j=0;j<4;j++) {
    const r=a+.5*j*PI,L=j%2?d:w,D=j%2?w:d;
    const n=ceil(L/6);
    for(let i=0;i<n;i++) {
      const x=L*((i+.5)/n-.5);
      const q=at(p,r,x,D*.446), seed=pick(...q,j);
      const u=seed*1.8+2.1;
      if(k.c.lay.shapeOf(...q)||gap(k.c.lay,q)<u+1.35)continue;
      if(h>3.4) {
        const b=min(3.28,h*.44);
        k.box(q,1.59,2.13,-h,h-1.19,C.base,r);
        k.box(q,2.12,2.34,-b-.62,.61,C.lime,r);
      }
      k.lump(k.v(q,-h-.39),[u*1.24,min(h+1.13,u*1.19),u],seed,k.paint('stone',seaStone),
        {detail:1,flat:.86,base:-.83,a:r+.35*seed});
      if(seed<.5) {
        const v=at(q,r,1.54,.77);
        k.lump(k.v(v,-h+.13),[u*.74,u*.56,u*.89],seed*7,k.paint('stone',0x536356),
          {detail:1,rough:.22,a:r-.12});
      }
    }
  }
}

export function waterGarden(k,y) {
  const {lay}=k.c, sunken=k.folder==='behind-the-veil';
  for(const [i,e] of lay.edges.entries()){
    const a=[e.a.x,e.a.y],b=[e.b.x,e.b.y],L=len(a,b);
    if(L<3.2) continue;
    // The normal points inwards. Do a second check for any nearby
    // wing of the same room, a return or another bridge.
    const count=ceil(L/13);
    for(let j=0;j<count;j++) {
      const seed=pick(i,j,y);
      if(seed<(sunken?.72:.42))continue;
      const edge=lerp(a,b,(j+.28+seed*.35)/count);
      const q=[edge[0]-e.n.x*(5.5+seed*4),edge[1]-e.n.y*(5.5+seed*4)];
      if(lay.shapeOf(...q)||gap(lay,q)<4.8)continue;
      const hue=seed<.73?C.pearl:C.lilac;
      const theta=seed*2*PI;
      for(let r=0;r<10;r++){
        const u=at(q,theta+2.4*r,Math.sqrt(r)*(1+pick(r,i,j)*.25)),size=.27+pick(i,r,j)*.63;
        pad(k,u,size,y+.005*pick(r,i),theta+r,null,false);
        if(!r && i%3===0)lily(k,u,y+.035,size*.85,hue,6,theta);
      }
    }
  }
}

// Above the lower waterline the ivory roots are carrying whole hanging
// gardens, with stone masses embedded in the rootstock and long feeders
// descending through the gaps. Their tops disappear into the same rock.
export function hangingGarden(k,p,a,h,base) {
  const y=h+13, crown=k.paint('stone',shadows);
  k.lump(k.v(p,y+4.3),[20,10,20],h,crown,{detail:3,flat:.76,rough:.18,base:-1.2});
  for(let j=0;j<11;j++){
    const t=a+j*2.4,b=at(p,t,11+1.4*cos(t)),s=pick(b[0],b[1]);
    const dy=y+1.4*sin(4*t);
    k.lump(k.v(b,dy+2.1),[5+s*6,4+s*7,6+s*4],j+h*.6,crown,
      {a:t,detail:1,flat:.8,rough:.17,base:-1.3});
    for(let i=0;i<3;i++){
      const H=dy-(9+16*pick(j,i,h)),X=i*1.8-1.8;
      root(k,b,t,[[0,dy+2,X,.75],[2,dy-4,X+2,.94],[4+s*4,dy-5,X,.62],
        [6.2,dy-11,X-1.6,.28],[5.6,H,X-1.1,.037]],i%2?C.shadow:0x6c6456);
    }
  }
  for(let i=0;i<5;i++) {
    const t=a+i*2*PI/5,q=at(p,t,3.7),r=2+pick(...q)*.89;
    root(k,q,t,[[8,y,1,r*1.77],[3,y*.83,-2,r*1.6],[.5,h*.77,-3.3,r],
      [2,h*.5,2,r*.89],[-1.4,h*.24,3,r*.87],[.6,h*.14,0,r*1.25],[6.68,base,1,r*.62]],
      i%2?C.shadow:C.bark);
    for(const s of S)root(k,q,t,[[2,h*.51,2,r*.68],[3.54,h*.29,6*s,.91],
      [1.7,4,7*s,.67],[5.81,base,9*s,.34]],C.shadow);
  }
}

// Buttressed mast on the approach to the divided gate. The stays pull
// separately on the two eclipse wheels, above the pierced finials.
export function sunMast(k,p,a,h) {
  const top=.72*h;
  k.lathe(p,0,[[6.1,0],[5.8,1.02],[5.8,1.47],[4.13,2.5],[3.85,4],
    [3.06,h*.13],[2.63,h*.15],[1.91,h*.22],[1.34,h*.62],[2.93,h*.68],[2.97,top]],
    k.paint('stone',0x928c77),{n:12,a});
  for(const [v,r] of [[.12,3.6],[.18,2.67],[.63,1.81],[.683,3.22],[.71,3.4]]){
    k.drum(p,r,h*v,.67,C.bronze,12,r,a);
  }
  for(let i=0;i<6;i++){
    const t=a+i*PI/3;
    const q=at(p,t,4);
    rod(k,q,at(p,t,1.65),2,.52*h,.65,C.copper,.46);
    k.drum(q,.89,1.1,3.74,C.lime,6,.74,t);
    if(i%2)lantern(k,q,4.84,2.7,C.honey,t);
  }
  for(const s of S) {
    const q=at(p,a,s*h*.18);
    rod(k,p,q,.52*h,.735*h,.66,C.copper,.92);
    hoop(k,at(p,a,s*h*.069),top-h*.033,.035*h,.55,.9,C.brass,a,0,360,16);
    const R=h*(s<0?.17:.13),base=top+.7+R*(s<0?.2:-.3);
    for(let i=0;i<12;i++) {
      const t=i*PI/6;
      const u=at(p,a,s*h*.28+R*sin(t));
      rod(k,u,at(u,a,.23*R*sin(t)),base+R*cos(t),base+1.23*R*cos(t),R*.093,C.brass,.56);
    }
  }
  k.drum(p,1.39,top+1.31,h*.194,C.copper,8,.12,a);
}

export function colonnade(k,p,a) {
  for(let i=0;i<8;i++){
    const t=a+(i+.5)*PI/4,q=at(p,t,7.6),v=at(p,t+PI/4,7.6);
    for(const y of [2.46,10.89,11.45]) k.drum(q,.896,y,.23,C.bronze,10,.93,t);
    hoop(k,lerp(q,v,.5),9.1,2.94,.32,.58,C.lime,t+.625*PI,-90,90,14);
    if(i%2===1) {
      const m=lerp(q,v,.5);
      k.drum(m,.049,10.96,1.04,C.iron,6);
      lantern(k,m,9.26,1.7,C.ice);
    }
    for(const [r,R,y,h] of [[8.52,7.4,14,2.1],[7.4,5,16.1,1.9],[5,.9,18,1.3]])
      rod(k,at(p,t,r),at(p,t,R),y,y+h,.22,C.brass,.18);
  }
  k.ring(p,9.2,.46,12.57,.31,C.copper,0,360,24);
  k.ring(p,8.7,.46,14.06,.16,C.brass,0,360,24);
}
