import { T } from '../../gfx.js';
import { closeArea } from '../pack.js';
import { arch, pier, tracery } from '../gothic.js';
import { islets } from '../waxworks/outlook.js';
import { boulder } from '../stone.js';
import { cloud, mist } from '../air.js';
import { sides } from '../waxworks/forge.js';

// Keep Ignace's actual tower in one place. Its tall side is silhouetted
// from the east bridge and its tiers face the breach across the court.
export function beacon(c) {
  const x=5.62,z=-318.774,y=-9.813,k=1.549,yaw=-.311;
  const name='candle tower rock', {S}=c.area(name);
  const at=(a,b,d)=>[x+k*(Math.cos(yaw)*a+Math.sin(yaw)*d),y+k*b,z+k*(Math.cos(yaw)*d-Math.sin(yaw)*a)];
  S.part('adrift',()=>boulder(S,[x,y-11.124,z],[17.9,18.057,15.451],47,0.413,{detail:7}));
  c.put('lampTower',x,z,yaw,k,y-c.base);
  for(const s of sides) {
    const [a,,d]=at(s*4.85,0,0);
    c.put('lampFlank',a,d,yaw+(s<0?Math.PI:0),k,y-c.base);
  }
  c.far.push([x,z,21]);
  for(const [a,h,d,r] of [[0,24.4,2.4,8],[-1,19.6,3.4,8],[1.6,15.6,4.6,10],[-2.4,12,6,9],[3.4,9.4,7.4,11],[-4.4,8,8,8],[.4,7,9,11]]) {
    c.w.halos.push([...at(a,h,d),r*.873,0xffaa52]);
  }
  closeArea(c,name);
  if(!c.w.fit) {
    mist(c,x,y+24,z+7,36,39,0xb87742,.24);
    cloud(c,x,y+2.5,z+14,97,33,0xacb7cc,.74);
  }
}

const {sin,cos,PI}=Math;
const stone=[.307,.315,.354], dark=[.251,.233,.268];
const point=(S,x,y,z,r,h,k=6)=>{
  S.add(new T.CylinderGeometry(.073,r,h,k),[x,y+h/2,z],{tone:dark,size:4.176});
};

// Seen through the threshold, on its own crag. The three lights and
// the grille are the outer side of the bronze screen in the Unlit Nave.
export function nave(c) {
  const x=-107.726,y=-6.22,z=-386.875,yaw=32*PI/180;
  const id='nave beyond', {S}=c.area(id);
  const at=(u,v=0)=>[x+u*cos(yaw)+v*sin(yaw),z-u*sin(yaw)+v*cos(yaw)];
  S.part('adrift',()=>{
    boulder(S,[x,y-11.36,z],[25.49,18.216,18.784],599,.34,{detail:7});
    for(const t of sides) {
      const [a,b]=at(t*12.43,1.624);
      boulder(S,[a,y-7.441,b],[9.784,11.73,11.639],626+t*19,stone,{detail:6});
    }
  });
  for(const [h,w,d] of [[-.5,37.776,13.331],[-1.477,34.714,11.866],[-2.438,33.93,10.452]]) {
    S.block(x,y+h,z,w,1.038,d,yaw,stone);
  }
  const lines=[-14.214,-5.753,5.753,14.214], h=18.214, r=1.486;
  const e=c.edge(at(-14.214),at(14.214),[sin(yaw),cos(yaw)],{y});
  for(const [i,u] of lines.entries()) {
    const [a,b]=at(u);
    pier(S,a,b,{y,h,r,n:5,yaw,tone:stone});
    const height=i===0 || i===3 ? 5.624:10.435;
    S.block(a,y+h+height/2,b,2.931,height,3.916,yaw,.37);
    S.block(a,y+h+height,b,3.531,1.027,4.31,yaw,.465);
    point(S,a,y+h+height,b,2.432,height*.97);
    if(i===0) continue;
    const off=(u+lines[i-1])/2, w=u-lines[i-1]-r*1.635;
    const o={u:off,y,w,spring:h,q:.934,t:.451,orders:3,deep:3.072,piece:1.056,tone:.433};
    arch(S,e,o);
    tracery(S,e,{...o,tone:[.484,.316,.185],bar:.277});
    for(let j=-3;j<=3;j++) {
      const [X,Z]=at(off+w*j/8,0);
      S.block(X,y+8.841,Z,.129,17.722,.22,yaw,[.333,.221,.135]);
    }
    for(const b1 of [2.318,10.041,16.124]) {
      const [X,Z]=at(off);
      S.block(X,y+b1,Z,w+.196,.221,.389,yaw,[.361,.235,.148]);
    }
  }
  for(const t of sides) {
    const [a,d]=at(13.45*t,3.284);
    c.put('lampButtress',a,d,yaw+(t>0?0:PI),1.072,y-c.base);
  }
  c.far.push([x,z,23]);
  closeArea(c,id);
  if(!c.w.fit) {
    mist(c,x-8.117,14.296,z-7.42,63,53,0xffcf89,.87);
    cloud(c,x+1.646,-3.692,z+12,76,36,0x81a3c9,.68);
  }
}

// The background is distributed around the actual walking route. Leave
// the slant across the eastern bridge empty, all the way up to Ignace.
const remains=[
  [176,-9,-53,-1.17,19.54,29.121,0],[93,-16,36,-.13,21.06,24.673,1],
  [19,-3.147,12,-.637,13.183,21.181,1],[-38,-7.88,57,.76,17.63,25.76,0],
  [-138,-12.31,12,1.03,13.91,15.08,2],[-167,-10.714,-79,.88,18.711,19.643,0],
  [-62,-14.381,-84,-.437,19.76,17.117,3],[-7,-8.193,-73,.521,16.842,21.104,0],
  [120,-8.238,-93,-1.281,14.973,19.304,2],[-162,-6.083,-146,.373,18.53,27.328,0],
  [-112,-14.2,-145,.585,15.31,12.659,3],[-146,-7.892,-240,1.027,20.045,21.386,0],
  [122,-12.05,-159,-1.162,13.141,17.665,3],[93,-7.271,-230,-.726,15.34,25.726,1],
  [53,-4.014,-265,-.913,18.64,25.779,0],[11,-11.346,-211,-.416,12.64,18.878,2],
  [-102,-13.358,-282,.777,14.26,19.26,3],[-67,-6.31,-270,.503,13.414,18.731,1],
  [-140,-7.076,-350,.793,14.61,28.651,0],[-25,-3.571,-346,-.168,16.62,23.19,1],
  [54,-7.754,-333,-.814,16.624,22.193,2],[-49,-10.776,-394,-.846,21.368,25.679,0],
];

// A simplified transept profile for the far side of the cloud sea.
// Give it a pitched roof between steep side towers and stepped feet.
function spires(c,x,y,z,yaw,k,seed) {
  const id='distant roof '+seed,{S}=c.area(id);
  const at=(a,b,d)=>[x+k*(cos(yaw)*a+sin(yaw)*d),y+k*b,z+k*(cos(yaw)*d-sin(yaw)*a)];
  const box=(a,b,d,w,h,l,colour=stone,pitch=0)=>
    S.block(...at(a,b,d),w*k,h*k,l*k,yaw,colour,{pitch,b:.059});
  S.part('adrift',()=>{
    boulder(S,at(0,-8.643,0),[16.05*k,14.111*k,11.431*k],seed,dark,{detail:6});
    boulder(S,at(-7,-8.21,2),[6.41*k,11.658*k,7.31*k],seed+4,.313,{detail:5});
  });
  box(0,3.315,0,20.623,12.486,6.717);
  for(const t of sides) {
    box(0,11.1,1.759*t,19.217,1.067,5.41,dark,t*.751);
    const h=t<0?17.619:13.417;
    box(t*9.138,h/2-1.229,0,4.461,h+2.638,5.592);
    box(t*9.138,h,.091,4.917,1.194,6.013);
    point(S,...at(t*9.138,h,0),3.115*k,k*(t<0?10.668:6.477),8);
    for(const s of sides) {
      box(t*9.138+1.941*s,h*.536,2.994,.674,h*1.124,1.246);
      point(S,...at(t*9.138+1.941*s,h*1.093,2.994),.824*k,3.914*k);
    }
  }
  for(let j=-2;j<=2;j++) {
    const a=2.58*j;
    box(a,3.143,4.796,1.101,8.343,1.602);
    box(a,7.214,4.017,.68,.742,3.251,stone,.661);
    box(a,7.327,4.768,1.458,.512,1.818);
    point(S,...at(a,7.457,4.813),.922*k,3.733*k);
  }
  closeArea(c,id);
}

export function beyond(c) {
  for(const site of [[132,-14,-135,-.543,1.616,255],[-185,-7,-32,1.134,1.49,314],
    [-138,-12,-177,.118,1.583,132],[-55,-14,-216,-.342,1.162,406],
    [-22,-11.815,-389,.337,1.761,639],[68,-13,-316,-1.12,1.648,241],
    [-205,-14,-126,.861,1.268,495]]) spires(c,...site);
  islets(c,remains);
  if(c.w.fit) return;
  const R=c.R;
  // Each bank clears the cloud plane at -30. The low mist sits between
  // neighbouring islands, below the bridges even at the first landing.
  const ceiling=z=>z>-82?-.641:z<-226?9.414:7.225;
  for(let i=0;i<=11;i++) {
    const z=15-35.432*i;
    for(const t of sides) {
      const x=t*R(68,119)-i*2.083;
      const y=R(-12,-8), at=z+R(-8,12);
      cloud(c,x,y,at,R(87,153),Math.min(R(23,34),2*(ceiling(at)-y)),i%2?0x8699b8:0x87a6bf,.625);
    }
    if(i%2) mist(c,R(-44,15),-13.34,z+1.15,165,24.74,0x697eab,.459);
  }
  for(const [x,y,z,w] of [[-136,-5,-143,81],[-86,-5,-59,87],[32,-6,-90,122],
    [22,-3,-178,73],[65,-3,-177,92],[62,-5,-248,104],[-29,-3,-233,99],
    [-79,-4,-271,83],[-51,-3,-311,101],[7,-5,-324,76],[3,-3,-305,83]]) {
    // The upper edge stays under the lowest adjacent stepping surface.
    const limit=ceiling(z);
    cloud(c,x,y,z,w,Math.min(32.17,2*(limit-y)),0x9ab0cd,.686);
    mist(c,x-8,(limit-29.4)/2,z-4.563,w*.956,limit+29.4,0x7992be,.341);
  }
}
